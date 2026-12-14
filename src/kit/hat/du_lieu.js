// BỘ MÁY DẠNG MÔ HÌNH HẠT · dữ liệu (LOGIC_FINAL_MO_HINH_HAT mục 7). Thuần tính toán, không DOM, không three: chạy được bằng node.
// Việc: kiểm bảng dữ liệu hạt của bài (L1, L7); đo góc, khoảng cách, số phối trí từ toạ độ (H1); Δχ và loại liên kết theo ngưỡng 0,4 / 1,7 (stemlabs, thẻ 10-02);
// chiếu trực giao theo góc máy quay mặc định: 2D và 3D cùng dùng một hàm chiếu nên hình 2D là hình chiếu của chính mô hình 3D (mục 3b).

import { MAU_E, MAU_QUE } from './mau_hat.js';

export const NGUON = ['sach', 'stemlabs', 'khoa_hoc', 'bai_tu_dat'];
/* Ngưỡng phân loại: Δχ < 0,4 không phân cực; 0,4 ≤ Δχ < 1,7 phân cực; Δχ ≥ 1,7 ion. Nguồn: stemlabs (thẻ 10-02, docs/research/hoa-hoc.md) */
export const NGUONG = { khongPhanCuc: 0.4, ion: 1.7 };
export const LOAI = {
  khong_phan_cuc: 'Cộng hoá trị không phân cực',
  phan_cuc: 'Cộng hoá trị phân cực',
  ion: 'Liên kết ion',
};

