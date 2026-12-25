// SÂN KHẤU 2D: ảnh mặt cắt chiếu từ chính tệp 3D, cắt thành từng mảnh bằng ảnh mặt nạ; máu chạy cùng đường, cùng màu với 3D. Cùng giao kèo với san_3d.js.
import { TUYEN, TUYEN_LO, LO, MANH, KHUNG, RA, CAT, KHOANG, benTrai } from './duong_mau.js';
import { MAT_NA } from './mat_na.js';
import { boHoa, mauO2, css } from './mo_hinh.js';
import { taoHat } from './hat_mau.js';
import { TOI, veNen } from './nen.js';
import { CHU_KI, MOC, hinhThe } from './chu_ki.js';
const NHA = new URL('../../../assets/models/s11_tuan_hoan/', import.meta.url), VAT = ['tim_con_trung', 'tim_ca', 'tim_ech', 'tim_nguoi'], PX = 1000;
const anh = (t) => new Promise((ok, loi) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => loi(new Error('Không tải được ' + t)); i.src = new URL(t, NHA).href; });
const vai = () => { const c = document.createElement('canvas'); c.width = c.height = PX; return c; };
export async function napHinh() {
  const ds = await Promise.all(VAT.map(async (v) => {
    const [a, m, nhip] = await Promise.all([anh(v + '.webp'), anh(v + '_mat_na.png'), anh(v + '_nhip.webp')]), ca = vai(), g = ca.getContext('2d', { willReadFrequently: true }); g.drawImage(a, 0, 0); const A = g.getImageData(0, 0, PX, PX).data;
    const cm = vai(), gm = cm.getContext('2d', { willReadFrequently: true }); gm.drawImage(m, 0, 0); const M = gm.getImageData(0, 0, PX, PX).data, ma = new Uint8Array(PX * PX), manh = {}, hop = {};
    for (let i = 0; i < PX * PX; i++) { let r = M[i * 4 + 3] ? M[i * 4] : 0; if (!r && A[i * 4 + 3]) for (const d of [-1, 1, -PX, PX, -PX - 1, PX + 1, -2, 2, -2 * PX, 2 * PX]) { const j = i + d; if (j >= 0 && j < PX * PX && M[j * 4 + 3]) { r = M[j * 4]; break; } } ma[i] = r; if (r) { const x = i % PX, y = (i / PX) | 0, b = (hop[r] ||= [PX, PX, 0, 0]); b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } }
    for (const [r, id] of Object.entries(MAT_NA[v].manh)) { const b = hop[r]; if (!b) continue; const w = b[2] - b[0] + 1, h = b[3] - b[1] + 1, c = document.createElement('canvas'), s = document.createElement('canvas'); c.width = s.width = w; c.height = s.height = h; const I = new ImageData(w, h), J = new ImageData(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y + b[1]) * PX + x + b[0]; if (ma[i] !== +r) continue; const o = (y * w + x) * 4; I.data.set(A.subarray(i * 4, i * 4 + 4), o); J.data.set([255, 246, 224, A[i * 4 + 3]], o); }
      c.getContext('2d').putImageData(I, 0, 0); s.getContext('2d').putImageData(J, 0, 0); manh[id] = { c, s, x: b[0], y: b[1] }; }
    return [v, { a, ma, manh, nhip }]; /* nhip: 12 ảnh của một nhịp, xếp 4 × 3, chưa có mạch máu */
  }));
  return Object.fromEntries(ds);
}
export function taoSan(host, hinh) {
  const cv = document.createElement('canvas'); cv.className = 'lk-canvas th-2d'; host.append(cv); const g = cv.getContext('2d');
  const lop = document.createElement('div'); lop.className = 'lk-tags'; host.append(lop);
  const S = { hien: [], tach: 0, tachDich: 0, chon: null, re: null, chay: false, k: null, lo: 0, may: null, tn: 0, toc: 0.2, dung: false, den: null, gan: false, mo: 0, tam: null, hep: 1, z: 1, ox: 0, oy: 0 }, ins = { l: 0, t: 0, r: 0, b: 0 }, nh = new Map(), fr = [];
  /* ô vẽ của từng tim: góc trái trên và cạnh của ảnh, theo điểm ảnh CSS */
  function o(v) { /* có mảnh đang xem gần: phóng quanh mảnh đó */
    const [X, Y, c] = o0(v); if (!S.mo || !S.tam || S.hien.length !== 1) return [X, Y, c];
    const m = hinh[v].manh[S.tam], W = host.clientWidth, H = host.clientHeight, u = (m.x + m.c.width / 2) / PX + (MANH[v][S.tam].ben || 0) * RA * S.tach, w = (m.y + m.c.height / 2) / PX, Z = Math.max(1.15, Math.min(2.4, 0.62 / Math.max(m.c.width, m.c.height) * PX));
    const c2 = c * (1 + (Z - 1) * S.mo), px = X + u * c, py = Y + w * c, gx = W * (0.5 + (ins.l - ins.r) / 2), gy = H * (0.5 + (ins.t - ins.b) / 2); return [px + (gx - px) * S.mo - u * c2, py + (gy - py) * S.mo - w * c2, c2];
  }
  function o0(v) {
    const W = host.clientWidth, H = host.clientHeight, x = ins.l * W + 14, y = ins.t * H + 6, w = W * (1 - ins.l - ins.r) - 28, h = H * (1 - ins.t - ins.b) - 12, n = S.hien.length;
    if (n === 1) { const r = 1 + 0.4 * S.tach, cao = Math.min(1, MAT_NA[v].cao * 1.1), c = Math.min(w / (v === 'tim_nguoi' ? 0.86 : v === 'tim_con_trung' ? KHOANG.ru * 2 + 0.05 : 1) / r, h / Math.max(cao, 0.5)) * S.z; return [x + w / 2 - c * (v === 'tim_con_trung' ? KHOANG.u : 0.5) + S.ox, y + h / 2 - c * (v === 'tim_con_trung' ? KHOANG.v : 0.5) + S.oy, c]; }
    const i = S.hien.indexOf(v), hep = w / h < 1.15, cot = hep ? 2 : 4, c = Math.min(w / cot, h / (hep ? 2 : 1)) * S.z, hang = hep ? 2 : 1;
    return [x + w / 2 + ((i % cot) - cot / 2) * c + S.ox, y + h / 2 + (((i / cot) | 0) - hang / 2) * c + S.oy, c];
  }
  const roi = (v, id, ben) => [(ben ?? MANH[v][id]?.ben ?? 0) * RA * S.tach, 0], doi = (v, id) => S.tach > 0.001 && v === 'tim_nguoi' && MANH[v][id].ben === 0;
  /* vẽ một mảnh; mảnh chung hai nửa thì vẽ hai lần, mỗi lần cắt một phía của đường qua vách */
  function veManh(v, id, a, m, x, y, c, q) { for (const b of doi(v, id) ? [-1, 1] : [null]) { const dx = roi(v, id, b ?? undefined)[0] * c; g.save(); if (b) { const X = (u) => x + u * c + dx, Y = (w) => y + w * c, u0 = CAT.u - CAT.du * 4, v0 = CAT.v - CAT.dv * 4, u1 = CAT.u + CAT.du * 4, v1 = CAT.v + CAT.dv * 4; g.beginPath(); g.moveTo(X(u0), Y(v0)); g.lineTo(X(u1), Y(v1)); g.lineTo(X(u1 + b * 3), Y(v1)); g.lineTo(X(u0 + b * 3), Y(v0)); g.clip(); } g.drawImage(a, x + m.x * q + dx, y + m.y * q, m.c.width * q, m.c.height * q); g.restore(); } }
  /* sau = true: hạt trong mạch nằm sau quả tim, vẽ trước để thành tim che đi */
  function hat(x, y, c, sau) { S.may.moi((p, a, b, f, l) => { if ((p[2] > 0.004) !== sau) return; const A = mauO2(boHoa(a, S.k, S.lo)), B = mauO2(boHoa(b, S.k, S.lo)), px = x + (p[0] + l[0] * S.hep / KHUNG) * c, py = y + (p[1] - l[1] * S.hep / KHUNG) * c, R = Math.max(2.4, 0.0112 * c); g.fillStyle = css(A.map((z, i) => Math.round(z + (B[i] - z) * f))); g.beginPath(); g.arc(px, py, R, 0, 7); g.fill(); g.lineWidth = 0.9; g.strokeStyle = 'rgba(255,255,255,.75)'; g.stroke(); }); }
  /* quả tim đang đập: hoà hai ảnh kề nhau của dãy nhịp, rồi phủ mạch máu trong mờ lên trên */
  function veNhip(v, x, y, c, q) {
    const a = hinh[v].nhip, w = a.width / 4, t = S.tn; let i = MOC.length - 1; while (i > 0 && MOC[i] > t) i--; const cuoi = i === MOC.length - 1, f = cuoi ? 1 : (t - MOC[i]) / (MOC[i + 1] - MOC[i]);
    const khung = (n, al) => { g.globalAlpha = al; g.drawImage(a, (n % 4) * w, ((n / 4) | 0) * w, w, w, x, y, c, c); g.globalAlpha = 1; }; khung(cuoi ? 0 : i, 1); if (!cuoi && f > 0.02) khung(i + 1, f);
    if (v !== 'tim_con_trung') for (const [id, m] of Object.entries(hinh[v].manh)) if (/mach/.test(id) && !/^van/.test(id)) { g.globalAlpha = 0.42; veManh(v, id, m.c, m, x, y, c, q); g.globalAlpha = 1; }
  }
  function ve() {
    const W = host.clientWidth, H = host.clientHeight, k = Math.min(3, (devicePixelRatio || 1) * (window.__uiZoom || 1)); if (!W || !H) return; if (cv.width !== Math.round(W * k) || cv.height !== Math.round(H * k)) { cv.width = Math.round(W * k); cv.height = Math.round(H * k); }
    g.setTransform(k, 0, 0, k, 0, 0); veNen(g, W, H);
    for (const v of S.hien) { const [x, y, c] = o(v), q = c / PX, mot = S.hien.length === 1;
      if (mot && v === 'tim_con_trung') { g.beginPath(); g.ellipse(x + KHOANG.u * c, y + KHOANG.v * c, KHOANG.ru * c, KHOANG.rv * c, 0, 0, 7); g.fillStyle = 'rgba(201,215,154,.35)'; g.fill(); g.setLineDash([7, 7]); g.lineWidth = 1.5; g.strokeStyle = '#8d9c4c'; g.stroke(); g.setLineDash([]); }
      if (mot && S.chay && S.may) hat(x, y, c, true);
      if (mot && S.chay) veNhip(v, x, y, c, q);
      else if (!mot || !S.tach) g.drawImage(hinh[v].a, x, y, c, c);
      else for (const [id, m] of Object.entries(hinh[v].manh)) veManh(v, id, m.c, m, x, y, c, q);
      if (!mot) continue;
      if (S.lo > 0) for (const id of ['dong_mach_chu']) { const m = hinh[v].manh[id], n = (m.n ||= Object.assign(document.createElement('canvas'), { width: m.c.width, height: m.c.height })), k2 = n.getContext('2d'); if (m.pt !== S.lo) { m.pt = S.lo; k2.globalCompositeOperation = 'copy'; k2.drawImage(m.s, 0, 0); k2.globalCompositeOperation = 'source-in'; k2.fillStyle = css(mauO2(boHoa('P', S.k, S.lo))); k2.fillRect(0, 0, n.width, n.height); } g.globalAlpha = 0.6; veManh(v, id, n, m, x, y, c, q); g.globalAlpha = 1; }
      if (S.mo > 0 && S.tam) { const m = hinh[v].manh[S.tam]; g.fillStyle = `rgba(${TOI ? '13,9,12' : '221,229,240'},${0.74 * S.mo})`; g.fillRect(0, 0, W, H); veManh(v, S.tam, m.c, m, x, y, c, q); }
      if (!S.gan) for (const id of new Set([S.re, S.chon])) { const m = id && hinh[v].manh[id]; if (!m) continue; g.globalAlpha = id === S.chon ? 0.5 : 0.25; veManh(v, id, m.s, m, x, y, c, q); g.globalAlpha = 1; }
      if (S.lo > 0) { const r = (0.007 + 0.018 * Math.sqrt(S.lo / 50)) * c; g.fillStyle = '#3a1230'; g.beginPath(); g.ellipse(x + LO.u * c, y + LO.v * c, r * 1.7, r, 0, 0, 7); g.fill(); }
      if (S.chay && S.may) hat(x, y, c, false);
    }
    nhan();
  }
  function nhan() { /* nhãn đứng trên điểm neo; đụng nhau thì đẩy lên, không ra ngoài sân khấu */
    const W = host.clientWidth, H = host.clientHeight, dat = [], ds = [...nh.values()].map((n) => { const [x, y, c] = o(n.vat), r = n.manh ? roi(n.vat, n.manh) : [0, 0]; return { n, x: x + (n.at[0] + r[0]) * c, y: y + (n.at[1] + r[1]) * c }; }).sort((a, b) => b.y - a.y);
    ds.forEach(({ n, x, y }) => { const w = n.el.offsetWidth, h = n.el.offsetHeight + 4, cx = Math.min(Math.max(x, ins.l * W + w / 2 + 6), W * (1 - ins.r) - w / 2 - 6); let t = y - h - 4; for (let i = 0; i < 6; i++) { const d = dat.find((q) => Math.abs(q.cx - cx) < (q.w + w) / 2 + 4 && Math.abs(q.t - t) < h); if (!d) break; t = d.t - h; } t = Math.min(H - h, Math.max(ins.t * H + 2, t)); dat.push({ cx, t, w }); n.el.style.transform = `translate(${Math.round(cx - w / 2)}px,${Math.round(t)}px)`; });
  }
  function trung(e) { const b = cv.getBoundingClientRect(), k = b.width / Math.max(1, host.clientWidth), X = (e.clientX - b.left) / k, Y = (e.clientY - b.top) / k;
    for (const v of S.hien) { const [x, y, c] = o(v); for (const [id, m] of Object.entries(hinh[v].manh).reverse()) { for (const b of doi(v, id) ? [-1, 1] : [undefined]) { const r = roi(v, id, b), u = Math.floor(((X - x) / c - r[0]) * PX), w = Math.floor(((Y - y) / c - r[1]) * PX); if (u < m.x || w < m.y || u >= m.x + m.c.width || w >= m.y + m.c.height || u < 0 || w < 0 || u >= PX || w >= PX) continue; if (b && benTrai(u / PX, w / PX) !== b > 0) continue; if (MAT_NA[v].manh[hinh[v].ma[w * PX + u]] === id) return [v, id]; } } } return null; }
  let last = performance.now(); const vong = (t) => { const dt = Math.min(0.05, (t - last) / 1000); last = t; fr.forEach((f) => f(dt)); ve(); requestAnimationFrame(vong); };
  return {
    loai: '2d', stage: { setInsets(v = {}) { ['l', 't', 'r', 'b'].forEach((k) => { ins[k] = v[k] || 0; }); }, onFrame: (f) => fr.push(f), advance(dt) { fr.forEach((f) => f(dt)); ve(); } },
    dat(vats, k) { Object.assign(S, { hien: vats, k, chon: null, re: null, tach: 0, tachDich: 0, chay: false, lo: 0, may: null, tn: 0, toc: 0.2, dung: false, den: null, gan: false, mo: 0, tam: null, hep: 1, z: 1, ox: 0, oy: 0 }); this.nhan([]); },
    nhan(ds) { lop.replaceChildren(); nh.clear(); ds.forEach((n) => { const el = document.createElement('button'); el.type = 'button'; el.className = 'lk-tag' + (n.sang ? ' is-active' : ''); el.innerHTML = '<i></i><span></span>'; el.firstChild.style.background = n.mau; el.lastChild.textContent = n.text; el.onclick = () => { if (n.manh) this.onPick?.(n.vat, n.manh); }; lop.append(el); nh.set(n.vat + '|' + n.id, { ...n, el }); }); },
    chon(id, gan = false) { S.chon = id; S.gan = !!(id && gan && hinh[S.hien[0]].manh[id]); if (S.gan) { S.tam = id; S.z = 1; S.ox = S.oy = 0; } }, dangGan: () => S.gan,
    tachRoi(x) { S.tachDich = +x; }, dangTach: () => S.tachDich, nhip: () => ({ tn: S.tn, dung: S.dung, toc: S.toc, pha: S.den != null }), datNhip(o) { S.den = null; Object.assign(S, o); },
    /* xem riêng một pha: tua tới đầu pha, chạy chậm qua pha rồi dừng ở điểm giữa */
    xemPha(tu, giua) { S.may?.tua(S.tn, tu); S.tn = tu; S.den = giua; S.dung = false; },
    chay(b) { if (b) S.tach = S.tachDich = 0; if (b && !S.chay) S.may = taoHat(TUYEN[S.hien[0]], 260, S.hien[0] === 'tim_con_trung' ? 90 : 190); S.chay = b; },
    moLo(pt) { S.lo = pt; S.may?.themLo(TUYEN_LO, pt); }, onPick: null, khung() {},
    cap(dt) { S.mo += ((S.gan ? 1 : 0) - S.mo) * (1 - Math.exp(-dt * 6)); if (!S.gan && S.mo < 0.005) S.mo = 0; S.tach += (S.tachDich - S.tach) * (1 - Math.exp(-dt * 5)); if (Math.abs(S.tachDich - S.tach) < 0.002) S.tach = S.tachDich; if (S.chay && S.may) { let dn = S.dung ? 0 : dt * (S.den != null ? 0.2 : S.toc); if (S.den != null && S.tn + dn >= S.den) { dn = Math.max(0, S.den - S.tn); S.dung = true; S.den = null; } S.tn = (S.tn + dn) % CHU_KI; const H = hinhThe(S.tn); S.hep = 1 - 0.3 * Math.max(H.that, H.nhi); if (dn) S.may.buoc(dn, S.tn); } },
    noi() {
      let d = null; cv.addEventListener('pointerdown', (e) => { d = { x: e.clientX, y: e.clientY, ox: S.ox, oy: S.oy, di: false }; cv.setPointerCapture(e.pointerId); });
      cv.addEventListener('pointermove', (e) => { if (d) { const dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.hypot(dx, dy) > 6) d.di = true; if (d.di && S.z > 1) { S.ox = d.ox + dx; S.oy = d.oy + dy; } return; } const t = trung(e); S.re = t && t[1]; cv.style.cursor = t ? 'pointer' : ''; });
      cv.addEventListener('pointerup', (e) => { const x = d; d = null; if (x && !x.di) { const t = trung(e); if (t) this.onPick?.(...t); } });
      cv.addEventListener('wheel', (e) => { e.preventDefault(); this.zoomBy(e.deltaY < 0 ? 1.08 : 1 / 1.08); }, { passive: false }); requestAnimationFrame(vong);
    },
    zoomBy(k) { S.z = Math.max(1, Math.min(4, S.z * k)); if (S.z === 1) S.ox = S.oy = 0; }, zoomReset() { S.z = 1; S.ox = S.oy = 0; }, zoomPct: () => Math.round(S.z * 100), dragMode: () => (S.z > 1 ? 'doi2d' : 'phong2d'),
  };
}
