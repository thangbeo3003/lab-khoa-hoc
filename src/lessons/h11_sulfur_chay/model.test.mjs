/* Kiểm thử đơn vị cho mô hình hoá học bài CHEM11-20 (Sulfur cháy trong không khí và trong oxygen). */

import assert from 'node:assert/strict';
import {
  PT_CHAY,
  EQ_CHAY,
  M_S,
  M_O2,
  M_SO2,
  WINDOW_2,
  WINDOW_3,
  V_BINH_2,
  V_BINH_3,
  M_S_SAT_HACH,
  chiSoLua,
  dotChay,
  trangThaiTai,
  duDieuKienB2,
  xao,
  seedMoi,
  kiemNhan,
} from './model.js';

const ganBang = (a, b, eps = 1e-2) => Math.abs(a - b) <= eps;

/* 1. Phương trình hoá học, khối lượng mol và bảo toàn khối lượng */
assert.equal(PT_CHAY.text, 'S + O₂ → SO₂');
assert.equal(EQ_CHAY, 'S + O₂ → SO₂ (đun nóng)');
assert.ok(ganBang(M_S, 32.06, 1e-4));
assert.ok(ganBang(M_O2, 31.998, 1e-4));
assert.ok(ganBang(M_SO2, 64.058, 1e-4));

const c10_100 = dotChay(0.10, 100, V_BINH_2);
assert.ok(ganBang(c10_100.nPhanUng * M_S + c10_100.nPhanUng * M_O2, c10_100.mSO2Mg, 1e-6));
assert.ok(ganBang(c10_100.mSO2Mg, 199.81, 0.02));

/* 2. Đối chứng bước 2 trên bình 500 mL */
const c10_21 = dotChay(0.10, 21, V_BINH_2);
assert.equal(c10_21.sHet, true);
assert.equal(c10_21.nhanLua, 'lửa xanh nhạt');
assert.equal(c10_21.hexLua, '#7eb8ff');
assert.equal(c10_21.hexTam, null);
assert.ok(ganBang(c10_21.tChay, 18.57, 0.02));
assert.equal(c10_21.trangThaiSMuoi, 'Cháy hết S');

assert.equal(c10_100.sHet, true);
assert.equal(c10_100.nhanLua, 'lửa xanh sáng mạnh');
assert.equal(c10_100.hexLua, '#2d7ff9');
assert.equal(c10_100.hexTam, '#cfe8ff');
assert.ok(ganBang(c10_100.tChay, 3.90, 0.02));

const c05_21 = dotChay(0.05, 21, V_BINH_2);
const c05_100 = dotChay(0.05, 100, V_BINH_2);
assert.ok(ganBang(c05_21.tChay, 9.28, 0.02));
assert.ok(ganBang(c05_100.tChay, 1.95, 0.02));

const c10_60 = dotChay(0.10, 60, V_BINH_2);
assert.equal(chiSoLua(60).nhanLua, 'lửa xanh lam rõ');
assert.ok(ganBang(c10_60.tChay, 6.50, 0.02));

const c20_21 = dotChay(0.20, 21, V_BINH_2);
assert.equal(c20_21.sHet, false);
assert.equal(c20_21.trangThaiSMuoi, 'Còn S vàng dư');
assert.ok(ganBang(c20_21.mSDuMg, 64.21, 0.03));
assert.ok(ganBang(c20_21.tChay, 25.21, 0.03));
assert.ok(c20_21.tChay < WINDOW_2 - 4.6);

const c20_100 = dotChay(0.20, 100, V_BINH_2);
assert.equal(c20_100.sHet, true);
assert.ok(ganBang(c20_100.tChay, 7.80, 0.02));

/* 3. Diễn biến theo thời gian trangThaiTai */
const giua = trangThaiTai(c10_100.tChay * 0.5, 0.10, 100, V_BINH_2);
assert.ok(ganBang(giua.p, 0.5, 1e-4));
assert.equal(giua.daTatLua, false);
assert.ok(ganBang(giua.mSConMg, 50.0, 0.05));
assert.equal(giua.trangThaiSMuoi, 'Đang cháy…');
assert.ok(giua.doLonHienTai > 0);

const taiTat = trangThaiTai(c10_100.tChay, 0.10, 100, V_BINH_2);
const cuoi = trangThaiTai(WINDOW_2, 0.10, 100, V_BINH_2);
assert.equal(taiTat.daTatLua, true);
assert.equal(taiTat.doLonHienTai, 0);
assert.ok(ganBang(taiTat.mSConMg, 0, 1e-6));
assert.equal(cuoi.daTatLua, true);
assert.equal(cuoi.trangThaiSMuoi, 'Cháy hết S');

/* 4. Điều kiện hoàn thành bước 2 duDieuKienB2 */
assert.equal(duDieuKienB2([{ mS: 0.10, pO2: 21 }, { mS: 0.10, pO2: 100 }]), false);
assert.equal(duDieuKienB2([{ mS: 0.10, pO2: 100 }, { mS: 0.20, pO2: 100 }]), false);
assert.equal(
  duDieuKienB2([
    { mS: 0.20, pO2: 21 },
    { mS: 0.20, pO2: 100 },
    { mS: 0.10, pO2: 100 },
  ]),
  false,
);
assert.equal(
  duDieuKienB2([
    { mS: 0.10, pO2: 21 },
    { mS: 0.10, pO2: 100 },
    { mS: 0.20, pO2: 100 },
  ]),
  true,
);
assert.equal(
  duDieuKienB2([
    { mS: 0.05, pO2: 21 },
    { mS: 0.05, pO2: 100 },
    { mS: 0.10, pO2: 100 },
  ]),
  true,
);

/* 5. Sát hạch bước 3 (bình 300 mL, 0,04 g S) */
const sat21 = dotChay(M_S_SAT_HACH, 21, V_BINH_3);
const sat100 = dotChay(M_S_SAT_HACH, 100, V_BINH_3);
assert.equal(sat21.sHet, true);
assert.ok(ganBang(sat21.nO2Du, 1.2937, 1e-3));
assert.ok(ganBang(sat21.tChay, 7.43, 0.02));
assert.equal(sat21.nhanLua, 'lửa xanh nhạt');
assert.ok(sat21.tChay <= WINDOW_3 - 4.5);

assert.equal(sat100.sHet, true);
assert.ok(ganBang(sat100.tChay, 1.56, 0.02));
assert.equal(sat100.nhanLua, 'lửa xanh sáng mạnh');

assert.equal(xao(1).X, xao(2).X);
assert.notEqual(xao(1).X, xao(4).X);
assert.equal(kiemNhan(xao(4), 4).dat, true);
assert.equal(kiemNhan({ X: xao(4).Y, Y: xao(4).X }, 4).dat, false);
assert.equal(kiemNhan({ X: 21, Y: 21 }, 4).trung, true);
assert.equal(kiemNhan({ X: 21, Y: 21 }, 4).dat, false);

for (let s = 1; s <= 30; s += 1) {
  assert.notEqual(xao(seedMoi(s)).X, xao(s).X);
}

console.log('model.test.mjs (CHEM11-20): ĐẠT tất cả kiểm thử.');
