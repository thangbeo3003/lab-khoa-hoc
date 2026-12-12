/* Mô hình vật lí – hoá học nguyên tử của bài CHEM10-07:
   Thí nghiệm Thomson (ống phóng điện: tia âm cực lệch trong điện trường, từ trường)
   và Rutherford (tán xạ hạt α qua lá vàng mỏng 0 / 0,4 / 0,8 µm và Sát hạch 3 lá vàng ẩn).
   Mọi con số của giao_an.js và lesson.js lấy từ tệp này; nguồn từng số ghi tại facts.md. */

/* ---------- 1. Hằng số vật lí và nguyên tử (nguồn: khoa_hoc) ---------- */
export const E_CHARGE = 1.602176634e-19;   /* điện tích cơ bản (C), CODATA SI */
export const M_E = 9.1093837015e-31;       /* khối lượng electron (kg), CODATA SI */
export const R_AU_PM = 144;                /* bán kính nguyên tử ¹⁹⁷Au (pm) */
export const R0_FM = 1.25;                 /* hệ số bán kính hạt nhân r₀ (fm) */
export const A_AU = 197;                   /* số khối vàng ¹⁹⁷Au */
export const FM_PER_PM = 1000;             /* 1 pm = 1000 fm */

/* ---------- 2. Thông số bàn Thomson (nguồn: bai_tu_dat) ---------- */
export const L_M = 0.06;                   /* chiều dài bản tụ và vùng từ trường (6,0 cm = 0,06 m) */
export const D_SEP_M = 0.03;               /* khoảng cách giữa hai bản tụ (3,0 cm = 0,03 m) */
export const DRIFT_M = 0.12;               /* khoảng trôi từ mép bản tụ tới màn (12,0 cm = 0,12 m) */
export const R_MAN_MM = 45.0;              /* bán kính màn huỳnh quang ống phóng điện (45,0 mm) */
export const UA_CHUAN = 5.0;               /* điện áp tăng tốc chuẩn (kV) */
export const UA_CAO = 10.0;                /* điện áp tăng tốc cao tuỳ chọn (kV) */
export const UE_TAT = 0.0;                 /* tắt điện trường (0 kV) */
export const UE_CHUAN = 0.50;              /* điện áp bản tụ chuẩn (kV) */
export const UE_CAO = 1.00;                /* điện áp bản tụ gấp đôi tuỳ chọn (kV) */
export const B_MT = 0.50;                  /* cảm ứng từ nam châm chữ U (mT) */
export const DUR_THOMSON = 3.0;            /* thời lượng phóng tia âm cực (s) */
export const TOI_DA_UA_KV = 10;            /* giới hạn thang mặt số U_a (kV) */
export const TOI_DA_UE_KV = 1.0;           /* giới hạn thang mặt số U_E (kV) */
export const NUA_KHE_BAN_TU_MM = (D_SEP_M / 2) * 1000; /* 15,0 mm từ trục tới mỗi bản tụ */

/* ---------- 3. Thông số bàn Rutherford (nguồn: stemlabs / bai_tu_dat) ---------- */
export const P_BAT_0 = 1 / 8000;           /* mốc Geiger–Marsden 1909: ≈ 1/8000 hạt bật ngược (stemlabs) */
export const D_KHONG_UM = 0;               /* lượt đối chứng không đặt lá (µm) */
export const D_CHUAN_UM = 0.4;             /* độ dày lá vàng chuẩn (µm, stemlabs) */
export const D_GAP_DOI_UM = 0.8;           /* độ dày lá vàng dày gấp đôi (µm, stemlabs) */
export const E_CHUAN_MEV = 5.0;            /* năng lượng hạt α chuẩn (MeV, stemlabs) */
export const E_CAO_MEV = 8.0;              /* năng lượng hạt α cao tuỳ chọn (MeV, bai_tu_dat) */
export const K_LECH = 130;                 /* tỉ số p_lệch / p_bật làm tròn từ cot²(5°) − 1 (bai_tu_dat) */
export const P_BAT_MAX = 0.05;             /* trần xác suất bật ngược trong chế độ lá mỏng (bai_tu_dat) */
export const N_ALPHA_TH = 80000;           /* tổng số hạt α mỗi lượt ở bước 3 (stemlabs) */
export const E_SH_MEV = 6.0;               /* năng lượng hạt α cố định ở bước 4 Sát hạch (MeV, bai_tu_dat) */
export const N_ALPHA_SH = 100000;          /* tổng số hạt α mỗi lượt ở bước 4 Sát hạch (bai_tu_dat) */
export const DO_DAY_SH = [0.2, 0.6, 1.2];  /* 3 độ dày lá vàng ẩn ở bước 4 (µm, bai_tu_dat) */
export const MA_LA_AN = ['X', 'Y', 'Z'];   /* mã 3 lá vàng mất nhãn bước 4 */
export const DUR_RUTHERFORD = 4.0;         /* thời lượng mở cửa trập bắn hạt α (s, bai_tu_dat) */
export const GOC_MAN_DEG = 340;            /* góc cung màn huỳnh quang tròn ZnS (°) */
export const R_MAN_ZNS_CM = 11.0;          /* bán kính ngoài màn ZnS (cm) */
export const WASTE_ML = 50;                /* tham số khuôn rinse(50) cho cụm rửa cố định (bai_tu_dat) */

