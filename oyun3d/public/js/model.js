// Hazır 3D modelleri (.glb) yükler. Dosyalar public/modeller/ içinde durur.
//
//   import { modelYukle } from "./model.js";
//   const { model, animasyonlar } = await modelYukle("harabe_ev_1.glb");
//   grup.add(model);
//
// Aynı dosya bir kere iner, her çağrıda yeni bir kopya gelir.
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";

const yukleyici = new GLTFLoader();
const inenler = new Map(); // dosya adı -> Promise

export async function modelYukle(dosya) {
  if (!inenler.has(dosya)) {
    inenler.set(dosya, yukleyici.loadAsync(`/modeller/${encodeURIComponent(dosya)}`));
  }
  try {
    const gltf = await inenler.get(dosya);
    const model = clone(gltf.scene);
    model.traverse((parca) => {
      if (parca.isMesh) parca.castShadow = parca.receiveShadow = true;
    });
    return { model, animasyonlar: gltf.animations };
  } catch (hata) {
    inenler.delete(dosya);
    throw new Error(`Model yüklenemedi: ${dosya} (public/modeller/ içinde mi?)`, { cause: hata });
  }
}
