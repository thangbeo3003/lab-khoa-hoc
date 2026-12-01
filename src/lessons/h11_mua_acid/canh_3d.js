import {cloudTexture} from './khi_quyen.js';
import {buildDistrict,paintSurfaces} from './khu_pho.js';
import {rainColor} from './mo_hinh.js';
// Sa bàn một khu dân cư cạnh nhà máy. Một đơn vị 3D tương ứng 8 m.
import * as T from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/RoomEnvironment.js';
import { vatLieu } from '../../kit/chat_lieu.js';
import { raiBoiCanh, veMatDat, phongXa } from '../../kit/boi_canh.js';

const W = 14, D = 8.4;
const stack = new T.Vector3(-4.15, 3.8, -.88);
const gauge = new T.Vector3(3.15, .74, .74);
const vec = (...xyz) => new T.Vector3(...xyz);
function finish(base, color) {
  const mat = base.clone();
  mat.color.set(color);
  return mat;
}
function canvasTexture(w, h, paint) {
  const cv = document.createElement('canvas');
  cv.width=w; cv.height=h;
  paint(cv.getContext('2d'), w, h);
  const texture = new T.CanvasTexture(cv);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
function mistTexture() {
  return canvasTexture(128,128,(c,w)=>{
    for(let k=0;k<27;k++){
      const a=k*2.39996, r=30*Math.sqrt(k/27);
      const x=w/2+r*Math.cos(a), y=w/2+r*Math.sin(a)*.72;
      const g=c.createRadialGradient(x,y,1,x,y,26);
      g.addColorStop(0,'rgba(255,255,255,.48)');
      g.addColorStop(.58,'rgba(255,255,255,.24)');
      g.addColorStop(1,'rgba(255,255,255,0)');
      c.fillStyle=g;c.fillRect(x-26,y-26,52,52);
    }
  });
}
export function createView(host, action) {
  const renderer=new T.WebGLRenderer({antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=.91;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.domElement.style.cssText='display:block;width:100%;height:100%;touch-action:none';
  host.append(renderer.domElement);
  const world=new T.Scene();
  world.background=new T.Color('#e9f0f1');
  world.fog=new T.FogExp2('#dbe5ea',.006);
  const generator=new T.PMREMGenerator(renderer), studio=new RoomEnvironment();
  world.environment=generator.fromScene(studio,.04).texture;
  studio.dispose();generator.dispose();
  const camera=new T.PerspectiveCamera(22,1,.08,160);
  const controls=new OrbitControls(camera,renderer.domElement);
  Object.assign(controls,{enablePan:false,minPolarAngle:.69,maxPolarAngle:1.30,minAzimuthAngle:-.70,maxAzimuthAngle:.70,zoomSpeed:.68});
  const M=vatLieu(), targets=[];
  const defaultBox=new T.BoxGeometry(1,1,1);
  function part(geometry,material,x,y,z,parent=world){
    const m=new T.Mesh(geometry,material);
    m.position.set(x,y,z);parent.add(m);m.castShadow=true;m.receiveShadow=true;return m;
  }
  function box(x,y,z,w,h,d,material,parent){
    const m=part(defaultBox,material,x,y,z,parent);m.scale.set(w,h,d);return m;
  }
  function cylinder(x,y,z,top,bottom,h,material,parent){
    return part(new T.CylinderGeometry(top,bottom,h,24),material,x,y,z,parent);
  }
  function pipe(points,r,mat){
    const path=new T.CurvePath();
    for(let i=1;i<points.length;i++)path.add(new T.LineCurve3(vec(...points[i-1]),vec(...points[i])));
    return part(new T.TubeGeometry(path,points.length*6,r,10,false),mat,0,0,0);
  }
  function pick(object,id){
    object.traverse(m=>{
      if(!m.isMesh)return;
      m.userData.lessonAction=id;
      targets.push(m);
    });
    return object;
  }
  function zoneHit(x,y,z,w,h,d,id) {
    const hit=box(x,y,z,w,h,d,new T.MeshBasicMaterial({visible:false}));
    hit.castShadow=false;hit.receiveShadow=false;pick(hit,id);
  }

  world.add(new T.HemisphereLight('#deedff','#8f866c',.92));
  const sun=new T.DirectionalLight('#fff0d3',2.15);
  sun.position.set(-7,8,4);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);
  Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:.1,far:36});
  sun.shadow.normalBias=.008;world.add(sun);
  world.add(phongXa({y0:-1.1,water:false}));
  const surround=finish(M.betong,'#b3b8a6');
  const floor=part(new T.PlaneGeometry(110,110),surround,0,-.27,0);
  floor.rotation.x=-Math.PI/2;floor.castShadow=false;
  const ground=M.betong.clone();
  ground.color.set('white');
  ground.map=canvasTexture(2240,1344,(c,w,h)=>{veMatDat(c,w,h,{w:W,d:D,seed:16,
    roads:[{z0:2.22,z1:3.28}],grass:[{z0:-4.2,z1:-3.32},{z0:3.48,z1:4.2}],
    zones:[
      {x:-3.70,z0:-2.63,z1:1.58,w:5.50,fill:'rgba(209,199,183,.27)',line:'#a39680'},
      {x:3.0,z0:-2.4,z1:1.72,w:6.60,fill:'rgba(175,195,149,.48)',line:'#98ad96'}
    ]});paintSurfaces(c,w,h);});
  box(0,-.12,0,W,.24,D,M.betong);
  const pavement=part(new T.PlaneGeometry(W,D),ground,0,.006,0);
  pavement.rotation.x=-Math.PI/2;pavement.castShadow=false;
  const blocks=[['hang-rao',-3.65,-2.5,{len:5.36}],
    ['nguoi',-2.06,.93,{}],['nguoi',3.69,.75,{}],
    ['cot-den',-4.65,1.95,{}],['cot-den',.80,1.95,{}],['cot-den',5.5,1.95,{}],
    ['bui',5.38,.12,{r:.2}],['bui',5.43,-.24,{r:.16}]];
  world.add(raiBoiCanh(blocks,.015));
  const masonry=buildDistrict({world,M,box,part,cylinder,finish,canvasTexture});

  /* Dẫn khí qua tháp hấp thụ trước khi ra ống khói. Ống, gân bồn và sàn thao tác có tỉ lệ riêng. */
  const brick=masonry, dark=finish(M.toi,'#424849');
  pick(cylinder(stack.x,1.90,stack.z,.16,.30,3.8,brick),'factory');
  for(let k=0;k<9;k++){
    const y=.34+k*.39, r=.30-(y/3.8)*.14+.006;
    cylinder(stack.x,y,stack.z,r,r,.035,M.thep);
  }
  const mouth=cylinder(stack.x,3.805,stack.z,.154,.154,.016,dark);
  pick(mouth,'factory');zoneHit(stack.x,2.55,stack.z,.65,2.55,.65,'factory');
  const scrubX=-1.82,scrubZ=.12;
  box(scrubX,.095,scrubZ,1.22,.18,1.05,M.betong);
  pick(cylinder(scrubX,1.01,scrubZ,.41,.41,1.67,M.son2),'filter');
  pick(cylinder(scrubX,1.94,scrubZ,.18,.41,.19,M.son2),'filter');
  for(const y of [.35,.84,1.34,1.80])cylinder(scrubX,y,scrubZ,.423,.423,.037,M.thep);
  pipe([[-4.6,.9,-.94],[-4.6,.9,.14],[-2.18,.9,.14]],.12,M.sonToi);
  pipe([[scrubX,2.02,scrubZ],[scrubX,2.30,scrubZ],[scrubX,2.30,-.88],[-3.94,2.30,-.88]],.13,M.thep);
  for(const x of [-2.11,-1.94])box(x,.94,.53,.018,1.66,.026,M.vang);
  for(let y=.20;y<1.74;y+=.142)box(-2.025,y,.53,.17,.018,.026,M.vang);
  const walkway=finish(M.thep,'#647075');
  cylinder(scrubX,1.78,scrubZ,.54,.54,.045,walkway);
  for(let k=0;k<12;k++){
    const a=k*Math.PI/6;
    cylinder(scrubX+.52*Math.cos(a),1.86,scrubZ+.52*Math.sin(a),.007,.007,.15,M.vang);
  }
  for(const y of [1.87,1.94]){
    const rail=part(new T.TorusGeometry(.52,.007,5,48),M.vang,scrubX,y,scrubZ);rail.rotation.x=Math.PI/2;
  }
  for(const x of [-4.45,-3.25]){
    box(x,.37,.14,.085,.72,.15,M.thep);
    box(x,.075,.14,.27,.14,.28,M.betong);
  }
  const valve=pick(part(new T.TorusGeometry(.128,.019,8,24),M.do,-1.75,.91,.578),'filter');
  box(-1.75,.91,.581,.21,.022,.03,M.do);
  zoneHit(scrubX,1.11,scrubZ,1.12,2.15,1.15,'filter');

  /* Trạm cạnh hồ hứng trực tiếp nước mưa. */
  box(gauge.x,.057,gauge.z,.62,.1,.46,M.betong);
  cylinder(gauge.x,.36,gauge.z,.043,.046,.62,M.thep);
  pick(box(gauge.x,.56,gauge.z,.25,.32,.18,M.son),'rain');
  box(gauge.x,.59,gauge.z+.097,.163,.11,.013,M.kinhToi);
  pick(cylinder(gauge.x,.80,gauge.z,.164,.038,.18,M.thep),'rain');
  cylinder(gauge.x,.895,gauge.z,.14,.14,.008,M.kinhToi);
  zoneHit(gauge.x,.54,gauge.z,.62,1.08,.54,'rain');
  const stone=finish(M.betong,'#d6c9af');
  for(const [y,w,h,d] of [[.08,.85,.16,.60],[.20,.73,.12,.51],[.64,.53,.80,.26],[1.08,.62,.10,.32]]){
    box(5.27,y,1.02,w,h,d,stone);
  }

  const tyres=finish(M.toi,'#31373a');
  function vehicle(x,z,paint,reverse){
    const car=new T.Group();
    box(0,.135,0,.59,.15,.235,paint,car);
    box(-.025,.247,0,.33,.112,.20,M.kinhToi,car);
    box(-.025,.312,0,.32,.025,.202,paint,car);
    for(const side of [-1,1]){
      box(-.025,.244,side*.103,.018,.11,.008,paint,car);
      for(const wheelX of [-.185,.18]){
        const wheel=cylinder(wheelX,.093,side*.107,.072,.072,.045,tyres,car);
        wheel.rotation.x=Math.PI/2;
      }
    }
    box(.295,.15,0,.012,.027,.19,M.son2,car);
    car.position.set(x,0,z);car.rotation.y=reverse?Math.PI:0;
    pick(car,'traffic');world.add(car);return car;
  }
  const cars=[vehicle(-2.45,2.97,M.xanh,false),vehicle(.72,2.50,M.son2,true),vehicle(4.45,2.97,M.sonToi,false)];
  zoneHit(-2.45,.2,2.97,1.04,.54,.65,'traffic');

  /* Các hạt màu là lớp chỉ thị. Khói được thể hiện bằng cụm hơi mềm, không coi độ đen là pH. */
  const soft=mistTexture();
  function vapor(color,opacity) {
    const p=new T.Sprite(new T.SpriteMaterial({map:soft,color,opacity,transparent:true,depthWrite:false,toneMapped:false}));
    world.add(p);return p;
  }
  const cloudMap=cloudTexture(canvasTexture);
  const clouds=[], acidTint=new T.Color('#c4aa83');
  for(const [x,y,z,w,h,opacity] of [[2.95,4.23,-1.58,5.7,1.75,.64],[2.54,4.49,-.64,4.95,1.83,.96]]){
    const cloud=new T.Sprite(new T.SpriteMaterial({map:cloudMap,opacity,transparent:true,depthWrite:false,toneMapped:false}));
    cloud.position.set(x,y,z);cloud.scale.set(w,h,1);world.add(cloud);clouds.push(cloud);
  }
  const plumes=Array.from({length:19},()=>vapor('#87949c',.42));
  const exhaust=Array.from({length:8},()=>vapor('#8c929b',.46));
  const dropCount=120, coords=new Float32Array(dropCount*6);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.BufferAttribute(coords,3).setUsage(T.DynamicDrawUsage));
  const rain=new T.LineSegments(geometry,new T.LineBasicMaterial({color:'#597d98',transparent:true,opacity:.7}));
  rain.frustumCulled=false;world.add(rain);
  function weather(s){
    const time=s.time||0;
    const phase=s.progress||0;
    for(const cloud of clouds)cloud.material.color.set('#ffffff').lerp(acidTint,s.running?T.MathUtils.smoothstep(phase,.18,.53):0);
    const drift=(p,i,origin,end,count,rate,width)=>{
      const t=(time*rate+i/count)%1;
      p.position.lerpVectors(origin,end,t);
      p.position.y+=Math.sin(t*Math.PI)*.46+Math.sin(i*16)*t*.14;
      p.position.z+=Math.sin(i*13)*t*.24;
      p.scale.setScalar(width*(.16+t));
      p.material.opacity=Math.sin(Math.PI*t)*.50;
    };
    const end=vec(2.9,4.5,-.7);
    plumes.forEach((p,i)=>{p.visible=s.running&&i<(s.factory==='cao'?19:11);
      if(p.visible)drift(p,i,stack,end,plumes.length,.31,2.0);});
    exhaust.forEach((p,i)=>{p.visible=s.running&&i<(s.traffic==='cao'?8:4);
      if(p.visible)drift(p,i,vec(-2.72,.14,2.97),end,exhaust.length,.29,1.1);});
    rain.visible=s.running&&phase>.40;
    if(rain.visible){
      const activePh=s.result?.ph ?? s.rainPH;
      rain.material.color.set(rainColor(activePh));
      for(let i=0;i<dropCount;i++){
        const t=(time*1.22+i*.618)%1, x=.97+(i*.754877%1)*4.3, z=-1.63+(i*.56984%1)*3.02;
        const off=i*6,y=3.93-t*3.76;
        coords.set([x+t*.17,y,z,x+t*.17+.007,y-.13,z],off);
      }
      geometry.attributes.position.needsUpdate=true;
    }
  }

  const anchors={
    factory:vec(-5.38,1.02,.44),filter:vec(-1.35,2.36,.45),
    traffic:vec(-3.37,.08,3.74),rain:vec(3.65,1.19,.86)
  };
  const names={factory:'Nhà máy',traffic:'Giao thông',filter:'Tháp xử lí',rain:'Trạm hứng mưa'};
  const buttons={};
  for(const id of Object.keys(anchors)){
    const button=document.createElement('button');
    button.type='button';button.dataset.action=id;
    button.style.cssText='position:absolute;transform:translate(-50%,-50%);padding:3px 7px;border:1px solid #b9c9cd;border-radius:12px;background:#fffffff2;color:#203742;font:600 12px "IBM Plex Sans",system-ui;white-space:nowrap;cursor:pointer';
    button.onclick=()=>action(id);
    host.append(button);buttons[id]=button;
  }
  const ray=new T.Raycaster();
  let pointer=null;
  const canvas=renderer.domElement;
  canvas.addEventListener('pointerdown',e=>{pointer=[e.clientX,e.clientY];});
  canvas.addEventListener('pointerup',e=>{
    if(!pointer||Math.hypot(e.clientX-pointer[0],e.clientY-pointer[1])>6)return;
    const r=canvas.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2(2*(e.clientX-r.x)/r.width-1,1-2*(e.clientY-r.y)/r.height),camera);
    const hit=ray.intersectObjects(targets.filter(obj=>obj.visible&&obj.parent.visible),false)[0];
    if(hit)action(hit.object.userData.lessonAction);
  });
  let width=0,height=0,dirty=true,previous='';
  controls.addEventListener('change',()=>{dirty=true;});
  return s=>{
    if(!host.clientWidth||!host.clientHeight)return;
    if(width!==host.clientWidth||height!==host.clientHeight){
      width=host.clientWidth;height=host.clientHeight;
      renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();
      const distance=Math.max(18.2,36.6/camera.aspect);
      controls.target.set(0,1.75,0);
      camera.position.copy(controls.target).add(vec(.10,.73,1).normalize().multiplyScalar(distance));
      controls.minDistance=distance*.62;controls.maxDistance=distance*1.35;controls.update();dirty=true;
    }
    const key=[s.step,s.filter,s.traffic,s.factory,s.result?.ph,s.running,s.seen.join(',')].join('|');
    if(previous===key&&!s.running&&!dirty)return;
    renderer.shadowMap.needsUpdate=previous!==key||dirty;
    previous=key;dirty=false;
    weather(s);
    cars[1].visible=s.traffic==='cao';
    valve.rotation.z=s.filter?Math.PI/2:0;
    valve.material=s.filter?M.luc:M.do;
    renderer.render(world,camera);
    for(const [id,p] of Object.entries(anchors)){
      const b=buttons[id], pos=p.clone().project(camera);
      let label=names[id];
      if(id==='filter')label+=s.filter?' · bật':' · tắt';
      if(id==='rain'&&s.result)label+=' · pH '+s.result.ph.toLocaleString('vi-VN',{minimumFractionDigits:2,maximumFractionDigits:2});
      b.textContent=label;
      const half=b.offsetWidth/2+3;
      b.style.left=Math.max(half,Math.min(width-half,(pos.x+1)*width/2))+'px';
      b.style.top=Math.max(14,Math.min(height-14,(1-pos.y)*height/2))+'px';
      b.disabled=s.running;
    }
  };
}
