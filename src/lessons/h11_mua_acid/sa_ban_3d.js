/* SA BÀN MƯA ACID 3D TRÊN SÂN KHẤU CHUNG (03/12/2026 · DEFINE_SA_BAN 14.3, 15.3, 15.4 · LOGIC_FINAL_SA_BAN mục 3).
   Thay bộ vẽ riêng của canh_3d.js: bộ vẽ, máy quay, thẻ tên, chạm chọn vật lấy từ kit/stage.js; trời, nắng, bóng từ kit/troi_ngoai.js;
   vùng chừa tấm nổi, __kiemKhung, __kiemChe từ shell/labui.js bindSafeArea. Bài không tự tạo bộ vẽ, đèn, máy quay.
   Hình đứng yên là hai GLB dựng bằng Blender (thanh_pho_blender.js). Web chỉ vẽ phần sống: khói từ Stack_Mieng, khói xe, mây ngả màu,
   mưa theo rainColor(pH), van xoay + đổi màu theo xử lí SO₂, xe 2 ẩn hiện theo mức giao thông, số pH trên mặt Gauge_ManHinh, dấu điều khiển (GUIDE 3c).
   Giữ đúng giao diện của canh_3d.js: createView(host, action) trả render(s), s = { factory, traffic, filter, step, progress, running, rainPH, result, seen, time }.
   Thêm render.stage (có monRect cho E12, E14) và render.benches (cho __kiemChatLieu, E18). Một đơn vị = 8 m (GLB đã quy đổi). */
import * as T from 'three';
import { createStage } from '../../kit/stage.js';
import { bindSafeArea } from '../../shell/labui.js';
import { ANH_SANG } from '../../kit/chat_lieu.js';
import { taiTroiNgoai, datTroiNgoai } from '../../kit/troi_ngoai.js';
import { cloudTexture } from './khi_quyen.js';
import { rainColor } from './mo_hinh.js';
import { diemDieuKhien } from './diem_dieu_khien.js';

const KM = 1 / 8;
/* Khung vào bài: cùng hướng nhìn của bản mã (canh_3d.js nhìn xuống ~36°, lệch phải ~6°, ống kính 22°); khung ôm cả đế 14 đơn vị. Xoay tay ±40°. */
export const VIEW = { target: [0, 1.25, 0.35], w: 13.4, h: 6.0, az: 6, el: 34, fov: 22, swing: 40, elMin: 15, elMax: 52, maxDist: 60, dur: 0.8 };
/* MÁY QUAY THEO BƯỚC (GUIDE_SA_BAN mục 3 luật 7): bước Tiến hành chỉ chạm van tháp xử lí và trạm hứng, bằng chứng là mây ngả màu, mưa và số pH ở trạm,
   nên khung ôm tháp, trạm và vùng mây (kể cả miệng ống khói, nơi khói bắt đầu). Đo 03/12 ở 850 × 820 với khung toàn cảnh: mây bị mép trên cắt,
   dải lượt che nhà máy 12 %, ô so các lượt che xe 20 %. cum: các món của cụm đang soi — phép đo E12 chỉ chấm các món này (GUIDE 3b.1 luật 3b). */
