import {em,so} from './canh.js';
import {wheel,doThi} from './banh_xe.js';

import {cl,nhiet,nhietDo,diemSoi,me,pH,vet,luongMua} from './thuc_hanh.js';
import {soLi,khoiLuong as mass,inKhoiLuong,khop,mucTieu} from './lithium.js';
const duong=t=>[me(t).con,me(t).glucose,me(t).glucose].map(x=>so(x,1)+' g');
const nhietKe=t=>nhietDo(nhiet(t));
const mua=t=>[so(em(t),2)+' mm',luongMua(t).toLocaleString('fr-FR')+' L'];
export function nhanNguon(id,s){
 const {t,v,so:a={}}=s;
 switch(id){
  case '10-01':return {moc:'6,0151 7,0160 6,990 0 10',dong:[inKhoiLuong(v),'Mẫu thử · '+soLi(v)+'% ⁶Li',soLi(v)+'% ⁶Li']};
  case '10-15':return {moc:'',dong:['Đã lắp '+((a.trai||0)+(a.giua||0)+(a.phai||0))+' que']};
  case '11-13':return {moc:'1 10 000',dong:[...mua(t),...mua(0)]};
  case '11-26':return {moc:'1 −0,5 −11,7',dong:[nhietKe(t)]};
  case '12-14':return {moc:'1 80 342 18',dong:[...duong(t),so(me(t).da/10,1)+'%', 'Mẫu · '+so((a.mau||0)/10,1)+'%', 'Nước tham gia · '+so(me(t).nuoc,1)+' g']};
  case '12-27':return {moc:'55 100 70',dong:[a.cham+'%',a.roi+'%']};
  default:return {moc:'',dong:[]};
 }
}
const mau={C:'#414b5b',Cl:'#159951',Mg:'#9973de',Pt:'#767f90',N:'#445be1',H:'#a0afc3',Au:'#df9919',Cu:'#b75432'};
const chu=(x,y,s,n=26,color='#223456')=>`<text x="${x}" y="${y}" font-size="${n}" font-weight="600" fill="${color}" text-anchor="middle">${s}</text>`;
const vien=(x,y,w,h,color,r=10)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`;
const net=(x,y,u,v,color='#697c92',w=6,d='')=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${d||'none'}"/>`;
const tron=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const lap=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
function cau(x,y,el,s=el,r=34){
 return tron(x,y,r,mau[el])+tron(x,y,r,'url(#h13-bong)')+chu(x,y+8,s,23,'white');
}
const lam='#2563c5',tim='#5345d9',cam='#c35c1d',xanh='#127869';
const nen=(x,y,w)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="13" fill="#33436b13"/>';
const bam=(k,html)=>'<g data-vd="'+k+'">'+html+'</g>';
const dich=(x,y,w,h)=>vien(x,y,w,h,'transparent');
const nhan=(x,y,ch,m=tim,w=220)=>vien(x-w/2,y-32,w,48,'#fff',15)+chu(x,y,ch,23,m);
const ve={
 '10-01':({v,s,khoi})=>{
   const bat=s.dau!=null,A=bat&&!s.xong&&(s.xemA||!s.thu?.length),trial=A?7.59:v,dat=bat&&!A&&khop(v);
   const khaNang=mass(trial)>mucTieu?'Cao hơn mục tiêu':'Thấp hơn mục tiêu';
   const nhanB=s.xong?'≈ 2,6% ⁶Li':!bat?'Mất nhãn':A?'7,59% ⁶Li':soLi(v)+'% ⁶Li';
   // So độ lệch với mục tiêu. Nén vùng xa để nhìn được vùng đạt trên màn hẹp.
   const phi=x=>Math.atan((mass(x)-mucTieu)*100);
   const goc=phi(trial)*180/Math.PI;
   const kim=(x,r)=>[684+r*Math.sin(phi(x)),258-r*Math.cos(phi(x))];
   const cung=(a,b,m)=>'<path d="M'+kim(a,126).join(' ')+' A126 126 0 0 1 '+kim(b,126).join(' ')+'" stroke="'+m+'" fill="none" stroke-width="16"/>';
   const lo=lap(2,j=>{
     const x=128+j*216,color=j?tim:'#207e86';
     const flask='<g transform="translate('+x+' 0)"><path d="M-52 125V160Q-81 174 -81 205V322Q-81 348 -54 348H54Q81 348 81 322V205Q81 174 52 160V125Z" fill="url(#li-glass)" stroke="#9db5c9" stroke-width="3"/>'+
       vien(-75,213,150,128,'#f6f8fb',19)+vien(-60,89,120,49,color,11)+
       lap(14,i=>net(-52+i*8,96,-52+i*8,131,'#ffffff33',3))+net(-64,193,-64,302,'#ffffff99',7)+'</g>';
     const chon=bat&&j;
     return bam(j?'loB':'loA',dich(x-94,74,188,340)+nen(x,351,92)+(khoi?'':flask)+
       '<g class="li-sticker">'+vien(x-78,204,156,100,'white',9)+vien(x-78,204,156,40,j&&dat?xanh:color,6)+
       chu(x,232,j?(s.xong?'Lô B':bat?'Thử cho B':'Lô B'):'Lô A',25,'white')+chu(x,282,j?nhanB:'7,59% ⁶Li',25,j&&dat?xanh:color)+'</g>'+
       (bat?chu(x,401,j?(s.xong?'6,990 u':'Cần 6,990 u'):'6,940 u',28,color):chu(x,401,j?'Tìm nhãn':'Mẫu đã biết',25,color))+(chon?net(x-68,421,x+68,421,color,6):''));
   });
   return '<defs><linearGradient id="li-glass"><stop stop-color="#a9c4da"/><stop offset=".23" stop-color="#fff"/><stop offset=".64" stop-color="#d2e5f7"/><stop offset="1" stop-color="#9ab6cf"/></linearGradient></defs>'+
     chu(235,50,!bat?'Hai lô lithium':s.xong?'Đã tìm được nhãn':A?'Thử dùng lại nhãn A':dat?'Đã tìm thấy tỉ lệ phù hợp':'Thử nhãn mới',27)+lo+
     (!bat?
       vien(478,42,407,382,'#e8eef8',24)+vien(490,54,383,358,'white',18)+
       chu(681,115,'Phiếu kiểm nghiệm',31)+chu(681,166,'Nguyên tử khối',24)+chu(681,197,'trung bình',24)+
       vien(520,231,322,65,'#e9f7f7',12)+chu(577,273,'Lô A',25,'#207e86')+chu(742,274,'6,940 u',31,'#207e86')+
       vien(520,311,322,65,'#efedff',12)+chu(577,353,'Lô B',25,tim)+chu(742,354,'6,990 u',31,tim):
     vien(478,42,407,382,'#1a2a47',30)+chu(681,94,'Phiếu B  ·  6,990 u',30,'white')+
     cung(10,2.8,'#91b5ef')+cung(2.4,0,'#f7ad69')+cung(2.8,2.4,'#52efbf')+
     net(684,112,684,140,'#6afcd2',4)+
     (bat?'<g class="li-kim" data-lo="'+(A?'A':'B')+'" data-goc="'+goc+'" style="transform-origin:684px 258px;transform:rotate('+goc+'deg)">'+
       net(684,258,684,144,dat?'#69ffd8':'#fff',6)+'</g>'+tron(684,258,12,'white'):'')+
     chu(562,291,'Nhẹ hơn',21,'#bfdbff')+chu(803,291,'Nặng hơn',21,'#ffd09c')+
     chu(682,352,bat?inKhoiLuong(trial):'—',43,dat?'#6afcd2':'white')+
     chu(682,395,s.xong&&v!==2.6?'Mẫu thử · '+soLi(v)+'% ⁶Li':dat?(v===2.6?'✓ Khớp với phiếu B':'✓ Gần đúng với phiếu B'):khaNang,24,dat?'#6afcd2':'#ffd09c'));
 },
 '10-15':({a,khoi,s,t})=>{
   const xs=[112,327,573,788];
   return chu(450,60,'Bộ lắp phân tử  ·  C₂H₂',30)+net(271,107,324,107,lam,12)+chu(375,114,'Que σ',21,lam)+
    net(496,107,549,107,cam,12)+chu(600,114,'Que π',21,cam)+
    lap(3,j=>{
     const k=['trai','giua','phai'][j],x=xs[j],b=xs[j+1],p=(x+b)/2;
     return bam(k,dich(x+48,162,b-x-96,190)+lap(j===1?3:1,i=>{
       const y=233+[0,-26,26][i];
       return a[k]>i?khoi?'':net(x,y,b,y,i?cam:lam,14)+net(x,y-3,b,y-3,'#ffffff66',3):net(x+58,y,b-58,y,'#abb9cb',6,'6 10');
     })+nhan(p,346,['H–C','C≡C','C–H'][j],a[k]?xanh:tim,118)+(Math.round(t*2)===j?net(p-30,371,p+30,371,tim,5):''));
    })+lap(4,j=>{
      const e=j===1||j===2?'C':'H';
      return khoi?chu(xs[j],242,e,27,'white'):cau(xs[j],233,e,e,e==='C'?57:39);
    })+chu(450,420,s.xong?'Bộ lắp hoàn chỉnh · 3σ và 2π':a.trai||a.phai||a.giua?'Đã lắp '+((a.trai||0)+(a.giua||0)+(a.phai||0))+' que':'Một lần chạm lắp một que',24);
 },
 '10-16':({u,a})=>`<rect width="900" height="460" fill="#d5e9f5"/><path d="M0 150L170 35 330 160 500 97 720 172 850 75 900 115V260H0" fill="#90adbd"/>
 <path d="M90 92L170 35 249 97 160 70" fill="white"/>`+
 vien(0,193,900,267,'#327694',0)+vien(0,182,900*u,31,'#f5feff',2)+
 lap(6,i=>u*900>65+i*145?net(45+i*145,204,65+i*145,189,'#bce9f8',4):'')+
 lap(4,j=>`<g transform="translate(${124+j*183+28*u} ${326+31*Math.sin(j*3+u)})"><ellipse rx="36" ry="14" fill="#89cbd5"/><path d="M-26 0l-27 -14v28Z" fill="#89cbd5"/>${tron(20,-3,3,'#21526d')}</g>`)+
 lap(4,i=>{
   const x=100+220*i,y=245-(x<=900*u?36:120),m=x<=900*u?'#ffda96':'#ff9942';
   return net(x,245,x,y,m,7)+net(x,y,x-11,y+14,m,6)+net(x,y,x+11,y+14,m,6);
 })+chu(450,60,'Nhiệt truyền ra môi trường',29,'#1a3958')+
 chu(450,97,'Độ dài mũi tên chỉ để so sánh',22,'#1a3958')+chu(450,418,'Nước phía dưới',29,'white')+
 bam(u>=.6?'bang':'ho',net(540,110,540,276,'white',2,'4 6')+dich(475,100,130,182)+nhan(540,300,'Vạch đo',tim,134))+
 (a.ho!=null?nhan(126,418,'✓ Nước',xanh,135):'')+(a.bang!=null?nhan(766,418,'✓ Băng',xanh,135):''),
 '10-29':({a,t,khoi})=>{
   const u=a.tha?em(t*2):0,d=a.khuay?em(t*2-1):0;
   return chu(450,48,'Muối ăn  ·  NaCl')+nen(415,405,224)+
    (khoi?'':vien(220,152,390,240,'#9edef599',23)+
      lap(22,i=>vien(262+i*13+20*Math.sin(i),78+u*(274+i%4*6),14*(1-d),14*(1-d),'#b4c8d9',2)+vien(263+i*13+20*Math.sin(i),79+u*(274+i%4*6),11*(1-d),11*(1-d),'white',2))+
      net(515+Math.sin(24*d)*62,81,431+Math.sin(24*d)*94,334,'#8696aa',19))+
    '<path d="M210 104l12 267q0 23 25 23h337q24 0 24-23l12-267" stroke="#84a5c2" stroke-width="6" fill="#e4f7fc21"/>'+
    lap(6,i=>net(235,161+39*i,255+13*(i%2),161+39*i,'#618bac',3))+
    bam(!a.tha?'tha':!a.khuay?'khuay':'doc',dich(210,80,404,315))+
    bam('doc',vien(663,165,178,134,'white',16)+chu(752,206,'Phiếu mẫu',21)+
      chu(752,259,a.doc?'Na⁺   Cl⁻':'—',29,xanh))+
    chu(420,443,d===1?'Dung dịch trong':u===1?'Còn tinh thể':'Cốc nước',23);
 },
 '11-13':({a,t})=>{
   const p=a.hung?t:0,u=em(p);
   return vien(0,0,900,460,'#dfecf4',0)+lap(5,i=>tron(99+i*74,85,59-i%2*17,'#8399af'))+
    (p>0&&p<1?lap(34,i=>{const x=65+i*12,y=145+(i*41+p*810)%188;return net(x,y,x-5,y+14,'#599bc3',4)}):'')+
    vien(0,347,900,113,'#8eb879',0)+lap(14,i=>net(i*36,381,i*36+16,330,'#397657',8))+
    (a.hung?bam('doc',vien(198,173,86,210,'#ffffffab',6)+vien(204,373-u*182,74,182*u,'#4099d1',2)+
      lap(10,i=>net(203,193+i*18,224,193+i*18,'#3d5976',3))+
      '<path d="M179 158h125l-34 38h-55Z" fill="#8197ad"/>') :bam('hung',nhan(235,272,'+ Đặt ống đo')))+
    nhan(241,428,mua(p)[0],'#17567e',158)+
    bam('phanTich',vien(490,50,367,351,'white',20)+chu(673,109,'Thửa ruộng  ·  1 ha')+chu(673,177,a.doc?mua(1)[1]:'Chờ đọc ống',32,tim)+
      net(535,212,810,212,'#d6ddeb',3)+chu(673,265,'Phiếu phân tích',22)+
      chu(673,315,a.phanTich?'1 mg NO₃⁻ mỗi lít':'—',25)+chu(673,368,a.phanTich?'Cả ruộng  ·  10 g NO₃⁻':'',26,xanh));
 },
 '11-26':({t,a,khoi})=>nhan(450,44,nhietKe(t),cam,168)+lap(2,j=>{
   const x=237+j*426,bat=nhiet(t)>=diemSoi[j],k=j?'iso':'but';
   return bam(k,nen(x,337,148)+(khoi?dich(x-132,94,264,235):vien(x-132,94,264,235,'#d4e4ef',26)+vien(x-121,201,242,118,'#63accf',20)+
     (bat?lap(12,i=>tron(x-100+i*18,300-(i*43+t*460)%96,5+i%4,'#f2ffff')):''))+
     chu(x,156,bat?'Có bọt':'Chưa sôi',25,bat?cam:'#405575')+chu(x,383,j?'Isobutane':'Butane')+
     lap(4,i=>{const b=x-54+36*(j&&i===3?1:i),y=j&&i===3?32:65;
       return (i?net(j&&i===3?b:b-36,65,b,y,'#566477',4):'')+tron(b,y,11,'#46566a')})+
     (a[k]!=null?chu(x,427,nhietDo(a[k]),25,xanh):''));
 })+chu(450,424,'1 atm',23),
 '12-14':({t,a,khoi})=>{
   const {da,con,nuoc,glucose}=me(t),x=248+85*Math.sin(25*t),gam=duong(t);
   return chu(450,51,'Mẻ siro  ·  1 kg saccharose ban đầu',28)+nen(247,381,176)+
    bam('mau',khoi?dich(80,86,350,300):vien(77,152,344,216,'#a2b2c8',37)+vien(89,174,320,180,'#e4a13a',35)+
     net(x,99,x,296,'#697690',18)+net(x-44,293,x+44,293,'#465364',18)+lap(12,i=>tron(114+i*24,220+21*Math.sin(i+t*19),5,'#ffe18a')))+
    nhan(244,423,a.mau?'Mẫu · '+so((a.mau||0)/10,1)+'%':'Chưa lấy mẫu',xanh)+
    vien(470,89,396,289,'#ffffff',19)+chu(670,133,'Thuỷ phân',22)+chu(670,176,so(da/10,1)+'%',34,tim)+
    lap(3,j=>chu(570,218+55*j,['Saccharose','Glucose','Fructose'][j],21)+chu(778,218+55*j,gam[j],22)+
     vien(510,230+55*j,320,9,'#edf1f9')+vien(510,230+55*j,[con,glucose,glucose][j]*.32,9,[tim,cam,xanh][j]))+
    chu(665,424,'Nước tham gia · '+so(nuoc,1)+' g',22);
 },
 '12-22':({c,a,s})=>bam('ph',nhan(450,54,'Điện di  ·  pH '+pH(s)))+
   bam('doi',chu(209,121,c.dien.cuc.dau[0],44,cam)+chu(790,121,c.dien.cuc.dau[1],44,tim))+
   c.dien.ds.map(({name,x},j)=>bam(j===1?'lys':'',chu(93,185+j*89,name)+vien(167,145+j*89,662,58,'#dce5f1')+
    vien(487+x*266,149+j*89,22,50,[xanh,tim,cam][j])+(j===1&&a.lys?chu(538+x*266,185+j*89,'✓',24,xanh):''))).join('')+
   net(498,108,498,393,'#596078',2,'6 8')+chu(498,427,'Vạch đầu',23),
 '12-26':({u,t,a,khoi})=>chu(450,51,'Màng PE  ·  Đơn hàng 280 000 g/mol',28)+
   (khoi?'':'<path d="M58 98H234L179 211H114Z" fill="#8799b2"/>'+vien(61,197,241,89,'#465c77',13)+
   vien(295,226,411,22,'#91caca',3)+tron(696,238,58+44*u,'#82b4c1')+tron(696,238,28,'#fff'))+
   lap(15,i=>tron(93+i*7,107+(t*230+17*i)%59,6,'#e6fcff'))+
   lap(5,i=>net(315+(i*47+t*280)%234,237,327+(i*47+t*280)%234,237,'#eefeff',4))+
   lap(2,i=>{const k=i?'B':'A',x=244+i*412;
     return bam(k,vien(x-175,354,350,69,a.cuon===i?'#d8f4ed':'white',17)+
       chu(x,397,(a.chon===i?'✓ ':'')+'Cuộn '+k+'  ·  '+(a[k]?(i?'280 000':'140 000')+' g/mol':'Quét'),23,a.cuon===i?xanh:tim))}),
 '12-31':({a,t,khoi})=>{
   const d=a.dao?-1:1,on=a.dong;
   return net(164,137,306,137)+net(398,137,523,137)+net(659,137,740,137)+net(740,137,740,346)+net(164,137,164,176)+net(164,304,164,346)+
     vien(154,336,596,20,'url(#h13-dong)',9)+
     bam('khoa',dich(282,39,139,130)+tron(306,137,11,tim)+tron(398,137,11,tim)+net(306,137,398,on?137:79,tim,11))+
     (khoi?'':tron(591,126,67,on?'#ffe199':'#e4eef8')+vien(555,184,72,26,'#8c9db3')+vien(116,176,96,126,'#364661',11)+vien(116,a.dao?264:176,96,38,'#df9a45'))+
     bam('dao',dich(112,163,104,153)+chu(164,211,d===1?'+':'−',32,'white')+chu(164,282,d===1?'−':'+',32,'white'))+
     (on?tron(591,127,109,'url(#vd-sang)'):'')+net(523,137,569,154,'#665937',4)+net(614,108,659,137,'#665937',4)+
     net(569,154,581,109,'#7c6c4d',4)+net(581,109,600,149,on?'white':'#7c6c4d',5)+net(600,149,614,108,'#7c6c4d',4)+
     bam('doc',dich(194,315,511,119)+lap(10,i=>tron(177+(i*55+(on?(d===1?t:1-t)*550:0))%550,346,7,'#ffdf8e'))+
     chu(450,411,on?(d===1?'Electron  →':'←  Electron'):'Lõi dây đồng',26,tim));
 },
 '12-39':({s,a,khoi,t})=>nhan(450,43,a.manh?'Lực lớn':'Lực nhỏ')+
   lap(2,j=>{
     const x=233+j*434,h=a.ep?vet(s,!!j):0,y=a.ep?147+125*(em(t/.27)-em((t-.58)/.36))+h*(1-em((t-.58)/.36)):147;
     return bam(!a.ep?'ep':'doc',nen(x,351,176)+(khoi?dich(x-170,72,340,275):
       '<path d="M'+(x-155)+' 272h110q45 '+(h*2)+' 90 0h110v68h-310Z" fill="url(#h13-vang)"/>'+
       vien(x-33,y-104,66,78,'#92a3b9',5)+
       '<path d="M'+(x-33)+' '+(y-29)+'h66l-33 29Z" fill="#425779"/>')+
       (khoi&&h>0?'<ellipse cx="'+x+'" cy="268" rx="'+h*1.6+'" ry="'+h*.37+'" fill="#633b1d99"/>':'')+
       (a.au&&t>=.95?net(x-105,272,x+105,272,'#344467',3,'5 8')+net(x,272,x,272+h,tim,6):'')+
       chu(x,391,j?'Hợp kim Au–Cu':'Vàng nguyên chất',27)+
       (a.au?net(x-91,418,x-91+7*(j?a.hop:a.au),418,tim,12):''));
   })+chu(450,451,'Độ sâu tương đối · minh hoạ',21),
 '12-50':({u,a,khoi})=>chu(450,46,'Kho học cụ  ·  Cl–Pt–Cl')+lap(2,j=>{
   const x=238+j*424,k=j?'trans':'cis',phi=j&&a.xoay?u*Math.PI:0;
   return bam(k,vien(x-183,65,366,307,khoi?'transparent':'#fff',22)+lap(4,i=>{
     const b=i*Math.PI/2+phi,dx=x+108*Math.cos(b),dy=217+108*Math.sin(b);
     if(khoi)return chu(dx,dy+8,cl(j,i)?'Cl':'NH₃',22,'white');
     return net(x,217,dx,dy)+cau(dx,dy,cl(j,i)?'Cl':'N',cl(j,i)?'Cl':'NH₃',32);
   })+(khoi?chu(x,225,'Pt',23,'white'):cau(x,217,'Pt','Pt',38))+(a[k]?'<path transform="translate('+x+' 217) rotate('+(phi*180/Math.PI)+')" d="M62 0A62 62 0 0 1 '+(j?'-62 0':'0 62')+'" stroke="'+tim+'" stroke-width="5" fill="none"/>'+chu(x-131,109,a[k]+'°',23,tim):''))+
   bam(j?'nhan':'cis',nhan(x,421,j?(a.nhan?'✓ trans':'Nhãn cis ?'):'Mẫu chuẩn cis',j&&!a.nhan?cam:xanh));
 })
};
export function doiSong(code,s,c,flat,khoi=false){
 const id=code.slice(4),t=s.t,u=em(t),lop=id==='12-27';
 const defs=`<defs>
 <radialGradient id="h13-bong" cx=".3" cy=".2" r=".8"><stop stop-color="#fff" stop-opacity=".48"/><stop offset=".51" stop-opacity="0"/><stop offset="1" stop-opacity=".22"/></radialGradient>
 <linearGradient id="h13-vang"><stop stop-color="#ba7513"/><stop offset=".4" stop-color="#ffe292"/><stop offset=".78" stop-color="#d39226"/><stop offset="1" stop-color="#edba47"/></linearGradient>
 <linearGradient id="h13-dong" x2="0" y2="1"><stop stop-color="#a55027"/><stop offset=".25" stop-color="#ffcc98"/><stop offset="1" stop-color="#8a3822"/></linearGradient><radialGradient id="vd-sang"><stop stop-color="#ffe17e" stop-opacity=".85"/><stop offset="1" stop-color="#ffb93d" stop-opacity="0"/></radialGradient></defs>`;
 const a=s.so||{};
 const body=lop?wheel(t,!flat)+(a.cham?nhan(97,414,a.cham+'%',xanh,115):'')+(a.roi?nhan(804,414,a.roi+'%',xanh,115):''):ve[id]({t,u,c,v:s.v,s,a,khoi});
 return `<svg viewBox="0 0 900 460" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif">${defs}${body}</svg>`;
}
export {doThi};
