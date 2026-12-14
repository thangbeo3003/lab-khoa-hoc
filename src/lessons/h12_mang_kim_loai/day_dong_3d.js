// Dùng cùng hình học ở bản xem thử và trong bài. Bài học có ô mạng riêng.
import * as T from 'three';
import {RoomEnvironment} from 'three/addons/RoomEnvironment.js';
import {oMang} from './mo_hinh.js';
const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
export function taoDayDong(cv,coMang=false){
const gl=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
gl.setPixelRatio(Math.min(2,devicePixelRatio));
const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,200);
const env=new T.PMREMGenerator(gl),room=new RoomEnvironment();
scene.environment=env.fromScene(room,.045).texture;env.dispose();room.dispose();
const key=new T.DirectionalLight(0xfff1df,2.6);key.position.set(4,7,5);scene.add(key);
const rim=new T.DirectionalLight(0xdceaff,1.2);rim.position.set(-4,4,-3);scene.add(rim);
const group=parent=>{const g=new T.Group();parent.add(g);return g};
const item=(parent,geo,mat)=>{const mesh=new T.Mesh(geo,mat);parent.add(mesh);return mesh};
const root=group(scene),wire=group(root),coat=group(wire),core=group(wire),cell=group(root);
const plastic=new T.MeshStandardMaterial({color:0x222834,roughness:.38,metalness:.03});
const copper=new T.MeshStandardMaterial({color:0xc66d42,metalness:.89,roughness:.28});
const end=new T.MeshStandardMaterial({color:0xe29a68,metalness:.74,roughness:.43});
const rail=new T.MeshStandardMaterial({color:0x949eb3,metalness:.51,roughness:.4});
const topBottom=[1,-1].map(sign=>{
 const shape=new T.Shape();shape.absarc(0,0,.91,0,Math.PI,false);
 shape.lineTo(-.662,0);shape.absarc(0,0,.662,Math.PI,0,true);shape.closePath();
 const geo=new T.ExtrudeGeometry(shape,{depth:5,curveSegments:56,bevelSegments:3,bevelThickness:.012,bevelSize:.009});
 const part=item(coat,geo,plastic);part.rotation.y=Math.PI/2;part.position.x=-3.8;
 if(sign<0)part.rotateZ(Math.PI);return part;
});
const wires=[];
for(let j=0;j<7;j++){
 const a=(j-1)*Math.PI/3,g=group(core),r=j?.432:0;
 g.position.set(0,r*Math.cos(a),r*Math.sin(a));
 const m=item(g,new T.CylinderGeometry(.213,.213,7.42,64,1,true),copper);m.rotation.z=Math.PI/2;m.position.x=-.09;
 for(const d of [-1,1]){const tip=item(g,new T.CircleGeometry(.213,64),end);tip.rotation.y=d*Math.PI/2;tip.position.x=m.position.x+3.71*d}
 wires.push(g);
}
if(coMang){
const lattice=oMang(1),ball=new T.SphereGeometry(.50,48,32);
for(const h of lattice.hat)item(cell,ball,copper).position.set(...h.p);
for(const a of lattice.hat)for(const b of lattice.hat){
 if(a.id>=b.id||a.phan!==1/8||b.phan!==1/8)continue;
 const A=new T.Vector3(...a.p),B=new T.Vector3(...b.p);if(A.distanceTo(B)>3.61)continue;
 const link=item(cell,new T.CylinderGeometry(.023,.023,3.6,12),rail);
 link.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.clone().sub(A).normalize());link.position.lerpVectors(A,B,.5);
}

}
return function ve(t,angle=0,tilt=0,zoom=1){
const W=cv.clientWidth,H=cv.clientHeight;gl.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();
 const t1=smooth((t-.08)/.21),t2=smooth((t-.33)/.25),t3=smooth((t-.62)/.16),t4=smooth((t-.67)/.23);
 topBottom.forEach((x,i)=>{x.position.y=(i?-1:1)*(t1*1.04+.55*t2);x.scale.set(1-t2,1-t2,1)});
 wires.forEach((x,i)=>{x.position.y=(i?.432*Math.cos((i-1)*Math.PI/3):0)+(i?-1.25:0)*t2;if(i)x.scale.setScalar(1-t2)});
 coat.visible=t2<.99;wires.forEach((x,i)=>x.visible=!i||t2<.99);wire.visible=t3<1;wire.rotation.set(.1,-.52-.26*t2,-.19);wire.position.x=-t3;wire.scale.setScalar(1-t3);
 cell.visible=t4>0;cell.scale.setScalar(.83*t4);cell.rotation.set(.36,-.9+.41*smooth((t-.76)/.24),-.09);
 root.rotation.set(tilt,angle,0);
 cam.position.set(0,0,Math.max(15.8,19.5/cam.aspect)*(1-.16*t2+.17*t4));
 cam.zoom=zoom;cam.updateProjectionMatrix();gl.render(scene,cam);

};
}
