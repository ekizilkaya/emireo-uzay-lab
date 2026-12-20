import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ballUrl } from '../../assets';
import { engine, play } from '../../audio/sound';
import { getWorld } from '../../data/worlds';
import {
  FIELD_H,
  FIELD_W,
  FUEL_SECONDS,
  LANDER_WORLDS,
  PAD_HALF,
  SAFE_VX,
  SAFE_VY,
  createLander,
  groundAt,
  makeTerrain,
  stepLander,
  type Controls,
  type Lander,
} from '../../domain/lander';
import { formatNumber, inPlace } from '../../domain/text';
import { best, found, useStore } from '../../state/store';
import { useCanvas } from '../../ui/useCanvas';
import { ballImage, paintLabel, shade } from '../gravity/gravityPaint';
import { GameBar } from './GameBar';
import { Stars3 } from './Stars3';

const WHY = {
  hiz: 'Biraz hızlı kondun; hava yastıkları işe yaradı. Yere yaklaşınca motoru daha erken yak.',
  yan: 'Yana kayarak kondun; hava yastıkları işe yaradı. Yan motorlarla önce kaymayı durdur.',
  egim: 'Yamaca kondun; hava yastıkları işe yaradı. Işıklı, düz pisti hedefle.',
};

export function Landing() {
  const [params, setParams] = useSearchParams();
  const bests = useStore((s) => s.save.bests);
  const lw = LANDER_WORLDS.find((l) => l.id === params.get('dunya')) ?? LANDER_WORLDS[0];
  const world = getWorld(lw.id);
  const terrain = useMemo(() => makeTerrain(lw), [lw]);
  const [view, setView] = useState({ state: 'bekle' as 'bekle' | Lander['state'], vy: 0, vx: 0, alt: 0, fuel: 1 });
  const [done, setDone] = useState<{ ok: boolean; stars: number; why: Lander['why'] } | null>(null);
  const sim = useRef({ l: createLander(), started: false, trail: [] as { x: number; y: number }[], dust: 0, bags: 0, end: false });
  const ctl = useRef<Controls>({ up: false, left: false, right: false });
  const snd = useRef<(() => void) | null>(null);

  const reset = useCallback(() => {
    sim.current = { l: createLander(), started: false, trail: [], dust: 0, bags: 0, end: false };
    ctl.current = { up: false, left: false, right: false };
    setDone(null);
    setView({ state: 'bekle', vy: 0, vx: 0, alt: 0, fuel: 1 });
  }, []);
  useEffect(() => reset(), [lw, reset]);
  useEffect(() => () => snd.current?.(), []);

  const press = useCallback((k: keyof Controls, on: boolean) => {
    if (on) sim.current.started = true;
    ctl.current[k] = on;
  }, []);

  useEffect(() => {
    const map: Record<string, keyof Controls> = {
      ArrowUp: 'up', KeyW: 'up', Space: 'up', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    };
    const on = (e: KeyboardEvent) => {
      const k = map[e.code];
      if (!k) return;
      if (e.type === 'keydown' && sim.current.end) return;
      e.preventDefault();
      press(k, e.type === 'keydown');
    };
    const off = () => (ctl.current = { up: false, left: false, right: false });
    window.addEventListener('keydown', on);
    window.addEventListener('keyup', on);
    window.addEventListener('blur', off);
    window.addEventListener('pointerup', off);
    return () => {
      window.removeEventListener('keydown', on);
      window.removeEventListener('keyup', on);
      window.removeEventListener('blur', off);
      window.removeEventListener('pointerup', off);
    };
  }, [press]);

  const cv = useCanvas((g, w, h, dt, t) => {
    const s = sim.current;
    const l = s.l;
    const c = ctl.current;
    if (s.started && !s.end) {
      let left = dt;
      while (left > 0) {
        stepLander(l, lw, terrain, c, Math.min(left, 1 / 120));
        left -= 1 / 120;
      }
      const lastP = s.trail[s.trail.length - 1];
      if (!lastP || Math.hypot(lastP.x - l.x, lastP.y - l.y) > 2.4) s.trail.push({ x: l.x, y: l.y });
      if (l.state !== 'ucuyor') {
        s.end = true;
        s.dust = 1;
        if (l.state === 'indi') {
          found(`inis:${lw.id}`);
          best(`inis:${lw.id}`, l.stars);
          play('discover');
        } else {
          s.bags = 1;
          play('bump');
        }
        setDone({ ok: l.state === 'indi', stars: l.stars, why: l.why });
      }
      setView({ state: l.state, vy: l.vy, vx: l.vx, alt: l.y - groundAt(terrain, l.x), fuel: l.fuel / FUEL_SECONDS });
    }
    const burning = s.started && !s.end && l.fuel > 0;
    if (burning && c.up && !snd.current) snd.current = engine();
    if ((!burning || !c.up) && snd.current) {
      snd.current();
      snd.current = null;
    }

    // Çizim
    const k = Math.min(w / FIELD_W, h / FIELD_H);
    const ox = (w - FIELD_W * k) / 2;
    const X = (x: number) => ox + x * k;
    const Y = (y: number) => h - y * k;
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, world.ground.skyTop);
    sky.addColorStop(1, world.ground.skyBottom);
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    if (world.air < 0.1) {
      g.fillStyle = 'rgba(255,255,255,.75)';
      for (let i = 0; i < 110; i++) g.fillRect((i * 137.5) % w, (i * 91.7) % (h * 0.75), 1.6, 1.6);
    }
    if (world.parent) {
      const img = ballImage(world.parent);
      const size = world.parent === 'dunya' ? 84 : 190;
      g.globalAlpha = world.air > 1 ? 0.3 : 1;
      if (img.complete && img.naturalWidth) g.drawImage(img, w * 0.56, 26, size, (size * img.naturalHeight) / img.naturalWidth);
      g.globalAlpha = 1;
    }
    const soil = g.createLinearGradient(0, Y(60), 0, h);
    soil.addColorStop(0, world.ground.soil);
    soil.addColorStop(1, shade(world.ground.soil, -0.6));
    g.fillStyle = soil;
    g.beginPath();
    g.moveTo(0, h);
    g.lineTo(0, Y(terrain.heights[0]));
    terrain.heights.forEach((y, i) => g.lineTo(X(i * terrain.step), Y(y)));
    g.lineTo(w, Y(terrain.heights[terrain.heights.length - 1]));
    g.lineTo(w, h);
    g.fill();
    g.strokeStyle = shade(world.ground.soil, 0.35);
    g.lineWidth = 3;
    g.stroke();
    // Pist
    const px = X(terrain.padX);
    const py = Y(terrain.padY);
    g.fillStyle = '#2b3270';
    g.fillRect(px - PAD_HALF * k, py - 2, PAD_HALF * 2 * k, 9);
    for (let i = -2; i <= 2; i++) {
      g.fillStyle = Math.floor(t * 3 + i + 9) % 2 ? '#63e6be' : '#ffd43b';
      g.beginPath();
      g.arc(px + (i / 2) * (PAD_HALF * k - 5), py + 2.5, 3.6, 0, Math.PI * 2);
      g.fill();
    }
    if (!s.end) paintLabel(g, '⬇', px, py - 26 - 6 * Math.sin(t * 4), '#63e6be', 28);
    // İz
    g.fillStyle = 'rgba(255,212,59,.5)';
    for (const p of s.trail) g.fillRect(X(p.x) - 1, Y(p.y) - 8, 2.4, 2.4);
    if (lw.wind > 0 && !s.end) paintLabel(g, `Rüzgâr ${'›'.repeat(1 + (Math.floor(t * 3) % 3))}`, w / 2, 30, '#fff', 17);

    // Araç
    const lx = X(l.x);
    let ly = Y(l.y);
    if (s.bags > 0 && s.end) {
      s.bags = Math.min(4, s.bags + dt * 1.6);
      ly -= Math.abs(Math.sin(s.bags * 4)) * 36 * Math.max(0, 1 - s.bags / 4);
    }
    const u = k * 0.95;
    g.save();
    g.translate(lx, ly);
    if (burning && c.up) flame(g, 0, -1.6 * u, 2.2 * u, 7 * u, t);
    if (burning && c.left) jet(g, 3.4 * u, -5.5 * u, 1, u, t);
    if (burning && c.right) jet(g, -3.4 * u, -5.5 * u, -1, u, t);
    g.strokeStyle = '#d7dcf4';
    g.lineWidth = 0.65 * u;
    g.lineCap = 'round';
    g.beginPath();
    for (const d of [-1, 1]) {
      g.moveTo(d * 2 * u, -3 * u);
      g.lineTo(d * 3.6 * u, 0);
      g.moveTo(d * 2.9 * u, 0);
      g.lineTo(d * 4.3 * u, 0);
    }
    g.stroke();
    g.fillStyle = '#5c6596';
    g.fillRect(-1.1 * u, -2.6 * u, 2.2 * u, 1.3 * u);
    g.fillStyle = '#f2c94c';
    g.beginPath();
    g.roundRect(-3.2 * u, -4.8 * u, 6.4 * u, 2.5 * u, 0.5 * u);
    g.fill();
    g.fillStyle = '#f4f6ff';
    g.beginPath();
    g.roundRect(-2.6 * u, -8.8 * u, 5.2 * u, 4.2 * u, 1.6 * u);
    g.fill();
    g.fillStyle = '#25306e';
    g.beginPath();
    g.arc(0, -6.8 * u, 1.25 * u, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#d7dcf4';
    g.lineWidth = 0.3 * u;
    g.beginPath();
    g.moveTo(1.4 * u, -8.6 * u);
    g.lineTo(2.2 * u, -10.4 * u);
    g.stroke();
    if (s.bags > 0) {
      g.fillStyle = 'rgba(245,246,255,.92)';
      g.strokeStyle = '#aab2dc';
      g.lineWidth = 1.5;
      for (const [bx, by] of [[-3.6, -2.4], [3.6, -2.4], [-4, -6], [4, -6], [0, -1.6]]) {
        g.beginPath();
        g.arc(bx * u, by * u, 2.5 * u * Math.min(1, s.bags / 1.2), 0, Math.PI * 2);
        g.fill();
        g.stroke();
      }
    }
    if (s.end && l.state === 'indi') {
      g.strokeStyle = '#fff';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(6 * u, 0);
      g.lineTo(6 * u, -7 * u);
      g.stroke();
      g.fillStyle = '#e03131';
      g.fillRect(6 * u, -7 * u, 4.4 * u, 2.8 * u);
    }
    g.restore();
    if (s.dust > 0) {
      s.dust -= dt * 0.7;
      g.fillStyle = `rgba(230,225,215,${Math.max(0, s.dust) * 0.5})`;
      for (let i = -5; i <= 5; i++) {
        g.beginPath();
        g.arc(lx + i * 13 * (1.6 - s.dust), Y(l.y) - 3, 10 + 14 * (1 - s.dust), 0, Math.PI * 2);
        g.fill();
      }
    }
    if (!s.started) paintLabel(g, 'Başlamak için bir ok tuşuna bas', w / 2, h * 0.42, '#fff', 26);
  });

  const go = (id: string) => {
    play('click');
    setParams({ dunya: id }, { replace: true });
  };
  const i = LANDER_WORLDS.indexOf(lw);
  const next = LANDER_WORLDS[i + 1];
  const hold = (k: keyof Controls) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      if (!sim.current.end) press(k, true);
    },
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });

  return (
    <div className="game-page">
      <GameBar icon="🛬" title="Yumuşak İniş">
        {LANDER_WORLDS.map((l) => (
          <button key={l.id} className={`tab level-tab ${l.id === lw.id ? 'active' : ''}`} onClick={() => go(l.id)}>
            <img src={ballUrl(l.id)} alt="" /> {getWorld(l.id).nameTr}
            <Stars3 n={bests[`inis:${l.id}`] ?? 0} />
          </button>
        ))}
      </GameBar>
      <div className="game-view panel">
        <canvas ref={cv} className="fill-canvas" role="img" aria-label={`${inPlace(world.nameTr)} iniş alanı`} />
        <div className="land-hud">
          <Meter label="Düşüş hızı" value={Math.max(0, -view.vy)} safe={SAFE_VY} max={12} />
          <Meter label="Yana kayma" value={Math.abs(view.vx)} safe={SAFE_VX} max={8} />
          <div className="meter">
            <span>⛽ Yakıt</span>
            <div>
              <i style={{ width: `${view.fuel * 100}%` }} className={view.fuel < 0.2 ? 'bad' : ''} />
            </div>
          </div>
        </div>
        <div className="land-pad">
          <button className="btn" aria-label="Sola it" {...hold('left')}>
            ◀
          </button>
          <button className="btn btn-primary" aria-label="Ana motor" {...hold('up')}>
            🔥
          </button>
          <button className="btn" aria-label="Sağa it" {...hold('right')}>
            ▶
          </button>
        </div>
        {done && (
          <div className="game-card panel pop-in">
            {done.ok ? <Stars3 n={done.stars} big /> : <span className="game-card-icon">🎈</span>}
            <h2>{done.ok ? `${inPlace(world.nameTr)} yere kondun!` : 'Hoppala, zıpladık!'}</h2>
            <p>
              {done.ok
                ? done.stars === 3
                  ? 'Kuş gibi kondun. Kusursuz bir iniş!'
                  : done.stars === 2
                    ? 'Pistin tam üstündesin. Daha da yavaş konarsan üçüncü yıldız senin.'
                    : 'Sağlam indin! Işıklı piste konarsan daha çok yıldız var.'
                : done.why && WHY[done.why]}
            </p>
            <div className="game-card-btns">
              <button className="btn" onClick={reset}>
                ↺ Bir daha
              </button>
              {done.ok && next && (
                <button className="btn btn-green" onClick={() => go(next.id)}>
                  {getWorld(next.id).nameTr} ➜
                </button>
              )}
            </div>
          </div>
        )}
      </div>
      <p className="game-tip">
        ▲ motoru yakar, ◀ ▶ yana iter. Motoru kısa kısa kullan; göstergeler yeşilken yere değ.
        {world.air === 0 ? ` ${inPlace(world.nameTr)} hava yok, paraşüt işe yaramaz!` : ''}
      </p>
    </div>
  );
}

