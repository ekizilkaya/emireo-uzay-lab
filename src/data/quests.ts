/** Merak Görevleri */
import type { Condition, WorkshopId } from '../domain/types';

export type QuestTier = 'baslangic' | 'orta' | 'ileri';

export interface Quest {
  id: string;
  tier: QuestTier;
  workshop: WorkshopId;
  titleTr: string;
  questionTr: string;
  hintTr: string;
  condition: Condition;
  /** "Beni oraya götür" için yol */
  link: string;
}

const B: QuestTier = 'baslangic';
const O: QuestTier = 'orta';
const I: QuestTier = 'ileri';

const q = (
  id: string,
  tier: QuestTier,
  workshop: WorkshopId,
  titleTr: string,
  questionTr: string,
  hintTr: string,
  condition: Condition,
  link?: string,
): Quest => ({ id, tier, workshop, titleTr, questionTr, hintTr, condition, link: link ?? `/${workshop}` });

const f = (id: string): Condition => ({ type: 'found', id });
const all = (...ids: string[]): Condition => ({ type: 'all', of: ids.map(f) });
const any = (...ids: string[]): Condition => ({ type: 'any', of: ids.map(f) });
const count = (prefix: string, min: number, suffix?: string): Condition => ({ type: 'foundCount', prefix, min, suffix });

