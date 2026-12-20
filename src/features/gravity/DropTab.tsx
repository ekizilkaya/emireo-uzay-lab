import { useEffect, useRef, useState } from 'react';
import { play } from '../../audio/sound';
import type { World } from '../../data/worlds';
import { DROP_HEIGHT, DROP_ITEMS, dropTrack, type DropId, type DropTrack } from '../../domain/gravity';
import { formatDuration, formatNumber, inPlace } from '../../domain/text';
import { found, useStore } from '../../state/store';
import { useCanvas } from '../../ui/useCanvas';
import { GROUND_PX, paintLabel, paintWorld } from './gravityPaint';

const item = (id: DropId) => DROP_ITEMS.find((d) => d.id === id)!;
const MAX_PLAY = 7;

function airText(air: number): string {
  if (air < 0.001) return 'Hava yok';
  if (air < 0.1) return 'Hava çok ince';
  if (air < 0.8) return 'Hava ince';
  if (air < 2) return 'Alıştığın hava';
  return `Dünya’dan ${formatNumber(air / 1.225, 0)} kat kalın hava`;
}

export function DropTab({ world }: { world: World }) {
  const say = useStore((s) => s.say);
  const [pair, setPair] = useState<[DropId, DropId]>(['cekic', 'tuy']);
  const [run, setRun] = useState(false);
  const [out, setOut] = useState<{ title: string; text: string } | null>(null);
  const sim = useRef<{ t0: number; tracks: [DropTrack, DropTrack]; speed: number; landed: [boolean, boolean] } | null>(null);

  useEffect(() => {
    sim.current = null;
    setOut(null);
    setRun(false);
  }, [world, pair]);

  const drop = () => {
    const tracks: [DropTrack, DropTrack] = [dropTrack(item(pair[0]), world.gravity, world.air), dropTrack(item(pair[1]), world.gravity, world.air)];
    const longest = Math.max(0.5, ...tracks.map((x) => (x.floats ? 0 : x.time)));
    sim.current = { t0: performance.now(), tracks, speed: Math.max(1, longest / MAX_PLAY), landed: [false, false] };
    setOut(null);
    setRun(true);
    play('whoosh');
  };

  const finish = () => {
    const [a, b] = sim.current!.tracks;
    const [ia, ib] = [item(pair[0]), item(pair[1])];
    const tools = pair.includes('cekic') && pair.includes('tuy');
    setRun(false);
    if (a.floats || b.floats) {
      found('deney:ucan-balon');
      setOut({ title: 'Balon yükseldi!', text: 'Buradaki hava çok kalın. Balon, suya batırılıp bırakılan bir top gibi yukarı çıktı.' });
      play('discover');
      return;
    }
    const gap = Math.abs(a.time - b.time) / Math.max(a.time, b.time);
    if (gap >= 0.03) {
      const [first, second] = a.time < b.time ? [ia, ib] : [ib, ia];
      if (world.air > 0.001) found('deney:havali');
      setOut({
        title: `Önce ${first.nameTr.toLocaleLowerCase('tr-TR')} düştü!`,
        text: `${second.nameTr} ancak ${formatDuration(Math.max(a.time, b.time))} sonra indi. Onu yavaşlatan çekim değil, hava.`,
      });
    } else if (world.air < 0.001) {
      if (tools) found('deney:havasiz');
      setOut({ title: 'İkisi de aynı anda!', text: `Süre: ${formatDuration(a.time)}. Hava yoksa ağır da hafif de aynı hızda düşer.` });
      if (tools && world.id === 'ay') say('1971’de astronot David Scott bu deneyi Ay’da gerçekten yaptı!', { key: 'scott', mood: 'happy' });
    } else {
      setOut({ title: 'Neredeyse aynı anda!', text: `Süre: ${formatDuration(a.time)}. Hava bu ikisini pek yavaşlatamadı.` });
    }
  };

  const cv = useCanvas((g, w, h, _dt, t) => {
    const s = sim.current;
    paintWorld(g, w, h, world, t);
    const gy = h - GROUND_PX;
    const px = (gy - 150) / DROP_HEIGHT;
    const top = gy - DROP_HEIGHT * px;
    const cx = w / 2;
    // Kule
    g.strokeStyle = 'rgba(210,218,255,.75)';
    g.lineWidth = 5;
    g.beginPath();
    for (const d of [-1, 1]) {
      g.moveTo(cx + d * 26, gy);
      g.lineTo(cx + d * 14, top - 8);
    }
    g.stroke();
    g.lineWidth = 2;
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      g.moveTo(cx - (26 - 1.5 * i), gy - (i / 8) * (gy - top));
      g.lineTo(cx + (26 - 1.5 * (i + 1)), gy - ((i + 1) / 8) * (gy - top));
    }
    g.stroke();
    g.fillStyle = '#7c8cff';
    g.fillRect(cx - 100, top - 12, 200, 9);
    for (let m = 1; m <= DROP_HEIGHT; m++) paintLabel(g, `${m} m`, 34, gy - m * px + 6, '#fff', 15);
    const real = s ? (performance.now() - s.t0) / 1000 : 0;
    const q = s ? real * s.speed : 0;
    for (const i of [0, 1] as const) {
      const it = item(pair[i]);
      const x = cx + (i ? 130 : -130);
      const tr = s?.tracks[i];
      const y = !tr ? DROP_HEIGHT : tr.floats ? DROP_HEIGHT + Math.min(0.8, real * 0.3) : tr.heightAt(q);
      const fallen = !!tr && !tr.floats && q >= tr.time;
      if (s && fallen && !s.landed[i]) {
        s.landed[i] = true;
        play('land');
      }
      // Açılan kapak
      g.save();
      g.translate(cx + (i ? 100 : -100), top - 8);
      g.rotate(s ? (i ? 1.2 : -1.2) : 0);
      g.fillStyle = '#ffd43b';
      g.fillRect(i ? 0 : -60, 0, 60, 6);
      g.restore();
      g.save();
      g.translate(x, gy - y * px);
      if (it.id === 'tuy' && tr && !fallen && world.air > 0.1) g.rotate(Math.sin(real * 5) * 0.5);
      g.font = "46px 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif";
      g.textAlign = 'center';
      g.textBaseline = 'alphabetic';
      g.fillStyle = '#111';
      g.fillText(it.icon, 0, -10);
      g.restore();
      if (tr && !tr.floats) paintLabel(g, `${formatNumber(Math.min(q, tr.time), 1)} sn`, x, gy + 34, fallen ? '#63e6be' : '#fff', 18);
    }
    if (s && s.speed > 1.15) paintLabel(g, `⏩ ${formatNumber(s.speed, 1)} kat hızlı gösterim`, cx, 30, '#fff', 18);
    if (s && run && s.tracks.every((tr) => (tr.floats ? real > 3.5 : q > tr.time + 0.3 * s.speed))) finish();
  });

  return (
    <>
      <div className="grav-view panel">
        <canvas ref={cv} className="fill-canvas" role="img" aria-label={`${inPlace(world.nameTr)} düşürme kulesi`} />
      </div>
      <aside className="grav-side panel">
        <h2>{world.nameTr}</h2>
        <span className="chip grav-air">💨 {airText(world.air)}</span>
        {([0, 1] as const).map((i) => (
          <div key={i}>
            <h3>
              {i ? 'Sağdaki' : 'Soldaki'}: {item(pair[i]).nameTr}
            </h3>
            <div className="drop-items">
              {DROP_ITEMS.map((d) => (
                <button
                  key={d.id}
                  className={`btn btn-sm ${pair[i] === d.id ? 'active' : ''}`}
                  title={d.nameTr}
                  aria-label={d.nameTr}
                  disabled={run || pair[1 - i] === d.id}
                  onClick={() => {
                    setPair(i ? [pair[0], d.id] : [d.id, pair[1]]);
                    play('tick');
                  }}
                >
                  {d.icon}
                </button>
              ))}
            </div>
          </div>
        ))}
        <button className="btn btn-primary btn-big" disabled={run} onClick={drop}>
          ⬇️ Bırak!
        </button>
        <div className="grav-result tall" aria-live="polite">
          {out ? (
            <>
              <b className="big">{out.title}</b>
              <span>{out.text}</span>
            </>
          ) : (
            <span className="dim">Sence hangisi önce yere değer? Önce tahmin et, sonra bırak!</span>
          )}
        </div>
      </aside>
    </>
  );
}
