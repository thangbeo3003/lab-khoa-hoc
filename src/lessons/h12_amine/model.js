// Mô hình hoá học thuần cho bài CHEM12-21: Aniline gặp nước Br₂ (so với benzene và phenol).
// Mọi con số lấy từ bảng thiết kế CHEM12-21.md và facts.md cùng thư mục; không chạm DOM hay đối tượng 2D/3D.

export const V_ONG = 1; // mL dung dịch ban đầu trong mỗi ống (bai_tu_dat)
export const SUC_CHUA_ONG = 12; // mL sức chứa mặc định của ống nghiệm theo free/tubechem.js MAX_ML (bai_tu_dat)
export const C_CHAT = 0.01; // M nồng độ C₆H₅NH₂, C₆H₅OH, C₆H₆ (bai_tu_dat)
export const C_BR2 = 0.05; // M nồng độ nước Br₂, khớp chem/data.js (bai_tu_dat)
export const DROP_ML = 0.05; // mL mỗi giọt nhỏ từ ống hút, khớp free/tubechem.js (bai_tu_dat)
export const TI_LE = 3; // tỉ lệ mol Br₂ : C₆H₅NH₂ (stemlabs)

const r9 = (x) => Math.round(x * 1e9) / 1e9;
const k01 = (x) => Math.min(1, Math.max(0, x));

export const fmtSo = (x, d = 2) => Number(x).toFixed(d).replace('.', ',');
export const fmtMmol = (x) => {
  const n = Number(x) || 0;
  return Math.abs(n * 100 - Math.round(n * 100)) < 1e-6 ? fmtSo(n, 2) : fmtSo(n, 4);
};

export const MOL_CHAT = r9(V_ONG * C_CHAT); // 0,01 mmol chất trong mỗi ống
export const MOL_BR2_GIOT = r9(DROP_ML * C_BR2); // 0,0025 mmol Br₂ mỗi giọt
export const MOL_BR2_TOI_DA = r9(TI_LE * MOL_CHAT); // 0,03 mmol Br₂ phản ứng tối đa
export const GIOT_VUA_DU = Math.round(MOL_BR2_TOI_DA / MOL_BR2_GIOT); // 12 giọt vừa hết chất

export const GIOT_CHON = [4, 8, 12, 16]; // số giọt mỗi lần nhỏ cộng dồn (bai_tu_dat)
export const GIOT_MAC_DINH = 8; // mức mặc định ban đầu của bàn (bai_tu_dat)
export const GIOT_MAU_MAX = 16; // mốc chuẩn độ đậm màu cam trên hình (bai_tu_dat)
export const GIOT_TOI_DA = 48; // trần giọt cộng dồn một lượt: 1 + 48*0,05 = 3,4 mL <= 12 mL ống kho (bai_tu_dat)
export const WASTE_ML = 60; // mL quy ước cốc thải ở quy trình Làm lại (bai_tu_dat)
export const CLOSEUP_HOLD = 1.8; // s giữ khung cận cảnh sau khi nhỏ (bai_tu_dat)
export const THOI_GIAN_CHAY = 1.0; // s chốt đợt nhỏ trong chem.frame (bai_tu_dat)
export const MARK_DAU = 0.65; // s mốc hiện mark đầu tiên sau khi nhỏ (bai_tu_dat)
export const MARK_BUOC = 0.1; // s độ trễ giữa các mark ống trong cùng đợt nhỏ (bai_tu_dat)
export const SO_DONG_BANG = 12; // số dòng tối đa giữ trong bảng kết quả mỗi bước (bai_tu_dat)

export const MAU_NEN = '#dcecf5'; // dung dịch trong suốt ban đầu, khớp CLEAR free/tubechem.js (bai_tu_dat)
export const MAU_BR2 = '#ec8a2b'; // màu cam của nước Br₂, khớp chem/data.js (bai_tu_dat)
export const MAU_DU_NEN = '#f5e6c8'; // nền vàng nhạt khi Br₂ bắt đầu dư trên kết tủa trắng (bai_tu_dat)
export const MAU_KET_TUA = '#f1f1ee'; // kết tủa trắng 2,4,6-tribromo (bai_tu_dat)

