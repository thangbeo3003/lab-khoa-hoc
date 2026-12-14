import {canh,hat,lien,cong,e,em,noi,so,tron} from '../../kit/hat/bai/canh.js';
import {lop} from '../../kit/hat/bai/nguyen_tu.js';
export function ve(i,s){
  const c=canh(),t=em(s.t),k=s.chon;
  if(!i){
    const n=[8,1,7][k];lop(c,['Ar','Na','Cl'][k],[2,8,n]);
    c.e.slice(-n).forEach(x=>x.chuyen=t>.45);c.chu='Lớp ngoài cùng · '+n+' e';return c;
  }
  if(i===2){
    const n=[1,2,3][k],el=['H','O','N'][k],r=1.7-t*.58;
    for(const d of [-1,1]){
      hat(c,el,[0,d*r,0]);
      for(let j=0;j<4-n&&k;j++)for(const a of [-1,1])e(c,[(j-.5*(3-n))*.85+a*.14,d*(r+.62),0]);
      for(let j=0;j<n;j++)e(c,[(j-(n-1)/2)*.56,d*noi(r-.5,.16,t),0],d===1);
    }
    c.chu=el+'₂ · chấm cam và xanh là e hoá trị';return c;
  }
  const mg=i===3;hat(c,mg?'Mg':'Na',[0,mg?0:-1.6,0],noi(.56,mg?.31:.36,t));
  for(const d of mg?[1,-1]:[1]){
    const y=mg?2.4:1.45;
    hat(c,'Cl',[0,d*y,0],.6);
    for(let j=1;j<=7;j++){const a=j*Math.PI/4;e(c,[.86*Math.sin(a),d*(y-.86*Math.cos(a)),0])}
    const u=mg?em(2*s.t-(d<0?1:0)):t;
    e(c,[Math.sin(Math.PI*u)*.48,d*noi(mg?.85:-.73,y-.86,u),0],true);
  }
  c.chu=t<1?'Theo dõi electron màu cam':mg?'Mg²⁺ và hai Cl⁻':'Na⁺ và Cl⁻';
  return c;
}
