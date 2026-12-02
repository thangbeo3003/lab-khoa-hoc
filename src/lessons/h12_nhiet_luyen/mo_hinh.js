// MÔ HÌNH của bài Nhiệt luyện (CHEM12-38): kết quả định tính của một lượt chạy lò cao với một oxide và một chất khử (chủ 30/11: thí nghiệm làm ngay trên sa bàn lò cao). Chỉ tính, không đụng trang: chạy được bằng Node.
// Nguồn từng dòng: facts.md. Không có con số đo; màu là màu thật của chất (đỏ nâu, đen, trắng, xám đen, đỏ đồng).
export const OXIT = {
  Fe2O3: { ten: 'Fe₂O₃', mau: '#8b3a22', sp: 'Fe', tenSp: 'Fe (bột sắt)', mauSp: '#3b3c3f', km: 'Fe', tenKL: 'gang lỏng (Fe)', mauKL: '#ff9a3c' },
  CuO: { ten: 'CuO', mau: '#1f1d1c', sp: 'Cu', tenSp: 'Cu (đỏ đồng)', mauSp: '#b3562b', km: 'Cu', tenKL: 'đồng lỏng (Cu)', mauKL: '#ff6a4a' },
  CaO: { ten: 'CaO', mau: '#f1eee6', sp: null, tenSp: 'CaO (không đổi)', mauSp: '#f1eee6', km: 'Ca', tenKL: null, mauKL: null },
};
// Chất khử đưa vào lò: CO sinh ra từ than cốc nạp cùng liệu; H₂ thổi vào qua mắt gió (cách luyện sắt bằng hydrogen, khác lò cao truyền thống: facts.md); none = chỉ thổi gió nóng (lượt đối chứng).
export const KHU = {
  CO: { ten: 'CO', nguon: 'than cốc (tạo CO)', khiRa: 'CO₂', voi: true },
  H2: { ten: 'H₂', nguon: 'khí H₂ thổi vào', khiRa: 'H₂O', voi: false },
  none: { ten: 'không có chất khử', nguon: 'chỉ gió nóng', khiRa: null, voi: false },
};
// Kim loại hoạt động mạnh (Ca) giữ oxygen chặt: CO, H₂ không khử được oxide của nó.
const KHU_DUOC = { Fe2O3: ['CO', 'H2'], CuO: ['CO', 'H2'], CaO: [] };
export const PT = {
  'Fe2O3|CO': 'Fe₂O₃ + 3CO → 2Fe + 3CO₂', 'Fe2O3|H2': 'Fe₂O₃ + 3H₂ → 2Fe + 3H₂O',
  'CuO|CO': 'CuO + CO → Cu + CO₂', 'CuO|H2': 'CuO + H₂ → Cu + H₂O',
};
// Một lượt: c = { oxit, khu }. Trả: có phản ứng không, đáy lò có gì (day, màu kim loại), có xỉ không, khí ra ở đỉnh lò, phương trình. sp/voi giữ cho hồ sơ cũ.
export function nung({ oxit, khu }) {
  const O = OXIT[oxit], K = KHU[khu], ran = KHU_DUOC[oxit].includes(khu);
  return {
    ran, sp: ran ? O.tenSp : `${O.ten} (không đổi)`, mauSau: ran ? O.mauSp : O.mau,
    khi: ran ? K.khiRa : khu === 'none' ? 'không có khí' : `${K.ten} (đi qua, không đổi)`,
    voi: ran && K.voi ? 'vẩn đục' : 'vẫn trong', nuoc: ran && khu === 'H2',
    pt: ran ? PT[`${oxit}|${khu}`] : null,
    day: ran ? (oxit === 'Fe2O3' && khu === 'H2' ? 'sắt (Fe)' : O.tenKL) : oxit === 'CaO' ? 'không có kim loại · CaO vào xỉ' : `không có kim loại · ${O.ten} còn nguyên`,
    mauKL: ran ? (khu === 'H2' ? O.mauSp : O.mauKL) : null, xi: oxit === 'CaO' || (ran && khu === 'CO'),
    khiDinh: ran ? K.khiRa : khu === 'none' ? 'không khí nóng' : `${K.ten} (đi qua, không đổi)`,
  };
}
export const MAU_KHI = { CO: '#8a6fd6', CO2: '#c9d1d8', H2: '#f4f6f9', H2O: '#7fc4ef', gio: '#f0a050' }; /* màu chấm khí của bài: CO tím, CO₂ xám nhạt, H₂ trắng, hơi nước xanh nhạt, gió nóng cam */
export const NHAN_KHI = [['CO', MAU_KHI.CO], ['CO₂', MAU_KHI.CO2], ['H₂', MAU_KHI.H2], ['H₂O', MAU_KHI.H2O]];
export const NHAN_LO_CAO = [['gió nóng', MAU_KHI.gio], ['CO', MAU_KHI.CO], ['CO₂', MAU_KHI.CO2]];

// Các nhịp minh hoạ của cùng một lượt, dùng cho cả sa bàn và ô vi mô.
export const TIEP_XUC = .28;
export const TACH_SAN_PHAM = .64;
export const ROT_GANG = .77;
export const mocLo = (p) => p < TIEP_XUC ? 0 : p < TACH_SAN_PHAM ? 1 : 2;
export const coGangLong = (cfg, kq) => !!kq?.ran && cfg.oxit === 'Fe2O3' && cfg.khu === 'CO';

export function chuTrinhOxygen(cfg, kq = nung(cfg)) {
  const { oxit, khu } = cfg;
  const oxide = OXIT[oxit], gas = KHU[khu];
  const first = khu === 'none' ? `Gió nóng đi lên, ${oxide.ten} đi xuống.` : `${gas.ten} đi lên và gặp ${oxide.ten} đi xuống.`;
  const transfer = kq.ran ? `${gas.ten} nhận oxygen từ ${oxide.ten}, tạo ${gas.khiRa}.`
    : khu === 'none' ? `Gió nóng cung cấp nhiệt. Oxygen vẫn ở trong ${oxide.ten}.`
      : `${gas.ten} đi qua nhưng không lấy được oxygen của ${oxide.ten}.`;
  return { first, transfer, final: `Đáy lò: ${kq.day}. Khí ra: ${kq.khiDinh}.` };
}
