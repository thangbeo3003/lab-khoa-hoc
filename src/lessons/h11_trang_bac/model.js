/* Mô hình hoá học thuần của bài CHEM11-43 · Phản ứng tráng bạc của aldehyde (thuốc thử Tollens).
   Không phụ thuộc DOM hay Three.js, chạy trực tiếp bằng Node để kiểm thử.
   Các chất [Ag(NH₃)₂]OH, CH₃CHO, HCHO, CH₃COCH₃, CH₃COONH₄, (NH₄)₂CO₃ không có trong kho chung chem/data.js
   nên bài tự tính toàn bộ tại đây (luật S8). */

import { molarMass, equation } from '../../chem/formula.js';

/* Thể tích một giọt chuẩn (mL), khớp DROP_ML của free/tubechem.js */
export const DROP_ML = 0.05;

/* Lượng hoá chất và thông số dụng cụ trên hai bàn (nguồn ghi ở facts.md) */
export const LUONG = {
  tolThuMl: 2.0,
  tolThuM: 0.05,
  mauThuGiot: 5,
  mauThuM: 0.05,
  mauThuMl: 5 * DROP_ML,
  tongThuMl: 2.0 + 5 * DROP_ML,
  mauAnMl: 1.0,
  mauAnM: 0.02,
  tolAnGiot: 10,
  tolAnM: 0.10,
  tolAnMl: 10 * DROP_ML,
  tongAnMl: 1.0 + 10 * DROP_ML,
  caoCoc: 1.0,
  mucNuocCoc: 0.55,
  cocThaiMl: 150,
};

/* Các mức nhiệt của cốc nước pha sẵn (°C) */
export const NHIET_MAC_DINH = 25;
export const NHIET_BAT_BUOC_NONG = 60;
export const NHIET_AN_NONG = 65;
export const MUC_NHIET_THU = [25, 60, 70];
export const MUC_NHIET_BAT_BUOC = [25, 60];
export const MUC_NHIET_AN = [25, 65];

/* Cửa sổ đồng hồ (giây mô hình) và hệ số tua thời gian (180 / 36 = 5,0 s thật) */
export const WINDOW = 180;
export const SPEED = 36;

/* Mức cặn bạc mô hình ứng với lượng Ag↓ sinh ra (lưu trong mô hình theo mục 7 và C2; khi vẽ chỉ gọi v.tint, không gọi v.ppt) */
export const PPT_MOC = {
  nguongNhe: 25.001,
  nguongVua: 40.001,
  nhe: 0.22,
  vua: 0.30,
  day: 0.36,
};

/* Thông số hiển thị dung dịch, gương bạc, cận cảnh, đồng hồ và lời nhắc (bai_tu_dat) */
export const HIEN_THI = {
  opacityBac: 0.92,
  roughBac: 0.08,
  nguongDangPhu: 0.04,
  hoiCocNong: 0.14,
  giuCanCanh: 1.6,
  nhipDongHoMs: 180,
  nhipOdocGiay: 0.12,
  toiDaDongBang: 8,
  toastGiay: 5.5,
  toastSayGiay: 6.0,
  toastMarkGiay: 6.5,
  nguongXoayCam: 0.08,
  henAnhNhoVaoMs: 400,
  henAnhNho1Ms: 1500,
  henAnhNho2Ms: 4500,
};

/* Bảng mã màu dùng chung cho 2D và 3D */
export const MAU = {
  khongMau: '#dcecf5',
  bac: '#c9cdd2',
  canBac: '#d8dde2',
  banThu: '#087b91',
  banAn: '#475569',
};

/* Danh sách chất khảo sát và công thức hiển thị trên giao diện */
export const DS_ALDEHYDE_THU = ['CH3CHO', 'HCHO'];
export const DS_SAT_HACH = ['CH3CHO', 'CH3COCH3'];
export const CONG_THUC = {
  CH3CHO: 'CH₃CHO',
  HCHO: 'HCHO',
  CH3COCH3: 'CH₃COCH₃',
  TOLLENS: '[Ag(NH₃)₂]OH',
};

/* Tỉ lệ mol Ag↓ tối đa trên 1 mol hợp chất carbonyl khi thuốc thử Tollens dư */
export const HE_SO_AG = {
  CH3CHO: 2,
  HCHO: 4,
  CH3COCH3: 0,
};

