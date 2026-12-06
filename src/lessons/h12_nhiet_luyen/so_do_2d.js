// SƠ ĐỒ 2D của bài Nhiệt luyện (CHEM12-38) theo LOGIC_FINAL_SA_BAN mục 3b (chủ 04/12 "Làm 12-38 luôn").
// Nền là ẢNH CHIẾU CHÍNH DIỆN render từ chính cảnh 3D của bài (xuat_canh_2d.html dựng cảnh bằng hàm của bài → GLB →
// tools/render_lo_cao_2d.py): lo_dong.webp, lo_mo.webp cùng một máy quay. Mọi toạ độ đọc từ assets/flat/h12_nhiet_luyen/moc_anh.json
// (vùng chạm, neo thẻ, đường chấm khí, mép trong mặt cắt, mức gang/xỉ/mắt gió/mặt liệu, cửa tháo, miệng toa); tệp này KHÔNG gõ toạ độ đồ vật.
// Mã chỉ vẽ phần sống: lớp liệu trong mặt cắt (đổi theo oxide, trôi khi chạy), mũi tên liệu xuống / khí lên, hạt O, giọt gang, lớp gang và xỉ,
// chấm gió nóng và H₂, dòng gang vào toa, lửa mắt gió, chip. Cùng giáo án, cùng mô hình số với 3D; mở mặt cắt là mở thật trên ảnh.
// Bản ghép ảnh kho cũ: &so-do=cu (so_do_2d_cu.js); ảnh tải lỗi cũng rơi về bản cũ (lesson.js báo bằng lời).
import { FLAT_META as META } from '../../flat/bench2d.js';
import { boNhan } from '../../flat/nhan_so_do.js';
import { OXIT, MAU_KHI, TIEP_XUC, TACH_SAN_PHAM, ROT_GANG, coGangLong } from './mo_hinh.js';
import * as CU from './so_do_2d_cu.js';

const THU_MUC = './assets/flat/h12_nhiet_luyen/';
const DUNG_CU = new URLSearchParams(location.search).get('so-do') === 'cu';
let M = null; const IMG = {};
if (!DUNG_CU) {
  try {
    const j = await (await fetch(THU_MUC + 'moc_anh.json')).json();
    await Promise.all(Object.entries(j.images).map(([k, f]) => new Promise((res, rej) => { const i = new Image(); i.onload = () => { IMG[k] = i; res(); }; i.onerror = rej; i.src = THU_MUC + f; })));
    M = j;
  } catch (e) { console.warn('[12-38 2D] ảnh render hoặc moc_anh.json tải lỗi, dùng bản cũ', e); }
}
export const HONG_2D = !DUNG_CU && !M;

const LE = M && M.le ? [M.le[0] * 1000 / M.width, M.le[1] * 1000 / M.width] : [0, 0]; /* lề cảnh của ảnh render, theo đơn vị sơ đồ */
const VW = 1000, VH = 600, FONT = '"IBM Plex Sans", "Segoe UI", system-ui, sans-serif';
const TIM = '#5a3fbf';
const cl = (x) => Math.max(0, Math.min(1, x));
const mix = (a, b, k) => { const p = (h, i) => parseInt(h.slice(1 + 2 * i, 3 + 2 * i), 16); return `rgb(${[0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * k)).join(',')})`; };

/* Mốc đổi từ điểm ảnh render sang đơn vị sơ đồ 1000 × 600 (ảnh render cùng tỉ lệ 5 : 3) */
function mocSoDo(M) {
  const s = VW / M.width, p = (q) => [q[0] * s, q[1] * s], b = (r) => ({ x: r[0] * s, y: r[1] * s, w: (r[2] - r[0]) * s, h: (r[3] - r[1]) * s });
  const P = Object.fromEntries(Object.entries(M.anchors).map(([k, q]) => [k, p(q)]));
  const ong = Object.fromEntries(Object.entries(M.pipes).map(([k, pts]) => [k, pts.slice(0, -1).map(p)])); /* điểm cuối trùng điểm đầu (một vòng chấm) */
  const the = Object.fromEntries(Object.keys(P).filter((k) => k.startsWith('Moc_The_')).map((k) => [k.slice(8), P[k]]));
  const cat = M.cat.map(([y, x0, x1]) => [y * s, x0 * s, x1 * s]); /* từ đỉnh liệu xuống đáy nồi lò */
  const muc = (n) => P['Moc_Muc_' + n][1];
  return { P, ong, the, cat, vung: Object.fromEntries(Object.entries(M.regions).map(([k, r]) => [k, b(r)])),
    y: { dinh: muc('LieuDinh'), lieuDay: muc('LieuDay'), gio: muc('MatGio'), xi: muc('XiMat'), gang: muc('GangMat'), day: muc('GangDay') }, cx: P.Moc_Muc_MatGio[0],
    kx: (P.Moc_Lua_P[0] - P.Moc_Lua_T[0]) / 1.0 /* lửa mắt gió ở x = ±0,5 đơn vị bàn */ };
}

