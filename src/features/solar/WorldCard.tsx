import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ballUrl } from '../../assets';
import { play } from '../../audio/sound';
import { KIND_TR, WORLDS, getWorld, type WorldId } from '../../data/worlds';
import { EARTH_G } from '../../domain/gravity';
import { LANDER_WORLDS } from '../../domain/lander';
import { formatNumber, inPlace } from '../../domain/text';
import { found, useStore } from '../../state/store';
import { WorldStars } from '../../ui/WorldStars';

function sizeText(radiusKm: number): string {
  const km = `${formatNumber(radiusKm * 2, 0)} km`;
  if (radiusKm < 50) return `${km}: bir şehir kadar`;
  const k = radiusKm / 6371;
  if (k > 0.97 && k < 1.03) return km;
  return `${km} · Dünya’nın ${formatNumber(k, k < 0.1 ? 2 : k < 10 ? 1 : 0)} katı`;
}

function gravityText(g: number): string {
  if (g < 0.01) return 'Yok denecek kadar az';
  const k = g / EARTH_G;
  if (k > 0.98 && k < 1.02) return 'Alıştığın kadar';
  return `Dünya’nın ${formatNumber(k, k < 0.1 ? 2 : 1)} katı`;
}

export function WorldCard({ id, onClose, onOpen }: { id: WorldId; onClose: () => void; onOpen: (id: WorldId) => void }) {
  const w = getWorld(id);
  const navigate = useNavigate();
  const solved = useStore((s) => !!s.save.finds[`dunya:${id}:bilmece`]);
  const [picked, setPicked] = useState<number | null>(null);
  const riddle = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [riddleHidden, setRiddleHidden] = useState(false);
  const moons = WORLDS.filter((x) => x.parent === id);
  const rows: [string, string, string][] = [
    ['📏', 'Çapı', sizeText(w.radiusKm)],
    ['📍', w.parent ? 'Nerede?' : 'Güneş’e', w.distanceTr],
    ['🌅', 'Bir günü', w.dayTr],
    ['📅', w.parent ? 'Turu' : 'Bir yılı', w.yearTr],
    ['🌡️', 'Sıcaklık', w.tempTr],
    ['🧲', 'Çekimi', gravityText(w.gravity)],
    ['🌙', id === 'gunes' ? 'Çevresinde' : 'Uydusu', w.moonsTr],
  ];
  const right = solved || picked === w.riddle.answer;

  // Küçük ekranda bilmece aşağıda kalır; görünmüyorsa alttaki düğme oraya götürür
  useEffect(() => {
    const b = body.current;
    const r = riddle.current;
    if (!b || !r || typeof IntersectionObserver === 'undefined') return;
    const o = new IntersectionObserver(([e]) => setRiddleHidden(!e.isIntersecting), { root: b, threshold: 0.5 });
    o.observe(r);
    return () => o.disconnect();
  }, [id]);

  return (
    <aside className="world-card panel" aria-label={w.nameTr} style={{ ['--c' as string]: w.color }}>
      <div className="wc-head">
        <img src={ballUrl(id)} alt="" className={`wc-ball ${id === 'saturn' ? 'wide' : ''}`} draggable={false} />
        <div className="wc-title">
          <h2>{w.nameTr}</h2>
          <span className="chip">
            {KIND_TR[w.kind]} · {w.nickTr}
          </span>
          <WorldStars id={id} />
        </div>
        <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Kapat">
          ✕
        </button>
      </div>
      <div className="wc-body" ref={body}>
        <p className="fact wc-wow">
          <b>Vay be!</b> {w.wowTr}
        </p>
        <dl className="wc-stats">
          {rows.map(([icon, k, v]) => (
            <div key={k}>
              <dt>
                {icon} {k}
              </dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <p>
          <b>🧑‍🚀 Orada olsaydın:</b> {w.visitTr}
        </p>
        <p>
          <b>📖 Biliyor muydun?</b> {w.originTr}
        </p>
        {moons.length > 0 && (
          <div className="wc-moons">
            <b>Uydularına uç:</b>
            {moons.map((m) => (
              <button key={m.id} className="btn btn-sm" onClick={() => onOpen(m.id)}>
                <img src={ballUrl(m.id)} alt="" width={20} height={20} /> {m.nameTr}
              </button>
            ))}
          </div>
        )}
        {w.parent && (
          <button className="btn btn-sm wc-parent" onClick={() => onOpen(w.parent!)}>
            ↩ {getWorld(w.parent).nameTr} kartına dön
          </button>
        )}
        <div ref={riddle} className={`wc-riddle ${right ? 'solved' : ''}`}>
          <b>🧩 Bilmece: {w.riddle.q}</b>
          <div className="wc-options">
            {w.riddle.options.map((o, i) => (
              <button
                key={o}
                className={`btn btn-sm ${right && i === w.riddle.answer ? 'btn-green' : ''} ${!right && picked === i ? 'tried' : ''}`}
                disabled={right && i !== w.riddle.answer}
                onClick={() => {
                  if (right) return;
                  setPicked(i);
                  if (i === w.riddle.answer) found(`dunya:${id}:bilmece`);
                  else play('nope');
                }}
              >
                {o}
              </button>
            ))}
          </div>
          {right && <p className="wc-after">✅ {w.riddle.afterTr}</p>}
          {!right && picked !== null && <p className="wc-after">Hmm, tam değil. Kartı bir daha oku, cevap içinde saklı!</p>}
        </div>
      </div>
      <div className="wc-actions">
        {riddleHidden && !right && (
          <button className="btn btn-green" onClick={() => riddle.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })}>
            🧩 Bilmece
          </button>
        )}
        <button className="btn btn-primary" onClick={() => navigate(`/cekim?dunya=${id}`)}>
          🦘 {inPlace(w.nameTr)} zıpla
        </button>
        {LANDER_WORLDS.some((l) => l.id === id) && (
          <button className="btn" onClick={() => navigate(`/oyunlar/inis?dunya=${id}`)}>
            🛬 İniş yap
          </button>
        )}
        {id === 'ay' && (
          <button className="btn" onClick={() => navigate('/ay')}>
            🌗 Evreleri
          </button>
        )}
      </div>
    </aside>
  );
}
