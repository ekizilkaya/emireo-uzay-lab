import { BADGES } from '../data/badges';
import { LIMITS } from '../data/config';
import { isFind } from '../data/finds';
import { QUESTS, type Quest } from '../data/quests';
import { countFinds, kpOf, questReward, rankIndex, rankOf } from './scoring';
import type { Condition, GameEvent, Notification, SaveData } from './types';

export function createSave(name = 'Emir', now = new Date().toISOString()): SaveData {
  return {
    version: 1,
    profile: { name, createdAt: now },
    finds: {},
    bests: {},
    custom: [],
    quests: { done: {}, active: [] },
    badges: {},
    rankSeen: 'gozlemci',
    tutorial: 'none',
    toursSeen: [],
    tipsSeen: {},
    settings: { sound: true, volume: 0.6, reducedMotion: false, mascotQuiet: false },
  };
}

/** Bildirimsel koşul değerlendirici (saf) */
export function evaluateCondition(c: Condition, save: SaveData): boolean {
  switch (c.type) {
    case 'found':
      return !!save.finds[c.id];
    case 'foundCount':
      return countFinds(save, c.prefix, c.suffix) >= c.min;
    case 'best':
      return (save.bests[c.id] ?? 0) >= c.min;
    case 'questsDoneCount':
      return Object.keys(save.quests.done).length >= c.min;
    case 'rankReached':
      return rankIndex(rankOf(kpOf(save)).id) >= rankIndex(c.rank);
    case 'tutorialDone':
      return save.tutorial === 'done';
    case 'all':
      return c.of.every((x) => evaluateCondition(x, save));
    case 'any':
      return c.of.some((x) => evaluateCondition(x, save));
  }
}

/** Olayı kalıcı ilerlemeye işler (saf) */
export function applyEvent(save: SaveData, ev: GameEvent, now = new Date().toISOString()): SaveData {
  switch (ev.type) {
    case 'find':
      if (save.finds[ev.id] || !isFind(ev.id)) return save;
      return { ...save, finds: { ...save.finds, [ev.id]: now } };
    case 'best':
      if ((save.bests[ev.id] ?? 0) >= ev.value) return save;
      return { ...save, bests: { ...save.bests, [ev.id]: ev.value } };
    case 'custom:saved': {
      const rest = save.custom.filter((c) => c.id !== ev.item.id);
      const custom = [...rest, ev.item].slice(-LIMITS.customConstellations);
      const finds = save.finds['takimyildiz:kendi'] ? save.finds : { ...save.finds, 'takimyildiz:kendi': now };
      return { ...save, custom, finds };
    }
    case 'custom:removed':
      return { ...save, custom: save.custom.filter((c) => c.id !== ev.id) };
    case 'tutorial:done':
      return { ...save, tutorial: 'done' };
    case 'tutorial:skipped':
      return save.tutorial === 'done' ? save : { ...save, tutorial: 'skipped' };
  }
}

/** Yeni keşif, görev, rozet ve unvanları bulur (saf) */
export function evaluate(
  prev: SaveData,
  next: SaveData,
  now = new Date().toISOString(),
): { save: SaveData; notifications: Notification[] } {
  const notes: Notification[] = [];
  for (const id of Object.keys(next.finds)) if (!prev.finds[id]) notes.push({ kind: 'find', id });

  let s = next;
  for (let pass = 0; pass < 6; pass++) {
    let changed = false;
    for (const q of QUESTS) {
      if (s.quests.done[q.id] || !evaluateCondition(q.condition, s)) continue;
      s = { ...s, quests: { ...s.quests, done: { ...s.quests.done, [q.id]: now } } };
      notes.push({ kind: 'quest', id: q.id, kp: questReward(q.tier) });
      changed = true;
    }
    for (const b of BADGES) {
      if (s.badges[b.id] || !evaluateCondition(b.condition, s)) continue;
      s = { ...s, badges: { ...s.badges, [b.id]: now } };
      notes.push({ kind: 'badge', id: b.id });
      changed = true;
    }
    if (!changed) break;
  }

  const rank = rankOf(kpOf(s));
  if (rankIndex(rank.id) > rankIndex(s.rankSeen)) {
    notes.push({ kind: 'rank', rank: rank.id });
    s = { ...s, rankSeen: rank.id };
  }
  return { save: s, notifications: notes };
}

