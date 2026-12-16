// BẢNG DỮ LIỆU HẠT của CHEM10-02 (L1): mọi toạ độ, liên kết, điện tích, nhãn của bài nằm ở đây. 3D, 2D, bảng số và câu chấm đều đọc từ tệp này.
// Đơn vị toạ độ: 1 đơn vị cảnh = 100 pm. Nguồn từng số ghi ở NGUON_SO và facts.md.
import { ION_PM } from '../../free/ionmodel.js';
import { MAU_HAT } from '../../kit/hat/mau_hat.js';
import { cong, nhan, tru, donVi, cheo, dai } from '../../kit/hat/du_lieu.js';

/* Độ âm điện Pauling: stemlabs (nhiệm vụ 10-02, câu bậc thang b) */
export const CHI = { Na: 0.93, Cl: 3.16, C: 2.55, H: 2.2, O: 3.44 };
/* Số electron mỗi lớp (K, L, M): khoa_hoc (cấu hình electron, Hoá 10 Bài 3) */
export const LOP_E = { Na: [2, 8, 1], Cl: [2, 8, 7], C: [2, 4], H: [1], O: [2, 6] };
/* Bán kính ion Shannon, phối trí 6 (pm): khoa_hoc, lấy từ bảng chung free/ionmodel.js */
export const R_ION = { Na: ION_PM.Na, Cl: ION_PM.Cl };
/* Nhiệt độ: stemlabs (nhiệm vụ 10-02) */
export const NHIET = { nangK: 313, nangC: 40, nongChayNaCl: 801, nongChayParaffin: '46–68', nongChayNuocDa: 0 };
/* Thang nhiệt màn Nước và methane: stemlabs (thẻ 10-02, "nhiệt độ mô phỏng 100–400 K"). Mốc tách của mô hình: khoa_hoc (nhiệt độ sôi CH₄ −161,5 °C ≈ 112 K, H₂O 100 °C = 373 K), chờ đối chiếu SGK Bài 13 tr.64 */
export const NHIET_CUM = { min: 100, max: 400, muc: [100, 200, 300, 400], tachCH4: 112, tachH2O: 373 };
/* Góc liên kết dùng dựng phân tử: khoa_hoc (VSEPR, thẻ 10-02 ghi "chỉ để minh hoạ 3D, mở rộng ngoài SGK") */
export const GOC = { HOH: 104.5, HCH: 109.5 };
/* Độ dài vẽ phân tử (đơn vị cảnh): bai_tu_dat, sơ đồ minh hoạ, không hiện số trên màn. Độ dài liên kết thật chưa có nguồn sách (LOGIC_FINAL mục 9) */
const DAI_VE = { OH: 0.96, CH: 1.09, CC: 1.54 };

export const NGUON_SO = {
  CHI: 'stemlabs', NGUONG: 'stemlabs', DCHI_3_CAP: 'stemlabs', NHIET: 'stemlabs', NHIET_THANG: 'stemlabs',
  R_ION: 'khoa_hoc', LOP_E: 'khoa_hoc', GOC: 'khoa_hoc', PHOI_TRI: 'khoa_hoc', MOC_TACH: 'khoa_hoc',
  CANH_KHOI: 'bai_tu_dat', DAI_VE: 'bai_tu_dat', CUM: 'bai_tu_dat', VO_E: 'bai_tu_dat', CO_QUE: 'bai_tu_dat', MAU: 'khoa_hoc',
};

/* Màu hạt: bảng chung dạng hạt kit/hat/mau_hat.js (khoa_hoc, CPK/Jmol chỉnh cho nhựa mô hình). Không dùng ATOM của ionmodel.js (màu nhạt) */
export const MAU = MAU_HAT;
export const NHAN_ION = { Na: 'Na⁺', Cl: 'Cl⁻' };

/* Ba cặp của phần Tiến hành (stemlabs simPreset: pairA=Na; pairB=Cl; compare=[C-H, O-H]). a là nguyên tử học sinh kéo */
export const CAP = [
  { id: 'NaCl', a: 'Na', b: 'Cl', ten: 'Na–Cl', vat: 'muoi' },
  { id: 'CH', a: 'H', b: 'C', ten: 'C–H', vat: 'nen' },
  { id: 'OH', a: 'H', b: 'O', ten: 'O–H', vat: 'nuoc' },
];

/* MÔ HÌNH VỎ ELECTRON (sơ đồ minh hoạ, bai_tu_dat): bán kính vẽ lớp thứ n. H chỉ có một lớp nhỏ */
export const VO = { r: (n) => 0.55 + 0.62 * n, nhan: 0.22 };

