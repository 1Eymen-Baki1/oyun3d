// El fenerleri: seninki ve sana en yakın arkadaşlarınınki.
import * as THREE from "three";

const ISIK = { renk: 0xffe6bd, guc: 70, menzil: 45, aci: 0.46, yumusaklik: 0.55, azalma: 1.15 };

// Işık sayısı oyun sırasında değişirse ekran takılır. Bu yüzden arkadaşların
// ışıkları baştan kurulur, kullanılmayanın gücü 0 olur.
const ARKADAS_ISIGI = 3;

const nokta = new THREE.Vector3();
const yon = new THREE.Vector3();
const euler = new THREE.Euler(0, 0, 0, "YXZ");

function isikKur(sahne, golge) {
  const isik = new THREE.SpotLight(
    ISIK.renk, 0, ISIK.menzil, ISIK.aci, ISIK.yumusaklik, ISIK.azalma,
  );
  if (golge) {
    isik.castShadow = true;
    isik.shadow.mapSize.set(1024, 1024);
    isik.shadow.camera.near = 0.3;
    isik.shadow.normalBias = 0.03;
  }
  sahne.add(isik, isik.target);
  return isik;
}

export class Fenerler {
  constructor(sahne) {
    this.benim = isikKur(sahne, true);
    this.digerleri = Array.from({ length: ARKADAS_ISIGI }, () => isikKur(sahne, false));
    this.donus = new THREE.Quaternion();
  }

  // Kendi fenerin: sağ elinde, bakışını hafif gecikerek takip eder.
  benimkiniGuncelle(kamera, acik, dt) {
    this.donus.slerp(kamera.quaternion, 1 - Math.exp(-16 * dt));
    nokta.set(0.25, -0.25, 0).applyQuaternion(kamera.quaternion);
    this.benim.position.copy(kamera.position).add(nokta);
    yon.set(0, 0, -10).applyQuaternion(this.donus);
    this.benim.target.position.copy(kamera.position).add(yon);
    this.benim.intensity = acik ? ISIK.guc : 0;
  }

  // liste: feneri açık arkadaşlar [{ konum, aci, bakis }]
  digerleriniGuncelle(liste, kamera) {
    const yakinlar = liste
      .map((o) => ({ o, uzaklik: o.konum.distanceToSquared(kamera.position) }))
      .sort((a, b) => a.uzaklik - b.uzaklik);
    this.digerleri.forEach((isik, i) => {
      const o = yakinlar[i]?.o;
      isik.intensity = o ? ISIK.guc : 0;
      if (!o) return;
      yon.set(0, 0, -1).applyEuler(euler.set(o.bakis, o.aci, 0));
      // Işık gövdenin önünden çıkar, yoksa karakterin kendisi parlar.
      isik.position.copy(o.konum).addScaledVector(yon, 0.5);
      isik.position.y += 1.3;
      isik.target.position.copy(isik.position).addScaledVector(yon, 10);
    });
  }
}
