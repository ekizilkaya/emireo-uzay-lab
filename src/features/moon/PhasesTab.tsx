import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ballUrl } from '../../assets';
import { play } from '../../audio/sound';
import { PHASES } from '../../data/finds';
import { PHASE_ORDER, SYNODIC_DAYS, angleToDay, dayToAngle, illumination, norm360, phaseAngle, phaseOf, type PhaseId } from '../../domain/moon';
import { formatNumber } from '../../domain/text';
import { best, found, useStore } from '../../state/store';
import { makeCircle, makeGlow, makeStarfield, tex, useStage } from '../../three/stage';
import { MoonDisc } from '../../ui/MoonDisc';
import { Stage3D } from '../../ui/Stage3D';
import { MoonView } from './MoonView';

const R = 6;
const RAD = Math.PI / 180;

/**
 * Yukarıdan (kuzeyden) bakış: Güneş solda. 0° yeni ay = Ay, Güneş ile Dünya'nın arasında;
 * Ay saat yönünün tersine döner.
 */
const moonPos = (angle: number) => new THREE.Vector3(-Math.cos(angle * RAD) * R, 0, Math.sin(angle * RAD) * R);

export function PhasesTab({ startHunt }: { startHunt: boolean }) {
  const finds = useStore((s) => s.save.finds);
  const say = useStore((s) => s.say);
  const [angle, setAngle] = useState(52);
  const [playing, setPlaying] = useState(false);
  const [scale, setScale] = useState(false);
  const [hunt, setHunt] = useState<PhaseId | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [streak, setStreak] = useState(0);
  const angleRef = useRef(angle);
  angleRef.current = angle;
  const dragging = useRef(false);

  const stage = useStage((s) => {
    const { scene, camera, renderer, onTick, onResize, ndc } = s;
    scene.add(makeStarfield(900, 120));
    scene.add(new THREE.AmbientLight('#8f9cff', 0.28));
    const light = new THREE.DirectionalLight('#fff6e4', 4.2);
    light.position.set(-20, 0, 0);
    scene.add(light);
    const sun = new THREE.Group();
    sun.add(
      new THREE.Mesh(new THREE.SphereGeometry(3.4, 48, 32), new THREE.MeshBasicMaterial({ map: tex('sun'), color: '#ffe9c4' })),
      makeGlow('#ffb54a', 15, 0.8),
      makeGlow('#ff8a1f', 27, 0.35),
    );
    scene.add(sun);
    const ball = new THREE.SphereGeometry(1, 64, 40);
    const earth = new THREE.Group();
    const earthMesh = new THREE.Mesh(ball, new THREE.MeshLambertMaterial({ map: tex('earth') }));
    const clouds = new THREE.Mesh(
      ball,
      new THREE.MeshLambertMaterial({ alphaMap: tex('clouds'), transparent: true, opacity: 0.8, depthWrite: false }),
    );
    clouds.scale.setScalar(1.015);
    earth.add(earthMesh, clouds);
    earth.scale.setScalar(1.6);
    const tilt = new THREE.Group();
    tilt.rotation.z = -23.4 * RAD;
    tilt.add(earth);
    scene.add(tilt);
    const moon = new THREE.Mesh(ball, new THREE.MeshLambertMaterial({ map: tex('moon') }));
    moon.scale.setScalar(0.62);
    const halo = makeGlow('#aab6ff', 2.9, 0.35);
    moon.add(halo);
    halo.scale.setScalar(4.4);
    scene.add(moon);
    scene.add(makeCircle(R, '#8f9cff', 0.5));
    // Dünya'dan Ay'a bakış çizgisi
    const sightGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const sight = new THREE.Line(
      sightGeo,
      new THREE.LineDashedMaterial({ color: '#63e6be', dashSize: 0.22, gapSize: 0.16, transparent: true, opacity: 0.8 }),
    );
    scene.add(sight);
    // Güneş ışınları
    for (let i = -2; i <= 2; i++) {
      const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-11.5, 0, i * 2.4), new THREE.Vector3(-8.2, 0, i * 2.4)]);
      scene.add(new THREE.Line(g, new THREE.LineBasicMaterial({ color: '#ffd43b', transparent: true, opacity: 0.45 })));
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.5, 12), new THREE.MeshBasicMaterial({ color: '#ffd43b', transparent: true, opacity: 0.6 }));
      tip.rotation.z = -Math.PI / 2;
      tip.position.set(-8, 0, i * 2.4);
      scene.add(tip);
    }
    onResize((w, h) => {
      // Sahne enine de boyuna da sığsın
      const k = Math.max(1, 1.45 / (w / h));
      camera.position.set(-1.6, 14.5 * k, 12.5 * k);
      camera.lookAt(-1.6, 0, 0.3);
      sun.position.set(-1.6 - Math.min(12.6, 8.4 * (w / h) * 0.98), 0, 0);
    });

    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const ray = new THREE.Raycaster();
    const hit = new THREE.Vector3();
    const toAngle = (e: PointerEvent) => {
      ray.setFromCamera(ndc(e), camera);
      if (!ray.ray.intersectPlane(plane, hit)) return;
      const a = norm360(Math.atan2(hit.z, -hit.x) / RAD);
      angleRef.current = a;
      setAngle(a);
    };
    const el = renderer.domElement;
    const down = (e: PointerEvent) => {
      ray.setFromCamera(ndc(e), camera);
      if (!ray.ray.intersectPlane(plane, hit)) return;
      const d = Math.hypot(hit.x, hit.z);
      if (d < R * 0.55 || d > R * 1.5) return;
      dragging.current = true;
      el.setPointerCapture(e.pointerId);
      setPlaying(false);
      toAngle(e);
    };
    const move = (e: PointerEvent) => {
      if (dragging.current) toAngle(e);
    };
    const up = () => (dragging.current = false);
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);

    onTick((dt, t) => {
      const p = moonPos(angleRef.current);
      moon.position.copy(p);
      moon.rotation.y = angleRef.current * RAD;
      halo.material.opacity = dragging.current ? 0.7 : 0.28 + 0.12 * Math.sin(t * 2.4);
      earthMesh.rotation.y += dt * 0.25;
      clouds.rotation.y += dt * 0.27;
      const dir = p.clone().normalize();
      const pos = sightGeo.attributes.position as THREE.BufferAttribute;
      pos.setXYZ(0, dir.x * 1.7, 0, dir.z * 1.7);
      pos.setXYZ(1, dir.x * (R - 0.75), 0, dir.z * (R - 0.75));
      pos.needsUpdate = true;
      sight.computeLineDistances();
    });
  });

  // Oynat: bir ay ≈ 15 saniye
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      angleRef.current = norm360(angleRef.current + dt * 24);
      setAngle(angleRef.current);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const phase = phaseOf(angle);
  useEffect(() => {
    if (hunt) return;
    const t = setTimeout(() => {
      found(`evre:${phase}`);
      if (phase === 'yeni-ay') say('Ay kaybolmadı! Aydınlık yüzü Güneş’e, karanlık yüzü bize dönük.', { key: 'yeni-ay', mood: 'surprised' });
      if (phase === 'dolunay') say('Dünya ortada: Ay’ın aydınlık yüzünün tamamını görüyoruz.', { key: 'dolunay', mood: 'happy' });
      if (phase === 'ilk-dordun') say('Yarım ay! Sağ yarısı aydınlıksa Ay doluyor demektir: D harfi gibi.', { key: 'dordun', mood: 'happy' });
    }, 350);
    return () => clearTimeout(t);
  }, [phase, hunt, say]);

  const flyTo = useCallback((target: number) => {
    setPlaying(false);
    const from = angleRef.current;
    let d = norm360(target - from);
    if (d > 180) d -= 360;
    const t0 = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / 700);
      angleRef.current = norm360(from + d * k * (2 - k));
      setAngle(angleRef.current);
      if (k < 1 && !dragging.current) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    play('whoosh');
  }, []);

  // ---- Evre Avı ----
  const nextHunt = useCallback((prev: PhaseId | null) => {
    const pool = PHASE_ORDER.filter((p) => p !== prev && p !== phaseOf(angleRef.current));
    setHunt(pool[Math.floor(Math.random() * pool.length)]);
    setRevealed(false);
    setPlaying(false);
  }, []);
  useEffect(() => {
    if (startHunt) nextHunt(null);
  }, [startHunt, nextHunt]);

  const huntDiff = hunt ? Math.abs(((angle - phaseAngle(hunt) + 540) % 360) - 180) : 0;
  const huntOk = hunt !== null && huntDiff <= 19;
  const check = () => {
    setRevealed(true);
    if (huntOk) {
      const n = streak + 1;
      setStreak(n);
      best('evre-avi', n);
      if (n >= 5) found('avci:evre');
      play('discover');
    } else {
      setStreak(0);
      play('nope');
    }
  };

  const day = angleToDay(angle);
  const info = PHASES[phase];
  const showView = !hunt || revealed;

  return (
    <div className="phases">
      <Stage3D stage={stage} className="phases-stage panel" data-tour="ay-sahne">
        <span className="stage-tag tag-left">☀️ Güneş ışığı bu yönden geliyor</span>
        <span className="stage-tag tag-right">Uzaydan bakış: Ay’ı tut ve sürükle</span>
        {scale && <TrueScale onClose={() => setScale(false)} />}
        <button className="btn btn-sm scale-btn" onClick={() => setScale((v) => !v)}>
          📏 Gerçekte ne kadar uzak?
        </button>
      </Stage3D>

      <section className="phases-side panel" data-tour="ay-gorunus">
        {hunt ? (
          <div className="hunt">
            <div className="hunt-head">
              <h2>🎯 Evre Avı</h2>
              <span className="chip">Seri: {streak}</span>
            </div>
            <p>Ay’ı öyle bir yere koy ki Dünya’dan bakınca <b>böyle</b> görünsün:</p>
            <div className="hunt-target">
              <MoonDisc angle={phaseAngle(hunt)} size={150} title="Hedef görünüş" />
            </div>
          </div>
        ) : (
          <h2 className="view-title">Dünya’dan bakınca</h2>
        )}
        <div className={`view-box ${hunt ? 'small' : ''}`}>
          {showView ? <MoonView angle={angle} /> : <div className="view-hidden">Kontrol edince görünecek 🤫</div>}
        </div>
        {hunt ? (
          <div className="hunt-foot">
            {!revealed && (
              <button className="btn btn-primary" onClick={check}>
                Kontrol et
              </button>
            )}
            {revealed && (
              <p className="hunt-msg">
                {huntOk
                  ? `İşte bu! ${PHASES[hunt].nameTr}.`
                  : `Bak ne çıktı: ${info.nameTr}. Aydınlık tarafa dikkat et, biraz daha çevir.`}
              </p>
            )}
            {revealed && huntOk && (
              <button className="btn btn-green" onClick={() => nextHunt(hunt)}>
                Sıradaki ➜
              </button>
            )}
            {revealed && !huntOk && (
              <button className="btn" onClick={() => setRevealed(false)}>
                Tekrar dene
              </button>
            )}
            <button className="btn btn-ghost" onClick={() => setHunt(null)}>
              Avı bitir
            </button>
          </div>
        ) : (
          <>
            <div className="phase-name">
              <h3>{info.nameTr}</h3>
              <span className="dim">{info.altTr}</span>
            </div>
            <div className="phase-nums">
              <span className="chip">📅 {formatNumber(day, 1)}. gün</span>
              <span className="chip">💡 Yüzde {formatNumber(illumination(angle) * 100, 0)} aydınlık</span>
            </div>
            <p className="fact">{info.whenTr}</p>
            <button className="btn" onClick={() => nextHunt(null)}>
              🎯 Evre Avı oyna
            </button>
          </>
        )}
      </section>

      <div className="phases-bar panel">
        <button className={`btn ${playing ? 'active' : 'btn-primary'}`} onClick={() => setPlaying((p) => !p)} disabled={!!hunt}>
          {playing ? '⏸ Durdur' : '▶ Bir ayı oynat'}
        </button>
        <input
          className="range phases-range"
          type="range"
          min={0}
          max={SYNODIC_DAYS}
          step={0.1}
          value={day}
          aria-label="Ay’ın günü"
          onChange={(e) => {
            setPlaying(false);
            setAngle(dayToAngle(Number(e.target.value)));
          }}
        />
        <div className="phase-row">
          {PHASE_ORDER.map((p) => {
            const got = !!finds[`evre:${p}`];
            return (
              <button
                key={p}
                className={`phase-btn ${phase === p && !hunt ? 'on' : ''} ${got ? 'got' : ''}`}
                title={got ? PHASES[p].nameTr : 'Henüz bulmadın'}
                aria-label={PHASES[p].nameTr}
                disabled={!!hunt}
                onClick={() => flyTo(phaseAngle(p))}
              >
                <MoonDisc angle={phaseAngle(p)} size={38} dim={!got} />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function TrueScale({ onClose }: { onClose: () => void }) {
  return (
    <button className="true-scale" onClick={onClose}>
      <span className="ts-row">
        <img src={ballUrl('dunya')} alt="Dünya" className="ts-earth" />
        {Array.from({ length: 30 }, (_, i) => (
          <img key={i} src={ballUrl('dunya')} alt="" className="ts-ghost" style={{ animationDelay: `${i * 45}ms` }} />
        ))}
        <img src={ballUrl('ay')} alt="Ay" className="ts-moon" />
      </span>
      <span className="ts-text">Gerçek ölçek bu! Dünya ile Ay’ın arasına 30 Dünya sığar. Üstteki çizim ekrana sığsın diye yakınlaştırılmış.</span>
    </button>
  );
}
