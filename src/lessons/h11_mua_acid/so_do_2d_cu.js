import {phText, rainColor} from './mo_hinh.js';
import {boNhan} from '../../flat/nhan_so_do.js';

const W = 1000, H = 600;
const FONT = '"IBM Plex Sans", system-ui, sans-serif';
const assets = ['khu_ven_ho', 'car_side', 'scooter', 'dam_may'];
const names = {factory:'Nhà máy', traffic:'Giao thông', filter:'Tháp xử lí SO₂', rain:'Trạm hứng mưa'};

// Đo dáng vật từ kênh alpha, dùng cùng dáng cho bắt chạm và xếp nhãn.
function silhouette(image) {
  const sample=document.createElement('canvas');
  sample.width=160;
  sample.height=Math.max(1,Math.round(160*image.naturalHeight/image.naturalWidth));
  const ctx=sample.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(image,0,0,sample.width,sample.height);
  const {data}=ctx.getImageData(0,0,sample.width,sample.height);
  const prof=[];
  for(let y=0;y<sample.height;y++){
    let first=sample.width,last=-1;
    for(let x=0;x<sample.width;x++)if(data[(y*sample.width+x)*4+3]>80){
      first=Math.min(first,x); last=x;
    }
    if(last>=0)prof.push([y,first,last+1]);
  }
  const contains=(u,v)=>data[4*(Math.floor(v*sample.height)*sample.width+Math.floor(u*sample.width))+3]>50;
  return {prof,contains,width:sample.width};
}

function tracer(c, x0, y0, x1, y1, count, progress) {
  for (let i=0; i<count; i++) {
    const t = progress * 2.5 - i * .08;
    if (t < 0 || t > 1) continue;
    const x = x0 + (x1-x0) * t*t, y = y0 + (y1-y0) * Math.sin(t*Math.PI/2);
    c.beginPath(); c.arc(x,y,2.2+t*1.6,0,Math.PI*2);
    c.fillStyle = 'rgba(67,87,104,.67)'; c.fill();
  }
}

function weather(c, state) {
  if (!state.running) return;
  tracer(c,220,73,668,92,state.filter || state.factory==='thap' ? 5 : 10,state.progress);
  tracer(c,401,508,676,103,state.traffic==='cao' ? 7 : 4,state.progress);
  if (state.progress < .4) return;
  const extent = Math.min(1,(state.progress-.4)/.3);
  c.save(); c.strokeStyle=rainColor(state.rainPH); c.globalAlpha=.86; c.lineWidth=1.8; c.beginPath();
  for (let i=0; i<68; i++) {
    const f=(state.time*1.15+i*.37)%1;
    const y=147+f*292*extent, x=677+(i*47)%174+f*6;
    c.moveTo(x,y); c.lineTo(x+1.4,y+7);
  }
  c.stroke(); c.restore();
}

