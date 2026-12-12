/* Mô hình hoá học thuần tuý cho bài CHEM11-32: Điều chế và thử tính chất của acetylene (Hoá 11).
   Không chạm DOM, không phụ thuộc trình duyệt; mọi con số đối chiếu ở facts.md và kiểm thử ở model.test.mjs. */

export const M_CAC2 = 64.10; /* g/mol · khoa_hoc */
export const M_H2O = 18.015; /* g/mol · khoa_hoc */
export const M_C2H2 = 26.038; /* g/mol · khoa_hoc */
export const M_C = 12.011; /* g/mol · khoa_hoc */
export const M_CH4 = 16.043; /* g/mol · khoa_hoc */
export const M_C2H2BR4 = 345.654; /* g/mol · khoa_hoc */
export const M_MNO2 = 86.936; /* g/mol · khoa_hoc */
export const M_C2AG2 = 239.758; /* g/mol · khoa_hoc */
export const VM_25_1BAR = 24.79; /* mL/mmol (L/mol ở 25 °C, 1 bar) · khoa_hoc */
export const RHO_H2O = 1.00; /* g/mL · khoa_hoc */

export const PHAN_TRAM_C_C2H2 = +(((2 * M_C) / M_C2H2) * 100).toFixed(1); /* 92,3 % · khoa_hoc */
export const PHAN_TRAM_C_CH4 = +((M_C / M_CH4) * 100).toFixed(1); /* 74,9 % · khoa_hoc */

export const HAM_LUONG_CAC2 = 0.80; /* 80 % khối lượng CaC₂ trong đất đèn · stemlabs */
export const NHIET_DO_PHONG = 25; /* °C · bai_tu_dat */
export const M_DAT_DEN_CHUAN = 0.32; /* g đất đèn ở bước 2–5 · bai_tu_dat */
export const MUC_M_SAT = [0.16, 0.24, 0.40, 0.48]; /* g đất đèn ở bước 6 Sát hạch · bai_tu_dat */
export const SAI_SO_SAT_ML = 2.0; /* mL ngưỡng chấm Sát hạch · bai_tu_dat */

export const CAP_FLASK = 100; /* mL · bai_tu_dat */
export const CAP_FUNNEL = 10; /* mL · bai_tu_dat */
export const V_FUNNEL_NAP = 10.0; /* mL H₂O nạp đầy phễu · bai_tu_dat */
export const V_H2O_MOI_LUOT = 2.0; /* mL H₂O nhỏ mỗi lượt · bai_tu_dat */
export const CAP_WASHER = 100; /* mL · bai_tu_dat */
export const V_CUSO4 = 50.0; /* mL dung dịch CuSO₄ trong bình rửa · bai_tu_dat */
export const C_CUSO4 = 0.10; /* M · bai_tu_dat */
export const CAP_JAR = 200; /* mL sức chứa bình thu khí · bai_tu_dat */
export const WASTE_ML_LON = 200; /* mL cốc thải bàn dieu_che, suc_khi · bai_tu_dat */
export const WASTE_ML_DOT = 100; /* mL cốc thải bàn dot · bai_tu_dat */

export const TOC_DO_NHO = {
  cham: 0.0125, /* mL/s · bai_tu_dat */
  nhanh: 0.0375, /* mL/s (gấp 3,0 lần mức chậm) · bai_tu_dat */
};

export const THOI_GIAN_DUOI_KHI = 2.5; /* s chờ đuổi không khí ở bước 5 · bai_tu_dat */
export const THOI_GIAN_THAT_DOT = 4.0; /* s thật đốt quan sát ở bước 5 · bai_tu_dat */
export const THOI_GIAN_THAT_SAT = 4.0; /* s thật chạy kiểm chứng ở bước 6 · bai_tu_dat */
export const TOC_DO_MO_HINH_CHAM = 3.0; /* hệ số tua thời gian cho lượt nhỏ chậm (~3,84 s thật) · bai_tu_dat */
export const TOC_DO_MO_HINH_NHANH = 1.0; /* hệ số tua thời gian cho lượt nhỏ nhanh (~3,84 s thật) · bai_tu_dat */

export const RANGE_V_SAT = {
  min: 20,
  max: 180,
  step: 1,
  digits: 0,
  unit: 'mL',
  def: 100,
  act: 'Đặt dự đoán',
  limit: 'tối đa 180 mL (bình thu 200 mL)',
};

export const MAU = {
  nuoc: '#dcecf5',
  cuso4: '#58b6ee',
  caoh2: '#e8ecef',
  br2: '#ec8a2b',
  kmno4: '#8d3a9c',
  mno2: '#4a3525',
  c2ag2: '#f0cf3a',
  luaC2H2: '#ffcf33',
  muoiThan: '#2c2c33',
  khiC2H2: '#dfe6ea',
};

