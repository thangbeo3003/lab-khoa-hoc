// MÁY HẠT của bài 11-26: hạt đi theo đúng đường tâm của mạch và ống, số hạt rẽ ở mỗi chặng lấy từ mo_hinh.js (bonChang). 2D và 3D dùng chung.
// Cùng giao kèo với máy hạt của khuôn: buoc(dt), moi(f), tua, themLo, doi(S). Riêng nephron có dem(): đếm hạt đi qua từng chỗ trong mẻ vừa xong.
import { LOAI, bonChang } from './mo_hinh.js';
import { DUONG } from './duong_nephron.js';
import { MAT_NA } from './mat_na.js';
export const KHUNG = 1.12;
const uv = (v) => ([x, cao, z]) => [x / KHUNG + 0.5, 0.5 - (cao - MAT_NA[v].cao / 2) / KHUNG, -z];
const soNg = (hat) => () => (hat = (hat * 16807) % 2147483647) / 2147483647;
/* đường gấp khúc có độ dài tích luỹ; mỗi điểm [u, v, y, r]: r = bán kính lệch cho phép quanh đường tâm */
function noi(ds) { const P = []; for (const p of ds) { const c = P[P.length - 1], s = c ? c.s + Math.hypot(p[0] - c.p[0], p[1] - c.p[1], (p[2] - c.p[2]) * 0.6) : 0; if (!c || s > c.s + 1e-6) P.push({ p, s }); } return P; }
function tai(P, s) { let a = 0, b = P.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (P[m].s <= s) a = m; else b = m; } const A = P[a], B = P[b], t = Math.max(0, Math.min(1, (s - A.s) / (B.s - A.s || 1))); return A.p.map((x, k) => x + (B.p[k] - x) * t); }
const kc = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), gan = (ds, p) => ds.reduce((m, q, i) => (kc(q, p) < kc(ds[m], p) ? i : m), 0);

