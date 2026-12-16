// Cận cảnh K5 dùng đúng ion đang rời mạng, các đỉnh kề còn lại và hình học H₂O của bài.
import { cong, tru, nhan, trucMay, chieu, donVi } from '../../kit/hat/du_lieu.js';
import { mauHat } from '../../kit/hat/mau_hat.js';
import { em, kep } from '../../kit/hat/quan_sat.js';
import { phanTuNuoc, GOC } from './du_lieu_hat.js';
import { MANG, THU_TU_TAN, GOC_CHEO } from './mo_hinh.js';
import { vatK5 } from './vat_khoanh.js';

const truc = trucMay(GOC_CHEO);
const mat = (x,y) => cong(nhan(truc.phai,x), nhan(truc.len,y));
const huong = a => mat(Math.cos(a), Math.sin(a));
const rad = Math.PI/180;

export function canCanhIon(id, t, soTruoc) {
  const i = THU_TU_TAN.indexOf(id);
  if (i < 0) throw new Error('Ion chưa có trong thứ tự tan');
  const ion = MANG.hat.find(x=>x.id===id), cl = ion.el==='Cl';
  const daRa = new Set(THU_TU_TAN.slice(0,i));
  // Nhìn từ ngoài vào một ô con, quy các trục hướng sâu vào mạng về trái, dưới và sau.
  const dau = ion.ijk.map((v,k)=>v===0 ? 1 : v===MANG.canh-1 ? -1 :
    Math.sign(v - MANG.hat.find(h=>h.id===THU_TU_TAN[i-1]).ijk[k]));
  const quay = em((t-.04)/.36), roi = em((t-.42)/.48);
  const p0 = mat(-.45-.62*roi, -.1+.25*roi);
  const p = cong(p0,nhan(donVi([1,1,-1]),3.35*roi));
  const hat = [], lien = [], goc = [], gan = [];
  const o = new Set();
  for (const h of MANG.hat) {
    if (daRa.has(h.id)) continue;
    const q = tru(h.p,ion.p).map((v,k)=>v*dau[k]);
    if (q.some(v=>v<0 || v>MANG.d+.001)) continue;
    const g = cong(p0,[-q[0],-q[1],q[2]]);
    hat.push({id:h.id,el:h.el,nhan:h.nhan,p:h.id===id?p:g,p0:g,r:h.rQue,mau:mauHat(h.el),b:0});
    o.add(h.id);
  }
  for (const l of MANG.lien) {
    if (!o.has(l.a) || !o.has(l.b)) continue;
    const day = l.a===id || l.b===id ? 1-em((t-.38)/.09) : 1;
    if (day>.01) lien.push({...l,w:.05*day});
  }
  // Đầu H hướng vào Cl⁻. Với Na⁺, phân giác H–O–H hướng ra ngoài.
  [98,26,-43].forEach((deg,j)=>{
    const a = rad*deg, spin = j===1 ? -1:1;
    const O = cong(p,nhan(huong(a),(cl?2.53:1.98)+1.28*(1-quay)));
    const b = a+(cl?Math.PI:-GOC.HOH*rad/2)+spin*1.15*(1-quay);
    const w = phanTuNuoc('soi'+id+'_'+j,O,huong(b),huong(b+Math.PI/2));
    hat.push(...w.hat.map(h=>({...h,b:0,r:h.el==='O'?.48:.31,nhan:h.el,mau:mauHat(h.el)})));
    lien.push(...w.lien); goc.push(...w.goc); gan.push(w.hat[cl?1:0].p);
  });
  const r = Math.max(5.65,...hat.map(h=>{const [x,y] = chieu(h.p,truc);return Math.hypot(x,y)+h.r;}));
  return {kieu:'cau_que',cam:GOC_CHEO,thuoc:'so_do',vat:'muoi',hat,lien,chip:[],vong:[],e:[],mui:[],
    khoanh:{vat:vatK5({do:1,tan:(soTruoc+2*roi)/THU_TU_TAN.length}),bong:[{c:[0,0,0],r,nhan:ion.nhan}]},
    k5:{do:1}, theo:{id,p,p0,r:ion.rQue,gan,roi,quay,goc,nhan:ion.nhan,dau:cl?'H δ⁺':'O δ⁻'}};
}

// Mặt cắt đi từ ngoài đến lớp giữa rồi đến lớp sau, giữ vị trí của các ion.
export function catMang(c, trucCat, t) {
  const n = trucCat===0 ? [1,0,0] : trucCat===1 ? [0,1,0] : [0,0,1];
  const d = MANG.d, z = d*1.5*(1-2*t), trong = new Set();
  for (const h of c.hat) {
    const x = h.p0[trucCat]-z;
    h.mo = .86*em(x/(.48*d));
    if (h.mo<=.4) trong.add(h.id);
  }
  c.lien = c.lien.filter(l=>trong.has(l.a)&&trong.has(l.b));
  c.matCat = [[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>{
    const v=nhan(n,z); v[(trucCat+1)%3]=1.3*d*x;v[(trucCat+2)%3]=1.3*d*y;return v;
  });
  return c;
}

// Lớp xoay cần thêm chỗ bằng phần nhô của góc. Khoảng hở với khối luôn được giữ.
export function xoayLop(c,soLop,a) {
  const y=MANG.canh-soLop, lop=c.hat.filter((h,i)=>MANG.hat[i].lop===y);
  const tam=lop[Math.floor(lop.length/2)].p;
  const cos=Math.cos(a),sin=Math.sin(a);
  const bu=Math.sign(tam[0])*MANG.d*(Math.abs(cos)+Math.abs(sin)-1);
  for(const h of lop) {
    const x=h.p[0]-tam[0],z=h.p[2]-tam[2];
    h.p=[tam[0]+bu+x*cos-z*sin,h.p[1],tam[2]+x*sin+z*cos];
    const so=c.chip.find(k=>k.id==='so'+h.id);
    if(so)so.p=h.p;
  }
  if(y===1) {
    const chip=c.chip.find(k=>k.id==='tam');
    if(chip)chip.p=cong(chip.p,[bu,0,0]);
  }
  return c;
}

// Thời gian trên thanh tua chia đều giữa các mốc, giữ khoảng 46–68 °C đủ lâu để thấy sáp biến dạng.
export function nhietDo(moc, x) {
  const u = kep(x)*(moc.length-1), i = Math.min(moc.length-2,Math.floor(u));
  return moc[i] + (moc[i+1]-moc[i])*em(u-i);
}
