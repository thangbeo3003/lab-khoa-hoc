import {goc} from '../du_lieu.js';
import {em} from './canh.js';

// Mỗi hệ là một cặp vùng đối diện. Cả hai mặt phẳng cùng chứa trục hạt nhân.
export function gocHaiHe(c){
 const [o,a,b]=[0,1,2].map(i=>c.vung.find(v=>v.he===i)?.p);
 if(!o||!a||!b)return null;
 const angle=goc(a,o,b);
 return Math.round(Math.min(angle,180-angle)*100)/100;
}
export function gocNhin(t){
 const u=em((t-.42)/.52);
 return {yaw:45*(1-u),pitch:25+65*u};
}

// Chiếu vùng xen phủ quanh trục N–N. Độ sâu, tâm và hướng đều theo camera.
// Các biên chỉ minh hoạ vùng không gian, không phải mặt đẳng mật độ đã tính.
export function lopPi(c,point,px,W,H,s){
 const [a,b]=c.hat.map(h=>point(h.p));
 const [x,y]=point(c.vung[0].p),dx=b[0]-a[0],dy=b[1]-a[1];
 const d=Math.hypot(dx,dy),doc=d<.01*px;
 const xoay=Math.atan2(dy,dx)*180/Math.PI;
 const r=.275*px, dai=Math.hypot(r,d*.315);
 const cac=c.vung.filter(v=>v.he&&(!s.hePi||s.hePi===v.he)).sort((l,r)=>l.p[2]-r.p[2]);
 const to=v=>{
   const [u,w]=point(v.p);
   const color=v.he===1?'#7026c0':'#bf4a09';
   const op=v.p[2]<-.04?.79:.96;
   return `<g transform="translate(${u} ${w})">
    <ellipse rx="${dai}" ry="${r}" transform="rotate(${xoay})" fill="url(#h13-pi${v.he})" stroke="${color}" stroke-width="1.4" opacity="${op}"/>
    <text y="${r*.16}" text-anchor="middle" font-weight="700" font-size="${Math.max(13,Math.min(24,r*.57))}" fill="white" stroke="#182146" stroke-opacity=".32" stroke-width="2" paint-order="stroke">${v.he===1?'π₁':'π₂'}</text></g>`;
 };
 const pi1=c.vung.find(v=>v.he===1);
 const [u,w]=point(pi1.p);
 const huong=Math.atan2(w-y,u-x)*180/Math.PI;
 const gocVe=(huong+270)%180-90;
 const chu=s.xong&&doc&&!s.hePi&&gocHaiHe(c)===90?`<g transform="translate(${x} ${y})">
   <path transform="rotate(${gocVe})" d="M0 ${-.46*px} h${.46*px} V0" fill="none" stroke="#28375a" stroke-width="2.3"/>
   <text x="${.51*px}" y="${-.5*px}" transform="rotate(${gocVe})" font-size="${Math.max(14,Math.min(23,px*.15))}" font-weight="700" fill="#26345c">${gocHaiHe(c)}°</text></g>`:'';
 const trac=cac.map(v=>{
   const [u,w]=point(v.p),dist=Math.hypot(u-x,w-y);
   if(dist<.37*px)return '';
   const t=.36*px/dist;
   return `<path d="M${x+(u-x)*t} ${y+(w-y)*t} L${u} ${w}" stroke="${v.mau}" stroke-width="2" stroke-dasharray="4 4"/>`;
 }).join('');
 return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif">
 <defs>${[['#d6afff','#954aeb','#551894'],['#ffd292','#f27c20','#ad370b']].map(([a,b,c],j)=>`<radialGradient id="h13-pi${j+1}" cx=".34" cy=".25" r=".8">
 <stop stop-color="${a}"/><stop offset=".46" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`).join('')}</defs>
 ${trac}${cac.map(to).join('')}${chu}
 ${s.xong&&d>.96*px?`<g transform="translate(${x} ${y})"><circle r="${px*.125}" fill="#233962"/><text y="${.05*px}" font-size="${.17*px}" font-weight="bold" text-anchor="middle" fill="white">σ</text></g>`:''}</svg>`;
}
