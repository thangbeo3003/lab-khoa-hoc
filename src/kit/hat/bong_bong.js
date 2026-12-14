// BỘ MÁY DẠNG MÔ HÌNH HẠT · KHOẢNH KHẮC = CẢNH VẬT THẬT + BONG BÓNG PHÓNG TO (LOGIC_FINAL_MO_HINH_HAT mục 4.9, chủ 12/12 gửi ảnh mẫu "NaCl dissolve in water":
//   "có kiẻu cấu trúc cốc hay gì đó bên canh nữa… chỉ là sắp xếp thêm"). Thuần tính (không DOM, không three): chạy được bằng node.
// Trong vùng ③: vật thật cỡ người (ảnh Cycles ở 2D, GLB ở 3D, cùng máy quay `cam`) và một hoặc hai bong bóng (đĩa kính tròn) chứa hạt; hình nón mờ nối
//   điểm đang soi trên vật với bong bóng. HẠT CHỈ NẰM TRONG BONG BÓNG (máy H16). 2D và 3D đặt từ CÙNG hàm boCucKhoanh và CÙNG phép chiếu manBong, nên trùng chỗ.
// Cảnh khoảnh khắc khai: canh.khoanh = { vat: { cam, tiLe, ds, soi: [[x,y,z]] }, bong: [{ c, r, nhan }] } và mỗi hạt/que/nhãn/mũi tên có b (số bong bóng, mặc định 0).
import { trucMay, chieu, tru } from './du_lieu.js';

export const NEN_BONG = 0.86; /* hạt chiếm tối đa 86 % bán kính bong bóng (chừa viền kính, nhãn ×10⁷) */
export const THAP_H = 420; /* sân khấu thấp hơn mức này là "khung thấp" (850 × 800): gộp ① lên hàng nút, ④ hai dòng */
export const BONG_THAP = 200; /* đường kính bong bóng tối thiểu ở khung thấp (điểm ảnh) */

/* Vùng ③ của khoảnh khắc: phần sân khấu giữa cột ② (trái), hàng nút + dải thẻ (trên), dòng kết luận (dưới), lề phải. hop = { W, H, tren, dai, cot, ket } */
export function vungKhoanh({ W, H, tren = 56, dai = null, cot = null, ket = null, le = 12, tho = 10 }) {
  const l = cot ? cot.r + tho + 4 : le, t = Math.max(tren, dai ? dai.b : 0) + tho, b = (ket ? ket.t : H - le) - tho;
  return { l, t, r: W - le, b: Math.max(t + 40, b) };
}
/* Khung ảnh tỉ lệ tiLe (rộng/cao) lớn nhất nằm giữa hộp `h` */
export function oVat(h, tiLe = 1) {
  const w = h.r - h.l, hh = h.b - h.t; let rw = w, rh = w / tiLe; if (rh > hh) { rh = hh; rw = hh * tiLe; }
  const l = h.l + (w - rw) / 2, t = h.t + (hh - rh) / 2; return { l, t, r: l + rw, b: t + rh, w: rw, h: rh };
}
/* Bố cục: dò đường kính D cho từng kiểu xếp, chọn kiểu cho bong bóng lớn nhất mà vật vẫn đủ lớn (ảnh vật cao ≥ 0,6 D). n: số bong bóng.
   'ngang': vật trái, bong bóng cột phải (chồng dọc); 'ngang2': vật trái, hai bong bóng cạnh nhau bên phải; 'doc': bong bóng hàng trên, vật dưới.
   Trả { xep, vat (khung ảnh), bong: [{ cx, cy, R }], vung } — toàn bộ khung giữa vùng ③ */
