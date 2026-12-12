// BÀN THỬ ĐỘNG TÁC HỌ ĐỢT 06 (06/12/2026, TK2; FINAL_DANG_BAN 7b, 7b.1, 7b.2). Phép thử lâu dài: giáo án có `steps` dùng ĐỦ động tác của họ
// (rinse, read, pipet, titrate, connect, switch, lift, weigh điện cực, dip điện cực) trên bốn bàn dựng từ khuôn trạm (kit/khuon_ban.js), và KỊCH BẢN từng việc
// kèm điều kiện đạt. Trang kiem/thu_ho06.html chạy kịch bản ở 2D hoặc 3D bằng đúng bộ máy của bài (flat/labset2d.js, kit/labset.js), ghi window.__ketQua.
// Hai mode phải cùng nghĩa: cùng thứ tự động tác, cùng số mL, cùng trạng thái cuối. Điều kiện đạt chỉ dùng số trong kịch bản (không hạ ngưỡng cho qua).
// Chú thích chèn giữa dòng dùng /* */.
import { KE, SINK, WASH, WASTE, rinse, banChuanDo, banDienPhan, banPin, banCotIon } from '../src/kit/khuon_ban.js';

const ids = (items) => items.map((it) => it.id);
const XEM = (items) => ({ id: 'xem', role: 'prepare', optional: true, verb: 'none', label: 'Xem cả bàn', items: ids(items) }); /* chỉ để máy quay 3D vừa mọi món; không chạy */

/* ---------- G1: chuẩn độ ---------- */
const ITEMS_CD = [
  KE, ...banChuanDo({ x: 0 }),
  { id: 'hcl', kind: 'bottle', at: [-2.9, -0.85], opts: { title: 'HCl', sub: '0,100 M', name: 'Hydrochloric acid' }, tag: 'HCl 0,100 M', lop: 'sau', tram: 'thu' },
  { id: 'naoh', kind: 'bottle', at: [-2.2, -0.85], opts: { title: 'NaOH', sub: 'mẫu', name: 'Sodium hydroxide' }, tag: 'NaOH · mẫu', lop: 'sau', tram: 'mau' },
  SINK, WASH, WASTE,
];
const STEPS_CD = [
  XEM(ITEMS_CD),
  { id: 'trang', role: 'prepare', verb: 'rinse', item: 'hcl', into: ['buret'], ml: 5, label: 'Tráng buret bằng HCl 0,100 M' },
  { id: 'rot', role: 'prepare', verb: 'pour', item: 'hcl', into: ['buret'], fill: (B) => [0, B.vessel.buret.fillOf(25)], label: 'Rót HCl vào buret tới vạch 0' },
  { id: 'doc1', role: 'prepare', verb: 'read', item: 'buret', mep: 'day', label: 'Đọc V đầu (đáy mặt khum)' },
  { id: 'hut', role: 'prepare', verb: 'pipet', tool: 'pip', item: 'naoh', into: ['flask'], ml: 10, color: 0xe9eef2, label: 'Hút 10,0 mL NaOH vào bình' },
  { id: 'chuan', role: 'prepare', verb: 'titrate', item: 'buret', into: ['flask'], muc: [{ ten: 'Chảy nhanh', ml: 5 }, { ten: 'Từng giọt', ml: 0.1 }], repeat: true, label: 'Chuẩn độ' },
  { id: 'doc2', role: 'prepare', verb: 'read', item: 'buret', mep: 'tren', repeat: true, label: 'Đọc V cuối (mép trên)' },
];

