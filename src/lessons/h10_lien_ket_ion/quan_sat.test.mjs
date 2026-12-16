import test from 'node:test';
import assert from 'node:assert/strict';
import { dongHo } from '../../kit/hat/quan_sat.js';
import { chieu, trucMay, khoangCach, tru, cham, donVi } from '../../kit/hat/du_lieu.js';
import { canCanhIon, nhietDo, catMang, xoayLop } from './can_canh.js';
import { giayKeo, mucKeo, capTheoGio, cumTheoGio, doiNhiet, mangTheoGio } from './chuyen_dong.js';
import { canhCum, canhTinhThe, THU_TU_TAN, MANG } from './mo_hinh.js';
import { canhK5, canhK4, canhK2, NHIET_K2 } from './khoanh_khac.js';
import { GOC } from './du_lieu_hat.js';

function kiemHinh(c,t) {
  const b=c.khoanh.bong[0], truc=trucMay(c.cam);
  for (const [i,h] of c.hat.entries()) {
    const [x,y] = chieu(tru(h.p,b.c),truc);
    assert.ok(Math.hypot(x,y)+h.r<=b.r+.00001,h.id+' ngoài kính, t='+t);
    for(let j=0;j<i;j++) {
      const p=c.hat[j];
      assert.ok(khoangCach(h.p,p.p)>=.9*(h.r+p.r),h.id+' chạm '+p.id+', t='+t);
    }
  }
  const ids=new Set(c.hat.map(h=>h.id));
  assert.equal(ids.size,c.hat.length);
  for (const l of c.lien) assert.ok(ids.has(l.a)&&ids.has(l.b));
}

test('Đồng hồ chờ thao tác, dừng, tua hai chiều, đổi tốc độ, phát lại và đóng',()=>{
  const g=dongHo();let v=null;
  g.buoc(1);assert.equal(v,null);
  g.mo({giay:4,dat:t=>{v=t;}});g.buoc(1);assert.equal(v,.25);
  g.doi();g.buoc(10);assert.equal(v,.25);
  g.tua(.75);g.tua(.3);g.cham();g.doi();g.buoc(2);assert.equal(v,.475);
  g.buoc(10);assert.equal(v,1);assert.equal(g.chay,false);
  g.doi();assert.equal(v,0);g.dong();g.buoc(1);assert.equal(v,0);
});

test('K5 · mọi lượt, cả hai ion và toàn cảnh đều ở trong kính, không chồng hạt khi tua',()=>{
  for (let n=0;n<THU_TU_TAN.length;n+=2) for(let i=0;i<=100;i++){
    const t=i/100;
    const tan=THU_TU_TAN.slice(0,n+2).map((id,k)=>({id,t:k<n?1:t}));
    kiemHinh(canhK5({do:1,tan,t:t*4.4}),t);
    for (const id of THU_TU_TAN.slice(n,n+2)) {
      const c=canCanhIon(id,t,n), P=k=>c.hat.find(h=>h.id===k).p;
      kiemHinh(c,t);
      for (const [a,b,d] of c.theo.goc) {
        const u=donVi(tru(P(a),P(b))),v=donVi(tru(P(d),P(b)));
        assert.ok(Math.abs(Math.acos(cham(u,v))*180/Math.PI-GOC.HOH)<.001);
        if(t>=.41) {
          const O=khoangCach(P(b),P(id));
          const H=Math.min(khoangCach(P(a),P(id)),khoangCach(P(d),P(id)));
          assert.equal(O<H,c.theo.nhan==='Na⁺');
        }
      }
      if(t<.4) assert.deepEqual(P(id),c.theo.p0);
      if(t===1) assert.ok(khoangCach(P(id),c.theo.p0)>MANG.d);
    }
  }
});

test('K4 · ion theo dõi luôn tiến về đúng cực và không nhảy qua cốc',()=>{
  let cu=null;
  for(let i=0;i<=100;i++){
    const c=canhK4({kieu:'dd',t:i/20});
    kiemHinh(c,i/20);
    if(cu) for (const h of c.hat.filter(h=>h.el==='Na'||h.el==='Cl')){
      const x=h.p[0]-cu.hat.find(a=>a.id===h.id).p[0];
      assert.ok((h.el==='Na'? -x:x)>0 && Math.abs(x)<.1);
    }
    cu=c;
  }
});

