// Chạy trên Chrome bằng các nút học sinh nhìn thấy, không gọi act hay gán trạng thái.
/* global document, __kiemHat */
(async()=>{
const {default:{chromium}}=await import(require.resolve('playwright'));
const fs=await import('node:fs'),path=await import('node:path');
const {default:assert}=await import('node:assert/strict');
const {default:acts}=await import('./hat13_thao_tac.cjs');
const slugs={};
for(const folder of fs.readdirSync('src/lessons')){
 const p=path.join('src/lessons',folder,'du_lieu_hat.js');
 if(!fs.existsSync(p))continue;
 const id=fs.readFileSync(p,'utf8').match(/CHEM(\d\d-\d\d)/)?.[1];
 if(id)slugs[id]=folder;
}
const out=process.env.HAT_OUT||'../output/hat13-vd',root=process.env.HAT_URL||'http://127.0.0.1:5183/';
fs.mkdirSync(out,{recursive:true});
async function run(browser,id,mode){
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 const report={id,mode,errors:[],actions:[]},file=path.join(out,id+'-'+mode);
 page.setDefaultTimeout(5500);page.on('pageerror',e=>report.errors.push(e.message));
 const snapshot=async tag=>{
   await page.waitForTimeout(320);
   await page.screenshot({path:file+'-'+tag+'.png'});
 };
 try{
   await page.goto(root+'index.html?bai=CHEM'+id+'&mode='+mode+'&buoc=4');
   const li=id==='10-01';
   const opts=page.locator(li?'.li-choices:visible button':'.mx-run-opts:visible [role=radio]'),main=page.locator(li?'.li-choices':'.mx-run-main');
   await opts.first().waitFor();
   const [prediction,mark,why]=await page.evaluate(async slug=>{
     const {bai}=await import('/src/lessons/'+slug+'/du_lieu_hat.js');
     const m=bai.ds.at(-1);return [m.dung,m.dauHieu.dung,m.lyDo.dung];
   },slugs[id]);
   const pick=async i=>{if(li){const prev=await page.locator('.hat13').getAttribute('data-li');await opts.nth(i).click();await page.waitForFunction(x=>document.querySelector('.hat13').dataset.li!==x,prev);report.actions.push('chọn '+i);return}const before=await main.innerText();await opts.nth(i).click();await page.waitForFunction(v=>document.querySelector('.mx-run-main').innerText!==v,before);report.actions.push('chọn '+i)};
   const dungTu=async()=>assert.doesNotMatch(await page.locator('body').innerText(),/máy kiểm/i);
   await dungTu();
   await snapshot('dau');
   if(id==='10-01'){
     const choice=page.locator('.li-choices button');
     await page.locator('[data-vd=loA]').click();
     assert.ok(await choice.first().evaluate(b=>b===document.activeElement));
     assert.equal(await page.locator('.li-kim').count(),0);
     await choice.nth(1-prediction).click();
     await page.locator('.li-kim[data-lo=A]').waitFor();
     report.actions.push('dự đoán dưới hình, đo A');
   }else await pick((prediction+1)%await opts.count());
   const moc=page.locator('.h13-moc:visible button');
   const step=async k=>{
     const btn=typeof k==='number'?moc.nth(1+k*2):page.locator('.vd-tools button[data-vd="'+k+'"]');
     report.actions.push(await btn.innerText());await btn.click();
   };
   if(id==='10-01'){
     assert.equal(await page.locator('.hat13 .tua:visible').count(),0);
     if(mode==='3d')await page.locator('.vd-solid:visible canvas').waitFor();
     const input=page.getByRole('slider',{name:'Tỉ lệ ⁶Li',exact:true});
     await page.getByRole('button',{name:'Tự chỉnh %'}).click();
     await page.getByRole('button',{name:'Tăng tỉ lệ ⁶Li'}).click();
     assert.equal(await input.inputValue(),'0.1');
     const read=async(lo,mass)=>{
       await page.locator('.li-kim[data-lo='+lo+']').waitFor();
       await page.locator('.h13-thuc text[y="352"]').filter({hasText:mass}).waitFor();
       assert.equal(await page.locator('.h13-thuc text[y="352"]').textContent(),mass);
       return Number(await page.locator('.li-kim').getAttribute('data-goc'));
     };
     assert.ok(await read('B','7,015 u')>0);
     await page.locator('[data-vd=loA]').click();
     assert.ok(await read('A','6,940 u')<0);
     assert.equal(await input.inputValue(),'0.1');
     await page.locator('[data-vd=loB]').click();
     await read('B','7,015 u');
     const box=await page.locator('[data-vd=loB]').boundingBox();
     const width=await page.locator('.h13-thuc').evaluate(el=>el.clientWidth);
     const x=box.x+box.width/2,y=box.y+box.height/2;
     await page.mouse.move(x,y);await page.mouse.down();
     await page.mouse.move(x+width*2.5/20,y,{steps:15});await page.mouse.up();
     assert.equal(await input.inputValue(),'2.6');
     assert.ok(Math.abs(await read('B','6,990 u'))<1);
     report.actions.push('đổi A/B, kéo lọ B đến 2,6%');
     await snapshot('giua');
     await input.press('End');await page.waitForFunction(()=>document.querySelector('.mx-run-opts').hidden);
     await input.press('Home');for(let n=0;n<27;n++)await input.press('ArrowRight');
   }else{
     if(id==='10-15'){
       assert.equal(await page.locator('.hat13 .tua:visible').count(),0);
       assert.equal(await moc.filter({visible:true}).count(),1);
     }else{
       await step(1);
       assert.equal(await opts.count(),0,'Tua mở dấu hiệu sớm');
       await step(0);
     }
     for(const [i,k] of acts[id].entries()){
       if(id==='10-15'&&mode==='3d'&&typeof k==='string'){
         await page.locator('.h13-thuc g[data-vd="'+k+'"]').first().click();
         report.actions.push('khe '+k);
       }else await step(k);
       if(i===Math.floor((acts[id].length-1)/2))await snapshot('giua');
     }
     if(mode==='3d'&&['10-15','10-29','11-26','12-14','12-26','12-31','12-39','12-50'].includes(id))
       await page.locator('.vd-solid:visible canvas').waitFor();
   }
   await opts.first().waitFor();
   await moc.first().click();
   await page.locator('.h13-thuc').waitFor({state:'hidden'});
   await snapshot('hat');
   await moc.first().click();
   await page.locator('.h13-thuc').waitFor();
   await pick(mark);await pick(why);
   await dungTu();
   if(li)await opts.filter({hasText:'Xác nhận lựa chọn'}).click();else await main.filter({hasText:'Xác nhận lựa chọn'}).click();
   await page.locator('.mx-run').filter({hasText:'Dự đoán sai'}).waitFor();
   await pick(prediction);
   await page.locator('.mx-run').filter({hasText:'Đã sửa đúng'}).waitFor();
   await dungTu();
   await snapshot('xong');
   if(id==='10-01'){
     await page.reload();
     await page.locator('.doc').filter({hasText:'Đã khôi phục nhãn lô B'}).waitFor();
     assert.equal(await page.locator('.h13-tren-san input').inputValue(),'2.7');
     await page.locator('.mx-run [aria-label="Đặt lại màn này"]').click();
     await page.locator('[data-li=doan]').waitFor();
     assert.equal(await page.locator('.mx-run-opts:visible,.mx-viec:visible').count(),0);
     await pick(prediction);
     const trial=async (text,mass)=>{
       await opts.filter({hasText:text}).click();
       await page.locator('.h13-thuc text[y="352"]').filter({hasText:mass}).waitFor();
     };
     await trial('1,0%','7,006 u');
     assert.match(await page.locator('.doc').innerText(),/nặng/);
     await trial('5,0%','6,966 u');
     assert.match(await page.locator('.doc').innerText(),/nhẹ/);
     await trial('2,6%','6,990 u');
     await page.locator('[data-li=lyDo]').waitFor();
     await pick(1-why);await pick(0);
     await page.locator('.mx-run').filter({hasText:'Lý do sai'}).waitFor();
     await pick(why);
     await page.locator('[data-li=xong]').waitFor();
     assert.equal(await page.locator('.h13-tren-san input').inputValue(),'2.6');
     report.actions.push('mở lại, thử ba nhãn, sửa riêng lý do, giữ nhãn đúng');
   }
   const qa=await page.evaluate(async()=> (await __kiemHat({fps:false})).filter(x=>x.dat===false).map(x=>[x.ma,x.chiTiet]));
   assert.deepEqual(qa,[]);
 }catch(e){report.errors.push(String(e).slice(0,350));await snapshot('loi').catch(()=>{})}
 finally{await page.close()}
 if(report.errors.length)process.exitCode=1;
 fs.writeFileSync(file+'.json',JSON.stringify(report));console.log(id,mode,JSON.stringify(report.errors));
}
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 const jobs=['10-01',...Object.keys(acts)].filter(id=>!process.env.IDS||process.env.IDS.includes(id))
  .flatMap(id=>(process.env.MODE||'2d,3d').split(',').map(mode=>[id,mode]));
 try{await Promise.all(Array.from({length:+process.env.JOBS||2},async()=>{while(jobs.length)await run(browser,...jobs.shift())}))}
 finally{await browser.close()}
})();
