// Mạch bài của 13 bài hạt: mỗi màn có "vì sao làm", "em thấy", "vậy".
// Chạy: node --test dev/hat13_mach.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {MACH,machMan,emThay,soDo,thuocDo} from '../src/kit/hat/bai/mach_bai.js';
import {moi} from '../src/kit/hat/bai/giao_an.js';
import {nhietDo} from '../src/kit/hat/bai/thuc_hanh.js';

const BAI=['h10_cau_hinh_e','h10_octet','h10_sigma_pi','h10_lien_ket_h','h11_nitrogen','h11_dong_phan','h12_saccharose',
  'h12_dien_di','h12_polymer','h12_cao_su','h12_mang_kim_loai','h12_hop_kim','h12_hinh_hoc_phuc'];
const ds=await Promise.all(BAI.map(async id=>({id,b:(await import('../src/lessons/'+id+'/du_lieu_hat.js')).bai})));
const dong=v=>Array.isArray(v)?v:[v];
/* Số có từ hai chữ số hoặc có phần thập phân. Số đếm một chữ số đọc được ngay trên hình. */
const cacSo=s=>s.match(/\d+,\d+|\d{2,}/g)||[];

test('M1 đủ 13 bài, mỗi màn một mục, mục nào cũng nói vì sao làm',()=>{
  assert.equal(Object.keys(MACH).length,13);
  for(const {b} of ds){
    assert.equal(MACH[b.code]?.length,b.ds.length,b.code);
    b.ds.forEach((m,j)=>{
      const vi=machMan(b,j).vi;
      assert.match(vi,/^Để .+\.$/,b.code+' màn '+j);
      assert.ok(vi.length<=110,b.code+' màn '+j+' vi dài '+vi.length);
    });
  }
});

test('M2 màn quan sát có "em thấy" cho từng mẫu và một câu "vậy"; màn Vận dụng dùng câu kết sẵn có',()=>{
  for(const {b} of ds)b.ds.forEach((m,j)=>{
    const mb=machMan(b,j),o=b.code+' màn '+j;
    if(j===b.ds.length-1){
      assert.ok(!mb.thay&&!mb.vay&&m.ket,o+' Vận dụng');
      return;
    }
    assert.match(mb.vay,/\.$/,o);
    assert.ok(mb.vay.length<=150,o+' vay dài '+mb.vay.length);
    assert.doesNotMatch(mb.vay,/mô hình|minh hoạ|sơ đồ|máy/i,o+' vay lẫn lời chú');
    assert.notEqual(mb.vay,m.chot,o);
    if(m.mau)assert.equal(mb.thay.length,m.mau.length,o+' thiếu dòng cho mẫu');
    else assert.equal(typeof mb.thay,'string',o);
    if(!m.hd&&!m.quanSat)assert.ok(mb.nhin,o+' chưa có cách làm');
  });
});

test('M3 số trong "em thấy" và "vậy" đều có trên hình hoặc trong dữ liệu bài',()=>{
  for(const {id,b} of ds){
    const facts=readFileSync(new URL('../src/lessons/'+id+'/facts.md',import.meta.url),'utf8');
    b.ds.slice(0,-1).forEach((m,j)=>{
      const mb=machMan(b,j);
      const nhan=(m.mau||[0]).flatMap((_,k)=>[0,1].flatMap(t=>[false,true].map(kiem=>{
        const s={...moi(),t,chon:k,dau:0,thu:[k],kiem,xong:kiem};
        if(m.v0!=null)s.v=m.v0;
        const c=b.ve(j,s),d=c.theoDoi;
        return (c.chu||'')+' '+(d?d.chu+' '+d.chuMoc:'');
      })));
      const nguon=[...nhan,m.q,m.chot,m.hd,m.quanSat,m.goi,...(m.mau||[]),...(m.soi||[]).map(nhietDo),facts].join(' ');
      for(const cau of [...dong(mb.thay),mb.vay])for(const so of cacSo(cau))
        assert.ok(nguon.includes(so),b.code+' màn '+j+': số '+so+' trong “'+cau+'” không có nguồn');
    });
  }
});

test('M4 mẫu đã thử ở lại, mẫu chưa thử chưa hiện, đáp án tự đếm chỉ hiện sau khi kiểm đúng',()=>{
  const b=ds.find(x=>x.b.code==='CHEM10-16').b;
  assert.deepEqual(emThay(b,1,moi()),[]);                                   /* chưa dự đoán */
  assert.deepEqual(emThay(b,1,{...moi(),dau:0}),[]);                        /* chưa thử mẫu nào */
  assert.equal(emThay(b,1,{...moi(),dau:0,thu:[0]}).length,1);
  const hai=emThay(b,1,{...moi(),dau:0,chon:0,thu:[1,0]});
  assert.deepEqual(hai.map(x=>x.ten),['H₂O','H₂S']);                        /* H₂O còn đó sau khi sang H₂S */
  assert.match(hai[0].chu,/100 °C/);assert.match(hai[1].chu,/−60,3 °C/);
  assert.equal(emThay(b,3,{...moi(),dau:0,thu:[0]}).length,0);              /* Vận dụng: hình tình huống đã có số */
  const kl=ds.find(x=>x.b.code==='CHEM12-31').b;
  assert.equal(emThay(kl,1,{...moi(),dau:0,thu:[0,1,2]}).length,0);
  assert.equal(emThay(kl,1,{...moi(),dau:0,thu:[0,1,2],xong:true}).length,3);
  const sp=ds.find(x=>x.b.code==='CHEM10-15').b;
  assert.equal(typeof sp.ds[1].dung,'function');
  assert.deepEqual(emThay(sp,1,{...moi(),dau:0,chon:2,thu:[0,2],xong:true}).map(x=>x.ten),['N₂']);
  for(const {b} of ds)b.ds.forEach((m,j)=>{
    if(typeof m.dung==='function')assert.ok(machMan(b,j).sauKiem,b.code+' màn '+j+' chấm từng mẫu phải ẩn tới khi kiểm');
  });
});

test('M5 thước số đo: đủ số cho từng mẫu, số trên thước trùng số trong lời "em thấy", cột dài theo đúng thứ tự',()=>{
  let dem=0;
  for(const {b} of ds)b.ds.forEach((m,j)=>{
    const mb=machMan(b,j),o=b.code+' màn '+j;
    if(mb.truocSau!==undefined)assert.ok(mb.truocSau===false||Array.isArray(mb.truocSau)&&mb.truocSau.length===2&&!Array.isArray(mb.thay),o+' truocSau');
    if(!mb.do)return;
    dem++;
    assert.ok(Array.isArray(mb.thay)&&mb.do.so.length===m.mau.length,o+' thiếu số đo');
    const t=thuocDo(mb.do);
    mb.do.so.forEach((v,k)=>{
      assert.ok(mb.thay[k].includes(soDo(v,mb.do.dv)),o+' mẫu '+k+': “'+soDo(v,mb.do.dv)+'” không có trong “'+mb.thay[k]+'”');
      assert.ok(t.phan(k)>=6&&t.phan(k)<=100,o);
      mb.do.so.forEach((w,n)=>{if(v<w)assert.ok(t.phan(k)<t.phan(n),o+' cột không theo thứ tự số')});
    });
  });
  assert.ok(dem>=8);
  assert.equal(soDo(-60.3,' °C'),'−60,3 °C');
  assert.equal(emThay(ds.find(x=>x.b.code==='CHEM10-16').b,1,{...moi(),dau:0,thu:[1,0]})[0].k,0);
});