export function processEvent(
  save: SaveData,
  ev: GameEvent,
  now = new Date().toISOString(),
): { save: SaveData; notifications: Notification[] } {
  const next = applyEvent(save, ev, now);
  if (next === save) return { save, notifications: [] };
  return evaluate(save, next, now);
}

// ---------------- Görev panosu ----------------

const TIER_ORDER = ['baslangic', 'orta', 'ileri'];

export function drawQuest(save: SaveData, exclude: string[], rng: () => number = Math.random): Quest | null {
  const active = new Set(save.quests.active);
  const candidates = QUESTS.filter((q) => !save.quests.done[q.id] && !active.has(q.id) && !exclude.includes(q.id));
  if (candidates.length === 0) return null;
  const lowest = TIER_ORDER.find((t) => candidates.some((q) => q.tier === t))!;
  const tierCands = candidates.filter((q) => q.tier === lowest);
  const activeWorkshops = new Set(
    save.quests.active.filter((id) => !save.quests.done[id]).map((id) => QUESTS.find((q) => q.id === id)?.workshop),
  );
  const varied = tierCands.filter((q) => !activeWorkshops.has(q.workshop));
  const pool = varied.length > 0 ? varied : tierCands;
  return pool[Math.floor(rng() * pool.length) % pool.length];
}

export function fillActiveQuests(save: SaveData, rng: () => number = Math.random): SaveData {
  let s = save;
  const valid = s.quests.active.filter((id) => QUESTS.some((q) => q.id === id));
  if (valid.length !== s.quests.active.length) s = { ...s, quests: { ...s.quests, active: valid } };
  while (s.quests.active.length < LIMITS.activeQuests) {
    const q = drawQuest(s, [], rng);
    if (!q) break;
    s = { ...s, quests: { ...s.quests, active: [...s.quests.active, q.id] } };
  }
  return s;
}

/** "Başka görev ver" / tamamlanan kartı yenile */
export function replaceQuest(save: SaveData, id: string, rng: () => number = Math.random): SaveData {
  const idx = save.quests.active.indexOf(id);
  if (idx < 0) return save;
  const without = { ...save, quests: { ...save.quests, active: save.quests.active.filter((x) => x !== id) } };
  const q = drawQuest(without, [id], rng);
  // Havuz boşsa: tamamlanmış kart kaldırılır, tamamlanmamış kart yerinde kalır
  if (!q) return save.quests.done[id] ? without : save;
  const active = [...without.quests.active];
  active.splice(idx, 0, q.id);
  return { ...save, quests: { ...save.quests, active } };
}

// ---------------- Göç / doğrulama ----------------

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** Kayıt verisini doğrular ve eksik alanları tamamlar. Geçersizse hata fırlatır. */
export function migrateSave(raw: unknown): SaveData {
  if (!isObj(raw)) throw new Error('Kayıt nesne değil');
  const r = raw as Partial<SaveData> & { version?: number };
  if (r.version !== 1) throw new Error(`Bilinmeyen kayıt sürümü: ${String(r.version)}`);
  if (!isObj(r.finds)) throw new Error('Kayıt alanları bozuk');
  const base = createSave(typeof r.profile?.name === 'string' ? r.profile.name : 'Emir', r.profile?.createdAt);
  return {
    ...base,
    ...r,
    version: 1,
    profile: { ...base.profile, ...(isObj(r.profile) ? r.profile : {}) },
    bests: isObj(r.bests) ? (r.bests as Record<string, number>) : {},
    custom: Array.isArray(r.custom) ? r.custom.filter((c) => Array.isArray(c?.stars) && Array.isArray(c?.lines)) : [],
    quests: {
      done: isObj(r.quests?.done) ? (r.quests!.done as Record<string, string>) : {},
      active: Array.isArray(r.quests?.active) ? r.quests!.active : [],
    },
    badges: isObj(r.badges) ? (r.badges as Record<string, string>) : {},
    toursSeen: Array.isArray(r.toursSeen) ? r.toursSeen : [],
    tipsSeen: isObj(r.tipsSeen) ? (r.tipsSeen as Record<string, number>) : {},
    settings: { ...base.settings, ...(isObj(r.settings) ? r.settings : {}) },
  } as SaveData;
}
