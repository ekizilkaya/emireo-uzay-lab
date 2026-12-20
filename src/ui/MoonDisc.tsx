import { useId } from 'react';
import { ballUrl } from '../assets';
import { norm360 } from '../domain/moon';

/** Türkiye'den (kuzey yarım küreden) göründüğü hâliyle Ay; `angle`: 0° yeni ay, 180° dolunay */
export function MoonDisc({ angle, size = 48, dim = false, title }: { angle: number; size?: number; dim?: boolean; title?: string }) {
  const id = useId();
  const e = norm360(angle);
  const waxing = e <= 180;
  const c = Math.cos((e * Math.PI) / 180);
  const rx = Math.abs(c) * 50;
  const shadow = `M0 -50 A50 50 0 0 0 0 50 A${rx.toFixed(2)} 50 0 0 ${c > 0 ? 0 : 1} 0 -50 Z`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="-52 -52 104 104"
      className={`moon-disc ${dim ? 'dim' : ''}`}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <clipPath id={id}>
        <circle r="50" />
      </clipPath>
      <image href={ballUrl('ayyuzu')} x="-51" y="-51" width="102" height="102" clipPath={`url(#${id})`} />
      <path d={shadow} fill="#0a0d24" opacity="0.93" transform={waxing ? undefined : 'scale(-1 1)'} />
      <circle r="50" fill="none" stroke="#8f98d8" strokeOpacity="0.4" strokeWidth="1.5" />
    </svg>
  );
}
