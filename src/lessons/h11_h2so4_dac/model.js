// Mô hình hoá học cho bài CHEM11-03: Tính háo nước và tính oxi hoá của H₂SO₄ đặc (kèm nhận biết SO₄²⁻).
// Thuần tính toán, không phụ thuộc trình duyệt: chạy chung cho cảnh 2D/3D, chip, bảng số liệu và kiểm thử node.
// Mọi con số đều có dòng nguồn trong facts.md (cùng thư mục) và thiet_ke_bai/CHEM11-03.md mục 7.

import { molarMass, equation } from '../../chem/formula.js';

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smoothstep = (a, b, x) => {
  const k = clamp((x - a) / (b - a), 0, 1);
  return k * k * (3 - 2 * k);
};

// Pha màu hex tuyến tính cho quá trình đường hoá vàng → nâu → đen
export function mixHex(a, b, k) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const x = p(a), y = p(b), t = clamp(k, 0, 1);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

// Khối lượng mol chính xác từ app/src/chem/formula.js (khoa_hoc)
export const M_H2SO4 = molarMass('H2SO4');
export const M_H2O = molarMass('H2O');
export const M_SACC = molarMass('C12H22O11');
export const M_C = molarMass('C');
export const M_CO2 = molarMass('CO2');
export const M_SO2 = molarMass('SO2');
export const M_CU = molarMass('Cu');
export const M_CUSO4 = molarMass('CuSO4');
export const M_BASO4 = molarMass('BaSO4');
export const M_BACL2 = molarMass('BaCl2');
export const M_NA2SO4 = molarMass('Na2SO4');
export const M_NACL = molarMass('NaCl');

// Hằng số vật lí và dung dịch (stemlabs + khoa_hoc)
export const D_A98 = 1.84;
export const D_A70 = 1.61;
export const D_A10 = 1.07;
export const D_W = 1.00;
export const C_W = 4.18;
export const DH_DIL = 96000;
export const V_M = 24.79;
export const DROP_ML = 0.05;
export const T_REF = 25.0;
export const T_SOI_NUOC = 100.0;

// Tham số bàn 1 · pha (bai_tu_dat)
export const CAP_COC = 250;
export const V_NUOC_PHA = 50.0;
export const V_ACID_PHA = 5.0;
export const V_NUOC_SAI = 1.5;
export const TY_LE_ACID_MAT = 0.20;
export const HE_SO_NHIET_PHA = 3.5;
export const T_KHOI_SAI = 32.0;
export const T_MAT_SAI = 108.0;
export const TY_LE_THOI_GIAN_SOI = 0.2;
export const WINDOW_PHA = 30;
export const WINDOW_PHA_SAI = 5;
export const SPEED_PHA_DUNG = 10;
export const SPEED_PHA_SAI = 2;
export const DUR_KHUAY = 2;
export const WASTE_ML_PHA = 300;
export const WASTE_ML = 200;

// Tham số bàn 2 · duong (bai_tu_dat, trong khoảng STEMLabs 5–20 g đường, 1–10 mL acid)
export const CAP_COC_DUONG = 500;
export const M_DUONG_G = 10.0;
export const V_ACID_DUONG = 10.0;
export const F_OX = 0.05;
export const WINDOW_DUONG = 120;
export const SPEED_DUONG = 30;

// Tham số bàn 3 · cu (bai_tu_dat)
export const GIOT_ACID_CU = 20;
export const V_ACID_CU = GIOT_ACID_CU * DROP_ML;
export const M_CU_G = 0.100;
export const NHIET_CU_BAT_BUOC = 95;
export const NHIET_CU_CAO = 120;
export const ALPHA_95 = 0.70;
export const T_HET_120 = 45;
export const WINDOW_CU = 60;
export const SPEED_CU = 15;