export const THUOC_THU = {
  Br2: {
    ma: 'Br2',
    ten: 'Nước Br₂ 0,05 M',
    nongDo: 0.05,
    theTichMl: 2.0,
    mauDau: MAU.br2,
    mauSau: MAU.nuoc,
    mauKetTua: null,
    eq: 'C₂H₂ + 2Br₂ → C₂H₂Br₄',
    chipRefXong: 'Đối chứng · Br₂ · giữ màu cam',
    chipExpXong: 'Thí nghiệm · Br₂ + C₂H₂ · mất màu',
    bangRef: 'Giữ màu cam',
    bangExp: 'Mất màu cam hoàn toàn',
  },
  KMnO4: {
    ma: 'KMnO4',
    ten: 'KMnO₄ 0,01 M',
    nongDo: 0.01,
    theTichMl: 2.0,
    mauDau: MAU.kmno4,
    mauSau: MAU.nuoc,
    mauKetTua: MAU.mno2,
    eq: 'C₂H₂ làm mất màu KMnO₄, tạo MnO₂↓',
    chipRefXong: 'Đối chứng · KMnO₄ · giữ màu tím',
    chipExpXong: 'Thí nghiệm · mất màu, tủa nâu đen MnO₂',
    bangRef: 'Giữ màu tím, không tủa',
    bangExp: 'Mất màu tím, kết tủa nâu đen MnO₂↓',
  },
  Ag: {
    ma: 'Ag',
    ten: '[Ag(NH₃)₂]OH 0,05 M',
    nongDo: 0.05,
    theTichMl: 2.0,
    mauDau: MAU.nuoc,
    mauSau: MAU.nuoc,
    mauKetTua: MAU.c2ag2,
    eq: 'C₂H₂ + 2[Ag(NH₃)₂]OH → C₂Ag₂↓ + 4NH₃ + 2H₂O',
    chipRefXong: 'Đối chứng · không kết tủa',
    chipExpXong: 'Thí nghiệm · kết tủa vàng C₂Ag₂',
    bangRef: 'Trong suốt, không kết tủa',
    bangExp: 'Xuất hiện kết tủa vàng C₂Ag₂↓',
  },
};

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

/* Số mmol CaC₂ nguyên chất trong mDatDen gam đất đèn (80 % CaC₂) */
export function soMolCaC2(mDatDen = M_DAT_DEN_CHUAN) {
  return ((mDatDen * HAM_LUONG_CAC2) / M_CAC2) * 1000;
}

/* Thể tích khí C₂H₂ (mL) thu được ở 25 °C, 1 bar khi CaC₂ phản ứng hết với H₂O dư */
export function vC2H2TheoGam(mDatDen = M_DAT_DEN_CHUAN) {
  return soMolCaC2(mDatDen) * VM_25_1BAR;
}

/* Mô hình điều chế C₂H₂ từ mDatDen gam đất đèn và 2,0 mL H₂O theo tốc độ nhỏ giọt */
export function dieuChe(tocDo = 'cham', mDatDen = M_DAT_DEN_CHUAN) {
  const kieu = tocDo === 'nhanh' ? 'nhanh' : 'cham';
  const r = TOC_DO_NHO[kieu];
  const mCaC2 = mDatDen * HAM_LUONG_CAC2;
  const nCaC2 = soMolCaC2(mDatDen);
  const nH2OThem = ((V_H2O_MOI_LUOT * RHO_H2O) / M_H2O) * 1000;
  const nH2OPu = 2 * nCaC2;
  const vH2OPu = (nH2OPu * M_H2O) / (1000 * RHO_H2O);
  const vH2ODu = V_H2O_MOI_LUOT - vH2OPu;
  const vC2H2 = nCaC2 * VM_25_1BAR;
  const thoiGian = vH2OPu / r;
  const tocDoTb = vC2H2 / thoiGian;
  const vFunnelCon = V_FUNNEL_NAP - V_H2O_MOI_LUOT;
  return {
    tocDo: kieu,
    r,
    mDatDen,
    mCaC2,
    nCaC2,
    nH2OThem,
    nH2OPu,
    vH2OPu,
    vH2ODu,
    vC2H2,
    thoiGian,
    tocDoTb,
    vFunnelCon,
    toaNhietManh: kieu === 'nhanh',
    fizz: kieu === 'nhanh' ? 0.95 : 0.45,
    speed: kieu === 'nhanh' ? TOC_DO_MO_HINH_NHANH : TOC_DO_MO_HINH_CHAM,
  };
}

/* Trạng thái tức thời ở giây mô hình t trong lượt điều chế C₂H₂ */
export function theTichTai(t, tocDo = 'cham', mDatDen = M_DAT_DEN_CHUAN) {
  const dc = dieuChe(tocDo, mDatDen);
  const phan = clamp(t / dc.thoiGian, 0, 1);
  return {
    phan,
    vKhi: phan * dc.vC2H2,
    vNuocDaNho: clamp(dc.r * Math.max(0, t), 0, V_H2O_MOI_LUOT),
    conRan: 1 - phan,
    xong: t >= dc.thoiGian,
  };
}

