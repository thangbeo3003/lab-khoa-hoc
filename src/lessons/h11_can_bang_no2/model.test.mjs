/* Kiểm thử tự động cho model.js của bài CHEM11-01 (chạy bằng node). */

import assert from 'node:assert/strict';
import {
  M_NO2, M_N2O4, M_CH3COONA, M_CH3COOH, M_H2O,
  PT_NO2, PT_MUOI, LUONG, WINDOW, SPEED,
  kpNo2, canBangDangAp, canBangOngKin, trangThaiNo2,
  thuyPhan, trangThaiMuoi, nhanMauHong,
  chipOngNo2, chipOngMuoi,
  xaoIdx, mucTieu, nextSeed, kiemDich,
} from './model.js';

const gan = (a, b, eps, msg) => assert.ok(Math.abs(a - b) <= eps, `${msg}: thu ${a}, mong ${b} (±${eps})`);

/* 1. Phương trình cân bằng và khối lượng mol từ formula.js */
assert.equal(PT_NO2.text, '2NO₂ → N₂O₄');
assert.equal(PT_MUOI.text, 'CH₃COO⁻ + H₂O → CH₃COOH + OH⁻');
gan(M_NO2, 46.005, 1e-3, 'M(NO₂)');
gan(M_N2O4, 92.010, 1e-3, 'M(N₂O₄)');
gan(M_CH3COONA, 82.034, 1e-3, 'M(CH₃COONa)');
gan(M_CH3COOH, 60.052, 1e-3, 'M(CH₃COOH)');
gan(M_H2O, 18.015, 1e-3, 'M(H₂O)');

/* 2. Đối chiếu đáp số STEMLabs ở đẳng áp 1 bar */
const ap0 = canBangDangAp(0, 1.0);
const ap25 = canBangDangAp(25, 1.0);
const ap80 = canBangDangAp(80, 1.0);
gan(ap0.kp, 55.76, 0.02, 'Kp(0 °C)');
gan(ap0.yPct, 12.5, 0.1, 'y(NO₂) 0 °C, 1 bar');
gan(ap25.kp, 6.74, 0.01, 'Kp(25 °C)');
gan(ap25.yPct, 31.8, 0.1, 'y(NO₂) 25 °C, 1 bar');
gan(ap80.kp, 0.185, 0.002, 'Kp(80 °C)');
gan(ap80.yPct, 86.2, 0.1, 'y(NO₂) 80 °C, 1 bar');
gan(ap80.cNo2Mm / ap0.cNo2Mm, 5.33, 0.05, '[NO₂](80 °C)/[NO₂](0 °C) ở 1 bar');

/* 3. Cân bằng trong ống hàn kín 15,0 mL, bảo toàn n(NO₂) + 2·n(N₂O₄) = 1,000 mmol */
for (const tc of [0, 10, 25, 50, 65, 80]) {
  const kq = canBangOngKin(tc);
  gan(kq.nNo2 + 2 * kq.nN2o4, LUONG.n0No2Mmol, 1e-9, `Bảo toàn nguyên tố N tại ${tc} °C`);
  const kcCheck = (kq.nN2o4 / LUONG.vNo2Ml) / Math.pow(kq.nNo2 / LUONG.vNo2Ml, 2);
  gan(kcCheck, kq.kc, 1e-6 * kq.kc, `Hằng số Kc tại ${tc} °C`);
  const mMg = kq.nNo2 * M_NO2 + kq.nN2o4 * M_N2O4;
  gan(mMg, M_NO2, 1e-6, `Bảo toàn khối lượng khí tại ${tc} °C`);
}

const k0 = canBangOngKin(0);
const k25 = canBangOngKin(25);
const k50 = canBangOngKin(50);
const k80 = canBangOngKin(80);
gan(k0.yPct, 13.8, 0.05, 'ống kín 0 °C yPct');
gan(k0.cNo2Mm, 4.94, 0.02, 'ống kín 0 °C [NO₂]');
gan(k0.pBar, 0.81, 0.01, 'ống kín 0 °C P');
gan(k25.yPct, 32.0, 0.05, 'ống kín 25 °C yPct');
gan(k25.cNo2Mm, 12.71, 0.02, 'ống kín 25 °C [NO₂]');
gan(k25.pBar, 0.98, 0.01, 'ống kín 25 °C P');
gan(k50.yPct, 56.0, 0.05, 'ống kín 50 °C yPct');
gan(k50.cNo2Mm, 25.91, 0.02, 'ống kín 50 °C [NO₂]');
gan(k50.pBar, 1.24, 0.01, 'ống kín 50 °C P');
gan(k80.yPct, 80.4, 0.05, 'ống kín 80 °C yPct');
gan(k80.cNo2Mm, 44.83, 0.02, 'ống kín 80 °C [NO₂]');
gan(k80.pBar, 1.64, 0.01, 'ống kín 80 °C P');
gan(k80.nTot / k0.nTot, 1.56, 0.01, 'tỉ số số mol khí 80 °C / 0 °C');
gan((80 + 273.15) / 273.15, 1.29, 0.01, 'tỉ số nhiệt độ tuyệt đối 80 °C / 0 °C');

