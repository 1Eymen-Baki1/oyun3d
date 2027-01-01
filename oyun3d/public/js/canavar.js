// Köyün canavarı: uzun, sıska, kambur, kolları yerlere yakın. Hepsi kodla.
// Ayaklar y = 0, aci 0 iken yüzü -z yönüne bakar.
import * as THREE from "three";

export class Canavar {
  constructor(sahne) {
    this.sahne = sahne;
    this.grup = new THREE.Group();
    const deri = new THREE.MeshStandardMaterial({ color: 0x17140f, roughness: 1, flatShading: true });
    const kemik = new THREE.MeshStandardMaterial({ color: 0x5c5546, roughness: 1, flatShading: true });
    const goz = new THREE.MeshBasicMaterial({ color: 0xd8ffb0, fog: false });

    const ekle = (ana, geo, mat, x = 0, y = 0, z = 0) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      ana.add(m);
      return m;
    };
    const eklem = (ana, x, y, z) => {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      ana.add(g);
      return g;
    };
    // Eklemden yön kadar uzanan, ucu incelen kemik parçası (yon: 1 yukarı, -1 aşağı)
    const uzuv = (ana, uzun, r1, r2, yon = -1, mat = deri) =>
      ekle(ana, new THREE.CylinderGeometry(yon > 0 ? r2 : r1, yon > 0 ? r1 : r2, uzun, 6), mat, 0, (yon * uzun) / 2, 0);
    const yumru = (ana, r, mat = deri, x = 0, y = 0, z = 0) => ekle(ana, new THREE.IcosahedronGeometry(r, 0), mat, x, y, z);

    this.kalca = eklem(this.grup, 0, 1.4, 0);
    yumru(this.kalca, 0.17);
    this.govde = eklem(this.kalca, 0, 0, 0);
    uzuv(this.govde, 0.95, 0.09, 0.16, 1);
    for (let i = 0; i < 4; i++) {
      const kaburga = ekle(this.govde, new THREE.TorusGeometry(0.2 + i * 0.015, 0.022, 4, 12, Math.PI * 1.5), kemik, 0, 0.42 + i * 0.13, 0);
      kaburga.rotation.set(Math.PI / 2, 0, -Math.PI / 4);
    }
    // Sırttan çıkan kuru dallar: uzaktan siluetini tanıtır
    for (const [x, y, egim, boy] of [[-0.12, 0.8, 0.5, 0.75], [0.1, 0.9, -0.3, 0.55], [0.02, 0.6, -0.8, 0.4]]) {
      const dal = eklem(this.govde, x, y, 0.1);
      dal.rotation.set(0.7, 0, egim);
      uzuv(dal, boy, 0.04, 0.005, 1);
    }

    this.boyun = eklem(this.govde, 0, 0.95, 0);
    uzuv(this.boyun, 0.3, 0.06, 0.05, 1);
    this.kafa = eklem(this.boyun, 0, 0.34, -0.06);
    yumru(this.kafa, 0.19).scale.set(0.8, 1.35, 0.95);
    this.cene = eklem(this.kafa, 0, -0.14, -0.04);
    yumru(this.cene, 0.1, kemik, 0, -0.1, -0.05).scale.set(0.9, 1.4, 0.7);
    // Gözler farklı boy ve yükseklikte
    for (const [x, y, r] of [[-0.07, 0.06, 0.034], [0.065, 0.005, 0.022]]) yumru(this.kafa, r, goz, x, y, -0.17);

