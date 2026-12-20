import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { play } from '../../audio/sound';
import { CONSTELLATIONS } from '../../data/constellations';
import { upcomingEvents } from '../../data/events';
import { PHASES } from '../../data/finds';
import { illumination, nextPhaseDate, phaseOf, realElongation } from '../../domain/moon';
import { formatDate, formatNumber } from '../../domain/text';
import { found, useStore } from '../../state/store';
import { MoonDisc } from '../../ui/MoonDisc';
import { MoonView } from './MoonView';

const WEEK = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

/** Verilen günün akşamı (21.00) */
function evening(base: Date, plus: number): Date {
  return new Date(base.getFullYear(), base.getMonth(), base.getDate() + plus, 21, 0, 0);
}

export function TonightTab() {
  const navigate = useNavigate();
  const looked = useStore((s) => !!s.save.finds['gece:bakti']);
  const [today] = useState(() => new Date());
  const [sel, setSel] = useState(0);

  const days = useMemo(() => Array.from({ length: 28 }, (_, i) => ({ date: evening(today, i), angle: realElongation(evening(today, i)) })), [today]);
  const pick = days[sel];
  const phase = PHASES[phaseOf(pick.angle)];
  const full = useMemo(() => nextPhaseDate(today, 180), [today]);
  const fresh = useMemo(() => nextPhaseDate(today, 0), [today]);
  const events = useMemo(() => upcomingEvents(today, 4), [today]);
  const month = pick.date.getMonth();
  const visible = CONSTELLATIONS.filter((c) => c.months.includes(month)).slice(0, 5);
  const lead = (days[0].date.getDay() + 6) % 7;

  return (
    <div className="tonight">
      <section className="tonight-main panel">
        <h2>{sel === 0 ? 'Bu akşam' : formatDate(pick.date)} Ay böyle</h2>
        <div className="view-box">
          <MoonView angle={pick.angle} />
        </div>
        <div className="phase-name">
          <h3>{phase.nameTr}</h3>
          <span className="dim">Yüzde {formatNumber(illumination(pick.angle) * 100, 0)} aydınlık</span>
        </div>
        <p className="fact">{phase.whenTr}</p>
        <button
          className={`btn btn-big ${looked ? '' : 'btn-green'}`}
          onClick={() => {
            found('gece:bakti');
            play(looked ? 'click' : 'discover');
          }}
        >
          {looked ? '✅ Gökyüzüne baktın!' : '👀 Dışarı çıktım, Ay’a baktım!'}
        </button>
        <span className="note">Bulutluysa ya da Ay henüz doğmadıysa yarın yine dene.</span>
      </section>
      <section className="tonight-cal panel">
        <h2>Ay takvimi</h2>
        <div className="cal-grid">
          {WEEK.map((w) => (
            <span key={w} className="cal-head">
              {w}
            </span>
          ))}
          {Array.from({ length: lead }, (_, i) => (
            <span key={`b${i}`} />
          ))}
          {days.map((d, i) => (
            <button
              key={i}
              className={`cal-day ${sel === i ? 'on' : ''}`}
              onClick={() => {
                setSel(i);
                play('tick');
              }}
              aria-label={`${formatDate(d.date)}: ${PHASES[phaseOf(d.angle)].nameTr}`}
            >
              <span>{d.date.getDate()}</span>
              <MoonDisc angle={d.angle} size={34} />
            </button>
          ))}
        </div>
        <div className="cal-next">
          <span className="chip">🌕 Sıradaki dolunay: {formatDate(full, false)}</span>
          <span className="chip">🌑 Sıradaki yeni ay: {formatDate(fresh, false)}</span>
        </div>
      </section>
      <section className="tonight-events panel">
        <h2>Gökyüzü randevuları</h2>
        <ul>
          {events.map((e) => (
            <li key={e.titleTr}>
              <span className="ev-icon">{e.icon}</span>
              <div>
                <b>{e.titleTr}</b>
                <span className="dim small">{e.whenTr}</span>
                <span className="small">{e.textTr}</span>
              </div>
            </li>
          ))}
        </ul>
        <h3>Bu mevsim ara:</h3>
        <div className="tonight-cons">
          {visible.map((c) => (
            <button key={c.id} className="btn btn-sm" onClick={() => navigate(`/gokyuzu?t=${c.id}`)}>
              {c.icon} {c.nameTr.replace(/ \(.*/, '')}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
