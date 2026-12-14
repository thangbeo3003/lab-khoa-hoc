// Mỗi thí nghiệm chỉ dẫn một quan sát. Mỗi tình huống cần một quyết định
// cụ thể, các mốc có nghĩa trong cảnh, và một kết luận chỉ mở sau khi kiểm.
const thiNghiem={
 '10-01':[
  ['Phân biệt nguyên tử và ion lithium','Chạy ⁷Li rồi ⁷Li⁺. So số chấm xanh và số hạt trong tâm.'],
  ['Nhận ra orbital p của hydrogen','Xem hai mẫu H. So hình dạng và vùng trống đi qua tâm.']],
 '10-15':[
  ['Đếm liên kết trên cả phân tử','Chọn một mẫu và dự đoán. Phát để ghép, rồi bật Xen phủ. Chạm hai nguyên tử kề nhau để xét riêng một liên kết.'],
  ['Tìm hướng của hai hệ π trong N₂','Bấm Phát rồi nhìn dọc trục N–N. Bật riêng từng màu và so hai hướng. Ở góc này hai nguyên tử N che nhau.']],
 '10-16':[
  ['So nhiệt độ sôi của hai mẫu','Chạy lần lượt H₂O và H₂S. So mốc tách cụm và đọc nhiệt độ sôi tra cứu ở 1 atm.'],
  ['Tìm quy luật trong dãy alkane','Phát ít nhất hai alkane, ví dụ CH₄ và C₅H₁₂. Mở Đồ thị để so nhiệt độ sôi ở 1 atm.']],
 '10-29':[
  ['Kiểm tra sự bảo toàn điện tích','Theo chấm cam từ Na đến Cl. Cộng điện tích hai hạt trước và sau khi chuyển electron.'],
  ['So số cặp electron dùng chung','Chạy H₂, O₂ rồi N₂. Đếm các cặp chấm nằm giữa hai hạt nhân.']],
 '11-13':[
  ['Tìm điều kiện hình thành NO','Chạy cùng hỗn hợp ở hai điều kiện. Tìm cặp N–O mới xuất hiện.'],
  ['Theo một nguyên tử N tới nước mưa','Theo hạt N được đánh dấu. Quan sát những O cạnh nó và đọc công thức ở cuối lượt.']],
 '11-26':[
  ['Tìm các cách nối bốn carbon','Lần lượt gắn C vào đầu và giữa mạch. So số C kề hạt được đánh dấu.'],
  ['Phân biệt xoay với đổi cách nối','Xoay mô hình. Kiểm tra các nguyên tử C kề nhau trước và sau khi xoay.']],
 '12-14':[
  ['Tìm chất tham gia thủy phân đường','Theo O cầu nối và nước khi hai vòng tách ra. Cuối lượt, chọn Vị trí tách để xem hai nhóm –OH.'],
  ['Nhận biết thay đổi sau thủy phân','Chạy mẫu trước rồi mẫu sau. So lớp bạc trên thành ống nghiệm.']],
 '12-22':[
  ['Xác định dấu điện tích ở pH 6','Giữ pH ở 6. Chạy Gly, Lys, Glu. Bật Nhóm ion hoá và so pH với pI của từng chất.'],
  ['Tìm cực mà Lys di chuyển tới','Chạy hai lần ở pH 6. Đảo cực rồi theo vạch Lys và dấu của cực gần nó.']],
 '12-26':[
  ['Kiểm kê nguyên tử khi tạo PE','Theo dõi liên kết đôi khi các phân tử ethylene nối thành mạch. Tìm xem có phân tử nhỏ tách ra hay không.'],
  ['Nhận diện sản phẩm phụ khi tạo amide','Quan sát H và OH ở hai đầu mạch. Tìm chúng sau khi liên kết mới hình thành.']],
 '12-27':[
  ['Tìm vai trò của cầu lưu huỳnh','So hai mẫu khác số cầu. Sau khi nối cầu, xem hai hạt đánh dấu lệch nhau bao xa.'],
  ['So khả năng hồi phục của cao su','Kéo rồi thả cả hai mẫu. So chiều dài cuối với mốc ban đầu.']],
 '12-31':[
  ['Đếm số nguyên tử thuộc mỗi ô mạng','Xem BCC, FCC và HCP. Chạm các hạt ở đỉnh, mặt và bên trong rồi cộng phần thuộc ô.'],
  ['Xác định chiều trôi của electron','Chạy hai chiều điện trường. So hướng dịch chuyển chung của các chấm cam với mũi tên điện trường.']],
 '12-39':[
  ['Phân biệt thay thế với xen kẽ','Xem ba mẫu. Tìm xem hạt khác màu nằm tại nút mạng hay giữa các nút.'],
  ['So độ trượt khi chịu cùng tác động','Chạy vàng và hợp kim. So độ dài đoạn tím từ vạch ban đầu ở cuối mỗi lượt.']],
 '12-50':[
  ['Đếm số phối trí','Chạy từng hình. Đếm số nguyên tử liên kết trực tiếp với tâm kim loại.'],
  ['Phân biệt cis và trans','Chạy cả hai mẫu. Chọn Đo góc ở cuối lượt. Chạm hai Cl màu xanh rồi so với mẫu còn lại.']]
};
const viec=(dich,lam,moc,ket,anh=true)=>({dich,lam,moc,ket,anh});
const cuocSong={
 '10-01':viec('Kiểm tỉ lệ đồng vị trên phiếu lô lithium làm pin','Kiểm phiếu hai lô',['Lô A','So mẫu','Lô B'],'Lô B cần khoảng 2,6% ⁶Li.'),
 '10-15':viec('Kiểm bản in giới thiệu khí hàn trước khi treo ở xưởng','Kiểm từng đoạn',['H–C','C≡C','C–H'],'Sửa bản in thành 3σ và 2π cho toàn phân tử C₂H₂.',false),
 '10-16':viec('Giải thích vì sao cá vẫn có nước dưới lớp băng','Xem hồ đóng băng',['Hồ nước','Đóng băng','Mặt hồ'],'Lớp băng trên mặt làm nước phía dưới mất nhiệt chậm hơn.'),
 '10-29':viec('Kiểm tra công thức trên nhãn mẫu muối magnesium chloride','Theo hai electron',['Nhãn','Trao đổi','Đối chiếu'],'Sửa nhãn thành MgCl₂.',false),
 '11-13':viec('Ghi lượng N từ nước mưa vào sổ ruộng thử nghiệm','Hứng nước mưa',['Trước mưa','Đang mưa','Tổng lượng'],'Ghi vào sổ ruộng khoảng 2,26 g N.',false),
 '11-26':viec('Xác định thành phần LPG dễ sôi hơn qua hai mẫu tinh khiết','Làm ấm hai mẫu',['Ban đầu','Mẫu sôi trước','So sánh'],'Trong hai mẫu tinh khiết, isobutane có nhiệt độ sôi thấp hơn.'),
 '12-14':viec('Tính lượng glucose trong mẻ siro của xưởng bánh','Theo dõi mẻ siro',['Đầu mẻ','Thủy phân','Cuối mẻ'],'Mẻ này tạo khoảng 421 g glucose.'),
 '12-22':viec('Kiểm bản điện di sau khi kỹ thuật viên đảo cực','Chạy điện di',['Vạch gốc','Di chuyển','Đọc bản'],'Trên bản đã đảo cực, Lys đi sang phải về cực âm.'),
 '12-26':viec('Ước tính độ dài trung bình của mạch làm màng PE','Xem đoạn mạch',['Ethylene','Ghép mạch','Mắt xích'],'Mỗi mạch có trung bình khoảng 10 000 mắt xích.'),
 '12-27':viec('Giải thích vì sao gai lốp lấy lại hình dạng sau khi lăn qua đường','Cho bánh lăn',['Trước','Chạm','Rời'],'Mảng cao su gần trở lại hình dạng ban đầu sau khi rời đường.',false),
 '12-31':viec('Kiểm tra lõi dây có khối lượng riêng phù hợp với đồng hay không','Cân mẫu dây',['Mẫu dây','Đo thể tích','Đọc cân'],'Khối lượng riêng của lõi dây phù hợp với Cu.'),
 '12-39':viec('Tính lượng vàng trong chiếc nhẫn 18K tại tiệm kim hoàn','Đối chiếu nhãn',['Nhãn','Xem nút','Đối chiếu'],'Nhẫn 3,75 g chứa 2,8125 g vàng.'),
 '12-50':viec('Kiểm hai thẻ mẫu bị dán cùng nhãn cis trong kho học cụ','Xoay mẫu phải',['Hai mẫu','Xoay thẻ phải','So vị trí'],'Giữ nhãn cis bên trái, sửa nhãn bên phải thành trans.')
};
export function ganNhiemVu(b){
 const id=b.code.slice(4);
 thiNghiem[id].forEach(([dich,quanSat],i)=>Object.assign(b.ds[i+1],{dich,quanSat}));
 const m=b.ds.at(-1);
 Object.assign(m,cuocSong[id],{quanSat:m.hd});
}
