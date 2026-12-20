# Uygulama notları

Bir büyük için: oyunda bilerek yapılan sadeleştirmeler ve bilgilerin nereden geldiği.

## Bilerek sadeleştirilenler

1. **Güneş Sistemi sahnesi:** Gezegenlerin *yönleri* tarihe göre hesaplanır (ortalama boylam, yuvarlak yörünge; birkaç derece sapabilir). Boylar ve uzaklıklar ekrana sığsın diye çok küçültülmüştür ve ekranda bu yazar. Gerçek boy oranları "Gerçek Boylar", gerçek uzaklık oranları "Işık Yolculuğu" gözlüğündedir.
2. **Uyduların yerleri** (Dünya'nın Ay'ı dahil, yalnız bu sahnede) gerçek tarihe göre değildir.
3. **Ay'ın evreleri** sahnesi ölçeksizdir; "Gerçekte ne kadar uzak?" düğmesi gerçek oranı gösterir. "Bu Gece" sekmesindeki Ay ise bilgisayarın tarihine göre hesaplanır.
4. **Tutulmalar** sahnesinde boylar ve gölgeler büyütülmüştür.
5. **Çekim Odası:** Zıplamada hava direnci sayılmaz (Venüs'te gerçekte biraz fark ederdi). Gaz devlerinde basacak yer yoktur; oyun bulutların üstünde hayali bir zemin kullanır ve Jüpiter'in kartı "basacak yer yok" der. Düşen nesnelerde hava direnci ve kaldırma kuvveti hesaba katılır.
6. **Roket Rampası** gerçek roket denklemini kullanır ama çekim ve hava kayıpları tek bir sayıya indirgenmiştir. Roket parçalarının değerleri gerçek bir rokete ait değildir.
7. **Yıldız Fabrikası:** Bir yıldızın sonunu yalnızca kütlesinin belirlediği varsayılır. Gerçekte bileşimi ve eşi olup olmaması da etkiler.
8. **Yumuşak İniş:** Ana motorun gücü her dünyanın çekimine göre ayarlanır; böylece zor olan şey dünyanın kendisi değil, hızı yönetmek olur.
9. **Yörünge Sapanı**'ndaki çekim güçleri oyun içindir; kurallar (yaklaştıkça artan çekim) gerçektir.

## Bilgiler

- Dünya kartları, bilgi kartları ve bilmeceler genel gökbilim bilgisiyle yazıldı. Geliştirme sırasında **canlı kaynaktan kontrol edilenler**: Jüpiter ve Satürn'ün uydu sayıları ile 2 Ağustos 2027 Güneş tutulmasının Türkiye'den parçalı görüneceği. Ötekiler tek tek bir kaynakla karşılaştırılmadı.
- Göz atmanı önereceğim, zamanla eskiyebilecek bilgiler: uydu sayıları (her yıl yenileri bulunuyor), "Neptün'e giden tek araç Voyager 2", "Ay'da 12 kişi yürüdü".
- Göktaşı yağmuru geceleri yıldan yıla bir gün oynayabilir.

## Güvenlik

- Güneş tutulması sekmesinde, gerçek Güneş'e çıplak gözle, dürbünle ya da güneş gözlüğüyle bakmama uyarısı hep görünür.
- `public/_headers` içindeki güvenlik kuralı derlemede sayfaya da eklenir; oyun hiçbir dış adrese bağlanamaz.

## Tasarım kararları

- Kilit, can, kaybetme ve ceza süresi yok. Başarısız iniş hava yastığıyla, yanlış cevap "Hmm…" ile karşılanır.
- Her sürükleme işinin tıklama ya da klavye karşılığı vardır.
- Dokunmatik ekran ve telefon hedeflenmedi.
