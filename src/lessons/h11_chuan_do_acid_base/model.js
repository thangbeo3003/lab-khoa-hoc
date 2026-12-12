/* Mô hình định lượng chuẩn độ acid – base (NaOH bằng HCl) · CHEM11-02.
   Mọi con số của bài tập trung tại đây và đối chiếu nguồn trong facts.md cùng thư mục. */
import { molarMass, equation } from '../../chem/formula.js';

/* Hằng số hoá học và dụng cụ chuẩn độ */
export const C_HCL = 0.100;
export const V_NAOH = 10.00;
export const DROP_ML = 0.05;
export const ML_NHANH = 1.70;
export const BAO_TRUOC_ML = 0.10;
export const DUNG_SAI_PP_ML = 0.10;
export const KW = 1e-14;

/* Nồng độ mẫu A (bước 2), tập 4 mức mẫu B ẩn (bước 3) và ngưỡng chấm */
export const C_MAU_A = 0.120;
export const MUC_MAU_B = [0.075, 0.090, 0.145, 0.175];
export const SAI_SO_C = 0.002;
export const SO_LUOT_LAP = 3;
export const SO_LUOT_DOI_CHUNG_MO = 1;

/* Thang đọc buret, chu kỳ vạch đầu và lượng thao tác mỗi lượt */
export const CAP_BURET = 25;
export const VACH_BURET = 0.1;
export const DO_CHIA_DOC = 0.05;
export const V_DAU_CHU_KY = [0.00, 0.40, 0.80, 0.20, 0.60];
export const ROT_COC_ML = 35.0;
export const TRANG_BURET_ML = 5.0;
export const SO_GIOT_CHI_THI = 2;
export const CHI_THI_ML = 0.10;

/* Sức chứa bình tam giác, cốc rót và cốc thải */
export const CAP_FLASK = 100;
export const CAP_CUP = 100;
export const WASTE_ML = 600;

/* Dải thanh chọn nồng độ C(NaOH) */
export const C_MIN = 0.050;
export const C_MAX = 0.200;
export const C_STEP = 0.001;
export const C_DEF = 0.100;
export const C_DIGITS = 3;

/* Khoảng pH đổi màu của hai chất chỉ thị và pH điểm tương đương ở 25 °C */
export const PH_TD = 7.00;
export const PH_MIN_DO_THI = 0;
export const PH_MAX_DO_THI = 14;
export const PH_BUOC_DO_THI = 2;
export const SO_LE_DO_THI = 2;
export const PH_PP_MIN = 8.2;
export const PH_PP_MAX = 10.0;
export const PH_MO_MIN = 3.1;
export const PH_MO_MAX = 4.4;

/* Mã màu dung dịch và chất chỉ thị trên bàn */
export const MAU_TRONG = '#dcecf5';
export const MAU_PP_HONG = '#e0489a';
export const MAU_PP_NHAT = '#f3b6d6';
export const MAU_MO_VANG = '#f2c94c';
export const MAU_MO_CAM = '#eb7a34';
export const MAU_MO_DO = '#d94343';
export const HEX_LO_MO = 0xec8a2b;
export const MAU_BAN_CD = '#087b91';
export const MAU_DUONG_PP = '#c2410c';
export const MAU_DUONG_MO = '#087b91';

/* Khối lượng mol (g/mol) và phương trình cân bằng từ kho công thức chung */
export const M_NAOH = molarMass('NaOH');
export const M_HCL = molarMass('HCl');
export const M_NACL = molarMass('NaCl');
export const M_H2O = molarMass('H2O');
export const EQ_CHUAN_DO = equation(['HCl', 'NaOH'], ['NaCl', 'H2O']).text;

