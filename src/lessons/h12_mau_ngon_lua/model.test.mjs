// Kiểm thử mô hình bài CHEM12-04: đối chiếu toàn bộ phép tính năng lượng photon, lượng chất trên dây Pt, rửa HCl, pha màu G3.4 và chấm Sát hạch.
import assert from 'node:assert/strict';
import {
  WASTE_ML, V_HCL_ML, HEX_LUA_NEN, HEX_COBALT_TOI, HEX_COBALT_TIM,
  MAU_ION, phaMau, fmtVach, nangLuongPhoton, luongTrenDay, ruaDayHcl,
  dotVongDay, HOAN_VI_AN, xaoIdx, xao, nextSeed, kiemNhan,
} from './model.js';

const gan = (a, b, eps = 1e-4) => Math.abs(a - b) <= eps;

/* 1. Kiểm thử năng lượng photon ΔE = h·c/λ tại 4 vạch phát xạ chuẩn NIST */
{
  const kTim = nangLuongPhoton(404.4);
  assert.ok(gan(kTim.ev, 3.06588, 1e-4));
  assert.equal(kTim.evTron, 3.07);
  assert.ok(gan(kTim.j, 4.9121e-19, 1e-22));

  const naVang = nangLuongPhoton(589.0);
  assert.ok(gan(naVang.ev, 2.104995, 1e-4));
  assert.equal(naVang.evTron, 2.10);
  assert.ok(gan(naVang.j, 3.3726e-19, 1e-22));

  const liDo = nangLuongPhoton(670.8);
  assert.ok(gan(liDo.ev, 1.84830, 1e-4));
  assert.equal(liDo.evTron, 1.85);
  assert.ok(gan(liDo.j, 2.9613e-19, 1e-22));

  const kDoSam = nangLuongPhoton(766.5);
  assert.ok(gan(kDoSam.ev, 1.61754, 1e-4));
  assert.equal(kDoSam.evTron, 1.62);
  assert.ok(gan(kDoSam.j, 2.5916e-19, 1e-22));

  assert.ok(kTim.ev > naVang.ev && naVang.ev > liDo.ev && liDo.ev > kDoSam.ev);
}

/* 2. Kiểm thử lượng mẫu trên vòng dây Pt, lượng HCl rửa dây và sức chứa cốc thải */
{
  const li1 = luongTrenDay('Li', 1.0);
  assert.equal(li1.nChinhMmol, 0.01);
  assert.ok(gan(li1.mgChinh, 0.4239, 1e-5));
  assert.equal(li1.nTonSauDotMmol, 0.001);

  const li05 = luongTrenDay('Li', 0.5);
  assert.equal(li05.nChinhMmol, 0.005);
  assert.ok(gan(li05.mgChinh, 0.21195, 1e-6));
  assert.equal(Math.round(li05.mgChinh * 1e4) / 1e4, 0.212);

  const nak05 = luongTrenDay('NaK', 0.5);
  assert.equal(nak05.nChinhMmol, 0.005);
  assert.equal(nak05.nTapNaMmol, 0.0005);
  assert.ok(gan(nak05.mgChinh, 0.37274, 1e-5));
  assert.ok(gan(nak05.mgTapNa, 0.02922, 1e-5));

  const sau20LanRua = ruaDayHcl(19, 0.001);
  assert.equal(sau20LanRua.wireClean, true);
  assert.equal(sau20LanRua.mauTon, null);
  assert.equal(sau20LanRua.hexLua, HEX_LUA_NEN);
  assert.equal(sau20LanRua.hclConLaiMmol, 59.96);
  assert.equal(WASTE_ML, 20 * V_HCL_ML);
}

