/* Mô hình hoá học bài CHEM11-47 · Phản ứng ester hoá: điều chế ethyl acetate (Hoá 11 · Chương 6 · Bài 24 · tr. 150).
   Hàm thuần không chạm DOM, chạy được bằng node để kiểm thử.
   Mọi con số và nguồn được liệt kê đầy đủ trong facts.md cùng thư mục. */

import { molarMass, equation } from '../../chem/formula.js';

/* Khối lượng mol tính từ bảng MASS trong app/src/chem/formula.js (khoa_hoc) */
export const M_ACID = molarMass('C2H4O2'); /* 60,052 g/mol */
export const M_ETOH = molarMass('C2H6O'); /* 46,069 g/mol */
export const M_ESTER = molarMass('C4H8O2'); /* 88,106 g/mol */
export const M_H2O = molarMass('H2O'); /* 18,015 g/mol */

/* Khối lượng riêng ở 20 °C, g/mL (khoa_hoc) */
export const D_ACID = 1.049;
export const D_ETOH = 0.789;
export const D_ESTER = 0.902;

/* Nồng độ mol/mL chất lỏng nguyên chất, mmol/mL */
export const C_ACID = (D_ACID * 1000) / M_ACID;
export const C_ETOH = (D_ETOH * 1000) / M_ETOH;
export const C_ESTER = (D_ESTER * 1000) / M_ESTER;

/* Nhiệt độ sôi ở 1 atm, °C (khoa_hoc) */
export const TS_ESTER = 77.1;
export const TS_ETOH = 78.4;
export const TS_ACID = 118.1;

/* Hằng số cân bằng phản ứng ester hoá CH₃COOH + C₂H₅OH ⇌ CH₃COOC₂H₅ + H₂O (khoa_hoc; trùng K ≈ 4 của CSV) */
export const K_EQ = 4.0;

/* Tham số động học minh hoạ, thể tích và điều kiện bài tự đặt (bai_tu_dat) */
export const TAU_XT_70 = 3.0; /* phút: thời gian bán tiến tới cân bằng có H₂SO₄ đặc ở 70 °C */
export const TAU_KXT_70 = 180.0; /* phút: không có xúc tác ở 70 °C (chậm gấp 60 lần) */
export const V_TAN = 0.25; /* mL: phần ester tan vào lớp nước muối bão hoà trước khi tách lớp */
export const DROP_ML = 0.05; /* mL/giọt, bằng DROP_ML của free/tubechem.js */
export const SO_GIOT_XT = 10; /* giọt H₂SO₄ đặc xúc tác */
export const V_XT = SO_GIOT_XT * DROP_ML; /* 0,50 mL */
export const V_NACL = 3.0; /* mL dung dịch NaCl bão hoà thêm sau khi ngâm */

export const V_ETOH_B2 = 2.0; /* mL C₂H₅OH mỗi ống ở bước 2 */
export const V_ETOH_B3 = 1.5; /* mL C₂H₅OH ở bước 3 Sát hạch */
export const T_B2 = 70; /* °C: cốc nước cách thuỷ bước 2 */
export const T_B3 = 60; /* °C: cốc nước cách thuỷ bước 3 */
export const TI_LE_LIST = [1, 2, 3]; /* tỉ lệ thể tích CH₃COOH : C₂H₅OH */
export const TG_B2 = [5, 10, 15]; /* phút: các mốc bước 2 */
export const TG_B3 = [6, 12, 18, 24]; /* phút: các mốc bước 3 */
export const SPEED_B2 = 150; /* hệ số tua bước 2: 300..900 s → 2,0..6,0 s thực */
export const SPEED_B3 = 240; /* hệ số tua bước 3: 360..1440 s → 1,5..6,0 s thực */
export const DUR_LAC = 1.5; /* s: pha lắc trong động tác 3,5 s (CD9) */
export const WASTE_ML = 150; /* mL: sức chứa cốc thải */
export const FILL_BATH = 0.55; /* mực nước cốc cách thuỷ */
export const H_BATH = 1.0; /* cỡ cốc cách thuỷ (đơn vị bàn) */
export const EPS = 1e-6;
export const K_LOP_MAX = 0.85;

/* Mã màu và nhịp hiển thị (bai_tu_dat) */
export const MAU = {
  trong: '#dcecf5',
  acidDac: '#e8edf2',
  ester: '#f3e2a8',
  esterOpacity: 0.72,
  ban: '#b45309',
  duongXt: '#c2410c',
  duongKxt: '#6254f4',
  duongCu: '#94a3b8',
};

export const HIEN_THI = {
  nhipDongHoMs: 180,
  henAnhNho1Ms: 1400,
  henAnhNho2Ms: 4200,
  henAnhNhoVaoMs: 1200,
  toastGiay: 5.5,
  toastSayGiay: 5.0,
  toastMarkGiay: 4.0,
  toiDaDongBang: 12,
  nDiemDoThi: 60,
  yMaxDoThi: 100,
  tickReadS: 0.1,
  lechCam: 0.08,
  closeupHold: 1.2,
  giayMoiPhut: 60,
};

/* Phương trình đã kiểm cân bằng bằng formula.js */
export const PT_ESTER = equation(['C2H4O2', 'C2H6O'], ['C4H8O2', 'H2O']);
export const EQ_ESTER = 'CH₃COOH + C₂H₅OH ⇌ CH₃COOC₂H₅ + H₂O (H₂SO₄ đặc, t°)';

