import { seeded } from '../../domain/random';
import { getCargo, type RocketDesign, type StageSize } from '../../domain/rocket';
import { ballImage, paintLabel } from '../gravity/gravityPaint';

type G = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

export const SIZE: Record<StageSize, { w: number; h: number; body: string; band: string }> = {
  kucuk: { w: 38, h: 60, body: '#f4f6ff', band: '#da77f2' },
  orta: { w: 50, h: 100, body: '#f4f6ff', band: '#63e6be' },
  buyuk: { w: 66, h: 150, body: '#f4f6ff', band: '#ff8a4c' },
};
const NOZZLE = 14;
const CARGO_H = 78;
const BOOST = { w: 24, h: 112 };

export function rocketHeight(d: RocketDesign, from = 0): number {
  return d.stages.slice(from).reduce((s, x) => s + SIZE[x].h + NOZZLE, 0) + CARGO_H;
}

function metal(g: G, w: number, color: string): CanvasGradient {
  const gr = g.createLinearGradient(-w / 2, 0, w / 2, 0);
  gr.addColorStop(0, '#8f97bd');
  gr.addColorStop(0.28, color);
  gr.addColorStop(0.6, color);
  gr.addColorStop(1, '#7c84ad');
  return gr;
}

export function paintFlame(g: G, w: number, len: number, t: number): void {
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (const [k, c] of [
    [1, 'rgba(255,90,20,.75)'],
    [0.7, 'rgba(255,190,60,.85)'],
    [0.38, 'rgba(255,255,235,.95)'],
  ] as const) {
    const l = len * k * (0.85 + 0.15 * Math.sin(t * 47) + 0.1 * Math.sin(t * 31 + 1));
    const ww = w * (0.35 + 0.65 * k);
    const gr = g.createLinearGradient(0, 0, 0, l);
    gr.addColorStop(0, c);
    gr.addColorStop(1, 'rgba(255,80,10,0)');
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(-ww / 2, 0);
    g.quadraticCurveTo(-ww * 0.7, l * 0.45, 0, l);
    g.quadraticCurveTo(ww * 0.7, l * 0.45, ww / 2, 0);
    g.fill();
  }
  g.restore();
}

