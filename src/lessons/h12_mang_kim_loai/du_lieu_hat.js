import {ganVanDung} from '../../kit/hat/bai/van_dung.js';
import {manGoi} from '../../kit/hat/bai/canh.js';
import {ve} from './mo_hinh.js';
const tachLop={
  "loai": "dong",
  "names": [
    "Dây dẫn",
    "Tách vỏ",
    "Một sợi Cu"
  ],
  "chu": [
    "Dây điện có gì bên trong?",
    "Vỏ nhựa cách điện, lõi đồng dẫn điện.",
    "Trong mỗi sợi đồng có nhiều hạt tinh thể."
  ],
  "ve": "Về ô mạng",
  "goiY": "Chọn vị trí hạt ở thanh dự đoán bên dưới."
};
export const bai={
traLoiChinh:'Trong lõi đồng, electron tự do có thể chuyển động có hướng và tạo dòng điện. Trong vỏ nhựa, electron bị giữ chặt nên khó tạo dòng điện.',
chat:'nhua',tachLop,giai:0,...{"code":"CHEM12-31","id":"h12_mang_kim_loai","ten":"Mạng tinh thể kim loại","anh":"day_dong","vat":"Dây đồng","q":"Vì sao lõi đồng dẫn điện còn vỏ nhựa cách điện?","chot":"Trong đồng, lực hút tĩnh điện giữa các lõi ion dương và electron tự do tạo nên liên kết kim loại. Dùng phần đóng góp của từng vị trí để tính khối lượng ô. Khi đặt điện trường, electron dịch chuyển có hướng tạo dòng điện. Trong vỏ nhựa cách điện, các electron liên kết chặt nên khó di chuyển tự do."},ve,ds:[
manGoi('Xoay ô mạng rồi nhìn trực diện từng mặt của khối.','Dây đồng','Ngoài các đỉnh, ô lập phương của Cu có hạt ở đâu?','Chuyển sang dạng đặc khít','Tâm khối|Tâm các mặt|Chỉ ở đỉnh',1,'Đồng có mạng lập phương tâm diện. Tâm của cả sáu mặt đều có nguyên tử.',{hd:'Có thể tách vỏ để quan sát một sợi đồng, hoặc dự đoán ngay. Sau khi chọn, xoay ô mạng rồi bấm Phát để xem các hạt xếp khít.'}),
manGoi('Xét một hạt thuộc chung bao nhiêu ô trước khi cộng.','Đếm trong ô','BCC, FCC và lăng trụ HCP lớn lần lượt chứa bao nhiêu nguyên tử quy đổi?','Tách lớp của từng kiểu mạng','2, 4, 6|8, 12, 12|9, 14, 17',0,'BCC có 8 × 1/8 + 1 = 2. FCC có 8 × 1/8 + 6 × 1/2 = 4. HCP có 12 × 1/6 + 2 × 1/2 + 3 = 6.',{mau:['BCC','FCC','HCP'],du:s=>s.thu.length===3,nhac:'Thử đủ ba mạng',nut:'Cắt lớp',tenNut:s=>['Cắt lớp','Lân cận','Về cả ô'][s.v],tac:s=>{s.v=(s.v+1)%3;s.dem=[]},hd:'Chạm từng hạt để xem phần đóng góp. Bấm “Cắt lớp” rồi “Lân cận”. Chạm các hạt gần tâm để đếm riêng số phối trí. Chọn Về cả ô để tính phần đóng góp. Các que chỉ giúp đọc mạng. So ba kim loại khác nhau, không phải ba dạng của Cu.'}),
manGoi('Theo dõi chấm màu so với mũi tên điện trường.','Điện trường','Electron tự do trôi theo chiều nào so với điện trường?','Đổi chiều điện trường và theo dõi chấm cam','Cùng chiều|Ngược chiều|Không trôi',1,'Electron tích điện âm nên trôi ngược chiều điện trường. Các lõi ion không đi dọc dây.',{mau:['Trường →','Trường ←'],du:s=>s.thu.length===2,nhac:'Đảo chiều điện trường'}),
manGoi('So lượng vật liệu trong một đơn vị thể tích với toàn bộ số cân.','Khối lượng riêng','Một lõi dây được ghi là đồng. Từ số cân và thể tích, khối lượng riêng của lõi gần giá trị nào?','Quan sát các tâm mặt của Cu','4,45 g/cm³|17,8 g/cm³|8,9 g/cm³',2,'Đường chéo mặt bằng 4r. Cạnh a = 2√2r. Dùng 4 nguyên tử trong ô, ρ = 4M/(Nₐa³) ≈ 8,9 g/cm³, gần 8,96 g/cm³.',{hd:'Đổi pm sang cm rồi tính thể tích ô. Nₐ ≈ 6,022 × 10²³ mol⁻¹.'})
]};
ganVanDung(bai);
