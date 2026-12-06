/* Mô hình hoá học thuần (không phụ thuộc DOM) cho bài CHEM11-01:
   Chuyển dịch cân bằng 2NO₂(g) ⇌ N₂O₄(g) và thuỷ phân CH₃COO⁻ + H₂O ⇌ CH₃COOH + OH⁻ theo nhiệt độ.
   Toàn bộ số liệu và nguồn ghi ở facts.md cùng thư mục. */

import { molarMass, equation } from '../../chem/formula.js';

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

/* ----- Hằng số vật lí và nhiệt động chuẩn ----- */
export const R = 8.314462618; /* J/(mol·K), khoa_hoc */
export const R_BAR = 0.08314462618; /* L·bar/(mol·K), khoa_hoc */
export const T_KELVIN = 273.15; /* K tại 0 °C, khoa_hoc */
export const T0 = 298.15; /* K tại 25 °C, khoa_hoc */
export const NHIET_DOI_CHUNG = 25; /* °C, stemlabs */

/* Cân bằng 2NO₂(g) ⇌ N₂O₄(g) */
export const DH_NO2_KJ = -57.23; /* kJ/mol, stemlabs */
export const DH_NO2 = DH_NO2_KJ * 1000; /* J/mol */
export const DFG_NO2 = 51.31; /* kJ/mol ở 25 °C, 1 bar, stemlabs */
export const DFG_N2O4 = 97.89; /* kJ/mol ở 25 °C, 1 bar, stemlabs */
export const DG_NO2_298 = (DFG_N2O4 - 2 * DFG_NO2) * 1000; /* -4730 J/mol */
export const KP_NO2_298 = Math.exp(-DG_NO2_298 / (R * T0)); /* ≈ 6,7400 */

/* Cân bằng thuỷ phân CH₃COO⁻ + H₂O ⇌ CH₃COOH + OH⁻ */
export const KW_298 = 1.0e-14; /* khoa_hoc */
export const KA_CH3COOH_298 = 1.754e-5; /* khoa_hoc */
export const KH_298 = KW_298 / KA_CH3COOH_298; /* ≈ 5,701e-10 */
export const DH_HYD_KJ = 56.25; /* kJ/mol, khoa_hoc */
export const DH_HYD = DH_HYD_KJ * 1000; /* J/mol */

/* Khối lượng mol từ formula.js (khoa_hoc) */
export const M_NO2 = molarMass('NO2');
export const M_N2O4 = molarMass('N2O4');
export const M_CH3COONA = molarMass('CH3COONa');
export const M_CH3COOH = molarMass('CH3COOH');
export const M_H2O = molarMass('H2O');

/* Phương trình đã kiểm cân bằng bằng formula.js */
export const PT_NO2 = equation(['NO2'], ['N2O4']);
export const PT_MUOI = equation([{ f: 'CH3COO', q: -1 }, 'H2O'], ['CH3COOH', { f: 'OH', q: -1 }]);
export const EQ_NO2 = '2NO₂(g) ⇌ N₂O₄(g) (ΔrH° = −57,23 kJ/mol < 0)';
export const EQ_MUOI = 'CH₃COO⁻ + H₂O ⇌ CH₃COOH + OH⁻ (ΔrH° > 0)';

/* ----- Thông số dụng cụ, lượng chất và thời gian (bai_tu_dat) ----- */
export const DROP_ML = 0.05; /* bằng DROP_ML của free/tubechem.js */
export const LUONG = {
  vNo2Ml: 15.0, /* thể tích lòng ống kín, khớp CABINET.tube.ml */
  n0No2Mmol: 1.0, /* tổng số mol quy về NO₂ bảo toàn trong ống kín */
  vMuoiMl: 3.0, /* thể tích dung dịch CH₃COONa có sẵn mỗi ống */
  cMuoiGoc: 0.50, /* nồng độ CH₃COONa ban đầu (M) */
  giotPP: 3, /* số giọt phenolphthalein nhỏ vào mỗi ống */
  vTongMuoiMl: 3.0 + 3 * DROP_ML, /* 3,15 mL */
  cMuoiSauPha: (3.0 * 0.50) / (3.0 + 3 * DROP_ML), /* 0,47619 M */
  cocThaiMl: 150, /* sức chứa cốc thải */
  caoCoc: 1.0, /* chiều cao cốc ngâm bath */
  mucNuocCoc: 0.55, /* mức nước fill trong cốc ngâm bath */
};

/* Nhiệt độ các bước */
export const MUC_NHIET_NO2 = [0, 50, 80]; /* bắt buộc: 0, 80; tự chọn: 50 */
export const BAT_BUOC_NO2 = [0, 80];
export const NHIET_NO2_MAC_DINH = 0;

export const MUC_NHIET_MUOI = [0, 60, 80]; /* bắt buộc: 60, 80; tự chọn: 0 */
export const BAT_BUOC_MUOI = [60, 80];
export const NHIET_MUOI_MAC_DINH = 60;

export const SAT_RANGE = {
  min: 5,
  max: 90,
  step: 5,
  def: NHIET_DOI_CHUNG,
  unit: '°C',
  act: 'Đặt',
  limit: '5–90 °C (tránh đóng băng hoặc sôi mạnh)',
};

