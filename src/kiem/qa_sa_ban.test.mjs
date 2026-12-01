// Thử phần thuần của bộ đi bài (qa_sa_ban.js) bằng dữ liệu lộ trình thật của hai bài. Chạy: node src/kiem/qa_sa_ban.test.mjs (trong thư mục app).
import assert from 'node:assert/strict';
import { dsMan, viTri, dichNut, gioAo } from './qa_sa_ban.js';
import { chonDapAn } from './qa_luat.js';
import { MIX as MIX12 } from '../lessons/h12_nhiet_luyen/giao_an.js';
import { phanBaiHoc } from '../lessons/h11_ammonia/luot_bai.js';

const MIX11 = { parts: phanBaiHoc('') }; /* giao_an.js của Ammonia kéo theo three nên Node không nạp được; lộ trình lấy thẳng từ luot_bai.js */

// Danh sách màn
const D12 = dsMan(MIX12), D11 = dsMan(MIX11);
assert.deepEqual(D12.map((m) => m.sid), ['0.0', '1.0', '1.1', '2.0', '3.0']);
assert.deepEqual(D11.map((m) => m.sid), ['0.0', '1.0', '1.1', '1.2', '1.3', '2.0', '2.1', '3.0']);
assert.deepEqual(D11.filter((m) => m.boQua).map((m) => m.sid), ['3.0']); /* màn Thực tế */
assert.equal(D12.some((m) => m.boQua), false);
assert.equal(D12[1].ten, '2.1 Tiến hành thí nghiệm · Chất khử nào lấy được Fe?');

// Màn đang mở theo chip
assert.equal(viTri(MIX12, 'Phần 2: Tiến hành thí nghiệm', 'Oxide nào bị CO khử?').sid, '1.1');
assert.equal(viTri(MIX11, 'Phần 3: Giải thích', 'Đọc đồ thị').sid, '2.1');
assert.equal(viTri(MIX11, 'Phần 9: X', 'Y'), null);
assert.equal(viTri(MIX11, 'Phần 1: Đặt vấn đề', 'không có'), null);

// Chữ nút chính
assert.equal(dichNut(MIX11, 'Tổng kết bài').kieu, 'tong_ket');
const sp = dichNut(MIX11, 'Sang phần 4: Vận dụng'); assert.equal(sp.kieu, 'sang_phan'); assert.equal(sp.pi, 3); assert.equal(sp.sc.mode, 'thuc-te');
const tm = dichNut(MIX11, 'Tiếp: Áp suất'); assert.equal(tm.kieu, 'tiep_man'); assert.equal(tm.pi + '.' + tm.mi, '1.1');
assert.equal(dichNut(MIX11, 'Tiếp: lượt 450 °C').kieu, 'luot');
assert.equal(dichNut(MIX11, 'Đang chạy…').kieu, 'dang_chay');
assert.equal(dichNut(MIX12, 'Bật lò nung một lượt').kieu, 'viec');
assert.equal(dichNut(MIX12, 'Đã hiểu, đánh dấu xong').kieu, 'giai');

// Chọn đáp án đúng cho mọi câu hỏi của hai bài, với chữ trên trang dựng như mix.js ("A. " + text)
for (const M of [...D11, ...D12].map((m) => m.sc).filter((sc) => sc.hoi)) for (const q of M.hoi) {
  const nhan = q.chon.map((c, i) => String.fromCharCode(65 + i) + '. ' + c.text), r = chonDapAn(M.hoi, q.q, nhan);
  assert.ok(r.i >= 0, 'không chọn được câu ' + q.id); assert.equal(q.chon[r.i].dung, true);
}

// Giờ ảo: hẹn chạy đúng thứ tự, setInterval lặp, clearTimeout huỷ, lỗi trong hẹn được ghi
const W = { setTimeout() { return 1; }, clearTimeout() {}, setInterval() { return 1; }, clearInterval() {} }, errs = [], seen = [];
const T = gioAo(W, errs);
W.setTimeout(() => seen.push('b'), 50); W.setTimeout(() => seen.push('a'), 20); const k = W.setTimeout(() => seen.push('x'), 30); W.clearTimeout(k);
const iv = W.setInterval(() => seen.push('i'), 100); W.setTimeout(() => { throw new Error('hỏng'); }, 10);
T.troi(40); assert.deepEqual(seen, ['a']); T.troi(200); assert.deepEqual(seen, ['a', 'b', 'i', 'i']); W.clearInterval(iv); T.troi(500); assert.deepEqual(seen, ['a', 'b', 'i', 'i']);
assert.equal(errs.length, 1); assert.equal(T.con(), 0);
W.setTimeout(() => W.setTimeout(() => seen.push('long'), 0), 5); T.troi(10); assert.equal(seen.at(-1), 'long'); /* hẹn đặt trong hẹn vẫn chạy trong cùng khoảng trôi */
console.log('qa_sa_ban: đạt');
