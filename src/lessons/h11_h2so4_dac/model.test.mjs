// Kiểm thử mô hình hoá học bài CHEM11-03 (chạy bằng node, không cần trình duyệt).
import assert from 'node:assert/strict';
import { equation, molarMass } from '../../chem/formula.js';
import {
  M_H2SO4, M_SACC, M_BASO4, CAP_COC, CAP_COC_DUONG,
  phaLoang, thanHoa, dongAcid, thuSulfate,
  xaoIdx, xao, nextSeed, kiemNhan, thuMauAn,
  V_MAU_SO4, C_MAU_SO4, GIOT_BA_SO4, C_BACL2, GIOT_HCL_SO4,
  V_MAU_SAT, C_MAU_SAT, GIOT_BA_SAT,
} from './model.js';

const gan = (a, b, eps = 0.05, msg = '') => assert.ok(Math.abs(a - b) <= eps, `${msg}: ${a} !== ${b} (±${eps})`);

// 1. Cân bằng phương trình và khối lượng mol từ formula.js
assert.equal(equation(['C12H22O11'], ['C', 'H2O']).text, 'C₁₂H₂₂O₁₁ → 12C + 11H₂O');
assert.equal(equation(['C', 'H2SO4'], ['CO2', 'SO2', 'H2O'], { CO2: '↑', SO2: '↑' }).text, 'C + 2H₂SO₄ → CO₂↑ + 2SO₂↑ + 2H₂O');
assert.equal(equation(['Cu', 'H2SO4'], ['CuSO4', 'SO2', 'H2O'], { SO2: '↑' }).text, 'Cu + 2H₂SO₄ → CuSO₄ + SO₂↑ + 2H₂O');
assert.equal(equation([{ f: 'Ba', q: 2 }, { f: 'SO4', q: -2 }], ['BaSO4'], { BaSO4: '↓' }).text, 'Ba²⁺ + SO₄²⁻ → BaSO₄↓');
gan(molarMass('H2SO4'), 98.072, 0.002, 'M(H2SO4)');
gan(M_H2SO4, 98.072, 0.002, 'M_H2SO4');
gan(M_SACC, 342.297, 0.002, 'M(C12H22O11)');
gan(M_BASO4, 233.383, 0.002, 'M(BaSO4)');

// 2. Bàn pha (pha loãng đúng và mô phỏng sai)
const p0 = phaLoang('dung', 0);
gan(p0.T, 25.0, 1e-6, 'pha dung t=0');
const p30 = phaLoang('dung', 30);
gan(p30.T, 60.66, 0.02, 'pha dung t=30 T');
gan(p30.tMat, 60.66, 0.02, 'pha dung t=30 tMat');
gan(p30.dT, 35.66, 0.02, 'pha dung t=30 dT');
gan(p30.cPct, 15.23, 0.02, 'pha dung C%');
assert.equal(p30.nguyHiem, false);

const ps05 = phaLoang('sai', 0.5);
gan(ps05.tMat, 66.5, 0.1, 'pha sai t=0.5 tMat');
assert.equal(ps05.nguyHiem, false);

const ps1 = phaLoang('sai', 1);
gan(ps1.tMat, 108.0, 0.01, 'pha sai t=1 tMat');
gan(ps1.T, 26.4, 0.02, 'pha sai t=1 T khoi');
assert.equal(ps1.nguyHiem, true);
assert.equal(ps1.soiBong, true);

const ps5 = phaLoang('sai', 5);
gan(ps5.T, 32.0, 0.01, 'pha sai t=5 T khoi');
gan(ps5.tMat, 108.0, 0.01, 'pha sai t=5 tMat');
gan(ps5.dTLyThuyet, 126.4, 0.2, 'pha sai dT ly thuyet');
assert.equal(ps5.nguyHiem, true);

