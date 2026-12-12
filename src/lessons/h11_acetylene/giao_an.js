/* Giáo án bài CHEM11-32: Điều chế và thử tính chất của acetylene (Hoá 11 · Kết nối tri thức · bài 16).
   Khai báo dữ liệu meta, steps, MIX và ba bàn thí nghiệm (dieu_che, suc_khi, dot) dùng chung cho bộ máy 2D và 3D.
   Mọi con số hoá học lấy từ model.js (nguồn đối chiếu ở facts.md). Chú thích chèn giữa dòng dùng cú pháp khối. */

import { fmt } from '../../shell/shell.js';
import { KE, SINK, WASH, WASTE, rinse, giaOng, hole, banLapBo } from '../../kit/khuon_ban.js';
import {
  M_DAT_DEN_CHUAN,
  THOI_GIAN_DUOI_KHI,
  THOI_GIAN_THAT_SAT,
  RANGE_V_SAT,
  WASTE_ML_LON,
  WASTE_ML_DOT,
  V_FUNNEL_NAP,
  V_CUSO4,
  C_CUSO4,
  CAP_FLASK,
  CAP_FUNNEL,
  CAP_WASHER,
  CAP_JAR,
  V_H2O_MOI_LUOT,
  TOC_DO_NHO,
  MAU,
  THUOC_THU,
  dieuChe,
  theTichTai,
  sucThuocThu,
  dotKhi,
  khoiLuongDatDenSat,
  datDuDoanV,
} from './model.js';

const STR_V_PHEU = `${fmt(V_FUNNEL_NAP, 1)} mL`;
const STR_C_CUSO4 = `${fmt(C_CUSO4, 2)} M`;
const STR_R_CHAM = fmt(TOC_DO_NHO.cham, 4);
const STR_R_NHANH = fmt(TOC_DO_NHO.nhanh, 4);
const STR_V_H2O = `${fmt(V_H2O_MOI_LUOT, 1)} mL`;

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const setDongHo = (B, t, chot = false) => {
  const now = typeof performance !== 'undefined' ? performance.now() : 0;
  if (!chot && B._tAt && now - B._tAt < 180) return;
  B._tAt = now;
  B.clock(t);
};

/* Bộ gốc kẹp bình cầu nhánh từ khuôn banLapBo, ánh xạ id theo bảng món của đề */
const boSinhKhi = ({ voiNhon = false, nang = 0 } = {}) =>
  banLapBo({ x: 0, flaskCap: CAP_FLASK, voiNhon, solid: 'carbide_lumps', bep: false, sinhHan: false, chiet: false }).map((it) =>
    it.kind === 'clamp'
      ? { ...it, id: 'clamp', opts: { y: 2.2 } }
      : { ...it, id: 'flask', at: nang > 0 ? [0, nang, 0.05] : [0, 0.05], tag: `Bình cầu · đất đèn ${fmt(M_DAT_DEN_CHUAN, 2)} g` },
  );

export const meta = {
  id: 'h11_acetylene',
  grade: 'Hoá 11',
  book: {
    code: 'CHEM11-32',
    series: 'Kết nối tri thức',
    chapter: 4,
    chapterTitle: 'Hydrocarbon',
    lesson: 16,
    lessonTitle: 'Hydrocarbon không no',
    pages: '99',
  },
  title: 'Acetylene: điều chế từ đất đèn và tính chất liên kết ba',
  equation: 'CaC₂ + 2H₂O → C₂H₂↑ + Ca(OH)₂',
  layout: 'full',
  chain: [
    ['Điều chế', 'CaC₂ + H₂O, rửa qua CuSO₄'],
    ['Liên kết π', 'mất màu Br₂ và KMnO₄'],
    ['H đầu mạch', 'kết tủa vàng C₂Ag₂'],
    ['92,3 % carbon', 'lửa vàng sáng, khói đen'],
  ],
  mainQuestion: 'Điều chế khí C₂H₂ sạch từ đất đèn cần lưu ý gì, và liên kết ba HC≡CH thể hiện những phản ứng đặc trưng nào với Br₂, KMnO₄, [Ag(NH₃)₂]OH và O₂?',
  disclaimer: 'Bản dựng thử, chưa có giáo viên duyệt. Thí nghiệm theo bài 16 Hoá 11 Kết nối tri thức (lấy qua mô tả của dự án, chưa đối chiếu sách in). Khối lượng đất đèn, thể tích, nồng độ dung dịch và tốc độ nhỏ nước do bài tự đặt từ phương trình hoá học để vừa dụng cụ và an toàn.',
};

export const steps = [
  {
    short: 'Xem cả phòng',
    bench: null,
    link: [0, 1, 2, 3],
    q: 'Từ vài mẩu đất đèn xám và nước cất, làm sao thu được khí C₂H₂ sạch và nhận ra ngay liên kết ba trong phân tử của nó?',
    todo: 'Kéo để xoay nhìn quanh phòng, hoặc chạm vào một bàn để tới gần xem dụng cụ trên bàn đó.',
  },
  {
    short: 'Điều chế C₂H₂',
    bench: 'dieu_che',
    link: 0,
    eq: 'CaC₂ + 2H₂O → C₂H₂↑ + Ca(OH)₂',
    cond: '0,32 g đất đèn (80 % CaC₂) + 2,0 mL H₂O ở 25 °C · rửa khí qua CuSO₄ 0,10 M · chỉ khác tốc độ nhỏ H₂O',
    cols: ['Tốc độ nhỏ H₂O', 'Thời gian sinh hết khí', 'Tốc độ khí TB', 'Thể tích C₂H₂ cuối'],
    q: 'Lắp bộ điều chế C₂H₂ theo thứ tự nào để khí sạch, và nhỏ H₂O nhanh gấp ba lần có thu được nhiều khí hơn không?',
    todo: 'Lắp phễu nhỏ giọt lên bình cầu, nối bình rửa CuSO₄ 0,10 M rồi nối bình thu khí. Chạy đủ hai lượt: Nhỏ chậm · 0,0125 mL/s và Nhỏ nhanh · 0,0375 mL/s (Làm lại giữa hai lượt).',
  },
  {
    short: 'Sục vào Br₂ · KMnO₄',
    bench: 'suc_khi',
    link: 1,
    eq: 'C₂H₂ + 2Br₂ → C₂H₂Br₄',
    cond: 'hai ống cùng 2,0 mL thuốc thử ở 25 °C · chỉ khác có sục khí C₂H₂ sạch hay không',
    cols: ['Thuốc thử (2,0 mL)', 'Ống đối chứng', 'Ống sục C₂H₂', 'Lượng sản phẩm tính'],
    q: 'Dẫn dòng khí C₂H₂ sạch sục vào nước Br₂ và dung dịch KMnO₄ ở 25 °C thì hiện tượng khác ống đối chứng thế nào?',
    todo: 'Lấy 2,0 mL thuốc thử vào hai ống rồi mở khoá nhỏ H₂O sục khí C₂H₂ qua ống thí nghiệm. Thực hiện đủ cả hai thuốc thử: Nước Br₂ 0,05 M và KMnO₄ 0,01 M.',
  },
  {
    short: 'Sục vào AgNO₃/NH₃',
    bench: 'suc_khi',
    link: 2,
    eq: 'C₂H₂ + 2[Ag(NH₃)₂]OH → C₂Ag₂↓ + 4NH₃ + 2H₂O',
    cond: 'hai ống cùng 2,0 mL [Ag(NH₃)₂]OH 0,05 M ở 25 °C · chỉ khác có sục khí C₂H₂ sạch hay không',
    cols: ['Mẫu thử (2,0 mL)', 'Ống đối chứng', 'Ống sục C₂H₂', 'Kết tủa C₂Ag₂ (mg)'],
    q: 'Sục khí C₂H₂ sạch vào dung dịch phức [Ag(NH₃)₂]OH không màu ở 25 °C thì xuất hiện dấu hiệu đặc trưng gì?',
    todo: 'Lấy 2,0 mL [Ag(NH₃)₂]OH 0,05 M vào ống đối chứng và ống thí nghiệm, sau đó mở khoá nhỏ H₂O sục khí C₂H₂ qua ống thí nghiệm và so sánh hai ống.',
  },
  {
    short: 'Đốt khí C₂H₂',
    bench: 'dot',
    link: 3,
    eq: '2C₂H₂ + 5O₂ → 4CO₂ + 2H₂O',
    cond: '0,32 g đất đèn + H₂O ở 25 °C · đuổi hết không khí khỏi bình trước khi đốt tia C₂H₂ ở đầu ống vuốt nhọn',
    cols: ['Trạng thái đuổi khí', '% khối lượng C', 'Màu ngọn lửa', 'Khói muội than'],
    q: 'Đốt tia khí C₂H₂ ở đầu ống dẫn vuốt nhọn trong không khí cần thao tác an toàn nào trước khi châm lửa, và ngọn lửa trông thế nào?',
    todo: 'Mở khoá nhỏ H₂O sinh khí, bấm chờ 2,5 s đuổi hết không khí khỏi bình, dùng đèn cồn châm lửa ở đầu ống vuốt nhọn quan sát, rồi khoá phễu và đậy nắp tắt đèn cồn.',
  },
  {
    short: 'Sát hạch',
    bench: 'dieu_che',
    link: [0, 1, 2, 3],
    eq: '',
    cond: 'mẫu đất đèn (80 % CaC₂) ở 25 °C, 1 bar · dự đoán thể tích C₂H₂ (sai số cho phép ±2,0 mL) rồi mở khoá thu khí kiểm chứng',
    cols: ['Đất đèn (80 % CaC₂)', 'V dự đoán (mL)', 'V thu được (mL)', 'Kết quả'],
    q: 'Từ khối lượng mẫu đất đèn (80 % CaC₂) trong bình cầu ở 25 °C, 1 bar, hãy dự đoán thể tích khí C₂H₂ thu được rồi chạy kiểm chứng.',
    todo: 'Tính thể tích C₂H₂ theo phương trình (sai số cho phép ±2,0 mL), đặt số mL trên thanh chọn rồi bấm mở khoá nhỏ H₂O thu khí.',
  },
];

