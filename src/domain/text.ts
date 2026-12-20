/** Ondalık ayırıcı virgül, binlik ayırıcı nokta */
export function formatNumber(n: number, maxDecimals = 1): string {
  return n.toLocaleString('tr-TR', { maximumFractionDigits: maxDecimals });
}

export function formatTemp(n: number): string {
  return `${n < 0 ? '−' : ''}${formatNumber(Math.abs(n), 0)} °C`;
}

export function formatDate(d: Date | string, withYear = true): string {
  const date = typeof d === 'string' ? new Date(d) : d;
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', ...(withYear ? { year: 'numeric' } : {}) });
}

/** 37 cm · 2,1 m · 26 m · 3,4 km */
export function formatHeight(m: number): string {
  if (m < 1) return `${formatNumber(m * 100, 0)} cm`;
  if (m < 10) return `${formatNumber(m, 1)} m`;
  if (m < 1000) return `${formatNumber(m, 0)} m`;
  return `${formatNumber(m / 1000, 1)} km`;
}

export function formatDuration(sec: number): string {
  if (sec < 10) return `${formatNumber(sec, 1)} saniye`;
  if (sec < 120) return `${formatNumber(sec, 0)} saniye`;
  return `${formatNumber(sec / 60, 0)} dakika`;
}

/** 14,8 → "14 sa 48 dk" */
export function formatHours(h: number): string {
  let hh = Math.floor(h);
  let mm = Math.round((h - hh) * 60);
  if (mm === 60) {
    hh += 1;
    mm = 0;
  }
  return mm === 0 ? `${hh} sa` : `${hh} sa ${mm} dk`;
}

/** Bulunma eki: "Mars’ta", "Jüpiter’de", "Ay’da" */
export function inPlace(name: string): string {
  const low = name.toLocaleLowerCase('tr-TR');
  const vowels = low.match(/[aıoueiöü]/g) ?? ['e'];
  const back = 'aıou'.includes(vowels[vowels.length - 1]);
  const hard = 'fstkçşhp'.includes(low.slice(-1));
  return `${name}’${hard ? 't' : 'd'}${back ? 'a' : 'e'}`;
}
