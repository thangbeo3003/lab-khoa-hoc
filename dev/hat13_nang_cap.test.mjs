import {lam} from './hat13_mau.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,readdirSync} from 'node:fs';
import {moi,traLoi,kiem,phanHoi,du} from '../src/kit/hat/bai/giao_an.js';
import {giaiThich,cachXem} from '../src/kit/hat/bai/giai_thich.js';
import {quanSat} from '../src/kit/hat/bai/quan_sat.js';
import {doiSong,doThi} from '../src/kit/hat/bai/doi_song.js';
import {chonCanCu} from '../src/kit/hat/bai/van_dung.js';
import {chieuCanh} from '../src/kit/hat/bai/canh.js';
const ds={};
for(const slug of 'h10_cau_hinh_e h10_sigma_pi h10_lien_ket_h h10_octet h11_nitrogen h11_dong_phan h12_saccharose h12_dien_di h12_polymer h12_cao_su h12_mang_kim_loai h12_hop_kim h12_hinh_hoc_phuc'.split(' ')){
 const url=new URL('../src/lessons/'+slug+'/',import.meta.url);
 const {bai:b}=await import(new URL('du_lieu_hat.js',url));
 const {MIX,steps,meta}=await import(new URL('giao_an.js',url));
 const facts=readFileSync(new URL('facts.md',url),'utf8');
 const id=b.code.slice(4);ds[id]=b;
 test(id+' · đủ màn, dữ liệu, ba góc giải thích và nguồn',()=>{
   assert.equal(steps.length,4);assert.deepEqual(MIX.parts.map(p=>p.scenes.length),[1,2,1,1]);
   assert.ok(existsSync(new URL('../../../assets/flat/vat_'+b.anh+'.webp',url)));
   assert.ok(facts.includes(b.code)&&meta.book.pages);
   assert.equal(cachXem[id].length,3);
   let nhan=new Set();
   for(const gocDoc of [0,1,2]){
    const s={...moi(),gocDoc},c=giaiThich(b,s);
    assert.ok(c.hat.length&&c.chu);nhan.add(c.chu);
    for(const l of c.lien)for(const key of [l.a,l.b])assert.ok(c.hat.some(h=>h.id===key));
    for(const [w,h] of [[420,289],[700,501]])assert.ok(chieuCanh(c,w,h,s).fit.px>0);
   }
   assert.ok(nhan.size>=2);
 });
 test(id+' · theo dõi bằng mã hạt, tua ngược và đổi góc',()=>{
   let co=false;
   for(const [i,m] of b.ds.entries())for(let chon=0;chon<(m.mau?.length||1);chon++){
     for(const t of [0,.18,.5,.76,1,.5,0]){
       const s={...moi(),chon,t,v:m.v0??0,dau:0};
       const c=quanSat(b.code,i,s,b.ve(i,s));
       if(c.theoDoi){
         co=true;
         assert.ok(Number.isFinite(c.theoDoi.giaTri));
         for(const yaw of [-90,0,90,180])assert.equal(chieuCanh(c,437,308,{...s,yaw}).theoDoi.giaTri,c.theoDoi.giaTri);
       }
       for(const h of c.ghim||[])assert.ok([...c.hat,...c.e].some(x=>x.id===h),id+' '+h);
       if(i===3)for(const flat of [false,true]){
          const svg=doiSong(b.code,s,c,flat);
          assert.match(svg,/^<svg/);assert.doesNotMatch(svg,/NaN|undefined|Infinity/);
          assert.ok(!svg.includes(m.chot));
       }
     }
   }
   assert.ok(co);
 });
 test(id+' · không tự chấm, sai dấu hiệu hoặc lí do vẫn chưa đạt',()=>{
   const m=b.ds.at(-1),s={...moi(),v:2.7};
   traLoi(m,s,m.dung);chonCanCu(m,s,'lyDo',0);
   assert.equal(s.lyDo,undefined);
   lam(m,s);s.thu=[0];kiem(m,s);assert.ok(!s.kiem);
   for(const [a,b] of [[1,1],[0,1],[1,0],[0,0]]){
     chonCanCu(m,s,'dauHieu',m.dauHieu.dung^a);chonCanCu(m,s,'lyDo',m.lyDo.dung^b);
     kiem(m,s);assert.equal(s.xong,!a&&!b);assert.equal(phanHoi(m,s).includes(m.chot),!a&&!b);
   }
   assert.equal(s.dau,m.dung);
 });
}
test('Bánh xe · thước và mạch cùng nhịp, phần S tự chọn',()=>{
 const b=ds['12-27'],m=b.ds[3];
 assert.ok(m.them.chon[m.them.dung]==='1,85%');
 const pos=[0,.5,1].map(t=>{const s={...moi(),t,dau:0};return quanSat(b.code,3,s,b.ve(3,s))});
 assert.deepEqual(pos.map(c=>c.theoDoi.chu),['100','72','100']);
 assert.deepEqual(pos[0].hat,pos[2].hat);assert.notDeepEqual(pos[0].hat,pos[1].hat);
 assert.deepEqual(pos[0].lien,pos[1].lien);
 assert.doesNotMatch(doThi(.5),/NaN|undefined/);
});
test('NaCl · tách ion trong nước. Đảo cực · Lys đi về bên phải',()=>{
 const b=ds['10-29'];
 const d0=b.ve(3,{...moi(),t:0}),d1=b.ve(3,{...moi(),t:1});
 assert.ok(d1.hat[1].p[0]>d0.hat[1].p[0]);
 assert.equal(d1.e.length,0);
 assert.ok(ds['12-22'].ve(3,{...moi(),t:1}).dien.ds[1].x<0);
 const d=ds['12-22'].ve(3,{...moi(),t:1,so:{dao:true}}).dien;
 assert.ok(d.doi&&d.ds[1].x>0&&d.ds[2].x<0&&d.ds[0].x===0);
});
test('10-01 · tự lắp chỉ nhận đúng ba mẫu, không đổi Z khi ion hoá',()=>{
 const lap=ds['10-01'].ds[1].lap;
 assert.deepEqual([[3,3,3],[3,4,3],[3,4,2],[4,4,3],[3,2,2]].map(lap),[0,1,2,-1,-1]);
});
test('12-31 · láng giềng đúng khoảng cách, phân biệt với phần thuộc ô',()=>{
 const b=ds['12-31'],m=b.ds[1];
 for(const [chon,n] of [8,12,12].entries()){
   const s={...moi(),chon,dau:0};
   m.tac(s);assert.equal(s.v,1);
   m.tac(s);
   const c=b.ve(1,s);
   assert.equal(c.hat[0].id,'tam');assert.equal(c.hat.length,n+1);
   for(const h of c.hat.slice(1))assert.ok(Math.abs(Math.hypot(...h.p)-2.2)<1e-7);
   assert.equal(new Set(c.hat.map(h=>h.p.join())).size,n+1);
   m.tac(s);assert.equal(s.v,0);
   assert.ok(Math.abs(b.ve(1,s).hat.reduce((n,h)=>n+h.phan,0)-[2,4,6][chon])<1e-6);
 }
});
test('12-50 · cạnh hình học không lẫn với liên kết, đổi Cl giữ dự đoán',()=>{
 const b=ds['12-50'];
 assert.deepEqual([0,1,2].map(gocDoc=>giaiThich(b,{...moi(),gocDoc}).canhKhoi.length),[4,6,12]);
 const s={...moi(),dau:0,t:1};b.ds[2].tac(s);
 assert.equal(s.chon,1);assert.equal(s.dau,0);
 assert.equal(b.ve(2,s).goc[0][3],180);
});
test('10-15 · một trục C–H không có thuỳ bên của C≡C',()=>{
 const b=ds['10-15'],s={...moi(),chon:4,t:1,dau:0,xenPhu:true};
 const c=b.ve(1,s);
 for(const j of [0,2])b.ds[1].cham(s,c.hat[j],c);
 assert.equal(quanSat(b.code,1,s,c).theoDoi.giaTri,0);
 assert.equal(quanSat(b.code,1,{...s,dem:['h0','h1']},c).theoDoi.giaTri,4);
});

