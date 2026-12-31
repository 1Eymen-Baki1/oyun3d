// Dünya: zemin, ışık, kutular ve ağaçlar.
// Engellerin yerleri shared/ayarlar.js içinde, görünüşleri burada.
import * as THREE from "three";
import { AYAR, ENGELLER } from "/shared/ayarlar.js";

function parca(geometri, renk) {
  const mesh = new THREE.Mesh(geometri, new THREE.MeshStandardMaterial({ color: renk }));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function kutu({ x, z, en, boy, yukseklik, renk }) {
  const mesh = parca(new THREE.BoxGeometry(en, yukseklik, boy), renk);
  mesh.position.set(x, yukseklik / 2, z);
  return mesh;
}

function agac({ x, z, en, yukseklik }) {
  const grup = new THREE.Group();
  const govde = parca(new THREE.CylinderGeometry(en * 0.35, en * 0.5, yukseklik * 0.5, 8), 0x7a5538);
  govde.position.y = yukseklik * 0.25;
  const yaprak = parca(new THREE.ConeGeometry(yukseklik * 0.32, yukseklik * 0.7, 8), 0x3f7d4e);
  yaprak.position.y = yukseklik * 0.68;
  grup.add(govde, yaprak);
  grup.position.set(x, 0, z);
  return grup;
}

const YAPICILAR = { kutu, agac };

export function dunyaKur(sahne) {
  const gok = 0xa9d6e5;
  sahne.background = new THREE.Color(gok);
  sahne.fog = new THREE.Fog(gok, 45, 110);

  sahne.add(new THREE.HemisphereLight(0xffffff, 0x7c9a72, 1.6));
  const gunes = new THREE.DirectionalLight(0xfff1d6, 2.2);
  gunes.position.set(25, 40, 15);
  gunes.castShadow = true;
  gunes.shadow.mapSize.set(2048, 2048);
  const alan = gunes.shadow.camera;
  alan.left = alan.bottom = -AYAR.HARITA * 1.2;
  alan.right = alan.top = AYAR.HARITA * 1.2;
  alan.far = 120;
  gunes.shadow.normalBias = 0.05;
  sahne.add(gunes);

  const kenar = AYAR.HARITA * 2 + 1;
  const zemin = parca(new THREE.BoxGeometry(kenar, 1, kenar), 0x8fbf7f);
  zemin.position.y = -0.5;
  sahne.add(zemin);

  const cizgiler = new THREE.GridHelper(AYAR.HARITA * 2, 20, 0x6fa262, 0x7fb070);
  cizgiler.position.y = 0.02;
  sahne.add(cizgiler);

  for (const engel of ENGELLER) sahne.add(YAPICILAR[engel.tur](engel));
}
