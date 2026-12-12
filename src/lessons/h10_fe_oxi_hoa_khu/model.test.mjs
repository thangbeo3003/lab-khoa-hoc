/* KIỂM THỬ MÔ HÌNH bài CHEM10-17 · Xác định chất oxi hoá, chất khử: Fe với CuSO₄ và với H₂SO₄ loãng.
   Chạy: node app/src/lessons/h10_fe_oxi_hoa_khu/model.test.mjs */

import assert from 'node:assert/strict';
import {
  EPS, M_FE, M_CU, V_MOL_25, M0_FE_G, N0_FE,
  V_TIEN_HANH, V_SAT_HACH, MUC_CONC_CU, MUC_CONC_AC,
  MUC_TG_TIEN_HANH, MUC_TG_SAT_HACH, DE_SAT_HACH,
  phanUngCuSO4, phanUngH2SO4, mucTieu, datMucTieu, doPhuCu, seedPhien, fmtSo,
} from './model.js';

const gan = (a, b, tol = EPS) => Math.abs(a - b) < tol;

/* 1. Hằng số và lượng Fe ban đầu */
assert.ok(gan(N0_FE, (0.50 / 55.85) * 1000), 'Số mmol đinh Fe 0,50 g phải khớp 0,50 / 55,85 × 1000');
assert.ok(N0_FE > 8.95 && N0_FE < 8.96, 'Đinh Fe ≈ 8,9526 mmol, rất dư ở mọi lượt');

/* 2. Đối chứng không thả đinh Fe (coFe = false) ở cả hai bàn */
{
  const refCu = phanUngCuSO4(0.20, V_TIEN_HANH, 6, false);
  assert.equal(refCu.nPu, 0);
  assert.equal(refCu.mCuMg, 0);
  assert.equal(refCu.nElectron, 0);
  assert.equal(refCu.coatK, 0);
  assert.equal(refCu.hetCu, false);
  assert.ok(gan(refCu.cCuCon, 0.20));
  assert.ok(gan(refCu.cSO4, 0.20));

  const refAc = phanUngH2SO4(0.50, V_TIEN_HANH, 6, false);
  assert.equal(refAc.nPu, 0);
  assert.equal(refAc.vH2Ml, 0);
  assert.equal(refAc.nElectron, 0);
  assert.equal(refAc.dangSui, false);
  assert.ok(gan(refAc.cHPlusCon, 1.00));
  assert.ok(gan(refAc.cSO4, 0.50));
}

/* 3. Bước 2 Tiến hành trên bàn cuso4 (V = 3,0 mL) */
{
  const c10t3 = phanUngCuSO4(0.10, 3.0, 3, true);
  assert.ok(gan(c10t3.nCu0, 0.300));
  assert.ok(gan(c10t3.nPu, 0.150));
  assert.ok(gan(c10t3.nElectron, 0.300));
  assert.ok(gan(c10t3.mCuMg, 0.150 * M_CU)); /* 9,5325 mg -> 9,53 mg */
  assert.ok(gan(c10t3.cCuCon, 0.050));
  assert.ok(gan(c10t3.cSO4, 0.10));
  assert.equal(c10t3.hetCu, false);

  const c10t6 = phanUngCuSO4(0.10, 3.0, 6, true);
  assert.ok(gan(c10t6.nPu, 0.300));
  assert.ok(gan(c10t6.nElectron, 0.600));
  assert.ok(gan(c10t6.mCuMg, 19.065)); /* hiển thị 19,07 mg */
  assert.ok(gan(c10t6.cCuCon, 0));
  assert.ok(gan(c10t6.cFe2, 0.10));
  assert.ok(gan(c10t6.cSO4, 0.10));
  assert.equal(c10t6.hetCu, true);

  const c20t3 = phanUngCuSO4(0.20, 3.0, 3, true);
  assert.ok(gan(c20t3.nPu, 0.300));
  assert.ok(gan(c20t3.mCuMg, 19.065));
  assert.ok(gan(c20t3.cCuCon, 0.100));
  assert.equal(c20t3.hetCu, false);

  const c20t6 = phanUngCuSO4(0.20, 3.0, 6, true);
  assert.ok(gan(c20t6.nPu, 0.600));
  assert.ok(gan(c20t6.nElectron, 1.200));
  assert.ok(gan(c20t6.mCuMg, 38.13));
  assert.ok(gan(c20t6.cCuCon, 0));
  assert.ok(gan(c20t6.cSO4, 0.20));
  assert.equal(c20t6.hetCu, true);
  assert.ok(c20t6.conFe > 8.35, 'Fe vẫn còn dư rất nhiều sau khi hết Cu²⁺');
}

