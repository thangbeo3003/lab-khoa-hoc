// BÀN THỬ ĐỘNG TÁC HỌ ĐỢT 07 (06/12/2026; FINAL_DANG_BAN 7b G3, G4, G5; 7b.1; 7b.2). Phép thử lâu dài: giáo án có `steps` dùng ĐỦ động tác của họ
// (light, sample, flame, clean, view, lower, assemble, vent, drain, shake phễu chiết, warm tại chỗ, drop kim loại nổi) trên ba bàn dựng từ khuôn trạm (kit/khuon_ban.js),
// và KỊCH BẢN từng việc kèm điều kiện đạt. Trang kiem/thu_ho07.html chạy kịch bản ở 2D hoặc 3D bằng đúng bộ máy của bài (flat/labset2d.js, kit/labset.js), ghi window.__ketQua.
// Ca phải bị chặn hoặc cảnh báo (luật chung kit/ho_07_chung.js): đốt khi đèn tắt, mang đèn đang cháy, hạ muôi khi chất chưa cháy, lắp sai thứ tự, đun khi chưa mở nước sinh hàn,
// khoá nước khi bộ còn nóng (chặn); nhúng mẫu mới khi dây chưa rửa, lắc phễu chưa xả áp (không chặn, có chip). Điều kiện đạt chỉ dùng số trong kịch bản (không hạ ngưỡng cho qua).
// Chú thích chèn giữa dòng dùng /* */.
import { KE, SINK, WASH, WASTE, rinse, banNgonLua, banLapBo } from '../src/kit/khuon_ban.js';

const ids = (items) => items.map((it) => it.id);
const XEM = (items) => ({ id: 'xem', role: 'prepare', optional: true, verb: 'none', label: 'Xem cả bàn', items: ids(items) }); /* chỉ để máy quay 3D vừa mọi món; không chạy */
const CHO = { id: 'cho', role: 'prepare', optional: true, repeat: true, verb: 'none', label: 'Chờ' }; /* việc rỗng: kịch bản đo sau một lúc (giua) */

/* ---------- G3: ngọn lửa (dây Pt, kính quang phổ, kính cobalt, muôi đốt, bình thu khí) ---------- */
const ITEMS_NL = [
  KE, ...banNgonLua({ x: 0, muoi: true }),
  { id: 'nacl', kind: 'bottle', at: [-2.9, -0.85], opts: { title: 'NaCl', sub: 'mẫu', name: 'Sodium chloride' }, tag: 'NaCl', lop: 'sau', tram: 'mau' },
  { id: 'kcl', kind: 'bottle', at: [-2.2, -0.85], opts: { title: 'KCl', sub: 'mẫu', name: 'Potassium chloride' }, tag: 'KCl', lop: 'sau', tram: 'mau' },
  { id: 'luuhuynh', kind: 'jar', at: [-1.5, -0.85], opts: { title: 'S', sub: 'bột', name: 'Sulfur' }, tag: 'S · bột', lop: 'sau', tram: 'mau' },
  SINK, WASH, WASTE,
];
/* màu lửa, vạch phổ: minh hoạ của bàn thử (bai_tu_dat); bài thật lấy số từ đề */
const STEPS_NL = [
  XEM(ITEMS_NL),
  { id: 'dot_tat', role: 'prepare', optional: true, repeat: true, verb: 'flame', item: 'day', tool: 'den', color: '#ffb300', label: 'Đốt dây khi đèn còn tắt (thử G3.5)' },
  { id: 'chau', role: 'prepare', verb: 'light', item: 'den', on: true, label: 'Châm đèn khí' },
  { id: 'mang', role: 'prepare', optional: true, repeat: true, verb: 'move', item: 'den', label: 'Mang đèn đang cháy đi (thử G3.5)' },
  { id: 'nhung1', role: 'prepare', verb: 'sample', item: 'day', from: 'nacl', color: '#f4f1e6', label: 'Nhúng dây Pt vào NaCl' },
  { id: 'dot1', role: 'prepare', verb: 'flame', item: 'day', tool: 'den', color: '#ffb300', dur: 2, label: 'Đốt dây trong lửa' },
  { id: 'soi1', role: 'prepare', verb: 'view', item: 'kqp', tool: 'den', vach: [589], dur: 2, label: 'Soi lửa qua kính quang phổ' },
  { id: 'nhung2', role: 'prepare', verb: 'sample', item: 'day', from: 'kcl', label: 'Nhúng dây vào KCl (chưa rửa dây)' },
  { id: 'dot2', role: 'prepare', verb: 'flame', item: 'day', tool: 'den', color: '#c38cff', dur: 2, label: 'Đốt dây: lửa tím lẫn vàng' },
  { id: 'soi2', role: 'prepare', verb: 'view', item: 'kco', tool: 'den', color: (B) => (B.dayChuaRua('day') ? '#a889ff' : '#b07cff'), dur: 2, label: 'Soi lửa qua kính cobalt' },
  { id: 'rua', role: 'prepare', verb: 'clean', item: 'day', tool: 'den', from: 'cocHCl', dur: 2, label: 'Rửa dây: nhúng HCl rồi đốt' },
  { id: 'xuc', role: 'prepare', verb: 'sample', item: 'muoi', from: 'luuhuynh', powderHex: '#ebd234', label: 'Xúc S vào muôi' },
  { id: 'ha_som', role: 'prepare', optional: true, repeat: true, verb: 'lower', item: 'muoi', into: ['binhKhi'], label: 'Hạ muôi khi S chưa cháy (thử)' },
  { id: 'dotS', role: 'prepare', verb: 'flame', item: 'muoi', tool: 'den', color: '#6f8cff', melt: '#b87b1e', dur: 2, label: 'Đốt S trên muôi' },
  { id: 'ha', role: 'prepare', verb: 'lower', item: 'muoi', into: ['binhKhi'], color: '#6f8cff', tam: () => 1, label: 'Hạ muôi vào bình thu khí' },
  { id: 'tat', role: 'prepare', verb: 'light', item: 'den', on: false, label: 'Tắt đèn khí' },
  CHO,
];