/* ---------- G2: bình điện phân có vách ngăn, nguồn, dây, cân điện cực ---------- */
const ITEMS_MD = [
  ...banDienPhan({ x: -0.6, chatK: 'Cu', chatA: 'C', mang: (B) => B.data.mang !== false, tagCell: 'Bình điện phân · CuSO₄' }),
  { id: 'eX', kind: 'electrode', at: [0.9, 1.45], opts: { chat: 'Zn' }, tag: 'Zn · điện cực dự phòng', lop: 'truoc' },
  { id: 'bal', kind: 'balance', at: [1.9, 1.2], tag: 'Cân', lop: 'truoc' },
  SINK, WASH, WASTE,
];
const STEPS_MD = [
  XEM(ITEMS_MD),
  { id: 'bat_ho', role: 'prepare', optional: true, repeat: true, verb: 'switch', item: 'power', label: 'Bật nguồn (thử khi mạch hở)' },
  { id: 'noi', role: 'prepare', verb: 'connect', wires: ['wK', 'wA'], label: 'Nối dây nguồn với hai điện cực' },
  { id: 'bat', role: 'prepare', verb: 'switch', item: 'power', on: true, label: 'Bật nguồn', apply: (B) => { B.doc('power', 0.5, 'A'); B.coat('eK', 0.6, '#b34a2a'); } },
  { id: 'nhac_mang', role: 'prepare', verb: 'lift', item: 'cell', label: 'Rút vách ngăn', apply: (B) => { B.data.mang = false; } },
  { id: 'tat', role: 'prepare', verb: 'switch', item: 'power', on: false, label: 'Tắt nguồn', apply: (B) => { B.doc('power', 0, 'A'); } },
  { id: 'can', role: 'prepare', verb: 'weigh', item: 'eK', tool: 'bal', g: 12.34, label: 'Cân điện cực Cu' },
  { id: 'nhac_dc', role: 'prepare', repeat: true, verb: 'lift', item: 'eA', label: 'Nhấc, đặt lại điện cực C' },
  { id: 'cam', role: 'prepare', verb: 'dip', item: 'eX', into: ['cell'], label: 'Cắm điện cực Zn vào bình' },
];

/* ---------- G2: pin hai cốc, cầu muối, vôn kế ---------- */
const ITEMS_PIN = [
  ...banPin({ x: 0 }),
  SINK, WASH, WASTE,
];
const STEPS_PIN = [
  XEM(ITEMS_PIN),
  { id: 'noi', role: 'prepare', verb: 'connect', wires: ['wA', 'wK'], label: 'Nối vôn kế với hai điện cực', apply: (B) => { B.doc('vk', 1.1, 'V'); } },
  { id: 'nhac_cau', role: 'prepare', repeat: true, verb: 'lift', item: 'bridge', label: 'Nhấc, đặt lại cầu muối', apply: (B) => { B.doc('vk', B.ngoai('bridge') ? 0 : 1.1, 'V'); } },
  { id: 'nhac_dc', role: 'prepare', repeat: true, verb: 'lift', item: 'eA', label: 'Nhấc, đặt lại điện cực Zn' },
];

/* ---------- G5: cột ion, quả chanh, LED ---------- */
const ITEMS_G5 = [
  ...banCotIon({ x: -1.2 }),
  { id: 'chanh', kind: 'fruit', at: [1.0, 0.05], tag: 'Chanh', lop: 'giua', tram: 'chanh' },
  { id: 'zn', kind: 'electrode', at: [0.2, 1.45], opts: { chat: 'Zn' }, tag: 'Zn', lop: 'truoc' },
  { id: 'cu', kind: 'electrode', at: [0.6, 1.45], opts: { chat: 'Cu' }, tag: 'Cu', lop: 'truoc' },
  { id: 'led', kind: 'led', at: [2.2, 0.05], tag: 'LED', lop: 'giua', tram: 'chanh' },
  { id: 'w1', kind: 'wire', opts: { tu: 'led', den: 'cu', mau: 'do' } },
  { id: 'w2', kind: 'wire', opts: { tu: 'led', den: 'zn', mau: 'den' } },
  SINK, WASH, WASTE,
];
const STEPS_G5 = [
  XEM(ITEMS_G5),
  { id: 'mo', role: 'prepare', verb: 'titrate', item: 'cot', into: ['hung'], muc: [{ ten: 'Mở khoá', ml: 20 }], label: 'Mở khoá cột, hứng nước' },
  { id: 'cam_zn', role: 'prepare', verb: 'dip', item: 'zn', into: ['chanh'], label: 'Cắm Zn vào chanh' },
  { id: 'cam_cu', role: 'prepare', verb: 'dip', item: 'cu', into: ['chanh'], label: 'Cắm Cu vào chanh' },
  { id: 'noi', role: 'prepare', verb: 'connect', wires: ['w1', 'w2'], label: 'Nối LED với hai điện cực' },
  { id: 'bat', role: 'prepare', verb: 'switch', item: 'led', on: true, label: 'LED sáng', apply: (B) => { B.doc('led', 1); } },
];

