import {ganVanDung} from '../../kit/hat/bai/van_dung.js';
import {manGoi} from '../../kit/hat/bai/canh.js';
import {ve} from './mo_hinh.js';
const tachLop={
  "loai": "bang",
  "names": [
    "Mặt hồ",
    "Tách băng",
    "Hai mẫu"
  ],
  "chu": [
    "Dưới lớp băng là nước lỏng.",
    "Tách lớp băng để thấy hai trạng thái của nước.",
    "Màu nhạt là băng. Hình không theo tỉ lệ."
  ],
  "ve": "Về hai mẫu",
  "goiY": "Dự đoán thể tích khi số phân tử bằng nhau."
};
export const bai={
traLoiChinh:'Băng có khối lượng riêng nhỏ hơn nước lỏng nên nổi. Lớp băng làm nước bên dưới mất nhiệt chậm hơn, nhờ đó nước dưới hồ có thể vẫn ở thể lỏng.',
tachLop,giai:0,...{"code":"CHEM10-16","id":"h10_lien_ket_h","ten":"Liên kết hydrogen","anh":"bang","vat":"Nước đá","q":"Vì sao có băng trên mặt nhưng bên dưới hồ vẫn còn nước lỏng?","chot":"Liên kết hydrogen ảnh hưởng đến cấu trúc nước đá và nhiệt độ sôi của nước. Phân biệt lực giữa các phân tử với liên kết bên trong phân tử."},ve,ds:[
manGoi('So khoảng trống giữa các phân tử ở hai mẫu.','Băng nổi','Cùng số phân tử, mẫu nào chiếm nhiều chỗ hơn gần điểm nóng chảy ở áp suất thường?','So vòng mở với cụm lỏng','Băng|Nước lỏng',0,'Cấu trúc mở của nước đá thường có mật độ thấp hơn nên băng nổi.',{hd:'Tách lớp băng rồi dự đoán. Khi xem mô hình, so hai nhóm có cùng số phân tử. Nét đứt chỉ liên kết hydrogen.'}),
manGoi('Theo dõi mẫu nào rời cụm trước khi đun.','Đun hai mẫu','Ở cùng áp suất, mẫu nào sôi trước?','Tăng nhiệt cho từng mẫu','H₂O|H₂S',1,'Các liên kết hydrogen giữa phân tử H₂O khiến nước có nhiệt độ sôi cao hơn. Sôi là từ lỏng sang khí, nóng chảy là từ rắn sang lỏng. Trong cả hai trường hợp các liên kết O–H vẫn còn.',{mau:['H₂O','H₂S'],soi:[100,-60.3],du:s=>s.thu.length===2,nhac:'Đun mẫu thứ hai',hd:'Tua để thay đổi mức nhiệt tương đối theo cùng một lịch tăng nhiệt. Không dùng thời gian phim để suy ra nhiệt độ sôi.'}),
manGoi('So diện tích tiếp xúc giữa các mạch ngắn và dài.','So dãy chất','Dọc dãy alkane thẳng C₁ đến C₅, nhiệt độ sôi thường biến đổi thế nào?','So kích thước các phân tử','Giảm|Tăng|Bằng nhau',1,'Ở cùng áp suất, nhiệt độ sôi tăng trong dãy alkane thẳng C₁–C₅ và dãy F₂, Cl₂, Br₂, I₂. Đám mây electron lớn hơn thường dễ phân cực hơn.',{mau:['CH₄','C₂H₆','C₃H₈','C₄H₁₀','C₅H₁₂','F₂','Cl₂','Br₂','I₂'],soi:[-161.5,-88.6,-42.1,-.5,36.1,-188,-34,59,184],du:s=>s.thu.filter(k=>k<5).length>=2,nhac:'So ít nhất hai alkane.',hd:'So ít nhất hai alkane. Nhiệt độ sôi là dữ liệu tra cứu ở 1 atm. Dãy halogen dùng để mở rộng.'}),
manGoi('Xem lớp phủ nằm ở phía nào so với phần nước tiếp xúc với không khí.','Mặt hồ mùa lạnh','Lớp băng nổi có tác dụng gì với nước phía dưới?','Quan sát khoảng trống của mạng','Tăng thất thoát nhiệt|Hạn chế mất nhiệt',1,'Băng nổi ở bề mặt và làm chậm truyền nhiệt, giúp nước bên dưới có thể vẫn ở thể lỏng.')
]};
ganVanDung(bai);
