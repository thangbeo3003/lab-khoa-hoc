/* Mô hình hoá học thuần tuý cho bài CHEM10-05: Điều chế Cl₂, so sánh tính oxi hoá của các halogen (Hoá 10 · Bài 21).
   Không chạm DOM, không phụ thuộc trình duyệt; mọi con số đối chiếu ở facts.md và kiểm thử ở model.test.mjs. */

export const M_CL2 = 70.906; /* g/mol · khoa_hoc (IUPAC: 2 × 35,453) */
export const M_BR2 = 159.808; /* g/mol · khoa_hoc (IUPAC: 2 × 79,904) */
export const M_I2 = 253.809; /* g/mol · khoa_hoc (IUPAC: 2 × 126,9045) */
export const M_HAL = { Cl2: M_CL2, Br2: M_BR2, I2: M_I2 };

export const THU_TU_OXI_HOA = ['Cl2', 'Br2', 'I2']; /* thứ tự giảm dần tính oxi hoá · stemlabs */
export const ION_CUA_HAL = { Cl2: 'Cl', Br2: 'Br', I2: 'I' };
export const HAL_CUA_ION = { Cl: 'Cl2', Br: 'Br2', I: 'I2' };
export const ION_CUA_MUOI = { NaCl: 'Cl', NaBr: 'Br', KI: 'I', H2O: null };
export const CONG_THUC_HAL = { Cl2: 'Cl₂', Br2: 'Br₂', I2: 'I₂' };
export const SO_MUOI_DAY = { Cl2: '2/2 (Br⁻, I⁻)', Br2: '1/2 (I⁻)', I2: '0/2 (không đẩy được)' };

export const NHIET_DO_PHONG = 25; /* °C · bai_tu_dat */
export const DROP_ML = 0.05; /* mL/giọt · bai_tu_dat (khớp DROP_ML của free/tubechem.js) */
export const C_MUOI = 0.10; /* M đồng nhất cho NaCl, NaBr, KI · bai_tu_dat */
export const V_MUOI_ML = 2.0; /* mL dung dịch mỗi ống ở Tiến hành · bai_tu_dat */
export const V_MAU_XEP_ML = 3.0; /* mL dung dịch mỗi ống đối chiếu ở bước 8 · bai_tu_dat */
export const MUC_V_SAT = [0.5, 1.0, 1.5]; /* mL KI 0,10 M ở bước 9 Sát hạch (khác 2,0 mL) · bai_tu_dat */

export const C_HAL = {
  Cl2: 0.05, /* M · bai_tu_dat (khớp chem/data.js) */
  Br2: 0.05, /* M · bai_tu_dat (khớp chem/data.js) */
  I2: 0.01, /* M trong KI 0,10 M · bai_tu_dat (khớp chem/data.js) */
};
export const C_KI_NEN_I2 = 0.10; /* M KI làm dung môi hoà tan nước I₂ · bai_tu_dat */

export const MUC_GIOT_B4 = [10, 20, 40]; /* giọt bước 4 Cl₂ + NaBr (20 bắt buộc) · bai_tu_dat */
export const MUC_GIOT_B5 = [20, 50]; /* giọt bước 5 Cl₂ + KI (cả hai bắt buộc) · bai_tu_dat */
export const GIOT_TINH_BOT = 10; /* giọt (0,50 mL) hồ tinh bột thử I₂ bước 5 · bai_tu_dat */
export const MUC_GIOT_B6 = [20, 50]; /* giọt bước 6 Br₂ + KI, NaCl (20 bắt buộc) · bai_tu_dat */
export const MUC_GIOT_B7 = [10, 20]; /* giọt bước 7 I₂ + NaBr, NaCl (20 bắt buộc) · bai_tu_dat */
export const MUC_GIOT_SAT = [1, 2, 4]; /* giọt mỗi lần bấm ở bước 9 Sát hạch · bai_tu_dat */
export const SAI_SO_GIOT_SAT = 1; /* cửa sổ đạt [G, G + 1] giọt · bai_tu_dat */

export const CAP_FLASK = 100; /* mL bình cầu nhánh · bai_tu_dat */
export const CAP_FUNNEL = 10; /* mL phễu nhỏ giọt (không hiện trên giao diện) · bai_tu_dat */
export const FILL_FUNNEL = 0.7; /* mực chất lỏng minh hoạ trong phễu · bai_tu_dat */
export const CAP_WASHER = 100; /* mL bình rửa khí · bai_tu_dat */
export const FILL_WASHER = 0.5; /* mực dung dịch NaCl bão hoà trong bình rửa · bai_tu_dat */
export const CAP_JAR = 200; /* mL bình thu khí · bai_tu_dat */
export const CAP_TRAP = 100; /* mL cốc NaOH hấp thụ khí thừa · bai_tu_dat */
export const FILL_TRAP = 0.5; /* mực dung dịch NaOH trong cốc hấp thụ · bai_tu_dat */
export const WASTE_ML = 200; /* mL sức chứa cốc thải mọi bàn · bai_tu_dat */

