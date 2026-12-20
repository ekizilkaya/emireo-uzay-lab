/** Güneş Sistemi'nin 20 dünyası. Yeni dünya eklemek için README'deki rehbere bak. */

export type WorldId =
  | 'gunes' | 'merkur' | 'venus' | 'dunya' | 'ay' | 'mars' | 'ceres' | 'jupiter' | 'io' | 'europa'
  | 'ganymede' | 'callisto' | 'saturn' | 'titan' | 'enceladus' | 'uranus' | 'neptun' | 'triton' | 'pluton' | 'halley';

export type WorldKind = 'yildiz' | 'gezegen' | 'cuce' | 'uydu' | 'kuyruklu';

export const KIND_TR: Record<WorldKind, string> = {
  yildiz: 'Yıldız',
  gezegen: 'Gezegen',
  cuce: 'Cüce gezegen',
  uydu: 'Uydu',
  kuyruklu: 'Kuyruklu yıldız',
};

export interface World {
  id: WorldId;
  nameTr: string;
  nickTr: string;
  kind: WorldKind;
  /** Uyduysa çevresinde döndüğü gezegen */
  parent?: WorldId;
  color: string;
  radiusKm: number;
  /** Güneş'e (uydularda gezegenine) uzaklık */
  distanceTr: string;
  dayTr: string;
  yearTr: string;
  tempTr: string;
  moonsTr: string;
  /** m/sn² */
  gravity: number;
  /** Kaçış hızı, m/sn */
  escapeSpeed: number;
  /** Yüzeydeki (gaz devlerinde bulut tepesindeki) hava yoğunluğu, kg/m³ */
  air: number;
  wowTr: string;
  visitTr: string;
  originTr: string;
  riddle: { q: string; options: [string, string, string]; answer: 0 | 1 | 2; afterTr: string };
  /** Çekim Odası sahnesi */
  ground: { style: 'krater' | 'kum' | 'buz' | 'lav' | 'bulut' | 'cimen' | 'ates'; skyTop: string; skyBottom: string; soil: string };
}

