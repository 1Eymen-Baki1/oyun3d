// Dünya: gece, lanetli köy.
// Engellerin yerleri shared/ayarlar.js içinde, görünüşleri burada.
// Dokular kodla üretiliyor, indirilen dosya yok.
import * as THREE from "three";
import { AYAR, ENGELLER } from "/shared/ayarlar.js";

function doku(ana, lekeler, tekrarX, tekrarY) {
  const tuval = document.createElement("canvas");
  tuval.width = tuval.height = 256;
  const c = tuval.getContext("2d");
  c.fillStyle = ana;
  c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4000; i++) {
    c.fillStyle = lekeler[i % lekeler.length];
    c.globalAlpha = Math.random() * 0.6;
    const r = 1 + Math.random() * 4;
    c.fillRect(Math.random() * 256, Math.random() * 256, r, r);
  }
  const d = new THREE.CanvasTexture(tuval);
  d.colorSpace = THREE.SRGBColorSpace;
  d.wrapS = d.wrapT = THREE.RepeatWrapping;
  d.repeat.set(tekrarX, tekrarY);
  return d;
}

const mat = (ayar) => new THREE.MeshStandardMaterial({ roughness: 1, ...ayar });
let TOPRAK, YOL, SIVA, AHSAP, TAS;

function ekle(grup, geometri, malzeme, x, y, z) {
  const m = new THREE.Mesh(geometri, malzeme);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  grup.add(m);
  return m;
}
const blok = (g, m, en, y, boy, px, py, pz) => ekle(g, new THREE.BoxGeometry(en, y, boy), m, px, py, pz);
const cubuk = (g, m, ust, alt, uzun, x, y, z) => ekle(g, new THREE.CylinderGeometry(ust, alt, uzun, 8), m, x, y, z);

const YAPICILAR = {
  duvar(g, { en, boy, yukseklik }) {
    blok(g, SIVA, en, yukseklik, boy, 0, yukseklik / 2, 0);
  },
  ev(g, { x, en, boy, yukseklik }) {
    blok(g, SIVA, en, yukseklik, boy, 0, yukseklik / 2, 0);
    const cati = ekle(g, new THREE.ConeGeometry(Math.SQRT1_2, 2.2, 4), AHSAP, 0, yukseklik + 1.1, 0);
    cati.geometry.rotateY(Math.PI / 4);
    cati.scale.set(en + 0.8, 1, boy + 0.8);
    const yon = x > 0 ? -1 : 1; // kapı yola bakar
    blok(g, AHSAP, 0.15, 2.2, 1.2, (yon * en) / 2, 1.1, 0);
    for (const yan of [-1.9, 1.9]) blok(g, mat({ color: 0x050608 }), 0.12, 0.9, 0.9, (yon * en) / 2, 1.8, yan);
  },
  kuyu(g) {
    cubuk(g, TAS, 1, 1.1, 1, 0, 0.5, 0);
    ekle(g, new THREE.CircleGeometry(0.75, 16), mat({ color: 0x000000 }), 0, 1.01, 0).rotation.x = -Math.PI / 2;
    for (const yan of [-0.85, 0.85]) blok(g, AHSAP, 0.15, 2.4, 0.15, yan, 1.2, 0);
    blok(g, AHSAP, 2.1, 0.15, 0.3, 0, 2.4, 0);
  },
  mezar(g, { x, z }) {
    const egim = Math.sin(x * 7 + z * 3) * 0.14;
    blok(g, TAS, 0.8, 1, 0.22, 0, 0.45, 0).rotation.z = egim;
    blok(g, TOPRAK, 0.9, 0.18, 1.6, 0, 0.05, 1);
  },
  kapi(g, { en, boy, yukseklik }) {
    if (en < 2) {
      blok(g, TAS, en, yukseklik, boy, 0, yukseklik / 2, 0);
      return;
    }
    for (let i = -2.75; i <= 2.75; i += 0.5) blok(g, AHSAP, 0.42, yukseklik, 0.2, i, yukseklik / 2, 0);
    const demir = mat({ color: 0x1b1a19, metalness: 0.7, roughness: 0.6 });
    for (const y of [0.8, 3]) blok(g, demir, en, 0.2, 0.3, 0, y, 0);
    for (const y of [1.4, 1.9, 2.4]) blok(g, demir, 0.4, 0.3, 0.4, 0, y, 0); // 3 kilit
  },
  agac(g, { x, z, yukseklik }) {
    cubuk(g, AHSAP, 0.12, 0.42, yukseklik, 0, yukseklik / 2, 0);
    for (let i = 0; i < 5; i++) {
      const dal = new THREE.Group();
      dal.position.y = yukseklik * (0.5 + i * 0.11);
      dal.rotation.set(0, x + z + i * 2.4, 0.9);
      cubuk(dal, AHSAP, 0.02, 0.1, 2.2 - i * 0.2, 0, 1, 0);
      g.add(dal);
    }
  },
};

function yol(sahne, x, z, en, boy) {
  const malzeme = YOL.clone();
  malzeme.map = YOL.map.clone();
  malzeme.map.repeat.set(en / 4, boy / 4);
  const m = ekle(sahne, new THREE.PlaneGeometry(en, boy), malzeme, x, 0.02 + en / 10000, z);
  m.rotation.x = -Math.PI / 2;
  m.castShadow = false;
}

export function dunyaKur(sahne) {
  TOPRAK = mat({ map: doku("#343026", ["#1d1b15", "#4a4432", "#2e3322"], 20, 20) });
  YOL = mat({ map: doku("#57483a", ["#372c23", "#75634e", "#4a3d30"], 1, 1) });
  SIVA = mat({ map: doku("#77736a", ["#4c473e", "#8d8a80", "#3c382f"], 2, 1) });
  AHSAP = mat({ map: doku("#3b2d22", ["#1c140f", "#54402f"], 1, 2) });
  TAS = mat({ map: doku("#6b6e6c", ["#474a49", "#8a8d89", "#3f4a3a"], 1, 1) });

  const gok = 0x0a1020;
  sahne.background = new THREE.Color(gok);
  sahne.fog = new THREE.FogExp2(gok, 0.033);
  sahne.add(new THREE.HemisphereLight(0x5b6f9e, 0x1a1610, 1.1));

  const ay = new THREE.DirectionalLight(0x9db4e8, 1.3);
  ay.position.set(-25, 35, -30);
  ay.castShadow = true;
  ay.shadow.mapSize.set(2048, 2048);
  const alan = ay.shadow.camera;
  alan.left = alan.bottom = -AYAR.HARITA * 1.2;
  alan.right = alan.top = AYAR.HARITA * 1.2;
  alan.far = 140;
  ay.shadow.normalBias = 0.05;
  sahne.add(ay);

  const disk = new THREE.Mesh(new THREE.CircleGeometry(5, 32), new THREE.MeshBasicMaterial({ color: 0xdfe6f5, fog: false }));
  disk.position.set(-70, 60, -110);
  disk.lookAt(0, 0, 0);
  sahne.add(disk);

  const kenar = AYAR.HARITA * 2 + 1;
  blok(sahne, TOPRAK, kenar, 1, kenar, 0, -0.5, 0);
  yol(sahne, 0, 3, 4, 74); // ana yol, çıkış kapısına gider
  yol(sahne, 0, 7, 25, 2.6);
  yol(sahne, 0, -13.5, 27, 2.4);

  for (const engel of ENGELLER) {
    const grup = new THREE.Group();
    grup.position.set(engel.x, 0, engel.z);
    YAPICILAR[engel.tur](grup, engel);
    sahne.add(grup);
  }
}
