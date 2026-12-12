// HỌ DỤNG CỤ ĐỢT 07 (06/12/2026, FINAL_DANG_BAN 7b G3, G4, G5; 7b.1; 7b.2): khối 3D thật, không dán ảnh. Đơn vị bàn: 1 = 10 cm. Cỡ theo ảnh 2D cùng tên (assets/flat).
// G3 ngọn lửa: đèn khí (bunsen), vòng dây Pt, kính quang phổ, kính cobalt, muôi đốt, bình thu khí có nắp kính.
// G4 lắp bộ: sinh hàn thẳng (nước vào dưới ra trên), phễu chiết trên giá vòng (hai lớp lỏng, khoá PTFE), bình cất có mực (sideflask opts.vessel) có nhánh, đầu nhánh vuốt nhọn (opts.voiNhon).
// G5: chậu thuỷ tinh miệng rộng (trough). Chất liệu: thân đặc theo vai của kit/chat_lieu.js (toi, thep, dong), thuỷ tinh và chất lỏng theo kit/materials.js.
// Khế ước: ngọn lửa của món: userData.setLua(bật | k, hex, phụ) (đèn: phụ = màu lẫn G3.4; muôi, đầu nhánh: phụ = màu muội); userData.update(dt) cho lửa rung, nước chảy.
import * as THREE from 'three';
import { PAL, solidMat, liquidMat, glassShell, glassMat, contactShadow } from './materials.js';
import { longBinh } from './binh_rong.js';
import { vatLieu } from './chat_lieu.js';
import { makePost } from './labware_l1.js';

const V2 = (x, y) => new THREE.Vector2(x, y), V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const lathe = (pts, seg = 40) => new THREE.LatheGeometry(pts.map(([x, y]) => V2(x, y)), seg);
const cyl = (r1, r2, h, seg = 24) => new THREE.CylinderGeometry(r1, r2, h, seg);
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
const bong = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const PTFE = 0xf3f1ea, THEP_SANG = 0xb8bbb9;
let M7 = null; const VL = () => M7 || (M7 = vatLieu()); /* một bộ chất liệu chung cho họ 07 */

