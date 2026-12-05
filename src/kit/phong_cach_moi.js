// PHONG CÁCH MỚI cho dạng bàn thí nghiệm (LÀM THỬ 04/12/2026, DEFINE_PHONG_CACH_BAN.md; chủ "Làm thử" sau mockup LAB-020).
// Chỉ bật khi URL có ?phong-cach=moi; không có cờ thì không chạy dòng nào ở đây, bản cũ giữ nguyên.
// 3D: không có phòng (nền giấy kem có lưới mờ), khối đặc tô ba bậc sáng (MeshToonMaterial), viền tối quanh khối (vỏ lật mặt sau, đẩy theo pháp tuyến mượt),
// mặt bàn xám vừa, thân bàn kem xám. Kính, chất lỏng, lửa, khói, bọt (trong suốt hoặc phát sáng) giữ nguyên vật liệu, không viền vỏ (kính có viền fresnel sẵn).
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

export const PHONG_MOI = typeof location !== 'undefined' && new URLSearchParams(location.search).get('phong-cach') === 'moi';
/* chuẩn hình: bài #plant của Learn Arduino (chủ 04/12 "cái này ổn nhé"): đồ đặt thẳng trên giấy, không tấm bàn. &nen=tham: phương án phụ tấm thảm xanh */
export const NEN_THAM = PHONG_MOI && new URLSearchParams(location.search).get('nen') === 'tham';
/* mặc định (chủ 04/12 gửi lại mockup B "đéo thể chuẩn ntn đc à"): tấm bàn xám dày đặt trên giấy; &nen=giay: đồ thẳng trên giấy như #plant */
export const NEN_GIAY = PHONG_MOI && new URLSearchParams(location.search).get('nen') === 'giay';
export const PM = { nen: 0xf4ead8, luoi: 0xe2d3b8, vien: 0x2a2e35, matBan: 0x77746f, thanBan: 0xb3aa9b, thanBanTruoc: 0xa69d8e, chanBan: 0x8a837a, ke: 0xc9c6c0 };

let GRAD = null;
function grad() { /* bậc sáng: tối, vừa, sáng */
  if (GRAD) return GRAD;
  const d = new Uint8Array([110, 190, 255]); GRAD = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); GRAD.minFilter = GRAD.magFilter = THREE.NearestFilter; GRAD.needsUpdate = true; return GRAD;
}
const toonCache = new Map(), hullGeo = new WeakMap();
const VIEN = new THREE.MeshBasicMaterial({ color: PM.vien, side: THREE.BackSide });
VIEN.onBeforeCompile = (s) => { s.uniforms.uDay = { value: 0.018 }; s.vertexShader = 'uniform float uDay;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = vec3( position ) + normalize( normal ) * uDay;'); };

const dac = (m) => m && !Array.isArray(m) && (m.isMeshStandardMaterial || m.isMeshPhysicalMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial)
  && !m.transparent && m.opacity >= 1 && !(m.transmission > 0) && !(m.emissive && m.emissive.getHex() !== 0 && m.emissiveIntensity > 0.05);

