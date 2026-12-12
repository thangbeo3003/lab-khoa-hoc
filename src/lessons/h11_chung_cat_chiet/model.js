/* Mô hình tính toán cho bài CHEM11-05: Chưng cất và chiết hợp chất hữu cơ.
   Tất cả hằng số và công thức bám đúng mục 7 của đề thiet_ke_bai/CHEM11-05.md. */

import { molarMass } from '../../chem/formula.js';

export const M_H2O = molarMass('H2O');
export const M_ETOH = molarMass('C2H5OH');
export const M_HEX = molarMass('C6H14');
export const M_CAR = molarMass('C40H56');

export const V0_CAT = 50.0;
export const P_BEP_W = 300;
export const T_PHONG = 25.0;
export const T_NGUOI = 35.0;
export const T_BEP_DUN = 250.0;
export const T_SOI_ETOH = 78.4;
export const T_SOI_H2O = 100.0;
export const T_AZ = 78.2;
export const X_AZ = 0.894;
export const PHAN_TRAM_KL_AZ = 95.6;
export const PHAN_TRAM_TT_AZ = 96.5;

export const MOC_NGAT = Object.freeze({
  bac_dau: 85.0,
  qua_bac: 99.0,
});

export const T_LEN_SOI_300W = 30.0;
export const TOC_DO_HOI_300W = 9.0;
export const DT_CAT = 0.5;
export const SPEED_CAT = 30;
export const FIZZ_CAT = 0.55;
export const NGUNG_CAT = 0.85;

export const D_ETOH = 0.789;
export const D_H2O = 0.998;
export const D_HEX = 0.659;

export const C_MOL_ETOH = (D_ETOH / M_ETOH) * 1000;
export const C_MOL_H2O = (D_H2O / M_H2O) * 1000;

export const KD_CAR = 6.0;
export const MAU_A = Object.freeze({ vNuoc: 40.0, c0: 0.100, m0: 4.00 });
export const MAU_B = Object.freeze({ vNuoc: 30.0, c0: 0.160, m0: 4.80 });

export const MUC_TIEU_CHIET = Object.freeze([
  Object.freeze({ id: 'mt1', lo: 65.0, hi: 68.5 }),
  Object.freeze({ id: 'mt2', lo: 78.5, hi: 81.5 }),
  Object.freeze({ id: 'mt3', lo: 87.5, hi: 90.5 }),
]);

export const CAP_BINH_ML = 100;
export const SO_VIEN_DA_BOT = 2;
export const MAU_DA_BOT = 0xd8d3c8;
export const MAU_TRONG_SUOT = '#dcecf5';
export const C_MAU_GIUA = 0.080;
export const C_MAU_DAM = 0.200;
export const MU_MAU_DAU = 0.75;
export const RGB_TRONG = Object.freeze([0xdc, 0xec, 0xf5]);
export const RGB_GIUA = Object.freeze([0xf2, 0xb7, 0x49]);
export const RGB_DAM = Object.freeze([0xe0, 0x6d, 0x1b]);

export const WASTE_CAT_ML = 350;
export const WASTE_CHIET_ML = 800;
export const DUR_LAC_PHEU = 1.5;

export const MUC_PHAN_TRAM_CAT = Object.freeze([25, 50]);
export const MUC_V_HEX_BUOC_3 = Object.freeze({ motLan: 20, haiLan: 10, tong: 20 });
export const MUC_V_HEX_BUOC_4 = Object.freeze([10, 20]);
export const MUC_SO_LAN_CHIET = Object.freeze([1, 2]);

function hex2(n) {
  const v = Math.max(0, Math.min(255, Math.round(n)));
  return v.toString(16).padStart(2, '0');
}

function tronRgb(a, b, k) {
  const t = Math.max(0, Math.min(1, k));
  const r = a[0] + (b[0] - a[0]) * t;
  const g = a[1] + (b[1] - a[1]) * t;
  const bl = a[2] + (b[2] - a[2]) * t;
  return `#${hex2(r)}${hex2(g)}${hex2(bl)}`;
}

/* Hàm màu duy nhất theo nồng độ khối lượng thực g/L của C₄₀H₅₆ cho cả pha nước và pha C₆H₁₄ */
export function mauLop(gPerL) {
  const c = Math.max(0, Number(gPerL) || 0);
  if (c <= 0) return MAU_TRONG_SUOT;
  if (c <= C_MAU_GIUA) {
    const k = Math.pow(c / C_MAU_GIUA, MU_MAU_DAU);
    return tronRgb(RGB_TRONG, RGB_GIUA, k);
  }
  const k = Math.min(1, (c - C_MAU_GIUA) / (C_MAU_DAM - C_MAU_GIUA));
  return tronRgb(RGB_GIUA, RGB_DAM, k);
}

export function mauSoHex(gPerL) {
  return Number.parseInt(mauLop(gPerL).slice(1), 16);
}

