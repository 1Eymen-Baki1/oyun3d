// Oda: içerideki oyuncuların listesi ve kuralları.
import { AYAR } from "../shared/ayarlar.js";

const sinirla = (sayi, alt, ust) => Math.min(ust, Math.max(alt, sayi));
const yuvarla = (sayi) => Math.round(sayi * 100) / 100;

export class Oda {
  constructor() {
    this.oyuncular = new Map();
    this.sonId = 0;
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
      x: yuvarla((Math.random() - 0.5) * 6),
      y: 0,
      z: yuvarla((Math.random() - 0.5) * 6),
      aci: 0,
      bakis: 0, // yukarı-aşağı bakış
      fener: true,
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
    if (![x, y, z, aci, bakis].every(Number.isFinite)) return;
    oyuncu.x = yuvarla(sinirla(x, -AYAR.HARITA, AYAR.HARITA));
    oyuncu.y = yuvarla(sinirla(y, 0, 50));
    oyuncu.z = yuvarla(sinirla(z, -AYAR.HARITA, AYAR.HARITA));
    oyuncu.aci = yuvarla(aci);
    oyuncu.bakis = yuvarla(sinirla(bakis, -1.6, 1.6));
    oyuncu.fener = fener === true;
  }

  ozet({ id, isim, renk, x, y, z, aci, bakis, fener }) {
    return { id, isim, renk, x, y, z, aci, bakis, fener };
  }

  yayinla() {
    if (this.oyuncular.size === 0) return;
    const liste = [...this.oyuncular.values()].map(this.ozet);
    const mesaj = JSON.stringify({ t: "durum", oyuncular: liste });
    for (const { ws } of this.oyuncular.values()) {
      if (ws.readyState === ws.OPEN) ws.send(mesaj);
    }
  }
}
