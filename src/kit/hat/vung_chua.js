// BỘ MÁY DẠNG MÔ HÌNH HẠT · vùng chừa đo bằng TẤM NỔI THẬT (luật bộ máy 02/12, GUIDE_SA_BAN mục 3b; LOGIC_FINAL_MO_HINH_HAT mục 5 luật 5).
// Sân khấu hạt tự vẽ (không qua kit/labset.js) nên tự đo: chip tên màn, cụm nút 2D/3D và ô phóng, ô kính soi, thước, nút "nhìn cả bàn"…
// tamNoiSan(stage): đọc DOM; vungChua(W, H, tam): thuần tính (node test được), vùng chừa ĐỐI XỨNG (sửa 12/12): ô vuông lớn nhất đặt giữa sân khấu né mọi tấm.
// Máy quay 3D và khung 2D đặt mô hình ở TÂM SÂN KHẤU, thu nhỏ vừa ô vuông đó; H7 (kiem/kiem_hat.js) đo từng hạt có bị tấm nào che không và lệch tâm ≤ 3 %.

const TEN = { 'mx-chip': 'chip tên màn', 'mx-luot': 'dải lượt', 'lk-modes': 'nút 2D/3D', 'lk-zmbar': 'ô phóng', 'lk-zm': 'ô phóng', 'hat-kinh': 'ô kính soi', 'hat-thuoc': 'thước', 'hat-caban': 'nút nhìn cả bàn', 'hat-dac': 'nút đặc khít', 'lk-eqcard': 'thẻ phương trình', 'mx-so': 'ô so các lượt', 'hat-dai4': 'dải thẻ hạt', 'hat-cot4': 'cột vật thật', 'hat-ket4': 'dòng kết luận' };
const BO_QUA = ['hat-chip', 'hat-chips', 'lk-toast', 'lk-hud', 'lk-overlay', 'hat-vong4', 'hat-mui4', 'hat-khoanh4']; /* + lớp khoảnh khắc (bong bóng, nón, vùng chạm vật: kết quả bố cục, 12/12) */ /* vòng kính ③ và mũi tên là kết quả của vùng chừa, không phải tấm nổi */
const LUON_DEM = ['hat-cot4']; /* cột vật thật ② cao hơn 45 % sân khấu nhưng là tấm nổi thật (bố cục bốn vùng 12/12) */
export const tenTam = (e) => { for (const k of Object.keys(TEN)) if (e.classList.contains(k)) return TEN[k]; return (e.className && String(e.className).split(' ')[0]) || e.tagName.toLowerCase(); };

/* Các tấm nổi trên sân khấu: phần tử định vị tuyệt đối, đang hiện, không phủ kín sân khấu. Trả [{ ten, l, t, r, b }] theo điểm ảnh, gốc là góc trái trên sân khấu */
export function tamNoiSan(stage) {
  const s = stage.getBoundingClientRect(), ra = [];
  if (!s.width || !s.height) return ra;
  const di = (node, sau) => {
    for (const c of node.children) {
      if (c.hidden || BO_QUA.some((k) => c.classList.contains(k))) continue;
      const cs = getComputedStyle(c); if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) < 0.05) continue;
      const r = c.getBoundingClientRect();
      if (cs.position === 'absolute' || cs.position === 'fixed') {
        if (!r.width || !r.height) { if (sau > 0) di(c, sau - 1); continue; }
        if (r.width >= s.width * 0.6 && r.height >= s.height * 0.6 && !LUON_DEM.some((k) => c.classList.contains(k))) { if (sau > 0) di(c, sau - 1); continue; } /* lớp phủ cả sân khấu (khung vẽ, lớp chip): xét con của nó */
        if ((r.height > s.height * 0.45 && !LUON_DEM.some((k) => c.classList.contains(k))) || r.bottom <= s.top || r.top >= s.bottom || r.right <= s.left || r.left >= s.right) continue; /* bảng người dùng mở ra, hoặc nằm ngoài sân khấu */
        ra.push({ ten: tenTam(c), l: Math.max(0, r.left - s.left), t: Math.max(0, r.top - s.top), r: Math.min(s.width, r.right - s.left), b: Math.min(s.height, r.bottom - s.top) });
      } else if (sau > 0) di(c, sau - 1);
    }
  };
  di(stage, 3);
  return ra;
}

/* Vùng chừa ĐỐI XỨNG (LOGIC_FINAL_MO_HINH_HAT mục 4.5, chủ 12/12 "cứ lệch lệch… k ở trung tâm"): mô hình luôn nằm CHÍNH GIỮA sân khấu; tấm nổi chỉ làm
   mô hình thu nhỏ, không dời tâm. Mô hình canh theo cầu bao nên chỉ chiếm một ô VUÔNG cạnh s đặt giữa sân khấu; với mỗi tấm, ô vuông né được tấm khi
   s ≤ cạnh lớn nhất còn né được theo một trong bốn phía (trên, dưới, trái, phải, có `tho` điểm ảnh thở). s = min(W, H, mọi tấm) — không phụ thuộc thứ tự tấm.
   Trả { l, t, r, b } với l = r, t = b (cạnh ngắn của khung trống = s); s không nhỏ hơn `sMin` */
export function vungChua(W, H, tam, tho = 8, sMin = 60) {
  let s = Math.min(W, H);
  for (const p of tam) {
    const ne = Math.max(H - 2 * (p.b + tho), 2 * (p.t - tho) - H, W - 2 * (p.r + tho), 2 * (p.l - tho) - W);
    s = Math.min(s, ne);
  }
  s = Math.max(Math.min(sMin, W, H), s);
  const x = (W - s) / 2, y = (H - s) / 2;
  return { l: x, r: x, t: y, b: y };
}

/* Hạt (hình tròn trên màn) bị tấm che bao nhiêu điểm ảnh (độ lấn sâu nhất) */
export function lanTam(x, y, r, p) {
  const qx = Math.max(p.l, Math.min(x, p.r)), qy = Math.max(p.t, Math.min(y, p.b)), d = Math.hypot(x - qx, y - qy);
  return x >= p.l && x <= p.r && y >= p.t && y <= p.b ? r + Math.min(x - p.l, p.r - x, y - p.t, p.b - y) : r - d;
}
