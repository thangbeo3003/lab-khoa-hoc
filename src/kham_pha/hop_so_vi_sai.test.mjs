/* Chạy: node --test src/kham_pha/ (từ app/). Kiến thức và chuyển động của hộp số, bộ vi sai; và phần bộ máy dùng cho vật chạy theo cảnh. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { taoHoatDong } from './vat/hop_so_vi_sai/hoat_dong.js';
import { taoLapRap } from './lap_rap.js';
import { taoTieuDiem } from './tieu_diem.js';

const GOC = new URL('../../assets/models/kham_pha/hop_so_vi_sai/', import.meta.url);
const vat = JSON.parse(readFileSync(new URL('vat.json', GOC), 'utf8'));
const hd = taoHoatDong(vat), T = vat.thong_so, R = T.rang, G = vat.hoat_dong.giai_doan;
const SO = ['1', '2', '3', '4', '5', 'R'], RAD = Math.PI / 180;
const gan = (a, b, e, loi) => assert.ok(Math.abs(a - b) <= e, `${loi ?? ''} ${a} khác ${b}`);
const tt = (u, them = {}) => hd.trangThai(u, { so: '1', vong: 1500, lai: 0, ...them });
/* tốc độ góc của một mảnh so với trục sơ cấp: đạo hàm theo u; mảnh dùng quaternion thì lấy góc quanh trục đã biết */
const goc = (m) => m.quay, toc = (id, them, u = 40, d = 1e-3) => (goc(tt(u + d, them).manh[id]) - goc(tt(u, them).manh[id])) / (d * RAD);
const nhanQ = ([ax, ay, az, aw], [bx, by, bz, bw]) => [aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx, aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz];
const dao = ([x, y, z, w]) => [-x, -y, -z, w];
/* vận tốc góc (véc-tơ, khung vật) từ hai quaternion sát nhau */
const omega = (id, them, u = 40, d = 1e-3) => { const q = nhanQ(tt(u + d, them).manh[id].q, dao(tt(u, them).manh[id].q)), s = Math.sign(q[3]) || 1; return q.slice(0, 3).map((v) => 2 * v * s / (d * RAD)); };

test('tỉ số từng tay số tính từ số răng: số 1 = 3,5; số 4 = 1; số 5 = 0,8', () => {
  const c = R.vao[1] / R.vao[0];
  for (const [s, k] of [['1', 'so_1'], ['2', 'so_2'], ['3', 'so_3'], ['5', 'so_5']]) gan(hd.tiSo[s], c * R[k][0] / R[k][1], 1e-12, s);
  gan(hd.tiSo[1], 3.5, 1e-12); gan(hd.tiSo[5], 0.8, 1e-12); assert.equal(hd.tiSo[4], 1);
  gan(hd.tiSo.R, -c * R.so_lui[0] / R.so_lui[2], 1e-12); gan(hd.tlc, R.truyen_luc_chinh[1] / R.truyen_luc_chinh[0], 1e-12);
  assert.ok(hd.tiSo[1] > hd.tiSo[2] && hd.tiSo[2] > hd.tiSo[3] && hd.tiSo[3] > hd.tiSo[4] && hd.tiSo[4] > hd.tiSo[5]);
});

test('khoảng cách trục khớp số răng: tổng răng mọi cặp thẳng hàng bằng nhau, đúng mô-đun', () => {
  for (const k of ['vao', 'so_1', 'so_2', 'so_3']) gan((R[k][0] + R[k][1]) * T.mo_dun / 2, T.khoang_cach_truc, 1e-9, k);
  assert.ok((R.so_lui[0] + R.so_lui[2]) * T.mo_dun / 2 < T.khoang_cach_truc, 'hai bánh số lùi không được chạm nhau trực tiếp');
});

test('trục thứ cấp quay đúng tỉ số; số lùi đổi chiều; số 0 đứng yên', () => {
  for (const s of SO) gan(toc('truc_thu_cap', { so: s }), 1 / hd.tiSo[s], 1e-6, s);
  for (const s of ['1', '2', '3', '4', '5']) assert.ok(toc('truc_thu_cap', { so: s }) > 0); assert.ok(toc('truc_thu_cap', { so: 'R' }) < 0);
  assert.equal(toc('truc_thu_cap', { so: 'N' }), 0); assert.equal(tt(40, { so: 'N' }).so.vong_thu_cap, 0);
  assert.equal(tt(40, { so: 'R' }).so.huong_xe, 'lùi');
});

