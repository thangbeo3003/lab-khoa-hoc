/* MÔ HÌNH HOÁ HỌC bài CHEM10-17 · Xác định chất oxi hoá, chất khử: Fe với CuSO₄ và với H₂SO₄ loãng.
   Hàm thuần không phụ thuộc DOM, dùng chung cho cảnh 2D/3D, chip, ô đọc, bảng số liệu và kiểm thử node.
   Mọi con số và nguồn dẫn ghi đầy đủ ở facts.md cùng thư mục. */

export const EPS = 1e-9;
export const GIAY_MOI_PHUT = 60;
export const ELECTRON_MOI_FE = 2;

/* Hằng số khoa học phổ thông (khoa_hoc) */
export const M_FE = 55.85;
export const M_CU = 63.55;
export const M_H2 = 2.016;
export const V_MOL_25 = 24.79;

/* Lượng chất, nồng độ và thời gian của bài (bai_tu_dat) */
export const M0_FE_G = 0.50;
export const N0_FE = (M0_FE_G / M_FE) * 1000;
export const SO_DINH_MOI_DIA = 1;

export const V_TIEN_HANH = 3.0;
export const DRAW_TIEN_HANH = 1.5;
export const V_SAT_HACH = 4.0;
export const DRAW_SAT_HACH = 2.0;

export const CONC_CU_THAP = 0.10;
export const CONC_CU_CAO = 0.20;
export const MUC_CONC_CU = [CONC_CU_THAP, CONC_CU_CAO];

export const CONC_AC_THAP = 0.25;
export const CONC_AC_CAO = 0.50;
export const MUC_CONC_AC = [CONC_AC_THAP, CONC_AC_CAO];

export const TG_TH_NGAN = 3;
export const TG_TH_DAI = 6;
export const MUC_TG_TIEN_HANH = [TG_TH_NGAN, TG_TH_DAI];

export const MUC_TG_SAT_HACH = [2, 5, 8];

export const K_CU = 0.50;
export const K_H2 = 0.40;
export const THOI_LUONG_THUC = 4.0;
export const WASTE_ML = 100;

/* Phương trình hiển thị */
export const EQ_CUSO4 = 'Fe + CuSO₄ → FeSO₄ + Cu';
export const EQ_H2SO4 = 'Fe + H₂SO₄ → FeSO₄ + H₂↑';

/* Bảng màu và tham số hiển thị / nhịp giao diện (bai_tu_dat) */
export const MAU = {
  cu10: '#58b6ee',
  cu20: '#2f8fd8',
  cu10Hex: 0x58b6ee,
  cu20Hex: 0x2f8fd8,
  fe2: '#cfe6cf',
  khongMau: '#dcecf5',
  dinhFe: '#6e7379',
  lopCuDo: '#b5552e',
  banCu: '#087b91',
  banAc: '#c2410c',
};

export const HIEN_THI = {
  mCuPhuKinMg: 25.42,
  bubblesAc25: 0.30,
  bubblesAc50: 0.60,
  bubblesSauDung25: 0.12,
  bubblesSauDung50: 0.22,
  opacityCu: 0.62,
  opacityFe2: 0.48,
  opacityAc: 0.36,
  nongDoFe2ChuanAc: 0.50,
  phaFe2ToiDaAc: 0.72,
  giuCanCanh: 1.6,
  nhipDongHoMs: 190,
  nhipOdocGiay: 0.12,
  nguongXoayCam: 0.08,
  toastGiay: 5.5,
  toastSayGiay: 5.5,
  toastMarkGiay: 5.5,
  henAnhNho1Ms: 500,
  henAnhNho2Ms: 1500,
  henAnhNhoVaoMs: 350,
  toiDaDongBang: 12,
  ketThucDu: 1.005,
};

/* Thông số bố trí phòng 3D và gợi ý thứ tự trái → phải của món riêng trên bàn (bai_tu_dat) */
export const BO_TRI = {
  topPhong: 0x1b1e21,
  dimPhong: 0.72,
  mauGhe: 0x4b5563,
  ghe1: [-2.2, 5.2],
  ghe2: [2.3, 4.6],
  cayAo: [-22.0, -17.6],
  ryCayAo: 0.5,
  xeDay: [18.6, -17.2],
  ryXeDay: -0.2,
  overview: { target: [0, 2.5, -3.5], w: 29.0, h: 19.0, el: 22, az: 0, fov: 40, maxDist: 80, cy: 0.5 },
  banCuAt: [-9.0, -5.9],
  banAcAt: [9.0, -5.9],
  viewBan: { target: [0, 1.05, 0.25], w: 8.0, h: 2.9, el: 25, az: -4 },
  loTraiAt: [-2.4, -0.85],
  loPhaiAt: [-1.5, -0.85],
  diaFeAt: [-0.8, 1.3],
  kepAt: [-0.3, 1.45],
  dongHoAt: [0.6, 1.05],
  loOngRef: 1,
  loOngExp: 3,
};

