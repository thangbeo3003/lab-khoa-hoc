import {ganVanDung} from '../../kit/hat/bai/van_dung.js';
import {manGoi} from '../../kit/hat/bai/canh.js';
import {ve} from './mo_hinh.js';
export const bai={
traLoiChinh:'Sét tạo điều kiện để nitrogen và oxygen trong không khí phản ứng. Qua nhiều bước, nitrogen có thể theo nước mưa xuống ruộng dưới dạng ion nitrate.',
...{"code":"CHEM11-13","id":"h11_nitrogen","ten":"Nitrogen trong cơn giông","anh":"set","vat":"Tia sét","q":"Sau cơn giông, nitrogen trong không khí có thể đến ruộng bằng đường nào?","chot":"Năng lượng của tia sét tạo điều kiện hình thành NO. Những biến đổi tiếp theo trong không khí và nước đưa nitrate xuống đất."},ve,ds:[
manGoi('Đếm các nét nối hai nguyên tử trong phân tử ban đầu.','Mây giông','Trong N₂ có liên kết nào cần nhiều năng lượng để phá vỡ?','So số nét nối N₂ và O₂','Liên kết đơn|Liên kết ba',1,'Hai nguyên tử N có liên kết ba bền. Trong điều kiện thường, N₂ và O₂ khó phản ứng trực tiếp.'),
manGoi('So các cặp nguyên tử còn nối với nhau ở cuối mỗi lượt.','Tia sét','Điều kiện nào thuận lợi hơn cho việc tạo NO từ N₂ và O₂?','So khi có và không có sét','Nhiệt độ thường|Nhiệt độ cao',1,'Ở nhiệt độ cao có thể xảy ra N₂ + O₂ → 2NO. Mô hình theo dấu hai N và hai O, không diễn tả cơ chế.',{mau:['Bình thường','Tia sét'],du:s=>s.thu.length===2,nhac:'Thử cả hai điều kiện'}),
manGoi('Theo dõi nhóm hạt chứa nitrogen sau khi đi vào giọt nước.','Theo dấu N','Sau NO và NO₂, dạng nitrogen nào theo nước mưa xuống đất trong ví dụ?','Xem lần lượt các mẫu','NO₃⁻|N₂ nguyên vẹn|Chỉ NO',0,'NO tiếp tục bị oxi hoá. Sơ đồ tổng quát 4NO₂ + O₂ + 2H₂O → 4HNO₃. Trong nước có ion nitrate.',{hd:'Đây là các mẫu chất để đối chiếu, không ghép thành một phương trình. Với NO₂ và nitrate, nét nối minh hoạ một công thức cộng hưởng. Đã lược điện tích hình thức và electron độc thân.'}),
manGoi('Tính thể tích mưa rồi chỉ lấy phần khối lượng nitrogen trong nitrate.','Ruộng lúa','Mưa 1 mm trên 1 ha, mỗi lít có 1 mg nitrate. Lượng N khoảng bao nhiêu?','Phân biệt N với cả ion nitrate','10 g|2,26 g|62 g',1,'10 000 L chứa 10 g NO₃⁻. Khối lượng N bằng 10 × 14/62 ≈ 2,26 g. Không suy năng suất chỉ từ số này.')
]};
ganVanDung(bai);
