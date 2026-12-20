/** Mevsimler: Dünya'nın eğikliğinden gündüz süresi ve öğle Güneşi yüksekliği (saf) */

export const EARTH_TILT = 23.4;
export const TURKEY_LAT = 39;
const rad = Math.PI / 180;
export const YEAR_DAYS = 365.25;

/** Yılın günü (0 = 1 Ocak). 172 ≈ 21 Haziran */
export function seasonAngle(dayOfYear: number): number {
  return ((dayOfYear - 171.5) / YEAR_DAYS) * 360;
}

/** Güneş'in gökyüzündeki dikilmesi: hazirandaki açıdan türetilir */
export function declination(dayOfYear: number, tilt = EARTH_TILT): number {
  return Math.asin(Math.sin(tilt * rad) * Math.cos(seasonAngle(dayOfYear) * rad)) / rad;
}

export function dayLength(lat: number, decl: number): number {
  const x = -Math.tan(lat * rad) * Math.tan(decl * rad);
  if (x <= -1) return 24;
  if (x >= 1) return 0;
  return (Math.acos(x) / rad / 15) * 2;
}

export function noonAltitude(lat: number, decl: number): number {
  return 90 - Math.abs(lat - decl);
}

export type SeasonId = 'ilkbahar' | 'yaz' | 'sonbahar' | 'kis';
const NORTH: SeasonId[] = ['ilkbahar', 'yaz', 'sonbahar', 'kis'];

/** Kuzey yarım kürede mevsim; güneyde tam tersi */
export function seasonOf(dayOfYear: number, south = false): SeasonId {
  const d = ((dayOfYear % YEAR_DAYS) + YEAR_DAYS) % YEAR_DAYS;
  const i = d < 79 || d >= 354.5 ? 3 : d < 171.5 ? 0 : d < 265 ? 1 : 2;
  return NORTH[south ? (i + 2) % 4 : i];
}

const MONTH_DAYS = [31, 28.25, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
export function monthOf(dayOfYear: number): { month: number; day: number } {
  let d = ((dayOfYear % YEAR_DAYS) + YEAR_DAYS) % YEAR_DAYS;
  for (let m = 0; m < 12; m++) {
    if (d < MONTH_DAYS[m]) return { month: m, day: Math.floor(d) + 1 };
    d -= MONTH_DAYS[m];
  }
  return { month: 11, day: 31 };
}

export function dayOfYear(date: Date): number {
  return (date.getTime() - new Date(date.getFullYear(), 0, 1).getTime()) / 86400000;
}
