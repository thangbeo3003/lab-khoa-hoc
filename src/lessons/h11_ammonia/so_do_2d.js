// SƠ ĐỒ NHÀ MÁY 2D của bài Ammonia (CHEM11-04) theo LOGIC_FINAL_SA_BAN mục 3b (chủ 04/12 "Làm bản thật").
// Nền là ẢNH CHIẾU CHÍNH DIỆN render từ chính cảnh 3D (tools/render_ammonia_2d.py nhập đúng hai GLB web dùng): vo_dong.webp, vo_mo.webp cùng một máy quay.
// Mọi toạ độ đọc từ assets/flat/h11_ammonia/moc_anh.json xuất cùng lượt render (kim đồng hồ, van, cửa kính bồn, tầng Fe, ống, vùng chạm, neo chip);
// tệp này KHÔNG gõ toạ độ đồ vật. Mã chỉ vẽ phần sống: chấm khí trong ống, kim, màu nóng tầng Fe, mực NH₃ lỏng, sương bộ làm lạnh, núm, nút chạy, chip, kính soi hạt.
// Cùng giáo án, cùng mô hình số, cùng lời bước với 3D (mở vỏ tháp là mở thật trên ảnh). Bản ghép ảnh kho cũ: &so-do=cu (so_do_2d_cu.js); ảnh tải lỗi cũng rơi về bản cũ.
import { cfgOf } from './giao_an.js';
import { xEq, pct, pctSo, RUN_S, RANGE } from './mo_hinh.js';
import { pose, createUnit, mulberry, PATCHES, RAD, YFE, SLAB_R } from './be_mat_fe.js';
import { FLAT_META as META } from '../../flat/bench2d.js';
import { boNhan } from '../../flat/nhan_so_do.js';
import * as CU from './so_do_2d_cu.js';

const THU_MUC = './assets/flat/h11_ammonia/';
const DUNG_CU = new URLSearchParams(location.search).get('so-do') === 'cu';
let M = null; const IMG = {};
if (!DUNG_CU) {
  try {
    const j = await (await fetch(THU_MUC + 'moc_anh.json')).json();
    await Promise.all(Object.entries(j.images).map(([k, f]) => new Promise((res, rej) => { const i = new Image(); i.onload = () => { IMG[k] = i; res(); }; i.onerror = rej; i.src = THU_MUC + f; })));
    M = j;
  } catch (e) { console.warn('[11-04 2D] ảnh render hoặc moc_anh.json tải lỗi, dùng bản cũ', e); }
}
export const HONG_2D = !DUNG_CU && !M; /* lesson.js báo bằng lời khi rơi về bản cũ */

const VW = 1000, VH = 600, FONT = '"IBM Plex Sans", "Segoe UI", system-ui, sans-serif';
const COL = { N: '#3d6fe0', H: '#f4f6f9', A: '#19b89a', ink: '#14223a', loop: '#e07b2a', dark: '#2b363d', fe: '#b47c52' };
const A0 = 0.8 * Math.PI, A1 = 2.2 * Math.PI, angOf = (k) => A0 + (A1 - A0) * k;
const fracAt = (dx, dy) => { let a = Math.atan2(dy, dx); if (a < Math.PI * 0.5) a += 2 * Math.PI; return cl((a - A0) / (A1 - A0)); };
const ACC = '#6254f4';
const num = (v, d = 0) => v.toLocaleString('vi-VN', { maximumFractionDigits: d });
const cl = (x) => Math.max(0, Math.min(1, x));

/* Mốc đổi từ điểm ảnh render sang đơn vị sơ đồ 1000 × 600 (ảnh render cùng tỉ lệ 5 : 3) */
function mocSoDo(M) {
  const s = VW / M.width, p = (q) => [q[0] * s, q[1] * s], b = (r) => ({ x: r[0] * s, y: r[1] * s, w: (r[2] - r[0]) * s, h: (r[3] - r[1]) * s });
  const B = Object.fromEntries(Object.entries(M.boxes).map(([k, r]) => [k, b(r)])), BM = Object.fromEntries(Object.entries(M.boxesMo).map(([k, r]) => [k, b(r)]));
  const tam = (r) => [r.x + r.w / 2, r.y + r.h / 2];
  return {
    B, BM, tam, P: Object.fromEntries(Object.entries(M.anchors).map(([k, q]) => [k, p(q)])),
    ong: Object.fromEntries(Object.entries(M.pipes).map(([k, pts]) => [k, pts.map(p)])),
    vung: Object.fromEntries(Object.entries(M.regions).map(([k, r]) => [k, b(r)])),
    the: Object.fromEntries(Object.entries(M.tags).map(([k, q]) => [k, p(q)])),
  };
}

