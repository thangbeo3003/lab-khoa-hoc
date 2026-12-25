// ĐƯỜNG MÁU, TÊN VÀ VIỆC CỦA TỪNG MẢNH. Toạ độ là phần của ảnh chính diện (u ngang, v dọc, 0–1); y là độ sâu của vật (âm = về phía người xem).
// 2D đặt thẳng lên ảnh; 3D đổi bằng toaDo(). Ảnh chiếu thẳng, khung rộng 1,12 lần cạnh dài (tools/anh_2d_tim.py).
import { MAT_NA } from './mat_na.js';
export const KHUNG = 1.12;
export const toaDo = (vat, u, v, y = 0) => [(u - 0.5) * KHUNG, (0.5 - v) * KHUNG + MAT_NA[vat].cao / 2, -y];

// Mỗi điểm: [u, v, y, ký hiệu máu]. van: chỉ số điểm của [đầu chỗ chờ trong nhĩ, van nhĩ thất, đầu và cuối chỗ chờ trong thất, van động mạch], số lẻ là giữa hai điểm
export const TUYEN = {
  tim_con_trung: [0.359, 0.462, 0.566, 0.669, 0.772, 0.874].map((u, i) => ({ id: 'lo' + i, van: [0.1, 1, 1.5, 3.2, 4], nang: 0.7, diem: [
    [u, 0.60 + (i % 2) * 0.05, -0.03, 'D'], [u, 0.494, 0.0, 'D'], [u - 0.05, 0.50, -0.01, 'D'], [0.30, 0.495, -0.01, 'D'], [0.20, 0.508, -0.01, 'D'], [0.10, 0.532, -0.01, 'D'], [0.035, 0.56, -0.02, 'D'],
    [0.05, 0.68 + i * 0.012, -0.03, 'D'], [0.25, 0.74 - i * 0.012, -0.04, 'D'], [Math.max(0.3, u - 0.08), 0.70 - i * 0.006, -0.04, 'D'], [u, 0.60 + (i % 2) * 0.05, -0.03, 'D']] })),
  tim_ca: [{ id: 'mot_vong', van: [2.4, 5, 6, 7.6, 9], nang: 3, diem: [
    [0.955, 0.43, -0.045, 'N'], [0.878, 0.422, -0.045, 'N'], [0.77, 0.411, -0.045, 'N'], [0.66, 0.375, -0.045, 'N'], [0.57, 0.40, -0.045, 'N'], [0.57, 0.50, -0.045, 'N'], [0.60, 0.575, -0.045, 'N'],
    [0.54, 0.622, -0.045, 'N'], [0.444, 0.59, -0.045, 'N'], [0.378, 0.574, -0.045, 'N'], [0.30, 0.55, -0.045, 'N'], [0.20, 0.524, -0.045, 'N'], [0.10, 0.51, -0.045, 'N'], [0.05, 0.505, -0.045, 'N']] }],
  tim_ech: [
    { id: 'phai_da', van: [1.6, 4, 4.8, 6, 8], nang: 1, diem: [[0.111, 0.322, 0.015, 'N'], [0.211, 0.361, 0.01, 'N'], [0.31, 0.38, -0.09, 'N'], [0.375, 0.45, -0.10, 'N'], [0.383, 0.533, -0.10, 'N'], [0.42, 0.63, -0.10, 'N'], [0.50, 0.70, -0.10, 'P'], [0.47, 0.61, -0.11, 'P'], [0.461, 0.52, -0.12, 'P'], [0.467, 0.42, -0.12, 'P'], [0.478, 0.22, -0.11, 'P'], [0.367, 0.175, -0.06, 'P'], [0.278, 0.182, -0.058, 'P'], [0.165, 0.215, -0.058, 'P']] },
    { id: 'phai_than', van: [2.4, 5, 5.8, 7, 9], nang: 1, diem: [[0.278, 0.93, 0.06, 'N'], [0.294, 0.756, 0.06, 'N'], [0.30, 0.50, 0.03, 'N'], [0.31, 0.43, -0.09, 'N'], [0.375, 0.45, -0.10, 'N'], [0.383, 0.533, -0.10, 'N'], [0.41, 0.64, -0.10, 'N'], [0.50, 0.73, -0.10, 'P'], [0.475, 0.61, -0.11, 'P'], [0.461, 0.52, -0.12, 'P'], [0.467, 0.42, -0.12, 'P'], [0.478, 0.22, -0.11, 'P'], [0.40, 0.145, -0.08, 'P'], [0.333, 0.095, -0.075, 'P'], [0.267, 0.072, -0.074, 'P'], [0.17, 0.108, -0.074, 'P']] },
    { id: 'trai', van: [1.6, 4, 4.8, 6, 8], nang: 1.4, diem: [[0.889, 0.322, 0.0, 'G'], [0.80, 0.367, 0.0, 'G'], [0.69, 0.38, -0.09, 'G'], [0.635, 0.46, -0.10, 'G'], [0.625, 0.55, -0.10, 'G'], [0.59, 0.64, -0.10, 'G'], [0.52, 0.71, -0.10, 'P'], [0.475, 0.61, -0.11, 'P'], [0.461, 0.52, -0.12, 'P'], [0.467, 0.42, -0.12, 'P'], [0.482, 0.22, -0.11, 'P'], [0.56, 0.145, -0.08, 'P'], [0.633, 0.095, -0.075, 'P'], [0.70, 0.072, -0.074, 'P'], [0.80, 0.105, -0.074, 'P']] },
    { id: 'trai_da', van: [1.6, 4, 4.8, 6, 8], nang: 0.8, diem: [[0.889, 0.322, 0.0, 'G'], [0.80, 0.367, 0.0, 'G'], [0.69, 0.38, -0.09, 'G'], [0.635, 0.46, -0.10, 'G'], [0.625, 0.55, -0.10, 'G'], [0.59, 0.64, -0.10, 'G'], [0.52, 0.71, -0.10, 'P'], [0.475, 0.61, -0.11, 'P'], [0.461, 0.52, -0.12, 'P'], [0.467, 0.42, -0.12, 'P'], [0.482, 0.22, -0.11, 'P'], [0.60, 0.175, -0.06, 'P'], [0.70, 0.19, -0.058, 'P'], [0.80, 0.222, -0.058, 'P']] },
  ],
  tim_nguoi: [
    { id: 'phai_tren', van: [1.4, 3, 3.7, 6, 7.6], nang: 1, diem: [[0.311, 0.16, -0.06, 'N'], [0.30, 0.30, -0.06, 'N'], [0.315, 0.43, -0.12, 'N'], [0.335, 0.55, -0.15, 'N'], [0.36, 0.68, -0.15, 'N'], [0.42, 0.75, -0.16, 'N'], [0.465, 0.68, -0.16, 'N'], [0.45, 0.58, -0.16, 'N'], [0.463, 0.50, -0.15, 'N'], [0.485, 0.40, -0.14, 'N'], [0.535, 0.30, -0.09, 'N'], [0.622, 0.24, -0.07, 'N'], [0.72, 0.25, -0.05, 'N']] },
    { id: 'phai_duoi', van: [2.2, 4, 4.6, 7, 8.6], nang: 1, diem: [[0.333, 0.86, 0.01, 'N'], [0.325, 0.70, 0.02, 'N'], [0.318, 0.52, -0.06, 'N'], [0.33, 0.47, -0.13, 'N'], [0.345, 0.57, -0.15, 'N'], [0.38, 0.70, -0.15, 'N'], [0.44, 0.74, -0.16, 'N'], [0.465, 0.66, -0.16, 'N'], [0.45, 0.57, -0.16, 'N'], [0.465, 0.50, -0.15, 'N'], [0.49, 0.39, -0.14, 'N'], [0.545, 0.295, -0.09, 'N'], [0.63, 0.24, -0.07, 'N'], [0.72, 0.25, -0.05, 'N']] },
    { id: 'trai', van: [1.2, 2.7, 3.4, 6, 7], nang: 2, diem: [[0.765, 0.42, 0.0, 'G'], [0.70, 0.43, -0.03, 'G'], [0.628, 0.43, -0.12, 'G'], [0.638, 0.54, -0.16, 'G'], [0.68, 0.66, -0.16, 'G'], [0.665, 0.73, -0.16, 'P'], [0.61, 0.64, -0.16, 'P'], [0.545, 0.545, -0.14, 'P'], [0.45, 0.44, -0.11, 'P'], [0.405, 0.32, -0.10, 'P'], [0.43, 0.20, -0.10, 'P'], [0.50, 0.15, -0.10, 'P'], [0.506, 0.06, -0.10, 'P']] },
  ],
};
// Lỗ thông vách liên thất (Vận dụng): máu nghèo O₂ rời thất phải, qua lỗ, sang thất trái rồi ra động mạch chủ
export const LO = { u: 0.527, v: 0.62, y: -0.215 };
export const TUYEN_LO = { id: 'lo_thong', van: [1.4, 3, 3.6, 5.2, 9], diem: [[0.311, 0.16, -0.06, 'N'], [0.30, 0.30, -0.06, 'N'], [0.315, 0.43, -0.12, 'N'], [0.335, 0.55, -0.15, 'N'], [0.40, 0.67, -0.16, 'N'], [0.47, 0.64, -0.18, 'N'], [LO.u, LO.v, -0.225, 'N'], [0.585, 0.63, -0.17, 'N'], [0.61, 0.64, -0.16, 'P'], [0.545, 0.545, -0.14, 'P'], [0.45, 0.44, -0.11, 'P'], [0.405, 0.32, -0.10, 'P'], [0.43, 0.20, -0.10, 'P'], [0.455, 0.15, -0.10, 'P'], [0.456, 0.065, -0.10, 'P']] };

