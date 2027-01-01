// MÔ HÌNH bài BIO11-50 · Mối quan hệ giữa các quá trình sinh lí. Thuần số, chạy được bằng node; 2D, 3D, bảng số và lời đáp đều đọc từ đây.
// Nguồn "sach" = Sinh học 11 Kết nối tri thức, Bài 28, tr. 183–184 (Lead đọc trên trang NXB 31/12/2026). "khoa_hoc" = khoảng thường gặp ở người lớn khoẻ mạnh. "stemlabs" = số giả định của STEMLabs BIO11-50. "bai_tu_dat" = bài đặt để minh hoạ.

// ---------- 1. Số hiện ra trên màn ----------
export const SO = {
  tim_nghi: { chu: '70', gt: 70, viec: 'nhịp tim mỗi phút lúc nghỉ, khoảng', nguon: 'khoa_hoc' }, tim_chay: { chu: '150', gt: 150, viec: 'nhịp tim mỗi phút khi chạy, khoảng', nguon: 'khoa_hoc' },
  tho_nghi: { chu: '16', gt: 16, viec: 'nhịp thở mỗi phút lúc nghỉ, khoảng', nguon: 'khoa_hoc' }, tho_chay: { chu: '40', gt: 40, viec: 'nhịp thở mỗi phút khi chạy, khoảng', nguon: 'khoa_hoc' },
  nang: { chu: '60 kg', gt: 60, viec: 'người chạy', nguon: 'stemlabs' }, nhiet: { chu: '30 °C', gt: 30, viec: 'trời nóng', nguon: 'stemlabs' },
  mo_hoi: { chu: '1,2 L', gt: 1.2, viec: 'mồ hôi mất mỗi giờ', nguon: 'stemlabs' }, uong: { chu: '0,8 L', gt: 0.8, viec: 'nước uống bù mỗi giờ', nguon: 'stemlabs' }, thieu: { chu: '0,4 L', gt: 0.4, viec: 'nước còn thiếu sau mỗi giờ', nguon: 'stemlabs' },
};
export const MUC = { nghi: { ten: 'Ngồi nghỉ', tim: SO.tim_nghi, tho: SO.tho_nghi }, chay: { ten: 'Đang chạy', tim: SO.tim_chay, tho: SO.tho_chay } };

// ---------- 2. Hạt: tên, màu, hình dạng (phân biệt được cả khi không thấy màu) ----------
export const HAT = {
  o2: { ten: 'O₂', hinh: 'tron', mau: [120, 232, 255], to: 0.95 }, co2: { ten: 'CO₂', hinh: 'vuong', mau: [214, 214, 222], to: 0.95 },
  hc: { ten: 'Máu giàu O₂', hinh: 'dia', mau: [240, 56, 50], to: 1.0 }, hcx: { ten: 'Máu nghèo O₂', hinh: 'dia', mau: [92, 116, 232], to: 1.0 },
  glu: { ten: 'Glucose', hinh: 'luc_giac', mau: [255, 206, 74], to: 1.05 }, ure: { ten: 'Urea', hinh: 'tam_giac', mau: [214, 150, 255], to: 1.05 },
  nuoc: { ten: 'Nước, muối khoáng', hinh: 'thoi', mau: [86, 176, 255], to: 1.0 }, hoi: { ten: 'Hơi nước', hinh: 'thoi', mau: [198, 226, 246], to: 0.95 }, duong: { ten: 'Đường', hinh: 'luc_giac', mau: [255, 184, 66], to: 1.05 },
  mh: { ten: 'Mồ hôi', hinh: 'thoi', mau: [130, 210, 255], to: 1.0 }, tieu: { ten: 'Nước tiểu', hinh: 'thoi', mau: [246, 208, 84], to: 1.0 },
};
export const css = (c) => `rgb(${c.map(Math.round).join(',')})`;

// ---------- 3. Mức làm việc trên hình (bai_tu_dat, chỉ để so nhiều ít, không hiện thành số) ----------
export const KHEP = 0.25;  // khí khổng khép: lượng khí qua lại còn chừng này phần
export const MO_HOI = { mat: 0.25, nong: 1 }, NUOC_TIEU = { mat: 1, nong: 0.3 };
export const DAT = { am: 'Đất ẩm', kho: 'Đất khô' }, TROI = { mat: 'Trời mát', nong: 'Trời nóng' };