/* Cỡ cầu kiểu cầu–que của tinh thể (bai_tu_dat, theo ảnh chủ duyệt 11/12): bán kính = hệ số × khoảng cách hai ion kề. Giữ thứ tự to nhỏ Na⁺ < Cl⁻ */
export const CO_QUE = { Na: 0.21, Cl: 0.30 };
/* TINH THỂ NaCl (mạng lập phương kiểu muối ăn): khối `canh` ion mỗi cạnh, hai ion kề cách nhau r(Na⁺) + r(Cl⁻) = 283 pm (khoa_hoc, Shannon).
   Cạnh mặc định 3 (bai_tu_dat, chốt 11/12: ô mạng 3×3×3, 27 ion): ion ở tâm có đủ 6 lân cận, góc khối là Cl⁻, tâm là Na⁺.
   Mỗi ion có r (bán kính thật, kiểu đặc khít) và rQue (kiểu cầu–que). ke: các cặp ion kề (que ô mạng) */
export function mangNaCl(canh = 3) {
  const d = (R_ION.Na + R_ION.Cl) / 100, g = (canh - 1) / 2, hat = [], chanNa = (3 * g) % 2; /* ion tâm (g, g, g) luôn là Na⁺ */
  for (let i = 0; i < canh; i++) for (let j = 0; j < canh; j++) for (let k = 0; k < canh; k++) {
    const el = (i + j + k) % 2 === chanNa ? 'Na' : 'Cl';
    hat.push({ id: `m${i}${j}${k}`, el, q: el === 'Na' ? 1 : -1, nhan: NHAN_ION[el], lop: j, p: [(i - g) * d, (j - g) * d, (k - g) * d], r: R_ION[el] / 100, rQue: CO_QUE[el] * d, ijk: [i, j, k] });
  }
  const ke = [];
  hat.forEach((a, x) => hat.forEach((b, y) => { if (y > x && Math.abs(a.ijk[0] - b.ijk[0]) + Math.abs(a.ijk[1] - b.ijk[1]) + Math.abs(a.ijk[2] - b.ijk[2]) === 1) ke.push([x, y]); }));
  return { hat, lien: ke.map(([x, y]) => ({ a: hat[x].id, b: hat[y].id, kieu: 'mang' })), ke, d, canh };
}

/* Đặt một phân tử theo khung: trục chính `truc`, trục phụ `phu` (vuông góc). Giữ nguyên góc và độ dài nên H1 đo lại được góc gốc */
function khung(truc, phu) {
  const x = donVi(truc), z = donVi(cheo(x, phu)), y = cheo(z, x);
  return (v) => cong(cong(nhan(x, v[0]), nhan(y, v[1])), nhan(z, v[2]));
}
const RAD = Math.PI / 180;

/* H₂O: O ở gốc, hai H trong mặt phẳng, góc H–O–H 104,5° (khoa_hoc). huong: hướng của H thứ nhất */
export function phanTuNuoc(id, O, huong, phu = [0, 1, 0]) {
  const f = khung(huong, phu), a = GOC.HOH * RAD;
  const h1 = f([DAI_VE.OH, 0, 0]), h2 = f([DAI_VE.OH * Math.cos(a), DAI_VE.OH * Math.sin(a), 0]);
  return {
    hat: [{ id: id + 'O', el: 'O', p: O, phanTu: id }, { id: id + 'H1', el: 'H', p: cong(O, h1), phanTu: id }, { id: id + 'H2', el: 'H', p: cong(O, h2), phanTu: id }],
    lien: [{ a: id + 'O', b: id + 'H1', kieu: 'don' }, { a: id + 'O', b: id + 'H2', kieu: 'don' }],
    goc: [[id + 'H1', id + 'O', id + 'H2', GOC.HOH]],
  };
}
/* CH₄: bốn H theo bốn đỉnh tứ diện đều (góc 109,47°, sách làm tròn 109,5°) */
export function phanTuMethane(id, C, quay = 0) {
  const c = Math.cos(quay), s = Math.sin(quay), r = (v) => [c * v[0] + s * v[2], v[1], -s * v[0] + c * v[2]];
  const dinh = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map((v) => nhan(donVi(r(v)), DAI_VE.CH));
  const hat = [{ id: id + 'C', el: 'C', p: C, phanTu: id }], lien = [];
  dinh.forEach((v, k) => { hat.push({ id: id + 'H' + k, el: 'H', p: cong(C, v), phanTu: id }); lien.push({ a: id + 'C', b: id + 'H' + k, kieu: 'don' }); });
  return { hat, lien, goc: [[id + 'H0', id + 'C', id + 'H1', GOC.HCH]] };
}

