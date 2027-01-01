# Claude için proje kuralları

Bu oyunu 3 kişi, 3 ayrı bilgisayardan, herkes kendi Claude'uyla geliştiriyor.
Diğer kişilerin sohbetlerini göremezsin. Ortak bilgi yalnızca bu repodadır.

Three.js + Node.js (express, ws). Derleme adımı yok, düz JavaScript modülleri.
Koddaki isimler ve yorumlar Türkçe. Nasıl çalıştırılacağı `README.md` içinde.

## İşe başlarken

1. Kullanıcının rolünü bil: **backend ve lider**, **tasarım** veya **ses**. Söylemediyse sor.
2. Reponun son halinden çalıştığından emin ol (Pull).
3. `PLAN.md` dosyasını ve `durum/` klasöründeki üç dosyayı oku. Şu anki bölümde bu role düşen işi yap, sonraki bölüme atlama.

## Kimin dosyası hangisi

| Rol | Dosyalar |
|---|---|
| Tasarım | `public/index.html`, `public/style.css`, `public/js/dunya.js`, `public/js/karakter.js`, `public/js/arayuz.js`, `public/js/canavar.js`, `public/canavar-deneme.html`, `public/modeller/` |
| Ses | `public/js/ses.js`, `public/sesler/` |
| Backend ve lider | `PLAN.md`, `CLAUDE.md`, `README.md`, `server/`, `shared/`, `public/js/ag.js`, `public/js/kontrol.js`, `public/js/main.js`, `public/js/olaylar.js`, `public/js/fener.js`, `public/js/model.js`, `public/js/oyundaki-canavar.js`, `package.json` |

- Yalnızca kullanıcının rolüne ait dosyaları değiştir.
- Başka bir alanda değişiklik gerekiyorsa o dosyaya dokunma. Kullanıcıya, ilgili arkadaşına gönderebileceği kısa bir mesaj yaz: hangi dosyada ne gerekiyor ve neden.
- Lider parçaları birleştirir ve bölümün bittiğine karar verir. Bozulan bir şeyi düzeltmek için diğer dosyalara dokunabilir, ama dosyanın sahibine haber verir.
- İstisna: haritadaki engellerin yerleri `shared/ayarlar.js` içindeki `ENGELLER` listesindedir. Bu listeyi tasarım da değiştirebilir.

## Bölümler nasıl konuşur

Oyunda bir şey olunca `olaylar.js` ile duyurulur, isteyen bölüm dinler:

    yay("zipla");              // backend duyurur
    dinle("zipla", () => {});  // ses veya tasarım dinler

| Olay | Ne zaman |
|---|---|
| `oyuna_girdi` | Sen oyuna girince |
| `oyuncu_girdi` | Başka biri girince |
| `oyuncu_cikti` | Başka biri çıkınca |
| `adim` | Yürürken her adımda |
| `zipla` | Zıplayınca |
| `yere_indi` | Yere inince |
| `fener` | Kendi fenerini açıp kapatınca, `{ acik }` bilgisiyle gelir |
| `canavar_yeri` | Saniyede 20 kez, `{ uzaklik }` ile. Metre cinsinden sana uzaklığı |
| `kovalama_basladi` | Canavar seni kovalamaya başlayınca |
| `kovalama_bitti` | Canavar seni bırakınca veya yakalayınca |
| `yakalandi` | Bir oyuncu yere düşünce, `{ id, sen }`. `sen` true ise düşen sensin |
| `kaldirildi` | Düşen oyuncu kalkınca, `{ id, sen }` |

Backend yeni bir olay eklerse bu tabloya da yazar.

## Hazır 3D model kullanmak

Dosyayı `public/modeller/` içine koy, sonra:

    import { modelYukle } from "./model.js";
    const { model, animasyonlar } = await modelYukle("harabe_ev_1.glb");
    grup.add(model);

## İşi bitirirken

1. Oyunu çalıştırıp dene. Çok oyunculu bir şeyse iki pencereyle dene.
2. Yalnızca kendi rolünün `durum/` dosyasını güncelle: ne bitti, sırada ne var, diğerlerinin bilmesi gereken ne var. Kısa tut.
3. Kullanıcıya commit edip push etmesini hatırlat.

Şifre veya API anahtarını repoya koyma. İnternetten alınan ses ve modellerin kaynağını ve lisansını `durum/` dosyana yaz.
