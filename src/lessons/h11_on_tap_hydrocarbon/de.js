// CHEM11-52 · Ôn tập chương 4 (Hoá 11 KNTT bài 18): phân biệt hexane, ethylene, acetylene, toluene.
// Bài ôn tập khuôn K1 (DEFINE_ON_TAP.md mục 2c): bàn, sổ ống, máy phản ứng, đèn cồn là của Lab 2; bài chỉ KHAI lọ mẫu, thuốc thử, lượng và câu chữ.
// Hai mẫu là chất khí nên bài dùng thuocTruoc: rót thuốc thử vào ống trước, rồi sục khí (bench.sucKhi) hoặc nhỏ mẫu lỏng. Dấu hiệu: luật nhóm chức máy Lab 2 (huuCoRule),
// màu theo bài chính 11-30 acetylene (C₂Ag₂ vàng, MnO₂ nâu đen) và sách Hoá 11 KNTT bài 15–17. Thuốc tím đun nhẹ để toluene có dấu hiệu (sach: toluene làm mất màu KMnO₄ khi đun).
// Dữ liệu đề (thuần, không DOM): lesson.js dựng bài từ đây; kit/on_tap/k1_de.test.mjs kiểm bằng node (T13, T14, T15).
import { LESSONS } from '../../catalog/hoa.js';