function createSceneMoc() {
  const G = mocSoDo(M);
  const S = { tower: {}, comp: {}, panel: {}, sep: { level: 0, to: 0 }, pipes: {}, lens: { on: false, cat: true, T: 450, gas: false, made: 0 }, k: 1, ox: 0, oy: 0, last: 0, phase: 0, near: 0, dial: {}, hot: '', mo: 0 };
  const rng = mulberry(11);
  let units = PATCHES.map((p, i) => ({ p, sim: createUnit(rng, 0.4 + i * 1.3) }));
  const free = Array.from({ length: 9 }, (_, i) => ({ n: i < 3, x: (rng() - 0.5) * 1.1, y: (rng() - 0.5) * 0.9, vx: (rng() - 0.5) * 0.8, vy: (rng() - 0.5) * 0.8, a: rng() * 6.28, w: (rng() - 0.5) * 4 }));
  const stub = (o) => ({ userData: o, visible: true });
  function attach(B) {
    const I = B.items, put = (id, o) => { if (I[id]) I[id].obj = stub(o); };
    put('tower', { set(s) { Object.assign(S.tower, s); } }); put('comp', { set(s) { Object.assign(S.comp, s); } }); put('panel', { set(s) { Object.assign(S.panel, s); } });
    put('sep', { setLevel(v) { S.sep.to = cl(v); } }); put('pipes', { set(s) { Object.assign(S.pipes, s); } }); put('lensfoot', { set() {} });
    put('lens', { made: () => S.lens.made, set(s) { const L = S.lens, flip = !!s.cat !== L.cat || !!s.gas !== L.gas || !!s.on !== L.on; if (flip || s.T !== L.T) L.made = 0; Object.assign(L, { on: !!s.on, cat: !!s.cat, T: s.T, gas: !!s.gas }); if (flip) units = PATCHES.map((p, i) => ({ p, sim: createUnit(rng, 0.4 + i * 1.3) })); } });
    ['base', 'feed', 'catbox', 'cool', 'loop'].forEach((id) => put(id, {}));
  }

  /* Kính soi hạt và nút chạy đặt theo mốc: kính ở bên phải tháp, ngang tầng Fe giữa; nút chạy nổi trên nền, nét gióng về tủ điều khiển thật (tủ đứng sau bồn tách) */
  const tw = G.vung.tower, fe2 = G.B.Tower_TangXucTac2, pm = G.B.Panel_MatBang;
  const LENS = { x: tw.x + tw.w + 118, y: fe2.y + fe2.h / 2 - 40, r: 100 }, NEAR = { x: 500, y: 316, r: 222 };
  const PAD = { w: 118, h: 44 }; PAD.x = pm.x + pm.w / 2 - PAD.w / 2 - 70; PAD.y = Math.min(LENS.y + LENS.r + 8, G.vung.cool.y - PAD.h - 6); /* dưới kính soi (kính mở không che nút), trên bộ làm lạnh */

  let c = null;
  const N = boNhan({ S, ctx: () => c, FONT, META, VW, VH, anNgoai: () => S.zoom > 1.001, bien: () => (S.R ? [(S.R.x - S.ox) / S.k, (S.R.y - S.oy) / S.k, (S.R.x + S.R.w - S.ox) / S.k, (S.R.y + S.R.h - S.oy) / S.k] : [0, 0, VW, VH]) }); /* chip được dùng cả sân khấu: dải nền trên, dưới ảnh cũng là chỗ đặt chip */
  const rr = (x, y, w, h, r, fill, stroke, lw = 1.6) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } };
  const lenOf = (pts) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
  const at = (pts, d) => { for (let i = 1; i < pts.length; i++) { const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (d <= L) return [pts[i - 1][0] + ((pts[i][0] - pts[i - 1][0]) * d) / (L || 1), pts[i - 1][1] + ((pts[i][1] - pts[i - 1][1]) * d) / (L || 1)]; d -= L; } return pts[pts.length - 1]; };
  const ball = (x, y, r, fill) => { c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fillStyle = fill; c.fill(); c.strokeStyle = fill === COL.H ? '#7d8793' : 'rgba(255,255,255,0.9)'; c.lineWidth = 1; c.stroke(); };
  const dot = (x, y, on) => { c.beginPath(); c.arc(x, y, 5.5, 0, 6.2832); c.fillStyle = on ? '#2f9e5b' : '#c8372d'; c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 1.6; c.stroke(); };
  const chip = (s, x, y, o = {}) => N.chip(s, x, y, o);
  /* Chấm khí chạy dọc ống thật trên ảnh (ống đã có trong ảnh, mã không vẽ thân ống). mixOf = [N₂, H₂, NH₃] */
  function pipe(pts, mixOf, on, speed) {
    if (!on || !pts) return; const L = lenOf(pts), gap = 16, n = Math.floor(L / gap), sum = mixOf[0] + mixOf[1] + mixOf[2] || 1, cut1 = mixOf[0] / sum, cut2 = cut1 + mixOf[1] / sum;
    for (let i = 0; i < n; i++) { const d = (i * gap + S.phase * speed) % L, [x, y] = at(pts, d), q = ((i * 5) % 12 + 0.5) / 12; ball(x, y, 3.6, q < cut1 ? COL.N : q < cut2 ? COL.H : COL.A); }
  }
  function bar(x, y, w, mixOf) { const sum = mixOf[0] + mixOf[1] + mixOf[2] || 1; let px = x; rr(x - 1, y - 1, w + 2, 10, 5, '#ffffff', '#b8c2cb', 1); [COL.N, COL.H, COL.A].forEach((col, i) => { const ww = (w * mixOf[i]) / sum; if (ww > 0.5) { c.fillStyle = col; c.fillRect(px, y, ww, 8); } px += ww; }); }
  /* Kim trên mặt đồng hồ thật của ảnh (mặt đồng hồ là phần Comp_Dongho / Tower_Dongho của GLB) */
  function kim(r, k, zone) {
    const [gx, gy] = G.tam(r), gr = Math.min(r.w, r.h) / 2, a = angOf(k);
    if (zone) { c.beginPath(); c.arc(gx, gy, gr * 0.82, angOf(zone[0]), angOf(zone[1])); c.strokeStyle = '#49b675'; c.lineWidth = 2.4; c.stroke(); }
    c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + Math.cos(a) * gr * 0.78, gy + Math.sin(a) * gr * 0.78); c.strokeStyle = '#c8372d'; c.lineWidth = 2.2; c.lineCap = 'round'; c.stroke();
    c.beginPath(); c.arc(gx, gy, 2.2, 0, 6.2832); c.fillStyle = COL.dark; c.fill();
    return { x: gx, y: gy, r: Math.max(gr, 16) };
  }

  function lens(B, L, dt, big) {
    const St = S.lens, k = L.r * 0.96;
    c.save(); c.beginPath(); c.arc(L.x, L.y, L.r, 0, 6.2832); c.fillStyle = '#17222b'; c.fill(); c.clip();
    const P = (x, y) => [L.x + x * k, L.y - y * k];
    if (St.cat) { const sp = RAD.Fe * 1.94; for (let row = 1; row >= 0; row--) for (let x = -SLAB_R - 0.04 + row * sp * 0.5; x <= SLAB_R + 0.04; x += sp) { const [px, py] = P(x, YFE - row * RAD.Fe * 1.6); ball(px, py, RAD.Fe * k, row ? '#93603c' : COL.fe); } }
    if (St.gas && St.cat) {
      const atoms = [];
      units.forEach((u) => { if (dt) St.made += u.sim.step(dt, St.T); if (!u.sim.shown()) return; const [cx, cz, ry] = u.p, cs = Math.cos(ry), sn = Math.sin(ry); pose(u.sim.u).atoms.forEach((a) => { if (a.a < 0.02) return; atoms.push({ x: cx + a.p[0] * cs + a.p[2] * sn, y: a.p[1], z: cz - a.p[0] * sn + a.p[2] * cs, el: a.el, a: a.a }); }); });
      atoms.sort((p, q) => p.z - q.z).forEach((a) => { const [px, py] = P(a.x, a.y); ball(px, py, RAD[a.el] * k * (0.35 + 0.65 * a.a) * (1 + a.z * 0.12), a.el === 'N' ? COL.N : COL.H); });
    } else if (St.gas) {
      free.forEach((f) => { if (dt) { f.x += f.vx * dt; f.y += f.vy * dt; f.a += f.w * dt; const r = Math.hypot(f.x, f.y); if (r > 0.78) { const nx = f.x / r, ny = f.y / r, vn = f.vx * nx + f.vy * ny; if (vn > 0) { f.vx -= 2 * vn * nx; f.vy -= 2 * vn * ny; } f.x = nx * 0.78; f.y = ny * 0.78; } }
        const d = (f.n ? 0.075 : 0.05) / 2, rad = (f.n ? RAD.N : RAD.H) * k, col = f.n ? COL.N : COL.H; [-1, 1].forEach((sg) => { const [px, py] = P(f.x + Math.cos(f.a) * d * sg, f.y + Math.sin(f.a) * d * sg); ball(px, py, rad, col); }); });
    }
    c.restore(); c.beginPath(); c.arc(L.x, L.y, L.r, 0, 6.2832); c.strokeStyle = '#c9a14a'; c.lineWidth = big ? 6 : 4; c.stroke();
    N.vung('kính soi', L.x - L.r, L.y - L.r, 2 * L.r, 2 * L.r);
    const txt = B.shown.lens || 'Kính soi hạt'; const t0 = txt.replace('Kính soi · ', 'Kính soi: '), h0 = N.chipDo(t0).h; chip(t0, L.x, L.y + L.r + 6 + h0 / 2, { huong: 1 });
    if (big) chip('quả xanh dương là N, trắng là H' + (St.cat ? ', nâu là Fe' : '') + ' · chạm kính soi để thu nhỏ', L.x, L.y + L.r + 10 + h0 * 1.5, { huong: 1, phu: true });
  }

  /* Nền ngoài khung ảnh (khung sân khấu khác tỉ lệ 5 : 3): màu trung bình dải trên và dải dưới của chính ảnh, không để mảng xám lạc tông */
  const nenMau = (() => { const cv = document.createElement('canvas'); cv.width = 40; cv.height = 24; const x = cv.getContext('2d'); x.drawImage(IMG.vo_dong, 0, 0, 40, 24);
    const tb = (y0, y1) => { const d = x.getImageData(0, y0, 40, y1 - y0).data; let r = 0, g = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; } const n = d.length / 4; return `rgb(${Math.round(r / n)},${Math.round(g / n)},${Math.round(b / n)})`; };
    return { tren: tb(0, 2), duoi: tb(22, 24) }; })();

  function draw(ctx, B, R, info) {
    c = ctx; const dt = Math.min(0.05, Math.max(0, info.t - S.last)); S.last = info.t; S.phase += dt * 60;
    S.dpr = info.dpr || 1; S.R = info.vis || R; S.zoom = info.zoom || 1; /* phần đang thấy (khung phóng 5.20 lớn hơn): chip và vùng cấm đặt trong đây */ N.batDau(); const k = (S.k = Math.min(R.w / VW, R.h / VH)), ox = (S.ox = R.x + (R.w - VW * k) / 2), oy = (S.oy = R.y + (R.h - VH * k) / 2);
    c.fillStyle = nenMau.tren; c.fillRect(R.x, R.y, R.w, R.h / 2); c.fillStyle = nenMau.duoi; c.fillRect(R.x, R.y + R.h / 2, R.w, R.h / 2);
    c.save(); c.setTransform(k, 0, 0, k, ox, oy);
    const D = B.data, cfg = cfgOf(B), live = D.live, last = B.opts && B.opts.mixView ? B.opts.lastRow || null : D.last || (B.opts && B.opts.lastRow) || null, run = !!live, T = cfg.T, r = cfg.r, eq = xEq(T, cfg.p, r), out = run ? live.r.out * (D.prog || 0) : D.valve && last ? last.out : 0, step = (B.opts && B.opts.step) || 0;
    const nm = (id) => B.shown[id] ?? (B.items[id] && B.items[id].spec && B.items[id].spec.tag) ?? id; /* F2 (mục 3b.6): nhãn món lấy đúng chữ 3D đang hiện (B.tag của giao án), không tự đặt chữ riêng */
    const feedMix = [1, r, 0], outMix = [(1 - out) / (1 + r), ((1 - out) * r) / (1 + r), out], recMix = cfg.sep ? [1, r, 0] : outMix, flow = run ? 1 : 0.28;
    S.sep.level += (S.sep.to - S.sep.level) * Math.min(1, dt * 1.2); S.near += ((D.near && D.cut ? 1 : 0) - S.near) * Math.min(1, dt * 5);
    S.mo += ((D.cut ? 1 : 0) - S.mo) * Math.min(1, dt * 3);

    /* ẢNH NỀN: vỏ tháp đóng; mở vỏ thì ảnh vỏ mở hiện dần (cùng máy quay nên chồng khít) */
    c.drawImage(IMG.vo_dong, 0, 0, VW, VH);
    if (S.mo > 0.01) { c.globalAlpha = S.mo; c.drawImage(IMG.vo_mo, 0, 0, VW, VH); c.globalAlpha = 1; }
    Object.entries(G.vung).forEach(([id, v]) => N.vung(id, v.x, v.y, v.w, v.h)); /* chip không đè thiết bị */

    // Hàng chip số liệu ở dải trên
    const res = run ? live.r : last, target = (B.opts && B.opts.target) || 0, hide = !!(B.opts && B.opts.hide);
    const chips = [['Sau 60 giây', res ? pctSo(run ? out : res.out) + ' NH₃' : 'chưa chạy'], ['Tốc độ phản ứng', res ? res.speed : '—'], ['Chi phí năng lượng', res ? String(res.cost) : '—'], [step === 6 && target ? `Sản lượng · mục tiêu ${num(target)}` : 'Sản lượng', res && !run ? `${num(res.tpd)} t/ngày` : '—']];
    if (hide) chips.forEach((ch) => { ch[1] = 'ẩn'; });
    chips.forEach(([label, val], i) => { const hit = i === 3 && step === 6 && res && !run && target && res.tpd >= target; chip(`${label}: ${val}`, 151 + i * 232, 30, { huong: 1, line: hit ? '#2f9e5b' : undefined }); });

    // ③ Tháp: tầng Fe nóng theo nhiệt (như vật liệu phát sáng của 3D); không có Fe thì lòng tháp trống
    const heat = cl((T - 150) / 500);
    if (S.mo > 0.01) {
      ['Tower_TangXucTac1', 'Tower_TangXucTac2', 'Tower_TangXucTac3'].forEach((n) => { const b = G.BM[n];
        if (!cfg.cat) { c.globalAlpha = S.mo; rr(b.x + 2, b.y + 2, b.w - 4, b.h - 4, 6, '#2c3236'); c.globalAlpha = 1; return; }
        const g = c.createRadialGradient(b.x + b.w / 2, b.y + b.h * 0.45, 2, b.x + b.w / 2, b.y + b.h * 0.45, b.w * 0.6); const a = S.mo * (0.15 + 0.6 * heat) * (run ? 1 + 0.15 * Math.sin(info.t * 7) : 0.8);
        g.addColorStop(0, `rgba(255,196,107,${a})`); g.addColorStop(1, 'rgba(255,90,18,0)'); c.fillStyle = g; c.fillRect(b.x, b.y, b.w, b.h); });
    } else if (heat > 0.05) { const v = G.B.Tower_VoTruoc, g = c.createRadialGradient(v.x + v.w / 2, v.y + v.h * 0.55, 6, v.x + v.w / 2, v.y + v.h * 0.55, v.w * 1.4); g.addColorStop(0, `rgba(244,162,58,${0.28 * heat})`); g.addColorStop(1, 'rgba(244,162,58,0)'); c.fillStyle = g; c.fillRect(v.x - v.w, v.y, v.w * 3, v.h); }

    // Đường tuần hoàn (ống cam thật phía sau) và van có vòng mức mở
    const recOn = !!D.loop && !!D.valve; pipe(G.ong.r, recMix, recOn, flow * 0.9);
    { const cfgAll = (B.opts && B.opts.cfg) || cfg, kR = cl(cfgAll.rec / RANGE.rec[1]), [vx, vy] = G.P.Loop_Van, R = 22;
      if (D.loop) { c.beginPath(); c.arc(vx, vy, R - 3, 0, 6.2832); c.fillStyle = 'rgba(224,123,42,0.18)'; c.fill(); }
      c.beginPath(); c.arc(vx, vy, R, A0, A1); c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 4; c.lineCap = 'round'; c.stroke();
      c.beginPath(); c.arc(vx, vy, R, A0, angOf(kR)); c.strokeStyle = D.loop ? COL.loop : '#d9b89a'; c.lineWidth = 4; c.stroke();
      const a = angOf(kR); c.beginPath(); c.arc(vx + Math.cos(a) * R, vy + Math.sin(a) * R, 5, 0, 6.2832); c.fillStyle = D.loop ? COL.loop : '#c9a78a'; c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 1.5; c.stroke();
      dot(vx + 14, vy - 13, D.loop); S.dial.rec = { x: vx, y: vy, r: R, k: kR, band: 9 }; ring('rec', B);
      const t = nm('loop'); chip(t, vx, vy - R - 16, { line: D.loop ? COL.loop : undefined, moc: [vx, vy - R] });
      if (recOn) { const p = G.ong.r, i = Math.floor(p.length / 2); bar((p[i - 1][0] + p[i][0]) / 2 - 30, p[i][1] - 16, 60, recMix); } }

    // Ống chính: bình khí → máy nén → tháp → làm lạnh → bồn
    pipe(G.ong.a, feedMix, !!D.valve, flow); pipe(G.ong.b, feedMix, !!D.valve, flow); pipe(G.ong.c, outMix, !!D.valve, flow); pipe(G.ong.d, cfg.sep ? [1, r, 0] : outMix, !!D.valve, flow);
    if (D.valve) { const a = G.ong.a, cc = G.ong.c; bar(a[0][0], a[0][1] - 18, 34, feedMix); bar(cc[0][0] + 4, cc[0][1] - 18, 46, outMix); }

    // ① Bình khí N₂, H₂ và van nạp
    chip('N₂', G.P.Moc_Feed_BienN2[0], G.vung.feed.y - 12); chip('H₂', G.P.Moc_Feed_BienH2[0], G.vung.feed.y - 12);
    { const [vx, vy] = G.P.Feed_Van; dot(vx + 10, vy - 10, D.valve); }
    { const f = G.vung.feed; chip(nm('feed'), f.x + f.w / 2, f.y + f.h + 12, { huong: 1, line: D.valve ? '#2f9e5b' : undefined }); chip(`H₂ : N₂ = ${num(r, 1)} : 1`, f.x + f.w / 2, f.y + f.h + 36, { huong: 1, phu: true }); }

    // ② Máy nén: kéo kim đồng hồ áp suất
    { const d = kim(G.B.Comp_Dongho, (cfg.p - 50) / 300); S.dial.p = { ...d, k: (cfg.p - RANGE.p[0]) / (RANGE.p[1] - RANGE.p[0]) }; ring('p', B);
      const v = G.vung.comp; chip(nm('comp'), v.x + v.w / 2, v.y + v.h + 12, { huong: 1 }); }

    // ③ Đồng hồ nhiệt trên thân tháp: kéo kim để đặt nhiệt độ (vùng xanh 400–450 °C theo sách)
    { const kT = (T - RANGE.T[0]) / (RANGE.T[1] - RANGE.T[0]), d = kim(G.B.Tower_Dongho, kT, [0.4, 0.5]); S.dial.T = { ...d, k: kT }; ring('T', B);
      chip(`${T} °C`, d.x + 52, d.y, { moc: [d.x + d.r * 0.7, d.y], line: heat > 0.5 ? COL.loop : undefined, phu: true }); }
    chip(nm('tower'), tw.x + tw.w / 2, tw.y - 14);
    { const t1 = `Ra tháp: ${hide ? 'ẩn tới khi em đoán xong' : res ? `${pctSo(run ? out : res.out)} NH₃` : 'chưa chạy'}`, t2 = `Lúc cân bằng: ${hide ? 'ẩn' : pct(eq)}`, yD = (S.R.y + S.R.h - oy) / k, y1 = Math.max(VH + 16, Math.min(yD - 40, VH + 16)); /* dải nền dưới ảnh (khung cao hơn 5 : 3): kết quả ra tháp đứng ngay dưới tháp, không chen giữa thiết bị */
      chip(t1, tw.x + tw.w / 2, yD > VH + 30 ? y1 : VH - 40, { huong: 1, phu: true }); chip(t2, tw.x + tw.w / 2, yD > VH + 54 ? y1 + 24 : VH - 14, { huong: 1, phu: true }); }

    // Thùng Fe trên sân: rút ra thì đống hạt hiện, đã nạp vào tháp thì thùng trống (như 3D)
    { const b = G.B.CatBox_DongHat; if (cfg.cat) { c.globalAlpha = 0.78; rr(b.x, b.y, b.w, b.h, 3, '#3a3f44'); c.globalAlpha = 1; }
      const v = G.vung.catbox; const yD = (S.R.y + S.R.h - oy) / k; chip(nm('catbox'), v.x + v.w / 2 - 60, yD > VH + 30 ? VH + 16 : v.y + v.h / 2, { huong: 1, phu: true, moc: [v.x + v.w / 2, v.y + v.h] }); }

    // ④ Làm lạnh: phủ sương khi đang tách NH₃ lỏng
    { const v = G.vung.cool; if (D.sep) { const g = c.createRadialGradient(v.x + v.w / 2, v.y + v.h * 0.45, 6, v.x + v.w / 2, v.y + v.h * 0.45, v.w * 0.62); g.addColorStop(0, 'rgba(234,247,255,0.55)'); g.addColorStop(1, 'rgba(160,215,245,0)'); c.fillStyle = g; c.fillRect(v.x - 10, v.y - 10, v.w + 20, v.h + 20); }
      chip(nm('cool'), v.x + v.w / 2, v.y - 14, { line: D.sep ? '#2f8fd0' : undefined }); }

    // ⑤ Bồn NH₃ lỏng: mực trong cửa kính thật của bồn
    { const w = G.B.Sep_CuaKinh, lh = w.h * S.sep.level; if (lh > 1) { c.save(); c.globalAlpha = 0.9; c.fillStyle = '#7fd6f2'; c.fillRect(w.x + 1, w.y + w.h - lh, w.w - 2, lh); c.fillStyle = 'rgba(255,255,255,0.75)'; c.fillRect(w.x + 1, w.y + w.h - lh, w.w - 2, 1.4); c.restore(); }
      const v = G.vung.sep; chip(nm('sep'), v.x + v.w / 2, v.y - 14); }

    // Tủ điều khiển (đứng sau bồn tách): nút chạy nổi phía trên tủ, có nét gióng về mặt bàn điều khiển thật
    { const [mx, my] = G.tam(pm); c.save(); c.strokeStyle = 'rgba(43,54,61,0.75)'; c.lineWidth = 1.4; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(PAD.x + PAD.w / 2, PAD.y + PAD.h); c.lineTo(mx, my); c.stroke(); c.restore();
      rr(PAD.x, PAD.y, PAD.w, PAD.h, 10, COL.dark, '#101619'); rr(PAD.x + 10, PAD.y + 8, PAD.w - 20, 20, 10, run ? '#4bd27a' : '#2f9e5b');
      if (!run) { const cx = PAD.x + PAD.w / 2; c.beginPath(); c.moveTo(cx - 5, PAD.y + 12); c.lineTo(cx - 5, PAD.y + 24); c.lineTo(cx + 6, PAD.y + 18); c.closePath(); c.fillStyle = '#ffffff'; c.fill(); }
      rr(PAD.x + 10, PAD.y + 33, PAD.w - 20, 5, 2.5, '#55626b'); if (run) rr(PAD.x + 10, PAD.y + 33, (PAD.w - 20) * cl(D.prog || 0), 5, 2.5, '#9be7b6');
      N.vung('tủ điều khiển', PAD.x, PAD.y, PAD.w, PAD.h);
      chip(run ? `${nm('panel')} · giây ${Math.round((D.prog || 0) * RUN_S)}` : nm('panel'), PAD.x + PAD.w / 2, PAD.y - 14, { line: run ? '#2f9e5b' : undefined, phu: true }); }

    if (D.cut && S.near < 0.5) N.vung('kính soi', LENS.x - LENS.r, LENS.y - LENS.r, 2 * LENS.r, 2 * LENS.r);
    N.xa();
    // Kính soi hạt: hiện khi vỏ tháp mở (cùng việc của 3D), chùm sáng từ tầng Fe giữa
    if (D.cut) {
      if (S.near < 0.5) { c.beginPath(); c.moveTo(fe2.x + fe2.w, fe2.y + fe2.h / 2); c.lineTo(LENS.x - LENS.r * 0.82, LENS.y - 56); c.lineTo(LENS.x - LENS.r * 0.82, LENS.y + 56); c.closePath(); c.fillStyle = 'rgba(255,212,94,0.42)'; c.fill(); lens(B, LENS, dt, false); }
      else { c.fillStyle = `rgba(238,241,245,${0.82 * S.near})`; c.fillRect(0, 60, VW, VH - 60); if (S.near > 0.6) N.phuLen(); lens(B, NEAR, dt, true); }
    }
    N.ghi('11-04 Ammonia');
    c.restore();
  }
  function ring(key, B) {
    const d = S.dial[key], ok = ((B.opts && B.opts.slide) || []).includes(key); if (!d || !ok) return;
    c.save(); c.beginPath(); c.arc(d.x, d.y, d.r + (d.band ? 8 : 5), 0, 6.2832); c.strokeStyle = ACC; c.lineWidth = S.hot === key ? 3 : 2; c.setLineDash(S.hot === key ? [] : [5, 5]); c.globalAlpha = S.hot === key ? 0.95 : 0.6 + 0.25 * Math.sin(S.phase / 14); c.stroke(); c.restore();
  }
  function grab(sx, sy, B, set) {
    const x = (sx - S.ox) / S.k, y = (sy - S.oy) / S.k; if (B.data.cut && B.data.near) return null;
    const key = ['p', 'T', 'rec'].find((k) => { const d = S.dial[k]; if (!d) return false; const q = Math.hypot(x - d.x, y - d.y); return d.band ? Math.abs(q - d.r) <= d.band : q <= d.r + 6; }); if (!key) return null;
    const d = S.dial[key], [min, max] = RANGE[key];
    return { move(mx, my) { S.hot = key; set(key, min + (max - min) * fracAt((mx - S.ox) / S.k - d.x, (my - S.oy) / S.k - d.y)); }, end() { S.hot = ''; } };
  }
  /* Vùng chạm = hộp món trên ảnh (moc_anh.json regions); nút chạy là tủ điều khiển. Món nhỏ đứng trước (van, thùng Fe) xét trước món to */
  const THU_TU = ['catbox', 'loop', 'panel', 'feed', 'comp', 'cool', 'sep', 'tower'];
  function hit(sx, sy, B) {
    const x = (sx - S.ox) / S.k, y = (sy - S.oy) / S.k, D = B.data, trong = (v) => x >= v.x && x <= v.x + v.w && y >= v.y && y <= v.y + v.h;
    if (D.cut) { const L = D.near ? NEAR : LENS; if (Math.hypot(x - L.x, y - L.y) <= L.r) return 'lens'; if (D.near) return null; }
    if (trong(PAD)) return 'panel';
    return THU_TU.find((id) => G.vung[id] && trong(G.vung[id])) || null;
  }
  return { attach, draw, hit, grab };
}

/* Khai báo mode 2D: gắn cảnh vào bàn. Lời bước giữ nguyên như 3D (vỏ tháp mở thật trên ảnh), đúng phép thử F2 của mục 3b. */
const decl2d = (decl) => ({ ...decl, benches: decl.benches.map((b) => ({ ...b, island: false, scene2d: createSceneMoc() })) });
export const declaration2d = M ? decl2d : CU.declaration2d;
export const createScene2d = M ? createSceneMoc : CU.createScene2d;
