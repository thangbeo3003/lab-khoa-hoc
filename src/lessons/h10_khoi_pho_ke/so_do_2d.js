import { boNhan } from '../../flat/nhan_so_do.js';
import { vialLabels } from './gia_mau.js';
import { ionPosition } from './may.js';
import { bindSafeArea } from '../../shell/labui.js';
export function createView(host,screen,action,{shell,shared=false}={}){
  const cv=document.createElement('canvas');host.append(cv);
  cv.style.cssText='display:block;width:100%;height:100%;touch-action:none';
  const ctx=cv.getContext('2d'), photo=new Image();
  photo.src='./assets/flat/mass_spectrometer.webp';
  const S={dpr:1,k:1};
  const labels=boNhan({S,ctx:()=>ctx,FONT:'"IBM Plex Sans", system-ui',META:{}});
  const placeVials=vialLabels(host,action), centers=[61,109,157];
  let step=0,left=0, top=0, zoom=1;
  cv.onclick=e=>{
    const r=cv.getBoundingClientRect(), x=((e.clientX-r.left)*S.dpr-left)/zoom, y=((e.clientY-r.top)*S.dpr-top)/zoom;
    if(step===1&&y>332&&y<441){
      const i=centers.findIndex(cx=>Math.abs(x-cx)<20);
      if(i>=0){action('sample',['Cl','Cu','Mg'][i]);return;}
    }
    if(y<165||y>465||x<130||x>870)return;
    action(x<302?'sample':x<666?'cut':'scan');
  };
  const draw=(state)=>{
    step=state.step;
    const w=host.clientWidth,h=host.clientHeight;
    if(w<1||h<1)return;
    S.dpr=Math.min(devicePixelRatio,2);
    if(cv.width!==Math.round(w*S.dpr)||cv.height!==Math.round(h*S.dpr)){cv.width=Math.round(w*S.dpr);cv.height=Math.round(h*S.dpr);}
    const {l,r,t,b}=insets;
    zoom=S.k=Math.min(cv.width*(1-l-r)/1000,cv.height*(1-t-b)/600);
    left=(cv.width*(1+l-r)-1000*zoom)/2;top=(cv.height*(1+t-b)-600*zoom)/2;
    ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#e3e9eb';ctx.fillRect(0,0,cv.width,cv.height);
    ctx.setTransform(zoom,0,0,zoom,left,top);
    ctx.fillStyle='#bec8ca';ctx.fillRect(-300,455,1600,160);
    ctx.fillStyle='#a4b0b2';ctx.fillRect(-300,463,1600,8);
    if(photo.naturalWidth)ctx.drawImage(photo,130,142,740,369);
    const x0=309,y0=166,pw=351,ph=262;
    ctx.save();ctx.beginPath();ctx.rect(x0,y0,pw*state.cut,ph);ctx.clip();
    ctx.fillStyle='#253945';ctx.fillRect(x0,y0,pw,ph);
    state.fractions.forEach((_,i)=>{
      ctx.lineWidth=3.3;ctx.strokeStyle=['#80decb','#f4ca78','#81baff'][i];ctx.beginPath();
      for(let k=0;k<=48;k++){const [x,y]=ionPosition(i,k/48);ctx.lineTo(x0+28+x*465,y0+19+y*270);}
      ctx.stroke();
      if(state.running&&state.fractions[i]>0){
        const [x,y]=ionPosition(i,state.progress*2%1);ctx.fillStyle=ctx.strokeStyle;ctx.beginPath();
        ctx.arc(x0+28+x*465,y0+19+y*270,4,0,2*Math.PI);ctx.fill();
      }
    });
    ctx.restore();
    ctx.drawImage(screen,680,188,175,112);
    if(step===1){
      ctx.fillStyle='#52676e';ctx.fillRect(32,426,153,13);
      for(const x of centers){
        ctx.fillStyle='#c3dadb';ctx.fillRect(x-14,361,28,65);
        ctx.fillStyle='#f6f6ec';ctx.fillRect(x-14,383,28,22);
        ctx.fillStyle='#465e70';ctx.fillRect(x-11,351,22,12);
      }
    }
    placeVials(state,i=>[(left+centers[i]*zoom)/S.dpr,(top+460*zoom)/S.dpr]);
    labels.batDau();labels.vung('Khối phổ kế',130,142,740,369);
    for(const [txt,x] of [['Cửa mẫu',210],['Buồng phân tích',480],['Detector · phổ',768]])labels.chip(txt,x,126);
    labels.ghi('khoi_pho_ke');
  };
  let insets={l:0,r:0,t:0,b:0};
  if(shared){
    const regions=[['sample',130,166,302,428],['cut',309,166,660,428],['scan',667,166,870,428]];
    draw.stage={
      setInsets(value){insets=value;},
      monRect(){return regions.map(([id,x,y,right,bottom])=>({id,ban:'khoipho',
        l:(left+x*zoom)/S.dpr,t:(top+y*zoom)/S.dpr,r:(left+right*zoom)/S.dpr,b:(top+bottom*zoom)/S.dpr}));}
    };
    bindSafeArea(shell,draw.stage);
  }
  return draw;
}
