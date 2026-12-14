const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const out=process.env.HAT_OUT||'../output/hat13-camera';
const cases=[['12-14',1,0],['12-26',1,0],['12-26',2,0],['10-29',1,0],['10-29',2,2],['10-29',3,0],['10-15',1,4],['12-27',1,2]];
fs.mkdirSync(out,{recursive:true});
async function run(b,mode,w){
 const p=await b.newPage({viewport:{width:w,height:w===640?800:900}});
 p.on('pageerror',e=>{console.log('Lỗi',e.message);process.exitCode=1});
 try{
  for(const [id,i,k] of cases){
   const label=[id,i,k,w,mode].join('-');
   await p.goto((process.env.HAT_URL||'http://127.0.0.1:5183/')+'index.html?bai=CHEM'+id+'&mode='+mode+'&buoc='+(i+1));
   await p.waitForFunction(()=>window.__lab?.lesson&&document.querySelector('.ve canvas'));
   await p.waitForTimeout(280);
   const report=await p.evaluate(async k=>{
     const wait=()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(ok))));
     const {lab}=__lab.lesson,v=document.querySelector('.hat13 .ve'),go=(id,v)=>lab.act('hat',id,v);
     const tua=document.querySelector('.hat13 .tua');
     const at=async x=>{tua.value=x;tua.dispatchEvent(new Event('input'));await wait();return +v.dataset.tyLe};
     if(k)go('mau',k);
     go('doan','0');
     const xem=document.querySelector('.h13-moc:not([hidden]) button');
     if(xem&&!document.querySelector('.h13-thuc').hidden){xem.click();await wait()}
     const log=[];
     for(const t of [0,255,500,735,1000,500]){
       const ratio=await at(t),q=await __kiemHat({fps:false});
       const h7=q.find(x=>x.ma==='H7');
       log.push({t,ratio,ten:v.dataset.dich,h7:h7?.dat,chiTiet:h7?.chiTiet});
     }
     const f=document.querySelector('.h13-can');
     f.click();await wait();const off=+v.dataset.tyLe;
     f.click();await wait();const on=+v.dataset.tyLe;
     lab.zoomBy(1.35);await wait();const tay=+v.dataset.tyLe;
     lab.zoomReset();await wait();
     const phan=document.querySelector('.hat13 footer'),rr=phan.getBoundingClientRect();
     const overlap=v.getBoundingClientRect().bottom-rr.top;
     return {log,off,on,tay,overlap,overflow:phan.scrollWidth-phan.clientWidth};
   },k);
   await p.screenshot({path:out+'/'+label+'.png'});
   fs.writeFileSync(out+'/'+label+'.json',JSON.stringify(report));
   const {log,off,on,tay,overlap,overflow}=report;
   const ok=log.every(x=>x.h7)&&off===1&&on>1.01&&tay===1&&log[0].ratio===1&&log[4].ratio===1&&on===log[2].ratio&&on===log[5].ratio&&overlap<=1&&overflow<=1;
   console.log(label,ok?'OK':'FAIL',on.toFixed(2),overlap,overflow,ok?'':JSON.stringify(log.filter(x=>!x.h7)));
   if(!ok)process.exitCode=1;
  }
 }finally{await p.close()}
}
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
 for(const w of [640,1440])await Promise.all(['2d','3d'].map(m=>run(b,m,w)));
}finally{await b.close()}})()
