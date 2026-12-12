/* Mô hình hoá học thuần tuý cho bài CHEM11-40: Alcohol: phản ứng với Na, oxi hoá bằng CuO, tách nước (Hoá 11).
   Không chạm DOM, không phụ thuộc trình duyệt; mọi con số đối chiếu ở facts.md và kiểm thử ở model.test.mjs.
   Chú thích chèn giữa dòng dùng cú pháp khối. */

export const M_C4H9OH = 74.123; /* g/mol · khoa_hoc */
export const M_NA = 22.990; /* g/mol · khoa_hoc */
export const M_H2 = 2.016; /* g/mol · khoa_hoc */
export const M_C4H9ONA = 96.105; /* g/mol · khoa_hoc */
export const M_CU = 63.546; /* g/mol · khoa_hoc */
export const M_CUO = 79.545; /* g/mol · khoa_hoc */
export const M_C4H8O = 72.107; /* g/mol · khoa_hoc */
export const M_C4H8 = 56.108; /* g/mol · khoa_hoc */
export const M_C4H8BR2 = 215.916; /* g/mol · khoa_hoc */

export const RHO_NA = 0.97; /* g/cm³ · khoa_hoc */
export const T_PHONG = 30.0; /* °C · bai_tu_dat */
export const RHO_ALC = 0.80; /* g/mL · bai_tu_dat */

export const V_MAU_ML = 2.0; /* mL alcohol mỗi ống ở bước 2 và bước 3 · bai_tu_dat */
export const V_SH_ML = 3.0; /* mL alcohol mỗi ống ở bước 5 Sát hạch · bai_tu_dat */
export const M_NA_MAU = 0.023; /* g mỗi mẩu Na trên bàn na · bai_tu_dat */

export const DUR_NUNG_B3 = 2.5; /* s hơ đốt dây Cu ở bước 3 · bai_tu_dat */
export const DUR_NUNG_SH = 3.5; /* s hơ đốt dây Cu ở bước 5 Sát hạch · bai_tu_dat */
export const HE_SO_CUO = 0.020; /* mmol CuO tạo thành trên mỗi giây hơ dây · bai_tu_dat */

export const CAP_FLASK_TACH = 100; /* mL · bai_tu_dat */
export const CAP_WASHER_TACH = 100; /* mL · bai_tu_dat */
export const V_HON_HOP_TACH = 5.0; /* mL hỗn hợp C₄H₉OH + H₂SO₄ đặc (4 : 1) · bai_tu_dat */
export const V_ALC_TACH = 4.0; /* mL C₄H₉OH trong 5,0 mL hỗn hợp · bai_tu_dat */
export const V_H2SO4_TACH = 1.0; /* mL H₂SO₄ đặc 18,0 M trong 5,0 mL hỗn hợp · bai_tu_dat */
export const C_H2SO4_DAC = 18.0; /* M · bai_tu_dat */
export const TY_LE_TACH_CUA_SO = 0.10; /* 10 % lượng alcohol tách nước trong cửa sổ đun · bai_tu_dat */
export const T_DUN_TACH = 170.0; /* °C nhiệt độ đun tách nước · bai_tu_dat */
export const T_NGUOI_TACH = 35.0; /* °C nhiệt độ sau khi tắt bếp để nguội · bai_tu_dat */
export const THOI_GIAN_DUN_TACH = 4.0; /* s thật chạy đun tách nước · bai_tu_dat */

export const V_NAOH_RUA = 50.0; /* mL dung dịch NaOH trong bình rửa khí · bai_tu_dat */
export const C_NAOH_RUA = 1.0; /* M · bai_tu_dat */
export const V_BR2_ONG = 2.0; /* mL nước Br₂ mỗi ống trên bàn tach · bai_tu_dat */
export const C_BR2_ONG = 0.05; /* M · bai_tu_dat */

export const WASTE_ML_NA = 100; /* mL sức chứa cốc thải bàn na · bai_tu_dat */
export const WASTE_ML_CUO = 200; /* mL sức chứa cốc thải bàn cuo · bai_tu_dat */
export const WASTE_ML_TACH = 600; /* mL sức chứa cốc thải bàn tach · bai_tu_dat */

export const MAU = {
  trong: '#dcecf5',
  na: '#d8dde3',
  cuGoc: '#c8643b',
  cuoDen: '#25272b',
  cuDoSang: '#e06d44',
  br2: '#ec8a2b',
  daBot: 0xd8d3c8,
  khiAlkene: '#dfe6ea',
};

