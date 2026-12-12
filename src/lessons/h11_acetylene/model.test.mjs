/* Kiểm thử mô hình hoá học bài CHEM11-32 (Điều chế và thử tính chất của acetylene) */
import assert from 'node:assert/strict';
import {
  MUC_M_SAT,
  RANGE_V_SAT,
  dieuChe,
  theTichTai,
  sucThuocThu,
  dotKhi,
  vC2H2TheoGam,
  khoiLuongDatDenSat,
  seedMoi,
  datDuDoanV,
} from './model.js';

const gan = (a, b, eps = 0.02) => Math.abs(a - b) <= eps;

/* 1. Điều chế C₂H₂ ở hai tốc độ nhỏ H₂O (0,32 g đất đèn 80 % CaC₂) */
{
  const cham = dieuChe('cham');
  const nhanh = dieuChe('nhanh');
  assert.ok(gan(cham.nCaC2, 3.994, 0.002), 'nCaC2 ở 0,32 g đất đèn ≈ 3,994 mmol');
  assert.ok(gan(cham.vH2OPu, 0.1439, 0.0005), 'thể tích H₂O phản ứng hết CaC₂ ≈ 0,1439 mL');
  assert.ok(gan(cham.vH2ODu, 1.8561, 0.0005), 'lượng H₂O còn lại hoà huyền phù ≈ 1,856 mL');
  assert.ok(gan(cham.vC2H2, 99.01, 0.02), 'tổng thể tích C₂H₂ ở mức chậm ≈ 99,01 mL');
  assert.ok(gan(nhanh.vC2H2, cham.vC2H2, 1e-9), 'đổi tốc độ nhỏ H₂O không làm đổi tổng thể tích C₂H₂');
  assert.ok(gan(cham.thoiGian, cham.vH2OPu / 0.0125, 1e-6) && gan(cham.thoiGian, 11.51, 0.02), 'thời gian sinh hết khí ở mức chậm ≈ 11,51 s');
  assert.ok(gan(nhanh.thoiGian, nhanh.vH2OPu / 0.0375, 1e-6) && gan(nhanh.thoiGian, 3.84, 0.02), 'thời gian sinh hết khí ở mức nhanh ≈ 3,84 s');
  assert.ok(gan(cham.tocDoTb, 8.60, 0.02), 'tốc độ khí TB mức chậm ≈ 8,60 mL/s');
  assert.ok(gan(nhanh.tocDoTb, 25.80, 0.02), 'tốc độ khí TB mức nhanh ≈ 25,80 mL/s');
  assert.ok(gan(nhanh.tocDoTb / cham.tocDoTb, 3.0, 1e-6), 'tốc độ nhỏ gấp 3 lần thì tốc độ thoát khí gấp đúng 3,0 lần');
  assert.equal(cham.toaNhietManh, false);
  assert.equal(nhanh.toaNhietManh, true);
  assert.equal(theTichTai(0, 'cham').vKhi, 0);
  assert.ok(gan(theTichTai(cham.thoiGian / 2, 'cham').vKhi, cham.vC2H2 / 2, 0.02));
  assert.ok(gan(theTichTai(cham.thoiGian + 5, 'cham').vKhi, cham.vC2H2, 1e-6));
}

/* 2. Sục dòng khí C₂H₂ sạch qua Br₂, KMnO₄ và [Ag(NH₃)₂]OH */
{
  const br = sucThuocThu('Br2');
  assert.equal(br.hetThuocThu, true, 'Br₂ phản ứng hết, C₂H₂ dư');
  assert.ok(gan(br.nSanPham, 0.050, 1e-6), 'n(C₂H₂Br₄) = 0,050 mmol');
  assert.ok(gan(br.mgSanPham, 17.28, 0.02), 'm(C₂H₂Br₄) ≈ 17,28 mg');

  const km = sucThuocThu('KMnO4');
  assert.equal(km.hetThuocThu, true, 'KMnO₄ phản ứng hết, C₂H₂ dư');
  assert.ok(gan(km.nC2H2Can, 0.0075, 1e-6), 'tỉ lệ 3 : 8 chỉ cần 0,0075 mmol C₂H₂');
  assert.ok(gan(km.mgKetTua, 1.74, 0.02), 'm(MnO₂↓) ≈ 1,74 mg');

  const ag = sucThuocThu('Ag');
  assert.equal(ag.hetThuocThu, true, '[Ag(NH₃)₂]OH phản ứng hết, C₂H₂ dư');
  assert.ok(gan(ag.nSanPham, 0.050, 1e-6), 'n(C₂Ag₂) = 0,050 mmol');
  assert.ok(gan(ag.mgKetTua, 11.99, 0.02), 'm(C₂Ag₂↓) ≈ 11,99 mg');
}

/* 3. Đuổi không khí và đốt tia C₂H₂ ở đầu ống dẫn vuốt nhọn */
{
  const dk = dotKhi();
  assert.equal(dk.phanTramC, 92.3, '%C của C₂H₂ hiển thị 92,3 %');
  assert.equal(dk.phanTramCCh4, 74.9, '%C của CH₄ hiển thị 74,9 %');
  assert.ok(gan(dk.vDuoiKhi, 21.50, 0.03), '2,5 s đầu đẩy ≈ 21,50 mL khí đuổi sạch không khí');
  assert.ok(gan(dk.vDuoiKhi + dk.vChay, dk.dc.vC2H2, 1e-6));
  assert.equal(dk.khoiDen, true);
}

/* 4. Sát hạch dự đoán thể tích C₂H₂ theo khối lượng đất đèn ngẫu nhiên */
{
  assert.ok(gan(vC2H2TheoGam(0.16), 49.50, 0.02));
  assert.ok(gan(vC2H2TheoGam(0.24), 74.25, 0.02));
  assert.ok(gan(vC2H2TheoGam(0.40), 123.76, 0.02));
  assert.ok(gan(vC2H2TheoGam(0.48), 148.51, 0.02));

  /* Mức mặc định def = 100 mL không trùng đáp số nào trong MUC_M_SAT */
  for (const m of MUC_M_SAT) {
    assert.equal(datDuDoanV(RANGE_V_SAT.def, m), false, `mức mặc định ${RANGE_V_SAT.def} mL không được tự đạt với m = ${m}`);
  }
  assert.equal(datDuDoanV(50, 0.16), true);
  assert.equal(datDuDoanV(48, 0.16), true);
  assert.equal(datDuDoanV(46, 0.16), false);
  assert.equal(datDuDoanV(124, 0.40), true);
  assert.equal(datDuDoanV(120, 0.40), false);

  /* Phủ đủ 4 mức và không xen kẽ chẵn lẻ đều; seedMoi luôn đổi sang mức m mới */
  const thay = new Set();
  const day = [];
  for (let s = 1; s <= 50; s++) {
    const m = khoiLuongDatDenSat(s);
    const s2 = seedMoi(s);
    thay.add(m);
    day.push(m);
    assert.notEqual(s2, s);
    assert.notEqual(khoiLuongDatDenSat(s2), m, `seedMoi(${s}) phải đổi sang khối lượng đất đèn khác`);
  }
  assert.equal(thay.size, MUC_M_SAT.length, 'hàm băm phủ đủ cả 4 mức khối lượng đất đèn');
  const lapChuKi4 = day.every((v, i) => i < 4 || v === day[i % 4]);
  assert.equal(lapChuKi4, false, 'không lặp chu kì cố định 0,1,2,3');
}

console.log('model.test.mjs (CHEM11-32): ĐẠT toàn bộ phép kiểm.');