export const THOI_GIAN_DIEU_CHE = {
  cham: 5.0, /* s thật · bai_tu_dat (≤ 6,0 s theo CD9) */
  nhanh: 2.5, /* s thật · bai_tu_dat (nhanh gấp đôi mức chậm) */
};
export const THOI_GIAN_RO_RI = 3.5; /* s thật mô phỏng rò khí Cl₂ ở bước 3 · bai_tu_dat */
export const THOI_GIAN_HUT_SACH = 2.0; /* s thật quạt hút sạch khí sau khắc phục ở bước 3 · bai_tu_dat */
export const THOI_GIAN_ONG_THU = 1.8; /* s thật hoạt cảnh đổi màu / kết tủa bước 4–7 · bai_tu_dat */
export const THOI_GIAN_SAT_NHO = 1.2; /* s thật hoạt cảnh mỗi lần nhỏ bước 9 · bai_tu_dat */

export const METER_NEN = 0.08; /* mức nền An toàn của đồng hồ khí độc · bai_tu_dat */
export const METER_CANH_BAO = 0.40; /* ngưỡng Cảnh báo · bai_tu_dat */
export const METER_NGUY_HIEM = 0.75; /* ngưỡng Nguy hiểm · bai_tu_dat */
export const METER_DINH = 1.00; /* đỉnh đồng hồ khi rò rỉ khí Cl₂ · bai_tu_dat */

export const MAU = {
  khiCl2: '#b5d334', /* khí Cl₂ vàng lục · khoa_hoc / bai_tu_dat */
  kmno4: '#4a1d5c', /* tinh thể KMnO₄ tím sẫm · bai_tu_dat */
  nuocCl2: '#dfeca8', /* nước Cl₂ vàng lục rất nhạt · bai_tu_dat */
  trong: '#dcecf5', /* dung dịch không màu · bai_tu_dat */
  vangCam: '#f0b36a', /* Br₂ 10 giọt · bai_tu_dat */
  camLoang: '#eca04c', /* nước Br₂ 20 giọt pha loãng (không phản ứng) · bai_tu_dat */
  cam: '#ec8a2b', /* Br₂ rõ (20 giọt Cl₂ + NaBr hoặc 50 giọt Br₂ loãng) · bai_tu_dat */
  camDam: '#de7418', /* Br₂ 40 giọt vừa hết Br⁻ · bai_tu_dat */
  doNau: '#9a3412', /* I₂ tan thành I₃⁻ đỏ nâu · bai_tu_dat */
  nauNhat: '#b36a48', /* nước I₂ pha loãng (không phản ứng) · bai_tu_dat */
  tuaI2: '#2f2a33', /* kết tủa tinh thể I₂ xám đen · bai_tu_dat */
  xanhDen: '#1e2550', /* phức hồ tinh bột – iodine · bai_tu_dat */
};

export const DO_DUC_TRONG = 0.32; /* độ mờ dung dịch trong suốt · bai_tu_dat */
export const DO_DUC_MAU = 0.78; /* độ mờ dung dịch có màu halogen · bai_tu_dat */
export const DO_DUC_XANH_DEN = 0.92; /* độ mờ khi hoá xanh đen hồ tinh bột · bai_tu_dat */
export const MUC_TUA_DAY = 0.65; /* độ dày hình kết tủa I₂ đáy ống · bai_tu_dat */

const EPS = 1e-12;

/* Phân vùng đồng hồ khí độc theo thang 0..1 */
export function vungKhiDoc(k) {
  if (k < METER_CANH_BAO) return 'An toàn';
  if (k < METER_NGUY_HIEM) return 'Cảnh báo';
  return 'Nguy hiểm';
}

/* Số mmol phân tử halogen trong 1 giọt dung dịch nước halogen */
export function mmolMotGiot(hal) {
  return DROP_ML * (C_HAL[hal] || 0);
}

/* Mô hình hoạt cảnh điều chế Cl₂ (bước 2): không trả khối lượng, thể tích hay tỉ lệ pha chế (cột safety CSV) */
export function dieuCheCl2(tocDo = 'cham') {
  const laNhanh = tocDo === 'nhanh';
  return {
    tocDo: laNhanh ? 'nhanh' : 'cham',
    tenTocDo: laNhanh ? 'Nhỏ nhanh' : 'Nhỏ chậm',
    thoiGian: laNhanh ? THOI_GIAN_DIEU_CHE.nhanh : THOI_GIAN_DIEU_CHE.cham,
    mucPhong: METER_NEN,
    vungPhong: vungKhiDoc(METER_NEN),
    ketQua: laNhanh ? 'Đầy nhanh (khí vàng lục)' : 'Đầy chậm (khí vàng lục)',
  };
}

