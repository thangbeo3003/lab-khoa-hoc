/* Giáo án bài CHEM10-05: Điều chế Cl₂, so sánh tính oxi hoá của các halogen (Hoá 10 · Kết nối tri thức · Bài 21).
   Khai báo meta, steps, MIX và 5 bàn thí nghiệm theo hình chuẩn B (dieu_che, cl, br, i2, xep) dùng chung cho 2D và 3D.
   Mọi con số và logic hoá học lấy từ model.js (nguồn đối chiếu ở facts.md). */

import { fmt } from '../../shell/shell.js';
import { KE, SINK, WASH, WASTE, rinse, giaOng, hole } from '../../kit/khuon_ban.js';
import {
  CONG_THUC_HAL,
  SO_MUOI_DAY,
  NHIET_DO_PHONG,
  V_MUOI_ML,
  V_MAU_XEP_ML,
  C_MUOI,
  C_HAL,
  MUC_GIOT_B4,
  MUC_GIOT_B5,
  GIOT_TINH_BOT,
  MUC_GIOT_B6,
  MUC_GIOT_B7,
  MUC_GIOT_SAT,
  CAP_FLASK,
  CAP_FUNNEL,
  FILL_FUNNEL,
  CAP_WASHER,
  FILL_WASHER,
  CAP_JAR,
  CAP_TRAP,
  FILL_TRAP,
  WASTE_ML,
  THOI_GIAN_ONG_THU,
  THOI_GIAN_SAT_NHO,
  METER_NEN,
  METER_DINH,
  MAU,
  DO_DUC_TRONG,
  DO_DUC_MAU,
  MUC_TUA_DAY,
  vungKhiDoc,
  dieuCheCl2,
  roRiKhi,
  phanUngHalogen,
  ongDoiChungNuoc,
  kiemXepHang,
  theTichKISat,
  kiemSatHach,
} from './model.js';

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const mixHex = (a, b, k) => {
  const p = (h, i) => parseInt(h.slice(1 + 2 * i, 3 + 2 * i), 16);
  return '#' + [0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * k).toString(16).padStart(2, '0')).join('');
};
const RINSE = rinse(WASTE_ML);
const XEP_OPTS = [
  { v: 'Cl2', label: 'Cl₂', item: 'bCl' },
  { v: 'Br2', label: 'Br₂', item: 'bBr' },
  { v: 'I2', label: 'I₂', item: 'bI' },
];

export const meta = {
  id: 'h10_halogen_ban',
  grade: 'Hoá 10',
  book: {
    code: 'CHEM10-05',
    series: 'Kết nối tri thức',
    chapter: 7,
    chapterTitle: 'Nguyên tố nhóm halogen',
    lesson: 21,
    lessonTitle: 'Nhóm halogen',
    pages: '110',
  },
  title: 'Nhóm halogen: điều chế Cl₂ và tính oxi hoá',
  equation: 'Cl₂ + 2Br⁻ → 2Cl⁻ + Br₂',
  layout: 'full',
  chain: [
    ['Điều chế Cl₂', 'trong tủ hút, khí thừa qua NaOH'],
    ['Đẩy halogen', 'mạnh hơn đẩy yếu hơn'],
    ['Giải thích', 'khả năng nhận electron giảm dần'],
    ['Vận dụng', 'xếp hạng và dừng đúng mốc I₂'],
  ],
  mainQuestion: 'Khí Cl₂ độc được điều chế và chặn khí thừa ra sao, và thí nghiệm nào chứng minh được thứ tự tính oxi hoá Cl₂ > Br₂ > I₂?',
  disclaimer:
    'Bản dựng thử, chưa có giáo viên duyệt. Nội dung theo bài 21 Hoá 10 Kết nối tri thức (lấy qua mô tả của dự án, chưa đối chiếu sách in). Phần điều chế Cl₂ chỉ mô phỏng hiện tượng an toàn và không hiển thị tỉ lệ pha chế. Nồng độ, thể tích dung dịch muối, số giọt và sắc độ màu trên màn hình do bài tự đặt để minh hoạ rõ hiện tượng.',
};

export const steps = [
  {
    short: 'Xem cả phòng',
    bench: null,
    link: [0, 1, 2, 3],
    q: 'Cl₂, Br₂ và I₂ đều thuộc nhóm halogen. Thí nghiệm nào cho biết cách thu khí Cl₂ an toàn và xếp được ba halogen theo tính oxi hoá?',
    todo: 'Kéo để xoay nhìn quanh phòng, hoặc chạm vào một bàn để tới gần xem dụng cụ trên bàn đó.',
  },
  {
    short: 'Điều chế Cl₂',
    bench: 'dieu_che',
    link: 0,
    eq: '2KMnO₄ + 16HCl → 2KCl + 2MnCl₂ + 5Cl₂↑ + 8H₂O',
    cond: 'chỉ mô phỏng hiện tượng · làm trong tủ hút · khí thừa qua NaOH · không hiển thị tỉ lệ pha chế',
    cols: ['Tốc độ nhỏ', 'Tủ hút', 'Cốc NaOH', 'Bình thu khí', 'Khí độc phòng'],
    q: 'Để điều chế khí Cl₂ từ tinh thể KMnO₄ và HCl đặc trong tủ hút, phải lắp các dụng cụ theo thứ tự nào và tốc độ nhỏ HCl làm đổi điều gì?',
    todo: 'Lắp lần lượt phễu nhỏ giọt HCl đặc, bình rửa khí NaCl bão hoà, bình thu khí và cốc NaOH hấp thụ khí thừa. Bật quạt tủ hút rồi chạy đủ hai tốc độ Nhỏ chậm và Nhỏ nhanh (Làm lại giữa hai lượt).',
  },
  {
    short: 'Thử sai an toàn',
    bench: 'dieu_che',
    link: 0,
    eq: 'Cl₂ + 2NaOH → NaCl + NaClO + H₂O',
    cond: 'bộ điều chế đã lắp kín · thử thiếu quạt tủ hút hoặc thiếu cốc NaOH rồi khắc phục',
    cols: ['Tình huống thử', 'Tủ hút', 'Cốc NaOH', 'Đỉnh khí độc', 'Sau khắc phục'],
    q: 'Nếu quên bật quạt tủ hút hoặc nhấc cốc NaOH hấp thụ khí thừa ra trước khi mở khoá phễu thì chuyện gì xảy ra?',
    todo: 'Chọn một tình huống lỗi an toàn (Tắt quạt tủ hút hoặc Nhấc cốc NaOH ra), thực hiện lỗi đó rồi mở khoá phễu để xem cảnh báo; sau đó khắc phục để đồng hồ về An toàn.',
  },
  {
    short: 'Cl₂ + NaBr',
    bench: 'cl',
    link: 1,
    eq: 'Cl₂ + 2NaBr → 2NaCl + Br₂',
    cond: `hai ống cùng ${fmt(V_MUOI_ML, 1)} mL NaBr ${fmt(C_MUOI, 2)} M ở ${NHIET_DO_PHONG} °C · chỉ khác chất nhỏ vào (nước Cl₂ ${fmt(C_HAL.Cl2, 2)} M và H₂O)`,
    cols: ['Số giọt', 'Ống đối chứng', 'Ống thí nghiệm', 'Br₂ sinh ra (mg)'],
    q: `Nhỏ nước Cl₂ ${fmt(C_HAL.Cl2, 2)} M vào dung dịch NaBr ${fmt(C_MUOI, 2)} M trong tủ hút thì màu dung dịch thay đổi thế nào so với ống đối chứng nhỏ nước cất?`,
    todo: 'Bật quạt tủ hút, chọn số giọt (mặc định 20 giọt), nhỏ H₂O vào ống đối chứng và nhỏ nước Cl₂ vào ống thí nghiệm rồi so màu hai ống.',
  },
  {
    short: 'Cl₂ + KI',
    bench: 'cl',
    link: 1,
    eq: 'Cl₂ + 2KI → 2KCl + I₂',
    cond: `hai ống cùng ${fmt(V_MUOI_ML, 1)} mL KI ${fmt(C_MUOI, 2)} M ở ${NHIET_DO_PHONG} °C · chỉ khác chất nhỏ vào (nước Cl₂ ${fmt(C_HAL.Cl2, 2)} M và H₂O), kiểm chứng I₂ bằng hồ tinh bột`,
    cols: ['Mức nước Cl₂', 'Ống đối chứng', 'Ống thí nghiệm', 'Hồ tinh bột', 'I₂ tạo thành (mg)'],
    q: `Nhỏ ít và nhỏ dư nước Cl₂ ${fmt(C_HAL.Cl2, 2)} M vào dung dịch KI ${fmt(C_MUOI, 2)} M có gì khác nhau, và làm sao xác nhận chất sinh ra là I₂?`,
    todo: `Bật quạt tủ hút, chạy đủ hai mức 20 giọt (mức ít) và 50 giọt (mức dư) (mỗi lượt đều nhỏ cùng số giọt H₂O vào ống đối chứng), sau đó nhỏ ${GIOT_TINH_BOT} giọt hồ tinh bột vào cả hai ống.`,
  },
  {
    short: 'Br₂ + KI, NaCl',
    bench: 'br',
    link: 1,
    eq: 'Br₂ + 2KI → 2KBr + I₂',
    cond: `ba ống cùng ${fmt(V_MUOI_ML, 1)} mL ở ${NHIET_DO_PHONG} °C · cùng số giọt nước Br₂ ${fmt(C_HAL.Br2, 2)} M · chỉ khác chất trong ống (KI, H₂O, NaCl)`,
    cols: ['Số giọt Br₂', 'Ống 1 (KI)', 'Ống so màu (H₂O)', 'Ống 2 (NaCl)'],
    q: `Nhỏ cùng số giọt nước Br₂ ${fmt(C_HAL.Br2, 2)} M vào ống KI, ống so màu H₂O và ống NaCl trong tủ hút, ống nào có phản ứng?`,
    todo: 'Bật quạt tủ hút, chọn số giọt (mặc định 20 giọt), nhỏ nước Br₂ vào cả ba ống rồi đối chiếu ống KI và ống NaCl với ống so màu H₂O ở giữa.',
  },
  {
    short: 'I₂ + NaBr, NaCl',
    bench: 'i2',
    link: 1,
    eq: 'I₂ + NaBr, NaCl → không phản ứng',
    cond: `ba ống cùng ${fmt(V_MUOI_ML, 1)} mL ở ${NHIET_DO_PHONG} °C · cùng số giọt nước I₂ ${fmt(C_HAL.I2, 2)} M · chỉ khác chất trong ống (NaBr, H₂O, NaCl)`,
    cols: ['Số giọt I₂', 'Ống 1 (NaBr)', 'Ống so màu (H₂O)', 'Ống 2 (NaCl)'],
    q: `Nhỏ cùng số giọt nước I₂ ${fmt(C_HAL.I2, 2)} M vào ống NaBr, ống so màu H₂O và ống NaCl, I₂ có đẩy được Br₂ hay Cl₂ không?`,
    todo: 'Chọn số giọt (mặc định 20 giọt), nhỏ nước I₂ vào cả ba ống rồi so màu cả hai ống muối với ống so màu H₂O ở giữa.',
  },
  {
    short: 'Xếp tính oxi hoá',
    bench: 'xep',
    link: 3,
    eq: '',
    cond: 'đối chiếu kết quả bốn thí nghiệm đẩy halogen · mỗi halogen chỉ gán cho một bậc',
    cols: ['Bậc', 'Halogen đã gán', 'Số muối đẩy được', 'Kết quả'],
    q: 'Từ kết quả bốn thí nghiệm đẩy halogen, hãy xếp Cl₂, Br₂, I₂ theo thứ tự tính oxi hoá từ mạnh nhất đến yếu nhất.',
    todo: 'Xem lại ba ống đối chiếu và bảng số liệu Phần 3, rồi gán đúng ba bậc tính oxi hoá (mỗi halogen chỉ gán cho một bậc).',
  },
  {
    short: 'Sát hạch',
    bench: 'cl',
    link: [1, 2, 3],
    eq: '',
    cond: `ống chứa V mL KI ${fmt(C_MUOI, 2)} M ở ${NHIET_DO_PHONG} °C trong tủ hút · nhỏ cộng dồn nước Cl₂ ${fmt(C_HAL.Cl2, 2)} M, dừng đúng lúc vừa tách kết tủa I₂`,
    cols: ['Mẫu KI (0,10 M)', 'Tổng giọt Cl₂', 'Hiện tượng', 'Kết quả'],
    q: `Ống trong tủ hút chứa một thể tích dung dịch KI ${fmt(C_MUOI, 2)} M thay đổi theo lượt. Hãy nhỏ nước Cl₂ ${fmt(C_HAL.Cl2, 2)} M từng ít một và dừng đúng lúc vừa xuất hiện kết tủa tinh thể I₂ xám đen.`,
    todo: 'Bật quạt tủ hút, chọn mức 1, 2 hoặc 4 giọt và nhỏ cộng dồn vào ống KI; dừng ngay khi tinh thể xám đen bắt đầu tách ra, không để dư quá 1 giọt.',
  },
];

