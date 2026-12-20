/**
 * Takımyıldızlar. Yıldız konumları gerçek gökyüzü koordinatlarıdır (J2000):
 * ra = sağ açıklık (saat), dec = dik açıklık (derece), mag = parlaklık (küçük = daha parlak).
 */

export type ConstellationId =
  | 'kralice' | 'buyuk-ayi' | 'calgi' | 'kucuk-ayi' | 'kugu' | 'avci' | 'kanatli-at' | 'kartal' | 'ikizler' | 'boga' | 'aslan' | 'yay' | 'akrep';

export type StarTint = 'mavi' | 'beyaz' | 'sari' | 'turuncu' | 'kirmizi';

export interface Star {
  ra: number;
  dec: number;
  mag: number;
  name?: string;
  tint?: StarTint;
}

export interface Constellation {
  id: ConstellationId;
  nameTr: string;
  latin: string;
  icon: string;
  level: 'kolay' | 'orta' | 'zor';
  /** Türkiye'den akşamları en iyi görüldüğü aylar */
  monthsTr: string;
  /** 0–11; "bu gece" önerisi için */
  months: number[];
  stars: Star[];
  lines: [number, number][];
  storyTr: string;
  starFactTr: string;
  findTr: string;
}

const s = (ra: number, dec: number, mag: number, name?: string, tint?: StarTint): Star => ({ ra, dec, mag, name, tint });

