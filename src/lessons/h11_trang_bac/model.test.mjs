/* Kiểm thử mô hình hoá học của bài CHEM11-43 · Phản ứng tráng bạc của aldehyde (thuốc thử Tollens).
   Đối chiếu toàn bộ các giá trị mục 7 trong bảng thiết kế thiet_ke_bai/CHEM11-43.md. */

import assert from 'node:assert/strict';
import {
  WINDOW, SPEED, DROP_ML, KHOI_LUONG_MOL, PT_CH3CHO, PT_HCHO,
  luongBanThu, luongBanAn, tHoanTat, trangThaiThu, trangThaiSatHach,
  chipOngThu, chipOngAn, seedPhien, xao, kiemNhan,
} from './model.js';

const gan = (a, b, eps = 1e-6) => Math.abs(a - b) < eps;

/* 1. Cân bằng hai phương trình tráng bạc và khối lượng mol */
assert.equal(
  PT_CH3CHO.text,
  'CH₃CHO + 2[Ag(NH₃)₂]OH → CH₃COONH₄ + 2Ag↓ + 3NH₃ + H₂O',
);
assert.equal(
  PT_HCHO.text,
  'HCHO + 4[Ag(NH₃)₂]OH → (NH₄)₂CO₃ + 4Ag↓ + 6NH₃ + 2H₂O',
);
assert.ok(gan(KHOI_LUONG_MOL.Ag, 107.868));
assert.ok(gan(KHOI_LUONG_MOL.HCHO, 30.026));
assert.ok(gan(KHOI_LUONG_MOL.CH3CHO, 44.053));
assert.ok(gan(KHOI_LUONG_MOL.CH3COCH3, 58.080));
assert.ok(gan(KHOI_LUONG_MOL['[Ag(NH3)2]OH'], 158.937));
assert.equal(WINDOW / SPEED, 5);
assert.equal(DROP_ML, 0.05);

/* 2. Lượng chất ban đầu trên hai bàn */
const bThu = luongBanThu();
assert.ok(gan(bThu.tolUmol, 100.0));
assert.ok(gan(bThu.mauUmol, 12.5));
assert.ok(gan(bThu.tongMl, 2.25));

const bAn = luongBanAn();
assert.ok(gan(bAn.mauUmol, 20.0));
assert.ok(gan(bAn.tolUmol, 50.0));
assert.ok(gan(bAn.tongMl, 1.50));

/* 3. Bàn thu ở 25 °C (t = 180 s): cả ba chất đều chưa hiện lớp bạc */
for (const chat of ['CH3COCH3', 'CH3CHO', 'HCHO']) {
  assert.equal(tHoanTat(chat, 25), null);
  const kq = trangThaiThu(chat, 25, 180);
  assert.equal(kq.tHoanTat, null);
  assert.ok(gan(kq.agUmol, 0));
  assert.ok(gan(kq.agMg, 0));
  assert.ok(gan(kq.tolConUmol, 100.0));
  assert.ok(gan(kq.mauConUmol, 12.5));
  assert.equal(kq.daPhuBac, false);
}

/* 4. Bàn thu với CH₃CHO ở 60 °C (tHoanTat = 120 s) và 70 °C (tHoanTat = 75 s) */
const chGiua = trangThaiThu('CH3CHO', 60, 60);
assert.ok(gan(chGiua.p, 0.5));
assert.ok(gan(chGiua.agUmol, 12.5));
assert.ok(gan(chGiua.agMg, 0.0125 * 107.868));
assert.ok(gan(chGiua.tolConUmol, 87.5));
assert.equal(chGiua.daPhuBac, false);

for (const [nhiet, tx] of [[60, 120], [70, 75]]) {
  assert.equal(tHoanTat('CH3CHO', nhiet), tx);
  const kq = trangThaiThu('CH3CHO', nhiet, tx);
  assert.equal(kq.daPhuBac, true);
  assert.ok(gan(kq.mauConUmol, 0));
  assert.ok(gan(kq.tolConUmol, 75.0));
  assert.ok(gan(kq.agUmol, 25.0));
  assert.ok(gan(kq.agMg, 0.025 * 107.868));
  assert.ok(gan(Number(kq.agMg.toFixed(2)), 2.70));
  assert.ok(gan(kq.pptMuc, 0.22));
}

