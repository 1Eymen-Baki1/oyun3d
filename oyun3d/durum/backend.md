# Backend durumu

**Biten**
- Online oda: 16 kişiye kadar, herkes birbirini görüyor
- Yürüme, koşma, zıplama, çarpışma
- Birinci şahıs kamera, yürürken hafif baş sallanması
- El feneri (F). Arkadaşların feneri de görünüyor, aynı anda en yakın 3 kişininki
- `.glb` model yükleme (`model.js`)
- Bağlantı kopunca otomatik yeniden bağlanma
- Olay sistemi (`olaylar.js`)

**Sırada (Bölüm 1)**
- [ ] Özel oda, oda kodu ve davet linki, oda başına en fazla 4 oyuncu

**Bilinen eksikler**
- Sunucu konumlara güveniyor, hile kontrolü yok
- Telefon ve tablet kontrolü yok

**Diğerlerine not**
- Tasarım: `.glb` yükleme hazır, kullanımı `CLAUDE.md` içinde. Fener ve kamera da hazır, ışık ayarını artık yapabilirsin. Fenerin rengi ve gücü `fener.js` başındaki `ISIK` satırında, değiştirmek istersen lidere söyle.
- Tasarım: `index.html` içinde iki küçük değişiklik yaptım: model yükleyicinin yolu ve "F: el feneri" yazısı.
- Ses: `fener` olayı hazır, `{ acik }` ile açma ve kapama için ayrı ses çalabilirsin.
