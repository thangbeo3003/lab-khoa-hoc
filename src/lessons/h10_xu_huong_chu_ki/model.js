/* Mô hình hoá học thuần của bài CHEM10-10 · Xu hướng bán kính, độ âm điện, tính kim loại – phi kim.
   Chỉ import từ kho công thức chung ../../chem/formula.js; không chạm DOM, canvas hay Three.js.
   Mọi hằng số và nguồn đối chiếu ghi tại facts.md và mục 7 của thiet_ke_bai/CHEM10-10.md. */

import { molarMass, equation } from '../../chem/formula.js';

export const DROP_ML = 0.05;
export const VM_25 = 24.79;
export const KW_25 = 1.0e-14;

export const NHIET_PHONG = 25;
export const NHIET_SOI = 100;

/* Ngưỡng đổi màu Phenolphthalein: pH <= 8,2 không màu; 8,2 < pH < 9,0 hồng rất nhạt; pH >= 9,0 hồng đậm / hồng rõ */
export const PH_PP_THAP = 8.2;
export const PH_PP_RO = 9.0;

/* Bàn na (bước 2): hai chậu trough 500 mL, mỗi chậu 100 mL H₂O + 5 giọt PP, cùng 2,00 mmol Na hoặc Mg ở 25 °C */
export const CAP_CHAU_ML = 500;
export const V_CHAU_ML = 100;
export const GIOT_PP_NA = 5;
export const M_NA_G = 0.046;
export const M_MG_G = 0.0486;
export const TG_NA_S = 10;
export const SPEED_NA = 2.5;
export const WASTE_NA_ML = 800;

/* Bàn mg (bước 3): 3 ống 4,0 mL H₂O + 3 giọt PP, dải Mg 0,0486 g, ngâm 180 s ở 100 °C + 60 s để nguội rút ngắn */
export const V_ONG_MG_ML = 4.0;
export const GIOT_PP_MG = 3;
export const KSP_MGOH2 = 5.61e-12;
export const N_MG_PU_25_MMOL = 1.0e-5;
export const N_MG_PU_100_MMOL = 0.02;
export const TG_NGAM_MG_S = 180;
export const TG_NGUOI_MG_S = 60;
export const TG_TONG_MG_S = TG_NGAM_MG_S + TG_NGUOI_MG_S;
export const SPEED_MG = 50;
export const PHUT_SANG_GIAY = 60;
export const CAO_COC_SOI = 1.0;
export const FILL_COC_SOI = 0.55;

/* Bàn halogen (bước 4 & bước 5 Sát hạch): tủ hút bật quạt, phản ứng thế Cl₂ với dung dịch muối halide + Hồ tinh bột */
export const HOOD_OPTS = { w: 8.0, d: 3.3, h: 4.7 };
export const V_HAL_TH_ML = 2.0;
export const C_HAL_TH = 0.10;
export const C_CL2 = 0.05;
export const MUC_GIOT_CL2 = [4, 8];
export const GIOT_CL2_MAC_DINH = 4;
export const GIOT_TB_TH = 2;

export const V_SH_ML = 3.0;
export const C_SH = 0.08;
export const GIOT_CL2_SH = 6;
export const GIOT_TB_SH = 3;
export const WASTE_ONG_ML = 100;

export const DS_MUOI_SH = ['KCl', 'KBr', 'KI'];
export const LOI_SAI_SAT_HACH = 'Chưa đúng. Bấm Làm lại để thử đề mới.';

export const MAU = {
  nuoc: '#dcecf5',
  giotPp: '#f2f4f6',
  hatNa: '#d8dde3',
  ppNhat: '#f3b6d6',
  ppDam: '#e0489a',
  cl2Lo: '#dfeca8',
  cl2Loang: '#e8f1c8',
  br2: '#ec8a2b',
  i2: '#9a3412',
  i2Tb: '#1e2550',
  banNa: '#db2777',
  banMg: '#0284c7',
  banHalogen: '#d97706',
  duongDoThi: '#c2410c',
};

