// BỘ MÁY DẠNG MÔ HÌNH HẠT · VẬT THAO TÁC (LOGIC_FINAL_MO_HINH_HAT mục 4.8, 12/12/2026, chủ "Làm cả 5").
// Vật khoa học học sinh dùng để gây ra hiện tượng: kính lúp, đèn sưởi, búa, pin, bóng đèn, dây, cực, cốc thuỷ tinh; thêm vật thật vĩ mô của K1 (hạt muối, bậc lập phương).
// Luật: (a) chỉ có trong cảnh khi đang dùng (bài đưa canh.vatTT), lơ lửng trong cùng không gian sáng, CÙNG BỘ CHẤT LIỆU với hạt (thuỷ tinh, kim loại, gốm),
//   không bàn, không phông; (b) vật nào cũng là nguyên nhân của hiện tượng đang soi; vai 'vat_thao_tac' (H12 nhận, H15 soát), vật thật K1 vai 'vat_that'.
// 3D: dựng bằng mã (dungVat3D nhận THREE từ ngoài để tệp này chạy được bằng node), không GLB. Vật trong suốt (cốc, kính, bóng đèn) dùng độ trong (opacity) +
//   lớp phủ + môi trường, KHÔNG dùng transmission: three không vẽ vật transmission sau vật transmission khác, nên cầu thuỷ tinh trong cốc sẽ biến mất.
// 2D: vẽ bằng hình chiếu của chính toạ độ 3D (hàm man của hat_2d.js), mặt hộp tô theo hướng đèn, trụ tô dải sáng: không ảnh dựng sẵn.
import { CHAT, chonChat } from './mau_hat.js';

export const VAI_VAT = { vat_thao_tac: 'vat_thao_tac', vat_that: 'vat_that' };
/* Màu vật (chức năng, DEFINE_CHAT_LIEU): kim loại xám sáng như que, gốm kem cho cán, thuỷ tinh trắng xanh rất nhạt, muối trắng ngà, nước lam nhạt, dây cách điện xám than */
export const MAU_VTT = { kim: '#d3d7dc', kimToi: '#8f969e', gom: '#e9dfcc', gomToi: '#6b4f3a', thuy: '#e8f3f7', muoi: '#f4f5f2', nuoc: '#a9d6ef', day: '#2e333a', nong: '#ff5a1f', den: '#ffd36a', pin: '#2c4a7a' };

