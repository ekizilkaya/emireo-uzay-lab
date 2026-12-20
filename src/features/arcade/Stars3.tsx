export function Stars3({ n, big = false }: { n: number; big?: boolean }) {
  return (
    <span className={`stars stars3 ${big ? 'big' : ''}`} role="img" aria-label={`${n} yıldız`}>
      {[1, 2, 3].map((i) => (
        <span key={i} className={i <= n ? '' : 'off'}>
          ⭐
        </span>
      ))}
    </span>
  );
}
