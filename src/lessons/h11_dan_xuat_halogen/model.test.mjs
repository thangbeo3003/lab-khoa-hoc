/* Kiểm thử mô hình CHEM11-36 · Thuỷ phân bromoethane và nhận biết ion bromide. */

import {
  GIOT_ML, V_MAU_ML, V_B1_GOC_ML, C_MAU, GIOT_NAOH_B1, GIOT_NAOH, GIOT_HNO3, GIOT_AG_B3, GIOT_AG_B4,
  M_C2H5BR, M_AGBR, PPT_K_MAX,
  theTichB1, theTichB3, thuyPhan, thuAgNO3, thuMauSatHach, seedPhien, xao, kiemNhan,
} from './model.js';

let fail = 0;
const ok = (name, cond, info = '') => {
  console.log((cond ? 'đạt  ' : 'HỎNG ') + name + (info ? '  ' + info : ''));
  if (!cond) fail += 1;
};
const near = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;

/* 1. Khối lượng mol khớp chem/formula.js */
ok('khối lượng mol C₂H₅Br và AgBr khớp công thức', near(M_C2H5BR, 108.966, 1e-3) && near(M_AGBR, 187.772, 1e-3), `${M_C2H5BR.toFixed(3)} · ${M_AGBR.toFixed(3)}`);

/* 2. Đối chứng chưa ngâm (phut = 0) */
{
  const b1 = thuyPhan(0);
  const b2 = thuAgNO3(b1, GIOT_HNO3, GIOT_AG_B3);
  ok('đối chứng phut = 0: chưa thuỷ phân, NaOH còn nguyên 0,30 mmol', b1.h === 0 && b1.brMmol === 0 && near(b1.naohCon, 0.30));
  ok('đối chứng phut = 0: trung hoà đủ (0,35 mmol HNO₃ >= 0,30 mmol NaOH), không kết tủa', b2.daTrungHoa === true && b2.coKetTua === false && b2.agbrMg === 0 && b2.pptK === 0);
}

/* 3. Ba mức thời gian ngâm 1 · 2 · 4 phút */
{
  const b1 = thuyPhan(1);
  const b2 = thuAgNO3(b1);
  ok('ngâm 1 phút: h = 0,50, brMmol = 0,020, naohCon = 0,28 mmol', near(b1.h, 0.5) && near(b1.brMmol, 0.020) && near(b1.naohCon, 0.28));
  ok('ngâm 1 phút: AgBr = 0,020 mmol ≈ 3,76 mg, pptK = 0,45', b2.daTrungHoa && b2.coKetTua && near(b2.agbrMmol, 0.020) && near(b2.agbrMg, 3.75544, 1e-3) && near(b2.pptK, 0.45), `${b2.agbrMg.toFixed(2)} mg`);
}
{
  const b1 = thuyPhan(2);
  const b2 = thuAgNO3(b1);
  ok('ngâm 2 phút: h = 0,75, brMmol = 0,030, naohCon = 0,27 mmol', near(b1.h, 0.75) && near(b1.brMmol, 0.030) && near(b1.naohCon, 0.27));
  ok('ngâm 2 phút: AgBr = 0,030 mmol ≈ 5,63 mg, pptK = 0,675', b2.daTrungHoa && b2.coKetTua && near(b2.agbrMmol, 0.030) && near(b2.agbrMg, 5.63316, 1e-3) && near(b2.pptK, 0.675), `${b2.agbrMg.toFixed(2)} mg`);
}
{
  const b1 = thuyPhan(4);
  const b2 = thuAgNO3(b1);
  ok('ngâm 4 phút: h = 0,9375, brMmol = 0,0375, naohCon = 0,2625 mmol', near(b1.h, 0.9375) && near(b1.brMmol, 0.0375) && near(b1.naohCon, 0.2625));
  ok('ngâm 4 phút: AgBr = 0,0375 mmol ≈ 7,04 mg, pptK = 0,84375', b2.daTrungHoa && b2.coKetTua && near(b2.agbrMmol, 0.0375) && near(b2.agbrMg, 7.04145, 1e-3) && near(b2.pptK, 0.84375) && b2.pptK <= PPT_K_MAX, `${b2.agbrMg.toFixed(2)} mg`);
}

