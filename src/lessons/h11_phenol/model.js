// Mô hình số của bài CHEM11-42 · Phenol: phản ứng thế ở vòng benzene.
// Hàm thuần, không phụ thuộc giao diện 2D hay 3D. Mọi con số lấy từ bảng thiết kế CHEM11-42.md mục 7.

export const V_MAU_ML = 1;                  // mL dung dịch ban đầu mỗi ống ở bước 2 (bai_tu_dat)
export const V_SAT_HACH_ML = [0.5, 1.5];    // mL dung dịch C₆H₅OH trong ống Sát hạch ở bước 4 (bai_tu_dat)
export const C_PHENOL = 0.01;               // M nồng độ phenol (bai_tu_dat)
export const C_BR2 = 0.05;                  // M nồng độ nước Br₂ (bai_tu_dat, khớp kho chung)
export const DROP_ML = 0.05;                // mL thể tích một giọt (bai_tu_dat, bằng DROP_ML)
export const TI_LE_BR2 = 3;                 // 1 phân tử phenol thế ở vị trí 2, 4, 6 với 3 phân tử Br₂ (khoa_hoc)
export const M_KET_TUA = 330.80;            // g/mol của 2,4,6-tribromophenol C₆H₂Br₃OH (khoa_hoc)

export const N_PHENOL = +(V_MAU_ML * C_PHENOL).toFixed(8);            // 0,01 mmol phenol ứng với 1 mL
export const N_BR2_GIOT = +(DROP_ML * C_BR2).toFixed(8);              // 0,0025 mmol Br₂ mỗi giọt
export const N_BR2_TOI_DA = +(TI_LE_BR2 * N_PHENOL).toFixed(8);       // 0,03 mmol Br₂ vừa đủ cho 1 mL
export const GIOT_VUA_DU = Math.round(N_BR2_TOI_DA / N_BR2_GIOT);     // 12 giọt cho mỗi 1 mL C₆H₅OH 0,01 M

export const MAU_BR2 = '#ec8a2b';           // màu cam của nước Br₂ (bai_tu_dat)
export const MAU_KET_TUA = '#f1f1ee';       // màu trắng kết tủa C₆H₂Br₃OH (bai_tu_dat)
export const MAU_NITRO = '#f2d43a';         // màu vàng minh hoạ sản phẩm nitro hoá (bai_tu_dat)
export const DO_DUC_NITRO = 0.78;           // độ đậm dung dịch màu vàng minh hoạ trên ống (bai_tu_dat)
export const DO_NHAM_KET_TUA = 0.45;        // độ nhám bề mặt khi ống đục kết tủa trắng (bai_tu_dat)
export const DO_NHAM_TRONG = 0.08;          // độ nhám bề mặt dung dịch trong hoặc màu cam (bai_tu_dat)

export const GIOT_BUOC_2 = [4, 8, 12];
export const GIOT_BUOC_4 = [1, 2, 4];
export const WASTE_ML = 250;                // mL sức chứa cốc thải trên bàn (bai_tu_dat)
export const THOI_GIAN_CHAY = 1.2;          // giây hoạt cảnh lắng kết tủa ngắn sau mỗi đợt nhỏ (bai_tu_dat)
export const MOC_XONG = 1.0;                // giây bật tín hiệu xong của đợt nhỏ trên bàn Br₂ (bai_tu_dat)
export const THOI_GIAN_XEM = 0.25;          // giây chốt bước so màu ở bàn nitro hoá (bai_tu_dat)
export const MOC_XEM = 0.1;                 // giây bật vòng sáng ở bàn nitro hoá (bai_tu_dat)
export const GIU_CAN_CANH = 1.6;            // giây giữ khung cận cảnh sau thao tác (bai_tu_dat)
export const GIOI_HAN_DONG = 18;            // số dòng lịch sử tối đa giữ lại mỗi bước (bai_tu_dat)
export const THOI_GIAN_TOAST = 5.5;         // giây hiển thị lời báo nổi trên sân khấu (bai_tu_dat)
export const CHU_KY_DOC = 0.1;              // giây chu kỳ cập nhật ô đọc số (bai_tu_dat)

const lamTron8 = (x) => Math.round(x * 1e8) / 1e8;
const fmtPhay = (x, d = 1) => Number(x).toFixed(d).replace('.', ',');

// Số mol C₆H₅OH (mmol) ứng với thể tích V (mL) dung dịch C₆H₅OH 0,01 M.
export const molPhenolTuV = (V = V_MAU_ML) => lamTron8(Math.max(0, V) * C_PHENOL);

// Số giọt nước Br₂ 0,05 M vừa đủ cho thể tích V (mL) dung dịch C₆H₅OH 0,01 M: G = 12 × V.
export const giotVuaDu = (V = V_MAU_ML) => Math.round(GIOT_VUA_DU * V);

// Chọn thể tích ống Sát hạch (0,5 mL hoặc 1,5 mL) từ seed phiên / lượt Làm lại (không xen kẽ đều).
export function xao(seed = 1) {
  let h = Math.imul(Number(seed) || 1, 0x6d2b79f5) >>> 0;
  h = Math.imul(h ^ (h >>> 15), h | 1) >>> 0;
  h ^= (h + Math.imul(h ^ (h >>> 7), h | 61)) >>> 0;
  return V_SAT_HACH_ML[((h ^ (h >>> 14)) >>> 31) & 1];
}

