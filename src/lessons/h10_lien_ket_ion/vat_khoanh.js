// VẬT THẬT CỦA NĂM KHOẢNH KHẮC CHEM10-02 (LOGIC_FINAL_MO_HINH_HAT mục 4.9, chủ 12/12 "có kiẻu cấu trúc cốc hay gì đó bên canh nữa"). Thuần tính: chạy được bằng node.
// Mỗi khoảnh khắc là một cảnh vật thật cỡ người (đơn vị cm, trục three: x phải, y lên, z về phía người xem; mặt đất y = 0) đặt bên trái vùng ③,
//   cạnh bong bóng phóng to. Vật dựng bằng Blender (tools/dung_hat_vat_glb.py) xuất GLB vào assets/models/h10_lien_ket_ion/; 2D dùng ảnh Cycles render từ
//   CHÍNH cảnh này, cùng máy quay (cam), nên 2D và 3D trùng chỗ. Blender đọc bảng này qua xuat_vat.mjs (không gõ toạ độ hai nơi).
// Mỗi vật: { id, glb, p, quay: [0, yaw, nghiêng] độ, s, tt: { trạng thái }, dich, xoayZ, co } — dich/xoayZ/co là chuyển động lúc chạy (búa hạ, muối rơi, muối tan).
// Trạng thái (cùng nghĩa ở three và Blender): nen.chay (nến chảy, 0..1), nen.bep (nến bị búa ép bẹp), bep.nong (cuộn nung đỏ), den.sang, coc.nuoc (0/1),
//   muoi_vo.vo (hai nửa tách dọc mặt). Số nhiệt độ chỉ lấy ở NHIET (stemlabs); hình vật là bai_tu_dat.
import { NHIET } from './du_lieu_hat.js';

const kep = (x) => Math.max(0, Math.min(1, x));
const em = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
export const GOC_VAT = '../../../assets/models/h10_lien_ket_ion/'; /* so với kit/hat/ (nơi nạp GLB) */
export const GOC_ANH = '../../../assets/hat/vat2d/'; /* ảnh Cycles 2D, so với kit/hat/ */
/* Chiều cao các vật (cm, s = 1), cùng số với tools/dung_hat_vat_glb.py */
export const CAO = { muoi_hat: 1, nen: 7, bep: 1.6, coc: 8, bua: 7.7 };

/* Máy quay và khung ảnh từng cảnh (tiLe = rộng / cao của khung vật, ảnh 2D render đúng tỉ lệ này) */
export const CANH_VAT = {
  k1: { tiLe: 1, cam: { yaw: 22, pitch: 26, dist: 19, tam: [-0.6, 2.2, 0], fov: 30 } },
  k2: { tiLe: 2.1, cam: { yaw: 0, pitch: 22, dist: 20.5, tam: [0, 3.3, 0], fov: 30 } }, /* khung rộng, máy gần: bếp, muối, nến to hơn ở bố cục hai bong bóng */
  k3: { tiLe: 1.45, cam: { yaw: 0, pitch: 18, dist: 29, tam: [0.2, 4.5, 0], fov: 30 } },
  k4: { tiLe: 1.3, cam: { yaw: 14, pitch: 22, dist: 31, tam: [-0.6, 3.6, 0], fov: 30 } },
  k5: { tiLe: 0.82, cam: { yaw: 18, pitch: 16, dist: 31, tam: [0, 6.4, 0], fov: 30 } },
};
/* Khung ảnh 2D cần render cho mỗi vật: trạng thái nào (tt) ở các mốc nào; 2D trộn hai ảnh gần nhất theo trạng thái đang chạy */
export const ANH_2D = {
  k1: { muoi: {} },
  k2: { bep: { tt: 'nong', moc: [0, 1] }, muoi: {}, nen: { tt: 'chay', moc: [0, 0.5, 1] } },
  k3: { muoi: { tt: 'vo', moc: [0, 1] }, nen: { tt: 'bep', moc: [0, 1] }, bua: {} },
  k4: { coc: { tt: 'nuoc', moc: [0, 1] }, dong: {}, cucA: {}, cucB: {}, pin: {}, den: { tt: 'sang', moc: [0, 1] }, day: {} },
  k5: { coc: {}, muoi: {} },
};
/* Thứ tự vẽ lớp 2D (xa trước): lớp sau che lớp trước; cốc thuỷ tinh vẽ sau tinh thể để tinh thể nằm trong cốc */
export const LOP_2D = {
  k1: ['muoi'], k2: ['bep', 'muoi', 'nen'], k3: ['nen', 'muoi', 'bua'],
  k4: ['den', 'day', 'pin', 'dong', 'cucA', 'cucB', 'coc'], k5: ['muoi', 'coc'],
};

