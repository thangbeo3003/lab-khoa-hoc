// PHÉP ĐO MÀU VÀ KHUNG CỦA SÂN KHẤU SA BÀN (02/12/2026 · DEFINE_SA_BAN mục 14 · QA E13–E16 ở GUIDE_SA_BAN).
// Chủ 02/12: "bối cảnh màu sắc ntn có ổn chưa- vậy cần phải define quy chuẩn kĩ để còn dựng 4 bản sa bàn còn lại".
// Luật cũ chỉ tả bằng lời ("bối cảnh nhạt hơn thiết bị một nấc", SA_BAN 10.5) nên bộ kiểm máy không bắt được cảnh cỏ xanh đậm chiếm nửa khung.
// Tệp này đo NGAY TRÊN KHUNG HÌNH đang vẽ, không phụ thuộc bài dựng bằng bộ máy nào: lấy khung vẽ lớn nhất trong sân khấu, thu nhỏ rồi đếm điểm ảnh.
// Dùng: await window.__kiemMau() trong console, ở khung toàn cảnh vào bài, cả 1440 × 900 và 850 × 820.

// MỐC ĐỀ XUẤT (chưa phải số chốt): Lead đặt theo hai mốc đã có — bài mẫu Ammonia và lời chủ 01/12 ("trời xanh mây nhẹ", "đừng quá dày đặc").
// Chủ duyệt mẫu 12-38 xong thì sửa số ở đây và ở DEFINE_SA_BAN mục 14.3; lúc đó mới đưa vào điểm Đạt của qa_sa_ban.
export const MAU_CHUAN = {
  baoHoaKhung: 0.25, /* E13a: độ bão hoà trung bình cả khung không quá mức này */
  damPc: 15, /* E13b: phần khung có màu đậm (bão hoà từ 0,45) — để dành cho màu chức năng */
  baoHoaXanhLa: 0.35, /* E13c: mảng cỏ, cây, đồi */
  troiPc: 25, baoHoaTroi: 0.40, troiToiThieuPc: 3, /* E13d: trời ở khung toàn cảnh; dưới 3 % khung không coi là mảng trời */
  denPc: 1, /* E13e: trời không đen, bóng không bệt (độ sáng dưới 0,06) */
  thietBiNgang: 50, thietBiCao: 40, /* E14: hộp bao các món có thẻ tên so với sân khấu, đạt một trong hai. Đặt sao cho hai bài chủ đã duyệt đều qua ở cả hai khổ (12-38: 73×51 và 50×53; Ammonia: 57×34 và 44×42) */
};
const DAM = 0.45, NHAT = 0.15;

// Đếm điểm ảnh của một khung RGBA đã thu nhỏ. Trả phần trăm theo nhóm màu và độ bão hoà, độ sáng trung bình.
export function demMau(d) {
  const nh = { xanhLa: 0, troi: 0, trungTinh: 0, khac: 0 }; let n = 0, sAll = 0, vAll = 0, sLa = 0, sTroi = 0, dam = 0, den = 0, rong = 0;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) { rong++; continue; }
    const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), dl = mx - mn, s = mx ? dl / mx : 0;
    let h = 0; if (dl) { h = mx === r ? ((g - b) / dl) % 6 : mx === g ? (b - r) / dl + 2 : (r - g) / dl + 4; h *= 60; if (h < 0) h += 360; }
    n++; sAll += s; vAll += mx; if (mx < 0.06) den++; if (s >= DAM && mx >= 0.2) dam++;
    if (s < NHAT) nh.trungTinh++; else if (h >= 65 && h <= 160) { nh.xanhLa++; sLa += s; } else if (h >= 185 && h <= 250) { nh.troi++; sTroi += s; } else nh.khac++;
  }
  if (!n) return null;
  const pc = (v) => Math.round((v / n) * 100), tb = (t, k) => (k ? +(t / k).toFixed(2) : 0);
  return { xanhLaPc: pc(nh.xanhLa), troiPc: pc(nh.troi), trungTinhPc: pc(nh.trungTinh), mauKhacPc: pc(nh.khac), damPc: pc(dam), denPc: pc(den),
    baoHoaKhung: tb(sAll, n), sangKhung: tb(vAll, n), baoHoaXanhLa: tb(sLa, nh.xanhLa), baoHoaTroi: tb(sTroi, nh.troi), rong: rong > n };
}

