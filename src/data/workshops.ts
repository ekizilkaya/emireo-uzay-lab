import type { WorkshopId } from '../domain/types';

/** Yan menü sırası; klavyede 1–8 */
export const WORKSHOPS: { id: WorkshopId; icon: string; nameTr: string; longTr: string }[] = [
  { id: 'sistem', icon: '🪐', nameTr: 'Sistem', longTr: 'Güneş Sistemi' },
  { id: 'ay', icon: '🌗', nameTr: 'Ay', longTr: 'Ay Gözlemevi' },
  { id: 'gokyuzu', icon: '✨', nameTr: 'Gökyüzü', longTr: 'Takımyıldız Atölyesi' },
  { id: 'yildiz', icon: '🌟', nameTr: 'Yıldız', longTr: 'Yıldız Fabrikası' },
  { id: 'cekim', icon: '🦘', nameTr: 'Çekim', longTr: 'Çekim Odası' },
  { id: 'roket', icon: '🚀', nameTr: 'Roket', longTr: 'Roket Rampası' },
  { id: 'oyunlar', icon: '🕹️', nameTr: 'Oyunlar', longTr: 'Oyun Salonu' },
  { id: 'defter', icon: '📒', nameTr: 'Defter', longTr: 'Keşif Defteri' },
];
