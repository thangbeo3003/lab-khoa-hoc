// Chỉ dùng giao diện cho điều khiển. Đọc dữ liệu để kiểm tra tiến độ.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const out=process.env.HAT_OUT||'../output/hat13-tach',root=process.env.HAT_URL||'http://127.0.0.1:5183/';
fs.mkdirSync(out,{recursive:true});
async function check(browser,w,mode,id,answer){
 const p=await browser.newPage({viewport:{width:w,height:w===640?800:900},reducedMotion:w===640?'reduce':'no-preference'});
 const label=id+'-'+w+'-'+mode,errors=[];
 p.setDefaultTimeout(6000);
 p.on('pageerror',e=>errors.push(e.message));
 const snapshot=async n=>p.screenshot({path:out+'/'+label+'-'+n+'.png'});
 const read=()=>p.evaluate(()=>__lab.shell.state.data.hat13[0]);
 const saved=async()=>{const {day,...rest}=await read();return rest};
 const click=async sel=>{await p.locator(sel).click();await p.waitForTimeout(200)};
 const ready=()=>p.waitForFunction(()=>window.__lab&&document.querySelector('.dong-dk:not([hidden])')&&!document.querySelector('.dong-text').innerText.includes('Đang mở'));
 const nav=async n=>{if(!await p.locator('.mx-part-btn').nth(n).isVisible())await click('.mx-tgl');await p.locator('.mx-part-btn').nth(n).click();await p.waitForTimeout(280)};
 try{
  await p.goto(root+'index.html?bai=CHEM'+id+'&mode='+mode+'&buoc=1');await ready();
  const verify=async m=>{
    const cv=p.locator('.dong-cv');
    if(m==='3d')assert.equal(await cv.getAttribute('data-mode'),'3d');
    assert.ok(await p.locator('.hat13 .mau').isHidden());
    assert.ok(await p.evaluate(async()=>!(await __kiemHat({fps:false})).some(x=>x.dat===false)));
  };
  await verify(mode);
  const init=await saved();assert.equal(init.dau,undefined);
  await click('.dong-dk .phat');await p.waitForTimeout(360);await click('.dong-dk .phat');
  assert.ok((await read()).day.t>0);
  await click('.dong-hang button:nth-child(2):is([aria-pressed])');
  assert.equal((await read()).day.t,.30);
  await snapshot('vo');
  await click('.dong-hang button[aria-pressed]:nth-child(3)');await snapshot('cuoi');
  await click('.dong-hang button[aria-pressed]:nth-child(2)');
  await p.locator('.hat13 .ve').press('ArrowRight');
  assert.ok((await read()).day.yaw>0);await click('.dong-hang:nth-child(2) button:nth-child(3)');
  assert.equal((await read()).day.yaw,0);
  await click('.lk-zm [aria-label="Phóng to"]');
  assert.equal(await p.locator('.lk-zm-pct').innerText(),'135%');await click('.lk-zm-pct');
  const target=mode==='2d'?'3d':'2d';
  await p.locator('.lk-modes').getByText(target.toUpperCase(),{exact:true}).click();await p.waitForURL('**/*mode='+target+'*');await ready();
  assert.equal((await read()).day.t,.30);
  await verify(target);await p.locator('.dong-dk input').press('End');await p.waitForTimeout(220);assert.equal((await read()).day.t,.59);
  assert.deepEqual(await saved(),init);await snapshot('soi');
  await click('.dong-next');assert.ok(await p.locator('.dong-cho-doan .mx-run-opts').isVisible());
  await p.locator('.mx-run-opts [role=radio]').nth(answer).click();
  await p.waitForSelector('.hat13 .dong-back:visible');await p.waitForTimeout(600);
  assert.equal((await read()).dau,answer);assert.ok(!(await read()).xong);await snapshot('mang');
  await p.locator('.hat13 .tua').press('End');await p.waitForTimeout(250);
  if(id==='10-29')for(const el of ['Na','Cl']){
    await p.locator('.hat13 .mau').getByText(el,{exact:true}).click();
    await p.waitForFunction(()=>document.querySelector('.hat13 .tua').value==='0');
    await p.locator('.hat13 .tua').press('End');await p.waitForTimeout(180);
  }
  await click('.mx-run-main');assert.ok((await read()).xong);
  const before=await saved();await click('.dong-back');await ready();
  await click('.dong-next');assert.deepEqual(await saved(),before);
  await nav(2);await p.waitForFunction(()=>__lab.shell.currentMixScene()==='2.0');
  await p.waitForSelector('.dong-back:visible');await click('.dong-back');await ready();
  await click('.dong-hang button[aria-pressed]:nth-child(2)');await snapshot('giai');
  await click('.dong-next');await nav(0);
  assert.deepEqual(await saved(),before);
  await click('.mx-run [aria-label="Đặt lại màn này"]');await ready();
  assert.equal((await read()).dau,undefined);assert.equal((await read()).day.t,0);
  await p.locator('.mx-run-opts [role=radio]').first().click();await p.waitForSelector('.dong-back:visible');
  assert.equal((await read()).dau,0);assert.equal((await read()).day.t,0);
  assert.deepEqual(errors,[]);console.log(label,'OK');
 }catch(e){console.error(label,e.message.slice(0,320),errors);process.exitCode=1;await snapshot('error')}
 finally{await p.close()}
}
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
 for(const [id,answer] of Object.entries({'12-31':1,'10-01':1,'10-29':0,'10-16':0,'12-26':1,'12-27':0})){
  if(process.env.IDS&&!process.env.IDS.includes(id))continue;
  for(const w of (process.env.W||'1440,640').split(','))await Promise.all(['2d','3d'].map(mode=>check(b,+w,mode,id,answer)));
 }
}
finally{await b.close()}})()
