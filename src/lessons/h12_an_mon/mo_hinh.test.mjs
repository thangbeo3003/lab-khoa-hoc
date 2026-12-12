import test from 'node:test';
import assert from 'node:assert/strict';
import {hull,circuit,sample,hullAt,rankedSamples,minMass,idealCapacity} from './mo_hinh.js';
test('Tách đường electron trong acid khỏi cặp kim loại trong nước có oxygen',()=>{
  assert.match(circuit(false).path,/hở/);assert.match(circuit(true).path,/Zn → Cu/);
  assert.equal(sample('Zn').path,'Zn → Fe');assert.equal(sample('Cu').path,'Fe → Cu');assert.equal(sample('Sn').path,'Fe → Sn');
});
test('Phân biệt làm tròn đáp số với lượng lắp thực tế; chỉ Zn nối điện mới bảo vệ',()=>{
  assert.equal(Math.round(idealCapacity),820);assert.equal(minMass.toFixed(1),'7.0');
  assert.equal(hull('Zn',true,7).success,false);assert.equal(hull('Zn',true,7.1).optimal,true);
  assert.equal(hull('Zn',true,12).optimal,false);assert.equal(hull('Zn',true,12).success,true);
  assert.equal(hull('Zn',false,12).success,false);assert.equal(hull('Cu',true,12).success,false);
});

test('Thứ tự gỉ của bốn mẫu chỉ chấm sau khi đủ bốn vật liệu khác nhau',()=>{
  assert.equal(rankedSamples(['Cu','Sn','Fe','Zn']),true);
  for(const order of [[],['Cu','Sn','Fe'],['Cu','Sn','Zn','Fe'],['Cu','Cu','Fe','Zn']])
    assert.equal(rankedSamples(order),false);
});

test('Khối Zn thiếu chỉ để thép gỉ sau khi hết dung lượng hữu dụng',()=>{
  const zinc=hull('Zn',true,3.5);
  assert.equal(hullAt(zinc,.4).rust,0);assert.equal(hullAt(zinc,.4).flow,1);
  assert.ok(hullAt(zinc,1).rust>0);assert.equal(hullAt(zinc,1).flow,0);
  assert.equal(hullAt(hull('Cu',true,7),.3).flow,-1);
  assert.equal(hullAt(hull('Zn',false,7),.3).flow,0);
});

test('Ba lượt cùng vết tróc bắt đầu ngày 0 và chỉ thay tiếp xúc kim loại',()=>{
  const rows=[hull(null,false,7.1),hull('Cu',true,7.1),hull('Zn',true,7.1)];
  assert.deepEqual(rows.map(r=>hullAt(r,0).rust),[0,0,0]);
  const [bare,cu,zn]=rows.map(r=>hullAt(r,1));
  assert.ok(cu.rust>bare.rust&&bare.rust>zn.rust);
  assert.equal(zn.rust,0);assert.ok(zn.loss>0);
  assert.deepEqual([bare.flow,cu.flow,zn.flow],[0,-1,1]);
});