const FRAME = { 1: { ...VIEW, target: [0.6, 1.8, 0.2], w: 10.4, h: 6.6, az: 4, el: 28, cy: 0.5, cum: ['filter', 'rain'] } }; /* trạm hứng nằm trên ô so các lượt (đáy phải) ở cả hai khổ */
const NAMES = { factory: 'Nhà máy', traffic: 'Giao thông', filter: 'Tháp xử lí', rain: 'Trạm hứng mưa' };
const MON = { factory: 'Mon_nha_may', filter: 'Mon_thap', rain: 'Mon_tram', traffic: 'Mon_xe' };
const MOC_TEN = { factory: 'Moc_Ten_NhaMay', filter: 'Moc_Ten_Thap', rain: 'Moc_Ten_Tram', traffic: 'Moc_Ten_GiaoThong' };
const MAU_TEN = { factory: '#8a6d5c', traffic: '#4f6579', filter: '#13b8c6', rain: '#558caa' };
/* vùng chạm vô hình rộng hơn hình (SA_BAN 10.2 hạng C), cùng cỡ bản mã: [tâm x, y, z, rộng, cao, sâu] đơn vị */
const HIT = { factory: [-4.15, 2.55, -0.88, 0.65, 2.55, 0.65], filter: [-1.82, 1.11, 0.12, 1.12, 2.15, 1.15], rain: [3.15, 0.3, 0.74, 0.62, 0.6, 0.54], traffic: [-2.45, 0.2, 2.97, 1.04, 0.54, 0.65] };
const ph2 = (v) => v.toLocaleString('vi-VN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function canvasTexture(w, h, paint) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  paint(cv.getContext('2d'), w, h);
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
/* cụm hơi mềm cho khói (chép từ canh_3d.js: khói là quy ước, không coi độ đen là pH) */
function mistTexture() {
  return canvasTexture(128, 128, (c, w) => {
    for (let k = 0; k < 27; k++) {
      const a = k * 2.39996, r = 30 * Math.sqrt(k / 27), x = w / 2 + r * Math.cos(a), y = w / 2 + r * Math.sin(a) * 0.72;
      const g = c.createRadialGradient(x, y, 1, x, y, 26);
      g.addColorStop(0, 'rgba(255,255,255,.48)'); g.addColorStop(0.58, 'rgba(255,255,255,.24)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.fillRect(x - 26, y - 26, 52, 52);
    }
  });
}

export function createView(host, action, { shell = null, thanhPho } = {}) {
  const stage = createStage(host, { leader: true, oversample: 1.75, smooth: true, maxRatio: 1.75 }), { scene, camera } = stage;
  stage.renderer.toneMappingExposure = ANH_SANG.phoiSang; /* độ sáng chung của sa bàn (CHAT_LIEU mục 5), như 12-38 và Ammonia; số nằm ở kit/chat_lieu.js */
  scene.background = new T.Color(ANH_SANG.troi[2]);
  stage.setEnvironment('./assets/env/pano_lab.jpg'); /* cùng ảnh phản chiếu với bộ máy bài học (kit/labset.js) */
  camera.far = 400; camera.updateProjectionMatrix(); /* đồi và phố xa nằm ngoài 120 đơn vị mặc định */
  stage.dangTaiCanh = taiTroiNgoai().then((troi) => datTroiNgoai(stage, [0, 0], troi)).catch((e) => console.warn('Trời ngoài trời tải lỗi, giữ nền trơn.', e));

  const root = new T.Group(); root.name = 'SaBanMuaAcid'; scene.add(root);
  const than = thanhPho.than.clone(true), canh = thanhPho.canh.clone(true);
  root.add(canh, than); root.updateMatrixWorld(true);
  const N = (n) => than.getObjectByName(n);
  const W = (n) => N(n).getWorldPosition(new T.Vector3());
  const live = new T.Group(); live.name = 'PhanSong'; scene.add(live);

  /* ---- món có thẻ tên: chạm, thẻ, hộp trên màn (E12/E14), chất liệu (E18) ---- */
  const items = {};
  for (const [id, ten] of Object.entries(MON)) {
    const obj = N(ten);
    stage.pickable(obj, id);
    const [x, y, z, w, hh, d] = HIT[id];
    const hit = new T.Mesh(new T.BoxGeometry(w, hh, d), new T.MeshBasicMaterial({ visible: false })); hit.position.set(x, y, z); hit.userData.noFit = true; live.add(hit); stage.pickable(hit, id);
    items[id] = { id, spec: { tag: NAMES[id] }, obj, touch: true };
  }
  const benches = { thanhpho: { id: 'thanhpho', items } };
  stage.setPickHandler((id) => action(String(id)));
  const tagEls = {};
  for (const id of Object.keys(MON)) tagEls[id] = stage.addTag(id, NAMES[id], W(MOC_TEN[id]), { color: MAU_TEN[id], onClick: () => action(id) });

  /* ---- phần tách riêng của GLB do web điều khiển ---- */
  const van = N('Scrub_Van'), ry0 = van.rotation.y, vanMat = [];
  van.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); vanMat.push(o.material); } });
  const xe2 = N('Xe_2');
  const diemVan = diemDieuKhien(live, W('Moc_Scrub_Van').add(new T.Vector3(0, 0.42 * KM * 2.6, 0)), 'van'); stage.pickable(diemVan.sp, 'filter');
  const diemTram = diemDieuKhien(live, W('Moc_Gauge_Pheu').add(new T.Vector3(0, 0.12, 0)), 'nut'); stage.pickable(diemTram.sp, 'rain');
  /* mặt hiển thị pH: web vẽ số lên ảnh (mặt GLB có UV 0..1) */
  const man = document.createElement('canvas'); man.width = 256; man.height = 160;
  const manTex = new T.CanvasTexture(man); manTex.colorSpace = T.SRGBColorSpace;
  const manMat = new T.MeshBasicMaterial({ map: manTex, toneMapped: false });
  N('Gauge_ManHinh').traverse((o) => { if (o.isMesh) o.material = manMat; });
  let manKey = '';
  function veMan(s) {
    const key = s.running ? 'r' + Math.round((s.progress || 0) * 20) : s.result ? 'k' + s.result.ph : '-';
    if (key === manKey) return; manKey = key;
    const c = man.getContext('2d'); c.fillStyle = '#0f1a1f'; c.fillRect(0, 0, 256, 160);
    c.fillStyle = '#9fb3bd'; c.font = '600 26px "IBM Plex Sans",sans-serif'; c.fillText('pH nước mưa', 18, 38);
    if (s.running) {
      c.fillStyle = '#e0a12a'; c.font = '600 30px "IBM Plex Sans",sans-serif'; c.fillText('đang hứng…', 18, 96);
      c.fillStyle = '#26363e'; c.fillRect(18, 120, 220, 16); c.fillStyle = '#e0a12a'; c.fillRect(18, 120, 220 * (s.progress || 0), 16);
    } else if (s.result) {
      c.fillStyle = rainColor(s.result.ph); c.fillRect(18, 120, 220, 16);
      c.fillStyle = '#ffffff'; c.font = '600 72px "IBM Plex Mono",monospace'; c.fillText(ph2(s.result.ph), 18, 110);
    } else { c.fillStyle = '#ffffff'; c.font = '600 72px "IBM Plex Mono",monospace'; c.fillText('—', 18, 110); }
    manTex.needsUpdate = true;
  }

  /* ---- khói, mây, mưa (cùng cách vẽ với canh_3d.js; điểm đầu lấy từ mốc GLB) ---- */
  const stack = W('Moc_Stack_Mieng'), ongXa = W('Moc_Xe_1_OngXa'), may = W('Moc_VungMay'), mua = N('Moc_VungMua'), muaC = W('Moc_VungMua'), mu = mua.userData;
  const rongMua = (mu.rong_m || 34.4) * KM, sauMua = (mu.sau_m || 24.2) * KM, dinhMua = (mu.dinh_y_m || 31.4) * KM, dayMua = (mu.day_y_m || 1.4) * KM;
  const soft = mistTexture();
  const vapor = (color, opacity) => { const p = new T.Sprite(new T.SpriteMaterial({ map: soft, color, opacity, transparent: true, depthWrite: false, toneMapped: false })); p.raycast = () => {}; live.add(p); return p; };
  const cloudMap = cloudTexture(canvasTexture), acidTint = new T.Color('#c4aa83'), clouds = [];
  for (const [dx, dy, dz, w, h, opacity] of [[0.205, -0.13, -0.47, 5.7, 1.75, 0.64], [-0.205, 0.13, 0.47, 4.95, 1.83, 0.96]]) {
    const cl = new T.Sprite(new T.SpriteMaterial({ map: cloudMap, opacity, transparent: true, depthWrite: false, toneMapped: false }));
    cl.position.set(may.x + dx, may.y + dy, may.z + dz); cl.scale.set(w, h, 1); cl.raycast = () => {}; live.add(cl); clouds.push(cl);
  }
  const plumes = Array.from({ length: 19 }, () => vapor('#87949c', 0.42)), exhaust = Array.from({ length: 8 }, () => vapor('#8c929b', 0.46));
  /* Mưa là bằng chứng chính của bài nên vẽ thành vệt có bề dày (khối mảnh), không dùng đường 1 điểm ảnh: ở khung vào bài đường 1 px không nhìn thấy (Lead 03/12) */
  const dropCount = 220, rainM = new T.Matrix4(), rainQ = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), -0.09), rainS = new T.Vector3(1, 1, 1), rainP = new T.Vector3();
  const rain = new T.InstancedMesh(new T.BoxGeometry(0.016, 0.32, 0.016), new T.MeshBasicMaterial({ color: '#597d98', transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false }), dropCount);
  rain.frustumCulled = false; rain.raycast = () => {}; rain.renderOrder = 5; live.add(rain);
  const end = may.clone().add(new T.Vector3(0.155, 0.14, 0.41));
  function weather(s) {
    const time = s.time || 0, phase = s.progress || 0;
    for (const cl of clouds) cl.material.color.set('#ffffff').lerp(acidTint, s.running ? T.MathUtils.smoothstep(phase, 0.18, 0.53) : 0);
    const drift = (p, i, origin, count, rate, width) => {
      const t = (time * rate + i / count) % 1;
      p.position.lerpVectors(origin, end, t);
      p.position.y += Math.sin(t * Math.PI) * 0.46 + Math.sin(i * 16) * t * 0.14;
      p.position.z += Math.sin(i * 13) * t * 0.24;
      p.scale.setScalar(width * (0.16 + t)); p.material.opacity = Math.sin(Math.PI * t) * 0.5;
    };
    plumes.forEach((p, i) => { p.visible = s.running && i < (s.factory === 'cao' ? 19 : 11); if (p.visible) drift(p, i, stack, plumes.length, 0.31, 2.0); });
    exhaust.forEach((p, i) => { p.visible = s.running && i < (s.traffic === 'cao' ? 8 : 4); if (p.visible) drift(p, i, ongXa, exhaust.length, 0.29, 1.1); });
    rain.visible = s.running && phase > 0.4;
    if (rain.visible) {
      rain.material.color.set(rainColor(s.result?.ph ?? s.rainPH));
      const x0 = muaC.x - rongMua / 2, z0 = muaC.z - sauMua / 2, H = dinhMua - dayMua;
      for (let i = 0; i < dropCount; i++) {
        const t = (time * 1.22 + i * 0.618) % 1, x = x0 + ((i * 0.754877) % 1) * rongMua, z = z0 + ((i * 0.56984) % 1) * sauMua, y = dinhMua - t * H;
        rainM.compose(rainP.set(x + t * 0.17, y - 0.17, z), rainQ, rainS); rain.setMatrixAt(i, rainM);
      }
      rain.instanceMatrix.needsUpdate = true;
    }
  }

  /* ---- E12/E14: hộp trên màn của từng món có thẻ tên (điểm ảnh CSS, gốc góc trên trái sân khấu), cùng quy ước kit/labset.js monRect ---- */
  const BX = new T.Box3(), PV = new T.Vector3();
  stage.monRect = () => {
    const w = host.clientWidth, h = host.clientHeight, ra = []; if (!w || !h) return ra;
    camera.updateMatrixWorld();
    for (const it of Object.values(items)) {
      if (khung.cum && !khung.cum.includes(it.id)) continue; /* màn đang soi một cụm: món khác là bối cảnh của màn này */
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      it.obj.updateWorldMatrix(true, true);
      it.obj.traverseVisible((o) => {
        if (!o.isMesh || o.userData.noFit) return;
        BX.setFromObject(o); if (BX.isEmpty()) return;
        for (let k = 0; k < 8; k++) {
          PV.set(k & 1 ? BX.max.x : BX.min.x, k & 2 ? BX.max.y : BX.min.y, k & 4 ? BX.max.z : BX.min.z).project(camera); if (PV.z > 1) return;
          const x = (PV.x * 0.5 + 0.5) * w, y = (-PV.y * 0.5 + 0.5) * h; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        }
      });
      if (x1 > x0 && y1 > y0) ra.push({ id: it.id, ban: 'thanhpho', l: x0, t: y0, r: x1, b: y1 });
    }
    return ra;
  };
  /* Sân khấu cao (khổ 1440: 808 × 748) thì khung bị bề ngang quyết, dư chỗ dọc: hạ điểm nhìn xuống 60 % vùng an toàn để nửa dưới khung
     không là bãi cỏ trống mà nhường chỗ phía trên cho khói và mây. Sân khấu rộng (850: 766 × 431) giữ giữa. Chỉ canh lại khi đổi loại khổ. */
  let cyNay = null, khung = VIEW, buocNay = null;
  const datKhung = (ngay) => stage.focus({ ...khung, cy: khung.cy ?? cyNay ?? 0.5 }, ngay);
  const canhKhung = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; const cy = w / h < 1.3 ? 0.6 : 0.5; if (cy !== cyNay) { cyNay = cy; datKhung(true); } };
  canhKhung(); new ResizeObserver(canhKhung).observe(host);
  if (shell) bindSafeArea(shell, stage, () => 0); /* vùng chừa băng tấm nổi đo thật + __kiemKhung, __kiemChe (GUIDE_SA_BAN 3b) */

  let vanK = 0, vanTo = 0;
  stage.onFrame((dt) => {
    vanK += (vanTo - vanK) * Math.min(1, dt * 4);
    van.rotation.y = ry0 + vanK * 2.4; /* vặn hơn một phần ba vòng khi mở */
    diemVan.update(dt); diemTram.update(dt);
  });
  const render = (s) => {
    if (s.step !== buocNay) { buocNay = s.step; khung = FRAME[s.step] || VIEW; datKhung(false); }
    weather(s);
    xe2.visible = s.traffic === 'cao';
    vanTo = s.filter ? 1 : 0;
    for (const m of vanMat) m.color.set(s.filter ? '#2e9d5b' : '#b3473c');
    diemVan.dat(s.filter); diemTram.dat(s.running, s.progress || 0);
    veMan(s);
    for (const [id, el] of Object.entries(tagEls)) {
      let label = NAMES[id];
      if (id === 'filter') label += s.filter ? ' · bật' : ' · tắt';
      if (id === 'rain' && s.result) label += ' · pH ' + ph2(s.result.ph);
      stage.setTag(id, { text: label, done: id === 'factory' || id === 'traffic' ? s.step === 0 && s.seen.includes(id) : undefined });
      el.disabled = !!s.running;
    }
  };
  render.stage = stage;
  render.benches = benches;
  return render;
}