export const MIX = {
  parts: [
    {
      name: 'Đặt vấn đề',
      sub: 'Quan sát ba bàn thí nghiệm với đất đèn',
      scenes: [{ n: 'Khám phá phòng thí nghiệm', steps: [0] }],
    },
    {
      name: 'Thiết lập thí nghiệm',
      sub: 'Lắp bộ điều chế và rửa sạch khí C₂H₂',
      scenes: [
        {
          steps: [1],
          n: 'Lắp bộ điều chế, rửa và thu khí C₂H₂',
          sub: 'Nhỏ chậm 0,0125 mL/s · Nhỏ nhanh 0,0375 mL/s',
          cot: ['b2_c1', 'b2_c2', 'b2_c3', 'b2_c4'],
        },
      ],
      sum: 'Nhỏ từ từ H₂O vào đất đèn và dẫn qua bình rửa CuSO₄ giúp thu dòng khí C₂H₂ sạch (giữ cả H₂S và PH₃), ổn định; tăng tốc độ nhỏ H₂O làm rút ngắn thời gian sinh hết khí nhưng không làm tăng tổng thể tích C₂H₂ thu được từ cùng một lượng CaC₂.',
    },
    {
      name: 'Tiến hành thí nghiệm',
      sub: 'Thử tính chất hoá học của khí C₂H₂ sạch',
      kind: 'rieng',
      chot: 'doc',
      scenes: [
        {
          steps: [2],
          n: 'Dẫn C₂H₂ qua nước Br₂ và dung dịch KMnO₄',
          sub: 'Nước Br₂ 0,05 M · KMnO₄ 0,01 M',
          cot: ['b3_c1', 'b3_c2', 'b3_c3', 'b3_c4'],
        },
        {
          steps: [3],
          n: 'Dẫn C₂H₂ qua dung dịch [Ag(NH₃)₂]OH',
          sub: 'Nhận biết H linh động ở liên kết ba đầu mạch',
          cot: ['b4_c1', 'b4_c2', 'b4_c3', 'b4_c4'],
        },
        {
          steps: [4],
          n: 'Đuổi không khí và đốt tia C₂H₂ ở đầu ống nhọn',
          sub: 'Ngọn lửa vàng sáng và khói đen muội than',
          cot: ['b5_c1', 'b5_c2', 'b5_c3', 'b5_c4'],
        },
      ],
      sum: 'Khí C₂H₂ làm mất màu nước Br₂, làm mất màu KMnO₄ tạo kết tủa nâu đen MnO₂, tạo kết tủa vàng C₂Ag₂ với [Ag(NH₃)₂]OH và cháy ở đầu ống vuốt nhọn sau khi đuổi hết không khí với ngọn lửa vàng sáng kèm khói đen.',
    },
    {
      name: 'Giải thích',
      sub: 'Cấu trúc mạch thẳng và liên kết ba C≡C',
      scenes: [
        {
          n: 'Liên kết π, H đầu mạch và hàm lượng carbon',
          id: 'vi-sao',
          giai: {
            buoc: 1,
            q: 'Vì sao phân tử HC≡CH vừa làm mất màu Br₂ và KMnO₄ giống alkene, vừa có thêm phản ứng tạo kết tủa vàng với [Ag(NH₃)₂]OH và cháy nhiều khói đen?',
            doc: [
              'Phân tử acetylene HC≡CH có cấu trúc mạch thẳng (góc liên kết 180°). Liên kết ba C≡C gồm 1 liên kết σ bền và 2 liên kết π kém bền nằm phía ngoài trục liên kết: hai liên kết π dễ đứt lần lượt để cộng tối đa 2 phân tử Br₂ (C₂H₂ + 2Br₂ → C₂H₂Br₄) và dễ bị dung dịch KMnO₄ oxi hoá ngay ở 25 °C theo phương trình 3C₂H₂ + 8KMnO₄ → 3K₂C₂O₄ + 8MnO₂↓ + 2KOH + 2H₂O.',
              'Do nguyên tử carbon mang liên kết ba có độ âm điện lớn hơn carbon mang liên kết đôi hay liên kết đơn, liên kết C–H trong nhóm –C≡CH phân cực mạnh hơn: nguyên tử H đầu mạch trở nên linh động, dễ bị thế bởi ion Ag⁺ trong phức [Ag(NH₃)₂]OH tạo kết tủa vàng C₂Ag₂↓. Khi điều chế từ đất đèn kĩ thuật, khí được dẫn qua dung dịch CuSO₄ để giữ sạch cả H₂S và PH₃ (trong khi NaOH chỉ giữ được H₂S chứ không giữ được PH₃), tránh làm nhiễu các thuốc thử trên.',
              'Tỉ lệ nguyên tử C : H = 1 : 1 khiến phần trăm khối lượng carbon trong C₂H₂ lên tới 92,3 % (cao hơn hẳn 74,9 % ở hydrocarbon no như CH₄ cháy lửa xanh nhạt không khói). Khi đốt C₂H₂ ngoài không khí thường, O₂ khuếch tán không đủ nhanh nên một phần C₂H₂ cháy không hoàn toàn tạo hạt muội than làm ngọn lửa vàng sáng và bốc khói đen.',
            ],
            luu: 'Mở tab Số liệu để đối chiếu thời gian sinh hết khí ở hai tốc độ nhỏ nước và kết quả của ba phép thử tính chất.',
          },
        },
      ],
      sum: 'Hai liên kết π kém bền gây phản ứng cộng và oxi hoá không hoàn toàn; liên kết C–H phân cực ở carbon liên kết ba gây phản ứng thế tạo kết tủa vàng; hàm lượng 92,3 % carbon gây ngọn lửa sáng và khói muội.',
    },
    {
      name: 'Vận dụng',
      sub: 'Dự đoán thể tích C₂H₂ rồi thu khí kiểm chứng',
      scenes: [
        {
          steps: [5],
          n: 'Dự đoán và thu thể tích C₂H₂ theo lượng đất đèn',
          sub: 'Tính theo 80 % CaC₂ ở 25 °C, 1 bar (sai số ±2,0 mL)',
          cot: ['b6_c1', 'b6_c2', 'b6_c3', 'b6_c4'],
        },
      ],
      sum: 'Từ hàm lượng 80 % CaC₂ và tỉ lệ mol 1 : 1 của phản ứng CaC₂ + 2H₂O → C₂H₂↑ + Ca(OH)₂, tính và kiểm chứng được chính xác thể tích C₂H₂ thu được trên bộ sinh khí.',
    },
  ],
  tu: [
    [
      'Đất đèn (CaC₂)',
      'Chất rắn xám nâu điều chế công nghiệp từ vôi sống và than cốc, thành phần chính là calcium carbide CaC₂ (mẫu trong bài chứa 80 % CaC₂); gặp H₂O sinh ngay khí C₂H₂, còn vết tạp chất sulfide và phosphide sinh H₂S, PH₃ được giữ lại ở bình rửa CuSO₄.',
    ],
    [
      'Liên kết ba C≡C (1σ + 2π)',
      'Liên kết giữa hai nguyên tử carbon trong alkyne gồm một liên kết σ bền ở trục và hai liên kết π kém bền dễ đứt trong phản ứng cộng và oxi hoá không hoàn toàn.',
    ],
    [
      'Thuốc thử [Ag(NH₃)₂]OH (AgNO₃/NH₃)',
      'Dung dịch phức bạc-ammonia trong suốt pha ngay trước khi dùng từ dung dịch AgNO₃ và NH₃ dư (không để lâu); dùng nhận biết liên kết ba đầu mạch –C≡CH nhờ tạo kết tủa vàng.',
    ],
  ],
  tongKet:
    'Acetylene (HC≡CH) được điều chế trong phòng thí nghiệm từ đất đèn (CaC₂) với H₂O và rửa sạch tạp chất H₂S, PH₃ qua dung dịch CuSO₄. Cấu trúc mạch thẳng mang liên kết ba C≡C (1σ + 2π) và nguyên tử H đầu mạch linh động quyết định trọn bộ tính chất của C₂H₂: cộng Br₂ tối đa tỉ lệ 1 : 2, làm mất màu KMnO₄ tạo MnO₂↓, thế Ag⁺ trong [Ag(NH₃)₂]OH tạo kết tủa vàng C₂Ag₂↓, và cháy toả nhiều nhiệt với ngọn lửa vàng sáng kèm khói đen khi thiếu O₂.',
};

