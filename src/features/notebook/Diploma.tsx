import { createPortal } from 'react-dom';
import { BADGES } from '../../data/badges';
import { CONSTELLATIONS } from '../../data/constellations';
import { FINDS } from '../../data/finds';
import { QUESTS } from '../../data/quests';
import { WORLDS } from '../../data/worlds';
import { countFinds, kpOf, nextRank, rankOf, worldStars } from '../../domain/scoring';
import { formatDate } from '../../domain/text';
import type { SaveData } from '../../domain/types';
import { tr } from '../../i18n/tr';
import { useStore } from '../../state/store';
import { Nova } from '../mascot/Nova';
import './notebook.css';

function Certificate({ save }: { save: SaveData }) {
  const kp = kpOf(save);
  const rank = rankOf(kp);
  const top = nextRank(kp) === null;
  const own = countFinds(save, 'takimyildiz:kendi');
  const stats: [string, string][] = [
    [`${WORLDS.reduce((n, w) => n + worldStars(save, w.id), 0)}/${WORLDS.length * 3}`, 'dünya yıldızı'],
    [`${countFinds(save, 'takimyildiz:') - own}/${CONSTELLATIONS.length}`, 'takımyıldız'],
    [`${Object.keys(save.finds).length}/${FINDS.length}`, 'keşif'],
    [`${Object.keys(save.quests.done).length}/${QUESTS.length}`, 'görev'],
    [`${Object.keys(save.badges).length}/${BADGES.length}`, 'rozet'],
    [String(kp), 'Keşif Puanı'],
  ];
  return (
    <div className={`certificate ${top ? 'top' : ''}`}>
      <div className="cert-inner">
        <div className="cert-nova">
          <Nova mood="happy" size={74} />
        </div>
        <div className="cert-kicker">{tr.appName}</div>
        <h1 className="cert-title">{top ? 'Kaptanlık Diploması' : 'Uzay Kâşifi Belgesi'}</h1>
        <div className="cert-rank">
          {rank.icon} {rank.nameTr}
        </div>
        <p className="cert-text">
          Bu belge, gezegenleri, Ay’ı ve yıldızları merakla inceleyen <b>{save.profile.name}</b> adlı uzay kâşifine verilmiştir.
        </p>
        <div className="cert-stats">
          {stats.map(([v, l]) => (
            <div key={l}>
              <b>{v}</b>
              <span>{l}</span>
            </div>
          ))}
        </div>
        <div className="cert-date">{formatDate(new Date())}</div>
      </div>
    </div>
  );
}

export function Diploma() {
  const save = useStore((s) => s.save);
  const kp = kpOf(save);
  const next = nextRank(kp);
  return (
    <div className="diploma-tab">
      <Certificate save={save} />
      <div className="diploma-actions">
        <p className="dim">{next ? `Sıradaki unvan: ${next.icon} ${next.nameTr}. ${next.minKp - kp} KP kaldı!` : 'En yüksek unvana ulaştın, Kaptan!'}</p>
        <button className="btn btn-primary" onClick={() => window.print()}>
          🖨️ Yazdır
        </button>
      </div>
    </div>
  );
}

/** Yalnız yazdırırken görünen diploma */
export function DiplomaPrint() {
  const save = useStore((s) => s.save);
  return createPortal(
    <div className="print-only">
      <Certificate save={save} />
    </div>,
    document.body,
  );
}
