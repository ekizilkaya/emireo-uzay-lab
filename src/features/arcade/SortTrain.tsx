import { useEffect, useRef, useState } from 'react';
import { ballUrl } from '../../assets';
import { play } from '../../audio/sound';
import { SORT_GAMES, type SortGame } from '../../data/sorts';
import { getWorld, type WorldId } from '../../data/worlds';
import { shuffle } from '../../domain/random';
import { found, useStore } from '../../state/store';
import { GameBar } from './GameBar';

function mixed(game: SortGame): WorldId[] {
  const right = game.order.map(([id]) => id);
  let a = shuffle(right);
  // En çok iki gezegen baştan yerinde olsun
  while (a.filter((id, i) => id === right[i]).length > 1) a = shuffle(right);
  return a;
}

export function SortTrain() {
  const finds = useStore((s) => s.save.finds);
  const [id, setId] = useState(() => SORT_GAMES.find((g) => !finds[`sirala:${g.id}`])?.id ?? SORT_GAMES[0].id);
  const game = SORT_GAMES.find((g) => g.id === id)!;
  return (
    <div className="game-page">
      <GameBar icon="🚂" title="Gezegen Treni">
        {SORT_GAMES.map((g) => (
          <button
            key={g.id}
            className={`tab ${g.id === id ? 'active' : ''}`}
            onClick={() => {
              setId(g.id);
              play('click');
            }}
          >
            {finds[`sirala:${g.id}`] ? '✅' : g.icon} {g.titleTr}
          </button>
        ))}
      </GameBar>
      <Train key={id} game={game} onNext={(n) => setId(n)} />
    </div>
  );
}

function Train({ game, onNext }: { game: SortGame; onNext: (id: SortGame['id']) => void }) {
  const right = game.order.map(([w]) => w);
  const [row, setRow] = useState<WorldId[]>(() => mixed(game));
  const [locked, setLocked] = useState<boolean[]>(() => right.map(() => false));
  const [sel, setSel] = useState<number | null>(null);
  const [msg, setMsg] = useState('');
  const [shake, setShake] = useState(0);
  const [drag, setDrag] = useState<{ i: number; dx: number; dy: number } | null>(null);
  const origin = useRef<{ x: number; y: number; k: number } | null>(null);
  const cars = useRef<(HTMLButtonElement | null)[]>([]);
  const won = locked.every(Boolean);

  const swap = (a: number, b: number) => {
    if (a === b || locked[a] || locked[b]) return;
    const next = [...row];
    [next[a], next[b]] = [next[b], next[a]];
    setRow(next);
    setSel(null);
    setMsg('');
    play('connect');
  };
  const tap = (i: number) => {
    if (locked[i]) return;
    if (sel === null) {
      setSel(i);
      play('tick');
    } else if (sel === i) setSel(null);
    else swap(sel, i);
  };

  const check = () => {
    const ok = row.map((w, i) => w === right[i]);
    const n = ok.filter(Boolean).length;
    setLocked(ok);
    setSel(null);
    if (n === right.length) {
      found(`sirala:${game.id}`);
      play('discover');
      setMsg('');
    } else {
      setShake((s) => s + 1);
      play(n > 0 ? 'star' : 'nope');
      setMsg(n === 0 ? 'Hmm, henüz yerini bulan yok. Baştan ve sondan başlamayı dene!' : `${n} vagon yerine kilitlendi. Kalanları değiştir!`);
    }
  };

  // Hareket pencereden dinlenir: hızlı çekince fare vagonun dışına çıksa da sürükleme kopmaz
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const o = origin.current;
      if (o && drag) setDrag({ i: drag.i, dx: (e.clientX - o.x) / o.k, dy: (e.clientY - o.y) / o.k });
    };
    const up = (e: PointerEvent) => {
      const o = origin.current;
      origin.current = null;
      if (!o || !drag) return;
      setDrag(null);
      if (Math.hypot(drag.dx, drag.dy) < 8) return;
      const target = cars.current.findIndex((el, i) => {
        if (!el || i === drag.i) return false;
        const r = el.getBoundingClientRect();
        return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top - 60 && e.clientY <= r.bottom + 60;
      });
      if (target >= 0) swap(drag.i, target);
    };
    const cancel = () => {
      origin.current = null;
      setDrag(null);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
    };
  });

  const nextGame = SORT_GAMES[(SORT_GAMES.indexOf(game) + 1) % SORT_GAMES.length];
  return (
    <div className="train-view panel">
      <h2 className="train-ask">{won ? 'Çuf çuf! Tren kalkıyor!' : game.askTr}</h2>
      <p className="dim">{won ? game.doneTr : 'İki vagona sırayla tıkla ya da birini ötekinin üstüne sürükle: yer değiştirirler.'}</p>
      <div className="train-ends">
        <span>◀ {game.leftTr}</span>
        <span>{game.rightTr} ▶</span>
      </div>
      <div className={`train ${won ? 'go' : ''}`}>
        <span className="train-loco" aria-hidden>
          🚂
        </span>
        {row.map((w, i) => {
          const world = getWorld(w);
          const moving = drag?.i === i;
          return (
            <button
              key={w}
              ref={(el) => {
                cars.current[i] = el;
              }}
              className={`train-car ${sel === i ? 'sel' : ''} ${locked[i] ? 'ok' : ''} ${moving ? 'drag' : ''}`}
              style={moving ? { transform: `translate(${drag.dx}px, ${drag.dy}px)` } : undefined}
              aria-pressed={sel === i}
              onPointerDown={(e) => {
                if (locked[i]) return;
                const el = e.currentTarget;
                origin.current = { x: e.clientX, y: e.clientY, k: el.getBoundingClientRect().width / el.offsetWidth || 1 };
                setDrag({ i, dx: 0, dy: 0 });
              }}
              onClick={() => tap(i)}
            >
              <span key={shake} className={shake && !locked[i] ? 'shake train-in' : 'train-in'}>
                <img src={ballUrl(w)} alt="" draggable={false} />
                <b>{world.nameTr}</b>
                <small>{won ? game.order[i][1] : locked[i] ? '✓' : ' '}</small>
              </span>
            </button>
          );
        })}
      </div>
      <div className="train-foot">
        <p aria-live="polite">{msg}</p>
        {won ? (
          <button className="btn btn-green btn-big" onClick={() => onNext(nextGame.id)}>
            {nextGame.icon} {nextGame.titleTr} ➜
          </button>
        ) : (
          <button className="btn btn-primary btn-big" onClick={check}>
            🚦 Kontrol et
          </button>
        )}
      </div>
    </div>
  );
}
