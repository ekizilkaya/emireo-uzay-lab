/** Ay evreleri: saf hesaplar. Açı = Ay'ın Güneş'e göre konumu (0° yeni ay, 180° dolunay). */

export const SYNODIC_DAYS = 29.530588;

export type PhaseId =
  | 'yeni-ay'
  | 'buyuyen-hilal'
  | 'ilk-dordun'
  | 'buyuyen-siskin'
  | 'dolunay'
  | 'kuculen-siskin'
  | 'son-dordun'
  | 'kuculen-hilal';

export const PHASE_ORDER: PhaseId[] = [
  'yeni-ay',
  'buyuyen-hilal',
  'ilk-dordun',
  'buyuyen-siskin',
  'dolunay',
  'kuculen-siskin',
  'son-dordun',
  'kuculen-hilal',
];

/** Ana evrelerin (yeni ay, dördünler, dolunay) açı toleransı: yaklaşık ±0,8 gün */
export const MAIN_PHASE_WINDOW = 10;

const rad = Math.PI / 180;
export const norm360 = (d: number): number => ((d % 360) + 360) % 360;

export function phaseOf(elongation: number): PhaseId {
  const e = norm360(elongation);
  const w = MAIN_PHASE_WINDOW;
  if (e <= w || e >= 360 - w) return 'yeni-ay';
  if (e < 90 - w) return 'buyuyen-hilal';
  if (e <= 90 + w) return 'ilk-dordun';
  if (e < 180 - w) return 'buyuyen-siskin';
  if (e <= 180 + w) return 'dolunay';
  if (e < 270 - w) return 'kuculen-siskin';
  if (e <= 270 + w) return 'son-dordun';
  return 'kuculen-hilal';
}

/** Evrenin tam ortasındaki açı */
export function phaseAngle(id: PhaseId): number {
  return PHASE_ORDER.indexOf(id) * 45;
}

/** Aydınlık yüzün yüzdesi (0–1) */
export function illumination(elongation: number): number {
  return (1 - Math.cos(elongation * rad)) / 2;
}

export const dayToAngle = (day: number): number => (day / SYNODIC_DAYS) * 360;
export const angleToDay = (angle: number): number => (norm360(angle) / 360) * SYNODIC_DAYS;

/** J2000'den bu yana geçen gün */
export function daysSinceJ2000(date: Date): number {
  return date.getTime() / 86400000 - 10957.5;
}

/**
 * Gerçek tarihte Ay'ın Güneş'e göre açısı. Meeus'un en büyük terimleriyle; hata birkaç onda bir derecedir
 * (evre tarihleri yaklaşık yarım saat içinde doğru çıkar).
 */
export function realElongation(date: Date): number {
  const d = daysSinceJ2000(date) + 69 / 86400;
  const T = d / 36525;
  const D = norm360(297.8501921 + 445267.1114034 * T - 0.0018819 * T * T) * rad;
  const M = norm360(357.5291092 + 35999.0502909 * T) * rad;
  const Mp = norm360(134.9633964 + 477198.8675055 * T + 0.0087414 * T * T) * rad;
  const F = norm360(93.272095 + 483202.0175233 * T) * rad;
  const moon =
    6.288774 * Math.sin(Mp) +
    1.274027 * Math.sin(2 * D - Mp) +
    0.658314 * Math.sin(2 * D) +
    0.213618 * Math.sin(2 * Mp) -
    0.185116 * Math.sin(M) -
    0.114332 * Math.sin(2 * F) +
    0.058793 * Math.sin(2 * D - 2 * Mp) +
    0.057066 * Math.sin(2 * D - M - Mp) +
    0.053322 * Math.sin(2 * D + Mp) +
    0.045758 * Math.sin(2 * D - M) -
    0.040923 * Math.sin(M - Mp) -
    0.03472 * Math.sin(D) -
    0.030383 * Math.sin(M + Mp);
  const sun = 1.914602 * Math.sin(M) + 0.019993 * Math.sin(2 * M);
  return norm360(D / rad + moon - sun);
}

/** `from` tarihinden sonra Ay'ın verilen açıya ilk ulaştığı an */
export function nextPhaseDate(from: Date, angle: number): Date {
  const gap = norm360(angle - realElongation(from));
  let t = from.getTime() + (gap / 360) * SYNODIC_DAYS * 86400000;
  for (let i = 0; i < 6; i++) {
    let err = norm360(angle - realElongation(new Date(t)));
    if (err > 180) err -= 360;
    t += (err / 360) * SYNODIC_DAYS * 86400000;
  }
  return new Date(t);
}
