import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ballUrl } from '../../assets';
import { play } from '../../audio/sound';
import { ECLIPSES } from '../../data/finds';
import { SUN_R, UMBRA_R, eclipseState, type EclipseKind, type EclipseState } from '../../domain/eclipse';
import { formatNumber } from '../../domain/text';
import { found, useStore } from '../../state/store';
import { makeGlow, makeStarfield, tex, useStage } from '../../three/stage';
import { Stage3D } from '../../ui/Stage3D';

/** Sahnede 1 derece kaç birim */
const K = 2.4;
const HOURS = 3;

export function EclipseTab() {
  const finds = useStore((s) => s.save.finds);
  const [kind, setKind] = useState<EclipseKind>('gunes');
  const [height, setHeight] = useState(1.9);
  const [far, setFar] = useState(false);
  const [hour, setHour] = useState(-2.2);
  const [playing, setPlaying] = useState(false);
  const st = eclipseState({ kind, hour, height, far });
  const live = useRef({ kind, height, far, hour, st });
  live.current = { kind, height, far, hour, st };

  const stage = useStage((s) => {
    const { scene, camera, renderer, onTick, onResize } = s;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    scene.add(makeStarfield(900, 130), new THREE.AmbientLight('#8f9cff', 0.22));
    const light = new THREE.DirectionalLight('#fff6e4', 4);
    light.position.set(-30, 0, 0);
    light.castShadow = true;
    light.shadow.mapSize.set(2048, 2048);
    Object.assign(light.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 70 });
    light.shadow.radius = 3;
    light.shadow.normalBias = 0.06;
    light.shadow.bias = -0.002;
    scene.add(light);
    const sun = new THREE.Group();
    sun.add(
      new THREE.Mesh(new THREE.SphereGeometry(3.2, 48, 32), new THREE.MeshBasicMaterial({ map: tex('sun'), color: '#ffe9c4' })),
      makeGlow('#ffb54a', 14, 0.8),
      makeGlow('#ff8a1f', 25, 0.35),
    );
    scene.add(sun);
    const ball = new THREE.SphereGeometry(1, 72, 48);
    const earth = new THREE.Mesh(ball, new THREE.MeshLambertMaterial({ map: tex('earth') }));
    earth.scale.setScalar(UMBRA_R * K);
    earth.rotation.y = 2.4;
    earth.position.x = 6;
    const moonMat = new THREE.MeshLambertMaterial({ map: tex('moon'), emissiveMap: tex('moon'), emissive: new THREE.Color('#ff5a2a'), emissiveIntensity: 0 });
    const moon = new THREE.Mesh(ball, moonMat);
    earth.castShadow = earth.receiveShadow = moon.castShadow = moon.receiveShadow = true;
    scene.add(earth, moon);
    // Gölge konisi (karanlık uzayda görünsün diye hafif mavi çizilir)
    const coneMat = new THREE.MeshBasicMaterial({ color: '#6b7cff', transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false });
    const geo = (r0: number, r1: number) => {
      const g = new THREE.CylinderGeometry(r1, r0, 1, 48, 1, true);
      g.translate(0, 0.5, 0);
      g.rotateZ(-Math.PI / 2);
      return g;
    };
    const moonCone = new THREE.Mesh(geo(1, 0.35), coneMat);
    const earthCone = new THREE.Mesh(geo(1, 0.8), coneMat);
    scene.add(moonCone, earthCone);
    onResize((w, h) => {
      const k = Math.max(1, 1.5 / (w / h));
      camera.position.set(0, 5 * k, 18.5 * k);
      camera.lookAt(0, 0, 0);
      sun.position.set(-Math.min(13.4, 8.6 * (w / h)), 0, 0);
    });
    onTick((dt) => {
      const { kind: kd, st: e, height: ht } = live.current;
      const solar = kd === 'gunes';
      const ex = solar ? 6 : -3.2;
      earth.position.x += (ex - earth.position.x) * Math.min(1, dt * 6);
      const x = solar ? -1.6 : 6.2;
      const z = (solar ? 1 : -1) * e.dx * K;
      moon.position.set(x, ht * K, z);
      const r = e.moonR * K;
      moon.scale.setScalar(r);
      moon.rotation.y = solar ? 0 : Math.PI;
      earth.rotation.y += dt * 0.05;
      moonCone.visible = solar;
      earthCone.visible = !solar;
      moonCone.position.copy(moon.position);
      moonCone.scale.set(9, r, r);
      earthCone.position.copy(earth.position);
      earthCone.scale.set(13, UMBRA_R * K, UMBRA_R * K);
      moonMat.emissiveIntensity = solar ? 0 : Math.max(0, e.coverage - 0.55) * 0.75;
    });
  });

  // Ay'ı geçir: ortada yavaşlar
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    let h = -2.2;
    let crossed = false;
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const { kind: kd, height: ht, far: f } = live.current;
      const speed = 0.12 + 0.75 * Math.min(1, Math.abs(h) / 0.9);
      const before = h;
      h += dt * speed;
      if (before < 0 && h >= 0) h = 0.0001;
      setHour(h);
      if (!crossed && h >= 0) {
        crossed = true;
        const r = eclipseState({ kind: kd, hour: 0, height: ht, far: f }).result;
        if (r && r !== 'yari-golge') {
          found(`tutulma:${r}`);
          play('discover');
        }
      }
      if (h >= 2.2) setPlaying(false);
      else raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  // Kaydırıcıyla elle bulunan tutulma
  useEffect(() => {
    if (playing || !st.result || st.result === 'yari-golge') return;
    const r = st.result;
    const t = setTimeout(() => found(`tutulma:${r}`), 600);
    return () => clearTimeout(t);
  }, [st.result, playing]);

  const info = ECLIPSES.find((e) => e.id === `tutulma:${st.result}`);
  const miss =
    Math.abs(hour) > 1.3
      ? kind === 'gunes'
        ? 'Yeni ay zamanı. Ay, Güneş’e doğru yaklaşıyor…'
        : 'Dolunay zamanı. Ay, Dünya’nın gölgesine doğru gidiyor…'
      : Math.abs(height) > 0.9
        ? `Iska! Ay biraz ${height > 0 ? 'yukarıdan' : 'aşağıdan'} geçti. Yörüngesi eğik olduğu için çoğu ay böyle olur.`
        : 'Neredeyse! Birazdan hizalanacaklar.';

  return (
    <div className="eclipse">
      <Stage3D stage={stage} className="eclipse-stage panel">
        <span className="stage-tag tag-left">{kind === 'gunes' ? 'Güneş → Ay → Dünya' : 'Güneş → Dünya → Ay'}</span>
        <span className="stage-tag tag-right">Uzaydan bakış (ölçeksiz)</span>
      </Stage3D>
      <section className="eclipse-side panel">
        <div className="seg" role="group" aria-label="Tutulma türü">
          {(['gunes', 'ay'] as const).map((k) => (
            <button
              key={k}
              className={`btn btn-sm ${kind === k ? 'active' : ''}`}
              onClick={() => {
                setKind(k);
                setPlaying(false);
                setHour(-2.2);
                play('click');
              }}
            >
              {k === 'gunes' ? '☀️ Güneş Tutulması' : '🌕 Ay Tutulması'}
            </button>
          ))}
        </div>
        <SkyCanvas st={st} kind={kind} />
        <div className="eclipse-result" aria-live="polite">
          <h3>{info ? info.nameTr : st.result === 'yari-golge' ? 'Yarı gölge' : 'Tutulma yok'}</h3>
          <p>
            {info
              ? info.textTr
              : st.result === 'yari-golge'
                ? 'Ay yalnızca soluk yarı gölgeden geçiyor. Gözle neredeyse fark edilmez.'
                : miss}
          </p>
        </div>
        <p className="note warn-note">
          {kind === 'gunes'
            ? '⚠️ Gerçek Güneş’e asla çıplak gözle, dürbünle ya da güneş gözlüğüyle bakma! Özel tutulma gözlüğü gerekir.'
            : '👍 Ay tutulmasını çıplak gözle izlemek tamamen güvenlidir.'}
        </p>
        <p className="fact">
          {kind === 'gunes'
            ? 'Neden her ay olmuyor? Ay’ın yörüngesi 5 derece eğik: çoğu zaman Güneş’in biraz üstünden ya da altından geçer.'
            : 'Dünya’nın gölgesi dolunay gecelerinin çoğunda Ay’ı ıskalar. Yılda birkaç kez ise tam üstüne düşer.'}
        </p>
        <p className="eclipse-tr">
          <b>📍 Türkiye’den:</b>{' '}
          {kind === 'gunes'
            ? 'Son tam tutulma 29 Mart 2006’daydı. 2 Ağustos 2027’de büyük bir parçalı tutulma göreceğiz!'
            : 'Ay tutulması, o sırada gecesi olan her yerden görünür. Gözlüğe gerek yok!'}
        </p>
      </section>
      <div className="eclipse-bar panel">
        <button
          className="btn btn-primary"
          onClick={() => {
            setPlaying((p) => !p);
            play('whoosh');
          }}
        >
          {playing ? '⏸ Durdur' : '▶ Ay’ı geçir'}
        </button>
        <label className="eclipse-ctl">
          <span className="field-label">
            Ay ne kadar yukarıdan geçsin? <b>{Math.abs(height) < 0.03 ? 'tam ortadan' : `${formatNumber(Math.abs(height), 1)}° ${height > 0 ? 'yukarı' : 'aşağı'}`}</b>
          </span>
          <input className="range" type="range" min={-2.5} max={2.5} step={0.05} value={height} onChange={(e) => setHeight(Number(e.target.value))} />
        </label>
        <label className="eclipse-ctl">
          <span className="field-label">
            Saat <b>{Math.abs(hour) < 0.05 ? 'tam hizada' : `${hour < 0 ? '−' : '+'}${formatNumber(Math.abs(hour), 1)} sa`}</b>
          </span>
          <input
            className="range"
            type="range"
            min={-HOURS}
            max={HOURS}
            step={0.02}
            value={hour}
            onChange={(e) => {
              setPlaying(false);
              const h = Number(e.target.value);
              setHour(Math.abs(h) < 0.07 ? 0 : h);
            }}
          />
        </label>
        {kind === 'gunes' && (
          <button className={`btn ${far ? 'active' : ''}`} onClick={() => setFar((f) => !f)} aria-pressed={far}>
            {far ? '🔭 Ay uzakta' : '🔍 Ay yakında'}
          </button>
        )}
        <div className="eclipse-got">
          {ECLIPSES.map((e) => (
            <span key={e.id} className={finds[e.id] ? '' : 'off'} title={finds[e.id] ? e.nameTr : 'Henüz görmedin'}>
              {e.icon}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

const moonImg = typeof Image !== 'undefined' ? new Image() : null;
if (moonImg) moonImg.src = ballUrl('ayyuzu');

/** Gökyüzünde görünen: gerçek açısal boylarla */
function SkyCanvas({ st, kind }: { st: EclipseState; kind: EclipseKind }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [, ready] = useState(0);
  useEffect(() => {
    if (moonImg && !moonImg.complete) moonImg.onload = () => ready((n) => n + 1);
  }, []);
  useEffect(() => {
    const cv = ref.current;
    const g = cv?.getContext('2d');
    if (!cv || !g) return;
    const W = cv.width;
    const H = cv.height;
    const cx = W / 2;
    const cy = H / 2;
    const circle = (x: number, y: number, r: number) => {
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
    };
    if (kind === 'gunes') {
      const px = (H * 0.27) / SUN_R;
      const dark = st.result === 'tam-gunes' ? 1 : Math.pow(st.coverage, 4) * 0.75;
      const mix = (a: number, b: number) => Math.round(a + (b - a) * dark);
      const sky = g.createRadialGradient(cx, cy, 10, cx, cy, W * 0.7);
      sky.addColorStop(0, `rgb(${mix(150, 22)},${mix(205, 26)},${mix(255, 62)})`);
      sky.addColorStop(1, `rgb(${mix(60, 6)},${mix(130, 8)},${mix(220, 30)})`);
      g.fillStyle = sky;
      g.fillRect(0, 0, W, H);
      const r = SUN_R * px;
      if (st.result === 'tam-gunes') {
        g.fillStyle = '#fff';
        for (let i = 0; i < 40; i++) g.fillRect((i * 97) % W, (i * 61) % H, 2, 2);
        for (let i = 0; i < 46; i++) {
          const a = (i / 46) * Math.PI * 2;
          const len = r * (1.5 + 0.55 * Math.abs(Math.sin(i * 2.7)) + 0.35 * Math.abs(Math.cos(a)));
          const gr = g.createRadialGradient(cx, cy, r * 0.95, cx, cy, len);
          gr.addColorStop(0, 'rgba(235,242,255,.5)');
          gr.addColorStop(1, 'rgba(200,215,255,0)');
          g.fillStyle = gr;
          g.beginPath();
          g.moveTo(cx + Math.cos(a - 0.09) * r * 0.9, cy + Math.sin(a - 0.09) * r * 0.9);
          g.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
          g.lineTo(cx + Math.cos(a + 0.09) * r * 0.9, cy + Math.sin(a + 0.09) * r * 0.9);
          g.fill();
        }
      } else {
        const gl = g.createRadialGradient(cx, cy, r * 0.8, cx, cy, r * 2.4);
        gl.addColorStop(0, `rgba(255,240,170,${0.75 * (1 - st.coverage * 0.6)})`);
        gl.addColorStop(1, 'rgba(255,240,170,0)');
        g.fillStyle = gl;
        g.fillRect(0, 0, W, H);
      }
      const disc = g.createRadialGradient(cx, cy, 0, cx, cy, r);
      disc.addColorStop(0, '#fffbe0');
      disc.addColorStop(0.8, '#ffe066');
      disc.addColorStop(1, '#ffc233');
      g.fillStyle = disc;
      circle(cx, cy, r);
      g.fill();
      // Ay batıdan doğuya kayar: güneye bakınca sağdan sola
      const mx = cx - st.dx * px;
      const my = cy - st.dy * px;
      g.fillStyle = st.result === 'tam-gunes' ? '#05060f' : st.coverage > 0 ? '#1a2036' : 'rgba(20,40,90,.28)';
      circle(mx, my, st.moonR * px * (st.result === 'tam-gunes' ? 1.01 : 1));
      g.fill();
      return;
    }
    const px = H / 2.9;
    g.fillStyle = '#070920';
    g.fillRect(0, 0, W, H);
    g.fillStyle = '#c9d2ff';
    for (let i = 0; i < 50; i++) g.fillRect((i * 83) % W, (i * 47) % H, 1.5, 1.5);
    const mx = cx - st.dx * px;
    const my = cy - st.dy * px;
    const mr = st.moonR * px;
    if (moonImg?.complete) g.drawImage(moonImg, mx - mr * 1.02, my - mr * 1.02, mr * 2.04, mr * 2.04);
    else {
      g.fillStyle = '#e8e8ee';
      circle(mx, my, mr);
      g.fill();
    }
    // Gölge yalnız Ay'ın üstünde görünür
    g.save();
    circle(mx, my, mr);
    g.clip();
    const pen = g.createRadialGradient(cx, cy, UMBRA_R * px, cx, cy, 1.24 * px);
    pen.addColorStop(0, 'rgba(10,8,20,.6)');
    pen.addColorStop(1, 'rgba(10,8,20,0)');
    g.fillStyle = pen;
    circle(cx, cy, 1.24 * px);
    g.fill();
    const red = st.result === 'tam-ay';
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = red ? '#c8512c' : '#5a1f16';
    circle(cx, cy, UMBRA_R * px);
    g.fill();
    g.restore();
    g.setLineDash([5, 6]);
    g.strokeStyle = 'rgba(150,165,255,.55)';
    g.lineWidth = 1.5;
    circle(cx, cy, UMBRA_R * px);
    g.stroke();
    g.setLineDash([]);
    g.fillStyle = 'rgba(180,190,255,.85)';
    g.font = "700 13px Nunito, sans-serif";
    g.textAlign = 'center';
    g.fillText('Dünya’nın gölgesi', cx, cy + UMBRA_R * px + 17);
  });
  return (
    <figure className="sky-canvas">
      <canvas ref={ref} width={420} height={290} aria-label="Gökyüzünde görünüş" />
      <figcaption className="faint small">Dünya’dan bakınca</figcaption>
    </figure>
  );
}
