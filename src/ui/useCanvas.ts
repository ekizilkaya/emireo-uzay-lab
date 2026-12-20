import { useEffect, useRef, type RefObject } from 'react';

/**
 * Kapsayıcısını dolduran 2B tuval ve çizim döngüsü. `draw` her karede, CSS pikseli cinsinden çağrılır
 * ve hep en güncel React durumunu görür.
 */
export function useCanvas(draw: (g: CanvasRenderingContext2D, w: number, h: number, dt: number, t: number) => void): RefObject<HTMLCanvasElement> {
  const ref = useRef<HTMLCanvasElement>(null);
  const fn = useRef(draw);
  fn.current = draw;
  useEffect(() => {
    const c = ref.current;
    const g = c?.getContext('2d');
    if (!c || !g) return;
    let dpr = 1;
    const fit = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = Math.max(1, Math.round(c.clientWidth * dpr));
      c.height = Math.max(1, Math.round(c.clientHeight * dpr));
    };
    const ro = new ResizeObserver(fit);
    ro.observe(c);
    fit();
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      fn.current(g, c.width / dpr, c.height / dpr, dt, now / 1000);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);
  return ref;
}
