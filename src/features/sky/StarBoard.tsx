import { useEffect, useRef, useState, type ReactNode } from 'react';
import { play } from '../../audio/sound';

export const BOARD_W = 1000;
export const BOARD_H = 1000;
const REACH = 30;

export interface BoardStar {
  x: number;
  y: number;
  r: number;
  color: string;
  name?: string;
}

/**
 * Yıldız tahtası: yıldızdan yıldıza sürükle ya da sırayla tıkla.
 * `onLink` doğru bir çizgiyse true döndürür. `chain`: tek hamlede birden çok yıldızdan geçilebilir.
 */
export function StarBoard({
  stars,
  lines,
  onLink,
  canLink,
  chain = false,
  hint,
  done = false,
  onLineClick,
  children,
  ...rest
}: {
  stars: BoardStar[];
  lines: [number, number][];
  onLink: (a: number, b: number) => boolean;
  canLink?: (a: number, b: number) => boolean;
  chain?: boolean;
  hint?: [number, number] | null;
  done?: boolean;
  onLineClick?: (index: number) => void;
  children?: ReactNode;
} & Omit<React.SVGProps<SVGSVGElement>, 'ref'>) {
  const ref = useRef<SVGSVGElement>(null);
  const [sel, setSel] = useState<number | null>(null);
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null);
  const [miss, setMiss] = useState<{ a: number; b: number; n: number } | null>(null);
  const drag = useRef<{ from: number; moved: boolean; wasSel: boolean } | null>(null);

  useEffect(() => {
    setSel(null);
    setPointer(null);
    drag.current = null;
  }, [stars, done]);

  const toBoard = (e: React.PointerEvent) => {
    const m = ref.current?.getScreenCTM?.();
    if (!m) return { x: 0, y: 0 };
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  };
  const near = (p: { x: number; y: number }, skip: number) => {
    let bestI = -1;
    let bestD = REACH;
    stars.forEach((s, i) => {
      const d = Math.hypot(s.x - p.x, s.y - p.y);
      if (i !== skip && d < bestD) {
        bestD = d;
        bestI = i;
      }
    });
    return bestI;
  };
  const link = (a: number, b: number) => {
    if (onLink(a, b)) {
      play('connect');
      return true;
    }
    play('nope');
    setMiss((m) => ({ a, b, n: (m?.n ?? 0) + 1 }));
    return false;
  };
  /** Tıklama / klavye: sırayla iki yıldız */
  const tap = (i: number) => {
    if (sel === null) setSel(i);
    else if (sel === i) setSel(null);
    else setSel(link(sel, i) ? i : sel);
  };

  const down = (e: React.PointerEvent) => {
    if (done) return;
    const p = toBoard(e);
    const i = near(p, -1);
    if (i < 0) {
      setSel(null);
      return;
    }
    ref.current?.setPointerCapture(e.pointerId);
    if (sel !== null && sel !== i) {
      const ok = link(sel, i);
      if (!ok) return;
      setSel(i);
      drag.current = { from: i, moved: false, wasSel: false };
      return;
    }
    drag.current = { from: i, moved: false, wasSel: sel === i };
    setSel(i);
    play('tick');
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const p = toBoard(e);
    const s = stars[d.from];
    if (!d.moved && Math.hypot(p.x - s.x, p.y - s.y) < REACH) return;
    d.moved = true;
    setPointer(p);
    if (!chain) return;
    const i = near(p, d.from);
    if (i >= 0 && canLink?.(d.from, i)) {
      link(d.from, i);
      d.from = i;
      setSel(i);
    }
  };
  const up = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    setPointer(null);
    if (!d) return;
    if (!d.moved) {
      if (d.wasSel) setSel(null);
      return;
    }
    const i = near(toBoard(e), d.from);
    if (i >= 0) link(d.from, i);
    setSel(null);
  };

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${BOARD_W} ${BOARD_H}`}
      className={`star-board ${done ? 'done' : ''}`}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={() => {
        drag.current = null;
        setPointer(null);
      }}
      {...rest}
    >
      {children}
      {hint && (
        <line className="sb-hint" x1={stars[hint[0]].x} y1={stars[hint[0]].y} x2={stars[hint[1]].x} y2={stars[hint[1]].y} />
      )}
      {lines.map(([a, b], i) => (
        <line
          key={`${a}-${b}`}
          className={`sb-line ${onLineClick ? 'click' : ''}`}
          x1={stars[a].x}
          y1={stars[a].y}
          x2={stars[b].x}
          y2={stars[b].y}
          onPointerDown={
            onLineClick
              ? (e) => {
                  if (near(toBoard(e), -1) >= 0) return;
                  e.stopPropagation();
                  onLineClick(i);
                }
              : undefined
          }
        />
      ))}
      {miss && stars[miss.a] && stars[miss.b] && (
        <line key={miss.n} className="sb-miss" x1={stars[miss.a].x} y1={stars[miss.a].y} x2={stars[miss.b].x} y2={stars[miss.b].y} />
      )}
      {sel !== null && pointer && stars[sel] && <line className="sb-rubber" x1={stars[sel].x} y1={stars[sel].y} x2={pointer.x} y2={pointer.y} />}
      {stars.map((s, i) => (
        <g
          key={i}
          transform={`translate(${s.x} ${s.y})`}
          className={`sb-star ${sel === i ? 'sel' : ''}`}
          tabIndex={done ? -1 : 0}
          role="button"
          aria-label={s.name ?? `${i + 1}. yıldız`}
          onKeyDown={(e) => {
            if (done || (e.key !== 'Enter' && e.key !== ' ')) return;
            e.preventDefault();
            tap(i);
          }}
        >
          <circle r={REACH * 0.8} fill="transparent" />
          <circle r={s.r * 2.6} fill={s.color} opacity="0.16" />
          <circle r={s.r} fill={s.color} className="sb-core" style={{ animationDelay: `${(i * 0.37) % 3}s` }} />
          {s.r > 6 && <path d={`M0 ${-s.r * 2.4} V${s.r * 2.4} M${-s.r * 2.4} 0 H${s.r * 2.4}`} stroke={s.color} strokeWidth="1.2" opacity="0.6" />}
          {done && s.name && (
            <text className="sb-name" x={s.r + 8} y={-s.r - 4}>
              {s.name}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}
