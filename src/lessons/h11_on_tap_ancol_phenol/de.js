// CHEM11-53 · Ôn tập chương 5 (Hoá 11 KNTT bài 22): nhận biết dẫn xuất halogen, alcohol, phenol không nhãn.
// Bài ôn tập khuôn K1 (DEFINE_ON_TAP.md mục 2c): bàn, sổ ống, máy phản ứng, đèn cồn là của Lab 2; bài chỉ KHAI lọ mẫu, thuốc thử, lượng và câu chữ.
// Chất và dấu hiệu hữu cơ: luật nhóm chức của máy Lab 2 (chem/engine.js huuCoRule, 19/12). Chưa có thiet_ke_bai riêng; dấu hiệu theo sách (Hoá 11 KNTT bài 19, 20, 21). Bỏ thuốc thử Na của CSV: mẫu là dung dịch trong nước nên Na phản ứng với nước ở mọi lọ, không phân biệt được (ghi Sổ phát sinh).
// Dữ liệu đề (thuần, không DOM): lesson.js dựng bài từ đây; kit/on_tap/k1_de.test.mjs kiểm bằng node (T13, T14, T15).
import { LESSONS } from '../../catalog/hoa.js';

const book = LESSONS.find((o) => o.code === 'CHEM11-53');
export const DE = {
  id: 'CHEM11-53-on-tap',
  title: "Ôn tập chương 5: nhận ra 4 lọ alcohol, phenol, dẫn xuất halogen",
  grade: "Hoá 11",
  book: { ...book, series: 'Kết nối tri thức' },
  question: "Bốn lọ không nhãn chứa ethanol, glycerol, phenol, bromoethane. Với Cu(OH)₂, nước bromine và chuỗi NaOH đun – HNO₃ – AgNO₃, làm sao nhận ra cả bốn lọ bằng ít phép thử nhất?",
  chain: [["Cu(OH)₂", "glycerol: dung dịch xanh lam đậm"], ["Nước bromine", "phenol: kết tủa trắng"], ["NaOH đun, HNO₃, AgNO₃", "bromoethane: kết tủa vàng nhạt AgBr"], ["Sát hạch", "đề mới, nộp một lần"]],
  disclaimer: "Bản dựng thử, chưa có giáo viên duyệt. Nồng độ, thể tích và số giọt do bài tự đặt; màu trên màn hình là minh hoạ. Phenol, bromine độc, gây bỏng; HNO₃, NaOH ăn mòn da.",
  min: 6, // máy tính (cây loại trừ xấu nhất)
  mau: ["C2H5OH", "glycerol", "phenol", "C2H5Br"], // stemlabs: CSV dòng CHEM11-53
  thuoc: ['CuOH2moi', 'Br2', 'AgNO3'], // stemlabs (xem chú thích đầu tệp)
  kem: {"AgNO3": [{"id": "NaOH", "giot": 6}, {"dun": true}, {"id": "HNO3", "giot": 8}]},
  tenThuoc: {"CuOH2moi": "Cu(OH)₂", "Br2": "nước Br₂", "AgNO3": "NaOH đun → AgNO₃"},
  nhanOng: {"C2H5OH": "C₂H₅OH", "glycerol": "glycerol", "phenol": "phenol", "C2H5Br": "C₂H₅Br"},
  dat: {"sub": "đoán thuốc thử mở đầu", "q": "Bốn lọ đều trong suốt, không màu. Thử thuốc thử nào trước thì nhanh nhất?", "vi": "Mỗi phép thử là lấy mẫu một lọ vào ống trống rồi thêm thuốc thử. Phép thử AgNO₃ gồm: thêm NaOH, đun nhẹ, axit hoá bằng HNO₃ rồi mới nhỏ AgNO₃.", "hoi": "Em sẽ thử thuốc thử nào trước?", "goal": "Chọn một thuốc thử ở bảng bên phải.", "sum": "Mỗi thuốc thử nhận ra đúng một lọ: lọ còn lại suy ra bằng loại trừ."},
  loai: {"short": "Nhận ra 4 lọ", "sub": "thử, đọc bảng, gán nhãn", "q": "Nhận ra cả 4 lọ bằng ít phép thử nhất.", "vi": "Lấy mẫu một lọ vào ống trống, thêm thuốc thử, đọc dấu hiệu. Bảng ở tab Số liệu tự ghi. Đủ dấu hiệu thì gán nhãn.", "goal": "Gán đúng nhãn cho cả 4 lọ.", "luong": {"mL": 1, "giot": {"CuOH2moi": 10, "Br2": 6, "AgNO3": 5}}, "ketLuan": "Glycerol hoà tan Cu(OH)₂ thành xanh lam đậm; phenol tạo kết tủa trắng với nước bromine; bromoethane sau khi đun với NaOH cho kết tủa vàng nhạt AgBr; ethanol không cho dấu hiệu nào.", "sum": "Cu(OH)₂, nước bromine và chuỗi NaOH – AgNO₃ tách được 4 lọ."}, // luong: bai_tu_dat
  giai: {"n": "Vì sao bromoethane phải đun với NaOH trước", "thuoc": "AgNO3", "soi": "C2H5Br", "q": "Bromoethane có nguyên tử Br, sao nhỏ thẳng AgNO₃ lại không thấy kết tủa?", "doc": ["Trong bromoethane, Br liên kết cộng hoá trị với carbon, không phân li thành ion Br⁻. Đun với NaOH, nhóm –OH thế Br, giải phóng Br⁻ vào dung dịch.", "Phải axit hoá bằng HNO₃ để trung hoà NaOH dư; nếu không, Ag⁺ gặp OH⁻ tạo Ag₂O nâu đen, che mất dấu hiệu. Sau đó Ag⁺ gặp Br⁻ tạo AgBr kết tủa vàng nhạt.", "Glycerol có ba nhóm –OH kề nhau nên hoà tan Cu(OH)₂; ethanol chỉ có một nhóm –OH nên không. Nhóm –OH của phenol làm vòng benzene dễ bị bromine thế, tạo kết tủa trắng."], "luu": "Trên giá: 4 lọ, mỗi ống đã qua NaOH đun, HNO₃ rồi AgNO₃. Chạm một ống để soi hạt trong ống đó."},
  sat: {"short": "Sát hạch", "sub": "đề mới, nộp một lần", "q": "Đề mới: 4 lọ xếp lại. Nhận ra và nộp nhãn một lần.", "vi": "Lượng ít hơn: 0,8 mL mẫu. Nộp sai thì làm đề mới.", "goal": "Nộp nhãn đúng cả 4 lọ.", "luong": {"mL": 0.8, "giot": {"CuOH2moi": 8, "Br2": 5, "AgNO3": 4}}, "ketLuan": "Cùng một cách dùng ba thuốc thử nhận ra 4 lọ với mọi cách xếp.", "sum": "Nhận biết polyalcohol, phenol, dẫn xuất halogen bằng Cu(OH)₂, nước bromine, NaOH – AgNO₃."}, // luong: bai_tu_dat (khác bước luyện)
  tongKet: "Nhận biết ethanol, glycerol, phenol, bromoethane: glycerol hoà tan Cu(OH)₂ thành xanh lam đậm; phenol cho kết tủa trắng với nước bromine; bromoethane đun với NaOH, axit hoá HNO₃ rồi thêm AgNO₃ cho kết tủa vàng nhạt AgBr; ethanol còn lại.",
  tu: [["Polyalcohol", "Alcohol có nhiều nhóm –OH, các nhóm kề nhau hoà tan được Cu(OH)₂ (glycerol, ethylene glycol)."], ["Dẫn xuất halogen", "Hợp chất hữu cơ có nguyên tử halogen liên kết với carbon, như C₂H₅Br."]],
};