export const HIEN_THI = {
  giuCanCanhS: 1.5,
  thoiGianGiuTbS: 1.5,
  nhipDongHoMs: 80,
  nhipOdocGiay: 0.12,
  nguongXoayCam: 0.08,
  henAnhNho1Ms: 1500,
  henAnhNho2Ms: 4500,
  henAnhNhoVaoMs: 400,
  toastGiay: 4.5,
  toastSayGiay: 5.5,
  toiDaDongBang: 12,
  botNaMax: 0.85,
  botMg25: 0.06,
  botMg100: 0.30,
  hoiCocSoi: 0.35,
  opNuoc: 0.42,
  opPpNhat: 0.56,
  opPpDam: 0.78,
  opCl2Loang: 0.48,
  opHal4: 0.66,
  opHal8: 0.82,
  opHalSh: 0.74,
  opXanhDen: 0.88,
};

/* Cân bằng 4 phương trình phân tử bằng bộ giải đại số tuyến tính phân số chính xác */
export const PT_NA = equation(['Na', 'H2O'], ['NaOH', 'H2'], { H2: '↑' });
export const PT_MG = equation(['Mg', 'H2O'], ['Mg(OH)2', 'H2'], { H2: '↑' });
export const PT_CL_BR = equation(['Cl2', 'KBr'], ['KCl', 'Br2']);
export const PT_CL_I = equation(['Cl2', 'KI'], ['KCl', 'I2']);

export const EQ_BUOC_2 = `${PT_NA.text} · ${PT_MG.text}`;
export const EQ_BUOC_3 = PT_MG.text;
export const EQ_BUOC_4 = `${PT_CL_BR.text} · ${PT_CL_I.text}`;
export const EQ_BUOC_5_SAU_DAT = EQ_BUOC_4;

/* Khối lượng mol phân tử (g/mol) tính trực tiếp từ molarMass */
export const KHOI_LUONG_MOL = {
  Na: molarMass('Na'),
  Mg: molarMass('Mg'),
  H2O: molarMass('H2O'),
  NaOH: molarMass('NaOH'),
  'Mg(OH)2': molarMass('Mg(OH)2'),
  H2: molarMass('H2'),
  Cl2: molarMass('Cl2'),
  Br2: molarMass('Br2'),
  I2: molarMass('I2'),
  KCl: molarMass('KCl'),
  KBr: molarMass('KBr'),
  KI: molarMass('KI'),
};

/* Dữ liệu bán kính nguyên tử cộng hoá trị liên kết đơn Pyykkö & Atsumi (pm) và độ âm điện Pauling (χ) */
export const DAY_NGUYEN_TO = {
  chu_ki_3: {
    id: 'chu_ki_3',
    nhanNgan: 'Chu kì 3 (Na → Cl)',
    phanTu: [
      { z: 11, kyHieu: 'Na', rPm: 155, chi: 0.93 },
      { z: 12, kyHieu: 'Mg', rPm: 139, chi: 1.31 },
      { z: 13, kyHieu: 'Al', rPm: 126, chi: 1.61 },
      { z: 14, kyHieu: 'Si', rPm: 116, chi: 1.90 },
      { z: 15, kyHieu: 'P', rPm: 111, chi: 2.19 },
      { z: 16, kyHieu: 'S', rPm: 103, chi: 2.58 },
      { z: 17, kyHieu: 'Cl', rPm: 99, chi: 3.16 },
    ],
  },
  nhom_ia: {
    id: 'nhom_ia',
    nhanNgan: 'Nhóm IA (Li → K)',
    phanTu: [
      { z: 3, kyHieu: 'Li', rPm: 133, chi: 0.98 },
      { z: 11, kyHieu: 'Na', rPm: 155, chi: 0.93 },
      { z: 19, kyHieu: 'K', rPm: 196, chi: 0.82 },
    ],
  },
  nhom_viia: {
    id: 'nhom_viia',
    nhanNgan: 'Nhóm VIIA (F → I)',
    phanTu: [
      { z: 9, kyHieu: 'F', rPm: 64, chi: 3.98 },
      { z: 17, kyHieu: 'Cl', rPm: 99, chi: 3.16 },
      { z: 35, kyHieu: 'Br', rPm: 114, chi: 2.96 },
      { z: 53, kyHieu: 'I', rPm: 133, chi: 2.66 },
    ],
  },
};

