// Kiểm dữ liệu đề của mọi bài ôn tập khuôn K1 (lessons/*_on_tap_*/de.js) bằng chính máy Lab 2. Chạy: node app/src/kit/on_tap/k1_de.test.mjs
// T13: mọi ô bảng dấu hiệu (lọ × thuốc thử, cả hai lượng) có dữ liệu thật của máy, không ô 'chưa có dữ liệu'.
// T14: các lọ phân biệt được (số phép thử ít nhất hữu hạn) ở cả hai lượng; in số đó để đối chiếu đề.
// T15: đề khai số ít nhất mong đợi (DE.min) thì máy phải tính ra đúng số đó.
import { readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { bangDau, itNhat, oThieu, thuCa, luaChon, hoiCa, khoaCa, THIEU } from './k1_logic.js';
import { BY_ID } from '../../chem/data.js';

const LES = join(dirname(fileURLToPath(import.meta.url)), '../../lessons');
const ds = readdirSync(LES).filter((d) => d.includes('_on_tap_') && existsSync(join(LES, d, 'de.js')));
let loi = 0; const bad = (m) => { loi++; console.log('  SAI: ' + m); };
for (const d of ds) {
  const { DE } = await import(join(LES, d, 'de.js'));
  if (DE.nv) continue; /* bài khuôn K2 (mượn bàn bài gốc) kiểm ở k2_de.test.mjs */
  for (const id of [...DE.mau, ...DE.thuoc.filter((x) => !['quy', 'lua'].includes(x))]) if (!BY_ID[id]) bad(`${d}: kho Lab 2 chưa có ${id}`);
  // T17 (19/12): bài đoán rồi kiểm: mọi ca có dữ liệu thật của máy, câu 'dau' có từ hai lựa chọn, ca Sát hạch chưa từng có ở Tiến hành (CH6), thẻ tách có đáp án trong danh sách cách
  if (DE.kieu === 'ro') {
    const k1 = new Set(DE.loai.ca.map(khoaCa)); for (const c of DE.sat.ca) if (k1.has(khoaCa(c))) bad(`${d}: ca Sát hạch ${khoaCa(c)} đã có ở Tiến hành (CH6)`);
    // T18: phần Giải thích bày ≤ 5 ống; nhãn ống ≤ 6 ký tự để 5 nhãn không chồng nhau trên giá (khoảng cách ống ở 1440 và 850 px)
    if (DE.giai.ca.length > 5) bad(`${d}: Giải thích bày ${DE.giai.ca.length} ống (giá chỉ 5)`);
    for (const t of DE.giai.nhan || []) if ([...t].length > 6) bad(`${d}: nhãn ống Giải thích "${t}" dài quá 6 ký tự`);
    if (DE.giai.nhan && DE.giai.nhan.length !== DE.giai.ca.length) bad(`${d}: số nhãn ống khác số ống Giải thích`);
    if ((DE.sat.so || 0) > DE.sat.ca.length) bad(`${d}: Sát hạch rút ${DE.sat.so} ca từ kho ${DE.sat.ca.length}`);
    let n = 0;
    for (const [ten, L, ds] of [['luyện', DE.loai.luong, DE.loai.ca], ['sát hạch', DE.sat.luong, DE.sat.ca]]) for (const c of ds) { n++;
      if (c.kim) { const T = DE.tach?.[c.kim]; if (!T || !T.dung.length || T.dung.some((x) => !DE.tachCach[x])) bad(`${d}: thẻ tách ${c.kim} thiếu đáp án hợp lệ`); continue; }
      if (!BY_ID[c.mau] || !BY_ID[c.thuoc]) { bad(`${d}: ca ${khoaCa(c)} có chất ngoài kho`); continue; }
      const r = thuCa(c, L, DE); if (r.dau === THIEU) bad(`${d} (${ten}): máy chưa có dữ liệu ca ${khoaCa(c)}`);
      for (const q of hoiCa(c, DE)) { const lc = luaChon(q, c, DE, L); if (lc.length < 2) bad(`${d}: câu ${q} của ca ${khoaCa(c)} chỉ có ${lc.length} lựa chọn`); if (q !== 'tach' && !lc.includes(r[q])) bad(`${d}: đáp án máy (${r[q]}) của câu ${q} ca ${khoaCa(c)} không có trong lựa chọn`); } }
    console.log(`${d}: đoán rồi kiểm · ${DE.loai.ca.length} ca luyện, Sát hạch ${DE.sat.so} trong ${DE.sat.ca.length} ca · ${n} ca đều có dữ liệu máy`);
    continue;
  }
  const ban = DE.mauBanDau ? Object.fromEntries(DE.mau.map((m) => [m, DE.mauBanDau[m] || BY_ID[m].color])) : null;
  const so = [];
  for (const [ten, L] of [['luyện', DE.loai.luong], ['sát hạch', DE.sat.luong]]) {
    const D = bangDau(DE.mau, DE.thuoc, L, DE);
    const thieu = oThieu(D); if (thieu.length) bad(`${d} (${ten}): máy chưa có dữ liệu ${thieu.join('; ')}`);
    const n = itNhat(DE.mau, DE.thuoc, D, ban); so.push(n);
    if (!isFinite(n)) bad(`${d} (${ten}): có hai lọ không phân biệt được bằng các thuốc thử của đề`);
    if (DE.min != null && n !== DE.min) bad(`${d} (${ten}): số phép thử ít nhất ${n}, đề ghi ${DE.min}`);
  }
  console.log(`${d}: ${DE.mau.length} lọ × ${DE.thuoc.length} thuốc thử · ít nhất ${so.join(' / ')} phép thử`);
}
console.log(loi ? `CẦN SỬA: ${loi} lỗi` : `ĐẠT: dữ liệu đề K1 (${ds.length} bài)`);
process.exit(loi ? 1 : 0);
