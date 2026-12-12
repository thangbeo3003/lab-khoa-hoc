/* Mô hình tính toán tinh khiết cho bài CHEM12-46 · Nước cứng và các cách làm mềm nước.
   Mọi con số hoá học, thể tích, nồng độ, thời gian và mã màu đều khai báo tại đây (nguồn: facts.md). */
import { molarMass, equation } from '../../chem/formula.js';

export const DROP_ML = 0.05;
export const V_ONG = 4.0;
export const C_MAU = 0.005;
export const V_COT = 10.0;
export const DUNG_LUONG_RNA = 0.50;
export const CAP_COT_ML = 25;
export const CAP_COC_HUNG_ML = 100;
export const CAP_ONG_DONG_ML = 100;

export const C_NA2CO3 = 0.10;
export const MUC_GIOT_NA2CO3 = [2, 4, 6];
export const GIOT_NA2CO3_MAC_DINH = 4;

export const C_SOAP = 0.10;
export const GIOT_SOAP_TH = 6;

export const V_SH = 3.0;
export const C_SH = 0.0075;
export const GIOT_SOAP_SH = 8;

export const K_BOT = 140;
export const CAO_BOT_CHUAN_CM = 7.6;
export const FOAM_K_MAX = 0.75;

export const NHIET_PHONG_C = 25;
export const NHIET_SOI_C = 100;

export const TG_NGAM_TH_S = 300;
export const TG_NGUOI_TH_S = 120;
export const TG_TONG_TH_S = TG_NGAM_TH_S + TG_NGUOI_TH_S;
export const SPEED_DUN_TH = 100;

export const TG_NGAM_SH_S = 240;
export const TG_NGUOI_SH_S = 120;
export const TG_TONG_SH_S = TG_NGAM_SH_S + TG_NGUOI_SH_S;
export const SPEED_DUN_SH = 80;

export const DUR_LAC_S = 1.5;
export const TG_ON_DINH_S = 1.5;
export const SPEED_ON_DINH = 1;

export const CAO_COC_SOI = 1.0;
export const FILL_COC_SOI = 0.55;
export const CAP_COC_SOI_ML = 250;
export const CAO_ONG_DONG = 1.6;
export const BAN_KINH_ONG_DONG = 0.17;
export const WASTE_ML = 150;
export const QCVN_DO_CUNG_MAX = 300;

export const MAU_TRONG = '#dcecf5';
export const MAU_VAN_DUC = '#e6ecee';
export const MAU_TUA_CACO3 = '#f2efe6';
export const MAU_VANG_STEARAT = '#ebede8';
export const MAU_DUC_STEARAT = '#e3e8ec';
export const MAU_BOT_XA_PHONG = '#f5f9fc';

export const M_CACO3 = molarMass('CaCO3');
export const M_CA_HCO3_2 = molarMass('Ca(HCO3)2');
export const M_CACL2 = molarMass('CaCl2');
export const M_NA2CO3 = molarMass('Na2CO3');
export const M_CO2 = molarMass('CO2');
export const M_SOAP = molarMass('C17H35COONa');
export const M_STEARAT_CA = molarMass('(C17H35COO)2Ca');

export const PT_PHAN_TU = {
  nhietPhan: equation(['Ca(HCO3)2'], ['CaCO3', 'CO2', 'H2O']),
  ketTuaTam: equation(['Ca(HCO3)2', 'Na2CO3'], ['CaCO3', 'NaHCO3']),
  ketTuaVinh: equation(['CaCl2', 'Na2CO3'], ['CaCO3', 'NaCl']),
  xaPhongTam: equation(['C17H35COONa', 'Ca(HCO3)2'], ['(C17H35COO)2Ca', 'NaHCO3']),
  xaPhongVinh: equation(['C17H35COONa', 'CaCl2'], ['(C17H35COO)2Ca', 'NaCl']),
};

export const DANH_SACH_NHAN = ['Nước mềm', 'Nước cứng tạm thời', 'Nước cứng vĩnh cửu'];
export const TEN_NHAN = {
  mem: 'Nước mềm',
  tam_thoi: 'Nước cứng tạm thời',
  vinh_cuu: 'Nước cứng vĩnh cửu',
};
export const MA_TU_NHAN = {
  'Nước mềm': 'mem',
  'Nước cứng tạm thời': 'tam_thoi',
  'Nước cứng vĩnh cửu': 'vinh_cuu',
};
export const LOI_SAI_SAT_HACH = 'Chưa đúng. Bấm Làm lại để thử đề mới.';

/* Độ cứng quy đổi theo CaCO₃ (mg/L): 1 mmol/L Ca²⁺ tương đương M(CaCO₃) mg/L CaCO₃ */
export function doCungMgL(caMmol, vMl) {
  return vMl > 0 ? (caMmol / vMl) * 1000 * M_CACO3 : 0;
}

