/* MÔ HÌNH HOÁ HỌC · CHEM10-12 · Tính acid – base của oxide và hydroxide chu kì 3.
   Hàm thuần không phụ thuộc DOM: dùng chung cho cảnh 2D/3D, chip, ô đọc, bảng số liệu và kiểm thử.
   Mọi con số ở đây đều có nguồn tương ứng trong facts.md. */

export const OXIDES = ['Na2O', 'MgO', 'P2O5'];

export const CONG_THUC = {
  H2O: 'H₂O',
  Na2O: 'Na₂O',
  MgO: 'MgO',
  P2O5: 'P₂O₅',
};

export const PHUONG_TRINH_OXIDE = {
  Na2O: 'Na₂O + H₂O → 2NaOH',
  MgO: 'MgO + H₂O ⇌ Mg(OH)₂',
  P2O5: 'P₂O₅ + 3H₂O → 2H₃PO₄',
};

/* Khối lượng mol (g/mol) và khối lượng riêng nước ở 25 °C · nguồn: khoa_hoc */
export const M_NA2O = 61.98;
export const M_MGO = 40.31;
export const M_P2O5 = 141.94;
export const M_CO2 = 44.01;
export const M_H2O = 18.02;
export const D_H2O = 1.0;

export const KHOI_LUONG_MOL = {
  Na2O: M_NA2O,
  MgO: M_MGO,
  P2O5: M_P2O5,
  CO2: M_CO2,
  H2O: M_H2O,
};

/* Hằng số cân bằng ở 25 °C · nguồn: khoa_hoc */
export const KSP_MGOH2 = 5.61e-12;
export const KA1_H3PO4 = 7.1e-3;
export const PH_NUOC_CAT = 7.0;
export const PH_TRAN = 14.0;

/* Thể tích, lượng chất, nồng độ, số giọt · nguồn: bai_tu_dat */
export const V_NUOC_OXIDE_ML = 3;
export const MUC_LUONG_BOT = [0.02, 0.05, 0.1];
export const LUONG_BOT_MAC_DINH = 0.05;
export const NHAN_LUONG_BOT = {
  0.02: '≈ 0,02 g (nửa thìa nhỏ)',
  0.05: '≈ 0,05 g (một thìa nhỏ)',
  0.1: '≈ 0,10 g (một thìa đầy)',
};
export const NHAN_LUONG_NGAN = {
  0.02: '≈ 0,02 g',
  0.05: '≈ 0,05 g',
  0.1: '≈ 0,10 g',
};

export const SO_GIOT_CHI_THI = 3;
export const V_BAN_CO2_ML = 2;
export const C_HNO3 = 0.25;
export const C_NA2CO3 = 0.5;
export const MUC_GIOT_CO3 = [5, 10, 15];
export const GIOT_CO3_MAC_DINH = 5;
export const GIOT_ML = 0.05;
export const GIOT_VUA_HET_ACID = Math.round((V_BAN_CO2_ML * C_HNO3) / (2 * GIOT_ML * C_NA2CO3)); /* 10 giọt */
export const GIOT_NGUNG_SUI_TOI_THIEU = GIOT_VUA_HET_ACID + 1; /* 11 giọt */
export const GIOT_CO3_TOI_DA = 60;
export const WASTE_ML = 100;

/* Thời gian hoạt cảnh (giây) và tỉ lệ hiển thị cặn · nguồn: bai_tu_dat */
export const THOI_GIAN_LAC = 1.5;
export const THOI_GIAN_LAN_MAU = 1.2;
export const THOI_GIAN_SUI_CO2 = 2.0;
export const MUC_CAN_MGO = 0.45;

/* Ngưỡng màu đậm / nhạt theo pH · nguồn: bai_tu_dat */
export const NGUONG_QUY_DO = 5;
export const NGUONG_QUY_TIM_TREN = 8;
export const NGUONG_PP_DOI_MAU = 8.2;
export const NGUONG_KIEM_MANH = 12;

/* Mã màu hiển thị · nguồn: bai_tu_dat */
export const MAU_NUOC = '#dcecf5';
export const MAU_QUY_DO = '#d64545';
export const MAU_QUY_TIM = '#8a5ad6';
export const MAU_QUY_XANH_NHAT = '#6ea3e8';
export const MAU_QUY_XANH_DAM = '#1f5cc0';
export const MAU_PP_HONG_NHAT = '#f2a7cc';
export const MAU_PP_HONG_DAM = '#e0489a';
export const MAU_PP_GIOT = '#f2f4f6';
export const MAU_CAN_TRANG = '#f2f2ee';

