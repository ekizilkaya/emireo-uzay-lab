import { useCallback, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Logo } from '../../app/Logo';
import { ScaledRoot } from '../../app/ScaledRoot';
import { ballUrl } from '../../assets';
import { play } from '../../audio/sound';
import { LIMITS } from '../../data/config';
import { norm360 } from '../../domain/moon';
import { seeded } from '../../domain/random';
import { tr } from '../../i18n/tr';
import { emit, found, useStore } from '../../state/store';
import { MoonDisc } from '../../ui/MoonDisc';
import { Nova } from '../mascot/Nova';
import './onboarding.css';

type Step = 'hello' | 'zoom' | 'moon' | 'free';

const PLANET_ROW: [string, number, number, number][] = [
  ['merkur', 46, 9, 20],
  ['venus', 66, 13, 130],
  ['dunya', 88, 14, 250],
  ['mars', 108, 11, 330],
  ['jupiter', 138, 30, 70],
  ['saturn', 166, 40, 195],
  ['uranus', 184, 17, 300],
  ['neptun', 197, 16, 10],
];

/** Sarmal gökada: iki kollu logaritmik sarmal üzerinde noktalar */
function galaxyDots() {
  const rnd = seeded(7);
  const dots: { x: number; y: number; r: number; c: string; o: number }[] = [];
  for (let i = 0; i < 1100; i++) {
    const t = rnd() ** 0.75 * 2.1 * Math.PI;
    const arm = i % 2;
    const r = 20 * Math.exp(0.34 * t);
    const a = t + arm * Math.PI + (rnd() + rnd() - 1) * 0.42;
    const spread = (rnd() - 0.5) * r * 0.12;
    dots.push({
      x: 200 + Math.cos(a) * (r + spread),
      y: 200 + Math.sin(a) * (r + spread),
      r: 0.6 + rnd() ** 3 * 2,
      c: ['#ffffff', '#b9c8ff', '#ffd9a8', '#ff9ecb'][Math.floor(rnd() * 4)],
      o: 0.35 + rnd() * 0.65,
    });
  }
  return dots;
}

/** Ev → Dünya → Güneş Sistemi → Samanyolu uzaklaşma sahneleri */
function ZoomScene({ level }: { level: number }) {
  const dots = useMemo(galaxyDots, []);
  const cls = (i: number) => `zoom-layer ${level === i ? 'on' : level > i ? 'past' : ''}`;
  return (
    <div className="zoom-scene">
      <svg viewBox="0 0 400 400" className={cls(0)} aria-hidden>
        <circle cx="200" cy="200" r="190" fill="#141a52" />
        <clipPath id="onb-house">
          <circle cx="200" cy="200" r="190" />
        </clipPath>
        <g clipPath="url(#onb-house)">
          {[40, 90, 150, 230, 290, 340].map((x, i) => (
            <circle key={x} cx={x} cy={50 + ((i * 37) % 90)} r="2.5" fill="#fff" />
          ))}
          <circle cx="310" cy="95" r="26" fill="#fff3bf" />
          <path d="M-10 320 Q200 250 410 320 V410 H-10 Z" fill="#2f9e6e" />
          <path d="M110 190 L200 115 L290 190 Z" fill="#e8590c" />
          <rect x="130" y="188" width="140" height="110" fill="#ffe8cc" />
          <rect x="182" y="232" width="38" height="66" rx="4" fill="#a3541a" />
          <rect x="146" y="206" width="30" height="28" rx="3" fill="#ffd43b" stroke="#a3541a" strokeWidth="4" />
          <rect x="226" y="206" width="30" height="28" rx="3" fill="#ffd43b" stroke="#a3541a" strokeWidth="4" />
        </g>
      </svg>
      <div className={cls(1)}>
        <img src={ballUrl('dunya')} alt="" className="zoom-earth" />
        <i className="zoom-pin" />
      </div>
      <svg viewBox="0 0 400 400" className={cls(2)} aria-hidden>
        <defs>
          <radialGradient id="onb-sun">
            <stop offset="0" stopColor="#fff3bf" />
            <stop offset="0.5" stopColor="#ffd43b" />
            <stop offset="1" stopColor="#ff922b" />
          </radialGradient>
        </defs>
        <circle cx="200" cy="200" r="26" fill="url(#onb-sun)" />
        {PLANET_ROW.map(([id, r, size, deg]) => {
          const a = (deg * Math.PI) / 180;
          return (
            <g key={id}>
              <circle cx="200" cy="200" r={r} fill="none" stroke="#5b68c9" strokeWidth="1" opacity="0.6" />
              <image href={ballUrl(id)} x={200 + Math.cos(a) * r - size / 2} y={200 + Math.sin(a) * r - size / 2} width={size} height={size} />
              {id === 'dunya' && (
                <circle cx={200 + Math.cos(a) * r} cy={200 + Math.sin(a) * r} r="13" fill="none" stroke="#ff6b6b" strokeWidth="3" className="zoom-ring" />
              )}
            </g>
          );
        })}
      </svg>
      <svg viewBox="0 0 400 400" className={cls(3)} aria-hidden>
        <defs>
          <radialGradient id="onb-core">
            <stop offset="0" stopColor="#fff6dc" />
            <stop offset="0.3" stopColor="#ffd9a0" stopOpacity="0.75" />
            <stop offset="1" stopColor="#6f5bd6" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g className="zoom-galaxy">
          <circle cx="200" cy="200" r="180" fill="url(#onb-core)" opacity="0.55" />
          {dots.map((d, i) => (
            <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={d.c} opacity={d.o} />
          ))}
          <circle cx="200" cy="200" r="26" fill="url(#onb-core)" />
          <circle cx="108" cy="262" r="11" fill="none" stroke="#ff6b6b" strokeWidth="3" className="zoom-ring" />
          <circle cx="108" cy="262" r="2.6" fill="#fff3bf" />
        </g>
      </svg>
    </div>
  );
}

