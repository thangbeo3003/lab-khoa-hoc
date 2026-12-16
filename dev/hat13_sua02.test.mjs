import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync,existsSync,readFileSync} from 'node:fs';
import {giaoAn,moi,danhGia} from '../src/kit/hat/bai/giao_an.js';
import {doiSong} from '../src/kit/hat/bai/doi_song.js';
import {chieu} from '../src/lessons/h12_dien_di/mo_hinh.js';
const files=readdirSync('src/lessons').filter(dir=>dir.startsWith('h')&&dir!=='h10_lien_ket_ion')
  .map(dir=>'src/lessons/'+dir+'/du_lieu_hat.js').filter(existsSync);
const lessons=await Promise.all(files.map(async f=>(await import('../'+f)).bai));
test('Mỗi phần Giải thích mở đầu bằng câu trả lời của bài',()=>{
  assert.equal(lessons.length,13);
  for(const b of lessons){
    const {giai}=giaoAn(b).MIX.parts[2].scenes[0];
    assert.ok(b.traLoiChinh?.trim(),b.code);
    assert.equal(giai.doc[0],b.traLoiChinh,b.code);
  }
});
test('Dấu hai cực trên hình đúng với chiều di chuyển và pH',()=>{
  const b=lessons.find(b=>b.code==='CHEM12-22');
  for(const dao of [false,true])for(const kiemTinh of [false,true]){
    const s={...moi(),t:1,so:{dao,kiemTinh}},c=b.ve(3,s);
    for(const flat of [true,false]){
      const svg=doiSong(b.code,s,c,flat);
      const signs=[...svg.matchAll(/>([+−])<\/text>/g)].map(m=>m[1]);
      assert.deepEqual(signs,dao?['+','−']:['−','+']);
      c.dien.ds.forEach(({x},i)=>{
        const expected=kiemTinh?'+':[null,'−','+'][i];
        if(!expected)assert.equal(Math.abs(x),0);
        else assert.equal(signs[x>0?1:0],expected);
      });
    }
  }
  assert.deepEqual([3,6,10].map(ph=>[0,1,2].map(i=>chieu(i,ph))),[[-1,-1,-1],[0,-1,1],[1,1,1]]);
});
test('Lời nhắc cho học sinh và dấu trừ ở nhiệt độ sinh khi chạy',()=>{
  for(const f of [...files,...readdirSync('src/kit/hat/bai').filter(f=>f.endsWith('.js')).map(f=>'src/kit/hat/bai/'+f)]){
    assert.doesNotMatch(readFileSync(f,'utf8'),/[Mm]áy (kiểm|so|bỏ qua|đo|chấm)|bật máy|đưa máy|thủy|hóa|họa|thùy|Bấm Phát/,f);
  }
  const s={...moi(),t:0,so:{iso:-11.7,but:-.5}};
  const html=doiSong('CHEM11-26',s,{},true);
  for(const label of ['−20 °C','−0,5 °C','−11,7 °C'])assert.ok(html.includes(label),label);
  const m=lessons.find(b=>b.code==='CHEM10-01').ds[3];
  assert.equal(danhGia(m,{dau:m.dung,doan:m.dung,kiem:true,dauHieu:1}).text,'Kết quả quan sát sai');
});
