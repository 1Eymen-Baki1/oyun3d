// Kontrol: klavye, fare, yürüme, zıplama, çarpışma, fener tuşu ve birinci şahıs kamera.
import * as THREE from "three";
import { AYAR, ENGELLER } from "/shared/ayarlar.js";
import { yay } from "./olaylar.js";

const YARICAP = 0.4;
const ADIM_UZUNLUGU = 2.4;
const GOZ_YUKSEKLIGI = 1.6;
const SALLANMA = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 0.045;
const OYUN_TUSLARI = new Set([
  "KeyW", "KeyA", "KeyS", "KeyD", "Space", "ShiftLeft",
  "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight",
]);

const ustunde = (e, x, z) =>
  Math.abs(x - e.x) < e.en / 2 + YARICAP && Math.abs(z - e.z) < e.boy / 2 + YARICAP;

export class Kontrol {
  constructor(canvas, kilitDegisti) {
    this.canvas = canvas;
    this.kilitDegisti = kilitDegisti;
    this.konum = new THREE.Vector3();
    this.aci = 0;
    this.dikeyHiz = 0;
    this.yerde = true;
    this.yurunen = 0; // son adımdan beri gidilen yol
    this.aktif = false;
    this.tuslar = new Set();
    this.bakisYan = 0;
    this.bakisDik = 0; // artı yukarı, eksi aşağı
    this.fenerAcik = true;
    this.sallanma = 0;
    this.dustu = false; // canavar yakalayınca true
    this.yatma = 0; // kameranın yere inişi, 0 ile 1 arası

    addEventListener("keydown", (e) => {
      if (!this.aktif) return;
      if (e.code === "KeyF" && !e.repeat) {
        this.fenerAcik = !this.fenerAcik;
        yay("fener", { acik: this.fenerAcik });
      }
      if (!OYUN_TUSLARI.has(e.code)) return;
      e.preventDefault();
      this.tuslar.add(e.code);
    });
    addEventListener("keyup", (e) => this.tuslar.delete(e.code));
    addEventListener("blur", () => this.tuslar.clear());

    // Tıklayınca fare kilitlenir (Esc bırakır). Kilit yoksa basılı tutup sürükle.
    canvas.addEventListener("click", () => this.fareyiKilitle());
    document.addEventListener("pointerlockchange", () => {
      if (this.aktif) this.kilitDegisti(document.pointerLockElement === canvas);
    });
    canvas.addEventListener("mousemove", (e) => {
      if (document.pointerLockElement !== canvas && !e.buttons) return;
      // Tarayıcı arada bir çok büyük, hatalı bir hareket gönderir. Onu atla.
      if (Math.abs(e.movementX) > 400 || Math.abs(e.movementY) > 400) return;
      this.bakisYan -= e.movementX * 0.0022;
      this.bakisDik = THREE.MathUtils.clamp(this.bakisDik - e.movementY * 0.0022, -1.45, 1.45);
    });
  }

  basla({ x, y, z }) {
    this.konum.set(x, y, z);
    this.aktif = true;
  }

  dus() {
    this.dustu = true;
    this.tuslar.clear();
  }

  kalk({ x, y, z }) {
    this.konum.set(x, y, z);
    this.dikeyHiz = 0;
    this.dustu = false;
  }

  async fareyiKilitle() {
    if (!this.aktif || document.pointerLockElement === this.canvas) return;
    try {
      await this.canvas.requestPointerLock();
    } catch {
      this.kilitDegisti(false);
    }
  }

  basili(...kodlar) {
    return kodlar.some((k) => this.tuslar.has(k)) ? 1 : 0;
  }

  carpiyor(x, z) {
    return ENGELLER.some((e) => this.konum.y < e.yukseklik - 0.01 && ustunde(e, x, z));
  }

  guncelle(dt) {
    this.yatma += ((this.dustu ? 1 : 0) - this.yatma) * Math.min(1, dt * 6);
    if (this.dustu) return;

    const ileri = this.basili("KeyW", "ArrowUp") - this.basili("KeyS", "ArrowDown");
    const yana = this.basili("KeyD", "ArrowRight") - this.basili("KeyA", "ArrowLeft");
    const p = this.konum;
    this.aci = this.bakisYan; // arkadaşların nereye baktığını görür
    let gidilen = 0;

    if (ileri || yana) {
      const sin = Math.sin(this.bakisYan);
      const cos = Math.cos(this.bakisYan);
      const boy = Math.hypot(ileri, yana);
      const dx = (yana * cos - ileri * sin) / boy;
      const dz = (-yana * sin - ileri * cos) / boy;
      const adim = (this.basili("ShiftLeft") ? AYAR.KOSMA_HIZI : AYAR.HIZ) * dt;

      const eskiX = p.x;
      const eskiZ = p.z;

      // x ve z ayrı denenir, böylece duvar boyunca kayabilirsin.
      const sinir = AYAR.HARITA;
      const yeniX = THREE.MathUtils.clamp(p.x + dx * adim, -sinir, sinir);
      if (!this.carpiyor(yeniX, p.z)) p.x = yeniX;
      const yeniZ = THREE.MathUtils.clamp(p.z + dz * adim, -sinir, sinir);
      if (!this.carpiyor(p.x, yeniZ)) p.z = yeniZ;

      gidilen = Math.hypot(p.x - eskiX, p.z - eskiZ);
      if (this.yerde) this.yurunen += gidilen;
      if (this.yurunen >= ADIM_UZUNLUGU) {
        this.yurunen = 0;
        yay("adim");
      }
    }

    // Yürürken baş hafif sallanır, durunca yumuşakça düzelir.
    const hedef = this.yerde && gidilen > 0 ? 1 : 0;
    this.sallanma += (hedef - this.sallanma) * Math.min(1, dt * 8);

    if (this.yerde && this.basili("Space")) {
      this.dikeyHiz = AYAR.ZIPLAMA;
      yay("zipla");
    }

    let zemin = 0;
    for (const e of ENGELLER) {
      if (ustunde(e, p.x, p.z) && p.y >= e.yukseklik - 0.01) zemin = Math.max(zemin, e.yukseklik);
    }
    this.dikeyHiz -= AYAR.YERCEKIMI * dt;
    p.y += this.dikeyHiz * dt;
    const havadaydi = !this.yerde;
    this.yerde = p.y <= zemin;
    if (this.yerde) {
      if (havadaydi) yay("yere_indi");
      p.y = zemin;
      this.dikeyHiz = 0;
    }
  }

  kamerayiYerlestir(kamera) {
    const { x, y, z } = this.konum;
    const adim = (this.yurunen / ADIM_UZUNLUGU) * Math.PI;
    const goz = THREE.MathUtils.lerp(GOZ_YUKSEKLIGI, 0.35, this.yatma);
    kamera.position.set(x, y + goz - Math.sin(adim) * SALLANMA * this.sallanma, z);
    kamera.rotation.set(this.bakisDik, this.bakisYan, this.yatma * 1.1, "YXZ");
  }
}
