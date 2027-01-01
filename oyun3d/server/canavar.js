// Canavarın aklı: dolaşır, görür, duyar, kovalar, yakalar.
// Görünüşü public/js/canavar.js içinde, ayarları shared/ayarlar.js içinde.
import { AYAR, CANAVAR } from "../shared/ayarlar.js";
import { enYakinBos, gorusAcik, yolBul } from "./yol.js";

// Dolaşırken uğradığı yerler
const DURAKLAR = [
  [-25, -17], [-32, -24], [20, -20], [26, 4], [20, 17], [-10, 19], [-23, 0],
  [0, 30], [0, -29], [8, -9], [-26, 27], [30, 30], [0, 12],
].map(([x, z]) => enYakinBos(x, z));

const uzaklik = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const rastgele = (liste) => liste[Math.floor(Math.random() * liste.length)];

export class Canavar {
  constructor() {
    this.basaDon();
  }

  basaDon() {
    this.x = DURAKLAR[0].x;
    this.z = DURAKLAR[0].z;
    this.aci = 0;
    this.hareket = "bekle";
    this.hedefId = null; // kovaladığı oyuncu
    this.sonGorulen = null;
    this.gormedi = 0;
    this.gec("dolas");
  }

  // Durumlar: dolas, suphelen, bakin, kovala, saldir, dinlen
  gec(durum) {
    this.durum = durum;
    this.sure = 0;
    this.yol = null;
    this.yolYasi = Infinity;
    this.varis = null;
    this.vurdu = false;
  }

  // Yakaladığı oyuncuyu döndürür, yoksa null.
  guncelle(dt, oyuncular) {
    this.sure += dt;
    const avlar = oyuncular.filter((o) => !o.dustu && o.korunma <= 0);

    if (this.durum !== "saldir" && this.durum !== "dinlen") this.cevreyiDinle(avlar);

    switch (this.durum) {
      case "dolas":
        this.varis ??= this.durakSec(avlar);
        if (this.yuru(this.varis, CANAVAR.DOLASMA_HIZI, dt)) this.gec("bakin");
        this.hareket = "yuru";
        break;
      case "suphelen":
        this.hareket = "yuru";
        if (this.yuru(this.sonGorulen, CANAVAR.SUPHE_HIZI, dt)) this.gec("bakin");
        break;
      case "bakin":
        this.hareket = "bekle";
        if (this.sure > 2.5) this.gec("dolas");
        break;
      case "kovala":
        this.kovala(dt, avlar);
        break;
      case "saldir":
        return this.saldir(dt, avlar);
      case "dinlen":
        this.hareket = "bekle";
        if (this.sure > 3) this.gec("dolas");
        break;
    }
    return null;
  }

  cevreyiDinle(avlar) {
    let gorulen = null;
    let duyulan = null;
    for (const o of avlar) {
      const u = uzaklik(this, o);
      if (this.goruyor(o, u)) {
        if (!gorulen || u < uzaklik(this, gorulen)) gorulen = o;
      } else {
        const menzil = o.hiz > AYAR.HIZ + 1.5 ? CANAVAR.KOSMA_DUYMA : o.hiz > 1 ? CANAVAR.YURUME_DUYMA : 0;
        if (u < menzil) duyulan = o;
      }
    }
    if (gorulen) {
      this.hedefId = gorulen.id;
      this.sonGorulen = { x: gorulen.x, z: gorulen.z };
      this.gormedi = 0;
      if (this.durum !== "kovala") this.gec("kovala");
    } else if (duyulan) {
      this.sonGorulen = { x: duyulan.x, z: duyulan.z };
      if (this.durum === "dolas" || this.durum === "bakin") this.gec("suphelen");
    }
  }

  goruyor(o, u) {
    const menzil = o.fener ? CANAVAR.FENERLI_GORME : CANAVAR.GORME;
    if (u > menzil) return false;
    if (u > 4) {
      // Yüzü -z yönüne bakar. Yaklaşık 130 derecelik bir alanı görür.
      const ileri = (-Math.sin(this.aci) * (o.x - this.x) - Math.cos(this.aci) * (o.z - this.z)) / u;
      if (ileri < 0.42 && this.durum !== "kovala") return false;
    }
    return gorusAcik(this, o);
  }

  kovala(dt, avlar) {
    this.hareket = "kos";
    this.gormedi += dt;
    const hedef = avlar.find((o) => o.id === this.hedefId);
    if (!hedef) {
      this.hedefId = null;
      this.gec("bakin");
      return;
    }
    // Gözden kaybolduktan sonra kısa süre nereye gittiğini sezer.
    if (this.gormedi < 1) this.sonGorulen = { x: hedef.x, z: hedef.z };
    const vardi = this.yuru(this.sonGorulen, CANAVAR.KOVALAMA_HIZI, dt);
    if (this.gormedi < 0.5 && uzaklik(this, hedef) < CANAVAR.SALDIRI_MENZILI) {
      this.gec("saldir");
    } else if (this.gormedi > 1 && (vardi || this.gormedi > CANAVAR.UNUTMA)) {
      this.hedefId = null;
      this.gec("bakin");
    }
  }

  saldir(dt, avlar) {
    this.hareket = "saldir";
    const hedef = avlar.find((o) => o.id === this.hedefId);
    if (!this.vurdu) {
      if (hedef && uzaklik(this, hedef) > 1.1) this.yuru(hedef, CANAVAR.KOVALAMA_HIZI, dt);
      if (this.sure >= 0.75) {
        this.vurdu = true;
        if (hedef && uzaklik(this, hedef) < CANAVAR.SALDIRI_MENZILI + 0.4) {
          this.hedefId = null;
          return hedef;
        }
      }
    } else if (this.sure > 1.2) {
      this.gec(this.hedefId === null ? "dinlen" : "kovala");
    }
    return null;
  }

  // Yarı yarıya oyunculara yakın bir yere gider, yoksa hiç karşılaşmazsınız.
  durakSec(avlar) {
    const uzaklar = DURAKLAR.filter((d) => uzaklik(this, d) > 6);
    if (avlar.length && Math.random() < 0.5) {
      const av = rastgele(avlar);
      return rastgele(uzaklar.sort((a, b) => uzaklik(a, av) - uzaklik(b, av)).slice(0, 3));
    }
    return rastgele(uzaklar);
  }

  // Engellerin etrafından dolaşarak yürür. Varınca true döner.
  yuru(nokta, hiz, dt) {
    this.yolYasi += dt;
    if (!this.yol || this.yolYasi > 0.4) {
      this.yol = yolBul(this, nokta);
      this.yolYasi = 0;
    }
    let kalan = hiz * dt;
    while (kalan > 0 && this.yol.length) {
      const d = this.yol[0];
      const u = uzaklik(this, d);
      if (u > 0.01) this.aci = Math.atan2(this.x - d.x, this.z - d.z);
      if (u > kalan) {
        this.x += ((d.x - this.x) / u) * kalan;
        this.z += ((d.z - this.z) / u) * kalan;
        return false;
      }
      this.x = d.x;
      this.z = d.z;
      kalan -= u;
      this.yol.shift();
    }
    return this.yol.length === 0;
  }

  ozet() {
    const y = (s) => Math.round(s * 100) / 100;
    return { x: y(this.x), z: y(this.z), aci: y(this.aci), hareket: this.hareket, hedef: this.hedefId };
  }
}
