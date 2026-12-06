// SƠ ĐỒ 2D của bài Mưa acid (CHEM11-16) theo LOGIC_FINAL_SA_BAN mục 3b (chủ 05/12 chọn làm 11-16 theo 3b).
// Nền là ẢNH CHIẾU CHÍNH DIỆN render từ chính hai GLB của bản 3D (tools/render_mua_acid_2d.py): canh_it_xe.webp (giao thông thấp, ẩn Xe_2)
// và canh_nhieu_xe.webp (giao thông cao), cùng một máy quay, có lề cảnh thật mỗi bên (3b.7). Mọi toạ độ đọc từ assets/flat/h11_mua_acid/moc_anh.json
// (vùng chạm Mon_*, neo thẻ Moc_Ten_*, miệng ống khói, ống xả, vùng mây, khối mưa, van, phễu); tệp này KHÔNG gõ toạ độ đồ vật.
// Mã chỉ vẽ phần sống, cùng quy ước với sa_ban_3d.js: khói từ miệng ống khói và ống xả tụ về mây, mây ngả màu khi tạo acid, mưa theo rainColor(pH),
// van đỏ/xanh theo xử lí SO₂, chip. Giữ giao diện createView(host, action) → render(s) của bản 3D. Bản ghép ảnh kho cũ: &so-do=cu (so_do_2d_cu.js);
// ảnh hoặc mốc tải lỗi cũng rơi về bản cũ.
import { phText, rainColor } from './mo_hinh.js';
import { boNhan } from '../../flat/nhan_so_do.js';
import { cloudTexture } from './khi_quyen.js';
import * as CU from './so_do_2d_cu.js';

const THU_MUC = './assets/flat/h11_mua_acid/';
const DUNG_CU = new URLSearchParams(location.search).get('so-do') === 'cu';
let M = null; const IMG = {};
if (!DUNG_CU) {
  try {
    const j = await (await fetch(THU_MUC + 'moc_anh.json')).json();
    await Promise.all(Object.entries(j.images).map(([k, f]) => new Promise((res, rej) => { const i = new Image(); i.onload = () => { IMG[k] = i; res(); }; i.onerror = rej; i.src = THU_MUC + f; })));
    M = j;
  } catch (e) { console.warn('[11-16 2D] ảnh render hoặc moc_anh.json tải lỗi, dùng bản cũ', e); }
}

const VW = 1000, VH = 600, FONT = '"IBM Plex Sans", "Segoe UI", system-ui, sans-serif';
const NAMES = { factory: 'Nhà máy', traffic: 'Giao thông', filter: 'Tháp xử lí SO₂', rain: 'Trạm hứng mưa' };

/* mốc ảnh render (điểm ảnh 2000 × 1200) → đơn vị sơ đồ 1000 × 600 */
function docMoc(M) {
  const s = VW / M.width, p = (q) => [q[0] * s, q[1] * s], b = (r) => ({ x: r[0] * s, y: r[1] * s, w: (r[2] - r[0]) * s, h: (r[3] - r[1]) * s });
  const A = Object.fromEntries(Object.entries(M.anchors).map(([k, q]) => [k, p(q)]));
  const R = Object.fromEntries(Object.entries(M.regions).map(([k, r]) => [k, b(r)]));
  const B = Object.fromEntries(Object.entries(M.boxes).map(([k, r]) => [k, b(r)]));
  return { A, R, B, le: [M.le[0] * s, M.le[1] * s], dv: M.donVi * s, dinh: M.mua.dinh.map(p), day: M.mua.day.map(p) };
}
/* hộp chứa nhiều hộp */
const gop = (...hs) => { const x0 = Math.min(...hs.map((h) => h.x)), y0 = Math.min(...hs.map((h) => h.y)), x1 = Math.max(...hs.map((h) => h.x + h.w)), y1 = Math.max(...hs.map((h) => h.y + h.h)); return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; };
/* vùng chạm có cỡ tối thiểu (món nhỏ như trạm hứng vẫn chạm được ở khổ hẹp): nới quanh tâm */
const toiThieu = (h, m) => { const w = Math.max(h.w, m), hh = Math.max(h.h, m); return { x: h.x + h.w / 2 - w / 2, y: h.y + h.h / 2 - hh / 2, w, h: hh }; };

