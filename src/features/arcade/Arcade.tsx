import { Link, useParams } from 'react-router-dom';
import { LANDER_WORLDS } from '../../domain/lander';
import { countFinds } from '../../domain/scoring';
import { QUIZ } from '../../data/quiz';
import { SLING_LEVELS } from '../../data/slingLevels';
import { SORT_GAMES } from '../../data/sorts';
import { useStore } from '../../state/store';
import './arcade.css';
import { Express } from './Express';
import { Landing } from './Landing';
import { Slingshot } from './Slingshot';
import { SortTrain } from './SortTrain';
import { TruthOrTale } from './TruthOrTale';

export default function Arcade() {
  const { oyun } = useParams();
  if (oyun === 'inis') return <Landing />;
  if (oyun === 'sapan') return <Slingshot />;
  if (oyun === 'ekspres') return <Express />;
  if (oyun === 'bilgi') return <TruthOrTale />;
  if (oyun === 'sirala') return <SortTrain />;
  return <Hall />;
}

function Hall() {
  const save = useStore((s) => s.save);
  const starsOf = (prefix: string, ids: string[]) => ids.reduce((n, id) => n + (save.bests[`${prefix}:${id}`] ?? 0), 0);
  const games = [
    { to: 'inis', icon: '🛬', nameTr: 'Yumuşak İniş', textTr: 'İniş aracını beş farklı dünyaya kuş gibi kondur.', tint: '#4d9cf0', prog: `⭐ ${starsOf('inis', LANDER_WORLDS.map((l) => l.id))}/${LANDER_WORLDS.length * 3}` },
    { to: 'sapan', icon: '☄️', nameTr: 'Yörünge Sapanı', textTr: 'Sondayı fırlat, gezegenlerin çekimiyle hedefe savrul.', tint: '#da77f2', prog: `⭐ ${starsOf('sapan', SLING_LEVELS.map((l) => l.id))}/${SLING_LEVELS.length * 3}` },
    { to: 'ekspres', icon: '🚀', nameTr: 'Gezegen Ekspresi', textTr: 'Merkür’den Neptün’e uç, yıldızları topla.', tint: '#ff8a4c', prog: `🏅 ${save.bests['ekspres'] ?? 0} yıldız` },
    { to: 'bilgi', icon: '🕵️', nameTr: 'Doğru mu, Uydurma mı?', textTr: 'Uzay bilgilerindeki uydurmaları yakala.', tint: '#63e6be', prog: `🃏 ${countFinds(save, 'bilgi:')}/${QUIZ.length} kart` },
    { to: 'sirala', icon: '🚂', nameTr: 'Gezegen Treni', textTr: 'Gezegenleri doğru sıraya diz, treni kaldır.', tint: '#ffd43b', prog: `✅ ${countFinds(save, 'sirala:')}/${SORT_GAMES.length} tren` },
  ];
  return (
    <div className="hall" data-tour="salon">
      <h1>Oyun Salonu</h1>
      <div className="hall-grid">
        {games.map((g) => (
          <Link key={g.to} to={`/oyunlar/${g.to}`} className="hall-card panel" style={{ borderColor: g.tint }}>
            <span className="hall-icon">{g.icon}</span>
            <h2 style={{ color: g.tint }}>{g.nameTr}</h2>
            <p>{g.textTr}</p>
            <span className="chip">{g.prog}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
