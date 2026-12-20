import { useEffect, useRef, useState, type RefObject } from 'react';
import * as THREE from 'three';
import { texUrl } from '../assets';

export interface Stage {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  el: HTMLDivElement;
  size: { w: number; h: number };
  /** Fare konumunu −1…1 sahne koordinatına çevirir (ölçeklenmiş pencerede de doğru) */
  ndc: (e: { clientX: number; clientY: number }) => THREE.Vector2;
  onTick: (fn: (dt: number, t: number) => void) => void;
  onResize: (fn: (w: number, h: number) => void) => void;
}

/**
 * Bir div içine three.js sahnesi kurar, boyutu izler, sökülünce ekran kartı belleğini boşaltır.
 * `setup` yalnız bir kez çalışır; React durumu sahneye ref'lerle aktarılır.
 */
export function useStage(setup: (s: Stage) => void | (() => void)): { ref: RefObject<HTMLDivElement>; failed: boolean } {
  const ref = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const setupRef = useRef(setup);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setFailed(true);
      return;
    }
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.domElement.className = 'stage3d-canvas';
    el.prepend(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.05, 2000);
    const ticks: ((dt: number, t: number) => void)[] = [];
    const resizes: ((w: number, h: number) => void)[] = [];
    const size = { w: 1, h: 1 };
    const stage: Stage = {
      renderer,
      scene,
      camera,
      el,
      size,
      ndc: (e) => {
        const r = el.getBoundingClientRect();
        return new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      },
      onTick: (fn) => ticks.push(fn),
      onResize: (fn) => resizes.push(fn),
    };
    const cleanup = setupRef.current(stage);
    const resize = () => {
      size.w = Math.max(1, el.clientWidth);
      size.h = Math.max(1, el.clientHeight);
      renderer.setSize(size.w, size.h, false);
      camera.aspect = size.w / size.h;
      camera.updateProjectionMatrix();
      resizes.forEach((f) => f(size.w, size.h));
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();
    let raf = 0;
    let last = performance.now();
    const t0 = last;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      for (const f of ticks) f(dt, (now - t0) / 1000);
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      cleanup?.();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
        mats.forEach((x) => x.dispose());
      });
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, []);

  return { ref, failed };
}

const loader = new THREE.TextureLoader();
const cache = new Map<string, THREE.Texture>();

export function tex(name: string): THREE.Texture {
  let t = cache.get(name);
  if (!t) {
    t = loader.load(texUrl(name));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    cache.set(name, t);
  }
  return t;
}

let glowTex: THREE.Texture | null = null;
function glowTexture(): THREE.Texture {
  if (glowTex) return glowTex;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.25, 'rgba(255,255,255,.55)');
  grad.addColorStop(0.55, 'rgba(255,255,255,.14)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  glowTex = new THREE.CanvasTexture(c);
  return glowTex;
}

export function makeGlow(color: string, size: number, opacity = 1): THREE.Sprite {
  const s = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: glowTexture(), color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  s.scale.setScalar(size);
  return s;
}

export function makeStarfield(count: number, radius: number): THREE.Points {
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const tints = ['#ffffff', '#cfe0ff', '#ffe9c9', '#ffd2c2', '#ffffff'].map((c) => new THREE.Color(c));
  for (let i = 0; i < count; i++) {
    const v = new THREE.Vector3().randomDirection().multiplyScalar(radius * (0.8 + Math.random() * 0.4));
    v.toArray(pos, i * 3);
    const c = tints[i % tints.length].clone().multiplyScalar(0.25 + Math.random() ** 3 * 0.75);
    c.toArray(col, i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ size: 1.7, sizeAttenuation: false, vertexColors: true, depthWrite: false }));
}

/** Merkezi (0,0,0) olan yatay çember */
export function makeCircle(r: number, color: string, opacity: number, segments = 180): THREE.LineLoop {
  const pts = Array.from({ length: segments }, (_, i) => {
    const a = (i / segments) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r);
  });
  return new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color, transparent: true, opacity }),
  );
}

/** Satürn halkası: doku yarıçap boyunca uzanır */
export function makeRing(inner: number, outer: number): THREE.Mesh {
  const g = new THREE.RingGeometry(inner, outer, 128, 1);
  const p = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const r = Math.hypot(p.getX(i), p.getY(i));
    uv.setXY(i, (r - inner) / (outer - inner), 0.5);
  }
  const m = new THREE.Mesh(
    g,
    new THREE.MeshBasicMaterial({ map: tex('ring'), side: THREE.DoubleSide, transparent: true, depthWrite: false, color: '#d8cdb4' }),
  );
  m.rotation.x = -Math.PI / 2;
  return m;
}
