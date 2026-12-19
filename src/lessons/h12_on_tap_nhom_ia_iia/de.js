// CHEM12-58 · Ôn tập chương 7 (Hoá 12 KNTT bài 26): nhận biết 6 dung dịch muối nhóm IA, IIA không nhãn.
// Bài ôn tập khuôn K1 (DEFINE_ON_TAP.md mục 2c): bàn, sổ ống, máy phản ứng là của Lab 2; màu lửa lấy từ bài gốc 12-04 (h12_mau_ngon_lua/model.js).
// Dữ liệu đề (thuần, không DOM): lesson.js dựng bài từ đây; kit/on_tap/k1_de.test.mjs kiểm bằng node (T13, T14).
import { LESSONS } from '../../catalog/hoa.js';
import { LUA } from '../../kit/on_tap/k1_logic.js';

const book = LESSONS.find((o) => o.code === 'CHEM12-58');
export const DE = {
  id: 'CHEM12-58-on-tap',
  title: 'Ôn tập chương 7: nhận ra 6 lọ muối nhóm IA, IIA',
  grade: 'Hoá 12',
  book: { ...book, series: 'Kết nối tri thức' },
  question: 'Sáu lọ không nhãn chứa NaCl, KCl, Na₂CO₃, CaCl₂, BaCl₂, MgSO₄. Với màu ngọn lửa, H₂SO₄ loãng và Na₂CO₃, làm sao nhận ra cả sáu lọ bằng ít phép thử nhất?',
  chain: [['Màu lửa', 'Na⁺ vàng · K⁺ tím nhạt · Ca²⁺ đỏ cam · Ba²⁺ lục vàng'], ['H₂SO₄ loãng', 'CO₃²⁻ sủi bọt · Ba²⁺ kết tủa trắng'], ['Na₂CO₃', 'Mg²⁺, Ca²⁺, Ba²⁺ kết tủa trắng'], ['Sát hạch', 'đề mới, nộp một lần']],
  disclaimer: 'Bản dựng thử, chưa có giáo viên duyệt. Nồng độ, thể tích mẫu và số giọt do bài tự đặt; màu lửa và màu trên màn hình là minh hoạ. Muối barium độc; cẩn thận với ngọn lửa đèn.',
  min: 6, // máy tính: màu lửa 5 lọ (lọ thứ sáu suy ra) + 1 lần H₂SO₄ tách NaCl, Na₂CO₃ cùng lửa vàng
  mau: ['NaCl', 'KCl', 'Na2CO3', 'CaCl2', 'BaCl2', 'MgSO4'], // stemlabs: CSV dòng CHEM12-58
  thuoc: [LUA, 'H2SO4', 'Na2CO3'], // stemlabs: màu ngọn lửa, H₂SO₄ loãng, Na₂CO₃
  nhanOng: { Na2CO3: 'Na₂CO₃', MgSO4: 'MgSO₄' },
  dat: {
    sub: 'đoán phép thử mở đầu',
    q: 'Sáu lọ đều không màu. Thử gì trước thì nhanh nhất?',
    vi: 'Mỗi phép thử là lấy mẫu một lọ vào ống trống rồi thêm một thuốc thử, hoặc nhúng dây platin vào ống mẫu rồi đưa vào lửa.',
    hoi: 'Em sẽ thử gì trước?',
    goal: 'Chọn một phép thử ở bảng bên phải.',
    sum: 'Màu lửa chia 6 lọ thành 5 nhóm: chỉ NaCl và Na₂CO₃ cùng lửa vàng.',
  },
  loai: {
    short: 'Nhận ra 6 lọ', sub: 'thử, đọc bảng, gán nhãn',
    q: 'Nhận ra cả 6 lọ bằng ít phép thử nhất.',
    vi: 'Rót mẫu một lọ vào ống trống. Thử màu lửa ngay khi ống chỉ có mẫu, hoặc nhỏ thuốc thử. Bảng ở tab Số liệu tự ghi.',
    goal: 'Gán đúng nhãn cho cả 6 lọ.',
    luong: { mL: 1, giot: 5 }, // bai_tu_dat
    ketLuan: 'Màu lửa nhận ra KCl (tím nhạt), CaCl₂ (đỏ cam), BaCl₂ (lục vàng), MgSO₄ (không màu lửa); H₂SO₄ tách Na₂CO₃ (sủi bọt CO₂) khỏi NaCl.',
    sum: 'Màu lửa trước, rồi một lần H₂SO₄ cho hai lọ lửa vàng.',
  },
  giai: {
    n: 'Vì sao thử màu lửa trước',
    thuoc: 'Na2CO3', soi: 'BaCl2', // bằng chứng trên bàn: các lọ + Na₂CO₃ cạnh nhau; kính soi ống BaCl₂ (Ba²⁺ + CO₃²⁻ → BaCO₃↓)
    bay: ['MgSO4', 'CaCl2', 'BaCl2', 'NaCl', 'KCl'], // giá 5 ống: bỏ ống Na₂CO₃ + Na₂CO₃ (cùng chất)
    q: 'Vì sao màu lửa tách được gần hết, còn Na₂CO₃ chỉ là thuốc thử kiểm chứng?',
    doc: [
      'Mỗi cation nhóm IA, IIA phát ánh sáng riêng trong ngọn lửa: Na⁺ vàng tươi, K⁺ tím nhạt, Ca²⁺ đỏ cam, Ba²⁺ lục vàng. Mg²⁺ không cho màu lửa đặc trưng.',
      'H₂SO₄ loãng làm CO₃²⁻ giải phóng khí CO₂ (sủi bọt) và tạo BaSO₄ trắng với Ba²⁺. Vì vậy hai lọ cùng lửa vàng (NaCl, Na₂CO₃) chỉ cần một lần H₂SO₄.',
      'Na₂CO₃ cho kết tủa trắng với cả Mg²⁺, Ca²⁺, Ba²⁺ nên chỉ chia 6 lọ thành 2 nhóm: là thuốc thử kiểm chứng, không phải thuốc thử mở đầu.',
    ],
    luu: 'Trên giá: 5 lọ (trừ Na₂CO₃), mỗi ống thêm Na₂CO₃. Chạm một ống để soi hạt trong ống đó.',
  },
  sat: {
    short: 'Sát hạch', sub: 'đề mới, nộp một lần',
    q: 'Đề mới: 6 lọ xếp lại. Nhận ra và nộp nhãn một lần.',
    vi: 'Lượng ít hơn: 0,5 mL mẫu, 4 giọt thuốc thử. Nộp sai thì làm đề mới.',
    goal: 'Nộp nhãn đúng cả 6 lọ.',
    luong: { mL: 0.5, giot: 4 }, // bai_tu_dat (khác bước luyện)
    ketLuan: 'Cùng một cách làm dùng được cho mọi cách xếp lọ: màu lửa, rồi H₂SO₄ cho hai lọ lửa vàng.',
    sum: 'Thử màu lửa trước, thuốc thử sau, nhận ra chắc chắn 6 lọ với 6 phép thử.',
  },
  tongKet: 'Nhận biết NaCl, KCl, Na₂CO₃, CaCl₂, BaCl₂, MgSO₄: thử màu lửa trước (Na⁺ vàng tươi, K⁺ tím nhạt, Ca²⁺ đỏ cam, Ba²⁺ lục vàng, Mg²⁺ không màu lửa), rồi nhỏ H₂SO₄ loãng vào một lọ lửa vàng: sủi bọt CO₂ là Na₂CO₃, không hiện tượng là NaCl. Na₂CO₃ cho kết tủa trắng với Mg²⁺, Ca²⁺, Ba²⁺ để kiểm chứng.',
  tu: [
    ['Thử màu ngọn lửa', 'Nhúng dây platin sạch vào dung dịch rồi đưa vào ngọn lửa không màu; màu lửa cho biết cation kim loại.'],
    ['Loại trừ theo dấu hiệu', 'Chọn phép thử tiếp theo dựa trên dấu hiệu vừa thấy, thu hẹp dần khả năng của từng lọ.'],
  ],
};
