// Cảnh thuần dữ liệu. Mọi phép đếm và kiểm chạy được trong Node.
import {canCanh} from './may_quay.js';
import {trucMay,chieu} from '../du_lieu.js';
export const tron=t=>Math.min(1,Math.max(0,t));
export const em=t=>tron(t)**2*(3-2*tron(t));
export const noi=(a,b,t)=>a+(b-a)*t;
export const so=(x,n=2)=>Number(x.toFixed(n)).toString().replace('.',',');
export const cong=(a,b)=>a.map((x,i)=>x+b[i]);
export function canh(yaw=0,pitch=0) {
  return {hat:[],lien:[],chip:[],e:[],vong:[],goc:[],mui:[],may:{yaw,pitch},kieu:'cau_que',bong:false,cam:{yaw:0,pitch:0},chamDuoc:true,chu:'',ghi:[],vung:[]};
}
export function hat(c,el,p,r,id,more={}) {
  const h={el,p,r:r??({H:.21,O:.36,C:.37,N:.34,Cl:.43}[el]||.39),id:id??'h'+c.hat.length,nhan:el,...more};
  c.hat.push(h);return h.id;
}
export function lien(c,a,b,kieu='don',w){c.lien.push({a,b,kieu,w});}
export const e=(c,p,chuyen=false)=>c.e.push({p,id:'e'+c.e.length,chuyen});
export function bien(c,axis){
  const ds=[...c.hat,...c.vong.map(v=>({p:v.tam,r:v.r})),...c.e.map(x=>({p:x.p,r:.12})),...c.vung,...c.ghi.filter(g=>g.r)];
  const lo=Math.min(...ds.map(h=>h.p[axis]-h.r)),hi=Math.max(...ds.map(h=>h.p[axis]+h.r));
  return [(hi+lo)/2,hi-lo];
}
// Xoay cả nhóm rồi căn theo biên thật. Giữ góc hoá học, chỉ đổi camera.
export function chieuCanh(m,W,H,s,them=0){
  const tr=trucMay({yaw:m.may.yaw+(s.yaw||0)+them,pitch:m.may.pitch+(s.pitch||0)});
  const q=p=>chieu(p,tr), c={...m};
  for(const k of ['hat','e','vung','ghi']) c[k]=m[k].map(h=>({...h,p:q(h.p)}));
  c.vong=m.vong.map(v=>({...v,tam:q(v.tam)}));
  if(m.mocTruot)c.mocTruot=m.mocTruot.map(q);
  if(m.cap)datCap(c,W,H);
  const [x,w]=bien(c,0),[y,h]=bien(c,1);
  // Mạch dài nằm chéo để các đầu không khuất thanh điều khiển.
  const a=m.cheo?Math.atan2(W,H)*.88:m.nghieng??(w/h>W/H*1.24&&!m.phang ? Math.min(1.22,Math.atan2(H,W)) : 0);
  const rot=([u,v,z])=>[(u-x)*Math.cos(a)-(v-y)*Math.sin(a),(u-x)*Math.sin(a)+(v-y)*Math.cos(a),z];
  for(const k of ['hat','e','ghi','vung'])for(const o of c[k])o.p=rot(o.p);
  if(c.mocTruot)c.mocTruot=c.mocTruot.map(rot);
  for(const o of c.vong)o.tam=rot(o.tam);
  const [dx,dw]=bien(c,0),[dy,dh]=bien(c,1);
  for(const o of [...c.hat,...c.e,...c.ghi,...c.vung,...c.vong]){
    const p=o.p||o.tam;p[0]-=dx;p[1]-=dy;
  }
  for(const p of c.mocTruot||[]){p[0]-=dx;p[1]-=dy}
  c.fit={c:[0,0,0],r:4,px:Math.min((W-12)/dw,(H-10)/dh,m.doCaoChuan?(H-8)/m.doCaoChuan:H*(H<365 ? .972 : .94)/dh)};
  // Chừa cả sai khác do phối cảnh khi hạt gần camera hơn mặt phẳng tâm.
  for(const {p,r} of [...c.hat,...c.e.map(x=>({...x,r:.12})),...c.ghi.filter(g=>g.r)]){
    const z=Math.max(0,p[2])*2*Math.tan(Math.PI/60)/H;
    for(const [j,span] of [[0,W],[1,H]]){
      const a=span/2-2;
      c.fit.px=Math.min(c.fit.px,a/(Math.abs(p[j])+r+a*z));
    }
  }

  // Để một khoảng nhìn quanh phân tử nhỏ ngay từ đầu. Giới hạn cận
  // theo tất cả các hạt nên cả hai đầu C–H vẫn trong khung khi xoay.
  if(c.kichBan?.tron)c.fit.px*=1-(c.kichBan.leToan??(.06*em((H-232)/36)));
  canCanh(c,W,H,s);
  c.khoa=s.key;c.gocNho=true;
  return c;
}
export function man(ten,q,lam,chon,dung,chot,them={}) {
  return {ten,q,lam,chon:chon.split('|'),dung,chot,...them};
}

