/* Hoạt động của hệ truyền lực: hộp số ba trục 5 số tiến, 1 số lùi và bộ vi sai. Thuần: cùng (u, thamSo) thì cùng kết quả, không đọc thời gian, không nhớ trạng thái trước.
   u = góc quay của trục sơ cấp (độ). thamSo = { so, vong, lai, chuyen?: { so: { tu, p } }, pha?: { ra, lech } }.
   `pha` là góc trục thứ cấp và góc lệch của bộ vi sai do bộ máy cộng dồn (tienPha) để đổi số, đổi hướng lái không làm trục nhảy góc; thiếu thì tính thẳng từ u (phaTai).
   Mọi tỉ số tính từ số răng trong vat.json, cùng tệp mà tập lệnh dựng hình đọc. */
const RAD = Math.PI / 180, V_RANG = 12; /* then hoa ống trượt 30 răng: lệch 12° thì lại khớp */
const kep = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const muot = (x) => { const t = kep(x); return t * t * (3 - 2 * t); };
const tron = (a, b, k) => a + (b - a) * k;
/* quay quanh trục toạ độ, và ghép hai phép quay (b trước, a sau) */
const qX = (g) => [Math.sin(g / 2), 0, 0, Math.cos(g / 2)], qY = (g) => [0, Math.sin(g / 2), 0, Math.cos(g / 2)], qZ = (g) => [0, 0, Math.sin(g / 2), Math.cos(g / 2)];
const nhan = ([ax, ay, az, aw], [bx, by, bz, bw]) => [aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx, aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz];

/* tay số → ống trượt nào, trượt về đâu (+1: ra sau), bánh răng nào được khoá */
const GAI = { 1: ['12', 1, 'br_so_1'], 2: ['12', -1, 'br_so_2'], 3: ['34', 1, 'br_so_3'], 4: ['34', -1, null], 5: ['5r', 1, 'br_so_5'], R: ['5r', -1, 'br_so_lui'] };
export const TEN_SO = { N: 'Số 0', 1: 'Số 1', 2: 'Số 2', 3: 'Số 3', 4: 'Số 4', 5: 'Số 5', R: 'Số lùi' };

