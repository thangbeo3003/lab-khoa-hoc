// BỘ MÁY DẠNG MÔ HÌNH HẠT · 2D (LOGIC_FINAL_MO_HINH_HAT mục 3b). Hình chiếu trực giao của CHÍNH cảnh 3D: cùng cảnh (bài dựng từ du_lieu_hat.js),
// cùng trục máy quay mặc định (kit/hat/du_lieu.js trucMay), cùng cầu bao để đặt khung. Không gõ toạ độ riêng cho 2D (L1, H2).
// Kèm dạng sách: công thức Lewis (canh.lewis). Ô phóng 100–300 %: phóng thì kéo để dời khung (không xoay ở 2D).
// SÂN KHẤU = KHÔNG GIAN SÁNG (chủ 11/12 "A sáng", LOGIC_FINAL mục 4.0, 5): nền phẳng xám rất nhạt (kit/hat/du_lieu.js NEN), bóng đổ mềm, mô hình. Không bàn, không đế,
//   không tường. Đã gỡ biến thể &kieu=ban và &nen=toi (tham số cũ bị lờ đi). Vật thật chỉ vẽ ở cảnh 'vat' (mở từ kính soi), bằng ảnh kho nếu có (kit/hat/kinh_soi.js).
// Mô hình ở TÂM SÂN KHẤU như 3D (sửa 12/12, LOGIC_FINAL mục 4.5), thu nhỏ vừa vùng chừa ĐỐI XỨNG quanh tấm nổi (opts.vung, kit/hat/vung_chua.js) và hộp Lewis ở đáy.
// Chữ trên cảnh: một kiểu chip của flat/nhan_so_do.js (__kiemChu() đọc được).
// Hạt 2D (chốt 11/12, chủ: "bản 2d đừng thể hiện kiểu đó nữa"): mỗi hạt là ẢNH QUẢ CẦU tô bóng từng điểm ảnh bằng đúng công thức đèn của 3D
//   (kit/hat/mau_hat.js toMau: nền + đèn chính + đèn viền gắn máy, điểm bóng nhựa), lưu sẵn theo màu + cỡ, rồi drawImage. Không tô tròn phẳng, không pha màu nền.
//   Electron cũng là ảnh cầu nhỏ. Que, que ô mạng vẽ nét. Bóng đổ mềm dưới khối. Xếp chiều sâu: xa vẽ trước. daVe().veCau đếm hạt vẽ bằng ảnh cầu (H11).
// Máy kiểm: daVe().phu giữ hình của từng món theo thứ tự vẽ, để H10 lấy mẫu đúng điểm ảnh giữa hạt không bị món vẽ sau che (que, hạt, electron, nét, Lewis);
//   daVe().vat liệt kê vai của mọi thứ đã vẽ lên sân khấu cho H12.
import { trucMay, chieu, cauBao, cauBaoChieu, khoangCach, NEN, bongKhoi, coBongKhoi } from '../kit/hat/du_lieu.js';
import { mauHat, MAU_HAT, MAU_QUE, MAU_E, toMau, CHAT, chonChat, mauChat } from '../kit/hat/mau_hat.js';
import { veVatThat2D } from '../kit/hat/kinh_soi.js';
import { vatVe2D, diemVat } from '../kit/hat/vat_thao_tac.js';
import { KET_CHUA } from '../kit/hat/bon_vung.js';
import { chonDiem } from '../kit/hat/lay_mau.js';
import { boNhan } from './nhan_so_do.js';
import { manBong, heBong } from '../kit/hat/bong_bong.js';
import { veVat2D, taiTruoc } from '../kit/hat/vat_lop2d.js';
/* KHOẢNH KHẮC (LOGIC_FINAL mục 4.9, TK3 12/12): canh.khoanh có thì vẽ vật thật (ảnh Cycles, kit/hat/vat_lop2d.js) vào khung vật và hạt vào bong bóng của
   bố cục chung (opts.kinh.khoanh, kit/hat/bon_vung.js datKhoanh), chiếu bằng manBong (cùng phép với 3D), mỗi món cắt theo đường tròn bong bóng của nó */

const FONT = '"IBM Plex Sans", system-ui';
const LEWIS_H = 126; /* hộp Lewis ở đáy: tâm cách đáy 86 px, cao 64 px, cộng 8 px thở */

