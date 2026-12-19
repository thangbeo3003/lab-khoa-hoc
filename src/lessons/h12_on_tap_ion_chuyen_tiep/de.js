// CHEM12-59 · Ôn tập chương 8 (Hoá 12 KNTT bài 30): nhận biết 5 dung dịch ion kim loại chuyển tiếp không nhãn.
// Bài ôn tập khuôn K1 (DEFINE_ON_TAP.md mục 2c): bàn, sổ ống, máy phản ứng là của Lab 2; bài chỉ KHAI lọ mẫu, thuốc thử, lượng và câu chữ.
// Thiết kế: thiet_ke_bai/CHEM12-59.md (đề đợt 08). Hiện tượng do máy Lab 2 tính (luật thêm 19/12, nguồn ghi ở chem/data.js, chem/engine.js, L2_LOGIC_CONG_THUC.md L12).
// Nồng độ thuốc thử theo kho Lab 2 (NaOH 1 M, NH₃ 1 M, KMnO₄ 0,01 M, H₂SO₄ 0,5 M), không theo số 2,0 M / 0,02 M của đề: một kho chất chung cho mọi bài (DEFINE_ON_TAP T1).
// Dữ liệu đề (thuần, không DOM): lesson.js dựng bài từ đây; kit/on_tap/k1_de.test.mjs kiểm bằng node (T13, T14).
import { LESSONS } from '../../catalog/hoa.js';

