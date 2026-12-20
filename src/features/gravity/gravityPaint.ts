import { ballUrl } from '../../assets';
import type { World } from '../../data/worlds';
import { seeded } from '../../domain/random';

type G = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

const images = new Map<string, HTMLImageElement>();
export function ballImage(id: string): HTMLImageElement {
  let i = images.get(id);
  if (!i) {
    i = new Image();
    i.src = ballUrl(id);
    images.set(id, i);
  }
  return i;
}

export function shade(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.round(Math.max(0, Math.min(255, k < 0 ? v * (1 + k) : v + (255 - v) * k)));
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

/** Yer yüksekliği (tuvalin altından px) */
export const GROUND_PX = 92;

const PARENT_SIZE: Partial<Record<string, number>> = { dunya: 92, jupiter: 250, saturn: 300, neptun: 190 };
const SUN_SIZE: Partial<Record<string, number>> = { merkur: 46, venus: 0, dunya: 26, mars: 16, ceres: 9, halley: 22, pluton: 4 };

export function paintWorld(g: G, w: number, h: number, world: World, t: number): void {
  const { ground } = world;
  const gy = h - GROUND_PX;
  const sky = g.createLinearGradient(0, 0, 0, gy);
  sky.addColorStop(0, ground.skyTop);
  sky.addColorStop(1, ground.skyBottom);
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);
  const rnd = seeded([...world.id].reduce((n, c) => n * 31 + c.charCodeAt(0), 3));
  const airless = world.air < 0.01 && ground.style !== 'ates';
  if (airless) {
    for (let i = 0; i < 130; i++) {
      g.fillStyle = `rgba(255,255,255,${0.3 + rnd() * 0.6})`;
      const s = 0.8 + rnd() * 1.6;
      g.fillRect(rnd() * w, rnd() * gy, s, s);
    }
  }
  if (world.parent) {
    // Gökteki komşu
    const img = ballImage(world.parent);
    const size = PARENT_SIZE[world.parent] ?? 120;
    if (img.complete && img.naturalWidth) {
      g.globalAlpha = world.air > 1 ? 0.35 : 1;
      g.drawImage(img, w * 0.8 - size / 2, 30, size, (size * img.naturalHeight) / img.naturalWidth);
      g.globalAlpha = 1;
    }
  } else if (ground.style !== 'ates') {
    const r = SUN_SIZE[world.id] ?? 7;
    if (r) {
      const gr = g.createRadialGradient(w * 0.82, 80, r * 0.5, w * 0.82, 80, r * 4);
      gr.addColorStop(0, 'rgba(255,248,214,.95)');
      gr.addColorStop(0.25, 'rgba(255,236,170,.5)');
      gr.addColorStop(1, 'rgba(255,236,170,0)');
      g.fillStyle = gr;
      g.fillRect(w * 0.82 - r * 4, 80 - r * 4, r * 8, r * 8);
    }
  }
  if (ground.style === 'cimen' || ground.style === 'bulut') {
    g.fillStyle = ground.style === 'cimen' ? 'rgba(255,255,255,.85)' : 'rgba(255,255,255,.22)';
    for (let i = 0; i < 5; i++) {
      const x = ((rnd() * w + t * (6 + i * 2)) % (w + 240)) - 120;
      const y = 50 + rnd() * gy * 0.5;
      for (const [dx, dy, r] of [[-34, 6, 22], [0, 0, 30], [34, 7, 20]]) {
        g.beginPath();
        g.ellipse(x + dx, y + dy, r * 1.3, r * 0.75, 0, 0, TAU);
        g.fill();
      }
    }
  }
  if (ground.style === 'bulut') {
    // Katı zemin yok: platform
    for (let i = 0; i < 9; i++) {
      g.fillStyle = shade(ground.soil, i % 2 ? -0.16 : 0.14);
      g.beginPath();
      g.ellipse(((rnd() * w * 1.2 + t * 14) % (w + 300)) - 150, h - 8 - rnd() * 40, 150, 34, 0, 0, TAU);
      g.fill();
    }
    g.fillStyle = '#39427f';
    g.fillRect(w * 0.06, gy, w * 0.88, 16);
    g.fillStyle = '#ffd43b';
    for (let x = w * 0.06; x < w * 0.94 - 16; x += 34) g.fillRect(x, gy + 5, 17, 5);
    for (const x of [w * 0.1, w * 0.9]) {
      g.strokeStyle = 'rgba(255,255,255,.5)';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x, gy);
      g.lineTo(x, 0);
      g.stroke();
    }
    return;
  }
  if (ground.style !== 'ates') {
    // Uzak tepeler
    g.fillStyle = shade(ground.soil, -0.45);
    g.beginPath();
    g.moveTo(0, h);
    const jag = ground.style === 'lav' ? 46 : ground.style === 'buz' ? 34 : 24;
    for (let x = 0; x <= w + 60; x += 60) g.lineTo(x, gy - 14 - rnd() * jag);
    g.lineTo(w, h);
    g.fill();
  }
  const soil = g.createLinearGradient(0, gy, 0, h);
  soil.addColorStop(0, ground.soil);
  soil.addColorStop(1, shade(ground.soil, -0.5));
  g.fillStyle = soil;
  g.fillRect(0, gy, w, h - gy);
  for (let i = 0; i < 26; i++) {
    const x = rnd() * w;
    const y = gy + 12 + rnd() * (GROUND_PX - 18);
    const s = 8 + rnd() * 26;
    const e = rnd();
    if (ground.style === 'krater') {
      g.fillStyle = shade(ground.soil, -0.28);
      g.beginPath();
      g.ellipse(x, y, s, s * 0.28, 0, 0, TAU);
      g.fill();
      g.strokeStyle = shade(ground.soil, 0.25);
      g.lineWidth = 1.5;
      g.beginPath();
      g.ellipse(x, y + 1.5, s, s * 0.28, 0, 0.1, Math.PI - 0.1);
      g.stroke();
    } else if (ground.style === 'kum') {
      const stone = i % 3 > 0;
      g.fillStyle = shade(ground.soil, stone ? -0.22 : 0.16);
      g.beginPath();
      g.ellipse(x, y, stone ? s * 0.32 : s * 1.8, stone ? s * 0.2 : 3, 0, 0, TAU);
      g.fill();
    } else if (ground.style === 'buz') {
      g.strokeStyle = i % 2 ? 'rgba(90,130,170,.45)' : 'rgba(150,90,60,.35)';
      g.lineWidth = 1.5 + e;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + s * 2, y - 5 + e * 10);
      g.lineTo(x + s * 3.4, y + 3 - e * 8);
      g.stroke();
    } else if (ground.style === 'lav') {
      g.strokeStyle = `rgba(255,${world.id === 'io' ? 120 : 90},20,${0.45 + 0.35 * Math.sin(t * 2 + i)})`;
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + s, y + 5);
      g.lineTo(x + s * 2, y - 3);
      g.stroke();
    } else if (ground.style === 'cimen') {
      g.font = `${14 + (i % 3) * 5}px sans-serif`;
      g.textAlign = 'center';
      g.fillText(['🌼', '🌱', '🌿', '🌷'][i % 4], x, y + 6);
    } else if (ground.style === 'ates') {
      const f = 16 + 22 * Math.abs(Math.sin(t * (1.5 + e) + i));
      g.fillStyle = i % 2 ? 'rgba(255,245,180,.75)' : 'rgba(255,120,20,.7)';
      g.beginPath();
      g.moveTo(x - s * 0.6, y + 6);
      g.quadraticCurveTo(x, y - f, x + s * 0.6, y + 6);
      g.fill();
    }
  }
}

