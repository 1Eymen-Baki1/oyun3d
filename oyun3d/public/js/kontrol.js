// Kontrol: klavye, fare, yürüme, zıplama, çarpışma ve kamera.
import * as THREE from "three";
import { AYAR, ENGELLER } from "/shared/ayarlar.js";
import { yay } from "./olaylar.js";

const YARICAP = 0.4;
const ADIM_UZUNLUGU = 2.4;
const OYUN_TUSLARI = new Set([
  "KeyW", "KeyA", "KeyS", "KeyD", "Space", "ShiftLeft",
  "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight",
]);

const ustunde = (e, x, z) =>
  Math.abs(x - e.x) < e.en / 2 + YARICAP && Math.abs(z - e.z) < e.boy / 2 + YARICAP;

export class Kontrol {
  constructor(canvas) {
    this.konum = new THREE.Vector3();
    this.aci = 0;
    this.dikeyHiz = 0;
    this.yerde = true;
    this.yurunen = 0; // son adımdan beri gidilen yol
    this.aktif = false;
    this.tuslar = new Set();
    this.bakisYan = 0;
    this.bakisDik = 0.35;

    addEventListener("keydown", (e) => {
      if (!this.aktif || !OYUN_TUSLARI.has(e.code)) return;
      e.preventDefault();
      this.tuslar.add(e.code);
    });
    addEventListener("keyup", (e) => this.tuslar.delete(e.code));
    addEventListener("blur", () => this.tuslar.clear());

    // Tıklayınca fare kilitlenir (Esc bırakır). Kilit yoksa basılı tutup sürükle.
    canvas.addEventListener("click", () => {
      if (this.aktif) canvas.requestPointerLock?.()?.catch?.(() => {});
    });
    canvas.addEventListener("mousemove", (e) => {
      if (document.pointerLockElement !== canvas && !e.buttons) return;
      this.bakisYan -= e.movementX * 0.003;
      this.bakisDik = THREE.MathUtils.clamp(this.bakisDik + e.movementY * 0.003, -0.2, 1.3);
    });
  }

  basla({ x, y, z }) {
    this.konum.set(x, y, z);
    this.aktif = true;
  }

  basili(...kodlar) {
    return kodlar.some((k) => this.tuslar.has(k)) ? 1 : 0;
  }

  carpiyor(x, z) {
    return ENGELLER.some((e) => this.konum.y < e.yukseklik - 0.01 && ustunde(e, x, z));
  }

  guncelle(dt) {
    const ileri = this.basili("KeyW", "ArrowUp") - this.basili("KeyS", "ArrowDown");
    const yana = this.basili("KeyD", "ArrowRight") - this.basili("KeyA", "ArrowLeft");
    const p = this.konum;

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

      this.aci = Math.atan2(-dx, -dz);

      if (this.yerde) this.yurunen += Math.hypot(p.x - eskiX, p.z - eskiZ);
      if (this.yurunen >= ADIM_UZUNLUGU) {
        this.yurunen = 0;
        yay("adim");
      }
    }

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
    const uzaklik = 7;
    const { x, y, z } = this.konum;
    const yatay = Math.cos(this.bakisDik) * uzaklik;
    kamera.position.set(
      x + Math.sin(this.bakisYan) * yatay,
      Math.max(0.3, y + 1.5 + Math.sin(this.bakisDik) * uzaklik),
      z + Math.cos(this.bakisYan) * yatay,
    );
    kamera.lookAt(x, y + 1.5, z);
  }
}
