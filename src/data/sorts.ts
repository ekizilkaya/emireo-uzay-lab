/** Gezegen Treni: sıralama soruları. `order` doğru sıradır (soldan sağa), `value` çözülünce görünür. */
import type { WorldId } from './worlds';

export interface SortGame {
  id: 'uzaklik' | 'buyukluk' | 'sicaklik' | 'gun';
  icon: string;
  titleTr: string;
  askTr: string;
  leftTr: string;
  rightTr: string;
  order: [WorldId, string][];
  doneTr: string;
}

export const SORT_GAMES: SortGame[] = [
  {
    id: 'uzaklik', icon: '📏', titleTr: 'Yakından uzağa', askTr: 'Gezegenleri Güneş’e yakınlığına göre diz.', leftTr: 'En yakın', rightTr: 'En uzak',
    order: [['merkur', '58 milyon km'], ['venus', '108 milyon km'], ['dunya', '150 milyon km'], ['mars', '228 milyon km'], ['jupiter', '778 milyon km'], ['saturn', '1,4 milyar km'], ['uranus', '2,9 milyar km'], ['neptun', '4,5 milyar km']],
    doneTr: 'İlk dördü kayalık ve küçük, son dördü dev. Aralarında asteroit kuşağı var!',
  },
  {
    id: 'buyukluk', icon: '🏐', titleTr: 'Küçükten büyüğe', askTr: 'En küçüğü sola, en büyüğü sağa koy.', leftTr: 'En küçük', rightTr: 'En büyük',
    order: [['merkur', '4.879 km'], ['mars', '6.779 km'], ['venus', '12.104 km'], ['dunya', '12.742 km'], ['neptun', '49.244 km'], ['uranus', '50.724 km'], ['saturn', '116.460 km'], ['jupiter', '139.820 km']],
    doneTr: 'Venüs neredeyse Dünya’nın ikizi. Jüpiter’in içine ise 1.300 Dünya sığar!',
  },
  {
    id: 'sicaklik', icon: '🌡️', titleTr: 'Soğuktan sıcağa', askTr: 'En soğuğu sola, en sıcağı sağa koy. Ortalama sıcaklık sayılır.', leftTr: 'En soğuk', rightTr: 'En sıcak',
    order: [['neptun', '−200 °C'], ['uranus', '−195 °C'], ['saturn', '−140 °C'], ['jupiter', '−110 °C'], ['mars', '−65 °C'], ['dunya', '15 °C'], ['merkur', '167 °C'], ['venus', '465 °C']],
    doneTr: 'Venüs, Merkür’den uzak ama daha sıcak: kalın havası ısıyı battaniye gibi tutuyor.',
  },
  {
    id: 'gun', icon: '⏰', titleTr: 'Kısa günden uzun güne', askTr: 'Bir gündüz ve bir gece toplam ne kadar sürüyor? En kısa gün sola!', leftTr: 'En kısa gün', rightTr: 'En uzun gün',
    order: [['jupiter', '10 saat'], ['saturn', '10 saat 42 dk'], ['neptun', '16 saat'], ['uranus', '17 saat'], ['dunya', '24 saat'], ['mars', '24 saat 37 dk'], ['venus', '117 Dünya günü'], ['merkur', '176 Dünya günü']],
    doneTr: 'Devler topaç gibi hızlı dönüyor. Merkür’de ise bir gün, iki Merkür yılı sürüyor!',
  },
];
