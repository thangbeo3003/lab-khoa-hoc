// Mô hình định lượng và định tính cho bài CHEM12-04: Thử màu ngọn lửa và phổ phát xạ (Hoá 12, bài 24, tr. 112).
// Mọi con số dùng ở giao_an.js và lesson.js đều xuất từ tệp này và có dòng đối ứng trong facts.md.
// Chú thích chèn giữa dòng nhiều lệnh dùng /* */.
import { molarMass } from '../../chem/formula.js';

/* Hằng số vật lý cơ bản theo CODATA (nguồn: khoa_hoc) */
export const H_PLANCK = 6.62607015e-34;
export const C_LIGHT = 2.99792458e8;
export const EV_J = 1.602176634e-19;
export const HC_EV_NM = ((H_PLANCK * C_LIGHT) / EV_J) * 1e9;

/* Khối lượng mol nguyên tử và phân tử theo IUPAC (nguồn: khoa_hoc) */
export const M_LI = 6.94;
export const M_SR = 87.62;
export const M_HCL = +molarMass('HCl').toFixed(3);
export const M_LICL = 42.39;
export const M_SRCL2 = 158.52;

/* Nồng độ dung dịch mẫu ở phần Tiến hành và Sát hạch (nguồn: bai_tu_dat) */
export const CONC_TIEN_HANH = 1.0;
export const CONC_TAP_TIEN_HANH = 0.1;
export const CONC_SAT_HACH = 0.5;
export const CONC_TAP_SAT_HACH = 0.05;
export const TY_LE_TAP_NA = 0.1;

/* Thể tích màng bám trên đầu vòng dây Pt, vết cặn lưu lại và cốc HCl rửa dây (nguồn: bai_tu_dat) */
export const V_MANG_ML = 0.01;
export const TY_LE_TON = 0.1;
export const V_HCL_ML = 30;
export const C_HCL_M = 2.0;
export const CAP_COC_HCL_ML = 100;
export const WASTE_ML = 600;

/* Thời lượng các động tác đốt, soi kính và rửa dây (nguồn: bai_tu_dat) */
export const DUR_FLAME = 3.0;
export const DUR_VIEW = 3.0;
export const DUR_CLEAN = 2.0;

/* Bảng mã màu hiển thị trên bàn 2D / 3D và hệ số pha màu dây chưa rửa (nguồn: bai_tu_dat) */
export const HEX_LUA_NEN = '#4da6ff';
export const HEX_COBALT_TOI = '#1d3b72';
export const HEX_COBALT_TIM = '#c84b9e';
export const HEX_COBALT_LI = '#5a224b';
export const HEX_DUNG_DICH_TRONG = '#dcecf5';
export const TY_LE_PHA_NA = 0.75;
export const TY_LE_PHA_KHAC = 0.65;

/* Bảng thuộc tính quang phổ và màu ngọn lửa của từng mẫu muối chloride */
export const MAU_ION = {
  Li: {
    ma: 'Li', ct: 'LiCl', ion: 'Li⁺', tenEn: 'Lithium chloride',
    tenMau: 'đỏ tía', tenMauHoa: 'Đỏ tía', hexLua: '#e0243c',
    tenCobalt: 'đỏ sẫm tối', chipCobalt: 'đỏ sẫm tối', hexCobalt: HEX_COBALT_LI,
    vachNm: [670.8], coNa: false, coK: false, mMol: M_LICL,
  },
  Na: {
    ma: 'Na', ct: 'NaCl', ion: 'Na⁺', tenEn: 'Sodium chloride',
    tenMau: 'vàng tươi', tenMauHoa: 'Vàng tươi', hexLua: '#ffbe0b',
    tenCobalt: 'tối xanh sẫm (mất ánh vàng)', chipCobalt: 'tối, mất vàng', hexCobalt: HEX_COBALT_TOI,
    vachNm: [589.0], coNa: true, coK: false, mMol: +molarMass('NaCl').toFixed(3),
  },
  K: {
    ma: 'K', ct: 'KCl', ion: 'K⁺', tenEn: 'Potassium chloride',
    tenMau: 'tím nhạt', tenMauHoa: 'Tím nhạt', hexLua: '#b565f2',
    tenCobalt: 'tím hồng', chipCobalt: 'tím hồng', hexCobalt: HEX_COBALT_TIM,
    vachNm: [404.4, 766.5], coNa: false, coK: true, mMol: +molarMass('KCl').toFixed(3),
  },
  Ca: {
    ma: 'Ca', ct: 'CaCl₂', ion: 'Ca²⁺', tenEn: 'Calcium chloride',
    tenMau: 'đỏ cam', tenMauHoa: 'Đỏ cam', hexLua: '#ff5a1f',
    tenCobalt: null, chipCobalt: null, hexCobalt: null,
    vachNm: [], coNa: false, coK: false, mMol: +molarMass('CaCl2').toFixed(3),
  },
  Sr: {
    ma: 'Sr', ct: 'SrCl₂', ion: 'Sr²⁺', tenEn: 'Strontium chloride',
    tenMau: 'đỏ son', tenMauHoa: 'Đỏ son', hexLua: '#dc143c',
    tenCobalt: null, chipCobalt: null, hexCobalt: null,
    vachNm: [], coNa: false, coK: false, mMol: M_SRCL2,
  },
  Ba: {
    ma: 'Ba', ct: 'BaCl₂', ion: 'Ba²⁺', tenEn: 'Barium chloride',
    tenMau: 'lục vàng', tenMauHoa: 'Lục vàng', hexLua: '#7ed957',
    tenCobalt: null, chipCobalt: null, hexCobalt: null,
    vachNm: [], coNa: false, coK: false, mMol: +molarMass('BaCl2').toFixed(3),
  },
  NaK: {
    ma: 'NaK', ct: 'KCl + NaCl', ion: 'K⁺ + Na⁺', tenEn: 'Potassium chloride + sodium chloride',
    tenMau: 'vàng tươi', tenMauHoa: 'Vàng tươi', hexLua: '#ffbe0b',
    tenCobalt: 'tím hồng', chipCobalt: 'lộ tím hồng', hexCobalt: HEX_COBALT_TIM,
    vachNm: [404.4, 589.0, 766.5], coNa: true, coK: true, mMol: +molarMass('KCl').toFixed(3),
  },
};

