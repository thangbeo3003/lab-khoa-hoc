import {canh,hat,lien,cong,e,em,noi,so,tron} from '../../kit/hat/bai/canh.js';
export function ve(i,s){
  const k=i===1?s.chon:0,t=em(s.t),trans=i===3||i===2&&s.chon===1;
  const c=canh(k===1?20:k===2?28+t*14:12+t*22,k===2?30:15);
  if(i===3){c.may={yaw:0,pitch:0};c.nghieng=-Math.PI*t}
  const g=k===1?[[1,1,1],[-1,1,-1],[1,-1,-1],[-1,-1,1]]:[[1,0,0],[0,1,0],[-1,0,0],[0,-1,0]];
  if(k===2)g.push([0,0,1],[0,0,-1]);
  const metal=hat(c,['Pt','Zn','Fe'][k],[0,0,0],.58);
  const cl=[];
  g.forEach((v,j)=>{
    const d=v.map(x=>x/Math.hypot(...v)),r=2.1+(i===3?0:.65)*(1-em(t*1.6-j*.12));
    const p=d.map(x=>x*r),el=k===1?'Cl':k===2?'O':j===0||j===(trans?2:1)?'Cl':'N';
    const a=hat(c,el,p,el==='Cl'?.51:.37,undefined,{ten:el==='O'?'H₂O':el==='N'?'NH₃':'Cl⁻'});
    if(el==='Cl')cl.push(a);lien(c,metal,a);
    const n=el==='N'?3:el==='O'?2:0;
    const v1=d[2]?[1,0,0]:[-d[1],d[0],0],v2=d[2]?[0,d[2],0]:[0,0,1];
    for(let l=0;l<n;l++){
      const a0=2*Math.PI*l/n+.4,alpha=n===2?.9:1.23;
      const hp=p.map((x,h)=>x+.81*(d[h]*Math.cos(alpha)+(v1[h]*Math.cos(a0)+v2[h]*Math.sin(a0))*Math.sin(alpha)));
      lien(c,a,hat(c,'H',hp,.19));
    }
  });
  if(!k)c.goc=[[cl[0],metal,cl[1],trans?180:90]];
  c.chu=['[PtCl₂(NH₃)₂]','[ZnCl₄]²⁻','[Fe(H₂O)₆]²⁺'][k]+(s.kiem?' · '+g.length+' phối tử':' · Chọn tâm cho');
  return c;
}