/* Mạch paraffin rút gọn (sơ đồ minh hoạ: paraffin thật dài 20–40 C, ở đây vẽ `n` C), mạch zíc zắc, mọi góc quanh C là góc tứ diện */
export function machParaffin(n = 6, id = 'p') {
  const t = Math.acos(-1 / 3), half = t / 2, cc = DAI_VE.CC;
  const C = []; for (let i = 0; i < n; i++) C.push([(i - (n - 1) / 2) * cc * Math.sin(half), (i % 2 ? 1 : -1) * cc * Math.cos(half) / 2, 0]);
  const hat = C.map((p, i) => ({ id: `${id}C${i}`, el: 'C', p, phanTu: id })), lien = [];
  for (let i = 1; i < n; i++) lien.push({ a: `${id}C${i - 1}`, b: `${id}C${i}`, kieu: 'don' });
  const them = (i, v) => { const k = hat.filter((h) => h.id.startsWith(`${id}H${i}_`)).length, hid = `${id}H${i}_${k}`; hat.push({ id: hid, el: 'H', p: cong(C[i], nhan(donVi(v), DAI_VE.CH)), phanTu: id }); lien.push({ a: `${id}C${i}`, b: hid, kieu: 'don' }); };
  const ao = (i) => (i < 0 ? tru(nhan(C[0], 2), C[1]) : i >= n ? tru(nhan(C[n - 1], 2), C[n - 2]) : C[i]); /* C ảo nối tiếp zíc zắc ở hai đầu */
  for (let i = 0; i < n; i++) {
    const a = donVi(tru(ao(i - 1), C[i])), b = donVi(tru(ao(i + 1), C[i])), bis = donVi(cong(a, b)), z = [0, 0, 1];
    const h = (s) => cong(nhan(bis, -Math.cos(t / 2)), nhan(z, s * Math.sin(t / 2)));
    them(i, h(1)); them(i, h(-1));
    if (i === 0) them(i, tru(ao(-1), C[0]));
    if (i === n - 1) them(i, tru(ao(n), C[n - 1]));
  }
  return { hat, lien, goc: [[`${id}C0`, `${id}C1`, `${id}C2`, 109.47]] };
}

/* Cụm 6 H₂O kiểu vòng: mỗi phân tử chĩa một H về O kế bên (liên kết hydrogen, nét đứt). O–O 2,76 đơn vị (bai_tu_dat, sơ đồ) */
export function cumNuoc(tam = [0, 0, 0], n = 6, R = 2.76) {
  const O = []; for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI; O.push(cong(tam, [R * Math.cos(a), 0.35 * (i % 2 ? 1 : -1), R * Math.sin(a)])); }
  const hat = [], lien = [], goc = [], hydro = [];
  O.forEach((o, i) => {
    const toi = O[(i + 1) % n], huong = tru(toi, o), ra = tru(o, tam);
    const phu = cheo(huong, [0, 1, 0]), dau = Math.sign(cham3(phu, ra)) || 1;
    const m = phanTuNuoc(`w${i}`, o, huong, nhan(phu, dau));
    hat.push(...m.hat); lien.push(...m.lien); goc.push(...m.goc);
    hydro.push({ a: `w${i}H1`, b: `w${(i + 1) % n}O`, kieu: 'hydro' });
  });
  return { hat, lien, goc, hydro };
}
const cham3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/* Cụm 6 CH₄ đặt cách đều (bai_tu_dat): không có liên kết hydrogen */
export function cumMethane(tam = [0, 0, 0], n = 6, R = 3.2) {
  const hat = [], lien = [], goc = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI; const m = phanTuMethane(`c${i}`, cong(tam, [R * Math.cos(a), 0.4 * (i % 2 ? 1 : -1), R * Math.sin(a)]), i * 0.7); hat.push(...m.hat); lien.push(...m.lien); goc.push(...m.goc); }
  return { hat, lien, goc, hydro: [] };
}

/* Gom bảng để kiemBang soát (L1) */
export function bangDayDu() {
  const m = mangNaCl(), w = cumNuoc(), c = cumMethane([8, 0, 0]), p = machParaffin(6);
  return { nguon: NGUON_SO, hat: [...m.hat, ...w.hat, ...c.hat, ...p.hat], lien: [...m.lien, ...w.lien, ...w.hydro, ...c.lien, ...p.lien] };
}
export { dai };
