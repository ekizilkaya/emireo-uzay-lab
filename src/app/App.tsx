import { lazy, Suspense, useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { configureSound } from '../audio/sound';
import { Onboarding } from '../features/onboarding/Onboarding';
import { useStore } from '../state/store';
import { Celebration } from '../ui/Celebration';
import { Portal } from '../ui/Portal';
import { Toasts } from '../ui/Toasts';
import { DiplomaPrint } from '../features/notebook/Diploma';
import { PageGuard } from './PageGuard';
import { Shell } from './Shell';

const SolarSystem = lazy(() => import('../features/solar/SolarSystem'));
const MoonObservatory = lazy(() => import('../features/moon/MoonObservatory'));
const SkyWorkshop = lazy(() => import('../features/sky/SkyWorkshop'));
const StarFactory = lazy(() => import('../features/stars/StarFactory'));
const GravityRoom = lazy(() => import('../features/gravity/GravityRoom'));
const RocketPad = lazy(() => import('../features/rocket/RocketPad'));
const Arcade = lazy(() => import('../features/arcade/Arcade'));
const Notebook = lazy(() => import('../features/notebook/Notebook'));

function useGlobalSettings() {
  const settings = useStore((s) => s.save.settings);
  useEffect(() => {
    configureSound({ enabled: settings.sound, volume: settings.volume });
  }, [settings.sound, settings.volume]);
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const apply = () => {
      const reduced = settings.reducedMotion || !!mq?.matches;
      document.documentElement.dataset.reducedMotion = String(reduced);
    };
    apply();
    mq?.addEventListener?.('change', apply);
    return () => mq?.removeEventListener?.('change', apply);
  }, [settings.reducedMotion]);
}

export function App() {
  useGlobalSettings();
  const tutorial = useStore((s) => s.save.tutorial);

  return (
    <HashRouter>
      {tutorial === 'none' ? (
        <Onboarding />
      ) : (
        <Shell>
          <PageGuard>
            <Suspense fallback={<div className="page-loading">…</div>}>
              <Routes>
                <Route path="/" element={<Navigate to="/sistem" replace />} />
                <Route path="/sistem" element={<SolarSystem />} />
                <Route path="/ay" element={<MoonObservatory />} />
                <Route path="/gokyuzu" element={<SkyWorkshop />} />
                <Route path="/yildiz" element={<StarFactory />} />
                <Route path="/cekim" element={<GravityRoom />} />
                <Route path="/roket" element={<RocketPad />} />
                <Route path="/oyunlar/:oyun?" element={<Arcade />} />
                <Route path="/defter" element={<Notebook />} />
                <Route path="*" element={<Navigate to="/sistem" replace />} />
              </Routes>
            </Suspense>
          </PageGuard>
        </Shell>
      )}
      <Portal>
        <Toasts />
        <Celebration />
      </Portal>
      <DiplomaPrint />
    </HashRouter>
  );
}