/* NGỌN LỬA: vỏ ngoài + lõi trong (lathe giọt nước), vẽ cộng sáng. set(k, hex, lan): k 0 tắt … 1 đủ cao; lan: lưỡi lửa lẫn màu khác (G3.4) */
function makeNgonLua({ h = 0.6, r = 0.07, loi = 0x9fd8ff } = {}) {
  const g = new THREE.Group(); g.visible = false;
  const mk = (c, a) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: a, depthWrite: false }); /* hoà màu thường (không cộng sáng): trước tường gạch trắng lửa xanh vẫn ra xanh như 2D (KD1) */
  const vo = new THREE.Mesh(lathe([[0, 0], [r, 0.04 * h], [r * 1.08, 0.32 * h], [r * 0.62, 0.72 * h], [0, h]], 24), mk(0x4da6ff, 0.6));
  const loiM = new THREE.Mesh(lathe([[0, 0.01], [r * 0.55, 0.05 * h], [r * 0.32, 0.3 * h], [0, 0.46 * h]], 20), mk(loi, 0.9));
  const lan = new THREE.Mesh(lathe([[0, 0.1 * h], [r * 0.5, 0.25 * h], [r * 0.45, 0.6 * h], [0, 0.95 * h]], 16), mk(0xffb020, 0.55)); lan.position.x = r * 0.35; lan.visible = false;
  [vo, loiM, lan].forEach((m) => { m.renderOrder = 62; m.userData.noFit = true; });
  g.add(vo, loiM, lan);
  let t = 0, k0 = 1;
  g.userData = { noFit: true, /* lửa không thuộc hộp món (khung máy quay, KD1), như 2D: hộp món là thân đèn */
    set(k, hex, lanHex) { k0 = clamp(+k || 0, 0, 1); g.visible = k0 > 0.01; if (hex != null) vo.material.color.set(hex); lan.visible = !!lanHex; if (lanHex) lan.material.color.set(lanHex); g.scale.set(0.6 + 0.4 * k0, k0, 0.6 + 0.4 * k0); },
    flicker(dt) { if (!g.visible) return; t += dt; const f = 1 + 0.06 * Math.sin(t * 23) + 0.04 * Math.sin(t * 37); g.scale.y = k0 * f; lan.rotation.y = t * 2.5; },
    vo, loi: loiM,
  };
  return g;
}
/* muội than / khói: vài cụm tối bay lên trên ngọn lửa */
function makeMuoi(h0) {
  const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: 0x2c2c33, transparent: true, opacity: 0.5, depthWrite: false }), ps = [];
  for (let i = 0; i < 7; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), m); p.userData.f = i / 7; p.renderOrder = 61; p.userData.noFit = true; g.add(p); ps.push(p); }
  g.visible = false; let t = 0;
  g.userData = { noFit: true, set(on, hex) { g.visible = !!on; if (hex) m.color.set(hex); }, tick(dt) { if (!g.visible) return; t += dt; ps.forEach((p) => { const q = (t * 0.6 + p.userData.f) % 1; p.position.set(Math.sin(q * 9 + p.userData.f * 6) * 0.05 * q, h0 + q * 0.6, Math.cos(q * 7) * 0.03 * q); p.scale.setScalar(0.6 + 1.6 * q); }); m.opacity = 0.45; } };
  return g;
}
/* khoá PTFE (như kit/ho_dung_cu_06 makeKhoa): setOpen(k) 0 khoá … 1 mở */
function makeKhoa(y) {
  const g = new THREE.Group(), gl = glassMat(0xd3e3e8, 0.34);
  const barrel = at(new THREE.Mesh(cyl(0.034, 0.034, 0.2, 20), gl), 0, y, 0); barrel.rotation.z = Math.PI / 2; barrel.renderOrder = 4;
  const key = new THREE.Group(); at(key, 0.1, y, 0);
  const stem = new THREE.Mesh(cyl(0.022, 0.022, 0.06, 14), solidMat(PTFE, 0.5)); stem.rotation.z = Math.PI / 2; stem.position.x = 0.02;
  const wing = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.16, 0.05), solidMat(PTFE, 0.5)); wing.position.x = 0.06;
  key.add(stem, wing); [stem, wing].forEach(bong); g.add(barrel, key);
  g.userData.setOpen = (k) => { key.rotation.x = (1 - clamp(k, 0, 1)) * Math.PI / 2; g.userData.open = k; }; g.userData.setOpen(0);
  return g;
}
/* dòng chảy dưới đầu vòi: setStream(dài, màu) / setStream(0) */
function makeDong(g, p) {
  const st = new THREE.Mesh(cyl(0.009, 0.007, 1, 8), liquidMat(PAL.water, 0.8)); st.visible = false; st.renderOrder = 5; g.add(st);
  return (len, hex) => { st.visible = len > 0.01; if (!st.visible) return; st.scale.set(1, len, 1); st.position.set(p.x, p.y - len / 2, p.z); if (hex != null) st.material.color.set(hex); };
}

// ---------- ĐÈN KHÍ (G3.1, ảnh bunsen 16 cm): đế gang xám đậm, ống thép sáng, vòng chỉnh gió, vòi khí đồng thau. setLua(bật, màu, màu lẫn) ----------
export function makeBurner({ lua = 'xanh' } = {}) {
  const g = new THREE.Group(), M = VL(), thep = solidMat(0x77736e, 0.4, { metalness: 0.4 }); /* ống thép xám vừa như ảnh bunsen (thân ảnh ≈ #8c8780 dưới đèn bàn, KD1) */
  const de = new THREE.Mesh(lathe([[0, 0], [0.4, 0], [0.41, 0.03], [0.36, 0.08], [0.16, 0.14], [0.1, 0.24], [0, 0.24]], 48), M.toi);
  const ong = at(new THREE.Mesh(cyl(0.06, 0.06, 1.3, 28), thep), 0, 0.24 + 0.65, 0);
  const vong = at(new THREE.Mesh(cyl(0.085, 0.085, 0.17, 28), solidMat(0x6f716f, 0.4, { metalness: 0.5 })), 0, 0.62, 0);
  const lo = at(new THREE.Mesh(cyl(0.03, 0.03, 0.02, 12), solidMat(0x202224, 0.6)), 0, 0.63, 0.085); lo.rotation.x = Math.PI / 2;
  const voi = at(new THREE.Mesh(cyl(0.028, 0.034, 0.26, 14), M.dong), 0.2, 0.33, 0); voi.rotation.z = Math.PI / 2;
  [de, ong, vong, voi].forEach(bong);
  const lua0 = at(makeNgonLua({ h: 0.6, r: 0.065 }), 0, 1.54, 0);
  g.add(contactShadow(0.45, 0.45), de, ong, vong, lo, voi, lua0);
  g.userData = { top: 1.6, luaY: 1.54, luaH: 0.6, lua: lua0, lit: false,
    setLua(on, hex, lan) { g.userData.lit = !!on; lua0.userData.set(on ? 1 : 0, hex || (lua === 'xanh' ? 0x4da6ff : lua), lan); },
    update(dt) { lua0.userData.flicker(dt); } };
  return g;
}

