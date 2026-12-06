/* Mô hình số của bài CHEM12-05: Phức chất của Cu²⁺ (tạo phức với NH₃ và thế phối tử bằng Cl⁻).
   Hàm thuần, không chạm giao diện. Mọi con số và ngưỡng lấy từ bảng thiết kế thiet_ke_bai/CHEM12-05.md mục 6–7. */

export const V_CU_ML = 1; /* thể tích dung dịch CuSO₄ ban đầu trong ống (mL) */
export const C_CU_CHUAN = 0.1; /* nồng độ CuSO₄ ở B1, B2 (M) */
export const NONG_DO_SAT_HACH = [0.025, 0.05, 0.075]; /* ba mức nồng độ CuSO₄ ở bước Sát hạch chọn theo seed (M) */
const CHU_KY_SEED = [0, 1, 2, 0, 2, 1, 0, 2, 0, 1, 2, 1]; /* chu kỳ cân bằng 3 mức, không lặp hai seed liên tiếp và không xen kẽ đều */
export const C_NH3 = 1; /* nồng độ dung dịch NH₃ (M) */
export const C_HCL = 12; /* nồng độ dung dịch HCl đặc (M) */
export const DROP_ML = 0.05; /* thể tích một giọt (mL) */

export const NH3_MOI_GIOT = Math.round(DROP_ML * C_NH3 * 1e9) / 1e9; /* 0,05 mmol NH₃ mỗi giọt */
export const HCL_MOI_GIOT = Math.round(DROP_ML * C_HCL * 1e9) / 1e9; /* 0,6 mmol HCl mỗi giọt */

export const TI_LE_KET_TUA = 2; /* Cu²⁺ + 2NH₃ + 2H₂O → Cu(OH)₂↓ + 2NH₄⁺ */
export const TI_LE_HOA_TAN = 4; /* Cu(OH)₂ + 4NH₃ → [Cu(NH₃)₄]²⁺ + 2OH⁻ */

export const NGUONG_CL = { xanhLuc: 2, vangLuc: 4 }; /* ngưỡng [Cl⁻] (M): < 2 xanh nhạt, 2–4 xanh lục, > 4 vàng lục */

export const MAU = {
  xanhNhat: '#58b6ee',
  ketTua: '#5aa9d6',
  phucNh3: '#1f3fbf',
  vangLuc: '#b9c94a',
};

export const MAU_GIOT = {
  nh3: '#e6f2fa',
  hcl: '#eef5d8',
};

export const LUA_CHON = {
  doanB1: [4, 8, 12, 20],
  giotNh3: [1, 2, 4],
  giotHcl: [2, 5, 10],
  doanSh: [3, 6, 9, 12],
};

export const WASTE_ML = 50; /* sức chứa cốc thải trên bàn (mL) */
export const TRAN_GIOT_NH3 = 32; /* trần bảo vệ số giọt NH₃ cộng dồn ở B1 */
export const TRAN_GIOT_HCL = 40; /* trần bảo vệ số giọt HCl đặc cộng dồn ở B2 */
export const THOI_GIAN_PHAN_UNG = 0.75; /* thời lượng hoạt cảnh phản ứng mỗi đợt nhỏ (s) */
export const GIU_CAN_CANH = 1.6; /* thời gian giữ cận cảnh sau thao tác (s) */
export const SO_DONG_TOI_DA = 16; /* số dòng tối đa lưu trong bảng kết quả mỗi bước */

const r9 = (x) => Math.round(x * 1e9) / 1e9;
const k01 = (x) => Math.min(1, Math.max(0, x));

/* Pha tuyến tính hai mã màu #rrggbb theo hệ số k trong [0, 1] */
export function phaMau(hexA, hexB, k) {
  const t = k01(k);
  const kenh = (h, i) => parseInt(h.slice(1 + 2 * i, 3 + 2 * i), 16);
  return '#' + [0, 1, 2].map((i) => Math.round(kenh(hexA, i) + (kenh(hexB, i) - kenh(hexA, i)) * t).toString(16).padStart(2, '0')).join('');
}

/* Mực hiển thị trong ống theo thể tích thật (mL) để lớp kết tủa nằm gọn trong lòng dung dịch ở cả 2D và 3D */
export const mucOng = (theTichMl) => Math.min(0.85, 0.36 + Math.max(0, theTichMl - V_CU_ML) * 0.14);

