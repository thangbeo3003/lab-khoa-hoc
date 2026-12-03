// Mẫu Blender của bàn Bề mặt. Hình học theo thước của phòng (1 đơn vị = 10 cm).
// Giá đứng yên, nút xoay quanh đầu ống, mặt trước gioăng đi từ 0 tới 100 mL.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { canvasTexture } from '../../kit/materials.js';
import { rimLook } from '../../kit/glasslook.js';
import { makeFlask } from '../../kit/labware.js';

function thangDo(dir) {
  const width = 1.25, height = 0.19, travel = 1.1;
  const map = canvasTexture(1024, 156, (ctx, w, h) => {
    ctx.fillStyle = ctx.strokeStyle = '#18302e';
    ctx.textAlign = 'center';
    ctx.font = 'bold 60px sans-serif';
    for (let v = 0; v <= 100; v += 2) {
      const x = w * (.5 + dir * (v / 100 - .5) * travel / width);
      const main = v % 20 === 0;
      ctx.lineWidth = main ? 4 : 2;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, main ? 57 : v % 10 === 0 ? 43 : 25);
      ctx.stroke();
      if (main) ctx.fillText(String(v), x, h - 19);
    }
  });
  const scale = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshStandardMaterial({ map, transparent: true, depthWrite: false, roughness: .42 }));
  scale.renderOrder = 7;
  scale.position.set(dir * (0.53 + travel / 2), 2.13, .153);
  return scale;
}

export async function napBoThu() {
  const url = new URL('../../../assets/models/h10_toc_do/bo_thu_co2.glb', import.meta.url);
  const { scene } = await new GLTFLoader().loadAsync(url.href);
  const parts = {};
  for (const name of ['Flask', 'StandBarrel', 'Piston', 'Stopper', 'Limestone']) {
    parts[name] = scene.getObjectByName(name);
    if (!parts[name]) throw new Error('Bộ thu CO₂ thiếu ' + name);
    parts[name].traverse(obj => {
      if (!obj.isMesh) return;
      if (obj.material.transparent) {
        rimLook(obj.material, null, .18);
        obj.renderOrder = 4;
        obj.material.depthWrite = false;
      } else {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
  }
  return {
    flask() {
      const flask = makeFlask(parts.Flask.clone());
      flask.userData.clearOpacity = .19;
      return flask;
    },
    makeSample(form, { size = 1 } = {}) {
      const sample = new THREE.Group();
      const count = form === 'vien' ? 1 : 8;
      for (let i = 0; i < count; i++) {
        const stone = parts.Limestone.clone();
        if (count > 1) {
          const angle = 2 * Math.PI * i / 7;
          const radius = i === 7 ? 0 : .176;
          stone.position.set(radius * Math.cos(angle), 0, radius * Math.sin(angle));
          stone.scale.setScalar(.5);
          stone.rotation.y = i * 1.4;
        }
        sample.add(stone);
      }
      sample.scale.setScalar(size);
      return sample;
    },
    gasrig({ dir }) {
      const rig = new THREE.Group(), side = new THREE.Group();
      const piston = parts.Piston.clone(), plug = parts.Stopper.clone();
      const zero = piston.position.x;
      side.add(parts.StandBarrel.clone(), piston, plug);
      side.scale.x = dir;
      rig.add(side, thangDo(dir));
      rig.userData.setVolume = mL => { piston.position.x = zero + 1.1 * THREE.MathUtils.clamp(mL / 100, 0, 1); };
      rig.userData.setOpen = k => { plug.rotation.z = .8 * k; rig.userData.open = k; };
      return rig;
    },
  };
}