// ---------- VÒNG DÂY Pt / DÂY Cu XOẮN (G3.1, ảnh flame_loop 18 cm; BM_04 mục 21 opts.chat = 'Cu'): nằm ngang theo x, đầu dây ở −x, cán thuỷ tinh ở +x ----------
export function makeLoop({ chat = 'Pt' } = {}) {
  const g = new THREE.Group(), y = 0.032, laCu = chat === 'Cu';
  const can = at(new THREE.Mesh(cyl(0.024, 0.024, 0.8, 16), glassMat(0xdde7ec, 0.5)), 0.5, y, 0); can.rotation.z = Math.PI / 2; can.renderOrder = 4;
  if (laCu) {
    const cuGoc = 0xc8643b, dayMat = solidMat(cuGoc, 0.3, { metalness: 0.78 }), dauMat = solidMat(cuGoc, 0.3, { metalness: 0.78 });
    const day = at(new THREE.Mesh(cyl(0.0075, 0.0075, 0.68, 10), dayMat), -0.22, y, 0); day.rotation.z = Math.PI / 2;
    const pts = []; for (let i = 0; i <= 90; i++) { const t = i / 90, a = t * Math.PI * 2 * 5; pts.push(V3(-0.56 - 0.33 * t, y + 0.028 * Math.sin(a), 0.028 * Math.cos(a))); }
    const xoan = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 110, 0.008, 8, false), dauMat);
    [can, day, xoan].forEach(bong); g.add(can, day, xoan);
    const tmpC = new THREE.Color();
    g.userData = { top: 0.2, tip: V3(-0.78, y, 0), dai: 1.8, chat: 'Cu', setMau(hex) {
      tmpC.set(hex != null ? hex : cuGoc); dauMat.color.copy(tmpC);
      const toi = tmpC.r + tmpC.g + tmpC.b < 0.55; dauMat.roughness = toi ? 0.82 : 0.28; dauMat.metalness = toi ? 0.16 : 0.82;
    } };
    return g;
  }
  const day = at(new THREE.Mesh(cyl(0.006, 0.006, 0.95, 8), solidMat(0xcfd2d4, 0.3, { metalness: 0.8 })), -0.37, y, 0); day.rotation.z = Math.PI / 2;
  const vong = at(new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.006, 8, 20), day.material), -0.87, y, 0);
  const mau = at(new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), solidMat(0xffffff, 0.6)), -0.87, y, 0); mau.visible = false;
  [can, day, vong].forEach(bong);
  g.add(can, day, vong, mau);
  g.userData = { top: 0.2, tip: V3(-0.87, y, 0), dai: 1.8, setMau(hex) { mau.visible = hex != null; if (hex != null) mau.material.color.set(hex); } };
  return g;
}

