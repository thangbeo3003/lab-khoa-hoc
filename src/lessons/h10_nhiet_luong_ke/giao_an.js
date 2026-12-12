// Giáo án bài CHEM10-03: Nhiệt lượng kế — biến thiên enthalpy.
// Khai meta, steps, MIX và 3 bàn thí nghiệm (trung_hoa, thu_nhiet, loai_coc) dùng chung cho 2D và 3D.
// Món chuẩn (KE, SINK, WASH, WASTE, rinse) import từ kit/khuon_ban.js; mọi con số lấy từ model.js.

import { fmt } from '../../shell/shell.js';
import { KE, SINK, WASH, WASTE, rinse } from '../../kit/khuon_ban.js';
import {
  EQ_TRUNG_HOA, EQ_THU_NHIET,
  F_LOSS_FOAM, F_LOSS_GLASS, T0_TH, T0_SH,
  V_NA_B2, V_HCL_B2, C_HCL, C_NA_REF, C_NA_EXP, C_NA_ALL,
  V_H2O_B3, M_SALT_REF, M_SALT_OPTS,
  V_NA_B4, V_HCL_B4, C_NA_B4,
  V_NA_B5, V_HCL_OPTS,
  WINDOW, SPEED, DUR_STIR,
  CAP_CUP, WASTE_ML, BEAKER_H, CYL_H, CYL_R, THERMO_AT,
  GRAPH_CFG, MAU, TINT_DD, HIEN_THI, CH4_LOI,
  trungHoa, hoaTanNH4NO3, nhietDoTai, duongCong,
  mucTieu, seedMoi, seedPhien, datDich,
} from './model.js';

export {
  EQ_TRUNG_HOA, EQ_THU_NHIET,
  F_LOSS_FOAM, F_LOSS_GLASS, T0_TH, T0_SH,
  V_NA_B2, V_HCL_B2, C_HCL, C_NA_REF, C_NA_EXP, C_NA_ALL,
  V_H2O_B3, M_SALT_REF, M_SALT_OPTS,
  V_NA_B4, V_HCL_B4, C_NA_B4,
  V_NA_B5, V_HCL_OPTS,
  WINDOW, GRAPH_CFG, MAU, TINT_DD, HIEN_THI, CH4_LOI,
  trungHoa, hoaTanNH4NO3, nhietDoTai, duongCong,
  mucTieu, seedMoi, seedPhien, datDich,
};

export const fmtDT = (dT) => (dT > 1e-6 ? `+${fmt(dT, 2)}` : dT < -1e-6 ? `−${fmt(Math.abs(dT), 2)}` : '0,00');
export const fmtDH = (dH) => (dH > 1e-6 ? `+${fmt(dH, 1)}` : dH < -1e-6 ? `−${fmt(Math.abs(dH), 1)}` : '0,0');
export const fmtPct = (p) => (p > 1e-6 ? `+${fmt(p, 1)}` : p < -1e-6 ? `−${fmt(Math.abs(p), 1)}` : '0,0');

const RINSE = rinse(WASTE_ML);
const TIMER_SAY = 'Đồng hồ tự chạy khi bắt đầu khuấy.';

export const STEPS_B2 = ['rotRef2', 'chonNa2', 'rotHCl2', 'khuay2'];
export const STEPS_B5 = ['chonNa5', 'dongHCl5', 'rotHCl5', 'khuay5'];

export const COLS_BY_STEP = {
  1: ['NaOH (TN)', 'T cuối (°C)', 'ΔT (°C)', 'ΔrH (kJ/mol)'],
  2: ['NH₄NO₃ (g)', 'T cuối (°C)', 'ΔT (°C)', 'ΔH (kJ/mol)'],
  3: ['Loại cốc', 'T đỉnh (°C)', 'ΔT đỉnh (°C)', 'ΔrH đo (kJ/mol)', 'Lệch (%)'],
  4: ['NaOH · HCl', 'T cuối (°C)', 'ΔT (°C)', 'Mục tiêu'],
};

const setT = (B, t, last = false) => {
  const now = performance.now();
  if (!last && B._tAt && now - B._tAt < HIEN_THI.nhipDongHoMs) return;
  B._tAt = now;
  B.clock(t);
};

export const laBuoc5 = (B) => !!(B && B.opts && B.opts.step === 5);

export function mucTieuBan(B) {
  const s = (B && B.opts && B.opts.seed) ?? (B && B.data && B.data.seed) ?? 1;
  return mucTieu(s);
}

export function cauHoiSat(seed = 1) {
  const mt = mucTieu(seed);
  return `Với ${V_NA_B5} mL NaOH và HCl ${fmt(C_HCL, 1)} M đều để ở ${fmt(T0_SH, 1)} °C trong cốc xốp cách nhiệt, chọn nồng độ NaOH và đong thể tích HCl nào để nhiệt độ cuối nằm trong khoảng ${fmt(mt.lo, 1)}–${fmt(mt.hi, 1)} °C?`;
}

function syncChaiTrungHoa(B) {
  const T0 = laBuoc5(B) ? T0_SH : T0_TH;
  const duoi = `${fmt(T0, 1)} °C`;
  B.tag('na0', `NaOH ${fmt(C_NA_ALL[0], 1)} M · ${duoi}`);
  B.tag('na1', `NaOH ${fmt(C_NA_ALL[1], 1)} M · ${duoi}`);
  B.tag('na2', `NaOH ${fmt(C_NA_ALL[2], 1)} M · ${duoi}`);
  B.tag('hcl', `HCl ${fmt(C_HCL, 1)} M · ${duoi}`);
}

export function syncBuocTrungHoa(B) {
  const b5 = laBuoc5(B);
  STEPS_B2.forEach((id) => (b5 ? B.off.add(id) : B.off.delete(id)));
  STEPS_B5.forEach((id) => (b5 ? B.off.delete(id) : B.off.add(id)));
  syncChaiTrungHoa(B);
}

const TU_CAN_BIET = [
  [
    'Biến thiên enthalpy (ΔrH)',
    'Lượng nhiệt toả ra hay thu vào của phản ứng ở áp suất không đổi, tính cho 1 mol theo phương trình (đơn vị kJ/mol); phản ứng toả nhiệt có ΔrH < 0, phản ứng thu nhiệt có ΔrH > 0.',
  ],
  [
    'Nhiệt lượng dung dịch trao đổi (Q)',
    'Tính bằng Q = m·c·ΔT (đơn vị J), với m là tổng khối lượng dung dịch (g), c = 4,18 J/(g·K) là nhiệt dung riêng, ΔT = T_cuoi − T_dau là độ biến thiên nhiệt độ.',
  ],
  [
    'Nhiệt lượng kế',
    'Dụng cụ cách nhiệt (như cốc xốp có nắp và nhiệt kế) hạn chế thất thoát nhiệt để phần lớn nhiệt phản ứng ở lại trong dung dịch giúp đọc gần đúng ΔT.',
  ],
  [
    'Lệch do thất thoát nhiệt (%)',
    'Phần trăm độ lớn ΔrH đo được bị hụt đi so với giá trị chuẩn do nhiệt thoát qua thành cốc ra môi trường.',
  ],
];

