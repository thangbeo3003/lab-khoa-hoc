// MÔ HÌNH bài BIO11-26 · Bài tiết và cân bằng nội môi. Thuần số, chạy được bằng node; 2D, 3D, bảng số và lời đáp đều đọc từ đây.
// Số có nguồn "sach" lấy từ mục 3 của DEFINE_BAI_S11-26.md. Tỉ lệ hạt và dạng đường theo thời gian là "bai_tu_dat": không ghi thành số trên màn.

// ---------- 1. Số hiện ra trên màn ----------
export const SO = {
  mau_qua_than: { chu: '1.700–1.800 L', viec: 'máu qua thận mỗi ngày', nguon: 'sach', trang: 81 },
  dich_loc: { chu: '180 L', tri: 180, viec: 'dịch lọc cầu thận mỗi ngày', nguon: 'sach', trang: 81 },
  nuoc_tieu: { chu: '1,5–2 L', tri: 1.75, viec: 'nước tiểu chính thức mỗi ngày', nguon: 'sach', trang: 81 },
  nephron: { chu: 'một triệu', viec: 'nephron ở mỗi quả thận', nguon: 'sach', trang: 81 },
  astt: { chu: '300 mOsm/L', tri: 300, viec: 'áp suất thẩm thấu trung bình của máu', nguon: 'sach', trang: 82 },
  glucose: { chu: '3,9–6,4 mmol/L', dai: [3.9, 6.4], viec: 'glucose máu', nguon: 'sach', trang: 82 },
  ph: { chu: '7,35', tri: 7.35, viec: 'pH máu động mạch', nguon: 'sach', trang: 82 },
  nhu_cau_nuoc: { chu: '1,5–2 L', viec: 'nhu cầu nước mỗi ngày', nguon: 'sach', trang: 84 },
  urea: { chu: '2,5–9,2 mmol/L', dai: [2.5, 9.2], viec: 'urea trên phiếu', nguon: 'sach', trang: 85 },
  creatinin: { chu: '53–97 µmol/L', dai: [53, 97], viec: 'creatinin trên phiếu', nguon: 'sach', trang: 85 },
  uric: { chu: '150–360 µmol/L', dai: [150, 360], viec: 'uric acid trên phiếu', nguon: 'sach', trang: 85 },
};

// ---------- 2. Hạt: tên, màu, hình dạng (phân biệt được cả khi không thấy màu) ----------
export const HAT = {
  hc: { ten: 'Tế bào máu', hinh: 'dia', mau: [214, 48, 49], to: 0.95 },
  pr: { ten: 'Protein', hinh: 'khoi', mau: [190, 122, 235], to: 0.95 },
  nuoc: { ten: 'Nước', hinh: 'tron', mau: [92, 184, 255], to: 0.62 },
  glu: { ten: 'Glucose', hinh: 'luc_giac', mau: [255, 201, 60], to: 0.85 },
  ion: { ten: 'Ion (Na⁺, HCO₃⁻…)', hinh: 'vuong', mau: [94, 214, 150], to: 0.72 },
  urea: { ten: 'Urea', hinh: 'tam_giac', mau: [255, 140, 66], to: 0.9 },
  adh: { ten: 'ADH', hinh: 'sao', mau: [255, 128, 191], to: 1 },
  ins: { ten: 'Insulin', hinh: 'sao', mau: [122, 235, 226], to: 1.4 },
  glc: { ten: 'Glucagon', hinh: 'thoi', mau: [255, 150, 200], to: 1.4 },
  tieu: { ten: 'Nước tiểu', hinh: 'tron', mau: [246, 214, 92], to: 0.7 },
};
export const css = (c) => `rgb(${c.map(Math.round).join(',')})`;

// ---------- 3. Bốn chặng làm ra nước tiểu (đếm hạt theo mẻ, tỉ lệ bai_tu_dat) ----------
// co: hạt tới quản cầu trong một mẻ · loc: lọt sang nang Bowman · tai: tái hấp thụ ở ống thận · tiet: từ máu sang ống
const ME = { hc: { co: 9, loc: 0, tai: 0, tiet: 0 }, pr: { co: 7, loc: 0, tai: 0, tiet: 0 }, nuoc: { co: 40, loc: 32, tai: 24, tiet: 0 }, glu: { co: 10, loc: 8, tai: 8, tiet: 0 }, ion: { co: 13, loc: 10, tai: 8, tiet: 2 }, urea: { co: 10, loc: 8, tai: 2, tiet: 0 } };
export const LOAI = Object.keys(ME);
export const AP_LUC = { thap: 0.5, vua: 1, cao: 1.25 }; // Mở rộng "Ngoài sách": áp suất lọc thấp, vừa, cao (không ghi mmHg)
/* ống góp hấp thụ thêm nước theo mức ADH 0–1 */
const hapGop = (adh, con) => Math.max(0, Math.min(con, Math.round(1.2 + 6.6 * adh)));
export function bonChang({ adh = 0.5, ap = 1 } = {}) {
  const kq = {};
  for (const k of LOAI) {
    const m = ME[k], loc = Math.min(m.co, Math.round(m.loc * ap)), tai = k === 'glu' ? loc : Math.round(m.loc ? (m.tai * loc) / m.loc : 0), con = loc - tai + m.tiet, gop = k === 'nuoc' ? hapGop(adh, con) : 0;
    kq[k] = { co: m.co, loc, tai, tiet: m.tiet, gop, ra: con - gop };
  }
  return kq;
}
/* nước tiểu: lượng và độ đậm, đọc từ số hạt ra khỏi ống góp */
export function nuocTieu(adh, ap = 1) {
  const q = bonChang({ adh, ap }), tan = q.ion.ra + q.urea.ra, luong = q.nuoc.ra, dam = tan / (tan + luong);
  return { luong, dam, chuLuong: luong <= 1 ? 'ít' : luong >= 6 ? 'nhiều' : 'vừa', chuMau: dam > 0.85 ? 'sẫm' : dam < 0.68 ? 'nhạt' : 'vàng nhạt' };
}
export const mauNuocTieu = (dam) => { const t = Math.max(0, Math.min(1, (dam - 0.6) / 0.32)), a = [250, 240, 170], b = [206, 128, 22]; return a.map((x, i) => Math.round(x + (b[i] - x) * t)); };

