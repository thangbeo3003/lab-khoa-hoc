// BẢN KHAI SÂN KHẤU của bài BIO11-26 cho bộ máy Vật mẫu (kit/vat_mau): bốn vật, mảnh có tên, chất liệu, hạt. Bài này KHÔNG có nhịp đập nên không khai dongHo. 2D và 3D cùng đọc tệp này.
import { MAT_NA } from './mat_na.js';
import { HAT, SO, mauNuocTieu } from './mo_hinh.js';
import { taoHatThan, TUYEN, KHUNG } from './hat.js';
const m = (ten, viec, at, mau, minh_hoa) => ({ ten, viec, at, mau, ...(minh_hoa ? { minh_hoa: true } : {}) });
export const MANH = {
  he_tiet_nieu: {
    than_phai: m('Thận phải', 'Lọc máu, tạo nước tiểu.', [0.345, 0.27], '#c65a4e'), than_trai: m('Thận trái', 'Lọc máu, tạo nước tiểu.', [0.665, 0.24], '#c65a4e'),
    dong_mach: m('Động mạch', 'Đưa máu tới thận.', [0.52, 0.10], '#d6302f'), tinh_mach: m('Tĩnh mạch', 'Đưa máu đã lọc ra khỏi thận.', [0.48, 0.13], '#3f5fc4'),
    nieu_quan_phai: m('Niệu quản phải', 'Dẫn nước tiểu từ thận phải xuống bàng quang.', [0.436, 0.66], '#d8a93c', 1), nieu_quan_trai: m('Niệu quản trái', 'Dẫn nước tiểu từ thận trái xuống bàng quang.', [0.561, 0.66], '#d8a93c', 1),
    bang_quang: m('Bàng quang', 'Chứa nước tiểu trước khi thải ra ngoài qua niệu đạo.', [0.5, 0.83], '#cf8a72', 1),
  },
  than_cat: {
    nua_truoc: m('Quả thận còn nguyên', 'Kéo thanh dưới hình để mở dọc quả thận.', [0.45, 0.42], '#c65a4e', 1), mat_ngoai: m('Mặt ngoài quả thận', 'Phía sau của quả thận.', [0.615, 0.815], '#b14c40', 1),
    phan_vo: m('Phần vỏ', 'Lớp ngoài, có các cầu thận lọc máu.', [0.67, 0.31], '#e08a6c'), phan_tuy: m('Phần tuỷ', 'Lớp trong, gồm các tháp có ống góp chạy qua.', [0.47, 0.72], '#b23a40'),
    be_than: m('Bể thận', 'Hứng nước tiểu từ các ống góp.', [0.665, 0.475], '#e7c98f'), nieu_quan: m('Niệu quản', 'Dẫn nước tiểu từ bể thận xuống bàng quang.', [0.818, 0.74], '#d8a93c'),
    dong_mach: m('Động mạch', 'Đưa máu vào thận rồi chia nhánh nhỏ dần.', [0.735, 0.452], '#d6302f'), tinh_mach: m('Tĩnh mạch', 'Gom máu đã lọc ra khỏi thận.', [0.72, 0.415], '#3f5fc4'), soi: m('Sỏi thận', 'Chặn đường nước tiểu xuống niệu quản.', [0.752, 0.533], '#7d6237', 1),
  },
  nephron: {
    dm_den: m('Tiểu động mạch đến', 'Đưa máu vào quản cầu.', [0.10, 0.345], '#d6302f', 1), dm_di: m('Tiểu động mạch đi', 'Đưa máu rời quản cầu.', [0.33, 0.084], '#c44a63', 1),
    quan_cau: m('Quản cầu', 'Búi mao mạch, nơi máu được lọc.', [0.275, 0.29], '#e04a43', 1), nang_bowman: m('Nang Bowman', 'Bọc quanh quản cầu, hứng dịch lọc.', [0.235, 0.397], '#d79a6a', 1),
    ong_than: m('Ống thận', 'Đưa chất cần dùng về máu, nhận thêm chất thải từ máu.', [0.418, 0.60], '#d98d80', 1), ong_gop: m('Ống góp', 'Nhận nước tiểu của nhiều nephron, hấp thụ bớt nước.', [0.862, 0.66], '#d8a93c', 1),
    mao_mach: m('Mao mạch quanh ống thận', 'Nhận lại nước và chất cần dùng từ ống thận.', [0.60, 0.70], '#8a63c4', 1),
  },
  gan_tuy: {
    gan: m('Gan', 'Trữ glucose hoặc thả glucose vào máu.', [0.30, 0.26], '#a8483c'), tui_mat: m('Túi mật', 'Chứa mật do gan tiết ra.', [0.355, 0.477], '#6f9a4e'), tuy_tang: m('Tuỵ', 'Tiết insulin và glucagon vào máu.', [0.74, 0.69], '#dda468'),
    ta_trang: m('Tá tràng', 'Đoạn đầu của ruột non, ôm lấy đầu tuỵ.', [0.36, 0.86], '#cf7a6d'), mach_noi: m('Mạch máu nối tuỵ với gan', 'Đưa hormone và glucose tới gan.', [0.58, 0.47], '#8a63c4', 1),
  },
};
const LOAI = { he_tiet_nieu: { than_phai: 'vo_than', than_trai: 'vo_than', dong_mach: 'mach_do', tinh_mach: 'mach_xanh', nieu_quan_phai: 'co_tron', nieu_quan_trai: 'co_tron', bang_quang: 'bong' }, than_cat: { nua_truoc: 'vo_than', mat_ngoai: 'vo_than', phan_vo: 'vo', phan_tuy: 'tuy', be_than: 'be', nieu_quan: 'be', dong_mach: 'mach_do', tinh_mach: 'mach_xanh', soi: 'soi' }, nephron: { dm_den: 'mao_do', dm_di: 'mao_do', quan_cau: 'mao_do', nang_bowman: 'nang', ong_than: 'ong', ong_gop: 'gop', mao_mach: 'mao_xanh' }, gan_tuy: { gan: 'gan', tui_mat: 'mat', tuy_tang: 'tuy_tang', ta_trang: 'ruot', mach_noi: 'mach_xanh' } };
/* vùng nhìn: tâm (u, v), bề rộng và cao so với ảnh 2D, ôm sát vật; 3D và 2D cùng đọc. Khuôn tự đặt vùng này vào phần sân khấu còn trống (khit) */
const VUNG = {
  he_tiet_nieu: { ca: { u: 0.5, v: 0.5, w: 0.54, h: 0.92 } }, gan_tuy: { ca: { u: 0.5, v: 0.5, w: 0.86, h: 0.90 } },
  than_cat: { ca: { u: 0.5, v: 0.462, w: 0.70, h: 0.85 }, soi: { u: 0.5, v: 0.5, w: 0.70, h: 0.92 } }, /* khung theo quả thận, đuôi niệu quản chạm mép dưới; màn có sỏi thì thấy cả niệu quản dưới sỏi */
  nephron: { ca: { u: 0.5, v: 0.5, w: 0.90, h: 0.88 }, loc: { u: 0.28, v: 0.265, w: 0.51, h: 0.38 }, tai: { u: 0.47, v: 0.49, w: 0.78, h: 0.92 }, tiet: { u: 0.47, v: 0.50, w: 0.66, h: 0.72 }, gop: { u: 0.80, v: 0.52, w: 0.60, h: 0.82 } },
};
const vungCua = (v, S) => VUNG[v][v === 'than_cat' && S.soi ? 'soi' : S.vung] || VUNG[v].ca;
const TIEU = [246, 208, 84];
export const K = {
  nha: new URL('../../../assets/models/s11_bai_tiet/', import.meta.url), vat: ['he_tiet_nieu', 'than_cat', 'nephron', 'gan_tuy'], MANH, MAT_NA, KHUNG, RA: 0, TUYEN,
  toaDo: (v, u, w, y = 0) => [(u - 0.5) * KHUNG, (0.5 - w) * KHUNG + MAT_NA[v].cao / 2, -y],
  /* loaiMo, MO_SO phải trùng loai_mo, MO_SO trong tools/than_chung.py (ảnh 2D render từ đó); phép thử dev/vat_mau_loai_mo.test.py */
  loaiMo: (v, id) => LOAI[v][id],
  MO_SO: { vo_than: { nham: 0.38, to: 0, L: 0.16 }, vo: { nham: 0.44, to: 0, L: 0.26 }, tuy: { nham: 0.55, to: 0, L: 0.14 }, be: { nham: 0.30, to: 0, L: 0.55 }, mach_do: { nham: 0.30, to: 0.85, L: 0.36 }, mach_xanh: { nham: 0.30, to: 0.85, L: 0.36 }, soi: { nham: 0.55, to: 0, L: 0.40 }, bong: { nham: 0.34, to: 0, L: 0.30 }, co_tron: { nham: 0.36, to: 0, L: 0.30 }, mao_do: { nham: 0.32, to: 0.85, L: 0.36 }, mao_xanh: { nham: 0.32, to: 0.85, L: 0.36 }, nang: { nham: 0.36, to: 0, L: 0.30 }, ong: { nham: 0.38, to: 0, L: 0.26 }, gop: { nham: 0.40, to: 0, L: 0.30 }, gan: { nham: 0.27, to: 0, L: 0.06 }, mat: { nham: 0.24, to: 0, L: 0.10 }, tuy_tang: { nham: 0.40, to: 0, L: 0.32 }, ruot: { nham: 0.32, to: 0, L: 0.24 } },
  coVan: () => true, /* cả bốn vật đã nướng vân mô */ chiDan: true, khit: { ben: 0 },
  nap: { vat: 'than_cat', manh: 'nua_truoc', goc: 118 }, phu: { than_cat: ['soi'] }, an: (v, id, S) => id === 'soi' && !S.soi, ngSau: 0.03,
  khung3d: (v, S = {}) => { const q = vungCua(v, S); return { dx: (q.u - 0.5) * KHUNG, dy: (0.5 - q.v) * KHUNG, w: q.w * KHUNG, h: q.h * KHUNG }; },
  khung2d: (v, S = {}) => ({ ...vungCua(v, S) }),
  /* adh: mức ADH 0–1 · ap: áp suất lọc · ca: 'an' | 'doi' · tat: khâu bị tắt · soi: có sỏi · sang: 0–3 đường nước tiểu sáng tới đâu · dam: độ đậm nước tiểu trong ống góp */
  bien: () => ({ adh: 0.5, ap: 1, ca: null, tat: null, soi: false, sang: 0, dam: null, hienADH: false, vung: null }),
  hatToiDa: 260, taoHat: (T, toiDa, tong, v, S) => taoHatThan(v, S, toiDa), mauHat: (k) => HAT[k].mau, hinhHat: (k) => HAT[k],
  trongKhiChay: (v, id) => (v === 'nephron' && (id === 'quan_cau' ? 0.2 : /^(dm_|mao_mach)/.test(id))) || (v === 'gan_tuy' && (id === 'mach_noi' || id === 'gan')) || (v === 'he_tiet_nieu' && /^(nieu_quan|bang_quang)/.test(id)),
  nhuom2d: true, nhuom: (v, id, S) => (v === 'he_tiet_nieu' && ((S.sang > 0.8 && /^nieu/.test(id)) || (S.sang > 2 && id === 'bang_quang')) ? TIEU : v === 'nephron' && id === 'ong_gop' && S.dam != null ? mauNuocTieu(S.dam) : null),
};
/* dòng ghi công mẫu CC BY, hiện ở bảng phải và trong NGUON.md */
export const GHI_CONG = { he_tiet_nieu: ['Human Kidney', 'neshallads', 'e1476ceb1e3b4412af5418eee9c5ed08'], than_cat: ['Kidney Cross-section', 'thunderpig', 'b59cc02d4e964af7a2c1fcb0001919d8'], gan_tuy: ['Human liver and gallbladder', 'ElliotSS', '6c4e9bd0d49f4828b804259330c0c6c4'], gan_tuy_2: ['Human Pancreas Cross section', 'arloopa', 'f7b30e11b5df445fbdfe0e262e777c85'], gan_tuy_3: ['Pancreas', 'CAPTAAINRO', '393c64c5d3644a5ea9a598354ce6e749'] };
export { SO };
