// Kiểm logic khuôn K1 bằng bài 10-34 (node kit/on_tap/k1_logic.test.mjs).
import { bangDau, itNhat, xao, cham, nhanXet, QUY } from './k1_logic.js';
let loi = 0; const ok = (c, m) => { if (!c) { loi++; console.log('  SAI: ' + m); } };
const MAU = ['NaF', 'NaCl', 'NaBr', 'NaI', 'HCl'], THUOC = [QUY, 'AgNO3', 'Cl2'];
const D = bangDau(MAU, THUOC, { mL: 2, giot: 5 });
console.table(D);
ok(D.NaF.AgNO3 === 'không hiện tượng' && D.NaCl.AgNO3 === 'kết tủa trắng' && D.NaBr.AgNO3 === 'kết tủa vàng nhạt' && D.NaI.AgNO3 === 'kết tủa vàng' && D.HCl.AgNO3 === 'kết tủa trắng', 'cột AgNO₃ theo sách (10-25 D1)');
ok(D.HCl[QUY] === 'quỳ hoá đỏ' && MAU.slice(0, 4).every((m) => D[m][QUY] === 'quỳ không đổi màu'), 'cột quỳ: chỉ HCl hoá đỏ (NaF pH ≈ 7,9 vẫn tím)');
ok(D.NaBr.Cl2 === 'dung dịch cam' && D.NaI.Cl2 === 'dung dịch đỏ nâu' && ['NaF', 'NaCl', 'HCl'].every((m) => D[m].Cl2 === 'không hiện tượng'), 'cột Cl₂: đẩy Br₂, I₂; không đụng F⁻, Cl⁻');
const D2 = bangDau(MAU, THUOC, { mL: 1.5, giot: 4 });
ok(JSON.stringify(D2) === JSON.stringify(D), 'lượng Sát hạch (1,5 mL, 4 giọt) cho cùng dấu hiệu');
const t0 = Date.now(), min = itNhat(MAU, THUOC, D);
console.log('ít nhất bảo đảm:', min, 'phép thử ·', Date.now() - t0, 'ms');
ok(min === 5, 'ít nhất bảo đảm = 5 (đề 10-34 mục 7: 4 lần AgNO₃ + 1 lần quỳ)');
for (const s of [1, 2, 3, 99]) { const p = xao(5, s); ok(p.slice().sort().join() === '0,1,2,3,4', 'xao là hoán vị'); }
ok(xao(5, 1).join() !== xao(5, 2).join(), 'hai hạt giống khác nhau cho hai đề khác nhau');
const that = ['NaI', 'HCl', 'NaF', 'NaCl', 'NaBr'];
ok(cham(that, that).xong && cham(['HCl', 'NaI', 'NaF', 'NaCl', 'NaBr'], that).soDung === 3 && !cham(['', ...that.slice(1)], that).du, 'chấm nhãn');
ok(nhanXet(5, 5).includes('đúng bằng') && nhanXet(8, 5).includes('chỉ cần 5') && nhanXet(1, 5).includes('đoán'), 'lời nhận xét (cả khi dùng ít hơn mức chắc chắn)');

/* T12 (DEFINE_ON_TAP 2d E4): số electron chuyển đúng phương trình; phản ứng trao đổi, acid–base không có electron */
{
  const { readFileSync } = await import('node:fs');
  const { newTube: nt, add: ad } = await import('../../free/tubechem.js');
  const { buildModel } = await import('../../free/ionmodel.js');
  const src = readFileSync(new URL('./kinh_hat.js', import.meta.url), 'utf8');
  const { electronChuyen } = new Function(src.slice(src.indexOf('const SUP'), src.indexOf('export function LENS_K1')).replace(/export /g, '') + '; return { electronChuyen };')();
  const ec = (a, b) => { const t = nt(); ad(t, a, { mL: 2 }); const r = ad(t, b, { mL: 0.25 }); const e = r.events.find((x) => x.kind === 'reaction' && x.r.eq); return e ? electronChuyen(buildModel(e, t)) : 'khong_phan_ung'; };
  const ok = (c, m) => { if (!c) { console.error('SAI T12:', m); process.exit(1); } };
  const br = ec('NaBr', 'Cl2'); ok(br && br.n === 2 && br.from[0] === 'Br⁻' && br.to[0] === 'Cl₂', 'Cl₂ + 2Br⁻: 2 e từ Br⁻ sang Cl₂ ' + JSON.stringify(br));
  const io = ec('NaI', 'Cl2'); ok(io && io.n === 2 && io.from[0] === 'I⁻', 'Cl₂ + 2I⁻: 2 e ' + JSON.stringify(io));
  ok(ec('NaCl', 'AgNO3') === null, 'AgNO₃ + Cl⁻ là trao đổi, không electron');
  ok(ec('HCl', 'NaOH') === null, 'acid–base không electron');
  console.log('ĐẠT: T12 electron chuyển');
}

// T16 (19/12): dụng cụ Lab 2 trên ống của bài: đọc đúng chất trong ống, khoá bảng theo chuỗi việc
{ const L = await import('./k1_logic.js'), T = await import('../../free/tubechem.js'), ten = (x) => L.TEN_CONG[x] || x;
  ok(L.khoaMoi(null, L.DUN) === 'dun' && L.khoaMoi('NaOH', L.DUN) === 'NaOH>dun', 'T16 khoá chuỗi việc');
  ok(L.tenKhoa('NaOH>dun>dom', ten) === 'NaOH → Đun nóng → Que đóm', 'T16 tên cột chuỗi');
  let t = T.newTube(); T.add(t, 'NH4Cl', { mL: 2 }); T.beginPour(t, 'NaOH'); for (let i = 0; i < 5; i++) T.add(t, 'NaOH', { mL: T.DROP_ML, drop: true }); T.endPour(t); T.heat(t);
  ok(t.lastGas === 'NH3' && L.dauHieuDom(T.SPLINT[t.lastGas]) === 'que đóm tắt', 'T16 que đóm với NH₃ (NH₄Cl + NaOH, đun) phải tắt');
  ok(L.dauHieuDom(null) === 'que đóm cháy bình thường', 'T16 que đóm khi không có khí');
  t = T.newTube(); T.add(t, 'HCl', { mL: 2 }); T.beginPour(t, 'NaOH'); const e = []; for (let i = 0; i < 20; i++) e.push(...T.add(t, 'NaOH', { mL: T.DROP_ML, drop: true }).events); e.push(...T.endPour(t).events);
  ok(L.mucNhiet(e) >= 1 && L.mucNhiet([]) === 0, 'T16 nhiệt kế: trung hoà HCl + NaOH ấm lên, ống không phản ứng không đổi');
  t = T.newTube(); T.add(t, 'NaCl', { mL: 2 }); ok(T.heat(t).length === 0, 'T16 đun NaCl: không có hiện tượng mới'); }

console.log(loi ? `CẦN SỬA: ${loi} lỗi` : 'ĐẠT: logic khuôn K1');
process.exit(loi ? 1 : 0);
