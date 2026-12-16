import {em,so} from './canh.js';
import {doDay} from './banh_xe.js';

// Cùng số đo cho cảnh, sổ quan sát và điều kiện chấm. Tua không ghi sổ.
export function me(t){
 const da=800*em(t);
 return {da,con:1000-da,nuoc:da*18/342,glucose:da*180/342};
}
export const nhiet=t=>Math.round((-20+24*t)*10)/10;
export const nhietDo=x=>String(x).replace('-', '−').replace('.',',')+' °C';
export function dienCuc(dao){
 const am=dao?1:-1;
 return {am,benAm:am<0?'trái':'phải',dau:am<0?['−','+']:['+','−']};
}
export const diemSoi=[-.5,-11.7];
export const luc=s=>s.so?.manh?1:.62;
export const vet=(s,hopKim)=>luc(s)*(hopKim?10:26)*em((s.t-.27)/.22);
export const nen=t=>Math.round(doDay(t).giaTri);
export const luongMua=t=>Math.round(em(t)*10000);
export const pH=s=>s.so?.kiemTinh?11:6;
export const khoiLuongPE=[140000,280000];
export const cl=(j,i)=>i===0||i===j+1;
export function gocCl(j){
 const [a,b]=[0,1,2,3].filter(i=>cl(j,i));
 return 90*(b-a);
}
export const phim={
 '10-15':[['trai','H–C'],['giua','C≡C'],['phai','C–H'],['thao','Tháo que']],
 '10-16':[['ho','Đánh dấu vùng nước'],['bang','Đánh dấu vùng băng']],
 '10-29':[['tha','Thả muối'],['khuay','Khuấy'],['doc','Đọc mẫu']],
 '11-13':[['hung','Đặt ống đo'],['doc','Đọc ống'],['phanTich','Lấy phiếu nitrate']],
 '11-26':[['iso','Ghi bình có bọt'],['but','Ghi butane']],
 '12-14':[['mau','Lấy mẫu'],['dung','Dừng mẻ']],
 '12-22':[['doi','Đảo cực'],['ph','Đổi pH'],['lys','Đánh dấu Lys']],
 '12-26':[['A','Cuộn A'],['B','Cuộn B'],['chon','Gắn phiếu']],
 '12-27':[['ghim','Ghim số đo']],
 '12-31':[['khoa','Đóng / ngắt mạch'],['dao','Đảo nguồn'],['doc','Ghi chiều electron']],
 '12-39':[['luc','Đổi lực ép'],['ep','Ép hai mẫu'],['doc','Đo vết lõm']],
 '12-50':[['xoay','Xoay thẻ bên phải'],['cis','Đo bên trái'],['trans','Đo bên phải'],['nhan','Đổi nhãn']]
};
export function duPhep(id,s){
 const a=s.so||{};
 switch(id){
 case '10-15':return a.trai===1&&a.giua===3&&a.phai===1;
 case '10-16':return a.ho!=null&&a.ho<.6&&a.bang>=.6;
 case '10-29':return a.tha&&a.khuay&&a.doc===1;
 case '11-13':return a.hung&&a.doc===10000&&a.phanTich===1;
 case '11-26':return a.iso===diemSoi[1]&&a.but===diemSoi[0];
 case '12-14':return a.mau>0&&a.mau<800&&a.dung===800;
 case '12-22':return a.dao===true&&!a.kiemTinh&&a.lys==='phai';
 case '12-26':return a.A===khoiLuongPE[0]&&a.B===khoiLuongPE[1]&&a.cuon===1&&a.chon===1;
 case '12-27':return a.cham<=73&&a.roi===100;
 case '12-31':return a.dong&&a.thuan===1&&a.nguoc===-1;
 case '12-39':return a.ep===luc(s)&&a.au===26*a.ep&&a.hop===10*a.ep;
 case '12-50':return a.xoay&&a.cis===90&&a.trans===180&&a.nhan==='trans';
 default:return false;
 }
}
export function nhac(id,s){
 const a=s.so||{};
 if(duPhep(id,s))return 'Chọn điều em vừa thấy rồi giải thích vì sao.';
 switch(id){
 case '10-15':return !a.trai||!a.phai?'Chạm vào khe giữa hai nguyên tử để lắp que.':'Lắp tiếp các khe còn trống giữa hai C.';
 case '10-16':return a.ho==null?'Chọn Hồ nước và đánh dấu vùng nước tại vạch.':'Chọn Mặt hồ rồi đánh dấu vùng băng tại vạch.';
 case '10-29':return !a.tha?'Thả tinh thể vào nước.':!a.khuay?'Khuấy để muối phân tán.':'Đọc mẫu khi tinh thể đã tan.';
 case '11-13':return !a.hung?'Đặt ống đo trước trận mưa.':!a.doc?'Đọc ống ở cuối trận mưa.':'Lấy phiếu phân tích nước mưa.';
 case '11-26':return a.iso==null?'Chọn mốc “Tăng nhiệt”. Chạm bình có bọt trước.':'Tăng nhiệt tiếp. Ghi mẫu còn lại khi cả hai có bọt.';
 case '12-14':return !a.mau?'Chọn mốc Thuỷ phân rồi bấm Lấy mẫu.':'Chọn Cuối mẻ rồi bấm Dừng mẻ khi đạt 80%.';
 case '12-22':return a.kiemTinh?'Đổi về pH 6 để đối chiếu.':!a.dao?'Đảo cực để chạy bản thứ hai.':'Chọn vạch Lys sau khi chạy.';
 case '12-26':return !a.A&&!a.B?'Chạm từng cuộn để đọc khối lượng mol.':!a.A||!a.B?'Quét cuộn còn lại để so với đơn hàng.':'Chọn cuộn 280 000 g/mol rồi gắn phiếu.';
 case '12-27':return !a.cham?'Ghim độ dày nhỏ nhất lúc chạm đường.':'Ghim lần nữa khi vạch đã rời đường.';
 case '12-31':return !a.dong?'Đóng mạch để đèn sáng.':a[a.dao?'nguoc':'thuan']?'Đảo nguồn rồi xem electron trôi về phía nào.':'Ghi chiều trôi của electron.';
 case '12-39':return !a.ep?'Chọn lực rồi ép đồng thời hai mẫu.':'Đo hai vết lõm sau khi nhấc đầu ép.';
 case '12-50':return !a.xoay?'Xoay thẻ bên phải để so hai Cl.':!a.cis||!a.trans?'Đo góc Cl–Pt–Cl trên cả hai thẻ.':'Sửa nhãn thẻ bên phải theo kết quả đo.';
 }
}
// Mỗi lệnh chỉ được ghi bằng chứng từ vật và điều kiện hiện tại.
export function thaoTac(id,s,key){
 if(s.dau==null||s.xong||s.xemHat||!phim[id]?.some(([k])=>k===key))return;
 const a=s.so??={},t=s.t;
 let phat=false,bao='';
 const chay=(tu=0)=>{s.t=tu;phat=true};
 switch(id){
 case '10-15':
   if(key==='thao'){s.so={};s.t=0;break}
   if(a[key]===(key==='giua'?3:1))return {bao:'Khe này đã đủ que. Thử khe khác.'};
   a[key]=(a[key]||0)+1;s.t={trai:0,giua:.5,phai:1}[key];break;
 case '10-16':
   if((key==='bang')!==(em(t)>=.6))return {bao:'So vị trí vạch đo với mép băng rồi chọn lại.'};
   a[key]=em(t);break;
 case '10-29':
   if(key==='tha'){s.so={tha:true};chay()}
   else if(key==='khuay'&&a.tha){a.khuay=true;delete a.doc;chay(.5)}
   else if(key==='doc'&&a.khuay&&t===1)a.doc=t;
   else return {bao:nhac(id,s)};
   break;
 case '11-13':
   if(key==='hung'){s.so={hung:true};chay()}
   else if(key==='doc'&&a.hung&&t===1)a.doc=luongMua(t);
   else if(key==='phanTich'&&a.doc)a.phanTich=1;
   else return {bao:nhac(id,s)};
   break;
 case '11-26':{
   const T=nhiet(t),i=key==='iso'?1:0;
   if(T<diemSoi[i])return {bao:'Mẫu em chọn chưa có bọt. Kiểm tra cả hai bình.'};
   if(i&&T>=diemSoi[0])return {bao:'Trở về mốc chỉ một bình có bọt.'};
   a[key]=diemSoi[i];break;
 }
 case '12-14':{
   const {da,glucose}=me(t);
   if(key==='mau'){
     if(da<1||da>799)return {bao:'Chọn mốc đang thuỷ phân để lấy mẫu.'};
     a.mau=da;delete a.dung;bao='Mẫu vừa lấy · '+so(glucose,1)+' g glucose trong mẻ.';
   }else if(!a.mau)return {bao:nhac(id,s)};
   else if(t!==1)return {bao:'Mới đạt '+so(da/10,1)+'%. Tiếp tục đến 80%.'};
   else a.dung=da;
   break;
 }
 case '12-22':
   if(key==='lys'){
     if(!a.dao||a.kiemTinh||t<.75)return {bao:nhac(id,s)};
     a.lys='phai';
   }else{
     if(key==='ph')a.kiemTinh=!a.kiemTinh;else a.dao=!a.dao;
     delete a.lys;chay();
   }break;
 case '12-26':
   if(key==='chon'){
     if(!a.A||!a.B)return {bao:nhac(id,s)};
     if(a.cuon!==1)return {bao:'Khối lượng mol chưa khớp phiếu đặt hàng.'};
     a.chon=a.cuon;s.t=1;
   }else{a.cuon=Number(key==='B');a[key]=khoiLuongPE[a.cuon];delete a.chon;chay()}
   break;
 case '12-27':
   if(nen(t)<=73)a.cham=nen(t);
   else if(t>.68&&nen(t)===100)a.roi=nen(t);
   else return {bao:'Ghim số đo khi gai lốp bị nén nhiều nhất hoặc khi đã rời mặt đường.'};break;
 case '12-31':
   if(key==='doc'){
     if(!a.dong)return {bao:'Đóng mạch trước khi ghi.'};
     a[a.dao?'nguoc':'thuan']=a.dao?-1:1;
   }else if(key==='dao'){a.dao=!a.dao;if(a.dong)chay()}
   else{a.dong=!a.dong;if(a.dong)chay()}
   break;
 case '12-39':
   if(key==='luc'){s.so={manh:!a.manh};s.t=0}
   else if(key==='ep'){s.so={manh:!!a.manh,ep:luc(s)};chay()}
   else if(a.ep&&t>=.95){a.au=vet(s,false);a.hop=vet(s,true)}
   else return {bao:nhac(id,s)};
   break;
 case '12-50':
   if(key==='xoay'){a.xoay=true;chay()}
   else if(key==='nhan'){
     if(!a.cis||!a.trans)return {bao:nhac(id,s)};
     a.nhan='trans';
   }else if(a.xoay&&t>=.5)a[key]=gocCl(Number(key==='trans'));
   else return {bao:'Xoay thẻ bên phải ít nhất một phần tư vòng.'};
   break;
 }
 delete s.dauHieu;delete s.lyDo;s.kiem=false;
 s.thu=duPhep(id,s)?[s.chon]:[];
 return {phat,bao};
}