/* Thời điểm phủ xong toàn bộ lớp bạc (giây mô hình) theo chất và nhiệt độ cốc nước */
export const BANG_T_XONG = {
  CH3CHO: { 25: null, 60: 120, 65: 100, 70: 75 },
  HCHO: { 25: null, 60: 90, 70: 60 },
  CH3COCH3: { 25: null, 60: null, 65: null, 70: null },
};

/* Hai phương trình tráng bạc cân bằng bằng chem/formula.js */
export const PT_CH3CHO = equation(
  ['CH3CHO', '[Ag(NH3)2]OH'],
  ['CH3COONH4', 'Ag', 'NH3', 'H2O'],
  { Ag: '↓' },
);
export const PT_HCHO = equation(
  ['HCHO', '[Ag(NH3)2]OH'],
  ['(NH4)2CO3', 'Ag', 'NH3', 'H2O'],
  { Ag: '↓' },
);
export const EQ_CH3CHO = `${PT_CH3CHO.text} (đun nóng)`;
export const EQ_HCHO = `${PT_HCHO.text} (đun nóng)`;

/* Khối lượng mol (g/mol) tính từ bảng MASS trong chem/formula.js */
export const M_AG = molarMass('Ag');
export const KHOI_LUONG_MOL = {
  Ag: M_AG,
  HCHO: molarMass('HCHO'),
  CH3CHO: molarMass('CH3CHO'),
  CH3COCH3: molarMass('CH3COCH3'),
  '[Ag(NH3)2]OH': molarMass('[Ag(NH3)2]OH'),
};

/* Lượng mol ban đầu (µmol) và tổng thể tích (mL) của mỗi ống trên bàn thu */
export function luongBanThu() {
  const tolMmol = LUONG.tolThuMl * LUONG.tolThuM;
  const mauMmol = LUONG.mauThuMl * LUONG.mauThuM;
  return {
    tolMmol,
    tolUmol: tolMmol * 1000,
    mauMmol,
    mauUmol: mauMmol * 1000,
    tongMl: LUONG.tongThuMl,
  };
}

/* Lượng mol ban đầu (µmol) và tổng thể tích (mL) của mỗi ống trên bàn an (Sát hạch) */
export function luongBanAn() {
  const mauMmol = LUONG.mauAnMl * LUONG.mauAnM;
  const tolMmol = LUONG.tolAnMl * LUONG.tolAnM;
  return {
    mauMmol,
    mauUmol: mauMmol * 1000,
    tolMmol,
    tolUmol: tolMmol * 1000,
    tongMl: LUONG.tongAnMl,
  };
}

/* Thời điểm phủ xong lớp bạc (giây mô hình); không phản ứng trả null */
export function tHoanTat(chat, nhiet) {
  return BANG_T_XONG[chat]?.[nhiet] ?? null;
}

/* Trạng thái hoá học của một ống nghiệm tại thời điểm t giây ngâm ở nhiệt độ nhiet */
export function trangThaiOng({ chat, mauUmol, tolUmol, nhiet, t }) {
  const kAg = HE_SO_AG[chat] ?? 0;
  const tx = tHoanTat(chat, nhiet);
  const p = kAg === 0 || tx === null ? 0 : Math.min(1, Math.max(0, t / tx));
  const mauMax = kAg > 0 ? Math.min(mauUmol, tolUmol / kAg) : 0;
  const mauPhanUng = mauMax * p;
  const mauConUmol = mauUmol - mauPhanUng;
  const agUmol = mauPhanUng * kAg;
  const tolConUmol = tolUmol - agUmol;
  const agMg = (agUmol / 1000) * M_AG;
  const daPhuBac = kAg > 0 && tx !== null && p >= 1;
  const agToiDa = mauMax * kAg;
  const pptMax = agUmol <= 0 && p === 0
    ? 0
    : agToiDa <= PPT_MOC.nguongNhe
      ? PPT_MOC.nhe
      : agToiDa <= PPT_MOC.nguongVua
        ? PPT_MOC.vua
        : PPT_MOC.day;
  const pptMuc = pptMax * p;
  const nhanBac = chat === 'HCHO' ? 'phủ bạc dày' : 'phủ bạc sáng';
  const hienTuongThu = kAg === 0
    ? 'không có bạc'
    : tx === null
      ? 'chưa có bạc'
      : daPhuBac
        ? nhanBac
        : p > HIEN_THI.nguongDangPhu
          ? 'đang phủ bạc'
          : 'đang ngâm';
  const hienTuongAn = daPhuBac
    ? 'phủ bạc sáng'
    : p > HIEN_THI.nguongDangPhu
      ? 'đang phủ bạc'
      : 'không có bạc';
  return {
    chat,
    nhiet,
    t,
    kAg,
    tHoanTat: tx,
    p,
    doSangGuong: p,
    mauUmol,
    tolUmol,
    mauPhanUng,
    mauConUmol,
    tolConUmol,
    agUmol,
    agMg,
    daPhuBac,
    pptMax,
    pptMuc,
    nhanBac,
    hienTuongThu,
    hienTuongAn,
  };
}

