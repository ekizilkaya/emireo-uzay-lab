import { useEffect, useRef, useState } from 'react';
import { ballUrl } from '../../assets';
import { play } from '../../audio/sound';
import { getWorld, type WorldId } from '../../data/worlds';
import { found } from '../../state/store';

/** Güneş'e ortalama uzaklık (milyon km) */
const STOPS: { id: WorldId; km: number }[] = [
  { id: 'merkur', km: 57.9 },
  { id: 'venus', km: 108.2 },
  { id: 'dunya', km: 149.6 },
  { id: 'mars', km: 227.9 },
  { id: 'jupiter', km: 778.6 },
  { id: 'saturn', km: 1433.5 },
  { id: 'uranus', km: 2872.5 },
  { id: 'neptun', km: 4495 },
];
const KM_PER_MIN = 17.987; // milyon km
const END = STOPS[STOPS.length - 1].km / KM_PER_MIN;

function clock(min: number): string {
  const h = Math.floor(min / 60);
  const m = Math.floor(min % 60);
  const s = Math.floor((min * 60) % 60);
  return h > 0 ? `${h} saat ${m} dakika` : `${m} dakika ${s} saniye`;
}

export function LightTravel() {
  const [min, setMin] = useState(0);
  const [run, setRun] = useState(false);
  const minRef = useRef(0);
  const passed = STOPS.filter((s) => s.km / KM_PER_MIN <= min);
  const last = passed[passed.length - 1];

  useEffect(() => {
    if (!run) return;
    let raf = 0;
    let prev = performance.now();
    let n = STOPS.filter((s) => s.km / KM_PER_MIN <= minRef.current).length;
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      const m = minRef.current;
      // İlk dakikalar yavaş, sonrası giderek hızlı
      const speed = m < 14 ? 2 : Math.min(16, 2 + (m - 14) * 0.5);
      minRef.current = Math.min(END, m + dt * speed);
      setMin(minRef.current);
      const k = STOPS.filter((s) => s.km / KM_PER_MIN <= minRef.current).length;
      if (k > n) {
        n = k;
        play('coin');
      }
      if (minRef.current >= END) {
        setRun(false);
        found('gozluk:isik');
        play('discover');
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [run]);

  const start = () => {
    if (minRef.current >= END) {
      minRef.current = 0;
      setMin(0);
    }
    setRun((r) => !r);
    play('shoot');
  };
  const x = (km: number) => 3 + (km / 4495) * 93;

  return (
    <div className="light">
      <div className="light-head">
        <h2>💡 Işık ne kadar hızlı?</h2>
        <p>Işık bir saniyede Dünya’nın çevresini yedi buçuk kez dolanır. Bakalım Güneş’ten gezegenlere ne kadar sürede varacak!</p>
      </div>
      <div className="light-strip">
        <div className="light-sun" />
        <div className="light-line" />
        <div className="light-beam" style={{ width: `${x(Math.min(4495, min * KM_PER_MIN)) - 3}%` }} />
        {min > 0 && <div className="light-dot" style={{ left: `${x(Math.min(4495, min * KM_PER_MIN))}%` }} />}
        {STOPS.map((s, i) => {
          const on = s.km / KM_PER_MIN <= min;
          return (
            <div key={s.id} className={`light-stop lane-${i < 4 ? i : 4} ${on ? 'on' : ''}`} style={{ left: `${x(s.km)}%` }}>
              <i />
              <span className="light-tag">
                <img src={ballUrl(s.id)} alt="" draggable={false} />
                <b>{getWorld(s.id).nameTr}</b>
                {on && <em>{clock(s.km / KM_PER_MIN)}</em>}
              </span>
            </div>
          );
        })}
      </div>
      <div className="light-foot">
        <button className="btn btn-primary btn-big" onClick={start}>
          {run ? '⏸ Durdur' : min === 0 ? '💡 Işığı yola çıkar' : min >= END ? '🔁 Bir daha' : '▶ Devam'}
        </button>
        <div className="light-clock panel">
          <span className="faint small">Işığın yoldaki süresi</span>
          <b>{clock(min)}</b>
        </div>
        <p className="light-say fact">
          {min >= END
            ? 'Neptün’e 4 saatten fazla sürdü! Aynı yolu bir yolcu uçağıyla gitseydin 570 yıl sürerdi.'
            : last?.id === 'dunya' || last?.id === 'mars'
              ? 'Güneş’i hep 8 dakika önceki hâliyle görürsün. Şu an sönse, 8 dakika haberimiz olmaz!'
              : last
                ? `${getWorld(last.id).nameTr} geçildi. Bak, gezegenler uzaklaştıkça araları nasıl açılıyor!`
                : 'Bu çizgide uzaklıklar gerçek oranında: ilk dört gezegen Güneş’in dibinde, devler çok uzakta.'}
        </p>
      </div>
    </div>
  );
}