// Tham số bàn 4 · so4 và bàn 5 · sat (bai_tu_dat; nồng độ BaCl₂ và HCl bằng chem/data.js)
export const V_MAU_SO4 = 2.0;
export const C_MAU_SO4 = 0.10;
export const GIOT_BA_SO4 = 10;
export const C_BACL2 = 0.50;
export const GIOT_HCL_SO4 = 10;
export const C_HCL = 1.0;
export const WINDOW_TUA = 1.0;

export const V_MAU_SAT = 1.5;
export const C_MAU_SAT = 0.20;
export const GIOT_QUY_SAT = 3;
export const GIOT_BA_SAT = 14;

export const CONG_THUC = { H2SO4: 'H₂SO₄', Na2SO4: 'Na₂SO₄', NaCl: 'NaCl' };
export const NHAN_SAT = ['H2SO4', 'Na2SO4', 'NaCl'];

export const MAU = {
  nuoc: '#dcecf5',
  duong: '#f7f7f2',
  vang: '#d9a441',
  nau: '#5c3317',
  den: '#1c1d21',
  vangNau70: '#b98b42',
  xanhCu: '#58b6ee',
  tuaTrang: '#f1f1ee',
  quyDo: '#d64545',
  quyTim: '#8a5ad6',
};

export const HIEN_THI = {
  toiDaDongBang: 6,
  toastGiay: 5.5,
  toastSayGiay: 6.5,
  nhipOdocGiay: 0.1,
  nhipDongHoMs: 190,
  closeupHold: 1.6,
};

// Phương trình cân bằng tự kiểm từ formula.js
export const EQ = {
  pha: 'H₂SO₄(l) + nH₂O → H₂SO₄·nH₂O (ΔH_dil ≈ −96 kJ/mol)',
  duong: `${equation(['C12H22O11'], ['C', 'H2O']).text} · ${equation(['C', 'H2SO4'], ['CO2', 'SO2', 'H2O'], { CO2: '↑', SO2: '↑' }).text}`,
  cu: 'Cu + 2H₂SO₄(đặc, nóng) → CuSO₄ + SO₂↑ + 2H₂O',
  so4: equation([{ f: 'Ba', q: 2 }, { f: 'SO4', q: -2 }], ['BaSO4'], { BaSO4: '↓' }).text,
};

export const CH4_LOI = 'Chưa đúng. Bấm Làm lại để thử đề mới.';

// ---------- Bàn 1: Pha loãng H₂SO₄ đặc ----------
export function phaLoang(thuTu, t = 0) {
  const mAcidDd = V_ACID_PHA * D_A98;
  const mAcid = mAcidDd * 0.98;
  const nAcid = mAcid / M_H2SO4;
  const mDd = V_NUOC_PHA * D_W + mAcidDd;
  const Q = nAcid * DH_DIL;
  const dTMax = Q / (mDd * C_W);
  const cPct = (mAcid / mDd) * 100;

  if (thuTu === 'sai') {
    const p = clamp(t / WINDOW_PHA_SAI, 0, 1);
    const mLoc = V_NUOC_SAI * D_W + TY_LE_ACID_MAT * mAcidDd;
    const qLoc = TY_LE_ACID_MAT * nAcid * DH_DIL;
    const dTLyThuyet = qLoc / (mLoc * C_W);
    const T = T_REF + (T_KHOI_SAI - T_REF) * p;
    const tMat = T_REF + (T_MAT_SAI - T_REF) * Math.min(1, p / TY_LE_THOI_GIAN_SOI);
    const nguyHiem = tMat >= T_SOI_NUOC;
    return {
      thuTu: 'sai', T, tMat, dT: T - T_REF, dTLyThuyet,
      nAcidMmol: nAcid * 1000, mDd, cPct, nguyHiem, soiBong: nguyHiem,
    };
  }

  const p = clamp(t / WINDOW_PHA, 0, 1);
  const k = (1 - Math.exp(-HE_SO_NHIET_PHA * p)) / (1 - Math.exp(-HE_SO_NHIET_PHA));
  const T = T_REF + dTMax * k;
  return {
    thuTu: 'dung', T, tMat: T, dT: T - T_REF, dTMax,
    nAcidMmol: nAcid * 1000, mDd, cPct, nguyHiem: false, soiBong: false,
  };
}

