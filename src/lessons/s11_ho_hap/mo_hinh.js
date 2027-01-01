// MÔ HÌNH bài BIO11-21 · Hô hấp ở động vật. Thuần số, chạy được bằng node; 2D, 3D, bảng số và lời đáp đều đọc từ đây.
// Nguồn "sach" = Sinh học 11 Kết nối tri thức, Bài 9, tr. 54–60 (Lead đọc trên trang NXB 31/12/2026). "stemlabs" = mô hình mang cá BIO11-21 của STEMLabs, số giả định. "bai_tu_dat" = bài đặt để minh hoạ.

// ---------- 1. Số hiện ra trên màn ----------
export const SO = {
  dien_tich: { chu: '100–120 m²', viec: 'tổng bề mặt trao đổi khí của phổi người', nguon: 'sach', trang: 58 },
  gap_da: { chu: '50 lần', viec: 'lớn hơn diện tích da từng này lần trở lên', nguon: 'sach', trang: 58 },
  cung: { chu: '4 cung mang', viec: 'ở mỗi bên mang của cá xương', nguon: 'sach', trang: 56 },
};

// ---------- 2. Hạt: tên, màu, hình dạng (phân biệt được cả khi không thấy màu) ----------
export const HAT = {
  o2: { ten: 'O₂', hinh: 'tron', mau: [120, 232, 255], to: 0.85 }, co2: { ten: 'CO₂', hinh: 'vuong', mau: [206, 206, 214], to: 0.9 },
  nuoc: { ten: 'Nước giàu O₂', hinh: 'thoi', mau: [70, 150, 255], to: 0.95 }, nuocn: { ten: 'Nước đã mất bớt O₂', hinh: 'thoi', mau: [150, 160, 190], to: 0.95 },
  hc: { ten: 'Máu giàu O₂', hinh: 'dia', mau: [226, 44, 44], to: 1.0 }, hcx: { ten: 'Máu nghèo O₂', hinh: 'dia', mau: [84, 104, 214], to: 1.0 },
  hcm: { ten: 'Máu có ít O₂', hinh: 'dia', mau: [176, 84, 186], to: 1.0 }, hcc: { ten: 'Máu chở CO', hinh: 'dia', mau: [255, 160, 70], to: 1.0 },
  co: { ten: 'CO', hinh: 'tam_giac', mau: [255, 176, 48], to: 1.0 }, tar: { ten: 'Hắc ín, bụi khói', hinh: 'khoi', mau: [74, 58, 46], to: 1.35 },
};
export const css = (c) => `rgb(${c.map(Math.round).join(',')})`;

// ---------- 3. Trao đổi khí ở phiến mang (stemlabs, số giả định) ----------
/* n: mức tiếp xúc của phiến mang (4 ở dòng nước vừa). Phần O₂ của nước mà máu lấy được */
export const N_MANG = 4;
export const layO2 = (chieu, n = N_MANG) => (chieu === 'nguoc' ? n / (1 + n) : (1 - Math.exp(-2 * n)) / 2);
/* O₂ trong nước và trong máu tại điểm x (0 → 1 theo chiều nước), phần trăm so với nước lúc vào */
export function doc(chieu, x, n = N_MANG) {
  if (chieu === 'nguoc') { const w = 1 - layO2('nguoc', n) * x; return { nuoc: w, mau: w - 1 / (1 + n) }; }
  const e = Math.exp(-2 * n * x); return { nuoc: (1 + e) / 2, mau: (1 - e) / 2 };
}
export const pt = (x) => `${Math.round(x * 100)} %`;
export const CHIEU = { nguoc: 'Ngược chiều', cung: 'Cùng chiều' };

// ---------- 4. Năm giai đoạn hô hấp (sách tr. 54, hình 9.1) ----------
export const GIAI_DOAN = ['Thông khí: không khí vào, ra phổi', 'Trao đổi khí ở phổi', 'Máu chở O₂, CO₂', 'Trao đổi khí ở mô', 'Hô hấp tế bào, tạo năng lượng'];

// ---------- 5. Khói thuốc: phần hồng cầu bị CO chiếm chỗ (bai_tu_dat, chỉ để so nhiều ít trên hình, không hiện thành số) ----------
export const PHAN_CO = 0.4;
