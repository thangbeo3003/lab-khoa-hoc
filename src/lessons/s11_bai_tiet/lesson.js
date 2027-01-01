// Bài BIO11-26 · Bài tiết và cân bằng nội môi (Sinh 11). BẢN CHẠY THỬ sân khấu "Vật mẫu" 31/12/2026: vỏ bài kit/vat_mau/bai.js, lời ở giao_an.js, số ở mo_hinh.js, hạt ở hat.js.
import { h } from '../../shell/shell.js';
import { taoBai } from '../../kit/vat_mau/bai.js';
import { meta, steps, MIX, BANG } from './giao_an.js';
import { K, GHI_CONG } from './khai_san.js';
import { SO, HAT, NUOC, COM, AP_LUC, PHIEU, ngoaiKhoang, bonChang, caNuoc, caGlucose, nuocTieu } from './mo_hinh.js';
import { taoTam, chuGiai, CSS_TAM } from './tam_noi.js';
const D2 = /[?&]mode=2d(?![\w])/.test(location.search);
const kit = await import(D2 ? '../../kit/vat_mau/san_2d.js' : '../../kit/vat_mau/san_3d.js'), hinh = await (D2 ? kit.napHinh2D : kit.napHinh3D)(K);
export { meta, steps, MIX };
/* mỗi chặng của màn 2: tên mảnh hiện trên hình */
const TEN_CHANG = { loc: ['dm_den', 'dm_di', 'quan_cau', 'nang_bowman'], tai: ['ong_than', 'mao_mach'], tiet: ['ong_than', 'mao_mach'], gop: ['ong_gop', 'mao_mach'] };
const TEN_PHU = { vung_duoi_doi: ['Vùng dưới đồi', 'Nhận ra áp suất thẩm thấu của máu thay đổi, gây cảm giác khát.'], tuyen_yen: ['Tuyến yên', 'Tiết ADH vào máu.'] };
const chuADH = (a) => (a > 0.66 ? 'nhiều' : a < 0.34 ? 'ít' : 'vừa');

