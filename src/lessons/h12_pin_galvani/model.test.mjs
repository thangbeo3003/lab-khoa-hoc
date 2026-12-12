// Kiểm thử mô hình tính toán bài CHEM12-01 (Pin Galvani Zn – Cu và pin trái cây).
// Chạy độc lập bằng Node: node --test app/src/lessons/h12_pin_galvani/model.test.mjs

import test from 'node:test';
import assert from 'node:assert/strict';
import { equation } from '../../chem/formula.js';
import {
  F_CONST, THE_CHUAN, V_COC_ML, C_CHUAN_M,
  M_LA_COC_G, M_LA_CHANH_G, R_VON_KE_OHM, V_DICH_CHANH_ML, C_CITRIC_M,
  M_ZN, M_CU, EQ, MUC_TIEU, CH4_LOI,
  sucDienDong, pinChanh, phanUngPin, mucTieu, seedMoi, datDich,
} from './model.js';

test('Cân bằng tự động các phương trình ion của pin Galvani và pin chanh', () => {
  assert.equal(
    equation([{ f: 'Zn' }, { f: 'Cu', q: 2 }], [{ f: 'Zn', q: 2 }, { f: 'Cu' }]).text,
    'Zn + Cu²⁺ → Zn²⁺ + Cu',
  );
  assert.equal(
    equation([{ f: 'Fe' }, { f: 'Ag', q: 1 }], [{ f: 'Fe', q: 2 }, { f: 'Ag' }]).text,
    'Fe + 2Ag⁺ → Fe²⁺ + 2Ag',
  );
  assert.equal(EQ.znCu, 'Zn + Cu²⁺ → Zn²⁺ + Cu');
  assert.equal(EQ.znFe, 'Zn + Fe²⁺ → Zn²⁺ + Fe');
  assert.equal(EQ.chanhSang, 'Zn + 2H⁺ → Zn²⁺ + H₂↑');
  assert.equal(EQ.feCu, 'Fe + Cu²⁺ → Fe²⁺ + Cu');
  assert.equal(EQ.feAg, 'Fe + 2Ag⁺ → Fe²⁺ + 2Ag');
  assert.equal(EQ.znAg, 'Zn + 2Ag⁺ → Zn²⁺ + 2Ag');
});

test('Sức điện động chuẩn pin Galvani hai cốc khi khép mạch và khi hở mạch', () => {
  const kin = sucDienDong('Zn', 'Cu', true, true);
  assert.equal(kin.machKin, true);
  assert.equal(kin.ePin, 1.10);
  assert.equal(kin.chieuThuan, true);

  const thieuCau = sucDienDong('Zn', 'Cu', false, true);
  assert.equal(thieuCau.machKin, false);
  assert.equal(thieuCau.ePin, 0);

  const thieuDay = sucDienDong('Zn', 'Cu', true, false);
  assert.equal(thieuDay.machKin, false);
  assert.equal(thieuDay.ePin, 0);

  assert.equal(sucDienDong('Zn', 'Fe', true, true).ePin, 0.32);
  assert.equal(sucDienDong('Fe', 'Cu', true, true).ePin, 0.78);
  assert.equal(sucDienDong('Fe', 'Ag', true, true).ePin, 1.24);
  assert.equal(sucDienDong('Zn', 'Ag', true, true).ePin, 1.56);
  assert.equal(THE_CHUAN.H, 0.00);
});

test('Mô hình pin chanh mắc nối tiếp 1, 2, 3 quả với đèn LED đỏ ngưỡng 1,80 V', () => {
  assert.equal(pinChanh(1, false).eChuaLed, 0.90);
  assert.equal(pinChanh(2, false).eChuaLed, 1.80);
  assert.equal(pinChanh(3, false).eChuaLed, 2.70);
  assert.equal(pinChanh(3, false).ledSang, false);

  const q1 = pinChanh(1, true);
  assert.equal(q1.uDo, 0.90);
  assert.equal(q1.uTai1mA, 0.70);
  assert.equal(q1.iMa, 0);
  assert.equal(q1.ledSang, false);

  const q2 = pinChanh(2, true);
  assert.equal(q2.uDo, 1.80);
  assert.equal(q2.uTai1mA, 1.40);
  assert.equal(q2.iMa, 0);
  assert.equal(q2.ledSang, false);

  const q3 = pinChanh(3, true);
  assert.equal(q3.eChuaLed, 2.70);
  assert.equal(q3.iMa, 1.00);
  assert.equal(q3.uDo, 2.10);
  assert.equal(q3.uTai1mA, 2.10);
  assert.equal(q3.pMw, 2.10);
  assert.equal(q3.ledSang, true);
});

