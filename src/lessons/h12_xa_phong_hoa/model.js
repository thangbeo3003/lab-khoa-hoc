// Mô hình hoá học thuần của bài CHEM12-08: Xà phòng hoá chất béo.
// Không chạm DOM; toàn bộ hằng số và nguồn đối chiếu với facts.md và thiet_ke_bai/CHEM12-08.md.

import { molarMass, equation } from '../../chem/formula.js';

export { equation };

/* Khối lượng mol (g/mol) tính trực tiếp từ kho công thức chung (nguồn: khoa_hoc) */
export const M_OIL = molarMass('C57H104O6');   /* 885,453 g/mol: triolein (C₁₇H₃₃COO)₃C₃H₅ */
export const M_NAOH = molarMass('NaOH');       /* 39,997 g/mol: sodium hydroxide */
export const M_SOAP = molarMass('C18H33O2Na'); /* 304,450 g/mol: sodium oleate C₁₇H₃₃COONa */
export const M_GLY = molarMass('C3H8O3');      /* 92,094 g/mol: glycerol C₃H₅(OH)₃ */

/* Hệ số tỉ lệ mol phản ứng (C₁₇H₃₃COO)₃C₃H₅ + 3NaOH → 3C₁₇H₃₃COONa + C₃H₅(OH)₃ (nguồn: khoa_hoc) */
export const TY_LE_KIEM = 3;
export const TY_LE_XA_PHONG = 3;
export const TY_LE_GLYCEROL = 1;

/* Khối lượng riêng (g/mL) và nồng độ chất béo nguyên chất (mmol/mL) (nguồn: khoa_hoc) */
export const D_OIL = 0.915;
export const D_NACL_BH = 1.20;
export const C_OIL = (D_OIL * 1000) / M_OIL; /* 1,033369 mmol/mL */

/* Nồng độ, thể tích, nhiệt độ và sức chứa dụng cụ (nguồn: bai_tu_dat) */
export const C_NAOH = 10.0;
export const V_NACL = 20.0;
export const V_NUOC_DC = 4.0;
export const V_NAOH_CAP_DC = 4.0;
export const V_OIL_B2 = 10.0;
export const V_OIL_B3 = 12.0;
export const T_PHONG = 25;
export const T_B2 = 85;
export const T_B3 = 75;
export const DRAW_ML = 2;
export const CAP_BOWL = 60;
export const WASTE_ML = 250;

/* Các mức lựa chọn khảo sát ở bước 2 và Sát hạch ở bước 3 (nguồn: bai_tu_dat) */
export const MUC_NAOH_B2 = [0, 2, 4, 6];
export const MUC_TG_B2 = [5, 15, 30];
export const MUC_NAOH_B3 = [2.5, 5, 8];
export const MUC_TG_B3 = [10, 20, 35];

/* Khối lượng riêng biểu kiến lớp xà phòng và tham số động học minh hoạ (nguồn: bai_tu_dat) */
export const D_SOAP = 0.92;
export const TAU_85 = 7.5;
export const CO_SO_NHIET = 2;
export const BUOC_NHIET = 10;
export const HE_SO_TOC_DO_NEN = 0.40;
export const HE_SO_TOC_DO_DU = 0.60;

/* Ngưỡng thị giác tách lớp trước và sau khi rót NaCl bão hoà (nguồn: bai_tu_dat) */
export const NGUONG_SET_DONG_NHAT = 75;
export const HE_SO_LOP_TRUOC_NACL = 0.7;
export const NGUONG_LOP_TRANG = 85;
export const TRAN_TY_LE_LOP = 0.85;

/* Tập 4 khoảng mục tiêu Sát hạch ở 75 °C, mỗi khoảng chỉ có duy nhất 1 cấu hình đạt (nguồn: bai_tu_dat) */
export const MUC_TIEU = [
  { id: 'A', lo: 65, hi: 70 },
  { id: 'B', lo: 76, hi: 81 },
  { id: 'C', lo: 84, hi: 88 },
  { id: 'D', lo: 91, hi: 96 },
];

/* Hệ số tua thời gian (phút/giây) để mọi lượt chạy ≤ 6,0 s thực theo CD9 (nguồn: bai_tu_dat) */
export const SPEED_B2 = {
  5: 2.5,
  15: 15 / 3.6,
  30: 5.0,
};

export const SPEED_B3 = {
  10: 4.0,
  20: 5.0,
  35: 35 / 6.0,
};

/* Mã màu, độ đục và hằng số hiển thị dùng chung cho giao_an.js và lesson.js (nguồn: bai_tu_dat) */
export const MAU = {
  nuoc: '#dcecf5',
  dau: '#ecc44b',
  dauHexSo: 0xecc44b,
  set: '#efe9d8',
  xaPhong: '#f4f1e6',
  ban: '#0f766e',
  duongCu: '#94a3b8',
};

