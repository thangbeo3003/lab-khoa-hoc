import {em,noi} from './canh.js';
import {goc} from '../du_lieu.js';

// Nội suy theo mã hạt trong không gian đã xoay, trước khi đưa vào bộ vẽ.
// Không ghép hai mẫu hoá học khác nhau chỉ vì chúng dùng chung số thứ tự.
export function noiCanh(a,b,t){
 if(!a||t>=1)return b;
 if(t<=0)return a;
 const u=em(t),px=noi(a.fit.px,b.fit.px,u);
 const ra=u<.5,nen=ra?a:b;
 const c={...nen,fit:{...nen.fit,px},ghi:[],vung:[],vong:[],ghim:[],e:[],canhKhoi:[],phang:false,mocTruot:null};
 const cu=new Map(a.hat.map(h=>[h.id,h])),moi=new Map(b.hat.map(h=>[h.id,h]));
 const ds=new Set([...cu.keys(),...moi.keys()]);
 c.hat=[];
 for(const id of ds){
   const l=cu.get(id),r=moi.get(id);
   const x=l||r,y=r||l;
   if(x.el!==y.el)return b;
   const p=x.p.map((v,j)=>noi(v*(l?a:b).fit.px,y.p[j]*(r?b:a).fit.px,u)/px);
   const size=noi(l?l.r*a.fit.px:0,r?r.r*b.fit.px:0,u)/px;
   c.hat.push({...y,p,r:Math.max(.002,size)});
 }
 // Nét nối chỉ theo những hạt cùng tồn tại trong biểu diễn đang hiện.
 c.lien=nen.lien;
 return c;
}
export function chonGoc(c,ids,id){
 const pt=c.hat[0].id;
 if(!c.lien.some(l=>l.a===pt&&l.b===id))return ids;
 if(ids.includes(id))return ids.filter(k=>k!==id);
 return ids.length===2?[id]:[...ids,id];
}
export function thuocGoc(c,ids,daChot=false){
 c.ghim=[c.hat[0].id,...ids];
 if(ids.length===1)c.chu='Chọn thêm một phối tử gắn trực tiếp với Pt';
 if(ids.length!==2)return;
 const [a,o,b]=[ids[0],c.hat[0].id,ids[1]].map(k=>c.hat.find(h=>h.id===k));
 const d=Math.round(goc(a.p,o.p,b.p)*10)/10;
 c.chu=a.el+'–Pt–'+b.el+' · '+(daChot?d+'° trong không gian':'So hai tia đã chọn rồi kiểm tra');
 c.doGoc={d,ids:[a.id,o.id,b.id]};
}
// Vật và mô hình là hai mức mô tả. Chỉ chuyển tiêu điểm thị giác,
// không giả lập một phép biến đổi hoá học giữa hai hình.
export function vaoCanh(el,tam,mo){
 if(!el.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 el.getAnimations?.().forEach(a=>a.cancel());
 el.animate([{opacity:.14,transform:'scale('+(mo?.88:1.1)+')',transformOrigin:tam},
   {opacity:1,transform:'scale(1)',transformOrigin:tam}],{duration:430,easing:'cubic-bezier(.2,.72,.28,1)'});
}
