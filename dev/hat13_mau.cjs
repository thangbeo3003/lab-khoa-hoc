// Đọc lại các màu khuất ở góc mặc định. Giữ lại dữ liệu ban đầu.
const fs=require('node:fs'),{chromium}=require('playwright');
const root=process.env.HAT_URL||'http://127.0.0.1:5183/',out=process.env.HAT_OUT||'../output/hat13';
const ds=fs.readdirSync(out).filter(f=>/^\d\d-\d\d-\d+-[23]d.json$/.test(f)).map(f=>JSON.parse(fs.readFileSync(out+'/'+f))).filter(q=>q.data.some(x=>x.na.length));
const jobs=ds.filter(q=>!process.env.IDS||process.env.IDS.includes(q.name.slice(0,5)));
async function run(b,q){
 const [a,c,w,mode]=q.name.split('-');
 const p=await b.newPage({viewport:{width:+w,height:({640:800,850:900,1024:768,1440:900})[w]}});
 const slug=({"12-31":"h12_mang_kim_loai","12-39":"h12_hop_kim","10-01":"h10_cau_hinh_e","10-29":"h10_octet","10-15":"h10_sigma_pi","11-26":"h11_dong_phan","12-50":"h12_hinh_hoc_phuc","10-16":"h10_lien_ket_h","12-26":"h12_polymer","12-27":"h12_cao_su","11-13":"h11_nitrogen","12-14":"h12_saccharose","12-22":"h12_dien_di"})[a+'-'+c];
 try{
  await p.goto(root+'index.html?bai=CHEM'+a+'-'+c+'&mode='+mode);
  await p.waitForSelector('.hat13 .ve canvas');await p.waitForFunction(()=>window.__lab?.lesson);await p.waitForTimeout(300);
  const reads=await p.evaluate(async({slug,data})=>{
   const {bai}=await import('/src/lessons/'+slug+'/du_lieu_hat.js');
   const {moi,phuongAn}=await import('/src/kit/hat/bai/giao_an.js');
   const pause=()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(ok))));
   const result=[];
   for(const x of data.filter(r=>r.na.length)){
    const j=x.j,m=bai.ds[j],s={...moi(),v:m.v0||0};
    if(x.phase==='giua'){s.t=.48;s.dau=s.doan=0}
    if(x.phase==='fin'||x.phase==='sai'){
     s.t=1;s.kiem=true;s.xong=x.phase==='fin';s.chon=m.du&&m.mau?m.mau.length-1:0;s.doan=s.dau=phuongAn(m,s);
    }
    if(j===3)s.xemHat=true;
    const ds=__lab.shell.state.data.hat13;
    if(m.sau)ds[j-1]={...moi(),xong:true,chon:bai.ds[j-1].du?bai.ds[j-1].mau.length-1:0};
    ds[j]=s;__lab.shell.go(j,true);await pause();
    let todo=x.na.flatMap(y=>y.lyDo.split('mẫu ')[1].split(', '));
    const found={},bad=[];
    for(const [yaw,pitch] of [[35,25],[-40,18],[1,55],[68,-32],[93,4],[-70,65],[-18,-19],[147,21],[16,38],[0,-65],[0,-78],[0,-34],[0,0]]){
      s.yaw=yaw;s.pitch=pitch;__lab.lesson.enter(j);await pause();
      const t=(await __kiemHat({fps:false})).find(k=>k.ma==='H10');
      if(t.dat===false)bad.push([yaw,pitch,t.chiTiet]);
      if(t.dat)for(const el of todo)if(window.__mauHatCuoi?.[el])found[el]={yaw,pitch,rgb:window.__mauHatCuoi[el]};
      todo=todo.filter(el=>!found[el]);if(!todo.length)break;
    }
    result.push({j,phase:x.phase,found,todo,bad});
   }
   return result;
  },{slug,data:q.data});
  fs.writeFileSync(out+'/'+q.name+'-mau.json',JSON.stringify(reads));
  console.log(q.name,reads.length,JSON.stringify(reads.filter(x=>x.todo.length||x.bad.length)).slice(0,280));
 }finally{await p.close()}
}
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
 await Promise.all(Array.from({length:3},async()=>{while(jobs.length)await run(b,jobs.shift())}))
}finally{await b.close()}})();
