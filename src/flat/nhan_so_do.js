// LUẬT CHỮ TRÊN SÂN KHẤU 2D TỰ VẼ (sa bàn, lò ống…) · chủ 30/11: "rule cần k đc để text ăn vào asset thế này- với chung 1 dạng hiển thị text thế này thôi"
//   1. Mọi chữ trên cảnh là MỘT kiểu chip: nền trắng, viền mảnh, bo tròn, IBM Plex 600 cỡ 13, chữ mực. Không chữ trần, không chip nền màu, không chữ in trong mặt đồng hồ hay trên tủ.
//      Trạng thái (đang chọn, đạt, đang chạy) chỉ đổi màu VIỀN chip.
//   2. Chip không đè đồ vật: ảnh kho (soát theo viền dáng `prof` của ảnh, không theo khung chữ nhật) và vùng mã vẽ khai bằng vung().
//   3. Chip không chạm chip khác, không ra ngoài cảnh.
// Cách làm: chip() chỉ GHI chỗ muốn đặt; cuối lượt vẽ ghi() xếp mọi chip một lượt (lúc đó đã biết hết đồ vật): thử chỗ muốn đặt, rồi dời dần theo hướng `huong`
// (-1 lên, 1 xuống), sang hai bên, phía ngược lại; chip dời xa điểm neo thì có nét gióng mảnh chỉ về điểm đó. Chip vẽ sau cùng nên luôn nằm trên.
// Khung hẹp: chữ không nhỏ hơn 11 px thật nên chip to ra so với cảnh; xếp lại mỗi khung nên vẫn không đè.
// Phép thử: console gõ __kiemChu() → lỗi theo cảnh (rỗng = đạt). Bộ kiểm chạy lúc gọi, không tốn gì khi vẽ.
// Dùng: const N = boNhan({ S, ctx: () => c, FONT, META, VW, VH }); đầu lượt N.batDau(); ảnh kho N.anh(key, x, y, k, L, T, w, h); vùng mã vẽ N.vung(ten, x, y, w, h);
//       chữ N.chip(s, x, y, { line, huong, co: false }); cuối lượt N.ghi('ten_canh'). co:false = chip đặt đúng chỗ, không dời (chip trong ô đã tự xếp).

export const NHAN = { size: 13, weight: 600, ink: '#14223a', bg: 'rgba(255,255,255,0.94)', line: '#c9d1d7' };
const TOL = 1.5; /* chạm dưới 1,5 đơn vị coi như không chạm */