export const so = (x, d = 2) => Number(x).toFixed(d).replace('.', ',');
export const tru = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const cong = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const nhan = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const cham = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cheo = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const dai = (a) => Math.hypot(a[0], a[1], a[2]);
export const donVi = (a) => { const l = dai(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const khoangCach = (a, b) => dai(tru(a, b));

/* Góc tại B của ba điểm A–B–C, đơn vị độ */
export function goc(A, B, C) {
  const u = tru(A, B), v = tru(C, B);
  const c = Math.max(-1, Math.min(1, cham(u, v) / (dai(u) * dai(v))));
  return (Math.acos(c) * 180) / Math.PI;
}

/* Hiệu độ âm điện, làm tròn 2 chữ số như đáp số STEMLabs (Δχ = |χA − χB|) */
export function deltaChi(chi, a, b) {
  if (!(a in chi) || !(b in chi)) throw new RangeError(`Thiếu độ âm điện của ${a} hoặc ${b}`);
  return Math.round(Math.abs(chi[a] - chi[b]) * 100) / 100;
}
export function loaiLienKet(d) {
  if (d >= NGUONG.ion) return 'ion';
  if (d >= NGUONG.khongPhanCuc) return 'phan_cuc';
  return 'khong_phan_cuc';
}

/* Các hạt sát hạt i nhất: khoảng cách tâm không quá (1 + tol) lần khoảng cách nhỏ nhất. loc(j): chỉ xét hạt j thoả (ví dụ trái dấu) */
export function lanCan(hat, i, { tol = 0.05, loc = null } = {}) {
  const p = hat[i].p; let min = Infinity; const ds = [];
  hat.forEach((h, j) => { if (j === i || (loc && !loc(h, j))) return; const d = khoangCach(p, h.p); ds.push([j, d]); if (d < min) min = d; });
  return ds.filter(([, d]) => d <= min * (1 + tol)).map(([j]) => j);
}
export const soPhoiTri = (hat, i, o) => lanCan(hat, i, o).length;
/* Hạt gần tâm khối nhất (ion tâm của mạng) */
export function hatTam(hat) {
  const c = tamKhoi(hat); let best = 0, bd = Infinity;
  hat.forEach((h, i) => { const d = khoangCach(h.p, c); if (d < bd) { bd = d; best = i; } });
  return best;
}
export function tamKhoi(hat) {
  const s = hat.reduce((a, h) => cong(a, h.p), [0, 0, 0]);
  return nhan(s, 1 / Math.max(1, hat.length));
}
/* Cầu bao: tâm HỘP BAO (giữa mép trái–phải, trên–dưới, trước–sau, kể cả bán kính vẽ) và bán kính tới mép hạt xa nhất.
   Sửa 12/12: trước lấy trọng tâm các điểm, cảnh lệch một phía (tinh thể + mạch paraffin, khoảnh khắc có đèn sưởi, búa, pin) thì mô hình dạt khỏi tâm sân khấu (H7 đo tâm hộp bao) */
export function cauBao(diem) {
  if (!diem.length) return { c: [0, 0, 0], r: 0 };
  const lo = [0, 1, 2].map((i) => Math.min(...diem.map((h) => h.p[i] - (h.r || 0)))), hi = [0, 1, 2].map((i) => Math.max(...diem.map((h) => h.p[i] + (h.r || 0))));
  const c = [0, 1, 2].map((i) => (lo[i] + hi[i]) / 2); let r = 0;
  for (const h of diem) r = Math.max(r, khoangCach(h.p, c) + (h.r || 0));
  return { c, r };
}

/* Bóng đổ mềm dưới khối (2D và 3D cùng số): tâm dưới đáy khối 0,35 đơn vị, bán kính ngang = mép hạt xa trục đứng nhất × 1,15. Trả { tam, R } hoặc null */
export function bongKhoi(hat) {
  if (!hat || !hat.length) return null;
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity, y0 = Infinity;
  for (const h of hat) { const r = h.r ?? 0.4; x0 = Math.min(x0, h.p[0]); x1 = Math.max(x1, h.p[0]); z0 = Math.min(z0, h.p[2]); z1 = Math.max(z1, h.p[2]); y0 = Math.min(y0, h.p[1] - r); }
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; let R = 0;
  for (const h of hat) R = Math.max(R, Math.hypot(h.p[0] - cx, h.p[2] - cz) + (h.r ?? 0.4));
  return { tam: [cx, y0 - 0.35, cz], R: R * 1.15 };
}
export const coBongKhoi = (kieu, bong = true) => bong && (kieu === 'cau_que' || kieu === 'cau_dac');
/* Cầu bao canh theo HÌNH CHIẾU ở góc máy `cam` (12/12): tâm = giữa mép trái–phải, trên–dưới trên màn (và trước–sau), đổi về toạ độ cảnh.
   Mô hình nhìn chéo (ngẩng 25°) thì tâm hộp bao 3D chiếu ra không nằm giữa khung chiếu; canh theo hình chiếu thì khung bao trên màn ở đúng giữa (H7) */
export function cauBaoChieu(diem, cam = {}) {
  if (!diem.length) return { c: [0, 0, 0], r: 0 };
  const t = trucMay(cam), ax = [t.phai, t.len, t.truoc];
  const q = diem.map((h) => ax.map((a) => cham(h.p, a)));
  const mid = [0, 1, 2].map((i) => (Math.min(...q.map((v, k) => v[i] - (diem[k].r || 0))) + Math.max(...q.map((v, k) => v[i] + (diem[k].r || 0)))) / 2);
  const c = [0, 1, 2].map((j) => mid[0] * ax[0][j] + mid[1] * ax[1][j] + mid[2] * ax[2][j]); let r = 0;
  for (const h of diem) r = Math.max(r, khoangCach(h.p, c) + (h.r || 0));
  return { c, r };
}

/* Kiểm bảng dữ liệu hạt của bài (L1, L7). bang = { nguon: {khoá: 'stemlabs'|…}, hat: [{id, el, p:[x,y,z]}], lien: [{a, b, kieu}] } → danh sách lỗi (rỗng = đạt) */
const KIEU_LIEN = ['don', 'doi', 'ba', 'ion', 'hydro', 'mang']; /* mang: que ô mạng nối hai ion kề trong tinh thể kiểu cầu–que (chốt 11/12) */
export function kiemBang(bang) {
  const loi = [], ids = new Set();
  for (const [k, v] of Object.entries(bang.nguon || {})) if (!NGUON.includes(String(v).split(' ')[0])) loi.push(`Số "${k}" có nguồn lạ: ${v}`);
  for (const h of bang.hat || []) {
    if (!h.id || ids.has(h.id)) loi.push(`Hạt trùng hoặc thiếu id: ${h.id}`);
    ids.add(h.id);
    if (!h.el) loi.push(`Hạt ${h.id} thiếu nguyên tố`);
    if (!Array.isArray(h.p) || h.p.length !== 3 || !h.p.every(Number.isFinite)) loi.push(`Hạt ${h.id} có toạ độ hỏng`);
  }
  for (const l of bang.lien || []) {
    if (!ids.has(l.a) || !ids.has(l.b)) loi.push(`Liên kết ${l.a}–${l.b} trỏ tới hạt không có`);
    if (!KIEU_LIEN.includes(l.kieu)) loi.push(`Liên kết ${l.a}–${l.b} có kiểu lạ: ${l.kieu}`);
  }
  return loi;
}

/* NỀN SÂN KHẤU HẠT: một nền duy nhất, KHÔNG GIAN SÁNG (chủ 11/12 chọn "A sáng", LOGIC_FINAL mục 4.0, 5): xám rất nhạt trung tính, không bàn, không đế, không tường.
   Tham số cũ &nen=toi, &kieu=ban trên URL bị lờ đi. Màu hạt, que, electron lấy ở kit/hat/mau_hat.js */
export const NEN = { bg: '#e7ebee', vong: '#8794a0', e: MAU_E.thuong, que: MAU_QUE };

/* MÁY QUAY: góc mặc định của từng cảnh { yaw, pitch } (độ). Máy 3D đặt ở hướng `truoc` và nhìn về tâm; 2D chiếu trực giao lên mặt phẳng (phai, len).
   Cùng một hàm cho cả hai mode: đổi góc ở đây thì cả hai đổi theo (H2). */
export function trucMay({ yaw = 0, pitch = 0 } = {}) {
  const y = (yaw * Math.PI) / 180, p = (pitch * Math.PI) / 180;
  return {
    phai: [Math.cos(y), 0, -Math.sin(y)],
    len: [-Math.sin(y) * Math.sin(p), Math.cos(p), -Math.cos(y) * Math.sin(p)],
    truoc: [Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p)],
  };
}
/* Chiếu một điểm: [x màn (phải dương), y màn (lên dương), độ sâu (gần máy lớn hơn)] */
export const chieu = (p, truc) => [cham(p, truc.phai), cham(p, truc.len), cham(p, truc.truoc)];