export const meta = {
  id: 'h10_nhiet_luong_ke',
  grade: 'Hoá 10',
  book: {
    code: 'CHEM10-03',
    series: 'Kết nối tri thức',
    chapter: 5,
    chapterTitle: 'Năng lượng hoá học',
    lesson: 17,
    lessonTitle: 'Biến thiên enthalpy trong các phản ứng hoá học',
    pages: '82',
  },
  title: 'Nhiệt lượng kế: biến thiên enthalpy',
  equation: 'Q = m·c·ΔT · ΔrH = −Q / n',
  layout: 'full',
  chain: [
    ['Toả nhiệt', 'HCl + NaOH làm nóng dung dịch, ΔrH < 0'],
    ['Thu nhiệt', 'hoà tan NH₄NO₃ làm lạnh dung dịch, ΔH > 0'],
    ['Cách nhiệt', 'cốc thường mất nhiệt làm đo hụt |ΔrH|'],
    ['Vận dụng', 'tính lượng chất để đạt nhiệt độ mục tiêu'],
  ],
  mainQuestion: 'Khi trộn hoá chất trong nhiệt lượng kế, sự tăng hay giảm nhiệt độ dung dịch cho biết dấu và độ lớn biến thiên enthalpy ΔrH thế nào, và vì sao cần dùng cốc cách nhiệt khi đo?',
  disclaimer: 'Bản dựng thử, chưa có giáo viên duyệt. Nội dung theo bài 17 Hoá 10 Kết nối tri thức (lấy qua mô tả và tài liệu nghiên cứu của dự án, chưa đối chiếu sách in). Thể tích, nồng độ từng mức đo, giả thiết cốc xốp mất 0 % nhiệt (cốc thật vẫn mất một ít nhiệt), hệ số thất thoát 20 % của cốc thuỷ tinh và hằng số thời gian đường cong T–t do bài tự đặt trong khoảng tham số của dự án; giả sử dung dịch loãng có c = 4,18 J/(g·K), d = 1,00 g/mL và bỏ qua nhiệt dung của cốc xốp.',
  tu: TU_CAN_BIET,
};

export const steps = [
  {
    short: 'Xem cả phòng',
    bench: null,
    link: [0, 1, 2, 3],
    q: 'Khi trộn các chất trong cốc, có phản ứng làm dung dịch nóng lên, có quá trình lại làm dung dịch lạnh đi. Làm sao từ nhiệt kế và đồ thị T–t xác định được dấu và giá trị ΔrH, và vì sao phải đo trong cốc cách nhiệt?',
    todo: 'Kéo để xoay nhìn quanh phòng, hoặc chạm vào một bàn thí nghiệm để tới gần.',
  },
  {
    short: 'Trung hoà HCl + NaOH',
    bench: 'trung_hoa',
    eq: EQ_TRUNG_HOA,
    link: 0,
    q: 'Trộn 50 mL HCl 2,0 M với 50 mL NaOH trong cốc xốp ở 25,0 °C: khi tăng nồng độ NaOH từ 0,5 M lên 1,0 M rồi 2,0 M, ΔT và ΔrH biến đổi thế nào?',
    todo: 'Rót NaOH 0,5 M vào cốc đối chứng, chọn NaOH 1,0 M hoặc 2,0 M rót vào cốc thí nghiệm, rót HCl 2,0 M vào cả hai cốc rồi khuấy đều bằng đũa thuỷ tinh. Đọc nhiệt kế và đồ thị T–t, sau đó rửa cốc làm lại để đo đủ cả hai nồng độ 1,0 M và 2,0 M.',
  },
  {
    short: 'Hoà tan NH₄NO₃',
    bench: 'thu_nhiet',
    eq: EQ_THU_NHIET,
    link: 1,
    q: 'Hoà tan muối rắn NH₄NO₃ vào 50 mL H₂O ở 25,0 °C trong cốc xốp: nhiệt độ dung dịch đổi theo chiều nào khi tăng từ 4,00 g lên 8,00 g, và dấu của ΔH ra sao?',
    todo: 'Rót 50 mL H₂O vào cả hai cốc xốp, cân 4,00 g hoặc 8,00 g NH₄NO₃, nghiêng đĩa cân đổ vào cốc thí nghiệm (giữ cốc đối chứng chỉ có nước) rồi khuấy đều hai cốc bằng đũa thuỷ tinh. Theo dõi nhiệt kế và đồ thị T–t, sau đó rửa cốc làm lại để đo đủ cả hai mức 4,00 g và 8,00 g.',
  },
  {
    short: 'Cốc xốp và cốc thường',
    bench: 'loai_coc',
    eq: EQ_TRUNG_HOA,
    link: 2,
    q: 'Cùng trộn 50 mL NaOH 2,0 M và 50 mL HCl 2,0 M ở 25,0 °C, nhiệt độ đỉnh, đường T–t và ΔrH đo được ở cốc thuỷ tinh thường khác cốc xốp cách nhiệt bao nhiêu?',
    todo: 'Rót NaOH 2,0 M, rót HCl 2,0 M rồi khuấy đều cả cốc xốp và cốc thuỷ tinh bằng đũa thuỷ tinh. So hai đường cong trên đồ thị T–t và đọc độ lệch của ΔrH đo được ở bảng số liệu.',
  },
  {
    short: 'Sát hạch',
    bench: 'trung_hoa',
    eq: EQ_TRUNG_HOA,
    link: 3,
    q: cauHoiSat(1),
    todo: 'Chọn lọ NaOH rót 40 mL vào cốc xốp, đong thể tích HCl 2,0 M vào ống đong, rót vào cốc xốp rồi khuấy đều bằng đũa thuỷ tinh. Nếu nhiệt độ chưa rơi vào khoảng mục tiêu, bấm Làm lại để nhận mục tiêu mới và tính lại theo công thức Q = m·c·ΔT.',
  },
];