/** Beyaz giysili astronot; (x, y) ayak ucu, `size` boyu px. crouch 0–1: çömelme */
export function paintAstronaut(g: G, x: number, y: number, size: number, o: { crouch?: number; air?: boolean; t?: number } = {}): void {
  const c = o.crouch ?? 0;
  const s = size / 100;
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  const body = -58 + c * 16;
  const swing = o.air ? Math.sin((o.t ?? 0) * 5) * 4 : 0;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  // sırt çantası
  g.fillStyle = '#9aa3c7';
  g.beginPath();
  g.roundRect(-19, body - 4, 38, 34, 8);
  g.fill();
  for (const d of [-1, 1]) {
    // bacak
    const foot = o.air ? { x: d * 13 + swing * d, y: d > 0 ? 3 : -2 } : { x: d * 11, y: 0 };
    const knee = { x: d * (10 + c * 11), y: (body + 34 + foot.y) / 2 + c * 2 };
    g.strokeStyle = '#dfe4f5';
    g.lineWidth = 13;
    g.beginPath();
    g.moveTo(d * 7, body + 28);
    g.lineTo(knee.x, knee.y);
    g.lineTo(foot.x, foot.y - 6);
    g.stroke();
    g.fillStyle = '#6b76a8';
    g.beginPath();
    g.roundRect(foot.x - 8 + d * 1.5, foot.y - 8, 16, 8, 3);
    g.fill();
    // kol
    g.strokeStyle = '#eef1fb';
    g.lineWidth = 11;
    g.beginPath();
    g.moveTo(d * 14, body + 6);
    if (o.air) g.quadraticCurveTo(d * 30, body - 2, d * 33, body - 20 + swing);
    else g.quadraticCurveTo(d * (25 + c * 5), body + 12, d * (20 + c * 8), body + 27 - c * 10);
    g.stroke();
  }
  // gövde
  g.fillStyle = '#f6f8ff';
  g.beginPath();
  g.roundRect(-16, body - 4, 32, 38, 11);
  g.fill();
  g.fillStyle = '#ff8a4c';
  g.fillRect(-16, body + 22, 32, 5);
  g.fillStyle = '#4c5bd4';
  g.beginPath();
  g.roundRect(-9, body + 5, 18, 12, 3);
  g.fill();
  g.fillStyle = '#ff6b6b';
  g.fillRect(-6, body + 8, 4, 4);
  g.fillStyle = '#63e6be';
  g.fillRect(2, body + 8, 4, 4);
  // kask
  g.fillStyle = '#f6f8ff';
  g.beginPath();
  g.arc(0, body - 22, 20, 0, TAU);
  g.fill();
  g.fillStyle = '#1d2a6b';
  g.beginPath();
  g.ellipse(0, body - 21, 14.5, 12.5, 0, 0, TAU);
  g.fill();
  // yüz
  g.fillStyle = '#ffd9b3';
  g.beginPath();
  g.ellipse(0, body - 19.5, 10.5, 9.5, 0, 0, TAU);
  g.fill();
  g.fillStyle = '#2b1a10';
  g.beginPath();
  g.ellipse(0, body - 26, 10, 4.5, 0, Math.PI, TAU);
  g.fill();
  for (const d of [-1, 1]) {
    g.beginPath();
    g.arc(d * 4, body - 20, 1.6, 0, TAU);
    g.fill();
  }
  g.strokeStyle = '#2b1a10';
  g.lineWidth = 1.6;
  g.beginPath();
  if (o.air) g.arc(0, body - 16, 3.2, 0, Math.PI);
  else g.arc(0, body - 17.5, 3.4, 0.3, Math.PI - 0.3);
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,.45)';
  g.beginPath();
  g.ellipse(-7, body - 27, 4, 2.2, -0.6, 0, TAU);
  g.fill();
  g.restore();
}