// So số đo với mốc. Mỗi dòng: mã QA, tên, số đo, mốc, đạt hay không. Mục không đo được thì dat = null (ghi "Chưa kiểm", không tính là đạt).
export function chamMau(m, C = MAU_CHUAN) {
  const ra = [
    ['E13a', 'Bão hoà trung bình cả khung', m.baoHoaKhung, '≤ ' + C.baoHoaKhung, m.baoHoaKhung <= C.baoHoaKhung],
    ['E13b', 'Phần khung có màu đậm', m.damPc + ' %', '≤ ' + C.damPc + ' %', m.damPc <= C.damPc],
    ['E13c', 'Bão hoà của mảng xanh lá', m.xanhLaPc ? m.baoHoaXanhLa : 'không có', '≤ ' + C.baoHoaXanhLa, !m.xanhLaPc || m.baoHoaXanhLa <= C.baoHoaXanhLa],
    /* E13d: dưới 3 % khung thì nhóm "xanh trời" không phải mảng trời mà là chi tiết xanh dương nhỏ (ống công nghệ, viền khu, động cơ — màu chức năng, đã tính ở E13b),
       nên không chấm bão hoà trời (03/12: Ammonia nhìn xuống 30° không thấy trời, 1 % xanh dương của ống bị chấm nhầm là trời 0,45) */
    ['E13d', 'Trời: phần khung và độ bão hoà', m.troiPc + ' % · ' + m.baoHoaTroi, '≤ ' + C.troiPc + ' % · ≤ ' + C.baoHoaTroi + ' (chấm bão hoà khi trời từ ' + C.troiToiThieuPc + ' %)', m.troiPc <= C.troiPc && (m.troiPc < C.troiToiThieuPc || m.baoHoaTroi <= C.baoHoaTroi)],
    ['E13e', 'Không đen, không bệt', m.denPc + ' %', '≤ ' + C.denPc + ' %', m.denPc <= C.denPc],
  ];
  const t = m.thietBi;
  ra.push(['E14', 'Thiết bị chiếm khung (ngang · cao)', t ? t.ngangPc + ' % · ' + t.caoPc + ' %' : 'không đo được', '≥ ' + C.thietBiNgang + ' % hoặc ≥ ' + C.thietBiCao + ' %', t ? t.ngangPc >= C.thietBiNgang || t.caoPc >= C.thietBiCao : null]);
  ra.push(['E16', 'Dùng sân khấu chung (đo được E12, G8)', m.sanKhauChung ? 'có' : 'không', 'có', !!m.sanKhauChung]);
  return ra.map(([ma, ten, gia, moc, dat]) => ({ ma, ten, gia, moc, dat }));
}

/* Trang đang ẩn (tab nền, khung xem đóng) thì trình duyệt không gọi nhịp vẽ: chờ tối đa 0,4 giây rồi đi tiếp, để phép đo báo "khung vẽ trống" chứ không treo */
const khungSau = () => new Promise((r) => { let xong = false; const ok = () => { if (!xong) { xong = true; r(); } }; requestAnimationFrame(ok); setTimeout(ok, 400); });

