// CHEM10-34 · Ôn tập chương 7 (Hoá 10 KNTT bài 23): nhận biết 5 dung dịch halide và acid không nhãn.
// Bài ôn tập khuôn K1 (DEFINE_ON_TAP.md mục 2c): bàn, sổ ống, máy phản ứng là của Lab 2; bài chỉ KHAI lọ mẫu, thuốc thử, lượng và câu chữ.
// Nguồn từng số: facts.md. Thiết kế: thiet_ke_bai/CHEM10-34.md (đề đạt máy kiểm đợt 08, phiếu trả TRA_DE_CHEM10-34_v1.md).
// Dữ liệu đề (thuần, không DOM): lesson.js dựng bài từ đây; kit/on_tap/k1_de.test.mjs kiểm bằng node (T13, T14).
import { LESSONS } from '../../catalog/hoa.js';
import { QUY } from '../../kit/on_tap/k1_logic.js';

const book = LESSONS.find((o) => o.code === 'CHEM10-34');
export const DE = {
  id: 'CHEM10-34-on-tap',
  title: 'Ôn tập chương 7: nhận ra 5 lọ không nhãn',
  grade: 'Hoá 10',
  book: { ...book, series: 'Kết nối tri thức' },
  question: 'Năm lọ không nhãn chứa NaF, NaCl, NaBr, NaI, HCl. Với giấy quỳ, AgNO₃ và nước Cl₂, làm sao nhận ra cả năm lọ bằng ít phép thử nhất?',
  chain: [['Chọn cặp thử', 'lọ mẫu × thuốc thử'], ['Đọc bảng', 'kết tủa AgX, màu quỳ, màu Br₂/I₂'], ['Loại trừ', 'ít phép thử nhất'], ['Sát hạch', 'đề mới, nộp một lần']],
  disclaimer: 'Bản dựng thử, chưa có giáo viên duyệt. Nồng độ, thể tích mẫu và số giọt thuốc thử do bài tự đặt; màu trên màn hình là minh hoạ. Cl₂ độc: ngoài thật chỉ làm trong tủ hút.',
  min: 5, // đề CHEM10-34: 4 lần AgNO₃ + 1 lần quỳ
  mau: ['NaF', 'NaCl', 'NaBr', 'NaI', 'HCl'], // stemlabs: CSV dòng CHEM10-34
  thuoc: [QUY, 'AgNO3', 'Cl2'], // stemlabs: quỳ tím, AgNO₃, nước chlorine
  dat: {
    sub: 'đoán thuốc thử mở đầu',
    q: 'Năm lọ trông y hệt nhau. Thử thuốc thử nào trước thì nhanh nhất?',
    vi: 'Cả năm dung dịch đều không màu. Mỗi phép thử là lấy mẫu một lọ vào ống trống rồi thêm một thuốc thử.',
    hoi: 'Em sẽ thử thuốc thử nào trước?',
    goal: 'Chọn một thuốc thử ở bảng bên phải.',
    sum: 'Thuốc thử tốt cho bước đầu là thuốc thử chia các lọ thành nhiều nhóm dấu hiệu nhất.',
  },
  loai: {
    short: 'Nhận ra 5 lọ', sub: 'thử, đọc bảng, gán nhãn',
    q: 'Nhận ra cả 5 lọ bằng ít phép thử nhất.',
    vi: 'Lấy mẫu một lọ vào ống trống, thêm một thuốc thử, đọc dấu hiệu. Bảng ở tab Số liệu tự ghi. Đủ dấu hiệu thì gán nhãn.',
    goal: 'Gán đúng nhãn cho cả 5 lọ.',
    luong: { mL: 2, giot: 5 }, // bai_tu_dat (đề mục 7)
    ketLuan: 'AgNO₃ tách ngay NaF (không kết tủa), NaBr (kết tủa vàng nhạt), NaI (kết tủa vàng) và gom NaCl, HCl (cùng kết tủa trắng); giấy quỳ tách HCl (hoá đỏ) khỏi NaCl.',
    sum: 'AgNO₃ chia 5 lọ thành 4 nhóm dấu hiệu; giấy quỳ chốt cặp kết tủa trắng.',
  },
  giai: {
    n: 'Vì sao AgNO₃ mở đầu tốt nhất',
    e: { mau: 'NaBr', thuoc: 'Cl2', mL: 1 }, // bai_tu_dat: mô hình Cl₂ + 2Br⁻ → 2Cl⁻ + Br₂ đủ lượng để thấy 2 electron chuyển (DEFINE_ON_TAP 2d E4)
    thuoc: 'AgNO3', soi: 'NaBr', // bằng chứng trên bàn: 5 lọ + AgNO₃ cạnh nhau; kính soi ống NaBr (Ag⁺ + Br⁻ → AgBr↓)
    q: 'Vì sao bắt đầu bằng AgNO₃ rồi mới dùng giấy quỳ thì chỉ cần tối đa 5 phép thử?',
    doc: [
      'Ag⁺ gặp Cl⁻, Br⁻, I⁻ tạo AgCl↓ trắng, AgBr↓ vàng nhạt, AgI↓ vàng; AgF tan nên F⁻ không cho kết tủa. Một thuốc thử chia 5 lọ thành 4 nhóm: chỉ NaCl và HCl trùng dấu hiệu.',
      'HCl là acid nên làm quỳ hoá đỏ; NaCl trung tính. Một lần chấm quỳ vào một trong hai lọ kết tủa trắng là đủ: 4 lần AgNO₃ + 1 lần quỳ = 5 phép thử, chắc chắn trong mọi cách xếp lọ.',
      'Nước Cl₂ chỉ đẩy được Br₂ (cam) và I₂ (đỏ nâu) vì tính oxi hoá F₂ > Cl₂ > Br₂ > I₂. Ba lọ NaF, NaCl, HCl cùng không đổi nên Cl₂ chỉ dùng để kiểm chứng.',
    ],
    luu: 'Trên giá: 5 lọ, mỗi ống thêm AgNO₃. Chạm một ống để soi hạt trong ống đó.',
  },
  sat: {
    short: 'Sát hạch', sub: 'đề mới, nộp một lần',
    q: 'Đề mới: 5 lọ xếp lại. Nhận ra và nộp nhãn một lần.',
    vi: 'Lượng ít hơn: 1,5 mL mẫu, 4 giọt thuốc thử. Nộp sai thì làm đề mới.',
    goal: 'Nộp nhãn đúng cả 5 lọ.',
    luong: { mL: 1.5, giot: 4 }, // bai_tu_dat (đề mục 7, khác bước luyện theo CH6)
    ketLuan: 'Cùng một cây loại trừ dùng được cho mọi cách xếp lọ.',
    sum: 'Phối hợp AgNO₃ rồi giấy quỳ nhận ra chắc chắn 5 lọ với tối đa 5 phép thử.',
  },
  tongKet: 'Nhận biết NaF, NaCl, NaBr, NaI, HCl không nhãn: dùng AgNO₃ trước (NaF không kết tủa, NaBr kết tủa vàng nhạt, NaI kết tủa vàng, NaCl và HCl kết tủa trắng), rồi chấm quỳ một lọ kết tủa trắng để tách HCl khỏi NaCl. Nước Cl₂ (trong tủ hút) kiểm chứng Br⁻ và I⁻.',
  tu: [
    ['Loại trừ theo dấu hiệu', 'Chọn phép thử tiếp theo dựa trên dấu hiệu vừa thấy, thu hẹp dần khả năng của từng lọ, không thử hết mọi cặp.'],
    ['Số phép thử ít nhất', 'Số lần thử nhỏ nhất vẫn chắc chắn nhận ra hết các lọ, dù chúng được xếp thế nào.'],
  ],
};
