import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { play } from '../../audio/sound';
import { SLING_LEVELS } from '../../data/slingLevels';
import { FIELD, MAX_PULL, PROBE_R, STAR_R, STEP, bodyAt, createSim, levelStars, previewPath, stepSim, type Sim } from '../../domain/orbit';
import { best, found, useStore } from '../../state/store';
import { useCanvas } from '../../ui/useCanvas';
import { ballImage, paintLabel } from '../gravity/gravityPaint';
import { GameBar } from './GameBar';
import { Stars3 } from './Stars3';

const END_TEXT: Record<string, string> = {
  carpti: 'Küt! Çekim seni fazla yaklaştırdı. Biraz daha uzaktan ya da daha hızlı geç.',
  kayboldu: 'Sonda derin uzaya kaçtı. Biraz daha yavaş fırlat ya da açını değiştir.',
  bitti: 'Pili bitti ama çok güzel döndü! Başka bir açı dene.',
};

type State = 'nisan' | 'ucus' | 'sonuc';

export function Slingshot() {
  const [params, setParams] = useSearchParams();
  const bests = useStore((s) => s.save.bests);
  const asked = SLING_LEVELS.findIndex((l) => l.id === params.get('bolum'));
  const idx = asked >= 0 ? asked : Math.max(0, SLING_LEVELS.findIndex((l) => !bests[`sapan:${l.id}`]));
  const [cur] = useState(idx);
  const index = asked >= 0 ? asked : cur;
  const level = SLING_LEVELS[index];
  const [state, setState] = useState<State>('nisan');
  const [pull, setPull] = useState<{ x: number; y: number } | null>(null);
  const [result, setResult] = useState<{ stars: number; end: string } | null>(null);
  const [tries, setTries] = useState(0);
  const aim = useRef({ angle: 0, power: 0.55, keys: false });
  const r = useRef({ clock: 0, sim: null as Sim | null, trail: [] as { x: number; y: number }[], old: [] as { x: number; y: number }[][], acc: 0, flash: 0 });
  const drag = useRef(false);
  const scale = useRef({ k: 1, ox: 0, oy: 0 });

  const fresh = useCallback(() => {
    r.current.sim = null;
    r.current.trail = [];
    setPull(null);
    setResult(null);
    setState('nisan');
  }, []);
  useEffect(() => {
    r.current = { clock: 0, sim: null, trail: [], old: [], acc: 0, flash: 0 };
    aim.current = { angle: 0, power: 0.55, keys: false };
    setTries(0);
    fresh();
  }, [index, fresh]);

  const shoot = useCallback(
    (px: number, py: number) => {
      const s = r.current;
      s.sim = createSim(level, px, py, s.clock);
      s.trail = [];
      s.acc = 0;
      setPull(null);
      setResult(null);
      setState('ucus');
      setTries((n) => n + 1);
      play('shoot');
    },
    [level],
  );

  const cv = useCanvas((g, w, h, dt, t) => {
    const s = r.current;
    const k = Math.min(w / FIELD.w, h / FIELD.h);
    const ox = (w - FIELD.w * k) / 2;
    const oy = (h - FIELD.h * k) / 2;
    scale.current = { k, ox, oy };

    if (state === 'ucus' && s.sim) {
      s.acc += dt;
      while (s.acc >= STEP && s.sim.end === 'ucuyor') {
        const had = s.sim.got.filter(Boolean).length;
        stepSim(s.sim, level);
        if (s.sim.got.filter(Boolean).length > had) play('coin');
        s.acc -= STEP;
      }
      s.clock = s.sim.t;
      const p = s.sim.p;
      const last = s.trail[s.trail.length - 1];
      if (!last || Math.hypot(last.x - p.x, last.y - p.y) > 9) s.trail.push({ x: p.x, y: p.y });
      if (s.sim.end !== 'ucuyor') {
        const stars = levelStars(s.sim);
        s.old = [...s.old, s.trail].slice(-3);
        s.flash = 1;
        if (stars > 0) {
          found(`sapan:${level.id}`);
          best(`sapan:${level.id}`, stars);
          play('discover');
        } else play(s.sim.end === 'carpti' ? 'bump' : 'nope');
        setResult({ stars, end: s.sim.end });
        setState('sonuc');
      }
    } else s.clock += dt;

    g.fillStyle = '#05061a';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff';
    for (let i = 0; i < 150; i++) {
      g.globalAlpha = 0.25 + ((i * 7) % 10) / 18;
      g.fillRect((i * 137.5) % w, (i * 83.3) % h, 1.6, 1.6);
    }
    g.globalAlpha = 1;
    g.save();
    g.translate(ox, oy);
    g.scale(k, k);

    // Çekim alanı halkaları
    for (const b of level.bodies) {
      const c = bodyAt(b, s.clock);
      if (b.orbit) {
        g.strokeStyle = 'rgba(143,156,255,.25)';
        g.lineWidth = 1.5;
        g.beginPath();
        g.arc(b.orbit.cx, b.orbit.cy, b.orbit.R, 0, Math.PI * 2);
        g.stroke();
      }
      const reach = Math.min(260, Math.sqrt(b.gm) / 14);
      const gr = g.createRadialGradient(c.x, c.y, b.r, c.x, c.y, b.r + reach);
      gr.addColorStop(0, b.look === 'karadelik' ? 'rgba(255,120,60,.42)' : 'rgba(124,140,255,.34)');
      gr.addColorStop(1, 'rgba(124,140,255,0)');
      g.fillStyle = gr;
      g.beginPath();
      g.arc(c.x, c.y, b.r + reach, 0, Math.PI * 2);
      g.fill();
      for (let q = 0; q < 2; q++) {
        const f = 1 - ((t * 0.35 + q / 2) % 1);
        g.strokeStyle = `rgba(150,165,255,${0.28 * (1 - f)})`;
        g.beginPath();
        g.arc(c.x, c.y, b.r + reach * f, 0, Math.PI * 2);
        g.stroke();
      }
    }
    // Hedef
    const goal = level.goal;
    if (goal.type === 'halka') {
      for (let i = 0; i < 3; i++) {
        g.strokeStyle = `rgba(99,230,190,${0.9 - i * 0.26})`;
        g.lineWidth = 4;
        g.beginPath();
        g.ellipse(goal.x, goal.y, goal.r - i * 12 + 3 * Math.sin(t * 3 + i), goal.r - i * 12 + 3 * Math.sin(t * 3 + i), 0, 0, Math.PI * 2);
        g.stroke();
      }
      paintLabel(g, 'HEDEF', goal.x, goal.y + goal.r + 22, '#63e6be', 17);
    } else {
      const c = bodyAt(level.bodies[goal.body], s.clock);
      const rr = Math.hypot(level.start.x - c.x, level.start.y - c.y);
      g.strokeStyle = 'rgba(99,230,190,.5)';
      g.lineWidth = 3;
      g.setLineDash([10, 12]);
      g.beginPath();
      g.arc(c.x, c.y, rr, 0, Math.PI * 2);
      g.stroke();
      g.setLineDash([]);
      const done = s.sim ? Math.min(1, Math.abs(s.sim.angle) / (goal.turns * Math.PI * 2)) : 0;
      if (done > 0 && s.sim) {
        const a0 = Math.atan2(level.start.y - c.y, level.start.x - c.x);
        g.strokeStyle = '#63e6be';
        g.lineWidth = 6;
        g.beginPath();
        g.arc(c.x, c.y, level.bodies[goal.body].r + 12, a0, a0 + done * Math.PI * 2 * Math.sign(s.sim.angle), s.sim.angle < 0);
        g.stroke();
      }
    }
    // Cisimler
    for (const b of level.bodies) {
      const c = bodyAt(b, s.clock);
      if (b.look === 'karadelik') {
        g.save();
        g.translate(c.x, c.y);
        g.rotate(-0.3);
        g.strokeStyle = 'rgba(255,170,80,.9)';
        g.lineWidth = 7;
        g.beginPath();
        g.ellipse(0, 0, b.r * 2.1, b.r * 0.6, 0, 0, Math.PI * 2);
        g.stroke();
        g.fillStyle = '#000';
        g.beginPath();
        g.arc(0, 0, b.r, 0, Math.PI * 2);
        g.fill();
        g.lineWidth = 2.5;
        g.strokeStyle = '#ffd9a0';
        g.stroke();
        g.lineWidth = 7;
        g.strokeStyle = 'rgba(255,190,110,.95)';
        g.beginPath();
        g.ellipse(0, 0, b.r * 2.1, b.r * 0.6, 0, 0.15, Math.PI - 0.15);
        g.stroke();
        g.restore();
        continue;
      }
      const img = ballImage(b.look);
      if (img.complete && img.naturalWidth) {
        // Satürn görselinde halka da var: top, genişliğin yaklaşık yarısı
        const ww = b.look === 'saturn' ? b.r * 2 * (img.naturalWidth / img.naturalHeight) * 1.02 : b.r * 2;
        const hh = (ww * img.naturalHeight) / img.naturalWidth;
        g.drawImage(img, c.x - ww / 2, c.y - hh / 2, ww, hh);
      } else {
        g.fillStyle = '#8f9cff';
        g.beginPath();
        g.arc(c.x, c.y, b.r, 0, Math.PI * 2);
        g.fill();
      }
    }
    // Yıldızlar
    level.stars.forEach((st, i) => {
      const got = s.sim?.got[i];
      g.globalAlpha = got ? 0.25 : 1;
      star(g, st.x, st.y, STAR_R * (got ? 0.6 : 0.72 + 0.05 * Math.sin(t * 4 + i)), '#ffd43b');
      g.globalAlpha = 1;
    });
    // Eski denemeler
    s.old.forEach((tr, i) => dots(g, tr, `rgba(160,170,230,${0.14 + 0.1 * i})`, 2));
    dots(g, s.trail, '#ffd43b', 3);

    const p = s.sim && state !== 'nisan' ? s.sim.p : level.start;
    const pv = pull ?? (aim.current.keys && state === 'nisan' ? keyPull() : null);
    if (state === 'nisan') {
      if (pv) {
        dots(g, previewPath(level, pv.x, pv.y, 0.85, s.clock), '#fff', 3.2);
        const len = Math.min(MAX_PULL, Math.hypot(pv.x, pv.y));
        const a = Math.atan2(pv.y, pv.x);
        g.strokeStyle = '#ff8787';
        g.lineWidth = 5;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(p.x, p.y);
        g.lineTo(p.x - Math.cos(a) * len, p.y - Math.sin(a) * len);
        g.stroke();
        paintLabel(g, `%${Math.round((len / MAX_PULL) * 100)}`, p.x, p.y + (pv.y < 0 ? 58 : -40), '#ff8787', 20);
      } else {
        g.strokeStyle = `rgba(255,212,59,${0.5 + 0.4 * Math.sin(t * 5)})`;
        g.lineWidth = 3;
        g.beginPath();
        g.arc(p.x, p.y, 24 + 3 * Math.sin(t * 5), 0, Math.PI * 2);
        g.stroke();
      }
    }
    const head = s.sim && state === 'ucus' ? Math.atan2(p.y - (s.trail.at(-2)?.y ?? p.y), p.x - (s.trail.at(-2)?.x ?? p.x - 1)) : pv ? Math.atan2(pv.y, pv.x) : 0;
    if (!(state === 'sonuc' && s.sim?.end === 'carpti')) probe(g, p.x, p.y, head);
    if (s.flash > 0 && s.sim) {
      s.flash = Math.max(0, s.flash - dt * 1.6);
      g.strokeStyle = s.sim.end === 'hedef' ? `rgba(99,230,190,${s.flash})` : `rgba(255,170,120,${s.flash})`;
      g.lineWidth = 5;
      g.beginPath();
      g.arc(p.x, p.y, 70 * (1 - s.flash) + 10, 0, Math.PI * 2);
      g.stroke();
    }
    g.restore();
  });

  const keyPull = () => ({ x: Math.cos(aim.current.angle) * aim.current.power * MAX_PULL, y: Math.sin(aim.current.angle) * aim.current.power * MAX_PULL });

  // Klavye: oklar açı ve güç, Enter/Boşluk fırlat
  useEffect(() => {
    const kd = (e: KeyboardEvent) => {
      if (state !== 'nisan') return;
      const a = aim.current;
      const fine = e.shiftKey ? 0.25 : 1;
      if (e.code === 'ArrowLeft') a.angle -= 0.05 * fine;
      else if (e.code === 'ArrowRight') a.angle += 0.05 * fine;
      else if (e.code === 'ArrowUp') a.power = Math.min(1, a.power + 0.03 * fine);
      else if (e.code === 'ArrowDown') a.power = Math.max(0.1, a.power - 0.03 * fine);
      else if ((e.code === 'Space' || e.code === 'Enter') && a.keys && !(e.target as HTMLElement).closest?.('button')) {
        e.preventDefault();
        shoot(Math.cos(a.angle) * a.power * MAX_PULL, Math.sin(a.angle) * a.power * MAX_PULL);
        return;
      } else return;
      a.keys = true;
      e.preventDefault();
    };
    window.addEventListener('keydown', kd);
    return () => window.removeEventListener('keydown', kd);
  }, [state, shoot]);

  const toField = (e: React.PointerEvent) => {
    const b = e.currentTarget.getBoundingClientRect();
    const el = e.currentTarget as HTMLElement;
    const { k, ox, oy } = scale.current;
    const x = ((e.clientX - b.left) / b.width) * el.clientWidth;
    const y = ((e.clientY - b.top) / b.height) * el.clientHeight;
    return { x: (x - ox) / k, y: (y - oy) / k };
  };
  const go = (i: number) => {
    play('click');
    setParams({ bolum: SLING_LEVELS[i].id }, { replace: true });
  };
  const next = SLING_LEVELS[index + 1];

  return (
    <div className="game-page">
      <GameBar icon="☄️" title="Yörünge Sapanı">
        {SLING_LEVELS.map((l, i) => (
          <button key={l.id} className={`tab level-tab num ${i === index ? 'active' : ''}`} onClick={() => go(i)} title={l.nameTr}>
            {l.id}
            <Stars3 n={bests[`sapan:${l.id}`] ?? 0} />
          </button>
        ))}
      </GameBar>
      <div className="game-view panel">
        <canvas
          ref={cv}
          className="fill-canvas sling-canvas"
          role="img"
          aria-label={`Sapan bölümü: ${level.nameTr}`}
          onPointerDown={(e) => {
            if (state === 'ucus') return;
            if (state === 'sonuc') fresh();
            drag.current = true;
            aim.current.keys = false;
            e.currentTarget.setPointerCapture(e.pointerId);
            const p = toField(e);
            setPull({ x: level.start.x - p.x, y: level.start.y - p.y });
          }}
          onPointerMove={(e) => {
            if (!drag.current) return;
            const p = toField(e);
            setPull({ x: level.start.x - p.x, y: level.start.y - p.y });
          }}
          onPointerUp={() => {
            if (!drag.current) return;
            drag.current = false;
            if (pull && Math.hypot(pull.x, pull.y) > 18) shoot(pull.x, pull.y);
            else setPull(null);
          }}
          onPointerCancel={() => {
            drag.current = false;
            setPull(null);
          }}
        />
        <div className="sling-title">
          <b>
            {level.id}. {level.nameTr}
          </b>
          {tries > 0 && <span className="dim">{tries}. deneme</span>}
        </div>
        {state === 'ucus' && (
          <button className="btn btn-sm sling-stop" onClick={fresh}>
            ↺ Geri çağır
          </button>
        )}
        {state === 'sonuc' && result && (
          <div className={`game-card panel pop-in ${result.stars ? '' : 'small-card'}`}>
            {result.stars > 0 && <Stars3 n={result.stars} big />}
            <h2>{result.stars > 0 ? (result.stars === 3 ? 'Muhteşem atış!' : 'Hedefe ulaştın!') : 'Az kaldı!'}</h2>
            <p>{result.stars === 3 ? 'Yoldaki bütün yıldızları topladın.' : result.stars > 0 ? 'Yoldaki yıldızların hepsini toplarsan üç yıldız olur.' : END_TEXT[result.end]}</p>
            <div className="game-card-btns">
              <button className="btn" onClick={fresh}>
                ↺ Bir daha
              </button>
              {result.stars > 0 && next && (
                <button className="btn btn-green" onClick={() => go(index + 1)}>
                  Sıradaki ➜
                </button>
              )}
              {result.stars > 0 && !next && <span className="chip">🏆 Son bölümdü!</span>}
            </div>
          </div>
        )}
      </div>
      <p className="game-tip">💡 {level.tipTr}</p>
    </div>
  );
}

