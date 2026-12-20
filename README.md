# Emireo Uzay Lab

10 yaşındaki Emir için tarayıcıda çalışan, serbest keşif tarzı bir uzay laboratuvarı. Emirberg Kimya Lab'ın uzaydaki kardeşi.

## Oynamak

**İnternetten:** <https://ekizilkaya.github.io/emireo-uzay-lab/>

**Bilgisayarda, internetsiz (Windows):** `Baslat.bat` dosyasına çift tıkla. Oyun varsayılan tarayıcıda açılır; siyah pencere açık kaldığı sürece çalışır. Bilgisayarda [Node.js LTS](https://nodejs.org) kurulu olmalıdır.

Hesap, reklam ya da dış bağlantı yoktur. İlerleme yalnızca o tarayıcıda (`localStorage`) tutulur ve hiçbir yere gönderilmez. Klavye ve fareli bir bilgisayar için tasarlandı, en az 1280×720 ekran önerilir (daha küçüğünde sahne küçültülür).

## Odalar

| Kısayol | Oda | Ne yapılır |
|---|---|---|
| `1` | Güneş Sistemi | Gezegenlerin gerçek tarihe göre yönleri, 20 dünya kartı ve bilmecesi, gerçek boylar, ışığın Güneş'ten yolculuğu |
| `2` | Ay Gözlemevi | Ay'ı sürükle, Dünya'dan görünüşünü izle; tutulmalar, mevsimler, bu geceki gerçek Ay, Evre Avı |
| `3` | Takımyıldız Atölyesi | 13 gerçek takımyıldızı çiz, kendi takımyıldızını yap |
| `4` | Yıldız Fabrikası | Gaz miktarını seç, yıldızın doğumunu ve sonunu izle (5 farklı son) |
| `5` | Çekim Odası | 20 dünyada zıpla, tartıl; çekiç ile tüyü aynı anda bırak |
| `6` | Roket Rampası | Kademe kademe roket kur; yörünge, Ay ya da Mars'a uç |
| `7` | Oyun Salonu | Yumuşak İniş, Yörünge Sapanı (10 bölüm), Gezegen Ekspresi, Doğru mu Uydurma mı (40 kart), Gezegen Treni |
| `8` | Keşif Defteri | Dünyalar, gökyüzü, keşifler, 24 rozet, yazdırılabilir diploma |

52 merak görevi vardır; üstteki **Görevler** düğmesinden açılır.

Ayarlar → **Büyükler Köşesi** (düğmeye 3 saniye basılı tut): ilerlemeyi dışa/içe aktar, sıfırla, oyuncu adını değiştir.

## Komutlar

| Komut | Ne yapar |
|---|---|
| `npm install` | Paketleri kurar |
| `npm run dev` | Geliştirme sunucusu |
| `npm run build` | Tip kontrolü + derleme (`dist/`) |
| `npm test` | Birim, veri bütünlüğü ve duman testleri |
| `npm run lint` | ESLint |

`Baslat.bat` yalnızca `dist/` yoksa derler. Kodu değiştirdikten sonra `npm run build` çalıştır.

## Yayın

`main` dalına her gönderimde `.github/workflows/deploy.yml` testleri çalıştırır, oyunu derler ve GitHub Pages'e koyar; bir iki dakika sürer. Test kırılırsa eski sürüm yayında kalır.

İnternetteki oyun ile `Baslat.bat` ayrı ayrı kayıt tutar. İlerlemeyi taşımak için Ayarlar → Büyükler Köşesi → dışa aktar / içe aktar.

## Kod yapısı

```
src/
  app/        Kabuk: yönlendirme, yan menü, ölçekleme, hata yakalama
  features/   Odalar (solar, moon, sky, stars, gravity, rocket, arcade, notebook)
              ve ortak parçalar (quests, onboarding, mascot, settings)
  domain/     Saf kurallar ve fizik (React'siz, testli)
  data/       İçerik: dünyalar, takımyıldızlar, görevler, rozetler, kartlar, bölümler
  three/      3B sahne yardımcıları
  state/      Zustand deposu ve kayıt
  audio/      Sentezlenen sesler
  ui/         Ortak bileşenler
  i18n/tr.ts  Arayüz metinleri
```

Odalar ilerlemeyi doğrudan değiştirmez: `found('tür:ayrıntı')` ve `best('kimlik', değer)` çağırır. `domain/progress.ts` bundan görevleri, rozetleri ve unvanı hesaplar.

## İçerik eklemek

Her eklemeden sonra `npm test` çalıştır; testler hatalı kimlikleri, ulaşılamayan görevleri, 150 karakteri aşan metinleri ve çözülemeyen sapan bölümlerini yakalar.

- **Bilgi kartı:** `src/data/quiz.ts`
- **Görev:** `src/data/quests.ts` (koşullar `src/domain/types.ts` içindeki `Condition` türleriyle yazılır)
- **Rozet:** `src/data/badges.ts`
- **Sapan bölümü:** `src/data/slingLevels.ts`
- **Takımyıldız:** `src/data/constellations.ts`
- **Puan ve unvan eşikleri:** `src/data/config.ts`

## Derin bağlantılar

`#/sistem?dunya=mars` · `#/sistem?gozluk=boy` · `#/ay?sekme=tutulma` · `#/gokyuzu?t=avci` · `#/cekim?dunya=ay&sekme=birak` · `#/oyunlar/sapan?bolum=4` · `#/defter?sekme=diploma`

Lisanslar: [CREDITS.md](CREDITS.md). Sadeleştirmeler ve kontrol edilmesi iyi olacak bilgiler: [NOTLAR.md](NOTLAR.md).
