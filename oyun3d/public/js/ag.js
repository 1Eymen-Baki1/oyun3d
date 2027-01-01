// Ağ: sunucuyla konuşan kısım.
export class Ag {
  constructor(olaylar) {
    this.olaylar = olaylar;
    this.ws = null;
  }

  katil(isim) {
    this.isim = isim;
    this.baglan();
  }

  baglan() {
    const protokol = location.protocol === "https:" ? "wss" : "ws";
    const ws = new WebSocket(`${protokol}://${location.host}`);
    this.ws = ws;
    let dolu = false;

    ws.onopen = () => this.gonder({ t: "katil", isim: this.isim });

    ws.onmessage = (e) => {
      const mesaj = JSON.parse(e.data);
      if (mesaj.t === "hosgeldin") {
        this.olaylar.uyari("");
        this.olaylar.hosgeldin(mesaj.oyuncu);
      } else if (mesaj.t === "durum") {
        this.olaylar.durum(mesaj.oyuncular, mesaj.canavar);
      } else if (mesaj.t === "kalk") {
        this.olaylar.kalk(mesaj);
      } else if (mesaj.t === "dolu") {
        dolu = true;
        ws.close();
      }
      // Sunucudan gelen yeni mesaj türlerini buraya ekle.
    };

    ws.onclose = () => {
      this.olaylar.uyari(
        dolu ? "Oda dolu, yer açılınca gireceksin." : "Bağlantı koptu, yeniden bağlanılıyor.",
      );
      setTimeout(() => this.baglan(), 2000);
    };
  }

  gonder(mesaj) {
    if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(mesaj));
  }

  konumGonder({ konum, aci, bakisDik, fenerAcik }) {
    this.gonder({
      t: "hareket", x: konum.x, y: konum.y, z: konum.z, aci, bakis: bakisDik, fener: fenerAcik,
    });
  }
}
