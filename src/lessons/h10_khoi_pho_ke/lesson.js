import { h } from '../../shell/shell.js';
import { meta, steps, MIX, questions } from './giao_an.js';
import { samples, iodineSample, format, measure, sameSample } from './mo_hinh.js';
import { plot } from './pho.js';
export {meta,steps,MIX};
/* Sân khấu cần kích thước thực của viewport ngay lần đặt máy quay đầu tiên. */
const style=h('link',{rel:'stylesheet',href:new URL('./may.css',import.meta.url).href});
await new Promise(resolve=>{
  style.onload=style.onerror=resolve;
  document.head.append(style);
});
const flat=new URLSearchParams(location.search).get('mode')==='2d';
const shared=new URLSearchParams(location.search).get('canh')==='blender';
const preview=!flat && shared;
const blender=preview?await import('./may_blender.js'):null;
const model=blender?await blender.loadMachine().catch(error=>{
  console.warn('Không tải được máy Blender.',error);
  return null;
}):null;
const art2d=flat&&shared?await import('./phong_2d.js'):null;
const room=art2d?await art2d.loadRoom().catch(error=>{
  console.warn('Không tải được ảnh phòng phân tích.',error);
  return null;
}):null;
const {createView}=model?blender:room?art2d:await import(flat?'./so_do_2d.js':'./may_3d.js');
const BID='khoipho';