/* Mô hình dẫn dòng C₂H₂ sạch từ 0,32 g đất đèn sục qua 2,0 mL dung dịch thuốc thử */
export function sucThuocThu(loai = 'Br2') {
  const tt = THUOC_THU[loai] || THUOC_THU.Br2;
  const dc = dieuChe('cham', M_DAT_DEN_CHUAN);
  const nThuocThu = tt.theTichMl * tt.nongDo;
  if (tt.ma === 'Br2') {
    const nC2H2Can = nThuocThu / 2;
    const hetThuocThu = dc.nCaC2 >= nC2H2Can;
    const nSanPham = Math.min(dc.nCaC2, nC2H2Can);
    const mgSanPham = nSanPham * M_C2H2BR4;
    return { ...tt, dc, nThuocThu, nC2H2Can, hetThuocThu, nSanPham, mgSanPham, mgKetTua: 0, tenSanPham: 'C₂H₂Br₄' };
  }
  if (tt.ma === 'KMnO4') {
    const nC2H2Can = (3 / 8) * nThuocThu;
    const hetThuocThu = dc.nCaC2 >= nC2H2Can;
    const nSanPham = hetThuocThu ? nThuocThu : (8 / 3) * dc.nCaC2;
    const mgKetTua = nSanPham * M_MNO2;
    return { ...tt, dc, nThuocThu, nC2H2Can, hetThuocThu, nSanPham, mgSanPham: mgKetTua, mgKetTua, tenSanPham: 'MnO₂↓' };
  }
  const nC2H2Can = nThuocThu / 2;
  const hetThuocThu = dc.nCaC2 >= nC2H2Can;
  const nSanPham = Math.min(dc.nCaC2, nC2H2Can);
  const mgKetTua = nSanPham * M_C2AG2;
  return { ...tt, dc, nThuocThu, nC2H2Can, hetThuocThu, nSanPham, mgSanPham: mgKetTua, mgKetTua, tenSanPham: 'C₂Ag₂↓' };
}

/* Mô hình đuổi không khí 2,5 s đầu và đốt tia C₂H₂ ở đầu ống dẫn vuốt nhọn */
export function dotKhi() {
  const dc = dieuChe('cham', M_DAT_DEN_CHUAN);
  const vDuoiKhi = (THOI_GIAN_DUOI_KHI / dc.thoiGian) * dc.vC2H2;
  const tChayMoHinh = dc.thoiGian - THOI_GIAN_DUOI_KHI;
  const vChay = dc.vC2H2 - vDuoiKhi;
  return {
    dc,
    phanTramC: PHAN_TRAM_C_C2H2,
    phanTramCCh4: PHAN_TRAM_C_CH4,
    tDuoiKhi: THOI_GIAN_DUOI_KHI,
    tChayMoHinh,
    tChayThat: THOI_GIAN_THAT_DOT,
    speedChay: tChayMoHinh / THOI_GIAN_THAT_DOT,
    vDuoiKhi,
    vChay,
    mauLua: MAU.luaC2H2,
    mauMuoi: MAU.muoiThan,
    khoiDen: true,
  };
}

/* Hàm băm nguyên 32-bit tất định cho seed Sát hạch */
export function bamSeed(seed) {
  let h = Math.imul((Number(seed) | 0) ^ 0x9e3779b9, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

/* Lấy khối lượng đất đèn (g) của đề Sát hạch từ seed */
export function khoiLuongDatDenSat(seed) {
  return MUC_M_SAT[bamSeed(seed) % MUC_M_SAT.length];
}

/* Sinh seed mới bảo đảm ra khối lượng mẫu đất đèn khác ngay lượt vừa làm */
export function seedMoi(seed) {
  const cu = Number(seed) >>> 0;
  const mCu = khoiLuongDatDenSat(cu);
  let s = (cu + 1) >>> 0;
  for (let i = 0; i < 64 && (s === cu || khoiLuongDatDenSat(s) === mCu || s === 0); i++) {
    s = (s + 1) >>> 0;
  }
  return s || 1;
}

/* Seed khởi tạo theo phiên mở bài */
export function seedDauPhien() {
  return ((Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0) || 1;
}

/* Chấm thể tích C₂H₂ dự đoán (mL) so với thể tích tính theo mDatDen trong sai số ±2,0 mL */
export function datDuDoanV(vDuDoan, mDatDen) {
  return Number.isFinite(vDuDoan) && Math.abs(vDuDoan - vC2H2TheoGam(mDatDen)) <= SAI_SO_SAT_ML;
}
