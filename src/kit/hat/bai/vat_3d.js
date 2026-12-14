import {sinhCanh} from './ho_bang.js';
import {MAU_HAT} from '../mau_hat.js';
import * as T from 'three';
import {RoomEnvironment} from 'three/addons/RoomEnvironment.js';

import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {phanDoan} from './vat_2d.js';

const pi=Math.PI;
// Bo cạnh bằng cách chiếu đỉnh từ khối hộp lên cung tròn ở mỗi góc.
function hopBo(w,h,d,steps,r){
  const n=2*steps+1,g=new T.BoxGeometry(2,2,2,n,n,n);
  const {position:p,normal}=g.attributes;
  const q=new T.Vector3(),u=new T.Vector3(),size=new T.Vector3(w/2-r,h/2-r,d/2-r);
  for(let i=0;i<p.count;i++){
    q.fromBufferAttribute(p,i);
    const edge=x=>Math.sign(x)*Math.max(0,Math.abs(x)-1/n);
    u.set(edge(q.x),edge(q.y),edge(q.z)).normalize();
    normal.setXYZ(i,u.x,u.y,u.z);
    q.set(Math.sign(q.x),Math.sign(q.y),Math.sign(q.z)).multiply(size).addScaledVector(u,r);
    p.setXYZ(i,q.x,q.y,q.z);
  }
  return g;
}
function add(parent,obj,x=0,y=0,z=0){
  parent.add(obj);obj.position.set(x,y,z);return obj;
}
const group=p=>add(p,new T.Group());
const mesh=(p,g,m,...pos)=>add(p,new T.Mesh(g,m),...pos);
const mat=(color,roughness=.45,metalness=0,opacity=1)=>new T.MeshStandardMaterial({
  color,roughness,metalness,side:T.DoubleSide,transparent:opacity<1,opacity,depthWrite:opacity===1
});
const cylinder=(p,m,r,h,y)=>mesh(p,new T.CylinderGeometry(r,r,h,80),m,0,y);
function tube(p,m,arr,r){
  const path=new T.CatmullRomCurve3(arr.map(q=>new T.Vector3(...q)));
  return mesh(p,new T.TubeGeometry(path,Math.max(20,arr.length*2),r,8),m);
}
function turn(o,a,b){o.rotation.set(a,b,0,'YXZ')}

// Mẫu pin hình trụ. Chỉ biểu diễn các nhóm vật liệu liên quan đến Li.
function pin(root){
  const outer=group(root),core=group(root),cap=group(outer);
  const steel=mat(0xc6ccd1,.26,.52),black=mat(0x323943),rim=mat(0x707b89,.33,.7);
  const halves=[-1,1].map(k=>{
    const o=group(outer),shape=new T.Shape();
    shape.absarc(0,0,.94,0,pi,false);shape.absarc(0,0,.884,pi,0,true);shape.closePath();
    const g=new T.ExtrudeGeometry(shape,{steps:1,depth:4.25,curveSegments:52,bevelEnabled:false});
    g.rotateZ(-pi/2);g.rotateX(-pi/2);g.translate(0,-2.125,0);
    mesh(o,g,steel);o.rotation.y=k===1?0:pi;return o;
  });
  cylinder(outer,steel,.944,.12,-2.16);
  cylinder(cap,black,.898,.18,2.06);
  cylinder(cap,steel,.944,.125,2.19);
  cylinder(cap,rim,.65,.06,2.27);
  cylinder(cap,steel,.39,.18,2.37);
  const active=mat(0x308e94,.41,.23),sep=mat(0xf2e9d5),neg=mat(0x37445b),foil=mat(0xcf834c,.3,.72);
  const series=[neg,sep,active,sep];
  for(let j=0;j<16;j++){
    const r=.18+j*.04;
    mesh(core,new T.CylinderGeometry(r,r,3.86,84,1,true),series[j%4]);
    mesh(core,new T.RingGeometry(r-.04,r,84),series[j%4],0,1.93).rotation.x=-pi/2;
    mesh(core,new T.RingGeometry(r-.04,r,84),series[j%4],0,-1.93).rotation.x=pi/2;
  }
  const sheets=[neg,sep,active].map((m,k)=>{
    const o=group(root);
    mesh(o,hopBo(1.61,3.49,.075,2,.035),m);
    if(k!==1){
      mesh(o,new T.BoxGeometry(.37,.32,.035),k?steel:foil,k?.41:-.41,1.89);
      const ink=mat(0xffffff);
      for(const sign of [-1,1]){
        mesh(o,new T.BoxGeometry(.49,.083,.006),ink,0,.98,sign*.039);
        if(k)mesh(o,new T.BoxGeometry(.083,.49,.006),ink,0,.98,sign*.039);
      }
    }
    return o;
  });
  return (a,b)=>{
    turn(root,.32,-.37);
    halves.forEach((o,j)=>o.position.x=(2*j-1)*1.11*a);
    cap.position.y=.54*a;
    outer.position.y=-.3*a;core.position.y=-.22*a;
    outer.visible=core.visible=b<1;
    outer.scale.setScalar(1-b);core.scale.setScalar(1-b);
    sheets.forEach((o,j)=>{
      o.visible=b>0;o.scale.setScalar(b);
      o.position.set((j-1)*b*1.96,-.1,(j-1)*.32*b);
      o.rotation.y=-.14;
    });
  };
}

