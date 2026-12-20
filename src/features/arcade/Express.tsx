import { useEffect, useRef, useState } from 'react';
import { play } from '../../audio/sound';
import { PLANETS, getWorld, type WorldId } from '../../data/worlds';
import { best, found, useStore } from '../../state/store';
import { useCanvas } from '../../ui/useCanvas';
import { ballImage, paintLabel } from '../gravity/gravityPaint';
import { GameBar } from './GameBar';
import { star } from './Slingshot';

/** İki gezegen arası yol (sn) */
const LEG = 11;
const STOPS: Partial<Record<WorldId, string>> = {
  merkur: 'Merkür: en küçük gezegen, en hızlı koşucu.',
  venus: 'Venüs: en sıcak gezegen. Kurşun bile erir!',
  dunya: 'Dünya: evimiz! El salla!',
  mars: 'Mars: kızıl rengi paslı tozundan gelir.',
  jupiter: 'Jüpiter: en büyük gezegen. Kırmızı lekesi dev bir fırtına.',
  saturn: 'Satürn: halkaları buz ve taş parçaları.',
  uranus: 'Uranüs: yan yatmış, yuvarlanarak dönüyor.',
  neptun: 'Neptün: son durak! Güneş ışığı buraya 4 saatte gelir.',
};
const ROUTE = PLANETS;

interface Thing {
  kind: 'yildiz' | 'kaya' | 'miknatis';
  x: number;
  y: number;
  r: number;
  rot: number;
  vy: number;
  gone: boolean;
}

const newRun = () => ({
  t: 0,
  y: 0.5,
  ty: 0.5,
  things: [] as Thing[],
  nextWave: 0.4,
  nextRock: 2.5,
  nextMagnet: 14,
  stars: 0,
  magnet: 0,
  dizzy: 0,
  stop: -1,
  sparks: [] as { x: number; y: number; vx: number; vy: number; a: number }[],
});

