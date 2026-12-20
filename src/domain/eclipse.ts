/** Tutulmalar: gökyüzündeki açısal boylarla saf hesap (derece) */

export const SUN_R = 0.266;
export const MOON_NEAR_R = 0.279;
export const MOON_FAR_R = 0.247;
/** Dünya'nın Ay uzaklığındaki tam gölgesi ve yarı gölgesi */
export const UMBRA_R = 0.7;
export const PENUMBRA_R = 1.24;
/** Ay'ın Güneş'e göre saatlik kayması */
export const MOON_DEG_PER_HOUR = 0.508;
/** Dünya'nın neresinde durduğuna göre Ay en çok bu kadar kaymış görünür */
export const PARALLAX = 0.95;

export type EclipseKind = 'gunes' | 'ay';
export type EclipseId = 'tam-gunes' | 'parcali-gunes' | 'halkali-gunes' | 'tam-ay' | 'parcali-ay';

export interface EclipseInput {
  kind: EclipseKind;
  /** Hizalanmaya göre saat (−3…3) */
  hour: number;
  /** Ay'ın Dünya–Güneş çizgisinin kaç derece üstünden/altından geçtiği */
  height: number;
  /** Ay Dünya'ya uzaksa daha küçük görünür (halkalı tutulma) */
  far: boolean;
}

export interface EclipseState {
  dx: number;
  dy: number;
  moonR: number;
  /** Merkezler arası görünen uzaklık */
  sep: number;
  result: EclipseId | 'yari-golge' | null;
  /** 0–1: Güneş'in (ya da Ay'ın) ne kadarı örtüldü */
  coverage: number;
}

/** İki dairenin kesişim alanının birinciye oranı */
export function overlapFraction(r1: number, r2: number, d: number): number {
  if (d >= r1 + r2) return 0;
  if (d <= Math.abs(r1 - r2)) return r2 >= r1 ? 1 : (r2 * r2) / (r1 * r1);
  const a = r1 * r1 * Math.acos((d * d + r1 * r1 - r2 * r2) / (2 * d * r1));
  const b = r2 * r2 * Math.acos((d * d + r2 * r2 - r1 * r1) / (2 * d * r2));
  const c = 0.5 * Math.sqrt((-d + r1 + r2) * (d + r1 - r2) * (d - r1 + r2) * (d + r1 + r2));
  return (a + b - c) / (Math.PI * r1 * r1);
}

export function eclipseState({ kind, hour, height, far }: EclipseInput): EclipseState {
  const moonR = far ? MOON_FAR_R : MOON_NEAR_R;
  const dx = hour * MOON_DEG_PER_HOUR;
  if (kind === 'gunes') {
    // En uygun yerdeki gözlemciye göre: o kişi Ay'ı biraz daha Güneş'e yakın görür
    const dy = Math.sign(height) * Math.max(0, Math.abs(height) - PARALLAX);
    const sep = Math.hypot(dx, dy);
    const coverage = overlapFraction(SUN_R, moonR, sep);
    let result: EclipseState['result'] = null;
    if (sep <= Math.abs(moonR - SUN_R) + 0.004) result = moonR > SUN_R ? 'tam-gunes' : 'halkali-gunes';
    else if (sep < SUN_R + moonR) result = 'parcali-gunes';
    return { dx, dy, moonR, sep, result, coverage };
  }
  const sep = Math.hypot(dx, height);
  let result: EclipseState['result'] = null;
  if (sep <= UMBRA_R - moonR) result = 'tam-ay';
  else if (sep < UMBRA_R + moonR) result = 'parcali-ay';
  else if (sep < PENUMBRA_R + moonR) result = 'yari-golge';
  return { dx, dy: height, moonR, sep, result, coverage: overlapFraction(moonR, UMBRA_R, sep) };
}