test('các cặp luôn ăn khớp và luôn quay ở mọi tay số; tốc độ tỉ lệ nghịch số răng, ngược chiều', () => {
  for (const s of ['N', ...SO]) {
    const v = (id) => toc(id, { so: s });
    gan(v('truc_so_cap') * R.vao[0], -v('truc_trung_gian') * R.vao[1], 1e-6, s);
    for (const [k, id] of [['so_1', 'br_so_1'], ['so_2', 'br_so_2'], ['so_3', 'br_so_3'], ['so_5', 'br_so_5']]) { gan(v(id) * R[k][0], -v('truc_trung_gian') * R[k][1], 1e-6, `${s} ${id}`); assert.ok(Math.abs(v(id)) > 0.1); }
    gan(v('br_lui_trung_gian') * R.so_lui[1], -v('truc_trung_gian') * R.so_lui[2], 1e-6); gan(v('br_so_lui') * R.so_lui[0], -v('br_lui_trung_gian') * R.so_lui[1], 1e-6);
  }
});

test('bánh răng đang gài quay cùng trục thứ cấp; đúng một ống trượt rời giữa, càng gạt đi theo', () => {
  for (const s of SO) {
    const t = tt(77, { so: s }).manh, [k, chieu, br] = hd.GAI[s];
    gan(toc(br ?? 'truc_so_cap', { so: s }), toc('truc_thu_cap', { so: s }), 1e-6, s);
    for (const o of ['12', '34', '5r']) { const x = t[`ong_truot_${o}`].dich[0]; gan(x, o === k ? chieu * T.hanh_trinh_ong_truot : 0, 1e-9, `${s} ${o}`); assert.equal(t[`cang_gat_${o}`].dich[0], x); }
  }
  for (const o of ['12', '34', '5r']) assert.equal(tt(77, { so: 'N' }).manh[`ong_truot_${o}`].dich[0], 0);
});

test('mô-men ra = mô-men vào × tỉ số; tốc độ ra = tốc độ vào chia tỉ số; công suất không đổi', () => {
  for (const s of SO) for (const vong of [800, 1500, 3000]) {
    const a = tt(10, { so: s, vong }).so, k = Math.abs(hd.tiSo[s]);
    gan(a.momen_thu_cap, 150 * k, 1e-9); gan(Math.abs(a.vong_thu_cap), vong / k, 1e-9); gan(a.momen_thu_cap * Math.abs(a.vong_thu_cap), 150 * vong, 1e-6); gan(a.ti_so_chung, k * hd.tlc, 1e-9);
    const h = hd.hangDoThi({ vong }).find((x) => x.id === s); gan(h.momen, a.momen_thu_cap, 1e-9); gan(h.vong, Math.abs(a.vong_thu_cap), 1e-9);
  }
});

test('đi thẳng: hai bánh bằng tốc, vệ tinh không tự quay so với vỏ vi sai', () => {
  for (const s of SO) {
    const a = tt(10, { so: s }).so; assert.equal(a.banh_trai, a.banh_phai); assert.equal(a.vong_ve_tinh, 0);
    for (const u of [0, 50, 300]) { const m = tt(u, { so: s }).manh, q = nhanQ(dao(m.vo_vi_sai.q), m.ve_tinh_1.q); gan(Math.abs(q[3]), 1, 1e-12, s); }
  }
});