// ---------- KÍNH QUANG PHỔ cầm tay (ảnh spectroscope 13 cm): ống đen, hai đầu đồng thau; nằm ngang theo x, khe ở −x, thị kính ở +x ----------
export function makeSpectroscope() {
  const g = new THREE.Group(), M = VL(), y = 0.1;
  const ong = at(new THREE.Mesh(cyl(0.085, 0.085, 1.06, 32), solidMat(0x1b1c20, 0.68)), 0, y, 0); /* ống sơn đen mờ như ảnh (thân ảnh ≈ #202122..#282729 khi không dính chip, khớp KD1 cả 1440 & 850) */ ong.rotation.z = Math.PI / 2;
  const a = at(new THREE.Mesh(cyl(0.098, 0.098, 0.12, 32), M.dong), -0.6, y, 0); a.rotation.z = Math.PI / 2;
  const b = at(new THREE.Mesh(cyl(0.1, 0.1, 0.13, 32), M.dong), 0.6, y, 0); b.rotation.z = Math.PI / 2;
  const kinh = at(new THREE.Mesh(new THREE.CircleGeometry(0.07, 24), solidMat(0x2b3a48, 0.1, { metalness: 0.3 })), 0.667, y, 0); kinh.rotation.y = Math.PI / 2;
  [ong, a, b].forEach(bong); g.add(contactShadow(0.5, 0.3), ong, a, b, kinh);
  g.userData = { top: 0.3, dai: 1.3 };
  return g;
}

// ---------- KÍNH COBALT (BM_04 mục 17, ảnh cobalt_glass LAB-028): tấm kính lọc mỏng xanh cobalt trong mờ có khung viền kim loại mảnh + cán cầm trên đế nhỏ ----------
export function makeCobalt() {
  const g = new THREE.Group(), wK = 0.48, hK = 0.44, cy = 0.39, tF = 0.02, khungM = solidMat(0x2d323a, 0.42, { metalness: 0.55 });
  const kinhM = new THREE.MeshPhysicalMaterial({ color: 0x1022ad, roughness: 0.12, metalness: 0, transparent: true, opacity: 0.78, clearcoat: 0.85, clearcoatRoughness: 0.12, depthWrite: false });
  const tam = at(new THREE.Mesh(new THREE.BoxGeometry(wK - tF, hK - tF, 0.01), kinhM), 0, cy, 0); tam.renderOrder = 5;
  const nT = at(new THREE.Mesh(new THREE.BoxGeometry(wK + tF, tF, 0.022), khungM), 0, cy + hK / 2, 0);
  const nD = at(new THREE.Mesh(new THREE.BoxGeometry(wK + tF, tF, 0.022), khungM), 0, cy - hK / 2, 0);
  const nL = at(new THREE.Mesh(new THREE.BoxGeometry(tF, hK, 0.022), khungM), -wK / 2, cy, 0);
  const nR = at(new THREE.Mesh(new THREE.BoxGeometry(tF, hK, 0.022), khungM), wK / 2, cy, 0);
  const can = at(new THREE.Mesh(cyl(0.018, 0.02, cy - hK / 2 - 0.02, 14), khungM), 0, 0.022 + (cy - hK / 2 - 0.02) / 2, 0);
  const de = at(new THREE.Mesh(cyl(0.13, 0.145, 0.024, 24), solidMat(0x23272e, 0.58)), 0, 0.012, 0);
  [nT, nD, nL, nR, can, de].forEach(bong);
  g.add(contactShadow(0.22, 0.22), de, can, nT, nD, nL, nR, tam);
  g.userData = { top: cy + hK / 2 + 0.02, tam };
  return g;
}

