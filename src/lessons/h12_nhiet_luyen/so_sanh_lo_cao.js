import * as THREE from 'three';
import { createStage } from '../../kit/stage.js';
import { itemsLoCao, makeLoCao, phongLoCao, suongLoCao } from './lo_cao_3d.js';
import { lab } from './giao_an.js';
import { nung } from './mo_hinh.js';
import { loadVoLoBlender } from './vo_lo_blender.js';

const status = document.querySelector('#status');
const cutButton = document.querySelector('#cut');
const soCanh = new URLSearchParams(location.search).get('so') === 'boi-canh';
const views = soCanh ? {
  full: { target: [0, 2.15, 0], w: 15.6, h: 8.2, az: -19, el: 12, fov: 36, maxDist: 48 },
  hearth: { target: [0.22, 1.35, 0], w: 4.4, h: 3.80, az: -27, el: 13, fov: 34 },
  yard: { target: [3.7, 1.19, .29], w: 7.4, h: 5.3, az: 15, el: 17, fov: 35 },
} : {
  full: { target: [0.12, 2.57, 0.05], w: 3.85, h: 5.95, az: -23, el: 13, fov: 33 },
  hearth: { target: [0.04, 0.64, 0.07], w: 2.65, h: 2.1, az: -25, el: 14, fov: 32 },
};

function createView(id) {
  const stage = createStage(document.getElementById(id), { maxRatio: 1.5 });
  stage.scene.background = new THREE.Color('#e7ecf3');
  stage.renderer.toneMappingExposure = 0.98;
  return stage;
}

function placeFurnace(stage, furnace) {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: '#d6dbe3', roughness: 0.94 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.025;
  floor.receiveShadow = true;
  stage.scene.add(floor, furnace);
}

async function placeLandscape(stages, voBlender) {
  const { loadCanhLoCao, datTroiNgoai } = await import('./boi_canh_lo_cao.js');
  const { landscape, sky, stone } = await loadCanhLoCao();
  return stages.map((stage, index) => {
    if (index) datTroiNgoai(stage, [0, 0], sky);
    else {
      stage.scene.add(phongLoCao([0, 0]));
      stage.scene.fog = suongLoCao();
    }
    let furnace;
    for (const item of itemsLoCao(lab.benches[0].items, { voBlender, canhNgoai: index ? landscape : null, stone: index ? stone : null })) {
      if (item.id === 'gang' || item.id === 'xi') continue;
      const part = item.make3d();
      part.position.set(...item.at);
      stage.scene.add(part);
      if (item.id === 'lo') furnace = part;
    }
    return furnace;
  });
}

function describeLandscape() {
  const openLesson = document.querySelector('#open-lesson');
  document.title = 'So sánh bối cảnh lò cao | Lab Khoa Học';
  document.querySelector('h1').textContent = 'So sánh bối cảnh lò cao';
  document.querySelector('#baseline-title').textContent = 'Bối cảnh cũ · dựng bằng mã';
  document.querySelector('#blender-title').textContent = 'Bối cảnh ngoài trời · Đang dùng';
  document.querySelector('#full').textContent = 'Toàn cảnh';
  document.querySelector('#yard').hidden = false;
  document.querySelector('#open-baseline').href = './index.html?bai=CHEM12-38&mode=3d&vo-lo=cu&canh-lo=cu&man=0.0'; /* 02/12: bản ngoài trời là mặc định, nên đường này phải xin bản mã */
  openLesson.href = './index.html?bai=CHEM12-38&mode=3d&man=0.0';
  openLesson.firstChild.textContent = 'Mở bài ';
  const other = document.querySelector('#other-comparison');
  other.href = './so_sanh_lo_cao.html';
  other.textContent = 'So thân lò';
}

async function start() {
  if (soCanh) describeLandscape();
  const voBlender = await loadVoLoBlender();
  const stages = ['baseline', 'blender'].map(createView);
  const models = soCanh ? await placeLandscape(stages, voBlender) : [makeLoCao(), makeLoCao({ voBlender })];
  if (!soCanh) stages.forEach((stage, index) => placeFurnace(stage, models[index]));
  const cfg = { oxit: 'Fe2O3', khu: 'CO' };
  const result = nung(cfg);
  let cut = !soCanh;
  const setCut = () => {
    models.forEach((model) => model.userData.set({ cut, cfg, kq: result }));
    cutButton.setAttribute('aria-pressed', String(cut));
  };
  setCut();
  for (let i = 0; cut && i < 24; i++) models.forEach((model) => model.userData.update(.05));
  stages[0].onFrame((dt) => models.forEach((model) => model.userData.update(dt)));

  let master = 0;
  stages.forEach((stage, index) => {
    const other = stages[1 - index];
    const canvas = stage.renderer.domElement;
    for (const type of ['pointerdown', 'wheel']) {
      canvas.addEventListener(type, () => { master = index; }, { capture: true, passive: true });
    }
    stage.controls.addEventListener('change', () => {
      if (master !== index) return;
      other.camera.position.copy(stage.camera.position);
      other.controls.target.copy(stage.controls.target);
      other.controls.update();
    });
  });

  const focus = (id) => {
    for (const key of Object.keys(views)) {
      document.getElementById(key).setAttribute('aria-pressed', String(id === key));
    }
    stages.forEach((stage) => stage.focus(views[id], true));
  };
  cutButton.addEventListener('click', () => { cut = !cut; setCut(); });
  focus('full');
  for (const id of Object.keys(views)) document.getElementById(id).addEventListener('click', () => focus(id));
  document.querySelectorAll('.tools button').forEach((button) => { button.disabled = false; });
  status.hidden = true;
}

start().catch((error) => {
  console.error(error);
  status.textContent = 'Không mở được bản so sánh 3D. Thử tải lại trang.';
});
