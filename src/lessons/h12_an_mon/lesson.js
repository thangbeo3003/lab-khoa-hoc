import {h} from '../../shell/shell.js';
import {khop,catBot,datLaiMan,manXong} from '../../shell/luot.js';
import {meta,steps,MIX,trials} from './giao_an.js';
import {metals,sampleName,sample,circuit,hull,format,demand,hullAt,rankedSamples} from './mo_hinh.js';
import {auditForm} from './thuc_te.js';
import {dockView} from './san_khau.js';
export {meta,steps,MIX};

export function createLesson(shell){
  const d=shell.state.data;
  d.rows??=[];d.seen??=[];d.closed??=false;d.metal??='Fe';
  d.fit??={metal:null,connected:false,kg:7};d.audit??={};
  shell.els.stage.closest('.lk').classList.add('is-v3');
  const freshCase=()=>({prediction:null,aged:false,order:[],atHull:false});
  if(!d.seaCase){
    d.seaCase=freshCase();
    /* Bản cũ có thể đã lắp khối trước khi có phép thử nước biển. Giữ lượt ở giá và phiếu tính. */
    d.fit={metal:null,connected:false,kg:d.fit.kg};delete d.ship;delete d.held;d.signed=false;
    if(d.mix){d.mix.tk=false;delete d.mix.chot?.[3];}
  }
  d.hullTrials??={};
  const sea=d.seaCase;
  let step=0,run=null,feedback='',sceneId,inspect=false;
  const cfg=()=>step===1?{closed:d.closed}:{metal:d.metal};
  const current=()=>step===1||step===2?d.rows.findLast(r=>r.step===step&&khop(r,cfg())):step>=3?d.ship:null;
  const evidence=()=>manXong(d.rows,trials[1],d.mix?.tl?.['1.1']);
  const caseReady=()=>evidence()&&sea.aged&&rankedSamples(sea.order);
  const onRack=()=>step===3&&!(caseReady()&&sea.atHull);
  function done(i){
    if(i===0)return d.seen.includes('site')&&d.seen.includes('rack');
    if(i===1||i===2)return manXong(d.rows,trials[i-1],d.mix?.tl?.[trials[i-1].sid]);
    return !!d.hullTrials.bare&&!!d.hullTrials.Cu&&!d.held&&!!d.ship?.optimal&&caseReady()&&sea.atHull&&(i===3||!!d.signed);
  }
  const charts=new Set();
  function chart(el){
    if(step>=3&&sea.atHull){
      const fig=h('figure',{class:'dock-chart'},h('figcaption',{},'Cùng vết thép lộ · sau 365 ngày trong nước biển'));
      for(const [id,name] of [['bare','Thép trần'],['Cu','Nối Cu'],['Zn','Nối Zn']]){
        const r=d.hullTrials[id];
        fig.append(h('p',{},h('strong',{},name+(id==='Zn'&&r?' · '+format(r.kg)+' kg':'')),h('span',{},r?.observation??'Chưa thử')));
      }
      el.replaceChildren(fig);return;
    }
    const rows=step===1?trials[0]:trials[1];
    const figure=h('figure',{class:'dock-chart'},h('figcaption',{},step===1?'Khí ở điện cực · cùng dung dịch acid':'Gỉ trên Fe · cùng ba ngày trong nước'));
    for(const t of rows.luot){
      const r=d.rows.findLast(x=>x.step===t.step&&khop(x,t.dat));
      figure.append(h('p',{},h('strong',{},t.ten),h('span',{},r?.observation??'Chưa quan sát'),r&&h('small',{},r.path)));
    }
    if(el.classList.contains('mx-big')){
      const detail=h('figure',{class:'dock-reference'},
        h('img',{src:'./assets/life13/CHEM12-03.webp',alt:'Các anode trên mạn thép cạnh chân vịt khi tàu ở ụ.'}),
        h('figcaption',{},h('strong',{},'Zn → mối nối → vỏ thép. '),'Anode trên phần chìm cạnh chân vịt. Khi tàu xuống nước, electron đi từ Zn qua mối nối tới thép.'));
      el.replaceChildren(h('div',{class:'dock-explanation'},detail,figure));
    }else el.replaceChildren(figure);
  }
  function notify(msg){
    feedback=msg;
    for(const el of charts){if(el.isConnected)chart(el);else charts.delete(el);}
    shell.save();shell.refresh();shell.rerenderPanel();paint();
  }
  function setValue(key,value){
    if(run||sceneId?.()==='2.0')return;
    if(step===1&&key==='closed')d.closed=!!value;
    else if(step===2&&key==='metal'&&metals.includes(value))d.metal=value;
    else return;
    notify(current()?'Đang xem lượt đã ghi.':'Đã đổi cấu hình. Hãy quan sát một lượt.');
  }
  function changeFit(change){
    Object.assign(d.fit,change);delete d.ship;d.signed=false;
    if(d.mix){d.mix.tk=false;delete d.mix.chot?.[3];}
    if(d.fit.metal===null)return notify('Đã đưa vết thép lộ về ngày 0, gá để trống.');
    notify(d.fit.connected?'Đã nối dây dẫn giữa khối và thép lộ.':'Khối nằm trên gá cách điện. Mạch qua vỏ tàu đang hở.');
  }
  function act(id){
    if(run||sceneId?.()==='2.0')return;
    if(step===0&&id==='overview'){inspect=false;return notify('Toàn cảnh cảng. Giá thử ở trên cầu, đối diện mạn tàu.');}
    if(step===0&&['site','rack'].includes(id)){
      inspect=id==='site';
      if(!d.seen.includes(id))d.seen.push(id);
      return notify(id==='site'?'Vị trí lắp nằm dưới đường nước. Khi sơn bong, thép lộ tiếp xúc với nước biển.':'Giá ở trên cầu tàu. Ta thử các cặp kim loại tại đây trước khi chọn anode cho mạn.');
    }
    if(step===1&&id==='switch')return setValue('closed',!d.closed);
    if(step===2&&metals.includes(id))return setValue('metal',id);
    if(step===3&&onRack()){
      if(!evidence()){
        if(id==='back'){const url=new URL(location.href);url.searchParams.set('man','1.1');location.assign(url);}
        return;
      }
      if(id==='pickSample'){
        shell.els.stage.querySelector('.dock-tag[data-dock=Fe]:not([hidden])')?.focus();
        return;
      }
      if(metals.includes(id)){
        if(!sea.aged){sea.prediction=id;return notify('Dự đoán mẫu gỉ nhiều nhất: '+sampleName(id)+'.');}
        if(rankedSamples(sea.order)||sea.order.includes(id))return;
        sea.order.push(id);
        if(sea.order.length===4&&!rankedSamples(sea.order)){sea.order=[];return notify('Thứ tự chưa khớp. So diện tích gỉ trên bốn đinh rồi chọn lại từ nhiều đến ít.');}
        return notify('Thứ tự đã chọn: '+sea.order.map(sampleName).join(' › '));
      }
      if(id==='run'&&sea.prediction&&!sea.aged){run={elapsed:0,sea:true};return notify('Cả bốn ống đang ngâm ở cùng điều kiện.');}
      if((id==='toHull'||id==='site')&&caseReady()){sea.atHull=true;return notify('Từ kết quả trên giá, lấy một vật liệu ở cầu tàu rồi chạm giá lắp trên mạn.');}
      return;
    }
    if(step===3){
      if(id==='bare'){delete d.held;return changeFit({metal:null,connected:false});}
      if(id==='Cu'||id==='Zn'){d.held=id;d.signed=false;if(d.mix){d.mix.tk=false;delete d.mix.chot?.[3];}return notify('Đang cầm khối '+id+'. Chạm giá trên mạn để lắp.');}
      if(id==='mount'&&d.held){const metal=d.held;delete d.held;return changeFit({metal,connected:false});}
      if(id==='bond'&&d.held)return act('mount');
      if(id==='bond'&&d.fit.metal)return changeFit({connected:!d.fit.connected});
      if(id==='mass'){const field=shell.els.stage.querySelector('.dock-mass input');if(field){field.focus();field.select();}return;}
      if(id==='weigh'&&d.fit.metal==='Zn'&&!d.held){
        const field=shell.els.stage.querySelector('.dock-mass input');
        if(field?.validity.valid&&Number.isFinite(field.valueAsNumber))return changeFit({kg:field.valueAsNumber});
        return;
      }
    }
    if(id==='run'&&step>=1&&step<=3){
      if(step===3&&d.held)return notify('Đặt khối lên gá hoặc trả khối về cầu tàu trước khi thử.');
      const row=step===1?circuit(d.closed):step===2?sample(d.metal):hull(d.fit.metal,d.fit.connected,d.fit.kg);
      run={elapsed:0,row};notify('Đang quan sát…');
    }
    if(id==='audit'&&step===4)shell.els.card.querySelector('input')?.focus();
  }
  function process(){
    const list=[];
    const add=(id,label,next=false,finished=false,can=true)=>list.push({id,label,next,can:can&&!run,done:finished,n:list.length+1});
    if(step===0&&inspect){add('overview','Lùi ra toàn cảnh cảng',true);}
    else if(step===0){add('site','Soi phần vỏ dưới đường nước',!d.seen.includes('site'),d.seen.includes('site'));add('rack','Xem giá thử trên cầu',d.seen.includes('site'),d.seen.includes('rack'));}
    if(step===1){add('switch',d.closed?'Mở khoá K':'Đóng khoá K');add('run','Quan sát điện cực',true,!!current());}
    if(step===2){for(const m of metals)add(m,'Chọn '+sampleName(m),false,m===d.metal);add('run','Tua cả giá tới ngày thứ ba',true,!!current());}
    if(step===3&&onRack()){
      if(!evidence())add('back','Về giá thử và hoàn tất kết luận',true);
      else if(caseReady())add('toHull','Mang kết luận tới vỏ tàu',true);
      else{
        if(!sea.prediction||sea.aged)add('pickSample',sea.aged?'Chọn ống theo mức gỉ':'Chọn mẫu dự đoán trên giá',true);
        for(const m of metals)add(m,(sea.aged?'Xếp ':'Dự đoán ')+sampleName(m),false,sea.aged?sea.order.includes(m):sea.prediction===m,!sea.aged||!sea.order.includes(m));
        if(!sea.aged)add('run','Tua cả giá 30 ngày',!!sea.prediction,false,!!sea.prediction);
      }
    }else if(step===3){
      const needBare=!d.hullTrials.bare,needCu=!d.hullTrials.Cu;
      if(d.fit.metal||d.held)add('bare','Để thép trần',!d.held&&!!d.fit.metal&&needBare);
      add('Cu','Lấy khối Cu',!needBare&&needCu&&d.fit.metal!=='Cu'&&!d.held,d.held==='Cu');
      add('Zn','Lấy khối Zn',!needBare&&!needCu&&d.fit.metal!=='Zn'&&!d.held,d.held==='Zn');
      if(d.held)add('mount','Đặt '+d.held+' vào gá cách điện',true);
      add('bond',d.fit.connected?'Ngắt mối nối':'Nối với vỏ thép',!!d.fit.metal&&!d.fit.connected,d.fit.connected,!!d.fit.metal&&!d.held);
      add('mass','Chỉnh lượng Zn',d.ship?.metal==='Zn'&&d.ship.connected&&!d.ship.optimal,false,d.fit.metal==='Zn'&&!d.held);
      add('run','Thử 365 ngày từ cùng vết tróc',!current()&&!d.held,!!current(),!d.held);
    }
    if(step===4)add('audit','Điền phiếu nghiệm thu',true,done(4));
    return {steps:list,busy:!!run};
  }
  const render=dockView(shell.els.stage,act,shell);
  const paint=()=>{
    const rack=onRack(),progress=run?Math.min(1,run.elapsed/2):1;
    const levels={};
    for(const m of metals){
      if(rack)levels[m]=(sea.aged||run?.sea)?progress:0;
      else if(step===2)levels[m]=run?progress:Number(d.rows.some(r=>r.step===2&&r.metal===m));
    }
    const row=rack?null:run?.row??current();
    render({inspect,hullState:hullAt(step>=3?row:null,progress),step:rack?2:step,seaRack:rack,sea,ready:evidence(),held:d.held,levels,seen:d.seen,closed:d.closed,metal:rack?sea.prediction:d.metal,fit:d.fit,row,progress,running:!!run});
  };
  function update(dt){
    if(!run)return;
    run.elapsed+=dt;if(run.elapsed<2)return;
    if(run.sea){run=null;sea.aged=true;return notify('Đã qua 30 ngày. Chạm bốn ống theo mức gỉ từ nhiều đến ít để kiểm dự đoán.');}
    const row=run.row;run=null;
    if(step===3){
      d.ship=row;
      if(row.metal===null)d.hullTrials.bare=row;
      else if(row.connected)d.hullTrials[row.metal]=row;
    }
    else if(step===2){
      let id=d.rows.at(-1)?.id||0;
      d.rows.push(...metals.map(m=>({...sample(m),id:++id,step,man:trials[1].sid})));
      d.rows=catBot(d.rows,40,trials);
    }else {d.rows.push({...row,id:(d.rows.at(-1)?.id||0)+1,step,man:trials[step-1].sid});d.rows=catBot(d.rows,40,trials);}
    notify(row.observation+(step===3&&row.success&&!row.optimal?' · Dư Zn. Hãy tìm nấc 0,1 kg nhỏ nhất vẫn đáp ứng nhu cầu.':'.'));
  }
  let previous=performance.now();
  function frame(now){update(Math.max(0,(now-previous)/1000));previous=now;paint();requestAnimationFrame(frame);}
  requestAnimationFrame(frame);
  const prompts=['Tìm chỗ thép lộ dưới đường nước, rồi chạm giá thử trên cầu tàu.',
    'Hai điện cực ngập trong H₂SO₄ loãng. Giữ nguyên điện cực và dung dịch, chỉ đổi khoá K. Quan sát riêng bọt trên Cu.',
    'Mỗi mẫu có cùng phần Fe lộ, cùng nước có oxygen. Tua cả giá ba ngày. Chạm từng ống để so với mẫu Fe trần.',
    'Thử trên cùng vết tróc của con tàu ở cảng Bình Định: để thép trần, nối Cu rồi nối Zn. Mỗi lượt bắt đầu ở ngày 0 trong cùng nước biển và kéo dài 365 ngày. Với Zn, chỉnh khối lượng theo nấc 0,1 kg để tìm nấc nhỏ nhất đủ điện lượng.',
    'Dùng F = 96.485 C/mol, M(Zn) = 65,38 g/mol, 1 Ah = 3.600 C. Tính dung lượng lí thuyết và hiệu suất so với 780 Ah/kg (làm tròn số nguyên). Tính lượng Zn cho 365 ngày với 0,5 A và hệ số sử dụng 0,8 (làm tròn 0,1 kg). Chọn bốn hạng mục nghiệm thu.'];
  return {lab:{proc:process,act:(_bid,id)=>act(id),update,draw:paint,stage:render.stage},isDone:done,
    enter(i){if(i!==step)inspect=false;step=i;run=null;feedback='';for(const el of charts)chart(el);},
    renderCard(i,el){
      el.append(h('h2',{class:'lk-q'},steps[i].q),h('p',{class:'lk-ctx'},prompts[i]));
      if(i===3&&onRack()){
        el.replaceChildren(h('h2',{class:'lk-q'},'Mẫu nào gỉ nhiều nhất trong nước biển?'),h('p',{class:'lk-ctx'},'Cả bốn ống ngâm trong nước muối 3,5%, ở 30 °C, độ ẩm 90%. Dự đoán trước khi tua 30 ngày. Sau đó chạm các mẫu theo mức gỉ từ nhiều đến ít.'),
          !evidence()?h('p',{},'Hoàn tất kết luận ở giá thử trước khi làm nhiệm vụ nước biển.'):document.createTextNode(''));
      }else if(i===3)el.append(h('p',{class:'lk-task'},'Dữ kiện · 0,5 A × 8.760 h. Mỗi kg Zn cung cấp 780 Ah, dùng được 80%.'),
        !evidence()?h('p',{},'Hoàn tất so bốn mẫu Fe và kết luận ở Tiến hành để nghiệm thu cấu hình.'):document.createTextNode(''));
      if(i===3&&!onRack()){const comparison=h('div');chart(comparison);el.append(comparison);}
      if(i===4)el.append(auditForm(d.audit,()=>{d.signed=false;if(d.mix){d.mix.tk=false;delete d.mix.chot?.[3];}shell.save();},(ok,msg)=>{d.signed=ok;notify(msg);}));
      if(feedback)el.append(h('p',{class:'lk-task',role:'status'},feedback));
    },
    renderPanel(i,el){
      el.append(h('h3',{class:'lk-sub'},i===3?'Khối lắp trên mạn':'Điều kiện quan sát'));
      if(i===3&&!onRack()){
        const input=h('input',{type:'number',min:.1,max:30,step:.1,value:d.fit.kg,'aria-label':'Khối lượng Zn (kg)'});
        input.onchange=()=>{const v=input.valueAsNumber;if(d.fit.metal==='Zn'&&!d.held&&!run&&input.validity.valid&&Number.isFinite(v))changeFit({kg:v});else input.reportValidity();};
        el.append(h('label',{class:'dock-form'},'Khối lượng Zn (kg)',input),h('p',{},'Nhu cầu một năm · '+format(demand,0)+' Ah.'));
      }else el.append(h('p',{},i===1?'H₂SO₄ loãng · Zn và Cu. Trong phòng thí nghiệm thật, H₂ dễ cháy.':i===2?'Nước tiếp xúc với không khí · 3 ngày. Mức gỉ biểu diễn định tính.':'Mạn thép có phần lộ dưới đường nước. Giá mẫu nằm trên cầu tàu.'));
    },
    mix:{bid:'utau',bindScene:f=>{sceneId=f;},knob:{get:k=>cfg()[k],set:setValue,cur:cfg,rows:()=>d.rows,same:r=>r.step===step&&khop(r,cfg()),view:current},
      cols:{closed:['Khoá K',r=>r.closed?'Đóng':'Mở'],metal:['Mẫu',r=>sampleName(r.metal)],observation:['Hiện tượng',r=>r.observation],path:['Đường electron',r=>r.path]},
      chart(el){charts.add(el);chart(el);},
      reset(i){run=null;if(i===0){d.seen=[];inspect=false;}if(i===1||i===2){datLaiMan(d,trials[i-1]);if(i===1)d.closed=false;else d.metal='Fe';}
        if(i===3||i===2){Object.assign(sea,freshCase());d.hullTrials={};delete d.held;delete d.ship;d.fit={metal:null,connected:false,kg:7};}if(i>=2){d.signed=false;if(i===4)d.audit={};}
        if(d.mix){d.mix.tk=false;delete d.mix.chot?.[3];}notify('Đã đặt lại màn.');}}};
}
