import {soDong,canh,hat,lien,cong,e,em,noi,so,tron} from '../../kit/hat/bai/canh.js';
export function oMang(k){
  const c=canh(24,21);
  const add=(p,phan,ten)=>hat(c,['Fe','Cu','Mg'][k],p,.49,undefined,{phan,ten});
  if(k===2){
    for(const y of [-2,2]){
      for(let i=0;i<6;i++){const a=i*Math.PI/3;add([2.45*Math.cos(a),y,2.45*Math.sin(a)],1/6,'Đỉnh · 1/6')}
      add([0,y,0],.5,'Tâm đáy · 1/2');
    }
    for(let j=0;j<3;j++){const a=(4*j+1)*Math.PI/6;add([Math.SQRT2*Math.cos(a),0,Math.SQRT2*Math.sin(a)],1,'Trong ô')}
  }else{
    for(const x of [-1.8,1.8])for(const y of [-1.8,1.8])for(const z of [-1.8,1.8])add([x,y,z],1/8,'Đỉnh · 1/8');
    if(!k)add([0,0,0],1,'Tâm khối · 1');
    else for(let i=0;i<3;i++)for(const a of [-1.8,1.8]){const p=[0,0,0];p[i]=a;add(p,.5,'Tâm mặt · 1/2')}
  }
  for(const [i,a] of c.hat.entries())for(const b of c.hat.slice(i+1)){
    const d=Math.hypot(...a.p.map((x,j)=>x-b.p[j]));
    if(d<(k===2?2.5:k?2.56:3.61))lien(c,a.id,b.id,'mang',.055);
  }
  return c;
}
// Lớp láng giềng gần nhất trong mạng mở rộng. HCP dùng tỉ lệ lí tưởng.
export function lanCan(k){
  const c=canh(23,19),el=['Fe','Cu','Mg'][k],n=[];
  const add=(x,y,z)=>n.push([x,y,z].map(u=>2.2*u));
  if(k===0){
    for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1])
      add(...[x,y,z].map(u=>u/Math.sqrt(3)));
  }else if(k===1){
    for(let j=0;j<3;j++)for(const a of [-1,1])for(const b of [-1,1]){
      const p=[a/Math.SQRT2,b/Math.SQRT2];p.splice(j,0,0);add(...p);
    }
  }else{
    for(let j=0;j<6;j++)add(Math.cos(j*Math.PI/3),0,Math.sin(j*Math.PI/3));
    for(const d of [-1,1])for(let j=0;j<3;j++){
      const a=(4*j+1)*Math.PI/6;
      add(Math.cos(a)/Math.sqrt(3),d*Math.sqrt(2/3),Math.sin(a)/Math.sqrt(3));
    }
  }
  const id=hat(c,el,[0,0,0],.51,'tam',{ten:'Tâm tham chiếu'});
  for(const p of n)lien(c,id,hat(c,el,p,.46,undefined,{ten:'Láng giềng'}),'mang',.035);
  c.ghim=[id];c.lanCan=true;
  return c;
}
export function ve(i,s){
  const k=i===1?s.chon:1,c=i===1&&s.v===2?lanCan(k):oMang(k),t=em(s.t),soHat=c.hat.reduce((sum,h)=>sum+h.phan,0);
  if(i===1)c.vat=[{anh:'nail',ten:'Đinh sắt · Fe'},null,{anh:'mg_ribbon',ten:'Dải magnesium · Mg'}][k];
  if(c.lanCan){
    soDong(c,['Quanh tâm · đã chọn ',' láng giềng'],[s.dem.filter(id=>id!=='tam'&&c.hat.some(h=>h.id===id)).length]);
    if(s.kiem)c.chu='Số phối trí '+(c.hat.length-1)+' · cả ô '+[2,4,6][k]+' nguyên tử';
    return c;
  }
  if(i===0&&t>0)c.lien=[];
  if(i===2||i===3){
    const sign=i===3?(s.so?.dao?1:-1):s.chon?-1:1;
    const mo=i===3&&!s.so?.dong;
    // Lõi dao động quanh nút, không trôi theo điện trường.
    c.hat.forEach((h,j)=>h.p[1]+=.045*Math.sin(10*Math.PI*s.t+j));
    for(let n=0;n<22;n++)e(c,[sign*(2.2-((n*.93+(mo?0:s.t*4.4))%4.4)),1.7*Math.sin(n*4.3+s.t*2),1.8*Math.cos(n*.89+s.t*1.7)],n%4===0);
    c.chu=mo?'Mạch hở · không có dòng điện':sign<0?'Điện trường ← · theo dõi e':'Điện trường → · theo dõi e';
  }else{
    for(const h of c.hat){
      if(i===1)h.p[1]*=1+.42*Math.sin(Math.PI*t);
      if(i===0)h.r=noi(.46,1.8/Math.SQRT2,t); // Đường chéo mặt 3,6√2 = 4r.

    }
    if(s.v){c.may={yaw:0,pitch:0};c.hat=c.hat.filter(h=>h.p[2]<.1);c.lien=c.lien.filter(l=>[l.a,l.b].every(id=>c.hat.some(h=>h.id===id)))}
    if(s.v)c.chu=k===2?'Mg · mặt cắt qua ba lớp':'Mặt cắt qua tâm ô';
    else if(i===1&&!s.kiem)soDong(c,['Đã chọn ',' vị trí'],[s.dem.length]);
    else if(i===1)c.chu=so(soHat)+' nguyên tử / ô';
    else c.chu=t<.5?'Ô mạng Cu · màu quy ước':'Cu · các hạt tiếp xúc theo đường chéo mặt';
  }
  return c;
}