/** Tek kademe; (0,0) alt orta nokta */
export function paintStage(g: G, id: StageSize, no: number): void {
  const s = SIZE[id];
  g.fillStyle = '#4a5280';
  g.beginPath();
  g.moveTo(-s.w * 0.17, -NOZZLE);
  g.lineTo(s.w * 0.17, -NOZZLE);
  g.lineTo(s.w * 0.28, 0);
  g.lineTo(-s.w * 0.28, 0);
  g.fill();
  g.fillStyle = metal(g, s.w, s.body);
  g.beginPath();
  g.roundRect(-s.w / 2, -NOZZLE - s.h, s.w, s.h, 4);
  g.fill();
  g.fillStyle = s.band;
  g.fillRect(-s.w / 2, -NOZZLE - s.h * 0.22, s.w, s.h * 0.1);
  g.fillRect(-s.w / 2, -NOZZLE - s.h + 4, s.w, 5);
  g.fillStyle = '#2b3270';
  g.font = `800 ${Math.round(s.w * 0.42)}px 'Baloo 2', sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(String(no), 0, -NOZZLE - s.h * 0.56);
  g.textBaseline = 'alphabetic';
}

function paintBooster(g: G): void {
  g.fillStyle = '#4a5280';
  g.fillRect(-7, -8, 14, 8);
  g.fillStyle = metal(g, BOOST.w, '#ffe3d1');
  g.beginPath();
  g.moveTo(-BOOST.w / 2, -8);
  g.lineTo(-BOOST.w / 2, -BOOST.h + 20);
  g.quadraticCurveTo(0, -BOOST.h - 16, BOOST.w / 2, -BOOST.h + 20);
  g.lineTo(BOOST.w / 2, -8);
  g.fill();
  g.fillStyle = '#ff6b6b';
  g.fillRect(-BOOST.w / 2, -30, BOOST.w, 8);
}

export function boosterXs(d: RocketDesign): number[] {
  const w = SIZE[d.stages[0]].w;
  const near = w / 2 + BOOST.w / 2 - 2;
  return d.boosters === 0 ? [] : d.boosters === 2 ? [-near, near] : [-near - 18, near + 18, -near + 6, near - 6];
}

export function paintCargo(g: G, d: RocketDesign, open = false): void {
  const w = 52;
  if (!open) {
    g.fillStyle = metal(g, w, '#ffffff');
    g.beginPath();
    g.moveTo(-w / 2, 0);
    g.lineTo(-w / 2, -38);
    g.quadraticCurveTo(-w * 0.42, -CARGO_H + 6, 0, -CARGO_H);
    g.quadraticCurveTo(w * 0.42, -CARGO_H + 6, w / 2, -38);
    g.lineTo(w / 2, 0);
    g.fill();
    g.fillStyle = '#25306e';
    g.beginPath();
    g.arc(0, -30, 19, 0, TAU);
    g.fill();
    g.strokeStyle = '#ffd43b';
    g.lineWidth = 3;
    g.stroke();
  }
  g.font = "25px 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif";
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#fff';
  g.fillText(getCargo(d.cargo).icon, 0, -28);
  g.textBaseline = 'alphabetic';
}

/** Roketin kalan kısmı; (0,0) alt orta. `flame` 0–1 */
export function paintRocket(g: G, d: RocketDesign, from: number, flame: number, t: number): void {
  if (from < d.stages.length && flame > 0) paintFlame(g, SIZE[d.stages[from]].w * 0.62, (70 + SIZE[d.stages[from]].h * 0.8) * flame, t);
  if (from === 0) {
    const xs = boosterXs(d);
    xs.forEach((x, i) => {
      g.save();
      g.translate(x, i > 1 ? 4 : 0);
      if (flame > 0) paintFlame(g, 20, 105 * flame, t + i);
      paintBooster(g);
      g.restore();
    });
  }
  let y = 0;
  d.stages.forEach((id, i) => {
    if (i < from) return;
    g.save();
    g.translate(0, y);
    const above = d.stages[i + 1];
    // Kademeler arası geçiş
    const topW = above ? SIZE[above].w : 52;
    paintStage(g, id, i + 1);
    g.fillStyle = '#c7cdec';
    g.beginPath();
    g.moveTo(-SIZE[id].w / 2, -NOZZLE - SIZE[id].h);
    g.lineTo(SIZE[id].w / 2, -NOZZLE - SIZE[id].h);
    g.lineTo(topW / 2, -NOZZLE - SIZE[id].h - NOZZLE);
    g.lineTo(-topW / 2, -NOZZLE - SIZE[id].h - NOZZLE);
    g.fill();
    g.restore();
    y -= SIZE[id].h + NOZZLE;
  });
  g.save();
  g.translate(0, y);
  paintCargo(g, d, from > d.stages.length);
  g.restore();
}

const rnd = seeded(11);
const STARS = Array.from({ length: 140 }, () => ({ x: rnd(), y: rnd(), s: 0.7 + rnd() * 1.6 }));
const CLOUDS = Array.from({ length: 14 }, () => ({ x: rnd(), km: 1.2 + rnd() * 9, s: 0.7 + rnd() * 1.1 }));

const lerp = (a: number, b: number, k: number) => a + (b - a) * Math.max(0, Math.min(1, k));
const mix = (a: number[], b: number[], k: number) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k))).join(',')})`;

/** Gökyüzü, rampa ve Dünya'nın kıvrımı. `km`: yükseklik */
export function paintSky(g: G, w: number, h: number, km: number): void {
  const k = Math.min(1, km / 45);
  const sky = g.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, mix([46, 120, 214], [4, 5, 20], k * 1.3));
  sky.addColorStop(1, mix([190, 226, 255], [16, 34, 92], k));
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);
  g.globalAlpha = Math.max(0, Math.min(1, (km - 18) / 40));
  g.fillStyle = '#fff';
  for (const s of STARS) g.fillRect(s.x * w, ((s.y * h + km * 1.5) % h), s.s, s.s);
  g.globalAlpha = 1;
  const PX = 210;
  for (const c of CLOUDS) {
    const y = h * 0.45 - c.km * PX + km * PX;
    if (y < -80 || y > h + 80) continue;
    g.fillStyle = 'rgba(255,255,255,.85)';
    for (const [dx, dy, r] of [[-42, 8, 28], [0, 0, 38], [42, 8, 26]]) {
      g.beginPath();
      g.ellipse(c.x * w + dx * c.s, y + dy * c.s, r * 1.35 * c.s, r * 0.72 * c.s, 0, 0, TAU);
      g.fill();
    }
  }
  const gy = h - 70 + km * PX;
  if (gy < h + 40) {
    g.fillStyle = '#3f8f55';
    g.fillRect(0, gy, w, h);
    g.fillStyle = '#5ab470';
    g.fillRect(0, gy, w, 8);
    g.fillStyle = '#6a7195';
    g.fillRect(w / 2 - 120, gy - 6, 240, 18);
    // Rampa kulesi
    g.strokeStyle = '#e8590c';
    g.lineWidth = 5;
    const tx = w / 2 - 148;
    g.beginPath();
    g.moveTo(tx - 16, gy);
    g.lineTo(tx - 16, gy - 330);
    g.moveTo(tx + 16, gy);
    g.lineTo(tx + 16, gy - 330);
    for (let i = 0; i < 11; i++) {
      g.moveTo(tx - 16, gy - i * 30);
      g.lineTo(tx + 16, gy - (i + 1) * 30);
    }
    g.stroke();
  }
  if (km > 40) {
    const a = Math.min(1, (km - 40) / 40);
    const R = lerp(5200, 1500, (km - 40) / 170);
    const cy = h + R - lerp(0, 150, a);
    const halo = g.createRadialGradient(w / 2, cy, R * 0.985, w / 2, cy, R * 1.05);
    halo.addColorStop(0, 'rgba(120,190,255,.85)');
    halo.addColorStop(1, 'rgba(120,190,255,0)');
    g.globalAlpha = a;
    g.fillStyle = halo;
    g.beginPath();
    g.arc(w / 2, cy, R * 1.05, 0, TAU);
    g.fill();
    g.fillStyle = '#1f63b8';
    g.beginPath();
    g.arc(w / 2, cy, R, 0, TAU);
    g.fill();
    g.save();
    g.clip();
    g.fillStyle = 'rgba(86,160,96,.75)';
    for (const [dx, dy, rx, ry] of [[-0.2, 0.03, 0.12, 0.018], [0.08, 0.02, 0.09, 0.02], [0.28, 0.045, 0.08, 0.014]]) {
      g.beginPath();
      g.ellipse(w / 2 + dx * R, cy - R + dy * R, rx * R, ry * R, 0.1, 0, TAU);
      g.fill();
    }
    g.fillStyle = 'rgba(255,255,255,.55)';
    for (const [dx, dy, rx] of [[-0.32, 0.02, 0.1], [-0.05, 0.05, 0.14], [0.18, 0.012, 0.09]]) {
      g.beginPath();
      g.ellipse(w / 2 + dx * R, cy - R + dy * R, rx * R, 0.006 * R, 0, 0, TAU);
      g.fill();
    }
    g.restore();
    g.globalAlpha = 1;
  }
}