export const DO_DUC_NEN = 0.45; // độ đục dung dịch trong suốt ban đầu (bai_tu_dat)
export const K_CAM_DAU = 0.34; // hệ số pha màu cam khởi đầu ở ống không phản ứng (bai_tu_dat)
export const K_CAM_BIEN = 0.66; // hệ số tăng độ đậm màu cam ở ống không phản ứng (bai_tu_dat)
export const DO_DUC_CAM_DAU = 0.5; // độ đục nền của dung dịch màu cam ở ống không phản ứng (bai_tu_dat)
export const DO_DUC_CAM_BIEN = 0.34; // hệ số tăng độ đục theo màu cam ở ống không phản ứng (bai_tu_dat)
export const K_DU_DAU = 0.45; // hệ số pha màu cam khởi đầu khi Br₂ dư trên kết tủa trắng (bai_tu_dat)
export const K_DU_BIEN = 0.55; // hệ số tăng độ đậm màu cam theo Br₂ dư trên kết tủa trắng (bai_tu_dat)
export const DO_DUC_DU = 0.72; // độ đục dung dịch khi Br₂ dư trên kết tủa trắng (bai_tu_dat)
export const K_TRANG_BIEN = 0.45; // hệ số pha màu trắng kết tủa khi chưa dư Br₂ (bai_tu_dat)
export const DO_DUC_TUA_DAU = 0.52; // độ đục nền khi có kết tủa trắng chưa dư Br₂ (bai_tu_dat)
export const DO_DUC_TUA_BIEN = 0.28; // hệ số tăng độ đục theo mức kết tủa trắng (bai_tu_dat)
export const PPT_CAO_DAU = 0.28; // tỉ lệ chiều cao lớp kết tủa tối thiểu khi có kết tủa (bai_tu_dat)
export const PPT_CAO_BIEN = 0.72; // hệ số tăng chiều cao lớp kết tủa theo mức kết tủa (bai_tu_dat)

export const M_KET_TUA = {
  aniline: 329.82, // g/mol C₆H₂Br₃NH₂ (stemlabs)
  phenol: 330.80, // g/mol C₆H₂Br₃OH (stemlabs)
  benzene: 0, // không tạo kết tủa (stemlabs)
};

export const CAC_MAU_X = ['aniline', 'phenol', 'benzene'];

// Chuỗi 12 vị trí cân bằng (mỗi chất 4 lần), không có hai lượt liên tiếp trùng chất, không lặp đều 0-1-2,
// và mọi 4 lượt liên tiếp đều gặp đủ cả ba chất C₆H₅NH₂, C₆H₅OH, C₆H₆.
const CHUOI_XAO = [0, 1, 2, 0, 2, 1, 2, 0, 1, 0, 2, 1];
export const SO_LUOT_XAO = CHUOI_XAO.length; // 12 lượt xáo cân bằng 3 chất (bai_tu_dat)

export function xao(seed = 0) {
  const n = Math.abs(Math.trunc(Number(seed) || 0));
  return CAC_MAU_X[CHUOI_XAO[n % CHUOI_XAO.length]];
}

export const CHAT_TRONG_ONG = {
  tA: 'aniline',
  tBz: 'benzene',
  tPh: 'phenol',
};

export const TEN_ONG = {
  tA: 'C₆H₅NH₂',
  tBz: 'C₆H₆',
  tPh: 'C₆H₅OH',
  tX: 'Mẫu X',
};

export const ONG_THEO_BUOC = {
  1: ['tA', 'tBz'], // bước 2 (chỉ số 1): C₆H₅NH₂ và C₆H₆
  2: ['tA', 'tPh'], // bước 3 (chỉ số 2): C₆H₅NH₂ và C₆H₅OH
  3: ['tX'], // bước 4 (chỉ số 3): mẫu nước X
};

export const KET_LUAN = [
  { v: 'co_aniline', label: 'Có C₆H₅NH₂' },
  { v: 'ca_hai', label: 'Có C₆H₅NH₂ hoặc C₆H₅OH, chưa đủ để biết chất nào' },
  { v: 'khong_co', label: 'Không có C₆H₅NH₂, C₆H₅OH' },
];

// Pha hai mã màu hex theo tỉ lệ k (0..1)
export function phaMau(hexA, hexB, k) {
  const t = k01(k);
  const doc = (h, i) => parseInt(h.slice(1 + 2 * i, 3 + 2 * i), 16);
  return '#' + [0, 1, 2].map((i) => Math.round(doc(hexA, i) + (doc(hexB, i) - doc(hexA, i)) * t).toString(16).padStart(2, '0')).join('');
}

export function chatCuaOng(chat, mauX = 'aniline') {
  if (chat === 'tX') return CHAT_TRONG_ONG[mauX] || mauX;
  return CHAT_TRONG_ONG[chat] || chat;
}

