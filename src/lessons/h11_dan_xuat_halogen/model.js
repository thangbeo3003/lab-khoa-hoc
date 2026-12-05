/* Mô hình định lượng thuỷ phân C₂H₅Br trong kiềm và nhận biết ion Br⁻ bằng AgNO₃ (CHEM11-36).
   Mọi hằng số và công thức lấy từ bảng thiết kế thiet_ke_bai/CHEM11-36.md, ghi nguồn ở facts.md. */

import { molarMass } from '../../chem/formula.js';
import { DROP_ML, CLEAR } from '../../free/tubechem.js';

export const GIOT_ML = DROP_ML; /* 0,05 mL mỗi giọt · bai_tu_dat */
export const WASTE_ML = 50; /* sức chứa cốc thải 50 mL · bai_tu_dat */

export const V_MAU_ML = 1; /* thể tích tính cho một phần mẫu đem thử 1 mL · bai_tu_dat */
export const V_B1_GOC_ML = 2; /* thể tích mẫu gốc ban đầu mỗi ống ở bàn dun (2 mL) để trích phần thử sang bước 3 · bai_tu_dat */
export const C_MAU = 0.04; /* nồng độ C₂H₅Br và NaBr 0,04 M · bai_tu_dat */

export const C_NAOH = 1.0; /* nồng độ dung dịch NaOH 1 M · bai_tu_dat */
export const GIOT_NAOH_B1 = 12; /* 12 giọt NaOH vào mỗi ống gốc 2 mL ở B1 (0,60 mmol) · bai_tu_dat */
export const GIOT_NAOH = 6; /* 6 giọt NaOH tính cho mỗi phần mẫu 1 mL trích sang B2 (0,30 mmol) · bai_tu_dat */

export const C_HNO3 = 1.0; /* nồng độ dung dịch HNO₃ trung hoà 1 M · bai_tu_dat */
export const GIOT_HNO3 = 7; /* 7 giọt HNO₃ mỗi ống thử ở bước 3 (0,35 mmol) · bai_tu_dat */

export const C_AGNO3 = 0.1; /* nồng độ dung dịch AgNO₃ 0,1 M · bai_tu_dat */
export const GIOT_AG_B3 = 10; /* 10 giọt AgNO₃ mỗi ống thử ở bước 3 (0,05 mmol) · bai_tu_dat */
export const GIOT_AG_B4 = 5; /* 5 giọt AgNO₃ mỗi ống mất nhãn ở bước 4 (0,025 mmol) · bai_tu_dat */

export const NHIET_PHONG = 25; /* nhiệt độ ống đối chứng 25 °C · bai_tu_dat */
export const NHIET_NGAM = 50; /* nhiệt độ cốc nước ấm 50 °C (dưới 60 °C) · bai_tu_dat */
export const MUC_NUOC_COC = 0.55; /* mức nước hiển thị trong cốc nước ấm · bai_tu_dat */
export const DIEM_SOI_C2H5BR = 38.4; /* nhiệt độ sôi của C₂H₅Br ở 1 atm (°C) · khoa_hoc */

export const MUC_PHUT = [1, 2, 4]; /* ba mức thời gian ngâm khảo sát (phút) · bai_tu_dat */
export const PHUT_MAC_DINH = 2; /* mức thời gian ngâm mặc định 2 phút · bai_tu_dat */
export const SO_MUC_BAT_BUOC = 2; /* số mức thời gian ngâm tối thiểu phải hoàn tất ở chuỗi B1 → B2 · bai_tu_dat */
export const PHUT_SANG_GIAY = 60; /* 1 phút = 60 giây · khoa_hoc */
export const THOI_GIAN_BAN_HUY_PHUT = 1; /* thời gian bán huỷ minh hoạ khi ngâm ở 50 °C (phút) · bai_tu_dat */

