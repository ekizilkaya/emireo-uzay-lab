/**
 * 3B Güneş Sistemi. Gezegenlerin açıları gerçek tarihe göredir (ortalama boylam);
 * uzaklıklar ve boylar ekrana sığsın diye sıkıştırılmıştır.
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { WORLDS, type WorldId } from '../../data/worlds';
import { makeCircle, makeGlow, makeRing, makeStarfield, tex, type Stage } from '../../three/stage';

const RAD = Math.PI / 180;

interface BodySpec {
  r: number;
  tex: string;
  /** Eksen eğikliği (°) ve görsel dönüş hızı (radyan/sn) */
  tilt: number;
  spin: number;
  orbit?: { R: number; L0: number; rate: number; incl?: number };
  moon?: { parent: WorldId; R: number; speed: number; phase: number };
}

const SPECS: Record<Exclude<WorldId, 'halley'>, BodySpec> = {
  gunes: { r: 5, tex: 'sun', tilt: 7, spin: 0.04 },
  merkur: { r: 0.55, tex: 'mercury', tilt: 0, spin: 0.05, orbit: { R: 9, L0: 252.251, rate: 4.09233445 } },
  venus: { r: 0.92, tex: 'venus', tilt: 177, spin: 0.05, orbit: { R: 12.6, L0: 181.98, rate: 1.60213034 } },
  dunya: { r: 1, tex: 'earth', tilt: 23.4, spin: 0.35, orbit: { R: 17.2, L0: 100.464, rate: 0.98560028 } },
  mars: { r: 0.68, tex: 'mars', tilt: 25.2, spin: 0.34, orbit: { R: 22, L0: 355.453, rate: 0.52402068 } },
  ceres: { r: 0.34, tex: 'ceres', tilt: 4, spin: 0.5, orbit: { R: 27.2, L0: 160.5, rate: 0.21408, incl: 5 } },
  jupiter: { r: 2.7, tex: 'jupiter', tilt: 3, spin: 0.6, orbit: { R: 35, L0: 34.396, rate: 0.08308529 } },
  saturn: { r: 2.25, tex: 'saturn', tilt: 26.7, spin: 0.55, orbit: { R: 45.5, L0: 49.954, rate: 0.03344414 } },
  uranus: { r: 1.55, tex: 'uranus', tilt: 97.8, spin: 0.4, orbit: { R: 54.5, L0: 313.238, rate: 0.01172834 } },
  neptun: { r: 1.5, tex: 'neptune', tilt: 28.3, spin: 0.42, orbit: { R: 62, L0: 304.88, rate: 0.00598103 } },
  pluton: { r: 0.4, tex: 'pluto', tilt: 120, spin: 0.08, orbit: { R: 69, L0: 238.929, rate: 0.0039757, incl: 12 } },
  ay: { r: 0.3, tex: 'moon', tilt: 0, spin: 0, moon: { parent: 'dunya', R: 2.1, speed: 0.32, phase: 1 } },
  io: { r: 0.3, tex: 'io', tilt: 0, spin: 0, moon: { parent: 'jupiter', R: 3.8, speed: 0.8, phase: 0.4 } },
  europa: { r: 0.27, tex: 'europa', tilt: 0, spin: 0, moon: { parent: 'jupiter', R: 4.8, speed: 0.55, phase: 2.2 } },
  ganymede: { r: 0.42, tex: 'ganymede', tilt: 0, spin: 0, moon: { parent: 'jupiter', R: 6, speed: 0.36, phase: 4.1 } },
  callisto: { r: 0.39, tex: 'callisto', tilt: 0, spin: 0, moon: { parent: 'jupiter', R: 7.4, speed: 0.22, phase: 5.5 } },
  enceladus: { r: 0.2, tex: 'enceladus', tilt: 0, spin: 0, moon: { parent: 'saturn', R: 5.6, speed: 0.6, phase: 3.6 } },
  titan: { r: 0.42, tex: 'titan', tilt: 0, spin: 0, moon: { parent: 'saturn', R: 7.2, speed: 0.24, phase: 0.8 } },
  triton: { r: 0.28, tex: 'triton', tilt: 0, spin: 0, moon: { parent: 'neptun', R: 2.9, speed: -0.35, phase: 2.9 } },
};

/** Halley: 1986 günberisinden 2061'e; gerçek Kepler zamanlaması, ekrana sığan elips */
const HALLEY = { t0: -5074.5, period: 27562, e: 0.967, a: 37, eShow: 0.775, lon: 306 * RAD, incl: 17 * RAD };

