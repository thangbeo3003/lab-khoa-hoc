// Kiểm thử mô hình hoá học bài CHEM10-03: Nhiệt lượng kế — biến thiên enthalpy.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  M_NH4NO3, M_HCL, M_NAOH, M_NACL, M_H2O,
  DH_NEUT, DH_NH4NO3, DFH_298,
  T0_TH, T0_SH, WINDOW, F_LOSS_FOAM, F_LOSS_GLASS,
  C_NA_ALL, V_NA_B5, C_HCL, V_HCL_OPTS, MUC_TIEU, CH4_LOI,
  equation, trungHoa, hoaTanNH4NO3, nhietDoTai, duongCong,
  mucTieu, seedMoi, datDich,
} from './model.js';

const gan = (a, b, eps = 1e-2) => assert.ok(
  Math.abs(a - b) < eps,
  `Lệch quá ngưỡng (${eps}): nhận ${a}, mong đợi ${b}`,
);

test('Cân bằng phương trình và bảo toàn khối lượng mol', () => {
  assert.equal(equation(['HCl', 'NaOH'], ['NaCl', 'H2O']).text, 'HCl + NaOH → NaCl + H₂O');
  assert.equal(
    equation(['NH4NO3'], [{ f: 'NH4', q: 1 }, { f: 'NO3', q: -1 }]).text,
    'NH₄NO₃ → NH₄⁺ + NO₃⁻',
  );
  gan(M_HCL, 36.458, 1e-3);
  gan(M_NAOH, 39.997, 1e-3);
  gan(M_NACL, 58.440, 1e-3);
  gan(M_H2O, 18.015, 1e-3);
  gan(M_HCL + M_NAOH, 76.455, 1e-3);
  gan(M_NACL + M_H2O, 76.455, 1e-3);
  gan(M_HCL + M_NAOH, M_NACL + M_H2O, 1e-6);
  gan(M_NH4NO3, 80.043, 1e-3);

  const dhTuDfH = (DFH_298.NaClAq + DFH_298.H2OL) - (DFH_298.HClAq + DFH_298.NaOHAq);
  gan(dhTuDfH, DH_NEUT, 1e-6);
  assert.equal(CH4_LOI, 'Chưa đúng. Bấm Làm lại để thử đề mới.');
});

test('Bước 2: phản ứng trung hoà HCl + NaOH ở 25,0 °C trong cốc xốp', () => {
  const kq05 = trungHoa(0.5, 50, 2.0, 50, T0_TH, F_LOSS_FOAM);
  gan(kq05.n, 0.025, 1e-4);
  gan(kq05.qDo, 1395.0, 1e-2);
  gan(kq05.dT, 3.34, 1e-2);
  gan(kq05.tDinh, 28.34, 1e-2);
  gan(kq05.dHDo, -55.80, 1e-2);

  const kq10 = trungHoa(1.0, 50, 2.0, 50, T0_TH, F_LOSS_FOAM);
  gan(kq10.n, 0.050, 1e-4);
  gan(kq10.qDo, 2790.0, 1e-2);
  gan(kq10.dT, 6.67, 1e-2);
  gan(kq10.tDinh, 31.67, 1e-2);
  gan(kq10.dHDo, -55.80, 1e-2);

  const kq20 = trungHoa(2.0, 50, 2.0, 50, T0_TH, F_LOSS_FOAM);
  gan(kq20.n, 0.100, 1e-4);
  gan(kq20.qDo, 5580.0, 1e-2);
  gan(kq20.dT, 13.35, 1e-2);
  gan(kq20.tDinh, 38.35, 1e-2);
  gan(kq20.dHDo, -55.80, 1e-2);
});

test('Bước 3: quá trình thu nhiệt hoà tan NH₄NO₃ trong 50 mL H₂O ở 25,0 °C', () => {
  const kq0 = hoaTanNH4NO3(0, 50, T0_TH, F_LOSS_FOAM);
  gan(kq0.dT, 0.00, 1e-4);
  gan(kq0.tDinh, 25.00, 1e-4);

  const kq4 = hoaTanNH4NO3(4, 50, T0_TH, F_LOSS_FOAM);
  assert.equal(kq4.tanHet, true);
  gan(kq4.n, 0.04997, 1e-4);
  gan(kq4.m, 54.00, 1e-2);
  gan(kq4.qDo, -1284.31, 1e-2);
  gan(kq4.dT, -5.69, 1e-2);
  gan(kq4.tDinh, 19.31, 1e-2);
  gan(kq4.dHDo, DH_NH4NO3, 1e-2);

  const kq8 = hoaTanNH4NO3(8, 50, T0_TH, F_LOSS_FOAM);
  assert.equal(kq8.tanHet, true);
  gan(kq8.n, 0.09995, 1e-4);
  gan(kq8.m, 58.00, 1e-2);
  gan(kq8.qDo, -2568.62, 1e-2);
  gan(kq8.dT, -10.59, 1e-2);
  gan(kq8.tDinh, 14.41, 1e-2);
  gan(kq8.dHDo, DH_NH4NO3, 1e-2);
});