/* ẢNH QUẢ CẦU: vẽ một lần mỗi (màu, bán kính điểm ảnh thiết bị), giữ trong bộ nhớ. Bán kính lớn làm tròn bậc 4 px cho đỡ vẽ lại khi phóng */
const ANH_CAU = new Map();
export function anhCau(hex, R0) {
  const R = R0 <= 48 ? Math.max(2, Math.round(R0)) : Math.round(R0 / 4) * 4, key = hex + '|' + R;
  let cv = ANH_CAU.get(key); if (cv) return cv;
  if (ANH_CAU.size > 600) ANH_CAU.clear();
  const n = 2 * R; cv = document.createElement('canvas'); cv.width = cv.height = n;
  const g = cv.getContext('2d'), im = g.createImageData(n, n), d = im.data;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const nx = (x + 0.5 - R) / R, ny = -(y + 0.5 - R) / R, r2 = nx * nx + ny * ny, a = Math.max(0, Math.min(1, (1 - Math.sqrt(r2)) * R + 0.5)); /* mép khử răng cưa */
    if (a <= 0) continue;
    const nz = Math.sqrt(Math.max(0, 1 - r2)), c = toMau(hex, r2 > 1 ? [nx / Math.sqrt(r2), ny / Math.sqrt(r2), 0] : [nx, ny, nz]), i = (y * n + x) * 4;
    d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = Math.round(a * 255);
  }
  g.putImageData(im, 0, 0); ANH_CAU.set(key, cv);
  return cv;
}
/* ẢNH CẦU CYCLES (12/12/2026, &chat=thuy_tinh|gom): mỗi ion × chất liệu một ảnh quả cầu render Blender Cycles (tools/dung_hat_nacl.py, cùng thế giới
   studio với 3D), nền trong, 512 px, rộng 2,04 r (lề 2 %); que kim loại là ảnh trụ nằm ngang 256 × 64 kéo theo chiều que. Ảnh chưa tải xong, hoặc nguyên tố
   chưa có ảnh, thì vẽ bằng công thức như nhựa (không bao giờ tô tròn phẳng). */
const ANH_CYCLES = new Map(), LE_ANH = 1.02;
function anhCycles(chat, ten) {
  const k = chat + '_' + ten; let im = ANH_CYCLES.get(k);
  if (im === undefined) { im = new Image(); im.decoding = 'async'; im.src = new URL(`../../assets/hat/${k}.webp`, import.meta.url).href; im.onerror = () => ANH_CYCLES.set(k, null); ANH_CYCLES.set(k, im); }
  return im && im.complete && im.naturalWidth ? im : null;
}
/* vẽ một quả cầu tâm (px, py), bán kính r (điểm ảnh CSS; ctx đã nhân dpr). chat, el: dùng ảnh Cycles nếu có */
function veCau(ctx, hex, px, py, r, dpr, chat = 'nhua', el = null) {
  if (r <= 0.2) return false; const im = chat !== 'nhua' && el ? anhCycles(chat, el) : null;
  if (im) { const R = r * LE_ANH; ctx.drawImage(im, px - R, py - R, 2 * R, 2 * R); return true; }
  ctx.drawImage(anhCau(hex, r * dpr), px - r, py - r, 2 * r, 2 * r);
  return true;
}
/* que: nét xám trung tính, thêm một nét sáng mảnh ở giữa cho ra thân trụ. Chất liệu cao cấp: ảnh que kim loại Cycles kéo dọc que */
function veQue(ctx, a, b, w, chat = 'nhua') {
  const im = chat !== 'nhua' ? anhCycles(chat, 'que') : null;
  if (im) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); ctx.save(); ctx.translate(a[0], a[1]); ctx.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); ctx.drawImage(im, 0, 0, im.naturalWidth, im.naturalHeight, 0, -w / 2, L, w); ctx.restore(); return; }
  ctx.lineCap = 'round'; ctx.strokeStyle = chat !== 'nhua' ? '#b9bec5' : MAU_QUE; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); if (w >= 2.5) { ctx.strokeStyle = 'rgba(255,255,255,0.32)'; ctx.lineWidth = w * 0.32; ctx.stroke(); }
}

