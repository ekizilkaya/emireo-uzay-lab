import { create } from 'zustand';
import { play } from '../audio/sound';
import { getFind } from '../data/finds';
import { getQuest } from '../data/quests';
import { createSave, fillActiveQuests, processEvent, replaceQuest } from '../domain/progress';
import type { GameEvent, Notification, SaveData } from '../domain/types';
import { tr } from '../i18n/tr';
import { loadSave, writeSave } from './persistence';

export type Mood = 'neutral' | 'surprised' | 'happy' | 'thinking';

export interface MascotLine {
  id: number;
  text: string;
  mood: Mood;
}

export interface Toast {
  id: number;
  text: string;
}

interface SayOptions {
  mood?: Mood;
  /** Tek seferlik (ya da sınırlı) öğretici mesaj anahtarı */
  key?: string;
  max?: number;
}

interface Store {
  save: SaveData;
  corruptRecovered: boolean;
  celebrations: Notification[];
  toasts: Toast[];
  mascot: MascotLine | null;
  questPanelOpen: boolean;
  settingsOpen: boolean;

  emit: (ev: GameEvent) => Notification[];
  updateSave: (fn: (s: SaveData) => SaveData) => void;
  replaceSave: (s: SaveData) => void;
  say: (text: string, opts?: SayOptions) => void;
  hushMascot: () => void;
  toast: (text: string) => void;
  dropToast: (id: number) => void;
  shiftCelebration: () => void;
  setQuestPanel: (open: boolean) => void;
  setSettings: (open: boolean) => void;
  swapQuest: (id: string) => void;
}

const initial = loadSave();
let seq = 1;
let lastSaid = { text: '', at: 0 };

/** Bu keşifler kendi ekranında zaten gösterildiği için bildirim çıkarmaz */
const SILENT = ['bilgi:', 'sapan:', 'inis:', 'sirala:', 'takimyildiz:', 'kader:', 'roket:'];

function notificationToast(n: Notification): string | null {
  if (n.kind === 'quest') return tr.notify.quest(getQuest(n.id)?.titleTr ?? n.id, n.kp);
  if (n.kind !== 'find') return null;
  if (n.id.endsWith(':incele') || SILENT.some((p) => n.id.startsWith(p))) return null;
  const f = getFind(n.id);
  if (!f) return null;
  return n.id.startsWith('dunya:') ? tr.notify.star(f.nameTr) : tr.notify.find(f.nameTr);
}

export const useStore = create<Store>((set, get) => ({
  save: fillActiveQuests(initial.save),
  corruptRecovered: initial.corrupt,
  celebrations: [],
  toasts: [],
  mascot: null,
  questPanelOpen: false,
  settingsOpen: false,

  emit: (ev) => {
    const { save, notifications } = processEvent(get().save, ev);
    if (notifications.length === 0 && save === get().save) return [];
    const celebrations = notifications.filter((n) => n.kind === 'badge' || n.kind === 'rank');
    const newToasts: Toast[] = [];
    for (const n of notifications) {
      const text = notificationToast(n);
      if (text) newToasts.push({ id: seq++, text });
    }
    if (notifications.some((n) => n.kind === 'quest')) play('quest');
    else if (newToasts.length > 0) play('star');
    set((s) => ({
      save,
      celebrations: [...s.celebrations, ...celebrations],
      toasts: [...s.toasts, ...newToasts].slice(-5),
    }));
    return notifications;
  },

  updateSave: (fn) => set((s) => ({ save: fn(s.save) })),
  replaceSave: (save) => set({ save: fillActiveQuests(save), celebrations: [], toasts: [] }),

  say: (text, opts = {}) => {
    const s = get();
    const now = Date.now();
    if (opts.key) {
      const count = s.save.tipsSeen[opts.key] ?? 0;
      if (count >= (opts.max ?? 1)) return;
      set((st) => ({ save: { ...st.save, tipsSeen: { ...st.save.tipsSeen, [opts.key!]: count + 1 } } }));
    } else if (s.save.settings.mascotQuiet) {
      return;
    }
    if (lastSaid.text === text && now - lastSaid.at < 8000) return;
    lastSaid = { text, at: now };
    set({ mascot: { id: seq++, text, mood: opts.mood ?? 'neutral' } });
  },
  hushMascot: () => set({ mascot: null }),

  toast: (text) => set((s) => ({ toasts: [...s.toasts, { id: seq++, text }].slice(-5) })),
  dropToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  shiftCelebration: () => set((s) => ({ celebrations: s.celebrations.slice(1) })),
  setQuestPanel: (open) => set((s) => ({ questPanelOpen: open, save: open ? fillActiveQuests(s.save) : s.save })),
  setSettings: (open) => set({ settingsOpen: open }),
  swapQuest: (id) => set((s) => ({ save: fillActiveQuests(replaceQuest(s.save, id)) })),
}));

// Kalıcı ilerleme her değişiklikte (gecikmeli) kaydedilir
useStore.subscribe((state, prev) => {
  if (state.save !== prev.save) writeSave(state.save);
});

export const emit = (ev: GameEvent) => useStore.getState().emit(ev);
export const found = (id: string) => emit({ type: 'find', id });
export const best = (id: string, value: number) => emit({ type: 'best', id, value });

export function resetAllProgress(name: string): void {
  useStore.getState().replaceSave(createSave(name));
}
