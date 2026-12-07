/* Kiểm thử mô hình CHEM12-15 · Thuỷ phân tinh bột. Chạy: node app/src/lessons/h12_thuy_phan_tinh_bot/model.test.mjs */
import assert from 'node:assert/strict';
import {
  PT_MAT_XICH, PT_TRUNG_HOA, PT_TAO_CUOH2, PT_TAN_CUOH2,
  M_C6H10O5, M_C6H12O6, M_CUOH2, M_PHUC_CU,
  mauDungDich, hThuyPhan, thuyPhan, thuIodine, thuCuOH2,
  xao, seedMoi, thuSatHach, kiemNhan, datDieuKienB2,
} from './model.js';

const gan = (a, b, eps = 1e-4) => assert.ok(Math.abs(a - b) <= eps, `Kỳ vọng ${b}, nhận ${a}`);

/* 1. Cân bằng 4 phương trình bằng formula.js */
assert.equal(PT_MAT_XICH.text, 'C₆H₁₀O₅ + H₂O → C₆H₁₂O₆');
assert.equal(PT_TRUNG_HOA.text, 'H₂SO₄ + 2NaOH → Na₂SO₄ + 2H₂O');
assert.equal(PT_TAO_CUOH2.text, 'CuSO₄ + 2NaOH → Cu(OH)₂↓ + Na₂SO₄');
assert.equal(PT_TAN_CUOH2.text, '2C₆H₁₂O₆ + Cu(OH)₂ → (C₆H₁₁O₆)₂Cu + 2H₂O');

gan(M_C6H10O5, 162.141, 0.01);
gan(M_C6H12O6, 180.156, 0.01);
gan(M_CUOH2, 97.560, 0.01);
gan(M_PHUC_CU, 421.842, 0.01);

/* 2. Nội suy màu dung dịch khi đun */
assert.equal(mauDungDich(0), '#e8eef3');
assert.equal(mauDungDich(0.5), '#e2edf4');
assert.equal(mauDungDich(0.9375), '#ddecf5');
assert.equal(mauDungDich(1), '#dcecf5');

/* 3. Đối chứng 25 °C · 16 phút */
const ref = thuyPhan(25, 16);
gan(ref.h, 0);
gan(ref.tbConMmol, 0.12);
gan(ref.gluMmol, 0);
gan(ref.acidMmol, 0.10);
assert.equal(ref.mauHex, '#e8eef3');
const refI = thuIodine(ref.h);
assert.equal(refI.mauTen, 'xanh tím đậm');
assert.equal(refI.mauHex, '#1e2550');
assert.equal(refI.matXanhTim, false);
gan(refI.vTong, 1.35);
const refCu = thuCuOH2(ref);
assert.equal(refCu.daTrungHoa, true);
gan(refCu.cuoh2TaoMmol, 0.05);
gan(refCu.cuoh2TanMmol, 0);
gan(refCu.cuoh2ConMmol, 0.05);
gan(refCu.pptK, 0.55);
assert.equal(refCu.tanHet, false);
gan(refCu.vTong, 2.20);

/* 4. Lượt 80 °C · 4 phút (h = 0,50) */
const b80_4 = thuyPhan(80, 4);
gan(b80_4.h, 0.5);
gan(b80_4.tbConMmol, 0.06);
gan(b80_4.gluMmol, 0.06);
gan(b80_4.gluMg, 10.81, 0.01);
assert.equal(b80_4.mauHex, '#e2edf4');
const i80_4 = thuIodine(b80_4.h);
assert.equal(i80_4.mauTen, 'tím đỏ');
assert.equal(i80_4.mauHex, '#7d3966');
assert.equal(i80_4.matXanhTim, false);
const cu80_4 = thuCuOH2(b80_4);
gan(cu80_4.cuoh2TanMmol, 0.03);
gan(cu80_4.cuoh2ConMmol, 0.02);
gan(cu80_4.phucMg, 12.66, 0.01);
gan(cu80_4.pptK, 0.22);
assert.equal(cu80_4.tanHet, false);
assert.equal(cu80_4.mauHex, '#689be0');

