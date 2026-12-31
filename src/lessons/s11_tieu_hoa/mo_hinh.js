// MÔ HÌNH bài BIO11-20 · Dinh dưỡng và tiêu hoá ở động vật. Thuần số, chạy được bằng node; 2D, 3D, bảng số và lời đáp đều đọc từ đây.
// Nguồn "sach" = Sinh học 11 Kết nối tri thức, Bài 8, tr. 46–53 (Lead đọc trên trang NXB 31/12/2026). "bai_tu_dat" = bài đặt để minh hoạ.

// ---------- 1. Số hiện ra trên màn ----------
export const SO = {
  dien_tich: { chu: '250–300 m²', viec: 'diện tích bề mặt hấp thụ của ruột non', nguon: 'sach', trang: 49 },
  nl_carb: { chu: '4,1 kcal', tri: 4.1, viec: 'từ mỗi gam carbohydrate hoặc protein', nguon: 'sach', trang: 50 },
  nl_lipid: { chu: '9,3 kcal', tri: 9.3, viec: 'từ mỗi gam lipid', nguon: 'sach', trang: 50 },
  nuoc: { chu: '1,5–2 L', viec: 'nước người trưởng thành mất mỗi ngày', nguon: 'sach', trang: 51 },
};

// ---------- 2. Hạt: tên, màu, hình dạng (phân biệt được cả khi không thấy màu) ----------
export const HAT = {
  vien: { ten: 'Thức ăn', hinh: 'khoi', mau: [214, 158, 92], to: 1.7 },
  vun: { ten: 'Vụn thức ăn', hinh: 'khoi', mau: [255, 222, 150], to: 1.0 },
  ba: { ten: 'Chất thải', hinh: 'khoi', mau: [138, 104, 66], to: 1.35 },
  tb: { ten: 'Tinh bột', hinh: 'vuong', mau: [255, 236, 190], to: 1.45 },
  mal: { ten: 'Maltose', hinh: 'vuong', mau: [255, 214, 120], to: 0.85 },
  glu: { ten: 'Đường đơn', hinh: 'luc_giac', mau: [255, 201, 60], to: 0.85 },
  pr: { ten: 'Protein', hinh: 'dia', mau: [190, 122, 235], to: 1.5 },
  pep: { ten: 'Peptide', hinh: 'dia', mau: [206, 160, 242], to: 0.95 },
  aa: { ten: 'Amino acid', hinh: 'thoi', mau: [214, 172, 255], to: 0.8 },
  mo: { ten: 'Giọt mỡ lớn', hinh: 'tron', mau: [255, 240, 150], to: 2.1 },
  mon: { ten: 'Giọt mỡ nhỏ', hinh: 'tron', mau: [255, 240, 150], to: 0.9 },
  abeo: { ten: 'Acid béo, glycerol', hinh: 'tam_giac', mau: [255, 170, 84], to: 0.9 },
  ez: { ten: 'Enzyme', hinh: 'sao', mau: [122, 235, 226], to: 1.15 },
  mat: { ten: 'Dịch mật', hinh: 'khoi', mau: [140, 206, 84], to: 1.05 },
  hcl: { ten: 'Pepsin, HCl', hinh: 'sao', mau: [122, 235, 226], to: 1.15 },
  hc: { ten: 'Tế bào máu', hinh: 'dia', mau: [214, 48, 49], to: 0.9 },
  lac: { ten: 'Lactose', hinh: 'vuong', mau: [240, 244, 255], to: 1.15 },
  nuoc: { ten: 'Nước', hinh: 'tron', mau: [92, 184, 255], to: 0.6 },
  khi: { ten: 'Khí do vi khuẩn', hinh: 'tron', mau: [190, 214, 232], to: 1.2 },
};
export const css = (c) => `rgb(${c.map(Math.round).join(',')})`;

// ---------- 3. Bữa ăn và nhu cầu (bảng 8.1, sách tr. 50–51) ----------
export const NHOM = ['Carbohydrate', 'Protein', 'Lipid', 'Vitamin', 'Khoáng', 'Nước'];
export const NGUOI = {
  nam: { ten: 'Bạn nam 15–19 tuổi', ngan: 'Nam 15–19', kcal: 2820, protein: 74, nguon: 'sach', trang: 51 },
  nu: { ten: 'Bạn nữ 15–19 tuổi', ngan: 'Nữ 15–19', kcal: 2110, protein: 63, nguon: 'sach', trang: 51 },
  me: { ten: 'Mẹ mang thai 3 tháng cuối', ngan: 'Mẹ mang thai', kcal: 2050 + 450, protein: 60 + 31, nguon: 'sach', trang: 51 }, /* nữ 20–29 tuổi + phần thêm của ba tháng cuối */
};
/* gam mỗi ngày: bai_tu_dat; thieu: nhóm chất không đủ */
export const BUA = {
  com: { ten: 'Nhiều cơm, ít thức ăn', carb: 520, protein: 48, lipid: 18, thieu: ['Protein', 'Vitamin', 'Khoáng'] },
  du: { ten: 'Đủ các món', carb: 380, protein: 92, lipid: 62, thieu: [] },
  chien: { ten: 'Nhiều đồ chiên, nước ngọt', carb: 400, protein: 75, lipid: 140, thieu: ['Vitamin', 'Khoáng'] },
};
export const kcalCua = (b) => Math.round(b.carb * SO.nl_carb.tri + b.protein * SO.nl_carb.tri + b.lipid * SO.nl_lipid.tri);
/* so thực đơn với nhu cầu của một người: chênh quá một phần mười thì gọi là thừa, thiếu */
export function soBua(ma, nguoi) {
  const b = BUA[ma], n = NGUOI[nguoi], kcal = kcalCua(b), tk = kcal / n.kcal, tp = b.protein / n.protein, goi = (t) => (t < 0.9 ? 'thiếu' : t > 1.1 ? 'thừa' : 'vừa đủ');
  return { kcal, protein: b.protein, tk, tp, nl: goi(tk), pr: tp < 0.9 ? 'thiếu' : 'đủ', thieu: tp < 0.9 ? [...new Set(['Protein', ...b.thieu])] : b.thieu.filter((x) => x !== 'Protein') };
}
export const chuSo = (x) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
/* nhiệt lượng 10 g mỗi chất: để hỏi chất nào nhiều năng lượng nhất */
export const nangLuong = (chat, g) => g * (chat === 'lipid' ? SO.nl_lipid.tri : SO.nl_carb.tri);

// ---------- 4. Enzyme cắt gì thành gì (sách tr. 48–49) ----------
export const CAT = [
  { noi: 'mieng', enzyme: 'Amylase (nước bọt)', tu: 'tb', thanh: 'mal' }, { noi: 'da_day', enzyme: 'Pepsin', tu: 'pr', thanh: 'pep' },
  { noi: 'ruot_non', enzyme: 'Amylase, maltase…', tu: 'tb', thanh: 'glu' }, { noi: 'ruot_non', enzyme: 'Lipase', tu: 'mon', thanh: 'abeo' }, { noi: 'ruot_non', enzyme: 'Trypsin, peptidase…', tu: 'pep', thanh: 'aa' },
];
/* lactose: có lactase thì thành đường đơn ở ruột non; thiếu thì xuống ruột già, vi khuẩn lên men sinh khí */
export const sua = (coLactase) => (coLactase ? { ruot_non: 'glu', ruot_gia: null, khi: false } : { ruot_non: 'lac', ruot_gia: 'lac', khi: true });
