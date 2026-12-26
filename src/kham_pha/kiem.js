/* Tự kiểm một vật: 8 phép thử ở DEFINE_LAB_KHAM_PHA_3D mục 13, thêm 9 (danh sách bộ phận, mục 5b), 10–11 (tiêu điểm, mục 5a), 12 (hiệu ứng không lộ qua vỏ đặc), 13 (mũi tên lực chỉ ở cảnh truyền lực), 14 (mảnh truyền lực được tô, mảnh khác không), G1–G8 (bố cục và nút, mục 6b, ở kiem_nut.js).
   `await window.__kiemKhamPha()` đợi trang sẵn sàng rồi trả danh sách lỗi; rỗng là đạt. Kiểm xong trả nguyên trạng thái đang xem. */
import { taoKiemNut } from './kiem_nut.js';

export function taoKiem({ may, vat, goc0, san, giaoDien }) {
  return async function kiem({ chiTiet = false, doiCo = true } = {}) {
    const loi = [], ghi = {};
    const sai = (phep, noi) => loi.push(`${phep}. ${noi}`);
    const tt = may.trangThai, giu = may.chup(), giuGD = giaoDien.chup();
    giaoDien.boLoc(); giaoDien.moXem(false);
    const id = vat.manh.map((m) => m.id);
    /* các bộ (u, tham số) để thử: vật theo chu kì chỉ có u, vật theo cảnh lấy tham số của từng cảnh */
    const gds = vat.hoat_dong?.giai_doan ?? [], canhKieu = may.theoCanh, tham = (i) => (canhKieu ? may.thamTinh(gds[i % gds.length].dat) : undefined);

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
    const chup = (u, t, th) => { const s = may.datManh(u, t, th); return JSON.stringify([s.so, [...may.manh].map(([i, M]) => [i, M.khop.position.toArray(), M.khop.quaternion.toArray(), M.than.scale.y])]); };
    for (const [i, [u, t]] of [[137, 0], [345, 0], [400, 0.6], [700, 1]].entries()) for (let k = 0; k < (canhKieu ? 2 : 1); k++) { const th = tham(i + k * 4), a = chup(u, t, th); chup((u * 7 + 91) % 720, 1 - t, tham(i + 3)); if (chup(u, t, th) !== a) sai(3, `u = ${u} hai lần cho hai hình khác nhau`); }

    /* 4. tách 100 %: không chồng hộp bao ở nhiều góc quay; 0 %: về đúng chỗ */
    const chu = vat.hoat_dong?.chu_ky ?? 0, chong = new Map();
    for (let i = 0; i < (chu || canhKieu ? 12 : 1); i++) {
      may.datManh(canhKieu ? i * 47 : i * chu / 12, 1, tham(i));
      const hop = new Map([...may.manh.keys()].map((k) => [k, may.hopManh(k)]));
      for (const c of may.capChong(hop, 0.05)) { const k = `${c.a} × ${c.b}`; chong.set(k, Math.max(chong.get(k) ?? 0, c.sau)); }
    }
    chong.forEach((s, k) => sai(4, `tách 100 %: ${k} chồng ${s} mm`));
    may.datManh(0, 0, canhKieu ? may.thamTinh(vat.hoat_dong.nghi) : undefined); /* `nghi`: tham số ở tư thế GLB được dựng */
    for (const [i, M] of may.manh) if (M.lech.length() > 1e-9 || M.khop.position.distanceTo(M.nghi) * vat.don_vi_mm > 0.1) /* ở 0° xu-páp hé 0,03 mm vì mở sớm 5° */ sai(4, `tách 0 %: ${i} không về chỗ cũ`);

    /* 5. vẫn chạy khi soi xuyên và khi tách: phần chuyển động ở u phải như lúc lắp kín */
    const dong = Object.keys(may.hd.trangThai(90, tham(1)).manh);
    const riengU = (u, t, i = 1) => { may.datManh(u, t, tham(i)); return dong.map((i) => { const M = may.manh.get(i); return [...M.khop.position.clone().sub(M.lech).toArray(), ...M.khop.quaternion.toArray(), M.than.scale.y]; }).flat(); };
    for (const t of [0.5, 1]) for (const [i, u] of [90, 250, 385, 630].entries()) { const a = riengU(u, 0, i * 2 + 1), b = riengU(u, t, i * 2 + 1); if (a.some((v, k) => Math.abs(v - b[k]) > 1e-6)) sai(5, `tách ${t * 100} % làm sai chuyển động ở ${u}°`); }
    const dungYen = riengU(90, 0), khac = riengU(250, 0); if (!dungYen.some((v, k) => Math.abs(v - khac[k]) > 1e-3)) sai(5, 'mảnh không chuyển động theo u');

    /* 6. số đo có nguồn; kỳ trên dải khớp hình */
    for (const s of vat.so_do) if (!s.nguon) sai(6, `số đo ${s.id} thiếu nguồn`);
    if (vat.do_thi && !vat.do_thi.nguon) sai(6, 'đồ thị thiếu nguồn');
    gds.forEach((k, i) => { const s = canhKieu ? may.hd.trangThai(40, tham(i)) : may.hd.trangThai((k.tu + k.den) / 2); if (s.ky !== i) sai(6, `giữa kỳ ${k.ten} máy báo kỳ ${s.ky + 1}`); });
    may.datManh(tt.u, tt.tach);
    const kim = goc0.querySelector('.kim'), oKy = goc0.querySelectorAll('.dai .moc');
    if (kim && oKy.length) {
      const k = kim.getBoundingClientRect(), x = (k.left + k.right) / 2, o = oKy[may.song.ky].getBoundingClientRect();
      if (x < o.left - 3 || x > o.right + 3) sai(6, 'vạch trên dải không nằm trong kỳ đang ghi');
    }
    if (oKy.length) {
      const ten = goc0.querySelector('.loi strong')?.textContent; if (ten !== gds[may.kyHien].ten) sai(6, `dòng lời ghi ${ten}, máy ở kỳ ${may.kyHien + 1}`);
      const dang = [...oKy].findIndex((o) => o.getAttribute('aria-current')); if (dang !== may.kyHien) sai(6, `dải tô mốc ${dang + 1}, máy ở kỳ ${may.kyHien + 1}`);
    }

    /* 7. vật không bị bảng che, nằm gọn trong sân khấu; chữ không đè vật, không cắt chữ */
    const s = san.getBoundingClientRect();
    for (const ten of ['.tren', '.trai', '.phai', '.duoi', '.loi', '.chay']) {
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
      for (const e of san.querySelectorAll('.dau > *, .day > *')) { const r = e.getBoundingClientRect(); if (r.width && r.left < q.right && r.right > q.left && r.top < q.bottom && r.bottom > q.top) sai(7, `nút "${e.textContent.trim().slice(0, 20)}" đè nhãn "${b.firstChild.textContent}"`); }
      if (q.left < s.left || q.right > s.right || q.top < s.top || q.bottom > s.bottom) sai(7, `nhãn "${b.firstChild.textContent}" ra ngoài khung`);
    }
    for (const e of goc0.querySelectorAll('button, h1, h2, h3, dt, dd, p, .ten small, .moc span, .loi span, .dong, .luot li')) if (e.offsetParent && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline') sai(7, `chữ bị cắt: ${e.textContent.trim().slice(0, 30)}`);
    for (const e of goc0.querySelectorAll('.nhom > span, .ten small')) if (e.offsetParent && e.offsetHeight > parseFloat(getComputedStyle(e).lineHeight) * 1.5) sai(7, `chữ xuống dòng trong khung một dòng: ${e.textContent}`);
    if (document.documentElement.scrollWidth > innerWidth + 1) sai(7, 'trang cuộn ngang');

    /* 8. cỡ tệp và số tam giác: trần 3 MB, 80.000; vật khai trần riêng ở `tran` */
    const tran = { mb: 3, tam_giac: 80000, ...vat.tran };
    ghi.mb = +(may.thongTin.byte / 1e6).toFixed(3); ghi.tamGiac = may.thongTin.tamGiac; ghi.soManh = may.manh.size;
    if (!(ghi.mb > 0 && ghi.mb <= tran.mb)) sai(8, `GLB ${ghi.mb} MB, trần ${tran.mb} MB`);
    if (ghi.tamGiac > tran.tam_giac) sai(8, `${ghi.tamGiac} tam giác, trần ${tran.tam_giac}`);

    /* 9. danh sách bộ phận: đủ dòng, mỗi dòng bấm ra đúng thẻ và tự tô đậm */
    const dong9 = [...goc0.querySelectorAll('.cay [data-manh]')], theoTen = new Map(vat.manh.map((m) => [m.id, m.ten])); ghi.dongMenu = dong9.length;
    if (dong9.length !== vat.manh.length || new Set(dong9.map((d) => d.dataset.manh)).size !== vat.manh.length) sai(9, `danh sách có ${dong9.length} dòng, vật có ${vat.manh.length} mảnh`);
    for (const d of dong9) {
      giaoDien.moHet(true); d.click(); const ten = theoTen.get(d.dataset.manh), the = goc0.querySelector('.the h2')?.textContent;
      if (tt.chang !== 'chi_tiet' || tt.chon !== d.dataset.manh || the !== ten) sai(9, `bấm dòng "${ten}" ra thẻ "${the}"`);
      if (goc0.querySelectorAll('.cay [aria-selected="true"]').length !== 1 || d.getAttribute('aria-selected') !== 'true') sai(9, `dòng "${ten}" không tô đậm khi đang xem`);
    }

    /* 10. tiêu điểm: mảnh làm việc nằm trọn sân khấu, cao ít nhất 35 %, không bị nút hay bảng che; cùng u cùng chế độ thì cùng góc */
    const td = may.tieuDiem, goc = () => [...may.may.position.toArray(), ...may.dieuKhien.target.toArray()], lech = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
    if (td.canh.length) {
      giaoDien.moNgan(null); giaoDien.datNhan(true); /* phép 9 vừa mở Chi tiết nên ở khung hẹp ngăn số đo đang bật; đóng lại và đo lại sân khấu */
      for (const id of Object.keys(tt.lop)) may.datLop(id, true);
      may.datChang('tong_quan'); ghi.tieuDiem = {};
      const uCanh = (c) => c.khoanh_khac ?? 60;
      for (const c of td.canh) {
        const ten = `${vat.hoat_dong.giai_doan[c.ky].ten}${td.cua(c.ky).length > 1 ? ` ${c.thu + 1}` : ''}`;
        may.vaoKy(c.ky); may.datU(uCanh(c)); may.toiDich();
        const S = san.getBoundingClientRect(), b = may.khungManh(c.manh), cao = (b.y1 - b.y0) / S.height; ghi.tieuDiem[ten] = Math.round(cao * 100);
        if (b.x0 < 0 || b.y0 < 0 || b.x1 > S.width || b.y1 > S.height) sai(10, `${ten}: mảnh của tiêu điểm ra ngoài sân khấu`);
        if (cao < 0.35) sai(10, `${ten}: tiêu điểm chỉ cao ${Math.round(cao * 100)} % sân khấu`);
        for (const e of san.querySelectorAll('.dau > *, .day > *, .luot')) { const r = e.getBoundingClientRect(); if (r.width && getComputedStyle(e).visibility !== 'hidden' && r.left - S.left < b.x1 && r.right - S.left > b.x0 && r.top - S.top < b.y1 && r.bottom - S.top > b.y0) sai(10, `${ten}: nút "${e.textContent.trim() || e.title}" che tiêu điểm`); }
        for (const e of san.querySelectorAll('.chu-thich span')) { const r = e.getBoundingClientRect(); if (r.left < S.left || r.right > S.right || r.top < S.top || r.bottom > S.bottom) sai(10, `${ten}: chú thích "${e.textContent}" ra ngoài khung`); for (const n of san.querySelectorAll('.dau > *, .day > *')) { const q = n.getBoundingClientRect(); if (q.width && getComputedStyle(n).visibility !== 'hidden' && q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top) sai(10, `${ten}: nút "${n.textContent.trim().slice(0, 20)}" đè chú thích "${e.textContent}"`); } }
        for (const i of c.manh) if (may.manh.get(i).dichDo < 1 && may.manh.get(i).dichSoi <= 0) sai(10, `${ten}: mảnh ${i} đang ẩn`);
        const a = goc(); may.vaoKy((c.ky + 1) % vat.hoat_dong.giai_doan.length); may.toiDich(); may.vaoKy(c.ky); may.datU(c.tu ?? 0); may.datU(uCanh(c)); may.toiDich();
        if (lech(a, goc()) > 1e-6) sai(10, `${ten}: vào lại cùng u nhưng khác góc máy`);
      }
      if (chu) { may.datTheoKy(true); const mau = [30, 176, 250, 344, 366, 470, 545, 700].map((u) => { may.datU(u); may.toiDich(); return [u, goc()]; });
      for (const [u, a] of mau.reverse()) { may.datU(u); may.toiDich(); if (lech(a, goc()) > 1e-4) sai(10, `máy quay theo giai đoạn: ở u = ${u} khác góc khi đi từ hai phía`); }
      may.datTheoKy(false); may.toiDich(); }

      /* 11. giành máy quay giữa lúc bay: đứng lại ngay, hiện nút về tiêu điểm */
      may.vaoKy(0); for (let i = 0; i < 3; i++) may.buoc(0.1);
      if (may.dangBay) { may.huyTuDong(); const a = goc(); for (let i = 0; i < 4; i++) may.buoc(0.1); if (lech(a, goc()) > 1e-6) sai(11, 'giành máy quay rồi mà máy vẫn tự bay'); if (goc0.querySelector('[data-xem="ve"]').hidden) sai(11, 'không hiện nút Về tiêu điểm'); may.veTieuDiem(); may.toiDich(); if (may.tay) sai(11, 'bấm Về tiêu điểm không trả máy quay'); }
      may.veToanCanh(); may.toiDich();
      /* giành máy quay lúc u còn đang chạy tới giai đoạn đã chọn: u vẫn phải tới nơi */
      const cuoi = gds.length - 1;
      if (canhKieu) { may.vaoKy(1); may.toiDich(); may.vaoKy(cuoi); may.buoc(0.1); may.huyTuDong(); for (let i = 0; i < 40; i++) may.buoc(0.1); for (const [k, v] of Object.entries(gds[cuoi].dat)) if (tt.tham[k] !== v || may.dangChuyen) sai(11, `kéo xoay giữa lúc bay làm ${k} kẹt ở ${tt.tham[k]}`); }
      else { const [kA, kB] = may.tieuDiem.khoangPhat(cuoi);
      may.datU(kA - chu * 0.2); may.vaoKy(cuoi); may.buoc(0.1); may.huyTuDong(); for (let i = 0; i < 9; i++) may.buoc(0.1);
      if (may.trangThai.u < kA - 0.01 || may.trangThai.u >= kB) sai(11, `kéo xoay giữa lúc bay làm hình kẹt ở u = ${Math.round(may.trangThai.u)}, ngoài giai đoạn đã chọn`); }
      may.veToanCanh(); may.toiDich();
    }

    /* 12. vỏ đặc thì hiệu ứng bên trong không lộ ra; soi xuyên thì phải thấy */
    if (may.hieuUng && canhKieu) {
      const dat = (g) => { for (const [k, v] of Object.entries(g.dat)) may.datTham(k, v, { ngay: true }); may.datU(40); may.toiDich(); };
      /* 14. mảnh có `luc` phải đổi màu khi vỏ mở, mảnh khác giữ màu thật; vỏ kín thì mọi mảnh giữ màu thật */
      const doiMau = (M) => Math.max(...M.luoi.map((l) => { const a = l.material.color, b = l.userData.mau; return Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b); }));
      for (const k of Object.keys(tt.lop)) may.datLop(k, true);
      for (const c of ['tong_quan', 'soi_xuyen']) {
        may.datChang(c); may.datCat(0); may.toiDich();
        for (const g of gds) {
          dat(g); const coLuc = Object.values(may.song.manh).some((x) => x.luc > 0.5), thay = may.hieuUng.nhom.visible;
          if (c === 'tong_quan' && thay) sai(12, `${g.ten}: vỏ đặc mà hiệu ứng vẫn hiện`); if (c === 'soi_xuyen' && coLuc && !thay) sai(12, `${g.ten}: soi xuyên mà không thấy hiệu ứng`);
          for (const [i, M] of may.manh) { const phai = c === 'soi_xuyen' && may.song.manh[i]?.luc > 0.5, co = doiMau(M) > 0.05; if (phai !== co) sai(14, `${g.ten}, ${c}: mảnh ${i} ${phai ? 'truyền lực mà không sáng' : 'không truyền lực mà sáng'}`); }
        }
      }
    }
    if (may.hieuUng && chu) {
      const lo = () => may.hieuUng.nhom.visible || may.hieuUng.den?.intensity > 0;
      may.datChang('tong_quan'); may.datCat(0); may.toiDich();
      for (let u = 5; u < chu; u += chu / 24) { may.datU(u); may.buoc(0); if (lo()) { sai(12, `vỏ đặc mà hiệu ứng vẫn hiện ở u = ${Math.round(u)}`); break; } }
      may.datChang('soi_xuyen'); may.toiDich(); if (!lo()) sai(12, 'soi xuyên mà không thấy hiệu ứng');
    }

    /* 13. hiệu ứng lực chỉ hiện ở cảnh có khai `luc`, và chỉ khi máy quay đã tới */
    if (may.hieuUng && 'coLuc' in may.hieuUng && td.canh.some((c) => c.luc)) {
      const ky = td.canh.find((c) => c.luc).ky;
      for (const l of Object.keys(tt.lop)) may.datLop(l, true);
      may.vaoKy(ky); for (const c of td.cua(ky)) for (let u = c.tu; u <= c.khoanh_khac; u += 3) { may.datU(u); may.toiDich(); if (may.hieuUng.coLuc && !may.canhHien().luc) { sai(13, `mũi tên lực hiện ở cảnh khác, u = ${Math.round(u)}`); break; } }
      may.datU(td.canh.find((c) => c.luc).khoanh_khac); may.toiDich(); if (!may.hieuUng.coLuc) sai(13, 'cảnh truyền lực mà không thấy mũi tên lực');
      may.datTheoKy(true); may.toiDich(); may.datU(td.cua(ky)[0].khoanh_khac); may.toiDich(); if (may.hieuUng.coLuc) sai(13, 'máy quay theo giai đoạn: mũi tên hiện ở cảnh đánh lửa'); may.datTheoKy(false);
      may.datChang('soi_xuyen'); may.datU(td.canh.find((c) => c.luc).khoanh_khac); may.toiDich(); may.veTieuDiem(); may.vaoKy(ky); may.datU(td.canh.find((c) => c.luc).khoanh_khac); may.buoc(0.01); if (may.dangBay && may.hieuUng.coLuc) sai(13, 'mũi tên lực hiện khi máy quay còn đang bay tới');
      may.veToanCanh(); may.toiDich();
    }

    /* G1–G7 đi qua các chặng, ngăn, bảng nổi */
    const boCuc = taoKiemNut({ may, vat, goc0, san, giaoDien, sai, ghi }); giaoDien.datNhan(true); boCuc.chay();

    giaoDien.moNgan(giuGD.ngan); may.tra(giu); giaoDien.tra(giuGD); /* `tra` của máy mở lại ngăn Thông tin ở Chi tiết, nên trả giao diện sau cùng */
    may.buoc(0);
    if (doiCo) await boCuc.doiCo(); /* G8, trong khung con nên không đụng trạng thái đang xem */
    return chiTiet ? { loi, ghi } : loi;
  };
}