export function createLesson(shell) {
  const san = (D2 ? kit.taoSan2D : kit.taoSan3D)(shell.els.stage, hinh, K), X = { ap: 'vua' }; let bai = null;
  const tam = taoTam({ onNao: (id) => bai.bamPhu(id), anh: new URL('than_cat.webp', K.nha).href });
  const conGlu = (B) => !B.xong('ganglu', 5) || (B.S.doi > 0 && B.S.vat === 'gan_tuy'); /* màn 5: còn ở ca glucose */
  /* tấm nổi luôn đứng dưới chip tên màn, kể cả khi chip xuống hai dòng ở khung hẹp. Khung bài gắn chip SAU khi bài khởi tạo nên phải chờ chip có mặt */
  const st = shell.els.stage, tenMan = () => st.querySelector('.mx-chip'), xepTam = () => { const c = tenMan(); st.classList.toggle('bt-thap', st.clientHeight < 500); if (c) st.style.setProperty('--bt-duoi-chip', c.offsetTop + c.offsetHeight + 8 + 'px'); };
  const roTam = new ResizeObserver(xepTam); roTam.observe(st); const choChip = new MutationObserver(() => { const c = tenMan(); if (c) { choChip.disconnect(); roTam.observe(c); new MutationObserver(xepTam).observe(c, { childList: true, characterData: true, subtree: true }); document.fonts?.ready.then(xepTam); xepTam(); setTimeout(xepTam, 60); /* tính ngay, không chờ ResizeObserver: tab nền gọi nó rất trễ */ } }); choChip.observe(st, { childList: true });
  /* ca đang xem ở màn 3, 4, 5: đường máu, hormone, nước tiểu đều đọc từ một lời gọi mô hình */
  function ca(i, B) {
    if (i === 3) { const m = B.ht('muc'); return { loai: 'nuoc', ma: m, r: m ? caNuoc(m) : null, viec: 'muc' }; }
    if (i === 4) { const m = B.ht('ca'); return { loai: 'glu', ma: m, r: m ? caGlucose(m) : null, viec: 'ca' }; }
    if (i === 5) { if (conGlu(B)) return { loai: 'glu', ma: 'an', r: caGlucose('an'), viec: '' }; const k = B.ht('tat'), ruou = B.xong('ruou'), tat = ruou || !k || k === 'du' ? null : k; return { loai: 'nuoc', ma: 'it' + tat + ruou, r: caNuoc('it', tat, ruou), viec: 'tat', tat }; }
    return null;
  }
  function canh(i, B) {
    const nep = { vat: 'nephron', chay: true, bien: { adh: 0.5, ap: 1, tat: null, dam: null, hienADH: false } };
    if (i === 0 || i === 7) { const p = B.prog('duong'), x = i === 7 || B.xong('duong'); return { vat: 'he_tiet_nieu', chay: x || p != null, bien: { sang: x ? 3 : p != null ? Math.floor(p * 4) : 0 } }; }
    if (i === 1) return !B.xong('vaothan') ? { vat: 'he_tiet_nieu', bien: { sang: 0 } } : !B.xong('vaonep') ? { vat: 'than_cat', nap: B.xong('mo') ? 1 : 0, bien: { soi: false } } : { ...nep, chay: false };
    if (i === 2) { const c = B.ht('chang'); return { ...nep, chay: B.xong('chay') || B.prog('chay') != null, vung: B.xong('chang') ? null : c, bien: { ...nep.bien, ap: AP_LUC[X.ap] } }; }
    if (i === 3) { const c = ca(3, B); return { ...nep, vung: 'gop_bang', chay: !!c.r, bien: { ...nep.bien, adh: c.r?.adh ?? 0.5, dam: c.r?.tieu.dam ?? null, hienADH: true } }; }
    if (i === 4) { const m = B.ht('ca'); return { vat: 'gan_tuy', vung: 'bang', chay: !!m, bien: { ca: m || null, tat: null } }; }
    if (i === 5) { if (conGlu(B)) return { vat: 'gan_tuy', vung: 'bang', chay: true, bien: { ca: 'an', tat: null } }; const c = ca(5, B); return { ...nep, vung: 'gop_bang', bien: { ...nep.bien, adh: c.tat === 'thuc_hien' ? 0.5 : c.r.adh, dam: c.r.tieu.dam, hienADH: true } }; }
    return { vat: 'than_cat', nap: 1, chay: B.xong('soi') || B.prog('soi') != null, bien: { soi: B.xong('coquan') } };
  }
  function nhan(B) {
    const i = B.i, v = B.S.vat, L = [], them = (...x) => L.push(...x.flat());
    if (B.S.gan) return []; if (i === 0 || i === 7) return ['than_phai', 'than_trai', 'nieu_quan_phai', 'bang_quang'];
    if (i === 1) { them(steps[1].nhan[v] || []); if (v === 'than_cat') them(B.ds('cham')); if (v === 'nephron') them(B.ds('tim')); return L; }
    if (i === 2) return B.xong('chang') || !B.ht('chang') ? ['quan_cau', 'nang_bowman', 'ong_than', 'ong_gop', 'mao_mach'] : TEN_CHANG[B.ht('chang')];
    if (i === 3) return ['ong_gop', 'mao_mach']; if (i === 4) return [...steps[4].nhan.gan_tuy, ...(B.ht('ca') === 'doi' ? [{ id: 'ra_mau', text: 'Glucose ra máu', at: [0.55, 0.08], mau: '#e8b640' }] : [])];
    if (i === 5) { const g = v === 'gan_tuy', ds = B.ds(g ? 'ganglu' : 'gannuoc'), ten = ['Tiếp nhận', 'Điều khiển', 'Thực hiện'], M = {}; ds.forEach((id, k) => { (M[id] ||= []).push(ten[k]); }); return (g ? ['gan', 'tuy_tang'] : ['ong_gop', 'ong_than']).map((id) => ({ id, text: K.MANH[v][id].ten + (M[id] ? ' · ' + M[id].join(', ') : ''), sang: !!M[id] })); }
    return B.xong('coquan') ? ['soi', 'nieu_quan'] : ['be_than', 'nieu_quan'];
  }
  /* nhãn phụ: khung chật thì khuôn được bớt; các nhãn khác là nhãn cần cho việc của màn */
  const nhanPhu = (B) => { const L = nhan(B); return L.map((x) => (typeof x !== 'string' ? x : { id: x, phu: x === 'tui_mat' || x === 'ta_trang' || (x === 'mao_mach' && (B.i === 1 || L.includes('quan_cau') || L[0] === 'ong_gop')) })); };
  /* tấm đường máu và ô "chỗ đang phóng to" */
  function moi(B) {
    const c = [3, 4, 5].includes(B.i) && !san.dangBay() ? ca(B.i, B) : null, p = c && B.prog(c.viec), t = p ?? 1, khau = B.i === 5 ? { nhan: B.ds('gannuoc').length > 0, dieu_khien: B.ds('gannuoc').length > 1 } : {};
    tam.datCho((B.i === 1 && B.S.vat === 'nephron' || B.i === 2) && !san.dangBay());
    if (!c) { tam.cap(null); return; } const j = c.r ? Math.round(t * (c.r.HM.length - 1)) : 0, hm = !c.r ? 0 : p == null && c.loai === 'glu' ? c.r.dinhHM : c.r.HM[j]; /* chạy xong thì giữ mức cao nhất của hormone, khớp với hạt đang chảy */
    tam.cap({ loai: c.loai, ma: c.ma, v: c.r, t, nao: c.loai === 'nuoc', khau, tieu: c.loai === 'nuoc' && c.r ? c.r.tieu : null, hm: c.loai === 'nuoc' ? [['adh', c.r ? (p == null ? c.r.adh : Math.max(0.05, 0.5 + 0.47 * hm)) : 0.5]] : [['ins', Math.max(0.06, hm)], ['glc', Math.max(0.06, -hm)]] });
  }
  /* phần riêng trong thẻ Hướng dẫn */
  function theBai(i, B) {
    if (i === 2 && B.xong('chang')) return h('div', { class: 'bt-cot' }, h('div', {}, h('i', { style: 'height:120px;background:#8cc9ff' }), h('b', { text: SO.dich_loc.chu }), 'dịch lọc cầu thận mỗi ngày'), h('div', {}, h('i', { style: `height:${Math.max(3, Math.round((120 * SO.nuoc_tieu.tri) / SO.dich_loc.tri))}px;background:#e0b93f` }), h('b', { text: SO.nuoc_tieu.chu }), 'nước tiểu chính thức mỗi ngày'));
    if (i === 6) { const L = B.ds('danhdau').map((k) => PHIEU.find((p) => p.ten === steps[6].viec[0].chon[k][0]).id); return h('div', {}, h('table', { class: 'vm-bang' }, h('thead', {}, h('tr', {}, ['Chỉ số', 'Kết quả', 'Khoảng bình thường'].map((t) => h('th', { text: t })))), h('tbody', {}, PHIEU.map((p) => h('tr', { class: L.includes(p.id) ? 'is-on' : '' }, h('td', {}, h('b', { text: p.ten })), h('td', { text: `${p.chu}${L.includes(p.id) && ngoaiKhoang(p) ? ' ↑ cao' : ''}` }), h('td', { text: SO[p.id].chu }))))), h('p', { class: 'vm-nho', text: 'Phiếu giả định, là ví dụ học tập, không thay lời bác sĩ.' })); }
    if (i === 7) { const a = B.T(0).tl.doan; return [a != null && h('div', { class: 'vm-the' }, h('b', { text: 'Dự đoán đầu bài của em' }), `${steps[0].viec[0].chon[a][0]}. `, steps[0].viec[0].chon[a][1] ? 'Dự đoán này đúng: thiếu nước thì ADH tăng, thận giữ nước.' : 'Kết quả là ít và sẫm: thiếu nước thì ADH tăng, thận giữ nước.'), h('table', { class: 'vm-bang' }, h('tbody', {}, BANG.map(([m, t]) => h('tr', {}, h('td', {}, h('b', { text: m })), h('td', { text: t })))))].filter(Boolean); }
    return null;
  }
  function moRong(i, B) {
    if (i !== 2 || !B.xong('chang')) return null; const k = Object.keys(AP_LUC), q = bonChang({ ap: AP_LUC[X.ap] }), n = bonChang({}).nuoc.loc, chu = { thap: 'Áp suất lọc thấp', vua: 'Áp suất lọc vừa', cao: 'Áp suất lọc cao' }[X.ap];
    return h('details', { class: 'vm-mr', open: X.mo || null, ontoggle: (e) => { X.mo = e.target.open; } }, h('summary', {}, 'Mở rộng: áp suất lọc', h('em', { text: 'Ngoài sách' })), h('input', { type: 'range', min: 0, max: 2, step: 1, value: k.indexOf(X.ap), style: 'width:100%;height:44px;accent-color:var(--accent,#5b4ee6)', 'aria-label': 'Áp suất lọc: thấp, vừa, cao', onchange: (e) => { X.ap = k[+e.target.value]; bai.cap(); } }), h('p', { class: 'vm-the' }, h('b', { text: chu }), q.nuoc.loc < n ? 'Ít hạt sang nang Bowman hơn, dịch lọc ít đi.' : q.nuoc.loc > n ? 'Nhiều hạt sang nang Bowman hơn, dịch lọc nhiều lên.' : 'Dịch lọc ở mức thường.'));
  }
  const cong = (v) => Object.entries(GHI_CONG).filter(([k]) => k.replace(/_\d$/, '') === v).map(([, [t, a, id]]) => h('a', { href: 'https://sketchfab.com/3d-models/' + id, target: '_blank', rel: 'noopener', text: `“${t}”, ${a}` }));
  function bang(i, B) {
    const v = B.S.vat, hat = v === 'nephron' ? ['hc', 'pr', 'nuoc', 'glu', 'ion', 'urea', ...(i === 3 || i === 5 ? ['adh'] : [])] : v === 'gan_tuy' ? ['glu', 'ins', 'glc'] : ['tieu'], c = ca(i, B), g = cong(v), dan = v === 'nephron' ? 'Nephron tự dựng, hình minh hoạ.' : null;
    const so = { 1: ['nephron'], 2: ['mau_qua_than', 'dich_loc', 'nuoc_tieu'], 3: ['astt', 'nhu_cau_nuoc'], 4: ['glucose'], 5: ['astt', 'glucose', 'ph'], 6: ['urea', 'creatinin', 'uric', 'glucose'] }[i] || [];
    return [h('h3', { class: 'lk-sub', text: 'Hạt trên hình' }), chuGiai(hat), so.length > 0 && h('h3', { class: 'lk-sub', text: 'Số trong sách' }), so.length > 0 && h('table', { class: 'vm-bang' }, h('tbody', {}, so.map((k) => h('tr', {}, h('td', {}, h('b', { text: SO[k].chu })), h('td', { text: SO[k].viec + `, tr. ${SO[k].trang}` }))))),
      c?.r && c.loai === 'nuoc' && h('div', { class: 'vm-the' }, h('b', { text: `Nước tiểu ${c.r.tieu.chuLuong}, ${c.r.tieu.chuMau}` }), `ADH ${chuADH(c.r.adh)}.`),
      h('p', { class: 'vm-nho', text: 'Hình minh hoạ, không cùng tỉ lệ. Số hạt chỉ để so nhiều hay ít.' }), h('p', { class: 'vm-nho' }, dan, ...g.flatMap((a, j) => [j ? '; ' : 'Mẫu 3D: ', a]), g.length > 0 && ' (Sketchfab, CC BY 4.0), đã tách mảnh, tô màu và dựng thêm.')];
  }
  bai = taoBai(shell, {
    steps, san, canh, nhan: nhanPhu, moi, theBai, moRong, bang, manh: K.MANH, tenPhu: TEN_PHU, css: CSS_TAM, tam: [tam.el, tam.cho], moiKhung: (dt, B) => { if (B.S.prog || san.dangBay()) moi(B); }, khiDatLai: (i) => { if (i === 2) X.ap = 'vua'; },
    dong: (v, k) => { if (v.id === 'muc') { const r = caNuoc(k); return { muc: NUOC[k].ten, adh: chuADH(r.adh), tieu: r.tieu.chuLuong, mau: r.tieu.chuMau }; } const r = caGlucose(k); return { muc: COM[k].ten, hormone: HAT[r.hormone].ten.toLowerCase(), gan: r.gan === 'tru' ? 'trữ glucose' : 'thả glucose' }; },
    cols: { muc: ['Ca', (r) => r.muc], adh: ['ADH', (r) => r.adh], tieu: ['Lượng nước tiểu', (r) => r.tieu], mau: ['Màu', (r) => r.mau], hormone: ['Tuỵ tiết', (r) => r.hormone], gan: ['Gan', (r) => r.gan] },
  });
  return bai;
}
export { nuocTieu };
