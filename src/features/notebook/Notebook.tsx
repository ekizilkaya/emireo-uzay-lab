import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ballUrl } from '../../assets';
import { play } from '../../audio/sound';
import { BADGES } from '../../data/badges';
import { CONSTELLATIONS, projectStars } from '../../data/constellations';
import { ECLIPSES, EXPERIMENTS, FATES, PHASES, ROCKET_FINDS, SEASON_FINDS, SORT_FINDS, getFind, type Find } from '../../data/finds';
import { WORLDS } from '../../data/worlds';
import { PHASE_ORDER, phaseAngle } from '../../domain/moon';
import { worldStars } from '../../domain/scoring';
import { formatDate } from '../../domain/text';
import type { CustomConstellation } from '../../domain/types';
import { emit, useStore } from '../../state/store';
import { MoonDisc } from '../../ui/MoonDisc';
import { WorldStars } from '../../ui/WorldStars';
import { Diploma } from './Diploma';
import './notebook.css';

const TABS = [
  { id: 'dunyalar', icon: '🪐', nameTr: 'Dünyalar' },
  { id: 'gokyuzu', icon: '✨', nameTr: 'Gökyüzü' },
  { id: 'kesifler', icon: '🔎', nameTr: 'Keşifler' },
  { id: 'rozetler', icon: '🏅', nameTr: 'Rozetler' },
  { id: 'diploma', icon: '📜', nameTr: 'Diploma' },
] as const;

export default function Notebook() {
  const [params, setParams] = useSearchParams();
  const tab = TABS.find((t) => t.id === params.get('sekme'))?.id ?? 'dunyalar';
  return (
    <div className="notebook-page">
      <div className="tabs nb-tabs" role="tablist" data-tour="nb-tabs">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            className={`tab ${tab === t.id ? 'active' : ''}`}
            onClick={() => {
              play('click');
              setParams({ sekme: t.id }, { replace: true });
            }}
          >
            {t.icon} {t.nameTr}
          </button>
        ))}
      </div>
      <div className="nb-body">
        {tab === 'dunyalar' && <WorldsTab />}
        {tab === 'gokyuzu' && <SkyTab />}
        {tab === 'kesifler' && <FindsTab />}
        {tab === 'rozetler' && <BadgesTab />}
        {tab === 'diploma' && <Diploma />}
      </div>
    </div>
  );
}

function WorldsTab() {
  const save = useStore((s) => s.save);
  const navigate = useNavigate();
  const total = WORLDS.reduce((n, w) => n + worldStars(save, w.id), 0);
  return (
    <>
      <div className="nb-summary">
        <span className="chip">
          ⭐ {total}/{WORLDS.length * 3} yıldız
        </span>
        <span className="note">Her dünyanın üç yıldızı var: kartını aç, bilmecesini çöz, Çekim Odası’nda üstünde zıpla.</span>
      </div>
      <div className="nb-worlds">
        {WORLDS.map((w) => {
          const n = worldStars(save, w.id);
          return (
            <button key={w.id} className={`nb-world panel ${n === 3 ? 'full' : n === 0 ? 'off' : ''}`} onClick={() => navigate(`/sistem?dunya=${w.id}`)}>
              <img src={ballUrl(w.id)} alt="" />
              <b>{w.nameTr}</b>
              <small>{w.nickTr}</small>
              <WorldStars id={w.id} />
            </button>
          );
        })}
      </div>
    </>
  );
}