export const THOI_GIAN_NGAM_THUC = 3.5; /* thời gian chạy thực rút gọn của lượt ngâm trên bàn (s) · bai_tu_dat */
export const THOI_GIAN_KET_TUA = 1.5; /* thời gian lớp kết tủa AgBr hiện dần rồi lắng (s) · bai_tu_dat */
export const GIU_CAN_CANH_S = 1.6; /* thời gian giữ khung cận cảnh sau động tác (s) · bai_tu_dat */
export const PPT_K_MAX = 0.9; /* hệ số độ dày lớp kết tủa tối đa trong ống · bai_tu_dat */
export const DO_DUC_TRONG = 0.36; /* độ đục hiển thị của dung dịch trong suốt không màu · bai_tu_dat */
export const DO_DUC_SAU_KIEM = 0.38; /* độ đục hiển thị của hỗn hợp sau khi thêm NaOH ở B1 · bai_tu_dat */
export const DO_DUC_KET_TUA = 0.72; /* độ đục hiển thị của hỗn hợp khi tạo kết tủa AgBr · bai_tu_dat */
export const TY_LE_PHA_MAU_AGBR = 0.45; /* tỷ lệ pha màu vàng nhạt của huyền phù AgBr · bai_tu_dat */
export const MUC_TAM_NUOC_AM = 0.14; /* cường độ tăm hơi lăn tăn của cốc nước ấm khi đang ngâm · bai_tu_dat */

export const MAU = {
  trong: CLEAR, /* '#dcecf5' dung dịch trong suốt không màu · bai_tu_dat */
  agbr: '#efe3b0', /* màu vàng nhạt minh hoạ của kết tủa AgBr · bai_tu_dat */
};

export const M_C2H5BR = molarMass('C2H5Br'); /* 108,966 g/mol · khoa_hoc */
export const M_AGBR = molarMass('AgBr'); /* 187,772 g/mol · khoa_hoc */

export const DS_SAT_HACH = [
  { key: 'C2H5Br', label: 'C₂H₅Br' },
  { key: 'NaBr', label: 'NaBr' },
];

const TEN_CONG_THUC = {
  C2H5Br: 'C₂H₅Br',
  'C₂H₅Br': 'C₂H₅Br',
  NaBr: 'NaBr',
};

const KHOA_MAU = {
  C2H5Br: 'C2H5Br',
  'C₂H₅Br': 'C2H5Br',
  NaBr: 'NaBr',
};

export const nhanCongThuc = (k) => TEN_CONG_THUC[k] || String(k || '');
export const chuanKhoa = (k) => KHOA_MAU[k] || null;

/* Thể tích dung dịch hiển thị trong ống theo từng giai đoạn (mL) */
export const theTichB1 = (daNhoNaOH) => V_B1_GOC_ML + (daNhoNaOH ? GIOT_NAOH_B1 * GIOT_ML : 0);
export const theTichB3 = (daTrungHoa, daNhoAg) => (
  V_MAU_ML
  + GIOT_NAOH * GIOT_ML
  + (daTrungHoa ? GIOT_HNO3 * GIOT_ML : 0)
  + (daNhoAg ? GIOT_AG_B3 * GIOT_ML : 0)
);
export const theTichB4 = (daNhoAg) => V_MAU_ML + (daNhoAg ? GIOT_AG_B4 * GIOT_ML : 0);

/* Bước 2 (B1): thuỷ phân một phần mẫu C₂H₅Br với NaOH theo thời gian ngâm (phút) */
export function thuyPhan(phut, c2h5brMmol = V_MAU_ML * C_MAU, giotNaOH = GIOT_NAOH) {
  const p = Math.max(0, Number(phut) || 0);
  const h = p <= 0 ? 0 : 1 - Math.pow(0.5, p / THOI_GIAN_BAN_HUY_PHUT);
  const brMmol = c2h5brMmol * h;
  const naohDau = giotNaOH * GIOT_ML * C_NAOH;
  const naohCon = naohDau - brMmol;
  return {
    phut: p,
    giay: p * PHUT_SANG_GIAY,
    h,
    brMmol,
    c2h5ohMmol: brMmol,
    c2h5brCon: c2h5brMmol - brMmol,
    naohDau,
    naohCon,
  };
}

