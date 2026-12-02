// SA BÀN LÒ CAO 3D của bài Nhiệt luyện (CHEM12-38). Theo DEFINE_SA_BAN.md mục 10 (sa bàn có cảnh) và mục 10.6 (bối cảnh riêng của 12-38: khu gang thép vùng trung du,
// bãi quặng và than cốc, cầu nạp liệu, đường ray có toa chở gang), DEFINE_CHAT_LIEU.md (một bảng chất liệu; thứ "sống" như gang lỏng, lửa, khí có chất liệu riêng).
// THƯỚC: 1 đơn vị = 8 m (10.2). Lò cao cao khoảng 36 m, bụng lò rộng khoảng 13 m; lò gió nóng cao khoảng 35 m; khổ ray 0,18 đơn vị = 1,44 m; toa gang dài 20 m ở cảnh ngoài trời; người 1,7 m.
// Hình dáng là sơ đồ dạy học, không theo bản vẽ nhà máy nào. Chất chuyển động: gió nóng (cam) vào ở mắt gió, CO (tím) đi lên khử quặng, ra khỏi lò thành CO₂ (xám nhạt); giọt gang rơi xuống đáy.
import * as T from 'three';
import { canvasTexture } from '../../kit/materials.js';
import { vatLieu } from '../../kit/chat_lieu.js';
import { veMatDat, raiBoiCanh, phongXa } from '../../kit/boi_canh.js';
import { MAU_KHI, TIEP_XUC, TACH_SAN_PHAM, ROT_GANG, coGangLong } from './mo_hinh.js';
import { TRACK, TORPEDO_MOUTH, makeNhaKhoKyThuat, makeNhaDucNgoai, makeToaGangNgoai, makeMangGang } from './ha_tang_lo_cao.js';
import { gopLuoiTinh, danhDauSong } from './gop_luoi.js';