/* Hàm tiện ích cho bàn thu (bước 2) */
export function trangThaiThu(chat, nhiet, t) {
  const { mauUmol, tolUmol } = luongBanThu();
  return trangThaiOng({ chat, mauUmol, tolUmol, nhiet, t });
}

/* Hàm tiện ích cho bàn an (bước 3 · Sát hạch) */
export function trangThaiSatHach(chat, nhiet, t) {
  const { mauUmol, tolUmol } = luongBanAn();
  return trangThaiOng({ chat, mauUmol, tolUmol, nhiet, t });
}

/* Khuôn chip cho hai ống trên bàn thu */
export function chipOngThu(vai, chat, nhiet, pha, kq = null) {
  const tenVai = vai === 'ref' ? 'Đối chứng' : 'Thí nghiệm';
  if (pha === 'ban_dau') return `${tenVai} · [Ag(NH₃)₂]OH 2,0 mL`;
  const ct = CONG_THUC[chat];
  if (pha === 'chuan_bi') return `${tenVai} · ${ct} · chưa ngâm`;
  if (pha === 'dang_chay' && kq) {
    const ht = kq.daPhuBac
      ? kq.nhanBac
      : kq.p > HIEN_THI.nguongDangPhu
        ? 'đang phủ bạc'
        : 'đang ngâm';
    return `${tenVai} · ${ct} · ${nhiet} °C · ${ht}`;
  }
  const htCuoi = kq ? kq.hienTuongThu : 'không có bạc';
  return `${tenVai} · ${ct} · ${nhiet} °C · ${htCuoi}`;
}

/* Khuôn chip cho hai ống mất nhãn X, Y trên bàn an (không lộ công thức trước khi đạt) */
export function chipOngAn(ky, chatThat, daDat, nhiet, pha, kq = null) {
  const dau = daDat ? `Mẫu ${ky} (${CONG_THUC[chatThat]})` : `Mẫu ${ky}`;
  if (pha === 'ban_dau') return `Mẫu ${ky} · 1,0 mL`;
  if (pha === 'chuan_bi') return `${dau} · đã thêm thuốc thử`;
  if (pha === 'dang_chay' && kq) {
    const ht = kq.daPhuBac
      ? 'phủ bạc sáng'
      : kq.p > HIEN_THI.nguongDangPhu
        ? 'đang phủ bạc'
        : 'đang ngâm';
    return `${dau} · ${nhiet} °C · ${ht}`;
  }
  const htCuoi = kq && kq.daPhuBac ? 'phủ bạc sáng' : 'không có bạc';
  return `${dau} · ${nhiet} °C · ${htCuoi}`;
}

/* Sinh seed ban đầu theo phiên mở bài (không cố định bằng một hằng số) */
export function seedPhien(now = Date.now()) {
  return ((Math.trunc(now) >>> 0) % 900000) + 101;
}

/* Xáo vị trí hai mẫu X, Y bằng phép băm 32-bit tất định, không xen kẽ chẵn lẻ đều */
export function xao(seed) {
  let h = ((Number(seed) || 0) + 0x9e3779b9) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  const bit = ((h ^ (h >>> 16)) >>> 0) & 1;
  return bit === 1
    ? { X: 'CH3CHO', Y: 'CH3COCH3' }
    : { X: 'CH3COCH3', Y: 'CH3CHO' };
}

/* Chấm cả cặp nhãn gán cho X và Y, đồng thời kiểm tra nhãn trùng (CH1, CH4, S26) */
export function kiemNhan(gan, seed) {
  const x = gan && gan.X;
  const y = gan && gan.Y;
  const trung = Boolean(x && y && x === y);
  const d = xao(seed);
  const dung = (x === d.X ? 1 : 0) + (y === d.Y ? 1 : 0);
  return {
    dung,
    dat: !trung && Boolean(x && y) && x === d.X && y === d.Y,
    trung,
  };
}
