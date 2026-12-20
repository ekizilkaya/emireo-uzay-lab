import { expect, it } from 'vitest';
import { formatHeight, formatHours, inPlace } from './text';

it('bulunma eki Türkçeye uygun', () => {
  expect(['Mars', 'Jüpiter', 'Ay', 'Venüs', 'Dünya', 'Satürn', 'Güneş', 'İo', 'Enceladus', 'Halley', 'Titan'].map(inPlace)).toEqual([
    'Mars’ta', 'Jüpiter’de', 'Ay’da', 'Venüs’te', 'Dünya’da', 'Satürn’de', 'Güneş’te', 'İo’da', 'Enceladus’ta', 'Halley’de', 'Titan’da',
  ]);
});

it('yükseklik ve saat biçimi', () => {
  expect(formatHeight(0.3)).toBe('30 cm');
  expect(formatHeight(1.82)).toBe('1,8 m');
  expect(formatHeight(26.4)).toBe('26 m');
  expect(formatHours(14.8)).toBe('14 sa 48 dk');
  expect(formatHours(11.999)).toBe('12 sa');
});
