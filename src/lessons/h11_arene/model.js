/* Mô hình hoá học thuần của bài CHEM11-35 · Oxi hoá C₆H₅CH₃ và C₆H₆ bằng dung dịch KMnO₄.
   Không phụ thuộc DOM hay Three.js, chạy trực tiếp bằng Node để kiểm thử.
   C₆H₆ và C₆H₅CH₃ không có trong kho chung chem/data.js nên bài tự tính toàn bộ tại đây (S8). */

import { molarMass, equation } from '../../chem/formula.js';

/* Thể tích một giọt chuẩn (mL), khớp DROP_ML của free/tubechem.js */
export const DROP_ML = 0.05;

/* Lượng hoá chất và thông số dụng cụ trên hai bàn */
export const LUONG = {
  mauMl: 1.0,
  kmno4M: 0.01,
  kmno4Giot: 10,
  kmno4Ml: 10 * DROP_ML,
  tongMl: 1.0 + 10 * DROP_ML,
  phanLopTren: 1.0 / (1.0 + 10 * DROP_ML),
  cocThaiMl: 150,
  caoCoc: 1.0,
  mucNuocCoc: 0.55,
};

/* Khối lượng riêng ở 20 °C (g/mL) và nhiệt độ sôi ở 1 atm (°C) */
export const KHOI_LUONG_RIENG = { C6H6: 0.88, C6H5CH3: 0.87 };
export const NHIET_SOI = { C6H6: 80.1, C6H5CH3: 110.6 };

/* Các mức nhiệt của cốc nước pha sẵn (°C) */
export const NHIET_MAC_DINH = 25;
export const NHIET_NONG = 70;
export const MUC_NHIET_THU = [25, 60, 70];
export const MUC_NHIET_BAT_BUOC = [25, 70];
export const MUC_NHIET_AN = [25, 70];

/* Cửa sổ theo dõi, tốc độ phát, thời lượng lắc và mức vẽ lớp cặn mỏng MnO₂ */
export const WINDOW = 240;
export const SPEED = 40;
export const SHAKE_DUR = 1.5;
export const PPT_MAX = 0.18;

/* Thông số hiển thị hai lớp, cận cảnh, đồng hồ và giao diện (bai_tu_dat) */
export const HIEN_THI = {
  alphaLopTren: 0.36,
  alphaKmno4: 0.82,
  giamAlphaKmno4: 0.44,
  hoiCocNong: 0.14,
  giuCanCanh: 1.6,
  nhipDongHoMs: 180,
  nguongNhatBang: 0.02,
  nguongNhatChip: 0.05,
  toiDaDongBang: 6,
  toastGiay: 5.5,
  toastSayGiay: 6.5,
  toastMarkGiay: 6.0,
  nhipOdocGiay: 0.12,
};

/* Bảng thời gian mất hết màu tím (giây mô hình) của C₆H₅CH₃ ứng với 10 giọt KMnO₄ */
export const BANG_T_MAT_MAU = { 25: null, 60: 180, 70: 90 };

/* Bảng mã màu dùng chung cho 2D và 3D */
export const MAU = {
  khongMau: '#dcecf5',
  kmno4: '#8d3a9c',
  mno2: '#3b2f2a',
  banThu: '#087b91',
  banAn: '#475569',
};

/* Danh sách hai arene và công thức hiển thị trên giao diện */
export const DS_CHAT = ['C6H6', 'C6H5CH3'];
export const CONG_THUC = { C6H6: 'C₆H₆', C6H5CH3: 'C₆H₅CH₃' };

/* Phương trình cân bằng từ chem/formula.js */
export const PHUONG_TRINH = equation(
  ['C6H5CH3', 'KMnO4'],
  ['C6H5COOK', 'MnO2', 'KOH', 'H2O'],
  { MnO2: '↓' },
);
export const EQ_DAY_DU = `${PHUONG_TRINH.text} (đun nóng)`;

/* Khối lượng mol (g/mol) tính từ bảng nguyên tử khối MASS trong chem/formula.js */
export const KHOI_LUONG_MOL = {
  C6H6: molarMass('C6H6'),
  C6H5CH3: molarMass('C6H5CH3'),
  KMnO4: molarMass('KMnO4'),
  C6H5COOK: molarMass('C6H5COOK'),
  MnO2: molarMass('MnO2'),
};

