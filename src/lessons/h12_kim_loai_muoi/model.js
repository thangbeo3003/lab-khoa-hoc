/* MÔ HÌNH HOÁ HỌC bài CHEM12-35 · Kim loại tác dụng với dung dịch muối (đinh sắt trong CuSO₄).
   Hàm thuần không phụ thuộc DOM/Three.js; dùng chung cho cảnh 2D/3D, chip, ô đọc và bảng số liệu.
   Nguồn của mọi con số ghi tại facts.md cùng thư mục. */

import { molarMass, equation } from '../../chem/formula.js';

export const V_ONG = 3.0;
export const DRAW_ML = 1.5;
export const C_NGAM = 0.1;
export const C_AN = 0.05;
export const NHIET_DO_C = 25;
export const WASTE_ML = 100;

export const M_DINH_FE_G = 0.5;
export const M_DAY_CU_G = 0.3;
export const SO_DINH_NGAM = 1;
export const SO_DAY_NGAM = 1;
export const SO_DAY_AN = 2;

export const T_MOT_NUA_FE_CU = 5.0;
export const T_MOT_NUA_CU_AG = 2.5;

export const MUC_TG_NGAM = [5, 15, 30];
export const TG_MAC_DINH = 15;
export const TG_AN_PHUT = 10;
export const GIAY_MOI_PHUT = 60;
export const WINDOW_AN = TG_AN_PHUT * GIAY_MOI_PHUT;

export const THUC_NGAM_GIAY = 3.6;
export const THUC_AN_GIAY = 3.5;
export const SPEED_AN = WINDOW_AN / THUC_AN_GIAY;

export const SO_MOC_FE_CU_CAN = 2;
export const SO_LUOT_CU_FE_CAN = 1;

export const DS_SAT_HACH = ['AgNO3', 'ZnSO4'];
export const KY_HIEU_AN = ['X', 'Y'];

export const CONG_THUC = {
  Fe: 'Fe',
  Cu: 'Cu',
  Ag: 'Ag',
  CuSO4: 'CuSO₄',
  FeSO4: 'FeSO₄',
  AgNO3: 'AgNO₃',
  ZnSO4: 'ZnSO₄',
  'Cu(NO3)2': 'Cu(NO₃)₂',
};

export const MAU = {
  khongMau: '#dcecf5',
  cuso4: '#58b6ee',
  cuso4Hex: 0x58b6ee,
  feso4: '#cfe6cf',
  feso4Hex: 0xcfe6cf,
  fe2d: '#6e7379',
  fe3d: 0x6f757b,
  cu2d: '#b5552e',
  cu3d: 0xc7713f,
  ag2d: '#dfe3e8',
  ag3d: 0xe6e8ea,
  banNgam: '#087b91',
  banAn: '#0f766e',
};

export const HIEN_THI = {
  giuCanCanh: 1.6,
  opacityCuSO4: 0.66,
  opacityFeSO4: 0.46,
  opacityKhongMau: 0.42,
  nhipDongHoMs: 190,
  nhipOdocGiay: 0.1,
  toastGiay: 5,
  toastSayGiay: 5.5,
  toastMarkGiay: 5,
  nguongXoayCam: 0.08,
  toiDaDongBang: 8,
  henAnhNhoVaoMs: 400,
  henAnhNho1Ms: 1500,
  henAnhNho2Ms: 4500,
  nguongDangPhu: 0.08,
};

export const PT_FE_CU = equation(['Fe', 'CuSO4'], ['FeSO4', 'Cu']);
export const PT_CU_AG = equation(['Cu', 'AgNO3'], ['Cu(NO3)2', 'Ag']);
export const EQ_FE_CU = PT_FE_CU.text;
export const EQ_CU_AG = PT_CU_AG.text;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const fmt = (x, d = 1) => Number(x).toFixed(d).replace('.', ',');