export function taoHoatDong(vat) {
  const T = vat.thong_so, R = T.rang, giaiDoan = vat.hoat_dong.giai_doan;
  /* ---- tỉ số từ số răng ---- */
  const vao = R.vao[1] / R.vao[0], quaTG = ([biDan, dan]) => vao * biDan / dan;
  const tiSo = { 1: quaTG(R.so_1), 2: quaTG(R.so_2), 3: quaTG(R.so_3), 4: 1, 5: quaTG(R.so_5), R: -vao * R.so_lui[0] / R.so_lui[2] }; /* âm: quay ngược */
  const tlc = R.truyen_luc_chinh[1] / R.truyen_luc_chinh[0], kVT = R.vi_sai.ban_truc / R.vi_sai.ve_tinh;
  const mac = Object.fromEntries(vat.tham_so.map((t) => [t.id, t.mac_dinh]));
  const tocRa = (so) => (so === 'N' ? 0 : 1 / tiSo[so]); /* góc trục thứ cấp quay khi trục sơ cấp quay một đơn vị */
  const cua = (lai) => T.vet_banh_m / (2 * T.ban_kinh_cua_nho_nhat_m) * lai / 100; /* hai bánh lệch bao nhiêu phần của tốc độ vỏ vi sai; âm: rẽ trái, bánh trái chậm */
  const banKinhCua = (lai) => (lai ? T.ban_kinh_cua_nho_nhat_m / (Math.abs(lai) / 100) : Infinity);

  /* ---- chuyển số: p 0 → 1. Li hợp cắt, ống cũ rời · đồng tốc · ống mới khoá, li hợp đóng ---- */
  function luc(th) {
    const c = th.chuyen?.so; if (!c || c.p >= 1 || c.tu === th.so) return { so: th.so, tu: th.so, p: 1, roi: 1, gan: 1, dong: 1, cat: 0, truyen: th.so === 'N' ? 0 : 1 };
    const p = kep(c.p);
    return { so: th.so, tu: c.tu, p, roi: 1 - muot((p - 0.08) / 0.27), gan: muot((p - 0.65) / 0.2), dong: muot((p - 0.35) / 0.3), cat: Math.min(muot(p / 0.12), 1 - muot((p - 0.86) / 0.14)), truyen: th.so === 'N' ? 0 : kep((p - 0.7) / 0.3) };
  }
  const tocLuc = (L) => (L.p >= 1 ? tocRa(L.so) : tron(tocRa(L.tu), L.so === 'N' ? 0 : tocRa(L.so), L.dong));

  const phaTai = (u, th) => { const ra = u * tocRa(th.so); return { ra, lech: ra / tlc * cua(th.lai) }; };
  /* cộng dồn một bước nhỏ du; lúc đồng tốc chỉnh trục thứ cấp thêm tối đa nửa răng để rãnh ống trượt đón đúng răng vấu */
  function tienPha(pha, u, du, th0) {
    const th = { ...mac, ...th0 }, L = luc(th), x = du * tocLuc(L); let ra = pha.ra + x;
    if (L.so !== 'N' && (L.p >= 1 || L.dong > 0)) { const e = ra - u * tocRa(L.so), du12 = e - Math.round(e / V_RANG) * V_RANG; ra -= du12 * (L.p >= 0.65 ? 1 : L.dong ** 3); }
    return { ra, lech: pha.lech + (ra - pha.ra) / tlc * cua(th.lai) };
  }

  /* ---- đường truyền lực của từng tay số, từ đầu vào tới bánh xe ---- */
  const DAU = ['banh_da', 'nap_li_hop', 'dia_ep', 'dia_ma_sat', 'truc_so_cap'];
  const CUOI = ['truc_thu_cap', 'khop_truoc', 'truc_cac_dang', 'khop_sau', 'qua_dua', 'vanh_chau', 'vo_vi_sai', 'truc_ve_tinh', ['ve_tinh_1', 've_tinh_2'], ['br_ban_truc_trai', 'br_ban_truc_phai'], ['ban_truc_trai', 'ban_truc_phai'], ['banh_xe_trai', 'banh_xe_phai']];
  const duongLuc = (so) => { if (so === 'N') return []; const [k, , br] = GAI[so]; return [...DAU, ...(br ? ['truc_trung_gian', ...(so === 'R' ? ['br_lui_trung_gian'] : []), br] : []), `ong_truot_${k}`, `dong_toc_${k}`, ...CUOI]; };
  const DUONG = Object.fromEntries(Object.keys(TEN_SO).map((s) => [s, duongLuc(s)]));

  const kyCua = giaiDoan.findIndex((g) => g.dat.lai), kySo = Object.fromEntries(giaiDoan.map((g, i) => [g.dat.so, i]).reverse());
  giaiDoan.forEach((g, i) => { if (!g.dat.lai) kySo[g.dat.so] = i; });

  function trangThai(u, th0 = {}) {
    const th = { ...mac, ...th0 }, L = luc(th), { ra, lech } = th.pha ?? phaTai(u, th), a = u * RAD, b = ra * RAD, phi = b / tlc, d = lech * RAD;
    const manh = {}, quay = (g, ...ds) => ds.forEach((id) => { manh[id] = { quay: g }; });
    /* li hợp và trục vào; cắt li hợp thì đĩa ép lùi ra, ổ bi tì ép vào lò xo màng */
    quay(a, 'banh_da', 'nap_li_hop', 'dia_ep', 'dia_ma_sat', 'truc_so_cap');
    manh.dia_ep.dich = [T.li_hop_nha * L.cat, 0, 0]; manh.dia_ma_sat.dich = [T.li_hop_nha / 2 * L.cat, 0, 0]; manh.o_bi_ti = { dich: [-3 * L.cat, 0, 0] };
    /* các cặp luôn ăn khớp nên luôn quay */
    quay(-a / vao, 'truc_trung_gian'); quay(a / vao * R.so_lui[2] / R.so_lui[1], 'br_lui_trung_gian');
    for (const s of ['1', '2', '3', '5', 'R']) quay(a / tiSo[s], GAI[s][2]);
    quay(b, 'truc_thu_cap', 'dong_toc_12', 'dong_toc_34', 'dong_toc_5r', 'ong_truot_12', 'ong_truot_34', 'ong_truot_5r', 'khop_truoc', 'truc_cac_dang', 'khop_sau', 'qua_dua');
    /* ống trượt, càng gạt, cần số */
    const x = { 12: 0, 34: 0, '5r': 0 }, H = T.hanh_trinh_ong_truot, KHE = { 12: -T.can_so.khe, 34: 0, '5r': T.can_so.khe };
    if (L.p < 1 && L.tu !== 'N') x[GAI[L.tu][0]] += GAI[L.tu][1] * H * L.roi;
    if (L.so !== 'N') x[GAI[L.so][0]] += GAI[L.so][1] * H * (L.p < 1 ? L.gan : 1);
    for (const k in x) { manh[`ong_truot_${k}`].dich = [x[k], 0, 0]; manh[`cang_gat_${k}`] = { dich: [x[k], 0, 0] }; }
    const khe = (s) => (s === 'N' ? 0 : KHE[GAI[s][0]]), z = L.p < 1 ? tron(khe(L.tu), khe(L.so), L.dong) : khe(L.so), day = x[12] + x[34] + x['5r'];
    manh.can_so = { q: nhan(qX(-Math.asin(z / T.can_so.tay_don)), qZ(Math.asin(day / T.can_so.tay_don))) };
    /* cầu sau: vỏ vi sai quay theo vành chậu; hai bánh lệch nhau ±d thì vệ tinh tự quay */
    const vo = qZ(phi); for (const id of ['vanh_chau', 'vo_vi_sai', 'truc_ve_tinh']) manh[id] = { q: vo };
    manh.ve_tinh_1 = { q: nhan(vo, qY(-d * kVT)) }; manh.ve_tinh_2 = { q: nhan(vo, qY(d * kVT)) };
    for (const [ben, s] of [['trai', 1], ['phai', -1]]) { const q = qZ(phi + s * d); for (const id of ['br_ban_truc_', 'ban_truc_', 'banh_xe_']) manh[id + ben] = { q }; }
    /* lực sáng dần từ đầu vào tới bánh xe; li hợp cắt thì tắt */
    const duong = DUONG[L.so]; let nhanh = 0;
    if (L.truyen > 0) duong.forEach((x2, i) => { const k = muot((L.truyen * 1.25 - i / duong.length) / 0.2); if (k > 0) nhanh = i + 1; for (const id of [].concat(x2)) (manh[id] ??= {}).luc = k; });
    else if (L.p < 0.12 && L.tu !== 'N') DUONG[L.tu].forEach((x2) => { for (const id of [].concat(x2)) (manh[id] ??= {}).luc = 1 - L.cat; });

    /* số đo */
    const co = L.so !== 'N', on = L.p >= 1, toc = th.vong * tocLuc(L), M = co && on ? T.momen_vao * Math.abs(tiSo[L.so]) : 0, xe = toc / tlc, k = cua(th.lai), chia = (v) => (Math.abs(v) < 0.5 ? 0 : v);
    const ben = (s) => (!k || !toc ? 'quay bằng nhau' : k * s > 0 ? 'quay nhanh hơn' : 'quay chậm hơn');
    const so = {
      tay_so: TEN_SO[L.so], tay_so_id: L.so, ti_so_hop: co ? Math.abs(tiSo[L.so]) : '–', ti_so_chung: co ? Math.abs(tiSo[L.so]) * tlc : '–',
      vong_vao: th.vong, vong_thu_cap: chia(toc), momen_thu_cap: M, banh_trai: chia(xe * (1 + k)), banh_phai: chia(xe * (1 - k)), vong_ve_tinh: chia(Math.abs(xe * k * kVT)),
      huong_xe: !toc ? 'đứng yên' : toc > 0 ? 'tiến' : 'lùi', vo_vi_sai: xe, li_hop: 1 - L.cat,
      ct_trai: k ? `Bên trái ${ben(1)}` : 'Hai bên quay bằng nhau', ct_phai: k ? `Bên phải ${ben(-1)}` : '', ct_ve_tinh: k && toc ? 'Bánh răng vệ tinh tự quay' : 'Vệ tinh đứng yên so với vỏ',
    };
    return { u, ky: Math.abs(th.lai) >= 40 && co ? kyCua : kySo[L.so], manh, so, gai: L.so, truyen: L.truyen, toi: nhanh, x };
  }

  /* đồ thị hai cột: mô-men và tốc độ trục thứ cấp ở từng tay số, theo vòng tua đang đặt */
  const hangDoThi = (th) => vat.do_thi.hang.map((h) => ({ id: h.id, momen: T.momen_vao * Math.abs(tiSo[h.id]), vong: th.vong / Math.abs(tiSo[h.id]) }));
  const chuTham = (id, v) => (id === 'lai' ? (v ? `${v < 0 ? 'Trái' : 'Phải'} ${banKinhCua(v).toLocaleString('vi-VN', { maximumFractionDigits: banKinhCua(v) < 10 ? 1 : 0 })} m` : 'Thẳng') : null);
  return { trangThai, phaTai, tienPha, hangDoThi, chuTham, tiSo, tlc, kVT, cua, banKinhCua, duongLuc: (s) => DUONG[s].flat(), GAI };
}
