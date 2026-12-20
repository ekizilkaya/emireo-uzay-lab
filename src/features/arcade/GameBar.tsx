import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

/** Her oyunun üst şeridi: salona dönüş, ad ve bölüm düğmeleri */
export function GameBar({ icon, title, children }: { icon: string; title: string; children?: ReactNode }) {
  return (
    <div className="game-bar">
      <Link to="/oyunlar" className="btn btn-sm">
        ◀ Oyunlar
      </Link>
      <h2>
        {icon} {title}
      </h2>
      <div className="game-levels">{children}</div>
    </div>
  );
}