export function createHat2D(host, { ten = 'hat_2d', vung = null, chat = 'thuy_tinh', vongKinh = null, kinh = null } = {}) {
  const P = NEN;
  chat = chonChat(chat); const CH = CHAT[chat], cao = chat !== 'nhua';
  /* tải sẵn ảnh Cycles của chất liệu đang dùng */
  if (cao) { for (const el of Object.keys(MAU_HAT)) anhCycles(chat, el); anhCycles(chat, 'que'); }
  const mauCua = (x) => (cao && MAU_HAT[x.el] && (!x.mau || x.mau === mauHat(x.el)) ? mauChat(x.el, chat) : x.mau || mauHat(x.el));
  const cv = document.createElement('canvas'); cv.style.cssText = 'display:block;width:100%;height:100%;touch-action:none'; host.append(cv);
  const ctx = cv.getContext('2d');
  const S = { dpr: 1, k: 1 };
  let N = null;
  let canh = null, khoa = '', fitR = 6, fitTam = [0, 0, 0], zoom = 1, pan = [0, 0], truc = trucMay(), daVe = { hat: [], lien: [], chip: [] };
  const hooks = { keo: null, bam: null, frame: [] };

  /* vùng chừa tấm nổi (điểm ảnh), khớp ngay với vòng kính; có Lewis thì chừa thêm đáy */
  const I = { l: 0, t: 0, r: 0, b: 0 };
  /* chừa đối xứng như 3D (LOGIC_FINAL mục 4.5, sửa 12/12): l = r, t = b; hộp Lewis ở đáy thì chừa cả trên lẫn dưới, mô hình vẫn ở tâm sân khấu */
  function datVung() { const v = (vung && vung()) || { l: 0, t: 0, r: 0, b: 0 }, x = Math.max(v.l || 0, v.r || 0), y = Math.max(v.t || 0, v.b || 0, canh && canh.lewis ? LEWIS_H + KET_CHUA : 0); for (const [k, z] of [['l', x], ['t', y], ['r', x], ['b', y]]) I[k] = z; }
  const khungTrong = () => { const W = host.clientWidth, H = host.clientHeight, x = Math.max(I.l, I.r), y = Math.max(I.t, I.b), w = Math.max(60, W - 2 * x), h = Math.max(60, H - 2 * y); return { W, H, w, h, cx: W / 2, cy: H / 2 }; };

  /* toạ độ cảnh → điểm ảnh CSS */
  const kFit = (R) => { if (canh?.fit?.px) return canh.fit.px; const k = khungTrong(); return (Math.min(k.w, k.h) * 0.5) / (R * 1.06); };
  const kCss = () => kFit(fitR) * zoom;
  function gioiHanDoi(x, y) {
    const q = khungTrong(), le = Math.min(q.w, q.h) * (zoom - 1) / 2;
    return [x, y].map(a => Math.max(-le, Math.min(le, a)));
  }
  const man = (p) => { const c = chieu([p[0] - fitTam[0], p[1] - fitTam[1], p[2] - fitTam[2]], truc), k = kCss(), q = khungTrong(); return [q.cx + pan[0] + c[0] * k, q.cy + pan[1] - c[1] * k, c[2]]; };
  const kHat = () => kCss(); /* điểm ảnh cho 1 đơn vị cảnh */
  /* khoảnh khắc: bố cục chung, chiếu theo bong bóng b */
  const KH = () => (canh && canh.khoanh && kinh && kinh.khoanh ? kinh.khoanh : null);
  const manK = (p, b = 0, L = KH()) => (L ? manBong(p, L.cl[b] || L.cl[0], L.bong[b] || L.bong[0], truc) : man(p));
  const kK = (b = 0, L = KH()) => (L ? heBong(L.cl[b] || L.cl[0], L.bong[b] || L.bong[0]) : kHat());

  function ve(dt = 0, { chip = true, doNet = false } = {}) {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h || !canh) return;
    S.dpr = Math.min(devicePixelRatio, 2);
    if (cv.width !== Math.round(w * S.dpr) || cv.height !== Math.round(h * S.dpr)) { cv.width = Math.round(w * S.dpr); cv.height = Math.round(h * S.dpr); N = null; }
    if (!N) N = boNhan({ S, ctx: () => ctx, FONT, META: {}, VW: cv.width, VH: cv.height });
    datVung();
    const D2 = S.dpr;
    /* nền sáng phẳng: không vẽ bàn, đế, tường hay vật trang trí nào */
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = P.bg; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.setTransform(D2, 0, 0, D2, 0, 0);
    /* ③ VÒNG KÍNH 2D (LOGIC_FINAL mục 4.7): đĩa sáng hơn nền trong ô vuông chừa giữa sân khấu (cùng ô với viền kính DOM của kit/hat/bon_vung.js), vẽ dưới mô hình */
    const L = KH(), dia = (cx, cy, R) => { const g = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R); g.addColorStop(0, '#f6f8f9'); g.addColorStop(0.92, '#eff2f4'); g.addColorStop(1, '#e9edf0'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 2 * Math.PI); ctx.fill(); };
    if (!L) { const v = vongKinh && vongKinh(); if (v && !v.soDo && v.s > 0) dia(v.cx, v.cy, v.s / 2); }
    const k = kHat();
    const c = canh, viTri = new Map(c.hat.map((x) => [x.id, x])), mon = [], dv = { hat: [], lien: [], chip: [], veCau: 0, tronPhang: 0, phu: [], vat: [{ loai: 'nen', ten: 'màu nền' }] };
    /* KHOẢNH KHẮC: đĩa bong bóng (như vòng kính), rồi vật thật (ảnh Cycles) trong khung vật */
    if (L) {
      if (!L.khongVien) for (const o of L.bong) dia(o.cx, o.cy, o.R);
      if (!c.khoanh.vat.cot) {
        const r = veVat2D(ctx, c.khoanh.vat, L.vat, () => {}); dv.vatThat = r.lop.length; dv.vatDu = r.du; for (const x of r.lop) dv.vat.push({ loai: 'vat_that', ten: x.id });
      }
    }
    const MB = (p, b) => manK(p, b || 0, L), KB = (b) => (L ? kK(b || 0, L) : k);
    /* bóng đổ mềm dưới khối (như 3D: kit/hat/du_lieu.js bongKhoi), hình elip theo góc ngẩng máy; khoảnh khắc: hạt lơ lửng trong bong bóng, không bóng */
    if (coBongKhoi(c.kieu, c.bong) && !L) {
      const b = bongKhoi(c.hat);
      if (b) {
        const [sx, sy] = man(b.tam), rx = b.R * k, ry = Math.max(rx * 0.12, rx * Math.abs(Math.sin((((c.cam && c.cam.pitch) || 0) * Math.PI) / 180)));
        ctx.save(); ctx.translate(sx, sy); ctx.scale(1, ry / Math.max(1, rx));
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, 'rgba(0,0,0,0.34)'); g.addColorStop(0.55, 'rgba(0,0,0,0.13)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, 2 * Math.PI); ctx.fill(); ctx.restore(); dv.vat.push({ loai: 'bong', ten: 'bóng đổ mềm' });
      }
    }
    /* vật thật: chỉ ở cảnh 'vat' (mở từ kính soi); ảnh kho nếu có, chưa có thì hình vẽ gọn (kit/hat/kinh_soi.js) */
    for (const v of c.vatThat || []) { const [x, y, z] = man(v.p), s = k * 3.2; mon.push({ z, loai: 'vat_that', hinh: { kieu: 'hop', l: x - s / 2, t: y - s / 2, r: x + s / 2, b: y + s / 2 }, ve: () => veVatThat2D(ctx, v.kieu, x, y, s) }); }
    /* VẬT THAO TÁC (kit/hat/vat_thao_tac.js, LOGIC_FINAL mục 4.8): vẽ từ chính toạ độ cảnh, xếp chiều sâu cùng hạt; vai 'vat_thao_tac' hoặc 'vat_that' (K1) */
    { const R = (n) => chieu(n, truc); for (const v of c.vatTT || []) for (const m of vatVe2D(v, (p) => MB(p, v.b), KB(v.b), R)) mon.push({ z: m.z, b: v.b || 0, loai: m.loai, ten: m.kieu, hinh: m.hinh, ve: () => { ctx.save(); m.ve(ctx); ctx.restore(); } }); }
    /* vỏ electron: đường tròn trong mặt xy, chiếu thành đường cong */
    for (const r of c.vong || []) {
      const z = man(r.tam)[2] - r.r, pts = []; for (let i = 0; i <= 72; i++) { const a = (i / 72) * 2 * Math.PI; pts.push(man([r.tam[0] + r.r * Math.cos(a), r.tam[1] + r.r * Math.sin(a), r.tam[2]]).slice(0, 2)); }
      mon.push({ z, loai: 'vong', hinh: { kieu: 'duong', pts, w: 1.2 }, ve: () => { ctx.globalAlpha = 1 - (r.mo || 0); ctx.strokeStyle = P.vong; ctx.lineWidth = 1.2; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.globalAlpha = 1; } });
    }
    /* que và liên kết hydrogen */
    for (const l of c.lien) {
      const A = viTri.get(l.a), B2 = viTri.get(l.b); if (!A || !B2 || l.kieu === 'ion') continue;
      dv.lien.push([l.a, l.b, l.kieu]);
      /* que bắt đầu ở mặt cầu, không ở tâm (như 3D: phần que nằm trong quả cầu không bao giờ thấy); tránh que vẽ đè lên mặt hạt của chính nó */
      const rA = A.r ?? 0.4, rB = B2.r ?? 0.4, L3 = khoangCach(A.p, B2.p), cat = rA + rB < L3 * 0.98 && l.kieu !== 'hydro', u = cat ? [0, 1, 2].map((i) => (B2.p[i] - A.p[i]) / L3) : null;
      const lb = A.b || 0, kq = KB(lb), mq = (p) => MB(p, lb);
      const a = cat ? mq(A.p.map((v, i) => v + u[i] * rA * 0.92)) : mq(A.p), b = cat ? mq(B2.p.map((v, i) => v - u[i] * rB * 0.92)) : mq(B2.p), z = (mq(A.p)[2] + mq(B2.p)[2]) / 2 - 0.01;
      const w = (l.kieu === 'mang' ? Math.max(1.2, kq * 2 * (l.w ?? 0.05)) : Math.max(2, kq * (c.kieu === 'cau_dac' ? 0.1 : 0.18))) * (cao ? Math.max(CH.que.he, 0.6) : 1); /* que kim loại mảnh hơn (giữ ≥ 0,6 × để còn thấy ở 2D) */
      mon.push({ z, b: lb, loai: 'que', hinh: { kieu: 'doan', x1: a[0], y1: a[1], x2: b[0], y2: b[1], w: l.kieu === 'hydro' ? 1.6 : w }, ve: () => { ctx.save(); if (l.kieu === 'hydro') { ctx.setLineDash([4, 4]); ctx.strokeStyle = '#4f93dc'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } else veQue(ctx, a, b, w, chat); ctx.restore(); } });
    }
    /* hạt: ẢNH QUẢ CẦU nhựa bóng (cùng công thức đèn với 3D), màu thẳng từ mau_hat.js; hạt mờ (mặt cắt) vẽ trong suốt; hạt được đếm có quầng và số */
    for (const x of c.hat) {
      const [px, py, z] = MB(x.p, x.b), r = Math.max(1.5, (x.r ?? 0.4) * KB(x.b)), mo = x.mo || 0;
      dv.hat.push({ id: x.id, el: x.el, nhan: x.nhan, p: [...x.p], r: x.r ?? 0.4, ...(x.p0 ? { p0: [...x.p0] } : {}) });
      mon.push({ z, b: x.b || 0, loai: 'hat', hat: x, x: px, y: py, r, hinh: { kieu: 'tron', x: px, y: py, r: x.so || x.sang ? r * 1.22 : r }, ve: () => {
        ctx.globalAlpha = mo > 0.4 ? 0.16 : 1;
        if (x.so || x.sang) { ctx.fillStyle = x.sang ? 'rgba(255,200,58,.45)' : 'rgba(47,123,255,.35)'; ctx.beginPath(); ctx.arc(px, py, r * 1.22, 0, 2 * Math.PI); ctx.fill(); } /* quầng đánh dấu (không phải hạt) */
        const veAnh = veCau(net, mauCua(x), px, py, r, D2, chat, x.el);
        if (!doNet && veAnh) dv.veCau++;
        if (x.el === 'H' && c.kieu === 'vo_e') {
          ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.strokeStyle = '#778999'; ctx.lineWidth = 1.2; ctx.stroke();
        }
        ctx.globalAlpha = 1;
      } });
    }
    /* electron: chấm đếm được, cũng là ảnh cầu nhỏ; lớp ngoài bị bỏ thì thu nhỏ dần (không pha màu nền) */
    for (const e of c.e || []) { const [x, y, z] = man(e.p), r = Math.max(2.5, k * 0.12) * (1 - (e.mo || 0)); if (r < 0.4) continue; mon.push({ z: z + 0.02, loai: 'e', hinh: { kieu: 'tron', x, y, r: Math.max(1, r) }, ve: () => veCau(ctx, e.chuyen ? MAU_E.chuyen : MAU_E.thuong, x, y, Math.max(1, r), D2) }); }
    /* H11 chỉ theo dõi lệnh vẽ thân hạt, tránh đếm quầng, vỏ và electron. */
    const net = doNet ? new Proxy(ctx, {
      get(g, k) {
        if (k === 'drawImage') return (...a) => { g.drawImage(...a); dv.veCau++; };
        if (k === 'fill') return (...a) => { g.fill(...a); dv.tronPhang++; };
        const v = g[k];
        return typeof v === 'function' ? v.bind(g) : v;
      },
      set(g, k, v) { g[k] = v; return true; },
    }) : ctx;
    /* khoảnh khắc: mỗi món cắt theo đường tròn bong bóng của nó (hạt chỉ nằm trong bong bóng, H16) */
    const catBong = (b, f) => { if (!L || L.khongVien) { f(); return; } const o = L.bong[b] || L.bong[0]; ctx.save(); ctx.beginPath(); ctx.arc(o.cx, o.cy, o.R - 1, 0, 2 * Math.PI); ctx.clip(); f(); ctx.restore(); };
    mon.sort((a, b) => a.z - b.z).forEach((m) => { catBong(m.b, m.ve); dv.phu.push({ loai: m.loai, hinh: m.hinh, ...(m.hat ? { id: m.hat.id, x: m.x, y: m.y, r: m.r } : {}) }); dv.vat.push({ loai: m.loai, ...(m.ten ? { ten: m.ten } : {}) }); });
    /* nét đứt hình học (góc H–O–H, khối tứ diện CH₄): vẽ trên mô hình */
    if (c.net && c.net.length) { ctx.save(); ctx.setLineDash([4, 3]); ctx.strokeStyle = '#3d6fe0'; ctx.lineWidth = 1.2; for (const nt of c.net) { const pts = nt.pts.map((p) => man(p).slice(0, 2)); ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); dv.phu.push({ loai: 'net', hinh: { kieu: 'duong', pts, w: 1.2 } }); dv.vat.push({ loai: 'net' }); } ctx.restore(); }
    /* mũi tên lưỡng cực */
    for (const m of c.mui || []) { const a = MB(m.tu, m.b), b = MB(m.den, m.b); dv.phu.push({ loai: 'mui', hinh: { kieu: 'doan', x1: a[0], y1: a[1], x2: b[0], y2: b[1], w: 14 } }); dv.vat.push({ loai: 'mui' }); }
    for (const m of c.mui || []) { const a = MB(m.tu, m.b), b = MB(m.den, m.b), ang = Math.atan2(b[1] - a[1], b[0] - a[0]); ctx.strokeStyle = ctx.fillStyle = '#d0452a'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0] - 9 * Math.cos(ang), b[1] - 9 * Math.sin(ang)); ctx.stroke(); ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(b[0] - 12 * Math.cos(ang - 0.4), b[1] - 12 * Math.sin(ang - 0.4)); ctx.lineTo(b[0] - 12 * Math.cos(ang + 0.4), b[1] - 12 * Math.sin(ang + 0.4)); ctx.closePath(); ctx.fill(); }
    /* công thức Lewis (dạng sách) ở đáy giữa phần sân khấu không bị bảng che */
    if (c.lewis) { const hop = veLewis(ctx, c.lewis, khungTrong().cx, h - 86 - KET_CHUA - Math.max(0, I.b - LEWIS_H), P); /* trên dòng kết luận ④ */ dv.phu.push({ loai: 'lewis', hinh: { kieu: 'hop', ...hop } }); dv.vat.push({ loai: 'lewis' }); }
    /* chip: một kiểu chip, xếp không đè (nhan_so_do). chip = false: bỏ lớp chip (H10 lấy mẫu màu hạt không bị chip che) */
    if (!chip) { daVe = dv; return; }
    ctx.setTransform(1, 0, 0, 1, 0, 0); N.batDau();
    if (c.hat.length <= 40) for (const x of c.hat) { const [px, py] = MB(x.p, x.b), r = Math.max(4, (x.r ?? 0.4) * KB(x.b)) * D2; N.vung('hạt ' + x.id, px * D2 - r, py * D2 - r, 2 * r, 2 * r); }
    for (const x of c.chip || []) { const [px, py] = MB(x.p, x.b); N.chip(x.s, px * D2, py * D2, { luonMoc: !!x.tren, huong: 1, line: x.kq ? '#2463d6' : undefined }); dv.chip.push(x.s); }
    if (dv.chip.length) dv.vat.push({ loai: 'nhan' });
    N.ghi(ten);
    daVe = dv;
  }

  /* c.fit = { c, r }: cảnh tự khai cầu bao cố định (K1 zoom liên tục: máy không lùi theo vật đang phóng) */
  function diemCanh(c) { if (c.fit) return [{ p: c.fit.c, r: c.fit.r }]; return [...c.hat.map((h) => ({ p: h.p, r: h.r || 0.4 })), ...(c.vong || []).map((r) => ({ p: r.tam, r: r.r })), ...(c.vatThat || []).map((v) => ({ p: v.p, r: 2.6 })), ...(c.chip || []).map((x) => ({ p: x.p, r: 0.6 })), ...(c.vatTT || []).flatMap(diemVat)]; } /* vật thao tác vào khung (12/12) */

  /* ---- chạm, kéo ---- */
  const diem = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  function hit(e) {
    if (!canh) return null; const [x, y] = diem(e), k = kHat(); let best = null, bz = -Infinity;
    for (const h of canh.hat) { const [px, py, z] = manK(h.p, h.b || 0), kh = KH() ? kK(h.b || 0) : k; if (Math.hypot(x - px, y - py) <= Math.max(8, (h.r ?? 0.4) * kh) && z > bz) { bz = z; best = h.id; } }
    return best;
  }
  /* hạt kéo được (canh.keo): bắt cả vùng vỏ ngoài của nó, không chỉ hạt nhân nhỏ */
  function trungKeo(e) {
    if (!canh || !canh.keo) return null; const A = canh.hat.find((h) => h.id === canh.keo); if (!A) return null;
    const R = canh.keoR ?? Math.max(A.r || 0.4, ...(canh.vong || []).filter((r) => khoangCach(r.tam, A.p) < 1e-6).map((r) => r.r)), [x, y] = diem(e), [px, py] = man(A.p); /* keoR: kéo cả khối (K5) */
    return Math.hypot(x - px, y - py) <= R * kHat() ? A : null;
  }
  let keo = null, doi = null, xuong = null;
  cv.addEventListener('pointerdown', (e) => {
    xuong = diem(e); const A = trungKeo(e);
    if (A) { const B2 = canh.keoToi ? { p: canh.keoToi } : canh.hat.find((h) => h.id !== canh.keo), a = man(A.p), b = man(B2.p), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; keo = { p: xuong, ux: dx / L, uy: dy / L, L }; cv.setPointerCapture(e.pointerId); return; }
    if (!KH() && zoom > 1.01) { doi = { p: xuong, pan: [...pan] }; cv.setPointerCapture(e.pointerId); }
  });
  cv.addEventListener('pointermove', (e) => {
    const p = diem(e);
    if (keo) { const d = ((p[0] - keo.p[0]) * keo.ux + (p[1] - keo.p[1]) * keo.uy) / Math.max(80, keo.L * 0.9); keo.p = p; hooks.keo && hooks.keo(d); return; }
    if (doi) { pan = gioiHanDoi(doi.pan[0] + p[0] - doi.p[0], doi.pan[1] + p[1] - doi.p[1]); return; }
    cv.style.cursor = trungKeo(e) ? 'grab' : canh && canh.chamDuoc && hit(e) ? 'pointer' : zoom > 1.01 ? 'move' : 'auto';
  });
  cv.addEventListener('pointerup', (e) => { const p = diem(e); if (!keo && xuong && Math.hypot(p[0] - xuong[0], p[1] - xuong[1]) < 6) hooks.bam && hooks.bam(hit(e)); keo = null; doi = null; xuong = null; });
  cv.addEventListener('pointercancel', () => { keo = null; doi = null; xuong = null; });

  let truoc = performance.now();
  function frame(now) { const dt = Math.min(0.1, (now - truoc) / 1000); truoc = now; for (const f of hooks.frame) f(dt); ve(dt); requestAnimationFrame(frame); }
  requestAnimationFrame(frame);

  /* cầu bao: máy lùi NGAY khi mô hình lớn ra (bấm Xếp, bóc lớp), thu lại êm (sửa lỗi 11/12) */
  function theoBao(c) {
    const b = cauBaoChieu(diemCanh(c), c.cam), R = Math.max(3, b.r);
    fitTam = fitTam.map((v, i) => v + (b.c[i] - v) * 0.08);
    const can = R + khoangCach(fitTam, b.c);
    fitR = can > fitR ? can : fitR + (can - fitR) * 0.08;
  }

  const api = {
    canvas: cv,
    ve(c) {
      const kk = (c.khoa || c.kieu) + JSON.stringify(c.cam);
      if (c.khoanh) { if (kk !== khoa) { khoa = kk; zoom = 1; pan = [0, 0]; truc = trucMay(c.cam); if (!c.khoanh.vat.cot) taiTruoc(c.khoanh.vat); } canh = c; return; } /* khoảnh khắc: bố cục chung, không canh cầu bao */
      if (kk !== khoa) { const b = cauBaoChieu(diemCanh(c), c.cam); khoa = kk; fitR = Math.max(3, b.r); fitTam = b.c; zoom = 1; pan = [0, 0]; truc = trucMay(c.cam); }
      else theoBao(c);
      canh = c;
    },
    onKeo(f) { hooks.keo = f; }, onBam(f) { hooks.bam = f; }, onFrame(f) { hooks.frame.push(f); },
    daVe: () => daVe,
    kiemNet() { ve(0, { doNet: true }); return daVe; },
    hatTai: hit, chamTai: e => hooks.bam?.(hit(e)), chieuDiem: manK,
    pxMoiDonVi: () => (KH() ? kK(0) : kHat()),
    /* H16: hạt đã vẽ chiếu ra điểm ảnh sân khấu [{ id, x, y, r, mo }] (khoảnh khắc) */
    hatBong() {
      if (!KH()) return null;
      const mo = new Map(canh.hat.map(h => [h.id, h.mo || 0]));
      return daVe.phu.filter(m => m.loai === 'hat').map(({ id, x, y, r }) => ({ id, x, y, r, mo: mo.get(id) }));
    },
    /* H7: 2D không xoay; đo khung chiếu ở góc mặc định cộng `goc` độ quanh trục đứng (như 3D), mức phóng 100 %.
       Trả { W, H, dia: [[x, y, r]], ok }; kiem_hat.js trừ thêm các tấm nổi. Khoảnh khắc: đo đúng chỗ hạt trong bong bóng */
    khungQuay(goc) {
      if (!canh) return null;
      if (KH()) { const W = host.clientWidth, H = host.clientHeight, dia = api.hatBong().map((h) => [h.x, h.y, h.r, h.id]); return { W, H, dia, bao: [], ok: dia.every(([x, y, r]) => x - r >= -1 && x + r <= W + 1 && y - r >= -1 && y + r <= H + 1), khoanh: true }; } const W = host.clientWidth, H = host.clientHeight, q = khungTrong(), dia = []; let ok = true;
      const t = trucMay({ yaw: (canh.cam.yaw || 0) + goc, pitch: canh.cam.pitch || 0 }), k = kFit(fitR);
      const f = (h) => { const c = chieu([h.p[0] - fitTam[0], h.p[1] - fitTam[1], h.p[2] - fitTam[2]], t); return [q.cx + c[0] * k, q.cy - c[1] * k, (h.r || 0.4) * k]; };
      /* Ở 0° và 100 %, đọc vị trí đã đưa lên canvas. */
      const daChieu = new Map();
      if (!goc && zoom === 1) for (const m of daVe.phu || []) if (m.loai === 'hat') daChieu.set(m.id, [m.x, m.y, m.r]);
      for (const h of canh.hat) { const [x, y, r] = daChieu.get(h.id) || f(h); dia.push([x, y, r, h.id]); if (x - r < -1 || x + r > W + 1 || y - r < -1 || y + r > H + 1) ok = false; }
      /* bao: vỏ electron và nhãn gắn mô hình (cùng tập diemCanh của cầu bao), để H7 đo lệch tâm của cả khối nhìn thấy */
      const bao = [...(canh.vong || []).map((v) => ({ p: v.tam, r: v.r })), ...(canh.chip || []).map((x) => ({ p: x.p, r: 0.6 })), ...(canh.vatTT || []).flatMap(diemVat), ...(canh.fit ? [{ p: canh.fit.c, r: canh.fit.r }] : [])].map(f); /* + vật thao tác, khung cố định (12/12) */
      return { W, H, dia, bao, ok };
    },
    /* H10 (sửa 11/12): vẽ lại không chip; với mỗi loại hạt tìm một hạt có điểm ảnh KHÔNG BỊ CHE bởi món nào vẽ sau nó (que, hạt, electron, vỏ, nét đứt,
       mũi tên, hộp Lewis) và không dính điểm bóng (kit/hat/lay_mau.js chonDiem), rồi đọc ô 3 × 3 điểm ảnh ở đó. Bỏ hạt mờ, hạt có quầng. Trả { el: [r, g, b] } */
    diemMau: {},
    mauHat() {
      if (!canh) return null; ve(0, { chip: false });
      const D2 = S.dpr, W = host.clientWidth, H = host.clientHeight, out = {}, ds = daVe.phu || [];
      api.diemMau = {};
      ds.forEach((m, i) => {
        if (m.loai !== 'hat') return; const h = canh.hat.find((x) => x.id === m.id);
        if (!h || out[h.el] || (h.mo || 0) > 0.4 || h.so || h.sang) return;
        const p = chonDiem({ x: m.x, y: m.y, r: m.r }, ds.slice(i + 1).map((o) => o.hinh).filter(Boolean), { W, H }); if (!p) return;
        /* Chọn đúng tâm điểm ảnh. Ô 3×3 dễ lẫn mép và que khi bán kính chỉ 3–4 px. */
        const le = m.r * D2 < 5 ? 0 : 1, n = 2 * le + 1;
        const d = ctx.getImageData(Math.floor(p[0] * D2) - le, Math.floor(p[1] * D2) - le, n, n).data, s = [0, 0, 0];
        for (let k = 0; k < n * n; k++) for (let j = 0; j < 3; j++) s[j] += d[k * 4 + j];
        out[h.el] = s.map((v) => Math.round(v / (n * n))); api.diemMau[h.el] = { id: h.id, x: Math.round(p[0]), y: Math.round(p[1]) };
      });
      ve(0); return out;
    },
    /* H12: vai của mọi thứ đã vẽ lên sân khấu ở lượt vẽ cuối (nền, bóng, hạt, que, vỏ, electron, nét, mũi tên, Lewis, nhãn, vật thật) */
    vatSan: () => (daVe.vat || []).slice(),
    zoomPct: () => Math.round(zoom * 100), zoomBy(f) { zoom = Math.max(1, Math.min(3, zoom * f)); pan = gioiHanDoi(...pan); },
    zoomReset() { zoom = 1; pan = [0, 0]; }, dragMode: () => (zoom > 1.01 ? 'doi2d' : 'phong2d'),
    /* chất liệu đang dùng (máy kiểm H13): số ảnh Cycles đã tải cho các nguyên tố của cảnh */
    chatLieu() { const els = canh ? [...new Set(canh.hat.map((h) => h.el))] : []; return { chat, mode: '2d', anh: cao ? els.filter((el) => anhCycles(chat, el)).length : 0, can: cao ? els.length : 0, que: cao ? !!anhCycles(chat, 'que') : false }; },
  };
  return api;
}

