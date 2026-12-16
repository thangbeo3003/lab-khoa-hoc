// Chú thích chiếu từ cùng vị trí hạt đang vẽ. Lớp này không nhận sự kiện chuột.
import { manBong, heBong, chieuVat } from '../../kit/hat/bong_bong.js';
import { trucMay } from '../../kit/hat/du_lieu.js';
import { veElectron } from './chuyen_dong.js';
import { kep } from '../../kit/hat/quan_sat.js';

function duong(g,ds,net,mau,day=1.5) {
  g.save();g.lineJoin='round';g.lineCap='round';g.strokeStyle=mau;g.lineWidth=day;
  if(net)g.setLineDash([4,4]);
  g.beginPath();ds.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();g.restore();
}
function vien(g,[x,y],r,mo=1,net=false) {
  g.save();g.globalAlpha=mo;g.strokeStyle='#263157';g.lineWidth=1.5;
  if(net)g.setLineDash([3,4]);
  g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.stroke();g.restore();
}
function nhan(g,s,x,y) {
  g.save();g.font='600 13px "IBM Plex Sans",system-ui';g.textAlign='center';g.textBaseline='middle';
  g.lineWidth=4;g.strokeStyle='#f7fafb';g.strokeText(s,x,y);g.fillStyle='#1e2847';g.fillText(s,x,y);g.restore();
}
function lewis(g,c,v,t,net,W,H) {
  // Giữ khớp A và B với hai hạt nhân. Chỉ các electron hoá trị đi vào ký hiệu.
  const ds=c.congThuc,cap=ds.filter(e=>e.kh),x=W/2,y=H/2;
  const k=Math.min(1.4,Math.max(.76,(H-170)/200)), noi=ds.some(e=>e.chung);
  const gan=(a,b)=>a+(b-a)*t;
  g.fillStyle='rgba(236,240,244,'+t+')';g.fillRect(0,0,W,H);
  g.globalAlpha=t;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#202c49';
  g.font='600 '+Math.round(32*k)+'px "IBM Plex Sans",system-ui';
  const cham=(a,b)=>{g.beginPath();g.ellipse(a,b,3.3*k,3.3*k,0,0,Math.PI*2);g.fill();};
  const toa=cap.map((e,i)=>{
    const p=v.chieuDiem(c.hat[i].p),cx=gan(p[0],x+(i?1:-1)*(noi?42:65)*k),cy=gan(p[1],y);
    g.fillText(e.kh,cx,cy);
    if(e.ngoac){g.fillText('[',cx-37*k,cy);g.fillText(']',cx+37*k,cy);}
    if(e.q) {g.save();g.font='600 '+Math.round(20*k)+'px "IBM Plex Sans",system-ui';g.fillText(e.q,cx+(e.ngoac?53:31)*k,cy-23*k);g.restore();}
    if(!net) {
      const phia=[[26,0,0,1],[0,-24,1,0],[-26,0,0,1],[0,24,1,0]];
      const ben = noi ? (i===0 ? [2,1,3] : [0,1,3]) : [0,1,2,3];
      const vo=c.e.filter(a=>a.id.startsWith(c.hat[i].id+'e'));
      const rieng=c.e.find(a=>a.id==='e'+c.hat[i].id);
      if(!noi && rieng) vo.push(rieng);
      if(e.ngoac) vo.push(c.e.find(a=>a.id==='eA'));
      const ngoai=vo.slice(-e.e);
      for(let j=0;j<e.e;j++){
        const [u,b,dx,dy]=phia[ben[j%ben.length]], a=j+ben.length>=e.e&&j<ben.length?0:j<ben.length?-5:5;
        const p0=v.chieuDiem((ngoai[j]||c.e.at(-2)).p);
        cham(gan(p0[0],cx+(u+dx*a)*k),gan(p0[1],cy+(b+dy*a)*k));
      }
    }
    return [cx,cy];
  });
  if(noi){
    if(net) duong(g,[[toa[0][0]+18*k,toa[0][1]],[toa[1][0]-18*k,toa[1][1]]],false,'#202c49',3);
    else c.e.slice(-2).forEach((e,i)=>{const p=v.chieuDiem(e.p);cham(gan(p[0],x),gan(p[1],y+(i?1:-1)*6*k));});
  }
  nhan(g,net?'Đoạn công thức cấu tạo':noi?'Trích đoạn Lewis':'Ký hiệu Lewis',x,y+55*k);
}

