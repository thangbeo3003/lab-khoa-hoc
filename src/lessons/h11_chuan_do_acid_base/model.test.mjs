/* Kiểm thử mô hình định lượng chuẩn độ acid – base · CHEM11-02 */
import assert from 'node:assert/strict';
import { equation } from '../../chem/formula.js';
import {
  C_HCL,
  V_NAOH,
  DROP_ML,
  ML_NHANH,
  BAO_TRUOC_ML,
  DUNG_SAI_PP_ML,
  C_MAU_A,
  MUC_MAU_B,
  V_DAU_CHU_KY,
  M_NAOH,
  M_HCL,
  M_NACL,
  EQ_CHUAN_DO,
  vDauTheoLuot,
  vDauTheoSeed,
  theTichTuongDuong,
  phTai,
  trangThaiBinh,
  duongCongPh,
  thongKeLuot,
  coNhomDuBa,
  duDieuKienB2,
  nongDoAn,
  seedMoi,
  datNongDo,
} from './model.js';

const gan = (a, b, eps = 1e-2) => Math.abs(a - b) <= eps;

/* 1. Phương trình cân bằng và khối lượng mol từ kho công thức chung */
assert.equal(equation(['HCl', 'NaOH'], ['NaCl', 'H2O']).text, 'HCl + NaOH → NaCl + H₂O');
assert.equal(EQ_CHUAN_DO, 'HCl + NaOH → NaCl + H₂O');
assert.ok(gan(1.200 * M_NAOH, 47.996, 5e-3));
assert.ok(gan(1.200 * M_HCL, 43.750, 5e-3));
assert.ok(gan(1.200 * M_NACL, 70.128, 5e-3));

/* 2. Đường cong pH, bước nhảy và bảo toàn ion không phản ứng (S24) ở mẫu A (0,120 M, V_td = 12,00 mL) */
assert.equal(theTichTuongDuong(C_MAU_A), 12.0);
assert.ok(gan(phTai(0), 13.08, 0.01));
assert.ok(gan(phTai(11.90), 10.66, 0.01));
assert.ok(gan(phTai(11.95), 10.36, 0.01));
assert.ok(Math.abs(phTai(12.00) - 7) < 1e-6);
assert.ok(Math.abs(phTai(240 * DROP_ML) - 7) < 1e-6);
assert.ok(gan(phTai(12.05), 3.64, 0.01));
assert.ok(gan(phTai(12.10), 3.34, 0.01));
assert.ok(gan(phTai(12.15), 3.17, 0.01));
assert.ok(gan(phTai(12.20), 3.05, 0.01));

const taiTd = trangThaiBinh(12.00, C_MAU_A, 'pp');
assert.ok(gan(taiTd.cNaIon, 1.200 / 22.00, 1e-5));
assert.ok(gan(taiTd.cClIon, 1.200 / 22.00, 1e-5));
assert.ok(gan(taiTd.nPhanUng, 1.200, 1e-6));
assert.ok(gan(taiTd.nOHDu, 0, 1e-6));
assert.ok(gan(taiTd.nHDu, 0, 1e-6));

/* 3. Trạng thái hai chất chỉ thị và ngưỡng báo trước 2 giọt trên cả mẫu A lẫn 4 mức mẫu B */
for (const c of [C_MAU_A, ...MUC_MAU_B]) {
  const vTd = theTichTuongDuong(c, V_NAOH, C_HCL);
  const truoc3 = trangThaiBinh(vTd - 0.15, c, 'pp');
  assert.equal(truoc3.mau, 'hồng');
  assert.equal(truoc3.trangThai, 'chua_toi');

  for (const d of [BAO_TRUOC_ML, DROP_ML]) {
    const baoTruoc = trangThaiBinh(vTd - d, c, 'pp');
    assert.equal(baoTruoc.mau, 'hồng rất nhạt');
    assert.equal(baoTruoc.trangThai, 'chua_toi');
  }

  for (const d of [0, DROP_ML, DUNG_SAI_PP_ML]) {
    const hopLe = trangThaiBinh(vTd + d, c, 'pp');
    assert.equal(hopLe.mau, 'không màu');
    assert.equal(hopLe.trangThai, 'hop_le');
  }

  const qua = trangThaiBinh(vTd + 0.15, c, 'pp');
  assert.equal(qua.mau, 'không màu');
  assert.equal(qua.trangThai, 'qua_diem_cuoi');
}

