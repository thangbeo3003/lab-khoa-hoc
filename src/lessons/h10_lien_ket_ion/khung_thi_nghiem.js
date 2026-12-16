import { manBong } from '../../kit/hat/bong_bong.js';
import { cauBaoChieu, trucMay, chieu, tru } from '../../kit/hat/du_lieu.js';
import { vatK1 } from './vat_khoanh.js';

import { moCauTruc } from './ket_qua_cap.js';
import { MANG } from './mo_hinh.js';
import { em } from '../../kit/hat/quan_sat.js';

// Cầu dùng cùng chất liệu với tinh thể. Chỉ thu nhỏ tâm khi cần đọc từng lớp e.
// Giữ toạ độ tương đối giữa các electron, hạt nhân và trung trực khi xoay cả cặp.
export function canCap(c,W,H,tren,day) {
  const [A,B]=c.hat, d=B.p[0]-A.p[0], ion=A.el==='Na';
  const t=c.giay, vo=c.xemVo ? 1 : em(t/.46)*(1-em((t-3.04)/.56));
  const daGan=t>=2.8;
  c.hienVo=vo;
  const tiLe=ion ? MANG.hat.find(h=>h.el==='Na').rQue/MANG.hat.find(h=>h.el==='Cl').rQue : .68;
  const banKinh=daGan ? (ion ? 2.48 : 1.06) : (ion ? 2.15 : 1.78);
  const r=[banKinh*(daGan ? tiLe : ion ? 1.2 : .68),banKinh];
  const R=c.hat.map((h,i)=>{
    h.r=r[i]*(1-vo)+(h.el==='H' ? .55 : .76)*vo;
    // Vỏ thứ ba của Na mờ dần rồi biến mất. Tâm không nhảy khi bỏ vỏ.
    const voNgoai=Math.max(...c.vong.filter(x=>x.tam===h.p).map(x=>x.r*(1-em(((x.mo||0)-.90)/.10))));
    return r[i]*(1-vo)+voNgoai*vo;
  });
  for(const x of [...c.vong,...c.e]) x.mo=1-(1-(x.mo||0))*vo;
  if (!vo) c.vong=[];
  if (daGan && !ion && vo<.5) c.lien.push({a:A.id,b:B.id,kieu:'don'});
  const rong=Math.max(1,W-126), cao=Math.max(1,Math.min(H*.635,day-tren-18));
  const khung=a=>[Math.max(2*R[0],2*R[1],d*Math.cos(a)+R[0]+R[1]),Math.max(2*R[0],2*R[1],d*Math.sin(a)+R[0]+R[1])];
  let lo=0,hi=Math.PI/2;
  for(let i=0;i<16;i++){
    const a=(lo+hi)/2, [w,h]=khung(a);
    if(w*cao>h*rong) lo=a; else hi=a;
  }
  const [w,h]=khung(hi), k=Math.min(rong/w,cao/h), u=Math.cos(hi), v=Math.sin(hi);
  c.fit.px=k;
  const dx=w/2-Math.max(d*u/2+R[1],R[0]-d*u/2);
  const dy=h/2-Math.max(d*v/2+R[1],R[0]-d*v/2)+(H-tren-day)/(2*k);
  const chieuCap=([x,y,z])=>[dx+u*x-v*y,dy+v*x+u*y,z];
  for(const p of new Set([...c.hat,...c.e].map(x=>x.p))) {
    const [x,y]=chieuCap(p);
    p[0]=x; p[1]=y;
  }
  c.trungTruc=[chieuCap([0,-.82,0]),chieuCap([0,.82,0])];
  for(const x of c.chip) {
    if(x.id==='A'||x.id==='B') {
      const i=Number(x.id==='B'),p=c.hat[i].p;
      x.p=[p[0]+(i?1:-1)*(R[i]+.12*vo+28/k),p[1],0];
    }
    if(x.id==='so-cap') x.p=[(W/2-64)/k,(H/2-day+20)/k,0];
    if(x.id==='dA'||x.id==='dB') {
      const i=Number(x.id==='dB'),p=c.hat[i].p;
      x.p=[p[0]+(i?1:-1)*(R[i]+.12*vo+28/k),p[1]+31/k,0];
    }
  }
  for(const m of c.mui) {
    const y=Math.max(...R)+.12*vo+12/k;
    m.tu=chieuCap([-d/2,y,0]); m.den=chieuCap([d/2,y,0]);
  }
  moCauTruc(c,W,H,tren,day);
}

// Đo sau khi bóc, xoay lớp hoặc cắt. Tăng khung ngay để ion không vượt
// kính, thu về từ từ khi khối đã xếp xong. Cả hai bộ vẽ dùng cùng khung.
export function soiMang(c, truoc, dt) {
  const b = cauBaoChieu(c.hat, c.cam);
  if (truoc) {
    const f = 1 - Math.exp(-9 * dt);
    b.c = b.c.map((v,i) => truoc.c[i] + (v - truoc.c[i]) * f);
    const can = Math.max(...c.hat.map(h => Math.hypot(...h.p.map((v,i) => v - b.c[i])) + h.r));
    b.r = Math.max(can, truoc.r + (can - truoc.r) * f);
  }
  // Đo cả đường kính ion theo hai trục màn hình, không dùng đường chéo khối.
  b.nua = nuaMoHinh(c,b);
  c.khoanh = { vat: vatK1(), bong: [{ ...b, tiLeHat: .95 }], uuTienHat: true, xoay: true, khongVien: true };
  c.bong = false;
  return b;
}

