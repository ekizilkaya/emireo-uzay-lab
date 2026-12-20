import { ballUrl } from '../../assets';
import { seeded } from '../../domain/random';
import type { StageVisual } from '../../domain/starlife';

/** Yıldızın hayat evrelerini tuvale çizer. `k`: evrenin ilerleyişi 0–1, `t`: saniye */

type G = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

const rnd = seeded(42);
const SPECKS = Array.from({ length: 640 }, () => ({ a: rnd() * TAU, r: 0.12 + rnd() ** 0.7, s: 1.2 + rnd() * 3.6, w: 0.5 + rnd(), h: rnd() }));
const SKY = Array.from({ length: 130 }, () => ({ x: rnd(), y: rnd(), s: 0.6 + rnd() * 1.4, p: rnd() * TAU }));
const BLOBS = Array.from({ length: 16 }, () => ({ a: rnd() * TAU, r: 0.15 + rnd() * 0.75, s: 0.35 + rnd() * 0.5, h: rnd() }));
const DEBRIS = Array.from({ length: 260 }, () => ({ a: rnd() * TAU, v: 0.35 + rnd() * 0.75, s: 1 + rnd() * 4, h: rnd() }));

let earth: HTMLImageElement | null = null;

const clamp = (n: number) => Math.max(0, Math.min(1, n));
const ease = (n: number) => {
  const x = clamp(n);
  return x * x * (3 - 2 * x);
};

function hexRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const rgba = (hex: string, a: number) => `rgba(${hexRgb(hex).join(',')},${a})`;
function mixHex(a: string, b: string, k: number): string {
  const [x, y] = [hexRgb(a), hexRgb(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('')}`;
}

function disc(g: G, r: number, fill: string | CanvasGradient): void {
  g.fillStyle = fill;
  g.beginPath();
  g.arc(0, 0, r, 0, TAU);
  g.fill();
}

function glow(g: G, r: number, color: string, alpha: number): void {
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, r);
  gr.addColorStop(0, rgba(color, alpha));
  gr.addColorStop(0.4, rgba(color, alpha * 0.4));
  gr.addColorStop(1, rgba(color, 0));
  g.globalCompositeOperation = 'lighter';
  disc(g, r, gr);
  g.globalCompositeOperation = 'source-over';
}

/** Kaynayan yüzeyli parlak top */
function ball(g: G, r: number, color: string, t: number, opts: { flare?: number; spots?: number } = {}): void {
  glow(g, r * (2.7 + 0.12 * Math.sin(t * 2.1)), color, 0.55 * (opts.flare ?? 1));
  const gr = g.createRadialGradient(-r * 0.2, -r * 0.2, r * 0.05, 0, 0, r);
  gr.addColorStop(0, mixHex(color, '#ffffff', 0.85));
  gr.addColorStop(0.55, mixHex(color, '#ffffff', 0.25));
  gr.addColorStop(1, mixHex(color, '#30060a', 0.22));
  disc(g, r, gr);
  g.save();
  g.beginPath();
  g.arc(0, 0, r, 0, TAU);
  g.clip();
  const n = opts.spots ?? 46;
  for (let i = 0; i < n; i++) {
    const s = SPECKS[i];
    const x = ((s.a / TAU + t * 0.012 * s.w) % 1) * 2.6 - 1.3;
    const y = (s.h * 2 - 1) * 0.95;
    const size = r * (0.1 + 0.12 * s.w);
    g.fillStyle = rgba(i % 2 ? '#ffffff' : color, 0.1 + 0.07 * Math.sin(t * 2 + i));
    g.beginPath();
    g.ellipse(x * r, y * r, size, size * 0.7, 0, 0, TAU);
    g.fill();
  }
  g.restore();
}

function nebula(g: G, R: number, color: string, t: number, k: number, density: number): void {
  const shrink = 1 - 0.72 * ease(k);
  g.globalCompositeOperation = 'lighter';
  for (const b of BLOBS) {
    const a = b.a + t * 0.05 + k * 1.5;
    const x = Math.cos(a) * b.r * R * shrink;
    const y = Math.sin(a) * b.r * R * 0.72 * shrink;
    const r = b.s * R * (0.35 + 0.65 * density) * (0.5 + shrink * 0.5);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    const c = b.h < 0.34 ? '#b04ad8' : b.h < 0.67 ? '#3f6bff' : '#ff5c8a';
    gr.addColorStop(0, rgba(c, 0.22));
    gr.addColorStop(1, rgba(c, 0));
    g.fillStyle = gr;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const n = Math.floor(90 + density * (SPECKS.length - 90));
  for (let i = 0; i < n; i++) {
    const s = SPECKS[i];
    const a = s.a + (t * 0.12 * s.w + k * 5 * s.w) / (0.4 + s.r);
    const r = s.r * R * shrink;
    g.fillStyle = rgba(mixHex('#ffffff', color, s.h), 0.75);
    g.beginPath();
    g.arc(Math.cos(a) * r, Math.sin(a) * r * 0.72, s.s * 0.7, 0, TAU);
    g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  glow(g, R * 0.5 * (0.4 + ease(k)), color, 0.25 + 0.55 * ease(k));
}

/** Kütleye göre ekrandaki yarıçap (gerçek oranlar ekrana sığmazdı) */
export function starRadius(mass: number): number {
  return 34 + 27 * Math.log10(mass / 0.02);
}

export function paintStar(
  g: G,
  w: number,
  h: number,
  o: { visual: StageVisual | 'gaz'; k: number; t: number; mass: number; color: string },
): void {
  const { visual, k, t, mass, color } = o;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = '#05061a';
  g.fillRect(0, 0, w, h);
  for (const s of SKY) {
    g.fillStyle = `rgba(255,255,255,${0.35 + 0.3 * Math.sin(t * 1.5 + s.p)})`;
    g.fillRect(s.x * w, s.y * h, s.s * (w / 900), s.s * (w / 900));
  }
  const s = Math.min(w / 900, h / 560);
  g.translate(w / 2, h / 2);
  g.scale(s, s);
  const r0 = starRadius(mass);
  const density = clamp(Math.log10(mass / 0.02) / 3.5);

  switch (visual) {
    case 'gaz':
      nebula(g, 235, color, t, 0, density);
      break;
    case 'bulutsu':
      nebula(g, 235, color, t, k, density);
      break;
    case 'on-yildiz': {
      const r = r0 * (0.35 + 0.5 * ease(k));
      const hot = mixHex('#8a1f1f', color, ease(k) * 0.8);
      g.save();
      g.scale(1, 0.24);
      for (let i = 4; i > 0; i--) {
        const rr = r * (1.4 + i * 0.75);
        const gr = g.createRadialGradient(0, 0, r, 0, 0, rr);
        gr.addColorStop(0, rgba('#ff9a4d', 0.4));
        gr.addColorStop(1, rgba('#6b3a8a', 0));
        disc(g, rr, gr);
      }
      for (let i = 0; i < 200; i++) {
        const p = SPECKS[i];
        const rr = r * (1.3 + p.r * 2.9 * (1 - 0.35 * k));
        const a = p.a + (t * 1.6) / (0.5 + p.r);
        g.fillStyle = rgba('#ffc58a', 0.7);
        g.beginPath();
        g.ellipse(Math.cos(a) * rr, Math.sin(a) * rr, p.s * 0.6, p.s * 2.2, 0, 0, TAU);
        g.fill();
      }
      g.restore();
      g.globalCompositeOperation = 'lighter';
      for (const d of [-1, 1]) {
        const gr = g.createLinearGradient(0, 0, 0, d * 245);
        gr.addColorStop(0, rgba('#9ec5ff', 0.5 * ease(k * 2)));
        gr.addColorStop(1, rgba('#9ec5ff', 0));
        g.fillStyle = gr;
        g.beginPath();
        g.moveTo(-6, 0);
        g.lineTo(-20 - 4 * Math.sin(t * 9), d * 245);
        g.lineTo(20 + 4 * Math.sin(t * 8), d * 245);
        g.lineTo(6, 0);
        g.fill();
      }
      g.globalCompositeOperation = 'source-over';
      ball(g, r, hot, t, { flare: 0.7 });
      break;
    }
    case 'soluk': {
      const r = r0 * 1.25;
      glow(g, r * 1.8, '#a8452e', 0.4);
      const gr = g.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
      gr.addColorStop(0, '#b35b41');
      gr.addColorStop(1, '#2d0f16');
      disc(g, r, gr);
      g.save();
      g.beginPath();
      g.arc(0, 0, r, 0, TAU);
      g.clip();
      for (let i = -4; i <= 4; i++) {
        g.fillStyle = i % 2 ? 'rgba(255,170,120,.13)' : 'rgba(40,0,20,.22)';
        g.fillRect(-r, i * r * 0.22 + Math.sin(t * 0.7 + i) * 2, r * 2, r * 0.15);
      }
      g.restore();
      break;
    }
    case 'ana-kol':
      ball(g, r0 * (0.85 + 0.15 * ease(k * 4)), color, t, { flare: 1 + 0.8 * (1 - ease(k * 3)) });
      break;
    case 'kirmizi-dev': {
      const r = r0 + (212 - r0) * ease(k * 1.5);
      ball(g, r, mixHex(color, '#ff5a30', ease(k * 1.6)), t, { flare: 0.7, spots: 90 });
      break;
    }
    case 'super-dev': {
      const r = r0 + (222 - r0) * ease(k * 1.5);
      ball(g, r, mixHex(color, '#ff4a2a', ease(k * 1.4)), t, { flare: 0.8, spots: 110 });
      // Soğan gibi katmanlı merkez
      const a = ease((k - 0.35) * 2.5);
      const layers: [number, string, string][] = [
        [110, '#ffb27a', 'helyum'],
        [84, '#ffd08a', 'karbon'],
        [58, '#9fe0ff', 'oksijen'],
        [30, '#c9ccd6', 'demir'],
      ];
      g.globalAlpha = a;
      layers.forEach(([lr, c, name]) => {
        disc(g, lr, c);
        g.strokeStyle = 'rgba(60,10,10,.5)';
        g.lineWidth = 2;
        g.stroke();
        g.fillStyle = '#2a0a0a';
        g.font = '800 13px Nunito, sans-serif';
        g.textAlign = 'center';
        g.fillText(name, 0, name === 'demir' ? 5 : -lr + 17);
      });
      g.globalAlpha = 1;
      break;
    }
    case 'gezegenimsi': {
      const e = ease(k * 1.15);
      const shells: [number, string][] = [
        [245, '#ff5c5c'],
        [205, '#ffb54a'],
        [160, '#5cffc4'],
        [115, '#5c9dff'],
      ];
      g.globalCompositeOperation = 'lighter';
      for (const [max, c] of shells) {
        const r = 40 + (max - 40) * e;
        const gr = g.createRadialGradient(0, 0, r * 0.55, 0, 0, r);
        gr.addColorStop(0, rgba(c, 0));
        gr.addColorStop(0.75, rgba(c, 0.5));
        gr.addColorStop(1, rgba(c, 0));
        g.fillStyle = gr;
        g.beginPath();
        for (let a = 0; a <= TAU + 0.01; a += 0.1) {
          const rr = r * (1 + 0.05 * Math.sin(a * 6 + max + t * 0.4) + 0.03 * Math.cos(a * 11));
          g.lineTo(Math.cos(a) * rr * 1.12, Math.sin(a) * rr * 0.92);
        }
        g.fill();
      }
      g.globalCompositeOperation = 'source-over';
      ball(g, 60 * (1 - e) + 9, '#eaf2ff', t);
      break;
    }
    case 'supernova': {
      // Önce çöküş, sonra patlama
      if (k < 0.14) {
        const c = 1 - ease(k / 0.14) * 0.93;
        ball(g, 222 * c, mixHex('#ff4a2a', '#ffffff', 1 - c), t, { spots: 60 });
        break;
      }
      const e = 1 - (1 - (k - 0.14) / 0.86) ** 3;
      const flash = Math.max(0, 1 - (k - 0.14) / 0.2);
      g.globalCompositeOperation = 'lighter';
      for (const [max, c] of [
        [330, '#ff6a3d'],
        [270, '#ffd43b'],
        [200, '#9e7bff'],
        [150, '#4dd6ff'],
      ] as const) {
        const r = 10 + max * e;
        const gr = g.createRadialGradient(0, 0, r * 0.45, 0, 0, r * 1.16);
        gr.addColorStop(0, rgba(c, 0));
        gr.addColorStop(0.7, rgba(c, 0.55 * (1 - e * 0.45)));
        gr.addColorStop(1, rgba(c, 0));
        g.fillStyle = gr;
        g.beginPath();
        for (let a = 0; a <= TAU + 0.01; a += 0.08) {
          const rr = r * (1 + 0.09 * Math.sin(a * 9 + max) + 0.06 * Math.sin(a * 17));
          g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
        g.fill();
      }
      for (const d of DEBRIS) {
        const r = 340 * d.v * e;
        g.strokeStyle = rgba(d.h < 0.5 ? '#ffe3a1' : '#a5d8ff', 0.9 * (1 - e * 0.5));
        g.lineWidth = d.s * 0.6;
        g.beginPath();
        g.moveTo(Math.cos(d.a) * r, Math.sin(d.a) * r);
        g.lineTo(Math.cos(d.a) * (r + 14 * d.v * (1.2 - e)), Math.sin(d.a) * (r + 14 * d.v * (1.2 - e)));
        g.stroke();
      }
      glow(g, 160 * (1 - e * 0.6), '#ffffff', 0.9 * (1 - e * 0.6));
      g.globalCompositeOperation = 'source-over';
      if (flash > 0) {
        g.fillStyle = `rgba(255,255,255,${flash * 0.7})`;
        g.fillRect(-w / s, -h / s, (2 * w) / s, (2 * h) / s);
      }
      break;
    }
    case 'beyaz-cuce': {
      glow(g, 130, '#cfe2ff', 0.6);
      ball(g, 34, '#e6efff', t, { spots: 12 });
      if (!earth) {
        earth = new Image();
        earth.src = ballUrl('dunya');
      }
      g.globalAlpha = ease(k * 3);
      if (earth.complete) g.drawImage(earth, 116, -36, 72, 72);
      g.fillStyle = '#cfd6ff';
      g.font = '800 17px Nunito, sans-serif';
      g.textAlign = 'center';
      g.fillText('Dünya', 152, 64);
      g.fillText('Beyaz cüce', 0, 74);
      g.globalAlpha = 1;
      break;
    }
    case 'notron': {
      const a = t * 3.1;
      g.save();
      g.rotate(0.35 * Math.sin(a) + 0.5);
      g.globalCompositeOperation = 'lighter';
      const wide = 10 + 58 * Math.abs(Math.cos(a));
      for (const d of [-1, 1]) {
        const gr = g.createLinearGradient(0, 0, 0, d * 330);
        gr.addColorStop(0, 'rgba(160,210,255,.85)');
        gr.addColorStop(1, 'rgba(160,210,255,0)');
        g.fillStyle = gr;
        g.beginPath();
        g.moveTo(-4, 0);
        g.lineTo(-wide, d * 330);
        g.lineTo(wide, d * 330);
        g.lineTo(4, 0);
        g.fill();
      }
      g.globalCompositeOperation = 'source-over';
      g.strokeStyle = 'rgba(170,150,255,.45)';
      g.lineWidth = 2;
      for (const m of [60, 100, 145]) {
        for (const d of [-1, 1]) {
          g.beginPath();
          g.ellipse((d * m) / 2, 0, m / 2, m * 0.62, 0, 0, TAU);
          g.stroke();
        }
      }
      g.restore();
      ball(g, 20, '#cfe6ff', t * 4, { spots: 10 });
      break;
    }
    case 'kara-delik': {
      const R = 66 * (0.35 + 0.65 * ease(k * 3));
      const ring = (front: boolean) => {
        g.save();
        g.rotate(-0.16);
        g.scale(1, 0.23);
        g.beginPath();
        g.rect(-600, front ? 0 : -2000, 1200, 2000);
        g.clip();
        g.globalCompositeOperation = 'lighter';
        const gr = g.createRadialGradient(0, 0, R * 1.25, 0, 0, R * 3.7);
        gr.addColorStop(0, 'rgba(255,250,225,.95)');
        gr.addColorStop(0.25, 'rgba(255,190,90,.8)');
        gr.addColorStop(0.6, 'rgba(255,95,40,.4)');
        gr.addColorStop(1, 'rgba(160,30,60,0)');
        g.fillStyle = gr;
        g.beginPath();
        g.arc(0, 0, R * 3.7, 0, TAU);
        g.arc(0, 0, R * 1.25, 0, TAU, true);
        g.fill();
        for (let i = 0; i < 260; i++) {
          const p = SPECKS[i];
          const rr = R * (1.35 + p.r * 2.1);
          const a = p.a + (t * 2.4) / p.r ** 0.6;
          g.fillStyle = rgba('#ffe9b8', 0.55);
          g.beginPath();
          g.ellipse(Math.cos(a) * rr, Math.sin(a) * rr, p.s * 0.7, p.s * 2.4, 0, 0, TAU);
          g.fill();
        }
        g.restore();
      };
      glow(g, R * 4, '#ff7a3d', 0.28);
      ring(false);
      disc(g, R * 1.12, '#000');
      // Işığın büküldüğü parlak halka
      for (const [lw, al] of [
        [14, 0.2],
        [7, 0.45],
        [2.5, 1],
      ]) {
        g.strokeStyle = `rgba(255,214,150,${al})`;
        g.lineWidth = lw;
        g.beginPath();
        g.arc(0, 0, R * 1.2, 0, TAU);
        g.stroke();
      }
      ring(true);
      break;
    }
  }
}
