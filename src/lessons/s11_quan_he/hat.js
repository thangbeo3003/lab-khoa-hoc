// ĐƯỜNG HẠT của bài 11-50: máu và các chất đi giữa các cơ quan; nước, đường trong cây; khí qua khí khổng. Máy chạy hạt: kit/vat_mau/lan.js. Đường lấy từ Blender (duong.js). 2D và 3D dùng chung.
import { mayLan, tuyenCua } from '../../kit/vat_mau/lan.js';
import { DUONG } from './duong.js';
import { MAT_NA } from './mat_na.js';
import { CHU_KI, NUA } from './chu_ki.js';
import { KHEP, MO_HOI, NUOC_TIEU } from './mo_hinh.js';
export const KHUNG = 1.12;
const uv = (v) => ([x, cao, z]) => [x / KHUNG + 0.5, 0.5 - (cao - MAT_NA[v].cao / 2) / KHUNG, -z], nguoc = (d) => [...d].reverse(), so = (n, k) => Math.max(1, Math.round(n * k));
const D = Object.fromEntries(Object.entries(DUONG).map(([v, o]) => [v, Object.fromEntries(Object.entries(o).map(([k, ds]) => [k, ds.map(uv(v))]))]));

// ---------- Người: mọi đường nối các đoạn mạch có thật trên hình; hạt đi sát mặt trước để cơ quan không che ----------
const N = D.co_the, MAT = -0.150, ra = (ds) => ds.map(([u, v, y]) => [u, v, Math.min(y - 0.012, v < 0.66 ? MAT : y - 0.014)]);
const gan = (ds, v) => ds.reduce((m, p, i) => (Math.abs(p[1] - v) < Math.abs(ds[m][1] - v) ? i : m), 0), tren = (ds, v) => ds.slice(0, gan(ds, v) + 1);
const KQ = [[0.502, 0.02, MAT], [0.502, 0.08, MAT], [0.502, 0.15, MAT]], PHOI = { p: [[0.545, 0.19, MAT], [0.580, 0.24, MAT]], t: [[0.455, 0.19, MAT], [0.425, 0.24, MAT]] };
const TIM_ = [0.507, 0.29, MAT], coDui = (b) => [b === 'p' ? 0.625 : 0.375, 0.80, MAT];
const veTim = (tu) => nguoc(tren(N.tinh, tu)), di = (toi) => tren(N.chu, toi), vThan = N.than_do_p[0][1], vThanX = N.than_xanh_p[0][1], vRuot = N.ruot_do[0][1];
const quaPhoi = (b) => ra([TIM_, ...N['phoi_xanh_' + b], ...nguoc(PHOI[b]).slice(0, 1), ...N['phoi_do_' + b], TIM_]);
const chan = (b) => { const a = ra([...N.chu, ...N['dui_do_' + b].slice(1)]), c = ra([...nguoc(N['dui_xanh_' + b]), ...nguoc(N.tinh).slice(1)]); return { d: [TIM_, ...a, coDui(b), ...c, TIM_], den: a.length + 1 }; };
const cua = (k, n, r, v, d, them) => ({ k, n, r, v, d, ...them });
function mauNguoi() {
  const L = []; for (const b of ['p', 't']) { const c = chan(b), th = ra([...di(vThan), ...N['than_do_' + b].slice(1)]), tv = ra([...nguoc(N['than_xanh_' + b]), ...veTim(vThanX).slice(1)]);
    L.push(cua('hc', 34, 0.004, 0.9, c.d, { doi: [[c.den, 'hcx']] }), cua('hcx', 10, 0.004, 0.7, quaPhoi(b), { doi: [[N['phoi_xanh_' + b].length + 1, 'hc']] }), cua('hc', 13, 0.003, 0.8, [TIM_, ...th, ...tv, TIM_], { doi: [[th.length + 1, 'hcx']] })); }
  const r1 = ra([...di(vRuot), ...N.ruot_do.slice(1)]), r2 = ra([...N.gan_xanh, ...N.gan_ra, ...veTim(0.31)]); L.push(cua('hc', 20, 0.004, 0.8, [TIM_, ...r1, ...r2, TIM_], { doi: [[r1.length + 1, 'hcx']] })); return L;
}
const theo = {
  mau: mauNguoi,
  oxi: () => ['p', 't'].map((b) => { const a = ra([...N.chu, ...N['dui_do_' + b].slice(1)]); return cua('o2', 34, 0.004, 0.95, [...KQ, ...PHOI[b], ...ra(N['phoi_do_' + b]), TIM_, ...a, coDui(b)]); }),
  duong: () => ['p', 't'].map((b) => cua('glu', 32, 0.004, 0.95, [[0.52, 0.55, MAT], ...ra([...N.gan_xanh, ...N.gan_ra, ...veTim(0.31)]), TIM_, ...ra([...N.chu, ...N['dui_do_' + b].slice(1)]), coDui(b)])),
  thai: () => ['p', 't'].flatMap((b) => [cua('co2', 30, 0.004, 0.95, [coDui(b), ...ra([...nguoc(N['dui_xanh_' + b]), ...nguoc(N.tinh).slice(1)]), TIM_, ...ra(N['phoi_xanh_' + b]), ...nguoc(PHOI[b]), ...nguoc(KQ)]), cua('ure', 13, 0.004, 0.8, [[0.455, 0.365, MAT], ...ra([...N.gan_ra, ...veTim(0.31)]), TIM_, ...ra([...di(vThan), ...N['than_do_' + b].slice(1)])], { giu: true })]),
};
/* mồ hôi rời da ở vai, sườn, đùi; nước tiểu từ hai thận đi xuống. Ít hay nhiều theo thời tiết */
function nuocNguoi(S) {
  const h = MO_HOI[S.troi], t = NUOC_TIEU[S.troi], L = [], DA = [[0.300, 0.17, -1], [0.262, 0.23, -1], [0.335, 0.36, -1], [0.330, 0.50, -1], [0.330, 0.72, -1], [0.660, 0.17, 1], [0.702, 0.23, 1], [0.640, 0.36, 1], [0.640, 0.50, 1], [0.660, 0.72, 1]];
  for (const [u, v, d] of DA) L.push(cua('mh', so(8, h), 0.018, 0.35, [[u, v, -0.10], [u + d * 0.035, v - 0.012, -0.12], [u + d * 0.085, v - 0.03, -0.13], [u + d * 0.13, v - 0.07, -0.13]]));
  for (const d of [-1, 1]) L.push(cua('tieu', so(16, t), 0.004, 0.4, [[0.5 + d * 0.105, 0.46, MAT], [0.5 + d * 0.098, 0.52, MAT], [0.5 + d * 0.075, 0.585, MAT], [0.5 + d * 0.030, 0.62, MAT], [0.5 + d * 0.006, 0.665, MAT]]));
  return L;
}
const lanNguoi = (S) => (S.troi ? nuocNguoi(S) : theo[S.chat || 'mau'](S));
/* không khí qua khí quản: O₂ vào lúc hít, CO₂ ra lúc thở; chỉ hiện ở cảnh xem máu */
const lanTho = (raNgoai) => ['p', 't'].map((b) => { const d = [...KQ, ...PHOI[b]]; return raNgoai ? cua('co2', 7, 0.004, 1.5, nguoc(d)) : cua('o2', 7, 0.004, 1.5, d); });
function mayNguoi(S, toiDa) {
  const coTho = (s) => !s.chat && !s.troi, m = mayLan(lanNguoi, S, { toiDa: toiDa - 20, khoa: (s) => [s.chat, s.troi].join() }), t = [false, true].map((r) => mayLan(() => lanTho(r), {}, { toiDa: 20, khoa: () => 'mot' })); let r = 0, nay = S; const dat = (tn) => { r = +(((tn % CHU_KI) + CHU_KI) % CHU_KI >= NUA); };
  return { tua: (a, b) => dat(b ?? a), themLo() {}, doi(s) { nay = s; m.doi(s); }, lan: () => m.lan(), buoc(dt, tn = 0) { dat(tn); m.buoc(dt); if (coTho(nay)) t[r].buoc(dt); }, moi(f) { m.moi(f); if (coTho(nay)) t[r].moi(f); } };
}

