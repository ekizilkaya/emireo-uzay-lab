import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { play } from '../../audio/sound';
import { SEASON_FINDS } from '../../data/finds';
import {
  EARTH_TILT,
  TURKEY_LAT,
  YEAR_DAYS,
  dayLength,
  dayOfYear,
  declination,
  monthOf,
  noonAltitude,
  seasonAngle,
  seasonOf,
  type SeasonId,
} from '../../domain/season';
import { formatHours, formatNumber } from '../../domain/text';
import { found, useStore } from '../../state/store';
import { makeCircle, makeGlow, makeStarfield, tex, useStage } from '../../three/stage';
import { Stage3D } from '../../ui/Stage3D';

const R = 8;
const RAD = Math.PI / 180;
const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const SEASONS: Record<SeasonId, { nameTr: string; icon: string }> = {
  ilkbahar: { nameTr: 'İlkbahar', icon: '🌷' },
  yaz: { nameTr: 'Yaz', icon: '🏖️' },
  sonbahar: { nameTr: 'Sonbahar', icon: '🍂' },
  kis: { nameTr: 'Kış', icon: '⛄' },
};
const MARKS = [
  { day: 78.5, text: '20 Mart' },
  { day: 171.5, text: '21 Haziran' },
  { day: 265, text: '23 Eylül' },
  { day: 354.5, text: '21 Aralık' },
];
/** 21 Haziran'da Dünya solda (eksenin üst ucu Güneş'e bakar), saat yönünün tersine ilerler */
const earthPos = (day: number) => {
  const a = seasonAngle(day) * RAD;
  return new THREE.Vector3(-Math.cos(a) * R, 0, Math.sin(a) * R);
};

