import { useCallback, useEffect, useRef, useState } from 'react';
import { play } from '../../audio/sound';
import type { World } from '../../data/worlds';
import { EARTH_G, jump, scaleReading, type JumpResult } from '../../domain/gravity';
import { formatDuration, formatHeight, formatNumber, inPlace } from '../../domain/text';
import { found, useStore } from '../../state/store';
import { useCanvas } from '../../ui/useCanvas';
import { GROUND_PX, paintAstronaut, paintLabel, paintRefs, paintWorld } from './gravityPaint';

const BASE_PX = 112;
const TALL = 1.45;
/** Uzun uçuşlar bu süreye sığdırılır (sn) */
const MAX_PLAY = 7;
const STEPS = [0.1, 0.5, 1, 2, 5, 10, 20, 50, 100, 500, 1000, 5000, 10000, 50000];

const THINGS = [
  { id: 'cocuk', icon: '🧒', nameTr: '35 kiloluk bir çocuk', kg: 35 },
  { id: 'kedi', icon: '🐈', nameTr: '4 kiloluk bir kedi', kg: 4 },
  { id: 'fil', icon: '🐘', nameTr: '5.000 kiloluk bir fil', kg: 5000 },
];

function like(m: number): string {
  if (m < 0.04) return 'Ayakların yere yapıştı sanki!';
  if (m < 0.2) return 'Bir su bardağı boyu.';
  if (m < 0.45) return 'Bir kedi boyu.';
  if (m < 1.2) return 'Bir masanın üstüne zıplayabilirsin!';
  if (m < 2.6) return 'Neredeyse bir kapı boyu!';
  if (m < 7) return 'Bir zürafaya göz kırpabilirsin!';
  if (m < 14) return 'Bir evin çatısına konabilirsin!';
  if (m < 100) return 'Sekiz katlı bir apartmanın çatısına konabilirsin!';
  return 'Dağlardan yükseğe çıktın. İnmen saatler sürer!';
}

type Phase = 'yerde' | 'guc' | 'havada' | 'kacti';

