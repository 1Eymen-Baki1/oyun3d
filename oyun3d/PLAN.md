# Plan

Şu an: **Bölüm 1**

Bu dosya ile `durum/` klasörü çelişirse bu dosya geçerlidir.
Bir bölümde üç kişinin işi bitince birlikte oynayıp deneyin. Lider onaylayınca yukarıdaki satırı değiştirir ve sonraki bölüm başlar.

## Oyun

**Terk edilmiş, lanetli bir köyde geçen online korku oyunu.** Oyuncular birlikte köyden kaçmaya çalışır.

Ekibin kararları:

- **Tür:** Birlikte kaçış, online
- **Oda:** Oyuncu özel oda kurar, arkadaşlarını davet eder
- **Yer:** Terk edilmiş lanetli köy, gece
- **Kamera:** Birinci şahıs
- **Görünüm:** Gerçekçi

Başlangıç önerileri (lider değiştirebilir):

- Bir odada 1-4 oyuncu olur.
- Köyün çıkış kapısında 3 kilit vardır. Evlere saklanmış 3 anahtarı bulup kapıyı açarsınız.
- Köyde tek bir canavar dolaşır. Görürse veya koşma sesi duyarsa kovalar.
- Canavar yakaladığı oyuncuyu yere düşürür. Arkadaşı yanına gelip kaldırabilir.
- Herkes düşerse oyun kaybedilir. Kapıdan çıkan kurtulur.
- Herkesin el feneri vardır.

**Teknik karar:** Şimdiki web altyapısıyla devam ediyoruz. Üç kişinin kurulum yapmadan ve Claude ile birlikte çalışması için en kolayı bu. İstenirse sonra Windows programı olarak da paketlenebilir.

## Tasarımcının yeni işi: canavar

Tasarımın Bölüm 1 işleri bitti. Backend'i beklemeden bu işe **şimdi** başlayabilir, Bölüm 2'nin açılması gerekmez.

- [ ] Canavarın görünüşü: uzun boylu, sıska, kolları fazla uzun, karanlıkta parlayan gözler. Özgün olsun, bilinen bir oyun veya film canavarına benzemesin
- [ ] Dört hareket: bekleme, yavaş yürüme, koşma, saldırma
- [ ] Sis ve karanlıkta uzaktan ürkütücü bir siluet olarak seçilsin
- [ ] Deneme sayfası: canavarı tek başına gösteren, dört hareketi düğmelerle değiştiren bir sayfa

**Dosyalar (tasarımın):** `public/js/canavar.js` ve `public/canavar-deneme.html`. Deneme sayfası http://localhost:3000/canavar-deneme.html adresinden açılır.

Şimdilik `.glb` yüklemeden, `dunya.js`'teki gibi kodla yapılır. Hazır model desteği gelince değiştirilebilir.
Backend sonradan kolayca bağlasın diye dosya şu yapıda olsun:

    export class Canavar {
      constructor(sahne) {}
      yerlestir({ x, y, z, aci }) {}  // y: ayak hizası, aci 0 iken yüzü -z yönüne bakar
      hareket(ad) {}                  // "bekle", "yuru", "kos", "saldir"
      guncelle(dt) {}                 // her karede çağrılır, dt saniye
      kaldir() {}                     // sahneden siler
    }

Canavarı oyuna eklemek, hareket ettirmek ve yapay zekâsı backend'in işi. `main.js`'e dokunma.

## Bölüm 1: Köyde gezmek

Hedef: Bir odada buluşup karanlık köyde el feneriyle dolaşmak.

**Backend ve lider**
- [ ] 3D model (`.glb`) yükleme desteği
- [ ] Birinci şahıs kamera ve el feneri (F tuşu)
- [ ] Özel oda: "Oda kur" ve "Odaya katıl", oda kodu, davet linki
- [ ] Oda başına en fazla 4 oyuncu, odalar birbirini görmez

**Tasarım**
- [x] Gece havası: koyu gökyüzü, ay ışığı, sis. Çimen yeşili ve renkli kutular gidecek
- [x] Toprak yol, gerçekçi zemin dokusu, kuru ağaçlar
- [x] Köyün yerleşimi: 5-6 ev, kuyu, mezarlık, çıkış kapısı
- [x] İlk harabe ev
- [x] Giriş ekranının korku görünümü, "Oda kur" ve "Odaya katıl" düğmelerinin tasarımı

