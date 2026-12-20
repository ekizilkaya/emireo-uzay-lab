/** Yıldız Fabrikası: kütleye göre yıldızın hayatı (saf) */

export type FateId = 'kahverengi-cuce' | 'kirmizi-cuce' | 'beyaz-cuce' | 'notron-yildizi' | 'kara-delik';

export const MASS_MIN = 0.02;
export const MASS_MAX = 60;

export function fateOf(mass: number): FateId {
  if (mass < 0.08) return 'kahverengi-cuce';
  if (mass < 0.5) return 'kirmizi-cuce';
  if (mass < 8) return 'beyaz-cuce';
  if (mass < 25) return 'notron-yildizi';
  return 'kara-delik';
}

/** Ana kol sıcaklığı (°C, yaklaşık) */
export function surfaceTemp(mass: number): number {
  const pts: [number, number][] = [
    [0.02, 1500], [0.08, 2300], [0.2, 3000], [0.5, 3600], [0.8, 4900], [1, 5500], [1.5, 6900], [2, 8600], [5, 15000], [10, 23000], [25, 34000], [60, 43000],
  ];
  if (mass <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    if (mass <= pts[i][0]) {
      const [m0, t0] = pts[i - 1];
      const [m1, t1] = pts[i];
      const k = Math.log(mass / m0) / Math.log(m1 / m0);
      return t0 + (t1 - t0) * k;
    }
  }
  return pts[pts.length - 1][1];
}

export function starColor(mass: number): { color: string; nameTr: string } {
  const t = surfaceTemp(mass);
  if (t < 2000) return { color: '#a8452e', nameTr: 'Koyu kırmızı' };
  if (t < 3700) return { color: '#ff6b3d', nameTr: 'Kırmızı' };
  if (t < 5000) return { color: '#ffa94d', nameTr: 'Turuncu' };
  if (t < 6000) return { color: '#ffe066', nameTr: 'Sarı' };
  if (t < 7500) return { color: '#fff4c9', nameTr: 'Sarı-beyaz' };
  if (t < 10500) return { color: '#eef4ff', nameTr: 'Beyaz' };
  return { color: '#91b8ff', nameTr: 'Mavi' };
}

/** Yıldızın parlama süresi (milyon yıl): büyükler yakıtını çok hızlı tüketir */
export function lifetimeMyr(mass: number): number {
  return Math.max(3, 10000 * Math.pow(mass, -2.5));
}

export function lifetimeText(mass: number): string {
  const myr = lifetimeMyr(mass);
  const round = (n: number) => (n >= 100 ? Math.round(n / 10) * 10 : n >= 10 ? Math.round(n) : Math.round(n * 10) / 10);
  const f = (n: number) => round(n).toLocaleString('tr-TR', { maximumFractionDigits: 1 });
  if (mass < 0.08) return 'yıldız olamadı';
  if (myr >= 1e6) return 'trilyonlarca yıl';
  if (myr >= 1000) return `yaklaşık ${f(myr / 1000)} milyar yıl`;
  return `yaklaşık ${f(myr)} milyon yıl`;
}

export type StageVisual =
  | 'bulutsu'
  | 'on-yildiz'
  | 'soluk'
  | 'ana-kol'
  | 'kirmizi-dev'
  | 'super-dev'
  | 'gezegenimsi'
  | 'supernova'
  | 'beyaz-cuce'
  | 'notron'
  | 'kara-delik';

export interface LifeStage {
  visual: StageVisual;
  nameTr: string;
  textTr: string;
}

export function lifeStages(mass: number): LifeStage[] {
  const fate = fateOf(mass);
  const color = starColor(mass).nameTr.toLocaleLowerCase('tr-TR');
  const cloud: LifeStage = {
    visual: 'bulutsu',
    nameTr: 'Bulutsu',
    textTr: 'Dev bir gaz ve toz bulutu kendi çekimiyle büzülmeye başlıyor.',
  };
  const proto: LifeStage = {
    visual: 'on-yildiz',
    nameTr: 'Ön yıldız',
    textTr: 'Gaz sıkıştıkça ısınıyor. Ortası milyonlarca dereceye doğru tırmanıyor!',
  };
  if (fate === 'kahverengi-cuce') {
    return [
      cloud,
      proto,
      {
        visual: 'soluk',
        nameTr: 'Kahverengi cüce',
        textTr: 'Gaz yetmedi, yıldız ateşi tutuşmadı. Gezegenden büyük, yıldızdan küçük: ikisinin arasında bir cisim!',
      },
    ];
  }
  const main: LifeStage = {
    visual: 'ana-kol',
    nameTr: 'Parlayan yıldız',
    textTr: `Ateş tutuştu! Hidrojen helyuma dönüşüyor ve ${color} ışık saçıyor. Ömrü ${lifetimeText(mass)}.`,
  };
  if (fate === 'kirmizi-cuce') {
    return [
      cloud,
      proto,
      main,
      {
        visual: 'ana-kol',
        nameTr: 'Kırmızı cüce',
        textTr: 'Yakıtını damla damla harcıyor. Evren henüz o kadar yaşlı değil ki, hiçbir kırmızı cüce daha sönmedi!',
      },
    ];
  }
  if (fate === 'beyaz-cuce') {
    return [
      cloud,
      proto,
      main,
      {
        visual: 'kirmizi-dev',
        nameTr: 'Kırmızı dev',
        textTr: 'Yakıt azalınca yıldız şişti de şişti. Güneş de 5 milyar yıl sonra böyle olacak; acele yok!',
      },
      {
        visual: 'gezegenimsi',
        nameTr: 'Gezegenimsi bulutsu',
        textTr: 'Dış katmanlar uzaya süzülüyor. Adında gezegen geçiyor ama gezegenle ilgisi yok!',
      },
      {
        visual: 'beyaz-cuce',
        nameTr: 'Beyaz cüce',
        textTr: 'Geriye Dünya kadar küçük, sıcacık bir kor kaldı. Bir çay kaşığı tonlarca gelir!',
      },
    ];
  }
  const giant: LifeStage = {
    visual: 'super-dev',
    nameTr: 'Süper dev',
    textTr: 'Merkezinde karbon, oksijen, en sonunda da demir üretiyor. Kanındaki demir böyle bir yıldızdan geldi!',
  };
  const boom: LifeStage = {
    visual: 'supernova',
    nameTr: 'Süpernova',
    textTr: 'BUM! Yıldız çöktü ve patladı. Birkaç hafta boyunca milyarlarca yıldız kadar parlayabilir.',
  };
  if (fate === 'notron-yildizi') {
    return [
      cloud,
      proto,
      main,
      giant,
      boom,
      {
        visual: 'notron',
        nameTr: 'Nötron yıldızı',
        textTr: 'Güneş’ten ağır ama bir şehir kadar küçük! Deniz feneri gibi dönüp ışın saçanlarına atarca denir.',
      },
    ];
  }
  return [
    cloud,
    proto,
    main,
    giant,
    boom,
    {
      visual: 'kara-delik',
      nameTr: 'Kara delik',
      textTr: 'Çekimi o kadar güçlü ki ışık bile kaçamıyor. Parlayan halka, içine düşmeden önce dönen sıcak gaz.',
    },
  ];
}
