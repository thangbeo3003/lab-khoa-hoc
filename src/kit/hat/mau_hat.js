// BỘ MÁY DẠNG MÔ HÌNH HẠT · bảng màu, chất liệu và đèn của hạt (LOGIC_FINAL_MO_HINH_HAT mục 3a, 5). MỘT bảng cho cả 2D và 3D.
// Chốt 11/12/2026, chủ duyệt ảnh cầu–que "kiểu này đc đấy". Thuần tính toán (không DOM, không three): chạy được bằng node.
// Màu: đậm, bão hoà như bộ mô hình nhựa thật, theo quy ước màu nguyên tố CPK/Jmol (khoa_hoc), chỉnh cho giống nhựa. Na⁺, Cl⁻ theo ảnh chủ duyệt.
// Cấm pha sáng hay pha màu nền vào màu hạt khi vẽ (luật 3a). Không dùng ATOM của free/ionmodel.js (màu nhạt, Lab 2 đang dùng nên không đổi).
// Đèn: 3D gắn giàn đèn DEN vào máy quay (đèn đi theo máy), nên quả cầu nào cũng sáng tối như nhau dù xoay. 2D vẽ ảnh quả cầu bằng toMau(),
// chính công thức khuếch tán của giàn đèn đó (nền + đèn chính + đèn viền) cộng điểm bóng của lớp phủ bóng: 2D và 3D cùng màu, cùng cách đổ bóng.

/* Màu nguyên tố (sRGB). Nguồn: khoa_hoc (CPK/Jmol, chỉnh cho giống nhựa mô hình); Na⁺ #7b3fd6, Cl⁻ #1f9e3e theo ảnh chủ duyệt 11/12 */
export const MAU_HAT = {
  // Bảng quy ước cho các mô hình, dùng cùng màu trong Blender và WebGL.
  Cu:'#ba492a', Fe:'#6285bb', Au:'#ebab14', Mg:'#0087ba', Li:'#984fd7',
  Pt:'#657693', S:'#e2aa13', Ar:'#429bad', Zn:'#6286ac', Br:'#a43325', F:'#48b484', I:'#753f96',
  Na: '#7b3fd6', /* tím đậm (Jmol Na #ab5cf2, đậm hơn cho nhựa) */
  Cl: '#1f9e3e', /* xanh lá đậm (Jmol Cl #1ff01f, đậm hơn cho nhựa) */
  H: '#eef0f3', /* trắng (Jmol H #ffffff) */
  O: '#d8262c', /* đỏ (Jmol O #ff0d0d) */
  N: '#2f58d6', /* lam (Jmol N #3050f8) */
  C: '#3b4149', /* xám than như bộ mô hình (Jmol C #909090; bộ nhựa thường dùng đen) */
  Cr: '#6f7fb8', /* xanh xám (Jmol Cr #8a99c7, đậm hơn cho nhựa); thêm 19/12 cho kính soi bài ôn tập CHEM12-59 */
  Mn: '#8a5fbf', /* tím (Jmol Mn #9c7ac7, đậm hơn cho nhựa); cùng lúc */
  Ag: '#a9b0ba', /* bạc (Jmol Ag #c0c0c0, đậm hơn một nấc cho nhựa); thêm 19/12 cho kính soi bài ôn tập CHEM10-34 */
};
export const MAU_LA = '#7d8792'; /* nguyên tố chưa có trong bảng: xám trung tính, thêm màu kèm nguồn khi bài cần */
export const MAU_QUE = '#9ba1a8'; /* que liên kết, que ô mạng: xám trung tính (luật 5) */
export const MAU_E = { thuong: '#2463d6', chuyen: '#f08c00' }; /* chấm electron; electron đang chuyển màu cam */
export const mauHat = (el) => MAU_HAT[el] || MAU_LA;

/* Chất liệu nhựa bóng (luật 5): nhám 0,25, lớp phủ trong, không kim loại. 3D dùng thẳng cho MeshPhysicalMaterial */
export const NHUA = { roughness: 0.25, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.12 };