**Ses**
- [ ] Sürekli çalan gece ortamı: rüzgâr, uzaktan köpek, baykuş
- [ ] Toprakta ayak sesi. Her adım aynı olmasın, 3-4 farklı ses sırayla çalsın
- [ ] Zıplama ve yere inme sesleri
- [ ] El feneri tık sesi

## Bölüm 2: Kaçış

Hedef: Baştan sona oynanan, kazanılıp kaybedilen bir oyun.

**Backend ve lider**
- [ ] Anahtarlar her oyunda rastgele evlere yerleşir, E tuşuyla alınır
- [ ] Canavar: dolaşma, görme, duyma, kovalama. Sunucu yönetir
- [ ] Yakalanma, arkadaşını kaldırma, kazanma ve kaybetme

**Tasarım**
- [ ] Canavar modeli ve hareketleri (yukarıdaki "Tasarımcının yeni işi")
- [ ] Oyuncu modeli (arkadaşların seni böyle görür)
- [ ] Diğer evler ve içleri, anahtar, kilitli kapı
- [ ] Ekrandaki anahtar sayısı, kazanma ve kaybetme ekranları

**Ses**
- [ ] Canavarın nefesi, adımı, çığlığı. Yaklaştıkça yükselsin
- [ ] Kovalama müziği ve kalp atışı
- [ ] Anahtar alma, kilit açılma, kapı gıcırtısı
- [ ] Yakalanma, kazanma ve kaybetme sesleri

## Bölüm 3: Korkuyu artırmak

**Backend ve lider**
- [ ] El feneri pili ve köyde bulunan piller
- [ ] Saklanma yerleri: dolap, yatak altı
- [ ] Rastgele olaylar: ışık titremesi, kapı çarpması, uzakta beliren gölge

**Tasarım**
- [ ] Köyün hikâyesini anlatan notlar ve izler
- [ ] Rastgele olayların görüntüleri
- [ ] Ayrıntılar: eski eşyalar, örümcek ağı, toz

**Ses**
- [ ] Rastgele olayların sesleri, fısıltılar
- [ ] Ev içi ile dışarısının farklı duyulması
- [ ] Bütün seslerin seviyesini dengelemek

## Bölüm 4: Yayın

- **Backend ve lider:** Oyunu internete koymak, hile kontrolü, istenirse Windows programı yapmak
- **Tasarım:** Zayıf bilgisayarlar için düşük kalite ayarı, tanıtım görselleri
- **Ses:** Menü müziği, ses ayarı

## Olay isimleri

Üç kişi beklemeden çalışabilsin diye isimler baştan belli. Backend bu isimlerle duyurur, ses ve tasarım bunları dinler.
Hazır olanlar `CLAUDE.md` tablosunda. Aşağıdakiler henüz yok, backend ekledikçe o tabloya taşır.

| Olay | Ne zaman | Yanında gelen bilgi | Bölüm |
|---|---|---|---|
| `fener` | El feneri açılıp kapanınca | `{ acik }` | 1 |
| `anahtar_alindi` | Anahtar alınınca | `{ kalan }` | 2 |
| `kilit_acildi` | Kapıdaki bir kilit açılınca | `{ kalan }` | 2 |
| `kapi_acildi` | Çıkış kapısı açılınca | yok | 2 |
| `canavar_yeri` | Canavar hareket ettikçe | `{ uzaklik }` | 2 |
| `kovalama_basladi` | Canavar seni kovalamaya başlayınca | yok | 2 |
| `kovalama_bitti` | Canavar seni kaybedince | yok | 2 |
| `yakalandi` | Bir oyuncu yere düşünce | `{ id, sen }` | 2 |
| `kaldirildi` | Bir oyuncu kaldırılınca | `{ id, sen }` | 2 |
| `kazandiniz` | Oyun kazanılınca | yok | 2 |
| `kaybettiniz` | Herkes düşünce | yok | 2 |

## Model, doku ve ses kuralları

- Yalnızca ücretsiz kullanıma izin veren dosyalar alın. **CC0** en rahatı, kaynak göstermek gerekmez.
- Doku için Poly Haven ve ambientCG, ses için Freesound (aramayı CC0 ile sınırlayın) iyi başlangıçtır.
- Her dosyanın linkini ve lisansını kendi `durum/` dosyanıza yazın.
- Model: `.glb`, tercihen 5 MB altı. Doku: en fazla 1024x1024. Ses: `.mp3` veya `.ogg`.
- Dosya adında Türkçe harf ve boşluk olmasın: `harabe_ev_1.glb`, `adim_toprak_1.mp3`
