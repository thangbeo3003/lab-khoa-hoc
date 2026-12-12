// Mô hình hoá học thuần tính toán cho bài CHEM10-03: Nhiệt lượng kế — biến thiên enthalpy.
// Dùng chung cho cảnh 2D/3D, chip, ô đọc, đồ thị RunGraph, bảng số liệu và kiểm thử node.
// Mọi hằng số đều có dòng nguồn trong facts.md (cùng thư mục) và thiet_ke_bai/CHEM10-03.md mục 7.

import { molarMass, equation } from '../../chem/formula.js';

export { molarMass, equation };

// Khối lượng mol từ app/src/chem/formula.js (khoa_hoc)
export const M_NH4NO3 = molarMass('NH4NO3');
export const M_HCL = molarMass('HCl');
export const M_NAOH = molarMass('NaOH');
export const M_NACL = molarMass('NaCl');
export const M_H2O = molarMass('H2O');

// Hằng số nhiệt hoá học và độ tan (stemlabs + khoa_hoc)
export const C_HEAT = 4.18;
export const DH_NEUT = -55.8;
export const DH_NH4NO3 = 25.7;
export const DO_TAN_NH4NO3_0C = 118;
export const DFH_298 = {
  HClAq: -167.2,
  NaOHAq: -470.1,
  NaClAq: -407.3,
  H2OL: -285.8,
};

// Phương trình phản ứng (khoa_hoc)
export const EQ_TRUNG_HOA = 'HCl + NaOH → NaCl + H₂O';
export const EQ_THU_NHIET = 'NH₄NO₃(s) → NH₄⁺(aq) + NO₃⁻(aq)';

// Giả thiết vật lí và điều kiện thí nghiệm các bước (bai_tu_dat)
export const D_DD = 1.00;
export const F_LOSS_FOAM = 0;
export const F_LOSS_GLASS = 0.20;
export const T0_TH = 25.0;
export const T0_SH = 20.0;

export const V_NA_B2 = 50;
export const V_HCL_B2 = 50;
export const C_HCL = 2.0;
export const C_NA_REF = 0.5;
export const C_NA_EXP = [1.0, 2.0];
export const C_NA_ALL = [0.5, 1.0, 2.0];

export const V_H2O_B3 = 50;
export const M_SALT_REF = 0;
export const M_SALT_OPTS = [4, 8];

export const V_NA_B4 = 50;
export const V_HCL_B4 = 50;
export const C_NA_B4 = 2.0;

export const V_NA_B5 = 40;
export const V_HCL_OPTS = [30, 50, 70];
export const MUC_TIEU = [
  { id: 'A', lo: 25.6, hi: 26.3 },
  { id: 'B', lo: 27.2, hi: 28.0 },
  { id: 'C', lo: 29.3, hi: 30.1 },
];

// Động học đường cong T(t), thời lượng, cỡ chuẩn dụng cụ và hiển thị (bai_tu_dat)
export const WINDOW = 60;
export const SPEED = 12;
export const DUR_STIR = 2;
export const TAU_TH = 4.0;
export const TAU_TAN = 6.0;
export const K_COOL_GLASS = 0.012;

export const CAP_CUP = 250;
export const WASTE_ML = 300;
export const BEAKER_H = 1.0;
export const CYL_H = 1.6;
export const CYL_R = 0.17;
export const THERMO_AT = [0.08, 0.04, 0];

export const GRAPH_CFG = {
  yMin: 10,
  yMax: 45,
  yStep: 5,
  yUnit: '°C',
  xUnit: 's',
  yTitle: 'T (°C)',
  nPoints: 60,
};

export const MAU = {
  ddTrong: '#dcecf5',
  muoiTrang: 0xf4f6f8,
  banTrungHoa: '#087b91',
  banThuNhiet: '#0284c7',
  banLoaiCoc: '#c2410c',
  duongChinh: '#c2410c',
  duongDoiChung: '#6254f4',
  duongCu: '#087b91',
};

export const TINT_DD = {
  rot1: [0.15, 0.42],
  rot2: [0.20, 0.45],
  chay: [0.22, 0.45],
};

export const HIEN_THI = {
  toiDaDongBang: 6,
  toastGiay: 5.5,
  toastSayGiay: 6.5,
  nhipOdocGiay: 0.1,
  nhipDongHoMs: 190,
  closeupHold: 1.6,
  thumbMs: [1500, 4500, 400],
  camMoveDist: 0.08,
};

export const CH4_LOI = 'Chưa đúng. Bấm Làm lại để thử đề mới.';