/* Khối lượng đất đèn hiện tại trên bàn dieu_che: bước 2 dùng 0,32 g, bước 6 dùng theo seed */
export const mDatDenBan = (B) => (B.opts && B.opts.step === 5 ? khoiLuongDatDenSat(B.opts.seed || B.data.seed || 1) : M_DAT_DEN_CHUAN);

/* Thuốc thử đang dùng trên bàn suc_khi: bước 4 cố định Ag, bước 3 theo lựa chọn */
export const loaiThuocThuBan = (B) => (B.opts && B.opts.step === 3 ? 'Ag' : B.level.thuocThu || 'Br2');

export const lab = {
  id: 'h11_acetylene',
  grade: 'Hoá 11',
  title: meta.title,
  mode3d: {
    room: true,
    overview: { target: [0, 2.2, 0], w: 24.0, h: 15.0, el: 22, az: 0, fov: 38, maxDist: 70, cy: 0.5 },
    props: [
      { kind: 'stool', at: [-5.2, -2.5] },
      { kind: 'stool', at: [5.2, -2.5] },
      { kind: 'trolley', at: [12.5, -8.5], ry: -0.5 },
    ],
  },
  benches: [
    /* ---------- Bàn 1 · dieu_che: bước 2 (lắp bộ điều chế, khảo sát tốc độ nhỏ H₂O) và bước 6 (Sát hạch dự đoán V(C₂H₂)) ---------- */
    {
      id: 'dieu_che',
      name: 'Bàn 1 · Điều chế và thu khí C₂H₂',
      short: 'Điều chế C₂H₂',
      color: '#0e7490',
      at: [-8.5, -4.5],
      ref: { tocDo: 'cham', vDuDoan: RANGE_V_SAT.def },
      closeup: true,
      closeupHold: 1.2,
      eq: 'CaC₂ + 2H₂O → C₂H₂↑ + Ca(OH)₂',
      cond: steps[1].cond,
      text: 'Bình cầu nhánh chứa đất đèn (80 % CaC₂), lắp phễu nhỏ giọt H₂O trên cổ, dẫn khí qua bình rửa CuSO₄ 0,10 M giữ H₂S và PH₃ rồi thu vào bình 200 mL.',
      note: 'C₂H₂ rất dễ cháy nổ; đất đèn có tạp chất sinh khí độc (H₂S, PH₃): chỉ dùng lượng nhỏ ở nơi thông gió tốt, xa nguồn lửa và dẫn khí qua bình rửa CuSO₄ để giữ H₂S, PH₃.',
      view: { target: [0.2, 1.35, 0.25], w: 8.2, h: 3.4, el: 24, az: -4 },
      pipes: [
        ['flask', 'washer'],
        ['washer', 'jar'],
      ],
      items: [
        ...boSinhKhi({ nang: 0.28 }),
        {
          id: 'funnel',
          kind: 'dropfunnel',
          at: [-1.6, 1.35],
          opts: { cap: CAP_FUNNEL, fill: V_FUNNEL_NAP / CAP_FUNNEL },
          tag: `Phễu H₂O ${STR_V_PHEU} · chưa lắp`,
          lop: 'truoc',
        },
        {
          id: 'washer',
          kind: 'gaswash',
          at: [-0.5, 1.35],
          opts: { cap: CAP_WASHER, fill: V_CUSO4 / CAP_WASHER, color: MAU.cuso4 },
          tag: 'Bình rửa CuSO₄ · chưa lắp',
          lop: 'truoc',
        },
        {
          id: 'jar',
          kind: 'gasjar',
          at: [0.6, 1.35],
          opts: { khi: 'C2H2', cap: CAP_JAR },
          tag: 'Bình thu khí · chưa lắp',
          lop: 'truoc',
        },
        { id: 'timer', kind: 'timer', at: [1.5, 1.25], tag: 'Đồng hồ', lop: 'truoc', tram: 'bo' },
        SINK,
        WASH,
        WASTE,
      ],
      init(B) {
        const laSat = B.opts && B.opts.step === 5;
        B.data.seed = laSat ? B.opts.seed || 1 : null;
        B.data.khoa = false;
        B.data.satDat = false;
        B.vessel.flask.solid(1);
        B.switch('funnel', false);
        B.fizz('washer', 0);
        B.flow(0);
        B.gas('jar', 0);
        if (B.khi) B.khi('jar', 0);
        B.clock(0);
        B.canhBao(null);
        if (laSat) {
          B.lap07 = { funnel: 'flask', washer: 'flask', jar: 'washer' };
          if (B.datHo07) B.datHo07(false);
          B.pipe('flask', 'washer', true);
          B.pipe('washer', 'jar', true);
        } else {
          B.pipe('flask', 'washer', false);
          B.pipe('washer', 'jar', false);
        }
        this.chem.show(B);
      },
      steps: [
        {
          id: 'lapPheu',
          role: 'prepare',
          verb: 'assemble',
          item: 'funnel',
          to: 'flask',
          label: 'Lắp phễu nhỏ giọt H₂O lên cổ bình cầu đất đèn',
          apply(B) {
            B.d.chem.show(B);
          },
        },
        {
          id: 'lapRua',
          role: 'prepare',
          verb: 'assemble',
          item: 'washer',
          to: 'flask',
          needs: ['lapPheu'],
          label: 'Nối bình rửa khí CuSO₄ 0,10 M vào nhánh bình cầu',
          apply(B) {
            B.pipe('flask', 'washer', true);
            B.d.chem.show(B);
          },
        },
        {
          id: 'lapThu',
          role: 'prepare',
          verb: 'assemble',
          item: 'jar',
          to: 'washer',
          needs: ['lapRua'],
          label: 'Nối bình thu khí 200 mL vào đầu ra bình rửa khí',
          apply(B) {
            B.pipe('washer', 'jar', true);
            B.d.chem.show(B);
          },
        },
        {
          id: 'chonTocDo',
          role: 'choose',
          var: 'tocDo',
          repeat: true,
          until: 'nhoNuoc',
          needs: ['lapThu'],
          verb: 'press',
          item: 'funnel',
          label: 'Chỉnh mức mở khoá phễu nhỏ giọt H₂O',
          options: [
            { v: 'cham', label: `Nhỏ chậm · ${STR_R_CHAM} mL/s` },
            { v: 'nhanh', label: `Nhỏ nhanh · ${STR_R_NHANH} mL/s` },
          ],
          apply(B) {
            B.d.chem.show(B);
          },
        },
        {
          id: 'nhoNuoc',
          role: 'start',
          verb: 'drip',
          item: 'funnel',
          into: ['flask'],
          items: ['funnel', 'washer', 'jar'],
          ring: ['funnel'],
          ml: V_H2O_MOI_LUOT,
          needs: ['lapThu'],
          label: `Mở khoá nhỏ ${STR_V_H2O} H₂O vào đất đèn thu khí C₂H₂`,
          apply(B) {
            B.switch('funnel', true);
            if ((B.level.tocDo || 'cham') === 'nhanh') {
              B.canhBao('Nhỏ H₂O quá nhanh: CaC₂ phản ứng mãnh liệt, toả nhiệt mạnh và khí C₂H₂ thoát dồn dập!');
            }
          },
        },
        {
          id: 'chonTheTich',
          role: 'choose',
          var: 'vDuDoan',
          repeat: true,
          until: 'chayKiemChung',
          verb: 'none',
          range: RANGE_V_SAT,
          label: 'Đặt thể tích khí C₂H₂ dự đoán thu được từ mẫu đất đèn',
          guard: (B) => (B.data.khoa ? 'Chưa đúng. Bấm Làm lại để thử đề mới.' : null),
          apply(B) {
            B.d.chem.show(B);
          },
        },
        {
          id: 'chayKiemChung',
          role: 'start',
          verb: 'drip',
          item: 'funnel',
          into: ['flask'],
          items: ['funnel', 'washer', 'jar'],
          ring: ['funnel'],
          ml: V_H2O_MOI_LUOT,
          needs: ['chonTheTich'],
          label: `Mở khoá nhỏ ${STR_V_H2O} H₂O thu khí C₂H₂ và kiểm chứng dự đoán`,
          guard: (B) => (B.data.khoa ? 'Chưa đúng. Bấm Làm lại để thử đề mới.' : null),
          apply(B) {
            B.switch('funnel', true);
          },
        },
      ],
      rinse: rinse(WASTE_ML_LON),
      cols: steps[1].cols,
      chem: {
        dcOf(B) {
          const laSat = B.opts && B.opts.step === 5;
          return dieuChe(laSat ? 'cham' : B.level.tocDo || 'cham', mDatDenBan(B));
        },
        speed(B) {
          const dc = this.dcOf(B);
          return B.opts && B.opts.step === 5 ? dc.thoiGian / THOI_GIAN_THAT_SAT : dc.speed;
        },
        marks(B) {
          const laSat = B.opts && B.opts.step === 5;
          if (laSat) return [];
          const dc = this.dcOf(B);
          return [
            {
              tag: 'jar',
              ring: 'jar',
              at: dc.thoiGian * 0.995,
              say: `Đã sinh hết CaC₂: bình thu nhận đủ ${fmt(dc.vC2H2, 1)} mL C₂H₂ sạch sau ${fmt(dc.thoiGian, 1)} s.`,
            },
          ];
        },
        show(B) {
          const laSat = B.opts && B.opts.step === 5;
          const m = mDatDenBan(B);
          const dc = this.dcOf(B);
          const dangChay = !!B.run && !B.run.done;
          const daXong = !!(B.run && B.run.done);
          const st = B.run ? theTichTai(B.run.t, dc.tocDo, m) : null;

          B.tag(
            'flask',
            daXong
              ? 'Bình cầu · Ca(OH)₂ đục trắng'
              : dangChay
                ? `Bình cầu · đang sủi C₂H₂`
                : `Bình cầu · đất đèn ${fmt(m, 2)} g`,
          );

          if (laSat) {
            B.tag('funnel', daXong ? `Phễu H₂O · còn ${fmt(dc.vFunnelCon, 1)} mL` : dangChay ? 'Phễu H₂O · đang nhỏ' : `Phễu H₂O ${STR_V_PHEU} · đang khoá`);
            B.tag('washer', `Bình rửa · CuSO₄ ${STR_C_CUSO4}`);
            if (!B.run) B.tag('jar', `Bình thu ${CAP_JAR} mL · trống`);
            else if (!daXong) B.tag('jar', 'Bình thu · đang thu khí C₂H₂');
            else if (B.data.satDat) B.tag('jar', `Bình thu · ${fmt(dc.vC2H2, 1)} mL C₂H₂ sạch`);
            else B.tag('jar', 'Bình thu · lệch dự đoán');
            return;
          }

          B.tag(
            'funnel',
            !B.lap07?.funnel
              ? `Phễu H₂O ${STR_V_PHEU} · chưa lắp`
              : daXong
                ? `Phễu H₂O · còn ${fmt(dc.vFunnelCon, 1)} mL`
                : dangChay
                  ? 'Phễu H₂O · đang nhỏ'
                  : B.st.chonTocDo
                    ? `Phễu H₂O · ${dc.tocDo === 'nhanh' ? STR_R_NHANH : STR_R_CHAM} mL/s`
                    : `Phễu H₂O ${STR_V_PHEU} · đang khoá`,
          );
          B.tag('washer', B.lap07?.washer ? `Bình rửa · CuSO₄ ${STR_C_CUSO4}` : 'Bình rửa CuSO₄ · chưa lắp');
          B.tag(
            'jar',
            !B.lap07?.jar
              ? 'Bình thu khí · chưa lắp'
              : daXong
                ? `Bình thu · ${fmt(dc.vC2H2, 1)} mL C₂H₂ sạch`
                : st
                  ? `Bình thu · ${fmt(st.vKhi, 1)} mL C₂H₂`
                  : 'Bình thu · 0,0 mL C₂H₂',
          );
        },
        frame(B, t) {
          const laSat = B.opts && B.opts.step === 5;
          const m = mDatDenBan(B);
          const dc = this.dcOf(B);
          const st = theTichTai(t, dc.tocDo, m);
          const vf = B.vessel.flask;
          vf.setFill(0.06 + 0.14 * st.phan);
          vf.tint(MAU.caoh2, 0.3 + 0.65 * st.phan, { opacity: 0.8, rough: 0.65 });
          vf.solid(st.xong ? 0 : Math.max(0.05, st.conRan));
          vf.bubbles = st.xong ? 0 : dc.fizz;

          const mucBot = st.xong ? 0 : dc.tocDo === 'nhanh' ? 0.85 : 0.45;
          B.fizz('washer', mucBot);
          B.flow(mucBot, MAU.khiC2H2);
          B.switch('funnel', !st.xong);
          B.gas('jar', st.vKhi);
          if (B.khi) B.khi('jar', clamp01(st.vKhi / CAP_JAR), MAU.khiC2H2);
          setDongHo(B, Math.min(t, dc.thoiGian), st.xong);
          if (st.xong && laSat && B.data.daCham == null) {
            const vDuDoan = B.level.vDuDoan ?? RANGE_V_SAT.def;
            const ok = datDuDoanV(vDuDoan, m);
            B.data.daCham = true;
            B.data.satDat = ok;
            B.data.khoa = !ok;
          }
          this.show(B);
          return { done: st.xong };
        },
        row(B) {
          const laSat = B.opts && B.opts.step === 5;
          const m = mDatDenBan(B);
          const dc = this.dcOf(B);
          if (laSat) {
            const vDuDoan = B.level.vDuDoan ?? RANGE_V_SAT.def;
            const dat = !!B.data.satDat;
            return {
              key: `sat_${m}_${vDuDoan}`,
              level: { ...B.level },
              dat,
              m,
              nCaC2: dc.nCaC2,
              vDuDoan,
              vThuc: dat ? dc.vC2H2 : null,
              cond: `${fmt(m, 2)} g`,
              exp: `${fmt(vDuDoan, 0)} mL`,
              ref: dat ? `${fmt(dc.vC2H2, 1)} mL` : '—',
              ratio: dat ? 'Đạt' : 'Chưa đúng',
            };
          }
          const tenMuc = dc.tocDo === 'nhanh' ? `Nhỏ nhanh · ${STR_R_NHANH} mL/s` : `Nhỏ chậm · ${STR_R_CHAM} mL/s`;
          return {
            key: dc.tocDo,
            level: { ...B.level, tocDo: dc.tocDo },
            tocDo: dc.tocDo,
            thoiGian: dc.thoiGian,
            tocDoTb: dc.tocDoTb,
            vCuoi: dc.vC2H2,
            cond: tenMuc,
            exp: `${fmt(dc.thoiGian, 1)} s`,
            ref: `${fmt(dc.tocDoTb, 2)} mL/s`,
            ratio: `${fmt(dc.vC2H2, 1)} mL`,
          };
        },
        read(B) {
          const laSat = B.opts && B.opts.step === 5;
          const m = mDatDenBan(B);
          const dc = this.dcOf(B);
          const t = B.run ? Math.min(B.run.t, dc.thoiGian) : 0;
          const st = B.run ? theTichTai(t, dc.tocDo, m) : { vKhi: 0, xong: false };
          if (laSat) {
            const vDuDoan = B.st.chonTheTich ? `${fmt(B.level.vDuDoan, 0)} mL` : `${fmt(RANGE_V_SAT.def, 0)} mL`;
            const hienV = B.run && B.run.done ? (B.data.satDat ? fmt(dc.vC2H2, 1) : 'lệch') : B.run ? 'đang thu…' : '0,0';
            return {
              label: 'Sát hạch thể tích khí C₂H₂ thu được',
              big: hienV,
              unit: B.run && B.run.done && !B.data.satDat ? '' : B.run && !B.run.done ? '' : 'mL',
              cells: [
                ['Mẫu đất đèn', `${fmt(m, 2)} g (80 %)`],
                ['V dự đoán', vDuDoan],
                ['Trạng thái', B.run && B.run.done ? (B.data.satDat ? 'Đạt (±2,0 mL)' : 'Chưa đúng') : 'Chờ kiểm chứng'],
              ],
            };
          }
          return {
            label: 'Thể tích khí C₂H₂ sạch trong bình thu',
            big: fmt(st.vKhi, 1),
            unit: 'mL',
            cells: [
              ['Đồng hồ', `${fmt(t, 1)} s`],
              ['Tốc độ nhỏ H₂O', `${dc.tocDo === 'nhanh' ? STR_R_NHANH : STR_R_CHAM} mL/s`],
              ['Tốc độ khí TB', B.run && B.run.done ? `${fmt(dc.tocDoTb, 2)} mL/s` : '–'],
            ],
          };
        },
      },
    },

    /* ---------- Bàn 2 · suc_khi: bước 3 (Br₂, KMnO₄) và bước 4 ([Ag(NH₃)₂]OH) ---------- */
    {
      id: 'suc_khi',
      name: 'Bàn 2 · Sục khí C₂H₂ vào thuốc thử',
      short: 'Sục thuốc thử',
      color: '#7c3aed',
      at: [0, -5.8],
      ref: { thuocThu: 'Br2' },
      closeup: true,
      closeupHold: 1.2,
      eq: 'C₂H₂ + 2Br₂ → C₂H₂Br₄',
      cond: steps[2].cond,
      text: 'Bộ sinh khí đất đèn + H₂O nối sẵn bình rửa CuSO₄ 0,10 M dẫn C₂H₂ sạch sục vào ống thí nghiệm; ống đối chứng cùng lượng thuốc thử không sục khí.',
      note: 'C₂H₂ rất dễ cháy nổ; hơi Br₂ độc và gây bỏng; kết tủa C₂Ag₂ khi khô dễ nổ khi va chạm nên phải giữ ẩm và thu gom riêng vào cốc thải; thuốc thử [Ag(NH₃)₂]OH pha ngay trước khi dùng, không để lâu; làm lượng nhỏ, thông gió.',
      view: { target: [0.3, 1.35, 0.25], w: 8.6, h: 3.5, el: 24, az: 3 },
      pipes: [
        ['flask', 'washer'],
        ['washer', 'tExp'],
      ],
      items: [
        KE,
        ...boSinhKhi(),
        {
          id: 'funnel',
          kind: 'dropfunnel',
          at: [0, 1.98, 0.05],
          opts: { cap: CAP_FUNNEL, fill: V_FUNNEL_NAP / CAP_FUNNEL },
          tag: `Phễu H₂O ${STR_V_PHEU} · đang khoá`,
          lop: 'giua',
          tram: 'bo',
        },
        {
          id: 'washer',
          kind: 'gaswash',
          at: [1.0, 0.05],
          opts: { cap: CAP_WASHER, fill: V_CUSO4 / CAP_WASHER, color: MAU.cuso4 },
          tag: `Bình rửa · CuSO₄ ${STR_C_CUSO4}`,
          lop: 'giua',
          tram: 'bo',
        },
        giaOng('bo', 2.0),
        { id: 'tRef', kind: 'tube', at: hole(2.0, 1), tag: 'Đối chứng · ống rỗng', lop: 'giua', tram: 'bo' },
        { id: 'tExp', kind: 'tube', at: hole(2.0, 3), tag: 'Thí nghiệm · ống rỗng', lop: 'giua', tram: 'bo' },
        {
          id: 'br2',
          kind: 'dropper',
          at: [-2.4, -0.85],
          opts: { title: 'Br₂', sub: '0,05 M', name: 'Bromine water', pip: true },
          tag: 'Nước Br₂ 0,05 M',
          lop: 'sau',
          tram: 'thu',
          show: (B) => !B.opts || B.opts.step !== 3,
        },
        {
          id: 'kmno4',
          kind: 'dropper',
          at: [-1.5, -0.85],
          opts: { title: 'KMnO₄', sub: '0,01 M', name: 'Potassium permanganate', pip: true },
          tag: 'KMnO₄ 0,01 M',
          lop: 'sau',
          tram: 'thu',
          show: (B) => !B.opts || B.opts.step !== 3,
        },
        {
          id: 'tol',
          kind: 'dropper',
          at: [-2.0, -0.85],
          opts: { title: '[Ag(NH₃)₂]OH', sub: '0,05 M', name: 'Silver-ammonia complex', pip: true },
          tag: '[Ag(NH₃)₂]OH 0,05 M',
          lop: 'sau',
          tram: 'thu',
          show: (B) => !!(B.opts && B.opts.step === 3),
        },
        SINK,
        WASH,
        WASTE,
      ],
      init(B) {
        B.vessel.flask.solid(1);
        B.vessel.tRef.clear();
        B.vessel.tRef.setFill(0);
        B.vessel.tExp.clear();
        B.vessel.tExp.setFill(0);
        B.switch('funnel', false);
        B.fizz('washer', 0);
        B.flow(0);
        B.pipe('flask', 'washer', true);
        B.pipe('washer', 'tExp', true);
        this.chem.show(B);
      },
      steps: [
        {
          id: 'chonThuocThu3',
          role: 'choose',
          var: 'thuocThu',
          repeat: true,
          verb: 'none',
          label: 'Chọn dung dịch thuốc thử cho hai ống',
          guard: (B) => (B.st.layBr2 || B.st.layKmno4 ? 'Hai ống đã có thuốc thử: bấm Làm lại để thử thuốc thử kia.' : null),
          options: [
            { v: 'Br2', label: 'Nước Br₂ 0,05 M', off: (B) => !!(B.st.layBr2 || B.st.layKmno4) },
            { v: 'KMnO4', label: 'KMnO₄ 0,01 M', off: (B) => !!(B.st.layBr2 || B.st.layKmno4) },
          ],
          apply(B) {
            B.d.chem.show(B);
          },
        },
        {
          id: 'layBr2',
          role: 'prepare',
          optional: true,
          needs: ['chonThuocThu3'],
          due: (B) => (!B.opts || B.opts.step === 2) && !!B.st.chonThuocThu3 && (B.level.thuocThu || 'Br2') === 'Br2' && !B.st.layBr2 && !B.st.layKmno4,
          guard: (B) => ((B.level.thuocThu || 'Br2') !== 'Br2' ? 'Đang chọn KMnO₄ 0,01 M: hãy lấy KMnO₄ 0,01 M.' : B.st.layKmno4 ? 'Hai ống đã có thuốc thử.' : null),
          verb: 'drip',
          item: 'br2',
          into: ['tRef', 'tExp'],
          ml: THUOC_THU.Br2.theTichMl,
          drawMl: 1,
          drop: MAU.br2,
          label: `Lấy ${fmt(THUOC_THU.Br2.theTichMl, 1)} mL nước Br₂ ${fmt(THUOC_THU.Br2.nongDo, 2)} M bằng ống hút vào hai ống`,
          during(B) {
            [B.vessel.tRef, B.vessel.tExp].forEach((v) => {
              if (v.fill > 0.005) v.look(MAU.br2, 0.72);
            });
          },
          apply(B) {
            [B.vessel.tRef, B.vessel.tExp].forEach((v) => {
              v.mL(THUOC_THU.Br2.theTichMl);
              v.look(MAU.br2, 0.72);
            });
            B.d.chem.show(B);
          },
        },
        {
          id: 'layKmno4',
          role: 'prepare',
          optional: true,
          needs: ['chonThuocThu3'],
          due: (B) => (!B.opts || B.opts.step === 2) && !!B.st.chonThuocThu3 && B.level.thuocThu === 'KMnO4' && !B.st.layBr2 && !B.st.layKmno4,
          guard: (B) => (B.level.thuocThu !== 'KMnO4' ? 'Đang chọn Nước Br₂ 0,05 M: hãy lấy Nước Br₂ 0,05 M.' : B.st.layBr2 ? 'Hai ống đã có thuốc thử.' : null),
          verb: 'drip',
          item: 'kmno4',
          into: ['tRef', 'tExp'],
          ml: THUOC_THU.KMnO4.theTichMl,
          drawMl: 1,
          drop: MAU.kmno4,
          label: `Lấy ${fmt(THUOC_THU.KMnO4.theTichMl, 1)} mL KMnO₄ ${fmt(THUOC_THU.KMnO4.nongDo, 2)} M bằng ống hút vào hai ống`,
          during(B) {
            [B.vessel.tRef, B.vessel.tExp].forEach((v) => {
              if (v.fill > 0.005) v.look(MAU.kmno4, 0.78);
            });
          },
          apply(B) {
            [B.vessel.tRef, B.vessel.tExp].forEach((v) => {
              v.mL(THUOC_THU.KMnO4.theTichMl);
              v.look(MAU.kmno4, 0.78);
            });
            B.d.chem.show(B);
          },
        },
        {
          id: 'sucKhi3',
          role: 'start',
          needs: ['chonThuocThu3'],
          guard: (B) => (!B.st.layBr2 && !B.st.layKmno4 ? `Dùng ống hút lấy ${fmt(THUOC_THU.Br2.theTichMl, 1)} mL thuốc thử vào hai ống trước khi sục khí C₂H₂.` : null),
          verb: 'drip',
          item: 'funnel',
          into: ['flask'],
          items: ['funnel', 'washer', 'tRef', 'tExp'],
          ring: ['funnel'],
          ml: V_H2O_MOI_LUOT,
          label: `Mở khoá nhỏ ${STR_V_H2O} H₂O sục khí C₂H₂ sạch qua ống thí nghiệm`,
          apply(B) {
            B.switch('funnel', true);
          },
        },
        {
          id: 'layTol4',
          role: 'prepare',
          verb: 'drip',
          item: 'tol',
          into: ['tRef', 'tExp'],
          ml: THUOC_THU.Ag.theTichMl,
          drawMl: 1,
          drop: MAU.nuoc,
          label: `Lấy ${fmt(THUOC_THU.Ag.theTichMl, 1)} mL [Ag(NH₃)₂]OH ${fmt(THUOC_THU.Ag.nongDo, 2)} M bằng ống hút vào hai ống`,
          during(B) {
            [B.vessel.tRef, B.vessel.tExp].forEach((v) => {
              if (v.fill > 0.005) v.look(MAU.nuoc, 0.4);
            });
          },
          apply(B) {
            [B.vessel.tRef, B.vessel.tExp].forEach((v) => {
              v.mL(THUOC_THU.Ag.theTichMl);
              v.look(MAU.nuoc, 0.4);
            });
            B.d.chem.show(B);
          },
        },
        {
          id: 'sucKhi4',
          role: 'start',
          needs: ['layTol4'],
          verb: 'drip',
          item: 'funnel',
          into: ['flask'],
          items: ['funnel', 'washer', 'tRef', 'tExp'],
          ring: ['funnel'],
          ml: V_H2O_MOI_LUOT,
          label: `Mở khoá nhỏ ${STR_V_H2O} H₂O sục khí C₂H₂ sạch qua ống thí nghiệm`,
          apply(B) {
            B.switch('funnel', true);
          },
        },
      ],
      rinse: rinse(WASTE_ML_LON),
      cols: steps[2].cols,
      chem: {
        speed: () => dieuChe('cham').speed,
        marks(B) {
          const tt = sucThuocThu(loaiThuocThuBan(B));
          return [
            {
              tag: 'tExp',
              ring: 'tExp',
              at: tt.dc.thoiGian * 0.995,
              say:
                tt.ma === 'Br2'
                  ? 'Ống thí nghiệm: nước Br₂ mất màu cam hoàn toàn; ống đối chứng giữ màu cam.'
                  : tt.ma === 'KMnO4'
                    ? `Ống thí nghiệm: mất màu tím và lắng ${fmt(tt.mgKetTua, 2)} mg kết tủa nâu đen MnO₂↓.`
                    : `Ống thí nghiệm: xuất hiện ngay ${fmt(tt.mgKetTua, 2)} mg kết tủa màu vàng C₂Ag₂↓.`,
            },
          ];
        },
        show(B) {
          const loai = loaiThuocThuBan(B);
          const tt = sucThuocThu(loai);
          const daLay = !!(B.st.layBr2 || B.st.layKmno4 || B.st.layTol4);
          const dangChay = !!B.run && !B.run.done;
          const daXong = !!(B.run && B.run.done);

          /* Giữ màu dung dịch tĩnh khi quay lại bàn (applyFade gọi show) */
          if (daLay && !B.run) {
            const mau = loai === 'Br2' ? MAU.br2 : loai === 'KMnO4' ? MAU.kmno4 : MAU.nuoc;
            const op = loai === 'Ag' ? 0.4 : 0.75;
            [B.vessel.tRef, B.vessel.tExp].forEach((v) => {
              v.mL(tt.theTichMl);
              v.look(mau, op);
            });
          } else if (daXong) {
            B.vessel.tRef.mL(tt.theTichMl);
            B.vessel.tRef.look(tt.mauDau, loai === 'Ag' ? 0.4 : 0.75);
            B.vessel.tExp.mL(tt.theTichMl);
            B.vessel.tExp.look(MAU.nuoc, 0.4);
            if (tt.mauKetTua) B.vessel.tExp.ppt(loai === 'Ag' ? 0.62 : 0.45, tt.mauKetTua);
          }

          B.tag('flask', daXong ? 'Bình cầu · Ca(OH)₂ đục trắng' : dangChay ? 'Bình cầu · đang sinh C₂H₂' : `Bình cầu · đất đèn ${fmt(M_DAT_DEN_CHUAN, 2)} g`);
          B.tag('funnel', daXong ? `Phễu H₂O · còn ${fmt(tt.dc.vFunnelCon, 1)} mL` : dangChay ? 'Phễu H₂O · đang nhỏ' : `Phễu H₂O ${STR_V_PHEU} · đang khoá`);
          B.tag('washer', `Bình rửa · CuSO₄ ${STR_C_CUSO4}`);

          if (!daLay) {
            B.tag('tRef', 'Đối chứng · ống rỗng');
            B.tag('tExp', 'Thí nghiệm · ống rỗng');
            return;
          }
          if (daXong) {
            B.tag('tRef', tt.chipRefXong);
            B.tag('tExp', tt.chipExpXong);
            return;
          }
          const nhanNgan = loai === 'Br2' ? `Br₂ ${fmt(tt.nongDo, 2)} M` : loai === 'KMnO4' ? `KMnO₄ ${fmt(tt.nongDo, 2)} M` : '[Ag(NH₃)₂]OH';
          const vStr = `${fmt(tt.theTichMl, 1)} mL`;
          B.tag('tRef', `Đối chứng · ${vStr} ${nhanNgan}`);
          B.tag('tExp', dangChay ? 'Thí nghiệm · đang sục C₂H₂' : `Thí nghiệm · ${vStr} ${nhanNgan}`);
        },
        frame(B, t) {
          const loai = loaiThuocThuBan(B);
          const tt = sucThuocThu(loai);
          const st = theTichTai(t, 'cham', M_DAT_DEN_CHUAN);
          const p = clamp01(st.phan * 1.15);

          const vf = B.vessel.flask;
          vf.setFill(0.06 + 0.14 * st.phan);
          vf.tint(MAU.caoh2, 0.3 + 0.65 * st.phan, { opacity: 0.8, rough: 0.65 });
          vf.solid(st.xong ? 0 : Math.max(0.05, st.conRan));
          vf.bubbles = st.xong ? 0 : 0.45;

          const mucBot = st.xong ? 0 : 0.48;
          B.fizz('washer', mucBot);
          B.flow(mucBot, MAU.khiC2H2);
          B.switch('funnel', !st.xong);

          const ve = B.vessel.tExp;
          ve.mL(tt.theTichMl);
          ve.bubbles = mucBot;
          if (loai === 'Br2') {
            ve.look(MAU.br2, 0.72 * (1 - 0.55 * p));
            if (p > 0.02) ve.tint(MAU.br2, 1 - p, { opacity: 0.4 + 0.32 * (1 - p) });
          } else if (loai === 'KMnO4') {
            ve.tint(MAU.kmno4, 1 - p, { opacity: 0.4 + 0.38 * (1 - p) });
            ve.ppt(0.45 * p, MAU.mno2);
          } else {
            ve.look(MAU.nuoc, 0.4);
            ve.ppt(0.62 * clamp01(st.phan * 1.35), MAU.c2ag2);
          }
          this.show(B);
          return { done: st.xong };
        },
        row(B) {
          const loai = loaiThuocThuBan(B);
          const tt = sucThuocThu(loai);
          if (loai === 'Ag') {
            return {
              key: 'Ag',
              level: { ...B.level },
              loai,
              cond: tt.ten,
              exp: tt.bangRef,
              ref: tt.bangExp,
              ratio: `${fmt(tt.mgKetTua, 2)} mg`,
            };
          }
          return {
            key: loai,
            level: { ...B.level, thuocThu: loai },
            loai,
            cond: tt.ten,
            exp: tt.bangRef,
            ref: tt.bangExp,
            ratio: `${fmt(tt.mgSanPham, 2)} mg ${tt.tenSanPham}`,
          };
        },
        read(B) {
          const loai = loaiThuocThuBan(B);
          const tt = sucThuocThu(loai);
          const xong = !!(B.run && B.run.done);
          const dang = !!(B.run && !B.run.done);
          return {
            label: loai === 'Ag' ? 'Phản ứng thế H đầu mạch trong ống sục C₂H₂' : 'Biến đổi thuốc thử trong ống sục C₂H₂',
            big: xong ? (loai === 'Br2' ? 'Mất màu' : loai === 'KMnO4' ? 'Tủa MnO₂↓' : 'Tủa vàng') : dang ? 'Đang sục…' : 'Chờ sục',
            unit: '',
            cells: [
              ['Thuốc thử', tt.ten],
              ['Ống đối chứng', B.st.layBr2 || B.st.layKmno4 || B.st.layTol4 ? tt.bangRef : 'ống rỗng'],
              ['Sản phẩm tính', xong ? `${fmt(tt.mgSanPham, 2)} mg ${tt.tenSanPham}` : '–'],
            ],
          };
        },
      },
    },

    /* ---------- Bàn 3 · dot: bước 5 (đuổi không khí và đốt tia C₂H₂ ở đầu ống dẫn vuốt nhọn) ---------- */
    {
      id: 'dot',
      name: 'Bàn 3 · Đốt tia khí C₂H₂ ở đầu ống nhọn',
      short: 'Đốt C₂H₂',
      color: '#c2410c',
      at: [8.5, -4.5],
      closeup: true,
      closeupHold: 1.2,
      eq: '2C₂H₂ + 5O₂ → 4CO₂ + 2H₂O',
      cond: steps[4].cond,
      text: 'Nhánh bình cầu gắn đầu ống dẫn thuỷ tinh vuốt nhọn. Chờ dòng C₂H₂ đuổi sạch không khí rồi đưa đèn cồn châm lửa quan sát màu lửa và khói đen.',
      note: 'C₂H₂ tạo hỗn hợp nổ mạnh với không khí: bắt buộc chờ dòng khí đuổi sạch không khí trong bình rồi mới châm lửa ở đầu ống dẫn vuốt nhọn; không di chuyển đèn cồn đang cháy, xong lượt khoá phễu và đậy nắp tắt đèn ngay.',
      view: { target: [0.1, 1.35, 0.25], w: 7.4, h: 3.3, el: 24, az: -3 },
      items: [
        ...boSinhKhi({ voiNhon: true }),
        {
          id: 'funnel',
          kind: 'dropfunnel',
          at: [0, 1.98, 0.05],
          opts: { cap: CAP_FUNNEL, fill: V_FUNNEL_NAP / CAP_FUNNEL },
          tag: `Phễu H₂O ${STR_V_PHEU} · đang khoá`,
          lop: 'giua',
          tram: 'bo',
        },
        { id: 'timer', kind: 'timer', at: [-0.8, 1.25], tag: 'Đồng hồ', lop: 'truoc', tram: 'bo' },
        { id: 'lamp', kind: 'lamp', at: [0.8, 1.35], tag: 'Đèn cồn · tắt', lop: 'truoc' },
        SINK,
        WASH,
        WASTE,
      ],
      init(B) {
        B.data.pheuMo = false;
        B.data.daDuoiKhi = false;
        B.data.tiaChay = false;
        B.data.denChay = false;
        B.data.daDotXong = false;
        B.vessel.flask.solid(1);
        B.switch('funnel', false);
        B.ngonLua('flask', 0);
        B.clock(0);
        B.canhBao(null);
        this.chem.show(B);
      },
      steps: [
        {
          id: 'moPheu5',
          role: 'prepare',
          verb: 'drip',
          item: 'funnel',
          into: ['flask'],
          ml: V_H2O_MOI_LUOT,
          label: 'Mở khoá nhỏ H₂O vào đất đèn để sinh dòng khí C₂H₂',
          apply(B) {
            B.data.pheuMo = true;
            B.switch('funnel', true);
            const vf = B.vessel.flask;
            vf.setFill(0.08);
            vf.tint(MAU.caoh2, 0.35, { opacity: 0.74, rough: 0.65 });
            vf.solid(0.85);
            vf.bubbles = 0.45;
            B.d.chem.show(B);
          },
        },
        {
          id: 'duoiKhongKhi',
          role: 'prepare',
          optional: true,
          needs: ['moPheu5'],
          due: (B) => !!B.data.pheuMo && !B.data.daDuoiKhi,
          guard: (B) => (!B.data.pheuMo ? 'Mở khoá phễu nhỏ H₂O vào đất đèn trước.' : null),
          verb: 'press',
          item: 'flask',
          label: `Chờ ${fmt(THOI_GIAN_DUOI_KHI, 1)} s cho dòng C₂H₂ đuổi hết không khí khỏi bình và ống dẫn`,
          apply(B) {
            const dk = dotKhi();
            B.data.daDuoiKhi = true;
            B.canhBao(null);
            B.clock(dk.tDuoiKhi);
            B.vessel.flask.solid(0.76);
            B.d.chem.show(B);
          },
        },
        {
          id: 'chamLua5',
          role: 'start',
          needs: ['moPheu5'],
          guard(B) {
            if (!B.data.pheuMo) return 'Mở khoá nhỏ H₂O vào đất đèn để sinh khí trước khi châm lửa.';
            if (!B.data.daDuoiKhi) {
              B.canhBao('Nguy hiểm nổ hỗn hợp C₂H₂ + O₂: bắt buộc chờ 2,5 s đuổi sạch không khí khỏi bình trước khi châm lửa!');
              return 'Chưa đuổi hết không khí trong bình cầu và ống dẫn: châm lửa ngay sẽ gây nổ hỗn hợp C₂H₂ + O₂!';
            }
            return null;
          },
          verb: 'light',
          item: 'lamp',
          to: 'flask',
          on: true,
          color: MAU.luaC2H2,
          muoi: MAU.muoiThan,
          label: 'Châm đèn cồn đưa tới đầu ống dẫn vuốt nhọn đốt tia khí C₂H₂',
          apply(B) {
            B.canhBao(null);
            B.data.denChay = true;
            B.data.tiaChay = true;
            B.ngonLua('flask', 1, MAU.luaC2H2, MAU.muoiThan);
            B.d.chem.show(B);
          },
        },
        {
          id: 'khoaPheu5',
          role: 'prepare',
          needs: ['chamLua5'],
          guard: (B) => (!B.data.daDotXong ? 'Chờ quan sát ngọn lửa C₂H₂ cháy trước khi khoá phễu.' : null),
          verb: 'press',
          item: 'funnel',
          label: 'Khoá phễu nhỏ giọt ngừng cấp khí (lửa đầu ống tắt)',
          apply(B) {
            B.data.pheuMo = false;
            B.data.tiaChay = false;
            B.switch('funnel', false);
            B.ngonLua('flask', 0);
            B.vessel.flask.bubbles = 0;
            B.vessel.flask.solid(0);
            B.d.chem.show(B);
          },
        },
        {
          id: 'tatDen5',
          role: 'prepare',
          needs: ['khoaPheu5'],
          guard: (B) => (B.data.tiaChay || !B.data.denChay ? 'Khoá phễu nhỏ giọt tắt lửa đầu ống trước khi đậy nắp đèn cồn.' : null),
          verb: 'light',
          item: 'lamp',
          on: false,
          label: 'Đậy nắp tắt đèn cồn kết thúc lượt đốt',
          apply(B) {
            B.data.denChay = false;
            B.data.hoanTatDot = true;
            B.d.chem.show(B);
            if (B.d.onDotHoanTat) B.d.onDotHoanTat(B);
          },
        },
      ],
      rinse: rinse(WASTE_ML_DOT),
      cols: steps[4].cols,
      chem: {
        speed: () => dotKhi().speedChay,
        marks: () => [],
        show(B) {
          const dk = dotKhi();
          B.tag(
            'flask',
            B.data.tiaChay
              ? 'Đầu ống · lửa vàng sáng, khói đen'
              : B.st.khoaPheu5
                ? 'Bình cầu · Ca(OH)₂ đục trắng'
                : B.data.daDuoiKhi
                  ? 'Bình cầu · đã đuổi hết không khí'
                  : B.data.pheuMo
                    ? 'Bình cầu · đang thoát khí'
                    : `Bình cầu · đất đèn ${fmt(M_DAT_DEN_CHUAN, 2)} g`,
          );
          B.tag(
            'funnel',
            B.st.khoaPheu5
              ? `Phễu H₂O · còn ${fmt(dk.dc.vFunnelCon, 1)} mL · đã khoá`
              : B.data.pheuMo
                ? 'Phễu H₂O · đang nhỏ'
                : `Phễu H₂O ${STR_V_PHEU} · đang khoá`,
          );
          B.tag('lamp', B.data.denChay ? 'Đèn cồn · đang cháy' : 'Đèn cồn · tắt');
        },
        frame(B, t) {
          const dk = dotKhi();
          const p = clamp01(t / dk.tChayMoHinh);
          const vf = B.vessel.flask;
          vf.setFill(0.1 + 0.1 * p);
          vf.tint(MAU.caoh2, 0.45 + 0.5 * p, { opacity: 0.8, rough: 0.65 });
          vf.solid(Math.max(0.05, 0.76 * (1 - p)));
          vf.bubbles = 0.45;
          B.ngonLua('flask', 1, dk.mauLua, dk.mauMuoi);
          const xong = t >= dk.tChayMoHinh;
          setDongHo(B, dk.tDuoiKhi + Math.min(t, dk.tChayMoHinh), xong);
          if (xong) B.data.daDotXong = true;
          this.show(B);
          return xong ? { done: true, end: true } : { done: false };
        },
        row() {
          const dk = dotKhi();
          return {
            key: 'dot_c2h2',
            level: {},
            cond: `Đã đuổi khí ${fmt(dk.tDuoiKhi, 1)} s (${fmt(dk.vDuoiKhi, 1)} mL)`,
            exp: `${fmt(dk.phanTramC, 1)} %`,
            ref: 'Vàng sáng chói',
            ratio: 'Có khói đen muội than',
          };
        },
        read(B) {
          const dk = dotKhi();
          const tHien = B.run ? dk.tDuoiKhi + Math.min(B.run.t, dk.tChayMoHinh) : B.data.daDotXong ? dk.dc.thoiGian : B.data.daDuoiKhi ? dk.tDuoiKhi : 0;
          return {
            label: 'Hiện tượng đốt tia khí C₂H₂ ở đầu ống nhọn',
            big: B.data.tiaChay ? 'Lửa vàng' : B.st.tatDen5 ? 'Đã tắt' : B.data.daDuoiKhi ? 'Sẵn sàng' : 'Chờ đuổi khí',
            unit: '',
            cells: [
              ['Đồng hồ', `${fmt(tHien, 1)} s`],
              ['% khối lượng C', `${fmt(dk.phanTramC, 1)} %`],
              ['Hiện tượng khói', B.data.tiaChay || B.st.khoaPheu5 ? 'Khói đen muội than' : '–'],
            ],
          };
        },
      },
    },
  ],
};
