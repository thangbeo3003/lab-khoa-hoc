/* global window */
import {lam} from './hat13_mau.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {ganKiemHat} from '../src/kiem/kiem_hat.js';
import {doiSong,nhanNguon} from '../src/kit/hat/bai/doi_song.js';
import {quanSat} from '../src/kit/hat/bai/quan_sat.js';
import {giaiThich} from '../src/kit/hat/bai/giai_thich.js';
import {chieuCanh} from '../src/kit/hat/bai/canh.js';
import {kichBan} from '../src/kit/hat/bai/may_quay.js';
import {mauHat} from '../src/kit/hat/mau_hat.js';
import {moi,traLoi,kiem,phuongAn,phanHoi,viecTiep,du} from '../src/kit/hat/bai/giao_an.js';

const dir=new URL('../src/lessons/',import.meta.url),ds={};
for(const slug of readdirSync(dir)){
  const url=new URL(slug+'/du_lieu_hat.js',dir);
  if(!slug.startsWith('h')||slug==='h10_lien_ket_ion'||!existsSync(url))continue;
  const {bai:b}=await import(url);
  ds[b.code.slice(4)]={...b,facts:readFileSync(new URL('facts.md',url),'utf8')};
}
const scene=(id,i,chon=0,t=1,v=0)=>ds[id].ve(i,{...moi(),chon,t,v});
const tachSo=s=>s.match(/\d+(?:,\d+)?/g)||[];
function goiHopLe(m,s){
  const dung=m.chon[phuongAn(m,s)].toLowerCase(),goi=m.goi?.toLowerCase();
  if(!goi?.trim()||goi.includes(m.chot.toLowerCase()))return false;
  const tu=x=>' '+x.replace(/[^\p{L}\p{N}]+/gu,' ').trim()+' ';
  return !tu(goi).includes(tu(dung))&&!tachSo(goi).some(x=>tachSo(m.chot).includes(x)&&!tachSo(m.q).includes(x));
}
test('S3 • từng mẫu của 52 màn, đoán đúng và đoán sai rồi sửa',()=>{
  const hints=new Set();
  for(const b of Object.values(ds))for(const m of b.ds){
    hints.add(m.goi);
    for(let chon=0;chon<(m.mau?.length||1);chon++)for(const sai of [true,false]){
      const s={...moi(),chon,v:m.v0??2.7},k=phuongAn(m,s);
      assert.ok(goiHopLe(m,s),b.code+' '+m.goi);
      assert.ok(!goiHopLe({...m,goi:m.chon[k]},s));
      traLoi(m,s,sai?(k+1)%m.chon.length:k);
      assert.equal(phanHoi(m,s),'');
      lam(m,s);if(m.dauHieu)Object.assign(s,{dauHieu:m.dauHieu.dung,lyDo:m.lyDo.dung});
   s.thu=(m.mau||['']).map((_,j)=>j);kiem(m,s);
      if(sai){
        assert.ok(!s.xong&&phanHoi(m,s).includes(m.goi)&&!phanHoi(m,s).includes(m.chot));
        traLoi(m,s,k);assert.notEqual(s.dau,k);
      }
      assert.ok(s.xong&&phanHoi(m,s).includes(m.chot));
    }
  }
  assert.equal(hints.size,52);
  const m=ds['12-14'].ds[3];assert.ok(!goiHopLe({...m,goi:'So với 421,05 g.'},moi()));
});
test('S1 • thang đo lithium, 26 bước phím và các biên',()=>{
  const m=ds['10-01'].ds[3],s={...moi(),t:1,dau:0,thu:[0]};
  const [,min,max,step]=m.range;
  assert.deepEqual([min,max,step],[0,10,.1]);
  for(let j=0;j<=100;j++){
    s.v=min+j*step;assert.equal(du(m,s),j>=24&&j<=28);
    assert.equal(!!viecTiep(m,s),!du(m,s));
  }
  s.v=26*step;assert.equal(m.range[4](s),'2,6%');
});
test('S2–3 • H4/H5 lúc mở, giữa và cuối cảnh',async t=>{
  const old=globalThis.window;globalThis.window={};t.after(()=>{globalThis.window=old});
  t.mock.method(console,'table',()=>{});
  t.mock.method(globalThis,'fetch',async facts=>new Response(facts));
  const erreurs=[];
  async function mesure(b,m,c,{texte=c.chu,note='',autre='',facts=b.facts,mau}={}){
    const el={textContent:texte};
    ganKiemHat(()=>({view:{daVe:()=>c,mauHat:()=>mau},canh:c,chu:[el,{textContent:autre}],nhanDong:el,
      an:[{s:m.chot,hien:false}],vanBanKiem:note,facts}));
    const res=await window.__kiemHat({fps:false});
    return Object.fromEntries(res.map(r=>[r.ma,r]));
  }
  for(const b of Object.values(ds))for(const [i,m] of b.ds.entries()){
    const r=m.range,values=b.code==='CHEM12-22'&&r?[1,2,3,3.22,4,5,5.97,6,7,8,9,9.74,10,11,12]:r?(b.code==='CHEM10-01'?[2.4,2.6,2.7,2.8]:Array.from({length:r[2]-r[1]+1},(_,j)=>j+r[1])):[0];
    for(let chon=0;chon<(m.mau?.length||1);chon++)for(const v of values)for(const t of [0,.5,1]){
      const s={...moi(),v,chon,t,kiem:t===1},c=b.ve(i,s);
      const doan={...s,dau:0,doan:0,xong:t===1};
      const mo=quanSat(b.code,i,doan,b.ve(i,doan));
      const views=i===0&&t===0&&chon===0?[0,1,2].map(gocDoc=>giaiThich(b,{...s,gocDoc})):[];
      if(m.soi&&t===1){
        const texte=m.mau[chon]+' · Sôi ở khoảng '+String(m.soi[chon]).replace('-','−').replace('.',',')+' °C (1 atm)';
        const r=await mesure(b,m,{...mo,soDong:null},{texte});
        if(!r.H5?.dat)erreurs.push([b.code,texte,r.H5?.chiTiet]);
      }
      if(i===3){
        const {moc,dong}=nhanNguon(b.code.slice(4),doan);
        const labels=[...doiSong(b.code,doan,mo,false).matchAll(/<text [^>]*>(.*?)<\/text>/g)].map(x=>x[1]);
        const autre=[moc,...labels.filter(x=>!dong.includes(x))].join(' ');
        const r=await mesure(b,m,mo,{autre,texte:m.them||m.trenSan?mo.chu:t===1?m.ket:t?m.lam:m.dich});
        if(!r.H5?.dat)erreurs.push([b.code,autre,r.H5?.chiTiet]);
      }
      for(const mau of [mo,...views]){
        const r=await mesure(b,m,mau);
        if(!r.H5?.dat)erreurs.push([b.code,i,chon,v,t,mau.chu,r.H5?.chiTiet]);
      }
      const sai=(phuongAn(m,s)+1)%m.chon.length;
      const {H4,H5}=await mesure(b,m,c,{note:phanHoi(m,{...s,dau:sai,doan:sai,kiem:true,xong:false})});
      for(const row of [H4,H5])if(!row?.dat)erreurs.push([b.code,i,chon,v,t,row?.chiTiet]);
    }
  }
  const b=ds['10-01'],m=b.ds[3],c=b.ve(3,{...moi(),t:1,kiem:true,v:2.7});
  assert.match(c.chu,/6,989 u · 2,7%/);
  assert.equal((await mesure(b,m,c,{note:m.chot})).H4.dat,false);
  for(const options of [{texte:c.chu+' 90091'},{autre:'2,7'},{facts:b.facts.replaceAll('6,0151','')}])
    assert.equal((await mesure(b,m,c,options)).H5.dat,false);
  const a=ds['12-39'],steel=scene('12-39',1,2);
  assert.equal((await mesure(a,a.ds[1],steel,{mau:{Fe:[98,133,187]}})).H10.dat,false);
  assert.deepEqual(erreurs.slice(0,8),[]);
});
test('S4–6 • hạt, lớp, ảnh và dấu điện tích',()=>{
  const steel=scene('12-39',1,2);
  for(const h of steel.hat.filter(h=>h.el==='C')){
    for(const f of steel.hat.filter(h=>h.el==='Fe'))assert.ok(Math.hypot(f.p[0]-h.p[0],f.p[1]-h.p[1])>h.r+f.r);
  }
  assert.equal(scene('12-39',3).hat.filter(h=>h.el==='Cu').length,16);
  const doTruot=k=>scene('12-39',2,k).hat[12].p[0]-scene('12-39',2,k,0).hat[12].p[0];
  assert.ok(doTruot(0)>3*doTruot(1)&&doTruot(1)>0);
  assert.deepEqual([0,1,2].map(k=>scene('12-31',1,k).vat?.anh??ds['12-31'].anh),['nail','day_dong','mg_ribbon']);
  assert.equal(scene('12-31',0).lien.length,0);
  for(const i of [0,3])for(const j of [0,1]){
    const h=scene('10-01',i).hat.filter(x=>x.nhom===j);
    assert.equal(h.filter(x=>x.ten==='Proton').length,3);assert.equal(h.filter(x=>x.ten==='Neutron').length,3+j);
  }
  assert.equal(scene('10-01',2,1).hat[0].el,'H');
  for(const t of [0,.4,1]){
    const sugar=scene('12-14',0,0,t);
    assert.equal(sugar.lien.filter(x=>[x.a,x.b].includes('og')).length,2);
    assert.equal(sugar.hat.find(h=>h.id==='og').sang,t>0);
  }
  assert.equal(scene('10-16',3).hat.length,36);assert.equal(scene('11-26',3).hat.length,28);
  for(const k of [0,1,2]){
    const ions=scene('12-22',1,k,1,6).ghi.map(g=>g.s);
    assert.equal(ions.filter(x=>x==='NH₃⁺').length,k===1?2:1);
    assert.equal(ions.filter(x=>x==='COO⁻').length,k===2?2:1);
  }
  assert.equal(viecTiep(ds['12-22'].ds[1],{t:1,dau:1,chon:1,thu:[0,1]}).label,'Glu');
});

