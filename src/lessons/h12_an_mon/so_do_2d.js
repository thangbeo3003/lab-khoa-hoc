import {metals,seaRust} from './mo_hinh.js';
const views=await fetch(new URL('../../../assets/flat/h12_an_mon/moc_anh.json',import.meta.url))
  .then(response=>{
    if(!response.ok)throw Error('Thiếu mốc ảnh của sa bàn ụ tàu.');
    return response.json();
  });
export function dockDiagram(host,act){
  const cv=document.createElement('canvas');host.append(cv);const c=cv.getContext('2d');
  const images={};let revision=0,last='',hit=[];
  for(const key of ['toan_cang','can_man','gia_thu','beaker','tube','nail','nail_rusty','strip_zn','strip_cu']){
    const im=new Image();im.onload=()=>revision++;im.src='./assets/flat/'+(['toan_cang','can_man','gia_thu'].includes(key)?'h12_an_mon/':'')+key+'.webp';images[key]=im;
  }
  function photo(key,x,y,w,h,opacity=1){
    const im=images[key];if(!im.naturalWidth)return;
    c.save();c.globalAlpha=opacity;
    if(key==='beaker'||key==='tube')c.globalCompositeOperation='hard-light';
    c.drawImage(im,x,y,w,h);c.restore();
  }
  function slab(x,y,w,h,light,dark){
    const g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,light);g.addColorStop(1,dark);
    c.fillStyle=g;c.beginPath();c.roundRect(x,y,w,h,5);c.fill();c.lineWidth=2;c.strokeStyle=dark;c.stroke();
  }
  function line(points,color,width){
    c.strokeStyle=color;c.lineWidth=width;c.lineJoin='round';c.beginPath();
    points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();
  }
  function target(id,x,y,w,h){hit.push({id,x,y,w,h});}
  cv.onclick=e=>{const r=cv.getBoundingClientRect(),x=1000*(e.clientX-r.x)/r.width,y=600*(e.clientY-r.y)/r.height;
    const t=hit.find(t=>x>=t.x&&x<=t.x+t.w&&y>=t.y&&y<=t.y+t.h);if(t)act(t.id);};
  let anchors={};
  return s=>{
    const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;
    const key=[w,h,revision,s.step,s.closed,s.metal,s.fit.metal,s.fit.connected,s.fit.kg,s.inspect,s.held,s.seaRack,s.ready,s.sea.prediction,s.sea.aged,s.sea.order.join(','),Object.values(s.levels).join(','),s.row?.observation,s.seen.length,s.running].join('|');
    if(key!==last||s.running){
      last=key;const pixel=Math.min(devicePixelRatio,1.6);
      if(cv.width!==Math.round(w*pixel)||cv.height!==Math.round(h*pixel)){cv.width=Math.round(w*pixel);cv.height=Math.round(h*pixel);}
      c.setTransform(cv.width/1000,0,0,cv.height/600,0,0);
      hit=[];
      const background=s.inspect?'can_man':s.step===0?'toan_cang':s.step>=3?'can_man':'gia_thu';
      const bg=images[background];
      c.fillStyle=background==='gia_thu'?'#a6b2b3':'#668985';c.fillRect(0,0,1000,600);
      /* Bảo toàn tỉ lệ ảnh và dùng các điểm neo chiếu từ camera Blender. */
      const scale=Math.min(w/1280,h/720*(background==='toan_cang'?1.18:1.50));
      const bw=1280*scale/w*1000,bh=720*scale/h*600,left=(1000-bw)/2,top=(600-bh)/2;
      if(bg.naturalWidth)photo(background,left,top,bw,bh);
      const at=(u,v)=>[left+u*bw,top+v*bh];
      const proportion=Math.min(1.1,(1000/600)*h/w);
      function apparatus(x){c.save();c.translate(x,0);c.scale(proportion,1);c.translate(-x,0);}
      if(s.step===0&&s.inspect){
        const [x,y]=at(...views.can_man.site);
        c.strokeStyle='#e3c877';c.lineWidth=2;c.beginPath();c.ellipse(x,y,bw*.079,bh*.043,-.05,0,2*Math.PI);c.stroke();
        anchors={patch:[x/10,y/6]};
      }else if(s.step===0){
        const [rx,ry]=at(...views.toan_cang.rack),[sx,sy]=at(...views.toan_cang.site);
        if(s.seen.includes('site')){
          c.strokeStyle='#f4d898';c.lineWidth=3;c.beginPath();c.ellipse(sx,sy,.025*bw,.013*bh,0,0,Math.PI*2);c.stroke();
        }
        target('rack',rx-.040*bw,ry-.042*bh,.080*bw,.077*bh);
        target('site',sx-.050*bw,sy-.064*bh,.10*bw,.12*bh);
        anchors={rack:[(rx+22)/10,(ry+31)/6],site:[sx/10,(sy-32)/6]};
      }else if(s.step===1||s.step===2){
        if(s.step===1){
          apparatus(415);
          c.fillStyle='rgba(126,190,192,.30)';c.fillRect(248,285,225,140);
          photo('beaker',217,127,278,340);
          photo('strip_zn',278,154,45,243);photo('strip_cu',401,154,45,243);
          line([[300,168],[300,126],[640,126],[640,326]],'#414e50',6);
          line([[424,165],[424,202],[771,202],[771,326]],'#7e534c',6);
          slab(590,318,228,68,'#697575','#333f43');
          line([[642,330],[766,s.closed?330:268]],'#c25842',13);
          if(s.row)for(let i=0;i<(s.closed?14:4);i++){
            const x=(s.closed?422:301)+Math.sin(i*4)*11,y=386-((i*13+s.progress*210)%110);
            c.beginPath();c.arc(x,y,4,0,2*Math.PI);c.strokeStyle='#f4ffff';c.lineWidth=2;c.stroke();
          }
          c.restore();
          const sx=x=>415+(x-415)*proportion;
          anchors={electrodeZn:[sx(300)/10,20],electrodeCu:[sx(422)/10,20],switch:[sx(710)/10,68],run:[sx(340)/10,83]};
          target('switch',sx(585),249,241*proportion,148);target('run',sx(210),130,300*proportion,337);
        }else{
          slab(150,402,700,52,'#aa8467','#654c39');
          for(const [i,id] of metals.entries()){
            const x=248+i*169;
            apparatus(x);
            /* 13/12: nước trong ống và đinh vẽ đậm hơn: ở khung 850 đinh cũ chỉ còn khoảng 4 px, ống nhìn như rỗng */
            c.fillStyle='rgba(92,164,176,.48)';c.beginPath();c.roundRect(x-24,226,48,174,[0,0,20,20]);c.fill();
            photo('tube',x-28,118,56,304);
            const selected=s.metal===id, age=s.levels[id]||0;
            photo('nail',x-19,158,38,218);
            if(age&&id!=='Zn'){
              const rust=s.seaRack?seaRust[id]/4:id==='Fe'?.40:.84;
              c.save();c.beginPath();c.rect(x-22,375-218*age*rust,44,218*age*rust);c.clip();photo('nail_rusty',x-21,158,42,218);c.restore();
            }
            if(i){
              const rings=age&&id==='Zn'?Math.max(1,4-Math.round(3*age)):4;
              for(let k=0;k<rings;k++){
                line([[x-10,245+k*11],[x+9,250+k*11],[x+13,247+k*11]],id==='Cu'?'#b76a43':id==='Zn'?'#a8babe':'#737e82',5);
              }
            }
            if(selected){c.beginPath();c.ellipse(x,409,39,7,0,0,Math.PI*2);c.strokeStyle='#6b50ca';c.lineWidth=4;c.stroke();}
            c.restore();target(id,x-59,112,118,315);
          }
          anchors=Object.fromEntries(metals.map((id,i)=>[id,[(248+i*169)/10,78]]));anchors.run=[13,83];anchors.toHull=[68,24];
          if(s.seaRack&&s.sea.order.length===4)target('site',420,88,500,121);
          slab(73,352,104,57,'#eef3ec','#72918c');line([[123,363],[123,378],[142,378]],'#315154',5);
          target('run',67,344,118,73);
        }
      }else{
        /* Điểm neo từ camera can_man trong dung_cang_tau.py, hệ toạ độ ảnh 0–1. */
        const view=views.can_man;
        const [sx,sy]=at(...view.site),[bx,by]=at(...view.bond);
        const [zx,zy]=at(...view.Zn),[cx,cy]=at(...view.Cu);
        const [mx,my]=at(...view.mass),[tx,ty]=at(...view.run);
        const itemW=.096*bw,itemH=.034*bh;
        slab(bx-itemW*.65,by-itemH*.5,itemW*1.30,itemH,'#564f47','#282c2c');
        if(s.fit.metal)photo(s.fit.metal==='Zn'?'strip_zn':'strip_cu',bx-itemW*.5,by-itemH*.44,itemW*(1-s.hullState.loss),itemH*.85);
        if(s.fit.connected){
          line([[bx,by],[bx+.009*bw,by+.037*bh],[sx-.012*bw,by+.032*bh],[sx,sy]],'#c4a06a',4);
        }
        if(s.hullState.rust>0){
          const extent=Math.sqrt(s.hullState.rust);
          c.beginPath();
          for(let i=0;i<32;i++){
            const a=i*Math.PI/16,edge=1+.10*Math.sin(7*a)+.06*Math.cos(11*a);
            const x=sx+.077*bw*extent*edge*Math.cos(a),y=sy-.037*bh*extent*edge*Math.sin(a)-.005*bh*Math.cos(a)*extent;
            if(i)c.lineTo(x,y);else c.moveTo(x,y);
          }
          c.closePath();c.fillStyle='#854a30';c.fill();
        }
        if(s.hullState.flow){
          const dir=s.hullState.flow,ex=dir>0?sx-.016*bw:bx+.009*bw,ey=by+.032*bh;
          line([[ex-dir*.05*bw,ey],[ex,ey],[ex-dir*.01*bw,ey-.009*bh],[ex,ey],[ex-dir*.01*bw,ey+.009*bh]],'#ffde7c',3);
        }
        if(s.held!=='Zn'&&s.fit.metal!=='Zn')photo('strip_zn',zx-itemW/2,zy-itemH/2,itemW,itemH);
        if(s.held!=='Cu'&&s.fit.metal!=='Cu')photo('strip_cu',cx-itemW/2,cy-itemH/2,itemW,itemH);
        if(s.held)photo(s.held==='Zn'?'strip_zn':'strip_cu',(zx+bx)/2-itemW/2,(zy+by)/2-itemH,itemW,itemH);
        const trayX=mx-itemW*.97,trayY=my+itemH*2.60;
        slab(trayX-itemW*.55,trayY,itemW*1.10,itemH*.65,'#937d62','#675139');
        slab(mx-itemW*.6,my,itemW*1.2,itemH,'#c5d3cf','#5e7d79');
        slab(tx-itemW*.42,ty-itemH*.5,itemW*.84,itemH*1.3,'#e1e4d9','#557974');
        line([[tx,ty-itemH*.23],[tx,ty+itemH*.22],[tx+itemW*.15,ty+itemH*.22]],'#365248',3);
        anchors={bare:[trayX/10,(trayY+21)/6],patch:[sx/10,sy/6],bond:[bx/10,(by+28)/6],Zn:[(zx-55)/10,zy/6],Cu:[(cx-55)/10,cy/6],mass:[mx/10,(my+30)/6],run:[tx/10,(ty-26)/6]};
        const pick=(id,x,y)=>target(id,x-itemW*.64,y-itemH*.80,itemW*1.28,itemH*1.6);
        pick('bare',trayX,trayY);pick('run',tx,ty);pick('mass',mx,my);pick('bond',bx,by);pick('Zn',zx,zy);pick('Cu',cx,cy);

      }
    }else return;
    return Object.fromEntries(Object.entries(anchors).map(([id,[x,y]])=>[id,[x*w/100,y*h/100]]));
  };
}
