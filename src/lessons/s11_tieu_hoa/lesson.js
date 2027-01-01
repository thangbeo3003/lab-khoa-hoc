// Bài BIO11-20 · Dinh dưỡng và tiêu hoá ở động vật (Sinh 11). BẢN CHẠY THỬ sân khấu "Vật mẫu" 31/12/2026: vỏ bài kit/vat_mau/bai.js, lời ở giao_an.js, số ở mo_hinh.js, hạt ở hat.js.
import { h } from '../../shell/shell.js';
import { taoBai } from '../../kit/vat_mau/bai.js';
import { meta, steps, MIX, BANG } from './giao_an.js';
import { K, GHI_CONG } from './khai_san.js';
import { SO, NGUOI, BUA, soBua, chuSo } from './mo_hinh.js';
import { taoTam, chuGiai, CSS_TAM } from './tam_noi.js';
const D2 = /[?&]mode=2d(?![\w])/.test(location.search);
const kit = await import(D2 ? '../../kit/vat_mau/san_2d.js' : '../../kit/vat_mau/san_3d.js'), hinh = await (D2 ? kit.napHinh2D : kit.napHinh3D)(K);
export { meta, steps, MIX };
/* mỗi chặng của màn 2: mảnh hiện nhãn, và chất bị cắt */
const NHAN_CHANG = { mieng: ['mieng', 'nuoc_bot', 'rang'], da_day: ['da_day', 'thuc_quan'], ruot_non: ['ruot_non', 'tuy_tang', 'tui_mat'], ruot_gia: ['ruot_gia', 'truc_trang'] };
const TAM_CHANG = {
  mieng: { ten: 'Ở miệng', cat: [['tb', 'mal', 'nhờ amylase trong nước bọt']] }, da_day: { ten: 'Ở dạ dày', cat: [['pr', 'pep', 'nhờ pepsin, trong môi trường HCl']] },
  ruot_non: { ten: 'Ở ruột non', cat: [['mal', 'glu', 'nhờ maltase và các enzyme cắt đường'], ['pep', 'aa', 'nhờ trypsin, peptidase…'], ['mon', 'abeo', 'nhờ dịch mật và lipase']] },
};

