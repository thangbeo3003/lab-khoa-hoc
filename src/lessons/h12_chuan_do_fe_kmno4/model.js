/* Mô hình hoá học thuần hàm · CHEM12-48 · Chuẩn độ muối Fe(II) bằng dung dịch thuốc tím (Hoá 12, bài 27, tr. 132).
   Tự tính toàn bộ lượng mol, nồng độ ion (gồm cả SO₄²⁻ và K⁺ khán giả), màu dung dịch theo số giọt KMnO₄ dư,
   thể tích trung bình 3 lượt hợp lệ đầu tiên và phép chấm nồng độ C(FeSO₄). Không đụng DOM. */
import { molarMass, equation } from '../../chem/formula.js';

/* ---------- Phương trình phản ứng và khối lượng mol từ kho chung ---------- */
export const PHAN_UNG_CHUAN_DO = equation(
  ['FeSO4', 'KMnO4', 'H2SO4'],
  ['Fe2(SO4)3', 'MnSO4', 'K2SO4', 'H2O'],
);
export const EQ_CHUAN_DO = PHAN_UNG_CHUAN_DO.text;
export const EQ_ION_RUT_GON = '5Fe²⁺ + MnO₄⁻ + 8H⁺ → 5Fe³⁺ + Mn²⁺ + 4H₂O';

export const KHOI_LUONG_MOL = Object.freeze({
  Fe: +molarMass('Fe').toFixed(3),
  FeSO4: +molarMass('FeSO4').toFixed(3),
  KMnO4: +molarMass('KMnO4').toFixed(3),
  H2SO4: +molarMass('H2SO4').toFixed(3),
  Fe2SO4_3: +molarMass('Fe2(SO4)3').toFixed(3),
  MnSO4: +molarMass('MnSO4').toFixed(3),
  K2SO4: +molarMass('K2SO4').toFixed(3),
  H2O: +molarMass('H2O').toFixed(3),
});

/* ---------- Hằng số định lượng theo bảng thiết kế đã duyệt ---------- */
export const TI_LE_FE_KMNO4 = 5;
export const TI_LE_H_KMNO4 = 8;

export const C_KMNO4 = 0.020;          /* M — dung dịch chuẩn KMnO₄ trên buret */
export const V_MAU = 10.0;             /* mL — thể tích mẫu FeSO₄ hút bằng pipette bầu */
export const V_ACID = 5.0;             /* mL — thể tích H₂SO₄ 1,0 M thêm vào bình (giao diện: khoảng 5 mL) */
export const C_ACID = 1.0;             /* M — nồng độ dung dịch H₂SO₄ loãng */
export const V_TRANG_BURET = 5.0;      /* mL — lượng KMnO₄ tráng buret ở lượt đầu */
export const DROP_ML = 0.05;           /* mL — thể tích 1 giọt từ buret */

export const MUC_TITRATE = [
  { ten: 'Chảy nhanh', ml: 1.00 },
  { ten: 'Từng giọt', ml: 0.05 },
];

export const GAN_DIEM_CUOI_ML = 1.00;  /* mL — vùng mất màu chậm trước V_tđ báo chuyển sang Từng giọt */
export const DU_TIM_DAM_ML = 1.00;     /* mL — ngưỡng dư KMnO₄ đổi hẳn từ tím hồng sang tím đậm */

export const CAP_BURET = 25.0;         /* mL — dung tích buret chuẩn */
export const V_ROT_COC = CAP_BURET + V_TRANG_BURET; /* 30,0 mL — rót từ chai KMnO₄ ra cốc rót để tráng (5 mL) và nạp buret (≤ 25 mL) */
export const VACH_BURET = 0.1;         /* mL — độ chia nhỏ nhất của buret (đọc tới 0,05 mL) */
export const V_DAU_MAU = [0.00, 0.20, 0.10, 0.30];
export const SO_LUOT_LAP = 3;          /* số phép đo lặp hợp lệ bắt buộc theo SGK tr. 132 */

export const C_MAU_B2 = 0.100;         /* M — nồng độ thực của mẫu A ở bước 2 (V_tđ = 10,00 mL) */
export const MIEN_AN = [0.060, 0.140]; /* M — miền nồng độ mẫu ẩn ở bước 3 */
export const MUC_AN = [0.064, 0.085, 0.114, 0.135]; /* M — 4 mức mẫu ẩn khác hẳn bước 2 */

export const RANGE_C = {
  min: 0.050,
  max: 0.150,
  step: 0.001,
  digits: 3,
  unit: 'M',
};
export const SAI_SO_CHAM = 0.003;      /* M — sai số cho phép khi chấm C(FeSO₄) theo V̄ */

export const CAP_FLASK = 100;          /* mL — bình tam giác */
export const CAP_CUP = 50;             /* mL — cốc rót KMnO₄ */
export const WASTE_ML = 600;           /* mL — cốc thải chứa tới 14 lượt qua hai bước */

