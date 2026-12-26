// node src/kit/vat_mau/kiem_khai.test.mjs · bản khai của bài mốc phải đạt; bản khai hỏng phải bị bắt; đường chảy chia đều theo độ dài.
import assert from 'node:assert/strict';
import { kiemKhai } from './kiem_khai.js';
import { trai, tai, taoHatDeu } from './duong.js';
import { K } from '../../lessons/s11_tuan_hoan/khai_san.js';
let n = 0; const thu = (ten, f) => { f(); n++; console.log('✓ ' + ten); };
thu('bản khai bài tim 11-23 đạt', () => assert.deepEqual(kiemKhai(K), []));
thu('thiếu trường bắt buộc thì báo', () => assert.ok(kiemKhai({ ...K, MO_SO: null }).some((s) => s.includes('MO_SO'))));
thu('mức tô dưới 0,8 bị bắt (V3)', () => assert.ok(kiemKhai({ ...K, MO_SO: { ...K.MO_SO, ngan: { nham: 0.3, to: 0.5, L: 0.11 } } }).some((s) => s.includes('V3'))));
thu('mảnh thiếu tên, điểm neo ngoài ảnh bị bắt', () => { const M = structuredClone(K.MANH); delete M.tim_ca.tam_that.ten; M.tim_ca.tam_nhi.at = [1.4, 0.5]; const L = kiemKhai({ ...K, MANH: M }); assert.ok(L.some((s) => s.includes('thiếu tên'))); assert.ok(L.some((s) => s.includes('điểm neo'))); });
thu('mặt nạ trỏ tới mảnh lạ bị bắt', () => { const N = structuredClone(K.MAT_NA); N.tim_ech.manh['250'] = 'khong_co'; assert.ok(kiemKhai({ ...K, MAT_NA: N }).some((s) => s.includes('khong_co'))); });
thu('van không tăng dần bị bắt', () => { const T = { ...K.TUYEN, tim_ca: [{ ...K.TUYEN.tim_ca[0], van: [5, 2, 6, 7, 9] }] }; assert.ok(kiemKhai({ ...K, TUYEN: T }).some((s) => s.includes('van'))); });
thu('đường cong đi qua đầu và cuối, độ dài tăng dần', () => { const d = trai([[0, 0, 0, 'A'], [1, 0, 0, 'A'], [1, 1, 0, 'B']]); assert.ok(Math.abs(d.dai - 2) < 0.08); assert.deepEqual(tai(d, 0)[0], [0, 0, 0]); const z = tai(d, d.dai)[0]; assert.ok(Math.abs(z[0] - 1) < 1e-9 && Math.abs(z[1] - 1) < 1e-9); assert.ok(d.P.every((q, i) => !i || q.s >= d.P[i - 1].s)); });
thu('máy hạt chảy đều: đủ số hạt, hạt quay vòng trong đường', () => { const m = taoHatDeu([{ id: 'a', diem: [[0, 0, 0, 'A'], [1, 0, 0, 'A']] }], 50, 20); let c = 0; m.buoc(3); m.moi((p) => { c++; assert.ok(p[0] >= -1e-9 && p[0] <= 1 + 1e-9); }); assert.equal(c, 20); });
console.log(n + ' phép thử đạt');
