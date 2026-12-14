import {hat,e} from './canh.js';
export function lop(c,el,ds,x=0,y=0,u=1) {
  const p=[x,y,0];hat(c,el,p,.48*u);c.kieu='vo_e';
  ds.forEach((n,j)=>{
    const r=(1+j*.67)*u;c.vong.push({tam:p,r});
    for(let a=0;a<n;a++){
      const g=2*Math.PI*a/n+.37*j;
      e(c,[x+r*Math.cos(g),y+r*Math.sin(g),0]);
    }
  });
}
export function damMay(c,el,p){
  hat(c,el,[0,0,0],.44);c.orbital=true;
  // Các thuỳ minh hoạ dấu của hàm sóng, không đếm như electron.
  const tam=p?[-1,1]:[0];
  for(const d of tam){
    const r=p?1.48:2;
    c.vung.push({p:[0,d*1.4,0],r,mau:d<0?'#de6641':'#3a59da'});
    for(let j=1;j<=180;j++){
      const z=2*(j*.618034%1)-1,a=2*Math.PI*(j*.414214%1),h=Math.sqrt(1-z*z),rr=r*Math.pow(j/180,.55);
      c.vung.push({p:[h*Math.cos(a)*rr*(p?.72:1),d*1.4+h*Math.sin(a)*rr,z*rr],r:.06,mau:d<0?'#bf4129':'#223b96'});
    }
  }
}