export function createLesson(shell) {
  const san = (D2 ? kit.taoSan2D : kit.taoSan3D)(shell.els.stage, hinh, K), tam = taoTam(); let bai = null;
  /* tấm nổi luôn đứng dưới chip tên màn, kể cả khi chip xuống hai dòng ở khung hẹp. Khung bài gắn chip SAU khi bài khởi tạo nên phải chờ chip có mặt */
  const st = shell.els.stage, tenMan = () => st.querySelector('.mx-chip'), xepTam = () => { const c = tenMan(); st.classList.toggle('th2-thap', st.clientHeight < 500); if (c) st.style.setProperty('--th2-duoi-chip', c.offsetTop + c.offsetHeight + 8 + 'px'); };
  const roTam = new ResizeObserver(xepTam); roTam.observe(st); const choChip = new MutationObserver(() => { const c = tenMan(); if (c) { choChip.disconnect(); roTam.observe(c); new MutationObserver(xepTam).observe(c, { childList: true, characterData: true, subtree: true }); document.fonts?.ready.then(xepTam); xepTam(); setTimeout(xepTam, 60); /* tính ngay, không chờ ResizeObserver: tab nền gọi nó rất trễ */ } }); choChip.observe(st, { childList: true });
  const nguoi = (B) => B.ht('nguoi', 5) || null, chayRoi = (B, id) => B.xong(id) || B.prog(id) != null;
  function canh(i, B) {
    const he = { vat: 'he_tieu_hoa', chay: false, vung: null, bien: { chang: null, sua: null } };
    if (i === 0) return { ...he, chay: chayRoi(B, 'duong') };
    if (i === 1) { if (!B.xong('noi') || (B.S.doi > 0 && B.S.vat === 'than_lo')) return { vat: 'than_lo', chay: chayRoi(B, 'nuoc') }; const t = B.ht('tt') || null; return { vat: 'thuy_tuc', chay: !!t, bien: { tt: t, moi: !t } }; }
    if (i === 2) { const c = B.xong('cham') ? B.ht('chang') || null : null, tim = B.xong('chang') && !B.S.prog; return { ...he, chay: !!c, vung: tim ? null : c, bien: { chang: c, sua: null } }; }
    if (i === 3) { if (!B.xong('vaodd')) return he; const m = B.xong('pep') ? B.ht('mat') || null : null, d = B.ht('lam') || null; return { vat: 'da_day', chay: !!(m || d), vung: m ? 'ta' : null, bien: { dd: d, mat: m } }; }
    if (i === 4) return B.xong('vaolr') ? { vat: 'long_ruot', chay: chayRoi(B, 'hap') } : he;
    if (i === 5) return { ...he, chay: !!B.ht('bua') };
    if (i === 6) { const s = B.ht('lac') || null; return { ...he, vung: s ? 'bung' : null, chay: !!s, bien: { chang: null, sua: s } }; }
    return { ...he, chay: true };
  }
  function nhan(B) {
    const i = B.i, v = B.S.vat; if (B.S.gan) return [];
    if (v === 'than_lo') return ['co_ao', 'roi', 'amip', { id: 'lo_nuoc', text: 'Lỗ nước vào', at: [0.25, 0.70], mau: '#5cb8ff' }];
    if (v === 'thuy_tuc') return ['tua', 'mieng_tt', 'lop_trong', ...(B.ht('tt') ? [{ id: 'tui', text: 'Túi tiêu hoá', at: [0.50, 0.45], mau: '#f0c08a' }] : ['moi'])];
    if (v === 'da_day') return B.ht('mat') && B.xong('pep') ? ['ta_trang', 'mon_vi'] : ['vo_ngoai', 'lop_co', 'long_da_day', 'mon_vi', { id: 'thuc_quan', phu: true }, 'ta_trang'];
    if (v === 'long_ruot') return ['te_bao', 'vi_nhung_mao', 'mao_mach', 'bach_huyet', { id: 'tinh_mach', phu: true }, { id: 'long_ruot', phu: true }];
    if (i === 2 && B.ht('chang') && !B.xong('chang')) return NHAN_CHANG[B.ht('chang')]; if (i === 2 && B.ht('chang') && B.S.prog) return NHAN_CHANG[B.ht('chang')];
    if (i === 3) return ['da_day', 'gan', 'ruot_non']; if (i === 4) return ['ruot_non', 'ruot_gia', 'da_day']; if (i === 5) return ['da_day', 'ruot_non']; if (i === 6) return ['ruot_non', 'ruot_gia', { id: 'da_day', phu: true }];
    if (i === 2) return ['mieng', 'nuoc_bot', 'thuc_quan', 'gan', 'tui_mat', 'da_day', 'tuy_tang', 'ruot_non', 'ruot_gia', { id: 'truc_trang', phu: true }];
    return ['mieng', 'thuc_quan', 'da_day', 'ruot_non', 'ruot_gia', { id: 'gan', phu: true }];
  }
  function tamCua(B) {
    const i = B.i; if (san.dangBay()) return null;
    if (i === 1 && B.S.vat === 'thuy_tuc' && B.ht('tt') && B.ht('tt') !== 'bat') return { ten: B.ht('tt') === 'tui' ? 'Ngoại bào: ngoài tế bào' : 'Nội bào: trong tế bào', cat: [B.ht('tt') === 'tui' ? ['vien', 'vun', 'enzyme trong túi cắt nhỏ'] : ['vun', 'ba', 'tế bào lấy chất dinh dưỡng, phần còn lại thải ra']] };
    if (i === 2 && B.xong('cham')) return TAM_CHANG[B.ht('chang')] || null;
    if (i === 3 && B.S.vat === 'da_day') { if (B.xong('pep') && B.ht('mat')) return B.ht('mat') === 'co' ? { ten: 'Có dịch mật', cat: [['mo', 'mon', 'dịch mật chia nhỏ giọt mỡ'], ['mon', 'abeo', 'lipase cắt']] } : { ten: 'Không có dịch mật', cat: [['mo', 'abeo', 'lipase cắt rất chậm']] }; return B.ht('lam') === 'vi' ? TAM_CHANG.da_day : null; }
    if (i === 5 && nguoi(B)) { const n = NGUOI[nguoi(B)], b = B.ht('bua'); return b ? { ten: `${n.ngan} · ${BUA[b].ten}`, bua: soBua(b, nguoi(B)) } : { ten: n.ten, chu: `Cần ${chuSo(n.kcal)} kcal và ${n.protein} g protein mỗi ngày.` }; }
    if (i === 6 && B.ht('lac')) return B.ht('lac') === 'co' ? { ten: 'Đủ lactase', cat: [['lac', 'glu', 'lactase cắt ở ruột non']] } : { ten: 'Thiếu lactase', cat: [['lac', 'khi', 'vi khuẩn ở ruột già lên men']] };
    return null;
  }
  /* phần riêng trong thẻ Hướng dẫn */
  function theBai(i, B) {
    if (i === 5 && nguoi(B) && B.ht('bua')) { const n = NGUOI[nguoi(B)], b = B.ht('bua'), r = soBua(b, nguoi(B)); return h('div', { class: 'vm-the' }, h('b', { text: `${n.ten}, “${BUA[b].ten}”` }), `Năng lượng ${r.nl}, protein ${r.pr}. ${r.thieu.length ? 'Còn thiếu: ' + r.thieu.join(', ').toLowerCase() + '.' : 'Đủ sáu nhóm chất.'}`); }
    if (i === 7) { const a = B.T(0).tl.doan; return [a != null && h('div', { class: 'vm-the' }, h('b', { text: 'Dự đoán đầu bài của em' }), `${steps[0].viec[0].chon[a][0]}. `, steps[0].viec[0].chon[a][1] ? 'Dự đoán này đúng: ruột non có lông ruột, là nơi hấp thụ chủ yếu.' : 'Kết quả là ruột non: nơi này có lông ruột nên hấp thụ chủ yếu.'), h('table', { class: 'vm-bang' }, h('tbody', {}, BANG.map(([a1, t]) => h('tr', {}, h('td', {}, h('b', { text: a1 })), h('td', { text: t })))))].filter(Boolean); }
    return null;
  }
  const moRong = (i, B) => (i === 3 && B.xong('lam') ? h('details', { class: 'vm-mr' }, h('summary', {}, 'Mở rộng: thuốc giảm đau lúc đói', h('em', { text: 'Ngoài sách' })), h('p', { class: 'vm-the' }, 'Lòng dạ dày có lớp nhầy che thành khỏi HCl. Một số thuốc giảm đau làm lớp này yếu đi, nên uống lúc đói dễ đau, loét. Luôn theo lời dặn của bác sĩ.')) : null);
  const cong = (v) => Object.entries(GHI_CONG).filter(([k]) => k.replace(/_\d$/, '') === v).map(([, [t, a, id]]) => h('a', { href: 'https://sketchfab.com/3d-models/' + id, target: '_blank', rel: 'noopener', text: `“${t}”, ${a}` }));
  const HAT_MAN = (i, B) => { const v = B.S.vat; if (v === 'than_lo') return ['nuoc', 'vun']; if (v === 'thuy_tuc') return ['vien', 'vun', 'ez', 'ba']; if (v === 'long_ruot') return ['hc', 'glu', 'aa', 'abeo']; if (v === 'da_day') return B.xong('pep') && B.ht('mat') ? ['mo', 'mon', 'mat', 'ez', 'abeo'] : ['vien', 'vun', 'pr', 'pep', 'hcl']; if (i === 6) return ['lac', 'glu', 'ez', 'khi']; if (i === 2 && B.ht('chang')) return { mieng: ['tb', 'mal', 'ez', 'vien'], da_day: ['pr', 'pep', 'hcl', 'vien'], ruot_non: ['mal', 'glu', 'pep', 'aa', 'mon', 'abeo', 'mat', 'ez'], ruot_gia: ['ba'] }[B.ht('chang')]; return ['vien', 'vun', 'glu', 'aa', 'abeo', 'ba']; };
  function bang(i, B) {
    const v = B.S.vat, g = cong(v), so = { 4: ['dien_tich'], 5: ['nl_carb', 'nl_lipid', 'nuoc'] }[i] || [];
    return [h('h3', { class: 'lk-sub', text: 'Hạt trên hình' }), chuGiai(HAT_MAN(i, B)), i === 5 && h('h3', { class: 'lk-sub', text: 'Nhu cầu mỗi ngày' }), i === 5 && h('table', { class: 'vm-bang' }, h('thead', {}, h('tr', {}, ['Người', 'Năng lượng', 'Protein'].map((t) => h('th', { text: t })))), h('tbody', {}, Object.entries(NGUOI).map(([k, n]) => h('tr', { class: nguoi(B) === k ? 'is-on' : '' }, h('td', { text: n.ten }), h('td', { text: chuSo(n.kcal) + ' kcal' }), h('td', { text: n.protein + ' g' }))))),
      so.length > 0 && h('h3', { class: 'lk-sub', text: 'Số trong sách' }), so.length > 0 && h('table', { class: 'vm-bang' }, h('tbody', {}, so.map((k) => h('tr', {}, h('td', {}, h('b', { text: SO[k].chu })), h('td', { text: SO[k].viec + `, tr. ${SO[k].trang}` }))))),
      i === 5 && h('p', { class: 'vm-nho', text: 'Nhu cầu theo bảng 8.1, tr. 51; mẹ mang thai tính từ nữ 20–29 tuổi cộng phần thêm. Lượng chất trong thực đơn là số bài đặt.' }), v === 'long_ruot' && h('p', { class: 'vm-nho', text: 'Chất nào vào mạch nào: theo kiến thức sinh học phổ thông, sách chỉ nêu có hai đường.' }), v === 'he_tieu_hoa' && h('p', { class: 'vm-nho', text: 'Thực quản vẽ ngắn hơn thật để thấy cả ống trong một hình.' }),
      h('p', { class: 'vm-nho', text: 'Hình minh hoạ, không cùng tỉ lệ. Số hạt chỉ để so nhiều hay ít.' }), h('p', { class: 'vm-nho' }, g.length ? null : 'Hình tự dựng. ', ...g.flatMap((a, j) => [j ? '; ' : 'Mẫu 3D: ', a]), g.length > 0 && ' (Sketchfab, CC BY 4.0), đã tách mảnh, tô màu và dựng thêm.')];
  }
  bai = taoBai(shell, {
    steps, san, canh, nhan, moi: (B) => tam.cap(tamCua(B)), theBai, moRong, bang, manh: K.MANH, css: CSS_TAM, docDai: true, tam: [tam.el],
    dong: (v, k, B) => { const p = nguoi(B) || 'nam', r = soBua(k, p); return { nguoi: NGUOI[p].ngan, bua: BUA[k].ten, kcal: chuSo(r.kcal), nl: r.nl, pr: r.pr }; },
    cols: { nguoi: ['Người', (r) => r.nguoi], bua: ['Thực đơn', (r) => r.bua], kcal: ['kcal', (r) => r.kcal], nl: ['Năng lượng', (r) => r.nl], pr: ['Protein', (r) => r.pr] },
  });
  return bai;
}
