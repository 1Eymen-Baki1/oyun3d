// Ses: oyunda olan şeylere ses verir. M tuşu sesi açıp kapatır.
import { dinle } from "./olaylar.js";

// Her olayın sesi. Gerçek ses kullanmak için dosyayı public/sesler/ içine koyup
// dosya: "zipla.mp3" yaz. Dosya yoksa bas -> son arası kayan geçici ses çalar.
// bas/son: ses inceliği (Hz), sure: saniye, siddet: 0 ile 1 arası
const SESLER = {
  oyuna_girdi: { dosya: null, bas: 330, son: 660, sure: 0.35, siddet: 0.2 },
  oyuncu_girdi: { dosya: null, bas: 440, son: 660, sure: 0.2, siddet: 0.15 },
  oyuncu_cikti: { dosya: null, bas: 440, son: 220, sure: 0.25, siddet: 0.15 },
  adim: { dosya: null, bas: 120, son: 60, sure: 0.07, siddet: 0.15 },
  zipla: { dosya: null, bas: 220, son: 480, sure: 0.15, siddet: 0.2 },
  yere_indi: { dosya: null, bas: 140, son: 50, sure: 0.12, siddet: 0.3 },
};

// Arka plan müziği, örnek: { dosya: "muzik.mp3", siddet: 0.3 }
const MUZIK = null;

let ses = null; // AudioContext
let ana = null; // ana ses düğmesi
let acik = true;
const yuklenen = new Map(); // dosya adı -> hazır ses

async function yukle(dosya) {
  try {
    const cevap = await fetch(`/sesler/${encodeURIComponent(dosya)}`);
    if (!cevap.ok) throw new Error(`dosya bulunamadı (${cevap.status})`);
    yuklenen.set(dosya, await ses.decodeAudioData(await cevap.arrayBuffer()));
  } catch (hata) {
    console.warn(`Ses yüklenemedi: ${dosya}`, hata);
  }
}

function dosyaCal({ dosya, siddet = 1 }, tekrar = false) {
  const kaynak = ses.createBufferSource();
  const seviye = ses.createGain();
  kaynak.buffer = yuklenen.get(dosya);
  kaynak.loop = tekrar;
  seviye.gain.value = siddet;
  kaynak.connect(seviye).connect(ana);
  kaynak.start();
}

function geciciCal({ bas, son, sure, siddet }) {
  const t = ses.currentTime;
  const osilator = ses.createOscillator();
  const seviye = ses.createGain();
  osilator.type = "triangle";
  osilator.frequency.setValueAtTime(bas, t);
  osilator.frequency.exponentialRampToValueAtTime(son, t + sure);
  seviye.gain.setValueAtTime(siddet, t);
  seviye.gain.exponentialRampToValueAtTime(0.001, t + sure);
  osilator.connect(seviye).connect(ana);
  osilator.start(t);
  osilator.stop(t + sure);
}

function cal(tanim) {
  if (!ses || !acik) return;
  if (tanim.dosya && yuklenen.has(tanim.dosya)) dosyaCal(tanim);
  else geciciCal(tanim);
}

// Tarayıcılar sese ancak kullanıcı bir şeye tıkladıktan sonra izin verir.
async function basla() {
  if (ses) return;
  ses = new AudioContext();
  ana = ses.createGain();
  ana.gain.value = acik ? 1 : 0;
  ana.connect(ses.destination);
  for (const { dosya } of Object.values(SESLER)) if (dosya) yukle(dosya);
  if (MUZIK) {
    await yukle(MUZIK.dosya);
    if (yuklenen.has(MUZIK.dosya)) dosyaCal(MUZIK, true);
  }
}

export function sesKur() {
  dinle("oyuna_girdi", basla);
  for (const [olay, tanim] of Object.entries(SESLER)) dinle(olay, () => cal(tanim));

  addEventListener("keydown", (e) => {
    if (e.code !== "KeyM" || e.repeat || !ses) return;
    acik = !acik;
    ana.gain.value = acik ? 1 : 0;
  });
}
