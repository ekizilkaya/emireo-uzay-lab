/** Roket Rampası: Tsiolkovski denklemiyle basitleştirilmiş uçuş (saf) */

const G0 = 9.81;
const EARTH_R = 6371000;

export type StageSize = 'kucuk' | 'orta' | 'buyuk';

export interface StageSpec {
  id: StageSize;
  nameTr: string;
  /** ton */
  fuel: number;
  dry: number;
  /** kN */
  thrust: number;
  isp: number;
}

export const STAGES: Record<StageSize, StageSpec> = {
  kucuk: { id: 'kucuk', nameTr: 'Küçük', fuel: 20, dry: 2, thrust: 300, isp: 340 },
  orta: { id: 'orta', nameTr: 'Orta', fuel: 100, dry: 8, thrust: 1700, isp: 320 },
  buyuk: { id: 'buyuk', nameTr: 'Büyük', fuel: 400, dry: 25, thrust: 7600, isp: 300 },
};

export const BOOSTER = { fuel: 40, dry: 5, thrust: 1600, isp: 270 };

export type CargoId = 'uydu' | 'pizza' | 'kapsul' | 'arac' | 'fil';
export interface Cargo {
  id: CargoId;
  nameTr: string;
  icon: string;
  mass: number;
}
export const CARGOS: Cargo[] = [
  { id: 'uydu', nameTr: 'Uydu', icon: '🛰️', mass: 1 },
  { id: 'pizza', nameTr: 'Sıcak pizza', icon: '🍕', mass: 0.5 },
  { id: 'arac', nameTr: 'Keşif aracı', icon: '🚙', mass: 3 },
  { id: 'kapsul', nameTr: 'Astronot kapsülü', icon: '👩‍🚀', mass: 6 },
  { id: 'fil', nameTr: 'Astronot fil', icon: '🐘', mass: 5 },
];

export interface RocketDesign {
  /** Alttan üste kademeler (1–3) */
  stages: StageSize[];
  boosters: 0 | 2 | 4;
  cargo: CargoId;
}

export function getCargo(id: CargoId): Cargo {
  return CARGOS.find((c) => c.id === id)!;
}

export function totalMass(d: RocketDesign): number {
  return (
    getCargo(d.cargo).mass +
    d.stages.reduce((s, id) => s + STAGES[id].fuel + STAGES[id].dry, 0) +
    d.boosters * (BOOSTER.fuel + BOOSTER.dry)
  );
}

/** Kalkış gücü / ağırlık. 1'den küçükse roket yerden kalkamaz. */
export function liftRatio(d: RocketDesign): number {
  const thrust = STAGES[d.stages[0]].thrust + d.boosters * BOOSTER.thrust;
  return thrust / (totalMass(d) * G0);
}

/** Her kademenin kazandırdığı hız (m/sn), alttan üste */
export function stageSpeeds(d: RocketDesign): number[] {
  const cargo = getCargo(d.cargo).mass;
  return d.stages.map((id, i) => {
    const s = STAGES[id];
    const above = cargo + d.stages.slice(i + 1).reduce((m, x) => m + STAGES[x].fuel + STAGES[x].dry, 0);
    if (i === 0 && d.boosters > 0) {
      const n = d.boosters;
      const fuel = s.fuel + n * BOOSTER.fuel;
      const m0 = above + s.dry + s.fuel + n * (BOOSTER.fuel + BOOSTER.dry);
      const isp = (s.fuel * s.isp + n * BOOSTER.fuel * BOOSTER.isp) / fuel;
      return isp * G0 * Math.log(m0 / (m0 - fuel));
    }
    const m0 = above + s.dry + s.fuel;
    return s.isp * G0 * Math.log(m0 / (m0 - s.fuel));
  });
}

export const TARGET_SPEED = { yorunge: 9400, ay: 12500, mars: 13400 };
/** Havanın ve çekimin yediği hız (kabaca) */
const LOSS = 1500;

export type FlightOutcome = 'kalkamadi' | 'uzay' | 'yorunge' | 'ay' | 'mars';

export interface FlightResult {
  outcome: FlightOutcome;
  /** Toplam kazanılan hız (m/sn) */
  speed: number;
  /** Ulaşılan en yüksek nokta (km); yörünge ve ötesi için null */
  maxKm: number | null;
}

/** Kademeler arası gecikmenin ve erken ayırmanın hız kaybı */
export interface StagingLoss {
  /** Kullanılmadan atılan yakıt oranı 0–1 */
  wasted: number;
  /** Motorsuz geçen saniye */
  delay: number;
}

export function flight(d: RocketDesign, losses: StagingLoss[] = []): FlightResult {
  if (liftRatio(d) < 1.02) return { outcome: 'kalkamadi', speed: 0, maxKm: 0 };
  const speed = stageSpeeds(d).reduce((sum, v, i) => {
    const l = losses[i];
    return sum + v * (1 - (l?.wasted ?? 0)) - (l?.delay ?? 0) * 60;
  }, 0);
  if (speed >= TARGET_SPEED.mars) return { outcome: 'mars', speed, maxKm: null };
  if (speed >= TARGET_SPEED.ay) return { outcome: 'ay', speed, maxKm: null };
  if (speed >= TARGET_SPEED.yorunge) return { outcome: 'yorunge', speed, maxKm: null };
  const v = Math.max(300, speed - LOSS);
  const flat = (v * v) / (2 * G0);
  const km = flat / (1 - Math.min(0.9, flat / EARTH_R)) / 1000;
  return { outcome: 'uzay', speed, maxKm: Math.round(km) };
}