export const CONSTELLATIONS: Constellation[] = [
  {
    id: 'kralice', nameTr: 'Kraliçe', latin: 'Cassiopeia', icon: '👑', level: 'kolay', monthsTr: 'Eylül – Şubat', months: [8, 9, 10, 11, 0, 1],
    stars: [s(0.153, 59.15, 2.28, 'Caph'), s(0.675, 56.54, 2.24, 'Schedar', 'turuncu'), s(0.945, 60.72, 2.15), s(1.43, 60.24, 2.68, 'Ruchbah'), s(1.907, 63.67, 3.35, 'Segin', 'mavi')],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4]],
    storyTr: 'Tahtında oturan kendini beğenmiş bir kraliçe. Gökyüzünde bazen W, bazen M harfi gibi görünür!',
    starFactTr: 'Türkiye’den bakınca hiç batmaz: Kutup Yıldızı’nın çevresinde döner durur.',
    findTr: 'Kuzeye bak, beş yıldızlık kocaman bir W ara.',
  },
  {
    id: 'buyuk-ayi', nameTr: 'Büyük Ayı (Büyük Kepçe)', latin: 'Ursa Major', icon: '🐻', level: 'kolay', monthsTr: 'Şubat – Temmuz', months: [1, 2, 3, 4, 5, 6],
    stars: [s(11.062, 61.75, 1.79, 'Dubhe', 'turuncu'), s(11.031, 56.38, 2.37, 'Merak'), s(11.897, 53.69, 2.44, 'Phecda'), s(12.257, 57.03, 3.31, 'Megrez'), s(12.9, 55.96, 1.77, 'Alioth'), s(13.399, 54.93, 2.04, 'Mizar'), s(13.792, 49.31, 1.86, 'Alkaid', 'mavi')],
    lines: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]],
    storyTr: 'Bu yedi yıldız, Büyük Ayı’nın sırtı ve kuyruğu. Çoğu kişi onu dev bir kepçeye benzetir.',
    starFactTr: 'Mizar’a dikkatli bak: yanında minik bir yıldız daha var, Alkor. Eskiden onunla göz muayenesi yapılırmış!',
    findTr: 'Kuzeye bak. Kepçenin ucundaki iki yıldız (Merak ve Dubhe) Kutup Yıldızı’nı gösterir.',
  },
  {
    id: 'calgi', nameTr: 'Çalgı', latin: 'Lyra', icon: '🎵', level: 'kolay', monthsTr: 'Haziran – Kasım', months: [5, 6, 7, 8, 9, 10],
    stars: [s(18.616, 38.784, 0.03, 'Vega', 'mavi'), s(18.746, 37.605, 4.34), s(18.835, 33.363, 3.52, 'Sheliak'), s(18.982, 32.69, 3.25, 'Sulafat'), s(18.908, 36.899, 4.28)],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 1]],
    storyTr: 'Ünlü ozan Orfe’nin lir adlı çalgısı. Öyle güzel çalarmış ki kayalar bile dinlermiş.',
    starFactTr: 'Vega yaz gecelerinin en parlak yıldızlarından. Işığı bize 25 yılda ulaşır.',
    findTr: 'Yazın tam tepene bak. En parlak mavi-beyaz yıldız Vega’dır.',
  },
  {
    id: 'kucuk-ayi', nameTr: 'Küçük Ayı', latin: 'Ursa Minor', icon: '🧸', level: 'orta', monthsTr: 'Bütün yıl', months: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
    stars: [s(2.53, 89.264, 1.98, 'Kutup Yıldızı', 'sari'), s(17.537, 86.586, 4.35, 'Yıldun'), s(16.766, 82.037, 4.21), s(15.734, 77.794, 4.32), s(14.845, 74.155, 2.08, 'Kochab', 'turuncu'), s(15.345, 71.834, 3.05, 'Pherkad'), s(16.292, 75.755, 4.95)],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]],
    storyTr: 'Kuyruğunun ucunda Kutup Yıldızı var. Bütün gökyüzü onun çevresinde dönüyormuş gibi görünür.',
    starFactTr: 'Kutup Yıldızı hep kuzeyi gösterir. Yanındaki Yıldun’un adı ise Türkçe “yıldız” sözcüğünden gelir!',
    findTr: 'Büyük Kepçe’nin ucundaki iki yıldızı birleştir, beş kat uzat: karşına Kutup Yıldızı çıkar.',
  },
  {
    id: 'kugu', nameTr: 'Kuğu', latin: 'Cygnus', icon: '🦢', level: 'kolay', monthsTr: 'Temmuz – Kasım', months: [6, 7, 8, 9, 10],
    stars: [s(20.69, 45.28, 1.25, 'Deneb'), s(20.37, 40.257, 2.23, 'Sadr', 'sari'), s(20.77, 33.97, 2.48, undefined, 'turuncu'), s(19.75, 45.131, 2.87), s(19.938, 35.083, 3.89), s(19.512, 27.96, 3.05, 'Albireo', 'turuncu')],
    lines: [[0, 1], [1, 2], [1, 3], [1, 4], [4, 5]],
    storyTr: 'Samanyolu’nun üstünde kanat açmış uçan bir kuğu. Uzun boynu aşağıya uzanır.',
    starFactTr: 'Albireo teleskopla bakınca ikiye ayrılır: biri altın sarısı, biri mavi!',
    findTr: 'Yaz gecelerinde tepede büyük bir haç ara. Deneb kuyruğudur.',
  },
  {
    id: 'avci', nameTr: 'Avcı (Orion)', latin: 'Orion', icon: '🏹', level: 'orta', monthsTr: 'Aralık – Mart', months: [11, 0, 1, 2],
    stars: [s(5.585, 9.934, 3.39, 'Meissa', 'mavi'), s(5.919, 7.407, 0.5, 'Betelgeuse', 'kirmizi'), s(5.419, 6.35, 1.64, 'Bellatrix', 'mavi'), s(5.533, -0.299, 2.23, 'Mintaka', 'mavi'), s(5.604, -1.202, 1.69, 'Alnilam', 'mavi'), s(5.679, -1.943, 1.77, 'Alnitak', 'mavi'), s(5.796, -9.67, 2.09, 'Saiph', 'mavi'), s(5.242, -8.202, 0.13, 'Rigel', 'mavi')],
    lines: [[0, 1], [0, 2], [1, 5], [2, 3], [3, 4], [4, 5], [5, 6], [3, 7], [6, 7]],
    storyTr: 'Kemeri üç yıldızdan oluşan dev bir avcı. Kış gecelerinin en kolay bulunan takımyıldızı.',
    starFactTr: 'Betelgeuse kırmızı, Rigel mavi. Mavi yıldızlar kırmızılardan çok daha sıcaktır!',
    findTr: 'Kışın güneye bak, yan yana dizilmiş üç parlak yıldızı ara: avcının kemeri.',
  },
  {
    id: 'kanatli-at', nameTr: 'Kanatlı At', latin: 'Pegasus', icon: '🐴', level: 'orta', monthsTr: 'Eylül – Aralık', months: [8, 9, 10, 11],
    stars: [s(23.079, 15.205, 2.49, 'Markab'), s(23.063, 28.083, 2.42, 'Scheat', 'kirmizi'), s(0.14, 29.09, 2.06, 'Alpheratz'), s(0.221, 15.184, 2.83, 'Algenib', 'mavi'), s(22.691, 10.831, 3.4, 'Homam'), s(22.17, 6.198, 3.53), s(21.736, 9.875, 2.39, 'Enif', 'turuncu'), s(22.717, 30.221, 2.94)],
    lines: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [4, 5], [5, 6], [1, 7]],
    storyTr: 'Efsanelerin uçan atı Pegasus. Gövdesi gökyüzünde kocaman bir kare çizer, ama baş aşağı uçar!',
    starFactTr: 'Güneş’ten başka bir yıldızın çevresinde bulunan ilk gezegenlerden biri bu takımyıldızdadır (51 Pegasi b).',
    findTr: 'Sonbaharda güneyde dört yıldızdan oluşan büyük kareyi bul.',
  },
  {
    id: 'kartal', nameTr: 'Kartal', latin: 'Aquila', icon: '🦅', level: 'orta', monthsTr: 'Temmuz – Ekim', months: [6, 7, 8, 9],
    stars: [s(19.771, 10.613, 2.72, 'Tarazed', 'turuncu'), s(19.846, 8.868, 0.77, 'Altair'), s(19.922, 6.407, 3.71, 'Alshain', 'sari'), s(19.425, 3.115, 3.36), s(19.09, 13.863, 2.99), s(19.104, -4.883, 3.43, undefined, 'mavi'), s(20.188, -0.821, 3.24)],
    lines: [[0, 1], [1, 2], [0, 4], [1, 3], [3, 5], [2, 6]],
    storyTr: 'Zeus’un şimşeklerini taşıyan kartal. Vega ve Deneb’le birlikte “Yaz Üçgeni”ni kurar.',
    starFactTr: 'Altair o kadar hızlı döner ki topaç gibi yassılaşmıştır. Bir turu yalnızca 9 saat!',
    findTr: 'Yazın güneyde, iki yanında birer küçük yıldız olan parlak yıldızı ara: Altair.',
  },
  {
    id: 'ikizler', nameTr: 'İkizler', latin: 'Gemini', icon: '👬', level: 'orta', monthsTr: 'Ocak – Nisan', months: [0, 1, 2, 3],
    stars: [s(7.577, 31.888, 1.58, 'Castor'), s(7.755, 28.026, 1.14, 'Pollux', 'turuncu'), s(7.186, 30.245, 4.41), s(6.732, 25.131, 3.06), s(6.383, 22.514, 2.87, undefined, 'kirmizi'), s(7.335, 21.982, 3.53), s(7.068, 20.57, 4.01), s(6.629, 16.399, 1.93, 'Alhena')],
    lines: [[0, 1], [0, 2], [2, 3], [3, 4], [1, 5], [5, 6], [6, 7]],
    storyTr: 'Birbirinden hiç ayrılmayan ikiz kardeşler: Castor ve Pollux. Yan yana dururlar.',
    starFactTr: 'Castor tek yıldız gibi görünür ama aslında altı yıldızlık bir ailedir!',
    findTr: 'Avcı’nın sol üstünde, yan yana iki parlak yıldız ara.',
  },
  {
    id: 'boga', nameTr: 'Boğa', latin: 'Taurus', icon: '🐂', level: 'orta', monthsTr: 'Kasım – Mart', months: [10, 11, 0, 1, 2],
    stars: [s(5.438, 28.608, 1.65, 'Elnath', 'mavi'), s(5.627, 21.143, 3.0), s(4.599, 16.509, 0.86, 'Aldebaran', 'turuncu'), s(4.477, 19.18, 3.53), s(4.382, 17.543, 3.76), s(4.33, 15.628, 3.65), s(4.011, 12.49, 3.47)],
    lines: [[1, 2], [0, 3], [3, 4], [4, 5], [5, 2], [5, 6]],
    storyTr: 'Avcı’ya doğru koşan kızgın bir boğa. V biçimindeki yıldızlar yüzü, uzun çizgiler boynuzları.',
    starFactTr: 'Boğanın kırmızı gözü Aldebaran. Sırtında ise çıplak gözle görülen minik bir küme var: Ülker!',
    findTr: 'Avcı’nın kemerini sağ yukarı doğru uzat, turuncu Aldebaran’a varırsın.',
  },
  {
    id: 'aslan', nameTr: 'Aslan', latin: 'Leo', icon: '🦁', level: 'zor', monthsTr: 'Şubat – Haziran', months: [1, 2, 3, 4, 5],
    stars: [s(10.139, 11.967, 1.35, 'Regulus', 'mavi'), s(10.122, 16.763, 3.49), s(10.333, 19.842, 2.01, 'Algieba', 'turuncu'), s(10.278, 23.417, 3.44), s(9.879, 26.007, 3.88), s(9.764, 23.774, 2.98, undefined, 'sari'), s(11.235, 20.524, 2.56, 'Zosma'), s(11.237, 15.43, 3.34), s(11.818, 14.572, 2.13, 'Denebola')],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6], [6, 8], [8, 7], [7, 0]],
    storyTr: 'Yatmış dinlenen kocaman bir aslan. Başı ve yelesi ters bir soru işaretine benzer.',
    starFactTr: 'Kalbindeki Regulus’un adı “küçük kral” demek.',
    findTr: 'İlkbaharda güneyde, yüksekte ters duran bir soru işareti ara.',
  },
  {
    id: 'yay', nameTr: 'Yay (Çaydanlık)', latin: 'Sagittarius', icon: '🫖', level: 'zor', monthsTr: 'Temmuz – Eylül', months: [6, 7, 8],
    stars: [s(18.097, -30.424, 2.98, undefined, 'turuncu'), s(18.35, -29.828, 2.7, undefined, 'turuncu'), s(18.403, -34.385, 1.85, 'Kaus Australis'), s(18.466, -25.422, 2.82, undefined, 'turuncu'), s(18.761, -26.991, 3.17), s(18.921, -26.297, 2.05, 'Nunki', 'mavi'), s(19.116, -27.67, 3.32), s(19.044, -29.88, 2.6, 'Ascella')],
    lines: [[0, 1], [0, 2], [1, 2], [1, 3], [3, 4], [1, 4], [4, 5], [5, 6], [6, 7], [7, 4], [7, 2]],
    storyTr: 'Adı Yay ama herkes onu çaydanlığa benzetir. Ağzından çıkan buhar da Samanyolu!',
    starFactTr: 'Çaydanlığın ağzının ilerisinde galaksimizin merkezi var. Orada dev bir kara delik oturuyor.',
    findTr: 'Yazın güneyde, ufka yakın bir çaydanlık ara. Çay saati!',
  },
  {
    id: 'akrep', nameTr: 'Akrep', latin: 'Scorpius', icon: '🦂', level: 'zor', monthsTr: 'Haziran – Ağustos', months: [5, 6, 7],
    stars: [s(16.091, -19.805, 2.62, undefined, 'mavi'), s(16.006, -22.622, 2.32, 'Dschubba', 'mavi'), s(15.981, -26.114, 2.89, undefined, 'mavi'), s(16.353, -25.593, 2.88, undefined, 'mavi'), s(16.49, -26.432, 1.09, 'Antares', 'kirmizi'), s(16.598, -28.216, 2.82, undefined, 'mavi'), s(16.836, -34.293, 2.29, undefined, 'turuncu'), s(16.864, -38.047, 3.0, undefined, 'mavi'), s(16.91, -42.361, 3.62, undefined, 'turuncu'), s(17.203, -43.239, 3.33), s(17.622, -42.998, 1.86, 'Sargas'), s(17.793, -40.127, 3.03), s(17.56, -37.104, 1.62, 'Shaula', 'mavi')],
    lines: [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12]],
    storyTr: 'Avcı’yı sokan akrep! Bu yüzden ikisi gökyüzünde hiç birlikte görünmez: biri doğarken öteki batar.',
    starFactTr: 'Kalbindeki Antares dev bir kırmızı yıldız. Güneş’in yerine koysak Mars’ın ötesine taşardı!',
    findTr: 'Yaz akşamları güneyde, ufka yakın kırmızı bir yıldız ve kıvrık bir kuyruk ara.',
  },
];