export const DS_DAY_DO_THI = [
  { id: 'chu_ki_3', label: 'Chu kì 3 (Na → Cl)' },
  { id: 'nhom_ia', label: 'Nhóm IA (Li → K)' },
  { id: 'nhom_viia', label: 'Nhóm VIIA (F → I)' },
];

export const DS_DAI_LUONG_DO_THI = [
  { id: 'r', label: 'Bán kính r (pm)' },
  { id: 'chi', label: 'Độ âm điện χ' },
];

/* Trả dãy điểm tĩnh [Z, giá trị], cấu hình trục RunGraph và dòng tóm tắt đầu – cuối */
export function diemDoThi(day = 'chu_ki_3', daiLuong = 'r') {
  const nhom = DAY_NGUYEN_TO[day] || DAY_NGUYEN_TO.chu_ki_3;
  const laBanKinh = daiLuong !== 'chi';
  const points = nhom.phanTu.map((nt) => [nt.z, laBanKinh ? nt.rPm : nt.chi]);
  const dau = nhom.phanTu[0];
  const cuoi = nhom.phanTu[nhom.phanTu.length - 1];
  const truc = laBanKinh
    ? { yMin: 50, yMax: 210, yStep: 40, yUnit: 'pm', xUnit: '', xTitle: 'Z', yTitle: 'r (pm)', xDigits: 0, yDigits: 0 }
    : { yMin: 0.5, yMax: 4.5, yStep: 1.0, yUnit: '', xUnit: '', xTitle: 'Z', yTitle: 'χ (Pauling)', xDigits: 0, yDigits: 2 };
  const chieu = (laBanKinh ? cuoi.rPm < dau.rPm : cuoi.chi < dau.chi) ? 'giảm dần' : 'tăng dần';
  const fmtSo = (v) => (laBanKinh ? `${v} pm` : v.toFixed(2).replace('.', ','));
  const danhSach = nhom.phanTu
    .map((nt) => `${nt.kyHieu} (Z = ${nt.z}): ${fmtSo(laBanKinh ? nt.rPm : nt.chi)}`)
    .join(' · ');
  const tomTat = `${nhom.nhanNgan}: ${laBanKinh ? 'bán kính r' : 'độ âm điện χ'} ${chieu} từ ${dau.kyHieu} (Z = ${dau.z}, ${fmtSo(laBanKinh ? dau.rPm : dau.chi)}) đến ${cuoi.kyHieu} (Z = ${cuoi.z}, ${fmtSo(laBanKinh ? cuoi.rPm : cuoi.chi)}).`;
  return {
    day: nhom.id,
    daiLuong: laBanKinh ? 'r' : 'chi',
    nhanDuong: `${nhom.nhanNgan} · ${laBanKinh ? 'r (pm)' : 'χ (Pauling)'}`,
    phanTu: nhom.phanTu,
    points,
    truc,
    chieu,
    danhSach,
    tomTat,
  };
}

function nongDoOhCoNuoc(ohRxM) {
  return 0.5 * (ohRxM + Math.sqrt(ohRxM * ohRxM + 4 * KW_25));
}

export function mauPhenolphthalein(pH, tenDam = 'hồng đậm') {
  if (pH <= PH_PP_THAP) return { mauPp: 'không màu', hexPp: null };
  if (pH < PH_PP_RO) return { mauPp: 'hồng rất nhạt', hexPp: MAU.ppNhat };
  return { mauPp: tenDam, hexPp: MAU.ppDam };
}

