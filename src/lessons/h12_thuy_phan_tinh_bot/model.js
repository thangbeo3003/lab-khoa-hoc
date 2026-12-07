/* MÔ HÌNH HOÁ HỌC · CHEM12-15 · Thuỷ phân tinh bột (Hoá 12 · Chương 2 · Bài 6 · tr. 29).
   Tệp hàm thuần (không đụng DOM): tính mức độ thuỷ phân theo nhiệt độ và thời gian, mol các chất trên ống gốc
   và phần trích 1/3, màu dung dịch khi đun, màu thử I₂, trung hoà H₂SO₄ bằng NaOH dư, tạo và hoà tan Cu(OH)₂,
   xáo hoán vị và chấm gán nhãn bước 5 Sát hạch. Mọi con số dẫn nguồn trong facts.md. */

import { molarMass, equation } from '../../chem/formula.js';

export const DROP_ML = 0.05;
export const SPEED = 160;
export const PHUT_SANG_GIAY = 60;

export const C_TB = 0.12;
export const V_GOC = 3.0;
export const GIOT_ACID_GOC = 12;
export const C_ACID = 0.5;
export const SO_PHAN_TRICH = 3;
export const V_GOC_SAU_ACID = +(V_GOC + GIOT_ACID_GOC * DROP_ML).toFixed(4); /* 3,60 mL */
export const V_TRICH = +(V_GOC_SAU_ACID / SO_PHAN_TRICH).toFixed(4); /* 1,20 mL */

export const C_I2 = 0.01;
export const C_KI_TRONG_I2 = 0.1;
export const GIOT_I2_B2 = 3;
export const GIOT_I2_SH = 4;

export const C_NAOH = 1.0;
export const GIOT_NAOH = 10;
export const C_CUSO4 = 0.1;
export const GIOT_CUSO4 = 10;

export const V_SH = 1.5;
export const C_SH = 0.10;
export const PPT_MAX = 0.55;
export const MOL_CUOH2_CHUAN = +(GIOT_CUSO4 * DROP_ML * C_CUSO4).toFixed(6); /* 0,050 mmol */

export const NHIET_PHONG = 25;
export const MUC_NHIET = [60, 80, 95];
export const MUC_PHUT = [4, 8, 16];
export const NHIET_MAC_DINH = 80;
export const PHUT_MAC_DINH = 4;
export const CHUAN_B1 = { nhiet: 80, tg: 16 };
export const T12 = { 60: 16, 80: 4, 95: 2 };

export const H_SH = { chua: 0, mot_phan: 0.45, xong: 1 };
export const NHAN_SH = {
  chua: 'Chưa thuỷ phân',
  mot_phan: 'Thuỷ phân một phần',
  xong: 'Hết tinh bột',
};
export const DS_SAT_HACH = [
  { key: 'chua', label: NHAN_SH.chua },
  { key: 'mot_phan', label: NHAN_SH.mot_phan },
  { key: 'xong', label: NHAN_SH.xong },
];

export const NGUONG_MAT_XANH_TIM = 0.9;
export const NGUONG_XANH_TIM_DAM = 0.2;
export const NGUONG_XANH_TIM = 0.35;
export const NGUONG_TIM_DO = 0.65;
export const NGUONG_HO_GOC = 0.01;
export const NGUONG_TAN_NHIEU = 0.75;

export const WASTE_ML = 150;
export const CAO_COC = 1.0;
export const MUC_NUOC_COC = 0.55;

export const MAU_HO_TB = '#e8eef3';
export const MAU_TRONG = '#dcecf5';
export const MAU = {
  hoTb: MAU_HO_TB,
  trong: MAU_TRONG,
  xanhTimRatDam: '#1e2550',
  xanhTimDam: '#272566',
  xanhTim: '#382c72',
  timDo: '#7d3966',
  nauTimNhat: '#9b4f56',
  vangNauNhat: '#d4b46a',
  iodLo: '#9a3412',
  cuso4: '#58b6ee',
  cuoh2: '#5aa9d6',
  phucNhat: '#689be0',
  phucVua: '#3c78d6',
  phucDam: '#2f6fd0',
  banDun: '#087b91',
  banIod: '#6d28d9',
  banSp: '#0f766e',
};