// ---------- Cây: nước từ đất qua rễ, mạch gỗ lên lá rồi bay hơi; đường từ lá theo mạch rây xuống rễ ----------
function lanCay() {
  const C = D.cay, t = (ds, d = 0.014) => ds.map(([u, v, y]) => [u, v, Math.min(y, -0.0) - d]), L = [];
  for (const [b, d] of [['p', 1], ['t', -1]]) { const la = t(C['la_' + b], 0.05), re = t(C['re_' + b], 0.03), cuoi = la[la.length - 1];
    L.push(cua('nuoc', 34, 0.004, 0.8, [[re[0][0] + d * 0.05, re[0][1] + 0.02, re[0][2]], ...re, ...t(C['go_' + b]).slice(1), ...la.slice(1), [cuoi[0] + d * 0.05, cuoi[1] - 0.06, cuoi[2]], [cuoi[0] + d * 0.09, cuoi[1] - 0.13, cuoi[2]]], { doi: [[re.length + C['go_' + b].length + la.length - 2, 'hoi']] }));
    L.push(cua('duong', 24, 0.003, 0.7, [...nguoc(la), ...nguoc(t(C['ray_' + b])).slice(1), ...nguoc(re).slice(1)])); }
  return L;
}

// ---------- Lát cắt lá: khí khổng mở thì CO₂ vào, O₂ và hơi nước ra nhiều; khép thì ít ----------
function lanLa(S) {
  const C = D.la_cat, k = S.dat === 'kho' ? KHEP : 1, t = (ds) => ds.map(([u, v, y]) => [u, v, y - 0.012]), L = [];
  for (const b of ['t', 'p']) L.push(cua('co2', so(12, k), 0.006, 0.55, t(C['co2_' + b])), cua('o2', so(12, k), 0.006, 0.55, t(C['o2_' + b])), cua('hoi', so(12, k), 0.006, 0.55, t(C['nuoc_' + b])), cua('duong', so(9, Math.max(k, 0.34)), 0.006, 0.4, t(C['duong_' + b])));
  return L;
}
const LAN = { co_the: lanNguoi, cay: lanCay, la_cat: lanLa };
export const taoHatQuanHe = (v, S = {}, toiDa = 260) => (v === 'co_the' ? mayNguoi(S, toiDa) : mayLan(LAN[v], S, { toiDa, khoa: (s) => String(s.dat) }));
export const TUYEN = Object.fromEntries(Object.entries(LAN).map(([v, f]) => [v, tuyenCua(f({}))]));
export const LAN_CUA = LAN;
