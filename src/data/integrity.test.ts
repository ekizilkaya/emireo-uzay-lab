import { describe, expect, it } from 'vitest';
import { applyEvent, createSave, evaluate, fillActiveQuests, migrateSave, processEvent, replaceQuest } from '../domain/progress';
import { kpOf, rankOf } from '../domain/scoring';
import type { Condition, SaveData } from '../domain/types';
import { BADGES } from './badges';
import { FIND_KP, RANKS } from './config';
import { CONSTELLATIONS, projectStars } from './constellations';
import { BEST_IDS, FINDS, findKp, isFind } from './finds';
import { QUESTS } from './quests';
import { QUIZ } from './quiz';
import { WORLDS } from './worlds';

const unique = (ids: string[]) => expect(new Set(ids).size).toBe(ids.length);

/** Her şeyin bulunduğu kayıt */
function fullSave(): SaveData {
  let s: SaveData = { ...createSave(), tutorial: 'done' };
  for (const f of FINDS) s = applyEvent(s, { type: 'find', id: f.id });
  for (const id of BEST_IDS) {
    s = applyEvent(s, { type: 'best', id, value: id === 'ekspres' ? 60 : id === 'bilgi-seri' ? 10 : 5 });
  }
  return s;
}

function checkCondition(c: Condition, where: string): void {
  if (c.type === 'found') expect(isFind(c.id), `${where}: ${c.id}`).toBe(true);
  if (c.type === 'foundCount') {
    const n = FINDS.filter((f) => f.id.startsWith(c.prefix) && f.id.endsWith(c.suffix ?? '')).length;
    expect(n, `${where}: ${c.prefix}*${c.suffix ?? ''}`).toBeGreaterThanOrEqual(c.min);
  }
  if (c.type === 'best') expect(BEST_IDS, where).toContain(c.id);
  if (c.type === 'rankReached') expect(RANKS.map((r) => r.id as string)).toContain(c.rank);
  if (c.type === 'all' || c.type === 'any') c.of.forEach((x) => checkCondition(x, where));
}

describe('veri bütünlüğü', () => {
  it('kimlikler benzersiz', () => {
    unique(FINDS.map((f) => f.id));
    unique(QUESTS.map((q) => q.id));
    unique(BADGES.map((b) => b.id));
    unique(WORLDS.map((w) => w.id));
    unique(QUIZ.map((q) => q.id));
  });

  it('her keşif türünün puanı tanımlı', () => {
    for (const f of FINDS) expect(findKp(f.id), f.id).toBeGreaterThan(0);
    for (const k of Object.keys(FIND_KP)) expect(FINDS.some((f) => f.id.startsWith(`${k}:`)), k).toBe(true);
  });

  it('görev ve rozet koşulları gerçek keşiflere bağlı', () => {
    for (const q of QUESTS) checkCondition(q.condition, q.id);
    for (const b of BADGES) checkCondition(b.condition, b.id);
  });

  it('her şey bulununca bütün görevler, rozetler ve en yüksek unvan gelir', () => {
    const { save } = evaluate(createSave(), fullSave());
    expect(QUESTS.filter((q) => !save.quests.done[q.id]).map((q) => q.id)).toEqual([]);
    expect(BADGES.filter((b) => !save.badges[b.id]).map((b) => b.id)).toEqual([]);
    expect(rankOf(kpOf(save)).id).toBe('kaptan');
    // En yüksek unvana her şeyi bitirmeden de ulaşılabilmeli
    expect(kpOf(save)).toBeGreaterThan(RANKS[RANKS.length - 1].minKp * 1.25);
  });

  it('takımyıldızlar tek parça, her yıldız bağlı, yıldızlar üst üste binmiyor', () => {
    for (const c of CONSTELLATIONS) {
      const seen = new Set([c.lines[0][0]]);
      for (let k = 0; k < c.lines.length; k++) {
        for (const [a, b] of c.lines) {
          expect(c.stars[a] && c.stars[b], c.id).toBeTruthy();
          if (seen.has(a) || seen.has(b)) seen.add(a).add(b);
        }
      }
      expect(seen.size, c.id).toBe(c.stars.length);
      unique(c.lines.map(([a, b]) => [a, b].sort((x, y) => x - y).join('-')));
      const pts = projectStars(c.stars, 900, 560, 70);
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          expect(Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y), `${c.id} ${i}-${j}`).toBeGreaterThan(24);
        }
      }
    }
  });

  it('metinler kısa (10 yaş okuma kuralı)', () => {
    const max = 150;
    for (const w of WORLDS) for (const t of [w.wowTr, w.visitTr, w.originTr]) expect(t.length, t).toBeLessThanOrEqual(max);
    for (const q of QUIZ) expect(q.whyTr.length, q.id).toBeLessThanOrEqual(max);
    for (const c of CONSTELLATIONS) {
      for (const t of [c.storyTr, c.starFactTr, c.findTr]) expect(t.length, t).toBeLessThanOrEqual(max);
    }
  });
});

describe('ilerleme', () => {
  it('keşif bir kez sayılır, bilinmeyen kimlik yok sayılır', () => {
    const a = processEvent(createSave(), { type: 'find', id: 'evre:dolunay' });
    expect(a.notifications.some((n) => n.kind === 'find')).toBe(true);
    expect(a.save.quests.done.qa01).toBeTruthy();
    expect(processEvent(a.save, { type: 'find', id: 'evre:dolunay' }).notifications).toEqual([]);
    expect(processEvent(a.save, { type: 'find', id: 'evre:yok' }).save).toBe(a.save);
  });

  it('rekor yalnız büyür', () => {
    const a = applyEvent(createSave(), { type: 'best', id: 'ekspres', value: 30 });
    expect(applyEvent(a, { type: 'best', id: 'ekspres', value: 10 })).toBe(a);
  });

  it('görev panosu üç farklı atölyeden başlar ve yenilenir', () => {
    const s = fillActiveQuests(createSave(), () => 0.3);
    expect(s.quests.active).toHaveLength(3);
    expect(new Set(s.quests.active.map((id) => QUESTS.find((q) => q.id === id)!.workshop)).size).toBe(3);
    const r = replaceQuest(s, s.quests.active[0], () => 0.6);
    expect(r.quests.active).not.toContain(s.quests.active[0]);
  });

  it('kayıt gidip gelir; bozuk kayıt hata verir', () => {
    const s = applyEvent(createSave('Emir'), { type: 'find', id: 'kader:kara-delik' });
    expect(migrateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
    expect(() => migrateSave({ version: 2 })).toThrow();
    expect(() => migrateSave({ version: 1 })).toThrow();
    expect(() => migrateSave([])).toThrow();
  });
});