// Gắn window.__kiemMau cho sân khấu el. layLab: hàm trả bộ máy của bài (để lấy stage.monRect nếu bài dùng sân khấu chung).
export function ganKiemMau(el, layLab = () => null) {
  const W = 240;
  async function chup() {
    const ds = [...el.querySelectorAll('canvas')].filter((c) => c.width > 300 && c.height > 150 && c.getClientRects().length).sort((a, b) => b.width * b.height - a.width * a.height);
    const cv = ds[0]; if (!cv) return { loi: 'không thấy khung vẽ trong sân khấu' };
    const o = document.createElement('canvas'); o.width = W; o.height = Math.max(1, Math.round((W * cv.height) / cv.width)); const c = o.getContext('2d', { willReadFrequently: true });
    /* Khung WebGL bị xoá sau mỗi lần trình duyệt ghép hình: phải đọc trong cùng nhịp vẽ, ngay SAU lượt vẽ của bài. Hàm vẽ của bài đăng kí nhịp trước nên chạy trước hàm này.
       Bài chỉ vẽ khi có thay đổi thì gọi thêm sự kiện đổi cỡ để nó vẽ lại một lượt. */
    for (let k = 0; k < 8; k++) {
      await khungSau(); c.clearRect(0, 0, o.width, o.height); c.drawImage(cv, 0, 0, o.width, o.height);
      const m = demMau(c.getImageData(0, 0, o.width, o.height).data);
      if (m && !m.rong && m.sangKhung > 0.01) return { m, cv };
      if (k === 2) window.dispatchEvent(new Event('resize'));
    }
    return { loi: 'khung vẽ trống ở cả 8 nhịp (bài không vẽ lại khi được gọi)' };
  }
  // E17, E18 (DEFINE_CHAT_LIEU 2c): chất liệu thân thiết bị của các món có thẻ tên. Chỉ đo được trên sân khấu chung (bài khai món qua kit/labset.js).
  window.__kiemChatLieu = () => {
    const lab = layLab(); if (!lab || !lab.benches) return { loi: 'bài không dùng sân khấu chung: chưa đo được (E16)', dat: null };
    const CHUC = ['vang', 'kinhToi', 'do', 'dong']; /* màu chức năng không gắn vân (2c luật 4); đồng thau là viền đồng hồ, khớp nhỏ: chi tiết, không tính */
    let tong = 0, coVan = 0; const theoVai = {}, thieu = new Set();
    Object.values(lab.benches).forEach((B) => Object.values(B.items).forEach((it) => {
      if (!it.spec || !it.spec.tag || !it.obj) return;
      it.obj.traverse((o) => {
        if (!o.isMesh || !o.visible) return;
        (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => {
          const vai = m && m.userData && m.userData.vai; if (!vai || CHUC.includes(vai)) return;
          tong++; if (m.userData.anhVan) coVan++; else thieu.add(vai);
          (theoVai[vai] ??= new Set()).add(m.userData.anhVan || '(không vân)');
        });
      });
    }));
    const pc = tong ? Math.round((coVan / tong) * 100) : 0;
    return { luoiThanThietBi: tong, coAnhVanThuVien: coVan, phanTram: pc, vaiChuaCoVan: [...thieu], anhTheoVai: Object.fromEntries(Object.entries(theoVai).map(([k, v]) => [k, [...v]])), datE18: tong > 0 && pc >= 90 };
  };
  window.__kiemMau = async () => {
    const r = await chup(); if (r.loi) return { loi: r.loi, dat: null };
    const m = r.m, s = el.getBoundingClientRect(), lab = layLab(), st = lab && lab.stage;
    m.sanKhau = [Math.round(s.width), Math.round(s.height)];
    m.sanKhauChung = !!(st && st.monRect && window.__kiemChe && window.__kiemKhung);
    const mon = st && st.monRect ? st.monRect().filter((x) => x.id !== 'canh') : [];
    if (mon.length) {
      const l = Math.max(0, Math.min(...mon.map((x) => x.l))), t = Math.max(0, Math.min(...mon.map((x) => x.t))), rr = Math.min(s.width, Math.max(...mon.map((x) => x.r))), b = Math.min(s.height, Math.max(...mon.map((x) => x.b)));
      m.thietBi = { mon: mon.length, ngangPc: Math.round((Math.max(0, rr - l) / s.width) * 100), caoPc: Math.round((Math.max(0, b - t) / s.height) * 100) };
    } else m.thietBi = null;
    const cham = chamMau(m), hong = cham.filter((x) => x.dat === false), chua = cham.filter((x) => x.dat === null);
    return { ...m, cham, canSua: hong.map((x) => `${x.ma} ${x.ten}: ${x.gia} (mốc ${x.moc})`), chuaKiem: chua.map((x) => x.ma + ' ' + x.ten), dat: !hong.length && !chua.length };
  };
}
