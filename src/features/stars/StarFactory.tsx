import { useEffect, useMemo, useRef, useState } from 'react';
import { play } from '../../audio/sound';
import { FATES, getFind } from '../../data/finds';
import { MASS_MAX, MASS_MIN, fateOf, lifeStages, lifetimeText, starColor, surfaceTemp } from '../../domain/starlife';
import { formatNumber, formatTemp } from '../../domain/text';
import { found, useStore } from '../../state/store';
import { paintStar } from './starPaint';
import './stars.css';

const STAGE_SEC = 6;
const LOG_MIN = Math.log10(MASS_MIN);
const LOG_MAX = Math.log10(MASS_MAX);
const toMass = (v: number) => {
  const m = 10 ** v;
  return m < 0.1 ? Math.round(m * 1000) / 1000 : m < 1 ? Math.round(m * 100) / 100 : m < 10 ? Math.round(m * 10) / 10 : Math.round(m);
};
const PRESETS = [
  { m: 0.04, icon: '🪐', t: 'Azıcık' },
  { m: 0.2, icon: '🔴', t: 'Küçük' },
  { m: 1, icon: '☀️', t: 'Güneş' },
  { m: 12, icon: '🔵', t: 'Büyük' },
  { m: 40, icon: '💥', t: 'Dev' },
];

function massText(m: number): string {
  if (m === 1) return 'Tam Güneş kadar';
  return `Güneş’in ${formatNumber(m, m < 0.1 ? 2 : m < 10 ? 1 : 0)} katı`;
}