/* Mô hình rò rỉ khí độc khi thiếu quạt tủ hút hoặc thiếu cốc NaOH (bước 3) */
export function roRiKhi(loi = 'quat') {
  const laNaOH = loi === 'naoh';
  return {
    loi: laNaOH ? 'naoh' : 'quat',
    tenLoi: laNaOH ? 'Nhấc cốc NaOH ra' : 'Tắt quạt tủ hút',
    thoiGianRo: THOI_GIAN_RO_RI,
    thoiGianHut: THOI_GIAN_HUT_SACH,
    mucDinh: METER_DINH,
    vungDinh: vungKhiDoc(METER_DINH),
    mucSauSua: METER_NEN,
    vungSauSua: vungKhiDoc(METER_NEN),
  };
}

/* Mốc số giọt nước Cl₂ hoặc nước Br₂ 0,05 M vừa đủ để phản ứng hết ion I⁻ trong vMuoi mL dung dịch KI 0,10 M */
export function giotVuaDuI(vMuoi = V_MUOI_ML, hal = 'Cl2') {
  const nIon = vMuoi * C_MUOI;
  const nHalCan = nIon / 2;
  return Math.round(nHalCan / mmolMotGiot(hal));
}

/* Tính toán mol, nồng độ, pha màu và kết tủa cho phép nhỏ nước halogen (Cl2 | Br2 | I2) vào vMuoi mL muối halide 0,10 M hoặc H2O */
export function phanUngHalogen(hal, muoi, soGiot, vMuoi = V_MUOI_ML, coTinhBot = false) {
  const vThem = soGiot * DROP_ML;
  const vTinhBot = coTinhBot ? GIOT_TINH_BOT * DROP_ML : 0;
  const vTong = +(vMuoi + vThem + vTinhBot).toFixed(4);
  const ion = ION_CUA_MUOI[muoi] ?? null;
  const nIon0 = ion ? vMuoi * C_MUOI : 0;
  const nHalThem = soGiot * mmolMotGiot(hal);
  const idxHal = THU_TU_OXI_HOA.indexOf(hal);
  const idxIon = ion ? THU_TU_OXI_HOA.indexOf(HAL_CUA_ION[ion]) : -1;
  const coPhanUng = ion != null && idxHal >= 0 && idxIon >= 0 && idxHal < idxIon && nHalThem > EPS && nIon0 > EPS;

  let nPhanUng = 0;
  let nIonCon = nIon0;
  let nHalDu = nHalThem;
  let sanPham = null;
  let nSanPham = 0;
  let mgSanPham = 0;
  let coKetTua = false;
  let mgKetTua = 0;
  let nongDoSanPham = 0;
  let nongDoHal = 0;
  let mau = MAU.trong;
  let doDuc = DO_DUC_TRONG;
  let nhanHienTuong = 'không đổi';

  if (coPhanUng) {
    nPhanUng = Math.min(nHalThem, nIon0 / 2);
    nIonCon = Math.max(0, nIon0 - 2 * nPhanUng);
    nHalDu = Math.max(0, nHalThem - nPhanUng);
    sanPham = HAL_CUA_ION[ion];
    nSanPham = nPhanUng;
    mgSanPham = nSanPham * M_HAL[sanPham];
    nongDoSanPham = nSanPham / vTong;
    nongDoHal = nHalDu / vTong;

    if (sanPham === 'Br2') {
      if (soGiot <= 10) {
        mau = MAU.vangCam;
        nhanHienTuong = 'vàng cam nhạt';
      } else if (soGiot >= 40) {
        mau = MAU.camDam;
        nhanHienTuong = 'cam đậm';
      } else {
        mau = MAU.cam;
        nhanHienTuong = 'màu cam';
      }
      doDuc = DO_DUC_MAU;
    } else if (sanPham === 'I2') {
      if (nIonCon <= EPS) {
        coKetTua = true;
        mgKetTua = mgSanPham;
        mau = MAU.doNau;
        doDuc = DO_DUC_MAU;
        nhanHienTuong = 'kết tủa xám đen';
      } else {
        mau = MAU.doNau;
        doDuc = DO_DUC_MAU;
        nhanHienTuong = 'đỏ nâu';
      }
    }
  } else {
    nongDoHal = nHalThem / vTong;
    if (hal === 'Br2') {
      mau = soGiot >= 50 ? MAU.cam : MAU.camLoang;
      doDuc = DO_DUC_MAU;
      nhanHienTuong = muoi === 'H2O' ? 'màu cam' : 'màu cam (không đổi)';
    } else if (hal === 'I2') {
      mau = MAU.nauNhat;
      doDuc = DO_DUC_MAU;
      nhanHienTuong = muoi === 'H2O' ? 'nâu nhạt' : 'nâu nhạt (không đổi)';
    } else {
      mau = MAU.trong;
      doDuc = DO_DUC_TRONG;
      nhanHienTuong = 'không màu';
    }
  }

  /* Ion đối (Na⁺ trong NaBr/NaCl, K⁺ trong KI) không mất đi nên nồng độ luôn tính trên toàn bộ lượng ban đầu / thể tích tổng (S24) */
  const nongDoCation = ion ? nIon0 / vTong : 0;
  const coI2 = sanPham === 'I2' && nSanPham > EPS;

  if (coTinhBot) {
    if (coI2) {
      mau = MAU.xanhDen;
      doDuc = DO_DUC_XANH_DEN;
      nhanHienTuong = 'xanh đen';
    } else {
      nhanHienTuong = 'không màu';
    }
  }

  return {
    hal,
    muoi,
    soGiot,
    vMuoi,
    vTong,
    coPhanUng,
    sanPham,
    nIon0: +nIon0.toFixed(6),
    nHalThem: +nHalThem.toFixed(6),
    nPhanUng: +nPhanUng.toFixed(6),
    nIonCon: +nIonCon.toFixed(6),
    nHalDu: +nHalDu.toFixed(6),
    nSanPham: +nSanPham.toFixed(6),
    mgSanPham: +mgSanPham.toFixed(2),
    coKetTua,
    mgKetTua: +mgKetTua.toFixed(2),
    nongDoSanPham: +nongDoSanPham.toFixed(5),
    nongDoHal: +nongDoHal.toFixed(5),
    nongDoCation: +nongDoCation.toFixed(5),
    coI2,
    coTinhBot,
    mau,
    doDuc,
    nhanHienTuong,
  };
}

