/* global document, requestAnimationFrame, location, matchMedia, devicePixelRatio */
import {soLi,thuTiLe,buocLi,nhanThu,inKhoiLuong} from './lithium.js';
import {thaoTac,phim,nhac,nhiet,nhietDo} from './thuc_hanh.js';
import {noiCanh,chonGoc,thuocGoc,vaoCanh} from './chuyen_canh.js';
import {doiChieu} from './doi_chieu.js';
import {cheDo,bieuDien} from './bieu_dien.js';
import {noiDungBang} from './thong_ke.js';
import {lopPi} from './he_pi.js';
import {giaiThich,cachXem} from './giai_thich.js';
import {quanSat} from './quan_sat.js';
import {doiSong,doThi,nhanNguon} from './doi_song.js';
import {chonCanCu,daChon} from './van_dung.js';
import {tachLop} from './tach_lop.js';
import {hocThuat} from './hoc_thuat.js';
import {kichBan} from './may_quay.js';
import {h} from '../../../shell/shell.js';
import {zoomBox} from '../../../shell/labui.js';
import {ganPhongHat} from '../phong.js';
import {ganKiemHat} from '../../../kiem/kiem_hat.js';
import {kiemBang} from '../du_lieu.js';
import {mauHat} from '../mau_hat.js';
import {chieuCanh} from './canh.js';
import {nhanKiem,moi,traLoi,kiem,du,doiMau,phanHoi,viecTiep,danhGia} from './giao_an.js';
import {machMan,emThay,thuocDo} from './mach_bai.js';
const flat=new URLSearchParams(location.search).get('mode')==='2d';
const render=flat?(await import('../../../flat/hat_2d.js')).createHat2D:(await import('../mo_hinh_3d.js')).createHat3D;
const soHatNhan='So hạt nhân ⁶Li và ⁷Li';
const btn=(text,onclick,cls='')=>h('button',{type:'button',class:cls,text,onclick});
const set=(el,str)=>{if(el.textContent!==str)el.textContent=str};
const hop=(el,cha)=>{
  if(!el.offsetWidth)return null;
  const a=el.getBoundingClientRect(),o=cha.getBoundingClientRect();
  return {l:a.left-o.left,r:a.right-o.left,t:a.top-o.top,b:a.bottom-o.top,w:a.width,h:a.height};
};
export function dung(shell,b,steps,facts) {
  const st=shell.els.stage, data=shell.state.data, ds=data.hat13??={};
  // Câu lưu huỳnh cũ không thể thay cho bằng chứng về sự hồi phục.
  const cu=ds[b.ds.length-1];
  const phienBan=m=>m.phienBan??(m.thucHanh?3:2);
  if(cu&&(b.ds.at(-1).thucHanh||b.ds.at(-1).phienBan)&&cu.phienBan!==phienBan(b.ds.at(-1))){
    ds.luotCu=cu;
    delete ds[b.ds.length-1];
  }else if(cu&&!cu.phienBan){
    ds.luotCu=cu;
    if(b.ds.at(-1).them)delete ds[b.ds.length-1];
    else ds[b.ds.length-1]={...cu,phienBan:2,kiem:false,xong:false,thu:[],t:0};
  }
  st.closest('.lk').classList.add('is-v3');
  document.head.append(h('link',{rel:'stylesheet',href:new URL('./bai.css',import.meta.url).href}));
  const san=h('div',{class:'hat13'}), ve=h('div',{class:'ve',tabindex:0,'aria-label':'Mô hình. Kéo để xoay, chạm để chọn hạt.'});
  const src=new URL('../../../../assets/flat/vat_'+b.anh+'.webp',import.meta.url).href;
  const lon=h('button',{class:'anh-lon',hidden:true,'aria-label':'Đóng ảnh',onclick:()=>lon.hidden=true},h('img',{src,alt:b.vat}));
  const vat=h('button',{class:'vat',onclick:()=>{play=false;lon.hidden=false;capNhat()},title:'Xem ảnh lớn'},h('small',{},'VẬT THẬT'),h('img',{src,alt:b.vat}),h('span',{},b.vat));
  const ban=h('div',{class:'h13-ban',hidden:true});

  function oBan(c) {
    const o=c.ong,d=c.dien;
    if(b.code==='CHEM10-29'&&i===3&&s.xemHat){
      vat.hidden=true;ban.hidden=false;
      ban.replaceChildren(h('b',{},'Muối ăn'),h('span',{},'NaCl · trong nước'));
      return;
    }
    vat.hidden=!!(o||d);ban.hidden=!vat.hidden;
    if(!vat.hidden){
      const anh=c.vat?new URL('../../../../assets/flat/'+c.vat.anh+'.webp',import.meta.url).href:src;
      const ten=c.vat?.ten||b.vat;
      for(const img of [vat.querySelector('img'),lon.querySelector('img')]){
        if(img.src!==anh)img.src=anh;
        if(img.alt!==ten)img.alt=ten;
      }
      set(vat.lastChild,ten);return;
    }
    if(o){
      ban.innerHTML='<b>Thử Tollens</b><div class="ong-nghiem"><i></i></div><span></span>';
      ban.querySelector('i').style.opacity=o.bac;
      set(ban.lastChild,o.ten);
    }else{
      ban.innerHTML='<b>Điện di</b><div class="h13-cuc">'+d.cuc.dau.join('　　 ')+'</div>';
      for(const h of d.ds){
        const mark=h13mark(h.x);
        ban.append(document.createTextNode(h.name),hrow(mark));
      }
    }
  }
  function h13mark(x){return h('i',{style:'left:'+(50+x*36)+'%'})}
  function hrow(mark){return h('div',{class:'h13-vach'},mark)}
  const mau=h('div',{class:'mau'}),legend=h('div',{class:'legend'}),doc=h('span',{class:'doc'}),thuoc=h('small',{class:'thuoc'},'Sơ đồ minh hoạ',h('br'),'không theo tỉ lệ');
  const phat=btn('Phát',()=>act('play'),'phat'),cham=btn('Chậm',()=>{s.cham=!s.cham;capNhat()});
  const tua=h('input',{type:'range',class:'tua',min:0,max:1000,'aria-label':'Tua mô hình'});
  const chon=btn('Thao tác',()=>act('tac')),quay=btn('Góc đầu',()=>{s.yaw=s.pitch=0;view.zoomReset();s.dem=[];doGoc=[];notice='';capNhat()});
  const can=btn('Cận tự động',()=>{s.tatCan=!s.tatCan;capNhat()},'h13-can');
  can.title='Tự phóng to vùng biến đổi rồi trở về toàn cảnh';
  const thamSo=h('div',{class:'h13-tren-san',hidden:true});
  // Chỉ đổi mẫu trên đồng hồ. Không ghi số liệu từ mẫu đối chứng vào lượt thử B.
  let xemA=false,tuChinh=false,buocCu='';
  const duDoanLi=h('div',{class:'li-choices',hidden:true,role:'group'});
  function thuNhan(x){
    if(s.dau==null||s.xong||s.kiem)return;
    const input=thamSo.querySelector('input');
    if(nhanThu.includes(x))s.nhanDaThu=[...new Set([...(s.nhanDaThu||[]),x])];
    input.value=x;input.oninput();input.onchange();
    // Chọn đúng thẻ là bằng chứng. Không bắt học sinh chọn lại cùng một nhãn.
    if(du(m,s))act('dauHieu',m.dauHieu.dung);
    else capNhat();
  }
  function dieuKhienLi(){
    const loi=s.kiem&&danhGia(m,s)?.fields;
    const buoc=s.xong?'xong':s.dau==null?'doan':loi?.doan==='miss'?'sua':
      !du(m,s)?'thu':s.dauHieu==null||loi?.dauHieu==='miss'?'dauHieu':
      s.lyDo==null||loi?.lyDo==='miss'?'lyDo':'kiem';
    san.dataset.li=buoc;
    const ten=buoc==='sua'?'Dự đoán sai. Hai lô có dùng chung nhãn được không?':
      buoc==='lyDo'||buoc==='dauHieu'?(loi?'Sửa lại · ':buoc==='lyDo'?'3/3 · ':'2/3 · ')+m[buoc].q:buocLi({...s,xemA});
    duDoanLi.setAttribute('aria-label',ten);
    if(buoc!==buocCu){
      doc.setAttribute('aria-live','polite');
      const focus=duDoanLi.contains?.(document.activeElement);
      const chonLien=(k,opts)=>opts.map((ten,j)=>btn(ten,()=>act(k,j)));
      const nut=buoc==='thu'?nhanThu.map(x=>btn(soLi(x)+'% ⁶Li',()=>thuNhan(x))):
        buoc==='doan'||buoc==='sua'?chonLien(buoc,['Không, cần nhãn khác','Có, dùng nhãn A']):
        buoc==='kiem'?[btn(nhanKiem(b,m),()=>act('kiem'),'phat')]:
        buoc==='xong'?[btn(soHatNhan,doiCanh),btn('Làm lại từ đầu',()=>datLai(i))]:
        chonLien(buoc,m[buoc].chon);
      duDoanLi.replaceChildren(...nut);buocCu=buoc;
      if(focus)nut[0]?.focus?.();
    }
    if(buoc==='thu')[...duDoanLi.children].forEach((el,k)=>el.setAttribute('aria-pressed',String(!xemA&&s.thu.length>0&&s.v===nhanThu[k])));
    return ten;
  }
  function soiLi(a){
    if(!m.trenSan||s.xemHat||s.xong||s.kiem||s.dauHieu!=null)return;
    if(s.dau==null){
      duDoanLi.querySelector('button')?.focus?.();
      notice='Chọn dự đoán ngay dưới hai lọ để bắt đầu.';capNhat();return;
    }
    if(!a&&!s.thu.length){tuChinh=true;thuNhan(0);return}
    xemA=a;notice='';dirty=true;
  }
  const loA=btn('Thử nhãn A',()=>soiLi(true)),loB=btn('Tự chỉnh %',()=>{
    if(tuChinh){tuChinh=false;dirty=true}
    else act('outil');
  });
  loA.hidden=loB.hidden=true;
  function dichTiLe(d){
    const el=thamSo.querySelector('input');
    if(!el||s.xong||s.dau==null)return;
    el.value=Math.min(10,Math.max(0,Math.round(10*s.v+d)/10));
    el.oninput();el.onchange();
  }
  const tang=btn('+',()=>dichTiLe(1)),giamLi=btn('−',()=>dichTiLe(-1));
  tang.setAttribute('aria-label','Tăng tỉ lệ ⁶Li');giamLi.setAttribute('aria-label','Giảm tỉ lệ ⁶Li');
  const ket=h('div',{class:'row'},legend,doc,thuoc);
  const soQue=h('output',{class:'h13-so-que',hidden:true});
  const foot=h('footer',{},ket,h('div',{class:'row'},phat,tua,cham,can,chon,quay,thamSo,duDoanLi,soQue));
  san.dataset.bai=b.code;st.prepend(san);san.append(vat,ve,foot,lon,ban);
  const view=render(ve,{chat:b.chat||'thuy_tinh',doTia:false,ten:b.id}),zoom=ganPhongHat(ve,view,{});
  const thuc=h('div',{class:'h13-thuc',hidden:true,role:'img'});
  const doThiLop=h('div',{class:'h13-do-thi',hidden:true});
  ve.append(thuc,doThiLop);
  const [tam,soi,veLai]=b.doiChieu??(b.code.startsWith('CHEM')&&doiChieu[b.code.slice(4)]||null)??['50% 50%','',''];
  let chuyen,doiLop=false,doGoc=[],loiNhac='';
  const giam=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  function doiCanh(){
    play=false;s.xemHat=!s.xemHat;lon.hidden=true;doiLop=true;
    loiNhac=s.xemHat?soi:veLai;notice=m.them||m.trenSan?loiNhac:'';capNhat();
  }
  const doi=btn('Xem mô hình',doiCanh);
  function chonMoc(k){
    const t=k/2;
    if(s.dau==null||khoa(i))return;
    loiNhac='';notice='';play=false;s.t=t;vaoCanh(ve,tam,true);
    if(t===1)ketThuc();else capNhat();
  }
  const moc=['Đầu','Giữa','Cuối'].map((ten,k)=>btn(ten,()=>chonMoc(k)));
  const docMoc=h('div',{class:'h13-moc',hidden:true},doi,...moc,loA,loB);
  const gocDoc=h('div',{class:'h13-moc',hidden:true},(b.cachXem ?? cachXem[b.code.slice(4)]).map(({ten},k)=>btn(ten,()=>{
    s.gocDoc=k;lon.hidden=true;vaoCanh(ve,'50% 50%',true);capNhat();
  })));
  const kieuXem=h('div',{class:'h13-kieu',hidden:true,role:'group','aria-label':'Cách xem cùng mẫu'});
  san.append(docMoc,gocDoc,kieuXem);
  let tenKieu='',luaChon='';
  function doiKieu(ds){
    kieuXem.hidden=!ds.length;
    if(!ds.includes(tenKieu)){tenKieu='';doGoc=[]}
    const id=ds.join('|');
    if(luaChon!==id){
      luaChon=id;
      kieuXem.replaceChildren(...ds.map((ten,k)=>btn(ten,()=>{
        if((tenKieu||ds[0])===ten)return;
        chuyen=giam()?null:{cu:c,dt:0};
        if(chuyen)ctx.clearRect(0,0,phu.width,phu.height);
        tenKieu=k?ten:'';doGoc=[];
        lon.hidden=true;dirty=true;
      })));
    }
    [...kieuXem.children].forEach((el,k)=>el.setAttribute('aria-pressed',String((tenKieu||ds[0])===ds[k])));
  }
  const piVe=h('div',{class:'h13-pi-ve',hidden:true,'aria-hidden':'true'});
  ve.append(piVe);
  const piChon=['Cả hai','π₁ · Tím','π₂ · Cam'].map((ten,k)=>btn(ten,()=>{
    if(!m.hePi||s.dau==null)return;
    s.hePi=k;vaoCanh(piVe,'50% 50%',true);capNhat();
  }));
  const piGoc=['Nghiêng','Dọc trục'].map((ten,k)=>btn(ten,()=>{
    if(!m.hePi||s.dau==null)return;
    play=false;s.yaw=s.pitch=0;s.t=k?1:.4;
    if(k)ketThuc();else capNhat();
  }));
  const piTrai=h('aside',{class:'h13-pi-trai',hidden:true},
    h('b',{},'N≡N'),h('small',{},'HỆ π'),...piChon,h('small',{},'GÓC NHÌN'),...piGoc);
  san.append(piTrai);
  const phu=h('canvas',{class:'phu'});ve.append(phu);san.append(mau);
  const ctx=phu.getContext('2d');
  /* Kết quả trên hình (mach_bai.js). Màn nhiều mẫu: khung cuối của từng mẫu đã thử đứng cạnh nhau, kèm thước số đo.
     Màn một mẫu: khung lúc đầu cạnh khung lúc cuối, chỉ khi hai khung khác nhau. Ảnh chụp từ chính bộ vẽ đang chạy;
     khung không ở trên màn (mẫu khác, lúc đầu, sau khi tải lại trang) thì vẽ thay một khung hình rồi trả lại. */
  const anhMau=new Map(),bangSS=h('div',{class:'h13-ss',hidden:true,onpointerdown:ev=>ev.stopPropagation()});ve.append(bangSS);
  let demChup=0,anSS=false,dauSS='',choChup='',veThay=null;
  const khoaAnh=(k,t)=>i+':'+k+':'+t;
  function chupMau(khoa,coPhu){
    const cv=ve.querySelector('canvas'),W=ve.clientWidth,H=ve.clientHeight;
    if(!cv||W<40||H<40)return;
    const nho=document.createElement('canvas');nho.width=W;nho.height=H;
    const g=nho.getContext('2d',{willReadFrequently:true});g.drawImage(cv,0,0,W,H);if(coPhu)g.drawImage(phu,0,0,W,H);
    const px=g.getImageData(0,0,W,H).data;let l=W,t=H,r=0,d=0;
    /* Nền của bộ vẽ là một màu phẳng: lấy màu ở góc làm mốc, cắt sát phần có hình. */
    const nen=[px[0],px[1],px[2],px[3]],khac=o=>Math.abs(px[o]-nen[0])+Math.abs(px[o+1]-nen[1])+Math.abs(px[o+2]-nen[2])+Math.abs(px[o+3]-nen[3])>36;
    for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2)if(khac((y*W+x)*4)){if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;if(y>d)d=y}
    if(r<=l||d<=t){l=0;t=0;r=W;d=H}
    /* Dấu vân 24 × 12 điểm để biết hai khung có khác nhau không. */
    const dau=[];
    for(let y=0;y<12;y++)for(let x=0;x<24;x++){const o=(Math.floor((y+.5)*H/12)*W+Math.floor((x+.5)*W/24))*4;dau.push((px[o]+px[o+1]+px[o+2])/3)}
    l=Math.max(0,l-10);t=Math.max(0,t-10);r=Math.min(W,r+10);d=Math.min(H,d+10);
    /* Giữ nguyên khung, chỉ ghi hộp có hình: lúc xếp bảng mọi ô cắt theo cùng một hộp để giữ đúng tỉ lệ giữa các mẫu. */
    const k=Math.min(2,cv.width/W),goc=document.createElement('canvas');goc.width=Math.round(W*k);goc.height=Math.round(H*k);
    const gg=goc.getContext('2d');gg.drawImage(cv,0,0,goc.width,goc.height);
    if(coPhu)gg.drawImage(phu,0,0,goc.width,goc.height);
    anhMau.set(khoa,{goc,W,H,hop:[l,t,r,d],dau});
  }
  const thuChup=(khoa,coPhu)=>{try{chupMau(khoa,coPhu)}catch{/* không chụp được thì ô đó không có ảnh */}if(!anhMau.has(khoa))anhMau.set(khoa,{goc:null,dau:[]})};
  const khungKhac=(x,y)=>x.dau.length&&x.dau.length===y.dau.length&&x.dau.reduce((n,v,k)=>n+(Math.abs(v-y.dau[k])>18?1:0),0)>=3;
  function canhMau(k,t){
    const stt={...s,chon:k,t,daKiem:!!s.kiem,kiem:!!s.xong},r=quanSat(b.code,i,stt,b.ve(i,stt,ds));
    r.kichBan=zoom.zoomPct()>100?null:kichBan(b.code,i,stt,r);
    const vue=bieuDien(r,tenKieu,b.code,stt);
    return chieuCanh(vue,ve.clientWidth,ve.clientHeight,vue.phang?{...stt,yaw:0,pitch:0}:stt);
  }
  function anBang(){if(dauSS){dauSS='';bangSS.hidden=true;bangSS.replaceChildren()}}
  /* Gọi ở đầu mỗi khung hình. Cần ảnh của khung không ở trên màn thì đặt veThay: cuối khung hình này bộ vẽ vẽ nó một lần, đầu khung sau chụp rồi vẽ lại hình đang xem. */
  function soSanh(){
    const mb=m&&s?machMan(b,i):null;
    if(choChup){thuChup(choChup,false);choChup='';dirty=true}
    /* Hình đang có lớp vẽ ngoài canvas (thuỳ π của 10-15): ảnh chụp sẽ thiếu lớp đó, nên không xếp bảng, để nguyên hình. */
    if(!mb?.thay||!veChuan||giai()||m.thucHanh||m.trenSan||lop?.active||!lon.hidden||!piVe.hidden){anBang();demChup=0;return}
    if(play)anSS=false;
    const thay=!play&&s.t===1&&!chuyen?emThay(b,i,s):[];
    let o=[],sanSang=false;
    if(thay.length>1&&thay[0].k!=null){
      o=thay.map(x=>({...x,khoa:khoaAnh(x.k,1),tren:x.k===s.chon}));sanSang=true;
    }else if(thay.length===1&&mb.truocSau!==false){
      /* Mới có một mẫu (màn một mẫu, hoặc màn nhiều mẫu mới thử một): xếp khung lúc đầu cạnh khung lúc cuối của chính mẫu đó, điều thấy ghi dưới ô lúc cuối. */
      const n=mb.truocSau||['Lúc đầu','Lúc cuối'],x=anhMau.get(khoaAnh(s.chon,0)),y=anhMau.get(khoaAnh(s.chon,1)),ten=t=>mb.truocSau||!thay[0].ten?n[t]:thay[0].ten+' · '+n[t].toLowerCase();
      if(!x||!y||mb.truocSau||khungKhac(x,y))o=[0,1].map(t=>({mot:true,ten:ten(t),chu:t?thay[0].chu:'',khoa:khoaAnh(s.chon,t),tren:t===1}));
      sanSang=!!x&&!!y;
    }
    const thieu=o.find(x=>!anhMau.has(x.khoa));
    if(!thieu)demChup=0;
    else if(thieu.tren){if(++demChup>=2){demChup=0;thuChup(thieu.khoa,true)}}
    else{
      demChup=0;
      const [,k,t]=thieu.khoa.split(':');
      try{veThay=canhMau(+k,+t);choChup=thieu.khoa}catch{anhMau.set(thieu.khoa,{goc:null,dau:[]})}
    }
    if(sanSang&&o.length)veBang(o,mb);else anBang();
  }
  function veBang(o,mb){
    const dau=[i,o.map(x=>x.khoa+(anhMau.get(x.khoa)?.goc?1:0)).join(),!!s.xong,anSS].join('|');
    if(dau===dauSS)return;
    dauSS=dau;bangSS.hidden=false;bangSS.replaceChildren();bangSS.classList.toggle('thu',anSS);
    if(anSS){bangSS.append(h('button',{type:'button',onclick:()=>{anSS=false}},o[0].mot?'So lúc đầu và lúc cuối':'So sánh các mẫu'));return}
    const mot=!!o[0].mot,vay=s.xong&&mb.vay,dauBang=h('div',{class:'h13-ss-dau'+(vay?' vay':'')},h('b',{},vay?'Vậy':mot?'Lúc đầu và lúc cuối':'Các mẫu em đã thử'));
    if(vay)dauBang.append(h('span',{},vay));
    dauBang.append(h('button',{type:'button',onclick:()=>{anSS=true}},'Xem mô hình'));
    const thuoc=!mot&&mb.do?thuocDo(mb.do):null;
    const co=o.map(x=>anhMau.get(x.khoa)).filter(a=>a?.goc),cung=co.length>0&&co.every(a=>a.W===co[0].W&&a.H===co[0].H);
    const chung=cung?[0,1,2,3].map(n=>Math[n<2?'min':'max'](...co.map(a=>a.hop[n]))):null;
    const cat=a=>{
      const [l,t,r,d]=chung||a.hop,k=a.goc.width/a.W,out=document.createElement('canvas');out.width=Math.round((r-l)*k);out.height=Math.round((d-t)*k);
      out.getContext('2d').drawImage(a.goc,l*k,t*k,(r-l)*k,(d-t)*k,0,0,out.width,out.height);return out.toDataURL('image/png');
    };
    bangSS.append(dauBang,h('div',{class:'h13-ss-o'+(o.length>5?' nhieu':'')},...o.map(x=>{
      const a=anhMau.get(x.khoa),anh=a?.goc?cat(a):'',chu=h('figcaption',{},h('b',{},x.ten)),hinh=h('figure',{});
      if(thuoc)chu.append(h('strong',{},thuoc.chu(x.k)),h('i',{class:'h13-ss-cot'},h('u',{style:'width:'+thuoc.phan(x.k)+'%'})));
      else if(x.chu)chu.append(h('span',{},x.chu));
      if(anh)hinh.append(h('img',{src:anh,alt:'Mô hình '+x.ten}));else hinh.append(h('div',{class:'h13-ss-cho'}));
      hinh.append(chu);return hinh;
    })));
  }
  let veChuan=false;
  let i=0,s,m,c,raw,play=false,giai=()=>false,drag,notice='',label='',key='',dirty=true;
  let tabSo,paneSo,htmlSo;
  const phong=b.sinhCanh?.({san,ve,flat,btn,zoom,save:()=>shell.save()});
  function capSo(){
    if(!paneSo||!s)return;
    const html=phong&&!giai()?phong.bang(i,s,tabSo):noiDungBang(b,i,s,raw,giai(),tabSo);
    if(html!==htmlSo){paneSo.innerHTML=html;htmlSo=html}
  }
  const dock=h('div',{class:'vd-tools',hidden:true});
  const guide=h('span',{class:'vd-guide',role:'status'});
  const solid=h('div',{class:'vd-solid',hidden:true,'aria-hidden':'true'});
  ve.prepend(solid);san.append(dock);
  let dungCu,loading=false;
  function dungKhoi(){
    if(flat||loading||!(m.thucHanh||m.trenSan))return;
    loading=true;
    import('./vat_doi_song.js').then(mod=>{dungCu=mod.taoKhoi(solid);dirty=true})
      .catch(err=>console.warn('Dùng hình minh hoạ phẳng',err));
  }
  function bam(key){
    const out=thaoTac(m.thucHanh,s,key);
    if(!out)return;
    play=!!out.phat;loiNhac='';notice=out.bao||nhac(m.thucHanh,s);
    tua.value=s.t*1000;capNhat();
  }
  let startDrag;
  thuc.addEventListener('pointerdown',ev=>{
    if(!ev.isPrimary)return;
    const hit=ev.target.closest('[data-vd]')?.dataset.vd;
    if(m.trenSan){
      if(!hit)return;
      ev.preventDefault();
      if(s.dau==null||s.xong||s.kiem||s.dauHieu!=null){soiLi(hit==='loA');return}
    }else if(!m.thucHanh||s.dau==null||s.xong)return;
    startDrag={x:ev.clientX,y:ev.clientY,t:s.t,v:s.v,hit,id:ev.pointerId};
    thuc.setPointerCapture(ev.pointerId);
  });
  thuc.addEventListener('pointermove',ev=>{
    if(!startDrag||ev.pointerId!==startDrag.id)return;
    const dx=ev.clientX-startDrag.x;
    if(Math.abs(dx)<6&&!startDrag.move)return;
    startDrag.move=true;
    if(m.trenSan){
      if(startDrag.hit==='loA')return;
      tuChinh=true;
      const input=thamSo.querySelector('input');
      input.value=Math.max(0,Math.min(10,startDrag.v+dx*20/thuc.clientWidth));
      input.oninput();return;
    }
    if(m.thucHanh==='12-50'&&!s.so?.xoay)bam('xoay');
    play=false;dirty=true;notice='';loiNhac='';
    s.t=Math.min(1,Math.max(0,startDrag.t+dx/(thuc.clientWidth*.5)));
    tua.value=s.t*1000;
  });
  thuc.addEventListener('pointerup',ev=>{
    const d=startDrag;startDrag=null;
    if(!d||ev.pointerId!==d.id)return;
    if(m.trenSan){
      if(d.move&&d.hit==='loB')thamSo.querySelector('input').onchange();
      else soiLi(d.hit==='loA');
      return;
    }
    if(!d.move&&d.hit)bam(d.hit);
    else if(d.move)capNhat();
  });
  thuc.addEventListener('pointercancel',()=>{startDrag=null});
  const lop=b.tachLop&&tachLop({config:b.tachLop,san,ve,foot,flat,btn,save:()=>shell.save(),
    datLai:()=>{play=false},quayLai:()=>{dirty=true;capNhat()}});
  shell.els.modes?.addEventListener('click',()=>shell.save(),true);
  const state=j=>ds[j]??={...moi(),phienBan:phienBan(b.ds[j]),v:b.ds[j].v0??0};
  const khoa=j=>b.ds[j].sau&&!ds[j-1]?.xong;
  const done=j=>!!ds[j]?.xong&&!khoa(j)&&(!b.ds[j].thucHanh||du(b.ds[j],ds[j]));
  function capNhat(){
    dirty=true;shell.save();shell.refresh();shell.rerenderPanel();
  }
  function datLai(j){delete ds[j];xoaSau(j);vao(j);view.zoomReset();capNhat()}
  function xoaSau(j){
    if(b.ds[j+1]?.sau){delete ds[j+1];xoaSau(j+1)}
  }
  function vao(j){
    lop?.exit();chuyen=null;doGoc=[];doiLop=false;loiNhac='';raw=null;tenKieu='';kieuXem.hidden=true;
    piTrai.hidden=piVe.hidden=thuc.hidden=doThiLop.hidden=docMoc.hidden=gocDoc.hidden=true;
    san.classList.remove('h13-ung','h13-doi-song','vd-task');
    play=false;notice='';i=j;m=b.ds[i];s=state(j);veChuan=false;anSS=false;choChup='';veThay=null;
    dock.hidden=solid.hidden=duDoanLi.hidden=loA.hidden=loB.hidden=true;
    tuChinh=false;buocCu='';
    xemA=!!m.trenSan&&s.dau!=null&&!s.thu.length;startDrag=null;
    dock.replaceChildren(guide,...(phim[m.thucHanh]||[]).map(([key,label])=>{
      const el=btn(label,()=>bam(key),'vd-act');el.dataset.vd=key;return el;
    }));s.tatCan??=matchMedia('(prefers-reduced-motion: reduce)').matches;s.key=b.code+'-'+j;
    if(m.range)s.v=Math.min(m.range[2],Math.max(m.range[1],s.v));
    thamSo.replaceChildren();
    if(m.trenSan)thamSo.append(giamLi,thanh(i),tang);
    thamSo.hidden=true;
    if(m.sau)s.dauVao={mau:m.mauTuTruoc??state(j-1).chon,v:state(j-1).v};
    lon.hidden=true;dirty=true;
    mau.replaceChildren(...(m.mau||[]).map((t,k)=>btn(t,()=>act('mau',k))));
    mau.hidden=!m.mau;san.style.setProperty('--mau',m.mau?(m.mau.length*31+9)+'px':'0px');
    set(chon,m.nut||'');chon.hidden=!m.nut;
    key='';label='';
  }
  function proc(){
    if(!s||giai())return {steps:[],busy:false};
    const it=(id,label,can,done,options)=>({id,label,can,next:can&&!done,done,options});
    if(khoa(i))return {steps:[{...it('truoc','Hoàn thành bước trước',true,false),n:1}],busy:false};
    const opts=m.chon.map((v,k)=>({label:v,k:String(k),on:s.doan===k}));
    const yes=s.dau!=null,kq=danhGia(m,s),choSua=s.kiem&&!s.xong&&du(m,s);
    const sua=choSua&&kq?.fields.doan==='miss';
    const L=[{...it(sua?'sua':'doan',sua?'Chọn lại dự đoán':'Dự đoán của em',!yes||sua,yes&&!sua,opts),verdict:kq?.fields.doan},
      it(m.thucHanh||m.trenSan?'outil':'play',viecTiep(m,s)?.label||m.lam+(m.mau?' · '+m.mau[s.chon]:''),yes&&!du(m,s)&&!play,du(m,s))];
    if(m.dauHieu&&du(m,s)){
      for(const id of ['dauHieu','lyDo']){
        if(id==='lyDo'&&s.dauHieu==null)continue;
        const o=m[id],verdict=kq?.fields[id];
        L.push({...it(id,o.q,!s.kiem||choSua&&verdict==='miss',s[id]!=null&&verdict!=='miss',
          o.chon.map((label,k)=>({k:String(k),label,on:s[id]===k}))),verdict});
      }
    }
    L.push({...it('kiem',s.kiem&&!s.xong?'Cần sửa câu trả lời':nhanKiem(b,m),du(m,s)&&daChon(m,s)&&!s.kiem,!!s.kiem),
      verdict:s.kiem?kq?.kind:null});
    return {steps:L.map((x,k)=>({...x,n:k+1})),busy:play};
  }
  function ketThuc(){
    s.t=1;play=false;loiNhac='';
    if(m.hePi)s.yaw=s.pitch=0;
    if(m.thucHanh){
      notice=s.xong?'':nhac(m.thucHanh,s);capNhat();return;
    }
    if(s.dau!=null&&(!m.dieuKien||m.dieuKien(s))&&!s.thu.includes(s.chon))s.thu.push(s.chon);
    if(m.dieuKien&&!m.dieuKien(s)){
      notice='Lượt này ở pH thử. Trở về pH 6 rồi chạy mẫu để đối chiếu dự đoán.';
      capNhat();return;
    }
    notice=m.hePi?'So hướng của hai cặp màu rồi bấm “'+nhanKiem(b,m)+'”.':du(m,s)?m.dauHieu?(s.xemHat?soi:veLai)+' Chọn điều em thấy rồi giải thích vì sao.':'Bấm “'+nhanKiem(b,m)+'” để xem em trả lời đúng chưa.':m.nhac||'Thử thêm một mẫu để so sánh.';
    capNhat();
  }
  function act(id,v){
    if(['mau','tac','play'].includes(id)){chuyen=null;doGoc=[];loiNhac=''}
    if(id==='tac')vaoCanh(ve,'50% 50%',true);
    if(id==='truoc'){shell.go(i-1);return}
    if(khoa(i))return;
    if(lop?.active&&s.dau!=null&&['play','kiem','sua'].includes(id))lop.exit();
    if(id==='outil'){
      if(s.xemHat){doiCanh();return}
      if(s.dau==null)return;
      if(m.trenSan){
        const input=thamSo.querySelector('input');
        if(s.kiem||s.xong)return;
        tuChinh=true;xemA=false;
        if(!s.thu.length)thuNhan(0);
        requestAnimationFrame(()=>input?.focus?.());
        notice='';capNhat();return;
      }
      const tiep=viecTiep(m,s);
      if(tiep?.key)bam(tiep.key);
      else if(tiep?.moc!=null)chonMoc(tiep.moc);
      return;
    }
    if(id==='preuve'){bam(v);return}
    if(id==='mau'){
      if(!m.mau?.[+v]||s.chon===+v)return;
      play=false;tenKieu='';vaoCanh(ve,'50% 50%',true);doiMau(m,s,+v);tua.value=s.t*1000;xoaSau(i);notice='';
    }else if(id==='doan'||id==='sua'){
      const k=Number(v);if(!m.chon[k]||(id==='doan'&&s.dau!=null)||(id==='sua'&&!s.kiem))return;
      if(m.trenSan)xemA=id==='doan';
      traLoi(m,s,k);notice=m.lam;
    }else if(id==='tac'){
      if(!m.nut||giai())return;
      play=false;tenKieu='';m.tac(s);xoaSau(i);notice='';
    }else if(id==='play'){
      if(khoa(i)||m.trenSan||s.dau==null&&!giai())return;
      if(!play&&!s.xemHat&&!s.xong&&m.thucHanh){
        const phatDau={'10-29':'tha','11-13':'hung','12-39':'ep','12-50':'xoay'};
        const lenh=phatDau[m.thucHanh];
        if(lenh&&!s.so?.[lenh]){bam(lenh);return}
        if(m.thucHanh==='10-29'&&s.so?.tha&&!s.so.khuay&&s.t>=.5){bam('khuay');return}
      }
      if(s.t>=1)s.t=0;
      if(m.hePi&&!play)s.yaw=s.pitch=s.hePi=0;
      play=!play;notice=play?m.lam:'Đã dừng. Kéo thanh thời gian để xem từng bước.';
    }else if(id==='dauHieu'||id==='lyDo'){
      if(!du(m,s))return;
      if(m.trenSan)xemA=false;
      const daKiem=s.kiem,cu=s[id];
      chonCanCu(m,s,id,+v);
      if(daKiem){
        if(cu!==s[id])s.daSua=true;
        kiem(m,s);
      }
      notice='';
    }else if(id==='kiem'){
      if(m.trenSan)xemA=false;
      kiem(m,s);notice='';
    }
    if(m.hePi&&s.xong&&(id==='kiem'||id==='sua')){
      play=false;s.t=1;s.yaw=s.pitch=s.hePi=0;
    }
    capNhat();
  }
  tua.oninput=()=>{
    if(khoa(i)||m.trenSan||s.dau==null&&!giai())return;
    if(m.thucHanh)notice='';
    chuyen=null;loiNhac='';play=false;s.t=+tua.value/1000;dirty=true;
    if(s.t===1)ketThuc();
  };
  tua.onchange=capNhat;
  function nhanHat(id){
    if(!id||!raw||chuyen||c?.phang||raw.hePi||giai()||!thuc.hidden)return;
    if(tenKieu==='Đo góc'){
      doGoc=chonGoc(raw,doGoc,id);dirty=true;return;
    }
    const a=raw.hat.find(x=>x.id===id);
    if(!a||raw.lanCan&&a.id==='tam')return;
    if(m.cham&&s.dau!=null)m.cham(s,a,raw);
    else if(s.dem.includes(id))s.dem=s.dem.filter(x=>x!==id);
    else s.dem.push(id);
    notice=(a.ten||a.el)+' · Đã chọn '+s.dem.length;
    capNhat();
  }
  ve.addEventListener('pointerdown',ev=>{
    if(ev.target!==view.canvas||!ev.isPrimary||zoom.zoomPct()>100&&flat)return;
    ev.stopPropagation();ve.setPointerCapture(ev.pointerId);
    drag={x:ev.clientX,y:ev.clientY,a:s.yaw,p:s.pitch,id:view.hatTai(ev)};
  },true);
  ve.addEventListener('pointermove',ev=>{
    if(!drag||c?.phang)return;
    const x=ev.clientX-drag.x,y=ev.clientY-drag.y;
    if(Math.hypot(x,y)<4&&!drag.move)return;
    drag.move=true;
    if(!giai()&&m.keo&&s.dau!=null&&drag.id){m.keo(s,drag.id,x,y);dirty=true;return}
    s.yaw=drag.a+x*.48;s.pitch=Math.max(-78,Math.min(78,drag.p+y*.38));dirty=true;
  });
  ve.addEventListener('pointerup',()=>{if(drag&&!drag.move)nhanHat(drag.id);drag=null;shell.save()});
  ve.addEventListener('pointercancel',()=>drag=null);
  ve.onkeydown=ev=>{
    if(!ev.key.startsWith('Arrow')||c?.phang)return;
    ev.preventDefault();ev.stopPropagation();
    if(lop?.active){lop.rotate(ev.key);return}
    if(['ArrowLeft','ArrowRight'].includes(ev.key))s.yaw+=ev.key==='ArrowLeft'?-10:10;
    else s.pitch+=ev.key==='ArrowUp'?-10:10;
    dirty=true;
  };
  view.onBam(nhanHat);
  function lopPhu(W,H) {
    const pr=Math.min(devicePixelRatio,2);
    if(phu.width!==Math.round(W*pr)||phu.height!==Math.round(H*pr)){phu.width=Math.round(W*pr);phu.height=Math.round(H*pr)}
    const g=ctx;g.setTransform(pr,0,0,pr,0,0);g.clearRect(0,0,W,H);
    const px=view.pxMoiDonVi(), point=p=>view.chieuDiem(p);
    if(c.phang){
      // Công thức phẳng dùng đúng phép chiếu và tỉ lệ của mẫu.
      g.save();
      g.fillStyle='#e7ebee';g.fillRect(0,0,W,H);
      g.lineCap='round';g.strokeStyle='#425573';g.fillStyle='#16284a';
      const pts=new Map(c.hat.map(h=>[h.id,point(h.p)]));
      const font=Math.max(14,Math.min(42,px*.32));
      g.font='bold '+font+'px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';
      const labels=new Map(c.hat.map((h,j)=>{
        const [name,index]=c.ghi[j].s==='CH₃'?['CH','3']:c.ghi[j].s==='CH₂'?['CH','2']:[c.ghi[j].s,''];
        const sub=index?font*.38:0;
        return [h.id,{name,index,sub,width:g.measureText(name).width+sub}];
      }));
      for(const l of c.lien){
        const [x,y]=pts.get(l.a),[u,v]=pts.get(l.b),d=Math.hypot(u-x,v-y);
        if(!d)continue;
        const dx=(u-x)/d,dy=(v-y)/d;
        const gap=id=>labels.get(id).width/2+font*.28;
        const le=gap(l.a),ri=gap(l.b);
        g.lineWidth=Math.max(2,font*.095);
        const so=l.kieu==='ba'?3:l.kieu==='doi'?2:1;
        for(let j=0;j<so;j++){
          const k=(j-(so-1)/2)*font*.29;
          g.beginPath();g.moveTo(x+dx*le-dy*k,y+dy*le+dx*k);
          g.lineTo(u-dx*ri-dy*k,v-dy*ri+dx*k);g.stroke();
        }
      }
      for(const [id,{name,index,sub,width}] of labels){
        const [x,y]=pts.get(id);
        g.fillText(name,x-sub/2,y);
        if(index){
          g.save();g.font='bold '+font*.65+'px Arial,sans-serif';
          g.fillText(index,x+(width-sub)/2,y+font*.24);g.restore();
        }
      }
      g.fillStyle='#5042cd';
      for(const h of c.e){const [x,y]=point(h.p);g.beginPath();g.arc(x,y,font*.12,0,2*Math.PI);g.fill()}
      g.restore();return;
    }
    if(c.hePi&&c.vung.length&&s.dau!=null){
      piVe.innerHTML=lopPi(c,point,px,W,H,s);
      for(const v of c.vung)if(v.he&&(!s.hePi||s.hePi===v.he)){
        const [x,y]=point(v.p);v.chieu={x,y,r:.275*px};
      }
    }
    for(const v of c.hePi?[]:c.vung){
      const [x,y]=point(v.p),r=v.r*px;v.chieu={x,y,r};
      const gr=g.createRadialGradient(x-r*.2,y-r*.25,0,x,y,r);
      gr.addColorStop(0,v.mau+'77');gr.addColorStop(.75,v.mau+'42');gr.addColorStop(1,v.mau+'00');
      g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r);
    }
    for(const l of c.hePi?[]:c.lien.filter(x=>['doi','ba'].includes(x.kieu))){
      const [a,b]=[l.a,l.b].map(id=>c.hat.find(x=>x.id===id));
      const [x,y]=point(a.p),[u,v]=point(b.p),d=Math.hypot(x-u,y-v);
      if(d<=px*(a.r+b.r))continue;
      const dx=(u-x)/d,dy=(v-y)/d;
      for(const k of l.kieu==='ba'?[-1,1]:[1]){
        g.strokeStyle='#445675';g.lineWidth=Math.max(2,px*.043);g.beginPath();
        g.moveTo(x+dx*a.r*px-dy*k*px*.12,y+dy*a.r*px+dx*k*px*.12);
        g.lineTo(u-dx*b.r*px-dy*k*px*.12,v-dy*b.r*px+dx*k*px*.12);g.stroke();
      }
    }
    if(c.ghim?.length){
      g.save();g.strokeStyle='#5942dc';g.lineWidth=2.5;
      for(const a of [...c.hat,...c.e])if(c.ghim.includes(a.id)){
        const [x,y]=point(a.p),r=(a.r||.11)*px+4;
        g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.strokeStyle='#fff';g.lineWidth=5;g.stroke();
        g.strokeStyle='#5942dc';g.lineWidth=2.5;g.stroke();
      }
      g.restore();
    }
    for(const h of c.hat)if(!giai()&&s.dem.includes(h.id)){
      const [x,y]=point(h.p);g.beginPath();g.arc(x,y,h.r*px+3,0,Math.PI*2);
      g.strokeStyle='#f09713';g.lineWidth=3;g.stroke();
    }
    if(c.doGoc){
      const [a,o,b]=c.doGoc.ids.map(id=>point(c.hat.find(h=>h.id===id).p));
      const alpha=([x,y])=>Math.atan2(y-o[1],x-o[0]);
      const r=Math.min(...[a,b].map(p=>Math.hypot(p[0]-o[0],p[1]-o[1])))*.56;
      g.save();g.strokeStyle='#6043dc';g.lineWidth=3;
      g.beginPath();g.arc(...o,r,alpha(a),alpha(b),Math.sin(alpha(b)-alpha(a))<0);g.stroke();g.restore();
    }
    if(c.mocTruot){
      const [duoi,moc,tren]=c.mocTruot.map(point);
      g.save();g.lineCap='round';g.lineWidth=2;g.strokeStyle='#282458';g.setLineDash([4,4]);
      g.beginPath();g.moveTo(...duoi);g.lineTo(...moc);g.stroke();
      g.setLineDash([]);g.strokeStyle='#503cd6';g.lineWidth=3;
      g.beginPath();g.moveTo(...moc);g.lineTo(...tren);g.stroke();
      for(const [x,y] of [duoi,tren]){
        g.fillStyle='#503cd6';g.strokeStyle='#fff';g.lineWidth=2;
        g.beginPath();g.arc(x,y,4,0,Math.PI*2);g.fill();g.stroke();
      }
      g.restore();
    }
    if(c.canhKhoi){
      g.save();g.lineWidth=1.6;g.setLineDash([5,5]);g.strokeStyle='#443db8';
      for(const [a,b] of c.canhKhoi){
        const xy=id=>point(c.hat.find(h=>h.id===id).p);
        g.beginPath();g.moveTo(...xy(a));g.lineTo(...xy(b));g.stroke();
      }
      g.restore();
    }
    for(const h of c.ghi){
      const [u,v]=point(h.p);g.textAlign='center';g.textBaseline='middle';
      g.font='bold '+(H<300?12:14)+'px system-ui';
      const le=g.measureText(h.s).width/2+3;
      const x=Math.min(W-le,Math.max(le,u)),y=Math.min(H-10,Math.max(10,v));g.strokeStyle='#fff';g.lineWidth=4;g.strokeText(h.s,x,y);g.fillStyle='#192a4b';g.fillText(h.s,x,y);
    }
  }
  function frame(dt){
    if(!s)return;
    soSanh();
    if(giai())play=false;
    if(play&&lon.hidden){
      const old=s.t;
      s.t+=dt*(s.cham ? .35 : 1)/(m.giay||4);
      if(m.thucHanh==='11-26'&&s.so?.iso==null&&old<.5&&s.t>=.5&&!s.xemHat){
        s.t=.5;play=false;notice='Chạm vào bình đang có bọt để ghi mốc sôi.';capNhat();
      }else if(m.thucHanh==='12-14'&&!s.so?.mau&&old<.5&&s.t>=.5&&!s.xemHat){
        s.t=.5;play=false;notice='Bấm “Lấy mẫu” để lưu số liệu giữa mẻ.';capNhat();
      }else if(m.thucHanh==='10-29'&&s.so?.tha&&!s.so.khuay&&old<.5&&s.t>=.5){
        s.t=.5;play=false;notice='Muối đã lắng xuống. Khuấy để quan sát tiếp.';capNhat();
      }else if(m.them&&old<.5&&s.t>=.5&&!s.xong){
        s.t=.5;play=false;notice='Ghim số đo tại vạch trắng trước khi tiếp tục.';capNhat();
      }else if(s.t>=1)ketThuc();
    }
    const W=ve.clientWidth,H=ve.clientHeight, expl=giai();
    if(!W||!H)return;
    if(phong){
      if(phong.hien(i,expl)){
        raw=null;gocDoc.hidden=can.hidden=true;vat.hidden=ban.hidden=legend.hidden=true;
        cham.hidden=tua.hidden=phat.hidden=expl;quay.hidden=true;
        phat.disabled=tua.disabled=s.dau==null;
        tua.value=s.t*1000;tua.setAttribute('aria-label',m.truc);
        cham.setAttribute('aria-pressed',String(!!s.cham));
        set(phat,play?'Dừng':s.t>=1?'Xem lại':s.t?'Tiếp tục':'Phát');
        const caption=phong.frame(i,s,dt,play,expl);
        set(doc,caption);tua.setAttribute('aria-valuetext',caption);
        capSo();key='';return;
      }
    }
    const oLo=m.trenSan&&!expl&&!s.xemHat;
    duDoanLi.hidden=!oLo;
    const anThanh=!oLo||!tuChinh||s.dau==null||s.xong||s.kiem;
    if(m.trenSan)thamSo.querySelector('input').disabled=!!s.xong||s.dau==null||!!s.kiem;
    if(!anThanh){
      tang.disabled=s.v>=10;giamLi.disabled=s.v<=0;
    }
    san.classList.toggle('vd-li',!!m.trenSan&&!expl);
    ve.setAttribute('aria-label',oLo?'Đối chiếu nhãn với phiếu kiểm nghiệm lô B':'Mô hình. Kéo để xoay, chạm để chọn hạt.');
    if(thamSo.hidden!==anThanh)thamSo.hidden=anThanh;
    san.classList.toggle('li-manual',!anThanh);
    if(lop?.frame(i,s,expl,dt)){veChuan=false;raw=null;capSo();gocDoc.hidden=true;dirty=true;return}
    const sig=[W,H,s.t,zoom.zoomPct(),expl].join('/');
    if(!dirty&&!chuyen&&key===sig)return;
    key=sig;dirty=false;
    const stt=expl?{...s,t:1,kiem:true,chon:b.tachLop&&i===0?0:s.chon}:{...s,daKiem:!!s.kiem,kiem:!!s.xong};
    const ung=!!m.dauHieu&&!expl,life=ung&&!s.xemHat;
    doiKieu(expl?[]:cheDo(b.code,i,s));
    san.classList.toggle('h13-ung',ung||expl||!kieuXem.hidden);
    gocDoc.hidden=!expl;
    if(expl)[...gocDoc.children].forEach((el,n)=>el.setAttribute('aria-pressed',String((s.gocDoc??0)===n)));
    mau.hidden=expl||!m.mau;
    chon.hidden=expl||!m.nut;
    if(m.tenNut)set(chon,m.tenNut(s));
    san.style.setProperty('--mau',m.mau&&!expl?(m.mau.length*31+9)+'px':'0px');
    san.classList.toggle('h13-doi-song',life);
    san.classList.toggle('h13-co-anh',life&&!!m.anh);
    docMoc.hidden=!ung||!!m.trenSan&&life&&(s.dau==null||s.xong);
    loA.hidden=loB.hidden=!m.trenSan||!life||s.dau==null||s.xong||s.kiem;
    if(oLo){
      loA.hidden=loA.hidden||s.dauHieu!=null;
      stt.xemA=xemA;
      loA.setAttribute('aria-pressed',String(xemA));
      loB.setAttribute('aria-pressed',String(tuChinh));
      set(loB,tuChinh?'Ẩn thanh kéo':'Tự chỉnh %');
    }
    if(ung){
      set(doi,m.trenSan?(life?soHatNhan:'Về lô mẫu'):life?(m.them?'Xem mạch':'Xem mô hình hạt'):(m.them?'Về bánh xe':'Về tình huống'));
      doi.disabled=s.dau==null;
      moc.forEach((el,k)=>{
        el.hidden=!!m.trenSan||m.thucHanh==='10-15';
        el.disabled=s.dau==null||!!m.trenSan;
        set(el,m.moc[k]);
        el.setAttribute('aria-pressed',String(s.t===k/2));
      });
    }
    raw=expl?giaiThich(b,s):quanSat(b.code,i,stt,b.ve(i,stt,ds));san.classList.toggle('co-gian',!!raw.doCaoChuan);
    if(!expl&&m.soi&&s.thu.includes(s.chon)&&s.dau!=null){
      raw.chu=m.mau[s.chon]+' · Sôi ở khoảng '+nhietDo(m.soi[s.chon])+' (1 atm)';
      delete raw.soDong;
    }
    capSo();
    piTrai.hidden=!raw.hePi;
    piVe.hidden=!raw.hePi||s.dau==null;
    if(raw.hePi){
      if(s.dau==null){raw.vung=[];delete raw.doCaoChuan}
      for(const el of [...piChon,...piGoc])el.disabled=s.dau==null;
      piChon.forEach((el,k)=>el.setAttribute('aria-pressed',String((s.hePi||0)===k)));
      piGoc.forEach((el,k)=>el.setAttribute('aria-pressed',String(!s.yaw&&!s.pitch&&(k?s.t>=.94:s.t<=.42))));
    }
    const plan=expl?null:kichBan(b.code,i,stt,raw);
    can.hidden=!plan||expl||life;quay.hidden=life;
    can.setAttribute('aria-pressed',String(!s.tatCan));
    set(can,s.tatCan?'Toàn cảnh':'Cận tự động');
    raw.kichBan=expl||zoom.zoomPct()>100?null:plan;
    const vue=bieuDien(raw,tenKieu,b.code,s);
    if(tenKieu==='Đo góc')thuocGoc(vue,doGoc,s.xong);
    const pos=vue.phang?{...s,yaw:0,pitch:0}:s;
    c=chieuCanh(vue,ve.clientWidth,ve.clientHeight,pos);
    if(chuyen){
      chuyen.dt+=dt;
      if(chuyen.dt>=.46||play||s.t!==1||giam())chuyen=null;
      else c=noiCanh(chuyen.cu,c,chuyen.dt/.46);
    }
    ve.dataset.chuyen=chuyen?'dang-chuyen':'dung';
    view.ve(c);oBan(c);veChuan=true;
    if(doiLop){vaoCanh(ve,tam,!life);doiLop=false}
    thuc.hidden=!life;doThiLop.hidden=!life||!m.them;
    dock.hidden=!life||!m.thucHanh;
    san.classList.toggle('vd-task',!dock.hidden);
    solid.hidden=true;
    if(life&&(m.trenSan||m.thucHanh))dungKhoi();
    if(!dock.hidden){
      set(guide,s.dau==null?'Em hãy chọn dự đoán trước.':s.xong?'Em đã hoàn thành.':s.kiem?'Xem lại câu sai rồi chọn lại.':du(m,s)?'Em đã quan sát xong.':notice&&notice!==m.lam?notice:nhac(m.thucHanh,s));
      for(const el of dock.children){
        const k=el.dataset.vd;if(!k)continue;
        el.disabled=s.dau==null||!!s.xong;
        const a=s.so||{};
        if(k==='khoa')set(el,a.dong?'Ngắt mạch':'Đóng mạch');
        if(k==='luc')set(el,a.manh?'Giảm lực':'Tăng lực');
        if(k==='doc'&&m.thucHanh==='12-31')set(el,'Ghi chiều electron · '+(Number(!!a.thuan)+Number(!!a.nguoc))+'/2');
        if(k==='ghim')set(el,'Ghim số đo · '+(Number(!!a.cham)+Number(!!a.roi))+'/2');
        el.setAttribute('aria-pressed',String(k==='khoa'?!!a.dong:k==='doi'?!!a.dao:k==='ghim'?!!(a.cham||a.roi):a[k]!=null&&a[k]!==false));
      }
    }
    if(!life&&thuc.firstElementChild)thuc.replaceChildren();
    if(doThiLop.hidden&&doThiLop.firstElementChild)doThiLop.replaceChildren();
    if(life){
      const khoi=(!dock.hidden||m.trenSan)&&dungCu?.(m.thucHanh||b.code.slice(4),stt,thuc.clientWidth,thuc.clientHeight,zoom.zoomPct()/100);
      solid.hidden=!khoi;
      const cu=m.trenSan?thuc.querySelector('.li-kim'):null;
      thuc.innerHTML=m.hinhTinhHuong?.(stt,raw) ?? doiSong(b.code,stt,raw,flat,khoi);
      if(m.trenSan&&!giam()){
        const kim=thuc.querySelector('.li-kim');
        if(kim&&(!cu||cu.dataset.lo!==kim.dataset.lo||!tuChinh&&cu.dataset.goc!==kim.dataset.goc)){
          thuc.querySelector('[data-vd=loB] .li-sticker')?.animate?.([{transform:'translateY(-18px)',opacity:0},{transform:'translateY(0)',opacity:1}],{duration:300});
          const tu=cu?.dataset.goc||'0';
          kim.animate?.([{transform:'rotate('+tu+'deg)'},{transform:kim.style.transform}],{duration:580,easing:'cubic-bezier(.2,.85,.22,1)'});
        }
      }
      thuc.setAttribute('aria-label',m.ten+' · '+(m.trenSan?buocLi(stt)+' · '+raw.chu:m.thucHanh?m.hd:raw.chu));
      if(!doThiLop.hidden)doThiLop.innerHTML=doThi(s.t);
      thuc.firstElementChild.style.transform='scale('+zoom.zoomPct()/100+')';
    }
    legend.hidden=life;
    if(life||raw.hePi){
      vat.hidden=!life||!m.anh;ban.hidden=true;
      if(!vat.hidden){
        const img=vat.querySelector('img');
        for(const el of [img,lon.querySelector('img')]){
          if(el.src!==src)el.src=src;
          el.alt=b.vat;
        }
        set(vat.lastChild,b.vat);
      }
    }
    const lapQue=life&&m.thucHanh==='10-15';
    cham.hidden=tua.hidden=phat.hidden=expl||!!m.trenSan||lapQue;
    soQue.hidden=!lapQue;
    if(lapQue){
      const {trai=0,giua=0,phai=0}=s.so||{};
      const sigma=trai+phai+Math.min(giua,1),pi=Math.max(giua-1,0);
      set(soQue,'Đã lắp '+sigma+' que σ và '+pi+' que π');
    }
    ve.dataset.tyLe=String(c.can?.he??1);
    ve.dataset.dich=c.can?.ten||'';
    const el=[...new Set(vue.hat.map(x=>x.el))].join(',');
    if(label!==el||!legend.childElementCount){
      label=el;legend.replaceChildren(...el.split(',').map(t=>h('b',{},h('i',{style:'--m:'+mauHat(t)}),t)));
    }
    const ket=life&&s.xong;
    const viec=ket?m.ket:loiNhac||(s.dau==null?m.dich:du(m,s)?s.kiem?'Em hãy sửa câu sai':daChon(m,s)?'Bấm “'+nhanKiem(b,m)+'” để xem kết quả':s.dauHieu==null?'Chọn điều em vừa quan sát được':'Chọn lý do':m.lam);
    set(doc,life&&m.trenSan?dieuKhienLi():ung&&!life&&loiNhac&&!m.them&&!m.trenSan?loiNhac:life&&!m.them&&!m.trenSan?viec:c.can?.u>.12?(W<480?'':'Cận cảnh · ')+c.can.ten:vue.chu||m.ten);
    if(s.kiem&&s.xong)notice='';
    [...mau.children].forEach((el,n)=>el.setAttribute('aria-pressed',String(stt.chon===n)));
    cham.setAttribute('aria-pressed',String(!!s.cham));
    phat.disabled=tua.disabled=s.dau==null||expl||!!khoa(i);
    if(life&&m.thucHanh==='12-31'&&!s.so?.dong)phat.disabled=true;
    set(phat,play?'Dừng':s.t>=1?'Xem lại':s.t?'Tiếp tục':'Phát');
    tua.setAttribute('aria-label',life&&m.thucHanh==='11-26'?'Nhiệt độ':m.truc||'Tua mô hình');
    if(life&&m.thucHanh==='11-26')tua.setAttribute('aria-valuetext',nhietDo(nhiet(s.t)));
    else if(m.truc)tua.setAttribute('aria-valuetext',raw.chu);
    else tua.removeAttribute('aria-valuetext');
    tua.value=s.t*1000;if(!life){const drawn=c;requestAnimationFrame(()=>{if(c===drawn)lopPhu(ve.clientWidth,ve.clientHeight)});}
  }
  const lab={proc,act:(_,id,v)=>act(id,v),stage:{onFrame:view.onFrame},...zoom};
  if(lop)for(const name of ['zoomPct','zoomBy','zoomReset']){
    lab[name]=(...args)=>lop.active?lop[name](...args):zoom[name](...args);
  }
  zoomBox(lab,st);view.onFrame(frame);
  view.onFrame(()=>{if(veThay){const x=veThay;veThay=null;try{view.ve(x)}catch{choChup=''}}});
  const bonVung={get dai(){return thuc.hidden?legend:doc},hop:()=>({W:san.clientWidth,H:san.clientHeight,cot:hop(!piTrai.hidden?piTrai:vat.hidden?ban:vat,san),dai:hop(thuc.hidden?legend:doc,san),vong:hop(ve,san),ket:hop(foot.lastChild,san),trucTiep:true})};
  // Một lần xoay dùng đúng phép đổi khung của bài, kể cả khi đổi tỉ lệ ngang/dọc.
  const doKhung=view.khungQuay;
  view.khungQuay=goc=>{
    if(!raw||c?.phang)return doKhung(goc);
    if(!goc&&!c?.can){
      const k=doKhung(goc);
      if(!k||!c?.ghi.some(g=>g.r))return k;
      const nhan=c.ghi.filter(g=>g.r).map(g=>[...view.chieuDiem(g.p).slice(0,2),g.r*view.pxMoiDonVi()]);
      return {...k,bao:[...(k.bao||[]),...nhan]};
    }
    if(!goc){
      const k=doKhung(0),px=view.pxMoiDonVi();
      const dich=[...c.hat,...c.e].filter(h=>c.can.ids.includes(h.id)).map(h=>{
        const [x,y]=view.chieuDiem(h.p);
        const scale=flat?px:px/(1-h.p[2]*2*Math.tan(Math.PI/60)*px/ve.clientHeight);
        return [x,y,scale*(h.r??.12)];
      });
      return {...k,dich};
    }
    const W=ve.clientWidth,H=ve.clientHeight,r=chieuCanh(bieuDien(raw,tenKieu,b.code,s),W,H,s,goc);
    const diem=(p,R)=>{
      const k=r.fit.px/(flat?1:1-p[2]*2*Math.tan(Math.PI/60)*r.fit.px/H);
      return [W/2+p[0]*k,H/2-p[1]*k,R*k];
    };
    const dia=r.hat.map(h=>diem(h.p,h.r)),bao=[...r.vong.map(x=>diem(x.tam,x.r)),...r.ghi.filter(g=>g.r).map(g=>diem(g.p,g.r))];
    const dich=r.can?[...r.hat,...r.e].filter(h=>r.can.ids.includes(h.id)).map(h=>diem(h.p,h.r??.12)):null;
    return {W,H,dia,bao,dich,ok:[...dia,...bao].every(([x,y,r])=>x-r>=-1&&x+r<=W+1&&y-r>=-1&&y+r<=H+1)};
  };
  function nhanHien(){
    if(thuc.hidden)return [doc];
    const {moc,dong}=nhanNguon(b.code.slice(4),s);
    const chu=[...thuc.querySelectorAll('text')].map(el=>el.textContent).filter(v=>!dong.includes(v));
    return [doc,{textContent:[moc,...chu].join(' ')}];
  }
  ganKiemHat(()=>({kiemVat:lop?.active?lop.kiem:null,view,canh:c,san,bonVung,cotCan:thuc.hidden||!!(m.anh&&san.clientWidth>560),tinhHuong:thuc.hidden?null:thuc,thuoc:{el:thuoc},facts,
    chu:nhanHien(),nhanDong:doc,vanBanKiem:[...document.querySelectorAll('.h13-note')].map(n=>n.textContent).join(' '),
    traLoiChinh:giai()&&b.code.startsWith('CHEM')?b.traLoiChinh||'':null,
    goc:c?.goc||[],an:m?[m.chot,machMan(b,i)?.vay].filter(Boolean).map(v=>({s:v,hien:s.xong||giai()})):[],
    bang:c?kiemBang(c):[],tamNoi:()=>[],trucTiep:true}));
  function thanh(j){
    const a=b.ds[j],t=state(j),[ten,min,max,step,fmt]=a.range;
    const input=h('input',{type:'range',class:'h13-ty-le',min,max,step,value:t.v,'aria-label':ten});
    const text=h('strong');
    const capSo=()=>{set(text,(a.trenSan?'Thử B · ⁶Li':ten)+' · '+fmt(t));input.setAttribute('aria-valuetext',String(fmt(t)))};
    capSo();
    input.onkeydown=ev=>{if(ev.key.startsWith('Arrow'))ev.stopPropagation()};
    input.oninput=()=>{
      const truoc=du(a,t);
      if(a.trenSan){
        if(t.xong||t.dau==null)return;
        xemA=false;thuTiLe(t,+input.value);notice='';
      }else t.v=+input.value;
      dirty=true;capSo();
      /* Thẻ chỉ thay trạng thái khi đi qua biên. Thanh nằm ngoài thẻ này. */
      if(a.dieuKien)return;
      if(a.trenSan&&truoc!==du(a,t)){
        notice='';
        capNhat();
      }
    };
    input.onchange=()=>{if(!t.xong)xoaSau(j);shell.save();if(a.dieuKien)shell.refresh()};
    return h('label',{class:'h13-range'},text,input);
  }
  const daThay=new Map();
  return {lab,isDone:done,enter:vao,
    renderCard(j,host){
      const t=state(j),a=b.ds[j],nd=b.hocThuat ?? hocThuat[b.code];
      if(j!==b.ds.length-1&&nd.man.includes(j)&&!a.moRong)host.append(h('span',{class:'h13-nang'},'Mở rộng'));
      if(a.dich)host.append(h('div',{class:'h13-dich','data-gon':!!machMan(b,j)&&!a.dauHieu},h('b',{},a.dauHieu?'Tình huống':'Mục tiêu'),h('span',{},a.dich)));
      if(!a.trenSan)host.append(h('h2',{class:'lk-q'},a.q));
      else if(!t.xong){
        const buoc=t.dau==null?0:!du(a,t)||t.dauHieu==null?1:2;
        host.append(h('ol',{class:'li-guide'},...['So sánh hai số trên phiếu','Thử nhãn cho lô B','Giải thích và kiểm tra'].map((txt,k)=>h('li',{class:k===buoc?'active':k<buoc?'done':''},txt))));
      }
      /* Mạch bài: vì sao làm, cách làm, em thấy, vậy. Lời ở mach_bai.js. */
      const mb=machMan(b,j);
      if(mb?.vi)host.append(h('p',{class:'h13-vi'},mb.vi));
      if(phong)host.append(phong.nguon(j));
      if(!t.xong)host.append(h('p',{class:'lk-ctx'+(mb?' h13-cach':'')},mb?.nhin||a.quanSat||a.hd||'Kéo để xoay mô hình. Chạm vào hạt để đánh dấu, chạm lại để bỏ.'));
      if(a.lap&&t.dau!=null){
        const count=t.lap??=[0,0,0];
        const hop=h('details',{class:'h13-them'},h('summary',{},'Tự lắp p, n, e'));
        const ketQua=h('p',{role:'status'}),gan=btn('Xem mẫu',()=>{
          const k=a.lap(count);if(k>=0)act('mau',k);
        },'h13-btn chinh');
        const nut=['p','n','e'].map((ten,j)=>btn(ten,()=>{
          count[j]=(count[j]+1)%[5,6,5][j];cap();shell.save();
        },'h13-btn'));
        function cap(){
          nut.forEach((el,j)=>set(el,['p','n','e'][j]+' · '+count[j]+' +'));
          const [p,n,e]=count,k=a.lap(count);
          gan.disabled=k<0;
          set(ketQua,'Z = '+p+' · A = '+(p+n)+' · q/e = '+(p-e)+' · '+(a.mau[k]||'Ngoài ba mẫu'));
        }
        cap();hop.append(h('p',{},'Bấm để thêm từng hạt. Bấm tiếp sau số lớn nhất để về 0.'),...nut,ketQua,gan);
        hop.open=!!t.moLap;hop.ontoggle=()=>t.moLap=hop.open;host.append(hop);
      }
      if(a.dauHieu&&ds.luotCu&&!t.xong)host.append(h('p',{class:'lk-ctx'},'Bài đã được cập nhật. Em hãy thử lại nhé.'));
      if(t.dauVao&&b.ds[j-1].mau)host.append(h('p',{class:'lk-ctx'},'Từ bước trước · '+b.ds[j-1].mau[t.dauVao.mau]));
      if(t.dau!=null&&!t.kiem)host.append(h('p',{class:'h13-doan'},a.trenSan?'Em dự đoán '+(t.doan?'có thể dùng lại nhãn A.':'lô B cần nhãn khác.'):'Em đã chọn “'+a.chon[t.doan]+'”.'));
      if(a.trenSan&&t.dau!=null){
        const bang=h('div',{class:'li-record'},h('b',{},'Các nhãn đã thử'));
        for(const x of [7.59,...(t.nhanDaThu||[])]){
          const nhan=x===7.59?'7,59%':soLi(x)+'%';
          bang.append(h('div',{class:x===2.6?'match':''},h('span',{},nhan+' ⁶Li'),h('strong',{},inKhoiLuong(x)),h('span',{},x===2.6?'Khớp':x<2.6?'Cao':'Thấp')));
        }
        host.append(bang);
      }
      const thay=emThay(b,j,t);
      if(thay.length)host.append(h('div',{class:'h13-thay'},h('b',{},'Em thấy'),
        h('ul',{},...thay.map(x=>x.ten?h('li',{},h('span',{},x.ten),h('em',{},x.chu)):h('li',{},x.chu)))));
      /* Dòng mới hiện thì cuộn thẻ tới đó, để điều vừa thấy không nằm khuất dưới mép thẻ. */
      const muc=thay.length+(t.xong?100:0);
      if(mb&&daThay.has(j)&&daThay.get(j)<muc)requestAnimationFrame(()=>
        (host.querySelector('.h13-note.ok')||host.querySelector('.h13-thay'))?.scrollIntoView?.({block:'nearest'}));
      if(mb)daThay.set(j,muc);
      if(t.kiem&&t.xong&&mb?.vay)host.append(h('div',{class:'h13-note ok',role:'status'},
        h('b',{},'Vậy'),h('p',{class:'h13-vay'},mb.vay),h('div',{},phanHoi(a,t))));
      else if(t.kiem)host.append(h('div',{class:'h13-note'+(t.xong?' ok':' sai'),role:'status'},
        h('b',{},t.xong?'Kết quả':'Cần sửa'),h('div',{},phanHoi(a,t))));
      else if(notice&&notice!==a.lam)host.append(h('p',{class:'h13-note',role:'status'},notice));
      if(t.xong&&j===b.ds.length-1){
        const d=h('details',{class:'h13-them'},h('summary',{},'Mở rộng · '+nd.ten),h('p',{},nd.noiDung));
        if(a.them||a.moRong){
          const q=a.them||a.moRong;
          const ans=h('p',{role:'status'});
          const opts=q.chon.map((v,k)=>btn(v,()=>{t.them=k;phanTram();shell.save()},'h13-btn'));
          function phanTram(){
            opts.forEach((el,k)=>el.setAttribute('aria-pressed',String(k===t.them)));
            set(ans,t.them==null?'':t.them===q.dung?'Đúng. '+q.chot:'Sai. '+q.goi);
          }
          phanTram();
          d.append(h('p',{},q.q),h('p',{},a.them?'Hình trích một cầu nối, không vẽ đủ 50 mắt xích.':q.hd||''),...opts,ans);
        }
        d.open=!!t.docThem;d.ontoggle=()=>t.docThem=d.open;host.append(d);
      }
    },
    renderPanel(j,host){
      const t=state(j),a=b.ds[j];
      const p=h('div',{class:'h13-data'},h('h3',{class:'lk-sub'},a.ten),h('p',{},(b.hocThuat ?? hocThuat[b.code]).mucTieu),h('div',{},a.hd||a.lam));
      if(phong){host.append(phong.thongTin(j,t));return}
      if(a.hePi)p.append(h('p',{},'Chọn một hệ π ở cột trái. Dùng Dọc trục để đặt hai hạt nhân trên cùng đường nhìn. Màu chỉ dùng để phân biệt hai hệ.'));
      if(a.mau)p.append(h('div',{},a.mau.map((x,k)=>btn(x,()=>act('mau',k),'h13-btn'+(t.chon===k?' chinh':'')))));
      if(a.range&&!a.trenSan)p.append(thanh(j));
      p.append(h('div',{},'Dự đoán ban đầu · '+(a.chon[t.dau]||'Chưa chọn')),!a.hePi&&!a.dauHieu&&h('div',{},'Đã chọn '+t.dem.length+' hạt'));
      if(t.kiem)p.append(h('div',{class:'h13-note'+(t.xong?' ok':' sai')},phanHoi(a,t)));
      host.append(p);
    },
    mix:{sanRong:true,bid:'hat',bindScene:fn=>giai=()=>fn()==='2.0',
      taskGoal(j){return b.ds[j]?.dich},
      stageHint(j){
        if(!b.ds[j]?.trenSan||!s||s.xemHat)return;
        if(s.dau==null)return 'So hai số trên phiếu rồi chọn dự đoán dưới hai lọ.';
        if(s.kiem)return 'Em chỉ cần sửa câu sai. Kết quả sẽ cập nhật ngay.';
        if(s.dauHieu==null)return 'Thử từng nhãn và so số đo với mục tiêu của lô B.';
        if(s.lyDo==null)return 'Bấm “'+soHatNhan+'” để đếm proton và neutron của mỗi loại.';
        return 'Bấm “'+nhanKiem(b,m)+'” để xem em đã chọn đúng nhãn và giải thích đúng chưa.';
      },
      verdict(){
        return s&&!giai()&&!khoa(i)?danhGia(m,s):null;
      },
      observations(tab,pane){
        if(pane!==paneSo)htmlSo=null;
        paneSo=pane;tabSo=tab;capSo();
      },
      reset:datLai,
      nextAction(){
        const viec=s&&!play&&viecTiep(m,s);
        if(!viec)return;
        return {label:viec.label,act:()=>{
          if(viec.dungCu)return act('outil');
          if(viec.veMoc){
            s.v=m.v0;s.t=0;notice='Đã về pH 6. Bấm “Phát” để chạy mẫu.';capNhat();return;
          }
          if(viec.k!=null)return act('mau',viec.k);
          const input=thamSo.querySelector('input');
          input?.scrollIntoView({block:'nearest'});input?.focus();
        }};
      }}
  };
}