export function boCucKhoanh(v, { tiLe = 1, n = 1, uuTienHat = false } = {}) {
  const w = v.r - v.l, h = v.b - v.t, kq = [], tiVat = uuTienHat ? 0.40 : n === 1 ? 0.9 : 0.6;
  const thu = (xep, D) => {
    const g = Math.max(18, 0.1 * D);
    let hopVat;
    if (xep === 'ngang') { if (n * D + (n - 1) * g > h) return null; hopVat = { l: v.l, t: v.t, r: v.r - D - g, b: v.b }; }
    else if (xep === 'ngang2') { if (n !== 2 || D > h) return null; hopVat = { l: v.l, t: v.t, r: v.r - 2 * D - 2 * g, b: v.b }; }
    else { if (n * D + (n - 1) * g > w || D > h) return null; hopVat = { l: v.l, t: v.t + D + g, r: v.r, b: v.b }; }
    if (hopVat.r - hopVat.l < 40 || hopVat.b - hopVat.t < 40) return null;
    const vr = oVat(hopVat, tiLe), diem = Math.min(D, vr.h / tiVat); /* vật đủ lớn để nhận ra (một bong bóng: ảnh vật cao ≥ 0,9 D như ảnh mẫu; hai bong bóng: ≥ 0,6 D) */
    return { xep, D, g, vr, diem };
  };
  for (const xep of ['ngang', 'ngang2', 'doc']) {
    let tot = null; for (let D = 40; D <= Math.min(w, h); D += 2) { const x = thu(xep, D); if (x && (!tot || x.diem > tot.diem)) tot = x; }
    if (tot) kq.push(tot);
  }
  if (!kq.length) return null;
  const c = kq.reduce((a, x) => (x.diem > a.diem + 0.5 ? x : a)), { D, g, xep } = c, R = D / 2;
  /* vật co về đúng cỡ ảnh (không rộng hơn cần), cả khối canh giữa vùng ③ */
  let vat, bong = [];
  if (xep === 'doc') {
    const vr = oVat({ l: v.l, t: 0, r: v.r, b: Math.min(v.b - v.t - D - g, c.vr.h) }, tiLe), cao = D + g + vr.h, y0 = v.t + (h - cao) / 2;
    const rong = n * D + (n - 1) * g, x0 = v.l + (w - rong) / 2;
    for (let i = 0; i < n; i++) bong.push({ cx: x0 + R + i * (D + g), cy: y0 + R, R });
    const vl = v.l + (w - vr.w) / 2; vat = { l: vl, t: y0 + D + g, r: vl + vr.w, b: y0 + D + g + vr.h, w: vr.w, h: vr.h };
  } else {
    const vr = c.vr, rongB = xep === 'ngang2' ? 2 * D + g : D, rong = vr.w + g + rongB, x0 = v.l + (w - rong) / 2;
    vat = { l: x0, t: v.t + (h - vr.h) / 2, r: x0 + vr.w, b: v.t + (h - vr.h) / 2 + vr.h, w: vr.w, h: vr.h };
    const bx = x0 + vr.w + g;
    if (xep === 'ngang2') for (let i = 0; i < 2; i++) bong.push({ cx: bx + R + i * (D + g), cy: v.t + h / 2, R });
    else { const cao = n * D + (n - 1) * g, y0 = v.t + (h - cao) / 2; for (let i = 0; i < n; i++) bong.push({ cx: bx + R, cy: y0 + R + i * (D + g), R }); }
  }
  return { xep, vat, bong, vung: v };
}

// Dành trọn vùng bên phải cho một mô hình. Ảnh cận cảnh nằm cố định trong cột.
export function boCucMauCot(v, cot, H, cl) {
  const w = v.r-v.l, h = v.b-v.t;
  const [rx,ry] = cl.nua || [cl.r,cl.r];
  const k = Math.min((w-8)/(2*rx), (h-8)/(2*ry), .68*H/(2*ry));
  const R = Math.max(1,k*cl.r/(cl.tiLeHat ?? NEN_BONG));
  const bong = [{cx:(v.l+v.r)/2, cy:(v.t+v.b)/2, R}];
  return {vat:cot, bong, vung:v, xep:'ngang', mauCot:true};
}

// Hai hàng đối chiếu có cùng số điểm ảnh cho mỗi đơn vị cảnh.
export function boCucHaiCum(v,cot,H,ds) {
  const w=v.r-v.l, h=v.b-v.t;
  const [a,b] = ds;
  // Chung một tỉ lệ. Giới hạn chỉ can thiệp nếu dao động chạm biên.
  const k=Math.min((w-92)/(2*Math.max(a.rong,b.rong)),(h-20)/(a.tren+a.duoi+b.tren+b.duoi),
    h/(1.12*a.r));
  const R=k*a.r/NEN_BONG, cx=(v.l+v.r)/2+19;
  const span = Math.min(h-6,Math.max(.67*H,k*(a.tren+a.duoi+b.tren+b.duoi)+16));
  const t=(v.t+v.b-span)/2;
  const bong=[{cx,cy:t+k*a.tren,R},{cx,cy:t+span-k*b.duoi,R}];
  const ngan=(bong[0].cy+a.duoi*k + bong[1].cy-b.tren*k)/2;
  return {vat:cot,bong,vung:v,xep:'doc',mauCot:true,doiChieu:true,ngan:ngan};
}

