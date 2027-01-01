// Bài BIO11-05 · Cảm ứng ở động vật (Sinh 11). BẢN CHẠY THỬ sân khấu "Vật mẫu" 31/12/2026: vỏ bài kit/vat_mau/bai.js, lời ở giao_an.js, số ở mo_hinh.js, hạt ở hat.js.
import { h } from '../../shell/shell.js';
import { taoBai } from '../../kit/vat_mau/bai.js';
import { meta, steps, MIX, BANG } from './giao_an.js';
import { K, GHI_CONG } from './khai_san.js';
import { D } from './hat.js';
import { SO, KHAU, DIEN, HOC, dienThe } from './mo_hinh.js';
import { CHU_KI, CO_TU } from './chu_ki.js';
import { taoTam, chuGiai, CSS_TAM } from './tam_noi.js';
const D2 = /[?&]mode=2d(?![\w])/.test(location.search);
const kit = await import(D2 ? '../../kit/vat_mau/san_2d.js' : '../../kit/vat_mau/san_3d.js'), hinh = await (D2 ? kit.napHinh2D : kit.napHinh3D)(K);
export { meta, steps, MIX };

export function createLesson(shell) {
  const san = (D2 ? kit.taoSan2D : kit.taoSan3D)(shell.els.stage, hinh, K), tam = taoTam(); let bai = null;
  /* tấm nổi luôn đứng dưới chip tên màn, kể cả khi chip xuống hai dòng ở khung hẹp. Khung bài gắn chip SAU khi bài khởi tạo nên phải chờ chip có mặt */
  const st = shell.els.stage, tenMan = () => st.querySelector('.mx-chip'), xepTam = () => { const c = tenMan(); st.classList.toggle('cu-thap', st.clientHeight < 500); if (c) st.style.setProperty('--cu-duoi-chip', c.offsetTop + c.offsetHeight + 8 + 'px'); };
  const roTam = new ResizeObserver(xepTam); roTam.observe(st); const choChip = new MutationObserver(() => { const c = tenMan(); if (c) { choChip.disconnect(); roTam.observe(c); new MutationObserver(xepTam).observe(c, { childList: true, characterData: true, subtree: true }); document.fonts?.ready.then(xepTam); xepTam(); setTimeout(xepTam, 60); /* tính ngay, không chờ ResizeObserver: tab nền gọi nó rất trễ */ } }); choChip.observe(st, { childList: true });
  const chayRoi = (B, id) => B.xong(id) || B.prog(id) != null, nghi = { con: null, dien: null, thuoc: null, hong: null, hoc: null }, muc = (B, id) => B.ht(id) || null;
  function canh(i, B) {
    const C = (vat, chay, bien, vung = null) => ({ vat, chay: !!chay, vung, bien: { ...nghi, ...bien } });
    if (i === 0) return C('cung', chayRoi(B, 'xem'));
    if (i === 1) { const c = muc(B, 'con'), gan = c && !B.xong('con') || (B.prog('con') != null); return C('ba_dang', c, { con: c }, gan ? c : null); }
    if (i === 2) { const d = muc(B, 'dien'), xem = d && !B.prog('dua') && !B.xong('dua') && !B.xong('dien') || B.prog('dien') != null; return C('neuron', xem || chayRoi(B, 'dua'), { dien: xem ? d : null }, xem ? 'eo' : null); }
    if (i === 3) { const t = muc(B, 'ca'); return C('synapse', t, { thuoc: t }); }
    if (i === 4) { const k = muc(B, 'hong'); return C('cung', k, { hong: k }); }
    if (i === 5) return !B.xong('tim') || (B.S.doi > 0 && B.S.vat === 'mat') ? C('mat', chayRoi(B, 'anh')) : C('tai', chayRoi(B, 'am'));
    if (i === 6) { const g = muc(B, 'hoc'); return C('nao', g, { hoc: g }); }
    return C('cung', true);
  }
  /* mỗi lần bấm cho chạy thì nhịp bắt đầu từ lúc chạm. Khâu bị hỏng: tay không co, nên quay lại từ đầu ngay trước lúc cơ co */
  let viecCu = null, tocCu = null;
  function moiKhung(dt, B) {
    if (san.dangBay()) return; const p = B.S.prog; if (p !== viecCu) { if (p) san.datNhip({ tn: 0 }); viecCu = p; }
    const v = B.S.vat, toc = v === 'neuron' ? 0.18 : v === 'synapse' ? 0.135 : 0.2; if (toc !== tocCu) { san.datNhip({ toc }); tocCu = toc; }
    if (v !== 'cung') return; const h = B.i === 4 && muc(B, 'hong'); if (h && !KHAU[h].rut && san.nhip().tn % CHU_KI > CHU_KI * (CO_TU - 0.004)) san.datNhip({ tn: 0 });
  }
  function nhan(B) {
    const i = B.i, v = B.S.vat; if (B.S.gan) return []; const hoi = (id, truoc) => (!truoc || B.xong(truoc)) && !B.xong(id) && !B.S.prog; /* đang hỏi thì không ghi sẵn đáp án */
    if (v === 'ba_dang') { const c = canh(i, B).vung, L = { tt: ['tt_luoi'], cc: ['cc_chuoi', 'cc_chan'], ng: ['ng_nao', 'ng_day'] }; return c ? L[c] : hoi('tim', 'con') ? [] : ['tt_luoi', 'cc_chuoi', 'ng_nao', { id: 'ng_day', text: 'Tuỷ sống và dây' }, { id: 'tt_than', phu: true }, { id: 'cc_than', text: 'Châu chấu', phu: true }]; }
    if (v === 'neuron') { if (canh(i, B).vung) return [{ id: 'nr_eo', at: D.neuron.nhay[4].slice(0, 2) }]; return hoi('tim', 'dua') ? ['nr_chuy', 'nr_tran'] : ['nr_than', 'nr_nhanh', 'nr_bao', 'nr_eo', 'nr_tran', { id: 'nr_chuy', phu: true }, { id: 'nr_truc', phu: true }]; }
    if (v === 'synapse') return hoi('tim', 'ca') ? ['sn_kenh', 'sn_ti'] : ['sn_tui', hoi('chieu', 'ca') ? { id: 'sn_kenh', phu: true } : 'sn_kenh', 'sn_thu', hoi('chieu', 'ca') ? { id: 'sn_enzim', phu: true } : 'sn_enzim', { id: 'sn_sau', text: 'Tế bào sau' }, { id: 'sn_chuy', phu: true }, { id: 'sn_ti', phu: true }];
    if (v === 'mat') return hoi('tim', 'anh') ? ['mt_giac', 'mt_day'] : ['mt_giac', 'mt_the', 'mt_vong', 'mt_day', { id: 'mt_mong', phu: true }, { id: 'mt_cung', phu: true }, { id: 'mt_mach', phu: true }];
    if (v === 'tai') return hoi('tim2', 'am') ? ['ta_vanh', 'ta_day'] : ['ta_nhi', 'ta_xt', 'ta_oc', 'ta_day', 'ta_bk', { id: 'ta_vanh', phu: true }];
    if (v === 'nao') return hoi('tim', 'hoc') ? ['no_vi', 'no_tuyen'] : ['no_nghe', 'no_vi', 'no_tuyen', ...(HOC[muc(B, 'hoc')]?.noi ? ['no_lk'] : []), { id: 'no_nhin', phu: true }, { id: 'no_than', phu: true }];
    if (i === 4 && hoi('tim', 'hong')) return ['hach', 'day_len'];
    return ['gai', 'tay_co', 'day_cg', { id: 'tuy_xam', text: 'Tuỷ sống', at: [0.800, 0.590] }, 'day_vd', 'day_len', ...(i === 4 ? ['nr_tg', { id: 'hach', phu: true }] : [])];
  }
  const cot2 = (ten, a, b, chu) => ({ ten, cot: [a, b], chu });
  function tamCua(B) {
    const i = B.i, v = B.S.vat; if (san.dangBay()) return null;
    if (v === 'neuron') { const c = canh(i, B); if (c.vung) return { ten: DIEN[c.bien.dien].ten, dien: c.bien.dien }; if (chayRoi(B, 'dua')) return cot2('Tốc độ truyền xung', ['Có bao myelin', SO.co_bao.chu, 1, '#e0702c'], ['Không có bao', SO.khong_bao.chu, SO.khong_bao.gt / SO.co_bao.gt, '#c99a1c'], 'Trên hình, hai xung đã chạy chậm lại rất nhiều.'); return null; }
    if (v === 'synapse' && B.ht('ca')) { const b = B.ht('ca') === 'bot'; return { ten: b ? 'Có độc tố botulinum' : 'Bình thường', buoc: [['Xung tới chuỳ synapse', 1], ['Ca²⁺ đi vào', 1], ['Túi thả acetylcholine', !b], ['Na⁺ vào, có xung mới', !b]].map(([c, on]) => [on ? c : c + ': không', on]) }; }
    if (v === 'cung' && i === 4 && B.ht('hong')) { const k = KHAU[B.ht('hong')]; return { ten: k.ten, buoc: [[k.rut ? 'Tay rụt lại' : 'Tay không rụt', k.rut], [k.dau ? 'Có thấy đau' : 'Không thấy đau', k.dau]] }; }
    if (v === 'nao' && B.ht('hoc')) { const g = HOC[B.ht('hoc')]; return { ten: g.ten, buoc: [['Tiếng chuông', g.chuong], [g.an ? 'Có thức ăn' : 'Không có thức ăn', g.an], [g.bot ? 'Nước bọt chảy' : 'Không có nước bọt', g.bot]] }; }
    return null;
  }
  function theBai(i, B) {
    if (i === 7) { const a = B.T(0).tl.doan, C = steps[0].viec[0].chon; return [a != null && h('div', { class: 'vm-the' }, h('b', { text: 'Dự đoán đầu bài của em' }), `${C[a][0]}. `, C[a][1] ? 'Dự đoán này đúng.' : 'Thật ra tuỷ sống ra lệnh, não nhận tin sau.'), h('table', { class: 'vm-bang' }, h('tbody', {}, BANG.map(([a1, t]) => h('tr', {}, h('td', {}, h('b', { text: a1 })), h('td', { text: t })))))].filter(Boolean); }
    return null;
  }
  const mr = (ten, ...con) => h('details', { class: 'vm-mr' }, h('summary', {}, ten, h('em', { text: 'Ngoài sách' })), ...con), p = (s) => h('p', { class: 'vm-the', text: s });
  const moRong = (i, B) => (i === 4 && B.xong('hong') ? [mr('Mở rộng: một phản xạ mất bao lâu?', p(`Gõ vào gân dưới đầu gối thì cẳng chân bật lên. Dây cảm giác dài ${SO.duong.chu}, xung chạy ${SO.v_cam.chu}. Dây vận động dài ${SO.duong.chu}, xung chạy ${SO.v_van.chu}. Qua synapse mất ${SO.qua_khe.chu}.`), p(`Cộng lại khoảng ${SO.tong.chu}, nhanh hơn một cái chớp mắt nhiều lần.`), h('p', { class: 'vm-nho', text: 'Số giả định của STEMLabs.' }))]
    : i === 6 && B.xong('hoc') ? [mr('Mở rộng: độc tố cá nóc', p('Độc tố cá nóc chặn Na⁺ đi vào sợi thần kinh. Không có Na⁺ vào thì không có xung, cơ không nhận được lệnh, cả cơ thở cũng ngừng.'), p('Nấu chín không phá được độc tố này. Không ăn cá nóc.'), h('p', { class: 'vm-nho', text: 'Theo nhiệm vụ ứng dụng của STEMLabs. Tác dụng chặn Na⁺ có trong phần Luyện tập của sách.' }))] : null);
  const cong = (v) => Object.entries(GHI_CONG).filter(([k]) => k.replace(/_\d$/, '') === v).map(([, [t, a, id]]) => h('a', { href: 'https://sketchfab.com/3d-models/' + id, target: '_blank', rel: 'noopener', text: `“${t}”, ${a}` }));
  const HAT_MAN = (B) => ({ ba_dang: ['xung'], neuron: canh(B.i, B).vung ? ['na', 'kali'] : ['xung'], synapse: B.ht('ca') === 'bot' ? ['xung', 'ca', 'hong'] : ['xung', 'ca', 'ach', 'na', 'cho'], cung: B.i === 4 && B.ht('hong') && B.ht('hong') !== 'khong' ? ['xung', 'hong'] : ['xung'], mat: ['sang', 'xung'], tai: ['am', 'xung'], nao: ['xung', 'nb'] })[B.S.vat];
  const LUU_Y = { ba_dang: 'Hệ thần kinh vẽ nổi lên mặt ngoài cho dễ thấy.', neuron: 'Sợi trục vẽ ngắn hơn thật rất nhiều.', synapse: 'Ít túi và thụ thể hơn thật.', cung: 'Lát cắt tuỷ sống và các dây vẽ to hơn thật.', mat: 'Bông hoa vẽ gần và nhỏ hơn thật.', tai: 'Xương tai, ốc tai, ống bán khuyên vẽ to hơn thật.', nao: 'Vị trí vùng vị giác chỉ gần đúng. Tuyến nước bọt thật nằm ở vùng miệng.' };
  function bang(i, B) {
    const v = B.S.vat, g = cong(v), so = i === 2 ? ['nghi', 'dinh', 'dai', 'co_bao', 'khong_bao'] : i === 6 ? ['lap'] : [];
    return [h('h3', { class: 'lk-sub', text: 'Hạt trên hình' }), chuGiai(HAT_MAN(B)),
      so.length > 0 && h('h3', { class: 'lk-sub', text: 'Số theo sách' }), so.length > 0 && h('table', { class: 'vm-bang' }, h('tbody', {}, so.map((k) => h('tr', {}, h('td', {}, h('b', { text: SO[k].chu })), h('td', { text: SO[k].viec }))))),
      h('p', { class: 'vm-nho', text: LUU_Y[v] }), h('p', { class: 'vm-nho', text: 'Hình minh hoạ, không cùng tỉ lệ. Xung chạy chậm lại nhiều lần để kịp nhìn.' }), h('p', { class: 'vm-nho' }, g.length ? null : 'Hình tự dựng. ', ...g.flatMap((a, j) => [j ? '; ' : 'Mẫu 3D: ', a]), g.length > 0 && ' (Sketchfab, CC BY 4.0), đã tách mảnh, ghép, tô màu và dựng thêm.')];
  }
  bai = taoBai(shell, {
    steps, san, canh, nhan, moi: (B) => tam.cap(tamCua(B)), theBai, moRong, bang, manh: K.MANH, css: CSS_TAM, docDai: true, tam: [tam.el], moiKhung,
    dong: (v, k) => ({ khau: KHAU[k].ten, rut: KHAU[k].rut ? 'có' : 'không', dau: KHAU[k].dau ? 'có' : 'không' }),
    cols: { khau: ['Khâu hỏng', (r) => r.khau], rut: ['Tay rụt', (r) => r.rut], dau: ['Thấy đau', (r) => r.dau] },
  });
  return bai;
}
