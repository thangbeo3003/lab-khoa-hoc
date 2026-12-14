import {hat,lien,cong} from './canh.js';
// Bốn hướng tứ diện. Đảo hệ hướng ở mỗi nút kế bên để có mạch zigzag.
const a=1/Math.sqrt(3);
const huong=[[1,1,1],[-1,1,-1],[1,-1,-1],[-1,-1,1]].map(v=>v.map(x=>x*a));
export function alkane(c,n,nhanh=false,goc=[0,0,0],u=1){
  const pos=[goc],sign=[1],dung=[[]],ids=[hat(c,'C',goc,.38*u)];
  for(let j=1;j<n;j++){
    const i=nhanh&&j===3?1:j-1,h=nhanh&&j===3?2:(j-1)%2;
    const p=cong(pos[i],huong[h].map(x=>x*1.54*sign[i]*u));
    pos.push(p);sign.push(-sign[i]);dung[i].push(h);dung.push([h]);
    ids.push(hat(c,'C',p,.38*u));lien(c,ids[i],ids[j]);
  }
  pos.forEach((p,i)=>huong.forEach((d,k)=>{
    if(!dung[i].includes(k))lien(c,ids[i],hat(c,'H',cong(p,d.map(x=>x*sign[i]*1.09*u)),.22*u));
  }));
}
// Mã cây có nhãn, không phụ thuộc thứ tự nhập hay góc quay.
export function dangCay(c){
  const ds=new Map(c.hat.map(h=>[h.id,{el:h.el,next:[]}]));
  for(const l of c.lien){ds.get(l.a).next.push(l.b);ds.get(l.b).next.push(l.a)}
  const visit=(id,parent)=>{const x=ds.get(id);return x.el+'('+x.next.filter(k=>k!==parent).map(k=>visit(k,id)).sort().join('')+')'};
  return c.hat.map(h=>visit(h.id)).sort()[0];
}
