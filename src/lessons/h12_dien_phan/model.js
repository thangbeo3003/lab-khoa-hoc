// Mô hình định lượng cho bài CHEM12-02: Điện phân dung dịch CuSO₄ / NaCl (định luật Faraday).
// Mọi con số vật lí, hoá học và giả thiết của bài đặt tập trung tại đây và ghi rõ nguồn trong facts.md.
// Khối lượng mol và cân bằng phương trình lấy trực tiếp từ app/src/chem/formula.js (không gõ tay bảng M).

import { molarMass, equation } from '../../chem/formula.js';

// Hằng số vật lí - hoá học (nguồn: STEMLabs CHEM12-02)
export const F_CONST = 96485; /* C/mol, hằng số Faraday */
export const V_M = 24.79; /* L/mol (hay mL/mmol) ở điều kiện chuẩn 25 °C, 1 bar */

// Khối lượng mol tính từ bảng nguyên tử khối của kho chung (g/mol = mg/mmol)
export const M_CU = molarMass('Cu');
export const M_FE = molarMass('Fe');
export const M_O2 = molarMass('O2');
export const M_H2 = molarMass('H2');
export const M_CL2 = molarMass('Cl2');
export const M_NACL = molarMass('NaCl');
export const M_NAOH = molarMass('NaOH');
export const M_NACLO = molarMass('NaClO');
export const M_CUSO4 = molarMass('CuSO4');
export const M_H2SO4 = molarMass('H2SO4');

// Thể tích, nồng độ dung dịch và dụng cụ của bài (bai_tu_dat, xem facts.md)
export const CAP_CELL_ML = 250; /* mL, sức chứa bình điện phân cell */
export const V_DD_ML = 100; /* mL, vạch định mức dung dịch trong mỗi bình (bình hai ngăn mỗi ngăn 50,0 mL) */
export const C_CUSO4 = 0.20; /* M, nồng độ dung dịch CuSO₄ */
export const C_NACL = 2.0; /* M, nồng độ dung dịch NaCl (nguồn STEMLabs) */
export const DROP_ML = 0.05; /* mL/giọt, khớp tubechem.js */
export const GIOT_PP = 4; /* số giọt phenolphthalein nhỏ vào bình NaCl (0,20 mL; có màng ngăn mỗi ngăn 2 giọt) */
export const WASTE_ML = 600; /* mL, sức chứa cốc thải rinse(600) chứa trọn 6 lượt × 100 mL */

// Khối lượng khô ban đầu của các điện cực trên cân phân tích (g, hiển thị 4 chữ số thập phân)
export const M0_C_G = 5.0;
export const M0_CU_G = 8.0;
export const M0_FE_G = 4.0;

// Thang dòng điện, thời gian chạy mô hình và tốc độ tua trên sân khấu
export const MAX_A = 3.0; /* A, thang dòng tối đa nguồn một chiều */
export const WINDOW_CU = 600; /* s, thời gian điện phân ở bàn faraday và diencuc */
export const WINDOW_NACL = 300; /* s, thời gian điện phân ở bàn nacl */
export const THOI_GIAN_THUC_S = 4.0; /* s thật cho mọi lượt chạy trên cả 4 bàn (≤ 6,0 s theo CD9) */
export const SPEED_CU = WINDOW_CU / THOI_GIAN_THUC_S; /* 150 */
export const SPEED_NACL = WINDOW_NACL / THOI_GIAN_THUC_S; /* 75 */

export const DONG_FARADAY = [0.5, 1.0, 2.0, 3.0]; /* A */
export const DONG_FARADAY_BAT_BUOC = [1.0, 2.0]; /* A */
export const DONG_FARADAY_MAC_DINH = 1.0; /* A */
export const DONG_DIENCUC_A = 2.0; /* A */
export const DONG_NACL_A = 2.0; /* A */

export const DONG_MA = [0.8, 1.4, 2.5]; /* A, các mức dòng trên bàn Sát hạch mạ đồng */
export const TG_MA = [200, 450, 700]; /* s, các mức thời gian trên bàn Sát hạch mạ đồng */

// Hệ số hiển thị trực quan trên bình và điện cực (bai_tu_dat, khớp kho hoá học)
export const COAT_REF_MG = 600; /* mg Cu ứng với độ phủ tối đa coatK = 1 */
export const BOT_RO = 0.8; /* độ sủi bọt khí rõ tại điện cực */
export const BOT_THUA_JAVEL = 0.1; /* độ sủi bọt rất thưa tại anode khi tạo nước Javel không màng ngăn */

export const MAU = {
  nuoc: '#dcecf5',
  cuSo4: '#58b6ee',
  cuSo4Chai: 0x58b6ee,
  cuDo: '#b5552e',
  fe2: '#cfe6cf',
  ppHongDam: '#e0489a',
  ppHongNhat: '#f09ac2',
  cl2Nhat: '#dfeca8',
};

