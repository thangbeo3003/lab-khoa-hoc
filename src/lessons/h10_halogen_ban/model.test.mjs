/* Kiểm thử mô hình hoá học của bài CHEM10-05 (chạy: node app/src/lessons/h10_halogen_ban/model.test.mjs) */
import assert from 'node:assert/strict';
import {
  MUC_V_SAT,
  MUC_GIOT_SAT,
  dieuCheCl2,
  roRiKhi,
  phanUngHalogen,
  ongDoiChungNuoc,
  kiemXepHang,
  giotVuaDuI,
  theTichKISat,
  seedMoi,
  kiemSatHach,
  vungKhiDoc,
} from './model.js';

const gan = (a, b, tol = 0.02, msg = '') => {
  assert.ok(Math.abs(a - b) <= tol, `${msg}: mong đợi ${b} ± ${tol}, nhận ${a}`);
};

/* 1. Điều chế Cl₂ và rò rỉ an toàn (bước 2–3) */
{
  const cham = dieuCheCl2('cham');
  const nhanh = dieuCheCl2('nhanh');
  assert.equal(cham.thoiGian, 5.0);
  assert.equal(nhanh.thoiGian, 2.5);
  assert.equal(cham.thoiGian / nhanh.thoiGian, 2.0);
  assert.equal(cham.vungPhong, 'An toàn');
  assert.equal(vungKhiDoc(0.08), 'An toàn');
  assert.equal(vungKhiDoc(0.5), 'Cảnh báo');
  assert.equal(vungKhiDoc(0.9), 'Nguy hiểm');

  const r1 = roRiKhi('quat');
  const r2 = roRiKhi('naoh');
  assert.equal(r1.vungDinh, 'Nguy hiểm');
  assert.equal(r2.vungSauSua, 'An toàn');
}

/* 2. Bước 4: Cl₂ + NaBr (2,0 mL NaBr 0,10 M = 0,200 mmol Br⁻) */
{
  const k10 = phanUngHalogen('Cl2', 'NaBr', 10);
  assert.equal(k10.coPhanUng, true);
  gan(k10.nSanPham, 0.025, 1e-6, 'n(Br2) 10 giọt');
  gan(k10.mgSanPham, 4.00, 0.01, 'm(Br2) 10 giọt');
  gan(k10.nIonCon, 0.150, 1e-6, 'n(Br-) còn 10 giọt');
  gan(k10.nongDoSanPham, 0.010, 1e-4, '[Br2] 10 giọt');
  gan(k10.nongDoCation, 0.080, 1e-4, '[Na+] 10 giọt');

  const k20 = phanUngHalogen('Cl2', 'NaBr', 20);
  gan(k20.nSanPham, 0.050, 1e-6, 'n(Br2) 20 giọt');
  gan(k20.mgSanPham, 7.99, 0.01, 'm(Br2) 20 giọt');
  gan(k20.nIonCon, 0.100, 1e-6, 'n(Br-) còn 20 giọt');
  gan(k20.nongDoSanPham, 0.01667, 1e-4, '[Br2] 20 giọt');

  const k40 = phanUngHalogen('Cl2', 'NaBr', 40);
  gan(k40.nSanPham, 0.100, 1e-6, 'n(Br2) 40 giọt');
  gan(k40.mgSanPham, 15.98, 0.01, 'm(Br2) 40 giọt');
  gan(k40.nIonCon, 0, 1e-6, 'Br- vừa hết ở 40 giọt');
  gan(k40.nHalDu, 0, 1e-6, 'Cl2 vừa hết ở 40 giọt');
}

/* 3. Bước 5: Cl₂ + KI (2,0 mL KI 0,10 M = 0,200 mmol I⁻) và thử hồ tinh bột */
{
  const k20 = phanUngHalogen('Cl2', 'KI', 20);
  assert.equal(k20.coPhanUng, true);
  gan(k20.mgSanPham, 12.69, 0.01, 'm(I2) 20 giọt');
  gan(k20.nIonCon, 0.100, 1e-6, 'I- còn 20 giọt');
  assert.equal(k20.coKetTua, false);
  assert.equal(k20.mgKetTua, 0);

  const k40 = phanUngHalogen('Cl2', 'KI', 40);
  gan(k40.nIonCon, 0, 1e-6, 'I- hết ở 40 giọt');
  assert.equal(k40.coKetTua, true);
  gan(k40.mgKetTua, 25.38, 0.01, 'm(I2↓) 40 giọt');

  const k50 = phanUngHalogen('Cl2', 'KI', 50);
  gan(k50.nHalDu, 0.025, 1e-6, 'Cl2 dư 50 giọt');
  assert.equal(k50.coKetTua, true);
  gan(k50.mgKetTua, 25.38, 0.01, 'm(I2↓) 50 giọt');
  gan(k50.nongDoCation, 0.200 / 4.5, 1e-4, '[K+] 50 giọt');

  const k20tb = phanUngHalogen('Cl2', 'KI', 20, 2.0, true);
  assert.equal(k20tb.nhanHienTuong, 'xanh đen');
  assert.equal(k20tb.vTong, 3.5);
  const refTb = ongDoiChungNuoc('KI', 20, 2.0, true);
  assert.equal(refTb.nhanHienTuong, 'không màu');
  assert.equal(refTb.vTong, 3.5);
}