export const DO_DUC = {
  nuoc: 0.52,
  dau: 0.88,
  dauTruoc: 0.90,
  set: 0.90,
  lopMin: 0.88,
  lopBienDo: 0.08,
  xaPhong: 0.96,
  tron: 0.85,
};

export const HIEN_THI = {
  yMaxDoThi: 100,
  yStepDoThi: 20,
  soDiemDoThi: 60,
  xDigits: 1,
  yDigits: 1,
  durKhuay: 2.0,
  closeupHold: 1.6,
  toastGiay: 5.5,
  toastSayGiay: 6.5,
  nhipOdocGiay: 0.1,
  toiDaDongBang: 12,
  mienSeedPhien: 9000,
};

export const EQ_XP = '(C₁₇H₃₃COO)₃C₃H₅ + 3NaOH → 3C₁₇H₃₃COONa + C₃H₅(OH)₃ (t°)';
export const EQ_DC = 'Chất béo + H₂O (không có NaOH, t°): không xảy ra phản ứng xà phòng hoá';
export const CH4_LOI = 'Chưa đúng. Bấm Làm lại để thử đề mới.';

const HASH_SEED = 0x9e3779b9;
const HASH_A = 0x85ebca6b;
const HASH_B = 0xc2b2ae35;

const clamp01 = (x) => Math.min(1, Math.max(0, x));

/* Hệ số nhiệt độ Van't Hoff so với mốc 85 °C */
export function heSoNhiet(T) {
  return Math.pow(CO_SO_NHIET, (T - T_B2) / BUOC_NHIET);
}

/* Tốc độ tua thời gian (phút/s) theo bước và thời gian đun đã chọn */
export function tocDoTua(laSatHach, tg) {
  const bang = laSatHach ? SPEED_B3 : SPEED_B2;
  return bang[tg] || (laSatHach ? SPEED_B3[20] : SPEED_B2[15]);
}

/* Tính cân bằng lượng chất, mức độ xà phòng hoá H (%) và tách lớp trước/sau khi thêm NaCl bão hoà */
export function xaPhongHoa(vNaOH, phut, T = T_B2, vOil = V_OIL_B2, daThemNaCl = true) {
  const vKiem = Math.max(0, Number(vNaOH) || 0);
  const tg = Math.max(0, Number(phut) || 0);
  const vDd = vKiem > 0 ? vKiem : V_NUOC_DC;
  const vTruoc = vOil + vDd;
  const vTong = vTruoc + (daThemNaCl ? V_NACL : 0);

  const mOilG = vOil * D_OIL;
  const nOil0 = vOil * C_OIL;
  const nNaOH0 = vKiem * C_NAOH;
  const nNaOHCan = TY_LE_KIEM * nOil0;
  const ratio = nNaOHCan > 0 ? nNaOH0 / nNaOHCan : 0;
  const hMax = Math.min(1, ratio);

  let hFrac = 0;
  let rate = 0;
  if (nNaOH0 > 0 && tg > 0) {
    rate = (Math.LN2 / TAU_85) * heSoNhiet(T) * (HE_SO_TOC_DO_NEN + HE_SO_TOC_DO_DU * ratio);
    hFrac = hMax * (1 - Math.exp(-rate * tg));
  }

  const h = hFrac * 100;
  const hMaxPct = hMax * 100;
  const nOilPu = nOil0 * hFrac;
  const nOilCon = nOil0 - nOilPu;
  const nSoap = TY_LE_XA_PHONG * nOilPu;
  const nGly = TY_LE_GLYCEROL * nOilPu;
  const nNaOHCon = nNaOH0 - nSoap;
  const mSoapG = (nSoap * M_SOAP) / 1000;
  const mGlyG = (nGly * M_GLY) / 1000;
  const vOilCon = vOil * (1 - hFrac);
  const vSoap = mSoapG / D_SOAP;

  const khongXaPhong = h <= 1e-6;
  const lopTrang = daThemNaCl && h >= NGUONG_LOP_TRANG;
  let vLop = 0;
  let kLop = 0;

  if (daThemNaCl) {
    vLop = vSoap + vOilCon;
    kLop = Math.min(TRAN_TY_LE_LOP, vLop / vTong);
  } else if (h >= NGUONG_SET_DONG_NHAT) {
    vLop = 0;
    kLop = 0;
  } else if (khongXaPhong) {
    vLop = vOilCon;
    kLop = Math.min(TRAN_TY_LE_LOP, vOilCon / vTruoc);
  } else {
    vLop = vOilCon * HE_SO_LOP_TRUOC_NACL;
    kLop = Math.min(TRAN_TY_LE_LOP, vLop / vTruoc);
  }

  return {
    vNaOH: vKiem,
    phut: tg,
    T,
    vOil,
    mOilG,
    daThemNaCl,
    vDd,
    vTruoc,
    vTong,
    nOil0,
    nNaOH0,
    nNaOHCan,
    ratio,
    rate,
    hFrac,
    h,
    hMax,
    hMaxPct,
    nOilPu,
    nOilCon,
    nSoap,
    nGly,
    nNaOHCon,
    mSoapG,
    mGlyG,
    vOilCon,
    vSoap,
    vLop,
    kLop,
    lopTrang,
    khongXaPhong,
  };
}

