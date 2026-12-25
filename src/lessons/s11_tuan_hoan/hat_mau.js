// MÁY HẠT MÁU: hạt đi dọc các tuyến của duong_mau.js, NHỊP theo chu_ki.js. Thuần toán, 2D và 3D dùng chung.
// Mỗi tuyến chia ba chặng bằng hai van: tĩnh mạch + tâm nhĩ | tâm thất | động mạch. Hạt chỉ qua van nhĩ thất khi van này mở, chỉ qua van động mạch khi tâm thất co;
// trong lúc chờ, mỗi hạt dừng ở một chỗ riêng trong ngăn nên ngăn đầy lên rồi vơi đi như thật.
import { CHU_KI, hinhThe, pha } from './chu_ki.js';
function trai(diem) { /* đường cong mượt qua các điểm (Catmull-Rom), chia đều theo độ dài */
  const P = [], N = 14, at = (i) => diem[Math.max(0, Math.min(diem.length - 1, i))], moc = [];
  for (let i = 0; i < diem.length - 1; i++) { moc.push(P.length); for (let j = 0; j < N; j++) {
    const t = j / N, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    P.push({ p: [0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)), a: b[3], b: c[3], f: t });
  } }
  const z = at(diem.length - 1); moc.push(P.length); P.push({ p: z.slice(0, 3), a: z[3], b: z[3], f: 0 });
  let s = 0; P.forEach((q, i) => { if (i) s += Math.hypot(...q.p.map((x, k) => x - P[i - 1].p[k])); q.s = s; });
  return { P, dai: s, tai: (i) => P[moc[Math.floor(i)]].s + (i % 1 ? (P[moc[Math.floor(i) + 1]].s - P[moc[Math.floor(i)]].s) * (i % 1) : 0) }; /* tai(chỉ số điểm, có thể lẻ) → độ dài */
}
function tai({ P }, s) { let a = 0, b = P.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (P[m].s <= s) a = m; else b = m; } const A = P[a], B = P[b], t = (s - A.s) / Math.max(1e-6, B.s - A.s); return [A.p.map((x, k) => x + (B.p[k] - x) * t), A.a, A.b, A.f + ((B.f || 1) - A.f) * t]; }
export function taoHat(tuyen, toiDa, tong) {
  const nang = tuyen.reduce((s, x) => s + x.nang, 0); let seed = 7; const ng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const lech = () => { const g = ng() * 6.283, r = Math.sqrt(ng()) * 0.026; return [Math.cos(g) * r, Math.sin(g) * r, (ng() - 0.5) * 0.04]; };
  const hatMoi = (d, s) => ({ s, l: lech(), a: ng(), b: ng(), v: 0.8 + ng() * 0.5 }); /* a, b: chỗ chờ riêng trong nhĩ và trong thất */
  let raCu = false; const T = [], them = (x, n) => { const d = trai(x.diem), [n0, v1, t0, t1, v2] = x.van.map(d.tai); T.push({ id: x.id, d, n0, v1, t0, t1, v2, hat: Array.from({ length: n }, (_, i) => hatMoi(d, ((i + 0.5) / n) * d.dai)) }); };
  tuyen.forEach((x) => them(x, Math.round((tong * x.nang) / nang)));
  return {
    themLo(x, pt) { const k = T.findIndex((q) => q.id === x.id); if (k >= 0 && pt === 0) { T.splice(k, 1); return; } if (pt > 0) { const n = Math.min(toiDa - tong, Math.round(pt * 1.2)); if (k >= 0) { if (T[k].hat.length !== n) { const cu = T[k].hat; T[k].hat = Array.from({ length: n }, (_, i) => cu[i] || hatMoi(T[k].d, ng() * T[k].d.dai)); } } else them(x, n); } },
    /* tn: thời điểm trong nhịp (0–0,8 s); dn: số giây của NHỊP vừa trôi qua (chạy chậm thì nhỏ hơn giây thật) */
    buoc(dn, tn) {
      const h = hinhThe(tn), xuong = h.dong < 0.5, co = pha(tn).id === 'nhi', ra = h.mo > 0.4, moiNhip = ra && !raCu; raCu = ra;
      T.forEach((t) => t.hat.forEach((o) => {
        if (moiNhip) o.di = ng() < 0.62; /* mỗi nhịp thất chỉ đẩy ra chừng 6 phần 10, phần còn lại ở lại */
        const cho1 = t.n0 + (t.v1 - t.n0) * (0.1 + 0.85 * o.a), cho2 = t.t0 + (t.t1 - t.t0) * o.b;
        if (o.s <= t.v1) { const dich = xuong ? t.v1 + 1e-3 : cho1, v = o.s < t.n0 ? 0.6 : xuong ? (co ? 3.2 : 1.1) : 0.6; if (o.s < dich) o.s = Math.min(dich, o.s + dn * o.v * v); }
        else if (o.s <= t.v2) { const di = ra && o.di, dich = di ? t.v2 + 1e-3 : cho2; if (o.s < dich) o.s = Math.min(dich, o.s + dn * o.v * (di ? 3.4 : 2.2)); }
        else { o.s += dn * o.v * (0.3 + 1.3 * h.that) * Math.min(1, (t.d.dai - t.v2) / 0.75); /* mạch vẽ ngắn thì chảy chậm lại để không có lúc rỗng */ if (o.s > t.d.dai) o.s -= t.d.dai; }
      }));
    },
    /* tua ngầm từ thời điểm tu tới thời điểm den của nhịp (qua ít nhất một nhịp cho máu về đúng chỗ) */
    tua(tu, den) { let t = tu, n = Math.round((((den - tu) % CHU_KI) + CHU_KI) / 0.01); while (n-- > 0) { t = (t + 0.01) % CHU_KI; this.buoc(0.01, t); } },
    dem() { const r = [0, 0, 0]; T.forEach((t) => t.hat.forEach((o) => { r[o.s <= t.v1 ? 0 : o.s <= t.v2 ? 1 : 2]++; })); return r; },
    moi(f) { T.forEach((t) => t.hat.forEach((h) => { const [p, a, b, k] = tai(t.d, Math.min(h.s, t.d.dai)); f(p, a, b, k, h.l); })); },
  };
}
