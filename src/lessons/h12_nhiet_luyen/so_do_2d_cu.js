// BẢN CŨ (ghép ảnh kho LAB-014/016), giữ làm dự phòng và để so: index.html?bai=CHEM12-38&mode=2d&so-do=cu. Bản mặc định từ 04/12 là so_do_2d.js (ảnh render từ cảnh 3D, LOGIC_FINAL_SA_BAN 3b).
// SƠ ĐỒ PHẲNG (mode 2D) của bài Nhiệt luyện (CHEM12-38): hai "cảnh tự vẽ" trên bộ máy 2D (flat/labset2d.js: scene2d = { attach, draw, hit }).
// LUẬT ĐỒ VẬT THẬT (DEFINE_SAP_XEP_BAN.md 7.2): bình khí, lò ống, đống oxide, bình rửa khí, đèn đốt (kho LAB-014) và lò cao, lò gió nóng, băng tải, bãi quặng, bãi than cốc,
// toa chở gang (kho LAB-016) là ẢNH. Mã chỉ vẽ phần sống: ống dẫn và chấm khí, mẫu đổi màu trong ống nung, nước vôi đục, lửa, lớp liệu, gió nóng, CO, giọt gang, gang và xỉ trong ô cắt.
import { FLAT_IMG as IM, FLAT_META as META } from '../../flat/bench2d.js';
import { boNhan } from '../../flat/nhan_so_do.js';
import { OXIT, MAU_KHI, TIEP_XUC, TACH_SAN_PHAM, ROT_GANG, coGangLong } from './mo_hinh.js';

const VW = 1000, VH = 600, FONT = '"IBM Plex Sans", "Segoe UI", system-ui, sans-serif';
const COL = { ink: '#14223a', muted: '#5d6675', rubber: '#7a3a30', steel: '#8b949c', bench: '#d9dde2', benchEdge: '#b9c0c8', ground: '#e4e1da', rail: '#7d8288' };
const cl = (x) => Math.max(0, Math.min(1, x));
const mix = (a, b, k) => { const p = (h, i) => parseInt(h.slice(1 + 2 * i, 3 + 2 * i), 16); return `rgb(${[0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * k)).join(',')})`; };

