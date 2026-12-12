/* Kiểm thử tự động mô hình hoá học bài CHEM11-40 (Alcohol: thế Na, oxi hoá bằng CuO, tách nước). */

import assert from 'node:assert/strict';
import {
  M_C4H9OH,
  M_NA,
  M_H2,
  M_C4H9ONA,
  M_CU,
  M_CUO,
  M_C4H8O,
  M_C4H8,
  M_C4H8BR2,
  MAU,
  soMolAlcohol,
  phanUngNa,
  trangThaiNaTai,
  oxiHoaCuO,
  tachNuoc,
  trangThaiTachTai,
  seedDauPhien,
  seedMoi,
  xao,
  kiemNhan,
} from './model.js';

const ganBang = (a, b, eps = 1e-2) => {
  assert.ok(Math.abs(a - b) <= eps, `Kỳ vọng ${a} ≈ ${b} (±${eps})`);
};

/* 1. Khối lượng mol chuẩn */
ganBang(M_C4H9OH, 74.123, 1e-3);
ganBang(M_NA, 22.990, 1e-3);
ganBang(M_H2, 2.016, 1e-3);
ganBang(M_C4H9ONA, 96.105, 1e-3);
ganBang(M_CU, 63.546, 1e-3);
ganBang(M_CUO, 79.545, 1e-3);
ganBang(M_C4H8O, 72.107, 1e-3);
ganBang(M_C4H8, 56.108, 1e-3);
ganBang(M_C4H8BR2, 215.916, 1e-3);

/* 2. Số mol alcohol ở 2,0 mL, 3,0 mL và 4,0 mL */
ganBang(soMolAlcohol(2.0), 21.586, 1e-3);
ganBang(soMolAlcohol(3.0), 32.379, 1e-3);
ganBang(soMolAlcohol(4.0), 43.171, 1e-3);

/* 3. Bàn na: phản ứng với 0,023 g Na ở cả 3 bậc alcohol */
const na1 = phanUngNa(1);
assert.equal(na1.hetNa, true);
assert.equal(na1.chimTrongAlcohol, true);
ganBang(na1.nNa, 1.0004, 1e-3);
ganBang(na1.nAlcoholDu, 20.585, 1e-2);
ganBang(na1.nH2, 0.5002, 1e-3);
ganBang(na1.mgH2, 1.01, 1e-2);
ganBang(na1.mgAlkoxide, 96.15, 1e-2);
assert.equal(na1.tTan, 12.0);
assert.equal(phanUngNa(2).tTan, 24.0);
assert.equal(phanUngNa(3).tTan, 48.0);

assert.equal(trangThaiNaTai(6.0, 1).xong, false);
ganBang(trangThaiNaTai(6.0, 1).conRan, 0.5, 1e-3);
assert.equal(trangThaiNaTai(12.0, 1).xong, true);
assert.equal(trangThaiNaTai(12.0, 1).conRan, 0);

/* 4. Bàn cuo: oxi hoá bằng CuO ở bước 3 (2,0 mL, 2,5 s) và bước 5 Sát hạch (3,0 mL, 3,5 s) */
const cu1 = oxiHoaCuO(1, 2.0, 2.5);
assert.equal(cu1.phanUng, true);
assert.equal(cu1.hetCuO, true);
assert.equal(cu1.loaiSanPham, 'aldehyde');
assert.equal(cu1.mauDay, MAU.cuDoSang);
ganBang(cu1.nCuO, 0.050, 1e-4);
ganBang(cu1.mgCuO, 3.98, 1e-2);
ganBang(cu1.mgCu, 3.18, 1e-2);
ganBang(cu1.mgCarbonyl, 3.61, 1e-2);

const cu2 = oxiHoaCuO(2, 2.0, 2.5);
assert.equal(cu2.phanUng, true);
assert.equal(cu2.hetCuO, true);
assert.equal(cu2.loaiSanPham, 'ketone');
ganBang(cu2.mgCu, 3.18, 1e-2);

const cu3 = oxiHoaCuO(3, 2.0, 2.5);
assert.equal(cu3.phanUng, false);
assert.equal(cu3.mgCu, 0);
assert.equal(cu3.mauDay, MAU.cuoDen);

const cuSh = oxiHoaCuO('bac1', 3.0, 3.5);
assert.equal(cuSh.phanUng, true);
assert.equal(cuSh.hetCuO, true);
ganBang(cuSh.nCuO, 0.070, 1e-4);
ganBang(cuSh.mgCuO, 5.57, 1e-2);
ganBang(cuSh.mgCu, 4.45, 1e-2);
ganBang(cuSh.mgCarbonyl, 5.05, 1e-2);

/* 5. Bàn tach: đun tách nước ở 170 °C và quy tắc Zaitsev */
const t1 = tachNuoc(1);
assert.equal(t1.hetBr2, true);
assert.equal(t1.sanPhamChinh, 'but-1-ene');
assert.equal(t1.sanPhamPhu, null);

const t2 = tachNuoc(2);
assert.equal(t2.hetBr2, true);
ganBang(t2.nBr2, 0.100, 1e-4);
ganBang(t2.mgDibromo, 21.59, 1e-2);
assert.equal(t2.sanPhamChinh, 'but-2-ene');
assert.equal(t2.sanPhamPhu, 'but-1-ene');

const t3 = tachNuoc(3);
assert.equal(t3.hetBr2, true);
assert.equal(t3.sanPhamChinh, 'methylpropene');
assert.ok(t1.fizz < t2.fizz && t2.fizz < t3.fizz);

ganBang(trangThaiTachTai(0, 2).nhietDo, 30.0, 1e-3);
ganBang(trangThaiTachTai(4.0, 2).nhietDo, 170.0, 1e-3);
assert.equal(trangThaiTachTai(4.0, 2).xong, true);

/* 6. Xáo đề Sát hạch và chấm gán nhãn trên seed 1..50 */
assert.ok(seedDauPhien(123456) >= 1);
let demBac1Truoc = 0;
let coLienTiepGiong = false;
for (let s = 1; s <= 50; s++) {
  const de = xao(s);
  if (de.X === 'bac1') demBac1Truoc++;
  if (s < 50 && xao(s + 1).X === de.X) coLienTiepGiong = true;

  assert.equal(kiemNhan(de, s).dat, true);
  assert.equal(kiemNhan({ X: de.Y, Y: de.X }, s).dat, false);
  const trung = kiemNhan({ X: 'bac1', Y: 'bac1' }, s);
  assert.equal(trung.dat, false);
  assert.equal(trung.trung, true);

  const sMoi = seedMoi(s);
  assert.notEqual(sMoi, s);
}
assert.ok(demBac1Truoc >= 20 && demBac1Truoc <= 30, `Phân bố hoán vị nằm ngoài 40–60 %: ${demBac1Truoc}/50`);
assert.equal(coLienTiepGiong, true, 'xao(seed) không được xen kẽ chẵn lẻ đều');

console.log('model.test.mjs (CHEM11-40): TẤT CẢ KIỂM THỬ ĐẠT.');
