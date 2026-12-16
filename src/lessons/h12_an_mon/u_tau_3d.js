import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {createStage} from '../../kit/stage.js'
import {bindSafeArea} from '../../shell/labui.js'
import {seaRust,metals} from './mo_hinh.js'
import {taoMatNuoc} from './nuoc.js'

const source=new URL('../../../assets/models/h12_an_mon/',import.meta.url)
const model=new GLTFLoader(),image=new T.TextureLoader()
const [{scene:port},{scene:equipment},sky,env]=await Promise.all([
  model.loadAsync(new URL('cang_tau.glb',source).href),
  model.loadAsync(new URL('gia.glb',source).href),
  image.loadAsync(new URL('troi_bien.webp',source).href),
  image.loadAsync(new URL('anh_sang_cang.webp',source).href)
])

// Tâm và kích thước theo mét trong cảnh, góc ngang, góc ngẩng và biên độ xoay theo độ.
const views={
  yard:[[-.62,2.35,1.3],19.9,9.2,-28,10,75],
  circuit:[[-1.02,1.946,3.8],.699,.393,10,18,23],
  rack:[[-1.956,1.924,3.8],.856,.43,0,12,19],
  dock:[[-3.89,.74,2.6],5,3.1,-18,36,16],
  patch:[[-4.802,-.176,1.84],2.47,1.34,-4.4,20.2,18]
}

