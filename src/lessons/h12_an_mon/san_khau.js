import {h} from '../../shell/shell.js';
import {metals,sampleName,format} from './mo_hinh.js';
const flat=new URLSearchParams(location.search).get('mode')==='2d';
/* Nạp CSS của sa bàn XONG rồi mới dựng cảnh: sân khấu chung (kit/stage.js) đo cỡ khung lúc tạo; nạp CSS sau thì khung vẽ ra đời với cỡ 0 (13/12, qa_sa_ban báo không thấy khung vẽ) */
await new Promise(xong=>{const l=h('link',{rel:'stylesheet',href:new URL('./u_tau.css',import.meta.url).href});l.onload=l.onerror=xong;document.head.append(l);});
const make=flat?(await import('./so_do_2d.js')).dockDiagram:(await import('./u_tau_3d.js')).shipyard;
export function dockView(stage,act,shell){
  const root=h('div',{class:'dock-stage'+(flat?'':' is-chung')}), view=h('div',{class:'dock-view','aria-label':'Ụ tàu và giá thử trên cầu'}),read=h('div',{class:'dock-reading','aria-live':'polite'});
  const weight=h('input',{type:'number',min:.1,max:30,step:.1,'aria-label':'Cân Zn trên cầu tàu (kg)',onchange:()=>act('weigh')});
  const scale=h('label',{class:'dock-mass',hidden:true},'Cân Zn (kg) ',weight);
  view.append(scale);root.append(view,read);stage.prepend(root);
  const symbols=['Zn','Cu'].map(text=>h('span',{class:'dock-symbol','aria-hidden':'true'},text));
  const patchLabel=h('span',{class:'dock-symbol dock-patch',hidden:true},'Vết thép lộ');
  const patchLine=h('span',{class:'dock-patch-line',hidden:true,'aria-hidden':'true'});
  view.append(...symbols,patchLine,patchLabel);
  const draw=make(view,act,shell,read), buttons=new Map();let layoutKey='';
  window.__kiemChu=()=>{
    const issues=[];
    if(getComputedStyle(view).visibility==='hidden')return {u_tau:issues};
    const targets=[...view.querySelectorAll('.dock-tag:not([hidden]),.dock-symbol:not([hidden]),.dock-mass:not([hidden])'),read];
    const compare=stage.querySelector('.mx-so:not([hidden])');if(compare)targets.push(compare);
    const bounds=targets.map(el=>el.getBoundingClientRect());
    targets.forEach((el,i)=>{
      for(let j=i+1;j<bounds.length;j++){
        const a=bounds[i],b=bounds[j];
        if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2)
          issues.push(el.textContent+' chạm '+targets[j].textContent);
      }
    });
    return {u_tau:issues};
  };
  function labels(s){
    if(!flat&&s.step===3&&s.running)return {};
    if(s.seaRack){
      if(!s.ready)return {back:'Về giá thử'};
      if(s.sea.atHull===false&&s.sea.order.length===4)return {toHull:'Tới mạn tàu'};
      return {...Object.fromEntries(metals.map(m=>[m,sampleName(m)])),...(!s.sea.aged&&s.sea.prediction?{run:'Tua 30 ngày'}:{})};
    }
    if(s.step===0&&s.inspect)return {overview:'Lùi ra toàn cảnh'};
    if(s.step===0)return {site:'Soi mạn thép',rack:'Giá thử mẫu'};
    if(s.step===1)return {switch:s.closed?'K đóng · mở':'K mở · đóng',run:'Quan sát điện cực'};
    if(s.step===2)return {...Object.fromEntries(metals.map(id=>[id,sampleName(id)])),run:'Tua 3 ngày'};
    if(s.step===3)return {...(s.fit.metal!=='Zn'?{Zn:'Lấy Zn'}:{}),...(s.fit.metal!=='Cu'?{Cu:'Lấy Cu'}:{}),...(s.held?{mount:'Gắn '+s.held+' lên mạn'}:{}),...(s.fit.metal&&!s.held?{bond:s.fit.connected?'Ngắt nối':'Nối với thép'}:{}),...(!s.held?{run:'Thử 365 ngày'}:{}),...(s.fit.metal||s.held?{bare:'Để thép trần'}:{})};
    return {};
  }
  function place(el,point,placed){
    const hw=el.offsetWidth/2+3,hh=el.offsetHeight/2+3;
    const maxX=view.clientWidth-hw,maxY=view.clientHeight-hh;
    const x0=Math.max(hw,Math.min(maxX,point[0])),y0=Math.max(hh,Math.min(maxY,point[1]));
    const fits=(x,y)=>placed.every(p=>Math.abs(x-p.x)+.01>=hw+p.hw||Math.abs(y-p.y)+.01>=hh+p.hh);
    let x=x0,y=y0;
    if(!fits(x0,y0)){
      const xs=[x0,hw,maxX],ys=[y0,hh,maxY];
      for(const p of placed){
        xs.push(p.x-p.hw-hw,p.x+p.hw+hw);
        ys.push(p.y-p.hh-hh,p.y+p.hh+hh);
      }
      let best=Infinity;
      for(const a of xs)for(const b of ys){
        const distance=Math.hypot(a-x0,b-y0);
        if(a>=hw&&a<=maxX&&b>=hh&&b<=maxY&&distance<best&&fits(a,b)){
          x=a;y=b;best=distance;
        }
      }
    }
    el.style.left=x+'px';el.style.top=y+'px';
    placed.push({x,y,hw,hh});
    return [x,y];
  }
  const paint=s=>{
    root.dataset.station=s.step===0?'yard':s.step===2?'rack':'work';
    const coords=draw(s);if(!coords)return;
    const key=[s.step,s.metal,s.closed,s.fit.metal,s.fit.connected,s.fit.kg,s.seen.join(','),s.inspect,s.running,s.held,s.seaRack,s.sea.prediction,s.sea.aged,s.sea.order.join(','),s.ready].join('|');
    if(layoutKey!==key){
      layoutKey=key;const active=labels(s);
      for(const [id,b] of buttons)b.hidden=!(id in active);
      for(const [id,text] of Object.entries(active)){
        let b=buttons.get(id);if(!b){b=h('button',{class:'dock-tag',type:'button','data-dock':id,onclick:()=>act(id)});view.append(b);buttons.set(id,b);}
        b.hidden=false;b.disabled=s.running||s.seaRack&&s.sea.aged&&s.sea.order.includes(id);b.textContent=text;
        b.classList.toggle('on',s.step===3&&s.held?s.held===id:s.seaRack&&s.sea.aged?s.sea.order.includes(id):s.step===2?s.metal===id:s.step===3?s.fit.metal===id:s.step===0?s.seen.includes(id):false);
      }
    }
    coords.overview=[view.clientWidth*.22,view.clientHeight*.17];coords.bare??=[view.clientWidth*.32,view.clientHeight*.82];coords.mount=coords.bond;coords.back=coords.run;
    const placed=[];
    const patch=coords.patch;
    const showPatch=(s.inspect||s.step===3||s.step===4)&&patch?.every((n,i)=>n>8&&n<(i?view.clientHeight:view.clientWidth)-8);
    patchLabel.hidden=patchLine.hidden=!showPatch;
    if(showPatch){
      const [x,y]=patch;
      placed.push({x,y,hw:Math.min(44,view.clientWidth*.055),hh:20});
      const [lx,ly]=place(patchLabel,[x+55,y-39],placed);
      patchLine.style.left=x+'px';patchLine.style.top=y+'px';
      patchLine.style.width=Math.hypot(lx-x,ly-y)+'px';
      patchLine.style.transform=`rotate(${Math.atan2(ly-y,lx-x)}rad)`;
    }
    scale.hidden=s.step!==3||s.fit.metal!=='Zn'||!!s.held||(!flat&&s.running);
    if(!scale.hidden){
      if(document.activeElement!==weight)weight.value=s.fit.kg;
      weight.disabled=s.running;
      place(scale,coords.mass,placed);
    }
    symbols.forEach((tag,i)=>{
      const at=coords[i?'electrodeCu':'electrodeZn'];tag.hidden=s.step!==1||!at;
      if(!tag.hidden){
        tag.style.left=at[0]+'px';tag.style.top=Math.max(12,at[1])+'px';
        placed.push({x:at[0],y:Math.max(12,at[1]),hw:tag.offsetWidth/2+2,hh:tag.offsetHeight/2+2});
      }
    });
    for(const id of Object.keys(labels(s))){
      const b=buttons.get(id);
      if(b.hidden||!coords[id])continue;
      place(b,coords[id],placed);
    }
    const text=s.seaRack?(s.running?'Nước muối · ngày '+Math.floor(s.progress*30)+'/30':s.sea.aged?'Ngày 30 · '+(s.sea.order.map(sampleName).join(' › ')||'So gỉ trên cả bốn đinh'):s.sea.prediction?'Dự đoán: '+sampleName(s.sea.prediction):'Ngày 0 · dự đoán mẫu gỉ nhiều nhất'):s.held&&s.step===3?'Đang cầm '+s.held+' · chạm vị trí gắn trên mạn':s.running?(s.step===3?'Cùng vết tróc · ngày '+Math.floor(s.progress*365)+'/365':'Đang quan sát…'):s.row?s.row.observation+(s.step===3&&s.row.metal==='Zn'&&s.row.connected?' · '+format(s.row.available,0)+' Ah':''):
      s.step===0?(s.seen.includes('site')?'Thép lộ · dưới đường nước':'Tàu cá tại cảng · tìm vết tróc gần đuôi tàu'):s.step===1?(s.closed?'Mạch ngoài đóng':'Mạch ngoài hở'):s.step===2?sampleName(s.metal)+' · trước khi tua':s.fit.metal?'Khối '+s.fit.metal+(s.fit.connected?' · đã nối điện':' · chưa nối điện'):'Vị trí lắp · chưa có khối';
    if(read.textContent!==text)read.textContent=text;
  };
  paint.stage=draw.stage; /* sân khấu chung của bản 3D (bản 2D không có): __kiemMau, __kiemChe, qa_sa_ban đọc qua lab.stage */
  return paint;
}
