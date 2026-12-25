// CHU KÌ TIM: một nhịp của tim người lúc nghỉ, 75 lần/phút (0,8 s): nhĩ co 0,1 s → thất co 0,3 s → dãn chung 0,4 s. Thuần số; 2D, 3D và máy hạt cùng đọc.
// Nguồn: khoa_hoc (số quen dùng trong sách Sinh), chờ đối chiếu SGK trang 61–68. Cá, ếch, côn trùng dùng cùng thứ tự pha, không ghi số giây.
export const CHU_KI = 0.8;
export const PHA = [
  { id: 'nhi', ten: 'Tâm nhĩ co', tu: 0, den: 0.1, viec: 'Hai tâm nhĩ co, đẩy nốt máu xuống tâm thất.', vanNT: true, vanDM: false },
  { id: 'that', ten: 'Tâm thất co', tu: 0.1, den: 0.4, viec: 'Hai tâm thất co, đẩy máu ra động mạch.', vanNT: false, vanDM: true },
  { id: 'dan', ten: 'Dãn chung', tu: 0.4, den: 0.8, viec: 'Cả tim dãn, máu từ tĩnh mạch về tâm nhĩ rồi xuống tâm thất.', vanNT: true, vanDM: false },
];
export const pha = (t) => PHA.find((p) => t < p.den) || PHA[2];
const muot = (t, a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
const len = (t, a, b, c, d) => muot(t, a, b) * (1 - muot(t, c, d));
// Trạng thái hình tại thời điểm t của nhịp (0 ≤ t < 0,8): nhi, that = mức co 0–1; dong = van nhĩ thất đóng; mo = van động mạch mở
export const hinhThe = (t) => ({ nhi: len(t, 0, 0.05, 0.1, 0.17), that: len(t, 0.1, 0.22, 0.36, 0.48), dong: len(t, 0.1, 0.13, 0.41, 0.46), mo: len(t, 0.13, 0.17, 0.38, 0.41) });
// Mốc ảnh của bản 2D (tools/nhip_tim.py đọc đúng dãy này); giữa hai mốc thì hoà ảnh
export const MOC = [0, 0.03, 0.06, 0.10, 0.125, 0.15, 0.18, 0.22, 0.37, 0.41, 0.44, 0.48];
export const GIUA = { nhi: 0.075, that: 0.29, dan: 0.62 };   /* chỗ dừng khi xem riêng một pha */
export const nghi = { that: CHU_KI - 0.3, nhi: CHU_KI - 0.1 };