export const MIX = {
  tu: TU_CAN_BIET,
  parts: [
    {
      name: 'Đặt vấn đề',
      sub: 'Quan sát 3 bàn nhiệt lượng kế trong phòng',
      scenes: [{ n: 'Khám phá phòng thí nghiệm', steps: [0] }],
    },
    {
      name: 'Tiến hành thí nghiệm',
      sub: 'Khảo sát toả nhiệt, thu nhiệt và cách nhiệt',
      kind: 'rieng',
      chot: 'doc',
      scenes: [
        {
          n: 'Phản ứng toả nhiệt: HCl + NaOH',
          sub: 'Tăng nồng độ NaOH trong cốc xốp',
          steps: [1],
          cot: ['naohTn', 'tCuoi', 'dT', 'drH'],
        },
        {
          n: 'Quá trình thu nhiệt: NH₄NO₃ trong H₂O',
          sub: 'Hoà tan 4,00 g và 8,00 g NH₄NO₃',
          steps: [2],
          cot: ['mMuoi', 'tCuoi', 'dT', 'dH'],
        },
        {
          n: 'Ảnh hưởng của thất thoát nhiệt',
          sub: 'So cốc xốp và cốc thuỷ tinh thường',
          steps: [3],
          cot: ['loaiCoc', 'tDinh', 'dTDinh', 'drHDo', 'lechPct'],
        },
      ],
      sum: 'Nhiệt độ tăng cho thấy phản ứng toả nhiệt (ΔrH < 0), nhiệt độ giảm cho thấy quá trình thu nhiệt (ΔH > 0); dùng cốc cách nhiệt hạn chế thất thoát nhiệt nên đo ΔrH gần đúng hơn cốc thuỷ tinh thường.',
    },
    {
      name: 'Giải thích',
      sub: 'Dấu của ΔrH và liên hệ với enthalpy tạo thành chuẩn',
      scenes: [
        {
          n: 'Vì sao ΔrH ngược dấu với ΔT?',
          id: 'vi-sao',
          giai: {
            buoc: 1, /* chỉ số mảng steps, đếm từ 0: bước 2 trên lộ trình */
            q: 'Vì sao ΔrH lại mang dấu ngược với ΔT, vì sao ΔrH không đổi khi tăng lượng chất, và kết quả trên nhiệt lượng kế liên hệ thế nào với công thức tính từ enthalpy tạo thành chuẩn?',
            doc: [
              'Trong phản ứng toả nhiệt như HCl + NaOH, năng lượng hoá học giải phóng chuyển thành nhiệt làm các hạt trong dung dịch chuyển động nhanh hơn nên nhiệt độ tăng (ΔT > 0, Q > 0); vì hệ hoá học đã mất bớt năng lượng đó nên ΔrH = −Q/n mang dấu âm (< 0). Ngược lại, khi hoà tan NH₄NO₃, quá trình lấy nhiệt từ nước để phá vỡ mạng tinh thể làm các hạt chuyển động chậm đi nên dung dịch lạnh xuống (ΔT < 0, Q < 0) và ΔH mang dấu dương (> 0).',
              'Vì Q tỉ lệ thuận với số mol chất phản ứng n nên tỉ số ΔrH = −Q/n tính cho 1 mol không phụ thuộc lượng chất đem trộn; trong bài cốc xốp được coi như cách nhiệt hoàn toàn (cốc thật vẫn mất một ít nhiệt nhưng đo gần đúng hơn nhiều so với cốc thuỷ tinh mất 20 % nhiệt làm |ΔT| và |ΔrH| đo hụt đi 20 %). Mô hình dùng ΔrH chuẩn −55,8 kJ/mol, đúng bằng giá trị tính từ enthalpy tạo thành chuẩn: ΔrH°₂₉₈ = ΣΔfH°(sp) − ΣΔfH°(cđ) = (−407,3 − 285,8) − (−167,2 − 470,1) = −55,8 kJ/mol; với các phản ứng ở pha khí còn có thể ước lượng ΔrH ≈ ΣEb(cđ) − ΣEb(sp) từ năng lượng liên kết.',
            ],
            luu: 'Mở tab Đồ thị và tab Số liệu để đối chiếu đường T–t của phản ứng toả nhiệt, quá trình thu nhiệt và hai loại cốc.',
          },
        },
      ],
      sum: 'ΔrH = −Q/n mang dấu ngược với ΔT của dung dịch, là hằng số theo mol phản ứng và đối chiếu được với ΔrH°₂₉₈ tính từ enthalpy tạo thành chuẩn.',
    },
    {
      name: 'Vận dụng',
      sub: 'Tính lượng chất để đạt nhiệt độ mục tiêu',
      scenes: [
        {
          n: 'Đạt nhiệt độ mục tiêu ở 20,0 °C',
          sub: 'Chọn nồng độ NaOH và đong thể tích HCl',
          steps: [4],
          cot: ['phaTron', 'tCuoi', 'dT', 'mucTieu'],
        },
      ],
      sum: 'Áp dụng Q = m·c·ΔT và ΔrH = −Q/n giúp tính đúng nồng độ và thể tích hoá chất cần trộn để đạt nhiệt độ mục tiêu.',
    },
  ],
  tongKet: 'Trong nhiệt lượng kế cách nhiệt, phản ứng toả nhiệt làm tăng nhiệt độ dung dịch (ΔT > 0, ΔrH < 0), quá trình thu nhiệt làm giảm nhiệt độ (ΔT < 0, ΔH > 0); tính ΔrH = −(m·c·ΔT)/n cho giá trị không đổi theo lượng chất và khớp với enthalpy tạo thành chuẩn khi hạn chế được thất thoát nhiệt.',
};