    this.kollar = [-1, 1].map((yan) => {
      const omuz = eklem(this.govde, yan * 0.3, 0.86, 0);
      yumru(omuz, 0.11);
      uzuv(omuz, 0.85, 0.07, 0.04);
      const dirsek = eklem(omuz, 0, -0.85, 0);
      yumru(dirsek, 0.065, kemik);
      uzuv(dirsek, 0.9, 0.05, 0.03);
      const el = eklem(dirsek, 0, -0.9, 0);
      for (const i of [-1, 0, 1]) {
        const parmak = eklem(el, i * 0.03, 0, 0);
        parmak.rotation.set(0.25, 0, i * 0.3);
        uzuv(parmak, 0.38, 0.02, 0.002, -1, kemik);
      }
      return { yan, omuz, dirsek };
    });
    this.bacaklar = [-1, 1].map((yan) => {
      const ust = eklem(this.kalca, yan * 0.15, 0, 0);
      uzuv(ust, 0.72, 0.085, 0.05);
      const diz = eklem(ust, 0, -0.72, 0);
      yumru(diz, 0.07, kemik);
      uzuv(diz, 0.7, 0.055, 0.03);
      yumru(diz, 0.09, deri, 0, -0.68, -0.07).scale.set(0.9, 0.5, 2);
      return { yan, ust, diz };
    });

    this.ad = "bekle";
    this.sure = 0;
    this.faz = 0;
    sahne.add(this.grup);
    this.guncelle(1);
  }

  yerlestir({ x, y, z, aci }) {
    this.grup.position.set(x, y, z);
    this.grup.rotation.y = aci;
  }

  hareket(ad) {
    if (ad === this.ad || !["bekle", "yuru", "kos", "saldir"].includes(ad)) return;
    this.ad = ad;
    this.sure = 0;
  }

  guncelle(dt) {
    this.sure += dt;
    const t = this.sure;
    const oran = 1 - Math.exp(-10 * dt); // hareketler arası yumuşak geçiş
    const git = (nesne, eksen, hedef) => (nesne.rotation[eksen] += (hedef - nesne.rotation[eksen]) * oran);
    const yuru = this.ad === "yuru", kos = this.ad === "kos", saldir = this.ad === "saldir";
    this.faz += dt * (kos ? 10 : yuru ? 3.2 : 1.4);
    const s = Math.sin(this.faz);
    const adim = kos ? 0.85 : yuru ? 0.4 : 0;
    // Saldırı: 1.4 saniyede bir kolları kaldırır, sonra indirir
    const an = (t % 1.4) / 1.4;
    const kalk = saldir && an < 0.55;
    const vur = saldir && an >= 0.55 && an < 0.8;

    let y = 1.4 + Math.sin(this.faz) * 0.012;
    if (yuru) y = 1.36 + Math.abs(s) * 0.05;
    if (kos) y = 1.22 + Math.abs(s) * 0.13;
    if (saldir) y = vur ? 1.1 : 1.32;
    this.kalca.position.y += (y - this.kalca.position.y) * oran;

    git(this.govde, "x", kos ? -0.85 : vur ? -0.95 : kalk ? 0.15 : yuru ? -0.35 : -0.25 + s * 0.03);
    git(this.boyun, "x", kos ? 0.5 : saldir ? 0.3 : 0.1);
    // Beklerken kafa ara sıra aniden yana yatar
    git(this.kafa, "z", this.ad === "bekle" && t % 5 > 3.6 ? 0.75 : saldir ? 0 : 0.2);
    git(this.kafa, "x", kos || saldir ? 0.3 : 0.05);
    git(this.cene, "x", saldir ? 0.9 : kos ? 0.6 : 0.05);

    for (const { yan, omuz, dirsek } of this.kollar) {
      let x = 0.2 - yan * s * adim * 0.7;
      let b = 0.15;
      if (kos) { x = -0.35 - yan * s * 0.7; b = 0.5; }
      if (kalk) { x = 2.7; b = 0.5; }
      if (vur) { x = 1.2; b = 0.15; }
      git(omuz, "x", x);
      git(omuz, "z", yan * (kalk ? 0.5 : 0.1));
      git(dirsek, "x", b);
    }
    for (const { yan, ust, diz } of this.bacaklar) {
      const cokme = kos ? 0.35 : vur ? 0.5 : 0.08;
      git(ust, "x", cokme + yan * s * adim);
      git(diz, "x", -cokme * 1.8 - Math.max(0, yan * Math.cos(this.faz)) * adim * 1.4);
    }
  }

  kaldir() {
    this.sahne.remove(this.grup);
    this.grup.traverse((n) => {
      n.geometry?.dispose();
      n.material?.dispose();
    });
  }
}