/* Chuyển tiếp truyền nhiệt theo thời gian (WINDOW / SPEED = 4,0 s ≤ 6,0 s) */
assert.ok(WINDOW / SPEED <= 6.0, 'Thời gian thật của lượt chạy phải ≤ 6 s');
const t12 = trangThaiNo2(80, 12);
gan(t12.T, 60.0, 0.05, 'T(12 s) khi ngâm 80 °C từ 25 °C');
gan(t12.yPct, 65.2, 0.1, 'y(NO₂) tại t = 12 s');
gan(trangThaiNo2(80, WINDOW).yPct, k80.yPct, 1e-9, 'đạt đúng cân bằng 80 °C tại t = 60 s');
gan(trangThaiNo2(0, 0).yPct, k25.yPct, 1e-9, 'bắt đầu ở đúng 25 °C tại t = 0 s');

/* 4. Thuỷ phân CH₃COONa (3,0 mL 0,50 M + 3 giọt pp → 3,15 mL, C = 0,4762 M) */
gan(LUONG.vTongMuoiMl, 3.15, 1e-9, 'tổng thể tích ống muối');
gan(LUONG.cMuoiSauPha, 0.47619, 1e-4, 'nồng độ CH₃COO⁻ sau nhỏ pp');
const m0 = thuyPhan(0);
const m25 = thuyPhan(25);
const m60 = thuyPhan(60);
const m80 = thuyPhan(80);
for (const m of [m0, m25, m60, m80]) {
  const khCheck = (m.oh * m.oh) / (LUONG.cMuoiSauPha - m.oh);
  gan(khCheck, m.kh, 1e-6 * m.kh, `Kh kiểm chéo tại ${m.T} °C`);
}
gan(m0.ohUm, 5.83, 0.05, '[OH⁻] 0 °C');
gan(m25.ohUm, 16.48, 0.05, '[OH⁻] 25 °C');
gan(m60.ohUm, 54.26, 0.05, '[OH⁻] 60 °C');
gan(m80.ohUm, 96.43, 0.05, '[OH⁻] 80 °C');
gan(m60.ohUm / m25.ohUm, 3.29, 0.02, 'tỉ lệ [OH⁻] 60/25');
gan(m80.ohUm / m25.ohUm, 5.85, 0.02, 'tỉ lệ [OH⁻] 80/25');
gan(m0.ohUm / m25.ohUm, 0.35, 0.02, 'tỉ lệ [OH⁻] 0/25');
gan(trangThaiMuoi(80, WINDOW).ohUm, m80.ohUm, 1e-9, 'muối đạt cân bằng tại 60 s');
assert.equal(nhanMauHong(0), 'gần không màu');
assert.equal(nhanMauHong(25), 'hồng rất nhạt');
assert.equal(nhanMauHong(60), 'hồng rõ');
assert.equal(nhanMauHong(80), 'hồng đậm');

/* 5. Khuôn chip thống nhất */
assert.equal(chipOngNo2('ref', 25, false), 'Đối chứng · NO₂/N₂O₄ · 25 °C');
assert.equal(chipOngNo2('exp', 0, true, k0.yPct), 'Thí nghiệm · NO₂/N₂O₄ · 0 °C, 13,8 %');
assert.equal(chipOngMuoi('ref', 'ban_dau'), 'Đối chứng · CH₃COONa · 3,0 mL');
assert.equal(chipOngMuoi('ref', 'da_nho', 25), 'Đối chứng · CH₃COONa · 25 °C, hồng rất nhạt');

/* 6. Xáo đề và chấm Sát hạch theo seed (CH4, CH6) */
assert.equal(xaoIdx(1), 0);
assert.equal(xaoIdx(2), 1);
assert.equal(xaoIdx(3), 1); /* không xen kẽ đều */
assert.equal(xaoIdx(8), 2);
for (let s = 1; s <= 20; s += 1) {
  assert.notEqual(xaoIdx(nextSeed(s)), xaoIdx(s), `nextSeed(${s}) phải đổi mục tiêu`);
}
/* Mọi mức ở bước 2 (0, 25, 50, 80 °C) đều không đạt ở bất kỳ mục tiêu nào */
for (const s of [1, 2, 8]) {
  for (const tc of [0, 25, 50, 80]) {
    assert.equal(kiemDich(tc, s).dat, false, `T=${tc} °C không được trùng đích seed=${s}`);
  }
}
assert.equal(mucTieu(1).id, 'lanh');
assert.equal(kiemDich(10, 1).dat, true);
assert.equal(kiemDich(15, 1).dat, true);
assert.equal(kiemDich(25, 1).dat, false);
assert.equal(mucTieu(2).id, 'am');
assert.equal(kiemDich(35, 2).dat, true);
assert.equal(kiemDich(40, 2).dat, true);
assert.equal(kiemDich(25, 2).dat, false);
assert.equal(mucTieu(8).id, 'nong');
assert.equal(kiemDich(65, 8).dat, true);
assert.equal(kiemDich(70, 8).dat, true);
assert.equal(kiemDich(80, 8).dat, false);
assert.ok(kpNo2(0) > kpNo2(25) && kpNo2(25) > kpNo2(80));

console.log('CHEM11-01 model.test.mjs: ĐẠT toàn bộ kiểm thử.');
