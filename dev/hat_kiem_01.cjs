/* Chạy từ app bằng Node với Playwright. Chỉ ghi vào thư mục kết quả trên SSD. */
/* global window */
(async()=>{
const {default:{chromium}}=await import(require.resolve('playwright'));
const fs = await import('node:fs');
const dir = process.env.HAT_OUT || '/Volumes/KINGSTON/DINO_render/lab_khoa_hoc/review_codex_hat';
const base = (process.env.HAT_URL || 'http://127.0.0.1:5183/') + 'index.html?bai=CHEM10-02';
const heights = {640:800,850:900,1024:768,1440:900};
const errors = [];
const fpsOnly = process.env.HAT_FPS === '1';
const record = x => {
  fs.appendFileSync(dir + '/' + (process.env.HAT_LOG || 'qa') + '.jsonl', JSON.stringify(x)+'\n');
  if (x.error || x.bad?.length || x.loi?.some(l=>l.ma!=='H10' || !l.lyDo.startsWith('Hạt nhỏ'))) { console.log(x.w,x.mode,x.label,x.error||x.bad,x.loi); errors.push(x); }
};
async function run(browser,w,mode,step) {
  const p = await browser.newPage({viewport:{width:w,height:heights[w]}});
  const info = {w,mode,step};
  p.setDefaultTimeout(6000);
  p.on('pageerror',e=>record({...info,error:e.message}));
  const wait = ms => p.waitForTimeout(ms);
  const click = async s => {await p.getByText(s,{exact:true}).filter({visible:true}).first().click(); await wait(120);};
  const seek = async (v=1000) => {
    await p.locator('.qs-tua input').evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));},v);
    await wait(180);
  };
  const ctl = s => p.locator('.qs-hang').getByText(s,{exact:true}).click();
  const qa = async (label,photo=true) => {
    await wait(fpsOnly ? 900 : 300);
    const data = await p.evaluate(async fps=>{
      const a=await window.__kiemHat({fps});
      return {loi:a.loi, rows:a.map(x=>[x.ma,x.dat,x.chiTiet]),bad:a.filter(x=>x.dat===false).map(x=>[x.ma,x.chiTiet]),mau:window.__mauHatCuoi,vung:window.__bonVungCuoi};
    },fpsOnly);
    if (['K1','B5','xep'].includes(label)) {
      const cot = await p.locator('.hat-cot4 .hat-can-canh img').evaluate(img=>img.naturalWidth>0 && img.offsetWidth>0);
      if (!cot) throw Error('Cột vật thật thiếu hình cận cảnh');
    }
    if(mode==='3d' && (label==='B7'||label==='K5')) {
      const salt=await p.evaluate(async()=>{
        const {napGlb,THOI_GIAN_NAP}=await import('/src/kit/hat/vat_glb.js');
        if(!Object.hasOwn(THOI_GIAN_NAP,'muoi_hat')) return null;
        const g=napGlb('muoi_hat');
        let material;
        g.traverse(o=>{if(o.isMesh) material=o.material;});
        return {opacity:material.opacity,transparent:material.transparent,ms:THOI_GIAN_NAP.muoi_hat};
      });
      if(!salt?.transparent || !(salt.opacity>0 && salt.opacity<1)) throw Error('Chưa tải tinh thể TK3 trong mờ');
      data.salt=salt;
    }
    record({...info,label,...data});
    if(photo && !fpsOnly) await p.screenshot({path:dir+'/sau-'+w+'-'+mode+'-'+label+'.png'});
  };
  try {
    await p.addInitScript(()=>{
      Object.defineProperty(window,'__kiemHat',{configurable:true,set(f){
        Object.defineProperty(window,'__kiemHat',{value:f,writable:true});
        queueMicrotask(()=>{window.early=f({fps:false}).then(a=>({n:a.length,loi:a.loi})).catch(e=>({error:String(e)}));});
      }});
    });
    await p.goto(base+'&mode='+mode+'&'+(step===8?'man=2.0':'buoc='+step));
    await p.waitForSelector('.hat-san');
    const early=await p.evaluate(()=>window.early);
    if(early?.n<15 || !early?.n || early.loi.some(x=>!x.ma||!x.lyDo)) throw Error('Khởi tạo '+JSON.stringify(early));
    record({...info,label:'init',early});
    await wait(fpsOnly?1200:500);
    if (!fpsOnly || step===7) await qa('B'+step);
    if(process.env.HAT_OPEN) return;
    if(step===1){
      await click("Các ion Na⁺, Cl⁻ xếp đều thành mạng");await click("Phóng to hạt muối");await seek(1000);
      await qa('K1');
      if(fpsOnly) return;
      await click('Xem cấu tạo hạt muối');await click('Phóng to sáp nến');await click('Nến chảy trước');
      for(const t of [40,46,68,801]) {
        await p.locator('button').filter({hasText:new RegExp('^'+t+' °C$'),visible:true}).first().click();await wait(160);await seek();await qa('K2-'+t);
      }
      await click('Xem nhiệt độ nóng chảy');
    }else if(step<=4){
      const [ans,move]=[[],[],['Liên kết ion','Kéo Na lại gần Cl'],['Cộng hoá trị không phân cực','Kéo H lại gần C'],['Cộng hoá trị phân cực','Kéo H lại gần O']][step];
      await click(ans);await click(move);await seek(step===2?385:160);
      if (step===2) {
        await qa('electron',false);
        await seek();
        await ctl('Lớp electron');await qa('xem-vo',false);await ctl('Lớp electron');
      } else {
        await seek(400);
        const msg=await p.locator('.hat-san-pham.da-hien').innerText();
        if(!msg.includes('Thêm '+(step===3?3:1)+' H')) throw Error('Thiếu H trong mô hình '+msg);
        await seek(1000);
        for (const nut of ['Lewis','Cấu tạo']) {
          await ctl(nut);await wait(650);
          const text=await p.locator('.hat-san-pham.da-hien').innerText();
          if(!text.includes((step===3?4:2)+' liên kết')) throw Error('Sai công thức '+text);
          if(w===640||w===1440) await p.screenshot({path:dir+'/doc-'+w+'-'+mode+'-'+step+'-'+nut+'.png'});
        }
        await ctl('Cấu tạo');await wait(650);
        await ctl('Cặp hạt');await wait(200);
        await ctl('Kết quả');await wait(200);
      }
      await click('Kiểm tra dự đoán');
      const result=await p.locator('.hat-san-pham.da-hien').innerText();
      if (!result.includes(['NaCl','CH₄','H₂O'][step-2])) throw Error('Sai cấu trúc cuối '+result);
      if(step===4) await qa('OH');
      if(step===3){
        await qa('xong3');
        await p.getByText('O–H',{exact:true}).first().evaluate(e=>e.click());
        await click('Cộng hoá trị phân cực');await click('Kéo H lại gần O');await seek(1000);await click('Kiểm tra dự đoán');
        await click('Xem lại');await seek(875);await ctl('So với C–H');await qa('so');await ctl('Quay lại');return;
      }
    }else if(step===5){
      await click('Xếp Na⁺, Cl⁻ thành khối 3 ion mỗi cạnh');await seek();await wait(450);await qa('xep');
      await click('Bóc lớp');await seek();await click('Nhấc lớp kế');await seek();
      for(let i=0;i<=6;i++) {
        const dem=await p.locator('.hat-dem strong').innerText();
        const hien=await p.getByText('6 Cl⁻',{exact:true}).first().isVisible();
        if (dem!==(i===6?'6/6':i+'/?') || hien!==(i===6)) throw Error('Lượt '+i+' hiển thị '+dem+', đáp án '+hien);
        if(i<6) await click('Đếm ion sát Na⁺ tâm (chạm từng ion)');
      }
      await click('6 Cl⁻');
    }else if(step===6){
      await click('100 → 400 K');await seek(462);await ctl('Tiếp tục');await wait(650);await seek();await qa('400K');await click('Liên kết hydrogen giữa các phân tử H₂O');
    }else if(step===7){
      if(fpsOnly)return;
      await click('Ion ở góc khối');await click('Kéo hạt muối đổ vào cốc nước (kéo trên sân khấu hoặc bấm)');await seek();await qa('K5');
      for(let j=1;j<=3;j++){await click('Chờ H₂O kéo ion ra (lượt '+j+'/3)');await seek();}
      await click('Xem ion nào tách ra trước');
      await click('NaCl > nến > nước đá');
      await click('Muối: lực hút giữa Na⁺ và Cl⁻. Nến: các phân tử paraffin không phân cực hút nhau yếu');
      await click('Che phủ ụ muối, thu hoạch sớm trước mưa');
    }else{
      await click('Tham số');await click('Đèn sưởi');await click('68 °C');await seek();await qa('K2');
      await click('Búa');await p.locator('.hat-kk button').first().click();await click('Gõ muối');await seek(550);await qa('K3-truot');await seek();await click('Gõ nến');await seek();await click('Xem kết quả');await qa('K3');
      await click('Pin + bóng đèn');await p.locator('.hat-kk button').first().click();await click('Nối vào muối rắn');await qa('K4-ran');
      await click('Nối vào nước muối');await ctl('Na⁺');await seek(480);await qa('K4-Na');await ctl('Cl⁻');await seek(480);await qa('K4-Cl');await click('Xem kết quả');
    }
    if(/máy kiểm/i.test(await p.locator('body').innerText()))throw Error('Còn tên công cụ nội bộ trên màn hình');
    await wait(400);await qa('xong'+step);
  }catch(e){record({...info,label:'B'+step,error:e.message.slice(0,300)});await p.screenshot({path:dir+'/err-'+w+'-'+mode+'-'+step+'.png'}).catch(()=>{});}
  finally{await p.close();}
}
  const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-networking']});
  try{
    for(const w of (process.env.HAT_W||'640,1024,850,1440').split(','))for(const mode of (process.env.HAT_MODE||'2d,3d').split(',')){
      console.log('Kiểm',w,mode);
      const steps=(process.env.HAT_STEP||'1,2,3,4,5,6,7,8').split(',');
      const jobs=fpsOnly?1:Number(process.env.HAT_JOBS||2);
      await Promise.all(Array.from({length:jobs},async()=>{while(steps.length)await run(b,+w,mode,+steps.shift());}));
    }
  }finally{await b.close();}
  if(errors.length) process.exitCode=1;
})();