/* Số mol mẫu hữu cơ ban đầu trong ống (đối chiếu chất dư theo S24) */
export function molMauBanDau(chat, ml = LUONG.mauMl) {
  const d = KHOI_LUONG_RIENG[chat];
  const M = KHOI_LUONG_MOL[chat];
  if (!d || !M) return { mg: 0, mmol: 0 };
  const mg = ml * d * 1000;
  return { mg, mmol: mg / M };
}

/* Số mol và thể tích dung dịch KMnO₄ thêm vào mỗi ống */
export function luongKMnO4BanDau(giot = LUONG.kmno4Giot) {
  const mL = giot * DROP_ML;
  const n0Mmol = mL * LUONG.kmno4M;
  return { mL, n0Mmol, n0Umol: n0Mmol * 1000 };
}

/* Thời gian mất hết màu tím ở lớp dưới (giây mô hình); không phản ứng trả null */
export function tMatMau(chat, nhiet, giot = LUONG.kmno4Giot) {
  if (chat !== 'C6H5CH3') return null;
  const goc = BANG_T_MAT_MAU[nhiet] ?? null;
  return goc === null ? null : goc * (giot / LUONG.kmno4Giot);
}

/* Trạng thái hoá học của một ống tại thời điểm t giây trong cốc nước ở nhiệt độ nhiet */
export function trangThaiOng(chat, nhiet, t, giot = LUONG.kmno4Giot) {
  const { mL: kmno4Ml, n0Mmol, n0Umol } = luongKMnO4BanDau(giot);
  const tm = tMatMau(chat, nhiet, giot);
  const p = tm === null ? 0 : Math.min(1, Math.max(0, t / tm));
  const kmno4PhanUngMmol = n0Mmol * p;
  const kmno4ConMmol = n0Mmol * (1 - p);
  const kmno4ConUmol = n0Umol * (1 - p);
  const daMatMau = p >= 1;
  const toluenePhanUngMmol = kmno4PhanUngMmol / 2;
  const toluenePhanUngUmol = (n0Umol * p) / 2;
  const benzoateMol = toluenePhanUngMmol;
  const benzoateMg = benzoateMol * KHOI_LUONG_MOL.C6H5COOK;
  const mno2Mol = kmno4PhanUngMmol;
  const mno2Umol = n0Umol * p;
  const mno2Mg = mno2Mol * KHOI_LUONG_MOL.MnO2;
  const pptMuc = PPT_MAX * p;
  const hienTuong = daMatMau
    ? 'mất màu tím, MnO₂↓'
    : p > HIEN_THI.nguongNhatBang
      ? 'đang nhạt tím, vẩn MnO₂'
      : 'giữ màu tím';
  return {
    chat,
    nhiet,
    t,
    kmno4Ml,
    n0Mmol,
    n0Umol,
    tMatMau: tm,
    p,
    kmno4PhanUngMmol,
    kmno4ConMmol,
    kmno4ConUmol,
    daMatMau,
    toluenePhanUngMmol,
    toluenePhanUngUmol,
    benzoateMol,
    benzoateMg,
    mno2Mol,
    mno2Umol,
    mno2Mg,
    pptMuc,
    hienTuong,
  };
}

/* Một khuôn chip thống nhất cho mọi ống: <chất hoặc mẫu> · <nhiệt độ> · <hiện tượng> */
export function chipOng(ten, nhiet, pha, kq = null) {
  if (pha === 'ban_dau') return `${ten} · 1,0 mL`;
  if (pha === 'chuan_bi') return `${ten} · ${nhiet} °C · hai lớp, dưới tím`;
  if (pha === 'dang_chay' && kq) {
    return `${ten} · ${nhiet} °C · ${kq.daMatMau ? 'mất màu tím, MnO₂↓' : kq.p > HIEN_THI.nguongNhatChip ? 'đang nhạt tím' : 'hai lớp, dưới tím'}`;
  }
  return `${ten} · ${nhiet} °C · ${kq && kq.daMatMau ? 'mất màu tím, MnO₂↓' : 'giữ màu tím'}`;
}

/* Sinh seed ban đầu theo phiên mở bài (không cố định 1) */
export function seedPhien(now = Date.now()) {
  return ((Math.trunc(now) >>> 0) % 900000) + 101;
}

/* Xáo vị trí hai mẫu X, Y bằng phép băm 32-bit tất định, không xen kẽ chẵn lẻ đều */
export function xao(seed) {
  let h = ((Number(seed) || 0) + 0x9e3779b9) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  const bit = ((h ^ (h >>> 16)) >>> 0) & 1;
  return bit === 1 ? { X: 'C6H5CH3', Y: 'C6H6' } : { X: 'C6H6', Y: 'C6H5CH3' };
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