export function SeasonTab() {
  const say = useStore((s) => s.say);
  const [day, setDay] = useState(() => dayOfYear(new Date()));
  const [tilt, setTilt] = useState(EARTH_TILT);
  const [playing, setPlaying] = useState(false);
  const live = useRef({ day, tilt });
  live.current = { day, tilt };
  const marks = useRef<(HTMLSpanElement | null)[]>([]);
  const travelled = useRef(0);

  const move = (next: number) => {
    const d = ((next % YEAR_DAYS) + YEAR_DAYS) % YEAR_DAYS;
    let diff = Math.abs(d - live.current.day);
    if (diff > YEAR_DAYS / 2) diff = YEAR_DAYS - diff;
    if (live.current.tilt === 0) {
      travelled.current += diff;
      if (travelled.current > 170) found('mevsim:egiksiz');
    }
    live.current.day = d;
    setDay(d);
  };
  const moveRef = useRef(move);
  moveRef.current = move;

  const stage = useStage((s) => {
    const { scene, camera, renderer, ndc, onTick, onResize } = s;
    scene.add(makeStarfield(900, 130), new THREE.AmbientLight('#8f9cff', 0.25), new THREE.PointLight('#fff6e4', 3.8, 0, 0));
    scene.add(
      new THREE.Mesh(new THREE.SphereGeometry(1.5, 48, 32), new THREE.MeshBasicMaterial({ map: tex('sun'), color: '#ffe9c4' })),
      makeGlow('#ffb54a', 7, 0.8),
      makeGlow('#ff8a1f', 13, 0.3),
      makeCircle(R, '#8f9cff', 0.5),
    );
    for (const m of MARKS) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffd43b' }));
      dot.position.copy(earthPos(m.day));
      scene.add(dot);
    }
    const root = new THREE.Group();
    const axis = new THREE.Group();
    const spin = new THREE.Group();
    spin.add(new THREE.Mesh(new THREE.SphereGeometry(1.35, 72, 48), new THREE.MeshLambertMaterial({ map: tex('earth') })));
    // Türkiye: 39° kuzey, 35° doğu
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), new THREE.MeshBasicMaterial({ color: '#ff3b3b' }));
    const lat = TURKEY_LAT * RAD;
    const lon = 35 * RAD;
    pin.position.set(Math.cos(lat) * Math.cos(lon), Math.sin(lat), -Math.cos(lat) * Math.sin(lon)).multiplyScalar(1.37);
    spin.add(pin);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 4.3, 12), new THREE.MeshBasicMaterial({ color: '#63e6be' }));
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.34, 16), new THREE.MeshBasicMaterial({ color: '#63e6be' }));
    tip.position.y = 2.25;
    const equator = makeCircle(1.37, '#ffffff', 0.35);
    axis.add(spin, rod, tip, equator);
    root.add(axis);
    scene.add(root);

    const v = new THREE.Vector3();
    onResize((w, h) => {
      const k = Math.max(1, 1.45 / (w / h));
      // Uzaktan ve dar açıyla bak: dik eksen ekranda da dik görünsün
      camera.fov = 14;
      camera.position.set(0, 38.7 * k, 57.3 * k);
      camera.lookAt(0, -0.4, 0.6);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      MARKS.forEach((m, i) => {
        const el = marks.current[i];
        if (!el) return;
        v.copy(earthPos(m.day)).setY(-1.75).project(camera);
        el.style.transform = `translate(-50%, 0) translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px)`;
      });
    });

    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const ray = new THREE.Raycaster();
    const hit = new THREE.Vector3();
    let drag = false;
    const set = (e: PointerEvent) => {
      ray.setFromCamera(ndc(e), camera);
      if (!ray.ray.intersectPlane(plane, hit)) return;
      moveRef.current((Math.atan2(hit.z, -hit.x) / (Math.PI * 2)) * YEAR_DAYS + 171.5);
    };
    const el = renderer.domElement;
    const down = (e: PointerEvent) => {
      ray.setFromCamera(ndc(e), camera);
      if (!ray.ray.intersectPlane(plane, hit) || Math.hypot(hit.x, hit.z) < R * 0.5) return;
      drag = true;
      el.setPointerCapture(e.pointerId);
      setPlaying(false);
      set(e);
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', (e) => drag && set(e));
    el.addEventListener('pointerup', () => (drag = false));
    el.addEventListener('pointercancel', () => (drag = false));

    onTick((dt) => {
      root.position.copy(earthPos(live.current.day));
      axis.rotation.z = -live.current.tilt * RAD;
      spin.rotation.y += dt * 0.5;
    });
  });

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      moveRef.current(live.current.day + dt * 20);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const north = seasonOf(day);
  const south = seasonOf(day, true);
  const seasonless = tilt < 3;
  useEffect(() => {
    if (tilt < 10) return;
    const t = setTimeout(() => found(`mevsim:${north}`), 400);
    return () => clearTimeout(t);
  }, [north, tilt]);
  useEffect(() => {
    if (tilt === 0) {
      travelled.current = 0;
      say('Eksen dimdik! Şimdi yılı dolaştır, bakalım gündüzler değişiyor mu?', { key: 'egik-0', mood: 'thinking' });
    } else if (tilt > 40) say('Bu kadar eğik olsaydı yazlar kavurucu, kışlar dondurucu olurdu!', { key: 'egik-45', mood: 'surprised' });
  }, [tilt, say]);

  const decl = declination(day, tilt);
  const { month, day: dom } = monthOf(day);

  return (
    <div className="season">
      <Stage3D stage={stage} className="season-stage panel">
        {MARKS.map((m, i) => (
          <span
            key={m.text}
            className="season-mark"
            ref={(el) => {
              marks.current[i] = el;
            }}
          >
            {m.text}
          </span>
        ))}
        <span className="stage-tag tag-left">📍 Kırmızı nokta: Türkiye</span>
        <span className="stage-tag tag-right">Dünya’yı tut ve sürükle</span>
      </Stage3D>
      <section className="season-side panel">
        <h2 className="season-date">
          {dom} {MONTHS[month]}
        </h2>
        <PlaceRow title="Türkiye" icon="📍" season={seasonless ? null : north} lat={TURKEY_LAT} decl={decl} />
        <PlaceRow title="Avustralya" icon="🦘" season={seasonless ? null : south} lat={-34} decl={decl} />
        <p className="fact">
          {seasonless
            ? 'Eksen dik: her gün 12 saat gündüz, her ay aynı hava. Mevsim diye bir şey kalmadı!'
            : decl > 11
              ? 'Türkiye’nin olduğu yarı Güneş’e doğru eğik: ışık dik geliyor, gündüz uzun. Avustralya’da ise tam tersi!'
              : decl < -11
                ? 'Türkiye’nin olduğu yarı Güneş’in tersine eğik: ışık yatık geliyor, gündüz kısa. Avustralyalılar ise plajda!'
                : 'Bugünlerde iki yarı da Güneş’ten eşit pay alıyor. Gece ile gündüz neredeyse eşit.'}
        </p>
        <p className="note">Şaşırtıcı bilgi: Dünya, Güneş’e en yakın noktasına ocak başında gelir. Demek ki mevsimi belirleyen uzaklık değil, eğiklik!</p>
      </section>
      <div className="season-bar panel">
        <button
          className={`btn ${playing ? 'active' : 'btn-primary'}`}
          onClick={() => {
            setPlaying((p) => !p);
            play('click');
          }}
        >
          {playing ? '⏸ Durdur' : '▶ Bir yılı oynat'}
        </button>
        <label className="eclipse-ctl">
          <span className="field-label">Yılın zamanı</span>
          <input
            className="range"
            type="range"
            min={0}
            max={YEAR_DAYS - 0.5}
            step={0.5}
            value={day}
            onChange={(e) => {
              setPlaying(false);
              move(Number(e.target.value));
            }}
          />
        </label>
        <label className="eclipse-ctl">
          <span className="field-label">
            Dünya’nın eğikliği <b>{formatNumber(tilt, 1)}°{tilt === EARTH_TILT ? ' (gerçek)' : ''}</b>
          </span>
          <input
            className="range"
            type="range"
            min={0}
            max={45}
            step={0.2}
            value={tilt}
            onChange={(e) => {
              const t = Number(e.target.value);
              setTilt(Math.abs(t - EARTH_TILT) < 0.7 ? EARTH_TILT : t < 1 ? 0 : t);
            }}
          />
        </label>
        <SeasonGot />
      </div>
    </div>
  );
}

