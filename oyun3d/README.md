# Oyunumuz

Tarayıcıda oynanan, online çok oyunculu 3D oyun. 3 kişi, herkes kendi Claude'uyla geliştiriyor.

- **Ne yapacağız:** `PLAN.md`
- **Kim neyi değiştirir, kurallar:** `CLAUDE.md`
- **Kim nerede kaldı:** `durum/` klasörü

## Çalıştırma

1. Bir kere: https://nodejs.org adresinden Node.js **LTS** sürümünü kur.
2. `baslat.bat` dosyasına çift tıkla. İlk açılışta gerekenleri indirir, sonra oyunu tarayıcıda açar.

Mac/Linux'ta: `npm install`, ardından `npm start`, sonra http://localhost:3000

Çok oyunculuyu tek başına denemek için oyunu iki pencerede yan yana aç.
Aynı Wi-Fi'daki arkadaşın, siyah pencerede yazan "Aynı Wi-Fi" adresinden girebilir.
Windows güvenlik duvarı sorarsa yalnızca **özel ağlara** izin ver.

Kod değişince: `public` klasörü için sayfayı yenile, `server` veya `shared` için siyah pencereyi kapatıp `baslat.bat`'ı yeniden aç.

## Her çalışmada

1. GitHub Desktop'ta **Pull**
2. Claude'una rolünü söyle (aşağıdaki mesaj) ve işini yap
3. Oyunu açıp dene
4. **Commit**, sonra **Push**. Bozuk hali push etme.

## Claude'una yazacağın ilk mesaj

Repo linkini ekleyip kendi rolünün mesajını yapıştır.

**Backend ve lider**

> Bu repodaki oyunu 3 kişi geliştiriyoruz. Ben backend tarafındayım ve ekip lideriyim. Önce CLAUDE.md, PLAN.md ve durum klasörünü oku, sonra şu anki bölümde bana düşen işe başlayalım. Repo: LİNK

**Tasarım**

> Bu repodaki oyunu 3 kişi geliştiriyoruz. Ben tasarımdan sorumluyum. Önce CLAUDE.md, PLAN.md ve durum klasörünü oku, sonra şu anki bölümde bana düşen işe başlayalım. Sadece tasarım dosyalarını değiştir. Repo: LİNK

**Ses**

> Bu repodaki oyunu 3 kişi geliştiriyoruz. Ben seslerden sorumluyum. Önce CLAUDE.md, PLAN.md ve durum klasörünü oku, sonra şu anki bölümde bana düşen işe başlayalım. Sadece ses dosyalarını değiştir. Repo: LİNK
