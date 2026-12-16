import {ganVanDung} from '../../kit/hat/bai/van_dung.js';
import {manGoi} from '../../kit/hat/bai/canh.js';
import {ve} from './mo_hinh.js';
const tachLop={
  "loai": "tui",
  "names": [
    "Túi PE",
    "Mở túi",
    "Màng PE"
  ],
  "chu": [
    "Túi được làm từ màng nhựa nào?",
    "Mở hai mặt túi để thấy khoảng trống bên trong.",
    "Từ màng PE, tìm hiểu cách ethylene tạo mạch."
  ],
  "ve": "Về mạch PE",
  "goiY": "Dự đoán liên kết tham gia trùng hợp."
};
export const bai={
traLoiChinh:'Khi ethylene trùng hợp, liên kết đôi C=C chuyển thành liên kết đơn. Các phân tử nối tiếp nhau bằng liên kết C–C mới, tạo thành mạch PE dài.',
tachLop,giai:0,...{"code":"CHEM12-26","id":"h12_polymer","ten":"Tạo mạch polymer","anh":"tui_pe","vat":"Túi PE","q":"Từ phân tử nhỏ, mạch dài của túi PE được tạo ra thế nào?","chot":"Trùng hợp ethylene giữ nguyên thành phần nguyên tử. Trùng ngưng trong ví dụ tạo thêm nước."},ve,ds:[
manGoi('So số nét nối trong mỗi phân tử trước và sau khi ghép.','Túi PE','Ethylene tham gia trùng hợp qua liên kết nào?','Theo dõi liên kết giữa hai C','C–H|C=C',1,'Liên kết π trong C=C được thay bằng các liên kết σ nối mạch. Các nguyên tử H vẫn gắn với C.',{hd:'Mở túi để xem một mặt màng PE. Sau khi dự đoán, quan sát các phân tử ethylene nối thành đoạn mạch.'}),
manGoi('Kiểm kê các nguyên tử ở hai phía của quá trình nối mạch.','Ghép mạch','Trùng hợp ethylene có tách nước không?','Ghép các mắt xích PE','Có|Không',1,'Nguyên tử của các phân tử ethylene được giữ lại trong mạch PE. Hai đầu mô hình là vị trí mạch còn kéo dài.',{range:['Số mắt xích',0,3,1,s=>s.v+3],hd:'Đổi chiều dài trong Tham số. Mô hình chỉ vẽ một đoạn mạch.'}),
manGoi('Theo dõi nhóm rời khỏi đầu acid và hạt rời khỏi đầu amine.','Trùng ngưng','Khi –COOH và –NH₂ tạo một liên kết amide, chất nhỏ nào tách ra?','Theo dấu H và OH ở hai đầu mạch','H₂|CO₂|H₂O',2,'Trong ví dụ này, mỗi lần nối hai nhóm chức tạo một H₂O. Đếm số lần nối, có xét hai đầu mạch.',{hd:'Theo dõi O và hai H. Đây là trích đoạn hai đầu mạch, đã lược phần còn lại và H gắn trên C đầu đoạn.'}),
manGoi('So khối lượng mol của cả mạch với một đơn vị lặp.','Ước lượng n','PE có M trung bình 280 000 g/mol. Một mắt xích 28 g/mol. Giá trị n gần bằng bao nhiêu?','So đoạn ngắn với mạch dài','1 000|10 000|100 000',1,'Bỏ qua hai nhóm cuối, n trung bình ≈ 280 000 / 28 = 10 000. Mạch carbon bền góp phần khiến PE khó phân huỷ.')
]};
ganVanDung(bai);