/* ================= 3D ================= */
export function dungVat3D(T, kieu, chat = 'thuy_tinh') {
  const CH = CHAT[chonChat(chat)], g = new T.Group();
  const kim = () => new T.MeshPhysicalMaterial({ color: MAU_VTT.kim, metalness: 1, roughness: 0.25, toneMapped: false });
  const gom = (mau = MAU_VTT.gom) => new T.MeshPhysicalMaterial({ color: mau, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.05, toneMapped: false });
  const trong = (mau = MAU_VTT.thuy, mo = 0.18) => new T.MeshPhysicalMaterial({ color: mau, roughness: 0.05, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, transparent: true, opacity: mo, depthWrite: false, side: T.DoubleSide, toneMapped: false });
  const muoi = () => new T.MeshPhysicalMaterial({ color: MAU_VTT.muoi, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 0.3, sheenColor: new T.Color('#ffffff'), toneMapped: false });
  const mesh = (geo, mat, p = [0, 0, 0], r = [0, 0, 0]) => { const m = new T.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); g.add(m); return m; };
  if (kieu === 'hat_muoi') { /* một hạt muối lập phương cạnh 1, hai tinh thể nhỏ dính bên */
    mesh(new T.BoxGeometry(1, 1, 1), muoi()); mesh(new T.BoxGeometry(0.42, 0.42, 0.42), muoi(), [0.58, -0.22, 0.25], [0.2, 0.5, 0.1]); mesh(new T.BoxGeometry(0.3, 0.3, 0.3), muoi(), [-0.36, 0.6, -0.2], [0.4, 0.2, 0.3]);
  } else if (kieu === 'bac_muoi') { /* bậc lập phương: mặt tinh thể muối thành bậc thang, khối con cạnh 0,5 */
    const vl = muoi(), geo = new T.BoxGeometry(0.5, 0.5, 0.5);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const n = Math.max(1, 6 - Math.max(i, j)); for (let k = 0; k < n; k++) mesh(geo, vl, [(i - 2.5) * 0.5, -1.25 + k * 0.5, (j - 2.5) * 0.5]); }
  } else if (kieu === 'kinh_lup') { /* mặt kính tròn bán kính 1, viền kim loại, cán gốm */
    mesh(new T.CylinderGeometry(1, 1, 0.1, 48), trong('#dff1fb', 0.22), [0, 0, 0], [Math.PI / 2, 0, 0]);
    mesh(new T.TorusGeometry(1.02, 0.07, 12, 64), kim());
    mesh(new T.CylinderGeometry(0.11, 0.13, 1.7, 16), gom(MAU_VTT.gomToi), [0.95, -1.45, 0], [0, 0, 0.55]);
  } else if (kieu === 'suoi') { /* đèn sưởi: khay kim loại dài 18, dây nung zíc zắc phát sáng theo nhiệt độ */
    mesh(new T.BoxGeometry(18.5, 0.45, 3.2), kim(), [0, -0.35, 0]);
    const nung = new T.MeshStandardMaterial({ color: '#6a3a2a', emissive: MAU_VTT.nong, emissiveIntensity: 0.3, roughness: 0.5, toneMapped: false }); nung.userData.nung = true;
    for (let i = 0; i < 22; i++) { const x = -8.4 + i * 0.8; mesh(new T.CylinderGeometry(0.07, 0.07, 2.6, 8), nung, [x, 0.02, 0], [Math.PI / 2, 0, i % 2 ? 0.28 : -0.28]); }
  } else if (kieu === 'bua') { /* búa: đầu kim loại 1,8 × 0,9 × 0,9 tại gốc, cán gốm hướng lên phải */
    mesh(new T.BoxGeometry(1.8, 0.9, 0.9), kim());
    mesh(new T.CylinderGeometry(0.16, 0.2, 4.2, 16), gom(MAU_VTT.gomToi), [0, 2.4, 0]);
  } else if (kieu === 'pin') { /* pin nằm ngang dài 3,4: thân gốm lam, hai nắp kim loại; đầu dương bên phải có núm */
    mesh(new T.CylinderGeometry(0.72, 0.72, 3.0, 32), gom(MAU_VTT.pin), [0, 0, 0], [0, 0, Math.PI / 2]);
    mesh(new T.CylinderGeometry(0.73, 0.73, 0.2, 32), kim(), [-1.6, 0, 0], [0, 0, Math.PI / 2]); mesh(new T.CylinderGeometry(0.73, 0.73, 0.2, 32), kim(), [1.6, 0, 0], [0, 0, Math.PI / 2]);
    mesh(new T.CylinderGeometry(0.25, 0.25, 0.25, 16), kim(), [1.82, 0, 0], [0, 0, Math.PI / 2]);
  } else if (kieu === 'den') { /* bóng đèn: bầu thuỷ tinh, dây tóc phát sáng khi có dòng, đuôi kim loại */
    mesh(new T.SphereGeometry(0.95, 32, 24), trong('#fff8e6', 0.24), [0, 0.25, 0]);
    const toc = new T.MeshStandardMaterial({ color: '#4a4036', emissive: MAU_VTT.den, emissiveIntensity: 0, toneMapped: false }); toc.userData.toc = true;
    mesh(new T.TorusGeometry(0.28, 0.03, 8, 24, Math.PI), toc, [0, 0.2, 0]);
    const quang = new T.MeshBasicMaterial({ color: MAU_VTT.den, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }); quang.userData.quang = true;
    mesh(new T.SphereGeometry(0.8, 24, 16), quang, [0, 0.25, 0]);
    mesh(new T.CylinderGeometry(0.42, 0.36, 0.7, 24), kim(), [0, -0.95, 0]);
  } else if (kieu === 'cuc') { /* điện cực: tấm kim loại 0,25 × 7 × 3,2 */
    const m = kim(); m.color.set(MAU_VTT.kimToi); mesh(new T.BoxGeometry(0.25, 7, 3.2), m);
  } else if (kieu === 'coc') { /* cốc thuỷ tinh: thân trụ hở miệng, đáy, vành; nước lam nhạt. Gốc ở tâm đáy; r, cao, nuoc đặt khi cập nhật */
    mesh(new T.CylinderGeometry(1, 1, 1, 64, 1, true), trong(MAU_VTT.thuy, 0.14), [0, 0.5, 0]).userData.than = true;
    mesh(new T.CircleGeometry(1, 64), trong(MAU_VTT.thuy, 0.2), [0, 0.002, 0], [-Math.PI / 2, 0, 0]).userData.day = true;
    mesh(new T.TorusGeometry(1, 0.012, 8, 96), trong('#ffffff', 0.55), [0, 1, 0], [Math.PI / 2, 0, 0]).userData.vanh = true;
    const nuoc = new T.MeshPhysicalMaterial({ color: MAU_VTT.nuoc, roughness: 0.1, transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide, toneMapped: false });
    mesh(new T.CylinderGeometry(0.975, 0.975, 1, 64), nuoc, [0, 0.5, 0]).userData.nuoc = true;
  } else if (kieu === 'day') { /* dây nối: các đoạn trụ, toạ độ do bài đưa (pts) */
    g.userData.day = true;
  }
  g.userData.kieu = kieu;
  g.traverse((o) => { if (o.material && !o.material.userData.goc) o.material.userData.goc = { opacity: o.material.opacity, transparent: o.material.transparent }; });
  return g;
}
/* Cập nhật vật theo mục v của canh.vatTT: chỗ, cỡ, góc quay (độ, quanh trục z), độ trong (mo), nhiệt (nong), đèn (sang), cốc (r, cao, nuoc), dây (pts) */
export function capNhatVat3D(T, g, v) {
  const s = v.s ?? 1;
  if (g.userData.kieu === 'day') {
    const pts = v.pts || [], can = Math.max(0, pts.length - 1);
    while (g.children.length < can) { const m = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 1, 10), new T.MeshPhysicalMaterial({ color: MAU_VTT.day, roughness: 0.4, clearcoat: 0.6, toneMapped: false })); m.material.userData.goc = { opacity: 1, transparent: false }; m.userData.loai = v.vai || 'vat_thao_tac'; m.name = 'day'; g.add(m); } /* đoạn dây thêm sau cũng mang vai (H12, H15) */
    g.children.forEach((m, i) => {
      m.visible = i < can; if (!m.visible) return;
      const a = new T.Vector3(...pts[i]), b = new T.Vector3(...pts[i + 1]), d = b.clone().sub(a), L = d.length();
      m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); m.scale.set(1, L + 0.09, 1);
    });
    g.position.set(0, 0, 0); g.scale.setScalar(1);
  } else if (g.userData.kieu === 'coc') {
    const r = v.r ?? 5, cao = v.cao ?? 8, nuoc = v.nuoc ?? 0.85;
    g.position.set(...v.p); g.scale.setScalar(1);
    g.traverse((o) => {
      if (!o.isMesh) return;
      if (o.userData.than) { o.scale.set(r, cao, r); o.position.y = cao / 2; }
      if (o.userData.day) { o.scale.set(r, r, 1); }
      if (o.userData.vanh) { o.scale.set(r, r, 1); o.position.y = cao; }
      if (o.userData.nuoc) { o.scale.set(r, cao * nuoc, r); o.position.y = (cao * nuoc) / 2; }
    });
  } else { g.position.set(...v.p); g.scale.setScalar(s); g.rotation.set(0, 0, ((v.quay || 0) * Math.PI) / 180); }
  const mo = Math.max(0, Math.min(1, v.mo || 0));
  g.traverse((o) => {
    const m = o.material; if (!m || !m.userData.goc) return;
    if (m.userData.nung) m.emissiveIntensity = 0.2 + 2.6 * (v.nong ?? 0);
    if (m.userData.toc) m.emissiveIntensity = 3 * (v.sang ?? 0);
    if (m.userData.quang) { m.opacity = 0.45 * (v.sang ?? 0) * (1 - mo); return; }
    const op = m.userData.goc.opacity * (1 - mo); m.opacity = op; m.transparent = m.userData.goc.transparent || mo > 0.001; m.depthWrite = !m.transparent;
  });
}

