import {canh,hat,lien,cong,e,em,noi,so,tron} from '../../kit/hat/bai/canh.js';
const mau=[['N₂','O₂'],['NO','NO'],['NO₂','NO₂'],['HNO₃','NO₃⁻']];
function phanTu(c,ten,x,y,t){
 const g=(a,b)=>[x+a,y+b,0],a=hat(c,ten==='O₂'?'O':'N',g(0,0));
 if(['N₂','O₂','NO'].includes(ten)){
   lien(c,a,hat(c,ten==='N₂'?'N':'O',g(1.26,0)),ten==='N₂'?'ba':'doi');return;
 }
 const n=ten==='NO₂'?2:3;
 for(let j=0;j<n;j++){
   const q=j*(n===2?2.34:2*Math.PI/3);
   const b=hat(c,'O',g(1.1*Math.cos(q),1.1*Math.sin(q)));
   lien(c,a,b,j===0&&ten!=='HNO₃'||j===1&&ten==='HNO₃'?'doi':'don');
   if(!j&&ten==='HNO₃')lien(c,b,hat(c,'H',g(1.49,.68)));
 }
}
export function ve(i,s){
 const t=em(s.t),c=canh(18*Math.sin(t*Math.PI),8),k=i===0?0:i===1?(s.chon?1:0):i===2?2:3;
 if(i===1){
   const u=s.chon?em((s.t-.28)/.42):0;
   for(const d of [-1,1]){
     const r=.72+.38*Math.sin(u*Math.PI);
     hat(c,d<0?'N':'O',[d*r,-.78,0]);hat(c,d<0?'N':'O',[d*r,.78,0]);
   }
   if(u<.33){lien(c,'h0','h1','ba');lien(c,'h2','h3','doi')}
   if(u>.65){lien(c,'h0','h2','doi');lien(c,'h1','h3','doi')}
   c.chu=u>.65?'2NO · lược electron độc thân':'N₂ + O₂ · '+(s.chon?'có tia sét':'điều kiện thường');
 }else{
   const step=i===2&&s.t>.55?3:k;
   mau[step].forEach((a,j)=>phanTu(c,a,0,(j?1:-1)*(step===3?1.9:1.2),t));
   c.chu=step===3?'HNO₃ và NO₃⁻ · hai mẫu':step===2?'2NO + O₂ → 2NO₂':'N₂ và O₂';
   if(i===2||i===3){
     // Hai mẫu tham chiếu, không biến một phân tử NO₂ cô lập thành HNO₃.
     const u=i===3?1:em((s.t-.32)/.46);
     for(const h of c.hat){
       const tren=h.p[1]>0;
       h.p[1]+=(tren?1:-1)*(.7*u-(step===3?.7:0));
     }
     if(step===3)c.ghi.push({p:[-.86,1.9,0],s:'NO₃⁻',r:.34},{p:[-1.7,-1.9,0],s:'HNO₃',r:.34});
   }
   if(!i||i===3)c.may.pitch=32*t;
 }
 return c;
}
