// BỘ MÁY VẬT MẪU · MÁY HẠT THEO LÀN: hạt đi đều theo các làn bài khai, có thể ĐỔI LOẠI dọc đường (tinh bột → maltose → đường đơn). 2D và 3D dùng chung. Thuần số, chạy được bằng node.
// Bài khai: lan(S) → [{ k, n, r, d:[[u, v, y]…], doi:[[chỉ số điểm, loại mới]…], giu, v }]
//   k loại hạt lúc đầu · n số hạt · r bán kính lệch quanh làn · d các điểm của làn (được bo cong) · giu: tới cuối làn thì đậu lại một lúc (được trữ, được tiêu hoá trong tế bào) · v tốc độ so với chung
// Giao kèo như mọi máy hạt của khuôn: buoc(dt), moi(f), tua, themLo, doi(S). f(p, k, k, 0, [lệch x, lệch y, lệch z]).
const soNg = (hat) => () => (hat = (hat * 16807) % 2147483647) / 2147483647;
/* bo cong Catmull–Rom; giữ chỉ số điểm gốc để biết chỗ đổi loại */
export function cong(ds, n = 6) { const kq = []; for (let i = 0; i < ds.length - 1; i++) { const a = ds[Math.max(0, i - 1)], b = ds[i], c = ds[i + 1], d = ds[Math.min(ds.length - 1, i + 2)]; for (let j = 0; j < n; j++) { const t = j / n; kq.push({ i: i + t, p: b.map((x, k) => 0.5 * (2 * x + (c[k] - a[k]) * t + (2 * a[k] - 5 * x + 4 * c[k] - d[k]) * t * t + (3 * x - a[k] - 3 * c[k] + d[k]) * t ** 3)) }); } } kq.push({ i: ds.length - 1, p: ds[ds.length - 1] }); return kq; }
const doDai = (ds) => { let s = 0; return ds.map((q, i) => { if (i) s += Math.hypot(q.p[0] - ds[i - 1].p[0], q.p[1] - ds[i - 1].p[1], (q.p[2] - ds[i - 1].p[2]) * 0.6); return { ...q, s }; }); };
const tai = (P, s) => { let a = 0, b = P.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (P[m].s <= s) a = m; else b = m; } const t = Math.max(0, Math.min(1, (s - P[a].s) / (P[b].s - P[a].s || 1))); return P[a].p.map((x, k) => x + (P[b].p[k] - x) * t); };
export function mayLan(lan, S0, { toiDa = 260, V = 0.34, khoa = (S) => JSON.stringify(S) } = {}) {
  let S = S0, T = [], cu = null;
  function lap() {
    const k = khoa(S); if (k === cu) return; cu = k; const ng = soNg(23), L = lan(S), tong = L.reduce((a, x) => a + x.n, 0), ti = Math.min(1, toiDa / Math.max(1, tong));
    T = L.map((x) => { const P = doDai(cong(x.d)), dai = P[P.length - 1].s, moc = (x.doi || []).map(([i, l]) => [P.find((q) => q.i >= i - 1e-9)?.s ?? dai, l]), n = Math.max(1, Math.floor(x.n * ti)), dau = x.giu ? dai * 1.35 : dai; /* làn có đậu lại: chu trình dài hơn, phần dư là lúc đậu */
      return { ...x, P, dai, moc, vong: dau, hat: Array.from({ length: n }, (_, i) => { const g = ng() * 6.283, r = Math.sqrt(ng()); return { s: ((i + ng() * 0.6) / n) * dau, l: [Math.cos(g) * r, Math.sin(g) * r, ng() - 0.5], v: 0.92 + ng() * 0.16 }; }) }; });
  }
  lap();
  return { tua() {}, themLo() {}, doi(s) { S = s; lap(); }, lan: () => T,
    buoc(dt) { for (const t of T) for (const h of t.hat) { h.s += dt * V * h.v * (t.v || 1); if (h.s > t.vong) h.s -= t.vong; } },
    moi(f) { for (const t of T) for (const h of t.hat) { const s = Math.min(h.s, t.dai), p = tai(t.P, s); let k = t.k; for (const [m, l] of t.moc) if (s >= m) k = l; f(p, k, k, 0, [h.l[0] * t.r, h.l[1] * t.r, h.l[2] * Math.min(t.r, 0.012)]); } } };
}
/* các làn chính cho máy kiểm bản khai */
export const tuyenCua = (L) => L.map((x, i) => ({ id: x.k + i, diem: x.d.map((p) => [...p, x.k]) }));
