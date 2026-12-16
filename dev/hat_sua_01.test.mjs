import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ganKiemHat, doH7, doH11, doH17} from '../src/kiem/kiem_hat.js';
import {trucMay, chieu, khoangCach, coBongKhoi} from '../src/kit/hat/du_lieu.js';
import {canhCum, canhTinhThe, LAN_CAN_TAM, soLieuTinhThe} from '../src/lessons/h10_lien_ket_ion/mo_hinh.js';
import {cumTheoGio, GIAY_CUM} from '../src/lessons/h10_lien_ket_ion/chuyen_dong.js';
import {boCucMauCot, heBong} from '../src/kit/hat/bong_bong.js';
import {vatK1, vatK3, vatK5} from '../src/lessons/h10_lien_ket_ion/vat_khoanh.js';

test('S1 · không có cảnh, lỗi đọc trạng thái và lỗi bộ vẽ vẫn trả bảng có lý do', async t=>{
  globalThis.window={};
  globalThis.document={querySelector:()=>null};
  t.mock.method(console,'table',()=>{});
  t.after(()=>{delete globalThis.window;delete globalThis.document;});
  for (const lay of [()=>({canh:null,bang:[]}),()=>{throw Error('lỗi nguồn');},()=>({canh:{},view:{daVe(){throw Error('chưa vẽ');}}})]) {
    ganKiemHat(lay);
    const a=await globalThis.window.__kiemHat();
    assert.equal(a.filter(x=>x.ma.startsWith('H')).length,17);
    assert.equal(a.find(x=>x.ma==='H9').dat,true);
    assert.equal(a.loi.length,16);
    assert.ok(a.loi.every(e=>e.ma && e.lyDo));
  }
});

test('S2 · 27 ion rời không chồng ở góc mở đầu, trong không gian và trên hình chiếu',()=>{
  const c=canhTinhThe({xep:0}), t=trucMay(c.cam);
  assert.equal(c.hat.length,27);
  for(const [i,a] of c.hat.entries())for(const b of c.hat.slice(i+1)){
    const [x,y]=chieu(a.p,t),[u,v]=chieu(b.p,t);
    assert.ok(Math.hypot(x-u,y-v)>a.r+b.r);
    assert.ok(khoangCach(a.p,b.p)>a.r+b.r);
  }
});

test('S2 · H7 bắt mép hạt ngoài đĩa dù hai tâm hạt vẫn ở trong và đối xứng',()=>{
  const k={W:300,H:300,ok:true,dia:[[216,216,10],[84,84,10]]};
  const r=doH7([[0,k]],[],2,3,5,{l:50,t:50,r:250,b:250});
  assert.equal(r.lechQua.length,0);
  assert.match(r.tran[0],/2 hạt ngoài vòng kính/);
});

test('S3 · cụm phân tử lơ lửng không có bóng chung ở bất cứ mốc nhiệt nào',()=>{
  for(let t=0;t<=GIAY_CUM+.01;t+=.1){
    const c=canhCum(cumTheoGio(t));
    assert.equal(coBongKhoi(c.kieu,c.bong),false);
  }
  const c=canhTinhThe({xep:1});
  assert.equal(coBongKhoi(c.kieu,c.bong),true);
});

test('S4 · K1 và K5 dùng tinh thể TK3 và lớp Cycles tương ứng',()=>{
  for (const k of [vatK1(),vatK5(),vatK5({do:1})]){
    const v=k.ds.find(x=>x.id==='muoi');
    assert.equal(v.glb,'muoi_hat');
    assert.ok(v.s>=3);
    assert.ok(k.lop2d.includes('muoi'));
    const img=readFileSync(new URL('../assets/hat/vat2d/'+k.canh+'_muoi_0.webp',import.meta.url));
    assert.equal(img.toString('ascii',8,12),'WEBP');
  }
  const g=readFileSync(new URL('../assets/models/h10_lien_ket_ion/muoi_hat.glb',import.meta.url));
  const m=JSON.parse(g.toString('utf8',20,20+g.readUInt32LE(12)));
  assert.ok(m.materials.some(x=>x.extensions?.KHR_materials_transmission?.transmissionFactor>0));
});

test('K3 · không kèm tấm gỗ ở 2D và 3D',()=>{
  for(const k of [vatK3(),vatK3({muoi:1,nen:1})]){
    assert.ok(!k.ds.some(x=>x.glb==='tam_go'));
    assert.ok(!k.lop2d.includes('go'));
  }
});

test('H11 · một lần tô tròn phẳng phải trả lỗi đo được',()=>{
  assert.equal(doH11({hat:[{},{}],veCau:1,tronPhang:1}).length,2);
});

test('Bước 5 · mẫu ở cột và số phối trí chỉ hiện sau lần đếm cuối',()=>{
  const vat=vatK1();
  assert.equal(vat.cot,true);
  assert.match(vat.canCanh.anh,/k1_muoi_0.webp$/);
  for(let n=0;n<=6;n++){
    const {hat}=canhTinhThe({xep:1,dem:LAN_CAN_TAM.slice(0,n)});
    const a=soLieuTinhThe(hat);
    assert.deepEqual(a.demHat,{Cl:14,Na:13});
    assert.equal(a.tiLe,'Na⁺ : Cl⁻ = 1 : 1');
    assert.equal(a.dem,n===6?'6/6':n+'/?');
  }
});

test('H17 · đo phần nhìn thấy, bỏ hạt ẩn, báo khi nhỏ hơn 60% chiều cao',()=>{
  assert.equal(doH17([],500),null);
  const hat=[{x:320,y:250,r:150},{x:320,y:250,r:200,mo:1}];
  assert.equal(doH17(hat,500).dat,true);
  assert.equal(doH17(hat,500,{l:0,t:101,r:640,b:450}).dat,false);
  const cl={r:6,nua:[4,4]};
  for(const [W,H] of [[554,464],[650,580],[630,619],[806,751]]){
    const v={l:W*.2,t:60,r:W-8,b:H-112}, cot={l:8,r:v.l-4};
    const {bong:[bo],vat}=boCucMauCot(v,cot,H,cl),r=heBong(cl,bo)*4;
    assert.equal(vat,cot);
    assert.equal(bo.cx,(v.l+v.r)/2);
    assert.ok(bo.cx-r>=v.l && bo.cx+r<=v.r);
    const m=doH17([{x:bo.cx,y:bo.cy,r}],H,v);
    assert.ok(m.dat && m.tiLe<=.681);
  }
});
