// Oyunun ortak ayarları. Hem sunucu hem tarayıcı bu dosyayı okur.
// Hız, zıplama, harita gibi şeyleri değiştirmek için buraya bak.

export const AYAR = {
  HARITA: 40, // haritanın yarısı: oyuncular -40 ile +40 arasında gezer
  HIZ: 7,
  KOSMA_HIZI: 11,
  ZIPLAMA: 8.5,
  YERCEKIMI: 22,
  MAX_OYUNCU: 16,
  ISIM_UZUNLUK: 16,
  GUNCELLEME_HZ: 20, // saniyede kaç kez konum gönderilir
};

// Canavarın ayarları. Uzaklıklar metre, hızlar saniyede metre.
// Karşılaştırmak için: oyuncu 7 ile yürür, 11 ile koşar.
export const CANAVAR = {
  DOLASMA_HIZI: 2.4,
  SUPHE_HIZI: 4,
  KOVALAMA_HIZI: 8.5,
  GORME: 13, // fenerin kapalıyken seni bu uzaklıktan görür
  FENERLI_GORME: 23, // fenerin açıkken
  YURUME_DUYMA: 6,
  KOSMA_DUYMA: 20,
  SALDIRI_MENZILI: 2.4,
  UNUTMA: 6, // seni bu kadar saniye görmezse bırakır
  DUSME_SURESI: 4, // yakalanan kaç saniye yerde kalır
  KORUNMA: 8, // girince ve kalkınca kaç saniye görünmezsin
};

// Haritadaki engeller. x/z: konum, en/boy: genişlik, yukseklik: yükseklik
// Yeni kutu eklemek için bir satır kopyalayıp sayıları değiştirmen yeterli.
export const ENGELLER = [
  { tur: "ev", x: -16, z: 6, en: 7, boy: 6, yukseklik: 3.2 },
  { tur: "ev", x: 16, z: 8, en: 7, boy: 6, yukseklik: 3.2 },
  { tur: "ev", x: -17, z: -14, en: 7, boy: 6, yukseklik: 3.2 },
  { tur: "ev", x: 17, z: -13, en: 7, boy: 6, yukseklik: 3.2 },
  { tur: "ev", x: 12, z: 24, en: 7, boy: 6, yukseklik: 3.2 },
  { tur: "duvar", x: -14, z: 19, en: 0.4, boy: 7, yukseklik: 3 },
  { tur: "duvar", x: -10, z: 15.5, en: 8, boy: 0.4, yukseklik: 3 },
  { tur: "duvar", x: -10, z: 22.5, en: 8, boy: 0.4, yukseklik: 1.8 },
  { tur: "duvar", x: -6, z: 16.6, en: 0.4, boy: 2.2, yukseklik: 3 },
  { tur: "duvar", x: -6, z: 21.6, en: 0.4, boy: 1.8, yukseklik: 2.2 },
  { tur: "kuyu", x: 6, z: -4, en: 2, boy: 2, yukseklik: 1 },
  { tur: "mezar", x: -28.0, z: -27, en: 0.9, boy: 0.4, yukseklik: 1.1 },
  { tur: "mezar", x: -28.0, z: -24, en: 0.9, boy: 0.4, yukseklik: 1.1 },
  { tur: "mezar", x: -28.0, z: -21, en: 0.9, boy: 0.4, yukseklik: 1.1 },
  { tur: "mezar", x: -25.4, z: -27, en: 0.9, boy: 0.4, yukseklik: 1.1 },
  { tur: "mezar", x: -25.4, z: -24, en: 0.9, boy: 0.4, yukseklik: 1.1 },
  { tur: "mezar", x: -25.4, z: -21, en: 0.9, boy: 0.4, yukseklik: 1.1 },
  { tur: "mezar", x: -22.8, z: -27, en: 0.9, boy: 0.4, yukseklik: 1.1 },
  { tur: "mezar", x: -22.8, z: -24, en: 0.9, boy: 0.4, yukseklik: 1.1 },
  { tur: "mezar", x: -22.8, z: -21, en: 0.9, boy: 0.4, yukseklik: 1.1 },
  { tur: "kapi", x: -3.5, z: -34, en: 1, boy: 1, yukseklik: 5 },
  { tur: "kapi", x: 3.5, z: -34, en: 1, boy: 1, yukseklik: 5 },
  { tur: "kapi", x: 0, z: -34, en: 6, boy: 0.3, yukseklik: 4 },
  { tur: "duvar", x: -22, z: -34, en: 36, boy: 0.5, yukseklik: 2.8 },
  { tur: "duvar", x: 22, z: -34, en: 36, boy: 0.5, yukseklik: 2.8 },
  { tur: "agac", x: -30, z: -4, en: 0.8, boy: 0.8, yukseklik: 5 },
  { tur: "agac", x: -26, z: 14, en: 0.8, boy: 0.8, yukseklik: 5 },
  { tur: "agac", x: -8, z: 30, en: 0.8, boy: 0.8, yukseklik: 5 },
  { tur: "agac", x: 24, z: 30, en: 0.8, boy: 0.8, yukseklik: 5 },
  { tur: "agac", x: 30, z: 0, en: 0.8, boy: 0.8, yukseklik: 5 },
  { tur: "agac", x: 27, z: -24, en: 0.8, boy: 0.8, yukseklik: 5 },
  { tur: "agac", x: 8, z: -22, en: 0.8, boy: 0.8, yukseklik: 5 },
  { tur: "agac", x: -9, z: -24, en: 0.8, boy: 0.8, yukseklik: 5 },
  { tur: "agac", x: -33, z: 28, en: 0.8, boy: 0.8, yukseklik: 5 },
  { tur: "agac", x: 33, z: 18, en: 0.8, boy: 0.8, yukseklik: 5 },
  { tur: "agac", x: -7, z: -7, en: 0.8, boy: 0.8, yukseklik: 5 },
  { tur: "agac", x: 9, z: 12, en: 0.8, boy: 0.8, yukseklik: 5 },
];