/** Boy karşılaştırmaları (x: sahnenin ortasından metre) */
const REFS: { x: number; m: number; nameTr: string; icon?: string }[] = [
  { x: -1.35, m: 0.3, nameTr: 'Kedi', icon: '🐈' },
  { x: 2.75, m: 2, nameTr: 'Kapı', icon: '🚪' },
  { x: -5, m: 5.5, nameTr: 'Zürafa', icon: '🦒' },
  { x: 10, m: 10, nameTr: 'Üç katlı ev', icon: '🏠' },
  { x: -27, m: 63, nameTr: 'Galata Kulesi' },
];

/** Nesneler ekrana sığdıkça belirir, çok küçülünce ya da kenardan (`w`) taşınca kaybolur */
export function paintRefs(g: G, cx: number, gy: number, px: number, w: number): void {
  for (const r of REFS) {
    const hh = r.m * px;
    const fits = Math.min(1, Math.max(0, (gy * 0.92 - hh) / (gy * 0.12))) * (r.m > 3 ? Math.min(1, Math.max(0, (96 - px) / 16)) : 1);
    const x = cx + r.x * px;
    const room = (w - x - hh * (r.icon ? 0.5 : 0.13)) / 24;
    const a = fits * Math.min(1, Math.max(0, (hh - 5) / 8)) * Math.min(1, Math.max(0, room));
    if (a <= 0) continue;
    g.globalAlpha = a;
    if (r.icon) {
      g.font = `${hh * 0.87}px 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'alphabetic';
      g.fillStyle = '#000';
      g.fillText(r.icon, x, gy - hh * 0.1);
    } else {
      const b = hh * 0.21;
      g.fillStyle = '#cdbba0';
      g.fillRect(x - b / 2, gy - hh * 0.68, b, hh * 0.68);
      g.fillStyle = '#b8a487';
      g.fillRect(x - b * 0.6, gy - hh * 0.72, b * 1.2, hh * 0.05);
      g.fillRect(x - b * 0.42, gy - hh * 0.8, b * 0.84, hh * 0.1);
      g.fillStyle = '#56607c';
      g.beginPath();
      g.moveTo(x - b * 0.5, gy - hh * 0.79);
      g.lineTo(x, gy - hh);
      g.lineTo(x + b * 0.5, gy - hh * 0.79);
      g.fill();
      g.fillStyle = '#5a4a36';
      for (let i = 0; i < 5; i++) g.fillRect(x - b * 0.06, gy - hh * (0.14 + i * 0.12), b * 0.12, hh * 0.04);
    }
    if (hh > 22) paintLabel(g, r.nameTr, x, gy + 18, '#fff', 13);
    g.globalAlpha = 1;
  }
}

export function paintLabel(g: G, text: string, x: number, y: number, color = '#ffd43b', size = 22, align: CanvasTextAlign = 'center'): void {
  g.font = `800 ${size}px 'Baloo 2', Nunito, sans-serif`;
  g.textAlign = align;
  g.textBaseline = 'alphabetic';
  g.lineWidth = Math.max(4, size * 0.27);
  g.lineJoin = 'round';
  g.strokeStyle = 'rgba(5,6,26,.85)';
  g.strokeText(text, x, y);
  g.fillStyle = color;
  g.fillText(text, x, y);
}
