// BỘ MÁY VẬT MẪU · VÙNG CÒN TRỐNG của sân khấu sau khi trừ các tấm nổi (câu hỏi, bảng số, thanh kéo, ô nhỏ…), để vật chiếm hết chỗ trống thật. 2D và 3D dùng chung.
// Chỉ chạy khi bài khai K.khit (kiem_khai.js); không khai thì khuôn canh khung như cũ. Phần tính là hàm thuần số, thử được bằng node.
const TAM = '[data-ne], .mx-chip, .lk-modes, .lk-zm, .lk-zm-hint, .vm-dai, .vm-hoi, .vm-ve, .lk-reset, .bt-cho, .vm-che';
/* các tấm nổi đang hiện: [trái, trên, phải, dưới] theo điểm ảnh CSS của sân khấu, nới ra lưới 4 px cho đỡ rung */
export function tamChe(host) {
  const s = host.getBoundingClientRect(), k = s.width / Math.max(1, host.clientWidth) || 1, L = [];
  host.querySelectorAll(TAM).forEach((e) => { if (!e.offsetWidth) return; const c = getComputedStyle(e); if (c.visibility === 'hidden' || +c.opacity < 0.05) return; const r = e.getBoundingClientRect(); L.push([Math.floor((r.left - s.left) / k / 4) * 4, Math.floor((r.top - s.top) / k / 4) * 4, Math.ceil((r.right - s.left) / k / 4) * 4, Math.ceil((r.bottom - s.top) / k / 4) * 4]); });
  return L;
}
/* hình chữ nhật trống cho vật cỡ (rong, cao, đơn vị nào cũng được) được phóng to nhất. dinh: dải đỉnh luôn chừa; le: khoảng thở; ben: chỗ chừa cho nhãn ở hai bên. Hoà thì chọn chỗ gần giữa sân khấu */
export function vungTrong(W, H, che, { rong, cao, dinh = 58 /* đáy của dải nút trên cùng, để vật không lệch sang bên chỉ vì vài điểm ảnh */, le = 10, ben = 0 }) {
  const X0 = [le], X1 = [W - le], Y0 = [dinh], Y1 = [H - le], C = che.filter((r) => r[3] > dinh); let tot = null;
  for (const r of C) { X1.push(r[0] - le); X0.push(r[2] + le); Y1.push(r[1] - le); Y0.push(r[3] + le); }
  const loc = (a, lo, hi) => [...new Set(a)].filter((x) => x >= lo && x <= hi);
  for (const x0 of loc(X0, 0, W * 0.7)) for (const x1 of loc(X1, W * 0.3, W)) { if (x1 - x0 < 80) continue; for (const y0 of loc(Y0, 0, H * 0.6)) for (const y1 of loc(Y1, H * 0.4, H)) {
    if (y1 - y0 < 60 || C.some((r) => r[0] < x1 && r[2] > x0 && r[1] < y1 && r[3] > y0)) continue;
    const s = Math.min(Math.max(40, x1 - x0 - 2 * ben) / rong, (y1 - y0) / cao), lech = Math.abs((x0 + x1) / 2 / W - 0.5) + 0.5 * Math.abs((y0 + y1) / 2 / H - 0.5), d = s * (1 - 0.4 * lech); /* đứng giữa quan trọng hơn to thêm chút: lệch hẳn sang bên chỉ khi nhờ đó to hơn trên khoảng 10 % */
    if (!tot || d > tot.d + 1e-9) tot = { d, s, o: [x0, y0, x1, y1] };
  } }
  /* chỗ trống rộng hơn vật: thu vùng để vật về gần giữa sân khấu nhất, vẫn chừa mỗi bên một khoảng cho nhãn; cỡ vật không đổi */
  if (tot) { const [x0, y0, x1, y1] = tot.o, w = tot.s * rong, du = x1 - x0 - w; if (du > 0) { const m = Math.min(110, du / 2), g = Math.max(x0 + w / 2 + m, Math.min(x1 - w / 2 - m, W / 2)), n = Math.min(g - x0, x1 - g); tot.o = [g - n, y0, g + n, y1]; } }
  return tot || { s: Math.min(W / rong, (H - dinh) / cao), o: [le, dinh, W - le, H - le] };
}
/* theo dõi vùng trống (k.ngoai() → { l, r }: phần hai bên bị bảng của khung bài che, theo tỉ lệ): moi(dt, ngay) trả [l, t, r, b] theo tỉ lệ của sân khấu (như setInsets), trượt êm tới chỗ mới; hop() trả hộp vật đang cần nhìn [rộng, cao] */
export function theoVung(host, hop, k = {}) {
  let cho = 0, dich = null, cur = null;
  return { cur: () => cur, moi(dt, ngay) {
    if (ngay || !dich || (cho -= dt) <= 0) { cho = 0.12; const W = host.clientWidth, H = host.clientHeight; if (!W || !H) return cur; const [rong, cao] = hop(), N = k.ngoai?.() || {}, che = tamChe(host); if (N.l) che.push([0, 0, N.l * W, H]); if (N.r) che.push([W - N.r * W, 0, W, H]); const o = vungTrong(W, H, che, { rong, cao, le: H < 500 ? 5 : 10 /* sân thấp: lề mỏng, nhường chỗ cho vật */, ...k, ben: Math.min(k.ben ?? 0, W * 0.12) }).o; dich = [o[0] / W, o[1] / H, 1 - o[2] / W, 1 - o[3] / H]; }
    if (!cur || ngay) cur = dich.slice(); else { const e = 1 - Math.exp(-dt * 7); cur = cur.map((x, i) => (Math.abs(dich[i] - x) < 0.001 ? dich[i] : x + (dich[i] - x) * e)); } return cur; } };
}
