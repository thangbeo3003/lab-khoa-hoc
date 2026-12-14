import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

import {theoDoi,khoangDo} from '../src/kit/hat/bai/theo_doi.js';
const source=readFileSync(new URL('./hat13_van_dung_lop.html',import.meta.url),'utf8').split('<script type="module">')[1].split('</script>')[0].replace(/^import .*;$/m,'');
function setup(reduce=true){
  const el=()=>({children:[],dataset:{},append(b){this.children.push(b)},setAttribute(k,v){this[k]=v},replaceChildren(){this.children=[]}});
  const elements={},tabs=['0','.5','1'].map(t=>({...el(),dataset:{t}}));
  let frame;
  const result=runInNewContext(source+';({pose,wheel,chains,doDay,bieuDo,state:()=>({first,phase,mode,t,running})})',{
    theoDoi,khoangDo,document:{getElementById:id=>elements[id]??=el(),querySelectorAll:()=>tabs,createElement:el},
    matchMedia:()=>({matches:reduce}),performance:{now:()=>0},requestAnimationFrame:f=>{frame=f;return 1},cancelAnimationFrame:()=>{frame=null}
  });
  return {...result,ui:elements,tabs,tick:ms=>frame(ms),choose:i=>{elements.choices.children[i].onclick();elements.submit.onclick()}};
}
test('Lốp lăn · tiếp xúc cục bộ, vành tròn và cùng dấu cam hồi phục',()=>{
  const {pose,wheel,chains}=setup();
  for(let j=0;j<=100;j++){
    const t=j/100,{x,a,pt,stress}=pose(t);
    assert.ok(x>164&&x<900-164&&stress>=0&&stress<=1);
    assert.ok(Math.abs(x+164*a-450)<1e-6);
    for(let i=0;i<360;i++){
      const b=i*Math.PI/180;
      assert.ok(pt(b,164)[1]<=148.00001);
      assert.ok(Math.abs(Math.hypot(...pt(b,105))-105)<1e-6);
    }
    const svg=chains(t);
    assert.equal(svg.match(/fill="url\(#sulfur\)"/g).length,6);
    assert.doesNotMatch(svg+wheel(t),/NaN|undefined/);
  }
  assert.deepEqual([0,.5,1].map(t=>pose(t).stress),[0,1,0]);
});
test('Vận dụng · dự đoán, bằng chứng, lý do, sửa kết luận và làm lại',()=>{
  for(const first of [0,1]){
    const {ui,state,choose,tabs}=setup();
    assert.ok(ui.play.disabled&&ui.extra.hidden&&ui.switchView.hidden);
    choose(first);choose(1);assert.equal(state().phase,1);
    tabs[1].onclick();tabs[2].onclick();choose(0);assert.equal(state().phase,1);
    choose(1);assert.equal(state().phase,2);
    choose(0);assert.equal(state().phase,2);
    ui.switchView.onclick();assert.equal(state().t,1);
    tabs[1].onclick();ui.switchView.onclick();assert.equal(state().t,.5);
    choose(1);assert.equal(state().phase,2);
    choose(0);assert.equal(state().phase,3);assert.ok(ui.extra.hidden);
    choose(0);assert.equal(state().phase,3);
    choose(1);assert.equal(state().phase,4);assert.equal(state().first,first);assert.ok(!ui.extra.hidden);
    ui.reset.onclick();assert.ok(ui.play.disabled&&ui.extra.hidden&&state().first===null);
  }
});
test('Lốp lăn · tự dừng khi chạm đường, chạy tiếp không tự chấm',()=>{
  const {choose,tick,ui,state}=setup(false);
  choose(0);tick(1300);assert.ok(state().t>0&&state().t<.5);
  tick(3000);assert.equal(state().t,.5);assert.ok(!state().running);
  ui.play.onclick();tick(2900);assert.equal(state().t,1);assert.equal(state().phase,1);
});