function den(root){
  const bulb=group(root),metal=mat(0xc3c9d3,.27,.86),dark=mat(0x323944),wire=mat(0x9d521f,.31,.52);
  const glass=mat(0x89bbcb,.16,.12,.24);
  const curve=new T.SplineCurve([[.7,-1.08],[.77,-.63],[1.08,-.1],[1.44,.6],[1.48,1.25],[1.28,1.84],[.86,2.25],[.47,2.42],[0,2.49]].map(q=>new T.Vector2(...q)));
  const shells=[1,-1].map(k=>{
    const h=mesh(bulb,new T.LatheGeometry(curve.getPoints(60),64,0,pi),glass);
    if(k<0)h.rotation.y=pi;
    return h;
  });
  cylinder(bulb,dark,.35,.25,-2.42);
  cylinder(bulb,metal,.7,1.28,-1.69);
  for(let j=0;j<6;j++)mesh(bulb,new T.TorusGeometry(.702,.078,12,68),metal,0,-1.17-j*.201).rotation.x=pi/2+.065;
  cylinder(bulb,mat(0x8eabb7,.15,.09,.55),.22,.92,-.61);
  for(const k of [1,-1])tube(bulb,dark,[[k*.12,-1.15,0],[k*.18,-.13,0],[k*.6,.23,0],[k*.76,.79,0]],.025);
  tube(bulb,wire,Array.from({length:241},(_,j)=>[-.76+j*1.52/240,.79+.046*Math.sin(j*pi/6),.046*Math.cos(j*pi/6)]),.016);
  const gas=group(root),ar=mat(MAU_HAT.Ar,.24,.15);
  for(let i=0;i<21;i++){
    const y=1-2*(i+.5)/21,r=Math.sqrt(1-y*y)*(.77+.16*Math.sin(i*23));
    mesh(gas,new T.SphereGeometry(.085,24,18),ar,r*Math.sin(i*2.4),y,r*Math.cos(i*2.4));
  }
  return (a,b)=>{
    turn(root,.13,-.28);
    shells.forEach((o,j)=>o.position.x=(1-2*j)*a*.97);
    bulb.scale.setScalar(1-b);bulb.visible=b<1;
    gas.position.y=.99*(1-b);gas.scale.setScalar(a*(1.19+1.02*b));gas.visible=a>0;
  };
}

