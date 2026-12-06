/* Mô hình hoá học thuần cho bài CHEM12-12: Glucose, fructose và saccharose với Cu(OH)₂ và thuốc thử Tollens.
   Mọi con số lấy từ bảng thiết kế thiet_ke_bai/CHEM12-12.md (mục 6, 7). Chưa có giáo viên duyệt. */

export const DROP_ML = 0.05;

export const LUONG = {
  cuso4Ml: 1,
  cuso4M: 0.1,
  naohM: 1,
  naohGiot: 10,
  duongPhanTram: 10, /* 10 %: 1 mL có 0,56 mmol glucose/fructose, 0,29 mmol saccharose, đủ hoà tan 0,1 mmol Cu(OH)₂ theo tỉ lệ 2 : 1 (Lead sửa 04/12 sau K7; bản 1 % thiếu đường) */
  duongGiot: 20,
  tollensMl: 2,
  tollensHutMl: 1,
  nhietCoc: 60,
  ongMlMax: 15,
  cocThaiMl: 120,
  mucNuocCoc: 0.55,
};

export const THOI_GIAN = {
  taoKetTua: 1.5,
  lac: 1.5,
  chotTan: 0.2,
  dun: 4,
  trangBac: 6,
};

export const MAU = {
  cuso4Nhat: '#7cc2eb',
  giotTrong: '#e8f1f6',
  cuoh2: '#5aa9d6',
  phuc: '#2f6fd0',
  cu2o: '#b5452b',
  bac: '#c9cdd2',
};

export const DUONG = {
  glucose: { f: 'C₆H₁₂O₆', M: 180, polyol: true, khu: true },
  fructose: { f: 'C₆H₁₂O₆', M: 180, polyol: true, khu: true },
  saccharose: { f: 'C₁₂H₂₂O₁₁', M: 342, polyol: true, khu: false },
};

export const DS_DUONG = ['glucose', 'fructose', 'saccharose'];
export const DS_SAT_HACH = ['glucose', 'saccharose'];

export function nhanDuong(duong) {
  const d = DUONG[duong];
  return d ? `${d.f} ${duong}` : String(duong || '');
}

export function theTichCuOH2(daNaOH = false, daDuong = false) {
  return LUONG.cuso4Ml + (daNaOH ? LUONG.naohGiot * DROP_ML : 0) + (daDuong ? LUONG.duongGiot * DROP_ML : 0);
}

export function theTichTollens(daTollens = false, daDuong = false) {
  return (daTollens ? LUONG.tollensMl : 0) + (daDuong ? LUONG.duongGiot * DROP_ML : 0);
}

/* Lượng chất thực tế (mmol) trong một ống ở bàn cuoh để kiểm tra tỉ lệ mol phản ứng */
export function luongChatCuOH2(duong) {
  const d = DUONG[duong];
  if (!d) throw new Error('Không rõ loại đường: ' + duong);
  const nCu = LUONG.cuso4Ml * LUONG.cuso4M;
  const nOH = LUONG.naohGiot * DROP_ML * LUONG.naohM;
  const nCuOH2 = Math.min(nCu, nOH / 2);
  const mDuongMg = LUONG.duongGiot * DROP_ML * LUONG.duongPhanTram * 10;
  const nDuong = mDuongMg / d.M;
  return { nCu, nOH, nCuOH2, mDuongMg, nDuong };
}

export function thuCuOH2(duong, dun = false) {
  const d = DUONG[duong];
  if (!d) throw new Error('Không rõ loại đường: ' + duong);
  const tan = Boolean(d.polyol);
  const cu2o = Boolean(dun && d.khu);
  const mau = cu2o ? MAU.cu2o : MAU.phuc;
  return {
    tan,
    mau,
    cu2o,
    hienTuong: 'xanh lam (Cu(OH)₂ tan)',
    khiDun: !dun ? 'chưa đun' : cu2o ? 'đỏ gạch (Cu₂O↓)' : 'vẫn xanh lam',
    chip: !dun ? `${duong} · xanh lam` : cu2o ? 'đun · đỏ gạch' : 'đun · vẫn xanh lam',
  };
}

export function thuTollens(duong) {
  const d = DUONG[duong];
  if (!d) throw new Error('Không rõ loại đường: ' + duong);
  const bac = Boolean(d.khu);
  return {
    bac,
    mau: bac ? MAU.bac : null,
    hienTuong: bac ? 'có lớp bạc' : 'không có bạc',
    chip: bac ? 'có lớp bạc' : 'không có bạc',
  };
}

export const SEED_MAX = 1000000;

export function seedPhien() {
  return Math.floor(Math.random() * SEED_MAX) + 1;
}

export function xao(seed = 1) {
  let h = Math.imul(Math.trunc(Number(seed) || 0), 1831565813);
  h = Math.imul(h ^ (h >>> 15), h | 1);
  h ^= h + Math.imul(h ^ (h >>> 7), h | 61);
  const bit = ((h ^ (h >>> 14)) >>> 11) & 1;
  return bit === 0
    ? { X: 'glucose', Y: 'saccharose' }
    : { X: 'saccharose', Y: 'glucose' };
}

export function kiemNhan(gan, seed = 1) {
  const d = xao(seed);
  if (!gan) return 0;
  return (gan.X === d.X ? 1 : 0) + (gan.Y === d.Y ? 1 : 0);
}
