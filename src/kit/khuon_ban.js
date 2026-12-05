// KHUÔN BÀN THÍ NGHIỆM (04/12/2026, rút từ đợt 01): các món chuẩn mà bài dạng bàn nào cũng khai giống nhau.
// Bài mới (từ đợt 02) import từ đây, không gõ lại: `import { KE, SINK, WASH, WASTE, rinse, hole, giaOng } from '../../kit/khuon_ban.js';`
// Vì sao có tệp này: đợt 01 mỗi bài gõ lại các dòng dưới, và lệch đúng ở chỗ gõ lại (chậu bị bỏ `w: 3.2` cho đạt B6, lỗ ống cao 0,1 thay vì 0,025,
// giá ống khai `photo: true` theo bài cũ). Số đo ở đây là chuẩn chung (LOGIC_FINAL_BAN_THI_NGHIEM 4.9, 5.17, 6.1): đổi thì đổi ở đây cho mọi bài.
// Bộ soát `tools/soat_giao_an.mjs` (G2, G3, G4) so từng bài với đúng các giá trị này.

/* Kệ hoá chất ở mép sau bàn. CHỈ đặt vào bàn có ít nhất một chai/lọ `lop: 'sau'` đứng trên kệ; bàn không có chai thì không có kệ (soát G1) */
export const KE = { id: 'ke', kind: 'ke', at: [-1.6, -1.6], lop: 'sau' };

/* Cụm rửa cố định của bàn (tram 'rua'). Chậu 40 cm (`w: 3.2`): không bỏ, không đổi (chủ 03/12 "đừng có kiểu bóp nhỏ các lọ vật liệu-dụng cụ"); bai_tu_dat */
export const SINK = { id: 'sink', kind: 'sink', at: [3.35, 1.5], opts: { w: 3.2 }, tag: 'Vòi nước: rửa dụng cụ', lop: 'sau', tram: 'rua' };
export const WASH = { id: 'wash', kind: 'wash', at: [2.55, 0.25], tag: 'Nước cất: tráng dụng cụ', lop: 'truoc', tram: 'rua' };
export const WASTE = { id: 'waste', kind: 'beaker', at: [2.3, 0.25], opts: { h: 0.85, fill: 0, sort: 0, khoi: true }, tag: 'Cốc thải', role: 'dung dịch đã dùng đổ vào đây, không đổ xuống bồn rửa', lop: 'truoc', tram: 'rua' };

/* Làm lại: đổ vào cốc thải, rửa ở vòi, tráng nước cất. wasteMl = sức chứa cốc thải của bài (ghi nguồn ở facts.md) */
export const rinse = (wasteMl) => ({ sink: 'sink', wash: 'wash', waste: 'waste', wasteMl, label: 'Làm lại: đổ vào cốc thải, rửa ở vòi, tráng nước cất' });

/* Giá ống 5 lỗ, khối thật ở 3D (không `opts.photo`: giá dán ảnh là kiểu cũ của bài Halogen) */
export const BUOC_LO = 0.32, DAY_LO = 0.025, SAU_LO = 0.22;
export const giaOng = (tram = 'ong', x = 0, id = 'rack') => ({ id, kind: 'rack', at: [x, 0], lop: 'giua', tram });
/* Chỗ của ống ở lỗ thứ i (0..4, trái → phải) của giá đặt tại x = rackX. Ống khai cùng `tram` với giá thì bộ máy tự cắm vào lỗ ở cả 2D và 3D */
export const hole = (rackX, i) => [rackX + (i - 2) * BUOC_LO, DAY_LO, SAU_LO];
