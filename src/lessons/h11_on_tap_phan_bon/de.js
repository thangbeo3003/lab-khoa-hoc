// CHEM11-50 · Ôn tập chương 2 (Hoá 11 KNTT bài 9): nhận biết 5 mẫu phân bón và hợp chất N, S không nhãn.
// Bài ôn tập khuôn K1 (DEFINE_ON_TAP.md mục 2c): bàn, sổ ống, máy phản ứng, đèn cồn là của Lab 2; bài chỉ KHAI lọ mẫu, thuốc thử, lượng và câu chữ.
// Dữ liệu đề (thuần, không DOM): lesson.js dựng bài từ đây; kit/on_tap/k1_de.test.mjs kiểm bằng node (T13, T14).
import { LESSONS } from '../../catalog/hoa.js';
import { QUY } from '../../kit/on_tap/k1_logic.js';

const book = LESSONS.find((o) => o.code === 'CHEM11-50');
export const DE = {
  id: 'CHEM11-50-on-tap',
  title: 'Ôn tập chương 2: nhận ra 5 mẫu phân bón',
  grade: 'Hoá 11',
  book: { ...book, series: 'Kết nối tri thức' },
  question: 'Năm lọ không nhãn chứa NH₄Cl, (NH₄)₂SO₄, KNO₃, Na₂SO₄, urea. Với NaOH (đun nhẹ), BaCl₂ và giấy quỳ, làm sao nhận ra cả năm lọ bằng ít phép thử nhất?',
  chain: [['NaOH, đun nhẹ', 'NH₄⁺ và urea cho khí NH₃ mùi khai'], ['BaCl₂', 'SO₄²⁻ kết tủa trắng BaSO₄'], ['Giấy quỳ', 'muối ammonium hoá đỏ, urea không đổi'], ['Sát hạch', 'đề mới, nộp một lần']],
  disclaimer: 'Bản dựng thử, chưa có giáo viên duyệt. Nồng độ, thể tích mẫu và số giọt do bài tự đặt; màu trên màn hình là minh hoạ. NH₃ kích ứng mắt, mũi; BaCl₂ độc, không nếm.',
  min: 8, // máy tính (cây loại trừ xấu nhất)
  mau: ['NH4Cl', 'NH42SO4', 'KNO3', 'Na2SO4', 'urea'], // stemlabs: CSV dòng CHEM11-50
  thuoc: ['NaOH', 'BaCl2', QUY], // stemlabs: NaOH đun nhẹ, BaCl₂, quỳ tím
  dun: { NaOH: true }, // stemlabs: "NaOH đun nhẹ" — nhỏ NaOH rồi hơ ống trên đèn cồn
  tenThuoc: { NaOH: 'NaOH, đun' },
  nhanOng: { NH42SO4: '(NH₄)₂SO₄', urea: 'urea' },
  dat: {
    sub: 'đoán thuốc thử mở đầu',
    q: 'Năm lọ phân bón trông y hệt nhau. Thử thuốc thử nào trước thì nhanh nhất?',
    vi: 'Mỗi phép thử là lấy mẫu một lọ vào ống trống rồi thêm một thuốc thử (NaOH thì đun nhẹ), hoặc chấm giấy quỳ.',
    hoi: 'Em sẽ thử thuốc thử nào trước?',
    goal: 'Chọn một thuốc thử ở bảng bên phải.',
    sum: 'Mỗi thuốc thử chỉ chia 5 lọ thành 2 nhóm: phải phối hợp cả ba.',
  },
  loai: {
    short: 'Nhận ra 5 lọ', sub: 'thử, đọc bảng, gán nhãn',
    q: 'Nhận ra cả 5 lọ bằng ít phép thử nhất.',
    vi: 'Lấy mẫu một lọ vào ống trống, thêm thuốc thử, đọc dấu hiệu. Bảng ở tab Số liệu tự ghi. Đủ dấu hiệu thì gán nhãn.',
    goal: 'Gán đúng nhãn cho cả 5 lọ.',
    luong: { mL: 1, giot: 5 }, // bai_tu_dat
    ketLuan: 'NaOH đun nhẹ tách nhóm có N dạng NH₄⁺ hoặc urea (khí mùi khai) khỏi KNO₃, Na₂SO₄; BaCl₂ tách lọ có SO₄²⁻; giấy quỳ tách muối ammonium (hoá đỏ) khỏi urea.',
    sum: 'Phối hợp NaOH đun nhẹ, BaCl₂ và giấy quỳ là đủ nhận ra 5 lọ.',
  },
  giai: {
    n: 'Vì sao cần cả ba thuốc thử',
    thuoc: 'NaOH', soi: 'NH4Cl', // bằng chứng trên bàn: 5 lọ + NaOH đun nhẹ cạnh nhau; kính soi ống NH₄Cl (NH₄⁺ + OH⁻ → NH₃↑ + H₂O)
    q: 'Vì sao một thuốc thử không đủ, và mỗi thuốc thử nhận ra ion nào?',
    doc: [
      'OH⁻ lấy H⁺ của NH₄⁺ tạo khí NH₃ mùi khai; đun nóng thì khí thoát ra rõ. Urea không có NH₄⁺ nhưng bị kiềm nóng thuỷ phân nên cũng giải phóng NH₃. KNO₃, Na₂SO₄ không cho khí.',
      'Ba²⁺ gặp SO₄²⁻ tạo BaSO₄ kết tủa trắng, không tan trong acid: nhận ra (NH₄)₂SO₄ và Na₂SO₄.',
      'Muối ammonium của acid mạnh có môi trường acid nên quỳ hoá đỏ; urea, KNO₃, Na₂SO₄ trung tính. Mỗi thuốc thử chỉ chia 5 lọ làm 2 nhóm, nên phải phối hợp cả ba.',
    ],
    luu: 'Trên giá: 5 lọ, mỗi ống thêm NaOH rồi đun nhẹ. Chạm một ống để soi hạt trong ống đó.',
  },
  sat: {
    short: 'Sát hạch', sub: 'đề mới, nộp một lần',
    q: 'Đề mới: 5 lọ xếp lại. Nhận ra và nộp nhãn một lần.',
    vi: 'Lượng ít hơn: 0,5 mL mẫu, 4 giọt thuốc thử. Nộp sai thì làm đề mới.',
    goal: 'Nộp nhãn đúng cả 5 lọ.',
    luong: { mL: 0.5, giot: 4 }, // bai_tu_dat (khác bước luyện)
    ketLuan: 'Cùng một cách phối hợp ba thuốc thử dùng được cho mọi cách xếp lọ.',
    sum: 'Nhận biết phân đạm, phân kali, muối sulfate bằng NaOH đun nhẹ, BaCl₂ và giấy quỳ.',
  },
  tongKet: 'Nhận biết NH₄Cl, (NH₄)₂SO₄, KNO₃, Na₂SO₄, urea: NaOH đun nhẹ cho khí NH₃ mùi khai với muối ammonium và urea; BaCl₂ cho kết tủa trắng BaSO₄ với muối sulfate; giấy quỳ hoá đỏ với muối ammonium, không đổi với urea, KNO₃, Na₂SO₄.',
  tu: [
    ['Phân đạm', 'Phân bón cung cấp nitrogen cho cây, ở dạng ion NH₄⁺, NO₃⁻ hoặc urea CO(NH₂)₂.'],
    ['Loại trừ theo dấu hiệu', 'Chọn phép thử tiếp theo dựa trên dấu hiệu vừa thấy, thu hẹp dần khả năng của từng lọ.'],
  ],
};