/* CIE76, sRGB D65. 20 là ngưỡng QA nội bộ cho các cặp dễ lẫn trong phiếu. */
function lab(hex){
  const [r,g,b]=hex.slice(1).match(/../g).map(h=>parseInt(h,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  const [x,y,z]=[(.4124564*r+.3575761*g+.1804375*b)/.95047,.2126729*r+.7151522*g+.072175*b,
    (.0193339*r+.119192*g+.9503041*b)/1.08883].map(t=>t>(6/29)**3?Math.cbrt(t):t*841/108+4/29);
  return [116*y-16,500*(x-y),200*(y-z)];
}
const delta=(a,b)=>Math.hypot(...lab(a).map((v,i)=>v-lab(b)[i]));
test('S4/S7 • phân biệt màu và bán kính ion, phát hiện mẫu trùng màu',()=>{
  for(const [a,b] of [['Fe','O'],['Fe','C'],['Au','Cu'],['Mg','Cl']])
    assert.ok(delta(mauHat(a),mauHat(b))>=20,a+b);
  assert.ok(delta('#efbe24','#efbe23')<20);
  for(const i of [1,3]){
    const [h,cl]=scene('10-29',i).hat;
    assert.ok(h.r<cl.r*.8);
  }
});
function trongKhung(c,W,H,baChieu){
  return [...c.hat,...c.e].every(h=>{
    const px=c.fit.px/(1-(baChieu?h.p[2]*2*Math.tan(Math.PI/60)*c.fit.px/H:0));
    return px>0&&[W,H].every((n,j)=>(Math.abs(h.p[j])+(h.r??.12))*px<=n/2);
  });
}
test('S7 • H, Cl, N và electron không bị cắt kể cả cận tự động',()=>{
  for(const id of ['10-15','10-29'])for(const [i,m] of ds[id].ds.entries())
    for(let chon=0;chon<(m.mau?.length||1);chon++)for(const yaw of [0,90,180,270])
      for(const [W,H] of [[335,510],[368,230],[620,358],[650,570],[600,320],[700,570],[480,420],[660,580]])for(let j=0;j<=100;j++){
        const s={...moi(),chon,yaw,t:j/100},c=ds[id].ve(i,s);
        c.kichBan=kichBan(ds[id].code,i,s,c);
        const v=chieuCanh(c,W,H,s);
        assert.ok(trongKhung(v,W,H,true)&&trongKhung(v,W,H,false),[id,i,chon,yaw,W,j].join('/'));
      }
  const bad=chieuCanh(scene('10-15',1),368,230,moi());
  bad.hat[1].p[0]+=10;
  assert.ok(!trongKhung(bad,368,230,true));
});
test('S4 • các hạt C có vùng nhìn riêng khi phát ở góc mặc định',()=>{
  for(let j=0;j<=100;j++){
    const c=chieuCanh(scene('12-39',1,2,j/100,25),368,230,moi());
    for(const h of c.hat.filter(h=>h.el==='C'))for(const f of c.hat.filter(h=>h.el==='Fe'))
      assert.ok(Math.hypot(f.p[0]-h.p[0],f.p[1]-h.p[1])>h.r+f.r);
  }
});
test('S6 • cùng thang đo, không chồng hai mẫu và phủ ít nhất 60% chiều cao',()=>{
  for(const id of ['10-01','10-16','11-26'])for(const [W,H] of [[335,510],[368,230],[620,358],[650,570]])
    for(let j=0;j<=50;j++){
      const c=chieuCanh(scene(id,3,0,j/50),W,H,moi());
      const hat=c.hat,axis=W/H<1.42?1:0;
      const lo=(ds,k)=>Math.min(...ds.map(h=>h.p[k]-h.r));
      const hi=(ds,k)=>Math.max(...ds.map(h=>h.p[k]+h.r));
      const a=hat.filter(h=>h.nhom===0),b=hat.filter(h=>h.nhom===1);
      assert.ok(hi(a,axis)<lo(b,axis)||hi(b,axis)<lo(a,axis));
      assert.ok((hi(hat,1)-lo(hat,1))*c.fit.px>=.6*H,id);
      assert.ok(trongKhung(c,W,H,true));
    }
});
test('S7 • đọc được các hệ π và đoạn PE sáu mắt xích',()=>{
  const c=scene('10-15',1,4);
  assert.deepEqual([...new Set(c.vung.map(x=>x.mau))].length,3);
  for(const t of [0,.5,1]){
    const p=chieuCanh(scene('12-26',1,0,t,3),620,245,moi());
    assert.ok(p.fit.px*p.hat[0].r>9);
    assert.ok(trongKhung(p,620,245,true));
  }
});

test('S6 • tới pI của từng mẫu và quay lại đúng mốc pH 6',()=>{
  const m=ds['12-22'].ds[1];
  for(const [chon,pi] of [5.97,9.74,3.22].entries()){
    const s={...moi(),t:1,chon,v:6};m.tac(s);
    assert.equal(s.v,pi);
    const c=ds['12-22'].ve(1,s);
    assert.equal(c.dien.ds[chon].x,0);
    const nhan=c.ghi.map(g=>g.s);
    assert.equal(nhan.filter(x=>x==='NH₃⁺').length,1);
    assert.equal(nhan.filter(x=>x==='COO⁻').length,1);
    m.tac(s);assert.equal(s.v,6);
  }
});
