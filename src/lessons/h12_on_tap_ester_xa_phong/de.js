// CHEM12-52 · Ôn tập chương 1 (Hoá 12 KNTT bài 3, tr. 19): ester, chất béo hay xà phòng?
// Khuôn K1, chế độ đoán rồi kiểm (kieu 'ro', DEFINE_ON_TAP OT3, L7). Mẫu theo stemlabs (CSV dòng CHEM12-52: ethyl acetate, dầu ăn, xà phòng, chất giặt rửa tổng hợp);
// phép thử theo đề: tính tan (nước, lắc), thuỷ phân (NaOH, đun), tạo bọt trong nước cứng (CaCl₂, lắc). Dấu hiệu do máy Lab 2 tính (huuCoRule: tách lớp khongTan,
// bọt, xà phòng hoá; sach: Hoá 12 KNTT bài 1, 2). Lớp ester, lớp dầu trong ống vẽ theo lượng còn lại trong sổ ống.
// Thuốc thử rót trước (2 mL), mẫu nhỏ sau (3 giọt) để NaOH dư, thuỷ phân hết trong lượt đun (bai_tu_dat).
import { LESSONS } from '../../catalog/hoa.js';

const book = LESSONS.find((o) => o.code === 'CHEM12-52');
const ca = (mau, thuoc) => ({ mau, thuoc });
export const DE = {
  id: 'CHEM12-52-on-tap',
  kieu: 'ro',
  title: 'Ôn tập chương 1: ester, chất béo hay xà phòng?',
  grade: 'Hoá 12',
  book: { ...book, series: 'Kết nối tri thức' },
  question: 'Ester, dầu ăn, xà phòng và chất giặt rửa trông đều như chất lỏng. Trong nước, khi đun với kiềm và trong nước cứng, mỗi chất cho thấy gì?',
  chain: [['Đoán trước', 'tan, thuỷ phân, bọt'], ['Làm thật', 'bàn Lab 2'], ['So', 'khớp hay lệch'], ['Sát hạch', '4 ca mới, làm một lần']],
  disclaimer: 'Bản dựng thử, chưa có giáo viên duyệt. Lượng mẫu, nồng độ do bài tự đặt; dầu ăn coi là triolein, xà phòng là sodium stearate. Màu, bọt trên màn hình là minh hoạ. NaOH ăn da; ester dễ cháy, đun cách xa lửa trần.',
  mau: ['etylaxetat', 'dauan', 'xaphong', 'giatrua'],
  thuoc: ['H2O', 'NaOH', 'CaCl2'],
  thuocTruoc: true,
  dun: { NaOH: true },
  lac: { H2O: true, CaCl2: true },
  hoi: ['dau', 'pu'],
  tenThuoc: { H2O: 'H₂O, lắc', NaOH: 'NaOH, đun', CaCl2: 'CaCl₂ (nước cứng), lắc' },
  nhanOng: { etylaxetat: 'CH₃COOC₂H₅', dauan: '(RCOO)₃C₃H₅', xaphong: 'RCOONa', giatrua: 'RSO₃Na' }, // R: gốc hydrocarbon dài (sach: Hoá 12 KNTT bài 2 ghi xà phòng RCOONa)
  dat: {
    sub: 'đoán trước',
    q: 'Ở vùng nước cứng, giặt bằng xà phòng thì sao?',
    vi: 'Nước cứng chứa nhiều ion Ca²⁺, Mg²⁺. Phần Tiến hành có 7 ca: mỗi ca em đoán trước rồi mới làm.',
    hoi: 'Em nghĩ xà phòng trong nước cứng sẽ thế nào?',
    chon: ['Vẫn nhiều bọt như nước thường', 'Ít bọt, có cặn trắng', 'Không tan, nổi thành lớp'],
    goal: 'Chọn một ý ở bảng bên phải.',
    sum: 'Bọt và cặn cho biết xà phòng còn tác dụng hay đã bị ion Ca²⁺ giữ lại.',
  },
  loai: {
    short: 'Đoán rồi kiểm 7 ca', sub: 'đoán, làm, so',
    q: 'Mỗi ca: đoán sẽ thấy gì và có phản ứng không, rồi làm thật để kiểm.',
    vi: 'Chọn ca ở mục Các ca, chọn lời đoán. Rót 2 mL thuốc thử vào ống trống, nhỏ 3 giọt mẫu; phép thử có lắc thì ống tự lắc, NaOH thì đun nhẹ.',
    goal: 'Kiểm đủ 7 ca.',
    luong: { mL: 2, giotMau: 3 }, // bai_tu_dat
    ca: [ca('etylaxetat', 'H2O'), ca('xaphong', 'H2O'), ca('dauan', 'NaOH'), ca('giatrua', 'NaOH'), ca('xaphong', 'CaCl2'), ca('giatrua', 'CaCl2'), ca('etylaxetat', 'CaCl2')],
    ketLuan: 'Ester và chất béo không tan, nổi thành lớp trên; đun với NaOH thì bị thuỷ phân, hai lớp tan vào nhau. Xà phòng và chất giặt rửa tan, lắc tạo nhiều bọt. Trong nước cứng xà phòng tạo cặn trắng, ít bọt; chất giặt rửa vẫn nhiều bọt.',
    sum: 'Tan hay không, thuỷ phân hay không, bọt trong nước cứng: ba phép thử tách bốn loại chất.',
  },
  giai: {
    n: 'Đầu ưa nước, đuôi kị nước',
    ca: [ca('etylaxetat', 'H2O'), ca('dauan', 'NaOH'), ca('xaphong', 'CaCl2'), ca('giatrua', 'CaCl2')],
    nhan: ['ester', 'dầu', 'RCOONa', 'RSO₃Na'], // mỗi ống một mẫu khác nhau: nhãn ống ghi mẫu, thuốc thử ở dòng lưu ý
    soi: 2,
    q: 'Vì sao xà phòng mất bọt trong nước cứng, còn chất giặt rửa tổng hợp thì không?',
    doc: [
      'Ester và chất béo không có nhóm ưa nước đủ mạnh nên không tan, lại nhẹ hơn nước nên nổi thành lớp trên.',
      'Đun với NaOH, ester và chất béo bị thuỷ phân thành muối và ancol (ethanol, glycerol) đều tan, nên hai lớp tan vào nhau. Thuỷ phân chất béo trong kiềm chính là cách nấu xà phòng.',
      'Phân tử xà phòng RCOONa và chất giặt rửa RSO₃Na có đầu ion ưa nước, đuôi hydrocarbon dài kị nước: lắc thì chúng bao lấy bọt khí, tạo nhiều bọt.',
      'Ca²⁺ của nước cứng kết hợp với RCOO⁻ tạo (RCOO)₂Ca không tan: cặn trắng, xà phòng bị giữ lại nên ít bọt. Muối calcium của RSO₃⁻ vẫn tan, nên chất giặt rửa vẫn giặt được trong nước cứng (sach: Hoá 12 KNTT bài 2).',
    ],
    luu: 'Trên giá: A ester + H₂O, B dầu ăn + NaOH (đun), C RCOONa + CaCl₂, D RSO₃Na + CaCl₂. Kính soi ống C (xà phòng trong nước cứng). Chạm ống khác để soi.',
  },
  sat: {
    short: 'Sát hạch', sub: '4 ca mới, làm một lần',
    q: '4 ca chưa làm ở phần trước. Đoán rồi làm, mỗi ca một lần.',
    vi: 'Lượng khác: 1,5 mL thuốc thử, 2 giọt mẫu. Đạt khi khớp từ 80% số câu đoán. Chưa đạt thì làm đề mới.',
    goal: 'Khớp từ 80% số câu đoán.',
    luong: { mL: 1.5, giotMau: 2 }, // bai_tu_dat, khác bước luyện (CH6)
    ca: [ca('dauan', 'H2O'), ca('giatrua', 'H2O'), ca('etylaxetat', 'NaOH'), ca('xaphong', 'NaOH'), ca('dauan', 'CaCl2')],
    so: 4,
    ketLuan: 'Đoán đúng dấu hiệu của các cặp chưa từng làm là hiểu cấu tạo, không phải nhớ bảng.',
    sum: 'Suy dấu hiệu từ cấu tạo: không tan, thuỷ phân, đầu ưa nước – đuôi kị nước.',
  },
  tongKet: 'Ester và chất béo không tan trong nước, nổi thành lớp trên, bị thuỷ phân khi đun với NaOH (chất béo cho xà phòng và glycerol). Xà phòng RCOONa và chất giặt rửa RSO₃Na tan, tạo nhiều bọt; trong nước cứng xà phòng tạo cặn (RCOO)₂Ca, ít bọt, còn chất giặt rửa vẫn nhiều bọt.',
  tu: [
    ['Xà phòng hoá', 'Thuỷ phân ester hoặc chất béo trong kiềm, tạo muối của acid và ancol.'],
    ['Nước cứng', 'Nước chứa nhiều ion Ca²⁺, Mg²⁺.'],
  ],
};