export function JumpTab({ world }: { world: World }) {
  const say = useStore((s) => s.say);
  const [phase, setPhase] = useState<Phase>('yerde');
  const [result, setResult] = useState<(JumpResult & { full: boolean }) | null>(null);
  const [thing, setThing] = useState(0);
  const sim = useRef({ power: 0, t0: 0, res: null as JumpResult | null, dur: 1, px: BASE_PX, best: 0, squash: 0 });
  const ph = useRef<Phase>('yerde');
  const setP = (p: Phase) => {
    ph.current = p;
    setPhase(p);
  };

  const finish = () => {
    const s = sim.current;
    const r = s.res!;
    found(`dunya:${world.id}:zipla`);
    if (r.escapes) {
      found('deney:kacis');
      play('discover');
      say('Geri düşmüyorsun! Mekikle gelip seni topladım, merak etme.', { mood: 'surprised' });
    } else {
      s.best = Math.max(s.best, r.height);
      s.squash = 1;
      play('land');
    }
    setResult({ ...r, full: s.power >= 0.97 });
    setP('yerde');
  };

  const press = useCallback(() => {
    if (ph.current !== 'yerde') return;
    sim.current.power = 0;
    sim.current.t0 = performance.now();
    setP('guc');
  }, []);
  const release = useCallback(() => {
    if (ph.current !== 'guc') return;
    const s = sim.current;
    s.power = Math.max(0.35, Math.min(1, (performance.now() - s.t0) / 800));
    s.res = jump(world.gravity, world.escapeSpeed, s.power);
    s.dur = s.res.escapes ? 4.5 : Math.min(MAX_PLAY, s.res.airTime);
    s.t0 = performance.now();
    setResult(null);
    setP(s.res.escapes ? 'kacti' : 'havada');
    play('jump');
  }, [world]);

  useEffect(() => {
    const isKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      return e.code === 'Space' && !(el.closest?.('input, textarea, button') && !el.closest('.jump-btn'));
    };
    const kd = (e: KeyboardEvent) => {
      if (!isKey(e)) return;
      e.preventDefault();
      if (!e.repeat) press();
    };
    const ku = (e: KeyboardEvent) => {
      if (!isKey(e)) return;
      e.preventDefault();
      release();
    };
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);
    window.addEventListener('pointerup', release);
    return () => {
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
      window.removeEventListener('pointerup', release);
    };
  }, [press, release]);

  const cv = useCanvas((g, w, h, dt, t) => {
    const s = sim.current;
    const now = performance.now();
    const gy = h - GROUND_PX;
    let y = 0;
    let speed = 1;
    if (ph.current === 'guc') s.power = Math.min(1, (now - s.t0) / 800);
    else if (ph.current === 'havada' && s.res) {
      const u = (now - s.t0) / 1000 / s.dur;
      speed = s.res.airTime / s.dur;
      if (u >= 1) finish();
      else y = s.res.height * (1 - (2 * u - 1) ** 2);
    } else if (ph.current === 'kacti') {
      const u = (now - s.t0) / 1000;
      y = 2.4 * u * 1.4 ** (u * 5);
      if (u > s.dur) finish();
    }
    const want = Math.min(BASE_PX, (gy - 70) / (y + TALL + 0.1));
    s.px += (want - s.px) * Math.min(1, dt * (want < s.px ? 14 : 3.5));
    s.squash = Math.max(0, s.squash - dt * 4);
    const px = s.px;
    const cx = w / 2;
    paintWorld(g, w, h, world, t);
    paintRefs(g, cx, gy, px, w);

    // Cetvel
    const top = gy / px;
    const step = STEPS.find((v) => top / v <= 9) ?? 100000;
    g.strokeStyle = 'rgba(255,255,255,.55)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(16, gy);
    g.lineTo(16, 10);
    for (let m = step; m < top; m += step) {
      g.moveTo(16, gy - m * px);
      g.lineTo(28, gy - m * px);
    }
    g.stroke();
    for (let m = step; m < top; m += step) paintLabel(g, formatHeight(m), 34, gy - m * px + 5, '#fff', 14, 'left');

    if (s.best > 0 && ph.current !== 'kacti') {
      const by = gy - s.best * px;
      g.setLineDash([8, 8]);
      g.strokeStyle = '#63e6be';
      g.beginPath();
      g.moveTo(cx - 90, by);
      g.lineTo(cx + 90, by);
      g.stroke();
      g.setLineDash([]);
      paintLabel(g, `Rekor ${formatHeight(s.best)}`, cx + 98, by + 6, '#63e6be', 16, 'left');
    }
    const size = Math.max(26, TALL * px);
    g.fillStyle = 'rgba(0,0,0,.3)';
    g.beginPath();
    g.ellipse(cx, gy + 4, size * 0.22, size * 0.05, 0, 0, Math.PI * 2);
    g.fill();
    paintAstronaut(g, cx, gy - y * px, size, { crouch: ph.current === 'guc' ? 0.3 + 0.7 * s.power : s.squash, air: y > 0, t });
    if (y > 0) paintLabel(g, ph.current === 'kacti' ? 'Gidiyorum!' : formatHeight(y), cx, gy - y * px - size - 12);
    if (speed > 1.15 && y > 0) paintLabel(g, `⏩ ${formatNumber(speed, speed < 10 ? 1 : 0)} kat hızlı gösterim`, cx, 34, '#fff', 18);
    if (ph.current === 'guc') {
      g.fillStyle = 'rgba(5,6,26,.75)';
      g.beginPath();
      g.roundRect(cx - 92, gy + 40, 184, 20, 10);
      g.fill();
      g.fillStyle = s.power >= 1 ? '#ffd43b' : '#63e6be';
      g.beginPath();
      g.roundRect(cx - 89, gy + 43, Math.max(1, 178 * s.power), 14, 7);
      g.fill();
    }
  });

  const reading = scaleReading(THINGS[thing].kg, world.gravity);
  const ratio = world.gravity / EARTH_G;

  return (
    <>
      <div className="grav-view panel">
        <canvas ref={cv} className="fill-canvas" role="img" aria-label={`${inPlace(world.nameTr)} zıplama alanı`} />
        {world.ground.style === 'bulut' && <span className="grav-note">{inPlace(world.nameTr)} katı zemin yok! Özel bir platformun üstündesin.</span>}
        {world.ground.style === 'ates' && <span className="grav-note">Gerçekte buraya inilemez! Nova’nın hayalî süper giysisini giydin.</span>}
      </div>
      <aside className="grav-side panel">
        <h2>{world.nameTr}</h2>
        <p className="dim">
          Çekimi Dünya’nınkinin{' '}
          <b>{world.gravity < 0.01 ? 'binde birinden de az' : `${formatNumber(ratio, ratio < 0.1 ? 2 : ratio < 10 ? 1 : 0)} katı`}</b>
        </p>
        <button
          className="btn btn-primary btn-big jump-btn"
          data-tour="zipla"
          disabled={phase === 'havada' || phase === 'kacti'}
          onPointerDown={press}
          onKeyDown={(e) => e.key === 'Enter' && !e.repeat && press()}
          onKeyUp={(e) => e.key === 'Enter' && release()}
        >
          🦘 {phase === 'guc' ? 'Şimdi bırak!' : 'Basılı tut'}
        </button>
        <span className="note center">Boşluk tuşu da olur.</span>
        <div className="grav-result" aria-live="polite">
          {!result && <span className="dim">Dünya’da tam güçle 30 cm zıplarsın. Burada kaç olur dersin?</span>}
          {result?.escapes && (
            <>
              <b className="big">Geri dönüş yok!</b>
              <span>{world.nameTr} o kadar küçük ki çekimi seni tutamaz: bir zıplayışta uzaya kaçarsın.</span>
            </>
          )}
          {result && !result.escapes && (
            <>
              <b className="big">{formatHeight(result.height)}</b>
              <span>{like(result.height)}</span>
              <span className="dim">{result.airTime < 0.1 ? 'Göz kırpmandan bile kısa sürdü.' : `Havada kalma: ${formatDuration(result.airTime)}`}</span>
              {!result.full && <span className="note">Daha uzun basılı tutarsan daha yükseğe çıkarsın.</span>}
            </>
          )}
        </div>
        <div className="grav-scale">
          <h3>⚖️ Tartı</h3>
          <div className="grav-things">
            {THINGS.map((x, i) => (
              <button
                key={x.id}
                className={`btn btn-sm ${thing === i ? 'active' : ''}`}
                title={x.nameTr}
                aria-label={x.nameTr}
                onClick={() => {
                  setThing(i);
                  play('tick');
                }}
              >
                {x.icon}
              </button>
            ))}
          </div>
          <p>
            Dünya’da {THINGS[thing].nameTr}, {inPlace(world.nameTr)} tartıda:
          </p>
          <b className="grav-kg">
            {reading < 1 ? `${formatNumber(reading * 1000, reading < 0.01 ? 1 : 0)} gram` : `${formatNumber(reading, reading < 100 ? 1 : 0)} kilo`}
          </b>
        </div>
      </aside>
    </>
  );
}
