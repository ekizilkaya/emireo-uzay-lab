import { describe, expect, it } from 'vitest';
import { eclipseState, overlapFraction } from './eclipse';
import { dayLength, declination, monthOf, noonAltitude, seasonOf } from './season';

describe('tutulmalar', () => {
  const base = { hour: 0, height: 0, far: false };
  it('hizalanınca tam Güneş ve tam Ay tutulması olur', () => {
    expect(eclipseState({ ...base, kind: 'gunes' }).result).toBe('tam-gunes');
    expect(eclipseState({ ...base, kind: 'ay' }).result).toBe('tam-ay');
  });
  it('Ay uzaktaysa halkalı olur', () => {
    const s = eclipseState({ ...base, kind: 'gunes', far: true });
    expect(s.result).toBe('halkali-gunes');
    expect(s.coverage).toBeLessThan(1);
  });
  it('Ay çok yukarıdan geçerse tutulma olmaz', () => {
    expect(eclipseState({ kind: 'gunes', hour: 0, height: 2, far: false }).result).toBeNull();
    expect(eclipseState({ kind: 'ay', hour: 0, height: 2, far: false }).result).toBeNull();
  });
  it('arada parçalı olur', () => {
    expect(eclipseState({ kind: 'gunes', hour: 0, height: 1.2, far: false }).result).toBe('parcali-gunes');
    expect(eclipseState({ kind: 'ay', hour: 0, height: 0.7, far: false }).result).toBe('parcali-ay');
  });
  it('örtme oranı 0–1 arasında ve sürekli', () => {
    expect(overlapFraction(1, 1, 2)).toBe(0);
    expect(overlapFraction(1, 1, 0)).toBe(1);
    expect(overlapFraction(1, 1, 1)).toBeCloseTo(0.391, 2);
  });
});

describe('mevsimler', () => {
  it("Türkiye'de haziranda gündüz uzun, aralıkta kısa", () => {
    const june = dayLength(39, declination(171.5));
    const dec = dayLength(39, declination(355));
    expect(june).toBeGreaterThan(14.5);
    expect(june).toBeLessThan(15.1);
    expect(dec).toBeGreaterThan(9.1);
    expect(dec).toBeLessThan(9.5);
  });
  it('eğiklik 0 ise her gün 12 saat', () => {
    for (const d of [10, 100, 200, 300]) expect(dayLength(39, declination(d, 0))).toBeCloseTo(12);
  });
  it('öğle Güneşi yazın yüksekte', () => {
    expect(noonAltitude(39, declination(171.5))).toBeCloseTo(74.4, 0);
    expect(noonAltitude(39, declination(355))).toBeCloseTo(27.6, 0);
  });
  it('güneyde mevsim terstir', () => {
    expect(seasonOf(200)).toBe('yaz');
    expect(seasonOf(200, true)).toBe('kis');
    expect(seasonOf(5)).toBe('kis');
    expect(seasonOf(360)).toBe('kis');
  });
  it('ay hesabı', () => {
    expect(monthOf(0)).toEqual({ month: 0, day: 1 });
    expect(monthOf(171.5).month).toBe(5);
  });
});
