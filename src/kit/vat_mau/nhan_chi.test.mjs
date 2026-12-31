// Phép thử phần thuần số của nhãn đường chỉ và khung theo vùng trống. node --test src/kit/vat_mau/nhan_chi.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { bangCong, phanDe, xepNhan, dauChi, O } from './nhan_chi.js';
import { vungTrong } from './vung_trong.js';
const W = 800, H = 640, nx = Math.ceil(W / O), ny = Math.ceil(H / O);
const luoi = (f) => { const co = new Uint8Array(nx * ny); for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) if (f((x + 0.5) * O, (y + 0.5) * O)) co[y * nx + x] = 1; return bangCong(co, nx, ny); };
const cheo = (a, b, c, d) => { const f = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return f(a, b, c) * f(a, b, d) < 0 && f(c, d, a) * f(c, d, b) < 0; };
const VAT = luoi((x, y) => (x - 400) ** 2 + (y - 350) ** 2 < 180 ** 2), DS = [[330, 280], [470, 280], [330, 430], [470, 430], [400, 350]].map((neo, i) => ({ id: 'n' + i, w: 90 + i * 25, h: 28, neo, phu: i === 4, cu: null }));

test('bảng cộng dồn đếm đúng phần đè', () => { const b = luoi((x) => x < 400); assert.equal(phanDe(b, 0, 0, 160, 80), 1); assert.equal(phanDe(b, 480, 0, 640, 80), 0); assert.equal(phanDe(b, 320, 0, 480, 80), 0.5); });
test('đủ chỗ: mọi nhãn đứng ngoài vật, không đè nhau, đường chỉ không cắt nhau', () => {
  const kq = xepNhan(W, H, DS, VAT, []); assert.equal(Object.keys(kq).length, 5); const L = DS.map((n) => ({ ...n, p: kq[n.id], d: dauChi(...kq[n.id], n.w, n.h, n.neo) }));
  L.forEach((a, i) => { assert.equal(phanDe(VAT, a.p[0], a.p[1], a.p[0] + a.w, a.p[1] + a.h), 0, a.id); L.slice(i + 1).forEach((b) => { assert.ok(a.p[0] >= b.p[0] + b.w || b.p[0] >= a.p[0] + a.w || a.p[1] >= b.p[1] + b.h || b.p[1] >= a.p[1] + a.h, `${a.id} đè ${b.id}`); assert.ok(!cheo(a.d, a.neo, b.d, b.neo), `${a.id} cắt ${b.id}`); }); });
});
test('né tấm nổi', () => { const che = [[0, 0, 210, 640]], kq = xepNhan(W, H, DS, VAT, che); for (const n of DS) if (kq[n.id]) assert.ok(kq[n.id][0] >= 210, n.id); });
test('chật: bỏ nhãn phụ trước, giữ nhãn cần', () => { /* chỉ còn một dải hẹp bên phải */ const day = luoi((x) => x < 660), kq = xepNhan(W, 150, [{ id: 'can', w: 120, h: 28, neo: [600, 90], phu: false }, { id: 'phu1', w: 120, h: 28, neo: [560, 100], phu: true }, { id: 'phu2', w: 120, h: 28, neo: [520, 80], phu: true }, { id: 'phu3', w: 120, h: 28, neo: [500, 120], phu: true }], day, []); assert.ok(kq.can); assert.ok(Object.keys(kq).length < 4); });
test('hình đổi chút ít thì nhãn giữ chỗ cũ, không nhảy', () => { const a = xepNhan(W, H, DS, VAT, []), b = xepNhan(W, H, DS.map((n) => ({ ...n, cu: a[n.id], neo: [n.neo[0] + 5, n.neo[1] + 3] })), VAT, [], { giu: 0.8 }); for (const n of DS) assert.ok(Math.hypot(a[n.id][0] - b[n.id][0], a[n.id][1] - b[n.id][1]) < 60, n.id); });
test('vùng trống: không đè tấm nào và là chỗ cho vật to nhất', () => { const che = [[0, 120, 250, 380], [260, 60, 560, 110]], { o } = vungTrong(W, H, che, { rong: 1, cao: 1 }); for (const r of che) assert.ok(o[0] >= r[2] || o[2] <= r[0] || o[1] >= r[3] || o[3] <= r[1]); assert.ok(Math.min(o[2] - o[0], o[3] - o[1]) > 500); });
test('vùng trống: không có tấm nào thì dùng cả sân khấu', () => { assert.deepEqual(vungTrong(W, H, [], { rong: 1, cao: 1 }).o, [10, 58, 790, 630]); });
