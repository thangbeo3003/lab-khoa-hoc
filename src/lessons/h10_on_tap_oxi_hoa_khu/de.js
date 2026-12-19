// CHEM10-31 · Ôn tập chương 4 (Hoá 10 KNTT bài 16, tr. 78–79): săn phản ứng oxi hoá – khử.
// Khuôn K1, chế độ đoán rồi kiểm (kieu 'ro', DEFINE_ON_TAP OT3, L7): mẫu có tên; mỗi ca em đoán trước, rồi làm thật trên bàn Lab 2; máy so lời đoán với
// điều sổ ống tính ra. "Có phải oxi hoá – khử" và "chất khử" lấy từ electron chuyển trong phản ứng của máy (k1_logic.eCuaOng), bài không gõ đáp án.
// Ca theo stemlabs (CSV dòng CHEM10-31: Fe + CuSO₄, Zn + HCl, Mg cháy, NaOH + HCl). Mg cháy trong không khí chưa có trên bàn Lab 2 (không có O₂, không đốt):
// thay bằng Mg + HCl ở Sát hạch, cùng là Mg nhường 2 electron (bai_tu_dat). Thêm Cl₂ + KBr (chất khử không phải kim loại, bài gốc 10-05) và các ca có phản ứng
// nhưng không oxi hoá – khử (AgNO₃ + NaCl, BaCl₂ + Na₂SO₄, CuSO₄ + NaOH) để tách hai loại phản ứng (sach: Hoá 10 KNTT bài 15).
// Dữ liệu đề (thuần, không DOM): lesson.js dựng bài từ đây; kit/on_tap/k1_de.test.mjs kiểm bằng node.
import { LESSONS } from '../../catalog/hoa.js';

