/** Oyundaki bütün keşiflerin kataloğu: kimlik → ad. Defter, görevler ve testler bu listeyi kullanır. */
import { LANDER_WORLDS } from '../domain/lander';
import { PHASE_ORDER, type PhaseId } from '../domain/moon';
import { CONSTELLATIONS } from './constellations';
import { FIND_KP } from './config';
import { QUIZ } from './quiz';
import { SLING_LEVELS } from './slingLevels';
import { WORLDS, getWorld } from './worlds';

export interface Find {
  id: string;
  nameTr: string;
  icon: string;
  /** Deftere yazılan tek cümle */
  textTr?: string;
}

export const PHASES: Record<PhaseId, { nameTr: string; altTr: string; whenTr: string }> = {
  'yeni-ay': {
    nameTr: 'Yeni Ay',
    altTr: 'Ay görünmüyor',
    whenTr: 'Güneş’le birlikte doğar, birlikte batar. Aydınlık yüzü bize ters olduğu için göremeyiz.',
  },
  'buyuyen-hilal': {
    nameTr: 'Hilal (büyüyen)',
    altTr: 'D gibi: Doluyor',
    whenTr: 'Günbatımından hemen sonra batıda ara. Her akşam biraz daha kalınlaşır.',
  },
  'ilk-dordun': {
    nameTr: 'İlk Dördün',
    altTr: 'Yarım ay · D gibi: Doluyor',
    whenTr: 'Öğlen doğar, akşam tepededir, gece yarısı batar. Yani gündüz de görebilirsin!',
  },
  'buyuyen-siskin': {
    nameTr: 'Şişkin Ay (büyüyen)',
    altTr: 'Neredeyse dolunay',
    whenTr: 'Öğleden sonra doğar, gecenin büyük bölümünde gökyüzündedir.',
  },
  dolunay: {
    nameTr: 'Dolunay',
    altTr: 'Tam ay',
    whenTr: 'Güneş batarken doğar ve bütün gece parlar. Aydınlık yüzünün tamamı bize dönük!',
  },
  'kuculen-siskin': {
    nameTr: 'Şişkin Ay (küçülen)',
    altTr: 'Dolunaydan sonra',
    whenTr: 'Akşamdan sonra doğar. Her gece yaklaşık 50 dakika daha geç gelir.',
  },
  'son-dordun': {
    nameTr: 'Son Dördün',
    altTr: 'Yarım ay · C gibi: Cılızlaşıyor',
    whenTr: 'Gece yarısı doğar, sabah tepededir. Okula giderken gökyüzüne bak!',
  },
  'kuculen-hilal': {
    nameTr: 'Hilal (küçülen)',
    altTr: 'C gibi: Cılızlaşıyor',
    whenTr: 'Güneş doğmadan az önce doğuda ince bir çizgi. Erken kalkanlara özel!',
  },
};

export const ECLIPSES: Find[] = [
  { id: 'tutulma:tam-gunes', nameTr: 'Tam Güneş Tutulması', icon: '🌑', textTr: 'Ay, Güneş’i tam örttü. Gündüz birkaç dakika geceye döner, yıldızlar çıkar!' },
  { id: 'tutulma:parcali-gunes', nameTr: 'Parçalı Güneş Tutulması', icon: '🌘', textTr: 'Ay, Güneş’ten bir ısırık aldı. Bakmak için mutlaka özel tutulma gözlüğü gerekir.' },
  { id: 'tutulma:halkali-gunes', nameTr: 'Halkalı Güneş Tutulması', icon: '⭕', textTr: 'Ay uzakta olduğu için küçük göründü ve Güneş’i tam örtemedi: ateşten bir yüzük!' },
  { id: 'tutulma:tam-ay', nameTr: 'Tam Ay Tutulması', icon: '🔴', textTr: 'Ay, Dünya’nın gölgesine girip kızardı. Rengi, dünyadaki bütün günbatımlarının ışığından gelir!' },
  { id: 'tutulma:parcali-ay', nameTr: 'Parçalı Ay Tutulması', icon: '🌔', textTr: 'Dünya’nın yuvarlak gölgesi Ay’ın bir kısmını kapattı. Eskiler Dünya’nın yuvarlak olduğunu buradan anladı.' },
];