/* Đối chứng CH₃COCH₃ ở 60 °C và 70 °C vẫn không có bạc */
for (const nhiet of [60, 70]) {
  const ket = trangThaiThu('CH3COCH3', nhiet, 180);
  assert.equal(ket.daPhuBac, false);
  assert.ok(gan(ket.agMg, 0));
  assert.equal(ket.hienTuongThu, 'không có bạc');
}

/* 5. Bàn thu với HCHO ở 60 °C (90 s) và 70 °C (60 s): tạo lượng bạc gấp đôi CH₃CHO */
for (const [nhiet, tx] of [[60, 90], [70, 60]]) {
  assert.equal(tHoanTat('HCHO', nhiet), tx);
  const kq = trangThaiThu('HCHO', nhiet, tx);
  assert.equal(kq.daPhuBac, true);
  assert.ok(gan(kq.mauConUmol, 0));
  assert.ok(gan(kq.tolConUmol, 50.0));
  assert.ok(gan(kq.agUmol, 50.0));
  assert.ok(gan(kq.agMg, 0.050 * 107.868));
  assert.ok(gan(Number(kq.agMg.toFixed(2)), 5.39));
  assert.ok(gan(kq.pptMuc, 0.36));
}

/* 6. Bàn an (Sát hạch) ở 65 °C (tHoanTat = 100 s) và 25 °C */
const an65 = trangThaiSatHach('CH3CHO', 65, 100);
assert.equal(an65.daPhuBac, true);
assert.ok(gan(an65.mauConUmol, 0));
assert.ok(gan(an65.tolConUmol, 10.0));
assert.ok(gan(an65.agUmol, 40.0));
assert.ok(gan(an65.agMg, 0.040 * 107.868));
assert.ok(gan(Number(an65.agMg.toFixed(2)), 4.31));
assert.ok(gan(an65.pptMuc, 0.30));

assert.ok(gan(trangThaiSatHach('CH3COCH3', 65, 180).agMg, 0));
assert.ok(gan(trangThaiSatHach('CH3CHO', 25, 180).agMg, 0));
assert.ok(gan(trangThaiSatHach('CH3COCH3', 25, 180).agMg, 0));

/* 7. Khuôn chip không lộ đáp án trước khi đạt */
assert.equal(chipOngThu('ref', 'CH3COCH3', 60, 'xong', trangThaiThu('CH3COCH3', 60, 180)), 'Đối chứng · CH₃COCH₃ · 60 °C · không có bạc');
assert.equal(chipOngThu('exp', 'CH3CHO', 60, 'xong', trangThaiThu('CH3CHO', 60, 180)), 'Thí nghiệm · CH₃CHO · 60 °C · phủ bạc sáng');
assert.equal(chipOngAn('X', 'CH3CHO', false, 65, 'xong', an65), 'Mẫu X · 65 °C · phủ bạc sáng');
assert.equal(chipOngAn('X', 'CH3CHO', true, 65, 'xong', an65), 'Mẫu X (CH₃CHO) · 65 °C · phủ bạc sáng');

/* 8. Xáo đề không xen kẽ chẵn lẻ đều và chấm nhãn chặn trùng */
assert.deepEqual(xao(1), xao(2));
assert.notDeepEqual(xao(1), xao(4));
assert.equal(kiemNhan(xao(4), 4).dat, true);
assert.equal(kiemNhan(xao(4), 4).dung, 2);
const dao = { X: xao(4).Y, Y: xao(4).X };
assert.equal(kiemNhan(dao, 4).dat, false);
assert.equal(kiemNhan({ X: 'CH3CHO', Y: 'CH3CHO' }, 4).trung, true);
assert.equal(kiemNhan({ X: 'CH3CHO', Y: 'CH3CHO' }, 4).dat, false);
assert.ok(seedPhien(1700000000000) >= 101);

console.log('model.test.mjs CHEM11-43: ĐẠT');
