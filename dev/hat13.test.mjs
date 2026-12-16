import {lam} from './hat13_mau.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {nhanKiem,moi,traLoi,kiem,phuongAn,doiMau} from '../src/kit/hat/bai/giao_an.js';
import {kiemBang,goc,khoangCach} from '../src/kit/hat/du_lieu.js';
import {dangCay} from '../src/kit/hat/bai/mach.js';
const models={}, lessons={};
for(const [id,slug] of [["12-31","h12_mang_kim_loai"],["12-39","h12_hop_kim"],["10-01","h10_cau_hinh_e"],["10-29","h10_octet"],["10-15","h10_sigma_pi"],["11-26","h11_dong_phan"],["12-50","h12_hinh_hoc_phuc"],["10-16","h10_lien_ket_h"],["12-26","h12_polymer"],["12-27","h12_cao_su"],["11-13","h11_nitrogen"],["12-14","h12_saccharose"],["12-22","h12_dien_di"]]) {
 const mod=models[id]=await import('../src/lessons/'+slug+'/mo_hinh.js');
 const b=lessons[id]=(await import('../src/lessons/'+slug+'/du_lieu_hat.js')).bai;
 test(id+' · mọi mẫu, 101 thời điểm, góc và hình học',()=>{
  assert.equal(b.code,'CHEM'+id);assert.equal(b.ds.length,4);
  b.ds.forEach((m,i)=>{
   for(let chon=0;chon<(m.mau?.length||1);chon++)for(let tick=0;tick<=100;tick++){
    const t=tick/100;
    const c=mod.ve(i,{...moi(),chon,t,v:m.v0||0});
    const label=[id,i,chon,t].join('/');
    assert.ok(c.hat.length>0,label);assert.deepEqual(kiemBang(c),[],label);
    for(const x of c.e)assert.ok(x.p.every(Number.isFinite));
    const pos=x=>c.hat.find(h=>h.id===x).p;
    for(const [a,b,d,n] of c.goc)assert.ok(Math.abs(goc(pos(a),pos(b),pos(d))-n)<.1,label);
    for(const [j,h] of c.hat.entries())for(const a of c.hat.slice(j+1))
      assert.ok(khoangCach(h.p,a.p)>=.9*(h.r+a.r),label+' chồng '+h.id+' '+a.id);
   }
  })
 });
 test(id+' · thiếu bằng chứng, đoán sai, sửa, lưu dự đoán ban đầu',()=>{
  for(const m of b.ds){
   const s=moi(),ok=phuongAn(m,s),bad=(ok+1)%m.chon.length;
   assert.ok(m.chon[ok]);kiem(m,s);assert.ok(!s.kiem);
   traLoi(m,s,bad);kiem(m,s);assert.ok(!s.kiem);
   lam(m,s);if(m.dauHieu)Object.assign(s,{dauHieu:m.dauHieu.dung,lyDo:m.lyDo.dung});
   s.thu=(m.mau||['']).map((_,j)=>j);
   if(m.du&&!m.mau){kiem(m,s);assert.ok(!s.kiem);s.v=2.6}
   kiem(m,s);assert.ok(s.kiem&&!s.xong);
   traLoi(m,s,ok);assert.ok(s.xong);assert.equal(s.dau,bad);
   if(typeof m.dung==='function'){doiMau(m,s,1);assert.ok(!s.kiem&&!s.xong&&s.dau==null)}
  }
 });
}
const model=(id,i,chon=0,t=1,v=0)=>models[id].ve(i,{...moi(),chon,t,v});
const count=c=>c.hat.reduce((a,h)=>{a[h.el]=(a[h.el]||0)+1;return a},{});
test('12-31 · đỉnh, mặt, tâm và khối lượng riêng',()=>{
 for(const [k,n] of [2,4,6].entries())assert.ok(Math.abs(models['12-31'].oMang(k).hat.reduce((a,h)=>a+h.phan,0)-n)<1e-7);
 assert.ok(Math.abs(4*63.55/(6.022e23*(2*Math.SQRT2*128e-10)**3)-8.9)<.1)
});
test('12-39 · giữ số nút khi thay, tăng số hạt khi xen kẽ',()=>{
 assert.deepEqual(count(model('12-39',1,1)),{Au:24,Cu:8});
 assert.deepEqual(count(model('12-39',1,2)),{Fe:32,C:8});
 assert.equal(3.75*18/24,2.8125);
});
test('10-01 · khối lượng đồng vị và electron Li, Fe',()=>{
 const m=models['10-01'].khoiLuong;
 assert.equal(+m(7.59).toFixed(3),6.94);assert.equal(+m(2.6).toFixed(3),6.99);
 assert.deepEqual([[1,0],[1,1],[1,2],[2,2],[2,3]].map(([i,k])=>model('10-01',i,k).e.length),[3,3,2,26,24]);
});
test('10-29 · giữ đủ electron hoá trị cả cặp chung lẫn cặp riêng',()=>{
 for(const t of [0,.48,1]){
  assert.equal(model('10-29',1,0,t).e.length,8);
  assert.equal(models['10-29'].veChuyen({t}).e.length,16);
  for(const [k,n] of [2,12,10].entries()){
   const e=model('10-29',2,k,t).e;assert.equal(e.length,n);
   if(t===1)assert.equal(e.filter(x=>Math.abs(x.p[1])<.2).length,2*(k+1));
  }
 }
});
test('10-15 · đếm cả σ gắn với H',()=>{
 const {dem,phanTu}=models['10-15'];
 assert.deepEqual([0,1,2,3,4].map(k=>dem(phanTu(k))),[[2,0],[2,2],[1,2],[5,1],[3,2]]);
});
test('11-26 · chỉ đổi vị trí nhập hay góc quay thì vẫn cùng chất',()=>{
 const a=model('11-26',1),b=model('11-26',1,1);
 for(const c of [a,b])assert.deepEqual(count(c),{C:4,H:10});
 assert.notEqual(dangCay(a),dangCay(b));a.hat.reverse();assert.equal(dangCay(a),dangCay(model('11-26',2)));
});
test('12-50 · đo Cl–Pt–Cl từ toạ độ',()=>{
 for(const [k,n] of [90,180].entries()){
  const c=model('12-50',2,k),[a,b]=c.hat.filter(h=>h.el==='Cl');
  assert.equal(goc(a.p,c.hat[0].p,b.p),n);
 }
});
test('10-16 · nóng lên còn liên kết nội phân tử',()=>{
 for(const k of [0,1])for(const t of [0,1]){
  const c=model('10-16',1,k,t);
  assert.equal(c.lien.filter(l=>l.kieu==='don').length,12);
  assert.equal(c.lien.filter(l=>l.kieu==='hydro').length,k||t?0:6);
 }
});
test('12-26 · trùng hợp và trùng ngưng',()=>{
 for(let n=3;n<=6;n++){
  const c=model('12-26',1,0,1,n-3);
  assert.deepEqual(count(c),{C:2*n,H:4*n});assert.equal(c.lien.length,c.hat.length-1);
 }
 assert.deepEqual(count(model('12-26',2)),count(model('12-26',2,0,0)));
 assert.equal(model('12-26',2).lien.filter(x=>[x.a,x.b].includes('o2')).length,2);
});
test('12-27 · cầu lưu huỳnh nối hai mạch',()=>{
 for(const k of [0,1,2]){
  const c=model('12-27',1,k);assert.equal(count(c).S||0,k*2);
  assert.equal(c.lien.length,16+3*k);
 }
});
test('11-13 · N₂ + O₂ → 2NO',()=>{
 const c=model('11-13',1,1);
 assert.deepEqual(count(c),{N:2,O:2});assert.deepEqual(count(c),count(model('11-13',1,1,0)));
 assert.equal(c.lien.length,2);
 for(const l of c.lien)assert.notEqual(...[l.a,l.b].map(id=>c.hat.find(h=>h.id===id).el));
});
test('12-14 · giữ nước phản ứng và tách đúng mẫu glucose, H gắn C được lược',()=>{
 const ds=[0,1,2].map(k=>count(model('12-14',2,k)));
 assert.deepEqual(ds,[{C:12,H:8,O:11},{C:12,H:10,O:12},{C:6,H:5,O:6}]);
 assert.deepEqual(count(model('12-14',1,0,0)),ds[1]);
});
test('12-22 · đảo cực đảo chiều và không đổi pI',()=>{
 const {chieu,PI}=models['12-22'];assert.deepEqual(PI.map((_,j)=>chieu(j,6)),[0,-1,1]);
 PI.forEach((x,j)=>assert.equal(chieu(j,x),0));
 const xs=k=>model('12-22',2,k).dien.ds.map(x=>x.x);
 assert.ok(xs(0).every((x,i)=>x===-xs(1)[i]));
});
test('Phá dữ liệu tạm · trùng mã, mất đầu liên kết, NaN, sai nguyên tố, sai bậc liên kết',()=>{
 const c=model('10-15',1,4);
 for(const pha of [a=>a.hat.push(a.hat[0]),a=>a.hat.pop(),a=>a.hat[0].p[0]=NaN,a=>a.hat[0].el='',a=>a.lien[0].kieu='sai']){
  const a=structuredClone(c);pha(a);assert.ok(kiemBang(a).length)
 }
 assert.deepEqual(kiemBang(c),[]);
});

