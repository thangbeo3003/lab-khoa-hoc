// Kiểm thử mô hình hoá học bài CHEM12-08: Xà phòng hoá chất béo (chạy bằng node).
import assert from 'node:assert/strict';
import {
  equation,
  M_OIL, M_NAOH, M_SOAP, M_GLY, C_OIL,
  V_OIL_B2, V_OIL_B3, T_B2, T_B3,
  MUC_NAOH_B3, MUC_TG_B3, MUC_TIEU, CH4_LOI,
  heSoNhiet, xaPhongHoa, mauLopTren, opLopTren, duongCong,
  duDieuKienB2, mucTieu, seedMoi, datDich,
} from './model.js';

const gan = (a, b, eps, msg) => assert.ok(
  Math.abs(a - b) <= eps,
  `${msg}: nhận ${a}, kỳ vọng ${b} (±${eps})`,
);

/* 1. Cân bằng phương trình và bảo toàn khối lượng mol (formula.js) */
const eq = equation(['C57H104O6', 'NaOH'], ['C18H33O2Na', 'C3H8O3']);
assert.equal(eq.text, 'C₅₇H₁₀₄O₆ + 3NaOH → 3C₁₈H₃₃O₂Na + C₃H₈O₃');
gan(M_OIL, 885.453, 1e-3, 'M(C57H104O6)');
gan(M_NAOH, 39.997, 1e-3, 'M(NaOH)');
gan(M_SOAP, 304.450, 1e-3, 'M(C18H33O2Na)');
gan(M_GLY, 92.094, 1e-3, 'M(C3H8O3)');
gan(M_OIL + 3 * M_NAOH, 1005.444, 1e-3, 'Tổng khối lượng mol chất đầu');
gan(3 * M_SOAP + M_GLY, 1005.444, 1e-3, 'Tổng khối lượng mol sản phẩm');
gan(M_OIL + 3 * M_NAOH, 3 * M_SOAP + M_GLY, 1e-9, 'Bảo toàn khối lượng mol');
gan(C_OIL, 1.033369, 1e-5, 'C_OIL mmol/mL');
gan(heSoNhiet(85), 1.0, 1e-9, 'fT(85 °C)');
gan(heSoNhiet(75), 0.5, 1e-9, 'fT(75 °C)');
assert.equal(CH4_LOI, 'Chưa đúng. Bấm Làm lại để thử đề mới.');

/* 2. Bước 2 ở 85 °C, V_oil = 10,0 mL, sau khi thêm 20,0 mL NaCl bão hoà */
const dc30 = xaPhongHoa(0, 30, T_B2, V_OIL_B2, true);
gan(dc30.nOil0, 10.3337, 1e-3, 'B2 nOil0');
gan(dc30.nNaOHCan, 31.0011, 1e-3, 'B2 nNaOHCan');
gan(dc30.h, 0.0, 1e-6, 'Đối chứng H');
gan(dc30.mSoapG, 0.0, 1e-6, 'Đối chứng mSoapG');
gan(dc30.vOilCon, 10.0, 1e-6, 'Đối chứng vOilCon');
gan(dc30.vTong, 34.0, 1e-6, 'Đối chứng vTong');
gan(dc30.kLop, 10 / 34, 1e-3, 'Đối chứng kLop ≈ 0,294');
assert.equal(dc30.khongXaPhong, true);
assert.equal(dc30.lopTrang, false);

/* Thiếu NaOH: 2,0 mL NaOH 10 M (20,000 mmol < 31,0011 mmol) */
const th15 = xaPhongHoa(2, 15, T_B2, V_OIL_B2, true);
gan(th15.hMaxPct, 64.51, 1e-2, '2 mL hMaxPct');
gan(th15.h, 42.85, 1e-2, '2 mL · 15 phút H');
gan(th15.nSoap, 13.283, 1e-3, '2 mL · 15 phút nSoap');
gan(th15.mSoapG, 4.044, 1e-2, '2 mL · 15 phút mSoapG');
gan(th15.nNaOHCon, 6.717, 1e-3, '2 mL · 15 phút nNaOHCon');
gan(th15.vOilCon, 5.72, 1e-2, '2 mL · 15 phút vOilCon');

const th30 = xaPhongHoa(2, 30, T_B2, V_OIL_B2, true);
gan(th30.h, 57.24, 1e-2, '2 mL · 30 phút H');
gan(th30.mSoapG, 5.402, 1e-2, '2 mL · 30 phút mSoapG');
gan(th30.vOilCon, 4.28, 1e-2, '2 mL · 30 phút vOilCon');
assert.ok(th30.h < th30.hMaxPct, 'Thiếu NaOH luôn bị chặn dưới trần 64,51 %');

