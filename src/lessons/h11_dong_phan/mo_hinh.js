import {capMau,canh,hat,lien,cong,e,em,noi,so,tron} from '../../kit/hat/bai/canh.js';
import {alkane,dangCay} from '../../kit/hat/bai/mach.js';
export function ve(i,s){
  const t=em(s.t),nhanh=i===3||i===1&&s.chon===1;
  const c=canh(-16+18*t+(i===2?155*t:0),22);
  alkane(c,4,nhanh);
  c.nghieng=nhanh?0:1.10;
  const ref=canh();alkane(ref,4);
  if(i===3){
    ref.may={yaw:-38+24*t,pitch:18};
    return {...capMau(ref,c,['Butane','Isobutane'],'C₄H₁₀ · so hình dạng mạch'),dungMau:true};
  }
  const trung=dangCay(ref)===dangCay(c);
  const n=c.lien.filter(x=>x.b==='h1'||x.a==='h1').filter(l=>c.hat.find(x=>x.id===(l.b==='h1'?l.a:l.b)).el==='C').length;
  if(i===1){
    const gap=.85*(1-t);const tail=c.hat[3];
    const d=tail.p.map((v,j)=>v-c.hat[nhanh?1:2].p[j]);
    for(const h of c.hat)if(h===tail||c.lien.some(l=>l.a===tail.id&&l.b===h.id))h.p=cong(h.p,d.map(x=>x*gap));
    if(t<.82)c.lien=c.lien.filter(l=>l.b!==tail.id);
  }
  c.chu='C₄H₁₀ · '+(t<.85?'Theo dõi khung carbon':s.kiem?(trung?'Trùng mạch thẳng':'Khác mạch thẳng'):'C thứ hai kề '+n+' C');
  return c;
}