export function createView(host, action) {
  const canvas = document.createElement('canvas');
  canvas.style.cssText='display:block;width:100%;height:100%;touch-action:manipulation';
  canvas.setAttribute('aria-label','Sa bàn ven hồ với xưởng, tháp xử lí, đường xe và trạm hứng nước mưa');
  host.append(canvas);
  const c = canvas.getContext('2d');
  const S = {dpr:1,k:1};
  const meta = {};
  const N = boNhan({S,ctx:()=>c,FONT,META:meta});
  let scaleX=1, top=0, targets=[], busy=false, revision=0, previous='';
  let tintedCloud;
  const images = Object.fromEntries(assets.map(name=>{
    const image=new Image();
    image.onload=()=>{
      meta[name]=name==='khu_ven_ho'?{}:silhouette(image);
      if(name==='dam_may'){
        tintedCloud=document.createElement('canvas');
        tintedCloud.width=image.naturalWidth;tintedCloud.height=image.naturalHeight;
        const g=tintedCloud.getContext('2d');g.drawImage(image,0,0);
        g.globalCompositeOperation='source-atop';g.fillStyle='#b79966';g.fillRect(0,0,tintedCloud.width,tintedCloud.height);
      }
      revision++;
    };
    image.onerror=()=>{revision++;};
    image.src='./assets/flat/h11_mua_acid/'+name+'.webp';
    return [name,image];
  }));
  document.fonts.ready.then(()=>{revision++;});

  function targetAt(event) {
    const r=canvas.getBoundingClientRect();
    const x=(event.clientX-r.left)*canvas.width/r.width/scaleX;
    const y=((event.clientY-r.top)*canvas.height/r.height-top)/S.k;
    for(const t of targets){
      if(x<t.x || x>=t.x+t.w || y<t.y || y>=t.y+t.h)continue;
      let u=(x-t.x)/t.w;
      if(t.flip)u=1-u;
      const v=(y-t.y)/t.h;
      if(t.shape && !t.shape.contains(u,v))continue;
      return t.key;
    }
  }
  canvas.addEventListener('click',e=>{const t=targetAt(e); if(t&&!busy)action(t);});
  canvas.addEventListener('pointermove',e=>{canvas.style.cursor=!busy&&targetAt(e)?'pointer':'default';});
  function picture(name,key,x,base,w,flip=false) {
    const image=images[name], shape=meta[name];
    if(!shape)return;
    const h=w*image.naturalHeight/image.naturalWidth, y=base-h;
    if(key==='traffic'){
      c.save(); c.translate(x+w/2,base-1); c.scale(w*.48,3.4);
      const shadow=c.createRadialGradient(0,0,0,0,0,1);
      shadow.addColorStop(0,'rgba(57,60,61,.17)'); shadow.addColorStop(1,'rgba(57,60,61,0)');
      c.fillStyle=shadow; c.fillRect(-1,-1,2,2); c.restore();
    }
    c.save(); c.translate(flip?x+w:x,y); if(flip)c.scale(-1,1);
    c.drawImage(image,0,0,w,h); c.restore();
    if(flip){
      const mirror=name+'_mirror';
      meta[mirror]??={prof:shape.prof.map(([row,a,b])=>[row,shape.width-b,shape.width-a])};
      N.anh(mirror,x,y,w/shape.width,0,0,w,h);
    }else N.anh(name,x,y,w/shape.width,0,0,w,h);
    if(key)targets.unshift({key,x,y,w,h,shape,flip});
  }
  return state=>{
    const w=host.clientWidth, h=host.clientHeight;
    if (!w || !h) return;
    S.dpr=Math.min(window.devicePixelRatio||1,2);
    const width=Math.round(w*S.dpr), height=Math.round(h*S.dpr);
    const key=[width,height,revision,state.step,state.factory,state.traffic,state.filter,state.seen?.join(),state.result?.ph,state.running].join('|');
    if(!state.running && previous===key)return;
    previous=key; busy=state.running; targets=[];
    if(canvas.width!==width || canvas.height!==height){canvas.width=width;canvas.height=height;}
    scaleX=width/W; S.k=Math.min(scaleX,height/550); top=(height-H*S.k)/2;
    c.setTransform(1,0,0,1,0,0);
    c.fillStyle='#d9e1e5';c.fillRect(0,0,width,height);
    c.setTransform(scaleX,0,0,S.k,0,top);
    N.batDau();
    if(!assets.every(name=>meta[name])){
      const failed=assets.some(name=>images[name].complete && !images[name].naturalWidth);
      N.chip(failed?'Chưa tải được ảnh sa bàn':'Đang tải ảnh sa bàn',500,300);
      N.ghi('mua_acid'); return;
    }
    const plate=images.khu_ven_ho;
    /* Kéo dài dải trời và cỏ. Các vùng thao tác vẫn dùng cùng thước với xe. */
    const imageWidth=plate.naturalWidth,imageHeight=plate.naturalHeight, padY=top/S.k;
    if(padY>0){
      c.save();c.scale(1,-1);
      c.drawImage(plate,0,0,imageWidth,imageHeight*.045,0,0,W,padY+1);
      c.drawImage(plate,0,imageHeight*.94,imageWidth,imageHeight*.06,0,-H-padY,W,padY+1);
      c.restore();
    }
    c.drawImage(plate,0,0,W,H);
    function fixed(key,name,x,y,w,h){
      targets.push({key,x,y,w,h});N.vung(name,x,y,w,h);
    }
    fixed('factory','Ống khói',199,72,52,208);
    fixed('factory','Xưởng',0,266,252,171);
    fixed('filter','Tháp xử lí',300,190,153,242);
    fixed('rain','Trạm hứng',742,341,90,101);
    picture('dam_may',null,535,149,320);
    if(state.running){
      c.save();c.globalAlpha=Math.min(.53,Math.max(0,(state.progress-.18)*1.9));
      c.drawImage(tintedCloud,535,149-320*tintedCloud.height/tintedCloud.width,320,320*tintedCloud.height/tintedCloud.width);c.restore();
    }
    picture('scooter','traffic',608,498,37);
    picture('car_side','traffic',399,521,80);
    if(state.traffic==='cao')picture('car_side','traffic',205,489,67,true);
    weather(c,state);
    const chip=(id,text,x,y,moc)=>{
      const line=(state.step===0 && state.seen?.includes(id)) || (id==='filter' && state.filter) ? '#43856f' : undefined;
      N.chip(text,x,y,{moc,line});
    };
    chip('factory',names.factory+' · SO₂, NOₓ',120,208,[218,207]);
    chip('filter',names.filter+(state.filter?' · bật':' · tắt'),379,163,[365,207]);
    chip('traffic',names.traffic+' · NOₓ',490,552,[442,513]);
    const ph=state.result?.ph;
    chip('rain',names.rain+(Number.isFinite(ph)?' · pH '+phText(ph):''),812,307,[763,349]);
    if(state.running&&state.progress>.2)N.chip('Tạo acid trong mây',676,170);
    N.ghi('mua_acid');
    for(const n of window.__kiemChuCanh.mua_acid.nhan){
      const key=Object.keys(names).find(id=>n.s.startsWith(names[id]));
      if(key)targets.push({key,x:n.x,y:n.y,w:n.w,h:n.h});
    }
  };
}
