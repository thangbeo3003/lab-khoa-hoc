// Cùng mesh dùng để render ảnh 2D và gắn vào phòng 3D.
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { makeTimer } from '../../kit/labware_l1.js';

export async function loadBenchTools() {
  const url = new URL('../../../assets/models/h10_toc_do/dong_ho_bep.glb', import.meta.url);
  const { scene } = await new GLTFLoader().loadAsync(url.href);
  const timer = scene.getObjectByName('BenchTimer'), plate = scene.getObjectByName('BenchHotplate');
  scene.traverse(obj => {
    if (obj.isMesh) obj.castShadow = obj.receiveShadow = true;
  });
  return {
    timer: () => makeTimer(timer.clone()),
    hotplate() {
      const g = plate.clone();
      const pilot = g.getObjectByName('Pilot');
      pilot.material = pilot.material.clone();
      g.scale.setScalar(.86);
      g.userData = {
        top: .4855, plateZ: -.07,
        setTemp(t) {
          pilot.material.emissive.setHex(t > 25 ? 0xff6c14 : 0);
          pilot.material.emissiveIntensity = t > 25 ? 1.4 : 0;
        },
      };
      return g;
    },
  };
}
