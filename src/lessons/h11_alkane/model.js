/* Mô hình hoá học thuần của bài CHEM11-27 · Alkane: C₆H₁₄ với nước Br₂ và dung dịch KMnO₄.
   Không phụ thuộc DOM hay Three.js; dùng chung cho giao_an.js, lesson.js và kiểm thử Node.
   Chất C₆H₁₄ và C₆H₁₃Br không có trong app/src/chem/data.js nên mô hình bài tự tính (S8). */

export const EPS = 1e-9;

/* Lượng chất, nồng độ và dụng cụ trên bàn (nguồn: thiet_ke_bai/CHEM11-27.md mục 7, facts.md) */
export const V_MAU = 1.0; /* mL C₆H₁₄ hoặc H₂O có sẵn trong mỗi ống */
export const DROP_ML = 0.05; /* mL mỗi giọt (khớp free/tubechem.js) */
export const FILL_BATH = 0.55; /* mức nước trong cốc bath (2D và 3D) */
export const WASTE_ML = 100; /* mL sức chứa cốc thải */

export const C_BR2_GOC = 0.05; /* M, nồng độ nước Br₂ trên kệ */
export const MOL_GIOT_BR2 = 0.0025; /* mmol Br₂ mỗi giọt (0,05 mL × 0,05 M) */
export const GIOT_BR2_BUOC2 = 4; /* giọt nước Br₂ mỗi ống ở bước 2 */
export const DS_GIOT_SAT_HACH = [4, 6, 8]; /* các mức giọt chọn ở bước 4 */

export const C_KMNO4_GOC = 0.01; /* M, nồng độ dung dịch KMnO₄ trên kệ */
export const MOL_GIOT_KMNO4 = 0.0005; /* mmol KMnO₄ mỗi giọt (0,05 mL × 0,01 M) */
export const GIOT_KMNO4 = 5; /* giọt KMnO₄ mỗi ống ở bước 3 */

/* Hằng số vật lí và khối lượng mol (nguồn: khoa_hoc) */
export const D_HEX = 0.659; /* g/mL ở 20 °C, nhẹ hơn nước nên nổi ở lớp trên */
export const M_HEX = 86.18; /* g/mol C₆H₁₄ */
export const M_SP = 165.07; /* g/mol C₆H₁₃Br */
export const T_SOI_HEX = 68.7; /* °C ở 1 atm */
export const N_HEX = (V_MAU * D_HEX) / M_HEX * 1000; /* ≈ 7,6468 mmol C₆H₁₄ trong 1 mL, rất dư so với Br₂ */

/* Nhiệt độ khảo sát, tốc độ tiêu thụ Br₂ minh hoạ và thời lượng (nguồn: bai_tu_dat) */
export const NHIET_THUONG = 25; /* °C */
export const DS_NHIET_BUOC2 = [40, 50]; /* °C ở bước 2 */
export const DS_NHIET_BUOC4 = [25, 40, 50]; /* °C ở bước 4 */
export const MAC_DINH_BR = { giot: 4, temp: 40 }; /* mặc định lúc mở bước 2 và bước 4 */

export const TOC_DO = {
  25: 0,
  40: 0.0005,
  50: 0.001,
}; /* mmol/s tiêu thụ Br₂ theo nhiệt độ */

export const CUA_SO = 20.0; /* s mô hình chờ khi ở 25 °C không mất màu */
export const SPEED_BR = 2.5; /* hệ số tua thời gian bàn br */
export const THOI_GIAN_KMNO4 = 3.0; /* s theo dõi bàn kmno4 sau khi lắc */
export const THOI_LUONG_LAC = 1.5; /* s lắc cổ tay trong động tác shake */
export const DICH_SAT_HACH = { min: 14.0, max: 16.0 }; /* s khoảng đích bước 4 */
export const GIU_CAN_CANH = 1.6; /* s giữ khung cận cảnh sau thao tác */

/* Mã màu và độ đục hiển thị (nguồn: bai_tu_dat, khớp chem/data.js và free/tubechem.js) */
export const MAU = {
  trong: '#dcecf5',
  br2: '#ec8a2b',
  kmno4: '#8d3a9c',
  banBr: '#c2590c',
  banKmno4: '#7b2cbf',
};

export const DO_DUC = {
  trong: 0.36,
  br2Goc: 0.85,
  kmno4Goc: 0.88,
};

const clamp01 = (x) => Math.min(1, Math.max(0, x));

/* Pha hai mã màu hex theo tỉ lệ k (0..1) để vẽ lớp dung dịch theo độ đậm */
export function phaMau(hexA, hexB, k) {
  const q = clamp01(k);
  const p = (s, i) => parseInt(s.slice(1 + 2 * i, 3 + 2 * i), 16);
  return '#' + [0, 1, 2]
    .map((i) => Math.round(p(hexA, i) + (p(hexB, i) - p(hexA, i)) * q).toString(16).padStart(2, '0'))
    .join('');
}

