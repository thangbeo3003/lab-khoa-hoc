// CHEM12-54 · Ôn tập chương 3 (Hoá 12 KNTT bài 11): amine, amino acid hay protein?
// Bài ôn tập khuôn K1 (DEFINE_ON_TAP.md mục 2c): bàn, sổ ống, máy phản ứng, đèn cồn là của Lab 2; bài chỉ KHAI lọ mẫu, thuốc thử, lượng và câu chữ.
// Chất và dấu hiệu hữu cơ: luật nhóm chức của máy Lab 2 (chem/engine.js huuCoRule, 19/12). Chưa có thiet_ke_bai riêng; dấu hiệu theo sách (Hoá 12 KNTT bài 8, 9, 10). Chưa dùng đun nóng và điện di của CSV: ba thuốc thử đã đủ tách 4 lọ (ghi Sổ phát sinh).
// Dữ liệu đề (thuần, không DOM): lesson.js dựng bài từ đây; kit/on_tap/k1_de.test.mjs kiểm bằng node (T13, T14, T15).
import { LESSONS } from '../../catalog/hoa.js';
import { QUY } from '../../kit/on_tap/k1_logic.js';

const book = LESSONS.find((o) => o.code === 'CHEM12-54');
export const DE = {
  id: 'CHEM12-54-on-tap',
  title: "Ôn tập chương 3: amine, amino acid hay protein?",
  grade: "Hoá 12",
  book: { ...book, series: 'Kết nối tri thức' },
  question: "Bốn lọ không nhãn chứa methylamine, glycine, lòng trắng trứng, aniline. Với quỳ tím, nước bromine và thuốc thử biuret, làm sao nhận ra cả bốn lọ bằng ít phép thử nhất?",
  chain: [["Quỳ tím", "methylamine hoá xanh"], ["Nước bromine", "aniline: kết tủa trắng"], ["Biuret", "protein: màu tím"], ["Sát hạch", "đề mới, nộp một lần"]],
  disclaimer: "Bản dựng thử, chưa có giáo viên duyệt. Nồng độ, thể tích và số giọt do bài tự đặt; màu trên màn hình là minh hoạ. Aniline độc; methylamine gây kích ứng; nước bromine độc.",
  min: 6, // máy tính (cây loại trừ xấu nhất)
  mau: ["CH3NH2", "glycine", "protein", "aniline"], // stemlabs: CSV dòng CHEM12-54
  thuoc: [QUY, 'Br2', 'biure'], // stemlabs (xem chú thích đầu tệp)
  tenThuoc: {"Br2": "nước Br₂", "biure": "biuret"},
  nhanOng: {"CH3NH2": "CH₃NH₂", "glycine": "glycine", "protein": "protein", "aniline": "aniline"},
  dat: {"sub": "đoán thuốc thử mở đầu", "q": "Bốn lọ đều gần như không màu. Thử thuốc thử nào trước thì nhanh nhất?", "vi": "Mỗi phép thử là lấy mẫu một lọ vào ống trống rồi thêm một thuốc thử, hoặc chấm giấy quỳ.", "hoi": "Em sẽ thử thuốc thử nào trước?", "goal": "Chọn một thuốc thử ở bảng bên phải.", "sum": "Mỗi thuốc thử nhận ra đúng một lọ: lọ còn lại suy ra bằng loại trừ."},
  loai: {"short": "Nhận ra 4 lọ", "sub": "thử, đọc bảng, gán nhãn", "q": "Nhận ra cả 4 lọ bằng ít phép thử nhất.", "vi": "Lấy mẫu một lọ vào ống trống, thêm thuốc thử, đọc dấu hiệu. Bảng ở tab Số liệu tự ghi. Đủ dấu hiệu thì gán nhãn.", "goal": "Gán đúng nhãn cho cả 4 lọ.", "luong": {"mL": 1, "giot": {"Br2": 6, "biure": 6}}, "ketLuan": "Methylamine làm quỳ hoá xanh; aniline tạo kết tủa trắng với nước bromine; lòng trắng trứng cho màu tím với biuret; glycine không cho dấu hiệu nào ở đây.", "sum": "Quỳ tím, nước bromine, biuret tách được 4 lọ."}, // luong: bai_tu_dat
  giai: {"n": "Vì sao methylamine và aniline khác nhau", "thuoc": "Br2", "soi": "aniline", "q": "Cùng là amine, vì sao methylamine làm quỳ hoá xanh còn aniline thì không, nhưng aniline lại cho kết tủa với nước bromine?", "doc": ["Nhóm –CH₃ đẩy electron về nguyên tử N nên methylamine nhận H⁺ dễ, là base mạnh hơn ammonia: quỳ hoá xanh. Vòng benzene hút electron của N nên aniline là base rất yếu, không làm đổi màu quỳ.", "Ngược lại, nhóm –NH₂ đẩy electron vào vòng benzene, làm bromine thế ngay 3 nguyên tử H: kết tủa trắng 2,4,6-tribromoaniline.", "Protein có nhiều liên kết peptide tạo phức tím với Cu²⁺ trong kiềm (biuret). Glycine là amino acid đơn lẻ, không có chuỗi peptide nên không cho màu tím."], "luu": "Trên giá: 4 lọ, mỗi ống thêm nước bromine. Chạm một ống để soi hạt trong ống đó."},
  sat: {"short": "Sát hạch", "sub": "đề mới, nộp một lần", "q": "Đề mới: 4 lọ xếp lại. Nhận ra và nộp nhãn một lần.", "vi": "Lượng ít hơn: 0,8 mL mẫu. Nộp sai thì làm đề mới.", "goal": "Nộp nhãn đúng cả 4 lọ.", "luong": {"mL": 0.8, "giot": {"Br2": 5, "biure": 5}}, "ketLuan": "Cùng một cách dùng ba thuốc thử nhận ra 4 lọ với mọi cách xếp.", "sum": "Nhận biết amine, amino acid, protein bằng quỳ tím, nước bromine, biuret."}, // luong: bai_tu_dat (khác bước luyện)
  tongKet: "Nhận biết methylamine, glycine, lòng trắng trứng, aniline: methylamine làm quỳ hoá xanh; aniline cho kết tủa trắng với nước bromine; protein cho màu tím với thuốc thử biuret; glycine còn lại.",
  tu: [["Amine", "Dẫn xuất của ammonia khi thay H bằng gốc hydrocarbon, như CH₃NH₂, C₆H₅NH₂."], ["Phản ứng màu biuret", "Protein (có từ hai liên kết peptide) tạo phức màu tím với Cu²⁺ trong môi trường kiềm."]],
};
