import actions from './hat13_thao_tac.cjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {phuongAn} from '../src/kit/hat/bai/giao_an.js';

// Chạy bộ điều khiển và bộ vẽ 2D thật trong Node. DOM giả không kiểm được bố cục CSS.
import {element,noop} from './hat13_dom.mjs';
test('13 bài · đi qua bộ điều khiển từ đầu đến cuối và đổi góc giải thích',async t=>{
 const frames=[];
 const mock={window:{},location:new URL('http://127.0.0.1:5183/?mode=2d'),document:{head:element('head'),createElement:element,createTextNode:text=>({textContent:text}),querySelectorAll:()=>[]},
   devicePixelRatio:1,matchMedia:()=>({matches:false}),ResizeObserver:class{observe(){}},Image:class{},
   requestAnimationFrame:f=>frames.push(f)};
 for(const [k,v] of Object.entries(mock)){
   const old=Object.getOwnPropertyDescriptor(globalThis,k);
   Object.defineProperty(globalThis,k,{configurable:true,value:v});
   t.after(()=>old?Object.defineProperty(globalThis,k,old):delete globalThis[k]);
 }
 const {dung}=await import('../src/kit/hat/bai/san.js');
 let now=performance.now();
 function frame(){now+=50;for(const f of frames.splice(0))f(now)}
 for(const slug of 'h10_cau_hinh_e h10_sigma_pi h10_lien_ket_h h10_octet h11_nitrogen h11_dong_phan h12_saccharose h12_dien_di h12_polymer h12_cao_su h12_mang_kim_loai h12_hop_kim h12_hinh_hoc_phuc'.split(' ')){
   frames.length=0;
   const {bai:b}=await import('../src/lessons/'+slug+'/du_lieu_hat.js');
   const stage=element('div'),shell={state:{data:{}},els:{stage},save:noop,refresh:noop,rerenderPanel:noop};
   const cu={t:1,chon:0,dau:1,doan:1,v:0,dem:[],thu:[0],kiem:true,xong:true};
   shell.state.data.hat13={3:cu};
   const lesson=dung(shell,b),act=(id,k)=>lesson.lab.act('hat',id,k);
   const tua=stage.querySelector('.tua'),ds=shell.state.data.hat13;
   assert.equal(ds.luotCu,cu);
   assert.ok(!lesson.isDone(3));
   if(b.ds[3].thucHanh||b.ds[3].phienBan)assert.equal(ds[3],undefined);
   else {assert.equal(ds[3].dau,1);assert.deepEqual(ds[3].thu,[]);assert.equal(ds[3].t,0)}
   assert.equal(cu.xong,true);
   lesson.mix.reset(3);
   let scene='';
   lesson.mix.bindScene(()=>scene);
   for(const [i,m] of b.ds.entries()){
     lesson.enter(i);
     const s=ds[i],pane=element('section');
     if(i>0){
       assert.equal(lesson.mix.taskGoal(i),m.dich);
       assert.ok(m.dich&&m.quanSat);
       const card=element('section');lesson.renderCard(i,card);
       assert.ok(card.querySelector('.h13-dich'));
       if(i===3)assert.ok(m.moc.length===3&&m.ket);
     }
     lesson.mix.observations('data',pane);
     if(i===0&&b.tachLop)act('doan',phuongAn(m,s));
     frame();
     if(m.hePi){
       assert.match(pane.html,/Chọn dự đoán/);
       const btn=stage.querySelector('.h13-pi-trai').children;
       const svg=stage.querySelector('.h13-pi-ve');
       assert.ok(svg.hidden&&btn[3].disabled);
       act('doan',0);frame();btn[3].onclick();frame();frame();
       assert.match(pane.html,/π₁/);assert.doesNotMatch(pane.html,/π₂/);
       assert.equal((svg.html.match(/<ellipse/g)||[]).length,2);
       btn.at(-1).onclick();frame();act('kiem');frame();frame();
       assert.ok(s.kiem&&!s.xong);
       assert.equal(lesson.mix.verdict().text,'Dự đoán sai');
       const sua=lesson.lab.proc().steps.find(x=>x.can&&x.next);
       assert.equal(sua.id,'sua');assert.equal(sua.verdict,'miss');
       const {choiceAttrs}=await import('../src/shell/labui.js');
       assert.match(choiceAttrs(sua,sua.options[0])['aria-label'],/Song song · Sai/);
       assert.equal(choiceAttrs(sua,sua.options[1])['data-verdict'],null);
       assert.doesNotMatch(svg.html+pane.html,/90°|vuông góc/i);
       lesson.mix.observations('chart',pane);
       assert.doesNotMatch(pane.html,/90°|vuông góc/i);
       act('sua',1);frame();frame();
       assert.equal(lesson.mix.verdict().text,'Đã sửa đúng');
       assert.equal(s.dau,0);
       assert.equal(s.hePi,0);assert.match(svg.html,/90°/);
       assert.equal((svg.html.match(/<ellipse/g)||[]).length,4);
       assert.match(pane.html,/Liên kết π/);
       lesson.mix.observations('data',pane);assert.match(pane.html,/90°/);
     }
     if(s.dau==null)act('doan',phuongAn(m,s));
     for(let j=0;j<(m.mau?.length||1);j++){
       if(j)act('mau',j);
       if(s.dau==null)act('doan',phuongAn(m,s));
       if(m.dieuKien&&j===0){
         act('tac');tua.value=1000;tua.oninput();frame();
         assert.ok(!s.thu.includes(j));act('kiem');assert.ok(!s.kiem);
         const action=lesson.mix.nextAction();assert.match(action.label,/pH 6/);
         action.act();frame();assert.equal(s.v,6);assert.equal(s.t,0);
       }
       if(i===3){
         frame();
         const doc=stage.querySelector('.h13-moc');
         assert.ok(!doc.hidden);
         if(m.them){
           act('play');for(let n=0;n<110;n++)frame();
           assert.equal(s.t,.5);assert.ok(!lesson.lab.proc().busy);
         }else if(!m.trenSan)doc.children[2].onclick();
         frame();
         assert.ok(stage.querySelector('.h13-thuc').html.includes('<svg'));
         doc.children[0].onclick();frame();assert.equal(s.t,m.trenSan?0:.5);assert.ok(stage.querySelector('.h13-thuc').hidden);
         doc.children[0].onclick();frame();
       }
       tua.value=1000;tua.oninput();frame();
       const xem=stage.querySelector('.h13-kieu'),luu=structuredClone(s);
       if(!xem.hidden){
         for(const btn of [...xem.children,xem.children[0]]){
           btn.onclick();frame();frame();
           assert.equal(btn['aria-pressed'],'true');assert.deepEqual(s,luu);
         }
       }
     }
     if(m.trenSan){
       assert.equal(s.t,0);assert.deepEqual(s.thu,[]);
       const input=stage.querySelector('.h13-ty-le');input.value=2.7;input.oninput();frame();
       assert.deepEqual(s.thu,[0]);assert.equal(s.t,0);
     }
     if(m.thucHanh){
       assert.equal(s.thu.length,0);
       for(const k of actions[m.thucHanh]){
         if(typeof k==='number'){tua.value=1000*k;tua.oninput()}
         else act('preuve',k);
         frame();
       }
     }
     if(m.dauHieu){
       act('kiem');assert.ok(!s.kiem);
       for(const key of ['dauHieu','lyDo']){
         const nx=lesson.lab.proc().steps.find(x=>x.can&&x.next);
         assert.equal(nx.id,key,b.code);act(key,1-m[key].dung);
       }
       assert.equal(lesson.mix.verdict().kind,'wait');
       act('kiem');frame();
       assert.deepEqual(lesson.mix.verdict().fields,{doan:'ok',dauHieu:'miss',lyDo:'miss'});
       assert.ok(!lesson.isDone(i));
       act('dauHieu',m.dauHieu.dung);frame();
       assert.equal(lesson.mix.verdict().text,'Lý do sai');
       assert.equal(lesson.lab.proc().steps.find(x=>x.next).id,'lyDo');
       act('lyDo',m.lyDo.dung);frame();
       assert.ok(lesson.isDone(i));assert.equal(lesson.mix.verdict().text,'Đã sửa đúng');
     }
     act('kiem');frame();assert.ok(lesson.isDone(i),b.code+' '+m.ten);
     assert.equal(lesson.mix.verdict().kind,'ok');
     for(const tab of ['chart','data']){
       lesson.mix.observations(tab,pane);
       assert.match(pane.html,tab==='data'?/<table>/:/h13-cot/,b.code+' '+i+' '+pane.html);
       assert.doesNotMatch(pane.html,/NaN|undefined/);
     }
     lesson.mix.observations('guide',null);
     lesson.renderCard(i,element('div'));lesson.renderPanel(i,element('div'));
     if(i===2){
       scene='2.0';lesson.enter(b.giai??1);frame();
       const opts=stage.querySelector('.hat13').children.filter(h=>h.className==='h13-moc').at(-1);
       assert.ok(!opts.hidden);for(const btn of opts.children){btn.onclick();frame()}
       scene='';
     }
   }
   const avant=structuredClone(ds);
   const suite=dung({...shell,els:{stage:element('div')}},b);
   assert.ok(suite.isDone(3));assert.deepEqual(ds,avant);
   lesson.mix.reset(3);frame();assert.ok(!lesson.isDone(3));assert.equal(lesson.mix.verdict(),null);
   for(let i=0;i<3;i++)assert.ok(lesson.isDone(i));
 }
});