/* Thời gian theo dõi (CD9: WINDOW / SPEED = 4,0 s ≤ 6,0 s thật) */
export const WINDOW = 60; /* s mô hình */
export const SPEED = 15; /* 4,0 s thật */
export const TAU = 12.0; /* hằng số thời gian truyền nhiệt (s) */
export const F_NORM = 1 - Math.exp(-WINDOW / TAU);

/* Tham số ánh xạ màu hiển thị (bai_tu_dat) */
export const MAU = {
  no2: '#7a260a', /* nâu đỏ NO₂ */
  hongPP: '#e0489a', /* hồng phenolphthalein, bằng INDICATOR.pp */
  khongMau: '#dcecf5', /* bằng CLEAR của tubechem.js */
  giotPP: '#f2f4f6', /* màu giọt chỉ thị khi nhỏ */
  banNo2: '#9a3412',
  banMuoi: '#be185d',
  banSat: '#087b91',
};

export const THANG_MAU = {
  cMaxNo2: 50.0, /* mM */
  muNo2: 0.62,
  kMauMin: 0.12,
  opNo2Nen: 0.30,
  opNo2Bien: 0.58,
  ohMaxUm: 100.0, /* µM */
  muHong: 0.65,
  kHongMin: 0.08,
  opHongNen: 0.34,
  opHongBien: 0.52,
};

export const HIEN_THI = {
  giuCanCanh: 1.5,
  nhipDongHoMs: 180,
  nhipOdocGiay: 0.18,
  toastGiay: 5.0,
  toastSayGiay: 4.5,
  toastMarkGiay: 4.5,
  henAnhNho1Ms: 500,
  henAnhNho2Ms: 1600,
  henAnhNhoVaoMs: 450,
  nguongXoayCam: 0.35,
  toiDaDongBang: 12,
  hoiCocNong: 0.32,
  mocHoiNongC: 50,
};

/* 3 khoảng mục tiêu phần mol NO₂ cho bước 4 Sát hạch (không trùng 0, 25, 50, 80 °C) */
export const MUC_TIEU = [
  { id: 'lanh', yMin: 18, yMax: 26 }, /* đạt ở 10 °C (20,0 %) và 15 °C (23,7 %) */
  { id: 'am', yMin: 40, yMax: 49 }, /* đạt ở 35 °C (41,3 %) và 40 °C (46,2 %) */
  { id: 'nong', yMin: 68, yMax: 76 }, /* đạt ở 65 °C (69,5 %) và 70 °C (73,5 %) */
];

/* ----- Các hàm tính nhiệt động và động học truyền nhiệt ----- */

export function kpNo2(tc) {
  const T = tc + T_KELVIN;
  return KP_NO2_298 * Math.exp((-DH_NO2 / R) * (1 / T - 1 / T0));
}

/* Cân bằng đẳng áp 2NO₂ ⇌ N₂O₄ ở áp suất cố định pBar (đối chiếu đáp số NV STEMLabs ở 1 bar) */
export function canBangDangAp(tc, pBar = 1.0) {
  const kp = kpNo2(tc);
  const y = (-1 + Math.sqrt(1 + 4 * kp * pBar)) / (2 * kp * pBar);
  const cNo2Mm = ((y * pBar) / (R_BAR * (tc + T_KELVIN))) * 1000;
  return { T: tc, kp, y, yPct: y * 100, cNo2Mm };
}

/* Cân bằng trong ống hàn kín đẳng tích (bảo toàn n(NO₂) + 2·n(N₂O₄) = n0) */
export function canBangOngKin(tc, n0 = LUONG.n0No2Mmol, vMl = LUONG.vNo2Ml) {
  const T = tc + T_KELVIN;
  const kp = kpNo2(tc);
  const kc = kp * R_BAR * T; /* L/mol (M⁻¹) */
  const c0 = n0 / vMl; /* mol/L (= mmol/mL) */
  const a = 2 * kc * c0;
  const alpha = (-1 + Math.sqrt(1 + 4 * a)) / (2 * a);
  const nNo2 = alpha * n0; /* mmol */
  const nN2o4 = 0.5 * (1 - alpha) * n0; /* mmol */
  const nTot = nNo2 + nN2o4; /* mmol */
  const y = nNo2 / nTot;
  const yPct = y * 100;
  const cNo2Mm = (nNo2 / vMl) * 1000; /* mM */
  const cN2o4Mm = (nN2o4 / vMl) * 1000; /* mM */
  const pBar = ((nTot * 1e-3) * R_BAR * T) / (vMl * 1e-3); /* bar */
  const kMau = clamp(Math.pow(cNo2Mm / THANG_MAU.cMaxNo2, THANG_MAU.muNo2), THANG_MAU.kMauMin, 1);
  const opNo2 = THANG_MAU.opNo2Nen + THANG_MAU.opNo2Bien * kMau;
  return { T: tc, kp, kc, alpha, nNo2, nN2o4, nTot, y, yPct, cNo2Mm, cN2o4Mm, pBar, kMau, opNo2 };
}