export const HIEN_THI = {
  giuCanCanhS: 1.6,
  thoiGianHienMauS: 1.5,
  thoiGianLacS: 1.5,
  thoiGianOnDinhS: 1.5,
  doDucHo: 0.42,
  doDucTrong: 0.36,
  doDucIod: 0.86,
  doDucIodNhat: 0.62,
  doDucKetTua: 0.52,
  doDucPhuc: 0.78,
  hoiCocNong: 0.22,
  nhipDongHoMs: 190,
  nhipOdocGiay: 0.12,
  toastGiay: 5.5,
  toastSayGiay: 6.0,
  henAnhNho1Ms: 1500,
  henAnhNho2Ms: 4500,
  henAnhNhoVaoMs: 400,
  nguongXoayCam: 0.08,
  toiDaDongBang: 12,
};

export const M_C6H10O5 = molarMass('C6H10O5');
export const M_C6H12O6 = molarMass('C6H12O6');
export const M_CUOH2 = molarMass('Cu(OH)2');
export const M_PHUC_CU = molarMass('(C6H11O6)2Cu');

export const PT_MAT_XICH = equation(['C6H10O5', 'H2O'], ['C6H12O6']);
export const PT_TRUNG_HOA = equation(['H2SO4', 'NaOH'], ['Na2SO4', 'H2O']);
export const PT_TAO_CUOH2 = equation(['CuSO4', 'NaOH'], ['Cu(OH)2', 'Na2SO4'], { 'Cu(OH)2': '↓' });
export const PT_TAN_CUOH2 = equation(['C6H12O6', 'Cu(OH)2'], ['(C6H11O6)2Cu', 'H2O']);

