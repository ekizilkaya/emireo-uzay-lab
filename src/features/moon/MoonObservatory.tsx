import { useSearchParams } from 'react-router-dom';
import { play } from '../../audio/sound';
import { EclipseTab } from './EclipseTab';
import './moon.css';
import { PhasesTab } from './PhasesTab';
import { SeasonTab } from './SeasonTab';
import { TonightTab } from './TonightTab';

const TABS = [
  { id: 'evre', icon: '🌗', nameTr: 'Ay’ın Evreleri' },
  { id: 'tutulma', icon: '🌑', nameTr: 'Tutulmalar' },
  { id: 'mevsim', icon: '🍂', nameTr: 'Mevsimler' },
  { id: 'bugece', icon: '🌃', nameTr: 'Bu Gece' },
] as const;

export default function MoonObservatory() {
  const [params, setParams] = useSearchParams();
  const tab = TABS.find((t) => t.id === params.get('sekme'))?.id ?? 'evre';
  return (
    <div className="moon-page">
      <div className="tabs" role="tablist" data-tour="ay-sekme">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            className={`tab ${tab === t.id ? 'active' : ''}`}
            onClick={() => {
              play('click');
              setParams(t.id === 'evre' ? {} : { sekme: t.id }, { replace: true });
            }}
          >
            {t.icon} {t.nameTr}
          </button>
        ))}
      </div>
      {tab === 'evre' && <PhasesTab startHunt={params.get('av') === '1'} />}
      {tab === 'tutulma' && <EclipseTab />}
      {tab === 'mevsim' && <SeasonTab />}
      {tab === 'bugece' && <TonightTab />}
    </div>
  );
}