test('Mảng cam · đo từ hai đầu vạch và chỉ vẽ đồ thị đến đúng mốc tua',()=>{
  const {doDay,pose,bieuDo,ui,tabs,choose}=setup();
  for(let i=0;i<=100;i++){
    const t=i/100,doTaiMoc=doDay(t),{a,pt}=pose(t);
    const doDai=Math.hypot(...pt(a,109).map((v,j)=>v-pt(a,164)[j]));
    assert.ok(Math.abs(doDai*100/55-doTaiMoc.giaTri)<1e-7);
    assert.ok(Math.abs(doTaiMoc.giaTri-doDay(1-t).giaTri)<1e-7);
    const path=bieuDo(t,doTaiMoc).match(/<polyline points="([^"]+)"/)[1];
    assert.ok(path.split(' ').every(v=>parseFloat(v)<=48+376*t));
  }
  assert.equal(ui.current.textContent,'100%');
  choose(1);tabs[1].onclick();
  assert.equal(ui.current.textContent,'72%');assert.equal(ui.change.textContent,'Giảm 28%');
  const trace=ui.plot.innerHTML;
  tabs[2].onclick();assert.equal(ui.current.textContent,'100%');
  choose(1);tabs[1].onclick();ui.switchView.onclick();
  assert.equal(ui.current.textContent,'72%');assert.equal(ui.plot.innerHTML,trace);
  ui.reset.onclick();assert.equal(ui.current.textContent,'100%');assert.ok(!ui.plot.innerHTML.includes('72%'));
});
test('Xem chậm giữ cùng số đo, tới mốc nén sau thời gian dài hơn',()=>{
  const {ui,state,tick,choose}=setup(false);
  choose(0);ui.slow.onclick();tick(2800);
  assert.ok(Math.abs(state().t-.175)<1e-6);tick(8010);
  assert.equal(state().t,.5);assert.equal(ui.current.textContent,'72%');
  assert.equal(state().phase,1);assert.ok(!state().running);
});

import {ve as caoSu} from '../src/lessons/h12_cao_su/mo_hinh.js';
import {ve as hopKim} from '../src/lessons/h12_hop_kim/mo_hinh.js';
import {chieuCanh} from '../src/kit/hat/bai/canh.js';
test('Thước chung · thiếu nguồn, thiếu mốc, sai mẫu số, đổi dấu',()=>{
  const value={id:'vach',ten:'Độ dời',moc:0,hienTai:-2,donVi:'cm',nguon:'bai_tu_dat'};
  assert.equal(theoDoi(value).chenhLech,-2);
  for(const bad of [{nguon:''},{thang:0},{thang:-1},{donVi:''},{hienTai:NaN}])
    assert.throws(()=>theoDoi({...value,...bad}));
  assert.throws(()=>khoangDo([0,1],[0,1,2]));
  assert.throws(()=>khoangDo([0,1],[0,1],2));
  assert.equal(khoangDo([4,8],[1,12],0),-3);
  assert.equal(khoangDo([4,8],[1,12]),5);
});
test('Hai bài chính · lấy số từ toạ độ, hai mẫu cùng thước, quay không đổi số',()=>{
  for(const ve of [caoSu,hopKim])for(const chon of [0,1]){
    assert.equal(ve(2,{chon,t:0}).theoDoi,undefined);
    for(let i=0;i<=100;i++){
      const s={chon,t:i/100,dau:0};
      const c=ve(2,s),m=c.theoDoi;
      const d=ve===caoSu?(c.hat[8].p[1]-c.hat[0].p[1])/(8*.94):(c.hat[24].p[0]-c.hat[20].p[0])/1.32;
      assert.ok(Math.abs(m.giaTri-100*d)<1e-6);
      assert.equal(m.nguon,'bai_tu_dat');assert.ok(c.chu.includes(m.chu+'%'));
      for(const yaw of [0,90,180,270]){
        const projected=chieuCanh(c,620,358,{...s,yaw});
        assert.deepEqual(projected.theoDoi,m);
      }
    }
  }
  const end=ve=>[0,1].map(chon=>ve(2,{chon,t:1,dau:0}).theoDoi.chu);
  assert.deepEqual(end(caoSu),['102,5','100']);
  assert.deepEqual(end(hopKim),['98,5','24,2']);
});
