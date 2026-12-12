// BÀN THỬ ĐỘNG TÁC HỌ NGUYÊN TỬ (BM_05, CHEM10-07 Thomson + Rutherford):
// Kiểm đủ 6 món mới (hv_supply, cathode_tube, magnet, alpha_src, gold_foil, fluor_screen), 2 API mới (B.tia, B.alpha),
// 4 động tác (move nam châm + xoay 180°, lift khung lá vàng + 0 µm + lá ẩn X, press chọn mức, switch có dur tự ngắt an toàn + lưu ảnh),
// 2 ca phải bị chặn (di chuyển nam châm khi nguồn cao thế đang bật; thay lá vàng khi cửa trập α đang mở), replay lưu ảnh, và Làm lại bàn khô không nhúng nước.
import { ITEMS_THOMSON, ITEMS_RUTHERFORD } from '../src/kho/kho_nguyen_tu.js';
import { rinse } from '../src/kit/khuon_ban.js';

const ids = (items) => items.filter((it) => it.tram !== 'rua').map((it) => it.id);
const XEM = (items) => ({ id: 'xem', role: 'prepare', optional: true, verb: 'none', label: 'Xem cả bàn', items: ids(items) });

/* ---------- BÀN 1: ỐNG PHÓNG ĐIỆN THOMSON ---------- */
const STEPS_TH = [
  XEM(ITEMS_THOMSON),
  {
    id: 'chon_e', role: 'prepare', optional: true, repeat: true, verb: 'press', item: 'hv', var: 'truong',
    label: 'Chọn chế độ điện trường bản tụ',
    options: [
      { v: 'tat', label: 'Tắt điện trường (0 kV)' },
      { v: 'e_05_len', label: '0,50 kV (bản trên +)' },
      { v: 'e_05_xuong', label: '0,50 kV (bản dưới +)' },
    ],
    apply(B, o) {
      const m = o.v;
      const ueKv = m === 'tat' ? 0 : 0.5;
      const polE = m === 'e_05_len' ? 1 : m === 'e_05_xuong' ? -1 : 0;
      B.tia('crt', { ...(B.diemNt('crt', 'tia') || {}), bat: false, luuVet: false, ueKv, polE });
    },
  },
  {
    id: 'dat_mag', role: 'prepare', optional: true, repeat: true, verb: 'move', item: 'mag', to: 'crt', var: 'namCham',
    label: 'Đưa / xoay nam châm chữ U',
    options: [
      { v: 'khong', label: 'Rút nam châm về' },
      { v: 'co_N', label: 'Đưa nam châm (N trước)' },
      { v: 'co_S', label: 'Xoay nam châm (S trước)' },
    ],
    apply(B, o) {
      const n = o.v;
      B.tag('mag', n === 'co_N' ? 'Nam châm · cực N' : n === 'co_S' ? 'Nam châm · cực S' : 'Nam châm chữ U');
    },
  },
  {
    id: 'phat', role: 'prepare', optional: true, repeat: true, verb: 'switch', item: 'hv', into: ['crt'], dur: 3.0,
    label: 'Bật nguồn cao thế (3,0 s, tự ngắt)',
    tia(B) {
      const tr = B.level.truong || 'tat', nc = B.level.namCham || 'khong';
      const ueKv = tr === 'tat' ? 0 : 0.5;
      const polE = tr === 'e_05_len' ? 1 : tr === 'e_05_xuong' ? -1 : 0;
      const yE = polE * ueKv * 30; /* 0,50 kV → ±15,0 mm (đúng công thức CHEM10-07) */
      const yB = nc === 'co_N' ? -18.9 : nc === 'co_S' ? 18.9 : 0;
      const yMm = yE + yB;
      B.tag('hv', 'Nguồn cao thế · đang phát');
      B.tag('crt', `Ống phóng điện · y = ${yMm > 0 ? '+' : ''}${yMm.toFixed(1).replace('.', ',')} mm`);
      return { yMm, ueKv, polE, namCham: nc };
    },
    apply(B) {
      const t = B.diemNt('crt', 'tia') || {};
      B.tag('hv', 'Nguồn cao thế · tắt');
      B.tag('crt', `Ống phóng điện · y = ${t.yMm > 0 ? '+' : ''}${Number(t.yMm || 0).toFixed(1).replace('.', ',')} mm`);
    },
  },
  { id: 'bat_giu', role: 'prepare', optional: true, repeat: true, verb: 'switch', item: 'hv', on: true, label: 'Bật giữ nguồn (thử chặn nam châm)' },
  { id: 'tat_giu', role: 'prepare', optional: true, repeat: true, verb: 'switch', item: 'hv', on: false, label: 'Tắt nguồn cao thế' },
];