export const EQ_B1 = '(C₆H₁₀O₅)ₙ + nH₂O → nC₆H₁₂O₆ (H⁺, t°)';
export const EQ_B2 = 'Hồ tinh bột + I₂ → phức màu xanh tím';
export const EQ_B3 = `${PT_TRUNG_HOA.text} · ${PT_TAO_CUOH2.text} · ${PT_TAN_CUOH2.text}`;

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const parseHex = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/* Nội suy tuyến tính mã màu 6 ký tự giữa hai mã hex theo k trong [0, 1] */
export function phaMauHex(a, b, k) {
  const x = parseHex(a);
  const y = parseHex(b);
  const t = clamp01(k);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

/* Màu dung dịch trong ống khi đun theo mức độ thuỷ phân h: từ #e8eef3 (h = 0) sang #dcecf5 (h = 1) */
export function mauDungDich(h) {
  return phaMauHex(MAU_HO_TB, MAU_TRONG, h);
}

/* Mức độ thuỷ phân h(nhiet, phut) theo chu kỳ bán huỷ minh hoạ T12 */
export function hThuyPhan(nhiet, phut) {
  if (nhiet <= NHIET_PHONG || phut <= 0 || !T12[nhiet]) return 0;
  return 1 - Math.pow(0.5, phut / T12[nhiet]);
}

/* Tính trạng thái hoá học trên ống gốc (3,60 mL) và một phần trích 1/3 (1,20 mL) */
export function thuyPhan(nhiet, phut) {
  const h = hThuyPhan(nhiet, phut);
  const tbGocDau = V_GOC * C_TB;
  const gluGocMmol = tbGocDau * h;
  const tbGocConMmol = tbGocDau * (1 - h);
  const acidGocMmol = GIOT_ACID_GOC * DROP_ML * C_ACID;

  const tbDauMmol = tbGocDau / SO_PHAN_TRICH;
  const gluMmol = tbDauMmol * h;
  const tbConMmol = tbDauMmol * (1 - h);
  const acidMmol = acidGocMmol / SO_PHAN_TRICH;
  const gluMg = gluMmol * M_C6H12O6;

  return {
    nhiet,
    phut,
    h,
    tbGocDau,
    gluGocMmol,
    tbGocConMmol,
    acidGocMmol,
    tbDauMmol,
    gluMmol,
    tbConMmol,
    acidMmol,
    gluMg,
    mauHex: mauDungDich(h),
    vGoc: V_GOC_SAU_ACID,
    vTrich: V_TRICH,
  };
}

/* Kết quả thử nước I₂ ở 25 °C theo mức độ thuỷ phân h: một màu một tên duy nhất ở cả bước 3 và bước 5 */
export function thuIodine(h, vMau = V_TRICH, giotI2 = GIOT_I2_B2) {
  const k = clamp01(h);
  let mauHex;
  let mauTen;
  if (k < NGUONG_XANH_TIM_DAM) {
    mauHex = k < NGUONG_HO_GOC ? MAU.xanhTimRatDam : MAU.xanhTimDam;
    mauTen = 'xanh tím đậm';
  } else if (k < NGUONG_XANH_TIM) {
    mauHex = MAU.xanhTim;
    mauTen = 'xanh tím';
  } else if (k < NGUONG_TIM_DO) {
    mauHex = MAU.timDo;
    mauTen = 'tím đỏ';
  } else if (k < NGUONG_MAT_XANH_TIM) {
    mauHex = MAU.nauTimNhat;
    mauTen = 'nâu tím nhạt';
  } else {
    mauHex = MAU.vangNauNhat;
    mauTen = 'vàng nâu nhạt';
  }
  const matXanhTim = k >= NGUONG_MAT_XANH_TIM;
  return {
    h: k,
    mauTen,
    mauHex,
    matXanhTim,
    doDuc: matXanhTim ? HIEN_THI.doDucIodNhat : HIEN_THI.doDucIod,
    vTong: +(vMau + giotI2 * DROP_ML).toFixed(4),
    i2Umol: +(giotI2 * DROP_ML * C_I2 * 1000).toFixed(4),
  };
}

/* Kết quả trung hoà H₂SO₄ bằng NaOH dư, tạo kết tủa Cu(OH)₂ và hoà tan khi lắc ở B3 */
export function thuCuOH2(b1, giotNaOH = GIOT_NAOH, giotCu = GIOT_CUSO4) {
  const naohMmol = giotNaOH * DROP_ML * C_NAOH;
  const naohCanAcid = 2 * b1.acidMmol;
  const daTrungHoa = naohMmol >= naohCanAcid - 1e-9;
  const naohSauAcid = Math.max(0, naohMmol - naohCanAcid);
  const cuMmol = giotCu * DROP_ML * C_CUSO4;
  const cuoh2TaoMmol = daTrungHoa ? Math.min(cuMmol, naohSauAcid / 2) : 0;
  const naohConCuoi = Math.max(0, naohSauAcid - 2 * cuoh2TaoMmol);

  const cuoh2TanMmol = Math.min(cuoh2TaoMmol, b1.gluMmol / 2);
  const cuoh2ConMmol = Math.max(0, cuoh2TaoMmol - cuoh2TanMmol);
  const gluDuMmol = Math.max(0, b1.gluMmol - 2 * cuoh2TanMmol);
  const phucMg = cuoh2TanMmol * M_PHUC_CU;

  const tanHet = cuoh2TaoMmol > 1e-9 && cuoh2ConMmol <= 1e-9;
  const tiLeTan = cuoh2TaoMmol > 1e-9 ? cuoh2TanMmol / cuoh2TaoMmol : 0;
  const pptK = cuoh2TaoMmol > 1e-9 ? (cuoh2ConMmol / MOL_CUOH2_CHUAN) * PPT_MAX : 0;
  const mauHex = tiLeTan <= 1e-9
    ? MAU_TRONG
    : tanHet
      ? MAU.phucDam
      : tiLeTan >= NGUONG_TAN_NHIEU
        ? MAU.phucVua
        : MAU.phucNhat;
  const trangThai = !daTrungHoa
    ? 'chưa trung hoà hết acid'
    : tiLeTan <= 1e-9
      ? 'Cu(OH)₂ không tan'
      : tanHet
        ? 'Cu(OH)₂ tan hết, xanh lam đậm'
        : 'Cu(OH)₂ tan một phần';

  return {
    daTrungHoa,
    naohMmol,
    naohCanAcid,
    naohSauAcid,
    cuoh2TaoMmol,
    naohConCuoi,
    cuoh2TanMmol,
    cuoh2ConMmol,
    gluDuMmol,
    phucMg,
    tanHet,
    tiLeTan,
    pptK,
    mauHex,
    trangThai,
    vSauNaOH: +(b1.vTrich + giotNaOH * DROP_ML).toFixed(4),
    vTong: +(b1.vTrich + (giotNaOH + giotCu) * DROP_ML).toFixed(4),
  };
}

/* 6 hoán vị của 3 mức độ thuỷ phân ở bước 5 Sát hạch */
const HOAN_VI = [
  ['chua', 'mot_phan', 'xong'],
  ['chua', 'xong', 'mot_phan'],
  ['mot_phan', 'chua', 'xong'],
  ['mot_phan', 'xong', 'chua'],
  ['xong', 'chua', 'mot_phan'],
  ['xong', 'mot_phan', 'chua'],
];

export function chiSo(seed) {
  let h = ((seed >>> 0) + 0x9e3779b9) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) % HOAN_VI.length;
}

