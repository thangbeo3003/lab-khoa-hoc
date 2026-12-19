// CHEM11-54 · Ôn tập chương 6 (Hoá 11 KNTT bài 25): nhận biết aldehyde, ketone, carboxylic acid, alcohol không nhãn.
// Bài ôn tập khuôn K1 (DEFINE_ON_TAP.md mục 2c): bàn, sổ ống, máy phản ứng, đèn cồn là của Lab 2; bài chỉ KHAI lọ mẫu, thuốc thử, lượng và câu chữ.
// Chất và dấu hiệu hữu cơ: luật nhóm chức của máy Lab 2 (chem/engine.js huuCoRule, 19/12). Thiết kế: thiet_ke_bai/CHEM11-54.md mục 6 (đề đạt máy kiểm đợt 08).
// Dữ liệu đề (thuần, không DOM): lesson.js dựng bài từ đây; kit/on_tap/k1_de.test.mjs kiểm bằng node (T13, T14, T15).
import { LESSONS } from '../../catalog/hoa.js';
import { QUY } from '../../kit/on_tap/k1_logic.js';

const book = LESSONS.find((o) => o.code === 'CHEM11-54');
export const DE = {
  id: 'CHEM11-54-on-tap',
  title: "Ôn tập chương 6: nhận ra 4 lọ hợp chất carbonyl",
  grade: "Hoá 11",
  book: { ...book, series: 'Kết nối tri thức' },
  question: "Bốn lọ không nhãn chứa ethanal, acetone, acetic acid, ethanol. Với quỳ tím, NaHCO₃, thuốc thử Tollens (đun cách thuỷ) và I₂/NaOH, làm sao nhận ra cả bốn lọ bằng ít phép thử nhất?",
  chain: [["Quỳ tím, NaHCO₃", "–COOH hoá đỏ quỳ, sủi bọt CO₂"], ["Tollens, đun", "–CHO tạo lớp bạc"], ["I₂/NaOH", "CH₃–CO– tạo kết tủa vàng CHI₃"], ["Sát hạch", "đề mới, nộp một lần"]],
  disclaimer: "Bản dựng thử, chưa có giáo viên duyệt. Nồng độ, thể tích và số giọt do bài tự đặt; màu trên màn hình là minh hoạ. Thuốc thử Tollens pha ngay khi dùng, dùng xong đổ ngay vào cốc thải. Acetone, ethanal dễ cháy: đun cách thuỷ, không hơ trực tiếp.",
  min: 5, // máy tính (cây loại trừ xấu nhất)
  mau: ["CH3CHO", "acetone", "CH3COOH", "C2H5OH"], // stemlabs: CSV dòng CHEM11-54
  thuoc: [QUY, 'NaHCO3', 'tollens', 'I2NaOH'], // stemlabs (xem chú thích đầu tệp)
  dun: {"tollens": true},
  tenThuoc: {"tollens": "Tollens, đun", "I2NaOH": "I₂/NaOH"},
  nhanOng: {"CH3COOH": "CH₃COOH", "C2H5OH": "C₂H₅OH", "CH3CHO": "CH₃CHO", "acetone": "acetone"},
  dat: {"sub": "đoán thuốc thử mở đầu", "q": "Bốn lọ đều trong suốt, không màu. Thử thuốc thử nào trước thì nhanh nhất?", "vi": "Mỗi phép thử là lấy mẫu một lọ vào ống trống rồi thêm một thuốc thử, hoặc chấm giấy quỳ. Tollens phải đun cách thuỷ.", "hoi": "Em sẽ thử thuốc thử nào trước?", "goal": "Chọn một thuốc thử ở bảng bên phải.", "sum": "Mỗi thuốc thử nhận ra một nhóm chức: phải chọn thứ tự cho khéo."},
  loai: {"short": "Nhận ra 4 lọ", "sub": "thử, đọc bảng, gán nhãn", "q": "Nhận ra cả 4 lọ bằng ít phép thử nhất.", "vi": "Lấy mẫu một lọ vào ống trống, thêm thuốc thử, đọc dấu hiệu. Bảng ở tab Số liệu tự ghi. Đủ dấu hiệu thì gán nhãn.", "goal": "Gán đúng nhãn cho cả 4 lọ.", "luong": {"mL": 1, "giot": {"NaHCO3": 4, "tollens": 10, "I2NaOH": 12}}, "ketLuan": "Acetic acid làm quỳ hoá đỏ và sủi bọt với NaHCO₃; ethanal tạo lớp bạc với Tollens; ethanal và acetone đều tạo kết tủa vàng CHI₃ với I₂/NaOH; ethanol không cho dấu hiệu nào ở đây.", "sum": "Quỳ (hoặc NaHCO₃), Tollens, I₂/NaOH tách được 4 lọ."}, // luong: bai_tu_dat
  giai: {"n": "Mỗi thuốc thử nhận ra nhóm chức nào", "thuoc": "tollens", "soi": "CH3CHO", "q": "Vì sao Tollens chỉ tạo bạc với ethanal, còn I₂/NaOH cho kết tủa cả với acetone?", "doc": ["Nhóm –CHO của ethanal khử ion bạc trong phức [Ag(NH₃)₂]⁺ thành bạc kim loại bám thành ống. Acetone có nhóm C=O nằm giữa mạch (ketone), không có –CHO nên không tráng bạc.", "I₂/NaOH nhận ra nhóm CH₃–CO–: cả ethanal và acetone đều có nhóm này nên cùng tạo iodoform CHI₃ vàng nhạt. Ethanol phải bị oxi hoá trước, cần đun nên ở đây chưa thấy kết tủa.", "Acetic acid có nhóm –COOH phân li ra H⁺: quỳ hoá đỏ, NaHCO₃ sủi bọt CO₂. Aldehyde, ketone, alcohol không phân li nên không có hai dấu hiệu này."], "luu": "Trên giá: 4 lọ, mỗi ống thêm Tollens rồi đun cách thuỷ. Chạm một ống để soi hạt trong ống đó."},
  sat: {"short": "Sát hạch", "sub": "đề mới, nộp một lần", "q": "Đề mới: 4 lọ xếp lại. Nhận ra và nộp nhãn một lần.", "vi": "Lượng khác: 1,5 mL mẫu, thuốc thử nhiều hơn một chút. Nộp sai thì làm đề mới.", "goal": "Nộp nhãn đúng cả 4 lọ.", "luong": {"mL": 1.5, "giot": {"NaHCO3": 5, "tollens": 12, "I2NaOH": 15}}, "ketLuan": "Cùng một cách dùng ba nhóm dấu hiệu nhận ra 4 lọ với mọi cách xếp.", "sum": "Nhận biết –COOH, –CHO và CH₃–CO– bằng quỳ, Tollens, I₂/NaOH."}, // luong: bai_tu_dat (khác bước luyện)
  tongKet: "Nhận biết ethanal, acetone, acetic acid, ethanol: acetic acid làm quỳ hoá đỏ, sủi bọt với NaHCO₃; ethanal tráng bạc với Tollens (đun cách thuỷ); ethanal và acetone tạo kết tủa vàng CHI₃ với I₂/NaOH; ethanol còn lại.",
  tu: [["Phản ứng tráng bạc", "Aldehyde khử ion bạc trong thuốc thử Tollens thành lớp bạc bám thành ống."], ["Phản ứng iodoform", "Chất có nhóm CH₃–CO– tác dụng với I₂ trong NaOH tạo CHI₃ kết tủa vàng nhạt."]],
};
