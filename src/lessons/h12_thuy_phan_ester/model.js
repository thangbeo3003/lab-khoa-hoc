/* MÔ HÌNH HOÁ HỌC · bài CHEM12-07: Thuỷ phân ester trong môi trường acid và base (Hoá 12 · Chương 1 · Bài 1).
   Hàm thuần tính lượng chất, thể tích hai lớp chất lỏng theo thời gian và nhiệt độ, cùng xáo/chấm Sát hạch.
   Không đụng DOM, chạy trực tiếp bằng Node để kiểm thử (model.test.mjs). Nguồn số liệu: facts.md. */

import { molarMass } from '../../chem/formula.js';

/* Thể tích dung dịch môi trường có sẵn lúc mở bước và thể tích CH₃COOC₂H₅ thêm vào (mL) */
export const V_DD = 4.0;
export const V_ESTER_TIEN_HANH = 2.0;
export const V_ESTER_SAT_HACH = 1.5;

/* Nồng độ các dung dịch acid và kiềm có sẵn trong ống (mol/L) */
export const C_H2SO4 = 2.0;
export const C_NAOH = 6.0;

/* Hằng số vật lí và khối lượng mol chuẩn (g/mL, °C, g/mol) */
export const D_ESTER = 0.902;
export const DO_TAN_ESTER_G_100ML = 8;
export const NHIET_SOI_ESTER = 77.1;
export const M_ESTER = molarMass('C4H8O2');
export const M_ACID = molarMass('C2H4O2');
export const M_ETOH = molarMass('C2H6O');
export const M_ACNA = molarMass('C2H3O2Na');
export const M_H2O = molarMass('H2O');

/* Số mmol CH₃COOC₂H₅ nguyên chất trong mỗi 1,0 mL chất lỏng ở 20 °C (~10,2377 mmol/mL) */
export const C_ESTER = (D_ESTER * 1000) / M_ESTER;

/* Các mốc nhiệt độ (°C) và thời gian ngâm cách thuỷ (phút) */
export const NHIET_DOI_CHUNG = 25;
export const NHIET_BUOC_2 = 60;
export const DS_TG_BUOC_2 = [5, 10, 15];
export const TG_BAT_BUOC_BUOC_2 = [5, 15];
export const TG_MAC_DINH = 5;

export const DS_NHIET_BUOC_3 = [40, 50, 60];
export const NHIET_BAT_BUOC_BUOC_3 = [40, 60];
export const NHIET_MAC_DINH = 40;
export const TG_BUOC_3 = 15;

export const NHIET_SAT_HACH = 65;
export const TG_SAT_HACH = 12;

/* Tham số động học và giới hạn cân bằng minh hoạ của hệ hai lớp */
export const ALPHA_EQ_ACID = 0.36;
export const TAU_ACID_60 = 3.75;
export const R_BASE_60 = 0.25;
export const R_WATER_60 = 0.004;
export const TRAN_NUOC = 0.05;
export const EPS = 1e-6;

/* Tham số hoạt cảnh, dụng cụ và màu hiển thị hai lớp chất lỏng */
export const SPEED_CHEM = 150;
export const PHUT_SANG_GIAY = 60;
export const THOI_LUONG_LAC = 1.5;
export const WASTE_ML = 150;
export const CAO_COC_BATH = 1.0;
export const FILL_BATH = 0.55;

export const MAU = {
  nuoc: '#dcecf5',
  ester: '#f3e2a8',
  banMt: '#087b91',
  banNhiet: '#c2410c',
};

export const DO_DUC = {
  nuoc: 0.32,
  ester: 0.72,
};

export const DS_MOI_TRUONG = ['H2O', 'H2SO4', 'NaOH'];
export const CONG_THUC_MT = {
  H2O: 'H₂O',
  H2SO4: 'H₂SO₄',
  NaOH: 'NaOH',
};
export const KY_HIEU_AN = ['X', 'Y', 'Z'];
export const LOI_BAO_CH4 = 'Chưa đúng. Bấm Làm lại để thử đề mới.';

const HOAN_VI_MT = [
  ['H2O', 'H2SO4', 'NaOH'],
  ['H2O', 'NaOH', 'H2SO4'],
  ['H2SO4', 'H2O', 'NaOH'],
  ['H2SO4', 'NaOH', 'H2O'],
  ['NaOH', 'H2O', 'H2SO4'],
  ['NaOH', 'H2SO4', 'H2O'],
];

/* Hệ số tăng tốc theo nhiệt độ quy chiếu mốc 60 °C (tăng gấp đôi mỗi 10 °C) */
export function heSoNhiet(T) {
  return Math.pow(2, (T - 60) / 10);
}