/* Phần mol C₂H₅OH trong pha hơi theo đường cân bằng lỏng – hơi đơn giản hoá có điểm đẳng phí X_AZ */
export function phanMolHoi(x) {
  if (x <= 0) return 0;
  if (x >= X_AZ) return x;
  const u = x / X_AZ;
  const alpha = 1 + 14.0 * Math.pow(1 - u, 1.4);
  return (X_AZ * (alpha * u)) / (1 + (alpha - 1) * u);
}

/* Nhiệt độ hơi ở nhánh bình cất (°C) theo phần mol C₂H₅OH trong pha lỏng đang sôi */
export function nhietDoHoi(x) {
  if (x <= 0) return T_SOI_H2O;
  const y = phanMolHoi(x);
  const u = Math.min(1, y / X_AZ);
  return T_AZ + (T_SOI_H2O - T_AZ) * Math.pow(1 - u, 3.0);
}

/* Mô phỏng một lượt chưng cất thường 50,0 mL hỗn hợp C₂H₅OH – H₂O tới mốc ngắt đã chọn */
export function moPhongChungCat(phanTramDau = 25, moc = 'bac_dau', congSuatW = P_BEP_W) {
  const pct0 = Number(phanTramDau) || 25;
  const tMoc = MOC_NGAT[moc] ?? MOC_NGAT.bac_dau;
  const pW = Math.max(50, Number(congSuatW) || P_BEP_W);

  const vEtoh0 = V0_CAT * (pct0 / 100);
  const vH2O0 = V0_CAT - vEtoh0;
  const nEtohDau = vEtoh0 * C_MOL_ETOH;
  const nH2ODau = vH2O0 * C_MOL_H2O;

  let nE = nEtohDau;
  let nW = nH2ODau;
  let nECat = 0;
  let nWCat = 0;

  const x0 = nE / (nE + nW);
  const tSoiDau = nhietDoHoi(x0);
  const tSoi = T_LEN_SOI_300W * (P_BEP_W / pW);
  const tocDoHoi = TOC_DO_HOI_300W * (pW / P_BEP_W);

  const states = [];
  const ghi = (t, temp) => {
    const vE = nECat / C_MOL_ETOH;
    const vW = nWCat / C_MOL_H2O;
    const vCat = vE + vW;
    const pctCat = vCat > 1e-9 ? (vE / vCat) * 100 : 0;
    const vERem = nE / C_MOL_ETOH;
    const vWRem = nW / C_MOL_H2O;
    const vCon = vERem + vWRem;
    const pctCon = vCon > 1e-9 ? (vERem / vCon) * 100 : 0;
    states.push({ t, temp, vCat, pctCat, vCon, pctCon });
  };

  const nBuocAm = Math.max(1, Math.round(tSoi / DT_CAT));
  for (let i = 0; i <= nBuocAm; i++) {
    const t = +(i * DT_CAT).toFixed(4);
    const k = Math.min(1, t / tSoi);
    ghi(t, T_PHONG + (tSoiDau - T_PHONG) * k);
  }

  let t = +(nBuocAm * DT_CAT).toFixed(4);
  let tempHienTai = tSoiDau;
  let guard = 0;
  while (tempHienTai < tMoc - 1e-9 && nE + nW > 1e-6 && guard < 2000) {
    guard++;
    const x = nE / (nE + nW);
    const y = phanMolHoi(x);
    const dn = Math.min(nE + nW, tocDoHoi * DT_CAT);
    const dE = Math.min(nE, dn * y);
    const dW = Math.min(nW, dn - dE);
    nE -= dE;
    nW -= dW;
    nECat += dE;
    nWCat += dW;
    t = +(t + DT_CAT).toFixed(4);
    const xMoi = nE + nW > 1e-9 ? nE / (nE + nW) : 0;
    tempHienTai = nhietDoHoi(xMoi);
    ghi(t, tempHienTai);
  }

  const cuoi = states[states.length - 1];
  return {
    phanTramDau: pct0,
    moc,
    congSuatW: pW,
    tSoi,
    tSoiDau,
    tKetThuc: cuoi.t,
    tCuoi: cuoi.temp,
    vCat: cuoi.vCat,
    pctCat: cuoi.pctCat,
    vCon: cuoi.vCon,
    pctCon: cuoi.pctCon,
    nEtohDau,
    nH2ODau,
    nEtohCat: nECat,
    nEtohCon: nE,
    nH2OCat: nWCat,
    nH2OCon: nW,
    thuHoiEtohPct: nEtohDau > 0 ? (nECat / nEtohDau) * 100 : 0,
    points: states.map((s) => [s.t, s.temp]),
    states,
  };
}

