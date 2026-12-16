import {ganVanDung} from '../../kit/hat/bai/van_dung.js';
import {manGoi} from '../../kit/hat/bai/canh.js';
import {ve} from './mo_hinh.js';
const tachLop={
  "loai": "lop",
  "tach": "Tách mặt lốp",
  "chiTiet": "Xem cao su",
  "names": [
    "Lốp xe",
    "Mặt cắt",
    "Cao su"
  ],
  "chu": [
    "Phần nào của lốp tiếp xúc với mặt đường?",
    "Phần nhấc lên là cao su. Dải bạc bên dưới là đai gia cường.",
    "Xét cao su lưu hoá ở mặt lốp."
  ],
  "ve": "Về mạch",
  "goiY": "Dự đoán cầu lưu huỳnh nối những phần nào."
};
export const bai={
traLoiChinh:'Các cầu lưu huỳnh giữ cho mạch cao su ít trượt hẳn qua nhau. Khi phần lốp bị ép rời mặt đường, cao su dễ trở lại hình dạng ban đầu.',
tachLop,giai:0,...{"code":"CHEM12-27","id":"h12_cao_su","ten":"Lưu hoá cao su","anh":"lop_xe","vat":"Lốp xe","q":"Vì sao lưu hoá giúp lốp xe giữ hình dạng?","chot":"Cầu lưu huỳnh nối các mạch và hạn chế trượt. Cần phân biệt khả năng giãn và khả năng hồi phục."},ve,ds:[
manGoi('Lần theo hai đầu của đoạn màu vàng trên hình.','Lốp xe','Cầu lưu huỳnh nối những phần nào?','Thử kéo và thả','Hai mạch cao su|Hai phân tử nước',0,'Cầu lưu huỳnh nối các mạch polymer. Hình chỉ vẽ khung C rút gọn, lược H và nhóm thế.',{hd:'Bấm “Tách mặt lốp” để xem lớp bên dưới, rồi “Xem cao su”. Sau khi dự đoán, theo dõi hai mạch khi kéo rồi thả.'}),
manGoi('Quan sát độ lệch giữa hai hạt đánh dấu khi dịch mạch phải.','Thêm cầu','Tăng số cầu nối thì hai mạch trượt tự do hơn hay khó hơn?','Thử các mật độ cầu','Tự do hơn|Khó hơn',1,'Các điểm nối hạn chế trượt tương đối. Cầu –S–S– trong mô hình là một ví dụ đơn giản.',{mau:['Không cầu','Một cầu','Hai cầu'],du:s=>s.thu.length>=2,nhac:'Thử mật độ khác'}),
manGoi('So chiều dài còn lại của mỗi mẫu sau khi thả tay.','Kéo và thả','Trong mô hình, mẫu nào trở về gần kích thước ban đầu hơn?','So hai lượt kéo','Không cầu|Có cầu',1,'Cầu nối giúp hạn chế trượt dư. Không suy ra càng nhiều cầu càng đàn hồi ở mọi nhiệt độ.',{mau:['Không cầu','Có cầu'],du:s=>s.thu.length===2,nhac:'Kéo mẫu còn lại',hd:'Theo dõi hai đầu mạch được đánh dấu. Chiều dài dọc trục lúc đầu là 100%. So hai mẫu sau khi thả. Số liệu chỉ minh hoạ trên mô hình.'}),
manGoi('Đưa cả khối lượng phần nối vào mẫu số khi tính phần trăm.','Tính phần S','Cứ 50 mắt xích C₅H₈ có một cầu –S–S–. S chiếm xấp xỉ bao nhiêu khối lượng?','Đếm S trong một cầu','0,93%|1,85%|3,7%',1,'Bỏ qua phụ gia và thay đổi H. Lấy 64/(50 × 68 + 64) × 100% ≈ 1,85%. Mỗi cầu chỉ tính một lần.')
]};
ganVanDung(bai);