// 3. Bàn duong (than hoá đường saccharose)
assert.equal(CAP_COC, 250);
assert.equal(CAP_COC_DUONG, 500);
assert.equal(thanHoa(10, 120).kThan, 0);
assert.equal(thanHoa(70, 120).kThan, 0);
const d98 = thanHoa(98, 120);
assert.equal(d98.kThan, 1);
gan(d98.nSo2Mmol, 35.06, 0.05, 'duong 98% SO2 mmol');

// 4. Bàn cu (Cu + H₂SO₄ đặc nóng)
assert.equal(dongAcid(98, 25, 60).vSo2Ml, 0);
assert.equal(dongAcid(10, 95, 60).vSo2Ml, 0);
const cu95 = dongAcid(98, 95, 60);
gan(cu95.alpha, 0.70, 1e-6, 'Cu 95C alpha');
gan(cu95.vSo2Ml, 27.31, 0.05, 'Cu 95C SO2 mL');
gan(cu95.mCuConG, 0.030, 0.001, 'Cu 95C con lai g');
const cu120 = dongAcid(98, 120, 60);
gan(cu120.alpha, 1.00, 1e-6, 'Cu 120C alpha');
gan(cu120.vSo2Ml, 39.01, 0.05, 'Cu 120C SO2 mL');
gan(cu120.mCuConG, 0, 1e-6, 'Cu 120C tan het');

// 5. Bàn so4 (nhận biết SO₄²⁻)
const sNaCl = thuSulfate('NaCl', V_MAU_SO4, C_MAU_SO4, GIOT_BA_SO4, C_BACL2, GIOT_HCL_SO4);
assert.equal(sNaCl.mBaSo4Mg, 0);
assert.equal(sNaCl.coTua, false);
const sH2SO4 = thuSulfate('H2SO4', V_MAU_SO4, C_MAU_SO4, GIOT_BA_SO4, C_BACL2, GIOT_HCL_SO4);
gan(sH2SO4.mBaSo4Mg, 46.68, 0.05, 'so4 H2SO4 BaSO4 mg');
assert.equal(sH2SO4.tanTrongHcl, false);
const sNa2SO4 = thuSulfate('Na2SO4', V_MAU_SO4, C_MAU_SO4, GIOT_BA_SO4, C_BACL2, GIOT_HCL_SO4);
gan(sNa2SO4.mBaSo4Mg, 46.68, 0.05, 'so4 Na2SO4 BaSO4 mg');
assert.equal(sNa2SO4.tanTrongHcl, false);

// 6. Bàn sat (Sát hạch 3 mẫu ẩn theo seed)
const satBa = thuSulfate('H2SO4', V_MAU_SAT, C_MAU_SAT, GIOT_BA_SAT, C_BACL2, 0);
gan(satBa.mBaSo4Mg, 70.01, 0.05, 'sat BaSO4 mg');
const mAcid = thuMauAn('H2SO4', true, true);
gan(mAcid.pH, 0.59, 0.02, 'sat H2SO4 pH sau BaCl2');
assert.equal(mAcid.mauQuy, 'đỏ');
assert.equal(mAcid.coTua, true);
const mMuoi = thuMauAn('Na2SO4', true, true);
assert.equal(mMuoi.mauQuy, 'tím');
assert.equal(mMuoi.coTua, true);
const mCl = thuMauAn('NaCl', true, true);
assert.equal(mCl.mauQuy, 'tím');
assert.equal(mCl.coTua, false);

assert.equal(xaoIdx(1), 3);
assert.equal(xaoIdx(2), 1);
assert.equal(xaoIdx(3), 1);
for (let s = 1; s <= 20; s += 1) {
  assert.notEqual(xaoIdx(nextSeed(s)), xaoIdx(s), `nextSeed(${s}) phai doi hoan vi`);
}
const d7 = xao(7);
assert.equal(kiemNhan(d7, 7), true);
assert.equal(kiemNhan({ X: d7.Y, Y: d7.X, Z: d7.Z }, 7), false);

console.log('CHEM11-03 model.test.mjs: TAT CA DAT');