export interface OrreryOptions {
  onPick: (id: WorldId | null) => void;
  labels: Partial<Record<WorldId, HTMLElement | null>>;
  startDays: number;
  /** Sağdaki kart açıkken sahneyi sola kaydırmak için kart genişliği (px) */
  cardWidth: number;
}

export interface Orrery {
  setSpeed: (daysPerSecond: number) => void;
  setDays: (d: number) => void;
  getDays: () => number;
  focus: (id: WorldId | null) => void;
  zoom: (factor: number) => void;
  dispose: () => void;
}

interface Body {
  id: WorldId;
  r: number;
  root: THREE.Group;
  spin?: THREE.Object3D;
  spec?: BodySpec;
  angle: number;
}

function cometTail(): THREE.Mesh {
  const c = document.createElement('canvas');
  c.width = 8;
  c.height = 256;
  const g = c.getContext('2d')!;
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#000');
  grad.addColorStop(0.6, '#3a3a3a');
  grad.addColorStop(1, '#fff');
  g.fillStyle = grad;
  g.fillRect(0, 0, 8, 256);
  const geo = new THREE.CylinderGeometry(0.9, 0.12, 1, 28, 1, true);
  geo.translate(0, 0.5, 0);
  return new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({
      color: '#9fdcff',
      alphaMap: new THREE.CanvasTexture(c),
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
}

export function createOrrery(stage: Stage, opt: OrreryOptions): Orrery {
  const { scene, camera, renderer } = stage;
  scene.add(makeStarfield(2600, 600));
  scene.add(new THREE.AmbientLight('#8fa0ff', 0.45));
  scene.add(new THREE.PointLight('#fff6e6', 3.4, 0, 0));

  const bodies = new Map<WorldId, Body>();
  const sphere = new THREE.SphereGeometry(1, 64, 40);

  for (const w of WORLDS) {
    if (w.id === 'halley') continue;
    const spec = SPECS[w.id];
    const root = new THREE.Group();
    const tilt = new THREE.Group();
    tilt.rotation.z = -spec.tilt * RAD;
    const isSun = w.id === 'gunes';
    const mat = isSun
      ? new THREE.MeshBasicMaterial({ map: tex('sun'), color: '#ffe9c4' })
      : new THREE.MeshLambertMaterial({ map: tex(spec.tex) });
    const mesh = new THREE.Mesh(sphere, mat);
    mesh.scale.setScalar(spec.r);
    const spin = new THREE.Group();
    spin.add(mesh);
    tilt.add(spin);
    root.add(tilt);
    if (isSun) {
      root.add(makeGlow('#ffb54a', 24, 0.75), makeGlow('#ff8a1f', 44, 0.28));
    }
    if (w.id === 'dunya') {
      const clouds = new THREE.Mesh(
        sphere,
        new THREE.MeshLambertMaterial({ alphaMap: tex('clouds'), transparent: true, depthWrite: false, opacity: 0.85 }),
      );
      clouds.scale.setScalar(1.015);
      spin.add(clouds);
    }
    if (w.id === 'saturn') tilt.add(makeRing(spec.r * 1.24, spec.r * 2.27));
    if (w.id === 'uranus') {
      const ring = makeCircle(spec.r * 1.9, '#bfeef0', 0.35);
      tilt.add(ring);
    }
    scene.add(root);
    if (spec.orbit) {
      const line = makeCircle(spec.orbit.R, w.color, w.kind === 'cuce' ? 0.2 : 0.38);
      line.rotation.x = (spec.orbit.incl ?? 0) * RAD;
      scene.add(line);
    }
    bodies.set(w.id, { id: w.id, r: spec.r, root, spin, spec, angle: spec.moon?.phase ?? 0 });
  }

  // Asteroit kuşağı
  const belt = new THREE.Group();
  {
    const n = 1500;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 25.4 + Math.random() * 1.9 + Math.random() * 1.9;
      pos.set([Math.cos(a) * r, (Math.random() - 0.5) * 1.5, Math.sin(a) * r], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    belt.add(new THREE.Points(g, new THREE.PointsMaterial({ color: '#b5a58f', size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.75 })));
    scene.add(belt);
  }

  // Halley
  const halleyRoot = new THREE.Group();
  const tail = cometTail();
  const coma = makeGlow('#bfe9ff', 1.6, 0.8);
  {
    const geo = new THREE.IcosahedronGeometry(0.2, 3);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(p, i);
      const k = 1 + 0.16 * Math.sin(v.x * 31 + 1) * Math.cos(v.y * 27) + 0.1 * Math.sin(v.z * 43);
      p.setXYZ(i, v.x * k * 1.5, v.y * k * 0.85, v.z * k * 0.85);
    }
    geo.computeVertexNormals();
    const core = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: tex('halley'), color: '#ffffff' }));
    halleyRoot.add(core, coma, tail);
    scene.add(halleyRoot);
    bodies.set('halley', { id: 'halley', r: 0.28, root: halleyRoot, spin: core, angle: 0 });
  }
  const halleyAt = (E: number): THREE.Vector3 => {
    const b = HALLEY.a * Math.sqrt(1 - HALLEY.eShow ** 2);
    const x = HALLEY.a * (Math.cos(E) - HALLEY.eShow);
    const y = b * Math.sin(E);
    // Ters yönde dolanır: düzlemde y işareti terstir
    const v = new THREE.Vector3(x, 0, y);
    v.applyAxisAngle(new THREE.Vector3(1, 0, 0), HALLEY.incl);
    v.applyAxisAngle(new THREE.Vector3(0, 1, 0), HALLEY.lon);
    return v;
  };
  {
    const pts = Array.from({ length: 240 }, (_, i) => halleyAt((i / 240) * Math.PI * 2));
    scene.add(
      new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: '#7fd0f5', transparent: true, opacity: 0.28 }),
      ),
    );
  }

  let days = opt.startDays;
  let speed = 3;

  const place = () => {
    for (const b of bodies.values()) {
      const o = b.spec?.orbit;
      if (!o) continue;
      const L = (o.L0 + o.rate * days) * RAD;
      const p = new THREE.Vector3(Math.cos(L) * o.R, 0, -Math.sin(L) * o.R);
      if (o.incl) p.applyAxisAngle(new THREE.Vector3(1, 0, 0), o.incl * RAD);
      b.root.position.copy(p);
    }
    for (const b of bodies.values()) {
      const m = b.spec?.moon;
      if (!m) continue;
      const c = bodies.get(m.parent)!.root.position;
      b.root.position.set(c.x + Math.cos(b.angle) * m.R, c.y + Math.sin(b.angle) * m.R * 0.06, c.z - Math.sin(b.angle) * m.R);
      // Uydular hep aynı yüzünü gezegene döner
      b.root.rotation.y = b.angle + Math.PI;
    }
    // Halley: Kepler denklemi
    const M = (((days - HALLEY.t0) / HALLEY.period) % 1) * Math.PI * 2;
    let E = M + HALLEY.e * Math.sin(M);
    for (let i = 0; i < 12; i++) E -= (E - HALLEY.e * Math.sin(E) - M) / (1 - HALLEY.e * Math.cos(E));
    const hp = halleyAt(E);
    halleyRoot.position.copy(hp);
    const dist = hp.length();
    const len = THREE.MathUtils.clamp(130 / dist, 1.6, 11);
    tail.scale.set(len * 0.16, len, len * 0.16);
    tail.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), hp.clone().normalize());
  };
  place();

  // ---- Kamera ----
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 0.9;
  controls.maxDistance = 170;
  controls.maxPolarAngle = Math.PI * 0.86;
  camera.position.set(0, 56, 92);
  controls.update();

  let focusId: WorldId | null = null;
  let fly: { t: number; fromOff: THREE.Vector3; fromTarget: THREE.Vector3; toOff: THREE.Vector3 } | null = null;
  let shift = 0;
  const HOME = new THREE.Vector3(0, 56, 92);

  const targetPos = () => (focusId ? bodies.get(focusId)!.root.position : new THREE.Vector3());
  const focus = (id: WorldId | null) => {
    if (id === focusId && fly === null && id !== null) return;
    focusId = id;
    let off: THREE.Vector3;
    if (id) {
      const b = bodies.get(id)!;
      const p = b.root.position;
      const dist = b.r * (id === 'saturn' ? 8.6 : id === 'halley' ? 17 : id === 'gunes' ? 4.6 : 5.2);
      const dir = id === 'gunes' ? new THREE.Vector3(0.2, 0, 1) : p.clone().multiplyScalar(-1).setY(0).normalize();
      dir.applyAxisAngle(new THREE.Vector3(0, 1, 0), id === 'gunes' ? 0 : 0.75);
      dir.y = 0.28;
      off = dir.normalize().multiplyScalar(dist);
    } else off = HOME.clone();
    fly = { t: 0, fromOff: camera.position.clone().sub(controls.target), fromTarget: controls.target.clone(), toOff: off };
  };

  // ---- Seçme ----
  let downAt: { x: number; y: number } | null = null;
  const v = new THREE.Vector3();
  const screenOf = (b: Body) => {
    v.copy(b.root.position).project(camera);
    const depth = b.root.position.distanceTo(camera.position);
    const pxPerUnit = stage.size.h / (2 * Math.tan((camera.fov * RAD) / 2) * depth);
    return { x: ((v.x + 1) / 2) * stage.size.w, y: ((1 - v.y) / 2) * stage.size.h, r: b.r * pxPerUnit, visible: v.z < 1, depth };
  };
  const onDown = (e: PointerEvent) => (downAt = { x: e.clientX, y: e.clientY });
  const onUp = (e: PointerEvent) => {
    if (!downAt || Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 6) return;
    const n = stage.ndc(e);
    const x = ((n.x + 1) / 2) * stage.size.w;
    const y = ((1 - n.y) / 2) * stage.size.h;
    let bestId: WorldId | null = null;
    let bestScore = Infinity;
    for (const b of bodies.values()) {
      const s = screenOf(b);
      const d = Math.hypot(s.x - x, s.y - y);
      if (!s.visible || d > Math.max(16, s.r + 6)) continue;
      const score = d / Math.max(12, s.r) + s.depth * 0.001;
      if (score < bestScore) {
        bestScore = score;
        bestId = b.id;
      }
    }
    if (bestId) opt.onPick(bestId);
  };
  renderer.domElement.addEventListener('pointerdown', onDown);
  renderer.domElement.addEventListener('pointerup', onUp);

  const familyOf = (id: WorldId | null): WorldId | null => (id ? (SPECS[id as 'ay']?.moon?.parent ?? id) : null);

  const prev = new THREE.Vector3().copy(targetPos());
  stage.onTick((dt) => {
    const sp = focusId ? Math.min(speed, 2) : speed;
    days += dt * sp;
    const moonK = speed === 0 ? 0 : 1;
    for (const b of bodies.values()) {
      if (b.spec?.moon) b.angle += dt * b.spec.moon.speed * moonK;
      if (b.spin && b.spec) b.spin.rotation.y += dt * b.spec.spin;
      if (b.id === 'halley' && b.spin) b.spin.rotation.y += dt * 0.2;
    }
    belt.rotation.y += dt * 0.01 * Math.min(sp, 15);
    place();

    const tp = targetPos();
    if (fly) {
      fly.t = Math.min(1, fly.t + dt / 1.25);
      const k = fly.t * fly.t * (3 - 2 * fly.t);
      controls.target.lerpVectors(fly.fromTarget, tp, k);
      const len = THREE.MathUtils.lerp(Math.log(fly.fromOff.length()), Math.log(fly.toOff.length()), k);
      const dir = fly.fromOff.clone().normalize().lerp(fly.toOff.clone().normalize(), k);
      if (dir.lengthSq() < 1e-4) dir.set(0, 1, 0);
      camera.position.copy(controls.target).add(dir.normalize().multiplyScalar(Math.exp(len)));
      if (fly.t >= 1) fly = null;
    } else if (focusId) {
      const d = tp.clone().sub(prev);
      camera.position.add(d);
      controls.target.copy(tp);
    }
    prev.copy(tp);
    controls.update();

    // Kart açıkken sahnenin ortasını sola al
    const want = focusId ? opt.cardWidth / 2 : 0;
    shift += (want - shift) * Math.min(1, dt * 5);
    if (Math.abs(shift) > 0.5) camera.setViewOffset(stage.size.w, stage.size.h, shift, 0, stage.size.w, stage.size.h);
    else camera.clearViewOffset();

    // Etiketler
    camera.updateMatrixWorld();
    const fam = familyOf(focusId);
    for (const b of bodies.values()) {
      const el = opt.labels[b.id];
      if (!el) continue;
      const parent = b.spec?.moon?.parent;
      const s = screenOf(b);
      const inFamily = fam !== null && (parent === fam || b.id === fam);
      const show = s.visible && s.x > -40 && s.x < stage.size.w + 40 && s.y > -20 && s.y < stage.size.h + 20 && (parent ? inFamily : true);
      el.style.visibility = show ? 'visible' : 'hidden';
      if (show) el.style.transform = `translate(-50%, 0) translate(${s.x.toFixed(1)}px, ${(s.y + Math.max(8, s.r) + 3).toFixed(1)}px)`;
    }
  });

  return {
    setSpeed: (s) => (speed = s),
    setDays: (d) => (days = d),
    getDays: () => days,
    focus,
    zoom: (f) => {
      const off = camera.position.clone().sub(controls.target);
      const len = THREE.MathUtils.clamp(off.length() * f, controls.minDistance, controls.maxDistance);
      camera.position.copy(controls.target).add(off.setLength(len));
    },
    dispose: () => {
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointerup', onUp);
    },
  };
}
