// Bài BIO11-50 · Mối quan hệ giữa các quá trình sinh lí (Sinh 11). BẢN CHẠY THỬ sân khấu "Vật mẫu" 31/12/2026: vỏ bài kit/vat_mau/bai.js, lời ở giao_an.js, số ở mo_hinh.js, hạt ở hat.js.
import { h } from '../../shell/shell.js';
import { taoBai } from '../../kit/vat_mau/bai.js';
import { meta, steps, MIX, BANG } from './giao_an.js';
import { K, GHI_CONG } from './khai_san.js';
import { SO, MUC, DAT, TROI, KHEP, MO_HOI, NUOC_TIEU } from './mo_hinh.js';
import { tocCua } from './chu_ki.js';
import { taoTam, chuGiai, CSS_TAM } from './tam_noi.js';
const D2 = /[?&]mode=2d(?![\w])/.test(location.search);
const kit = await import(D2 ? '../../kit/vat_mau/san_2d.js' : '../../kit/vat_mau/san_3d.js'), hinh = await (D2 ? kit.napHinh2D : kit.napHinh3D)(K);
export { meta, steps, MIX };

export function createLesson(shell) {
  const san = (D2 ? kit.taoSan2D : kit.taoSan3D)(shell.els.stage, hinh, K), tam = taoTam(); let bai = null;
  /* tấm nổi luôn đứng dưới chip tên màn, kể cả khi chip xuống hai dòng ở khung hẹp. Khung bài gắn chip SAU khi bài khởi tạo nên phải chờ chip có mặt */
  const st = shell.els.stage, tenMan = () => st.querySelector('.mx-chip'), xepTam = () => { const c = tenMan(); st.classList.toggle('qh-thap', st.clientHeight < 500); if (c) st.style.setProperty('--qh-duoi-chip', c.offsetTop + c.offsetHeight + 8 + 'px'); };
  const roTam = new ResizeObserver(xepTam); roTam.observe(st); const choChip = new MutationObserver(() => { const c = tenMan(); if (c) { choChip.disconnect(); roTam.observe(c); new MutationObserver(xepTam).observe(c, { childList: true, characterData: true, subtree: true }); document.fonts?.ready.then(xepTam); xepTam(); setTimeout(xepTam, 60); /* tính ngay, không chờ ResizeObserver: tab nền gọi nó rất trễ */ } }); choChip.observe(st, { childList: true });
  const chayRoi = (B, id) => B.xong(id) || B.prog(id) != null, nghi = { chat: null, troi: null, dat: null };
  function canh(i, B) {
    const nguoi = { vat: 'co_the', chay: false, vung: null, bien: { ...nghi } };
    if (i === 0) return { ...nguoi, chay: chayRoi(B, 'xem') };
    if (i === 1) return B.xong('vao') ? { vat: 'la_cat', chay: chayRoi(B, 'khi'), bien: { ...nghi } } : { vat: 'cay', chay: chayRoi(B, 'dong'), bien: { ...nghi } };
    if (i === 2) { const d = B.ht('dat') || null; return { vat: 'la_cat', chay: !!d, bien: { ...nghi, dat: d } }; }
    if (i === 3) { const c = B.ht('theo') || null; return { ...nguoi, chay: !!c, bien: { ...nghi, chat: c } }; }
    if (i === 4) return { ...nguoi, chay: !!B.ht('so') };
    if (i === 5) { const t = B.ht('troi') || null; return { ...nguoi, chay: !!t, vung: t ? 'nuoc' : null, bien: { ...nghi, troi: t } }; }
    return { ...nguoi, chay: true };
  }
  /* mức vận động đang xem: quyết định nhịp tim, nhịp thở và tốc độ máu trên hình */
  const muc = (B) => (B.i === 0 ? (chayRoi(B, 'xem') ? 'chay' : 'nghi') : B.i === 4 ? B.ht('so') || 'nghi' : 'nghi');
  function datToc(B) { if (B.S.vat !== 'co_the' || san.dangBay()) return; const t = tocCua(muc(B)); if (Math.abs((san.nhip().toc || 0) - t) > 1e-6) san.datNhip({ toc: t }); }
  function nhan(B) {
    const i = B.i, v = B.S.vat; if (B.S.gan) return []; const an = (id, ds) => (B.xong(id) || B.S.prog ? ds : []); /* đang hỏi thì không ghi sẵn đáp án */
    if (v === 'cay') return ['la', 're', { id: 'dat', phu: true }, ...(B.xong('dong') && !B.xong('tim') ? [] : ['mach_go', 'mach_ray']), { id: 'than_cay', phu: true }];
    if (v === 'la_cat') return [...(i === 2 && B.xong('dat') && !B.xong('tim') ? [] : [B.ht('dat') === 'kho' && i === 2 ? { id: 'kk_khep', text: 'Khí khổng khép' } : { id: 'kk_mo', text: i === 2 && B.ht('dat') ? 'Khí khổng mở' : 'Khí khổng' }]), 'luc_lap', 'go_la', 'ray_la', { id: 'mo_xop', phu: true }, { id: 'bieu_bi', phu: true }, { id: 'mo_giau', phu: true }];
    if (i === 0) return ['phoi', 'tim', 'co_dui'];
    if (i === 3) return B.xong('theo') && !B.xong('tim') ? ['co_dui', 'gan'] : ['phoi', 'tim', 'gan', 'ruot_non', 'than', 'co_dui', { id: 'khi_quan', phu: true }];
    if (i === 5) return B.xong('troi') && !B.xong('tim') ? ['phoi', 'tim'] : ['than', { id: 'da', text: 'Da' }, { id: 'phoi', phu: true }];
    return ['phoi', 'tim', 'ruot_non', 'than', 'co_dui', { id: 'gan', phu: true }];
  }
  const cot2 = (ten, a, b, chu) => ({ ten, cot: [a, b], chu });
  function tamCua(B) {
    const i = B.i, v = B.S.vat; if (san.dangBay()) return null;
    if (v === 'co_the' && ((i === 0 && chayRoi(B, 'xem')) || (i === 4 && B.ht('so')))) { const m = MUC[muc(B)]; return cot2(m.ten, ['Nhịp tim', `khoảng ${m.tim.chu}/phút`, m.tim.gt / 200, '#d63a3a'], ['Nhịp thở', `khoảng ${m.tho.chu}/phút`, m.tho.gt / 50, '#2f8fd0'], null); }
    if (i === 2 && B.ht('dat')) { const k = B.ht('dat') === 'kho'; return cot2(DAT[B.ht('dat')], ['CO₂ vào lá', k ? 'ít' : 'nhiều', k ? KHEP : 1, '#8a8a9c'], ['Đường làm ra', k ? 'ít' : 'nhiều', k ? KHEP : 1, '#e89a2c'], 'Chỉ để so ít hay nhiều.'); }
    if (i === 5 && B.ht('troi')) { const t = B.ht('troi'); return cot2(TROI[t], ['Mồ hôi', t === 'nong' ? 'nhiều' : 'ít', MO_HOI[t], '#3a9fe0'], ['Nước tiểu', t === 'nong' ? 'ít' : 'nhiều', NUOC_TIEU[t], '#d9a81f'], 'Chỉ để so ít hay nhiều.'); }
    if (i === 3 && B.ht('theo')) { const c = B.ht('theo'), D = { oxi: ['Đường đi của O₂', ['Phổi', 'Tim', 'Cơ đùi']], duong: ['Đường đi của glucose', ['Ruột non', 'Gan', 'Tim', 'Cơ đùi']], thai: ['Đường đi của chất thải', ['CO₂: cơ đùi, tim, phổi', 'Urea: gan, tim, thận']] }[c]; return { ten: D[0], buoc: D[1].map((x) => [x, true]) }; }
    return null;
  }
  function theBai(i, B) {
    if (i === 6) { const a = B.T(0).tl.doan; return [a != null && h('div', { class: 'vm-the' }, h('b', { text: 'Dự đoán đầu bài của em' }), `${steps[0].viec[0].chon[a][0]}. `, steps[0].viec[0].chon[a][1] ? 'Dự đoán này đúng.' : 'Thật ra cơ chân cần O₂, glucose do các cơ quan khác đưa tới.'), h('table', { class: 'vm-bang' }, h('tbody', {}, BANG.map(([a1, t]) => h('tr', {}, h('td', {}, h('b', { text: a1 })), h('td', { text: t })))))].filter(Boolean); }
    return null;
  }
  const mr = (ten, ...con) => h('details', { class: 'vm-mr' }, h('summary', {}, ten, h('em', { text: 'Ngoài sách' })), ...con);
  const moRong = (i, B) => (i === 5 && B.xong('troi') ? [mr('Mở rộng: chạy đường dài ngày nóng', h('p', { class: 'vm-the', text: `Một người nặng ${SO.nang.chu} chạy ở ${SO.nhiet.chu}. Mỗi giờ mất khoảng ${SO.mo_hoi.chu} mồ hôi, chỉ uống bù ${SO.uong.chu}, nên còn thiếu ${SO.thieu.chu}.` }), h('p', { class: 'vm-the', text: 'Chạy càng lâu càng thiếu nước. Máu ít đi, tim phải đập nhanh hơn, cơ thể khó toả nhiệt. Người chạy nên uống từng ngụm, đều đặn, có thêm muối khoáng.' }), h('p', { class: 'vm-nho', text: 'Số giả định của STEMLabs.' }))] : null);
  const cong = (v) => Object.entries(GHI_CONG).filter(([k]) => k.replace(/_\d$/, '') === v).map(([, [t, a, id]]) => h('a', { href: 'https://sketchfab.com/3d-models/' + id, target: '_blank', rel: 'noopener', text: `“${t}”, ${a}` }));
  const HAT_MAN = (i, B) => { const v = B.S.vat; if (v === 'cay') return ['nuoc', 'duong', 'hoi']; if (v === 'la_cat') return ['co2', 'o2', 'hoi', 'duong']; if (i === 3 && B.ht('theo')) return { oxi: ['o2'], duong: ['glu'], thai: ['co2', 'ure'] }[B.ht('theo')]; if (i === 5 && B.ht('troi')) return ['mh', 'tieu']; return ['hc', 'hcx', 'o2', 'co2']; };
  function bang(i, B) {
    const v = B.S.vat, g = cong(v), so = i === 0 || i === 4 ? ['tim_nghi', 'tim_chay', 'tho_nghi', 'tho_chay'] : [];
    return [h('h3', { class: 'lk-sub', text: 'Hạt trên hình' }), chuGiai(HAT_MAN(i, B)),
      so.length > 0 && h('h3', { class: 'lk-sub', text: 'Số thường gặp ở người lớn' }), so.length > 0 && h('table', { class: 'vm-bang' }, h('tbody', {}, so.map((k) => h('tr', {}, h('td', {}, h('b', { text: SO[k].chu })), h('td', { text: SO[k].viec }))))), so.length > 0 && h('p', { class: 'vm-nho', text: 'Mỗi người mỗi khác. Sách không ghi các số này.' }),
      v === 'co_the' && h('p', { class: 'vm-nho', text: 'Hai quả thận vẽ lệch ra hai bên cho dễ thấy. Mạch máu và cơ đùi tự dựng.' }), v === 'cay' && h('p', { class: 'vm-nho', text: 'Thân cây và các mạch vẽ to hơn thật.' }), v === 'la_cat' && h('p', { class: 'vm-nho', text: 'Tế bào lá vẽ gọn lại, ít lục lạp hơn thật.' }),
      h('p', { class: 'vm-nho', text: 'Hình minh hoạ, không cùng tỉ lệ. Số hạt chỉ để so nhiều hay ít.' }), h('p', { class: 'vm-nho' }, g.length ? null : 'Hình tự dựng. ', ...g.flatMap((a, j) => [j ? '; ' : 'Mẫu 3D: ', a]), g.length > 0 && ' (Sketchfab, CC BY 4.0), đã tách mảnh, ghép, tô màu và dựng thêm.')];
  }
  bai = taoBai(shell, {
    steps, san, canh, nhan, moi: (B) => tam.cap(tamCua(B)), theBai, moRong, bang, manh: K.MANH, css: CSS_TAM, docDai: true, tam: [tam.el], moiKhung: (dt, B) => datToc(B),
    dong: (v, k) => (DAT[k] ? { dat: DAT[k], khi: k === 'kho' ? 'ít' : 'nhiều', ra: k === 'kho' ? 'ít' : 'nhiều' } : { luc: MUC[k].ten, tim: `khoảng ${MUC[k].tim.chu}`, tho: `khoảng ${MUC[k].tho.chu}` }),
    cols: { dat: ['Đất', (r) => r.dat], khi: ['CO₂ vào', (r) => r.khi], ra: ['Đường', (r) => r.ra], luc: ['Lúc', (r) => r.luc], tim: ['Nhịp tim mỗi phút', (r) => r.tim], tho: ['Nhịp thở mỗi phút', (r) => r.tho] },
  });
  return bai;
}
