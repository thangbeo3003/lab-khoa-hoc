/* MÔ HÌNH SỐ bài PHY12-04 · Sa bàn Thuỷ điện Hoà Bình (bản 4, 24/12/2026: theo đủ phạm vi bài PHY12-04 của STEMLabs, nhánh dev 24/12).
   Thuần số, không đụng DOM. Nguồn từng số ghi ở facts.md. Một tổ máy đại diện:
   H = mực hồ − mực hạ lưu · Q = (độ mở)·Qmax · Pcơ = ηt·ρ·g·Q·H · Pđiện = ηg·Pcơ (chỉ khi đã hoà lưới)
   chưa hoà lưới: n(t) = n∞·(1 − e^(−t/τ)), n∞ = 125·(độ mở/0,5)·(H/88) · f = p·n/60 · E = 15,75 kV·n/125
   hoà lưới: lệnh đã gài thì máy cắt đóng lúc f vào 50 ± 0,2 Hz; đã nối lưới n = 3000/p, f = 50, cửa van chỉ còn đổi công suất. */
export const TAN_SO_LUOI_HZ = 50; /* stemlabs */
export const TOC_DO_TUA_BIN = 125; /* vòng/phút, tốc độ định mức · stemlabs */
export const CAP_CUC_THAT = 24; /* stemlabs */
export const SO_TO_MAY = 8, CONG_SUAT_TO_MW = 240, DIEN_AP_KV = 15.75; /* stemlabs */
export const CUA_SO_HZ = 0.2; /* stemlabs: quy ước của bài */
export const RHO = 1000, G = 9.81; /* khoa_hoc */
/* các số dưới đây là "số tính của bài" bên STEMLabs (bên đó ghi còn chờ kiểm nguồn) */
export const MUC_HO_DAY = 117, MUC_HA_LUU = 29, COT_NUOC_DINH_MUC = MUC_HO_DAY - MUC_HA_LUU; /* m */
export const Q_MAX = 300; /* m³/s qua một tổ khi mở hết cửa van */
export const ETA_TUA_BIN = 0.93, ETA_MAY_PHAT = 0.98;
export const MO_KHONG_TAI = 0.5; /* độ mở để rôto không tải quay 125 vòng/phút ở cột nước định mức */
export const TAU_S = 4; /* hằng số thời gian tăng tốc */
export const VUOT_TOC = 1.4 * TOC_DO_TUA_BIN; /* 175 vòng/phút */
/* các mức đặt được trên bảng điều khiển (bai_tu_dat: chọn trong khoảng của STEMLabs) */
export const MUC_CUA_VAN = [0, 30, 50, 100]; /* % */
export const MUC_HO = [117, 90]; /* m: mực nước dâng bình thường, mùa khô */
export const MUC_CAP_CUC = [1, 2, 12, 24];
export const MUC_TO_MAY = [1, 4, 8];
export const THOI_GIAN_MO_PHONG_S = 30; /* một lượt chạy = 30 s của tổ máy: đủ để rôto ở độ mở không tải (tiến dần tới 125 vòng/phút) vào được cửa sổ hoà lưới sau khoảng 22 s */

export const tanSo = (capCuc, tocDo) => (capCuc * tocDo) / 60;
export const capCucCan = (tocDo, f = TAN_SO_LUOI_HZ) => (60 * f) / tocDo;
export const cotNuoc = (mucHo) => mucHo - MUC_HA_LUU;
export const luuLuong = (cuaVan) => (cuaVan / 100) * Q_MAX;
export const congSuatCo = (q, h) => (ETA_TUA_BIN * RHO * G * q * h) / 1e6; /* MW */
export const tocDoOnDinh = (cuaVan, h) => TOC_DO_TUA_BIN * (cuaVan / 100 / MO_KHONG_TAI) * (Math.max(0, h) / COT_NUOC_DINH_MUC);
export const trongCuaSo = (f) => f >= TAN_SO_LUOI_HZ - CUA_SO_HZ && f <= TAN_SO_LUOI_HZ + CUA_SO_HZ;
export const khoaLuot = ({ cuaVan, mucHo, capCuc, hoaLuoi, soTo }) => `g${cuaVan}-h${mucHo}-p${capCuc}-${hoaLuoi ? 'hoa' : 'roi'}-u${soTo}`;

/* Một lượt chạy: rôto đi từ đứng yên với tham số giữ nguyên. Trả trạng thái cuối lượt và hàm n(t) để vẽ. */
export function chayToMay({ cuaVan, mucHo, capCuc, hoaLuoi, soTo }) {
  const H = cotNuoc(mucHo), Q = luuLuong(cuaVan), nVoCung = tocDoOnDinh(cuaVan, H), nDongBo = (60 * TAN_SO_LUOI_HZ) / capCuc;
  const nMep = (60 * (TAN_SO_LUOI_HZ - CUA_SO_HZ)) / capCuc; /* f chạm mép dưới của cửa sổ */
  const toiMep = nVoCung >= nMep; /* rôto đi từ 0 lên có vào tới cửa sổ không */
  const tVao = toiMep ? (nVoCung > nMep ? -TAU_S * Math.log(1 - nMep / nVoCung) : THOI_GIAN_MO_PHONG_S) : null;
  const tVuot = nVoCung > VUOT_TOC ? -TAU_S * Math.log(1 - VUOT_TOC / nVoCung) : null;
  /* bai_tu_dat: rôto vượt tốc trước khi f vào cửa sổ (rôto ít cặp cực) thì không hoà lưới được */
  const noiLuoi = !!hoaLuoi && tVao !== null && tVao <= THOI_GIAN_MO_PHONG_S && (tVuot === null || tVao < tVuot);
  const nTheoT = (t) => (noiLuoi && t >= tVao ? nDongBo : nVoCung * (1 - Math.exp(-Math.max(0, t) / TAU_S)));
  const n = noiLuoi ? nDongBo : nVoCung, f = tanSo(capCuc, n);
  const vuotToc = tVuot !== null && !noiLuoi; /* rôto đã quay quá 175 vòng/phút trong lượt */
  const pCo = congSuatCo(Q, H), pDien = noiLuoi ? ETA_MAY_PHAT * pCo : 0;
  return { cuaVan, mucHo, capCuc, soCuc: 2 * capCuc, hoaLuoi: !!hoaLuoi, soTo, H, Q, nVoCung, nDongBo, n, f, omega: (2 * Math.PI * n) / 60,
    E: (DIEN_AP_KV * n) / TOC_DO_TUA_BIN, /* kV */
    tVao, tVuot, noiLuoi, vuotToc, choHoa: !!hoaLuoi && !noiLuoi, /* lệnh đã gài nhưng f không vào được cửa sổ */
    dung50: trongCuaSo(f), pCo, pDien, pTong: pDien * soTo, nTheoT };
}