const ORBIT = 165;
const CX = 340;
const CY = 235;

/** İlk görev: Ay'ı Dünya'nın çevresinde sürükle (yukarıdan bakış, Güneş solda) */
function MoonDrag({ angle, onChange, done }: { angle: number; onChange: (a: number) => void; done: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  const drag = useRef(false);
  const a = (angle * Math.PI) / 180;
  const x = CX - Math.cos(a) * ORBIT;
  const y = CY + Math.sin(a) * ORBIT;

  const move = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * 600 - CX;
    const py = ((e.clientY - r.top) / r.height) * 470 - CY;
    onChange(norm360((Math.atan2(py, -px) * 180) / Math.PI));
  };

  return (
    <svg
      ref={ref}
      viewBox="0 0 600 470"
      className="onb-orbit"
      onPointerDown={(e) => {
        drag.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        move(e);
      }}
      onPointerMove={(e) => drag.current && move(e)}
      onPointerUp={() => (drag.current = false)}
      onPointerCancel={() => (drag.current = false)}
    >
      <defs>
        <radialGradient id="onb-sun2">
          <stop offset="0" stopColor="#fff9db" />
          <stop offset="0.6" stopColor="#ffd43b" />
          <stop offset="1" stopColor="#ff922b" />
        </radialGradient>
      </defs>
      <circle cx="-30" cy={CY} r="130" fill="#ffb54a" opacity="0.18" />
      <circle cx="-30" cy={CY} r="95" fill="url(#onb-sun2)" />
      {[-110, -55, 0, 55, 110].map((d) => (
        <g key={d} className="onb-ray">
          <path d={`M85 ${CY + d} H142`} stroke="#ffd43b" strokeWidth="4" strokeLinecap="round" />
          <path d={`M142 ${CY + d - 7} L154 ${CY + d} L142 ${CY + d + 7}`} fill="none" stroke="#ffd43b" strokeWidth="4" strokeLinejoin="round" />
        </g>
      ))}
      <circle cx={CX} cy={CY} r={ORBIT} fill="none" stroke="#8f9cff" strokeWidth="2.5" strokeDasharray="6 8" opacity="0.7" />
      <image href={ballUrl('dunya')} x={CX - 48} y={CY - 48} width="96" height="96" />
      <path d={`M${CX} ${CY - 48} A48 48 0 0 1 ${CX} ${CY + 48} Z`} fill="#050719" opacity="0.6" />
      <g transform={`translate(${x} ${y})`} className="onb-moon" tabIndex={0} role="slider" aria-label="Ay" aria-valuenow={Math.round(angle)} aria-valuemin={0} aria-valuemax={360}
        onKeyDown={(e) => {
          const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 6 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -6 : 0;
          if (d) {
            e.preventDefault();
            onChange(norm360(angle + d));
          }
        }}
      >
        {!done && <circle r="38" fill="none" stroke="#ffd43b" strokeWidth="3" className="onb-moon-ring" />}
        <circle r="26" fill="#e9e9ef" />
        <circle cx="-8" cy="-7" r="5" fill="#c3c4d2" />
        <circle cx="-13" cy="8" r="4" fill="#c3c4d2" />
        <circle cx="8" cy="5" r="6" fill="#c3c4d2" />
        <path d="M0 -26 A26 26 0 0 1 0 26 Z" fill="#0b0e2c" opacity="0.88" />
      </g>
    </svg>
  );
}

