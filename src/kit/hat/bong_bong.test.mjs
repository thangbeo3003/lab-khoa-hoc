// Phép thử bố cục khoảnh khắc "vật thật + bong bóng phóng to" (LOGIC_FINAL_MO_HINH_HAT mục 4.9) và máy H16 (mục 6). 12/12/2026.
import test from 'node:test';
import assert from 'node:assert/strict';
import { boCucKhoanh, vungKhoanh, oVat, chieuVat, manBong, non, choThuoc, doH16, BONG_THAP, THAP_H, NEN_BONG } from './bong_bong.js';
import { trucMay } from './du_lieu.js';

const hopTrong = (a, b) => a.l >= b.l - 0.5 && a.r <= b.r + 0.5 && a.t >= b.t - 0.5 && a.b <= b.b + 0.5;
const bongTrong = (c, v) => c.cx - c.R >= v.l - 0.5 && c.cx + c.R <= v.r + 0.5 && c.cy - c.R >= v.t - 0.5 && c.cy + c.R <= v.b + 0.5;

test('Bố cục: vật và bong bóng nằm trọn vùng ③, không chồng nhau; ở 850 × 800 (sân khấu 766 × 358) bong bóng ≥ 200 px', () => {
  for (const [W, H, n, tiLe] of [[808, 656, 1, 0.82], [808, 656, 2, 1.45], [766, 358, 1, 1], [766, 358, 2, 1.45], [766, 358, 1, 0.82], [620, 560, 2, 1.45], [980, 700, 1, 1.3]]) {
    const thap = H < THAP_H, v = vungKhoanh({ W, H, tren: thap ? 52 : 56, dai: thap ? null : { b: 106 }, cot: { r: (thap ? 96 : W * 0.17) + 12 }, ket: { t: H - 12 - (thap ? 40 : 60) } });
    const bc = boCucKhoanh(v, { tiLe, n }); assert.ok(bc, `${W}×${H} n${n}`);
    assert.equal(bc.bong.length, n); assert.ok(hopTrong(bc.vat, v), 'vật trong vùng'); for (const b of bc.bong) assert.ok(bongTrong(b, v), 'bong bóng trong vùng');
    assert.ok(Math.abs(bc.vat.w / bc.vat.h - tiLe) < 0.01, 'khung vật đúng tỉ lệ ảnh');
    const r = doH16(bc, [], H); assert.deepEqual(r.loi, [], `${W}×${H} n${n}: ${r.loi}`);
    if (thap) assert.ok(r.D >= BONG_THAP, `khung thấp ${W}×${H}: ${r.D}`);
  }
});

test('Chiếu vật thật: tâm máy ra giữa khung; điểm cao hơn lên trên; cùng công thức Blender (sensor dọc, FOV dọc)', () => {
  const cam = { yaw: 18, pitch: 20, dist: 30, tam: [0, 5, 0], fov: 30 }, o = { l: 100, t: 50, w: 400, h: 300 };
  const [x, y] = chieuVat(cam.tam, cam, o); assert.ok(Math.abs(x - 300) < 1e-6 && Math.abs(y - 200) < 1e-6);
  assert.ok(chieuVat([0, 8, 0], cam, o)[1] < y);
  /* điểm nằm trên mép trên của trường nhìn (FOV dọc 30°, cùng độ sâu) ra đúng mép trên khung */
  const t = trucMay(cam), d = Math.tan((15 * Math.PI) / 180) * cam.dist, p = [0, 1, 2].map((i) => cam.tam[i] + t.len[i] * d);
  assert.ok(Math.abs(chieuVat(p, cam, o)[1] - o.t) < 1e-6);
});

test('Hạt trong bong bóng: cụm bán kính r vừa NEN_BONG × R; hình nón nối điểm neo với hai tiếp điểm', () => {
  const bo = { cx: 500, cy: 300, R: 150 }, cl = { c: [3, 0, 0], r: 6 }, truc = trucMay({ yaw: 35, pitch: 25 });
  const q0 = manBong(cl.c, cl, bo, truc); assert.ok(Math.abs(q0[0] - 500) < 1e-9 && Math.abs(q0[1] - 300) < 1e-9);
  const q = manBong(cl.c.map((v, i) => v + truc.phai[i] * 6), cl, bo, truc); assert.ok(Math.abs(q[0] - 500 - 150 * NEN_BONG) < 1e-6 && Math.abs(q[1] - 300) < 1e-6);
  const n = non([200, 300], bo); assert.ok(n); for (const p of n.slice(1)) { assert.ok(Math.abs(Math.hypot(p[0] - 500, p[1] - 300) - 150) < 1e-6); const v = [p[0] - 500, p[1] - 300], w = [200 - p[0], 300 - p[1]]; assert.ok(Math.abs(v[0] * w[0] + v[1] * w[1]) < 1e-6, 'tiếp tuyến'); }
  assert.equal(non([520, 300], bo), null);
});

test('H16: bắt hạt ngoài bong bóng, bong bóng chồng vật, bong bóng nhỏ ở khung thấp; thước đặt không chạm bong bóng', () => {
  const bc = { vat: { l: 0, t: 0, r: 200, b: 200, w: 200, h: 200 }, bong: [{ cx: 400, cy: 150, R: 120 }] };
  assert.deepEqual(doH16(bc, [{ id: 'a', x: 400, y: 150, r: 10 }], 600).loi, []);
  assert.equal(doH16(bc, [{ id: 'a', x: 400, y: 150, r: 10 }, { id: 'b', x: 515, y: 150, r: 10 }], 600).ngoai, 1);
  assert.ok(doH16({ ...bc, bong: [{ cx: 250, cy: 100, R: 120 }] }, [], 600).loi.some((x) => /chồng vật/.test(x)));
  assert.ok(doH16({ ...bc, bong: [{ cx: 400, cy: 150, R: 90 }] }, [], 380).loi.some((x) => /khung thấp/.test(x)));
  assert.deepEqual(doH16({ ...bc, bong: [{ cx: 400, cy: 150, R: 90 }] }, [], 600).loi, []);
  const t = choThuoc(bc, 110, 40, 800, 600); assert.ok(!t.chen); assert.ok(Math.hypot(Math.max(t.l - 400, 0, 400 - t.r), Math.max(t.t - 150, 0, 150 - t.b)) >= 120);
  assert.ok(oVat({ l: 0, t: 0, r: 300, b: 100 }, 1).w === 100);
});
