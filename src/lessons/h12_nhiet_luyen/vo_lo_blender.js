import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const FILE = new URL('../../../assets/models/h12_nhiet_luyen/than_lo_cao.glb', import.meta.url);
let loading;

export function loadVoLoBlender() {
  return loading ??= new GLTFLoader().loadAsync(FILE.href).then(({ scene }) => {
    const front = scene.getObjectByName('ShellFront');
    const rear = scene.getObjectByName('ShellRear');
    const lining = scene.getObjectByName('CutLining');
    const charge = scene.getObjectByName('ChargeFace');
    const metal = scene.getObjectByName('HearthMetal');
    const slag = scene.getObjectByName('HearthSlag');
    if (!front || !rear || !lining || !charge?.isMesh || !charge.geometry.getAttribute('uv') || !metal?.isMesh || !slag?.isMesh) {
      throw new Error('Thiếu bộ phận hoặc tọa độ vân của thân lò Blender.');
    }
    return { front, rear, lining, charge, metal, slag };
  }).catch((error) => {
    loading = undefined;
    throw error;
  });
}
