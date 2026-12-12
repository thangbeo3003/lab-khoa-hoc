// HỌ DỤNG CỤ ĐỢT 06 (06/12/2026, FINAL_DANG_BAN mục 7b, 7b.1, 7b.2): khối 3D thật, không dán ảnh. Đơn vị bàn: 1 = 10 cm. Cỡ theo đồ thật và theo ảnh 2D cùng tên.
// G1 chuẩn độ: buret (bình phản ứng miệng hẹp: fill = phần thể tích của cap, số đọc = cap − thể tích), pipette bầu + quả bóp, giá kẹp buret.
// G2 mạch điện hoá: nguồn một chiều, vôn kế mặt số, điện cực (thanh than, lá Cu, Zn, Fe), dây kẹp cá sấu, cầu muối chữ U, LED, bình điện phân có vách ngăn.
// G5: cột trao đổi ion, quả chanh.
// Khế ước: thiết bị điện có userData.cuc = { '+': V3, '-': V3 } (toạ độ trong món: đầu cắm dây); điện cực có userData.dau (đầu kẹp dây).
// setDoc(số, đơn vị) cho nguồn, vôn kế (B.doc của bộ máy). setOn(bật) cho nguồn, LED. setOpen(k) khoá buret, cột.
import * as THREE from 'three';
import { PAL, FONT, solidMat, liquidMat, glassShell, glassMat, steelMat, contactShadow } from './materials.js';
import { longBinh, makeCocPhanUng } from './binh_rong.js';
import { makePost } from './labware_l1.js';

const V2 = (x, y) => new THREE.Vector2(x, y), V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const lathe = (pts, seg = 40) => new THREE.LatheGeometry(pts.map(([x, y]) => V2(x, y)), seg);
const cyl = (r1, r2, h, seg = 24) => new THREE.CylinderGeometry(r1, r2, h, seg);
const box = (a, b, c, m) => new THREE.Mesh(new THREE.BoxGeometry(a, b, c), m);
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
const bong = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const PTFE = 0xf3f1ea, CAO_SU = 0xb3282d;

/* Mặt số in trên canvas (vạch, chữ số): chỉ là lớp in trên khối, không phải ảnh chụp */
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData = { c, draw: (...a) => { const x = c.getContext('2d'); x.clearRect(0, 0, w, h); draw(x, w, h, ...a); t.needsUpdate = true; } }; t.userData.draw(); return t; }

/* Khoá thuỷ tinh có chìa PTFE trắng: ống đứng nối, thùng ngang theo trục x, tay vặn ở đầu +x. setOpen(k): 0 khoá (tay ngang), 1 mở (tay dọc theo ống) */
function makeKhoa({ y, r = 0.03 }) {
  const g = new THREE.Group(), gl = glassMat(0xd3e3e8, 0.34);
  const barrel = at(new THREE.Mesh(cyl(0.034, 0.034, 0.2, 20), gl), 0, y, 0); barrel.rotation.z = Math.PI / 2; barrel.renderOrder = 4;
  const key = new THREE.Group(); at(key, 0.1, y, 0);
  const stem = new THREE.Mesh(cyl(0.022, 0.022, 0.06, 14), solidMat(PTFE, 0.5)); stem.rotation.z = Math.PI / 2; stem.position.x = 0.02;
  const wing = box(0.035, 0.16, 0.05, solidMat(PTFE, 0.5)); wing.position.x = 0.06;
  key.add(stem, wing); [stem, wing].forEach(bong);
  g.add(barrel, key);
  g.userData.setOpen = (k) => { key.rotation.x = (1 - clamp(k, 0, 1)) * Math.PI / 2; g.userData.open = k; };
  g.userData.setOpen(0);
  return g;
}

/* Dòng chảy và giọt dưới đầu vòi (buret, cột): setStream(dài, màu, độ to) hoặc setStream(0) tắt; setDrop(y, màu) giọt rơi ở độ sâu y dưới đầu vòi (null: ẩn) */
function makeDongChay(g) {
  const st = new THREE.Mesh(cyl(0.008, 0.006, 1, 8), liquidMat(PAL.water, 0.8)); st.visible = false; st.renderOrder = 5;
  const dr = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), liquidMat(PAL.water, 0.9)); dr.visible = false; dr.renderOrder = 5; dr.scale.y = 1.25;
  g.add(st, dr);
  g.userData.setStream = (len, hex, w = 1) => { st.visible = len > 0.01; if (!st.visible) return; st.scale.set(w, len, w); st.position.y = -len / 2; if (hex != null) st.material.color.set(hex); };
  g.userData.setDrop = (y, hex) => { dr.visible = y != null; if (!dr.visible) return; dr.position.y = -y; if (hex != null) dr.material.color.set(hex); };
}

/* Vạch chia in lên ống (buret): vạch mỗi `vach` mL, vạch dài + số mỗi 1 mL, vạch vừa mỗi 0,5 mL. Lớp in nửa trước thân ống (nhìn từ trước) */
function vachChia({ r, yZ, yC, cap, vach }) {
  const PAD = 0.06, H = yZ - yC + 2 * PAD, PX = 4096, W = 512, k = PX / H;
  const tex = canvasTex(W, PX, (c) => {
    c.strokeStyle = '#15171a'; c.fillStyle = '#15171a'; c.textBaseline = 'middle'; c.font = `600 ${Math.round(k * 0.05)}px ${FONT}`;
    const n = Math.round(cap / vach);
    for (let i = 0; i <= n; i++) {
      const v = i * vach, y = (PAD + (v / cap) * (yZ - yC)) * k, ml1 = Math.abs(v - Math.round(v)) < 1e-6, ml5 = Math.abs(v * 2 - Math.round(v * 2)) < 1e-6;
      c.lineWidth = ml1 ? 7 : 4; c.beginPath(); c.moveTo(W * 0.5 - (ml1 ? 150 : ml5 ? 110 : 70), y); c.lineTo(W * 0.5 + (ml1 ? 150 : ml5 ? 110 : 70), y); c.stroke();
      if (ml1) c.fillText(String(Math.round(v)), W * 0.5 + 170, y);
    }
  });
  const m = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.FrontSide });
  const decal = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.003, r + 0.003, H, 40, 1, true, -Math.PI * 0.32, Math.PI * 0.64), m);
  decal.position.y = (yZ + yC) / 2; decal.renderOrder = 5;
  return decal;
}

