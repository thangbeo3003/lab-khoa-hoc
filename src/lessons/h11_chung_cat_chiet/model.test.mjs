/* Kiểm thử đơn vị cho model.js của bài CHEM11-05 (chạy bằng node). */

import assert from 'node:assert/strict';
import {
  M_H2O,
  M_ETOH,
  M_HEX,
  M_CAR,
  V0_CAT,
  D_ETOH,
  KD_CAR,
  MAU_A,
  MAU_B,
  MUC_TIEU_CHIET,
  WASTE_CAT_ML,
  WASTE_CHIET_ML,
  PHAN_TRAM_TT_AZ,
  mauLop,
  moPhongChungCat,
  trangThaiCatTai,
  chietNhieuLan,
  mucTieu,
  seedMoi,
  datDichChiet,
} from './model.js';

const gan = (a, b, eps = 0.05) => Math.abs(a - b) <= eps;

/* 1. Khối lượng mol và hàm màu theo nồng độ thực g/L */
assert.ok(gan(M_H2O, 18.015, 0.002), `M_H2O = ${M_H2O}`);
assert.ok(gan(M_ETOH, 46.069, 0.002), `M_ETOH = ${M_ETOH}`);
assert.ok(gan(M_HEX, 86.178, 0.002), `M_HEX = ${M_HEX}`);
assert.ok(gan(M_CAR, 536.888, 0.005), `M_CAR = ${M_CAR}`);

const nEtoh25 = ((12.5 * D_ETOH) / M_ETOH) * 1000;
assert.ok(gan(nEtoh25, 214.08, 0.05), `n_etoh(25%) = ${nEtoh25}`);
const nCarA = (MAU_A.m0 / M_CAR) * 1000;
assert.ok(gan(nCarA, 7.45, 0.02), `n_car(A) = ${nCarA} µmol`);

assert.equal(mauLop(0), '#dcecf5');
assert.equal(mauLop(0.100), '#efab41');
assert.equal(mauLop(0.160), '#e6862a');
assert.equal(mauLop(0.250), '#e06d1b');

/* Độ đậm (khoảng cách màu RGB so với nước trong #dcecf5) tăng đơn điệu theo nồng độ g/L */
const doDam = (hex) => {
  const r = Number.parseInt(hex.slice(1, 3), 16);
  const g = Number.parseInt(hex.slice(3, 5), 16);
  const b = Number.parseInt(hex.slice(5, 7), 16);
  return (0xec - g) + (0xf5 - b) + Math.abs(r - 0xdc) * 0.2;
};
const dsC = [0, 0.016, 0.025, 0.040, 0.080, 0.100, 0.150, 0.160, 0.168, 0.200];
for (let i = 1; i < dsC.length; i++) {
  assert.ok(doDam(mauLop(dsC[i])) > doDam(mauLop(dsC[i - 1])), `Độ đậm tại ${dsC[i]} phải lớn hơn ${dsC[i - 1]}`);
}

/* 2. Mô phỏng chưng cất thường C₂H₅OH – H₂O */
const cat25Bac = moPhongChungCat(25, 'bac_dau');
assert.ok(gan(cat25Bac.tSoiDau, 79.6, 0.15), `tSoiDau 25% = ${cat25Bac.tSoiDau}`);
assert.ok(gan(cat25Bac.tKetThuc, 71.5, 0.51), `tKetThuc 25% bac_dau = ${cat25Bac.tKetThuc}`);
assert.ok(gan(cat25Bac.vCat, 13.21, 0.12), `vCat 25% bac_dau = ${cat25Bac.vCat}`);
assert.ok(gan(cat25Bac.pctCat, 70.9, 0.3), `pctCat 25% bac_dau = ${cat25Bac.pctCat}`);
assert.ok(gan(cat25Bac.vCon, 36.79, 0.12), `vCon 25% bac_dau = ${cat25Bac.vCon}`);
assert.ok(gan(cat25Bac.pctCon, 8.5, 0.2), `pctCon 25% bac_dau = ${cat25Bac.pctCon}`);
assert.ok(gan(cat25Bac.nH2OCat, 213.16, 1.5), `nH2OCat 25% bac_dau = ${cat25Bac.nH2OCat}`);
assert.ok(gan(cat25Bac.vCat + cat25Bac.vCon, V0_CAT, 1e-6), 'Bảo toàn tổng thể tích 50,0 mL');
assert.ok(gan(cat25Bac.nEtohCat + cat25Bac.nEtohCon, cat25Bac.nEtohDau, 1e-6), 'Bảo toàn số mol C₂H₅OH');

const cat25Qua = moPhongChungCat(25, 'qua_bac');
assert.ok(gan(cat25Qua.tKetThuc, 123.0, 0.51), `tKetThuc 25% qua_bac = ${cat25Qua.tKetThuc}`);
assert.ok(gan(cat25Qua.vCat, 23.69, 0.15), `vCat 25% qua_bac = ${cat25Qua.vCat}`);
assert.ok(gan(cat25Qua.pctCat, 52.4, 0.3), `pctCat 25% qua_bac = ${cat25Qua.pctCat}`);
assert.ok(cat25Qua.pctCat < cat25Bac.pctCat, 'Đun qua bậc sang 99 °C làm loãng độ cồn dịch cất');
assert.ok(gan(cat25Qua.nH2OCat, 624.24, 2.0), `nH2OCat 25% qua_bac = ${cat25Qua.nH2OCat}`);