export const DONG_PHAN = {
  1: {
    bac: 1,
    ma: 'bac1',
    bacLaMa: 'I',
    ten: 'butan-1-ol',
    nhan: 'butan-1-ol · bậc I',
    ctThuGon: 'CH₃[CH₂]₂CH₂OH',
    tTanNa: 12.0,
    bubblesNa: 0.85,
    moTaNa: 'Sủi bọt H₂ mạnh, Na tan hết',
    speedNa: 4,
    eqCuo: 'CH₃[CH₂]₂CH₂OH + CuO → CH₃[CH₂]₂CHO + Cu + H₂O',
    loaiCarbonyl: 'aldehyde',
    tenCarbonyl: 'butanal (CH₃[CH₂]₂CHO)',
    sanPhamCuoBang: 'Aldehyde · CH₃[CH₂]₂CHO',
    eqTach: 'CH₃CH₂CH₂CH₂OH → CH₂=CHCH₂CH₃↑ + H₂O',
    fizzTach: 0.40,
    alkeneChinh: 'but-1-ene',
    alkenePhu: null,
    alkeneBang: 'but-1-ene (1 hướng tách)',
  },
  2: {
    bac: 2,
    ma: 'bac2',
    bacLaMa: 'II',
    ten: 'butan-2-ol',
    nhan: 'butan-2-ol · bậc II',
    ctThuGon: 'CH₃CH(OH)C₂H₅',
    tTanNa: 24.0,
    bubblesNa: 0.50,
    moTaNa: 'Sủi bọt H₂ vừa, Na tan hết',
    speedNa: 6,
    eqCuo: 'CH₃CH(OH)C₂H₅ + CuO → CH₃COC₂H₅ + Cu + H₂O',
    loaiCarbonyl: 'ketone',
    tenCarbonyl: 'butanone (CH₃COC₂H₅)',
    sanPhamCuoBang: 'Ketone · CH₃COC₂H₅',
    eqTach: 'CH₃CH(OH)CH₂CH₃ → CH₃CH=CHCH₃↑ (chính) + H₂O',
    fizzTach: 0.65,
    alkeneChinh: 'but-2-ene',
    alkenePhu: 'but-1-ene',
    alkeneBang: 'but-2-ene (chính) + but-1-ene (phụ) · Zaitsev',
  },
  3: {
    bac: 3,
    ma: 'bac3',
    bacLaMa: 'III',
    ten: '(CH₃)₃COH',
    nhan: '(CH₃)₃COH · bậc III',
    ctThuGon: '(CH₃)₃COH',
    tTanNa: 48.0,
    bubblesNa: 0.25,
    moTaNa: 'Sủi bọt H₂ chậm, Na tan hết',
    speedNa: 10,
    eqCuo: '',
    loaiCarbonyl: null,
    tenCarbonyl: 'không phản ứng',
    sanPhamCuoBang: 'Không phản ứng (thiếu H ở C–OH)',
    eqTach: '(CH₃)₃COH → CH₂=C(CH₃)₂↑ + H₂O',
    fizzTach: 0.90,
    alkeneChinh: 'methylpropene',
    alkenePhu: null,
    alkeneBang: 'methylpropene (dễ tách nhất)',
  },
};

export const MA_NHAN_SH = {
  bac1: DONG_PHAN[1],
  bac3: DONG_PHAN[3],
};

const clamp01 = (x) => Math.min(1, Math.max(0, x));

function chuanBac(bacOrMa) {
  if (bacOrMa === 'bac1' || bacOrMa === 1) return 1;
  if (bacOrMa === 'bac2' || bacOrMa === 2) return 2;
  if (bacOrMa === 'bac3' || bacOrMa === 3) return 3;
  throw new Error(`Bậc alcohol không hợp lệ: ${bacOrMa}`);
}

/* Tính số mmol C₄H₉OH trong vMl mililít chất lỏng khan ở 30 °C (ρ = 0,80 g/mL) */
export function soMolAlcohol(vMl = V_MAU_ML) {
  return ((vMl * RHO_ALC) / M_C4H9OH) * 1000;
}

