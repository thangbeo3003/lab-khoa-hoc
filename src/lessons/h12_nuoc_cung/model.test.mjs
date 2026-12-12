/* Kiểm thử mô hình tính toán bài CHEM12-46 · Nước cứng và các cách làm mềm nước */
import assert from 'node:assert/strict';
import {
  M_CACO3, M_CA_HCO3_2, M_CACL2, M_NA2CO3, M_CO2, M_SOAP, M_STEARAT_CA,
  PT_PHAN_TU, LOI_SAI_SAT_HACH,
  doCungMgL, thuXaPhong, dunSoiMau, ketTuaNa2CO3, traoDoiIon, thuSatHach,
  chiSoHoanVi, xao, seedMoi, kiemNhan,
} from './model.js';

const gan = (a, b, eps = 1e-3) => assert.ok(Math.abs(a - b) <= eps, `Kỳ vọng ${a} ≈ ${b} (±${eps})`);

/* 1. Khối lượng mol từ formula.js */
gan(M_CACO3, 100.086, 1e-3);
gan(M_CA_HCO3_2, 162.11, 1e-3);
gan(M_CACL2, 110.978, 1e-3);
gan(M_NA2CO3, 105.988, 1e-3);
gan(M_CO2, 44.009, 1e-3);
gan(M_SOAP, 306.466, 1e-3);
gan(M_STEARAT_CA, 607.03, 1e-3);

/* 2. Cân bằng 5 phương trình phân tử bằng equation() */
assert.deepEqual(PT_PHAN_TU.nhietPhan.lhs.map((x) => x.coef), [1]);
assert.deepEqual(PT_PHAN_TU.nhietPhan.rhs.map((x) => x.coef), [1, 1, 1]);
assert.deepEqual(PT_PHAN_TU.ketTuaTam.lhs.map((x) => x.coef), [1, 1]);
assert.deepEqual(PT_PHAN_TU.ketTuaTam.rhs.map((x) => x.coef), [1, 2]);
assert.deepEqual(PT_PHAN_TU.ketTuaVinh.lhs.map((x) => x.coef), [1, 1]);
assert.deepEqual(PT_PHAN_TU.ketTuaVinh.rhs.map((x) => x.coef), [1, 2]);
assert.deepEqual(PT_PHAN_TU.xaPhongTam.lhs.map((x) => x.coef), [2, 1]);
assert.deepEqual(PT_PHAN_TU.xaPhongTam.rhs.map((x) => x.coef), [1, 2]);
assert.deepEqual(PT_PHAN_TU.xaPhongVinh.lhs.map((x) => x.coef), [2, 1]);
assert.deepEqual(PT_PHAN_TU.xaPhongVinh.rhs.map((x) => x.coef), [1, 2]);

/* 3. Bàn dun (bước 2): hai cặp ống 4,0 mL mẫu 0,005 M + 6 giọt C₁₇H₃₅COONa 0,10 M */
{
  const tamDun = dunSoiMau('tam_thoi', true);
  gan(tamDun.doCungTruoc, 500.43, 0.05);
  gan(tamDun.caco3Mmol, 0.02, 1e-6);
  gan(tamDun.caco3Mg, 2.0017, 0.01);
  gan(tamDun.co2Mg, 0.8802, 0.01);
  gan(tamDun.doCungSau, 0, 1e-6);
  gan(tamDun.xaPhong.stearatMg, 0, 1e-6);
  assert.equal(tamDun.xaPhong.caoBotCm, 4.2);
  gan(tamDun.xaPhong.foamK, 4.2 / 7.6, 1e-3);
  gan(tamDun.xaPhong.vTongMl, 4.3, 1e-6);

  for (const [loai, dun] of [['tam_thoi', false], ['vinh_cuu', false], ['vinh_cuu', true]]) {
    const kq = dunSoiMau(loai, dun);
    gan(kq.caco3Mmol, 0, 1e-6);
    gan(kq.doCungSau, 500.43, 0.05);
    gan(kq.xaPhong.stearatMmol, 0.015, 1e-6);
    gan(kq.xaPhong.stearatMg, 9.1055, 0.01);
    gan(kq.xaPhong.caSauSoapMmol, 0.005, 1e-6);
    assert.equal(kq.xaPhong.caoBotCm, 0);
    assert.equal(kq.xaPhong.foamK, 0);
  }
}

/* 4. Bàn ket_tua (bước 3): 2 giọt thiếu · 4 giọt vừa đủ · 6 giọt dư · đối chứng H₂O */
{
  for (const loai of ['tam_thoi', 'vinh_cuu']) {
    const thieu = ketTuaNa2CO3(loai, 2, false);
    assert.equal(thieu.trangThaiLuong, 'thiếu');
    gan(thieu.caco3Mmol, 0.01, 1e-6);
    gan(thieu.caco3Mg, 1.0009, 0.01);
    gan(thieu.caConMmol, 0.01, 1e-6);
    gan(thieu.doCungSau, 244.11, 0.05);
    gan(thieu.xaPhong.stearatMg, 6.0703, 0.01);
    assert.equal(thieu.xaPhong.caoBotCm, 1.4);
    gan(thieu.xaPhong.foamK, 1.4 / 7.6, 1e-3);

    const du4 = ketTuaNa2CO3(loai, 4, false);
    assert.equal(du4.trangThaiLuong, 'vừa đủ');
    gan(du4.caco3Mmol, 0.02, 1e-6);
    gan(du4.caco3Mg, 2.0017, 0.01);
    gan(du4.caConMmol, 0, 1e-6);
    gan(du4.naDuMmol, 0, 1e-6);
    gan(du4.doCungSau, 0, 1e-6);
    assert.equal(du4.xaPhong.caoBotCm, 4.2);

    const du6 = ketTuaNa2CO3(loai, 6, false);
    assert.equal(du6.trangThaiLuong, 'dư');
    gan(du6.caConMmol, 0, 1e-6);
    gan(du6.naDuMmol, 0.01, 1e-6);
    gan(du6.doCungSau, 0, 1e-6);
    assert.equal(du6.xaPhong.caoBotCm, 4.2);

    const dc2 = ketTuaNa2CO3(loai, 2, true);
    const dc4 = ketTuaNa2CO3(loai, 4, true);
    const dc6 = ketTuaNa2CO3(loai, 6, true);
    gan(dc2.doCungSau, 488.22, 0.05);
    gan(dc4.doCungSau, 476.6, 0.05);
    gan(dc6.doCungSau, 465.52, 0.05);
    assert.equal(dc4.xaPhong.caoBotCm, 0);
    gan(dc4.xaPhong.stearatMg, 9.1055, 0.01);
  }
}

