# Kaynaklar ve lisanslar

## Gezegen ve uydu görselleri

Hepsi projeye gömülüdür (`src/assets/`); oyun çalışırken hiçbir dış adrese bağlanılmaz. Özgün haritalar küçültülüp WebP'ye çevrildi; `kure/` klasöründeki küçük toplar bu haritalardan üretildi.

| Görsel | Kaynak | Lisans |
|---|---|---|
| Güneş, Merkür, Venüs (hava), Dünya, bulutlar, Ay, Mars, Jüpiter, Satürn ve halkası, Uranüs, Neptün | [Solar System Scope](https://www.solarsystemscope.com/textures/) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Ceres ve Halley | Solar System Scope'un **kurgusal** Ceres dokusu, rengi değiştirilerek | CC BY 4.0 |
| İo, Europa, Ganymede, Callisto, Enceladus | [NASA 3D Resources](https://github.com/nasa/NASA-3D-Resources) | Kamu malı |
| Plüton | Wikimedia Commons, "Pluto-map-sept-16-2015.jpg" (NASA / JHUAPL / SwRI verisi, düzenleyen snowfall-the-cat) | CC BY-SA 4.0 |
| Titan, Triton | Bu proje için kodla üretildi (gerçek harita değildir) | Proje ile aynı |

Plüton dokusu CC BY-SA 4.0 olduğu için, onu değiştirip yayınlarsan aynı lisansla paylaşman gerekir.

## Yazı tipleri

`@fontsource` paketleriyle gömülüdür.

| Yazı tipi | Kullanım | Lisans |
|---|---|---|
| Baloo 2 (Ek Type) | Başlıklar | SIL Open Font License 1.1 |
| Nunito (Vernon Adams ve katkıda bulunanlar) | Gövde metni | SIL Open Font License 1.1 |

## Sesler

Bütün sesler `src/audio/sound.ts` içinde Web Audio API ile çalışma anında üretilir; ses dosyası yoktur.

## Diğer çizimler

- Logo, maskot Nova, roket, iniş aracı, astronot, yıldız ve galaksi çizimleri bu proje için SVG ve Canvas ile yapıldı.
- Simgeler işletim sisteminin emoji yazı tipinden gelir.

## Yazılım

React, React Router, Zustand, three.js, Vite, Vitest, Testing Library, ESLint ve Prettier (MIT); TypeScript (Apache 2.0).
