import {em,so} from './canh.js';
import {wheel,doThi} from './banh_xe.js';

// Tách số nội suy khỏi dữ kiện cố định khi gửi nhãn SVG cho H5.
export function nhanNguon(id,s){
 const u=em(s.t),v=s.v;
 switch(id){
  case '10-01':return {moc:'6,0151 7,0160 6,990 0 10',dong:[(6.0151*v/100+7.016*(1-v/100)).toFixed(3).replace('.',',')+' u',so(v,2)+'% ⁶Li']};
  case '11-13':return {moc:'1 10 000',dong:[so(u,2)+' mm mưa',Math.round(u*10000).toLocaleString('fr-FR')+' L']};
  case '12-14':return {moc:'1 80 342 18',dong:['Còn '+Math.round(1000-800*u)+' g     ·     Đã dùng '+Math.round(800*u)+' g','Nước tham gia  ≈  '+so(800*u*18/342)+' g']};
  case '12-27':return {moc:'55 100 70',dong:[]};
  default:return {moc:'',dong:[]};
 }
}
const denXi=new URL('../../../../assets/flat/vat_den_xi.webp',import.meta.url).href;
const mau={C:'#414b5b',Cl:'#159951',Mg:'#9973de',Pt:'#767f90',N:'#445be1',H:'#a0afc3',Au:'#df9919',Cu:'#b75432'};
const chu=(x,y,s,n=26,color='#223456')=>`<text x="${x}" y="${y}" font-size="${n}" font-weight="600" fill="${color}" text-anchor="middle">${s}</text>`;
const vien=(x,y,w,h,color,r=10)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`;
const net=(x,y,u,v,color='#697c92',w=6,d='')=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${d||'none'}"/>`;
const tron=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const lap=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
function cau(x,y,el,s=el,r=34){
 return tron(x,y,r,mau[el])+tron(x,y,r,'url(#h13-bong)')+chu(x,y+8,s,23,'white');
}
const tim='#5345d9',cam='#c35c1d',xanh='#127869';
const ve={
 '10-01':({v,t})=>{
   const m=6.0151*v/100+7.016*(1-v/100);
   return lap(2,j=>{
     const x=250+j*400,p=j?v:7.59;
     return chu(x,75,j?'Mẫu thử B':'Lô A')+vien(x-153,109,306,180,'#e6e8f5',17)+
       chu(x,183,j?(t<.5?'Đang cân…':m.toFixed(3).replace('.',',')+' u'):'6,940 u',40,tim)+
       chu(x,247,j&&t<.5?'Chờ đối chiếu':so(p,2)+'% ⁶Li')+vien(x-143,314,286,18,'#d9dfec')+vien(x-143,314,p*28.6*(j?em(2*t):1),18,tim);
   })+chu(450,402,t?'Mục tiêu của lô B  ·  6,990 u':'Thang ⁶Li từ 0 đến 10%',27);
 },
 '10-15':({c,t,s})=>{
   // Giữ đủ các liên kết khi rà từng đoạn. Màu biểu thị loại que trong bộ lắp.
   const x={h2:108,h0:331,h1:569,h3:792},y=229;
   const lop=s.xong&&t===1,bat=s.dau!=null;
   const j=Math.min(2,Math.floor(t*3)),tien=em((3*t-j)*1.4);
   const doan=[['h2','h0'],['h0','h1'],['h1','h3']];
   const nen=vien(0,0,900,460,'#f5f7fc',12)+vien(22,20,856,420,'white',20)+
     `<image href="${denXi}" x="54" y="-1" width="145" height="145"/>`+
     chu(450,73,lop?'Bản in đã sửa  ·  C₂H₂':'Bản in thử  ·  C₂H₂ có 1σ?',29)+
     net(255,118,304,118,tim,12)+chu(370,126,'Que σ',23,tim)+
     net(490,118,539,118,cam,12)+chu(606,126,'Que π',23,cam)+
     (bat&&s.doan!=null?vien(691,44,161,93,'#f6f4ff',13)+chu(772,73,'Em chọn',21,tim)+
       lap(s.doan+1,k=>net(725,88+k*16,818,88+k*16,tim,9)):'');
   const que=doan.map(([a,b],k)=>{
     const xl=x[a],xr=x[b],tam=(xl+xr)/2;
     const l=c.lien.find(l=>[l.a,l.b].includes(a)&&[l.a,l.b].includes(b));
     const thay=lop||k<j?1:k===j&&bat?tien:0;
     const dang=bat&&k===j&&!lop;
     const noi=(dy,mau)=>net(xl,y+dy,xr,y+dy,'#cfd6e3',13)+
       (thay?net(xl,y+dy,xl+(xr-xl)*thay,y+dy,mau,13)+net(xl,y+dy-3,xl+(xr-xl)*thay,y+dy-3,'#ffffff55',3):'');
     return (dang?vien(tam-87,164,174,168,'#eeeaff',16):'')+noi(0,tim)+
       (l?.kieu==='ba'?noi(-23,cam)+noi(23,cam):'')+
       chu(tam,313,lop?(k===1?'1σ + 2π':'1σ'):['H–C','C≡C','C–H'][k],24,dang?tim:'#455377');
   }).join('');
   const thieu=t===1&&s.daKiem&&s.doan+1<c.lien.length;
   const huong=lop?'Đủ bộ  ·  Duyệt bản sửa với 3σ và 2π':thieu?'Thiếu que tím. Kiểm lại cả hai đầu C–H.':t===1&&s.daKiem?'Kiểm lại dấu hiệu và lý do em đã chọn.':!bat?'Dự đoán số que tím cho cả mô hình':t===1?'Đếm que tím ở cả ba đoạn rồi kiểm tra':
     ['Kiểm đoạn H–C bên trái','Kiểm liên kết ba ở giữa','Kiểm đoạn C–H bên phải'][j];
   return nen+que+c.hat.map(h=>cau(x[h.id],y,h.el,h.el,h.el==='C'?54:38)).join('')+
     vien(54,356,792,62,lop?'#e4f8ee':t===1&&s.daKiem?'#fff0f2':'#f0efff',13)+chu(450,396,huong,26,lop?xanh:t===1&&s.daKiem?'#a52239':tim);
 },
 '10-16':({u})=>`<rect width="900" height="460" fill="#d5e9f5"/><path d="M0 150L170 35 330 160 500 97 720 172 850 75 900 115V260H0" fill="#90adbd"/>
 <path d="M90 92L170 35 249 97 160 70" fill="white"/>`+
 vien(0,193,900,267,'#327694',0)+vien(0,182,900*u,31,'#f5feff',2)+
 lap(6,i=>u*900>65+i*145?net(45+i*145,204,65+i*145,189,'#bce9f8',4):'')+
 lap(4,j=>`<g transform="translate(${124+j*183+28*u} ${326+31*Math.sin(j*3+u)})"><ellipse rx="36" ry="14" fill="#89cbd5"/><path d="M-26 0l-27 -14v28Z" fill="#89cbd5"/>${tron(20,-3,3,'#21526d')}</g>`)+
 lap(4,i=>{
   const x=120+220*i,y=245-(x<900*u?36:120),m=x<900*u?'#ffda96':'#ff9942';
   return net(x,245,x,y,m,7)+net(x,y,x-11,y+14,m,6)+net(x,y,x+11,y+14,m,6);
 })+chu(450,60,'Nhiệt truyền ra môi trường',29,'#1a3958')+
 chu(450,97,'Độ dài mũi tên chỉ để so sánh',22,'#1a3958')+chu(450,418,'Nước phía dưới',29,'white'),
 '10-29':({c,t,s})=>vien(275,25,350,77,s.xong?'#def4ef':'#f1ecff',12)+
   chu(450,74,s.xong?'Nhãn đã sửa  ·  MgCl₂':'Nhãn cần kiểm  ·  MgCl',28,s.xong?xanh:tim)+
   [0,1,2].map(j=>cau([450,740,160][j],224,j?'Cl':'Mg',j?(t>=(j===1?.5:1)?'Cl⁻':'Cl'):(t===1?'Mg²⁺':t>=.5?'Mg⁺':'Mg'),56)).join('')+
   c.e.filter(e=>e.chuyen).map(e=>tron(450+e.p[1]*146,224-e.p[0]*95,13,'#ed8a25')).join('')+
   chu(450,386,'Mỗi dấu cam là một electron được chuyển'),
 '11-13':({u})=>vien(0,0,900,460,'#dfecf4',0)+
   lap(4,i=>tron(150+i*61,92,60-i%2*12,'#7b91a7'))+
   lap(26,i=>{const x=84+i*13,y=150+((i*47+u*460)%166);return net(x,y,x-6,y+14,'#5e9ac4',4)})+
   vien(0,348,900,112,'#85ae77',0)+lap(14,i=>net(i*36,381,i*36+16,330,'#397657',7))+
   lap(3,i=>{
     const f=em((u-.18*i)/.64),x=108+132*i,y=122+228*f;
     return tron(x,y,33,'#226686')+chu(x,y+7,'NO₃⁻',20,'#fff');
   })+vien(502,61,355,320,'white',16)+chu(679,128,'Ruộng  ·  1 ha')+chu(679,193,so(u,2)+' mm mưa',30,tim)+
   chu(679,258,Math.round(u*10000).toLocaleString('fr-FR')+' L',36,tim)+chu(679,328,'1 mg NO₃⁻ mỗi lít')+(u===1?chu(679,426,'Cả ruộng  ·  10 g nitrate',25,'#102e2a'):''),
 '11-26':({t})=>chu(450,42,'Cùng áp suất',23)+lap(2,j=>{
   const x=242+j*416,bat=t>=(j?.43:.8);
   return vien(x-130,95,260,231,'#dceaf1',25)+vien(x-120,201,240,116,'#80bcd7',18)+
     (bat?lap(11,i=>tron(x-94+i*19,296-((i*43+t*480)%102),5+i%4,'#f2ffff')):'')+
     chu(x,157,bat?(t>=.8&&j?'Đã sôi trước':'Bắt đầu sôi'):'Chưa sôi',25,bat?cam:'#405575')+chu(x,371,j?'Isobutane':'Butane')+lap(4,i=>{const a=x-54+36*i,b=j&&i===3?x-18:a;return (i?net(i===3&&j?x-18:a-36,68,b,68-(j&&i===3?32:0),'#566477',4):'')+tron(b,68-(j&&i===3?32:0),11,'#46566a')});
 })+chu(450,428,'Thứ tự minh hoạ  ·  không đo thời gian',22),
 '12-14':({u})=>chu(450,70,'Sổ mẻ siro  ·  1 kg saccharose')+
   vien(90,116,720,105,'#e8e7f6',13)+vien(90,116,720*(1-.8*u),105,tim,13)+
   lap(11,i=>tron(120+i*65,182-32*Math.sin(i+u*6),5,'#ffffffab'))+chu(450,99,'Phần tím là lượng đường còn lại',21,tim)+
   net(90+720*(1-.8*u),102,90+720*(1-.8*u),229,'#283151',3)+

   chu(450,267,'Còn '+Math.round(1000-800*u)+' g     ·     Đã dùng '+Math.round(800*u)+' g')+
   chu(450,333,'Nước tham gia  ≈  '+so(800*u*18/342)+' g',27,xanh)+
   chu(450,398,'342 g saccharose + 18 g nước → 180 g mỗi đường',24),
 '12-22':({c})=>chu(450,58,'Bản điện di  ·  pH 6')+chu(210,117,'+',40,cam)+chu(790,117,'−',40,tim)+
   c.dien.ds.map(({name,x},j)=>chu(90,185+j*89,name)+vien(167,145+j*89,662,58,'#e5e9f4')+
   vien(487+x*266,149+j*89,22,50,[xanh,tim,cam][j])).join('')+
   net(498,108,498,393,'#596078',2,'6 8')+chu(498,427,'Vạch đầu',23),
 '12-26':({u})=>chu(450,69,'Màng PE  ·  280 000 g/mol')+lap(5,i=>{
   const x=96+i*146+(i-2)*17*(1-u);
   return (i&&u>.75?net(x-45-17*(1-u),215,x-31,215):'')+net(x,215,x+70,215)+
     (u<.65?net(x,199,x+70,199):'')+cau(x,215,'C','CH₂',32)+cau(x+70,215,'C','CH₂',32);
 })+(u>.75?`<path d="M366 136h-16v153h16M480 136h16v153h-16" fill="none" stroke="${tim}" stroke-width="5"/>`+chu(423,338,'28 g/mol',28,tim):'')+
   chu(450,407,'Đoạn trích  ·  hai đầu còn nối tiếp'),
 '12-31':({u})=>chu(450,52,'Lõi dây  ·  mẫu minh hoạ')+
   vien(76,238,495,28,'#6f8196',7)+vien(115,266,415,37,'#d5e1e9',9)+
   `<g transform="translate(0 ${-60*(1-em(2*u))})">`+vien(122,142,395,96,'url(#h13-dong)',0)+`<ellipse cx="516" cy="190" rx="25" ry="48" fill="#b25c38"/></g>`+
   chu(320,347,u>=.5?'Thể tích 2 cm³':'Đặt lõi dây lên cân')+vien(590,161,240,134,'#304059',18)+
   chu(710,246,u>.76?'17,8 g':'…',39,'#d6fa99')+chu(450,414,'Đối chiếu với giá trị tính từ ô FCC',23),
 '12-39':({u,c})=>`<ellipse cx="248" cy="211" rx="133" ry="103" fill="none" stroke="url(#h13-vang)" stroke-width="39"/>`+
   chu(248,222,'18K',46,'#915a16')+chu(248,396,'Cân  ·  3,75 g',30)+
   c.hat.map((h,i)=>cau(466+(i%8)*49,138+Math.floor(i/8)*52,h.el,'',19)).slice(0,Math.round(u*32)).join('')+
   chu(637,396,'Mẫu Au–Cu  ·  đếm nút',24),
 '12-50':({u,s})=>chu(450,54,'Kho học cụ  ·  kiểm hai thẻ mẫu')+lap(2,j=>{
   const x=239+j*422;
   return lap(4,i=>{const a=(i/2+(j?u:0))*Math.PI,dx=x+113*Math.cos(a),dy=227+113*Math.sin(a);
     return net(x,227,dx,dy)+cau(dx,dy,!i||i===j+1?'Cl':'N',!i||i===j+1?'Cl':'NH₃',33);
   })+cau(x,227,'Pt','Pt',41)+vien(x-111,382,222,61,j&&!s.xong?'#ffedd7':'#ddf4ef')+chu(x,422,j?(s.xong?'Đổi thành trans':'Nhãn cis ?'):'Mẫu chuẩn cis',24,j&&!s.xong?cam:xanh);
 })
};
export function doiSong(code,s,c,flat){
 const id=code.slice(4),t=s.t,u=em(t),lop=id==='12-27';
 const defs=`<defs>
 <radialGradient id="h13-bong" cx=".3" cy=".2" r=".8"><stop stop-color="#fff" stop-opacity=".48"/><stop offset=".51" stop-opacity="0"/><stop offset="1" stop-opacity=".22"/></radialGradient>
 <linearGradient id="h13-vang"><stop stop-color="#ba7513"/><stop offset=".4" stop-color="#ffe292"/><stop offset=".78" stop-color="#d39226"/><stop offset="1" stop-color="#edba47"/></linearGradient>
 <linearGradient id="h13-dong" x2="0" y2="1"><stop stop-color="#a55027"/><stop offset=".25" stop-color="#ffcc98"/><stop offset="1" stop-color="#8a3822"/></linearGradient></defs>`;
 const body=lop?wheel(t,!flat):ve[id]({t,u,c,v:s.v,s});
 return `<svg viewBox="0 0 900 460" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif">${defs}${body}</svg>`;
}
export {doThi};