// ---------- MUÔI ĐỐT (ảnh deflag_spoon ≈ 30 cm): lúc nghỉ nằm ngang trên bàn (chén ở −x, đĩa chắn đồng + móc ở +x, như vòng dây Pt); cầm làm việc thì dựng đứng (a = aUp). ----------
export function makeDeflag() {
  const g = new THREE.Group(), inner = new THREE.Group(), M = VL(), thep = solidMat(THEP_SANG, 0.3, { metalness: 0.7 });
  const can = at(new THREE.Mesh(cyl(0.012, 0.012, 2.8, 10), thep), 0, 0.08 + 1.4, 0);
  const moc = at(new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.01, 8, 18), thep), 0, 2.93, 0);
  const dia = at(new THREE.Mesh(cyl(0.22, 0.22, 0.015, 36), M.dong), 0, 2.35, 0);
  const chen = new THREE.Mesh(lathe([[0, 0], [0.04, 0.005], [0.065, 0.04], [0.07, 0.07], [0.064, 0.07], [0.058, 0.044], [0.035, 0.014], [0, 0.012]], 24), thep);
  const chat = at(new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.05, 16), solidMat(0xebd234, 0.85)), 0, 0.085, 0); chat.visible = false;
  const lua0 = at(makeNgonLua({ h: 0.28, r: 0.05, loi: 0xc9e6ff }), 0, 0.1, 0);
  [can, moc, dia, chen].forEach(bong); inner.add(can, moc, dia, chen, chat, lua0);
  const aRest = -Math.PI / 2 + 0.072; inner.rotation.z = aRest; inner.position.set(-1.48, 0.055, 0); /* cả chén lẫn mép đĩa đồng đều chạm mặt bàn lúc nghỉ */
  g.add(contactShadow(0.6, 0.25), inner);
  const tip = V3(0, 0.06, 0).applyAxisAngle(V3(0, 0, 1), aRest).add(inner.position);
  g.userData = { top: 0.45, cupY: 0.06, discY: 2.35, tip, aUp: -aRest, dai: 3.0, lua: lua0, lit: false,
    setChat(k, hex) { chat.visible = k > 0.01; chat.scale.set(Math.max(0.3, Math.cbrt(k)), Math.max(0.2, k), Math.max(0.3, Math.cbrt(k))); if (hex != null) chat.material.color.set(hex); },
    setLua(k, hex) { g.userData.lit = k > 0.01; lua0.userData.set(k, hex); },
    setDia(y) { dia.position.y = y == null ? 2.35 : clamp(y, 0.2, 2.75); }, /* đĩa chắn trượt trên cán tới miệng bình (lower); null: về chỗ cũ */
    update(dt) { lua0.userData.flicker(dt); } };
  return g;
}

// ---------- BÌNH THU KHÍ có nắp kính (ảnh gas_receiver): trụ thuỷ tinh Ø 8 cm, cao theo cap (500 mL ≈ 10,5 cm), nắp kính phẳng. setLid(k) 0 đậy … 1 mở; setKhi(k, màu); setVolume(mL) ----------
export function makeGasJar({ cap = 500 } = {}) {
  const g = new THREE.Group(), rI = 0.39, h = Math.max(0.6, cap / (Math.PI * 3.9 * 3.9) / 10) + 0.04;
  const than = glassShell(lathe([[0, 0], [rI + 0.015, 0], [rI + 0.018, 0.02], [rI + 0.018, h], [rI + 0.03, h + 0.012]], 48), lathe([[0, 0.03], [rI - 0.01, 0.03], [rI, 0.05], [rI, h + 0.012]], 48));
  const nap = at(new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.025, 0.98), glassMat(0xcfe0e6, 0.4)), 0, h + 0.025, 0); nap.renderOrder = 4;
  const khi = at(new THREE.Mesh(cyl(rI - 0.012, rI - 0.012, 1, 32), new THREE.MeshBasicMaterial({ color: 0xdfe6ea, transparent: true, opacity: 0, depthWrite: false })), 0, 0, 0); khi.visible = false; khi.renderOrder = 60;
  g.add(contactShadow(0.45, 0.3), than, nap, khi);
  const U = g.userData = { top: h + 0.04, mouthY: h, dungTich: cap, nap, khiK: 0, khiHex: 0xdfe6ea, vol: cap,
    setLid(k) { nap.position.x = clamp(k, 0, 1) * 0.75; nap.position.y = h + 0.025 + Math.sin(Math.PI * clamp(k, 0, 1)) * 0.04; },
    setKhi(k, hex) { U.khiK = clamp(+k || 0, 0, 1); if (hex != null) khi.material.color.set(hex); ve(); },
    setVolume(mL) { U.vol = clamp(mL, 0, cap); if (U.khiK < 0.01) U.khiK = 0.35; ve(); } };
  const ve = () => { const f = U.vol / cap, hh = Math.max(0.01, (h - 0.04) * f); khi.visible = U.khiK > 0.01 && f > 0.01; khi.scale.y = hh; khi.position.y = h - hh / 2; khi.material.opacity = 0.08 + 0.55 * U.khiK; };
  return g;
}

