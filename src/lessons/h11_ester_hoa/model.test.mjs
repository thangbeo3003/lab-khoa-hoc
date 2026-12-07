/* Kiểm thử mô hình hoá học bài CHEM11-47 · Phản ứng ester hoá: điều chế ethyl acetate.
   Chạy: node app/src/lessons/h11_ester_hoa/model.test.mjs */

import assert from 'node:assert/strict';
import {
  M_ACID, M_ETOH, M_ESTER, M_H2O,
  K_EQ, V_ETOH_B2, V_ETOH_B3, T_B2, T_B3, TI_LE_LIST, TG_B3, MUC_TIEU, PT_ESTER,
  heSoNhiet, esterHoa, duongCong, duHaiCap, mucTieu, seedMoi, datDich,
} from './model.js';

const gan = (a, b, tol, msg) => {
  assert.ok(Math.abs(a - b) <= tol, `${msg}: đo ${a}, kỳ vọng ${b} (±${tol})`);
};

/* 1. Cân bằng phương trình và bảo toàn khối lượng mol */
assert.equal(PT_ESTER.text, 'C₂H₄O₂ + C₂H₆O → C₄H₈O₂ + H₂O');
gan(M_ACID, 60.052, 1e-4, 'M(CH₃COOH)');
gan(M_ETOH, 46.069, 1e-4, 'M(C₂H₅OH)');
gan(M_ESTER, 88.106, 1e-4, 'M(CH₃COOC₂H₅)');
gan(M_H2O, 18.015, 1e-4, 'M(H₂O)');
gan(M_ACID + M_ETOH, M_ESTER + M_H2O, 1e-6, 'Bảo toàn khối lượng mol');

/* 2. Kiểm tra hằng số cân bằng K = 4 ở cả 3 tỉ lệ 1 : 1, 2 : 1, 3 : 1 */
for (const [tl, xExp, hCbExp] of [[1, 23.0597, 67.32], [2, 29.0735, 84.88], [3, 30.9984, 90.50]]) {
  const r = esterHoa(tl, true, 15, T_B2, V_ETOH_B2, true);
  gan(r.nEtoh0, 34.2530, 1e-3, `nEtoh0 tỉ lệ ${tl}:1`);
  gan(r.xCb, xExp, 1e-3, `xCb tỉ lệ ${tl}:1`);
  gan(r.hCb, hCbExp, 1e-2, `H_cb tỉ lệ ${tl}:1`);
  const kTinh = (r.xCb * r.xCb) / ((r.nAcid0 - r.xCb) * (r.nEtoh0 - r.xCb));
  gan(kTinh, K_EQ, 1e-6, `K_c tính ngược ở ${tl}:1`);
}

/* 3. Tách lớp trước và sau khi thêm 3,0 mL NaCl bão hoà */
{
  const truoc = esterHoa(2, true, 15, T_B2, V_ETOH_B2, false);
  gan(truoc.h, 82.23, 1e-2, 'H trước NaCl');
  gan(truoc.vTong, 6.5, 1e-4, 'vTong trước NaCl');
  assert.equal(truoc.vLop, 0);
  assert.equal(truoc.tachLop, false);
  assert.equal(truoc.kLop, 0);

  const sau = esterHoa(2, true, 15, T_B2, V_ETOH_B2, true);
  gan(sau.h, 82.23, 1e-2, 'H sau NaCl không đổi');
  gan(sau.vTong, 9.5, 1e-4, 'vTong sau NaCl');
  gan(sau.vLop, 2.50, 1e-2, 'vLop sau NaCl');
  assert.equal(sau.tachLop, true);
  gan(sau.kLop, 0.263, 1e-3, 'kLop sau NaCl');
}

/* 4. Bước 2 ở 70 °C, vEtoh = 2,0 mL, sau khi thêm NaCl bão hoà */
{
  const r15 = esterHoa(1, true, 5);
  gan(r15.h, 46.12, 1e-2, '1:1 · 5 phút H');
  gan(r15.nEster, 15.796, 1e-3, '1:1 · 5 phút nEster');
  gan(r15.mEsterMg, 1391.8, 0.1, '1:1 · 5 phút mEsterMg');
  gan(r15.vTong, 7.5, 1e-4, '1:1 vTong');
  gan(r15.vLop, 1.29, 1e-2, '1:1 · 5 phút vLop');
  gan(r15.kLop, 0.172, 1e-3, '1:1 · 5 phút kLop');
  assert.equal(r15.tachLop, true);

  const r110 = esterHoa(1, true, 10);
  gan(r110.h, 60.64, 1e-2, '1:1 · 10 phút H');
  gan(r110.mEsterMg, 1830.1, 0.1, '1:1 · 10 phút mEsterMg');
  gan(r110.vLop, 1.78, 1e-2, '1:1 · 10 phút vLop');
  gan(r110.kLop, 0.237, 1e-3, '1:1 · 10 phút kLop');

  const r115 = esterHoa(1, true, 15);
  gan(r115.h, 65.22, 1e-2, '1:1 · 15 phút H');
  gan(r115.nEster, 22.339, 1e-3, '1:1 · 15 phút nEster');
  gan(r115.mEsterMg, 1968.2, 0.1, '1:1 · 15 phút mEsterMg');
  gan(r115.vLop, 1.93, 1e-2, '1:1 · 15 phút vLop');
  gan(r115.kLop, 0.258, 1e-3, '1:1 · 15 phút kLop');

  const r215 = esterHoa(2, true, 15);
  gan(r215.h, 82.23, 1e-2, '2:1 · 15 phút H');
  gan(r215.mEsterMg, 2481.5, 0.1, '2:1 · 15 phút mEsterMg');
  gan(r215.vTong, 9.5, 1e-4, '2:1 vTong');
  gan(r215.vLop, 2.50, 1e-2, '2:1 · 15 phút vLop');
  gan(r215.kLop, 0.263, 1e-3, '2:1 · 15 phút kLop');

  const r315 = esterHoa(3, true, 15);
  gan(r315.h, 87.67, 1e-2, '3:1 · 15 phút H');
  gan(r315.mEsterMg, 2645.8, 0.1, '3:1 · 15 phút mEsterMg');
  gan(r315.vTong, 11.5, 1e-4, '3:1 vTong');
  gan(r315.vLop, 2.68, 1e-2, '3:1 · 15 phút vLop');
  gan(r315.kLop, 0.233, 1e-3, '3:1 · 15 phút kLop');

  /* Đối chứng không xúc tác */
  const k1 = esterHoa(1, false, 15);
  gan(k1.h, 3.78, 1e-2, 'KXT 1:1 · 15 phút H');
  gan(k1.vTong, 7.0, 1e-4, 'KXT 1:1 vTong');
  assert.equal(k1.vLop, 0);
  assert.equal(k1.tachLop, false);

  const k3 = esterHoa(3, false, 15);
  gan(k3.h, 5.08, 1e-2, 'KXT 3:1 · 15 phút H');
  gan(k3.vTong, 11.0, 1e-4, 'KXT 3:1 vTong');
  assert.equal(k3.vLop, 0);
  assert.equal(k3.tachLop, false);
}