export const DO_THI_FARADAY = {
  yMin: 0,
  yMax: 600,
  yStep: 100,
  yUnit: 'mg',
  xUnit: 's',
  yTitle: 'm(Cu) (mg)',
};

export const HIEN_THI = {
  nhipDongHoMs: 80,
  nhipOdocGiay: 0.1,
  toastGiay: 5.5,
  toastSayGiay: 4.5,
  closeupHold: 1.0,
  toiDaDongBang: 8,
};

// Phương trình hoá học kiểm cân bằng qua formula.js
export const PT_CU_TRO = equation(['CuSO4', 'H2O'], ['Cu', 'O2', 'H2SO4'], { O2: '↑' }).text;
export const PT_NACL_MANG = equation(['NaCl', 'H2O'], ['NaOH', 'H2', 'Cl2'], { H2: '↑', Cl2: '↑' }).text;
export const PT_JAVEL_PHU = equation(['Cl2', 'NaOH'], ['NaCl', 'NaClO', 'H2O']).text;

export const EQ = {
  cuTro: PT_CU_TRO,
  cuTan: 'Cu(anode) → Cu²⁺ + 2e · Cu²⁺ + 2e → Cu(cathode)',
  naclMang: PT_NACL_MANG,
  naclKhongMang: `${PT_NACL_MANG} · ${PT_JAVEL_PHU}`,
};

export const CH4_LOI = 'Chưa đúng. Bấm Làm lại để thử đề mới.';

const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));

// Nội suy tuyến tính hai mã màu hex #rrggbb theo hệ số k trong [0, 1]
export function phaMau(hexA, hexB, k) {
  const t = clamp(k, 0, 1);
  const parse = (s) => {
    const c = String(s).replace('#', '');
    return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)];
  };
  const a = parse(hexA);
  const b = parse(hexB);
  const ch = (i) => Math.round(a[i] + (b[i] - a[i]) * t).toString(16).padStart(2, '0');
  return `#${ch(0)}${ch(1)}${ch(2)}`;
}

// Điện phân 100 mL CuSO₄ 0,20 M với cathode trơ C và anode = 'C' (trơ) hoặc 'Cu' (tan)
export function dienPhanCuSO4(dongA, tGiay, anode = 'C') {
  const I = Math.max(0, Number(dongA) || 0);
  const t = Math.max(0, Number(tGiay) || 0);
  const qC = Math.max(0, I * t);
  const neMmol = (qC / F_CONST) * 1000;
  const nCuBanDauMmol = V_DD_ML * C_CUSO4;
  const nCuMmol = Math.min(nCuBanDauMmol, neMmol / 2);
  const mCuMg = nCuMmol * M_CU;

  let nO2Mmol = 0;
  let vO2Ml = 0;
  let dmAnodeMg = 0;
  let mAnodeSauG = M0_C_G;
  let nCuConMmol = nCuBanDauMmol;
  let cCuConM = C_CUSO4;
  let botAnode = 0;

  if (anode === 'Cu') {
    nO2Mmol = 0;
    vO2Ml = 0;
    dmAnodeMg = -mCuMg;
    mAnodeSauG = M0_CU_G - mCuMg / 1000;
    nCuConMmol = nCuBanDauMmol;
    cCuConM = C_CUSO4;
    botAnode = 0;
  } else {
    nO2Mmol = neMmol / 4;
    vO2Ml = nO2Mmol * V_M;
    dmAnodeMg = 0;
    mAnodeSauG = M0_C_G;
    nCuConMmol = Math.max(0, nCuBanDauMmol - nCuMmol);
    cCuConM = nCuConMmol / V_DD_ML;
    botAnode = I > 0 && t > 0 ? BOT_RO : 0;
  }

  const mCatSauG = M0_C_G + mCuMg / 1000;
  const mauDd = phaMau(MAU.nuoc, MAU.cuSo4, cCuConM / C_CUSO4);
  const coatK = clamp(mCuMg / COAT_REF_MG, 0, 1);

  return {
    qC,
    neMmol,
    nCuMmol,
    mCuMg,
    mCatSauG,
    nO2Mmol,
    vO2Ml,
    dmAnodeMg,
    mAnodeSauG,
    nCuConMmol,
    cCuConM,
    botAnode,
    mauDd,
    coatK,
  };
}