export const NHAN_LUOT = Object.freeze({
  chua_toi: 'chưa tới điểm cuối',
  hop_le: 'hồng nhạt bền',
  qua_diem_cuoi: 'quá điểm cuối',
});

/* ---------- Bảng mã màu dung dịch ---------- */
export const HEX_TRONG = '#dcecf5';
export const HEX_FESO4 = '#cfe6cf';
export const HEX_DAU_LUOT = '#d7e9db';
export const HEX_SAT_TD = '#ebe8d5';
export const HEX_HONG_NHAT = '#f2bfd6';
export const HEX_QUA_TAY = '#bf5ea8';
export const HEX_KMNO4 = '#8d3a9c';

export const SO_CON_FESO4 = 0xcfe6cf;
export const SO_CON_KMNO4 = 0x8d3a9c;

/* ---------- Hằng số hiển thị / nhịp giao diện ---------- */
export const DO_MO_TRONG = 0.38;
export const DO_MO_MAU_NHAT = 0.48;
export const DO_MO_HONG_NHAT = 0.62;
export const DO_MO_QUA_TAY = 0.78;
export const DO_MO_KMNO4 = 0.88;

export const TOAST_GIAY = 4.6;
export const CHU_KY_DOC_GIAY = 0.15;
export const HEN_ANH_NHO_MS = [120, 900];
export const NGUONG_XOAY_CAM = 0.35;
export const GIU_CAN_CANH_S = 1.1;

/* ---------- Hàm phụ nội suy màu và làm tròn ---------- */
export function lamTronMl(v) {
  return +(Math.round((Number(v) || 0) * 100) / 100).toFixed(2);
}