// Nút chính cạnh dự đoán phải tạo cùng một hành động với dụng cụ tương ứng.
export function tiepTheo(id,s){
 const a=s.so||{},t=s.t;
 const key=(()=>{
   switch(id){
    case '10-15':return !a.trai?'trai':!a.phai?'phai':'giua';
    case '10-16':return a.ho==null?(em(t)<.6?'ho':0):em(t)<.6?2:'bang';
    case '10-29':return !a.tha?'tha':!a.khuay?'khuay':t<1?2:'doc';
    case '11-13':return !a.hung?'hung':a.doc?'phanTich':t<1?2:'doc';
    case '11-26':return a.iso==null?(nhiet(t)<diemSoi[1]||nhiet(t)>=diemSoi[0]?1:'iso'):nhiet(t)<diemSoi[0]?2:'but';
    case '12-14':return !a.mau?(me(t).da<1||me(t).da>799?1:'mau'):t<1?2:'dung';
    case '12-22':return a.kiemTinh?'ph':!a.dao?'doi':t<.75?2:'lys';
    case '12-26':return !a.A?'A':!a.B||a.cuon!==1?'B':'chon';
    case '12-27':return !a.cham?(nen(t)<=73?'ghim':1):t>.68&&nen(t)===100?'ghim':2;
    case '12-31':return !a.dong?'khoa':a[a.dao?'nguoc':'thuan']?'dao':'doc';
    case '12-39':return !a.ep?'ep':t<.95?2:'doc';
    case '12-50':return !a.xoay?'xoay':t<.5?1:!a.cis?'cis':!a.trans?'trans':'nhan';
   }
 })();
 if(id==='12-31'&&key==='khoa')return {key,label:'Đóng mạch'};
 return typeof key==='number'?{moc:key}:{key,label:phim[id].find(([k])=>k===key)?.[1]};
}
