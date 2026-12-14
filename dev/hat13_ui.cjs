// Lượt thao tác qua giao diện. Chạy riêng một trang khi đo nhịp.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const ids=["12-31","12-39","10-01","10-29","10-15","11-26","12-50","10-16","12-26","12-27","11-13","12-14","12-22"];
const root=process.env.HAT_URL||'http://127.0.0.1:5183/',out=process.env.HAT_OUT||'../output/hat13';
fs.mkdirSync(out,{recursive:true});
async function run(b,id){
 const r={id,loi:[]},p=await b.newPage({viewport:{width:850,height:900}});
 p.setDefaultTimeout(8000);p.on('pageerror',e=>r.loi.push(e.message));
 const read=()=>p.evaluate(()=>__lab.shell.state.data.hat13[1]);
 const seek=async k=>{await p.locator('.hat13 .tua:visible').press(k);await p.waitForTimeout(160)};
 const check=async other=>p.evaluate(async other=>{
  const a=await __kiemHat({fps:false,...other});
  return {mauKhac:window.__mauHatCuoi,vungKhac:window.__bonVungCuoi,fail:a.filter(x=>x.dat===false).map(x=>[x.ma,x.chiTiet]),na:a.loi};
 },other);
 try{
  await p.goto(root+'index.html?bai=CHEM'+id+'&mode=2d&buoc=2');
  await p.waitForSelector('.hat13 .ve canvas');await p.waitForTimeout(280);
  assert.equal((await read()).dau,undefined);
  await p.locator('.mx-run-opts [role=radio]').first().click();
  await p.locator('.hat13 .phat:visible').click();
  await p.waitForTimeout(360);await p.locator('.hat13 .phat:visible').click();
  const st=await read();assert.ok(st.t>0&&st.t<1);
  await p.locator('.hat13 .ve').press('ArrowLeft');
  const one=await read();assert.notEqual(one.yaw,0);
  const a=await check();
  await p.locator('.lk-modes').getByText('3D',{exact:true}).click();
  await p.waitForURL(/mode=3d/);await p.waitForSelector('.hat13 .ve canvas');await p.waitForTimeout(400);
  const two=await read();
  for(const k of ['dau','doan','t','yaw'])assert.equal(two[k],one[k],k);
  const m=await check(a);r.duLieu=true;r.soSanh=[...a.fail,...m.fail];r.thieu=[...a.na,...m.na];
  await p.screenshot({path:out+'/'+id+'-850-ui.png'});
  if(r.thieu.some(e=>e.ma==='H10')){
   r.doLai=[];
   for(const step of ['ArrowDown','ArrowRight','ArrowDown','ArrowDown','ArrowRight','ArrowDown','ArrowRight','ArrowRight']){
    await p.locator('.hat13 .ve').press(step);await p.waitForTimeout(120);
    const next=await check(),{yaw,pitch,t}=await read();
    assert.equal(t,one.t);
    r.doLai.push({yaw,pitch,t,na:next.na,mau:next.mauKhac});
    r.soSanh.push(...next.fail);
    if(!next.na.length)break;
   }
   assert.equal(r.doLai.at(-1).na.length,0,'Chưa đủ màu ở góc bổ sung');
  }
  await seek('End');await seek('Home');assert.equal((await read()).t,0);
  await p.locator('.mx-run [aria-label="Đặt lại màn này"]').click();assert.equal((await read()).dau,undefined);
  await p.locator('.mx-tgl').click();await p.locator('.mx-part-btn').filter({hasText:'Giải thích'}).click();
  await p.waitForFunction(()=>__lab.shell.currentMixScene()==='2.0');
  await p.locator('.hat13 .h13-moc:visible button').first().waitFor();
  await p.locator('.hat13 .phat:visible').first().waitFor({state:'hidden'});
  assert.equal(await p.locator('.hat13 .phat:visible').count(),0);
  await p.locator('.mx-run-main').click();
  assert.ok(await p.evaluate(()=>Object.values(__lab.shell.state.data.mix.giai).includes(true)));
  r.giai=true;
 }catch(e){r.loi.push(e.message.slice(0,220));await p.screenshot({path:out+'/'+id+'-ui-err.png'}).catch(()=>{})}
 finally{await p.close()}
 fs.writeFileSync(out+'/'+id+'-ui.json',JSON.stringify(r));console.log(JSON.stringify(r));
 if(r.loi.length||r.soSanh?.length)process.exitCode=1;
}
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{for(const id of ids)if(!process.env.IDS||process.env.IDS.includes(id))await run(b,id)}
finally{await b.close()}})()