export const BAN_THU = [
  { id: 'chuando', name: 'Chuẩn độ', items: ITEMS_CD, steps: STEPS_CD, rinse: rinse(100) },
  { id: 'machdien', name: 'Điện phân', items: ITEMS_MD, steps: STEPS_MD, init(B) { const v = B.vessel; if (v.cell) { v.cell.setFill(v.cell.fillOf(170)); v.cell.tint('#3d8fd6', 0.6); } } },
  { id: 'pin', name: 'Pin hai cốc', items: ITEMS_PIN, steps: STEPS_PIN, init(B) { const v = B.vessel; ['cA', 'cK'].forEach((id) => { if (v[id]) { v[id].setFill(v[id].fillOf(170)); v[id].tint('#3d8fd6', 0.6); } }); } },
  { id: 'g5', name: 'Cột ion, chanh, LED', items: ITEMS_G5, steps: STEPS_G5, init(B) { const v = B.vessel; if (v.cot) v.cot.setFill(v.cot.fillOf(30)); } },
];

export const DECL_THU = {
  id: 'thu_ho06', grade: 'Thử', layout: 'full', title: 'Bàn thử động tác họ đợt 06',
  mode3d: { overview: { target: [0, 2.5, -3.5], w: 29.0, h: 19.0, el: 23, az: 0, fov: 40, maxDist: 80, cy: 0.5 } },
  benches: BAN_THU.map((b, i) => ({ id: b.id, name: b.name, short: b.name, at: [-30 + i * 15, -5.9], view: { target: [0, 1.05, 0.25], w: 8.0, h: 2.8, el: 25, az: -4 }, closeup: true, items: b.items, init: b.init, steps: b.steps, ...(b.rinse ? { rinse: b.rinse } : {}) })),
};

/* ---------- KỊCH BẢN: từng việc, kèm điều kiện đạt. H = bộ đo của trang (khác nhau 2D / 3D nhưng cùng tên, cùng đơn vị: cm, mL; y đi lên). ----------
   Mỗi mục: id (tên khung hình), s (id việc), k (số thứ tự lựa chọn), chan (true: việc phải BỊ CHẶN, kèm lời nhắc khớp re), giua: { t, kiem } đo ở giây t của việc, kiem(H, B, ctx) → [điều kiện…]
   điều kiện = [tên, đúng/sai, số đo]. ctx.truoc = ảnh chụp số đo trước việc (H.chup). */
