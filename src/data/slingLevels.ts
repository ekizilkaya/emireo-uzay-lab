/** Yörünge Sapanı bölümleri. Testler her bölümün 3 yıldızla çözülebildiğini kaba kuvvetle doğrular. */
import type { Level } from '../domain/orbit';

export const SLING_LEVELS: Level[] = [
  {
    id: '1', nameTr: 'İlk Atış', tipTr: 'Sondayı geriye çek ve bırak, sapan gibi! Halkaya ulaştır.',
    start: { x: 130, y: 300 }, bodies: [],
    stars: [{ x: 330, y: 297 }, { x: 506, y: 294 }, { x: 680, y: 292 }], goal: { type: 'halka', x: 860, y: 300, r: 46 },
  },
  {
    id: '2', nameTr: 'Çekim Virajı', tipTr: 'Gezegen sondanı kendine çeker. Biraz yukarı nişan al, yol kendiliğinden kıvrılsın.',
    start: { x: 120, y: 420 }, bodies: [{ x: 500, y: 430, r: 52, gm: 5.2e6, look: 'mars' }],
    stars: [{ x: 260, y: 238 }, { x: 509, y: 164 }, { x: 735, y: 264 }], goal: { type: 'halka', x: 880, y: 420, r: 46 },
  },
  {
    id: '3', nameTr: 'Köşeyi Dön', tipTr: 'Hedef gezegenin arkasında. Çekim seni oraya savurabilir!',
    start: { x: 130, y: 140 }, bodies: [{ x: 560, y: 300, r: 60, gm: 1.15e7, look: 'neptun' }],
    stars: [{ x: 251, y: 83 }, { x: 442, y: 83 }, { x: 655, y: 277 }], goal: { type: 'halka', x: 470, y: 520, r: 46 },
  },
  {
    id: '4', nameTr: 'Uydu Ol', tipTr: 'Ne çok yavaş (düşersin) ne çok hızlı (kaçarsın). Dünya’nın çevresinde bir tur at!',
    start: { x: 500, y: 110 }, bodies: [{ x: 500, y: 300, r: 62, gm: 7.6e6, look: 'dunya' }],
    stars: [{ x: 690, y: 300 }, { x: 500, y: 490 }, { x: 310, y: 300 }], goal: { type: 'yorunge', body: 0, turns: 1 },
  },
  {
    id: '5', nameTr: 'İki Gezegen Arası', tipTr: 'İki çekim birbirini dengeler. Tam ortadan mı geçsen, etraftan mı?',
    start: { x: 110, y: 300 },
    bodies: [{ x: 460, y: 170, r: 50, gm: 6.5e6, look: 'venus' }, { x: 620, y: 430, r: 50, gm: 6.5e6, look: 'mars' }],
    stars: [{ x: 217, y: 335 }, { x: 436, y: 323 }, { x: 706, y: 226 }], goal: { type: 'halka', x: 880, y: 180, r: 44 },
  },
  {
    id: '6', nameTr: 'Ay Yolu', tipTr: 'Ay yerinde durmuyor! Biraz bekleyip doğru anda fırlat.',
    start: { x: 130, y: 480 },
    bodies: [
      { x: 520, y: 300, r: 56, gm: 8e6, look: 'dunya' },
      { x: 0, y: 0, r: 22, gm: 1.1e6, look: 'ay', orbit: { cx: 520, cy: 300, R: 180, period: 9, phase: 0 } },
    ],
    stars: [{ x: 234, y: 291 }, { x: 434, y: 124 }, { x: 673, y: 96 }], goal: { type: 'halka', x: 880, y: 130, r: 46 },
  },
  {
    id: '7', nameTr: 'Jüpiter Sapanı', tipTr: 'Dev gezegenin çok yakınından geç: gerçek uzay araçları da böyle yön değiştirir.',
    start: { x: 120, y: 520 }, bodies: [{ x: 600, y: 250, r: 84, gm: 2.4e7, look: 'jupiter' }],
    stars: [{ x: 283, y: 558 }, { x: 530, y: 494 }, { x: 606, y: 120 }], goal: { type: 'halka', x: 300, y: 110, r: 46 },
  },
  {
    id: '8', nameTr: 'Asteroit Bahçesi', tipTr: 'Küçük cisimlerin çekimi azdır ama çarpmak yine de acıtır.',
    start: { x: 110, y: 300 },
    bodies: [
      { x: 330, y: 250, r: 28, gm: 9e5, look: 'ceres' }, { x: 450, y: 400, r: 34, gm: 1.2e6, look: 'ceres' },
      { x: 560, y: 190, r: 30, gm: 1e6, look: 'ceres' }, { x: 690, y: 330, r: 36, gm: 1.3e6, look: 'ceres' }, { x: 640, y: 500, r: 26, gm: 8e5, look: 'ceres' },
    ],
    stars: [{ x: 283, y: 111 }, { x: 555, y: 64 }, { x: 788, y: 213 }], goal: { type: 'halka', x: 890, y: 440, r: 42 },
  },
  {
    id: '9', nameTr: 'Kara Delik', tipTr: 'Küçücük ama çekimi devasa. Çok yaklaşma, ama ondan faydalan!',
    start: { x: 120, y: 300 }, bodies: [{ x: 520, y: 300, r: 26, gm: 3.1e7, look: 'karadelik' }],
    stars: [{ x: 250, y: 203 }, { x: 553, y: 228 }, { x: 417, y: 520 }], goal: { type: 'halka', x: 250, y: 520, r: 44 },
  },
  {
    id: '10', nameTr: 'Büyük Tur', tipTr: 'Satürn’ün çevresinden dolan, uydusuna çarpmadan eve dön!',
    start: { x: 120, y: 200 },
    bodies: [
      { x: 620, y: 310, r: 66, gm: 1.5e7, look: 'saturn' },
      { x: 0, y: 0, r: 20, gm: 9e5, look: 'titan', orbit: { cx: 620, cy: 310, R: 215, period: 11, phase: 2.4 } },
    ],
    stars: [{ x: 396, y: 123 }, { x: 602, y: 467 }, { x: 296, y: 545 }], goal: { type: 'halka', x: 130, y: 470, r: 46 },
  },
];