// ---------- Bàn 2: Than hoá đường saccharose ----------
export function thanHoa(conc, t = 0) {
  const nSacc = M_DUONG_G / M_SACC;
  const nCTot = 12 * nSacc;
  const p = clamp(t / WINDOW_DUONG, 0, 1);

  if (conc === 10) {
    return {
      conc, p, mau: MAU.nuoc, kMau: 0, kThan: 0, bot: 0,
      nSaccMmol: nSacc * 1000, nCMmol: 0, nSo2Mmol: 0, trangThai: 'không hoá than',
    };
  }
  if (conc === 70) {
    return {
      conc, p, mau: MAU.vangNau70, kMau: 0.65 * p, kThan: 0, bot: 0.04 * p,
      nSaccMmol: nSacc * 1000, nCMmol: 0, nSo2Mmol: 0, trangThai: 'ngả vàng nâu',
    };
  }

  // H₂SO₄ 98 %: vàng → nâu → đen, sinh khí và hơi nước đẩy cột than phồng trồi khỏi miệng cốc
  const kThan = smoothstep(0.25, 1.0, p);
  const nCOx = F_OX * nCTot * kThan;
  const nSo2Mmol = 2 * nCOx * 1000;
  let mau;
  if (p < 0.2) mau = mixHex(MAU.duong, MAU.vang, p / 0.2);
  else if (p < 0.45) mau = mixHex(MAU.vang, MAU.nau, (p - 0.2) / 0.25);
  else if (p < 0.6) mau = mixHex(MAU.nau, MAU.den, (p - 0.45) / 0.15);
  else mau = MAU.den;

  const bot = p > 0.22 ? clamp(Math.sin(Math.PI * clamp((p - 0.22) / 0.78, 0, 1)) * 0.9 + 0.15 * kThan, 0, 1) : 0;
  return {
    conc: 98, p, mau, kMau: clamp(p * 1.4, 0, 1), kThan, bot,
    nSaccMmol: nSacc * 1000, nCMmol: (nCTot - nCOx) * 1000, nSo2Mmol,
    trangThai: kThan >= 0.98 ? 'cột than trồi khỏi miệng cốc' : kThan > 0.05 ? 'đang phồng' : 'đang chuyển màu',
  };
}

// ---------- Bàn 3: Cu + H₂SO₄ đặc nóng ----------
export function dongAcid(conc, temp, t = 0) {
  const nCu = M_CU_G / M_CU;
  const nAcid98 = (V_ACID_CU * D_A98 * 0.98) / M_H2SO4;
  const vSo2Max = nCu * V_M * 1000;

  if (conc !== 98 || temp <= T_REF) {
    return {
      conc, temp, alpha: 0, vSo2Ml: 0, mCuConG: M_CU_G,
      nCuSo4Mmol: 0, nAcidDuMmol: conc === 98 ? nAcid98 * 1000 : (V_ACID_CU * D_A10 * 0.10 / M_H2SO4) * 1000,
      kXanh: 0, bot: 0,
    };
  }

  let alpha = 0;
  if (temp === NHIET_CU_BAT_BUOC) alpha = ALPHA_95 * clamp(t / WINDOW_CU, 0, 1);
  else if (temp >= NHIET_CU_CAO) alpha = clamp(t / T_HET_120, 0, 1);

  const nPu = nCu * alpha;
  const bot = alpha < 0.995 ? (temp >= NHIET_CU_CAO ? 1.0 : 0.7) : 0.08;
  return {
    conc: 98, temp, alpha,
    vSo2Ml: vSo2Max * alpha,
    mCuConG: M_CU_G * (1 - alpha),
    nCuSo4Mmol: nPu * 1000,
    nAcidDuMmol: (nAcid98 - 2 * nPu) * 1000,
    kXanh: alpha,
    bot: t > 0 ? bot : 0,
  };
}

