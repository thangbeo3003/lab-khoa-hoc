import {dienCuc} from './thuc_hanh.js';
// Mỗi thí nghiệm chỉ dẫn một quan sát. Mỗi tình huống cần một quyết định
// cụ thể, các mốc có nghĩa trong cảnh, và một kết luận chỉ mở sau khi kiểm.
const thiNghiem={
 '10-01':[
  ['Phân biệt nguyên tử và ion lithium','Xem lần lượt ⁷Li và ⁷Li⁺. Đếm các electron màu xanh và các hạt trong hạt nhân.'],
  ['Nhận ra orbital p của hydrogen','Xem hai mẫu H. So hình dạng và vùng trống đi qua tâm.']],
 '10-15':[
  ['Đếm liên kết trên cả phân tử','Chọn một phân tử rồi dự đoán số liên kết. Bấm “Phát”, sau đó bật “Xen phủ”. Chạm vào hai nguyên tử cạnh nhau để xem liên kết giữa chúng.'],
  ['Tìm hướng của hai hệ π trong N₂','Bấm “Phát” rồi nhìn dọc trục N–N. Bật riêng từng màu và so hai hướng. Ở góc này hai nguyên tử N che nhau.']],
 '10-16':[
  ['So nhiệt độ sôi của hai mẫu','Đun lần lượt H₂O và H₂S trong mô hình. Quan sát lúc các phân tử tách xa nhau rồi so nhiệt độ sôi ở 1 atm.'],
  ['Tìm quy luật trong dãy alkane','Chọn ít nhất hai alkane, chẳng hạn CH₄ và C₅H₁₂. Bấm “Phát” cho từng chất rồi mở “Đồ thị” để so nhiệt độ sôi ở 1 atm.']],
 '10-29':[
  ['Kiểm tra sự bảo toàn điện tích','Theo chấm cam từ Na đến Cl. Cộng điện tích hai hạt trước và sau khi chuyển electron.'],
  ['So số cặp electron dùng chung','Xem lần lượt H₂, O₂ và N₂. Đếm các cặp chấm nằm giữa hai hạt nhân.']],
 '11-13':[
  ['Tìm điều kiện hình thành NO','So sánh cùng một hỗn hợp khi có và khi không có tia sét. Khi nào em thấy N liên kết với O?'],
  ['Theo một nguyên tử N tới nước mưa','Theo dõi nguyên tử N được đánh dấu. Xem các nguyên tử O bên cạnh rồi đọc công thức cuối cùng.']],
 '11-26':[
  ['Tìm các cách nối bốn nguyên tử carbon','Thử gắn nguyên tử C thứ tư vào đầu mạch rồi vào giữa mạch. Mỗi lần, đếm xem có bao nhiêu nguyên tử C nối với nguyên tử được đánh dấu.'],
  ['Phân biệt xoay với đổi cách nối','Xoay mô hình. Kiểm tra các nguyên tử C kề nhau trước và sau khi xoay.']],
 '12-14':[
  ['Tìm chất tham gia thuỷ phân đường','Khi hai vòng tách ra, hãy theo dõi nguyên tử O ở giữa và phân tử nước. Chọn “Vị trí tách” để xem hai nhóm –OH.'],
  ['Nhận biết thay đổi sau thuỷ phân','So sánh lớp bạc trên thành ống nghiệm của hai mẫu trước và sau khi thuỷ phân.']],
 '12-22':[
  ['Xác định dấu điện tích ở pH 6','Giữ pH ở 6. Xem lần lượt Gly, Lys và Glu. Bật “Nhóm ion hoá” rồi so pH với điểm đẳng điện (pI) của từng chất.'],
  ['Tìm cực mà Lys di chuyển tới','Chạy hai lần ở pH 6. Đảo cực rồi theo vạch Lys và dấu của cực gần nó.']],
 '12-26':[
  ['Theo dõi các nguyên tử khi tạo PE','Theo dõi liên kết đôi khi các phân tử ethylene nối thành mạch. Tìm xem có phân tử nhỏ tách ra hay không.'],
  ['Nhận diện sản phẩm phụ khi tạo amide','Quan sát H và OH ở hai đầu mạch. Tìm chúng sau khi liên kết mới hình thành.']],
 '12-27':[
  ['Tìm vai trò của cầu lưu huỳnh','Thử hai mẫu có số cầu nối khác nhau. Xem hai hạt được đánh dấu lệch nhau bao xa ở mỗi mẫu.'],
  ['So khả năng hồi phục của cao su','Kéo rồi thả cả hai mẫu. So chiều dài cuối với mốc ban đầu.']],
 '12-31':[
  ['Đếm số nguyên tử thuộc mỗi ô mạng','Xem BCC, FCC và HCP. Chạm các hạt ở đỉnh, mặt và bên trong rồi cộng phần thuộc ô.'],
  ['Xác định chiều trôi của electron','Đổi chiều điện trường. So hướng chuyển động chung của các chấm cam với chiều mũi tên.']],
 '12-39':[
  ['Phân biệt thay thế với xen kẽ','Xem ba mẫu. Tìm xem hạt khác màu nằm tại nút mạng hay giữa các nút.'],
  ['So độ trượt khi chịu cùng tác động','Thử lần lượt vàng nguyên chất và hợp kim. Cuối mỗi lượt, xem đoạn màu tím dài bao nhiêu tính từ vạch ban đầu.']],
 '12-50':[
  ['Đếm số phối trí','Xem từng mô hình và đếm các nguyên tử liên kết trực tiếp với ion kim loại ở tâm.'],
  ['Phân biệt cis và trans','Với mỗi mẫu, chọn “Đo góc” ở cuối lượt rồi chạm vào hai nguyên tử Cl màu xanh lục. So sánh hai góc vừa đo.']]
};
const viec=(dich,lam,moc,ket,anh=true)=>({dich,lam,moc,ket,anh});
const cuocSong={
 '10-01':viec('Xưởng pin nhận hai lô lithium. Lô B bị mất nhãn. Em hãy tìm nhãn đúng dựa vào phiếu kiểm nghiệm.','Thử nhãn cho lô B',['Lô A','So mẫu','Lô B'],'Lô B cần khoảng 2,6% ⁶Li.'),
 '10-15':viec('Hoàn thành bộ lắp acetylene cho giờ thực hành','Lắp đủ ba đoạn',['H–C','C≡C','C–H'],'Em cần 3 que biểu diễn liên kết σ và 2 que biểu diễn liên kết π.',false),
 '10-16':viec('Giải thích vì sao cá vẫn có nước dưới lớp băng','Xem hồ đóng băng',['Hồ nước','Đóng băng','Mặt hồ'],'Lớp băng trên mặt làm nước phía dưới mất nhiệt chậm hơn.'),
 '10-29':viec('Khi nước trong trở lại, muối đã đi đâu?','Hoà tan và đọc mẫu',['Tinh thể','Đang tan','Dung dịch'],'Muối còn trong cốc dưới dạng các ion được nước bao quanh.',false),
 '11-13':viec('Điền cột N trong sổ ruộng sau trận mưa','Hứng nước mưa',['Trước mưa','Đang mưa','Tổng lượng'],'Ghi vào sổ ruộng khoảng 2,26 g N.',false),
 '11-26':viec('So nhiệt độ sôi của hai chất có trong gas đun bếp (LPG) ở cùng áp suất','Ghi hai mốc sôi',['Lạnh','Tăng nhiệt','Hai mẫu sôi'],'Isobutane sôi ở nhiệt độ thấp hơn.',false),
 '12-14':viec('Xưởng bánh cần 400 g glucose từ mẻ siro','Theo dõi mẻ siro',['Đầu mẻ','Thuỷ phân','Cuối mẻ'],'Mẻ này tạo khoảng 421 g glucose.'),
 '12-22':viec('Tìm vạch Lys trên bản điện di sau khi đảo cực','Chạy điện di',['Vạch gốc','Di chuyển','Đọc bản'],'Trên bản đã đảo cực, Lys đi sang '+dienCuc(true).benAm+' về cực âm.'),
 '12-26':viec('Chọn cuộn màng PE đúng đơn hàng rồi ước tính số mắt xích','Quét hai cuộn',['Hạt nhựa','Cán màng','Cuộn màng'],'Mỗi mạch có trung bình khoảng 10 000 mắt xích.'),
 '12-27':viec('Giải thích vì sao gai lốp lấy lại hình dạng sau khi lăn qua đường','Cho bánh lăn',['Trước','Chạm','Rời'],'Mảng cao su gần trở lại hình dạng ban đầu sau khi rời đường.',false),
 '12-31':viec('Đảo hai cực của nguồn điện rồi xem độ sáng của đèn thay đổi thế nào','Ghi cả hai chiều',['Ban đầu','Theo dấu e','Cuối lượt'],'Đèn vẫn sáng khi đảo nguồn.',false),
 '12-39':viec('Chọn vật liệu làm nhẫn ít bị móp hơn','Ép và đo hai mẫu',['Trước ép','Chịu lực','Nhấc lên'],'Mẫu Au–Cu có vết lõm nông hơn.',false),
 '12-50':viec('Hai thẻ mẫu đều dán nhãn cis. Em hãy tìm thẻ dán nhầm.','Xoay thẻ bên phải',['Hai mẫu','Góc nhìn sau khi xoay','So vị trí'],'Giữ nhãn cis bên trái, sửa nhãn bên phải thành trans.')
};
// Chỉ gọi tên đại lượng mà học sinh vừa tính hoặc đếm.
const nutKiem={
 '10-01':{2:'Kiểm tra đáp án'},
 '10-15':{1:'Kiểm tra số liên kết'},
 '10-29':{1:'Kiểm tra điện tích',2:'Kiểm tra số cặp electron'},
 '11-26':{1:'Kiểm tra số khung carbon'},
 '12-31':{1:'Kiểm tra số nguyên tử'},
 '12-50':{1:'Kiểm tra số phối trí',2:'Kiểm tra góc liên kết'}
};
export function ganNhiemVu(b){
 const id=b.code.slice(4);
 thiNghiem[id].forEach(([dich,quanSat],i)=>Object.assign(b.ds[i+1],{dich,quanSat}));
 for(const [i,ten] of Object.entries(nutKiem[id]||{}))b.ds[i].nhanKiem=ten;
 const m=b.ds.at(-1);
 Object.assign(m,cuocSong[id],{quanSat:m.hd,anh:false});
}