export const WORLDS: World[] = [
  {
    id: 'gunes', nameTr: 'Güneş', nickTr: 'Patron', kind: 'yildiz', color: '#ffb52e', radiusKm: 696000,
    distanceTr: 'Tam ortada', dayTr: 'yaklaşık 27 gün', yearTr: '—', tempTr: 'Yüzeyi 5.500 °C', moonsTr: '8 gezegen!',
    gravity: 274, escapeSpeed: 617700, air: 0.0002,
    wowTr: 'İçine 1 milyondan fazla Dünya sığar. Güneş Sistemi’ndeki bütün maddenin neredeyse tamamı onda.',
    visitTr: 'Yanına varamadan her şey buharlaşırdı. Merkezi 15 milyon derece!',
    originTr: 'Güneş de bir yıldız. Diğerlerinden büyük göründüğü için değil, çok yakın olduğu için parlak.',
    riddle: { q: 'Güneş aslında nedir?', options: ['Bir gezegen', 'Bir yıldız', 'Yanan bir kaya'], answer: 1, afterTr: 'Geceleri gördüğün yıldızlar da uzaktaki güneşler.' },
    ground: { style: 'ates', skyTop: '#5a1500', skyBottom: '#ff8a1f', soil: '#ffb52e' },
  },
  {
    id: 'merkur', nameTr: 'Merkür', nickTr: 'Hızlı Koşucu', kind: 'gezegen', color: '#b5aca3', radiusKm: 2440,
    distanceTr: '58 milyon km', dayTr: '176 Dünya günü', yearTr: '88 gün', tempTr: '430 °C gündüz, −180 °C gece', moonsTr: 'Yok',
    gravity: 3.7, escapeSpeed: 4250, air: 0,
    wowTr: 'Güneş’in doğuşundan bir sonraki doğuşuna iki Merkür yılı geçer. Yani bir gün, iki yıl sürer!',
    visitTr: 'Gündüz fırın, gece dondurucu. Isıyı tutacak havası yok.',
    originTr: 'Adı Roma’nın en hızlı tanrısından geliyor. Eskiden Türkçede Utarit denirdi.',
    riddle: { q: 'Merkür’de geceler neden buz gibi?', options: ['Güneş’e uzak olduğu için', 'Isıyı tutacak havası olmadığı için', 'Buzdan yapıldığı için'], answer: 1, afterTr: 'Hava, gezegenin battaniyesi gibidir.' },
    ground: { style: 'krater', skyTop: '#000006', skyBottom: '#0b0b16', soil: '#8f867d' },
  },
  {
    id: 'venus', nameTr: 'Venüs', nickTr: 'Dev Fırın', kind: 'gezegen', color: '#e8c27a', radiusKm: 6052,
    distanceTr: '108 milyon km', dayTr: '117 Dünya günü', yearTr: '225 gün', tempTr: '465 °C', moonsTr: 'Yok',
    gravity: 8.87, escapeSpeed: 10360, air: 65,
    wowTr: 'En sıcak gezegen o! Kalın havası ısıyı hapsediyor; yüzeyinde kurşun bile erir.',
    visitTr: 'Güneş burada batıdan doğar, çünkü Venüs ters yöne döner.',
    originTr: 'Halk arasında adı Çoban Yıldızı. Ama yıldız değil, gezegen!',
    riddle: { q: 'En sıcak gezegen hangisi?', options: ['Merkür, çünkü Güneş’e en yakın', 'Venüs, çünkü havası ısıyı hapsediyor', 'Mars, çünkü kırmızı'], answer: 1, afterTr: 'Yakın olmak yetmiyor, battaniye de lazım!' },
    ground: { style: 'lav', skyTop: '#a8641c', skyBottom: '#f0b552', soil: '#7a4a22' },
  },
  {
    id: 'dunya', nameTr: 'Dünya', nickTr: 'Evimiz', kind: 'gezegen', color: '#4d9cf0', radiusKm: 6371,
    distanceTr: '150 milyon km', dayTr: '24 saat', yearTr: '365 gün 6 saat', tempTr: 'Ortalama 15 °C', moonsTr: '1 (Ay)',
    gravity: 9.81, escapeSpeed: 11186, air: 1.225,
    wowTr: 'Şu anda Güneş’in çevresinde saniyede 30 kilometre hızla gidiyorsun. Hiç hissetmiyorsun, değil mi?',
    visitTr: 'Yüzeyinde okyanuslar dolusu sıvı su olan bildiğimiz tek gezegen. Pijamayla bile gezebilirsin!',
    originTr: 'O fazladan 6 saatler birikir; dört yılda bir şubat 29 gün çeker.',
    riddle: { q: 'Dünya Güneş’in çevresini ne kadar sürede dolanır?', options: ['24 saatte', 'Bir ayda', 'Bir yılda'], answer: 2, afterTr: '24 saat, kendi çevresinde bir tur atma süresi.' },
    ground: { style: 'cimen', skyTop: '#2f7fd6', skyBottom: '#bfe3ff', soil: '#4f9d4a' },
  },
  {
    id: 'ay', nameTr: 'Ay', nickTr: 'Komşumuz', kind: 'uydu', parent: 'dunya', color: '#cfcfd4', radiusKm: 1737,
    distanceTr: 'Dünya’ya 384.400 km', dayTr: '29,5 Dünya günü', yearTr: '27 günde bir tur', tempTr: '120 °C gündüz, −130 °C gece', moonsTr: 'Yok',
    gravity: 1.62, escapeSpeed: 2380, air: 0,
    wowTr: 'Ay’da rüzgâr ve yağmur yok. Astronotların ayak izleri milyonlarca yıl silinmeden kalabilir.',
    visitTr: 'Altıda bir çekim! Üzerinde bugüne kadar yalnızca 12 kişi yürüdü.',
    originTr: 'Ay her yıl bizden yaklaşık 4 santimetre uzaklaşıyor. Tırnakların da aşağı yukarı bu hızla uzar.',
    riddle: { q: 'Ay’daki ayak izleri neden silinmez?', options: ['Rüzgâr ve yağmur olmadığı için', 'Yer çok sert olduğu için', 'Astronotlar boyadığı için'], answer: 0, afterTr: 'Hava yoksa rüzgâr da yok.' },
    ground: { style: 'krater', skyTop: '#000006', skyBottom: '#0a0c18', soil: '#a3a3a8' },
  },
  {
    id: 'mars', nameTr: 'Mars', nickTr: 'Kızıl Gezegen', kind: 'gezegen', color: '#e0603a', radiusKm: 3390,
    distanceTr: '228 milyon km', dayTr: '24 saat 37 dakika', yearTr: '687 gün', tempTr: 'Ortalama −65 °C', moonsTr: '2 (Phobos ve Deimos)',
    gravity: 3.71, escapeSpeed: 5030, air: 0.02,
    wowTr: 'Olimpos Dağı tam 22 km yüksekliğinde: Everest’in iki buçuk katı! Güneş Sistemi’nin en büyük yanardağı.',
    visitTr: 'Günbatımı burada mavi olur. Şu anda yüzeyinde yalnızca robotlar yaşıyor.',
    originTr: 'Kırmızı rengi pastan gelir: toprağında demir var. Eskiden Merih denirdi.',
    riddle: { q: 'Mars neden kırmızı?', options: ['Çok sıcak olduğu için', 'Toprağındaki demir paslandığı için', 'Lavla kaplı olduğu için'], answer: 1, afterTr: 'Tıpkı eski bir bisiklet zinciri gibi.' },
    ground: { style: 'kum', skyTop: '#8f5a3c', skyBottom: '#e3ab7d', soil: '#b5542f' },
  },
  {
    id: 'ceres', nameTr: 'Ceres', nickTr: 'Kuşağın Kraliçesi', kind: 'cuce', color: '#9a9590', radiusKm: 473,
    distanceTr: '414 milyon km', dayTr: '9 saat', yearTr: '4,6 yıl', tempTr: 'Yaklaşık −105 °C', moonsTr: 'Yok',
    gravity: 0.28, escapeSpeed: 510, air: 0,
    wowTr: 'Mars ile Jüpiter arasındaki asteroit kuşağının en büyüğü. Üstündeki parlak lekeler tuz!',
    visitTr: 'Çekimi o kadar az ki tek zıplayışta üç katlı bir evin çatısına çıkarsın.',
    originTr: 'Roma’nın tahıl tanrıçasının adı. İngilizcedeki “cereal” (kahvaltı gevreği) de aynı kökten.',
    riddle: { q: 'Ceres’teki parlak lekeler ne?', options: ['Kar', 'Şehir ışıkları', 'Tuz'], answer: 2, afterTr: 'Yeraltındaki tuzlu su yüzeye çıkıp uçmuş, tuzu kalmış.' },
    ground: { style: 'krater', skyTop: '#000006', skyBottom: '#0a0c18', soil: '#6e6a66' },
  },
  {
    id: 'jupiter', nameTr: 'Jüpiter', nickTr: 'Dev Ağabey', kind: 'gezegen', color: '#d9a878', radiusKm: 69911,
    distanceTr: '778 milyon km', dayTr: '10 saat', yearTr: '12 yıl', tempTr: 'Bulutlarda −110 °C', moonsTr: '100’den fazla',
    gravity: 24.8, escapeSpeed: 59500, air: 0.16,
    wowTr: 'Büyük Kırmızı Leke, Dünya’dan büyük bir fırtına. En az 190 yıldır dinmiyor!',
    visitTr: 'Basacak yer yok: gazdan oluşan bir dev. İndikçe inerdin.',
    originTr: 'Galileo 1610’da teleskobuyla dört büyük uydusunu gördü. Her şeyin Dünya’nın çevresinde dönmediği anlaşıldı!',
    riddle: { q: 'Büyük Kırmızı Leke nedir?', options: ['Dev bir fırtına', 'Kırmızı bir dağ', 'Bir lav gölü'], answer: 0, afterTr: 'İçine Dünya rahatça sığar.' },
    ground: { style: 'bulut', skyTop: '#5b3a24', skyBottom: '#e6bf94', soil: '#d9a878' },
  },
  {
    id: 'io', nameTr: 'İo', nickTr: 'Yanardağ Tarlası', kind: 'uydu', parent: 'jupiter', color: '#e3c54a', radiusKm: 1822,
    distanceTr: 'Jüpiter’e 422.000 km', dayTr: '1,8 Dünya günü', yearTr: '1,8 günde bir tur', tempTr: 'Yaklaşık −130 °C; lavlar 1.600 °C', moonsTr: 'Yok',
    gravity: 1.8, escapeSpeed: 2560, air: 0,
    wowTr: 'Yüzlerce etkin yanardağı var! Lavları uzaya yüzlerce kilometre fışkırabiliyor.',
    visitTr: 'Pizzaya benzemesinin sebebi kükürt: sarı, turuncu ve biraz kokulu.',
    originTr: 'Galileo’nun 1610’da bulduğu dört uydudan biri. Jüpiter’in çekimi onu yoğurup ısıtıyor.',
    riddle: { q: 'İo’nun özelliği ne?', options: ['En çok yanardağı olan cisim', 'Tamamen buz', 'Üstünde orman var'], answer: 0, afterTr: 'Jüpiter onu hamur gibi yoğurduğu için içi sımsıcak.' },
    ground: { style: 'lav', skyTop: '#000006', skyBottom: '#1c1405', soil: '#d8b83c' },
  },
  {
    id: 'europa', nameTr: 'Europa', nickTr: 'Gizli Okyanus', kind: 'uydu', parent: 'jupiter', color: '#e6d9c3', radiusKm: 1561,
    distanceTr: 'Jüpiter’e 671.000 km', dayTr: '3,5 Dünya günü', yearTr: '3,5 günde bir tur', tempTr: 'Yaklaşık −160 °C', moonsTr: 'Yok',
    gravity: 1.31, escapeSpeed: 2025, air: 0,
    wowTr: 'Buz kabuğunun altında büyük olasılıkla dev bir okyanus var. Dünya’daki suyun iki katı olabilir!',
    visitTr: 'Güneş Sistemi’nin en pürüzsüz buz pistlerinden biri. Patenlerini unutma!',
    originTr: 'Bilim insanları canlı aramak için en çok merak edilen yerlerden biri sayıyor.',
    riddle: { q: 'Europa’nın buzunun altında ne olabilir?', options: ['Lav', 'Altın', 'Koca bir okyanus'], answer: 2, afterTr: 'Uzay araçları şimdi bunu araştırmaya gidiyor.' },
    ground: { style: 'buz', skyTop: '#000006', skyBottom: '#0a1220', soil: '#d8d3c6' },
  },
  {
    id: 'ganymede', nameTr: 'Ganymede', nickTr: 'Uyduların Devi', kind: 'uydu', parent: 'jupiter', color: '#b0a594', radiusKm: 2634,
    distanceTr: 'Jüpiter’e 1.070.000 km', dayTr: '7,2 Dünya günü', yearTr: '7,2 günde bir tur', tempTr: 'Yaklaşık −160 °C', moonsTr: 'Yok',
    gravity: 1.43, escapeSpeed: 2741, air: 0,
    wowTr: 'Güneş Sistemi’nin en büyük uydusu. Merkür gezegeninden bile iri!',
    visitTr: 'Kendi mıknatıs kalkanı olan tek uydu. Pusulan burada işe yarayabilir!',
    originTr: 'Galileo’nun bulduğu dört uydunun en büyüğü.',
    riddle: { q: 'Ganymede hangi gezegenden büyük?', options: ['Merkür', 'Dünya', 'Neptün'], answer: 0, afterTr: 'Uydu olmak küçük olmak demek değil.' },
    ground: { style: 'buz', skyTop: '#000006', skyBottom: '#0a0c18', soil: '#9c9284' },
  },
  {
    id: 'callisto', nameTr: 'Callisto', nickTr: 'Krater Koleksiyoncusu', kind: 'uydu', parent: 'jupiter', color: '#857866', radiusKm: 2410,
    distanceTr: 'Jüpiter’e 1.883.000 km', dayTr: '16,7 Dünya günü', yearTr: '16,7 günde bir tur', tempTr: 'Yaklaşık −140 °C', moonsTr: 'Yok',
    gravity: 1.24, escapeSpeed: 2440, air: 0,
    wowTr: 'En çok kraterli dünyalardan biri. Yüzeyi 4 milyar yıldır neredeyse hiç değişmemiş!',
    visitTr: 'Ufukta Jüpiter, bizim gördüğümüz Ay’dan kat kat büyük görünürdü.',
    originTr: 'Galileo’nun dört uydusunun en dıştaki üyesi.',
    riddle: { q: 'Callisto’nun kraterleri nasıl oluştu?', options: ['Dev solucanlar kazdı', 'Gök taşları çarptı', 'Yağmur oydu'], answer: 1, afterTr: 'Rüzgâr ve yağmur olmayınca izler de silinmemiş.' },
    ground: { style: 'krater', skyTop: '#000006', skyBottom: '#0a0c18', soil: '#6b5f50' },
  },
  {
    id: 'saturn', nameTr: 'Satürn', nickTr: 'Halkaların Efendisi', kind: 'gezegen', color: '#ead6a2', radiusKm: 58232,
    distanceTr: '1,4 milyar km', dayTr: '10 saat 42 dakika', yearTr: '29 yıl', tempTr: 'Bulutlarda −140 °C', moonsTr: '250’den fazla',
    gravity: 10.4, escapeSpeed: 35500, air: 0.19,
    wowTr: 'Yeterince büyük bir havuz bulabilsek Satürn suda yüzerdi! Çünkü sudan daha hafif gazlardan oluşuyor.',
    visitTr: 'Halkaları sayısız buz ve kaya parçası. Çoğu yeri bir apartman kadar bile kalın değil.',
    originTr: 'Galileo halkaları gördü ama ne olduğunu anlayamadı: Satürn’ün “kulakları” var gibiydi!',
    riddle: { q: 'Satürn’ün halkaları neden yapılmış?', options: ['Altın tozundan', 'Buz ve kayadan', 'Buluttan'], answer: 1, afterTr: 'Kimi toz kadar, kimi ev kadar büyük parçalar.' },
    ground: { style: 'bulut', skyTop: '#7a6233', skyBottom: '#f3e3b4', soil: '#e0c98f' },
  },
  {
    id: 'titan', nameTr: 'Titan', nickTr: 'Turuncu Sis', kind: 'uydu', parent: 'saturn', color: '#d9973a', radiusKm: 2575,
    distanceTr: 'Satürn’e 1.222.000 km', dayTr: '16 Dünya günü', yearTr: '16 günde bir tur', tempTr: '−179 °C', moonsTr: 'Yok',
    gravity: 1.35, escapeSpeed: 2640, air: 5.4,
    wowTr: 'Yağmuru, nehirleri, gölleri var ama hepsi sıvı doğal gaz! Ocakta yanan gazın sıvı hâli.',
    visitTr: 'Havası çok kalın, çekimi az. Kollarına kanat taksan kuş gibi uçabilirdin!',
    originTr: 'Yunan masallarındaki dev Titanlardan. Kalın havası olan tek uydu o.',
    riddle: { q: 'Titan’da kanat takıp uçmak neden kolay?', options: ['Havası kalın, çekimi az', 'Rüzgârı çok güçlü', 'Yer çok zıplak'], answer: 0, afterTr: 'Çekim Odası’nda balonu bir bırak bakalım!' },
    ground: { style: 'kum', skyTop: '#a3631a', skyBottom: '#e6a94e', soil: '#8a5a22' },
  },
  {
    id: 'enceladus', nameTr: 'Enceladus', nickTr: 'Fıskiyeli Kartopu', kind: 'uydu', parent: 'saturn', color: '#eaf6ff', radiusKm: 252,
    distanceTr: 'Satürn’e 238.000 km', dayTr: '1,4 Dünya günü', yearTr: '1,4 günde bir tur', tempTr: 'Yaklaşık −200 °C', moonsTr: 'Yok',
    gravity: 0.113, escapeSpeed: 239, air: 0,
    wowTr: 'Güney kutbundan uzaya dev su fıskiyeleri fışkırıyor! Satürn’ün bir halkası bu buzdan oluşmuş.',
    visitTr: 'Güneş Sistemi’nin en parlak, en beyaz dünyası. Güneş gözlüğü şart!',
    originTr: 'Adı Yunan efsanelerindeki Enkelados’tan geliyor: depremleri çıkaran dev!',
    riddle: { q: 'Enceladus’tan uzaya ne fışkırıyor?', options: ['Lav', 'Su ve buz', 'Kum'], answer: 1, afterTr: 'Demek ki buzun altında sıvı su var.' },
    ground: { style: 'buz', skyTop: '#000008', skyBottom: '#0b1626', soil: '#e6f3fb' },
  },
  {
    id: 'uranus', nameTr: 'Uranüs', nickTr: 'Yan Yatan', kind: 'gezegen', color: '#9fe3e6', radiusKm: 25362,
    distanceTr: '2,9 milyar km', dayTr: '17 saat', yearTr: '84 yıl', tempTr: 'Bulutlarda −195 °C', moonsTr: 'Yaklaşık 30',
    gravity: 8.87, escapeSpeed: 21300, air: 0.42,
    wowTr: 'Yan yatmış, yuvarlanır gibi dönüyor! Kutuplarında gündüz de gece de yıllarca sürüyor.',
    visitTr: 'Bulutlarında çürük yumurta kokan bir gaz var. Burnunu tut!',
    originTr: 'Teleskopla keşfedilen ilk gezegen (1781). Ondan önce kimse varlığını bilmiyordu.',
    riddle: { q: 'Uranüs’ü diğerlerinden ayıran ne?', options: ['Yan yatmış dönmesi', 'Karpuz gibi yeşil çizgileri', 'Hiç dönmemesi'], answer: 0, afterTr: 'Belki çok eskiden dev bir çarpışma onu devirdi.' },
    ground: { style: 'bulut', skyTop: '#2b6f78', skyBottom: '#c4f2f4', soil: '#9fe3e6' },
  },
  {
    id: 'neptun', nameTr: 'Neptün', nickTr: 'Rüzgârlar Kralı', kind: 'gezegen', color: '#4a7dff', radiusKm: 24622,
    distanceTr: '4,5 milyar km', dayTr: '16 saat', yearTr: '165 yıl', tempTr: 'Bulutlarda −200 °C', moonsTr: '16',
    gravity: 11.15, escapeSpeed: 23500, air: 0.45,
    wowTr: 'Güneş Sistemi’nin en hızlı rüzgârları burada: saatte 2.000 kilometre! Bir yolcu uçağından iki kat hızlı.',
    visitTr: 'Güneş buradan çok parlak bir yıldız gibi görünür. Işığı buraya 4 saatte varır.',
    originTr: 'Önce kâğıt kalemle hesaplandı, sonra teleskopla tam orada bulundu (1846)!',
    riddle: { q: 'Neptün nasıl bulundu?', options: ['Çıplak gözle', 'Matematikle hesaplanarak', 'Bir astronot gördü'], answer: 1, afterTr: 'Matematik bir gezegen buldu!' },
    ground: { style: 'bulut', skyTop: '#101f6b', skyBottom: '#7fa4ff', soil: '#4a7dff' },
  },
  {
    id: 'triton', nameTr: 'Triton', nickTr: 'Ters Yolcu', kind: 'uydu', parent: 'neptun', color: '#d9c4bd', radiusKm: 1353,
    distanceTr: 'Neptün’e 355.000 km', dayTr: '5,9 Dünya günü', yearTr: '5,9 günde bir tur', tempTr: '−235 °C', moonsTr: 'Yok',
    gravity: 0.78, escapeSpeed: 1455, air: 0,
    wowTr: 'Gezegeninin dönüş yönünün tersine dolanan tek büyük uydu. Neptün onu muhtemelen sonradan yakaladı!',
    visitTr: 'En soğuk yerlerden biri. Buzun altından karanlık gaz fıskiyeleri çıkıyor.',
    originTr: 'Deniz tanrısı Neptün’ün oğlunun adı.',
    riddle: { q: 'Triton neden “Ters Yolcu”?', options: ['Baş aşağı durduğu için', 'Gezegeninin dönüşünün tersine dolandığı için', 'Geri geri gittiği için'], answer: 1, afterTr: 'Bu, sonradan yakalandığının ipucu.' },
    ground: { style: 'buz', skyTop: '#000008', skyBottom: '#0c1220', soil: '#d3beb7' },
  },
  {
    id: 'pluton', nameTr: 'Plüton', nickTr: 'Kalpli Cüce', kind: 'cuce', color: '#d3b89a', radiusKm: 1188,
    distanceTr: '5,9 milyar km', dayTr: '6,4 Dünya günü', yearTr: '248 yıl', tempTr: 'Yaklaşık −230 °C', moonsTr: '5',
    gravity: 0.62, escapeSpeed: 1212, air: 0,
    wowTr: 'Üstünde kalp şeklinde dev bir buz ovası var. 2015’te bir uzay aracı fotoğrafını çekti!',
    visitTr: 'Keşfedildiğinden beri Güneş’in çevresinde bir turu bile tamamlamadı.',
    originTr: 'Adını 1930’da 11 yaşındaki Venetia adlı bir kız önerdi. Yani neredeyse senin yaşında biri!',
    riddle: { q: 'Plüton’un adını kim önerdi?', options: ['Bir kral', 'Bir robot', '11 yaşında bir çocuk'], answer: 2, afterTr: 'Bir gün sıra sende olabilir.' },
    ground: { style: 'buz', skyTop: '#01010a', skyBottom: '#131a33', soil: '#cbb195' },
  },
  {
    id: 'halley', nameTr: 'Halley', nickTr: 'Kirli Kartopu', kind: 'kuyruklu', color: '#a7dcf5', radiusKm: 5.5,
    distanceTr: 'Sürekli değişiyor', dayTr: 'Yaklaşık 2 gün', yearTr: 'Yaklaşık 76 yıl', tempTr: 'Güneş’e yakınken ısınıp buharlaşır', moonsTr: 'Yok',
    gravity: 0.00049, escapeSpeed: 2.3, air: 0,
    wowTr: 'Bir dağ kadar buz, toz ve kaya. Güneş’e yaklaşınca milyonlarca kilometrelik kuyruk çıkarır!',
    visitTr: 'Zıplarsan bir daha düşmezsin! Çekimi seni geri çekemeyecek kadar zayıf.',
    originTr: 'En son 1986’da geldi, yine 2061’de gelecek. O gün kaç yaşında olacağını hesapla!',
    riddle: { q: 'Halley bir daha ne zaman gelecek?', options: ['Gelecek yıl', '2061’de', 'Hiç gelmeyecek'], answer: 1, afterTr: 'Takvimine not al!' },
    ground: { style: 'krater', skyTop: '#01010a', skyBottom: '#12324a', soil: '#4a4542' },
  },
];

const BY_ID = new Map(WORLDS.map((w) => [w.id, w]));

export function getWorld(id: string): World {
  const w = BY_ID.get(id as WorldId);
  if (!w) throw new Error(`Bilinmeyen dünya: ${id}`);
  return w;
}
export function findWorld(id: string | null | undefined): World | undefined {
  return BY_ID.get(id as WorldId);
}

export const PLANETS: WorldId[] = ['merkur', 'venus', 'dunya', 'mars', 'jupiter', 'saturn', 'uranus', 'neptun'];
export const GALILEO_MOONS: WorldId[] = ['io', 'europa', 'ganymede', 'callisto'];