const cat50Bac = moPhongChungCat(50, 'bac_dau');
assert.ok(gan(cat50Bac.tSoiDau, 78.4, 0.15), `tSoiDau 50% = ${cat50Bac.tSoiDau}`);
assert.ok(gan(cat50Bac.tKetThuc, 106.5, 0.51), `tKetThuc 50% bac_dau = ${cat50Bac.tKetThuc}`);
assert.ok(gan(cat50Bac.vCat, 28.41, 0.15), `vCat 50% bac_dau = ${cat50Bac.vCat}`);
assert.ok(gan(cat50Bac.pctCat, 81.4, 0.3), `pctCat 50% bac_dau = ${cat50Bac.pctCat}`);
assert.ok(cat50Bac.pctCat < PHAN_TRAM_TT_AZ, 'Chưng cất thường không vượt giới hạn đẳng phí');

const cat50Qua = moPhongChungCat(50, 'qua_bac');
assert.ok(gan(cat50Qua.tKetThuc, 136.5, 0.51), `tKetThuc 50% qua_bac = ${cat50Qua.tKetThuc}`);
assert.ok(gan(cat50Qua.vCat, 34.54, 0.15), `vCat 50% qua_bac = ${cat50Qua.vCat}`);
assert.ok(gan(cat50Qua.pctCat, 72.2, 0.3), `pctCat 50% qua_bac = ${cat50Qua.pctCat}`);

const stGiua = trangThaiCatTai(cat25Bac, 45);
assert.ok(stGiua.dangSoi && !stGiua.xong && stGiua.vCat > 0 && stGiua.temp > 78);

/* 3. Chiết lỏng – lỏng ở bước 3 (mẫu A: 40,0 mL, 4,00 mg, K_D = 6,0) */
const ch3Mot = chietNhieuLan(MAU_A.vNuoc, MAU_A.m0, 20, 1);
assert.ok(gan(ch3Mot.hieuSuat, 75.0, 1e-6));
assert.ok(gan(ch3Mot.mChiet, 3.00, 1e-6));
assert.ok(gan(ch3Mot.mCon, 1.00, 1e-6));
assert.ok(gan(ch3Mot.cHexGop / ch3Mot.cNuoc, KD_CAR, 1e-6), 'Tỉ số nồng độ cân bằng đúng K_D = 6,0');

const ch3Hai = chietNhieuLan(MAU_A.vNuoc, MAU_A.m0, 10, 2);
assert.ok(gan(ch3Hai.chuKi[0].hieuSuat, 60.0, 1e-6));
assert.ok(gan(ch3Hai.chuKi[0].mChietGop, 2.40, 1e-6));
assert.ok(gan(ch3Hai.hieuSuat, 84.0, 1e-6));
assert.ok(gan(ch3Hai.mChiet, 3.36, 1e-6));
assert.ok(gan(ch3Hai.mCon, 0.64, 1e-6));
assert.ok(ch3Hai.hieuSuat > ch3Mot.hieuSuat, 'Chiết 2 × 10 mL đạt hiệu suất cao hơn 1 × 20 mL');

/* 4. Sát hạch bước 4 (mẫu B: 30,0 mL, 4,80 mg, K_D = 6,0) và sức chứa cốc thải */
const b4_10_1 = chietNhieuLan(MAU_B.vNuoc, MAU_B.m0, 10, 1);
const b4_20_1 = chietNhieuLan(MAU_B.vNuoc, MAU_B.m0, 20, 1);
const b4_10_2 = chietNhieuLan(MAU_B.vNuoc, MAU_B.m0, 10, 2);
const b4_20_2 = chietNhieuLan(MAU_B.vNuoc, MAU_B.m0, 20, 2);

assert.ok(gan(b4_10_1.hieuSuat, 66.67, 0.02) && gan(b4_10_1.mChiet, 3.20, 0.01));
assert.ok(gan(b4_20_1.hieuSuat, 80.00, 0.01) && gan(b4_20_1.mChiet, 3.84, 0.01));
assert.ok(gan(b4_10_2.hieuSuat, 88.89, 0.02) && gan(b4_10_2.mChiet, 4.27, 0.01));
assert.ok(gan(b4_20_2.hieuSuat, 96.00, 0.01) && gan(b4_20_2.mChiet, 4.61, 0.01));

assert.deepEqual(MUC_TIEU_CHIET.map((mt) => datDichChiet(b4_10_1.hieuSuat, mt)), [true, false, false]);
assert.deepEqual(MUC_TIEU_CHIET.map((mt) => datDichChiet(b4_20_1.hieuSuat, mt)), [false, true, false]);
assert.deepEqual(MUC_TIEU_CHIET.map((mt) => datDichChiet(b4_10_2.hieuSuat, mt)), [false, false, true]);
assert.deepEqual(MUC_TIEU_CHIET.map((mt) => datDichChiet(b4_20_2.hieuSuat, mt)), [false, false, false]);

for (let s = 1; s <= 30; s++) {
  const moi = seedMoi(s);
  assert.notEqual(mucTieu(moi).id, mucTieu(s).id, `seedMoi(${s}) phải đổi sang khoảng mục tiêu khác`);
}

assert.equal(7 * V0_CAT, WASTE_CAT_ML);
assert.ok(2 * 60 + 9 * 70 < WASTE_CHIET_ML);

console.log('ĐẠT model.test.mjs · CHEM11-05');