function dots(g: CanvasRenderingContext2D, pts: { x: number; y: number }[], color: string, r: number): void {
  g.fillStyle = color;
  for (const p of pts) {
    g.beginPath();
    g.arc(p.x, p.y, r, 0, Math.PI * 2);
    g.fill();
  }
}

export function star(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string): void {
  g.fillStyle = color;
  g.strokeStyle = 'rgba(90,55,0,.55)';
  g.lineWidth = 2;
  g.lineJoin = 'round';
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.48 : r;
    g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  g.closePath();
  g.fill();
  g.stroke();
}

function probe(g: CanvasRenderingContext2D, x: number, y: number, a: number): void {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  const s = PROBE_R / 9;
  g.scale(s * 1.25, s * 1.25);
  g.fillStyle = '#4c6ef5';
  g.fillRect(-5, -21, 9, 12);
  g.fillRect(-5, 9, 9, 12);
  g.strokeStyle = '#a5d8ff';
  g.lineWidth = 1;
  g.strokeRect(-5, -21, 9, 12);
  g.strokeRect(-5, 9, 9, 12);
  g.fillStyle = '#f4f6ff';
  g.beginPath();
  g.roundRect(-9, -8, 18, 16, 4);
  g.fill();
  g.fillStyle = '#f2c94c';
  g.fillRect(-9, -8, 5, 16);
  g.fillStyle = '#e5dbff';
  g.beginPath();
  g.arc(10, 0, 6, -Math.PI / 2, Math.PI / 2);
  g.fill();
  g.restore();
}