export function getConstellation(id: string): Constellation | undefined {
  return CONSTELLATIONS.find((c) => c.id === id);
}

/** Küre üzerindeki konumu düz tahtaya aktarır (gnomonik). Gökyüzüne bakar gibi: doğu solda, kuzey yukarıda. */
export function projectStars(stars: Star[], width: number, height: number, pad: number): { x: number; y: number }[] {
  const rad = Math.PI / 180;
  const vec = stars.map((st) => {
    const a = st.ra * 15 * rad;
    const d = st.dec * rad;
    return [Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)];
  });
  const c = [0, 1, 2].map((i) => vec.reduce((sum, v) => sum + v[i], 0));
  const len = Math.hypot(c[0], c[1], c[2]);
  const [cx, cy, cz] = c.map((v) => v / len);
  const a0 = Math.atan2(cy, cx);
  const east = [-Math.sin(a0), Math.cos(a0), 0];
  const north = [-cz * Math.cos(a0), -cz * Math.sin(a0), Math.hypot(cx, cy)];
  const flat = vec.map((v) => {
    const k = v[0] * cx + v[1] * cy + v[2] * cz;
    return {
      x: -(v[0] * east[0] + v[1] * east[1]) / k,
      y: -(v[0] * north[0] + v[1] * north[1] + v[2] * north[2]) / k,
    };
  });
  const xs = flat.map((p) => p.x);
  const ys = flat.map((p) => p.y);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const k = Math.min((width - pad * 2) / (x1 - x0), (height - pad * 2) / (y1 - y0));
  return flat.map((p) => ({
    x: width / 2 + (p.x - (x0 + x1) / 2) * k,
    y: height / 2 + (p.y - (y0 + y1) / 2) * k,
  }));
}