test('H20 · phát hiện thiếu H, thừa một liên kết và sai điện tích trên bản sao',()=>{
 const water=model('10-15',1,0);
 const dungNuoc=c=>c.hat.length===3&&count(c).H===2&&count(c).O===1&&c.lien.length===2&&
   !kiemBang(c).length&&c.hat.filter(h=>h.el==='H').every(h=>c.lien.filter(l=>l.a===h.id||l.b===h.id).length===1);
 assert.ok(dungNuoc(water));
 const thieu=structuredClone(water);thieu.hat.pop();thieu.lien.pop();assert.ok(!dungNuoc(thieu));
 const thua=structuredClone(water);thua.lien.push({a:'h1',b:'h2',kieu:'don'});assert.ok(!dungNuoc(thua));
 const muoi=models['10-29'].veChuyen({t:1});
 const dungDienTich=c=>c.chu.includes('Mg²⁺')&&c.chu.includes('hai Cl⁻')&&count(c).Cl===2&&c.e.filter(x=>x.chuyen).length===2;
 assert.ok(dungDienTich(muoi));
 assert.ok(!dungDienTich({...muoi,chu:muoi.chu.replace('Mg²⁺','Mg⁺')}));
});
test('Tách dữ liệu giữa các bài và đủ hai đường dẫn từ danh mục',async()=>{
 const {READY}=await import('../src/catalog/hoa.js');
 const ids=new Set();
 for(const b of Object.values(lessons)){
   assert.ok(!ids.has(b.id));ids.add(b.id);
   assert.deepEqual(READY[b.code].modes,['2d','3d']);
   assert.equal(READY[b.code].href,'./index.html?bai='+b.code);
 }
});

