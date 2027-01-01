// Bài BIO11-21 · Hô hấp ở động vật (Sinh 11). BẢN CHẠY THỬ sân khấu "Vật mẫu" 31/12/2026: vỏ bài kit/vat_mau/bai.js, lời ở giao_an.js, số ở mo_hinh.js, hạt ở hat.js.
import { h } from '../../shell/shell.js';
import { taoBai } from '../../kit/vat_mau/bai.js';
import { meta, steps, MIX, BANG } from './giao_an.js';
import { K, GHI_CONG } from './khai_san.js';
import { SO, CHIEU, GIAI_DOAN, layO2, pt } from './mo_hinh.js';
import { CHU_KI, NUA } from './chu_ki.js';
import { taoTam, chuGiai, doThi, CSS_TAM } from './tam_noi.js';
const D2 = /[?&]mode=2d(?![\w])/.test(location.search);
const kit = await import(D2 ? '../../kit/vat_mau/san_2d.js' : '../../kit/vat_mau/san_3d.js'), hinh = await (D2 ? kit.napHinh2D : kit.napHinh3D)(K);
export { meta, steps, MIX };

export function createLesson(shell) {
  const san = (D2 ? kit.taoSan2D : kit.taoSan3D)(shell.els.stage, hinh, K), tam = taoTam(); let bai = null, thoCu = '';
  /* tấm nổi luôn đứng dưới chip tên màn, kể cả khi chip xuống hai dòng ở khung hẹp. Khung bài gắn chip SAU khi bài khởi tạo nên phải chờ chip có mặt */
  const st = shell.els.stage, tenMan = () => st.querySelector('.mx-chip'), xepTam = () => { const c = tenMan(); st.classList.toggle('hh-thap', st.clientHeight < 500); if (c) st.style.setProperty('--hh-duoi-chip', c.offsetTop + c.offsetHeight + 8 + 'px'); };
  const roTam = new ResizeObserver(xepTam); roTam.observe(st); const choChip = new MutationObserver(() => { const c = tenMan(); if (c) { choChip.disconnect(); roTam.observe(c); new MutationObserver(xepTam).observe(c, { childList: true, characterData: true, subtree: true }); document.fonts?.ready.then(xepTam); xepTam(); setTimeout(xepTam, 60); /* tính ngay, không chờ ResizeObserver: tab nền gọi nó rất trễ */ } }); choChip.observe(st, { childList: true });
  const chayRoi = (B, id) => B.xong(id) || B.prog(id) != null, nghi = { tho: null, chieu: null, khoi: null };
  function canh(i, B) {
    const nguoi = { vat: 'he_ho_hap', chay: false, vung: null, bien: { ...nghi } };
    if (i === 0) return { ...nguoi, chay: chayRoi(B, 'tho') };
    if (i === 1) return B.xong('vao') ? { vat: 'phe_nang', chay: chayRoi(B, 'doi'), bien: { ...nghi } } : nguoi;
    if (i === 2) { if (!B.xong('kho') || (B.S.doi > 0 && B.S.vat === 'giun_dat')) return { vat: 'giun_dat', chay: chayRoi(B, 'da'), bien: { ...nghi } }; if (!B.xong('vaolo')) return { vat: 'chau_chau', chay: chayRoi(B, 'khi'), bien: { ...nghi } }; return { vat: 'ong_khi', chay: chayRoi(B, 'sau'), bien: { ...nghi } }; }
    if (i === 3) {
      if (B.xong('vaopm')) { const c = B.ht('chieu') || null; return { vat: 'phien_mang', chay: !!c, bien: { ...nghi, chieu: c } }; }
      const mo = B.xong('mo'), t = mo ? null : B.ht('nuoc') || null, nap = mo ? 1 : t === 'ra' ? 0.3 : 0; if (!mo && (B.S.prog || !B.xong('nuoc')) && B.S.vat === 'ca') B.S.nap = nap; /* nắp mang mở, đóng theo hơi thở; xem xong cả hai thì trả thanh kéo cho học sinh */
      return { vat: 'ca', chay: !!t && !B.xong('mo') && (!!B.S.prog || !B.xong('nuoc')), vung: 'dau', nap, bien: { ...nghi, tho: t } };
    }
    if (i === 4) { const chim = B.xong('dt') && !(B.S.doi > 0 && B.S.vat === 'he_ho_hap'), t = (chim ? B.ht('chim') : B.ht('tho')) || null; return { vat: chim ? 'chim' : 'he_ho_hap', chay: !!t, vung: chim ? 'than' : null, bien: { ...nghi, tho: t } }; }
    if (i === 5) { const c = B.ht('khoi') || null; return B.xong('co') && !(B.S.doi > 0 && B.S.vat === 'phe_nang') ? nguoi : { vat: 'phe_nang', chay: !!c, bien: { ...nghi, khoi: c } }; }
    return { ...nguoi, chay: true };
  }
  /* bấm Hít vào hoặc Thở ra: chạy đúng nửa nhịp đó rồi dừng ở cuối nửa nhịp. Người và chim dùng chung */
  function motNua(B) {
    const id = B.i === 4 && !san.dangBay() ? { he_ho_hap: 'tho', chim: 'chim' }[B.S.vat] : null, p = B.S.prog, k = id && (p?.id === id ? p.k : B.ht(id)); let can = '';
    if (k) can = p?.id === id ? `chay|${id}|${k}` : B.xong(id) ? `mai|${id}` : `dung|${id}|${k}`; if (can === thoCu) return; const cu = thoCu; thoCu = can; if (!can) return;
    const cuoi = (k === 'hit' ? NUA : CHU_KI) - 0.002; if (can[0] === 'c') san.xemPha(k === 'hit' ? 0 : NUA, cuoi); else if (can[0] === 'm') san.datNhip({ dung: false }); /* xem đủ hai lúc: để thở liên tục */ else if (cu !== `chay|${id}|${k}`) san.datNhip({ tn: cuoi, dung: true }); /* mở lại bài giữa chừng: đứng ở cuối lúc đã chọn */
  }
  function nhan(B) {
    const i = B.i, v = B.S.vat; if (B.S.gan) return []; const ngoai = (id, text, at, mau) => ({ id, text, at, mau });
    if (v === 'phe_nang') return i === 5 ? ['thanh_pn', { id: 'mm_di', phu: true }] : ['tieu_pq', 'thanh_pn', 'mm_den', 'mm_di', { id: 'pn_ben', phu: true }];
    if (v === 'giun_dat') return ['da_giun', 'mach_lung', 'mach_bung', 'tim_ben', 'mao_da', { id: 'ruot', phu: true }];
    if (v === 'chau_chau') return ['lo_tho', ...(B.xong('khi') || B.prog('khi') != null ? ['ong_than'] : []), { id: 'canh', phu: true }, { id: 'dau_cc', phu: true }];
    if (v === 'ong_khi') return B.xong('sau') && !B.xong('tim') ? [ngoai('lt', 'Lỗ thở', [0.10, 0.5], '#5cc8e8')] : [ngoai('lt', 'Lỗ thở', [0.10, 0.5], '#5cc8e8'), 'van', 'ong_lon', 'ong_nho', 'ong_tan', 'te_bao'];
    if (v === 'ca') return B.S.nap > 0.6 ? ['cung_mang', 'soi_mang', { id: 'than_ca', text: 'Miệng', at: [0.065, 0.565] }] : [{ id: 'nap_mang' }, { id: 'than_ca', text: 'Miệng', at: [0.065, 0.565] }];
    if (v === 'phien_mang') return [{ id: 'mp_vao', text: 'Máu vào' }, { id: 'mp_ra', text: 'Máu ra', ...(B.ht('chieu') === 'cung' ? { mau: '#b054ba' } : {}) }, 'phien', { id: 'truc_mang', phu: true }];
    if (v === 'chim') return ['kq_chim', 'phoi_chim', 'tui_truoc', ...(B.xong('chim') && !B.xong('tui') && !B.S.prog ? [] : ['tui_sau'])];
    if (i === 4 && B.xong('tho') && !B.xong('co') && !B.S.prog) return ['khi_quan', 'phoi_phai', 'pn_nho'];
    return ['khi_quan', 'phoi_phai', 'phe_quan', 'pn_nho', 'co_hoanh', { id: 'suon', phu: true }];
  }
  function tamCua(B) {
    const i = B.i, v = B.S.vat; if (san.dangBay()) return null;
    if (i === 1 && v === 'phe_nang') { const n = B.xong('tiep') ? 5 : B.xong('vi') ? 3 : 2; return { ten: 'Năm giai đoạn hô hấp', buoc: GIAI_DOAN.map((c, k) => [c, k < n]) }; }
    if (v === 'phien_mang') { const ds = B.ds('chieu'), c = B.ht('chieu'), ca = [...new Set([...ds, c].filter(Boolean))]; return ca.length ? { ten: 'O₂ của nước mà máu lấy được', cot: ['cung', 'nguoc'].filter((k) => ca.includes(k)).map((k) => [CHIEU[k], pt(layO2(k)), layO2(k), k === 'nguoc' ? '#2f9e62' : '#d98a1f']), chu: 'Số giả định, cùng một lượng nước.' } : null; }
    if (i === 4 && v === 'chim' && B.ht('chim') && (B.S.prog || !B.xong('chim'))) return B.ht('chim') === 'hit' ? { ten: 'Chim hít vào', chu: 'Khí mới đi vào phổi và túi khí sau.' } : { ten: 'Chim thở ra', chu: 'Khí mới từ túi khí sau đi vào phổi.' };
    if (i === 5 && v === 'phe_nang' && B.ht('khoi')) return B.ht('khoi') === 'sach' ? { ten: 'Không khí sạch', chu: 'Hồng cầu nào cũng chở O₂.' } : { ten: 'Có khói thuốc', chu: 'Nhiều hồng cầu chở CO nên không chở được O₂.' };
    return null;
  }
  function theBai(i, B) {
    if (i === 6) { const a = B.T(0).tl.doan; return [a != null && h('div', { class: 'vm-the' }, h('b', { text: 'Dự đoán đầu bài của em' }), `${steps[0].viec[0].chon[a][0]}. `, steps[0].viec[0].chon[a][1] ? 'Dự đoán này đúng.' : 'Thật ra cá voi thở bằng phổi, mà phổi chỉ lấy được O₂ của không khí.'), h('table', { class: 'vm-bang' }, h('tbody', {}, BANG.map(([a1, t]) => h('tr', {}, h('td', {}, h('b', { text: a1 })), h('td', { text: t })))))].filter(Boolean); }
    return null;
  }
  const mr = (ten, ...con) => h('details', { class: 'vm-mr' }, h('summary', {}, ten, h('em', { text: 'Ngoài sách' })), ...con);
  const moRong = (i, B) => (i === 3 && B.xong('chieu') ? [mr('Mở rộng: O₂ dọc phiến mang', h('p', { class: 'vm-the', text: 'Ngược chiều: đường nước luôn nằm trên đường máu.' }), doThi('nguoc'), h('p', { class: 'vm-the', text: 'Cùng chiều: hai đường gặp nhau, O₂ thôi khuếch tán.' }), doThi('cung')), mr('Mở rộng: ao cá nổi đầu lúc rạng sáng', h('p', { class: 'vm-the', text: 'Ban đêm, cây thuỷ sinh ngừng quang hợp mà vẫn hô hấp, nên O₂ trong ao thấp nhất vào lúc gần sáng. Cá nổi lên mặt nước để lấy O₂. Người nuôi chạy máy sục khí.' }))] : null);
  const cong = (v) => Object.entries(GHI_CONG).filter(([k]) => k.replace(/_\d$/, '') === v).map(([, [t, a, id]]) => h('a', { href: 'https://sketchfab.com/3d-models/' + id, target: '_blank', rel: 'noopener', text: `“${t}”, ${a}` }));
  const HAT_MAN = (i, B) => { const v = B.S.vat; if (v === 'phe_nang') return i === 5 && B.ht('khoi') === 'thuoc' ? ['o2', 'co', 'tar', 'hcx', 'hc', 'hcc'] : ['o2', 'co2', 'hcx', 'hc']; if (v === 'giun_dat') return ['o2', 'co2', 'hcx', 'hc']; if (v === 'ca') return ['nuoc', 'nuocn']; if (v === 'phien_mang') return ['nuoc', 'nuocn', 'o2', 'hcx', 'hcm', 'hc']; return ['o2', 'co2']; };
  function bang(i, B) {
    const v = B.S.vat, g = cong(v), so = { 3: ['cung'], 4: ['dien_tich', 'gap_da'] }[i] || [];
    return [h('h3', { class: 'lk-sub', text: 'Hạt trên hình' }), chuGiai(HAT_MAN(i, B)),
      so.length > 0 && h('h3', { class: 'lk-sub', text: 'Số trong sách' }), so.length > 0 && h('table', { class: 'vm-bang' }, h('tbody', {}, so.map((k) => h('tr', {}, h('td', {}, h('b', { text: SO[k].chu })), h('td', { text: SO[k].viec + `, tr. ${SO[k].trang}` }))))),
      v === 'phien_mang' && h('p', { class: 'vm-nho', text: 'Phần O₂ lấy được tính từ mô hình của STEMLabs với dòng nước vừa, là số giả định để so hai cách chảy.' }), v === 'chau_chau' && h('p', { class: 'vm-nho', text: 'Lỗ thở và ống khí vẽ to hơn thật cho dễ thấy.' }), v === 'chim' && h('p', { class: 'vm-nho', text: 'Chim có nhiều túi khí; hình gộp thành hai nhóm trước và sau.' }), i === 4 && v === 'he_ho_hap' && h('p', { class: 'vm-nho', text: 'Độ nở của phổi vẽ rõ hơn thật cho dễ thấy.' }),
      h('p', { class: 'vm-nho', text: 'Hình minh hoạ, không cùng tỉ lệ. Số hạt chỉ để so nhiều hay ít.' }), h('p', { class: 'vm-nho' }, g.length ? null : 'Hình tự dựng. ', ...g.flatMap((a, j) => [j ? '; ' : 'Mẫu 3D: ', a]), g.length > 0 && ' (Sketchfab, CC BY 4.0), đã tách mảnh, tô màu và dựng thêm.')];
  }
  bai = taoBai(shell, {
    steps, san, canh, nhan, moi: (B) => tam.cap(tamCua(B)), theBai, moRong, bang, manh: K.MANH, css: CSS_TAM, docDai: true, tam: [tam.el], moiKhung: (dt, B) => motNua(B),
    dong: (v, k) => ({ chieu: CHIEU[k], lay: pt(layO2(k)), cuoi: k === 'nguoc' ? 'giàu O₂' : 'vừa vừa' }),
    cols: { chieu: ['Nước và máu', (r) => r.chieu], lay: ['O₂ lấy được', (r) => r.lay], cuoi: ['Máu ra', (r) => r.cuoi] },
  });
  return bai;
}
