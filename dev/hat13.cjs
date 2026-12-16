// Ghi kết quả từng cỡ và từng chế độ vào HAT_OUT.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
const codes=[["12-31","h12_mang_kim_loai"],["12-39","h12_hop_kim"],["10-01","h10_cau_hinh_e"],["10-29","h10_octet"],["10-15","h10_sigma_pi"],["11-26","h11_dong_phan"],["12-50","h12_hinh_hoc_phuc"],["10-16","h10_lien_ket_h"],["12-26","h12_polymer"],["12-27","h12_cao_su"],["11-13","h11_nitrogen"],["12-14","h12_saccharose"],["12-22","h12_dien_di"]];
const out=process.env.HAT_OUT||'../output/hat13',root=process.env.HAT_URL||'http://127.0.0.1:5183/';
fs.mkdirSync(out,{recursive:true});
const delay=ms=>new Promise(ok=>setTimeout(ok,ms));
async function caseHat(browser,[id,slug],w,mode){
 const name=id+'-'+w+'-'+mode, data=[],errors=[],flow=[];
 const p=await browser.newPage({viewport:{width:w,height:({640:800,850:900,1024:768,1440:900})[w]}});
 p.setDefaultTimeout(8000);
 p.on('pageerror',e=>errors.push(e.message));
 p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
 try{
 await p.goto(root+'index.html?bai=CHEM'+id+'&mode='+mode);
 await p.waitForSelector('.hat13 .ve canvas');
 await p.waitForTimeout(330);
 const n=await p.evaluate(async slug=>{
  const {bai}=await import('/src/lessons/'+slug+'/du_lieu_hat.js');
  const {phuongAn}=await import('/src/kit/hat/bai/giao_an.js');
  window.b=bai;window.dap=phuongAn;
  window.doi=()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(ok))));
  window.act=(id,k)=>__lab.lesson.lab.act('hat',id,k);
  window.tua=t=>{const el=document.querySelector('.hat13 .tua');el.value=t;el.dispatchEvent(new Event('input',{bubbles:true}))};
  return b.ds.length;
 },slug);
 for(let j=0;j<n;j++){
  await p.evaluate(async i=>{__lab.shell.go(i,true);await doi()},j);
  if(j===0&&await p.evaluate(()=>!!b.tachLop)){
    await p.waitForFunction(()=>document.querySelector('.dong-dk:not([hidden])')&&!document.querySelector('.dong-text').innerText.includes('Đang mở'));
    if(mode==='3d'&&await p.locator('.dong-cv').getAttribute('data-mode')!=='3d')errors.push('Thiếu mô hình 3D');
  }
  if(w===1440&&mode==='3d')await p.screenshot({path:path.join(out,name+'-'+j+'-dau.png')});
  const qa=async (phase)=>{
    const q=await p.evaluate(async fps=>{
      await doi();const rows=await __kiemHat({fps});const bad=rows.filter(x=>x.dat===false).map(x=>[x.ma,x.chiTiet]);
      const san=document.querySelector('.hat13'),r=san.getBoundingClientRect();
      for(const el of san.querySelectorAll('button:not([hidden]),.doc,.legend,.thuoc,.ve')){const a=el.getBoundingClientRect();if(a.width&&(a.left<r.left-1||a.right>r.right+1||a.bottom>r.bottom+1||a.top<r.top-1))bad.push(['cadre',el.textContent.slice(0,38)])}
      if(!san.querySelector('.vat img').naturalWidth)bad.push(['image','absente']);
      return {bad,boQua:rows.filter(x=>x.dat==null).map(x=>x.ma),na:rows.loi,pass:rows.filter(x=>x.dat===true).length,h:rows.find(x=>x.ma==='H17')?.chiTiet,fps:rows.find(x=>x.ma==='H8')?.chiTiet};
    },!!process.env.FPS&&j===1&&phase==='fin');
    data.push({j,phase,...q});
  };
  await qa('init');
  await p.evaluate(async j=>{
   const m=b.ds[j],s=__lab.shell.state.data.hat13[j];const wrong=()=>String((dap(m,s)+1)%m.chon.length);
   act('kiem');if(s.kiem)throw Error('Mở sớm');
   act('doan',wrong());act('play');tua(480);await doi();
  },j);
  await qa('giua');
  if(process.env.FLOW&&j===3){
    const toggle=p.locator('.h13-moc:visible button').first();
    const state=()=>p.evaluate(()=>{const {dau,doan,t,chon,xong}=__lab.shell.state.data.hat13[3];return JSON.stringify([dau,doan,t,chon,xong])});
    const before=await state();
    for(const model of [true,false]){
      await toggle.click();
      await p.waitForFunction(h=>document.querySelector('.h13-thuc').hidden===h,model);
      if(before!==await state())throw Error('Mất mốc hoặc dự đoán khi đổi cảnh');
      await p.evaluate(async()=>{const ve=document.querySelector('.hat13 .ve');await Promise.all(ve.getAnimations().map(a=>a.finished))});
      if(w===1024)await p.screenshot({path:path.join(out,name+(model?'-hat':'-vat')+'.png')});
      flow.push(model?'soi':'ve');
    }
  }
  if(w===1440||w===850)await p.screenshot({path:path.join(out,name+'-'+j+'-giua.png')});
  await p.evaluate(async j=>{
   const m=b.ds[j],s=__lab.shell.state.data.hat13[j];const wrong=()=>String((dap(m,s)+1)%m.chon.length);
   for(let k=0;k<(m.mau?.length||1);k++){
     if(k)act('mau',k);
     if(s.dau==null)act('doan',wrong());
     tua(1000);await doi();
     if(s.thu.length>0&&!m.du)break;
   }
   if(m.du&&m.range&&!m.mau){
     act('kiem');if(s.kiem)throw Error('Thiếu phép đo');
   }
  },j);
  if(id==='10-01'&&j===3){
    const input=p.getByRole('slider',{name:'Tỉ lệ ⁶Li',exact:true});
    await p.getByRole('button',{name:'Tự chỉnh %',exact:true}).first().click();
    if(await p.locator('.hat13 .tua:visible').count())throw Error('Còn thanh thời gian không có tác dụng');
    const box=await input.boundingBox(),y=box.y+box.height/2;
    await p.mouse.move(box.x+8,y);await p.mouse.down();
    await p.mouse.move(box.x+8+(box.width-16)*.26,y,{steps:17});await p.mouse.up();
    if(Math.abs(Number(await input.inputValue())-2.6)>.201)throw Error('Kéo chuột trượt khoảng đúng');
    await qa('keo');
    await input.focus();await p.keyboard.press('Home');
    for(let n=1;n<=28;n++){
      await p.keyboard.press('ArrowRight');
      if(Number(await input.inputValue())!==n/10)throw Error('Phím bị mất ở bước '+n);
      if([24,26,27,28].includes(n))await qa('phim-'+n);
    }
    await p.keyboard.press('ArrowLeft');
  }
  if(j===3&&id!=='10-01'){
    for(const k of (await import('./hat13_thao_tac.cjs')).default[id]){
      if(typeof k==='number')await p.locator('.h13-moc:visible button').nth(1+2*k).click();
      else await p.locator('.vd-tools button[data-vd="'+k+'"]').click();
    }
  }
  await p.evaluate(async j=>{
   const m=b.ds[j],s=__lab.shell.state.data.hat13[j];
   if(m.nut){act('tac');await doi();act('tac');await doi()}
   if(m.dauHieu){
     act('kiem');if(s.kiem)throw Error('Thiếu dấu hiệu');
     act('dauHieu',m.dauHieu.dung);act('lyDo',m.lyDo.dung);
   }
   act('kiem');
   if(!s.kiem||s.xong)throw Error('Sai lượt kiểm '+j);
   await doi();
   const notes=[...document.querySelectorAll('.h13-note')].map(x=>x.textContent);
   if(!notes.some(x=>x.includes(m.goi))||notes.some(x=>x.includes(m.chot)))throw Error('Phản hồi lộ đáp án hoặc thiếu gợi ý');
  },j);
  await qa('sai');
  if(w===850||w===1440)await p.screenshot({path:path.join(out,name+'-'+j+'-sai.png')});
  await p.evaluate(async j=>{
   const m=b.ds[j],s=__lab.shell.state.data.hat13[j];
   const first=s.dau;act('sua',String(dap(m,s)));await doi();
   if(!__lab.lesson.isDone(j)||s.dau!==first)throw Error('Sai lượt sửa '+j);
   return s.t;
  },j);
  await qa('fin');
  if(process.env.FLOW&&(j===1||j===2)){
    if(id==='12-31'&&j===1)await p.evaluate(async()=>{act('tac');await doi()});
    await p.evaluate(async()=>{tua(1000);await doi()});
    const buttons=p.locator('.h13-kieu:visible button');
    const n=await buttons.count();
    const state=()=>p.evaluate(k=>JSON.stringify(__lab.shell.state.data.hat13[k]),j);
    const before=await state();
    for(let k=1;k<=n&&n>1;k++){
      const item=buttons.nth(k%n),text=await item.innerText();
      await item.click();
      await p.waitForFunction(kk=>document.querySelectorAll('.h13-kieu button')[kk]?.getAttribute('aria-pressed')==='true'&&document.querySelector('.hat13 .ve').dataset.chuyen==='dung',k%n);
      if(before!==await state())throw Error('Đổi cách xem làm mất kết quả '+text);
      if(text==='Đo góc'){
        const pts=await p.evaluate(async()=>{
          const {chieuCanh}=await import('/src/kit/hat/bai/canh.js');
          const r=document.querySelector('.hat13 .ve').getBoundingClientRect();
          const s=__lab.shell.state.data.hat13[2],f=chieuCanh(b.ve(2,s),r.width,r.height,s);
          return f.hat.filter(h=>h.el==='Cl').map(({p})=>[r.x+r.width/2+p[0]*f.fit.px,r.y+r.height/2-p[1]*f.fit.px]);
        });
        for(const [x,y] of pts)await p.mouse.click(x,y);
        await p.locator('.hat13 .doc').filter({hasText:'180°'}).waitFor({timeout:2500});
        await p.screenshot({path:path.join(out,name+'-goc.png')});
      }
      flow.push(text);
      if(k===1&&w===1024)await p.screenshot({path:path.join(out,name+'-view'+j+'.png')});
    }
  }
  if(w===1440||w===850||j===1||process.env.FLOW&&j===3)await p.screenshot({path:path.join(out,name+'-'+j+'.png')});
 }
 if(process.env.FLOW){
   const head=p.locator('.mx-part-btn').filter({hasText:'Giải thích'});
   if(!await head.isVisible())await p.locator('.mx-tgl').click();
   await head.click();
   await p.waitForFunction(()=>__lab.shell.currentMixScene()==='2.0');
   const tabs=p.locator('.h13-moc:visible button');
   for(let k=0;k<3;k++){
     await tabs.nth(k).click();
     await p.waitForFunction(i=>[...document.querySelectorAll('.h13-moc:not([hidden]) button')][i]?.getAttribute('aria-pressed')==='true',k);
     flow.push('Giải thích '+k);
     if(k===1&&w===1024)await p.screenshot({path:path.join(out,name+'-giai.png')});
   }
   await p.evaluate(async()=>{__lab.shell.go(3,true);await doi()});
 }
 await p.evaluate(async j=>{
    const l=__lab.lesson;l.lab.zoomBy(1.35);await doi();if(l.lab.zoomPct()<=100)throw Error('zoom');
    l.lab.zoomReset();l.mix.reset(j);await doi();if(l.isDone(j)||l.lab.zoomPct()!==100)throw Error('reset');
 },n-1)
 }catch(e){errors.push(String(e).slice(0,230));await p.screenshot({path:path.join(out,name+'-err.png')}).catch(()=>{})}
 finally{await p.close()}
 const r={name,data,errors,flow};fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(r));
 const bad=data.flatMap(x=>x.bad.map(([k,v])=>[x.j,x.phase,k,v.slice(0,68)]));if(bad.length||errors.length)process.exitCode=1;
 console.log(name,data.length,JSON.stringify([...new Set(errors)]).slice(0,185),JSON.stringify(bad).slice(0,480));
}
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-networking']});
try{const jobs=[];for(const row of codes.filter(([id])=>!process.env.IDS||process.env.IDS.includes(id)))
for(const w of (process.env.W||'640,850,1024,1440').split(','))for(const mode of (process.env.MODE||'2d,3d').split(','))jobs.push([row,+w,mode]);
await Promise.all(Array.from({length:+process.env.JOBS||2},async()=>{while(jobs.length)await caseHat(b,...jobs.shift())}))}
finally{await b.close()}})()
