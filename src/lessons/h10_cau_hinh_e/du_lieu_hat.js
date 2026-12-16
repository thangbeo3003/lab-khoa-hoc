import {khop} from '../../kit/hat/bai/lithium.js';
import {ganVanDung} from '../../kit/hat/bai/van_dung.js';
import {manGoi,so} from '../../kit/hat/bai/canh.js';
import {ve} from './mo_hinh.js';
const tachLop={
  "loai": "pin",
  "names": [
    "Pin Li-ion",
    "Mặt cắt",
    "Điện cực"
  ],
  "chu": [
    "Mô phỏng pin Li-ion. Không tháo pin thật.",
    "Trong vỏ là cuộn điện cực và màng ngăn.",
    "Điện cực (+) chứa hợp chất của Li."
  ],
  "ve": "Về Li",
  "goiY": "Dự đoán tỉ lệ ⁶Li trong lô B."
};
export const bai={
traLoiChinh:'Có. Hai lô lithium tinh khiết có thể có tỉ lệ đồng vị khác nhau. Lô có ít ⁶Li hơn có nguyên tử khối trung bình lớn hơn.',
chat:'nhua',tachLop,giai:0,...{"code":"CHEM10-01","id":"h10_cau_hinh_e","ten":"Cấu hình electron","anh":"pin_lithium","vat":"Pin lithium","q":"Hai lô lithium tinh khiết có thể khác nguyên tử khối trung bình không?","chot":"Số proton xác định nguyên tố. Số neutron phân biệt đồng vị. Cấu hình electron giúp giải thích tính chất hoá học."},ve,ds:[
manGoi('So khối lượng từng đồng vị với giá trị trung bình của lô.','Hai lô lithium','Nguyên tử khối trung bình của lô B lớn hơn của lô A. Tỉ lệ ⁶Li thay đổi thế nào?','So nguyên tử khối trung bình','Tăng|Giảm|Giữ nguyên',1,'Khi tỉ lệ đồng vị nhẹ giảm thì nguyên tử khối trung bình tăng.',{hd:'So hai hạt nhân lithium. Dấu + là proton, n là neutron. Hai đồng vị có khối lượng 6,0151 u và 7,0160 u. Mẫu tham chiếu có 7,59% ⁶Li.'}),
manGoi('Đếm lại các chấm xanh và các hạt trong tâm trước và sau khi tạo ion.','Lắp lithium','Từ ⁷Li đến ⁷Li⁺, hạt nào rời nguyên tử?','So nguyên tử với ion','Proton|Neutron|Electron',2,'Li có cấu hình 1s² 2s¹. Mất một electron lớp ngoài tạo Li⁺ có cấu hình 1s². Thay neutron chỉ đổi đồng vị.',{lap:([p,n,e])=>p===3?[[3,3],[4,3],[4,2]].findIndex(([a,b])=>a===n&&b===e):-1,mau:['⁶Li','⁷Li','⁷Li⁺'],du:s=>s.thu.includes(1)&&s.thu.includes(2),nhac:'So ⁷Li và ⁷Li⁺',hd:'Chọn mẫu hoặc tự lắp bằng các nút p, n, e. Mô hình chỉ nhận ba mẫu lithium trong bài. Dấu + chỉ proton, n là neutron. Chấm xanh là electron.'}),
manGoi('Quan sát vùng có mật độ rất thấp đi qua tâm của mỗi hình.','Orbital s và p','Hình nào biểu diễn orbital p?','So hai dạng orbital','Đối xứng cầu|Hai thuỳ khác dấu|Hai quỹ đạo tròn',1,'Orbital s đối xứng cầu, orbital p có hai thuỳ khác dấu của hàm sóng. Hai màu không biểu diễn hai điện tích. Mỗi orbital chứa tối đa hai electron.',{mau:['Orbital s','Orbital p','Fe · thêm','Fe²⁺ · thêm'],du:s=>s.thu.includes(0)&&s.thu.includes(1),nhac:'So orbital s và p',hd:'Hai hình đầu minh hoạ orbital của hydrogen, không phải cấu hình cơ bản của Li. Các chấm gợi vùng phân bố xác suất. Fe và Fe²⁺ là ví dụ mở rộng về cấu hình ion.'}),
manGoi('Thử dịch thanh một chút rồi theo dõi khối lượng tiến gần hay xa mốc cần tìm.','Truy vết lô B','Lô B có nguyên tử khối trung bình 6,990 u. Phần ⁶Li gần bằng bao nhiêu?','Quan sát hai đồng vị','2,6%|7,59%|97,4%',0,'Lấy (7,0160 − 6,990)/(7,0160 − 6,0151) ≈ 2,6%. Cùng số proton và cấu hình electron nên tính chất hoá học gần nhau.',{du:s=>khop(s.v),trenSan:true,nhac:'Đến thanh tỉ lệ ⁶Li',range:['Tỉ lệ ⁶Li',0,10,.1,s=>so(s.v,1)+'%'],hd:'Thay tỉ lệ ⁶Li ở đáy mô hình để đưa giá trị trung bình về 6,990 u. Có thể dùng phím mũi tên.'})
]};
ganVanDung(bai);