/* 3. Kiểm thử mẫu sạch và vai trò kính lọc cobalt xanh tách K⁺ khỏi tạp Na⁺ */
{
  const kSach = dotVongDay('K', null, 1.0);
  assert.equal(kSach.ban, false);
  assert.equal(kSach.hopLe, true);
  assert.deepEqual(kSach.vachNm, [404.4, 766.5]);
  assert.equal(fmtVach(kSach.vachNm), '404,4; 766,5 nm');

  const naSach = dotVongDay('Na', null, 1.0);
  const nakSach = dotVongDay('NaK', null, 1.0);
  assert.equal(naSach.hexLua, '#ffbe0b');
  assert.equal(nakSach.hexLua, '#ffbe0b');
  assert.equal(naSach.hexCobalt, HEX_COBALT_TOI);
  assert.equal(nakSach.hexCobalt, HEX_COBALT_TIM);
  assert.deepEqual(naSach.vachNm, [589.0]);
  assert.deepEqual(nakSach.vachNm, [404.4, 589.0, 766.5]);

  assert.equal(MAU_ION.Ca.hexLua, '#ff5a1f');
  assert.equal(MAU_ION.Sr.hexLua, '#dc143c');
  assert.equal(MAU_ION.Ba.hexLua, '#7ed957');
}

/* 4. Kiểm thử hành vi dây chưa rửa G3.4 (pha màu Math.round từng kênh RGB) */
{
  assert.equal(phaMau('#b565f2', '#ffbe0b', 0.75), '#eda845');
  const kTrenNa = dotVongDay('K', 'Na', 1.0);
  assert.equal(kTrenNa.ban, true);
  assert.equal(kTrenNa.hopLe, false);
  assert.equal(kTrenNa.hexLua, '#eda845');
  assert.deepEqual(kTrenNa.vachNm, [404.4, 589.0, 766.5]);

  const liTrenNa = dotVongDay('Li', 'Na', 1.0);
  assert.equal(liTrenNa.hexLua, '#f79817');
  assert.deepEqual(liTrenNa.vachNm, [589.0, 670.8]);

  const baTrenSr = dotVongDay('Ba', 'Sr', 1.0);
  assert.equal(baTrenSr.hexLua, '#9f944e');
  assert.equal(baTrenSr.ban, true);

  const naTrenNa = dotVongDay('Na', 'Na', 1.0);
  assert.equal(naTrenNa.ban, true);
  assert.equal(naTrenNa.coNa, true);
  assert.equal(naTrenNa.coK, false);
  assert.equal(naTrenNa.hexCobalt, HEX_COBALT_TOI);

  const naTrenK = dotVongDay('Na', 'K', 1.0);
  assert.equal(naTrenK.ban, true);
  assert.equal(naTrenK.coNa, true);
  assert.equal(naTrenK.coK, true);
  assert.equal(naTrenK.hexCobalt, HEX_COBALT_TIM);
}

/* 5. Kiểm thử hoán vị xao(seed), nextSeed(seed) và chấm gán nhãn Sát hạch */
{
  const tapHoanVi = new Set();
  let xenKeBac1 = true;
  for (let s = 1; s <= 60; s++) {
    const p = xao(s);
    tapHoanVi.add(`${p.X}-${p.Y}-${p.Z}`);
    assert.notEqual(xaoIdx(nextSeed(s)), xaoIdx(s));
    if (s > 1 && xaoIdx(s) !== (xaoIdx(s - 1) + 1) % HOAN_VI_AN.length) xenKeBac1 = false;
  }
  assert.equal(tapHoanVi.size, 6);
  assert.equal(xenKeBac1, false);

  const dung = xao(9);
  assert.deepEqual(kiemNhan(dung, 9), { du: true, trung: false, dat: true });
  assert.equal(kiemNhan({ X: dung.Y, Y: dung.X, Z: dung.Z }, 9).dat, false);
  const trung = kiemNhan({ X: 'Li', Y: 'Li', Z: 'Na' }, 9);
  assert.equal(trung.trung, true);
  assert.equal(trung.dat, false);
  assert.equal(kiemNhan({ X: 'Li', Y: 'Na' }, 9).du, false);
}

console.log('model.test.mjs · CHEM12-04: ĐẠT toàn bộ kiểm thử.');
