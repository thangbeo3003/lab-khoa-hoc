/* Tự kiểm một vật: 8 phép thử ở DEFINE_LAB_KHAM_PHA_3D mục 13, thêm 9 (danh sách bộ phận, mục 5b), 10–11 (tiêu điểm, mục 5a), 12 (hiệu ứng không lộ qua vỏ đặc).
   `await window.__kiemKhamPha()` đợi trang sẵn sàng rồi trả danh sách lỗi; rỗng là đạt. Kiểm xong trả nguyên trạng thái đang xem. */
export function taoKiem({ may, vat, goc0, san }) {
  return function kiem({ chiTiet = false } = {}) {
    const loi = [], ghi = {};
    const sai = (phep, noi) => loi.push(`${phep}. ${noi}`);
    const tt = may.trangThai, giu = may.chup(), nganGiu = goc0.dataset.ngan;
    const id = vat.manh.map((m) => m.id);

    /* 1. mảnh khớp node hai chiều */
    const nut = may.thongTin.nut;
    id.filter((i) => !nut.includes(i)).forEach((i) => sai(1, `mảnh ${i} không có trong GLB`));
    nut.filter((n) => !id.includes(n)).forEach((n) => sai(1, `node ${n} không có trong vat.json`));

    /* 2. đủ trường */
    for (const m of vat.manh) {
      for (const k of ['ten', 'viec', 'nhom', 'nguon']) if (!m[k]) sai(2, `${m.id} thiếu ${k}`);
      if (m.cha && !(m.huong_tach?.length === 3 && m.khoang_tach > 0 && m.bac)) sai(2, `${m.id} có cha nhưng thiếu hướng tách`);
    }

    /* 3. cùng u hai lần: cùng hình, cùng số đo */
    const chup = (u, t) => { const s = may.datManh(u, t); return JSON.stringify([s.so, [...may.manh].map(([i, M]) => [i, M.khop.position.toArray(), M.khop.quaternion.toArray(), M.than.scale.y])]); };
    for (const [u, t] of [[137, 0], [345, 0], [400, 0.6], [700, 1]]) { const a = chup(u, t); chup((u * 7 + 91) % 720, 1 - t); if (chup(u, t) !== a) sai(3, `u = ${u} hai lần cho hai hình khác nhau`); }

    /* 4. tách 100 %: không chồng hộp bao ở nhiều góc quay; 0 %: về đúng chỗ */
    const chu = vat.hoat_dong?.chu_ky ?? 0, chong = new Map();
    for (let i = 0; i < (chu ? 12 : 1); i++) {
      may.datManh(i * chu / 12, 1);
      const hop = new Map([...may.manh.keys()].map((k) => [k, may.hopManh(k)]));
      for (const c of may.capChong(hop, 0.05)) { const k = `${c.a} × ${c.b}`; chong.set(k, Math.max(chong.get(k) ?? 0, c.sau)); }
    }
    chong.forEach((s, k) => sai(4, `tách 100 %: ${k} chồng ${s} mm`));
    may.datManh(0, 0);
    for (const [i, M] of may.manh) if (M.lech.length() > 1e-9 || M.khop.position.distanceTo(M.nghi) * vat.don_vi_mm > 0.1) /* ở 0° xu-páp hé 0,03 mm vì mở sớm 5° */ sai(4, `tách 0 %: ${i} không về chỗ cũ`);

    /* 5. vẫn chạy khi soi xuyên và khi tách: phần chuyển động ở u phải như lúc lắp kín */
    const dong = Object.keys(may.hd.trangThai(90).manh);
    const riengU = (u, t) => { may.datManh(u, t); return dong.map((i) => { const M = may.manh.get(i); return [...M.khop.position.clone().sub(M.lech).toArray(), ...M.khop.quaternion.toArray(), M.than.scale.y]; }).flat(); };
    for (const t of [0.5, 1]) for (const u of [90, 250, 385, 630]) { const a = riengU(u, 0), b = riengU(u, t); if (a.some((v, k) => Math.abs(v - b[k]) > 1e-6)) sai(5, `tách ${t * 100} % làm sai chuyển động ở ${u}°`); }
    const dungYen = riengU(90, 0), khac = riengU(250, 0); if (!dungYen.some((v, k) => Math.abs(v - khac[k]) > 1e-3)) sai(5, 'mảnh không chuyển động theo u');

    /* 6. số đo có nguồn; kỳ trên dải khớp hình */
    for (const s of vat.so_do) if (!s.nguon) sai(6, `số đo ${s.id} thiếu nguồn`);
    if (vat.do_thi && !vat.do_thi.nguon) sai(6, 'đồ thị thiếu nguồn');
    (vat.hoat_dong?.giai_doan ?? []).forEach((k, i) => { const s = may.hd.trangThai((k.tu + k.den) / 2); if (s.ky !== i) sai(6, `giữa kỳ ${k.ten} máy báo kỳ ${s.ky + 1}`); });
    may.datManh(tt.u, tt.tach);
    const kim = goc0.querySelector('.kim'), oKy = goc0.querySelectorAll('.dai-ky div');
    if (kim && oKy.length) {
      const x = kim.getBoundingClientRect().left + 1, o = oKy[may.song.ky].getBoundingClientRect();
      if (x < o.left - 3 || x > o.right + 3) sai(6, 'vạch trên dải không nằm trong kỳ đang ghi');
      const ten = goc0.querySelector('.ky-so span')?.textContent; if (ten !== vat.hoat_dong.giai_doan[may.kyHien].ten) sai(6, `bảng trái ghi ${ten}, máy ở kỳ ${may.kyHien + 1}`);
    }

    /* 7. vật không bị bảng che, nằm gọn trong sân khấu; chữ không đè vật, không cắt chữ */
    const s = san.getBoundingClientRect();
    for (const ten of ['.kp-tren', '.kp-trai', '.kp-phai', '.kp-duoi', '.kp > .chang', '.kp > .ky']) {
      const e = document.querySelector(ten); if (!e) continue; const b = e.getBoundingClientRect(); if (!b.width || !b.height) continue;
      if (Math.min(b.right, s.right) - Math.max(b.left, s.left) > 1 && Math.min(b.bottom, s.bottom) - Math.max(b.top, s.top) > 1) sai(7, `${ten} che sân khấu`);
    }
    const diem = may.diemManHinh(24), W = s.width, H = s.height;
    if (tt.chang !== 'chi_tiet' && !may.canhHien() && !tt.xem) {
      const ngoai = diem.filter((p) => p.x < 0 || p.y < 0 || p.x > W || p.y > H).length / diem.length; ghi.ngoaiKhung = +ngoai.toFixed(3); if (ngoai > 0.002) sai(7, `${Math.round(ngoai * 100)} % vật ra ngoài khung`);
      const xs = diem.map((p) => p.x), ys = diem.map((p) => p.y); ghi.vatChiem = [+((Math.max(...xs) - Math.min(...xs)) / W).toFixed(2), +((Math.max(...ys) - Math.min(...ys)) / H).toFixed(2)];
    }
    if (tt.chang === 'tong_quan') for (const b of san.querySelectorAll('.nhan button')) {
      if (b.style.display === 'none' || getComputedStyle(b.parentElement).visibility === 'hidden') continue;
      const q = b.getBoundingClientRect(), n = diem.filter((p) => p.x + s.left > q.left && p.x + s.left < q.right && p.y + s.top > q.top && p.y + s.top < q.bottom).length;
      if (n) sai(7, `nhãn "${b.firstChild.textContent}" đè lên vật`);
      if (q.left < s.left || q.right > s.right || q.top < s.top || q.bottom > s.bottom) sai(7, `nhãn "${b.firstChild.textContent}" ra ngoài khung`);
    }
    for (const e of goc0.querySelectorAll('button, h1, h2, dt, dd, p, .dai-ky div, .cay [data-manh], .luot li')) if (e.offsetParent && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline') sai(7, `chữ bị cắt: ${e.textContent.trim().slice(0, 30)}`);
    if (document.documentElement.scrollWidth > innerWidth + 1) sai(7, 'trang cuộn ngang');

    /* 8. cỡ tệp: đích 3 MB; tam giác đích 60.000, trần 80.000 */
    ghi.mb = +(may.thongTin.byte / 1e6).toFixed(3); ghi.tamGiac = may.thongTin.tamGiac; ghi.soManh = may.manh.size;
    if (!(ghi.mb > 0 && ghi.mb <= 3)) sai(8, `GLB ${ghi.mb} MB, trần 3 MB`);
    if (ghi.tamGiac > 80000) sai(8, `${ghi.tamGiac} tam giác, trần 80.000`);

    /* 9. danh sách bộ phận: đủ dòng, mỗi dòng bấm ra đúng thẻ và tự tô đậm */
    const dong9 = [...goc0.querySelectorAll('.cay [data-manh]')], theoTen = new Map(vat.manh.map((m) => [m.id, m.ten])); ghi.dongMenu = dong9.length;
    if (dong9.length !== vat.manh.length || new Set(dong9.map((d) => d.dataset.manh)).size !== vat.manh.length) sai(9, `danh sách có ${dong9.length} dòng, vật có ${vat.manh.length} mảnh`);
    for (const d of dong9) {
      d.click(); const ten = theoTen.get(d.dataset.manh), the = goc0.querySelector('.the h2')?.textContent;
      if (tt.chang !== 'chi_tiet' || tt.chon !== d.dataset.manh || the !== ten) sai(9, `bấm dòng "${ten}" ra thẻ "${the}"`);
      if (goc0.querySelectorAll('.cay [aria-selected="true"]').length !== 1 || d.getAttribute('aria-selected') !== 'true') sai(9, `dòng "${ten}" không tô đậm khi đang xem`);
    }

    /* 10. tiêu điểm: mảnh làm việc nằm trọn sân khấu, cao ít nhất 35 %, không bị nút hay bảng che; cùng u cùng chế độ thì cùng góc */
    const td = may.tieuDiem, goc = () => [...may.may.position.toArray(), ...may.dieuKhien.target.toArray()], lech = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
    if (td.canh.length) {
      delete goc0.dataset.ngan; may.doiCo(); /* phép 9 vừa mở Chi tiết nên ở khung hẹp ngăn số đo đang bật; đóng lại và đo lại sân khấu */
      for (const id of Object.keys(tt.lop)) may.datLop(id, true);
      may.datChang('tong_quan'); ghi.tieuDiem = {};
      for (const c of td.canh) {
        const ten = `${vat.hoat_dong.giai_doan[c.ky].ten}${td.cua(c.ky).length > 1 ? ` ${c.thu + 1}` : ''}`;
        may.vaoKy(c.ky); may.datU(c.khoanh_khac); may.toiDich();
        const S = san.getBoundingClientRect(), b = may.khungManh(c.manh), cao = (b.y1 - b.y0) / S.height; ghi.tieuDiem[ten] = Math.round(cao * 100);
        if (b.x0 < 0 || b.y0 < 0 || b.x1 > S.width || b.y1 > S.height) sai(10, `${ten}: mảnh của tiêu điểm ra ngoài sân khấu`);
        if (cao < 0.35) sai(10, `${ten}: tiêu điểm chỉ cao ${Math.round(cao * 100)} % sân khấu`);
        for (const e of san.querySelectorAll('.san-dau button, .san-duoi button, .luot')) { const r = e.getBoundingClientRect(); if (r.width && getComputedStyle(e).visibility !== 'hidden' && r.left - S.left < b.x1 && r.right - S.left > b.x0 && r.top - S.top < b.y1 && r.bottom - S.top > b.y0) sai(10, `${ten}: nút "${e.textContent.trim() || e.title}" che tiêu điểm`); }
        for (const e of san.querySelectorAll('.chu-thich span')) { const r = e.getBoundingClientRect(); if (r.left < S.left || r.right > S.right || r.top < S.top || r.bottom > S.bottom) sai(10, `${ten}: chú thích "${e.textContent}" ra ngoài khung`); }
        for (const i of c.manh) if (may.manh.get(i).dichDo < 1 && may.manh.get(i).dichSoi <= 0) sai(10, `${ten}: mảnh ${i} đang ẩn`);
        const a = goc(); may.vaoKy((c.ky + 1) % vat.hoat_dong.giai_doan.length); may.toiDich(); may.vaoKy(c.ky); may.datU(c.tu); may.datU(c.khoanh_khac); may.toiDich();
        if (lech(a, goc()) > 1e-6) sai(10, `${ten}: vào lại cùng u nhưng khác góc máy`);
      }
      may.datTheoKy(true); const mau = [30, 176, 250, 344, 366, 470, 545, 700].map((u) => { may.datU(u); may.toiDich(); return [u, goc()]; });
      for (const [u, a] of mau.reverse()) { may.datU(u); may.toiDich(); if (lech(a, goc()) > 1e-4) sai(10, `máy quay theo giai đoạn: ở u = ${u} khác góc khi đi từ hai phía`); }
      may.datTheoKy(false); may.toiDich();

      /* 11. giành máy quay giữa lúc bay: đứng lại ngay, hiện nút về tiêu điểm */
      may.vaoKy(0); for (let i = 0; i < 3; i++) may.buoc(0.1);
      if (may.dangBay) { may.huyTuDong(); const a = goc(); for (let i = 0; i < 4; i++) may.buoc(0.1); if (lech(a, goc()) > 1e-6) sai(11, 'giành máy quay rồi mà máy vẫn tự bay'); if (goc0.querySelector('[data-xem="ve"]').hidden) sai(11, 'không hiện nút Về tiêu điểm'); may.veTieuDiem(); may.toiDich(); if (may.tay) sai(11, 'bấm Về tiêu điểm không trả máy quay'); }
      may.veToanCanh(); may.toiDich();
      /* giành máy quay lúc u còn đang chạy tới giai đoạn đã chọn: u vẫn phải tới nơi */
      const cuoi = vat.hoat_dong.giai_doan.length - 1, [kA, kB] = may.tieuDiem.khoangPhat(cuoi);
      may.datU(kA - chu * 0.2); may.vaoKy(cuoi); may.buoc(0.1); may.huyTuDong(); for (let i = 0; i < 9; i++) may.buoc(0.1);
      if (may.trangThai.u < kA - 0.01 || may.trangThai.u >= kB) sai(11, `kéo xoay giữa lúc bay làm hình kẹt ở u = ${Math.round(may.trangThai.u)}, ngoài giai đoạn đã chọn`);
      may.veToanCanh(); may.toiDich();
    }

    /* 12. vỏ đặc thì hiệu ứng bên trong không lộ ra; soi xuyên thì phải thấy */
    if (may.hieuUng && chu) {
      const lo = () => may.hieuUng.nhom.visible || may.hieuUng.den?.intensity > 0;
      may.datChang('tong_quan'); may.datCat(0); may.toiDich();
      for (let u = 5; u < chu; u += chu / 24) { may.datU(u); may.buoc(0); if (lo()) { sai(12, `vỏ đặc mà hiệu ứng vẫn hiện ở u = ${Math.round(u)}`); break; } }
      may.datChang('soi_xuyen'); may.toiDich(); if (!lo()) sai(12, 'soi xuyên mà không thấy hiệu ứng');
    }

    if (nganGiu) goc0.dataset.ngan = nganGiu; else delete goc0.dataset.ngan;
    may.doiCo(); may.tra(giu); if (nganGiu) goc0.dataset.ngan = nganGiu; else delete goc0.dataset.ngan;
    goc0.querySelectorAll('.nut-ngan').forEach((b) => b.setAttribute('aria-expanded', b.dataset.ngan === nganGiu));
    return chiTiet ? { loi, ghi } : loi;
  };
}