// Tính trạng thái ống nghiệm khi đã nhỏ tổng cộng tongGiot giọt nước Br₂ 0,05 M vào 1 mL dung dịch 0,01 M.
// Dùng chung một hàm cho mọi ống đối chứng, thí nghiệm và mẫu X (mauX chỉ dùng khi chat === 'tX').
export function nho(chat, tongGiot, mauX = 'aniline') {
  const loai = chatCuaOng(chat, mauX);
  const g = Math.max(0, Math.round(tongGiot || 0));
  const coThe = loai === 'aniline' || loai === 'phenol';
  const tongBr2 = r9(g * MOL_BR2_GIOT);
  const phanUng = coThe ? r9(Math.min(tongBr2, MOL_BR2_TOI_DA)) : 0;
  const conBr2 = r9(Math.max(0, tongBr2 - phanUng));
  const ketTua = coThe ? r9(phanUng / TI_LE) : 0;
  const het = coThe && g > 0 && phanUng >= MOL_BR2_TOI_DA;
  const mucKetTua = coThe ? k01(ketTua / MOL_CHAT) : 0;
  const caoKetTua = mucKetTua > 0 ? r9(PPT_CAO_DAU + PPT_CAO_BIEN * mucKetTua) : 0;

  let mau = MAU_NEN;
  let doDuc = DO_DUC_NEN;
  if (g > 0) {
    if (!coThe) {
      const kCam = k01(K_CAM_DAU + K_CAM_BIEN * (conBr2 / (GIOT_MAU_MAX * MOL_BR2_GIOT)));
      mau = phaMau(MAU_NEN, MAU_BR2, kCam);
      doDuc = DO_DUC_CAM_DAU + DO_DUC_CAM_BIEN * kCam;
    } else if (conBr2 > 0) {
      const kDu = k01(K_DU_DAU + K_DU_BIEN * (conBr2 / (GIOT_MAU_MAX * MOL_BR2_GIOT)));
      mau = phaMau(MAU_DU_NEN, MAU_BR2, kDu);
      doDuc = DO_DUC_DU;
    } else {
      mau = phaMau(MAU_NEN, MAU_KET_TUA, K_TRANG_BIEN * mucKetTua);
      doDuc = DO_DUC_TUA_DAU + DO_DUC_TUA_BIEN * mucKetTua;
    }
  }

  const hienTuong = g === 0 ? `dung dịch ${V_ONG} mL`
    : !coThe ? 'giữ màu cam'
    : conBr2 > 0 ? 'kết tủa trắng, vàng cam'
    : 'mất màu, kết tủa trắng';

  const tiLe = het ? TI_LE : null;
  const tiLeChu = g === 0 ? '–' : !coThe ? '0' : het ? `${TI_LE} : 1` : 'chưa hết';

  return {
    loai,
    tongGiot: g,
    theTich: r9(V_ONG + g * DROP_ML),
    molChat: MOL_CHAT,
    tongBr2,
    phanUng,
    conBr2,
    ketTua,
    mucKetTua,
    caoKetTua,
    mau,
    doDuc,
    het,
    tiLe,
    tiLeChu,
    hienTuong,
  };
}

// Khối lượng kết tủa tính bằng mg (mmol × g/mol)
export function khoiLuongKetTua(chat, tongGiot, mauX = 'aniline') {
  const loai = chatCuaOng(chat, mauX);
  const kq = nho(loai, tongGiot, mauX);
  return r9(kq.ketTua * (M_KET_TUA[loai] || 0));
}

// Chữ trên chip của ống nghiệm (khớp mục 4, mục 5 và mục 6 của bảng thiết kế)
export function chipOng(id, tongGiot, mauX = 'aniline') {
  const ten = TEN_ONG[id] || id;
  const g = Math.max(0, Math.round(tongGiot || 0));
  if (g === 0) return `${ten} · ${V_ONG} mL`;
  return `${ten} · ${g} giọt · ${nho(id, g, mauX).hienTuong}`;
}

// Đáp án đúng của bước 4 theo chất thật trong mẫu X
export function dapAnMauX(mauX = 'aniline') {
  const loai = chatCuaOng(mauX, mauX);
  return loai === 'benzene' ? 'khong_co' : 'ca_hai';
}

// Kiểm tra lựa chọn kết luận ở bước 4 (Sát hạch): lựa chọn 'co_aniline' không bao giờ đúng
export function chamKetLuan(chon, mauX = 'aniline') {
  if (!chon || chon === 'co_aniline') return false;
  return chon === dapAnMauX(mauX);
}