export const QUESTS: Quest[] = [
  // ---------- Güneş Sistemi ----------
  q('qs01', B, 'sistem', 'Evimiz', 'Dünya’yı bulup kartını açabilir misin?',
    'Güneş’ten başla, üçüncü gezegen.', f('dunya:dunya:incele')),
  q('qs02', B, 'sistem', 'Halkaların Efendisi', 'Halkalarıyla ünlü gezegeni yakından incele.',
    'Jüpiter’den sonra geliyor.', f('dunya:saturn:incele')),
  q('qs03', B, 'sistem', 'Galileo Gibi', 'Galileo’nun 1610’da bulduğu dört uyduyu incele.',
    'Jüpiter’e yaklaş: İo, Europa, Ganymede, Callisto.',
    all('dunya:io:incele', 'dunya:europa:incele', 'dunya:ganymede:incele', 'dunya:callisto:incele'), '/sistem?dunya=jupiter'),
  q('qs04', B, 'sistem', 'Bilmece Çöz', 'Bir dünyanın bilmecesini çöz.',
    'Kartın altında. Cevap da kartın içinde saklı.', count('dunya:', 1, ':bilmece')),
  q('qs05', O, 'sistem', 'Sekizde Sekiz', 'Sekiz gezegenin hepsini incele.',
    'Merkür, Venüs, Dünya, Mars, Jüpiter, Satürn, Uranüs, Neptün.',
    all(...['merkur', 'venus', 'dunya', 'mars', 'jupiter', 'saturn', 'uranus', 'neptun'].map((w) => `dunya:${w}:incele`))),
  q('qs06', O, 'sistem', 'Kim Daha Büyük?', 'Gezegenleri gerçek boylarıyla yan yana gör.',
    'Üstteki “Gerçek Boylar” gözlüğünü dene.', f('gozluk:boy'), '/sistem?gozluk=boy'),
  q('qs07', O, 'sistem', 'Işıkla Yarış', 'Işık Güneş’ten Neptün’e kaç saatte gider?',
    '“Işık Yolculuğu” gözlüğünü aç ve ışığı yola çıkar.', f('gozluk:isik'), '/sistem?gozluk=isik'),
  q('qs08', O, 'sistem', 'Kalpli Dünya', 'Üstünde dev bir kalp olan dünyayı bul.',
    'Neptün’den de uzakta, küçücük.', f('dunya:pluton:incele')),
  q('qs09', I, 'sistem', 'Bilmece Ustası', '12 dünyanın bilmecesini çöz.',
    'Uyduları unutma!', count('dunya:', 12, ':bilmece')),
  q('qs10', I, 'sistem', 'Kuyruklu Gezgin', 'Halley’i yörüngesinde yakala.',
    'Çok uzun, ince bir yörüngesi var. Adına tıkla.', f('dunya:halley:incele')),
  // ---------- Ay Gözlemevi ----------
  q('qa01', B, 'ay', 'Tam Ay', 'Ay’ı nereye koyarsan dolunay olur?',
    'Dünya’yı Güneş ile Ay’ın arasına al.', f('evre:dolunay')),
  q('qa02', B, 'ay', 'Yarım Ay', 'İki tür yarım ay var. İkisini de bul!',
    'İlk Dördün ve Son Dördün: biri sağdan, biri soldan aydınlık.', all('evre:ilk-dordun', 'evre:son-dordun')),
  q('qa03', B, 'ay', 'Görünmez Ay', 'Ay gökyüzünde ama göremiyoruz. Nerede duruyor?',
    'Ay’ı Güneş ile Dünya’nın arasına getir.', f('evre:yeni-ay')),
  q('qa04', O, 'ay', 'Bütün Evreler', 'Ay’ın sekiz evresini de topla.',
    'Oynat düğmesine bas ve bir ay boyunca izle.', count('evre:', 8)),
  q('qa05', O, 'ay', 'Gündüz Gece Oldu', 'Ay, Güneş’i tam örtsün!',
    'Tutulmalar sekmesinde Ay’ı tam ortadan geçir.', f('tutulma:tam-gunes'), '/ay?sekme=tutulma'),
  q('qa06', O, 'ay', 'Kırmızı Ay', 'Ay’ı kıpkırmızı yapabilir misin?',
    'Ay Tutulması’nı seç, Ay’ı Dünya’nın gölgesinin ortasından geçir.', f('tutulma:tam-ay'), '/ay?sekme=tutulma'),
  q('qa07', I, 'ay', 'Ateşten Yüzük', 'Ay neden bazen Güneş’i tam örtemez?',
    'Ay uzaktayken daha küçük görünür.', f('tutulma:halkali-gunes'), '/ay?sekme=tutulma'),
  q('qa08', O, 'ay', 'Dört Mevsim', 'Dünya’yı bir yıl gezdir, dört mevsimi gör.',
    'Dünya’yı sürükle ya da oynat.', all('mevsim:ilkbahar', 'mevsim:yaz', 'mevsim:sonbahar', 'mevsim:kis'), '/ay?sekme=mevsim'),
  q('qa09', I, 'ay', 'Mevsimleri Durdur', 'Mevsimsiz bir Dünya yapabilir misin?',
    'Eksenin eğikliğini 0 yap, sonra yılı dolaştır.', f('mevsim:egiksiz'), '/ay?sekme=mevsim'),
  q('qa10', O, 'ay', 'Pencereden Bak', 'Bu gece Ay gerçekten böyle mi?',
    'Bu Gece sekmesine bak, sonra gerçek gökyüzüne!', f('gece:bakti'), '/ay?sekme=bugece'),
  q('qa11', I, 'ay', 'Evre Avcısı', 'Resme bakıp Ay’ı doğru yere koy. Beş kere!',
    'Evre Avı düğmesine bas. Önce hangi yanı aydınlık, ona bak.', f('avci:evre'), '/ay?av=1'),
  // ---------- Gökyüzü ----------
  q('qg01', B, 'gokyuzu', 'Gökteki Kepçe', 'Kuzeyi bulmaya yarayan kepçeyi çiz.',
    'Yedi yıldızlık Büyük Ayı.', f('takimyildiz:buyuk-ayi'), '/gokyuzu?t=buyuk-ayi'),
  q('qg02', B, 'gokyuzu', 'Kuzey Nerede?', 'Kutup Yıldızı hangi takımyıldızda?',
    'Küçük Ayı’nın kuyruğunun ucunda.', f('takimyildiz:kucuk-ayi'), '/gokyuzu?t=kucuk-ayi'),
  q('qg03', O, 'gokyuzu', 'Avcı ve Akrep', 'Gökyüzünde hiç karşılaşmayan iki düşmanı çiz.',
    'Biri kışın, biri yazın görünür: Avcı ve Akrep.', all('takimyildiz:avci', 'takimyildiz:akrep')),
  q('qg04', O, 'gokyuzu', 'Yaz Üçgeni', 'Vega, Deneb ve Altair hangi takımyıldızlarda?',
    'Çalgı, Kuğu ve Kartal.', all('takimyildiz:calgi', 'takimyildiz:kugu', 'takimyildiz:kartal')),
  q('qg05', O, 'gokyuzu', 'Kendi Resmin', 'Gökyüzüne kendi takımyıldızını çiz ve ona bir ad ver.',
    '“Kendi takımyıldızım” düğmesine bas.', f('takimyildiz:kendi'), '/gokyuzu?t=kendi'),
  q('qg06', I, 'gokyuzu', 'Gökyüzü Haritası', '13 takımyıldızın hepsini ve kendininkini tamamla.',
    'En zoru Akrep: 13 yıldızı var.', count('takimyildiz:', 14)),
  // ---------- Yıldız Fabrikası ----------
  q('qy01', B, 'yildiz', 'İkinci Güneş', 'Güneş kadar bir yıldız yap ve hayatını izle.',
    'Kütleyi 1’e getir, ateşle.', f('kader:beyaz-cuce')),
  q('qy02', B, 'yildiz', 'Sönük Başlangıç', 'Gazı az koyarsan ne olur?',
    'Kütleyi 0,08’in altına indir.', f('kader:kahverengi-cuce')),
  q('qy03', O, 'yildiz', 'Işığın Kaçamadığı Yer', 'Bir kara delik yapabilir misin?',
    'Çok, çok büyük bir yıldız gerek: en az 25 Güneş.', f('kader:kara-delik')),
  q('qy04', I, 'yildiz', 'Yıldız Ailesi', 'Bir yıldızın beş farklı sonu olabilir. Hepsini bul.',
    'En küçükten en büyüğe doğru dene.', count('kader:', 5)),
  // ---------- Çekim Odası ----------
  q('qc01', B, 'cekim', 'Ay Zıplayışı', 'Ay’da ne kadar yükseğe zıplarsın?',
    'Çekim Odası’nda Ay’ı seç, düğmeye basılı tut.', f('dunya:ay:zipla'), '/cekim?dunya=ay'),
  q('qc02', B, 'cekim', 'Ağır Ayaklar', 'Zıplamanın en zor olduğu gezegen hangisi?',
    'En büyük gezegen: Jüpiter.', f('dunya:jupiter:zipla'), '/cekim?dunya=jupiter'),
  q('qc03', O, 'cekim', 'Çekiç mi, Tüy mü?', 'Ay’da çekiçle tüyü bırak. Hangisi önce düşer?',
    'Bırak sekmesinde Ay’ı, çekici ve tüyü seç.', f('deney:havasiz'), '/cekim?dunya=ay&sekme=birak'),
  q('qc04', O, 'cekim', 'Geri Dönüşü Yok', 'Öyle bir yerden zıpla ki geri düşme!',
    'Çekimi en zayıf olan bir kuyruklu yıldız.', f('deney:kacis'), '/cekim?dunya=halley'),
  q('qc05', I, 'cekim', 'Uçan Balon', 'Bir balonun kendi kendine yükseldiği dünyayı bul.',
    'Havası Dünya’nınkinden çok daha kalın olmalı: Titan ya da Venüs.', f('deney:ucan-balon'), '/cekim?sekme=birak'),
  q('qc06', I, 'cekim', 'Zıplama Turu', '15 farklı dünyada zıpla.',
    'Güneş’te bile (hayalî platformda) olur!', count('dunya:', 15, ':zipla')),
  // ---------- Roket Rampası ----------
  q('qr01', B, 'roket', 'Uzaya Çık', '100 kilometreyi geçen bir roket yap.',
    'Tek kademe bile yeter.', any('roket:uzay', 'roket:yorunge', 'roket:ay', 'roket:mars')),
  q('qr02', O, 'roket', 'Özel Teslimat', 'Bir yükü Dünya’nın yörüngesine yerleştir.',
    'Tek kademe yetmez: altta büyük, üstte orta dene.', any('roket:yorunge', 'roket:ay', 'roket:mars')),
  q('qr03', O, 'roket', 'Kıpırdamıyor', 'Motoru yetmeyen bir roket yap. Evet, bilerek!',
    'En alta küçük kademe, üstüne büyük koy.', f('roket:kalkamadi')),
  q('qr04', I, 'roket', 'Ay’a Doğru', 'Ay’a varan bir roket tasarla.',
    'Üç kademe ve çok ağır olmayan bir yük.', f('roket:ay')),
  q('qr05', I, 'roket', 'Kızıl Gezegene', 'Mars’a ulaş!',
    'Büyük, orta, küçük. Yükün hafif olsun.', f('roket:mars')),
  q('qr06', I, 'roket', 'Fil Uçar mı?', 'Bir fili yörüngeye çıkar.',
    'Fil 5 ton. En az iki kademe, altta en büyüğü.', f('roket:fil')),
  // ---------- Oyun Salonu ----------
  q('qo01', B, 'oyunlar', 'Kuş Gibi Kon', 'Ay’a yumuşacık in.',
    'Hızın yeşilken yere değ. Motoru kısa kısa kullan.', f('inis:ay'), '/oyunlar/inis'),
  q('qo02', B, 'oyunlar', 'İlk Sapan', 'Sapanla bir sondayı hedefe gönder.',
    'Geriye çek, nişan al, bırak.', f('sapan:1'), '/oyunlar/sapan'),
  q('qo03', B, 'oyunlar', 'Uydurma Avcısı', 'Art arda 5 kartı doğru bil.',
    'Acele etme, cevap vermeden önce düşün.', { type: 'best', id: 'bilgi-seri', min: 5 }, '/oyunlar/bilgi'),
  q('qo04', O, 'oyunlar', 'Uydu Ol', 'Sapanla bir uyduyu Dünya’nın çevresinde döndür.',
    'Yana doğru, orta güçte fırlat.', f('sapan:4'), '/oyunlar/sapan'),
  q('qo05', O, 'oyunlar', 'Son Durak Neptün', 'Ekspresle Neptün’e kadar git.',
    'Ok tuşları ya da fareyle yıldızları topla.', f('ekspres:neptun'), '/oyunlar/ekspres'),
  q('qo06', O, 'oyunlar', 'Gezegen Treni', 'Gezegenleri Güneş’e yakınlığa göre sırala.',
    'Merkür, Venüs, Dünya, Mars…', f('sirala:uzaklik'), '/oyunlar/sirala'),
  q('qo07', I, 'oyunlar', 'Kara Deliği Kandır', 'Kara delikli bölümü geç.',
    'Hızlı ve uzaktan geç; çekimi seni döndürsün.', f('sapan:9'), '/oyunlar/sapan'),
  q('qo08', I, 'oyunlar', 'Usta Pilot', 'Beş dünyanın hepsine in.',
    'Mars ve Merkür’de çekim daha güçlü, motoru erken aç.', count('inis:', 5), '/oyunlar/inis'),
  q('qo09', I, 'oyunlar', 'Sıralama Ustası', 'Dört sıralamanın hepsini tamamla.',
    'Gün uzunluğunda sürpriz var: devler çok hızlı döner.', count('sirala:', 4), '/oyunlar/sirala'),
];

export function getQuest(id: string): Quest | undefined {
  return QUESTS.find((x) => x.id === id);
}
