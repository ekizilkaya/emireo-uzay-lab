import { useCallback, useEffect, useMemo, useState } from 'react';
import { play } from '../../audio/sound';
import { QUIZ } from '../../data/quiz';
import { shuffle } from '../../domain/random';
import { best, found, useStore } from '../../state/store';
import { GameBar } from './GameBar';

/** Önce henüz bilinmeyen kartlar, sonra ötekiler */
function deck(finds: Record<string, string>, avoid?: string) {
  const fresh = shuffle(QUIZ.filter((q) => !finds[`bilgi:${q.id}`]));
  const known = shuffle(QUIZ.filter((q) => finds[`bilgi:${q.id}`]));
  const all = [...fresh, ...known];
  if (avoid && all[0].id === avoid) all.push(all.shift()!);
  return all;
}

export function TruthOrTale() {
  const finds = useStore((s) => s.save.finds);
  const record = useStore((s) => s.save.bests['bilgi-seri'] ?? 0);
  const [cards, setCards] = useState(() => deck(useStore.getState().save.finds));
  const [i, setI] = useState(0);
  const [answer, setAnswer] = useState<boolean | null>(null);
  const [streak, setStreak] = useState(0);
  const card = cards[i];
  const ok = answer === card.truth;
  const known = useMemo(() => QUIZ.filter((q) => finds[`bilgi:${q.id}`]).length, [finds]);

  const pick = useCallback(
    (a: boolean) => {
      if (answer !== null) return;
      setAnswer(a);
      if (a === card.truth) {
        const n = streak + 1;
        setStreak(n);
        found(`bilgi:${card.id}`);
        best('bilgi-seri', n);
        play(n % 5 === 0 ? 'discover' : 'star');
      } else {
        setStreak(0);
        play('nope');
      }
    },
    [answer, card, streak],
  );
  const next = useCallback(() => {
    setAnswer(null);
    play('card');
    if (i + 1 < cards.length) setI(i + 1);
    else {
      setCards(deck(useStore.getState().save.finds, card.id));
      setI(0);
    }
  }, [i, cards, card]);

  useEffect(() => {
    const kd = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === 'ArrowLeft') pick(true);
      else if (e.code === 'ArrowRight' && answer === null) pick(false);
      else if (e.code === 'ArrowRight') next();
    };
    window.addEventListener('keydown', kd);
    return () => window.removeEventListener('keydown', kd);
  }, [pick, next, answer]);

  return (
    <div className="game-page">
      <GameBar icon="🕵️" title="Doğru mu, Uydurma mı?">
        <span className="chip express-chip">🔥 Seri: {streak}</span>
        <span className="chip">🏅 En uzun: {record}</span>
        <span className="chip">
          🃏 {known}/{QUIZ.length} kart
        </span>
      </GameBar>
      <div className="quiz-view panel">
        <div key={card.id} className={`quiz-card ${answer !== null ? (ok ? 'ok' : 'hmm') : ''}`}>
          <span className="quiz-icon">{card.icon}</span>
          <p className="quiz-text">{card.textTr}</p>
          {answer !== null && (
            <div className="quiz-why pop-in" aria-live="polite">
              <b>{ok ? (card.truth ? 'Evet, doğru!' : 'Evet, uydurma!') : card.truth ? 'Hmm… Bu aslında doğru!' : 'Hmm… Bu uydurmaydı!'}</b>
              <p>{card.whyTr}</p>
            </div>
          )}
        </div>
        <div className="quiz-btns">
          {answer === null ? (
            <>
              <button className="btn btn-green btn-big" onClick={() => pick(true)}>
                ✅ Doğru
              </button>
              <button className="btn btn-primary btn-big" onClick={() => pick(false)}>
                🤥 Uydurma
              </button>
            </>
          ) : (
            <button className="btn btn-big" onClick={next} autoFocus>
              Sıradaki kart ➜
            </button>
          )}
        </div>
        <div className="quiz-flames" aria-hidden>
          {Array.from({ length: 10 }, (_, k) => (
            <span key={k} className={k < streak ? 'on' : ''}>
              🔥
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
