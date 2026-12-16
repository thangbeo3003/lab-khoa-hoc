import test from 'node:test';
import assert from 'node:assert/strict';
import actions from './hat13_thao_tac.cjs';
import {lam} from './hat13_mau.mjs';
import {du,kiem,moi} from '../src/kit/hat/bai/giao_an.js';
import {thaoTac,duPhep,tiepTheo,me,nen,nhiet} from '../src/kit/hat/bai/thuc_hanh.js';
import {ve as nuoc} from '../src/lessons/h10_octet/mo_hinh.js';
import {ve as dien} from '../src/lessons/h12_dien_di/mo_hinh.js';
import {ve as mach} from '../src/lessons/h12_mang_kim_loai/mo_hinh.js';

for(const id of Object.keys(actions)){
 test(id+' · không chấm khi chỉ tua hoặc chưa thực hiện đủ thao tác',()=>{
   const s=moi(),m={thucHanh:id,dung:0};
   thaoTac(id,s,actions[id].find(x=>typeof x==='string'));
   assert.equal(s.so,undefined);
   Object.assign(s,{t:1,dau:0,doan:0,thu:[0]});
   kiem(m,s);assert.ok(!s.kiem);
   for(const k of actions[id]){
     assert.ok(!du(m,s));
     if(typeof k==='number')s.t=k;else thaoTac(id,s,k);
   }
   assert.ok(du(m,s));
   const luu=JSON.parse(JSON.stringify(s));
   luu.xemHat=true;luu.t=0;assert.ok(du(m,luu));
   kiem(m,luu);assert.ok(luu.xong);
 });
 test(id+' · đường thao tác trên nút chính không bị kẹt',()=>{
   const s={...moi(),dau:0};
   for(let j=0;j<10&&!duPhep(id,s);j++){
     const a=tiepTheo(id,s);
     if(a.key)thaoTac(id,s,a.key);else s.t=a.moc/2;
   }
   assert.ok(duPhep(id,s));
 });
}
test('Cùng một mốc không cho hai bằng chứng khác nhau',()=>{
 const s={...moi(),dau:0,t:.5};
 thaoTac('12-27',s,'ghim');thaoTac('12-27',s,'ghim');
 assert.equal(s.so.cham,nen(.5));assert.equal(s.so.roi,undefined);
 assert.ok(!duPhep('12-27',s));
 const a={...moi(),dau:0,t:.5};
 thaoTac('11-26',a,'iso');thaoTac('11-26',a,'but');
 assert.equal(nhiet(a.t),-8);assert.equal(a.so.but,undefined);
});
test('Thay điều kiện huỷ số liệu không còn đúng và lượt kiểm',()=>{
 for(const [id,key] of [['12-22','ph'],['12-39','luc'],['12-26','A'],['10-29','tha'],['12-14','mau'],['10-15','thao']]){
   const s={...moi(),dau:0};lam({thucHanh:id},s);assert.ok(duPhep(id,s));
   Object.assign(s,{kiem:true,dauHieu:0,lyDo:1,t:.5});thaoTac(id,s,key);
   assert.ok(!duPhep(id,s));assert.deepEqual(s.thu,[]);
   assert.ok(!s.kiem);assert.equal(s.lyDo,undefined);
 }
});
test('Mốc, pH và cực điện đồng bộ với hình hạt',()=>{
 const s={...moi(),t:1,so:{dao:true,dong:true}};
 const lys=()=>dien(3,s).dien.ds[1].x;
 assert.ok(lys()>0);s.so.kiemTinh=true;assert.ok(lys()<0);
 const dx=()=>mach(3,{...s,t:.1}).e[0].p[0]-mach(3,{...s,t:0}).e[0].p[0];
 assert.ok(dx()<0);s.so.dao=false;assert.ok(dx()>0);s.so.dong=false;assert.equal(dx(),0);
 const c=nuoc(3,s);
 for(let i=2;i<c.hat.length;i+=3){
   const xa=(j,k)=>Math.hypot(...c.hat[j].p.map((v,d)=>v-c.hat[k].p[d]));
   for(const j of [i+1,i+2])assert.ok(i<11?xa(i,0)<xa(j,0):xa(i,1)>xa(j,1));
 }
});
test('Mẻ siro bảo toàn khối lượng khi kể cả nước tham gia',()=>{
 for(let i=0;i<=100;i++){
   const {con,glucose,nuoc}=me(i/100);
   assert.ok(Math.abs(con+glucose*2-1000-nuoc)<1e-8);
 }
});

import {thuTiLe,buocLi} from '../src/kit/hat/bai/lithium.js';
import {bai as lithium} from '../src/lessons/h10_cau_hinh_e/du_lieu_hat.js';
import {nhac} from '../src/kit/hat/bai/thuc_hanh.js';
test('10-01 · khôi phục nhãn ngay ở t=0, đổi khỏi khoảng đúng thì phải quan sát lại',()=>{
 const m=lithium.ds[3],s=moi();
 thuTiLe(s,2.6);assert.equal(s.v,0);assert.equal(du(m,s),false);
 s.dau=s.doan=m.dung;
 thuTiLe(s,2.7);assert.equal(s.t,0);assert.equal(du(m,s),true);
 Object.assign(s,{dauHieu:1,lyDo:0});kiem(m,s);
 assert.ok(s.kiem&&!s.xong);
 thuTiLe(s,7.6);
 assert.ok(!du(m,s)&&!s.kiem);
 assert.equal(s.dauHieu,undefined);assert.equal(s.lyDo,undefined);
 thuTiLe(s,2.6);
 Object.assign(s,{dauHieu:m.dauHieu.dung,lyDo:m.lyDo.dung});kiem(m,s);
 assert.ok(s.xong);assert.match(buocLi(s),/khôi phục/);
 thuTiLe(s,9);assert.equal(s.v,2.6);
});
test('11-26 · không gọi tên chất sôi trước khi học sinh ghi mốc',()=>{
 for(const t of [0,.5,1])assert.doesNotMatch(nhac('11-26',{...moi(),t}),/butane/i);
});
