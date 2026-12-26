/* Phép thử bố cục và nút G1–G8 (DEFINE_LAB_KHAM_PHA_3D mục 6b). Chỉ đo trên trang đang hiện, không biết vật là gì. kiem.js gọi. */
const VAI = ['n1', 'n2', 'n3', 'c1', 'c2', 'c3', 'c4', 'd1', 'd2', 't1'];
const VUNG = ['.tren', '.trai', '.san', '.phai', '.duoi'];
const hien = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
const ten = (e) => (e.getAttribute('aria-label') || e.textContent).trim().replace(/\s+/g, ' ').slice(0, 40);

export function taoKiemNut({ may, vat, goc0, san, giaoDien, sai, ghi }) {
  const tat = (s) => [...goc0.querySelectorAll(s)].filter(hien);
  /* nhãn trên hình là chữ có đường dẫn, không tính vai (vẫn phải bấm được và có tên); ô chữ để gõ là ô nhập, không phải nút */
  const dieuKhien = () => tat('button, input:not([type="text"]), [role="slider"], .nhom, .dong').filter((e) => !e.closest('.nhan'));
  /* phần tử mang hình của vai: mức chọn nằm chung một rãnh, thanh kéo là cả khối */
  const hinhVai = (e) => (e.dataset.vai === 'c2' ? e.closest('.ranh') : e.dataset.vai === 'c4' ? e.closest('.keo') : e);
  const dang = (e) => e.dataset.dang ?? (e.matches('.tron, .icon') ? 'icon' : 'chữ');
  const dangBat = (e) => e.matches('.dang, .qua, .an, .re-phim, :hover, [aria-selected="true"], [aria-expanded="true"]');
  const bo = (e) => { const h = hinhVai(e), s = getComputedStyle(h); return { cao: h.offsetHeight, bo: Math.min(parseFloat(s.borderRadius) || 0, 99), nen: s.backgroundColor, vien: `${s.borderTopWidth} ${s.borderTopWidth === '0px' ? '' : s.borderTopColor}` }; };

  /* G1, G2, G3, G4, G7 ở trạng thái đang hiện */
  function motLuc(luc) {
    const ds = dieuKhien(), noi = (g, s) => sai(g, `${luc}: ${s}`);
    for (const e of ds) if (!VAI.includes(e.dataset.vai)) noi('G1', `"${ten(e)}" không khai vai`);
    for (const e of tat('button, [role="slider"], input')) if (!ten(e)) noi('G1', `điều khiển không có tên truy cập (${e.className})`);

    for (const v of VUNG) { const n = tat(`${v} [data-vai="n1"]`); if (n.length > 1) noi('G2', `vùng ${v} có ${n.length} nút chính: ${n.map(ten).join(', ')}`); }

    const theoDang = new Map();
    for (const e of ds) { const k = `${e.dataset.vai} ${dang(e)}`, b = bo(e), a = theoDang.get(k) ?? theoDang.set(k, { b, e }).get(k); if (a.b.cao !== b.cao || a.b.bo !== b.bo) noi('G3', `${k}: "${ten(e)}" cao ${b.cao} bo ${b.bo}, "${ten(a.e)}" cao ${a.b.cao} bo ${a.b.bo}`); }
    /* so hai vai trên cùng nền sáng hoặc tối, ở trạng thái thường */
    const mau = new Map();
    for (const e of ds) { if (dangBat(e) || e.disabled) continue; const k = `${e.dataset.vai} ${dang(e)} ${e.closest('.toi') ? 'tối' : 'sáng'}`; if (!mau.has(k)) mau.set(k, bo(e)); }
    const cap = [...mau];
    cap.forEach(([k, a], i) => cap.slice(i + 1).forEach(([q, b]) => { if (k.slice(0, 2) !== q.slice(0, 2) && k.split(' ').at(-1) === q.split(' ').at(-1) && JSON.stringify(a) === JSON.stringify(b)) noi('G3', `${k} và ${q} trùng cả cao, bo, nền, viền`); }));
    ghi.vai = { ...ghi.vai, ...Object.fromEntries(cap.map(([k, b]) => [k, `cao ${b.cao}, bo ${b.bo}`])) };

    const kyNgoai = tat('[data-ky]').filter((e) => e.matches('button') && !e.closest('.dai')); if (kyNgoai.length) noi('G4', `còn ${kyNgoai.length} nút chọn giai đoạn ngoài dải dưới`);
    if (goc0.querySelectorAll('.dai .moc').length !== (vat.hoat_dong?.giai_doan.length ?? 0)) noi('G4', 'số mốc trên dải khác số giai đoạn');
    for (const l of vat.lop) { const n = goc0.querySelectorAll(`[data-lop="${l.id}"]`); if (n.length > 1 || (n[0] && !n[0].closest('.cay'))) noi('G4', `nhóm ${l.ten} ẩn hiện ở nhiều chỗ`); }
    if (goc0.querySelectorAll('input[type="text"]').length !== 1) noi('G4', 'phải có đúng một ô tìm');
    const viec = new Map(); /* cùng tên trong các vai "làm việc" và "chọn chế độ" là cùng một việc */
    for (const e of ds) if (!['d1', 'd2'].includes(e.dataset.vai)) { const k = ten(e); if (viec.has(k)) noi('G4', `hai điều khiển cùng tên "${k}"`); viec.set(k, e); }

    const min = matchMedia('(max-width:1100px), (pointer:coarse)').matches ? 44 : 32;
    for (const e of [...ds, ...tat('input[type="text"], .nhan button')]) { const r = e.getBoundingClientRect(); if (r.width < min - 0.5 || r.height < min - 0.5) noi('G7', `"${ten(e)}" vùng bấm ${Math.round(r.width)} × ${Math.round(r.height)}, cần ${min}`); }
    for (const e of tat('.tren, .buoc-ds, .trai, .cay, .phai, .duoi, .loi, .chay, .dau, .day, .luot, .xem, .noi-ds')) {
      if (e.scrollWidth > e.clientWidth + 1) noi('G7', `${e.className.split(' ')[0]} rộng quá khung ${e.scrollWidth - e.clientWidth} px`);
      const r = e.getBoundingClientRect(), v = (e.closest('.san') ?? goc0).getBoundingClientRect(); if (r.left < v.left - 1 || r.right > v.right + 1) noi('G7', `${e.className.split(' ')[0]} ra ngoài khung`);
    }
    /* các nút trên cùng một hàng của sân khấu không đè nhau */
    const nut = tat('.san .n1, .san .n2, .san .cong-tac, .san .keo').filter((e) => !(san.hasAttribute('data-hep') && e.closest('.xem')));
    nut.forEach((a, i) => nut.slice(i + 1).forEach((b) => { const p = a.getBoundingClientRect(), r = b.getBoundingClientRect(); if (Math.min(p.right, r.right) - Math.max(p.left, r.left) > 1 && Math.min(p.bottom, r.bottom) - Math.max(p.top, r.top) > 1) noi('G7', `"${ten(a)}" đè "${ten(b)}"`); }));
  }

  /* G5: số dòng cây thấy trọn khi chưa cuộn */
  function demDong() {
    giaoDien.boLoc(); giaoDien.moHet(true); const cay = goc0.querySelector('.cay'); cay.scrollTop = 0; const c = cay.getBoundingClientRect();
    return tat('.cay .nhom, .cay .dong').filter((e) => { const r = e.getBoundingClientRect(); return r.top >= c.top - 1 && r.bottom <= c.bottom + 1; }).length;
  }

  function chay() {
    const hep = matchMedia('(max-width:1100px)').matches, daXem = [];
    const cacNgan = (luc) => {
      motLuc(luc); daXem.push(luc);
      if (hep) for (const n of ['trai', 'phai']) { giaoDien.moNgan(n); may.buoc(0); motLuc(`${luc}, mở ngăn ${n === 'trai' ? 'Bộ phận' : 'Thông tin'}`); giaoDien.moNgan(null); }
      if (san.hasAttribute('data-hep')) { giaoDien.moXem(true); motLuc(`${luc}, mở bảng Xem`); giaoDien.moXem(false); }
    };
    for (const l of Object.keys(may.trangThai.lop)) may.datLop(l, true);
    for (const c of ['tong_quan', 'soi_xuyen', 'boc_tach', 'chi_tiet']) { may.datChang(c); giaoDien.moNgan(null); may.toiDich(); cacNgan(c); }
    may.datChang('tong_quan'); if (may.tieuDiem.canh.length) { may.vaoKy(0); may.toiDich(); cacNgan('vào gần một giai đoạn'); may.huyTuDong(); cacNgan('người xem giành máy quay'); may.xemTung(); may.tiep(); may.toiDich(); cacNgan('xem từng giai đoạn'); may.veToanCanh(); may.toiDich(); }

    const W = innerWidth, H = innerHeight, canDong = W >= 1381 && H >= 900 ? 16 : W > 700 && W <= 1100 && H >= 800 ? 12 : 0;
    if (hep) giaoDien.moNgan('trai');
    ghi.dongThay = demDong(); if (ghi.dongThay < canDong) sai('G5', `cây chỉ thấy ${ghi.dongThay} dòng, cần ${canDong}`);
    giaoDien.moNgan(null);

    if (W >= 1381 && H >= 900) {
      const phai = goc0.querySelector('.phai'); let thua = 1e9;
      for (const m of vat.manh) {
        may.chon(m.id); const cuoi = phai.querySelector(':scope > .nguon').getBoundingClientRect(), k = phai.getBoundingClientRect(); thua = Math.min(thua, Math.round(k.bottom - cuoi.bottom));
        if (phai.scrollHeight > phai.clientHeight + 1) sai('G6', `${m.ten}: bảng phải phải cuộn ${phai.scrollHeight - phai.clientHeight} px`);
        for (const s of ['.the h2', '.the .noi', '.so-do', '.dt svg', ':scope > .nguon']) { const e = phai.querySelector(s); if (!e || !hien(e)) sai('G6', `${m.ten}: không thấy ${s}`); else if (e.getBoundingClientRect().bottom > k.bottom + 1) sai('G6', `${m.ten}: ${s} khuất dưới mép bảng`); }
      }
      ghi.bangPhaiConThua = thua; may.datChang('tong_quan');
      if (phai.scrollHeight > phai.clientHeight + 1) sai('G6', `Tổng quan: bảng phải phải cuộn ${phai.scrollHeight - phai.clientHeight} px`);
    } else if (hep && H >= 768) {
      /* khung hẹp: ở Chi tiết, mở ngăn Thông tin là thấy trọn đồ thị, không phải cuộn */
      const phai = goc0.querySelector('.phai'); let thua = 1e9;
      for (const m of vat.manh) {
        may.chon(m.id); giaoDien.moNgan('phai'); const e = phai.querySelector('.dt svg'); if (!e) break; phai.scrollTop = 0;
        const con = Math.round(phai.getBoundingClientRect().bottom - e.getBoundingClientRect().bottom); thua = Math.min(thua, con); if (con < 0) sai('G6', `${m.ten}: đồ thị khuất ${-con} px dưới mép ngăn Thông tin`);
      }
      ghi.bangPhaiConThua = thua; may.datChang('tong_quan'); giaoDien.moNgan(null);
    }
  }

  /* G8: mở chính trang này trong một khung con rồi đổi bề ngang 1440 → 850 → 1440 thật */
  async function doiCo() {
    const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;left:0;top:0;border:0;opacity:0;pointer-events:none;z-index:-1;width:1440px;height:900px'; f.tabIndex = -1; f.setAttribute('aria-hidden', 'true');
    f.src = `${location.pathname}?vat=${vat.id}`; document.body.append(f);
    const doi = (ms) => new Promise((ok) => { setTimeout(ok, ms); });
    try {
      for (let i = 0; i < 200 && !(f.contentWindow?.__khamPha && !f.contentDocument.querySelector('.nap')); i++) await doi(100);
      const w = f.contentWindow, m = w.__khamPha, d = f.contentDocument; if (!m) { sai('G8', 'không mở được trang trong khung con'); return; }
      const nhomAn = vat.lop.at(-1).id, manh = vat.manh.find((x) => x.nhom !== nhomAn).id, cuoi = (vat.hoat_dong?.giai_doan.length ?? 0) - 1;
      const doc = () => JSON.stringify({ chon: m.trangThai.chon, dong: d.querySelector('.cay [aria-selected="true"]')?.dataset.manh, the: d.querySelector('.the h2').textContent, chang: d.querySelector('.buoc.dang').textContent, xem: m.trangThai.xem, ky: d.querySelector('.loi strong').textContent, an: m.trangThai.lop[nhomAn], mat: d.querySelector(`[data-lop="${nhomAn}"]`).getAttribute('aria-label') });
      const thu = async (luc, lam) => {
        lam(); await doi(250); const a = doc(), o = [];
        for (const r of [850, 1440]) { f.style.width = `${r}px`; await doi(300); if (w.innerWidth !== r) sai('G8', `khung con không đổi được cỡ (${w.innerWidth})`); o.push(doc()); }
        o.forEach((b, i) => { if (b !== a) sai('G8', `${luc}, ${i ? 'về lại 1440' : 'xuống 850'}: ${a} thành ${b}`); });
      };
      m.phat(false);
      await thu('đang chọn một mảnh, ẩn một nhóm', () => { m.chon(manh); m.datLop(nhomAn, false); });
      if (cuoi >= 0 && m.tieuDiem.canh.length) await thu('đang xem gần một giai đoạn', () => { m.vaoKy(cuoi); m.phat(false); });
    } finally { f.remove(); }
  }
  return { chay, doiCo };
}
