// Chỉ đọc mẫu hiện hành. Không suy ra diễn biến theo thời gian từ số hạt.
const chu=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const dong=(ten,n,nhan=n,mau='#5146dc')=>({ten,n,nhan,mau});
function bang(rows){
 return '<table><tbody>'+rows.map(r=>`<tr><th scope="row">${chu(r.ten)}</th><td>${chu(r.nhan)}</td></tr>`).join('')+'</tbody></table>';
}
function cot(rows){
 const max=Math.max(...rows.map(r=>r.n),1e-9);
 return rows.map(r=>`<div class="h13-cot"><span>${chu(r.ten)}</span><b>${chu(r.nhan)}</b>
  <div aria-hidden="true"><i style="width:${100*r.n/max}%;background:${r.mau}"></i></div></div>`).join('');
}
function dien(c,chart){
 const rows=c.dien.ds.map(({name,x})=>dong(name,x,x>0?'Phải →':x<0?'← Trái':'Tại mốc'));
 if(!chart)return bang(rows);
 return rows.map(r=>`<div class="h13-cot"><span>${r.ten}</span><b>${r.nhan}</b>
 <div class="h13-truc" aria-hidden="true"><i style="left:${50+r.n*45}%"></i></div></div>`).join('');
}
function thanhPhan(c){
 const dem=new Map();
 for(const h of c.hat)dem.set(h.el,(dem.get(h.el)||0)+1);
 if(c.e.length)dem.set('Electron',c.e.length);
 return [...dem].map(([ten,n])=>dong(ten,n));
}
export function noiDungBang(b,i,s,c,expl,tab){
 const chart=tab==='chart', xong=expl||s.xong;
 const khoi=(ten,than,ghi='')=>`<section class="h13-so"><h3>${chu(ten)}</h3>${than}${ghi?'<p>'+chu(ghi)+'</p>':''}</section>`;
 const show=chart?cot:bang;
 if(!expl&&s.dau==null)return khoi(b.ds[i].ten,'','Chọn dự đoán trong Hướng dẫn để bắt đầu quan sát.');
 if(!c)return khoi(b.ds[i].ten,'','Mở mô hình hạt để xem số liệu của mẫu.');
 const m=b.ds[i];
 if(!expl&&m.soi){
   const list=m.mau.map((ten,j)=>({ten,j,nhiet:m.soi[j]}))
     .filter(({j})=>s.thu.includes(j)&&((j<5)===(s.chon<5)));
   const ten=m.soi.length===2?'Hai mẫu':s.chon<5?'Alkane thẳng':'Halogen';
   const rows=list.map(({ten,j,nhiet})=>dong(ten,nhiet,nhiet.toString().replace('.',',')+' °C',j===s.chon?'#5146dc':'#7a8faa'));
   const doThi=rows.map(r=>`<div class="h13-cot"><span>${r.ten}</span><b>${r.nhan}</b><div class="h13-truc" aria-hidden="true"><i style="left:${50+r.n/4}%;background:${r.mau}"></i></div></div>`).join('');
   return khoi(ten+' · Nhiệt độ sôi',chart?doThi:bang(rows),
     'Số liệu tra cứu ở 1 atm. '+(chart?'Thang −200 đến 200 °C, vạch giữa là 0 °C. ':'')+
     (rows.length<2?'Phát trọn lượt cho từng mẫu trong cùng dãy để so sánh.':'So các mẫu trong cùng dãy. Thời gian chạy chỉ để minh họa.'));
 }
 if(c.hePi){
   const rows=[1,2].map(k=>dong(k===1?'π₁ · Tím':'π₂ · Cam',c.vung.filter(v=>v.he===k).length,undefined,k===1?'#853acf':'#d56016'));
   const thay=rows.filter((_,j)=>!s.hePi||s.hePi===j+1);
   const nhac=s.hePi?'Chọn Cả hai để so hướng của hai cặp thùy.':s.t<.94||s.pitch||s.yaw?'Chọn Dọc trục rồi so hướng của hai cặp thùy.':'Nối hai thùy tím, rồi nối hai thùy cam. Trở về Hướng dẫn để kiểm tra dự đoán.';
   const thuys=khoi('N₂ · Số thùy đang hiện',show(thay),xong?'Hai thùy cùng màu thuộc một hệ π.':nhac);
   if(!xong)return thuys;
   const sigma=c.lien.length,pi=rows.filter(r=>r.n===2).length;
   const ket=chart?cot([dong('Liên kết σ',sigma),dong('Liên kết π',pi,undefined,'#9235bf')]):
     bang([dong('Trên trục',sigma,sigma+'σ'),dong('Hai bên trục',pi,pi+'π'),dong('Góc giữa hai mặt phẳng',c.gocPi,c.gocPi+'°')]);
   return khoi('N≡N · Liên kết ba',ket,'Hai mặt phẳng cùng chứa trục N–N và vuông góc với nhau.')+thuys;
 }
 if(c.dien)return khoi('Hướng dịch chuyển',dien(c,chart),'Vạch giữa là điểm xuất phát. Vị trí chỉ minh họa chiều dịch chuyển.');
 if(b.code==='CHEM10-01'){
   if(c.orbital){
     const soVung=c.vung.filter(v=>v.r>1).length;
     return khoi('Orbital của H',show([dong('Vùng màu chính',soVung)]),'Mỗi màu biểu diễn một dấu của hàm sóng. Các chấm chỉ minh họa hình dạng orbital.');
   }
   if(c.kieu==='vo_e'&&c.hat[0].el==='Li'){
     const n=c.hat.filter(h=>h.ten==='Neutron').length;
     return khoi('Thành phần mẫu Li',show([dong('Proton',c.hat.length-n),dong('Neutron',n),dong('Electron',c.e.length)]),'So số hạt trong hạt nhân và số electron ở lớp vỏ.');
   }
 }
 if(b.code==='CHEM10-15'&&!xong){
   return khoi('Quan sát phân tử',show([dong('Cặp nguyên tử đã nối',c.lien.length),dong('Thùy bên đang hiện',c.vung.filter(v=>v.he).length)]),'Chỉ đếm những vùng đã bật trên mô hình. Hai thùy đối diện cùng màu trên một trục liên kết tạo thành một cặp.');
 }
 if(b.code==='CHEM10-15'&&xong){
   const sigma=c.lien.length,pi=c.lien.reduce((n,l)=>n+(l.kieu==='ba'?2:l.kieu==='doi'?1:0),0);
   const cc=c.lien.some(l=>l.kieu==='ba'&&c.hat.filter(h=>[l.a,l.b].includes(h.id)).every(h=>h.el==='C'));
   return khoi('Toàn phân tử · Liên kết đã ghép',show([dong('Liên kết σ',sigma),dong('Liên kết π',pi,undefined,'#9235bf')]),cc?'Riêng C≡C có 1σ và 2π. Mỗi liên kết C–H đã ghép đóng góp thêm 1σ.':'Mỗi cặp nguyên tử đã nối có một liên kết σ.');
 }
 const d=c.theoDoi;
 if(d&&(xong||d.donVi!=='°')){
   const rows=[dong('Mốc so sánh',d.banDau,d.chuMoc+d.donVi,'#8794b0'),dong('Hiện tại',d.giaTri,d.chu+d.donVi)];
   return khoi(d.ten,show(rows),d.donVi==='%'?(d.ten==='Độ lệch'?'100% là một bước dọc mạch. Độ lệch chỉ để so sánh trong mô hình.':d.ten==='Trượt'?'100% tương ứng một bước mạng trên hình.':d.ten==='Độ dài'?'100% là chiều dài ban đầu của mạch.':'100% là độ dày ban đầu trong mô hình minh họa.'):'Đọc hai giá trị theo cùng đơn vị trên mô hình.');
 }
 return khoi('Số hạt trong mô hình',show(thanhPhan(c)),'Chỉ đếm các hạt được biểu diễn. Mô hình có thể lược bớt nguyên tử hoặc chỉ lấy một phần của mẫu.');
}