function bang(root,ho=false){
  const water=group(root),ice=group(root);
  const body=mat(0x429dc5,.27,.1,ho?.29:.86);
  if(ho)body.side=T.FrontSide;
  const capNhatHo=ho?sinhCanh(T,water,mat,mesh,group,tube,hopBo):null;
  mesh(water,hopBo(4.22,1.92,3.07,4,.09),body);
  const surface=new T.PlaneGeometry(4.21,3.06,64,48),p=surface.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i);
    p.setZ(i,.038*Math.sin(x*6+y*3)+.025*Math.sin(y*11-x*2));
  }
  surface.computeVertexNormals();
  mesh(water,surface,mat(0x4cbcdc,.14,.24),0,.97).rotation.x=-pi/2;
  const g=hopBo(4.19,.68,3.05,7,.14),v=g.attributes.position;
  for(let i=0;i<v.count;i++){
    const x=v.getX(i),y=v.getY(i),z=v.getZ(i);
    v.setY(i,y+.057*Math.cos(4*x+2*z)+.035*Math.cos(7*z-5*x));
  }
  g.computeVertexNormals();
  mesh(ice,g,mat(0xa6d6ea,.31,.09,.87));
  const frost=mat(0xf7ffff,.38);
  for(let i=0;i<45;i++){
    const x=Math.sin(27*i)*1.9,z=Math.cos(i*41)*1.34;
    mesh(ice,new T.SphereGeometry(.014+.016*(i%3),9,8),frost,x,.24*Math.cos(i*3),z);
  }
  for(const k of [-1,1]){
    tube(ice,frost,[[k*1.5,.27,1.5],[k*1.28,.13,1.54],[k*1.3,-.03,1.54],[k*.91,-.32,1.5]],.013);
    tube(ice,frost,[[k*1.3,-.03,1.54],[k*1.58,-.21,1.54]],.008);
  }
  return (a,b)=>{
    capNhatHo?.(b);
    turn(root,(ho?.22:.37)-.18*a+.21*b,-.49+.22*b);
    ice.position.x=-1.35*b;water.position.x=1.35*b;
    ice.scale.set(1-.47*b,1+.55*b,1-.38*b);
    water.scale.set(1-.47*b,1-.31*b,1-.38*b);
    water.position.y=-.48-.57*a+.83*b;
    ice.position.y=.89+.87*a-1.52*b;
    ice.rotation.z=-.085*a*(1-b);

  };
}

function tui(root){
  const sides=[-1,1].map(k=>{
    const g=new T.PlaneGeometry(3.24,4.48,76,68),p=g.attributes.position;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),v=(y+2.24)/4.48,u=x/1.62;
      const neck=Math.max(0,Math.min(1,(v-.69)/.31));
      p.setY(i,y-1.28*neck*Math.pow(Math.max(0,1-Math.pow(Math.abs(u)/.59,8)),.43));
      p.setZ(i,k*(.096+.038*Math.sin(8*x+y)+.019*Math.cos(17*x-y*2)+.016*Math.sin(23*x+y*y*3))*Math.sin(pi*v)*Math.max(0,1-u*u));
    }
    const base=p.array.slice();
    const m=mat(k>0?0xb2d8ea:0x88bfd7,.29,.04,.62);
    m.emissive.setHex(0x365f75);
    const o=mesh(root,g,m);
    return (a,b)=>{
      const open=a*(1-b);
      o.visible=k===1||b<1;
      m.opacity=.62*(k===1?1:1-b);
      for(let i=0;i<p.count;i++){
        const x=base[i*3],y=base[i*3+1],v=(y+2.24)/4.48;
        const edge=Math.max(0,1-(x/1.62)**2)*Math.min(1,Math.max(0,(2.24-y)*1.32));
        p.setXYZ(i,x*(1-.16*open*v),y,base[i*3+2]+k*(.02+open*1.3*v*edge));
      }
      p.needsUpdate=true;g.computeVertexNormals();
      o.position.x=k===1?0:-1.8*b;
    };
  });
  return (a,b)=>{
    turn(root,.17+.32*a-.34*b,-.35-.22*a+.34*b);
    root.rotation.z=-.055;sides.forEach(fn=>fn(a,b));
  };
}

