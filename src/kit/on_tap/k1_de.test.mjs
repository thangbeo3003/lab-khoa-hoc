// Kiểm dữ liệu đề của mọi bài ôn tập khuôn K1 (lessons/*_on_tap_*/de.js) bằng chính máy Lab 2. Chạy: node app/src/kit/on_tap/k1_de.test.mjs
// T13: mọi ô bảng dấu hiệu (lọ × thuốc thử, cả hai lượng) có dữ liệu thật của máy, không ô 'chưa có dữ liệu'.
// T14: các lọ phân biệt được (số phép thử ít nhất hữu hạn) ở cả hai lượng; in số đó để đối chiếu đề.
// T15: đề khai số ít nhất mong đợi (DE.min) thì máy phải tính ra đúng số đó.
import { readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { bangDau, itNhat, oThieu } from './k1_logic.js';
import { BY_ID } from '../../chem/data.js';

const LES = join(dirname(fileURLToPath(import.meta.url)), '../../lessons');
const ds = readdirSync(LES).filter((d) => d.includes('_on_tap_') && existsSync(join(LES, d, 'de.js')));
let loi = 0; const bad = (m) => { loi++; console.log('  SAI: ' + m); };
for (const d of ds) {
  const { DE } = await import(join(LES, d, 'de.js'));
  for (const id of [...DE.mau, ...DE.thuoc.filter((x) => !['quy', 'lua'].includes(x))]) if (!BY_ID[id]) bad(`${d}: kho Lab 2 chưa có ${id}`);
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
