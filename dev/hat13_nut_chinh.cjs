// Bấm trên giao diện thật, gồm cả nhánh dừng hoạt cảnh trước mốc cần quan sát.
/* global window, document, innerWidth */
(async()=>{
const {default:{chromium}}=await import(require.resolve('playwright'));
const {default:assert}=await import('node:assert/strict');
const fs=await import('node:fs');
const paths={
 '10-01':[], '10-15':['H–C','C–H','C≡C','C≡C','C≡C'],
 '10-16':['Đánh dấu vùng nước','Mặt hồ','Đánh dấu vùng băng'],
 '10-29':['Thả muối','Khuấy','Dung dịch','Đọc mẫu'],
 '11-13':['Đặt ống đo','Tổng lượng','Đọc ống','Lấy phiếu nitrate'],
 '11-26':['Tăng nhiệt','Ghi bình có bọt','Hai mẫu sôi','Ghi butane'],
 '12-14':['Thuỷ phân','Lấy mẫu','Cuối mẻ','Dừng mẻ'],
 '12-22':['Đảo cực','Đọc bản','Đánh dấu Lys'],
 '12-26':['Cuộn A','Cuộn B','Gắn phiếu'],
 '12-27':['Chạm','Ghim số đo','Rời','Ghim số đo'],
 '12-31':['Đóng mạch','Ghi chiều electron','Đảo nguồn','Ghi chiều electron'],
 '12-39':['Ép hai mẫu','Nhấc lên','Đo vết lõm'],
 '12-50':['Xoay thẻ bên phải','Góc nhìn sau khi xoay','Đo bên trái','Đo bên phải','Đổi nhãn']
};
const root=process.env.HAT_URL||'http://127.0.0.1:5183/';
const out=process.env.HAT_OUT;
if(out)fs.mkdirSync(out,{recursive:true});
const slugs={};
for(const dir of fs.readdirSync('src/lessons')){
 const name='src/lessons/'+dir+'/du_lieu_hat.js';
 if(fs.existsSync(name))slugs[fs.readFileSync(name,'utf8').match(/CHEM(\d\d-\d\d)/)?.[1]]=dir;
}
async function run(b,id,mode,width){
 const p=await b.newPage({viewport:{width,height:width===850?780:900}});
 p.setDefaultTimeout(4500);
 const errors=[],job=[id,mode,width].join('-'),url=root+'index.html?bai=CHEM'+id+'&mode='+mode;
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
 const at=s=>p.locator(s),main=at('.mx-run-main'),scene=at('.h13-thuc');
 const shot=async name=>{if(out)await p.screenshot({path:out+'/'+job+'-'+name+'.png'})};
 const fit=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Tràn ngang');
 const wait=ms=>p.waitForTimeout(ms);
 const qa=async()=>p.evaluate(async()=> (await window.__kiemHat({fps:false})).map(({ma,dat})=>[ma,dat]));
 const state=()=>p.evaluate(()=>{const s=window.__lab.shell.state.data.hat13[3];return JSON.stringify([s.so,s.t,s.thu])});
 let phase='';
 try{
   for(const part of [1,2,3,4]){
     phase='P'+part;
     await p.goto(url+'&buoc='+part+(part===3?'&man=2.0':''));
     await at('.hat13 .ve canvas').first().waitFor();
     await wait(150);
     await fit();
     if(part===3){
       await at('.mx-gp:visible').first().waitFor();
       assert.equal(new Map(await qa()).get('H9a'),true);
     }
     if(part<3)continue;
   }
   await scene.waitFor();
   assert.equal(await at('.h13-nang:visible').count(),0);
   const [prediction,mark,why]=await p.evaluate(async dir=>{
     const m=(await import('/src/lessons/'+dir+'/du_lieu_hat.js')).bai.ds[3];
     return [m.dung,m.dauHieu.dung,m.lyDo.dung];
   },slugs[id]);
   const toggle=at('.h13-moc:visible button:visible').first();
   if(id==='10-01'){
     assert.doesNotMatch(await at('body').innerText(),/Nếu tỉ lệ hai đồng vị/);
     await shot('dau');
     const choice=at('.li-choices button');
     for(const text of ['Không, cần nhãn khác','2,6%','ít neutron','Xác nhận lựa chọn','So hạt nhân ⁶Li và ⁷Li']){
       phase=text;await choice.filter({hasText:text}).click();
     }
     await scene.waitFor({state:'hidden'});await toggle.click();await scene.waitFor();
   }else{
     const opts=at('.mx-run-opts:visible [role=radio]');
     await opts.nth(prediction).click();
     if(id==='12-22'){
       await p.getByText('Số liệu',{exact:true}).first().click();
       for(const reversed of [false,true]){
         if(reversed)await at('.vd-tools button[data-vd=doi]').click();
         await at('.h13-moc button:visible').last().click();
         await scene.locator('g[data-vd=lys] rect[x="'+(reversed?753:221)+'"]').waitFor({timeout:1500});
         const signs=await scene.locator('g[data-vd=doi] text').allTextContents();
         const x=Number(await scene.locator('g[data-vd=lys] rect').last().getAttribute('x'));
         assert.deepEqual(signs,reversed?['+','−']:['−','+']);
         assert.equal(signs[x>487?1:0],'−');
         assert.notEqual(x,487);
         await at('.h13-so:visible').filter({hasText:'Cực âm bên '+(reversed?'phải':'trái')}).waitFor();
         await shot(reversed?'sau-dao':'truoc-dao');
       }
       await at('.vd-tools button[data-vd=doi]').click();
       await at('.h13-moc button:visible').nth(1).click();
       await p.getByText('Hướng dẫn',{exact:true}).first().click();
     }
     await toggle.click();await scene.waitFor({state:'hidden'});
     phase='Về tình huống';await main.click();await scene.waitFor({timeout:1500});
     if(['10-15','11-26'].includes(id))await shot('nut');
     for(const label of paths[id]){
       phase=label;
       const stop=at('.hat13 .phat:visible').filter({hasText:'Dừng'});
       if(await stop.count())await stop.click();
       await main.filter({hasText:label}).waitFor();
       assert.equal(await main.innerText(),label);
       const before=await state();
       await main.click();
       await p.waitForFunction(prev=>{
         const s=window.__lab.shell.state.data.hat13[3];
         return JSON.stringify([s.so,s.t,s.thu])!==prev;
       },before,{timeout:1500});
       assert.deepEqual(errors,[]);
       await wait(100);
       if(id==='10-16'&&label==='Mặt hồ')await shot('moc');
     }
     if(id==='10-15'){
       assert.equal(await at('.h13-so-que:visible').innerText(),'Đã lắp 3 que σ và 2 que π');
       await shot('da-lap');
     }
     phase='Xác nhận';
     await opts.nth(mark).click();await opts.nth(why).click();
     await main.filter({hasText:'Xác nhận lựa chọn'}).click();
     await at('.mx-run').filter({hasText:'Đúng cả 3 câu'}).waitFor();
   }
   await fit();
   assert.deepEqual((await qa()).filter(([,ok])=>ok===false),[]);
   assert.deepEqual(errors,[]);
   console.log(job,'OK');
 }catch(e){
   process.exitCode=1;console.log(job,phase,'FAIL',e.message.slice(0,220),errors.slice(0,3));
   await shot('loi').catch(()=>{});
 }finally{await p.close()}
}
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 const queue=Object.keys(paths).filter(id=>!process.env.IDS||process.env.IDS.includes(id))
   .flatMap(id=>(process.env.MODE||'2d,3d').split(',').flatMap(mode=>(process.env.WIDTHS||'1440,850').split(',').map(w=>[id,mode,+w])));
 try{await Promise.all(Array.from({length:+process.env.JOBS||2},async()=>{while(queue.length)await run(b,...queue.shift())}))}
 finally{await b.close()}
})();
