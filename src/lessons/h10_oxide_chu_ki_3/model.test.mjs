import test from 'node:test';
import assert from 'node:assert/strict';
import {
  OXIDES,
  mauChiThi,
  hoaTanOxide,
  nhoCarbonate,
  xao,
  seedDauPhien,
  seedKeTiep,
  kiemNhan,
} from './model.js';

const gan = (a, b, eps = 1e-2) => Math.abs(a - b) <= eps;

test('mauChiThi tinh mau thuan theo pH cho quy tim va phenolphthalein', () => {
  assert.equal(mauChiThi(1.43, 'quy').nhan, 'quỳ đỏ');
  assert.equal(mauChiThi(1.43, 'pp').nhan, 'PP không đổi màu');
  assert.equal(mauChiThi(1.43, 'pp').hex, null);

  assert.equal(mauChiThi(7.0, 'quy').nhan, 'quỳ vẫn tím');
  assert.equal(mauChiThi(7.0, 'pp').nhan, 'PP không đổi màu');

  assert.equal(mauChiThi(10.35, 'quy').nhan, 'quỳ xanh nhạt');
  assert.equal(mauChiThi(10.35, 'pp').nhan, 'PP hồng nhạt');

  assert.equal(mauChiThi(13.73, 'quy').nhan, 'quỳ xanh đậm');
  assert.equal(mauChiThi(13.73, 'pp').nhan, 'PP hồng đậm');
});

test('hoaTanOxide o muc 0,05 g trong 3 mL nuoc khop tat ca so kiem thu cua de', () => {
  const nuoc = hoaTanOxide('H2O', 0, 3, 'quy');
  assert.equal(nuoc.ph, 7.0);
  assert.equal(nuoc.conRan, 0);
  assert.equal(nuoc.mauNhan, 'quỳ vẫn tím');
  assert.ok(gan(nuoc.nH2OMmol, 166.5, 0.2));

  const na = hoaTanOxide('Na2O', 0.05, 3, 'quy');
  assert.ok(gan(na.nOxideMmol, 0.8067, 1e-3));
  assert.ok(gan(na.cOH, 0.5378, 1e-3));
  assert.ok(gan(na.ph, 13.73, 0.02));
  assert.equal(na.conRan, 0);
  assert.equal(na.mauNhan, 'quỳ xanh đậm');

  const mg = hoaTanOxide('MgO', 0.05, 3, 'quy');
  assert.ok(gan(mg.nOxideMmol, 1.2404, 1e-3));
  assert.ok(gan(mg.nTanMmol, 0.000336, 1e-5));
  assert.ok(gan(mg.conRan, 1.2401, 1e-3));
  assert.ok(gan(mg.ph, 10.35, 0.02));
  assert.equal(mg.coCan, true);
  assert.equal(mg.mauNhan, 'quỳ xanh nhạt');

  const p = hoaTanOxide('P2O5', 0.05, 3, 'quy');
  assert.ok(gan(p.nOxideMmol, 0.3523, 1e-3));
  assert.ok(gan(p.cH3PO4, 0.2348, 1e-3));
  assert.ok(gan(p.cH, 0.0374, 1e-3));
  assert.ok(gan(p.ph, 1.43, 0.02));
  assert.equal(p.conRan, 0);
  assert.equal(p.mauNhan, 'quỳ đỏ');
  assert.equal(hoaTanOxide('P2O5', 0.05, 3, 'pp').mauNhan, 'PP không đổi màu');
});

test('doi luong mau sang 0,10 g doi pH o Na2O, P2O5 va giu bao hoa o MgO', () => {
  const na10 = hoaTanOxide('Na2O', 0.1, 3, 'quy');
  assert.equal(na10.ph, 14.0);

  const p10 = hoaTanOxide('P2O5', 0.1, 3, 'quy');
  assert.ok(gan(p10.ph, 1.27, 0.02));

  const mg10 = hoaTanOxide('MgO', 0.1, 3, 'quy');
  assert.ok(gan(mg10.ph, 10.35, 0.02));
  assert.ok(gan(mg10.conRan, 2.4804, 1e-3));
});

test('nhoCarbonate tinh mol CO2, acid con lai va dieu kien ngungSui', () => {
  const d1 = nhoCarbonate(0, 5);
  assert.ok(gan(d1.nCO2, 0.125, 1e-6));
  assert.ok(gan(d1.mgCO2, 5.5, 0.02));
  assert.ok(gan(d1.conAcid, 0.25, 1e-6));
  assert.equal(d1.suiBot, true);
  assert.equal(d1.ngungSui, false);

  const d2 = nhoCarbonate(5, 5);
  assert.ok(gan(d2.nCO2, 0.25, 1e-6));
  assert.ok(gan(d2.mgCO2, 11.0, 0.02));
  assert.equal(d2.conAcid, 0);
  assert.equal(d2.hetAcid, true);
  assert.equal(d2.vuaHet, true);
  assert.equal(d2.ngungSui, false);

  const d3 = nhoCarbonate(10, 5);
  assert.ok(gan(d3.nCO2, 0.25, 1e-6));
  assert.equal(d3.deltaCO2, 0);
  assert.equal(d3.suiBot, false);
  assert.equal(d3.ngungSui, true);

  const thang15 = nhoCarbonate(0, 15);
  assert.ok(gan(thang15.deltaCO2, 0.25, 1e-6));
  assert.equal(thang15.ngungSui, false);
  const tiep5 = nhoCarbonate(15, 5);
  assert.equal(tiep5.deltaCO2, 0);
  assert.equal(tiep5.ngungSui, true);

  const doiChung = nhoCarbonate(0, 10, 2, 0, 0.5);
  assert.equal(doiChung.nCO2, 0);
  assert.equal(doiChung.suiBot, false);
  assert.equal(doiChung.ngungSui, false);
});

test('xao va kiemNhan tao du 6 hoan vi, khong lap chu ki bac 1 va cham dung', () => {
  const tap = new Set();
  for (let s = 1; s <= 60; s++) {
    const hv = xao(s);
    assert.equal(hv.length, 3);
    assert.deepEqual([...hv].sort(), [...OXIDES].sort());
    tap.add(hv.join('|'));
  }
  assert.equal(tap.size, 6);

  /* Khong lap chu ki deu bac 1 kieu seed % 6 */
  const hieu = [];
  for (let s = 1; s <= 12; s++) {
    hieu.push(xao(s).join('|'));
  }
  assert.notDeepEqual(hieu.slice(0, 6), hieu.slice(6, 12));

  const s0 = seedDauPhien(1733360000000);
  assert.ok(s0 > 1);
  assert.notDeepEqual(xao(s0), OXIDES);

  const s1 = seedKeTiep(s0);
  assert.notDeepEqual(xao(s1), xao(s0));

  const dung = xao(7);
  assert.equal(kiemNhan(dung, 7).dat, true);
  assert.equal(kiemNhan([dung[1], dung[0], dung[2]], 7).dat, false);
  assert.equal(kiemNhan([dung[0], dung[0], dung[2]], 7).trung, true);
  assert.equal(kiemNhan([dung[0], dung[0], dung[2]], 7).dat, false);
});