/* Bước 2 (bàn na): phản ứng trong chậu 100 mL H₂O + 5 giọt Phenolphthalein ở 25 °C theo tiến độ p ∈ [0..1] */
export function phanUngChau(kimLoai = 'Na', tienDo = 1) {
  const p = Math.min(1, Math.max(0, Number(tienDo)));
  const vTongMl = V_CHAU_ML + GIOT_PP_NA * DROP_ML;
  const nH2ODauMmol = (V_CHAU_ML / KHOI_LUONG_MOL.H2O) * 1000;

  if (kimLoai === 'Mg') {
    const nKimLoaiMmol = (M_MG_G / KHOI_LUONG_MOL.Mg) * 1000;
    const nPuMmol = Math.min(N_MG_PU_25_MMOL * p, nKimLoaiMmol);
    const nKimLoaiConMmol = nKimLoaiMmol - nPuMmol;
    const nH2OConMmol = nH2ODauMmol - 2 * nPuMmol;
    const ohRxM = (2 * nPuMmol) / vTongMl;
    const ohM = nongDoOhCoNuoc(ohRxM);
    const pH = 14 + Math.log10(ohM);
    const h2Mmol = nPuMmol;
    const h2Ml = h2Mmol * VM_25;
    const { mauPp, hexPp } = mauPhenolphthalein(pH);
    return {
      kimLoai: 'Mg',
      vTongMl,
      nH2ODauMmol,
      nH2OConMmol,
      nKimLoaiMmol,
      nPuMmol,
      nKimLoaiConMmol,
      naohMmol: 0,
      naohMg: 0,
      h2Mmol,
      h2Mg: h2Mmol * KHOI_LUONG_MOL.H2,
      h2Ml,
      ohM,
      pH,
      mauPp,
      hexPp,
    };
  }

  const nKimLoaiMmol = (M_NA_G / KHOI_LUONG_MOL.Na) * 1000;
  const nPuToiDa = Math.min(nKimLoaiMmol, nH2ODauMmol);
  const nPuMmol = nPuToiDa * p;
  const nKimLoaiConMmol = nKimLoaiMmol - nPuMmol;
  const nH2OConMmol = nH2ODauMmol - nPuMmol;
  const naohMmol = nPuMmol;
  const naohMg = naohMmol * KHOI_LUONG_MOL.NaOH;
  const h2Mmol = nPuMmol / 2;
  const h2Mg = h2Mmol * KHOI_LUONG_MOL.H2;
  const h2Ml = h2Mmol * VM_25;
  const ohRxM = naohMmol / vTongMl;
  const ohM = nongDoOhCoNuoc(ohRxM);
  const pH = 14 + Math.log10(ohM);
  const { mauPp, hexPp } = mauPhenolphthalein(pH, 'hồng đậm');
  return {
    kimLoai: 'Na',
    vTongMl,
    nH2ODauMmol,
    nH2OConMmol,
    nKimLoaiMmol,
    nPuMmol,
    nKimLoaiConMmol,
    naohMmol,
    naohMg,
    h2Mmol,
    h2Mg,
    h2Ml,
    ohM,
    pH,
    mauPp,
    hexPp,
  };
}

