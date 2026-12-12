// Mô hình tính toán cho bài CHEM12-01: Pin Galvani Zn – Cu và pin trái cây.
// Hàm thuần không đụng DOM, dùng chung cho giao_an.js, lesson.js và kiểm thử model.test.mjs.

import { molarMass, equation } from '../../chem/formula.js';

export const F_CONST = 96485;

export const THE_CHUAN = {
  Zn: -0.76,
  Fe: -0.44,
  H: 0.00,
  Cu: 0.34,
  Ag: 0.80,
};

export const HOA_TRI = {
  Zn: 2,
  Fe: 2,
  H: 1,
  Cu: 2,
  Ag: 1,
};

export const M_ZN = +molarMass('Zn').toFixed(3);
export const M_FE = +molarMass('Fe').toFixed(3);
export const M_CU = +molarMass('Cu').toFixed(3);
export const M_AG = +molarMass('Ag').toFixed(3);

export const CAP_COC_ML = 250;
export const V_COC_ML = 100;
export const C_CHUAN_M = 1.0;

export const M_LA_COC_G = 5.00;
export const M_LA_CHANH_G = 2.00;
export const R_VON_KE_OHM = 1.0e7;

export const V_DICH_CHANH_ML = 30;
export const C_CITRIC_M = 0.30;

export const E_CHANH_V = 0.90;
export const U_CHANH_1MA_V = 0.70;
export const R_CHANH_OHM = 200;
export const U_MO_LED_V = 1.80;
export const R_LED_OHM = 300;
export const I_SANG_MA = 1.00;

export const WASTE_ML = 600;
export const WINDOW_PIN_S = 5.0;
export const WINDOW_CHANH_S = 10.0;
export const THUC_CHAY_S = 2.5;
export const SPEED_PIN = WINDOW_PIN_S / THUC_CHAY_S;
export const SPEED_CHANH = WINDOW_CHANH_S / THUC_CHAY_S;

export const MAU = {
  khongMau: '#dcecf5',
  cuSo4: '#58b6ee',
  cuSo4Chai: 0x58b6ee,
  feSo4: '#cfe6cf',
  feSo4Chai: 0xcfe6cf,
};

export const HIEN_THI = {
  nhipOdocGiay: 0.1,
  toastGiay: 5.5,
  toastSayGiay: 4.5,
  closeupHold: 1.0,
  toiDaDongBang: 8,
};

export const CH4_LOI = 'Chưa đúng. Bấm Làm lại để thử đề mới.';

export const EQ = {
  znCu: equation([{ f: 'Zn' }, { f: 'Cu', q: 2 }], [{ f: 'Zn', q: 2 }, { f: 'Cu' }]).text,
  znCuHo: 'Zn + Cu²⁺ → không xảy ra (mạch hở)',
  znFe: equation([{ f: 'Zn' }, { f: 'Fe', q: 2 }], [{ f: 'Zn', q: 2 }, { f: 'Fe' }]).text,
  chanhTat: 'Zn + 2H⁺ → không xảy ra qua mạch ngoài (I = 0,00 mA)',
  chanhSang: equation([{ f: 'Zn' }, { f: 'H', q: 1 }], [{ f: 'Zn', q: 2 }, { f: 'H2' }], { H2: '↑' }).text,
  feCu: equation([{ f: 'Fe' }, { f: 'Cu', q: 2 }], [{ f: 'Fe', q: 2 }, { f: 'Cu' }]).text,
  feAg: equation([{ f: 'Fe' }, { f: 'Ag', q: 1 }], [{ f: 'Fe', q: 2 }, { f: 'Ag' }]).text,
  znAg: equation([{ f: 'Zn' }, { f: 'Ag', q: 1 }], [{ f: 'Zn', q: 2 }, { f: 'Ag' }]).text,
};

export const MUOI_CUA = {
  Zn: 'ZnSO₄',
  Fe: 'FeSO₄',
  Cu: 'CuSO₄',
  Ag: 'AgNO₃',
};

const hieuThe = (anode, cathode) => +(THE_CHUAN[cathode] - THE_CHUAN[anode]).toFixed(2);

export const MUC_TIEU = [
  {
    id: 'Fe_Cu',
    anode: 'Fe',
    muoiAm: MUOI_CUA.Fe,
    eAm: THE_CHUAN.Fe,
    cathode: 'Cu',
    muoiDuong: MUOI_CUA.Cu,
    eDuong: THE_CHUAN.Cu,
    ePin: hieuThe('Fe', 'Cu'),
    eq: EQ.feCu,
  },
  {
    id: 'Fe_Ag',
    anode: 'Fe',
    muoiAm: MUOI_CUA.Fe,
    eAm: THE_CHUAN.Fe,
    cathode: 'Ag',
    muoiDuong: MUOI_CUA.Ag,
    eDuong: THE_CHUAN.Ag,
    ePin: hieuThe('Fe', 'Ag'),
    eq: EQ.feAg,
  },
  {
    id: 'Zn_Ag',
    anode: 'Zn',
    muoiAm: MUOI_CUA.Zn,
    eAm: THE_CHUAN.Zn,
    cathode: 'Ag',
    muoiDuong: MUOI_CUA.Ag,
    eDuong: THE_CHUAN.Ag,
    ePin: hieuThe('Zn', 'Ag'),
    eq: EQ.znAg,
  },
];