// ---------- Nephron ----------
const M = uv('nephron'), lay = (ten, r) => DUONG[ten].map((p) => [...M(p), r]);
export const N = { den: lay('den', 0.010), di: lay('di', 0.006), mao0: lay('mao0', 0.005), mao1: lay('mao1', 0.005), mao2: lay('mao2', 0.005), ong: lay('ong', 0.017), gop: lay('gop', 0.022), cau: [...M(DUONG.cau), 0.004] };
const NOI1 = gan(N.mao0, N.mao1[N.mao1.length - 1]), TACH2 = gan(N.mao0, N.mao2[0]), NOI2 = gan(N.mao0, N.mao2[N.mao2.length - 1]);
/* từ một chỗ trên mao mạch đi tiếp tới tĩnh mạch */
const veTM = { mao0: (i) => N.mao0.slice(i), mao1: (i) => [...N.mao1.slice(i), ...N.mao0.slice(NOI1)], mao2: (i) => [...N.mao2.slice(i), ...N.mao0.slice(NOI2)] };
const sangMau = (p) => { let kq = null; for (const k of ['mao0', 'mao1', 'mao2']) { const i = gan(N[k], p), d = kc(N[k][i], p); if (!kq || d < kq.d) kq = { d, ds: veTM[k](i) }; } return kq.ds; };
export function duongNephron(kieu, viec, ng) {
  const quanh = (r, a = ng() * 6.283) => [N.cau[0] + (Math.cos(a) * r) / KHUNG, N.cau[1] + (Math.sin(a) * r) / KHUNG, N.cau[2] - 0.045 - ng() * 0.03, 0.004], vao = [...N.den, quanh(0.055), quanh(0.06), quanh(0.05)], S = [], kq = [...vao], moc = (ten) => S.push([ten, kq.length - 1]);
  if (viec === 'mau' || viec === 'tiet') {
    kq.push(...N.di); if (viec === 'mau') { const r = ng(); if (r < 0.36) kq.push(...veTM.mao1(0)); else if (r < 0.62) kq.push(...N.mao0.slice(0, TACH2), ...veTM.mao2(0)); else kq.push(...N.mao0); }
    else { const i = 21 + Math.floor(ng() * 6); kq.push(...N.mao0.slice(0, i + 1)); const j = gan(N.ong, N.mao0[i]); kq.push(...N.ong.slice(j)); S.push(['tiet', kq.length - N.ong.length + j]); kq.push(...N.gop); moc('ra'); }
  } else {
    const a = -0.9 + ng() * 1.9; kq.push([N.cau[0] + (Math.cos(a) * 0.112) / KHUNG, N.cau[1] + (Math.sin(a) * 0.112) / KHUNG, N.cau[2] - 0.004, 0.006]); moc('loc'); const n = N.ong.length;
    if (viec === 'tai') { const i = Math.floor(n * (kieu === 'glu' ? 0.10 + ng() * 0.26 : 0.10 + ng() * 0.72)); kq.push(...N.ong.slice(0, i + 1), ...sangMau(N.ong[i])); S.push(['tai', kq.length - sangMau(N.ong[i]).length]); }
    else { kq.push(...N.ong); if (viec === 'gop') { const f = 0.16 + ng() * 0.66, g0 = N.gop[0], g1 = N.gop[N.gop.length - 1], p = g0.map((x, k) => x + (g1[k] - x) * f); kq.push(...N.gop.filter((q) => q[1] < p[1]), p); const s = sangMau(p); kq.push(...s); S.push(['gop', kq.length - s.length]); } else { kq.push(...N.gop); moc('ra'); } }
  }
  return { ds: kq, moc: S };
}
function mayNephron(S0, toiDa) {
  let S = S0, ng = soNg(11), hat = [], hang = [], me = null, cho = 0, xong = Object.fromEntries(LOAI.map((k) => [k, { loc: 0, tai: 0, tiet: 0, gop: 0, ra: 0 }])); const V = 0.30, DAY = Math.min(212, toiDa - 30), NHIP = 0.072;
  function meMoi() { const q = bonChang({ adh: S.adh ?? 0.5, ap: S.ap ?? 1 }), L = []; for (const k of LOAI) { const c = q[k], n = { tai: c.tai, gop: c.gop, tiet: c.tiet, ra: c.loc - c.tai - c.gop }; if (k === 'nuoc' || c.tiet === 0) n.ra = c.loc - c.tai - c.gop; n.mau = c.co - c.loc - c.tiet; for (const [viec, m] of Object.entries(n)) for (let i = 0; i < m; i++) L.push([k, viec]); } for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(ng() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } me = { con: L.length, dem: Object.fromEntries(LOAI.map((k) => [k, { loc: 0, tai: 0, tiet: 0, gop: 0, ra: 0 }])) }; hang = L; }
  function sinh() { if (!hang.length) meMoi(); const [k, viec] = hang.pop(), { ds, moc } = duongNephron(k, viec, ng), P = noi(ds), g = ng() * 6.283, r = Math.sqrt(ng()); hat.push({ k, P, dai: P[P.length - 1].s, s: 0, v: V * (0.92 + ng() * 0.16), l: [Math.cos(g) * r, Math.sin(g) * r, (ng() - 0.5)], me, moc: moc.map(([ten, i]) => [ten, P.reduce((m, q) => (q.p === ds[Math.min(i, ds.length - 1)] ? q.s : m), P[P.length - 1].s)]) }); }
  function buoc(dt) {
    cho += dt; while (cho > NHIP) { cho -= NHIP; if (hat.length < DAY) sinh(); }
    hat = hat.filter((h) => { const s0 = h.s; h.s += dt * h.v; for (const [ten, s] of h.moc) if (s0 < s && h.s >= s) h.me.dem[h.k][ten]++; if (h.s < h.dai) return true; if (!--h.me.con) xong = h.me.dem; return false; });
  }
  const dungLai = () => { hat = []; hang = []; cho = 0; ng = soNg(11); for (let i = 0; i < 170; i++) buoc(0.1); }; let khoa = ''; const lap = () => { const k = [S.adh, S.ap].join(); if (k !== khoa) { khoa = k; dungLai(); } }; lap();
  /* ADH đậu trên thành ống góp: nhiều hay ít theo mức của mô hình (chỉ hiện khi đang nhìn gần ống góp) */
  const g0 = N.gop[0], g1 = N.gop[N.gop.length - 1]; let gio = 0;
  return { buoc(dt) { gio += dt; buoc(dt); }, dem: () => xong, tua() {}, themLo() {}, doi(s) { S = s; lap(); },
    moi(f) { for (const h of hat) { const p = tai(h.P, h.s), r = p[3]; f(p, h.k, h.k, 0, [h.l[0] * r, h.l[1] * r, h.l[2] * Math.min(r, 0.012)]); }
      if (S.hienADH) { const n = Math.round((S.adh ?? 0) * 13); for (let i = 0; i < n; i++) { const t = 0.12 + (0.8 * (i + 0.5)) / n; f([g0[0] - 0.047 / KHUNG, g0[1] + (g1[1] - g0[1]) * t + 0.004 * Math.sin(gio * 2 + i), g0[2] - 0.022], 'adh', 'adh', 0, [0, 0, 0]); } } } };
}