/* Methyl orange đối chứng trên mẫu A */
assert.deepEqual(
  [trangThaiBinh(12.00, C_MAU_A, 'mo').mau, trangThaiBinh(12.00, C_MAU_A, 'mo').trangThai],
  ['vàng', 'chua_toi'],
);
for (const v of [12.05, 12.10, 12.15]) {
  const moOk = trangThaiBinh(v, C_MAU_A, 'mo');
  assert.equal(moOk.mau, 'da cam');
  assert.equal(moOk.trangThai, 'hop_le');
}
const moQua = trangThaiBinh(12.20, C_MAU_A, 'mo');
assert.equal(moQua.mau, 'đỏ');
assert.equal(moQua.trangThai, 'qua_diem_cuoi');

/* 4. Bấm toàn mức nhanh (1,70 mL) không bao giờ rơi vào cửa sổ hợp lệ của bất kỳ mẫu nào */
for (const c of [C_MAU_A, ...MUC_MAU_B]) {
  for (let k = 1; k <= 20; k++) {
    assert.notEqual(trangThaiBinh(k * ML_NHANH, c, 'pp').trangThai, 'hop_le');
    assert.notEqual(trangThaiBinh(k * ML_NHANH, c, 'mo').trangThai, 'hop_le');
  }
}

/* 5. Đường cong pH dừng đúng tại vMax */
const dc = duongCongPh(12.05, C_MAU_A);
assert.equal(dc[0][0], 0);
assert.equal(dc[dc.length - 1][0], 12.05);
assert.ok(dc.every(([v]) => v <= 12.05 + 1e-9));

/* 6. Thống kê lượt hợp lệ, bỏ lượt quá điểm cuối, điều kiện mở V_tb và hoàn thành bước 2 */
assert.equal(vDauTheoLuot(0), 0.00);
assert.equal(vDauTheoLuot(1), 0.40);
assert.equal(vDauTheoLuot(5), 0.00);
for (let s = 1; s <= 20; s++) {
  assert.ok(V_DAU_CHU_KY.includes(vDauTheoSeed(s)));
}

const rows = [
  { chiThi: 'pp', vDung: 12.00, trangThai: 'hop_le' },
  { chiThi: 'pp', vDung: 12.05, trangThai: 'hop_le' },
  { chiThi: 'pp', vDung: 13.60, trangThai: 'qua_diem_cuoi' },
];
let tk = thongKeLuot(rows, 'pp');
assert.equal(tk.soHopLe, 2);
assert.equal(tk.duBaLuot, false);
assert.equal(tk.vTb, null);
assert.equal(coNhomDuBa(rows), false);

rows.push({ chiThi: 'pp', vDung: 12.00, trangThai: 'hop_le' });
tk = thongKeLuot(rows, 'pp');
assert.equal(tk.soHopLe, 3);
assert.equal(tk.duBaLuot, true);
assert.ok(gan(tk.vTb, 12.017, 1e-3));
assert.ok(gan(tk.cTuVTb, 0.12017, 1e-4));

/* Thêm lượt quá điểm cuối không được làm lệch V_tb */
rows.push({ chiThi: 'pp', vDung: 14.00, trangThai: 'qua_diem_cuoi' });
assert.ok(gan(thongKeLuot(rows, 'pp').vTb, 12.017, 1e-3));

/* Đủ ≥ 3 lượt pp hợp lệ nhưng chưa có lượt mo hợp lệ thì chưa hoàn thành bước 2 */
assert.equal(coNhomDuBa(rows), true);
assert.equal(duDieuKienB2(rows, true), false);
rows.push({ chiThi: 'mo', vDung: 12.05, trangThai: 'hop_le' });
assert.equal(duDieuKienB2(rows, false), false);
assert.equal(duDieuKienB2(rows, true), true);

/* 7. Mẫu ẩn bước 3 (nongDoAn, seedMoi) và chấm nồng độ datNongDo */
const tapDaGap = new Set();
for (let s = 1; s <= 25; s++) {
  const c = nongDoAn(s);
  assert.ok(MUC_MAU_B.includes(c));
  tapDaGap.add(c);
  const s2 = seedMoi(s);
  assert.notEqual(nongDoAn(s2), c);
}
assert.equal(tapDaGap.size, MUC_MAU_B.length);
assert.equal(datNongDo(0.120, 0.120), true);
assert.equal(datNongDo(0.122, 0.120), true);
assert.equal(datNongDo(0.118, 0.120), true);
assert.equal(datNongDo(0.123, 0.120), false);
assert.equal(datNongDo(0.100, 0.090), false);

console.log('model.test.mjs · ĐẠT toàn bộ kiểm thử CHEM11-02.');
