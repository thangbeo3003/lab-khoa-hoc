// Mở rộng từ liên kết đang xét sang một cấu trúc chứa liên kết đó.
// Không suy ra cả phân tử hay cả tinh thể chỉ từ hai nguyên tử.
import { chieu, trucMay, nhan } from '../../kit/hat/du_lieu.js';
import { mauHat } from '../../kit/hat/mau_hat.js';
import { em } from '../../kit/hat/quan_sat.js';
import { LOP_E, GOC, phanTuNuoc, phanTuMethane } from './du_lieu_hat.js';
import { MANG } from './mo_hinh.js';

const a = GOC.HOH*Math.PI/360;
const nuoc = phanTuNuoc('',[0,0,0],[-Math.sin(a),-Math.cos(a),0],[1,0,0]);
const methane = phanTuMethane('',[0,0,0]);
// Đo cả sáu góc H–C–H, kể cả các đỉnh ở phía sau.
const dinhH=methane.lien.map(l=>l.b);
methane.goc=dinhH.flatMap((h,i)=>dinhH.slice(i+1).map(k=>[h,'C',k,GOC.HCH]));
export const MAU_CAP = {
  CH:{...methane, ten:'CH₄ · Methane', mota:'4 liên kết C–H', cap:['H3','C'], yaw:12, pitch:9},
  OH:{...nuoc, ten:'H₂O · Nước', mota:'2 liên kết O–H', cap:['H1','O'], yaw:0, pitch:0},
  NaCl:{...MANG, ten:'NaCl · Muối ăn', mota:'Mạng tinh thể ion', cap:['m012','m112'], yaw:26, pitch:15},
};

export const BAT_DAU_MO = 3.7;
export const giayCap = id => id==='NaCl' ? 5.8 : 14;

// Các mốc là bước đọc sơ đồ, không phải thời gian của phản ứng.
const themH={CH:['H2','H0','H1'], OH:['H2']};
export function buocChiaSe(id,s) {
  const ds=themH[id], u=ds.map((_,j)=>em((s-5.7-j*1.3)/(id==='CH'?1.1:2)));
  const soCap=1+u.filter(x=>x===1).length, m=MAU_CAP[id];
  const rieng=(LOP_E[m.cap[1]].at(-1)-m.lien.length)/2;
  const goc=id==='CH'?GOC.HCH:GOC.HOH;
  return {them:Object.fromEntries(ds.map((h,j)=>[h,u[j]])),soCap,rieng,moRong:em((s-10.6)/3.4),
    dauCham:em((s-4.8)/.55)*(1-em((s-9.7)/.9)),
    chu:s<5.7?'Thêm '+ds.length+' H vào mô hình':
      soCap<=ds.length?soCap+'/'+(ds.length+1)+' cặp dùng chung':
      s<10.6?(rieng?'O còn 2 cặp riêng':'C đủ 8 e · mỗi H đủ 2 e'):
      'Mở rộng · '+(rieng?'H–O–H':'H–C–H')+' ≈ '+String(goc).replace('.',',')+'°'};
}
const noi = (x,y,t)=>x+(y-x)*t;

// Cặp gốc đi về đúng vị trí trên mô hình. Sau đó lần lượt hé lộ các
// nguyên tử còn lại tại toạ độ thật, không cho hạt bay xuyên qua nhau.
export function moCauTruc(c,W,H,tren,day) {
  if (c.giay<=BAT_DAU_MO || c.chiCap || c.xemVo) return;
  const m=MAU_CAP[c.loaiCap], ion=c.loaiCap==='NaCl';
  const t=Math.min(1,(c.giay-BAT_DAU_MO)/(giayCap(c.loaiCap)-BAT_DAU_MO));
  const chia=ion?null:buocChiaSe(c.loaiCap,c.giay);
  // Với H₂O, xoay nhẹ quanh trục dọc ở khung hẹp để cả hai H còn trong vùng nhìn.
  const yaw=c.loaiCap==='OH' ? Math.min(32,Math.max(0,(1.15-W/H)*180)) : ion?m.yaw:noi(-10,m.yaw,chia.moRong);
  const u=ion?em(t/.55):em((c.giay-BAT_DAU_MO)/1.45), truc=trucMay({yaw,pitch:m.pitch});
  const ds=m.hat.map(h=>({
    ...h, nhan:h.nhan || h.el, mau:mauHat(h.el), p:chieu(h.p,truc),
    r:h.rQue ?? (h.el==='H' ? .255 : .405),
  }));
  const bien=i=>{
    const lo=Math.min(...ds.map(h=>h.p[i]-h.r)), hi=Math.max(...ds.map(h=>h.p[i]+h.r));
    return {tam:(lo+hi)/2,dai:hi-lo};
  };
  const x=bien(0), y=bien(1), k0=c.fit.px;
  const k1=Math.max(1, Math.min((W-38)/x.dai,(day-tren-20)/y.dai,H*.66/y.dai));
  const k=noi(k0,k1,u), tamY=(H-tren-day)/2;
  const hat=[], cap=[], daCo=new Set();
  for(const [j,h] of ds.entries()) {
    const i=m.cap.indexOf(h.id);
    const tre=ion ? (2-h.ijk[2])*.116 + h.ijk[1]*.03 : 0;
    const hien=i>=0 ? 1 : ion?em((t-.49-tre)/.21):em((c.giay-4.4)/.85);
    if(chia) {
      h.chia=chia.them[h.id]??1;
      h.r*=noi(.72,1,em((c.giay-9.7)/.9));
      h.p=nhan(h.p,1+.23*(1-h.chia));
    }
    if(hien<.02) continue;
    const dich=[(h.p[0]-x.tam)*k1,(h.p[1]-y.tam)*k1+tamY,h.p[2]*k1];
    if(i>=0) {
      const dau=c.hat[i];
      h.p=dich.map((q,j)=>noi(dau.p[j]*k0,q,u)/k);
      h.r=noi(dau.r*k0,h.r*k1,u)/k;
      cap[i]=h;
    } else {
      h.p=nhan(dich,1/k);
      h.r*=hien*k1/k;
    }
    if(ion) h.p0=MANG.hat[j].p;
    if(ion || h.chia===1) daCo.add(h.id);
    hat.push(h);
  }
  c.hat=hat;
  c.fit.px=k;
  c.lien=m.lien.filter(l=>daCo.has(l.a)&&daCo.has(l.b));
  c.chip=[]; c.mui=[];
  c.keo=null;
  c.ketQua={m,cap,t,ion,chia,goc:!ion && c.lien.length===m.lien.length ? m.goc : []};
}
