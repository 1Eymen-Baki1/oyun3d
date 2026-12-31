// Karakter: bir oyuncunun ekrandaki görünüşü (sen ve diğerleri).
import * as THREE from "three";

function isimEtiketi(isim) {
  const tuval = document.createElement("canvas");
  tuval.width = 512;
  tuval.height = 96;
  const c = tuval.getContext("2d");
  c.font = "600 52px system-ui, sans-serif";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.lineWidth = 10;
  c.lineJoin = "round";
  c.strokeStyle = "#22303c";
  c.strokeText(isim, 256, 48, 490);
  c.fillStyle = "#fff";
  c.fillText(isim, 256, 48, 490);

  const doku = new THREE.CanvasTexture(tuval);
  doku.colorSpace = THREE.SRGBColorSpace;
  const etiket = new THREE.Sprite(new THREE.SpriteMaterial({ map: doku, depthWrite: false }));
  etiket.scale.set(3.2, 0.6, 1);
  etiket.position.y = 2.2;
  return etiket;
}

export class Karakter {
  constructor(sahne, { isim, renk, x, y, z, aci }) {
    this.grup = new THREE.Group();

    const govde = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.4, 0.9, 6, 16),
      new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(renk / 360, 0.6, 0.55) }),
    );
    govde.position.y = 0.85;
    govde.castShadow = true;
    this.grup.add(govde);

    // Gözler ön tarafı gösterir (-z yönü)
    const gozMalzeme = new THREE.MeshStandardMaterial({ color: 0x1b2530 });
    for (const yan of [-0.15, 0.15]) {
      const goz = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), gozMalzeme);
      goz.position.set(yan, 1.35, -0.36);
      this.grup.add(goz);
    }

    this.grup.add(isimEtiketi(isim));
    this.grup.position.set(x, y, z);
    this.grup.rotation.y = aci;
    this.hedef = { x, y, z, aci };
    sahne.add(this.grup);
  }

  // Kendi karakterimiz: doğrudan yerine koy.
  yerlestir({ konum, aci }) {
    this.grup.position.copy(konum);
    this.grup.rotation.y = aci;
  }

  // Diğer oyuncular: sunucudan gelen konuma yumuşakça kay.
  hedefVer({ x, y, z, aci }) {
    this.hedef = { x, y, z, aci };
  }

  yumusat(dt) {
    const oran = 1 - Math.exp(-14 * dt);
    const p = this.grup.position;
    p.x += (this.hedef.x - p.x) * oran;
    p.y += (this.hedef.y - p.y) * oran;
    p.z += (this.hedef.z - p.z) * oran;
    const fark = this.hedef.aci - this.grup.rotation.y;
    this.grup.rotation.y += Math.atan2(Math.sin(fark), Math.cos(fark)) * oran;
  }

  kaldir(sahne) {
    sahne.remove(this.grup);
    this.grup.traverse((n) => {
      n.geometry?.dispose();
      n.material?.map?.dispose();
      n.material?.dispose();
    });
  }
}