export const lab = {
  mode3d: {
    room: { photo: './assets/env_v3/', top: 0x1b1e21, dim: 0.72 },
    props: [
      { kind: 'stool', at: [-2.2, 5.2], opts: { color: 0x4b5563 } },
      { kind: 'stool', at: [2.3, 4.6], opts: { color: 0x4b5563 } },
      { kind: 'coatstand', at: [-22.0, -17.6], ry: 0.5 },
      { kind: 'trolley', at: [18.6, -17.2], ry: -0.2 },
    ],
    overview: { target: [0, 2.7, -2.5], w: 31.0, h: 22.4, el: 22, az: 0, fov: 40, maxDist: 80, cy: 0.5 },
  },
  benches: [
    // ---------- Bàn 1 · Phản ứng trung hoà HCl + NaOH (bước 2 Tiến hành & bước 5 Sát hạch) ----------
    {
      id: 'trung_hoa',
      name: 'Bàn 1 · Trung hoà HCl + NaOH',
      short: 'Trung hoà',
      color: MAU.banTrungHoa,
      at: [-9.0, -5.9],
      ref: { cNa: 1.0, vHCl: 30 },
      closeup: true,
      closeupHold: HIEN_THI.closeupHold,
      eq: EQ_TRUNG_HOA,
      cond(B) {
        if (laBuoc5(B)) {
          const mt = mucTieuBan(B);
          return `40 mL NaOH + HCl 2,0 M (30 · 50 · 70 mL) · các dung dịch để ở 20,0 °C · cốc xốp · mục tiêu T cuối ${fmt(mt.lo, 1)}–${fmt(mt.hi, 1)} °C`;
        }
        return 'mỗi cốc 50 mL NaOH + 50 mL HCl 2,0 M · các dung dịch để ở 25,0 °C · cốc xốp · chỉ khác nồng độ NaOH';
      },
      text: 'Nhiệt lượng kế cốc xốp có nắp cắm nhiệt kế và đũa thuỷ tinh khuấy để đo độ tăng nhiệt độ ΔT của phản ứng trung hoà HCl + NaOH.',
      note: 'HCl 2,0 M và NaOH 0,5–2,0 M ăn da, hại mắt: đeo kính, găng tay khi rót; dính da rửa ngay bằng nhiều nước; dung dịch đã dùng đổ vào cốc thải.',
      view: { target: [0.3, 1.0, 0.25], w: 8.5, h: 2.8, el: 18, az: -4 },
      items: [
        KE,
        { id: 'ref', kind: 'foamcup', at: [-0.7, 0.05], tag: 'Đối chứng · cốc xốp', lop: 'giua', tram: 'ref', show: (B) => !laBuoc5(B) },
        { id: 'thRef', kind: 'thermo', in: 'ref', at: THERMO_AT, show: (B) => !laBuoc5(B) },
        { id: 'exp', kind: 'foamcup', at: [0.7, 0.05], tag: 'Thí nghiệm · cốc xốp', lop: 'giua', tram: 'exp' },
        { id: 'thExp', kind: 'thermo', in: 'exp', at: THERMO_AT },
        { id: 'na0', kind: 'bottle', at: [-3.4, -0.85], opts: { title: 'NaOH', sub: '0,5 M', name: 'Sodium hydroxide' }, tag: 'NaOH 0,5 M · 25,0 °C', lop: 'sau', tram: 'mau' },
        { id: 'na1', kind: 'bottle', at: [-2.3, -0.85], opts: { title: 'NaOH', sub: '1,0 M', name: 'Sodium hydroxide' }, tag: 'NaOH 1,0 M · 25,0 °C', lop: 'sau', tram: 'mau' },
        { id: 'na2', kind: 'bottle', at: [-1.2, -0.85], opts: { title: 'NaOH', sub: '2,0 M', name: 'Sodium hydroxide' }, tag: 'NaOH 2,0 M · 25,0 °C', lop: 'sau', tram: 'mau' },
        { id: 'hcl', kind: 'bottle', at: [1.5, -0.85], opts: { title: 'HCl', sub: '2,0 M', name: 'Hydrochloric acid' }, tag: 'HCl 2,0 M · 25,0 °C', lop: 'sau', tram: 'thu' },
        { id: 'cyl', kind: 'cylinder', at: [-1.8, 1.15], opts: { h: CYL_H, r: CYL_R }, tag: 'Ống đong · 0 mL', lop: 'truoc', show: (B) => laBuoc5(B) },
        { id: 'rod', kind: 'rod', at: [-0.9, 1.15], tag: 'Đũa thuỷ tinh', lop: 'truoc' },
        { id: 'timer', kind: 'timer', at: [0, 1.15], ry: 0.15, tag: 'Đồng hồ', say: TIMER_SAY, lop: 'truoc', tram: ['ref', 'exp'] },
        SINK,
        WASH,
        WASTE,
      ],
      init(B) {
        const b5 = laBuoc5(B);
        syncBuocTrungHoa(B);
        if (b5) {
          B.data.seed = B.opts.seed || 1;
          B.temp('thExp', T0_SH);
          B.tag('cyl', 'Ống đong · 0 mL');
        } else {
          B.temp('thRef', T0_TH);
          B.temp('thExp', T0_TH);
        }
        B.clock(0);
        this.chem.show(B);
      },
      steps: [
        // ----- Bộ việc bước 2 (Tiến hành) -----
        {
          id: 'rotRef2',
          role: 'prepare',
          verb: 'pour',
          item: 'na0',
          into: ['ref'],
          fill: (B) => [B.vessel.ref.fill, B.vessel.ref.fillOf(V_NA_B2)],
          label: 'Rót 50 mL NaOH 0,5 M vào cốc đối chứng',
          apply(B) { B.d.chem.show(B); },
        },
        {
          id: 'chonNa2',
          role: 'choose',
          var: 'cNa',
          verb: 'pour',
          into: ['exp'],
          fill: (B) => [B.vessel.exp.fill, B.vessel.exp.fillOf(V_NA_B2)],
          needs: ['rotRef2'],
          label: 'Chọn lọ NaOH đặc hơn, rót 50 mL vào cốc thí nghiệm',
          options: C_NA_EXP.map((c, idx) => ({
            v: c,
            item: idx === 0 ? 'na1' : 'na2',
            label: `${fmt(c, 1)} M`,
          })),
          apply(B) { B.d.chem.show(B); },
        },
        {
          id: 'rotHCl2',
          role: 'prepare',
          verb: 'pour',
          item: 'hcl',
          into: ['ref', 'exp'],
          fill: (B) => [B.vessel.exp.fill, B.vessel.exp.fillOf(V_NA_B2 + V_HCL_B2)],
          needs: ['chonNa2'],
          label: 'Rót 50 mL HCl 2,0 M vào cả hai cốc',
          apply(B) { B.d.chem.show(B); },
        },
        {
          id: 'khuay2',
          role: 'start',
          verb: 'stir',
          item: 'rod',
          tool: 'rod',
          into: ['ref', 'exp'],
          dur: DUR_STIR,
          needs: ['rotHCl2'],
          label: 'Khuấy đều hai cốc bằng đũa thuỷ tinh (đồng hồ chạy)',
        },

        // ----- Bộ việc bước 5 (Sát hạch) -----
        {
          id: 'chonNa5',
          off: true,
          role: 'choose',
          var: 'cNa',
          verb: 'pour',
          into: ['exp'],
          fill: (B) => [B.vessel.exp.fill, B.vessel.exp.fillOf(V_NA_B5)],
          label: 'Chọn lọ NaOH (20 °C), rót 40 mL vào cốc xốp',
          options: C_NA_ALL.map((c, idx) => ({
            v: c,
            item: `na${idx}`,
            label: `${fmt(c, 1)} M`,
          })),
          apply(B) { B.d.chem.show(B); },
        },
        {
          id: 'dongHCl5',
          off: true,
          role: 'choose',
          var: 'vHCl',
          verb: 'measure',
          item: 'hcl',
          tool: 'cyl',
          n: 1,
          repeat: true,
          until: 'rotHCl5',
          needs: ['chonNa5'],
          label: 'Đong thể tích HCl 2,0 M (20 °C) vào ống đong',
          options: V_HCL_OPTS.map((v) => ({ v, label: `${v} mL` })),
          apply(B) { B.d.chem.show(B); },
        },
        {
          id: 'rotHCl5',
          off: true,
          role: 'prepare',
          verb: 'pour',
          item: 'cyl',
          into: ['exp'],
          front: true,
          drain: true,
          fill: (B) => [B.vessel.exp.fill, B.vessel.exp.fillOf(V_NA_B5 + B.level.vHCl)],
          needs: ['dongHCl5'],
          label: 'Rót HCl từ ống đong vào cốc xốp',
          apply(B) { B.d.chem.show(B); },
        },
        {
          id: 'khuay5',
          off: true,
          role: 'start',
          verb: 'stir',
          item: 'rod',
          tool: 'rod',
          vessel: 'exp',
          dur: DUR_STIR,
          needs: ['rotHCl5'],
          label: 'Khuấy đều cốc xốp bằng đũa thuỷ tinh (đồng hồ chạy)',
        },
      ],
      rinse: RINSE,
      cols: COLS_BY_STEP[1],
      chem: {
        speed: SPEED,
        show(B) {
          syncChaiTrungHoa(B);
          const t = B.run ? Math.min(B.run.t, WINDOW) : -1;
          if (laBuoc5(B)) {
            const cNa = B.level.cNa ?? C_NA_ALL[0];
            const vHCl = B.level.vHCl ?? V_HCL_OPTS[0];
            if (B.st.dongHCl5 && !B.st.rotHCl5) {
              B.tag('cyl', `Ống đong · ${vHCl} mL HCl`);
            } else {
              B.tag('cyl', 'Ống đong · 0 mL');
            }
            if (t >= 0) {
              const kq = trungHoa(cNa, V_NA_B5, C_HCL, vHCl, T0_SH, F_LOSS_FOAM);
              const tNow = B.run.done ? kq.tDinh : nhietDoTai(kq, T0_SH, t);
              const dTNow = B.run.done ? kq.dT : tNow - T0_SH;
              B.tag('exp', `Thí nghiệm · ${fmt(tNow, 1)} °C (${fmtDT(dTNow)} °C)`);
            } else if (B.st.rotHCl5) {
              B.tag('exp', `Thí nghiệm · NaOH ${fmt(cNa, 1)} M + ${vHCl} mL HCl · ${fmt(T0_SH, 1)} °C`);
            } else if (B.st.chonNa5) {
              B.tag('exp', `Thí nghiệm · ${V_NA_B5} mL NaOH ${fmt(cNa, 1)} M · ${fmt(T0_SH, 1)} °C`);
            } else {
              B.tag('exp', 'Thí nghiệm · cốc xốp');
            }
            return;
          }

          const cNa = B.level.cNa ?? C_NA_EXP[0];
          if (t >= 0) {
            const kqRef = trungHoa(C_NA_REF, V_NA_B2, C_HCL, V_HCL_B2, T0_TH, F_LOSS_FOAM);
            const kqExp = trungHoa(cNa, V_NA_B2, C_HCL, V_HCL_B2, T0_TH, F_LOSS_FOAM);
            const tRef = B.run.done ? kqRef.tDinh : nhietDoTai(kqRef, T0_TH, t);
            const tExp = B.run.done ? kqExp.tDinh : nhietDoTai(kqExp, T0_TH, t);
            const dTRef = B.run.done ? kqRef.dT : tRef - T0_TH;
            const dTExp = B.run.done ? kqExp.dT : tExp - T0_TH;
            B.tag('ref', `Đối chứng · ${fmt(tRef, 1)} °C (${fmtDT(dTRef)} °C)`);
            B.tag('exp', `Thí nghiệm · ${fmt(cNa, 1)} M · ${fmt(tExp, 1)} °C (${fmtDT(dTExp)} °C)`);
          } else {
            B.tag(
              'ref',
              B.st.rotHCl2
                ? `Đối chứng · NaOH ${fmt(C_NA_REF, 1)} M + HCl · ${fmt(T0_TH, 1)} °C`
                : B.st.rotRef2
                  ? `Đối chứng · ${V_NA_B2} mL NaOH ${fmt(C_NA_REF, 1)} M · ${fmt(T0_TH, 1)} °C`
                  : 'Đối chứng · cốc xốp',
            );
            B.tag(
              'exp',
              B.st.rotHCl2
                ? `Thí nghiệm · NaOH ${fmt(cNa, 1)} M + HCl · ${fmt(T0_TH, 1)} °C`
                : B.st.chonNa2
                  ? `Thí nghiệm · ${V_NA_B2} mL NaOH ${fmt(cNa, 1)} M · ${fmt(T0_TH, 1)} °C`
                  : 'Thí nghiệm · cốc xốp',
            );
          }
        },
        frame(B, t) {
          const tNow = Math.min(t, WINDOW);
          if (laBuoc5(B)) {
            const cNa = B.level.cNa ?? C_NA_ALL[0];
            const vHCl = B.level.vHCl ?? V_HCL_OPTS[0];
            const kq = trungHoa(cNa, V_NA_B5, C_HCL, vHCl, T0_SH, F_LOSS_FOAM);
            const tExp = nhietDoTai(kq, T0_SH, tNow);
            B.temp('thExp', tExp);
          } else {
            const cNa = B.level.cNa ?? C_NA_EXP[0];
            const kqRef = trungHoa(C_NA_REF, V_NA_B2, C_HCL, V_HCL_B2, T0_TH, F_LOSS_FOAM);
            const kqExp = trungHoa(cNa, V_NA_B2, C_HCL, V_HCL_B2, T0_TH, F_LOSS_FOAM);
            B.temp('thRef', nhietDoTai(kqRef, T0_TH, tNow));
            B.temp('thExp', nhietDoTai(kqExp, T0_TH, tNow));
          }
          const done = t >= WINDOW;
          setT(B, tNow, done);
          this.show(B);
          return { done };
        },
        row(B) {
          if (laBuoc5(B)) {
            const cNa = B.level.cNa ?? C_NA_ALL[0];
            const vHCl = B.level.vHCl ?? V_HCL_OPTS[0];
            const mt = mucTieuBan(B);
            const kq = trungHoa(cNa, V_NA_B5, C_HCL, vHCl, T0_SH, F_LOSS_FOAM);
            const tCuoiSo = nhietDoTai(kq, T0_SH, WINDOW);
            const dat = datDich(tCuoiSo, mt);
            const khoangMt = `${fmt(mt.lo, 1)}–${fmt(mt.hi, 1)} °C`;
            return {
              key: `s${B.data.seed || 1}|${cNa}|${vHCl}`,
              seed: B.data.seed || 1,
              level: { cNa, vHCl },
              cNa,
              vHCl,
              n: kq.n,
              m: kq.m,
              dTSo: kq.dT,
              tCuoiSo,
              mtLo: mt.lo,
              mtHi: mt.hi,
              dat,
              phaTron: `NaOH ${fmt(cNa, 1)} M · ${vHCl} mL HCl`,
              tCuoi: `${fmt(tCuoiSo, 1)} °C`,
              dT: `${fmtDT(kq.dT)} °C`,
              mucTieu: dat ? `Đạt (${khoangMt})` : `Chưa đúng (${khoangMt})`,
            };
          }

          const cNa = B.level.cNa ?? C_NA_EXP[0];
          const kqExp = trungHoa(cNa, V_NA_B2, C_HCL, V_HCL_B2, T0_TH, F_LOSS_FOAM);
          const kqRef = trungHoa(C_NA_REF, V_NA_B2, C_HCL, V_HCL_B2, T0_TH, F_LOSS_FOAM);
          return {
            key: String(cNa),
            level: { cNa },
            cNa,
            tExpSo: kqExp.tDinh,
            tRefSo: kqRef.tDinh,
            dTSo: kqExp.dT,
            drHSo: kqExp.dHDo,
            naohTn: `NaOH ${fmt(cNa, 1)} M`,
            tCuoi: `${fmt(kqExp.tDinh, 1)} °C`,
            dT: `${fmtDT(kqExp.dT)} °C`,
            drH: `${fmtDH(kqExp.dHDo)} kJ/mol`,
          };
        },
        read(B) {
          const go = !!B.run;
          const tNow = go ? Math.min(B.run.t, WINDOW) : 0;
          if (laBuoc5(B)) {
            const cNa = B.level.cNa ?? C_NA_ALL[0];
            const vHCl = B.level.vHCl ?? V_HCL_OPTS[0];
            const mt = mucTieuBan(B);
            const kq = go ? trungHoa(cNa, V_NA_B5, C_HCL, vHCl, T0_SH, F_LOSS_FOAM) : null;
            const tExp = kq ? (B.run.done ? kq.tDinh : nhietDoTai(kq, T0_SH, tNow)) : T0_SH;
            const dTNow = kq ? (B.run.done ? kq.dT : tExp - T0_SH) : 0;
            return {
              label: `Nhiệt kế cốc xốp (T₀ = ${fmt(T0_SH, 1)} °C)`,
              big: fmt(tExp, 1),
              unit: '°C',
              cells: [
                ['ΔT đo', `${fmtDT(dTNow)} °C`],
                ['Mục tiêu', `${fmt(mt.lo, 1)}–${fmt(mt.hi, 1)} °C`],
                ['Đồng hồ', `${fmt(tNow, 1)} s`],
              ],
            };
          }

          const cNa = B.level.cNa ?? C_NA_EXP[0];
          const kqRef = go ? trungHoa(C_NA_REF, V_NA_B2, C_HCL, V_HCL_B2, T0_TH, F_LOSS_FOAM) : null;
          const kqExp = go ? trungHoa(cNa, V_NA_B2, C_HCL, V_HCL_B2, T0_TH, F_LOSS_FOAM) : null;
          const tRef = kqRef ? (B.run.done ? kqRef.tDinh : nhietDoTai(kqRef, T0_TH, tNow)) : T0_TH;
          const tExp = kqExp ? (B.run.done ? kqExp.tDinh : nhietDoTai(kqExp, T0_TH, tNow)) : T0_TH;
          const dTNow = kqExp ? (B.run.done ? kqExp.dT : tExp - T0_TH) : 0;
          return {
            label: 'Nhiệt kế cốc thí nghiệm',
            big: fmt(tExp, 1),
            unit: '°C',
            cells: [
              ['Đối chứng', `${fmt(tRef, 1)} °C`],
              ['ΔT (TN)', `${fmtDT(dTNow)} °C`],
              ['ΔrH (TN)', go && B.run.done ? `${fmtDH(kqExp.dHDo)} kJ/mol` : '—'],
            ],
          };
        },
      },
    },

    // ---------- Bàn 2 · Quá trình thu nhiệt hoà tan NH₄NO₃ (bước 3 Tiến hành) ----------
    {
      id: 'thu_nhiet',
      name: 'Bàn 2 · Hoà tan NH₄NO₃',
      short: 'Thu nhiệt',
      color: MAU.banThuNhiet,
      at: [9.0, -5.9],
      ref: { mSalt: M_SALT_OPTS[0] },
      closeup: true,
      closeupHold: HIEN_THI.closeupHold,
      eq: EQ_THU_NHIET,
      cond: 'mỗi cốc 50 mL H₂O để ở 25,0 °C · cốc xốp · chỉ khác khối lượng NH₄NO₃',
      text: 'Hai cốc xốp chứa 50 mL H₂O ở 25,0 °C: cốc đối chứng giữ nguyên nước cất, cốc thí nghiệm hoà tan 4,00 g hoặc 8,00 g muối rắn NH₄NO₃.',
      note: 'NH₄NO₃ là chất oxi hoá, có nguy cơ nổ nếu nung nóng hoặc lẫn tạp chất hữu cơ: chỉ hoà tan trong nước ở nhiệt độ thường, tuyệt đối không đun nóng; đeo kính, găng tay và đổ dung dịch vào cốc thải.',
      view: { target: [0.3, 1.0, 0.25], w: 8.6, h: 2.8, el: 18, az: 4 },
      items: [
        KE,
        { id: 'ref', kind: 'foamcup', at: [-0.7, 0.05], tag: 'Đối chứng · cốc xốp', lop: 'giua', tram: 'ref' },
        { id: 'thRef', kind: 'thermo', in: 'ref', at: THERMO_AT },
        { id: 'exp', kind: 'foamcup', at: [0.7, 0.05], tag: 'Thí nghiệm · cốc xốp', lop: 'giua', tram: 'exp' },
        { id: 'thExp', kind: 'thermo', in: 'exp', at: THERMO_AT },
        { id: 'h2o', kind: 'bottle', at: [-2.4, -0.85], opts: { title: 'H₂O', sub: '25 °C', name: 'Distilled water' }, tag: 'H₂O · 25,0 °C', lop: 'sau', tram: 'mau' },
        { id: 'dSalt', kind: 'dish', at: [0.7, 1.15], opts: { form: 'vun', color: MAU.muoiTrang }, tag: 'NH₄NO₃ rắn', lop: 'truoc', tram: 'exp' },
        { id: 'scale', kind: 'balance', at: [-1.8, 1.25], tag: 'Cân', lop: 'truoc' },
        { id: 'rod', kind: 'rod', at: [-0.8, 1.15], tag: 'Đũa thuỷ tinh', lop: 'truoc' },
        { id: 'timer', kind: 'timer', at: [0, 1.15], ry: -0.15, tag: 'Đồng hồ', say: TIMER_SAY, lop: 'truoc', tram: ['ref', 'exp'] },
        SINK,
        WASH,
        WASTE,
      ],
      init(B) {
        B.temp('thRef', T0_TH);
        B.temp('thExp', T0_TH);
        B.clock(0);
        this.chem.show(B);
      },
      steps: [
        {
          id: 'rotNuoc3',
          role: 'prepare',
          verb: 'pour',
          item: 'h2o',
          into: ['ref', 'exp'],
          fill: (B) => [B.vessel.exp.fill, B.vessel.exp.fillOf(V_H2O_B3)],
          label: 'Rót 50 mL H₂O 25 °C vào cả hai cốc xốp',
          apply(B) { B.d.chem.show(B); },
        },
        {
          id: 'canMuoi3',
          role: 'choose',
          var: 'mSalt',
          verb: 'weigh',
          item: 'scale',
          dishes: ['dSalt'],
          repeat: true,
          until: 'thaMuoi3',
          needs: ['rotNuoc3'],
          label: 'Cân tinh thể NH₄NO₃ trên cân điện tử',
          options: M_SALT_OPTS.map((m) => ({ v: m, label: `${fmt(m, 2)} g` })),
          apply(B) { B.d.chem.show(B); },
        },
        {
          id: 'thaMuoi3',
          role: 'prepare',
          verb: 'tip',
          item: 'dSalt',
          tool: 'dSalt',
          into: 'exp',
          needs: ['canMuoi3'],
          label: 'Đổ NH₄NO₃ từ đĩa cân vào cốc thí nghiệm',
          apply(B) { B.d.chem.show(B); },
        },
        {
          id: 'khuay3',
          role: 'start',
          verb: 'stir',
          item: 'rod',
          tool: 'rod',
          into: ['ref', 'exp'],
          dur: DUR_STIR,
          needs: ['thaMuoi3'],
          label: 'Khuấy đều hai cốc để hoà tan NH₄NO₃ (đồng hồ chạy)',
        },
      ],
      rinse: RINSE,
      cols: COLS_BY_STEP[2],
      chem: {
        speed: SPEED,
        show(B) {
          const mSalt = B.level.mSalt ?? M_SALT_OPTS[0];
          const t = B.run ? Math.min(B.run.t, WINDOW) : -1;
          B.tag('h2o', `H₂O · ${fmt(T0_TH, 1)} °C`);
          if (B.st.thaMuoi3) {
            B.tag('dSalt', 'Đĩa cân · rỗng');
            B.tag('scale', `Cân · ${fmt(mSalt, 2)} g`);
          } else if (B.st.canMuoi3) {
            B.tag('dSalt', `NH₄NO₃ · ${fmt(mSalt, 2)} g`);
            B.tag('scale', `Cân · ${fmt(mSalt, 2)} g`);
          } else {
            B.tag('dSalt', 'NH₄NO₃ rắn');
            B.tag('scale', 'Cân');
          }

          if (t >= 0) {
            const kqRef = hoaTanNH4NO3(M_SALT_REF, V_H2O_B3, T0_TH, F_LOSS_FOAM);
            const kqExp = hoaTanNH4NO3(mSalt, V_H2O_B3, T0_TH, F_LOSS_FOAM);
            const tRef = B.run.done ? kqRef.tDinh : nhietDoTai(kqRef, T0_TH, t);
            const dTRef = B.run.done ? kqRef.dT : tRef - T0_TH;
            const tExp = B.run.done ? kqExp.tDinh : nhietDoTai(kqExp, T0_TH, t);
            const dTExp = B.run.done ? kqExp.dT : tExp - T0_TH;
            B.tag('ref', `Đối chứng · ${fmt(tRef, 1)} °C (${fmtDT(dTRef)} °C)`);
            B.tag('exp', `Thí nghiệm · ${fmt(mSalt, 2)} g · ${fmt(tExp, 1)} °C (${fmtDT(dTExp)} °C)`);
          } else {
            B.tag('ref', B.st.rotNuoc3 ? `Đối chứng · ${V_H2O_B3} mL H₂O · ${fmt(T0_TH, 1)} °C` : 'Đối chứng · cốc xốp');
            B.tag(
              'exp',
              B.st.thaMuoi3
                ? `Thí nghiệm · H₂O + ${fmt(mSalt, 2)} g NH₄NO₃`
                : B.st.rotNuoc3
                  ? `Thí nghiệm · ${V_H2O_B3} mL H₂O · ${fmt(T0_TH, 1)} °C`
                  : 'Thí nghiệm · cốc xốp',
            );
          }
        },
        frame(B, t) {
          const tNow = Math.min(t, WINDOW);
          const mSalt = B.level.mSalt ?? M_SALT_OPTS[0];
          const kqRef = hoaTanNH4NO3(M_SALT_REF, V_H2O_B3, T0_TH, F_LOSS_FOAM);
          const kqExp = hoaTanNH4NO3(mSalt, V_H2O_B3, T0_TH, F_LOSS_FOAM);
          B.temp('thRef', nhietDoTai(kqRef, T0_TH, tNow));
          B.temp('thExp', nhietDoTai(kqExp, T0_TH, tNow));
          const conMuoi = t >= WINDOW ? 0 : Math.exp(-tNow / kqExp.tau);
          B.vessel.exp.dust(conMuoi, MAU.muoiTrang);

          const done = t >= WINDOW;
          setT(B, tNow, done);
          this.show(B);
          return { done };
        },
        row(B) {
          const mSalt = B.level.mSalt ?? M_SALT_OPTS[0];
          const kqExp = hoaTanNH4NO3(mSalt, V_H2O_B3, T0_TH, F_LOSS_FOAM);
          return {
            key: String(mSalt),
            level: { mSalt },
            mSalt,
            tExpSo: kqExp.tDinh,
            dTSo: kqExp.dT,
            dHSo: kqExp.dHDo,
            mMuoi: `${fmt(mSalt, 2)} g`,
            tCuoi: `${fmt(kqExp.tDinh, 1)} °C`,
            dT: `${fmtDT(kqExp.dT)} °C`,
            dH: `${fmtDH(kqExp.dHDo)} kJ/mol`,
          };
        },
        read(B) {
          const go = !!B.run;
          const tNow = go ? Math.min(B.run.t, WINDOW) : 0;
          const mSalt = B.level.mSalt ?? M_SALT_OPTS[0];
          const kqExp = go ? hoaTanNH4NO3(mSalt, V_H2O_B3, T0_TH, F_LOSS_FOAM) : null;
          const tExp = kqExp ? (B.run.done ? kqExp.tDinh : nhietDoTai(kqExp, T0_TH, tNow)) : T0_TH;
          const dTNow = kqExp ? (B.run.done ? kqExp.dT : tExp - T0_TH) : 0;
          return {
            label: 'Nhiệt kế cốc thí nghiệm',
            big: fmt(tExp, 1),
            unit: '°C',
            cells: [
              ['Đối chứng', `${fmt(T0_TH, 1)} °C`],
              ['ΔT (TN)', `${fmtDT(dTNow)} °C`],
              ['ΔH (TN)', go && B.run.done ? `${fmtDH(kqExp.dHDo)} kJ/mol` : '—'],
            ],
          };
        },
      },
    },

    // ---------- Bàn 3 · Cốc xốp cách nhiệt và cốc thuỷ tinh thường (bước 4 Tiến hành) ----------
    {
      id: 'loai_coc',
      name: 'Bàn 3 · Cốc xốp và cốc thường',
      short: 'Loại cốc',
      color: MAU.banLoaiCoc,
      at: [0, 5.9],
      closeup: true,
      closeupHold: HIEN_THI.closeupHold,
      eq: EQ_TRUNG_HOA,
      cond: 'mỗi cốc 50 mL NaOH 2,0 M + 50 mL HCl 2,0 M · các dung dịch để ở 25,0 °C · chỉ khác loại cốc (cốc xốp và cốc thuỷ tinh)',
      text: 'Cùng trộn 50 mL NaOH 2,0 M với 50 mL HCl 2,0 M ở 25,0 °C trong cốc xốp cách nhiệt (bên trái) và cốc thuỷ tinh thường (bên phải) để theo dõi thất thoát nhiệt.',
      note: 'HCl 2,0 M và NaOH 2,0 M ăn da, hại mắt và toả nhiệt khi trung hoà: đeo kính, găng tay, cầm cẩn thận cốc thuỷ tinh đang ấm; dung dịch đã dùng đổ vào cốc thải.',
      view: { target: [0.3, 1.0, 0.25], w: 8.5, h: 2.8, el: 18, az: 0 },
      items: [
        KE,
        { id: 'ref', kind: 'foamcup', at: [-0.7, 0.05], tag: 'Cốc xốp · cách nhiệt', lop: 'giua', tram: 'ref' },
        { id: 'thRef', kind: 'thermo', in: 'ref', at: THERMO_AT },
        { id: 'exp', kind: 'beaker', at: [0.7, 0.05], opts: { h: BEAKER_H, fill: 0, khoi: true, vessel: true, cap: CAP_CUP }, tag: 'Cốc thuỷ tinh · thường', lop: 'giua', tram: 'exp' },
        { id: 'thExp', kind: 'thermo', in: 'exp', at: THERMO_AT },
        { id: 'naoh', kind: 'bottle', at: [-2.4, -0.85], opts: { title: 'NaOH', sub: '2,0 M', name: 'Sodium hydroxide' }, tag: 'NaOH 2,0 M · 25,0 °C', lop: 'sau', tram: 'mau' },
        { id: 'hcl', kind: 'bottle', at: [-1.1, -0.85], opts: { title: 'HCl', sub: '2,0 M', name: 'Hydrochloric acid' }, tag: 'HCl 2,0 M · 25,0 °C', lop: 'sau', tram: 'thu' },
        { id: 'rod', kind: 'rod', at: [-0.9, 1.15], tag: 'Đũa thuỷ tinh', lop: 'truoc' },
        { id: 'timer', kind: 'timer', at: [0, 1.15], ry: 0.15, tag: 'Đồng hồ', say: TIMER_SAY, lop: 'truoc', tram: ['ref', 'exp'] },
        SINK,
        WASH,
        WASTE,
      ],
      init(B) {
        B.temp('thRef', T0_TH);
        B.temp('thExp', T0_TH);
        B.clock(0);
        this.chem.show(B);
      },
      steps: [
        {
          id: 'rotNa4',
          role: 'prepare',
          verb: 'pour',
          item: 'naoh',
          into: ['ref', 'exp'],
          fill: (B) => [B.vessel.exp.fill, B.vessel.exp.fillOf(V_NA_B4)],
          label: 'Rót 50 mL NaOH 2,0 M vào cả hai cốc',
          apply(B) {
            B.vessel.exp.tint(MAU.ddTrong, TINT_DD.rot1[0], { opacity: TINT_DD.rot1[1] });
            B.d.chem.show(B);
          },
        },
        {
          id: 'rotHCl4',
          role: 'prepare',
          verb: 'pour',
          item: 'hcl',
          into: ['ref', 'exp'],
          fill: (B) => [B.vessel.exp.fill, B.vessel.exp.fillOf(V_NA_B4 + V_HCL_B4)],
          needs: ['rotNa4'],
          label: 'Rót 50 mL HCl 2,0 M vào cả hai cốc',
          apply(B) {
            B.vessel.exp.tint(MAU.ddTrong, TINT_DD.rot2[0], { opacity: TINT_DD.rot2[1] });
            B.d.chem.show(B);
          },
        },
        {
          id: 'khuay4',
          role: 'start',
          verb: 'stir',
          item: 'rod',
          tool: 'rod',
          into: ['ref', 'exp'],
          dur: DUR_STIR,
          needs: ['rotHCl4'],
          label: 'Khuấy đều hai cốc bằng đũa thuỷ tinh (đồng hồ chạy)',
        },
      ],
      rinse: RINSE,
      cols: COLS_BY_STEP[3],
      chem: {
        speed: SPEED,
        show(B) {
          B.tag('naoh', `NaOH ${fmt(C_NA_B4, 1)} M · ${fmt(T0_TH, 1)} °C`);
          B.tag('hcl', `HCl ${fmt(C_HCL, 1)} M · ${fmt(T0_TH, 1)} °C`);
          const t = B.run ? Math.min(B.run.t, WINDOW) : -1;
          if (t >= 0) {
            const kqRef = trungHoa(C_NA_B4, V_NA_B4, C_HCL, V_HCL_B4, T0_TH, F_LOSS_FOAM);
            const kqExp = trungHoa(C_NA_B4, V_NA_B4, C_HCL, V_HCL_B4, T0_TH, F_LOSS_GLASS);
            if (B.run.done) {
              B.tag('ref', `Cốc xốp · đỉnh ${fmt(kqRef.tDinh, 1)} °C (ΔrH ${fmtDH(kqRef.dHDo)})`);
              B.tag('exp', `Cốc thuỷ tinh · đỉnh ${fmt(kqExp.tDinh, 1)} °C (ΔrH ${fmtDH(kqExp.dHDo)})`);
            } else {
              const tRef = nhietDoTai(kqRef, T0_TH, t);
              const tExp = nhietDoTai(kqExp, T0_TH, t);
              B.tag('ref', `Cốc xốp · ${fmt(tRef, 1)} °C`);
              B.tag('exp', `Cốc thuỷ tinh · ${fmt(tExp, 1)} °C`);
            }
          } else {
            B.tag(
              'ref',
              B.st.rotHCl4
                ? `Cốc xốp · NaOH + HCl · ${fmt(T0_TH, 1)} °C`
                : B.st.rotNa4
                  ? `Cốc xốp · ${V_NA_B4} mL NaOH ${fmt(C_NA_B4, 1)} M · ${fmt(T0_TH, 1)} °C`
                  : 'Cốc xốp · cách nhiệt',
            );
            B.tag(
              'exp',
              B.st.rotHCl4
                ? `Cốc thuỷ tinh · NaOH + HCl · ${fmt(T0_TH, 1)} °C`
                : B.st.rotNa4
                  ? `Cốc thuỷ tinh · ${V_NA_B4} mL NaOH ${fmt(C_NA_B4, 1)} M · ${fmt(T0_TH, 1)} °C`
                  : 'Cốc thuỷ tinh · thường',
            );
          }
        },
        frame(B, t) {
          const tNow = Math.min(t, WINDOW);
          const kqRef = trungHoa(C_NA_B4, V_NA_B4, C_HCL, V_HCL_B4, T0_TH, F_LOSS_FOAM);
          const kqExp = trungHoa(C_NA_B4, V_NA_B4, C_HCL, V_HCL_B4, T0_TH, F_LOSS_GLASS);
          B.temp('thRef', nhietDoTai(kqRef, T0_TH, tNow));
          B.temp('thExp', nhietDoTai(kqExp, T0_TH, tNow));
          B.vessel.exp.tint(MAU.ddTrong, TINT_DD.chay[0], { opacity: TINT_DD.chay[1] });

          const done = t >= WINDOW;
          setT(B, tNow, done);
          this.show(B);
          return { done };
        },
        row() {
          const kqRef = trungHoa(C_NA_B4, V_NA_B4, C_HCL, V_HCL_B4, T0_TH, F_LOSS_FOAM);
          const kqExp = trungHoa(C_NA_B4, V_NA_B4, C_HCL, V_HCL_B4, T0_TH, F_LOSS_GLASS);
          const t60Exp = nhietDoTai(kqExp, T0_TH, WINDOW);
          return {
            key: 'so_coc',
            level: {},
            t60Exp,
            items: [
              {
                key: 'xop',
                loaiCoc: 'Cốc xốp (cách nhiệt)',
                tDinh: `${fmt(kqRef.tDinh, 1)} °C`,
                dTDinh: `${fmtDT(kqRef.dT)} °C`,
                drHDo: `${fmtDH(kqRef.dHDo)} kJ/mol`,
                lechPct: `${fmt(kqRef.saiSo, 1)} %`,
              },
              {
                key: 'thuytinh',
                loaiCoc: 'Cốc thuỷ tinh (thường)',
                tDinh: `${fmt(kqExp.tDinh, 1)} °C`,
                dTDinh: `${fmtDT(kqExp.dT)} °C`,
                drHDo: `${fmtDH(kqExp.dHDo)} kJ/mol`,
                lechPct: `${fmtPct(kqExp.saiSo)} %`,
              },
            ],
          };
        },
        read(B) {
          const go = !!B.run;
          const tNow = go ? Math.min(B.run.t, WINDOW) : 0;
          const kqRef = go ? trungHoa(C_NA_B4, V_NA_B4, C_HCL, V_HCL_B4, T0_TH, F_LOSS_FOAM) : null;
          const kqExp = go ? trungHoa(C_NA_B4, V_NA_B4, C_HCL, V_HCL_B4, T0_TH, F_LOSS_GLASS) : null;
          const tRef = kqRef ? nhietDoTai(kqRef, T0_TH, tNow) : T0_TH;
          const tExp = kqExp ? nhietDoTai(kqExp, T0_TH, tNow) : T0_TH;
          return {
            label: 'Đồng hồ theo dõi hai cốc',
            big: fmt(tNow, 1),
            unit: 's',
            cells: [
              ['Cốc xốp', `${fmt(tRef, 1)} °C`],
              ['Cốc thuỷ tinh', `${fmt(tExp, 1)} °C`],
              ['Lệch ΔrH', go && B.run.done ? `${fmtPct(kqExp.saiSo)} %` : '—'],
            ],
          };
        },
      },
    },
  ],
};
