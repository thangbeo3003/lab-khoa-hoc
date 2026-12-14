// Đo khi chuyển động, mỗi lần một trang Chrome, lưu tách khỏi kiểm bố cục.
const {chromium}=require('playwright'),fs=require('node:fs');
const ids=["12-31","12-39","10-01","10-29","10-15","11-26","12-50","10-16","12-26","12-27","11-13","12-14","12-22"];
const root=process.env.HAT_URL||'http://127.0.0.1:5183/',out=process.env.HAT_OUT||'../output/hat13';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  for(const id of ids)if(!process.env.IDS||process.env.IDS.includes(id)){
   const mode=process.env.MODE||'3d',p=await b.newPage({viewport:{width:1440,height:900}});
   try{
    await p.goto(root+'index.html?bai=CHEM'+id+'&mode='+mode+'&buoc=2');
    await p.waitForSelector('.hat13 .ve canvas');await p.waitForTimeout(500);
    await p.locator('.mx-run-opts [role=radio]').first().click();
    await p.locator('.hat13 .phat:visible').click();await p.waitForTimeout(250);
    const r=await p.evaluate(async()=>{
     const before=__lab.shell.state.data.hat13[1].t;
     const h=(await __kiemHat({fps:true})).find(x=>x.ma==='H8');
     return {before,after:__lab.shell.state.data.hat13[1].t,h};
    });
    console.log(id,mode,JSON.stringify(r));fs.writeFileSync(out+'/'+id+'-nhip-'+mode+'.json',JSON.stringify(r));
    if(!r.h?.dat||r.after<=r.before)process.exitCode=1;
   }finally{await p.close()}
  }
 }finally{await b.close()}
})();
