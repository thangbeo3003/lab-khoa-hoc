// BỘ MÁY VẬT MẪU · đường chảy: đường cong mượt qua các điểm khai [u, v, y, ký hiệu], chia đều theo độ dài. Thuần toán, 2D và 3D dùng chung.
export function trai(diem) { /* Catmull-Rom; tai(chỉ số điểm, có thể lẻ) → độ dài tính từ đầu đường */
  const P = [], N = 14, at = (i) => diem[Math.max(0, Math.min(diem.length - 1, i))], moc = [];
  for (let i = 0; i < diem.length - 1; i++) { moc.push(P.length); for (let j = 0; j < N; j++) {
    const t = j / N, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    P.push({ p: [0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)), a: b[3], b: c[3], f: t });
  } }
  const z = at(diem.length - 1); moc.push(P.length); P.push({ p: z.slice(0, 3), a: z[3], b: z[3], f: 0 });
  let s = 0; P.forEach((q, i) => { if (i) s += Math.hypot(...q.p.map((x, k) => x - P[i - 1].p[k])); q.s = s; });
  return { P, dai: s, tai: (i) => P[moc[Math.floor(i)]].s + (i % 1 ? (P[moc[Math.floor(i) + 1]].s - P[moc[Math.floor(i)]].s) * (i % 1) : 0) };
}
/* điểm ở độ dài s: [toạ độ, ký hiệu đầu đoạn, ký hiệu cuối đoạn, phần đã đi của đoạn] */
export function tai({ P }, s) { let a = 0, b = P.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (P[m].s <= s) a = m; else b = m; } const A = P[a], B = P[b], t = (s - A.s) / Math.max(1e-6, B.s - A.s); return [A.p.map((x, k) => x + (B.p[k] - x) * t), A.a, A.b, A.f + ((B.f || 1) - A.f) * t]; }
/* máy hạt chảy đều (không có van): cho bài chỉ cần dòng chảy liên tục. Cùng giao kèo với máy hạt của bài tim: buoc, moi, tua, themLo. */
export function taoHatDeu(tuyen, toiDa, tong) {
  const nang = tuyen.reduce((s, x) => s + (x.nang || 1), 0); let seed = 7; const ng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const T = tuyen.map((x) => { const d = trai(x.diem), n = Math.min(toiDa, Math.round((tong * (x.nang || 1)) / nang)); return { id: x.id, d, hat: Array.from({ length: n }, (_, i) => { const g = ng() * 6.283, r = Math.sqrt(ng()) * 0.026; return { s: ((i + 0.5) / n) * d.dai, l: [Math.cos(g) * r, Math.sin(g) * r, (ng() - 0.5) * 0.04], v: 0.8 + ng() * 0.5 }; }) }; });
  return { buoc(dn) { T.forEach((t) => t.hat.forEach((o) => { o.s += dn * o.v; if (o.s > t.d.dai) o.s -= t.d.dai; })); }, tua() {}, themLo() {},
    moi(f) { T.forEach((t) => t.hat.forEach((h) => { const [p, a, b, k] = tai(t.d, Math.min(h.s, t.d.dai)); f(p, a, b, k, h.l); })); } };
}
