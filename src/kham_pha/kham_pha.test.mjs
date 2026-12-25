/* Chạy: node --test src/kham_pha/kham_pha.test.mjs (từ app/) */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { taoHoatDong } from './vat/dong_co_xe_may/hoat_dong.js';
import { taoLapRap, capChong } from './lap_rap.js';

const GOC = new URL('../../assets/models/kham_pha/dong_co_xe_may/', import.meta.url);
const vat = JSON.parse(readFileSync(new URL('vat.json', GOC), 'utf8'));
const hd = taoHoatDong(vat);
const K = vat.thong_so;
const gan = (a, b, e, loi) => assert.ok(Math.abs(a - b) <= e, `${loi ?? ''} ${a} khác ${b}`);
const quet = (f, buoc = 0.5) => { for (let u = 0; u < 720; u += buoc) f(u); };

test('điểm chết trên ở 0° và 360°, điểm chết dưới ở 180° và 540°', () => {
  for (const u of [0, 360]) gan(hd.trangThai(u).so.pit_tong_mm, 0, 1e-9);
  for (const u of [180, 540]) gan(hd.trangThai(u).so.pit_tong_mm, 55.6, 1e-9);
  quet((u) => { const x = hd.trangThai(u).so.pit_tong_mm; assert.ok(x >= -1e-9 && x <= 55.6 + 1e-9); });
});

test('hành trình 55,6 mm, dung tích quét 109,2 cm³', () => {
  let a = Infinity, b = -Infinity;
  quet((u) => { const y = hd.chotPitTong(u); a = Math.min(a, y); b = Math.max(b, y); });
  gan(b - a, 55.6, 1e-9); gan(hd.quet / 1000, 109.17, 0.01);
});

test('tỉ số nén 9,0 theo công thức và theo hình buồng đốt đã dựng', () => {
  gan(hd.theTich(180) / hd.theTich(0), 9, 1e-9);
  gan((hd.quet + hd.buongDotHinh) / hd.buongDotHinh, 9, 1e-6, 'theo hình');
});

test('trục cam và đĩa xích cam quay bằng nửa trục khuỷu', () => {
  quet((u) => { const m = hd.trangThai(u).manh; gan(m.truc_cam.quay, m.truc_khuyu.quay / 2, 1e-12); gan(m.dia_xich_cam.quay, m.truc_cam.quay, 0); });
  gan(K.xich.rang_cam / K.xich.rang_truc_khuyu, 2, 0);
});

test('xu-páp mở, đóng đúng góc; nâng lớn nhất 6 mm', () => {
  const mo = (id, u) => hd.trangThai(u).so[id] > 0;
  /* hút: mở 5° trước ĐCT (715°), đóng 30° sau ĐCD (210°) */
  assert.deepEqual([714.9, 715.1, 209.9, 210.1].map((u) => mo('hut_mm', u)), [false, true, true, false]);
  /* xả: mở 30° trước ĐCD (510°), đóng 5° sau ĐCT (5°) */
  assert.deepEqual([509.9, 510.1, 4.9, 5.1].map((u) => mo('xa_mm', u)), [false, true, true, false]);
  for (const id of ['hut_mm', 'xa_mm']) { let m = 0; quet((u) => { m = Math.max(m, hd.trangThai(u).so[id]); }); gan(m, 6, 1e-3); }
  for (let u = 211; u < 510; u++) assert.ok(!mo('hut_mm', u) && !mo('xa_mm', u), `kỳ nén, nổ phải kín ở ${u}`);
});

test('bugi đánh lửa 15° trước điểm chết trên', () => {
  assert.equal(hd.trangThai(344.9).khi.tia_lua, 0);
  assert.equal(hd.trangThai(345).khi.tia_lua, 1);
  assert.equal(hd.trangThai(345).so.bugi, 'Đánh lửa');
  assert.equal(hd.trangThai(361).so.bugi, 'Nghỉ');
});

test('khe hở pít-tông và xu-páp luôn dương', () => {
  let min = Infinity;
  quet((u) => {
    const t = hd.trangThai(u);
    for (const [v, s] of [[hd.hut, t.so.hut_mm], [hd.xa, t.so.xa_mm]]) {
      const mep = hd.tamVom[1] + (v.Df - s) * Math.cos(v.f) - v.k.ban_kinh * Math.abs(Math.sin(v.f));
      min = Math.min(min, mep - t.khi.mat_pit_tong);
    }
  });
  assert.ok(min > 1, `khe nhỏ nhất ${min.toFixed(2)} mm`);
});