// ---------- SINH HÀN THẲNG (ảnh condenser 22 cm): trục theo x, gốc món ở TÂM trục. Đầu cao (hơi vào) −x, đầu thấp (dịch ra) +x; vòi nước VÀO ở dưới gần đầu thấp, RA ở trên gần đầu cao.
// setNuoc(bật): áo nước xanh nhạt + dòng chảy; setNgung(k, màu): giọt dịch ngưng rơi ở đầu thấp ----------
export function makeCondenser({ L = 2.2 } = {}) {
  const g = new THREE.Group(), body = new THREE.Group(); body.rotation.z = -Math.PI / 2; /* lathe dựng theo y; quay −90° để +y → +x */
  const hJ = L * 0.36, rJ = 0.15;
  const ao = glassShell(lathe([[0.05, -hJ - 0.08], [rJ, -hJ], [rJ, hJ], [0.05, hJ + 0.08]], 36), lathe([[0.045, -hJ - 0.075], [rJ - 0.012, -hJ + 0.005], [rJ - 0.012, hJ - 0.005], [0.045, hJ + 0.075]], 36));
  const ong = glassShell(new THREE.CylinderGeometry(0.042, 0.042, L, 20, 1, true), new THREE.CylinderGeometry(0.03, 0.03, L, 20, 1, true));
  const nuoc = new THREE.Mesh(cyl(rJ - 0.016, rJ - 0.016, hJ * 2 - 0.02, 28), liquidMat(0x9fd0f0, 0.32)); nuoc.visible = false; nuoc.renderOrder = 3;
  body.add(nuoc, ao, ong);
  const voi = (x, len, len2) => { const m = at(new THREE.Mesh(cyl(0.024, 0.024, len, 12), glassMat(0xd3e3e8, 0.4)), x, len2, 0); m.renderOrder = 4; return m; };
  const vVao = voi(hJ - 0.12, 0.2, -rJ - 0.08), vRa = voi(-hJ + 0.12, 0.2, rJ + 0.08);
  const hat = [], hm = liquidMat(0x5fb0e8, 0.8); for (let i = 0; i < 10; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), hm); p.userData.f = i / 10; p.visible = false; p.renderOrder = 5; g.add(p); hat.push(p); }
  const giot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), liquidMat(PAL.water, 0.9)); giot.visible = false; giot.renderOrder = 6; giot.scale.y = 1.3; g.add(giot);
  /* BM_04 (mục 19): đôi gối đỡ thấp tại chỗ nghỉ khi sinh hàn chưa lắp (gia.visible bật từ ho_07_3d khi !B.lap07[id]) */
  const gia = new THREE.Group(), goiM = solidMat(0x343941, 0.65);
  [-hJ + 0.2, hJ - 0.2].forEach((xg) => { const p = at(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.04, 0.26), goiM), xg, 0.02, 0); bong(p); gia.add(p); });
  gia.visible = false;
  g.add(gia, body, vVao, vRa);
  let t = 0, ng = 0;
  const U = g.userData = { top: 0.4, L, gia, dauCao: V3(-L / 2, 0, 0), dauThap: V3(L / 2, 0, 0), giua: V3(0, 0, 0), nuoc: false,
    setNuoc(on) { U.nuoc = !!on; nuoc.visible = U.nuoc; hat.forEach((p) => { p.visible = U.nuoc; }); },
    setNgung(k, hex) { ng = clamp(+k || 0, 0, 1); if (hex != null) giot.material.color.set(hex); giot.visible = ng > 0.01; },
    update(dt) { t += dt; if (U.nuoc) hat.forEach((p) => { const q = (t * 0.35 + p.userData.f) % 1, a = p.userData.f * 17; p.position.set(hJ - q * hJ * 2, Math.sin(a) * (rJ - 0.04), Math.cos(a) * (rJ - 0.04)); });
      if (giot.visible) { const q = (t * (0.8 + ng)) % 1; giot.position.set(L / 2 + 0.01, -0.03 - q * q * 0.35, 0); } } };
  return g;
}