/* ---------- G4: bộ lắp (bình cất trên bếp, sinh hàn, bình hứng) và phễu chiết ---------- */
const ITEMS_LB = [...banLapBo({ x: -0.8, chiet: true }), SINK, WASH, WASTE];
const STEPS_LB = [
  XEM(ITEMS_LB),
  { id: 'lap_sh', role: 'prepare', verb: 'assemble', item: 'sinhHan', to: 'binhCat', label: 'Lắp sinh hàn vào nhánh bình cất' },
  { id: 'lap_hung', role: 'prepare', verb: 'assemble', item: 'binhHung', to: 'sinhHan', needs: ['lap_sh'], label: 'Đặt bình hứng dưới đầu ra sinh hàn' },
  { id: 'dun_som', role: 'prepare', optional: true, repeat: true, verb: 'warm', item: 'bep', vessel: 'binhCat', temp: 90, label: 'Đun khi chưa mở nước (thử G4.3)' },
  { id: 'mo_nuoc', role: 'prepare', verb: 'press', item: 'sinhHan', label: 'Mở nước sinh hàn', apply: (B) => B.nuoc('sinhHan', true) },
  { id: 'dun', role: 'prepare', verb: 'warm', item: 'bep', vessel: 'binhCat', temp: 90, label: 'Đun bình cất', apply: (B) => B.ngung('sinhHan', 0.7, '#e6eef2') },
  { id: 'khoa_nong', role: 'prepare', optional: true, repeat: true, verb: 'press', item: 'sinhHan', label: 'Khoá nước khi bộ còn nóng (thử G4.3)' },
  { id: 'lac', role: 'prepare', verb: 'shake', item: 'pheu', dur: 1.5, label: 'Lắc phễu chiết' },
  { id: 'xa_ap', role: 'prepare', verb: 'vent', item: 'pheu', label: 'Dốc ngược phễu, mở khoá xả áp' },
  { id: 'chiet', role: 'prepare', verb: 'drain', item: 'pheu', into: ['cocHung'], label: 'Xả lớp dưới vào cốc hứng' },
];

