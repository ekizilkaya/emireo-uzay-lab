import { useCallback, useEffect, useRef, useState } from 'react';
import { engine, play } from '../../audio/sound';
import { getFind } from '../../data/finds';
import {
  CARGOS,
  STAGES,
  TARGET_SPEED,
  flight,
  getCargo,
  liftRatio,
  stageSpeeds,
  totalMass,
  type CargoId,
  type FlightOutcome,
  type FlightResult,
  type RocketDesign,
  type StageSize,
  type StagingLoss,
} from '../../domain/rocket';
import { formatNumber } from '../../domain/text';
import { found, useStore } from '../../state/store';
import { useCanvas } from '../../ui/useCanvas';
import { paintLabel } from '../gravity/gravityPaint';
import './rocket.css';
import { SIZE, boosterXs, paintMap, paintRocket, paintSky, paintStage, rocketHeight } from './rocketPaint';

type Mode = 'kur' | 'sayim' | 'ucus' | 'sec' | 'harita' | 'sonuc';
type Goal = Exclude<FlightOutcome, 'kalkamadi'>;

const BURN = 5;
const AUTO_SEP = 4;
const MAP_SEC = 5;
/** Ayırma düğmesi, depoda bu kadar yakıt kalınca açılır */
const SEP_READY = 0.12;
const SIZES: StageSize[] = ['kucuk', 'orta', 'buyuk'];

const CARGO_LINE: Record<CargoId, string> = {
  uydu: 'Uydun işe başladı: bip bip, bip bip!',
  pizza: 'Pizza yalnızca dokuz dakikada uzaya vardı. Hâlâ sıcak!',
  arac: 'Keşif aracı farlarını yaktı, göreve hazır.',
  kapsul: 'Astronotlar camdan el sallıyor!',
  fil: 'Fil havada süzülüyor, hortumuyla kamerayı tuttu!',
};

interface Drop {
  kind: StageSize | 'yan';
  no: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
}

const newFlight = () => ({
  stage: 0,
  t: 0,
  /** Yakıt bittiğinden beri geçen süre */
  empty: 0,
  v: 0,
  before: 0,
  losses: [] as StagingLoss[],
  drops: [] as Drop[],
  smoke: [] as { x: number; y: number; r: number; a: number; vx: number; vy: number }[],
  km: 0,
  stuck: false,
  mapT: 0,
  count: 3,
  rise: 0,
});