export default function StarFactory() {
  const finds = useStore((s) => s.save.finds);
  const say = useStore((s) => s.say);
  const [mass, setMass] = useState(1);
  /** -1: gaz ayarı; ≥0: hayatın kaçıncı evresi */
  const [step, setStep] = useState(-1);
  const [auto, setAuto] = useState(true);
  const stages = useMemo(() => lifeStages(mass), [mass]);
  const color = starColor(mass);
  const fate = fateOf(mass);
  const running = step >= 0;
  const last = running && step === stages.length - 1;

  const cv = useRef<HTMLCanvasElement>(null);
  const start = useRef(0);
  const live = useRef({ mass, color: color.color, visual: 'gaz' as Parameters<typeof paintStar>[3]['visual'] });
  live.current = { mass, color: color.color, visual: running ? stages[step].visual : 'gaz' };

  useEffect(() => {
    start.current = performance.now();
  }, [step]);

  useEffect(() => {
    const c = cv.current;
    const g = c?.getContext('2d');
    if (!c || !g) return;
    const fit = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = Math.max(1, Math.round(c.clientWidth * dpr));
      c.height = Math.max(1, Math.round(c.clientHeight * dpr));
    };
    const ro = new ResizeObserver(fit);
    ro.observe(c);
    fit();
    let raf = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      paintStar(g, c.width, c.height, { ...live.current, k: Math.min(1, Math.max(0, (now - start.current) / 1000 / STAGE_SEC)), t: now / 1000 });
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  // Evreler kendiliğinden ilerler
  useEffect(() => {
    if (!running || last || !auto) return;
    const t = setTimeout(() => setStep((s) => s + 1), STAGE_SEC * 1000);
    return () => clearTimeout(t);
  }, [step, running, last, auto]);

  useEffect(() => {
    if (!running) return;
    const v = stages[step].visual;
    if (v === 'supernova') {
      const t = setTimeout(() => play('boom'), 750);
      return () => clearTimeout(t);
    }
    play(v === 'ana-kol' ? 'launch' : 'whoosh');
  }, [step, running, stages]);

  useEffect(() => {
    if (!last) return;
    const t = setTimeout(() => {
      found(`kader:${fate}`);
      play('discover');
      const left = FATES.filter((f) => f.id !== `kader:${fate}` && !useStore.getState().save.finds[f.id]).length;
      say(left > 0 ? `${left} farklı son daha var. Gaz miktarını değiştir, bakalım ne olacak!` : 'Yıldızların bütün sonlarını gördün. Sen bir yıldız ustasısın!', {
        mood: 'happy',
      });
    }, 1400);
    return () => clearTimeout(t);
  }, [last, fate, say]);

  const reset = () => {
    setStep(-1);
    setAuto(true);
    play('click');
  };

  return (
    <div className="stars-page">
      <div className="stars-view panel">
        <canvas ref={cv} className="stars-canvas" aria-label={running ? stages[step].nameTr : 'Gaz bulutu'} role="img" />
        {running && (
          <div className="stars-caption" key={step}>
            <h2>{stages[step].nameTr}</h2>
            <p>{stages[step].textTr}</p>
          </div>
        )}
        {!running && (
          <div className="stars-caption">
            <h2>Gaz bulutu</h2>
            <p>Her yıldız böyle başlar. Ne kadar gaz koyacaksın?</p>
          </div>
        )}
      </div>

      <aside className="stars-side panel">
        <div data-tour="gaz" className={`stars-gas ${running ? 'locked' : ''}`}>
          <h2>Ne kadar gaz?</h2>
          <div className="stars-mass">{massText(mass)}</div>
          <input
            className="range"
            type="range"
            min={LOG_MIN}
            max={LOG_MAX}
            step={0.01}
            value={Math.log10(mass)}
            disabled={running}
            aria-label="Gaz miktarı"
            onChange={(e) => setMass(toMass(Number(e.target.value)))}
          />
          <div className="stars-presets">
            {PRESETS.map((p) => (
              <button key={p.m} className={`btn btn-sm ${mass === p.m ? 'active' : ''}`} disabled={running} onClick={() => (setMass(p.m), play('tick'))}>
                {p.icon} {p.t}
              </button>
            ))}
          </div>
        </div>
        <dl className="stars-facts">
          <div>
            <dt>🎨 Rengi</dt>
            <dd>
              <i style={{ background: color.color }} /> {color.nameTr}
            </dd>
          </div>
          <div>
            <dt>🌡️ Yüzeyi</dt>
            <dd>{formatTemp(Math.round(surfaceTemp(mass) / 100) * 100)}</dd>
          </div>
          <div>
            <dt>⏳ Ömrü</dt>
            <dd>{lifetimeText(mass)}</dd>
          </div>
          <div>
            <dt>🔮 Sonu</dt>
            <dd>{finds[`kader:${fate}`] ? getFind(`kader:${fate}`)?.nameTr : '?'}</dd>
          </div>
        </dl>
        <p className="note">Sıcak yıldız mavi, serin yıldız kırmızıdır. Musluktaki renklerin tam tersi!</p>
        <div data-tour="atesle">
          {!running ? (
            <button className="btn btn-primary btn-big stars-go" onClick={() => setStep(0)}>
              🔥 Ateşle!
            </button>
          ) : (
            <button className="btn btn-green btn-big stars-go" onClick={reset}>
              {last ? '✨ Yeni yıldız yap' : '↺ Baştan başla'}
            </button>
          )}
        </div>
      </aside>

      <div className="stars-line panel">
        {running ? (
          <>
            <ol>
              {stages.map((s, i) => (
                <li key={i}>
                  <button
                    className={`stars-step ${i === step ? 'on' : ''} ${i < step ? 'past' : ''}`}
                    disabled={i > step}
                    onClick={() => {
                      setStep(i);
                      setAuto(i === step && auto);
                    }}
                  >
                    {i <= step ? s.nameTr : '?'}
                  </button>
                </li>
              ))}
            </ol>
            {!last && (
              <>
                <button className="btn btn-sm" onClick={() => setAuto((a) => !a)}>
                  {auto ? '⏸ Beklet' : '▶ Sürdür'}
                </button>
                <button className="btn btn-sm" onClick={() => setStep((s) => s + 1)}>
                  İleri ➜
                </button>
              </>
            )}
          </>
        ) : (
          <div className="stars-fates">
            <b>Bir yıldızın beş farklı sonu olabilir:</b>
            {FATES.map((f) => (
              <span key={f.id} className={`chip ${finds[f.id] ? '' : 'off'}`} title={finds[f.id] ? f.textTr : 'Henüz görmedin'}>
                {f.icon} {finds[f.id] ? f.nameTr : '???'}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
