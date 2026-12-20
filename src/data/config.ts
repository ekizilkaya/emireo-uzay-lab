/** Ayarlanabilir oyun sabitleri */

/** Keşif türüne göre Keşif Puanı (kimliğin ilk parçası) */
export const FIND_KP: Record<string, number> = {
  dunya: 1,
  evre: 2,
  tutulma: 5,
  mevsim: 2,
  gece: 5,
  takimyildiz: 4,
  kader: 5,
  deney: 3,
  roket: 5,
  inis: 4,
  sapan: 3,
  ekspres: 5,
  sirala: 4,
  bilgi: 1,
  gozluk: 2,
  avci: 5,
};

export const KP = { quest: 5, questAdvanced: 8, badge: 10 };

export type RankId = 'gozlemci' | 'kasif' | 'pilot' | 'astronot' | 'kaptan';

export const RANKS: { id: RankId; nameTr: string; youAreTr: string; minKp: number; icon: string }[] = [
  { id: 'gozlemci', nameTr: 'Gözlemci', youAreTr: 'bir Gözlemcisin', minKp: 0, icon: '🔭' },
  { id: 'kasif', nameTr: 'Kâşif', youAreTr: 'bir Kâşifsin', minKp: 60, icon: '🧭' },
  { id: 'pilot', nameTr: 'Pilot', youAreTr: 'bir Pilotsun', minKp: 180, icon: '🛸' },
  { id: 'astronot', nameTr: 'Astronot', youAreTr: 'bir Astronotsun', minKp: 380, icon: '🧑‍🚀' },
  { id: 'kaptan', nameTr: 'Galaksi Kaptanı', youAreTr: 'Galaksi Kaptanısın', minKp: 620, icon: '👑' },
];

export const LIMITS = { activeQuests: 3, nameMaxLength: 16, customConstellations: 12 };

export const STORAGE_KEY = 'emireo-uzay-lab:save';
export const STORAGE_BACKUP_KEY = 'emireo-uzay-lab:save-bozuk-yedek';
