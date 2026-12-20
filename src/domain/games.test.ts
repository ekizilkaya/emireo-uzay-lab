import { describe, expect, it } from 'vitest';
import { SLING_LEVELS } from '../data/slingLevels';
import { FIELD_W, LANDER_WORLDS, createLander, makeTerrain, stepLander } from './lander';
import { MAX_PULL, bodyAt, levelStars, simulate } from './orbit';

/** Her bölümün 3 yıldızlık bir çözümü: [açı°, çekme] */
const SOLUTIONS: Record<string, [number, number]> = {
  '1': [-1, 160], '2': [-68, 64], '3': [-38, 58], '4': [0, 106], '5': [33, 40],
  '6': [-67, 106], '7': [28, 70], '8': [-64, 70], '9': [-53, 100], '10': [-30, 82],
};

describe('Yörünge Sapanı', () => {
  it.each(SLING_LEVELS)('bölüm $id ($nameTr) 3 yıldızla çözülebilir', (level) => {
    const [a, p] = SOLUTIONS[level.id];
    const r = (a * Math.PI) / 180;
    const sim = simulate(level, Math.cos(r) * p, Math.sin(r) * p);
    expect(sim.end).toBe('hedef');
    expect(levelStars(sim)).toBe(3);
  });
  it('dümdüz tam güç atış 4–10. bölümleri kendiliğinden çözmez', () => {
    for (const l of SLING_LEVELS.slice(3)) expect(levelStars(simulate(l, MAX_PULL, 0)), l.id).toBeLessThan(3);
  });
  it('başlangıç, hedef ve yıldızlar gezegenlerin içinde değil', () => {
    for (const l of SLING_LEVELS)
      for (const b of l.bodies.filter((x) => !x.orbit)) {
        const c = bodyAt(b, 0);
        const pts = [l.start, ...l.stars, ...(l.goal.type === 'halka' ? [l.goal] : [])];
        for (const p of pts) expect(Math.hypot(p.x - c.x, p.y - c.y), `${l.id}`).toBeGreaterThan(b.r + 12);
      }
  });
});

describe('Yumuşak İniş', () => {
  it('arazi düz bir iniş pisti içerir', () => {
    for (const w of LANDER_WORLDS) {
      const t = makeTerrain(w);
      expect(t.padX).toBeGreaterThan(30);
      expect(t.padX).toBeLessThan(FIELD_W - 30);
    }
  });
  it('motor hiç çalışmazsa sert iner', () => {
    for (const w of LANDER_WORLDS) {
      const t = makeTerrain(w);
      const l = createLander();
      for (let i = 0; i < 60 * 60 && l.state === 'ucuyor'; i++) stepLander(l, w, t, { up: false, left: false, right: false }, 1 / 60);
      expect(l.state).toBe('sert');
    }
  });
  it('basit bir otomatik pilot her dünyada 3 yıldızla, yakıtı bitmeden iner', () => {
    for (const w of LANDER_WORLDS) {
      const t = makeTerrain(w);
      const l = createLander();
      for (let i = 0; i < 60 * 120 && l.state === 'ucuyor'; i++) {
        const dx = t.padX - l.x;
        const wantVx = Math.max(-9, Math.min(9, dx * 0.35));
        const above = Math.abs(dx) < 6;
        const alt = l.y - t.padY;
        const wantVy = above ? -Math.max(1, Math.min(9, alt * 0.22)) : Math.max(-3, Math.min(3, (70 - l.y) * 0.2));
        stepLander(l, w, t, { up: l.vy < wantVy, left: l.vx > wantVx + 0.3, right: l.vx < wantVx - 0.3 }, 1 / 60);
      }
      expect(`${w.id}:${l.state}:${l.stars}`).toBe(`${w.id}:indi:3`);
      expect(l.fuel).toBeGreaterThan(2);
    }
  });
});
