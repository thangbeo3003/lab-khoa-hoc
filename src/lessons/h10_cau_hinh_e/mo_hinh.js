import {capMau,soDong,canh,hat,lien,cong,e,em,noi,so,tron} from '../../kit/hat/bai/canh.js';
import {lop,damMay} from '../../kit/hat/bai/nguyen_tu.js';
import {khoiLuong} from '../../kit/hat/bai/lithium.js';
export {khoiLuong};
export function ve(i,s){
  const c=canh(),t=em(s.t),k=s.chon;
  if(i===2){
    if(k<2){damMay(c,'H',k);c.may.yaw=45*t;c.may.pitch=25*Math.sin(Math.PI*t);c.chu=k?'H · hình dạng orbital p':'H · hình dạng orbital s'}
    else {lop(c,'Fe',k===2?[2,8,14,2]:[2,8,14]);c.chu=k===2?'Fe · [Ar] 3d⁶ 4s²':'Fe²⁺ · [Ar] 3d⁶'}
    return c;
  }
  if(i===1){
    const z=3,n=k===0?3:4,ne=k===2?2:3;
    lop(c,'Li',ne===3?[2,1]:[2]);
    c.hat[0].r=.15;
    for(let j=0;j<z+n-1;j++){
      const a=j*Math.PI/3;
      hat(c,'Li',[Math.cos(a)*(.34+.15*(1-t)),Math.sin(a)*(.34+.15*(1-t)),0],.15,'n'+j,{ten:j<2?'Proton':'Neutron'});
      c.ghi.push({p:c.hat.at(-1).p,s:j<2?'+':'n'});
    }
    c.ghi.push({p:[0,0,0],s:'+'});
    c.chu=z+' p · '+n+' n · '+ne+' e'+(s.kiem?'   '+(ne===2?'1s²':'1s² 2s¹'):'');
  }else{
    const x=i===3?s.v:7.59*(1-t)+2.6*t;
    const mau=n=>{
      const m=canh();
      for(let j=0;j<n;j++){
        const a=j*Math.PI/3,r=j?1.02+.12*(1-t):0;
        const p=[Math.cos(a)*r,Math.sin(a)*r,0];
        hat(m,'Li',p,.48,undefined,{ten:j<3?'Proton':'Neutron'});
        m.ghi.push({p,s:j<3?'+':'n'});
      }
      return m;
    };
    const cap=capMau(mau(6),mau(7),['⁶Li','⁷Li'],'');
    if(i===0)cap.xepDoc=1.95;
    const mass=khoiLuong(x).toFixed(3).replace('.',',');
    const hien=i===3&&s.kiem;
    soDong(cap,hien?['Trung bình ',' u · ','% ⁶Li']:['Trung bình ',' u'],
      hien?[mass,so(s.v,1)]:[mass],['6,0151','7,0160',...(i===3?['6,990']:['7,59','2,6'])]);
    return cap;
  }
  return c;
}
