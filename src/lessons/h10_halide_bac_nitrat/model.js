/* Mô hình định lượng và logic nhận biết ion halide bằng AgNO₃ (CHEM10-25).
   Mọi con số và dữ kiện lấy từ bảng thiết kế thiet_ke_bai/CHEM10-25.md và ghi nguồn tại facts.md. */
import { molarMass } from '../../chem/formula.js';

export const V_MUOI_ML = 2; /* thể tích dung dịch muối có sẵn trong mỗi ống (mL) · bai_tu_dat */
export const C_MUOI = 0.1; /* nồng độ NaF, NaCl, NaBr, NaI (M) · bai_tu_dat */
export const C_AGNO3 = 0.1; /* nồng độ thuốc thử AgNO₃ (M) · stemlabs */
export const SO_GIOT = 5; /* số giọt AgNO₃ mỗi lần nhỏ · bai_tu_dat */
export const GIOT_ML = 0.05; /* thể tích một giọt (mL) · bai_tu_dat */
export const WASTE_ML = 40; /* sức chứa cốc thải của bàn (mL) · bai_tu_dat */
export const THOI_GIAN_KET_TUA = 1.5; /* thời gian kết tủa hiện dần rồi lắng (s) · bai_tu_dat */
export const THOI_GIAN_LEN_MAU = 0.9; /* thời gian dung dịch chuyển sang đục màu kết tủa (s) · bai_tu_dat */
export const THOI_GIAN_TRE_LANG = 0.35; /* độ trễ bắt đầu lắng và thời gian dừng ngắn của ống không kết tủa (s) · bai_tu_dat */
export const MAU_TRONG = '#eef5f9'; /* mã màu minh hoạ dung dịch trong suốt không màu · bai_tu_dat */
export const DO_DUC_TRONG = 0.36; /* độ đục hiển thị của dung dịch trong suốt · bai_tu_dat */
export const DO_DUC_VAN = 0.38; /* mức tăng độ đục khi kết tủa vừa tách ra · bai_tu_dat */
export const DO_DUC_GIAM_LANG = 0.08; /* mức giảm độ đục phần trên khi kết tủa lắng · bai_tu_dat */
export const MUC_KET_TUA_DAY = 0.65; /* độ dày hiển thị lớp kết tủa lắng ở đáy ống (0..1) · bai_tu_dat */
export const SEED_AN = 1; /* hạt giống xáo ống ở bước 3 (Ống mất nhãn) · bai_tu_dat */
export const SEED_SAT_HACH = 2; /* mốc nhỏ nhất của hạt giống bước 4 (Sát hạch) · bai_tu_dat */
export const BUOC_NHAY_XAO = 7; /* bước nhảy nguyên tố cùng nhau với 22 hoán vị Sát hạch để không xen kẽ đều · bai_tu_dat */

export const MUOI = ['NaF', 'NaCl', 'NaBr', 'NaI'];
export const ONG_AN = ['A', 'B', 'C', 'D'];

export const BANG_MUOI = {
  NaF: {
    ion: 'F⁻',
    ketTua: null,
    mau: null,
    hex: null,
    hienTuong: 'không kết tủa',
    eq: 'không có phản ứng (AgF tan)',
  },
  NaCl: {
    ion: 'Cl⁻',
    ketTua: 'AgCl',
    mau: 'trắng',
    hex: '#f2f2ee',
    hienTuong: 'kết tủa trắng',
    eq: 'AgNO₃ + NaCl → AgCl↓ + NaNO₃',
  },
  NaBr: {
    ion: 'Br⁻',
    ketTua: 'AgBr',
    mau: 'vàng nhạt',
    hex: '#efe3b0',
    hienTuong: 'kết tủa vàng nhạt',
    eq: 'AgNO₃ + NaBr → AgBr↓ + NaNO₃',
  },
  NaI: {
    ion: 'I⁻',
    ketTua: 'AgI',
    mau: 'vàng',
    hex: '#e9cf4f',
    hienTuong: 'kết tủa vàng',
    eq: 'AgNO₃ + NaI → AgI↓ + NaNO₃',
  },
};