export function xao(seed) {
  const a = HOAN_VI[chiSo(seed)];
  return { X: a[0], Y: a[1], Z: a[2] };
}

export function seedMoi(seed) {
  const cu = chiSo(seed);
  let s = ((seed >>> 0) + 1) >>> 0;
  while (chiSo(s) === cu) s = (s + 1) >>> 0;
  return s;
}

/* Seed lượt đầu lấy theo phiên mở bài, không cố định bằng một hằng số */
export function seedPhien() {
  return (Date.now() & 0xffff) + 1;
}

export function thuSatHach(loai, giotI2 = GIOT_I2_SH) {
  const h = H_SH[loai] ?? 0;
  const kq = thuIodine(h, V_SH, giotI2);
  const tbDau = V_SH * C_SH;
  return {
    ...kq,
    loai,
    nhan: NHAN_SH[loai] || loai,
    tbDauMmol: tbDau,
    tbConMmol: tbDau * (1 - h),
    gluMmol: tbDau * h,
  };
}

/* Chấm bộ 3 nhãn bước 5: không trả tên ống sai (FINAL CH4) */
export function kiemNhan(gan, seed) {
  const ds = [gan.X, gan.Y, gan.Z].filter(Boolean);
  const trung = new Set(ds).size < ds.length;
  const d = xao(seed);
  const dung = (gan.X === d.X ? 1 : 0) + (gan.Y === d.Y ? 1 : 0) + (gan.Z === d.Z ? 1 : 0);
  return { dung, trung, dat: !trung && dung === 3 };
}

/* Kiểm tra điều kiện hoàn thành B2: có ít nhất 1 cặp lượt cùng nhiet khác tg, đồng thời có cả h < 0,90 và h ≥ 0,90 */
export function datDieuKienB2(dsLuot) {
  const hopLe = (dsLuot || []).filter((r) => r && !r.solo && r.nhiet != null && r.tg != null);
  const coCap = hopLe.some((a, i) => hopLe.some((b, j) => j > i && a.nhiet === b.nhiet && a.tg !== b.tg));
  const coChuaMat = hopLe.some((r) => !r.matXanhTim);
  const coDaMat = hopLe.some((r) => !!r.matXanhTim);
  return coCap && coChuaMat && coDaMat;
}