/* Thời điểm (phút) lớp ester mất hết hoàn toàn trong môi trường NaOH; trả null nếu NaOH không đủ dư */
export function thoiGianMatHetBase(T, v0 = V_ESTER_TIEN_HANH, vDd = V_DD, cNaOH = C_NAOH) {
  const nNaOH0 = vDd * cNaOH;
  const vMax = nNaOH0 / C_ESTER;
  if (vMax + EPS < v0) return null;
  const tocDo = R_BASE_60 * heSoNhiet(T);
  return tocDo > 0 ? v0 / tocDo : null;
}

/* Tính trạng thái lớp ester và lượng các chất tại nhiệt độ T (°C) sau phut (phút) ngâm cách thuỷ */
export function trangThaiEster(
  moiTruong,
  T,
  phut,
  v0 = V_ESTER_TIEN_HANH,
  vDd = V_DD,
  cNaOH = C_NAOH,
) {
  const n0 = v0 * C_ESTER;
  const hs = heSoNhiet(T);
  let vPhanUng = 0;

  if (phut > 0) {
    if (moiTruong === 'NaOH') {
      const nNaOH0 = vDd * cNaOH;
      const vMax = Math.min(v0, nNaOH0 / C_ESTER);
      vPhanUng = Math.min(vMax, R_BASE_60 * hs * phut);
    } else if (moiTruong === 'H2SO4') {
      const p = 1 - Math.pow(0.5, (phut / TAU_ACID_60) * hs);
      vPhanUng = (1 - ALPHA_EQ_ACID) * v0 * p;
    } else if (moiTruong === 'H2O') {
      vPhanUng = Math.min(TRAN_NUOC * v0, R_WATER_60 * hs * phut);
    } else {
      throw new Error(`Môi trường không hợp lệ: ${moiTruong}`);
    }
  }

  const vCon = Math.max(0, v0 - vPhanUng);
  const matHetLop = vCon <= EPS;
  const vConSach = matHetLop ? 0 : vCon;
  const nPhanUng = vPhanUng * C_ESTER;
  const nCon = vConSach * C_ESTER;
  const vTong = vDd + v0;
  const kLop = matHetLop ? 0 : vConSach / vTong;
  const naohCon = moiTruong === 'NaOH' ? Math.max(0, vDd * cNaOH - nPhanUng) : 0;
  const muoiMg = moiTruong === 'NaOH' ? nPhanUng * M_ACNA : 0;
  const acidMg = moiTruong !== 'NaOH' ? nPhanUng * M_ACID : 0;
  const etohMg = nPhanUng * M_ETOH;

  return {
    moiTruong,
    T,
    phut,
    v0,
    vDd,
    vTong,
    vCon: vConSach,
    vPhanUng,
    n0,
    nPhanUng,
    nCon,
    kLop,
    matHetLop,
    naohCon,
    muoiMg,
    acidMg,
    etohMg,
  };
}

/* Băm số nguyên 32-bit tất định (không xen kẽ tuần tự) sang 1 trong 6 hoán vị của H₂O, H₂SO₄, NaOH */
export function xao(seed) {
  let h = ((seed >>> 0) + 0x9e3779b9) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  const idx = ((h ^ (h >>> 16)) >>> 0) % HOAN_VI_MT.length;
  const [X, Y, Z] = HOAN_VI_MT[idx];
  return { X, Y, Z };
}

/* Tạo seed đầu phiên từ thời điểm mở bài (không cố định bằng 1) */
export function seedDauPhien() {
  return ((Date.now() >>> 0) % 99991) + 1;
}

/* Tăng seed khi bấm Làm lại sao cho cả seed lẫn hoán vị X, Y, Z đều đổi sang đề mới */
export function seedMoi(seedCu) {
  const cu = xao(seedCu);
  let s = ((seedCu >>> 0) + 1) >>> 0 || 1;
  for (let i = 0; i < 24; i++) {
    const moi = xao(s);
    if (moi.X !== cu.X || moi.Y !== cu.Y || moi.Z !== cu.Z) return s;
    s = (s + 1) >>> 0 || 1;
  }
  return s;
}

/* Chấm cả bộ 3 nhãn { X, Y, Z } một lần; không trả danh sách ống sai để không lộ đáp án */
export function kiemNhan(gan, seed) {
  const chon = KY_HIEU_AN.map((k) => gan?.[k]).filter(Boolean);
  const trung = new Set(chon).size !== chon.length;
  const du = chon.length === KY_HIEU_AN.length;
  const de = xao(seed);
  const dung = KY_HIEU_AN.reduce((s, k) => s + (gan?.[k] === de[k] ? 1 : 0), 0);
  return {
    dung,
    trung,
    du,
    dat: du && !trung && dung === KY_HIEU_AN.length,
  };
}
