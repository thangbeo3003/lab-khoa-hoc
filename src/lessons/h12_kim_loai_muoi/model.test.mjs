import test from 'node:test';
import assert from 'node:assert/strict';
import { equation } from '../../chem/formula.js';
import {
  V_ONG, C_NGAM, C_AN, TG_AN_PHUT, EQ_FE_CU, EQ_CU_AG,
  phuongTrinhNgam, mauDungDich, ngamKimLoai,
  chipOngNgam, chipOngAn, xao, kiemNhan,
} from './model.js';

const ganBang = (a, b, eps = 1e-6) => Math.abs(a - b) < eps;

test('cân bằng hai phương trình chính của bài', () => {
  assert.equal(equation(['Fe', 'CuSO4'], ['FeSO4', 'Cu']).text, 'Fe + CuSO₄ → FeSO₄ + Cu');
  assert.equal(equation(['Cu', 'AgNO3'], ['Cu(NO3)2', 'Ag']).text, 'Cu + 2AgNO₃ → Cu(NO₃)₂ + 2Ag');
  assert.equal(EQ_FE_CU, 'Fe + CuSO₄ → FeSO₄ + Cu');
  assert.equal(EQ_CU_AG, 'Cu + 2AgNO₃ → Cu(NO₃)₂ + 2Ag');
});

test('bàn ngam: Fe + CuSO4 (3,0 mL × 0,1 M = 0,300 mmol) tại 0, 5, 15, 30 phút', () => {
  const k0 = ngamKimLoai('Fe', 'CuSO4', 0, V_ONG, C_NGAM);
  assert.equal(k0.coPhanUng, true);
  assert.ok(ganBang(k0.nMuoi0, 0.300));
  assert.ok(ganBang(k0.nMuoiCon, 0.300));
  assert.ok(ganBang(k0.klBamMg, 0));
  assert.equal(k0.mauDd, '#58b6ee');

  const k5 = ngamKimLoai('Fe', 'CuSO4', 5, V_ONG, C_NGAM);
  assert.ok(ganBang(k5.h, 0.5));
  assert.ok(ganBang(k5.nMuoiCon, 0.150));
  assert.ok(ganBang(k5.nIonMoi, 0.150));
  assert.ok(ganBang(k5.klBamMg, 0.150 * 63.546));
  assert.equal(k5.klBamMg.toFixed(2), '9.53');
  assert.ok(ganBang(k5.klTanMg, 0.150 * 55.845));
  assert.equal(k5.klTanMg.toFixed(2), '8.38');
  assert.ok(ganBang(k5.deltaMg, 1.15515));

  const k15 = ngamKimLoai('Fe', 'CuSO4', 15, V_ONG, C_NGAM);
  assert.ok(ganBang(k15.h, 0.875));
  assert.ok(ganBang(k15.nMuoiCon, 0.0375));
  assert.ok(ganBang(k15.klBamMg, 0.2625 * 63.546));
  assert.equal(k15.klBamMg.toFixed(2), '16.68');

  const k30 = ngamKimLoai('Fe', 'CuSO4', 30, V_ONG, C_NGAM);
  assert.ok(ganBang(k30.h, 0.984375));
  assert.ok(ganBang(k30.klBamMg, 0.2953125 * 63.546));
  assert.equal(k30.klBamMg.toFixed(2), '18.77');
});

test('chiều ngược lại Cu + FeSO4 và các cặp kim loại gặp muối của chính nó không phản ứng', () => {
  for (const [kl, muoi] of [['Cu', 'FeSO4'], ['Fe', 'FeSO4'], ['Cu', 'CuSO4']]) {
    const kq = ngamKimLoai(kl, muoi, 15, V_ONG, C_NGAM);
    assert.equal(kq.coPhanUng, false);
    assert.equal(kq.klBamMg, 0);
    assert.equal(kq.coatK, 0);
    assert.ok(ganBang(kq.nMuoiCon, 0.300));
  }
  assert.equal(phuongTrinhNgam('Fe', 'CuSO4'), 'Fe + CuSO₄ → FeSO₄ + Cu');
  assert.equal(phuongTrinhNgam('Cu', 'FeSO4'), 'Cu + FeSO₄ → không phản ứng');
  assert.equal(phuongTrinhNgam('Fe', 'FeSO4'), 'Fe + FeSO₄ → không phản ứng');
  assert.equal(phuongTrinhNgam('Cu', 'CuSO4'), 'Cu + CuSO₄ → không phản ứng');
});

test('bàn an Sát hạch: Cu + AgNO3 và Cu + ZnSO4 (3,0 mL × 0,05 M = 0,150 mmol, 10 phút)', () => {
  const ag = ngamKimLoai('Cu', 'AgNO3', TG_AN_PHUT, V_ONG, C_AN);
  assert.equal(ag.coPhanUng, true);
  assert.ok(ganBang(ag.h, 0.9375));
  assert.ok(ganBang(ag.klBamMmol, 0.140625));
  assert.ok(ganBang(ag.klBamMg, 0.140625 * 107.868));
  assert.equal(ag.klBamMg.toFixed(2), '15.17');
  assert.ok(ganBang(ag.nIonMoi, 0.0703125));
  assert.ok(ganBang(ag.concIonMoi, 0.0234375));
  assert.equal(ag.mauDd, '#bddff3');
  assert.equal(mauDungDich('AgNO3', 0.9375, V_ONG, C_AN), '#bddff3');

  const zn = ngamKimLoai('Cu', 'ZnSO4', TG_AN_PHUT, V_ONG, C_AN);
  assert.equal(zn.coPhanUng, false);
  assert.equal(zn.klBamMg, 0);
  assert.equal(zn.mauDd, '#dcecf5');
});

test('xao(seed) không xen kẽ chẵn lẻ đều và kiemNhan chặn nhãn trùng, chấm đúng cả cặp', () => {
  const ds = Array.from({ length: 16 }, (_, i) => xao(i + 1).X);
  const coCapLienTiepBangNhau = ds.some((v, i) => i > 0 && v === ds[i - 1]);
  const duHaiHoanVi = ds.includes('AgNO3') && ds.includes('ZnSO4');
  assert.equal(coCapLienTiepBangNhau, true);
  assert.equal(duHaiHoanVi, true);

  const d5 = xao(5);
  assert.equal(kiemNhan(d5, 5).dat, true);
  assert.equal(kiemNhan({ X: d5.Y, Y: d5.X }, 5).dat, false);
  const trung = kiemNhan({ X: 'AgNO3', Y: 'AgNO3' }, 5);
  assert.equal(trung.trung, true);
  assert.equal(trung.dat, false);
});

test('chữ chip không lộ đáp án trước khi đạt ở bàn an', () => {
  const kqAg = ngamKimLoai('Cu', 'AgNO3', TG_AN_PHUT, V_ONG, C_AN);
  const truoc = chipOngAn('X', 'AgNO3', false, 'xong', kqAg);
  assert.ok(!truoc.includes('AgNO₃'));
  assert.ok(truoc.includes('xanh lam nhạt'));
  const sau = chipOngAn('X', 'AgNO3', true, 'xong', kqAg);
  assert.ok(sau.includes('AgNO₃'));

  const kqFe = ngamKimLoai('Fe', 'CuSO4', 15, V_ONG, C_NGAM);
  assert.equal(
    chipOngNgam('tExp', 'xong', { kimLoai: 'Fe', muoi: 'CuSO4', tg: 15, kq: kqFe }),
    'Thí nghiệm · Fe + CuSO₄ · 15 phút · đinh phủ Cu đỏ, nhạt màu xanh',
  );
});
