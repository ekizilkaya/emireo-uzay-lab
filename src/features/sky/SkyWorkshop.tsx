import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { play } from '../../audio/sound';
import { CONSTELLATIONS, getConstellation, projectStars, type Constellation, type StarTint } from '../../data/constellations';
import { seeded } from '../../domain/random';
import { emit, found, useStore } from '../../state/store';
import './sky.css';
import { BOARD_H, BOARD_W, StarBoard, type BoardStar } from './StarBoard';

const TINT: Record<StarTint, string> = {
  mavi: '#a9c8ff',
  beyaz: '#ffffff',
  sari: '#ffe9a8',
  turuncu: '#ffc078',
  kirmizi: '#ff8a75',
};
const LEVEL = { kolay: ['Kolay', 18], orta: ['Orta', 28], zor: ['Zor', 38] } as const;
const same = (a: [number, number], b: [number, number]) => (a[0] === b[0] && a[1] === b[1]) || (a[0] === b[1] && a[1] === b[0]);

export default function SkyWorkshop() {
  const [params, setParams] = useSearchParams();
  const finds = useStore((s) => s.save.finds);
  const t = params.get('t');
  const custom = t === 'kendi';
  const current = custom ? null : (getConstellation(t ?? '') ?? CONSTELLATIONS.find((c) => !finds[`takimyildiz:${c.id}`]) ?? CONSTELLATIONS[0]);
  // Adres boşsa seçimi sabitle: bitirince kendiliğinden atlamasın
  useEffect(() => {
    if (!t && current) setParams({ t: current.id }, { replace: true });
  }, [t, current, setParams]);
  const go = (id: string) => {
    play('click');
    setParams({ t: id }, { replace: true });
  };
  const next = () => {
    const i = CONSTELLATIONS.findIndex((c) => c.id === current?.id);
    const order = [...CONSTELLATIONS.slice(i + 1), ...CONSTELLATIONS.slice(0, i + 1)];
    go((order.find((c) => !finds[`takimyildiz:${c.id}`]) ?? order[0]).id);
  };

  return (
    <div className="sky-page">
      <nav className="sky-list panel" aria-label="Takımyıldızlar">
        {CONSTELLATIONS.map((c) => {
          const got = !!finds[`takimyildiz:${c.id}`];
          return (
            <button key={c.id} className={`sky-item ${current?.id === c.id ? 'on' : ''} ${got ? 'got' : ''}`} onClick={() => go(c.id)}>
              <span className="sky-item-icon">{got ? c.icon : '✨'}</span>
              <span>
                {c.nameTr.replace(/ \(.*/, '')}
                <small>{got ? c.latin : LEVEL[c.level][0]}</small>
              </span>
            </button>
          );
        })}
        <button className={`sky-item own ${custom ? 'on' : ''}`} onClick={() => go('kendi')}>
          <span className="sky-item-icon">✏️</span>
          <span>
            Kendi takımyıldızım<small>Serbest çizim</small>
          </span>
        </button>
      </nav>
      {custom ? <OwnSky /> : current && <PatternSky key={current.id} c={current} onNext={next} />}
    </div>
  );
}

function PatternSky({ c, onNext }: { c: Constellation; onNext: () => void }) {
  const got = useStore((s) => !!s.save.finds[`takimyildiz:${c.id}`]);
  const say = useStore((s) => s.say);
  const [lines, setLines] = useState<[number, number][]>(() => (got ? c.lines : []));
  const [hint, setHint] = useState<[number, number] | null>(null);
  const [help, setHelp] = useState('');
  const misses = useRef(0);
  const done = lines.length === c.lines.length;

  const stars = useMemo<BoardStar[]>(() => {
    const pos = projectStars(c.stars, BOARD_W, BOARD_H, 95);
    const main = c.stars.map((s, i) => ({
      ...pos[i],
      r: Math.max(3.6, Math.min(10, 9.4 - s.mag * 1.35)),
      color: TINT[s.tint ?? 'beyaz'],
      name: s.name,
    }));
    const rnd = seeded([...c.id].reduce((n, ch) => n * 31 + ch.charCodeAt(0), 7));
    const all: BoardStar[] = [...main];
    let guard = 0;
    while (all.length < main.length + LEVEL[c.level][1] && guard++ < 3000) {
      const x = 30 + rnd() * (BOARD_W - 60);
      const y = 30 + rnd() * (BOARD_H - 60);
      if (all.every((s, i) => Math.hypot(s.x - x, s.y - y) > (i < main.length ? 62 : 50))) {
        all.push({ x, y, r: 1.9 + rnd() * 1.6, color: ['#ffffff', '#cfdcff', '#ffe9c9'][Math.floor(rnd() * 3)] });
      }
    }
    return all;
  }, [c]);

  const canLink = useCallback(
    (a: number, b: number) => c.lines.some((l) => same(l, [a, b])) && !lines.some((l) => same(l, [a, b])),
    [c, lines],
  );
  const onLink = (a: number, b: number) => {
    const ok = c.lines.some((l) => same(l, [a, b]));
    if (!ok) {
      misses.current++;
      setHelp('Hmm, bu çizgi desende yok. Sağdaki desene bir daha bak.');
      if (misses.current === 3) say('Takıldıysan İpucu düğmesi bir çizgiyi yakıp söndürür.', { key: 'gok-ipucu', mood: 'thinking' });
      return false;
    }
    setHint(null);
    setHelp('');
    if (lines.some((l) => same(l, [a, b]))) return true;
    const nextLines: [number, number][] = [...lines, [a, b]];
    setLines(nextLines);
    if (nextLines.length === c.lines.length) {
      found(`takimyildiz:${c.id}`);
      setTimeout(() => play('discover'), 200);
    }
    return true;
  };
  const showHint = () => {
    const left = c.lines.find((l) => !lines.some((m) => same(l, m)));
    if (!left) return;
    setHint([...left]);
    play('sparkle');
  };

  return (
    <>
      <div className="sky-board panel" data-tour="tahta">
        <StarBoard stars={stars} lines={lines} onLink={onLink} canLink={canLink} chain hint={hint} done={done} aria-label={`${c.nameTr} tahtası`}>
          <text className="sb-ghost" x={BOARD_W / 2} y={BOARD_H / 2 + 120} textAnchor="middle">
            {c.icon}
          </text>
        </StarBoard>
        {done && (
          <div className="sky-title pop-in">
            <h2>
              {c.icon} {c.nameTr}
            </h2>
            <span>{c.latin}</span>
          </div>
        )}
        <p className="sky-help" aria-live="polite">
          {done ? '' : help || 'Yıldızdan yıldıza çizgi çek.'}
        </p>
      </div>
      <aside className="sky-side panel" data-tour="desen">
        <h3>{done ? 'Bulundu!' : 'Bu deseni bul'}</h3>
        <Pattern c={c} lines={lines} />
        {!done ? (
          <>
            <div className="sky-progress">
              <span>
                {lines.length} / {c.lines.length} çizgi
              </span>
              <div className="sky-bar">
                <i style={{ width: `${(lines.length / c.lines.length) * 100}%` }} />
              </div>
            </div>
            <button className="btn" onClick={showHint}>
              💡 İpucu
            </button>
            <p className="note">Sönük yıldızlar kafa karıştırmak için orada. Gerçek gökyüzünde de böyledir!</p>
          </>
        ) : (
          <>
            <p>{c.storyTr}</p>
            <p className="fact">⭐ {c.starFactTr}</p>
            <p className="sky-find">
              <b>👀 Gerçeğini bul:</b> {c.findTr}
            </p>
            <span className="chip">📅 Akşamları: {c.monthsTr}</span>
            <div className="sky-actions">
              <button
                className="btn"
                onClick={() => {
                  setLines([]);
                  play('remove');
                }}
              >
                ↺ Yeniden çiz
              </button>
              <button className="btn btn-green" onClick={onNext}>
                Sıradaki ➜
              </button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}

function Pattern({ c, lines }: { c: Constellation; lines: [number, number][] }) {
  const pts = useMemo(() => projectStars(c.stars, 300, 190, 26), [c]);
  return (
    <svg viewBox="0 0 300 190" className="sky-pattern" role="img" aria-label={`${c.nameTr} deseni`}>
      {c.lines.map((l) => (
        <line
          key={l.join('-')}
          x1={pts[l[0]].x}
          y1={pts[l[0]].y}
          x2={pts[l[1]].x}
          y2={pts[l[1]].y}
          stroke={lines.some((m) => same(l, m)) ? '#63e6be' : '#8f9cff'}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      ))}
      {pts.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={Math.max(3, 6.5 - c.stars[i].mag * 0.8)} fill={TINT[c.stars[i].tint ?? 'beyaz']} />
      ))}
    </svg>
  );
}

const NAME_A = ['Uçan', 'Dans Eden', 'Gözlüklü', 'Uykucu', 'Cesur', 'Kaykaycı', 'Dev', 'Gıdıklanan'];
const NAME_B = ['Kedi', 'Robot', 'Ejderha', 'Pizza', 'Ahtapot', 'Dinozor', 'Penguen', 'Astronot'];
const pickOf = (a: string[]) => a[Math.floor(Math.random() * a.length)];

function OwnSky() {
  const toast = useStore((s) => s.toast);
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e6));
  const [lines, setLines] = useState<[number, number][]>([]);
  const [name, setName] = useState('');
  const [saved, setSaved] = useState(false);
  const stars = useMemo<BoardStar[]>(() => {
    const rnd = seeded(seed);
    const all: BoardStar[] = [];
    let guard = 0;
    while (all.length < 72 && guard++ < 4000) {
      const x = 40 + rnd() * (BOARD_W - 80);
      const y = 40 + rnd() * (BOARD_H - 80);
      if (all.every((s) => Math.hypot(s.x - x, s.y - y) > 64)) {
        all.push({ x, y, r: 2.6 + rnd() ** 2 * 6.4, color: Object.values(TINT)[Math.floor(rnd() * 5)] });
      }
    }
    return all;
  }, [seed]);

  const save = () => {
    const used = [...new Set(lines.flat())];
    emit({
      type: 'custom:saved',
      item: {
        id: `kendi-${Date.now()}`,
        name: name.trim() || `${pickOf(NAME_A)} ${pickOf(NAME_B)}`,
        createdAt: new Date().toISOString(),
        stars: used.map((i) => ({ x: Math.round(stars[i].x), y: Math.round(stars[i].y) })),
        lines: lines.map(([a, b]) => [used.indexOf(a), used.indexOf(b)]),
      },
    });
    play('discover');
    setSaved(true);
    toast('🌌 Takımyıldızın Keşif Defteri’ne yapıştırıldı!');
  };
  const fresh = () => {
    setLines([]);
    setName('');
    setSaved(false);
    setSeed(Math.floor(Math.random() * 1e6));
    play('whoosh');
  };

  return (
    <>
      <div className="sky-board panel" data-tour="tahta">
        <StarBoard
          stars={stars}
          lines={lines}
          done={saved}
          aria-label="Serbest çizim tahtası"
          onLink={(a, b) => {
            if (!lines.some((l) => same(l, [a, b]))) setLines([...lines, [a, b]]);
            return true;
          }}
          onLineClick={
            saved
              ? undefined
              : (i) => {
                  setLines(lines.filter((_, k) => k !== i));
                  play('remove');
                }
          }
        />
        {saved && (
          <div className="sky-title pop-in">
            <h2>✏️ {useStore.getState().save.custom.at(-1)?.name}</h2>
          </div>
        )}
        <p className="sky-help">{saved ? '' : lines.length === 0 ? 'Bu gökyüzünde ne görüyorsun? Yıldızları birleştir!' : 'Silmek için çizginin üstüne tıkla.'}</p>
      </div>
      <aside className="sky-side panel" data-tour="desen">
        <h3>Kendi takımyıldızım</h3>
        <p>Eskiden insanlar yıldızları birleştirip hayvanlar ve kahramanlar hayal ederdi. Şimdi sıra sende!</p>
        {!saved ? (
          <>
            <label className="sky-name">
              <span className="field-label">Adı ne olsun?</span>
              <span className="sky-name-row">
                <input value={name} maxLength={24} placeholder="Uçan Kedi" onChange={(e) => setName(e.target.value)} />
                <button className="btn btn-sm" type="button" title="Bana bir ad bul" onClick={() => setName(`${pickOf(NAME_A)} ${pickOf(NAME_B)}`)}>
                  🎲
                </button>
              </span>
            </label>
            <button className="btn btn-green btn-big" disabled={lines.length < 2} onClick={save}>
              💾 Kaydet
            </button>
            <div className="sky-actions">
              <button className="btn btn-sm" disabled={lines.length === 0} onClick={() => setLines(lines.slice(0, -1))}>
                ↩ Geri al
              </button>
              <button className="btn btn-sm" onClick={fresh}>
                🌌 Başka gökyüzü
              </button>
            </div>
          </>
        ) : (
          <button className="btn btn-primary btn-big" onClick={fresh}>
            Bir tane daha ➜
          </button>
        )}
        <p className="fact">Gökbilimciler bugün tam 88 resmî takımyıldız kullanır. Seninki 89. olabilirdi!</p>
      </aside>
    </>
  );
}