// Tính sức điện động chuẩn của pin Galvani hai cốc ở 1,0 M, 25 °C
export function sucDienDong(anode, cathode, coCauMuoi = true, duDay = true) {
  if (!coCauMuoi || !duDay || !(anode in THE_CHUAN) || !(cathode in THE_CHUAN)) {
    return { machKin: false, ePin: 0, chieuThuan: false };
  }
  const ePin = hieuThe(anode, cathode);
  return {
    machKin: true,
    ePin,
    chieuThuan: ePin > 0,
  };
}

// Mô hình điện áp và dòng điện của bộ pin chanh mắc nối tiếp nối với đèn LED đỏ
export function pinChanh(soQua, coLed = true) {
  if (!Number.isFinite(soQua) || soQua <= 0) {
    return {
      soQua: 0,
      eChuaLed: 0,
      uDo: 0,
      uTai1mA: 0,
      iMa: 0,
      pMw: 0,
      ledSang: false,
    };
  }
  const n = Math.round(soQua);
  const eChuaLed = +(n * E_CHANH_V).toFixed(2);
  const uTai1mA = +(n * U_CHANH_1MA_V).toFixed(2);
  if (!coLed || eChuaLed <= U_MO_LED_V) {
    return {
      soQua: n,
      eChuaLed,
      uDo: eChuaLed,
      uTai1mA,
      iMa: 0,
      pMw: 0,
      ledSang: false,
    };
  }
  const iA = (eChuaLed - U_MO_LED_V) / (n * R_CHANH_OHM + R_LED_OHM);
  const iMa = +(iA * 1000).toFixed(2);
  const uDo = +(eChuaLed - iA * n * R_CHANH_OHM).toFixed(2);
  const pMw = +(uDo * iMa).toFixed(2);
  const ledSang = uDo >= U_MO_LED_V && iMa >= I_SANG_MA;
  return {
    soQua: n,
    eChuaLed,
    uDo,
    uTai1mA,
    iMa,
    pMw,
    ledSang,
  };
}

// Tính lượng chất biến đổi ở hai điện cực theo định luật Faraday khi pin phát dòng iAmpe trong giay giây
export function phanUngPin(anode, cathode, iAmpe, giay) {
  const qC = Math.max(0, iAmpe) * Math.max(0, giay);
  const nEMmol = (qC / F_CONST) * 1000;
  const zA = HOA_TRI[anode] || 2;
  const nAnodeTanMmol = nEMmol / zA;
  const mAnodeTanMg = nAnodeTanMmol * molarMass(anode);
  if (cathode === 'H') {
    return {
      qC,
      nEMmol,
      nAnodeTanMmol,
      mAnodeTanMg,
      nCathodeBamMmol: 0,
      mCathodeBamMg: 0,
      nH2Mmol: nEMmol / 2,
    };
  }
  const zK = HOA_TRI[cathode] || 2;
  const nCathodeBamMmol = nEMmol / zK;
  const mCathodeBamMg = nCathodeBamMmol * molarMass(cathode);
  return {
    qC,
    nEMmol,
    nAnodeTanMmol,
    mAnodeTanMg,
    nCathodeBamMmol,
    mCathodeBamMg,
    nH2Mmol: 0,
  };
}

// Hàm băm 32-bit tất định chọn mục tiêu không chu kỳ xen kẽ đều
export function bam32(seed) {
  let x = (Math.trunc(Number(seed) || 1) + 0x9e3779b9) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0;
  return (x ^ (x >>> 16)) >>> 0;
}

export function mucTieu(seed) {
  const idx = bam32(seed) % MUC_TIEU.length;
  return MUC_TIEU[idx];
}

// Chọn seed mới sao cho mục tiêu mới khác cả mục tiêu cũ lẫn giá trị eVuaDo vừa đo
export function seedMoi(seed, eVuaDo = null) {
  const goc = Math.max(1, Math.trunc(Number(seed) || 1));
  const eCu = mucTieu(goc).ePin;
  for (let d = 1; d <= 64; d++) {
    const s = goc + d;
    const eMoi = mucTieu(s).ePin;
    const khacCu = Math.abs(eMoi - eCu) > 0.005;
    const khacDo = eVuaDo == null || !Number.isFinite(eVuaDo) || Math.abs(eMoi - eVuaDo) > 0.005;
    if (khacCu && khacDo) return s;
  }
  return goc + 1;
}

export function seedPhien() {
  return 1 + (Math.floor(Date.now() / 1000) % 997);
}

export function thuTuCap(seed, cap2) {
  return (bam32(seed + 17) & 1) === 1 ? [cap2[1], cap2[0]] : [cap2[0], cap2[1]];
}

export function datDich(eDo, mt) {
  if (!mt || !Number.isFinite(eDo)) return false;
  return Math.abs(eDo - mt.ePin) < 0.005;
}
