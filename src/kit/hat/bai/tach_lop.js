import {h} from '../../../shell/shell.js';

import {taoHinhPhang} from './vat_2d.js';

export function tachLop({config,san,ve,foot,flat,save,btn,quayLai,datLai}){
  const {loai,names,chu,goiY,tach,chiTiet}=config;
  let cv=h('canvas',{class:'dong-cv','aria-label':'Tách lớp · '+names[0],hidden:true});
  const moc=[0,.30,.59];
  // Liên kết xem mặt cắt chỉ áp dụng khi vào bài, không can thiệp lúc đặt lại.
  const url=new URL(location.href);
  let moMatCat=tach&&url.searchParams.get('tachlop')==='1'&&url.searchParams.get('buoc')==='1';
  if(moMatCat){
    url.searchParams.delete('tachlop');
    history.replaceState(history.state,'',url);
  }
  let s,active=false,xemLai=false,running=false,rotation,last='',zoom=1,expl=false;
  let paint=flat?taoHinhPhang(cv,loai):null;
  const root=san.closest('.lk'),initialLabel=ve.getAttribute('aria-label');
  let choDoan=false,loading=false;
  function ungDung3D(){
    if(paint||loading)return;
    loading=true;
    const load=loai==='dong'
      ?import('../../../lessons/h12_mang_kim_loai/day_dong_3d.js').then(m=>m.taoDayDong(cv))
      :import('./vat_3d.js').then(m=>m.taoVat(cv,loai));
    load.then(fn=>{paint=fn;cv.dataset.mode='3d'}).catch(()=>{
      // Nếu máy không cấp thêm WebGL context, giữ chức năng tách bằng hình cắt dọc.
      const newCV=cv.cloneNode();cv.replaceWith(newCV);cv=newCV;ganKeo();
      paint=taoHinhPhang(cv,loai);cv.dataset.mode='fallback';
    }).finally(()=>{last='';loading=false});
  }
  function focusDoan(on){
    choDoan=on;root.classList.toggle('dong-cho-doan',on);last='';
  }
  const set=t=>{focusDoan(false);running=false;s.day.t=t;save()};
  const tabs=names.map((name,k)=>btn(name,()=>set(moc[k])));
  const text=h('span',{class:'dong-text','aria-live':'polite'});
  const slider=h('input',{type:'range',min:0,max:590,step:1,'aria-label':'Tua tách lớp'});
  slider.oninput=()=>{focusDoan(false);running=false;s.day.t=+slider.value/1000};
  slider.onchange=save;
  const start=btn(tach||'Phát',()=>{
    focusDoan(false);if(s.day.t>=moc[2])s.day.t=0;
    running=!running;save();
  },'phat');
  const reset=btn('Góc đầu',()=>{s.day.yaw=s.day.pitch=0;zoom=1;save()});
  const next=btn('Dự đoán ngay',()=>{
    running=false;save();
    if(xemLai){xemLai=false;quayLai();return}
    focusDoan(true);
    const choice=root.querySelector('.mx-run-opts [role=radio]');
    choice?.focus();choice?.scrollIntoView({block:'nearest'});
  },'dong-next');
  const controls=h('footer',{class:'dong-dk',hidden:true},
    h('div',{class:'dong-hang'},...tabs,text),
    h('div',{class:'dong-hang'},start,slider,reset,next));
  const back=btn(tach||'Tách lớp',()=>{
    datLai();xemLai=true;zoom=1;
    if(tach)s.day.yaw=s.day.pitch=0;
    set(tach?moc[1]:0);quayLai();
  },'dong-back');
  back.hidden=true;
  foot.lastChild.append(back);ve.append(cv);san.append(controls);
  ganKeo();
  function ganKeo(){
  cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);rotation=[e.clientX,e.clientY,s.day.yaw,s.day.pitch]};
  cv.onpointermove=e=>{
    if(!rotation)return;
    s.day.yaw=rotation[2]+(e.clientX-rotation[0])*.009;
    s.day.pitch=rotation[3]+(e.clientY-rotation[1])*.009;
  };
  cv.onpointerup=cv.onpointercancel=()=>{rotation=null;save()};
  cv.addEventListener('wheel',e=>{e.preventDefault();scale(Math.exp(-Math.sign(e.deltaY)*.13))},{passive:false});
  }
  function scale(f){zoom=Math.min(3,Math.max(1,zoom*f))}
  function exit(){
    running=false;xemLai=false;rotation=null;zoom=1;last='';
    active=false;foot.hidden=false;controls.hidden=cv.hidden=back.hidden=true;
    san.classList.remove('dong-mo','dong-vao','dong-giai');
    ve.setAttribute('aria-label',initialLabel);focusDoan(false);
  }
  function frame(i,state,ex,dt){
    if(s!==state||expl!==ex){exit();s=state;expl=ex}
    if(i!==0)return false;
    s.day??={t:0,yaw:0,pitch:0};
    const canMo=ex||s.dau!=null;
    if(moMatCat){
      moMatCat=false;
      xemLai=canMo;
      Object.assign(s.day,{t:moc[1],yaw:0,pitch:0});
    }
    const truoc=active;
    active=xemLai||!canMo;
    if(active!==truoc||back.hidden!==active){
      focusDoan(false);rotation=null;
      san.classList.toggle('dong-vao',!active);
      san.classList.toggle('dong-giai',ex);
      ve.setAttribute('aria-label',active?names[0]+'. Kéo để xoay hoặc dùng phím mũi tên.':initialLabel);
      if(active)ungDung3D();
      back.hidden=active;foot.hidden=active;
      controls.hidden=cv.hidden=!active;
      san.classList.toggle('dong-mo',active);
    }
    if(!active){running=false;last='';return false}
    if(running&&paint){
      // Giữ mặt cắt cho học sinh quan sát trước khi lấy riêng mẫu cao su.
      const stop=tach&&s.day.t<moc[1]?moc[1]:moc[2];
      s.day.t=Math.min(stop,s.day.t+dt/10);
      if(s.day.t===stop){running=false;save()}
    }
    const {t,yaw,pitch}=s.day;
    const key=[t,yaw,pitch,cv.clientWidth,cv.clientHeight,zoom,running,canMo].join('/');
    if(last===key)return true;
    if(paint){paint(t,yaw,pitch,zoom);last=key}
    const k=t<.16?0:t<.48?1:2;
    tabs.forEach((el,j)=>el.setAttribute('aria-pressed',String(j===k)));
    const info=choDoan?goiY:!paint?'Đang mở mô hình…':chu[k];
    if(text.textContent!==info)text.textContent=info;
    start.textContent=running?'Dừng':t>=moc[2]?'Xem lại':tach?(t<moc[1]?tach:chiTiet):t?'Tiếp tục':'Phát';
    next.textContent=canMo?config.ve:'Dự đoán ngay';
    slider.value=Math.round(t*1000);
    return true;
  }
  function kiem(){
    const a=cv.getBoundingClientRect(),b=controls.getBoundingClientRect();
    return [
      ['H4','Chưa dự đoán thì chỉ xem lớp vật thật',s.dau!=null||expl||(!xemLai&&foot.hidden&&s.day.t<=.59)],
      ['H7','Ảnh và thanh tách lớp ở trong vùng quan sát',!!paint&&a.width>0&&a.height>0&&a.bottom<=b.top+1&&controls.scrollWidth<=controls.clientWidth+1],
      ['H9','Lộ trình hợp lệ',!document.querySelector('.mx-loi')],
      ['H17','Độ phủ mô hình hạt',null,'Đang xem vật thật. Đo mô hình hạt sau dự đoán.']
    ];
  }
  return {frame,exit,kiem,get active(){return active},
    rotate(key){if(flat||key.endsWith('Left')||key.endsWith('Right'))s.day.yaw+=['ArrowLeft','ArrowDown'].includes(key)?-.16:.16;else s.day.pitch+=key==='ArrowUp'?-.16:.16;save()},
    zoomBy:scale,zoomReset(){zoom=1},zoomPct:()=>Math.round(100*zoom)};
}
