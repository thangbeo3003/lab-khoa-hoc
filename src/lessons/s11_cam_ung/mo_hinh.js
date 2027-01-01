// MÔ HÌNH bài BIO11-05 · Cảm ứng ở động vật. Thuần số, chạy được bằng node; 2D, 3D, bảng số và lời đáp đều đọc từ đây.
// Nguồn "sach" = Sinh học 11 Kết nối tri thức, Bài 17, tr. 100–114 (Lead đọc trên trang NXB 31/12/2026). "stemlabs" = số giả định của STEMLabs BIO11-05. "bai_tu_dat" = bài đặt để minh hoạ.

// ---------- 1. Số hiện ra trên màn ----------
export const SO = {
  nghi: { chu: '−70 mV', gt: -70, viec: 'điện thế nghỉ, khoảng', nguon: 'sach' }, dinh: { chu: '+30 mV', gt: 30, viec: 'đỉnh của điện thế hoạt động, khoảng', nguon: 'sach' }, dai: { chu: '1–2 phần nghìn giây', gt: 1.5, viec: 'một điện thế hoạt động kéo dài khoảng', nguon: 'sach' },
  co_bao: { chu: '120 m/s', gt: 120, viec: 'sợi vận động có bao myelin, khoảng', nguon: 'sach' }, khong_bao: { chu: '3–5 m/s', gt: 4, viec: 'sợi giao cảm không có bao myelin, khoảng', nguon: 'sach' },
  lap: { chu: '20–30 lần', gt: 25, viec: 'số lần lặp chuông với thức ăn ở chó, khoảng', nguon: 'sach' },
  duong: { chu: '0,5 m', gt: 0.5, viec: 'mỗi đoạn dây thần kinh', nguon: 'stemlabs' }, v_cam: { chu: '70 m/s', gt: 70, viec: 'tốc độ ở dây cảm giác', nguon: 'stemlabs' }, v_van: { chu: '60 m/s', gt: 60, viec: 'tốc độ ở dây vận động', nguon: 'stemlabs' }, qua_khe: { chu: '0,5 phần nghìn giây', gt: 0.5, viec: 'thời gian qua một synapse', nguon: 'stemlabs' }, tong: { chu: '16 phần nghìn giây', gt: 16, viec: 'cả cung phản xạ đầu gối', nguon: 'stemlabs' },
};
export const thoiGianPhanXa = () => (SO.duong.gt / SO.v_cam.gt + SO.duong.gt / SO.v_van.gt) * 1000 + SO.qua_khe.gt;

// ---------- 2. Hạt: tên, màu, hình dạng (phân biệt được cả khi không thấy màu) ----------
export const HAT = {
  xung: { ten: 'Xung thần kinh', hinh: 'sao', mau: [204, 255, 48], to: 1.15 }, hong: { ten: 'Chỗ bị hỏng, bị chặn', hinh: 'vuong', mau: [255, 64, 56], to: 1.5 },
  na: { ten: 'Na⁺', hinh: 'tam_giac', mau: [255, 168, 74], to: 1.0 }, kali: { ten: 'K⁺', hinh: 'luc_giac', mau: [176, 146, 255], to: 1.0 }, ca: { ten: 'Ca²⁺', hinh: 'thoi', mau: [120, 240, 170], to: 1.05 },
  ach: { ten: 'Acetylcholine', hinh: 'tron', mau: [255, 120, 160], to: 0.95 }, cho: { ten: 'Choline quay về', hinh: 'dia', mau: [206, 214, 230], to: 0.9 },
  sang: { ten: 'Ánh sáng', hinh: 'tron', mau: [255, 250, 206], to: 0.85 }, am: { ten: 'Âm thanh, rung động', hinh: 'dia', mau: [130, 220, 255], to: 1.0 }, nb: { ten: 'Nước bọt', hinh: 'thoi', mau: [130, 210, 255], to: 1.1 },
};
export const css = (c) => `rgb(${c.map(Math.round).join(',')})`;

// ---------- 3. Cung phản xạ: hỏng khâu nào thì xung dừng ở đâu, tay có rụt, não có biết đau ----------
export const KHAU = {
  khong: { ten: 'Không hỏng', rut: true, dau: true }, te: { ten: 'Bôi thuốc tê ở ngón tay', rut: false, dau: false }, tg: { ten: 'Hỏng neuron trung gian', rut: false, dau: true },
  van: { ten: 'Đứt dây vận động', rut: false, dau: true }, co: { ten: 'Cơ không co được', rut: false, dau: true },
};
// ---------- 4. Đồ thị điện thế màng (hình dạng theo đồ thị của sách; trục ngang không chia số) ----------
export const DIEN = { nghi: { ten: 'Điện thế nghỉ', tu: 0, den: 0.24 }, khu: { ten: 'Khử cực, đảo cực', tu: 0.24, den: 0.46 }, tai: { ten: 'Tái phân cực', tu: 0.46, den: 0.80 } };
export const dienThe = (x) => { const e = (a) => Math.min(1, Math.max(0, a)), s = (t) => t * t * (3 - 2 * t); return x < 0.24 ? -70 : x < 0.46 ? -70 + 100 * s(e((x - 0.24) / 0.22)) : x < 0.68 ? 30 - 108 * s(e((x - 0.46) / 0.22)) : -78 + 8 * s(e((x - 0.68) / 0.14)); };
// ---------- 5. Phản xạ có điều kiện ----------
export const HOC = { truoc: { ten: 'Chưa học', chuong: true, an: false, noi: false, bot: false }, cung: { ten: 'Đang học', chuong: true, an: true, noi: true, bot: true }, sau: { ten: 'Đã học', chuong: true, an: false, noi: true, bot: true } };