/* ---------- G5: kim loại nổi (Na trên chậu nước, Mg chìm trong cốc) + lửa ở đầu nhánh vuốt nhọn (11-32) ---------- */
const ITEMS_G5 = [
  { id: 'chau', kind: 'trough', at: [-1.4, 0.05], opts: { cap: 500 }, tag: 'Chậu nước', lop: 'giua', tram: 'g5' },
  { id: 'coc', kind: 'beaker', at: [0.1, 0.05], opts: { vessel: true, cap: 250, h: 0.9, fill: 0, khoi: true }, tag: 'Cốc nước', lop: 'giua', tram: 'g5' },
  { id: 'diaNa', kind: 'dish', at: [-1.8, 1.3], opts: { chem: 'Na', n: 1 }, tag: 'Na', lop: 'truoc' },
  { id: 'diaMg', kind: 'dish', at: [-0.6, 1.3], opts: { chem: 'Mg', n: 1 }, tag: 'Mg', lop: 'truoc' },
  ...banLapBo({ x: 1.6, voiNhon: true, solid: 'carbide_lumps', bep: false, sinhHan: false, chiet: false }),
  { id: 'denCon', kind: 'lamp', at: [2.9, 1.45], tag: 'Đèn cồn', lop: 'truoc' },
  SINK, WASH, WASTE,
];
const STEPS_G5 = [
  XEM(ITEMS_G5),
  { id: 'tha_na', role: 'prepare', verb: 'drop', pieces: [['diaNa', 'chau']], solid: { chem: 'Na' }, label: 'Thả mẩu Na vào chậu nước' },
  { id: 'tha_mg', role: 'prepare', verb: 'drop', pieces: [['diaMg', 'coc']], solid: { chem: 'Mg' }, label: 'Thả Mg vào cốc nước' },
  { id: 'dot_khi', role: 'prepare', verb: 'light', item: 'denCon', to: 'binhCat', on: true, color: '#ffd23a', muoi: '#2a2a2e', label: 'Châm khí ở đầu nhánh vuốt nhọn' },
  { id: 'tat_khi', role: 'prepare', verb: 'light', item: 'denCon', to: 'binhCat', on: false, label: 'Tắt đèn, tắt lửa đầu nhánh' },
];

export const BAN_THU = [
  { id: 'ngonlua', name: 'Ngọn lửa', items: ITEMS_NL, steps: STEPS_NL, rinse: rinse(100), init(B) { const v = B.vessel; if (v.cocHCl) v.cocHCl.setFill(v.cocHCl.fillOf(50)); } },
  { id: 'lapbo', name: 'Bộ lắp, phễu chiết', items: ITEMS_LB, steps: STEPS_LB, init(B) { const v = B.vessel; if (v.binhCat) { v.binhCat.setFill(v.binhCat.fillOf(120)); v.binhCat.tint('#c98a3a', 0.5); } if (v.pheu) { v.pheu.setFill(v.pheu.fillOf(80)); v.pheu.look('#f2c14e', 0.6); v.pheu.layer(0.45, '#e8eef2', 0.4); } } },
  { id: 'g5b', name: 'Kim loại nổi, lửa đầu ống', items: ITEMS_G5, steps: STEPS_G5, init(B) { const v = B.vessel; if (v.chau) v.chau.setFill(v.chau.fillOf(380)); if (v.coc) v.coc.setFill(v.coc.fillOf(150)); if (v.binhCat) v.binhCat.setFill(v.binhCat.fillOf(25)); } },
];

export const DECL_THU = {
  id: 'thu_ho07', grade: 'Thử', layout: 'full', title: 'Bàn thử động tác họ đợt 07',
  mode3d: { overview: { target: [0, 2.5, -3.5], w: 29.0, h: 19.0, el: 23, az: 0, fov: 40, maxDist: 80, cy: 0.5 } },
  benches: BAN_THU.map((b, i) => ({ id: b.id, name: b.name, short: b.name, at: [-30 + i * 15, -5.9], view: { target: [0, 1.05, 0.25], w: 8.0, h: 2.8, el: 25, az: -4 }, closeup: true, items: b.items, init: b.init, steps: b.steps, ...(b.rinse ? { rinse: b.rinse } : {}) })),
};

