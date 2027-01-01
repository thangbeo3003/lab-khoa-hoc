// BẢN KHAI SÂN KHẤU của bài BIO11-20 cho bộ máy Vật mẫu (kit/vat_mau): năm vật, mảnh có tên, chất liệu, hạt. Chỉ da_day và than_lo có nhịp (K.nhip). 2D và 3D cùng đọc tệp này.
import { MAT_NA } from './mat_na.js';
import { HAT, SO } from './mo_hinh.js';
import { CHU_KI, MOC, hinhThe, the } from './chu_ki.js';
import { taoHatTieuHoa, TUYEN, KHUNG } from './hat.js';
const m = (ten, viec, at, mau, minh_hoa) => ({ ten, viec, at, mau, ...(minh_hoa ? { minh_hoa: true } : {}) });
export const MANH = {
  he_tieu_hoa: {
    dau: m('Đầu và cổ', 'Khoang miệng nằm ở phía dưới, sau đó là họng.', [0.52, 0.11], '#a07a6c', 1), mieng: m('Miệng', 'Nghiền nhỏ thức ăn, trộn với nước bọt.', [0.485, 0.225], '#d7746c'), rang: m('Răng', 'Cắt, nghiền nhỏ thức ăn.', [0.455, 0.208], '#efe8d6'),
    nuoc_bot: m('Tuyến nước bọt', 'Tiết nước bọt có amylase, cắt tinh bột.', [0.55, 0.185], '#e3b07e', 1), thuc_quan: m('Thực quản', 'Co thành sóng, đẩy thức ăn xuống dạ dày.', [0.533, 0.31], '#d98d80', 1),
    gan: m('Gan', 'Tiết dịch mật giúp tiêu hoá lipid.', [0.41, 0.41], '#a8483c'), tui_mat: m('Túi mật', 'Trữ dịch mật do gan tiết ra.', [0.415, 0.505], '#8fae5a'), da_day: m('Dạ dày', 'Co bóp trộn thức ăn, tiết dịch vị cắt protein.', [0.622, 0.47], '#e88f84'),
    tuy_tang: m('Tuỵ', 'Tiết dịch tuỵ có nhiều enzyme đổ vào ruột non.', [0.55, 0.555], '#dda468'), ruot_non: m('Ruột non', 'Nơi tiêu hoá xong và hấp thụ phần lớn chất dinh dưỡng.', [0.50, 0.71], '#ef9a86'), ruot_gia: m('Ruột già', 'Tạo phân từ phần không tiêu hoá được.', [0.36, 0.70], '#b8706a'), truc_trang: m('Trực tràng', 'Giữ phân trước khi thải ra qua hậu môn.', [0.512, 0.90], '#a65f5a'),
  },
  da_day: {
    thuc_quan: m('Thực quản', 'Đưa thức ăn xuống dạ dày.', [0.35, 0.15], '#e8a08e'), vo_ngoai: m('Vỏ ngoài dạ dày', 'Lớp bọc ngoài, trơn và ướt.', [0.70, 0.25], '#e8a08e'), lop_co: m('Lớp cơ', 'Co thành sóng để bóp và trộn thức ăn.', [0.72, 0.50], '#c4483f'), long_da_day: m('Lòng dạ dày', 'Có nhiều nếp gấp, tiết HCl và pepsin.', [0.60, 0.67], '#a63a40'),
    mon_vi: m('Môn vị', 'Cửa cho thức ăn đi từng ít một sang ruột non.', [0.405, 0.615], '#d9605f'), ta_trang: m('Đoạn đầu ruột non', 'Nhận dịch mật và dịch tuỵ.', [0.215, 0.73], '#d9605f'),
  },
  long_ruot: {
    long_ruot: m('Lông ruột bên cạnh', 'Mặt trong ruột non phủ kín lông ruột như thế này.', [0.27, 0.45], '#cf7a70', 1), te_bao: m('Tế bào niêm mạc ruột', 'Lớp tế bào mà mọi chất dinh dưỡng phải đi qua.', [0.415, 0.40], '#e0a987', 1), vi_nhung_mao: m('Vi nhung mao', 'Sợi rất nhỏ trên tế bào, làm bề mặt hấp thụ rộng thêm.', [0.50, 0.168], '#eccf9c', 1),
    mao_mach: m('Mạch máu nhỏ', 'Nhận đường đơn, amino acid.', [0.445, 0.56], '#d6302f', 1), tinh_mach: m('Tĩnh mạch', 'Đưa máu mang chất dinh dưỡng đi.', [0.72, 0.78], '#3f5fc4', 1), bach_huyet: m('Mạch bạch huyết', 'Nhận phần lớn chất từ lipid.', [0.50, 0.46], '#e6dc86', 1), thanh_ruot: m('Thành ruột non', 'Lớp nền có cơ, co lại để đẩy thức ăn.', [0.25, 0.81], '#a85a50', 1),
  },
  thuy_tuc: {
    tua: m('Tua miệng', 'Bắt con mồi, đưa vào miệng.', [0.70, 0.095], '#b3ad5a', 1), mieng_tt: m('Miệng', 'Lỗ duy nhất: thức ăn vào và chất thải ra đều ở đây.', [0.52, 0.25], '#e0a852', 1), lop_trong: m('Tế bào thành túi tiêu hoá', 'Tiết enzyme vào túi, rồi nhận mảnh thức ăn nhỏ.', [0.60, 0.55], '#cf8450', 1), lop_ngoai: m('Lớp tế bào ngoài', 'Che chở bên ngoài cơ thể.', [0.375, 0.55], '#a39a4c', 1), moi: m('Con mồi', 'Động vật nhỏ sống trong nước.', [0.23, 0.10], '#c4c8bc', 1),
  },
  than_lo: {
    co_ao: m('Tế bào cổ áo', 'Bắt vụn thức ăn trong nước rồi tiêu hoá bên trong tế bào.', [0.605, 0.49], '#dd9660', 1), roi: m('Roi', 'Đập để kéo nước chảy qua.', [0.705, 0.31], '#f0ddae', 1), amip: m('Tế bào amip', 'Tiêu hoá vụn thức ăn, mang chất dinh dưỡng cho tế bào khác.', [0.625, 0.605], '#8b6cc0', 1), bi_mo: m('Lớp tế bào ngoài', 'Phủ mặt ngoài và viền lỗ nước.', [0.50, 0.695], '#c47e62', 1), chat_nen: m('Lớp giữa', 'Lớp keo, có tế bào amip di chuyển.', [0.47, 0.60], '#b9917c', 1),
  },
};
const LOAI = { he_tieu_hoa: { dau: 'da', mieng: 'goc_mieng', rang: 'goc_rang', nuoc_bot: 'tuyen', thuc_quan: 'thuc', gan: 'gan', tui_mat: 'mat', da_day: 'goc', tuy_tang: 'goc', ruot_non: 'goc', ruot_gia: 'goc', truc_trang: 'goc' }, long_ruot: { long_ruot: 'nhung', te_bao: 'bieu_mo', vi_nhung_mao: 'long_mao', mao_mach: 'mao_do', tinh_mach: 'mao_do', bach_huyet: 'bach', thanh_ruot: 'co_tron' }, thuy_tuc: { tua: 'bi_ngoai', mieng_tt: 'bi_mieng', lop_trong: 'bi_trong', lop_ngoai: 'bi_ngoai', moi: 'mo_moi' }, than_lo: { co_ao: 'te_co', roi: 'roi', amip: 'te_amip', bi_mo: 'te_bi', chat_nen: 'keo' } };
/* vùng nhìn: tâm (u, v), bề rộng và cao so với ảnh 2D, ôm sát phần cần nhìn; 3D và 2D cùng đọc */
const VUNG = {
  he_tieu_hoa: { ca: { u: 0.5, v: 0.5, w: 0.42, h: 0.92 }, mieng: { u: 0.505, v: 0.178, w: 0.24, h: 0.215 }, da_day: { u: 0.555, v: 0.465, w: 0.30, h: 0.30 }, ruot_non: { u: 0.50, v: 0.66, w: 0.38, h: 0.42 }, ruot_gia: { u: 0.51, v: 0.75, w: 0.40, h: 0.44 }, bung: { u: 0.50, v: 0.64, w: 0.40, h: 0.62 } },
  da_day: { ca: { u: 0.5, v: 0.5, w: 0.70, h: 0.92 }, ta: { u: 0.37, v: 0.75, w: 0.52, h: 0.44 } }, long_ruot: { ca: { u: 0.5, v: 0.485, w: 0.92, h: 0.76 } }, thuy_tuc: { ca: { u: 0.5, v: 0.5, w: 0.88, h: 0.93 } }, than_lo: { ca: { u: 0.5, v: 0.50, w: 0.92, h: 0.52 } },
};
const CO_HAT = { mieng: 0.34, da_day: 0.42, ruot_non: 0.56, ruot_gia: 0.62, bung: 0.66, ta: 0.62 };
const vungCua = (v, S) => VUNG[v][S.vung] || VUNG[v].ca;
const TRONG = { he_tieu_hoa: { thuc_quan: 0.42, da_day: 0.42, ruot_non: 0.42, ruot_gia: 0.42, truc_trang: 0.42 }, da_day: { vo_ngoai: 1, lop_co: 1 }, long_ruot: { mao_mach: 0.3, tinh_mach: 0.3, bach_huyet: 0.3 }, thuy_tuc: {}, than_lo: { co_ao: 1 } }, PHU = { than_lo: { co_ao: 0.66 } };
export const K = {
  nha: new URL('../../../assets/models/s11_tieu_hoa/', import.meta.url), vat: ['he_tieu_hoa', 'da_day', 'long_ruot', 'thuy_tuc', 'than_lo'], MANH, MAT_NA, KHUNG, RA: 0, TUYEN,
  toaDo: (v, u, w, y = 0) => [(u - 0.5) * KHUNG, (0.5 - w) * KHUNG + MAT_NA[v].cao / 2, -y],
  /* loaiMo, MO_SO phải trùng loai_mo, MO_SO trong tools/tieu_hoa_chung.py (ảnh 2D render từ đó); phép thử tools/vat_mau_loai_mo.py --bai=tieu_hoa_chung */
  loaiMo: (v, id) => (v === 'da_day' ? 'goc' : LOAI[v][id]),
  MO_SO: { da: { nham: 0.55, to: 0, L: 0.16 }, thuc: { nham: 0.34, to: 0, L: 0.24 }, luoi: { nham: 0.36, to: 0, L: 0.24 }, men: { nham: 0.22, to: 0, L: 0.60 }, tuyen: { nham: 0.40, to: 0, L: 0.32 }, goc: { nham: 0.32, to: 0, L: 0.24 }, goc_rang: { nham: 0.22, to: 0, L: 0.55 }, goc_mieng: { nham: 0.38, to: 0, L: 0.20 }, gan: { nham: 0.27, to: 0, L: 0.06 }, mat: { nham: 0.24, to: 0, L: 0.10 }, nhung: { nham: 0.40, to: 0, L: 0.26 }, bieu_mo: { nham: 0.36, to: 0, L: 0.32 }, long_mao: { nham: 0.42, to: 0, L: 0.50 }, mao_do: { nham: 0.32, to: 0.85, L: 0.18 }, bach: { nham: 0.32, to: 0.85, L: 0.31 }, co_tron: { nham: 0.36, to: 0, L: 0.30 }, bi_ngoai: { nham: 0.36, to: 0, L: 0.24 }, bi_trong: { nham: 0.36, to: 0, L: 0.24 }, bi_mieng: { nham: 0.34, to: 0, L: 0.34 }, mo_moi: { nham: 0.30, to: 0, L: 0.34 }, te_co: { nham: 0.36, to: 0, L: 0.28 }, roi: { nham: 0.34, to: 0, L: 0.60 }, te_amip: { nham: 0.32, to: 0, L: 0.16 }, te_bi: { nham: 0.38, to: 0, L: 0.24 }, keo: { nham: 0.30, to: 0, L: 0.24 } },
  coVan: () => true, chiDan: true, khit: { ben: 0 }, dongHo: { CHU_KI, MOC, hinhThe }, nhip: ['da_day', 'than_lo'], the,
  phu: { thuy_tuc: ['moi'] }, an: (v, id, S) => (id === 'moi' && !S.moi) || (S.vung === 'mieng' && /^(gan|tui_mat|da_day|tuy_tang)$/.test(id)), /* xem miệng: cất cơ quan bụng khỏi mép khung */ ngSau: 0.03,
  khung3d: (v, S = {}) => { const q = vungCua(v, S); return { dx: (q.u - 0.5) * KHUNG, dy: (0.5 - q.v) * KHUNG, w: q.w * KHUNG, h: q.h * KHUNG }; },
  khung2d: (v, S = {}) => ({ ...vungCua(v, S) }),
  /* chang: chặng đang xem ở ống tiêu hoá · sua: 'co' | 'thieu' lactase · dd: việc của dạ dày · mat: 'co' | 'khong' dịch mật · tt: bước của thuỷ tức · moi: còn thấy con mồi */
  bien: () => ({ chang: null, sua: null, dd: null, mat: null, tt: null, moi: false, vung: null }),
  hatToiDa: 260, taoHat: (T, toiDa, tong, v, S) => taoHatTieuHoa(v, S, toiDa), mauHat: (k) => HAT[k].mau, hinhHat: (k, S) => ({ hinh: HAT[k].hinh, to: HAT[k].to * (CO_HAT[S?.vung] || 1) }), /* phóng gần thì hạt nhỏ lại, không che cơ quan */
  trongKhiChay: (v, id) => TRONG[v][id] || false, phuNhip: (v, id) => PHU[v]?.[id],
};
/* dòng ghi công mẫu CC BY, hiện ở bảng phải và trong NGUON.md */
export const GHI_CONG = { da_day: ['Stomach', 'SAIKIRAN PANDHINA', '29b78b9373c943a8bb6c5c2cf4592967'], he_tieu_hoa_3: ['Small and large intestine', 'antonia.sundberg', '8a1ca8e3ca224cdeb9264674416bde38'], he_tieu_hoa_4: ['Stomach', 'SAIKIRAN PANDHINA', '29b78b9373c943a8bb6c5c2cf4592967'], he_tieu_hoa: ['Human liver and gallbladder', 'ElliotSS', '6c4e9bd0d49f4828b804259330c0c6c4'], he_tieu_hoa_2: ['Pancreas', 'CAPTAAINRO', '393c64c5d3644a5ea9a598354ce6e749'], he_tieu_hoa_5: ['Human mouth detailed', 'Mince', '522eda0ec0e3413a914b1b298a791320'] };
export { SO };