/* Bước 3 (B2): trung hoà kiềm dư bằng HNO₃ rồi thêm AgNO₃ nhận biết ion Br⁻ */
export function thuAgNO3(b1, giotHNO3 = GIOT_HNO3, giotAgNO3 = GIOT_AG_B3) {
  const nGiotAcid = Math.max(0, Number(giotHNO3) || 0);
  const nGiotAg = Math.max(0, Number(giotAgNO3) || 0);
  const hno3Mmol = nGiotAcid * GIOT_ML * C_HNO3;
  const daTrungHoa = hno3Mmol >= b1.naohCon - 1e-9;
  const agMmol = nGiotAg * GIOT_ML * C_AGNO3;
  const agbrMmol = daTrungHoa ? Math.min(b1.brMmol, agMmol) : 0;
  const agbrMg = agbrMmol * M_AGBR;
  const coKetTua = agbrMmol > 1e-9;
  const pptK = coKetTua ? (agbrMmol / (V_MAU_ML * C_MAU)) * PPT_K_MAX : 0;
  return {
    daTrungHoa,
    hno3Mmol,
    agMmol,
    coKetTua,
    agbrMmol,
    agbrMg,
    pptK,
    hienTuong: coKetTua ? 'kết tủa vàng nhạt' : 'không kết tủa',
  };
}

/* Bước 4 (Sát hạch): nhỏ AgNO₃ vào mẫu mất nhãn ở 25 °C (không ngâm nóng) */
export function thuMauSatHach(chat, giotAgNO3 = GIOT_AG_B4) {
  const k = chuanKhoa(chat);
  if (!k) throw new Error('Mẫu không hợp lệ: ' + chat);
  const nGiotAg = Math.max(0, Number(giotAgNO3) || 0);
  const agMmol = nGiotAg * GIOT_ML * C_AGNO3;
  if (k === 'C2H5Br') {
    return {
      chat: 'C2H5Br',
      formula: 'C₂H₅Br',
      coKetTua: false,
      agbrMmol: 0,
      agbrMg: 0,
      pptK: 0,
      hienTuong: 'không kết tủa',
    };
  }
  const brMmol = V_MAU_ML * C_MAU;
  const agbrMmol = Math.min(brMmol, agMmol);
  const agbrMg = agbrMmol * M_AGBR;
  const coKetTua = agbrMmol > 1e-9;
  const pptK = coKetTua ? (agbrMmol / brMmol) * PPT_K_MAX : 0;
  return {
    chat: 'NaBr',
    formula: 'NaBr',
    coKetTua,
    agbrMmol,
    agbrMg,
    pptK,
    hienTuong: coKetTua ? 'kết tủa vàng nhạt' : 'không kết tủa',
  };
}

/* Hạt giống đầu phiên lấy theo thời điểm mở bài (không cố định bằng 1) */
export function seedPhien(ms = Date.now()) {
  return (((ms >>> 0) % 9000) + 11);
}

/* Hoán vị tất định của hai ống X, Y từ seed (không dùng Math.random, không xen kẽ chẵn lẻ đều) */
export function xao(seed) {
  let x = (((Number(seed) || 0) >>> 0) * 2654435761) >>> 0;
  x ^= x >>> 13;
  const bit = ((x * 1274126177) >>> 0) >>> 31;
  return bit === 1 ? { X: 'NaBr', Y: 'C2H5Br' } : { X: 'C2H5Br', Y: 'NaBr' };
}

/* Chấm bộ nhãn đã gán cho hai ống X, Y */
export function kiemNhan(gan, seed) {
  const gx = chuanKhoa(gan && gan.X);
  const gy = chuanKhoa(gan && gan.Y);
  const trung = !!(gx && gy && gx === gy);
  const dapAn = xao(seed);
  const dung = (gx && gx === dapAn.X ? 1 : 0) + (gy && gy === dapAn.Y ? 1 : 0);
  return {
    dung,
    trung,
    dat: !trung && dung === 2,
  };
}
