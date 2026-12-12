/* Mô hình hoá học bài CHEM11-20: Sulfur cháy trong không khí và trong oxygen (Hoá 11, bài 7, tr. 45).
   Tự tính lượng mol S, O₂, SO₂, chất hết – chất dư, thời gian cháy, màu ngọn lửa, điều kiện hoàn thành bước 2 và hoán vị Sát hạch bước 3. */

import { molarMass, equation } from '../../chem/formula.js';

export const PT_CHAY = equation(['S', 'O2'], ['SO2']);
export const EQ_CHAY = `${PT_CHAY.text} (đun nóng)`;

export const M_S = molarMass('S');
export const M_O2 = molarMass('O2');
export const M_SO2 = molarMass('SO2');

/* Thể tích mol chất khí ở điều kiện chuẩn (25 °C, 1 bar): 24,79 L/mol = 24,79 mL/mmol */
export const V_M_DKC = 24.79;

/* Hệ số tốc độ cháy minh hoạ ở 100 % O₂ (mmol/s) */
export const K_CHAY = 0.80;

/* Thời lượng hơ bắt lửa trên đèn khí ngoài không khí (s) */
export const DUR_FLAME = 2.5;

/* Cửa sổ thời gian mô hình (s) và tốc độ tua ở bước 2 (5,0 s thật) và bước 3 (4,0 s thật) */
export const WINDOW_2 = 30.0;
export const SPEED_2 = 6;
export const WINDOW_3 = 12.0;
export const SPEED_3 = 3;

/* Dung tích bình thu khí (mL) nạp sẵn ở điều kiện chuẩn */
export const V_BINH_2 = 500;
export const V_BINH_3 = 300;

/* Các mức hàm lượng O₂ (% thể tích) và khối lượng bột S (g) ở bước 2 */
export const MUC_O2_2 = [21, 60, 100];
export const MUC_S_2 = [0.05, 0.10, 0.20];
export const REF_O2_2 = 21;
export const REF_S_2 = 0.10;
export const CAP_MS_DOI_CHUNG_O2 = [0.05, 0.10];

/* Khối lượng bột S mỗi lần xúc (g) và hai môi trường ẩn ở bước 3 Sát hạch */
export const M_S_SAT_HACH = 0.04;
export const MUC_O2_AN = [21, 100];
export const BINH_AN = ['X', 'Y'];

/* Lượng nước tráng bình mỗi lần Làm lại (mL) và sức chứa cốc thải (mL, đủ 30 lần) */
export const ML_TRANG_LUOT = 20.0;
export const WASTE_ML = 600;

/* Cỡ tủ hút chuẩn trên bàn theo lớp */
export const HOOD_OPTS = { w: 8.0, d: 3.3, h: 4.7 };

/* Bảng mã màu và độ lớn hiển thị ngọn lửa trên muôi trong bình (0…1 cho lower.tam) */
export const MAU = {
  botS: '#ebd234',
  nongChay: '#b87b1e',
  luaNhat: '#7eb8ff',
  luaRo: '#4f96ff',
  luaSang: '#2d7ff9',
  tamSang: '#cfe8ff',
  khiSo2: '#dfe8ef',
};

export const DO_LON_LUA = {
  nhat: 0.55,
  ro: 0.80,
  sang: 1.0,
};

export const LOI_DEN_TAT_HO = 'Đèn khí đang tắt: cần châm đèn khí trước khi hơ bắt cháy S.';
export const LOI_DEN_TAT_DOT = 'Đèn khí đang tắt: cần châm đèn khí trước khi đốt S.';
export const LOI_DEN_TAT_THU = 'Đèn khí đang tắt: cần châm đèn khí trước khi thử mẫu.';
export const LOI_KHOA_GAN = 'Lượt này đã khoá. Bấm Làm lại để thử đề mới.';
export const LOI_CHUA_DUNG = 'Chưa đúng. Bấm Làm lại để thử đề mới.';