/* Tập 4 đề mục tiêu cho bước 4 Sát hạch trên 4,0 mL dung dịch CuSO₄ (bai_tu_dat) */
export const DE_SAT_HACH = [
  { id: 'd0', minMg: 12.0, maxMg: 13.5, khoangChu: '12,0–13,5 mg' },
  { id: 'd1', minMg: 15.0, maxMg: 16.5, khoangChu: '15,0–16,5 mg' },
  { id: 'd2', minMg: 31.0, maxMg: 32.5, khoangChu: '31,0–32,5 mg' },
  { id: 'd3', minMg: 50.0, maxMg: 51.5, khoangChu: '50,0–51,5 mg' },
];

export const CH4_SAI = 'Chưa đúng. Bấm Làm lại để thử đề mới.';

const HOAN_VI_4 = [
  [0, 1, 2, 3], [0, 1, 3, 2], [0, 2, 1, 3], [0, 2, 3, 1], [0, 3, 1, 2], [0, 3, 2, 1],
  [1, 0, 2, 3], [1, 0, 3, 2], [1, 2, 0, 3], [1, 2, 3, 0], [1, 3, 0, 2], [1, 3, 2, 0],
  [2, 0, 1, 3], [2, 0, 3, 1], [2, 1, 0, 3], [2, 1, 3, 0], [2, 3, 0, 1], [2, 3, 1, 0],
  [3, 0, 1, 2], [3, 0, 2, 1], [3, 1, 0, 2], [3, 1, 2, 0], [3, 2, 0, 1], [3, 2, 1, 0],
];

const HASH_MUL = 2654435761;
const SEED_MOD = 100000;
const SEED_CONG = 17;

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export function fmtSo(x, d = 2) {
  const n = Number(x) || 0;
  const p = 10 ** d;
  const r = ((n < 0 ? -1 : 1) * Math.round(Math.abs(n) * p + EPS)) / p;
  return r.toFixed(d).replace('.', ',');
}

/* Màu xanh lam ban đầu của dung dịch CuSO₄ theo nồng độ */
export function mauCuBanDau(conc) {
  return Math.abs(conc - CONC_CU_CAO) < 1e-6 ? MAU.cu20 : MAU.cu10;
}