/* Vị trí đặt gốc (trạng thái nghỉ) của các vật — Blender render ảnh 2D ở đúng chỗ này */
const K1 = { s: 3.45, muoi: [0, 0, 0] };
const K2 = { muoi: [-2.7, CAO.bep, 0.6], nen: [2.9, CAO.bep, -0.2] };
const S3 = 2.5; /* cạnh hạt muối K3 (cm) */
const K3 = { muoi: [-3.2, 0, 0.6], nen: [3.4, 0, 0], nang: 2.6 };
const K4 = { coc: [3.4, 0, 0], pin: [-4.6, 0.72, 2.4], den: [-4.4, 0, -2.6] };
const K5 = { coc: [0, 0, 0], tren: [0.3, 9.6, 0.3], day: [0.1, 0.3, 0.1], s: 3.35 };
export const VI_TRI = { k1: K1, k2: K2, k3: K3, k4: K4, k5: K5 };

/* ---------- K1 · Nét dẫn bắt đầu trên bậc trên cùng của hạt muối ---------- */
export function vatK1() {
  return { canh: 'k1', cot: true,
    canCanh: { anh: GOC_ANH + 'k1_muoi_0.webp', ten: 'Hình lập phương' },
    ...CANH_VAT.k1, lop2d: LOP_2D.k1, anh2d: ANH_2D.k1, ds: [
    { id: 'muoi', glb: 'muoi_hat', p: K1.muoi, quay: [0, -10, 0], s: K1.s },
  ], soi: [[0, K1.s * 1.105, 0]] };
}
/* ---------- K2 đun nóng: hạt muối và cây nến cạnh nhau trên bếp điện. Tc: nhiệt độ đang chạy (°C) ---------- */
export function trangThaiVatK2(Tc) {
  const [P0, P1] = String(NHIET.nongChayParaffin).split('–').map(Number);
  const chay = Tc < P0 ? 0 : Tc >= P1 ? 1 : 0.15 + 0.85 * (Tc - P0) / (P1 - P0); /* 46 °C sáp mềm, 68 °C chảy hết */
  return { chay: kep(chay), nong: kep((Tc - NHIET.nangC) / (NHIET.nongChayNaCl - NHIET.nangC)) * 0.85 + 0.15 };
}
export function vatK2(Tc) {
  const st = trangThaiVatK2(Tc);
  return { canh: 'k2', ...CANH_VAT.k2, lop2d: LOP_2D.k2, anh2d: ANH_2D.k2, ds: [
    { id: 'bep', glb: 'bep', p: [0, 0, 0], quay: [0, 0, 0], s: 1, tt: { nong: st.nong } },
    { id: 'muoi', glb: 'muoi_hat', p: K2.muoi, quay: [0, 24, 0], s: 2.3 },
    { id: 'nen', glb: 'nen', p: K2.nen, quay: [0, 0, 0], s: 1, tt: { chay: st.chay } },
  ], soi: [[K2.muoi[0], K2.muoi[1] + 2.3, K2.muoi[2]], [K2.nen[0], K2.nen[1] + CAO.nen * (1 - 0.62 * st.chay) - 0.7, K2.nen[2] + 0.9]] };
}
/* ---------- K3 gõ búa: muối và nến; búa hạ xuống vật đang gõ. muoi, nen: tiến độ gõ 0..1 ---------- */
/* Búa hạ trong 0–25 % của cú gõ, nhấc lên từ 30 %; tiến độ 0 hoặc 1 (đã gõ xong) thì búa nghỉ phía trên vật vừa gõ */
export function buaK3({ muoi = 0, nen = 0, dang = 'muoi' } = {}) {
  const t = dang === 'nen' ? nen : muoi, dich = dang === 'nen' ? K3.nen : K3.muoi;
  const dinh = dang === 'nen' ? CAO.nen * (1 - 0.45 * em(kep(nen / 0.6))) : S3 * CAO.muoi_hat;
  const ha = t > 0 && t < 1 ? em(kep(t / 0.25)) : 0, nhac = t > 0.3 && t < 1 ? em(kep((t - 0.3) / 0.3)) : 0, len = K3.nang * (1 - ha + nhac);
  return { p: [dich[0], dich[1] + dinh + len, dich[2]], xoay: -14 + 10 * ha - 10 * nhac };
}
export function vatK3({ muoi = 0, nen = 0, dang = 'muoi' } = {}) {
  const b = buaK3({ muoi, nen, dang }), vo = em(kep((muoi - 0.7) / 0.3)), bep = em(kep((nen - 0.1) / 0.5));
  const neo = [K3.muoi[0], K3.muoi[1] + S3 * CAO.muoi_hat + K3.nang, K3.muoi[2]]; /* chỗ búa nghỉ (ảnh 2D render ở đây) */
  return { canh: 'k3', ...CANH_VAT.k3, lop2d: LOP_2D.k3, anh2d: ANH_2D.k3, ds: [
    { id: 'muoi', glb: vo > 0.001 ? 'muoi_vo' : 'muoi_hat', glb2d: 'muoi_vo', p: K3.muoi, quay: [0, 20, 0], s: S3, tt: { vo } },
    { id: 'nen', glb: 'nen', p: K3.nen, quay: [0, 0, 0], s: 1, tt: { bep } },
    { id: 'bua', glb: 'bua', p: neo, quay: [0, 0, -14], s: 1, dich: [b.p[0] - neo[0], b.p[1] - neo[1], b.p[2] - neo[2]], xoayZ: b.xoay + 14 },
  ], soi: [[K3.muoi[0], K3.muoi[1] + S3, K3.muoi[2] + 0.2], [K3.nen[0], K3.nen[1] + CAO.nen * (1 - 0.45 * bep) - 1.2, K3.nen[2] + 0.9]] };
}
/* ---------- K4 pin, dây, bóng đèn, cốc: muối rắn (đèn tắt) hoặc nước muối (đèn sáng) ---------- */
export function vatK4({ dd = 0 } = {}) {
  return { canh: 'k4', ...CANH_VAT.k4, lop2d: LOP_2D.k4, anh2d: ANH_2D.k4, ds: [
    { id: 'coc', glb: 'coc', p: K4.coc, quay: [0, 0, 0], s: 0.86, tt: { nuoc: dd >= 0.5 ? 1 : 0 } },
    { id: 'dong', glb: 'dong_muoi', p: K4.coc, quay: [0, 0, 0], s: 1, an: dd >= 0.5 },
    { id: 'cucA', glb: 'dien_cuc', p: [K4.coc[0] - 1.25, 0.6, 0], quay: [0, 0, 0], s: 1 },
    { id: 'cucB', glb: 'dien_cuc', p: [K4.coc[0] + 1.25, 0.6, 0], quay: [0, 0, 0], s: 1 },
    { id: 'pin', glb: 'pin', p: K4.pin, quay: [0, -10, 0], s: 1 },
    { id: 'den', glb: 'den', p: K4.den, quay: [0, 0, 0], s: 1, tt: { sang: dd >= 0.5 ? 1 : 0 } },
    { id: 'day', glb: 'day_k4', p: [0, 0, 0], quay: [0, 0, 0], s: 1 },
  ], soi: [[K4.coc[0], 2.6, 0.4]] };
}
/* Đầu dây (cực pin, chân đèn, đỉnh điện cực) cho Blender nối dây day_k4: cùng chỗ với các vật trên */
export const DAU_DAY_K4 = { pinAm: [K4.pin[0] - 2.7, K4.pin[1], K4.pin[2] - 0.45], pinDuong: [K4.pin[0] + 2.75, K4.pin[1], K4.pin[2] + 0.5], denA: [K4.den[0] - 0.7, 0.55, K4.den[2] + 0.6], denB: [K4.den[0] + 0.7, 0.55, K4.den[2] + 0.6], cucA: [K4.coc[0] - 1.25, 8.6, 0], cucB: [K4.coc[0] + 1.25, 8.6, 0] };
/* ---------- K5 cốc nước: tinh thể muối lơ lửng trên miệng cốc, kéo thả vào cốc; tan dần theo số lượt nước kéo ---------- */
export function vatK5({ do: tDo = 0, tan = 0 } = {}) {
  const e = em(kep(tDo)), p = K5.tren.map((v, i) => v + (K5.day[i] - v) * e), co = 1 - 0.32 * kep(tan);
  const s = K5.s * co, goc = [p[0] + 0.5 * s, p[1] + s, p[2] + 0.5 * s]; /* đỉnh khối (ion góc bị kéo ra trước) */
  return { canh: 'k5', ...CANH_VAT.k5, lop2d: LOP_2D.k5, anh2d: ANH_2D.k5, ds: [
    { id: 'coc', glb: 'coc', p: K5.coc, quay: [0, 0, 0], s: 1, tt: { nuoc: 1 } },
    { id: 'muoi', glb: 'muoi_hat', p: K5.tren, quay: [0, -14, 0], s: K5.s, dich: [p[0] - K5.tren[0], p[1] - K5.tren[1], p[2] - K5.tren[2]], co },
  ], soi: [goc], keo: { tu: K5.tren, toi: K5.day, do: tDo } };
}
