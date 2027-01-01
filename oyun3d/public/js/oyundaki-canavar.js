// Sunucudaki canavarı ekranda gösterir ve onunla ilgili olayları duyurur.
import { Canavar } from "./canavar.js";
import { yay } from "./olaylar.js";

export class OyundakiCanavar {
  constructor(sahne) {
    this.canavar = new Canavar(sahne);
    this.canavar.grup.visible = false;
    this.su = { x: 0, y: 0, z: 0, aci: 0 };
    this.hedef = null;
    this.kovaliyor = false;
  }

  durum(gelen, benimId, konum) {
    if (!this.hedef) Object.assign(this.su, { x: gelen.x, z: gelen.z, aci: gelen.aci });
    this.hedef = gelen;
    this.canavar.grup.visible = true;
    this.canavar.hareket(gelen.hareket);

    yay("canavar_yeri", { uzaklik: Math.hypot(gelen.x - konum.x, gelen.z - konum.z) });
    const kovaliyor = gelen.hedef === benimId;
    if (kovaliyor !== this.kovaliyor) {
      this.kovaliyor = kovaliyor;
      yay(kovaliyor ? "kovalama_basladi" : "kovalama_bitti");
    }
  }

  guncelle(dt) {
    if (!this.hedef) return;
    const oran = 1 - Math.exp(-12 * dt);
    this.su.x += (this.hedef.x - this.su.x) * oran;
    this.su.z += (this.hedef.z - this.su.z) * oran;
    const fark = this.hedef.aci - this.su.aci;
    this.su.aci += Math.atan2(Math.sin(fark), Math.cos(fark)) * (1 - Math.exp(-8 * dt));
    this.canavar.yerlestir(this.su);
    this.canavar.guncelle(dt);
  }
}
