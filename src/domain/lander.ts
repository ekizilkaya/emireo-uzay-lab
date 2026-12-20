/** Yumuşak İniş: iniş aracının fiziği ve arazi (saf). Birimler metre ve saniye. */
import { seeded } from './random';

export interface LanderWorld {
  id: string;
  gravity: number;
  seed: number;
  /** Arazinin engebesi (m) */
  rough: number;
  /** Yatay rüzgâr ivmesi (m/sn²), yalnız havası olan yerlerde */
  wind: number;
}

export const LANDER_WORLDS: LanderWorld[] = [
  { id: 'ay', gravity: 1.62, seed: 11, rough: 22, wind: 0 },
  { id: 'europa', gravity: 1.31, seed: 23, rough: 12, wind: 0 },
  { id: 'titan', gravity: 1.35, seed: 5, rough: 26, wind: 0.35 },
  { id: 'mars', gravity: 3.71, seed: 42, rough: 34, wind: 0.15 },
  { id: 'merkur', gravity: 3.7, seed: 77, rough: 46, wind: 0 },
];

export const FIELD_W = 240;
export const FIELD_H = 140;
export const PAD_HALF = 11;
export const LANDER_HALF = 3.6;
export const SAFE_VY = 3;
export const SAFE_VX = 1.8;
export const FUEL_SECONDS = 26;

export interface Terrain {
  /** Eşit aralıklı yükseklikler (m) */
  heights: number[];
  step: number;
  padX: number;
  padY: number;
}

export function makeTerrain(w: LanderWorld): Terrain {
  const rng = seeded(w.seed);
  const step = 4;
  const n = FIELD_W / step + 1;
  const waves = Array.from({ length: 5 }, (_, i) => ({ f: (i + 1) * 0.8 + rng() * 0.8, a: rng() / (i + 1), p: rng() * 6.28 }));
  const total = waves.reduce((s, v) => s + v.a, 0);
  const heights = Array.from({ length: n }, (_, i) => {
    const x = (i / (n - 1)) * Math.PI * 2;
    const h = waves.reduce((s, v) => s + v.a * Math.sin(x * v.f + v.p), 0) / total;
    return 8 + ((h + 1) / 2) * w.rough + rng() * w.rough * 0.05;
  });
  const padI = Math.round((0.3 + rng() * 0.45) * (n - 1));
  const half = Math.ceil(PAD_HALF / step);
  const padY = heights[padI];
  for (let i = padI - half; i <= padI + half; i++) heights[i] = padY;
  return { heights, step, padX: padI * step, padY };
}

export function groundAt(t: Terrain, x: number): number {
  const i = Math.min(Math.max(x / t.step, 0), t.heights.length - 1.001);
  const a = Math.floor(i);
  return t.heights[a] + (t.heights[a + 1] - t.heights[a]) * (i - a);
}

export interface Lander {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Kalan yakıt (saniye) */
  fuel: number;
  state: 'ucuyor' | 'indi' | 'sert';
  stars: number;
  why: 'hiz' | 'yan' | 'egim' | null;
}

export function createLander(): Lander {
  return { x: 30, y: FIELD_H - 18, vx: 5, vy: 0, fuel: FUEL_SECONDS, state: 'ucuyor', stars: 0, why: null };
}

export interface Controls {
  up: boolean;
  left: boolean;
  right: boolean;
}

export function stepLander(l: Lander, w: LanderWorld, t: Terrain, c: Controls, dt: number): void {
  if (l.state !== 'ucuyor') return;
  // Ana motor her dünyada çekimin ~2,4 katı iter; böylece oynanış hissi benzer kalır
  const main = Math.max(w.gravity * 2.4, 4.2);
  const side = 2.6;
  let ax = w.wind;
  let ay = -w.gravity;
  if (l.fuel > 0) {
    if (c.up) {
      ay += main;
      l.fuel -= dt;
    }
    if (c.left) {
      ax -= side;
      l.fuel -= dt * 0.35;
    }
    if (c.right) {
      ax += side;
      l.fuel -= dt * 0.35;
    }
    l.fuel = Math.max(0, l.fuel);
  }
  l.vx += ax * dt;
  l.vy += ay * dt;
  l.x += l.vx * dt;
  l.y += l.vy * dt;
  // Kenarlar ve tavan: araç sahnede kalır
  if (l.x < LANDER_HALF) {
    l.x = LANDER_HALF;
    l.vx = Math.max(0, l.vx);
  }
  if (l.x > FIELD_W - LANDER_HALF) {
    l.x = FIELD_W - LANDER_HALF;
    l.vx = Math.min(0, l.vx);
  }
  if (l.y > FIELD_H - 4) {
    l.y = FIELD_H - 4;
    l.vy = Math.min(0, l.vy);
  }
  const gl = groundAt(t, l.x - LANDER_HALF);
  const gr = groundAt(t, l.x + LANDER_HALF);
  const ground = Math.max(gl, gr, groundAt(t, l.x));
  if (l.y > ground) return;
  l.y = ground;
  const fast = Math.abs(l.vy) > SAFE_VY;
  const drift = Math.abs(l.vx) > SAFE_VX;
  const steep = Math.abs(gl - gr) > 2.4;
  if (fast || drift || steep) {
    l.state = 'sert';
    l.why = fast ? 'hiz' : drift ? 'yan' : 'egim';
    return;
  }
  l.state = 'indi';
  const onPad = Math.abs(l.x - t.padX) <= PAD_HALF - 1;
  const gentle = Math.abs(l.vy) <= SAFE_VY * 0.55;
  l.stars = 1 + (onPad ? 1 : 0) + (onPad && gentle ? 1 : 0);
}