export const SEASON_FINDS: Find[] = [
  { id: 'mevsim:ilkbahar', nameTr: 'İlkbahar', icon: '🌷' },
  { id: 'mevsim:yaz', nameTr: 'Yaz', icon: '🏖️' },
  { id: 'mevsim:sonbahar', nameTr: 'Sonbahar', icon: '🍂' },
  { id: 'mevsim:kis', nameTr: 'Kış', icon: '⛄' },
  { id: 'mevsim:egiksiz', nameTr: 'Mevsimsiz Dünya', icon: '📏', textTr: 'Eksen dik olunca her gün 12 saat, her ay aynı. Mevsimler Dünya’nın eğikliğinden gelir!' },
];

export const FATES: Find[] = [
  { id: 'kader:kahverengi-cuce', nameTr: 'Kahverengi Cüce', icon: '🟤', textTr: 'Gazı yetmedi, ateşi tutuşmadı. Ne gezegen ne yıldız.' },
  { id: 'kader:kirmizi-cuce', nameTr: 'Kırmızı Cüce', icon: '🔴', textTr: 'Küçük, serin ve çok tutumlu: trilyonlarca yıl yaşar. Evrende en çok bunlar var.' },
  { id: 'kader:beyaz-cuce', nameTr: 'Beyaz Cüce', icon: '⚪', textTr: 'Güneş gibi yıldızların sonu: Dünya kadar küçük, parlak bir kor.' },
  { id: 'kader:notron-yildizi', nameTr: 'Nötron Yıldızı', icon: '💫', textTr: 'Süpernovadan geriye kalan, şehir büyüklüğünde süper ağır bir top.' },
  { id: 'kader:kara-delik', nameTr: 'Kara Delik', icon: '🕳️', textTr: 'En büyük yıldızların sonu. Işık bile kaçamaz.' },
];

export const EXPERIMENTS: Find[] = [
  { id: 'deney:havasiz', nameTr: 'Çekiç ve Tüy', icon: '🪶', textTr: 'Hava olmayınca her şey aynı hızda düşer. Galileo bunu 400 yıl önce tahmin etmişti!' },
  { id: 'deney:havali', nameTr: 'Havanın Freni', icon: '💨', textTr: 'Tüyü yavaşlatan hafifliği değil, havaymış.' },
  { id: 'deney:ucan-balon', nameTr: 'Uçan Balon', icon: '🎈', textTr: 'Çok kalın havada sıradan bir balon bile yükselir.' },
  { id: 'deney:kacis', nameTr: 'Sonsuz Zıplayış', icon: '🦘', textTr: 'Küçücük bir kuyruklu yıldızdan zıplarsan geri düşmezsin.' },
];

export const ROCKET_FINDS: Find[] = [
  { id: 'roket:kalkamadi', nameTr: 'Çok Ağır!', icon: '🐌', textTr: 'Motorun gücü roketin ağırlığından fazla olmalı, yoksa roket yerinden kalkmaz.' },
  { id: 'roket:uzay', nameTr: 'Uzaya Dokunuş', icon: '🌤️', textTr: '100 kilometreyi geçtin ama geri düştün. Yörünge için hız da gerekir.' },
  { id: 'roket:yorunge', nameTr: 'Yörüngede!', icon: '🛰️', textTr: 'Saatte 28.000 km hızla yana giden roket düşer, düşer ama yere hiç değmez.' },
  { id: 'roket:ay', nameTr: 'Ay Yolculuğu', icon: '🌕', textTr: 'Ay’a gitmek yaklaşık üç gün sürer.' },
  { id: 'roket:mars', nameTr: 'Mars Yolculuğu', icon: '🔴', textTr: 'Mars’a gitmek yaklaşık yedi ay sürer. Yanına kitap al!' },
  { id: 'roket:fil', nameTr: 'Yörüngede Fil', icon: '🐘', textTr: 'Filin ağırlığı yok olmuş gibi ama kütlesi duruyor: itmek hâlâ çok zor!' },
];