export function Express() {
  const record = useStore((s) => s.save.bests['ekspres'] ?? 0);
  const [mode, setMode] = useState<'hazir' | 'yol' | 'bitti'>('hazir');
  const [hud, setHud] = useState({ stars: 0, stop: -1, magnet: false });
  const [wasBest, setWasBest] = useState(0);
  const run = useRef(newRun());
  const keys = useRef({ up: false, down: false });
  const usingMouse = useRef(true);

  const start = () => {
    run.current = newRun();
    setWasBest(record);
    setHud({ stars: 0, stop: -1, magnet: false });
    setMode('yol');
    play('launch');
  };

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const down = e.type === 'keydown';
      if (e.code === 'ArrowUp' || e.code === 'KeyW') keys.current.up = down;
      else if (e.code === 'ArrowDown' || e.code === 'KeyS') keys.current.down = down;
      else return;
      usingMouse.current = false;
      e.preventDefault();
    };
    const off = () => (keys.current = { up: false, down: false });
    window.addEventListener('keydown', on);
    window.addEventListener('keyup', on);
    window.addEventListener('blur', off);
    return () => {
      window.removeEventListener('keydown', on);
      window.removeEventListener('keyup', on);
      window.removeEventListener('blur', off);
    };
  }, []);

  const cv = useCanvas((g, w, h, dt, t) => {
    const s = run.current;
    const total = LEG * ROUTE.length;
    const moving = mode === 'yol';
    const slow = s.dizzy > 0 ? 0.55 : 1;
    const leg = Math.floor(s.t / LEG);
    const speed = moving ? (330 + leg * 16) * slow : 60;
    const shipX = w * 0.17;

    if (moving) {
      s.t += dt;
      if (!usingMouse.current) {
        s.ty += ((keys.current.down ? 1 : 0) - (keys.current.up ? 1 : 0)) * dt * 1.05;
        s.ty = Math.max(0.06, Math.min(0.94, s.ty));
      }
      s.y += (s.ty - s.y) * Math.min(1, dt * 9);
      s.dizzy = Math.max(0, s.dizzy - dt);
      s.magnet = Math.max(0, s.magnet - dt);
      // Yıldız dizileri
      s.nextWave -= dt;
      if (s.nextWave <= 0 && s.t < total - 2) {
        const n = 6;
        const base = 0.18 + Math.random() * 0.64;
        const amp = Math.random() < 0.5 ? 0.12 : -0.12;
        const style = Math.floor(Math.random() * 3);
        for (let i = 0; i < n; i++) {
          const u = i / (n - 1);
          const dy = style === 0 ? 0 : style === 1 ? amp * Math.sin(u * Math.PI) : amp * (u * 2 - 1);
          s.things.push({ kind: 'yildiz', x: w + 40 + i * 52, y: h * Math.max(0.08, Math.min(0.92, base + dy)), r: 15, rot: 0, vy: 0, gone: false });
        }
        s.nextWave = 3.2;
      }
      // Göktaşları: asteroit kuşağında daha çok
      s.nextRock -= dt;
      if (s.nextRock <= 0) {
        const belt = leg === 4;
        const r = 18 + Math.random() * (belt ? 22 : 16);
        s.things.push({ kind: 'kaya', x: w + 60, y: h * (0.06 + Math.random() * 0.88), r, rot: Math.random() * 6, vy: (Math.random() - 0.5) * 40, gone: false });
        s.nextRock = belt ? 0.62 : Math.max(0.95, 2.1 - leg * 0.12);
      }
      s.nextMagnet -= dt;
      if (s.nextMagnet <= 0) {
        s.things.push({ kind: 'miknatis', x: w + 40, y: h * (0.2 + Math.random() * 0.6), r: 20, rot: 0, vy: 0, gone: false });
        s.nextMagnet = 24;
      }
      const shipY = s.y * h;
      for (const o of s.things) {
        o.x -= speed * dt * (o.kind === 'kaya' ? 1.15 : 1);
        o.y += o.vy * dt;
        o.rot += dt * 1.4;
        const d = Math.hypot(o.x - shipX, o.y - shipY);
        if (o.kind === 'yildiz' && s.magnet > 0 && d < 260) {
          o.x += ((shipX - o.x) / d) * 620 * dt;
          o.y += ((shipY - o.y) / d) * 620 * dt;
        }
        if (o.gone || d > o.r + 27) continue;
        if (o.kind === 'kaya') {
          if (s.dizzy > 0) continue;
          s.dizzy = 1.1;
          o.vy = (o.y > shipY ? 1 : -1) * 220;
          play('bump');
        } else {
          o.gone = true;
          if (o.kind === 'miknatis') {
            s.magnet = 6;
            play('sparkle');
          } else {
            s.stars++;
            play('coin');
            for (let i = 0; i < 5; i++) s.sparks.push({ x: o.x, y: o.y, vx: (Math.random() - 0.5) * 240, vy: (Math.random() - 0.5) * 240, a: 1 });
          }
        }
      }
      s.things = s.things.filter((o) => !o.gone && o.x > -80);
      // Bilgi, gezegen ekrana girerken çıkar
      const stop = Math.min(ROUTE.length - 1, Math.floor(s.t / LEG - 0.25));
      if (stop > s.stop) {
        s.stop = stop;
        play('card');
      }
      if (hud.stars !== s.stars || hud.stop !== s.stop || hud.magnet !== s.magnet > 0) setHud({ stars: s.stars, stop: s.stop, magnet: s.magnet > 0 });
      if (s.t >= total) {
        found('ekspres:neptun');
        best('ekspres', s.stars);
        play('discover');
        setMode('bitti');
      }
    }

    // ---- Çizim ----
    const sky = g.createLinearGradient(0, 0, w, 0);
    sky.addColorStop(0, '#0a0d2e');
    sky.addColorStop(1, '#05061a');
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    const far = moving || mode === 'bitti' ? s.t : t * 0.3;
    for (let i = 0; i < 120; i++) {
      const z = 0.25 + ((i * 13) % 10) / 12;
      const x = (((i * 137.5 - far * 120 * z) % (w + 20)) + w + 20) % (w + 20);
      g.fillStyle = `rgba(255,255,255,${0.3 + z * 0.5})`;
      g.fillRect(x, (i * 83.3) % h, moving ? 2 + 6 * z * slow : 2, 1.7);
    }
    // Gezegenler arka planda süzülür
    if (mode !== 'hazir') {
      ROUTE.forEach((id, i) => {
        const u = (s.t - (i + 0.2) * LEG) / (LEG * 0.95);
        if (u < -0.1 || u > 1.15) return;
        const img = ballImage(id);
        if (!img.complete || !img.naturalWidth) return;
        const size = { jupiter: 400, saturn: 340, uranus: 260, neptun: 260 }[id as 'jupiter'] ?? 190;
        const ww = (size * img.naturalWidth) / img.naturalHeight;
        const end = i === ROUTE.length - 1;
        const x = end ? w + ww * 0.5 - Math.min(1, u * 1.35) * (w * 0.36 + ww * 0.5) : w + ww / 2 - u * (w + ww);
        g.globalAlpha = 0.92;
        g.drawImage(img, x - ww / 2, h * 0.5 - size / 2 + (i % 2 ? -0.12 : 0.1) * h, ww, size);
        g.globalAlpha = 1;
      });
    }
    for (const o of s.things) {
      if (o.kind === 'yildiz') star(g, o.x, o.y, o.r + Math.sin(t * 6 + o.x * 0.02) * 1.2, '#ffd43b');
      else if (o.kind === 'miknatis') {
        g.font = "34px 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif";
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillStyle = '#fff';
        g.fillText('🧲', o.x, o.y);
        g.textBaseline = 'alphabetic';
      } else rock(g, o);
    }
    for (const p of s.sparks) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.a -= dt * 2.2;
      g.fillStyle = `rgba(255,236,150,${Math.max(0, p.a)})`;
      g.fillRect(p.x, p.y, 4, 4);
    }
    s.sparks = s.sparks.filter((p) => p.a > 0);
    const sy = (mode === 'hazir' ? 0.5 + Math.sin(t * 1.6) * 0.03 : s.y) * h;
    if (s.magnet > 0) {
      g.strokeStyle = `rgba(255,135,135,${0.4 + 0.3 * Math.sin(t * 10)})`;
      g.lineWidth = 3;
      g.beginPath();
      g.arc(shipX, sy, 46 + 4 * Math.sin(t * 8), 0, Math.PI * 2);
      g.stroke();
    }
    ship(g, shipX, sy, (s.ty - s.y) * 2.2 + (s.dizzy > 0 ? Math.sin(t * 34) * 0.28 : 0), t);
    if (s.dizzy > 0) paintLabel(g, '💫', shipX, sy - 38, '#fff', 26);
    if (moving) {
      // Yol çizgisi
      const x0 = w * 0.2;
      const x1 = w * 0.8;
      g.strokeStyle = 'rgba(255,255,255,.3)';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x0, h - 22);
      g.lineTo(x1, h - 22);
      g.stroke();
      ROUTE.forEach((id, i) => {
        const img = ballImage(id);
        const x = x0 + ((i + 0.7) / ROUTE.length) * (x1 - x0);
        if (img.complete && img.naturalWidth) g.drawImage(img, x - 11 * (img.naturalWidth / img.naturalHeight), h - 33, 22 * (img.naturalWidth / img.naturalHeight), 22);
      });
      g.font = "22px 'Segoe UI Emoji', sans-serif";
      g.textAlign = 'center';
      g.fillStyle = '#fff';
      g.fillText('▼', x0 + (s.t / total) * (x1 - x0), h - 36);
    }
  });

  return (
    <div className="game-page">
      <GameBar icon="🚀" title="Gezegen Ekspresi">
        <span className="chip express-chip">⭐ {hud.stars}</span>
        <span className="chip">🏅 En çok: {Math.max(record, hud.stars)}</span>
        {hud.magnet && <span className="chip">🧲 Mıknatıs açık!</span>}
      </GameBar>
      <div className="game-view panel">
        <canvas
          ref={cv}
          className="fill-canvas"
          role="img"
          aria-label="Gezegen Ekspresi"
          onPointerMove={(e) => {
            const b = e.currentTarget.getBoundingClientRect();
            usingMouse.current = true;
            run.current.ty = Math.max(0.06, Math.min(0.94, (e.clientY - b.top) / b.height));
          }}
        />
        {mode === 'yol' && hud.stop >= 0 && (
          <div className="express-stop" key={hud.stop}>
            {STOPS[ROUTE[hud.stop]]}
          </div>
        )}
        {mode === 'hazir' && (
          <div className="game-card panel pop-in">
            <span className="game-card-icon">🚀</span>
            <h2>Merkür’den Neptün’e!</h2>
            <p>Fareyi oynat ya da ▲ ▼ tuşlarını kullan. Yıldızları topla, göktaşlarının çevresinden dolan.</p>
            <div className="game-card-btns">
              <button className="btn btn-primary btn-big" onClick={start} autoFocus>
                Yola çık!
              </button>
            </div>
          </div>
        )}
        {mode === 'bitti' && (
          <div className="game-card panel pop-in">
            <span className="game-card-icon">{hud.stars >= 60 ? '🏆' : '🎉'}</span>
            <h2>Son durak: {getWorld('neptun').nameTr}!</h2>
            <p>
              {hud.stars} yıldız topladın.{' '}
              {hud.stars > wasBest && wasBest > 0 ? 'Bu senin yeni rekorun!' : hud.stars >= 60 ? 'Harika bir yolculuktu!' : '60 yıldıza ulaşırsan bir rozet kazanırsın.'}
            </p>
            <div className="game-card-btns">
              <button className="btn btn-primary" onClick={start}>
                ↺ Bir daha git
              </button>
            </div>
          </div>
        )}
      </div>
      <p className="game-tip">💡 Gerçekte gezegenler böyle dizili durmaz; Neptün’e giden tek araç Voyager 2, yolculuğu 12 yıl sürdü!</p>
    </div>
  );
}