/* Phản ứng thế H linh động của nhóm –OH với kim loại Na: 2C₄H₉OH + 2Na → 2C₄H₉ONa + H₂↑ */
export function phanUngNa(bacOrMa, vMl = V_MAU_ML, mNa = M_NA_MAU) {
  const bac = chuanBac(bacOrMa);
  const dp = DONG_PHAN[bac];
  const nAlcohol = soMolAlcohol(vMl);
  const nNa = (mNa / M_NA) * 1000;
  const nPhanUng = Math.min(nNa, nAlcohol);
  const hetNa = nNa <= nAlcohol;
  const nAlcoholDu = Math.max(0, nAlcohol - nPhanUng);
  const nH2 = 0.5 * nPhanUng;
  const mgH2 = nH2 * M_H2;
  const nAlkoxide = nPhanUng;
  const mgAlkoxide = nAlkoxide * M_C4H9ONA;
  return {
    bac,
    ten: dp.ten,
    nhan: dp.nhan,
    bacLaMa: dp.bacLaMa,
    vMl,
    mNa,
    nAlcohol,
    nNa,
    hetNa,
    nAlcoholDu,
    nH2,
    mgH2,
    nAlkoxide,
    mgAlkoxide,
    tTan: dp.tTanNa,
    bubbles: dp.bubblesNa,
    speed: dp.speedNa,
    moTa: dp.moTaNa,
    chimTrongAlcohol: RHO_NA > RHO_ALC,
  };
}

/* Trạng thái tức thời của một ống phản ứng với Na tại thời điểm mô hình t (giây) */
export function trangThaiNaTai(t, bacOrMa, vMl = V_MAU_ML, mNa = M_NA_MAU) {
  const kq = phanUngNa(bacOrMa, vMl, mNa);
  const phan = clamp01((Number(t) || 0) / kq.tTan);
  const xong = phan >= 1 - 1e-9;
  return {
    phan,
    xong,
    conRan: xong ? 0 : 1 - phan,
    bubbles: xong ? 0 : kq.bubbles * (0.45 + 0.55 * (1 - phan)),
    nH2Sinh: kq.nH2 * phan,
  };
}

/* Oxi hoá không hoàn toàn alcohol bằng sợi dây Cu đốt phủ màng CuO đen đang nóng */
export function oxiHoaCuO(bacOrMa, vMl = V_MAU_ML, durNung = DUR_NUNG_B3) {
  const bac = chuanBac(bacOrMa);
  const dp = DONG_PHAN[bac];
  const nAlcohol = soMolAlcohol(vMl);
  const nCuO = HE_SO_CUO * durNung;
  const mgCuO = nCuO * M_CUO;
  if (bac === 3) {
    return {
      bac,
      ten: dp.ten,
      nhan: dp.nhan,
      bacLaMa: dp.bacLaMa,
      phanUng: false,
      hetCuO: false,
      nAlcohol,
      nAlcoholDu: nAlcohol,
      nCuO,
      mgCuO,
      nCuOCon: nCuO,
      nCu: 0,
      mgCu: 0,
      nCarbonyl: 0,
      mgCarbonyl: 0,
      loaiSanPham: null,
      sanPhamBang: dp.sanPhamCuoBang,
      mauDay: MAU.cuoDen,
      moTaDay: 'CuO giữ màu đen',
      eq: '',
    };
  }
  const nPhanUng = Math.min(nCuO, nAlcohol);
  const hetCuO = nCuO <= nAlcohol;
  const nCu = nPhanUng;
  const mgCu = nCu * M_CU;
  const nCarbonyl = nPhanUng;
  const mgCarbonyl = nCarbonyl * M_C4H8O;
  return {
    bac,
    ten: dp.ten,
    nhan: dp.nhan,
    bacLaMa: dp.bacLaMa,
    phanUng: true,
    hetCuO,
    nAlcohol,
    nAlcoholDu: Math.max(0, nAlcohol - nPhanUng),
    nCuO,
    mgCuO,
    nCuOCon: Math.max(0, nCuO - nPhanUng),
    nCu,
    mgCu,
    nCarbonyl,
    mgCarbonyl,
    loaiSanPham: dp.loaiCarbonyl,
    sanPhamBang: dp.sanPhamCuoBang,
    mauDay: MAU.cuDoSang,
    moTaDay: 'CuO đen hoá Cu đỏ sáng',
    eq: dp.eqCuo,
  };
}