test('K2 · sáp, vật thật và mạng tinh thể theo nhiệt độ đang tua',()=>{
  for(const [i,T] of NHIET_K2.entries()){
    const Tc=nhietDo(NHIET_K2,i/3);
    assert.equal(Tc,T);
    const c=canhK2({T:801,Tc});
    assert.equal(c.k2.nenChay,c.khoanh.vat.ds.find(v=>v.id==='nen').tt.chay);
    assert.equal(c.k2.muoiChay,T===801?1:0);
    if(T===40) assert.equal(c.k2.nenChay,0);
  }
});

test('Xoay cả hai lớp không lồng hạt vào khối, cả ở kiểu đặc khít',()=>{
  for(const dac of [0,1]) for(const n of [1,2]) for(let i=0;i<72;i++){
    const c=xoayLop(canhTinhThe({xep:1,dac,boc:Array(n).fill(1)}),n,i*Math.PI/36);
    const lop=c.hat.filter((_,k)=>MANG.hat[k].lop===MANG.canh-n);
    for(const h of lop) for(const b of c.hat) if(!lop.includes(b)) {
      assert.ok(khoangCach(h.p,b.p)>=h.r+b.r, h.id+' và '+b.id);
    }
  }
});

test('Cắt theo ba trục giữ nguyên tâm, toạ độ và chỉ nối các ion còn hiện',()=>{
  for(const truc of [0,1,2]){
    const c=catMang(canhTinhThe({xep:1}),truc,.5);
    assert.equal(c.hat.filter(h=>h.mo>.4).length,9);
    assert.ok(c.matCat.every(p=>p[truc]===0));
    assert.deepEqual(c.hat.map(h=>h.p),MANG.hat.map(h=>h.p));
    const ids=new Set(c.hat.filter(h=>h.mo<=.4).map(h=>h.id));
    assert.ok(c.lien.every(l=>ids.has(l.a)&&ids.has(l.b)));
  }
});

test('K5 · kính mở dần theo thao tác thả và bao trọn cả tinh thể lẫn nước',()=>{
  let r=0;
  for(let i=0;i<=100;i++){
    const c=canhK5({do:i/100});
    const b=c.khoanh.bong[0];
    assert.ok(b.r>=r && b.r-r<.1 || i===0);
    if(!i)assert.ok(b.r<7);
    kiemHinh(c,i/100);
    r=b.r;
  }
});


test('Mức kéo tay có thể đảo chiều, mốc đầu và cuối không trôi',()=>{
  assert.equal(giayKeo(0),0);
  assert.equal(mucKeo(3.6),1);
  for(let i=0;i<=100;i++) {
    const p=i/100;
    assert.ok(Math.abs(mucKeo(giayKeo(p))-p)<1e-8);
  }
  for(const id of ['NaCl','CH','OH']){
    assert.ok(!capTheoGio(id,3.6).chip.some(c=>c.kq));
    assert.ok(capTheoGio(id,3.6,true).chip.some(c=>c.kq));
  }
});

test('Tăng nhiệt và đổi đích giữa lượt giữ phân tử nguyên vẹn, hai cụm tách biệt',()=>{
  for(let i=0;i<=144;i++){
    const s=cumTheoGio(i/20);
    for(const T of [100,200,300,400]){
      assert.deepEqual(doiNhiet(s,T,0),s);
      const cuoi=doiNhiet(s,T,2.1);
      assert.ok(Math.abs(cuoi.T-T)<1e-8);
      assert.equal(cuoi.tachCH4,Number(T>100));
      assert.equal(cuoi.tachH2O,Number(T===400));
    }
    const c=canhCum({...s,Tmuc:Math.round(s.T)});
    assert.equal(c.hat.length,48);
    assert.equal(c.lien.filter(l=>l.kieu!=='hydro').length,36);
    const truc=trucMay(c.cam);
    const ngang=h=>chieu(h.p,truc)[0];
    const trai=Math.max(...c.hat.filter(h=>h.id.startsWith('w')).map(h=>ngang(h)+h.r));
    const phai=Math.min(...c.hat.filter(h=>h.id.startsWith('c')).map(h=>ngang(h)-h.r));
    assert.ok(trai<phai);
  }
});

test('Phát lại tinh thể chỉ hiện các ion đã đếm và giữ nguyên thứ tự',()=>{
  const dem=[MANG.hat[2].id,MANG.hat[7].id];
  assert.equal(mangTheoGio(0).xep,0);
  assert.deepEqual(mangTheoGio(2.2).boc,[0,0]);
  assert.deepEqual(dem.slice(0,mangTheoGio(4.8).so),dem.slice(0,1));
  assert.deepEqual(dem.slice(0,mangTheoGio(6.4).so),dem);
});