// ---------- Các vật khác: hạt chảy đều theo làn; giu = hạt dừng lại ở cuối làn (được trữ, hoặc bị sỏi chặn) ----------
const LAN = {
  he_tiet_nieu: () => [{ k: 'tieu', n: 22, r: 0.006, d: [[0.40, 0.245, -0.01], [0.445, 0.255, -0.01], [0.464, 0.31, -0.01], [0.464, 0.50, -0.01], [0.437, 0.65, -0.02], [0.434, 0.73, -0.015], [0.455, 0.795, -0.01], [0.49, 0.85, -0.02]] }, { k: 'tieu', n: 22, r: 0.006, d: [[0.595, 0.23, -0.01], [0.555, 0.24, -0.01], [0.533, 0.30, -0.01], [0.533, 0.47, -0.01], [0.566, 0.64, -0.02], [0.566, 0.72, -0.015], [0.545, 0.795, -0.01], [0.51, 0.85, -0.02]] }],
  than_cat: (S) => [[[0.41, 0.31], [0.45, 0.40]], [[0.375, 0.49], [0.44, 0.49]], [[0.52, 0.24], [0.525, 0.36]], [[0.49, 0.63], [0.50, 0.56]], [[0.59, 0.59], [0.55, 0.53]]].map((a) => ({ k: 'tieu', n: S.soi ? 13 : 11, r: 0.010, giu: !!S.soi, d: [...a, [0.52, 0.48], [0.62, 0.47], [0.69, 0.475], ...(S.soi ? [[0.722, 0.50]] : [[0.73, 0.50], [0.775, 0.55], [0.803, 0.62], [0.822, 0.72], [0.823, 0.80], [0.806, 0.93]])].map(([u, v]) => [u, v, u > 0.7 ? -0.135 : -0.105]) })),
  gan_tuy: (S) => {
    const L = [], mach = [[0.625, 0.61, -0.09], [0.597, 0.53, -0.095], [0.577, 0.44, -0.10], [0.565, 0.38, -0.11]], thuy = [[0.44, 0.33], [0.24, 0.22], [0.36, 0.17], [0.18, 0.36], [0.72, 0.17], [0.80, 0.11]].map(([u, v]) => [u, v, -0.14]), ho = S.ca && S.tat !== 'nhan' && S.tat !== 'dieu_khien' ? (S.ca === 'an' ? 'ins' : 'glc') : null, lam = S.ca && !S.tat;
    if (ho) [[0.80, 0.68], [0.70, 0.70], [0.55, 0.68]].forEach((a) => thuy.slice(0, 5).filter((_, i) => i % 2 === 0).forEach((z) => L.push({ k: ho, n: 3, r: 0.008, d: [[...a, -0.17], [0.64, 0.655, -0.15], ...mach, z] })));
    if (S.ca === 'an') thuy.forEach((z) => L.push({ k: 'glu', n: lam ? 9 : 7, r: 0.012, giu: lam, d: [[0.665, 0.72, -0.17], ...mach, z, ...(lam ? [] : [[0.55, 0.10, -0.14], [0.55, -0.02, -0.14]])] }));
    if (S.ca === 'doi' && lam) thuy.forEach((z) => L.push({ k: 'glu', n: 8, r: 0.012, d: [z, [0.53, 0.20, -0.14], [0.55, 0.09, -0.16], [0.55, -0.02, -0.16]] }));
    return L;
  },
};
function mayLan(v, S0) {
  let S = S0, T = [], khoa = ''; const lap = () => { const k = [S.ca, S.tat, S.soi].join(); if (k === khoa) return; khoa = k; const ng = soNg(23); T = LAN[v](S).map((x) => { const P = noi(x.d.map((p) => [...p, x.r])), dai = P[P.length - 1].s; return { ...x, P, dai, hat: Array.from({ length: x.n }, (_, i) => { const g = ng() * 6.283, r = Math.sqrt(ng()); return { s: ((i + ng() * 0.6) / x.n) * dai, l: [Math.cos(g) * r, Math.sin(g) * r, ng() - 0.5], v: 0.9 + ng() * 0.2, i }; }) }; }); }; lap();
  return { tua() {}, themLo() {}, doi(s) { S = s; lap(); },
    buoc(dt) { for (const t of T) for (const h of t.hat) { h.s += dt * 0.17 * h.v; const het = t.giu ? t.dai - (v === 'than_cat' ? h.i * 0.011 : 0) : t.dai; if (t.giu && h.s > het) { h.s = het; h.d = (h.d || 0) + dt; if (h.d > (v === 'than_cat' ? 1e9 : 2.4 + h.i * 0.5)) { h.d = 0; h.s = 0; } } else if (h.s > het) h.s -= t.dai; } },
    moi(f) { for (const t of T) for (const h of t.hat) { const p = tai(t.P, h.s), toa = t.giu && v === 'gan_tuy' && t.dai - h.s < 0.09 ? 4.2 * (1 - (t.dai - h.s) / 0.09) : 1; f(p, t.k, t.k, 0, h.l.map((x) => x * p[3] * Math.max(1, toa))); } } };
}
export const taoHatThan = (v, S = {}, toiDa = 260) => (v === 'nephron' ? mayNephron(S, toiDa) : mayLan(v, S));
/* các làn chính, để máy kiểm bản khai soát điểm và hình dạng hạt */
export const TUYEN = { nephron: [['mau', 'hc', [...N.den, N.cau, ...N.di, ...N.mao0]], ['dich', 'nuoc', [...N.ong, ...N.gop]]].map(([id, k, ds]) => ({ id, diem: ds.map((p) => [p[0], p[1], p[2], k]) })), ...Object.fromEntries(Object.entries(LAN).map(([v, f]) => [v, f(v === 'gan_tuy' ? { ca: 'an' } : {}).map((x, i) => ({ id: x.k + i, diem: x.d.map((p) => [...p, x.k]) }))])) };
