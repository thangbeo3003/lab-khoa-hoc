// BẢN KHAI SÂN KHẤU của bài BIO11-23 cho bộ máy Vật mẫu (kit/vat_mau): vật nào, mảnh nào, chất liệu nào, hạt chảy ra sao. 2D và 3D cùng đọc tệp này.
import { TUYEN, MANH, KHUNG, RA, CAT, KHOANG, toaDo } from './duong_mau.js';
import { MAT_NA } from './mat_na.js';
import { boHoa, mauO2 } from './mo_hinh.js';
import { taoHat } from './hat_mau.js';
import { CHU_KI, MOC, hinhThe } from './chu_ki.js';
const NHUOM = ['dong_mach_chu', 'tam_that_trai']; /* máu ở nửa trái đổi màu theo lỗ thông: ngả theo cùng thang màu với hạt */
export const K = {
  nha: new URL('../../../assets/models/s11_tuan_hoan/', import.meta.url), vat: ['tim_con_trung', 'tim_ca', 'tim_ech', 'tim_nguoi'],
  MANH, MAT_NA, KHUNG, RA, toaDo, TUYEN, cat: { vat: 'tim_nguoi', ...CAT },
  /* loaiMo, MO_SO phải trùng loai_mo, MO_SO trong tools/tim_chung.py (ảnh 2D render từ đó); phép thử dev/vat_mau_loai_mo.test.py */
  loaiMo: (v, id) => (/^van|^lo_/.test(id) ? 'van' : id === 'mat_cat' || /^vach/.test(id) ? 'cat' : v === 'tim_con_trung' ? 'con_trung' : id === 'thanh_co' ? 'co' : /mach|^xoang|^hanh_|^than_/.test(id) ? 'mach' : 'ngan'),
  MO_SO: { co: { nham: 0.44, to: 0, L: 0.10 }, cat: { nham: 0.5, to: 0, L: 0.22 }, ngan: { nham: 0.3, to: 0.8, L: 0.11 }, mach: { nham: 0.36, to: 0.82, L: 0.36 }, van: { nham: 0.3, to: 0, L: 0.7 }, con_trung: { nham: 0.4, to: 0, L: 0.5 } },
  /* quả tim người nguyên (mặt ngoài) che tim cắt mở; mạch vành nổi: động mạch đỏ sẫm, tĩnh mạch tím sẫm (tools/tim_ngoai.py); đập nhẹ theo nhịp */
  vo: { vat: 'tim_nguoi', tep: 'tim_nguoi_ngoai', ong: { mach_dong: [0.17, 0.012, 0.03], mach_tinh: [0.055, 0.022, 0.10] }, co: (H) => 0.028 * H.that + 0.008 * H.nhi, tam: 0.42, anh2d: { w: 1, u: 0.5, v: 0.5 } /* bản 2D: ô vẽ của ảnh vỏ so với ảnh mặt cắt */ },
  khung3d: (v) => (v === 'tim_nguoi' ? { w: 0.86 } : v === 'tim_con_trung' ? { w: 1.2, dx: -0.03, dy: -0.09 } : { w: 1.06 }),
  khung2d: (v) => (v === 'tim_nguoi' ? { w: 0.86 } : v === 'tim_con_trung' ? { w: KHOANG.ru * 2 + 0.05, u: KHOANG.u, v: KHOANG.v } : {}),
  bien: () => ({ lo: 0 }), /* lo: phần máu nghèo O₂ lọt qua lỗ ở vách, % */
  dongHo: { CHU_KI, MOC, hinhThe }, hep: (H) => 1 - 0.3 * Math.max(H.that, H.nhi), /* ngăn co thì dòng hạt bó hẹp lại */
  taoHat, soHat: (v) => (v === 'tim_con_trung' ? 90 : 190), mauHat: (kh, S) => mauO2(boHoa(kh, S.k, S.lo)),
  /* hình thế của nhịp tim: nhi, that kéo cả quả tim; van người: nhĩ thất đóng / động mạch mở; van tim dựng: hình đích là lúc mở */
  the: (v, id, h) => (h ? { nhi: h.nhi, that: h.that, van: id === 'van_dong_mach' ? h.mo : /^van_(ba|hai)_la$/.test(id) ? h.dong : id === 'van_nhi_that' ? 1 - h.dong : 0 } : { nhi: 0, that: 0, van: 0 }),
  trongKhiChay: (v, id) => v !== 'tim_con_trung' && /mach/.test(id) && !/^van/.test(id), /* mạch trong mờ khi máu chạy để thấy hạt */
  nhuom: (v, id, S) => (S.lo > 0 && v === 'tim_nguoi' && NHUOM.includes(id) ? mauO2(boHoa('P', 'thu', S.lo)) : null),
};