/* Chọn nồng độ CuSO₄ ở bước Sát hạch từ seed nguyên: trả một trong ba mức {0,025; 0,05; 0,075 M}, hai seed liên tiếp khác mức */
export function nongDoSatHach(seed = 0) {
  const n = Math.trunc(Number(seed) || 0);
  const k = ((n % CHU_KY_SEED.length) + CHU_KY_SEED.length) % CHU_KY_SEED.length;
  return NONG_DO_SAT_HACH[CHU_KY_SEED[k]];
}

/* Số mmol Cu²⁺ trong ống từ nồng độ (M) và thể tích (mL) */
export const luongCu = (nongDoM, theTichMl = V_CU_ML) => r9(theTichMl * nongDoM);

/* Số giọt NH₃ 1 M để kết tủa Cu(OH)₂ đạt cực đại: 2·Cu / 0,05 */
export const giotKetTuaCucDai = (cuMmol) => Math.round((TI_LE_KET_TUA * cuMmol) / NH3_MOI_GIOT);

/* Số giọt NH₃ cần để kết tủa Cu(OH)₂ vừa tan hết: ceil(6·Cu / 0,05) */
export const giotTanHet = (cuMmol) => Math.ceil((TI_LE_KET_TUA + TI_LE_HOA_TAN) * cuMmol / NH3_MOI_GIOT - 1e-9);

/* Chia phần trăm 3 dạng tồn tại của đồng sao cho tổng luôn bằng 100% */
function chiaPhanTram(cuMmol, tuDo, ketTua, phuc) {
  if (cuMmol <= 0) return { pctTuDo: 0, pctKetTua: 0, pctPhuc: 0 };
  const pctTuDo = Math.round((tuDo / cuMmol) * 100);
  const pctPhuc = Math.round((phuc / cuMmol) * 100);
  const pctKetTua = ketTua > 0 ? Math.max(0, 100 - pctTuDo - pctPhuc) : 0;
  return { pctTuDo: ketTua === 0 ? 100 - pctPhuc : pctTuDo, pctKetTua, pctPhuc };
}

/* Bước 1 và Sát hạch: nhỏ cộng dồn tongGiot giọt NH₃ 1 M vào ống chứa cuMmol mmol CuSO₄ */
export function nhoNH3(cuMmol, tongGiot) {
  const n = Math.max(0, Math.round(tongGiot));
  const nh3Mmol = r9(n * NH3_MOI_GIOT);
  const theTichMl = r9(V_CU_ML + n * DROP_ML);
  const taoKetTua = Math.min(cuMmol, nh3Mmol / TI_LE_KET_TUA);
  const tuDo = r9(Math.max(0, cuMmol - taoKetTua));
  const nh3Du = Math.max(0, nh3Mmol - TI_LE_KET_TUA * taoKetTua);
  const hoaTan = Math.min(taoKetTua, nh3Du / TI_LE_HOA_TAN);
  const ketTua = r9(Math.max(0, taoKetTua - hoaTan));
  const phuc = r9(hoaTan);
  const gTan = giotTanHet(cuMmol);
  const tanHet = n >= gTan;
  const { pctTuDo, pctKetTua, pctPhuc } = chiaPhanTram(cuMmol, tuDo, ketTua, phuc);

  let giaiDoan = 'ban_dau';
  let hex = MAU.xanhNhat;
  let op = 0.52;
  const pptK = cuMmol > 0 ? r9(0.75 * (ketTua / cuMmol)) : 0;
  if (n > 0) {
    if (ketTua > 0 && phuc === 0) {
      giaiDoan = 'ket_tua';
      hex = phaMau(MAU.xanhNhat, MAU.ketTua, ketTua / cuMmol);
      op = 0.58 + 0.18 * (ketTua / cuMmol);
    } else if (ketTua > 0 && phuc > 0) {
      giaiDoan = 'tan_dan';
      hex = phaMau(MAU.xanhNhat, MAU.phucNh3, 0.35 + 0.65 * (phuc / cuMmol));
      op = 0.68 + 0.16 * (phuc / cuMmol);
    } else {
      giaiDoan = 'phuc_nh3';
      hex = MAU.phucNh3;
      op = 0.86;
    }
  }

  return {
    cuMmol,
    tongGiot: n,
    nh3Mmol,
    theTichMl,
    tuDo,
    ketTua,
    phuc,
    pctTuDo,
    pctKetTua,
    pctPhuc,
    giotTanHet: gTan,
    tanHet,
    giaiDoan,
    hex,
    op,
    pptK,
    pptHex: MAU.ketTua,
  };
}