export function shipyard(host,act,shell,readout){
  const yard=port.clone(),bench=equipment.clone()
  const stage=createStage(host,{smooth:true,maxRatio:1.65})
  const {scene,renderer,camera}=stage
  scene.children.filter(o=>o.isLight).forEach(o=>scene.remove(o))
  for(const map of [sky,env]){map.colorSpace=T.SRGBColorSpace;map.mapping=T.EquirectangularReflectionMapping}
  scene.background=sky;scene.environment=env;scene.backgroundIntensity=1.19;scene.fog=new T.Fog(0xb5cbdc,5.7,29)
  camera.near=.00055;camera.far=90;camera.updateProjectionMatrix()
  renderer.toneMapping=T.AgXToneMapping;renderer.toneMappingExposure=1.26
  const root=new T.Group()
  root.scale.setScalar(.125);root.add(yard,bench);scene.add(root)
  const sun=new T.DirectionalLight(0xfff4e8,3.55)
  sun.position.set(-4.1,4.65,1.8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
  Object.assign(sun.shadow.camera,{left:-1.78,right:1.78,top:1.78,bottom:-1.78,near:.1,far:18})
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00017;sun.shadow.normalBias=.00125
  scene.add(sun,new T.HemisphereLight(0xd7e9ff,0x958977,.69))
  const light=new T.PointLight(0xd2f1ff,0,.56,1.6);light.position.set(-.613,.009,.415);scene.add(light)
  const get=(group,n)=>{const ob=group.getObjectByName(T.PropertyBinding.sanitizeNodeName(n));if(!ob)throw Error(n);return ob}
  const tool=n=>get(bench,n),patch=get(yard,'SteelWitness'),rust=get(yard,'RustWitness')
  const unique=new Set()
  root.traverse(o=>{
    if(!o.isMesh)return
    const m=o.material
    if(m.transparent){m.depthWrite=false;o.renderOrder=m.name==='Dung dịch'?1:2}
    o.receiveShadow=true;o.castShadow=!m.transparent&&!/^(Coast|Harbour|Dua_|Tre_)/.test(o.name)
    if(m.map)m.map.anisotropy=4
    if(unique.has(m))return
    unique.add(m)
    m.envMapIntensity=m.transparent?1.08:.74
    if(m.name==='Kính buồng lái')m.envMapIntensity=1.48
    if(m.name==='Địa hình bờ Quy Nhơn')m.color.setRGB(.25,.56,.44)
    if(m.name==='Thép ở vết tróc'||m.name==='Cu thử'||m.name==='Inox')m.envMapIntensity=1.05
    if(m.name==='Kính dụng cụ'){m.roughness=.13;m.opacity=.175;m.side=T.FrontSide}
    if(m.name==='Dung dịch'){m.color.setHex(0x619da5);m.opacity=.195}
  })
  const sea=new T.MeshStandardMaterial({color:0x284e57,metalness:.09,roughness:.195,envMapIntensity:.50,transparent:true,opacity:.96,depthWrite:false})
  const plane=new T.Mesh(new T.PlaneGeometry(440,430),sea);plane.rotation.x=-Math.PI/2;plane.receiveShadow=true;plane.position.z=-55;root.add(plane)
  const size=256,data=new Uint8Array(size*size*4)
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const x=Math.PI*2*i/size,y=Math.PI*2*j/size
    const c=132+29*Math.sin(6*y+1.6*Math.sin(3*x+y)+.7*Math.sin(7*x-y))+18*Math.sin(x*3+11*y+2*Math.sin(4*y-x))+14*Math.cos(16*y-7*x+Math.sin(8*x))
    data.set([c,c,c,255],(i+j*size)*4)
  }
  const wave=new T.DataTexture(data,size,size);wave.wrapS=wave.wrapT=T.RepeatWrapping;wave.repeat.set(71,156);wave.magFilter=T.LinearFilter;wave.minFilter=T.LinearMipmapLinearFilter;wave.generateMipmaps=true;wave.needsUpdate=true
  sea.bumpMap=wave;sea.bumpScale=.0085
  const updateWater=taoMatNuoc(stage,plane,wave)
  const vec=(...v)=>new T.Vector3(...v)
  const mat=(color,metalness=.1)=>new T.MeshStandardMaterial({color,metalness,roughness:.52})
  const zinc=mat(0xc6d1d3,.52),cu=mat(0xc36a39,.52),oxide=mat(0x994524),shine=mat(0xe8ffff)
  const mesh=(g,m,x,y,z,p=root)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o}
  const link=new T.Group();root.add(link)
  function lead(a,b){
    const dir=vec(...b).sub(vec(...a))
    const rod=mesh(new T.CylinderGeometry(.017,.017,dir.length(),12),cu,...vec(...a).lerp(vec(...b),.5).toArray(),link)
    rod.quaternion.setFromUnitVectors(vec(0,1,0),dir.normalize())
  }
  lead([-5.38,-.396,2.01],[-5.38,-.58,2.01]);lead([-5.38,-.58,2.01],[-4.45,-.58,2.01]);lead([-4.45,-.58,2.01],[-4.45,-.32,1.86])
  mesh(new T.BoxGeometry(.09,.102,.052),zinc,-4.45,-.32,1.846,link)
  const block=mesh(new T.BoxGeometry(.66,.157,.109),zinc,-5.38,-.36,1.946)
  const flow=mesh(new T.SphereGeometry(.03,12,8),new T.MeshBasicMaterial({color:0xffce55}),0,-.58,2.03,link)
  const bubbles=Array.from({length:19},()=>mesh(new T.SphereGeometry(.004,10,7),shine,0,0,0))
  const tubes=metals.map(m=>tool(m==='Fe'?m:'Fe-'+m))
  const spots=tubes.map(({position:p})=>mesh(new T.CylinderGeometry(.0092,.0093,.14,14),oxide,p.x,1.85,p.z))
  const arm=tool('SwitchArm'),initialQ=arm.quaternion.clone(),initialP=arm.position.clone()
  const coil=tool('CoilZn'),pivot=vec(-.916,1.886,3.84)

  const bracket=tool('Gá cách điện'),stock={Zn:tool('Khối Zn'),Cu:tool('Khối Cu')}
  const carried=mesh(new T.BoxGeometry(.386,.094,.111),zinc,-4.08,.88,3.19)
  const arrow=mesh(new T.ConeGeometry(.052,.116,12),flow.material,-4.91,-.58,2.02,link)
  let state,view,time=0,opening=0
  const picks=[]
  function bindTargets(s){
    for(const o of picks)stage.unpickable(o)
    picks.length=0
    const add=(id,...objects)=>{
      for(const o of objects)if(o.visible){stage.pickable(o,id);picks.push(o)}
    }
    if(s.running)return
    if(s.step===0){
      add('site',get(yard,'Hull'),patch,bracket)
      add('rack',tool('Giá mẫu'),tool('Đế bốn mẫu'),tool('Cốc acid'),...tubes)
    }else if(s.step===1){
      add('switch',arm,tool('Khoá K'))
      add('run',tool('Cốc acid'),tool('Điện cực'),tool('Điện cực.001'))
    }else if(s.step===2){
      tubes.forEach((o,i)=>add(metals[i],o))
      add('run',tool('Đồng hồ'))
    }else if(s.step===3){
      add('bond',bracket,block)
      add('Zn',stock.Zn)
      add('Cu',stock.Cu)
      if(s.fit.metal==='Zn'&&!s.held)add('mass',tool('Cân Zn'))
      if(!s.held)add('run',tool('Đồng hồ'))
      if(s.held)add('bare',carried)
    }
  }
  stage.setPickHandler(act)
  stage.setHoverHandler(()=>{})

  const BX=new T.Box3(),PV=new T.Vector3();
  const monTheoBuoc=()=>({
      yard:{site:[get(yard,'Hull'),patch],rack:[tool('Giá mẫu')]},
      circuit:{run:[tool('Cốc acid'),arm,tool('Khoá K')]},
      rack:{rack:tubes},
      dock:{bond:[bracket,block],site:[patch],kho:[stock.Zn,stock.Cu,tool('Cân Zn')]},
      patch:{site:[patch],bond:[bracket,block]}
  })[view]
  stage.monRect=()=>{
      const w=host.clientWidth,h=host.clientHeight,ra=[];if(!w||!h||!state)return ra;
      camera.updateMatrixWorld();
      for(const [id,objs] of Object.entries(monTheoBuoc())){
          let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
          for(const ob of objs){
              if(!ob.visible)continue;ob.updateWorldMatrix(true,true);
              ob.traverseVisible(o=>{
                  if(!o.isMesh)return;BX.setFromObject(o);if(BX.isEmpty())return;
                  for(let q=0;q<8;q++){
                      PV.set(q&1?BX.max.x:BX.min.x,q&2?BX.max.y:BX.min.y,q&4?BX.max.z:BX.min.z).project(camera);if(PV.z>1)return;
                      const x=(PV.x*.5+.5)*w,y=(-PV.y*.5+.5)*h;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
                  }
              });
          }
          if(x1>x0&&y1>y0)ra.push({id,ban:'utau',l:x0,t:y0,r:x1,b:y1});
      }
      return ra;
  };
  // Chừa thêm chiều cao dòng kết quả ở góc dưới trái.
  if(shell)bindSafeArea(shell,stage,()=>readout&&readout.offsetHeight?readout.offsetHeight+6:0);
  stage.onFrame(dt=>{
    if(!state)return
    time+=dt
    const k=1-Math.exp(-7*dt),close=view==='patch'||view==='dock'
    sea.opacity+=((close ? .15 : .96)-sea.opacity)*k;light.intensity+=((close ? .065 : 0)-light.intensity)*k
    updateWater(time,view==='yard')
    wave.offset.x=time*.007;wave.offset.y=time*.017
    flow.position.x=-4.915+.93*((time*.62)%1-.5)*state.hullState.flow
    opening+=((state.closed?1:0)-opening)*k
    const q=new T.Quaternion().setFromAxisAngle(vec(0,0,1),-.606*opening)
    arm.position.copy(initialP).sub(pivot).applyQuaternion(q).add(pivot);arm.quaternion.copy(q).multiply(initialQ)
    bubbles.forEach((b,i)=>{
      b.visible=state.step===1&&!!state.row&&(state.closed||i<5)
      if(!b.visible)return
      const t=(time*.52+i*.287)%1
      b.position.set((state.closed?-1.057:-1.153)+Math.sin(i*6.8+t*7)*.01,1.84+t*.089,3.812+Math.cos(i)*.004)
      b.scale.setScalar(.56+.59*t)
    })
  })

  // Nhãn theo vị trí dụng cụ khi xoay cảnh bằng tay.
  function project(p,dx=0,dy=0){
    const v=p.clone().multiplyScalar(.125).project(camera)
    return [(v.x+1)*host.clientWidth/2+dx,(1-v.y)*host.clientHeight/2+dy]
  }
  function anchors(s){
    if(s.step===0)return {site:project(patch.position,0,-30),patch:project(patch.position),rack:project(tool('Đế bốn mẫu').position,0,34)}
    if(s.step===1)return {
      electrodeZn:project(vec(-1.153,2.065,3.8),0,-12),electrodeCu:project(vec(-1.057,2.065,3.8),0,-12),
      switch:project(tool('Khoá K').position,0,38),run:project(vec(-1.105,1.8,3.94),0,24)
    }
    if(s.step===2){
      const points={run:project(tool('Đồng hồ').position,0,52),toHull:[host.clientWidth*.73,host.clientHeight*.21]}
      tubes.forEach((o,i)=>{points[metals[i]]=project(vec(o.position.x,2.04,3.8),0,-16)})
      return points
    }
    return {
      patch:project(patch.position),bond:project(bracket.position,-21,37),
      Zn:project(stock.Zn.position,-47,-32),Cu:project(stock.Cu.position,42,-26),
      mass:project(tool('Cân Zn').position,-8,40),run:project(tool('Đồng hồ').position,-42,92),
      bare:project(vec(-4.8,.78,2.05))
    }
  }
  let pickKey=''
  function draw(s){
    if(!host.clientWidth||!host.clientHeight)return
    const inspect=s.inspect||s.step===4||(s.step===3&&s.running)
    const next=inspect?'patch':['yard','circuit','rack','dock'][s.step]||'dock'
    if(next!==view){
      view=next
      const [target,w,h,az,el,swing]=views[view]
      stage.focus({target:target.map(i=>i/8),w:w/8.32,h:h/8.32,az,el,fov:21,elMin:5,elMax:54,swing,dur:.75,maxDist:12},!state)
    }
    state=s
    const r=s.hullState,installed=s.step>=3&&s.fit.metal
    rust.visible=r.rust>0
    rust.scale.setScalar(Math.sqrt(r.rust))
    block.visible=!!installed
    block.material=installed==='Cu'?cu:zinc
    block.scale.x=1-r.loss
    link.visible=!!installed&&s.fit.connected
    arrow.visible=!!r.flow
    arrow.rotation.z=-r.flow*Math.PI/2
    flow.visible=arrow.visible&&s.running
    carried.visible=s.step===3&&!!s.held
    carried.material=s.held==='Cu'?cu:zinc
    for(const id of ['Zn','Cu'])stock[id].visible=s.step<3||s.held!==id&&installed!==id
    coil.scale.setScalar(1-.55*(s.levels.Zn||0))
    spots.forEach((o,i)=>{
      const id=metals[i],age=s.levels[id]||0
      const extent=s.seaRack ? seaRust[id]/4 : id==='Fe' ? .40 : .87
      const growth=extent*age
      o.visible=s.step===2&&id!=='Zn'&&growth>0
      o.scale.y=growth
      o.position.y=1.849+.07*growth
    })
    const key=[s.step,s.running,s.held,installed].join('|')
    if(key!==pickKey){bindTargets(s);pickKey=key}
    return anchors(s)
  }
  draw.stage=stage
  return draw
}
