# Backend durumu

**Biten**
- Online oda: 16 kişiye kadar, herkes birbirini görüyor
- Yürüme, koşma, zıplama, çarpışma
- Birinci şahıs kamera, yürürken hafif baş sallanması
- El feneri (F). Arkadaşların feneri de görünüyor, aynı anda en yakın 3 kişininki
- `.glb` model yükleme (`model.js`)
- Canavar oyunda: dolaşıyor, görüyor, koşanı duyuyor, kovalıyor, yakalıyor. Engellerin etrafından dolaşıyor. Ayarları `shared/ayarlar.js` içindeki `CANAVAR`
- Bağlantı kopunca otomatik yeniden bağlanma
- Olay sistemi (`olaylar.js`)

**Sırada (Bölüm 1)**
- [ ] Özel oda, oda kodu ve davet linki, oda başına en fazla 4 oyuncu

**Bilinen eksikler**
- Yakalanan oyuncu 4 saniye yatıp köyün ortasında kalkıyor. Arkadaşını kaldırma, kazanma ve kaybetme henüz yok
- Sunucu konumlara güveniyor, hile kontrolü yok
- Telefon ve tablet kontrolü yok

**Diğerlerine not**
- Tasarım: `.glb` yükleme hazır, kullanımı `CLAUDE.md` içinde. Fener ve kamera da hazır, ışık ayarını artık yapabilirsin. Fenerin rengi ve gücü `fener.js` başındaki `ISIK` satırında, değiştirmek istersen lidere söyle.
- Tasarım: `canavar-deneme.html` içinde fener yere bakıyor, `fener.position.set(0, 0, 0)` eklenince düzelir.
- Tasarım: `index.html` içinde iki küçük değişiklik yaptım: model yükleyicinin yolu ve "F: el feneri" yazısı.
- Ses: Canavar olayları da hazır (`canavar_yeri`, `kovalama_basladi`, `kovalama_bitti`, `yakalandi`, `kaldirildi`). Bölüm 1 sesleri bitince canavar seslerine geçebilirsin.
- Ses: `fener` olayı hazır, `{ acik }` ile açma ve kapama için ayrı ses çalabilirsin.
