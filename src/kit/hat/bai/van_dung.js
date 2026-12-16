import {phim} from './thuc_hanh.js';
import {ganNhiemVu} from './nhiem_vu.js';
// Bằng chứng được chọn sau lượt quan sát. Giữ riêng dự đoán, nhận xét và lí do.
const cau=(q,a,b,dung)=>({q,chon:[a,b],dung});
export const tinhHuong={
 '10-01':['Tìm nhãn cho lô B','Mỗi lọ chứa hai loại nguyên tử lithium. Nhãn ghi phần trăm số nguyên tử ⁶Li. Phần còn lại là ⁷Li.',
   {q:'Nhãn nào gần nhất với tỉ lệ ⁶Li của B?',chon:['2,6%','7,59%','97,4%'],dung:0},
   cau('Vì sao nguyên tử ⁶Li nhẹ hơn ⁷Li?','⁶Li có ít proton hơn','⁶Li có ít neutron hơn',1)],
 '10-15':['Lắp acetylene','Chạm vào hình để lắp que. Mỗi khe đứt nét nhận một que. Đếm các que σ màu lam ở cả ba đoạn, kể cả hai đầu C–H.',
   cau('Có mấy đoạn C–H ở hai đầu mô hình?','Một','Hai',1),
   cau('Mỗi cặp nguyên tử có liên kết góp mấy σ?','Một','Tuỳ số nét',0)],
 '10-16':['Hồ vào mùa lạnh','Chọn vùng nước hở tại vạch đo. Cho băng phủ qua vạch, ghi lại mũi tên nhiệt rồi so sánh.',
   cau('Mũi tên nhiệt dưới băng thay đổi thế nào?','Ngắn hơn','Dài hơn',0),
   cau('Lớp phủ làm chậm quá trình nào?','Tạo liên kết O–H','Truyền nhiệt ra ngoài',1)],
 '10-29':['Muối tan trong nước','Thả muối ăn vào cốc, khuấy rồi đọc mẫu khi tinh thể tan. Xem hạt để theo dấu Na⁺ và Cl⁻.',
   cau('Khi nước trong trở lại, muối ở đâu?','Biến mất','Phân tán trong nước',1),
   cau('Khi tan, các ion có nhận thêm electron từ nước không?','Không','Có',0)],
 '11-13':['Mưa trên ruộng','Đặt ống đo, đọc mực nước cuối trận rồi lấy phiếu phân tích. Tính riêng phần N. Giả sử thu hết nước mưa.',
   {q:'Trong lượng nitrate thu được, phần N nặng bao nhiêu?',chon:['10 g','2,26 g','62 g'],dung:1},
   cau('Phần khối lượng N trong nitrate là…','14/48','14/62',1)],
 '11-26':['Hai mẫu trong LPG','Kéo thanh nhiệt độ của hai mẫu tinh khiết ở 1 atm. Ghi tên bình có bọt trước, rồi tăng nhiệt để ghi mốc của bình còn lại.',
   cau('Mẫu sôi trước có khung C nào?','Mạch thẳng','Mạch nhánh',1),
   cau('Trong cặp này, mạch gọn có tương tác phân tán…','Yếu hơn','Mạnh hơn',0)],
 '12-14':['Xưởng siro','Lấy mẫu giữa mẻ, sau đó dừng ở mức thuỷ phân 80%. So phiếu phân tích và lượng nước tham gia.',
   {q:'Phiếu cuối mẻ ghi xấp xỉ bao nhiêu glucose?',chon:['400 g','421 g','800 g'],dung:1},
   cau('Khối lượng sản phẩm tăng thêm từ đâu?','Chất xúc tác','Nước',1)],
 '12-22':['Phòng điện di','Ở pH 6, đảo cực rồi chạm vạch Lys sau khi đã tách. Có thể đổi pH để đối chiếu, sau đó trở về pH 6.',
   cau('Vạch Lys đi về phía nào trên bản này?','Trái','Phải',1),
   cau('Lys đi về cực âm vì ở pH 6, điện tích trung bình…','Dương','Âm',0)],
 '12-26':['Dây chuyền màng PE','Quét A và B, chọn cuộn khớp đơn 280 000 g/mol rồi gắn phiếu. Mỗi mắt xích có khối lượng mol 28 g/mol. Bỏ qua nhóm cuối.',
   {q:'Một mạch của lô đã chọn có trung bình bao nhiêu mắt xích?',chon:['1 000','10 000','100 000'],dung:1},
   cau('Muốn tìm n trung bình, em dùng…','Số đoạn vẽ','Tỉ số khối lượng mol',1)],
 '12-27':['Khi bánh xe lăn','Bấm “Ghim số đo” lúc bánh dừng ở điểm tiếp xúc. Cho bánh lăn tiếp và ghim lần nữa khi rời đường. So với mạch cao su ở cùng mốc. Độ nén được phóng đại.',
   cau('Vạch ngắn nhất khi nào?','Khi tiếp xúc','Khi rời đường',0),
   cau('Cầu lưu huỳnh có vai trò gì?','Giúp trượt tự do','Hạn chế trượt',1)],
 '12-31':['Mạch đèn','Đóng mạch. Ghi chiều trôi của electron, đảo nguồn rồi ghi lần nữa. So độ sáng của bóng đèn sợi đốt.',
   cau('Sau khi đảo nguồn, electron trôi thế nào?','Giữ chiều','Đổi chiều',1),
   cau('Hạt chuyển tải điện trong lõi đồng là gì?','Electron tự do','Ion đồng chạy dọc dây',0)],
 '12-39':['Thử độ cứng','Chọn lực ép. Ép hai mẫu cùng lúc, đợi đầu ép nhấc lên rồi đo hai vết lõm. Chỉ so trong mô hình này.',
   cau('Vết lõm nhỏ hơn nằm trên mẫu nào?','Hợp kim Au–Cu','Vàng nguyên chất',0),
   cau('Nguyên tử khác cỡ có thể làm gì?','Tăng trượt tự do','Cản trượt lớp',1)],
 '12-50':['Kho học cụ','Xoay thẻ bên phải rồi đo góc Cl–Pt–Cl trên hai thẻ. So với thẻ chuẩn và sửa nhãn bị nhầm.',
   cau('Hai Cl trên mẫu bên phải ở vị trí nào?','Kề nhau','Đối nhau',1),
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
 const id=b.code.slice(4);
 if(phim[id])m.thucHanh=id;
 if(['10-29','12-31','12-39'].includes(id))m.moRong={...m};
 const baiMoi={
  '10-01':['Có thể dùng nhãn của lô A cho lô B không?',['Không','Có'],0,'So hai số đo. Nếu hai lô có cùng tỉ lệ đồng vị, nguyên tử khối trung bình sẽ thế nào?','Hai đồng vị cùng có 3 proton. ⁶Li ít hơn ⁷Li một neutron và nhẹ hơn. Lô B có nguyên tử khối trung bình lớn hơn lô A nên chứa ít ⁶Li hơn.'],
  '11-13':['Có nên ghi toàn bộ khối lượng nitrate vào cột N trong sổ ruộng không?',['Có','Không'],1,'Trong NO₃⁻, ngoài nitrogen còn nguyên tố nào? Dùng phần khối lượng N để kiểm lại.',m.chot],
  '12-14':['Khi thuỷ phân 80% lượng saccharose, mẻ siro có đủ glucose cho đơn hàng không?',['Chưa đủ','Đủ'],1,'Đọc riêng dòng glucose, rồi so với lượng xưởng cần.',m.chot],
  '12-26':['Với cùng loại PE, khi khối lượng mol trung bình gấp đôi, số mắt xích trung bình thay đổi thế nào?',['Giảm một nửa','Tăng gấp đôi'],1,'So khối lượng mol của hai cuộn với khối lượng mol một mắt xích.',m.chot],
  '10-29':['Khi hoà tan muối ăn, các hạt nào phân tán trong nước?',['Na và Cl trung hoà','Na⁺ và Cl⁻'],1,'Nhìn điện tích trước và sau khi tách khỏi mạng.','Các ion đã có trong tinh thể. Nước bao quanh và tách chúng khỏi mạng. Na⁺ có lớp ngoài đủ tám electron. Cl⁻ cũng vậy. Hoà tan không tạo thêm sự chuyển electron.'],
  '12-31':['Đảo hai cực của cùng nguồn điện, bóng đèn sợi đốt sẽ thế nào?',['Tắt hẳn','Sáng như trước'],1,'So ánh sáng và chiều dịch chuyển ở cả hai lượt.','Đảo nguồn đổi chiều điện trường và chiều trôi của electron. Trong mạch lí tưởng với cùng độ lớn hiệu điện thế, công suất trên dây tóc không đổi.'],
  '12-39':['Cùng lực ép trong mô hình, mẫu nào giữ bề mặt tốt hơn?',['Vàng nguyên chất','Hợp kim Au–Cu'],1,'So vết lõm còn lại khi nhấc đầu ép.','Các nguyên tử khác kích thước có thể cản trở chuyển động lệch mạng. Mẫu hợp kim này khó biến dạng dẻo hơn. Độ cứng còn phụ thuộc thành phần và cách xử lí.']
 };
 if(['10-01','11-13','12-14','12-26'].includes(id))m.phienBan=4;
 if(baiMoi[id])[m.q,m.chon,m.dung,m.goi,m.chot]=baiMoi[id];
 if(id==='10-15')m.q='Cần chuẩn bị bao nhiêu que σ màu lam để lắp đủ H–C≡C–H?';
 if(id==='12-22'){m.q='Ở pH 6, sau khi đảo cực, vạch Lys sẽ đi về đâu?';m.chon=['Về cực dương','Về cực âm'];m.dung=1;m.goi='Đối chiếu dấu của Lys với dấu hai cực.';m.chot='Ở pH 6, Lys mang điện tích trung bình dương. Khi đổi cực, hướng chuyển động đổi theo.'}
 if(id==='10-16')m.chot='Lớp băng hạn chế nước tiếp xúc với không khí lạnh, làm chậm mất nhiệt. Cấu trúc thưa hơn của băng giải thích vì sao nó nổi.';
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