import {kichBan} from '../src/kit/hat/bai/may_quay.js';
import {chieuCanh} from '../src/kit/hat/bai/canh.js';
import {hocThuat} from '../src/kit/hat/bai/hoc_thuat.js';
const nhinGan=[['12-14',1,0],['12-14',1,1],['12-26',1,0],['12-26',2,0],['10-29',1,0],['10-29',2,0],['10-29',2,1],['10-29',2,2],['10-29',3,0],['10-15',1,3],['10-15',1,4],['12-27',1,1],['12-27',1,2]];
for(const [id,i,chon] of nhinGan)test(id+' · máy quay '+i+'/'+chon+' giữ đích, tua ngược và trả toàn cảnh',()=>{
 for(const [W,H] of [[368,230],[620,358],[650,570],[335,510]])for(const yaw of [0,90,180,270]){
  let last=1;
  for(let j=0;j<=100;j++){
   const s={...moi(),chon,t:j/100,yaw},c=models[id].ve(i,s);
   c.kichBan=kichBan('CHEM'+id,i,s,c);
   const v=chieuCanh(c,W,H,s),detail=[id,i,chon,W,yaw,j].join('/');
   const k=v.can?.he??1;
   assert.ok(Math.abs(k-last)<.15,detail+' giật '+k+' / '+last);last=k;
   if(!j||j===100)assert.equal(v.can,undefined);
   if(j===50){
     assert.ok(v.can&&k>=1,detail);
     assert.equal(chieuCanh(c,W,H,{...s,tatCan:true}).can,undefined);
     assert.deepEqual(chieuCanh(c,W,H,s),v);
   }
   if(v.can)for(const uid of v.can.ids){
    const h=[...v.hat,...v.e].find(x=>x.id===uid);
    const px=v.fit.px/(1-h.p[2]*2*Math.tan(Math.PI/60)*v.fit.px/H);
    assert.ok((Math.abs(h.p[0])+(h.r??.12))*px<=W/2+.01&&(Math.abs(h.p[1])+(h.r??.12))*px<=H/2+.01,detail+' tràn '+uid);
   }
  }
 }
});
test('Mục tiêu, mở rộng và pH của ba vạch',()=>{
 for(const b of Object.values(lessons))assert.ok(hocThuat[b.code].noiDung&&hocThuat[b.code].mucTieu);
 const m=lessons['10-01'].ds[2];assert.ok(m.du({thu:[0,1]}));assert.ok(!m.du({thu:[2,3]}));
 for(const ph of [1,6,12]){
   const got=model('12-22',1,0,1,ph).dien.ds.map(x=>x.x);
   assert.deepEqual(got,ph===1?[-1,-1,-1]:ph===12?[1,1,1]:[0,-1,1]);
 }
});
test('Kéo hai mẫu cao su giữ thước đo',()=>{
 for(const [W,H] of [[430,310],[630,540]]){
  const px=[];
  for(const chon of [0,1])for(let j=0;j<=100;j++){
   const s={...moi(),chon,t:j/100};
   px.push(chieuCanh(models['12-27'].ve(2,s),W,H,s).fit.px);
  }
  assert.ok(Math.max(...px)/Math.min(...px)<1.015,Math.max(...px)/Math.min(...px));
 }
});

