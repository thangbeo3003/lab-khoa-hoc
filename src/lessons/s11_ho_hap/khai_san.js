// BẢN KHAI SÂN KHẤU của bài BIO11-21 cho bộ máy Vật mẫu (kit/vat_mau): tám vật, mảnh có tên, chất liệu, hạt. Người và chim có nhịp thở (K.nhip); cá có nắp mang úp mở (K.nap). 2D và 3D cùng đọc tệp này.
import { MAT_NA } from './mat_na.js';
import { HAT, SO } from './mo_hinh.js';
import { CHU_KI, MOC, hinhThe, the } from './chu_ki.js';
import { taoHatHoHap, TUYEN, KHUNG } from './hat.js';
const m = (ten, viec, at, mau, minh_hoa) => ({ ten, viec, at, mau, ...(minh_hoa ? { minh_hoa: true } : {}) });
export const MANH = {
  he_ho_hap: {
    hong: m('Họng', 'Ngã ba của đường thở và đường ăn.', [0.5, 0.09], '#cc8f80'), thanh_quan: m('Thanh quản', 'Cửa vào khí quản, có dây thanh. Phần màu cam phía trước là tuyến giáp.', [0.497, 0.2], '#9a8a86'), khi_quan: m('Khí quản', 'Dẫn không khí xuống phổi.', [0.498, 0.33], '#e8866a'), phe_quan: m('Phế quản', 'Chia nhánh nhỏ dần, đưa khí tới phế nang.', [0.655, 0.56], '#e0a08c', 1), pn_nho: m('Chùm phế nang', 'Nơi O₂ vào máu, CO₂ ra khỏi máu.', [0.648, 0.405], '#f0b6a4', 1),
    phoi_phai: m('Phổi phải', 'Nở ra khi hít vào, xẹp lại khi thở ra.', [0.36, 0.69], '#d9707a'), phoi_trai: m('Phổi trái', 'Lá phổi này đã cắt bỏ phần trước.', [0.575, 0.62], '#d9707a'), mo_phoi: m('Phổi trái, mặt cắt', 'Xốp như bọt biển vì chứa đầy phế nang.', [0.625, 0.68], '#94423f', 1), co_hoanh: m('Cơ hoành', 'Co thì hạ xuống, làm lồng ngực rộng ra.', [0.28, 0.86], '#c0504a'), suon: m('Xương sườn', 'Cơ liên sườn kéo xương sườn nâng lên khi hít vào.', [0.303, 0.345], '#d2c4a0'),
  },
  phe_nang: {
    tieu_pq: m('Phế quản nhỏ', 'Dẫn khí vào chùm phế nang.', [0.5, 0.2], '#c86a60', 1), thanh_pn: m('Thành phế nang', 'Mỏng và ẩm, khí đi qua dễ dàng.', [0.36, 0.80], '#e8b09c', 1), pn_ben: m('Phế nang bên cạnh', 'Mỗi phổi có hàng trăm nghìn chùm như thế này.', [0.15, 0.53], '#c98876', 1),
    mm_den: m('Máu tới phổi', 'Nghèo O₂, giàu CO₂.', [0.235, 0.42], '#5468d6', 1), mm_giua: m('Mao mạch quanh phế nang', 'Máu nhận O₂, thải CO₂ ở đây.', [0.4, 0.875], '#b054ba', 1), mm_di: m('Máu rời phổi', 'Giàu O₂, chảy về tim.', [0.76, 0.42], '#e22c2c', 1),
  },
  ca: {
    than_ca: m('Thân cá', 'Cá chép thở bằng mang.', [0.32, 0.46], '#a89a5a'), nap_mang: m('Nắp mang', 'Đóng khi hít vào, mở khi thở ra.', [0.21, 0.5], '#b8a878'), khoang_mang: m('Khoang mang', 'Chỗ chứa mang, nước chảy qua đây.', [0.176, 0.53], '#5c2020', 1), cung_mang: m('Cung mang', 'Mỗi bên có 4 cung mang, đỡ các sợi mang.', [0.187, 0.55], '#efd9c4', 1), soi_mang: m('Sợi mang', 'Đỏ vì nhiều máu. Trên mỗi sợi có nhiều phiến mang.', [0.222, 0.52], '#d2302e', 1), thit_ca: m('Thịt cá, chỗ cắt', 'Viền của khoang mang.', [0.21, 0.61], '#cf8f7c', 1),
  },
  phien_mang: {
    phien: m('Phiến mang', 'Tấm rất mỏng, xếp thành hàng. O₂ từ nước sang máu ở đây.', [0.5, 0.25], '#e0958a', 1), mp_vao: m('Mao mạch, đầu máu vào', 'Máu nghèo O₂ đi vào phiến.', [0.85, 0.56], '#5468d6', 1), mp_giua: m('Mao mạch trong phiến', 'Máu nhận O₂ dần dần.', [0.5, 0.515], '#b054ba', 1), mp_ra: m('Mao mạch, đầu máu ra', 'Máu đã nhận O₂ đi ra khỏi phiến.', [0.15, 0.56], '#e22c2c', 1),
    truc_mang: m('Sợi mang', 'Đỡ hai hàng phiến mang.', [0.27, 0.765], '#efd9c4', 1), mach_den: m('Mạch tới phiến', 'Mang máu nghèo O₂ tới.', [0.86, 0.725], '#5468d6', 1), mach_di: m('Mạch rời phiến', 'Mang máu giàu O₂ đi nuôi cơ thể.', [0.135, 0.725], '#e22c2c', 1),
  },
  chau_chau: {
    dau_cc: m('Đầu', 'Miệng chỉ để ăn, không để thở.', [0.1, 0.38], '#d08a3c'), than_cc: m('Thân và chân', 'Bên trong có hệ ống khí.', [0.22, 0.35], '#a8683a'), canh: m('Cánh', 'Cánh khép dọc lưng.', [0.62, 0.33], '#7a5038'), lo_tho: m('Lỗ thở', 'Không khí ra vào ở đây. Có một hàng dọc mỗi bên thân.', [0.335, 0.437], '#3a2418', 1), ong_than: m('Hệ ống khí', 'Dẫn không khí tới khắp cơ thể.', [0.4, 0.45], '#dcd6bc', 1),
  },
  ong_khi: {
    vo_cung: m('Vỏ cơ thể', 'Cứng, không thấm khí, chỉ có các lỗ thở.', [0.1, 0.3], '#a0672f', 1), van: m('Van lỗ thở', 'Đóng, mở lỗ thở.', [0.185, 0.415], '#d6943f', 1), ong_lon: m('Ống khí lớn', 'Có gờ cứng nên không bị xẹp.', [0.3, 0.47], '#e6e0c8', 1), ong_nho: m('Ống khí nhỏ', 'Chia nhánh nhỏ dần.', [0.57, 0.33], '#dcd6bc', 1), ong_tan: m('Ống khí tận', 'Áp sát tế bào, đưa O₂ thẳng vào tế bào.', [0.745, 0.345], '#a8dce0', 1), te_bao: m('Tế bào', 'Nhận O₂, thải CO₂.', [0.88, 0.42], '#c0504a', 1),
  },
  giun_dat: {
    da_giun: m('Da giun', 'Mỏng và ẩm. O₂, CO₂ đi qua da.', [0.75, 0.49], '#c07a64', 1), co_giun: m('Lớp cơ', 'Nằm dưới da, giúp giun bò.', [0.4, 0.425], '#a3564c', 1), ruot: m('Ống tiêu hoá', 'Chạy dọc cơ thể.', [0.23, 0.51], '#a08058', 1), mach_lung: m('Mạch lưng', 'Đưa máu giàu O₂ về phía đầu.', [0.25, 0.455], '#e22c2c', 1), mach_bung: m('Mạch bụng', 'Đưa máu giàu CO₂ tới mao mạch da.', [0.25, 0.565], '#5468d6', 1), tim_ben: m('Các tim bên', 'Co bóp đẩy máu xuống mạch bụng.', [0.32, 0.5], '#d63a50', 1), mao_da: m('Mao mạch da', 'Nằm sát da, nơi máu nhận O₂, thải CO₂.', [0.5, 0.47], '#b054ba', 1),
  },
  chim: {
    than_chim: m('Thân chim', 'Bồ câu, đã mở một bên thân.', [0.74, 0.18], '#6b7280'), noi_tang: m('Nội tạng', 'Tim, gan, ruột nằm xen giữa các túi khí.', [0.6, 0.735], '#94423f'), kq_chim: m('Khí quản', 'Dẫn khí tới phổi và các túi khí.', [0.722, 0.27], '#e8a890', 1), phoi_chim: m('Phổi', 'Nhỏ, có mao mạch khí thay cho phế nang.', [0.6, 0.42], '#c0404a', 1), tui_truoc: m('Túi khí trước', 'Nhận khí đã qua phổi, rồi đẩy ra ngoài.', [0.77, 0.43], '#b8dcec', 1), tui_sau: m('Túi khí sau', 'Trữ khí mới, đẩy vào phổi lúc thở ra.', [0.53, 0.62], '#9ccfe6', 1),
  },
};
const goc = (...ids) => Object.fromEntries(ids.map((i) => [i, 'goc']));
const LOAI = {
  he_ho_hap: { ...goc('thanh_quan', 'hong', 'khi_quan', 'phoi_phai', 'phoi_trai'), phe_quan: 'sun', pn_nho: 'nang', mo_phoi: 'xop', co_hoanh: 'co', suon: 'xuong' }, phe_nang: { tieu_pq: 'co_tron', thanh_pn: 'bieu_mo', pn_ben: 'bieu_mo2', mm_den: 'mao', mm_giua: 'mao', mm_di: 'mao' }, ca: { ...goc('than_ca', 'nap_mang'), khoang_mang: 'khoang', cung_mang: 'sun_mang', soi_mang: 'mang', thit_ca: 'thit' },
  phien_mang: { phien: 'phien', mp_vao: 'mao', mp_giua: 'mao', mp_ra: 'mao', truc_mang: 'sun_mang', mach_den: 'mao', mach_di: 'mao' }, chau_chau: { ...goc('dau_cc', 'than_cc', 'canh'), lo_tho: 'lo', ong_than: 'khi_ong' }, ong_khi: { vo_cung: 'kitin', van: 'kitin2', ong_lon: 'khi_ong', ong_nho: 'khi_ong', ong_tan: 'tan', te_bao: 'te_co' },
  giun_dat: { da_giun: 'da_giun', co_giun: 'co_tron', ruot: 'ruot', mach_lung: 'mao', mach_bung: 'mao', tim_ben: 'mao', mao_da: 'mao' }, chim: { ...goc('than_chim', 'noi_tang'), kq_chim: 'sun', phoi_chim: 'xop', tui_truoc: 'tui', tui_sau: 'tui' },
};
/* vùng nhìn: tâm (u, v), bề rộng và cao so với ảnh 2D, ôm sát phần cần nhìn; 3D và 2D cùng đọc */
const VUNG = {
  he_ho_hap: { ca: { u: 0.5, v: 0.5, w: 0.54, h: 0.94 } }, phe_nang: { ca: { u: 0.5, v: 0.49, w: 0.92, h: 0.84 } }, ca: { ca: { u: 0.5, v: 0.5, w: 0.92, h: 0.42 }, dau: { u: 0.205, v: 0.53, w: 0.38, h: 0.30 } }, phien_mang: { ca: { u: 0.5, v: 0.5, w: 0.94, h: 0.66 } },
  chau_chau: { ca: { u: 0.5, v: 0.5, w: 0.92, h: 0.52 } }, ong_khi: { ca: { u: 0.48, v: 0.5, w: 0.96, h: 0.68 } }, giun_dat: { ca: { u: 0.5, v: 0.49, w: 0.94, h: 0.5 } }, chim: { ca: { u: 0.56, v: 0.5, w: 0.80, h: 0.94 }, than: { u: 0.65, v: 0.41, w: 0.54, h: 0.74 } },
};
const CO_HAT = { he_ho_hap: 0.62, phe_nang: 1, ca: 0.42, phien_mang: 0.85, chau_chau: 0.5, ong_khi: 0.8, giun_dat: 0.55, chim: 0.6 };
const vungCua = (v, S) => VUNG[v][S.vung] || VUNG[v].ca;
const TRONG = { he_ho_hap: { khi_quan: 1, thanh_quan: 1, hong: 1, phe_quan: 1 }, phe_nang: { mm_den: 0.3, mm_giua: 0.3, mm_di: 0.3, tieu_pq: 0.3 }, ca: {}, phien_mang: { mp_vao: 0.3, mp_giua: 0.3, mp_ra: 0.3 }, chau_chau: { than_cc: 0.42, canh: 0.42 }, ong_khi: { ong_tan: 0.42 }, giun_dat: { mach_lung: 0.3, mach_bung: 0.3, tim_ben: 0.3, mao_da: 0.3 }, chim: { kq_chim: 1, tui_truoc: 1, tui_sau: 1, phoi_chim: 1 } };
const TIM = [176, 84, 186];
export const K = {
  nha: new URL('../../../assets/models/s11_ho_hap/', import.meta.url), vat: ['he_ho_hap', 'phe_nang', 'ca', 'phien_mang', 'chau_chau', 'ong_khi', 'giun_dat', 'chim'], MANH, MAT_NA, KHUNG, RA: 0, TUYEN,
  toaDo: (v, u, w, y = 0) => [(u - 0.5) * KHUNG, (0.5 - w) * KHUNG + MAT_NA[v].cao / 2, -y],
  /* loaiMo, MO_SO phải trùng loai_mo, MO_SO trong tools/ho_hap_chung.py (ảnh 2D render từ đó); phép thử tools/vat_mau_loai_mo.py --bai=ho_hap_chung */
  loaiMo: (v, id) => LOAI[v][id],
  MO_SO: { goc: { nham: 0.36, to: 0, L: 0.22 }, sun: { nham: 0.34, to: 0, L: 0.34 }, xop: { nham: 0.42, to: 0, L: 0.16 }, nang: { nham: 0.32, to: 0, L: 0.34 }, co: { nham: 0.36, to: 0, L: 0.18 }, xuong: { nham: 0.46, to: 0, L: 0.40, sang: 0.80 }, co_tron: { nham: 0.36, to: 0, L: 0.22 }, bieu_mo: { nham: 0.34, to: 0, L: 0.34 }, bieu_mo2: { nham: 0.36, to: 0, L: 0.28 }, mao: { nham: 0.32, to: 0.85, L: 0.20 }, khoang: { nham: 0.40, to: 0, L: 0.08 }, sun_mang: { nham: 0.34, to: 0, L: 0.46, sang: 0.70 }, mang: { nham: 0.30, to: 0, L: 0.10 }, thit: { nham: 0.40, to: 0, L: 0.28 }, phien: { nham: 0.32, to: 0, L: 0.28, sang: 0.90 }, lo: { nham: 0.40, to: 0, L: 0.03 }, kitin: { nham: 0.34, to: 0, L: 0.12 }, kitin2: { nham: 0.30, to: 0, L: 0.24 }, khi_ong: { nham: 0.26, to: 0, L: 0.50, sang: 0.56 }, tan: { nham: 0.24, to: 0, L: 0.50, sang: 0.50 }, te_co: { nham: 0.36, to: 0, L: 0.16 }, da_giun: { nham: 0.30, to: 0, L: 0.20 }, ruot: { nham: 0.38, to: 0, L: 0.22 }, tui: { nham: 0.22, to: 0, L: 0.50, sang: 0.42 } },
  coVan: () => true, chiDan: true, khit: { ben: 0 }, dongHo: { CHU_KI, MOC, hinhThe }, nhip: ['he_ho_hap', 'chim'], the, nap: { vat: 'ca', manh: 'nap_mang', goc: 70 },
  phu: { chau_chau: ['ong_than'] }, trenPhu: { chau_chau: ['lo_tho'] }, /* lỗ thở ở mặt ngoài, bấm được cả khi hệ ống khí đang hiện */ an: (v, id, S) => id === 'ong_than' && !S.chay, ngSau: 0.03,
  khung3d: (v, S = {}) => { const q = vungCua(v, S); return { dx: (q.u - 0.5) * KHUNG, dy: (0.5 - q.v) * KHUNG, w: q.w * KHUNG, h: q.h * KHUNG }; },
  khung2d: (v, S = {}) => ({ ...vungCua(v, S) }),
  /* tho: 'hit' | 'ra' · chieu: 'nguoc' | 'cung' (nước so với máu) · khoi: 'sach' | 'thuoc' */
  bien: () => ({ tho: null, chieu: null, khoi: null, vung: null }),
  /* chảy cùng chiều: máu ra khỏi phiến chỉ có ít O₂ nên đầu ra tím chứ không đỏ */
  nhuom: (v, id, S) => (v === 'phien_mang' && S.chieu === 'cung' && /^(mp_ra|mach_di)$/.test(id) ? TIM : null), nhuom2d: true,
  hatToiDa: 260, taoHat: (T, toiDa, tong, v, S) => taoHatHoHap(v, S, toiDa), mauHat: (k) => HAT[k].mau, hinhHat: (k, S) => ({ hinh: HAT[k].hinh, to: HAT[k].to * (CO_HAT[S?.hien?.[0]] || 1) }), /* mỗi vật một cỡ hạt, không che mảnh nhỏ */
  trongKhiChay: (v, id) => TRONG[v][id] || false,
};
/* dòng ghi công mẫu CC BY, hiện ở bảng phải và trong NGUON.md */
export const GHI_CONG = { he_ho_hap: ['Realistic Human Lungs', 'neshallads', 'ce09f4099a68467880f46e61eb9a3531'], he_ho_hap_2: ['240112_diaphragm', 'marcguntow', '61b68dd7ef564ebe9fb793c0c494efe7'], he_ho_hap_3: ['Male Human Skeleton - ZBrush - Anatomy Study', 'ruslangadzhiev', '665890c542be433fb18ef235cf987cef'], ca: ['Carp Fish', 'huykhoi2407', 'ef0c406d4ca84242a0464abecb7d7037'], chau_chau: ['YPM ENT.626825 Orthoptera: Melanoplus spretus', 'yalepeabodymuseum', 'ab4aa9214bc64fa593441e28d749a10c'], chim: ['Pigeon Anatomy', 'nastun', 'c4f17f8643c64903a04e59beeffbf740'] };
export { SO };