function khung() {
  const S = { k: 1, ox: 0, oy: 0, dpr: 1, last: 0, t: 0, box: {} };
  let c = null;
  const rr = (x, y, w, h, r, fill, stroke, lw = 1.4) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } };
  const tx = (s, x, y, { size = 14, weight = 500, color = COL.ink, align = 'center', max } = {}) => { size = Math.max(size, (11 * S.dpr) / S.k); c.font = `${weight} ${size}px ${FONT}`; c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = color; c.fillText(s, x, y, max); };
  /* chữ trên cảnh: MỘT kiểu chip, không đè đồ vật, tự kiểm bằng __kiemChu() (flat/nhan_so_do.js, luật chủ 30/11) */
  const N = boNhan({ S, ctx: () => c, FONT, META, VW, VH, bien: () => (S.R ? [(S.R.x - S.ox) / S.k, 0, (S.R.x + S.R.w - S.ox) / S.k, VH] : [0, 0, VW, VH]) }), chip = N.chip, chipDo = N.chipDo, vung = N.vung;
  const poly = (pts, color, w, dash) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.strokeStyle = color; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round'; c.setLineDash(dash || []); c.stroke(); c.setLineDash([]); };
  const lenOf = (pts) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
  const at = (pts, d) => { for (let i = 1; i < pts.length; i++) { const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (d <= L) return [pts[i - 1][0] + ((pts[i][0] - pts[i - 1][0]) * d) / L, pts[i - 1][1] + ((pts[i][1] - pts[i - 1][1]) * d) / L]; d -= L; } return pts[pts.length - 1]; };
  const ball = (x, y, r, fill) => { c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fillStyle = fill; c.fill(); if (fill === MAU_KHI.H2 || fill === MAU_KHI.CO2) { c.strokeStyle = '#7d8793'; c.lineWidth = 0.8; c.stroke(); } };
  // ảnh kho: canh giữa x, đáy tại bottom; ảnh kính (nền xám 50%) trộn hard-light như bàn 2D chung
  const pic = (key, cx, bottom, { w, h, glass = false, draw = true, dam = 1 } = {}) => {
    const im = IM[key], m = META[key]; if (!im || !m) return null;
    const L = m.left ?? 0, Tp = m.top ?? 0, R = m.right ?? m.w, B = m.bottom ?? m.h, sw = R - L, sh = B - Tp, k = w && h ? Math.min(w / sw, h / sh) : w ? w / sw : h / sh, dw = sw * k, dh = sh * k, x = cx - dw / 2, y = bottom - dh;
    /* draw:false chỉ trả khung (để vẽ chất lỏng TRƯỚC rồi phủ kính lên); dam = số lớp kính: nền sân khấu sáng làm kính hard-light nhạt đi, phủ 2 lớp cho rõ viền */
    if (draw) { if (glass) { c.save(); c.globalCompositeOperation = 'hard-light'; }
      for (let i = 0; i < (glass ? dam : 1); i++) c.drawImage(im, L, Tp, sw, sh, x, y, dw, dh); if (glass) c.restore(); N.anh(key, x, y, k, L, Tp, dw, dh); }
    return { x, y, w: dw, h: dh, k, L, T: Tp };
  };
  // dòng chấm khí chạy theo đường ống: màu do hàm mauOf(i)
  const dongKhi = (pts, mauOf, on, speed, r = 4.2, n = 14) => { if (!on) return; const L = lenOf(pts); for (let i = 0; i < n; i++) { const d = ((i / n + S.t * speed) % 1) * L, [x, y] = at(pts, d); const m = mauOf(i); if (m) ball(x, y, r, m); } };
  const begin = (ctx, R, info) => { c = ctx; const dt = Math.min(0.05, Math.max(0, info.t - S.last)); S.last = info.t; S.t += dt; S.dpr = info.dpr || 1; S.R = R; const k = (S.k = Math.min(R.w / VW, R.h / VH)); S.ox = R.x + (R.w - VW * k) / 2; S.oy = R.y + (R.h - VH * k) / 2; c.fillStyle = '#eef1f5'; c.fillRect(R.x, R.y, R.w, R.h); c.save(); c.setTransform(k, 0, 0, k, S.ox, S.oy); N.batDau(); return dt; };
  const end = (ten) => { if (ten) N.ghi(ten); c.restore(); };
  const hitBox = (sx, sy) => { const x = (sx - S.ox) / S.k, y = (sy - S.oy) / S.k; return Object.keys(S.box).find((id) => { const [bx, by, bw, bh] = S.box[id]; return x >= bx && x <= bx + bw && y >= by && y <= by + bh; }) || null; };
  return { S, get c() { return c; }, rr, tx, chip, chipDo, vung, poly, pic, dongKhi, ball, begin, end, hitBox, at, lenOf };
}

// Bàn lò ống cũ (Tiến hành trong phòng lab) đã bỏ 30/11: thí nghiệm làm ngay trên lò cao. Bản cũ: SSD truoc_lo_cao_thi_nghiem_3011/so_do_2d.js.

