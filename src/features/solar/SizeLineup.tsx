import { useEffect, useState } from 'react';
import { ballUrl } from '../../assets';
import { play } from '../../audio/sound';
import { getWorld, type WorldId } from '../../data/worlds';
import { found } from '../../state/store';

/** Dünya çapı = 1 */
const ROW: { id: WorldId; d: number; fitTr: string }[] = [
  { id: 'merkur', d: 0.38, fitTr: 'Dünya’nın içine 18 tane Merkür sığar.' },
  { id: 'venus', d: 0.95, fitTr: 'Neredeyse Dünya’nın ikizi: boyu hemen hemen aynı.' },
  { id: 'dunya', d: 1, fitTr: 'İşte evimiz! Diğerlerini bununla karşılaştır.' },
  { id: 'mars', d: 0.53, fitTr: 'Boyu Dünya’nın yarısı. İçimize 6 Mars sığar.' },
  { id: 'jupiter', d: 11.2, fitTr: 'Yan yana 11 Dünya! İçine ise 1.300’den fazla Dünya sığar.' },
  { id: 'saturn', d: 9.4, fitTr: 'Halkasız hâliyle yan yana 9 Dünya. İçine 760 Dünya sığar.' },
  { id: 'uranus', d: 4, fitTr: 'Yan yana 4 Dünya, içine 63 Dünya.' },
  { id: 'neptun', d: 3.9, fitTr: 'Uranüs’ün ikizi gibi: içine 58 Dünya sığar.' },
];
/** Satürn resminde kürenin genişliğe oranı (kalanı halka) */
const SATURN_BALL = 0.407;

export function SizeLineup({ onOpen }: { onOpen: (id: WorldId) => void }) {
  const [sel, setSel] = useState<WorldId | 'gunes'>('jupiter');
  const item = ROW.find((r) => r.id === sel);
  useEffect(() => {
    found('gozluk:boy');
  }, []);

  return (
    <div className="lineup">
      <div className="lineup-row">
        <button className="lineup-sun" onClick={() => { setSel('gunes'); play('click'); }} aria-label="Güneş">
          <span>Güneş</span>
        </button>
        {ROW.map((r) => {
          const w = r.id === 'saturn' ? r.d / SATURN_BALL : r.d;
          const earths = r.d > 1.5 ? Math.floor(r.d) : 0;
          return (
            <button
              key={r.id}
              className={`lineup-item ${sel === r.id ? 'on' : ''}`}
              onClick={() => {
                setSel(r.id);
                play('click');
              }}
            >
              <span className="lineup-ball" style={{ width: `calc(var(--u) * ${w})` }}>
                <img src={ballUrl(r.id)} alt="" draggable={false} />
                {sel === r.id && earths > 0 && (
                  <span className="lineup-earths" style={{ width: `calc(var(--u) * ${r.d})` }}>
                    {Array.from({ length: earths }, (_, i) => (
                      <img key={i} src={ballUrl('dunya')} alt="" style={{ animationDelay: `${i * 60}ms` }} />
                    ))}
                  </span>
                )}
              </span>
              <span className="lineup-name">{getWorld(r.id).nameTr}</span>
            </button>
          );
        })}
      </div>
      <div className="lineup-info panel">
        <h2>{sel === 'gunes' ? 'Güneş' : getWorld(sel).nameTr}</h2>
        <p>{item ? item.fitTr : 'Yan yana 109 Dünya! O kadar büyük ki buraya sadece kenarı sığdı. İçine 1 milyondan fazla Dünya girer.'}</p>
        <button className="btn btn-primary" onClick={() => onOpen(sel)}>
          Kartını aç
        </button>
        <span className="note">Boylar gerçek oranında, aralarındaki uzaklıklar değil.</span>
      </div>
    </div>
  );
}