/* ---------- 4. Thông số hiển thị, góc nhìn và màu giao diện (nguồn: bai_tu_dat) ---------- */
export const HIEN_THI = {
  toastGiay: 5,
  toastSayGiay: 6,
  nhipOdocGiay: 0.1,
  henAnhNho1Ms: 1500,
  henAnhNho2Ms: 4500,
  henAnhNhoVaoMs: 400,
  nguongXoayCam: 0.08,
  toiDaDongBang: 12,
};

export const MAU_BAN = {
  thomson: '#0f766e',
  rutherford: '#b45309',
  tia: '#42f578',
  luuVet: '#86efac',
  alpha: '#fbbf24',
  laVang: '#eab308',
  znsNen: '#1e3a2f',
  znsChop: '#a3e635',
  cucN: '#dc2626',
  cucS: '#2563eb',
};

export const VI_TRI_BAN = {
  thomson: [-11.5, -5.9],
  rutherford: [11.5, -5.9],
};

export const GOC_NHIN = {
  toanCanh: { target: [0, 2.2, -3.5], w: 28.0, h: 18.0, el: 23, az: 0, fov: 40, maxDist: 80, cy: 0.5 },
  ban: { target: [0, 1.05, 0.25], w: 8.0, h: 2.8, el: 25, az: -4 },
};

/* ---------- 5. Định dạng số tiếng Việt (dấu cách nghìn, dấu phẩy thập phân) ---------- */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function fmtSoNguyen(n) {
  const v = Math.round(Number(n) || 0);
  const neg = v < 0;
  const s = String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return neg ? '−' + s : s;
}

export function fmtThapPhan(x, d = 1, signed = false) {
  const n = Number(x) || 0;
  const abs = Math.abs(n).toFixed(d).replace('.', ',');
  if (n < -1e-9) return '−' + abs;
  if (signed && n > 1e-9) return '+' + abs;
  return abs;
}

/* ---------- 6. Mô hình bàn 1: Ống phóng điện Thomson ---------- */
export const CHE_DO_TRUONG = {
  tat: { ueKv: UE_TAT, polE: 0, ten: 'Tắt điện trường (0 kV)' },
  e_05_len: { ueKv: UE_CHUAN, polE: 1, ten: 'Điện trường 0,50 kV (trên +)' },
  e_05_xuong: { ueKv: UE_CHUAN, polE: -1, ten: 'Điện trường 0,50 kV (dưới +)' },
  e_10_len: { ueKv: UE_CAO, polE: 1, ten: 'Điện trường 1,00 kV (trên +)' },
};

export const CHE_DO_NAM_CHAM = {
  khong: { bMt: 0, polB: 0, ten: 'Không đặt nam châm' },
  co_N: { bMt: B_MT, polB: 1, ten: 'Nam châm 0,50 mT (cực N trước)' },
  co_S: { bMt: B_MT, polB: -1, ten: 'Nam châm 0,50 mT (cực S trước)' },
};

