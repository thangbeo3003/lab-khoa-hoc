import {ganVanDung} from '../../kit/hat/bai/van_dung.js';
import {manGoi,so} from '../../kit/hat/bai/canh.js';
import {ve} from './mo_hinh.js';
export const bai={...{"code":"CHEM11-26","id":"h11_dong_phan","ten":"Đồng phân cấu tạo","anh":"binh_gas","vat":"Bình gas","q":"Hai thành phần có công thức C₄H₁₀ trong LPG khác nhau ở đâu?","chot":"Phân biệt đồng phân cấu tạo bằng cách các nguyên tử nối với nhau. Góc quan sát không làm thay đổi cấu tạo."},ve,ds:[
manGoi('So danh sách các nguyên tử kề từng carbon giữa hai mẫu.','Bình gas','Hai phân tử có cùng số C, H có nhất thiết cùng cấu tạo?','Xoay khung butane','Có|Không',1,'Cùng công thức phân tử vẫn có thể khác cách nối giữa các nguyên tử.'),
manGoi('Đánh dấu vị trí gắn nhánh rồi thử đổi đầu mạch.','Nối carbon','Gắn C thứ tư vào đầu hoặc giữa mạch ba C. Có bao nhiêu khung khác nhau?','Lắp thử hai cách nối','1|2|3',1,'Gắn ở đầu tạo butane, ở giữa tạo 2-methylpropane. H được bố trí lại cho đủ hoá trị trong mỗi mô hình.',{mau:['Vào đầu','Vào giữa'],du:s=>s.thu.length===2,nhac:'Thử vị trí còn lại',hd:'Chọn nơi gắn nhóm cuối. Máy so cây liên kết sau khi lắp. Đây là thao tác dựng cấu trúc.'}),
manGoi('Theo dõi các cặp nguyên tử nối trực tiếp khi xoay.','Kiểm trùng','Khi xoay khung thẳng, có thêm đồng phân không?','Xoay quanh mạch','Không|Có',0,'Mỗi C vẫn gắn với cùng nhóm nguyên tử. Máy bỏ qua góc xoay khi so đồ thị liên kết.'),
manGoi('So phần bề mặt mà các phân tử cùng loại có thể áp sát nhau.','Nhiệt độ sôi','Ở cùng áp suất, chất nào trong hai đồng phân sôi thấp hơn?','Quan sát mạch nhánh','Butane|Isobutane',1,'Isobutane gọn hơn, thường có diện tích tiếp xúc nhỏ hơn, tương tác phân tán kém hơn nên sôi thấp hơn.')
]};
ganVanDung(bai);