test('vào cua: tổng tốc hai bánh = 2 lần tốc vỏ vi sai, bánh phía trong chậm hơn, vệ tinh tự quay', () => {
  for (const s of SO) for (const lai of [-100, -70, -10, 40, 100]) {
    const a = tt(10, { so: s, lai }).so, v = omega('vo_vi_sai', { so: s, lai })[2], t = omega('banh_xe_trai', { so: s, lai })[2], p = omega('banh_xe_phai', { so: s, lai })[2];
    gan(a.banh_trai + a.banh_phai, 2 * a.vo_vi_sai, 1e-9); gan(t + p, 2 * v, 1e-5, `${s} ${lai} hình`);
    assert.ok(lai < 0 ? Math.abs(a.banh_trai) < Math.abs(a.banh_phai) : Math.abs(a.banh_trai) > Math.abs(a.banh_phai)); gan(t / p, a.banh_trai / a.banh_phai, 1e-5);
    /* vận tốc góc của vệ tinh so với vỏ, đo trên hình, bằng số trong bảng; hai vệ tinh quay ngược nhau */
    const rieng = (id) => { const w = omega(id, { so: s, lai }); return Math.hypot(w[0], w[1]); };
    gan(rieng('ve_tinh_1') * 1500, a.vong_ve_tinh, 1e-2); gan(rieng('ve_tinh_2'), rieng('ve_tinh_1'), 1e-6); assert.ok(a.vong_ve_tinh > 0);
    /* ăn khớp côn: răng vệ tinh = răng bán trục × độ lệch */
    gan(a.vong_ve_tinh * R.vi_sai.ve_tinh, Math.abs(a.banh_trai - a.vo_vi_sai) * R.vi_sai.ban_truc, 1e-6);
  }
});

test('hai bánh lệch nhau đúng theo bán kính cua và vết bánh xe', () => {
  for (const lai of [-100, -50, 80]) { const r = hd.banKinhCua(lai), a = tt(0, { lai }).so, trong = Math.min(a.banh_trai, a.banh_phai), ngoai = Math.max(a.banh_trai, a.banh_phai); gan(ngoai / trong, (r + T.vet_banh_m / 2) / (r - T.vet_banh_m / 2), 1e-9); }
  assert.equal(hd.banKinhCua(100), T.ban_kinh_cua_nho_nhat_m); assert.equal(hd.chuTham('lai', 0), 'Thẳng'); assert.match(hd.chuTham('lai', -100), /^Trái 4 m$/); assert.equal(hd.chuTham('vong', 900), null);
});

test('trangThai thuần: cùng đầu vào cùng kết quả, không sửa đầu vào', () => {
  for (const th of [{ so: '1', vong: 1500, lai: 0 }, { so: 'R', vong: 900, lai: 30 }, { so: '3', vong: 2000, lai: 0, chuyen: { so: { tu: '2', p: 0.4 } }, pha: { ra: 12, lech: 3 } }]) {
    const giu = JSON.stringify(th), a = hd.trangThai(123, th); hd.trangThai(999, { so: '5', vong: 1, lai: -100 }); hd.tienPha({ ra: 1, lech: 2 }, 5, 1, { so: '4', vong: 1, lai: 0 });
    assert.deepEqual(hd.trangThai(123, th), a); assert.equal(JSON.stringify(th), giu);
  }
});

test('sang số: ống cũ rời hẳn rồi ống mới mới vào, li hợp cắt suốt quãng giữa, không lúc nào khoá hai bánh', () => {
  for (const [tu, so] of [['1', '2'], ['2', '3'], ['5', 'R'], ['3', '1'], ['N', '1'], ['4', 'N']]) {
    let truoc = null;
    for (let p = 0; p <= 1.0001; p += 0.01) {
      const t = tt(50, { so, chuyen: { so: { tu, p } } }), x = ['12', '34', '5r'].map((k) => t.manh[`ong_truot_${k}`].dich[0]);
      assert.ok(x.filter((v) => Math.abs(v) > T.hanh_trinh_ong_truot * 0.35).length <= 1, `${tu}→${so} ở ${p}`);
      if (p > 0.35 && p < 0.65) assert.ok(x.every((v) => Math.abs(v) < 1e-9), `${tu}→${so}: đang đồng tốc mà ống chưa về giữa`);
      if (p > 0.15 && p < 0.84) assert.ok(t.so.li_hop < 0.05, `${tu}→${so}: li hợp chưa cắt ở ${p.toFixed(2)}`);
      if (p < 0.7 && p > 0.12) assert.ok(Object.values(t.manh).every((m) => !(m.luc > 0)), 'li hợp cắt mà mảnh vẫn sáng');
      if (truoc) x.forEach((v, i) => gan(v, truoc[i], 1.2, 'ống trượt nhảy')); truoc = x;
    }
  }
});