export function tinhThomson(uaKv = UA_CHUAN, truong = 'tat', namCham = 'khong') {
  const ua = Number(uaKv) > 0 ? Number(uaKv) : UA_CHUAN;
  const cfgE = CHE_DO_TRUONG[truong] || CHE_DO_TRUONG.tat;
  const cfgB = CHE_DO_NAM_CHAM[namCham] || CHE_DO_NAM_CHAM.khong;

  const uaV = ua * 1e3;
  const ueV = cfgE.ueKv * 1e3;
  const bT = cfgB.bMt * 1e-3;

  const v = Math.sqrt((2 * E_CHARGE * uaV) / M_E);
  const canhDon = L_M * 0.5 + DRIFT_M; /* 0,15 m */
  /* Điện trường: hạt mang điện âm q = −e bị hút về phía bản dương (+).
     polE = +1 (bản trên +) → lệch lên (+y); polE = −1 (bản dưới +) → lệch xuống (−y). */
  const yEMm = cfgE.polE * ((ueV * L_M) / (2 * D_SEP_M * uaV)) * canhDon * 1000;
  /* Từ trường: lực Lorentz F_B = (−e)(v × B).
     polB = +1 (cực N phía trước → B hướng vào trong −z) → lệch xuống (−y);
     polB = −1 (cực S phía trước → B hướng ra ngoài +z) → lệch lên (+y). */
  const yBMm = -cfgB.polB * ((E_CHARGE * bT * L_M) / (M_E * v)) * canhDon * 1000;

  const yThucMm = yEMm + yBMm;
  const chamThanh = Math.abs(yThucMm) >= R_MAN_MM;
  const yHienMm = clamp(yThucMm, -R_MAN_MM, R_MAN_MM);

  const yExitE = cfgE.polE * ((ueV * L_M * L_M) / (4 * D_SEP_M * uaV)) * 1000;
  const yExitB = -cfgB.polB * ((0.5 * E_CHARGE * bT * L_M * L_M) / (M_E * v)) * 1000;
  const yExitMm = yExitE + yExitB;
  const donYeuTo = cfgE.ueKv === 0 || cfgB.bMt === 0;

  let chieuLech = 'Đi thẳng';
  if (Math.abs(yHienMm) >= 0.05) {
    if (cfgE.ueKv > 0 && cfgB.bMt === 0) {
      chieuLech = yHienMm > 0 ? 'Lệch lên (bản +)' : 'Lệch xuống (bản +)';
    } else if (cfgE.ueKv === 0 && cfgB.bMt > 0) {
      chieuLech = yHienMm < 0 ? 'Lệch xuống (từ trường)' : 'Lệch lên (từ trường)';
    } else {
      chieuLech = yHienMm > 0 ? 'Lệch lên (điện + từ)' : 'Lệch xuống (điện + từ)';
    }
  }

  return {
    uaKv: ua,
    truong,
    namCham,
    ueKv: cfgE.ueKv,
    polE: cfgE.polE,
    bMt: cfgB.bMt,
    polB: cfgB.polB,
    v,
    yEMm,
    yBMm,
    yThucMm,
    yHienMm,
    yExitMm,
    chamThanh,
    donYeuTo,
    chieuLech,
    tenTruong: cfgE.ten,
    tenNamCham: cfgB.ten,
  };
}

export const KEY_THOMSON_BAT_BUOC = [
  `${UA_CHUAN}|tat|khong`,
  `${UA_CHUAN}|e_05_len|khong`,
  `${UA_CHUAN}|e_05_xuong|khong`,
  `${UA_CHUAN}|tat|co_N`,
];

export function keyThomson(uaKv, truong, namCham) {
  return `${Number(uaKv)}|${truong}|${namCham}`;
}

export function duBonLuotThomson(list = []) {
  const co = new Set(list.map((r) => r.key));
  return KEY_THOMSON_BAT_BUOC.every((k) => co.has(k));
}

/* ---------- 7. Mô hình bàn 2: Tán xạ hạt α qua lá vàng Rutherford ---------- */
export function tinhRutherford(doDayUm = D_CHUAN_UM, eMeV = E_CHUAN_MEV, nTong = N_ALPHA_TH) {
  const d = Math.max(0, Number(doDayUm) || 0);
  const e = Number(eMeV) > 0 ? Number(eMeV) : E_CHUAN_MEV;
  const n = Math.max(1, Math.round(Number(nTong) || N_ALPHA_TH));

  const pBat = d <= 0 ? 0 : Math.min(P_BAT_MAX, P_BAT_0 * (d / D_CHUAN_UM) * (E_CHUAN_MEV / e) ** 2);
  const pLech = Math.min(1 - pBat, pBat * K_LECH);
  const nBat = Math.round(n * pBat);
  const nLech = Math.round(n * pLech);
  const nThang = Math.max(0, n - nLech - nBat);

  return {
    doDayUm: d,
    eMeV: e,
    nTong: n,
    pBat,
    pLech,
    nThang,
    nLech,
    nBat,
    pctThang: (nThang / n) * 100,
    pctLech: (nLech / n) * 100,
    pctBat: (nBat / n) * 100,
  };
}