/* Ba khoảng mục tiêu bước 3 Sát hạch (bai_tu_dat) */
export const MUC_TIEU = [
  { id: 'A', lo: 66, hi: 70 },
  { id: 'B', lo: 72, hi: 76 },
  { id: 'C', lo: 83, hi: 87 },
];

/* Quy tắc hệ số nhiệt độ (tăng 10 °C tốc độ gấp đôi, mốc 70 °C) */
export function heSoNhiet(T) {
  return Math.pow(2, (T - T_B2) / 10);
}

/* Tính trạng thái phản ứng ester hoá và lớp ester tách ra sau khi thêm NaCl bão hoà.
   daThemNaCl = false trong lúc đun cách thuỷ (hỗn hợp một lớp đồng nhất);
   daThemNaCl = true sau khi thêm 3,0 mL NaCl bão hoà (lớp ester nổi lên trên khi vượt V_TAN). */
export function esterHoa(tiLe, coXt, phut, T = T_B2, vEtoh = V_ETOH_B2, daThemNaCl = true) {
  const vAcid = vEtoh * tiLe;
  const vXt = coXt ? V_XT : 0;
  const vTruocNaCl = vAcid + vEtoh + vXt;
  const vTong = vTruocNaCl + (daThemNaCl ? V_NACL : 0);

  const nAcid0 = vAcid * C_ACID;
  const nEtoh0 = vEtoh * C_ETOH;
  const nMin = Math.min(nAcid0, nEtoh0);
  const s = nAcid0 + nEtoh0;
  const delta = K_EQ * K_EQ * s * s - 4 * (K_EQ - 1) * K_EQ * nAcid0 * nEtoh0;
  const xCb = (K_EQ * s - Math.sqrt(Math.max(0, delta))) / (2 * (K_EQ - 1));
  const hCb = (xCb / nMin) * 100;

  const tau0 = coXt ? TAU_XT_70 : TAU_KXT_70;
  const p = phut <= 0 ? 0 : 1 - Math.pow(0.5, (phut / tau0) * heSoNhiet(T));
  const nEster = xCb * p;
  const h = hCb * p;
  const mEsterMg = nEster * M_ESTER;
  const vEster = nEster / C_ESTER;
  const vLop = daThemNaCl ? Math.max(0, vEster - V_TAN) : 0;
  const tachLop = vLop > EPS;
  const kLop = tachLop ? Math.min(K_LOP_MAX, vLop / vTong) : 0;
  const nAcidCon = nAcid0 - nEster;
  const nEtohCon = nEtoh0 - nEster;

  return {
    tiLe,
    coXt,
    phut,
    T,
    vEtoh,
    vAcid,
    vXt,
    vTruocNaCl,
    vTong,
    nAcid0,
    nEtoh0,
    nMin,
    xCb,
    hCb,
    p,
    nEster,
    h,
    mEsterMg,
    vEster,
    vLop,
    tachLop,
    kLop,
    nAcidCon,
    nEtohCon,
  };
}

/* Chuỗi điểm [phút, hiệu suất %] cho đồ thị RunGraph */
export function duongCong(tiLe, coXt, tMax, T = T_B2, vEtoh = V_ETOH_B2, nDiem = HIEN_THI.nDiemDoThi) {
  const pts = [];
  const n = Math.max(2, nDiem);
  for (let i = 0; i <= n; i++) {
    const t = (tMax * i) / n;
    pts.push([t, esterHoa(tiLe, coXt, t, T, vEtoh, false).h]);
  }
  return pts;
}

/* Điều kiện hoàn thành bước 2: có đủ một cặp cùng tỉ lệ khác thời gian và một cặp cùng thời gian khác tỉ lệ */
export function duHaiCap(rows) {
  if (!Array.isArray(rows) || rows.length < 2) return false;
  let cungTiLe = false;
  let cungTg = false;
  for (let i = 0; i < rows.length; i++) {
    for (let j = i + 1; j < rows.length; j++) {
      const a = rows[i];
      const b = rows[j];
      if (a.tiLe === b.tiLe && a.tg !== b.tg) cungTiLe = true;
      if (a.tg === b.tg && a.tiLe !== b.tiLe) cungTg = true;
      if (cungTiLe && cungTg) return true;
    }
  }
  return false;
}

/* Băm 32-bit tất định không xen kẽ đều để chọn mục tiêu Sát hạch theo seed */
export function mucTieu(seed) {
  let x = ((seed >>> 0) + 0x9e3779b9) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0;
  const idx = ((x ^ (x >>> 16)) >>> 0) % MUC_TIEU.length;
  return MUC_TIEU[idx];
}

/* Tăng seed tới khi ra mục tiêu khác mục tiêu của seedCu */
export function seedMoi(seedCu) {
  const cu = mucTieu(seedCu).id;
  let s = ((seedCu >>> 0) + 1) >>> 0;
  while (mucTieu(s).id === cu) s = (s + 1) >>> 0;
  return s || 1;
}

/* Sinh seed ban đầu theo phiên mở bài */
export function seedPhien() {
  return ((Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0) || 1;
}

/* Kiểm tra hiệu suất có nằm trong khoảng mục tiêu không */
export function datDich(h, mt) {
  return !!mt && h >= mt.lo && h <= mt.hi;
}