// ---------- 4. Vòng điều hoà: lệch khỏi khoảng ổn định rồi được kéo về ----------
// x = 0 là giữa khoảng; |x| ≤ 1 là trong khoảng. tat: khâu bị tắt ('nhan' | 'dieu_khien' | 'thuc_hien' | null)
export const KHAU = { nhan: 'Tiếp nhận', dieu_khien: 'Điều khiển', thuc_hien: 'Thực hiện' };
export const BUOC = 160;
export function vongDieuHoa(day, tat = null, giam = 1) {
  const D = 12 / BUOC, X = [], HM = []; let x = 0, hm = 0; // hm: mức đáp ứng của hormone quanh mức nền (−1…1)
  for (let i = 0; i <= BUOC; i++) {
    const t = i * D, vao = t > 1.2 && t < 3.2 ? day * 1.3 : 0; // xáo trộn kéo dài một lúc rồi thôi (mất nước, uống nhiều, ăn cơm, nhịn đói)
    const biet = tat === 'nhan' ? 0 : x, muon = tat === 'dieu_khien' ? 0 : Math.max(-1, Math.min(1, biet * 0.62)) * giam, lam = tat === 'thuc_hien' ? 0 : hm;
    hm += (muon - hm) * Math.min(1, D * 1.8); x += D * (vao - 0.85 * lam); X.push(x); HM.push(hm);
  }
  const cuoi = X[BUOC]; return { X, HM, dinh: X.reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a), 0), cuoi, ve: Math.abs(cuoi) <= 1, dinhHM: HM.reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a), 0) };
}
export const NUOC = { it: { ten: 'Uống ít', day: 1 }, du: { ten: 'Uống đủ', day: 0 }, nhieu: { ten: 'Uống nhiều', day: -1 } };
export const COM = { an: { ten: 'Vừa ăn cơm', day: 1, hormone: 'ins' }, doi: { ten: 'Nhịn đói lâu', day: -1, hormone: 'glc' } };
/* ca nước uống. ruou = true: tuyến yên giảm tiết ADH */
export function caNuoc(muc, tat = null, ruou = false) {
  const v0 = vongDieuHoa(NUOC[muc].day, tat), v = ruou ? { ...vongDieuHoa(NUOC[muc].day, 'dieu_khien'), dinhHM: v0.dinhHM } : v0 /* rượu: thiếu ADH thì áp suất thẩm thấu không được kéo về */, nen = 0.5 + 0.42 * Math.max(-1, Math.min(1, v.dinhHM / 0.9)), adh = Math.max(0.05, ruou ? nen * 0.3 : nen), tac = tat === 'thuc_hien' ? 0.5 : adh;
  return { ...v, adh, tieu: nuocTieu(tac), chang: bonChang({ adh: tac }) };
}
/* ca glucose: gan "tru" (lấy glucose vào) hay "tha" (đưa glucose ra) hay đứng yên khi mất một khâu */
export function caGlucose(ca, tat = null) {
  const v = vongDieuHoa(COM[ca].day, tat), co = tat !== 'nhan' && tat !== 'dieu_khien';
  return { ...v, hormone: co ? COM[ca].hormone : null, gan: tat ? null : ca === 'an' ? 'tru' : 'tha' };
}

// ---------- 5. Phiếu xét nghiệm giả định (bai_tu_dat; khoảng bình thường từ SO) ----------
export const PHIEU = [
  { id: 'urea', ten: 'Urea', tri: 14.6, chu: '14,6', dv: 'mmol/L' }, { id: 'glucose', ten: 'Glucose', tri: 5.1, chu: '5,1', dv: 'mmol/L' },
  { id: 'creatinin', ten: 'Creatinin', tri: 172, chu: '172', dv: 'µmol/L' }, { id: 'uric', ten: 'Uric acid', tri: 298, chu: '298', dv: 'µmol/L' },
];
export const ngoaiKhoang = (d) => { const [a, b] = SO[d.id].dai; return d.tri < a || d.tri > b; };