/* Thông số hiển thị và bố trí phòng / góc nhìn bàn chuẩn độ (lấy từ bài mốc và khuôn G1) */
export const TOA_DO_BAN_CD = [0, -2.2];
export const THU_TU_CHAI = { naoh: -2.9, hcl: -1.8, pp: -0.9, mo: 0.0, z: -0.85 };
export const DO_MO_TRONG = 0.44;
export const DO_MO_MAU = 0.72;
export const GIU_CAN_CANH_S = 1.2;
export const TOAST_GIAY = 5;
export const CHU_KY_DOC_GIAY = 0.1;
export const HEN_ANH_NHO_MS = [1500, 4500];
export const NGUONG_XOAY_CAM = 0.08;
export const PROPS_PHONG = [
  { kind: 'stool', at: [-2.4, 3.8], opts: { color: 0x4b5563 } },
  { kind: 'coatstand', at: [-22.0, -17.6], ry: 0.5 },
  { kind: 'trolley', at: [18.6, -17.2], ry: -0.2 },
];
export const VIEW_OVERVIEW = { target: [0, 1.8, -1.8], w: 18.0, h: 13.0, el: 22, az: 0, fov: 40, maxDist: 80, cy: 0.5 };
export const VIEW_CD = { target: [0, 1.35, 0.25], w: 8.2, h: 3.4, el: 24, az: -4 };

export function lamTronMl(v) {
  return Math.round(Math.max(0, Number(v) || 0) * 1000) / 1000;
}

export function vDauTheoLuot(luotIdx) {
  const n = V_DAU_CHU_KY.length;
  const idx = (((luotIdx | 0) % n) + n) % n;
  return V_DAU_CHU_KY[idx];
}

export function vDauTheoSeed(seed) {
  const h = Math.imul((Number(seed) | 0) ^ 0x9e3779b9, 0x85ebca6b) >>> 0;
  return V_DAU_CHU_KY[h % V_DAU_CHU_KY.length];
}

export function theTichTuongDuong(cNaOH, vNaOH = V_NAOH, cHCl = C_HCL) {
  return Math.round(((cNaOH * vNaOH) / cHCl) * 1000) / 1000;
}

export function tinhNongDo(vDung, vNaOH = V_NAOH, cHCl = C_HCL) {
  return (cHCl * lamTronMl(vDung)) / vNaOH;
}

export function phTai(vHCl, cNaOH = C_MAU_A, vNaOH = V_NAOH, cHCl = C_HCL) {
  const v = Math.max(0, Number(vHCl) || 0);
  const vTong = vNaOH + v;
  const dc = (cHCl * v - cNaOH * vNaOH) / vTong;
  const h = (dc + Math.sqrt(dc * dc + 4 * KW)) / 2;
  return -Math.log10(h);
}

export function trangThaiBinh(vHCl, cNaOH = C_MAU_A, chiThi = 'pp', vNaOH = V_NAOH, cHCl = C_HCL) {
  const v = lamTronMl(vHCl);
  const nOH0 = cNaOH * vNaOH;
  const nH0 = cHCl * v;
  const nPhanUng = Math.min(nOH0, nH0);
  const nOHDu = Math.max(0, nOH0 - nH0);
  const nHDu = Math.max(0, nH0 - nOH0);
  const vTong = vNaOH + v;
  const cNaIon = nOH0 / vTong;
  const cClIon = nH0 / vTong;
  const ph = phTai(v, cNaOH, vNaOH, cHCl);
  const vTd = theTichTuongDuong(cNaOH, vNaOH, cHCl);

  if (!chiThi) {
    return {
      mau: 'không màu',
      hex: MAU_TRONG,
      trangThai: 'chua_toi',
      ph,
      vTd,
      vTong,
      nOH0,
      nH0,
      nPhanUng,
      nOHDu,
      nHDu,
      cNaIon,
      cClIon,
    };
  }

  if (chiThi === 'mo') {
    const mau = ph > PH_MO_MAX ? 'vàng' : ph >= PH_MO_MIN ? 'da cam' : 'đỏ';
    const hex = ph > PH_MO_MAX ? MAU_MO_VANG : ph >= PH_MO_MIN ? MAU_MO_CAM : MAU_MO_DO;
    const trangThai = ph > PH_MO_MAX ? 'chua_toi' : ph >= PH_MO_MIN ? 'hop_le' : 'qua_diem_cuoi';
    return { mau, hex, trangThai, ph, vTd, vTong, nOH0, nH0, nPhanUng, nOHDu, nHDu, cNaIon, cClIon };
  }

  const mau = v >= vTd - 1e-6 ? 'không màu' : v >= vTd - BAO_TRUOC_ML - 1e-6 ? 'hồng rất nhạt' : 'hồng';
  const hex = v >= vTd - 1e-6 ? MAU_TRONG : v >= vTd - BAO_TRUOC_ML - 1e-6 ? MAU_PP_NHAT : MAU_PP_HONG;
  const trangThai = v < vTd - 1e-6 ? 'chua_toi' : v <= vTd + DUNG_SAI_PP_ML + 1e-6 ? 'hop_le' : 'qua_diem_cuoi';
  return { mau, hex, trangThai, ph, vTd, vTong, nOH0, nH0, nPhanUng, nOHDu, nHDu, cNaIon, cClIon };
}

