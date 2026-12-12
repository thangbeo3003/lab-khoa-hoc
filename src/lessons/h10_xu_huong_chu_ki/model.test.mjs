/* Kiểm thử đơn vị cho mô hình hoá học thuần của bài CHEM10-10.
   Chạy độc lập bằng: node app/src/lessons/h10_xu_huong_chu_ki/model.test.mjs */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  DROP_ML, V_CHAU_ML, GIOT_PP_NA, WASTE_NA_ML,
  V_ONG_MG_ML, GIOT_PP_MG, WASTE_ONG_ML,
  V_HAL_TH_ML, GIOT_TB_TH, V_SH_ML, GIOT_CL2_SH, GIOT_TB_SH,
  MAU, PT_NA, PT_MG, PT_CL_BR, PT_CL_I,
  EQ_BUOC_2, EQ_BUOC_3, EQ_BUOC_4,
  diemDoThi, phanUngChau, phanUngMg, theHalogen, thuSatHach,
  duHaiMucHalogen, chiSoHoanVi, xao, seedMoi, kiemNhan,
} from './model.js';

const ganBang = (a, b, eps = 1e-2) => Math.abs(a - b) <= eps;

test('Cân bằng chính xác cả 4 phương trình phân tử bằng equation()', () => {
  assert.ok(PT_NA && PT_MG && PT_CL_BR && PT_CL_I);
  assert.equal(PT_NA.text, '2Na + 2H₂O → 2NaOH + H₂↑');
  assert.equal(PT_MG.text, 'Mg + 2H₂O → Mg(OH)₂ + H₂↑');
  assert.equal(PT_CL_BR.text, 'Cl₂ + 2KBr → 2KCl + Br₂');
  assert.equal(PT_CL_I.text, 'Cl₂ + 2KI → 2KCl + I₂');
  assert.equal(EQ_BUOC_2, '2Na + 2H₂O → 2NaOH + H₂↑ · Mg + 2H₂O → Mg(OH)₂ + H₂↑');
  assert.equal(EQ_BUOC_3, 'Mg + 2H₂O → Mg(OH)₂ + H₂↑');
  assert.equal(EQ_BUOC_4, 'Cl₂ + 2KBr → 2KCl + Br₂ · Cl₂ + 2KI → 2KCl + I₂');
});

test('Bước 2 (bàn na): so sánh 2,00 mmol Na và Mg trong hai chậu 100 mL H₂O + 5 giọt PP ở 25 °C', () => {
  const na = phanUngChau('Na', 1);
  assert.equal(na.vTongMl, 100.25);
  assert.ok(ganBang(na.nKimLoaiMmol, 2.0009, 1e-3));
  assert.equal(na.nKimLoaiConMmol, 0);
  assert.ok(na.nH2OConMmol > 5500);
  assert.ok(ganBang(na.naohMg, 80.03, 0.05));
  assert.ok(ganBang(na.h2Ml, 24.80, 0.05));
  assert.ok(ganBang(na.ohM, 0.01996, 1e-4));
  assert.ok(ganBang(na.pH, 12.30, 0.02));
  assert.equal(na.mauPp, 'hồng đậm');
  assert.equal(na.hexPp, MAU.ppDam);

  const mg = phanUngChau('Mg', 1);
  assert.equal(mg.vTongMl, 100.25);
  assert.ok(ganBang(mg.nKimLoaiMmol, 1.9996, 1e-3));
  assert.ok(mg.nKimLoaiConMmol > 1.999);
  assert.ok(mg.pH < 8.2);
  assert.equal(mg.mauPp, 'không màu');
  assert.equal(mg.hexPp, null);

  /* Cốc thải 800 mL chứa đủ 3 lượt rửa hai chậu (3 × 200,5 = 601,5 mL <= 800 mL) */
  const luotNaMl = 2 * (V_CHAU_ML + GIOT_PP_NA * DROP_ML);
  assert.equal(luotNaMl, 200.5);
  assert.ok(3 * luotNaMl <= WASTE_NA_ML);
});