/* 5. Bàn ion (bước 4): 10,0 mL mẫu qua cột nhựa RNa, trích 4,0 mL trước và sau cột */
{
  for (const loai of ['tam_thoi', 'vinh_cuu']) {
    const ion = traoDoiIon(loai);
    gan(ion.caVaoMmol, 0.05, 1e-6);
    gan(ion.caGiuMmol, 0.05, 1e-6);
    gan(ion.caRaCotMmol, 0, 1e-6);
    gan(ion.naPhongThichMmol, 0.1, 1e-6);
    gan(ion.rnaConMmol, 0.4, 1e-6);
    gan(ion.naTrongOngSau, 0.04, 1e-6);
    assert.equal(ion.vConTrongCocMl, 6.0);
    gan(ion.doCungTruoc, 500.43, 0.05);
    gan(ion.doCungSau, 0, 1e-6);
    assert.equal(ion.truocCot.caoBotCm, 0);
    gan(ion.truocCot.stearatMg, 9.1055, 0.01);
    assert.equal(ion.sauCot.caoBotCm, 4.2);
    gan(ion.sauCot.stearatMg, 0, 1e-6);
  }
}

/* 6. Bước 5 Sát hạch: 3,00 mL mẫu ẩn (0,0075 M), đun cách thuỷ 4 phút + nguội 2 phút, 8 giọt xà phòng */
{
  const mem = thuSatHach('mem');
  gan(mem.caco3Mg, 0, 1e-6);
  gan(mem.doCungTruoc, 0, 1e-6);
  assert.equal(mem.xaPhong.caoBotCm, 5.6);
  gan(mem.xaPhong.foamK, 5.6 / 7.6, 1e-3);

  const tam = thuSatHach('tam_thoi');
  gan(tam.doCungTruoc, 750.645, 0.05);
  gan(tam.caco3Mmol, 0.0225, 1e-6);
  gan(tam.caco3Mg, 2.2519, 0.01);
  assert.equal(tam.xaPhong.caoBotCm, 5.6);
  gan(tam.xaPhong.foamK, 5.6 / 7.6, 1e-3);

  const vinh = thuSatHach('vinh_cuu');
  gan(vinh.doCungTruoc, 750.645, 0.05);
  gan(vinh.caco3Mg, 0, 1e-6);
  gan(vinh.xaPhong.stearatMmol, 0.02, 1e-6);
  gan(vinh.xaPhong.stearatMg, 12.1406, 0.01);
  gan(vinh.xaPhong.caSauSoapMmol, 0.0025, 1e-6);
  assert.equal(vinh.xaPhong.caoBotCm, 0);
}

/* 7. Hàm xáo hoán vị, đổi seed và chấm nhãn Sát hạch */
{
  assert.equal(LOI_SAI_SAT_HACH, 'Chưa đúng. Bấm Làm lại để thử đề mới.');
  const seq = Array.from({ length: 12 }, (_, i) => chiSoHoanVi(i + 1));
  const xenKeDeu = seq.every((v, i) => i === 0 || (v % 2) !== (seq[i - 1] % 2));
  assert.equal(xenKeDeu, false, 'xao(seed) không được xen kẽ chẵn lẻ đều');

  for (let s = 1; s <= 20; s++) {
    const s2 = seedMoi(s);
    assert.notDeepEqual(xao(s2), xao(s), 'seedMoi phải sinh hoán vị khác hoán vị vừa làm');
    const dung = xao(s);
    assert.equal(kiemNhan(dung, s).dat, true);
    assert.equal(kiemNhan({ X: dung.Y, Y: dung.X, Z: dung.Z }, s).dat, false);
    assert.equal(kiemNhan({ X: 'Nước mềm', Y: 'Nước mềm', Z: 'Nước cứng vĩnh cửu' }, s).trung, true);
    assert.equal(kiemNhan({ X: 'Nước mềm', Y: 'Nước mềm', Z: 'Nước cứng vĩnh cửu' }, s).dat, false);
    assert.equal(kiemNhan({ X: dung.X, Y: dung.Y }, s).du, false);
    assert.equal(kiemNhan({ X: dung.X, Y: dung.Y }, s).dat, false);
  }
}

/* 8. Quy đổi độ cứng chuẩn QCVN */
gan(doCungMgL(0.02, 4.0), 500.43, 0.05);
assert.equal(doCungMgL(0, 4.0), 0);
assert.equal(thuXaPhong(0.02, 4.0, 6).caoBotCm, 0);

console.log('ĐẠT model.test.mjs · CHEM12-46 (tất cả phép kiểm đều qua)');
