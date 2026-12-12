// Kiểm thử mô hình định lượng bài CHEM12-02: Điện phân dung dịch CuSO₄ / NaCl (định luật Faraday).
// Chạy độc lập bằng: node app/src/lessons/h12_dien_phan/model.test.mjs

import assert from 'node:assert/strict';
import { equation } from '../../chem/formula.js';
import {
  M_CU, M_FE, M_O2, M_H2, M_CL2, M_NACL, M_NAOH, M_NACLO, M_CUSO4, M_H2SO4,
  PT_CU_TRO, PT_NACL_MANG, PT_JAVEL_PHU,
  DONG_MA, TG_MA, MUC_TIEU_MA,
  dienPhanCuSO4, dienPhanNaCl, maDong,
  xaoIdx, thuTuLuaChon, mucTieuMa, nextSeed, kiemMa,
} from './model.js';

const gan = (a, b, eps = 0.02) => Math.abs(a - b) <= eps;

// 1. Cân bằng phương trình và khối lượng mol từ formula.js
assert.equal(
  equation(['CuSO4', 'H2O'], ['Cu', 'O2', 'H2SO4'], { O2: '↑' }).text,
  '2CuSO₄ + 2H₂O → 2Cu + O₂↑ + 2H₂SO₄',
);
assert.equal(PT_CU_TRO, '2CuSO₄ + 2H₂O → 2Cu + O₂↑ + 2H₂SO₄');

assert.equal(
  equation(['NaCl', 'H2O'], ['NaOH', 'H2', 'Cl2'], { H2: '↑', Cl2: '↑' }).text,
  '2NaCl + 2H₂O → 2NaOH + H₂↑ + Cl₂↑',
);
assert.equal(PT_NACL_MANG, '2NaCl + 2H₂O → 2NaOH + H₂↑ + Cl₂↑');

assert.equal(
  equation(['Cl2', 'NaOH'], ['NaCl', 'NaClO', 'H2O']).text,
  'Cl₂ + 2NaOH → NaCl + NaClO + H₂O',
);
assert.equal(PT_JAVEL_PHU, 'Cl₂ + 2NaOH → NaCl + NaClO + H₂O');

assert.ok(gan(M_CU, 63.546, 1e-3));
assert.ok(gan(M_FE, 55.845, 1e-3));
assert.ok(gan(M_O2, 31.998, 1e-3));
assert.ok(gan(M_H2, 2.016, 1e-3));
assert.ok(gan(M_CL2, 70.900, 1e-3));
assert.ok(gan(M_NACL, 58.440, 1e-3));
assert.ok(gan(M_NAOH, 39.997, 1e-3));
assert.ok(gan(M_NACLO, 74.439, 1e-3));
assert.ok(gan(M_CUSO4, 159.602, 1e-3));
assert.ok(gan(M_H2SO4, 98.072, 1e-3));

// 2. Bàn faraday: điện phân CuSO₄ với hai điện cực trơ C
assert.equal(dienPhanCuSO4(0, 600, 'C').mCuMg, 0);
assert.equal(dienPhanCuSO4(0, 600, 'C').botAnode, 0);

const f05 = dienPhanCuSO4(0.5, 600, 'C');
assert.ok(gan(f05.mCuMg, 98.79, 0.02));
assert.ok(gan(f05.mCatSauG, 5.0988, 1e-4));
assert.ok(gan(f05.vO2Ml, 19.27, 0.02));

const f10 = dienPhanCuSO4(1.0, 600, 'C');
assert.ok(gan(f10.mCuMg, 197.58, 0.02));
assert.ok(gan(f10.mCatSauG, 5.1976, 1e-4));
assert.ok(gan(f10.vO2Ml, 38.54, 0.02));
assert.ok(gan(f10.cCuConM, 0.1689, 1e-4));

const f20 = dienPhanCuSO4(2.0, 600, 'C');
assert.ok(gan(f20.mCuMg, 395.17, 0.02));
assert.ok(gan(f20.mCuMg, 2 * f10.mCuMg, 1e-6));
assert.ok(gan(f20.mCatSauG, 5.3952, 1e-4));
assert.ok(gan(f20.vO2Ml, 77.08, 0.02));
assert.ok(gan(f20.cCuConM, 0.1378, 1e-4));