export function tronMauHex(hexA, hexB, t) {
  const k = Math.min(1, Math.max(0, Number(t) || 0));
  const a = parseInt(String(hexA).replace('#', ''), 16);
  const b = parseInt(String(hexB).replace('#', ''), 16);
  const ch = (sh) => Math.round(((a >> sh) & 255) + (((b >> sh) & 255) - ((a >> sh) & 255)) * k);
  return '#' + ((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1);
}

/* ---------- Các hàm tính toán chuẩn độ chính ---------- */
export function vDauLuot(chiSoLuot) {
  const idx = Math.max(0, Math.trunc(Number(chiSoLuot) || 0));
  return V_DAU_MAU[idx % V_DAU_MAU.length];
}

export function vTuongDuong(cMau, vMau = V_MAU, cChuan = C_KMNO4) {
  return +((vMau * cMau) / (TI_LE_FE_KMNO4 * cChuan)).toFixed(4);
}

export function trangThaiBinh(vThemRaw, cMau = C_MAU_B2, vMau = V_MAU, vAcid = V_ACID) {
  const vThem = Math.max(0, Number(vThemRaw) || 0);
  const nFe20 = vMau * cMau;                 /* mmol Fe²⁺ ban đầu */
  const nH2SO40 = vAcid * C_ACID;            /* mmol H₂SO₄ thêm vào */
  const nH0 = 2 * nH2SO40;                   /* mmol H⁺ ban đầu */
  const nKMnO4 = vThem * C_KMNO4;            /* mmol KMnO₄ đã nhỏ */

  const ext = Math.min(nFe20 / TI_LE_FE_KMNO4, nKMnO4, nH0 / TI_LE_H_KMNO4);
  const nFe2Con = +Math.max(0, nFe20 - TI_LE_FE_KMNO4 * ext).toFixed(6);
  const nFe3 = +(TI_LE_FE_KMNO4 * ext).toFixed(6);
  const nMnO4Du = +Math.max(0, nKMnO4 - ext).toFixed(6);
  const nMn2 = +ext.toFixed(6);
  const nHCon = +Math.max(0, nH0 - TI_LE_H_KMNO4 * ext).toFixed(6);
  const nSO4 = +(nFe20 + nH2SO40).toFixed(6); /* ion khán giả SO₄²⁻ bảo toàn */
  const nK = +nKMnO4.toFixed(6);              /* ion khán giả K⁺ bảo toàn */
  const vTong = +(vMau + vAcid + vThem).toFixed(4);

  const vTd = vTuongDuong(cMau, vMau);
  const duMl = +(vThem - vTd).toFixed(4);

  const phanLoai = duMl < 0.0499 ? 'chua_toi' : duMl <= 0.2001 ? 'hop_le' : 'qua_diem_cuoi';
  const ganDiemCuoi = phanLoai === 'chua_toi' && vThem > 0 && (vTd - vThem) <= GAN_DIEM_CUOI_ML + 1e-4;

  const tiLePhanUng = nFe20 > 0 ? Math.min(1, ext / (nFe20 / TI_LE_FE_KMNO4)) : 0;
  let mauHex = HEX_DAU_LUOT;
  let doMo = DO_MO_MAU_NHAT;
  if (vThem <= 0) {
    mauHex = HEX_DAU_LUOT;
    doMo = DO_MO_MAU_NHAT;
  } else if (phanLoai === 'chua_toi') {
    mauHex = tronMauHex(HEX_DAU_LUOT, HEX_SAT_TD, tiLePhanUng);
    doMo = DO_MO_MAU_NHAT;
  } else if (phanLoai === 'hop_le') {
    mauHex = HEX_HONG_NHAT;
    doMo = DO_MO_HONG_NHAT;
  } else if (duMl >= DU_TIM_DAM_ML - 1e-6) {
    mauHex = HEX_KMNO4;
    doMo = DO_MO_KMNO4;
  } else {
    mauHex = HEX_QUA_TAY;
    doMo = DO_MO_QUA_TAY;
  }

  return {
    vThem: +vThem.toFixed(2),
    vTong,
    vTd,
    duMl,
    nFe20: +nFe20.toFixed(6),
    nH2SO40: +nH2SO40.toFixed(6),
    nH0: +nH0.toFixed(6),
    nKMnO4: +nKMnO4.toFixed(6),
    nFe2Con,
    nFe3,
    nMnO4Du,
    nMn2,
    nHCon,
    nSO4,
    nK,
    cFe2: +(nFe2Con / vTong).toFixed(6),
    cFe3: +(nFe3 / vTong).toFixed(6),
    cMn2: +(nMn2 / vTong).toFixed(6),
    cH: +(nHCon / vTong).toFixed(6),
    cSO4: +(nSO4 / vTong).toFixed(6),
    cK: +(nK / vTong).toFixed(6),
    cMnO4Um: +((nMnO4Du / vTong) * 1e6).toFixed(2),
    phanLoai,
    hopLe: phanLoai === 'hop_le',
    nhan: NHAN_LUOT[phanLoai],
    ganDiemCuoi,
    mauHex,
    doMo,
  };
}

export function ghiLuot(vDauRaw, vCuoiRaw, cMau = C_MAU_B2) {
  const vDau = lamTronMl(vDauRaw);
  const vCuoi = lamTronMl(vCuoiRaw);
  const vDung = +(vCuoi - vDau).toFixed(2);
  const st = trangThaiBinh(vDung, cMau);
  return {
    vDau,
    vCuoi,
    vDung,
    phanLoai: st.phanLoai,
    hopLe: st.phanLoai === 'hop_le',
    nhan: NHAN_LUOT[st.phanLoai],
    mauHex: st.mauHex,
  };
}

/* Chỉ lấy đúng 3 lượt hợp lệ đầu tiên theo quy tắc chuẩn độ của đề */
export function cacLuotHopLeDau(rows) {
  if (!Array.isArray(rows)) return [];
  return rows.filter((r) => r && r.hopLe === true).slice(0, SO_LUOT_LAP);
}

export function demLuotHopLe(rows) {
  if (!Array.isArray(rows)) return 0;
  return rows.filter((r) => r && r.hopLe === true).length;
}

export function vTrungBinh(rows) {
  const ds = cacLuotHopLeDau(rows);
  if (ds.length < SO_LUOT_LAP) return null;
  const tong = ds.reduce((s, r) => s + Number(r.vDung || 0), 0);
  return +(tong / SO_LUOT_LAP).toFixed(2);
}

export function tinhNongDo(vTb, vMau = V_MAU, cChuan = C_KMNO4) {
  if (!Number.isFinite(vTb)) return null;
  return +((TI_LE_FE_KMNO4 * cChuan * vTb) / vMau).toFixed(3);
}

/* ---------- Băm 32-bit tất định không xen kẽ đều cho mẫu ẩn bước 3 ---------- */
export function bamSeed32(seed) {
  let x = ((Math.trunc(Number(seed) || 1) + 0x9e3779b9) | 0) >>> 0;
  x ^= x >>> 16;
  x = Math.imul(x, 0x85ebca6b) >>> 0;
  x ^= x >>> 13;
  x = Math.imul(x, 0xc2b2ae35) >>> 0;
  x ^= x >>> 16;
  return x >>> 0;
}

export function nongDoAn(seed) {
  const idx = bamSeed32(seed) % MUC_AN.length;
  return MUC_AN[idx];
}

export function seedMoi(seedCu) {
  const goc = Math.max(1, Math.trunc(Number(seedCu) || 1));
  const cCu = nongDoAn(goc);
  let s = goc + 1;
  for (let i = 0; i < 64; i += 1) {
    if (nongDoAn(s) !== cCu) return s;
    s += 1;
  }
  return goc + 1;
}

export function chamNongDo(cNhapRaw, rows) {
  const vTb = vTrungBinh(rows);
  if (vTb === null) return { dat: false, vTb: null, cDung: null };
  const cNhap = Number(cNhapRaw);
  const cDung = tinhNongDo(vTb);
  const dat = Number.isFinite(cNhap) && Math.abs(cNhap - cDung) <= SAI_SO_CHAM + 1e-9;
  return { dat, vTb, cDung };
}