// Hai cụm ngang hàng, mỗi cụm có nhãn riêng. Khung hẹp và cao thì xếp dọc.
export function boCucDoiChieu(v, cot) {
  const w = v.r-v.l, h = v.b-v.t, gap = 18;
  const doc = h > w, R = Math.max(1, Math.min(doc ? w : h, ((doc ? h : w)-gap)/2)/2);
  const bong = [-1,1].map(i => ({
    cx:(v.l+v.r)/2 + (doc ? 0 : i*(R+gap/2)),
    cy:(v.t+v.b)/2 + (doc ? i*(R+gap/2) : 0), R,
  }));
  return { vat:cot, bong, vung:v, xep:doc?'doc':'ngang2', doiChieu:true };
}

/* Chiếu một điểm của cảnh vật thật (toạ độ three) ra điểm ảnh của khung vật `o` (máy phối cảnh: cam = { yaw, pitch, dist, tam, fov dọc }).
   Cùng phép chiếu với máy three (PerspectiveCamera nhìn tam, up y) và máy Blender (sensor dọc) → 2D, 3D và ảnh Cycles trùng nhau */
export function chieuVat(p, cam, o) {
  const t = trucMay(cam), tam = cam.tam || [0, 0, 0], pos = [0, 1, 2].map((i) => tam[i] + t.truoc[i] * cam.dist), q = tru(p, pos);
  const x = q[0] * t.phai[0] + q[1] * t.phai[1] + q[2] * t.phai[2], y = q[0] * t.len[0] + q[1] * t.len[1] + q[2] * t.len[2], z = -(q[0] * t.truoc[0] + q[1] * t.truoc[1] + q[2] * t.truoc[2]);
  const f = Math.tan(((cam.fov || 30) * Math.PI) / 360), a = o.w / o.h, nx = x / (z * f * a), ny = y / (z * f);
  return [o.l + (nx * 0.5 + 0.5) * o.w, o.t + (0.5 - ny * 0.5) * o.h, z];
}

/* Hạt của bong bóng `bo` ({ cx, cy, R }) chiếu trực giao theo góc máy hạt: cụm có tâm c, bán kính r vừa NEN_BONG × R. Trả [x, y, sâu (px, gần máy lớn hơn)] */
export const heBong = (cl, bo) => (bo.R * (cl.tiLeHat ?? NEN_BONG)) / Math.max(1e-6, cl.r);
export function manBong(p, cl, bo, truc) { const k = heBong(cl, bo), q = chieu(tru(p, cl.c), truc); return [bo.cx + q[0] * k, bo.cy - q[1] * k, q[2] * k]; }
export const mayHat = (cam) => trucMay(cam || {});

/* Hình nón mờ: từ điểm neo (x, y) tới hai tiếp điểm của đường tròn bong bóng. Trả [[x,y] neo, tiếp điểm 1, tiếp điểm 2] hoặc null (neo trong bong bóng) */
export function non(neo, bo) {
  const dx = neo[0] - bo.cx, dy = neo[1] - bo.cy, d = Math.hypot(dx, dy); if (d <= bo.R + 1) return null;
  const a = Math.atan2(dy, dx), b = Math.acos(bo.R / d);
  return [neo, [bo.cx + bo.R * Math.cos(a + b), bo.cy + bo.R * Math.sin(a + b)], [bo.cx + bo.R * Math.cos(a - b), bo.cy + bo.R * Math.sin(a - b)]];
}
/* Khoảng cách từ tâm đường tròn tới hộp (0 nếu tâm nằm trong hộp) */
const cachHop = (x, y, h) => Math.hypot(Math.max(h.l - x, 0, x - h.r), Math.max(h.t - y, 0, y - h.b));
/* Chỗ đặt thước cỡ (hộp w × h) cho bong bóng 0: dưới, phải, trên bong bóng, rồi dưới vật; không chạm bong bóng nào, không chạm vật, trong sân khấu */
export function choThuoc(bc, w, h, W, H) {
  const b0 = bc.bong[0], v = bc.vung || { l: 0, t: 0, r: W, b: H };
  const thu = [[b0.cx - w / 2, b0.cy + b0.R + 6], [b0.cx + b0.R + 8, b0.cy + b0.R - h], [v.r - w, v.b - h], [v.l, v.b - h], [bc.vat.l + bc.vat.w / 2 - w / 2, bc.vat.b + 4], [v.r - w, v.t], [b0.cx - w / 2, b0.cy - b0.R - h - 6]];
  for (const [x, y] of thu) {
    const o = { l: x, t: y, r: x + w, b: y + h };
    if (o.l < 4 || o.t < v.t-6 || o.r > W - 4 || o.b > v.b+6) continue;
    if (bc.bong.some((q) => cachHop(q.cx, q.cy, o) < q.R + 2)) continue;
    if (o.l < bc.vat.r && o.r > bc.vat.l && o.t < bc.vat.b && o.b > bc.vat.t) continue;
    return o;
  }
  if (bc.xep==='doc' && bc.vat.l-v.l>=w*.63) {
    const l=v.l, t=v.b-h;
    return { l,t,r:l+w,b:t+h,chen:true };
  }
  /* Khi khung vật đã chạm đáy, dùng mép dưới của ô vật, tránh đè thanh tua hoặc kết luận. */
  const l = Math.max(v.l,bc.vat.l+(bc.vat.w-w)/2), t = Math.min(v.b-h,bc.vat.b-h+6);
  return { l,t,r:l+w,b:t+h,chen:true };
}

