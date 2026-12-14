import {canh,hat,lien,cong,e,em,noi,so,tron} from '../../kit/hat/bai/canh.js';
import {gocNhin} from '../../kit/hat/bai/he_pi.js';
const ds=['H₂O','CO₂','N₂','C₂H₄','C₂H₂'];
export function dem(c){
  return [c.lien.length,c.lien.reduce((n,l)=>n+(l.kieu==='ba'?2:l.kieu==='doi'?1:0),0)];
}
export function phanTu(k){
  const c=canh();
  const add=(el,p,x,loai)=>{const id=hat(c,el,p);if(x!=null)lien(c,'h'+x,id,loai)};
  if(!k){
    add('O',[0,0,0]);const a=104.5*Math.PI/360;
    for(const d of [-1,1])add('H',[d*Math.sin(a),-Math.cos(a),0],0);
    c.goc=[['h1','h0','h2',104.5]];
  }else if(k===1){
    add('C',[0,0,0]);for(const d of [-1,1])add('O',[0,1.35*d,0],0,'doi');
    c.goc=[['h1','h0','h2',180]];
  }else{
    const el=k===2?'N':'C';
    add(el,[0,-.7,0]);add(el,[0,.7,0],0,k===3?'doi':'ba');
    if(k!==2)for(const j of [0,1]){
      const d=j?1:-1;
      if(k===3)for(const x of [-1,1])add('H',[x*.95,d*1.25,0],j);
      else add('H',[0,d*1.8,0],j);
    }
  }
  return c;
}
export function ve(i,s){
  const k=i===1?s.chon:i===2?2:4,c=phanTu(k),t=em(s.t);
  const [sigma,pi]=dem(c);
  if(k===0)c.nghieng=.95;
  const scale=i===2?1:k===4?1.24-.24*t:1.6-.6*t;
  if(k===4)for(const h of c.hat)h.r=h.el==='C'?.45:.28;
  for(const h of c.hat)h.p=h.p.map(x=>x*scale);
  if(k===4){
    const u=em((s.t-.28)/.4);
    c.may.yaw=35*u;c.may.pitch=26*u;
  }
  if(i!==2&&i!==3)c.lien=c.lien.filter((l,j)=>t>=(j+1)*.85/sigma);
  if(i===2||(k===4?(s.xenPhu??(s.t>.6)):s.v)){
    for(const l of c.lien){
      const [a,b]=[l.a,l.b].map(id=>c.hat.find(x=>x.id===id).p);
      const p=a.map((x,j)=>(x+b[j])/2);
      c.vung.push({p,r:.36,mau:'#2858e2',he:0});
      const off=i===2?.79:.57, r=i===2?.385:.55;
      if(l.kieu==='don')continue;
      for(const d of [-1,1]){
        c.vung.push({p:cong(p,[off*d,0,0]),r,mau:'#9a32c4',he:1});
        if(l.kieu==='ba')c.vung.push({p:cong(p,[0,0,off*d]),r,mau:'#de691d',he:2});
      }
    }
    if(i===2){
      c.may=gocNhin(s.t);c.nghieng=0;c.orbital=true;c.hePi=true;
      // Giữ hai góc nhìn trong cùng khung.
      c.doCaoChuan=2.07;
    }else if(k===2)c.may.yaw=25+t*46;
  }
  c.chu=ds[k]+(s.kiem?' · '+sigma+'σ và '+pi+'π':t===1?' · Đếm từng cặp nguyên tử':' · Quan sát cách nối');
  return c;
}