/* Bước 2: nhỏ cộng dồn tongGiotHcl giọt HCl đặc 12 M vào dung dịch phức từ B1 */
export function nhoHCl(trangThai, tongGiotHcl) {
  const n = Math.max(0, Math.round(tongGiotHcl));
  const cuMmol = trangThai.cuMmol;
  if (n === 0) {
    return {
      ...trangThai,
      tongGiotHcl: 0,
      hclMmol: 0,
      clM: 0,
      mau: 'phuc_nh3',
      tenMau: 'xanh lam đậm',
    };
  }
  const hclMmol = r9(n * HCL_MOI_GIOT);
  const theTichMl = r9(trangThai.theTichMl + n * DROP_ML);
  const bazoNgoai = Math.max(0, trangThai.nh3Mmol - TI_LE_HOA_TAN * trangThai.phuc - TI_LE_KET_TUA * trangThai.ketTua);
  const hCon = Math.max(0, hclMmol - bazoNgoai);
  const phucBiPha = Math.min(trangThai.phuc, hCon / TI_LE_HOA_TAN);
  const phuc = r9(Math.max(0, trangThai.phuc - phucBiPha));
  const hCon2 = Math.max(0, hCon - TI_LE_HOA_TAN * phucBiPha);
  const ktTan = Math.min(trangThai.ketTua, hCon2 / TI_LE_KET_TUA);
  const ketTua = r9(Math.max(0, trangThai.ketTua - ktTan));
  const tuDo = r9(Math.max(0, cuMmol - phuc - ketTua));
  const { pctTuDo, pctKetTua, pctPhuc } = chiaPhanTram(cuMmol, tuDo, ketTua, phuc);

  const clM = r9(hclMmol / theTichMl); /* [Cl⁻] = toàn bộ Cl⁻ đã nhỏ / thể tích ống: Cl⁻ không mất khi H⁺ trung hoà NH₃ (Lead sửa 04/12, đề cũ ghi "phần dư") */

  let mau = 'xanh_nhat';
  let tenMau = 'xanh nhạt';
  let hex = MAU.xanhNhat;
  let op = 0.54;
  if (phuc > 0) {
    mau = 'xanh_dam_nhat';
    tenMau = 'xanh đậm nhạt dần';
    hex = phaMau(MAU.xanhNhat, MAU.phucNh3, cuMmol > 0 ? phuc / cuMmol : 0);
    op = 0.56 + 0.28 * (cuMmol > 0 ? phuc / cuMmol : 0);
  } else if (clM > NGUONG_CL.vangLuc) {
    mau = 'vang_luc';
    tenMau = 'vàng lục';
    hex = MAU.vangLuc;
    op = 0.78;
  } else if (clM >= NGUONG_CL.xanhLuc) {
    mau = 'xanh_luc';
    tenMau = 'xanh lục';
    hex = phaMau(MAU.xanhNhat, MAU.vangLuc, 0.5);
    op = 0.68;
  }

  return {
    cuMmol,
    tongGiot: trangThai.tongGiot,
    nh3Mmol: trangThai.nh3Mmol,
    tongGiotHcl: n,
    hclMmol,
    theTichMl,
    tuDo,
    ketTua,
    phuc,
    pctTuDo,
    pctKetTua,
    pctPhuc,
    clM,
    mau,
    tenMau,
    hex,
    op,
    pptK: cuMmol > 0 ? r9(0.75 * (ketTua / cuMmol)) : 0,
    pptHex: MAU.ketTua,
  };
}

/* Chấm bước Sát hạch: dự đoán đúng số giọt cần thiết và dừng nhỏ đúng lúc kết tủa vừa tan hết */
export function chamSatHach(duDoan, cuMmol, tongGiot) {
  const can = giotTanHet(cuMmol);
  return {
    can,
    dungDuDoan: duDoan === can,
    vuaTanHet: tongGiot === can,
    duNh3: tongGiot > can,
    dat: duDoan === can && tongGiot === can,
  };
}