export function Onboarding() {
  const [step, setStep] = useState<Step>('hello');
  const savedName = useStore((s) => s.save.profile.name);
  const updateSave = useStore((s) => s.updateSave);
  const setQuestPanel = useStore((s) => s.setQuestPanel);
  const navigate = useNavigate();
  const [name, setName] = useState(savedName || 'Emir');
  const [zoom, setZoom] = useState(0);
  const [angle, setAngle] = useState(38);
  const [full, setFull] = useState(false);
  const who = name.trim() || 'Emir';
  const address = tr.onboarding.address(who);

  const saveName = () => updateSave((s) => ({ ...s, profile: { ...s.profile, name: who } }));

  const skip = () => {
    saveName();
    emit({ type: 'tutorial:skipped' });
    navigate('/sistem');
  };

  const zoomOut = useCallback(() => {
    setZoom((z) => Math.min(3, z + 1));
    play('whoosh');
  }, []);

  const turn = useCallback(
    (a: number) => {
      setAngle(a);
      if (!full && Math.abs(a - 180) < 9) {
        setFull(true);
        found('evre:dolunay');
        play('discover');
      }
    },
    [full],
  );

  const finish = () => {
    emit({ type: 'tutorial:done' });
    navigate('/sistem');
    // Görev Panosu, Güneş Sistemi'nin ipucu turu bittiğinde açılır (bkz. Tour)
    if (useStore.getState().save.toursSeen.includes('sistem')) setTimeout(() => setQuestPanel(true), 2600);
  };

  return (
    <ScaledRoot>
      <div className="onboarding">
        <button className="btn btn-ghost onb-skip" onClick={skip}>
          {tr.common.skip} ⏭
        </button>

        {step === 'hello' && (
          <div className="onb-center pop-in">
            <div className="onb-hero">
              <Logo className="onb-poster" title={tr.logoAlt} />
              <div className="onb-hero-nova">
                <Nova mood="happy" size={110} />
              </div>
            </div>
            <h1 className="onb-title">{tr.appName}</h1>
            <p className="onb-bubble">{tr.onboarding.hello}</p>
            <form
              className="onb-form"
              onSubmit={(e) => {
                e.preventDefault();
                saveName();
                play('click');
                setStep('zoom');
              }}
            >
              <label className="onb-name">
                <span>{tr.onboarding.askName}</span>
                <input value={name} maxLength={LIMITS.nameMaxLength} onChange={(e) => setName(e.target.value)} autoFocus />
              </label>
              <button className="btn btn-primary btn-big" type="submit">
                {tr.onboarding.start} 🚀
              </button>
            </form>
          </div>
        )}

        {step === 'zoom' && (
          <div className="onb-split">
            <ZoomScene level={zoom} />
            <div className="onb-side">
              <Nova mood={zoom === 3 ? 'surprised' : 'neutral'} size={90} />
              <p className="onb-bubble" key={zoom}>
                {address[zoom].text}
              </p>
              {zoom < 3 ? (
                <button className="btn btn-primary btn-big" onClick={zoomOut} autoFocus>
                  🔭 {tr.onboarding.zoomOut}
                </button>
              ) : (
                <button className="btn btn-green btn-big" onClick={() => setStep('moon')} autoFocus>
                  {tr.common.next} ➜
                </button>
              )}
              <ol className="onb-address">
                {address.map((a, i) => (
                  <li key={a.title} className={i <= zoom ? 'on' : ''}>
                    {a.icon} {a.title}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}

        {step === 'moon' && (
          <div className="onb-split">
            <div className="onb-stage">
              <MoonDrag angle={angle} onChange={turn} done={full} />
            </div>
            <div className="onb-side">
              <div className="onb-view">
                <MoonDisc angle={angle} size={170} title="Ay’ın Dünya’dan görünüşü" />
                <span className="dim">Dünya’dan bakınca</span>
              </div>
              <div className="onb-talk">
                <Nova mood={full ? 'happy' : 'thinking'} size={76} />
                <p className="onb-bubble" key={String(full)}>
                  {full ? tr.onboarding.moonDone : tr.onboarding.moonIntro}
                </p>
              </div>
              {full ? (
                <button className="btn btn-green btn-big pop-in" onClick={() => setStep('free')} autoFocus>
                  {tr.common.next} ➜
                </button>
              ) : (
                <p className="onb-hint">💡 {tr.onboarding.moonHint}</p>
              )}
            </div>
          </div>
        )}

        {step === 'free' && (
          <div className="onb-center pop-in">
            <Nova mood="happy" size={160} />
            <p className="onb-bubble big">{tr.onboarding.free(who)}</p>
            <button className="btn btn-primary btn-big" onClick={finish} autoFocus>
              🚀 {tr.onboarding.go}
            </button>
          </div>
        )}
      </div>
    </ScaledRoot>
  );
}
