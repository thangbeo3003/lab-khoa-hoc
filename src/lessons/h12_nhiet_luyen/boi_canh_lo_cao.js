import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { taiTroiNgoai, datTroiNgoai } from '../../kit/troi_ngoai.js';

// Trời, nắng, bóng đã chuyển vào bộ máy chung (kit/troi_ngoai.js, 02/12). Tệp này giữ phần riêng của bài: GLB bối cảnh và vân đá.
export { datTroiNgoai };

const ASSETS = new URL('../../../assets/models/h12_nhiet_luyen/', import.meta.url);
let loading;

async function loadTexture(file, colorSpace = T.NoColorSpace) {
  const texture = await new T.TextureLoader().loadAsync(new URL(file, ASSETS).href);
  texture.colorSpace = colorSpace;
  texture.wrapS = T.RepeatWrapping;
  return texture;
}

export function loadCanhLoCao() {
  return loading ??= Promise.all([
    new GLTFLoader().loadAsync(new URL('boi_canh_lo_cao.glb', ASSETS).href),
    taiTroiNgoai(),
    loadTexture('gray_rocks_diffuse.webp', T.SRGBColorSpace),
    loadTexture('gray_rocks_nor_gl.webp'),
    loadTexture('gray_rocks_rough.webp'),
  ]).then(([{ scene }, sky, map, normalMap, roughnessMap]) => {
    if (['Terrain', 'Yard', 'TreesNear', 'RailPitFloor'].some((name) => !scene.getObjectByName(name))) {
      throw new Error('Thiếu mặt đất, sân, cụm cây hoặc nền đường ray trong cảnh lò cao.');
    }
    scene.name = 'BoicanhNgoaiTroi';
    for (const part of scene.children) {
      part.traverse((mesh) => {
        if (!mesh.isMesh) return;
        mesh.receiveShadow = true;
        mesh.castShadow = part.name === 'TreesNear';
      });
    }
    for (const texture of [map, normalMap, roughnessMap]) {
      texture.wrapT = T.RepeatWrapping;
      texture.anisotropy = 4;
    }
    return { landscape: scene, sky, stone: { map, normalMap, roughnessMap } };
  }).catch((error) => {
    loading = undefined;
    throw error;
  });
}