/* 6 hoán vị của 3 oxide chu kì 3 dùng cho Sát hạch */
export const HOAN_VI_OXIDE = [
  ['Na2O', 'MgO', 'P2O5'],
  ['Na2O', 'P2O5', 'MgO'],
  ['MgO', 'Na2O', 'P2O5'],
  ['MgO', 'P2O5', 'Na2O'],
  ['P2O5', 'Na2O', 'MgO'],
  ['P2O5', 'MgO', 'Na2O'],
];

export const KY_HIEU_ONG_AN = ['X', 'Y', 'Z'];

/* Tính màu chỉ thị thuần theo pH (không nhận tên oxide) */
export function mauChiThi(ph, chiThi = 'quy') {
  if (chiThi === 'pp') {
    if (ph <= NGUONG_PP_DOI_MAU) {
      return { nhan: 'PP không đổi màu', hex: null, doiMau: false };
    }
    if (ph < NGUONG_KIEM_MANH) {
      return { nhan: 'PP hồng nhạt', hex: MAU_PP_HONG_NHAT, doiMau: true };
    }
    return { nhan: 'PP hồng đậm', hex: MAU_PP_HONG_DAM, doiMau: true };
  }
  if (ph < NGUONG_QUY_DO) {
    return { nhan: 'quỳ đỏ', hex: MAU_QUY_DO, doiMau: true };
  }
  if (ph <= NGUONG_QUY_TIM_TREN) {
    return { nhan: 'quỳ vẫn tím', hex: MAU_QUY_TIM, doiMau: false };
  }
  if (ph < NGUONG_KIEM_MANH) {
    return { nhan: 'quỳ xanh nhạt', hex: MAU_QUY_XANH_NHAT, doiMau: true };
  }
  return { nhan: 'quỳ xanh đậm', hex: MAU_QUY_XANH_DAM, doiMau: true };
}

/* Hoà tan một oxide chu kì 3 (hoặc đối chứng 'H2O') vào nước cất rồi suy màu chỉ thị từ pH */
export function hoaTanOxide(oxide, gam = LUONG_BOT_MAC_DINH, mlNuoc = V_NUOC_OXIDE_ML, chiThi = 'quy') {
  const vLit = mlNuoc / 1000;
  const nH2OMmol = ((mlNuoc * D_H2O) / M_H2O) * 1000;

  if (!oxide || oxide === 'H2O' || gam <= 0) {
    const ph = PH_NUOC_CAT;
    const mau = mauChiThi(ph, chiThi);
    return {
      oxide: 'H2O',
      congThuc: CONG_THUC.H2O,
      gam: 0,
      mlNuoc,
      nH2OMmol,
      nOxideMmol: 0,
      nTanMmol: 0,
      conRan: 0,
      coCan: false,
      doTan: 'không thêm bột',
      cIon: 1e-7,
      ph,
      moiTruong: 'trung tính',
      chiThi,
      mauNhan: mau.nhan,
      hex: mau.hex,
    };
  }

  if (oxide === 'Na2O') {
    const nMol = gam / M_NA2O;
    const nOxideMmol = nMol * 1000;
    const cOH = (2 * nMol) / vLit;
    const ph = Math.min(PH_TRAN, PH_TRAN + Math.log10(cOH));
    const mau = mauChiThi(ph, chiThi);
    return {
      oxide,
      congThuc: CONG_THUC.Na2O,
      gam,
      mlNuoc,
      nH2OMmol,
      nOxideMmol,
      nTanMmol: nOxideMmol,
      conRan: 0,
      coCan: false,
      doTan: 'tan hết',
      cOH,
      ph,
      moiTruong: 'base mạnh',
      chiThi,
      mauNhan: mau.nhan,
      hex: mau.hex,
    };
  }

  if (oxide === 'MgO') {
    const nMol = gam / M_MGO;
    const nOxideMmol = nMol * 1000;
    const sMolL = Math.cbrt(KSP_MGOH2 / 4);
    const nTanMmol = Math.min(nOxideMmol, sMolL * vLit * 1000);
    const conRan = Math.max(0, nOxideMmol - nTanMmol);
    const cOH = 2 * (nTanMmol / 1000 / vLit);
    const ph = Math.min(PH_TRAN, PH_TRAN + Math.log10(cOH));
    const mau = mauChiThi(ph, chiThi);
    return {
      oxide,
      congThuc: CONG_THUC.MgO,
      gam,
      mlNuoc,
      nH2OMmol,
      nOxideMmol,
      nTanMmol,
      conRan,
      coCan: conRan > 1e-6,
      doTan: 'rất ít tan (cặn trắng)',
      cOH,
      ph,
      moiTruong: 'base yếu',
      chiThi,
      mauNhan: mau.nhan,
      hex: mau.hex,
    };
  }

  if (oxide === 'P2O5') {
    const nMol = gam / M_P2O5;
    const nOxideMmol = nMol * 1000;
    const cH3PO4 = (2 * nMol) / vLit;
    const cH = (-KA1_H3PO4 + Math.sqrt(KA1_H3PO4 * KA1_H3PO4 + 4 * KA1_H3PO4 * cH3PO4)) / 2;
    const ph = Math.max(0, -Math.log10(cH));
    const mau = mauChiThi(ph, chiThi);
    return {
      oxide,
      congThuc: CONG_THUC.P2O5,
      gam,
      mlNuoc,
      nH2OMmol,
      nOxideMmol,
      nTanMmol: nOxideMmol,
      conRan: 0,
      coCan: false,
      doTan: 'tan hết',
      cH3PO4,
      cH,
      ph,
      moiTruong: 'acid',
      chiThi,
      mauNhan: mau.nhan,
      hex: mau.hex,
    };
  }

  throw new Error(`Oxide không hợp lệ: ${oxide}`);
}