/* Điểm bao của một vật (cho máy quay canh khung và H7 đo tâm): [{ p, r }] trong toạ độ cảnh, cùng số cho 2D và 3D */
export function diemVat(v) {
  const s = v.s ?? 1, p = v.p || [0, 0, 0], q = (dx, dy, dz, r) => ({ p: [p[0] + dx, p[1] + dy, p[2] + dz], r });
  switch (v.kieu) {
    case 'suoi': return [q(-9, 0, 0, 1.6), q(9, 0, 0, 1.6)];
    case 'coc': { const r = v.r ?? 5, cao = v.cao ?? 8; return [q(-r, 0, 0, 0.2), q(r, 0, 0, 0.2), q(0, 0, -r, 0.2), q(0, 0, r, 0.2), q(0, cao, 0, 0.2)]; }
    case 'day': return (v.pts || []).map((x) => ({ p: x, r: 0.2 }));
    case 'pin': return [q(-1.8, 0, 0, 0.8), q(1.9, 0, 0, 0.8)];
    case 'cuc': return [q(0, -3.5, 0, 1.6), q(0, 3.5, 0, 1.6)];
    case 'bua': return [q(0, 0, 0, 1.1), q(0, 4.5, 0, 0.4)];
    case 'den': return [q(0, 0.25, 0, 1.0), q(0, -1.3, 0, 0.4)];
    case 'kinh_lup': return [q(0, 0, 0, 1.05 * s)];
    case 'hat_muoi': return [q(0, 0, 0, 0.87 * s)];
    case 'bac_muoi': return [q(0, 0, 0, 2.6 * s)];
    default: return [q(0, 0, 0, s)];
  }
}

