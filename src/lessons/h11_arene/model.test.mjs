/* Kiểm thử mô hình bài CHEM11-35 · Oxi hoá C₆H₅CH₃ và C₆H₆ bằng dung dịch KMnO₄. */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LUONG, WINDOW, PPT_MAX, PHUONG_TRINH, KHOI_LUONG_MOL,
  molMauBanDau, luongKMnO4BanDau, tMatMau, trangThaiOng, chipOng, seedPhien, xao, kiemNhan,
} from './model.js';

const ganBang = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) <= eps, `Kỳ vọng ${a} ≈ ${b}`);

test('Lượng KMnO₄ ban đầu và đối chiếu mol dư hai arene (S24)', () => {
  const k = luongKMnO4BanDau(10);
  ganBang(k.mL, 0.5);
  ganBang(k.n0Mmol, 0.005);
  ganBang(k.n0Umol, 5.0);
  ganBang(LUONG.phanLopTren, 2 / 3);

  const tol = molMauBanDau('C6H5CH3', 1.0);
  const bz = molMauBanDau('C6H6', 1.0);
  ganBang(tol.mg, 870);
  ganBang(tol.mmol, 870 / KHOI_LUONG_MOL.C6H5CH3);
  assert.ok(tol.mmol > 9.4 && tol.mmol < 9.5);
  assert.ok(bz.mmol > 11.2 && bz.mmol < 11.3);
  assert.ok(tol.mmol > 1000 * (k.n0Mmol / 2));
});

test('Cân bằng phương trình hoá học bằng chem/formula.js', () => {
  assert.equal(
    PHUONG_TRINH.text,
    'C₆H₅CH₃ + 2KMnO₄ → C₆H₅COOK + 2MnO₂↓ + KOH + H₂O',
  );
});

test('Ở 25 °C suốt 240 s: cả C₆H₆ và C₆H₅CH₃ đều không phản ứng', () => {
  for (const chat of ['C6H6', 'C6H5CH3']) {
    assert.equal(tMatMau(chat, 25), null);
    const s = trangThaiOng(chat, 25, WINDOW);
    assert.equal(s.daMatMau, false);
    ganBang(s.kmno4ConUmol, 5.0);
    ganBang(s.mno2Mg, 0);
    ganBang(s.pptMuc, 0);
    assert.equal(s.hienTuong, 'giữ màu tím');
  }
});

test('Ở 70 °C: C₆H₆ giữ màu tím, C₆H₅CH₃ mất màu ở 90 s (nửa chừng ở 45 s)', () => {
  const bz = trangThaiOng('C6H6', 70, WINDOW);
  assert.equal(bz.tMatMau, null);
  assert.equal(bz.daMatMau, false);
  ganBang(bz.kmno4ConUmol, 5.0);

  assert.equal(tMatMau('C6H5CH3', 70), 90);

  const nua = trangThaiOng('C6H5CH3', 70, 45);
  ganBang(nua.p, 0.5);
  assert.equal(nua.daMatMau, false);
  ganBang(nua.kmno4ConUmol, 2.5);
  ganBang(nua.mno2Mg, 0.21734, 1e-4);
  ganBang(nua.pptMuc, 0.09);

  for (const t of [90, WINDOW]) {
    const xong = trangThaiOng('C6H5CH3', 70, t);
    assert.equal(xong.daMatMau, true);
    ganBang(xong.kmno4ConUmol, 0);
    ganBang(xong.toluenePhanUngUmol, 2.5);
    ganBang(xong.mno2Umol, 5.0);
    ganBang(xong.mno2Mg, 0.43468, 1e-4);
    ganBang(xong.benzoateMg, 0.40053, 1e-4);
    ganBang(xong.pptMuc, PPT_MAX);
    assert.equal(xong.hienTuong, 'mất màu tím, MnO₂↓');
  }
});

test('Ở 60 °C: C₆H₅CH₃ mất màu ở 180 s, trước mép cửa sổ 240 s đúng 60 s', () => {
  assert.equal(tMatMau('C6H5CH3', 60), 180);
  assert.ok(tMatMau('C6H5CH3', 60) < WINDOW);

  const s90 = trangThaiOng('C6H5CH3', 60, 90);
  assert.equal(s90.daMatMau, false);
  ganBang(s90.kmno4ConUmol, 2.5);

  const s180 = trangThaiOng('C6H5CH3', 60, 180);
  assert.equal(s180.daMatMau, true);
  ganBang(s180.kmno4ConUmol, 0);
});

test('Khuôn chip thống nhất và hàm xáo, chấm Sát hạch chặn trùng nhãn (S26)', () => {
  assert.equal(chipOng('C₆H₆', 25, 'ban_dau'), 'C₆H₆ · 1,0 mL');
  assert.equal(chipOng('C₆H₆', 70, 'chuan_bi'), 'C₆H₆ · 70 °C · hai lớp, dưới tím');
  assert.equal(
    chipOng('C₆H₅CH₃', 70, 'xong', trangThaiOng('C6H5CH3', 70, 90)),
    'C₆H₅CH₃ · 70 °C · mất màu tím, MnO₂↓',
  );

  assert.ok(seedPhien(1700000000000) >= 101);
  assert.deepEqual(xao(1), xao(2));
  assert.notDeepEqual(xao(1), xao(4));

  const d4 = xao(4);
  const dung = kiemNhan(d4, 4);
  assert.equal(dung.dat, true);
  assert.equal(dung.dung, 2);
  assert.equal(dung.trung, false);

  const nguoc = kiemNhan({ X: d4.Y, Y: d4.X }, 4);
  assert.equal(nguoc.dat, false);
  assert.equal(nguoc.dung, 0);
  assert.equal(nguoc.trung, false);

  const trung = kiemNhan({ X: 'C6H6', Y: 'C6H6' }, 4);
  assert.equal(trung.trung, true);
  assert.equal(trung.dat, false);
});