test('Định luật Faraday và bảo toàn số mol dư của hai ca trong đề', () => {
  const kq1 = phanUngPin('Zn', 'Cu', 0.10, 964.85);
  assert.ok(Math.abs(kq1.qC - 96.485) < 1e-6);
  assert.ok(Math.abs(kq1.nEMmol - 1.000) < 1e-6);
  assert.ok(Math.abs(kq1.mAnodeTanMg - 0.5 * M_ZN) < 1e-6);
  assert.ok(Math.abs(kq1.mCathodeBamMg - 0.5 * M_CU) < 1e-6);
  assert.ok(Math.abs(kq1.mAnodeTanMg - 32.69) < 1e-4);
  assert.ok(Math.abs(kq1.mCathodeBamMg - 31.773) < 1e-4);

  const kqChanh1h = phanUngPin('Zn', 'H', 0.001, 3600);
  assert.ok(Math.abs(kqChanh1h.qC - 3.60) < 1e-9);
  assert.ok(Math.abs(kqChanh1h.nAnodeTanMmol - (3.60 / F_CONST) * 500) < 1e-9);
  assert.ok(Math.abs(kqChanh1h.nAnodeTanMmol - 0.018656) < 1e-5);
  assert.ok(Math.abs(kqChanh1h.nH2Mmol - 0.018656) < 1e-5);

  const nIonMmol = (V_COC_ML / 1000) * C_CHUAN_M * 1000;
  const iVonKeA = 1.56 / R_VON_KE_OHM;
  const ca1 = phanUngPin('Zn', 'Ag', iVonKeA, 5.0);
  assert.equal(nIonMmol, 100);
  assert.ok(ca1.nEMmol < 1e-7);
  assert.ok(M_LA_COC_G * 1000 > ca1.mAnodeTanMg * 1e9);

  const nHChanhMmol = (V_DICH_CHANH_ML / 1000) * C_CITRIC_M * 3 * 1000;
  const ca2 = phanUngPin('Zn', 'H', 0.001, 10.0);
  assert.ok(Math.abs(nHChanhMmol - 27.0) < 1e-9);
  assert.ok(ca2.mAnodeTanMg < M_LA_CHANH_G * 1000 * 1e-4);
  assert.ok(ca2.nEMmol < nHChanhMmol * 1e-4);
});

test('Mục tiêu Sát hạch duy nhất, không lộ đáp số và seedMoi tránh lặp', () => {
  assert.equal(MUC_TIEU.length, 3);
  assert.equal(CH4_LOI, 'Chưa đúng. Bấm Làm lại để thử đề mới.');

  const ams = ['Zn', 'Fe'];
  const duongs = ['Cu', 'Ag'];
  for (const mt of MUC_TIEU) {
    assert.equal(mt.ePin, sucDienDong(mt.anode, mt.cathode, true, true).ePin);
    let khop = 0;
    for (const a of ams) {
      for (const c of duongs) {
        if (datDich(sucDienDong(a, c, true, true).ePin, mt)) khop++;
      }
    }
    assert.equal(khop, 1, `Mục tiêu ${mt.ePin} V phải khớp đúng 1 tổ hợp`);
  }

  for (let seed = 1; seed <= 30; seed++) {
    for (const eDo of [null, 0.78, 1.10, 1.24, 1.56]) {
      const s2 = seedMoi(seed, eDo);
      const mtCu = mucTieu(seed);
      const mtMoi = mucTieu(s2);
      assert.notEqual(mtMoi.ePin, mtCu.ePin);
      if (eDo != null) {
        assert.notEqual(mtMoi.ePin, eDo);
      }
    }
  }
  assert.equal(datDich(0.78, { ePin: 0.78 }), true);
  assert.equal(datDich(1.10, { ePin: 0.78 }), false);
});
