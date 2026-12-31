// Olaylar: bölümlerin birbirine haber verme yolu. Liste CLAUDE.md içinde.
const dinleyenler = new Map();

export function dinle(olay, fn) {
  if (!dinleyenler.has(olay)) dinleyenler.set(olay, []);
  dinleyenler.get(olay).push(fn);
}

export function yay(olay, veri) {
  for (const fn of dinleyenler.get(olay) ?? []) {
    try {
      fn(veri);
    } catch (hata) {
      console.error(`"${olay}" olayında hata:`, hata);
    }
  }
}