test('cộng dồn góc khi đổi số, đổi hướng lái: trục không nhảy, xong thì rãnh ống trượt khớp răng vấu (bội 12°)', () => {
  let u = 0, pha = hd.phaTai(0, { so: '1', lai: 0 }), th = { so: '1', vong: 1500, lai: 0 };
  const buoc = 0.5;
  for (const so of ['2', '3', '4', '5', 'R', 'N', '1']) {
    const tu = th.so; th = { ...th, so, lai: so === '3' ? -70 : 0 };
    for (let i = 0; i <= 400; i++) {
      const c = i < 300 ? { chuyen: { so: { tu, p: i / 300 } } } : {}, cu = pha.ra; u += buoc; pha = hd.tienPha(pha, u, buoc, { ...th, ...c });
      assert.ok(Math.abs(pha.ra - cu) < buoc * 1.6 + 0.8, `${tu}→${so}: nhảy ${pha.ra - cu}° ở bước ${i}`);
    }
    if (so !== 'N') { const e = (pha.ra - u / hd.tiSo[so]) / (360 / T.then_hoa); gan(e, Math.round(e), 1e-6, `${so}: răng lệch rãnh`); }
  }
  /* pha chuẩn cũng khớp rãnh ngay từ u bất kì */
  for (const so of SO) gan(hd.phaTai(77, { so, lai: 0 }).ra, 77 / hd.tiSo[so], 1e-9);
});

test('đường lực: đi từ li hợp tới hai bánh, chỉ qua bánh răng của số đang gài; số 4 không qua trục trung gian, số lùi qua bánh trung gian', () => {
  const id = new Set(vat.manh.map((m) => m.id)), br = ['br_so_1', 'br_so_2', 'br_so_3', 'br_so_5', 'br_so_lui'];
  for (const s of SO) {
    const d = hd.duongLuc(s), sang = Object.entries(tt(5, { so: s }).manh).filter(([, m]) => m.luc > 0.99).map(([k]) => k);
    assert.ok(d.every((x) => id.has(x))); assert.deepEqual([...sang].sort(), [...d].sort(), s);
    assert.deepEqual(br.filter((x) => d.includes(x)), hd.GAI[s][2] ? [hd.GAI[s][2]] : []); assert.equal(d.includes('truc_trung_gian'), s !== '4'); assert.equal(d.includes('br_lui_trung_gian'), s === 'R');
    assert.equal(d[0], 'banh_da'); assert.ok(d.slice(-2).every((x) => x.startsWith('banh_xe')));
  }
  assert.equal(hd.duongLuc('N').length, 0); assert.ok(Object.values(tt(5, { so: 'N' }).manh).every((m) => !(m.luc > 0)));
});

test('hồ sơ vật: 35–50 mảnh, đủ trường, "nối với" có thật, mọi mảnh chạy đều có trong hồ sơ, số đo có nguồn', () => {
  const id = new Set(vat.manh.map((m) => m.id)), lop = new Set(vat.lop.map((l) => l.id)), so = new Set(vat.so_do.map((s) => s.id));
  assert.equal(id.size, vat.manh.length); assert.ok(id.size >= 35 && id.size <= 50);
  for (const m of vat.manh) {
    for (const k of ['ten', 'viec', 'nhom', 'nguon']) assert.ok(m[k], `${m.id} thiếu ${k}`);
    assert.ok(lop.has(m.nhom)); assert.ok(m.noi_voi.length && m.noi_voi.every((n) => id.has(n) && n !== m.id), m.id); assert.ok(m.so_song.length && m.so_song.every((s) => so.has(s)), m.id);
    if (m.cha) { assert.ok(id.has(m.cha)); gan(Math.hypot(...m.huong_tach), 1, 1e-4, m.id); assert.ok(m.khoang_tach > 0 && m.bac >= 1 && m.bac <= vat.so_bac, m.id); }
  }
  const t = tt(10, { lai: -70 }); for (const k of Object.keys(t.manh)) assert.ok(id.has(k), k); for (const s of vat.so_do) assert.ok(s.nguon && s.id in t.so, s.id);
  assert.ok(vat.do_thi.nguon && vat.do_thi.theo in t.so);
  const lr = taoLapRap(vat.manh, vat.so_bac); for (const m of vat.manh) assert.ok(lr.doLech(m.id, 0).every((x) => Math.abs(x) < 1e-12), m.id);
});