/* Bước 3 (bàn mg): phản ứng của dải Mg trong ống 4,0 mL H₂O + 3 giọt Phenolphthalein ('doi_chung' | '25' | '100') */
export function phanUngMg(cheDo = '100', tienDo = 1) {
  const p = Math.min(1, Math.max(0, Number(tienDo)));
  const vTongMl = V_ONG_MG_ML + GIOT_PP_MG * DROP_ML;
  const nH2ODauMmol = (V_ONG_MG_ML / KHOI_LUONG_MOL.H2O) * 1000;
  const sBhM = Math.cbrt(KSP_MGOH2 / 4);
  const nTanToiDaMmol = vTongMl * sBhM;

  if (cheDo === 'doi_chung') {
    return {
      cheDo: 'doi_chung',
      vTongMl,
      nH2ODauMmol,
      nH2OConMmol: nH2ODauMmol,
      nMgDauMmol: 0,
      nPuMmol: 0,
      nMgConMmol: 0,
      nMgoh2TanMmol: 0,
      nMgoh2RanMmol: 0,
      mgoh2Mg: 0,
      h2Mmol: 0,
      h2Ml: 0,
      sBhM,
      ohM: 1.0e-7,
      pH: 7.0,
      mauPp: 'không màu',
      hexPp: null,
    };
  }

  const nMgDauMmol = (M_MG_G / KHOI_LUONG_MOL.Mg) * 1000;
  const mucPu = cheDo === '25' ? N_MG_PU_25_MMOL : N_MG_PU_100_MMOL;
  const nPuMmol = Math.min(mucPu * p, nMgDauMmol);
  const nMgConMmol = nMgDauMmol - nPuMmol;
  const nH2OConMmol = nH2ODauMmol - 2 * nPuMmol;
  const nMgoh2TanMmol = Math.min(nPuMmol, nTanToiDaMmol);
  const nMgoh2RanMmol = Math.max(0, nPuMmol - nMgoh2TanMmol);
  const mgoh2Mg = nPuMmol * KHOI_LUONG_MOL['Mg(OH)2'];
  const h2Mmol = nPuMmol;
  const h2Ml = h2Mmol * VM_25;
  const ohRxM = (2 * nMgoh2TanMmol) / vTongMl;
  const ohM = nongDoOhCoNuoc(ohRxM);
  const pH = 14 + Math.log10(ohM);
  const { mauPp, hexPp } = mauPhenolphthalein(pH, 'hồng rõ');
  return {
    cheDo,
    vTongMl,
    nH2ODauMmol,
    nH2OConMmol,
    nMgDauMmol,
    nPuMmol,
    nMgConMmol,
    nMgoh2TanMmol,
    nMgoh2RanMmol,
    mgoh2Mg,
    h2Mmol,
    h2Ml,
    sBhM,
    ohM,
    pH,
    mauPp,
    hexPp,
  };
}

/* Bước 4 & 5 (bàn halogen): nước Cl₂ 0,05 M tác dụng với dung dịch muối KCl / KBr / KI rồi thử Hồ tinh bột */
export function theHalogen(
  muoi,
  giotCl2,
  laDoiChungH2O = false,
  vMl = V_HAL_TH_ML,
  cMuoi = C_HAL_TH,
  giotTb = GIOT_TB_TH,
) {
  const nHalideDauMmol = vMl * cMuoi;
  const vSauCl2Ml = vMl + giotCl2 * DROP_ML;
  const vCuoiMl = vSauCl2Ml + giotTb * DROP_ML;
  const nCl2ThemMmol = laDoiChungH2O ? 0 : giotCl2 * DROP_ML * C_CL2;
  const kPlusM = nHalideDauMmol / vCuoiMl;

  if (laDoiChungH2O) {
    return {
      muoi,
      laDoiChungH2O: true,
      vDauMl: vMl,
      vSauCl2Ml,
      vCuoiMl,
      nHalideDauMmol,
      nCl2ThemMmol: 0,
      x2Mmol: 0,
      x2Mg: 0,
      nHalideConMmol: nHalideDauMmol,
      nClTruMoiMmol: 0,
      cl2DuMmol: 0,
      kPlusM,
      mauSauCl2: 'không màu',
      hexSauCl2: null,
      mauSauTb: 'không màu',
      hexSauTb: null,
    };
  }

  if (muoi === 'KCl') {
    return {
      muoi: 'KCl',
      laDoiChungH2O: false,
      vDauMl: vMl,
      vSauCl2Ml,
      vCuoiMl,
      nHalideDauMmol,
      nCl2ThemMmol,
      x2Mmol: 0,
      x2Mg: 0,
      nHalideConMmol: nHalideDauMmol,
      nClTruMoiMmol: 0,
      cl2DuMmol: nCl2ThemMmol,
      kPlusM,
      mauSauCl2: 'vàng lục rất nhạt',
      hexSauCl2: MAU.cl2Loang,
      mauSauTb: 'vàng lục rất nhạt',
      hexSauTb: MAU.cl2Loang,
    };
  }

  const laBr = muoi === 'KBr';
  const nCl2PuMmol = Math.min(nCl2ThemMmol, nHalideDauMmol / 2);
  const x2Mmol = nCl2PuMmol;
  const x2Mg = x2Mmol * (laBr ? KHOI_LUONG_MOL.Br2 : KHOI_LUONG_MOL.I2);
  const nHalideConMmol = nHalideDauMmol - 2 * nCl2PuMmol;
  const nClTruMoiMmol = 2 * nCl2PuMmol;
  const cl2DuMmol = nCl2ThemMmol - nCl2PuMmol;

  return {
    muoi,
    laDoiChungH2O: false,
    vDauMl: vMl,
    vSauCl2Ml,
    vCuoiMl,
    nHalideDauMmol,
    nCl2ThemMmol,
    x2Mmol,
    x2Mg,
    nHalideConMmol,
    nClTruMoiMmol,
    cl2DuMmol,
    kPlusM,
    mauSauCl2: laBr ? 'vàng cam' : 'đỏ nâu',
    hexSauCl2: laBr ? MAU.br2 : MAU.i2,
    mauSauTb: laBr ? 'vàng cam' : 'xanh đen',
    hexSauTb: laBr ? MAU.br2 : MAU.i2Tb,
  };
}