/* Nhỏ từng đợt Na₂CO₃ vào ống HNO₃ loãng (hoặc nước cất đối chứng khi cAcid = 0) */
export function nhoCarbonate(
  tongTruoc,
  giotThem,
  mlAcid = V_BAN_CO2_ML,
  cAcid = C_HNO3,
  cCo3 = C_NA2CO3
) {
  const tr = Math.max(0, Math.round(tongTruoc));
  const them = Math.max(0, Math.round(giotThem));
  const tongGiot = tr + them;
  const nHNO3 = mlAcid * cAcid;
  const nCo3Truoc = tr * GIOT_ML * cCo3;
  const nCo3 = tongGiot * GIOT_ML * cCo3;
  const nCO2Truoc = Math.min(nCo3Truoc, nHNO3 / 2);
  const nCO2 = Math.min(nCo3, nHNO3 / 2);
  const deltaCO2 = Math.max(0, nCO2 - nCO2Truoc);
  const mgCO2 = nCO2 * M_CO2;
  const conAcid = Math.max(0, nHNO3 - 2 * nCO2);
  const hetAcid = nHNO3 > 0 ? conAcid <= 1e-9 : true;
  const vuaHet = nHNO3 > 0 && hetAcid && deltaCO2 > 1e-9 && Math.abs(nCo3 - nHNO3 / 2) <= 1e-9;
  const suiBot = deltaCO2 > 1e-9;
  const ngungSui = nHNO3 > 0 && tongGiot >= GIOT_NGUNG_SUI_TOI_THIEU && deltaCO2 <= 1e-9;
  return {
    tongTruoc: tr,
    giotThem: them,
    tongGiot,
    nHNO3,
    nCo3,
    nCO2Truoc,
    nCO2,
    deltaCO2,
    mgCO2,
    conAcid,
    hetAcid,
    vuaHet,
    suiBot,
    ngungSui,
  };
}

/* Băm số nguyên phi tuyến sang chỉ số 0..5 để hoán vị không xen kẽ chu kì đều */
function chiSoHoanVi(seed) {
  let x = (Math.trunc(Number(seed) || 1) + 0x9e3779b9) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0;
  x = (x ^ (x >>> 16)) >>> 0;
  return x % HOAN_VI_OXIDE.length;
}

export function xao(seed) {
  return HOAN_VI_OXIDE[chiSoHoanVi(seed)].slice();
}

/* Chọn seed tiếp theo sao cho thứ tự mẫu luôn khác đề vừa làm */
export function seedKeTiep(seedCu) {
  const cu = xao(seedCu).join('|');
  let s = (Math.trunc(Number(seedCu) || 1) + 1) >>> 0;
  if (s === 0) s = 1;
  while (xao(s).join('|') === cu) {
    s += 1;
  }
  return s;
}

/* Seed đầu của phiên mở bài (không cố định bằng 1 và khác thứ tự gốc Na₂O, MgO, P₂O₅) */
export function seedDauPhien(now = Date.now()) {
  const goc = OXIDES.join('|');
  let s = ((Math.trunc(now) % 9973) + 2) >>> 0;
  while (s <= 1 || xao(s).join('|') === goc) {
    s += 1;
  }
  return s;
}

/* Chấm bộ 3 nhãn đã gán; không trả danh sách ống sai ra giao diện Sát hạch */
export function kiemNhan(gan, seed) {
  const dapAn = xao(seed);
  const hopLe = Array.isArray(gan) ? gan.filter(Boolean) : [];
  const trung = new Set(hopLe).size !== hopLe.length;
  let dung = 0;
  for (let i = 0; i < dapAn.length; i++) {
    if (gan && gan[i] === dapAn[i]) dung += 1;
  }
  return {
    dung,
    trung,
    dat: Array.isArray(gan) && gan.length === dapAn.length && !trung && dung === dapAn.length,
  };
}
