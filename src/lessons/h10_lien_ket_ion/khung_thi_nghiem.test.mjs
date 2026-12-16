import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canCap, soiMang, soiCum, nhanTrongKhung } from './khung_thi_nghiem.js';
import { canhCum, canhTinhThe } from './mo_hinh.js';
import { capTheoGio, cumTheoGio, mangTheoGio } from './chuyen_dong.js';
import { boCucDoiChieu, boCucKhoanh, chieuVat, doH16, heBong, manBong } from '../../kit/hat/bong_bong.js';
import { giayCap, BAT_DAU_MO } from './ket_qua_cap.js';
import { trucMay, khoangCach } from '../../kit/hat/du_lieu.js';

test('Cặp hạt · chuyển từ cầu sang lớp electron và về cầu ở mọi cỡ sân khấu',()=>{
  for(const [W,H,tren,day] of [[554,464,66,370],[764,560,60,449],[630,619,60,508],[806,751,60,640]]) {
    for(const id of ['NaCl','CH','OH']) for(const t of [0,.5,1.2,1.6,2.3,2.7,2.8,3,3.6]) {
      const c=capTheoGio(id,t,t===3.6);
      const [a,b]=c.hat, d=b.p[0]-a.p[0];
      canCap(c,W,H,tren,day);
      assert.ok(Math.abs(Math.hypot(b.p[0]-a.p[0],b.p[1]-a.p[1])-d)<1e-6);
      const k=c.fit.px;
      const vo=t>0 && t<3.6;
      assert.equal(c.vong.length>0,vo);
      assert.equal(c.lien.length,Number(t===3.6 && id!=='NaCl'));
      if(t===3.6 && id==='NaCl') assert.ok(Math.abs(a.r/b.r-.7)<.001);
      const r=c.hat.map(h=>Math.max(h.r,...c.vong.filter(x=>x.tam===h.p && x.mo<.9).map(x=>x.r)));
      const y=c.hat.map(h=>H/2-h.p[1]*k);
      const min=Math.min(...y.map((x,i)=>x-r[i]*k)), max=Math.max(...y.map((x,i)=>x+r[i]*k));
      assert.ok(min>=tren && max<=day && max-min>=.60*H);
    }
  }
});

const v={l:122,t:60,r:554,b:387};
function kiemKinh(c,bc) {
  const truc=trucMay(c.cam);
  const ds=c.hat.map(h=>{
    const i=h.b || 0, cl=c.khoanh.bong[i],bo=bc.bong[i];
    const [x,y]=manBong(h.p,cl,bo,truc),r=h.r*heBong(cl,bo);
    assert.ok(Math.hypot(x-bo.cx,y-bo.cy)+r<=bo.R+.01);
    return {id:h.id,x,y,r};
  });
  assert.deepEqual(doH16(bc,ds,464).loi,[]);
}

test('Tinh thể dùng mẫu TK3 và giữ 27 ion trong kính khi xếp, nhấc và xoay', () => {
  const bc = boCucKhoanh(v,{uuTienHat:true});
  assert.ok(bc.bong[0].R >= 100);
  let khung;
  for (let i=0;i<=128;i++) {
    const c = canhTinhThe(mangTheoGio(i/20), {theoLop:true});
    c.cam = { yaw:i*3, pitch:25 };
    khung = soiMang(c,khung,.05);
    assert.equal(c.hat.length,27);
    assert.ok(c.khoanh.vat.ds.some(x => x.glb==='muoi_hat'));
    kiemKinh(c,bc);
  }
});

test('Hai kính riêng giữ đúng 48 hạt, cùng tỉ lệ từ 100 đến 400 K', () => {
  const bc = boCucDoiChieu(v,{l:12,t:70,r:108,b:384});
  assert.ok(bc.bong[0].R >= 100);
  for (let i=0;i<=144;i++) {
    const c = canhCum(cumTheoGio(i/20));
    soiCum(c);
    assert.equal(c.hat.length,48);
    assert.equal(c.khoanh.bong[0].r,c.khoanh.bong[1].r);
    assert.ok(c.hat.every(h=>h.b === (h.id.startsWith('w')?0:1)));
    c.cam = { yaw:i*3, pitch:25 };
    kiemKinh(c,bc);
  }
});

