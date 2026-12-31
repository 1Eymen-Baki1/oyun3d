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

// Haritadaki engeller. x/z: konum, en/boy: genişlik, yukseklik: yükseklik
// Yeni kutu eklemek için bir satır kopyalayıp sayıları değiştirmen yeterli.
export const ENGELLER = [
  { tur: "kutu", x: 8, z: -6, en: 4, boy: 4, yukseklik: 1.2, renk: 0xe07a5f },
  { tur: "kutu", x: 12, z: -6, en: 4, boy: 4, yukseklik: 2.4, renk: 0xf2cc8f },
  { tur: "kutu", x: 16, z: -6, en: 4, boy: 4, yukseklik: 3.6, renk: 0x81b29a },
  { tur: "kutu", x: -10, z: -10, en: 8, boy: 2, yukseklik: 2.5, renk: 0x6d83b5 },
  { tur: "kutu", x: -13, z: 8, en: 3, boy: 3, yukseklik: 1.2, renk: 0xe07a5f },
  { tur: "kutu", x: 10, z: 14, en: 2, boy: 9, yukseklik: 2.5, renk: 0x6d83b5 },

  { tur: "agac", x: -20, z: -18, en: 0.8, boy: 0.8, yukseklik: 5 },
  { tur: "agac", x: -24, z: 4, en: 0.8, boy: 0.8, yukseklik: 6 },
  { tur: "agac", x: -5, z: 20, en: 0.8, boy: 0.8, yukseklik: 5 },
  { tur: "agac", x: 22, z: 22, en: 0.8, boy: 0.8, yukseklik: 6 },
  { tur: "agac", x: 26, z: -16, en: 0.8, boy: 0.8, yukseklik: 5 },
  { tur: "agac", x: 2, z: -24, en: 0.8, boy: 0.8, yukseklik: 6 },
  { tur: "agac", x: -30, z: 26, en: 0.8, boy: 0.8, yukseklik: 5 },
  { tur: "agac", x: 32, z: 4, en: 0.8, boy: 0.8, yukseklik: 6 },
];
