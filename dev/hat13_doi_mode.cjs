// Sau khi có bằng chứng, chuyển 2D → 3D, kiểm tra lại trên khung hẹp và đặt lại.
(async()=>{
const {default:{chromium}}=await import(require.resolve('playwright'));
const fs=await import('node:fs');
const {default:assert}=await import('node:assert/strict');
const root=process.env.HAT_URL||'http://127.0.0.1:5183/',out=process.env.HAT_OUT||'../output/hat13';
const {default:ds}=await import('./hat13_thao_tac.cjs');
fs.mkdirSync(out,{recursive:true});
async function run(b,id){
 const p=await b.newPage({viewport:{width:640,height:800}});
 p.setDefaultTimeout(7000);
 const report={id,errors:[]};
 p.on('pageerror',e=>report.errors.push(e.message));
 try{
  await p.goto(root+'index.html?bai=CHEM'+id+'&mode=2d&buoc=4');
  const opts=p.locator(id==='10-01'?'.li-choices:visible button':'.mx-run-opts:visible [role=radio]');
  await opts.first().click();
  await p.locator('.mx-run-opts:visible').waitFor({state:'hidden'});
  if(id==='10-01'){
    await p.getByRole('button',{name:'Tự chỉnh %'}).click();
    const range=p.getByRole('slider',{name:'Tỉ lệ ⁶Li'});
    for(let i=0;i<26;i++)await range.press('ArrowRight');
  }else{
    for(const k of ds[id]){
      if(typeof k==='number')await p.locator('.h13-moc:visible button').nth(1+2*k).click();
      else await p.locator('.vd-tools button[data-vd="'+k+'"]').click();
    }
  }
  await opts.first().waitFor();
  const signs=await opts.allInnerTexts();
  await p.locator('.lk-modes').getByText('3D',{exact:true}).click();
  await p.waitForURL(/mode=3d/);
  await opts.first().waitFor();
  assert.deepEqual(await opts.allInnerTexts(),signs);
  if(id==='10-01')assert.equal(await p.locator('.h13-tren-san input').inputValue(),'2.6');
  report.choice=signs;
  for(const name of ['Số liệu','Đồ thị']){
   await p.getByText(name,{exact:true}).first().click();
   const panel=p.locator('.h13-so:visible').first();
   await panel.waitFor();
   const label=await panel.innerText();
   assert.doesNotMatch(label,/undefined|NaN/);
   report[name]=label;
  }
  await p.locator('.mx-run [aria-label="Đặt lại màn này"]').click();
  if(id!=='10-01')await p.locator('.mx-run-main').filter({hasText:'Dự đoán'}).waitFor();
  if(id==='10-01'){
    await p.locator('.li-choices').waitFor();
    assert.ok(await p.locator('.hat13 .h13-tren-san input').isDisabled());
  }
  else assert.ok(await p.locator('.vd-tools button').first().isDisabled());
  report.reset=true;
 }catch(e){
   report.errors.push(String(e).slice(0,260));
   await p.screenshot({path:out+'/'+id+'-loi.png'});process.exitCode=1;
 }finally{await p.close()}
 fs.writeFileSync(out+'/'+id+'-doi.json',JSON.stringify(report));
 console.log(id,JSON.stringify(report.errors));
}
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 const jobs=['10-01',...Object.keys(ds)].filter(id=>!process.env.IDS||process.env.IDS.includes(id));
 try{await Promise.all(Array.from({length:2},async()=>{while(jobs.length)await run(b,jobs.shift())}))}
 finally{await b.close()}
})();
