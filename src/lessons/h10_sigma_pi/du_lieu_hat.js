import {ganVanDung} from '../../kit/hat/bai/van_dung.js';
import {manGoi} from '../../kit/hat/bai/canh.js';
import {ve} from './mo_hinh.js';
export const bai={
traLoiChinh:'Một liên kết ba giữa hai nguyên tử gồm một liên kết σ và hai liên kết π. Ba liên kết đơn nằm giữa ba cặp nguyên tử và đều là liên kết σ.',
...{"code":"CHEM10-15","id":"h10_sigma_pi","ten":"Liên kết σ và π","anh":"den_xi","vat":"Đèn xì","q":"Tại sao một liên kết ba lại khác ba liên kết đơn?","chot":"Xen phủ dọc trục tạo liên kết σ. Trong các ví dụ đang xét, các thành phần bổ sung của liên kết bội là π."},ve,ds:[
manGoi('Tách phần xen phủ theo trục khỏi các phần ở hai bên trục.','Acetylene','Liên kết C≡C gồm những thành phần nào?','Ghép khung C₂H₂','3σ|1σ và 2π|2σ và 1π',1,'Giữa hai C có 1σ dọc trục và 2π hình thành do xen phủ bên.'),
manGoi('Đếm riêng các trục nối tâm và các phần xen phủ bên.','Lắp và đếm','Phân tử đang chọn có bao nhiêu liên kết σ và π?','Ghép các liên kết rồi tự đếm','2σ, 0π|2σ, 2π|1σ, 2π|5σ, 1π|3σ, 2π',s=>s.chon,'Đếm một σ cho mỗi cặp nguyên tử liên kết. Liên kết đôi thêm một π, liên kết ba thêm hai π. Tính cả các liên kết với H.',{mau:['H₂O','CO₂','N₂','C₂H₄','C₂H₂'],nut:'Xen phủ',tac:s=>{if(s.chon===4)s.xenPhu=!(s.xenPhu??(s.t>.6));else s.v=1-s.v},cham:(s,a,c)=>{const first=s.dem.at(-1);s.dem=c.lien.some(l=>[l.a,l.b].includes(first)&&[l.a,l.b].includes(a.id)&&a.id!==first)?[first,a.id]:[a.id]},hd:'Chạm hai nguyên tử đã nối để đánh dấu cặp cần xét. Mỗi mẫu có một đáp số riêng. Bấm “Xen phủ” để xem vùng trục màu lam và các vùng bên.'}),
manGoi('Nhìn dọc trục N–N. Nối hai vùng tím, rồi nối hai vùng cam và so hai hướng.','Xen phủ','Trong N₂, hai mặt phẳng chứa hai hệ π có quan hệ gì?','Nhìn dọc trục N–N','Song song|Vuông góc',1,'Hai mặt phẳng cùng chứa trục N–N và vuông góc với nhau (90°). Mỗi cặp vùng cùng màu biểu diễn một liên kết π. Liên kết ba N≡N gồm 1σ và 2π.',{hePi:true,giay:5,hd:'Dự đoán rồi bấm Phát. Khi nhìn dọc trục, hai nguyên tử N che nhau. Bật từng màu để so hướng của hai cặp thuỳ.'}),
manGoi('Lần theo toàn bộ trục nối tâm từ đầu này đến đầu kia.','Đếm toàn phân tử','Bản in ghi “C₂H₂ có 1σ”. Toàn phân tử H–C≡C–H thực sự có bao nhiêu σ?','Ghép H–C≡C–H','1|2|3',2,'Hai đoạn C–H mỗi đoạn dùng 1σ. Đoạn C≡C dùng 1σ và 2π.')
]};
ganVanDung(bai);
