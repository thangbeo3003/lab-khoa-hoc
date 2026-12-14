// Phép thử chất liệu theo &chat (12/12/2026): đúng loại, màu ion giữ sắc độ (lệch ≤ 15°), HDR đọc đúng, SH khuếch tán hợp lý.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CHAT, chonChat, mauChat, MAU_HAT, sacDo, hexRgb, lechSac, coSac } from './mau_hat.js';
import { docHdr, shKhuechTan, sangSH } from './hdr.js';
import { doH13 } from '../../kiem/kiem_hat.js';

test('chonChat: chỉ ba chất liệu, tham số lạ về thuỷ tinh (mặc định từ 12/12)', () => {
  assert.deepEqual(Object.keys(CHAT).sort(), ['gom', 'nhua', 'thuy_tinh']);
  for (const s of ['nhua', 'thuy_tinh', 'gom']) assert.equal(chonChat(s), s);
  for (const s of [null, '', 'kim_loai', '__proto__', 'toString']) assert.equal(chonChat(s), 'thuy_tinh');
});

test('chất liệu đúng loại: thuỷ tinh trong, gốm phủ bóng, que kim loại mảnh 0,35 ×', () => {
  const t = CHAT.thuy_tinh.cau, g = CHAT.gom.cau;
  assert.equal(t.transmission, 1); assert.ok(t.ior >= 1.4 && t.ior <= 1.6); /* TK3 12/12: ior 1,45 (bớt vết thẫm khúc xạ), cùng khoảng của H13 */ assert.ok(t.roughness <= 0.1);
  assert.ok(!g.transmission); assert.ok(g.clearcoat >= 0.9); assert.ok(g.roughness >= 0.3 && g.roughness <= 0.4); assert.ok(g.sheen > 0);
  for (const k of ['thuy_tinh', 'gom']) { const q = CHAT[k].que; assert.equal(q.kim, true); assert.equal(q.metalness, 1); assert.ok(Math.abs(q.roughness - 0.25) < 0.05); assert.equal(q.he, 0.35); }
  assert.equal(CHAT.nhua.que.he, 1); assert.equal(CHAT.nhua.que.kim, false);
});

test('màu ion theo chất liệu: sắc độ lệch ≤ 15° so với mau_hat.js; nhựa giữ đúng màu gốc', () => {
  for (const el of Object.keys(MAU_HAT)) {
    assert.equal(mauChat(el, 'nhua'), MAU_HAT[el]);
    for (const k of ['thuy_tinh', 'gom']) {
      const a = sacDo(hexRgb(mauChat(el, k))), b = sacDo(hexRgb(MAU_HAT[el]));
      if (coSac(MAU_HAT[el])) assert.ok(lechSac(a.h, b.h) <= 15, `${el} ${k}: lệch ${lechSac(a.h, b.h)}°`);
    }
  }
  /* Na⁺ tím, Cl⁻ xanh lá vẫn đúng vùng sắc độ */
  assert.ok(Math.abs(sacDo(hexRgb(mauChat('Na', 'thuy_tinh'))).h - 264) < 15);
  assert.ok(Math.abs(sacDo(hexRgb(mauChat('Cl', 'gom'))).h - 135) < 15);
});

test('H13: bắt chất liệu sai loại', () => {
  const ok3 = (chat, cau, que = { metalness: 1, he: 0.35 }) => doH13({ chat, mode: '3d', cau, que, moiTruong: true });
  assert.deepEqual(ok3('thuy_tinh', { transmission: 1, clearcoat: 0, roughness: 0.03, ior: 1.5 }), []);
  assert.ok(ok3('thuy_tinh', { transmission: 0, clearcoat: 0.8, roughness: 0.25, ior: 1.5 }).length >= 2);
  assert.deepEqual(ok3('gom', { transmission: 0, clearcoat: 1, roughness: 0.34, ior: 1.5 }), []);
  assert.ok(ok3('gom', { transmission: 0, clearcoat: 1, roughness: 0.34, ior: 1.5 }, { metalness: 0, he: 1 }).length === 2);
  assert.deepEqual(doH13({ chat: 'nhua', mode: '3d', cau: { transmission: 0, clearcoat: 0.8, roughness: 0.25 }, que: { metalness: 0, he: 1 }, moiTruong: false }), []);
  assert.deepEqual(doH13({ chat: 'gom', mode: '2d', anh: 2, can: 2, que: true }), []);
  assert.equal(doH13({ chat: 'gom', mode: '2d', anh: 1, can: 2, que: true }).length, 1);
});

test('studio.hdr (Blender): đọc được, hộp sáng chính ở phía trên, chiếu sáng SH từ trên sáng hơn từ dưới', () => {
  const H = docHdr(new Uint8Array(readFileSync(new URL('../../../assets/hat/studio.hdr', import.meta.url))));
  assert.equal(H.w, 2 * H.h); assert.ok(H.f.every(Number.isFinite));
  const sh = shKhuechTan(H, 4), tren = sangSH(sh, [0, 1, 0]), duoi = sangSH(sh, [0, -1, 0]);
  assert.ok(tren[1] > duoi[1] * 1.5, `trên ${tren[1]}, dưới ${duoi[1]}`);
  assert.ok(tren[1] > 0.3 && tren[1] < 3, `độ sáng trên ${tren[1]}`);
});
