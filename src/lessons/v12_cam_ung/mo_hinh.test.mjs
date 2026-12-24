import test from 'node:test';
import assert from 'node:assert/strict';
import { chayToMay, capCucCan, tanSo, khoaLuot, MUC_CUA_VAN, MUC_HO, MUC_CAP_CUC, MUC_TO_MAY, THOI_GIAN_MO_PHONG_S } from './mo_hinh.js';

const C = (o) => chayToMay({ cuaVan: 50, mucHo: 117, capCuc: 24, hoaLuoi: false, soTo: 1, ...o });
const gan = (a, b, d = 0.5) => assert.ok(Math.abs(a - b) <= d, `${a} ≉ ${b}`);

test('đáp số nhiệm vụ STEMLabs: 125 vòng/phút, 50 Hz → 24 cặp cực, 48 cực, ω ≈ 13,1 rad/s; 1 cặp cực chỉ 2,08 Hz', () => {
  assert.equal(capCucCan(125), 24); assert.equal(capCucCan(3000), 1);
  const r = C({});
  assert.equal(r.soCuc, 48); gan(r.n, 125, 1e-9); gan(r.f, 50, 1e-9); assert.equal(r.omega.toFixed(1), '13.1'); gan(r.E, 15.75, 1e-9);
  assert.equal(tanSo(1, 125).toFixed(2), '2.08'); assert.equal(C({ capCuc: 1 }).f.toFixed(2), '2.08'); assert.equal(C({ capCuc: 2 }).f.toFixed(2), '4.17');
});
test('cửa van quyết định tốc độ khi chưa hoà lưới: 30 % → 75 vòng/phút, 30 Hz; 0 % đứng yên; chưa hoà lưới thì chưa phát điện', () => {
  const r = C({ cuaVan: 30 }); gan(r.n, 75, 1e-9); gan(r.f, 30, 1e-9); assert.equal(r.pDien, 0); assert.equal(r.noiLuoi, false);
  assert.equal(C({ cuaVan: 0 }).n, 0);
  assert.equal(C({}).pDien, 0); assert.ok(C({}).dung50);
});
test('hoà lưới: lệnh đã gài, f vào 50 ± 0,2 Hz thì đóng máy cắt, tốc độ bị khoá ở 125 vòng/phút dù mở hết cửa van', () => {
  const r = C({ cuaVan: 100, hoaLuoi: true });
  assert.ok(r.noiLuoi); gan(r.n, 125, 1e-9); gan(r.f, 50, 1e-9); assert.equal(r.vuotToc, false);
  assert.ok(r.tVao > 0 && r.tVao < THOI_GIAN_MO_PHONG_S); gan(r.nTheoT(r.tVao - 1e-6), 124.5, 0.01); assert.equal(r.nTheoT(r.tVao + 1), 125);
  const nua = C({ hoaLuoi: true }); assert.ok(nua.noiLuoi, 'cửa van 50 % (không tải) phải hoà lưới được trong một lượt'); gan(nua.pDien, 118, 0.5);
  const cho = C({ cuaVan: 30, hoaLuoi: true }); assert.equal(cho.noiLuoi, false); assert.ok(cho.choHoa); assert.equal(cho.pTong, 0);
  const p1 = C({ cuaVan: 100, hoaLuoi: true, capCuc: 1 }); assert.equal(p1.noiLuoi, false); assert.ok(p1.vuotToc);
  const p12 = C({ cuaVan: 100, hoaLuoi: true, capCuc: 12 }); assert.equal(p12.noiLuoi, false); assert.ok(p12.vuotToc); /* 12 cặp cực cần 250 vòng/phút: vượt tốc trước */
  const kho = C({ cuaVan: 50, hoaLuoi: true, mucHo: 90 }); assert.equal(kho.noiLuoi, false); gan(kho.n, 86.6, 0.1);
});
test('không hoà lưới mà mở hết cửa van: rôto lên 250 vòng/phút, vượt tốc (quá 175)', () => {
  const r = C({ cuaVan: 100 }); gan(r.n, 250, 1e-9); assert.ok(r.vuotToc); gan(r.f, 100, 1e-9);
});
test('công suất (số tính của STEMLabs): một tổ ≈ 236 MW, 8 tổ ≈ 1 888 MW; nửa cửa van thì nửa công suất cơ', () => {
  const mot = C({ cuaVan: 100, hoaLuoi: true }), tam = C({ cuaVan: 100, hoaLuoi: true, soTo: 8 }), nua = C({ hoaLuoi: true });
  gan(mot.pDien, 236, 0.5); gan(tam.pTong, 1888, 1); gan(mot.pCo, 241, 0.5); gan(nua.pCo, 120, 0.5); gan(mot.Q, 300, 1e-9); gan(nua.Q, 150, 1e-9); assert.equal(mot.H, 88);
});
test('mùa khô: hồ 90 m → H = 61 m, 8 tổ còn ≈ 1 309 MW; rôto vẫn 125 vòng/phút vì đã nối lưới', () => {
  const r = C({ cuaVan: 100, hoaLuoi: true, soTo: 8, mucHo: 90 });
  assert.equal(r.H, 61); gan(r.pTong, 1309, 1); gan(r.n, 125, 1e-9); assert.ok(r.noiLuoi);
});
test('mỗi mức đặt một khoá lượt riêng', () => {
  const tat = MUC_CUA_VAN.flatMap((cuaVan) => MUC_HO.flatMap((mucHo) => MUC_CAP_CUC.flatMap((capCuc) => [false, true].flatMap((hoaLuoi) => MUC_TO_MAY.map((soTo) => ({ cuaVan, mucHo, capCuc, hoaLuoi, soTo }))))));
  assert.equal(new Set(tat.map(khoaLuot)).size, tat.length);
});