/* Nhiệt độ ống nghiệm tại thời điểm t khi ngâm vào cốc ở tBath (bắt đầu từ tRef = 25 °C) */
export function nhietTaiT(tRef, tBath, t) {
  const tClamped = clamp(t, 0, WINDOW);
  const f = (1 - Math.exp(-tClamped / TAU)) / F_NORM;
  return tRef + (tBath - tRef) * f;
}

export function trangThaiNo2(tBath, t) {
  const tc = nhietTaiT(NHIET_DOI_CHUNG, tBath, t);
  return canBangOngKin(tc);
}

/* Cân bằng thuỷ phân CH₃COO⁻ + H₂O ⇌ CH₃COOH + OH⁻ theo nhiệt độ */
export function thuyPhan(tc, c = LUONG.cMuoiSauPha, vMl = LUONG.vTongMuoiMl) {
  const T = tc + T_KELVIN;
  const kh = KH_298 * Math.exp((-DH_HYD / R) * (1 / T - 1 / T0));
  const oh = (-kh + Math.sqrt(kh * kh + 4 * kh * c)) / 2; /* mol/L */
  const ohUm = oh * 1e6; /* µM */
  const hPct = (oh / c) * 100;
  const nOhNmol = oh * vMl * 1e6; /* nmol */
  const kHong = clamp(Math.pow(ohUm / THANG_MAU.ohMaxUm, THANG_MAU.muHong), THANG_MAU.kHongMin, 1);
  const opHong = THANG_MAU.opHongNen + THANG_MAU.opHongBien * kHong;
  return { T: tc, kh, oh, ohUm, hPct, nOhNmol, kHong, opHong };
}

export function trangThaiMuoi(tBath, t) {
  const tc = nhietTaiT(NHIET_DOI_CHUNG, tBath, t);
  return thuyPhan(tc);
}

/* Tên màu phenolphthalein thống nhất một bộ chữ ở mọi nơi (HT10, Đ17) */
export function nhanMauHong(tc) {
  if (tc <= 10) return 'gần không màu';
  if (tc < 45) return 'hồng rất nhạt';
  if (tc < 70) return 'hồng rõ';
  return 'hồng đậm';
}

/* Nhãn so sánh màu khí NO₂ so với đối chứng 25 °C trong bảng số liệu bước 2 */
export function soSanhMauNo2(tc) {
  if (tc < NHIET_DOI_CHUNG) return 'nhạt hơn rõ';
  if (tc === NHIET_DOI_CHUNG) return 'bằng đối chứng';
  if (tc < 65) return 'đậm hơn rõ';
  return 'rất đậm';
}

/* ----- Khuôn chip thống nhất từng bàn: <vai> · <chất> · <trạng thái> ----- */
const fmt1 = (x) => Number(x).toFixed(1).replace('.', ',');

export function chipCoc(tc) {
  return tc === 0 ? 'H₂O · 0 °C (đá)' : `H₂O · ${Math.round(tc)} °C`;
}

export function chipOngNo2(vai, tc, daChay, yPct) {
  const dau = vai === 'ref' ? 'Đối chứng' : 'Thí nghiệm';
  if (!daChay) return `${dau} · NO₂/N₂O₄ · ${Math.round(tc)} °C`;
  return `${dau} · NO₂/N₂O₄ · ${Math.round(tc)} °C, ${fmt1(yPct)} %`;
}

export function chipOngMuoi(vai, trangThai, tc = NHIET_DOI_CHUNG) {
  const dau = vai === 'ref' ? 'Đối chứng' : 'Thí nghiệm';
  if (trangThai === 'ban_dau') return `${dau} · CH₃COONa · ${fmt1(LUONG.vMuoiMl)} mL`;
  return `${dau} · CH₃COONa · ${Math.round(tc)} °C, ${nhanMauHong(tc)}`;
}

/* ----- Xáo đề và chấm bước 4 Sát hạch (CH4, CH5, CH6) ----- */
export function seedPhien() {
  const t = Date.now() ^ Math.floor(Math.random() * 0x7fffffff);
  return (Math.abs(t) % 900000) + 1000;
}

export function xaoIdx(seed) {
  let h = ((Number(seed) || 1) + 0x9e3779b9) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) % MUC_TIEU.length;
}

export function mucTieu(seed) {
  return MUC_TIEU[xaoIdx(seed)];
}

export function nextSeed(seed) {
  const cur = xaoIdx(seed);
  let s = (Number(seed) || 1) + 1;
  while (xaoIdx(s) === cur) s += 1;
  return s;
}

export function kiemDich(nhietDat, seed) {
  const kq = canBangOngKin(nhietDat);
  const mt = mucTieu(seed);
  const dat = kq.yPct >= mt.yMin && kq.yPct <= mt.yMax;
  return { dat, yPct: kq.yPct, nhietDat, mt };
}

/* Các mốc đối chứng tính sẵn từ chính hàm mô hình */
export const MOC_NO2_25 = canBangOngKin(NHIET_DOI_CHUNG);
export const MOC_MUOI_25 = thuyPhan(NHIET_DOI_CHUNG);