const gan = (a, b, tol) => Math.abs(a - b) <= tol;
export const KICH = {
  chuando: [
    { id: 'trang', s: 'trang', chup: (H, B) => ({ bu: H.mL(B, 'buret') }),
      giua: { t: 2.2, kiem: (H, B) => [['buret nhận dung dịch tráng', H.mL(B, 'buret') > 1, H.mL(B, 'buret')]] },
      kiem: (H, B, c) => [['buret về mực cũ', gan(H.mL(B, 'buret'), c.truoc.bu, 0.01), H.mL(B, 'buret')],
        ['buret về chỗ', H.cach(B, 'buret') < 0.1, H.cach(B, 'buret')], ['bình về chỗ', H.cach(B, 'flask') < 0.1, H.cach(B, 'flask')], ['cốc thải về chỗ', H.cach(B, 'waste') < 0.1, H.cach(B, 'waste')],
        ['vòi buret lọt cổ bình', ...H.voiLotCo(B, 'buret', 'flask')]] },
    { id: 'rot', s: 'rot', kiem: (H, B) => [['buret đầy tới vạch 0 (25 mL)', gan(H.mL(B, 'buret'), 25, 0.05), H.mL(B, 'buret')], ['buret thẳng', H.cach(B, 'buret') < 0.1, H.cach(B, 'buret')], ['lọ HCl về kệ', H.cach(B, 'hcl') < 0.1, H.cach(B, 'hcl')]] },
    { id: 'doc1', s: 'doc1', giua: { t: 0.9, kiem: (H, B) => [['tấm đọc vạch hiện, cận cảnh', H.theHien(B, 'buret') && H.canh(B), H.theHien(B, 'buret')]] },
      kiem: (H, B) => [['tấm đọc tắt sau khi đọc', !H.theHien(B, 'buret'), H.theHien(B, 'buret')], ['mực không đổi', gan(H.mL(B, 'buret'), 25, 0.05), H.mL(B, 'buret')]] },
    { id: 'hut', s: 'hut', kiem: (H, B) => [['bình có 10,0 mL mẫu', gan(H.mL(B, 'flask'), 10, 0.01), H.mL(B, 'flask')], ['pipette về chỗ, nằm', H.cach(B, 'pip') < 0.1 && !H.pipLen(B, 'pip'), H.cach(B, 'pip')], ['pipette rỗng', H.pipDay(B, 'pip') < 0.01, H.pipDay(B, 'pip')], ['lọ NaOH về kệ', H.cach(B, 'naoh') < 0.1, H.cach(B, 'naoh')]] },
    { id: 'chuan1', s: 'chuan', k: 0, chup: (H, B) => ({ bu: H.mL(B, 'buret'), fl: H.mL(B, 'flask') }),
      giua: { t: 1.4, kiem: (H, B, c) => [['dòng chảy hiện, buret đang hạ', H.dongChay(B, 'buret') && H.mL(B, 'buret') < c.truoc.bu, H.mL(B, 'buret')], ['bình đang dâng', H.mL(B, 'flask') > c.truoc.fl, H.mL(B, 'flask')]] },
      kiem: (H, B, c) => [['buret hạ đúng 5,00 mL', gan(c.truoc.bu - H.mL(B, 'buret'), 5, 0.005), c.truoc.bu - H.mL(B, 'buret')], ['bình dâng đúng 5,00 mL', gan(H.mL(B, 'flask') - c.truoc.fl, 5, 0.005), H.mL(B, 'flask') - c.truoc.fl], ['B.chay = 5', gan(B.chay, 5, 1e-6), B.chay], ['khoá đã đóng', !H.khoaMo(B, 'buret'), H.khoaMo(B, 'buret')], ['bình về chỗ sau lắc', H.cach(B, 'flask') < 0.1, H.cach(B, 'flask')]] },
    { id: 'chuan2', s: 'chuan', k: 1, chup: (H, B) => ({ bu: H.mL(B, 'buret'), fl: H.mL(B, 'flask') }),
      giua: { t: 0.8, kiem: (H, B) => [['giọt rơi', H.giot(B, 'buret'), H.giot(B, 'buret')]] },
      kiem: (H, B, c) => [['buret hạ đúng 0,10 mL', gan(c.truoc.bu - H.mL(B, 'buret'), 0.1, 0.002), c.truoc.bu - H.mL(B, 'buret')], ['bình dâng đúng 0,10 mL', gan(H.mL(B, 'flask') - c.truoc.fl, 0.1, 0.002), H.mL(B, 'flask') - c.truoc.fl], ['B.chay = 0,1', gan(B.chay, 0.1, 1e-6), B.chay], ['khoá đóng', !H.khoaMo(B, 'buret'), H.khoaMo(B, 'buret')]] },
    { id: 'doc2', s: 'doc2', giua: { t: 0.9, kiem: (H, B) => [['tấm đọc hiện (mép trên)', H.theHien(B, 'buret'), H.theHien(B, 'buret')]] }, kiem: (H, B) => [['tấm đọc tắt', !H.theHien(B, 'buret'), H.theHien(B, 'buret')]] },
    { id: 'chuan3', s: 'chuan', k: 0, kiem: (H, B) => [['còn 14,9 mL', gan(H.mL(B, 'buret'), 14.9, 0.01), H.mL(B, 'buret')]] },
    { id: 'chuan4', s: 'chuan', k: 0, kiem: (H, B) => [['còn 9,9 mL', gan(H.mL(B, 'buret'), 9.9, 0.01), H.mL(B, 'buret')]] },
    { id: 'chuan5', s: 'chuan', k: 0, kiem: (H, B) => [['còn 4,9 mL', gan(H.mL(B, 'buret'), 4.9, 0.01), H.mL(B, 'buret')]] },
    { id: 'chuan6', s: 'chuan', k: 0, chup: (H, B) => ({ fl: H.mL(B, 'flask') }), kiem: (H, B, c) => [['chảy cạn, không âm: chỉ chảy phần còn lại 4,9 mL', gan(B.chay, 4.9, 0.01) && H.mL(B, 'buret') >= 0 && H.mL(B, 'buret') < 0.01, B.chay], ['bình nhận đúng phần còn lại', gan(H.mL(B, 'flask') - c.truoc.fl, 4.9, 0.01), H.mL(B, 'flask') - c.truoc.fl]] },
    { id: 'chuan7', s: 'chuan', k: 0, kiem: (H, B) => [['buret cạn: không chảy thêm (B.chay = 0)', gan(B.chay, 0, 1e-9), B.chay], ['bình tổng 10 + 25 = 35 mL', gan(H.mL(B, 'flask'), 35, 0.02), H.mL(B, 'flask')]] },
  ],
  machdien: [
    { id: 'bat_ho', s: 'bat_ho', chan: /Mạch còn hở/, kiem: (H, B) => [['nguồn vẫn tắt', !H.bat(B, 'power'), H.bat(B, 'power')]] },
    { id: 'noi', s: 'noi', giua: { t: 0.35, kiem: (H, B) => [['dây đầu đang kéo (0 < k < 1)', H.noi(B, 'wK') > 0.05 && H.noi(B, 'wK') < 0.95, H.noi(B, 'wK')]] },
      kiem: (H, B) => [['dây wK nối', H.noi(B, 'wK') > 0.999, H.noi(B, 'wK')], ['dây wA nối', H.noi(B, 'wA') > 0.999, H.noi(B, 'wA')]] },
    { id: 'bat', s: 'bat', kiem: (H, B) => [['nguồn bật', H.bat(B, 'power'), H.bat(B, 'power')], ['số dòng 0,50 A', gan(H.doc(B, 'power'), 0.5, 1e-6), H.doc(B, 'power')], ['lớp Cu bám cathode 0,6', gan(H.coat(B, 'eK'), 0.6, 0.01), H.coat(B, 'eK')]] },
    { id: 'nhac_mang', s: 'nhac_mang', giua: { t: 0.45, kiem: (H, B) => [['vách đang trượt lên', H.mangLen(B, 'cell') > 0.05, H.mangLen(B, 'cell')]] }, kiem: (H, B) => [['vách ngăn bỏ (B.data.mang = false)', B.data.mang === false, B.data.mang], ['vách không còn hiện', !H.mangHien(B, 'cell'), H.mangHien(B, 'cell')]] },
    { id: 'tat', s: 'tat', kiem: (H, B) => [['nguồn tắt', !H.bat(B, 'power'), H.bat(B, 'power')], ['số về 0', gan(H.doc(B, 'power'), 0, 1e-9), H.doc(B, 'power')]] },
    { id: 'can', s: 'can', giua: { t: 3.0, kiem: (H, B) => [['điện cực nằm trên đĩa cân', H.nam(B, 'eK') && H.tren(B, 'eK', 'bal'), H.nam(B, 'eK')], ['dây tháo kẹp', H.noi(B, 'wK') < 0.05, H.noi(B, 'wK')]] },
      kiem: (H, B) => [['điện cực về bình', H.trong(B, 'eK') === 'cell', H.trong(B, 'eK')], ['điện cực đứng, đúng chỗ', !H.nam(B, 'eK') && H.cachChoBinh(B, 'eK') < 0.15, H.cachChoBinh(B, 'eK')], ['dây nối lại', H.noi(B, 'wK') > 0.999 && H.noi(B, 'wA') > 0.999, H.noi(B, 'wK')], ['cân hiện 12,34', gan(H.canGam(B, 'bal'), 12.34, 1e-6), H.canGam(B, 'bal')]] },
    { id: 'nhac_dc1', s: 'nhac_dc', kiem: (H, B) => [['điện cực C đã nhấc ra (ngoai)', B.ngoai('eA'), B.ngoai('eA')], ['điện cực nhấc ra nằm xuống bàn', H.nam(B, 'eA'), H.nam(B, 'eA')], ['điện cực cách bình xa hơn 0,5 cm trên phương ngang hoặc cao hơn miệng', H.caoHonMieng(B, 'eA', 'cell') || H.cachNgang(B, 'eA', 'cell') > H.banKinh(B, 'cell'), H.cachNgang(B, 'eA', 'cell')]] },
    { id: 'nhac_dc2', s: 'nhac_dc', kiem: (H, B) => [['điện cực C đặt lại (không còn ngoai)', !B.ngoai('eA'), B.ngoai('eA')], ['về trong bình', H.trong(B, 'eA') === 'cell', H.trong(B, 'eA')], ['về đúng chỗ trong bình', H.cachChoBinh(B, 'eA') < 0.15, H.cachChoBinh(B, 'eA')], ['đứng', !H.nam(B, 'eA'), H.nam(B, 'eA')]] },
    { id: 'cam', s: 'cam', chup: (H, B) => ({ nam: H.nam(B, 'eX') }), kiem: (H, B, c) => [['điện cực rời nằm sẵn trên bàn trước khi cắm', c.truoc.nam, c.truoc.nam], ['điện cực Zn trong bình', H.trong(B, 'eX') === 'cell', H.trong(B, 'eX')], ['đứng', !H.nam(B, 'eX'), H.nam(B, 'eX')], ['ở trong lòng bình (cách tâm < bán kính)', H.cachNgang(B, 'eX', 'cell') < H.banKinh(B, 'cell'), H.cachNgang(B, 'eX', 'cell')], ['ba điện cực không trùng chỗ (≥ 0,6 cm)', H.khoangMin(B, ['eK', 'eA', 'eX']) >= 0.6, H.khoangMin(B, ['eK', 'eA', 'eX'])]] },
  ],
  pin: [
    { id: 'noi', s: 'noi', giua: { t: 0.35, kiem: (H, B) => [['dây đang kéo', H.noi(B, 'wA') > 0.05 && H.noi(B, 'wA') < 0.95, H.noi(B, 'wA')]] }, kiem: (H, B) => [['hai dây nối', H.noi(B, 'wA') > 0.999 && H.noi(B, 'wK') > 0.999, H.noi(B, 'wA')], ['vôn kế 1,10 V', gan(H.doc(B, 'vk'), 1.1, 1e-6), H.doc(B, 'vk')]] },
    { id: 'nhac_cau1', s: 'nhac_cau', giua: { t: 0.7, kiem: (H, B) => [['cầu muối đang nhấc cao', H.cao(B, 'bridge') > H.caoNghi(B, 'bridge') + 0.3, H.cao(B, 'bridge')]] }, kiem: (H, B) => [['cầu muối đã nhấc ra', B.ngoai('bridge'), B.ngoai('bridge')], ['vôn kế về 0', gan(H.doc(B, 'vk'), 0, 1e-9), H.doc(B, 'vk')]] },
    { id: 'nhac_cau2', s: 'nhac_cau', kiem: (H, B) => [['cầu muối đặt lại', !B.ngoai('bridge'), B.ngoai('bridge')], ['về đúng chỗ giữa hai cốc', H.cach(B, 'bridge') < 0.15, H.cach(B, 'bridge')], ['vôn kế 1,10 V', gan(H.doc(B, 'vk'), 1.1, 1e-6), H.doc(B, 'vk')]] },
    { id: 'nhac_dc1', s: 'nhac_dc', kiem: (H, B) => [['điện cực Zn nhấc ra', B.ngoai('eA'), B.ngoai('eA')], ['nằm xuống bàn', H.nam(B, 'eA'), H.nam(B, 'eA')]] },
    { id: 'nhac_dc2', s: 'nhac_dc', kiem: (H, B) => [['điện cực Zn đặt lại', !B.ngoai('eA'), B.ngoai('eA')], ['về trong cốc', H.trong(B, 'eA') === 'cA', H.trong(B, 'eA')], ['về đúng chỗ trong cốc', H.cachChoBinh(B, 'eA') < 0.15, H.cachChoBinh(B, 'eA')]] },
  ],
  g5: [
    { id: 'mo', s: 'mo', chup: (H, B) => ({ co: H.mL(B, 'cot'), hu: H.mL(B, 'hung') }), giua: { t: 1.6, kiem: (H, B) => [['dòng chảy hiện', H.dongChay(B, 'cot'), H.dongChay(B, 'cot')]] },
      kiem: (H, B, c) => [['cột hạ đúng 20 mL', gan(c.truoc.co - H.mL(B, 'cot'), 20, 0.01), c.truoc.co - H.mL(B, 'cot')], ['cốc hứng dâng 20 mL', gan(H.mL(B, 'hung') - c.truoc.hu, 20, 0.01), H.mL(B, 'hung') - c.truoc.hu], ['khoá cột đóng', !H.khoaMo(B, 'cot'), H.khoaMo(B, 'cot')]] },
    { id: 'cam_zn', s: 'cam_zn', chup: (H, B) => ({ nam: H.nam(B, 'zn') }), kiem: (H, B, c) => [['điện cực rời nằm sẵn trên bàn trước khi cắm', c.truoc.nam, c.truoc.nam], ['Zn trong quả chanh', H.trong(B, 'zn') === 'chanh', H.trong(B, 'zn')], ['đứng', !H.nam(B, 'zn'), H.nam(B, 'zn')], ['cắm vào quả (đầu dưới thấp hơn đỉnh quả)', H.thapHonDinh(B, 'zn', 'chanh'), H.cao(B, 'zn')]] },
    { id: 'cam_cu', s: 'cam_cu', kiem: (H, B) => [['Cu trong quả chanh', H.trong(B, 'cu') === 'chanh', H.trong(B, 'cu')], ['hai cực cách nhau ≥ 0,8 cm', H.khoangMin(B, ['zn', 'cu']) >= 0.8, H.khoangMin(B, ['zn', 'cu'])]] },
    { id: 'noi', s: 'noi', giua: { t: 0.35, kiem: (H, B) => [['dây đang kéo', H.noi(B, 'w1') > 0.05 && H.noi(B, 'w1') < 0.95, H.noi(B, 'w1')]] }, kiem: (H, B) => [['hai dây nối', H.noi(B, 'w1') > 0.999 && H.noi(B, 'w2') > 0.999, H.noi(B, 'w1')]] },
    { id: 'bat', s: 'bat', kiem: (H, B) => [['LED sáng', H.bat(B, 'led'), H.bat(B, 'led')], ['độ sáng 1', gan(H.doc(B, 'led'), 1, 1e-6), H.doc(B, 'led')]] },
  ],
};