// ---------- BURET (G1.1): ống chia vạch dài 45 cm, khoá PTFE, đầu vòi. Vạch 0 ở trên (yZ), vạch cap ở dưới (yC). ----------
// Bình phản ứng của bộ máy (vessel: true): fill = phần thể tích cap, mực theo fill (hOfFill tuyến tính vì lòng ống trụ). Số đọc = cap·(1 − fill).
export function makeBuret({ cap = 25, vach = 0.1 } = {}) {
  const g = new THREE.Group(), L = 4.5, rO = 0.064, rI = 0.052, yB = 0.78, yZ = 4.12, yC = 1.12;
  const glass = glassShell(lathe([[0.012, 0], [0.028, 0.32], [0.03, 0.62], [rO, yB], [rO, L - 0.06], [rO + 0.012, L]], 40), lathe([[0.006, 0.01], [0.02, 0.32], [0.022, 0.62], [rI, yB + 0.02], [rI, L - 0.05], [rO + 0.004, L]], 40));
  const khoa = makeKhoa({ y: 0.45 });
  const lq = new THREE.Mesh(new THREE.BufferGeometry(), liquidMat(PAL.water, 0.55)); lq.visible = false; lq.renderOrder = 1; g.add(lq);
  const dead = new THREE.Mesh(lathe([[0, 0.02], [0.004, 0.02], [0.018, 0.32], [0.02, 0.62], [rI - 0.003, yB + 0.03], [rI - 0.003, yC], [0, yC]], 24), lq.material); dead.visible = false; dead.renderOrder = 1;
  const menis = new THREE.Mesh(new THREE.TorusGeometry(rI - 0.006, 0.006, 6, 32), liquidMat(0x6d7a84, 0.75)); menis.rotation.x = Math.PI / 2; menis.visible = false; menis.renderOrder = 3;
  g.add(dead, menis, glass, khoa, vachChia({ r: rO, yZ, yC, cap, vach }));
  const U = longBinh(g, { rAt: () => rI - 0.003, y0: yC, h: L, lmax: yZ / L, liquid: lq });
  const f2h = U.fillToHeight; U.fillToHeight = (l) => { f2h(l); dead.visible = lq.visible; menis.visible = lq.visible; menis.position.y = l - 0.004; };
  /* tấm đọc vạch (G1.2): thẻ trắng, nửa dưới đen, đặt sát sau ống, mép đen ngay dưới mặt khum: đáy mặt khum nổi rõ (mep 'tren': thẻ trắng trơn) */
  const theTex = canvasTex(64, 128, (c, w, h, tren = false) => { c.fillStyle = '#f7f7f4'; c.fillRect(0, 0, w, h); if (!tren) { c.fillStyle = '#16181b'; c.fillRect(0, h * 0.55, w, h * 0.45); } });
  const the = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.4), new THREE.MeshBasicMaterial({ map: theTex })); the.position.z = -0.09; the.visible = false; the.renderOrder = 0; g.add(the);
  U.setThe = (on, mep = 'day') => { the.visible = !!on && lq.visible; if (!the.visible) return; theTex.userData.draw(mep === 'tren'); the.position.y = U.level != null ? menis.position.y - 0.4 * 0.05 : yZ; };
  makeDongChay(g);
  Object.assign(U, { buret: true, top: L, dungTich: cap, vach, yZ, yC, setOpen: khoa.userData.setOpen, docY: (r) => yZ - (clamp(r, 0, cap) / cap) * (yZ - yC) });
  return g;
}

// ---------- GIÁ KẸP BURET: trụ đứng sau buret, tay kẹp ngang ra ôm thân buret ở độ cao y. ----------
export function makeBuretClamp({ y = 3.0, x = 0.42, z = -0.5, rKep = 0.075 } = {}) { /* trụ lệch sang phải sau bình (nhìn từ trước thấy trụ, không khuất sau buret), tay kẹp chéo tới buret */
  const g = new THREE.Group(), dark = solidMat(PAL.metalDark, 0.55), L = Math.hypot(x, z);
  const post = at(makePost({ h: y + 0.7 }), x, 0, z);
  const arm = at(new THREE.Mesh(cyl(0.022, 0.022, L, 12), steelMat()), x / 2, y, z / 2); arm.rotation.order = 'YXZ'; arm.rotation.y = Math.atan2(x, z); arm.rotation.x = Math.PI / 2;
  const boss = at(box(0.16, 0.16, 0.16, dark), x, y, z);
  const jaw = at(new THREE.Mesh(new THREE.TorusGeometry(rKep, 0.018, 8, 28, Math.PI * 1.6), solidMat(0xc9a36a, 0.8)), 0, y, 0); jaw.rotation.x = Math.PI / 2; jaw.rotation.z = Math.PI * 0.7;
  [arm, boss, jaw].forEach(bong);
  g.add(post, arm, boss, jaw);
  g.userData = { y, top: y + 0.7 };
  return g;
}