function Meter({ label, value, safe, max }: { label: string; value: number; safe: number; max: number }) {
  return (
    <div className="meter">
      <span>
        {label} <b>{formatNumber(value, 1)}</b>
      </span>
      <div>
        <i style={{ width: `${Math.min(100, (value / max) * 100)}%` }} className={value > safe ? 'bad' : ''} />
        <em style={{ left: `${(safe / max) * 100}%` }} />
      </div>
    </div>
  );
}

function flame(g: CanvasRenderingContext2D, x: number, y: number, w: number, len: number, t: number): void {
  const l = len * (0.8 + 0.2 * Math.sin(t * 50));
  const gr = g.createLinearGradient(0, y, 0, y + l);
  gr.addColorStop(0, 'rgba(255,250,210,.95)');
  gr.addColorStop(0.4, 'rgba(255,170,50,.8)');
  gr.addColorStop(1, 'rgba(255,80,10,0)');
  g.fillStyle = gr;
  g.beginPath();
  g.moveTo(x - w / 2, y);
  g.quadraticCurveTo(x - w * 0.8, y + l * 0.5, x, y + l);
  g.quadraticCurveTo(x + w * 0.8, y + l * 0.5, x + w / 2, y);
  g.fill();
}

function jet(g: CanvasRenderingContext2D, x: number, y: number, d: number, u: number, t: number): void {
  const l = (3 + Math.sin(t * 60) * 0.5) * u;
  const gr = g.createLinearGradient(x, 0, x + d * l, 0);
  gr.addColorStop(0, 'rgba(220,240,255,.95)');
  gr.addColorStop(1, 'rgba(160,210,255,0)');
  g.fillStyle = gr;
  g.beginPath();
  g.moveTo(x, y - 0.4 * u);
  g.lineTo(x + d * l, y - 1.1 * u);
  g.lineTo(x + d * l, y + 1.1 * u);
  g.lineTo(x, y + 0.4 * u);
  g.fill();
}