// Tách một đoạn mặt lốp có rãnh để quan sát phần đai bên dưới.
function lop(root){
  const tire=group(root),sample=group(root);
  const side=mat(0x252934,.56),rubber=mat(0x303643,.58),belt=mat(0x96a0aa,.35,.66);
  function band(parent,material,r1,r2,w,start,end,z=0){
    const s=new T.Shape();
    s.absarc(0,0,r2,start,end,false);s.absarc(0,0,r1,end,start,true);s.closePath();
    const g=new T.ExtrudeGeometry(s,{depth:w,curveSegments:72,bevelEnabled:false});
    return mesh(parent,g,material,0,0,z-w/2);
  }
  for(const k of [-1,1]){
    band(tire,side,1.22,1.945,.16,0,2*pi,k*.682);
    for(const r of [1.26,1.36,1.84,1.91])mesh(tire,new T.TorusGeometry(r,r===1.26?.072:.015,10,112),side,0,0,k*.766);
  }
  band(tire,side,1.84,1.95,1.48,0,2*pi);
  band(tire,belt,1.95,1.984,1.42,0,2*pi);
  const bands=[[],[]];
  for(let j=-20;j<20;j++){
    const take=j>=-4&&j<4;
    for(let l=-2;l<=2;l++){
      const angle=pi/2+j*pi/20;
      const g=hopBo(.293,.18,.277,2,.027);
      g.rotateY(l*.116);g.translate(0,2.069,l*.306);
      g.rotateZ(angle-pi/2+pi/40);
      bands[+take].push(g);
    }
  }
  [tire,sample].forEach((o,i)=>{
    mesh(o,mergeGeometries(bands[i]),rubber);
    bands[i].forEach(g=>g.dispose());
  });
  band(sample,side,1.985,2.024,1.51,pi*.3,pi*.7);
  const cords=[];
  for(let i=0;i<34;i++){
    const a=.31*pi+i*.38*pi/34;
    const g=new T.CylinderGeometry(.023,.023,1.43,8);
    g.rotateX(pi/2);g.translate(0,1.992,0);g.rotateZ(a-pi/2);cords.push(g);
  }
  mesh(tire,mergeGeometries(cords),belt);
  return (a,b)=>{
    turn(root,.26+.23*a+.18*b,-.72+.44*b);
    tire.visible=b<1;tire.scale.setScalar(1-b);tire.position.y=-.43*a-1.7*b;
    sample.scale.setScalar(1+.64*b);
    sample.position.y=.56*a-3.64*b;
  };
}
const builders={pin,den,bang,hoBang:root=>bang(root,true),tui,lop};
export function taoVat(cv,loai){
  const renderer=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(2,devicePixelRatio));
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-3,3,3,-3,.1,100);
  camera.position.z=14;
  const room=new RoomEnvironment(),env=new T.PMREMGenerator(renderer);
  scene.environment=env.fromScene(room,.06).texture;env.dispose();room.dispose();
  add(scene,new T.DirectionalLight(0xfff8ed,1.84),4,7,4);
  add(scene,new T.DirectionalLight(0xc3e5ff,1.42),-5,3,-3);
  const orbit=group(scene),root=group(orbit),move=builders[loai](root);
  let w=0,h=0,last;
  return (t,yaw,pitch,zoom)=>{
    if(w!==cv.clientWidth||h!==cv.clientHeight){
      w=cv.clientWidth;h=cv.clientHeight;renderer.setSize(w,h,false);
    }
    if(t!==last){move(...phanDoan(t));last=t}
    orbit.rotation.set(pitch,yaw,0,'YXZ');
    const d=3.19/Math.min(w,h)/zoom;
    camera.left=-w*d;camera.right=w*d;camera.top=h*d;camera.bottom=-h*d;
    camera.updateProjectionMatrix();renderer.render(scene,camera);
  };
}