test('Bước 3 (bàn mg): đối chứng, Mg ở 25 °C và Mg đun cách thuỷ 100 °C đọc sau khi nguội', () => {
  const dc = phanUngMg('doi_chung');
  assert.equal(dc.vTongMl, 4.15);
  assert.equal(dc.pH, 7.0);
  assert.equal(dc.mauPp, 'không màu');
  assert.equal(dc.hexPp, null);

  const mg25 = phanUngMg('25', 1);
  assert.ok(ganBang(mg25.nMgDauMmol, 1.9996, 1e-3));
  assert.equal(mg25.nMgoh2RanMmol, 0);
  assert.ok(ganBang(mg25.pH, 8.68, 0.02));
  assert.equal(mg25.mauPp, 'hồng rất nhạt');
  assert.equal(mg25.hexPp, MAU.ppNhat);

  const mg100 = phanUngMg('100', 1);
  assert.ok(ganBang(mg100.h2Ml, 0.496, 0.01));
  assert.ok(ganBang(mg100.nMgConMmol, 1.980, 0.005));
  assert.ok(mg100.nMgoh2RanMmol > 0.019);
  assert.ok(ganBang(mg100.pH, 10.35, 0.02));
  assert.equal(mg100.mauPp, 'hồng rõ');
  assert.equal(mg100.hexPp, MAU.ppDam);

  /* Cốc thải 100 mL chứa đủ 8 lượt rửa 3 ống (8 × 12,45 = 99,6 mL <= 100 mL) */
  const luotMgMl = 3 * (V_ONG_MG_ML + GIOT_PP_MG * DROP_ML);
  assert.ok(ganBang(luotMgMl, 12.45, 1e-6));
  assert.ok(8 * luotMgMl <= WASTE_ONG_ML);
});

test('Bước 4 & 5 (bàn halogen): phản ứng thế Cl₂ với KBr, KI, đối chứng H₂O và Sát hạch 3 ống', () => {
  const br4 = theHalogen('KBr', 4);
  assert.ok(ganBang(br4.x2Mmol, 0.0100, 1e-5));
  assert.ok(ganBang(br4.x2Mg, 1.60, 0.02));
  assert.ok(ganBang(br4.nHalideConMmol, 0.180, 1e-5));
  assert.equal(br4.cl2DuMmol, 0);
  assert.equal(br4.hexSauCl2, MAU.br2);
  assert.equal(br4.hexSauTb, MAU.br2);

  const i4 = theHalogen('KI', 4);
  assert.ok(ganBang(i4.x2Mg, 2.54, 0.02));
  assert.equal(i4.hexSauCl2, MAU.i2);
  assert.equal(i4.hexSauTb, MAU.i2Tb);

  const i8 = theHalogen('KI', 8);
  assert.ok(ganBang(i8.x2Mmol, 0.0200, 1e-5));
  assert.ok(ganBang(i8.x2Mg, 5.08, 0.02));
  assert.ok(ganBang(i8.nHalideConMmol, 0.160, 1e-5));
  assert.ok(ganBang(i8.kPlusM, 0.0800, 1e-4));
  assert.equal(i8.hexSauCl2, MAU.i2);
  assert.equal(i8.hexSauTb, MAU.i2Tb);

  const dcI = theHalogen('KI', 8, true);
  assert.equal(dcI.x2Mmol, 0);
  assert.equal(dcI.hexSauCl2, null);
  assert.equal(dcI.hexSauTb, null);

  assert.equal(duHaiMucHalogen([{ giotCl2: 4 }]), false);
  assert.equal(duHaiMucHalogen([{ giotCl2: 4 }, { giotCl2: 8, solo: 'tI' }]), false);
  assert.equal(duHaiMucHalogen([{ giotCl2: 4 }, { giotCl2: 8 }]), true);

  /* Bước 5 Sát hạch: 3,0 mL · 0,08 M + 6 giọt Cl₂ 0,05 M + 3 giọt Hồ tinh bột */
  const shCl = thuSatHach('KCl');
  assert.equal(shCl.x2Mmol, 0);
  assert.ok(ganBang(shCl.cl2DuMmol, 0.0150, 1e-5));
  assert.equal(shCl.hexSauTb, MAU.cl2Loang);

  const shBr = thuSatHach('KBr');
  assert.ok(ganBang(shBr.x2Mg, 2.40, 0.02));
  assert.ok(ganBang(shBr.nHalideConMmol, 0.210, 1e-5));
  assert.equal(shBr.hexSauTb, MAU.br2);

  const shI = thuSatHach('KI');
  assert.ok(ganBang(shI.x2Mg, 3.81, 0.02));
  assert.equal(shI.hexSauCl2, MAU.i2);
  assert.equal(shI.hexSauTb, MAU.i2Tb);

  /* Cốc thải 100 mL chứa đủ 9 lượt trên bàn halogen (lượt lớn nhất 10,35 mL) */
  const luot4Max = 4 * (V_HAL_TH_ML + (8 + GIOT_TB_TH) * DROP_ML);
  const luot5 = 3 * (V_SH_ML + (GIOT_CL2_SH + GIOT_TB_SH) * DROP_ML);
  assert.ok(ganBang(luot4Max, 10.0, 1e-5));
  assert.ok(ganBang(luot5, 10.35, 1e-5));
  assert.ok(9 * Math.max(luot4Max, luot5) <= WASTE_ONG_ML);
});

