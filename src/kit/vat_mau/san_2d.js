// BỘ MÁY VẬT MẪU · SÂN KHẤU 2D: ảnh chính diện chiếu từ chính tệp 3D, cắt thành từng mảnh bằng ảnh mặt nạ; hạt chảy cùng đường, cùng màu với 3D.
// Bài chỉ đưa một bản KHAI (K), xem kiem_khai.js. Cùng giao kèo với san_3d.js. Bài mốc: lessons/s11_tuan_hoan (tim 11-23).
import { TOI, veNen } from './nen.js';
const css = (c) => `rgb(${c.join(',')})`;
/* tệp của mỗi vật: <vật>.webp (ảnh), <vật>_mat_na.png (mỗi mảnh một mức đỏ, bảng ở K.MAT_NA), <vật>_nhip.webp (12 ảnh của một chu kì, xếp 4 × 3) */
export async function napHinh2D(K) {
  const NHA = K.nha, VAT = K.vat, PX = K.px || 1000, MAT_NA = K.MAT_NA;
  const anh = (t) => new Promise((ok, loi) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => loi(new Error('Không tải được ' + t)); i.src = new URL(t, NHA).href; });
  const vai = () => { const c = document.createElement('canvas'); c.width = c.height = PX; return c; };
  const ds = await Promise.all(VAT.map(async (v) => {
    const [a, m, nhip] = await Promise.all([anh(v + '.webp'), anh(v + '_mat_na.png'), anh(v + '_nhip.webp')]), ca = vai(), g = ca.getContext('2d', { willReadFrequently: true }); g.drawImage(a, 0, 0); const A = g.getImageData(0, 0, PX, PX).data;
    const cm = vai(), gm = cm.getContext('2d', { willReadFrequently: true }); gm.drawImage(m, 0, 0); const M = gm.getImageData(0, 0, PX, PX).data, ma = new Uint8Array(PX * PX), manh = {}, hop = {};
    for (let i = 0; i < PX * PX; i++) { let r = M[i * 4 + 3] ? M[i * 4] : 0; if (!r && A[i * 4 + 3]) for (const d of [-1, 1, -PX, PX, -PX - 1, PX + 1, -2, 2, -2 * PX, 2 * PX]) { const j = i + d; if (j >= 0 && j < PX * PX && M[j * 4 + 3]) { r = M[j * 4]; break; } } ma[i] = r; if (r) { const x = i % PX, y = (i / PX) | 0, b = (hop[r] ||= [PX, PX, 0, 0]); b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } }
    for (const [r, id] of Object.entries(MAT_NA[v].manh)) { const b = hop[r]; if (!b) continue; const w = b[2] - b[0] + 1, h = b[3] - b[1] + 1, c = document.createElement('canvas'), s = document.createElement('canvas'); c.width = s.width = w; c.height = s.height = h; const I = new ImageData(w, h), J = new ImageData(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y + b[1]) * PX + x + b[0]; if (ma[i] !== +r) continue; const o = (y * w + x) * 4; I.data.set(A.subarray(i * 4, i * 4 + 4), o); J.data.set([255, 246, 224, A[i * 4 + 3]], o); }
      c.getContext('2d').putImageData(I, 0, 0); s.getContext('2d').putImageData(J, 0, 0); manh[id] = { c, s, x: b[0], y: b[1] }; }
    return [v, { a, ma, manh, nhip }];
  }));
  const o = Object.fromEntries(ds); if (K.vo?.anh2d) o.them = { ngoai: await anh(K.vo.tep + '.webp').catch(() => null) /* chưa có ảnh vỏ thì bài vẫn chạy, chỉ không có màn vật nguyên */ }; /* vỏ ngoài (vật nguyên vẹn) cho bản 2D: ảnh render từ chính tệp 3D, tools/vat_mau_anh_vo.py */ return o;
}
export function taoSan2D(host, hinh, K) {
  const { MANH, MAT_NA, KHUNG, RA, TUYEN } = K, PX = K.px || 1000, DH = K.dongHo, CAT = K.cat || null, HAT_TOI_DA = K.hatToiDa || 260;
  const benTrai = (u, v) => (u - CAT.u) * CAT.dv - (v - CAT.v) * CAT.du > 0;
  const cv = document.createElement('canvas'); cv.className = 'lk-canvas th-2d'; host.append(cv); const g = cv.getContext('2d');
  const lop = document.createElement('div'); lop.className = 'lk-tags'; host.append(lop);
  const S0 = () => ({ chon: null, re: null, tach: 0, tachDich: 0, chay: false, may: null, tn: 0, toc: 0.2, dung: false, den: null, gan: false, mo: 0, tam: null, hep: 1, z: 1, ox: 0, oy: 0, ...(K.bien ? K.bien() : {}) });
  const VO = K.vo?.anh2d ? K.vo : null, anhNgoai = (VO && hinh.them?.ngoai) || null, NG = { dich: 0, a: 0, t: 0 }; /* vỏ ngoài: phủ lên ảnh mặt cắt, mờ dần khi mở; đập nhẹ theo chu kì như bản 3D */
  const oNgoai = (x, y, c) => { const A = VO.anh2d, k = (A.w || 1) * (1 - (VO.co ? VO.co(DH.hinhThe(NG.t)) : 0)); return [x + (A.u ?? 0.5) * c - c * k / 2, y + (A.v ?? 0.5) * c - c * k / 2, c * k]; };
  let alNgoai = null; if (anhNgoai) { const c = document.createElement('canvas'); c.width = c.height = 200; const gg = c.getContext('2d', { willReadFrequently: true }); gg.drawImage(anhNgoai, 0, 0, 200, 200); alNgoai = gg.getImageData(0, 0, 200, 200).data; }
  const S = { hien: [], k: null, ...S0() }, ins = { l: 0, t: 0, r: 0, b: 0 }, nh = new Map(), fr = [];
  /* ô vẽ của từng vật: góc trái trên và cạnh của ảnh, theo điểm ảnh CSS */
  function o(v) { /* có mảnh đang xem gần: phóng quanh mảnh đó */
    const [X, Y, c] = o0(v); if (!S.mo || !S.tam || S.hien.length !== 1) return [X, Y, c];
    const m = hinh[v].manh[S.tam], W = host.clientWidth, H = host.clientHeight, u = (m.x + m.c.width / 2) / PX + (MANH[v][S.tam].ben || 0) * RA * S.tach, w = (m.y + m.c.height / 2) / PX, Z = Math.max(1.15, Math.min(2.4, 0.62 / Math.max(m.c.width, m.c.height) * PX));
    const c2 = c * (1 + (Z - 1) * S.mo), px = X + u * c, py = Y + w * c, gx = W * (0.5 + (ins.l - ins.r) / 2), gy = H * (0.5 + (ins.t - ins.b) / 2); return [px + (gx - px) * S.mo - u * c2, py + (gy - py) * S.mo - w * c2, c2];
  }
  function o0(v) {
    const W = host.clientWidth, H = host.clientHeight, x = ins.l * W + 14, y = ins.t * H + 6, w = W * (1 - ins.l - ins.r) - 28, h = H * (1 - ins.t - ins.b) - 12, n = S.hien.length;
    if (n === 1) { const r = 1 + 0.4 * S.tach, cao = Math.min(1, MAT_NA[v].cao * 1.1), q = K.khung2d ? K.khung2d(v) : {}, c = Math.min(w / (q.w || 1) / r, h / Math.max(cao, 0.5)) * S.z; return [x + w / 2 - c * (q.u ?? 0.5) + S.ox, y + h / 2 - c * (q.v ?? 0.5) + S.oy, c]; }
    const i = S.hien.indexOf(v), hep = w / h < 1.15, cot = hep ? 2 : n, hang = hep ? Math.ceil(n / 2) : 1, c = Math.min(w / cot, h / hang) * S.z;
    return [x + w / 2 + ((i % cot) - cot / 2) * c + S.ox, y + h / 2 + (((i / cot) | 0) - hang / 2) * c + S.oy, c];
  }
  const roi = (v, id, ben) => [(ben ?? MANH[v][id]?.ben ?? 0) * RA * S.tach, 0], doi = (v, id) => S.tach > 0.001 && !!CAT && v === CAT.vat && MANH[v][id].ben === 0;
  /* vẽ một mảnh; mảnh chung hai nửa thì vẽ hai lần, mỗi lần cắt một phía của đường qua vách */
  function veManh(v, id, a, m, x, y, c, q) { for (const b of doi(v, id) ? [-1, 1] : [null]) { const dx = roi(v, id, b ?? undefined)[0] * c; g.save(); if (b) { const X = (u) => x + u * c + dx, Y = (w) => y + w * c, u0 = CAT.u - CAT.du * 4, v0 = CAT.v - CAT.dv * 4, u1 = CAT.u + CAT.du * 4, v1 = CAT.v + CAT.dv * 4; g.beginPath(); g.moveTo(X(u0), Y(v0)); g.lineTo(X(u1), Y(v1)); g.lineTo(X(u1 + b * 3), Y(v1)); g.lineTo(X(u0 + b * 3), Y(v0)); g.clip(); } g.drawImage(a, x + m.x * q + dx, y + m.y * q, m.c.width * q, m.c.height * q); g.restore(); } }
  /* sau = true: hạt trong mạch nằm sau vật, vẽ trước để thành của vật che đi */
  function hat(x, y, c, sau) { S.may.moi((p, a, b, f, l) => { if ((p[2] > 0.004) !== sau) return; const A = K.mauHat(a, S), B = K.mauHat(b, S), px = x + (p[0] + l[0] * S.hep / KHUNG) * c, py = y + (p[1] - l[1] * S.hep / KHUNG) * c, R = Math.max(2.4, 0.0112 * c); g.fillStyle = css(A.map((z, i) => Math.round(z + (B[i] - z) * f))); g.beginPath(); g.arc(px, py, R, 0, 7); g.fill(); g.lineWidth = 0.9; g.strokeStyle = 'rgba(255,255,255,.75)'; g.stroke(); }); }
  /* vật đang chuyển động: hoà hai ảnh kề nhau của dãy chu kì, rồi phủ các mảnh "trong khi chảy" (mạch) mờ lên trên */
  function veNhip(v, x, y, c, q) {
    const a = hinh[v].nhip, w = a.width / 4, t = S.tn, MOC = DH.MOC; let i = MOC.length - 1; while (i > 0 && MOC[i] > t) i--; const cuoi = i === MOC.length - 1, f = cuoi ? 1 : (t - MOC[i]) / (MOC[i + 1] - MOC[i]);
    const khung = (n, al) => { g.globalAlpha = al; g.drawImage(a, (n % 4) * w, ((n / 4) | 0) * w, w, w, x, y, c, c); g.globalAlpha = 1; }; khung(cuoi ? 0 : i, 1); if (!cuoi && f > 0.02) khung(i + 1, f);
    for (const [id, m] of Object.entries(hinh[v].manh)) if (K.trongKhiChay?.(v, id)) { g.globalAlpha = 0.42; veManh(v, id, m.c, m, x, y, c, q); g.globalAlpha = 1; }
  }
  function ve() {
    const W = host.clientWidth, H = host.clientHeight, k = Math.min(3, (devicePixelRatio || 1) * (window.__uiZoom || 1)); if (!W || !H) return; if (cv.width !== Math.round(W * k) || cv.height !== Math.round(H * k)) { cv.width = Math.round(W * k); cv.height = Math.round(H * k); }
    g.setTransform(k, 0, 0, k, 0, 0); veNen(g, W, H);
    for (const v of S.hien) { const [x, y, c] = o(v), q = c / PX, mot = S.hien.length === 1, B = { g, v, x, y, c, q, S, mot, hinh, veManh, W, H }; /* B: bút cho các nét riêng của bài (K.ve2d) */
      const voKin = anhNgoai && mot && v === VO.vat && NG.a > 0.999; /* vỏ ngoài đang che kín: không vẽ phần bên trong */
      if (voKin) { const [nx, ny, nc] = oNgoai(x, y, c); g.drawImage(anhNgoai, nx, ny, nc, nc); continue; }
      K.ve2d?.truoc?.(B);
      if (mot && S.chay && S.may) hat(x, y, c, true);
      if (mot && S.chay) veNhip(v, x, y, c, q);
      else if (!mot || !S.tach) g.drawImage(hinh[v].a, x, y, c, c);
      else for (const [id, m] of Object.entries(hinh[v].manh)) veManh(v, id, m.c, m, x, y, c, q);
      if (!mot) continue;
      K.ve2d?.phu?.(B);
      if (S.mo > 0 && S.tam) { const m = hinh[v].manh[S.tam]; g.fillStyle = `rgba(${TOI ? '13,9,12' : '221,229,240'},${0.74 * S.mo})`; g.fillRect(0, 0, W, H); veManh(v, S.tam, m.c, m, x, y, c, q); }
      if (!S.gan) for (const id of new Set([S.re, S.chon])) { const m = id && hinh[v].manh[id]; if (!m) continue; g.globalAlpha = id === S.chon ? 0.5 : 0.25; veManh(v, id, m.s, m, x, y, c, q); g.globalAlpha = 1; }
      K.ve2d?.tren?.(B);
      if (S.chay && S.may) hat(x, y, c, false);
      if (anhNgoai && v === VO.vat && NG.a > 0.004) { const [nx, ny, nc] = oNgoai(x, y, c); g.globalAlpha = NG.a; g.drawImage(anhNgoai, nx, ny, nc, nc); g.globalAlpha = 1; }
    }
    nhan();
  }
  function nhan() { /* nhãn đứng trên điểm neo; đụng nhau thì đẩy lên, không ra ngoài sân khấu */
    const W = host.clientWidth, H = host.clientHeight, dat = [], ds = [...nh.values()].map((n) => { const [x, y, c] = o(n.vat), r = n.manh ? roi(n.vat, n.manh) : [0, 0]; return { n, x: x + (n.at[0] + r[0]) * c, y: y + (n.at[1] + r[1]) * c }; }).sort((a, b) => b.y - a.y);
    ds.forEach(({ n, x, y }) => { const w = n.el.offsetWidth, h = n.el.offsetHeight + 4, cx = Math.min(Math.max(x, ins.l * W + w / 2 + 6), W * (1 - ins.r) - w / 2 - 6); let t = y - h - 4; for (let i = 0; i < 6; i++) { const d = dat.find((q) => Math.abs(q.cx - cx) < (q.w + w) / 2 + 4 && Math.abs(q.t - t) < h); if (!d) break; t = d.t - h; } t = Math.min(H - h, Math.max(ins.t * H + 2, t)); dat.push({ cx, t, w }); n.el.style.transform = `translate(${Math.round(cx - w / 2)}px,${Math.round(t)}px)`; });
  }
  function trung(e) { const b = cv.getBoundingClientRect(), k = b.width / Math.max(1, host.clientWidth), X = (e.clientX - b.left) / k, Y = (e.clientY - b.top) / k;
    if (anhNgoai && NG.dich && S.hien.length === 1 && S.hien[0] === VO.vat) { const [x, y, c] = o(VO.vat), [nx, ny, nc] = oNgoai(x, y, c), u = Math.floor((X - nx) / nc * 200), w = Math.floor((Y - ny) / nc * 200); return u >= 0 && w >= 0 && u < 200 && w < 200 && alNgoai[(w * 200 + u) * 4 + 3] > 40 ? [VO.vat, 'ngoai'] : null; }
    for (const v of S.hien) { const [x, y, c] = o(v); for (const [id, m] of Object.entries(hinh[v].manh).reverse()) { for (const b of doi(v, id) ? [-1, 1] : [undefined]) { const r = roi(v, id, b), u = Math.floor(((X - x) / c - r[0]) * PX), w = Math.floor(((Y - y) / c - r[1]) * PX); if (u < m.x || w < m.y || u >= m.x + m.c.width || w >= m.y + m.c.height || u < 0 || w < 0 || u >= PX || w >= PX) continue; if (b && benTrai(u / PX, w / PX) !== b > 0) continue; if (MAT_NA[v].manh[hinh[v].ma[w * PX + u]] === id) return [v, id]; } } } return null; }
  let last = performance.now(); const vong = (t) => { const dt = Math.min(0.05, (t - last) / 1000); last = t; fr.forEach((f) => f(dt)); ve(); requestAnimationFrame(vong); };
  return {
    loai: '2d', noiBo: { S, veManh }, stage: { setInsets(v = {}) { ['l', 't', 'r', 'b'].forEach((k) => { ins[k] = v[k] || 0; }); }, onFrame: (f) => fr.push(f), advance(dt) { fr.forEach((f) => f(dt)); ve(); } },
    dat(vats, k) { Object.assign(S, { hien: vats, k, ...S0() }); NG.dich = NG.a = 0; this.nhan([]); },
    ngoai(b, ngay) { if (!anhNgoai) return; NG.dich = b ? 1 : 0; if (ngay) NG.a = NG.dich; }, dangNgoai: () => !!NG.dich,
    nhan(ds) { lop.replaceChildren(); nh.clear(); ds.forEach((n) => { const el = document.createElement('button'); el.type = 'button'; el.className = 'lk-tag' + (n.sang ? ' is-active' : ''); el.innerHTML = '<i></i><span></span>'; el.firstChild.style.background = n.mau; el.lastChild.textContent = n.text; el.onclick = () => { if (n.manh) this.onPick?.(n.vat, n.manh); }; lop.append(el); nh.set(n.vat + '|' + n.id, { ...n, el }); }); },
    chon(id, gan = false) { S.chon = id; S.gan = !!(id && gan && hinh[S.hien[0]].manh[id]); if (S.gan) { S.tam = id; S.z = 1; S.ox = S.oy = 0; } }, dangGan: () => S.gan,
    tachRoi(x) { S.tachDich = +x; }, dangTach: () => S.tachDich, nhip: () => ({ tn: S.tn, dung: S.dung, toc: S.toc, pha: S.den != null }), datNhip(o) { S.den = null; Object.assign(S, o); },
    /* xem riêng một pha: tua tới đầu pha, chạy chậm qua pha rồi dừng ở điểm giữa */
    xemPha(tu, giua) { S.may?.tua(S.tn, tu); S.tn = tu; S.den = giua; S.dung = false; },
    chay(b) { if (b) S.tach = S.tachDich = 0; if (b && !S.chay) S.may = K.taoHat(TUYEN[S.hien[0]], HAT_TOI_DA, K.soHat ? K.soHat(S.hien[0]) : 190); S.chay = b; },
    onPick: null, khung() {},
    cap(dt) { if (anhNgoai && (NG.a !== NG.dich || NG.a > 0)) { NG.a += Math.sign(NG.dich - NG.a) * Math.min(Math.abs(NG.dich - NG.a), dt * 1.8); NG.t = (NG.t + dt) % DH.CHU_KI; } S.mo += ((S.gan ? 1 : 0) - S.mo) * (1 - Math.exp(-dt * 6)); if (!S.gan && S.mo < 0.005) S.mo = 0; S.tach += (S.tachDich - S.tach) * (1 - Math.exp(-dt * 5)); if (Math.abs(S.tachDich - S.tach) < 0.002) S.tach = S.tachDich; if (S.chay && S.may) { let dn = S.dung ? 0 : dt * (S.den != null ? 0.2 : S.toc); if (S.den != null && S.tn + dn >= S.den) { dn = Math.max(0, S.den - S.tn); S.dung = true; S.den = null; } S.tn = (S.tn + dn) % DH.CHU_KI; const H = DH.hinhThe(S.tn); S.hep = K.hep ? K.hep(H) : 1; if (dn) S.may.buoc(dn, S.tn); } },
    noi() {
      let d = null; cv.addEventListener('pointerdown', (e) => { d = { x: e.clientX, y: e.clientY, ox: S.ox, oy: S.oy, di: false }; cv.setPointerCapture(e.pointerId); });
      cv.addEventListener('pointermove', (e) => { if (d) { const dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.hypot(dx, dy) > 6) d.di = true; if (d.di && S.z > 1) { S.ox = d.ox + dx; S.oy = d.oy + dy; } return; } const t = trung(e); S.re = t && t[1]; cv.style.cursor = t ? 'pointer' : ''; });
      cv.addEventListener('pointerup', (e) => { const x = d; d = null; if (x && !x.di) { const t = trung(e); if (t) this.onPick?.(...t); } });
      cv.addEventListener('wheel', (e) => { e.preventDefault(); this.zoomBy(e.deltaY < 0 ? 1.08 : 1 / 1.08); }, { passive: false }); requestAnimationFrame(vong);
    },
    zoomBy(k) { S.z = Math.max(1, Math.min(4, S.z * k)); if (S.z === 1) S.ox = S.oy = 0; }, zoomReset() { S.z = 1; S.ox = S.oy = 0; }, zoomPct: () => Math.round(S.z * 100), dragMode: () => (S.z > 1 ? 'doi2d' : 'phong2d'),
  };
}