function nuaMoHinh(c,b,i) {
  const truc = trucMay(c.cam);
  const nua = [0,0];
  for (const h of c.hat) {
    if (i!=null && h.b!==i) continue;
    const p = chieu(tru(h.p,b.c),truc);
    for (let i=0; i<2; i++) nua[i] = Math.max(nua[i],Math.abs(p[i])+h.r);
  }
  return nua;
}

// Dùng kích thước mạng ở cuối lượt để chuyển động phóng K1 vẫn liên tục.
export function canMoBai(c) {
  if (c.k1 < .62) return;
  const b = c.khoanh.bong[0], t = Math.min(1,(c.k1-.62)/.3);
  b.nua = nuaMoHinh(c,b).map(x=>b.r+(x/c.sMang-b.r)*t);
}

// So sánh ở cùng một độ phóng. Mẫu nước thật đã nằm ở cột trái.
// Không nối ảnh giọt nước sang methane.
export function soiCum(c) {
  const ten = id => c.chip.find(x => x.id === id).s;
  // Chừa biên cho dao động nhiệt để máy quay không co giãn theo nhịp rung.
  const bong = c.tamCum.map((tam,i) => ({
    c:tam, r:4.9 + c.gianCum, nhan:ten(i ? 'c' : 'w'),
  }));
  canHaiCum(c,bong);
  c.khoanh = { khongVien:true, vat: { canh:'cot', cot:true }, bong, doiChieu:ten('T'), xoay:true };
  c.chip = [];
}

function canHaiCum(c,bong) {
  const truc = trucMay(c.cam);
  for (const [i,b] of bong.entries()) {
    const hat = c.hat.filter(h=>h.b===i);
    const y = hat.map(h=>chieu(tru(h.p,b.c),truc)[1]);
    b.tren = Math.max(...hat.map((h,j)=>y[j]+h.r));
    b.duoi = Math.max(...hat.map((h,j)=>h.r-y[j]));
    b.rong = nuaMoHinh(c,b,i)[0];
  }
}

// Dùng chung tỉ lệ để so sánh muối và sáp. Nhiệt độ và kết quả ở thanh dưới.
export function canGiaiThich(c) {
  if (c.k4) {
    const k=c.khoanh, b=k.bong[0];
    b.nhan='';
    b.tiLeHat=.95;
    c.cam={yaw:24,pitch:22};
    const t=trucMay(c.cam);
    // 2 điện cực dày 0,25, cao 7, sâu 3,2. Đặt dấu cực ngay trên bản cực.
    const diem=[...c.hat];
    for(const {p} of c.vatTT) {
      for(const y of [-3.5,3.5]) for(const z of [-1.6,1.6]) diem.push({p:[p[0],y,z],r:.125});
    }
    const ys=diem.map(h=>chieu(h.p,t)[1]);
    const tren=Math.max(...ys.map((y,i)=>y+diem[i].r));
    const duoi=Math.max(...ys.map((y,i)=>diem[i].r-y));
    b.c=t.len.map(x=>x*(tren-duoi)/2);
    b.nua=[6.15,(tren+duoi)/2];
    k.trangThai=c.chip.find(x=>x.id==='den')?.s;
    c.chip=c.chip.filter(x=>x.id!=='den');
    for (const x of c.chip) x.p[1]=-1.9;
    k.thietBi=k.khongVien=true;
    return;
  }
  const ten = id => c.chip.find(x=>x.id===id)?.s;
  const thietBi=!!(c.k2 || c.k3);
  if (!thietBi) {
    for(const h of c.hat) h.b=Number(h.id.startsWith('p'));
    c.khoanh={vat:{canh:'cot',cot:true},bong:[{c:[0,0,0],r:8.4},{c:[11,0,0],r:8.4}], xoay:true};
  }
  const k=c.khoanh;
  k.khongVien=true;
  k.thietBi=thietBi;
  k.doiChieu=ten('T') || ten('day') || true;
  k.bong[0].nhan=ten('muoi') || 'NaCl';
  k.bong[1].nhan=ten('nen') || 'Paraffin';
  canHaiCum(c,k.bong);
  c.chip=[];
}

// Khi dịch khung phóng sang hạt muối, chỉ đặt nhãn cho phần mạng còn thấy.
// Tọa độ tính lại theo từng khung hình, nên thu nhỏ sẽ hiện lại đủ nhãn.
export function nhanTrongKhung(c, L) {
  const v = L?.cuaSo;
  if (!v) return c.chip;
  const truc = trucMay(c.cam);
  return c.chip.filter(chip => {
    const [x,y] = manBong(chip.p, L.cl[0], L.bong[0], truc);
    const le = chip.id === 'tam' ? 36 : 14;
    return x >= v.l+le && x <= v.r-le && y >= v.t+14 && y <= v.b-14;
  });
}

// Giữ cốc và thao tác thả trong cột, chừa phần bên phải cho chuyển động của các ion.
export function canHoaTan(c) {
  const b = c.khoanh.bong[0];
  const {c:tam} = cauBaoChieu(c.hat,c.cam);
  b.c = tam;
  b.nua = nuaMoHinh(c,b);
  b.tiLeHat = .95;
  b.nhan = '';
  c.khoanh.thietBi = true;
  c.khoanh.khongVien = true;
}
