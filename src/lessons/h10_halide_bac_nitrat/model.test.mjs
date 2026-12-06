import test from 'node:test';
import assert from 'node:assert/strict';
import { molarMass } from '../../chem/formula.js';
import {
  MUOI,
  ONG_AN,
  BANG_MUOI,
  V_MUOI_ML,
  C_MUOI,
  C_AGNO3,
  SO_GIOT,
  GIOT_ML,
  WASTE_ML,
  THOI_GIAN_KET_TUA,
  THOI_GIAN_LEN_MAU,
  THOI_GIAN_TRE_LANG,
  MAU_TRONG,
  DO_DUC_TRONG,
  DO_DUC_VAN,
  DO_DUC_GIAM_LANG,
  MUC_KET_TUA_DAY,
  SEED_AN,
  SO_HOAN_VI_SAT_HACH,
  seedDauPhien,
  ketTua,
  xao,
  kiemNhan,
} from './model.js';

test('khối lượng mol bạc halide khớp bảng thiết kế', () => {
  assert.ok(Math.abs(molarMass('AgCl') - 143.32) < 0.01);
  assert.ok(Math.abs(molarMass('AgBr') - 187.77) < 0.01);
  assert.ok(Math.abs(molarMass('AgI') - 234.77) < 0.01);
});

test('ketTua trả đúng công thức và màu cho cả 4 muối halide', () => {
  const rF = ketTua('NaF', 5);
  assert.equal(rF.f, null);
  assert.equal(rF.mau, null);
  assert.equal(rF.mol, 0);
  assert.equal(rF.mg, 0);

  const rCl = ketTua('NaCl', 5);
  assert.equal(rCl.f, 'AgCl');
  assert.equal(rCl.mau, 'trắng');
  assert.equal(rCl.hex, '#f2f2ee');

  const rBr = ketTua('NaBr', 5);
  assert.equal(rBr.f, 'AgBr');
  assert.equal(rBr.mau, 'vàng nhạt');
  assert.equal(rBr.hex, '#efe3b0');

  const rI = ketTua('NaI', 5);
  assert.equal(rI.f, 'AgI');
  assert.equal(rI.mau, 'vàng');
  assert.equal(rI.hex, '#e9cf4f');
});

test('ketTua tính đúng lượng chất hết trước (Ag+ hết trước ở 5 giọt)', () => {
  assert.equal(V_MUOI_ML, 2);
  assert.equal(C_MUOI, 0.1);
  assert.equal(C_AGNO3, 0.1);
  assert.equal(SO_GIOT, 5);
  assert.equal(GIOT_ML, 0.05);
  assert.equal(WASTE_ML, 40);
  assert.equal(THOI_GIAN_KET_TUA, 1.5);
  assert.equal(THOI_GIAN_LEN_MAU, 0.9);
  assert.equal(THOI_GIAN_TRE_LANG, 0.35);
  assert.equal(MAU_TRONG, '#eef5f9');
  assert.equal(DO_DUC_TRONG, 0.36);
  assert.equal(DO_DUC_VAN, 0.38);
  assert.equal(DO_DUC_GIAM_LANG, 0.08);
  assert.equal(MUC_KET_TUA_DAY, 0.65);

  const rCl = ketTua('NaCl', 5);
  /* 5 giọt × 0,05 mL × 0,1 M = 0,025 mmol Ag+ < 2 mL × 0,1 M = 0,2 mmol Cl- */
  assert.ok(Math.abs(rCl.molAg - 0.000025) < 1e-12);
  assert.ok(Math.abs(rCl.molX - 0.0002) < 1e-12);
  assert.ok(rCl.molAg < rCl.molX);
  assert.ok(Math.abs(rCl.mol - 0.000025) < 1e-12);
  /* 0,025 mmol × 143,32 g/mol ≈ 3,58 mg */
  assert.ok(Math.abs(rCl.mg - 3.583) < 0.01);

  /* Khi nhỏ dư AgNO₃ (ví dụ 60 giọt = 0,3 mmol > 0,2 mmol Cl-) thì Cl- hết trước */
  const rDu = ketTua('NaCl', 60);
  assert.ok(Math.abs(rDu.mol - 0.0002) < 1e-12);
});

test('xao(seed) tất định, đủ 4 muối, khác thứ tự gốc và khác nhau giữa các seed', () => {
  const s1 = xao(1);
  const s2 = xao(2);
  assert.deepEqual([...s1].sort(), [...MUOI].sort());
  assert.deepEqual([...s2].sort(), [...MUOI].sort());
  assert.deepEqual(xao(1), s1);
  assert.notDeepEqual(s1, MUOI);
  assert.notDeepEqual(s2, MUOI);
  assert.notDeepEqual(s1, s2);

  /* Các seed liên tiếp ở bước Sát hạch không trùng thứ tự gốc, không trùng bước 3, không lặp và không xen kẽ đều */
  const daGap = new Set();
  for (let seed = 2; seed < 2 + SO_HOAN_VI_SAT_HACH; seed++) {
    const cur = xao(seed);
    assert.deepEqual([...cur].sort(), [...MUOI].sort());
    assert.notDeepEqual(cur, MUOI);
    assert.notDeepEqual(cur, s1);
    assert.notDeepEqual(cur, xao(seed + 1));
    assert.notDeepEqual(cur, xao(seed + 2));
    daGap.add(cur.join('|'));
  }
  assert.equal(daGap.size, SO_HOAN_VI_SAT_HACH);

  /* seedDauPhien sinh seed theo thời điểm phiên, luôn khác SEED_AN (1) và đổi đề theo phiên */
  const sp1 = seedDauPhien(1700000000000);
  const sp2 = seedDauPhien(1700000000450);
  assert.notEqual(sp1, SEED_AN);
  assert.notEqual(sp2, SEED_AN);
  assert.notEqual(sp1, sp2);
  assert.notDeepEqual(xao(sp1), s1);
  assert.notDeepEqual(xao(sp2), s1);
  assert.notDeepEqual(xao(sp1), xao(sp2));
});

test('kiemNhan chấm đúng 4/4, phát hiện ống sai khi đổi chỗ và phát hiện gán trùng', () => {
  const dungHet = kiemNhan(xao(1), 1);
  assert.equal(dungHet.dung, 4);
  assert.deepEqual(dungHet.sai, []);
  assert.equal(dungHet.trung, false);

  /* Đổi chỗ 2 nhãn đầu (ống A và ống B) -> đúng 2, sai đúng ['A', 'B'] */
  const doiHai = [...xao(1)];
  [doiHai[0], doiHai[1]] = [doiHai[1], doiHai[0]];
  const kqDoi = kiemNhan(doiHai, 1);
  assert.equal(kqDoi.dung, 2);
  assert.deepEqual(kqDoi.sai, ['A', 'B']);
  assert.equal(kqDoi.trung, false);

  /* Gán trùng nhãn -> trung === true */
  const biTrung = [xao(1)[0], xao(1)[0], xao(1)[2], xao(1)[3]];
  const kqTrung = kiemNhan(biTrung, 1);
  assert.equal(kqTrung.trung, true);

  /* Nhận cả đối tượng theo tên ống A..D */
  const theoTen = Object.fromEntries(ONG_AN.map((k, i) => [k, xao(2)[i]]));
  const kqObj = kiemNhan(theoTen, 2);
  assert.equal(kqObj.dung, 4);
  assert.deepEqual(kqObj.sai, []);
  assert.equal(kqObj.trung, false);

  /* Bảng muối đủ 4 muối và phương trình khớp */
  assert.equal(Object.keys(BANG_MUOI).length, 4);
});