// ---------- PHỄU CHIẾT trên giá vòng (ảnh sep_funnel 24 cm): bầu quả lê, nút trên, khoá PTFE, cuống. Gốc món ở mặt bàn (chân giá); đầu cuống cao 1,05 trên bàn để cốc hứng lọt dưới.
// Bình phản ứng của bộ máy (longBinh): fill, tint, layer (hai lớp). setOpen(k), setNut(bật), setStream(dài, màu) ----------
export function makeSepFunnel({ cap = 125 } = {}) {
  const g = new THREE.Group(), M = VL(), yT = 1.05, yK = 1.3, y0 = 1.42, y1 = 3.0, yN = 3.22;
  const rB = (y) => { const t = clamp((y - y0) / (y1 - y0), 0, 1); return t < 0.62 ? 0.02 + 0.29 * (t / 0.62) : Math.max(0.06, 0.31 * Math.sqrt(Math.max(0, 1 - ((t - 0.62) / 0.38) ** 2))); };
  const rOut = (y) => (y < y0 ? 0.02 : y > y1 ? 0.075 : rB(y) + 0.012), rIn = (y) => (y > y1 ? 0.06 : Math.max(0.004, rB(y)));
  const pts = (f, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const y = a + ((b - a) * i) / n; return [f(y), y]; });
  const bau = glassShell(lathe([[0.012, yT], [0.016, yK - 0.05], [0.02, y0 - 0.02], ...pts(rOut, y0, y1, 24), [0.075, yN], [0.09, yN + 0.015]], 40), lathe([[0.004, yT + 0.01], [0.008, yK], [0.012, y0 + 0.005], ...pts((y) => rIn(y), y0 + 0.01, y1, 24), [0.06, yN + 0.015]], 40));
  const khoa = makeKhoa(yK);
  const nut = at(new THREE.Mesh(cyl(0.07, 0.06, 0.12, 20), solidMat(PTFE, 0.45)), 0, yN + 0.06, 0); bong(nut);
  const lq = new THREE.Mesh(new THREE.BufferGeometry(), liquidMat(PAL.water, 0.55)); lq.visible = false; lq.renderOrder = 3.2; /* BM_01 (mục 12): cùng bậc hiển thị với lớp trên topM (3,5) để sau khi xả lớp dưới không bị vỏ bầu quả lê phủ trắng */
  /* giá vòng: đế, trụ sau lệch trái, tay ngang, vòng ôm vai phễu */
  const de = at(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.45), M.toi), -0.62, 0.02, -0.35); /* đế lệch trái-sau: cốc hứng đưa tới dưới cuống không đè lên đế */
  const tru = at(makePost({ h: 3.3 }), -0.62, 0.04, -0.35);
  const tay = at(new THREE.Mesh(cyl(0.016, 0.016, 0.712, 10), M.thep), -0.31, 2.2, -0.175); tay.rotation.order = 'YXZ'; tay.rotation.y = Math.atan2(0.62, 0.35); tay.rotation.x = Math.PI / 2;
  const vong = at(new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.014, 8, 32), M.thep), 0, 2.2, 0); vong.rotation.x = Math.PI / 2;
  [de, tay, vong].forEach(bong);
  const gia = new THREE.Group(); gia.add(de, tru, tay, vong); /* giá vòng là một nhóm: lúc nhấc phễu ra lắc / xả áp, bộ máy giữ giá đứng yên ở chỗ nghỉ (ho_07_3d giuGia) */
  g.add(contactShadow(0.5, 0.3), gia, lq, bau, khoa, nut);
  const U = longBinh(g, { rAt: rIn, y0: y0 + 0.01, h: yN, lmax: 2.92 / yN, liquid: lq });
  const st = makeDong(g, V3(0, yT, 0));
  const xa = at(new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), new THREE.MeshBasicMaterial({ color: 0xf2f4f6, transparent: true, opacity: 0.55, depthWrite: false })), 0, yT - 0.06, 0); xa.visible = false; xa.renderOrder = 61; xa.userData.noFit = true; g.add(xa);
  Object.assign(U, { top: yN + 0.12, tip: V3(0, yT, 0), giua07: (y0 + yN) / 2, gia, khoa, cap: nut, dungTich: cap, setOpen: (k) => khoa.userData.setOpen(k), setNut: (on) => { nut.visible = !!on; }, setStream: st, setXa: (on) => { xa.visible = !!on; } }); /* BM_04 (mục 15): cap chỉ dùng cho đối tượng 3D nắp/nút, dungTich là số mL; setXa: bụi khí thoát ở đầu cuống lúc xả áp */
  return g;
}

