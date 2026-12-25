// MÔ HÌNH MÁU của bài BIO11-23 (các dạng hệ tuần hoàn). Thuần số, không đụng hình; 2D và 3D cùng đọc tệp này nên màu và số luôn khớp.
// Nguồn số: STEMLabs BIO11-23 (bên đó ghi là giả định). Chưa đối chiếu SGK trang 61–68. Xem facts.md.
export const NGHEO = 0.62;                       /* độ bão hoà O₂ của máu nghèo O₂ khi nghỉ */
export const NHOM = {
  con_trung: { vat: 'tim_con_trung', ten: 'Côn trùng', ngan: 0, nganChu: 'ống tim, không chia ngăn', he: 'ho', vong: 0, giau: null, pha: 0 },
  ca:        { vat: 'tim_ca', ten: 'Cá', ngan: 2, nganChu: '2 ngăn', he: 'kin', vong: 1, giau: 0.94, pha: 0 },
  ech:       { vat: 'tim_ech', ten: 'Ếch', ngan: 3, nganChu: '3 ngăn', he: 'kin', vong: 2, giau: 0.95, pha: 0.35 },
  thu:       { vat: 'tim_nguoi', ten: 'Chim, thú', ngan: 4, nganChu: '4 ngăn', he: 'kin', vong: 2, giau: 0.98, pha: 0 },
};
export const THU_TU = ['con_trung', 'ca', 'ech', 'thu'];
export const LO_TOI_DA = 50, LO_BAI = 35;         /* phần máu nghèo lọt sang, % */

// Máu đi nuôi cơ thể: trộn theo phần m của máu nghèo O₂. Côn trùng: máu không chở O₂ (ống khí đưa O₂ tới tế bào) nên không có số.
export const tron = (giau, m, ngheo = NGHEO) => (1 - m) * giau + m * ngheo;
export function mauNuoi(k, lo = 0) {
  const n = NHOM[k]; if (n.giau == null) return null;
  return tron(n.giau, k === 'thu' ? lo / 100 : n.pha);
}
export const phanTram = (s, le = 1) => (s == null ? '—' : (Math.round(s * 1000 + 1e-6) / 10).toFixed(le).replace('.', ',').replace(/,0$/, '') + ' %');

// Màu máu theo độ bão hoà: nghèo xanh, giàu đỏ, ở giữa ngả tím. Quy ước của sơ đồ, máu thật luôn đỏ (đỏ sẫm hay đỏ tươi).
const X = [47, 85, 201], D = [229, 51, 42], DICH = [150, 170, 70];
export function mauO2(s) {
  if (s == null) return DICH;
  const t = Math.max(0, Math.min(1, (s - NGHEO) / (0.98 - NGHEO)));
  return X.map((v, i) => Math.round(v + (D[i] - v) * t));
}
export const css = (c) => `rgb(${c.join(',')})`;

// Độ bão hoà tại một ký hiệu trên đường máu: N nghèo, G giàu, P máu đã trộn, D dịch của côn trùng
export function boHoa(kh, k, lo = 0) { return kh === 'D' ? null : kh === 'N' ? NGHEO : kh === 'G' ? NHOM[k].giau : mauNuoi(k, lo); }

// Dòng bảng so sánh của một nhóm
export const dong = (k) => ({ nhom: k, ngan: NHOM[k].nganChu, he: NHOM[k].he === 'ho' ? 'hở' : 'kín', vong: NHOM[k].vong ? `${NHOM[k].vong} vòng` : '—', o2: k === 'con_trung' ? 'máu không chở O₂' : phanTram(mauNuoi(k)) + (NHOM[k].pha ? ' · máu pha' : '') });