/* Đủ/dư NaOH: 4,0 mL NaOH 10 M (40,000 mmol > 31,0011 mmol) */
const du4_5 = xaPhongHoa(4, 5, T_B2, V_OIL_B2, true);
gan(du4_5.h, 41.88, 1e-2, '4 mL · 5 phút H');
gan(du4_5.mSoapG, 3.952, 1e-2, '4 mL · 5 phút mSoapG');

const du4_15 = xaPhongHoa(4, 15, T_B2, V_OIL_B2, true);
gan(du4_15.h, 80.36, 1e-2, '4 mL · 15 phút H');
gan(du4_15.mSoapG, 7.585, 1e-2, '4 mL · 15 phút mSoapG');
gan(du4_15.nNaOHCon, 15.087, 1e-2, '4 mL · 15 phút nNaOHCon');

const du4_30 = xaPhongHoa(4, 30, T_B2, V_OIL_B2, true);
gan(du4_30.h, 96.14, 1e-2, '4 mL · 30 phút H');
gan(du4_30.nSoap, 29.806, 1e-2, '4 mL · 30 phút nSoap');
gan(du4_30.mSoapG, 9.074, 1e-2, '4 mL · 30 phút mSoapG');
gan(du4_30.mGlyG, 0.915, 1e-2, '4 mL · 30 phút mGlyG');
gan(du4_30.nNaOHCon, 10.194, 1e-2, '4 mL · 30 phút nNaOHCon');
assert.equal(du4_30.lopTrang, true);

/* Dư nhiều NaOH: 6,0 mL NaOH 10 M */
const du6_15 = xaPhongHoa(6, 15, T_B2, V_OIL_B2, true);
gan(du6_15.h, 88.52, 1e-2, '6 mL · 15 phút H');
gan(du6_15.mSoapG, 8.355, 1e-2, '6 mL · 15 phút mSoapG');
assert.equal(du6_15.lopTrang, true);

const du6_30 = xaPhongHoa(6, 30, T_B2, V_OIL_B2, true);
gan(du6_30.h, 98.68, 1e-2, '6 mL · 30 phút H');
gan(du6_30.nSoap, 30.592, 1e-2, '6 mL · 30 phút nSoap');
gan(du6_30.mSoapG, 9.314, 1e-2, '6 mL · 30 phút mSoapG');
gan(du6_30.vTong, 36.0, 1e-6, '6 mL · 30 phút vTong');
gan(du6_30.kLop, 0.285, 1e-2, '6 mL · 30 phút kLop');
assert.ok(du6_30.mSoapG < 9.44, 'Khối lượng xà phòng không vượt trần chất béo 9,44 g');

/* Trước và sau NaCl bão hoà ở 4,0 mL · 30 phút */
const truocNaCl = xaPhongHoa(4, 30, T_B2, V_OIL_B2, false);
gan(truocNaCl.vTong, 14.0, 1e-6, 'Trước NaCl vTong = 14 mL');
assert.equal(truocNaCl.kLop, 0, 'Trước NaCl khi H >= 75 % là khối sệt đồng nhất kLop = 0');
gan(du4_30.vTong, 34.0, 1e-6, 'Sau NaCl vTong = 34 mL');
gan(du4_30.kLop, 0.301, 1e-2, 'Sau NaCl kLop ≈ 0,301');

/* Màu lớp trên và đường cong đồ thị */
assert.equal(mauLopTren(0), '#ecc44b');
assert.equal(mauLopTren(100), '#f4f1e6');
gan(opLopTren(0), 0.88, 1e-6, 'opLopTren(0)');
gan(opLopTren(100), 0.96, 1e-6, 'opLopTren(100)');
const pts = duongCong(4, 30, T_B2, V_OIL_B2, 60);
assert.equal(pts.length, 61);
assert.equal(pts[0][0], 0);
assert.equal(pts[0][1], 0);
gan(pts[60][0], 30, 1e-6, 'duongCong t cuối');
gan(pts[60][1], du4_30.h, 1e-6, 'duongCong H cuối');