/* Phép thử nhỏ dung dịch xà phòng C₁₇H₃₅COONa 0,10 M và lắc đều ở 25 °C:
   2C₁₇H₃₅COONa + Ca²⁺ → (C₁₇H₃₅COO)₂Ca↓ + 2Na⁺ (tỉ lệ mol 2 : 1 : 1) */
export function thuXaPhong(caConMmol, vHienTaiMl, giotSoap = GIOT_SOAP_TH) {
  const vSoapMl = giotSoap * DROP_ML;
  const soapThemMmol = vSoapMl * C_SOAP;
  const stearatMmol = Math.min(caConMmol, soapThemMmol / 2);
  const soapTuDoMmol = Math.max(0, soapThemMmol - 2 * stearatMmol);
  const caSauSoapMmol = Math.max(0, caConMmol - stearatMmol);
  const stearatMg = stearatMmol * M_STEARAT_CA;
  const caoBotCm = Math.round(soapTuDoMmol * K_BOT * 100) / 100;
  const foamK = Math.min(FOAM_K_MAX, caoBotCm / CAO_BOT_CHUAN_CM);
  const vTongMl = vHienTaiMl + vSoapMl;
  return {
    giotSoap,
    vSoapMl,
    vTongMl,
    soapThemMmol,
    stearatMmol,
    stearatMg,
    soapTuDoMmol,
    caSauSoapMmol,
    caoBotCm,
    foamK,
  };
}

/* Đun cách thuỷ trong nước sôi (100 °C) rồi để nguội về 25 °C:
   Ca(HCO₃)₂ → CaCO₃↓ + CO₂↑ + H₂O (tỉ lệ 1 : 1 : 1 : 1); CaCl₂ và H₂O không nhiệt phân */
export function dunSoiMau(loai, dun = true, vMl = V_ONG, cM = C_MAU) {
  const caDauMmol = loai === 'mem' ? 0 : vMl * cM;
  const phanHuy = Boolean(dun && loai === 'tam_thoi');
  const caco3Mmol = phanHuy ? caDauMmol : 0;
  const co2Mmol = phanHuy ? caDauMmol : 0;
  const caConMmol = phanHuy ? 0 : caDauMmol;
  const giotSoap = vMl === V_SH ? GIOT_SOAP_SH : GIOT_SOAP_TH;
  return {
    loai,
    dun: Boolean(dun),
    vMl,
    caDauMmol,
    caConMmol,
    caco3Mmol,
    caco3Mg: caco3Mmol * M_CACO3,
    co2Mmol,
    co2Mg: co2Mmol * M_CO2,
    doCungTruoc: doCungMgL(caDauMmol, vMl),
    doCungSau: doCungMgL(caConMmol, vMl),
    xaPhong: thuXaPhong(caConMmol, vMl, giotSoap),
  };
}

/* Nhỏ dung dịch Na₂CO₃ 0,10 M (hoặc H₂O đối chứng) ở 25 °C:
   Ca²⁺ + CO₃²⁻ → CaCO₃↓ (tỉ lệ 1 : 1 : 1 cho cả Ca(HCO₃)₂ lẫn CaCl₂) */
export function ketTuaNa2CO3(loai, giotNa2CO3, laDoiChungH2O = false) {
  const caDauMmol = loai === 'mem' ? 0 : V_ONG * C_MAU;
  const vThemMl = giotNa2CO3 * DROP_ML;
  const vSauMl = V_ONG + vThemMl;
  const naThemMmol = laDoiChungH2O ? 0 : vThemMl * C_NA2CO3;
  const caco3Mmol = Math.min(caDauMmol, naThemMmol);
  const caConMmol = Math.max(0, caDauMmol - caco3Mmol);
  const naDuMmol = Math.max(0, naThemMmol - caco3Mmol);
  const trangThaiLuong = laDoiChungH2O ? 'đối chứng H₂O' : caConMmol > 1e-9 ? 'thiếu' : naDuMmol > 1e-9 ? 'dư' : 'vừa đủ';
  return {
    loai,
    giotNa2CO3,
    laDoiChungH2O,
    trangThaiLuong,
    vSauMl,
    caDauMmol,
    naThemMmol,
    caco3Mmol,
    caco3Mg: caco3Mmol * M_CACO3,
    caConMmol,
    naDuMmol,
    doCungTruoc: doCungMgL(caDauMmol, V_ONG),
    doCungSau: doCungMgL(caConMmol, vSauMl),
    xaPhong: thuXaPhong(caConMmol, vSauMl, GIOT_SOAP_TH),
  };
}

/* Cho mẫu nước cứng chảy qua cột nhựa trao đổi cation RNa:
   2RNa + Ca²⁺ → R₂Ca + 2Na⁺ (tỉ lệ 2 : 1 : 1 : 2) */