export default function RocketPad() {
  const say = useStore((s) => s.say);
  const [design, setDesign] = useState<RocketDesign>({ stages: ['buyuk'], boosters: 0, cargo: 'uydu' });
  const [mode, setMode] = useState<Mode>('kur');
  const [hud, setHud] = useState({ stage: 0, fuel: 1, ready: false, kmh: 0, km: 0, count: 3 });
  const [res, setRes] = useState<FlightResult | null>(null);
  const [goal, setGoal] = useState<Goal>('yorunge');
  const [praise, setPraise] = useState('');
  const f = useRef(newFlight());
  const modeRef = useRef<Mode>('kur');
  modeRef.current = mode;
  const stopEngine = useRef<(() => void) | null>(null);
  const hush = () => {
    stopEngine.current?.();
    stopEngine.current = null;
  };
  useEffect(() => hush, []);

  const ratio = liftRatio(design);
  const speeds = stageSpeeds(design);
  const speed = ratio < 1.02 ? 0 : speeds.reduce((a, b) => a + b, 0);
  const mass = totalMass(design);
  const building = mode === 'kur';

  const launch = () => {
    f.current = newFlight();
    f.current.stuck = ratio < 1.02;
    setRes(null);
    setPraise('');
    setHud({ stage: 0, fuel: 1, ready: false, kmh: 0, km: 0, count: 3 });
    setMode('sayim');
    play('tick');
  };

  const conclude = (r: FlightResult) => {
    setRes(r);
    hush();
    if (r.outcome === 'kalkamadi') {
      found('roket:kalkamadi');
      play('nope');
      setMode('sonuc');
    } else if (r.outcome === 'ay' || r.outcome === 'mars') {
      play('discover');
      setMode('sec');
    } else travel(r.outcome);
  };
  const travel = (g: Goal) => {
    setGoal(g);
    f.current.mapT = 0;
    setMode('harita');
    play('whoosh');
  };
  const arrive = () => {
    found(`roket:${goal}`);
    if (goal !== 'uzay' && design.cargo === 'fil') found('roket:fil');
    play(goal === 'uzay' ? 'land' : 'discover');
    setMode('sonuc');
  };

  const separate = useCallback(() => {
    const s = f.current;
    if (modeRef.current !== 'ucus' || s.stuck) return;
    const fuel = Math.max(0, 1 - s.t / BURN);
    if (fuel > SEP_READY || s.stage >= design.stages.length - 1) return;
    s.losses.push({ wasted: fuel, delay: s.empty });
    setPraise(fuel > 0.04 ? 'Biraz erken, ama oldu!' : s.empty < 0.7 ? 'Tam zamanında! 👏' : s.empty < 2.5 ? 'Ayrıldı!' : 'Biraz geç kaldık.');
    const id = design.stages[s.stage];
    s.drops.push({ kind: id, no: s.stage + 1, x: 0, y: 0, vx: -18, vy: 60, rot: 0, vr: -0.7 });
    if (s.stage === 0) boosterXs(design).forEach((x) => s.drops.push({ kind: 'yan', no: 0, x, y: 0, vx: Math.sign(x) * 70, vy: 40, rot: 0, vr: Math.sign(x) * 1.2 }));
    s.rise = SIZE[id].h + 14;
    s.before = s.v;
    s.stage++;
    s.t = 0;
    s.empty = 0;
    play('pop');
    hush();
    stopEngine.current = engine();
  }, [design]);

  useEffect(() => {
    const kd = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || modeRef.current !== 'ucus') return;
      e.preventDefault();
      if (!e.repeat) separate();
    };
    window.addEventListener('keydown', kd);
    return () => window.removeEventListener('keydown', kd);
  }, [separate]);

  const cv = useCanvas((g, w, h, dt, t) => {
    const s = f.current;
    const m = modeRef.current;
    const tall = rocketHeight(design);
    const scale = Math.min(1.15, (h - 150) / tall);

    if (m === 'harita' || (m === 'sonuc' && res && res.outcome !== 'kalkamadi')) {
      s.mapT += dt;
      const k = Math.min(1, s.mapT / MAP_SEC);
      const loop = goal === 'yorunge' ? s.mapT / MAP_SEC : k;
      paintMap(g, w, h, goal, getCargo(design.cargo).icon, loop, t, res?.maxKm ?? null);
      if (m === 'harita' && k >= 1) arrive();
      return;
    }

    if (m === 'sayim') {
      const before = Math.ceil(s.count);
      s.count -= dt * 1.25;
      const now = Math.ceil(s.count);
      if (now !== before) {
        if (now > 0) play('tick');
        setHud((x) => ({ ...x, count: now }));
      }
      if (s.count <= 0) {
        setMode('ucus');
        play('launch');
        stopEngine.current = engine();
      }
    }
    let flame = 0;
    if (m === 'ucus' && s.stuck) {
      s.t += dt;
      flame = 0.7;
      if (s.t > 3) conclude(flight(design));
    } else if (m === 'ucus') {
      const last = s.stage === design.stages.length - 1;
      const was = s.t;
      s.t += dt;
      const u = Math.min(1, s.t / BURN);
      flame = u < 1 ? 1 : 0;
      s.v = s.before + speeds[s.stage] * u ** 1.15;
      if (was < BURN && s.t >= BURN) hush();
      if (u >= 1) {
        s.empty = s.t - BURN;
        if (last && s.empty > 1) {
          conclude(flight(design, s.losses));
          return;
        }
        if (!last && s.empty > AUTO_SEP) separate();
      }
      const target = 200 * (s.v / TARGET_SPEED.yorunge) ** 1.25;
      s.km += (target - s.km) * Math.min(1, dt * 4);
      const fuel = Math.max(0, 1 - s.t / BURN);
      setHud({
        stage: s.stage,
        fuel,
        ready: !last && fuel <= SEP_READY,
        kmh: Math.round((s.v * 2.99) / 100) * 100,
        km: Math.round(s.km),
        count: 0,
      });
    }

    const flying = m === 'ucus' || m === 'sec';
    paintSky(g, w, h, flying && !s.stuck ? s.km : 0);
    // Duman
    if (flame > 0 && s.km < 3) {
      for (let i = 0; i < 3; i++) {
        const d = Math.random() < 0.5 ? -1 : 1;
        s.smoke.push({ x: w / 2 + d * 20, y: h - 74, r: 12, a: 0.8, vx: d * (60 + Math.random() * 190), vy: -10 - Math.random() * 30 });
      }
    }
    s.smoke = s.smoke.filter((p) => p.a > 0.02);
    for (const p of s.smoke) {
      p.x += p.vx * dt;
      p.y += p.vy * dt + (s.stuck ? 0 : s.km * 4 * dt * 60 * 0.4);
      p.vx *= 1 - dt * 1.4;
      p.r += dt * 42;
      p.a -= dt * 0.42;
      g.fillStyle = `rgba(236,238,248,${Math.max(0, p.a) * 0.7})`;
      g.beginPath();
      g.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      g.fill();
    }
    const lift = flying && !s.stuck ? Math.min(1, s.km / 1.2) : 0;
    const shake = flame > 0 && s.km < 12 ? 1.6 : 0;
    s.rise *= Math.max(0, 1 - dt * 2.5);
    const baseY = h - 76 - lift * Math.max(20, (h - rocketHeight(design, s.stage) * scale) / 2 - 90);
    const tilt = flying && !s.stuck ? Math.min(0.5, (s.km / 200) * 0.62) : 0;
    g.save();
    g.translate(w / 2 + (Math.random() - 0.5) * shake, baseY + (Math.random() - 0.5) * shake);
    g.rotate(tilt);
    g.scale(scale, scale);
    for (const d of s.drops) {
      d.vy += 260 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.rot += d.vr * dt;
      if (d.y > 1400) continue;
      g.save();
      g.translate(d.x, d.y + (d.kind === 'yan' ? 0 : 10));
      g.rotate(d.rot);
      if (d.kind === 'yan') {
        g.fillStyle = '#ffe3d1';
        g.beginPath();
        g.roundRect(-12, -112, 24, 104, 10);
        g.fill();
      } else paintStage(g, d.kind, d.no);
      g.restore();
    }
    g.translate(0, -s.rise);
    paintRocket(g, design, m === 'kur' || m === 'sayim' ? 0 : s.stage, flame, t);
    g.restore();
    if (m === 'sayim') paintLabel(g, String(Math.max(1, Math.ceil(s.count))), w / 2, h * 0.36, '#ffd43b', 130);
  });

  const setStage = (i: number, id: StageSize) => {
    setDesign({ ...design, stages: design.stages.map((x, k) => (k === i ? id : x)) });
    play('connect');
  };
  const addStage = () => {
    setDesign({ ...design, stages: [...design.stages, design.stages.length === 1 ? 'orta' : 'kucuk'] });
    play('connect');
    say('Kademe ne işe yarar? Boşalan depoyu atınca roket hafifler ve daha çok hızlanır.', { key: 'kademe', mood: 'thinking' });
  };
  const dropStage = (i: number) => {
    setDesign({ ...design, stages: design.stages.filter((_, k) => k !== i) });
    play('remove');
  };

  const advice = res && adviceFor(res, goal, design);
  const title = res ? (res.outcome === 'kalkamadi' ? getFind('roket:kalkamadi') : getFind(`roket:${goal}`)) : undefined;

  return (
    <div className="rocket-page">
      <aside className={`rocket-parts panel ${building ? '' : 'locked'}`} data-tour="parcalar">
        <h2>Roketini kur</h2>
        <div className="rocket-slot">
          <h3>Yük</h3>
          <div className="rocket-cargos">
            {CARGOS.map((c) => (
              <button
                key={c.id}
                className={`btn btn-sm ${design.cargo === c.id ? 'active' : ''}`}
                title={`${c.nameTr}: ${formatNumber(c.mass)} ton`}
                aria-label={c.nameTr}
                disabled={!building}
                onClick={() => {
                  setDesign({ ...design, cargo: c.id });
                  play('tick');
                }}
              >
                {c.icon}
              </button>
            ))}
          </div>
          <span className="note">
            {getCargo(design.cargo).nameTr}: {formatNumber(getCargo(design.cargo).mass)} ton
          </span>
        </div>
        {design.stages.length < 3 && (
          <button className="btn rocket-add" disabled={!building} onClick={addStage}>
            ＋ Üste kademe ekle
          </button>
        )}
        {design.stages
          .map((id, i) => ({ id, i }))
          .reverse()
          .map(({ id, i }) => (
            <div key={i} className="rocket-slot">
              <h3>
                {i + 1}. kademe {i === 0 && <small>(önce bu çalışır)</small>}
                {design.stages.length > 1 && (
                  <button className="rocket-x" disabled={!building} aria-label={`${i + 1}. kademeyi çıkar`} onClick={() => dropStage(i)}>
                    ✕
                  </button>
                )}
              </h3>
              <div className="rocket-sizes">
                {SIZES.map((z) => (
                  <button key={z} className={`btn btn-sm ${id === z ? 'active' : ''}`} disabled={!building} onClick={() => setStage(i, z)}>
                    {STAGES[z].nameTr}
                  </button>
                ))}
              </div>
            </div>
          ))}
        <div className="rocket-slot">
          <h3>Yan roketler</h3>
          <div className="rocket-sizes">
            {([0, 2, 4] as const).map((b) => (
              <button
                key={b}
                className={`btn btn-sm ${design.boosters === b ? 'active' : ''}`}
                disabled={!building}
                onClick={() => {
                  setDesign({ ...design, boosters: b });
                  play('connect');
                }}
              >
                {b === 0 ? 'Yok' : `${b} tane`}
              </button>
            ))}
          </div>
        </div>
      </aside>

      <div className="rocket-view panel">
        <canvas ref={cv} className="fill-canvas" role="img" aria-label="Roket rampası" />
        {mode === 'ucus' && (
          <>
            <div className="rocket-hud">
              <span className="chip">📏 {formatNumber(hud.km, 0)} km</span>
              <span className="chip">💨 {formatNumber(hud.kmh, 0)} km/sa</span>
              <div className="rocket-fuel">
                <span>⛽ {hud.stage + 1}. kademe</span>
                <div>
                  <i style={{ width: `${hud.fuel * 100}%` }} className={hud.fuel < 0.2 ? 'low' : ''} />
                </div>
              </div>
            </div>
            {praise && (
              <span className="rocket-praise" key={hud.stage}>
                {praise}
              </span>
            )}
            {hud.stage < design.stages.length - 1 && !f.current.stuck && (
              <button className={`btn btn-big rocket-sep ${hud.ready ? 'btn-primary ready' : ''}`} disabled={!hud.ready} onClick={separate}>
                {hud.ready ? '✂️ Ayır! (Boşluk)' : 'Yakıt bitince ayır'}
              </button>
            )}
          </>
        )}
        {mode === 'sec' && res && (
          <div className="rocket-card panel pop-in">
            <h2>Harika bir roket!</h2>
            <p>{res.outcome === 'mars' ? 'Bu roketin gücü Mars’a bile yetiyor. Nereye gidelim?' : 'Bu roketin gücü Ay’a yetiyor. Nereye gidelim?'}</p>
            <div className="rocket-goals">
              <button className="btn btn-big" onClick={() => travel('yorunge')}>
                🛰️ Yörünge
              </button>
              <button className="btn btn-big" onClick={() => travel('ay')}>
                🌕 Ay
              </button>
              {res.outcome === 'mars' && (
                <button className="btn btn-big" onClick={() => travel('mars')}>
                  🔴 Mars
                </button>
              )}
            </div>
          </div>
        )}
        {mode === 'sonuc' && title && (
          <div className="rocket-card low panel pop-in">
            <h2>
              {title.icon} {title.nameTr}
            </h2>
            <p>{title.textTr}</p>
            {advice && <p className="fact">{advice}</p>}
            <div className="rocket-goals">
              <button className="btn btn-primary" onClick={() => setMode('kur')}>
                🔧 Roketi değiştir
              </button>
              <button className="btn" onClick={launch}>
                🚀 Bir daha uçur
              </button>
            </div>
          </div>
        )}
      </div>

      <aside className="rocket-stats panel">
        <h2>Uçuş masası</h2>
        <div className="rocket-stat">
          <span className="field-label">
            ⚖️ Ağırlık <b>{formatNumber(mass, 0)} ton</b>
          </span>
          <span className="note">Yaklaşık {formatNumber(Math.max(1, mass / 5), 0)} fil. Çoğu yakıt!</span>
        </div>
        <div className="rocket-stat">
          <span className="field-label">
            🔥 Kalkış gücü <b className={ratio < 1.02 ? 'bad' : ''}>{ratio < 1.02 ? 'Yetmiyor' : ratio < 1.25 ? 'Zar zor' : 'Yeterli'}</b>
          </span>
          <div className="gauge">
            <i style={{ width: `${Math.min(100, (ratio / 2.6) * 100)}%` }} className={ratio < 1.02 ? 'bad' : ''} />
            <em style={{ left: `${(1.02 / 2.6) * 100}%` }} />
          </div>
          <span className="note">Çizgiyi geçmezse roket yerinden kalkmaz.</span>
        </div>
        <div className="rocket-stat">
          <span className="field-label">💨 Ulaşacağı hız</span>
          <div className="gauge tall">
            <i style={{ width: `${Math.min(100, (speed / 15500) * 100)}%` }} />
            <em style={{ left: `${(TARGET_SPEED.yorunge / 15500) * 100}%` }}>
              <span>🛰️</span>
            </em>
            <em style={{ left: `${(TARGET_SPEED.ay / 15500) * 100}%` }}>
              <span>🌕</span>
            </em>
            <em style={{ left: `${(TARGET_SPEED.mars / 15500) * 100}%` }}>
              <span className="down">🔴</span>
            </em>
          </div>
        </div>
        <RocketFinds />
        <button className="btn btn-primary btn-big rocket-go" data-tour="firlat" disabled={!building} onClick={launch}>
          🚀 Fırlat!
        </button>
      </aside>
    </div>
  );
}

function adviceFor(r: FlightResult, goal: Goal, d: RocketDesign): string {
  if (r.outcome === 'kalkamadi') return 'En alta daha büyük bir kademe koy, yan roket ekle ya da üst kademeleri küçült.';
  if (goal === 'uzay') return d.stages.length < 2 ? 'Üste bir kademe daha ekle: boş depoyu atınca roket hızlanır!' : 'Hız biraz yetmedi. Alttaki kademeyi büyüt ya da yükü hafiflet.';
  return CARGO_LINE[d.cargo];
}

function RocketFinds() {
  const finds = useStore((s) => s.save.finds);
  const ids = ['kalkamadi', 'uzay', 'yorunge', 'ay', 'mars', 'fil'];
  return (
    <div className="rocket-finds">
      {ids.map((id) => {
        const x = getFind(`roket:${id}`)!;
        const on = !!finds[x.id];
        return (
          <span key={id} className={on ? '' : 'off'} title={on ? x.nameTr : 'Henüz olmadı'}>
            {x.icon}
          </span>
        );
      })}
    </div>
  );
}