/* Pha tuyến tính hai mã màu hex theo hệ số k trong [0, 1] */
export function phaMauHex(hexA, hexB, k) {
  const t = clamp(k, 0, 1);
  const parse = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const a = parse(hexA);
  const b = parse(hexB);
  return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

/* Mức phủ lớp Cu đỏ lên đinh Fe trong [0, 1] tính từ khối lượng Cu đã bám (mg) */
export function doPhuCu(mCuMg) {
  if (!(mCuMg > 0)) return 0;
  return clamp(Math.sqrt(mCuMg / HIEN_THI.mCuPhuKinMg), 0, 1);
}

/* Mô hình phản ứng Fe + CuSO₄ → FeSO₄ + Cu (tỉ lệ mol 1 : 1, 2e trao đổi cho mỗi CuSO₄) */
export function phanUngCuSO4(conc, vMl, phut, coFe = true) {
  const tPhut = Math.max(0, phut);
  const nCu0 = conc * vMl;
  const nPu = coFe ? Math.min(N0_FE, nCu0, K_CU * conc * tPhut) : 0;
  const conCu = Math.max(0, nCu0 - nPu);
  const conFe = N0_FE - nPu;
  const nElectron = ELECTRON_MOI_FE * nPu;
  const mCuMg = nPu * M_CU;
  const mFeTanMg = nPu * M_FE;
  const cCuCon = vMl > EPS ? conCu / vMl : 0;
  const cFe2 = vMl > EPS ? nPu / vMl : 0;
  /* Ion SO₄²⁻ không tham gia quá trình oxi hoá – khử nên nồng độ giữ nguyên bằng conc (S24) */
  const cSO4 = conc;
  const tyLePhu = nCu0 > EPS ? clamp(nPu / nCu0, 0, 1) : 0;
  const hetCu = coFe && nCu0 > EPS && conCu <= EPS;
  const mauDd = phaMauHex(mauCuBanDau(conc), MAU.fe2, tyLePhu);
  const opacityDd = HIEN_THI.opacityCu + (HIEN_THI.opacityFe2 - HIEN_THI.opacityCu) * tyLePhu;
  const coatK = coFe ? doPhuCu(mCuMg) : 0;
  return {
    conc,
    vMl,
    phut: tPhut,
    coFe,
    nCu0,
    nPu,
    conCu,
    conFe,
    nElectron,
    mCuMg,
    mFeTanMg,
    cCuCon,
    cFe2,
    cSO4,
    tyLePhu,
    hetCu,
    mauDd,
    opacityDd,
    coatK,
  };
}

/* Mô hình phản ứng Fe + H₂SO₄ → FeSO₄ + H₂↑ (tỉ lệ mol 1 : 1, 2e trao đổi cho mỗi H₂) */
export function phanUngH2SO4(conc, vMl, phut, coFe = true) {
  const tPhut = Math.max(0, phut);
  const nAc0 = conc * vMl;
  const nPu = coFe ? Math.min(N0_FE, nAc0, K_H2 * conc * tPhut) : 0;
  const conAc = Math.max(0, nAc0 - nPu);
  const conFe = N0_FE - nPu;
  const nElectron = ELECTRON_MOI_FE * nPu;
  const vH2Ml = nPu * V_MOL_25;
  const mH2Mg = nPu * M_H2;
  const mFeTanMg = nPu * M_FE;
  const cHPlusCon = vMl > EPS ? (ELECTRON_MOI_FE * conAc) / vMl : 0;
  const cFe2 = vMl > EPS ? nPu / vMl : 0;
  const cSO4 = conc;
  const dangSui = coFe && conAc > EPS && tPhut > 0;
  const kMau = clamp((cFe2 / HIEN_THI.nongDoFe2ChuanAc) * HIEN_THI.phaFe2ToiDaAc, 0, HIEN_THI.phaFe2ToiDaAc);
  const mauDd = phaMauHex(MAU.khongMau, MAU.fe2, kMau);
  const opacityDd = HIEN_THI.opacityAc + (HIEN_THI.opacityFe2 - HIEN_THI.opacityAc) * kMau;
  const tyLeFeCon = clamp(conFe / N0_FE, 0, 1);
  return {
    conc,
    vMl,
    phut: tPhut,
    coFe,
    nAc0,
    nPu,
    conAc,
    conFe,
    nElectron,
    vH2Ml,
    mH2Mg,
    mFeTanMg,
    cHPlusCon,
    cFe2,
    cSO4,
    dangSui,
    mauDd,
    opacityDd,
    tyLeFeCon,
  };
}

/* Hoán vị của khối q (tính lặp O(1) ngăn xếp) sao cho phần tử đầu của khối q luôn khác phần tử cuối của khối q - 1 */
function hoanViKhoi(q) {
  let hv = HOAN_VI_4[(Math.imul(1, HASH_MUL) >>> 0) % HOAN_VI_4.length];
  for (let k = 1; k <= q; k++) {
    const cuoiTruoc = hv[3];
    const goc = HOAN_VI_4[(Math.imul(k + 1, HASH_MUL) >>> 0) % HOAN_VI_4.length];
    hv = goc[0] !== cuoiTruoc ? goc : [goc[1], goc[2], goc[3], goc[0]];
  }
  return hv;
}

/* Tạo seed khởi đầu theo phiên mở bài (không cố định hằng số) */
export function seedPhien() {
  return (Date.now() % SEED_MOD) + SEED_CONG;
}

/* Ánh xạ seed sang 1 trong 4 đề Sát hạch: hai seed liên tiếp luôn khác đề, không lặp bậc 1 */
export function mucTieu(seed = 0) {
  const s = Math.max(0, Math.floor(Number(seed) || 0));
  const q = Math.floor(s / DE_SAT_HACH.length);
  const r = s % DE_SAT_HACH.length;
  const hv = hoanViKhoi(q);
  return DE_SAT_HACH[hv[r]];
}

/* Kiểm tra tổ hợp (conc, tgPhut) trên 4,0 mL dung dịch CuSO₄ có trúng mục tiêu của seed không */
export function datMucTieu(conc, tgPhut, seed) {
  const kq = phanUngCuSO4(conc, V_SAT_HACH, tgPhut, true);
  const de = mucTieu(seed);
  return kq.mCuMg >= de.minMg - EPS && kq.mCuMg <= de.maxMg + EPS;
}

/* Câu hỏi động của bước 4 Sát hạch theo seed đang mở (không lộ đáp án) */
export function cauHoiSatHach(seed) {
  return `Sát hạch trên ${fmtSo(V_SAT_HACH, 1)} mL dung dịch CuSO₄: hãy chọn nồng độ và thời gian để thu được ${mucTieu(seed).khoangChu} Cu đỏ bám trên đinh Fe.`;
}

/* Trạng thái màu bằng chữ ngắn trên chip và bảng số liệu cho bàn cuso4 */
export function trangThaiMauCu(kq) {
  if (!kq.coFe || kq.nPu <= EPS) return 'giữ màu xanh lam';
  if (kq.hetCu) return 'lục nhạt (hết Cu²⁺)';
  return 'xanh nhạt đi';
}