export function chiSoLua(pO2) {
  if (pO2 <= 30) {
    return {
      nhanLua: 'lửa xanh nhạt',
      hexLua: MAU.luaNhat,
      hexTam: null,
      doLon: DO_LON_LUA.nhat,
    };
  }
  if (pO2 < 85) {
    return {
      nhanLua: 'lửa xanh lam rõ',
      hexLua: MAU.luaRo,
      hexTam: null,
      doLon: DO_LON_LUA.ro,
    };
  }
  return {
    nhanLua: 'lửa xanh sáng mạnh',
    hexLua: MAU.luaSang,
    hexTam: MAU.tamSang,
    doLon: DO_LON_LUA.sang,
  };
}

export function dotChay(mS, pO2, vBinh = V_BINH_2) {
  const nS0 = (mS * 1000) / M_S;
  const nO2_0 = (vBinh * (pO2 / 100)) / V_M_DKC;
  const nPhanUng = Math.min(nS0, nO2_0);
  const nSDu = Math.max(0, nS0 - nPhanUng);
  const nO2Du = Math.max(0, nO2_0 - nPhanUng);
  const mSO2Mg = nPhanUng * M_SO2;
  const mSDuMg = nSDu * M_S;
  const tocDo = K_CHAY * (pO2 / 100);
  const tChay = tocDo > 0 ? nPhanUng / tocDo : 0;
  const sHet = nSDu <= 1e-9;
  const trangThaiSMuoi = sHet ? 'Cháy hết S' : 'Còn S vàng dư';
  return {
    mS,
    pO2,
    vBinh,
    nS0,
    nO2_0,
    nPhanUng,
    nSDu,
    nO2Du,
    mSO2Mg,
    mSDuMg,
    tocDo,
    tChay,
    sHet,
    trangThaiSMuoi,
    ...chiSoLua(pO2),
  };
}

export function trangThaiTai(t, mS, pO2, vBinh = V_BINH_2) {
  const kq = dotChay(mS, pO2, vBinh);
  const p = kq.tChay <= 0 ? 1 : Math.min(1, Math.max(0, t / kq.tChay));
  const daTatLua = t >= kq.tChay - 1e-9;
  const mSConMg = Math.max(0, mS * 1000 - kq.nPhanUng * p * M_S);
  const doLonHienTai = daTatLua ? 0 : kq.doLon * (0.75 + 0.25 * (1 - p));
  return {
    ...kq,
    p,
    daTatLua,
    mSConMg,
    doLonHienTai,
    trangThaiSMuoi: daTatLua ? kq.trangThaiSMuoi : 'Đang cháy…',
  };
}

export function duDieuKienB2(rows) {
  const ds = Array.isArray(rows) ? rows : [];
  const coCapO2 = CAP_MS_DOI_CHUNG_O2.some(
    (m) =>
      ds.some((r) => Math.abs(r.mS - m) < 1e-6 && r.pO2 === 21) &&
      ds.some((r) => Math.abs(r.mS - m) < 1e-6 && r.pO2 === 100),
  );
  const soMucS100 = new Set(ds.filter((r) => r.pO2 === 100).map((r) => Number(r.mS).toFixed(2))).size;
  return coCapO2 && soMucS100 >= 2;
}

export function xao(seed) {
  let h = ((seed | 0) + 0x9e3779b9) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  const bit = ((h ^ (h >>> 16)) >>> 0) & 1;
  return bit === 1 ? { X: 100, Y: 21 } : { X: 21, Y: 100 };
}

export function seedDauPhien() {
  return 1 + (Math.floor(Date.now() / 137) % 97);
}

export function seedMoi(seedCu) {
  const goc = xao(seedCu).X;
  let s = (seedCu | 0) + 1;
  while (xao(s).X === goc) s += 1;
  return s;
}

export function kiemNhan(gan, seed) {
  const g = gan || {};
  const trung = Boolean(g.X != null && g.Y != null && g.X === g.Y);
  const d = xao(seed);
  const dung = (g.X === d.X ? 1 : 0) + (g.Y === d.Y ? 1 : 0);
  return {
    dung,
    dat: !trung && dung === 2,
    trung,
  };
}

export function nhanKhiOption(pO2) {
  return pO2 === 100 ? 'O₂ (100 % O₂)' : 'Không khí (21 % O₂)';
}

export function tenKhiChip(pO2) {
  return pO2 === 100 ? 'O₂' : 'không khí';
}