/* Pha tuyến tính hai mã màu hex #rrggbb theo hệ số k trong [0, 1] */
export function phaMauHex(hexA, hexB, k) {
  const t = clamp01(k);
  const kenh = (s, i) => parseInt(s.slice(1 + 2 * i, 3 + 2 * i), 16);
  return '#' + [0, 1, 2]
    .map((i) => Math.round(kenh(hexA, i) + (kenh(hexB, i) - kenh(hexA, i)) * t).toString(16).padStart(2, '0'))
    .join('');
}

/* Màu và độ đục của lớp nổi phía trên sau khi thêm NaCl bão hoà theo H (%) */
export function mauLopTren(h) {
  return phaMauHex(MAU.dau, MAU.xaPhong, clamp01(h / 100));
}

export function opLopTren(h) {
  return DO_DUC.lopMin + DO_DUC.lopBienDo * clamp01(h / 100);
}

/* Mảng điểm [t, H(t)] từ 0 tới tMax (phút) cho đồ thị RunGraph */
export function duongCong(vNaOH, tMax, T = T_B2, vOil = V_OIL_B2, nDiem = HIEN_THI.soDiemDoThi) {
  const n = Math.max(2, Math.round(nDiem));
  const out = [];
  for (let i = 0; i <= n; i += 1) {
    const t = (tMax * i) / n;
    out.push([t, xaPhongHoa(vNaOH, t, T, vOil, false).h]);
  }
  return out;
}

/* Kiểm tra bảng số liệu bước 2 đã đủ cả 3 cặp bằng chứng một yếu tố hay chưa */
export function duDieuKienB2(rows = []) {
  if (!Array.isArray(rows) || rows.length < 4) return false;
  /* (1) Có ít nhất 1 cặp đối chứng 0 mL NaOH (4 mL H₂O) và 4 mL NaOH 10 M chạy cùng thời gian đun */
  const coCapDoiChung = rows.some((a) => a.vNaOH === 0
    && rows.some((b) => b.vNaOH === V_NAOH_CAP_DC && b.tg === a.tg));
  if (!coCapDoiChung) return false;

  const coKiem = rows.filter((r) => r.vNaOH > 0);
  /* (2) Có ít nhất 1 cặp cùng lượng NaOH > 0 nhưng khác thời gian đun */
  const coKhacTg = coKiem.some((a, i) => coKiem.slice(i + 1).some((b) => a.vNaOH === b.vNaOH && a.tg !== b.tg));
  if (!coKhacTg) return false;

  /* (3) Có ít nhất 1 cặp cùng thời gian đun nhưng khác lượng NaOH > 0 */
  const coKhacNaOH = coKiem.some((a, i) => coKiem.slice(i + 1).some((b) => a.tg === b.tg && a.vNaOH !== b.vNaOH));
  return coKhacNaOH;
}

/* Băm 32-bit tất định chọn mục tiêu Sát hạch từ MUC_TIEU (không chia dư tuần tự seed % 4) */
export function bamMucTieuIdx(seed = 1) {
  let x = (Math.trunc(Number(seed) || 1) + HASH_SEED) >>> 0;
  x ^= x >>> 16;
  x = Math.imul(x, HASH_A) >>> 0;
  x ^= x >>> 13;
  x = Math.imul(x, HASH_B) >>> 0;
  x ^= x >>> 16;
  return (x >>> 0) % MUC_TIEU.length;
}

export function mucTieu(seed = 1) {
  return MUC_TIEU[bamMucTieuIdx(seed)];
}

export function seedMoi(seedCu = 1) {
  const goc = Math.max(1, Math.trunc(Number(seedCu) || 1));
  const idCu = mucTieu(goc).id;
  let s = goc + 1;
  while (mucTieu(s).id === idCu) s += 1;
  return s;
}

export function seedPhien() {
  return Math.floor(Math.random() * HIEN_THI.mienSeedPhien) + 1;
}

export function datDich(h, mt) {
  return !!mt && h >= mt.lo && h <= mt.hi;
}