function rock(g: CanvasRenderingContext2D, o: Thing): void {
  g.save();
  g.translate(o.x, o.y);
  g.rotate(o.rot);
  g.fillStyle = '#8a7f78';
  g.strokeStyle = '#4b433f';
  g.lineWidth = 2.5;
  g.beginPath();
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const r = o.r * (0.82 + 0.2 * Math.sin(i * 2.7 + o.r));
    g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = '#6b615b';
  for (const [x, y, r] of [[-0.3, -0.2, 0.24], [0.32, 0.18, 0.17], [-0.05, 0.42, 0.14]]) {
    g.beginPath();
    g.arc(x * o.r, y * o.r, r * o.r, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

function ship(g: CanvasRenderingContext2D, x: number, y: number, rot: number, t: number): void {
  g.save();
  g.translate(x, y);
  g.rotate(Math.max(-0.5, Math.min(0.5, rot)));
  const l = 34 + 8 * Math.sin(t * 40);
  const gr = g.createLinearGradient(-28, 0, -28 - l, 0);
  gr.addColorStop(0, 'rgba(255,245,200,.95)');
  gr.addColorStop(0.4, 'rgba(255,160,50,.85)');
  gr.addColorStop(1, 'rgba(255,80,20,0)');
  g.fillStyle = gr;
  g.beginPath();
  g.moveTo(-27, -8);
  g.quadraticCurveTo(-30 - l * 0.5, -12, -28 - l, 0);
  g.quadraticCurveTo(-30 - l * 0.5, 12, -27, 8);
  g.fill();
  g.fillStyle = '#ff6b6b';
  g.beginPath();
  g.moveTo(-26, -10);
  g.lineTo(-34, -25);
  g.lineTo(-6, -13);
  g.moveTo(-26, 10);
  g.lineTo(-34, 25);
  g.lineTo(-6, 13);
  g.fill();
  g.fillStyle = '#f6f8ff';
  g.beginPath();
  g.moveTo(-28, -11);
  g.quadraticCurveTo(14, -22, 38, 0);
  g.quadraticCurveTo(14, 22, -28, 11);
  g.closePath();
  g.fill();
  g.fillStyle = '#ff6b6b';
  g.beginPath();
  g.moveTo(22, -10.5);
  g.quadraticCurveTo(32, -6, 38, 0);
  g.quadraticCurveTo(32, 6, 22, 10.5);
  g.closePath();
  g.fill();
  g.fillStyle = '#25306e';
  g.beginPath();
  g.arc(7, 0, 8, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#8fd3ff';
  g.beginPath();
  g.arc(7, 0, 5.5, 0, Math.PI * 2);
  g.fill();
  g.restore();
}
