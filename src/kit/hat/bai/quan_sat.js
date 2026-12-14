import {theoDoi} from './theo_doi.js';
import {ganSoDo,em} from './canh.js';
import {goc} from '../du_lieu.js';
import {gocHaiHe} from './he_pi.js';
import {doDay} from './banh_xe.js';

// Mỗi dấu bám mã hạt, không phụ thuộc thứ tự vẽ hoặc tư thế máy.
export function quanSat(code,i,s,c){
 if(s.dau==null&&!s.kiem){if(c.hePi)c.chu='N₂ · Dự đoán trước khi xoay';return c}
 const k=s.chon, id=code.slice(4), t=s.t;
 const hat=x=>c.hat.find(h=>h.id===x);
 const gan=x=>c.lien.flatMap(l=>l.a===x?[l.b]:l.b===x?[l.a]:[]);
 const dau=(...ids)=>{c.ghim=ids};
 const ghiDo=(key,nhip,ten,moc,hienTai,donVi,le=0,nguon='mo_hinh')=>{
   const d=theoDoi({id:key,ten,moc,hienTai,donVi,le,nguon,nhip});
   ganSoDo(c,d,[]);return d;
 };
 switch(id){
 case '10-01':
   if(i===1){
     dau('n2');
     ghiDo('Li',k===0?'⁶Li':k===1?'⁷Li':'⁷Li⁺','Lớp vỏ',3,c.e.length,' e');
     c.chu+=' · '+(c.hat.length-3)+' n · 3 p'+(s.kiem?(k===2?' · 1s²':' · 1s² 2s¹'):'');
     delete c.soDong;
   }else if(i===0||i===3){
     const p=i===3?s.v:7.59*(1-em(t))+2.6*em(t);
     const mass=x=>6.0151*x/100+7.016*(1-x/100);
     c.theoDoi=theoDoi({id:'Li',ten:'Trung bình',moc:mass(7.59),hienTai:mass(p),donVi:' u',le:3,nguon:'6,0151 · 7,0160',nhip:'Mẫu thử'});
   }
   break;
 case '10-15':{
   if(c.hePi){
     c.gocPi=gocHaiHe(c);
     c.chu=s.kiem?'N≡N · 1σ + 2π · Hai mặt phẳng tạo góc '+c.gocPi+'°':
       s.t===0?'N₂ · Quan sát hai hệ π':s.t<.94?'So hai cặp vùng cùng màu':'N₂ · So hướng tím và cam';
     break;
   }
   const l=i===3?c.lien[[1,0,2][Math.min(2,Math.floor(t*3))]]:
     c.lien.find(x=>s.dem.includes(x.a)&&s.dem.includes(x.b))||c.lien.at(-1);
   if(l)dau(l.a,l.b);
   if(!s.kiem){
     const loai=l?[hat(l.a).el,hat(l.b).el].join('–'):'Đợi ghép';
     const thuy=!l||!c.vung.length?0:l.kieu==='ba'?4:l.kieu==='doi'?2:0;
     ghiDo('truc',loai,'Vùng bên',0,thuy,' thuỳ');
     if(!c.vung.length)c.chu=loai+' · Lần theo từng trục nối';
   }
   break;
 }
 case '10-16':
   if(i===1||i===0){
     dau('h0','h1','h2');
     const sl=c.lien.filter(l=>l.kieu==='hydro').length;
     ghiDo('cum',c.chu,'Nét đứt',k&&i===1?0:6,sl,' nét');
   }else if(i===3){
     dau('0-h0','1-h0');
     const n=c.hat.filter(h=>h.nhom===0&&h.el==='O').length;
     ghiDo('bang','So khoảng trống','Mỗi mẫu',n,n,' H₂O');
   }
   break;
 case '10-29':
   if(i===1||i===3){
     const es=c.e.filter(e=>e.chuyen);
     dau(...es.map(e=>e.id));
     ghiDo('e','Chấm cam','Đã tới Cl',0,es.filter(e=>c.hat.some(h=>h.el==='Cl'&&Math.hypot(...h.p.map((v,j)=>v-e.p[j]))<=.860001)).length,' e');
     if(t===1)c.chu+=i===1?' · Na⁺  Cl⁻':' · Mg²⁺  2Cl⁻';
   }
   break;
 case '11-13':{
   const n=c.hat.find(h=>h.el==='N'&&(i!==3&&!(i===2&&t>.55)||h.p[1]>0));dau(n.id);
   const o=gan(n.id).filter(x=>hat(x).el==='O').length;
   ghiDo(n.id,c.chu,'N đánh dấu kề',i===2?2:i===3?3:0,o,' O');
   break;
 }
 case '11-26':{
   const x=i===3?'1-h1':'h1',y=gan(x).filter(j=>hat(j).el==='C');
   dau(x,...y);
   if(!s.kiem)ghiDo(x,i===3?'Isobutane':'Khung carbon','C đánh dấu kề',i===1?2:y.length,y.length,' C');
   break;
 }
 case '12-14':
   if(i===1||i===3){
     const water=c.hat.slice(-3);
     dau('og',...water.map(h=>h.id));
     const u=gan('og').filter(x=>hat(x).el==='C').length;
     ghiDo('og',c.chu,'O cầu nối với',2,u,' C');
   }
   break;
 case '12-22':{
   const j=i===1?k:i>=2?1:0,v=c.dien.ds[j];
   c.theoDoi=theoDoi({id:v.name,ten:'Chiều',moc:0,hienTai:Math.sign(v.x),donVi:' chiều',nguon:'pH và pI',nhip:c.dien.doi?'Đảo cực':'Ban đầu'});
   const duoi=t===0?'Vạch đầu':!v.x?'Gần mốc':v.x>0?'Sang phải →':'← Sang trái';
   c.chu+=' · '+duoi;
   if(c.soDong)c.soDong.chu=c.chu;
   break;
 }
 case '12-26':
   if(i===2){
     dau('o2','h2','h3');
     ghiDo('o2',t>.78?'Tạo amide':'Nhóm –OH','O gắn',1,gan('o2').filter(x=>hat(x).el==='H').length,' H');
   }else{
     const cs=c.hat.filter(h=>h.el==='C');
     const n=cs.length/2, j=2*Math.floor(n/2);
     dau(cs[j].id,cs[j+1].id);
     const soNoi=cs.filter((h,j)=>j%2&&cs[j+1]&&gan(h.id).includes(cs[j+1].id)).length;
     ghiDo('PE',c.chu,'Chỗ nối mới',0,soNoi,' chỗ');
   }
   break;
 case '12-27':
   if(i===3){
     const d=doDay(t);ganSoDo(c,{...d,ten:'Độ dày minh hoạ'},['100']);
     dau(...c.hat.filter(h=>h.el==='S').map(h=>h.id));
   }
   break;
 case '12-31':
   if(i===1){
     if(c.lanCan)break;
     const x=hat(s.dem.at(-1))||c.hat.at(-1);
     dau(x.id);
     ghiDo(x.id,s.v?'Lát cắt':'Cả ô','Phần của hạt',0,x.phan,' hạt',3);
     c.chu=(s.v?'Lát cắt':'Cả ô')+' · '+x.ten+(s.kiem?' · Cả ô '+[2,4,6][k]:'');
     c.soDong={chu:c.chu,canKiem:x.ten+' '+(s.kiem?[2,4,6][k]:'')};
   }
   break;
 case '12-39':
   if(i===1&&k===2)dau(c.hat.find(h=>h.el==='C').id);
   if(i===3)ghiDo('Au','Mẫu Au–Cu','Au',0,c.hat.filter(h=>h.el==='Au').length,' / '+c.hat.length+' nút');
   break;
 case '12-50':
   if(i>=2){
     const [a,b,d]=c.goc[0];dau(a,b,d);
     const v=goc(hat(a).p,hat(b).p,hat(d).p);
     ghiDo('Cl-Pt-Cl',i===3||k?'trans':'cis','Cl–Pt–Cl',v,v,'°');
     if(i===2&&!s.kiem)c.chu=(k?'trans':'cis')+' · So hai hướng Pt–Cl';
   }else if(i===1)dau(c.hat[0].id,...gan(c.hat[0].id));
   break;
 }
 return c;
}
