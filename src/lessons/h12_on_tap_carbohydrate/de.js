// CHEM12-53 · Ôn tập chương 2 (Hoá 12 KNTT bài 7): nhận biết glucose, fructose, saccharose, hồ tinh bột, nước.
// Bài ôn tập khuôn K1 (DEFINE_ON_TAP.md mục 2c): bàn, sổ ống, máy phản ứng, đèn cồn là của Lab 2; bài chỉ KHAI lọ mẫu, thuốc thử, lượng và câu chữ.
// Chất và dấu hiệu hữu cơ: luật nhóm chức của máy Lab 2 (chem/engine.js huuCoRule, 19/12). Thiết kế: thiet_ke_bai/CHEM12-53.md mục 6 (đề đạt máy kiểm đợt 08). Bỏ cột thuỷ phân trước khi thử: chưa có bước thuỷ phân trên bàn, ghi ở Sổ phát sinh.
// Dữ liệu đề (thuần, không DOM): lesson.js dựng bài từ đây; kit/on_tap/k1_de.test.mjs kiểm bằng node (T13, T14, T15).
import { LESSONS } from '../../catalog/hoa.js';

const book = LESSONS.find((o) => o.code === 'CHEM12-53');
export const DE = {
  id: 'CHEM12-53-on-tap',
  title: "Ôn tập chương 2: nhận ra 5 lọ carbohydrate",
  grade: "Hoá 12",
  book: { ...book, series: 'Kết nối tri thức' },
  question: "Năm lọ không nhãn chứa glucose, fructose, saccharose, hồ tinh bột và nước. Với nước iodine, Cu(OH)₂, thuốc thử Tollens (đun cách thuỷ) và nước bromine, làm sao nhận ra cả năm lọ bằng ít phép thử nhất?",
  chain: [["Nước iodine", "tinh bột hoá xanh tím"], ["Cu(OH)₂", "nhiều –OH kề nhau: dung dịch xanh lam đậm"], ["Tollens, đun", "glucose, fructose tạo lớp bạc"], ["Nước bromine", "chỉ glucose làm mất màu"], ["Sát hạch", "đề mới, nộp một lần"]],
  disclaimer: "Bản dựng thử, chưa có giáo viên duyệt. Nồng độ, thể tích và số giọt do bài tự đặt; màu trên màn hình là minh hoạ. Thuốc thử Tollens pha ngay khi dùng, dùng xong đổ ngay vào cốc thải. AgNO₃, NaOH gây hại da; nước bromine độc.",
  min: 8, // máy tính (cây loại trừ xấu nhất)
  mau: ["glucose", "fructose", "saccharose", "tinhbotdd", "H2O"], // stemlabs: CSV dòng CHEM12-53
  thuoc: ['I2', 'CuOH2moi', 'tollens', 'Br2'], // stemlabs (xem chú thích đầu tệp)
  dun: {"tollens": true},
  tenThuoc: {"I2": "I₂", "CuOH2moi": "Cu(OH)₂", "tollens": "Tollens, đun", "Br2": "nước Br₂"},
  nhanOng: {"glucose": "glucose", "fructose": "fructose", "saccharose": "saccharose", "tinhbotdd": "tinh bột", "H2O": "H₂O"},
  dat: {"sub": "đoán thuốc thử mở đầu", "q": "Năm lọ trông gần giống nhau. Thử thuốc thử nào trước thì nhanh nhất?", "vi": "Mỗi phép thử là lấy mẫu một lọ vào ống trống rồi thêm một thuốc thử. Tollens phải đun cách thuỷ.", "hoi": "Em sẽ thử thuốc thử nào trước?", "goal": "Chọn một thuốc thử ở bảng bên phải.", "sum": "Mỗi thuốc thử tách một nhóm lọ: phải phối hợp."},
  loai: {"short": "Nhận ra 5 lọ", "sub": "thử, đọc bảng, gán nhãn", "q": "Nhận ra cả 5 lọ bằng ít phép thử nhất.", "vi": "Lấy mẫu một lọ vào ống trống, thêm thuốc thử, đọc dấu hiệu. Bảng ở tab Số liệu tự ghi. Đủ dấu hiệu thì gán nhãn.", "goal": "Gán đúng nhãn cho cả 5 lọ.", "luong": {"mL": 1, "giot": {"I2": 4, "CuOH2moi": 10, "tollens": 10, "Br2": 4}}, "ketLuan": "Hồ tinh bột hoá xanh tím với iodine; glucose, fructose, saccharose hoà tan Cu(OH)₂ thành xanh lam đậm; chỉ glucose và fructose tráng bạc; chỉ glucose làm mất màu nước bromine; nước không cho dấu hiệu nào.", "sum": "Iodine, Cu(OH)₂, Tollens, nước bromine tách được 5 lọ."}, // luong: bai_tu_dat
  giai: {"n": "Vì sao glucose và fructose khác nhau ở nước bromine", "thuoc": "Br2", "soi": "glucose", "q": "Glucose và fructose cùng công thức C₆H₁₂O₆, cùng tráng bạc. Vì sao chỉ glucose làm mất màu nước bromine?", "doc": ["Glucose có nhóm –CHO: bromine oxi hoá –CHO thành –COOH nên nước bromine mất màu. Fructose có nhóm C=O giữa mạch, không phản ứng với bromine.", "Trong môi trường kiềm của thuốc thử Tollens, fructose chuyển một phần thành glucose, nên cũng tráng bạc. Vì vậy Tollens không tách được hai chất này.", "Glucose, fructose, saccharose đều có nhiều nhóm –OH kề nhau nên hoà tan Cu(OH)₂ thành dung dịch xanh lam đậm. Tinh bột là phân tử lớn cuộn xoắn, giữ iodine bên trong cho màu xanh tím."], "luu": "Trên giá: 5 lọ, mỗi ống thêm nước bromine. Chạm một ống để soi hạt trong ống đó."},
  sat: {"short": "Sát hạch", "sub": "đề mới, nộp một lần", "q": "Đề mới: 5 lọ xếp lại. Nhận ra và nộp nhãn một lần.", "vi": "Lượng khác: 1,2 mL mẫu. Nộp sai thì làm đề mới.", "goal": "Nộp nhãn đúng cả 5 lọ.", "luong": {"mL": 1.2, "giot": {"I2": 4, "CuOH2moi": 12, "tollens": 12, "Br2": 5}}, "ketLuan": "Cùng một cách phối hợp bốn thuốc thử dùng được cho mọi cách xếp lọ.", "sum": "Nhận biết carbohydrate bằng iodine, Cu(OH)₂, Tollens và nước bromine."}, // luong: bai_tu_dat (khác bước luyện)
  tongKet: "Nhận biết glucose, fructose, saccharose, hồ tinh bột, nước: tinh bột hoá xanh tím với iodine; ba loại đường hoà tan Cu(OH)₂ thành xanh lam đậm; glucose, fructose tráng bạc, saccharose không; chỉ glucose làm mất màu nước bromine.",
  tu: [["Carbohydrate", "Hợp chất có công thức chung Cₙ(H₂O)ₘ: glucose, fructose, saccharose, tinh bột, cellulose."], ["Phản ứng với Cu(OH)₂", "Chất có nhiều nhóm –OH kề nhau hoà tan Cu(OH)₂ thành dung dịch xanh lam đậm."]],
};
