// BỘ MÁY VẬT MẪU · NHÃN CÓ ĐƯỜNG CHỈ: nhãn đứng ngoài vật, nét mảnh nối tới chấm neo nằm trên mảnh. 2D và 3D dùng chung. Bật bằng K.chiDan = true (mặc định tắt: khuôn đặt nhãn như cũ).
// Luật xếp: nhãn không đè vật, không đè nhau, không đè tấm nổi; đường chỉ không cắt nhau, không chạy dưới nhãn khác. Hết chỗ thì bỏ nhãn phụ (phu: true) trước, nhãn cần cho việc của màn giữ lại.
import { tamChe } from './vung_trong.js';
export const O = 8; /* cạnh ô lưới dò chỗ trống, điểm ảnh */

// ---------- Phần thuần số (thử bằng node) ----------
/* lưới chỗ có vật → bảng cộng dồn, hỏi "chữ nhật này đè lên vật bao nhiêu phần" trong một phép tính */
export function bangCong(co, nx, ny) { const B = new Int32Array((nx + 1) * (ny + 1)); for (let y = 0; y < ny; y++) { let h = 0; for (let x = 0; x < nx; x++) { h += co[y * nx + x]; B[(y + 1) * (nx + 1) + x + 1] = B[y * (nx + 1) + x + 1] + h; } } return { B, nx, ny }; }
export function phanDe({ B, nx, ny }, x0, y0, x1, y1) { const a = Math.max(0, Math.floor(x0 / O)), b = Math.max(0, Math.floor(y0 / O)), c = Math.min(nx, Math.ceil(x1 / O)), d = Math.min(ny, Math.ceil(y1 / O)), w = nx + 1; if (c <= a || d <= b) return 0; return (B[d * w + c] - B[b * w + c] - B[d * w + a] + B[b * w + a]) / ((c - a) * (d - b)); }
const cheo = (a, b, c, d) => { const f = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]), s1 = f(a, b, c), s2 = f(a, b, d), s3 = f(c, d, a), s4 = f(c, d, b); return s1 * s2 < 0 && s3 * s4 < 0; };
const chamHop = (a, b, r) => { if (Math.max(a[0], b[0]) < r[0] || Math.min(a[0], b[0]) > r[2] || Math.max(a[1], b[1]) < r[1] || Math.min(a[1], b[1]) > r[3]) return false; const trong = (p) => p[0] > r[0] && p[0] < r[2] && p[1] > r[1] && p[1] < r[3]; if (trong(a) || trong(b)) return true; const g = [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]]; return g.some((p, i) => cheo(a, b, p, g[(i + 1) % 4])); };
/* đầu chỉ ở mép nhãn: điểm của nhãn gần neo nhất, thụt vào khỏi góc bo */
export const dauChi = (x, y, w, h, n) => [Math.max(x + Math.min(12, w / 2), Math.min(x + w - Math.min(12, w / 2), n[0])), Math.max(y + 1, Math.min(y + h - 1, n[1]))].map((v, i) => (i === 0 && n[1] > y && n[1] < y + h ? (n[0] < x ? x : n[0] > x + w ? x + w : v) : v));
/* nhan: [{ id, w, h, neo:[x, y], phu, cu:[x, y] | null }]; bang: bangCong; che: tấm nổi [l, t, r, b]; giu: sức níu chỗ cũ (0–1). Trả { id: [x, y] } (nhãn không có trong kết quả = đã bỏ) */
export function xepNhan(W, H, nhan, bang, che, { giu = 0, dinh = 52, le = 6, giua = 7 } = {}) {
  const UV = nhan.map((n) => {
    const { w, h, neo } = n, tui = new Map(), them = (x, y) => {
      if (x < le || y < dinh || x + w > W - le || y + h > H - le) return; for (const r of che) if (x < r[2] + le && x + w > r[0] - le && y < r[3] + le && y + h > r[1] - le) return;
      const de = phanDe(bang, x - giua, y - giua, x + w + giua, y + h + giua); if (de > 0 && n.phu) return; const d = dauChi(x, y, w, h, neo), dai = Math.hypot(d[0] - neo[0], d[1] - neo[1]); const k = Math.round((x + w / 2) / 72) + ',' + Math.round(y / 34), c = tui.get(k); if (c && dai >= c.gia) return; for (const r of che) if (chamHop(d, neo, r)) return;
      let tren = 0; const m = Math.max(1, Math.round(dai / 16)); for (let i = 1; i < m; i++) { const u = i / m, px = d[0] + (neo[0] - d[0]) * u, py = d[1] + (neo[1] - d[1]) * u; tren += phanDe(bang, px, py, px + 1, py + 1); }
      const nghieng = dai > 1 ? Math.min(Math.abs(d[0] - neo[0]), Math.abs(d[1] - neo[1])) / dai : 0; /* chỉ ngang hoặc dọc nhìn gọn hơn chỉ chéo */
      const gia = dai + tren * 9 + nghieng * 26 + (dai < 16 ? (16 - dai) * 6 : 0) + (de > 0 ? 700 + 2600 * de : 0) + (n.cu ? giu * Math.hypot(x - n.cu[0], y - n.cu[1]) : 0);
      if (!c || gia < c.gia) tui.set(k, { x, y, gia, d, r: [x, y, x + w, y + h] }); };
    if (n.cu) them(n.cu[0], n.cu[1]); for (let y = dinh; y + h < H; y += O) for (let x = le; x + w < W; x += 12) them(x, y);
    return { n, ds: [...tui.values()].sort((a, b) => a.gia - b.gia).slice(0, 30) };
  });
  const thu = UV.map((q, i) => i).sort((a, b) => (UV[a].n.phu ? 1 : 0) - (UV[b].n.phu ? 1 : 0) || UV[a].ds.length - UV[b].ds.length), it = thu.map((i) => (UV[i].ds[0] ? Math.min(UV[i].ds[0].gia, UV[i].n.phu ? 900 : 1e5) : UV[i].n.phu ? 900 : 1e5)), con = it.map((_, k) => it.slice(k).reduce((a, b) => a + b, 0)); con.push(0);
  let tot = null, totGia = Infinity, dem = 0; const dat = [];
  const hop2 = (p, q) => !(p.r[0] < q.r[2] + 6 && p.r[2] > q.r[0] - 6 && p.r[1] < q.r[3] + 5 && p.r[3] > q.r[1] - 5) && !cheo(p.d, p.neo, q.d, q.neo) && !chamHop(p.d, p.neo, q.r) && !chamHop(q.d, q.neo, p.r);
  (function di(k, gia) {
    if (gia + con[k] >= totGia || dem > 60000) return; if (k === thu.length) { totGia = gia; tot = dat.slice(); return; } dem++;
    const { n, ds } = UV[thu[k]]; for (const c of ds) { if (gia + c.gia + con[k + 1] >= totGia) break; const p = { ...c, neo: n.neo, id: n.id }; if (dat.every((q) => hop2(p, q))) { dat.push(p); di(k + 1, gia + c.gia); dat.pop(); } }
    di(k + 1, gia + (n.phu ? 900 : 1e5)); /* bỏ nhãn này */
  })(0, 0);
  return Object.fromEntries((tot || []).map((p) => [p.id, [p.x, p.y]]));
}

