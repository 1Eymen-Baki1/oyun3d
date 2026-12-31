// Arayüz: giriş ekranı, oyuncu listesi ve uyarılar.
const bul = (id) => document.getElementById(id);

let sonListe = "";

export const arayuz = {
  girisBekle(girince) {
    try {
      bul("isim").value = localStorage.getItem("isim") ?? "";
    } catch {}
    bul("giris").addEventListener("submit", (e) => {
      e.preventDefault();
      const isim = bul("isim").value.trim();
      try {
        localStorage.setItem("isim", isim);
      } catch {}
      bul("giris").querySelector("button").disabled = true;
      girince(isim);
    });
  },

  oyunaGir() {
    bul("giris").hidden = true;
    bul("bilgi").hidden = false;
    document.activeElement?.blur();
  },

  oyunculariGoster(oyuncular, benimId) {
    const isimler = oyuncular.map((o) => (o.id === benimId ? `${o.isim} (sen)` : o.isim));
    const anahtar = isimler.join("\n");
    if (anahtar === sonListe) return;
    sonListe = anahtar;
    bul("sayi").textContent = `${oyuncular.length} oyuncu`;
    bul("liste").replaceChildren(
      ...isimler.map((isim) => {
        const li = document.createElement("li");
        li.textContent = isim;
        return li;
      }),
    );
  },

  uyar(yazi) {
    bul("uyari").textContent = yazi;
    bul("uyari").hidden = !yazi;
  },
};