/* Tính lượng kết tủa khi nhỏ `giot` giọt AgNO₃ 0,1 M vào 2 mL dung dịch muối 0,1 M */
export function ketTua(muoi, giot = SO_GIOT) {
  const info = BANG_MUOI[muoi];
  if (!info) throw new Error(`Muối không thuộc bài: ${muoi}`);
  const nGiot = Math.max(0, Number(giot) || 0);
  const molAg = ((nGiot * GIOT_ML) / 1000) * C_AGNO3;
  const molX = (V_MUOI_ML / 1000) * C_MUOI;
  if (!info.ketTua || nGiot <= 0) {
    return { f: null, mau: null, hex: null, mol: 0, mg: 0, molAg, molX };
  }
  const mol = Math.min(molAg, molX);
  const mg = mol * molarMass(info.ketTua) * 1000;
  return { f: info.ketTua, mau: info.mau, hex: info.hex, mol, mg, molAg, molX };
}

/* Danh sách các hoán vị cố định của [0, 1, 2, 3] đều khác thứ tự gốc [0, 1, 2, 3];
   9 hoán vị đầu là hoán vị không điểm bất động (mọi ống đều đổi vị trí so với dãy mẫu). */
const HOAN_VI_CHI_SO = [
  [2, 0, 3, 1],
  [3, 2, 1, 0],
  [1, 3, 0, 2],
  [2, 3, 0, 1],
  [3, 0, 1, 2],
  [1, 0, 3, 2],
  [3, 2, 0, 1],
  [1, 2, 3, 0],
  [2, 3, 1, 0],
  [1, 0, 2, 3],
  [0, 2, 3, 1],
  [3, 1, 0, 2],
  [2, 1, 3, 0],
  [0, 3, 1, 2],
  [1, 3, 2, 0],
  [3, 0, 2, 1],
  [0, 3, 2, 1],
  [2, 0, 1, 3],
  [3, 1, 2, 0],
  [0, 1, 3, 2],
  [1, 2, 0, 3],
  [0, 2, 1, 3],
  [2, 1, 0, 3],
];

export const SO_HOAN_VI_SAT_HACH = HOAN_VI_CHI_SO.length - 1;

/* Hạt giống lượt đầu của bước 4 (Sát hạch) lấy theo thời điểm mở phiên, luôn >= 2 (khác SEED_AN = 1) */
export function seedDauPhien(ms = Date.now()) {
  const t = Math.trunc(Math.abs(Number(ms) || 0));
  return SEED_SAT_HACH + (t % SO_HOAN_VI_SAT_HACH);
}

/* Hoán vị tất định của 4 muối theo seed (không dùng Math.random):
   seed = 1 dành riêng cho bước 3; mọi seed khác ánh xạ vào 22 hoán vị còn lại với bước nhảy 7 để không trùng bước 3 và không xen kẽ đều */
export function xao(seed = SEED_AN) {
  const n = Math.trunc(Number(seed) || SEED_AN);
  if (n === SEED_AN) return HOAN_VI_CHI_SO[0].map((k) => MUOI[k]);
  const m = SO_HOAN_VI_SAT_HACH;
  const idx = 1 + (((((n - SEED_SAT_HACH) * BUOC_NHAY_XAO) % m) + m) % m);
  return HOAN_VI_CHI_SO[idx].map((k) => MUOI[k]);
}

/* Chấm 4 nhãn đã gán (nhận mảng 4 nhãn theo A..D hoặc đối tượng { A, B, C, D }) với xao(seed) */
export function kiemNhan(gan, seed = SEED_AN) {
  const dapAn = xao(seed);
  const daChon = Array.isArray(gan)
    ? ONG_AN.map((_, i) => gan[i] ?? null)
    : ONG_AN.map((k) => (gan && gan[k]) ?? null);
  const coNhan = daChon.filter((x) => x != null && x !== '');
  const trung = new Set(coNhan).size < coNhan.length;
  const sai = [];
  let dung = 0;
  for (let i = 0; i < ONG_AN.length; i++) {
    if (daChon[i] === dapAn[i]) dung++;
    else sai.push(ONG_AN[i]);
  }
  return { dung, sai, trung };
}