import {gocHaiHe,lopPi} from '../src/kit/hat/bai/he_pi.js';
import {noiDungBang} from '../src/kit/hat/bai/thong_ke.js';
test('N₂ · xoay tới dọc trục, giữ hai hệ π riêng và đo góc từ mô hình',()=>{
 const b=ds['10-15'],s={...moi(),dau:0};
 for(let f=0;f<=100;f++){
   s.t=f/100;
   const raw=b.ve(2,s);
   const c=chieuCanh(raw,640,380,s);
   assert.equal(gocHaiHe(c),90);
   const px=c.fit.px,project=p=>[320+px*p[0],190-px*p[1]];
   const svg=lopPi(c,project,px,640,380,s);
   assert.doesNotMatch(svg,/90°|NaN/);
   if(f===100){
     const [a,b]=c.hat.map(h=>project(h.p));
     assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])<.01);
     const [p,q]=[1,2].map(k=>c.vung.find(v=>v.he===k).p);
     assert.ok(Math.abs(p[0]*q[0]+p[1]*q[1])<1e-8);
     assert.ok(Math.hypot(...p.slice(0,2))>.7&&Math.hypot(...q.slice(0,2))>.7);
     raw.vung.find(v=>v.he===2).p=[-.79,0,-.79];
     assert.equal(gocHaiHe(raw),45);
   }
 }
});
test('Số liệu và đồ thị · kiểm sai chưa mở đáp án, mỗi phân tử có số σ và π riêng',()=>{
 const b=ds['10-15'];
 for(const [chon,[sig,pi]] of [[2,0],[2,2],[1,2],[5,1],[3,2]].entries()){
   const s={...moi(),dau:0,t:1,chon,kiem:true,xong:true};
   const html=noiDungBang(b,1,s,b.ve(1,s),false,'chart');
   assert.ok(html.includes('Liên kết σ</span><b>'+sig+'</b>'));
   assert.ok(html.includes('Liên kết π</span><b>'+pi+'</b>'));
 }
 for(const code of ['10-15','12-50']){
   const b=ds[code],s={...moi(),dau:0,t:1,kiem:true,xong:false};
   const c=quanSat(b.code,2,s,b.ve(2,s));
   for(const tab of ['data','chart'])assert.doesNotMatch(noiDungBang(b,2,s,c,false,tab),/90°|180°|vuông góc/i);
 }
});