test('thanh truyền dài đúng 100 mm và nối đúng hai đầu ở mọi góc', () => {
  quet((u) => {
    const t = hd.trangThai(u), a = -t.manh.truc_khuyu.quay, q = t.manh.thanh_truyen;
    const to = [hd.r + q.dich[1], q.dich[2]];
    gan(to[0], hd.r * Math.cos(a), 1e-9); gan(to[1], -hd.r * Math.sin(a), 1e-9);
    /* quay quanh X góc g: Y → (cos g, sin g) */
    gan(to[0] + 100 * Math.cos(q.quay), hd.chotPitTong(u), 1e-9); gan(to[1] + 100 * Math.sin(q.quay), 0, 1e-9);
  });
});

test('u và u + 720 cho cùng trạng thái; gọi lại cho cùng kết quả', () => {
  for (const u of [0, 13.5, 137, 345, 359.9, 512, 719]) {
    const a = hd.trangThai(u), b = hd.trangThai(u + 720);
    gan(a.so.ap_suat_bar, b.so.ap_suat_bar, 1e-9);
    assert.deepEqual(JSON.parse(JSON.stringify(a), (k, v) => (typeof v === 'number' ? +v.toFixed(8) : v)), JSON.parse(JSON.stringify(b), (k, v) => (typeof v === 'number' ? +v.toFixed(8) : v)));
    hd.trangThai(400); assert.deepEqual(hd.trangThai(u), a);
  }
});

test('áp suất: nén tăng, nổ cao nhất, xích kín vòng', () => {
  assert.ok(hd.apSuat(350) > hd.apSuat(300) && hd.apSuat(300) > hd.apSuat(200));
  gan(hd.apSuat(359.999), 9 ** 1.4, 0.01); gan(hd.apSuat(360), 9 ** 1.4 * K.ti_so_tang_ap, 0.01);
  const a = hd.diemXich(0), b = hd.diemXich(hd.daiXich - 1e-9);
  gan(a[0], b[0], 1e-3); gan(a[1], b[1], 1e-3);
  for (let s = 0; s < hd.daiXich; s += 1) { const p = hd.diemXich(s), q = hd.diemXich(s + 1); gan(Math.hypot(p[0] - q[0], p[1] - q[1]), 1, 0.02, `quãng ${s}`); }
});

test('hồ sơ vật: mảnh đủ trường, cha và "nối với" đều có thật, bốn kỳ kín 720°', () => {
  const id = new Set(vat.manh.map((m) => m.id)), lop = new Set(vat.lop.map((l) => l.id));
  assert.equal(id.size, vat.manh.length);
  for (const m of vat.manh) {
    for (const k of ['ten', 'viec', 'nhom', 'nguon']) assert.ok(m[k], `${m.id} thiếu ${k}`);
    assert.ok(lop.has(m.nhom), m.id);
    if (m.cha) { assert.ok(id.has(m.cha), m.id); assert.equal(m.huong_tach.length, 3); assert.ok(m.khoang_tach > 0 && m.bac >= 1 && m.bac <= vat.so_bac, m.id); }
    for (const n of m.noi_voi) assert.ok(id.has(n) && n !== m.id, `${m.id} → ${n}`);
  }
  const g = vat.hoat_dong.giai_doan;
  assert.equal(g[0].tu, 0); assert.equal(g[3].den, 720);
  for (let i = 1; i < 4; i++) assert.equal(g[i].tu, g[i - 1].den);
  for (const s of vat.so_do) assert.ok(s.nguon && s.id in hd.trangThai(10).so, s.id);
  for (const k of Object.keys(hd.trangThai(10).manh)) assert.ok(id.has(k), k);
});

test('tách rời: 0 % về đúng chỗ, con đi theo cha, 100 % đủ quãng', () => {
  const lr = taoLapRap(vat.manh, vat.so_bac);
  for (const m of vat.manh) assert.deepEqual(lr.doLech(m.id, 0).map((x) => Math.abs(x)), [0, 0, 0], m.id);
  const cuoi = (id) => lr.doLech(id, 1);
  for (const m of vat.manh.filter((x) => x.cha)) {
    const a = cuoi(m.id), b = cuoi(m.cha);
    gan(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), m.khoang_tach, 1e-6, m.id);
  }
  assert.equal(capChong(new Map([['a', { min: [0, 0, 0], max: [1, 1, 1] }], ['b', { min: [1.1, 0, 0], max: [2, 1, 1] }]])).length, 0);
  assert.equal(capChong(new Map([['a', { min: [0, 0, 0], max: [1, 1, 1] }], ['b', { min: [0.5, 0, 0], max: [2, 1, 1] }]])).length, 1);
});