/* Chuyển độ đậm nồng độ Br₂ (0..1 so với 0,05 M) thành màu và độ đục của lớp C₆H₁₄ phía trên */
export function sacBr2(doDam) {
  if (doDam <= EPS) return { hex: MAU.trong, opacity: DO_DUC.trong };
  const q = clamp01(Math.pow(doDam / 0.5, 0.72));
  return {
    hex: phaMau(MAU.trong, MAU.br2, q),
    opacity: 0.38 + 0.46 * q,
  };
}

/* Chuyển độ đậm nồng độ KMnO₄ (0..1 so với 0,01 M) thành màu và độ đục của lớp dung dịch */
export function sacKMnO4(doDam) {
  if (doDam <= EPS) return { hex: MAU.trong, opacity: DO_DUC.trong };
  if (doDam >= 1 - EPS) return { hex: MAU.kmno4, opacity: DO_DUC.kmno4Goc };
  const q = clamp01(Math.pow(doDam, 0.55));
  return {
    hex: phaMau(MAU.trong, MAU.kmno4, q),
    opacity: 0.42 + 0.44 * q,
  };
}

/* Lượng Br₂ ban đầu (mmol) từ số giọt nước Br₂ 0,05 M */
export function molBr2BanDau(giot) {
  return MOL_GIOT_BR2 * giot;
}

/* Thời gian (giây của mô hình) để lớp C₆H₁₄ mất hết màu cam; trả null nếu không phản ứng (25 °C) */
export function thoiGianMatMau(giot, temp) {
  const r = TOC_DO[temp] || 0;
  if (r <= 0) return null;
  return molBr2BanDau(giot) / r;
}

/* Cửa sổ thời gian chạy trên bàn br cho một cấu hình (giot, temp) */
export function cuaSoBr2(giot, temp) {
  const tm = thoiGianMatMau(giot, temp);
  return tm === null ? CUA_SO : tm;
}

/* Trạng thái hai lớp trong ống C₆H₁₄ + nước Br₂ trước khi lắc hoặc tại giây ngâm t sau khi lắc */
export function trangThaiBr2(giot, temp, t = 0, daLac = true) {
  const n0 = molBr2BanDau(giot);
  const vDuoi = DROP_ML * giot;
  const vTren = V_MAU;
  const vTong = vTren + vDuoi;
  const tyLeTren = vTong > 0 ? vTren / vTong : 0;

  if (!daLac) {
    return {
      daLac: false,
      n0,
      conHex: N_HEX,
      phanUng: 0,
      conBr2: n0,
      vTren,
      vDuoi,
      vTong,
      tyLeTren,
      concBr2: 0,
      doDamTren: 0,
      concDuoi: C_BR2_GOC,
      doDamDuoi: 1,
      sanPhamMg: 0,
      matMau: false,
    };
  }

  const r = TOC_DO[temp] || 0;
  const phanUng = Math.min(n0, Math.max(0, r * t));
  const conBr2 = Math.max(0, n0 - phanUng);
  const concBr2 = conBr2 / V_MAU;
  const doDamTren = concBr2 / C_BR2_GOC;

  return {
    daLac: true,
    n0,
    conHex: N_HEX - phanUng,
    phanUng,
    conBr2,
    vTren,
    vDuoi,
    vTong,
    tyLeTren,
    concBr2,
    doDamTren,
    concDuoi: 0,
    doDamDuoi: 0,
    sanPhamMg: phanUng * M_SP,
    matMau: conBr2 <= EPS,
  };
}

/* Chấm bước 4 Sát hạch: đạt khi mất hết màu cam trong đoạn [14, 16] giây (dung sai EPS) */
export function datDich(giot, temp) {
  const tm = thoiGianMatMau(giot, temp);
  return tm !== null && tm >= DICH_SAT_HACH.min - EPS && tm <= DICH_SAT_HACH.max + EPS;
}

/* Trạng thái ống ở bàn kmno4 sau khi thêm giot giọt KMnO₄ 0,01 M vào 1 mL C₆H₁₄ hoặc 1 mL H₂O */
export function thuKMnO4(chat, giot = GIOT_KMNO4) {
  const vThem = DROP_ML * giot;
  const molKMnO4 = MOL_GIOT_KMNO4 * giot;

  if (chat === 'C6H14') {
    const vTong = V_MAU + vThem;
    return {
      chat,
      tachLop: true,
      vTren: V_MAU,
      vDuoi: vThem,
      vTong,
      tyLeTren: V_MAU / vTong,
      hexTren: MAU.trong,
      conc: C_KMNO4_GOC,
      doDam: 1,
      hexDuoi: MAU.kmno4,
      molKMnO4,
      phanUng: 0,
      doiMau: false,
    };
  }

  const vTong = V_MAU + vThem;
  const conc = molKMnO4 / vTong;
  const doDam = conc / C_KMNO4_GOC;
  const mau = sacKMnO4(doDam);
  return {
    chat: 'H2O',
    tachLop: false,
    v: vTong,
    vTong,
    conc,
    doDam,
    hexGoc: MAU.kmno4,
    hex: mau.hex,
    opacity: mau.opacity,
    molKMnO4,
    phanUng: 0,
    doiMau: false,
  };
}