// Chiếu hai electron của mỗi liên kết từ cùng các tâm đã dùng để vẽ cầu.
function veChiaSe(g,v,c) {
  const {chia,cap:[,tam]}=c.ketQua, k=v.pxMoiDonVi();
  const hs=c.hat.filter(h=>h.el==='H'), [x,y]=v.chieuDiem(tam.p);
  g.save();
  if(chia.dauCham>0) {
    g.globalAlpha=chia.dauCham;
    const r=Math.max(3.2,Math.min(7,k*.035));
    function cham(x,y,mau='#254893') {
      g.beginPath();g.arc(x,y,r,0,2*Math.PI);
      g.fillStyle=mau;g.fill();g.strokeStyle='#fff';g.lineWidth=1.2;g.stroke();
    }
    for(const h of hs) {
      const [a,b]=v.chieuDiem(h.p), d=Math.hypot(a-x,b-y);
      if(!d) continue;
      const dx=(a-x)/d,dy=(b-y)/d, u=h.chia;
      const gan=tam.r*k, xa=d-h.r*k, giua=gan+(xa-gan)*(chia.rieng ? .34 : .5);
      for(const i of [-1,1]) {
        const s=(i<0?gan+1.4*r:xa-1.4*r)*(1-u)+giua*u, lech=i*r*1.25*u;
        cham(x+dx*s-dy*lech,y+dy*s+dx*lech,i>0?'#bc590e':'#254893');
      }
    }
    if(chia.rieng) for(const dau of [-1,1]) for(const j of [-1,1])
      cham(x+dau*tam.r*k*.54+j*r*1.25,y-tam.r*k-1.4*r);
  }
  // Nét dựng tứ diện dừng ở mặt cầu, không tính là liên kết H–H.
  if(!chia.rieng && chia.moRong>0) {
    g.globalAlpha=Math.min(1,chia.moRong*6);
    g.beginPath();g.rect(0,0,g.canvas.width,g.canvas.height);
    for(const h of c.hat) {
      const [a,b]=v.chieuDiem(h.p);
      g.moveTo(a+h.r*k,b);g.arc(a,b,h.r*k,0,Math.PI*2);
    }
    g.clip('evenodd');
    for(const [i,h] of hs.entries()) for(const khac of hs.slice(i+1))
      duong(g,[v.chieuDiem(h.p),v.chieuDiem(khac.p)],true,'#788ca6',1.3);
  }
  g.restore();
}

// Sơ đồ phẳng chỉ biểu diễn cách nối và các cặp e, không đo góc ở đây.
function congThucDayDu(g,W,H,c,t,net) {
  const {m,chia}=c.ketQua, nuoc=chia.rieng>0, x=W/2, y=H/2-28;
  const k=Math.min(1.4,(H-145)/270,W/285);
  g.save();g.globalAlpha=t;g.fillStyle='#ecf0f4';g.fillRect(0,0,W,H);
  g.translate(x,y);g.scale(k,k);g.fillStyle='#202c49';
  g.font='bold 30px system-ui';g.textAlign='center';g.textBaseline='middle';
  g.fillText(m.cap[1],0,0);
  for(const [i,[a,b]] of [[-1,0],[1,0],[0,-1],[0,1]].entries()) {
    const rieng=i>=c.lien.length;
    if(!rieng)g.fillText('H',a*84,b*84);
    if(net) {
      if(!rieng)duong(g,[[a*19,b*19],[a*65,b*65]],false,'#202c49',3);
    } else for(const i of [-6,6]) {
      const d=rieng?26:42;
      g.beginPath();g.arc(a*d+b*i,b*d+a*i,3.5,0,2*Math.PI);g.fill();
    }
  }
  g.restore();
  nhan(g,(net?'Công thức cấu tạo':'Công thức Lewis')+' · '+(nuoc?'H₂O':'CH₄'),x,y+(nuoc?70:121)*k);
}