export const PL = 0.3; /* chiều cao đế trưng bày */
const V = vatLieu();
const std = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0, ...o });
function add(parent, geo, mat, x = 0, y = 0, z = 0) { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = !mat.transparent; parent.add(m); return m; }
const cyl = (r, h, seg = 32, r2 = r) => new T.CylinderGeometry(r2, r, h, seg);
const FONT = '"IBM Plex Sans", "Segoe UI", system-ui, sans-serif';
const SAFE = V.vang, DECK = std('#9aa5ad', { metalness: 0.4, roughness: 0.55, side: T.DoubleSide });
function rod(parent, a, b, r, mat) { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), m = add(parent, cyl(r, d.length(), 8), mat); m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return m; }
function textTexture(w, h, draw) { const t = canvasTexture(w, h, draw); if (document.fonts) document.fonts.ready.then(() => { const c = t.image.getContext('2d'); c.clearRect(0, 0, w, h); draw(c, w, h); t.needsUpdate = true; }); return t; }
function badge(c, x, y, r, no, color) { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); c.fillStyle = '#ffffff'; c.font = `600 ${r * 1.15}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(no, x, y + r * 0.06); }
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
// sàn thao tác vòng quanh thân trụ + lan can vàng
function sanVong(parent, r, y, a0 = 0, a1 = Math.PI * 2) {
  const R0 = r + 0.01, R1 = r + 0.2, deck = add(parent, new T.RingGeometry(R0, R1, 32, 1, a0, a1 - a0), DECK, 0, y, 0); deck.rotation.x = -Math.PI / 2;
  [0.13, 0.065].forEach((hh) => { const rail = add(parent, new T.TorusGeometry(R1, 0.007, 5, 40, a1 - a0), SAFE, 0, y + hh, 0); rail.rotation.x = Math.PI / 2; rail.rotation.z = -a0; });
}
function thang(parent, x, z, y0, y1) { const hh = y1 - y0; [-0.035, 0.035].forEach((dx) => add(parent, cyl(0.007, hh, 5), SAFE, x + dx, y0 + hh / 2, z)); for (let y = y0 + 0.05; y < y1; y += 0.06) { const r = add(parent, cyl(0.005, 0.07, 4), SAFE, x, y, z); r.rotation.z = Math.PI / 2; } }

// ---------- Vân hạt cho bãi liệu và lớp liệu trong lò (canvas, không dán ảnh chụp) ----------
function vanHat(base, sang, toi, seed, w = 512, h = 256, n = 2600) {
  const t = canvasTexture(w, h, (c) => { const R = rng(seed); c.fillStyle = base; c.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { const r = 1.5 + R() * 5; c.fillStyle = R() > 0.5 ? sang : toi; c.globalAlpha = 0.35 + R() * 0.5; c.beginPath(); c.ellipse(R() * w, R() * h, r, r * (0.6 + R() * 0.4), R() * 3, 0, 6.2832); c.fill(); } c.globalAlpha = 1; });
  t.wrapS = t.wrapT = T.RepeatWrapping; return t;
}
const VAN_QUANG = vanHat('#7b3520', '#a0502e', '#4e2014', 3), VAN_THAN = vanHat('#2c2e31', '#4a4d52', '#18191b', 7);
const VAN_CUO = vanHat('#1f1d1c', '#3d3a37', '#0b0a0a', 13), VAN_CAO = vanHat('#e9e6dd', '#fbfaf6', '#cdc8bc', 17);
/* màu lớp liệu theo oxide đang nạp: [nền, hạt sáng, hạt tối] */
const MAU_LIEU = { Fe2O3: ['#7d3a22', '#a4552f', '#55210f'], CuO: ['#232120', '#3f3c39', '#0f0e0d'], CaO: ['#e3dfd4', '#f7f5ef', '#c4beb1'] };
// Lớp liệu trong lò: dải quặng (nâu đỏ) xen dải than cốc (xám đen), như liệu nạp từng mẻ xen kẽ
/* Lớp liệu trong lò: dải oxide xen dải than cốc (khi nạp than cốc), hoặc chỉ oxide (thổi H₂, chỉ gió nóng). Mỗi kiểu một vân, nhớ lại để dùng lần sau */
const VAN_LIEU_NHO = new Map();
function vanLieu(oxit = 'Fe2O3', coThan = true) { const id = oxit + (coThan ? '|than' : ''); if (VAN_LIEU_NHO.has(id)) return VAN_LIEU_NHO.get(id); const [n0, n1, n2] = MAU_LIEU[oxit] || MAU_LIEU.Fe2O3;
  const t = canvasTexture(256, 1024, (c) => { const R = rng(11); for (let y = 0; y < 1024; y += 64) { const q = !coThan || (y / 64) % 2 === 0; c.fillStyle = q ? n0 : '#2e3033'; c.fillRect(0, y, 256, 64); for (let i = 0; i < 260; i++) { const r = 2 + R() * 5; c.fillStyle = q ? (R() > 0.5 ? n1 : n2) : (R() > 0.5 ? '#4b4e53' : '#17181a'); c.beginPath(); c.ellipse(R() * 256, y + R() * 64, r, r * 0.7, R() * 3, 0, 6.2832); c.fill(); } } });
  t.wrapS = t.wrapT = T.RepeatWrapping; VAN_LIEU_NHO.set(id, t); return t; }
const VAN_LIEU = vanLieu('Fe2O3', true);
const VAN_GACH = (() => { const t = canvasTexture(256, 256, (c) => { c.fillStyle = '#8a3f26'; c.fillRect(0, 0, 256, 256); c.strokeStyle = 'rgba(230,200,170,0.55)'; c.lineWidth = 3; for (let y = 0; y <= 256; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(256, y); c.stroke(); for (let x = (y / 32) % 2 ? 0 : 32; x <= 256; x += 64) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 32); c.stroke(); } } }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1, 6); return t; })();

// ---------- ĐẾ CÓ CẢNH: mặt đất 14 × 8,4 đơn vị (112 × 67 m), khu có viền và nhãn trên đất, dải cỏ, đường nội bộ ----------
const CANH = [
  ['hang-rao', 0, -3.25, { len: 13.4 }],
  ['cay-tan', -6.2, -2.9, { h: 1.0 }], ['cay-non', -5.1, -3.0, { h: 1.1 }], ['cay-tan', -3.9, -2.95, { h: 0.9 }], ['cay-non', -2.6, -3.0, { h: 1.05 }], ['cay-tan', -1.2, -2.95, { h: 1.0 }], ['cay-non', 0.3, -3.0, { h: 1.1 }],
  ['nha-kho', 5.4, -2.75, { w: 2.6, d: 1.2, h: 1.1 }],
  ['cay-tan', -6.4, -0.6, { h: 0.95 }], ['cay-non', -6.4, 1.2, { h: 1.05 }], ['cay-tan', 6.35, 0.1, { h: 1.0 }], ['cay-non', 6.35, 1.4, { h: 1.1 }],
  ['bui', -5.8, -2.6], ['bui', -3.2, -2.7], ['bui', 0.9, -2.7], ['bui', -6.1, 0.3], ['bui', 6.0, 0.8], ['bui', -4.8, 3.95], ['bui', -1.9, 4.0], ['bui', 1.2, 3.95], ['bui', 3.9, 4.0], ['bui', 6.0, 3.95],
  ['cot-den', -4.7, 2.55, { ry: Math.PI / 2 }], ['cot-den', -0.2, 2.55, { ry: Math.PI / 2 }], ['cot-den', 4.7, 2.55, { ry: Math.PI / 2 }],
  ['hop-kt', -3.6, 0.95], ['hop-kt', 1.9, -0.95], ['hop-kt', 4.2, -0.6],
  ['nguoi', -1.25, 1.35, { ry: 0.7 }], ['nguoi', 1.55, 1.45, { ry: -0.5 }], ['nguoi', 3.85, -0.4, { ry: 2.4 }], ['nguoi', -3.6, 1.5, { ry: 0.2 }],
];
export function makeBase({ canhNgoai } = {}) {
  const g = new T.Group(), w = 14, d = 8.4, RIM = 0.12, tw = w - 2 * RIM, td = d - 2 * RIM, Z0 = -2.45, Z1 = canhNgoai ? 1.64 : 1.8;
  const floorY = canhNgoai ? 0 : PL;
  const zones = [['1', 'Bãi liệu', -4.85, 2.3, '#8b3a22'], ['2', 'Nạp liệu', -2.6, 1.55, '#6b7884'], ['3', 'Lò cao', -0.1, 2.75, '#c0562a'], ['4', 'Gió nóng · lọc bụi', 2.95, 2.35, '#e07b2a']];
  const tex = textTexture(4096, Math.round((4096 * td) / tw), (c, W, H) => veMatDat(c, W, H, { w: tw, d: td, badge, font: FONT, seed: 9,
    paintGround: !canhNgoai,
    zones: zones.map(([no, name, x, zw, line]) => ({ x, w: zw, z0: Z0, z1: Z1, line, no, name, fill: canhNgoai ? 'rgba(255,255,255,0.14)' : undefined })), roads: [{ z0: 2.75, z1: 3.55 }], grass: [{ z0: -td / 2, z1: -3.1 }, { z0: 3.65, z1: td / 2 }] }));
  if (canhNgoai) {
    const landscape = danhDauSong(canhNgoai.clone(true));
    landscape.traverse((part) => { if (part.isMesh) part.raycast = () => {}; });
    g.add(landscape);
    const marks = add(g, new T.PlaneGeometry(tw, td), new T.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, roughness: 0.9 }), 0, 0.007, 0);
    marks.rotation.x = -Math.PI / 2;
    marks.raycast = () => {};
    marks.receiveShadow = true;
    const vatCanh = raiBoiCanh(CANH.filter(([kind]) => !['bui', 'cay-tan', 'cay-non', 'nha-kho'].includes(kind)), 0); gopLuoiTinh(vatCanh); g.add(vatCanh);
    const warehouse = makeNhaKhoKyThuat();
    warehouse.position.set(5.26, 0, -2.49);
    g.add(warehouse);
    // Sân dịch vụ trước kho nằm sau đường ray. Lối qua lại dọc giữa kho và thiết bị.
    add(g, new T.BoxGeometry(.72, .01, .68), std('#aaa696', { roughness: .94 }), 5.91, .009, -1.53);
    for (const x of [5.54, 6.28]) add(g, new T.BoxGeometry(.018, .004, .62), V.vang, x, .016, -1.53);

  } else {
    add(g, new T.BoxGeometry(w, PL - 0.04, d), V.betong, 0, (PL - 0.04) / 2, 0);
    const top = add(g, new T.BoxGeometry(tw, 0.04, td), [V.betong, V.betong, new T.MeshStandardMaterial({ map: tex, roughness: 0.9 }), V.betong, V.betong, V.betong], 0, PL - 0.015, 0); top.castShadow = false;
    const vatCanh = raiBoiCanh(CANH, PL); gopLuoiTinh(vatCanh); g.add(vatCanh);
    const pool = canvasTexture(512, 512, (c) => { const gr = c.createRadialGradient(256, 256, 30, 256, 256, 254); gr.addColorStop(0, 'rgba(255,255,255,0.6)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.3)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 512, 512); });
    const floor = new T.Mesh(new T.CircleGeometry(13.5, 64), new T.MeshStandardMaterial({ map: pool, transparent: true, roughness: 0.95, depthWrite: false })); floor.rotation.x = -Math.PI / 2; floor.position.y = 0.004; floor.receiveShadow = true; floor.renderOrder = -1; floor.raycast = () => {}; g.add(floor);
  }
  // Đường ray tháo gang: nền đá dăm, tà vẹt cách nhau 0,08 (64 cm), hai ray khổ 0,18 (1,44 m)
  const DA = std('#9a948a', { roughness: 1 }), TA = std('#6b5a48', { roughness: 0.9 }), RAY = std('#8c9298', { metalness: 0.7, roughness: 0.35 });
  if (canhNgoai) {
    const span = TRACK.end-TRACK.start-.12, mid = (TRACK.start+TRACK.end)/2;
    const rail = new T.Group();
    rail.name = 'DuongRayHaCot';
    rail.position.set(0, TRACK.y, TRACK.z);
    g.add(rail);
    add(rail, new T.BoxGeometry(span, .03, .45), DA, mid, .015, 0);
    const tieCount = Math.floor(span/.08);
    const ties = new T.InstancedMesh(new T.BoxGeometry(.032, .014, .32), TA, tieCount);
    const matrix = new T.Matrix4();
    for (let i=0; i<tieCount; i++) ties.setMatrixAt(i, matrix.makeTranslation(TRACK.start+.09+i*.08, .035, 0));
    ties.castShadow = ties.receiveShadow = true;
    rail.add(ties);
    for (const z of [-TRACK.gauge/2, TRACK.gauge/2]) {
      add(rail, new T.BoxGeometry(span, .016, .016), RAY, mid, TRACK.top-.008, z);
    }
    add(rail, new T.BoxGeometry(.082, .092, .31), V.toi, TRACK.start+.12, .095, 0);
    add(rail, new T.BoxGeometry(.024, .032, .29), V.do, TRACK.start+.168, .134, 0);
  } else {
    add(g, new T.BoxGeometry(9.2, 0.03, 0.42), DA, 1.6, floorY + 0.015, 2.15);
    for (let x = -2.9; x <= 6.1; x += 0.08) add(g, new T.BoxGeometry(0.03, 0.012, 0.3), TA, x, floorY + 0.036, 2.15);
    [2.06, 2.24].forEach((z) => add(g, new T.BoxGeometry(9.2, 0.018, 0.012), RAY, 1.6, floorY + 0.05, z));
  }
  // ống khói xa phía sau (bối cảnh khu gang thép, 10.6): hai trụ cao khoảng 44 m, không khói
  [[5.9, -3.75], [6.45, -3.6]].forEach(([x, z], i) => { add(g, cyl(0.12, 5.4, 20, 0.09), std('#b9b3aa', { roughness: 0.85 }), x, floorY + 2.7, z); [1.6, 3.4, 5.0].forEach((y) => add(g, cyl(0.125 - y * 0.006, 0.08, 20), std(i ? '#c55a48' : '#d8d3cb'), x, floorY + y, z)); });
  gopLuoiTinh(g); /* gộp trước khi đánh dấu noFit, để lưới gộp cũng được coi là bối cảnh */
  g.children.forEach((ch) => { ch.userData.noFit = true; });
  const fitMark = new T.Mesh(new T.BoxGeometry(12.6, 0.06, 5.6), new T.MeshBasicMaterial({ visible: false })); fitMark.position.set(-0.2, floorY + 0.03, 0.1); fitMark.raycast = () => {}; g.add(fitMark);
  g.userData = { top: floorY };
  return g;
}

// ---------- Bãi quặng sắt, bãi than cốc: đống liệu hình thang trên nền bê tông ----------
function pileGeometry(length, width, height) {
  const segments = 48, rings = 10, positions = [], uv = [], indices = [], random = rng(415);
  for (let row = 0; row < rings; row++) {
    const r = 1 - row / rings;
    for (let col = 0; col < segments; col++) {
      const angle = col / segments * Math.PI * 2;
      const edge = r * (0.97 + .07 * random());
      const x = Math.cos(angle) * length * .5 * edge;
      const z = Math.sin(angle) * width * .69 * edge;
      const y = .021 + height * (1 - r ** 1.48) + (row ? (random() - .5) * .023 : 0);
      positions.push(x, y, z);
      uv.push(x / .55, z / .55);
      const a = row * segments + col, b = row * segments + (col + 1) % segments;
      if (row === rings - 1) indices.push(a, rings * segments, b);
      else indices.push(a, a + segments, b, b, a + segments, b + segments);
    }
  }
  positions.push(0, height + .021, 0);
  uv.push(0, 0);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function makeBai(tex, L, W, H, stone, tint, brightness = 1) {
  const g = new T.Group();
  if (stone?.map) {
    const color = new T.Color(tint).multiplyScalar(brightness);
    add(g, pileGeometry(L, W, H), new T.MeshStandardMaterial({
      ...stone, color, roughness: .96, normalScale: new T.Vector2(.82, .82),
    }));
  } else {
    const shape = new T.Shape(); shape.moveTo(-L / 2, 0); shape.lineTo(L / 2, 0); shape.lineTo(L / 2 - H * 1.1, H); shape.lineTo(-L / 2 + H * 1.1, H); shape.closePath();
    const geo = new T.ExtrudeGeometry(shape, { depth: W, bevelEnabled: true, bevelThickness: W * 0.32, bevelSize: H * 0.5, bevelSegments: 3, steps: 1 }); geo.translate(0, 0, -W / 2);
    const t = tex.clone(); t.needsUpdate = true; t.repeat.set(L * 1.2, H * 3);
    add(g, geo, new T.MeshStandardMaterial({ map: t, roughness: 1 }));
  }
  add(g, new T.BoxGeometry(L + W * 0.9, 0.02, W * 1.7), V.betong, 0, 0.01, 0);
  /* viền chọn quanh bãi (tím = món đang được chọn, bảng chức năng DEFINE_CHAT_LIEU mục 4) */
  const vien = new T.Group(), VM = new T.MeshBasicMaterial({ color: '#6254f4' }), a = (L + W * 0.9) / 2 + 0.04, b = (W * 1.7) / 2 + 0.04;
  [[0, b, 2 * a, 0.035], [0, -b, 2 * a, 0.035]].forEach(([x, z, w, d]) => add(vien, new T.BoxGeometry(w, 0.012, d), VM, x, 0.026, z));
  [[a, 0, 0.035, 2 * b], [-a, 0, 0.035, 2 * b]].forEach(([x, z, w, d]) => add(vien, new T.BoxGeometry(w, 0.012, d), VM, x, 0.026, z));
  vien.visible = false; danhDauSong(vien); g.add(vien);
  g.userData = { top: H, set({ chon = false } = {}) { vien.visible = !!chon; } }; return g;
}
export const makeQuang = (stone) => makeBai(VAN_QUANG, 1.9, 0.55, 0.42, stone, '#c67753', 1.22);
export const makeThan = (stone) => makeBai(VAN_THAN, 1.7, 0.5, 0.36, stone, '#69717a');
export const makeCuo = (stone) => makeBai(VAN_CUO, 0.92, 0.3, 0.24, stone, '#4d4441'); /* CuO là phép thử minh hoạ */
export const makeCao = (stone) => makeBai(VAN_CAO, 0.92, 0.3, 0.24, stone, '#fff8e9', 2.12);

// ---------- Bồn H₂ đứng (cao 1,0 = 8 m) và ống thổi H₂ vào vành ống gió của lò ----------
/* item đặt ở [3.6, PL, 0.9]; lò ở [0, PL, 0]: toạ độ ống tính theo gốc của bồn */
export function makeBonH2({ outdoor = false, paint } = {}) {
  const g = new T.Group(), R = outdoor ? .186 : .2, H = outdoor ? .65 : .85;
  const floor = outdoor ? .126 : .06;
  const skin = outdoor ? weatheredSteel(paint, '#b9c9ca', 2.5) : V.son2;
  add(g, cyl(R, H, 40), skin, 0, floor+H/2, 0);
  const dome = add(g, new T.SphereGeometry(R, 40, 16, 0, Math.PI*2, 0, Math.PI/2), skin, 0, floor+H, 0);
  dome.scale.y = outdoor ? .68 : 1;
  add(g, cyl(R+.004, outdoor ? .056 : .09, 36), V.do, 0, floor+H*.82, 0);
  for (const x of [-.12,.12]) for (const z of [-.12,.12]) {
    if (outdoor) add(g, new T.BoxGeometry(.083, .022, .083), V.thep, x, .045, z);
    add(g, cyl(.018, outdoor ? .09 : .10, 8), V.toi, x, outdoor ? .087 : .05, z);
  }
  if (outdoor) {
    g.name = 'BonH2CongNghiep';
    add(g, new T.BoxGeometry(.52, .037, .49), V.betong, 0, .0185, 0);
    for (const y of [floor+.025, floor+H-.013]) {
      const seam = add(g, new T.TorusGeometry(R+.001, .006, 6, 40), V.thep, 0, y, 0);
      seam.rotation.x = Math.PI/2;
    }
    add(g, cyl(.044, .086, 20), V.thep, 0, .917, 0);
    add(g, cyl(.051, .015, 20), V.do, 0, .962, 0);
    const valve = add(g, new T.TorusGeometry(.04, .008, 6, 20), V.do, .065, .92, 0);
    valve.rotation.y = Math.PI/2;
    const face = textTexture(128, 64, (c, w, h) => {
      c.fillStyle = '#e9eee8'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#304049'; c.font = `700 44px ${FONT}`;
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('H₂', w/2, h/2);
    });
    add(g, new T.PlaneGeometry(.145, .071), new T.MeshStandardMaterial({ map: face, roughness: .85 }), 0, .492, R+.003);
  }
  const P = [[0, outdoor ? .967 : 1.12, 0], [0, 1.95, 0], [-2.45, 1.95, -0.45], [-2.62, 1.78, -0.5]];
  for (let i = 1; i < P.length; i++) rod(g, P[i - 1], P[i], 0.025, V.thep);
  const den = danhDauSong(add(g, new T.SphereGeometry(0.035, 12, 8), new T.MeshStandardMaterial({ color: '#3b4148' }), 0.14, floor + H * 0.55, R * 0.8));
  const duong = new T.CatmullRomCurve3(P.map((p) => new T.Vector3(...p)), false, 'catmullrom', 0.05);
  const cham = Array.from({ length: 12 }, (_, i) => { const m = add(g, new T.SphereGeometry(0.028, 8, 6), new T.MeshBasicMaterial({ color: '#f4f6f9' }), 0, 0, 0); m.userData.u = i / 12; m.castShadow = false; m.visible = false; return m; });
  let mo = false, chay = false, t = 0;
  gopLuoiTinh(g);
  g.userData = { top: outdoor ? .97 : 1.2,
    set(s = {}) { if ('mo' in s) mo = !!s.mo; if ('chay' in s) chay = !!s.chay; den.material.color.set(mo ? '#2fbf71' : '#3b4148'); den.material.emissive = new T.Color(mo ? '#1f8a4c' : '#000000'); },
    update(dt) { if (!(dt > 0 && dt < 1)) dt = 0; t += dt; cham.forEach((m) => { m.visible = mo && chay; if (!m.visible) return; m.position.copy(duong.getPointAt((m.userData.u + t * 0.3) % 1)); }); } };
  return g;
}

// ---------- Cầu nạp liệu nghiêng (xe skip) từ chân bãi liệu lên đỉnh lò, dốc khoảng 58° ----------
export function makeCau() {
  const g = new T.Group(), A = [-1.05, 0.02], B = [1.82, 4.55], Z = [-0.16, 0.16];
  Z.forEach((z) => { rod(g, [A[0], A[1], z], [B[0], B[1], z], 0.03, V.toi); for (let i = 0; i < 12; i++) { const k0 = i / 12, k1 = (i + 1) / 12, p = (k) => [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k]; const [x0, y0] = p(k0), [x1, y1] = p(k1); rod(g, [x0, y0 - 0.12, z], [x1, y1, z], 0.009, V.thep); } });
  for (let i = 0; i <= 12; i++) { const k = i / 12; rod(g, [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, Z[0]], [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, Z[1]], 0.008, V.thep); }
  [[0.05, 1.7], [0.95, 3.1]].forEach(([x, y]) => { Z.forEach((z) => rod(g, [x, 0, z], [x, y, z], 0.025, V.toi)); rod(g, [x, y, Z[0]], [x, y, Z[1]], 0.02, V.toi); });
  const skip = danhDauSong(add(g, new T.BoxGeometry(0.22, 0.12, 0.22), std('#5d646b', { metalness: 0.5, roughness: 0.45 }), 0, 0, 0));
  const pos = (k) => [A[0] + (B[0] - A[0]) * k + 0.05, A[1] + (B[1] - A[1]) * k + 0.08];
  let run = 0, t = 0; const dat = (k) => { const [x, y] = pos(k); skip.position.set(x, y, 0); skip.rotation.z = Math.atan2(B[1] - A[1], B[0] - A[0]); }; dat(0.05);
  gopLuoiTinh(g);
  g.userData = { top: 4.6, set({ chay = 0 }) { run = chay; }, update(dt) { if (!run) return; t += dt; dat(0.05 + 0.9 * (0.5 - 0.5 * Math.cos(t * 1.1))); } };
  return g;
}

// ---------- LÒ CAO: thân thép theo biên dạng nồi lò, bụng lò, thân lò, cổ lò; vành ống gió, mắt gió; sàn thao tác; ống khí lò sang tháp lọc bụi.
// Mặt cắt: nửa vỏ trước tháo được, thấy lớp gạch chịu lửa, lớp liệu xen kẽ đi xuống, vùng gió nóng ở mắt gió, gang lỏng dưới cùng và xỉ nổi trên. ----------
const PROF = [[0.62, 0], [0.62, 0.85], [0.82, 1.55], [0.82, 1.85], [0.52, 4.0], [0.5, 4.25], [0.3, 4.55]]; /* [bán kính, độ cao] mặt trong vỏ */
const rAt = (y) => { for (let i = 1; i < PROF.length; i++) { const [r0, y0] = PROF[i - 1], [r1, y1] = PROF[i]; if (y <= y1) return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0 || 1); } return PROF.at(-1)[0]; };
export const LO = { rAt, Y_MAT_GIO: 1.0, Y_GANG: [0.05, 0.36], Y_XI: [0.36, 0.56] };
function matCat(y0, y1, inset, mat, z) { /* mặt phẳng cắt dọc (z = 0) theo biên dạng, từ y0 tới y1, lùi vào trong 'inset' */
  const s = new T.Shape(), N = 24; for (let i = 0; i <= N; i++) { const y = y0 + ((y1 - y0) * i) / N; const r = rAt(y) - inset; i ? s.lineTo(-r, y) : s.moveTo(-r, y); }
  for (let i = N; i >= 0; i--) { const y = y0 + ((y1 - y0) * i) / N; s.lineTo(rAt(y) - inset, y); }
  const geo = new T.ShapeGeometry(s), uv = geo.attributes.uv, p = geo.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + 1) / 2, p.getY(i) / 4.6);
  const m = new T.Mesh(geo, mat); m.position.z = z; return m;
}
export function makeLoCao({ voBlender, outdoor = false } = {}) {
  const g = new T.Group(), sau = new T.Group(), truoc = new T.Group(), cat = new T.Group(); g.add(sau, truoc, cat);
  danhDauSong(sau, truoc, cat);
  if (voBlender) {
    const parts = [[sau, voBlender.rear], [truoc, voBlender.front], [cat, voBlender.lining]];
    for (const [parent, source] of parts) {
      const part = source.clone(true);
      part.traverse((obj) => { if (obj.isMesh) obj.castShadow = obj.receiveShadow = true; });
      parent.add(part);
    }
  } else {
    const vo = (phi0) => new T.LatheGeometry(PROF.map(([r, y]) => new T.Vector2(r + 0.06, y)), 48, phi0, Math.PI);
    const voMat = V.sonToi.clone(); voMat.side = T.DoubleSide;
    add(sau, vo(Math.PI / 2), voMat); add(truoc, vo(-Math.PI / 2), voMat);
    /* Lòng lò phía sau và đai thép quanh vỏ của bản dựng bằng mã. */
    const gach = new T.MeshStandardMaterial({ map: VAN_GACH, roughness: 0.95, side: T.BackSide }); add(sau, new T.LatheGeometry(PROF.map(([r, y]) => new T.Vector2(r, y)), 48, Math.PI / 2, Math.PI), gach);
    [0.45, 0.9, 1.3, 1.7, 2.3, 2.9, 3.5, 4.1].forEach((y) => { const r = rAt(y) + 0.075; [[sau, Math.PI / 2], [truoc, -Math.PI / 2]].forEach(([p, a]) => { const ring = add(p, new T.TorusGeometry(r, 0.014, 6, 40, Math.PI), V.thep, 0, y, 0); ring.rotation.x = Math.PI / 2; ring.rotation.z = a + Math.PI / 2; }); });
    add(truoc, new T.BoxGeometry(0.14, 0.1, 0.1), std('#3a3533'), 0, 0.22, 0.68);
    const lot = matCat(0, 4.55, 0, new T.MeshStandardMaterial({ map: VAN_GACH.clone(), roughness: 0.95 }), 0.002);
    lot.material.map.repeat.set(2, 9); lot.material.map.needsUpdate = true; cat.add(lot);
  }
  // đỉnh lò: nắp côn, sàn nạp liệu, hai ống khí đi lên rồi vòng sang ống xuống tháp lọc bụi
  add(g, cyl(0.36, 0.22, 32, 0.22), V.sonToi, 0, 4.66, 0); add(g, new T.BoxGeometry(1.05, 0.06, 1.05), DECK, 0, 4.8, 0);
  [[-0.38, -0.38], [0.38, -0.38], [-0.38, 0.38], [0.38, 0.38]].forEach(([x, z]) => rod(g, [x, 4.0, z], [x, 4.8, z], 0.018, V.toi));
  const KHI = std('#7d858c', { metalness: 0.45, roughness: 0.5 });
  [-0.17, 0.17].forEach((x) => { rod(g, [x, 4.6, 0], [x, 5.35, 0], 0.075, KHI); });
  rod(g, [-0.17, 5.35, 0], [0.17, 5.35, 0], 0.075, KHI); rod(g, [0.17, 5.35, 0], [1.25, 5.35, -0.45], 0.08, KHI); rod(g, [1.25, 5.35, -0.45], [1.6, 1.95, -0.55], 0.085, KHI);
  // sàn thao tác và thang
  sanVong(g, 0.88, 1.95); sanVong(g, 0.72, 2.85); sanVong(g, 0.58, 3.75); thang(g, -0.96, 0.25, 0.0, 1.95); thang(g, -0.8, -0.3, 1.95, 2.85);
  // VÀNH ỐNG GIÓ (bustle main) quanh bụng lò và các ống nhánh xuống mắt gió
  const GIO = std('#8a7f74', { metalness: 0.35, roughness: 0.55 });
  const vanh = add(g, new T.TorusGeometry(1.08, 0.07, 10, 56), GIO, 0, 1.72, 0); vanh.rotation.x = Math.PI / 2;
  const tuyereFront = danhDauSong(new T.Group()); g.add(tuyereFront);
  for (let i=0;i<14;i++) {
    const a=(i/14)*Math.PI*2, c=Math.cos(a), s=Math.sin(a), holder=s>.12?tuyereFront:g;
    rod(holder,[1.08*c,1.66,1.08*s],[.95*c,1.12,.95*s],.022,GIO);
    rod(holder,[.95*c,1.12,.95*s],[.70*c,LO.Y_MAT_GIO,.70*s],.020,GIO);
  }
  // ----- MẶT CẮT (chỉ hiện khi tháo nửa vỏ trước) -----
  let lieuTex = VAN_LIEU.clone(); lieuTex.needsUpdate = true; lieuTex.repeat.set(1, 2.6); let lieuId = 'Fe2O3|than';
  const lieuMat = new T.MeshStandardMaterial({ map: lieuTex, roughness: 1 });
  const lieu = voBlender ? voBlender.charge.clone() : matCat(1.55, 4.42, 0.08, lieuMat, 0.006);
  lieu.material = lieuMat; cat.add(lieu);
  /* đổi vân lớp liệu theo oxide đang nạp và có nạp than cốc không; giữ độ trôi đang chạy */
  const doiLieu = (oxit, coThan) => { const id = oxit + (coThan ? '|than' : ''); if (id === lieuId) return; lieuId = id; const off = lieuTex.offset.y; lieuTex = vanLieu(oxit, coThan).clone(); lieuTex.needsUpdate = true; lieuTex.repeat.set(1, 2.6); lieuTex.offset.y = off; lieu.material.map = lieuTex; lieu.material.needsUpdate = true; };
  // vùng nóng chảy dạng chữ V ngược và vùng than cốc nhỏ giọt bên dưới: màu ấm, phát sáng nhẹ
  const vung = matCat(0.56, 1.55, 0.08, new T.MeshStandardMaterial({ color: '#3a2a22', emissive: '#a33a10', emissiveIntensity: 0.55, roughness: 1 }), 0.006); cat.add(vung);
  const vMat = new T.MeshBasicMaterial({ color: '#ff8a2a', transparent: true, opacity: 0.55, depthWrite: false });
  const vs = new T.Shape(); vs.moveTo(-0.72, 1.55); vs.lineTo(0, 2.55); vs.lineTo(0.72, 1.55); vs.lineTo(0.5, 1.55); vs.lineTo(0, 2.2); vs.lineTo(-0.5, 1.55); vs.closePath();
  const vV = add(cat, new T.ShapeGeometry(vs), vMat, 0, 0, 0.009); vV.castShadow = false;
  // vùng gió nóng trước mắt gió (raceway): hai đốm sáng hai bên
  const lua = new T.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0.0, depthWrite: false, blending: T.AdditiveBlending });
  [-1, 1].forEach((s) => { const m = add(cat, new T.CircleGeometry(0.16, 24), lua, s * 0.5, LO.Y_MAT_GIO, 0.012); m.scale.set(1.5, 0.75, 1); m.castShadow = false; });
  // nồi lò: gang lỏng (dưới) và xỉ (trên), mực dâng khi lò chạy
  const gangMat = new T.MeshStandardMaterial({ color: '#ff9a3c', emissive: '#ff6a00', emissiveIntensity: 1.1, roughness: 0.4 });
  const xiMat = new T.MeshStandardMaterial({ color: '#b8985d', emissive: '#533712', emissiveIntensity: .26, roughness: 0.7 });
  const gang = voBlender ? voBlender.metal.clone() : matCat(LO.Y_GANG[0], LO.Y_GANG[1], 0.08, gangMat, 0.01);
  const xi = voBlender ? voBlender.slag.clone() : matCat(LO.Y_XI[0], LO.Y_XI[1], 0.08, xiMat, 0.01);
  gang.material = gangMat; xi.material = xiMat; cat.add(gang, xi);
  // Hai hướng ở hai bên tiết diện. Dấu đỏ băng từ lớp rắn sang dòng khí tại nhịp khử.
  const arrow = new T.Shape();
  arrow.moveTo(-.112,-.02); arrow.lineTo(0,.116); arrow.lineTo(.112,-.02);
  arrow.lineTo(.05,-.02); arrow.lineTo(.05,-.115); arrow.lineTo(-.05,-.115);
  arrow.lineTo(-.05,-.02); arrow.closePath();
  const markerGeo = new T.ShapeGeometry(arrow);
  const markers = (name, color, down) => {
    const group = new T.Group(), mat = new T.MeshBasicMaterial({ color, depthWrite:false, side:T.DoubleSide });
    group.name = name; cat.add(group);
    const list = Array.from({ length:3 }, () => {
      const m = new T.Mesh(markerGeo,down ? mat : mat.clone()); m.rotation.z = down ? Math.PI : 0; group.add(m); return m;
    });
    group.visible = false;
    return { group, list };
  };
  const chargeMarks = markers('DongLieuXuong','#ffca71',true), gasMarks = markers('DongKhiLen',MAU_KHI.CO,false);
  const oxygenDot = new T.Mesh(new T.SphereGeometry(.064,12,8),new T.MeshBasicMaterial({color:'#ff535c'}));
  oxygenDot.name = 'HatOxygenChuyen'; oxygenDot.visible = false; cat.add(oxygenDot);
  const gGiot = new T.SphereGeometry(.031,8,6);
  const giot = Array.from({ length:12 }, (_,i) => {
    const m = add(cat,gGiot,new T.MeshBasicMaterial({color:'#ffb347'}),0,0,.045);
    m.userData.u = i/12; m.userData.x = (rng(i+3)()-.5)*.9; m.castShadow = m.visible = false; return m;
  });
  const dongGio = Array.from({ length:24 }, (_,i) => {
    const m = add(g,new T.SphereGeometry(.03,8,6),new T.MeshBasicMaterial({color:MAU_KHI.gio}),0,1.72,0);
    m.userData.u = i/24; m.castShadow = m.visible = false; return m;
  });
  const exhaustGeometry = new T.SphereGeometry(.052,12,8);
  const exhaustMaterial = new T.MeshBasicMaterial({ color:'#cee7f2' });
  const exhaust = Array.from({length:8},()=> {
    const m = add(g,exhaustGeometry,exhaustMaterial); m.castShadow = m.visible = false; return m;
  });
  const exhaustPath = new T.CurvePath();
  const exhaustCoords = [[.17,4.70,.093],[.17,5.35,.093],[1.25,5.35,-.352],[1.6,1.97,-.452]];
  for (let i=1;i<exhaustCoords.length;i++) exhaustPath.add(new T.LineCurve3(new T.Vector3(...exhaustCoords[i-1]),new T.Vector3(...exhaustCoords[i])));

  const chute = outdoor ? makeMangGang() : null;
  let metalFlow;
  if (chute) {
    g.add(chute.group); metalFlow = chute.flow;
  } else {
    const oldRoute = [[0,.2,.72],[.4,.1,1.05],[1.4,.08,1.55],[2.7,.55,2.05],[2.9,.72,2.15]];
    const curve = new T.CatmullRomCurve3(oldRoute.map((p) => new T.Vector3(...p)));
    add(g,new T.TubeGeometry(curve,48,.045,10,false),std('#5a504a',{roughness:.9}));
    metalFlow = add(g,new T.TubeGeometry(curve,48,.026,8,false),new T.MeshBasicMaterial({color:'#ffb04d'}));
    metalFlow.castShadow = false;
  }
  metalFlow.visible = false;
  danhDauSong(metalFlow, ...dongGio, ...exhaust);
  gopLuoiTinh(g);
  /* S.cfg: oxide và chất khử đang đặt; S.kq: kết quả đang hiện (lượt đang chạy hoặc lượt đã ghi khớp cài đặt): { ran, mauKL, xi } */
  let S = { cut: false, prog: 0, chay: false, n: 0, cfg: { oxit: 'Fe2O3', khu: 'CO' }, kq: null }, t = 0, mo = 0;
  /* vỏ trước có chất liệu riêng (sao từ bảng chung) để mờ dần khi mở mà không làm mờ nửa vỏ sau */
  const voTruoc = []; truoc.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; voTruoc.push(o.material); } });
  g.userData = { top: 5.4,
    set(s) { S = { ...S, ...s }; doiLieu(S.cfg.oxit, S.cfg.khu === 'CO'); },
    update(dt) {
      if (!(dt > 0 && dt < 1)) dt = 0; t += dt; const run = S.chay, p = S.prog;
      /* MỞ LÒ DẦN (DEFINE_SA_BAN mục 3, chủ 30/11 "cần có thao tác mở lò"): nửa vỏ trước kéo ra phía trước rồi mờ đi trong khoảng 1,2 giây; đóng thì ngược lại */
      const dich = S.cut ? 1 : 0; if (mo !== dich) mo = dich > mo ? Math.min(dich, mo + dt / 1.2) : Math.max(dich, mo - dt / 1.2);
      const e = mo * mo * (3 - 2 * mo), mo2 = Math.max(0, Math.min(1, (mo - 0.45) / 0.55));
      truoc.position.z = e * 1.3; truoc.visible = mo < 0.999; voTruoc.forEach((m) => { m.opacity = 1 - mo2; m.depthWrite = mo2 < 0.05; }); cat.visible = mo > 0.02;
      lieuTex.offset.y += run ? dt * 0.12 : 0; /* liệu đi xuống */
      lua.opacity = run ? 0.75 + Math.sin(t * 17) * 0.1 : 0.12;
      tuyereFront.visible = mo < .6;
      const kq = S.kq, toi = !run || p >= TACH_SAN_PHAM;
      const coKL = !!kq?.ran && toi, coXi = !!kq?.xi && toi;
      gang.visible = coKL; xi.visible = coXi;
      if (coKL && kq.mauKL) {
        gangMat.color.set(kq.mauKL);
        gangMat.emissive.set(kq.mauKL).multiplyScalar(S.cfg.khu === 'H2' ? 0 : .7);
      }
      const inputGas = MAU_KHI[S.cfg.khu] || MAU_KHI.gio;
      const outputGas = !kq?.ran ? inputGas : S.cfg.khu === 'CO' ? MAU_KHI.CO2 : MAU_KHI.H2O;
      chargeMarks.group.visible = gasMarks.group.visible = S.cut && run;
      for (const [i,m] of chargeMarks.list.entries()) {
        const y=4.24-((i/3+p*1.45)%1)*2.5; m.position.set(-.49*rAt(y),y,.067);
      }
      for (const [i,m] of gasMarks.list.entries()) {
        const y=1.42+((i/3+p*1.45)%1)*2.8; m.position.set(.49*rAt(y),y,.072);
        m.material.color.set(p>=TACH_SAN_PHAM && y>2.77 ? outputGas : inputGas);
      }
      oxygenDot.visible = S.cut && run && !!kq?.ran && p >= TIEP_XUC && p < TACH_SAN_PHAM;
      if (oxygenDot.visible) {
        const q = ((p-TIEP_XUC)*7)%1;
        oxygenDot.position.set(-.34+.67*q,2.85+.20*Math.sin(Math.PI*q),.102);
      }
      giot.forEach((m) => {
        m.visible = run && S.cut && coKL && S.cfg.khu === 'CO';
        if (m.visible) { const u=(m.userData.u+t*.6)%1; m.material.color.set(kq.mauKL); m.position.set(m.userData.x*rAt(1.4-u),1.45-u,.055); }
      });
      dongGio.forEach((m) => { m.visible=run; if (run) { const a=(m.userData.u+t*.25)*Math.PI*2; m.position.set(Math.cos(a)*1.08,1.72,Math.sin(a)*1.08); } });
      exhaustMaterial.color.set(outputGas);
      exhaust.forEach((m,i) => {
        m.visible=run && p>=TACH_SAN_PHAM;
        if (m.visible) m.position.copy(exhaustPath.getPoint((i/exhaust.length+t*.30)%1));
      });
      metalFlow.visible = run && p>=ROT_GANG && coGangLong(S.cfg,kq);
      if (chute && metalFlow.visible) {
        const n=Math.max(1,Math.ceil(Math.min(1,(p-ROT_GANG)*12)*chute.steps));
        metalFlow.geometry.setDrawRange(0,n*6);
      }

    } };
  g.userData.set({});
  return g;
}

function weatheredSteel(paint, tint, gain) {
  const metal = paint?.clone() ?? V.son2.clone();
  metal.color.set(tint).multiplyScalar(paint ? gain : 1);
  metal.roughness = .72;
  return metal;
}

// ---------- Ba lò gió nóng: trụ thép mái vòm, sàn và thang, ống gió nóng chung dẫn vào vành ống gió ----------
export function makeGioNong({ outdoor = false, paint } = {}) {
  const g = new T.Group(), X = [-0.72, 0, 0.72], H = 4.15, R = 0.31;
  const ong = std('#8a7f74', { metalness: 0.35, roughness: 0.55 }), den = [];
  const skin = outdoor ? weatheredSteel(paint, '#a6b1b1', 2.1) : V.son2;
  X.forEach((x) => {
    const s = new T.Group(); s.position.x = x; g.add(s);
    add(s, cyl(R, H, 40), skin, 0, H / 2, 0);
    const dome = add(s, new T.SphereGeometry(R, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2), skin, 0, H, 0);
    if (outdoor) {
      dome.scale.y = .75;
      add(s, cyl(R+.054, .08, 32), V.betong, 0, .036, 0);
      add(s, cyl(R+.025, .036, 40), V.thep, 0, .12, 0);
      add(s, cyl(R+.016, .029, 40), V.thep, 0, H-.008, 0);
      add(s, cyl(.065, .051, 22), V.thep, 0, H+.239, 0);
      add(s, new T.BoxGeometry(.035, H-.45, .015), V.thep, -.104, H/2, R-.016);
      for (const y of [.47, 1.23, 2.74]) rod(s, [0,y,R-.012], [0,y,R+.048], .061, V.thep);
    }
    [0.5, 1.4, 2.3, 3.2].forEach((y) => { const r = add(s, new T.TorusGeometry(R + 0.006, 0.008, 6, 40), V.thep, 0, y, 0); r.rotation.x = Math.PI / 2; });
    sanVong(s, R, H - 0.35); thang(s, -R - 0.06, 0.05, 0, H - 0.35);
    rod(s, [0, 1.95, R], [0, 1.95, R + 0.34], 0.06, ong); /* ống ra gió nóng */
    den.push(danhDauSong(add(s, new T.SphereGeometry(0.035, 10, 8), std('#3b4148'), R * 0.7, 0.35, R * 0.75)));
  });
  // ống gió nóng chung chạy sang lò cao (lò ở bên trái, phía trước), nối vào vành ống gió
  rod(g, [-0.95, 1.95, 0.65], [0.95, 1.95, 0.65], 0.075, ong); rod(g, [-0.95, 1.95, 0.65], [-1.9, 1.85, 1.45], 0.075, ong);
  const cham = Array.from({ length: 12 }, (_, i) => { const m = add(g, new T.SphereGeometry(0.032, 8, 6), new T.MeshBasicMaterial({ color: MAU_KHI.gio }), 0, 1.95, 0.65); m.userData.u = i / 12; m.castShadow = false; m.visible = false; return m; });
  const P = new T.CatmullRomCurve3([[0.95, 1.95, 0.65], [-0.95, 1.95, 0.65], [-1.9, 1.85, 1.45]].map((p) => new T.Vector3(...p)), false, 'catmullrom', 0);
  let run = 0, t = 0;
  gopLuoiTinh(g);
  g.userData = { top: H + R, set({ chay = 0 }) { run = chay; den.forEach((d) => { d.material.color.set(chay ? '#ff8a2a' : '#3b4148'); d.material.emissive = new T.Color(chay ? '#c4520f' : '#000000'); }); },
    update(dt) { if (!(dt > 0 && dt < 1)) dt = 0; t += dt; cham.forEach((m) => { m.visible = !!run; if (!run) return; m.position.copy(P.getPointAt((m.userData.u + t * 0.35) % 1)); }); } };
  return g;
}

// ---------- Tháp lọc bụi khí lò (nhận ống xuống từ đỉnh lò) ----------
export function makeBui({ outdoor = false, paint } = {}) {
  const g = new T.Group();
  const skin = outdoor ? weatheredSteel(paint, '#a19c8b', 1.95) : V.son2;
  add(g, cyl(.26, .9, 36), skin, 0, 1.15, 0);
  add(g, new T.ConeGeometry(.26, .50, 36), skin, 0, .45, 0).rotation.x = Math.PI;
  add(g, new T.ConeGeometry(.27, .25, 36), skin, 0, 1.72, 0);
  for (const x of [-.20,.20]) for (const z of [-.20,.20]) {
    rod(g, [x,0,z], [x*.9,.75,z*.9], .020, V.toi);
    if (outdoor) add(g, new T.BoxGeometry(.086,.032,.086), V.betong, x, .017, z);
  }
  if (outdoor) {
    g.name = 'ThapLocBui';
    add(g, cyl(.064, .113, 20), V.thep, 0, 1.893, 0);
    add(g, cyl(.095, .026, 24), V.toi, 0, 1.949, 0);
    for (const y of [.72, 1.55]) {
      const ring = add(g, new T.TorusGeometry(.264,.013,6,36), V.thep, 0,y,0);
      ring.rotation.x = Math.PI/2;
    }
    rod(g, [-.2,.09,.2], [.18,.64,.186], .012, V.toi);
    rod(g, [.2,.09,.2], [-.18,.64,.186], .012, V.toi);
    add(g, cyl(.066,.11,18), V.toi, 0,.163,0);
  }
  gopLuoiTinh(g);
  g.userData = { top: outdoor ? 1.96 : 1.85 };
  return g;
}

// ---------- Nhà đúc: mái tôn trên khung thép, để hở bốn phía cho thấy lỗ tháo gang và máng ----------
export function makeNhaDuc() {
  const g = new T.Group(), W = 2.1, D = 1.2, H = 1.45;
  [[-W / 2, -D / 2], [W / 2, -D / 2], [-W / 2, D / 2], [W / 2, D / 2], [0, D / 2], [0, -D / 2]].forEach(([x, z]) => add(g, cyl(0.025, H, 8), V.toi, x, H / 2, z));
  const mai = add(g, new T.BoxGeometry(W + 0.2, 0.04, D + 0.2), V.son2, 0, H + 0.02, 0); mai.rotation.z = 0.06;
  for (let x = -W / 2; x <= W / 2 + 0.01; x += 0.15) add(g, new T.BoxGeometry(0.01, 0.012, D + 0.2), V.thep, x, H + 0.06 + x * 0.06, 0);
  gopLuoiTinh(g);
  g.userData = { top: H }; return g;
}

// ---------- Toa chở gang (toa ngư lôi): thùng thép hình điếu xì gà trên hai giá chuyển hướng; miệng thùng sáng khi đang hứng gang ----------
export function makeToa() {
  const g = new T.Group(), L = 2.3, R = 0.24, Y = 0.17 + R;
  const than = add(g, new T.CapsuleGeometry(R, L - 2 * R, 10, 24), V.sonToi, 0, Y, 0); than.rotation.z = Math.PI / 2; than.scale.set(1, 1, 1);
  add(g, new T.BoxGeometry(0.3, 0.06, 0.26), V.thep, 0, Y + R + 0.02, 0);
  const mieng = add(g, new T.BoxGeometry(0.2, 0.01, 0.18), new T.MeshStandardMaterial({ color: '#2a2624', emissive: '#000000' }), 0, Y + R + 0.056, 0);
  [-0.85, 0.85].forEach((x) => { add(g, new T.BoxGeometry(0.55, 0.06, 0.26), V.toi, x, 0.13, 0); [-0.18, 0, 0.18].forEach((dx) => [-0.09, 0.09].forEach((z) => { const w = add(g, cyl(0.055, 0.025, 14), std('#2a2c2f'), x + dx, 0.07, z); w.rotation.x = Math.PI / 2; })); });
  danhDauSong(mieng);
  gopLuoiTinh(g);
  g.userData = { top: Y + R, set({ hung = 0 }) { mieng.material.emissive.set(hung ? '#ff6a00' : '#000000'); mieng.material.color.set(hung ? '#ff9a3c' : '#2a2624'); } };
  return g;
}

// ---------- Hai vùng chạm trên mặt cắt nồi lò: lớp gang (dưới), lớp xỉ (trên). Hiện khi mở mặt cắt ----------
function vungCham(y0, y1) { const g = new T.Group(), m = matCat(y0, y1, 0.08, new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), 0.03); g.add(m); g.visible = false; g.userData = { top: y1, set({ hien }) { g.visible = !!hien; } }; return g; }
export const makeGang = () => vungCham(LO.Y_GANG[0], LO.Y_GANG[1]);
export const makeXi = () => vungCham(LO.Y_XI[0], LO.Y_XI[1]);

export const MAKE_LO_CAO = { base: makeBase, quang: makeQuang, than: makeThan, cuo: makeCuo, cao: makeCao, bonh2: makeBonH2, cau: makeCau, lo: makeLoCao, gio: makeGioNong, bui: makeBui, nhaduc: makeNhaDuc, toa: makeToa, gang: makeGang, xi: makeXi };

export function itemsLoCao(items, { voBlender, canhNgoai, stone } = {}) {
  let paint;
  voBlender?.front.traverse((part) => {
    if (part.material?.normalMap && part.material?.roughnessMap) paint = part.material;
  });
  const outdoorParts = {
    base: () => makeBase({ canhNgoai }),
    bonh2: () => makeBonH2({ outdoor: true, paint }),
    gio: () => makeGioNong({ outdoor: true, paint }),
    bui: () => makeBui({ outdoor: true, paint }),
    nhaduc: makeNhaDucNgoai,
    toa: () => makeToaGangNgoai(paint),
  };
  const nameAnchors = {
    bonh2: [.18,.91,.15], gio: [.65,3.26,.29], toa: [0,.49,.28], lo: [-.08,4.7,.20], cau: [.11,2.0,.14],
  };
  return items.map((item) => {
    let make3d = (canhNgoai && outdoorParts[item.id]) || MAKE_LO_CAO[item.id];
    if (item.id === 'lo' && (voBlender || canhNgoai)) make3d = () => makeLoCao({ voBlender, outdoor: !!canhNgoai });
    if (stone && ['quang', 'than', 'cuo', 'cao'].includes(item.id)) make3d = () => MAKE_LO_CAO[item.id](stone);
    if (!make3d) return item;
    const result = { ...item, make3d };
    if (canhNgoai && item.id === 'base') result.pick = false;
    if (item.id === 'gang') result.tagAt = [-.42,.22,.08];
    if (item.id === 'xi') result.tagAt = [-.43,.47,.08];
    if (canhNgoai && item.id !== 'base') {
      const y = item.id === 'toa' ? TRACK.y : item.at[1]-PL;
      result.at = [item.at[0], y, item.id === 'toa' ? TRACK.z : item.at[2]];
      result.tagAt = nameAnchors[item.id] || result.tagAt;
    }
    return result;
  });
}

// Phông xa, sương cho sa bàn (chỉ bật khi đang ở bàn lò cao; bàn lò ống ở trong phòng lab)
export function phongLoCao(at) { const p = phongXa({ y0: -1.4, water: false }); p.position.x += at[0]; p.position.z += at[1]; return p; }
export const suongLoCao = () => new T.Fog('#f3f2f0', 18, 70);