export const MIX = {
  parts: [
    {
      name: 'Đặt vấn đề',
      sub: 'Quan sát phòng thí nghiệm nhóm halogen',
      scenes: [{ n: 'Khám phá phòng thí nghiệm', steps: [0] }],
    },
    {
      name: 'Thiết lập thí nghiệm',
      sub: 'Lắp bộ điều chế Cl₂ và kiểm chứng an toàn',
      kind: 'quytrinh',
      chot: 'doc',
      scenes: [
        {
          steps: [1],
          n: 'Lắp bộ và điều chế khí Cl₂ trong tủ hút',
          sub: 'Nhỏ chậm · Nhỏ nhanh · khí vàng lục',
          cot: ['b2_c1', 'b2_c2', 'b2_c3', 'b2_c4', 'b2_c5'],
        },
        {
          steps: [2],
          n: 'Thử tắt tủ hút hoặc nhấc cốc NaOH',
          sub: 'Kiểm chứng cảnh báo rò rỉ và khắc phục',
          can: 'an_toan',
          cot: ['b3_c1', 'b3_c2', 'b3_c3', 'b3_c4', 'b3_c5'],
        },
      ],
      sum: 'Điều chế khí Cl₂ phải lắp kín bộ dụng cụ đúng chiều dòng khí trong tủ hút quạt đang chạy và luôn có cốc NaOH hấp thụ khí thừa; thiếu một trong hai rào chắn an toàn khiến khí độc thoát ra phòng.',
    },
    {
      name: 'Tiến hành thí nghiệm',
      sub: 'So sánh bốn cặp nước halogen và muối halide',
      kind: 'rieng',
      chot: 'doc',
      scenes: [
        {
          steps: [3],
          n: 'Nước Cl₂ gặp dung dịch NaBr',
          sub: 'So với ống đối chứng nhỏ H₂O',
          cot: ['b4_c1', 'b4_c2', 'b4_c3', 'b4_c4'],
        },
        {
          steps: [4],
          n: 'Nước Cl₂ gặp dung dịch KI và hồ tinh bột',
          sub: 'Mức ít đỏ nâu · mức dư kết tủa xám đen',
          cot: ['b5_c1', 'b5_c2', 'b5_c3', 'b5_c4', 'b5_c5'],
        },
        {
          steps: [5],
          n: 'Nước Br₂ gặp dung dịch KI và NaCl',
          sub: 'Đối chiếu trực tiếp với ống so màu H₂O',
          cot: ['b6_c1', 'b6_c2', 'b6_c3', 'b6_c4'],
        },
        {
          steps: [6],
          n: 'Nước I₂ gặp dung dịch NaBr và NaCl',
          sub: 'Đối chiếu trực tiếp với ống so màu H₂O',
          cot: ['b7_c1', 'b7_c2', 'b7_c3', 'b7_c4'],
        },
      ],
      sum: 'Cl₂ đẩy được Br₂ khỏi NaBr và I₂ khỏi KI (thử bằng hồ tinh bột hoá xanh đen); Br₂ đẩy được I₂ khỏi KI nhưng không đẩy được Cl₂ khỏi NaCl; I₂ không đẩy được Br₂ hay Cl₂.',
    },
    {
      name: 'Giải thích',
      sub: 'Khả năng nhận electron và hiện tượng I₃⁻ / I₂↓',
      scenes: [
        {
          n: 'Vì sao Cl₂ > Br₂ > I₂?',
          id: 'vi-sao',
          giai: {
            buoc: 3, /* chỉ số mảng steps, đếm từ 0: bước 4 Cl₂ + NaBr */
            q: 'Vì sao tính oxi hoá của các đơn chất halogen giảm dần theo chiều Cl₂ > Br₂ > I₂, và vì sao I₂ lại chuyển từ dung dịch đỏ nâu sang kết tủa xám đen khi nhỏ dư nước Cl₂?',
            doc: [
              'Trong các phản ứng đẩy nhau, phân tử halogen X₂ nhận 2 electron từ hai ion halide Y⁻ (X₂ + 2Y⁻ → 2X⁻ + Y₂). Nói gọn ở mức phổ thông, đi từ Cl đến Br rồi I, số lớp electron và bán kính nguyên tử tăng dần nên lực hút hạt nhân đối với electron lớp ngoài cùng giảm dần, khả năng nhận electron để tạo ion X⁻ giảm theo chiều Cl₂ > Br₂ > I₂ (cách giải thích đầy đủ hơn còn xét tới năng lượng hiđrat hoá của các ion trong nước). Riêng F₂ có tính oxi hoá rất mạnh nhưng không thử đẩy trong dung dịch muối vì F₂ oxi hoá ngay cả nước.',
              'Trong phản ứng của Cl₂ hoặc Br₂ với dung dịch KI, khi còn dư ion I⁻ thì đơn chất I₂ sinh ra kết hợp với I⁻ tạo ion I₃⁻ tan trong nước nên dung dịch có màu đỏ nâu. Khi lượng Cl₂ hoặc Br₂ đạt đúng mốc phản ứng hết toàn bộ ion I⁻ (tỉ lệ mol 1 : 2), không còn I⁻ để giữ I₂ ở dạng tan nên I₂ tách ra thành tinh thể rắn màu xám đen; dù tan hay kết tủa, I₂ đều làm hồ tinh bột hoá xanh đen.',
              'Khi điều chế Cl₂ từ KMnO₄ và HCl đặc, khí thoát ra luôn cuốn theo một ít hơi HCl nên cần dẫn qua bình rửa chứa dung dịch NaCl bão hoà (giữ lại HCl mà hầu như không hoà tan Cl₂). Khí Cl₂ thừa rất độc được dẫn vào cốc dung dịch NaOH để chuyển thành muối tan (Cl₂ + 2NaOH → NaCl + NaClO + H₂O), kết hợp với tủ hút quạt đang chạy để giữ không khí phòng thí nghiệm ở mức an toàn.',
            ],
            luu: 'Mở tab Số liệu để đối chiếu màu sắc và lượng sản phẩm của cả bốn phép thử ở Phần 3.',
          },
        },
      ],
      sum: 'Từ Cl₂ đến Br₂ đến I₂ khả năng nhận electron giảm dần nên tính oxi hoá giảm dần; I₂ tan thành I₃⁻ màu đỏ nâu khi còn I⁻ và tách tinh thể xám đen khi hết I⁻.',
    },
    {
      name: 'Vận dụng',
      sub: 'Xếp thứ tự tính oxi hoá và Sát hạch dừng đúng mốc',
      kind: 'rieng',
      chot: 'doc',
      scenes: [
        {
          steps: [7],
          n: 'Tổng hợp và xếp thứ tự tính oxi hoá ba halogen',
          sub: 'Gán đúng 3 bậc mạnh nhất → yếu nhất',
          cot: ['b8_c1', 'b8_c2', 'b8_c3', 'b8_c4'],
        },
        {
          steps: [8],
          n: 'Tìm mốc vừa đủ nước Cl₂ tách kết tủa I₂ từ KI',
          sub: 'Nhỏ cộng dồn 1 · 2 · 4 giọt theo thể tích KI',
          cot: ['b9_c1', 'b9_c2', 'b9_c3', 'b9_c4'],
        },
      ],
      sum: 'Xếp được đúng thứ tự tính oxi hoá Cl₂ > Br₂ > I₂ và vận dụng tỉ lệ phản ứng Cl₂ + 2KI → 2KCl + I₂ để dừng đúng mốc tách kết tủa tinh thể I₂.',
    },
  ],
  tu: [
    [
      'Tính oxi hoá của halogen',
      'Khả năng phân tử X₂ nhận thêm electron để trở thành ion halide X⁻ (X₂ + 2e → 2X⁻); đơn chất có tính oxi hoá mạnh hơn đẩy được đơn chất yếu hơn ra khỏi dung dịch muối halide.',
    ],
    [
      'Ion triiodide (I₃⁻)',
      'Ion hình thành khi đơn chất I₂ tan trong dung dịch còn dư ion I⁻ (I₂ + I⁻ ⇌ I₃⁻), làm dung dịch có màu đỏ nâu; khi hết I⁻, I₂ tách thành tinh thể xám đen.',
    ],
    [
      'Ống so màu',
      'Ống chứa sẵn nước cất (H₂O) nhận cùng số giọt nước Br₂ hoặc nước I₂ như các ống muối, giúp phân biệt màu vốn có của thuốc thử với màu mới do phản ứng tạo ra.',
    ],
    [
      'Dung dịch NaOH hấp thụ khí thừa',
      'Dung dịch kiềm đặt cuối bộ điều chế Cl₂ để phản ứng với khí Cl₂ thừa (Cl₂ + 2NaOH → NaCl + NaClO + H₂O), ngăn khí độc thoát ra phòng.',
    ],
  ],
  tongKet:
    'Khí Cl₂ rất độc nên chỉ điều chế trong tủ hút có bình rửa khí và cốc NaOH hấp thụ khí thừa. Qua bốn phép thử với muối halide có đối chứng và hồ tinh bột nhận biết I₂, tính oxi hoá của nhóm halogen giảm dần theo thứ tự Cl₂ > Br₂ > I₂: halogen mạnh hơn nhận electron của ion halide yếu hơn và đẩy halogen yếu hơn ra khỏi dung dịch muối.',
};