/* Đối chứng nhận nước cất H₂O ở bước 4, 5 */
export function ongDoiChungNuoc(muoi, soGiot, vMuoi = V_MUOI_ML, coTinhBot = false) {
  const vTong = +(vMuoi + soGiot * DROP_ML + (coTinhBot ? GIOT_TINH_BOT * DROP_ML : 0)).toFixed(4);
  return {
    muoi,
    soGiot,
    vMuoi,
    vTong,
    coPhanUng: false,
    coKetTua: false,
    coI2: false,
    coTinhBot,
    mau: MAU.trong,
    doDuc: DO_DUC_TRONG,
    nhanHienTuong: 'không màu',
  };
}

/* Chấm bước 8 (bước luyện Xếp tính oxi hoá, CH1–CH3) */
export function kiemXepHang(arr) {
  const sai = [];
  for (let i = 0; i < THU_TU_OXI_HOA.length; i += 1) {
    if (arr[i] !== THU_TU_OXI_HOA[i]) sai.push(i);
  }
  return { dat: sai.length === 0, sai };
}

/* Băm 32-bit tất định chọn thể tích KI ở bước 9 Sát hạch theo seed (CH4, CH6) */
function bam32(seed) {
  const x = (Number(seed) | 0) ^ 0x9e3779b9;
  return Math.imul(x, 0x85ebca6b) >>> 0;
}

export function theTichKISat(seed) {
  const idx = bam32(seed) % MUC_V_SAT.length;
  return MUC_V_SAT[idx];
}

export function seedMoi(seedCu) {
  const vCu = theTichKISat(seedCu);
  let s = (Number(seedCu) | 0) + 1;
  for (let i = 0; i < 64; i += 1) {
    if (theTichKISat(s) !== vCu) return s;
    s += 1;
  }
  return s;
}

export function seedDauPhien() {
  const t = typeof Date !== 'undefined' ? Date.now() : 1;
  return ((t ^ (t >>> 11)) & 0x7fff) || 1;
}

/* Chấm bước 9 Sát hạch: dừng đúng mốc vừa hết I⁻ và tách kết tủa tinh thể I₂ xám đen [G, G + 1] */
export function kiemSatHach(tongGiot, vMuoi) {
  const G = giotVuaDuI(vMuoi, 'Cl2');
  if (tongGiot < G) return 'thieu';
  if (tongGiot <= G + SAI_SO_GIOT_SAT) return 'dat';
  return 'du';
}
