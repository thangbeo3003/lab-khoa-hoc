/* Tự kiểm một vật theo 8 phép thử (DEFINE_LAB_KHAM_PHA_3D mục 13). window.__kiemKhamPha() trả danh sách lỗi; rỗng là đạt.
   Kiểm xong trả nguyên trạng thái đang xem. */
export function taoKiem({ may, vat, goc0, san }) {
  return function kiem({ chiTiet = false } = {}) {
    const loi = [], ghi = {};
    const sai = (phep, noi) => loi.push(`${phep}. ${noi}`);
    const tt = may.trangThai, giu = { ...tt, lop: { ...tt.lop } };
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
      const ten = goc0.querySelector('.ky-so span')?.textContent; if (ten !== vat.hoat_dong.giai_doan[may.song.ky].ten) sai(6, `bảng trái ghi ${ten}, máy ở kỳ ${may.song.ky + 1}`);
    }

    /* 7. vật không bị bảng che, nằm gọn trong sân khấu; chữ không đè vật, không cắt chữ */
    const s = san.getBoundingClientRect();
    for (const ten of ['.kp-tren', '.kp-trai', '.kp-phai', '.kp-duoi', '.kp > .chang']) {
      const e = document.querySelector(ten); if (!e) continue; const b = e.getBoundingClientRect(); if (!b.width || !b.height) continue;
      if (Math.min(b.right, s.right) - Math.max(b.left, s.left) > 1 && Math.min(b.bottom, s.bottom) - Math.max(b.top, s.top) > 1) sai(7, `${ten} che sân khấu`);
    }
    const diem = may.diemManHinh(24), W = s.width, H = s.height;
    if (tt.chang !== 'chi_tiet') {
      const ngoai = diem.filter((p) => p.x < 0 || p.y < 0 || p.x > W || p.y > H).length / diem.length; ghi.ngoaiKhung = +ngoai.toFixed(3); if (ngoai > 0.002) sai(7, `${Math.round(ngoai * 100)} % vật ra ngoài khung`);
      const xs = diem.map((p) => p.x), ys = diem.map((p) => p.y); ghi.vatChiem = [+((Math.max(...xs) - Math.min(...xs)) / W).toFixed(2), +((Math.max(...ys) - Math.min(...ys)) / H).toFixed(2)];
    }
    if (tt.chang === 'tong_quan') for (const b of san.querySelectorAll('.nhan button')) {
      if (b.style.display === 'none' || getComputedStyle(b.parentElement).visibility === 'hidden') continue;
      const q = b.getBoundingClientRect(), n = diem.filter((p) => p.x + s.left > q.left && p.x + s.left < q.right && p.y + s.top > q.top && p.y + s.top < q.bottom).length;
      if (n) sai(7, `nhãn "${b.firstChild.textContent}" đè lên vật`);
      if (q.left < s.left || q.right > s.right || q.top < s.top || q.bottom > s.bottom) sai(7, `nhãn "${b.firstChild.textContent}" ra ngoài khung`);
    }
    for (const e of goc0.querySelectorAll('button, h1, h2, dt, dd, p, .dai-ky div')) if (e.offsetParent && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline') sai(7, `chữ bị cắt: ${e.textContent.trim().slice(0, 30)}`);
    if (document.documentElement.scrollWidth > innerWidth + 1) sai(7, 'trang cuộn ngang');

    /* 8. cỡ tệp: đích 3 MB; tam giác đích 60.000, trần của bài thử này 90.000 */
    ghi.mb = +(may.thongTin.byte / 1e6).toFixed(3); ghi.tamGiac = may.thongTin.tamGiac; ghi.soManh = may.manh.size;
    if (!(ghi.mb > 0 && ghi.mb <= 3)) sai(8, `GLB ${ghi.mb} MB, trần 3 MB`);
    if (ghi.tamGiac > 90000) sai(8, `${ghi.tamGiac} tam giác, trần 90.000`);

    Object.assign(tt, giu); may.datManh(tt.u, tt.tach);
    return chiTiet ? { loi, ghi } : loi;
  };
}
