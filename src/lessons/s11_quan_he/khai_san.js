// BẢN KHAI SÂN KHẤU của bài BIO11-50 cho bộ máy Vật mẫu (kit/vat_mau): ba vật, mảnh có tên, chất liệu, hạt. Người có nhịp thở và nhịp tim (K.nhip); khí khổng mở, khép là hai mảnh thay nhau (K.an). 2D và 3D cùng đọc tệp này.
import { MAT_NA } from './mat_na.js';
import { HAT, SO } from './mo_hinh.js';
import { CHU_KI, MOC, hinhThe, the } from './chu_ki.js';
import { taoHatQuanHe, TUYEN, KHUNG } from './hat.js';
const m = (ten, viec, at, mau, minh_hoa) => ({ ten, viec, at, mau, ...(minh_hoa ? { minh_hoa: true } : {}) });
export const MANH = {
  co_the: {
    da: m('Thân người', 'Da toả nhiệt và ra mồ hôi khi nóng.', [0.333, 0.241], '#b08a70'), khi_quan: m('Khí quản', 'Đường khí vào và ra khỏi phổi.', [0.502, 0.12], '#e8a08a'), phoi: m('Phổi', 'Đưa O₂ vào máu, lấy CO₂ từ máu ra.', [0.435, 0.23], '#e07a88'), tim: m('Tim', 'Đẩy máu đi khắp cơ thể.', [0.507, 0.297], '#d64540'),
    gan: m('Gan', 'Điều hoà glucose trong máu, làm ra urea.', [0.465, 0.367], '#a0583c'), da_day: m('Dạ dày', 'Chứa và tiêu hoá thức ăn.', [0.555, 0.393], '#e8a48c'), ruot_non: m('Ruột non', 'Đưa chất dinh dưỡng vào máu.', [0.5, 0.54], '#f0a898'), ruot_gia: m('Ruột già', 'Lấy lại nước, tạo phân.', [0.449, 0.56], '#b87068'),
    than: m('Thận', 'Lọc urea ra khỏi máu, giữ lại nước khi cần.', [0.606, 0.46], '#b0504a'), mau_giau: m('Mạch máu giàu O₂', 'Đưa O₂, glucose tới các cơ quan.', [0.565, 0.72], '#e22c2c', 1), mau_ngheo: m('Mạch máu nghèo O₂', 'Đưa máu về tim, chở theo CO₂.', [0.405, 0.72], '#5468d6', 1), co_dui: m('Cơ đùi', 'Dùng O₂ và glucose để chạy.', [0.383, 0.80], '#c4524c', 1),
  },
  cay: {
    la: m('Lá', 'Quang hợp tạo đường, thoát hơi nước.', [0.461, 0.129], '#5cae3c'), than_cay: m('Thân cây, cắt mở', 'Vẽ to hơn thật để thấy các mạch.', [0.462, 0.215], '#b4c480', 1), mach_go: m('Mạch gỗ', 'Đưa nước, muối khoáng từ rễ lên lá.', [0.477, 0.38], '#7cb8e8', 1), mach_ray: m('Mạch rây', 'Đưa đường từ lá xuống nuôi rễ.', [0.447, 0.46], '#f0a040', 1), re: m('Rễ', 'Hút nước, muối khoáng. Cần đường và O₂ để sống.', [0.462, 0.677], '#e6d6a8', 1), dat: m('Đất', 'Chứa nước và muối khoáng.', [0.229, 0.852], '#7c6248', 1),
  },
  la_cat: {
    bieu_bi: m('Biểu bì', 'Lớp ngoài, che chở cho lá.', [0.678, 0.262], '#d2dcae', 1), mo_giau: m('Tế bào mô giậu', 'Nhiều lục lạp, quang hợp mạnh.', [0.328, 0.416], '#9cc654', 1), luc_lap: m('Lục lạp', 'Nơi quang hợp, tạo đường và O₂.', [0.288, 0.305], '#4c9a34', 1), mo_xop: m('Tế bào mô xốp', 'Giữa các tế bào có khoảng trống cho khí đi qua.', [0.756, 0.637], '#b4cc78', 1),
    go_la: m('Mạch gỗ', 'Đưa nước từ rễ tới lá.', [0.503, 0.528], '#8fc4ec', 1), ray_la: m('Mạch rây', 'Đưa đường đi khỏi lá.', [0.489, 0.57], '#f0a850', 1), kk_mo: m('Khí khổng', 'Đang mở. CO₂ vào, O₂ và hơi nước ra.', [0.285, 0.735], '#8cc45c', 1), kk_khep: m('Khí khổng', 'Đang khép để giữ nước.', [0.285, 0.735], '#8cc45c', 1),
  },
};
const goc = (...ids) => Object.fromEntries(ids.map((i) => [i, 'goc']));
const LOAI = {
  co_the: { ...goc('da', 'khi_quan', 'phoi', 'tim', 'da_day', 'ruot_non', 'ruot_gia'), gan: 'gan', than: 'vo_than', mau_giau: 'mao', mau_ngheo: 'mao', co_dui: 'co' }, cay: { la: 'goc_la', than_cay: 'than_cay', mach_go: 'go', mach_ray: 'ray', re: 're', dat: 'dat' },
  la_cat: { bieu_bi: 'bieu_bi', mo_giau: 'giau', luc_lap: 'luc_lap', mo_xop: 'mo_xop', go_la: 'go', ray_la: 'ray', kk_mo: 'hat_dau', kk_khep: 'hat_dau' },
};
/* vùng nhìn: tâm (u, v), bề rộng và cao so với ảnh 2D, ôm sát phần cần nhìn; 3D và 2D cùng đọc */
const VUNG = { co_the: { ca: { u: 0.482, v: 0.5, w: 0.52, h: 0.94 }, nuoc: { u: 0.482, v: 0.5, w: 0.72, h: 0.94 } }, cay: { ca: { u: 0.5, v: 0.5, w: 0.90, h: 0.94 } }, la_cat: { ca: { u: 0.5, v: 0.52, w: 0.94, h: 0.66 } } };
const CO_HAT = { co_the: 0.56, cay: 0.62, la_cat: 0.85 };
const vungCua = (v, S) => VUNG[v][S.vung] || VUNG[v].ca;
const TRONG = { co_the: { khi_quan: 1, da_day: 0.45, ruot_non: 0.45, ruot_gia: 0.45, mau_giau: 0.3, mau_ngheo: 0.3 }, cay: { mach_go: 0.3, mach_ray: 0.3 }, la_cat: {} };
export const K = {
  nha: new URL('../../../assets/models/s11_quan_he/', import.meta.url), vat: ['co_the', 'cay', 'la_cat'], MANH, MAT_NA, KHUNG, RA: 0, TUYEN,
  toaDo: (v, u, w, y = 0) => [(u - 0.5) * KHUNG, (0.5 - w) * KHUNG + MAT_NA[v].cao / 2, -y],
  /* loaiMo, MO_SO phải trùng loai_mo, MO_SO trong tools/quan_he_chung.py (ảnh 2D render từ đó); phép thử dev/vat_mau_loai_mo.test.py quan_he_chung */
  loaiMo: (v, id) => LOAI[v][id],
  MO_SO: { goc: { nham: 0.36, to: 0, L: 0.22 }, gan: { nham: 0.27, to: 0, L: 0.06 }, vo_than: { nham: 0.38, to: 0, L: 0.16 }, mao: { nham: 0.32, to: 0.85, L: 0.20 }, co: { nham: 0.46, to: 0, L: 0.16, uot: 0.3 }, goc_la: { nham: 0.42, to: 0, L: 0.12, uot: 0.22 }, than_cay: { nham: 0.44, to: 0, L: 0.42, uot: 0.35 }, go: { nham: 0.34, to: 0, L: 0.36 }, ray: { nham: 0.34, to: 0, L: 0.42 }, re: { nham: 0.46, to: 0, L: 0.50, uot: 0.15, sang: 0.86 }, dat: { nham: 0.80, to: 0, L: 0.05, uot: 0 }, bieu_bi: { nham: 0.30, to: 0, L: 0.60, uot: 0.3, sang: 0.84 }, giau: { nham: 0.32, to: 0, L: 0.34 }, luc_lap: { nham: 0.34, to: 0, L: 0.08 }, mo_xop: { nham: 0.32, to: 0, L: 0.44 }, hat_dau: { nham: 0.32, to: 0, L: 0.22 } },
  coVan: () => true, chiDan: true, khit: { ben: 0 }, dongHo: { CHU_KI, MOC, hinhThe }, nhip: ['co_the'], the,
  phu: { la_cat: ['kk_mo', 'kk_khep'] }, an: (v, id, S) => (id === 'kk_mo' ? S.dat === 'kho' : id === 'kk_khep' ? S.dat !== 'kho' : false), ngSau: 0.03,
  khung3d: (v, S = {}) => { const q = vungCua(v, S); return { dx: (q.u - 0.5) * KHUNG, dy: (0.5 - q.v) * KHUNG, w: q.w * KHUNG, h: q.h * KHUNG }; },
  khung2d: (v, S = {}) => ({ ...vungCua(v, S) }),
  /* chat: 'oxi' | 'duong' | 'thai' (theo một chất; trống = xem máu) · troi: 'mat' | 'nong' · dat: 'am' | 'kho' */
  bien: () => ({ chat: null, troi: null, dat: null, vung: null }),
  hatToiDa: 260, taoHat: (T, toiDa, tong, v, S) => taoHatQuanHe(v, S, toiDa), mauHat: (k) => HAT[k].mau, hinhHat: (k, S) => ({ hinh: HAT[k].hinh, to: HAT[k].to * (CO_HAT[S?.hien?.[0]] || 1) }), /* mỗi vật một cỡ hạt, không che mảnh nhỏ */
  trongKhiChay: (v, id) => TRONG[v][id] || false, phuNhip: (v, id) => ({ mau_giau: 0.34, mau_ngheo: 0.34, ruot_non: 0.26 })[id], nenNhip: (v, id) => ({ mau_giau: 0.28, mau_ngheo: 0.46, ruot_non: 0.22, ruot_gia: 0.22, da_day: 0.36, khi_quan: 0.42 })[id], /* mức phủ ở 2D lúc chảy, đo cho khớp 3D */
};
/* dòng ghi công mẫu CC BY, hiện ở bảng phải và trong NGUON.md */
export const GHI_CONG = { co_the: ['Human No Organs', 'Samwell82', 'ca60aebca06541a2bf8c6b9f575cc4df'], co_the_2: ['Realistic Human Lungs', 'neshallads', 'ce09f4099a68467880f46e61eb9a3531'], co_the_3: ['Realistic Human Heart', 'neshallads', '3f8072336ce94d18b3d0d055a1ece089'], co_the_4: ['Human liver and gallbladder', 'ElliotSS', '6c4e9bd0d49f4828b804259330c0c6c4'], co_the_5: ['Stomach', 'SAIKIRAN PANDHINA', '29b78b9373c943a8bb6c5c2cf4592967'], co_the_6: ['Small and large intestine', 'antonia.sundberg', '8a1ca8e3ca224cdeb9264674416bde38'], co_the_7: ['Human Kidney', 'neshallads', 'e1476ceb1e3b4412af5418eee9c5ed08'], cay: ['Baby Tomato Plant Scan (Low Poly)', 'marcosramone25', '3febc177a4d44144a83d8ed6a971cef4'] };
export { SO };