/* ---------- KỊCH BẢN: từng việc, kèm điều kiện đạt. H = bộ đo của trang (khác nhau 2D / 3D nhưng cùng tên, cùng đơn vị: cm, mL; y đi lên). ----------
   Mỗi mục: id (tên khung hình), s (id việc), k (lựa chọn), chan (re: việc phải BỊ CHẶN, lời nhắc khớp re), giua: { t, kiem } đo ở giây t của việc,
   theo: [[tên, (H, B) → đúng/sai]] soát MỌI nhịp trong lúc chạy việc, đạt nếu có lúc đúng; kiem(H, B, ctx) → [điều kiện…] đo khi việc xong */
const gan = (a, b, tol) => Math.abs(a - b) <= tol;
export const KICH = {
  ngonlua: [
    { id: 'dot_tat', s: 'dot_tat', chan: /đang tắt: châm đèn trước/, kiem: (H, B) => [['đèn vẫn tắt', !H.den(B, 'den'), H.den(B, 'den')], ['dây không rời chỗ', H.cach(B, 'day') < 0.1, H.cach(B, 'day')]] },
    { id: 'chau', s: 'chau', kiem: (H, B) => [['đèn cháy', H.den(B, 'den'), H.den(B, 'den')], ['chip "· lửa xanh"', /lửa xanh/.test(H.chip(B, 'den')), H.chip(B, 'den')]] },
    { id: 'mang', s: 'mang', chan: /đang cháy: tắt đèn trước khi mang đi/, kiem: (H, B) => [['đèn đứng yên', H.cach(B, 'den') < 0.1, H.cach(B, 'den')]] },
    { id: 'nhung1', s: 'nhung1', theo: [['có lúc đầu dây lọt miệng lọ NaCl, thấp hơn miệng', (H, B) => H.dauTrongLo(B, 'day', 'nacl')]],
      kiem: (H, B) => [['dây về chỗ, nằm', H.cach(B, 'day') < 0.1 && H.goc(B, 'day') < 0.01, H.cach(B, 'day')], ['lọ NaCl về kệ', H.cach(B, 'nacl') < 0.1, H.cach(B, 'nacl')], ['dây chưa bẩn', !H.ban(B, 'day'), H.ban(B, 'day')]] },
    { id: 'dot1', s: 'dot1', giua: { t: 1.6, kiem: (H, B) => [['đầu dây trong ngọn lửa (< 1,5 cm)', H.dauTrongLua(B, 'day', 'den') < 1.5, H.dauTrongLua(B, 'day', 'den')], ['lửa nhuộm vàng', (H.lua(B, 'den') || {}).hex === '#ffb300', H.lua(B, 'den')]] },
      kiem: (H, B) => [['lửa về màu gốc', !H.lua(B, 'den'), H.lua(B, 'den')], ['dây về chỗ', H.cach(B, 'day') < 0.1, H.cach(B, 'day')]] },
    { id: 'soi1', s: 'soi1', giua: { t: 2.4, kiem: (H, B) => [['khung phổ hiện, vạch 589', (H.khung() || {}).loai === 'pho' && (H.khung() || {}).vach === '589', H.khung()], ['kính chĩa vào lửa (tâm kính cách lửa < 12 cm)', H.cachLua(B, 'kqp', 'den') < 12, H.cachLua(B, 'kqp', 'den')], ['lửa vàng lúc soi', (H.lua(B, 'den') || {}).hex === '#ffb300', H.lua(B, 'den')]] },
      kiem: (H, B) => [['khung tắt', !H.khung(), H.khung()], ['kính về chỗ', H.cach(B, 'kqp') < 0.1, H.cach(B, 'kqp')], ['dây về chỗ', H.cach(B, 'day') < 0.1, H.cach(B, 'day')]] },
    { id: 'nhung2', s: 'nhung2', kiem: (H, B) => [['G3.4: dây chưa rửa (không chặn)', H.ban(B, 'day'), H.ban(B, 'day')], ['chip "· dây chưa rửa"', /dây chưa rửa/.test(H.chip(B, 'day')), H.chip(B, 'day')]] },
    { id: 'dot2', s: 'dot2', giua: { t: 1.6, kiem: (H, B) => [['lửa tím', (H.lua(B, 'den') || {}).hex === '#c38cff', H.lua(B, 'den')], ['G3.4: lẫn màu cũ (vàng)', (H.lua(B, 'den') || {}).lan === '#ffb300', H.lua(B, 'den')]] }, kiem: (H, B) => [['lửa về màu gốc', !H.lua(B, 'den'), H.lua(B, 'den')]] },
    { id: 'soi2', s: 'soi2', giua: { t: 2.4, kiem: (H, B) => [['khung cobalt hiện, màu theo hàm', (H.khung() || {}).loai === 'cobalt' && (H.khung() || {}).color === '#a889ff', H.khung()], ['kính chắn trước lửa (< 12 cm)', H.cachLua(B, 'kco', 'den') < 12, H.cachLua(B, 'kco', 'den')]] },
      kiem: (H, B) => [['khung tắt', !H.khung(), H.khung()], ['kính về chỗ', H.cach(B, 'kco') < 0.1, H.cach(B, 'kco')]] },
    { id: 'rua', s: 'rua', theo: [['có lúc đầu dây nhúng trong cốc HCl', (H, B) => H.dauTrongLo(B, 'day', 'cocHCl')], ['có lúc đầu dây trong lửa (< 1,5 cm)', (H, B) => H.dauTrongLua(B, 'day', 'den') < 1.5]],
      kiem: (H, B) => [['dây sạch', !H.ban(B, 'day'), H.ban(B, 'day')], ['chip "· sạch"', /sạch/.test(H.chip(B, 'day')), H.chip(B, 'day')], ['lửa về màu gốc', !H.lua(B, 'den'), H.lua(B, 'den')]] },
    { id: 'xuc', s: 'xuc', kiem: (H, B) => [['muôi về chỗ', H.cach(B, 'muoi') < 0.1, H.cach(B, 'muoi')], ['lọ S về kệ', H.cach(B, 'luuhuynh') < 0.1, H.cach(B, 'luuhuynh')]] },
    { id: 'ha_som', s: 'ha_som', chan: /chưa cháy/, kiem: (H, B) => [['nắp bình vẫn đậy', H.nap(B, 'binhKhi') < 0.01, H.nap(B, 'binhKhi')]] },
    { id: 'dotS', s: 'dotS', giua: { t: 1.8, kiem: (H, B) => [['chén muôi trong lửa (< 1,5 cm)', H.dauTrongLua(B, 'muoi', 'den') < 1.5, H.dauTrongLua(B, 'muoi', 'den')]] },
      kiem: (H, B) => [['S đang cháy trên muôi', H.chay(B, 'muoi'), H.chay(B, 'muoi')], ['muôi chờ cạnh bình thu khí (< 12 cm)', H.dauNgang(B, 'muoi', 'binhKhi') < 12, H.dauNgang(B, 'muoi', 'binhKhi')]] },
    { id: 'ha', s: 'ha', kiem: (H, B) => [['muôi trong bình (chén lệch tâm < 2,5 cm)', H.muoiTrong(B) && H.dauNgang(B, 'muoi', 'binhKhi') < 2.5, H.dauNgang(B, 'muoi', 'binhKhi')], ['nắp mở', H.nap(B, 'binhKhi') > 0.99, H.nap(B, 'binhKhi')], ['chén thấp hơn miệng bình', H.chenThapHonMieng(B, 'muoi', 'binhKhi'), H.dauCao(B, 'muoi')]] },
    { id: 'tat', s: 'tat', kiem: (H, B) => [['đèn tắt', !H.den(B, 'den'), H.den(B, 'den')], ['chip "· tắt"', /tắt/.test(H.chip(B, 'den')), H.chip(B, 'den')]] },
    { id: 'muoi_ve', s: 'cho', giua: { t: 3.5, kiem: () => [] }, kiem: (H, B) => [['hết 2 s: muôi về chỗ', H.cach(B, 'muoi') < 0.1, H.cach(B, 'muoi')], ['nắp đậy lại', H.nap(B, 'binhKhi') < 0.01, H.nap(B, 'binhKhi')], ['lửa muôi tắt', !H.chay(B, 'muoi'), H.chay(B, 'muoi')], ['hết muôi trong bình', !H.muoiTrong(B), H.muoiTrong(B)]] },
  ],
  lapbo: [
    { id: 'lap_sai', s: 'lap_hung', chan: /Lắp Sinh hàn trước/, kiem: (H, B) => [['bình hứng chưa lắp', !H.lap(B, 'binhHung'), H.lap(B, 'binhHung')], ['bình hứng không rời chỗ', H.cach(B, 'binhHung') < 0.1, H.cach(B, 'binhHung')]] },
    { id: 'lap_sh', s: 'lap_sh', giua: { t: 0.5, kiem: (H, B) => [['sinh hàn đang đi', H.cach(B, 'sinhHan') > 1, H.cach(B, 'sinhHan')]] },
      kiem: (H, B) => [['sinh hàn lắp vào bình cất', H.lap(B, 'sinhHan') === 'binhCat', H.lap(B, 'sinhHan')], ['đầu cao khớp nhánh bình (< 1 cm)', H.khopNhanh(B, 'sinhHan', 'binhCat') < 1, H.khopNhanh(B, 'sinhHan', 'binhCat')], ['chếch xuống 0,12 … 0,32 rad (G4.2)', H.goc(B, 'sinhHan') > 0.119 && H.goc(B, 'sinhHan') < 0.321, H.goc(B, 'sinhHan')]] },
    { id: 'lap_hung', s: 'lap_hung', kiem: (H, B) => [['bình hứng lắp', H.lap(B, 'binhHung') === 'sinhHan', H.lap(B, 'binhHung')], ['miệng bình hứng dưới đầu ra (lệch < 1,5 cm)', ...H.duoiDauRa(B, 'binhHung', 'sinhHan')]] },
    { id: 'dun_som', s: 'dun_som', chan: /Mở nước sinh hàn trước khi đun/, kiem: (H, B) => [['chip "· chưa mở nước"', /chưa mở nước/.test(H.chip(B, 'sinhHan')), H.chip(B, 'sinhHan')], ['bếp chưa nóng', H.nhiet(B, 'bep') <= 25, H.nhiet(B, 'bep')]] },
    { id: 'mo_nuoc', s: 'mo_nuoc', kiem: (H, B) => [['nước sinh hàn mở', H.nuoc(B, 'sinhHan'), H.nuoc(B, 'sinhHan')]] },
    { id: 'dun', s: 'dun', kiem: (H, B) => [['bếp 90 °C', gan(H.nhiet(B, 'bep'), 90, 0.01), H.nhiet(B, 'bep')], ['đun tại chỗ: bình cất không nhấc', H.cach(B, 'binhCat') < 0.1, H.cach(B, 'binhCat')], ['sinh hàn còn khớp nhánh', H.khopNhanh(B, 'sinhHan', 'binhCat') < 1, H.khopNhanh(B, 'sinhHan', 'binhCat')]] },
    { id: 'khoa_nong', s: 'khoa_nong', chan: /Bộ còn nóng/, kiem: (H, B) => [['nước vẫn mở', H.nuoc(B, 'sinhHan'), H.nuoc(B, 'sinhHan')]] },
    { id: 'lac', s: 'lac', chup: (H, B) => ({ ml: H.mL(B, 'pheu') }), giua: { t: 1.0, kiem: (H, B) => [['phễu nhấc lên, đang lắc', H.cao(B, 'pheu') > H.caoNghi(B, 'pheu') + 2, H.cao(B, 'pheu')]] },
      kiem: (H, B, c) => [['G4.5: có áp (không chặn)', H.ap(B, 'pheu'), H.ap(B, 'pheu')], ['chip "· chưa xả áp"', /chưa xả áp/.test(H.chip(B, 'pheu')), H.chip(B, 'pheu')], ['phễu về chỗ', H.cach(B, 'pheu') < 0.1, H.cach(B, 'pheu')], ['thể tích không đổi', gan(H.mL(B, 'pheu'), c.truoc.ml, 0.01), H.mL(B, 'pheu')]] },
    { id: 'xa_ap', s: 'xa_ap', giua: { t: 1.4, kiem: (H, B) => [['phễu dốc ngược', H.goc(B, 'pheu') > 2, H.goc(B, 'pheu')]] },
      kiem: (H, B) => [['hết áp', !H.ap(B, 'pheu'), H.ap(B, 'pheu')], ['chip về tên gốc', H.chip(B, 'pheu') === 'Phễu chiết · rỗng', H.chip(B, 'pheu')], ['phễu về chỗ, đứng', H.cach(B, 'pheu') < 0.1 && H.goc(B, 'pheu') < 0.01, H.cach(B, 'pheu')]] },
    { id: 'chiet', s: 'chiet', chup: (H, B) => ({ ml: H.mL(B, 'pheu'), k: H.lopTren(B, 'pheu') }), giua: { t: 2.0, kiem: (H, B) => [['dòng chảy hiện', H.dongChay(B, 'pheu'), H.dongChay(B, 'pheu')], ['cốc hứng dưới cuống', H.cachNgang(B, 'cocHung', 'pheu') < 1.5, H.cachNgang(B, 'cocHung', 'pheu')]] },
      kiem: (H, B, c) => [['dừng ở ranh giới: phễu còn đúng lớp trên', gan(H.mL(B, 'pheu'), c.truoc.ml * c.truoc.k, 0.05), H.mL(B, 'pheu')], ['cốc hứng nhận đúng lớp dưới', gan(H.mL(B, 'cocHung'), c.truoc.ml * (1 - c.truoc.k), 0.05), H.mL(B, 'cocHung')], ['phễu còn một lớp', H.lopTren(B, 'pheu') === 0, H.lopTren(B, 'pheu')], ['khoá đóng, dòng tắt', !H.dongChay(B, 'pheu'), H.dongChay(B, 'pheu')], ['cốc hứng về chỗ', H.cach(B, 'cocHung') < 0.1, H.cach(B, 'cocHung')]] },
  ],
  g5b: [
    { id: 'tha_na', s: 'tha_na', kiem: (H, B) => [['G5: Na nổi trên mặt nước', gan(H.noiK(B, 'chau'), 1, 1e-6), H.noiK(B, 'chau')], ['không chìm xuống đáy', H.soMau(B, 'chau') === 0, H.soMau(B, 'chau')]] },
    { id: 'tha_mg', s: 'tha_mg', kiem: (H, B) => [['Mg chìm xuống đáy cốc', H.soMau(B, 'coc') >= 1, H.soMau(B, 'coc')], ['Mg không nổi', H.noiK(B, 'coc') === 0, H.noiK(B, 'coc')]] },
    { id: 'dot_khi', s: 'dot_khi', giua: { t: 1.6, kiem: (H, B) => [['lửa đèn cồn ở đầu nhánh (< 3 cm)', H.cachOng(B, 'denCon', 'binhCat') < 3, H.cachOng(B, 'denCon', 'binhCat')], ['lửa ở đầu nhánh', ((H.lua(B, 'binhCat') || {}).k || 0) > 0.99, H.lua(B, 'binhCat')]] },
      kiem: (H, B) => [['lửa vàng có muội', (H.lua(B, 'binhCat') || {}).hex === '#ffd23a' && (H.lua(B, 'binhCat') || {}).muoi === '#2a2a2e', H.lua(B, 'binhCat')], ['đèn cồn về chỗ, còn cháy', H.cach(B, 'denCon') < 0.1 && H.den(B, 'denCon'), H.cach(B, 'denCon')]] },
    { id: 'tat_khi', s: 'tat_khi', kiem: (H, B) => [['lửa đầu nhánh tắt', !H.lua(B, 'binhCat'), H.lua(B, 'binhCat')], ['đèn cồn tắt', !H.den(B, 'denCon'), H.den(B, 'denCon')]] },
  ],
};