// Tính trạng thái ống sau khi nhỏ tổng cộng tongGiot giọt nước Br₂.
// Ống phenol dùng molPhenol = V × 0,01 (mmol); ống nước cất đối chứng chạy cùng hàm này với molPhenol = 0.
export function nho(tongGiot, molPhenol = N_PHENOL) {
  const g = Math.max(0, Math.round(tongGiot));
  const nPhenol = Math.max(0, molPhenol);
  const tongBr2 = lamTron8(g * N_BR2_GIOT);
  const canBr2 = lamTron8(TI_LE_BR2 * nPhenol);
  const phanUng = lamTron8(Math.min(tongBr2, canBr2));
  const conBr2 = lamTron8(tongBr2 - phanUng);
  const ketTua = lamTron8(phanUng / TI_LE_BR2);
  const mKetTuaMg = lamTron8(ketTua * M_KET_TUA);
  const vDau = C_PHENOL > 0 && nPhenol > 0 ? nPhenol / C_PHENOL : V_MAU_ML;
  const theTichMl = lamTron8(vDau + g * DROP_ML);
  const het = nPhenol > 0 ? phanUng >= canBr2 - 1e-12 : false;
  return { tongGiot: g, tongBr2, phanUng, conBr2, ketTua, mKetTuaMg, theTichMl, het };
}

// Đích bước 4 (Sát hạch): tổng số giọt nằm trong đoạn G .. G + 1 với G = 12 × V.
export function datDich(tongGiot, V = V_MAU_ML) {
  const G = giotVuaDu(V);
  return tongGiot >= G && tongGiot <= G + 1;
}

// Đã vượt ngưỡng vừa đủ (từ G + 2 giọt trở lên): báo dư Br₂ và nhắc Làm lại.
export function duBr2(tongGiot, V = V_MAU_ML) {
  return tongGiot >= giotVuaDu(V) + 2;
}

// Sắc độ dung dịch và lượng kết tủa hiển thị trên ống (dùng chung cho ống phenol và ống nước cất, cả lúc đang nhỏ với số giọt thực).
export function sacDoOng(soGiotThuc, molPhenol = N_PHENOL) {
  const g = Math.max(0, soGiotThuc);
  const nPhenol = Math.max(0, molPhenol);
  const tongBr2 = g * N_BR2_GIOT;
  const canBr2 = TI_LE_BR2 * nPhenol;
  const phanUng = Math.min(tongBr2, canBr2);
  const conBr2 = Math.max(0, tongBr2 - phanUng);
  const ketTua = phanUng / TI_LE_BR2;
  const kKetTua = nPhenol > 0 && ketTua > 0 ? Math.min(0.82, 0.2 + 0.62 * (ketTua / nPhenol)) : 0;
  if (conBr2 > 1e-9) {
    const mucBr2 = canBr2 > 0 ? canBr2 : N_BR2_TOI_DA;
    const kMau = Math.min(1, 0.32 + 0.68 * (conBr2 / mucBr2));
    return { mau: MAU_BR2, kMau, doDuc: 0.48 + 0.34 * kMau, kKetTua };
  }
  if (ketTua > 1e-9) {
    return { mau: MAU_KET_TUA, kMau: 0.26, doDuc: 0.56, kKetTua };
  }
  return { mau: '#ffffff', kMau: 0, doDuc: 0.5, kKetTua: 0 };
}

// Mô tả ngắn hiện tượng của ống (trùng nhau giữa chip trên bàn và dòng trong bảng số liệu).
export function hienTuongOng(tongGiot, molPhenol = N_PHENOL) {
  const g = Math.max(0, Math.round(tongGiot));
  if (g <= 0) return 'không màu';
  const kq = nho(g, molPhenol);
  if (molPhenol <= 0) return 'màu cam';
  if (kq.conBr2 > 0) return 'giữ màu vàng cam, kết tủa trắng';
  return 'mất màu, kết tủa trắng';
}

// Nội dung chip của ống trên bàn nước Br₂ (bước 4 truyền vSatHachMl để hiện nồng độ và thể tích mẫu Sát hạch).
export function chipOngBr(tongGiot, laPhenol, vSatHachMl = null) {
  const g = Math.max(0, Math.round(tongGiot));
  if (laPhenol && vSatHachMl != null) {
    const dau = `C₆H₅OH ${fmtPhay(C_PHENOL, 2)} M · ${fmtPhay(vSatHachMl, 1)} mL`;
    if (g <= 0) return dau;
    return `${dau} · ${g} giọt · ${hienTuongOng(g, molPhenolTuV(vSatHachMl))}`;
  }
  if (g <= 0) return laPhenol ? `C₆H₅OH · ${V_MAU_ML} mL` : `Nước cất · ${V_MAU_ML} mL (so màu)`;
  const ten = laPhenol ? 'C₆H₅OH' : 'Nước cất';
  return `${ten} · ${g} giọt · ${hienTuongOng(g, laPhenol ? N_PHENOL : 0)}`;
}