/* CHẤT LIỆU THEO &chat (12/12/2026, bản thử "siêu thật", chủ: "chất liệu cao cấp siêu thật"; mặc định vẫn nhựa).
   nhua: như cũ (không tone mapping, giàn đèn DEN). thuy_tinh: cầu thuỷ tinh màu trong (transmission, ior 1,5, nhám thấp; màu hấp thụ theo màu ion).
   gom: gốm/sứ bóng màu đậm (lớp phủ cao, nhám 0,34, sheen nhẹ). Hai biến thể mới: que kim loại mảnh (0,35 × que nhựa), ánh sáng môi trường studio
   (studio.hdr do Blender xuất, cùng thế giới với ảnh đích Cycles), tone mapping AgX (cùng công thức ở three r160 và Blender).
   bao, sang: hệ số chỉnh độ bão hoà, độ sáng (HSV) của màu ion cho hợp chất liệu; KHÔNG đổi sắc độ (H10 lệch ≤ 15°). Blender đọc cùng bảng này (xuat_hat.mjs) */
export const CHAT = {
  nhua: { ten: 'nhựa', cau: NHUA, que: { kim: false, he: 1 }, tone: false, bao: 1, sang: 1 },
  thuy_tinh: {
    ten: 'thuỷ tinh', tone: false, bao: 1.25, sang: 1.25, phoi: 1.0,
    cau: { roughness: 0.08, metalness: 0, transmission: 1, thickness: 1.0, ior: 1.45, clearcoat: 0, specularIntensity: 1, envMapIntensity: 1.15 }, /* 12/12 sửa: phản chiếu môi trường rõ cho A gần B. TK3 12/12: màu ion áp một lần (không attenuationColor), ior 1,5 → 1,45, nhám 0,05 → 0,08, dày 1,4 → 1,0: ảnh khúc xạ của ion phía sau nhỏ và mềm hơn, bớt vết thẫm, vẫn là thuỷ tinh (H13: ior 1,4–1,6, nhám ≤ 0,1) */
    que: { kim: true, he: 0.35, mau: '#d3d7dc', metalness: 1, roughness: 0.25 },
  },
  gom: {
    ten: 'gốm', tone: false, bao: 1.3, sang: 1.15, phoi: 1.0,
    cau: { roughness: 0.34, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.1, sheenRoughness: 0.5, sheenColor: '#ffffff' },
    que: { kim: true, he: 0.35, mau: '#d3d7dc', metalness: 1, roughness: 0.25 },
  },
};
/* MẶC ĐỊNH THUỶ TINH (chủ 12/12 "kiểu này có vẻ nổi bật nhỉ", "Làm cả 5"; LOGIC_FINAL mục 5): tham số lạ hay thiếu thì về thuỷ tinh; nhựa, gốm là biến thể &chat= */
export const CHAT_MAC_DINH = 'thuy_tinh';
export const chonChat = (s) => (Object.prototype.hasOwnProperty.call(CHAT, s) ? s : CHAT_MAC_DINH);
/* HSV → hex */
const hsvHex = (h, s, v) => { const f = (n) => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); }; return '#' + [f(5), f(3), f(1)].map((x) => Math.round(Math.max(0, Math.min(1, x)) * 255).toString(16).padStart(2, '0')).join(''); };
/* Màu ion theo chất liệu: giữ nguyên sắc độ của mau_hat.js, chỉ chỉnh bão hoà, độ sáng (CHAT[chat].bao, sang). Nhựa: trả đúng màu gốc */
export function mauChat(el, chat = 'nhua') {
  const c = CHAT[chonChat(chat)], goc = mauHat(el); if (c.bao === 1 && c.sang === 1) return goc;
  const x = sacDo(hexRgb(goc)); return hsvHex(x.h, Math.min(1, x.s * c.bao), Math.min(1, x.v * c.sang));
}

/* Giàn đèn của hạt, hướng tính trong hệ toạ độ máy quay (x phải, y lên, z về phía người xem). cuong: hệ số khuếch tán (3D nhân π cho đèn vật lý three r160).
   Chọn để điểm giữa quả cầu ra gần đúng màu gốc (0,30 + 0,95 × 0,66 ≈ 0,93): màu không bạc, không cháy sáng */
export const DEN = {
  nen: 0.30,
  chinh: { huong: [-0.45, 0.6, 0.66], cuong: 0.95, mau: '#ffffff' },
  vien: { huong: [0.55, 0.35, -0.75], cuong: 0.35, mau: '#e6eeff' },
};