/* Nội suy trạng thái bình cất, bình hứng và nhiệt độ hơi tại thời điểm t (s) của mô phỏng */
export function trangThaiCatTai(sim, t) {
  const ds = sim && sim.states ? sim.states : [];
  if (!ds.length) {
    return { t: 0, temp: T_PHONG, vCat: 0, pctCat: 0, vCon: V0_CAT, pctCon: 25, dangSoi: false, xong: true };
  }
  if (t <= 0) {
    return { ...ds[0], t: 0, dangSoi: false, xong: false };
  }
  const cuoi = ds[ds.length - 1];
  if (t >= cuoi.t) {
    return { ...cuoi, dangSoi: false, xong: true };
  }
  const idx = Math.min(ds.length - 2, Math.max(0, Math.floor(t / DT_CAT)));
  const a = ds[idx];
  const b = ds[idx + 1];
  const k = b.t > a.t ? Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t))) : 0;
  return {
    t,
    temp: a.temp + (b.temp - a.temp) * k,
    vCat: a.vCat + (b.vCat - a.vCat) * k,
    pctCat: a.pctCat + (b.pctCat - a.pctCat) * k,
    vCon: a.vCon + (b.vCon - a.vCon) * k,
    pctCon: a.pctCon + (b.pctCon - a.pctCon) * k,
    dangSoi: t >= sim.tSoi,
    xong: false,
  };
}

/* Tính cân bằng phân bố C₄₀H₅₆ qua từng lần chiết lặp giữa H₂O và C₆H₁₄ */
export function chietNhieuLan(vNuoc, m0Mg, vHexMoiLan, soLan, kd = KD_CAR) {
  const vn = Number(vNuoc);
  const m0 = Number(m0Mg);
  const vo = Number(vHexMoiLan);
  const n = Math.max(1, Math.round(Number(soLan) || 1));
  const heSo = vn / (vn + kd * vo);
  const kLayer = vo / (vn + vo);

  const chuKi = [];
  let mConTruoc = m0;
  let mChietTichLuy = 0;

  for (let i = 1; i <= n; i++) {
    const mCon = mConTruoc * heSo;
    const mTachLanNay = mConTruoc - mCon;
    mChietTichLuy += mTachLanNay;
    const cNuoc = mCon / vn;
    const cHex = mTachLanNay / vo;
    const vHexGop = i * vo;
    const cHexGop = mChietTichLuy / vHexGop;
    const qCon = m0 > 0 ? mCon / m0 : 0;
    const hieuSuat = (1 - qCon) * 100;
    chuKi.push({
      lan: i,
      mTachLanNay,
      mChietGop: mChietTichLuy,
      mCon,
      cNuoc,
      cHex,
      cHexGop,
      vHexGop,
      qCon,
      hieuSuat,
      pctCon: qCon * 100,
      mauNuoc: mauLop(cNuoc),
      mauHex: mauLop(cHex),
      mauHexGop: mauLop(cHexGop),
      kLayer,
    });
    mConTruoc = mCon;
  }

  const qSau = Math.pow(heSo, n);
  const mChiet = m0 * (1 - qSau);
  const mCon = m0 * qSau;
  const vTongHex = n * vo;
  const cNuoc = mCon / vn;
  const cHexGop = mChiet / vTongHex;

  return {
    vNuoc: vn,
    m0Mg: m0,
    c0Nuoc: m0 / vn,
    mauDau: mauLop(m0 / vn),
    vHexMoiLan: vo,
    soLan: n,
    vTongHex,
    kd,
    heSo,
    qSau,
    hieuSuat: (1 - qSau) * 100,
    pctCon: qSau * 100,
    mChiet,
    mCon,
    nMolChietMicro: (mChiet / M_CAR) * 1000,
    nMolConMicro: (mCon / M_CAR) * 1000,
    cNuoc,
    cHexGop,
    kLayer,
    mauNuoc: mauLop(cNuoc),
    mauHexGop: mauLop(cHexGop),
    chuKi,
  };
}

/* Sinh seed đầu phiên và băm tất định chọn khoảng hiệu suất mục tiêu ở bước 4 Sát hạch */
export function seedDauPhien() {
  return ((Date.now() >>> 0) % 997) + 1;
}

export function mucTieu(seed = 1) {
  const s = (Number(seed) || 1) >>> 0;
  const h = Math.imul(s ^ 0x9e3779b9, 0x85ebca6b) >>> 0;
  const h2 = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  const idx = ((h2 ^ (h2 >>> 16)) >>> 0) % MUC_TIEU_CHIET.length;
  return MUC_TIEU_CHIET[idx];
}

export function seedMoi(seedCu = 1) {
  const cu = mucTieu(seedCu).id;
  let s = ((Number(seedCu) || 1) + 1) >>> 0;
  for (let i = 0; i < 32; i++) {
    if (mucTieu(s).id !== cu) return s;
    s = (s + 1) >>> 0;
  }
  return s;
}

export function datDichChiet(hieuSuat, mt) {
  if (!mt) return false;
  return hieuSuat >= mt.lo - 1e-9 && hieuSuat <= mt.hi + 1e-9;
}