function sceneLoCao() {
  const K = khung(), S = K.S;
  const stub = (o) => ({ userData: o, visible: true });
  function attach(B) { Object.keys(B.items).forEach((id) => { B.items[id].obj = stub({ set() {} }); }); }
  function draw(ctx, B, R, info) {
    const dt = K.begin(ctx, R, info), c = K.c, D = B.data, run = !!D.live, p = D.prog || 0, buoc = B.opts.step, th = buoc === 1 || buoc === 2;
    /* mở lò dần như 3D: vỏ thép phủ cửa cắt rút từ trên xuống trong khoảng 1,2 giây */
    const dich = D.cut ? 1 : 0; S.mo = S.mo ?? dich; if (S.mo !== dich) S.mo = dich > S.mo ? Math.min(1, S.mo + dt / 1.2) : Math.max(0, S.mo - dt / 1.2); const mo = S.mo;
    /* kết quả đang hiện do lesson.js tính (cùng với 3D): lượt đang chạy, lượt đã ghi khớp cài đặt, hoặc vòng chạy quặng sắt + than cốc ở Vận dụng */
    const kq = run ? D.live.r : B.opts.kq2d || null, toi = !run || p >= TACH_SAN_PHAM, coKL = !!(kq && kq.ran) && toi, coXi = !!(kq && kq.xi) && toi;
    const oxit = D.oxit || 'Fe2O3', khu = D.khu || 'none', TIM = '#5a3fbf';
    K.rr(0, 520, VW, 80, 0, COL.ground); K.rr(0, 520, VW, 2, 0, '#c9c3b8');
    // đường ray tháo gang
    K.rr(560, 578, 440, 6, 0, '#9a948a'); [574, 586].forEach((y) => K.rr(560, y, 440, 2, 0, COL.rail));
    // bãi liệu, băng tải
    const quang = K.pic('ore_stockpile', 95, 520, { w: 170 }), than = K.pic('coke_stockpile', 270, 520, { w: 150 });
    const bt = K.pic('belt_conveyor', 300, 455, { w: 330 });
    /* bãi CuO và CaO ở hàng trước (ảnh kho, cùng loại ảnh đống bột của bài); viền tím = đang nạp (chỉ ở phần Tiến hành) */
    const cuo = K.pic('cuo_pile', 70, 574, { w: 96 }), cao = K.pic('cao_pile', 185, 574, { w: 96 });
    const chon = (o) => (th && oxit === o ? TIM : undefined);
    if (quang) { S.box.quang = [quang.x, quang.y, quang.w, quang.h]; K.chip('Quặng sắt (Fe₂O₃)', 95, quang.y - 14, { line: chon('Fe2O3') }); }
    if (than) { S.box.than = [than.x, than.y, than.w, than.h]; K.chip(th ? `Than cốc · ${khu === 'CO' ? 'đang nạp' : 'không nạp'}` : 'Than cốc', 270, than.y - 14, { line: th && khu === 'CO' ? TIM : undefined }); }
    if (cuo) { S.box.cuo = [cuo.x, cuo.y - 6, cuo.w, cuo.h + 6]; K.chip('CuO', cuo.x + cuo.w / 2, cuo.y - 10, { line: chon('CuO') }); }
    if (cao) { S.box.cao = [cao.x, cao.y - 6, cao.w, cao.h + 6]; K.chip('CaO', cao.x + cao.w / 2, cao.y - 10, { line: chon('CaO') }); }
    // lò gió nóng (phía sau, bên phải)
    const st = [780, 865, 950].map((x) => K.pic('hot_blast_stove', x, 520, { h: 330 }));
    if (st[1]) { S.box.gio = [st[0].x, st[0].y, st[2].x + st[2].w - st[0].x, st[0].h]; K.chip(`Lò gió nóng · ${run ? 'đang thổi gió' : 'nghỉ'}`, 865, st[0].y - 14, { line: run ? '#e07b2a' : '#c9d1d7' }); }
    // lò cao
    const lo = K.pic('blast_furnace', 560, 520, { h: 430 }); if (!lo) { K.end(); return; }
    S.box.lo = [lo.x, lo.y, lo.w, lo.h]; K.chip(th ? `Lò cao · liệu ${OXIT[oxit].ten}` : 'Lò cao', lo.x + lo.w / 2, lo.y - 12);
    const m = META.blast_furnace, X = (px) => lo.x + (px - lo.L) * lo.k, Y = (py) => lo.y + (py - lo.T) * lo.k, rows = m.win || [];
    // ống gió nóng: từ lò gió nóng sang vành ống gió của lò cao (code vẽ ống, ảnh có sẵn vành ống gió)
    const yGio = Y(m.top + (m.bottom - m.top) * 0.795), pG = [[st[0] ? st[0].x + st[0].w * 0.2 : 740, st[0] ? st[0].y + st[0].h * 0.55 : 340], [700, st[0] ? st[0].y + st[0].h * 0.55 : 340], [lo.x + lo.w - 8, yGio]];
    K.poly(pG, '#8a7f74', 9); K.dongKhi(pG, () => MAU_KHI.gio, run, 0.45, 3.8, 12);
    /* bồn H₂ (ảnh bình H₂ của kho) giữa lò cao và lò gió nóng, ống nhập vào đường gió nóng ngay trước mắt gió */
    const h2 = K.pic('gas_cyl_h2', 700, 520, { h: 104 });
    if (h2) { S.box.bonh2 = [h2.x - 10, h2.y, h2.w + 20, h2.h]; const pH = [[h2.x + h2.w / 2, h2.y + 4], [h2.x + h2.w / 2, yGio - 26], [lo.x + lo.w - 20, yGio - 26], [lo.x + lo.w - 20, yGio - 6]];
      K.poly(pH, '#8b949c', 4); K.dongKhi(pH, () => MAU_KHI.H2, run && khu === 'H2', 0.5, 3, 8);
      K.chip(`Bồn H₂ · van ${khu === 'H2' ? 'mở' : 'đóng'}`, h2.x + h2.w / 2, h2.y - 14, { line: th && khu === 'H2' ? TIM : undefined }); }
    // cầu nối băng tải lên đỉnh lò (khung thép vẽ bằng mã)
    if (bt) { const a = [bt.x + bt.w * 0.97, bt.y + bt.h * 0.06], b = [lo.x + lo.w * 0.38, lo.y + lo.h * 0.12]; K.poly([a, b], '#5d646b', 6); K.poly([[a[0], a[1] + 6], [b[0], b[1] + 6]], '#8b949c', 2); }
    // Ô CẮT: lớp liệu xen kẽ (đi xuống khi lò chạy), vùng nóng dưới bụng lò, gió nóng ở mắt gió, gang (dưới) và xỉ (trên) ở nồi lò
    if (rows.length) {
      const y0 = rows[0][0], y1 = rows.at(-1)[0], H = y1 - y0, band = H * 0.055, off = run ? (S.t * 18) % (band * 2) : 0;
      const yXi = y1 - H * 0.115, yGang = y1 - H * 0.06, yNong = y1 - H * 0.36, coGang = coKL;
      /* lớp liệu: dải oxide đang nạp xen dải than cốc khi có than cốc, chỉ oxide khi thổi H₂ hoặc chỉ gió nóng; đáy lò: kim loại lỏng (màu theo kim loại) và xỉ theo kết quả */
      const MAU_LIEU = { Fe2O3: '#7d3a22', CuO: '#232120', CaO: '#e3dfd4' }, mLieu = MAU_LIEU[oxit] || MAU_LIEU.Fe2O3, coThan = khu === 'CO', mKL = (kq && kq.mauKL) || '#ff9a3c';
      rows.forEach(([py, x0, x1]) => {
        const sy = Y(py), sx = X(x0), sw = (x1 - x0) * lo.k, rh = 3 * lo.k + 0.6;
        let col;
        if (coKL && py > yGang) col = mKL; else if (coXi && py > yXi) col = '#b8985d';
        else if (py > yNong) col = mix('#3a2a22', '#a33a10', cl((py - yNong) / (yXi - yNong)) * (run ? 1 : 0.6));
        else col = coThan && Math.floor((py - y0 + off) / band) % 2 ? '#2e3033' : mLieu;
        if ((py - y0) / H > mo) col = Math.floor((py - y0) / (H * 0.12)) % 2 ? '#5a6168' : '#636b72'; /* phần cửa chưa mở: vỏ thép lò (các vành thép) */
        c.fillStyle = col; c.fillRect(sx, sy, sw, rh);
      });
      if (mo > 0 && mo < 1) { const ry = rows.reduce((a, b) => (Math.abs(b[0] - (y0 + H * mo)) < Math.abs(a[0] - (y0 + H * mo)) ? b : a)); c.fillStyle = '#e8edf2'; c.fillRect(X(ry[1]), Y(ry[0]) - 1, (ry[2] - ry[1]) * lo.k, 2.5); } /* mép vỏ đang rút */
      const moXong = mo > 0.98;
      // vạch hạt nhỏ cho lớp liệu
      // gió nóng ở mắt gió: hai đốm sáng
      const rG = rows.find((r) => r[0] >= y1 - H * 0.2) || rows.at(-1);
      if (run && moXong) { c.save(); c.globalAlpha = 0.75 + Math.sin(S.t * 17) * 0.1; [X(rG[1]) + 10, X(rG[2]) - 10].forEach((x) => { const g = c.createRadialGradient(x, Y(rG[0]), 2, x, Y(rG[0]), 18); g.addColorStop(0, '#fff2b0'); g.addColorStop(1, 'rgba(255,170,60,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, Y(rG[0]), 18, 0, 6.2832); c.fill(); }); c.restore(); }
      const giua = MAU_KHI[khu] || MAU_KHI.gio;
      const ra = !kq?.ran ? giua : khu === 'CO' ? MAU_KHI.CO2 : MAU_KHI.H2O;
      if (run && moXong) {
        const rowAt = (py) => rows.reduce((a,b) => Math.abs(b[0]-py) < Math.abs(a[0]-py) ? b : a);
        for (let i=0;i<3;i++) {
          const u = (i/3+p*1.45)%1;
          for (const dir of [1,-1]) {
            const py = y0 + H*(.11+.63*(dir===1?u:1-u)), row = rowAt(py);
            const x = X(row[1]+(row[2]-row[1])*(dir===1?.25:.75)), y = Y(py);
            const color = dir===1 ? '#ffca71' : p>=TACH_SAN_PHAM && py<y0+H*.49 ? ra : giua;
            K.poly([[x,y-dir*8],[x,y+dir*8]],color,4.2);
            K.poly([[x-6,y+dir*2],[x,y+dir*8],[x+6,y+dir*2]],color,4.2);
          }
        }
        if (kq?.ran && p >= TIEP_XUC && p < TACH_SAN_PHAM) {
          const py=y0+H*.45, row=rowAt(py), q=((p-TIEP_XUC)*7)%1;
          K.ball(X(row[1]+(row[2]-row[1])*(.23+.55*q)),Y(py)-7*Math.sin(Math.PI*q),5,'#ff535c');
        }
        if (coKL && khu === 'CO') for (let i=0;i<8;i++) {
          const u=(i/8+S.t*.6)%1, py=yNong+u*(yXi-yNong), row=rowAt(py);
          K.ball(X(row[1]+(row[2]-row[1])*(((i*.41)%1)*.6+.2)),Y(py),3,mKL);
        }
      }
      const rX = rows.find((r) => r[0] >= yXi) || rows.at(-1), rGa = rows.find((r) => r[0] >= yGang) || rows.at(-1);
      S.box.xi = [X(rX[1]), Y(yXi), (rX[2] - rX[1]) * lo.k, Y(yGang) - Y(yXi)]; S.box.gang = [X(rGa[1]), Y(yGang), (rGa[2] - rGa[1]) * lo.k, Y(y1) - Y(yGang) + 3];
      /* nhãn hai lớp đặt bên TRÁI nồi lò (bên phải là máng tháo và toa chở gang), lớp gang luôn dưới lớp xỉ ít nhất một chiều cao chip */
      /* nhãn hai lớp: muốn đặt bên trái nồi lò ngang lớp đó, nét gióng chỉ vào lớp; vướng băng tải hay chân lò thì bộ nhãn tự dời */
      if (coGang && !th && moXong) { const yX = (Y(yXi) + Y(yGang)) / 2, yG = (Y(yGang) + Y(y1)) / 2, dX = K.chipDo('Lớp xỉ'), dG = K.chipDo('Lớp gang');
        K.chip('Lớp xỉ', X(rX[1]) - 14 - dX.w / 2, yX, { moc: [X(rX[1]) + 6, yX] }); K.chip('Lớp gang', X(rGa[1]) - 14 - dG.w / 2, yG, { huong: 1, moc: [X(rGa[1]) + 6, yG], line: D.chon === 'gang' ? '#2fbf71' : '#c9d1d7' }); }
      /* Tiến hành: một chip kết quả đáy lò bên trái nồi lò, gióng vào đáy; một chip khí ra ở đỉnh lò */
      if (th && kq && toi && moXong) { const t1 = `Đáy lò: ${kq.day}`, yD = (Y(yXi) + Y(y1)) / 2, dD = K.chipDo(t1); K.chip(t1, X(rGa[1]) - 14 - dD.w / 2, yD, { huong: 1, moc: [X(rGa[1]) + 6, yD], line: kq.ran ? mKL : undefined });
        const t2 = `Khí ra: ${kq.khiDinh}`, dK = K.chipDo(t2); K.chip(t2, lo.x + lo.w + 8 + dK.w / 2, lo.y + lo.h * 0.1, { moc: [lo.x + lo.w * 0.7, lo.y + lo.h * 0.08] }); }
    }
    // toa chở gang + máng tháo gang
    const toa = K.pic('ladle_car', 800, 584, { w: 250 }); if (toa) { S.box.toa = [toa.x, toa.y, toa.w, toa.h]; const dT = K.chipDo('Toa chở gang'); K.chip('Toa chở gang', toa.x - 10 - dT.w / 2, toa.y + toa.h * 0.55, { huong: 1, moc: [toa.x + toa.w * 0.12, toa.y + toa.h * 0.55] }); } /* phía trên toa là chân lò gió nóng: nhãn đặt bên trái, gióng vào toa */
    const mouth = [toa ? toa.x+toa.w*.5 : 800, toa ? toa.y+6 : 540];
    const start = [lo.x+lo.w*.51, Math.min(lo.y+lo.h-14,mouth[1]-17)];
    const pM = [start,[start[0]+(mouth[0]-start[0])*.51,start[1]+(mouth[1]-start[1])*.5],mouth];
    K.poly(pM,'#504340',11); K.poly(pM,'#937661',7);
    if (run && p >= ROT_GANG && coGangLong({ oxit,khu },kq)) K.poly(pM,kq.mauKL,3.5);
    K.end('12-38 lò cao');
  }
  return { attach, draw, hit: (sx, sy) => K.hitBox(sx, sy) };
}

// Khai báo cho mode 2D: gắn cảnh tự vẽ vào bàn. Mở mặt cắt là việc thật ở 2D như 3D (chủ 30/11): cửa cắt trên ảnh lò phủ vỏ thép tới khi mở.
export const declaration2d = (decl) => ({ ...decl, benches: decl.benches.map((b) => ({ ...b, island: false, scene2d: sceneLoCao() })) });