const donVi = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const cham = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const hexRgb = (hex) => { const n = parseInt(String(hex).slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const raTuyen = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const raSrgb = (c) => { c = Math.max(0, Math.min(1, c)); return Math.round(255 * (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055)); };
const L_CHINH = donVi(DEN.chinh.huong), L_VIEN = donVi(DEN.vien.huong), H_CHINH = donVi([L_CHINH[0], L_CHINH[1], L_CHINH[2] + 1]);
const VIEN_LIN = hexRgb(DEN.vien.mau).map(raTuyen);
const TUYEN = new Map();
const tuyen = (hex) => { let v = TUYEN.get(hex); if (!v) { v = hexRgb(hex).map(raTuyen); TUYEN.set(hex, v); } return v; };

/* Màu một điểm trên quả cầu nhựa có pháp tuyến n (hệ máy quay, |n| = 1). Trả [r, g, b] sRGB 0–255.
   Khuếch tán = màu × (nền + đèn chính + đèn viền) tính trong không gian tuyến tính như three; điểm bóng trắng của lớp phủ (gắt) và của nhựa (rộng hơn) */
export function toMau(hex, n) {
  const c = tuyen(hex), dl = Math.max(0, cham(n, L_CHINH)), dv = Math.max(0, cham(n, L_VIEN));
  const k = DEN.nen + DEN.chinh.cuong * dl, nh = Math.max(0, cham(n, H_CHINH));
  const bong = dl > 0 ? 0.95 * nh ** 260 + 0.16 * nh ** 36 : 0;
  return [0, 1, 2].map((i) => raSrgb(c[i] * k + c[i] * VIEN_LIN[i] * DEN.vien.cuong * dv + bong));
}
/* Màu ở điểm giữa quả cầu nhìn thẳng (pháp tuyến hướng về máy): chỗ H10 lấy mẫu */
export const mauGiua = (hex) => toMau(hex, [0, 0, 1]);

/* Sắc độ (HSV): h độ 0–360, s, v 0–1 */
export function sacDo([r, g, b]) {
  const R = r / 255, G = g / 255, B = b / 255, mx = Math.max(R, G, B), mn = Math.min(R, G, B), d = mx - mn;
  let h = 0;
  if (d > 1e-9) h = mx === R ? 60 * (((G - B) / d) % 6) : mx === G ? 60 * ((B - R) / d + 2) : 60 * ((R - G) / d + 4);
  return { h: (h + 360) % 360, s: mx ? d / mx : 0, v: mx };
}
export const lechSac = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };
/* Gần trắng: nhạt (bão hoà thấp) mà sáng */
export const ganTrang = (rgb) => { const x = sacDo(rgb); return x.s < 0.22 && x.v > 0.78; };
/* Màu có sắc rõ (đo được lệch sắc độ); màu xám (H, C) thì so độ sáng */
export const coSac = (hex) => sacDo(hexRgb(hex)).s >= 0.3;

/* H10 thuần tính (sửa 11/12, LOGIC_FINAL mục 6): mau = { el: [r, g, b] } lấy mẫu ở điểm ảnh giữa một hạt KHÔNG BỊ CHE (kit/hat/lay_mau.js chonDiem).
   Màu có sắc: lệch sắc độ ≤ lech độ VÀ độ bão hoà không thấp hơn màu gốc quá bao (30 %): bắt màu nhạt, màu xám (sắc độ vẫn gần đúng mà màu đã bạc).
   Màu xám (H, C): so độ sáng với điểm giữa quả cầu. Không loại nào gần trắng (trừ H). Trả danh sách lỗi (rỗng = đạt) */
export function soMauHat(mau, { lech = 15, bao = 0.3 } = {}) {
  const loi = [];
  for (const [el, rgb] of Object.entries(mau || {})) {
    const goc = mauHat(el), a = sacDo(rgb), b = sacDo(hexRgb(goc));
    if (coSac(goc)) {
      const d = lechSac(a.h, b.h); if (d > lech) loi.push(`${el}: lệch sắc độ ${d.toFixed(0)}°`);
      if (a.s < b.s * (1 - bao)) loi.push(`${el}: độ bão hoà ${a.s.toFixed(2)} < ${(b.s * (1 - bao)).toFixed(2)} (màu gốc ${b.s.toFixed(2)}, rgb ${rgb.join(', ')})`);
    } else if (Math.abs(a.v - sacDo(mauGiua(goc)).v) > 0.25) loi.push(`${el}: độ sáng ${a.v.toFixed(2)} khác ${sacDo(mauGiua(goc)).v.toFixed(2)}`);
    if (el !== 'H' && ganTrang(rgb)) loi.push(`${el}: gần trắng (${rgb.join(', ')})`);
  }
  return loi;
}
