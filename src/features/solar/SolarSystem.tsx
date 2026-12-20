import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { play } from '../../audio/sound';
import { WORLDS, findWorld, type WorldId } from '../../data/worlds';
import { daysSinceJ2000 } from '../../domain/moon';
import { worldStars } from '../../domain/scoring';
import { formatDate } from '../../domain/text';
import { found, useStore } from '../../state/store';
import { useStage } from '../../three/stage';
import { Stage3D } from '../../ui/Stage3D';
import { LightTravel } from './LightTravel';
import { createOrrery, type Orrery } from './orrery';
import { SizeLineup } from './SizeLineup';
import './solar.css';
import { WorldCard } from './WorldCard';

const LENSES = [
  { id: 'yorunge', icon: '🪐', nameTr: 'Yörüngeler' },
  { id: 'boy', icon: '📐', nameTr: 'Gerçek Boylar' },
  { id: 'isik', icon: '💡', nameTr: 'Işık Yolculuğu' },
] as const;
type Lens = (typeof LENSES)[number]['id'];

export default function SolarSystem() {
  const [params, setParams] = useSearchParams();
  const lens = (LENSES.find((l) => l.id === params.get('gozluk'))?.id ?? 'yorunge') as Lens;
  const world = findWorld(params.get('dunya'))?.id ?? null;

  const open = useCallback(
    (id: WorldId | null) => setParams(id ? { dunya: id } : {}, { replace: true }),
    [setParams],
  );

  useEffect(() => {
    if (!world) return;
    found(`dunya:${world}:incele`);
    play('card');
  }, [world]);

  return (
    <div className="solar-page">
      <div className="solar-lenses tabs" data-tour="gozluk" role="tablist" aria-label="Gözlükler">
        {LENSES.map((l) => (
          <button
            key={l.id}
            role="tab"
            aria-selected={lens === l.id}
            className={`tab ${lens === l.id ? 'active' : ''}`}
            onClick={() => {
              play('click');
              setParams(l.id === 'yorunge' ? {} : { gozluk: l.id }, { replace: true });
            }}
          >
            {l.icon} {l.nameTr}
          </button>
        ))}
      </div>
      {lens === 'yorunge' && <OrbitView world={world} onPick={open} />}
      {lens === 'boy' && <SizeLineup onOpen={open} />}
      {lens === 'isik' && <LightTravel />}
      {lens === 'yorunge' && world && <WorldCard key={world} id={world} onClose={() => open(null)} onOpen={open} />}
    </div>
  );
}

const SPEEDS = [
  { v: 0, label: '⏸', title: 'Durdur' },
  { v: 3, label: '▶', title: 'Saniyede 3 gün' },
  { v: 15, label: '▶▶', title: 'Saniyede 15 gün' },
  { v: 90, label: '▶▶▶', title: 'Saniyede 3 ay' },
];
const CARD_WIDTH = 430;

function OrbitView({ world, onPick }: { world: WorldId | null; onPick: (id: WorldId | null) => void }) {
  const save = useStore((s) => s.save);
  const labels = useRef<Partial<Record<WorldId, HTMLElement | null>>>({});
  const api = useRef<Orrery | null>(null);
  const pick = useRef(onPick);
  pick.current = onPick;
  const [speed, setSpeed] = useState(3);
  const [date, setDate] = useState(() => new Date());

  const stage = useStage((s) => {
    const o = createOrrery(s, {
      onPick: (id) => pick.current(id),
      labels: labels.current,
      startDays: daysSinceJ2000(new Date()),
      cardWidth: CARD_WIDTH,
    });
    api.current = o;
    return () => {
      o.dispose();
      api.current = null;
    };
  });

  useEffect(() => {
    api.current?.focus(world);
  }, [world]);
  useEffect(() => {
    api.current?.setSpeed(speed);
  }, [speed]);
  useEffect(() => {
    const t = setInterval(() => {
      const d = api.current?.getDays();
      if (d !== undefined) setDate(new Date((d + 10957.5) * 86400000));
    }, 200);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (!world) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onPick(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [world, onPick]);

  return (
    <>
      <Stage3D stage={stage} className="solar-stage" data-tour="sahne">
        {!stage.failed &&
          WORLDS.map((w) => (
            <button
              key={w.id}
              ref={(el) => {
                labels.current[w.id] = el;
              }}
              className={`planet-label kind-${w.kind} ${world === w.id ? 'on' : ''}`}
              style={{ ['--c' as string]: w.color }}
              onClick={() => onPick(w.id)}
            >
              {w.nameTr}
              {worldStars(save, w.id) === 3 && <span className="planet-label-star">★</span>}
            </button>
          ))}
      </Stage3D>
      {stage.failed && (
        <div className="solar-fallback">
          {WORLDS.map((w) => (
            <button key={w.id} className="btn btn-sm" onClick={() => onPick(w.id)}>
              {w.nameTr}
            </button>
          ))}
        </div>
      )}
      <div className="solar-time panel" data-tour="zaman">
        <span className="solar-date">📅 {formatDate(date)}</span>
        <span className="solar-speeds">
          {SPEEDS.map((s) => (
            <button
              key={s.v}
              className={`btn btn-sm ${speed === s.v ? 'active' : ''}`}
              title={s.title}
              aria-label={s.title}
              onClick={() => setSpeed(s.v)}
            >
              {s.label}
            </button>
          ))}
        </span>
        <button
          className="btn btn-sm"
          onClick={() => {
            api.current?.setDays(daysSinceJ2000(new Date()));
            play('whoosh');
          }}
        >
          Bugün
        </button>
        <button className="btn btn-sm" aria-label="Yaklaş" title="Yaklaş" onClick={() => api.current?.zoom(0.75)}>
          ＋
        </button>
        <button className="btn btn-sm" aria-label="Uzaklaş" title="Uzaklaş" onClick={() => api.current?.zoom(1.33)}>
          －
        </button>
      </div>
      {!world && (
        <p className="solar-note note">
          Gezegenlerin yönleri gerçek tarihe göre. Boylar ve uzaklıklar ekrana sığsın diye küçültüldü; gerçeği için gözlükleri dene.
        </p>
      )}
    </>
  );
}
