import {soDong,canh,hat,lien,cong,em,so} from '../../kit/hat/bai/canh.js';
import {pH,dienCuc} from '../../kit/hat/bai/thuc_hanh.js';
export const PI=[5.97,9.74,3.22];
export const chieu=(i,pH)=>Math.abs(pH-PI[i])<.05?0:Math.sign(pH-PI[i]);
export function ve(i,s){
  const t=em(s.t),k=i===1?s.chon:i>=2?1:0,ph=i===3?pH(s):i===1?s.v||6:6,doi=i===3?!!s.so?.dao:i===2&&s.chon===1;
  const c=canh(-16+22*t,10),names=['Gly','Lys','Glu'];
  // Khung nặng, lược H. Theo dấu điện tích trung bình, không gán một dạng proton hoá duy nhất.
  const add=(el,p,j,l='don')=>{const id=hat(c,el,p);if(j!=null)lien(c,'h'+j,id,l)};
  add('C',[0,0,0]);add('N',[-1.12,-.65,0],0);add('C',[1.12,-.65,0],0);
  add('O',[2.13,-.11,0],2,'doi');add('O',[1.13,-1.79,0],2);
  if(k){
    for(let n=0;n<(k===1?5:3);n++)add(k===1&&n===4?'N':'C',[n%2*.72,1.2+n*1.05,.35],n?4+n:0);
    if(k===2){add('O',[-1,3.78,.35],7,'doi');add('O',[.75,4.25,.35],7)}
  }
  const a=chieu(k,ph);
  /* pI quyết định dấu trung bình, không xác định riêng từng pKa. */
  const nhom=(j,s,dx,dy)=>c.ghi.push({p:cong(c.hat[j].p,[dx,dy,0]),s,r:.33});
  const taiPI=ph===PI[k],moc=ph===6||taiPI;
  nhom(1,taiPI&&k===1?'NH₂':moc?'NH₃⁺':'NH₃⁺ ⇌ NH₂',k?-1.21:.34,k?-.01:.79);
  nhom(4,moc?'COO⁻':'COOH ⇌ COO⁻',k?1.29:-.34,k?-.03:-.79);
  if(k===1)nhom(9,moc?'NH₃⁺':'NH₃⁺ ⇌ NH₂',1.33,.06);
  if(k===2)nhom(9,taiPI?'COOH':moc?'COO⁻':'COOH ⇌ COO⁻',1.33,.06);
  c.nghieng=k?0:-1.14;
  const dau=a===0?'≈ 0':a>0?'−':'+';
  const ten=names[k]+' · pH ',cuoi=' · pI ≈ '+so(PI[k])+' · q̄ '+dau;
  if(i===1)soDong(c,[ten,cuoi],[so(ph)],[1,12]);
  else c.chu=ten+ph+cuoi;
  const cuc=dienCuc(doi);
  c.dien={doi,cuc,t,ds:names.map((name,j)=>({name,x:-chieu(j,ph)*cuc.am*t}))};
  return c;
}