// ---------- CHẬU THUỶ TINH miệng rộng (ảnh trough 22 × 9 cm): bình phản ứng (longBinh), fill = phần thể tích của cap ----------
export function makeTrough({ cap = 500 } = {}) {
  const g = new THREE.Group(), R = 1.1, h = 0.9;
  const than = glassShell(lathe([[0, 0], [R - 0.03, 0], [R, 0.025], [R, h], [R + 0.015, h + 0.008]], 64), lathe([[0, 0.03], [R - 0.04, 0.03], [R - 0.016, 0.055], [R - 0.016, h + 0.008]], 64));
  const lq = new THREE.Mesh(new THREE.BufferGeometry(), liquidMat(PAL.water, 0.55)); lq.visible = false; lq.renderOrder = 1;
  g.add(contactShadow(1.15, 0.35), lq, than);
  const U = longBinh(g, { rAt: (y) => (y < 0.055 ? R - 0.04 : R - 0.02), y0: 0.035, h, lmax: 0.8, liquid: lq });
  U.top = h; U.dungTich = cap;
  return g;
}

// ---------- BÌNH CẤT có mực (sideflask opts.vessel, ảnh distill_flask 24 cm): bình cầu đáy tròn, cổ dài, nhánh chếch xuống bên phải; opts.voiNhon: đầu nhánh vuốt nhọn.
// Bình phản ứng (longBinh). port: đầu nhánh (toạ độ món). setLua(k, màu, muội): lửa ở đầu nhánh (khí đốt ở đầu ống dẫn, 11-32) ----------
export function makeBinhCat({ voiNhon = false } = {}) {
  const g = new THREE.Group(), R = 0.42, cy = 0.43, rN = 0.11, yN = 2.35, T = 0.016;
  const yC = cy + Math.sqrt(R * R - rN * rN);
  const cau = (r, n, a0 = 0) => Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI / 2 + a0 + ((Math.PI / 2 + Math.acos(rN / r) - a0) * i) / n; return [Math.max(0.001, r * Math.cos(a)), cy + r * Math.sin(a)]; });
  const ngoai = [...cau(R, 28), [rN, yC + 0.05], [rN, yN], [rN + 0.018, yN + 0.015]], trong = [...cau(R - T, 28), [rN - T, yC + 0.05], [rN - T, yN + 0.015]];
  const than = glassShell(lathe(ngoai, 44), lathe(trong, 44));
  const a = V3(0.08, 1.78, 0), b = V3(0.97, 1.6, 0), dir = b.clone().sub(a).normalize(), len = a.distanceTo(b);
  const nhanh = new THREE.Mesh(cyl(0.036, 0.036, len, 14, 1), glassMat(0xc4d8e0, 0.52)); nhanh.position.copy(a).add(b).multiplyScalar(0.5); nhanh.quaternion.setFromUnitVectors(V3(0, 1, 0), dir); nhanh.renderOrder = 4;
  g.add(contactShadow(0.45, 0.35), than, nhanh);
  let port = b.clone();
  if (voiNhon) { const c = b.clone().addScaledVector(dir, 0.2), m = new THREE.Mesh(cyl(0.011, 0.036, 0.2, 12), glassMat(0xb8cfd8, 0.6)); m.position.copy(b).add(c).multiplyScalar(0.5); m.quaternion.copy(nhanh.quaternion); m.renderOrder = 4; g.add(m); port = c; }
  const lq = new THREE.Mesh(new THREE.BufferGeometry(), liquidMat(PAL.water, 0.55)); lq.visible = false; lq.renderOrder = 1; g.add(lq);
  const rIn = (y) => (y < yC ? Math.max(0.004, Math.sqrt(Math.max(0, (R - T) ** 2 - (y - cy) ** 2))) : rN - T);
  const U = longBinh(g, { rAt: rIn, y0: cy - R + T + 0.004, h: yN, lmax: 0.78 / yN, liquid: lq });
  const lua0 = at(makeNgonLua({ h: 0.34, r: 0.045, loi: 0xfff3c4 }), port.x, port.y, port.z), muoi = makeMuoi(0.3); muoi.position.copy(port); g.add(lua0, muoi);
  Object.assign(U, { top: yN, port, lua: lua0, setLua(k, hex, muoiHex) { lua0.userData.set(k, hex); muoi.userData.set(k > 0.01 && !!muoiHex, muoiHex); }, update(dt) { lua0.userData.flicker(dt); muoi.userData.tick(dt); } });
  return g;
}