function parseRgb(hex) {
  const h = hex.startsWith('#') ? hex.slice(1) : hex;
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

export function lerpHex(hexA, hexB, k) {
  const t = clamp(k, 0, 1);
  const a = parseRgb(hexA);
  const b = parseRgb(hexB);
  return (
    '#' +
    a
      .map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0'))
      .join('')
  );
}

export function windowNgam(phut = TG_MAC_DINH) {
  return (phut || TG_MAC_DINH) * GIAY_MOI_PHUT;
}

export function speedNgam(phut = TG_MAC_DINH) {
  return windowNgam(phut) / THUC_NGAM_GIAY;
}

/* Phương trình hiển thị trên dải đáy bàn ngam đổi theo cặp kim loại – muối đang chạy (KT8, S20) */
export function phuongTrinhNgam(kimLoai, muoi) {
  if (!muoi && !kimLoai) return EQ_FE_CU;
  if (muoi === 'CuSO4' && (!kimLoai || kimLoai === 'Fe')) return EQ_FE_CU;
  if (muoi === 'FeSO4' && (!kimLoai || kimLoai === 'Cu')) {
    return 'Cu + FeSO₄ → không phản ứng';
  }
  const kl = CONG_THUC[kimLoai] || 'Fe';
  const dd = CONG_THUC[muoi] || 'CuSO₄';
  return `${kl} + ${dd} → không phản ứng`;
}

/* Màu dung dịch nội suy tuyến tính RGB theo tiến độ h và nồng độ ion có màu */
export function mauDungDich(muoi, h = 0, vMl = V_ONG, cM = C_NGAM) {
  const p = clamp(h || 0, 0, 1);
  if (muoi === 'CuSO4') return lerpHex(MAU.cuso4, MAU.feso4, p);
  if (muoi === 'FeSO4') return MAU.feso4;
  if (muoi === 'AgNO3') {
    const nCuTan = (vMl * cM * p) / 2;
    const concCu = vMl > 0 ? nCuTan / vMl : 0;
    const doDam = clamp(concCu / C_NGAM, 0, 1);
    return lerpHex(MAU.khongMau, MAU.cuso4, doDam);
  }
  return MAU.khongMau;
}

export function doMoDungDich(muoi, h = 0, vMl = V_ONG, cM = C_NGAM) {
  const p = clamp(h || 0, 0, 1);
  if (muoi === 'CuSO4') {
    return HIEN_THI.opacityCuSO4 + (HIEN_THI.opacityFeSO4 - HIEN_THI.opacityCuSO4) * p;
  }
  if (muoi === 'FeSO4') return HIEN_THI.opacityFeSO4;
  if (muoi === 'AgNO3') {
    const nCuTan = (vMl * cM * p) / 2;
    const concCu = vMl > 0 ? nCuTan / vMl : 0;
    const doDam = clamp(concCu / C_NGAM, 0, 1);
    return HIEN_THI.opacityKhongMau + (HIEN_THI.opacityCuSO4 - HIEN_THI.opacityKhongMau) * doDam;
  }
  return HIEN_THI.opacityKhongMau;
}

/* Tính trạng thái hoá học khi ngâm kimLoai trong dung dịch muoi sau phut phút */
export function ngamKimLoai(kimLoai, muoi, phut, vMl = V_ONG, cM = C_NGAM) {
  const nMuoi0 = vMl * cM;
  const klFeMmol0 = (M_DINH_FE_G * 1000) / molarMass('Fe');
  const klCuMmol0 = (M_DAY_CU_G * 1000) / molarMass('Cu');

  if (kimLoai === 'Fe' && muoi === 'CuSO4') {
    const h = phut <= 0 ? 0 : 1 - Math.pow(0.5, phut / T_MOT_NUA_FE_CU);
    const nPu = Math.min(nMuoi0, klFeMmol0) * h;
    const klBamMmol = nPu;
    const klBamMg = klBamMmol * molarMass('Cu');
    const klTanMg = nPu * molarMass('Fe');
    return {
      coPhanUng: true,
      kimLoai,
      muoi,
      phut,
      h,
      nMuoi0,
      nMuoiCon: nMuoi0 - nPu,
      nIonMoi: nPu,
      klConMmol: klFeMmol0 - nPu,
      klBamChat: 'Cu',
      klBamMmol,
      klBamMg,
      klTanMg,
      deltaMg: klBamMg - klTanMg,
      coatK: h,
      coatHex: MAU.cu2d,
      coatHex3d: MAU.cu3d,
      mauDd: mauDungDich('CuSO4', h, vMl, cM),
      opacityDd: doMoDungDich('CuSO4', h, vMl, cM),
    };
  }

  if (kimLoai === 'Cu' && muoi === 'AgNO3') {
    const h = phut <= 0 ? 0 : 1 - Math.pow(0.5, phut / T_MOT_NUA_CU_AG);
    const nAgToiDa = Math.min(nMuoi0, klCuMmol0 * 2);
    const nAgPu = nAgToiDa * h;
    const nCuTan = nAgPu / 2;
    const klBamMmol = nAgPu;
    const klBamMg = klBamMmol * molarMass('Ag');
    const klTanMg = nCuTan * molarMass('Cu');
    return {
      coPhanUng: true,
      kimLoai,
      muoi,
      phut,
      h,
      nMuoi0,
      nMuoiCon: nMuoi0 - nAgPu,
      nIonMoi: nCuTan,
      concIonMoi: vMl > 0 ? nCuTan / vMl : 0,
      klConMmol: klCuMmol0 - nCuTan,
      klBamChat: 'Ag',
      klBamMmol,
      klBamMg,
      klTanMg,
      deltaMg: klBamMg - klTanMg,
      coatK: h,
      coatHex: MAU.ag2d,
      coatHex3d: MAU.ag3d,
      mauDd: mauDungDich('AgNO3', h, vMl, cM),
      opacityDd: doMoDungDich('AgNO3', h, vMl, cM),
    };
  }

  return {
    coPhanUng: false,
    kimLoai,
    muoi,
    phut,
    h: 0,
    nMuoi0,
    nMuoiCon: nMuoi0,
    nIonMoi: 0,
    klConMmol: kimLoai === 'Fe' ? klFeMmol0 : kimLoai === 'Cu' ? klCuMmol0 : 0,
    klBamChat: null,
    klBamMmol: 0,
    klBamMg: 0,
    klTanMg: 0,
    deltaMg: 0,
    coatK: 0,
    coatHex: null,
    coatHex3d: null,
    mauDd: mauDungDich(muoi, 0, vMl, cM),
    opacityDd: doMoDungDich(muoi, 0, vMl, cM),
  };
}

/* Chữ chip của hai ống trên bàn ngam theo đúng mục 4 và mục 6 của đề */
export function chipOngNgam(loaiOng, pha, { kimLoai = null, muoi = null, tg = TG_MAC_DINH, daChonTg = false, kq = null } = {}) {
  const vai = loaiOng === 'tRef' ? 'Đối chứng' : 'Thí nghiệm';
  if (pha === 'rong' || !muoi) return `${vai} · ống rỗng`;

  const tenMuoi = `${CONG_THUC[muoi]} ${fmt(C_NGAM, 1)} M`;
  const mauGoc = muoi === 'CuSO4' ? 'giữ xanh lam' : 'giữ lục nhạt';

  if (loaiOng === 'tRef') {
    if (pha === 'xong') return `Đối chứng · ${tenMuoi} · ${mauGoc}`;
    return `Đối chứng · ${fmt(V_ONG, 1)} mL ${tenMuoi}`;
  }

  if (pha === 'da_nho') {
    return daChonTg
      ? `Thí nghiệm · ${tenMuoi} · chờ ngâm ${tg} phút`
      : `Thí nghiệm · ${fmt(V_ONG, 1)} mL ${tenMuoi}`;
  }

  const tenKl = CONG_THUC[kimLoai || 'Fe'];
  const cap = `${tenKl} + ${CONG_THUC[muoi]}`;
  if (pha === 'dang_chay') {
    if (kq && kq.coPhanUng && kq.coatK > HIEN_THI.nguongDangPhu) {
      return `Thí nghiệm · ${cap} · đang phủ Cu đỏ`;
    }
    return `Thí nghiệm · ${cap} · đang theo dõi`;
  }

  if (kq && kq.coPhanUng) {
    return `Thí nghiệm · ${cap} · ${tg} phút · đinh phủ Cu đỏ, nhạt màu xanh`;
  }
  return `Thí nghiệm · ${cap} · ${tg} phút · không phản ứng`;
}

/* Chữ chip của hai ống mất nhãn trên bàn an theo đúng mục 4 và mục 6 của đề (không lộ đáp án trước khi đạt) */
export function chipOngAn(ky, chat, daDat, pha, kq = null, nhanChon = null) {
  const dau = `Ống ${ky}`;
  const duoiGan = !daDat && nhanChon ? ` · gán ${CONG_THUC[nhanChon]}` : '';
  if (pha === 'ban_dau') return `${dau} · ${fmt(V_ONG, 1)} mL · chưa thử`;

  if (pha === 'dang_chay') {
    if (kq && kq.coPhanUng && kq.coatK > HIEN_THI.nguongDangPhu) {
      return `${dau} · dây Cu đang phủ trắng xám`;
    }
    return `${dau} · dây Cu đang ngâm`;
  }

  if (daDat) {
    return chat === 'AgNO3'
      ? `${dau} · AgNO₃ · dây Cu phủ Ag, dung dịch xanh lam nhạt`
      : `${dau} · ZnSO₄ · không phản ứng`;
  }

  const ht = kq && kq.coPhanUng
    ? 'dây Cu phủ trắng xám, dung dịch xanh lam nhạt'
    : 'dây Cu giữ màu đỏ, dung dịch không màu';
  return `${dau} · ${ht}${duoiGan}`;
}

export function hienTuongBangAn(kq) {
  if (!kq) return '—';
  return kq.coPhanUng
    ? 'dây Cu phủ trắng xám, dung dịch xanh lam nhạt'
    : 'dây Cu giữ màu đỏ, dung dịch không màu';
}

/* Seed đầu theo thời điểm mở phiên (không cố định bằng 1) */
export function seedPhien(now = Date.now()) {
  return ((now >>> 0) % 9973) + 2;
}

/* Băm số nguyên 32-bit tất định không xen kẽ chẵn lẻ đều */
export function xao(seed = 1) {
  let x = ((seed >>> 0) + 0x9e3779b9) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0;
  const bit = ((x ^ (x >>> 16)) >>> 0) & 1;
  return bit === 1
    ? { X: 'AgNO3', Y: 'ZnSO4' }
    : { X: 'ZnSO4', Y: 'AgNO3' };
}

/* Chấm cả cặp nhãn X, Y; không trả danh sách ống sai để không lộ đáp án */
export function kiemNhan(gan = {}, seed = 1) {
  const trung = Boolean(gan.X && gan.Y && gan.X === gan.Y);
  const d = xao(seed);
  const dung = (gan.X === d.X ? 1 : 0) + (gan.Y === d.Y ? 1 : 0);
  return {
    dung,
    trung,
    dat: dung === 2 && !trung,
  };
}
