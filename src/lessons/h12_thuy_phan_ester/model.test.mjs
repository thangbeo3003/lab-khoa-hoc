/* KIỂM THỬ MÔ HÌNH · bài CHEM12-07: Thuỷ phân ester trong môi trường acid và base.
   Đối chiếu toàn bộ các con số và tính chất ở mục 7 của bảng thiết kế thiet_ke_bai/CHEM12-07.md. */

import test from 'node:test';
import assert from 'node:assert/strict';
import { equation } from '../../chem/formula.js';
import {
  V_DD, V_ESTER_TIEN_HANH, V_ESTER_SAT_HACH,
  C_NAOH, M_ESTER, M_ACID, M_ETOH, M_ACNA, M_H2O, C_ESTER,
  NHIET_DOI_CHUNG, NHIET_BUOC_2, NHIET_SAT_HACH, TG_BUOC_3, TG_SAT_HACH,
  heSoNhiet, thoiGianMatHetBase, trangThaiEster, xao, seedMoi, kiemNhan,
} from './model.js';

const ganBang = (a, b, eps = 1e-6) => Math.abs(a - b) < eps;

test('Khối lượng mol, phương trình cân bằng và số mol CH₃COOC₂H₅ ban đầu', () => {
  assert.ok(ganBang(M_ESTER, 88.106));
  assert.ok(ganBang(M_ACID, 60.052));
  assert.ok(ganBang(M_ETOH, 46.069));
  assert.ok(ganBang(M_ACNA, 82.034));
  assert.ok(ganBang(M_H2O, 18.015));

  const eqAcid = equation(['C4H8O2', 'H2O'], ['C2H4O2', 'C2H6O']);
  const eqBase = equation(['C4H8O2', 'NaOH'], ['C2H3O2Na', 'C2H6O']);
  assert.ok(eqAcid && eqBase);
  assert.deepEqual(eqAcid.lhs.map((x) => x.coef), [1, 1]);
  assert.deepEqual(eqAcid.rhs.map((x) => x.coef), [1, 1]);
  assert.deepEqual(eqBase.lhs.map((x) => x.coef), [1, 1]);
  assert.deepEqual(eqBase.rhs.map((x) => x.coef), [1, 1]);

  assert.ok(ganBang(V_ESTER_TIEN_HANH * C_ESTER, 20.475337, 1e-5));
  assert.ok(ganBang(V_ESTER_SAT_HACH * C_ESTER, 15.356502, 1e-5));
});

test('Bàn mt (60 °C, 2,0 mL ester): thứ tự tốc độ và mức độ thuỷ phân ở 5, 10, 15 phút', () => {
  const s0 = trangThaiEster('NaOH', NHIET_BUOC_2, 0);
  assert.ok(ganBang(s0.vCon, 2.0));
  assert.ok(ganBang(s0.kLop, 2.0 / 6.0));
  assert.equal(s0.matHetLop, false);

  /* Tại 5 phút: NaOH (0,75 mL) < H₂SO₄ (1,2280 mL) < H₂O (1,98 mL) */
  const w5 = trangThaiEster('H2O', NHIET_BUOC_2, 5);
  const a5 = trangThaiEster('H2SO4', NHIET_BUOC_2, 5);
  const b5 = trangThaiEster('NaOH', NHIET_BUOC_2, 5);
  assert.ok(ganBang(w5.vCon, 1.98));
  assert.ok(ganBang(a5.vCon, 1.228, 1e-3));
  assert.ok(ganBang(b5.vCon, 0.75));
  assert.ok(b5.vCon < a5.vCon && a5.vCon < w5.vCon);

  /* Ống NaOH mất hết lớp ester tại đúng 8,0 phút */
  assert.ok(ganBang(thoiGianMatHetBase(NHIET_BUOC_2), 8.0));

  /* Tại 10 phút: NaOH đã mất hết lớp (0,00 mL), H₂SO₄ còn 0,9216 mL, H₂O còn 1,96 mL */
  const w10 = trangThaiEster('H2O', NHIET_BUOC_2, 10);
  const a10 = trangThaiEster('H2SO4', NHIET_BUOC_2, 10);
  const b10 = trangThaiEster('NaOH', NHIET_BUOC_2, 10);
  assert.ok(ganBang(w10.vCon, 1.96));
  assert.ok(ganBang(a10.vCon, 0.9216, 1e-3));
  assert.equal(b10.vCon, 0);
  assert.equal(b10.kLop, 0);
  assert.equal(b10.matHetLop, true);

  /* Tại 15 phút: NaOH còn 0,00 mL (muối 1679,67 mg, NaOH dư 3,5247 mmol); H₂SO₄ còn đúng 0,80 mL; H₂O còn 1,94 mL */
  const w15 = trangThaiEster('H2O', NHIET_BUOC_2, 15);
  const a15 = trangThaiEster('H2SO4', NHIET_BUOC_2, 15);
  const b15 = trangThaiEster('NaOH', NHIET_BUOC_2, 15);
  assert.ok(ganBang(w15.vCon, 1.94));
  assert.ok(ganBang(a15.vCon, 0.8));
  assert.ok(ganBang(a15.vPhanUng, 1.2));
  assert.ok(ganBang(a15.nPhanUng, 12.285202, 1e-4));
  assert.equal(a15.matHetLop, false);
  assert.equal(b15.vCon, 0);
  assert.equal(b15.matHetLop, true);
  assert.ok(ganBang(b15.naohCon, 4.0 * C_NAOH - 2.0 * C_ESTER, 1e-5));
  assert.ok(ganBang(b15.naohCon, 3.524663, 1e-4));
  assert.ok(ganBang(b15.muoiMg, 1679.67, 1e-2));
});

