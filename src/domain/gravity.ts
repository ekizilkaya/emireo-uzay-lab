/** Çekim Odası: zıplama, tartı ve düşme hesapları (saf) */

export const EARTH_G = 9.81;
/** 10 yaşında birinin tam güçle zıplaması: Dünya'da 30 cm */
export const FULL_JUMP_SPEED = Math.sqrt(2 * EARTH_G * 0.3);

export interface JumpResult {
  height: number;
  airTime: number;
  /** Zıplama hızı kaçış hızını aşarsa geri düşmezsin */
  escapes: boolean;
}

export function jump(g: number, escapeSpeed: number, power = 1): JumpResult {
  const v = FULL_JUMP_SPEED * power;
  if (v >= escapeSpeed) return { height: Infinity, airTime: Infinity, escapes: true };
  // Küçük cisimlerde yükseldikçe çekim azalır: enerji korunumundan yükseklik
  const radius = (escapeSpeed * escapeSpeed) / (2 * g);
  const flat = (v * v) / (2 * g);
  const height = flat / (1 - flat / radius);
  return { height, airTime: (2 * v) / g, escapes: false };
}

/** Dünya'da `kg` gösteren tartı burada kaç gösterir? */
export function scaleReading(kg: number, g: number): number {
  return (kg * g) / EARTH_G;
}

export type DropId = 'cekic' | 'tuy' | 'gulle' | 'kagit' | 'balon';

export interface DropItem {
  id: DropId;
  nameTr: string;
  icon: string;
  /** kg */
  mass: number;
  /** Sürtünme katsayısı × kesit alanı (m²) */
  cdA: number;
  /** m³ (kaldırma kuvveti için) */
  volume: number;
}

export const DROP_ITEMS: DropItem[] = [
  { id: 'cekic', nameTr: 'Çekiç', icon: '🔨', mass: 1.3, cdA: 0.008, volume: 0.0004 },
  { id: 'tuy', nameTr: 'Tüy', icon: '🪶', mass: 0.002, cdA: 0.012, volume: 0.000004 },
  { id: 'gulle', nameTr: 'Gülle', icon: '⚫', mass: 5, cdA: 0.0045, volume: 0.00064 },
  { id: 'kagit', nameTr: 'Buruşuk kâğıt', icon: '📄', mass: 0.005, cdA: 0.0022, volume: 0.00006 },
  { id: 'balon', nameTr: 'Balon', icon: '🎈', mass: 0.02, cdA: 0.032, volume: 0.014 },
];

export const DROP_HEIGHT = 5;

export interface DropTrack {
  /** Yere değme süresi; havada kalırsa Infinity */
  time: number;
  floats: boolean;
  /** t anındaki yükseklik (m) */
  heightAt: (t: number) => number;
}

/** Havanın sürtünmesi ve kaldırması dâhil düşüş. `air` = hava yoğunluğu (kg/m³) */
export function dropTrack(item: DropItem, g: number, air: number): DropTrack {
  const weight = item.mass * g - air * item.volume * g;
  const dt = 0.004;
  const samples: number[] = [DROP_HEIGHT];
  let y = DROP_HEIGHT;
  let v = 0; // aşağı doğru
  const inertia = item.mass + 0.5 * air * item.volume;
  const tMax = 400;
  let t = 0;
  let time = Infinity;
  const every = 5;
  let n = 0;
  while (t < tMax) {
    const drag = 0.5 * air * item.cdA * Math.abs(v) * v;
    // Örtük sürtünme adımı: yoğun havada sayısal taşmayı önler
    const k = (0.5 * air * item.cdA * Math.abs(v) * dt) / inertia;
    v = (v + (weight / inertia) * dt) / (1 + (drag === 0 ? 0 : k));
    y -= v * dt;
    t += dt;
    if (++n % every === 0) samples.push(Math.max(0, y));
    if (y <= 0) {
      time = t;
      break;
    }
    if (y > DROP_HEIGHT * 3) break;
  }
  const floats = !Number.isFinite(time);
  const step = dt * every;
  return {
    time,
    floats,
    heightAt: (q) => {
      if (q >= time) return 0;
      const i = q / step;
      const a = Math.floor(i);
      if (a >= samples.length - 1) return samples[samples.length - 1];
      return samples[a] + (samples[a + 1] - samples[a]) * (i - a);
    },
  };
}