// Cân bằng mol và nhiệt lượng phản ứng trung hoà HCl + NaOH → NaCl + H₂O
export function trungHoa(
  cNa,
  vNa = V_NA_B2,
  cHCl = C_HCL,
  vHCl = V_HCL_B2,
  T0 = T0_TH,
  fLoss = F_LOSS_FOAM,
) {
  const nNa = (cNa * vNa) / 1000;
  const nHCl = (cHCl * vHCl) / 1000;
  const n = Math.min(nNa, nHCl);
  const m = (vNa + vHCl) * D_DD;
  const qLt = -n * DH_NEUT * 1000;
  const qDo = qLt * (1 - fLoss);
  const dT = m > 0 ? qDo / (m * C_HEAT) : 0;
  const tDinh = T0 + dT;
  const dHDo = n > 0 ? -(qDo / 1000) / n : 0;
  const saiSo = ((Math.abs(dHDo) - Math.abs(DH_NEUT)) / Math.abs(DH_NEUT)) * 100;
  const kCool = fLoss > 0 ? K_COOL_GLASS : 0;
  const tau = TAU_TH;
  const a = 1 / tau;
  const tPeak = kCool > 0 ? Math.log(a / kCool) / (a - kCool) : WINDOW;
  return { nNa, nHCl, n, m, qLt, qDo, dT, tDinh, dHDo, saiSo, kCool, tau, tPeak };
}

// Cân bằng mol và nhiệt lượng hoà tan NH₄NO₃(s) → NH₄⁺(aq) + NO₃⁻(aq)
export function hoaTanNH4NO3(
  mSalt,
  vWater = V_H2O_B3,
  T0 = T0_TH,
  fLoss = F_LOSS_FOAM,
) {
  if (mSalt <= 0) {
    return {
      n: 0,
      m: vWater * D_DD,
      qLt: 0,
      qDo: 0,
      dT: 0,
      tDinh: T0,
      dHDo: 0,
      saiSo: 0,
      kCool: 0,
      tau: TAU_TAN,
      tanHet: true,
    };
  }
  const n = mSalt / M_NH4NO3;
  const mNuoc = vWater * D_DD;
  const m = mNuoc + mSalt;
  const qLt = -n * DH_NH4NO3 * 1000;
  const qDo = qLt * (1 - fLoss);
  const dT = qDo / (m * C_HEAT);
  const tDinh = T0 + dT;
  const dHDo = -(qDo / 1000) / n;
  const saiSo = ((Math.abs(dHDo) - Math.abs(DH_NH4NO3)) / Math.abs(DH_NH4NO3)) * 100;
  const kCool = fLoss > 0 ? K_COOL_GLASS : 0;
  const tau = TAU_TAN;
  const tanHet = (mSalt / mNuoc) * 100 < DO_TAN_NH4NO3_0C;
  return { n, m, qLt, qDo, dT, tDinh, dHDo, saiSo, kCool, tau, tanHet };
}

// Nhiệt độ dung dịch tại thời điểm t (s)
export function nhietDoTai(kq, T0, t) {
  if (t <= 0 || !kq) return T0;
  if (kq.kCool <= 0) {
    return T0 + kq.dT * (1 - Math.exp(-t / kq.tau));
  }
  const a = 1 / kq.tau;
  const k = kq.kCool;
  const tPeak = Math.log(a / k) / (a - k);
  const gMax = Math.exp(-k * tPeak) - Math.exp(-a * tPeak);
  const g = Math.exp(-k * t) - Math.exp(-a * t);
  return T0 + kq.dT * (g / gMax);
}

// Chuỗi điểm [t, T(t)] từ 0 tới tMax cho đồ thị RunGraph
export function duongCong(kq, T0, tMax = WINDOW, nDiem = GRAPH_CFG.nPoints) {
  const capT = Math.max(0, Math.min(tMax, WINDOW));
  const steps = Math.max(1, Math.round((capT / WINDOW) * nDiem));
  const pts = [];
  for (let i = 0; i <= steps; i += 1) {
    const ti = (capT * i) / steps;
    pts.push([ti, nhietDoTai(kq, T0, ti)]);
  }
  return pts;
}

// Hàm băm 32-bit tất định chọn mục tiêu Sát hạch (không xen kẽ đều)
export function bam32(seed) {
  let h = Math.imul((Math.trunc(Number(seed)) | 0) ^ 0x9e3779b9, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

export function mucTieu(seed = 1) {
  const idx = bam32(seed) % MUC_TIEU.length;
  return MUC_TIEU[idx];
}

export function seedMoi(seedCu = 1) {
  const cuId = mucTieu(seedCu).id;
  let s = (Math.trunc(Number(seedCu)) || 1) + 1;
  if (s < 1) s = 1;
  while (mucTieu(s).id === cuId) s += 1;
  return s;
}

export function seedPhien() {
  return Math.floor(Math.random() * 9000) + 1;
}

export function datDich(tCuoi, mt) {
  return !!mt && tCuoi >= mt.lo && tCuoi <= mt.hi;
}