/* Thể tích dung dịch KI đang dùng ở bước 9 Sát hạch theo seed trên bàn cl */
export const vKiSatBan = (B) => theTichKISat((B && B.opts && B.opts.seed) || (B && B.data && B.data.seed) || 1);

/* Áp giao diện màu và mực cho một ống nghiệm dựa trên kết quả mô hình */
function datOng(v, mL, hex, opacity, pptK = 0) {
  if (!v) return;
  if (v.mL) v.mL(mL);
  v.look(hex, opacity);
  if (v.ppt) v.ppt(pptK, MAU.tuaI2);
}

/* Chấm bước 8 (Xếp tính oxi hoá): đủ 3 bậc mới chấm; sai báo rõ bậc sai và xoá bậc sai cho chọn lại (CH3) */
function chamXep(B) {
  if (!(B.st.hang1 && B.st.hang2 && B.st.hang3)) {
    B.d.chem.show(B);
    return;
  }
  const chon = [B.level.r1, B.level.r2, B.level.r3];
  const kq = kiemXepHang(chon);
  B.data.lastXep = { chon, ...kq };
  if (kq.dat) {
    B.data.xepDat = true;
    B.say('Đúng: Cl₂ > Br₂ > I₂. Halogen mạnh hơn lấy electron của ion halide yếu hơn và đẩy nó ra khỏi muối.');
    B.d.chem.show(B);
    if (B.d.onXepCham) B.d.onXepCham(B, true);
  } else {
    B.data.xepDat = false;
    const tenSai = kq.sai.map((k) => `Bậc ${k + 1}`).join(', ');
    const idsSai = kq.sai.map((k) => 'hang' + (k + 1));
    const varsSai = kq.sai.map((k) => 'r' + (k + 1));
    B.undo(...idsSai);
    varsSai.forEach((vr) => {
      delete B.level[vr];
    });
    B.say(`Chưa đúng (${tenSai} chưa khớp thứ tự tính oxi hoá). Các bậc sai đã được xoá để em chọn lại.`);
    B.d.chem.show(B);
    if (B.d.onXepCham) B.d.onXepCham(B, false);
  }
}

