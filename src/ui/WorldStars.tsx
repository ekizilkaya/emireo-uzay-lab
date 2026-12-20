import { WORLD_STARS, type WorldStar } from '../domain/scoring';
import { useStore } from '../state/store';

const HOW: Record<WorldStar, [string, string]> = {
  incele: ['İncelendi', 'Kartını açınca kazanılır.'],
  zipla: ['Zıpladın', 'Çekim Odası’nda bu dünyada zıpla.'],
  bilmece: ['Bilmecesi çözüldü', 'Karttaki bilmeceyi çöz.'],
};

/** Her dünyanın üç yıldızı */
export function WorldStars({ id }: { id: string }) {
  const finds = useStore((s) => s.save.finds);
  return (
    <span className="stars">
      {WORLD_STARS.map((k) => {
        const on = !!finds[`dunya:${id}:${k}`];
        const label = on ? HOW[k][0] : `${HOW[k][0]} — ${HOW[k][1]}`;
        return (
          <span key={k} className={on ? '' : 'off'} title={label} aria-label={label} role="img">
            ⭐
          </span>
        );
      })}
    </span>
  );
}
