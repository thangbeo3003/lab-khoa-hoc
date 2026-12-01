import test from 'node:test';
import assert from 'node:assert/strict';
import { measure, samples } from './mo_hinh.js';
test('Thay thành phần chlorine giữ số khối, đổi trung bình',()=>{
  const a=measure('Cl',[75,25]), b=measure('Cl',[50,50]);
  assert.deepEqual(a.masses,b.masses);
  assert.equal(a.mean,35.5);assert.equal(b.mean,36);
});
test('Tổng thành phần bằng 100 và mẫu thuần có đúng một đỉnh khác 0',()=>{
  for(const [key, sample] of Object.entries(samples)){
    const fraction=sample.masses.map((_,i)=>i===0?100:0);
    assert.equal(measure(key,fraction).mean,sample.masses[0]);
  }
  assert.throws(()=>measure('Mg',[80,10,20]),RangeError);
});
