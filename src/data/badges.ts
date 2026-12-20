/** Rozetler */
import { LANDER_WORLDS } from '../domain/lander';
import type { Condition } from '../domain/types';
import { SLING_LEVELS } from './slingLevels';

export interface Badge {
  id: string;
  nameTr: string;
  howTr: string;
  icon: string;
  condition: Condition;
}

const f = (id: string): Condition => ({ type: 'found', id });
const all = (ids: string[]): Condition => ({ type: 'all', of: ids.map(f) });
const count = (prefix: string, min: number, suffix?: string): Condition => ({ type: 'foundCount', prefix, min, suffix });
const PLANET_IDS = ['merkur', 'venus', 'dunya', 'mars', 'jupiter', 'saturn', 'uranus', 'neptun'];

export const BADGES: Badge[] = [
  { id: 'b01', nameTr: 'Uzay Çırağı', icon: '🌱', howTr: 'Tanıtımı tamamla ya da ilk dünyanı incele.',
    condition: { type: 'any', of: [{ type: 'tutorialDone' }, count('dunya:', 1, ':incele')] } },
  { id: 'b02', nameTr: 'Gezegen Dostu', icon: '🪐', howTr: 'Sekiz gezegenin hepsini incele.',
    condition: all(PLANET_IDS.map((w) => `dunya:${w}:incele`)) },
  { id: 'b03', nameTr: 'Galileo’nun Gözü', icon: '🔭', howTr: 'Jüpiter’in dört büyük uydusunu incele.',
    condition: all(['io', 'europa', 'ganymede', 'callisto'].map((w) => `dunya:${w}:incele`)) },
  { id: 'b04', nameTr: 'Dünya Koleksiyoncusu', icon: '🗂️', howTr: '20 dünyanın hepsini incele.', condition: count('dunya:', 20, ':incele') },
  { id: 'b05', nameTr: 'Bilmece Çözücü', icon: '🧩', howTr: '20 dünyanın bilmecesini çöz.', condition: count('dunya:', 20, ':bilmece') },
  { id: 'b06', nameTr: 'Zıp Zıp Astronot', icon: '🦘', howTr: '10 farklı dünyada zıpla.', condition: count('dunya:', 10, ':zipla') },
  { id: 'b07', nameTr: 'Ay Takvimi', icon: '🌗', howTr: 'Ay’ın sekiz evresini topla.', condition: count('evre:', 8) },
  { id: 'b08', nameTr: 'Tutulma Avcısı', icon: '🌑', howTr: 'Beş tutulma türünün hepsini gör.', condition: count('tutulma:', 5) },
  { id: 'b09', nameTr: 'Mevsim Ustası', icon: '🍂', howTr: 'Dört mevsimi ve mevsimsiz Dünya’yı bul.', condition: count('mevsim:', 5) },
  { id: 'b10', nameTr: 'Gerçek Gözlemci', icon: '👀', howTr: 'Dışarı çıkıp gerçek Ay’a bak.', condition: f('gece:bakti') },
  { id: 'b11', nameTr: 'Yıldız Çizeri', icon: '✏️', howTr: '5 takımyıldız tamamla.', condition: count('takimyildiz:', 5) },
  { id: 'b12', nameTr: 'Gökyüzü Ressamı', icon: '🎨', howTr: '13 takımyıldızı ve kendininkini tamamla.', condition: count('takimyildiz:', 14) },
  { id: 'b13', nameTr: 'Yıldız Ustası', icon: '🌟', howTr: 'Beş yıldız sonunun hepsini gör.', condition: count('kader:', 5) },
  { id: 'b14', nameTr: 'Galileo’nun Çırağı', icon: '🪶', howTr: 'Havasız bir dünyada çekiç ve tüyü birlikte bırak.', condition: f('deney:havasiz') },
  { id: 'b15', nameTr: 'Roket Mühendisi', icon: '🚀', howTr: 'Yörüngeye, Ay’a ve Mars’a ulaş.', condition: all(['roket:yorunge', 'roket:ay', 'roket:mars']) },
  { id: 'b16', nameTr: 'Fil Taşıyıcı', icon: '🐘', howTr: 'Bir fili yörüngeye çıkar.', condition: f('roket:fil') },
  { id: 'b17', nameTr: 'Yumuşak İniş', icon: '🛬', howTr: 'Beş dünyanın hepsine in.', condition: count('inis:', 5) },
  { id: 'b18', nameTr: 'Tüy Gibi', icon: '🪽', howTr: 'Beş dünyanın hepsinde 3 yıldızlı iniş yap.',
    condition: { type: 'all', of: LANDER_WORLDS.map((l): Condition => ({ type: 'best', id: `inis:${l.id}`, min: 3 })) } },
  { id: 'b19', nameTr: 'Sapan Şampiyonu', icon: '☄️', howTr: '10 sapan bölümünün hepsini geç.', condition: count('sapan:', SLING_LEVELS.length) },
  { id: 'b20', nameTr: 'Yıldız Toplayıcı', icon: '✨', howTr: 'Gezegen Ekspresi’nde 60 yıldız topla.', condition: { type: 'best', id: 'ekspres', min: 60 } },
  { id: 'b21', nameTr: 'Uydurma Dedektifi', icon: '🕵️', howTr: 'Art arda 10 kartı doğru bil.', condition: { type: 'best', id: 'bilgi-seri', min: 10 } },
  { id: 'b22', nameTr: 'Gezegen Treni Şefi', icon: '🚂', howTr: 'Dört sıralamanın hepsini tamamla.', condition: count('sirala:', 4) },
  { id: 'b23', nameTr: 'Görev Avcısı', icon: '🎯', howTr: '25 görev tamamla.', condition: { type: 'questsDoneCount', min: 25 } },
  { id: 'b24', nameTr: 'Galaksi Kaptanı', icon: '👑', howTr: '“Galaksi Kaptanı” unvanına ulaş.', condition: { type: 'rankReached', rank: 'kaptan' } },
];

export function getBadge(id: string): Badge | undefined {
  return BADGES.find((b) => b.id === id);
}