export function thuSatHach(muoi) {
  return theHalogen(muoi, GIOT_CL2_SH, false, V_SH_ML, C_SH, GIOT_TB_SH);
}

/* Kiểm tra bảng bước 4 đã đủ cả 2 mức 4 giọt và 8 giọt Cl₂ 0,05 M */
export function duHaiMucHalogen(rows) {
  if (!Array.isArray(rows)) return false;
  const daCo = new Set(rows.filter((r) => !r.solo).map((r) => Number(r.giotCl2)));
  return MUC_GIOT_CL2.every((g) => daCo.has(g));
}

/* Sát hạch bước 5: 6 hoán vị của ['KCl', 'KBr', 'KI'], băm 32-bit tất định không xen kẽ chẵn lẻ đều */
export const HOAN_VI = [
  ['KCl', 'KBr', 'KI'],
  ['KCl', 'KI', 'KBr'],
  ['KBr', 'KCl', 'KI'],
  ['KBr', 'KI', 'KCl'],
  ['KI', 'KCl', 'KBr'],
  ['KI', 'KBr', 'KCl'],
];

export function chiSoHoanVi(seed) {
  let x = (Math.trunc(Number(seed) || 0) + 0x9e3779b9) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0;
  x = (x ^ (x >>> 16)) >>> 0;
  return x % HOAN_VI.length;
}

export function xao(seed) {
  const [X, Y, Z] = HOAN_VI[chiSoHoanVi(seed)];
  return { X, Y, Z };
}

export function seedMoi(seed) {
  const goc = Math.max(1, Math.trunc(Number(seed) || 1));
  const idxGoc = chiSoHoanVi(goc);
  for (let s = goc + 1; s <= goc + 64; s += 1) {
    if (chiSoHoanVi(s) !== idxGoc) return s;
  }
  return goc + 1;
}

export function seedDauPhien() {
  return (Date.now() % 900) + 11;
}

/* Chấm bộ 3 nhãn { X, Y, Z }: không trả tên ống sai để không lộ một phần đáp số ở Sát hạch */
export function kiemNhan(gan, seed) {
  const ds = ['X', 'Y', 'Z'].map((k) => (gan && gan[k]) || null).filter(Boolean);
  const trung = new Set(ds).size !== ds.length;
  const dapAn = xao(seed);
  const dung = ['X', 'Y', 'Z'].filter((k) => gan && gan[k] === dapAn[k]).length;
  return {
    dung,
    trung,
    dat: ds.length === 3 && !trung && dung === 3,
  };
}