export function duongCongPh(vMax, cNaOH = C_MAU_A, vNaOH = V_NAOH, cHCl = C_HCL) {
  const vm = lamTronMl(vMax);
  const pts = [];
  const n = Math.floor((vm + 1e-9) / DROP_ML);
  for (let i = 0; i <= n; i++) {
    const v = lamTronMl(i * DROP_ML);
    pts.push([v, phTai(v, cNaOH, vNaOH, cHCl)]);
  }
  if (!pts.length) pts.push([0, phTai(0, cNaOH, vNaOH, cHCl)]);
  else if (pts[pts.length - 1][0] < vm - 1e-6) pts.push([vm, phTai(vm, cNaOH, vNaOH, cHCl)]);
  return pts;
}

export function thongKeLuot(rows, chiThi = 'pp') {
  const hopLe = (rows || []).filter((r) => r && r.chiThi === chiThi && r.trangThai === 'hop_le');
  const soHopLe = hopLe.length;
  const duBaLuot = soHopLe >= SO_LUOT_LAP;
  if (!duBaLuot) return { soHopLe, duBaLuot: false, vTb: null, cTuVTb: null };
  const vTb = hopLe.reduce((acc, r) => acc + r.vDung, 0) / soHopLe;
  const cTuVTb = (C_HCL * vTb) / V_NAOH;
  return { soHopLe, duBaLuot: true, vTb, cTuVTb };
}

export function coNhomDuBa(rows) {
  return thongKeLuot(rows, 'pp').duBaLuot || thongKeLuot(rows, 'mo').duBaLuot;
}

export function duDieuKienB2(rows, daChotDungC) {
  return Boolean(daChotDungC) && thongKeLuot(rows, 'pp').duBaLuot && thongKeLuot(rows, 'mo').soHopLe >= SO_LUOT_DOI_CHUNG_MO;
}

function bamSeed32(seed) {
  let x = (Number(seed) | 0) ^ 0x9e3779b9;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return (x ^ (x >>> 16)) >>> 0;
}

export function nongDoAn(seed) {
  return MUC_MAU_B[bamSeed32(seed) % MUC_MAU_B.length];
}

export function seedMoi(seedCu) {
  const cCu = nongDoAn(seedCu);
  let s = ((Number(seedCu) | 0) + 1) | 0;
  if (s <= 0) s = 1;
  while (nongDoAn(s) === cCu) {
    s = (s + 1) | 0;
    if (s <= 0) s = 1;
  }
  return s;
}

export function datNongDo(cTinh, cThuc) {
  return Number.isFinite(cTinh) && Number.isFinite(cThuc) && Math.abs(cTinh - cThuc) <= SAI_SO_C + 1e-9;
}