/* 4. Chưa đủ acid trung hoà (2 giọt HNO₃ = 0,10 mmol < 0,27 mmol NaOH dư) */
{
  const b1 = thuyPhan(2);
  const thieuAcid = thuAgNO3(b1, 2, GIOT_AG_B3);
  ok('chưa trung hoà hết kiềm dư (2 giọt HNO₃): daTrungHoa === false', thieuAcid.daTrungHoa === false && thieuAcid.agbrMmol === 0);
}

/* 5. Ống gốc B1 (2 mL + 12 giọt NaOH) khớp gấp đôi một phần mẫu trích sang B2 (1 mL + 6 giọt NaOH) và bảo toàn mol (S24, KT4) */
{
  ok('ống gốc B1: theTichB1(false) = 2 mL, theTichB1(true) = 2,6 mL = 2 × phần trích đầu theTichB3',
    near(theTichB1(false), 2.0) && near(theTichB1(true), 2.6) && near(theTichB1(true), 2 * theTichB3(false, false)));
  let khopGoc = true;
  for (const phut of [0, 1, 2, 4]) {
    const phan = thuyPhan(phut);
    const goc = thuyPhan(phut, V_B1_GOC_ML * C_MAU, GIOT_NAOH_B1);
    if (!near(goc.naohDau, 0.60)
      || !near(goc.brMmol, 2 * phan.brMmol)
      || !near(goc.naohCon, 2 * phan.naohCon)
      || !near(goc.c2h5brCon, 2 * phan.c2h5brCon)) {
      khopGoc = false;
    }
  }
  ok('ống gốc B1 (2 mL + 12 giọt = 0,60 mmol NaOH) gấp đúng 2 lần phần trích 1 mL ở mọi mức thời gian', khopGoc);
}
MUC_TEST: {
  for (const phut of [0, 1, 2, 4]) {
    const b1 = thuyPhan(phut);
    if (!near(b1.c2h5brCon + b1.brMmol, V_MAU_ML * C_MAU) || !near(b1.naohCon + b1.brMmol, GIOT_NAOH * GIOT_ML * 1.0)) {
      ok(`bảo toàn mol ở ${phut} phút`, false);
      break MUC_TEST;
    }
  }
  ok('bảo toàn mol C₂H₅Br và NaOH ở mọi mức thời gian ngâm', true);
}

/* 6. Sát hạch: mẫu mất nhãn ở 25 °C và xáo đề không xen kẽ đều */
{
  const mNaBr = thuMauSatHach('NaBr', GIOT_AG_B4);
  const mDx = thuMauSatHach('C2H5Br', GIOT_AG_B4);
  ok('Sát hạch NaBr + 5 giọt AgNO₃: 0,025 mmol AgBr ≈ 4,69 mg, pptK = 0,5625', mNaBr.coKetTua && near(mNaBr.agbrMmol, 0.025) && near(mNaBr.agbrMg, 4.6943, 1e-3) && near(mNaBr.pptK, 0.5625), `${mNaBr.agbrMg.toFixed(2)} mg`);
  ok('Sát hạch C₂H₅Br + 5 giọt AgNO₃ ở 25 °C: không kết tủa (0 mg)', !mDx.coKetTua && mDx.agbrMmol === 0 && mDx.agbrMg === 0 && mDx.pptK === 0);

  const s1 = xao(1), s2 = xao(2), s3 = xao(3), s4 = xao(4);
  ok('xao(seed) đủ hai chất, tất định và không xen kẽ chẵn lẻ đều',
    s1.X !== s1.Y && s2.X !== s2.Y
    && JSON.stringify(s1) !== JSON.stringify(s2)
    && JSON.stringify(s2) === JSON.stringify(s3)
    && JSON.stringify(s3) !== JSON.stringify(s4));
  ok('seedPhien khác 1 cố định', seedPhien(123456) > 1 && seedPhien(100) !== seedPhien(200));
  ok('kiemNhan: đúng cả hai cho dat === true; đảo chỗ cho dung === 0; gán trùng báo trung === true',
    kiemNhan(s4, 4).dat === true
    && kiemNhan({ X: s4.Y, Y: s4.X }, 4).dat === false
    && kiemNhan({ X: 'C₂H₅Br', Y: 'C2H5Br' }, 4).trung === true);
}

console.log(fail ? `HỎNG ${fail} phép` : 'ĐẠT: tất cả kiểm thử mô hình CHEM11-36');
process.exit(fail ? 1 : 0);
