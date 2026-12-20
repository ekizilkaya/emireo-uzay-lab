import type { Mood } from '../../state/store';

/** Nova: cam kasklı, çanak antenli küçük uzay robotu; Mol'ün uzaydaki kuzeni (özgün çizim) */
export function Nova({ mood = 'neutral', size = 56 }: { mood?: Mood; size?: number }) {
  const mouth = {
    neutral: <path d="M27 42 q5 2.5 10 0" stroke="#0b0e2a" strokeWidth="2.3" fill="none" strokeLinecap="round" />,
    happy: <path d="M25.5 40 q6.5 8 13 0 z" fill="#0b0e2a" />,
    surprised: <circle cx="32" cy="42" r="3" fill="#0b0e2a" />,
    thinking: <path d="M28 42.5 h8" stroke="#0b0e2a" strokeWidth="2.3" strokeLinecap="round" />,
  }[mood];
  const dx = mood === 'thinking' ? 1.5 : 0;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      {/* çanak anten */}
      <path d="M41 11 L46 5" stroke="#c9b6ff" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M42.5 2.5 a6 6 0 0 0 8 6.5 z" fill="#e5dbff" stroke="#9775fa" strokeWidth="1.5" />
      <circle cx="49.5" cy="3.4" r="1.8" fill="#ffd43b" className="nova-light" />
      {/* sırt çantası */}
      <rect x="5" y="33" width="54" height="19" rx="8" fill="#5f3dc4" />
      {/* gövde */}
      <path d="M17 46 h30 v7 a8 8 0 0 1 -8 8 h-14 a8 8 0 0 1 -8 -8 z" fill="#f1f3ff" stroke="#b197fc" strokeWidth="2" />
      <circle cx="28" cy="56" r="1.8" fill="#ff8787" />
      <circle cx="34" cy="56" r="1.8" fill="#63e6be" />
      {/* kask */}
      <circle cx="32" cy="31" r="21" fill="#f1f3ff" stroke="#b197fc" strokeWidth="2" />
      <rect x="15.5" y="19" width="33" height="27" rx="13" fill="#d0bfff" stroke="#7048e8" strokeWidth="2" />
      {mood === 'happy' ? (
        <>
          <path d="M21.5 33 q3.2 -4.2 6.4 0" stroke="#0b0e2a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M36 33 q3.2 -4.2 6.4 0" stroke="#0b0e2a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx={25 + dx} cy={mood === 'thinking' ? 31 : 32} r={mood === 'surprised' ? 3.8 : 3} fill="#0b0e2a" />
          <circle cx={39 + dx} cy={mood === 'thinking' ? 31 : 32} r={mood === 'surprised' ? 3.8 : 3} fill="#0b0e2a" />
          <circle cx={26 + dx} cy="30.8" r="1" fill="#fff" />
          <circle cx={40 + dx} cy="30.8" r="1" fill="#fff" />
        </>
      )}
      {mouth}
      <circle cx="20.5" cy="38.5" r="2.2" fill="#ffa8a8" opacity="0.85" />
      <circle cx="43.5" cy="38.5" r="2.2" fill="#ffa8a8" opacity="0.85" />
      {/* cam parlaması */}
      <path d="M19 27 a12 10 0 0 1 8 -6" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0.8" />
    </svg>
  );
}
