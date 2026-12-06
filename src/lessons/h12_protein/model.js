/* MÔ HÌNH HOÁ HỌC bài CHEM12-24 · Đông tụ protein và phản ứng màu với nitric acid (Hoá 12 · Bài 10).
   Hàm thuần không đụng DOM/Three.js, dùng chung cho cảnh 2D/3D, chip, ô đọc, bảng số liệu và kiểm thử node.
   Chất ngoài kho chung (protein lòng trắng trứng, mắt xích thơm R–C₆H₄OH, dẫn xuất nitro R–C₆H₃(NO₂)OH và HNO₃ đặc 14 M)
   do mô hình này tự tính toàn bộ theo luật S8; không sửa app/src/chem/. */

import { molarMass, equation } from '../../chem/formula.js';

export const DROP_ML = 0.05;
export const PHAN_TRAM_PROTEIN = 2;
export const CM_PROTEIN = 20;
export const C_THOM = 0.01;
export const C_HNO3_DAC = 14;

export const V_MAU_TIEN_HANH = 2.0;
export const DRAW_ML_PROT = 1;
export const V_MAU_SAT_HACH = 1.5;

export const GIOT_HNO3_BUOC3 = 8;
export const GIOT_HNO3_BUOC4 = 6;

export const NHIET_DOI_CHUNG = 25;
export const NHIET_MAC_DINH = 70;
export const MUC_NHIET_BUOC2 = [70, 85];

export const WINDOW_NHIET = 90;
export const SPEED_NHIET = 18;
export const BANG_T_DONG_TU = { 25: null, 70: 60, 85: 30 };

export const DUR_LAC = 1.5;
export const WINDOW_HNO3 = 3.0;
export const SPEED_HNO3 = 1;
export const TIEN_DO_MOI_NHO = 0.4;

export const WASTE_ML = 150;

export const PPT_DONG_TU_CHUAN = 0.55;
export const PPT_VANG_CHUAN = 0.60;
export const PPT_VAN_CHUAN = 0.25;

export const M_HNO3 = molarMass('HNO3');
export const M_H2O = molarMass('H2O');
export const DELTA_M_NITRO = M_HNO3 - M_H2O;
export const M_TYROSINE_MAT_XICH = molarMass('C9H9NO2');
export const M_NITROTYROSINE_MAT_XICH = molarMass('C9H8N2O4');
export const PHUONG_TRINH_MAU = equation(['C9H9NO2', 'HNO3'], ['C9H8N2O4', 'H2O']);

export const EQ_NHIET = 'Protein (tan) → Protein↓ (mảng đông tụ trắng, đun nóng)';
export const EQ_HNO3 = 'R–C₆H₄OH + HNO₃ (đặc) → R–C₆H₃(NO₂)OH↓ + H₂O';

export const DS_MAU = ['protein', 'H2O'];
export const TEN_NHAN = {
  protein: 'Lòng trắng trứng',
  H2O: 'H₂O',
};

export const MAU = {
  trong: '#dcecf5',
  dongTuTrang: '#f5f4ee',
  vanVangNhat: '#f0dc7a',
  ketTuaVang: '#e8c538',
  dichVangNhat: '#f5e79d',
  banNhiet: '#087b91',
  banHno3: '#c2410c',
};

export const HIEN_THI = {
  caoCoc: 1.0,
  mucNuocCoc: 0.55,
  hoiCocNong: 0.35,
  alphaTrong: 0.42,
  alphaDongTu: 0.88,
  alphaVanVang: 0.62,
  alphaDichVang: 0.68,
  giuCanCanh: 1.4,
  nhipDongHoMs: 180,
  nhipOdocGiay: 0.1,
  toastGiay: 5,
  toastSayGiay: 5.5,
  toastMarkGiay: 5,
  toiDaDongBang: 8,
};

const EPS = 1e-9;

export function tDongTu(nhiet) {
  return BANG_T_DONG_TU[nhiet] ?? null;
}