export function boNhan({ S, ctx, FONT, META, VW = 1000, VH = 600, bien = null, coMin = NHAN.size, khe = 0, nhuong = false, anNgoai = null, maxHang = 0 }) { /* anNgoai: hàm () => đang phóng to; sa bàn phóng to 3b.8 (06/12), chỉ chạy lúc đang phóng (ở 100% chip lỗi vẫn hiện cho bộ kiểm bắt): món nằm ngoài khung đang thấy thì không vẽ chip của nó (chip kéo vào trong khung sẽ đứng xa món, đọc nhầm) */ /* nhuong: bật luật XIN CHỖ E33 (bàn thí nghiệm 2D); sa bàn không bật */ /* coMin: cỡ chữ nhỏ nhất (bàn 2D theo lớp: 11, chủ 03/12 "giảm size text"); khe: khoảng trống tối thiểu giữa hai chip (điểm ảnh canvas, nhân dpr); maxHang: trần số chip thẳng một hàng ngang (B4: 3) */
  /* bien(): vùng chip được dùng [x0, y0, x1, y1] theo đơn vị cảnh; mặc định cả cảnh. Cảnh tự vẽ truyền bề ngang cả sân khấu: khung hẹp còn chỗ hai bên cảnh */
  const vungDung = () => (bien ? bien() : [0, 0, VW, VH]);
  let vat = [], cho = [], nhan = [], an = [], lop = 0, day = 0; /* day: lớp thấp nhất còn thấy (phuLen() đặt khi cảnh vẽ lớp phủ che các lớp dưới) */ /* lop: số lần đã vẽ chip (xa); vật khai sau đó là lớp phủ lên trên chip, không tính chip đè nó */
  const co = () => Math.max(coMin, (11 * (S.dpr || 1)) / (S.k || 1));
  function chipDo(s) { const c = ctx(), sz = co(), dong = String(s).split('\n'); c.font = `${NHAN.weight} ${sz}px ${FONT}`; return { w: Math.max(...dong.map((d) => c.measureText(d).width)) + sz * 0.9, h: sz * 1.55 + (dong.length - 1) * sz * 1.2 }; } /* chữ có '\n' = chip hai dòng (03/12) */
  function chip(s, x, y, { line = NHAN.line, huong = -1, dich = true, moc = null, luonMoc = false, phu = false, hop = null, gon = null, khongLat = false, xMin = -Infinity, xMax = Infinity } = {}) { const d = chipDo(s); cho.push({ s, x, y, line, huong, dich, moc, luonMoc: luonMoc || (!!moc && typeof moc !== 'function'), phu, hop, gon, khongLat, xMin, xMax, ...d }); return d; } /* hop: [l, t, r, b] hộp món chip nói về (04/12): chỗ phải dời thì chọn chỗ GẦN MÓN nhất (như phép đo B4), không phải chỗ dời ít nhất; xMin/xMax (BM_06 M15a): khoá thứ tự trái → phải cho các ống trên cùng giá */ /* phu: chip phụ (số đã có ở bảng Số liệu, thanh chạy): không có chỗ gần thì ẩn */ /* moc: điểm nét gióng chỉ tới (mặc định là chỗ muốn đặt) */
  const anh = (key, x, y, k, L, T, w, h) => { const m = META[key]; vat.push({ ten: key, x, y, w, h, k, L: L || 0, T: T || 0, prof: m && m.prof, lop }); };
  /* khung: true = ô chứa (ví dụ ô mặt cắt): chip đứng yên bên trong không tính là đè, chip dời được thì không được đặt lên */
  const vung = (ten, x, y, w, h, { khung = false } = {}) => vat.push({ ten, x, y, w, h, khung, lop });
  const batDau = () => { vat = []; cho = []; nhan = []; an = []; lop = 0; day = 0; };
  const phuLen = () => { day = lop; }; /* gọi ngay sau khi vẽ lớp phủ đục: chip vẽ sau không cần tránh vật ở các lớp đã bị che */
  const nho = new Map(); /* chỗ đã xếp ở khung trước: còn trống thì giữ, chip không nhảy qua lại */
  const kkOf = () => khe * (S.dpr || 1) + TOL; /* giao() bỏ qua phần chồng ≤ TOL: cộng TOL để khe thật đủ `khe` px */
  /* okR(r, bo): chỗ r trống (trong vùng dùng, không đè vật, không chạm chip khác cách đủ khe); bo: một chip đã xếp được bỏ qua (E33, xin chỗ) */
  const cungHang = (a, b) => Math.abs((a.y + a.h / 2) - (b.y + b.h / 2)) < Math.min(a.h, b.h) / 2;
  const duoiTranHang = (r, bo = null) => {
    if (!(maxHang > 0)) return true;
    const ds = nhan.filter((m) => m !== bo && (m.lop || 0) >= day).concat([r]);
    return !ds.filter((a) => cungHang(a, r)).some((a) => ds.filter((b) => cungHang(a, b)).length > maxHang);
  };
  function okR(r, bo = null, boHang = false) {
    const [bx0, by0, bx1, by1] = vungDung(), kk = kkOf(), cx = r.x + r.w / 2;
    if (cx < (r.xMin ?? -Infinity) || cx > (r.xMax ?? Infinity)) return false;
    return r.x >= bx0 + 2 && r.x + r.w <= bx1 - 2 && r.y >= by0 + 2 && r.y + r.h <= by1 - 2 && !vat.some((v) => (v.lop || 0) >= day && de(r, v)) && !nhan.some((m) => m !== bo && (m.lop || 0) >= day && giao(khe ? { x: r.x - kk, y: r.y - kk, w: r.w + 2 * kk, h: r.h + 2 * kk } : r, m)) && (boHang || duoiTranHang(r, bo));
  }
  function xep(q) {
    const r0 = { s: q.s, x: q.x - q.w / 2, y: q.y - q.h / 2, w: q.w, h: q.h, yen: !q.dich, xMin: q.xMin, xMax: q.xMax };
    if (!q.dich) return r0;
    const ok = (r) => okR(r);
    const id = `${q.s}|${Math.round(q.x)}|${Math.round(q.y)}|${Math.round(q.h)}`, cu = nho.get(id);
    if (ok(r0)) return r0; /* chỗ muốn đặt trống thì luôn về đó */
    if (cu && ok(cu)) return cu;
    if (nho.size > 300) nho.clear();
    /* tìm chỗ trống GẦN điểm muốn đặt nhất: lưới bước 1/3 bề rộng chip × một bậc chip; đi ngược hướng khai thì tính xa hơn 1,6 lần */
    const sx = q.w / 3, sy = q.h + 3, thu = [];
    /* có hộp món: khoảng cách = từ chip tới hộp món (trượt ngang mà chip vẫn nằm trên món thì không tính là xa); đi ngược hướng khai vẫn tính xa hơn 1,6 lần; hoà thì chọn chỗ dời ít */
    const xaMon = (dx, dy) => { const H = q.hop, x0 = r0.x + dx, y0 = r0.y + dy, gx = Math.max(0, H[0] - (x0 + q.w), x0 - H[2]), gy = Math.max(0, H[1] - (y0 + q.h), y0 - H[3]); return Math.hypot(gx, gy * (Math.sign(dy) === q.huong || !dy ? 1 : 1.6)) + 0.05 * Math.hypot(dx, dy); };
    const diem = (dx, dy) => (q.hop ? xaMon(dx, dy) : Math.hypot(dx, dy * (Math.sign(dy) === q.huong ? 1 : 1.6)));
    /* chỉ tìm trong vùng gần: ngang tới 1,5 bề rộng chip, dọc tới 3 bậc; xa hơn thì người xem không còn biết chip nói về món nào */
    for (let i = -4; i <= 4; i++) for (let j = -3; j <= 3; j++) { if (!i && !j) continue; const dx = (i * sx * 1.5) / 1.33, dy = j * sy; thu.push([diem(dx, dy), dx, dy]); }
    if (q.hop) {
      const hSpan = Math.max((q.w * 4) / 3, q.hop[2] - q.hop[0] + q.w * 0.65);
      for (let i = -20; i <= 20; i++) { if (i) thu.push([diem((i * hSpan) / 20, 0), (i * hSpan) / 20, 0]); } /* có hộp món: thêm bước trượt ngang mịn phủ hết bề rộng hộp món (kể cả giá ống), chip chỉ dời vừa đủ */
      for (const fy of [0.24, 0.48, 0.72]) { const dy = q.huong * q.h * fy; for (let i = -12; i <= 12; i++) { const dx = (i * hSpan) / 12; thu.push([diem(dx, dy), dx, dy]); } } /* nhích dọc mịn theo hướng chip (né mép trên đồ đo kề bên mà vẫn cách món < 1 bậc chip) */
      if (!q.khongLat) {
        const pad = 3 * (S.dpr || 1), dyOpp = (q.huong < 0 ? q.hop[3] + pad : q.hop[1] - q.h - pad) - r0.y, cxH = (q.hop[0] + q.hop[2]) / 2 - q.w / 2 - r0.x; /* BM_03 (mục 9): trên đầu món độc lập bị vướng nắp chữ T / giá kẹp / tấm nổi thì xuống ngay dưới đáy món khi dưới trống (hoặc ngược lại) */
        for (let i = -8; i <= 8; i++) { const dx = cxH + (i * q.w) / 8; thu.push([diem(dx, dyOpp), dx, dyOpp]); }
      }
    }
    thu.sort((a, b) => a[0] - b[0]);
    for (const [, dx, dy] of thu) { const r = { ...r0, x: r0.x + dx, y: r0.y + dy }; if (ok(r)) { nho.set(id, r); return r; } }
    if (q.phu) return null; /* chip phụ hết chỗ gần: ẩn (khung hẹp) */
    /* chip chính hết chỗ gần: mở rộng vùng tìm (có nét gióng chỉ về món) */
    const xa2 = []; for (let i = -12; i <= 12; i++) for (let j = -10; j <= 10; j++) { if (Math.abs(i) <= 4 && Math.abs(j) <= 3) continue; const dx = i * sx, dy = j * sy; xa2.push([diem(dx, dy), dx, dy]); }
    xa2.sort((a, b) => a[0] - b[0]);
    for (const [, dx, dy] of xa2) { const r = { ...r0, x: r0.x + dx, y: r0.y + dy }; if (ok(r)) { nho.set(id, r); return r; } }
    if (maxHang > 0) {
      if (okR(r0, null, true)) return r0;
      for (const [, dx, dy] of thu) { const r = { ...r0, x: r0.x + dx, y: r0.y + dy }; if (okR(r, null, true)) { nho.set(id, r); return r; } }
    }
    return r0; /* chip chính hết chỗ: giữ chỗ muốn đặt, bộ kiểm sẽ báo để sửa bố cục */
  }
  function ve(r, q) {
    const c = ctx(), sz = co(), cx = r.x + r.w / 2, cy = r.y + r.h / 2, H = q.hop;
    /* có hộp món (04/12): nét gióng chỉ vào điểm gần nhất trên mép món phía chip khai (không chỉ vào chỗ trống chip từng muốn đặt); q.moc là hàm hoặc toạ độ theo vị trí thật của chip r */
    const mocD = typeof q.moc === 'function' ? q.moc(r) : q.moc;
    const [mx, my] = mocD || (H ? [Math.max(H[0], Math.min(cx, H[2])), r.y >= H[3] - 1 ? H[3] : r.y + r.h <= H[1] + 1 ? H[1] : (q.huong < 0 ? H[1] : H[3])] : [q.x, q.y]);
    if (q.luonMoc || (mocD ? Math.hypot(cx - mocD[0], Math.max(0, r.y - mocD[1], mocD[1] - (r.y + r.h))) > Math.max(7, q.h * 0.45) : Math.hypot(cx - q.x, cy - q.y) > q.h * 1.15)) { /* nét gióng: từ mép chip gần nhất về điểm neo */
      const ex = Math.max(r.x, Math.min(mx, r.x + r.w)), ey = Math.max(r.y, Math.min(my, r.y + r.h));
      c.save(); c.strokeStyle = 'rgba(70,78,92,0.85)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(ex, ey); c.lineTo(mx, my); c.stroke(); c.beginPath(); c.arc(mx, my, 2, 0, 6.2832); c.fillStyle = 'rgba(93,102,117,0.85)'; c.fill(); c.restore(); }
    const dong = String(q.s).split('\n');
    c.beginPath(); c.roundRect(r.x, r.y, r.w, r.h, Math.min(r.h / 2, sz * 0.78)); c.fillStyle = NHAN.bg; c.fill(); c.strokeStyle = q.line; c.lineWidth = q.line === NHAN.line ? 1 : 1.6; c.stroke();
    c.font = `${NHAN.weight} ${sz}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = NHAN.ink; dong.forEach((d, i) => c.fillText(d, cx, cy + 0.5 + (i - (dong.length - 1) / 2) * sz * 1.2));
  }
  /* xa(): xếp và vẽ các chip đã ghi tới lúc này (cảnh có lớp phủ lên trên, như kính soi phóng to, thì vẽ chip của cảnh TRƯỚC lớp phủ); chỗ đã xếp vẫn tính cho chip sau */
  const ngoaiKhung = (q) => { const [x0, y0, x1, y1] = vungDung(); if (!q.dich && (q.x - q.w / 2 < x0 || q.x + q.w / 2 > x1 || q.y - q.h / 2 < y0 || q.y + q.h / 2 > y1)) return true; /* chip đứng yên không dời vào được: mép khung cắt thì ẩn */ const moc0 = typeof q.moc === 'function' ? q.moc({ x: q.x - q.w / 2, y: q.y - q.h / 2, w: q.w, h: q.h }) : q.moc, [mx, my] = moc0 || [q.x, q.y], m = q.h; return mx < x0 - m || mx > x1 + m || my < y0 - m || my > y1 + m; }; /* điểm muốn đặt chip (sát món) ra ngoài khung quá một bậc chip: món đã khuất. Không xét hộp món: hộp to (ba lò, ống nối) còn lấn vào khung một chút thì chip vẫn bị kéo xa */
  function xa() {
    const phong = !!(anNgoai && anNgoai()), dot = phong ? cho.filter((q) => !ngoaiKhung(q)) : cho; cho = []; const lopNay = lop; lop += 1;
    dot.filter((q) => !q.dich).forEach((q) => { q.r = { ...xep(q), lop: lopNay, day }; nhan.push(q.r); }); /* chip đứng yên giữ chỗ trước */
    /* gon: { s, x, y } = bản XUỐNG DÒNG của chip (04/12). Bản một dòng không đặt được gần món (xa hộp món hơn một bậc chip, đúng ngưỡng B4) thì thử bản hai dòng, gần món hơn thì dùng */
    const xaHop = (r, H) => (r ? Math.hypot(Math.max(0, H[0] - (r.x + r.w), r.x - H[2]), Math.max(0, H[1] - (r.y + r.h), r.y - H[3])) : Infinity);
    const xong = []; /* xếp hết chip của lượt rồi mới vẽ: chip đã xếp còn nhường chỗ được (E33) */
    dot.forEach((q0) => { let q = q0; if (q.dich) { q.r = xep(q);
      const doi = (r, qq) => !r || Math.abs(r.x - (qq.x - qq.w / 2)) > 1 || Math.abs(r.y - (qq.y - qq.h / 2)) > 1; /* chip không nằm đúng chỗ muốn đặt */
      if (q.gon && q.hop && doi(q.r, q)) { const q2 = { ...q, ...q.gon, ...chipDo(q.gon.s), gon: null }, r2 = xep(q2); /* bản một dòng phải dời: bản hai dòng vừa ĐÚNG chỗ, hoặc gần món hơn (một dòng đã xa quá một bậc chip), thì dùng bản hai dòng */
        if (r2 && (!doi(r2, q2) || (xaHop(q.r, q.hop) > q.h && xaHop(r2, q.hop) < xaHop(q.r, q.hop)))) { q = q2; q.r = r2; } }
      if (nhuong && q.r && q.hop && xaHop(q.r, q.hop) > q.h) { const ban = xong.filter((m) => m.dich && m.hop && m.r && m.r.lop === lopNay), r3 = xinCho(q, ban, xaHop);
        if (r3) q.r = r3; else if (q.gon) { const q2 = { ...q, ...q.gon, ...chipDo(q.gon.s), gon: null }, r4 = xinCho(q2, ban, xaHop); if (r4) { q = q2; q.r = r4; } } } /* bản một dòng không xin được chỗ: thử bản hai dòng (hẹp hơn) */
      if (phong && q.r && !okR(q.r)) return; /* 3b.8: khung đang thấy không còn chỗ (đang phóng, dời khung) thì ẩn, không để chip ra ngoài khung */
      if (!q.r) { an.push(q.s); return; } q.r = { ...q.r, lop: lopNay, day }; nhan.push(q.r); } xong.push(q); });
    xong.forEach((q) => ve(q.r, q));
  }
  /* E33 XIN CHỖ (05/12, đợt 05 CHEM11-03 bàn pha ở 850): hai cốc đứng sát nhau, chip cốc phải đụng chậu rửa nên bị đẩy lên một hàng (cách cốc 33 px > 1 bậc chip, B4),
     trong khi chip cốc trái còn chỗ nhích ra ngoài. Chip đã xa món hơn một bậc chip thì thử các chỗ GẦN MÓN của nó (≤ 1 bậc chip) chỉ vướng ĐÚNG MỘT chip cùng lượt;
     chip vướng đó xếp lại với chỗ mới đã bị chiếm, vẫn gần món của nó (≤ 1 bậc chip) thì nhường. Không được thì giữ như cũ. Luật chung bộ nhãn, không riêng bài nào */
  function xinCho(q, ban, xaHop) {
    const H = q.hop, kk = kkOf(), x0 = q.x - q.w / 2, y0 = q.y - q.h / 2, gan = [];
    /* chỗ gần: cách hộp món ≤ 0,9 bậc chip, TÂM CHIP NẰM TRÊN CHÍNH MÓN của nó (người xem gắn chip với món theo tâm; chip lệch hẳn sang món bên cạnh là đọc nhầm) */
    const pad = 3 * (S.dpr || 1), ys = [y0 - (q.h + 3), y0, y0 + (q.h + 3), ...(q.khongLat ? [] : [q.huong < 0 ? H[3] + pad : H[1] - q.h - pad])];
    for (let x = H[0] - q.w / 2; x <= H[2] - q.w / 2; x += 2) for (const yy of ys) { const r = { s: q.s, x, y: yy, w: q.w, h: q.h, xMin: q.xMin, xMax: q.xMax }; if (xaHop(r, H) <= q.h * 0.9) gan.push([xaHop(r, H) + 0.05 * Math.hypot(x - x0, r.y - y0), r]); }
    gan.sort((a, b) => a[0] - b[0]);
    const no = (r, them = 0) => ({ x: r.x - kk - them, y: r.y - kk - them, w: r.w + 2 * (kk + them), h: r.h + 2 * (kk + them) }); /* them: chừa thêm 1 px giữa hai chip vừa đổi chỗ, không sát đúng ngưỡng khe */
    for (const [, r] of gan) {
      const vuong = ban.filter((m) => giao(no(r), m.r)); if (vuong.length !== 1) continue;
      const m = vuong[0]; if (!okR(r, m.r) || nhan.some((n) => n !== m.r && (n.lop || 0) >= day && giao(no(r, 1), n))) continue; /* khe thêm chỉ giữa chip với chip */
      const i = nhan.indexOf(m.r); if (i < 0) continue;
      const cu = m.r; nhan[i] = { ...r, lop: cu.lop, day: cu.day }; /* chỗ mới của q chiếm trước, m xếp lại */
      const rm = xep(m);
      if (rm && xaHop(rm, m.hop) <= m.h * 0.9 && !giao(no(rm, 1), r)) { m.r = { ...rm, lop: cu.lop, day: cu.day }; nhan[i] = m.r; return r; }
      nhan[i] = cu;
    }
    return null;
  }
  function ghi(ten) {
    xa();
    const g = (window.__kiemChuCanh = window.__kiemChuCanh || {}); g[ten] = { vat: vat.slice(), nhan: nhan.slice(), bien: vungDung(), an: an.slice() };
    if (!window.__kiemChu) window.__kiemChu = () => Object.fromEntries(Object.entries(window.__kiemChuCanh).map(([t, v]) => [t, kiem(v)]));
    if (!window.__chuAn) window.__chuAn = () => Object.fromEntries(Object.entries(window.__kiemChuCanh).map(([t, v]) => [t, v.an])); /* chip phụ đang ẩn vì chật */
  }
  return { chip, chipDo, anh, vung, batDau, xa, phuLen, ghi };
}

function giao(a, b) { const x0 = Math.max(a.x, b.x), x1 = Math.min(a.x + a.w, b.x + b.w), y0 = Math.max(a.y, b.y), y1 = Math.min(a.y + a.h, b.y + b.h); return x1 - x0 > TOL && y1 - y0 > TOL ? [x0, x1, y0, y1] : null; }
function de(n, v) {
  const g = giao(n, v); if (!g) return false; if (!v.prof) return true;
  const [x0, x1, y0, y1] = g;
  return v.prof.some(([py, a, b]) => { const yy = v.y + (py - v.T) * v.k; if (yy < y0 - 2 || yy > y1 + 2) return false; const xa = v.x + (a - v.L) * v.k, xb = v.x + (b - v.L) * v.k; return Math.min(xb, x1) - Math.max(xa, x0) > TOL; });
}
function kiem({ vat, nhan, bien: [bx0, by0, bx1, by1] }) {
  const loi = [];
  nhan.forEach((n, i) => {
    vat.forEach((v) => { if (!(v.khung && n.yen) && !((v.lop || 0) > (n.lop || 0)) && !((v.lop || 0) < (n.day || 0)) && de(n, v)) loi.push(`"${n.s}" đè ${v.ten}`); }); /* vật của lớp phủ vẽ sau chip thì che chip, không phải chip đè vật */
    nhan.slice(i + 1).forEach((m) => { if ((m.lop || 0) >= (n.day || 0) && (n.lop || 0) >= (m.day || 0) && giao(n, m)) loi.push(`"${n.s}" chạm "${m.s}"`); });
    if (n.x < bx0 || n.y < by0 || n.x + n.w > bx1 || n.y + n.h > by1) loi.push(`"${n.s}" ra ngoài cảnh`);
  });
  return loi;
}
