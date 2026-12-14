// Chi tiết sinh cảnh đi cùng khối nước, thu lại khi chuyển qua hai mẫu.
export function sinhCanh(T,water,mat,mesh,group,tube,hopBo){
  const g=group(water),da=mat(0x496374),cat=mat(0xc99f72),la=mat(0x167564),
    vay=mat(0xff9939),cam=mat(0xe95c20),matCa=mat(0x122437),bac=mat(0xffefc6);
  mesh(g,hopBo(4.21,.22,3.06,4,.095),da,0,-.98,0);
  mesh(g,hopBo(4.18,.12,3.04,3,.05),cat,0,-.84,0);
  const soi=new T.IcosahedronGeometry(1,1);
  for(let j=0;j<32;j++){
    const r=.054+.06*(1+Math.cos(7*j));
    mesh(g,soi,j%3?da:cat,1.9*Math.cos(j*3.8),-.78,1.29*Math.sin(j*11)).scale.set(r,r*.67,r*.87);
  }
  for(const [x,z] of [[-1.59,.94],[-1.24,-.4],[1.42,-.31],[1.78,.9]]){
    for(let k=-2;k<=2;k++){
      const y=.12-.12*Math.abs(k)+.11*Math.cos(k*3+x);
      tube(g,la,[[x,-.78,z],[x+.058*k,-.46,z+.086*k],[x+.12*k-.06,y-.21,z-.039*k],[x+.10*k+.026,y,z]],.033);
    }
  }
  const ronde=new T.SphereGeometry(1,24,16);
  const queue=new T.ConeGeometry(.17,.26,12);
  function poisson(x,y,z,k,angle){
    const f=group(g);f.position.set(x,y,z);f.scale.setScalar(k);f.rotation.y=angle;
    mesh(f,ronde,vay).scale.set(.37,.169,.113);
    mesh(f,ronde,bac,.045,-.069,0).scale.set(.304,.107,.101);
    const q=mesh(f,queue,cam,-.397,.007,0);
    q.rotation.z=-Math.PI/2;q.scale.z=.28;
    mesh(f,ronde,cam,-.061,.134,0).scale.set(.121,.073,.025);
    for(const s of [-1,1]){
      mesh(f,ronde,bac,.219,.035,s*.086).scale.setScalar(.046);
      mesh(f,ronde,matCa,.23,.036,s*.113).scale.setScalar(.029);
      const a=mesh(f,ronde,cam,-.075,-.052,s*.107);
      a.scale.set(.103,.045,.023);a.rotation.z=.48;
    }
  }
  poisson(-.41,.09,1.01,1.19,.26);
  poisson(.88,-.21,.78,.86,Math.PI+.65);
  poisson(.78,.37,-.43,.72,Math.PI+.14);
  for(let j=0;j<6;j++)mesh(g,ronde,bac,.11+.049*Math.cos(j*2),.21+.116*j,1.02).scale.setScalar(.018+.005*j);
  return b=>{g.visible=b<.85;g.scale.setScalar(Math.max(.001,1-b/.85))};
}

export function sinhCanhPhang(c,y,b){
  if(b>=.85)return;
  c.save();c.translate(0,y+1);c.scale(1-b/.85,1-b/.85);
  c.fillStyle='#425977';c.fillRect(-2.46,.84,4.92,.18);
  for(const x of [-2.06,1.97]){
    c.strokeStyle='#0a7064';c.lineWidth=.067;c.lineCap='round';
    for(let i=-2;i<=2;i++){
      c.beginPath();c.moveTo(x,.82);c.quadraticCurveTo(x+.2*i,.5,x+.12*i,-.08+.1*Math.abs(i));c.stroke();
    }
  }
  for(const [x,v,k] of [[-.72,-.18,1.1],[.59,.35,-.87],[1.1,-.43,-.71]]){
    c.save();c.translate(x,v);c.scale(k,Math.abs(k));
    c.fillStyle='#dc521b';c.fill(new Path2D('M-.32 0L-.63 -.21V.21Z M0 -.1L-.13 -.29L-.24 0Z'));
    c.beginPath();c.ellipse(0,0,.42,.19,0,0,2*Math.PI);c.fillStyle='#ffab45';c.fill();
    c.beginPath();c.arc(.24,-.045,.039,0,2*Math.PI);c.fillStyle='#233657';c.fill();c.restore();
  }
  c.restore();
}
