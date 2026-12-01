import assert from 'node:assert/strict';
import { banGhi, caiDatBuoc, catBot, datLaiMan, luotXong, manXong, nhanDong } from '../src/shell/luot.js';
import { phanBaiHoc, tienHanh } from '../src/lessons/h11_ammonia/luot_bai.js';
import { pctSo, run } from '../src/lessons/h11_ammonia/mo_hinh.js';

const [B1, B2, B3, B4] = tienHanh;
let serial = 0;
function record(M, k, extra = {}) {
  const l = M.luot[k], cfg = { ...l.dat, ...extra };
  return { id: ++serial, step: l.step, man: M.sid, ...cfg, ...run(cfg) };
}
const wrong = [record(B1, 0, { T: 250 }), record(B1, 1, { T: 400 })];
const pair = B1.luot.map((_, k) => record(B1, k));
function test(name, fn) {
  try { fn(); console.log('ĐẠT · ' + name); }
  catch (error) { console.error('HỎNG · ' + name, error); process.exitCode = 1; }
}
test('1. Hai lượt 250/400 °C là tự chọn', () => {
  assert.deepEqual(luotXong(wrong, B1), [false, false]);
  assert.equal(manXong(wrong, B1), false);
  assert.deepEqual(wrong.map(r => nhanDong(r, B1)), [null, null]);
});
test('2. Đúng cặp 200/450 °C và đủ biến giữ nguyên', () => {
  const extra = record(B1, 1, { sep: true }), rows = [...pair, extra];
  assert.deepEqual(luotXong(rows, B1), [true, true]);
  assert.equal(nhanDong(extra, B1), null);
  assert.equal(banGhi(rows, B1, 1), pair[1]);
  assert.equal(nhanDong({ ...pair[0], man: '2.0' }, B1), null);
});
test('3. Tính lại hồ sơ cũ, giữ lịch sử', () => {
  const data = { done: { 1: true, 2: true }, rows: wrong.map(({ id, man, loop, ...r }) => r) };
  const before = structuredClone(data);
  assert.equal(manXong(data.rows, B1), false);
  assert.deepEqual(data, before);
  const valid = pair.map(({ id, man, loop, ...r }) => r);
  assert.deepEqual(luotXong(valid, B1), [true, true]);
});
test('4. Van đóng, van mở 0 %, 5 % và 90 % ở B4', () => {
  const closed = record(B4, 0), full = record(B4, 1);
  const zero = record(B4, 0, { loop: true }), five = record(B4, 1, { rec: 5 });
  const rows = [closed, full, zero, five];
  assert.deepEqual(rows.map(r => nhanDong(r, B4)), [0, 1, null, null]);
  assert.deepEqual(rows.slice(-2).map(r => [r.loop, r.rec]), [[true, 0], [true, 5]]);
  assert.equal(banGhi(rows, B4, 0), closed); assert.equal(banGhi(rows, B4, 1), full);
  assert.equal(manXong(rows, B4), true);
});
test('5. Rút 45 dòng còn 40, giữ đủ bốn lượt bắt buộc cũ nhất', () => {
  const keep = [...pair, record(B2, 0), record(B2, 1)];
  const rows = [...keep, ...Array.from({ length: 41 }, () => record(B1, 0, { T: 250 }))];
  const saved = catBot(rows, 40, tienHanh);
  assert.equal(saved.length, 40); assert.deepEqual(saved.slice(0, 4), keep);
  assert.equal(saved[4], rows[9]);
});
test('6. Phần trăm NH₃ sau 60 giây giữ được giá trị nhỏ', () => {
  assert.deepEqual([0.000282, 0.2214, 0.0053, 0].map(pctSo), ['0,028 %', '22 %', '0,5 %', '0 %']);
  assert.equal(pctSo(run(B3.luot[1].dat).out), '0,028 %');
});
test('7. B1 tích từng lượt, chấm câu trả lời, đặt lại khóa B2', () => {
  const data = { rows: [pair[0]], mix: { tl: { [B1.sid]: {} }, pin: {}, chot: {} } };
  const answers = data.mix.tl[B1.sid];
  assert.deepEqual(luotXong(data.rows, B1), [true, false]);
  data.rows.push(pair[1]); assert.equal(manXong(data.rows, B1, answers), false);
  Object.assign(answers, { t1: 'sai1', t2: 'dung' }); assert.equal(manXong(data.rows, B1, answers), false);
  answers.t1 = 'dung'; assert.equal(manXong(data.rows, B1, answers), true);
  data.rows.push(record(B2, 0)); datLaiMan(data, B1);
  assert.equal(data.rows.length, 1); assert.equal(data.mix.tl[B1.sid], undefined);
  assert.equal(manXong(data.rows, B1), false);
  assert.deepEqual([B1, B2, B3].flatMap(M => M.hoi.map(q => q.chon.findIndex(c => c.dung))), [1, 2, 0, 2]);
});
test('8. Từ B4 hoặc B3 quay về B1 khôi phục đủ đối chứng', () => {
  for (const previous of [B3.luot[1], B4.luot[1]]) {
    const c = { ...previous.dat, ...caiDatBuoc([], B1, 1) };
    assert.deepEqual(c, B1.luot[0].dat);
  }
});
test('9. Đo lặp ba lần phải có ba ID khác nhau', () => {
  const M = { ...B1, luot: [{ ...B1.luot[0], lan: 3 }] };
  const a = record(B1, 0), b = record(B1, 0), c = record(B1, 0), d = record(B1, 0);
  assert.deepEqual(luotXong([a, b, { ...b }], M), [false]);
  assert.deepEqual(luotXong([a, b, c], M), [true]);
  assert.deepEqual(banGhi([a, b, c, d], M, 0), [b, c, d]);
  assert.deepEqual(catBot([a, b, c, d], 3, [M]), [b, c, d]);
});
test('10. MIX có bốn phần, Vận dụng chỉ mở nhiệm vụ Thực tế', () => {
  const parts = phanBaiHoc('');
  assert.equal(parts.length, 4); assert.equal(parts[3].name, 'Vận dụng');
  assert.deepEqual(parts[3].scenes.map(sc => sc.mode), ['thuc-te']);
  assert.ok(parts.every(p => p.scenes.every(sc => !sc.steps?.includes(6))));
});
