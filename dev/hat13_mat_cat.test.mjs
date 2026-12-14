import test from 'node:test';
import assert from 'node:assert/strict';
import {tachLop} from '../src/kit/hat/bai/tach_lop.js';
import {bai} from '../src/lessons/h12_cao_su/du_lieu_hat.js';
import {phanDoan} from '../src/kit/hat/bai/vat_2d.js';
import {moi} from '../src/kit/hat/bai/giao_an.js';
import {h} from '../src/shell/shell.js';

// Kiểm bộ điều khiển dùng chung bằng nút và canvas giả, tách khỏi kiểm hình ảnh.
const noop=()=>{};
function element(){
  return {nodeType:1,children:[],classList:{remove:noop,toggle:noop},
    getContext:()=>new Proxy({},{get:()=>noop}),closest(){return this},
    clientWidth:620,clientHeight:440,getAttribute(k){return this[k]},
    setAttribute(k,v){this[k]=k==='hidden'?true:v},
    addEventListener(k,f){this[k]=f},append(...xs){this.children.push(...xs);this.lastChild=xs.at(-1)}};
}
function setup(t,link=false){
  const href='http://127.0.0.1:5183/index.html?bai=CHEM12-27&mode=3d&buoc=1'+(link?'&tachlop=1':'');
  const mock={location:{href},history:{replaceState(_,__,url){mock.location.href=String(url)}},
    devicePixelRatio:1,document:{createElement:element}};
  for(const [k,v] of Object.entries(mock)){
    const old=Object.getOwnPropertyDescriptor(globalThis,k);
    Object.defineProperty(globalThis,k,{configurable:true,value:v});
    t.after(()=>old?Object.defineProperty(globalThis,k,old):delete globalThis[k]);
  }
  const san=element(),foot=element();foot.append(element());
  const lop=tachLop({config:bai.tachLop,san,ve:element(),foot,flat:true,
    btn:(text,onclick)=>h('button',{text,onclick}),save:noop,quayLai:noop,datLai:noop});
  const [start,,,back]=san.lastChild.lastChild.children;
  return {lop,start,back,replay:foot.lastChild.lastChild};
}

test('12-27 · Tách mặt lốp dừng đúng chỗ, chờ bấm mới lấy riêng cao su',t=>{
  const {lop,start}=setup(t),s=moi();
  const frame=dt=>lop.frame(0,s,false,dt);
  assert.ok(frame(0));assert.equal(start.textContent,'Tách mặt lốp');
  start.click();frame(1);
  assert.ok(s.day.t>0&&s.day.t<.30);
  frame(2.05);frame(10);
  assert.deepEqual(phanDoan(s.day.t),[1,0]);assert.equal(start.textContent,'Xem cao su');
  start.click();frame(3);assert.deepEqual(phanDoan(s.day.t),[1,1]);
  assert.equal(s.t,0);assert.equal(s.dau,undefined);
  s.dau=0;assert.equal(frame(0),false);
});

test('12-27 · Link mở mặt cắt và nút xem lại giữ nguyên lượt học đã lưu',t=>{
  const {lop,back,replay}=setup(t,true);
  const saved={...moi(),t:1,dau:0,doan:0,xong:true,kiem:true,thu:[0]};
  const s={...saved,day:{t:.59,yaw:2,pitch:1}};
  const frame=()=>lop.frame(0,s,false,.03);
  assert.ok(frame());assert.deepEqual(s.day,{t:.30,yaw:0,pitch:0});
  assert.equal(back.textContent,'Về mạch');back.click();assert.equal(frame(),false);
  assert.equal(replay.textContent,'Tách mặt lốp');
  replay.click();assert.ok(frame());assert.equal(s.day.t,.30);
  back.click();assert.equal(frame(),false);
  const {day,...rest}=s;assert.deepEqual(rest,saved);
  const fresh=moi();lop.frame(0,fresh,false,0);assert.equal(fresh.day.t,0);
});