/* Đun tách nước hỗn hợp C₄H₉OH + H₂SO₄ đặc (4 : 1) ở 170 °C dẫn khí qua NaOH 1,0 M vào 2,0 mL Br₂ 0,05 M */
export function tachNuoc(bacOrMa) {
  const bac = chuanBac(bacOrMa);
  const dp = DONG_PHAN[bac];
  const nAlcohol = soMolAlcohol(V_ALC_TACH);
  const nH2SO4 = V_H2SO4_TACH * C_H2SO4_DAC;
  const nAlkeneCuaSo = nAlcohol * TY_LE_TACH_CUA_SO;
  const nNaOHRua = V_NAOH_RUA * C_NAOH_RUA;
  const nBr2 = V_BR2_ONG * C_BR2_ONG;
  const nPhanUngBr2 = Math.min(nBr2, nAlkeneCuaSo);
  const hetBr2 = nAlkeneCuaSo >= nBr2;
  const mgDibromo = nPhanUngBr2 * M_C4H8BR2;
  const tenSanPham = dp.alkenePhu
    ? `${dp.alkeneChinh} (chính) + ${dp.alkenePhu} (phụ)`
    : dp.alkeneChinh;
  return {
    bac,
    ten: dp.ten,
    nhan: dp.nhan,
    bacLaMa: dp.bacLaMa,
    nAlcohol,
    nH2SO4,
    nAlkeneCuaSo,
    nNaOHRua,
    nBr2,
    hetBr2,
    nDibromo: nPhanUngBr2,
    mgDibromo,
    sanPhamChinh: dp.alkeneChinh,
    sanPhamPhu: dp.alkenePhu,
    tenSanPham,
    alkeneBang: dp.alkeneBang,
    fizz: dp.fizzTach,
    eq: dp.eqTach,
  };
}

/* Trạng thái tức thời của quá trình đun tách nước tại thời điểm t (0..4,0 s thật) */
export function trangThaiTachTai(t, bacOrMa) {
  const tn = tachNuoc(bacOrMa);
  const phan = clamp01((Number(t) || 0) / THOI_GIAN_DUN_TACH);
  const xong = phan >= 1 - 1e-9;
  const nhietDo = T_PHONG + (T_DUN_TACH - T_PHONG) * phan;
  const kKhi = clamp01((phan - 0.15) / 0.85);
  const kMatMauBr2 = clamp01((phan - 0.2) / 0.8);
  return {
    phan,
    xong,
    nhietDo,
    fizzFlask: xong ? 0.12 : tn.fizz * (0.35 + 0.65 * phan),
    fizzRua: xong ? 0 : tn.fizz * kKhi,
    kMatMauBr2,
  };
}

/* Hạt giống khởi tạo đầu phiên mở bài (số nguyên dương 32-bit khác 0) */
export function seedDauPhien(ms = Date.now()) {
  const s = (Math.trunc(Math.abs(Number(ms) || 1)) >>> 0) || 1;
  return ((Math.imul(s ^ 0x9e3779b9, 0x85ebca6b) >>> 0) % 100000) + 1;
}

/* Đổi sang seed nguyên mới tất định khi Làm lại ở bước 5 Sát hạch (không ép đảo hoán vị để không lộ đáp án) */
export function seedMoi(seed = 1) {
  const s0 = (Math.trunc(Number(seed) || 1) >>> 0) || 1;
  let h = (Math.imul(s0 ^ 0x85ebca6b, 0xc2b2ae35) >>> 0) || 1;
  if (h === s0) h = ((s0 + 0x9e3779b9) >>> 0) || 2;
  return h;
}

/* Hoán vị tất định hai mẫu mất nhãn 'bac1' (butan-1-ol) và 'bac3' ((CH₃)₃COH) từ băm 32-bit, không xen kẽ chẵn lẻ đều */
export function xao(seed = 1) {
  const s0 = Math.trunc(Number(seed) || 1) >>> 0;
  let h = Math.imul(s0 ^ 0x9e3779b9, 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0xc2b2ae35) >>> 0;
  const bit = ((h ^ (h >>> 15)) >>> 31) & 1;
  return bit === 0 ? { X: 'bac1', Y: 'bac3' } : { X: 'bac3', Y: 'bac1' };
}

/* Chấm cặp nhãn người học đã gán { X, Y } ở bước 5 Sát hạch so với đề xao(seed) */
export function kiemNhan(gan, seed = 1) {
  const de = xao(seed);
  const gX = gan && gan.X ? String(gan.X) : null;
  const gY = gan && gan.Y ? String(gan.Y) : null;
  if (!gX || !gY || !MA_NHAN_SH[gX] || !MA_NHAN_SH[gY]) {
    return { du: false, trung: false, dat: false, de };
  }
  if (gX === gY) {
    return { du: true, trung: true, dat: false, de };
  }
  const dat = gX === de.X && gY === de.Y;
  return {
    du: true,
    trung: false,
    dat,
    de,
    mauBac1: de.X === 'bac1' ? 'Mẫu X' : 'Mẫu Y',
    mauBac3: de.X === 'bac3' ? 'Mẫu X' : 'Mẫu Y',
  };
}
