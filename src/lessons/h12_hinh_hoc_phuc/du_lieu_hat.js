import {ganVanDung} from '../../kit/hat/bai/van_dung.js';
import {manGoi} from '../../kit/hat/bai/canh.js';
import {ve} from './mo_hinh.js';
export const bai={
traLoiChinh:'Hai phối tử Cl nằm cạnh nhau trong cisplatin và đối diện nhau ở dạng trans. Hai chất có cùng thành phần nhưng khác cách sắp xếp trong không gian.',
chat:'nhua',...{"code":"CHEM12-50","id":"h12_hinh_hoc_phuc","ten":"Hình học phức chất","anh":"cisplatin","vat":"Cisplatin","q":"Cùng thành phần, vì sao cisplatin và dạng trans khác nhau?","chot":"Thứ tự các phối tử quanh Pt quyết định dạng cis hay trans. Phối tử nhiều càng có thể cho nhiều liên kết với cùng tâm."},ve,ds:[
manGoi('Tìm hạt mà mọi phối tử cùng hướng tới rồi xem chú giải màu.','Tâm Pt','Nguyên tử nào nằm ở tâm phức cisplatin?','Quan sát các nhóm quanh Pt','Cl|Pt|N',1,'Pt là nguyên tử trung tâm, liên kết trực tiếp với hai Cl và hai N.'),
manGoi('Chỉ đếm các nguyên tử gắn trực tiếp vào tâm ở mỗi mẫu.','Phối trí','Số phối trí của ba phức theo thứ tự vuông phẳng, tứ diện, bát diện là bao nhiêu?','So ba dạng hình học','4, 4, 6|4, 6, 8|2, 4, 6',0,'Các phối tử ở đây đều một càng. Đếm số nguyên tử cho liên kết trực tiếp với tâm kim loại, bỏ qua H.',{mau:['Vuông phẳng','Tứ diện','Bát diện'],du:s=>s.thu.length===3,nhac:'Thử đủ ba dạng'}),
manGoi('Theo dõi hướng của hai liên kết tới chlorine trong mặt phẳng.','Cis và trans','Dạng cis có góc Cl–Pt–Cl bằng bao nhiêu?','So vị trí hai Cl','180°|109,5°|90°',2,'Ở cis, hai Cl kề nhau 90°. Ở trans chúng đối diện nhau 180°.',{mau:['cis','trans'],du:s=>s.thu.length===2,nhac:'Thử cả hai dạng',nut:'Đổi chỗ Cl',tac:s=>{s.chon=1-s.chon;s.t=0;s.dem=[]},hd:'Bấm “Đổi chỗ Cl” để hoán đổi vị trí một Cl với một NH₃. Phát mỗi mẫu rồi đối chiếu hai hướng Pt–Cl. Cuối lượt, chọn Đo góc rồi chạm hai nguyên tử liên kết trực tiếp với Pt.'}),
manGoi('So góc giữa các liên kết tới chlorine trước và sau khi xoay cả khối.','Đối chiếu','Xoay mẫu bên phải có thể làm hai mẫu trùng nhau để dùng chung nhãn cis không?','Xoay mô hình trans','Có|Không',1,'Xoay toàn phân tử giữ nguyên góc Cl–Pt–Cl. Hai cách bố trí là hai đồng phân hình học.')
]};
ganVanDung(bai);
