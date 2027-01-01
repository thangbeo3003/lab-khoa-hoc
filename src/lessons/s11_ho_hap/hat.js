// ĐƯỜNG HẠT của bài 11-21: O₂ vào, CO₂ ra ở tám vật. Máy chạy hạt: kit/vat_mau/lan.js. Đường của vật tự dựng lấy từ Blender (duong.js). 2D và 3D dùng chung.
import { mayLan, tuyenCua } from '../../kit/vat_mau/lan.js';
import { DUONG } from './duong.js';
import { MAT_NA } from './mat_na.js';
import { CHU_KI } from './chu_ki.js';
import { PHAN_CO } from './mo_hinh.js';
export const KHUNG = 1.12;
const uv = (v) => ([x, cao, z]) => [x / KHUNG + 0.5, 0.5 - (cao - MAT_NA[v].cao / 2) / KHUNG, -z];
const Y = (ds, y) => ds.map(([u, v, z]) => [u, v, z ?? y]), nguoc = (d) => [...d].reverse();
const D = Object.fromEntries(Object.entries(DUONG).map(([v, o]) => [v, Object.fromEntries(Object.entries(o).map(([k, ds]) => [k, ds.map(uv(v))]))]));
const truoc = (ds, d) => ds.map(([u, v, y]) => [u, v, y - d]), giua = (a, b, t = 0.5) => a.map((x, i) => x + (b[i] - x) * t);

// ---------- Người: khí vào lúc hít, ra lúc thở ----------
const KQ = Y([[0.498, 0.02], [0.498, 0.12], [0.498, 0.24], [0.498, 0.36], [0.505, 0.41], [0.55, 0.425]], -0.115), nhanh = () => Object.keys(D.he_ho_hap).sort().map((k) => [...KQ, ...truoc(D.he_ho_hap[k], 0.012)]), PHAI = Y([...KQ.slice(0, 4).map(([u, v]) => [u, v]), [0.49, 0.41], [0.465, 0.425], [0.44, 0.44]], -0.115);
const lanNguoi = (S) => [...nhanh(), PHAI].map((d) => (S.ra ? { k: 'co2', n: 9, r: 0.006, v: 3, d: nguoc(d) } : { k: 'o2', n: 9, r: 0.006, v: 3, d }));

// ---------- Phế nang ----------
const PN = [[0.31, 0.42], [0.635, 0.42], [0.31, 0.60], [0.65, 0.60], [0.385, 0.76], [0.605, 0.77]];
function lanPheNang(S) {
  const M = D.phe_nang.mau, m = Math.floor(M.length * 0.5), yc = -0.165, gan = ([u, v]) => M.reduce((a, p) => (Math.hypot(p[0] - u, p[1] - v) < Math.hypot(a[0] - u, a[1] - v) ? p : a)), ong = Y([[0.5, 0.03], [0.5, 0.18], [0.5, 0.33]], yc), L = [], khoi = S.khoi === 'thuoc';
  const mau = (k, n, lech = 0) => L.push({ k: 'hcx', n, r: 0.004, v: 1.1, d: truoc(M, 0.012 + lech), doi: [[m, k]] });
  if (khoi) { mau('hc', Math.round(30 * (1 - PHAN_CO))); mau('hcc', Math.round(30 * PHAN_CO), 0.004); } else mau('hc', 30);
  PN.forEach(([u, v], i) => { const g = gan([u, v]), w = Math.min(0.68, v), vao = [...ong, [0.5, Math.max(0.36, w - 0.06), yc], [(u + 0.5) / 2, (w + v) / 2, yc], [u, v, yc]];
    const qua = (k, n, them) => L.push({ k, n, r: 0.012, v: 1.1, d: [...vao, [...giua([u, v, yc], g, 0.6).slice(0, 2), yc], [g[0], g[1], yc]], ...them }); qua('o2', khoi ? 5 : 11);
    if (khoi) { qua('co', 5); L.push({ k: 'tar', n: 5, r: 0.045, v: 0.9, giu: true, d: vao }); } else if (!S.khoi) L.push({ k: 'co2', n: 6, r: 0.010, v: 1.1, d: nguoc([...vao.slice(0, -1), [u + 0.02, v + 0.03, yc], [g[0], g[1], yc]]) }); });
  return L;
}

