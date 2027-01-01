# Tasarım durumu

**Biten (Bölüm 1)**
- Gece havası: koyu gökyüzü, ay, ay ışığı, sis
- Toprak zemin ve yol (dokular kodla üretiliyor), kuru ağaçlar
- Köy: 5 kapalı ev, ilk harabe ev, kuyu, mezarlık, çıkış kapısı
- Korku giriş ekranı, "Oda kur" ve "Odaya katıl" tasarımı (yazı tipi: Alegreya, Google Fonts, OFL)

- Canavar (`canavar.js`): 4 hareket, deneme sayfası `/canavar-deneme.html`

**Sırada**
- [ ] Birinci şahıs kamera ve fener gelince ışık ayarı
- [ ] Daha gerçekçi doku ve modeller (CC0), `.glb` desteği gelince

**Diğerlerine not**
- Backend: `#oda-kur` şimdilik eskisi gibi oyuna sokuyor. `#oda-kodu` ve `#odaya-katil` kapalı duruyor, bağlayınca `disabled` kaldırılmalı.
- `ENGELLER` yenilendi; yeni türler: ev, duvar, kuyu, mezar, kapi, agac. Renk alanı yok.
- Backend: canavar bağlanmaya hazır: `new Canavar(sahne)`, `yerlestir`, `hareket`, `guncelle(dt)`, `kaldir`.