export const DANH_SACH_IA = ['Li', 'Na', 'K'];
export const DANH_SACH_IIA = ['Ca', 'Sr', 'Ba'];
export const DANH_SACH_LOC = ['Na', 'K', 'NaK'];
export const LO_AN = ['X', 'Y', 'Z'];

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const tachRgb = (hex) => {
  const n = parseInt(String(hex).replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/* Nội suy tuyến tính từng kênh RGB với Math.round */
export function phaMau(hexA, hexB, k) {
  const t = clamp01(k), a = tachRgb(hexA), b = tachRgb(hexB);
  const c = a.map((v, i) => Math.round(v + (b[i] - v) * t));
  return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
}

/* Định dạng danh sách bước sóng nm dùng dấu phẩy thập phân tiếng Việt */
export function fmtVach(vachNm) {
  if (!vachNm || !vachNm.length) return 'không có vạch';
  return vachNm.map((nm) => Number(nm).toFixed(1).replace('.', ',')).join('; ') + ' nm';
}

/* Tính năng lượng một photon phát xạ ΔE = h·c/λ từ bước sóng nm */
export function nangLuongPhoton(nm) {
  const j = (H_PLANCK * C_LIGHT) / (nm * 1e-9);
  const ev = HC_EV_NM / nm;
  return { j, ev, evTron: Math.round(ev * 100) / 100 };
}

/* Lượng chất trên màng 0,01 mL bám đầu vòng dây Pt và lượng vết tồn sau khi đốt */
export function luongTrenDay(maMau, concM = CONC_TIEN_HANH) {
  const info = MAU_ION[maMau];
  const nChinhMmol = +(V_MANG_ML * concM).toFixed(6);
  const nTapNaMmol = maMau === 'NaK' ? +(V_MANG_ML * (concM * TY_LE_TAP_NA)).toFixed(6) : 0;
  const mgChinh = +(nChinhMmol * info.mMol).toFixed(6);
  const mgTapNa = maMau === 'NaK' ? +(nTapNaMmol * MAU_ION.Na.mMol).toFixed(6) : 0;
  const nTonSauDotMmol = +(nChinhMmol * TY_LE_TON).toFixed(6);
  return { nChinhMmol, nTapNaMmol, mgChinh, mgTapNa, nTonSauDotMmol };
}

/* Rửa vòng dây Pt trong 30 mL HCl 2,0 M rồi đốt kiểm tra lửa nền xanh */
export function ruaDayHcl(soLanDaRua, nTonMmol = V_MANG_ML * CONC_TIEN_HANH * TY_LE_TON) {
  const hclBanDauMmol = V_HCL_ML * C_HCL_M;
  const hclTieuThuMmol = +(2 * nTonMmol).toFixed(6);
  const hclConLaiMmol = +Math.max(0, hclBanDauMmol - (soLanDaRua + 1) * hclTieuThuMmol).toFixed(6);
  return { wireClean: true, mauTon: null, hexLua: HEX_LUA_NEN, hclTieuThuMmol, hclConLaiMmol };
}

/* Kết quả đốt mẫu mới trên vòng dây Pt (xét cả trường hợp dây sạch và dây còn vết mẫu cũ G3.4) */
export function dotVongDay(maMauMoi, maMauTon = null, concM = CONC_TIEN_HANH) {
  const mMoi = MAU_ION[maMauMoi];
  const luong = luongTrenDay(maMauMoi, concM);
  if (!maMauTon) {
    return {
      ...mMoi,
      ...luong,
      ban: false,
      hopLe: true,
      trangThaiDay: 'sạch',
    };
  }
  const mTon = MAU_ION[maMauTon];
  let hexLua;
  let tenMau;
  if (mMoi.coNa && mTon.coNa) {
    hexLua = MAU_ION.Na.hexLua;
    tenMau = 'vàng lấn màu (dây chưa rửa)';
  } else if (mMoi.coNa || mTon.coNa) {
    const hexKia = mMoi.coNa ? mTon.hexLua : mMoi.hexLua;
    hexLua = phaMau(hexKia, MAU_ION.Na.hexLua, TY_LE_PHA_NA);
    tenMau = 'vàng lấn màu (dây chưa rửa)';
  } else {
    hexLua = phaMau(mTon.hexLua, mMoi.hexLua, TY_LE_PHA_KHAC);
    tenMau = 'lẫn màu mẫu cũ (dây chưa rửa)';
  }
  const vachNm = [...new Set([...mTon.vachNm, ...mMoi.vachNm])].sort((a, b) => a - b);
  const coK = mMoi.coK || mTon.coK;
  const coNa = mMoi.coNa || mTon.coNa;
  const coLi = maMauMoi === 'Li' || maMauTon === 'Li';
  const hexCobalt = coK ? HEX_COBALT_TIM : coLi ? HEX_COBALT_LI : HEX_COBALT_TOI;
  const tenCobalt = coK ? 'tím hồng (dây chưa rửa)' : coLi ? 'đỏ sẫm tối (dây chưa rửa)' : 'tối xanh sẫm (dây chưa rửa)';
  const chipCobalt = coK ? 'tím hồng (lẫn)' : coLi ? 'đỏ sẫm tối (lẫn)' : 'tối, mất vàng';
  return {
    ...mMoi,
    ...luong,
    coNa,
    coK,
    hexLua,
    tenMau,
    tenMauHoa: tenMau.charAt(0).toUpperCase() + tenMau.slice(1),
    hexCobalt,
    tenCobalt,
    chipCobalt,
    vachNm,
    ban: true,
    hopLe: false,
    trangThaiDay: 'dây chưa rửa (lẫn màu)',
  };
}

/* Hoán vị 3 mẫu mất nhãn cho bước 5 Sát hạch bằng hàm băm 32-bit tất định */
export const HOAN_VI_AN = [
  ['Li', 'Na', 'NaK'],
  ['Li', 'NaK', 'Na'],
  ['Na', 'Li', 'NaK'],
  ['Na', 'NaK', 'Li'],
  ['NaK', 'Li', 'Na'],
  ['NaK', 'Na', 'Li'],
];

export function bam32(seed) {
  let x = (Math.trunc(seed) + 0x9e3779b9) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0;
  return (x ^ (x >>> 16)) >>> 0;
}

export const xaoIdx = (seed) => bam32(seed) % HOAN_VI_AN.length;

export function xao(seed) {
  const p = HOAN_VI_AN[xaoIdx(seed)];
  return { X: p[0], Y: p[1], Z: p[2] };
}

export function nextSeed(seed) {
  const cur = xaoIdx(seed);
  let s = Math.trunc(seed) + 1;
  while (xaoIdx(s) === cur) s += 1;
  return s;
}

export function seedDauPhien() {
  const ngauNhien = ((Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0) % 90000 + 1;
  /* Tránh mở đầu ngay bằng hoán vị xuôi ['Li', 'Na', 'NaK'] để học sinh phải thử thật mới biết thứ tự */
  return xaoIdx(ngauNhien) === 0 ? nextSeed(ngauNhien) : ngauNhien;
}

export function kiemNhan(gan, seed) {
  if (!gan || !gan.X || !gan.Y || !gan.Z) return { du: false, trung: false, dat: false };
  const trung = new Set([gan.X, gan.Y, gan.Z]).size < 3;
  const dapAn = xao(seed);
  const dungCaBa = gan.X === dapAn.X && gan.Y === dapAn.Y && gan.Z === dapAn.Z;
  return { du: true, trung, dat: !trung && dungCaBa };
}