test('số ghi trong lời và thẻ khớp số tính từ răng', () => {
  const so = (s) => +s.replace(',', '.'), v2 = (x) => +x.toFixed(2);
  for (const g of G) { const k = g.dat.so; for (const [, a] of g.cau.join(' ').matchAll(/(\d,\d+)/g)) gan(so(a), v2(Math.abs(hd.tiSo[k])), 1e-9, g.ten); }
  for (const [ten, k] of [['br_so_1', '1'], ['br_so_2', '2'], ['br_so_3', '3'], ['br_so_5', '5'], ['br_so_lui', 'R']]) gan(so(vat.manh.find((m) => m.id === ten).so_do.find((x) => x[0] === 'Tỉ số truyền')[1]), v2(Math.abs(hd.tiSo[k])), 1e-9, ten);
  for (const [k, id] of [['1', 'so_1'], ['2', 'so_2'], ['3', 'so_3'], ['5', 'so_5']]) assert.ok(G.find((g) => g.dat.so === k && !g.dat.lai).tieu_diem.chu_thich.some((c) => c.ten === `Bánh ${R[id][1]} răng kéo bánh ${R[id][0]} răng`), id);
});

test('vật chạy theo cảnh: mỗi mốc một cảnh, giá trị đặt nằm trong khoảng, "Xem từng số" đi đúng dãy, bộ máy báo đúng mốc', () => {
  const td = taoTieuDiem(G, 0), id = new Set(vat.manh.map((m) => m.id)), lop = new Set(vat.lop.map((l) => l.id)), tham = Object.fromEntries(vat.tham_so.map((t) => [t.id, t]));
  assert.ok(td.co); assert.equal(td.canh.length, G.length);
  assert.deepEqual(td.buoc.map((b) => (b.toan ? 'toàn cảnh' : G[b.canh.ky].ten)), ['toàn cảnh', 'Số 1', 'Số 2', 'Số 3', 'Số 4', 'Số 5', 'Số lùi', 'Vào cua', 'toàn cảnh']);
  G.forEach((g, i) => {
    for (const [k, v] of Object.entries(g.dat)) assert.ok(tham[k].kieu === 'chon' ? tham[k].muc.includes(v) : v >= tham[k].tu && v <= tham[k].den, g.ten);
    assert.equal(tt(0, g.dat).ky, i, g.ten); for (const u of [0, 1e4]) assert.deepEqual(td.tai(u, { ky: i }).map((x) => [x.canh.ky, x.k]), [[i, 1]]);
    const c = g.tieu_diem; assert.ok([...c.manh, ...(c.manh_mo ?? []), ...(c.manh_noi ?? [])].every((m) => id.has(m)) && c.lop_mo.every((l) => lop.has(l)), g.ten);
    assert.ok(c.chu_thich.length >= 1 && c.chu_thich.length <= 3 && c.chu_thich.every((n) => n.ten && id.has(n.manh)), g.ten);
  });
  assert.deepEqual(td.tai(5), []);
});

test('chữ màu cảnh đủ tương phản trên nền trắng', () => {
  const sang = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((t, v, i) => t + v * [0.2126, 0.7152, 0.0722][i], 0);
  for (const g of G) assert.ok(1.05 / (sang(g.mau_chu) + 0.05) >= 4.5, g.ten);
});

test('mã dùng chung không nhắc tới vật nào: không mã vật, không mã mảnh', () => {
  const doc = (f) => readFileSync(new URL(f, import.meta.url), 'utf8'), dc = JSON.parse(readFileSync(new URL('../dong_co_xe_may/vat.json', GOC), 'utf8'));
  for (const f of ['may_kham_pha.js', 'giao_dien.js', 'kiem.js', 'kiem_nut.js', 'tieu_diem.js', 'lap_rap.js', 'chat_lieu_soi.js', 'kham_pha.css']) {
    const s = doc(f); assert.ok(!/vat\.id\s*===/.test(s), f); assert.ok(!s.includes(vat.id), f);
    for (const m of [...vat.manh, ...dc.manh]) assert.ok(!new RegExp(`['"\`]${m.id}['"\`]`).test(s), `${f} nhắc mảnh ${m.id}`);
  }
});