export function createLesson(shell){
  const root=shell.els.stage.closest('.lk');root.classList.add('is-v3');
  const d=shell.state.data;
  d.rows??=[];d.element??='Cl';d.fractions??=[...samples[d.element].initial];
  const machine=h('div',{class:'ms-layout'});
  const viewport=h('div',{class:'ms-view','aria-label':'Khối phổ kế trong phòng phân tích'});
  shell.els.stage.prepend(machine);machine.append(viewport);
  const screen=h('canvas',{width:480,height:264});
  const readout=h('canvas',{class:'ms-spectrum',width:640,height:300,'aria-label':'Phổ tại detector'});
  machine.append(readout);
  const charts=new Set();
  let step=0,opened=!!d.open,cut=Number(opened),scan=null,feedback='',sceneId=null,screenVersion=0;
  const current=()=>step===2 ? d.iodineResult : d.rows.findLast(row=>sameSample(row,d.element,d.fractions));
  const compared=()=>d.rows.some((r,i)=>d.rows.slice(i+1).some(s=>s.element===r.element&&!sameSample(s,r.element,r.fractions)));
  const done=i=>[!!d.seen,compared()&&!!d.explained,!!d.applied][i];
  const renderSpectrum=()=>{
    const row=current();
    showSignal(row,1);
    for(const cv of charts){if(!cv.isConnected)charts.delete(cv);else plot(cv,row,1,!!d.hideMean);}
  };
  let signal=null, signalProgress=1;
  function drawReadout(){
    if(readout.hidden||!signal)return;
    const ratio=Math.min(devicePixelRatio,2);
    const w=Math.round(readout.clientWidth*ratio),h=Math.round(readout.clientHeight*ratio);
    if(!w||!h)return;
    if(readout.width!==w||readout.height!==h){readout.width=w;readout.height=h;}
    plot(readout,signal,signalProgress,!!d.hideMean,12*ratio);
  }
  new ResizeObserver(drawReadout).observe(readout);
  function showSignal(row,progress){
    signal=row;signalProgress=progress;
    plot(screen,row,progress,!!d.hideMean);screenVersion++;
    readout.hidden=step===0||!row;
    if(!readout.hidden){
      drawReadout();
      readout.setAttribute('aria-label','Phổ '+row.element+' · '+row.masses.map((m,i)=>'m/z '+m+', '+row.fractions[i]+'%').join(' · '));
    }
  }
  const say=text=>{feedback=text;shell.save();shell.refresh();shell.rerenderPanel();};
  const onExperiment=()=>step===1&&(!sceneId||sceneId()==='1.0');
  const button=(text,act)=>h('button',{type:'button',class:'lk-btn',onclick:act},text);
  function controls(){
    const box=h('fieldset',{class:'ms-ratios'},h('legend',{},'Thành phần lọ '+d.element));
    const mass=samples[d.element].masses;
    for(let i=0;i<mass.length-1;i++){
      const last=mass.length-1, max=d.fractions[i]+d.fractions[last];
      const range=h('input',{type:'range',min:0,max,step:1,value:d.fractions[i],disabled:!!scan,'aria-label':'Phần trăm đồng vị '+mass[i]});
      const value=h('output',{},format(d.fractions[i])+'%');
      range.oninput=()=>{value.textContent=range.value+'%';};
      range.onchange=()=>{
        const diff=Number(range.value)-d.fractions[i];d.fractions[i]+=diff;d.fractions[last]-=diff;changed();
      };
      box.append(h('label',{},'Đồng vị '+mass[i],value,range));
    }
    box.append(h('small',{},'Đồng vị '+mass.at(-1)+' · '+d.fractions.at(-1)+'% còn lại'));
    return box;
  }
  function changed(){
    renderSpectrum();
    say(current()?'Đang xem lượt đã ghi ở thành phần này.':'Chưa đo ở thành phần này.');
  }
  function act(id,key){
    if(scan||sceneId?.()==='2.0')return;
    if(id==='cut'){
      opened=!opened;d.open=opened;if(opened)d.seen=true;
      say(opened?'Đã mở mặt cắt. Các đường cong minh hoạ ion đi qua từ trường.':'Đã đóng mặt cắt.');return;
    }
    if(id==='sample'){
      if(step===2&&!key){d.iodineLoaded=true;say('Đã nạp mẫu iodine minh hoạ, tỉ lệ 50% mỗi đồng vị.');}
      else if(onExperiment()){
        if(samples[key]&&key!==d.element){
          d.element=key;d.fractions=[...samples[key].initial];changed();
        }
        root.querySelector('.mx-tabs [data-k="param"]')?.click();
        shell.els.panel.querySelector('.ms-ratios input')?.focus({preventScroll:true});
      }
      return;
    }
    if(id==='answer'&&compared()&&onExperiment()){
      const choice=questions.answer.chon.find(c=>c.k===key);
      if(choice){d.explained=choice.dung;say(choice.vi_sao);}return;
    }
    if(id==='iodine'&&step===2&&d.iodineResult){
      const choice=questions.iodine.chon.find(c=>c.k===key);
      if(choice){d.applied=choice.dung;say(choice.vi_sao);}return;
    }
    if(id==='scan'&&(onExperiment()||step===2)){
      if(step===2&&!d.iodineLoaded){say('Chạm cửa nạp để đặt mẫu iodine minh hoạ.');return;}
      if(!opened){say('Chạm buồng phân tích để mở mặt cắt trước khi đo.');return;}
      scan={elapsed:0,row:step===2?measure('I',iodineSample.initial):measure(d.element,d.fractions)};
      showSignal(scan.row,0);say('Đang ghi tín hiệu ion…');
    }
  }
  function process(){
    const item=(id,label,can,next,finished,options)=>({id,label,can:can&&!scan,next,done:finished,options});
    let list;
    if(step===0)list=[item('cut','Mở / đóng mặt cắt máy',true,!d.seen,!!d.seen)];
    else if(step===2)list=[
      item('sample','Nạp mẫu iodine minh hoạ',true,!d.iodineLoaded,!!d.iodineLoaded),
      item('cut','Mở / đóng mặt cắt máy',true,d.iodineLoaded&&!opened,opened),
      item('scan','Đo phổ iodine',d.iodineLoaded&&opened,d.iodineLoaded&&opened&&!d.iodineResult,!!d.iodineResult),
      item('iodine','Chọn nhận xét về iodine',!!d.iodineResult,!!d.iodineResult&&!d.applied,!!d.applied,questions.iodine.chon.map(c=>({label:c.text,k:c.k,on:!!d.applied&&c.dung})))];
    else{
      const ready=compared(), has=!!current();
      const first=d.rows.find(row=>row.element===d.element);
      const changedRatio=!!first&&!sameSample(first,d.element,d.fractions);
      list=[item('cut','Mở / đóng mặt cắt máy',true,!opened,opened),
        item('sample','Chọn mẫu và chỉnh tỉ lệ ở giá lọ',true,opened&&has&&!ready,ready||changedRatio),
        item('scan',first?'Đo phổ ở tỉ lệ mới':'Đo phổ lần đầu',opened,opened&&!has,ready)];
      if(ready)list.push(item('answer','Giải thích hai phổ đã đo',true,!d.explained,!!d.explained,questions.answer.chon.map(c=>({label:c.text,k:c.k,on:!!d.explained&&c.dung}))));
    }
    return {steps:list.map((s,i)=>({...s,n:i+1})),busy:!!scan};
  }
  const lab={proc:process,act:(_bid,id,key)=>act(id,key),update,draw:paint};
  const draw=createView(viewport,screen,act,{shell,model,room,shared});
  if(draw.stage) lab.stage=draw.stage;
  if(model||room) machine.classList.add('ms-blender');
  if(model) lab.benches=draw.benches;
  if(preview&&!model){
    machine.append(h('span',{class:'ms-fallback',role:'status'},'Không tải được mô hình Blender. Đang dùng bản dựng 01/12.'));
  }
  renderSpectrum();
  let previous=performance.now(),lastPaint=-1;
  function update(delta){
    cut=Math.max(0,Math.min(1,cut+(opened?delta:-delta)/1.2));
    if(scan)scan.elapsed+=delta;
    const progress=scan?Math.min(1,scan.elapsed/2.2):0;
    if(scan&&Math.floor(progress*20)!==lastPaint){
      lastPaint=Math.floor(progress*20);showSignal(scan.row,progress);
    }
    if(scan&&progress>=1){
      if(step===2)d.iodineResult=scan.row;
      else d.rows.push({...scan.row,id:(d.rows.at(-1)?.id||0)+1,step:1,man:'1.0'});
      scan=null;lastPaint=-1;renderSpectrum();say(step===2?'Đã ghi phổ iodine. Đọc các đỉnh 127 và 131 trên detector.':'Đã ghi phổ vào Số liệu.');
    }
  }
  function paint(){
    draw({step,element:d.element,cut,running:!!scan,progress:scan?Math.min(1,scan.elapsed/2.2):0,fractions:step===2?iodineSample.initial:d.fractions,hasResult:step!==0&&!!signal,screenVersion});
  }
  function frame(now){
    update(Math.max(0,(now-previous)/1000));previous=now;
    paint();
    requestAnimationFrame(frame);
  }
  if(model){
    draw.stage.onFrame(delta=>{update(delta);paint();});
  }else requestAnimationFrame(frame);
  return {lab,isDone:done,
    enter(i){step=i;scan=null;lastPaint=-1;feedback='';renderSpectrum();},
    renderCard(i,host){
      host.append(h('h2',{class:'lk-q'},steps[i].q));
      host.append(h('p',{class:'lk-ctx'},i===2?'Muối i-ốt chứa ¹²⁷I bền. ¹³¹I được dùng trong y học. Tuyến giáp hấp thu iodide của cả hai vì chúng có tính chất hoá học tương tự.':i===1?'Chạm lọ Cl, Cu hoặc Mg trên giá, rồi chỉnh phần trăm đồng vị trong Tham số. Đo lại cùng nguyên tố sau khi đổi thành phần mẫu.':'Chạm vùng giữa vỏ máy để thấy đường ion. Màu phân biệt các chùm, độ cong đã phóng đại.'));
      if(feedback)host.append(h('p',{class:'lk-task',role:'status'},feedback));
    },
    renderPanel(i,host){
      host.append(h('h3',{class:'lk-sub'},'Khối phổ kế'),h('p',{},'Ion dương đơn điện tích · '+(i===2?'I':d.element)));
      if(i===1)host.append(controls(),button('Đo phổ',()=>act('scan')));
      const hide=h('input',{type:'checkbox',checked:d.hideMean});
      hide.onchange=()=>{d.hideMean=hide.checked;renderSpectrum();shell.save();};
      host.append(h('label',{},hide,' Ẩn đáp số trên phổ'));
    },
    mix:{bid:BID,bindScene:fn=>{sceneId=fn;},knob:{rows:()=>d.rows,same:r=>sameSample(r,d.element,d.fractions),cur:()=>({element:d.element})},
      compareRows(rows){
        const latest=rows.findLast(row=>sameSample(row,d.element,d.fractions))
          || rows.findLast(row=>row.element===d.element);
        if(!latest) return [];
        const earlier=rows.findLast(row=>row.element===latest.element
          && !sameSample(row,latest.element,latest.fractions));
        return earlier?[earlier,latest].sort((a,b)=>a.id-b.id):[latest];
      },
      cols:{element:['Mẫu',r=>r.element],fractions:['Tỉ lệ (%)',r=>r.fractions.join(' / ')],mean:['Ā gần đúng',r=>d.hideMean?'Đã ẩn':format(r.mean)]},
      chart(host){const cv=h('canvas',{width:640,height:350,style:'width:100%;height:auto','aria-label':'Phổ các đồng vị theo m/z'});host.append(cv);charts.add(cv);plot(cv,current(),1,!!d.hideMean);},
      reset(i){scan=null;if(i===0){opened=d.open=false;d.seen=false;}else if(i===1){d.rows=[];d.explained=false;}else {d.applied=false;d.iodineLoaded=false;delete d.iodineResult;}
        if(d.mix){d.mix.tk=false;delete d.mix.pin?.['1.0'];}renderSpectrum();say('Đã đặt lại màn.');}
    }};
}