test('Đồ thị r(Z) và χ(Z) đơn điệu đúng chiều trên cả Chu kì 3, Nhóm IA và Nhóm VIIA', () => {
  const ck3R = diemDoThi('chu_ki_3', 'r').points.map(([, v]) => v);
  const ck3Chi = diemDoThi('chu_ki_3', 'chi').points.map(([, v]) => v);
  for (let i = 1; i < ck3R.length; i += 1) {
    assert.ok(ck3R[i] < ck3R[i - 1], 'Bán kính chu kì 3 phải giảm dần');
    assert.ok(ck3Chi[i] > ck3Chi[i - 1], 'Độ âm điện chu kì 3 phải tăng dần');
  }

  const iaR = diemDoThi('nhom_ia', 'r').points.map(([, v]) => v);
  const iaChi = diemDoThi('nhom_ia', 'chi').points.map(([, v]) => v);
  assert.deepEqual(iaR, [133, 155, 196]);
  assert.deepEqual(iaChi, [0.98, 0.93, 0.82]);

  const viiaR = diemDoThi('nhom_viia', 'r').points.map(([, v]) => v);
  const viiaChi = diemDoThi('nhom_viia', 'chi').points.map(([, v]) => v);
  assert.deepEqual(viiaR, [64, 99, 114, 133]);
  assert.deepEqual(viiaChi, [3.98, 3.16, 2.96, 2.66]);
});

test('Xáo mẫu Sát hạch và chấm nhãn: tất định, đổi đề sau Làm lại, không lộ tên ống sai', () => {
  for (let s = 1; s <= 25; s += 1) {
    const hv = xao(s);
    assert.deepEqual([hv.X, hv.Y, hv.Z].slice().sort(), ['KBr', 'KCl', 'KI']);
    const s2 = seedMoi(s);
    assert.notDeepEqual(xao(s2), hv);

    const kqDung = kiemNhan(hv, s);
    assert.equal(kqDung.dat, true);
    assert.equal(kqDung.dung, 3);
    assert.equal(kqDung.trung, false);
    assert.deepEqual(Object.keys(kqDung).sort(), ['dat', 'dung', 'trung']);

    const kqSai = kiemNhan({ X: hv.Y, Y: hv.X, Z: hv.Z }, s);
    assert.equal(kqSai.dat, false);
    assert.equal(kqSai.trung, false);

    const kqTrung = kiemNhan({ X: hv.X, Y: hv.X, Z: hv.Z }, s);
    assert.equal(kqTrung.dat, false);
    assert.equal(kqTrung.trung, true);
  }
  /* Băm không xen kẽ chu kì đều 6 bước liên tiếp */
  const chuoi = Array.from({ length: 18 }, (_, i) => chiSoHoanVi(i + 1));
  const lapDeu = chuoi.slice(0, 12).every((v, i) => v === chuoi[i + 6]);
  assert.equal(lapDeu, false);
});