export function createView(host, action, opts) {
  if (!M) return CU.createView(host, action, opts);
  const G = docMoc(M), A = G.A;
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'display:block;width:100%;height:100%;touch-action:manipulation';
  canvas.setAttribute('aria-label', 'Sa bàn mưa acid: nhà máy, tháp xử lí SO₂, đường xe và trạm hứng nước mưa');
  host.append(canvas);
  const c = canvas.getContext('2d');
  const S = { dpr: 1, k: 1, ox: 0, oy: 0, R: null };
  const N = boNhan({ S, ctx: () => c, FONT, META: {}, VW, VH, anNgoai: () => UZ.k > 1.001, bien: () => (S.R ? [(S.R.x - S.ox) / S.k, (S.R.y - S.oy) / S.k, (S.R.x + S.R.w - S.ox) / S.k, (S.R.y + S.R.h - S.oy) / S.k] : [0, 0, VW, VH]) });
  /* mây: cùng ảnh mật độ với 3D (khi_quyen.js), một bản trắng và một bản ngả màu acid (#c4aa83 như acidTint của 3D) */
  const mayTrang = cloudTexture((w, h, paint) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); return cv; });
  const mayAcid = document.createElement('canvas'); mayAcid.width = mayTrang.width; mayAcid.height = mayTrang.height;
  { const g = mayAcid.getContext('2d'); g.drawImage(mayTrang, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#c4aa83'; g.fillRect(0, 0, mayAcid.width, mayAcid.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(mayTrang, 0, 0); }
  /* cụm hơi mềm cho khói (quy ước, không coi độ đen là pH) */
  const hoi = document.createElement('canvas'); hoi.width = hoi.height = 64;
  { const g = hoi.getContext('2d'), gr = g.createRadialGradient(32, 32, 1, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,.62)'); gr.addColorStop(0.6, 'rgba(255,255,255,.28)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
  const hoiMau = (mau) => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'); g.drawImage(hoi, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = mau; g.fillRect(0, 0, 64, 64); return cv; };
  const khoiMay = hoiMau('#5f6b73'), khoiXe = hoiMau('#666d76'); /* sẫm hơn màu 3D một bậc: 3D có bóng và chiều sâu, trên ảnh phẳng khói cùng màu trời thì không thấy */

  let targets = [], busy = false, soDem = 0, soHop = [], soTho = [];
  /* tấm nổi trên sân khấu (thẻ phần, dải lượt, ô So các lượt, nút 2D/3D): bộ máy không chừa chỗ (E12 để bài tự tránh), nên đo mọi con
     đang hiện của khung sân khấu trừ chính sơ đồ, khai làm vùng cấm của bộ nhãn; đo mỗi 8 khung */
  function tamNoi(nhip) {
    if (nhip || !soTho.length && soDem < 3) { /* đo DOM mỗi 8 khung (vị trí tấm so với khung sân khấu); đổi sang đơn vị sơ đồ mỗi khung theo S hiện tại */
      const q = canvas.getBoundingClientRect(), st = host.parentElement;
      soTho = !q.width || !st ? [] : [...st.children].filter((el) => el !== host && !el.hidden && getComputedStyle(el).position === 'absolute').map((el) => el.getBoundingClientRect())
        .filter((r) => r.width > 4 && r.height > 4 && r.width * r.height < 0.5 * q.width * q.height) /* lớp phủ che quá nửa sân khấu (hộp hỏi, bảng lớn) không phải tấm nổi để né */
        .map((r) => [(r.left - q.left) / q.width, (r.top - q.top) / q.height, (r.right - q.left) / q.width, (r.bottom - q.top) / q.height]);
    }
    const X = (u) => (u * canvas.width - S.ox) / S.k, Y = (v) => (v * canvas.height - S.oy) / S.k, m = 6 * S.dpr / S.k;
    return (soHop = soTho.map(([a, b, cc, d]) => [X(a) - m, Y(b) - m, X(cc) - X(a) + 2 * m, Y(d) - Y(b) + 2 * m]));
  }
  function diemTai(e) {
    const r = canvas.getBoundingClientRect(), x = ((e.clientX - r.left) * canvas.width / r.width - S.ox) / S.k, y = ((e.clientY - r.top) * canvas.height / r.height - S.oy) / S.k;
    for (const t of targets) if (x >= t.x && x < t.x + t.w && y >= t.y && y < t.y + t.h) return t.key;
  }
  /* PHÓNG TO 2D (06/12, chủ: "bản 2d đang k zoom to nhỏ đc à"; cùng luật 5.20 của bộ máy labset2d): 100–300 % quanh con trỏ (cuộn, chụm hai ngón, nút − +),
     đang phóng thì kéo để dời khung, khung không dời quá mép khung chuẩn; đồ vật phóng theo, chip giữ cỡ chữ (bộ nhãn tính cỡ theo S.k) */
  const UZ = { k: 1, x: 0, y: 0 }, UZ_MAX = 3, khiVe = [];
  const kep = () => { const mx = ((UZ.k - 1) * canvas.width) / 2, my = ((UZ.k - 1) * canvas.height) / 2; UZ.x = Math.max(-mx, Math.min(mx, UZ.x)); UZ.y = Math.max(-my, Math.min(my, UZ.y)); };
  const diemCv = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * canvas.width / r.width, (e.clientY - r.top) * canvas.height / r.height]; };
  function phong(f, sx, sy) {
    const k0 = UZ.k, k1 = Math.max(1, Math.min(UZ_MAX, k0 * f)); if (Math.abs(k1 - k0) < 1e-4) return;
    const px = canvas.width / 2, py = canvas.height / 2, ax = sx ?? px, ay = sy ?? py, bx = px + (ax - px - UZ.x) / k0, by = py + (ay - py - UZ.y) / k0;
    UZ.k = k1; UZ.x = ax - px - (bx - px) * k1; UZ.y = ay - py - (by - py) * k1; if (k1 <= 1.001) { UZ.k = 1; UZ.x = UZ.y = 0; } else kep();
    canvas.style.touchAction = UZ.k > 1.001 ? 'none' : 'manipulation'; truoc = '';
  }
  const ngon = new Map(); let chum = null, keo = null, daKeo = false;
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); phong(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), ...diemCv(e)); }, { passive: false });
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return; const p = diemCv(e); ngon.set(e.pointerId, p);
    if (ngon.size === 2) { const [a, b] = [...ngon.values()]; chum = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; keo = null; daKeo = true; return; }
    if (UZ.k > 1.001) { keo = { x0: e.clientX, y0: e.clientY, lx: p[0], ly: p[1] }; daKeo = false; try { canvas.setPointerCapture(e.pointerId); } catch (er) { /* trình duyệt cũ */ } }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (ngon.has(e.pointerId)) ngon.set(e.pointerId, diemCv(e));
    if (chum && ngon.size >= 2) { const [a, b] = [...ngon.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; phong(d / chum, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); chum = d; return; }
    if (keo) { if (!daKeo && Math.hypot(e.clientX - keo.x0, e.clientY - keo.y0) < 5) return; daKeo = true; const p = diemCv(e); UZ.x += p[0] - keo.lx; UZ.y += p[1] - keo.ly; keo.lx = p[0]; keo.ly = p[1]; kep(); truoc = ''; return; }
    canvas.style.cursor = !busy && diemTai(e) ? 'pointer' : UZ.k > 1.001 ? 'grab' : 'default';
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => canvas.addEventListener(n, (e) => { ngon.delete(e.pointerId); if (ngon.size < 2) chum = null; if (n !== 'pointerleave') keo = null; }));
  canvas.addEventListener('click', (e) => { if (daKeo) { daKeo = false; return; } const t = diemTai(e); if (t && !busy) action(t); }); /* vừa kéo dời khung thì không tính là chạm */

  /* đường bay của một cụm khói: từ nguồn tới điểm tụ trong mây, cong lên như drift() của 3D */
  function khoi(img, tu, so, tong, toc, co, time) {
    const [x0, y0] = tu, [x1, y1] = A.Moc_KhoiDen;
    for (let i = 0; i < so; i++) {
      const t = (time * toc + i / tong) % 1, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * 0.46 * G.dv + Math.sin(i * 16) * t * 0.14 * G.dv;
      const r = co * G.dv * (0.16 + t) / 2; c.globalAlpha = Math.sin(Math.PI * t) * 0.78; c.drawImage(img, x - r, y - r, 2 * r, 2 * r);
    }
    c.globalAlpha = 1;
  }
  /* khối mưa: bốn góc đỉnh, bốn góc đáy (ảnh chiếu của hộp mưa 3D); giọt rơi thẳng từ đỉnh xuống đáy cùng vị trí ngang */
  const giua = (q, u, v) => { const [a, b, cc, d] = q; /* thứ tự mốc: (x−,y−), (x−,y+), (x+,y−), (x+,y+) */ return [a[0] + (cc[0] - a[0]) * u + (b[0] - a[0]) * v, a[1] + (cc[1] - a[1]) * u + (b[1] - a[1]) * v]; };
  function mua(mau, time) {
    c.save(); c.strokeStyle = mau; c.globalAlpha = 0.85; c.lineWidth = Math.max(1.4, 0.03 * G.dv); c.lineCap = 'round'; c.beginPath();
    for (let i = 0; i < 260; i++) {
      const t = (time * 1.22 + i * 0.618) % 1, u = (i * 0.754877) % 1, v = (i * 0.56984) % 1, p = giua(G.dinh, u, v), q = giua(G.day, u, v);
      const x = p[0] + (q[0] - p[0]) * t + t * 0.17 * G.dv, y = p[1] + (q[1] - p[1]) * t, L = 0.3 * G.dv;
      c.moveTo(x, y); c.lineTo(x + L * 0.09, y + L);
    }
    c.stroke(); c.restore();
  }

  let truoc = '';
  const render = (s) => {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    S.dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = Math.round(w * S.dpr), H = Math.round(h * S.dpr);
    const key = [W, H, s.step, s.factory, s.traffic, s.filter, s.seen?.join(), s.result?.ph, s.running, soHop.map((r) => r.map(Math.round).join()).join(';')].join('|');
    const nhip = soDem++ % 8 === 0; /* mỗi 8 khung vẽ lại và đo lại tấm nổi (tấm mở, thu, đổi chỗ không báo cho sơ đồ) */
    if (!s.running && truoc === key && !nhip) return;
    truoc = key; busy = !!s.running; targets = [];
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    if (UZ.k > 1.001) kep(); /* khung chuẩn: canh vừa sân khấu; đang phóng: nhân k quanh tâm sân khấu rồi dời */
    const k0 = Math.min(W / VW, H / VH), k = (S.k = k0 * UZ.k); S.ox = W / 2 + ((W - VW * k0) / 2 - W / 2) * UZ.k + UZ.x; S.oy = H / 2 + ((H - VH * k0) / 2 - H / 2) * UZ.k + UZ.y; S.R = { x: 0, y: 0, w: W, h: H };
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#b9cbe0'; c.fillRect(0, 0, W, H / 2); c.fillStyle = '#a8b99a'; c.fillRect(0, H / 2, W, H / 2); /* ngoài cả lề cảnh (khổ quá dẹt hay quá cao) */
    c.setTransform(k, 0, 0, k, S.ox, S.oy); N.batDau();
    tamNoi(nhip).forEach((r, i) => N.vung('tam_noi_' + i, ...r));
    const [lx, ly] = G.le, img = s.traffic === 'cao' ? IMG.nhieu : IMG.it;
    c.drawImage(img, -lx, -ly, VW + 2 * lx, VH + 2 * ly);
    const time = s.time || 0, phase = s.progress || 0;

    /* van tháp xử lí: đỏ khi tắt, xanh khi bật (cùng màu vanMat của 3D) */
    { const v = G.B.Scrub_Van, r = Math.max(3.2, v.w * 0.75); c.beginPath(); c.arc(v.x + v.w / 2, v.y + v.h / 2, r, 0, 6.2832); c.fillStyle = s.filter ? '#2e9d5b' : '#b3473c'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = '#ffffff'; c.stroke(); }
    /* mây: hai tấm như 3D, ngả màu acid theo tiến trình lượt */
    const [mx, my] = A.Moc_VungMay, acid = s.running ? Math.max(0, Math.min(1, (phase - 0.18) / 0.35)) : 0;
    for (const [dx, dy, ww, hh, op] of [[0.205, -0.13, 5.7, 1.75, 0.64], [-0.205, 0.13, 4.95, 1.83, 0.96]]) {
      const cw = ww * G.dv, ch = hh * G.dv, x = mx + dx * G.dv - cw / 2, y = my - dy * G.dv - ch / 2;
      c.globalAlpha = op * (1 - acid); c.drawImage(mayTrang, x, y, cw, ch); c.globalAlpha = op * acid; c.drawImage(mayAcid, x, y, cw, ch);
    }
    c.globalAlpha = 1;
    if (s.running) {
      khoi(khoiMay, A.Moc_Stack_Mieng, s.factory === 'cao' ? 19 : 11, 19, 0.31, 2.0, time);
      khoi(khoiXe, A.Moc_Xe_1_OngXa, s.traffic === 'cao' ? 8 : 4, 8, 0.29, 1.1, time);
      if (phase > 0.4) mua(rainColor(s.result?.ph ?? s.rainPH), time);
    }

    /* vùng chạm: món nhỏ trước (vùng nhà máy ôm cả ống dẫn sang tháp) */
    const xe = gop(G.B.Xe_1, G.B.Xe_3, ...(s.traffic === 'cao' ? [G.B.Xe_2] : []));
    const vung = { rain: toiThieu(G.R.tram, 46), filter: G.R.thap, traffic: toiThieu(xe, 30), factory: G.R.nha_may };
    /* vùng cấm của bộ nhãn: món nhỏ không bị chip che; nhà máy thì không (thẻ đứng trên thân xưởng như 3D, vùng nhà máy lại ôm cả ống dẫn sang tháp) */
    for (const [key, r] of Object.entries(vung)) { targets.push({ key, ...r }); if (key !== 'factory') N.vung(key, r.x, r.y, r.w, r.h); }

    /* chip: neo thẻ của 3D (Moc_Ten_*) rơi trong hộp món thì đặt ngay trên hộp (như 12-38), giao thông đặt dưới hàng xe */
    const chip = (id, text) => {
      const line = (s.step === 0 && s.seen?.includes(id)) || (id === 'filter' && s.filter) ? '#43856f' : undefined, r = vung[id], d = N.chipDo(text);
      const hop = [r.x, r.y, r.x + r.w, r.y + r.h];
      if (id === 'traffic') return N.chip(text, A.Moc_Ten_GiaoThong[0], r.y + r.h + d.h / 2 + 3, { line, hop, huong: 1 });
      if (id === 'factory') return N.chip(text, ...A.Moc_Ten_NhaMay, { line }); /* như thẻ 3D: đứng ở neo trên thân xưởng (vùng nhà máy ôm cả ống khói nên mép trên là đỉnh ống, xa xưởng) */
      const ax = { filter: A.Moc_Ten_Thap, rain: A.Moc_Ten_Tram }[id][0];
      return N.chip(text, ax, r.y - d.h / 2 - 4, { line, hop });
    };
    chip('factory', NAMES.factory + ' · SO₂, NOₓ');
    chip('filter', NAMES.filter + (s.filter ? ' · bật' : ' · tắt'));
    chip('traffic', NAMES.traffic + ' · NOₓ');
    const ph = s.result?.ph;
    chip('rain', NAMES.rain + (Number.isFinite(ph) ? ' · pH ' + phText(ph) : ''));
    if (s.running && phase > 0.2) N.chip('Tạo acid trong mây', mx, my - 0.9 * G.dv - 14, { dich: true });
    N.ghi('mua_acid');
    for (const n of window.__kiemChuCanh.mua_acid.nhan) { const key = Object.keys(NAMES).find((id) => n.s.startsWith(NAMES[id])); if (key) targets.unshift({ key, x: n.x, y: n.y, w: n.w, h: n.h }); }
    window.__kiemCanh2d = { uz: () => ({ ...UZ }), diem: (id) => { const r = vung[id]; return r ? [S.ox + (r.x + r.w / 2) * S.k, S.oy + (r.y + r.h / 2) * S.k] : null; }, vung: () => vung };
  };
  /* giao diện phóng của bộ máy (shell/labui.js zoomBox đọc): − % + , bấm số về khung chuẩn, dòng nhắc theo chế độ kéo */
  render.zoom = {
    zoomBy: (f) => phong(f), zoomReset: () => { UZ.k = 1; UZ.x = UZ.y = 0; canvas.style.touchAction = 'manipulation'; truoc = ''; },
    zoomPct: () => Math.round(UZ.k * 20) * 5, dragMode: () => (UZ.k > 1.001 ? 'doi2d' : 'phong2d'),
    stage: { onFrame: (f) => khiVe.push(f) },
  };
  const ve = (s) => { for (const f of khiVe) f(0); render(s); };
  ve.zoom = render.zoom;
  return ve;
}
