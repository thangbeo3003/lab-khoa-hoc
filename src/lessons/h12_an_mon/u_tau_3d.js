import {seaRust,metals} from './mo_hinh.js';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/addons/OrbitControls.js';
import {vatLieu} from '../../kit/chat_lieu.js';

const source=new URL('../../../assets/models/h12_an_mon/',import.meta.url);
const images=new T.TextureLoader();
const [{scene:portModel},sky,reflections]=await Promise.all([
  new GLTFLoader().loadAsync(new URL('cang_tau.glb',source).href),
  images.loadAsync(new URL('troi_bien.webp',source).href),
  images.loadAsync(new URL('anh_sang_cang.webp',source).href)
]);
for(const panorama of [sky,reflections]){
  panorama.mapping=T.EquirectangularReflectionMapping;
  panorama.colorSpace=T.SRGBColorSpace;
}

export function shipyard(host,act){
  const scene=new T.Scene(), renderer=new T.WebGLRenderer({antialias:true,alpha:false});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  renderer.setClearColor('#d8e6eb');host.append(renderer.domElement);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;
  scene.background=sky;scene.backgroundIntensity=1.13;
  const pmrem=new T.PMREMGenerator(renderer);
  scene.environment=pmrem.fromEquirectangular(reflections).texture;
  scene.environmentIntensity=.64;
  pmrem.dispose();
  const camera=new T.PerspectiveCamera(31,1,.002,80);
  const orbit=new OrbitControls(camera,renderer.domElement);orbit.enablePan=false;
  orbit.minPolarAngle=.65;orbit.maxPolarAngle=1.47;orbit.minAzimuthAngle=-.64;orbit.maxAzimuthAngle=.64;
  const yard=new T.Group();yard.scale.setScalar(1/8);scene.add(yard);
  const M=vatLieu();
  const tint=(base,color)=>{const m=base.clone();m.color.set(color);return m;};
  const navy=tint(M.xanh,'#285066'), oxide=tint(M.son,'#903e32'),deck=tint(M.son,'#afafa0'),copper=tint(M.thep,'#b56b48'),wood=tint(M.betong,'#886a48');
  const glass=M.kinhToi.clone();glass.color.set('#91b8c3');glass.transparent=true;glass.opacity=.25;glass.depthWrite=false;
  const water=tint(M.xanh,'#3a6e73');water.transparent=true;water.opacity=.9;water.depthWrite=false;water.roughness=.25;water.metalness=.20;
  const liquid=glass.clone();liquid.color.set('#72aaaa');liquid.opacity=.28;
  const rust=tint(M.betong,'#9c482b');
  const cube=new T.BoxGeometry(), hits=[];
  function mesh(g,m,x,y,z,parent=yard,key){
    const obj=new T.Mesh(g,m);obj.position.set(x,y,z);parent.add(obj);obj.receiveShadow=!m.transparent;
    if(key){obj.userData.action=key;hits.push(obj);}return obj;
  }
  function box(x,y,z,w,h,d,m,parent=yard,key){const o=mesh(cube,m,x,y,z,parent,key);o.scale.set(w,h,d);return o;}
  function cyl(x,y,z,r,h,m,parent=yard,key,r2=r){
    return mesh(new T.CylinderGeometry(r,r2,h,24),m,x,y,z,parent,key);
  }
  const V=(x,y,z)=>new T.Vector3(x,y,z);
  function beam(a,b,r,m,parent=yard){
    const v=V(...a),w=V(...b),axis=w.clone().sub(v);
    const o=cyl(0,0,0,r,axis.length(),m,parent);o.position.copy(v.add(w).multiplyScalar(.5));
    o.quaternion.setFromUnitVectors(V(0,1,0),axis.normalize());return o;
  }
  scene.add(new T.HemisphereLight('#eef5ff','#99a49c',.90));
  const sun=new T.DirectionalLight('#fff2d9',2.35);sun.position.set(-4,5,3);scene.add(sun);sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-2.6,right:2.6,top:2.6,bottom:-2.6,near:.1,far:16});
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(1024,1024);
  sun.shadow.normalBias=.003;sun.shadow.bias=-.00012;

  scene.fog=new T.Fog('#aebfc7',6.5,24);
  const sea=mesh(new T.PlaneGeometry(480,420),water,0,0,-60);sea.rotation.x=-Math.PI/2;sea.receiveShadow=true;
  const waveCanvas=document.createElement('canvas');waveCanvas.width=256;waveCanvas.height=128;
  const wave=waveCanvas.getContext('2d');
  const pixels=wave.createImageData(256,128);
  for(let y=0;y<128;y++)for(let x=0;x<256;x++){
    const u=x/256*2*Math.PI,v=y/128*2*Math.PI;
    const level=200+16*Math.sin(u+5*v+Math.sin(2*u+v))+10*Math.sin(3*u-7*v)+4*Math.sin(5*u+11*v);
    const offset=(y*256+x)*4;
    pixels.data.set([level,level,level,255],offset);
  }
  wave.putImageData(pixels,0,0);
  const ripple=new T.CanvasTexture(waveCanvas);ripple.wrapS=ripple.wrapT=T.RepeatWrapping;ripple.repeat.set(118,113);
  water.map=ripple;water.bumpMap=ripple;water.bumpScale=.032;
  box(0,-2.7,-60,480,.15,420,tint(M.betong,'#527971'));
  const port=portModel.clone(true);yard.add(port);
  const plating=port.getObjectByName('Hull'),witness=port.getObjectByName('SteelWitness'),hullRust=port.getObjectByName('RustWitness');
  if(!plating?.isMesh||!witness?.isMesh||!hullRust?.isMesh)throw Error('Mô hình cảng thiếu vỏ tàu hoặc vết thép cần thử.');
  const patch=witness.position.toArray();
  port.traverse(obj=>{
    if(!obj.isMesh)return;
    obj.castShadow=!/^(Coast|Quay)_/.test(obj.name);
    obj.receiveShadow=!obj.name.startsWith('Coast_');
  });
  for(const obj of [plating,witness,hullRust]){obj.userData.action='site';hits.push(obj);}
  /* Hốc kiểm tra ở cạnh cầu mở tầm nhìn xuống vị trí lắp dưới đường nước. */
  /* Giá thử đúng cỡ thực trên cầu tàu; máy quay tiến gần khi quan sát các ống. */
  const bench=new T.Group();bench.position.set(0,1.78,4.1);yard.add(bench);
  box(0,-.035,0,1.65,.07,.70,wood,bench,'rack');
  for(const x of [-.75,.75])for(const z of [-.27,.27])box(x,-.40,z,.05,.74,.05,M.thep,bench);
  const kit=new T.Group();kit.position.x=-.38;bench.add(kit);
  const vessel=(x,r,h,parent,key)=>{
    cyl(x,h*.5,0,r,h,glass,parent,key);
    cyl(x,h*.31,0,r*.96,h*.60,liquid,parent,key);
    const rim=mesh(new T.TorusGeometry(r,.0025,8,40),M.thep,x,h,0,parent,key);rim.rotation.x=Math.PI/2;
  };
  vessel(0,.115,.22,kit,'run');
  for(const [x,m] of [[-.048,M.thep],[.048,copper]])box(x,.146,0,.023,.236,.011,m,kit,'run');
  const pivot=cyl(.18,.026,.04,.018,.048,M.thep,kit,'switch');
  box(.245,.014,.04,.18,.022,.09,M.toi,kit,'switch');
  const lever=box(.23,.054,.04,.12,.013,.022,M.do,kit,'switch');
  const wire=(pts)=>{for(let i=1;i<pts.length;i++)beam(pts[i-1],pts[i],.004,M.toi,kit);};
  wire([[-.048,.26,0],[-.048,.29,-.05],[.18,.29,-.05],[.18,.048,.04]]);
  wire([[.048,.26,0],[.048,.27,.08],[.30,.27,.08],[.30,.042,.04]]);
  const bubbles=Array.from({length:12},()=>mesh(new T.SphereGeometry(.0045,8,6),M.son,0,0,0,kit));
  const rack=new T.Group();rack.position.x=.42;bench.add(rack);
  box(0,.026,0,.57,.026,.17,wood,rack,'rack');
  function timer(x,y,z,size,parent){
    box(x,y,z,size,size*.60,size*.26,M.toi,parent,'run');
    const dial=cyl(x,y,z+size*.14,size*.24,size*.025,M.son2,parent,'run');dial.rotation.x=Math.PI/2;
    beam([x,y,z+size*.17],[x+size*.11,y+size*.11,z+size*.17],size*.019,navy,parent);
  }
  timer(-.34,.076,.07,.115,rack);
  timer(-3.87,1.29,4.26,.63,yard);
  const wraps=[],patches=[];
  for(const [i,id] of ['Fe','Zn','Cu','Sn'].entries()){
    const x=(i-1.5)*.137;vessel(x,.038,.22,rack,id);
    cyl(x,.125,0,.0075,.141,M.thep,rack,id);cyl(x,.201,0,.014,.008,M.thep,rack,id);
    cyl(x,.047,0,.0075,.018,M.thep,rack,id,.0005);
    if(i){
      const points=Array.from({length:48},(_,j)=>V(.014*Math.cos(j*.40),.040*j/47,.014*Math.sin(j*.40)));
      wraps[i]=mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),48,.0055,8,false),i===2?copper:i===1?M.son2:M.sonToi,x,.093,0,rack,id);
    }
    patches.push(cyl(x,.114,.001,.009,.11,rust,rack,id));
  }
  const bracketDepth=patch[2]-.055;
  const bracket=box(-5.15,-.36,bracketDepth,.82,.22,.085,M.toi,yard,'bond');
  const anode=box(-5.15,-.36,bracketDepth+.085,.66,.16,.105,M.sonToi,yard,'bond');
  const strap=new T.Group();yard.add(strap);
  const leadDepth=bracketDepth+.18,terminal=[patch[0]-.17,patch[1]-.055,patch[2]+.013];
  beam([-5.39,-.36,bracketDepth+.135],[-5.39,-.56,leadDepth],.024,M.dong,strap);
  beam([-5.39,-.56,leadDepth],[terminal[0],-.56,leadDepth],.024,M.dong,strap);
  beam([terminal[0],-.56,leadDepth],terminal,.024,M.dong,strap);
  box(...terminal,.13,.14,.042,M.thep,yard,'bond');

  const stock=new T.Group();stock.position.set(-6.90,1.05,3.91);yard.add(stock);
  const znStock=box(-.35,.065,-.12,.49,.13,.21,M.son2,stock,'Zn');const cuStock=box(-.35,.065,.37,.49,.13,.21,copper,stock,'Cu');
  box(-.10,.045,1.55,.53,.08,.40,wood,stock,'bare');
  box(-.36,.10,.89,.78,.16,.48,M.thep,stock,'mass');
  box(-.36,.21,.89,.64,.06,.41,M.son2,stock,'mass');
  const carried=box(-7.02,1.42,3.98,.50,.12,.2,M.son2);
  const marker=mesh(new T.TorusGeometry(.51,.014,8,36),M.vang,patch[0],patch[1],patch[2]+.055);
  marker.scale.y=.49;
  const flow=new T.Group();flow.position.set(-5.12,-.19,2.03);yard.add(flow);
  beam([0,0,0],[.60,.11,0],.019,M.vang,flow);
  beam([.60,.11,0],[.49,.02,0],.025,M.vang,flow);beam([.60,.11,0],[.46,.15,0],.025,M.vang,flow);
  const ball=mesh(new T.SphereGeometry(.063,12,10),M.vang,-5,0,2);
  const ray=new T.Raycaster();let down,currentStep=-1,inspecting=false,dirty=true,prior='',w=0,h=0;
  orbit.addEventListener('change',()=>{dirty=true;});
  renderer.domElement.onpointerdown=e=>{down=[e.clientX,e.clientY];};
  renderer.domElement.onpointerup=e=>{
    if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return;
    const r=renderer.domElement.getBoundingClientRect();ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera);
    const hit=ray.intersectObjects(hits,false).find(t=>t.object.visible);
    if(!hit)return;
    if(currentStep===0){
      let object=hit.object;
      while(object&&object!==bench)object=object.parent;
      if(object===bench)return act('rack');
      if(hit.object===bracket)return act('site');
    }
    act(hit.object.userData.action);
  };
  function frame(i,inspect){
    const spec=inspect?[patch,3.8]:i===1?[[-.26,1.89,4.13],.72]:i===2?[[.42,1.91,4.10],.77]:i>=3?[[-5.35,.49,2.36],6.9]:[[-.30,2.15,.80],26.5];
    orbit.target.copy(V(...spec[0]).multiplyScalar(.125));
    const overview=i===0&&!inspect;
    const distance=Math.max(spec[1],spec[1]*(overview?1.48:1.60)/camera.aspect);
    const d=distance*.125*(overview&&camera.aspect>2.3?.79:1);
    camera.position.copy(orbit.target).add(V(i>=3?-.10:i===0?-.38:.05,inspect?.50:i>=3?.67:i===0?.115:.60,1).normalize().multiplyScalar(d));
    orbit.minDistance=d*.60;orbit.maxDistance=d*1.6;camera.near=i===1||i===2?.0005:.009;camera.updateProjectionMatrix();orbit.update();
  }
  function project(p){const v=V(...p).multiplyScalar(.125).project(camera);return [(v.x+1)*w/2,(1-v.y)*h/2];}
  return s=>{
    if(w!==host.clientWidth||h!==host.clientHeight||currentStep!==s.step||inspecting!==s.inspect){
      w=host.clientWidth;h=host.clientHeight;if(!w||!h)return;
      renderer.setSize(w,h,false);camera.aspect=w/h;frame(s.step,s.inspect);currentStep=s.step;inspecting=s.inspect;dirty=true;
    }
    const key=[s.step,s.closed,s.metal,s.fit.metal,s.fit.connected,s.fit.kg,s.held,s.seaRack,s.ready,s.sea.prediction,s.sea.aged,s.sea.order.join(','),Object.values(s.levels).join(','),s.row?.observation,s.seen.length,s.running].join('|');
    if(prior!==key||s.running||dirty){
      prior=key;dirty=false;
      water.opacity=s.step>=3||s.inspect?.20:.90;
      marker.visible=s.step===0&&s.inspect;
      hullRust.visible=s.step>=3&&s.hullState.rust>0;
      hullRust.scale.setScalar(Math.sqrt(s.hullState.rust));
      strap.visible=s.step>=3&&s.fit.connected;
      carried.visible=!!s.held&&s.step===3;carried.material=s.held==='Cu'?copper:M.son2;
      znStock.visible=s.step<3||s.held!=='Zn'&&s.fit.metal!=='Zn';
      cuStock.visible=s.step<3||s.held!=='Cu'&&s.fit.metal!=='Cu';
      bracket.visible=s.step===0||s.step>=3;anode.visible=s.step>=3&&!!s.fit.metal;anode.material=s.fit.metal==='Cu'?copper:M.son2;
      anode.scale.x=.66*(1-s.hullState.loss);
      lever.rotation.z=s.closed?0:.49;lever.position.y=pivot.position.y+(s.closed?.031:.059);
      bubbles.forEach((b,i)=>{b.visible=s.step===1&&!!s.row&&(s.closed||i<4);b.position.set((s.closed?.048:-.048)+.008*Math.sin(i*2.3),.063+.077*((i/12+s.progress*3)%1),.013);});
      patches.forEach((p,i)=>{
        const m=metals[i],age=s.levels[m]||0,extent=s.seaRack?seaRust[m]/4:m==='Fe'?.40:.87;
        p.visible=s.step===2&&m!=='Zn'&&age>0;
        p.scale.set(1.35,age*extent,1.35);p.position.y=.063+.055*p.scale.y;
      });
      wraps[1].scale.setScalar(1-.55*(s.levels.Zn||0));
      flow.visible=s.step>=3&&!!s.hullState.flow;
      flow.scale.x=s.hullState.flow<0?-1:1;flow.position.x=s.hullState.flow<0?-4.51:-5.12;
      flow.position.y=-.47;
      flow.position.z=leadDepth;
      ball.visible=flow.visible&&s.running;ball.position.set(flow.position.x+s.hullState.flow*(s.progress*3%1)*.60,-.47,leadDepth+.02);
      renderer.render(scene,camera);
    }else return;
    const anchors={electrodeZn:[-.428,2.09,4.10],electrodeCu:[-.332,2.09,4.10],site:patch,patch,rack:[0,2.1,4.10],switch:[-.13,1.8,4.14],run:s.step===1?[-.43,2.04,4.11]:s.step===2?[.08,1.80,4.20]:[-3.87,1.48,4.26],
      bond:[-5.15,-.65,leadDepth],bare:[-7.00,1.06,5.46],mass:[-7.26,1.26,4.80],Zn:[-7.26,1.16,3.79],Cu:[-7.26,1.16,4.28]};
    if(s.step===2)['Fe','Zn','Cu','Sn'].forEach((id,i)=>{anchors[id]=[.42+(i-1.5)*.137,2.02,4.10];});
    const screen=Object.fromEntries(Object.entries(anchors).map(([id,p])=>[id,project(p)]));
    if(s.seaRack)screen.toHull=[w*.73,h*.13];
    if(s.step===3){screen.Zn[0]-=55;screen.Cu[0]-=55;}
    return screen;
  };
}
