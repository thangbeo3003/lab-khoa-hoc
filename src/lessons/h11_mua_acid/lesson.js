import {h} from '../../shell/shell.js';
import {zoomBox} from '../../shell/labui.js';
import {khop,catBot,datLaiMan,manXong} from '../../shell/luot.js';
import {meta,steps,MIX,causeQuestion,acidEquations} from './giao_an.js';
import {comparison} from './luot_bai.js';
import {measure,phText} from './mo_hinh.js';
import {drawPH} from './bieu_do.js';
import {fuelForm} from './thuc_te.js';

export {meta,steps,MIX};
const flat=new URLSearchParams(location.search).get('mode')==='2d';
/* Sa bàn Blender trên sân khấu chung (03/12, sa_ban_3d.js) là bản 3D mặc định; &canh=cu xem bản dựng bằng mã (canh_3d.js).
   GLB tải lỗi thì rơi về bản mã và báo bằng lời, không chặn bài. Logic bài bên dưới giữ nguyên. */
const dungBlender=!flat&&new URLSearchParams(location.search).get('canh')!=='cu';
const thanhPho=dungBlender?await import('./thanh_pho_blender.js').then(m=>m.taiThanhPhoBlender()).catch(error=>{console.warn('Sa bàn Blender không tải được.',error);return null;}):null;
const {createView}=await import(flat?'./so_do_2d.js':thanhPho?'./sa_ban_3d.js':'./canh_3d.js');
const initial=()=>({factory:'cao',traffic:'cao',filter:false});
const level=value=>value==='thap'?'thấp':'cao';
const origin={
  factory:'Nhà máy đốt nhiên liệu chứa sulfur có thể thải SO₂. Quá trình đốt ở nhiệt độ cao cũng có thể sinh NOₓ.',
  traffic:'Động cơ đốt trong là một nguồn NOₓ. Trong bài này, xe đại diện cho phần NOₓ từ giao thông.'
};

