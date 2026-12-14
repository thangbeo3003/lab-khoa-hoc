import {ganNhiemVu} from './nhiem_vu.js';
// Bằng chứng được chọn sau lượt quan sát. Giữ riêng dự đoán, nhận xét và lí do.
const cau=(q,a,b,dung)=>({q,chon:[a,b],dung});
export const tinhHuong={
 '10-01':['Kiểm lô lithium','Hai đồng vị có cùng số proton và khác số neutron. Sau khi phát, chỉnh phần đồng vị nhẹ ⁶Li của lô B để đạt gần 6,990 u.',
   cau('So với A, B có ít hay nhiều ⁶Li hơn?','Ít hơn','Nhiều hơn',0),
   cau('Khi tăng ⁶Li, khối lượng trung bình sẽ…','Tăng','Giảm',1)],
 '10-15':['Kiểm bản in ở xưởng hàn','Mỗi σ là một que tím, mỗi π là một que cam. Chọn số que tím rồi bấm Phát. Kiểm cả hai đầu bản vẽ trước khi duyệt in.',
   cau('Có mấy đoạn C–H ở hai đầu mô hình?','Một','Hai',1),
   cau('Mỗi cặp nguyên tử có liên kết góp mấy σ?','Một','Tuỳ số nét',0)],
 '10-16':['Hồ vào mùa lạnh','So các mũi tên thoát nhiệt trước và sau khi mặt hồ đóng băng. Mở mô hình hạt để giải thích vì sao băng nổi.',
   cau('Băng nằm ở đâu trong hồ?','Trên mặt','Dưới đáy',0),
   cau('Vì sao băng nổi?','Mạng chặt hơn','Mạng thưa hơn',1)],
 '10-29':['Kiểm nhãn MgCl','Kiểm nhãn thử MgCl. Lần theo từng electron màu cam từ Mg đến nguyên tử nhận.',
   cau('Hai electron tới đâu?','Cùng một Cl','Hai Cl khác nhau',1),
   cau('Tổng điện tích của mẫu muối trung hoà?','Bằng 0','Dương',0)],
 '11-13':['Mưa trên ruộng','Theo giọt mưa mang nitrate xuống ruộng. Đọc lượng mưa và nồng độ, rồi chỉ ghi phần N vào sổ. Giả sử thu hết nước mưa.',
   cau('Khối lượng 10 g trong phiếu là của…','Ion nitrate','Riêng N',0),
   cau('Phần khối lượng N trong nitrate là…','14/48','14/62',1)],
 '11-26':['Hai mẫu trong LPG','Làm ấm riêng hai chất tinh khiết ở cùng áp suất. So mốc bắt đầu sôi rồi xem cách nối C.',
   cau('Mẫu sôi trước có khung C nào?','Mạch thẳng','Mạch nhánh',1),
   cau('Trong cặp này, mạch gọn có tương tác phân tán…','Yếu hơn','Mạnh hơn',0)],
 '12-14':['Mẻ siro','Theo dõi phần đường đã phản ứng và phần còn lại. So khối lượng hai sản phẩm với lượng nước đã dùng.',
   cau('Khối lượng saccharose còn lại?','200 g','800 g',0),
   cau('Khối lượng sản phẩm tăng thêm từ đâu?','Chất xúc tác','Nước',1)],
 '12-22':['Đọc bản điện di','Ở pH 6, người làm đã đổi hai cực. So vạch của Lys với vạch xuất phát. Chỉ đọc chiều.',
   cau('Vạch Lys đi về phía nào trên bản này?','Trái','Phải',1),
   cau('Lys đi về cực âm vì ở pH 6, điện tích trung bình…','Dương','Âm',0)],
 '12-26':['Kiểm lô màng PE','Tìm một mắt xích rồi so đoạn vẽ với khối lượng mol của cả mạch. Bỏ qua nhóm cuối.',
   cau('Một mắt xích PE có mấy C?','Hai','Một',0),
   cau('Muốn tìm n trung bình, em dùng…','Số đoạn vẽ','Tỉ số khối lượng mol',1)],
 '12-27':['Khi bánh xe lăn','Nhìn vạch trắng trên mảng cam. Dừng lúc tiếp xúc, rồi tiếp tục đến khi rời đường. So với mạch cao su ở cùng mốc. Độ nén được phóng đại.',
   cau('Vạch ngắn nhất khi nào?','Khi tiếp xúc','Khi rời đường',0),
   cau('Cầu lưu huỳnh có vai trò gì?','Giúp trượt tự do','Hạn chế trượt',1)],
 '12-31':['Nhận diện lõi dây','Đọc số cân rồi chia cho thể tích. Đối chiếu Cu có r = 128 pm và M = 63,55 g/mol. Đổi pm sang cm, dùng Nₐ ≈ 6,022 × 10²³ mol⁻¹.',
   cau('Khối lượng mỗi cm³ của mẫu phù hợp Cu không?','Không','Có',1),
   cau('Để tính khối lượng riêng ta lấy…','m/V','V/m',0)],
 '12-39':['Kiểm nhãn nhẫn 18K','Thang karat có 24 phần. Đọc số cân và nhãn rồi so với các nút Au trong mẫu Au–Cu minh hoạ.',
   cau('Tỉ lệ nút Au trong hình gần bao nhiêu?','Một nửa','Ba phần tư',0),
   cau('18/24 biểu thị phần nào của Au?','Số nguyên tử','Khối lượng',1)],
 '12-50':['Sửa nhãn mẫu phức','Giữ thẻ trái làm chuẩn. Xoay thẻ phải, theo hai Cl xanh quanh Pt và quyết định có cần đổi nhãn. Chỉ xét hình học lí tưởng.',
   cau('Hai Cl trên mẫu phải ở vị trí nào?','Kề nhau','Đối nhau',1),
   cau('Khi xoay cả phức, góc Cl–Pt–Cl sẽ…','Giữ nguyên','Thay đổi',0)]
};
export function ganVanDung(b){
 const m=b.ds.at(-1),[ten,hd,dauHieu,lyDo]=tinhHuong[b.code.slice(4)];
 if(b.code==='CHEM12-27'){
   m.them={...m};
   Object.assign(m,{q:'Khi rời mặt đường, mảng cao su màu cam sẽ thế nào?',chon:['Vẫn dẹt','Gần như ban đầu'],dung:1,
     lam:'Cho bánh lăn',giay:7,goi:'So chiều dài vạch trắng khi vào và ra khỏi vùng tiếp xúc.',
     chot:'Cầu lưu huỳnh hạn chế các mạch trượt hẳn qua nhau, giúp cao su hồi phục khi thôi chịu lực. Hình dạng cả lốp còn phụ thuộc áp suất khí, bố lốp và tải.'});
 }
 Object.assign(m,{ten,hd,dauHieu,lyDo});
 ganNhiemVu(b);
}
export const daChon=(m,s)=>!m.dauHieu||['dauHieu','lyDo'].every(id=>m[id].chon[s[id]]!=null);
export const coCanCu=(m,s)=>!m.dauHieu||(s.dauHieu===m.dauHieu.dung&&s.lyDo===m.lyDo.dung);
export function chonCanCu(m,s,id,k){
 if(!['dauHieu','lyDo'].includes(id)||s.dau==null||s.xong||!s.thu.includes(s.chon)||!m[id]?.chon[k]||id==='lyDo'&&s.dauHieu==null)return;
 s[id]=k;
 if(s.kiem)s.kiem=false;
}