const f30 = dienPhanCuSO4(3.0, 600, 'C');
assert.ok(gan(f30.mCuMg, 592.75, 0.02));
assert.equal(f30.mCuMg.toFixed(1).replace('.', ','), '592,7');
assert.ok(gan(f30.mCatSauG, 5.5927, 1e-4));
assert.ok(gan(f30.vO2Ml, 115.62, 0.02));
assert.ok(gan(f30.cCuConM, 0.1067, 1e-4));

const f20Half = dienPhanCuSO4(2.0, 300, 'C');
assert.ok(gan(f20Half.mCuMg, f20.mCuMg / 2, 1e-6));

// 3. Bàn diencuc: đối chiếu anode trơ C với anode tan Cu
const dcCu = dienPhanCuSO4(2.0, 600, 'Cu');
assert.ok(gan(dcCu.mCuMg, 395.17, 0.02));
assert.ok(gan(dcCu.dmAnodeMg, -395.17, 0.02));
assert.ok(gan(dcCu.mAnodeSauG, 7.6048, 1e-4));
assert.equal(dcCu.vO2Ml, 0);
assert.equal(dcCu.botAnode, 0);
assert.equal(dcCu.cCuConM, 0.20);

// 4. Bàn nacl: đối chiếu có màng ngăn và không màng ngăn (nước Javel)
const ncCo = dienPhanNaCl(2.0, 300, true);
assert.ok(gan(ncCo.vH2Ml, 77.08, 0.02));
assert.ok(gan(ncCo.vCl2Ml, 77.08, 0.02));
assert.ok(gan(ncCo.mNaOHMg, 248.7, 0.1));
assert.equal(ncCo.botAnode, 0.8);
assert.equal(ncCo.mauCat, '#e0489a');
assert.equal(ncCo.lanCaBinh, false);
assert.equal(ncCo.taoJavel, false);

const ncKhong = dienPhanNaCl(2.0, 300, false);
assert.ok(gan(ncKhong.vH2Ml, 77.08, 0.02));
assert.equal(ncKhong.vCl2Ml, 0);
assert.ok(gan(ncKhong.mNaClOMg, 231.5, 0.1));
assert.equal(ncKhong.botAnode, 0.1);
assert.equal(ncKhong.mauCat, '#f09ac2');
assert.equal(ncKhong.lanCaBinh, true);
assert.equal(ncKhong.taoJavel, true);

// 5. Bàn ma (Sát hạch): mỗi khoảng mục tiêu chỉ khớp duy nhất 1 tổ hợp trong 18 tổ hợp
const dapAnMongDoi = [
  ['dung', 1.4, 200],
  ['dung', 2.5, 200],
  ['dung', 1.4, 700],
  ['dung', 2.5, 450],
];

for (let idx = 0; idx < MUC_TIEU_MA.length; idx += 1) {
  let seed = 1;
  while (xaoIdx(seed) !== idx) seed += 1;
  assert.deepEqual(mucTieuMa(seed), MUC_TIEU_MA[idx]);

  const trung = [];
  for (const cuc of ['dung', 'nguoc']) {
    for (const d of DONG_MA) {
      for (const tg of TG_MA) {
        if (kiemMa(cuc, d, tg, seed).dat) trung.push([cuc, d, tg]);
      }
    }
  }
  assert.equal(trung.length, 1);
  assert.deepEqual(trung[0], dapAnMongDoi[idx]);
}

// Kẹp ngược cực làm lá Fe bị ăn mòn (Δm < 0)
const maNguoc = maDong('nguoc', 1.4, 200);
assert.ok(maNguoc.dmFeMg < 0);
assert.ok(gan(maNguoc.dmFeMg, -81.03, 0.02));

// Xáo thứ tự lựa chọn và đổi seed không tuần hoàn chẵn lẻ
const cacThuTu = new Set();
for (let s = 1; s <= 30; s += 1) {
  cacThuTu.add(thuTuLuaChon(s).join(','));
  const ns = nextSeed(s);
  assert.ok(ns > s);
  assert.notEqual(xaoIdx(ns), xaoIdx(s));
}
assert.ok(cacThuTu.has('eFe,eCu'));
assert.ok(cacThuTu.has('eCu,eFe'));

const dayIdx = Array.from({ length: 16 }, (_, i) => xaoIdx(i + 1));
const khongChanLeDeu = dayIdx.some((v, i) => i >= 2 && v !== dayIdx[i - 2]);
assert.ok(khongChanLeDeu);

console.log('model.test.mjs CHEM12-02: TẤT CẢ ĐẠT');
