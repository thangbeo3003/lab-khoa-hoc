/* Kiểm thử đơn vị cho mô hình CHEM10-07 (chạy bằng: node app/src/lessons/h10_thomson_rutherford/model.test.mjs).
   Đối chiếu toàn bộ con số kiểm thử trong thiet_ke_bai/CHEM10-07.md mục 7. */
import assert from 'node:assert/strict';
import {
  UA_CHUAN, UA_CAO, N_ALPHA_TH, E_CHUAN_MEV, E_CAO_MEV, E_SH_MEV, N_ALPHA_SH,
  D_KHONG_UM, D_CHUAN_UM, D_GAP_DOI_UM, DO_DAY_SH, R_MAN_MM, NUA_KHE_BAN_TU_MM,
  tinhThomson, tinhRutherford, kichThuocAu,
  xao, seedMoi, chiSoHoanVi, thuSatHach, kiemNhan,
  duBonLuotThomson, keyThomson, duBaLuotRutherford, keyRutherford,
} from './model.js';

const gan = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: thực=${a}, chờ=${b}`);

/* 1. Bàn Thomson: điện trường, đảo cực, tăng điện áp, từ trường và tổ hợp */
{
  const r0 = tinhThomson(UA_CHUAN, 'tat', 'khong');
  assert.equal(r0.yHienMm, 0);
  assert.equal(r0.donYeuTo, true);
  gan(r0.v, 4.1938e7, 1e4, 'vận tốc electron ở 5,0 kV');

  const rE05 = tinhThomson(UA_CHUAN, 'e_05_len', 'khong');
  gan(rE05.yHienMm, 15.0, 1e-6, 'điện trường 0,50 kV bản trên +');
  gan(rE05.yExitMm, 3.0, 1e-6, 'độ lệch mép ra bản tụ 0,50 kV');
  assert.ok(Math.abs(rE05.yExitMm) < NUA_KHE_BAN_TU_MM, 'tia không chạm bản tụ');

  const rE10 = tinhThomson(UA_CHUAN, 'e_10_len', 'khong');
  gan(rE10.yHienMm, 30.0, 1e-6, 'điện trường 1,00 kV lệch gấp đôi 0,50 kV');
  gan(rE10.yExitMm, 6.0, 1e-6, 'mép ra bản tụ 1,00 kV');
  assert.ok(Math.abs(rE10.yExitMm) < NUA_KHE_BAN_TU_MM);

  const rDao = tinhThomson(UA_CHUAN, 'e_05_xuong', 'khong');
  gan(rDao.yHienMm, -15.0, 1e-6, 'đảo cực bản dưới + lệch xuống');

  const rUa10 = tinhThomson(UA_CAO, 'e_05_len', 'khong');
  gan(rUa10.yHienMm, 7.5, 1e-6, 'tăng gấp đôi U_a làm độ lệch giảm một nửa');

  const rMagN = tinhThomson(UA_CHUAN, 'tat', 'co_N');
  gan(rMagN.yHienMm, -18.872, 0.05, 'từ trường 0,50 mT cực N trước lệch xuống');
  assert.equal(rMagN.donYeuTo, true);

  const rMagS = tinhThomson(UA_CHUAN, 'tat', 'co_S');
  gan(rMagS.yHienMm, 18.872, 0.05, 'từ trường 0,50 mT đảo cực S trước lệch lên');

  /* Tổ hợp vượt bán kính màn 45 mm phải kẹp ở biên màn */
  const rKep = tinhThomson(UA_CHUAN, 'e_10_len', 'co_S');
  assert.equal(rKep.donYeuTo, false);
  assert.equal(rKep.chamThanh, true);
  assert.equal(rKep.yHienMm, R_MAN_MM);

  /* Kiểm điều kiện hoàn thành 4 lượt bắt buộc */
  assert.equal(duBonLuotThomson([
    { key: keyThomson(5, 'tat', 'khong') },
    { key: keyThomson(5, 'e_05_len', 'khong') },
    { key: keyThomson(5, 'e_05_xuong', 'khong') },
  ]), false);
  assert.equal(duBonLuotThomson([
    { key: keyThomson(5, 'tat', 'khong') },
    { key: keyThomson(5, 'e_05_len', 'khong') },
    { key: keyThomson(5, 'e_05_xuong', 'khong') },
    { key: keyThomson(5, 'tat', 'co_N') },
  ]), true);
}

/* 2. Bàn Rutherford bước 3: không đặt lá, lá chuẩn 0,4 µm, lá dày gấp đôi 0,8 µm, năng lượng 8,0 MeV */
{
  const r0 = tinhRutherford(D_KHONG_UM, E_CHUAN_MEV, N_ALPHA_TH);
  assert.deepEqual([r0.nThang, r0.nLech, r0.nBat], [80000, 0, 0]);
  assert.equal(r0.nThang + r0.nLech + r0.nBat, N_ALPHA_TH);

  const r04 = tinhRutherford(D_CHUAN_UM, E_CHUAN_MEV, N_ALPHA_TH);
  assert.deepEqual([r04.nThang, r04.nLech, r04.nBat], [78690, 1300, 10]);
  assert.equal(r04.nThang + r04.nLech + r04.nBat, N_ALPHA_TH);

  const r08 = tinhRutherford(D_GAP_DOI_UM, E_CHUAN_MEV, N_ALPHA_TH);
  assert.deepEqual([r08.nThang, r08.nLech, r08.nBat], [77380, 2600, 20]);
  assert.equal(r08.nLech, r04.nLech * 2);
  assert.equal(r08.nBat, r04.nBat * 2);
  assert.equal(r08.nThang + r08.nLech + r08.nBat, N_ALPHA_TH);

  const rE8 = tinhRutherford(D_CHUAN_UM, E_CAO_MEV, N_ALPHA_TH);
  assert.deepEqual([rE8.nThang, rE8.nLech, rE8.nBat], [79488, 508, 4]);
  assert.equal(rE8.nThang + rE8.nLech + rE8.nBat, N_ALPHA_TH);

  assert.equal(duBaLuotRutherford([
    { key: keyRutherford(0, 5) },
    { key: keyRutherford(0.4, 5) },
  ]), false);
  assert.equal(duBaLuotRutherford([
    { key: keyRutherford(0, 5) },
    { key: keyRutherford(0.4, 5) },
    { key: keyRutherford(0.8, 5) },
  ]), true);
}

/* 3. Bàn Rutherford bước 4 Sát hạch (0,2 / 0,6 / 1,2 µm ở 6,0 MeV, 100 000 hạt) và kích thước ¹⁹⁷Au */
{
  const s02 = tinhRutherford(DO_DAY_SH[0], E_SH_MEV, N_ALPHA_SH);
  assert.deepEqual([s02.nThang, s02.nLech, s02.nBat], [99432, 564, 4]);
  const s06 = tinhRutherford(DO_DAY_SH[1], E_SH_MEV, N_ALPHA_SH);
  assert.deepEqual([s06.nThang, s06.nLech, s06.nBat], [98294, 1693, 13]);
  const s12 = tinhRutherford(DO_DAY_SH[2], E_SH_MEV, N_ALPHA_SH);
  assert.deepEqual([s12.nThang, s12.nLech, s12.nBat], [96589, 3385, 26]);

  const au = kichThuocAu();
  gan(au.rHatNhanFm, 7.2733, 0.01, 'bán kính hạt nhân Au');
  gan(au.tiSoBanKinh, 19798.4, 5, 'tỉ số bán kính nguyên tử / hạt nhân Au');
  assert.ok(au.phanTheTich > 1.25e-13 && au.phanTheTich < 1.35e-13, 'phần thể tích hạt nhân Au');

  /* Hoán vị theo seed: đủ 6 hoán vị trong 1..30, seedMoi luôn đổi hoán vị */
  const seen = new Set();
  for (let s = 1; s <= 30; s++) {
    const idx = chiSoHoanVi(s);
    seen.add(idx);
    assert.notEqual(chiSoHoanVi(seedMoi(s)), idx, `seedMoi(${s}) phải đổi hoán vị`);
  }
  assert.equal(seen.size, 6, 'xao(seed) phải sinh đủ cả 6 hoán vị');

  /* Kiểm tra thuSatHach và kiemNhan */
  const bo7 = xao(7);
  const kqX = thuSatHach('X', 7);
  assert.equal(kqX.doDayUm, bo7.X);
  assert.equal(kqX.nTong, N_ALPHA_SH);
  assert.equal(kiemNhan(bo7, 7).dat, true);
  assert.equal(kiemNhan({ X: bo7.Y, Y: bo7.X, Z: bo7.Z }, 7).dat, false);
  const tr = kiemNhan({ X: bo7.X, Y: bo7.X, Z: bo7.Z }, 7);
  assert.equal(tr.trung, true);
  assert.equal(tr.dat, false);
}

console.log('model.test.mjs CHEM10-07: ĐẠT');