// ---------- Cá: nước vào miệng, qua mang, ra khe nắp mang ----------
const lanCa = (S) => (S.tho === 'ra'
  ? [[0.50, 0.49, 0.45], [0.525, 0.52, 0.50], [0.55, 0.55, 0.56], [0.575, 0.585, 0.61]].map(([a, b, c]) => ({ k: 'nuoc', n: 12, r: 0.006, v: 1.0, d: Y([[0.155, 0.54], [0.185, a], [0.215, a], [0.262, b], [0.315, (b + c) / 2], [0.37, c]], -0.15), doi: [[2.2, 'nuocn']] }))
  : [-0.05, -0.02, 0.015, 0.045].map((k) => ({ k: 'nuoc', n: 12, r: 0.005, v: 1.0, d: Y([[0.015, 0.565 + k * 1.6], [0.045, 0.565 + k * 0.6], [0.075, 0.56], [0.12, 0.55 + k * 0.3], [0.165, 0.54 + k * 0.7]], -0.10) })));

// ---------- Phiến mang: máu luôn chảy từ phải sang trái; nước chảy ngược hoặc cùng chiều với máu ----------
function lanPhien(S) {
  const ng = S.chieu !== 'cung', L = [], tang = Object.keys(D.phien_mang).sort().map((k) => D.phien_mang[k]);
  tang.forEach((d) => L.push({ k: 'hcx', n: 13, r: 0.003, v: 0.8, d: truoc(d, 0.012), doi: ng ? [[d.length * 0.25, 'hcm'], [d.length * 0.6, 'hc']] : [[d.length * 0.3, 'hcm']] }));
  [0.355, 0.425, 0.48, 0.532, 0.578, 0.628].forEach((v, i) => { const d = Y([0.03, 0.2, 0.35, 0.5, 0.65, 0.8, 0.97].map((u) => [u, v + (i < 2 ? Math.abs(u - 0.5) * 0.16 : 0)]), -0.30); L.push({ k: 'nuoc', n: 12, r: 0.005, v: 0.8, d: ng ? d : nguoc(d), doi: [[ng ? 3.4 : 2, 'nuocn']] }); });
  /* O₂ rời nước sang máu: suốt phiến khi ngược chiều, chỉ ở đoạn đầu (bên phải) khi cùng chiều */
  (ng ? [0.24, 0.34, 0.44, 0.54, 0.64, 0.74] : [0.70, 0.76]).forEach((u, i) => [0.48, 0.578].forEach((v, j) => L.push({ k: 'o2', n: 3, r: 0.003, v: 0.22, d: Y([[u + j * 0.03, v, -0.31], [u + j * 0.03, v + 0.012, -0.30], [u + j * 0.03, v + 0.027, -0.27]]) })));
  return L;
}

// ---------- Châu chấu, ống khí ----------
function lanChau() { const C = D.chau_chau, L = []; Object.keys(C).filter((k) => /^v/.test(k)).sort().forEach((k, i) => { const [a, l, t] = C[k], ngoai = [l[0] - 0.012, l[1] + 0.085, -0.22]; [0, 1, 2, 3].forEach((j) => { const r = C[`r${i}_${j}`], d = truoc([l, t, r[1], r[2]], 0.02); L.push(j % 2 ? { k: 'co2', n: 3, r: 0.002, v: 0.55, d: [...nguoc(d), [ngoai[0] + 0.03, ngoai[1], ngoai[2]]] } : { k: 'o2', n: 5, r: 0.002, v: 0.55, d: [ngoai, ...d] }); }); }); return L; }
function lanOng() { return Object.keys(D.ong_khi).sort().flatMap((k, i) => { const d = truoc(D.ong_khi[k], 0.022), xa = [-0.0, 0.5 + ((i % 4) - 1.5) * 0.05, d[0][2]], dau = [[0.015, xa[1], xa[2]], ...d.slice(1)]; return [{ k: 'o2', n: 9, r: 0.012, v: 1, d: dau }, ...(i % 2 ? [{ k: 'co2', n: 5, r: 0.012, v: 1, d: nguoc(dau) }] : [])]; }); }

