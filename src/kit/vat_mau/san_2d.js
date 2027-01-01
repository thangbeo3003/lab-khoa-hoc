// BỘ MÁY VẬT MẪU · SÂN KHẤU 2D: ảnh chính diện chiếu từ chính tệp 3D, cắt thành từng mảnh bằng ảnh mặt nạ; hạt chảy cùng đường, cùng màu với 3D.
// Bài chỉ đưa một bản KHAI (K), xem kiem_khai.js. Cùng giao kèo với san_3d.js. Bài mốc: lessons/s11_tuan_hoan (tim 11-23).
import { TOI, veNen } from './nen.js';
import { ve2D } from './hinh_hat.js';
import { taoNhanChi, O } from './nhan_chi.js';
import { theoVung } from './vung_trong.js';
const css = (c) => `rgb(${c.join(',')})`;
/* tệp của mỗi vật: <vật>.webp (ảnh), <vật>_mat_na.png (mỗi mảnh một mức đỏ, bảng ở K.MAT_NA), <vật>_nhip.webp (12 ảnh của một chu kì, xếp 4 × 3) */
export async function napHinh2D(K) {
  const NHA = K.nha, VAT = K.vat, PX = K.px || 1000, MAT_NA = K.MAT_NA;
  const anh = (t) => new Promise((ok, loi) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => loi(new Error('Không tải được ' + t)); i.src = new URL(t, NHA).href; });
  const vai = () => { const c = document.createElement('canvas'); c.width = c.height = PX; return c; };
  const ds = await Promise.all(VAT.map(async (v) => {
    const [a, m, nhip, nap, ...lp] = await Promise.all([anh(v + '.webp'), anh(v + '_mat_na.png'), K.dongHo && (!K.nhip || K.nhip.includes(v)) ? anh(v + '_nhip.webp') : null /* bài không có nhịp thì không có dải ảnh chu kì; K.nhip: [vật] nếu chỉ vài vật có nhịp */, K.nap?.vat === v ? anh(v + '_nap.webp') : null, ...(K.phu?.[v] || []).map((id) => anh(`${v}_${id}.webp`))]), ca = vai(), g = ca.getContext('2d', { willReadFrequently: true }); g.drawImage(a, 0, 0); const A = g.getImageData(0, 0, PX, PX).data;
    const cm = vai(), gm = cm.getContext('2d', { willReadFrequently: true }); gm.drawImage(m, 0, 0); const M = gm.getImageData(0, 0, PX, PX).data, ma = new Uint8Array(PX * PX), manh = {}, hop = {};
    for (let i = 0; i < PX * PX; i++) { let r = M[i * 4 + 3] ? M[i * 4] : 0; if (!r && A[i * 4 + 3]) for (const d of [-1, 1, -PX, PX, -PX - 1, PX + 1, -2, 2, -2 * PX, 2 * PX]) { const j = i + d; if (j >= 0 && j < PX * PX && M[j * 4 + 3]) { r = M[j * 4]; break; } } ma[i] = r; if (r) { const x = i % PX, y = (i / PX) | 0, b = (hop[r] ||= [PX, PX, 0, 0]); b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } }
    for (const [r, id] of Object.entries(MAT_NA[v].manh)) { const b = hop[r]; if (!b) continue; const w = b[2] - b[0] + 1, h = b[3] - b[1] + 1, c = document.createElement('canvas'), s = document.createElement('canvas'); c.width = s.width = w; c.height = s.height = h; const I = new ImageData(w, h), J = new ImageData(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y + b[1]) * PX + x + b[0]; if (ma[i] !== +r) continue; const o = (y * w + x) * 4; I.data.set(A.subarray(i * 4, i * 4 + 4), o); J.data.set([255, 246, 224, A[i * 4 + 3]], o); }
      c.getContext('2d').putImageData(I, 0, 0); s.getContext('2d').putImageData(J, 0, 0); manh[id] = { c, s, x: b[0], y: b[1] }; }
    /* mảnh phủ (chỉ hiện ở vài màn) không có trong mặt nạ chung: cắt sẵn hình bóng và độ đục để bấm và tô sáng được như bản 3D */
    const pm = {}; (K.phu?.[v] || []).forEach((id, n) => { const c = vai(), k = c.getContext('2d', { willReadFrequently: true }); k.drawImage(lp[n], 0, 0, PX, PX); const D = k.getImageData(0, 0, PX, PX).data, al = new Uint8Array(PX * PX); for (let i = 0; i < al.length; i++) al[i] = D[i * 4 + 3]; k.globalCompositeOperation = 'source-in'; k.fillStyle = 'rgb(255,246,224)'; k.fillRect(0, 0, PX, PX); pm[id] = { c, s: c, x: 0, y: 0, al }; });
    return [v, { a, ma, pm, manh, nhip, nap, phu: Object.fromEntries((K.phu?.[v] || []).map((id, i) => [id, lp[i]])) }];
  }));
  const o = Object.fromEntries(ds); if (K.vo?.anh2d) o.them = { ngoai: await anh(K.vo.tep + '.webp').catch(() => null) /* chưa có ảnh vỏ thì bài vẫn chạy, chỉ không có màn vật nguyên */ }; /* vỏ ngoài (vật nguyên vẹn) cho bản 2D: ảnh render từ chính tệp 3D, tools/vat_mau_anh_vo.py */ return o;
}
export function taoSan2D(host, hinh, K) {
  const { MANH, MAT_NA, KHUNG, RA, TUYEN } = K, PX = K.px || 1000, DH = K.dongHo || { CHU_KI: 1, hinhThe: () => null }, NAP = K.nap || null, NG_SAU = K.ngSau ?? 0.004, CAT = K.cat || null, HAT_TOI_DA = K.hatToiDa || 260;
  const benTrai = (u, v) => (u - CAT.u) * CAT.dv - (v - CAT.v) * CAT.du > 0;
  const cv = document.createElement('canvas'); cv.className = 'lk-canvas th-2d'; host.append(cv); const g = cv.getContext('2d');
  const lop = document.createElement('div'); lop.className = 'lk-tags'; host.append(lop);
  const S0 = () => ({ chon: null, re: null, tach: 0, tachDich: 0, chay: false, may: null, tn: 0, toc: 0.2, dung: false, den: null, gan: false, mo: 0, tam: null, hep: 1, z: 1, ox: 0, oy: 0, bay: null, nap: 1, napDich: 1, qm: null, ...(K.bien ? K.bien() : {}) });
  const VO = K.vo?.anh2d ? K.vo : null, anhNgoai = (VO && hinh.them?.ngoai) || null, NG = { dich: 0, a: 0, t: 0 }; /* vỏ ngoài: phủ lên ảnh mặt cắt, mờ dần khi mở; đập nhẹ theo chu kì như bản 3D */
  const oNgoai = (x, y, c) => { const A = VO.anh2d, k = (A.w || 1) * (1 - (VO.co ? VO.co(DH.hinhThe(NG.t)) : 0)); return [x + (A.u ?? 0.5) * c - c * k / 2, y + (A.v ?? 0.5) * c - c * k / 2, c * k]; };
  let alNgoai = null; if (anhNgoai) { const c = document.createElement('canvas'); c.width = c.height = 200; const gg = c.getContext('2d', { willReadFrequently: true }); gg.drawImage(anhNgoai, 0, 0, 200, 200); alNgoai = gg.getImageData(0, 0, 200, 200).data; }
  /* nắp (K.nap): dải 12 ảnh mở nắp, 4 × 3; ảnh đầu dùng để dò điểm bấm lúc đang đóng */
  let alNap = null; if (NAP && hinh[NAP.vat].nap) { const a = hinh[NAP.vat].nap, w = a.width / 4, c = document.createElement('canvas'); c.width = c.height = 200; const gg = c.getContext('2d', { willReadFrequently: true }); gg.drawImage(a, 0, 0, w, w, 0, 0, 200, 200); alNap = gg.getImageData(0, 0, 200, 200).data; }
  function veNap(x, y, c) { const a = hinh[NAP.vat].nap, w = a.width / 4, t = S.nap * 11, i = Math.min(11, Math.floor(t)), f = t - i, al = Math.min(1, (1 - S.nap) / 0.26); if (al < 0.01) return; const o1 = (n, k) => { g.globalAlpha = k; g.drawImage(a, (n % 4) * w, ((n / 4) | 0) * w, w, w, x, y, c, c); g.globalAlpha = 1; }; o1(i, al); if (f > 0.03 && i < 11) o1(i + 1, al * f); }
  const S = { hien: [], k: null, ...S0() }, ins = { l: 0, t: 0, r: 0, b: 0 }, nh = new Map(), fr = [];
  /* KHUNG THEO VÙNG TRỐNG (K.khit) và NHÃN ĐƯỜNG CHỈ (K.chiDan): cùng luật với bản 3D */
  const lr = { l: 0, r: 0 }, LE = K.khit ? [4, 2] : [28, 12];
  const hopNhin = () => { const v = S.hien[0], q = v && S.hien.length === 1 && K.khung2d ? K.khung2d(v, S) : {}; return v ? [q.w || 1, q.h || Math.max(0.5, Math.min(1, MAT_NA[v].cao * 1.1))] : [1, 1]; };
  const VT = K.khit ? theoVung(host, hopNhin, { ...(K.khit === true ? {} : K.khit), ngoai: () => lr }) : null, layVung = (dt, ngay) => { const c = VT.moi(dt, ngay); if (c) [ins.l, ins.t, ins.r, ins.b] = c; };
  const CHI = K.chiDan ? taoNhanChi(host, coVat) : null, NEO = new Map();
  function coVat(co, nx, ny) {
    for (const v of S.bay ? [] : S.hien) {
      const [x, y, c] = o(v), ma = hinh[v].ma, nap = alNap && v === NAP.vat && S.nap < 0.9;
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) for (const [a, b] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) { const u = ((i + a) * O - x) / c, w = ((j + b) * O - y) / c; if (u < 0 || w < 0 || u >= 1 || w >= 1) continue; if (ma[((w * PX) | 0) * PX + ((u * PX) | 0)] || (nap && alNap[(((w * 200) | 0) * 200 + ((u * 200) | 0)) * 4 + 3] > 40)) { co[j * nx + i] = 1; break; } }
    }
  }
  /* điểm neo nằm trên mảnh: chỗ bài khai, nếu ngoài mảnh thì điểm gần nhất của mảnh; kèm các điểm dự phòng rải đều */
  function neoCua(v, id, at) {
    const key = [v, id, ...at].join(); if (NEO.has(key)) return NEO.get(key); const m = hinh[v].manh[id], kq = [at];
    if (m) { const la = (x, y) => MAT_NA[v].manh[hinh[v].ma[y * PX + x]] === id, X = Math.round(at[0] * PX), Y = Math.round(at[1] * PX); let gan = la(X, Y) ? 0 : Infinity;
      for (let y = m.y + 2; y < m.y + m.c.height; y += 5) for (let x = m.x + 2; x < m.x + m.c.width; x += 5) { if (!la(x, y) || !la(x - 2, y) || !la(x + 2, y)) continue; const d = Math.hypot(x - X, y - Y); if (d < gan) { gan = d; kq[0] = [x / PX, y / PX]; } if ((x - m.x) % 20 < 5 && (y - m.y) % 20 < 5) kq.push([x / PX, y / PX]); } }
    NEO.set(key, kq); return kq;
  }
  function nhanChi(ds, bam) { CHI.dat(ds.map((n) => { const m = n.manh ? neoCua(n.vat, n.manh, n.at) : [n.at]; return { key: n.vat + '|' + n.id, text: n.text, mau: n.mau, sang: n.sang, phu: n.phu, so: m.length - 1, neo: (k) => { const [x, y, c] = o(n.vat), r = n.manh ? roi(n.vat, n.manh) : [0, 0]; return [x + (m[k][0] + r[0]) * c, y + (m[k][1] + r[1]) * c]; }, bam: () => { if (n.manh) bam(n.vat, n.manh); } }; })); }
  /* ô vẽ của từng vật: góc trái trên và cạnh của ảnh, theo điểm ảnh CSS */
  /* BAY VÀO: cùng phép phóng với bản 3D, vật cũ tan dần quanh điểm neo */
  function oBay() { const b = S.bay, e = b.t * b.t * (3 - 2 * b.t), [x0, y0, c0] = b.o0, [x1, y1, c1] = o0(b.den), cn = Math.exp(Math.log(c0 * b.s) + (Math.log(c1) - Math.log(c0 * b.s)) * e), co = cn / b.s, px = x0 + b.at[0] * c0, py = y0 + b.at[1] * c0, qx = x1 + b.cho[0] * c1, qy = y1 + b.cho[1] * c1, X = px + (qx - px) * e, Y = py + (qy - py) * e; return { cu: [X - b.at[0] * co, Y - b.at[1] * co, co], moi: [X - b.cho[0] * cn, Y - b.cho[1] * cn, cn], al: 1 - Math.max(0, Math.min(1, (e - 0.5) / 0.38)) }; }
  function o(v) { /* có mảnh đang xem gần: phóng quanh mảnh đó */
    const [X, Y, c] = o0(v); if (!S.mo || !S.tam || S.hien.length !== 1) return [X, Y, c];
    const m = hinh[v].manh[S.tam], W = host.clientWidth, H = host.clientHeight, u = (m.x + m.c.width / 2) / PX + (MANH[v][S.tam].ben || 0) * RA * S.tach, w = (m.y + m.c.height / 2) / PX, Z = Math.max(1.15, Math.min(2.4, 0.62 / Math.max(m.c.width, m.c.height) * PX));
    const c2 = c * (1 + (Z - 1) * S.mo), px = X + u * c, py = Y + w * c, gx = W * (0.5 + (ins.l - ins.r) / 2), gy = H * (0.5 + (ins.t - ins.b) / 2); return [px + (gx - px) * S.mo - u * c2, py + (gy - py) * S.mo - w * c2, c2];
  }
  function o0(v) {
    const W = host.clientWidth, H = host.clientHeight, x = ins.l * W + LE[0] / 2, y = ins.t * H + LE[1] / 2, w = W * (1 - ins.l - ins.r) - LE[0], h = H * (1 - ins.t - ins.b) - LE[1], n = S.hien.length;
    if (n === 1) { const r = 1 + 0.4 * S.tach, cao = Math.min(1, MAT_NA[v].cao * 1.1), q = S.qm || (K.khung2d ? K.khung2d(v, S) : {}), c = Math.min(w / (q.w || 1) / r, h / (q.h || Math.max(cao, 0.5))) * S.z; return [x + w / 2 - c * (q.u ?? 0.5) + S.ox, y + h / 2 - c * (q.v ?? 0.5) + S.oy, c]; }
    const i = S.hien.indexOf(v), hep = w / h < 1.15, cot = hep ? 2 : n, hang = hep ? Math.ceil(n / 2) : 1, c = Math.min(w / cot, h / hang) * S.z;
    return [x + w / 2 + ((i % cot) - cot / 2) * c + S.ox, y + h / 2 + (((i / cot) | 0) - hang / 2) * c + S.oy, c];
  }
  const roi = (v, id, ben) => [(ben ?? MANH[v][id]?.ben ?? 0) * RA * S.tach, 0], doi = (v, id) => S.tach > 0.001 && !!CAT && v === CAT.vat && MANH[v][id].ben === 0;
  /* vẽ một mảnh; mảnh chung hai nửa thì vẽ hai lần, mỗi lần cắt một phía của đường qua vách */
  function veManh(v, id, a, m, x, y, c, q) { for (const b of doi(v, id) ? [-1, 1] : [null]) { const dx = roi(v, id, b ?? undefined)[0] * c; g.save(); if (b) { const X = (u) => x + u * c + dx, Y = (w) => y + w * c, u0 = CAT.u - CAT.du * 4, v0 = CAT.v - CAT.dv * 4, u1 = CAT.u + CAT.du * 4, v1 = CAT.v + CAT.dv * 4; g.beginPath(); g.moveTo(X(u0), Y(v0)); g.lineTo(X(u1), Y(v1)); g.lineTo(X(u1 + b * 3), Y(v1)); g.lineTo(X(u0 + b * 3), Y(v0)); g.clip(); } g.drawImage(a, x + m.x * q + dx, y + m.y * q, m.c.width * q, m.c.height * q); g.restore(); } }
  /* sau = true: hạt trong mạch nằm sau vật, vẽ trước để thành của vật che đi */
  function hat(x, y, c, sau) { S.may.moi((p, a, b, f, l) => { if ((p[2] > NG_SAU) !== sau) return; if (K.hinhHat) { const k = K.hinhHat(a, S); ve2D(g, k.hinh, x + (p[0] + l[0] / KHUNG) * c, y + (p[1] - l[1] / KHUNG) * c, Math.max(2.2, 0.0105 * c) * (k.to || 1), css(K.mauHat(a, S).map(Math.round))); return; } const A = K.mauHat(a, S), B = K.mauHat(b, S), px = x + (p[0] + l[0] * S.hep / KHUNG) * c, py = y + (p[1] - l[1] * S.hep / KHUNG) * c, R = Math.max(2.4, 0.0112 * c); g.fillStyle = css(A.map((z, i) => Math.round(z + (B[i] - z) * f))); g.beginPath(); g.arc(px, py, R, 0, 7); g.fill(); g.lineWidth = 0.9; g.strokeStyle = 'rgba(255,255,255,.75)'; g.stroke(); }); }
  /* vật đang chuyển động: hoà hai ảnh kề nhau của dãy chu kì, rồi phủ các mảnh "trong khi chảy" (mạch) mờ lên trên */
  const bongNen = (m) => { if (!m.t) { m.t = Object.assign(document.createElement('canvas'), { width: m.c.width, height: m.c.height }); const k = m.t.getContext('2d'); k.drawImage(m.s, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = TOI ? '#1c0f14' : '#dde5f0'; k.fillRect(0, 0, m.t.width, m.t.height); } return m.t; }; /* hình bóng của mảnh tô màu nền */
  function veNhip(v, x, y, c, q) {
    if (!hinh[v].nhip) { g.drawImage(hinh[v].a, x, y, c, c); return; }
    const a = hinh[v].nhip, w = a.width / 4, t = S.tn, MOC = DH.MOC; let i = MOC.length - 1; while (i > 0 && MOC[i] > t) i--; const cuoi = i === MOC.length - 1, f0 = cuoi ? 1 : (t - MOC[i]) / (MOC[i + 1] - MOC[i]), f = K.nhipSac ? Math.min(1, Math.max(0, (f0 - 0.5) / K.nhipSac + 0.5)) : f0; /* K.nhipSac (0–1, tắt sẵn): chuyển ảnh gọn trong một phần quãng, cho vật di chuyển xa để không thấy bóng mờ của ảnh trước */
    const khung = (n, al) => { g.globalAlpha = al; g.drawImage(a, (n % 4) * w, ((n / 4) | 0) * w, w, w, x, y, c, c); g.globalAlpha = 1; }; khung(cuoi ? 0 : i, 1); if (!cuoi && f > 0.02) khung(i + 1, f);
    for (const [id, m] of Object.entries(hinh[v].manh)) if (K.trongKhiChay?.(v, id)) { const n = K.nenNhip?.(v, id); if (n) { g.globalAlpha = n; veManh(v, id, bongNen(m), m, x, y, c, q); } /* tuỳ chọn nenNhip: hạ sáng phần nằm sau ống trước khi phủ, như bóng của ống ở 3D */ g.globalAlpha = K.phuNhip?.(v, id) ?? 0.42; /* bài khai phuNhip khi 3D đậm hay nhạt hơn mức chung */ veManh(v, id, m.c, m, x, y, c, q); g.globalAlpha = 1; }
  }
  /* tô màu chức năng lên mảnh (chỉ bài khai K.nhuom2d): đổi sắc, giữ sáng tối của ảnh */
  function veNhuom(v, x, y, c, q) { for (const [id, m] of Object.entries(hinh[v].manh)) { const mau = K.nhuom(v, id, S); if (!mau) continue; const t = css(mau.map(Math.round)); m.n ||= Object.assign(document.createElement('canvas'), { width: m.c.width, height: m.c.height }); if (m.nt !== t) { m.nt = t; const k = m.n.getContext('2d'); k.globalCompositeOperation = 'copy'; k.drawImage(m.s, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = t; k.fillRect(0, 0, m.n.width, m.n.height); } g.globalCompositeOperation = 'color'; g.globalAlpha = 0.9; veManh(v, id, m.n, m, x, y, c, q); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.16; veManh(v, id, m.n, m, x, y, c, q); g.globalAlpha = 1; } }
  /* vật không có ảnh nhịp: lúc hạt chảy, mảnh khai trongKhiChay ngả về màu nền, như thành trong suốt (opacity 0,36) của bản 3D; hạt vẽ sau nên vẫn rõ. trongKhiChay trả số thì đó là mức ngả riêng của mảnh (búi mạch chồng nhiều lớp ở 3D vẫn đậm) */
  function veTrong(v, x, y, c, q) { for (const [id, m] of Object.entries(hinh[v].manh)) { const muc = K.trongKhiChay?.(v, id); if (!muc) continue; g.globalAlpha = muc === true ? 0.42 : muc; veManh(v, id, bongNen(m), m, x, y, c, q); g.globalAlpha = 1; } }
  function ve() {
    const W = host.clientWidth, H = host.clientHeight, k = Math.min(3, (devicePixelRatio || 1) * (window.__uiZoom || 1)); if (!W || !H) return; if (cv.width !== Math.round(W * k) || cv.height !== Math.round(H * k)) { cv.width = Math.round(W * k); cv.height = Math.round(H * k); }
    g.setTransform(k, 0, 0, k, 0, 0); veNen(g, W, H);
    if (S.bay) { const b = oBay(); g.globalAlpha = b.al; if (b.al > 0.01) g.drawImage(hinh[S.bay.tu].a, ...b.cu, b.cu[2]); g.globalAlpha = 1; g.drawImage(hinh[S.bay.den].a, ...b.moi, b.moi[2]); return; }
    for (const v of S.hien) { const [x, y, c] = o(v), q = c / PX, mot = S.hien.length === 1, B = { g, v, x, y, c, q, S, mot, hinh, veManh, W, H }; /* B: bút cho các nét riêng của bài (K.ve2d) */
      const voKin = anhNgoai && mot && v === VO.vat && NG.a > 0.999; /* vỏ ngoài đang che kín: không vẽ phần bên trong */
      if (voKin) { const [nx, ny, nc] = oNgoai(x, y, c); g.drawImage(anhNgoai, nx, ny, nc, nc); continue; }
      K.ve2d?.truoc?.(B); const cv0 = mot && K.chiVung?.(v, S); /* K.chiVung (tắt sẵn): xem gần một con thì chỉ vẽ phần hình của con đó */
      if (mot && S.chay && S.may) hat(x, y, c, true);
      if (cv0) { g.save(); g.beginPath(); g.rect(x + cv0[0] * c, y + cv0[1] * c, (cv0[2] - cv0[0]) * c, (cv0[3] - cv0[1]) * c); g.clip(); }
      if (mot && S.chay) veNhip(v, x, y, c, q);
      else if (!mot || !S.tach) g.drawImage(hinh[v].a, x, y, c, c);
      else for (const [id, m] of Object.entries(hinh[v].manh)) veManh(v, id, m.c, m, x, y, c, q);
      for (const [id, a] of Object.entries(hinh[v].phu || {})) if (!K.an?.(v, id, S)) g.drawImage(a, x, y, c, c);
      if (K.nhuom2d) veNhuom(v, x, y, c, q);
      if (mot && S.chay && !hinh[v].nhip) veTrong(v, x, y, c, q);
      if (cv0) g.restore(); if (!mot) continue;
      K.ve2d?.phu?.(B);
      if (S.mo > 0 && S.tam) { const m = hinh[v].manh[S.tam]; g.fillStyle = `rgba(${TOI ? '13,9,12' : '221,229,240'},${0.74 * S.mo})`; g.fillRect(0, 0, W, H); veManh(v, S.tam, m.c, m, x, y, c, q); }
      if (!S.gan) for (const id of new Set([S.re, S.chon])) { const m = id && (hinh[v].manh[id] || (!K.an?.(v, id, S) && hinh[v].pm[id])); if (!m) continue; g.globalAlpha = id === S.chon ? 0.5 : 0.25; veManh(v, id, m.s, m, x, y, c, q); g.globalAlpha = 1; }
      K.ve2d?.tren?.(B);
      if (S.chay && S.may) hat(x, y, c, false);
      if (NAP && v === NAP.vat && S.nap < 1) veNap(x, y, c);
      if (anhNgoai && v === VO.vat && NG.a > 0.004) { const [nx, ny, nc] = oNgoai(x, y, c); g.globalAlpha = NG.a; g.drawImage(anhNgoai, nx, ny, nc, nc); g.globalAlpha = 1; }
    }
    nhan();
  }
  function nhan() { if (CHI) return; /* nhãn đứng trên điểm neo; đụng nhau thì đẩy lên, không ra ngoài sân khấu */
    const W = host.clientWidth, H = host.clientHeight, dat = [], ds = [...nh.values()].map((n) => { const [x, y, c] = o(n.vat), r = n.manh ? roi(n.vat, n.manh) : [0, 0]; return { n, x: x + (n.at[0] + r[0]) * c, y: y + (n.at[1] + r[1]) * c }; }).sort((a, b) => b.y - a.y);
    ds.forEach(({ n, x, y }) => { const w = n.el.offsetWidth, h = n.el.offsetHeight + 4, cx = Math.min(Math.max(x, ins.l * W + w / 2 + 6), W * (1 - ins.r) - w / 2 - 6); let t = y - h - 4; for (let i = 0; i < 6; i++) { const d = dat.find((q) => Math.abs(q.cx - cx) < (q.w + w) / 2 + 4 && Math.abs(q.t - t) < h); if (!d) break; t = d.t - h; } t = Math.min(H - h, Math.max(ins.t * H + 2, t)); dat.push({ cx, t, w }); n.el.style.transform = `translate(${Math.round(cx - w / 2)}px,${Math.round(t)}px)`; });
  }
  const trongVung = (r, u, w) => u >= r[0] && w >= r[1] && u <= r[2] && w <= r[3];
  function trung(e) { const b = cv.getBoundingClientRect(), k = b.width / Math.max(1, host.clientWidth), X = (e.clientX - b.left) / k, Y = (e.clientY - b.top) / k;
    if (anhNgoai && NG.dich && S.hien.length === 1 && S.hien[0] === VO.vat) { const [x, y, c] = o(VO.vat), [nx, ny, nc] = oNgoai(x, y, c), u = Math.floor((X - nx) / nc * 200), w = Math.floor((Y - ny) / nc * 200); return u >= 0 && w >= 0 && u < 200 && w < 200 && alNgoai[(w * 200 + u) * 4 + 3] > 40 ? [VO.vat, 'ngoai'] : null; }
    if (S.bay) return null; if (alNap && S.nap < 0.5 && S.hien[0] === NAP.vat) { const [x, y, c] = o(NAP.vat), u = Math.floor((X - x) / c * 200), w = Math.floor((Y - y) / c * 200); if (u >= 0 && w >= 0 && u < 200 && w < 200 && alNap[(w * 200 + u) * 4 + 3] > 40) return [NAP.vat, NAP.manh]; }
    for (const v of S.hien) { const [x, y, c] = o(v), cv0 = K.chiVung?.(v, S); if (cv0 && !trongVung(cv0, (X - x) / c, (Y - y) / c)) continue; { const u = Math.floor((X - x) / c * PX), w = Math.floor((Y - y) / c * PX); if (!S.tach && u >= 0 && w >= 0 && u < PX && w < PX) for (const [id, m] of Object.entries(hinh[v].pm).reverse()) if (m.al[w * PX + u] > 90 && !K.an?.(v, id, S) && !K.trenPhu?.[v]?.includes(MAT_NA[v].manh[hinh[v].ma[w * PX + u]])) return [v, id]; } /* mảnh phủ vẽ sau nên dò trước; mảnh khai ở trenPhu (3D nằm ngoài cùng) vẫn được ưu tiên */ for (const [id, m] of Object.entries(hinh[v].manh).reverse()) { for (const b of doi(v, id) ? [-1, 1] : [undefined]) { const r = roi(v, id, b), u = Math.floor(((X - x) / c - r[0]) * PX), w = Math.floor(((Y - y) / c - r[1]) * PX); if (u < m.x || w < m.y || u >= m.x + m.c.width || w >= m.y + m.c.height || u < 0 || w < 0 || u >= PX || w >= PX) continue; if (b && benTrai(u / PX, w / PX) !== b > 0) continue; if (MAT_NA[v].manh[hinh[v].ma[w * PX + u]] === id) return [v, id]; } } } return null; }
  let last = performance.now(); const vong = (t) => { const dt = Math.min(0.05, (t - last) / 1000); last = t; fr.forEach((f) => f(dt)); ve(); CHI?.khung(dt); requestAnimationFrame(vong); };
  return {
    loai: '2d', noiBo: { S, veManh }, chi: CHI, stage: { setInsets(v = {}) { if (VT) { lr.l = v.l || 0; lr.r = v.r || 0; return; } ['l', 't', 'r', 'b'].forEach((k) => { ins[k] = v[k] || 0; }); }, onFrame: (f) => fr.push(f), advance(dt) { fr.forEach((f) => f(dt)); ve(); CHI?.khung(dt); } },
    dat(vats, k) { Object.assign(S, { hien: vats, k, ...S0() }); NG.dich = NG.a = 0; this.nhan([]); if (VT) layVung(0, true); },
    ngoai(b, ngay) { if (!anhNgoai) return; NG.dich = b ? 1 : 0; if (ngay) NG.a = NG.dich; }, dangNgoai: () => !!NG.dich,
    nhan(ds) { if (CHI) { nhanChi(ds, (v, id) => this.onPick?.(v, id)); return; } lop.replaceChildren(); nh.clear(); ds.forEach((n) => { const el = document.createElement('button'); el.type = 'button'; el.className = 'lk-tag' + (n.sang ? ' is-active' : ''); el.innerHTML = '<i></i><span></span>'; el.firstChild.style.background = n.mau; el.lastChild.textContent = n.text; el.onclick = () => { if (n.manh) this.onPick?.(n.vat, n.manh); }; lop.append(el); nh.set(n.vat + '|' + n.id, { ...n, el }); }); },
    chon(id, gan = false) { S.chon = id; S.gan = !!(id && gan && hinh[S.hien[0]].manh[id]); if (S.gan) { S.tam = id; S.z = 1; S.ox = S.oy = 0; } }, dangGan: () => S.gan,
    tachRoi(x) { S.tachDich = +x; }, dangTach: () => S.tachDich, nhip: () => ({ tn: S.tn, dung: S.dung, toc: S.toc, pha: S.den != null }), datNhip(o) { S.den = null; Object.assign(S, o); },
    /* xem riêng một pha: tua tới đầu pha, chạy chậm qua pha rồi dừng ở điểm giữa */
    xemPha(tu, giua) { S.may?.tua(S.tn, tu); S.tn = tu; S.den = giua; S.dung = false; },
    chay(b) { if (b) S.tach = S.tachDich = 0; if (b && !S.chay) S.may = K.taoHat(TUYEN[S.hien[0]], HAT_TOI_DA, K.soHat ? K.soHat(S.hien[0]) : 190, S.hien[0], S); S.chay = b; },
    bien(o) { Object.assign(S, o); S.may?.doi?.(S); }, vung(ten) { if (S.vung === ten) return; if (K.khung2d && !S.qm) S.qm = { w: 1, u: 0.5, v: 0.5, h: Math.max(0.5, Math.min(1, MAT_NA[S.hien[0]].cao * 1.1)), ...K.khung2d(S.hien[0], S) }; S.vung = ten; },
    moNap(x, ngay) { S.napDich = +x; if (ngay) S.nap = S.napDich; }, dangNap: () => S.napDich,
    bay(den, { at, cho = [0.5, 0.5, 0], s = 0.06, ti = 2.6 }, k, xong) { const tu = S.hien[0]; this.chon(null); this.chay(false); S.mo = 0; S.z = 1; S.ox = S.oy = 0; S.re = null; S.nap = S.napDich = 1; const b = { tu, den, t: 0, ti, s, at, cho, xong, o0: o0(tu) }; S.qm = null; this.nhan([]); S.hien = [den]; S.k = k; S.bay = b; }, dangBay: () => !!S.bay,
    onPick: null, khung() {}, diem: (v, u, w) => { const [x, y, c] = o(v), r = cv.getBoundingClientRect(), k = r.width / Math.max(1, host.clientWidth); return [r.left + (x + u * c) * k, r.top + (y + w * c) * k]; },
    cap(dt) { if (VT) layVung(dt); if (S.bay) { const b = S.bay; b.t = Math.min(1, b.t + dt / b.ti); if (b.t >= 1) { S.bay = null; b.xong?.(); } } if (S.nap !== S.napDich) S.nap += Math.sign(S.napDich - S.nap) * Math.min(Math.abs(S.napDich - S.nap), dt * 0.9);
      if (S.qm) { const d = { w: 1, u: 0.5, v: 0.5, h: Math.max(0.5, Math.min(1, MAT_NA[S.hien[0]].cao * 1.1)), ...K.khung2d(S.hien[0], S) }; for (const k in d) S.qm[k] += (d[k] - S.qm[k]) * (1 - Math.exp(-dt * 5)); }
      if (anhNgoai && (NG.a !== NG.dich || NG.a > 0)) { NG.a += Math.sign(NG.dich - NG.a) * Math.min(Math.abs(NG.dich - NG.a), dt * 1.8); NG.t = (NG.t + dt) % DH.CHU_KI; } S.mo += ((S.gan ? 1 : 0) - S.mo) * (1 - Math.exp(-dt * 6)); if (!S.gan && S.mo < 0.005) S.mo = 0; S.tach += (S.tachDich - S.tach) * (1 - Math.exp(-dt * 5)); if (Math.abs(S.tachDich - S.tach) < 0.002) S.tach = S.tachDich; if (S.chay && S.may) { let dn = S.dung ? 0 : dt * (S.den != null ? 0.2 : S.toc); if (S.den != null && S.tn + dn >= S.den) { dn = Math.max(0, S.den - S.tn); S.dung = true; S.den = null; } S.tn = (S.tn + dn) % DH.CHU_KI; const H = DH.hinhThe(S.tn); S.hep = K.hep ? K.hep(H) : 1; if (dn) S.may.buoc(dn, S.tn); } },
    noi() {
      let d = null; cv.addEventListener('pointerdown', (e) => { d = { x: e.clientX, y: e.clientY, ox: S.ox, oy: S.oy, di: false }; cv.setPointerCapture(e.pointerId); });
      cv.addEventListener('pointermove', (e) => { if (d) { const dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.hypot(dx, dy) > 6) d.di = true; if (d.di && S.z > 1) { S.ox = d.ox + dx; S.oy = d.oy + dy; } return; } const t = trung(e); S.re = t && t[1]; cv.style.cursor = t ? 'pointer' : ''; });
      cv.addEventListener('pointerup', (e) => { const x = d; d = null; if (x && !x.di) { const t = trung(e); if (t) this.onPick?.(...t); } });
      cv.addEventListener('wheel', (e) => { e.preventDefault(); this.zoomBy(e.deltaY < 0 ? 1.08 : 1 / 1.08); }, { passive: false }); requestAnimationFrame(vong);
    },
    zoomBy(k) { S.z = Math.max(1, Math.min(4, S.z * k)); if (S.z === 1) S.ox = S.oy = 0; }, zoomReset() { S.z = 1; S.ox = S.oy = 0; }, zoomPct: () => Math.round(S.z * 100), dragMode: () => (S.z > 1 ? 'doi2d' : 'phong2d'),
  };
}