/* Trạng thái đông tụ protein bởi nhiệt tại thời điểm t giây (bảo toàn mDongTu + mConTan = m0) */
export function trangThaiNhiet(nhiet, t, vMau = V_MAU_TIEN_HANH) {
  const m0 = vMau * CM_PROTEIN;
  const td = tDongTu(nhiet);
  const p = td === null ? 0 : Math.min(1, Math.max(0, t / td));
  const mDongTu = m0 * p;
  const mConTan = m0 * (1 - p);
  const daDongTuHet = p >= 1 - EPS;
  const pptK = PPT_DONG_TU_CHUAN * (vMau / V_MAU_TIEN_HANH) * p;
  return {
    nhiet,
    td,
    p,
    m0,
    mDongTu,
    mConTan,
    daDongTuHet,
    pptK,
  };
}

/* Phản ứng của mẫu ('protein' hoặc 'H2O') với giotHno3 giọt HNO₃ đặc 14 M theo tiến độ tienDo ∈ [0, 1] */
export function thuHno3Dac(chat, vMau = V_MAU_TIEN_HANH, giotHno3 = GIOT_HNO3_BUOC3, tienDo = 1) {
  const vThem = giotHno3 * DROP_ML;
  const vTong = vMau + vThem;
  const hno3DauMmol = vThem * C_HNO3_DAC;

  if (chat !== 'protein') {
    return {
      coKetTuaVang: false,
      thomDauUmol: 0,
      nitroUmol: 0,
      hno3DauMmol,
      hno3ConMmol: hno3DauMmol,
      nongDoHno3Du: vTong > 0 ? hno3DauMmol / vTong : 0,
      ketTuaMg: 0,
      pptK: 0,
      vTong,
    };
  }

  const thomDauMmol = vMau * C_THOM;
  const k = Math.min(1, Math.max(0, tienDo));
  const phanUngMmol = Math.min(thomDauMmol, hno3DauMmol) * k;
  const nitroUmol = phanUngMmol * 1000;
  const hno3ConMmol = hno3DauMmol - phanUngMmol;
  const nongDoHno3Du = vTong > 0 ? hno3ConMmol / vTong : 0;
  const mChuan = V_MAU_TIEN_HANH * CM_PROTEIN + V_MAU_TIEN_HANH * C_THOM * DELTA_M_NITRO;
  const ketTuaMg = (vMau * CM_PROTEIN * k) + phanUngMmol * DELTA_M_NITRO;
  const pptK = k <= 0
    ? 0
    : Math.max(PPT_VAN_CHUAN * (vMau / V_MAU_TIEN_HANH), (ketTuaMg / mChuan) * PPT_VANG_CHUAN);

  return {
    coKetTuaVang: nitroUmol > EPS,
    thomDauUmol: thomDauMmol * 1000,
    nitroUmol,
    hno3DauMmol,
    hno3ConMmol,
    nongDoHno3Du,
    ketTuaMg,
    pptK,
    vTong,
  };
}

/* Sinh seed nguyên dương đầu phiên theo thời điểm mở bài (không cố định bằng 1) */
export function seedPhien(now = Date.now()) {
  return (((Math.floor(now) % 900000) + 100000) >>> 0);
}

/* Hàm băm 32-bit tất định từ seed sang hoán vị { X, Y } của ['protein', 'H2O'], không xen kẽ chẵn lẻ đều */
export function xao(seed) {
  let h = ((seed >>> 0) + 0x9e3779b9) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  const bit = ((h ^ (h >>> 16)) >>> 0) & 1;
  return bit === 1 ? { X: 'protein', Y: 'H2O' } : { X: 'H2O', Y: 'protein' };
}

/* Chấm cả cặp nhãn { X, Y } so với xao(seed), không trả danh sách ống sai để không lộ đáp án (CH4) */
export function kiemNhan(gan, seed) {
  const g = gan || {};
  const trung = Boolean(g.X && g.Y && g.X === g.Y);
  const d = xao(seed);
  const dung = (g.X === d.X ? 1 : 0) + (g.Y === d.Y ? 1 : 0);
  return {
    dung,
    trung,
    dat: !trung && dung === 2,
  };
}