/* ================= 2D ================= */
/* man(p) → [x, y, sâu] điểm ảnh CSS; k: điểm ảnh cho 1 đơn vị cảnh. Trả [{ z, ve, hinh }] để hat_2d.js xếp chiều sâu cùng hạt; cốc trả thêm lớp sau/trước */
const L2 = (() => { const v = [-0.45, 0.6, 0.66], l = Math.hypot(...v); return v.map((x) => x / l); })();
const hex = (h, a = 1) => { const n = parseInt(h.slice(1), 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; };
const sang = (h, k) => { const n = parseInt(h.slice(1), 16), f = (c) => Math.max(0, Math.min(255, Math.round(c * k))); return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`; };
function hop(ctx, man, c, kt, mau, { quay = 0, mo = 0, R = null } = {}) {
  /* hộp: tâm c, cạnh kt [x, y, z], quay quanh z (rad); vẽ các mặt quay về phía máy, tô theo pháp tuyến · hướng đèn */
  const [a, b, d] = kt.map((x) => x / 2), cz = Math.cos(quay), sz = Math.sin(quay);
  const rot = (v) => [v[0] * cz - v[1] * sz, v[0] * sz + v[1] * cz, v[2]];
  const P = (v) => { const r = rot(v); return man([c[0] + r[0], c[1] + r[1], c[2] + r[2]]); };
  const mat = [[[1, 0, 0], [[a, -b, -d], [a, b, -d], [a, b, d], [a, -b, d]]], [[-1, 0, 0], [[-a, -b, d], [-a, b, d], [-a, b, -d], [-a, -b, -d]]], [[0, 1, 0], [[-a, b, -d], [-a, b, d], [a, b, d], [a, b, -d]]], [[0, -1, 0], [[-a, -b, -d], [a, -b, -d], [a, -b, d], [-a, -b, d]]], [[0, 0, 1], [[-a, -b, d], [a, -b, d], [a, b, d], [-a, b, d]]], [[0, 0, -1], [[a, -b, -d], [-a, -b, -d], [-a, b, -d], [a, b, -d]]]];
  const tam = man(c);
  ctx.globalAlpha = 1 - mo; ctx.lineJoin = 'round';
  const ve = [];
  for (const [n, q] of mat) {
    const pp = q.map(P), n3 = rot(n), nz = R ? R(n3) : null;
    const cross = (pp[1][0] - pp[0][0]) * (pp[2][1] - pp[0][1]) - (pp[1][1] - pp[0][1]) * (pp[2][0] - pp[0][0]);
    if (cross > 0) continue; /* mặt quay lưng (màn y xuống: diện tích âm là quay về máy) */
    const l = nz ? Math.max(0, nz[0] * L2[0] + nz[1] * L2[1] + nz[2] * L2[2]) : 0.5;
    ve.push([pp.reduce((s, p) => s + p[2], 0) / 4, pp, 0.62 + 0.5 * l]);
  }
  ve.sort((x, y) => x[0] - y[0]).forEach(([, pp, l]) => { ctx.fillStyle = sang(mau, l); ctx.strokeStyle = 'rgba(70,80,92,0.35)'; ctx.lineWidth = 0.8; ctx.beginPath(); pp.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fill(); ctx.stroke(); });
  ctx.globalAlpha = 1; return tam;
}
function tru(ctx, a, b, w, mau, { mo = 0 } = {}) {
  /* trụ chiếu: nét dày tô dải sáng ngang thân (sáng giữa trái, tối mép) */
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const g = ctx.createLinearGradient(a[0] + nx * w / 2, a[1] + ny * w / 2, a[0] - nx * w / 2, a[1] - ny * w / 2);
  g.addColorStop(0, sang(mau, 0.62)); g.addColorStop(0.35, sang(mau, 1.18)); g.addColorStop(1, sang(mau, 0.7));
  ctx.globalAlpha = 1 - mo; ctx.strokeStyle = g; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.globalAlpha = 1;
}
/* v: một mục canh.vatTT. R(n): đổi pháp tuyến cảnh sang hệ máy (cho tô mặt) */
export function vatVe2D(v, man, k, R) {
  const s = v.s ?? 1, mo = v.mo || 0, kieu = v.kieu, ra = [];
  const p = v.p ? man(v.p) : null, toi = (q) => man([v.p[0] + q[0], v.p[1] + q[1], v.p[2] + q[2]]);
  const quay = ((v.quay || 0) * Math.PI) / 180, rz = (q) => [q[0] * Math.cos(quay) - q[1] * Math.sin(quay), q[0] * Math.sin(quay) + q[1] * Math.cos(quay), q[2]];
  const them = (z, ve, hinh, lop = 0) => ra.push({ z, ve, hinh, lop, loai: v.vai || 'vat_thao_tac', kieu });
  const hopTron = (x, y, r) => ({ kieu: 'hop', l: x - r, t: y - r, r: x + r, b: y + r });
  if (kieu === 'hat_muoi') them(p[2], (ctx) => { hop(ctx, man, v.p, [s, s, s], MAU_VTT.muoi, { mo, R }); hop(ctx, man, [v.p[0] + 0.58 * s, v.p[1] - 0.22 * s, v.p[2] + 0.25 * s], [0.42 * s, 0.42 * s, 0.42 * s], MAU_VTT.muoi, { mo, R }); }, hopTron(p[0], p[1], s * k));
  else if (kieu === 'bac_muoi') them(p[2], (ctx) => {
    const ds = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const n = Math.max(1, 6 - Math.max(i, j)); for (let q = 0; q < n; q++) ds.push([(i - 2.5) * 0.5 * s + v.p[0], (-1.25 + q * 0.5) * s + v.p[1], (j - 2.5) * 0.5 * s + v.p[2]]); }
    ds.sort((a, b) => man(a)[2] - man(b)[2]).forEach((c) => hop(ctx, man, c, [0.5 * s, 0.5 * s, 0.5 * s], MAU_VTT.muoi, { mo, R }));
  }, hopTron(p[0], p[1], 2 * s * k));
  else if (kieu === 'kinh_lup') them(p[2] + 50, (ctx) => {
    const r = s * k, cx = p[0], cy = p[1], tay = toi(rz([0.95 * s + 0.75 * s, -1.45 * s - 0.55 * s, 0])), goc = toi(rz([0.7 * s, -0.7 * s, 0]));
    ctx.globalAlpha = 1 - mo; tru(ctx, [goc[0], goc[1]], [tay[0], tay[1]], Math.max(3, 0.24 * s * k), MAU_VTT.gomToi, { mo });
    ctx.globalAlpha = 1 - mo; const g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.05, cx, cy, r); g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(0.6, 'rgba(214,236,248,0.18)'); g.addColorStop(1, 'rgba(160,200,225,0.28)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 2 * Math.PI); ctx.fill();
    ctx.lineWidth = Math.max(3, 0.14 * s * k); ctx.strokeStyle = sang(MAU_VTT.kim, 0.82); ctx.stroke(); ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(cx, cy, r * 0.97, Math.PI * 1.05, Math.PI * 1.55); ctx.stroke(); ctx.globalAlpha = 1;
  }, hopTron(p[0], p[1], s * k * 1.2));
  else if (kieu === 'suoi') them(p[2] - 20, (ctx) => {
    hop(ctx, man, [v.p[0], v.p[1] - 0.35, v.p[2]], [18.5, 0.45, 3.2], MAU_VTT.kim, { R });
    const n = v.nong ?? 0;
    for (let i = 0; i < 22; i++) { const x = v.p[0] - 8.4 + i * 0.8, dz = 1.3, dx = (i % 2 ? 1 : -1) * 0.36, a = man([x - dx, v.p[1] + 0.05, v.p[2] - dz]), b = man([x + dx, v.p[1] + 0.05, v.p[2] + dz]);
      ctx.save(); ctx.shadowColor = hex(MAU_VTT.nong, 0.9 * n); ctx.shadowBlur = 10 * n; ctx.strokeStyle = n > 0.05 ? `rgb(${Math.round(110 + 145 * n)},${Math.round(58 + 60 * n)},${Math.round(42 - 10 * n)})` : '#6a3a2a'; ctx.lineWidth = Math.max(1.5, 0.14 * k); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.restore(); }
  }, { kieu: 'doan', ...(() => { const a = man([v.p[0] - 9, v.p[1], v.p[2]]), b = man([v.p[0] + 9, v.p[1], v.p[2]]); return { x1: a[0], y1: a[1], x2: b[0], y2: b[1], w: 2 * k }; })() });
  else if (kieu === 'bua') them(p[2] + 40, (ctx) => {
    const c0 = toi(rz([0, 0.45, 0])), c1 = toi(rz([0, 4.5, 0]));
    tru(ctx, [c0[0], c0[1]], [c1[0], c1[1]], Math.max(4, 0.36 * k), MAU_VTT.gomToi);
    hop(ctx, man, v.p, [1.8, 0.9, 0.9], MAU_VTT.kim, { quay, R });
  }, hopTron(p[0], p[1], 2.4 * k));
  else if (kieu === 'pin') them(p[2], (ctx) => {
    const a = toi([-1.5, 0, 0]), b = toi([1.5, 0, 0]), w = 1.44 * k;
    tru(ctx, [a[0], a[1]], [b[0], b[1]], w, MAU_VTT.pin);
    for (const x of [-1.6, 1.6]) { const c = toi([x, 0, 0]); ctx.fillStyle = sang(MAU_VTT.kim, 0.9); ctx.beginPath(); ctx.ellipse(c[0], c[1], 0.12 * k, w / 2, 0, 0, 2 * Math.PI); ctx.fill(); }
    const nut = toi([1.85, 0, 0]); ctx.fillStyle = sang(MAU_VTT.kim, 1.05); ctx.beginPath(); ctx.ellipse(nut[0], nut[1], 0.1 * k, 0.26 * k, 0, 0, 2 * Math.PI); ctx.fill();
  }, { kieu: 'doan', ...(() => { const a = toi([-1.7, 0, 0]), b = toi([1.9, 0, 0]); return { x1: a[0], y1: a[1], x2: b[0], y2: b[1], w: 1.5 * k }; })() });
  else if (kieu === 'den') them(p[2], (ctx) => {
    const c = toi([0, 0.25, 0]), r = 0.95 * k, sng = v.sang ?? 0, de = toi([0, -0.95, 0]);
    tru(ctx, [de[0], de[1] - 0.3 * k], [de[0], de[1] + 0.3 * k], 0.8 * k, MAU_VTT.kim);
    if (sng > 0.01) { const q = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], r * 2.4); q.addColorStop(0, hex(MAU_VTT.den, 0.7 * sng)); q.addColorStop(1, hex(MAU_VTT.den, 0)); ctx.fillStyle = q; ctx.beginPath(); ctx.arc(c[0], c[1], r * 2.4, 0, 2 * Math.PI); ctx.fill(); }
    const g = ctx.createRadialGradient(c[0] - r * 0.35, c[1] - r * 0.4, r * 0.05, c[0], c[1], r); g.addColorStop(0, 'rgba(255,255,255,0.8)'); g.addColorStop(0.7, sng > 0.01 ? hex('#fff3c4', 0.55) : 'rgba(236,242,246,0.35)'); g.addColorStop(1, 'rgba(170,185,198,0.45)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c[0], c[1], r, 0, 2 * Math.PI); ctx.fill(); ctx.strokeStyle = 'rgba(120,135,150,0.6)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.strokeStyle = sng > 0.01 ? '#ffb020' : '#5b5047'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(c[0], c[1] + 0.05 * k, 0.28 * k, Math.PI, 2 * Math.PI); ctx.stroke();
  }, hopTron(toi([0, 0.25, 0])[0], toi([0, 0.25, 0])[1], 1.05 * k));
  else if (kieu === 'cuc') them(p[2], (ctx) => hop(ctx, man, v.p, [0.25, 7, 3.2], MAU_VTT.kimToi, { R }), (() => { const a = man([v.p[0], v.p[1] - 3.5, v.p[2]]), b = man([v.p[0], v.p[1] + 3.5, v.p[2]]); return { kieu: 'doan', x1: a[0], y1: a[1], x2: b[0], y2: b[1], w: 1.6 * k }; })());
  else if (kieu === 'day') them(-1e6 + 1, (ctx) => { const pp = (v.pts || []).map(man); ctx.save(); ctx.strokeStyle = MAU_VTT.day; ctx.lineWidth = Math.max(2, 0.18 * k); ctx.lineJoin = ctx.lineCap = 'round'; ctx.beginPath(); pp.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.stroke(); ctx.restore(); },
    { kieu: 'duong', pts: (v.pts || []).map((q) => man(q).slice(0, 2)), w: Math.max(2, 0.18 * k) });
  else if (kieu === 'coc') {
    /* cốc: lớp sau (đáy, thân, nước) vẽ trước mọi hạt; lớp trước (vành, mép sáng) vẽ sau mọi hạt nhưng rất trong để hạt vẫn rõ */
    const r = v.r ?? 5, cao = v.cao ?? 8, nuoc = v.nuoc ?? 0.85, N = 48;
    const vong = (y) => { const pts = []; for (let i = 0; i <= N; i++) { const a = (i / N) * 2 * Math.PI; pts.push(man([v.p[0] + r * Math.cos(a), v.p[1] + y, v.p[2] + r * Math.sin(a)])); } return pts; };
    const day = vong(0), mieng = vong(cao), mat = vong(cao * nuoc);
    const duong = (ctx, pts) => { ctx.beginPath(); pts.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); };
    const bao = (pts) => pts.reduce((b, q) => [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[0]), Math.max(b[3], q[1])], [1e9, 1e9, -1e9, -1e9]);
    const all = bao([...day, ...mieng]);
    them(-1e6, (ctx) => {
      ctx.save();
      /* thân nước: từ đáy lên mặt nước */
      const xl = all[0], xr = all[2]; const g = ctx.createLinearGradient(xl, 0, xr, 0); g.addColorStop(0, hex(MAU_VTT.nuoc, 0.24)); g.addColorStop(0.4, hex(MAU_VTT.nuoc, 0.12)); g.addColorStop(1, hex(MAU_VTT.nuoc, 0.26));
      ctx.fillStyle = g; duong(ctx, [...day.slice(0, N / 2 + 1), ...mat.slice(0, N / 2 + 1).reverse()]); ctx.fill();
      duong(ctx, mat); ctx.fillStyle = hex(MAU_VTT.nuoc, 0.18); ctx.fill(); ctx.strokeStyle = hex('#7fb9dc', 0.55); ctx.lineWidth = 1.2; ctx.stroke();
      /* thân thuỷ tinh phía sau, đáy */
      duong(ctx, day); ctx.strokeStyle = 'rgba(120,140,155,0.45)'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.restore();
    }, { kieu: 'hop', l: all[0], t: all[1], r: all[2], b: all[3] }, -1);
    them(1e6, (ctx) => {
      ctx.save(); ctx.strokeStyle = 'rgba(110,130,148,0.55)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(day[N / 2][0], day[N / 2][1]); ctx.lineTo(mieng[N / 2][0], mieng[N / 2][1]); ctx.moveTo(day[0][0], day[0][1]); ctx.lineTo(mieng[0][0], mieng[0][1]); ctx.stroke();
      duong(ctx, mieng); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2.2; ctx.stroke(); ctx.strokeStyle = 'rgba(110,130,148,0.5)'; ctx.lineWidth = 1; ctx.stroke();
      /* mép sáng dọc thân phía trước */
      const a = man([v.p[0] - r * 0.72, v.p[1] + cao * 0.12, v.p[2] + r * 0.69]), b = man([v.p[0] - r * 0.72, v.p[1] + cao * 0.9, v.p[2] + r * 0.69]);
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.restore();
    }, { kieu: 'duong', pts: mieng.map((q) => q.slice(0, 2)), w: 2.2 }, 1);
  }
  return ra;
}