/* ---------- BÀN 2: TÁN XẠ HẠT α RUTHERFORD ---------- */
const STEPS_RF = [
  XEM(ITEMS_RUTHERFORD),
  {
    id: 'doi_la', role: 'prepare', optional: true, repeat: true, verb: 'lift', item: 'foil', to: 'screen', var: 'la',
    label: 'Thay khung lá vàng trong khe tâm',
    options: [
      { v: 0, label: '0 µm (không đặt lá)' },
      { v: 0.4, label: '0,4 µm' },
      { v: 0.8, label: '0,8 µm' },
      { v: 'X', label: 'Lá ẩn X' },
    ],
    apply(B, o) {
      if (typeof o.v === 'string') B.tag('foil', `Lá ${o.v}`);
      else B.tag('foil', o.v <= 0 ? 'Lá Au · không đặt' : `Lá Au · ${String(o.v).replace('.', ',')} µm`);
    },
  },
  {
    id: 'doi_e', role: 'prepare', optional: true, repeat: true, verb: 'press', item: 'src', var: 'eMeV',
    label: 'Chọn năng lượng chùm hạt α',
    options: [
      { v: 5.0, label: '5,0 MeV' },
      { v: 8.0, label: '8,0 MeV' },
    ],
    apply(B, o) {
      B.doc('src', o.v, 'MeV');
      B.tag('src', `Nguồn α · ${o.v.toFixed(1).replace('.', ',')} MeV`);
    },
  },
  {
    id: 'ban', role: 'prepare', optional: true, repeat: true, verb: 'switch', item: 'src', into: ['screen'], dur: 4.0,
    label: 'Mở cửa trập bắn 80 000 hạt α (4,0 s)',
    alpha(B) {
      const la = B.level.la ?? 0.4;
      const eMeV = B.level.eMeV || 5.0;
      const dUm = typeof la === 'string' ? 0.6 : Number(la) || 0;
      const nTong = typeof la === 'string' ? 100000 : 80000;
      const pBat = dUm <= 0 ? 0 : (1 / 8000) * (dUm / 0.4) * (5.0 / eMeV) ** 2;
      const nBat = Math.round(nTong * pBat);
      const nLech = Math.round(nTong * pBat * 130);
      const nThang = nTong - nLech - nBat;
      B.tag('src', 'Nguồn α · đang bắn');
      B.tag('screen', `Màn ZnS · ${nBat} bật ngược`);
      return { dUm, eMeV, nThang, nLech, nBat };
    },
    apply(B) {
      const a = B.diemNt('screen', 'alpha') || {};
      B.tag('src', `Nguồn α · đóng`);
      B.tag('screen', `Màn ZnS · ${a.nBat || 0} bật ngược`);
    },
  },
  { id: 'mo_giu', role: 'prepare', optional: true, repeat: true, verb: 'switch', item: 'src', on: true, label: 'Mở giữ cửa trập (thử chặn thay lá)' },
  { id: 'dong_giu', role: 'prepare', optional: true, repeat: true, verb: 'switch', item: 'src', on: false, label: 'Đóng cửa trập nguồn α' },
];

export const BAN_THU = [
  { id: 'thomson', name: 'Thomson (tia âm cực)', items: ITEMS_THOMSON, steps: STEPS_TH, ref: { truong: 'tat', namCham: 'khong' }, rinse: rinse(50) },
  { id: 'rutherford', name: 'Rutherford (hạt α)', items: ITEMS_RUTHERFORD, steps: STEPS_RF, ref: { la: 0.4, eMeV: 5.0 }, rinse: rinse(50) },
];