/* 5. Lượt 80 °C · 8 phút (h = 0,75) */
const b80_8 = thuyPhan(80, 8);
gan(b80_8.h, 0.75);
gan(b80_8.gluMmol, 0.09);
const i80_8 = thuIodine(b80_8.h);
assert.equal(i80_8.mauTen, 'nâu tím nhạt');
assert.equal(i80_8.matXanhTim, false);
const cu80_8 = thuCuOH2(b80_8);
gan(cu80_8.cuoh2TanMmol, 0.045);
gan(cu80_8.cuoh2ConMmol, 0.005);
gan(cu80_8.pptK, 0.055);
assert.equal(cu80_8.tanHet, false);

/* 6. Lượt 80 °C · 16 phút (h = 0,9375) */
const b80_16 = thuyPhan(80, 16);
gan(b80_16.h, 0.9375);
gan(b80_16.tbConMmol, 0.0075);
gan(b80_16.gluMmol, 0.1125);
gan(b80_16.gluMg, 20.27, 0.01);
assert.equal(b80_16.mauHex, '#ddecf5');
const i80_16 = thuIodine(b80_16.h);
assert.equal(i80_16.mauTen, 'vàng nâu nhạt');
assert.equal(i80_16.matXanhTim, true);
assert.equal(i80_16.mauHex, '#d4b46a');
const cu80_16 = thuCuOH2(b80_16);
gan(cu80_16.cuoh2TanMmol, 0.05);
gan(cu80_16.cuoh2ConMmol, 0);
gan(cu80_16.gluDuMmol, 0.0125);
gan(cu80_16.phucMg, 21.09, 0.01);
gan(cu80_16.pptK, 0);
assert.equal(cu80_16.tanHet, true);
assert.equal(cu80_16.mauHex, '#2f6fd0');

/* 7. So sánh nhiệt độ ở cùng thời gian */
gan(hThuyPhan(60, 16), 0.5);
assert.ok(hThuyPhan(60, 16) < hThuyPhan(80, 16) && hThuyPhan(80, 16) < hThuyPhan(95, 16));
gan(hThuyPhan(95, 16), 0.99609375);
gan(hThuyPhan(95, 8), 0.9375);
assert.equal(thuIodine(hThuyPhan(95, 8)).matXanhTim, true);
assert.equal(thuIodine(hThuyPhan(80, 8)).matXanhTim, false);

/* 8. Thiếu kiềm trung hoà (2 giọt NaOH = 0,100 mmol < 0,200 mmol) */
const thieuNaOH = thuCuOH2(b80_16, 2, 10);
assert.equal(thieuNaOH.daTrungHoa, false);
gan(thieuNaOH.cuoh2TaoMmol, 0);

/* 9. Bước 5 Sát hạch: màu, xáo, seedMoi, chấm nhãn */
const shC = thuSatHach('chua');
const shM = thuSatHach('mot_phan');
const shX = thuSatHach('xong');
gan(shC.vTong, 1.70);
gan(shM.vTong, 1.70);
gan(shX.vTong, 1.70);
assert.equal(shC.mauHex, '#1e2550');
assert.equal(shC.mauTen, 'xanh tím đậm');
assert.equal(shM.mauHex, '#7d3966');
assert.equal(shM.mauTen, 'tím đỏ');
assert.equal(shX.mauHex, '#d4b46a');
assert.equal(shX.mauTen, 'vàng nâu nhạt');
assert.deepEqual(xao(2), xao(3)); /* không quay vòng đều */
assert.notDeepEqual(xao(seedMoi(2)), xao(2));
const d4 = xao(4);
assert.deepEqual(kiemNhan(d4, 4), { dung: 3, trung: false, dat: true });
assert.equal(kiemNhan({ X: d4.Y, Y: d4.X, Z: d4.Z }, 4).dat, false);
const ktTrung = kiemNhan({ X: d4.X, Y: d4.X, Z: d4.Z }, 4);
assert.equal(ktTrung.trung, true);
assert.equal(ktTrung.dat, false);

/* 10. Điều kiện mở bước 5 (cặp cùng nhiệt độ, khác thời gian) */
assert.equal(datDieuKienB2([
  { nhiet: 60, tg: 4, matXanhTim: false },
  { nhiet: 95, tg: 16, matXanhTim: true },
]), false); /* khác cả nhiệt độ lẫn thời gian -> chưa đạt */
assert.equal(datDieuKienB2([
  { nhiet: 80, tg: 4, matXanhTim: false },
  { nhiet: 80, tg: 16, matXanhTim: true },
]), true);

console.log('CHEM12-15 model.test.mjs: ĐẠT');