const book = LESSONS.find((o) => o.code === 'CHEM12-59');
export const DE = {
  id: 'CHEM12-59-on-tap',
  title: 'Ôn tập chương 8: nhận ra 5 lọ ion kim loại chuyển tiếp',
  grade: 'Hoá 12',
  book: { ...book, series: 'Kết nối tri thức' },
  question: 'Năm lọ muối sulfate không nhãn chứa Cu²⁺, Fe²⁺, Fe³⁺, Cr³⁺, Mn²⁺. Kết hợp màu dung dịch với NaOH, NH₃ và KMnO₄/H₂SO₄, làm sao nhận ra cả năm lọ bằng ít phép thử nhất?',
  chain: [['Màu ban đầu', 'Cu²⁺ xanh lam · Fe³⁺ vàng nâu · Cr³⁺ xanh lục'], ['Kết tủa, tạo phức', 'Cr(OH)₃ tan trong NaOH dư · Cu(OH)₂ tan trong NH₃ dư'], ['KMnO₄', 'Fe²⁺ mất màu tím · Mn²⁺ vẩn nâu MnO₂'], ['Sát hạch', 'đề mới, nộp một lần']],
  disclaimer: 'Bản dựng thử, chưa có giáo viên duyệt. Nồng độ, thể tích mẫu, số giọt thuốc thử do bài tự đặt; màu trên màn hình là minh hoạ. Giả thiết Cr(OH)₃ không tan trong NH₃ loãng trong thời gian ngắn.',
  min: 1, // đề mục 8: nhìn màu ban đầu rồi 1 phép thử (không nhìn màu: 4)
  mau: ['CuSO4', 'FeSO4', 'Fe2SO43', 'Cr2SO43', 'MnSO4'], // stemlabs: CSV dòng CHEM12-59 (năm muối sulfate theo đề mục 7)
  thuoc: ['NaOH', 'NH3', 'KMnO4'], // stemlabs: NaOH, NH₃, KMnO₄ trong acid
  kem: { KMnO4: { id: 'H2SO4', giot: 2 } }, // bai_tu_dat: thuốc tím dùng trong môi trường H₂SO₄ loãng (đề mục 4: KMnO₄ / H₂SO₄)
  tenThuoc: { KMnO4: 'KMnO₄/H₂SO₄' },
  nhanOng: { CuSO4: 'Cu²⁺', FeSO4: 'Fe²⁺', Fe2SO43: 'Fe³⁺', Cr2SO43: 'Cr³⁺', MnSO4: 'Mn²⁺' }, // chip ống ở Giải thích: ghi ion, công thức muối quá dài cho 5 chip
  // Màu ban đầu nhìn thấy (không tốn phép thử). Fe²⁺ và Mn²⁺ loãng gần như không màu, mắt không phân biệt chắc: đề mục 8 (Từ cần biết), khoa_hoc.
  mauBanDau: { CuSO4: 'xanh lam', FeSO4: 'rất nhạt', Fe2SO43: 'vàng nâu', Cr2SO43: 'xanh lục', MnSO4: 'rất nhạt' },
  dat: {
    sub: 'đoán thuốc thử mở đầu',
    q: 'Ba lọ có màu, hai lọ gần như không màu. Thử thuốc thử nào trước thì nhanh nhất?',
    vi: 'Màu ban đầu nhìn thấy ngay, không tốn phép thử. Mỗi phép thử là lấy mẫu một lọ vào ống trống rồi thêm một thuốc thử.',
    hoi: 'Em sẽ thử thuốc thử nào trước?',
    goal: 'Chọn một thuốc thử ở bảng bên phải.',
    sum: 'Nhìn màu trước: ba lọ có màu đã tự lộ. Thuốc thử chỉ cần tách hai lọ rất nhạt.',
  },
  loai: {
    short: 'Nhận ra 5 lọ', sub: 'nhìn màu, thử, gán nhãn',
    q: 'Mỗi lọ chứa ion nào trong Cu²⁺, Fe²⁺, Fe³⁺, Cr³⁺, Mn²⁺?',
    vi: 'Đọc cột Màu ban đầu ở tab Số liệu. Lấy mẫu một lọ vào ống trống, thêm một thuốc thử, đọc dấu hiệu. Đủ dấu hiệu thì gán nhãn.',
    goal: 'Gán đúng nhãn cho cả 5 lọ.',
    luong: { mL: 1, giot: { NaOH: 10, NH3: 12, KMnO4: 5 } }, // bai_tu_dat: 1,0 mL mẫu (đề mục 7); số giọt đủ cho kết tủa tan lại khi dư (Cr(OH)₃ cần 4 OH⁻/Cr, Cu(OH)₂ cần 6 NH₃/Cu)
    ketLuan: 'Màu ban đầu nhận ra ngay Cu²⁺, Fe³⁺, Cr³⁺. Một lần KMnO₄/H₂SO₄ vào một lọ rất nhạt tách Fe²⁺ (mất màu tím) và Mn²⁺ (vẩn nâu MnO₂).',
    sum: 'Màu ban đầu cộng một phép thử thuốc thử là đủ nhận ra 5 lọ.',
  },
  giai: {
    n: 'Vì sao nhìn màu trước',
    thuoc: 'NaOH', soi: 'Cr2SO43', // bằng chứng trên bàn: 5 lọ + NaOH dư cạnh nhau; kính soi ống Cr³⁺ (Cr(OH)₃ tạo rồi tan trong OH⁻ dư)
    q: 'Vì sao các ion có màu khác nhau, vì sao Cr(OH)₃ và Cu(OH)₂ tan ở hai thuốc thử ngược nhau, và vì sao chỉ cần 1 phép thử?',
    doc: [
      'Trong nước, ion kim loại chuyển tiếp ở dạng phức aquo [M(H₂O)₆]ⁿ⁺: Cu²⁺ xanh lam, Fe³⁺ vàng nâu, Cr³⁺ xanh lục. Fe²⁺ và Mn²⁺ loãng hấp thụ ánh sáng rất yếu nên gần như không màu.',
      'Cr(OH)₃ lưỡng tính: tan trong NaOH dư tạo [Cr(OH)₄]⁻ xanh lục, nhưng không tan trong NH₃ loãng. Cu(OH)₂ ngược lại: không tan trong NaOH loãng, tan trong NH₃ dư tạo [Cu(NH₃)₄]²⁺ xanh lam đậm.',
      'MnO₄⁻ tím oxi hoá Fe²⁺ thành Fe³⁺ nên mất màu tím; với Mn²⁺ thì cả hai về MnO₂ vẩn nâu. Vì vậy sau khi nhìn màu, chỉ một lần KMnO₄ vào một lọ rất nhạt là tách được hai lọ còn lại. Không nhìn màu thì cần 4 phép thử.',
    ],
    luu: 'Trên giá: 5 lọ, mỗi ống thêm NaOH dư. Chạm một ống để soi hạt trong ống đó.',
  },
  sat: {
    short: 'Sát hạch', sub: 'đề mới, nộp một lần',
    q: 'Đề mới: 5 lọ xếp lại. Nhận ra và nộp nhãn một lần.',
    vi: 'Lượng ít hơn: 0,5 mL mẫu và ít giọt hơn. Nộp sai thì làm đề mới.',
    goal: 'Nộp nhãn đúng cả 5 lọ.',
    luong: { mL: 0.5, giot: { NaOH: 6, NH3: 8, KMnO4: 4 } }, // bai_tu_dat: lượng khác bước luyện (CH6)
    ketLuan: 'Cùng một cách làm dùng được cho mọi cách xếp lọ: nhìn màu, rồi một phép thử cho hai lọ rất nhạt.',
    sum: 'Nhìn màu ban đầu trước rồi mới dùng thuốc thử giúp nhận ra nhanh mọi bộ lọ mất nhãn.',
  },
  tongKet: 'Nhận biết Cu²⁺, Fe²⁺, Fe³⁺, Cr³⁺, Mn²⁺: nhìn màu dung dịch trước (Cu²⁺ xanh lam, Fe³⁺ vàng nâu, Cr³⁺ xanh lục; Fe²⁺, Mn²⁺ rất nhạt), rồi dùng KMnO₄/H₂SO₄ tách Fe²⁺ (mất màu tím) và Mn²⁺ (vẩn nâu MnO₂). NaOH dư hoà tan Cr(OH)₃, NH₃ dư hoà tan Cu(OH)₂ để kiểm chứng.',
  tu: [
    ['Màu phức aquo', 'Trong nước loãng, ion kim loại chuyển tiếp ở dạng [M(H₂O)₆]ⁿ⁺ có màu riêng; Fe²⁺ và Mn²⁺ loãng gần như không màu.'],
    ['Hydroxide lưỡng tính', 'Hydroxide tan được cả trong acid và trong kiềm mạnh dư, như Al(OH)₃, Zn(OH)₂, Cr(OH)₃.'],
    ['Loại trừ theo dấu hiệu', 'Chọn phép thử tiếp theo dựa trên dấu hiệu vừa thấy, thu hẹp dần khả năng của từng lọ.'],
  ],
};
