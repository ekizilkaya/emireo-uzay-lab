/** Yörünge Sapanı: sondaya etki eden çekim (saf). Birimler: 1000×600'lük sahne pikseli ve saniye. */

export interface Body {
  x: number;
  y: number;
  r: number;
  /** Çekim gücü (px³/sn²) */
  gm: number;
  look: string;
  /** Hareketli cisim: (cx, cy) çevresinde R yarıçapla döner */
  orbit?: { cx: number; cy: number; R: number; period: number; phase: number };
}

export interface Level {
  id: string;
  nameTr: string;
  tipTr: string;
  start: { x: number; y: number };
  bodies: Body[];
  stars: { x: number; y: number }[];
  goal: { type: 'halka'; x: number; y: number; r: number } | { type: 'yorunge'; body: number; turns: number };
}

export interface Probe {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export const FIELD = { w: 1000, h: 600, margin: 130 };
export const MAX_PULL = 190;
/** Çekme uzunluğu → hız */
export const PULL_SPEED = 1.9;
export const STAR_R = 24;
export const PROBE_R = 9;
export const STEP = 1 / 120;
export const MAX_TIME = 26;

export function bodyAt(b: Body, t: number): { x: number; y: number } {
  if (!b.orbit) return b;
  const a = b.orbit.phase + (t / b.orbit.period) * Math.PI * 2;
  return { x: b.orbit.cx + Math.cos(a) * b.orbit.R, y: b.orbit.cy + Math.sin(a) * b.orbit.R };
}

export function stepProbe(p: Probe, bodies: Body[], t: number, dt = STEP): void {
  let ax = 0;
  let ay = 0;
  for (const b of bodies) {
    const c = bodyAt(b, t);
    const dx = c.x - p.x;
    const dy = c.y - p.y;
    const d2 = dx * dx + dy * dy + 25;
    const inv = b.gm / (d2 * Math.sqrt(d2));
    ax += dx * inv;
    ay += dy * inv;
  }
  // Yarı örtük Euler: yörüngeler kararlı kalır
  p.vx += ax * dt;
  p.vy += ay * dt;
  p.x += p.vx * dt;
  p.y += p.vy * dt;
}

export type FlightEnd = 'ucuyor' | 'carpti' | 'kayboldu' | 'bitti' | 'hedef';

export interface Sim {
  p: Probe;
  t: number;
  t0: number;
  got: boolean[];
  end: FlightEnd;
  hit: number;
  /** Yörünge hedefi için dönülen toplam açı (radyan) */
  angle: number;
  lastA: number | null;
}

/** `t0`: fırlatma anında sahne saatinin gösterdiği süre (hareketli cisimler için) */
export function createSim(level: Level, pullX: number, pullY: number, t0 = 0): Sim {
  const len = Math.hypot(pullX, pullY);
  const k = len > MAX_PULL ? MAX_PULL / len : 1;
  return {
    p: { x: level.start.x, y: level.start.y, vx: pullX * k * PULL_SPEED, vy: pullY * k * PULL_SPEED },
    t: t0,
    t0,
    got: level.stars.map(() => false),
    end: 'ucuyor',
    hit: -1,
    angle: 0,
    lastA: null,
  };
}

export function stepSim(sim: Sim, level: Level): void {
  if (sim.end !== 'ucuyor') return;
  stepProbe(sim.p, level.bodies, sim.t);
  sim.t += STEP;
  const { x, y } = sim.p;
  level.stars.forEach((s, i) => {
    if (!sim.got[i] && Math.hypot(s.x - x, s.y - y) < STAR_R + PROBE_R) sim.got[i] = true;
  });
  for (let i = 0; i < level.bodies.length; i++) {
    const c = bodyAt(level.bodies[i], sim.t);
    if (Math.hypot(c.x - x, c.y - y) < level.bodies[i].r + PROBE_R * 0.6) {
      sim.end = 'carpti';
      sim.hit = i;
      return;
    }
  }
  const g = level.goal;
  if (g.type === 'halka') {
    if (Math.hypot(g.x - x, g.y - y) < g.r) sim.end = 'hedef';
  } else {
    const c = bodyAt(level.bodies[g.body], sim.t);
    const a = Math.atan2(y - c.y, x - c.x);
    if (sim.lastA !== null) {
      let d = a - sim.lastA;
      if (d > Math.PI) d -= Math.PI * 2;
      if (d < -Math.PI) d += Math.PI * 2;
      sim.angle += d;
    }
    sim.lastA = a;
    if (Math.abs(sim.angle) >= g.turns * Math.PI * 2) sim.end = 'hedef';
  }
  if (sim.end !== 'ucuyor') return;
  const m = FIELD.margin;
  if (x < -m || y < -m || x > FIELD.w + m || y > FIELD.h + m) sim.end = 'kayboldu';
  else if (sim.t - sim.t0 > MAX_TIME) sim.end = 'bitti';
}

export function simulate(level: Level, pullX: number, pullY: number, t0 = 0): Sim {
  const sim = createSim(level, pullX, pullY, t0);
  while (sim.end === 'ucuyor') stepSim(sim, level);
  return sim;
}

/** Nişan alırken görünen kısa tahmin çizgisi */
export function previewPath(
  level: Level,
  pullX: number,
  pullY: number,
  seconds: number,
  t0 = 0,
): { x: number; y: number }[] {
  const sim = createSim(level, pullX, pullY, t0);
  const pts: { x: number; y: number }[] = [];
  let n = 0;
  while (sim.end === 'ucuyor' && sim.t - t0 < seconds) {
    stepSim(sim, level);
    if (++n % 8 === 0) pts.push({ x: sim.p.x, y: sim.p.y });
  }
  return pts;
}

/** Bölüm yıldızı: hedefe varınca 1, yolda toplanan yıldızların yarısı 2, hepsi 3 */
export function levelStars(sim: Sim): number {
  if (sim.end !== 'hedef') return 0;
  const n = sim.got.filter(Boolean).length;
  if (n === sim.got.length) return 3;
  return n > 0 ? 2 : 1;
}
