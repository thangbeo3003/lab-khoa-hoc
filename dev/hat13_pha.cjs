// Mỗi ca chạy ở trang riêng. Không sửa tệp bài học.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.HAT_OUT||'../output/hat13',root=process.env.HAT_URL||'http://127.0.0.1:5183/';
fs.mkdirSync(dir,{recursive:true});
const link=(id,mode='2d',step=2)=>root+'index.html?bai=CHEM'+id+'&mode='+mode+'&buoc='+step;
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 const run=async(name,act)=>{
  const p=await b.newPage({viewport:{width:1440,height:900}});p.setDefaultTimeout(7500);
  const go=async(...a)=>{await p.goto(link(...a),{waitUntil:'domcontentloaded'});await p.waitForSelector('.hat13 .ve canvas');await p.waitForTimeout(320)};
  try{await act(p,go);console.log('OK',name)}
  catch(e){console.error(name,e.message.slice(0,200));process.exitCode=1}
  finally{await p.close()}
 };
 try{
  await run('H4 · hiện kết luận sớm',async(p,go)=>{
   await go('12-31');
   const check=()=>p.evaluate(async()=>(await __kiemHat({fps:false})).find(x=>x.ma==='H4').dat);
   assert.equal(await check(),true);
   await p.screenshot({path:dir+'/H4-truoc.png'});
   await p.evaluate(async()=>{
    const {bai}=await import('/src/lessons/h12_mang_kim_loai/du_lieu_hat.js');
    const el=document.createElement('p');el.className='h13-note ok';el.innerText='Kết quả · '+bai.ds[1].chot;
    document.querySelector('.lk-q').after(el);
   });
   await p.screenshot({path:dir+'/H4-sau.png'});assert.equal(await check(),false);
  });
  for(const mode of ['2d','3d'])await run('H19 · ảnh chậm + kiểm lại sau khi tải '+mode,async(p,go)=>{
   let release;const waiting=new Promise(ok=>release=ok);
   await p.route('**/assets/flat/vat_day_dong.webp',async r=>{await waiting;await r.continue()});
   await go('12-31',mode);assert.equal(await p.locator('.vat img').evaluate(x=>x.naturalWidth),0);
   assert.equal(await p.locator('.legend b').first().innerText(),'Fe');
   await p.screenshot({path:dir+'/cham-'+mode+'.png'});
   release();await p.waitForFunction(()=>document.querySelector('.vat img').naturalWidth>0);
   await p.waitForTimeout(1500);
   assert.equal(await p.evaluate(async()=>(await __kiemHat({fps:false})).filter(x=>x.dat===false).length),0);
  });
  for(const id of ['12-14','12-22'])await run('Chuỗi '+id,async(p,go)=>{
   await go(id,'3d',3);
   assert.ok(await p.locator('.hat13 .phat').isDisabled());
   await p.evaluate(async id=>{
    const {bai}=await import('/src/lessons/'+(id==='12-14'?'h12_saccharose':'h12_dien_di')+'/du_lieu_hat.js');
    const {shell,lesson}=__lab,act=(i,k)=>lesson.lab.act('hat',i,k);
    const finish=i=>{
     shell.go(i,true);const m=bai.ds[i];act('doan',m.dung);
     for(let k=0;k<m.mau.length;k++){act('mau',k);const range=document.querySelector('.hat13 .tua');range.value=1000;range.dispatchEvent(new Event('input'))}
     act('kiem');if(!lesson.isDone(i))throw Error('Chưa xong '+i);
    };
    finish(1);finish(2);shell.go(1,true);act('mau',0);
    if(lesson.isDone(2))throw Error('Bước sau giữ điểm cũ');
   },id);
   await go('10-01','2d',2);assert.equal(await p.evaluate(()=>__lab.shell.state.data.hat13[1]?.dau),undefined);
  });
 }finally{await b.close()}
})();