export const SORT_FINDS: Find[] = [
  { id: 'sirala:uzaklik', nameTr: 'Yakından Uzağa', icon: '📏' },
  { id: 'sirala:buyukluk', nameTr: 'Küçükten Büyüğe', icon: '🏐' },
  { id: 'sirala:sicaklik', nameTr: 'Soğuktan Sıcağa', icon: '🌡️' },
  { id: 'sirala:gun', nameTr: 'Kısa Günden Uzun Güne', icon: '⏰' },
];

const OTHER: Find[] = [
  { id: 'gece:bakti', nameTr: 'Gerçek Gökyüzü', icon: '👀', textTr: 'Gerçekten dışarı çıkıp Ay’a baktın. İşte bilim bu!' },
  { id: 'avci:evre', nameTr: 'Evre Avcısı', icon: '🎯', textTr: 'Resme bakıp Ay’ı doğru yere beş kez koydun.' },
  { id: 'takimyildiz:kendi', nameTr: 'Kendi Takımyıldızın', icon: '🖍️', textTr: 'Gökyüzüne kendi resmini çizdin.' },
  { id: 'gozluk:boy', nameTr: 'Gerçek Boylar', icon: '📐', textTr: 'Gezegenleri gerçek büyüklükleriyle yan yana gördün.' },
  { id: 'gozluk:isik', nameTr: 'Işık Yolculuğu', icon: '💡', textTr: 'Işıkla birlikte Güneş’ten Neptün’e gittin: dört saat sürdü!' },
  { id: 'ekspres:neptun', nameTr: 'Neptün Ekspresi', icon: '🚀', textTr: 'Merkür’den Neptün’e sekiz gezegeni sırayla geçtin.' },
];

export const FINDS: Find[] = [
  ...WORLDS.flatMap((w) => [
    { id: `dunya:${w.id}:incele`, nameTr: `${w.nameTr}: incelendi`, icon: '⭐' },
    { id: `dunya:${w.id}:zipla`, nameTr: `${w.nameTr}: zıpladın`, icon: '⭐' },
    { id: `dunya:${w.id}:bilmece`, nameTr: `${w.nameTr}: bilmecesi çözüldü`, icon: '⭐' },
  ]),
  ...PHASE_ORDER.map((p) => ({ id: `evre:${p}`, nameTr: PHASES[p].nameTr, icon: '🌙', textTr: PHASES[p].whenTr })),
  ...ECLIPSES,
  ...SEASON_FINDS,
  ...CONSTELLATIONS.map((c) => ({ id: `takimyildiz:${c.id}`, nameTr: c.nameTr, icon: c.icon, textTr: c.storyTr })),
  ...FATES,
  ...EXPERIMENTS,
  ...ROCKET_FINDS,
  ...LANDER_WORLDS.map((l) => ({ id: `inis:${l.id}`, nameTr: `${getWorld(l.id).nameTr} inişi`, icon: '🛬' })),
  ...SLING_LEVELS.map((l) => ({ id: `sapan:${l.id}`, nameTr: `Sapan: ${l.nameTr}`, icon: '🪐' })),
  ...SORT_FINDS,
  ...QUIZ.map((q) => ({ id: `bilgi:${q.id}`, nameTr: q.textTr, icon: q.icon })),
  ...OTHER,
];

const BY_ID = new Map(FINDS.map((f) => [f.id, f]));
export const getFind = (id: string): Find | undefined => BY_ID.get(id);
export const isFind = (id: string): boolean => BY_ID.has(id);

export function findKp(id: string): number {
  return isFind(id) ? (FIND_KP[id.split(':')[0]] ?? 0) : 0;
}

/** Sayısal rekorlar */
export const BEST_IDS = [
  'bilgi-seri',
  'ekspres',
  'evre-avi',
  ...LANDER_WORLDS.map((l) => `inis:${l.id}`),
  ...SLING_LEVELS.map((l) => `sapan:${l.id}`),
];