function sceneMoc() {
  const G = mocSoDo(M), S = { k: 1, ox: 0, oy: 0, dpr: 1, last: 0, t: 0, mo: 0 };
  /* độ cao 3D → y trên sơ đồ: ảnh trực giao nên tuyến tính; hai mốc đáy gang và đỉnh liệu, độ cao 3D đọc từ moc_anh.json (muc3d) */
  const h0 = M.muc3d.GangDay, h1 = M.muc3d.LieuDinh, Y = (y3) => G.y.day + ((G.y.dinh - G.y.day) * (y3 - h0)) / (h1 - h0);
  const hang = (py) => { const R = G.cat; let a = R[0]; for (const r of R) if (Math.abs(r[0] - py) < Math.abs(a[0] - py)) a = r; return a; };
  const X3 = (x3) => G.cx + x3 * G.kx;

  let c = null;
  const N = boNhan({ S, ctx: () => c, FONT, META, VW, VH, anNgoai: () => S.zoom > 1.001, bien: () => (S.R ? [(S.R.x - S.ox) / S.k, (S.R.y - S.oy) / S.k, (S.R.x + S.R.w - S.ox) / S.k, (S.R.y + S.R.h - S.oy) / S.k] : [0, 0, VW, VH]) });
  const poly = (pts, color, w, dash) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.strokeStyle = color; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round'; c.setLineDash(dash || []); c.stroke(); c.setLineDash([]); };
  const lenOf = (pts) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
  const at = (pts, d) => { for (let i = 1; i < pts.length; i++) { const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (d <= L) return [pts[i - 1][0] + ((pts[i][0] - pts[i - 1][0]) * d) / (L || 1), pts[i - 1][1] + ((pts[i][1] - pts[i - 1][1]) * d) / (L || 1)]; d -= L; } return pts[pts.length - 1]; };
  const ball = (x, y, r, fill) => { c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fillStyle = fill; c.fill(); c.strokeStyle = fill === MAU_KHI.H2 || fill === MAU_KHI.CO2 ? '#7d8793' : 'rgba(255,255,255,0.85)'; c.lineWidth = 0.8; c.stroke(); };
  /* chấm khí chạy dọc đường ống thật của ảnh (đường lấy từ chính chấm khí của 3D); mã không vẽ thân ống */
  const dongKhi = (pts, mau, on, speed, r = 3.4, gap = 15) => { if (!on || !pts || pts.length < 2) return; const L = lenOf(pts), n = Math.max(3, Math.floor(L / gap)); for (let i = 0; i < n; i++) { const [x, y] = at(pts, ((i / n + S.t * speed) % 1) * L); ball(x, y, r, mau); } };

  /* Nền ngoài khung ảnh (khung sân khấu khác tỉ lệ 5 : 3): màu trung bình dải trên và dải dưới của chính ảnh */
  const nenMau = (() => { const cv = document.createElement('canvas'); cv.width = 40; cv.height = 24; const x = cv.getContext('2d'); x.drawImage(IMG.lo_dong, 0, 0, 40, 24);
    const tb = (y0, y1) => { const d = x.getImageData(0, y0, 40, y1 - y0).data; let r = 0, g = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; } const n = d.length / 4; return `rgb(${Math.round(r / n)},${Math.round(g / n)},${Math.round(b / n)})`; };
    return { tren: tb(0, 2), duoi: tb(22, 24) }; })();

  /* vùng chạm: món nhỏ xét trước (vùng bồn H₂ và lò gió nóng gồm cả ống nối sang lò) */
  const V = G.vung, bh2 = V.bonh2, tBh2 = G.the.bonh2;
  const HIT = { quang: V.quang, than: V.than, cuo: V.cuo, cao: V.cao, lo: V.lo, gio: V.gio,
    bonh2: { x: tBh2[0] - 36, y: bh2.y, w: bh2.x + bh2.w - (tBh2[0] - 36), h: bh2.h } };
  const box = {};

  const stub = (o) => ({ userData: o, visible: true });
  function attach(B) { Object.keys(B.items).forEach((id) => { B.items[id].obj = stub({ set() {} }); }); }

  /* E12 (GUIDE_SA_BAN 3b): ô So các lượt của khung MIX dán góc dưới phải sân khấu, bộ máy không chừa chỗ cho nó; sa bàn tự vẽ phải tự tránh.
     Đo hộp của ô (8 khung một lần) theo đơn vị cảnh, khai làm vùng cấm của bộ nhãn: thẻ tên, chip kết quả dời ra khỏi ô (kiểm 04/12: thẻ Bồn H₂, Toa bị ô che sau lượt đầu) */
  let soDem = 0, soHop = null;
  function tamSo() {
    if (soDem++ % 8) return soHop; soHop = null;
    const o = document.querySelector('.mx-so:not([hidden])'), cv = c.canvas; if (!o || !cv) return null;
    const r = o.getBoundingClientRect(), q = cv.getBoundingClientRect(); if (!r.width || !q.width) return null;
    const kx = cv.width / q.width, X = (v) => ((v - q.left) * kx - S.ox) / S.k, Y = (v) => ((v - q.top) * kx - S.oy) / S.k, m = 6 / S.k;
    soHop = [X(r.left) - m, Y(r.top) - m, X(r.right) - X(r.left) + 2 * m, Y(r.bottom) - Y(r.top) + 2 * m]; return soHop;
  }
  function draw(ctx, B, R, info) {
    c = ctx; const dt = Math.min(0.05, Math.max(0, info.t - S.last)); S.last = info.t; S.t += dt; S.dpr = info.dpr || 1; S.R = info.vis || R; S.zoom = info.zoom || 1; /* phần đang thấy (khung phóng 5.20 lớn hơn): chip và vùng cấm đặt trong đây */
    const k = (S.k = Math.min(R.w / VW, R.h / VH)); S.ox = R.x + (R.w - VW * k) / 2; S.oy = R.y + (R.h - VH * k) / 2;
    c.fillStyle = nenMau.tren; c.fillRect(R.x, R.y, R.w, R.h / 2); c.fillStyle = nenMau.duoi; c.fillRect(R.x, R.y + R.h / 2, R.w, R.h / 2);
    c.save(); c.setTransform(k, 0, 0, k, S.ox, S.oy); N.batDau(); const ve = (S.ve = { chip: [] }), chip = (t, x, y, o) => { ve.chip.push(t); return N.chip(t, x, y, o); };
    { const so = tamSo(); if (so) N.vung('o_so_cac_luot', ...so); ve.oSo = so; }
    const D = B.data, run = !!D.live, p = D.prog || 0, buoc = B.opts.step, th = buoc === 1 || buoc === 2;
    const nm = (id) => B.shown[id] ?? (B.items[id] && B.items[id].spec && B.items[id].spec.tag) ?? id; /* F2 (mục 3b.6): chữ thẻ lấy đúng chữ 3D đang hiện */
    /* mở lò dần như 3D (1,2 giây) */
    const dich = D.cut ? 1 : 0; if (S.mo !== dich) S.mo = dich > S.mo ? Math.min(1, S.mo + dt / 1.2) : Math.max(0, S.mo - dt / 1.2); const mo = S.mo, moXong = mo > 0.98;
    const kq = run ? D.live.r : B.opts.kq2d || null, toi = !run || p >= TACH_SAN_PHAM, coKL = !!(kq && kq.ran) && toi, coXi = !!(kq && kq.xi) && toi;
    const oxit = D.oxit || 'Fe2O3', khu = D.khu || 'none', mKL = (kq && kq.mauKL) || '#ff9a3c';

    /* ẢNH NỀN: lò đóng; mở mặt cắt thì ảnh lò mở hiện dần (cùng máy quay nên chồng khít) */
    /* ảnh render có lề cảnh thật mỗi bên (moc_anh.json `le`, tools/render_lo_cao_2d.py LE): khung sân khấu khác tỉ lệ 5 : 3 vẫn thấy cỏ, đường, trời tới mép;
       không kéo dãn cột mép ảnh nữa (ra dải sọc, chủ gửi ảnh 04/12). Ngoài cả lề thì là màu nền trung bình đã tô ở trên */
    const nen = (I) => c.drawImage(I, -LE[0], -LE[1], VW + 2 * LE[0], VH + 2 * LE[1]);
    nen(IMG.lo_dong);
    if (mo > 0.01) { c.globalAlpha = mo; nen(IMG.lo_mo); c.globalAlpha = 1; }
    ['lo', 'gio', 'quang', 'than', 'cuo', 'cao', 'toa', 'nhaduc'].forEach((id) => { const v = V[id]; if (v) N.vung(id, v.x, v.y, v.w, v.h); });
    N.vung('bonh2', HIT.bonh2.x, HIT.bonh2.y, HIT.bonh2.w, HIT.bonh2.h);
    Object.assign(box, HIT);

    /* chấm gió nóng: lò gió nóng sang vành ống gió; chấm H₂: bồn H₂ vào đường gió (cùng đường chấm của 3D) */
    dongKhi(G.ong.gio, MAU_KHI.gio, run, 0.35);
    dongKhi(G.ong.h2, MAU_KHI.H2, run && khu === 'H2', 0.3, 3);
    Object.assign(ve, { oxit, khu, cut: !!D.cut, mo, run, p, kq: kq && { ran: kq.ran, day: kq.day, khiDinh: kq.khiDinh, xi: kq.xi, mauKL: kq.mauKL }, gio: run, h2: run && khu === 'H2' });

    /* MẶT CẮT: lớp liệu (oxide đang nạp xen than cốc khi có than cốc) trong vùng mặt liệu của 3D; gang và xỉ ở nồi lò theo kết quả */
    if (mo > 0.01) {
      c.globalAlpha = mo;
      const MAU_LIEU = { Fe2O3: '#7d3a22', CuO: '#232120', CaO: '#e3dfd4' }, mLieu = MAU_LIEU[oxit] || MAU_LIEU.Fe2O3, coThan = khu === 'CO';
      const R0 = G.cat, H = G.y.lieuDay - G.y.dinh, band = H * 0.07, off = run ? (S.t * 9) % (band * 2) : 0;
      for (let i = 0; i < R0.length - 1; i++) {
        const [y0, x0, x1] = R0[i], y1 = R0[i + 1][0], py = (y0 + y1) / 2; let col = null;
        if (py <= G.y.lieuDay) col = coThan && Math.floor((py - G.y.dinh + off) / band) % 2 ? '#2e3033' : mLieu;
        else if (coKL && py > G.y.gang) col = mKL;
        else if (coXi && py > G.y.xi && py <= G.y.gang) col = '#b8985d';
        if (col) { c.fillStyle = col; c.fillRect(x0, y0, x1 - x0, y1 - y0 + 0.6); if (py <= G.y.lieuDay) { ve.lieu = mLieu; if (col === '#2e3033') ve.than = true; } else if (col === mKL) ve.gang = mKL; else ve.xi = true; }
      }
      c.globalAlpha = 1;
      if (run && moXong) {
        /* lửa mắt gió */
        c.save(); c.globalAlpha = 0.75 + Math.sin(S.t * 17) * 0.1; ['Moc_Lua_T', 'Moc_Lua_P'].forEach((n) => { const [x, y] = G.P[n], g = c.createRadialGradient(x, y, 2, x, y, 16); g.addColorStop(0, '#fff2b0'); g.addColorStop(1, 'rgba(255,170,60,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 16, 0, 6.2832); c.fill(); }); c.restore();
        /* liệu đi xuống (trái), khí đi lên (phải): cùng nhịp và cùng độ cao như dấu chạy của 3D */
        const giua = MAU_KHI[khu] || MAU_KHI.gio, ra = !kq?.ran ? giua : khu === 'CO' ? MAU_KHI.CO2 : MAU_KHI.H2O, yTach = Y(2.77);
        for (let i = 0; i < 3; i++) {
          const u = (i / 3 + p * 1.45) % 1;
          [[1, 4.24 - u * 2.5, '#ffca71', -1], [-1, 1.42 + u * 2.8, null, 1]].forEach(([dir, y3, mau, ben]) => {
            const y = Y(y3), r = hang(y), hw = (r[2] - r[1]) / 2, x = G.cx + ben * 0.49 * (hw + 0.08 * G.kx), color = mau || (p >= TACH_SAN_PHAM && y < yTach ? ra : giua);
            poly([[x, y - dir * 7], [x, y + dir * 7]], color, 3.6); poly([[x - 5, y + dir * 2], [x, y + dir * 7], [x + 5, y + dir * 2]], color, 3.6);
          });
        }
        if (kq?.ran && p >= TIEP_XUC && p < TACH_SAN_PHAM) { const q = ((p - TIEP_XUC) * 7) % 1; ball(X3(-0.34 + 0.67 * q), Y(2.85 + 0.2 * Math.sin(Math.PI * q)), 4.5, '#ff535c'); }
        ve.lua = ve.muiTen = true; if (kq?.ran && p >= TIEP_XUC && p < TACH_SAN_PHAM) ve.hatO = true; if (coKL && khu === 'CO') ve.giot = true;
        if (coKL && khu === 'CO') for (let i = 0; i < 8; i++) { const u = (i / 8 + S.t * 0.6) % 1, y = Y(1.45 - u), r = hang(y), hw = (r[2] - r[1]) / 2; ball(G.cx + (((i * 0.41) % 1) - 0.5) * 1.2 * hw, y, 2.8, mKL); }
      }
      /* vùng chạm lớp xỉ, lớp gang (chỉ khi mặt cắt mở, như 3D) */
      const rX = hang((G.y.xi + G.y.gang) / 2), rG = hang((G.y.gang + G.y.day) / 2);
      box.xi = moXong ? { x: rX[1], y: G.y.xi, w: rX[2] - rX[1], h: G.y.gang - G.y.xi } : null;
      box.gang = moXong ? { x: rG[1], y: G.y.gang, w: rG[2] - rG[1], h: G.y.day - G.y.gang + 2 } : null;
      const xT = Math.min(rX[1], rG[1]);
      if (coKL && !th && moXong) { const yX = (G.y.xi + G.y.gang) / 2, yG = (G.y.gang + G.y.day) / 2, tX = nm('xi'), tG = nm('gang'), dX = N.chipDo(tX), dG = N.chipDo(tG);
        chip(tX, xT - 14 - dX.w / 2, yX, { moc: [rX[1] + 5, yX] }); chip(tG, xT - 14 - dG.w / 2, yG, { huong: 1, moc: [rG[1] + 5, yG], line: D.chon === 'gang' ? '#2fbf71' : '#c9d1d7' }); }
      if (th && kq && toi && moXong) { const t1 = `Đáy lò: ${kq.day}`, yD = (G.y.xi + G.y.day) / 2, d1 = N.chipDo(t1); chip(t1, xT - 14 - d1.w / 2, yD, { huong: 1, moc: [rG[1] + 5, yD], line: kq.ran ? mKL : undefined });
        const t2 = `Khí ra: ${kq.khiDinh}`, d2 = N.chipDo(t2), rT = G.cat[0]; chip(t2, V.lo.x + V.lo.w + 10 + d2.w / 2, rT[0] + 6, { moc: [rT[2] - 4, rT[0] + 4] }); }
    } else { box.xi = box.gang = null; }

    /* dòng gang theo máng tháo vào miệng toa */
    if (run && p >= ROT_GANG && coGangLong({ oxit, khu }, kq)) { const a = G.P.Moc_CuaThaoCoDinh, b = G.P.Moc_LongMiengRot; poly([a, b], kq.mauKL, 3.2); ve.dongGang = true; }

    /* THẺ TÊN: chữ của 3D, đặt ở neo thẻ của 3D; viền tím = đang nạp (phần Tiến hành) */
    const chon = (o) => (th && oxit === o ? TIM : undefined), T = G.the;
    /* Bồn H₂, Toa (kiểm chạm 04/12): neo thẻ 3D rơi vào chỗ 2D không đặt được (bồn: thân lò gió nóng; toa: giữa thân toa, đặt lên trên thì chạm hộp bồn).
       Bộ nhãn phải dời và nhớ chỗ dời, thẻ có lúc cách món gần 300 px. Đặt neo vào chỗ trống hẳn, cố định: Bồn H₂ hai dòng sát cạnh phải bồn (một dòng không vừa
       tới mép ảnh ở 1440), thấp hơn đáy hộp lò gió nóng; Toa ngay dưới toa */
    const hai = (id) => nm(id).replace(' · ', '\n');
    const NEO = {
      bonh2: () => { const v = V.bonh2, g = V.gio, d = N.chipDo(hai('bonh2')); return [v.x + v.w + 4 + d.w / 2, Math.max(v.y + v.h - d.h / 2 - 8, g ? g.y + g.h + d.h / 2 + 3 : 0)]; },
      toa: () => { const v = V.toa, d = N.chipDo(nm('toa')); if (!v) return null; const day = S.R ? (S.R.y + S.R.h - S.oy) / S.k : VH; /* khung hẹp: dưới toa là mép sân khấu thì đặt sát cạnh phải toa */
        return v.y + v.h + 4 + d.h <= day - 3 ? [v.x + v.w / 2, v.y + v.h + 4 + d.h / 2] : [v.x + v.w + 4 + d.w / 2, v.y + v.h / 2]; },
    };
    const CHU = { bonh2: hai };
    /* Luật chung (kiểm chạm 04/12): neo thẻ 3D rơi vào giữa hộp món của chính nó (ảnh trực giao nhìn ngang, đỉnh món 3D chiếu xuống giữa thân) thì
       thẻ không đặt được ở neo, bộ nhãn dời đi và chỗ dời tuỳ khung trước (thẻ Lò gió nóng lúc trên ba lò, lúc nhảy lên đỉnh lò cao). Đặt ngay trên hộp món,
       đúng chỗ 3D (thẻ 3D ở trên đỉnh món) */
    const trenHop = (id) => { const v = V[id], t = T[id]; if (!v || !t || t[0] < v.x || t[0] > v.x + v.w || t[1] < v.y || t[1] > v.y + v.h) return null; return [t[0], v.y - N.chipDo(nm(id)).h / 2 - 4]; };
    const the = (id, line) => { const n = (V[id] && NEO[id]?.()) || trenHop(id) || T[id]; if (n) chip(CHU[id] ? CHU[id](id) : nm(id), n[0], n[1], { line, hop: V[id] ? [V[id].x, V[id].y, V[id].x + V[id].w, V[id].y + V[id].h] : null }); };
    the('quang', chon('Fe2O3')); the('than', th && khu === 'CO' ? TIM : undefined); the('cuo', chon('CuO')); the('cao', chon('CaO'));
    the('lo'); the('gio', run ? '#e07b2a' : '#c9d1d7'); the('bonh2', th && khu === 'H2' ? TIM : undefined); the('toa'); the('cau'); /* 3D cũng hiện thẻ Cầu nạp liệu (F2) */
    N.ghi('12-38 lò cao'); c.restore();
  }
  function hit(sx, sy) {
    const x = (sx - S.ox) / S.k, y = (sy - S.oy) / S.k;
    const ds = Object.entries(box).filter(([, b]) => b && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h).sort((a, b) => a[1].w * a[1].h - b[1].w * b[1].h);
    return ds.length ? ds[0][0] : null;
  }
  /* Tự kiểm cho bộ thao tác (kiem_cham.html): điểm chạm của từng món tính bằng điểm ảnh canvas, và những gì khung vừa vẽ */
  window.__kiemCanh2d = {
    diem: (id) => { const b = box[id]; return b ? [S.ox + (b.x + b.w / 2) * S.k, S.oy + (b.y + b.h / 2) * S.k] : null; },
    ve: () => S.ve, R: () => S.R && { x: S.R.x, y: S.R.y, w: S.R.w, h: S.R.h, ox: S.ox, oy: S.oy, k: S.k }, vung: () => Object.fromEntries(Object.entries(box).filter(([, b]) => b).map(([k, b]) => [k, [b.x, b.y, b.w, b.h]])),
  };
  return { attach, draw, hit };
}

// Khai báo cho mode 2D: gắn cảnh tự vẽ vào bàn. Mở mặt cắt là việc thật ở 2D như 3D (chủ 30/11).
const decl2d = (decl) => ({ ...decl, benches: decl.benches.map((b) => ({ ...b, island: false, scene2d: sceneMoc() })) });
export const declaration2d = M ? decl2d : CU.declaration2d;
