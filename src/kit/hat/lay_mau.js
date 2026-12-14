// BỘ MÁY DẠNG MÔ HÌNH HẠT · chọn điểm ảnh lấy mẫu màu cho H10 (LOGIC_FINAL_MO_HINH_HAT mục 6, sửa 11/12).
// Lấy mẫu ĐÚNG điểm ảnh giữa một hạt KHÔNG BỊ CHE: không trúng que, nhãn, hạt khác, nét đứt, mũi tên, và không trúng điểm bóng của lớp phủ.
// Lỗi cũ: tâm hạt bị que ô mạng vắt qua nên 3D đọc ra màu que xám mà vẫn báo đạt, 2D đọc ra màu lẫn que nên báo lệch sắc độ dù màu đúng.
// Thuần tính toán (không DOM, không three): 2D đưa danh sách hình vẽ SAU hạt đó (thứ tự vẽ), 3D đưa thêm hàm `thay` (tia chạm đúng hạt đó).
import { toMau } from './mau_hat.js';

/* Ứng viên quanh tâm hạt, tính theo phần bán kính (dx sang phải, dy xuống dưới). Tâm trước, rồi vòng 0,22 r, rồi 0,4 r.
   Không quá 0,45 r: xa hơn thì mép tối và khử răng cưa làm lệch màu */
export const UNG_VIEN = (() => {
  const ds = [[0, 0]];
  for (const R of [0.22, 0.4]) for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4 + Math.PI / 8; ds.push([R * Math.cos(a), R * Math.sin(a)]); }
  return ds;
})();
/* Điểm (u, v) trên mặt quả cầu (phần bán kính, v xuống dưới) có dính điểm bóng không: so màu có bóng với màu không bóng của cùng chỗ */
export function dinhBong(u, v) {
  const z = Math.sqrt(Math.max(0, 1 - u * u - v * v)), n = [u, -v, z];
  const a = toMau('#000000', n); /* hạt màu đen: mọi điểm sáng đều là điểm bóng */
  return Math.max(...a) > 30; /* sRGB 30 ≈ 1,2 % ánh sáng tuyến tính: dưới mức này điểm bóng không đổi sắc độ, độ bão hoà (đo ở test) */
}

/* Điểm (x, y) có nằm dưới hình nào không. phu: [{ kieu: 'tron', x, y, r } | { kieu: 'doan', x1, y1, x2, y2, w } | { kieu: 'duong', pts: [[x, y]], w } | { kieu: 'hop', l, t, r, b }].
   tho: lề an toàn (điểm ảnh) cho ô 3 × 3 và khử răng cưa */
const tranDoan = (x, y, x1, y1, x2, y2) => { const dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / L)) : 0; return Math.hypot(x - x1 - t * dx, y - y1 - t * dy); };
export function biChe(x, y, phu = [], tho = 2.5) {
  for (const p of phu) {
    if (p.kieu === 'tron' && Math.hypot(x - p.x, y - p.y) <= p.r + tho) return p;
    if (p.kieu === 'doan' && tranDoan(x, y, p.x1, p.y1, p.x2, p.y2) <= (p.w || 1) / 2 + tho) return p;
    if (p.kieu === 'duong') for (let i = 1; i < p.pts.length; i++) if (tranDoan(x, y, ...p.pts[i - 1], ...p.pts[i]) <= (p.w || 1) / 2 + tho) return p;
    if (p.kieu === 'hop' && x >= p.l - tho && x <= p.r + tho && y >= p.t - tho && y <= p.b + tho) return p;
  }
  return null;
}

/* Chọn điểm lấy mẫu cho một hạt dich = { x, y, r } (điểm ảnh CSS). Trả [x, y] hoặc null (hạt quá nhỏ, ra ngoài khung, hoặc bị che hết).
   W, H: khung; thay(x, y): kiểm thêm (3D: tia đầu tiên chạm đúng hạt này) */
export function chonDiem(dich, phu = [], { W = Infinity, H = Infinity, thay = null, rMin = 3 } = {}) { /* rMin 3 px: nhỏ hơn thì ô 3 × 3 chạm mép khử răng cưa */
  if (!(dich.r >= rMin)) return null;
  for (const [u, v] of UNG_VIEN) {
    if (dinhBong(u, v)) continue;
    const x = dich.x + u * dich.r, y = dich.y + v * dich.r;
    if (x < 2 || y < 2 || x > W - 2 || y > H - 2) continue;
    if (biChe(x, y, phu)) continue;
    if (thay && !thay(x, y)) continue;
    return [x, y];
  }
  return null;
}