export const DECL_THU = {
  id: 'thu_nguyen_tu', grade: 'Thử', layout: 'full', title: 'Bàn thử động tác họ nguyên tử (BM_05)',
  mode3d: { overview: { target: [0, 2.5, -3.5], w: 29.0, h: 19.0, el: 23, az: 0, fov: 40, maxDist: 80, cy: 0.5 } },
  benches: BAN_THU.map((b, i) => ({
    id: b.id, name: b.name, short: b.name, at: [-15 + i * 30, -5.9],
    view: { target: [0, 1.05, 0.25], w: 8.0, h: 2.8, el: 25, az: -4 },
    closeup: true, items: b.items, steps: b.steps, ref: b.ref, rinse: b.rinse,
  })),
};

/* ---------- KỊCH BẢN KIỂM TỰ ĐỘNG (Q-BM2): cùng điều kiện cho cả 2D và 3D ---------- */
const gan = (a, b, tol) => Math.abs(a - b) <= tol;
export const KICH = {
  thomson: [
    {
      id: 'phat_thang', s: 'phat',
      giua: { t: 1.6, kiem: (H, B) => [['nguồn cao thế đang bật', H.hv(B, 'hv').on, H.hv(B, 'hv')], ['tia đang phát (y = 0 mm)', H.tia(B, 'crt').bat && gan(H.tia(B, 'crt').yMm, 0, 0.05), H.tia(B, 'crt')]] },
      kiem: (H, B) => [['tự ngắt an toàn sau 3 s', !H.hv(B, 'hv').on && H.hv(B, 'hv').uaKv === 0, H.hv(B, 'hv')], ['giữ vệt lưu ảnh tại 0 mm', !H.tia(B, 'crt').bat && H.tia(B, 'crt').luuVet && gan(H.tia(B, 'crt').yMm, 0, 0.05), H.tia(B, 'crt')]],
    },
    { id: 'chon_e_len', s: 'chon_e', k: 1, kiem: (H, B) => [['đặt U_E = 0,50 kV, bản trên +', gan(H.hv(B, 'hv').ueKv, 0.5, 0.01) && H.hv(B, 'hv').polE === 1, H.hv(B, 'hv')]] },
    {
      id: 'phat_e_len', s: 'phat',
      giua: { t: 1.6, kiem: (H, B) => [['tia lệch lên +15,0 mm', H.tia(B, 'crt').bat && gan(H.tia(B, 'crt').yMm, 15.0, 0.05), H.tia(B, 'crt')], ['dấu bản tụ + trên', H.tia(B, 'crt').polE === 1, H.tia(B, 'crt').polE]] },
      kiem: (H, B) => [['tự ngắt an toàn', !H.hv(B, 'hv').on, H.hv(B, 'hv').on], ['lưu ảnh +15,0 mm', H.tia(B, 'crt').luuVet && gan(H.tia(B, 'crt').yMm, 15.0, 0.05), H.tia(B, 'crt').yMm]],
    },
    { id: 'chon_e_xuong', s: 'chon_e', k: 2, kiem: (H, B) => [['đảo cực bản dưới +', H.hv(B, 'hv').polE === -1, H.hv(B, 'hv')]] },
    {
      id: 'phat_e_xuong', s: 'phat',
      giua: { t: 1.6, kiem: (H, B) => [['tia lệch xuống −15,0 mm', H.tia(B, 'crt').bat && gan(H.tia(B, 'crt').yMm, -15.0, 0.05), H.tia(B, 'crt')]] },
      kiem: (H, B) => [['tự ngắt & lưu ảnh −15,0 mm', !H.hv(B, 'hv').on && H.tia(B, 'crt').luuVet && gan(H.tia(B, 'crt').yMm, -15.0, 0.05), H.tia(B, 'crt')]],
    },
    { id: 'tat_e', s: 'chon_e', k: 0, kiem: (H, B) => [['tắt điện trường', H.hv(B, 'hv').ueKv === 0, H.hv(B, 'hv').ueKv]] },
    { id: 'bat_giu', s: 'bat_giu', kiem: (H, B) => [['nguồn đang bật', H.hv(B, 'hv').on, H.hv(B, 'hv').on]] },
    { id: 'mag_chan', s: 'dat_mag', k: 1, chan: /ngắt nguồn trước khi đưa hoặc rút nam châm/i, kiem: (H, B) => [['nam châm đứng yên ở chỗ nghỉ', H.cach(B, 'mag') < 0.1 && H.namCham(B, 'mag').tuThe === 'khong', H.namCham(B, 'mag')]] },
    { id: 'tat_giu', s: 'tat_giu', kiem: (H, B) => [['nguồn đã tắt', !H.hv(B, 'hv').on, H.hv(B, 'hv').on]] },
    {
      id: 'mag_N', s: 'dat_mag', k: 1,
      giua: { t: 0.7, kiem: (H, B) => [['nam châm đang di chuyển', H.cach(B, 'mag') > 1.5, H.cach(B, 'mag')]] },
      kiem: (H, B) => [['nam châm ôm thân ống (co_N)', H.namCham(B, 'mag').tuThe === 'co_N' && H.namCham(B, 'mag').vao === 'crt', H.namCham(B, 'mag')], ['xoay sang +90° (N trước)', gan(H.ntPos(B, 'mag').ry, Math.PI / 2, 0.05), H.ntPos(B, 'mag').ry]],
    },
    {
      id: 'phat_mag_N', s: 'phat',
      giua: { t: 1.6, kiem: (H, B) => [['từ trường N trước: tia lệch xuống −18,9 mm', H.tia(B, 'crt').bat && gan(H.tia(B, 'crt').yMm, -18.9, 0.1), H.tia(B, 'crt')]] },
      kiem: (H, B) => [['tự ngắt & lưu ảnh −18,9 mm', !H.hv(B, 'hv').on && H.tia(B, 'crt').luuVet && gan(H.tia(B, 'crt').yMm, -18.9, 0.1), H.tia(B, 'crt')]],
    },
    {
      id: 'mag_S', s: 'dat_mag', k: 2,
      kiem: (H, B) => [['xoay 180° sang cực S phía trước (co_S)', H.namCham(B, 'mag').tuThe === 'co_S', H.namCham(B, 'mag')], ['góc xoay −90° (S trước)', gan(H.ntPos(B, 'mag').ry, -Math.PI / 2, 0.05), H.ntPos(B, 'mag').ry]],
    },
    {
      id: 'phat_mag_S', s: 'phat',
      giua: { t: 1.6, kiem: (H, B) => [['từ trường S trước: tia lệch lên +18,9 mm', H.tia(B, 'crt').bat && gan(H.tia(B, 'crt').yMm, 18.9, 0.1), H.tia(B, 'crt')]] },
      kiem: (H, B) => [['tự ngắt & lưu ảnh +18,9 mm', !H.hv(B, 'hv').on && H.tia(B, 'crt').luuVet && gan(H.tia(B, 'crt').yMm, 18.9, 0.1), H.tia(B, 'crt')]],
    },
    {
      id: 'mag_ve', s: 'dat_mag', k: 0,
      kiem: (H, B) => [['nam châm rút về lớp trước', H.namCham(B, 'mag').tuThe === 'khong' && H.cach(B, 'mag') < 0.15, H.cach(B, 'mag')]],
    },
    {
      id: 'lam_lai_th', rinse: true,
      kiem: (H, B) => [['Làm lại bàn khô: nguồn tắt, hết vệt lưu ảnh, nam châm ở chỗ nghỉ', !H.hv(B, 'hv').on && !H.tia(B, 'crt').luuVet && H.namCham(B, 'mag').tuThe === 'khong' && H.cach(B, 'mag') < 0.15, { hv: H.hv(B, 'hv'), tia: H.tia(B, 'crt') }]],
    },
  ],
  rutherford: [
    {
      id: 'la_0', s: 'doi_la', k: 0,
      giua: { t: 0.7, kiem: (H, B) => [['khung lá đang nhấc cao khỏi màn', H.ntPos(B, 'foil').y > H.ntPos(B, 'screen').y + 8, H.ntPos(B, 'foil')]] },
      kiem: (H, B) => [['0 µm: nhấc bỏ ngoài khe tâm', H.laVang(B, 'foil').dUm === 0 && H.laVang(B, 'foil').ngoai === true, H.laVang(B, 'foil')]],
    },
    {
      id: 'ban_0', s: 'ban',
      giua: { t: 2.0, kiem: (H, B) => [['cửa trập đang mở', H.src(B, 'src').on, H.src(B, 'src')], ['đang bắn 80 000 hạt đi thẳng', H.alpha(B, 'screen').bat && H.alpha(B, 'screen').nThang === 80000 && H.alpha(B, 'screen').nBat === 0, H.alpha(B, 'screen')]] },
      kiem: (H, B) => [['cửa trập tự đóng an toàn sau 4 s', !H.src(B, 'src').on, H.src(B, 'src')], ['giữ kết quả 80 000 / 0 / 0', !H.alpha(B, 'screen').bat && H.alpha(B, 'screen').luuVet && H.alpha(B, 'screen').nThang === 80000 && H.alpha(B, 'screen').nBat === 0, H.alpha(B, 'screen')]],
    },
    {
      id: 'la_04', s: 'doi_la', k: 1,
      kiem: (H, B) => [['hạ lá vàng 0,4 µm vào khe tâm', gan(H.laVang(B, 'foil').dUm, 0.4, 0.01) && H.laVang(B, 'foil').ngoai === false, H.laVang(B, 'foil')]],
    },
    {
      id: 'ban_04', s: 'ban',
      giua: { t: 2.0, kiem: (H, B) => [['cửa trập mở, đang đếm mượt (0 < k < 1)', H.src(B, 'src').on && H.alpha(B, 'screen').bat && H.alpha(B, 'screen').k > 0.2 && H.alpha(B, 'screen').k < 0.85, H.alpha(B, 'screen')]] },
      kiem: (H, B) => [['tự đóng cửa trập', !H.src(B, 'src').on, H.src(B, 'src').on], ['giữ đúng 78 690 / 1 300 / 10 hạt', H.alpha(B, 'screen').luuVet && H.alpha(B, 'screen').nThang === 78690 && H.alpha(B, 'screen').nLech === 1300 && H.alpha(B, 'screen').nBat === 10, H.alpha(B, 'screen')]],
    },
    {
      id: 'la_08', s: 'doi_la', k: 2,
      kiem: (H, B) => [['đổi lá vàng dày gấp đôi 0,8 µm', gan(H.laVang(B, 'foil').dUm, 0.8, 0.01) && H.laVang(B, 'foil').ngoai === false, H.laVang(B, 'foil')]],
    },
    {
      id: 'ban_08', s: 'ban',
      giua: { t: 2.0, kiem: (H, B) => [['đang bắn lá 0,8 µm (20 hạt bật ngược)', H.alpha(B, 'screen').bat && H.alpha(B, 'screen').nBat === 20, H.alpha(B, 'screen')]] },
      kiem: (H, B) => [['tự đóng & giữ 77 380 / 2 600 / 20 hạt', !H.src(B, 'src').on && H.alpha(B, 'screen').luuVet && H.alpha(B, 'screen').nThang === 77380 && H.alpha(B, 'screen').nLech === 2600 && H.alpha(B, 'screen').nBat === 20, H.alpha(B, 'screen')]],
    },
    { id: 'doi_e8', s: 'doi_e', k: 1, kiem: (H, B) => [['năng lượng nguồn α đổi sang 8,0 MeV', gan(H.src(B, 'src').eMeV, 8.0, 0.01), H.src(B, 'src')]] },
    { id: 'la_X', s: 'doi_la', k: 3, kiem: (H, B) => [['lắp lá ẩn X (không lộ độ dày)', H.laVang(B, 'foil').nhan === 'X' && H.laVang(B, 'foil').ngoai === false, H.laVang(B, 'foil')]] },
    { id: 'mo_giu', s: 'mo_giu', kiem: (H, B) => [['cửa trập đang mở', H.src(B, 'src').on, H.src(B, 'src').on]] },
    { id: 'la_chan', s: 'doi_la', k: 1, chan: /đóng cửa trập trước khi thay lá vàng/i, kiem: (H, B) => [['lá ẩn X không bị tháo', H.laVang(B, 'foil').nhan === 'X', H.laVang(B, 'foil')]] },
    { id: 'dong_giu', s: 'dong_giu', kiem: (H, B) => [['cửa trập đã đóng', !H.src(B, 'src').on, H.src(B, 'src').on]] },
    {
      id: 'lam_lai_rf', rinse: true,
      kiem: (H, B) => [['Làm lại bàn khô: cửa trập đóng, bộ đếm 0, hết lưu ảnh, lá về 0,4 µm', !H.src(B, 'src').on && !H.alpha(B, 'screen').luuVet && gan(H.laVang(B, 'foil').dUm, 0.4, 0.01) && !H.laVang(B, 'foil').nhan, { src: H.src(B, 'src'), alpha: H.alpha(B, 'screen'), foil: H.laVang(B, 'foil') }]],
    },
  ],
};
