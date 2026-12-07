import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createStage } from '../../kit/stage.js';
import { bindSafeArea } from '../../shell/labui.js';
import { detectorStatus } from './pho.js';
import { ionPosition } from './may.js';
import { vialLabels } from './gia_mau.js';

const meters = 1 / 8;
const samples = ['Cl', 'Cu', 'Mg'];
const parts = [
  ['sample', 'Cửa mẫu', 'Cum_nap', 'TagSample'],
  ['cut', 'Buồng phân tích', 'Cum_buong', 'TagCut'],
  ['scan', 'Detector · đo phổ', 'Cum_detector', 'TagScan']
];
const view = {target: [-.035 * meters, .32 * meters, .08 * meters], w: 2.77 * meters,
  h: 1.09 * meters, az: -4, el: 14, fov: 24, swing: 30, elMin: 4, elMax: 24, maxDist: 1.5};

export async function loadMachine(){
  const url = new URL('../../../assets/models/h10_khoi_pho_ke/khoi_pho_ke.glb', import.meta.url);
  const {scene} = await new GLTFLoader().loadAsync(url.href);
  const needed = [...parts.flatMap(p => p.slice(2)), ...samples.flatMap(s => ['Cum_'+s, 'Tag'+s]),
    'BanLeNap','NapBuong','PhoDetector','PhoMayTinh','NutDo','CuaNap','KheNguon','IonStart',
    ...[0,1,2].flatMap(i => ['IonEnd'+i,'IonApex'+i,'BanThu_'+i])];
  const missing = needed.filter(name => !scene.getObjectByName(name));
  if(missing.length) throw Error('GLB thiếu bộ phận '+missing.join(', '));
  return scene;
}

export function createView(host, screen, action, {shell, model}){
  const stage = createStage(host, {smooth:true, leader:true, oversample:1.5, maxRatio:1.5, adaptiveQuality:true});
  const {scene,camera,renderer} = stage;
  model.scale.setScalar(meters);
  scene.add(model);
  model.updateMatrixWorld(true);
  const node = name => model.getObjectByName(name);
  const point = name => node(name).getWorldPosition(new T.Vector3());
  model.traverse(o => {
    if(!o.isMesh) return;
    o.receiveShadow = true;
    o.castShadow = !o.userData.bongTiepXuc && !/tuongPhong|oKinh/.test(o.material.name);
  });
  camera.near = .002;
  camera.updateProjectionMatrix();
  const key = scene.children.find(o => o.isDirectionalLight);
  key.position.set(-.35,.45,-.15);
  Object.assign(key.shadow.camera,{left:-.30,right:.30,top:.27,bottom:-.27,near:.03,far:1.2});
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.normalBias = .00012;
  key.shadow.bias = -.00012;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  stage.focus(view,true);

  const items = {};
  for(const [id,label,group,anchor] of parts){
    items[id] = {id,spec:{tag:label},obj:node(group),touch:true};
    stage.pickable(node(group),id);
    stage.addTag(id,label,point(anchor),{color:'#637c83',onClick:()=>action(id)});
  }
  for(const element of samples) stage.pickable(node('Cum_'+element),'vial:'+element);
  stage.setHoverHandler(()=>{});
  stage.setPickHandler(id => {
    if(id.startsWith('vial:')) action('sample', id.slice(5));
    else action(id);
  });
  const lid = node('BanLeNap');
  const display = new T.CanvasTexture(screen);
  display.colorSpace = T.SRGBColorSpace;
  display.flipY = false;
  const displayMaterial = new T.MeshBasicMaterial({map:display,toneMapped:false});
  node('PhoMayTinh').material=displayMaterial;
  const statusCanvas=document.createElement('canvas');
  statusCanvas.width=320;
  statusCanvas.height=176;
  const statusTexture=new T.CanvasTexture(statusCanvas);
  statusTexture.colorSpace=T.SRGBColorSpace;
  statusTexture.flipY=false;
  node('PhoDetector').material=new T.MeshBasicMaterial({map:statusTexture,toneMapped:false});

  const source = point('IonStart');
  const marker = new T.Vector3();
  const paths = [0x80decb,0xf4ca78,0x81baff].map((color,i)=>{
    const end = point('IonEnd'+i), apex = point('IonApex'+i);
    const [x0,y0] = ionPosition(i,0), [xm] = ionPosition(i,.5), [,y1] = ionPosition(i,1);
    function position(t,out){
      const [x,y] = ionPosition(i,t);
      out.lerpVectors(source,end,(y-y0)/(y1-y0));
      out.x += (apex.x-source.x)*(x-x0)/(xm-x0);
      return out;
    }
    const pts = Array.from({length:49},(_,k)=>position(k/48,new T.Vector3()));
    const material = new T.MeshBasicMaterial({color,toneMapped:false});
    const path = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),48,.0045*meters,7,false),material);
    const ion = new T.Mesh(new T.SphereGeometry(.013*meters,12,8),material);
    scene.add(path,ion);
    return {path,ion,position};
  });
  const labelVials = vialLabels(host,action);
  const vialAnchors = samples.map(s=>point('Tag'+s));
  const corner = new T.Vector3();
  stage.monRect = () => Object.values(items).map(it=>{
    it.obj.updateWorldMatrix(true,true);
    let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity;
    it.obj.traverseVisible(mesh=>{
      if(!mesh.isMesh) return;
      if(!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
      const box=mesh.geometry.boundingBox;
      for(let k=0;k<8;k++){
        corner.set(k&1?box.max.x:box.min.x,k&2?box.max.y:box.min.y,k&4?box.max.z:box.min.z)
          .applyMatrix4(mesh.matrixWorld).project(camera);
        const x=(1+corner.x)*host.clientWidth/2, y=(1-corner.y)*host.clientHeight/2;
        l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
      }
    });
    return {id:it.id,ban:'khoipho',l,r,t,b};
  });
  if(shell) bindSafeArea(shell,stage);
  let previousCut=-1, version=-1, previousStep=-1;
  function draw(s){
    if(s.step!==previousStep){
      stage.focus({...view, el:s.step===0?14:8, cy:s.step===0?.5:.43,w:s.step===0?view.w:2.93*meters},previousStep<0);
      previousStep=s.step;
    }
    if(s.cut!==previousCut){
      lid.rotation.x=-1.822*s.cut;
      renderer.shadowMap.needsUpdate=true;
      previousCut=s.cut;
    }
    paths.forEach(({ion,path,position},i)=>{
      path.visible=s.cut>.8 && i<s.fractions.length;
      ion.visible=path.visible && s.running && s.fractions[i]>0;
      if(ion.visible) position(s.progress*2%1,ion.position);
    });
    if(version!==s.screenVersion){
      display.needsUpdate=true;
      detectorStatus(statusCanvas,s);
      statusTexture.needsUpdate=true;
      version=s.screenVersion;
    }
    labelVials(s,i=>{
      marker.copy(vialAnchors[i]).project(camera);
      return [(1+marker.x)*host.clientWidth/2,(1-marker.y)*host.clientHeight/2];
    });
  }
  return Object.assign(draw,{stage,benches:{khoipho:{items}}});
}
