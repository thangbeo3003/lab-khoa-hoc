// Góc xem của cùng mẫu ở cuối lượt. Tạo cảnh hiển thị từ bản gốc,
// giữ nguyên dữ liệu dùng chấm bài, mẫu đã chạy, góc máy và lựa chọn.
const day={
 '10-01':{1:['Nguyên tử / ion','Hạt nhân','Lớp electron']},
 '10-16':{1:['Cả cụm','Một phân tử'],2:['Cầu–que','Đặc khít']},
 '11-13':{2:['Hai mẫu','Ion nitrate']},
 '12-14':{1:['Sản phẩm','Vị trí tách','Khung hai vòng']},
 '12-22':{1:['Dạng ion','Khung cấu tạo','Nhóm ion hoá'],2:['Dạng ion','Khung cấu tạo','Nhóm ion hoá']},
 '10-15':{1:['Mô hình','Cấu tạo','Lewis']},
 '10-29':{2:['Electron','Lewis','Cấu tạo','Cầu–que']},
 '11-26':{1:['Cầu–que','Cấu tạo','Đặc khít'],2:['Cầu–que','Khung C','Đặc khít']},
 '12-26':{1:['Đoạn PE','Mắt xích','Khung C']},
 '12-27':{1:['Hai mạch','Cầu nối'],2:['Hai mạch','Cầu nối']},
 '12-31':{1:['Ô mạng','Đặc khít'],2:['Mạng và e','Ẩn khung']},
 '12-39':{1:['Cả mẫu','Khung mạng','Đặc khít','Cắt lớp','Tách lớp']},
 '12-50':{1:['Cầu–que','Đa diện'],2:['Cầu–que','Hai hướng Pt–Cl','Đo góc']}
};
export function cheDo(code,i,s){
 if(!code.startsWith('CHEM')||s.t!==1||s.dau==null)return [];
 if((code==='CHEM12-31'&&i===1&&s.v)||(code==='CHEM12-27'&&!s.chon))return [];
 return day[code.slice(4)]?.[i]||[];
}
export function daDien(c){
 const tam=c.hat[0],ds=c.hat.filter(h=>h!==tam&&h.el!=='H');
 c.canhKhoi=[];
 c.ghim=[tam.id];
 for(const [k,p] of ds.entries())for(const q of ds.slice(k+1)){
   const d=Math.hypot(...p.p.map((v,i)=>v-q.p[i]));
   if(d<4)c.canhKhoi.push([p.id,q.id]);
 }
 c.chu+=' · nét đứt là cạnh hình học';
}
function congThuc(c,lewis){
 // Liên kết dùng nét, các cặp e chưa liên kết đặt ở phía ngoài N hoặc O.
 const ngang=c.hat.length>2;
 const [a,b]=c.hat;
 const p=ngang?c.hat.length===3?(a.el==='O'?[[0,.6],[-1.25,-.6],[1.25,-.6]]:[[0,0],[-1.8,0],[1.8,0]]):
   [[-.91,0],[.91,0],...(c.hat.length===4?[[-2.35,0],[2.35,0]]:[[-1.8,1.15],[-1.8,-1.15],[1.8,1.15],[1.8,-1.15]])]:
   [[-.94,0],[.94,0]];
 c.hat=c.hat.map((h,j)=>({...h,p:[...p[j],0],r:.34}));
 c.may={yaw:0,pitch:0};c.nghieng=0;c.phang=true;
 c.vung=[];c.e=[];c.ghim=[];c.goc=[];
 c.ghi=c.hat.map(h=>({p:h.p,s:h.el}));
 if(!c.lien.length)c.lien=[{a:a.id,b:b.id,kieu:({H:'don',O:'doi',N:'ba'})[a.el]}];
 if(lewis)for(const h of c.hat){
   if(!['N','O'].includes(h.el))continue;
   const [x,y]=h.p,dir=Math.sign(x);
   const gocs=h.el==='N'?[dir<0?Math.PI:0]:dir?[0,1].map(j=>(dir<0?Math.PI:0)+(j?1:-1)*.68):[.94,Math.PI-.94];
   for(const g of gocs)for(const delta of [-.21,.21])
     c.e.push({p:[x+.64*Math.cos(g+delta),y+.64*Math.sin(g+delta),0],id:'rieng'+c.e.length});
 }
 c.chu=lewis?'Lewis · mỗi nét là một cặp e chung, chấm là e riêng':'Công thức cấu tạo · đếm các nét nối';
}
export function bieuDien(model,ten,code,s){
 if(!ten)return model;
 const c={...model,ghi:[...model.ghi],hat:model.hat.map(h=>({...h,p:[...h.p]})),lien:[...model.lien]};
 const loc=f=>{
   c.hat=c.hat.filter(f);
   const ids=new Set(c.hat.map(h=>h.id));
   c.lien=c.lien.filter(l=>ids.has(l.a)&&ids.has(l.b));c.ghim=[];
 };
 delete c.soDong;
 switch(ten){
 case 'Hạt nhân':
   c.e=[];c.vong=[];c.kieu='cau_que';c.chu='Hạt nhân · + là proton, n là neutron';break;
 case 'Lớp electron':
   loc(h=>h.id==='h0');c.hat[0].r=.34;c.ghi=[];c.chu='Lớp electron · hạt nhân thu gọn';break;
 case 'Một phân tử':
   loc(h=>['h0','h1','h2'].includes(h.id));c.goc=c.goc.slice(0,1);
   c.chu=(s.chon?'H₂S':'H₂O')+' · kiểm tra hai liên kết với H sau khi sôi';break;
 case 'Ion nitrate':
   loc(h=>h.p[1]>0);c.ghi=c.ghi.filter(g=>g.p[1]>0);c.ghim=c.hat.filter(h=>h.el==='N').map(h=>h.id);
   c.chu='NO₃⁻ · một cách viết cộng hưởng';break;
 case 'Vị trí tách':
   loc(h=>['G0','F0','og','ow'].includes(h.id)||model.lien.some(l=>[l.a,l.b].includes(h.id)&&[l.a,l.b].some(x=>x==='ow'||x==='og')));
   c.ghim=['og','ow'];c.chu='Hai nhóm –OH · chỉ hiện vùng tách';break;
 case 'Khung hai vòng':
   loc(h=>/^[GF]/.test(h.id));c.chu='Vòng sáu và vòng năm · lược nhóm ngoài vòng';break;
 case 'Khung cấu tạo':
   c.ghi=[];c.chu='Khung liên kết · ẩn H và điện tích';break;
 case 'Nhóm ion hoá':
   c.ghim=c.hat.filter(h=>['O','N'].includes(h.el)).map(h=>h.id);
   for(const h of c.hat)if(h.el==='C')h.r*=.6;
   c.chu='Theo nhóm amino và carboxyl · '+model.chu;break;
 case 'Đo góc':
   c.ghim=[c.hat[0].id];c.chu='Chạm hai phối tử để đo góc tại Pt';break;
 case 'Cấu tạo':
   if(code==='CHEM11-26'){
     c.chu=s.chon?'C₄H₁₀ · CH₃–CH(CH₃)–CH₃':'C₄H₁₀ · CH₃–CH₂–CH₂–CH₃';
     loc(h=>h.el==='C');
     c.hat.forEach((h,j)=>{
       h.p=s.chon?[[-1.65,-.65,0],[0,-.65,0],[1.65,-.65,0],[0,1,0]][j]:[(j-1.5)*1.5,0,0];
       h.r=.36;
     });
     c.ghi=c.hat.map(h=>({p:h.p,s:['','CH₃','CH₂','CH'][c.lien.filter(l=>l.a===h.id||l.b===h.id).length]}));
     c.may={yaw:0,pitch:0};c.nghieng=0;c.phang=true;
   }else congThuc(c,false);
   break;
 case 'Lewis':congThuc(c,true);break;
 case 'Cầu–que':
   c.e=[];c.lien=[{a:c.hat[0].id,b:c.hat[1].id,kieu:['don','doi','ba'][s.chon]}];
   c.chu=['H–H','O=O','N≡N'][s.chon]+' · hai nguyên tử liên kết';break;
 case 'Đặc khít':
   c.kieu='cau_dac';c.lien=[];c.ghim=[];
   for(const h of c.hat)h.r=code==='CHEM12-31'?[1.8*Math.sqrt(3)/2,1.8/Math.SQRT2,1.225][s.chon]:
     ({C:code==='CHEM12-39'?.27:.78,H:.48,F:.78,Cl:.88,Br:.95,I:1.02,Au:.66,Cu:.59,Fe:.66})[h.el];
   c.chu='Đặc khít · bán kính minh họa';break;
 case 'Khung C':loc(h=>h.el==='C');c.chu='Khung carbon · ẩn H';break;
 case 'Mắt xích':{
   const ds=c.hat.filter(h=>h.el==='C'),j=2*Math.floor(ds.length/4);
   const cap=ds.slice(j,j+2).map(h=>h.id);
   const giu=c.lien.filter(l=>cap.includes(l.a)||cap.includes(l.b)).flatMap(l=>[l.a,l.b]);
   loc(h=>cap.includes(h.id)||h.el==='H'&&giu.includes(h.id));
   c.cheo=false;c.nghieng=0;c.may={yaw:87,pitch:18};
   c.chu='–CH₂–CH₂– · hai đầu nối tiếp trong mạch';break;
 }
 case 'Cầu nối':
   c.ghim=c.hat.filter(h=>h.el==='S').map(h=>h.id);
   for(const h of c.hat)if(h.el==='C')h.r*=.58;
   c.chu='Theo các cầu –S–S– giữa hai mạch';break;
 case 'Ẩn khung':c.lien=[];break;
 case 'Khung mạng':
   for(const h of c.hat)if(h.el!=='C')h.r=.35;
   for(let j=0;j<32;j++)for(const k of [1,4,16]){
     if(j+k>=32||k===1&&j%4===3||k===4&&j%16>=12)continue;
     c.lien.push({a:c.hat[j].id,b:c.hat[j+k].id,kieu:'mang',w:.024});
   }
   c.chu='Lưới quy ước · đường nối chỉ vị trí nút';break;
 case 'Cắt lớp':loc(h=>h.p[2]<1);c.chu='Đã bỏ lớp phía trước';break;
 case 'Tách lớp':
   for(const h of c.hat)h.p[0]+=8*(h.p[2]-.66);
   c.may={yaw:0,pitch:0};c.nghieng=0;c.chu='Tách hai lớp để soi vị trí hạt';break;
 case 'Đa diện':daDien(c);break;
 case 'Hai hướng Pt–Cl':
   c.ghim=c.goc[0].slice(0,3);
   for(const h of c.hat)if(h.el==='N'||h.el==='H')h.r*=.45;
   c.may={yaw:0,pitch:0};c.nghieng=0;
   c.chu=s.xong?model.chu:'So hai hướng từ Pt tới Cl';
   if(s.xong)c.ghi.push({p:[.91,.88,0],s:c.goc[0][3]+'°',r:.3});
   break;
 default:return model;
 }
 return c;
}