// ---------- Bàn 4 (so4) và Bàn 5 (sat): Nhận biết SO₄²⁻ ----------
export function thuSulfate(chat, vMauMl, cMauM, giotBa, cBaM = C_BACL2, giotHcl = 0) {
  const nSo4 = (chat === 'H2SO4' || chat === 'Na2SO4') ? vMauMl * cMauM : 0;
  const nBa = giotBa * DROP_ML * cBaM;
  const nBaSo4 = Math.min(nSo4, nBa);
  const mBaSo4Mg = nBaSo4 * M_BASO4;
  const vTongMl = vMauMl + (giotBa + giotHcl) * DROP_ML;
  const coTua = nBaSo4 > 1e-6;
  return {
    chat, nSo4Mmol: nSo4, nBaMmol: nBa, nBaDuMmol: Math.max(0, nBa - nBaSo4),
    nBaSo4Mmol: nBaSo4, mBaSo4Mg, tanTrongHcl: false, coTua, vTongMl,
  };
}

// ---------- Xáo đề và chấm Sát hạch bước 6 (bàn sat) ----------
export const HOAN_VI = [
  ['H2SO4', 'Na2SO4', 'NaCl'],
  ['H2SO4', 'NaCl', 'Na2SO4'],
  ['Na2SO4', 'H2SO4', 'NaCl'],
  ['Na2SO4', 'NaCl', 'H2SO4'],
  ['NaCl', 'H2SO4', 'Na2SO4'],
  ['NaCl', 'Na2SO4', 'H2SO4'],
];

export function xaoIdx(seed) {
  let h = (Math.floor(Number(seed) || 0) + 0x9e3779b9) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) % HOAN_VI.length;
}

export function xao(seed) {
  const p = HOAN_VI[xaoIdx(seed)];
  return { X: p[0], Y: p[1], Z: p[2] };
}

export function nextSeed(seed) {
  const cur = xaoIdx(seed);
  let s = Math.floor(Number(seed) || 0) + 1;
  while (xaoIdx(s) === cur) s += 1;
  return s;
}

export function seedPhien() {
  return ((Date.now() & 0xffff) ^ Math.floor(Math.random() * 0x7fff)) + 1;
}

export function kiemNhan(chon, seed) {
  if (!chon || !chon.X || !chon.Y || !chon.Z) return false;
  const d = xao(seed);
  return chon.X === d.X && chon.Y === d.Y && chon.Z === d.Z;
}

export function thuMauAn(chat, daQuy, daBa) {
  const vTong = V_MAU_SAT + (daQuy ? GIOT_QUY_SAT * DROP_ML : 0) + (daBa ? GIOT_BA_SAT * DROP_ML : 0);
  const kqBa = daBa ? thuSulfate(chat, V_MAU_SAT, C_MAU_SAT, GIOT_BA_SAT, C_BACL2, 0) : null;
  const laAcid = chat === 'H2SO4';
  const cH = laAcid ? (2 * V_MAU_SAT * C_MAU_SAT) / vTong : 0;
  const pH = laAcid ? -Math.log10(cH) : 7.0;
  const mauHex = daQuy ? (laAcid ? MAU.quyDo : MAU.quyTim) : MAU.nuoc;
  const mauQuy = daQuy ? (laAcid ? 'đỏ' : 'tím') : 'chưa nhỏ';
  const coTua = !!(kqBa && kqBa.coTua);
  const mBaSo4Mg = kqBa ? kqBa.mBaSo4Mg : 0;
  const hienTuong = !daQuy
    ? '1,5 mL'
    : !daBa
      ? (laAcid ? 'quỳ đỏ' : 'quỳ tím')
      : `${mauQuy}, ${coTua ? 'kết tủa trắng' : 'không tủa'}`;
  return { chat, vTongMl: vTong, cH, pH, mauHex, mauQuy, coTua, mBaSo4Mg, hienTuong };
}