// Điện phân 100 mL NaCl 2,0 M (+ 4 giọt phenolphthalein) với hai điện cực trơ C, có hoặc không có màng ngăn
export function dienPhanNaCl(dongA, tGiay, mang = true) {
  const I = Math.max(0, Number(dongA) || 0);
  const t = Math.max(0, Number(tGiay) || 0);
  const qC = Math.max(0, I * t);
  const neMmol = (qC / F_CONST) * 1000;
  const nH2Mmol = neMmol / 2;
  const vH2Ml = nH2Mmol * V_M;
  const botCat = qC > 0 ? BOT_RO : 0;
  const vTongMl = V_DD_ML + GIOT_PP * DROP_ML;

  if (mang) {
    const nCl2Mmol = neMmol / 2;
    const vCl2Ml = nCl2Mmol * V_M;
    const nNaOHMmol = neMmol;
    const mNaOHMg = nNaOHMmol * M_NAOH;
    return {
      qC,
      neMmol,
      vTongMl,
      nH2Mmol,
      vH2Ml,
      nCl2Mmol,
      vCl2Ml,
      nNaOHMmol,
      mNaOHMg,
      nNaClOMmol: 0,
      mNaClOMg: 0,
      botCat,
      botAnode: qC > 0 ? BOT_RO : 0,
      mauCat: MAU.ppHongDam,
      mauAn: MAU.cl2Nhat,
      lanCaBinh: false,
      taoJavel: false,
    };
  }

  const nNaClOMmol = neMmol / 2;
  const mNaClOMg = nNaClOMmol * M_NACLO;
  return {
    qC,
    neMmol,
    vTongMl,
    nH2Mmol,
    vH2Ml,
    nCl2Mmol: 0,
    vCl2Ml: 0,
    nNaOHMmol: 0,
    mNaOHMg: 0,
    nNaClOMmol,
    mNaClOMg,
    botCat,
    botAnode: qC > 0 ? BOT_THUA_JAVEL : 0,
    mauCat: MAU.ppHongNhat,
    mauAn: MAU.ppHongNhat,
    lanCaBinh: true,
    taoJavel: qC > 0,
  };
}

// Mạ đồng lên lá Fe trong 100 mL CuSO₄ 0,20 M: cuc = 'dung' (Fe cathode −, Cu anode +) hoặc 'nguoc' (Fe anode +, Cu cathode −)
export function maDong(cuc, dongA, tGiay) {
  const I = Math.max(0, Number(dongA) || 0);
  const t = Math.max(0, Number(tGiay) || 0);
  const qC = Math.max(0, I * t);
  const neMmol = (qC / F_CONST) * 1000;
  const nKlMmol = neMmol / 2;

  if (cuc === 'nguoc') {
    const dmFeMg = -nKlMmol * M_FE;
    const mFeSauG = M0_FE_G + dmFeMg / 1000;
    const mauDd = phaMau(MAU.cuSo4, MAU.fe2, clamp(nKlMmol / (V_DD_ML * C_CUSO4), 0, 1));
    return {
      qC,
      neMmol,
      nKlMmol,
      dmFeMg,
      mFeSauG,
      coatK: 0,
      coatCuK: clamp((nKlMmol * M_CU) / COAT_REF_MG, 0, 1),
      mauDd,
    };
  }

  const dmFeMg = nKlMmol * M_CU;
  const mFeSauG = M0_FE_G + dmFeMg / 1000;
  const coatK = clamp(dmFeMg / COAT_REF_MG, 0, 1);
  return {
    qC,
    neMmol,
    nKlMmol,
    dmFeMg,
    mFeSauG,
    coatK,
    coatCuK: 0,
    mauDd: MAU.cuSo4,
  };
}

// Bốn khoảng mục tiêu khối lượng Cu cần mạ (mg) theo seed ở bước 5 Sát hạch
export const MUC_TIEU_MA = [
  { lo: 85.0, hi: 100.0 },
  { lo: 157.0, hi: 172.0 },
  { lo: 315.0, hi: 330.0 },
  { lo: 363.0, hi: 378.0 },
];

export function bam32(seed) {
  let h = ((seed >>> 0) + 0x9e3779b9) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

export function xaoIdx(seed) {
  return bam32(seed) % MUC_TIEU_MA.length;
}

// Xáo thứ tự hai lựa chọn kẹp dây âm ở bước 5 để lựa chọn đúng không cố định đứng đầu
export function thuTuLuaChon(seed) {
  const dao = ((bam32((seed >>> 0) + 0x517cc1b7) >>> 1) & 1) === 1;
  return dao ? ['eCu', 'eFe'] : ['eFe', 'eCu'];
}

export function mucTieuMa(seed) {
  return MUC_TIEU_MA[xaoIdx(seed)];
}

export function nextSeed(seed) {
  const s0 = Math.max(1, Math.trunc(Number(seed) || 1));
  const idx0 = xaoIdx(s0);
  let s = s0 + 1;
  while (xaoIdx(s) === idx0) s += 1;
  return s;
}

export function seedPhien() {
  return 1 + Math.floor(Math.random() * 900);
}

export function kiemMa(cuc, dongA, tGiay, seed) {
  const { dmFeMg, mFeSauG, qC } = maDong(cuc, dongA, tGiay);
  const mt = mucTieuMa(seed);
  const dat = cuc === 'dung' && dmFeMg >= mt.lo && dmFeMg <= mt.hi;
  return { dmFeMg, mFeSauG, qC, mt, dat };
}