const book = LESSONS.find((o) => o.code === 'CHEM11-52');
export const DE = {
  id: 'CHEM11-52-on-tap',
  title: "Ôn tập chương 4: phân biệt 4 hydrocarbon",
  grade: "Hoá 11",
  book: { ...book, series: 'Kết nối tri thức' },
  question: "Bốn lọ không nhãn chứa hexane, ethylene, acetylene, toluene (hai lọ là chất khí). Với nước bromine, thuốc tím (đun nhẹ) và AgNO₃/NH₃, làm sao nhận ra cả bốn lọ bằng ít phép thử nhất?",
  chain: [["Nước bromine", "liên kết π: mất màu cam"], ["Thuốc tím, đun nhẹ", "toluene cũng làm mất màu"], ["AgNO₃/NH₃", "C≡C đầu mạch: kết tủa vàng"], ["Sát hạch", "đề mới, nộp một lần"]],
  disclaimer: "Bản dựng thử, chưa có giáo viên duyệt. Thể tích khí, số giọt và lượng thuốc thử do bài tự đặt; màu trên màn hình là minh hoạ. Hydrocarbon dễ cháy: đun cách xa lọ khí; bromine, toluene độc.",
  min: 2, // máy tính (cây loại trừ xấu nhất), có tính thể khí/lỏng biết sẵn (19/12: lọ khí rỗng, ghi "chất khí"; hexane, toluene tách hai lớp theo luật chung khongTan)
  mauBanDau: { hexane: 'lỏng', C2H4: 'khí', C2H2: 'khí', toluene: 'lỏng' }, // biết sẵn khi nhìn lọ, không tốn phép thử
  banDauTen: 'Thể',
  mau: ['hexane', 'C2H4', 'C2H2', 'toluene'], // stemlabs: CSV dòng CHEM11-52
  thuoc: ['Br2', 'KMnO4', 'tollens'], // stemlabs: nước bromine, KMnO₄, AgNO₃/NH₃
  thuocTruoc: true,
  dun: { KMnO4: true },
  tenThuoc: { Br2: 'nước Br₂', KMnO4: 'KMnO₄, đun', tollens: 'AgNO₃/NH₃' },
  nhanOng: { hexane: 'C₆H₁₄', C2H4: 'C₂H₄', C2H2: 'C₂H₂', toluene: 'C₇H₈' }, // chip ống ngắn để 4 chip không chạm nhau
  dat: {"sub": "đoán thuốc thử mở đầu", "q": "Hai lọ là chất khí, hai lọ là chất lỏng không màu. Thử thuốc thử nào trước thì nhanh nhất?", "vi": "Mỗi phép thử: rót thuốc thử vào ống trống trước, rồi sục khí hoặc nhỏ mẫu lỏng vào. Thuốc tím được đun nhẹ sau khi thêm mẫu.", "hoi": "Em sẽ thử thuốc thử nào trước?", "goal": "Chọn một thuốc thử ở bảng bên phải.", "sum": "Mỗi thuốc thử tách một nhóm hydrocarbon: phải phối hợp."},
  loai: {"short": "Nhận ra 4 lọ", "sub": "thử, đọc bảng, gán nhãn", "q": "Nhận ra cả 4 lọ bằng ít phép thử nhất.", "vi": "Rót thuốc thử vào ống trống, rồi sục khí hoặc nhỏ mẫu vào. Bảng ở tab Số liệu tự ghi. Đủ dấu hiệu thì gán nhãn.", "goal": "Gán đúng nhãn cho cả 4 lọ.", "luong": {"mL": 2, "giotMau": 10, "khiMl": 10}, "ketLuan": "Ethylene và acetylene làm mất màu nước bromine và thuốc tím; chỉ acetylene tạo kết tủa vàng với AgNO₃/NH₃; toluene chỉ làm mất màu thuốc tím khi đun; hexane không cho dấu hiệu nào.", "sum": "Nước bromine, thuốc tím đun nhẹ, AgNO₃/NH₃ tách được 4 lọ."}, // luong: bai_tu_dat (mL thuốc thử, giọt mẫu lỏng, mL khí sục)
  giai: {"n": "Liên kết π và nhóm thế quyết định dấu hiệu", "thuoc": "KMnO4", "soi": "toluene", "q": "Toluene không làm mất màu nước bromine, sao đun với thuốc tím lại làm mất màu?", "doc": ["Ethylene, acetylene có liên kết π (C=C, C≡C) nên cộng bromine ngay: nước bromine mất màu. Hexane chỉ có liên kết đơn; vòng benzene của toluene bền nên cũng không cộng bromine.", "Đun nóng, nhóm –CH₃ gắn vào vòng benzene bị thuốc tím oxi hoá thành –COOK, MnO₄⁻ bị khử thành MnO₂ nâu đen. Hexane không có vị trí nào như vậy nên không phản ứng.", "Nguyên tử H ở carbon nối ba đầu mạch của acetylene linh động, bị ion bạc thay thế tạo C₂Ag₂ kết tủa vàng; ethylene không có H này."], "luu": "Trên giá: mỗi ống 2 mL thuốc tím, thêm một mẫu rồi đun nhẹ. Chạm một ống để soi hạt trong ống đó."},
  sat: {"short": "Sát hạch", "sub": "đề mới, nộp một lần", "q": "Đề mới: 4 lọ xếp lại. Nhận ra và nộp nhãn một lần.", "vi": "Lượng khác: 1,5 mL thuốc thử, 8 giọt mẫu lỏng, 8 mL khí. Nộp sai thì làm đề mới.", "goal": "Nộp nhãn đúng cả 4 lọ.", "luong": {"mL": 1.5, "giotMau": 8, "khiMl": 8}, "ketLuan": "Cùng một cách phối hợp ba thuốc thử dùng được cho mọi cách xếp lọ.", "sum": "Phân biệt alkane, alkene, alkyne, arene bằng nước bromine, thuốc tím, AgNO₃/NH₃."}, // luong: bai_tu_dat (khác bước luyện)
  tongKet: "Phân biệt hexane, ethylene, acetylene, toluene: ethylene và acetylene làm mất màu nước bromine; acetylene còn tạo kết tủa vàng với AgNO₃/NH₃; toluene làm mất màu thuốc tím khi đun nóng; hexane không phản ứng với cả ba.",
  tu: [["Hydrocarbon", "Hợp chất chỉ gồm carbon và hydrogen: alkane, alkene, alkyne, arene."], ["Liên kết π", "Liên kết thứ hai (và thứ ba) trong liên kết đôi, ba; dễ đứt nên cho phản ứng cộng."]],
};