export function traoDoiIon(loai, vCotMl = V_COT, vTrichMl = V_ONG) {
  const caVaoMmol = loai === 'mem' ? 0 : vCotMl * C_MAU;
  const caGiuMmol = Math.min(caVaoMmol, DUNG_LUONG_RNA / 2);
  const caRaCotMmol = Math.max(0, caVaoMmol - caGiuMmol);
  const naPhongThichMmol = 2 * caGiuMmol;
  const rnaConMmol = Math.max(0, DUNG_LUONG_RNA - 2 * caGiuMmol);
  const tiLe = vCotMl > 0 ? vTrichMl / vCotMl : 0;
  const caTrongOngSau = caRaCotMmol * tiLe;
  const naTrongOngSau = naPhongThichMmol * tiLe;
  const caTruocTrichMmol = loai === 'mem' ? 0 : vTrichMl * C_MAU;
  return {
    loai,
    vCotMl,
    vTrichMl,
    vConTrongCocMl: Math.max(0, vCotMl - vTrichMl),
    caVaoMmol,
    caGiuMmol,
    caRaCotMmol,
    naPhongThichMmol,
    rnaConMmol,
    caTrongOngSau,
    naTrongOngSau,
    nhuaK: Math.min(1, (2 * caGiuMmol) / DUNG_LUONG_RNA),
    doCungTruoc: doCungMgL(caTruocTrichMmol, vTrichMl),
    doCungSau: doCungMgL(caRaCotMmol, vCotMl),
    truocCot: thuXaPhong(caTruocTrichMmol, vTrichMl, GIOT_SOAP_TH),
    sauCot: thuXaPhong(caTrongOngSau, vTrichMl, GIOT_SOAP_TH),
  };
}

/* Bước 5 Sát hạch: 3,00 mL mẫu ẩn (0,0075 M cho hai mẫu cứng), đun cách thuỷ 4 phút + nguội 2 phút, thử 8 giọt xà phòng */
export function thuSatHach(loai) {
  const d = dunSoiMau(loai, true, V_SH, C_SH);
  return {
    ...d,
    xaPhong: thuXaPhong(d.caConMmol, V_SH, GIOT_SOAP_SH),
  };
}

const HOAN_VI = [
  ['mem', 'tam_thoi', 'vinh_cuu'],
  ['mem', 'vinh_cuu', 'tam_thoi'],
  ['tam_thoi', 'mem', 'vinh_cuu'],
  ['tam_thoi', 'vinh_cuu', 'mem'],
  ['vinh_cuu', 'mem', 'tam_thoi'],
  ['vinh_cuu', 'tam_thoi', 'mem'],
];

/* Hàm băm 32-bit tất định trả chỉ số hoán vị 0..5, không xen kẽ chẵn lẻ đều */
export function chiSoHoanVi(seed) {
  let h = ((Number(seed) >>> 0) + 0x9e3779b9) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  h = (h ^ (h >>> 16)) >>> 0;
  return h % HOAN_VI.length;
}

/* Trả phân bố mẫu ẩn { X, Y, Z } theo seed (giá trị trong 'mem' | 'tam_thoi' | 'vinh_cuu') */
export function xao(seed) {
  const p = HOAN_VI[chiSoHoanVi(seed)];
  return { X: p[0], Y: p[1], Z: p[2] };
}

/* Seed đầu phiên mở bài (không dùng hằng số cố định) */
export function seedDauPhien() {
  const t = Date.now() >>> 0;
  const r = Math.floor(Math.random() * 0x7fffffff) >>> 0;
  return ((t ^ r) >>> 0) || 1;
}

/* Đổi sang seed mới đảm bảo sinh hoán vị khác hẳn hoán vị hiện tại */
export function seedMoi(seed) {
  const cu = chiSoHoanVi(seed);
  let s = ((Number(seed) >>> 0) + 1) >>> 0;
  for (let i = 0; i < 64 && chiSoHoanVi(s) === cu; i++) {
    s = (s + 1) >>> 0;
  }
  return s || 1;
}

/* Chấm gán nhãn bộ 3 ống { X, Y, Z } (nhận mã 'mem'|'tam_thoi'|'vinh_cuu' hoặc chữ hiển thị).
   Không trả danh tính ống sai để tránh lộ đáp án ở Sát hạch. */
export function kiemNhan(gan, seed) {
  const chuan = (v) => MA_TU_NHAN[v] || v || null;
  const gX = chuan(gan && gan.X);
  const gY = chuan(gan && gan.Y);
  const gZ = chuan(gan && gan.Z);
  const ds = [gX, gY, gZ].filter(Boolean);
  const du = ds.length === 3;
  const trung = new Set(ds).size !== ds.length;
  const dapAn = xao(seed);
  let dung = 0;
  if (gX && gX === dapAn.X) dung++;
  if (gY && gY === dapAn.Y) dung++;
  if (gZ && gZ === dapAn.Z) dung++;
  return {
    du,
    trung,
    dung,
    dat: du && !trung && dung === 3,
  };
}