test('Bộ lắp · giữ đủ C–H, đối chiếu bộ que đã chọn và chỉ chốt khi đủ bằng chứng',()=>{
 const b=ds['10-15'],m=b.ds[3];
 const s={...moi(),dau:0,doan:0,thu:[0],dauHieu:m.dauHieu.dung,lyDo:m.lyDo.dung};
 const scene=()=>doiSong(b.code,{...s,daKiem:s.kiem,kiem:s.xong},b.ve(3,s),false);
 for(const t of [0,.5,1,.5]){
   s.t=t;
   assert.equal(b.ve(3,s).lien.length,3);
   assert.match(scene(),/data-vd="giua"/);
   assert.doesNotMatch(scene(),/Thiếu que|Đủ bộ/);
 }
 s.t=1;kiem(m,s);assert.ok(!s.kiem);lam(m,s);
 Object.assign(s,{dauHieu:m.dauHieu.dung,lyDo:m.lyDo.dung});kiem(m,s);assert.ok(!s.xong);
 traLoi(m,s,m.dung);assert.match(scene(),/hoàn chỉnh/);
 assert.ok(phanHoi(m,s).includes(m.ket));
 s.t=.5;assert.match(scene(),/3σ và 2π/);
});

import {cheDo,bieuDien} from '../src/kit/hat/bai/bieu_dien.js';
test('Đổi cách xem sau khi quan sát · giữ mẫu, không sửa dữ liệu gốc, hình nằm trong khung',()=>{
 const lessons=new Set();
 for(const b of Object.values(ds))for(const i of [1,2]){
   const m=b.ds[i];
   for(let chon=0;chon<(m.mau?.length||1);chon++){
     const s={...moi(),chon,v:m.v0??0,t:1};
     assert.deepEqual(cheDo(b.code,i,s),[]);
     s.dau=0;
     const raw=quanSat(b.code,i,s,b.ve(i,s)),copy=structuredClone(raw);
     for(const ten of cheDo(b.code,i,s).slice(1)){
       const c=bieuDien(raw,ten,b.code,s);
       lessons.add(b.code);
       assert.notDeepEqual(c,raw,b.code+ten);
       assert.deepEqual(raw,copy);
       for(const l of c.lien)for(const id of [l.a,l.b])assert.ok(c.hat.some(h=>h.id===id));
       for(const [W,H] of [[368,230],[640,420],[1024,512]])for(const yaw of c.phang?[0]:[0,70,180]){
         const f=chieuCanh(c,W,H,{...s,yaw}),px=f.fit.px;
         for(const h of [...f.hat,...f.e]){
           const scale=px/(1-h.p[2]*2*Math.tan(Math.PI/60)*px/H);
           assert.ok([W,H].every((d,j)=>(Math.abs(h.p[j])+(h.r??.12))*scale<=d/2+.01),b.code+ten);
         }
       }
     }
   }
 }
 assert.equal(lessons.size,13);
});
test('Lewis · số electron chung và riêng của từng mẫu, không cộng thêm chấm vào nét',()=>{
 for(const [code,i,cases] of [['10-15',1,[8,16,10,12,10]],['10-29',2,[2,12,10]]]){
   const b=ds[code];
   for(const [chon,n] of cases.entries()){
     const s={...moi(),chon,t:1,dau:0};
     const c=bieuDien(b.ve(i,s),'Lewis',b.code,s);
     assert.equal(c.e.length+2*c.lien.reduce((v,l)=>v+({don:1,doi:2,ba:3})[l.kieu],0),n);
   }
 }
});
test('PE · mỗi mắt xích được phóng có hai C, bốn H, không mang theo C của mắt xích khác',()=>{
 const b=ds['12-26'];
 for(const v of [0,1,2,3]){
   const s={...moi(),v,t:1,dau:0},c=bieuDien(b.ve(1,s),'Mắt xích',b.code,s);
   assert.equal(c.hat.length,6);assert.equal(c.hat.filter(h=>h.el==='C').length,2);
   assert.equal(c.lien.length,5);
 }
});
test('10-16 · không tính halogen thay alkane, so đúng nhiệt độ âm theo cùng thang',()=>{
 const b=ds['10-16'],m=b.ds[2],s={...moi(),dau:0,thu:[0,5],t:1};
 assert.ok(!du(m,s));
 s.thu.push(4);assert.ok(du(m,s));
 const html=noiDungBang(b,2,s,b.ve(2,s),false,'chart');
 assert.match(html,/-161,5 °C/);assert.match(html,/36,1 °C/);
 assert.doesNotMatch(html,/F₂|width:-/);
 assert.ok(b.ds[1].soi[0]>b.ds[1].soi[1]);
});
test('12-27 · mạch phải trượt sau khi gắn cầu, thêm cầu làm giảm độ lệch',()=>{
 const b=ds['12-27'];
 const lech=[0,1,2].map(chon=>{
   const s={...moi(),dau:1,chon,t:1};
   const c=b.ve(1,s),d=b.ve(1,{...s,t:.45});
   assert.equal(d.theoDoi,undefined);
   assert.ok(c.hat[13].p[1]>d.hat[13].p[1]);
   return c.theoDoi.giaTri;
 });
 assert.ok(lech[0]>lech[1]&&lech[1]>lech[2]);
});