function SkyTab() {
  const finds = useStore((s) => s.save.finds);
  const custom = useStore((s) => s.save.custom);
  const navigate = useNavigate();
  const n = CONSTELLATIONS.filter((c) => finds[`takimyildiz:${c.id}`]).length;
  return (
    <div className="nb-scroll">
      <div className="nb-summary">
        <span className="chip">
          ✨ {n}/{CONSTELLATIONS.length} takımyıldız
        </span>
        <span className="chip">✏️ {custom.length} kendi takımyıldızın</span>
      </div>
      {custom.length > 0 && (
        <div className="nb-sky">
          {[...custom].reverse().map((c) => (
            <OwnCard key={c.id} c={c} />
          ))}
        </div>
      )}
      <div className="nb-sky">
        {CONSTELLATIONS.map((c) => {
          const got = !!finds[`takimyildiz:${c.id}`];
          const pts = projectStars(c.stars, 220, 140, 20);
          return (
            <button key={c.id} className={`nb-con panel ${got ? '' : 'off'}`} onClick={() => navigate(`/gokyuzu?t=${c.id}`)}>
              <svg viewBox="0 0 220 140" aria-hidden>
                {got && c.lines.map(([a, b]) => <line key={`${a}-${b}`} x1={pts[a].x} y1={pts[a].y} x2={pts[b].x} y2={pts[b].y} stroke="#ffd43b" strokeWidth="2" />)}
                {pts.map((p, i) => (
                  <circle key={i} cx={p.x} cy={p.y} r={Math.max(2.2, 5 - c.stars[i].mag * 0.7)} fill="#fff" />
                ))}
              </svg>
              <b>{got ? `${c.icon} ${c.nameTr.replace(/ \(.*/, '')}` : '???'}</b>
              <small>{got ? c.monthsTr : 'Çizgilerini sen çek'}</small>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function OwnCard({ c }: { c: CustomConstellation }) {
  const [ask, setAsk] = useState(false);
  const box = useMemo(() => {
    const xs = c.stars.map((s) => s.x);
    const ys = c.stars.map((s) => s.y);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    return `${x0 - 40} ${y0 - 40} ${x1 - x0 + 80} ${y1 - y0 + 80}`;
  }, [c]);
  return (
    <div className="nb-con own panel">
      <svg viewBox={box} aria-hidden>
        {c.lines.map(([a, b]) => c.stars[a] && c.stars[b] && <line key={`${a}-${b}`} x1={c.stars[a].x} y1={c.stars[a].y} x2={c.stars[b].x} y2={c.stars[b].y} stroke="#63e6be" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />)}
        {c.stars.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r="10" fill="#fff" />
        ))}
      </svg>
      <b>✏️ {c.name}</b>
      <small>{formatDate(c.createdAt)}</small>
      {ask ? (
        <span className="nb-del">
          Silinsin mi?{' '}
          <button
            className="btn btn-sm"
            onClick={() => {
              emit({ type: 'custom:removed', id: c.id });
              play('remove');
            }}
          >
            Evet
          </button>
          <button className="btn btn-sm" onClick={() => setAsk(false)}>
            Hayır
          </button>
        </span>
      ) : (
        <button className="nb-x" aria-label={`${c.name} takımyıldızını sil`} onClick={() => setAsk(true)}>
          🗑️
        </button>
      )}
    </div>
  );
}

const GROUPS: { titleTr: string; to: string; list: Find[] }[] = [
  { titleTr: 'Tutulmalar', to: '/ay?sekme=tutulma', list: ECLIPSES },
  { titleTr: 'Mevsimler', to: '/ay?sekme=mevsim', list: SEASON_FINDS },
  { titleTr: 'Yıldızların sonu', to: '/yildiz', list: FATES },
  { titleTr: 'Deneyler', to: '/cekim?sekme=birak', list: EXPERIMENTS },
  { titleTr: 'Roketler', to: '/roket', list: ROCKET_FINDS },
  { titleTr: 'Gezegen trenleri', to: '/oyunlar/sirala', list: SORT_FINDS },
  {
    titleTr: 'Özel anlar',
    to: '/ay?sekme=bugece',
    list: ['gece:bakti', 'avci:evre', 'gozluk:boy', 'gozluk:isik', 'ekspres:neptun'].map((id) => getFind(id)!),
  },
];

function FindsTab() {
  const finds = useStore((s) => s.save.finds);
  const navigate = useNavigate();
  return (
    <div className="nb-scroll">
      <section className="nb-group">
        <h2>
          <button onClick={() => navigate('/ay')}>Ay’ın evreleri</button>
        </h2>
        <div className="nb-phases">
          {PHASE_ORDER.map((p) => {
            const got = !!finds[`evre:${p}`];
            return (
              <div key={p} className={`nb-phase ${got ? '' : 'off'}`} title={got ? PHASES[p].whenTr : 'Henüz bulmadın'}>
                <MoonDisc angle={phaseAngle(p)} size={72} dim={!got} />
                <b>{got ? PHASES[p].nameTr : '???'}</b>
              </div>
            );
          })}
        </div>
      </section>
      {GROUPS.map((g) => {
        const n = g.list.filter((f) => finds[f.id]).length;
        return (
          <section key={g.titleTr} className="nb-group">
            <h2>
              <button onClick={() => navigate(g.to)}>{g.titleTr}</button>
              <span className="chip">
                {n}/{g.list.length}
              </span>
            </h2>
            <div className="nb-finds">
              {g.list.map((f) => {
                const got = !!finds[f.id];
                return (
                  <div key={f.id} className={`nb-find panel ${got ? '' : 'off'}`}>
                    <span>{f.icon}</span>
                    <div>
                      <b>{got ? f.nameTr : '???'}</b>
                      <p>{got ? (f.textTr ?? `${formatDate(finds[f.id])} tarihinde buldun.`) : 'Henüz keşfetmedin.'}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function BadgesTab() {
  const badges = useStore((s) => s.save.badges);
  return (
    <div className="nb-scroll">
      <div className="nb-summary">
        <span className="chip">
          🏅 {Object.keys(badges).length}/{BADGES.length} rozet
        </span>
      </div>
      <div className="badge-grid">
        {BADGES.map((b) => {
          const got = badges[b.id];
          return (
            <div key={b.id} className={`badge-card panel ${got ? 'got' : ''}`}>
              <span className="badge-icon">{b.icon}</span>
              <h3>{b.nameTr}</h3>
              <span className="small dim">{b.howTr}</span>
              {got && <span className="small faint">{formatDate(got)}</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