// ---------- PIPETTE BẦU (G1.1) + quả bóp cao su: đầu hút ở gốc món. Nghỉ thì nằm ngang (thân chạy về +x); setUp(true) dựng thẳng, đầu hút chúc xuống. ----------
// setFill(k): k = 1 dung dịch tới vạch định mức. userData.liquid: màu theo mẫu hút.
export function makePipette({ cap = 10 } = {}) {
  const g = new THREE.Group(), body = new THREE.Group(), yM = 2.55, Lp = 3.05;
  const bulbR = cap >= 20 ? 0.1 : cap >= 10 ? 0.085 : 0.065;
  const out = [[0.006, 0], [0.012, 0.05], [0.02, 1.0], [0.03, 1.15], [bulbR, 1.35], [bulbR, 1.75], [0.03, 1.95], [0.02, 2.05], [0.02, Lp]];
  const inn = out.map(([r, y]) => [Math.max(0.003, r - 0.006), y]);
  const glass = glassShell(lathe(out, 32), lathe(inn, 32));
  const ring = at(new THREE.Mesh(new THREE.TorusGeometry(0.021, 0.0025, 4, 24), solidMat(0x1b1d20, 0.6)), 0, yM, 0); ring.rotation.x = Math.PI / 2;
  const lq = new THREE.Mesh(new THREE.BufferGeometry(), liquidMat(PAL.water, 0.6)); lq.visible = false; lq.renderOrder = 1;
  const rIn = (y) => { for (let i = 1; i < inn.length; i++) if (y <= inn[i][1]) { const [r0, y0] = inn[i - 1], [r1, y1] = inn[i]; return r0 + ((r1 - r0) * (y - y0)) / Math.max(1e-6, y1 - y0); } return inn[inn.length - 1][0]; };
  const setFill = (k) => { const l = clamp(k, 0, 1.02) * yM; lq.visible = l > 0.02; g.userData.fill = k; if (!lq.visible) return; const p = [[0, 0.01]]; for (let i = 0; i <= 40; i++) { const y = 0.01 + ((l - 0.01) * i) / 40; p.push([Math.max(0.002, rIn(y) - 0.002), y]); } p.push([0, l]); lq.geometry.dispose(); lq.geometry = lathe(p, 20); };
  /* quả bóp: bầu cao su đỏ + thân van, cắm ở đầu trên */
  const rub = solidMat(CAO_SU, 0.55), bulb = at(new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 18), rub), 0, Lp + 0.42, 0); bulb.scale.set(1, 1.25, 1);
  const valve = at(new THREE.Mesh(cyl(0.05, 0.04, 0.26, 16), rub), 0, Lp + 0.12, 0), side = at(new THREE.Mesh(cyl(0.03, 0.03, 0.14, 12), rub), 0.08, Lp + 0.06, 0); side.rotation.z = Math.PI / 2;
  [bulb, valve, side].forEach(bong);
  body.add(lq, glass, ring, bulb, valve, side); g.add(body);
  const setUp = (on) => { body.rotation.z = on ? 0 : Math.PI / 2 - 0.044; body.position.set(on ? 0 : (Lp + 0.63) / 2, on ? 0 : 0.027, 0); g.userData.up = !!on; }; /* BM_01: lúc nghỉ nằm ngang cân quanh gốc x = 0, đầu hút bên phải (+x) và quả bóp bên trái (−x) như 2D, cả bầu lẫn quả bóp chạm bàn */
  g.userData = { dungTich: cap, setFill, liquid: lq, setUp, up: false, fill: 0, L: Lp + 0.65, yM, top: 0.35 };
  setUp(false); setFill(0);
  return g;
}

// ---------- NGUỒN MỘT CHIỀU (G2.1): hộp xám 20 × 10,5 cm như ảnh power_supply: núm dòng đen, màn số, đèn báo, cọc đỏ (+) và đen (−) ở mặt trước. ----------
export function makePower({ maxA = 3 } = {}) {
  const g = new THREE.Group(), W = 2.0, H = 1.05, D = 1.5, zF = D / 2;
  /* xám như ảnh 2D (KD1 06/12: mặt nguồn 2D trung vị [170, 172, 174], 3D cũ 0xd2d5d9 ra [202, 203, 203], sáng hơn 18 %) */
  const body = at(box(W, H, D, solidMat(0x9fa3a8, 0.45, { metalness: 0.35 })), 0, H / 2 + 0.04, 0);
  const panel = at(box(W - 0.06, H - 0.1, 0.02, solidMat(0xb2b5b9, 0.5)), 0, H / 2 + 0.04, zF + 0.005);
  const feet = [-1, 1].map((s) => at(box(0.22, 0.05, D - 0.2, solidMat(0x1b1d20, 0.8)), s * (W / 2 - 0.2), 0.025, 0));
  const knob = at(new THREE.Mesh(cyl(0.19, 0.2, 0.16, 32), solidMat(0x1f2124, 0.5)), -0.38, H / 2 + 0.04, zF + 0.09); knob.rotation.x = Math.PI / 2;
  const tick = at(box(0.025, 0.12, 0.01, solidMat(0xe9e9e9, 0.5)), 0, 0.1, 0.085); knob.add(tick); tick.rotation.x = -Math.PI / 2;
  const lcd = canvasTex(256, 96, (c, w, h, txt = '0.00', un = 'A', on = false) => { c.fillStyle = on ? '#9fb59a' : '#5d6a5b'; c.fillRect(0, 0, w, h); c.fillStyle = '#16201a'; c.font = `600 64px "IBM Plex Mono", monospace`; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText(on ? txt : '', w - 52, h / 2 + 3); c.font = `600 36px ${FONT}`; c.fillText(on ? un : '', w - 12, h / 2 + 6); });
  const scr = at(new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.19), new THREE.MeshBasicMaterial({ map: lcd })), 0.42, 0.78, zF + 0.017);
  const led = at(new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 8), new THREE.MeshBasicMaterial({ color: 0x3b1210 })), 0.42, 0.56, zF + 0.02);
  const coc = (hex, x) => { const p = at(new THREE.Group(), x, 0.38, zF + 0.02), a = new THREE.Mesh(cyl(0.055, 0.055, 0.1, 18), solidMat(hex, 0.45)), b = new THREE.Mesh(cyl(0.022, 0.022, 0.14, 10), steelMat()); a.rotation.x = b.rotation.x = Math.PI / 2; a.position.z = 0.05; b.position.z = 0.09; p.add(a, b); return p; };
  const cP = coc(0xc8232b, 0.3), cN = coc(0x1b1d20, 0.56);
  [body, knob, ...feet].forEach(bong);
  g.add(contactShadow(1.3, 0.45), body, panel, ...feet, knob, scr, led, cP, cN);
  let on = false, val = 0, un = 'A';
  const draw = () => lcd.userData.draw(val.toFixed(2).replace('.', ','), un, on);
  g.userData = {
    maxA, top: H + 0.1, matSo: () => scr /* màn số: máy B12 đo phần bị món khác che */, cuc: { '+': V3(0.3, 0.38, zF + 0.2), '-': V3(0.56, 0.38, zF + 0.2) },
    setOn(b) { on = !!b; g.userData.on = on; led.material.color.set(on ? 0x3ee36b : 0x3b1210); draw(); }, /* đèn báo bật xanh lục như 2D (ho_06_2d.js #3ee36b), tắt đỏ sẫm như ảnh power_supply */
    setDoc(v, u = 'A') { val = +v || 0; un = u; knob.rotation.y = -2.4 + 4.8 * clamp(val / (maxA || 3), 0, 1); draw(); }, on: false,
  };
  draw();
  return g;
}

