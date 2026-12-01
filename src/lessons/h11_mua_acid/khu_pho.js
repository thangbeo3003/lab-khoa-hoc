import * as T from 'three';

/* Chi tiết cố định của khu công nghiệp và khu dân cư, đo theo cùng thước với thiết bị. */
export function buildDistrict({world,M,box,part,cylinder,finish,canvasTexture}){
  let seed=93;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  function mapped(base,tint,texture){
    const m=finish(base,tint);m.map=texture;m.bumpMap=texture;m.bumpScale=.012;return m;
  }
  const brickMap=canvasTexture(512,256,(c,w,h)=>{
    c.fillStyle='#9e9381';c.fillRect(0,0,w,h);
    for(let j=0;j<28;j++)for(let i=-1;i<29;i++){
      const v=Math.floor(random()*28);
      c.fillStyle='rgb('+[136+v,83+v,61+v].join(',')+')';
      c.fillRect(i*19+(j%2)*9.5,j*9.2,18.2,8.25);
    }
  });
  const bricks=mapped(M.betong,'#fff7ee',brickMap);
  const roof=finish(M.thep,'#576e72'),glass=finish(M.kinhToi,'#52717d'),frames=finish(M.thep,'#a8aca2');
  const timber=finish(M.sonToi,'#956b42');
  /* Xưởng gạch, cửa cuốn, cửa kính lấy sáng và mái tôn hai dốc. */
  const fx=-4.68,fz=-1.54;
  box(fx,.67,fz,3.18,1.30,1.53,bricks);
  for(const side of [-1,1]){
    const panel=box(fx,1.45,fz+side*.41,3.34,.054,.89,roof);
    panel.rotation.x=side*.30;
    for(let i=0;i<25;i++){
      const rib=box(fx-1.61+i*.134,1.48,fz+side*.41,.014,.015,.89,frames);
      rib.rotation.x=panel.rotation.x;
    }
  }
  for(const x of [-5.83,-5.12,-4.44]){
    box(x,.85,-.762,.54,.39,.024,glass);
    for(const dx of [-.265,0,.265])box(x+dx,.85,-.739,.022,.415,.025,frames);
    box(x,.85,-.738,.55,.021,.02,frames);
    box(x,.635,-.735,.6,.032,.054,frames);
  }
  box(-3.59,.44,-.759,.69,.83,.037,roof);
  for(let k=0;k<12;k++)box(-3.59,.09+k*.063,-.725,.67,.012,.015,frames);

  const plaster=['#c9b79d','#c7c9bf','#c49a83','#a9b7b0'].map(color=>finish(M.son,color));
  const tile=finish(M.betong,'#935f4a');
  for(const [i,[x,w,h,d]] of [[-5.75,1.38,1.34,.74],[-4.15,1.45,.92,.93],[-2.47,1.07,1.61,.86],[-1,1.30,1.14,1.03],[.61,1.23,1.46,.88],[2.14,1.16,.95,.83],[3.80,1.58,1.39,.95],[5.72,1.52,1.12,.83]].entries()){
    const z=-3.67, front=z+d/2;
    box(x,h/2,z,w,h,d,plaster[i%4]);
    if(i%3===0){
      for(const side of [-1,1]){
        const panel=box(x,h+.088,z+side*d*.27,w+.095,.064,d*.62,tile);
        panel.rotation.x=side*.32;
      }
    }else{
      box(x,h,z,w+.085,.071,d+.08,frames);
      box(x+.16,h+.12,z-.12,.34,.19,.30,roof);
    }
    for(let level=.27;level<h-.07;level+=.38){
      for(let col=-1;col<=1;col++){
        const xx=x+col*w*.30;
        box(xx,level,front+.008,.19,.215,.023,glass);
        box(xx,level-.114,front+.037,.23,.022,.085,plaster[i%4]);
      }
    }
    if(i%2===0){
      box(x,h*.51,front+.085,w*.85,.041,.18,frames);
      box(x,h*.51+.12,front+.17,w*.85,.018,.018,frames);
      for(let rail=0;rail<8;rail++)box(x+w*(rail/7-.5)*.84,h*.51+.073,front+.17,.011,.094,.011,frames);
    }else{
      const awning=box(x,.45,front+.095,w*.78,.045,.22,i%3?roof:tile);
      awning.rotation.x=.16;
    }
    for(const side of [-1,1]){
      cylinder(x+w*side*.46,h*.5,front+.036,.014,.014,h,frames);

    }
  }

  /* Đường bờ tự nhiên và gợn phản sáng trên mặt nước. */
  const pond=new T.Shape();
  pond.moveTo(-1.95,0);pond.bezierCurveTo(-2.12,.58,-1.15,1.15,-.15,1.08);
  pond.bezierCurveTo(.75,.98,1.30,1.25,1.96,.59);pond.bezierCurveTo(2.43,-.02,1.91,-.74,1.08,-.91);
  pond.bezierCurveTo(.36,-1.10,-.46,-.78,-1.24,-.90);pond.bezierCurveTo(-1.82,-.86,-2.16,-.48,-1.95,0);
  const ripples=canvasTexture(256,256,(c,w,h)=>{
    c.fillStyle='#709695';c.fillRect(0,0,w,h);
    for(let i=0;i<1900;i++){
      c.fillStyle=random()<.57?'rgba(218,237,216,.17)':'rgba(25,74,80,.18)';
      c.fillRect(random()*w,random()*h,1+random()*18,.55+random());
    }
  });
  ripples.wrapS=ripples.wrapT=T.RepeatWrapping;
  const water=mapped(M.kinhToi,'#9fbfc1',ripples);water.roughness=.25;water.bumpScale=.019;
  function shore(scale,y,mat){
    const mesh=part(new T.ShapeGeometry(pond,36),mat,2.74,y,-.55);
    mesh.rotation.x=-Math.PI/2;mesh.scale.setScalar(scale);mesh.castShadow=false;
  }
  shore(1.075,.040,finish(M.betong,'#8e816b'));shore(1,.044,water);
  for(const [bx,bz] of [[3.87,.83],[4.83,-.35]]){
    box(bx,.092,bz,.34,.05,.095,timber);
    box(bx,.151,bz-.05,.34,.065,.025,timber);
    for(const dx of [-.11,.11])box(bx+dx,.042,bz,.023,.08,.08,M.thep);
  }
  for(let j=0;j<2;j++)box(0,.031,2.17+j*1.20,13.98,.05,.075,frames);
  for(let j=0;j<8;j++)box(-.04,.019,2.32+j*.12,.27,.009,.055,M.son);

  /* Tán lá dùng instancing để giữ bóng đổ và khối lá khi xoay góc nhìn. */
  const trees=[[-6.36,-2.66,.85],[-3.34,-2.84,.74],[-.81,-2.68,.88],[1.46,-2.47,.82],[4.63,-2.53,1.04],[6,-1.62,1.17],[5.83,.48,1.16],[.62,-1.55,.99],[6.15,1.69,.67]];
  const count=48, foliage=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),finish(M.son,'#ffffff'),trees.length*count);
  foliage.material.map=null;foliage.material.roughness=.94;foliage.castShadow=true;foliage.receiveShadow=true;
  const sprig=new T.Object3D(),color=new T.Color(),bark=finish(M.betong,'#6c5c47');
  let index=0;
  for(const [x,z,h] of trees){
    cylinder(x,h*.32,z,.025,.047,h*.64,bark);
    for(let k=0;k<count;k++){
      const a=random()*Math.PI*2,r=Math.sqrt(random())*.31*h;
      sprig.position.set(x+r*Math.cos(a),h*(.62+.34*random())+(.31*h-r)*.36,z+r*Math.sin(a));
      const size=h*(.12+.09*random());sprig.scale.set(size*1.25,size*.92,size);
      sprig.rotation.set(random(),a,random());sprig.updateMatrix();foliage.setMatrixAt(index,sprig.matrix);
      color.setHSL(.21+random()*.047,.32+random()*.13,.065+random()*.085);foliage.setColorAt(index++,color);
    }
  }
  /* Cụm lá nhỏ có khe sáng ở rìa tán. Cành giao nhau trong nhiều mặt phẳng. */
  const leafMap=canvasTexture(128,128,(c,w,h)=>{
    for(let i=0;i<620;i++){
      const angle=random()*Math.PI*2,r=Math.sqrt(random());
      const x=w*(.5+.43*r*Math.cos(angle)),y=h*(.5+.44*r*Math.sin(angle));
      const light=Math.round(36+random()*39+(1-y/h)*27);
      c.fillStyle='rgb('+[light*.86,light+12,light*.68].map(Math.round).join(',')+')';
      c.beginPath();c.ellipse(x,y,1.8+random()*4,1+random()*3,angle,0,Math.PI*2);c.fill();
    }
  });
  const leafMaterial=M.son.clone();
  leafMaterial.color.set('white');leafMaterial.map=leafMap;leafMaterial.alphaTest=.45;
  leafMaterial.side=T.DoubleSide;leafMaterial.roughness=.96;leafMaterial.metalness=0;
  const leaves=new T.InstancedMesh(new T.PlaneGeometry(1,1),leafMaterial,trees.length*52);
  index=0;
  for(const [x,z,h] of trees)for(let k=0;k<52;k++){
    const angle=2.39996*k,rad=h*(.18+.18*random()),sz=h*(.22+.18*random());
    sprig.position.set(x+rad*Math.cos(angle),h*(.62+.41*random()),z+rad*Math.sin(angle));
    sprig.rotation.set(-.46+random()*.8,angle,-.8+random()*1.6);sprig.scale.set(sz*1.3,sz,1);
    sprig.updateMatrix();leaves.setMatrixAt(index++,sprig.matrix);
  }
  leaves.castShadow=true;leaves.receiveShadow=true;world.add(leaves);
  world.add(foliage);
  return bricks;
}

