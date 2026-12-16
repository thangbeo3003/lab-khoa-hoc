// Mốc tính bằng giây minh hoạ. Bài và trang duyệt dùng chung hình học, không dùng chung điểm.
import { em, kep } from '../../kit/hat/quan_sat.js';
import { canhCap, trangThaiCum } from './mo_hinh.js';
import { NHIET_CUM } from './du_lieu_hat.js';

import { BAT_DAU_MO, MAU_CAP, buocChiaSe } from './ket_qua_cap.js';
export { giayCap } from './ket_qua_cap.js';
export const GIAY_CUM = 7.2;
export const GIAY_MANG = 6.4;
const doan = (t,a,b) => em((t-a)/(b-a));

// Thanh kéo điều khiển cả khoảng cách lẫn bước chuyển electron cuối.
export function mucKeo(t) {
  return .72 * doan(t,0,1.2) + .28 * kep((t-1.6)/1.2);
}
export function giayKeo(p) {
  if (p<=0) return 0;
  if (p>=.72) return 1.6 + 1.2 * kep((p-.72)/.28);
  // Hàm ngược của 3x² − 2x³.
  return 1.2 * (.5 - Math.sin(Math.asin(1-2*kep(p/.72))/3));
}
export function tenCap(id,t) {
  if (t<1.2) return 'Đưa hai nguyên tử lại gần';
  if (t<1.6) return id==='NaCl'?'Theo dõi electron màu cam':'Theo dõi hai electron';
  if (t<2.8) return id==='NaCl'?'Một electron chuyển sang Cl':'Hai nguyên tử góp chung một cặp electron';
  if(t>=BAT_DAU_MO) {
    if(id==='NaCl') return t>=5.7 ? MAU_CAP[id].ten : 'Tìm hai ion trong mạng có sẵn';
    const {soCap,rieng}=buocChiaSe(id,t);
    if(t<5.7) return rieng?'O có 6 e hoá trị · mỗi H có 1':'C có 4 e hoá trị · mỗi H có 1';
    if(t<9.7) return soCap+' liên kết '+(rieng?'O–H':'C–H');
    if(t<10.6) return rieng?'O đủ 8 e · mỗi H đủ 2 e':'4 cặp e tạo 4 liên kết C–H';
    return rieng?'Dạng gấp khúc · phân cực':'Tứ diện đều · không phân cực';
  }
  return id==='NaCl'?'Quan sát Na⁺ và Cl⁻':id==='CH'?'Cặp electron ở gần trung điểm':'Cặp electron lệch về O';
}
export function capTheoGio(id,t,hien=false) {
  const g=doan(t,1.6,2.8), kc=.72*doan(t,0,1.2)+.28*doan(t,2.3,2.8);
  const c=canhCap(id,{kc,g,hien});
  c.fit={c:[0,0,0],r:id==='NaCl'?6.65:5.05};
  c.giay=t; c.loaiCap=id;
  c.suivi=c.e.filter(e=>e.id==='eA'||(id!=='NaCl'&&e.id==='eB'));
  c.quang=doan(t,1,1.2)*(1-doan(t,2.8,3.25));
  return c;
}

export function veElectron(ctx,view,c) {
  const r=view.pxMoiDonVi();
  if (!c.hienVo) return;
  if (c.suivi.length===2 && c.giay>=1.2) {
    const [x,y]=view.chieuDiem(c.trungTruc[0]), [u,v]=view.chieuDiem(c.trungTruc[1]);
    ctx.save();ctx.strokeStyle='#566888';ctx.lineWidth=1.3;ctx.setLineDash([3,5]);
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();ctx.restore();
  }
  if (!c.quang) return;
  ctx.save();
  c.suivi.forEach((e,j)=>{
    const [x,y]=view.chieuDiem(e.p),R=Math.max(6,r*.22);
    const grad=ctx.createRadialGradient(x,y,R*.52,x,y,R*1.55);
    grad.addColorStop(0,j?'#326ada88':'#ff9d0ab0');grad.addColorStop(1,j?'#326ada00':'#ff9d0a00');
    ctx.globalAlpha=c.quang;ctx.fillStyle=grad;ctx.fillRect(x-R*2,y-R*2,R*4,R*4);
  });
  ctx.restore();
}

export function mangTheoGio(t) {
  return {xep:kep(t/1.6),boc:[kep((t-2.2)/1.3),kep((t-3.5)/1.3)],
    chipTam:t>=1.6, so:Math.max(0,1+Math.floor((t-4.8)/.24))};
}

export function cumTheoGio(t) {
  const [a,b,c,d]=NHIET_CUM.muc;
  const T=a+(b-a)*doan(t,.8,1.5)+(c-b)*doan(t,2.1,2.8)+(d-c)*doan(t,4.6,5.3);
  return {T,t,tachCH4:doan(t,.96,2.36),tachH2O:doan(t,5.07,6.47)};
}

// Chọn một mức bất kỳ trong lúc đang phát. Lấy mốc đầu từ khung hình hiện tại.
export function doiNhiet(dau,dich,t) {
  const s=trangThaiCum(dich), den=(a,b,f)=>a+(b-a)*f;
  const T=den(dau.T,dich,doan(t,0,.7));
  function tach(k,nguong,cu) {
    const moi=Number(s[k]==='tach');
    const moc=dich===dau.T ? 0 : .7*(.5-Math.sin(Math.asin(1-2*kep((nguong-dau.T)/(dich-dau.T)))/3));
    const batDau=trangThaiCum(dau.T)[k]===s[k]?0:moc;
    return den(cu,moi,doan(t,batDau,batDau+1.4));
  }
  return {T,t:dau.t+t,tachCH4:tach('ch4',NHIET_CUM.tachCH4,dau.tachCH4),
    tachH2O:tach('h2o',NHIET_CUM.tachH2O,dau.tachH2O)};
}