export const lab = {
  id: 'h10_halogen_ban',
  grade: 'Hoá 10',
  title: meta.title,
  mode3d: {
    room: true,
    overview: { target: [0, 2.2, 0], w: 28.0, h: 17.5, el: 22, az: 0, fov: 38, maxDist: 75, cy: 0.5 },
    props: [
      { kind: 'stool', at: [-5.5, -2.5] },
      { kind: 'stool', at: [5.5, -2.5] },
      { kind: 'trolley', at: [14.0, -9.5], ry: -0.5 },
    ],
  },
  benches: [
    /* ---------- Bàn 1 · dieu_che: bước 2 (lắp bộ và điều chế Cl₂) và bước 3 (thử sai an toàn) ---------- */
    {
      id: 'dieu_che',
      name: 'Bàn 1 · Điều chế Cl₂ trong tủ hút',
      short: 'Điều chế Cl₂',
      color: '#65a30d',
      at: [-10.0, -5.5],
      ref: { tocDo: 'cham', loi: 'quat' },
      closeup: true,
      closeupHold: 1.4,
      pipesOff: true,
      eq: steps[1].eq,
      cond: steps[1].cond,
      text: 'Trong tủ hút có bình cầu nhánh chứa tinh thể KMnO₄, phễu nhỏ giọt HCl đặc, bình rửa khí NaCl bão hoà, bình thu khí và cốc NaOH hấp thụ khí thừa. Bên ngoài tủ hút là đồng hồ khí độc trong phòng.',
      note: 'Cl₂ rất độc, gây tổn thương đường hô hấp; HCl đặc ăn mòn; KMnO₄ là chất oxi hoá mạnh: chỉ làm trong tủ hút quạt bật và luôn có cốc NaOH hấp thụ khí thừa; bài chỉ mô phỏng hiện tượng, không hiển thị tỉ lệ pha chế.',
      view: { target: [0.2, 1.35, 0.25], w: 9.2, h: 3.6, el: 24, az: -4 },
      pipes: [
        ['flask', 'washer'],
        ['washer', 'jar'],
        ['jar', 'trap'],
      ],
      items: [
        { id: 'hood', kind: 'hood', at: [0, -0.55], opts: { w: 8.0, d: 3.3, h: 4.7 }, tag: 'Tủ hút · quạt tắt', lop: 'sau' },
        { id: 'clamp', kind: 'clamp', at: [0, 0.05], opts: { y: 2.2 }, lop: 'giua', tram: 'bo' },
        { id: 'flask', kind: 'sideflask', at: [0, 0.05], opts: { vessel: true, cap: CAP_FLASK }, tag: 'Bình cầu · tinh thể KMnO₄', lop: 'giua', tram: 'bo' },
        { id: 'funnel', kind: 'dropfunnel', at: [-1.6, 1.35], opts: { cap: CAP_FUNNEL, fill: FILL_FUNNEL }, tag: 'Phễu HCl đặc · chưa lắp', lop: 'truoc' },
        { id: 'washer', kind: 'gaswash', at: [-0.6, 1.35], opts: { cap: CAP_WASHER, fill: FILL_WASHER }, tag: 'Bình rửa khí · chưa lắp', lop: 'truoc' },
        { id: 'jar', kind: 'gasjar', at: [0.4, 1.35], opts: { khi: 'Cl2', cap: CAP_JAR }, tag: 'Bình thu khí · chưa lắp', lop: 'truoc' },
        {
          id: 'trap',
          kind: 'beaker',
          at: [1.2, 1.35],
          opts: { vessel: true, cap: CAP_TRAP, h: 0.85, fill: FILL_TRAP, khoi: true },
          tag: 'Cốc NaOH · chưa đặt',
          lop: 'truoc',
        },
        { id: 'meter', kind: 'gasmeter', at: [2.2, 1.25], tag: 'Khí độc phòng · An toàn', lop: 'truoc' },
        SINK,
        WASH,
        WASTE,
      ],
      init(B) {
        const laSai = B.opts && B.opts.step === 2;
        Object.assign(B.data, {
          laSai,
          fan: laSai,
          trapOut: false,
          open: false,
          locked: false,
          leaked: false,
          fixed: false,
          full: false,
          fillK: 0,
          level: METER_NEN,
          peak: METER_NEN,
          phase: null,
        });
        B.vessel.flask.clear();
        B.vessel.flask.dust(1, MAU.kmno4);
        B.vessel.trap.clear();
        B.vessel.trap.look(MAU.trong, DO_DUC_TRONG);
        B.vessel.trap.setFill(FILL_TRAP);
        B.switch('hood', laSai);
        B.switch('funnel', false);
        B.fizz('flask', 0);
        B.fizz('washer', 0);
        B.fizz('trap', 0);
        B.flow(0);
        if (B.khi) B.khi('jar', 0);
        B.haze('hood', 0);
        B.meter('meter', METER_NEN);
        B.canhBao(null);
        if (laSai) {
          B.lap07 = { funnel: 'flask', washer: 'flask', jar: 'washer', trap: 'jar' };
          if (B.datHo07) B.datHo07(false);
          B.pipe('flask', 'washer', true);
          B.pipe('washer', 'jar', true);
          B.pipe('jar', 'trap', true);
        } else {
          B.lap07 = {};
          if (B.datHo07) B.datHo07(false);
          B.pipe('flask', 'washer', false);
          B.pipe('washer', 'jar', false);
          B.pipe('jar', 'trap', false);
        }
        this.chem.show(B);
      },
      steps: [
        /* Bước 2: lắp bộ G4 (4 món assemble) + bật quạt + chọn tốc độ + mở khoá phễu */
        {
          id: 'lapPheu',
          role: 'prepare',
          verb: 'assemble',
          item: 'funnel',
          to: 'flask',
          label: 'Lắp phễu HCl đặc lên cổ bình cầu KMnO₄',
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
          label: 'Nối bình rửa khí NaCl bão hoà vào nhánh bình cầu',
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
          label: 'Nối bình thu khí vào đầu ra bình rửa khí',
          apply(B) {
            B.pipe('washer', 'jar', true);
            B.d.chem.show(B);
          },
        },
        {
          id: 'lapNaOH',
          role: 'prepare',
          verb: 'assemble',
          item: 'trap',
          to: 'jar',
          needs: ['lapThu'],
          label: 'Đặt và nối cốc NaOH hấp thụ khí thừa',
          apply(B) {
            B.pipe('jar', 'trap', true);
            B.d.chem.show(B);
          },
        },
        {
          id: 'batQuat2',
          role: 'prepare',
          verb: 'press',
          item: 'hood',
          needs: ['lapNaOH'],
          label: 'Bật quạt tủ hút',
          apply(B) {
            B.data.fan = true;
            B.switch('hood', true);
            B.d.chem.show(B);
          },
        },
        {
          id: 'chonTocDo',
          role: 'choose',
          var: 'tocDo',
          repeat: true,
          until: 'moPheu2',
          needs: ['batQuat2'],
          verb: 'press',
          item: 'funnel',
          label: 'Chọn tốc độ nhỏ HCl đặc',
          options: [
            { v: 'cham', label: 'Nhỏ chậm' },
            { v: 'nhanh', label: 'Nhỏ nhanh' },
          ],
          apply(B) {
            B.d.chem.show(B);
          },
        },
        {
          id: 'moPheu2',
          role: 'start',
          verb: 'press',
          item: 'funnel',
          items: ['flask', 'funnel', 'washer', 'jar', 'trap', 'meter'],
          needs: ['batQuat2'],
          label: 'Mở khoá phễu nhỏ HCl đặc thu khí Cl₂',
          guard: (B) => (!B.data.fan ? 'Khí Cl₂ rất độc: bật quạt tủ hút trước khi mở khoá phễu.' : null),
          apply(B) {
            B.data.phase = 'gas';
            B.data.open = true;
            B.data.full = false;
            B.data.fillK = 0;
            B.switch('funnel', true);
            B.d.chem.show(B);
          },
        },
        /* Bước 3: Thử sai an toàn (bộ đã lắp sẵn) */
        {
          id: 'chonLoi3',
          role: 'choose',
          var: 'loi',
          repeat: true,
          until: 'moPheuSai',
          verb: 'none',
          off: true,
          label: 'Chọn tình huống thử sai an toàn',
          options: [
            { v: 'quat', label: 'Tắt quạt tủ hút' },
            { v: 'naoh', label: 'Nhấc cốc NaOH ra' },
          ],
          apply(B, o) {
            if (B.d.onChonLoi) B.d.onChonLoi(B, o.v);
            B.d.chem.show(B);
          },
        },
        {
          id: 'tatQuat3',
          role: 'prepare',
          verb: 'press',
          item: 'hood',
          off: true,
          label: 'Cố tình tắt quạt tủ hút',
          apply(B) {
            B.data.fan = false;
            B.switch('hood', false);
            B.d.chem.show(B);
          },
        },
        {
          id: 'nhacNaOH3',
          role: 'prepare',
          verb: 'move',
          item: 'trap',
          off: true,
          label: 'Cố tình nhấc cốc NaOH ra khỏi ống dẫn',
          apply(B) {
            B.data.trapOut = true;
            B.d.chem.show(B);
          },
        },
        {
          id: 'moPheuSai',
          role: 'start',
          verb: 'press',
          item: 'funnel',
          items: ['hood', 'flask', 'funnel', 'washer', 'jar', 'trap', 'meter'],
          off: true,
          label: 'Mở khoá phễu khi thiếu biện pháp an toàn',
          guard(B) {
            if (B.data.locked) return 'Phễu đang bị khoá vì khí Cl₂ rò rỉ: bật lại quạt tủ hút và đặt cốc NaOH về đúng chỗ trước.';
            if (B.data.fan && !B.data.trapOut) return 'Hãy tắt quạt tủ hút hoặc nhấc cốc NaOH ra trước khi mở khoá phễu.';
            return null;
          },
          apply(B) {
            B.data.phase = 'leak';
            B.data.open = true;
            B.data.peak = METER_NEN;
            B.switch('funnel', true);
            B.d.chem.show(B);
          },
        },
        {
          id: 'batLaiQuat3',
          role: 'start',
          verb: 'press',
          item: 'hood',
          optional: true,
          free: true,
          off: true,
          needs: ['moPheuSai'],
          label: 'Khắc phục: bật lại quạt tủ hút',
          guard: (B) => (B.data.fan ? 'Quạt tủ hút đã bật.' : null),
          apply(B) {
            B.data.fan = true;
            B.switch('hood', true);
            B.data.phase = 'clean';
            B.data.fromLevel = B.data.level;
            B.d.chem.show(B);
          },
        },
        {
          id: 'datLaiNaOH3',
          role: 'start',
          verb: 'move',
          item: 'trap',
          optional: true,
          free: true,
          off: true,
          needs: ['moPheuSai'],
          label: 'Khắc phục: đặt lại cốc NaOH vào ống dẫn',
          guard: (B) => (!B.data.trapOut ? 'Cốc NaOH đã ở đúng chỗ.' : null),
          apply(B) {
            B.data.trapOut = false;
            B.data.phase = 'clean';
            B.data.fromLevel = B.data.level;
            B.d.chem.show(B);
          },
        },
      ],
      rinse: RINSE,
      cols: steps[1].cols,
      chem: {
        speed: 1,
        marks(B) {
          if (B.data.phase === 'gas') {
            const m = dieuCheCl2(B.level.tocDo);
            return [{ tag: 'jar', ring: 'jar', at: m.thoiGian - 0.05, say: `Bình thu XONG: đầy khí Cl₂ màu vàng lục (${m.tenTocDo}).` }];
          }
          return [];
        },
        show(B) {
          const D = B.data;
          const lap = B.lap07 || {};
          B.tag('hood', `Tủ hút · quạt ${D.fan ? 'bật' : 'tắt'}`);
          B.tag('flask', D.open ? 'Bình cầu · đang sủi khí Cl₂' : D.full ? 'Bình cầu · đã phản ứng' : 'Bình cầu · tinh thể KMnO₄');
          B.tag(
            'funnel',
            !lap.funnel ? 'Phễu HCl đặc · chưa lắp' : D.open ? 'Phễu HCl đặc · đang nhỏ' : D.locked ? 'Phễu HCl đặc · bị khoá' : 'Phễu HCl đặc · đang khoá',
          );
          B.tag('washer', !lap.washer ? 'Bình rửa khí · chưa lắp' : 'Bình rửa · NaCl bão hoà');
          B.tag(
            'jar',
            !lap.jar ? 'Bình thu khí · chưa lắp' : D.full ? 'Bình thu khí · đầy khí Cl₂' : D.fillK > 0.02 ? `Bình thu khí · ${Math.round(D.fillK * 100)} %` : 'Bình thu khí · trống',
          );
          B.tag('trap', !lap.trap ? 'Cốc NaOH · chưa đặt' : D.trapOut ? 'Cốc NaOH · đã nhấc ra' : 'Cốc NaOH · hấp thụ khí thừa');
          B.tag('meter', `Khí độc phòng · ${vungKhiDoc(D.level)}`);
        },
        frame(B, t) {
          const D = B.data;
          if (D.phase === 'gas') {
            const m = dieuCheCl2(B.level.tocDo);
            const k = clamp01(t / m.thoiGian);
            D.fillK = k;
            D.level = METER_NEN;
            B.vessel.flask.bubbles = 0.85;
            B.fizz('washer', k > 0.12 ? 0.7 : 0);
            B.vessel.trap.bubbles = k > 0.3 ? 0.6 : 0;
            B.flow(clamp01(k * 2.2), MAU.khiCl2);
            if (B.khi) B.khi('jar', k, MAU.khiCl2);
            B.meter('meter', D.level);
            if (k >= 1) {
              D.open = false;
              D.full = true;
              B.switch('funnel', false);
              B.vessel.flask.bubbles = 0;
              B.fizz('washer', 0);
              B.vessel.trap.bubbles = 0;
              B.flow(0);
              this.show(B);
              return { done: true };
            }
            this.show(B);
            return { done: false };
          }
          if (D.phase === 'leak') {
            const r = roRiKhi(B.level.loi);
            const k = clamp01(t / r.thoiGianRo);
            D.level = METER_NEN + (METER_DINH - METER_NEN) * k;
            D.peak = Math.max(D.peak, D.level);
            B.vessel.flask.bubbles = 0.9;
            B.fizz('washer', 0.65);
            B.flow(clamp01(k * 2), MAU.khiCl2);
            B.haze('hood', k, MAU.khiCl2);
            B.meter('meter', D.level);
            if (k >= 1) {
              D.open = false;
              D.locked = true;
              D.leaked = true;
              B.switch('funnel', false);
              B.vessel.flask.bubbles = 0;
              B.fizz('washer', 0);
              B.flow(0);
              B.canhBao('Khí Cl₂ rò rỉ ra phòng: đồng hồ lên Nguy hiểm! Hệ thống tự khoá phễu. Hãy bật quạt tủ hút và đặt cốc NaOH về đúng chỗ.');
              this.show(B);
              return { done: true };
            }
            this.show(B);
            return { done: false };
          }
          if (D.phase === 'clean') {
            const r = roRiKhi(B.level.loi);
            const k = clamp01(t / r.thoiGianHut);
            const f0 = D.fromLevel ?? METER_DINH;
            D.level = f0 + (METER_NEN - f0) * k;
            B.haze('hood', 1 - k, MAU.khiCl2);
            B.meter('meter', D.level);
            if (k >= 1) {
              D.level = METER_NEN;
              D.locked = false;
              D.fixed = true;
              B.haze('hood', 0);
              B.meter('meter', METER_NEN);
              B.canhBao(null);
              this.show(B);
              return { done: true };
            }
            this.show(B);
            return { done: false };
          }
          return { done: true };
        },
        row(B) {
          const D = B.data;
          if (D.laSai) {
            const r = roRiKhi(B.level.loi);
            const ok = D.fixed && D.fan && !D.trapOut;
            const c1 = r.tenLoi;
            const c2 = r.loi === 'quat' ? 'Tắt' : 'Bật';
            const c3 = r.loi === 'naoh' ? 'Đã nhấc ra' : 'Đúng chỗ';
            const c4 = vungKhiDoc(D.peak);
            const c5 = ok ? 'An toàn (đã khắc phục)' : 'Chưa khắc phục';
            return {
              key: `sai|${r.loi}`,
              level: { loi: r.loi },
              loi: r.loi,
              fixed: ok,
              c1,
              c2,
              c3,
              c4,
              c5,
              cols: [c1, c2, c3, c4, c5],
            };
          }
          const m = dieuCheCl2(B.level.tocDo);
          const c1 = m.tenTocDo;
          const c2 = 'Bật';
          const c3 = 'Đúng chỗ';
          const c4 = m.ketQua;
          const c5 = m.vungPhong;
          return {
            key: `dc|${m.tocDo}`,
            level: { tocDo: m.tocDo },
            tocDo: m.tocDo,
            c1,
            c2,
            c3,
            c4,
            c5,
            cols: [c1, c2, c3, c4, c5],
          };
        },
        read(B) {
          const D = B.data;
          const soLap = ['funnel', 'washer', 'jar', 'trap'].filter((k) => (B.lap07 || {})[k]).length;
          return {
            label: 'Khí độc trong phòng',
            big: vungKhiDoc(D.level),
            unit: '',
            cells: [
              ['Bộ lắp', `${soLap}/4 món`],
              ['Quạt tủ hút', D.fan ? 'Đang bật' : 'Đang tắt'],
              ['Cốc NaOH', D.trapOut ? 'Đã nhấc ra' : (B.lap07 || {}).trap ? 'Đúng chỗ' : 'Chưa đặt'],
            ],
          };
        },
      },
    },

    /* ---------- Bàn 2 · cl: bước 4 (Cl₂ + NaBr), bước 5 (Cl₂ + KI), bước 9 (Sát hạch) ---------- */
    {
      id: 'cl',
      name: 'Bàn 2 · Nước Cl₂ với muối halide',
      short: 'Nước Cl₂',
      color: '#0e7490',
      at: [0, -5.5],
      ref: { nCl4: 20, nCl5: 20, buocGiot: 2 },
      closeup: true,
      closeupHold: 1.8,
      eq: steps[3].eq,
      cond: steps[3].cond,
      text: 'Trong tủ hút có giá ống nghiệm chứa dung dịch muối halide (2,0 mL 0,10 M ở Phần 3; thể tích thay đổi ở Sát hạch). Kệ bên trái đặt lọ nước Cl₂ 0,05 M, nước cất đối chứng và hồ tinh bột (bước 5).',
      note: 'Cl₂ và Br₂ rất độc, gây bỏng: chỉ làm trong tủ hút quạt đang chạy, đeo kính và găng tay; không đổ dung dịch chứa halogen xuống bồn rửa mà gom vào cốc thải.',
      view: { target: [0.1, 1.15, 0.3], w: 8.2, h: 3.1, el: 24, az: 0 },
      items: [
        KE,
        { id: 'hood', kind: 'hood', at: [0, -0.55], opts: { w: 6.4, d: 3.1, h: 4.5 }, tag: 'Tủ hút · quạt tắt', lop: 'sau' },
        giaOng('ong'),
        {
          id: 'tRef',
          kind: 'tube',
          at: hole(0, 1),
          tag: 'Đối chứng · NaBr 2,0 mL',
          lop: 'giua',
          tram: 'ong',
          show: (B) => B.opts.step !== 8,
        },
        {
          id: 'tExp',
          kind: 'tube',
          at: hole(0, 3),
          tag: 'Thí nghiệm · NaBr 2,0 mL',
          lop: 'giua',
          tram: 'ong',
        },
        {
          id: 'dW',
          kind: 'dropper',
          at: [-2.8, -0.85],
          opts: { title: 'H₂O', sub: 'đối chứng', name: 'Distilled water', pip: true, clear: true },
          tag: 'H₂O (đối chứng)',
          lop: 'sau',
          tram: 'mau',
          show: (B) => B.opts.step !== 8,
        },
        {
          id: 'dCl',
          kind: 'dropper',
          at: [-1.8, -0.85],
          opts: { title: 'Cl₂', sub: '0,05 M', name: 'Chlorine water', pip: true },
          tag: 'Nước Cl₂ 0,05 M',
          lop: 'sau',
          tram: 'thu',
        },
        {
          id: 'dStarch',
          kind: 'dropper',
          at: [-0.9, -0.85],
          opts: { title: 'Tinh bột', sub: 'chỉ thị', name: 'Starch indicator', pip: true, clear: true },
          tag: 'Hồ tinh bột',
          lop: 'sau',
          tram: 'thu',
          show: (B) => B.opts.step === 4,
        },
        SINK,
        WASH,
        WASTE,
      ],
      init(B) {
        const st = B.opts.step ?? 3;
        const laSat = st === 8;
        const vSat = laSat ? vKiSatBan(B) : V_MUOI_ML;
        Object.assign(B.data, {
          step: st,
          fan: false,
          muoi: st === 3 ? 'NaBr' : 'KI',
          vBanDau: vSat,
          tongGiot: 0,
          daNhoRef: false,
          daNhoExp: false,
          daThuTinhBot: false,
          kqExp: null,
          kqRef: null,
          anim: null,
          khoa: false,
          satDat: false,
          satTrangThai: null,
          seed: laSat ? B.opts.seed || 1 : null,
        });
        B.switch('hood', false);
        B.vessel.tRef.clear();
        B.vessel.tExp.clear();
        if (!laSat) datOng(B.vessel.tRef, V_MUOI_ML, MAU.trong, DO_DUC_TRONG, 0);
        datOng(B.vessel.tExp, vSat, MAU.trong, DO_DUC_TRONG, 0);
        this.chem.show(B);
      },
      steps: [
        /* Bước 4: Cl₂ + NaBr */
        {
          id: 'batQuat4',
          role: 'prepare',
          verb: 'press',
          item: 'hood',
          label: 'Bật quạt tủ hút',
          apply(B) {
            B.data.fan = true;
            B.switch('hood', true);
            B.d.chem.show(B);
          },
        },
        {
          id: 'chonGiot4',
          role: 'choose',
          var: 'nCl4',
          repeat: true,
          until: 'nhoNuoc4',
          verb: 'none',
          label: 'Chọn số giọt nước Cl₂ (và H₂O đối chứng)',
          options: MUC_GIOT_B4.map((n) => ({ v: n, label: `${n} giọt` })),
          apply(B) {
            B.d.chem.show(B);
          },
        },
        {
          id: 'nhoNuoc4',
          role: 'prepare',
          verb: 'drip',
          item: 'dW',
          into: ['tRef'],
          count: (B) => B.level.nCl4 || 20,
          drop: MAU.trong,
          needs: ['batQuat4'],
          label: 'Nhỏ H₂O vào ống đối chứng NaBr',
          apply(B) {
            const n = B.level.nCl4 || 20;
            const kq = ongDoiChungNuoc('NaBr', n, V_MUOI_ML, false);
            B.data.daNhoRef = true;
            B.data.kqRef = kq;
            datOng(B.vessel.tRef, kq.vTong, kq.mau, kq.doDuc, 0);
            B.d.chem.show(B);
          },
        },
        {
          id: 'nhoCl4',
          role: 'start',
          verb: 'drip',
          item: 'dCl',
          into: ['tExp'],
          count: (B) => B.level.nCl4 || 20,
          drop: MAU.nuocCl2,
          needs: ['nhoNuoc4'],
          label: 'Nhỏ nước Cl₂ 0,05 M vào ống thí nghiệm NaBr',
          apply(B) {
            const n = B.level.nCl4 || 20;
            const kq = phanUngHalogen('Cl2', 'NaBr', n, V_MUOI_ML, false);
            B.data.daNhoExp = true;
            B.data.kqExp = kq;
            B.data.anim = { from: MAU.trong, to: kq.mau, op: kq.doDuc, ppt: false, vTong: kq.vTong, dur: THOI_GIAN_ONG_THU };
            if (B.vessel.tExp.mL) B.vessel.tExp.mL(kq.vTong);
          },
        },

        /* Bước 5: Cl₂ + KI và hồ tinh bột */
        {
          id: 'batQuat5',
          role: 'prepare',
          verb: 'press',
          item: 'hood',
          off: true,
          label: 'Bật quạt tủ hút',
          apply(B) {
            B.data.fan = true;
            B.switch('hood', true);
            B.d.chem.show(B);
          },
        },
        {
          id: 'chonGiot5',
          role: 'choose',
          var: 'nCl5',
          repeat: true,
          until: 'nhoNuoc5',
          verb: 'none',
          off: true,
          label: 'Chọn mức nước Cl₂ cho ống KI',
          options: [
            { v: MUC_GIOT_B5[0], label: `${MUC_GIOT_B5[0]} giọt (mức ít)` },
            { v: MUC_GIOT_B5[1], label: `${MUC_GIOT_B5[1]} giọt (mức dư)` },
          ],
          apply(B) {
            B.d.chem.show(B);
          },
        },
        {
          id: 'nhoNuoc5',
          role: 'prepare',
          verb: 'drip',
          item: 'dW',
          into: ['tRef'],
          count: (B) => B.level.nCl5 || 20,
          drop: MAU.trong,
          needs: ['batQuat5'],
          off: true,
          label: 'Nhỏ H₂O vào ống đối chứng KI',
          apply(B) {
            const n = B.level.nCl5 || 20;
            const kq = ongDoiChungNuoc('KI', n, V_MUOI_ML, false);
            B.data.daNhoRef = true;
            B.data.kqRef = kq;
            datOng(B.vessel.tRef, kq.vTong, kq.mau, kq.doDuc, 0);
            B.d.chem.show(B);
          },
        },
        {
          id: 'nhoCl5',
          role: 'start',
          verb: 'drip',
          item: 'dCl',
          into: ['tExp'],
          count: (B) => B.level.nCl5 || 20,
          drop: MAU.nuocCl2,
          needs: ['nhoNuoc5'],
          off: true,
          label: 'Nhỏ nước Cl₂ 0,05 M vào ống thí nghiệm KI',
          apply(B) {
            const n = B.level.nCl5 || 20;
            const kq = phanUngHalogen('Cl2', 'KI', n, V_MUOI_ML, false);
            B.data.daNhoExp = true;
            B.data.kqExp = kq;
            B.data.anim = { from: MAU.trong, to: kq.mau, op: kq.doDuc, ppt: kq.coKetTua, vTong: kq.vTong, dur: THOI_GIAN_ONG_THU };
            if (B.vessel.tExp.mL) B.vessel.tExp.mL(kq.vTong);
          },
        },
        {
          id: 'nhoTinhBot',
          role: 'prepare',
          verb: 'drip',
          item: 'dStarch',
          into: ['tRef', 'tExp'],
          n: GIOT_TINH_BOT,
          drop: MAU.trong,
          optional: true,
          free: true,
          off: true,
          needs: ['nhoCl5'],
          label: `Nhỏ ${GIOT_TINH_BOT} giọt hồ tinh bột vào cả hai ống kiểm tra I₂`,
          apply(B) {
            const n = B.level.nCl5 || 20;
            const kqE = phanUngHalogen('Cl2', 'KI', n, V_MUOI_ML, true);
            const kqR = ongDoiChungNuoc('KI', n, V_MUOI_ML, true);
            B.data.daThuTinhBot = true;
            B.data.kqExp = kqE;
            B.data.kqRef = kqR;
            datOng(B.vessel.tRef, kqR.vTong, kqR.mau, kqR.doDuc, 0);
            datOng(B.vessel.tExp, kqE.vTong, kqE.mau, kqE.doDuc, kqE.coKetTua ? MUC_TUA_DAY : 0);
            B.d.chem.show(B);
            if (B.d.onTinhBot) B.d.onTinhBot(B);
          },
        },

        /* Bước 9: Sát hạch dừng đúng mốc tách I₂ (muc_tieu theo seed) */
        {
          id: 'batQuat9',
          role: 'prepare',
          verb: 'press',
          item: 'hood',
          off: true,
          label: 'Bật quạt tủ hút',
          apply(B) {
            B.data.fan = true;
            B.switch('hood', true);
            B.d.chem.show(B);
          },
        },
        {
          id: 'chonGiot9',
          role: 'choose',
          var: 'buocGiot',
          repeat: true,
          free: true,
          verb: 'none',
          off: true,
          label: 'Chọn số giọt nước Cl₂ mỗi lần nhỏ',
          options: MUC_GIOT_SAT.map((n) => ({ v: n, label: `${n} giọt`, off: (B) => !!B.data.khoa })),
          apply(B) {
            B.d.chem.show(B);
          },
        },
        {
          id: 'nhoCl9',
          role: 'start',
          verb: 'drip',
          item: 'dCl',
          into: ['tExp'],
          count: (B) => B.level.buocGiot || 2,
          drop: MAU.nuocCl2,
          repeat: true,
          free: true,
          needs: ['batQuat9'],
          off: true,
          label: 'Nhỏ nước Cl₂ 0,05 M vào ống KI',
          guard: (B) => (B.data.khoa ? 'Chưa đúng. Bấm Làm lại để thử đề mới.' : null),
          apply(B) {
            const them = B.level.buocGiot || 2;
            const prevMau = B.data.kqExp ? B.data.kqExp.mau : MAU.trong;
            B.data.tongGiot += them;
            const kq = phanUngHalogen('Cl2', 'KI', B.data.tongGiot, B.data.vBanDau, false);
            const tt = kiemSatHach(B.data.tongGiot, B.data.vBanDau);
            B.data.daNhoExp = true;
            B.data.kqExp = kq;
            B.data.satTrangThai = tt;
            if (tt === 'dat') B.data.satDat = true;
            if (tt === 'du') B.data.khoa = true;
            B.data.anim = { from: prevMau, to: kq.mau, op: kq.doDuc, ppt: kq.coKetTua, vTong: kq.vTong, dur: THOI_GIAN_SAT_NHO };
            if (B.vessel.tExp.mL) B.vessel.tExp.mL(kq.vTong);
          },
        },
      ],
      rinse: RINSE,
      cols: steps[3].cols,
      chem: {
        speed: 1,
        marks(B) {
          const A = B.data.anim;
          if (!A) return [];
          if (B.data.step === 8) return [];
          const kq = B.data.kqExp;
          return [{ tag: 'tExp', ring: 'tExp', at: A.dur - 0.05, say: `Ống thí nghiệm XONG: ${kq ? kq.nhanHienTuong : ''}.` }];
        },
        show(B) {
          const D = B.data;
          B.tag('hood', `Tủ hút · quạt ${D.fan ? 'bật' : 'tắt'}`);
          if (D.step === 8) {
            const vStr = fmt(D.vBanDau, 1);
            if (!D.tongGiot) {
              B.tag('tExp', `Mẫu KI · ${vStr} mL (0,10 M)`);
            } else if (D.satTrangThai === 'dat') {
              B.tag('tExp', `Mẫu KI · ${D.tongGiot} giọt · vừa tách tủa I₂`);
            } else if (D.satTrangThai === 'du') {
              B.tag('tExp', `Mẫu KI · ${D.tongGiot} giọt · dư nước Cl₂`);
            } else {
              B.tag('tExp', `Mẫu KI · ${D.tongGiot} giọt · đỏ nâu, chưa tủa`);
            }
            return;
          }
          const tenM = D.muoi;
          if (D.daThuTinhBot) {
            B.tag('tRef', 'Đối chứng · + tinh bột · không màu');
            B.tag('tExp', 'Thí nghiệm · + tinh bột · xanh đen');
          } else {
            B.tag('tRef', D.daNhoRef ? `Đối chứng · ${tenM} · không màu` : `Đối chứng · ${tenM} ${fmt(V_MUOI_ML, 1)} mL`);
            B.tag(
              'tExp',
              D.daNhoExp && D.kqExp ? `Thí nghiệm · ${tenM} + Cl₂ · ${D.kqExp.nhanHienTuong}` : `Thí nghiệm · ${tenM} ${fmt(V_MUOI_ML, 1)} mL`,
            );
          }
        },
        frame(B, t) {
          const A = B.data.anim;
          if (!A) return { done: true };
          const k = clamp01(t / A.dur);
          B.vessel.tExp.look(mixHex(A.from, A.to, k), DO_DUC_TRONG + (A.op - DO_DUC_TRONG) * k);
          if (B.vessel.tExp.ppt) B.vessel.tExp.ppt(A.ppt ? MUC_TUA_DAY * clamp01((k - 0.35) / 0.65) : 0, MAU.tuaI2);
          if (k >= 1) {
            this.show(B);
            return { done: true };
          }
          return { done: false };
        },
        row(B) {
          const D = B.data;
          const kq = D.kqExp;
          if (!kq) return null;
          if (D.step === 3) {
            const c1 = `${kq.soGiot} giọt`;
            const c2 = 'Không màu';
            const c3 = kq.nhanHienTuong[0].toUpperCase() + kq.nhanHienTuong.slice(1);
            const c4 = `${fmt(kq.mgSanPham, 2)} mg`;
            return {
              key: `b4|${kq.soGiot}`,
              level: { nCl4: kq.soGiot },
              soGiot: kq.soGiot,
              c1,
              c2,
              c3,
              c4,
              cols: [c1, c2, c3, c4],
            };
          }
          if (D.step === 4) {
            const c1 = kq.soGiot <= MUC_GIOT_B5[0] ? `${kq.soGiot} giọt (mức ít)` : `${kq.soGiot} giọt (mức dư)`;
            const c2 = 'Không màu';
            const c3 = kq.coKetTua ? 'Kết tủa xám đen (I₂↓)' : 'Đỏ nâu (I₃⁻)';
            const c4 = D.daThuTinhBot ? 'tExp xanh đen · tRef không màu' : 'Chưa thử';
            const c5 = `${fmt(kq.mgSanPham, 2)} mg`;
            return {
              key: `b5|${kq.soGiot}`,
              level: { nCl5: kq.soGiot },
              soGiot: kq.soGiot,
              daThuTinhBot: !!D.daThuTinhBot,
              c1,
              c2,
              c3,
              c4,
              c5,
              cols: [c1, c2, c3, c4, c5],
            };
          }
          const tt = D.satTrangThai;
          const c1 = `${fmt(D.vBanDau, 1)} mL`;
          const c2 = `${D.tongGiot} giọt`;
          const c3 = kq.coKetTua ? 'Có kết tủa xám đen I₂↓' : 'Đỏ nâu, chưa kết tủa';
          const c4 = tt === 'dat' ? 'Đạt' : tt === 'du' ? 'Dư nước Cl₂' : 'Chưa tới mốc';
          return {
            key: `b9|s${D.seed}|g${D.tongGiot}`,
            level: { buocGiot: B.level.buocGiot || 2 },
            seed: D.seed,
            vBanDau: D.vBanDau,
            tongGiot: D.tongGiot,
            trangThai: tt,
            dat: tt === 'dat',
            c1,
            c2,
            c3,
            c4,
            cols: [c1, c2, c3, c4],
          };
        },
        read(B) {
          const D = B.data;
          if (D.step === 8) {
            const tt = D.satTrangThai;
            return {
              label: `Mẫu KI ${fmt(D.vBanDau, 1)} mL (0,10 M)`,
              big: String(D.tongGiot),
              unit: 'giọt Cl₂',
              cells: [
                ['Quạt tủ hút', D.fan ? 'Đang bật' : 'Đang tắt'],
                ['Hiện tượng', !D.tongGiot ? 'Trong suốt' : D.kqExp?.coKetTua ? 'Tủa xám đen' : 'Đỏ nâu'],
                ['Trạng thái', tt === 'dat' ? 'Đạt mốc' : tt === 'du' ? 'Dư Cl₂' : 'Đang thử'],
              ],
            };
          }
          const kq = D.kqExp;
          return {
            label: D.step === 3 ? 'Thí nghiệm Cl₂ + NaBr' : 'Thí nghiệm Cl₂ + KI',
            big: kq ? `${fmt(kq.mgSanPham, 2)}` : '0,00',
            unit: D.step === 3 ? 'mg Br₂' : 'mg I₂',
            cells: [
              ['Quạt tủ hút', D.fan ? 'Đang bật' : 'Đang tắt'],
              ['Đối chứng', D.daNhoRef ? 'Không màu' : 'Chưa nhỏ'],
              ['Thí nghiệm', D.daThuTinhBot ? 'Xanh đen' : kq ? kq.nhanHienTuong : 'Chưa nhỏ'],
            ],
          };
        },
      },
    },

    /* ---------- Bàn 3 · br: bước 6 (Br₂ + KI, H₂O, NaCl) ---------- */
    {
      id: 'br',
      name: 'Bàn 3 · Nước Br₂ với KI và NaCl',
      short: 'Nước Br₂',
      color: '#c2410c',
      at: [10.0, -5.5],
      ref: { nBr6: 20 },
      closeup: true,
      closeupHold: 1.8,
      eq: steps[5].eq,
      cond: steps[5].cond,
      text: 'Trong tủ hút có giá 3 ống chứa sẵn 2,0 mL: Ống 1 là KI 0,10 M, ống giữa là H₂O so màu, Ống 2 là NaCl 0,10 M. Kệ bên trái có lọ nước Br₂ 0,05 M.',
      note: 'Br₂ rất độc và gây bỏng da, hơi Br₂ kích ứng mạnh đường hô hấp: chỉ thao tác trong tủ hút quạt đang chạy và gom dung dịch sau thử vào cốc thải.',
      view: { target: [0.1, 1.15, 0.3], w: 8.2, h: 3.1, el: 24, az: 4 },
      items: [
        KE,
        { id: 'hood', kind: 'hood', at: [0, -0.55], opts: { w: 6.4, d: 3.1, h: 4.5 }, tag: 'Tủ hút · quạt tắt', lop: 'sau' },
        giaOng('ong'),
        { id: 't1', kind: 'tube', at: hole(0, 0), tag: 'Ống 1 · KI 2,0 mL', lop: 'giua', tram: 'ong' },
        { id: 'tW', kind: 'tube', at: hole(0, 2), tag: 'So màu · H₂O 2,0 mL', lop: 'giua', tram: 'ong' },
        { id: 't2', kind: 'tube', at: hole(0, 4), tag: 'Ống 2 · NaCl 2,0 mL', lop: 'giua', tram: 'ong' },
        {
          id: 'dBr',
          kind: 'dropper',
          at: [-2.0, -0.85],
          opts: { title: 'Br₂', sub: '0,05 M', name: 'Bromine water', pip: true },
          tag: 'Nước Br₂ 0,05 M',
          lop: 'sau',
          tram: 'thu',
        },
        SINK,
        WASH,
        WASTE,
      ],
      init(B) {
        Object.assign(B.data, { fan: false, daNho: false, kq1: null, kqW: null, kq2: null });
        B.switch('hood', false);
        ['t1', 'tW', 't2'].forEach((id) => {
          B.vessel[id].clear();
          datOng(B.vessel[id], V_MUOI_ML, MAU.trong, DO_DUC_TRONG, 0);
        });
        this.chem.show(B);
      },
      steps: [
        {
          id: 'batQuat6',
          role: 'prepare',
          verb: 'press',
          item: 'hood',
          label: 'Bật quạt tủ hút',
          apply(B) {
            B.data.fan = true;
            B.switch('hood', true);
            B.d.chem.show(B);
          },
        },
        {
          id: 'chonGiot6',
          role: 'choose',
          var: 'nBr6',
          repeat: true,
          until: 'nhoBr6',
          verb: 'none',
          label: 'Chọn số giọt nước Br₂ nhỏ vào ba ống',
          options: MUC_GIOT_B6.map((n) => ({ v: n, label: `${n} giọt` })),
          apply(B) {
            B.d.chem.show(B);
          },
        },
        {
          id: 'nhoBr6',
          role: 'start',
          verb: 'drip',
          item: 'dBr',
          into: ['t1', 'tW', 't2'],
          count: (B) => B.level.nBr6 || 20,
          drop: MAU.cam,
          needs: ['batQuat6'],
          label: 'Nhỏ nước Br₂ 0,05 M vào cả ba ống',
          apply(B) {
            const n = B.level.nBr6 || 20;
            B.data.daNho = true;
            B.data.kq1 = phanUngHalogen('Br2', 'KI', n, V_MUOI_ML, false);
            B.data.kqW = phanUngHalogen('Br2', 'H2O', n, V_MUOI_ML, false);
            B.data.kq2 = phanUngHalogen('Br2', 'NaCl', n, V_MUOI_ML, false);
            [
              ['t1', B.data.kq1],
              ['tW', B.data.kqW],
              ['t2', B.data.kq2],
            ].forEach(([id, kq]) => {
              if (B.vessel[id].mL) B.vessel[id].mL(kq.vTong);
            });
          },
        },
      ],
      rinse: RINSE,
      cols: steps[5].cols,
      chem: {
        speed: 1,
        marks(B) {
          return [{ tag: 't1', ring: 't1', at: THOI_GIAN_ONG_THU - 0.05, say: `Ống 1 (KI) XONG: ${B.data.kq1 ? B.data.kq1.nhanHienTuong : ''}; Ống 2 (NaCl) không đổi màu so với H₂O.` }];
        },
        show(B) {
          const D = B.data;
          B.tag('hood', `Tủ hút · quạt ${D.fan ? 'bật' : 'tắt'}`);
          B.tag('t1', D.daNho && D.kq1 ? `Ống 1 · KI + Br₂ · ${D.kq1.nhanHienTuong}` : 'Ống 1 · KI 2,0 mL');
          B.tag('tW', D.daNho && D.kqW ? `So màu · H₂O + Br₂ · ${D.kqW.nhanHienTuong}` : 'So màu · H₂O 2,0 mL');
          B.tag('t2', D.daNho && D.kq2 ? `Ống 2 · NaCl + Br₂ · ${D.kq2.nhanHienTuong}` : 'Ống 2 · NaCl 2,0 mL');
        },
        frame(B, t) {
          const k = clamp01(t / THOI_GIAN_ONG_THU);
          [
            ['t1', B.data.kq1],
            ['tW', B.data.kqW],
            ['t2', B.data.kq2],
          ].forEach(([id, kq]) => {
            if (!kq) return;
            B.vessel[id].look(mixHex(MAU.trong, kq.mau, k), DO_DUC_TRONG + (kq.doDuc - DO_DUC_TRONG) * k);
            if (B.vessel[id].ppt) B.vessel[id].ppt(kq.coKetTua ? MUC_TUA_DAY * clamp01((k - 0.35) / 0.65) : 0, MAU.tuaI2);
          });
          if (k >= 1) {
            this.show(B);
            return { done: true };
          }
          return { done: false };
        },
        row(B) {
          const { kq1, kqW, kq2 } = B.data;
          if (!kq1) return null;
          const c1 = `${kq1.soGiot} giọt`;
          const c2 = kq1.coKetTua ? `Kết tủa xám đen (${fmt(kq1.mgKetTua, 2)} mg I₂↓)` : `Đỏ nâu (${fmt(kq1.mgSanPham, 2)} mg I₂)`;
          const c3 = 'Màu cam pha loãng';
          const c4 = 'Màu cam như H₂O (không phản ứng)';
          return {
            key: `b6|${kq1.soGiot}`,
            level: { nBr6: kq1.soGiot },
            soGiot: kq1.soGiot,
            c1,
            c2,
            c3,
            c4,
            cols: [c1, c2, c3, c4],
          };
        },
        read(B) {
          const D = B.data;
          return {
            label: 'Thí nghiệm nước Br₂',
            big: D.kq1 ? `${fmt(D.kq1.mgSanPham, 2)}` : '0,00',
            unit: 'mg I₂ ở ống KI',
            cells: [
              ['Ống 1 (KI)', D.kq1 ? D.kq1.nhanHienTuong : 'Chưa nhỏ'],
              ['So màu (H₂O)', D.kqW ? D.kqW.nhanHienTuong : 'Chưa nhỏ'],
              ['Ống 2 (NaCl)', D.kq2 ? 'Không phản ứng' : 'Chưa nhỏ'],
            ],
          };
        },
      },
    },

    /* ---------- Bàn 4 · i2: bước 7 (I₂ + NaBr, H₂O, NaCl) ---------- */
    {
      id: 'i2',
      name: 'Bàn 4 · Nước I₂ với NaBr và NaCl',
      short: 'Nước I₂',
      color: '#9a3412',
      at: [-6.0, 5.5],
      ref: { nI7: 20 },
      closeup: true,
      closeupHold: 1.8,
      eq: steps[6].eq,
      cond: steps[6].cond,
      text: 'Giá 3 ống chứa sẵn 2,0 mL: Ống 1 là NaBr 0,10 M, ống giữa là H₂O so màu, Ống 2 là NaCl 0,10 M. Kệ bên trái có lọ nước I₂ 0,01 M.',
      note: 'I₂ có thể bay hơi nhẹ và làm ố da, quần áo: thao tác gọn, tránh hít trực tiếp hơi trên miệng ống và gom dung dịch sau thử vào cốc thải.',
      view: { target: [0.1, 1.15, 0.3], w: 7.6, h: 3.0, el: 24, az: -4 },
      items: [
        KE,
        giaOng('ong'),
        { id: 't1', kind: 'tube', at: hole(0, 0), tag: 'Ống 1 · NaBr 2,0 mL', lop: 'giua', tram: 'ong' },
        { id: 'tW', kind: 'tube', at: hole(0, 2), tag: 'So màu · H₂O 2,0 mL', lop: 'giua', tram: 'ong' },
        { id: 't2', kind: 'tube', at: hole(0, 4), tag: 'Ống 2 · NaCl 2,0 mL', lop: 'giua', tram: 'ong' },
        {
          id: 'dI',
          kind: 'dropper',
          at: [-2.0, -0.85],
          opts: { title: 'I₂', sub: '0,01 M', name: 'Iodine water in KI', pip: true },
          tag: 'Nước I₂ 0,01 M',
          lop: 'sau',
          tram: 'thu',
        },
        SINK,
        WASH,
        WASTE,
      ],
      init(B) {
        Object.assign(B.data, { daNho: false, kq1: null, kqW: null, kq2: null });
        ['t1', 'tW', 't2'].forEach((id) => {
          B.vessel[id].clear();
          datOng(B.vessel[id], V_MUOI_ML, MAU.trong, DO_DUC_TRONG, 0);
        });
        this.chem.show(B);
      },
      steps: [
        {
          id: 'chonGiot7',
          role: 'choose',
          var: 'nI7',
          repeat: true,
          until: 'nhoI7',
          verb: 'none',
          label: 'Chọn số giọt nước I₂ nhỏ vào ba ống',
          options: MUC_GIOT_B7.map((n) => ({ v: n, label: `${n} giọt` })),
          apply(B) {
            B.d.chem.show(B);
          },
        },
        {
          id: 'nhoI7',
          role: 'start',
          verb: 'drip',
          item: 'dI',
          into: ['t1', 'tW', 't2'],
          count: (B) => B.level.nI7 || 20,
          drop: MAU.doNau,
          label: 'Nhỏ nước I₂ 0,01 M vào cả ba ống',
          apply(B) {
            const n = B.level.nI7 || 20;
            B.data.daNho = true;
            B.data.kq1 = phanUngHalogen('I2', 'NaBr', n, V_MUOI_ML, false);
            B.data.kqW = phanUngHalogen('I2', 'H2O', n, V_MUOI_ML, false);
            B.data.kq2 = phanUngHalogen('I2', 'NaCl', n, V_MUOI_ML, false);
            [
              ['t1', B.data.kq1],
              ['tW', B.data.kqW],
              ['t2', B.data.kq2],
            ].forEach(([id, kq]) => {
              if (B.vessel[id].mL) B.vessel[id].mL(kq.vTong);
            });
          },
        },
      ],
      rinse: RINSE,
      cols: steps[6].cols,
      chem: {
        speed: 1,
        marks() {
          return [{ tag: 'tW', ring: 'tW', at: THOI_GIAN_ONG_THU - 0.05, say: 'Cả ba ống cùng màu nâu nhạt hệt ống so màu H₂O: I₂ không phản ứng với NaBr và NaCl.' }];
        },
        show(B) {
          const D = B.data;
          B.tag('t1', D.daNho ? 'Ống 1 · NaBr + I₂ · nâu nhạt (không đổi)' : 'Ống 1 · NaBr 2,0 mL');
          B.tag('tW', D.daNho ? 'So màu · H₂O + I₂ · nâu nhạt' : 'So màu · H₂O 2,0 mL');
          B.tag('t2', D.daNho ? 'Ống 2 · NaCl + I₂ · nâu nhạt (không đổi)' : 'Ống 2 · NaCl 2,0 mL');
        },
        frame(B, t) {
          const k = clamp01(t / THOI_GIAN_ONG_THU);
          [
            ['t1', B.data.kq1],
            ['tW', B.data.kqW],
            ['t2', B.data.kq2],
          ].forEach(([id, kq]) => {
            if (!kq) return;
            B.vessel[id].look(mixHex(MAU.trong, kq.mau, k), DO_DUC_TRONG + (kq.doDuc - DO_DUC_TRONG) * k);
          });
          if (k >= 1) {
            this.show(B);
            return { done: true };
          }
          return { done: false };
        },
        row(B) {
          const { kq1 } = B.data;
          if (!kq1) return null;
          const c1 = `${kq1.soGiot} giọt`;
          const c2 = 'Nâu nhạt như H₂O (không phản ứng)';
          const c3 = 'Nâu nhạt pha loãng';
          const c4 = 'Nâu nhạt như H₂O (không phản ứng)';
          return {
            key: `b7|${kq1.soGiot}`,
            level: { nI7: kq1.soGiot },
            soGiot: kq1.soGiot,
            c1,
            c2,
            c3,
            c4,
            cols: [c1, c2, c3, c4],
          };
        },
        read(B) {
          const D = B.data;
          return {
            label: 'Thí nghiệm nước I₂',
            big: D.daNho ? '0' : '–',
            unit: 'phản ứng xảy ra',
            cells: [
              ['Ống 1 (NaBr)', D.daNho ? 'Không đổi' : 'Chưa nhỏ'],
              ['So màu (H₂O)', D.daNho ? 'Nâu nhạt' : 'Chưa nhỏ'],
              ['Ống 2 (NaCl)', D.daNho ? 'Không đổi' : 'Chưa nhỏ'],
            ],
          };
        },
      },
    },

    /* ---------- Bàn 5 · xep: bước 8 (Xếp thứ tự tính oxi hoá, bước luyện có chấm CH1–CH3) ---------- */
    {
      id: 'xep',
      name: 'Bàn 5 · Đối chiếu và xếp tính oxi hoá',
      short: 'Xếp tính oxi hoá',
      color: '#4f46e5',
      at: [6.0, 5.5],
      ref: {},
      closeup: true,
      closeupHold: 1.4,
      eq: 'X₂ + 2Y⁻ → 2X⁻ + Y₂',
      cond: steps[7].cond,
      text: 'Trong tủ hút quạt đang chạy đặt ba ống mẫu kết quả tiêu biểu (NaBr + Cl₂ cam, KI + Br₂ đỏ nâu, NaBr + I₂ không đổi) cùng ba lọ nước halogen đóng kín trên kệ để đối chiếu khi xếp bậc tính oxi hoá.',
      note: 'Các ống mẫu và lọ nước halogen (Cl₂, Br₂, I₂) được đậy kín và đặt trong tủ hút quạt đang chạy: chỉ quan sát đối chiếu màu, không mở nắp ngoài tủ hút.',
      view: { target: [0.1, 1.15, 0.3], w: 8.4, h: 3.1, el: 24, az: 4 },
      items: [
        KE,
        { id: 'hood', kind: 'hood', at: [0, -0.55], opts: { w: 6.4, d: 3.1, h: 4.5 }, tag: 'Tủ hút · quạt bật', lop: 'sau' },
        giaOng('ong'),
        { id: 't1', kind: 'tube', at: hole(0, 0), tag: 'Ống 1 · NaBr + Cl₂ · màu cam', lop: 'giua', tram: 'ong' },
        { id: 't2', kind: 'tube', at: hole(0, 2), tag: 'Ống 2 · KI + Br₂ · đỏ nâu', lop: 'giua', tram: 'ong' },
        { id: 't3', kind: 'tube', at: hole(0, 4), tag: 'Ống 3 · NaBr + I₂ · không đổi', lop: 'giua', tram: 'ong' },
        {
          id: 'bCl',
          kind: 'bottle',
          at: [-3.0, -0.85],
          opts: { title: 'Cl₂', sub: '0,05 M', name: 'Chlorine water', amber: true },
          tag: 'Nước Cl₂ 0,05 M',
          lop: 'sau',
          tram: 'mau',
        },
        {
          id: 'bBr',
          kind: 'bottle',
          at: [-2.1, -0.85],
          opts: { title: 'Br₂', sub: '0,05 M', name: 'Bromine water', amber: true },
          tag: 'Nước Br₂ 0,05 M',
          lop: 'sau',
          tram: 'mau',
        },
        {
          id: 'bI',
          kind: 'bottle',
          at: [-1.2, -0.85],
          opts: { title: 'I₂', sub: '0,01 M', name: 'Iodine water', amber: true },
          tag: 'Nước I₂ 0,01 M',
          lop: 'sau',
          tram: 'mau',
        },
        SINK,
        WASH,
        WASTE,
      ],
      init(B) {
        Object.assign(B.data, { xepDat: false, lastXep: null });
        B.switch('hood', true);
        datOng(B.vessel.t1, V_MAU_XEP_ML, MAU.cam, DO_DUC_MAU, 0);
        datOng(B.vessel.t2, V_MAU_XEP_ML, MAU.doNau, DO_DUC_MAU, 0);
        datOng(B.vessel.t3, V_MAU_XEP_ML, MAU.nauNhat, DO_DUC_MAU, 0);
        this.chem.show(B);
      },
      steps: [
        {
          id: 'hang1',
          role: 'choose',
          var: 'r1',
          group: 'xep',
          repeat: true,
          free: true,
          verb: 'none',
          label: 'Gán nhãn bậc 1 (tính oxi hoá mạnh nhất)',
          options: XEP_OPTS,
          apply: chamXep,
        },
        {
          id: 'hang2',
          role: 'choose',
          var: 'r2',
          group: 'xep',
          repeat: true,
          free: true,
          verb: 'none',
          label: 'Gán nhãn bậc 2 (tính oxi hoá ở giữa)',
          options: XEP_OPTS,
          apply: chamXep,
        },
        {
          id: 'hang3',
          role: 'choose',
          var: 'r3',
          group: 'xep',
          repeat: true,
          free: true,
          verb: 'none',
          label: 'Gán nhãn bậc 3 (tính oxi hoá yếu nhất)',
          options: XEP_OPTS,
          apply: chamXep,
        },
      ],
      rinse: RINSE,
      cols: steps[7].cols,
      chem: {
        speed: 1,
        show(B) {
          B.tag('hood', 'Tủ hút · quạt bật');
          B.tag('t1', 'Ống 1 · NaBr + Cl₂ · màu cam');
          B.tag('t2', 'Ống 2 · KI + Br₂ · đỏ nâu');
          B.tag('t3', 'Ống 3 · NaBr + I₂ · không đổi');
        },
        frame() {
          return { done: true };
        },
        row(B) {
          if (!B.data.xepDat) return null;
          const c1 = 'Bậc 1 > Bậc 2 > Bậc 3';
          const c2 = 'Cl₂ > Br₂ > I₂';
          const c3 = `${SO_MUOI_DAY.Cl2} · ${SO_MUOI_DAY.Br2} · ${SO_MUOI_DAY.I2}`;
          const c4 = 'Đạt';
          return {
            key: 'b8|dat',
            dat: true,
            c1,
            c2,
            c3,
            c4,
            cols: [c1, c2, c3, c4],
          };
        },
        read(B) {
          const daGan = [B.st.hang1, B.st.hang2, B.st.hang3].filter(Boolean).length;
          return {
            label: 'Xếp bậc tính oxi hoá',
            big: B.data.xepDat ? 'Đạt' : `${daGan}/3`,
            unit: B.data.xepDat ? '' : 'bậc đã gán',
            cells: [
              ['Bậc 1', B.st.hang1 ? CONG_THUC_HAL[B.level.r1] : 'Chưa gán'],
              ['Bậc 2', B.st.hang2 ? CONG_THUC_HAL[B.level.r2] : 'Chưa gán'],
              ['Bậc 3', B.st.hang3 ? CONG_THUC_HAL[B.level.r3] : 'Chưa gán'],
            ],
          };
        },
      },
    },
  ],
};
