import {capMau,canh,hat,lien,cong,e,em,noi,so,tron} from '../../kit/hat/bai/canh.js';
import {alkane} from '../../kit/hat/bai/mach.js';
function cum(c,el,p,g){
  const a=(el==='O'?104.5:92)*Math.PI/180;
  const id=hat(c,el,p,.37),hs=[];
  for(const v of [g-a,g]){
    const h=hat(c,'H',cong(p,[.81*Math.cos(v),.81*Math.sin(v),0]),.19);
    lien(c,id,h);hs.push(h);
  }
  c.goc.push([hs[0],id,hs[1],el==='O'?104.5:92]);return [id,...hs];
}
export function ve(i,s){
  const k=s.chon,t=em(s.t),c=canh(-12+18*t,15);
  if(i===3){
    const bang=ve(0,{...s,t:0}),nuoc=ve(0,{...s,t:1});
    bang.may={yaw:-9+18*t,pitch:9};
    return capMau(bang,nuoc,['Băng','Nước lỏng'],'Cùng số phân tử · so khoảng trống');
  }
  if(i===2){
    if(k<5)alkane(c,k+1);
    else {const el=['F','Cl','Br','I'][k-5];hat(c,el,[0,.7,0]);hat(c,el,[0,-.7,0]);lien(c,'h0','h1')}
    c.may.pitch=t*(k<5?65:34);c.chu=['CH₄','C₂H₆','C₃H₈','C₄H₁₀','C₅H₁₂','F₂','Cl₂','Br₂','I₂'][k]+' · so trong cùng dãy';
    c.nghieng=k<5?1:0;return c;
  }
  const el=i===1&&k?'S':'O',nuoc=i===1,pha=nuoc?em((s.t-(k?.18:.75))/.25):0;
  const r=nuoc?1.85+pha*1.5:noi(2.2,1.72,t),ds=[];
  for(let j=0;j<6;j++){
    const a=j*Math.PI/3,le=nuoc?.15* Math.sin(17*s.t+j):.21*t*Math.sin(j*4);
    const u=a+le*.4;
    ds.push(cum(c,el,[(r+le)*Math.cos(u),(r+le)*Math.sin(u),.32*Math.sin(j*3+s.t*2)],a+Math.PI*2/3+t*.25));
  }
  if(el==='O'&&pha<.58)for(let j=0;j<6;j++)if(nuoc||t<.5||j%2===0)lien(c,ds[j][2],ds[(j+1)%6][0],'hydro');
  c.chu=nuoc?(k?'H₂S':'H₂O')+' · '+(pha>.58?'Cụm tách':'Đang tăng nhiệt'):(t<.5?'Băng · mạng mở':'Nước lỏng · cụm linh động');
  return c;
}