/* Công thức Lewis: danh sách món [{kh, e, q, ngoac}] hoặc {chung: 2} (cặp góp chung giữa hai kí hiệu). Chấm xếp theo bốn phía, mỗi phía tối đa 2 */
export function veLewis(ctx, mon, cx, cy, P) {
  ctx.save(); const sz = 22; ctx.font = `600 ${sz}px ${FONT}`; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
  const rong = mon.map((m) => (m.chung ? 16 : ctx.measureText(m.kh).width + 30 + (m.ngoac ? 20 : 0) + (m.q ? 10 : 0)));
  const W = rong.reduce((a, b) => a + b, 0) + 24, H = 64;
  ctx.fillStyle = 'rgba(255,255,255,.94)'; ctx.strokeStyle = '#c9d1d7'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(cx - W / 2, cy - H / 2, W, H, 14); ctx.fill(); ctx.stroke();
  ctx.font = `500 11px ${FONT}`; ctx.fillStyle = '#5b6773'; ctx.fillText('Công thức Lewis', cx, cy - H / 2 + 10);
  ctx.font = `600 ${sz}px ${FONT}`;
  let x = cx - W / 2 + 12; const y = cy + 6, cham = (px, py) => { ctx.fillStyle = P.e; ctx.beginPath(); ctx.arc(px, py, 2.6, 0, 2 * Math.PI); ctx.fill(); };
  mon.forEach((m, i) => {
    const wd = rong[i];
    if (m.chung) { for (let k = 0; k < m.chung; k++) cham(x + wd / 2, y - 4 + k * 8); x += wd; return; }
    const tw = ctx.measureText(m.kh).width, mx = x + wd / 2 - (m.q ? 5 : 0);
    if (m.ngoac) { ctx.fillStyle = '#14223a'; ctx.fillText('[', mx - tw / 2 - 18, y); ctx.fillText(']', mx + tw / 2 + 18, y); }
    ctx.fillStyle = '#14223a'; ctx.fillText(m.kh, mx, y);
    if (m.q) { ctx.font = `600 14px ${FONT}`; ctx.fillText(m.q, mx + tw / 2 + (m.ngoac ? 28 : 10), y - 12); ctx.font = `600 ${sz}px ${FONT}`; }
    const phia = [[tw / 2 + 7, 0, 0, 1], [0, -15, 1, 0], [-tw / 2 - 7, 0, 0, 1], [0, 15, 1, 0]], thu = m.thuTu || [0, 1, 2, 3];
    for (let k = 0; k < (m.e || 0); k++) { const s = phia[thu[k % 4]], j = k < 4 ? -1 : 1; cham(mx + s[0] + s[2] * j * 4, y + s[1] + s[3] * j * 4); }
    x += wd;
  });
  ctx.restore();
  return { l: cx - W / 2, t: cy - H / 2, r: cx + W / 2, b: cy + H / 2 };
}