// ---------- VÔN KẾ / AMPE KẾ MẶT SỐ (G2.1): vỏ đen bo góc 12 × 14 cm như ảnh meter, mặt trắng có thang, kim đỏ, cọc đen (−) trái, đỏ (+) phải. ----------
export function makeMeter({ donVi = 'V', max = null } = {}) {
  const g = new THREE.Group(), W = 1.2, H = 1.4, D = 0.75, MAX = max ?? (donVi === 'A' ? 1 : 3);
  const sh = new THREE.Shape(), r = 0.28; sh.moveTo(-W / 2, 0); sh.lineTo(W / 2, 0); sh.lineTo(W / 2, H - r); sh.quadraticCurveTo(W / 2, H, W / 2 - r, H); sh.lineTo(-W / 2 + r, H); sh.quadraticCurveTo(-W / 2, H, -W / 2, H - r); sh.closePath();
  const caseG = new THREE.ExtrudeGeometry(sh, { depth: D, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }); caseG.translate(0, 0, -D / 2);
  /* MẶT NGHIÊNG (06/12 chiều, KD1 lan13: vỏ hộp sâu 0,75 nhìn từ trên 25° lộ cả nóc đen, trung vị thân 3D [86, 89, 94] so ảnh meter 2D nhìn thẳng [217, 217, 216]):
     vỏ hình nêm như vôn kế học sinh, lưng đứng, mặt trước ngả ra sau (nóc chỉ còn 0,1), mặt số ngả về phía máy quay nên 3D thấy mặt trắng chiếm phần lớn như ảnh 2D.
     nghieng(y, z): toạ độ sâu mới của một điểm ở độ cao y; mặt số, kính, trục kim, cọc đặt lại theo đúng mặt nghiêng (xoay -TH quanh trục ngang).
     Độ dốc TH tính theo mặt trước THẬT của vỏ (gồm gờ vát 0,02): tính theo D/2 thì tấm mặt số dốc ít hơn vỏ, nửa dưới mặt số chui vào sau vỏ */
  const TOP_D = 0.1, ZF = D / 2 + 0.02, KN = (D - TOP_D) / (D * H), nghieng = (y, z) => -D / 2 + (z + D / 2) * (1 - KN * H * clamp(y / H, 0, 1)), TH = Math.atan((ZF + D / 2) * KN);
  { const p = caseG.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, nghieng(p.getY(i), p.getZ(i))); p.needsUpdate = true; caseG.computeVertexNormals(); }
  const datMat = (o, y, e, keo = true) => { o.position.set(o.position.x, y, nghieng(y, ZF) + e / Math.cos(TH)); o.rotation.x = -TH; if (keo) o.scale.y = 1 / Math.cos(TH); return o; }; /* e: khoảng cách ra trước mặt vỏ (theo pháp tuyến); keo: tấm phẳng giãn dọc theo mặt nghiêng, giữ đúng khoảng cao như trước */
  const shell = bong(new THREE.Mesh(caseG, solidMat(0x18191b, 0.42)));
  const FH = 0.92, face = canvasTex(512, 470, (c, w, h) => { /* mặt trắng 1,0 × 0,92 chiếm ~ 70 % thân như ảnh meter (viền đen mỏng) */
    c.fillStyle = '#f4f3ef'; c.fillRect(0, 0, w, h); const cx = w / 2, cy = h * 0.92, R = h * 0.7; c.strokeStyle = '#1c1d20'; c.fillStyle = '#1c1d20'; c.lineWidth = 3;
    c.beginPath(); c.arc(cx, cy, R, -Math.PI * 0.8, -Math.PI * 0.2); c.stroke();
    const n = 30; for (let i = 0; i <= n; i++) { const a = -Math.PI * 0.8 + (Math.PI * 0.6 * i) / n, L = i % 10 === 0 ? 34 : i % 5 === 0 ? 24 : 14; c.lineWidth = i % 5 === 0 ? 4 : 2; c.beginPath(); c.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); c.lineTo(cx + Math.cos(a) * (R - L), cy + Math.sin(a) * (R - L)); c.stroke(); if (i % 10 === 0) { c.font = `600 34px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(+(MAX * i / n).toFixed(2)).replace('.', ','), cx + Math.cos(a) * (R - 60), cy + Math.sin(a) * (R - 60)); } }
    c.font = `700 58px ${FONT}`; c.textAlign = 'center'; c.fillText(donVi, cx, cy - R * 0.42);
  });
  const faceM = datMat(at(new THREE.Mesh(new THREE.PlaneGeometry(1.0, FH), new THREE.MeshBasicMaterial({ map: face })), 0, 0, 0), 0.84, 0.006);
  const glassF = datMat(at(new THREE.Mesh(new THREE.PlaneGeometry(1.02, FH + 0.03), glassMat(0xffffff, 0.12)), 0, 0, 0), 0.84, 0.016);
  const piv = datMat(new THREE.Group(), 0.84 - FH / 2 + FH * 0.08, 0.011, false), nd = at(box(0.012, 0.62, 0.004, new THREE.MeshBasicMaterial({ color: 0xc8232b })), 0, 0.31, 0); piv.add(nd); /* trục kim: setDoc chỉ đổi rotation.z, giữ ngả -TH */
  const coc = (hex, x) => { const p = datMat(at(new THREE.Group(), x, 0, 0), 0.22, 0, false), a = new THREE.Mesh(cyl(0.065, 0.065, 0.1, 18), solidMat(hex, 0.45)); a.rotation.x = Math.PI / 2; a.position.z = 0.05; p.add(a); return p; };
  g.add(contactShadow(0.9, 0.45), shell, faceM, glassF, piv, coc(0x1b1d20, -0.3), coc(0xc8232b, 0.3));
  let val = 0;
  const dauCoc = (x) => V3(x, 0.22 + 0.1 * Math.sin(TH), nghieng(0.22, ZF) + 0.1 * Math.cos(TH)); /* đầu cọc: 0,1 ra ngoài theo pháp tuyến mặt nghiêng */
  g.userData = {
    donVi, max: MAX, top: H + 0.1, matSo: () => faceM /* mặt kim: máy B12 */, cuc: { '+': dauCoc(0.3), '-': dauCoc(-0.3) },
    setDoc(v) { val = +v || 0; piv.rotation.z = Math.PI * 0.3 - Math.PI * 0.6 * clamp(val / MAX, 0, 1.03); g.userData.val = val; },
    set(k) { g.userData.setDoc(clamp(k, 0, 1) * MAX); }, /* B.meter(id, k) như đồng hồ cũ */
  };
  g.userData.setDoc(0);
  return g;
}

// ---------- ĐIỆN CỰC (G2.1): thanh than chì Φ7 mm dài 12 cm, lá Cu, Zn, Fe 1,2 × 10 cm. Gốc món ở đáy điện cực; userData.dau = đầu kẹp dây. ----------
// setCoat(k, màu): lớp kim loại bám (Cu đỏ bám cathode); setFizz(k): bọt khí tại phần ngập; surf(): độ cao mặt chất lỏng (bộ máy gán khi điện cực ở trong bình).
const MAU_CHAT = { C: 0x2b2d30, Cu: 0xc9743a, Zn: 0x8e989b /* ảnh strip_zn trung vị [157, 169, 167]; 0xaab4b8 cũ ra sáng hơn 2D (KD1 06/12) */, Fe: 0x676b70, Pb: 0x5e6268, Ag: 0xc9cdd1, Mg: 0xbfc4c8, Al: 0xc3c7cb, Pt: 0xd2d4d6, Ni: 0x9a9c97 };
export function makeElectrode({ chat = 'C', dang = null } = {}) {
  const g = new THREE.Group(), thanh = (dang || (chat === 'C' ? 'thanh' : 'lá')) === 'thanh', H = thanh ? 1.2 : 1.0;
  const mat = solidMat(MAU_CHAT[chat] ?? 0x8a8d90, chat === 'C' ? 0.85 : 0.55, chat === 'C' ? {} : { metalness: 0.25 }); /* lá kim loại như ảnh strip_cu, strip_zn: nhám vừa, ít phản chiếu (metalness cao + không có môi trường phản chiếu cho màu nhợt, lệch ảnh 2D: KD1) */
  const body = bong(thanh ? new THREE.Mesh(cyl(0.035, 0.035, H, 18), mat) : box(0.12, H, 0.012, mat)); body.position.y = H / 2;
  const coatM = solidMat(0xb34a2a, 0.7, { transparent: true, opacity: 0 }), coat = new THREE.Mesh(thanh ? cyl(0.039, 0.039, H * 0.62, 18) : new THREE.BoxGeometry(0.128, H * 0.62, 0.02), coatM); coat.position.y = H * 0.31; coat.visible = false;
  const bub = new THREE.Group(), bG = new THREE.SphereGeometry(0.012, 8, 6), bM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, roughness: 0.05 });
  for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(bG, bM); m.userData.f = [(i * 0.618) % 1, (i * 0.754) % 1, (i * 0.37) % 1]; bub.add(m); } bub.visible = false;
  const kh = new THREE.Group(); kh.add(body, coat, bub); g.add(kh);
  let fz = 0, t = 0;
  g.userData = {
    chat, thanh, H, top: H + 0.12, dau: V3(0, H - 0.06, 0), surf: () => H * 0.6,
    noFit: true, /* điện cực cắm trong bình / quả là con của khối chủ nhưng là MÓN RIÊNG (có hộp, chip riêng): hộp thân của bình, quả không gồm điện cực, như 2D (labset partBoxes bỏ con noFit; KD1 06/12) */
    /* setNam(true): nằm trên mặt bàn (chưa cắm), tâm ở gốc món; false: đứng, đáy ở gốc món */
    setNam(on) { kh.rotation.z = on ? Math.PI / 2 : 0; kh.position.set(on ? H / 2 : 0, on ? (thanh ? 0.035 : 0.006) : 0, 0); g.userData.nam = !!on; g.userData.dau.set(on ? -H / 2 + 0.06 : 0, on ? 0.04 : H - 0.06, 0); },
    setCoat(k, hex) { const kk = clamp(k || 0, 0, 1); coat.visible = kk > 0.01; coatM.opacity = 0.88 * kk; if (hex != null) coatM.color.set(hex); g.userData.coatK = kk; }, /* độ đậm lớp bám = 0,88·k như 2D (ho_06_2d.js), cùng k thì cùng nghĩa */
    setFizz(k) { fz = clamp(k || 0, 0, 1); bub.visible = fz > 0.01; },
    update(dt) { if (!bub.visible) return; t += dt; const yS = Math.max(0.1, g.userData.surf()); bub.children.forEach((m, i) => { const [a, b, c] = m.userData.f, on = i < Math.ceil(14 * fz), ph = (t * (0.5 + b) + a) % 1; m.visible = on; m.position.set((thanh ? 0.045 : 0.07) * Math.cos(c * 6.28 + i), 0.08 + ph * (yS - 0.1), (thanh ? 0.045 : 0.016) * Math.sin(c * 6.28 + i)); m.scale.setScalar(0.6 + 0.8 * b); }); },
  };
  return g;
}

// ---------- DÂY KẸP CÁ SẤU (G2.1): ống mềm theo đường cong từ đầu `a` tới đầu `b` (toạ độ bàn), đi vòng phía sau, võng sát mặt bàn; kẹp ở hai đầu. ----------
// setEnds(a, b, k): k từ 0 tới 1 là phần dây đã kéo (động tác nối). Dựng lại khi đầu dây dời quá 5 mm.
const MAU_DAY = { do: 0xc8232b, den: 0x1b1d20, vang: 0xe0b021 };
export function makeWire({ mau = 'do' } = {}) {
  const g = new THREE.Group(), m = solidMat(MAU_DAY[mau] ?? MAU_DAY.do, 0.5);
  const tube = new THREE.Mesh(new THREE.BufferGeometry(), m); tube.castShadow = true;
  const clipM = solidMat(MAU_DAY[mau] ?? MAU_DAY.do, 0.45), clipA = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.05), clipM), clipB = clipA.clone();
  g.add(tube, clipA, clipB); g.userData.noFit = true;
  let key = '';
  [tube, clipA, clipB].forEach((m) => { m.userData.noFit = true; });
  g.userData = {
    wire: true, mau, k: 0,
    setEnds(a, b, k = 1, sideA = null, sideB = null) {
      g.userData.k = k; const vis = k > 0.005 && a && b; tube.visible = clipA.visible = clipB.visible = !!vis; if (!vis) return;
      const sKey = `${sideA ? sideA.x.toFixed(2) : ''}:${sideB ? sideB.x.toFixed(2) : ''}`;
      const kk = `${a.x.toFixed(3)},${a.y.toFixed(3)},${a.z.toFixed(3)}|${b.x.toFixed(3)},${b.y.toFixed(3)},${b.z.toFixed(3)}|${k.toFixed(3)}|${sKey}`; if (kk === key) return; key = kk;
      const zb = Math.min(a.z, b.z, sideA ? sideA.zB : a.z, sideB ? sideB.zB : b.z) - 0.36;
      const pts = [a];
      if (sideA) { /* BM_06 (M08d, G2): rời cọc mặt trước thiết bị (Nguồn DC, Vôn kế) tiến ra +z rồi vòng qua sườn bên ra sau, không đi xuyên qua hộp máy */
        pts.push(V3(a.x, Math.max(0.08, a.y - 0.12), a.z + 0.09), V3(sideA.x, 0.06, a.z + 0.04), V3(sideA.x, 0.06, zb));
      } else {
        pts.push(V3(a.x, a.y + 0.22, a.z - 0.08), V3(a.x + (b.x - a.x) * 0.22, 0.06, zb));
      }
      if (sideB) {
        pts.push(V3(sideB.x, 0.06, zb), V3(sideB.x, 0.06, b.z + 0.04), V3(b.x, Math.max(0.08, b.y - 0.12), b.z + 0.09));
      } else {
        pts.push(V3(a.x + (b.x - a.x) * 0.78, 0.06, zb), V3(b.x, b.y + 0.22, b.z - 0.08));
      }
      pts.push(b);
      const cur = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), P = cur.getPoints(64), n = Math.max(2, Math.round(64 * clamp(k, 0, 1)) + 1);
      tube.geometry.dispose(); tube.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.slice(0, n)), Math.max(4, n * 2), 0.014, 8, false);
      clipA.position.copy(a).add(V3(0, 0.05, 0)); clipB.position.copy(P[n - 1]).add(V3(0, 0.05, 0)); clipB.visible = k > 0.98;
    },
  };
  return g;
}

// ---------- CẦU MUỐI CHỮ U úp ngược (G2.1): ống thuỷ tinh Φ1 cm đầy gel trắng (KNO₃ trong thạch), nút bông hai đầu. setSpan(d, sau): khoảng cách hai chân, chân dài sau. ----------
export function makeSaltBridge() {
  const g = new THREE.Group(), gel = solidMat(0xf2efe6, 0.6, { transparent: true, opacity: 0.88 }), bong0 = solidMat(0xffffff, 0.95);
  let parts = [];
  const setSpan = (d = 1.6, sau = 0.75) => {
    parts.forEach((p) => { g.remove(p); p.geometry.dispose(); }); parts = [];
    const r = 0.11, curve = new THREE.CurvePath();
    curve.add(new THREE.LineCurve3(V3(-d / 2, -sau, 0), V3(-d / 2, -r, 0)));
    curve.add(new THREE.QuadraticBezierCurve3(V3(-d / 2, -r, 0), V3(-d / 2, 0, 0), V3(-d / 2 + r, 0, 0)));
    curve.add(new THREE.LineCurve3(V3(-d / 2 + r, 0, 0), V3(d / 2 - r, 0, 0)));
    curve.add(new THREE.QuadraticBezierCurve3(V3(d / 2 - r, 0, 0), V3(d / 2, 0, 0), V3(d / 2, -r, 0)));
    curve.add(new THREE.LineCurve3(V3(d / 2, -r, 0), V3(d / 2, -sau, 0)));
    const glassT = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.05, 14, false), glassMat(0xd3e3e8, 0.3)); glassT.renderOrder = 4;
    const gelT = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.04, 12, false), gel); gelT.renderOrder = 3;
    const pA = at(new THREE.Mesh(cyl(0.042, 0.042, 0.06, 12), bong0), -d / 2, -sau + 0.02, 0), pB = at(new THREE.Mesh(cyl(0.042, 0.042, 0.06, 12), bong0), d / 2, -sau + 0.02, 0);
    parts = [gelT, glassT, pA, pB]; g.add(...parts); g.userData.span = d;
  };
  setSpan();
  g.userData = { setSpan, top: 0.15, span: 1.6 };
  return g;
}

// ---------- LED (G2.1): đèn đỏ Φ5 mm đứng trên hai chân như ảnh 2D assets/flat/led.webp (không đế): chân dài (+) bên trái, chân ngắn (−) bên phải ngắn hơn 4 mm; cao 3,2 cm. setOn(k): độ sáng 0 … 1 (quầng sáng). ----------
export function makeLed() {
  const g = new THREE.Group();
  const legs = [[-0.0135, 0.25, 0], [0.0135, 0.21, 0.04]].map(([x, len, y0]) => bong(at(new THREE.Mesh(cyl(0.004, 0.004, len, 6), steelMat()), x, y0 + len / 2, 0))); /* [x, dài, đáy]: chân (+) chạm bàn, chân (−) ngắn hơn */
  const domeM = new THREE.MeshPhysicalMaterial({ color: 0xd8262e, transparent: true, opacity: 0.85, roughness: 0.15, emissive: 0xff2a1a, emissiveIntensity: 0 });
  const dome = at(new THREE.Mesh(lathe([[0, 0], [0.03, 0], [0.03, 0.05], [0.029, 0.06], [0.02, 0.078], [0, 0.084]], 24), domeM), 0, 0.236, 0);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(64, 64, (c, w) => { const r = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,90,60,0.95)'); r.addColorStop(0.35, 'rgba(255,60,40,0.45)'); r.addColorStop(1, 'rgba(255,40,30,0)'); c.fillStyle = r; c.fillRect(0, 0, w, w); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  glow.position.set(0, 0.28, 0); glow.scale.setScalar(0.001); glow.renderOrder = 6; glow.userData.noFit = true; /* quầng sáng là hiệu ứng như bóng đổ: không tính vào hộp thân LED (khung máy quay, bố cục, KD1) */
  g.add(...legs, dome, glow);
  g.userData = { top: 0.36, cuc: { '+': V3(-0.0135, 0.06, 0.02), '-': V3(0.0135, 0.07, 0.02) }, /* cọc nối dây: gần đáy chân dài (+, trái), chân ngắn (−, phải) */ setOn(k) { const kk = typeof k === 'boolean' ? (k ? 1 : 0) : clamp(+k || 0, 0, 1); domeM.emissiveIntensity = 0.6 * kk; glow.scale.setScalar(0.001 + 0.48 * kk); glow.material.opacity = 0.75; /* vòm đỏ rực chứ không cháy trắng; quầng Φ ≈ 4,8 cm như 2D (veLed r = 2,4 cm). KD1 06/12: emissive 2,2 ra [247, 123, 103], 2D [204, 88, 80] */ g.userData.on = kk > 0.02; g.userData.k = kk; }, set(k) { g.userData.setOn(k); } };
  return g;
}

// ---------- BÌNH ĐIỆN PHÂN (G2.1, cell): cốc thuỷ tinh làm bình phản ứng (như cốc E24) + vách ngăn xốp đứng giữa (opts.mang). setMang(bật); setSides(trái, phải, op) khi có vách. ----------
export function makeCell({ h = 1.12 } = {}) {
  const g = makeCocPhanUng({ h }), U = g.userData, r = U.rAt(h * 0.5);
  const mang = at(box(0.05, h * 0.86, r * 1.9, solidMat(0xd6c8aa, 0.95, { transparent: true, opacity: 0.85 })) /* vách xốp be dày 5 mm như dải be 0,5 cm của ảnh 2D (veMang) */, 0, U.y0 + (h * 0.86) / 2, 0); mang.renderOrder = 4; mang.castShadow = true;
  const lqL = new THREE.Mesh(new THREE.BufferGeometry(), liquidMat(PAL.water, 0.55)), lqR = new THREE.Mesh(new THREE.BufferGeometry(), liquidMat(PAL.water, 0.55));
  lqL.visible = lqR.visible = false; lqL.renderOrder = lqR.renderOrder = 3; g.add(lqL, lqR, mang);
  const f0 = U.fillToHeight; let lastL = 0, sidesOn = false;
  const capNhatHaiNgan = () => {
    const show = sidesOn && U.mangOn && lastL > U.y0 + 0.003; lqL.visible = lqR.visible = show;
    if (show) { U.liquid.visible = false; const p = [[0, U.y0]]; for (let i = 0; i <= 14; i++) { const y = U.y0 + ((lastL - U.y0) * i) / 14; p.push([Math.max(0.002, U.rAt(y)), y]); } p.push([0, lastL]); lqL.geometry.dispose(); lqR.geometry.dispose(); lqL.geometry = new THREE.LatheGeometry(p.map((q) => new THREE.Vector2(q[0], q[1])), 24, Math.PI, Math.PI); lqR.geometry = new THREE.LatheGeometry(p.map((q) => new THREE.Vector2(q[0], q[1])), 24, 0, Math.PI); }
    else f0(lastL);
  };
  U.fillToHeight = (l) => { lastL = l; capNhatHaiNgan(); };
  U.mang = mang; U.setMang = (on) => { mang.visible = !!on; U.mangOn = !!on; capNhatHaiNgan(); };
  U.setSides = (cL, cR, op = 0.55) => { sidesOn = !!(cL && cR); if (sidesOn) { lqL.material.color.set(cL); lqR.material.color.set(cR); lqL.material.opacity = lqR.material.opacity = clamp(op, 0.25, 0.9); } capNhatHaiNgan(); };
  U.setMang(false);
  return g;
}

// ---------- CỘT TRAO ĐỔI ION (G5): cột thuỷ tinh Φ25 mm cao 30 cm như ảnh ion_column, lớp nhựa hạt vàng nâu, nút bông thuỷ tinh, khoá PTFE. ----------
// Bình phản ứng (vessel): nước rót vào đỉnh cột (fill = phần thể tích cap). setNhua(k): 0 nhựa mới (vàng), 1 nhựa đã bão hoà (nâu sẫm).
export function makeIonColumn({ cap = 50 } = {}) {
  const g = new THREE.Group(), L = 3.0, rO = 0.125, rI = 0.11, yB = 0.75, yN = 1.95;
  const glass = glassShell(lathe([[0.014, 0], [0.03, 0.34], [0.034, 0.62], [rO, yB - 0.05], [rO, L - 0.05], [rO + 0.015, L]], 40), lathe([[0.008, 0.01], [0.022, 0.34], [0.026, 0.62], [rI, yB - 0.03], [rI, L - 0.04], [rO + 0.005, L]], 40));
  const khoa = makeKhoa({ y: 0.47 });
  const wool = at(new THREE.Mesh(cyl(rI - 0.004, rI - 0.004, 0.07, 24), solidMat(0xf4f4f2, 0.95)), 0, yB + 0.035, 0);
  const dots = canvasTex(128, 256, (c, w, h) => { c.fillStyle = '#c99036'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const x = (i * 73.13) % w, y = (i * 41.7) % h, rr = 2 + ((i * 7) % 3); c.fillStyle = i % 3 ? 'rgba(255,214,130,0.55)' : 'rgba(110,62,16,0.45)'; c.beginPath(); c.arc(x, y, rr, 0, 6.283); c.fill(); } });
  const resM = solidMat(0xffffff, 0.7, { map: dots }), resin = at(new THREE.Mesh(cyl(rI - 0.004, rI - 0.004, yN - yB - 0.07, 28), resM), 0, (yB + 0.07 + yN) / 2, 0); resin.renderOrder = 2;
  const lq = new THREE.Mesh(new THREE.BufferGeometry(), liquidMat(PAL.water, 0.5)); lq.visible = false; lq.renderOrder = 1; g.add(lq);
  g.add(resin, wool, glass, khoa);
  const U = longBinh(g, { rAt: () => rI - 0.004, y0: yN, h: L, lmax: (L - 0.2) / L, liquid: lq });
  makeDongChay(g);
  const c0 = new THREE.Color(0xffffff), c1 = new THREE.Color(0x8a6a4a);
  Object.assign(U, { cot: true, top: L, dungTich: cap, setOpen: khoa.userData.setOpen, setNhua: (k) => { resM.color.copy(c0).lerp(c1, clamp(k || 0, 0, 1)); U.nhuaK = k; } });
  return g;
}

// ---------- QUẢ CHANH (G5): dài 8 cm, vỏ vàng sần, nằm trên bàn. Điện cực cắm vào (in: id quả) thì đứng trong quả. ----------
export function makeFruit() {
  const g = new THREE.Group();
  /* vỏ trơn vàng đậm như ảnh fruit.webp (đo 2D: trung vị thân [219, 165, 6]); lỗ chân dầu là chấm rải theo số giả ngẫu nhiên (vân theo bước đều thành sọc chéo, KD1 06/12) */
  let sd = 7; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const sk = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#f2b000'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2200; i++) { c.fillStyle = rnd() < 0.5 ? 'rgba(170,110,0,0.16)' : 'rgba(255,214,40,0.18)'; c.fillRect(rnd() * w, rnd() * h, 1.5, 1.5); } });
  const geo = new THREE.SphereGeometry(0.27, 40, 28), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), k = Math.abs(x) / 0.27, tip = Math.pow(Math.max(0, k - 0.82) / 0.18, 2) * 0.09; p.setX(i, x * 1.45 + Math.sign(x) * tip); }
  geo.computeVertexNormals();
  const peel = bong(at(new THREE.Mesh(geo, solidMat(0xffffff, 0.85, { map: sk, envMapIntensity: 0.12, toneMapped: false, emissive: 0xffffff, emissiveMap: sk, emissiveIntensity: 0.4 })), 0, 0.25, 0)); peel.scale.y = 0.93;
  /* vỏ vàng rực như ảnh: ánh xạ tông ACES làm vàng bão hoà bạc đi (đo 3D [192, 146, 51]) nên vỏ không qua ánh xạ tông, phản chiếu môi trường yếu, tự sáng 0,4 theo chính vân vỏ để đủ sáng như ảnh 2D */
  g.add(contactShadow(0.45, 0.45), peel);
  g.userData = { top: 0.55, fruit: true, y0: 0.08, surf: () => 0.3 };
  return g;
}