/* 4. Bước 6: Br₂ + KI, H₂O, NaCl */
{
  const ki20 = phanUngHalogen('Br2', 'KI', 20);
  assert.equal(ki20.coPhanUng, true);
  gan(ki20.mgSanPham, 12.69, 0.01, 'Br2 + KI 20 giọt');
  assert.equal(ki20.coKetTua, false);

  const ki50 = phanUngHalogen('Br2', 'KI', 50);
  assert.equal(ki50.coKetTua, true);
  gan(ki50.mgKetTua, 25.38, 0.01, 'Br2 + KI 50 giọt');

  const nacl20 = phanUngHalogen('Br2', 'NaCl', 20);
  const w20 = phanUngHalogen('Br2', 'H2O', 20);
  assert.equal(nacl20.coPhanUng, false);
  gan(nacl20.nongDoHal, 0.01667, 1e-4, '[Br2] trong NaCl 20 giọt');
  assert.equal(nacl20.nongDoHal, w20.nongDoHal);
  assert.equal(nacl20.mau, w20.mau);
}

/* 5. Bước 7: I₂ + NaBr, H₂O, NaCl */
{
  const nabr20 = phanUngHalogen('I2', 'NaBr', 20);
  const nacl20 = phanUngHalogen('I2', 'NaCl', 20);
  const w20 = phanUngHalogen('I2', 'H2O', 20);
  assert.equal(nabr20.coPhanUng, false);
  assert.equal(nacl20.coPhanUng, false);
  gan(nabr20.nongDoHal, 0.00333, 1e-4, '[I2] trong NaBr 20 giọt');
  assert.equal(nabr20.nongDoHal, w20.nongDoHal);
  assert.equal(nacl20.nongDoHal, w20.nongDoHal);
  assert.equal(nabr20.mau, w20.mau);
}

/* 6. Bước 8: Chấm xếp thứ tự tính oxi hoá */
{
  const ok = kiemXepHang(['Cl2', 'Br2', 'I2']);
  assert.equal(ok.dat, true);
  assert.deepEqual(ok.sai, []);

  const bad = kiemXepHang(['Br2', 'Cl2', 'I2']);
  assert.equal(bad.dat, false);
  assert.deepEqual(bad.sai, [0, 1]);
}

/* 7. Bước 9: Sát hạch dừng đúng mốc tách I₂ theo seed */
{
  assert.equal(giotVuaDuI(0.5), 10);
  assert.equal(giotVuaDuI(1.0), 20);
  assert.equal(giotVuaDuI(1.5), 30);

  assert.equal(kiemSatHach(9, 0.5), 'thieu');
  assert.equal(kiemSatHach(10, 0.5), 'dat');
  assert.equal(kiemSatHach(11, 0.5), 'dat');
  assert.equal(kiemSatHach(12, 0.5), 'du');

  assert.equal(kiemSatHach(19, 1.0), 'thieu');
  assert.equal(kiemSatHach(20, 1.0), 'dat');
  assert.equal(kiemSatHach(21, 1.0), 'dat');
  assert.equal(kiemSatHach(22, 1.0), 'du');

  assert.equal(kiemSatHach(29, 1.5), 'thieu');
  assert.equal(kiemSatHach(30, 1.5), 'dat');
  assert.equal(kiemSatHach(31, 1.5), 'dat');
  assert.equal(kiemSatHach(32, 1.5), 'du');

  /* Không lựa chọn nào đạt bằng một lần bấm */
  const maxBuoc = Math.max(...MUC_GIOT_SAT);
  for (const v of MUC_V_SAT) {
    assert.ok(maxBuoc < giotVuaDuI(v), `mức chọn tối đa (${maxBuoc}) phải nhỏ hơn mốc G (${giotVuaDuI(v)})`);
  }

  /* seedMoi luôn ra thể tích khác lượt trước */
  for (let s = 1; s <= 50; s += 1) {
    assert.notEqual(theTichKISat(seedMoi(s)), theTichKISat(s), `seedMoi(${s}) phải đổi thể tích`);
  }

  /* Khối lượng kết tủa ở mốc vừa đủ của từng mức V */
  gan(phanUngHalogen('Cl2', 'KI', 10, 0.5).mgKetTua, 6.35, 0.01, 'm(I2↓) V=0,5 mL');
  gan(phanUngHalogen('Cl2', 'KI', 20, 1.0).mgKetTua, 12.69, 0.01, 'm(I2↓) V=1,0 mL');
  gan(phanUngHalogen('Cl2', 'KI', 30, 1.5).mgKetTua, 19.04, 0.01, 'm(I2↓) V=1,5 mL');
}

console.log('CHEM10-05 model.test.mjs: ĐẠT (7 nhóm kiểm thử)');
