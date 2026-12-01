import test from 'node:test';
import assert from 'node:assert/strict';
import {measure,fuelBalance} from './mo_hinh.js';
test('Giảm từng nguồn và xử lí SO₂ làm tăng pH ở cùng điều kiện mưa',()=>{
  const input={factory:'cao',traffic:'cao',filter:false};
  const base=measure(input).ph;
  for(const change of [{filter:true},{factory:'thap'},{traffic:'thap'}]){
    const after=measure({...input,...change}).ph;
    assert.ok(after>base&&after<5.6);
  }
});
test('Cân bằng S và CaCO₃ của nhà máy',()=>{
  assert.deepEqual(fuelBalance(10000,1),{so2:200,carbonate:312.5});
});
