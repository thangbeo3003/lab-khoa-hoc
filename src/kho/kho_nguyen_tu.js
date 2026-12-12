// KHO ĐỒ HỌ NGUYÊN TỬ (BM_05, CHEM10-07 Thomson + Rutherford): 2 bàn thiết bị khô không kệ KE, không chai, giữ cụm rửa chuẩn SINK, WASH, WASTE (rinse(50)).
// Dùng chung cho kho_do_ban.js (soát KD1 6 món mới: hv_supply, cathode_tube, magnet, alpha_src, gold_foil, fluor_screen) và mẫu cho pha 2.
import { SINK, WASH, WASTE, rinse } from '../kit/khuon_ban.js';

export const ITEMS_THOMSON = [
  { id: 'hv', kind: 'hv_supply', at: [-1.4, 0.05], opts: { maxUaKv: 10, maxUeKv: 1.0, donVi: 'kV' }, tag: 'Nguồn cao thế · tắt', lop: 'giua', tram: 'th' },
  { id: 'crt', kind: 'cathode_tube', at: [1.0, 0.05], opts: { rMm: 45 }, tag: 'Ống phóng điện', lop: 'giua', tram: 'th' },
  { id: 'mag', kind: 'magnet', at: [-2.4, 1.35], opts: { bMt: 0.50, pol: 'N' }, tag: 'Nam châm chữ U', lop: 'truoc' },
  SINK, WASH, WASTE,
];

export const ITEMS_RUTHERFORD = [
  { id: 'src', kind: 'alpha_src', at: [-1.5, 0.05], opts: { eMeV: 5.0, shutter: false }, tag: 'Nguồn α · đóng', lop: 'giua', tram: 'rf' },
  { id: 'screen', kind: 'fluor_screen', at: [0.9, 0.05], opts: { arcDeg: 340, rCm: 11.0 }, tag: 'Màn ZnS 340°', lop: 'giua', tram: 'rf' },
  { id: 'foil', kind: 'gold_foil', in: 'screen', at: [0, 0.12, 0], opts: { dUm: 0.4 }, tag: 'Lá Au · 0,4 µm' },
  SINK, WASH, WASTE,
];

export const BAN_NGUYEN_TU = [
  {
    id: 'thomson',
    name: 'Thomson: nguồn cao thế, ống phóng điện, nam châm chữ U',
    mon: ['hv_supply', 'cathode_tube', 'magnet'],
    rinse: rinse(50),
    items: ITEMS_THOMSON,
    init(B) {
      if (B.doc) B.doc('hv', { uaKv: 5.0, uaDat: 5.0, ueKv: 0.5, polE: 1 });
      if (B.tia) B.tia('crt', { bat: true, luuVet: true, yMm: 15.0, ueKv: 0.5, polE: 1, k: 1 });
    },
  },
  {
    id: 'rutherford',
    name: 'Rutherford: nguồn α, lá vàng, màn huỳnh quang ZnS',
    mon: ['alpha_src', 'gold_foil', 'fluor_screen'],
    rinse: rinse(50),
    items: ITEMS_RUTHERFORD,
    init(B) {
      if (B.doc) B.doc('src', 5.0, 'MeV');
      if (B.laVang) B.laVang('foil', { dUm: 0.4, ngoai: false });
      if (B.alpha) B.alpha('screen', { bat: false, luuVet: true, dUm: 0.4, eMeV: 5.0, nThang: 78690, nLech: 1300, nBat: 10, k: 1 });
    },
  },
];
