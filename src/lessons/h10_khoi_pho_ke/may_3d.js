import * as T from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/RoomEnvironment.js';
import { vatLieu } from '../../kit/chat_lieu.js';
import { vialLabels } from './gia_mau.js';
import { ionPosition } from './may.js';
import { phongPhanTich } from './phong_phan_tich.js';

export function createView(host, screen, action, {cameraFrom=null}={}) {
  const scene = new T.Scene();
  scene.background = new T.Color('#e8eceb');
  const renderer = new T.WebGLRenderer({antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  host.append(renderer.domElement);
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:none';
  const studio = new RoomEnvironment();
  const pmrem = new T.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(studio,.035).texture;
  studio.dispose();
  pmrem.dispose();

  const camera = new T.PerspectiveCamera(24,1,.004,5);
  const controls = new OrbitControls(camera,renderer.domElement);
  Object.assign(controls,{enablePan:false,minDistance:.22,maxDistance:1.8,minPolarAngle:.64,
    maxPolarAngle:1.52,minAzimuthAngle:-.88,maxAzimuthAngle:.88});
  if(cameraFrom) controls.enabled=false;
  const room = new T.Group();
  room.scale.setScalar(1/8);
  scene.add(room);
  const M = vatLieu();
  /* Vân sơn và vân xước của kit được vẽ cho quy mô nhà máy. Hạ độ nổi ở quy mô bàn máy. */
  for(const mat of Object.values(M)) {
    if(mat.bumpMap) mat.bumpScale=.00025;
    if(mat.map) {
      /* Sơn tĩnh điện trong nhà sạch, chỉ dùng hạt mịn cho độ nhám. */
      mat.roughnessMap=M.thep.roughnessMap;
      mat.map=null;
    }
  }
  M.thep.roughness=.33;
  M.thep.metalness=.82;
  const texture = new T.CanvasTexture(screen);
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=renderer.capabilities.getMaxAnisotropy();
  const display=new T.MeshBasicMaterial({map:texture,toneMapped:false});
  const targets=[];
  function mesh(geo,mat,x,y,z,key,parent=room) {
    const obj=new T.Mesh(geo,mat);
    obj.position.set(x,y,z);parent.add(obj);
    obj.castShadow=mat!==display && !mat.transparent;
    obj.receiveShadow=true;
    if(key) {obj.userData.action=key;targets.push(obj);}
    return obj;
  }
  const box=(x,y,z,w,h,d,mat,key,parent)=>mesh(new T.BoxGeometry(w,h,d),mat,x,y,z,key,parent);
  const cylinder=(x,y,z,r,h,mat,key)=>mesh(new T.CylinderGeometry(r,r,h,24),mat,x,y,z,key);
  const tube=(coords,r,mat,key)=>mesh(new T.TubeGeometry(
    new T.CatmullRomCurve3(coords.map(p=>new T.Vector3(...p))),24,r,8,false),mat,0,0,0,key);
  function housing(x,y,z,w,h,d,mat,key,parent) {
    const shape=new T.Shape();
    const r=.019;
    shape.moveTo(r,0);shape.lineTo(w-r,0);shape.quadraticCurveTo(w,0,w,r);
    shape.lineTo(w,h-r);shape.quadraticCurveTo(w,h,w-r,h);
    shape.lineTo(r,h);shape.quadraticCurveTo(0,h,0,h-r);
    shape.lineTo(0,r);shape.quadraticCurveTo(0,0,r,0);
    return mesh(new T.ExtrudeGeometry(shape,{depth:d,bevelThickness:.006,bevelSize:.006,bevelSegments:3,curveSegments:5}),mat,x,y,z,key,parent);
  }
  function dial(x,y,z,r,d,mat,key) {
    const obj=cylinder(x,y,z,r,d,mat,key);obj.rotation.x=Math.PI/2;return obj;
  }

  function mark(text,x,y,z,width,height) {
    const card=document.createElement('canvas');
    card.width=640; card.height=96;
    const ctx=card.getContext('2d');
    ctx.fillStyle='#344148';ctx.font='500 60px system-ui';
    ctx.fillText(text,4,70);
    const map=new T.CanvasTexture(card);
    map.colorSpace=T.SRGBColorSpace;
    const ink=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false});
    mesh(new T.PlaneGeometry(width,height),ink,x,y,z);
  }
  const centers=phongPhanTich({box,cylinder,tube,M,display});
  for(const x of [-.64,.63]) for(const z of [-.22,.22]) cylinder(x,.023,z,.052,.046,M.toi);
  housing(-.755,.05,-.27,1.51,.66,.45,M.sonToi);
  housing(-.75,.056,.164,.315,.646,.09,M.son2,'sample');
  housing(.36,.056,.164,.39,.65,.095,M.son2,'scan');

  /* Đầu nạp nằm trong hốc, có khớp nối ống mao quản và mặt bích bắt vít. */
  housing(-.724,.26,.254,.258,.25,.012,M.toi,'sample');
  dial(-.595,.38,.28,.084,.04,M.thep,'sample');
  dial(-.595,.38,.31,.065,.022,M.sonToi,'sample');
  dial(-.595,.38,.329,.033,.023,M.dong,'sample');
  dial(-.595,.38,.343,.019,.008,M.toi,'sample');
  for(const x of [-.665,-.525]) for(const y of [.31,.45]) dial(x,y,.279,.009,.014,M.thep,'sample');
  dial(-.47,.55,.263,.018,.023,M.thep,'sample');
  mark('CỬA NẠP',-.583,.204,.264,.255,.032);
  tube([[-.595,.46,.295],[-.595,.53,.30],[-.58,.59,.275],[-.50,.59,.27],[-.47,.55,.26]],.008,M.thep,'sample');

  housing(.385,.376,.26,.348,.253,.013,M.toi,'scan');
  box(.559,.50,.279,.322,.217,.005,display,'scan');
  mark('KHỐI PHỔ KẾ',.563,.336,.27,.32,.034);
  dial(.65,.20,.273,.032,.018,M.thep,'scan');
  dial(.65,.20,.286,.022,.009,M.kinhToi,'scan');
  for(let i=0;i<7;i++) box(.416+i*.018,.144,.266,.008,.043,.007,M.toi,'scan');

  const cover=new T.Group();
  cover.position.set(-.037,.707,.252);room.add(cover);
  const lidFinish=M.son.clone(),handleFinish=M.thep.clone();
  for(const material of [lidFinish,handleFinish])material.transparent=true;
  housing(-.384,-.594,-.035,.768,.59,.040,lidFinish,'cut',cover);
  box(0,-.53,.013,.164,.018,.018,handleFinish,'cut',cover);
  housing(-.425,.056,.184,.775,.063,.075,M.son2,'cut');
  housing(-.424,.117,.174,.773,.585,.014,M.toi,'cut');
  /* Buồng phân tích có cửa ra của nguồn ion, cực từ và dãy thu ion. */
  const planeZ=.211;
  function point(i,t) {
    const [x,y]=ionPosition(i,t);
    return new T.Vector3(-.412+x*1.15,.646-y*.57,planeZ+.023);
  }
  const source=point(0,0);
  for(let i=0;i<3;i++) box(source.x-.09+i*.033,source.y,.209,.013,.057,.031,M.thep,'cut');
  dial(source.x+.118,.435,.204,.066,.02,M.thep,'cut');
  for(let i=0;i<3;i++) {
    const end=point(i,1);
    box(end.x-.029,end.y,.216,.048,.025,.029,M.dong,'cut');
  }

  const beams=[0x80decb,0xf4ca78,0x81baff].map((color,i)=>{
    const path=new T.CatmullRomCurve3(Array.from({length:41},(_,k)=>point(i,k/40)));
    const line=new T.Mesh(new T.TubeGeometry(path,48,.006,8,false),new T.MeshBasicMaterial({color,toneMapped:false}));
    const dot=new T.Mesh(new T.SphereGeometry(.016,12,10),new T.MeshBasicMaterial({color}));
    room.add(line,dot);return {line,dot};
  });

  scene.add(new T.HemisphereLight(0xe9f3ff,0xb8afa1,1.0));
  const sun=new T.DirectionalLight(0xfff5df,2.25);
  sun.position.set(-.32,.45,.20);
  sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-.36,right:.36,top:.32,bottom:-.32,near:.05,far:1.5});
  sun.shadow.normalBias=.00022;sun.shadow.bias=-.0001;
  scene.add(sun);

  const ray=new T.Raycaster();
  let start=null;
  renderer.domElement.addEventListener('pointerdown',e=>{start=[e.clientX,e.clientY];});
  renderer.domElement.addEventListener('pointerup',e=>{
    if(!start || Math.hypot(e.clientX-start[0],e.clientY-start[1])>6)return;
    const b=renderer.domElement.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),camera);
    const hit=ray.intersectObjects(targets,false)[0];
    if(hit){
      const [id,key]=hit.object.userData.action.split(':');
      action(id==='vial'?'sample':id,key);
    }
  });

  let width=0,height=0,version=-1,lastCut=-1,lastCount=-1,wasRunning=false;
  const placeVials=vialLabels(host,action);
  const tags=[['Cửa mẫu',-.60],['Buồng phân tích',-.035],['Detector',.56]].map(([label,x])=>{
    const chip=document.createElement('span');chip.className='ms-part';chip.textContent=label;
    host.append(chip);return {chip,x};
  });
  function project(x,y,z){
    const p=new T.Vector3(x,y,z).multiplyScalar(room.scale.x).project(camera);
    return [(1+p.x)*width/2,(1-p.y)*height/2];
  }
  let cameraChanged=true;
  controls.addEventListener('change',()=>{cameraChanged=true;});
  return state=>{
    if(width!==host.clientWidth || height!==host.clientHeight) {
      width=host.clientWidth;height=host.clientHeight;
      if(!width || !height)return;
      cameraChanged=true;
      camera.aspect=width/height;camera.updateProjectionMatrix();renderer.setSize(width,height,false);
      const dist=Math.max(.31,.67/camera.aspect);
      controls.target.set(-.029,.046,.012);
      camera.position.copy(controls.target).add(new T.Vector3(-.075,.27,1).normalize().multiplyScalar(dist));
      controls.update();
    }
    /* Trang so đặt hai máy ở cùng tư thế và cùng phép chiếu. */
    if(cameraFrom){
      cameraChanged ||= !camera.matrixWorld.equals(cameraFrom.matrixWorld) || !camera.projectionMatrix.equals(cameraFrom.projectionMatrix);
      camera.copy(cameraFrom,false);
    }
    if(!cameraChanged && version===state.screenVersion && lastCut===state.cut &&
       lastCount===state.fractions.length && !state.running && !wasRunning)return;
    renderer.shadowMap.needsUpdate=lastCut!==state.cut;
    lastCut=state.cut;lastCount=state.fractions.length;wasRunning=state.running;cameraChanged=false;
    cover.rotation.x=-state.cut*Math.PI*.58;
    /* Mờ nắp đã mở để vẫn thấy chùm ion khi nhìn chếch từ trên. */
    const fade=T.MathUtils.smoothstep(state.cut,.4,1);
    for(const piece of cover.children){
      piece.material.opacity=1-.87*fade;
      piece.material.depthWrite=fade===0;
      piece.castShadow=fade<.35;
    }
    beams.forEach(({line,dot},i)=>{
      line.visible=i<state.fractions.length && state.cut>.8;
      dot.visible=line.visible && state.running && state.fractions[i]>0;
      if(dot.visible)dot.position.copy(point(i,state.progress*2%1));
    });
    if(version!==state.screenVersion) {texture.needsUpdate=true;version=state.screenVersion;}
    renderer.render(scene,camera);
    for(const {chip,x} of tags){
      const [left,top]=project(x,.79,.25);
      chip.style.left=left+'px';chip.style.top=top+'px';
    }
    placeVials(state,i=>project(centers[i],.005,.41));

  };
}
