// Bộ kiểm khuôn K2 (DEFINE_ON_TAP mục 2g): T19 đích nào cũng giải được, T20 không gõ số tay, T21 bài gốc không đổi.
// Chạy: node src/kit/on_tap/k2_de.test.mjs (từ thư mục app).
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

let loi = 0;
const ok = (c, m) => { if (!c) { loi++; console.log('  ✗ ' + m); } };

const { DE, _kiem: K } = await import('../../lessons/h12_on_tap_pin_dien_phan/de.js');

/* T19 · mọi seed: đúng một cặp đạt E°pin đích, đúng một tổ hợp (I, t) mạ trúng khoảng đích; ô đoán có đáp án đúng; đề Sát hạch khác đề luyện */
const [pin, ma] = DE.nv;
for (let s = 1; s <= 600; s++) {
  ok(K.CAP.filter((c) => Math.abs(c.e - K.mucTieu(s).ePin) < 0.005).length === 1, `T19 pin seed ${s}: số cặp đạt ≠ 1`);
  ok(K.qDung(s).length === 1, `T19 mạ seed ${s}: số tổ hợp đạt ≠ 1`);
  ok(pin.doan.luaChon(s).some((o) => o.v === K.capDung(s).v), `T19 pin seed ${s}: ô đoán thiếu đáp án`);
  const lc = ma.doan.luaChon(s);
  ok(lc.length >= 3 && lc.some((o) => o.v === K.qDung(s)[0].q), `T19 mạ seed ${s}: ô đoán thiếu đáp án hoặc < 3 lựa chọn`);
  const t = pin.seedMoi(s, null);
  ok(K.mucTieu(t).ePin !== K.mucTieu(s).ePin, `T19 pin seed ${s}: đề mới trùng đích`);
  const t2 = ma.seedMoi(s);
  ok(K.mucTieuMa(t2).lo !== K.mucTieuMa(s).lo, `T19 mạ seed ${s}: đề mới trùng đích`);
}
ok(K.CAU.luaChon().filter((o) => o.v === K.CAU.dung()).length === 1, 'T19 câu tính: không có đúng một đáp án');
ok(new Set(K.CAU.luaChon().map((o) => o.label)).size === 4, 'T19 câu tính: lựa chọn trùng nhau');

/* T20 · de.js không chứa số đích, thế chuẩn hay khối lượng gõ tay (số lấy từ model bài gốc) */
const src = readFileSync(new URL('../../lessons/h12_on_tap_pin_dien_phan/de.js', import.meta.url), 'utf8').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
const cam = [...K.MUC_TIEU.map((m) => String(m.ePin)), '0.76', '0.44', '0.34', '0.80', '96485', '63.5', '65.3', '157', '315', '363'];
cam.forEach((n) => ok(!src.includes(n), `T20 de.js gõ tay số ${n}`));

/* T21 · phần K2 dùng của bài gốc (giao_an.js khai bàn, model.js hàm số) không đổi so với commit; bộ kiểm của bài gốc vẫn đạt */
const app = fileURLToPath(new URL('../../../', import.meta.url));
for (const d of ['src/lessons/h12_pin_galvani', 'src/lessons/h12_dien_phan']) {
  try { execSync(`git diff --quiet HEAD -- ${d}/giao_an.js ${d}/model.js`, { cwd: app }); } catch { ok(false, `T21 ${d} có thay đổi chưa commit`); }
  try { execSync(`node ${d}/model.test.mjs`, { cwd: app, stdio: 'pipe' }); } catch (e) { ok(false, `T21 ${d}/model.test.mjs không đạt: ${String(e.stdout || e.message).slice(-200)}`); }
}

if (loi) { console.log(`CHƯA ĐẠT: ${loi} lỗi khuôn K2`); process.exit(1); }
console.log('ĐẠT: khuôn K2 (12-56: 600 seed giải được, không số gõ tay, bài gốc 12-01, 12-02 không đổi)');