test('Bàn nhiet (H₂SO₄, 15 phút, 2,0 mL ester): ảnh hưởng nhiệt độ ở 25, 40, 50, 60 °C', () => {
  assert.ok(ganBang(heSoNhiet(40), 0.25));
  assert.ok(ganBang(heSoNhiet(50), 0.5));
  assert.ok(ganBang(heSoNhiet(60), 1.0));

  const r25 = trangThaiEster('H2SO4', NHIET_DOI_CHUNG, TG_BUOC_3);
  const r40 = trangThaiEster('H2SO4', 40, TG_BUOC_3);
  const r50 = trangThaiEster('H2SO4', 50, TG_BUOC_3);
  const r60 = trangThaiEster('H2SO4', 60, TG_BUOC_3);

  assert.ok(ganBang(r25.vCon, 1.7218, 1e-3));
  assert.ok(ganBang(r40.vCon, 1.36));
  assert.ok(ganBang(r40.acidMg, 393.47, 1e-2));
  assert.ok(ganBang(r50.vCon, 1.04));
  assert.ok(ganBang(r50.acidMg, 590.20, 1e-2));
  assert.ok(ganBang(r60.vCon, 0.8));
  assert.ok(ganBang(r60.acidMg, 737.75, 1e-2));
  assert.ok(r60.vCon < r50.vCon && r50.vCon < r40.vCon && r40.vCon < r25.vCon);
});

test('Bảo toàn mol khi thiếu kiềm (cNaOH = 2,0 M -> 8,00 mmol < 20,48 mmol)', () => {
  assert.equal(thoiGianMatHetBase(60, 2.0, V_DD, 2.0), null);
  const rThieu = trangThaiEster('NaOH', 60, 15, 2.0, V_DD, 2.0);
  assert.ok(ganBang(rThieu.nPhanUng, 8.0));
  assert.equal(rThieu.naohCon, 0);
  assert.ok(ganBang(rThieu.vCon, 2.0 - 8.0 / C_ESTER));
  assert.ok(ganBang(rThieu.vCon, 1.2186, 1e-3));
  assert.equal(rThieu.matHetLop, false);
});

test('Bước 4 Sát hạch (65 °C, 12 phút, 1,5 mL ester) và hàm xáo, chấm nhãn', () => {
  const sW = trangThaiEster('H2O', NHIET_SAT_HACH, TG_SAT_HACH, V_ESTER_SAT_HACH);
  const sA = trangThaiEster('H2SO4', NHIET_SAT_HACH, TG_SAT_HACH, V_ESTER_SAT_HACH);
  const sB = trangThaiEster('NaOH', NHIET_SAT_HACH, TG_SAT_HACH, V_ESTER_SAT_HACH);

  assert.equal(sB.vCon, 0);
  assert.equal(sB.matHetLop, true);
  assert.ok(ganBang(sB.naohCon, 8.6435, 1e-3));
  assert.ok(ganBang(sB.muoiMg, 1259.76, 1e-2));
  assert.ok(ganBang(sA.vCon, 0.5817, 1e-3));
  assert.ok(ganBang(sW.vCon, 1.4321, 1e-3));

  /* Tạo đủ 6 hoán vị và mỗi lần seedMoi đều đổi hoán vị */
  const tap = new Set();
  for (let s = 1; s <= 40; s++) {
    const d = xao(s);
    tap.add(`${d.X}|${d.Y}|${d.Z}`);
    const s2 = seedMoi(s);
    assert.notEqual(s2, s);
    assert.notDeepEqual(xao(s2), d);
  }
  assert.equal(tap.size, 6);

  const de9 = xao(9);
  assert.equal(kiemNhan(de9, 9).dat, true);
  assert.equal(kiemNhan({ X: de9.Y, Y: de9.X, Z: de9.Z }, 9).dat, false);
  const kqTrung = kiemNhan({ X: 'H2O', Y: 'H2O', Z: 'NaOH' }, 9);
  assert.equal(kqTrung.trung, true);
  assert.equal(kqTrung.dat, false);
});

test('Toàn bộ con số trong câu Kết luận bước 2, 3, 4 khớp chính xác mô hình làm tròn 2 chữ số', () => {
  const f2 = (x) => x.toFixed(2).replace('.', ',');
  assert.equal(f2(trangThaiEster('NaOH', 60, 5).vCon), '0,75');
  assert.equal(f2(trangThaiEster('H2SO4', 60, 5).vCon), '1,23');
  assert.equal(f2(trangThaiEster('H2O', 60, 5).vCon), '1,98');
  assert.equal(f2(trangThaiEster('NaOH', 60, 15).vCon), '0,00');
  assert.equal(f2(trangThaiEster('H2SO4', 60, 15).vCon), '0,80');
  assert.equal(f2(trangThaiEster('H2O', 60, 15).vCon), '1,94');

  assert.equal(f2(trangThaiEster('H2SO4', 25, 15).vCon), '1,72');
  assert.equal(f2(trangThaiEster('H2SO4', 40, 15).vCon), '1,36');
  assert.equal(f2(trangThaiEster('H2SO4', 40, 15).vPhanUng), '0,64');
  assert.equal(f2(trangThaiEster('H2SO4', 50, 15).vCon), '1,04');
  assert.equal(f2(trangThaiEster('H2SO4', 60, 15).vPhanUng), '1,20');

  assert.equal(f2(trangThaiEster('NaOH', 65, 12, 1.5).vCon), '0,00');
  assert.equal(f2(trangThaiEster('H2SO4', 65, 12, 1.5).vCon), '0,58');
  assert.equal(f2(trangThaiEster('H2O', 65, 12, 1.5).vCon), '1,43');
});
