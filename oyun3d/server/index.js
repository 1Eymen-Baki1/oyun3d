// Sunucu: sayfayı dağıtır ve oyuncuları birbirine bağlar.
import { createServer } from "node:http";
import { networkInterfaces } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { WebSocketServer } from "ws";
import { AYAR } from "../shared/ayarlar.js";
import { Oda } from "./oda.js";

const KOK = join(dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.env.PORT) || 3000;

const app = express();
app.use(express.static(join(KOK, "public")));
app.use("/shared", express.static(join(KOK, "shared")));
app.use("/lib/three/addons", express.static(join(KOK, "node_modules/three/examples/jsm")));
app.use("/lib/three", express.static(join(KOK, "node_modules/three/build")));

const http = createServer(app);
const wss = new WebSocketServer({ server: http, maxPayload: 1024 });
const oda = new Oda();

wss.on("connection", (ws) => {
  let oyuncu = null;
  ws.canli = true;
  ws.on("pong", () => (ws.canli = true));
  ws.on("error", () => {});

  ws.on("message", (ham) => {
    let mesaj;
    try {
      mesaj = JSON.parse(ham);
    } catch {
      return;
    }
    if (mesaj?.t === "katil" && !oyuncu) {
      oyuncu = oda.ekle(ws, mesaj.isim);
    } else if (mesaj?.t === "hareket" && oyuncu) {
      oda.hareket(oyuncu, mesaj);
    }
    // Yeni mesaj türlerini (ateş etme, eşya alma...) buraya ekle.
  });

  ws.on("close", () => {
    if (oyuncu) oda.cikar(oyuncu);
  });
});

let onceki = performance.now();
setInterval(() => {
  const simdi = performance.now();
  const dt = Math.min((simdi - onceki) / 1000, 0.2);
  onceki = simdi;
  oda.guncelle(dt);
  oda.yayinla();
}, 1000 / AYAR.GUNCELLEME_HZ);

// Bağlantısı sessizce kopan oyuncuları temizle.
setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.canli) {
      ws.terminate();
      continue;
    }
    ws.canli = false;
    ws.ping();
  }
}, 15000);

const hata = (e) => {
  if (e.code === "EADDRINUSE") {
    console.error(`${PORT} portu dolu. Oyun zaten açık olabilir, diğer pencereyi kapat.`);
  } else {
    console.error(e);
  }
  process.exit(1);
};
http.on("error", hata);
wss.on("error", hata);

http.listen(PORT, () => {
  console.log(`\nOyun hazır:  http://localhost:${PORT}`);
  for (const ag of Object.values(networkInterfaces()).flat()) {
    if (ag.family === "IPv4" && !ag.internal) {
      console.log(`Aynı Wi-Fi:  http://${ag.address}:${PORT}`);
    }
  }
  console.log("\nKapatmak için Ctrl+C\n");
});
