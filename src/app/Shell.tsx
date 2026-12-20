import { useEffect, useRef, type ReactNode } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { play } from '../audio/sound';
import { MascotBar } from '../features/mascot/MascotBar';
import { QuestPanel } from '../features/quests/QuestPanel';
import { SettingsModal } from '../features/settings/SettingsModal';
import { kpOf, rankOf } from '../domain/scoring';
import { tr } from '../i18n/tr';
import { useStore } from '../state/store';
import { Tour } from '../ui/Tour';
import { WORKSHOPS } from '../data/workshops';
import { Logo } from './Logo';
import { ScaledRoot } from './ScaledRoot';
import './shell.css';

/** Klavye kısayollarının yazı kutularında çalışmaması için */
export function isTyping(e: KeyboardEvent): boolean {
  const t = e.target as HTMLElement | null;
  if (!t) return false;
  return t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable;
}

const greeted = new Set<string>();

export function Shell({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const save = useStore((s) => s.save);
  const questOpen = useStore((s) => s.questPanelOpen);
  const setQuestPanel = useStore((s) => s.setQuestPanel);
  const settingsOpen = useStore((s) => s.settingsOpen);
  const setSettings = useStore((s) => s.setSettings);
  const updateSave = useStore((s) => s.updateSave);
  const say = useStore((s) => s.say);
  const kp = kpOf(save);
  const rank = rankOf(kp);
  const workshop = location.pathname.split('/')[1] || 'sistem';
  const welcomed = useRef(false);

  // Kısayollar: 1–8 atölyeler
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e) || e.ctrlKey || e.metaKey || e.altKey) return;
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < WORKSHOPS.length && !e.shiftKey) {
        navigate(`/${WORKSHOPS[idx].id}`);
        play('click');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navigate]);

  // Karşılama ve atölye selamı (oturumda bir kez)
  useEffect(() => {
    if (!welcomed.current) {
      welcomed.current = true;
      if (save.toursSeen.length > 0) {
        say(tr.mascot.welcomeBack(save.profile.name), { mood: 'happy' });
        greeted.add(workshop);
        return;
      }
    }
    if (!greeted.has(workshop)) {
      greeted.add(workshop);
      const text = tr.mascot.workshopHello[workshop];
      if (text) setTimeout(() => say(text), 300);
    }
  }, [workshop, say, save.toursSeen.length, save.profile.name]);

  // Oda değişince görev paneli kapansın; yeni odanın üstünü örtmesin
  useEffect(() => setQuestPanel(false), [workshop, setQuestPanel]);

  const activeQuests = save.quests.active;
  const openDone = activeQuests.filter((id) => save.quests.done[id]).length;

  return (
    <ScaledRoot>
      <div className="shell">
        <nav className="sidebar" aria-label="Atölyeler">
          <div className="logo" title={tr.appName}>
            <Logo className="logo-img" title={tr.logoAlt} />
          </div>
          {WORKSHOPS.map((w, i) => (
            <NavLink
              key={w.id}
              to={`/${w.id}`}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              title={`${w.longTr} (${i + 1})`}
              onClick={() => play('click')}
            >
              <span className="nav-icon">{w.icon}</span>
              <span className="nav-label">{w.nameTr}</span>
            </NavLink>
          ))}
        </nav>
        <header className="topbar">
          <MascotBar />
          <div className="topbar-right">
            <button
              className={`btn quest-btn ${questOpen ? 'active' : ''}`}
              onClick={() => setQuestPanel(!questOpen)}
              aria-expanded={questOpen}
            >
              🎯 {tr.top.quests}
              {openDone > 0 && <span className="quest-dot">{openDone}</span>}
            </button>
            <div className="rank-chip" title={`${rank.nameTr} · ${kp} ${tr.top.kp}`}>
              <span className="rank-icon">{rank.icon}</span>
              <span className="rank-name">{rank.nameTr}</span>
              <span className="kp">
                {kp} {tr.top.kp}
              </span>
            </div>
            <button
              className="btn btn-icon"
              onClick={() => updateSave((s) => ({ ...s, settings: { ...s.settings, sound: !s.settings.sound } }))}
              aria-label={save.settings.sound ? tr.top.soundOn : tr.top.soundOff}
              title={save.settings.sound ? tr.top.soundOn : tr.top.soundOff}
            >
              {save.settings.sound ? '🔊' : '🔇'}
            </button>
            <button className="btn btn-icon" onClick={() => setSettings(true)} aria-label={tr.top.settings} title={tr.top.settings}>
              ⚙️
            </button>
          </div>
        </header>
        <main className="stage">{children}</main>
        {questOpen && <QuestPanel onClose={() => setQuestPanel(false)} />}
      </div>
      {settingsOpen && <SettingsModal onClose={() => setSettings(false)} />}
      {/* key: yeni atölyenin turu hep ilk adımdan başlasın (adım sayıları farklı) */}
      <Tour key={workshop} id={workshop} />
    </ScaledRoot>
  );
}
