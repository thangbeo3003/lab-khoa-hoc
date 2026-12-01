// Thử các luật QA thuần (qa_luat.js). Chạy: node src/kiem/qa_luat.test.mjs (trong thư mục app). Im lặng và in "qa_luat: đạt" là đạt.
import assert from 'node:assert/strict';
import { canBang, timPhuongTrinh, timKiHieu, docCongThuc, tachMa, chonDapAn, tongHop, timSoDonVi, coSoTrong, laChuoiHien } from './qa_luat.js';

// K1 · phương trình (bộ thử trong đề bài)
assert.equal(canBang('Fe₂O₃ + 3CO → 2Fe + 3CO₂').ok, true);
assert.equal(canBang('N₂ + 3H₂ ⇌ 2NH₃').ok, true);
assert.equal(canBang('CuO + CO → Cu + CO₂').ok, true);
const lech = canBang('Fe₂O₃ + CO → Fe + CO₂');
assert.equal(lech.ok, false); assert.ok(lech.lech.some((x) => x.startsWith('Fe:')) && lech.lech.some((x) => x.startsWith('O:')));
// thêm: ngoặc, kết tủa, trạng thái, ion
assert.equal(canBang('Ca(OH)₂ + CO₂ → CaCO₃↓ + H₂O').ok, true);
assert.equal(canBang('N₂(g) + 3H₂(g) ⇌ 2NH₃(g)').ok, true);
assert.equal(canBang('NH₃ + H⁺ → NH₄⁺').ok, true);
assert.equal(canBang('NH₃ + H⁺ → NH₄').ok, false);
assert.equal(canBang('Fe₂O₃ + 3H₂ → 2Fe + 3H₂O').ok, true);
assert.deepEqual(docCongThuc('Fe₂O₃').dem, { Fe: 2, O: 3 });
assert.deepEqual(docCongThuc('Ca(OH)₂').dem, { Ca: 1, O: 2, H: 2 });
assert.equal(docCongThuc('Tháp'), null);
// tìm trong câu: bỏ mô tả dòng chảy, tách chuỗi nhiều phương trình nối bằng "·"
assert.deepEqual(timPhuongTrinh('Bình khí → máy nén → tháp'), []);
assert.deepEqual(timPhuongTrinh('oxide + chất khử → kim loại + CO₂ / H₂O'), []);
const chuoi = timPhuongTrinh('C + O₂ → CO₂ · CO₂ + C → 2CO · Fe₂O₃ + 3CO → 2Fe + 3CO₂');
assert.deepEqual(chuoi.map((x) => [x.pt, x.ok]), [['C + O₂ → CO₂', true], ['CO₂ + C → 2CO', true], ['Fe₂O₃ + 3CO → 2Fe + 3CO₂', true]]);
assert.deepEqual(timPhuongTrinh('Phản ứng N₂ + 3H₂ ⇌ 2NH₃ toả nhiệt').map((x) => x.pt), ['N₂ + 3H₂ ⇌ 2NH₃']);
assert.equal(timPhuongTrinh('Cùng dẫn CO: Fe₂O₃ → … ; CuO → …').length, 0);
const cv = timPhuongTrinh('quặng Fe₂O₃ → Fe'); assert.equal(cv.length, 1); assert.equal(cv[0].kieu, 'chuyen');
assert.equal(timPhuongTrinh('N₂ (bám) → 2 N (bám)')[0].ok, true);
assert.equal(timPhuongTrinh('Có CO → Cu').length, 1); /* "Có" không bị đọc thành C */

// K2 · kí hiệu số thường
assert.deepEqual(timKiHieu('Nung Fe2O3 trong lò, khí CO2 làm đục nước vôi').map((x) => x.tok), ['Fe2O3', 'CO2']);
assert.deepEqual(timKiHieu('Dẫn N2 và H2 vào tháp, có H2O, Ca(OH)2').map((x) => x.nen), ['N₂', 'H₂', 'H₂O', 'Ca(OH)₂']);
assert.deepEqual(timKiHieu('Fe₂O₃ + 3CO → 2Fe + 3CO₂'), []);
assert.deepEqual(timKiHieu('nap_Fe2O3 a/Fe2O3.png facts.md H6 bước B4 CHEM11-04'), []);
assert.deepEqual(timKiHieu('M7 11V7a5 5 0 0 1 10 0v4 H2'), []);
assert.equal(laChuoiHien('Fe2O3'), false); assert.equal(laChuoiHien('Cho Fe2O3 vào'), true); assert.equal(laChuoiHien('đóng'), true);

// K3 · số có đơn vị
assert.deepEqual(timSoDonVi('Dải 400–450 °C, 150–200 bar, tuần hoàn 90 %, 1.479 t/ngày, 1 ô = 8 m').map((x) => [x.so, x.donVi]),
  [[['400', '450'], '°C'], [['150', '200'], 'bar'], [['90'], '%'], [['1.479'], 't/ngày'], [['8'], 'm']]);
assert.equal(coSoTrong('450', 'khoảng 400–450 °C'), true); assert.equal(coSoTrong('45', 'khoảng 450 °C'), false); assert.equal(coSoTrong('1.479', '≈ 1.479 t/ngày'), true);

// Tách mã: chuỗi, mẫu, biểu thức chính quy, chú thích giữa dòng
const src = [
  "const a = 'Fe2O3', b = \"Nung Fe2O3 nhé\"; // giữa dòng",
  '// đầu dòng: được',
  'const re = /[?&]mode=2d(?![\\w])/, u = `Lò ${x ? \'mở\' : "đóng"} · ${y}`;',
  'const url = "http://a/b"; /* khối */ const d = 4 / 2; // lần hai',
  "f(x) /* được */",
].join('\n');
const T = tachMa(src);
assert.deepEqual(T.chuoi.map((s) => s.text), ['Fe2O3', 'Nung Fe2O3 nhé', 'mở', 'đóng', 'Lò … · …', 'http://a/b']);
assert.deepEqual(T.dong.map((d) => d.line), [1, 4]);
assert.equal(T.chuoi[4].tpl, true); assert.equal(T.chuoi[5].line, 4);

// Đi bài: chọn đáp án đúng theo chữ
const hoi = [{ id: 'f1', q: 'Xúc tác Fe làm gì?', chon: [{ k: 'sai1', text: 'Tăng NH₃.', dung: false }, { k: 'dung', text: 'Chỉ làm nhanh.', dung: true }] }];
assert.deepEqual(chonDapAn(hoi, ' Xúc tác Fe  làm gì? ', ['A. Tăng NH₃.', 'B. Chỉ làm nhanh.']), { i: 1, k: 'dung', id: 'f1' });
assert.equal(chonDapAn(hoi, 'Câu khác', ['A. x']).i, -1);

// Đi bài: tổng hợp
const ok = tongHop([{ toi: true, xong: true, loi: [], chuDe: [], ngang: 0 }, { boQua: true }]);
assert.equal(ok.dat, true); assert.equal(ok.tong.boQua, 1);
assert.equal(tongHop([{ toi: true, xong: true, loi: [], chuDe: ['"N₂" đè ống'], ngang: 0 }]).dat, false);
assert.equal(tongHop([{ toi: true, xong: false, loi: [], chuDe: [], ngang: 0 }]).dat, false);
assert.equal(tongHop([{ toi: true, xong: true, loi: [], chuDe: [], ngang: 12 }]).dat, false);
console.log('qa_luat: đạt');