// ---------- Phần hiện lên sân khấu ----------
const CSS = `.vm-chi { position:absolute; inset:0; width:100%; height:100%; pointer-events:none; overflow:visible; } .vm-chi path { fill:none; stroke:rgba(12,8,14,.55); stroke-width:3.6; stroke-linecap:round; } .vm-chi path + path { stroke:rgba(255,255,255,.92); stroke-width:1.5; } .vm-chi circle { stroke:#fff; stroke-width:1.6; } .vm-chi g { transition:opacity .18s; } .vm-lop .lk-tag { transition:opacity .18s; will-change:transform; }`;
const NS = 'http://www.w3.org/2000/svg', el = (t, cha, a = {}) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); cha.append(e); return e; };
/* coVat(co, nx, ny): bài 2D hoặc 3D tự tô 1 vào các ô lưới có vật */
export function taoNhanChi(host, coVat) {
  if (!document.getElementById('vm-chi-css')) document.head.append(Object.assign(document.createElement('style'), { id: 'vm-chi-css', textContent: CSS }));
  const lop = document.createElement('div'); lop.className = 'lk-tags vm-lop'; host.append(lop); const svg = el('svg', lop, { class: 'vm-chi', 'aria-hidden': 'true' }), T = new Map(); let nghi = 9, cho = 0, doi = true, khoaChe = '', neoCu = '', che = [], choChe = 0, choTim = 0, bang = null;
  /* ds: [{ key, text, mau, sang, phu, bam(), neo(k) → [x, y] | null, so }]: neo(0) là điểm chính của bài; điểm đó khuất sau tấm nổi hay ra ngoài hình thì tìm điểm khác của mảnh trong neo(1 … so) */
  function dat(ds) { const con = new Set(ds.map((n) => n.key)); for (const [k, t] of T) if (!con.has(k)) { t.el.remove(); t.g.remove(); T.delete(k); }
    ds.forEach((n) => { let t = T.get(n.key); if (!t) { const e = document.createElement('button'); e.type = 'button'; e.className = 'lk-tag'; e.dataset.tag = n.key; e.innerHTML = '<i></i><span></span>'; e.style.opacity = 0; e.style.pointerEvents = 'none'; lop.append(e); const g = el('g', svg, { opacity: 0 }); t = { el: e, g, v: el('path', g), t: el('path', g), c: el('circle', g, { r: 4 }), p: null, d: null, k: 0 }; e.onclick = () => t.n.bam?.(); T.set(n.key, t); doi = true; }
      if (t.n?.text !== n.text) { t.el.lastChild.textContent = n.text; doi = true; } if (!t.n || !!t.n.phu !== !!n.phu) doi = true; t.el.firstChild.style.background = n.mau; t.c.setAttribute('fill', n.mau); t.el.classList.toggle('is-active', !!n.sang); t.n = n; }); }
  function hien(t, b) { if (t.b === b) return; t.b = b; t.el.style.opacity = b ? 1 : 0; t.el.style.visibility = b ? '' : 'hidden'; t.el.style.pointerEvents = b ? '' : 'none'; t.g.setAttribute('opacity', b ? 1 : 0); }
  function khung(dt) {
    const W = host.clientWidth, H = host.clientHeight; if (!W || !H) return; if ((choChe -= dt) <= 0) { choChe = 0.15; che = tamChe(host); const k = JSON.stringify([che, W, H]); if (k !== khoaChe) { khoaChe = k; doi = true; } }
    const thay = (n) => (n && n[0] > 8 && n[0] < W - 8 && n[1] > 8 && n[1] < H - 8 && !che.some((r) => n[0] > r[0] - 6 && n[0] < r[2] + 6 && n[1] > r[1] - 6 && n[1] < r[3] + 6) ? n : null), ds = [...T.values()]; const tim = (choTim -= dt) <= 0; if (tim) choTim = 0.3;
    ds.forEach((t) => { const g0 = t.n.neo(0), a = thay(g0); if (a) { t.k = 0; t.neo = a; return; } t.neo = t.k ? thay(t.n.neo(t.k)) : null; if (t.neo || !tim || !g0) return; let gan = Infinity; for (let k = 1; k <= (t.n.so || 0); k++) { const p = thay(t.n.neo(k)); if (!p) continue; const d = Math.hypot(p[0] - g0[0], p[1] - g0[1]); if (d < gan) { gan = d; t.k = k; t.neo = p; } } });
    const k = ds.map((t) => (t.neo ? Math.round(t.neo[0] / 1.5) + ',' + Math.round(t.neo[1] / 1.5) : '-')).join('|'); if (k !== neoCu) { neoCu = k; nghi = 0; } else nghi += dt; cho -= dt; /* nghi: hình đứng yên được bao lâu */
    const lucDung = nghi >= 0.18 && nghi - dt < 0.18; /* vừa dừng lại: xếp lại lần cuối, ít níu chỗ cũ hơn */
    if (ds.length && (doi || lucDung || (nghi < 0.18 && cho <= 0))) {
      const nx = Math.ceil(W / O), ny = Math.ceil(H / O), co = new Uint8Array(nx * ny); coVat(co, nx, ny); bang = bangCong(co, nx, ny); const dangDoi = nghi < 0.18 && !doi, z = ds.filter((t) => t.neo).map((t) => ({ id: t.n.key, w: t.el.offsetWidth, h: t.el.offsetHeight, neo: t.neo, phu: t.n.phu, cu: t.d })), kq = xepNhan(W, H, z, bang, che, { giu: dangDoi ? 0.8 : 0.25 });
      ds.forEach((t) => { t.d = kq[t.n.key] || null; if (t.d && (!t.p || !t.b)) t.p = t.d.slice(); }); doi = false; cho = 0.22; }
    const e = 1 - Math.exp(-dt * 9); ds.forEach((t) => { const b = !!(t.neo && t.d); t.an = Math.max(0, (t.an || 0) - dt);
      if (b && t.b && che.some((r) => t.p[0] < r[2] && t.p[0] + t.el.offsetWidth > r[0] && t.p[1] < r[3] && t.p[1] + t.el.offsetHeight > r[1])) t.an = 0.12; /* tấm nổi vừa đổi, trùm lên nhãn đang trượt: ẩn đi rồi hiện dần ở chỗ mới, không trượt ngang qua tấm */
      if (t.an) { hien(t, false); if (t.d) t.p = t.d.slice(); return; } hien(t, b); if (!b) return; const xa = Math.hypot(t.d[0] - t.p[0], t.d[1] - t.p[1]), f = xa * e > 700 * dt ? (700 * dt) / xa : e; /* trượt chậm dần, không quá 700 điểm ảnh mỗi giây */ t.p = t.p.map((x, i) => (Math.abs(t.d[i] - x) < 0.4 ? t.d[i] : x + (t.d[i] - x) * f)); const w = t.el.offsetWidth, h = t.el.offsetHeight, a = dauChi(t.p[0], t.p[1], w, h, t.neo), s = `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${t.neo[0].toFixed(1)} ${t.neo[1].toFixed(1)}`; t.el.style.transform = `translate(${t.p[0].toFixed(1)}px,${t.p[1].toFixed(1)}px)`; t.v.setAttribute('d', s); t.t.setAttribute('d', s); t.c.setAttribute('cx', t.neo[0].toFixed(1)); t.c.setAttribute('cy', t.neo[1].toFixed(1)); });
  }
  /* số để máy kiểm đọc: nhãn đang hiện, nhãn đã bỏ, đường chỉ */
  const so = () => [...T.values()].map((t) => ({ id: t.n.key, chu: t.n.text, phu: !!t.n.phu, hien: !!t.b, neo: t.neo, p: t.p, w: t.el.offsetWidth, h: t.el.offsetHeight, dau: t.b ? dauChi(t.p[0], t.p[1], t.el.offsetWidth, t.el.offsetHeight, t.neo) : null, yen: !!(t.b && t.d && Math.hypot(t.d[0] - t.p[0], t.d[1] - t.p[1]) < 1) }));
  return { dat, khung, so, catNhau: () => { const L = so().filter((t) => t.hien), kq = []; L.forEach((a, i) => L.slice(i + 1).forEach((b) => { if (cheo(a.dau, a.neo, b.dau, b.neo)) kq.push(a.chu + ' × ' + b.chu); })); return kq; } };
}