// ---------- Giun đất: máu chạy vòng mạch bụng → mao mạch da → mạch lưng → tim bên ----------
function lanGiun() {
  const G = D.giun_dat, L = [], gan = (ds, u) => ds.reduce((m, p, i) => (Math.abs(p[0] - u) < Math.abs(ds[m][0] - u) ? i : m), 0);
  for (let k = 0; k < 4; k++) { const t = G['tim' + (4 - k)], v = G['da' + k], b0 = gan(G.bung, t[4][0]), b1 = gan(G.bung, v[0][0]), l1 = gan(G.lung, v[0][0]), l0 = gan(G.lung, t[0][0]); L.push({ k: 'hcx', n: 16, r: 0.003, v: 0.6, doi: [[b1 - b0 + 1 + v.length * 0.5, 'hc']], d: truoc([...G.bung.slice(b0, b1 + 1), ...v.slice(1, -1), ...nguoc(G.lung.slice(l0, l1 + 1)), ...t], 0.014) }); }
  G.da0 && [0, 1, 2, 3].forEach((k) => { const v = G['da' + k], a = v[6], b = v[4], ra = (p, dv, du) => [[p[0] + du, p[1] + dv, -0.20], [p[0] + du * 0.4, p[1] + dv * 0.5, -0.17], [p[0], p[1], p[2] - 0.014]]; L.push({ k: 'o2', n: 5, r: 0.005, v: 0.4, d: ra(a, -0.17, 0.02) }, { k: 'co2', n: 4, r: 0.005, v: 0.4, d: nguoc(ra(b, 0.16, 0.015)) }); });
  [[0.68, 0.405], [0.76, 0.40], [0.84, 0.42]].forEach(([u, v], i) => L.push({ k: 'o2', n: 4, r: 0.006, v: 0.4, d: Y([[u + 0.02, v - 0.13], [u + 0.01, v - 0.06], [u, v]], -0.12) }, { k: 'co2', n: 3, r: 0.006, v: 0.4, d: Y([[u + 0.03, v + 0.155], [u + 0.035, v + 0.21], [u + 0.04, v + 0.28]], -0.12) })); return L;
}

// ---------- Chim: hít vào khí mới vào phổi và túi khí sau; thở ra khí mới từ túi khí sau qua phổi ----------
function lanChim(S) {
  const C = Object.fromEntries(Object.entries(D.chim).map(([k, ds]) => [k, ds.map(([u, v, y]) => [u, v, Math.min(y, -0.20) - 0.02])])), mui = [[0.93, 0.155, -0.2], ...C.kq], n1 = C.kq.length, P = C.phoi;
  if (S.ra) return [{ k: 'o2', n: 16, r: 0.014, v: 2, d: [C.tui_sau[1], C.tui_sau[0], ...nguoc(C.sau), P[1], P[2]] }, { k: 'o2', n: 12, r: 0.014, v: 2, d: [C.tui_sau[2], C.tui_sau[0], ...nguoc(C.sau), P[0], P[1]] }, { k: 'co2', n: 14, r: 0.006, v: 2.6, d: [P[1], P[2], ...nguoc(mui).slice(1)] }, { k: 'co2', n: 14, r: 0.006, v: 2.6, d: [C.tui_truoc[1], C.tui_truoc[0], ...nguoc(C.truoc), ...nguoc(mui).slice(n1 - 5)] }];
  return [{ k: 'o2', n: 26, r: 0.006, v: 2.8, d: [...mui, ...C.sau.slice(1), C.tui_sau[0], C.tui_sau[1]] }, { k: 'o2', n: 16, r: 0.006, v: 2.8, d: [...mui, ...C.sau.slice(1), C.tui_sau[0], C.tui_sau[2]] }, { k: 'o2', n: 16, r: 0.006, v: 2.8, d: [...mui, P[2], P[1], P[0]] }, { k: 'co2', n: 10, r: 0.012, v: 1.4, d: [P[1], P[2], ...C.truoc.slice(1), C.tui_truoc[0], C.tui_truoc[1]] }];
}
const LAN = { he_ho_hap: lanNguoi, phe_nang: lanPheNang, ca: lanCa, phien_mang: lanPhien, chau_chau: lanChau, ong_khi: lanOng, giun_dat: lanGiun, chim: lanChim };
/* người và chim: nửa nhịp đầu chạy làn hít vào, nửa sau chạy làn thở ra, khớp với hình đang phồng hay xẹp */
function mayTho(lan, S, toiDa) {
  const m = [false, true].map((ra) => mayLan(() => lan({ ra }), {}, { toiDa, khoa: () => 'mot' })); let ra = false; const dat = (tn) => { ra = ((tn % CHU_KI) + CHU_KI) % CHU_KI >= CHU_KI / 2; };
  return { tua: (tn, tu) => dat(tu ?? tn), themLo() {}, doi() {}, lan: () => m[+ra].lan(), buoc(dt, tn = 0) { dat(tn); m[+ra].buoc(dt); }, moi: (f) => m[+ra].moi(f) };
}
export const taoHatHoHap = (v, S = {}, toiDa = 260) => (v === 'he_ho_hap' || v === 'chim' ? mayTho(LAN[v], S, toiDa) : mayLan(LAN[v], S, { toiDa, khoa: (s) => [s.tho, s.chieu, s.khoi].join() }));
export const TUYEN = Object.fromEntries(Object.entries(LAN).map(([v, f]) => [v, tuyenCua(f({}))]));
export const LAN_CUA = LAN;