export const manGoi=(goi,...args)=>({...man(...args),goi});
/* Giữ lại phần cố định và các mốc tính để H5 kiểm riêng. */
export function soDong(c,phan,giaTri,moc=[]){
  if(phan.length!==giaTri.length+1||!giaTri.every(v=>/^\d+(,\d+)?$/.test(v)))throw Error('Nhãn số động không hợp lệ');
  c.chu=phan.map((v,i)=>v+(giaTri[i]??'')).join('');
  c.soDong={chu:c.chu,canKiem:[...phan,...moc].join(' ')};
}

/* Hai mẫu cùng tỉ lệ. Xoay từng mẫu quanh tâm riêng rồi xếp theo khung. */
export function capMau(a,b,ten,chu){
  const c=canh(a.may.yaw,a.may.pitch);
  c.cap=ten;c.chu=chu;c.nghieng=0;
  for(const [j,m] of [a,b].entries()){
    const id=x=>j+'-'+x;
    for(const h of m.hat)c.hat.push({...h,id:id(h.id),nhom:j,p:cong(h.p,[j*12,0,0])});
    for(const l of m.lien)c.lien.push({...l,a:id(l.a),b:id(l.b)});
    for(const [x,y,z,d] of m.goc)c.goc.push([id(x),id(y),id(z),d]);
    for(const g of m.ghi)c.ghi.push({...g,nhom:j,p:cong(g.p,[j*12,0,0])});
  }
  return c;
}
function datCap(c,W,H){
  const doc=W/H<(c.xepDoc??1.42),axis=doc?1:0;
  if(!doc&&c.dungMau)for(const h of c.hat){
    const [x,y,z]=h.p;h.p=[-y,x,z];
  }
  const nhom=c.cap.map((s,j)=>{
    const hat=c.hat.filter(h=>h.nhom===j);
    const mid=[0,1,2].map(i=>bien({...canh(),hat},i));
    const p=mid.map(([v])=>v);p[1]-=mid[1][1]/2+.42;
    c.ghi.push({p,s,nhom:j,r:.28});
    return {hat,mid};
  });
  const span=nhom.map(({mid})=>mid[axis][1]+(doc?.78:0));
  nhom.forEach(({hat,mid},j)=>{
    const d=mid.map(([v])=>-v);
    d[axis]+=(doc?-1:1)*(j?1:-1)*(span[1-j]+.65)/2;
    for(const h of [...hat,...c.ghi.filter(g=>g.nhom===j)])h.p=cong(h.p,d);
  });
}

/* Số động thay đổi theo vị trí tua. H5 vẫn kiểm đơn vị và mốc cố định. */
export function ganSoDo(c,phepDo,moc){
  c.theoDoi=phepDo;
  const dau=phepDo.chu.startsWith('-')?'−':'';
  soDong(c,[phepDo.nhip+' · '+phepDo.ten+' '+dau,phepDo.donVi],[phepDo.chu.replace(/^-/,'')],moc);
}
