/** Doğru mu, Uydurma mı? kartları */

export interface QuizCard {
  id: string;
  textTr: string;
  truth: boolean;
  whyTr: string;
  icon: string;
}

const q = (id: string, icon: string, truth: boolean, textTr: string, whyTr: string): QuizCard => ({ id, icon, truth, textTr, whyTr });

export const QUIZ: QuizCard[] = [
  q('k01', '🌗', false, 'Ay’ın evreleri Dünya’nın gölgesi yüzünden oluşur.', 'Gölge yalnızca Ay tutulmasında işe karışır. Evreler, Ay’ın aydınlık yarısının ne kadarını gördüğümüze bağlı.'),
  q('k02', '🔥', false, 'En sıcak gezegen, Güneş’e en yakın olan Merkür’dür.', 'Birinci Venüs! Kalın havası ısıyı battaniye gibi tutuyor.'),
  q('k03', '🛁', true, 'Satürn dev bir havuza konsa yüzerdi.', 'Sudan daha hafif gazlardan oluşuyor. Yalnız o kadar büyük bir havuz bulmak zor!'),
  q('k04', '🤫', true, 'Uzay boşluğunda bağırsan sesini kimse duymaz.', 'Ses, hava gibi bir şeyin içinde yol alır. Boşlukta taşıyacak hava yok.'),
  q('k05', '📅', true, 'Venüs’ün kendi çevresinde bir dönüşü, bir yılından uzundur.', 'Kendi çevresinde 243, Güneş’in çevresinde 225 günde döner.'),
  q('k06', '🧱', false, 'Çin Seddi Ay’dan çıplak gözle görülür.', 'Çok uzun ama çok da ince. Ay’dan bakan astronotlar görmediklerini söyledi.'),
  q('k07', '👣', true, 'Ay’daki ayak izleri milyonlarca yıl kalabilir.', 'Orada silecek rüzgâr ve yağmur yok.'),
  q('k08', '🌞', true, 'Güneş bir yıldızdır.', 'Bize en yakın yıldız o. Bu yüzden bu kadar parlak.'),
  q('k09', '🌍', false, 'Yazın hava sıcak olur, çünkü Dünya Güneş’e yaklaşır.', 'Tam tersi: Dünya en yakın noktasına ocak başında gelir. Mevsimler eksenin eğikliğinden.'),
  q('k10', '🌠', false, 'Kayan yıldızlar gerçekten düşen yıldızlardır.', 'Çoğu kum tanesi kadar taşlar! Havaya çok hızlı girince parlarlar.'),
  q('k11', '🧑‍🚀', true, 'Astronotlar uzayda birkaç santimetre uzar.', 'Çekim bastırmayınca omurga hafifçe açılır. Dünya’ya dönünce eski boylarına gelirler.'),
  q('k12', '💡', true, 'Güneş’ten çıkan ışık Dünya’ya yaklaşık 8 dakikada gelir.', 'Yani Güneş’i hep 8 dakika önceki hâliyle görürsün.'),
  q('k13', '🌙', false, 'Ay kendi ışığını üretir.', 'Ay, Güneş ışığını yansıtan dev bir kaya. Asfalt kadar koyu renkli üstelik!'),
  q('k14', '🥶', true, 'Merkür’de gece, Dünya’nın Güney Kutbu’ndan daha soğuktur.', 'Gece −180 °C! Isıyı tutacak havası yok.'),
  q('k15', '🌀', true, 'Jüpiter’de Dünya’dan büyük bir fırtına var.', 'Büyük Kırmızı Leke. En az 190 yıldır esiyor.'),
  q('k16', '🎈', false, 'Uzayda hiç çekim yoktur.', 'Çekim her yerde var! Astronotlar düşerken ileri de gittikleri için süzülür gibi görünür.'),
  q('k17', '💎', true, 'Bilim insanları Neptün’ün içinde elmas yağabileceğini düşünüyor.', 'Dev basınç karbonu sıkıştırıp elmasa çevirebilir. Laboratuvarda benzeri denendi.'),
  q('k18', '🕳️', false, 'Kara delikler elektrik süpürgesi gibi her şeyi emer.', 'Uzaktan normal bir yıldız gibi çekerler. Yalnız çok yaklaşan kaçamaz.'),
  q('k19', '🔭', true, 'Galileo, Jüpiter’in dört uydusunu 1610’da keşfetti.', 'İo, Europa, Ganymede ve Callisto. Bugün onlara Galileo uyduları diyoruz.'),
  q('k20', '🚀', false, 'Roketler havayı iterek ilerler, bu yüzden uzayda çalışmaz.', 'Gazı geriye fırlatıp ileri giderler. Havaya ihtiyaçları yok.'),
  q('k21', '🧲', true, 'Dünya dev bir mıknatıs gibi davranır.', 'Bu mıknatıs kalkanı bizi Güneş’ten gelen parçacıklardan korur. Kutup ışıkları da onun eseri.'),
  q('k22', '⭐', true, 'Mavi yıldızlar kırmızı yıldızlardan daha sıcaktır.', 'Musluğun tersi: gökyüzünde mavi sıcak, kırmızı serin.'),
  q('k23', '🌑', false, 'Ay’ın öbür yüzü hep karanlıktır.', 'Orası da Güneş görür. Biz göremiyoruz, çünkü Ay hep aynı yüzünü bize dönük tutar.'),
  q('k24', '🧂', true, 'Ceres’in parlak lekeleri tuzdur.', 'Yeraltından çıkan tuzlu su uçunca geriye tuz kalmış.'),
  q('k25', '🦖', true, 'Dinozorların yok olmasında dev bir gök taşının payı var.', 'Yaklaşık 66 milyon yıl önce Meksika kıyısına çarptı; krateri hâlâ orada.'),
  q('k26', '🪐', false, 'Halkası olan tek gezegen Satürn’dür.', 'Jüpiter, Uranüs ve Neptün’ün de ince halkaları var. Satürn’ünki en gösterişlisi.'),
  q('k27', '🏔️', true, 'Güneş Sistemi’nin en büyük yanardağı Mars’tadır.', 'Olimpos Dağı 22 kilometre yüksekliğinde.'),
  q('k28', '🌌', true, 'Evrende kum tanelerinden çok yıldız olabilir.', 'Dünya’daki bütün kumsalları saysan bile! Kimse tam saymadı ama hesaplar böyle diyor.'),
  q('k29', '🧊', false, 'Kuyruklu yıldızın kuyruğu hep arkasında kalır.', 'Kuyruk her zaman Güneş’in tersine uzanır. Uzaklaşırken kuyruk önden gider!'),
  q('k30', '🌅', true, 'Mars’ta günbatımı mavidir.', 'Havadaki ince toz mavi ışığı bize doğru bırakır. Dünya’nın tam tersi!'),
  q('k31', '🛰️', true, 'Uluslararası Uzay İstasyonu’ndaki astronotlar günde 16 gündoğumu görür.', 'İstasyon Dünya’nın çevresini yaklaşık 90 dakikada dolanır.'),
  q('k32', '🥚', true, 'Uranüs’ün bulutları çürük yumurta kokar.', 'Hidrojen sülfür gazı yüzünden. Neyse ki çok uzakta.'),
  q('k33', '📏', false, 'Dünya ile Ay arasına en çok beş Dünya sığar.', 'Tam 30 Dünya sığar! Çizimlerde hep olduğundan yakın gösterilir.'),
  q('k34', '🩸', true, 'Kanındaki demir bir yıldızın içinde üretildi.', 'Demir dev yıldızlarda oluşur ve patlayınca uzaya saçılır. Sen yıldız tozusun!'),
  q('k35', '🌡️', false, 'Güneş’in her yeri aynı sıcaklıktadır.', 'Yüzeyi 5.500 °C, merkezi ise 15 milyon derece!'),
  q('k36', '🌕', true, 'Ay tutulması yalnızca dolunayda olabilir.', 'Dünya’nın gölgesi Güneş’in tam tersindedir. Ay oraya ancak dolunayda gelir.'),
  q('k37', '👽', false, 'Mars’ta uzaylılar bulundu.', 'Henüz hiçbir yerde bulunmadı. Ama aramaya devam ediyoruz!'),
  q('k38', '🌏', true, 'Dünya kendi çevresinde dönerken ekvatorda saatte 1.600 km hız yapar.', 'Hava ve biz de birlikte döndüğümüz için fark etmeyiz.'),
  q('k39', '🦅', true, 'Ay’da çekiç ile tüy aynı anda yere düşer.', '1971’de bir astronot gerçekten denedi! Sen de Çekim Odası’nda dene.'),
  q('k40', '☄️', false, 'Halley kuyruklu yıldızı her yıl görünür.', 'Yaklaşık 76 yılda bir gelir. Sıradaki randevu 2061!'),
];
