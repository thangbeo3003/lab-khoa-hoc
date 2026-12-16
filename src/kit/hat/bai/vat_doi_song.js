// Các vật dùng cùng viewBox với lớp chú thích SVG. Chỉ tạo lưới khi vào cảnh.
import * as T from 'three';
import {em} from './canh.js';
import {vet,cl,nhiet,diemSoi} from './thuc_hanh.js';
const tao={
 '10-01'({tru,them}){
   const profil=[[0,-118],[66,-118],[77,-114],[81,-103],[81,25],[77,43],[68,56],[53,67],[52,94]];
   [128,344].forEach((x,j)=>{
     const glass=them(new T.LatheGeometry(profil.map(([r,y])=>new T.Vector2(r,y)),80),x,229,0,0xa1c7e1,.42);
     glass.material.roughness=.15;
     const lid=tru(x,116,0,61,50,j?0x5748ea:0x188995);
     lid.rotation.x=.1;
     for(let i=0;i<26;i++){
       const a=i*Math.PI/13;
       tru(x+61*Math.sin(a),116+6*Math.cos(a),61*Math.cos(a),2,42,j?0x7166ed:0x2395a1).rotation.x=.1;
     }
     const powder=tru(x,272,0,76,130,0xfafcff);
     powder.rotation.x=.1;
     tru(x,344,0,72,7,0x97acbe).rotation.x=.06;
   });
   return ()=>{};
 },
 '10-15'({cau,tru}){
   const x=[112,327,573,788],rods=[];
   x.forEach((p,i)=>cau(p,233,0,!i||i===3?39:57,!i||i===3?0x899ab3:0x343d54));
   for(let i=0;i<3;i++)for(let j=0;j<(i===1?3:1);j++){
     const r=tru((x[i]+x[i+1])/2,233+[0,-26,26][j],0,8,x[i+1]-x[i],j?0xe57129:0x2563c5);
     r.rotation.z=Math.PI/2;rods.push([r,['trai','giua','phai'][i],j]);
   }
   return ({so:a={}})=>{for(const [r,key,j] of rods)r.visible=a[key]>j};
 },
 '10-29'({tru,hop,cau}){
   const water=tru(414,274,0,184,212,0x67c4ef,.35);
   water.rotation.x=.12;
   const grains=Array.from({length:35},()=>hop(0,0,0,12,12,12,0xf6f9ff));
   const muong=tru(0,191,0,8,264,0xa4b3c9),bau=cau(0,319,0,25,0x96a9c3);
   bau.scale.set(1,1.53,.46);
   return ({t,so:a={}})=>{
     const u=a.tha?em(t*2):0,d=a.khuay?em(t*2-1):0;
     grains.forEach((g,i)=>{
       g.position.set(-132+i%7*22+Math.sin(12*d+i)*d*68,157-i%5*11-u*(252-i%3*11)+d*(i%4)*32,i%5*11);
       g.rotation.set(.35,i+u*5,.2);g.scale.setScalar(1-d);
     });
     muong.position.x=bau.position.x=38+93*Math.sin(24*d);
     muong.position.z=bau.position.z=69*Math.cos(24*d);
   };
 },
 '11-26'({tru,cau}){
   const tubes=[237,663].map(x=>{
     tru(x,213,0,133,222,0x90b6df,.22).rotation.x=.105;
     tru(x,259,0,124,112,0x5bb7db,.74).rotation.x=.105;
     return Array.from({length:12},(_,i)=>cau(x-95+i*17,250,113,5+i%5,0xe8ffff));
   });
   return ({t})=>tubes.forEach((b,j)=>b.forEach((o,i)=>{
     o.visible=nhiet(t)>=diemSoi[j];
     o.position.y=-70+(i*43+t*460)%96;
   }));
 },
 '12-50'({cau,tru,hop}){
   const cards=[238,662].map((x,j)=>{
     hop(x,217,-53,365,307,10,0xfbfaff);
     cau(x,217,0,38,0x727b90);
     return Array.from({length:4},(_,i)=>({
       ball:cau(x,217,0,32,cl(j,i)?0x14884e:0x394ee1),rod:tru(x,217,0,7,108,0x8796ac)
     }));
   });
   return ({t,so:a={}})=>cards.forEach((card,j)=>card.forEach(({ball,rod},i)=>{
     const b=i*Math.PI/2+(j&&a.xoay?em(t)*Math.PI:0),x=238+j*424-450;
     ball.position.set(x+108*Math.cos(b),13-108*Math.sin(b),0);
     rod.position.set(x+54*Math.cos(b),13-54*Math.sin(b),0);rod.rotation.z=Math.PI/2-b;
   }));
 },
 '12-14'({tru,cau,hop}){
   const pan=tru(248,250,0,170,188,0x9faec6),liquid=tru(248,153,35,160,8,0xf6a92e);
   pan.rotation.x=liquid.rotation.x=.35;
   const beater=tru(248,115,38,9,109,0x6c7c94),blade=hop(248,163,36,97,15,19,0x475771);
   const foam=Array.from({length:20},(_,i)=>cau(0,0,0,3+i%4,0xffdf8e));
   return ({t})=>{
     beater.position.x=blade.position.x=-202+78*Math.cos(19*t);blade.rotation.y=t*22;
     foam.forEach((b,i)=>{
       const a=t*13+i*1.7,r=48+i%7*16;
       b.position.set(-202+r*Math.sin(a),86-r*.34*Math.cos(a),r*.95*Math.cos(a));
     });
   };
 },
 '12-26'({tru,hop,them}){
   them(new T.CylinderGeometry(92,34,114,48),146,154,0,0x859bb5);
   hop(176,241,0,239,93,93,0x465c7a).rotation.x=.15;
   hop(479,237,0,390,16,90,0x64b8b3).rotation.x=.12;
   const roll=tru(689,237,0,101,165,0x72c5bf),core=tru(689,237,0,31,172,0xd7eadf);
   roll.rotation.set(Math.PI*.43,0,.24);core.rotation.copy(roll.rotation);
   return ({t})=>{roll.scale.x=roll.scale.z=.55+.45*em(t)};
 },
 '12-31'({tru,cau}){
   const lamp=cau(591,126,0,79,0xd3e4f4,.85);
   tru(591,202,0,40,42,0x64778c);
   for(let i=0;i<3;i++)tru(591,192+i*12,0,42,6,0x9aabc3);
   tru(164,241,0,50,131,0x2e4466).rotation.x=.09;
   const top=tru(164,195,0,51,46,0xc87938);
   return ({so:a={}})=>{
     lamp.material.emissive.setHex(a.dong?0xffb534:0);
     top.position.y=a.dao?-50:35;top.position.z=3;
   };
 },
 '12-39'({tru,them}){
   const samples=[233,667].map((x,j)=>{
     const head=tru(x,75,0,34,89,0x919eb5);
     const tip=them(new T.CylinderGeometry(34,0,32,48),x,0,0,0x445573);
     const disk=tru(x,307,0,143,64,j?0xde8f49:0xeeb12d);
     disk.rotation.x=.19;
     const points=[0,10,20,30,42,55,85,143].map(r=>new T.Vector2(r,0));
     const surface=them(new T.LatheGeometry(points,80),x,268,0,j?0xde8f49:0xeeb12d);
     surface.material.side=T.DoubleSide;surface.rotation.x=.19;
     // Để hở mặt trên cho lưới biến dạng.
     disk.geometry.dispose();disk.geometry=new T.CylinderGeometry(143,143,64,80,1,true);disk.position.y=-70;
     return {head,tip,surface};
   });
   return s=>samples.forEach(({head,tip,surface},j)=>{
     const h=s.so?.ep?vet(s,!!j):0;
     const y=s.so?.ep?143+125*(em(s.t/.27)-em((s.t-.58)/.36))+h*(1-em((s.t-.58)/.36)):143;
     head.position.y=230-y+76;tip.position.y=230-y+16;
     const g=surface.geometry,p=g.attributes.position;
     for(let k=0;k<p.count;k++){
       const r=Math.hypot(p.getX(k),p.getZ(k));
       p.setY(k,-Math.max(0,h-.59*r));
     }
     p.needsUpdate=true;g.computeVertexNormals();
   });
 }
};
export function taoKhoi(div){
 let gl,update,scene,cam;
 return (id,s,w,h,zoom)=>{
   if(!tao[id]||!w||!h)return false;
   if(!gl){
     try{gl=new T.WebGLRenderer({antialias:true,alpha:true})}
     catch{ return false }
     gl.setPixelRatio(Math.min(2,Math.max(1.5,globalThis.devicePixelRatio)));
     div.append(gl.domElement);
     scene=new T.Scene();cam=new T.OrthographicCamera(-1,1,1,-1,.1,3000);cam.position.z=1400;
     const key=new T.DirectionalLight(0xfff7eb,2.3);
     key.position.set(-4,7,4);
     scene.add(key,new T.HemisphereLight(0xf5f9ff,0x95a4bc,1.95));
     const them=(g,x,y,z,color,opacity=1)=>{
       const m=new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.36,metalness:.16,transparent:opacity<1,opacity}));
       m.position.set(x-450,230-y,z);scene.add(m);return m;
     };
     update=tao[id]({them,
       cau:(x,y,z,r,...a)=>them(new T.SphereGeometry(r,52,36),x,y,z,...a),
       tru:(x,y,z,r,l,...a)=>them(new T.CylinderGeometry(r,r,l,72),x,y,z,...a),
       hop:(x,y,z,b,l,d,...a)=>them(new T.BoxGeometry(b,l,d),x,y,z,...a)});
   }
   if(gl.getContext().isContextLost())return false;
   if(cam.right!==w/2||cam.top!==h/2)gl.setSize(w,h,false);
   Object.assign(cam,{left:-w/2,right:w/2,top:h/2,bottom:-h/2,zoom:zoom*Math.min(w/900,h/460)});
   cam.updateProjectionMatrix();update(s);gl.render(scene,cam);return true;
 };
}