function toon(m) {
  let t = toonCache.get(m.uuid);
  if (!t) { t = new THREE.MeshToonMaterial({ color: m.color.clone(), map: m.map || null, gradientMap: grad(), side: m.side, vertexColors: m.vertexColors }); toonCache.set(m.uuid, t); }
  return t;
}
function vo(mesh) { /* vỏ viền: hình học đã gộp đỉnh (pháp tuyến mượt, không nứt ở góc hộp) */
  let g = hullGeo.get(mesh.geometry);
  if (!g) { const c = mesh.geometry.clone(); ['normal', 'uv', 'uv1', 'uv2', 'tangent', 'color'].forEach((a) => c.deleteAttribute(a)); g = mergeVertices(c, 1e-4); g.computeVertexNormals(); hullGeo.set(mesh.geometry, g); }
  const h = new THREE.Mesh(g, VIEN); h.userData.pmVo = true; h.castShadow = false; h.receiveShadow = false; h.raycast = () => {}; h.renderOrder = mesh.renderOrder; return h;
}
// Quét một nhánh cảnh: khối đặc chưa đổi thì đổi sang tô ba bậc + thêm vỏ viền. Gọi lại được (món dựng lại, kệ dung lại): mesh đã làm có cờ pmXong.
export function apPhongCach(root) {
  if (!PHONG_MOI || !root) return;
  const ds = []; root.traverse((o) => { if (o.isMesh && !o.userData.pmXong && !o.userData.pmVo && o.visible !== undefined) ds.push(o); });
  ds.forEach((o) => {
    o.userData.pmXong = true;
    if (!dac(o.material) || o.isInstancedMesh || o.isSkinnedMesh || !o.geometry || !o.geometry.attributes.position) return;
    o.material = toon(o.material);
    if (o.geometry.attributes.position.count > 40000) return; /* khối quá nặng: chỉ tô, không vỏ */
    o.add(vo(o));
  });
}
// Bàn đảo (chủ 04/12 xem mockup B: "sao b dựng k đồng net visual design như này nhỉ- rồi nền có thể kiểu bảng xanh"): chỉ còn TẤM MẶT BÀN dày 3 cm
// đặt trên nền giấy, mặt trên là THẢM XANH có lưới (kiểu thảm cắt của mẫu RoverKit, M1), cạnh tấm xanh đậm, có viền tối; thân tủ, chân, cánh tủ ẩn.
export const THAM = { mat: '#5c9c7c', luoi: 'rgba(255,255,255,0.34)', luoiNho: 'rgba(255,255,255,0.12)', canh: 0x3e6f57 };
function thamTex(w, d) {
  const px = 64, cv = document.createElement('canvas'); cv.width = Math.round(w * px); cv.height = Math.round(d * px); const c = cv.getContext('2d');
  c.fillStyle = THAM.mat; c.fillRect(0, 0, cv.width, cv.height);
  for (let k = 0; k <= w * 10; k++) { const x = Math.round(k * px / 10) + 0.5; c.strokeStyle = k % 5 ? THAM.luoiNho : THAM.luoi; c.lineWidth = k % 5 ? 1 : 2; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, cv.height); c.stroke(); }
  for (let k = 0; k <= d * 10; k++) { const y = Math.round(k * px / 10) + 0.5; c.strokeStyle = k % 5 ? THAM.luoiNho : THAM.luoi; c.lineWidth = k % 5 ? 1 : 2; c.beginPath(); c.moveTo(0, y); c.lineTo(cv.width, y); c.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function toBanDao(island) {
  if (!PHONG_MOI || !island || island.userData.pmBan) return;
  island.userData.pmBan = true;
  const [top, ...rest] = island.children;
  rest.forEach((o) => { o.visible = false; });
  if (NEN_GIAY) { top.visible = false; return; } /* &nen=giay: không có tấm bàn, đồ đứng trên giấy */
  if (!NEN_THAM) { /* tấm bàn xám dày như mockup B: mặt xám vừa, cạnh xám đậm, viền tối */
    const canhX = new THREE.MeshToonMaterial({ color: 0x7a797d, gradientMap: grad() }), matX = new THREE.MeshToonMaterial({ color: 0xa8a7a9, gradientMap: grad() });
    top.material = [canhX, canhX, matX, canhX, canhX, canhX]; top.userData.pmXong = true; top.add(vo(top)); return;
  }
  const p = top.geometry.parameters, canh = new THREE.MeshToonMaterial({ color: THAM.canh, gradientMap: grad() });
  const mat = new THREE.MeshToonMaterial({ map: thamTex(p.width, p.depth), gradientMap: grad() });
  top.material = [canh, canh, mat, canh, canh, canh]; top.userData.pmXong = true; top.add(vo(top));
}
// Nền: sàn giấy kem có lưới mờ (ô 1 = 10 cm), mờ dần ra xa
export function sanGiay(y) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d');
  c.fillStyle = '#' + PM.nen.toString(16).padStart(6, '0'); c.fillRect(0, 0, 256, 256);
  c.strokeStyle = '#' + PM.luoi.toString(16).padStart(6, '0'); c.lineWidth = 3; c.strokeRect(0, 0, 256, 256);
  const tx = new THREE.CanvasTexture(cv); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(120, 120); tx.anisotropy = 4; tx.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = y; m.renderOrder = -1; m.userData.pmXong = true; m.raycast = () => {}; return m;
}

// Ánh sáng + bóng theo chuẩn #plant: sáng đều, ấm; MỘT bóng đổ mềm, nhạt, nâu ấm (không đen), không có quầng tối sát chân.
export function anhSang(scene) {
  if (!PHONG_MOI) return;
  scene.traverse((o) => {
    if (o.isHemisphereLight) { o.intensity = 2.5; o.color.setHex(0xfff7ea); o.groundColor.setHex(0xe9dcc4); }
    if (o.isDirectionalLight) { o.intensity = 1.25; o.color.setHex(0xfff1dc); }
  });
}
export function hungBong(y) { /* tấm hứng bóng trên giấy: chỉ hiện chỗ có bóng, màu nâu ấm, mờ 24 % */
  const m = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), new THREE.ShadowMaterial({ color: 0x6e5a40, opacity: 0.24 }));
  m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; m.userData.pmXong = true; m.raycast = () => {}; return m;
}