/* Vẽ vật liệu mặt bằng theo mặt bằng 14 × 8,4 đơn vị của bộ sa bàn. */
export function paintSurfaces(c,w,h){
  let seed=751;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  c.save();c.scale(w/14,h/8.4);c.translate(7,4.2);
  function materialArea(x,z,width,depth,color,count){
    c.fillStyle=color;c.fillRect(x,z,width,depth);
    for(let i=0;i<count;i++){
      c.fillStyle=i%2?'rgba(240,230,193,.21)':'rgba(41,54,39,.17)';
      c.fillRect(x+random()*width,z+random()*depth,.011+random()*.025,.008+random()*.015);
    }
  }
  materialArea(-6.9,-2.77,6.35,4.55,'#b3afa0',6800);
  materialArea(-.47,-2.80,7.36,4.60,'#96a57b',9800);
  materialArea(-6.98,3.40,13.96,.72,'#96a57b',2500);
  c.lineWidth=.011;c.strokeStyle='#8d8b7e';c.beginPath();
  for(let x=-6.84;x<-.56;x+=.71){c.moveTo(x,-2.76);c.lineTo(x,1.76);}
  for(let z=-2.59;z<1.76;z+=.7){c.moveTo(-6.87,z);c.lineTo(-.57,z);}
  c.stroke();
  c.beginPath();c.moveTo(-.45,1.47);c.bezierCurveTo(1.3,.74,3.64,1.44,6.89,.92);
  c.lineWidth=.31;c.strokeStyle='#c6baa4';c.stroke();
  c.beginPath();c.moveTo(-6.98,2.01);c.lineTo(6.98,2.01);c.strokeStyle='#b8b5a7';c.lineWidth=.28;c.stroke();
  c.lineWidth=.016;c.strokeStyle='#8e9285';c.beginPath();
  for(let x=-6.93;x<6.98;x+=.38){c.moveTo(x,1.88);c.lineTo(x,2.14);}
  c.stroke();
  for(const [x,z,r] of [[-4.15,-.88,.63],[-1.82,.12,.82],[3.15,.74,.39],[5.27,1.02,.49],[5.83,.48,.56],[.62,-1.55,.49],[6,-1.62,.51]]){
    const shadow=c.createRadialGradient(x,z,0,x,z,r);
    shadow.addColorStop(0,'rgba(35,41,34,.31)');shadow.addColorStop(1,'rgba(35,41,34,0)');
    c.fillStyle=shadow;c.fillRect(x-r,z-r,2*r,2*r);
  }
  c.restore();
}