export const KEY_RUTHERFORD_BAT_BUOC = [
  `${D_KHONG_UM}|${E_CHUAN_MEV}`,
  `${D_CHUAN_UM}|${E_CHUAN_MEV}`,
  `${D_GAP_DOI_UM}|${E_CHUAN_MEV}`,
];

export function keyRutherford(doDayUm, eMeV) {
  return `${Number(doDayUm)}|${Number(eMeV)}`;
}

export function duBaLuotRutherford(list = []) {
  const co = new Set(list.map((r) => r.key));
  return KEY_RUTHERFORD_BAT_BUOC.every((k) => co.has(k));
}

/* ---------- 8. Kích thước nguyên tử và hạt nhân ¹⁹⁷Au ---------- */
export function kichThuocAu() {
  const rHatNhanFm = R0_FM * Math.cbrt(A_AU);
  const rNguyenTuFm = R_AU_PM * FM_PER_PM;
  const tiSoBanKinh = rNguyenTuFm / rHatNhanFm;
  const phanTheTich = (1 / tiSoBanKinh) ** 3;
  return {
    rNguyenTuPm: R_AU_PM,
    rHatNhanFm,
    tiSoBanKinh,
    phanTheTich,
  };
}

/* ---------- 9. Sát hạch bước 4: xáo hoán vị theo seed và chấm gán nhãn ---------- */
const HOAN_VI = [
  [DO_DAY_SH[0], DO_DAY_SH[1], DO_DAY_SH[2]],
  [DO_DAY_SH[0], DO_DAY_SH[2], DO_DAY_SH[1]],
  [DO_DAY_SH[1], DO_DAY_SH[0], DO_DAY_SH[2]],
  [DO_DAY_SH[1], DO_DAY_SH[2], DO_DAY_SH[0]],
  [DO_DAY_SH[2], DO_DAY_SH[0], DO_DAY_SH[1]],
  [DO_DAY_SH[2], DO_DAY_SH[1], DO_DAY_SH[0]],
];

function bam32(seed) {
  let x = Math.imul((seed | 0) ^ 0x9e3779b9, 0x85ebca6b) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0;
  return (x ^ (x >>> 16)) >>> 0;
}

export function chiSoHoanVi(seed) {
  return bam32(seed) % HOAN_VI.length;
}

export function xao(seed) {
  const p = HOAN_VI[chiSoHoanVi(seed)];
  return { X: p[0], Y: p[1], Z: p[2] };
}

export function seedMoi(seed) {
  const idx0 = chiSoHoanVi(seed);
  let s = (Math.floor(Number(seed)) || 1) + 1;
  while (chiSoHoanVi(s) === idx0) s += 1;
  return s;
}

export function seedDauPhien() {
  const t = Math.floor(Date.now() / 1000) % 997;
  return t > 0 ? t : 1;
}

export function thuSatHach(laAn, seed) {
  const bo = xao(seed);
  const dUm = bo[laAn];
  if (dUm == null) throw new Error(`Mã lá ẩn không hợp lệ: ${laAn}`);
  return {
    laAn,
    ...tinhRutherford(dUm, E_SH_MEV, N_ALPHA_SH),
  };
}

export function kiemNhan(gan = {}, seed = 1) {
  const bo = xao(seed);
  const vals = MA_LA_AN.map((m) => (gan[m] != null ? Number(gan[m]) : null));
  const du = vals.every((v) => v != null && Number.isFinite(v));
  const co = vals.filter((v) => v != null);
  const trung = new Set(co).size < co.length;
  const dung = MA_LA_AN.filter((m, i) => vals[i] != null && Math.abs(vals[i] - bo[m]) < 1e-6).length;
  return {
    du,
    trung,
    dung,
    dat: du && !trung && dung === MA_LA_AN.length,
  };
}