function space(g: G, w: number, h: number): void {
  g.fillStyle = '#05061a';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff';
  for (const s of STARS) {
    g.globalAlpha = 0.35 + s.s * 0.3;
    g.fillRect(s.x * w, s.y * h, s.s, s.s);
  }
  g.globalAlpha = 1;
}

function drawBall(g: G, id: string, x: number, y: number, size: number): void {
  const img = ballImage(id);
  if (img.complete && img.naturalWidth) g.drawImage(img, x - size / 2, y - size / 2, size, size);
}

function cargoDot(g: G, icon: string, x: number, y: number, size = 30): void {
  g.font = `${size}px 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#fff';
  g.fillText(icon, x, y);
  g.textBaseline = 'alphabetic';
}

/** Yolculuk haritası. `k`: 0–1 ilerleme, `t`: saniye */
export function paintMap(g: G, w: number, h: number, where: 'uzay' | 'yorunge' | 'ay' | 'mars', icon: string, k: number, t: number, maxKm: number | null): void {
  space(g, w, h);
  const cx = w / 2;
  const cy = h / 2;
  const trail = (pts: [number, number][]) => {
    g.strokeStyle = '#ffd43b';
    g.lineWidth = 3;
    g.setLineDash([3, 8]);
    g.lineCap = 'round';
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
    g.setLineDash([]);
  };
  if (where === 'uzay') {
    // Çık ve geri düş
    const R = 900;
    const ground = h - 120;
    g.fillStyle = '#1f63b8';
    g.beginPath();
    g.arc(cx, ground + R, R, 0, TAU);
    g.fill();
    g.strokeStyle = 'rgba(120,190,255,.7)';
    g.lineWidth = 10;
    g.stroke();
    const line = ground - 130;
    g.setLineDash([10, 8]);
    g.strokeStyle = 'rgba(255,255,255,.6)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(cx - 330, line);
    g.lineTo(cx + 330, line);
    g.stroke();
    g.setLineDash([]);
    paintLabel(g, 'Uzayın sınırı: 100 km', cx + 220, line - 10, '#fff', 16);
    const top = Math.min(ground - 60, 130 * Math.max(1.12, Math.min(2.6, (maxKm ?? 100) / 100)));
    const at = (u: number): [number, number] => [cx - 190 + 380 * u, ground - 10 - top * 4 * u * (1 - u)];
    const n = Math.max(2, Math.round(k * 60));
    trail(Array.from({ length: n }, (_, i) => at((i / (n - 1)) * k)));
    const [x, y] = at(k);
    cargoDot(g, icon, x, y - 12, 34);
    if (k > 0.72) cargoDot(g, '🪂', x, y - 46, 40);
    if (k > 0.5 && maxKm) paintLabel(g, `En yüksek: ${maxKm.toLocaleString('tr-TR')} km`, cx, ground - top - 40);
    return;
  }
  if (where === 'yorunge') {
    const size = Math.min(w, h) * 0.5;
    const r = size * 0.72;
    const a = -2.2 + k * TAU * 1.25;
    const squash = 0.42;
    const p = (q: number): [number, number] => [cx + Math.cos(q) * r, cy + Math.sin(q) * r * squash];
    const back = Math.sin(a) < 0;
    g.strokeStyle = 'rgba(255,212,59,.55)';
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(cx, cy, r, r * squash, 0, Math.PI, TAU);
    g.stroke();
    if (back) cargoDot(g, icon, ...p(a), 24);
    drawBall(g, 'dunya', cx, cy, size);
    g.beginPath();
    g.ellipse(cx, cy, r, r * squash, 0, 0, Math.PI);
    g.stroke();
    if (!back) cargoDot(g, icon, ...p(a), 36);
    return;
  }
  if (where === 'ay') {
    const ex = w * 0.17;
    const mx = w * 0.84;
    const my = h * 0.36;
    const ey = h * 0.6;
    drawBall(g, 'dunya', ex, ey, 150);
    drawBall(g, 'ay', mx, my, 64);
    paintLabel(g, 'Dünya', ex, ey + 104, '#fff', 18);
    paintLabel(g, 'Ay', mx, my + 62, '#fff', 18);
    const at = (u: number): [number, number] => {
      const v = 1 - u;
      return [
        v ** 3 * (ex + 40) + 3 * v * v * u * (w * 0.36) + 3 * v * u * u * (w * 0.6) + u ** 3 * (mx - 8),
        v ** 3 * (ey - 80) + 3 * v * v * u * (h * 0.06) + 3 * v * u * u * (h * 0.12) + u ** 3 * (my - 36),
      ];
    };
    trail(Array.from({ length: 50 }, (_, i) => at((i / 49) * k)));
    const [x, y] = at(k);
    cargoDot(g, icon, x, y, 32);
    paintLabel(g, `${Math.min(3, Math.floor(k * 3) + 1)}. gün`, cx, h - 40, '#63e6be');
    return;
  }
  // Mars: Güneş'in çevresinde yarım elips
  const R1 = Math.min(w, h) * 0.24;
  const R2 = R1 * 1.52;
  const sunGlow = g.createRadialGradient(cx, cy, 5, cx, cy, 90);
  sunGlow.addColorStop(0, 'rgba(255,220,120,.9)');
  sunGlow.addColorStop(1, 'rgba(255,170,50,0)');
  g.fillStyle = sunGlow;
  g.fillRect(cx - 90, cy - 90, 180, 180);
  drawBall(g, 'gunes', cx, cy, 56);
  for (const r of [R1, R2]) {
    g.strokeStyle = 'rgba(143,156,255,.45)';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(cx, cy, r, 0, TAU);
    g.stroke();
  }
  // Saat yönünün tersine; Dünya 1 yılda, Mars 1,88 yılda döner; yol 0,71 yıl
  const earthA = Math.PI * 1.08;
  const months = k * 8.5;
  const eA = earthA - (months / 12) * TAU;
  const marsA = earthA - Math.PI + ((8.5 - months) / 22.6) * TAU;
  drawBall(g, 'dunya', cx + Math.cos(eA) * R1, cy + Math.sin(eA) * R1, 34);
  drawBall(g, 'mars', cx + Math.cos(marsA) * R2, cy + Math.sin(marsA) * R2, 26);
  const sma = (R1 + R2) / 2;
  const ecc = (R2 - R1) / (R2 + R1);
  const at = (u: number): [number, number] => {
    const th = u * Math.PI;
    const r = (sma * (1 - ecc * ecc)) / (1 + ecc * Math.cos(th));
    return [cx + Math.cos(earthA - th) * r, cy + Math.sin(earthA - th) * r];
  };
  trail(Array.from({ length: 50 }, (_, i) => at((i / 49) * k)));
  const [x, y] = at(k);
  cargoDot(g, icon, x, y + Math.sin(t * 3) * 1.5, 30);
  paintLabel(g, `${Math.max(1, Math.ceil(k * 7))}. ay`, cx, h - 30, '#63e6be');
}
