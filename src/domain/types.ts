export type WorkshopId = 'sistem' | 'ay' | 'gokyuzu' | 'yildiz' | 'cekim' | 'roket' | 'oyunlar' | 'defter';

/**
 * Oyundaki her keşif tek bir kimlikle kaydedilir: "tür:ayrıntı" (ör. "evre:dolunay", "dunya:mars:incele").
 * Geçerli kimliklerin tam listesi data/finds.ts içinde üretilir; testler görev ve rozetleri bu listeye karşı doğrular.
 */
export type FindId = string;

export type Condition =
  | { type: 'found'; id: FindId }
  /** `prefix` ile başlayan (ve varsa `suffix` ile biten) en az `min` keşif */
  | { type: 'foundCount'; prefix: string; suffix?: string; min: number }
  /** Sayısal rekor (ör. "bilgi-seri" ≥ 10) */
  | { type: 'best'; id: string; min: number }
  | { type: 'questsDoneCount'; min: number }
  | { type: 'rankReached'; rank: string }
  | { type: 'tutorialDone' }
  | { type: 'all'; of: Condition[] }
  | { type: 'any'; of: Condition[] };

export interface Settings {
  sound: boolean;
  volume: number;
  reducedMotion: boolean;
  mascotQuiet: boolean;
}

/** Emir'in kendi çizdiği takımyıldız */
export interface CustomConstellation {
  id: string;
  name: string;
  createdAt: string;
  stars: { x: number; y: number }[];
  lines: [number, number][];
}

export interface SaveData {
  version: 1;
  profile: { name: string; createdAt: string };
  /** keşif kimliği → ilk keşif tarihi (ISO) */
  finds: Record<FindId, string>;
  /** rekorlar (yalnız büyür) */
  bests: Record<string, number>;
  custom: CustomConstellation[];
  quests: { done: Record<string, string>; active: string[] };
  badges: Record<string, string>;
  rankSeen: string;
  tutorial: 'none' | 'done' | 'skipped';
  toursSeen: string[];
  tipsSeen: Record<string, number>;
  settings: Settings;
}

export type GameEvent =
  | { type: 'find'; id: FindId }
  | { type: 'best'; id: string; value: number }
  | { type: 'custom:saved'; item: CustomConstellation }
  | { type: 'custom:removed'; id: string }
  | { type: 'tutorial:done' }
  | { type: 'tutorial:skipped' };

export type Notification =
  | { kind: 'find'; id: FindId }
  | { kind: 'quest'; id: string; kp: number }
  | { kind: 'badge'; id: string }
  | { kind: 'rank'; rank: string };
