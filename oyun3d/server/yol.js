// Yol bulma: haritayı 1 metrelik karelere böler, engellerin etrafından yol çizer.
import { AYAR, ENGELLER } from "../shared/ayarlar.js";

const N = AYAR.HARITA * 2 + 1;
const PAY = 0.55; // canavarın engellere bıraktığı boşluk
const KOK2 = Math.SQRT2;
const YONLER = [
  [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
  [1, 1, KOK2], [1, -1, KOK2], [-1, 1, KOK2], [-1, -1, KOK2],
];

const dolu = new Uint8Array(N * N);
for (let j = 0; j < N; j++) {
  for (let i = 0; i < N; i++) {
    const x = i - AYAR.HARITA;
    const z = j - AYAR.HARITA;
    const engelde = ENGELLER.some(
      (e) => Math.abs(x - e.x) < e.en / 2 + PAY && Math.abs(z - e.z) < e.boy / 2 + PAY,
    );
    if (engelde) dolu[j * N + i] = 1;
  }
}

const kareye = (s) => Math.min(N - 1, Math.max(0, Math.round(s + AYAR.HARITA)));
const nokta = (k) => ({ x: (k % N) - AYAR.HARITA, z: Math.floor(k / N) - AYAR.HARITA });

// Verilen yere en yakın boş karenin numarası
function bosKare(x, z) {
  const ci = kareye(x);
  const cj = kareye(z);
  for (let r = 0; r < N; r++) {
    let iyi = -1;
    let enAz = Infinity;
    for (let j = Math.max(0, cj - r); j <= Math.min(N - 1, cj + r); j++) {
      for (let i = Math.max(0, ci - r); i <= Math.min(N - 1, ci + r); i++) {
        if (Math.max(Math.abs(i - ci), Math.abs(j - cj)) !== r || dolu[j * N + i]) continue;
        const u = Math.hypot(i - AYAR.HARITA - x, j - AYAR.HARITA - z);
        if (u < enAz) [enAz, iyi] = [u, j * N + i];
      }
    }
    if (iyi >= 0) return iyi;
  }
  return 0;
}

export const enYakinBos = (x, z) => nokta(bosKare(x, z));

// Doğru parçası kutuya (pay kadar büyütülmüş) değiyor mu?
function kesiyor(a, b, e, pay) {
  let t0 = 0;
  let t1 = 1;
  for (const [bas, fark, orta, yari] of [
    [a.x, b.x - a.x, e.x, e.en / 2 + pay],
    [a.z, b.z - a.z, e.z, e.boy / 2 + pay],
  ]) {
    if (Math.abs(fark) < 1e-9) {
      if (Math.abs(bas - orta) >= yari) return false;
      continue;
    }
    const g = (orta - yari - bas) / fark;
    const c = (orta + yari - bas) / fark;
    t0 = Math.max(t0, Math.min(g, c));
    t1 = Math.min(t1, Math.max(g, c));
    if (t0 >= t1) return false;
  }
  return true;
}

// Göz hizasını kapatan engeller. Ağaçlar ince olduğu için saklamaz.
const PERDELER = ENGELLER.filter((e) => e.yukseklik >= 1.7 && e.tur !== "agac");
export const gorusAcik = (a, b) => !PERDELER.some((e) => kesiyor(a, b, e, 0));

const yurunur = (a, b) => !ENGELLER.some((e) => kesiyor(a, b, e, PAY - 0.05));

// A* araması. Dönen liste: sırayla gidilecek noktalar.
export function yolBul(bas, son) {
  if (yurunur(bas, son)) return [{ x: son.x, z: son.z }];
  const ilk = bosKare(bas.x, bas.z);
  const hedef = bosKare(son.x, son.z);
  const h = nokta(hedef);
  const tahmin = (k) => Math.hypot((k % N) - AYAR.HARITA - h.x, Math.floor(k / N) - AYAR.HARITA - h.z);

  const maliyet = new Float32Array(N * N).fill(Infinity);
  const onceki = new Int32Array(N * N).fill(-1);
  const bitti = new Uint8Array(N * N);
  const acik = [[tahmin(ilk), ilk]];
  maliyet[ilk] = 0;
  let enYakin = ilk; // hedefe yol yoksa yaklaşabildiği kadar yaklaşır

  while (acik.length) {
    let en = 0;
    for (let i = 1; i < acik.length; i++) if (acik[i][0] < acik[en][0]) en = i;
    const [, k] = acik[en];
    acik[en] = acik[acik.length - 1];
    acik.pop();
    if (bitti[k]) continue;
    bitti[k] = 1;
    if (tahmin(k) < tahmin(enYakin)) enYakin = k;
    if (k === hedef) break;
    const i = k % N;
    const j = Math.floor(k / N);
    for (const [di, dj, bedel] of YONLER) {
      const ni = i + di;
      const nj = j + dj;
      if (ni < 0 || nj < 0 || ni >= N || nj >= N) continue;
      const n = nj * N + ni;
      if (dolu[n] || bitti[n]) continue;
      if (di && dj && (dolu[j * N + ni] || dolu[nj * N + i])) continue; // köşeden kesme
      const yeni = maliyet[k] + bedel;
      if (yeni >= maliyet[n]) continue;
      maliyet[n] = yeni;
      onceki[n] = k;
      acik.push([yeni + tahmin(n), n]);
    }
  }

  const kareler = [];
  for (let k = enYakin; k !== -1; k = onceki[k]) kareler.unshift(nokta(k));

  // Zikzak yürümesin: düz gidilebilen yerlerde aradaki noktaları atla.
  const yol = [];
  let su = { x: bas.x, z: bas.z };
  for (let i = 0; i < kareler.length; ) {
    let uzak = i;
    while (uzak + 1 < kareler.length && yurunur(su, kareler[uzak + 1])) uzak++;
    yol.push(kareler[uzak]);
    su = kareler[uzak];
    i = uzak + 1;
  }
  return yol;
}
