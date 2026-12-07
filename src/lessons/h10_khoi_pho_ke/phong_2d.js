import { boNhan } from '../../flat/nhan_so_do.js';
import { bindSafeArea } from '../../shell/labui.js';
import { vialLabels } from './gia_mau.js';
import { detectorStatus } from './pho.js';
import { ionPosition } from './may.js';

const assets=new URL('../../../assets/flat/h10_khoi_pho_ke/',import.meta.url);
const parts=[['sample','Cửa mẫu','TagSample'],['cut','Buồng phân tích','TagCut'],['scan','Detector · đo phổ','TagScan']];
const elements=['Cl','Cu','Mg'];
const colors=['#80decb','#f4ca78','#81baff'];

async function photo(url){
  const image=new Image();
  image.src=url.href;
  await image.decode();
  return image;
}

export async function loadRoom(){
  const [closed,open,vial,layout]=await Promise.all([
    photo(new URL('phong_dong.webp',assets)),
    photo(new URL('phong_mo.webp',assets)),
    photo(new URL('../lo_mau_thuy_tinh.webp',assets)),
    fetch(new URL('moc_anh.json',assets)).then(response=>{
      if(!response.ok) throw Error('Thiếu mốc ảnh phòng phân tích');
      return response.json();
    })
  ]);
  return {closed,open,vial,...layout};
}

export function createView(host,screen,action,{shell,room}){
  const canvas=document.createElement('canvas');
  canvas.style.cssText='display:block;width:100%;height:100%;touch-action:none';
  host.append(canvas);
  const ctx=canvas.getContext('2d');
  const status=document.createElement('canvas');
  status.width=320;
  status.height=176;
  const {closed,open,vial,width,height,fitWidth,anchors,regions,vials,screens}=room;
  const vialEntries=Object.entries(vials);
  const scale={dpr:1,k:1};
  let left=0,top=0,insets={l:0,r:0,t:0,b:0},step=0;
  const labels=boNhan({S:scale,ctx:()=>ctx,FONT:'"IBM Plex Sans", system-ui',META:{},
    VW:width,VH:height});
  const drawVials=vialLabels(host,action);
  let lastFrame='', lastInsets=null;
  document.fonts.ready.then(()=>{lastFrame='';});
  const positionCss=([x,y])=>[(left+x*scale.k)/scale.dpr,(top+y*scale.k)/scale.dpr];
  canvas.onclick=event=>{
    const bounds=canvas.getBoundingClientRect();
    const x=((event.clientX-bounds.left)*scale.dpr-left)/scale.k;
    const y=((event.clientY-bounds.top)*scale.dpr-top)/scale.k;
    const item=Object.entries(regions).find(([id,[l,t,r,b]])=>(step===1||!id.startsWith('vial:'))
      && x>=l && x<=r && y>=t && y<=b);
    if(!item) return;
    const [id,element]=item[0].split(':');
    action(id==='vial'?'sample':id,element);
  };

  const paths=colors.map((color,i)=>{
    const [sx,sy]=anchors.IonStart, [ex,ey]=anchors['IonEnd'+i];
    const [ax,ay]=anchors['IonApex'+i];
    const [x0,y0]=ionPosition(i,0),[xm]=ionPosition(i,.5),[,y1]=ionPosition(i,1);
    function at(t){
      const [x,y]=ionPosition(i,t);
      const u=(x-x0)/(xm-x0),v=(y-y0)/(y1-y0);
      return [sx+(ex-sx)*v+(ax-(sx+ex)/2)*u,sy+(ey-sy)*v+(ay-(sy+ey)/2)*u];
    }
    const path=new Path2D();
    path.moveTo(sx,sy);
    for(let k=1;k<=48;k++) path.lineTo(...at(k/48));
    return {color,path,at};
  });

  function draw(state){
    step=state.step;
    const w=host.clientWidth,h=host.clientHeight;
    if(!w||!h) return;
    const frame=[w,h,devicePixelRatio,state.step,state.element,state.cut,state.progress,state.screenVersion].join('|');
    if(frame===lastFrame&&insets===lastInsets) return;
    lastFrame=frame;
    lastInsets=insets;
    scale.dpr=Math.min(devicePixelRatio,2);
    const px=Math.round(w*scale.dpr),py=Math.round(h*scale.dpr);
    if(canvas.width!==px||canvas.height!==py){canvas.width=px;canvas.height=py;}
    const {l,r,t,b}=insets;
    const k=scale.k=Math.min(px*(1-l-r)/fitWidth,py*(1-t-b)/520);
    left=(px*(1+l-r)-width*k)/2;
    top=py*(.5+(t-b)/2)-(height/2+20)*k;
    ctx.setTransform(k,0,0,k,left,top);
    ctx.imageSmoothingQuality='high';
    const xMin=-left/k,yMin=-top/k,wFull=px/k,hFull=py/k;
    ctx.fillStyle='#e2e3e2';
    ctx.fillRect(xMin,yMin,wFull,hFull);
    ctx.drawImage(closed,0,0,width,height);
    if(state.cut>0){
      ctx.globalAlpha=state.cut;
      ctx.drawImage(open,0,0,width,height);
      ctx.globalAlpha=1;
    }
    for(const [,[l,t,r,b]] of vialEntries){
      const ratio=Math.min((r-l)/vial.naturalWidth,(b-t)/vial.naturalHeight);
      const w=vial.naturalWidth*ratio,h=vial.naturalHeight*ratio;
      ctx.drawImage(vial,(l+r-w)/2,b-h,w,h);
    }
    detectorStatus(status,state);
    screens.forEach(([[x,y],[rx,ry],[bx,by]],i)=>{
      const pixels=i===0?status:screen;
      ctx.save();
      ctx.transform((rx-x)/pixels.width,(ry-y)/pixels.width,(bx-x)/pixels.height,(by-y)/pixels.height,x,y);
      ctx.globalAlpha=.95;
      ctx.drawImage(pixels,0,0);
      ctx.restore();
    });
    if(state.cut>.8) paths.slice(0,state.fractions.length).forEach(({color,path,at},i)=>{
      ctx.strokeStyle=color;ctx.lineWidth=3.3;ctx.stroke(path);
      if(state.running&&state.fractions[i]>0){
        ctx.fillStyle=color;ctx.beginPath();
        ctx.arc(...at(state.progress*2%1),4.6,0,Math.PI*2);ctx.fill();
      }
    });

    labels.batDau();
    for(const [element,[x,y,r,b]] of vialEntries) labels.vung('Lọ '+element,x,y,r-x,b-y);
    for(const [id,label,anchor] of parts){
      const [x,y,r,b]=regions[id];
      labels.vung(label,x,y,r-x,b-y);
      const p=anchors[anchor];
      labels.chip(label,p[0],p[1]-(id==='cut'&&state.cut>.8?49:27),{moc:p});
    }
    labels.ghi('khoi_pho_ke');
    drawVials(state,i=>positionCss(anchors['Tag'+elements[i]]));
  }
  draw.stage={
    setInsets(value){insets=value;},
    monRect(){
      const visible=parts.map(([id])=>[id,regions[id]]);
      if(step===1) visible.push(...vialEntries.map(([el,rect])=>['vial:'+el,rect]));
      return visible.map(([id,[l,t,r,b]])=>{
        const [left,top]=positionCss([l,t]),[right,bottom]=positionCss([r,b]);
        return {id,ban:'khoipho',l:left,t:top,r:right,b:bottom};
      });
    }
  };
  bindSafeArea(shell,draw.stage);
  return draw;
}
