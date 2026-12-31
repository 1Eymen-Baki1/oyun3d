// Oyunun başlangıç noktası: parçaları birleştirir ve döngüyü çalıştırır.
import * as THREE from "three";
import { AYAR } from "/shared/ayarlar.js";
import { dunyaKur } from "./dunya.js";
import { Karakter } from "./karakter.js";
import { Kontrol } from "./kontrol.js";
import { Ag } from "./ag.js";
import { arayuz } from "./arayuz.js";
import { sesKur } from "./ses.js";
import { yay } from "./olaylar.js";

const canvas = document.getElementById("sahne");
const cizici = new THREE.WebGLRenderer({ canvas, antialias: true });
cizici.setPixelRatio(Math.min(devicePixelRatio, 2));
cizici.shadowMap.enabled = true;

const sahne = new THREE.Scene();
const kamera = new THREE.PerspectiveCamera(65, 1, 0.1, 200);
dunyaKur(sahne);
sesKur();

function boyutla() {
  cizici.setSize(innerWidth, innerHeight, false);
  kamera.aspect = innerWidth / innerHeight;
  kamera.updateProjectionMatrix();
}
addEventListener("resize", boyutla);
boyutla();

const kontrol = new Kontrol(canvas);
const karakterler = new Map(); // id -> Karakter
let benimId = null;
let ilkDurum = true; // girdiğimizde zaten içeride olanlar için olay yayma

function sil(id) {
  karakterler.get(id)?.kaldir(sahne);
  karakterler.delete(id);
}

const ag = new Ag({
  hosgeldin(oyuncu) {
    // Yeniden bağlanınca yeni bir id alırız, eski karakteri kaldır.
    if (benimId !== null) sil(benimId);
    else kontrol.basla(oyuncu);
    benimId = oyuncu.id;
    ilkDurum = true;
    arayuz.oyunaGir();
    yay("oyuna_girdi");
  },
  durum(oyuncular) {
    const gelenler = new Set();
    for (const o of oyuncular) {
      gelenler.add(o.id);
      let k = karakterler.get(o.id);
      if (!k) {
        k = new Karakter(sahne, o);
        karakterler.set(o.id, k);
        if (!ilkDurum && o.id !== benimId) yay("oyuncu_girdi", o);
      }
      if (o.id !== benimId) k.hedefVer(o);
    }
    for (const id of karakterler.keys()) {
      if (gelenler.has(id)) continue;
      sil(id);
      if (!ilkDurum) yay("oyuncu_cikti", { id });
    }
    ilkDurum = false;
    arayuz.oyunculariGoster(oyuncular, benimId);
  },
  uyari: (yazi) => arayuz.uyar(yazi),
});

arayuz.girisBekle((isim) => ag.katil(isim));

let onceki = performance.now();
let gondermeSayaci = 0;

cizici.setAnimationLoop((simdi) => {
  const dt = Math.min((simdi - onceki) / 1000, 0.05);
  onceki = simdi;

  if (benimId !== null) {
    kontrol.guncelle(dt);
    karakterler.get(benimId)?.yerlestir(kontrol);

    gondermeSayaci += dt;
    if (gondermeSayaci >= 1 / AYAR.GUNCELLEME_HZ) {
      gondermeSayaci = 0;
      ag.konumGonder(kontrol);
    }
  }
  for (const [id, k] of karakterler) if (id !== benimId) k.yumusat(dt);

  kontrol.kamerayiYerlestir(kamera);
  cizici.render(sahne, kamera);
});
