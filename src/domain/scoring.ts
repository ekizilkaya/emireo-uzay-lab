import { KP, RANKS, type RankId } from '../data/config';
import { findKp } from '../data/finds';
import { QUESTS } from '../data/quests';
import type { SaveData } from './types';

const QUEST_TIER = new Map(QUESTS.map((q) => [q.id, q.tier]));

export function questReward(tier: string): number {
  return tier === 'ileri' ? KP.questAdvanced : KP.quest;
}

/** KP her seferinde kayıttan hesaplanır; keşifler yalnız çoğaldığı için hiç azalmaz */
export function kpOf(save: SaveData): number {
  let kp = 0;
  for (const id of Object.keys(save.finds)) kp += findKp(id);
  for (const id of Object.keys(save.quests.done)) kp += questReward(QUEST_TIER.get(id) ?? 'baslangic');
  kp += Object.keys(save.badges).length * KP.badge;
  return kp;
}

export function countFinds(save: SaveData, prefix: string, suffix = ''): number {
  let n = 0;
  for (const id of Object.keys(save.finds)) if (id.startsWith(prefix) && id.endsWith(suffix)) n++;
  return n;
}

export const WORLD_STARS = ['incele', 'zipla', 'bilmece'] as const;
export type WorldStar = (typeof WORLD_STARS)[number];

export function worldStars(save: SaveData, world: string): number {
  return WORLD_STARS.filter((k) => save.finds[`dunya:${world}:${k}`]).length;
}

export function rankOf(kp: number): (typeof RANKS)[number] {
  let r = RANKS[0];
  for (const rank of RANKS) if (kp >= rank.minKp) r = rank;
  return r;
}

export function rankIndex(id: string): number {
  return RANKS.findIndex((r) => r.id === (id as RankId));
}

export function nextRank(kp: number): (typeof RANKS)[number] | null {
  return RANKS.find((r) => r.minKp > kp) ?? null;
}
