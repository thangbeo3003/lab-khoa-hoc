import test from 'node:test';
import assert from 'node:assert/strict';
import { canh, man } from './hat_nhip.js';
import { khoangCach } from '../src/kit/hat/du_lieu.js';

test('Theo dõi được từng electron suốt quá trình tiếp cận và tạo liên kết',()=>{
  for(const i of [0,1,2]) {
    const n=canh(i,0).e.length;
    for(let frame=0;frame<=360;frame++) {
      const c=canh(i,frame/100);
      assert.equal(c.e.length,n);
      assert.equal(new Set(c.e.map(e=>e.id)).size,n);
      for(const e of c.suivi) for(const x of c.e) if(e!==x)
        assert.ok(khoangCach(e.p,x.p)>.24,man[i][0]+' '+frame+' '+e.id+' '+x.id);
    }
  }
});

test('Kết thúc Na–Cl có hai lớp Na⁺ và tám chấm trên lớp ngoài Cl⁻',()=>{
  const c=canh(0,3.6);
  assert.equal(c.vong.length,5);
  assert.equal(c.e.filter(e=>Math.abs(khoangCach(e.p,c.hat[1].p)-c.vong.at(-1).r)<1e-6).length,8);
  assert.deepEqual(c.hat.map(h=>h.nhan),['Na⁺','Cl⁻']);
});

test('Tua độc lập với hướng phát và các màn đã chọn',()=>{
  for(const [i,m] of man.entries()) for(const [t] of m[4]){
    const a=canh(i,t);
    canh(i,m[3]);canh((i+1)%man.length,0);
    assert.deepEqual(canh(i,t),a);
  }
  assert.equal(canh(3,6.4).hat.filter(h=>h.so).length,6);
  assert.equal(canh(4,7.2).lien.filter(l=>l.kieu==='hydro').length,0);
});