test('Khi phóng, H16 chỉ loại vùng thật sự bị cắt khỏi màn hình', () => {
  const bc = { vat:{l:12,r:108,t:66,b:480}, bong:[{cx:204,cy:230,R:190}] };
  assert.match(doH16(bc,[],500).loi.join(),/chồng vật thật/);
  bc.cuaSo = {l:122,t:120,r:542,b:400};
  assert.deepEqual(doH16(bc,[],500).loi,[]);
  bc.cuaSo.l = 90;
  assert.match(doH16(bc,[],500).loi.join(),/chồng vật thật/);
});

test('Bước 5 mở bằng mạng 3 × 3 × 3, ghép từng lớp mà không hiện viền', () => {
  const tao = xep => canhTinhThe({xep}, {theoLop:true});
  const dau = tao(0), giua = tao(.35), cuoi = tao(1);
  assert.deepEqual(dau.hat, cuoi.hat);
  assert.equal(dau.hat.length,27);
  assert.equal(dau.lien.length,54);
  assert.equal(giua.lien.length,36);
  assert.equal(tao(.77).lien.length,45);
  assert.equal(cuoi.lien.length,54);
  for (const h of giua.hat) {
    assert.equal(h.p[0],h.p0[0]);
    assert.equal(h.p[2],h.p0[2]);
    assert.ok(h.p0[1] === 0 ? h.p[1] === 0 : Math.abs(h.p[1]) > Math.abs(h.p0[1]));
  }
  soiMang(dau,null,0);
  assert.ok(dau.khoanh.khongVien);
  assert.ok(canhTinhThe({xep:1},{giai:true}).khongVien);
});

test('Tinh thể chỉ có hạt muối, nét dẫn bám mặt trên khi đổi cỡ và dịch khung', () => {
  const c = canhTinhThe({xep:1}, {theoLop:true});
  soiMang(c,null,0);
  const vat = c.khoanh.vat;
  assert.deepEqual(vat.ds.map(v => v.glb), ['muoi_hat']);
  assert.deepEqual(vat.lop2d, ['muoi']);
  const mau = vat.ds[0];
  for (const w of [96,169,507]) {
    const o = {l:163,t:120,w,h:w};
    const [x,y] = chieuVat(vat.soi[0],vat.cam,o);
    const [u,v] = chieuVat([0,1.105*mau.s,0],vat.cam,o);
    assert.ok(Math.hypot(u-x,v-y) < .04*w);
  }
});

test('Nhãn Na⁺ tâm rời khung khi phóng vào hạt muối và trở lại khi thu nhỏ', () => {
  const c = canhTinhThe({xep:1,chipTam:true}, {theoLop:true});
  soiMang(c,null,0);
  const L = {cl:c.khoanh.bong, bong:[{cx:980,cy:300,R:500}], cuaSo:{l:163,t:120,r:794,b:630}};
  assert.equal(nhanTrongKhung(c,L).length,0);
  L.bong[0].cx=480;
  assert.equal(nhanTrongKhung(c,L)[0].id,'tam');
  assert.equal(nhanTrongKhung(c,{}).length,1);
});