const book = LESSONS.find((o) => o.code === 'CHEM10-31');
const ca = (mau, thuoc) => ({ mau, thuoc });
export const DE = {
  id: 'CHEM10-31-on-tap',
  kieu: 'ro',
  title: 'Ôn tập chương 4: săn phản ứng oxi hoá – khử',
  grade: 'Hoá 10',
  book: { ...book, series: 'Kết nối tri thức' },
  question: 'Trộn hai chất trong ống nghiệm: làm sao biết đó có phải phản ứng oxi hoá – khử không, và chất nào nhường electron?',
  chain: [['Đoán trước', 'oxi hoá – khử? chất khử?'], ['Làm thật', 'bàn Lab 2'], ['So', 'electron có chuyển không'], ['Sát hạch', '4 ca mới, làm một lần']],
  disclaimer: 'Bản dựng thử, chưa có giáo viên duyệt. Thể tích, số giọt do bài tự đặt; màu trên màn hình là minh hoạ. Cl₂ độc: ngoài thật chỉ làm trong tủ hút. Mg cháy (đề gốc) chưa làm được trên bàn nên thay bằng Mg + HCl.',
  mau: ['CuSO4', 'HCl', 'KBr', 'AgNO3', 'BaCl2', 'H2SO4'],
  thuoc: ['Fe', 'Zn', 'NaOH', 'Cl2', 'NaCl', 'Mg', 'Cu', 'Na2SO4'],
  hoi: ['oxh', 'khu'],
  nhanOng: { CuSO4: 'CuSO₄', HCl: 'HCl', KBr: 'KBr', AgNO3: 'AgNO₃', BaCl2: 'BaCl₂', H2SO4: 'H₂SO₄' },
  dat: {
    sub: 'đoán trước',
    q: 'Thả một mẩu Fe vào dung dịch CuSO₄ màu xanh. Điều gì xảy ra với Fe?',
    vi: 'Phần Tiến hành có 5 ca. Mỗi ca em đoán trước rồi mới làm. Đoán sai không sao: máy chỉ ra chỗ lệch.',
    hoi: 'Em nghĩ điều gì xảy ra với Fe?',
    chon: ['Fe nhường electron, tan dần', 'Fe nhận electron', 'Fe không đổi'],
    goal: 'Chọn một ý ở bảng bên phải.',
    sum: 'Kim loại đứng trước trong dãy hoạt động nhường electron cho ion kim loại đứng sau.',
  },
  loai: {
    short: 'Đoán rồi kiểm 5 ca', sub: 'đoán, làm, so',
    q: 'Mỗi ca: đoán có phải oxi hoá – khử không và chất nào nhường electron, rồi làm thật để kiểm.',
    vi: 'Chọn ca ở mục Các ca, chọn lời đoán, rồi rót mẫu vào ống trống và thêm chất còn lại. Máy so lời đoán với điều thấy trong ống và trong kính soi.',
    goal: 'Kiểm đủ 5 ca.',
    luong: { mL: 2, giot: 10 }, // bai_tu_dat; kim loại: một mẩu (Lab 2 PIECE)
    ca: [ca('CuSO4', 'Fe'), ca('HCl', 'Zn'), ca('HCl', 'NaOH'), ca('KBr', 'Cl2'), ca('AgNO3', 'NaCl')],
    ketLuan: 'Phản ứng oxi hoá – khử có electron chuyển từ chất khử sang chất oxi hoá: kim loại tan, kim loại khác bám ra, khí H₂ thoát ra, halogen mạnh đẩy halogen yếu. Trung hoà và tạo kết tủa trao đổi ion có phản ứng nhưng không có electron chuyển.',
    sum: 'Có phản ứng chưa chắc là oxi hoá – khử: phải có chất nhường và chất nhận electron.',
  },
  giai: {
    n: 'Electron đi từ chất khử sang chất oxi hoá',
    ca: [ca('CuSO4', 'Fe'), ca('HCl', 'Zn'), ca('HCl', 'NaOH'), ca('KBr', 'Cl2'), ca('AgNO3', 'NaCl')],
    nhan: ['Fe/Cu', 'Zn/H', 'H/OH', 'Br/Cl', 'Ag/Cl'], // nhãn ống ngắn (hai phần tử gặp nhau), không chồng nhau trên giá
    soi: 0,
    q: 'Vì sao Fe + CuSO₄ là phản ứng oxi hoá – khử, còn AgNO₃ + NaCl thì không, dù cả hai đều thấy rõ hiện tượng?',
    doc: [
      'Fe + Cu²⁺ → Fe²⁺ + Cu: mỗi nguyên tử Fe nhường 2 electron (số oxi hoá 0 → +2), ion Cu²⁺ nhận 2 electron (+2 → 0). Fe là chất khử, Cu²⁺ là chất oxi hoá.',
      'Zn + 2H⁺ → Zn²⁺ + H₂: Zn nhường 2 electron cho 2 ion H⁺. Cl₂ + 2Br⁻ → 2Cl⁻ + Br₂: chính Br⁻ nhường electron, nên chất khử ở đây là KBr chứ không phải kim loại.',
      'H⁺ + OH⁻ → H₂O và Ag⁺ + Cl⁻ → AgCl↓: các ion chỉ ghép lại với nhau, số oxi hoá của mọi nguyên tố giữ nguyên, nên không có electron chuyển.',
      'Cân bằng theo thăng bằng electron: tổng electron chất khử nhường bằng tổng electron chất oxi hoá nhận (sach: Hoá 10 KNTT bài 15).',
    ],
    luu: 'Trên giá: A CuSO₄ + Fe, B HCl + Zn, C HCl + NaOH, D KBr + Cl₂, E AgNO₃ + NaCl. Kính soi ống A (Fe + Cu²⁺): chấm cam là electron chuyển. Chạm ống khác để soi.',
  },
  sat: {
    short: 'Sát hạch', sub: '4 ca mới, làm một lần',
    q: '4 ca chưa làm ở phần trước. Đoán rồi làm, mỗi ca một lần.',
    vi: 'Lượng khác: 1,5 mL mẫu, 8 giọt. Đạt khi khớp từ 80% số câu đoán. Chưa đạt thì làm đề mới.',
    goal: 'Khớp từ 80% số câu đoán.',
    luong: { mL: 1.5, giot: 8 }, // bai_tu_dat, khác bước luyện (CH6)
    ca: [ca('HCl', 'Mg'), ca('AgNO3', 'Cu'), ca('BaCl2', 'Na2SO4'), ca('CuSO4', 'NaOH'), ca('H2SO4', 'Fe'), ca('CuSO4', 'Zn')],
    so: 4,
    ketLuan: 'Nhìn ra chất nhường electron là nhìn ra chất có số oxi hoá tăng.',
    sum: 'Đoán đúng loại phản ứng và chất khử ở các ca chưa từng làm.',
  },
  tongKet: 'Phản ứng oxi hoá – khử là phản ứng có electron chuyển: chất khử nhường electron (số oxi hoá tăng), chất oxi hoá nhận electron (số oxi hoá giảm). Kim loại + acid, kim loại + muối, halogen + muối halide là oxi hoá – khử; trung hoà và trao đổi ion tạo kết tủa thì không.',
  tu: [
    ['Chất khử', 'Chất nhường electron; số oxi hoá của nó tăng.'],
    ['Chất oxi hoá', 'Chất nhận electron; số oxi hoá của nó giảm.'],
  ],
};