function SeasonGot() {
  const finds = useStore((s) => s.save.finds);
  return (
    <div className="eclipse-got">
      {SEASON_FINDS.map((e) => (
        <span key={e.id} className={finds[e.id] ? '' : 'off'} title={finds[e.id] ? e.nameTr : 'Henüz bulmadın'}>
          {e.icon}
        </span>
      ))}
    </div>
  );
}

function PlaceRow({ title, icon, season, lat, decl }: { title: string; icon: string; season: SeasonId | null; lat: number; decl: number }) {
  const len = dayLength(lat, decl);
  const alt = Math.max(0, noonAltitude(lat, decl));
  const a = (alt * Math.PI) / 180;
  return (
    <div className="place">
      <div className="place-head">
        <h3>
          {icon} {title}
        </h3>
        <span className="place-season">{season ? `${SEASONS[season].icon} ${SEASONS[season].nameTr}` : '😐 Mevsim yok'}</span>
      </div>
      <div className="place-body">
        <svg viewBox="0 0 120 66" width="120" height="66" role="img" aria-label={`Öğle Güneşi ${Math.round(alt)} derece yüksekte`}>
          <path d="M8 60 A52 52 0 0 1 112 60" fill="none" stroke="#39448f" strokeWidth="2" strokeDasharray="3 4" />
          <path d="M2 60 H118" stroke="#63e6be" strokeWidth="3" strokeLinecap="round" />
          <path d={`M60 60 L${60 + Math.cos(a) * 50} ${60 - Math.sin(a) * 50}`} stroke="#ffd43b" strokeWidth="2" opacity="0.6" />
          <circle cx={60 + Math.cos(a) * 50} cy={60 - Math.sin(a) * 50} r="7" fill="#ffd43b" />
          <text x="60" y="56" textAnchor="middle" fontSize="13">🧍</text>
        </svg>
        <div className="place-bar">
          <span className="faint small">Öğle Güneşi: {formatNumber(alt, 0)}° yüksekte</span>
          <div className="daybar" aria-hidden>
            <i style={{ width: `${(len / 24) * 100}%` }} />
          </div>
          <span className="small">
            ☀️ <b>{formatHours(len)}</b> gündüz
          </span>
        </div>
      </div>
    </div>
  );
}