test('Bước 4: so sánh cốc xốp cách nhiệt và cốc thuỷ tinh thất thoát 20 % nhiệt', () => {
  const xop = trungHoa(2.0, 50, 2.0, 50, T0_TH, F_LOSS_FOAM);
  gan(xop.tDinh, 38.35, 1e-2);
  gan(nhietDoTai(xop, T0_TH, WINDOW), 38.35, 1e-2);
  gan(xop.dHDo, -55.80, 1e-2);
  gan(xop.saiSo, 0.0, 1e-2);

  const tt = trungHoa(2.0, 50, 2.0, 50, T0_TH, F_LOSS_GLASS);
  gan(tt.qDo, 4464.0, 1e-2);
  gan(tt.dT, 10.68, 1e-2);
  gan(tt.tDinh, 35.68, 1e-2);
  gan(tt.tPeak, 12.76, 1e-2);
  gan(nhietDoTai(tt, T0_TH, 12.76), 35.68, 1e-2);
  gan(nhietDoTai(tt, T0_TH, WINDOW), 31.36, 1e-2);
  gan(tt.dHDo, -44.64, 1e-2);
  gan(tt.saiSo, -20.0, 1e-2);

  const pts = duongCong(tt, T0_TH, WINDOW, 60);
  assert.equal(pts.length, 61);
  gan(pts[0][1], T0_TH, 1e-4);
  gan(pts[60][1], 31.36, 1e-2);
});

test('Bước 5 Sát hạch: mỗi mục tiêu chỉ duy nhất 1 cấu hình đạt và hàm băm seed đúng luật', () => {
  const luoi = [];
  for (const cNa of C_NA_ALL) {
    for (const vHCl of V_HCL_OPTS) {
      const kq = trungHoa(cNa, V_NA_B5, C_HCL, vHCl, T0_SH, F_LOSS_FOAM);
      const tCuoi = nhietDoTai(kq, T0_SH, WINDOW);
      luoi.push({ cNa, vHCl, kq, tCuoi });
    }
  }

  const datA = luoi.filter((x) => datDich(x.tCuoi, MUC_TIEU[0]));
  assert.equal(datA.length, 1);
  assert.equal(datA[0].cNa, 1.0);
  assert.equal(datA[0].vHCl, 50);
  gan(datA[0].tCuoi, 25.93, 1e-2);

  const datB = luoi.filter((x) => datDich(x.tCuoi, MUC_TIEU[1]));
  assert.equal(datB.length, 1);
  assert.equal(datB[0].cNa, 1.0);
  assert.equal(datB[0].vHCl, 30);
  gan(datB[0].tCuoi, 27.63, 1e-2);

  const datC = luoi.filter((x) => datDich(x.tCuoi, MUC_TIEU[2]));
  assert.equal(datC.length, 1);
  assert.equal(datC[0].cNa, 2.0);
  assert.equal(datC[0].vHCl, 70);
  gan(datC[0].tCuoi, 29.71, 1e-2);

  for (const mt of MUC_TIEU) {
    for (const x of luoi.filter((q) => !datDich(q.tCuoi, mt))) {
      const tLamTron2 = Math.round(x.tCuoi * 100) / 100;
      const cachBien = Math.min(Math.abs(tLamTron2 - mt.lo), Math.abs(tLamTron2 - mt.hi));
      assert.ok(cachBien >= 0.75 - 1e-9, `Cấu hình (${x.cNa}, ${x.vHCl}) quá sát biên ${mt.id}: ${cachBien}`);
    }
  }

  // Trường hợp HCl là chất giới hạn: 40 mL NaOH 2,0 M + 30 mL HCl 2,0 M
  const hclGioiHan = luoi.find((x) => x.cNa === 2.0 && x.vHCl === 30);
  gan(hclGioiHan.kq.n, 0.060, 1e-4);
  gan(hclGioiHan.kq.tDinh, 31.44, 1e-2);

  // Kiểm mucTieu(seed) và seedMoi(seed) trên miền s = 1..20
  const chuoiId = [];
  for (let s = 1; s <= 20; s += 1) {
    const mt = mucTieu(s);
    chuoiId.push(mt.id);
    const s2 = seedMoi(s);
    assert.notEqual(mucTieu(s2).id, mt.id);
  }
  assert.deepEqual(new Set(chuoiId), new Set(['A', 'B', 'C']));
  const xenKeDeu = chuoiId.every((id, i) => i < 3 || id === chuoiId[i - 3]);
  assert.equal(xenKeDeu, false, 'mucTieu(seed) không được lặp chu kỳ 3 đều đặn');
});