/* H16 thuần tính (LOGIC_FINAL mục 6): bc = bố cục khoảnh khắc; hat = [{ id, x, y, r, mo }] hạt đã vẽ (điểm ảnh); H: cao sân khấu.
   Đạt khi: 0 hạt nằm ngoài mọi bong bóng (cả đĩa hạt trong đường tròn, thở `tho` px); bong bóng không chồng vật thật, không chồng nhau;
   khung thấp (H < THAP_H) thì đường kính mỗi bong bóng ≥ BONG_THAP. Trả { loi, ngoai, D } */
export function doH16(bc, hat, H, { tho = 1.5 } = {}) {
  const loi = []; if (!bc) return { loi: ['khoảnh khắc chưa có bố cục'], ngoai: 0, D: 0 };
  if (bc.mauCot) {
    const v = bc.vung;
    const ngoai = hat.filter(h => h.x-h.r < v.l-tho || h.x+h.r > v.r+tho || h.y-h.r < v.t-tho || h.y+h.r > v.b+tho);
    if (ngoai.length) loi.push(ngoai.length+' hạt ngoài vùng mô hình');
    if (!bc.cuaSo && v.l < bc.vat.r-tho) loi.push('mô hình chồng cột vật thật');
    return {loi, ngoai:ngoai.length, D:Math.min(v.r-v.l,v.b-v.t)};
  }
  const ngoai = hat.filter((h) => (h.mo || 0) < 0.9 && !bc.bong.some((b) => Math.hypot(h.x - b.cx, h.y - b.cy) + h.r <= b.R + tho));
  if (ngoai.length) loi.push(`${ngoai.length} hạt nằm ngoài bong bóng (${ngoai.slice(0, 4).map((h) => h.id).join(', ')})`);
  // Khi phóng hai cụm, kính bị cắt ở mép cửa sổ còn ảnh cột đứng yên.
  // Chỉ phần giao giữa ảnh thật và cửa sổ mới có thể bị kính che.
  const a = bc.vat, v = bc.cuaSo;
  const vat = v ? {l:Math.max(a.l,v.l),t:Math.max(a.t,v.t),r:Math.min(a.r,v.r),b:Math.min(a.b,v.b)} : a;
  bc.bong.forEach((b, i) => {
    if (vat.r > vat.l && vat.b > vat.t && cachHop(b.cx, b.cy, vat) < b.R - tho) loi.push(`bong bóng ${i + 1} chồng vật thật`);
    bc.bong.slice(i + 1).forEach((c, j) => { if (Math.hypot(b.cx - c.cx, b.cy - c.cy) < b.R + c.R - tho) loi.push(`bong bóng ${i + 1} chồng bong bóng ${i + j + 2}`); });
  });
  const D = Math.min(...bc.bong.map((b) => 2 * b.R));
  if (H < THAP_H && D < BONG_THAP) loi.push(`khung thấp: bong bóng ${Math.round(D)} px < ${BONG_THAP} px`);
  return { loi, ngoai: ngoai.length, D };
}
