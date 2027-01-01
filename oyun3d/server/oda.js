// Oda: içerideki oyuncuların listesi ve kuralları.
import { AYAR, CANAVAR } from "../shared/ayarlar.js";
import { Canavar } from "./canavar.js";

const sinirla = (sayi, alt, ust) => Math.min(ust, Math.max(alt, sayi));
const yuvarla = (sayi) => Math.round(sayi * 100) / 100;

const baslangic = () => ({
  x: yuvarla((Math.random() - 0.5) * 6),
  y: 0,
  z: yuvarla((Math.random() - 0.5) * 6),
});

export class Oda {
  constructor() {
    this.oyuncular = new Map();
    this.sonId = 0;
    this.canavar = new Canavar();
  }

  ekle(ws, isim) {
    if (this.oyuncular.size >= AYAR.MAX_OYUNCU) {
      ws.send(JSON.stringify({ t: "dolu" }));
      return null;
    }
    const id = ++this.sonId;
    const temizIsim = String(isim ?? "").trim().slice(0, AYAR.ISIM_UZUNLUK);
    const oyuncu = {
      id,
      ws,
      isim: temizIsim || `Oyuncu ${id}`,
      renk: (id * 137) % 360, // her oyuncuya farklı renk
      ...baslangic(),
      aci: 0,
      bakis: 0, // yukarı-aşağı bakış
      fener: true,
      hiz: 0,
      dustu: 0, // kalan yerde yatma süresi, 0 ise ayakta
      korunma: CANAVAR.KORUNMA, // bu süre bitene kadar canavar onu fark etmez
    };
    this.oyuncular.set(id, oyuncu);
    ws.send(JSON.stringify({ t: "hosgeldin", oyuncu: this.ozet(oyuncu) }));
    console.log(`+ ${oyuncu.isim} girdi (${this.oyuncular.size} kişi)`);
    return oyuncu;
  }

  cikar(oyuncu) {
    this.oyuncular.delete(oyuncu.id);
    console.log(`- ${oyuncu.isim} çıktı (${this.oyuncular.size} kişi)`);
  }

  hareket(oyuncu, { x, y, z, aci, bakis, fener }) {
    if (oyuncu.dustu || ![x, y, z, aci, bakis].every(Number.isFinite)) return;
    oyuncu.x = yuvarla(sinirla(x, -AYAR.HARITA, AYAR.HARITA));
    oyuncu.y = yuvarla(sinirla(y, 0, 50));
    oyuncu.z = yuvarla(sinirla(z, -AYAR.HARITA, AYAR.HARITA));
    oyuncu.aci = yuvarla(aci);
    oyuncu.bakis = yuvarla(sinirla(bakis, -1.6, 1.6));
    oyuncu.fener = fener === true;
  }

  ozet({ id, isim, renk, x, y, z, aci, bakis, fener, dustu }) {
    return { id, isim, renk, x, y, z, aci, bakis, fener, dustu: dustu > 0 };
  }

  // Oyunun kuralları burada ilerler. dt: geçen süre (saniye)
  guncelle(dt) {
    const oyuncular = [...this.oyuncular.values()];
    if (oyuncular.length === 0) {
      this.canavar.basaDon();
      return;
    }
    for (const o of oyuncular) {
      // Mesajlar düzensiz gelir, bu yüzden hız yumuşatılarak ölçülür.
      const anlik = o.eski ? Math.hypot(o.x - o.eski.x, o.z - o.eski.z) / dt : 0;
      o.hiz += (anlik - o.hiz) * Math.min(1, dt * 5);
      o.eski = { x: o.x, z: o.z };
      o.korunma = Math.max(0, o.korunma - dt);
      if (o.dustu) {
        o.dustu = Math.max(0, o.dustu - dt);
        if (!o.dustu) this.kaldir(o);
      }
    }
    const yakalanan = this.canavar.guncelle(dt, oyuncular);
    if (yakalanan) {
      yakalanan.dustu = CANAVAR.DUSME_SURESI;
      console.log(`! Canavar ${yakalanan.isim} oyuncusunu yakaladı`);
    }
  }

  // Şimdilik düşen oyuncu köyün ortasında kalkar. Arkadaşını kaldırma Bölüm 2'de.
  kaldir(oyuncu) {
    Object.assign(oyuncu, baslangic(), { hiz: 0, eski: null, korunma: CANAVAR.KORUNMA });
    const { x, y, z } = oyuncu;
    oyuncu.ws.send(JSON.stringify({ t: "kalk", x, y, z }));
  }

  yayinla() {
    if (this.oyuncular.size === 0) return;
    const liste = [...this.oyuncular.values()].map(this.ozet);
    const mesaj = JSON.stringify({ t: "durum", oyuncular: liste, canavar: this.canavar.ozet() });
    for (const { ws } of this.oyuncular.values()) {
      if (ws.readyState === ws.OPEN) ws.send(mesaj);
    }
  }
}