test('12-31 · tách lớp thuộc mở bài, giải thích dùng lại Cu, không thêm điểm',async()=>{
 const {steps,MIX}=await import('../src/lessons/h12_mang_kim_loai/giao_an.js');
 assert.equal(steps.length,4);assert.equal(MIX.parts.length,4);
 assert.match(MIX.parts[0].sub,/Tách lớp/);
 assert.equal(MIX.parts[2].scenes[0].giai.buoc,0);
 const s={...moi(),day:{t:.59,yaw:1,pitch:0}};
 const m=lessons['12-31'].ds[0];
 kiem(m,s);assert.ok(!s.kiem&&!s.xong);
 traLoi(m,s,1);kiem(m,s);assert.ok(!s.kiem&&!s.xong);
 s.t=1;s.thu=[0];kiem(m,s);assert.ok(s.xong);
 const c=models['12-31'].ve(0,s),a=c.hat[0];
 const min=Math.min(...c.hat.slice(1).map(h=>khoangCach(a.p,h.p)));
 assert.ok(Math.abs(min-2*a.r)<1e-6);
});

test('Phân loại 13 bài · chỉ sáu vật có tách lớp, không tính thêm màn hay điểm',async()=>{
  const expected={'10-01':'pin','10-16':'bang','10-29':'den','12-26':'tui','12-27':'lop','12-31':'dong'};
  const {giaoAn}=await import('../src/kit/hat/bai/giao_an.js');
  for(const [id,b] of Object.entries(lessons)){
    const {MIX,steps}=giaoAn(b);
    assert.equal(steps.length,4);
    assert.equal(MIX.parts.length,4);
    assert.equal(b.tachLop?.loai,expected[id]);
    if(!expected[id])continue;
    assert.match(MIX.parts[0].sub,/Tách lớp/);
    assert.equal(MIX.parts[2].scenes[0].giai.buoc,0);
    const cfg=b.tachLop;
    assert.equal(new Set(cfg.names).size,3);
    assert.equal(cfg.chu.length,3);
    assert.ok([cfg.ve,cfg.goiY,...cfg.chu,...cfg.names].every(str=>str?.trim()));
    const s={...moi(),day:{t:.59,yaw:.2,pitch:.3}};
    const m=b.ds[0],init=structuredClone(s);
    kiem(m,s);assert.deepEqual(s,init);
    traLoi(m,s,phuongAn(m,s));kiem(m,s);
    assert.ok(!s.xong&&!s.kiem);
    assert.equal(s.t,0);assert.deepEqual(s.day,init.day);
  }
});

test('Tách lớp · ba mốc riêng biệt, tua ngược khớp ở mọi vị trí',async()=>{
 const {phanDoan}=await import('../src/kit/hat/bai/vat_2d.js');
 assert.deepEqual(phanDoan(0),[0,0]);assert.deepEqual(phanDoan(.3),[1,0]);assert.deepEqual(phanDoan(.59),[1,1]);
 const trace=Array.from({length:591},(_,j)=>phanDoan(j/1000));
 for(let i=590;i>=0;i--){
   const [a,b]=phanDoan(i/1000);assert.deepEqual([a,b],trace[i]);
   assert.ok(1>=a&&a>=b&&b>=0&&(!b||a===1));
   if(i)assert.ok(a>=trace[i-1][0]&&b>=trace[i-1][1]);
 }
});

test('13 bài · tên nút nêu việc học sinh làm, không dùng tên công cụ nội bộ',()=>{
  assert.equal(Object.keys(lessons).length,13);
  for(const b of Object.values(lessons)){
    b.ds.forEach((m,i)=>{
      const ten=nhanKiem(b,m);
      if(i===3)assert.equal(ten,'Xác nhận lựa chọn',b.code);
      else assert.match(ten,/^Kiểm tra /);
      assert.doesNotMatch([ten,m.q,m.lam,m.hd,m.goi,m.chot].join(' '),/máy kiểm/i);
    });
  }
  assert.equal(nhanKiem(lessons['10-15'],lessons['10-15'].ds[1]),'Kiểm tra số liên kết');
  assert.equal(nhanKiem({nhanKiem:'Xem kết quả'},{ }),'Xem kết quả');
});