// Tính câu Kết luận [main, points, without] của từng bước (chỉ số 0..3) theo tổng số giọt và mẫu X thật trên bàn
export function ketLuanBuoc(buoc, tongGiot = 0, mauX = 'aniline') {
  const g = Math.max(0, Math.round(tongGiot || 0));
  if (buoc === 0) {
    return [
      `Trên bàn có giá ống nghiệm chứa sẵn ${V_ONG} mL các hợp chất thơm ${fmtSo(C_CHAT)} M và lọ nước Br₂ ${fmtSo(C_BR2)} M có ống hút để nhỏ cộng dồn.`,
      [
        'Mỗi màn giữ nguyên thể tích, nồng độ và số giọt nước Br₂ ở hai ống, chỉ đổi chất trong ống.',
        'Cốc thải, vòi nước và bình tia nước cất dùng để đổ dung dịch đã thử và rửa dụng cụ khi làm lại.',
      ],
      'chưa nắm được bộ dụng cụ và điều kiện đối chứng trên bàn.',
    ];
  }
  if (buoc === 1) {
    const kqA = nho('aniline', g);
    const kqBz = nho('benzene', g);
    const duGiot = Math.max(0, g - GIOT_VUA_DU);
    const main = g === 0
      ? `Với cùng ${V_ONG} mL dung dịch ${fmtSo(C_CHAT)} M, C₆H₅NH₂ làm mất màu nước Br₂ ngay và tạo kết tủa trắng C₆H₂Br₃NH₂ (vừa hết chất ở ${GIOT_VUA_DU} giọt; quá ${GIOT_VUA_DU} giọt thì Br₂ dư giữ màu vàng cam), còn C₆H₆ không phản ứng nên giữ màu cam ngay từ những giọt đầu.`
      : g < GIOT_VUA_DU
      ? `Ở ${g} giọt nước Br₂ (chưa tới mốc vừa đủ ${GIOT_VUA_DU} giọt), ống C₆H₅NH₂ mất màu Br₂ ngay và tạo kết tủa trắng (${fmtMmol(kqA.phanUng)} mmol Br₂ phản ứng), còn ống C₆H₆ giữ màu cam (${fmtMmol(kqBz.phanUng)} mmol phản ứng). Nhỏ vượt ${GIOT_VUA_DU} giọt thì C₆H₅NH₂ hết và ống này mới giữ màu vàng cam của Br₂ dư.`
      : g === GIOT_VUA_DU
      ? `Ở đúng ${GIOT_VUA_DU} giọt nước Br₂ (${fmtMmol(kqA.phanUng)} mmol), toàn bộ ${fmtMmol(MOL_CHAT)} mmol C₆H₅NH₂ vừa phản ứng hết tạo kết tủa trắng và làm mất màu Br₂, còn ống C₆H₆ không phản ứng nên giữ màu cam. Từ giọt thứ ${GIOT_VUA_DU + 1} trở đi, ống C₆H₅NH₂ mới giữ màu vàng cam do Br₂ dư.`
      : `Sau ${g} giọt nước Br₂, ống C₆H₅NH₂ đã làm mất màu ${GIOT_VUA_DU} giọt đầu để tạo tối đa kết tủa trắng (${fmtMmol(kqA.phanUng)} mmol Br₂ phản ứng) rồi giữ màu vàng cam do ${duGiot} giọt Br₂ dư (${fmtMmol(kqA.conBr2)} mmol); còn ống C₆H₆ không phản ứng nên giữ màu cam ngay từ đầu và không có kết tủa.`;
    return [
      main,
      [
        `Nhóm –NH₂ hoạt hoá vòng benzene, giúp C₆H₅NH₂ thế với nước Br₂ ngay ở điều kiện thường (tối đa ${TI_LE} phân tử Br₂ cho 1 phân tử C₆H₅NH₂).`,
        'C₆H₆ không có nhóm hoạt hoá nên không làm mất màu nước Br₂ ở điều kiện này.',
      ],
      'không thấy vai trò hoạt hoá vòng benzene của nhóm –NH₂.',
    ];
  }
  if (buoc === 2) {
    const kq = nho('aniline', g);
    const duGiot = Math.max(0, g - GIOT_VUA_DU);
    const main = g === 0
      ? `Với cùng ${V_ONG} mL dung dịch ${fmtSo(C_CHAT)} M (${fmtMmol(MOL_CHAT)} mmol), cả C₆H₅NH₂ và C₆H₅OH đều làm mất màu nước Br₂ ngay, tạo kết tủa trắng và phản ứng vừa đủ ở ${GIOT_VUA_DU} giọt (${fmtMmol(MOL_BR2_TOI_DA)} mmol Br₂) theo cùng tỉ lệ Br₂ : chất = ${TI_LE} : 1.`
      : g < GIOT_VUA_DU
      ? `Ở ${g} giọt nước Br₂ (dưới mức vừa đủ ${GIOT_VUA_DU} giọt), cả ống C₆H₅NH₂ và ống C₆H₅OH đều mất màu Br₂ ngay và tạo kết tủa trắng (${fmtMmol(kq.phanUng)} mmol Br₂ đã phản ứng), nhưng chất trong hai ống chưa hết; cần đủ ${GIOT_VUA_DU} giọt (${fmtMmol(MOL_BR2_TOI_DA)} mmol Br₂) mỗi ống mới phản ứng hết theo tỉ lệ Br₂ : chất = ${TI_LE} : 1.`
      : g === GIOT_VUA_DU
      ? `Ở đúng ${GIOT_VUA_DU} giọt nước Br₂ (điểm vừa đủ), cả ống C₆H₅NH₂ và ống C₆H₅OH đều mất màu hết ${fmtMmol(kq.phanUng)} mmol Br₂, tạo tối đa ${fmtMmol(kq.ketTua)} mmol kết tủa trắng và cùng vừa phản ứng hết theo tỉ lệ Br₂ : chất = ${TI_LE} : 1.`
      : `Ở ${g} giọt nước Br₂ (vượt điểm vừa đủ ${GIOT_VUA_DU} giọt), cả ống C₆H₅NH₂ và ống C₆H₅OH đã phản ứng hết từ mốc ${GIOT_VUA_DU} giọt (${fmtMmol(kq.phanUng)} mmol Br₂ phản ứng cho ${fmtMmol(MOL_CHAT)} mmol chất, tỉ lệ ${TI_LE} : 1, tạo ${fmtMmol(kq.ketTua)} mmol kết tủa trắng); ${duGiot} giọt Br₂ dư (${fmtMmol(kq.conBr2)} mmol) không còn chất để thế nên dung dịch ở cả hai ống giữ màu vàng cam trên nền kết tủa trắng.`;
    return [
      main,
      [
        'C₆H₅OH + 3Br₂ → C₆H₂Br₃OH↓ + 3HBr: nhóm –OH cũng hoạt hoá ba vị trí 2, 4, 6 của vòng benzene giống nhóm –NH₂.',
        'Chỉ dựa vào hiện tượng mất màu nước Br₂ và tạo kết tủa trắng (kể cả tỉ lệ mol 3 : 1) thì chưa phân biệt được C₆H₅NH₂ với C₆H₅OH.',
      ],
      'sẽ vội kết luận mẫu cho kết tủa trắng với nước Br₂ chắc chắn chứa C₆H₅NH₂.',
    ];
  }
  const loaiX = chatCuaOng(mauX, mauX);
  const main4 = loaiX === 'benzene'
    ? `Sau ${g} giọt nước Br₂, ống mẫu X giữ màu cam của Br₂ ngay từ những giọt đầu và không có kết tủa, như ống C₆H₆ ở bước 2. Mẫu X không chứa C₆H₅NH₂ hay C₆H₅OH.`
    : g === 0
    ? 'Mẫu nước X phản ứng với nước Br₂ tạo kết tủa trắng, nhưng cả C₆H₅NH₂ lẫn C₆H₅OH đều cho đúng dấu hiệu này. Kết luận đúng là mẫu X có C₆H₅NH₂ hoặc C₆H₅OH, chưa đủ bằng chứng để khẳng định chất nào.'
    : g <= GIOT_VUA_DU
    ? `Sau ${g} giọt nước Br₂, ống mẫu X làm mất màu Br₂ và tạo kết tủa trắng, nhưng cả C₆H₅NH₂ lẫn C₆H₅OH đều cho đúng hiện tượng này. Kết luận đúng là mẫu X có C₆H₅NH₂ hoặc C₆H₅OH, chưa đủ bằng chứng để khẳng định chất nào.`
    : `Sau ${g} giọt nước Br₂, ống mẫu X tạo kết tủa trắng (và giữ màu vàng cam khi Br₂ đã dư sau mốc ${GIOT_VUA_DU} giọt), nhưng cả C₆H₅NH₂ lẫn C₆H₅OH đều cho đúng hiện tượng này. Kết luận đúng là mẫu X có C₆H₅NH₂ hoặc C₆H₅OH, chưa đủ bằng chứng để khẳng định chất nào.`;
  return [
    main4,
    [
      'Một phép thử cho cùng hiện tượng với nhiều chất chỉ giúp khoanh vùng nhóm chất; muốn phân biệt C₆H₅NH₂ với C₆H₅OH cần thêm phép thử khác.',
    ],
    '',
  ];
}
