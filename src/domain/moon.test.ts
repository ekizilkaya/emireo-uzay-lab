import { describe, expect, it } from 'vitest';
import { PHASE_ORDER, angleToDay, dayToAngle, illumination, nextPhaseDate, phaseAngle, phaseOf, realElongation } from './moon';

const off = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);

describe('Ay evreleri', () => {
  it('sekiz evre açı sırasıyla gelir', () => {
    expect(PHASE_ORDER.map((p) => phaseOf(phaseAngle(p)))).toEqual(PHASE_ORDER);
    expect(phaseOf(355)).toBe('yeni-ay');
    expect(phaseOf(-5)).toBe('yeni-ay');
    expect(phaseOf(30)).toBe('buyuyen-hilal');
    expect(phaseOf(150)).toBe('buyuyen-siskin');
    expect(phaseOf(200)).toBe('kuculen-siskin');
    expect(phaseOf(330)).toBe('kuculen-hilal');
  });

  it('aydınlık oranı: yeni ay 0, dördün yarım, dolunay tam', () => {
    expect(illumination(0)).toBeCloseTo(0);
    expect(illumination(90)).toBeCloseTo(0.5);
    expect(illumination(180)).toBeCloseTo(1);
    expect(illumination(270)).toBeCloseTo(0.5);
  });

  it('gün ↔ açı dönüşümü tutarlı', () => {
    expect(angleToDay(dayToAngle(12))).toBeCloseTo(12);
  });

  it('gerçek tarihlerle uyuşur (tutulma anları yeni ay / dolunaydır)', () => {
    // 11 Ağustos 1999 tam Güneş tutulması (Türkiye'den de görüldü) — yeni ay 11:09 UT
    expect(off(realElongation(new Date('1999-08-11T11:09:00Z')), 0)).toBeLessThan(0.5);
    // 29 Mart 2006 tam Güneş tutulması (Antalya) — yeni ay 10:15 UT
    expect(off(realElongation(new Date('2006-03-29T10:15:00Z')), 0)).toBeLessThan(0.5);
    // 7 Eylül 2025 tam Ay tutulması — dolunay 18:09 UT
    expect(off(realElongation(new Date('2025-09-07T18:09:00Z')), 180)).toBeLessThan(0.5);
    // 2 Ağustos 2027 tam Güneş tutulması — yeni ay 10:05 UT
    expect(off(realElongation(new Date('2027-08-02T10:05:00Z')), 0)).toBeLessThan(0.5);
  });

  it('bir sonraki evre tarihini bulur', () => {
    const d = nextPhaseDate(new Date('2027-07-20T00:00:00Z'), 0);
    expect(Math.abs(d.getTime() - Date.parse('2027-08-02T10:05:00Z'))).toBeLessThan(90 * 60000);
  });
});