/* 4. Bước 3 Tiến hành trên bàn h2so4 (V = 3,0 mL) */
{
  const a25t3 = phanUngH2SO4(0.25, 3.0, 3, true);
  assert.ok(gan(a25t3.nAc0, 0.750));
  assert.ok(gan(a25t3.nPu, 0.300));
  assert.ok(gan(a25t3.nElectron, 0.600));
  assert.ok(gan(a25t3.vH2Ml, 0.300 * V_MOL_25)); /* 7,437 mL -> 7,44 mL */
  assert.ok(gan(a25t3.cHPlusCon, 0.300));
  assert.ok(gan(a25t3.cSO4, 0.25));
  assert.equal(a25t3.dangSui, true);

  const a25t6 = phanUngH2SO4(0.25, 3.0, 6, true);
  assert.ok(gan(a25t6.nPu, 0.600));
  assert.ok(gan(a25t6.vH2Ml, 14.874)); /* hiển thị 14,87 mL */
  assert.ok(gan(a25t6.cHPlusCon, 0.100));

  const a50t3 = phanUngH2SO4(0.50, 3.0, 3, true);
  assert.ok(gan(a50t3.nPu, 0.600));
  assert.ok(gan(a50t3.vH2Ml, 14.874));
  assert.ok(gan(a50t3.cHPlusCon, 0.600));

  const a50t6 = phanUngH2SO4(0.50, 3.0, 6, true);
  assert.ok(gan(a50t6.nAc0, 1.500));
  assert.ok(gan(a50t6.nPu, 1.200));
  assert.ok(gan(a50t6.nElectron, 2.400));
  assert.ok(gan(a50t6.vH2Ml, 29.748)); /* hiển thị 29,75 mL */
  assert.ok(gan(a50t6.cHPlusCon, 0.200));
  assert.ok(gan(a50t6.cSO4, 0.50));
  assert.ok(gan(a50t6.mFeTanMg, 1.200 * M_FE));
}

/* 5. Bước 4 Sát hạch trên bàn cuso4 (V = 4,0 mL, thời gian 2 · 5 · 8 phút) */
{
  const giaTriBuoc2 = MUC_CONC_CU.flatMap((c) => MUC_TG_TIEN_HANH.map((t) => phanUngCuSO4(c, V_TIEN_HANH, t, true).mCuMg));
  const giaTriBuoc4 = [];
  for (const c of MUC_CONC_CU) {
    for (const t of MUC_TG_SAT_HACH) {
      giaTriBuoc4.push(phanUngCuSO4(c, V_SAT_HACH, t, true).mCuMg);
    }
  }
  const mongDoi = [6.355, 15.8875, 25.42, 12.71, 31.775, 50.84];
  assert.equal(giaTriBuoc4.length, 6);
  mongDoi.forEach((m, i) => assert.ok(gan(giaTriBuoc4[i], m), `Tổ hợp thứ ${i} ở bước 4 phải ra ${m} mg`));

  /* Sáu giá trị ở bước 4 đôi một phân biệt và không trùng bất kỳ giá trị nào ở bước 2 (CH6) */
  for (let i = 0; i < giaTriBuoc4.length; i++) {
    for (let j = i + 1; j < giaTriBuoc4.length; j++) {
      assert.ok(!gan(giaTriBuoc4[i], giaTriBuoc4[j], 1e-4), 'Sáu tổ hợp bước 4 phải đôi một khác nhau');
    }
    for (const m2 of giaTriBuoc2) {
      assert.ok(!gan(giaTriBuoc4[i], m2, 1e-4), `Giá trị Sát hạch ${giaTriBuoc4[i]} không được trùng bước 2 (${m2})`);
    }
  }

  /* Hai seed liên tiếp luôn cho hai đề khác nhau, phủ đủ 4 đề, không lặp chu kì bậc 1 */
  const thay = new Set();
  for (let s = 0; s < 32; s++) {
    const a = mucTieu(s);
    const b = mucTieu(s + 1);
    thay.add(a.id);
    assert.notEqual(a.id, b.id, `Hai seed liên tiếp ${s} và ${s + 1} phải khác đề`);
  }
  assert.equal(thay.size, DE_SAT_HACH.length, 'Phải phủ đủ cả 4 đề trong DE_SAT_HACH');

  /* Mỗi đề trong DE_SAT_HACH có đúng 1 trong 6 tổ hợp đạt đích */
  for (let s = 0; s < 16; s++) {
    let soToHopDat = 0;
    for (const c of MUC_CONC_CU) {
      for (const t of MUC_TG_SAT_HACH) {
        if (datMucTieu(c, t, s)) soToHopDat += 1;
      }
    }
    assert.equal(soToHopDat, 1, `Mỗi seed (${s}) chỉ có đúng 1 tổ hợp (conc, tg) đạt đích`);
  }

  const sp = seedPhien();
  assert.ok(Number.isInteger(sp) && sp > 0);
  assert.notEqual(mucTieu(sp).id, mucTieu(sp + 1).id, 'Hai seed lớn liên tiếp từ seedPhien phải khác đề và không tràn ngăn xếp');
  assert.notEqual(mucTieu(99999).id, mucTieu(100000).id);
  assert.equal(doPhuCu(0), 0);
  assert.ok(doPhuCu(9.5325) > 0.5 && doPhuCu(9.5325) < 1);
  assert.equal(doPhuCu(38.13), 1);

  /* Kiểm định dạng làm tròn hiển thị fmtSo khớp từng con số trong đề (tránh nhiễu IEEE-754 tại .xx5) */
  assert.equal(fmtSo(9.5325, 2), '9,53');
  assert.equal(fmtSo(19.065, 2), '19,07');
  assert.equal(fmtSo(38.13, 2), '38,13');
  assert.equal(fmtSo(6.355, 2), '6,36');
  assert.equal(fmtSo(12.71, 2), '12,71');
  assert.equal(fmtSo(15.8875, 2), '15,89');
  assert.equal(fmtSo(25.42, 2), '25,42');
  assert.equal(fmtSo(31.775, 2), '31,78');
  assert.equal(fmtSo(50.84, 2), '50,84');
  assert.equal(fmtSo(7.437, 2), '7,44');
  assert.equal(fmtSo(14.874, 2), '14,87');
  assert.equal(fmtSo(29.748, 2), '29,75');
}

console.log('CHEM10-17 model.test.mjs: ĐẠT toàn bộ phép kiểm thử.');
