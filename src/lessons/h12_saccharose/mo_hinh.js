import {canh,hat,lien,cong,e,em,noi,so,tron} from '../../kit/hat/bai/canh.js';
export function duong(u){
  const c=canh(-16+u*18,6);
  const add=(el,p,a,id)=>{const q=hat(c,el,p,el==='H'?.17:.27,id);if(a)lien(c,a,q);return q};
  for(const d of [1,-1]){
    const n=d>0?6:5,r=1.13/(2*Math.sin(Math.PI/n)),goc=d>0?'G':'F';
    for(let j=0;j<n;j++){
      const a=j*2*Math.PI/n;
      // Khung Haworth giản lược. Nhìn từ +z, G chạy ngược chiều kim đồng hồ,
      // F theo chiều kim đồng hồ. O cầu ở phía +z của cả hai vòng.
      const p=[r*Math.sin(a),d*(1.05+u*.85+r*(1-Math.cos(a))),0];
      const id=add(j===n-1?'O':'C',p,j?goc+(j-1):null,goc+j);
      if(j===n-1){lien(c,id,goc+'0');continue}
      const them=j===n-2||(!j&&d<0);
      if(!j&&!them)continue;
      let from=id,to=p;
      if(them){
        to=cong(p,j?[0,d*.78,-d*.93]:[-.82,.22,-.87]);
        from=add('C',to,id);
      }
      const z=them?-.25*d:j%2?.83:-.83;
      const o=cong(to,j?[.68*Math.sin(a),-d*.68*Math.cos(a),z]:[-.9,0,.22]);
      const ox=add('O',o,from);
      add('H',cong(o,[.46*Math.cos(a),d*.46*Math.sin(a),.18]),ox);
    }
  }
  const p=[.35,u*.85,.65],q=[noi(2.6,.32,u),noi(0,-.85,u),.65];
  add('O',p,'G0','og');if(u<.28)lien(c,'og','F0');
  add('O',q,null,'ow');if(u>.75)lien(c,'ow','F0');
  add('H',cong(q,[.46,-.22,0]),'ow');
  add('H',[noi(2.72,.78,u),noi(.57,1.16,u),.65],u<.3?'ow':u>.74?'og':null);
  return c;
}
export function ve(i,s){
  const t=em(s.t),u=i===0?0:i===2?(s.chon===1?1:0):t,c=duong(u);
  if(i===3)c.may.yaw+=36*t;
  if(!i||i===2&&s.chon===0){
    c.hat=c.hat.slice(0,-3);const ids=new Set(c.hat.map(h=>h.id));
    c.lien=c.lien.filter(l=>ids.has(l.a)&&ids.has(l.b));
  }
  if(i===0){
    c.hat.find(h=>h.id==='og').sang=t>.15;
    c.may.yaw+=30*t;
    c.chu='Saccharose · lần theo cầu nối';
    return c;
  }
  if(i===2&&s.chon===2){
    const gl=duong(1),ids=new Set(['G0']);
    // Ở cuối thuỷ phân glucose là thành phần liên thông chứa G0.
    for(let n=0;n<gl.hat.length;n++)for(const {a,b} of gl.lien){
      if(ids.has(a))ids.add(b);
      if(ids.has(b))ids.add(a);
    }
    c.hat=gl.hat.filter(h=>ids.has(h.id));c.lien=gl.lien.filter(l=>ids.has(l.a)&&ids.has(l.b));
  }
  if(i===2)c.ong={bac:s.chon!==0?t:0,ten:['Saccharose','Sau thuỷ phân','Glucose'][s.chon]};
  c.chu=i===0?0:i===2?(t<.55?'Quan sát thành ống':s.chon?'Có lớp bạc':'Không có lớp bạc'):u<.28?'Saccharose + H₂O':u<.8?'Theo dấu O và H':'Glucose và fructose';
  return c;
}