export function veGhiChu(g,W,H,c,kinh,v,{ion,luc,lewis:t,cauTao}) {
  if(c.congThuc && t) {
    if(c.ketQua?.chia) congThucDayDu(g,W,H,c,t,cauTao);
    else lewis(g,c,v,t,cauTao,W,H);
    return;
  }
  if(c.ketQua) {
    // Đánh dấu đúng đoạn nối giữa hai mặt cầu ban đầu.
    const {cap:[a,b],t,ion}=c.ketQua;
    const [x,y]=v.chieuDiem(a.p), [u,w]=v.chieuDiem(b.p), d=Math.hypot(u-x,w-y);
    const k=v.pxMoiDonVi(), ra=a.r*k, rb=b.r*k;
    if(d>ra+rb+5) {
      const p=s=>[x+(u-x)*s/d,y+(w-y)*s/d];
      g.save();g.globalAlpha=kep(t*4);
      duong(g,[p(ra),p(d-rb)],ion,'#da790a',ion?3:5);
      g.restore();
    }
    if(c.ketQua.chia) veChiaSe(g,v,c);
    return;
  }
  if(c.suivi) { veElectron(g,v,c); return; }
  if(c.matCat){
    const ds=c.matCat.map(p=>v.chieuDiem(p));ds.push(ds[0]);
    duong(g,ds,false,'#5869c3bb');g.fillStyle='#7181dd18';g.fill();
  }
  if(c.tachLop) return;
  if(!c.khoanh || c.khoanh.uuTienHat) {
    for(const h of c.hat){
      if(!h.p0 || Math.hypot(...h.p.map((x,i)=>x-h.p0[i]))<.4)continue;
      vien(g,v.chieuDiem(h.p0),Math.max(3,h.r*v.pxMoiDonVi()*.75),.47,true);
    }
    return;
  }
  const L=kinh.khoanh;if(!L)return;
  const o=L.bong[0], k=heBong(L.cl[0],o), truc=trucMay(c.cam), P=p=>manBong(p,L.cl[0],o,truc);
  if(c.k4?.den) {
    const den=c.khoanh.vat.ds.find(v=>v.id==='den');
    const [x,y,z]=den.p;
    const [cx,cy]=chieuVat([x,y+3.5,z],L.cam,L.vat);
    const [bx,by]=chieuVat([x,y+4.8,z],L.cam,L.vat);
    const r=2.2*Math.hypot(bx-cx,by-cy);
    const sang=g.createRadialGradient(cx,cy,0,cx,cy,r);
    sang.addColorStop(0,'#fffde7');sang.addColorStop(.22,'#fff398ee');
    sang.addColorStop(.45,'#ffc04d96');sang.addColorStop(1,'#ffb63a00');
    g.fillStyle=sang;g.fillRect(cx-r,cy-r,2*r,2*r);
  }
  if (c.k5 && c.k5.do>.39 && c.k5.do<1) {
    const [x,y]=chieuVat([0,5.6,0],L.cam,L.vat), u=(c.k5.do-.39)/.61;
    g.save();g.strokeStyle='#4794b2';g.lineWidth=1.6;
    for(const a of [u,u-.22]) if(a>0){
      g.globalAlpha=.7*(1-a);const r=L.vat.w*.18*Math.sqrt(a);
      g.beginPath();g.ellipse(x,y,r,r*.24,0,0,Math.PI*2);g.stroke();
    }
    g.restore();
  }
  g.beginPath();
  if (L.mauCot) g.rect(L.vung.l,L.vung.t,L.vung.r-L.vung.l,L.vung.b-L.vung.t);
  else g.arc(o.cx,o.cy,o.R-1,0,2*Math.PI);
  g.clip();
  if (c.k1!=null && c.k1<.88) {
    const a=1-kep((c.k1-.5)/.38),r=o.R*(.08+.12*a);
    g.globalAlpha=a;
    for(const x of [-1,1]) for(const y of [-1,1]){
      const px=o.cx+x*r,py=o.cy+y*r;
      duong(g,[[px-x*r*.42,py],[px,py],[px,py-y*r*.42]],false,'#5344cf',2);
    }
  }
  if (c.theo || c.k4?.dd || c.k5) {
    /* Viền rất mảnh để phân biệt H trắng với nền kính. */
    for(const h of c.hat) if(h.el==='H') vien(g,P(h.p),h.r*k,.22);
  }
  if (c.theo) {
    const h=c.theo,p=P(h.p),p0=P(h.p0),r=k*h.r;
    if(h.roi>.1) vien(g,p0,r,.68*h.roi,true);
    vien(g,p,r+4);vien(g,p,r+7,.28);
    if(luc&&h.quay>.7){
      g.save();g.globalAlpha=(h.quay-.7)/.3;
      for(const q of h.gan){
        const [x,y]=P(q),dx=x-p[0],dy=y-p[1],l=Math.hypot(dx,dy);
        const a=(r+5)/l,b=1-(h.nhan==='Cl⁻'?.31:.48)*k/l;
        if(a<b) duong(g,[[p[0]+dx*a,p[1]+dy*a],[p[0]+dx*b,p[1]+dy*b]],true,'#47596f');
      }
      const [x,y]=P(h.gan[0]);
      if(o.R>=125) nhan(g,h.dau,x-23,y-11);
      else nhan(g,h.dau,o.cx,o.cy-o.R*.78);g.restore();
    }
    const x=p[0]-r-14,y=p[1]-r-8;
    if (o.R<125) return;
    duong(g,[[p[0]-.8*r-3,p[1]-.6*r-3],[x,y],[x-8,y]],false,'#47596f',1.2);
    nhan(g,h.nhan,x-24,y);
  }
  if(c.k4?.dd && ion) {
    const h=c.hat.find(a=>a.id===ion);if(!h)return;
    const [x,y]=P(h.p),r=h.r*k+3,s=h.el==='Cl'?1:-1;
    vien(g,[x,y],r);nhan(g,h.nhan,x,y+r+11);
    const a=x+s*r,b=a+s*o.R*.15;
    duong(g,[[a,y],[b,y],[b-s*5,y-4],[b,y],[b-s*5,y+4]],false,'#4035b8',2);
  }
  if (c.k3?.cap && luc) {
    const tren=c.hat.filter(h=>h.b===0 && h.p0[1]>0);
    const a=tren.find(h=>h.p0[0]===0&&h.p0[2]>0);
    const b=a&&c.hat.find(h=>h.p0?.[1]===0&&h.el===a.el&&Math.hypot(h.p[0]-a.p[0],h.p[2]-a.p[2])<.05);
    if(b) for(const h of [a,b]) vien(g,P(h.p),h.r*k+3);
  }
}