export function createLesson(shell){
  shell.els.stage.closest('.lk').classList.add('is-v3');
  const host=h('div',{'aria-label':'Sa bàn mưa acid',style:'position:absolute;inset:0;overflow:hidden'});
  shell.els.stage.prepend(host);
  const d=shell.state.data;
  d.rows??=[]; d.seen??=[]; d.experiment??=initial(); d.application??=initial(); d.draft??={};
  let step=0, time=0, run=null, feedback='', sceneId;
  const config=()=>step>=2?d.application:d.experiment;
  const explaining=()=>sceneId?.()==='2.0';
  const acted=()=>!khop(config(),initial());
  const result=()=>step>=2
    ? (d.appliedRow&&khop(d.appliedRow,config())?d.appliedRow:null)
    : d.rows.findLast(row=>khop(row,config()));
  const charts=new Set();
  function refreshCharts(){
    for(const el of charts)drawPH(el,d.rows,step===2?d.appliedRow:null);
  }
  function done(i){
    if(i===0)return ['factory','traffic'].every(id=>d.seen.includes(id));
    if(i===1)return manXong(d.rows,comparison,d.mix?.tl?.['1.0']);
    if(i===2)return !!d.appliedRow&&d.cause==='HNO3';
    return !!d.calculated;
  }
  function notify(message){
    feedback=message;refreshCharts();shell.save();shell.refresh();shell.rerenderPanel();
  }
  function setValue(id,value){
    if(run||explaining()||step===3)return;
    if(step===1&&id!=='filter')return;
    config()[id]=value;
    notify(result()?'Đang xem mẫu đã đo ở cấu hình này.':'Đã đổi điều kiện. Hứng một mẫu mưa để đo pH.');
  }
  function act(id,key){
    if(run||explaining())return;
    if(step===0){
      if(!origin[id]){
        notify(id==='filter'?'Tháp xử lí làm giảm SO₂ trước khi khí thoát qua ống khói.':'Trạm hứng lấy mẫu nước mưa trực tiếp trước khi nước chảy vào hồ.');
        return;
      }
      if(!d.seen.includes(id))d.seen.push(id);
      notify(origin[id]);
      return;
    }
    if(step===3){
      if(id==='calculate')shell.els.card.querySelector('input')?.focus();
      return;
    }
    if(id==='cause'&&step===2&&d.appliedRow){
      const choice=causeQuestion.chon.find(c=>c.k===key);
      if(choice){d.cause=choice.k;notify(choice.vi_sao);}
      return;
    }
    if(id==='filter')setValue(id,!config().filter);
    if(id==='factory'||id==='traffic'){
      if(step===2)setValue(id,config()[id]==='cao'?'thap':'cao');
      else notify(origin[id]+' Trong cặp lượt này giữ nguyên mức phát thải đầu vào.');
    }
    if(id==='rain'){
      if(step===2&&!acted()){notify('Chọn một biện pháp ở nguồn trước khi hứng mẫu.');return;}
      run={elapsed:0,row:measure(config())};
      notify('Đang theo dõi khí phát thải, sự tạo acid trong mây và nước mưa vào trạm hứng.');
    }
  }
  const render=createView(host,act,{shell,thanhPho});
  if(render.zoom)zoomBox(render.zoom,shell.els.stage); /* 06/12: 2D phóng to, dời khung (LOGIC_FINAL_SA_BAN 3b.8); bản 3D xoay, phóng bằng chuột trên sân khấu chung */
  if(dungBlender&&!thanhPho){
    const toast=h('div',{class:'lk-toast',role:'status'},'Sa bàn Blender tải lỗi. Đang hiển thị bản dựng bằng mã.');
    shell.els.stage.append(toast);setTimeout(()=>{toast.hidden=true;},12000);
  }
  function update(dt){
    time+=dt;
    if(!run)return;
    run.elapsed+=dt;
    if(run.elapsed<3)return;
    const row=run.row;run=null;
    if(step===1){
      d.rows.push({...row,id:(d.rows.at(-1)?.id||0)+1,step,man:'1.0'});
      d.rows=catBot(d.rows,30,[comparison]);
    }else if(step===2){d.appliedRow=row;delete d.cause;}
    notify('Trạm hứng đo được pH '+phText(row.ph)+' (mô phỏng).');
  }
  function draw(){
    render({...config(),step,progress:run?Math.min(1,run.elapsed/3):0,running:!!run,
      rainPH:run?.row.ph,result:run||step===0?null:result(),seen:d.seen,time});
  }
  let previous=performance.now();
  function frame(now){
    update(Math.max(0,(now-previous)/1000));previous=now;draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  function process(){
    const actions=[];
    function add(id,label,next,finished,can=true){
      actions.push({id,label,n:actions.length+1,next,done:!!finished,can:can&&!run});
    }
    if(step===0){
      add('factory','Xem nguồn khí ở nhà máy',!d.seen.includes('factory'),d.seen.includes('factory'));
      add('traffic','Xem nguồn khí ở đường xe',d.seen.includes('factory'),d.seen.includes('traffic'));
    }else if(step===3)add('calculate','Điền khối lượng SO₂ và CaCO₃',!done(3),done(3));
    else{
      if(step===2){
        add('factory',config().factory==='cao'?'Giảm đốt nhiên liệu ở nhà máy':'Khôi phục mức đốt ở nhà máy',false,config().factory==='thap');
        add('traffic',config().traffic==='cao'?'Giảm lưu lượng xe':'Khôi phục lưu lượng xe',false,config().traffic==='thap');
      }
      add('filter',config().filter?'Tắt xử lí SO₂':'Bật xử lí SO₂',step===2&&!acted(),config().filter);
      add('rain','Hứng mưa và đo pH',step===1||(acted()&&!result()),!!result(),step===1||acted());
    }
    if(step===2&&d.appliedRow){
      actions.push({id:'cause',n:actions.length+1,label:causeQuestion.q,next:!!result()&&!done(2),done:done(2),can:!run,options:causeQuestion.chon.map(c=>({k:c.k,label:c.text,on:c.k===d.cause}))});
    }
    return {steps:actions,busy:!!run};
  }
  /* stage, benches: sân khấu chung của bản Blender để __kiemMau (E14, E16), __kiemChatLieu (E18) và qa_sa_ban đo được; bản mã và 2D để trống như cũ */
  const lab={update,draw,act:(_bid,id,key)=>act(id,key),proc:process,stage:render.stage,benches:render.benches};
  return {lab,isDone:done,
    enter(i){step=i;run=null;feedback='';refreshCharts();},
    renderCard(i,card){
      card.append(h('h2',{class:'lk-q'},steps[i].q));
      const prompts=[
        'Tìm ống khói và xe trên đường. Chạm từng nguồn để đọc loại khí có thể phát sinh. Ngoài các nguồn nhân tạo, NOₓ cũng có thể hình thành khi có sấm sét.',
        'Giữ cùng mức đốt, lưu lượng xe, gió và lượng mưa. Hứng mẫu khi chưa xử lí, rồi bật tháp xử lí SO₂ và đo lại tại cùng một trạm. Mở Đồ thị, so hai điểm với nhau và với mốc 5,6.',
        'Để thử riêng tác động của NOₓ, giữ nguyên mức đốt và tháp xử lí, giảm lưu lượng xe rồi hứng một mẫu. Em cũng có thể thử biện pháp khác. So với mẫu trước xử lí và giải thích vì sao NOₓ vẫn có thể tạo acid.',
        'Nhà máy đốt 10.000 t than mỗi ngày, chứa 1% sulfur theo khối lượng. Giả sử toàn bộ sulfur thành SO₂, khử hết bằng CaCO₃ tinh khiết theo tỉ lệ mol 1 : 1. Dùng M lần lượt là 32, 64 và 100 g/mol cho S, SO₂ và CaCO₃.'
      ];
      card.append(h('p',{class:'lk-ctx'},prompts[i]));
      if(i===1||i===2)card.append(h('div',{class:'lk-task'},h('strong',{},'Tạo acid trong mây'),...acidEquations.map(eq=>h('div',{},eq))));
      if(i===3)card.append(fuelForm(d.draft,()=>{d.calculated=false;shell.save();},(correct,message)=>{d.calculated=correct;notify(message);}));
      if(feedback)card.append(h('p',{class:'lk-task',role:'status'},feedback));
    },
    renderPanel(i,panel){
      panel.append(h('h3',{class:'lk-sub'},'Điều kiện mô phỏng'),
        h('p',{},'Mức đốt tại nhà máy: '+level(config().factory)+'. Lưu lượng xe: '+level(config().traffic)+'. Xử lí SO₂: '+(config().filter?'bật.':'tắt.')),
        h('p',{},'Các lượt dùng cùng gió và lượng mưa. pH là số minh hoạ xu hướng. Mô hình quy phần SO₂ cho nhà máy và phần NOₓ cho xe để khảo sát từng nguồn. Màu mây và giọt mưa là quy ước hiển thị.'));
      if(i===2&&d.appliedRow)panel.append(h('p',{},'pH trước biện pháp (mốc mô hình): '+phText(measure(initial()).ph)+'. Mẫu đã đo sau biện pháp: '+phText(d.appliedRow.ph)+'.'));
    },
    mix:{bid:'thanhpho',
      chart(el){charts.add(el);drawPH(el,d.rows,step===2?d.appliedRow:null);},bindScene:fn=>{sceneId=fn;},
      knob:{get:key=>config()[key],set:setValue,cur:()=>({...config()}),rows:()=>d.rows,same:row=>khop(row,config()),view:result},
      cols:{filter:['Xử lí SO₂',r=>r.filter?'Bật':'Tắt'],factory:['Mức đốt',r=>level(r.factory)],traffic:['Xe',r=>level(r.traffic)],ph:['pH nước mưa',r=>phText(r.ph)]},
      reset(i){
        run=null;
        if(i===0)d.seen=[];
        if(i===1){datLaiMan(d,comparison);d.experiment=initial();}
        if(i===2){delete d.appliedRow;delete d.cause;d.application=initial();}
        if(i===3){d.calculated=false;d.draft={};}
        if(d.mix){d.mix.tk=false;delete d.mix.chot?.[3];}
        notify('Đã đặt lại màn.');
      }
    }
  };
}