test('Kết quả của từng cặp · đúng số hạt, số liên kết và hình học, có thể xem lại lớp electron',()=>{
  for(const [id,n,que] of [['CH',5,4],['OH',3,2],['NaCl',27,54]]) {
    const ve=(t,xemVo=false)=>{
      const c=capTheoGio(id,t);
      c.xemVo=xemVo;
      canCap(c,806,751,60,640);
      return c;
    };
    const dau=ve(BAT_DAU_MO), cuoi=ve(giayCap(id)), vo=ve(giayCap(id),true);
    assert.equal(dau.hat.length,2);
    assert.equal(vo.hat.length,2);
    assert.ok(vo.vong.length && !vo.ketQua);
    assert.equal(cuoi.hat.length,n);
    assert.equal(cuoi.lien.length,que);
    assert.ok(!cuoi.vong.length);
    assert.deepEqual(cuoi.ketQua.cap.map(h=>h.el),dau.hat.map(h=>h.el));
    const {m}=cuoi.ketQua;
    // Phép quay và dịch khung phải giữ nguyên mọi khoảng cách trong mẫu chuẩn.
    for(const [i,a] of cuoi.hat.entries()) for(const [j,b] of cuoi.hat.entries()) {
      assert.ok(Math.abs(khoangCach(a.p,b.p)-khoangCach(m.hat[i].p,m.hat[j].p))<1e-8);
    }
    for(let t=BAT_DAU_MO;t<giayCap(id);t+=.02) {
      const c=ve(t), ids=new Set(c.hat.map(h=>h.id));
      assert.equal(ids.size,c.hat.length);
      assert.ok(c.lien.every(l=>ids.has(l.a)&&ids.has(l.b)));
      for(const [i,a] of c.hat.entries())for(const b of c.hat.slice(i+1))
        assert.ok(khoangCach(a.p,b.p)>=a.r+b.r, id+' '+t);
    }
    assert.deepEqual(ve(giayCap(id)).hat,cuoi.hat);
  }
});

test('H20 · phân biệt cặp ban đầu và phân tử, từng H chỉ góp một electron',()=>{
  for(const [id,soH,rieng,giay] of [['CH',4,0,[5.5,7,8.2,9.6]],['OH',2,2,[5.5,8]]]) {
    const ve=t=>{
      const c=capTheoGio(id,t);
      canCap(c,806,751,60,640);
      return c;
    };
    assert.equal(ve(3.5).hat.length,2);
    for(const [i,t] of giay.entries()) {
      const c=ve(t), {chia,cap}=c.ketQua;
      assert.equal(c.hat.filter(h=>h.el==='H').length,soH);
      assert.equal(chia.rieng,rieng);
      assert.equal(chia.soCap,i+1);
      assert.equal(c.lien.length,i+1);
      assert.equal(c.ketQua.goc.length,i+1===soH?soH*(soH-1)/2:0);
      assert.ok(c.lien.some(l=>l.b===cap[0].id));
      assert.equal(new Set(c.lien.map(l=>l.b)).size,i+1);
      assert.ok(c.lien.every(l=>l.a===cap[1].id && c.hat.some(h=>h.id===l.b && h.chia===1)));
      assert.ok(chia.dauCham>0);
    }
    const cuoi=ve(14);
    assert.equal(2*(cuoi.lien.length+cuoi.ketQua.chia.rieng),8);
    assert.equal(cuoi.ketQua.chia.dauCham,0);
    assert.equal(ve(5.5).lien.length,1);
    assert.deepEqual(ve(14).hat,cuoi.hat);
  }
});

test('H20 · mọi góc H–C–H và H–O–H khi quay phải đúng trong không gian',()=>{
  for(const [id,goc] of [['CH',109.5],['OH',104.5]]) {
    for(const s of [9.6,11,12.5,14]) {
      const c=capTheoGio(id,s);
      canCap(c,440,640,56,538);
      const [tam,...hs]=c.hat;
      const v=hs.map(h=>h.p.map((x,i)=>x-tam.p[i]));
      for(const [i,a] of v.entries()) for(const b of v.slice(i+1)) {
        const cos=a.reduce((s,x,j)=>s+x*b[j],0)/(Math.hypot(...a)*Math.hypot(...b));
        assert.ok(Math.abs(Math.acos(cos)*180/Math.PI-goc)<.05);
      }
    }
  }
});
