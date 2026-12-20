/** Yaklaşan gök olayları: her yıl tekrarlayan göktaşı yağmurları + tarihi belli özel olaylar */
import { formatDate } from '../domain/text';

export interface SkyEvent {
  icon: string;
  titleTr: string;
  whenTr: string;
  textTr: string;
  date: Date;
}

/** En yoğun gece (ay 1–12) */
const YEARLY: { month: number; day: number; icon: string; titleTr: string; textTr: string }[] = [
  { month: 1, day: 3, icon: '🌠', titleTr: 'Quadrantid göktaşı yağmuru', textTr: 'Kısa ama yoğun. Sıkı giyin!' },
  { month: 4, day: 22, icon: '🌠', titleTr: 'Lyrid göktaşı yağmuru', textTr: 'Çalgı takımyıldızının yönünden gelir gibi görünür.' },
  { month: 8, day: 12, icon: '🌠', titleTr: 'Perseid göktaşı yağmuru', textTr: 'Yaz tatilinin en güzel gösterisi: bir battaniye ser, sırtüstü uzan.' },
  { month: 10, day: 21, icon: '🌠', titleTr: 'Orionid göktaşı yağmuru', textTr: 'Bu kayan yıldızlar, Halley kuyruklu yıldızının bıraktığı tozlar!' },
  { month: 12, day: 14, icon: '🌠', titleTr: 'Geminid göktaşı yağmuru', textTr: 'Yılın en bol göktaşı yağmurlarından biri.' },
];

const SPECIAL: { date: string; icon: string; titleTr: string; textTr: string }[] = [
  { date: '2027-08-02', icon: '🌘', titleTr: 'Parçalı Güneş tutulması', textTr: 'Türkiye’den görülecek. Özel tutulma gözlüğünü önceden hazırla!' },
  { date: '2061-07-28', icon: '☄️', titleTr: 'Halley geri dönüyor', textTr: 'Biraz sabır…' },
];

export function upcomingEvents(from: Date, count: number): SkyEvent[] {
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate()).getTime();
  const list: SkyEvent[] = [];
  for (const y of YEARLY) {
    let d = new Date(from.getFullYear(), y.month - 1, y.day);
    if (d.getTime() < start) d = new Date(from.getFullYear() + 1, y.month - 1, y.day);
    list.push({ ...y, date: d, whenTr: `${formatDate(d)} gecesi` });
  }
  for (const s of SPECIAL) {
    const d = new Date(`${s.date}T12:00:00`);
    if (d.getTime() >= start) list.push({ ...s, date: d, whenTr: formatDate(d) });
  }
  list.sort((a, b) => a.date.getTime() - b.date.getTime());
  const near = list.slice(0, count);
  // Özel olaylar uzakta da olsa listede dursun
  const special = list.find((e) => e.icon === '🌘');
  return special && !near.includes(special) ? [...near.slice(0, count - 1), special] : near;
}
