// node src/lessons/s11_bai_tiet/model.test.mjs · mô hình bài 11-26: bảo toàn hạt, ADH, glucose, tắt từng khâu, số có nguồn
import assert from 'node:assert/strict';
import { SO, HAT, LOAI, AP_LUC, bonChang, nuocTieu, vongDieuHoa, caNuoc, caGlucose, KHAU, NUOC, COM, PHIEU, ngoaiKhoang } from './mo_hinh.js';
let n = 0; const thu = (ten, f) => { f(); n++; console.log('✓', ten); };
const MUC = [0.05, 0.12, 0.3, 0.5, 0.7, 0.92];
thu('bảo toàn: lọt vào nang + tiết − tái hấp thụ = ra khỏi ống góp, mọi loại hạt, mọi mức ADH, mọi áp suất lọc', () => { for (const adh of MUC) for (const ap of Object.values(AP_LUC)) { const q = bonChang({ adh, ap }); for (const k of LOAI) { const h = q[k]; assert.equal(h.loc + h.tiet - h.tai - h.gop, h.ra, `${k} adh=${adh} ap=${ap}`); assert(h.ra >= 0 && h.loc <= h.co && Object.values(h).every(Number.isInteger), k); } } });
thu('tế bào máu và protein không lọt sang nang; glucose lọt nhưng không còn trong nước tiểu; urea còn', () => { for (const adh of MUC) for (const ap of Object.values(AP_LUC)) { const q = bonChang({ adh, ap }); assert.equal(q.hc.loc, 0); assert.equal(q.pr.loc, 0); assert.equal(q.hc.ra + q.pr.ra, 0); assert(q.glu.loc > 0); assert.equal(q.glu.ra, 0); assert(q.urea.ra > 0); } });
thu('uống ít: ADH nhiều hơn, nước về máu nhiều hơn, nước tiểu ít và đậm hơn uống đủ, uống nhiều', () => { const [a, b, c] = ['it', 'du', 'nhieu'].map((m) => caNuoc(m)); assert(a.adh > b.adh && b.adh > c.adh); assert(a.chang.nuoc.gop > b.chang.nuoc.gop && b.chang.nuoc.gop > c.chang.nuoc.gop); assert(a.tieu.luong < b.tieu.luong && b.tieu.luong < c.tieu.luong); assert(a.tieu.dam > b.tieu.dam && b.tieu.dam > c.tieu.dam); assert.deepEqual([a, b, c].map((x) => x.tieu.chuLuong), ['ít', 'vừa', 'nhiều']); assert.deepEqual([a, c].map((x) => x.tieu.chuMau), ['sẫm', 'nhạt']); });
thu('đủ ba khâu: lệch ra ngoài khoảng rồi về lại, cả ca nước và ca glucose', () => { for (const v of [caNuoc('it'), caNuoc('nhieu'), caGlucose('an'), caGlucose('doi')]) { assert(Math.abs(v.dinh) > 1, 'phải lệch ra khỏi khoảng: ' + v.dinh); assert(v.ve, 'phải về: ' + v.cuoi); } assert(caNuoc('it').dinh > 0 && caNuoc('nhieu').dinh < 0 && caGlucose('an').dinh > 0 && caGlucose('doi').dinh < 0); });
thu('tắt bất kì khâu nào: không về được khoảng', () => { for (const k of Object.keys(KHAU)) for (const v of [caNuoc('it', k), caNuoc('nhieu', k), caGlucose('an', k), caGlucose('doi', k)]) assert(!v.ve, k + ' cuối=' + v.cuoi); });
thu('uống đủ, không xáo trộn: đứng giữa khoảng', () => { const v = vongDieuHoa(0); assert(v.X.every((x) => x === 0)); });
thu('insulin khi vừa ăn, glucagon khi nhịn đói; gan trữ rồi thả; mất tiếp nhận hoặc điều khiển thì không có hormone', () => { assert.equal(caGlucose('an').hormone, 'ins'); assert.equal(caGlucose('an').gan, 'tru'); assert.equal(caGlucose('doi').hormone, 'glc'); assert.equal(caGlucose('doi').gan, 'tha'); assert.equal(caGlucose('an', 'dieu_khien').hormone, null); assert.equal(caGlucose('an', 'thuc_hien').hormone, 'ins'); assert.equal(caGlucose('an', 'thuc_hien').gan, null); });
thu('uống ít mà có rượu: áp suất thẩm thấu không về khoảng', () => { assert(caNuoc('it').ve); assert(!caNuoc('it', null, true).ve); });
thu('rượu làm giảm ADH: nước tiểu nhiều hơn cùng mức nước uống', () => { for (const m of Object.keys(NUOC)) { assert(caNuoc(m, null, true).adh < caNuoc(m).adh); assert(caNuoc(m, null, true).tieu.luong >= caNuoc(m).tieu.luong); } assert(caNuoc('du', null, true).tieu.luong > caNuoc('du').tieu.luong); });
thu('mở rộng: áp suất lọc tăng thì dịch lọc tăng', () => { const f = (ap) => LOAI.reduce((s, k) => s + bonChang({ ap })[k].loc, 0); assert(f(AP_LUC.thap) < f(AP_LUC.vua) && f(AP_LUC.vua) < f(AP_LUC.cao)); });
thu('phiếu: đúng hai chỉ số ngoài khoảng là urea và creatinin', () => { assert.deepEqual(PHIEU.filter(ngoaiKhoang).map((d) => d.id).sort(), ['creatinin', 'urea']); });
thu('mọi loại hạt có hình dạng; trong cùng một màn không có hai loại trùng hình', () => { const h = (ks) => new Set(ks.map((k) => HAT[k].hinh)).size === ks.length; assert(Object.values(HAT).every((x) => x.hinh && x.ten && x.mau.length === 3)); assert(h(LOAI)); assert(h(['ins', 'glc', 'glu'])); assert(h(['nuoc', 'adh', 'urea', 'ion'])); });
thu('mọi số có nguồn', () => { for (const [k, s] of Object.entries(SO)) assert(s.nguon === 'sach' && s.trang >= 80 && s.trang <= 86 && s.chu, k); assert(nuocTieu(0.5).luong > 0 && Object.keys(COM).length === 2); });
const them = await import('./giao_an.js').catch(() => null);
if (them) {
  const { steps, MIX, meta } = them, chuoi = (o, ra = []) => { if (typeof o === 'string') ra.push(o); else if (o && typeof o === 'object') Object.values(o).forEach((x) => chuoi(x, ra)); return ra; };
  thu('mọi số nhiều hơn một chữ số trong lời của bài đều có trong bảng số', () => {
    const cho = [...Object.values(SO).map((s) => s.chu), ...PHIEU.map((p) => p.chu)].join(' ');
    for (const s of chuoi([steps, MIX, meta.title, meta.mainQuestion])) for (const m of s.match(/\d[\d.,–]*\d/g) || []) assert(cho.includes(m), `số "${m}" chưa có nguồn, trong câu: ${s}`);
  });
  thu('không dùng tên ngoài sách và số của STEMLabs ở màn chính', () => { const s = chuoi([steps, MIX]).join(' '); for (const x of ['lượn', 'Henle', 'mmHg', 'GFR', '7,6', '81 mL', '55 mm']) assert(!s.includes(x), x); });
  thu('mỗi câu hỏi có đúng một đáp án đúng, câu sai có lời gợi ý, đáp án không luôn ở một chỗ', () => { const cho = []; for (const s of steps) for (const v of s.viec) if (v.chon && !v.nhieu) { const d = v.chon.filter((c) => c[1]); assert.equal(d.length, 1, s.short + ' ' + v.id); cho.push(v.chon.indexOf(d[0])); if (!v.duDoan) v.chon.forEach((c) => assert(c[1] || c[2], c[0])); } assert(new Set(cho).size > 1); });
  thu('ô đọc không quá 60 chữ, có một câu hỏi đi kèm', () => { for (const s of steps) if (s.doc) { const d = s.doc.join(' ').split(/\s+/).length; assert(d <= 60, `${s.short}: ${d} chữ`); assert(s.viec.some((v) => v.chon && !v.duDoan)); } });
  thu('mọi bước có màn, mỗi màn có mục sách, không quá sáu màn giữa', () => { const S = MIX.parts.flatMap((p) => p.scenes.flatMap((s) => s.steps || [])); assert.deepEqual([...S].sort((a, b) => a - b), steps.map((_, i) => i)); assert(steps.every((s) => s.muc_sach)); assert(steps.length - 2 <= 6); });
}
const khai = await import('./khai_san.js').catch((e) => { if (!/Cannot find module|location/.test(String(e))) throw e; return null; });
if (khai) {
  const { kiemKhai } = await import('../../kit/vat_mau/kiem_khai.js'); thu('bản khai sân khấu đạt máy kiểm của khuôn', () => assert.deepEqual(kiemKhai(khai.K), []));
  const { K } = khai, { taoHatThan } = await import('./hat.js');
  thu('mảnh trong bảng khớp mảnh của tệp 3D', () => { for (const v of K.vat) assert.deepEqual(Object.keys(K.MANH[v]).filter((id) => !(K.nap.vat === v && K.nap.manh === id) && !(K.phu[v] || []).includes(id)).sort(), Object.values(K.MAT_NA[v].manh).sort(), v); });
  thu('máy hạt của nephron: đếm hạt qua từng chỗ đúng bằng mô hình, chạy lâu vẫn đúng', () => { for (const adh of [0.12, 0.5, 0.92]) { const q = bonChang({ adh }), m = taoHatThan('nephron', { adh }); for (let i = 0; i < 3000; i++) m.buoc(0.05); const d = m.dem(); for (const k of LOAI) { assert.equal(d[k].loc, q[k].loc, k); assert.equal(d[k].ra, q[k].ra, k); assert.equal(d[k].loc + d[k].tiet - d[k].tai - d[k].gop, d[k].ra, k); } let c = 0; m.moi((p) => { c++; assert(p.every(Number.isFinite)); }); assert(c > 50 && c <= (K.hatToiDa || 260), String(c)); } });
}
console.log(n + ' phép thử đạt');