// Mảnh bấm được: tên, việc của nó, chỗ đặt nhãn (u, v), ben: nửa tim chứa nó khi tách (−1 phải, 1 trái, 0 bị cắt đôi theo mặt CAT)
export const MANH = {
  tim_nguoi: {
    tam_nhi_phai: { ten: 'Tâm nhĩ phải', viec: 'Nhận máu nghèo O₂ từ cơ thể về, đẩy xuống tâm thất phải.', at: [0.32, 0.45], ben: -1, ngan: 1 },
    tam_that_phai: { ten: 'Tâm thất phải', viec: 'Bơm máu nghèo O₂ lên phổi.', at: [0.38, 0.72], ben: -1, ngan: 1 },
    tam_nhi_trai: { ten: 'Tâm nhĩ trái', viec: 'Nhận máu giàu O₂ từ phổi về, đẩy xuống tâm thất trái.', at: [0.63, 0.42], ben: 1, ngan: 1 },
    tam_that_trai: { ten: 'Tâm thất trái', viec: 'Bơm máu giàu O₂ đi khắp cơ thể nên thành cơ dày nhất.', at: [0.665, 0.70], ben: 1, ngan: 1 },
    vach_lien_that: { ten: 'Vách liên thất', viec: 'Ngăn hai tâm thất, giữ máu giàu O₂ và nghèo O₂ không trộn nhau.', at: [0.575, 0.72], ben: 1 },
    dong_mach_chu: { ten: 'Động mạch chủ', viec: 'Đưa máu từ tâm thất trái đi khắp cơ thể.', at: [0.45, 0.22], ben: 1 },
    dong_mach_phoi: { ten: 'Động mạch phổi', viec: 'Đưa máu nghèo O₂ từ tâm thất phải lên phổi.', at: [0.62, 0.24], ben: -1 },
    tinh_mach_chu_tren: { ten: 'Tĩnh mạch chủ trên', viec: 'Đưa máu nghèo O₂ từ phần trên cơ thể về tim.', at: [0.30, 0.22], ben: -1 },
    tinh_mach_chu_duoi: { ten: 'Tĩnh mạch chủ dưới', viec: 'Đưa máu nghèo O₂ từ phần dưới cơ thể về tim.', at: [0.33, 0.85], ben: -1 },
    tinh_mach_phoi: { ten: 'Tĩnh mạch phổi', viec: 'Đưa máu giàu O₂ từ phổi về tâm nhĩ trái.', at: [0.74, 0.40], ben: 1 },
    van_ba_la: { ten: 'Van ba lá', viec: 'Cho máu đi một chiều từ nhĩ phải xuống thất phải.', at: [0.37, 0.62], ben: -1 },
    van_hai_la: { ten: 'Van hai lá', viec: 'Cho máu đi một chiều từ nhĩ trái xuống thất trái.', at: [0.645, 0.56], ben: 1 },
    van_dong_mach: { ten: 'Van động mạch', viec: 'Không cho máu từ động mạch chảy ngược về tâm thất.', at: [0.53, 0.55], ben: 0 },
    thanh_co: { ten: 'Thành cơ tim', viec: 'Co lại để đẩy máu đi.', at: [0.74, 0.62], ben: 0 },
    mat_cat: { ten: 'Thành cơ tim (mặt cắt)', viec: 'Co lại để đẩy máu đi. Thành tâm thất trái dày hơn thành tâm thất phải.', at: [0.72, 0.80], ben: 0 },
  },
  tim_con_trung: { ong_tim: { ten: 'Ống tim', viec: 'Ống dài ở lưng, co bóp dồn máu về phía đầu.', at: [0.62, 0.50] }, dong_mach_dau: { ten: 'Động mạch, đầu hở', viec: 'Máu ra khỏi đầu mạch, tràn vào khoang cơ thể.', at: [0.12, 0.53] }, mat_cat: { ten: 'Thành ống tim', viec: 'Có các lỗ tim cho máu từ khoang cơ thể trở về.', at: [0.62, 0.455] } },
  tim_ca: { tam_nhi: { ten: 'Tâm nhĩ', viec: 'Nhận máu nghèo O₂ từ cơ thể về.', at: [0.60, 0.36], ngan: 1 }, tam_that: { ten: 'Tâm thất', viec: 'Bơm máu tới mang.', at: [0.54, 0.62], ngan: 1 }, xoang_tinh_mach: { ten: 'Xoang tĩnh mạch', viec: 'Gom máu trước khi vào tâm nhĩ.', at: [0.88, 0.42] }, hanh_dong_mach: { ten: 'Hành động mạch', viec: 'Giảm sóng áp lực trước khi máu tới mang.', at: [0.31, 0.55] }, dong_mach_bung: { ten: 'Động mạch tới mang', viec: 'Đưa máu nghèo O₂ tới mang lấy O₂.', at: [0.12, 0.51] }, van_nhi_that: { ten: 'Van nhĩ thất', viec: 'Cho máu đi một chiều xuống tâm thất.', at: [0.57, 0.51] }, van_dong_mach: { ten: 'Van động mạch', viec: 'Không cho máu chảy ngược về tâm thất.', at: [0.38, 0.575] }, thanh_co: { ten: 'Thành cơ tim', viec: 'Co lại để đẩy máu đi.', at: [0.68, 0.62] }, mat_cat: { ten: 'Thành cơ tim (mặt cắt)', viec: 'Co lại để đẩy máu đi.', at: [0.68, 0.62] } },
  tim_ech: { tam_nhi_phai: { ten: 'Tâm nhĩ phải', viec: 'Nhận máu nghèo O₂ từ cơ thể về.', at: [0.32, 0.38], ngan: 1 }, tam_nhi_trai: { ten: 'Tâm nhĩ trái', viec: 'Nhận máu giàu O₂ từ phổi về.', at: [0.68, 0.38], ngan: 1 }, tam_that_chung: { ten: 'Tâm thất', viec: 'Chỉ có một, nhận máu từ cả hai tâm nhĩ nên máu bị pha.', at: [0.50, 0.71], ngan: 1 }, vach_lien_nhi: { ten: 'Vách liên nhĩ', viec: 'Ngăn hai tâm nhĩ.', at: [0.533, 0.40] }, than_dong_mach: { ten: 'Thân động mạch', viec: 'Đưa máu pha ra khỏi tâm thất.', at: [0.475, 0.36] }, dong_mach_chu: { ten: 'Động mạch chủ', viec: 'Đưa máu đi nuôi cơ thể.', at: [0.72, 0.075] }, dong_mach_phoi: { ten: 'Động mạch phổi – da', viec: 'Đưa máu tới phổi và da để lấy O₂.', at: [0.75, 0.20] }, tinh_mach_chu_tren: { ten: 'Tĩnh mạch chủ trước', viec: 'Đưa máu nghèo O₂ về tim.', at: [0.15, 0.33] }, tinh_mach_chu_duoi: { ten: 'Tĩnh mạch chủ sau', viec: 'Đưa máu nghèo O₂ về tim.', at: [0.29, 0.80] }, tinh_mach_phoi: { ten: 'Tĩnh mạch phổi', viec: 'Đưa máu giàu O₂ về tâm nhĩ trái.', at: [0.85, 0.34] }, van_nhi_that: { ten: 'Van nhĩ thất', viec: 'Cho máu đi một chiều xuống tâm thất.', at: [0.63, 0.57] }, van_dong_mach: { ten: 'Van động mạch', viec: 'Không cho máu chảy ngược về tâm thất.', at: [0.46, 0.53] }, thanh_co: { ten: 'Thành cơ tim', viec: 'Co lại để đẩy máu đi.', at: [0.69, 0.70] }, mat_cat: { ten: 'Thành cơ tim (mặt cắt)', viec: 'Co lại để đẩy máu đi.', at: [0.69, 0.70] } },
};
// Khoang cơ thể của côn trùng: elip bao quanh, tâm (u, v), bán kính theo phần của ảnh
export const KHOANG = { u: 0.47, v: 0.59, ru: 0.50, rv: 0.225 };
// Nhãn đầu mạch khi máu đang chạy: máu từ đâu về, đi đâu. {o2} thay bằng số của mô hình.
export const DAU = {
  tim_con_trung: [['ra', 'Ra khoang cơ thể', [0.05, 0.60]], ['vao', 'Về tim qua các lỗ tim', [0.70, 0.66]], ['khoang', 'Khoang cơ thể', [0.47, 0.40]]],
  tim_ca: [['vao', 'Từ cơ thể về', [0.92, 0.41]], ['ra', 'Tới mang lấy O₂, rồi thẳng tới cơ thể', [0.17, 0.50]]],
  tim_ech: [['vao', 'Từ cơ thể về', [0.13, 0.31]], ['phoi', 'Từ phổi về', [0.87, 0.32]], ['ra', 'Đi nuôi cơ thể · {o2}', [0.82, 0.085]]],
  tim_nguoi: [['vao', 'Từ cơ thể về', [0.31, 0.14]], ['phoi', 'Từ phổi về', [0.76, 0.41]], ['ra', 'Đi nuôi cơ thể · {o2}', [0.74, 0.135]], ['len', 'Lên phổi', [0.72, 0.24]]],
};
// Tách hai nửa tim: mỗi nửa dời RA (phần của ảnh) về một phía; mảnh chung hai nửa cắt theo đường thẳng qua vách liên thất
export const RA = 0.17, CAT = { u: 0.607, v: 0.80, du: 0.10, dv: 0.24 };
export const benTrai = (u, v) => (u - CAT.u) * CAT.dv - (v - CAT.v) * CAT.du > 0;
