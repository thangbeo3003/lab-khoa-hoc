// ĐƯỜNG HẠT của bài 11-05. Hai loại máy: mayXung (hạt đi theo đúng mốc của một lần cảm ứng, khớp với lúc cơ co) và mayLan của khuôn (dòng đều: ánh sáng, âm thanh, ion). Đường lấy từ Blender (duong.js). 2D và 3D dùng chung.
import { mayLan, cong } from '../../kit/vat_mau/lan.js';
import { DUONG } from './duong.js';
import { MAT_NA } from './mat_na.js';
import { phan, CO_TU } from './chu_ki.js';
import { HOC } from './mo_hinh.js';
export const KHUNG = 1.12;
const kep = (x) => Math.min(1.0, Math.max(0.0, x)), uv = (v) => ([x, cao, z]) => [kep(x / KHUNG + 0.5), 0.5 - (cao - MAT_NA[v].cao / 2) / KHUNG, -z];
export const D = Object.fromEntries(Object.entries(DUONG).map(([v, o]) => [v, Object.fromEntries(Object.entries(o).map(([k, ds]) => [k, ds.map(uv(v))]))]));

// ---------- Máy xung: mỗi chặng { k, d, a, b, n, r, nhay, dau, tinh } chạy từ phần chu kì a tới b ----------
//   n số hạt trong chùm · nhay: chỉ đậu ở các điểm của đường rồi nhảy vọt sang điểm sau (nhảy cóc) · ca: chùm trải đều cả đường (nhiều hạt cùng đi) · tinh: đứng yên suốt chu kì (đánh dấu chỗ hỏng)
const ngau = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647, em = (t) => t * t * (3 - 2 * t);
function theoDai(d) { const P = cong(d, 8).map((q) => q.p), s = [0]; for (let i = 1; i < P.length; i++) s.push(s[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const L = s[s.length - 1] || 1; return { L, tai: (t) => { const x = Math.min(1, Math.max(0, t)) * L; let i = 1; while (i < s.length - 1 && s[i] < x) i++; const k = (x - s[i - 1]) / (s[i] - s[i - 1] || 1); return P[i].map((q, j) => P[i - 1][j] + (q - P[i - 1][j]) * k); } }; }
const coc = (d, t) => { const m = Math.min(0.99999, Math.max(0, t)) * (d.length - 1), i = Math.floor(m), g = m - i, k = g < 0.45 ? 0 : em((g - 0.45) / 0.55), a = d[i], b = d[i + 1]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - 0.028 * Math.sin(Math.PI * k), a[2] + (b[2] - a[2]) * k]; };
export function mayXung(chang, S0, khoa) {
  let S = S0, T = [], cu = null, F = 0;
  function lap() { const k = khoa(S); if (k === cu) return; cu = k; const ng = ngau(31); T = chang(S).map((c) => ({ ...c, P: c.tinh || c.nhay ? null : theoDai(c.d) })).map((c) => ({ ...c, L: c.P?.L })).map((c) => ({ ...c, hat: Array.from({ length: c.n }, (_, j) => { const g = ng() * 6.283, r = Math.sqrt(ng()); return { tre: c.ca ? j / c.n : c.nhay ? 0 : (j * (c.cach || 0.014)) / Math.max(0.12, c.L || 0.5), l: [Math.cos(g) * r * c.r, Math.sin(g) * r * c.r, (ng() - 0.5) * 0.01] }; }) })); }
  lap();
  return { tua(a, b) { F = phan(b ?? a); }, themLo() {}, doi(s) { S = s; lap(); }, lan: () => T, buoc(dt, tn = 0) { F = phan(tn); },
    moi(f) { for (const c of T) { if (c.tinh) { c.hat.forEach((h) => f(c.d[0], c.k, c.k, 0, h.l)); continue; } for (const h of c.hat) { const w = c.ca ? 0.45 : 0, t = ((F - c.a) / (c.b - c.a)) * (1 + w) - (c.ca ? h.tre * w : h.tre); if (t < 0 || t > 1) continue; f(c.nhay ? coc(c.d, t) : c.P.tai(t), c.k, c.k, 0, h.l); } } } };
}
const x = (d, a, b, them) => ({ k: 'xung', d, a, b, n: 9, r: 0.004, ...them }), dung = (p) => ({ k: 'hong', d: [p], a: 0, b: 1, n: 1, r: 0, tinh: true }), dau = (d, t) => { const P = theoDai(d); return Array.from({ length: 14 }, (_, i) => P.tai((t * i) / 13)); };

// ---------- Ba kiểu hệ thần kinh ----------
const B = D.ba_dang, LUOI = Object.keys(B).filter((k) => k.startsWith('tt')).map((k) => B[k]);
const CON = { tt: () => LUOI.map((d) => x(d, 0.05, 0.5, { n: 5, r: 0.002 })), cc: () => [x(B.cc_ve, 0.05, 0.28, { n: 8, r: 0.002 }), x(B.cc_ra, 0.31, 0.5, { n: 8, r: 0.002 }), x(B.cc_len, 0.31, 0.56, { n: 6, r: 0.002 })], ng: () => [x(B.ng_ve, 0.05, 0.27, { r: 0.002 }), x(B.ng_ra, 0.31, 0.5, { r: 0.002 }), x(B.ng_len, 0.31, 0.5, { n: 6, r: 0.002 })] };
const baDang = (S) => (S.con ? CON[S.con]() : [...CON.tt(), ...CON.cc(), ...CON.ng()]);

// ---------- Neuron: đua hai sợi (mốc riêng), hoặc ion qua màng ở một eo Ranvier ----------
const NR = D.neuron, EO = NR.nhay[4], dua = () => [x(NR.nhay, 0.04, 0.26, { n: 14, r: 0.009, nhay: true }), x(NR.lien, 0.04, 0.94, { n: 8, r: 0.002, cach: 0.018 })];
/* quy ước vẽ: ion ở ngoài màng nằm trên và dưới sợi, ion ở trong nằm ngay trên sợi trục */
function ion(S) {
  const L = [], [u, v, y] = EO, z = y - 0.03;
  for (const d of [-1, 1]) for (const e of [-0.018, 0, 0.018]) { const ng = [u + e * 1.9, v + d * 0.062, z], tr = [u + e, v + d * 0.007, z], lo = [u + e * 0.6, v + d * 0.028, z];
    if (S.dien === 'nghi') L.push({ k: 'na', n: 3, r: 0.004, v: 0.12, d: [ng, [ng[0] + 0.012, ng[1] - d * 0.006, z], [ng[0] + 0.012, ng[1] + d * 0.008, z], ng] }, { k: 'kali', n: 1, r: 0.002, v: 0.12, d: [tr, [tr[0] + 0.01, tr[1], z], tr] });
    if (S.dien === 'khu') L.push({ k: 'na', n: 4, r: 0.002, v: 0.3, d: [ng, lo, tr, [tr[0] + e, tr[1], z]] });
    if (S.dien === 'tai') L.push({ k: 'kali', n: 4, r: 0.002, v: 0.3, d: [[tr[0] - e * 0.5, tr[1], z], tr, lo, ng] }); }
  return L;
}
const mayNeuron = (S, toiDa) => { const a = mayXung(dua, S, () => 'mot'), b = mayLan(ion, S, { toiDa, khoa: (s) => String(s.dien) }); let nay = S; const m = () => (nay.dien ? b : a); return { tua: (p, q) => a.tua(p, q), themLo() {}, doi(s) { nay = s; b.doi(s); }, lan: () => m().lan(), buoc(dt, tn) { a.buoc(dt, tn); b.buoc(dt); }, moi: (f) => m().moi(f) }; };

// ---------- Synapse: xung tới → Ca²⁺ vào → acetylcholine qua khe → Na⁺ vào → xung mới; choline quay về ----------
const SN = D.synapse;
function khe(S) {
  const L = [x(SN.xung, 0.02, 0.22, { n: 8 }), x(SN.xung2, 0.02, 0.22, { n: 8 }), ...[SN.ca0, SN.ca1].map((d) => ({ k: 'ca', d, a: 0.2, b: 0.4, n: 7, r: 0.010, ca: true }))];
  if (S.thuoc === 'bot') return [...L, ...[0, 1, 2].map((i) => dung([SN['ach' + i][1][0], SN['ach' + i][1][1], SN['ach' + i][1][2]]))];
  for (let i = 0; i < 3; i++) L.push({ k: 'ach', d: SN['ach' + i], a: 0.40, b: 0.64, n: 9, r: 0.030, ca: true }, { k: 'cho', d: SN['ve' + i], a: 0.76, b: 0.98, n: 5, r: 0.012, ca: true });
  for (let i = 0; i < 5; i++) L.push({ k: 'na', d: SN['na' + i], a: 0.56, b: 0.78, n: 5, r: 0.008, ca: true });
  return [...L, x(SN.sau0, 0.76, 0.97, { n: 8 }), x(SN.sau1, 0.76, 0.97, { n: 8 })];
}

// ---------- Cung phản xạ: hỏng khâu nào thì xung dừng ở khâu đó ----------
const C = D.cung;
export function cungPhanXa(S) {
  const h = S.hong || 'khong'; if (h === 'te') return [dung(C.cg[1]), x(C.cg.slice(0, 2), 0.03, 0.12, { n: 3 })];
  const L = [x(C.cg, 0.05, 0.30, { n: 9, r: 0.002, cach: 0.02 })], vd = theoDai(C.vd), len = (b) => x(C.len, 0.32, b, { n: 7, r: 0.002, cach: 0.02 });
  if (h === 'tg') return [...L, dung(C.tg[2]), x(C.tg.slice(0, 2), 0.30, 0.34, { n: 4 }), len(0.49)];
  L.push(x(C.tg, 0.30, 0.37, { n: 8 }));
  if (h === 'van') return [...L, dung(vd.tai(0.42)), x(dau(C.vd, 0.40), 0.37, 0.43, { n: 7, r: 0.002, cach: 0.02 }), len(0.49)];
  return [...L, x(C.vd, 0.37, CO_TU, { n: 8, r: 0.002, cach: 0.02 }), ...(h === 'co' ? [dung([C.vd[C.vd.length - 1][0] - 0.012, C.vd[C.vd.length - 1][1] + 0.035, C.vd[C.vd.length - 1][2]]), len(0.49)] : [len(0.68)])];
}

// ---------- Mắt, tai: dòng đều ----------
const mat = () => [...[D.mat.tren, D.mat.duoi].map((d) => ({ k: 'sang', d, n: 26, r: 0.004, v: 1.3 })), ...[D.mat.vt, D.mat.vd].map((d) => ({ k: 'xung', d, n: 13, r: 0.004, v: 0.8 }))];
const tai = () => [{ k: 'am', d: D.tai.am.map(([u, v, y], i, P) => [u, v, y - 0.10 * Math.sin((Math.PI * i) / (P.length - 1)) - 0.012]), /* đưa ra trước lòng ống tai để vành tai không che hạt */ n: 34, r: 0.016, v: 0.8 }, { k: 'am', d: D.tai.xuong, n: 8, r: 0.002, v: 0.5 }, { k: 'am', d: D.tai.oc, n: 22, r: 0.002, v: 0.6 }, { k: 'xung', d: D.tai.day, n: 10, r: 0.004, v: 0.6 }];

// ---------- Não: ba giai đoạn học ----------
const N = D.nao;
function hoc(S) { const g = HOC[S.hoc || 'truoc'], L = [x(N.nghe, 0.04, 0.36, { n: 16, r: 0.010 })]; if (g.an) L.push(x(N.an, 0.04, 0.36, { n: 16, r: 0.010 })); if (g.noi) for (const k of ['lk0', 'lk1', 'lk2']) L.push(x(N[k], 0.38, 0.56, { n: 6 })); if (g.bot) L.push(x(N.ra, g.an ? 0.40 : 0.57, 0.76, { n: 12 }), { k: 'nb', d: N.nb, a: 0.76, b: 0.99, n: 8, r: 0.008, ca: true }); return L; }

const XUNG = { ba_dang: [baDang, (S) => String(S.con)], synapse: [khe, (S) => String(S.thuoc)], cung: [cungPhanXa, (S) => String(S.hong)], nao: [hoc, (S) => String(S.hoc)] }, LAN = { mat, tai };
export const LAN_CUA = { ba_dang: baDang, neuron: dua, ion, synapse: khe, cung: cungPhanXa, mat, tai, nao: hoc };
export const taoHatCamUng = (v, S = {}, toiDa = 260) => (v === 'neuron' ? mayNeuron(S, toiDa) : XUNG[v] ? mayXung(XUNG[v][0], S, XUNG[v][1]) : mayLan(LAN[v], S, { toiDa, khoa: () => 'mot' }));
export const TUYEN = Object.fromEntries(['ba_dang', 'neuron', 'synapse', 'cung', 'mat', 'tai', 'nao'].map((v) => [v, LAN_CUA[v]({}).filter((c) => !c.tinh).map((c, i) => ({ id: c.k + i, diem: c.d.map((p) => [...p, c.k]) }))]));