/* 3. Kiểm điều kiện hoàn thành bước 2 duDieuKienB2(rows) */
assert.equal(
  duDieuKienB2([{ vNaOH: 0, tg: 30 }, { vNaOH: 2, tg: 15 }, { vNaOH: 6, tg: 15 }, { vNaOH: 6, tg: 5 }]),
  false,
  'Đối chứng 0 mL không có cặp 4 mL cùng thời gian đun phải trả false',
);
assert.equal(
  duDieuKienB2([{ vNaOH: 0, tg: 15 }, { vNaOH: 2, tg: 15 }, { vNaOH: 4, tg: 30 }]),
  false,
  'Thiếu cặp 0 mL - 4 mL cùng thời gian và thiếu cặp cùng NaOH khác thời gian phải trả false',
);
assert.equal(
  duDieuKienB2([{ vNaOH: 0, tg: 15 }, { vNaOH: 2, tg: 15 }, { vNaOH: 4, tg: 15 }, { vNaOH: 4, tg: 30 }]),
  true,
  'Đủ cả 3 cặp điều kiện phải trả true',
);

/* 4. Bước 3 Sát hạch ở 75 °C, V_oil = 12,0 mL: nghiệm duy nhất trên lưới 3 × 3 */
const shThieu = xaPhongHoa(2.5, 35, T_B3, V_OIL_B3, true);
gan(shThieu.nOil0, 12.4004, 1e-3, 'B3 nOil0');
gan(shThieu.nNaOHCan, 37.2013, 1e-3, 'B3 nNaOHCan');
gan(shThieu.hMaxPct, 67.20, 1e-2, 'B3 2,5 mL hMaxPct');
gan(shThieu.h, 48.87, 1e-2, 'B3 2,5 mL · 35 phút H');
gan(shThieu.mSoapG, 5.535, 1e-2, 'B3 2,5 mL · 35 phút mSoapG');

const luoiB3 = [];
for (const v of MUC_NAOH_B3) {
  for (const tg of MUC_TG_B3) {
    luoiB3.push({ v, tg, kq: xaPhongHoa(v, tg, T_B3, V_OIL_B3, true) });
  }
}

const kyVong = [
  { idx: 0, v: 5.0, tg: 20, h: 67.21, mSoapG: 7.612 },
  { idx: 1, v: 8.0, tg: 20, h: 79.03, mSoapG: 8.951 },
  { idx: 2, v: 5.0, tg: 35, h: 85.79, mSoapG: 9.716, kLop: 0.332 },
  { idx: 3, v: 8.0, tg: 35, h: 93.50, mSoapG: 10.590, kLop: 0.307 },
];

for (const kv of kyVong) {
  const mt = MUC_TIEU[kv.idx];
  const trung = luoiB3.filter((x) => datDich(x.kq.h, mt));
  assert.equal(trung.length, 1, `Mục tiêu ${mt.id} (${mt.lo}-${mt.hi} %) phải có đúng 1 cấu hình đạt`);
  assert.equal(trung[0].v, kv.v);
  assert.equal(trung[0].tg, kv.tg);
  gan(trung[0].kq.h, kv.h, 1e-2, `Mục tiêu ${mt.id} H`);
  gan(trung[0].kq.mSoapG, kv.mSoapG, 1e-2, `Mục tiêu ${mt.id} mSoapG`);
  if (kv.kLop != null) gan(trung[0].kq.kLop, kv.kLop, 1e-2, `Mục tiêu ${mt.id} kLop`);

  /* Các cấu hình ngoài khoảng cách biên tối thiểu ≥ 4,79 % */
  for (const x of luoiB3) {
    if (x === trung[0]) continue;
    const cach = x.kq.h < mt.lo ? mt.lo - x.kq.h : x.kq.h - mt.hi;
    assert.ok(cach >= 4.78, `Cấu hình (${x.v}, ${x.tg}) H=${x.kq.h} quá sát biên ${mt.lo}-${mt.hi}`);
  }
}

for (const mt of MUC_TIEU) {
  assert.equal(datDich(shThieu.h, mt), false, 'Mức thiếu kiềm 2,5 mL không đạt mục tiêu nào');
}

/* 5. Kiểm băm mục tiêu theo seed và đổi mục tiêu khi Làm lại */
const tapId = new Set();
let khacMod4 = false;
for (let s = 1; s <= 40; s += 1) {
  const mt = mucTieu(s);
  tapId.add(mt.id);
  if (mt.id !== MUC_TIEU[s % 4].id) khacMod4 = true;
}
assert.equal(tapId.size, 4, 'mucTieu(seed) phải phủ đủ cả 4 mục tiêu A, B, C, D');
assert.equal(khacMod4, true, 'mucTieu(seed) không được chia dư tuần tự seed % 4');

for (let s = 1; s <= 20; s += 1) {
  const s2 = seedMoi(s);
  assert.notEqual(mucTieu(s2).id, mucTieu(s).id, `seedMoi(${s}) phải đổi sang khoảng mục tiêu khác`);
}

console.log('OK: model.test.mjs của CHEM12-08 đạt tất cả kiểm thử.');