/* 5. Điều kiện hoàn thành bước 2 duHaiCap(rows) */
assert.equal(duHaiCap([]), false);
assert.equal(duHaiCap([{ tiLe: 1, tg: 5 }, { tiLe: 2, tg: 15 }]), false);
assert.equal(duHaiCap([{ tiLe: 1, tg: 5 }, { tiLe: 1, tg: 15 }]), false);
assert.equal(duHaiCap([{ tiLe: 1, tg: 15 }, { tiLe: 3, tg: 15 }]), false);
assert.equal(duHaiCap([{ tiLe: 1, tg: 5 }, { tiLe: 1, tg: 15 }, { tiLe: 3, tg: 15 }]), true);

/* 6. Bước 3 Sát hạch ở 60 °C, vEtoh = 1,5 mL: nghiệm duy nhất từng mục tiêu */
gan(heSoNhiet(T_B2), 1.0, 1e-6, 'heSoNhiet(70)');
gan(heSoNhiet(T_B3), 0.5, 1e-6, 'heSoNhiet(60)');

const kyVong = [
  { mt: MUC_TIEU[0], tl: 3, tg: 12, h: 67.87, mg: 1536.3, vTong: 9.5, vLop: 1.45, kLop: 0.153 },
  { mt: MUC_TIEU[1], tl: 2, tg: 18, h: 74.27, mg: 1681.0, vTong: 8.0, vLop: 1.61, kLop: 0.202 },
  { mt: MUC_TIEU[2], tl: 3, tg: 24, h: 84.84, mg: 1920.3, vTong: 9.5, vLop: 1.88, kLop: 0.198 },
];

for (const kv of kyVong) {
  const trung = [];
  for (const tl of TI_LE_LIST) {
    for (const tg of TG_B3) {
      const r = esterHoa(tl, true, tg, T_B3, V_ETOH_B3, true);
      if (datDich(r.h, kv.mt)) trung.push({ tl, tg, r });
    }
  }
  assert.equal(trung.length, 1, `Mục tiêu ${kv.mt.id} phải có đúng 1 cấu hình đạt`);
  assert.equal(trung[0].tl, kv.tl);
  assert.equal(trung[0].tg, kv.tg);
  gan(trung[0].r.h, kv.h, 1e-2, `Mục tiêu ${kv.mt.id} H`);
  gan(trung[0].r.mEsterMg, kv.mg, 0.1, `Mục tiêu ${kv.mt.id} mg`);
  gan(trung[0].r.vTong, kv.vTong, 1e-4, `Mục tiêu ${kv.mt.id} vTong`);
  gan(trung[0].r.vLop, kv.vLop, 1e-2, `Mục tiêu ${kv.mt.id} vLop`);
  gan(trung[0].r.kLop, kv.kLop, 1e-3, `Mục tiêu ${kv.mt.id} kLop`);
}

/* Tỉ lệ 1 : 1 ở 60 °C sau 24 phút chỉ đạt 63,11 %, không đạt mục tiêu nào */
{
  const r124 = esterHoa(1, true, 24, T_B3, V_ETOH_B3, true);
  gan(r124.h, 63.11, 1e-2, '1:1 · 24 phút ở 60 °C');
  for (const mt of MUC_TIEU) assert.equal(datDich(r124.h, mt), false);
}

/* 7. Đồ thị và hàm xáo seed */
const pts = duongCong(1, true, 15, T_B2, V_ETOH_B2, 30);
assert.equal(pts.length, 31);
assert.equal(pts[0][0], 0);
assert.equal(pts[0][1], 0);
gan(pts[30][1], 65.22, 1e-2, 'Điểm cuối đường cong 1:1 · 15 phút');

const dsId = Array.from({ length: 20 }, (_, i) => mucTieu(i + 1).id);
assert.ok(dsId.includes('A') && dsId.includes('B') && dsId.includes('C'), 'Phủ đủ A, B, C');
assert.ok(dsId.some((v, i) => i > 0 && v === dsId[i - 1]), 'Không xen kẽ đều');
for (let s = 1; s <= 20; s++) {
  assert.notEqual(mucTieu(seedMoi(s)).id, mucTieu(s).id, `seedMoi(${s}) phải đổi mục tiêu`);
}

console.log('CHEM11-47 model.test.mjs: ĐẠT');
