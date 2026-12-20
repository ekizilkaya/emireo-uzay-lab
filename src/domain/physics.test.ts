import { describe, expect, it } from 'vitest';
import { WORLDS, getWorld } from '../data/worlds';
import { DROP_ITEMS, EARTH_G, dropTrack, jump, scaleReading } from './gravity';
import { CARGOS, flight, liftRatio, type RocketDesign, type StageSize } from './rocket';
import { fateOf, lifeStages, lifetimeMyr, starColor } from './starlife';

const item = (id: string) => DROP_ITEMS.find((d) => d.id === id)!;

describe('zıplama ve tartı', () => {
  it("Ay'da Dünya'dakinin yaklaşık 6 katı zıplanır", () => {
    const e = jump(EARTH_G, 11186).height;
    const m = jump(1.62, 2380).height;
    expect(e).toBeCloseTo(0.3, 2);
    expect(m / e).toBeGreaterThan(5.9);
    expect(m / e).toBeLessThan(6.2);
  });
  it("Halley'den zıplayan geri düşmez, Ceres'ten düşer", () => {
    const h = getWorld('halley');
    expect(jump(h.gravity, h.escapeSpeed).escapes).toBe(true);
    const c = getWorld('ceres');
    expect(jump(c.gravity, c.escapeSpeed).escapes).toBe(false);
  });
  it('tartı', () => {
    expect(scaleReading(36, 1.62)).toBeCloseTo(5.9, 1);
  });
});

describe('düşme', () => {
  it('havasız yerde çekiç ve tüy aynı anda düşer', () => {
    const a = dropTrack(item('cekic'), 1.62, 0);
    const b = dropTrack(item('tuy'), 1.62, 0);
    expect(Math.abs(a.time - b.time)).toBeLessThan(0.01);
    expect(a.time).toBeCloseTo(Math.sqrt(10 / 1.62), 1);
  });
  it("Dünya'da tüy geç düşer, Titan'da balon havalanır", () => {
    expect(dropTrack(item('tuy'), EARTH_G, 1.225).time).toBeGreaterThan(2.5);
    expect(dropTrack(item('balon'), EARTH_G, 1.225).floats).toBe(false);
    expect(dropTrack(item('balon'), 1.35, 5.4).floats).toBe(true);
  });
  it('her dünyada bütün hesaplar sonlu ve makul', () => {
    for (const w of WORLDS) {
      for (const it of DROP_ITEMS) {
        const tr = dropTrack(it, w.gravity, w.air);
        const h = tr.heightAt(0.5);
        expect(Number.isFinite(h), `${w.id}/${it.id}`).toBe(true);
      }
    }
  });
});

describe('roket', () => {
  const d = (stages: StageSize[], cargo: RocketDesign['cargo'] = 'pizza', boosters: 0 | 2 | 4 = 0): RocketDesign => ({ stages, cargo, boosters });
  it('tek kademeyle yörüngeye çıkılamaz', () => {
    for (const s of ['kucuk', 'orta', 'buyuk'] as StageSize[])
      for (const c of CARGOS) for (const b of [0, 2, 4] as const) expect(flight(d([s], c.id, b)).outcome).toBe('uzay');
  });
  it('iki kademe yörüngeye, üç kademe Ay ve Mars’a götürür', () => {
    expect(flight(d(['buyuk', 'orta'], 'kapsul')).outcome).toBe('yorunge');
    expect(flight(d(['buyuk', 'orta', 'kucuk'], 'pizza')).outcome).toBe('mars');
    const all = (['uydu', 'arac', 'kapsul', 'fil'] as const).flatMap((c) =>
      ([0, 2, 4] as const).map((b) => flight(d(['buyuk', 'orta', 'kucuk'], c, b)).outcome),
    );
    expect(all).toContain('ay');
  });
  it('küçük motorla ağır roket kalkmaz; yan roketler yardım eder', () => {
    expect(flight(d(['kucuk', 'buyuk'])).outcome).toBe('kalkamadi');
    expect(flight(d(['buyuk', 'buyuk'])).outcome).toBe('kalkamadi');
    expect(liftRatio(d(['buyuk', 'buyuk'], 'pizza', 2))).toBeGreaterThan(1.02);
  });
  it('kötü kademe ayırma hız kaybettirir', () => {
    const good = flight(d(['buyuk', 'orta', 'kucuk'])).speed;
    expect(flight(d(['buyuk', 'orta', 'kucuk']), [{ wasted: 0.5, delay: 0 }]).speed).toBeLessThan(good);
  });
});

describe('yıldızların hayatı', () => {
  it('kader kütleye bağlıdır', () => {
    expect([0.05, 0.2, 1, 12, 40].map(fateOf)).toEqual(['kahverengi-cuce', 'kirmizi-cuce', 'beyaz-cuce', 'notron-yildizi', 'kara-delik']);
  });
  it('Güneş sarıdır ve 10 milyar yıl yaşar; büyük yıldız mavidir ve kısa yaşar', () => {
    expect(starColor(1).nameTr).toBe('Sarı');
    expect(lifetimeMyr(1)).toBe(10000);
    expect(starColor(20).nameTr).toBe('Mavi');
    expect(lifetimeMyr(20)).toBeLessThan(lifetimeMyr(1) / 500);
  });
  it('her hayat bulutsuyla başlar', () => {
    for (const m of [0.05, 0.2, 1, 12, 40]) expect(lifeStages(m)[0].visual).toBe('bulutsu');
  });
});
