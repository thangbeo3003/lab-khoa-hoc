// H10 đọc màu trong bộ đệm WebGL. Hiệu ứng CSS không được thay đổi kết quả.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const root=process.env.HAT_URL||'http://127.0.0.1:5183/';
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  for(const id of ['10-01','10-16','10-29','12-26','12-27','12-31']){
   const p=await browser.newPage({viewport:{width:850,height:900},reducedMotion:'reduce'});
   try{
    await p.goto(root+'index.html?bai=CHEM'+id+'&mode=3d&buoc=1');
    await p.waitForSelector('.dong-dk:visible');
    await p.locator('.mx-run-opts [role=radio]').first().click();
    await p.waitForSelector('.dong-back:visible');
    await p.locator('.hat13 .tua').press('End');
    await p.waitForTimeout(220);
    const checks=await p.evaluate(()=>{
     const view=window.__hat3d,cv=view.canvas;
     return [1,.85,.927].map(scale=>{
       cv.style.transform='scale('+scale+')';
       return {width:cv.getBoundingClientRect().width,colors:view.mauHat()};
     });
    });
    assert.ok(Object.keys(checks[0].colors).length);
    for(const x of checks.slice(1)){
      assert.ok(x.width<checks[0].width);
      assert.deepEqual(x.colors,checks[0].colors);
    }
    console.log(id,'OK',JSON.stringify(checks[0].colors));
   }finally{await p.close()}
  }
 }finally{await browser.close()}
})();
