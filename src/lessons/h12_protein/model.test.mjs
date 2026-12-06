/* KIỂM THỬ MÔ HÌNH bài CHEM12-24 · Đông tụ protein và phản ứng màu với nitric acid.
   Chạy độc lập bằng: node app/src/lessons/h12_protein/model.test.mjs */

import assert from 'node:assert/strict';
import {
  DROP_ML, CM_PROTEIN, C_THOM, C_HNO3_DAC,
  V_MAU_TIEN_HANH, V_MAU_SAT_HACH, GIOT_HNO3_BUOC3, GIOT_HNO3_BUOC4,
  WINDOW_NHIET, M_HNO3, M_H2O, DELTA_M_NITRO,
  M_TYROSINE_MAT_XICH, M_NITROTYROSINE_MAT_XICH, PHUONG_TRINH_MAU,
  tDongTu, trangThaiNhiet, thuHno3Dac, seedPhien, xao, kiemNhan,
} from './model.js';

const gan = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `Kỳ vọng ${a} ≈ ${b} (sai số ≤ ${eps})`);

/* 1. Khối lượng mol và cân bằng phương trình mắt xích mẫu từ formula.js */
gan(M_HNO3, 63.012);
gan(M_H2O, 18.015);
gan(DELTA_M_NITRO, 44.997);
gan(M_TYROSINE_MAT_XICH, 163.176);
gan(M_NITROTYROSINE_MAT_XICH, 208.173);
gan(M_NITROTYROSINE_MAT_XICH - M_TYROSINE_MAT_XICH, DELTA_M_NITRO);
assert.equal(PHUONG_TRINH_MAU.text, 'C₉H₉NO₂ + HNO₃ → C₉H₈N₂O₄ + H₂O');

/* 2. Bàn nhiet (bước 2): 2,0 mL dung dịch lòng trắng trứng 2 % (40,0 mg protein) ở 25 °C, 70 °C và 85 °C */
assert.equal(tDongTu(25), null);
assert.equal(tDongTu(70), 60);
assert.equal(tDongTu(85), 30);
gan(tDongTu(70) / tDongTu(85), 2.0);

const s25 = trangThaiNhiet(25, WINDOW_NHIET, V_MAU_TIEN_HANH);
assert.equal(s25.daDongTuHet, false);
gan(s25.mDongTu, 0);
gan(s25.mConTan, 40.0);
gan(s25.pptK, 0);

const s70Nua = trangThaiNhiet(70, 30, V_MAU_TIEN_HANH);
assert.equal(s70Nua.daDongTuHet, false);
gan(s70Nua.p, 0.5);
gan(s70Nua.mDongTu, 20.0);
gan(s70Nua.mConTan, 20.0);
gan(s70Nua.mDongTu + s70Nua.mConTan, 40.0);
gan(s70Nua.pptK, 0.275);

const s70Het = trangThaiNhiet(70, 60, V_MAU_TIEN_HANH);
assert.equal(s70Het.daDongTuHet, true);
gan(s70Het.mDongTu, 40.0);
gan(s70Het.mConTan, 0);
gan(s70Het.pptK, 0.55);

const s85Het = trangThaiNhiet(85, 30, V_MAU_TIEN_HANH);
assert.equal(s85Het.daDongTuHet, true);
gan(s85Het.mDongTu, 40.0);
gan(s85Het.mConTan, 0);
gan(s85Het.pptK, 0.55);

/* 3. Bàn hno3 bước 3: 2,0 mL mẫu + 8 giọt HNO₃ đặc 14 M */
gan(GIOT_HNO3_BUOC3 * DROP_ML * C_HNO3_DAC, 5.60);
gan(V_MAU_TIEN_HANH * C_THOM * 1000, 20.0);
gan(V_MAU_TIEN_HANH * CM_PROTEIN, 40.0);

const b3MoiNho = thuHno3Dac('protein', V_MAU_TIEN_HANH, GIOT_HNO3_BUOC3, 0.4);
assert.equal(b3MoiNho.coKetTuaVang, true);
gan(b3MoiNho.nitroUmol, 8.0);
gan(b3MoiNho.pptK, 0.25);

const b3Prot = thuHno3Dac('protein', V_MAU_TIEN_HANH, GIOT_HNO3_BUOC3, 1);
assert.equal(b3Prot.coKetTuaVang, true);
gan(b3Prot.vTong, 2.40);
gan(b3Prot.hno3DauMmol, 5.60);
gan(b3Prot.thomDauUmol, 20.0);
gan(b3Prot.nitroUmol, 20.0);
gan(b3Prot.hno3ConMmol, 5.58);
gan(b3Prot.nongDoHno3Du, 2.325);
gan(b3Prot.ketTuaMg, 40.89994);
gan(b3Prot.pptK, 0.60);

const b3Nuoc = thuHno3Dac('H2O', V_MAU_TIEN_HANH, GIOT_HNO3_BUOC3, 1);
assert.equal(b3Nuoc.coKetTuaVang, false);
gan(b3Nuoc.vTong, 2.40);
gan(b3Nuoc.hno3DauMmol, 5.60);
gan(b3Nuoc.hno3ConMmol, 5.60);
gan(b3Nuoc.nitroUmol, 0);
gan(b3Nuoc.ketTuaMg, 0);
gan(b3Nuoc.pptK, 0);

/* 4. Bàn hno3 bước 4 Sát hạch: 1,5 mL mẫu + 6 giọt HNO₃ đặc 14 M (khác lượng bước 3 theo CH6) */
const b4Prot = thuHno3Dac('protein', V_MAU_SAT_HACH, GIOT_HNO3_BUOC4, 1);
assert.equal(b4Prot.coKetTuaVang, true);
gan(b4Prot.vTong, 1.80);
gan(b4Prot.hno3DauMmol, 4.20);
gan(b4Prot.thomDauUmol, 15.0);
gan(b4Prot.nitroUmol, 15.0);
gan(b4Prot.hno3ConMmol, 4.185);
gan(b4Prot.nongDoHno3Du, 2.325);
gan(b4Prot.ketTuaMg, 30.674955);
gan(b4Prot.pptK, 0.45);

const b4Nuoc = thuHno3Dac('H2O', V_MAU_SAT_HACH, GIOT_HNO3_BUOC4, 1);
assert.equal(b4Nuoc.coKetTuaVang, false);
gan(b4Nuoc.ketTuaMg, 0);
gan(b4Nuoc.pptK, 0);

/* 5. Xáo đề theo seed và chấm gán nhãn cả cặp (CH1, CH2, CH4) */
assert.ok(seedPhien(1733380000000) >= 100000);
assert.deepEqual(xao(1), xao(2));
assert.notDeepEqual(xao(1), xao(4));

const de4 = xao(4);
const kqDung = kiemNhan(de4, 4);
assert.equal(kqDung.dat, true);
assert.equal(kqDung.dung, 2);
assert.equal(kqDung.trung, false);

const kqNguoc = kiemNhan({ X: de4.Y, Y: de4.X }, 4);
assert.equal(kqNguoc.dat, false);
assert.equal(kqNguoc.dung, 0);
assert.equal(kqNguoc.trung, false);

const kqTrung = kiemNhan({ X: 'protein', Y: 'protein' }, 4);
assert.equal(kqTrung.dat, false);
assert.equal(kqTrung.trung, true);

console.log('model.test.mjs CHEM12-24: ĐẠT mọi phép kiểm thử.');
