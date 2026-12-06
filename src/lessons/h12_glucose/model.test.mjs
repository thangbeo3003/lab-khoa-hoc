import {
  LUONG, THOI_GIAN, MAU, DUONG, DS_DUONG, DS_SAT_HACH, SEED_MAX,
  theTichCuOH2, theTichTollens, luongChatCuOH2, thuCuOH2, thuTollens, seedPhien, xao, kiemNhan,
} from './model.js';

let fail = 0;
const ok = (name, cond, info = '') => {
  console.log((cond ? 'đạt  ' : 'HỎNG ') + name + (info ? '  ' + info : ''));
  if (!cond) fail++;
};

/* 1. Ba đường đều hoà tan Cu(OH)₂ ở nhiệt độ thường */
DS_DUONG.forEach((d) => {
  const kq = thuCuOH2(d, false);
  ok(`${d} + Cu(OH)₂ ở nhiệt độ thường: tan = true, xanh lam, chưa có Cu₂O`, kq.tan === true && kq.mau === MAU.phuc && kq.cu2o === false, kq.chip);
});

/* 2. Khi đun nóng với Cu(OH)₂: chỉ glucose và fructose cho kết tủa đỏ gạch Cu₂O; saccharose không */
ok('đun glucose + Cu(OH)₂: cu2o = true, màu đỏ gạch', thuCuOH2('glucose', true).cu2o === true && thuCuOH2('glucose', true).mau === MAU.cu2o);
ok('đun fructose + Cu(OH)₂: cu2o = true, màu đỏ gạch', thuCuOH2('fructose', true).cu2o === true && thuCuOH2('fructose', true).mau === MAU.cu2o);
ok('đun saccharose + Cu(OH)₂: cu2o = false, vẫn xanh lam', thuCuOH2('saccharose', true).cu2o === false && thuCuOH2('saccharose', true).mau === MAU.phuc);

/* 3. Thuốc thử Tollens ngâm nóng: chỉ glucose và fructose tráng bạc; saccharose không */
ok('glucose + Tollens: bac = true', thuTollens('glucose').bac === true);
ok('fructose + Tollens: bac = true', thuTollens('fructose').bac === true);
ok('saccharose + Tollens: bac = false', thuTollens('saccharose').bac === false);

/* 4. Công thức phân tử trong DUONG */
ok('công thức glucose và fructose là C₆H₁₂O₆, saccharose là C₁₂H₂₂O₁₁',
  DUONG.glucose.f === 'C₆H₁₂O₆' && DUONG.fructose.f === 'C₆H₁₂O₆' && DUONG.saccharose.f === 'C₁₂H₂₂O₁₁');

/* 5. Thể tích dung dịch và tỉ lệ mol NaOH dư so với CuSO₄, đường 10 % dư so với Cu(OH)₂ */
const mGlu = luongChatCuOH2('glucose');
const mSac = luongChatCuOH2('saccharose');
ok('NaOH dư so với Cu²⁺ (n(OH⁻) > 2·n(Cu²⁺))', mGlu.nOH > 2 * mGlu.nCu, `${mGlu.nOH.toFixed(2)} mmol > ${(2 * mGlu.nCu).toFixed(2)} mmol`);
ok('đường 10 % đủ mol hoà tan 0,1 mmol Cu(OH)₂ theo tỉ lệ 2 : 1 (cả glucose/fructose và saccharose)',
  mGlu.nDuong > 2 * mGlu.nCuOH2 && mSac.nDuong > 2 * mSac.nCuOH2, `${mGlu.nDuong.toFixed(2)} và ${mSac.nDuong.toFixed(2)} mmol > ${(2 * mGlu.nCuOH2).toFixed(2)} mmol`);
ok('thể tích ống bàn Cu(OH)₂ vừa ống nghiệm 15 mL', theTichCuOH2(true, true) === 2.5 && theTichCuOH2(true, true) < LUONG.ongMlMax);
ok('thể tích ống bàn Tollens vừa ống nghiệm 15 mL và mỗi lần hút 1 mL',
  theTichTollens(true, true) === 3 && theTichTollens(true, true) < LUONG.ongMlMax && LUONG.tollensHutMl === 1);
ok('sức chứa cốc thải và mức nước cốc hợp lệ', LUONG.cocThaiMl === 120 && LUONG.mucNuocCoc === 0.55);
ok('thời gian các giai đoạn dương và đúng bảng thiết kế',
  THOI_GIAN.taoKetTua === 1.5 && THOI_GIAN.lac === 1.5 && THOI_GIAN.chotTan === 0.2 && THOI_GIAN.dun === 4 && THOI_GIAN.trangBac === 6);

/* 6. Sát hạch: xao(seed) và kiemNhan(gan, seed) */
const s1 = xao(1), s2 = xao(2);
ok('xao(1) là hoán vị của glucose và saccharose (X = glucose, Y = saccharose)',
  s1.X === 'glucose' && s1.Y === 'saccharose' && DS_SAT_HACH.includes(s1.X) && DS_SAT_HACH.includes(s1.Y));
ok('xao(1) khác xao(2)', s1.X !== s2.X && s1.Y !== s2.Y, `${s1.X}/${s1.Y} vs ${s2.X}/${s2.Y}`);
ok('xao cố định theo seed', xao(1).X === xao(1).X && xao(2).X === s2.X);
const dayXao = Array.from({ length: 12 }, (_, i) => xao(i + 1).X);
const coGiu = dayXao.some((v, i) => i > 0 && v === dayXao[i - 1]);
const coDoi = dayXao.some((v, i) => i > 0 && v !== dayXao[i - 1]);
ok('xao không xen kẽ đều theo chẵn lẻ', coGiu && coDoi, dayXao.map((v) => v[0].toUpperCase()).join(' '));
const sp = seedPhien();
ok('seedPhien trả số nguyên dương theo phiên', Number.isInteger(sp) && sp >= 1 && sp <= SEED_MAX, String(sp));
ok('kiemNhan(xao(1), 1) === 2', kiemNhan(xao(1), 1) === 2);
ok('kiemNhan(xao(2), 2) === 2', kiemNhan(xao(2), 2) === 2);
ok('kiemNhan gán ngược trả 0, gán đúng 1 ống trả 1',
  kiemNhan(xao(2), 1) === 0 && kiemNhan({ X: 'glucose', Y: 'glucose' }, 1) === 1);

console.log(fail ? `HỎNG ${fail} phép` : 'ĐẠT: tất cả kiểm thử mô hình CHEM12-12');
process.exit(fail ? 1 : 0);