import {noiCanh,chonGoc,thuocGoc} from '../src/kit/hat/bai/chuyen_canh.js';
import {doiChieu} from '../src/kit/hat/bai/doi_chieu.js';
test('13 bài · chuyển cảnh thuận nghịch, không đổi mã hạt, dữ liệu và bằng chứng',()=>{
 for(const b of Object.values(ds)){
   assert.equal(doiChieu[b.code.slice(4)].length,3);
   for(const i of [1,2])for(let chon=0;chon<(b.ds[i].mau?.length||1);chon++){
     const s={...moi(),t:1,dau:0,chon,v:b.ds[i].v0??0},raw=quanSat(b.code,i,s,b.ve(i,s));
     const before=structuredClone(raw),views=cheDo(b.code,i,s);
     const project=k=>chieuCanh(bieuDien(raw,k,b.code,s),490,357,s);
     let a=project('');
     for(const name of [...views.slice(1),'']){
       const target=project(name);
       assert.equal(noiCanh(a,target,0),a);
       assert.equal(noiCanh(a,target,1),target);
       for(const t of [.1,.31,.5,.7,.9]){
         const c=noiCanh(a,target,t);
         for(const h of c.hat){
           assert.ok(h.p.every(Number.isFinite)&&h.r>0);
           assert.ok(raw.hat.some(o=>o.id===h.id&&o.el===h.el));
         }
         for(const l of c.lien)for(const id of [l.a,l.b])assert.ok(c.hat.some(h=>h.id===id));
       }
       a=target;
     }
     assert.deepEqual(raw,before);
   }
 }
});
test('12-50 · đo từ toạ độ hai phối tử bất kỳ, bỏ H và chính tâm',()=>{
 const b=ds['12-50'];
 for(const chon of [0,1]){
   const s={...moi(),dau:0,chon,t:1},raw=b.ve(2,s),c=bieuDien(raw,'Đo góc',b.code,s);
   const [a,o,d]=raw.goc[0];
   assert.deepEqual(chonGoc(c,[],o),[]);
   assert.deepEqual(chonGoc(c,[],c.hat.find(h=>h.el==='H').id),[]);
   const ids=chonGoc(c,chonGoc(c,[],a),d);
   thuocGoc(c,ids);assert.equal(c.doGoc.d,chon?180:90);
   assert.deepEqual(chonGoc(c,ids,d),[a]);
   c.hat.find(h=>h.id===d).p=[1,1,0];
   thuocGoc(c,ids);assert.equal(c.doGoc.d,45);
 }
});
test('12-14 · O nối C1 glucose và C2 fructose, hai gốc CH₂OH tương ứng ở phía đối và cùng phía O',()=>{
 const b=ds['12-14'],c=b.ve(0,moi());
 const z=id=>c.hat.find(h=>h.id===id).p[2];
 const ben=id=>c.lien.find(l=>l.a===id&&/^h/.test(l.b)).b;
 assert.deepEqual(c.lien.filter(l=>[l.a,l.b].includes('og')).flatMap(l=>[l.a,l.b]).filter(k=>k!=='og'),['G0','F0']);
 assert.ok(z('og')*z(ben('G4'))<0&&z('og')*z(ben('F3'))>0);
 assert.ok(z(ben('F0'))<0&&z(ben('G1'))>0&&z(ben('G2'))<0&&z(ben('G3'))>0);
});
test('10-15 · mỗi mốc trên bản in ghim cùng đoạn ở mô hình',()=>{
 const b=ds['10-15'];
 for(const [t,ids] of [[0,['h0','h2']],[.5,['h0','h1']],[1,['h1','h3']]]){
   const s={...moi(),dau:0,t};
   assert.deepEqual(quanSat(b.code,3,s,b.ve(3,s)).ghim,ids);
 }
});
test('11-13 · mẫu nước mưa chỉ theo N trong nitrate, ẩn đúng nhãn của mẫu kia khi tách',()=>{
 const b=ds['11-13'],s={...moi(),dau:0,t:1};
 const c=quanSat(b.code,2,s,b.ve(2,s));
 const n=bieuDien(c,'Ion nitrate',b.code,s);
 assert.equal(n.hat.length,4);assert.equal(n.ghi.length,1);assert.deepEqual(c.ghim,n.ghim);
 assert.equal(n.hat.filter(h=>h.el==='O').length,3);
});
