import {coCanCu,daChon} from './van_dung.js';
import {LESSONS} from '../../../catalog/hoa.js';
export function giaoAn(b) {
  const book=b.book ?? LESSONS.find(x=>x.code===b.code);
  const {code,grade,chapter,chapterTitle,lesson,lessonTitle,pages}=book;
  const meta={id:b.id,title:b.ten,grade:(book.subject??'Hoá')+' '+grade,layout:'full',mainQuestion:b.q,
    book:{...(book.modes?{modes:book.modes}:{}),code,series:'Kết nối tri thức',chapter,chapterTitle,lesson,lessonTitle,pages},
    chain:[[b.vat,'Quan sát'],[b.ten,'Thí nghiệm'],['Vận dụng','Giải thích']]};
  const steps=b.ds.map((m,i)=>({short:m.ten,q:m.q,goal:m.lam,link:i===0?0:i===b.ds.length-1?2:1}));
  const scene=i=>({n:b.ds[i].ten,steps:[i],sub:b.ds[i].lam,kq:'đã kiểm',...(b.ds[i].sau?{can:'san_pham'}:{})});
  const end=steps.length-1;
  const MIX={parts:[
    {name:'Đặt vấn đề',kind:'rieng',sub:b.tachLop?b.vat+' · Tách lớp':b.vat,scenes:[scene(0)]},
    {name:'Tiến hành thí nghiệm',kind:b.ds.some(m=>m.sau)?'quytrinh':'rieng',sub:b.ten,scenes:b.ds.slice(1,end).map((_,i)=>scene(i+1)),sum:b.chot},
    {name:'Giải thích',kind:'rieng',sub:b.vat,scenes:[{n:b.ten,id:b.id+'-giai',giai:{hinh:'mo_hinh',buoc:b.giai??1,q:b.q,doc:[b.chot,...b.ds.slice(1,end).map(x=>x.chot)],luu:'Độ lớn và thời gian trong mô hình chỉ dùng để minh hoạ.'}}]},
    {name:'Vận dụng',kind:'rieng',sub:b.ds[end].ten,scenes:[scene(end)]}
  ],tongKet:b.chot,tu:b.tu||[]};
  return {meta,steps,MIX};
}
export const moi=()=>({t:0,chon:0,v:0,dem:[],thu:[],yaw:0,pitch:0});
export const phuongAn=(m,s)=>typeof m.dung==='function'?m.dung(s):m.dung;
export const du=(m,s)=>s.thu.includes(s.chon)&&(!m.du||m.du(s));
export function traLoi(m,s,k) {
  if(s.xong)return;
  if(s.dau==null)s.dau=k;
  if(s.kiem&&s.doan!==k)s.daSua=true;
  s.doan=k;
  if(s.kiem)s.xong=du(m,s)&&coCanCu(m,s)&&k===phuongAn(m,s);
}
export function doiMau(m,s,k) {
  if(!m.mau||!m.mau[k]||s.chon===k)return;
  Object.assign(s,{chon:k,t:0,dem:[],yaw:0,pitch:0});
  if(typeof m.dung==='function')for(const key of ['dau','doan','kiem','xong','daSua'])delete s[key];
}
export function kiem(m,s) {
  if(s.dau==null||!du(m,s)||!daChon(m,s))return;
  s.kiem=true;s.xong=coCanCu(m,s)&&s.doan===phuongAn(m,s);
}

// Phân biệt hoàn tất thao tác với kết quả chấm. Chỉ chấm sau lần kiểm đầu.
export function danhGia(m,s){
  if(s.dau==null)return null;
  const fields={};
  const ten={doan:'Dự đoán',dauHieu:'Dấu hiệu',lyDo:'Lý do'};
  const ids=m.dauHieu?Object.keys(ten):['doan'];
  for(const id of ids){
    if(s[id]==null)continue;
    fields[id]=!s.kiem?'wait':s[id]===(id==='doan'?phuongAn(m,s):m[id].dung)?'ok':'miss';
  }
  if(!s.kiem)return {kind:'wait',text:'Chưa chấm',fields};
  const sai=ids.filter(id=>fields[id]==='miss');
  const sua=s.dau!==s.doan||s.daSua;
  const text=s.xong?(sua?'Đã sửa đúng':m.dauHieu?'Đúng cả ba':'Dự đoán đúng'):
    sai.length?ten[sai[0]]+' sai':'Cần đủ bằng chứng';
  return {kind:s.xong?'ok':'miss',text,fields};
}
export function phanHoi(m,s){
  if(!s.kiem)return '';
  const kq=danhGia(m,s);
  if(!kq)return m.goi;
  const chon=m.chon[s.doan];
  const lichSu=s.dau!==s.doan?'Ban đầu em chọn “'+m.chon[s.dau]+'”. ':'';
  const duDoan='Dự đoán “'+chon+'” '+(kq.fields.doan==='ok'?'đúng':'sai')+'. ';
  if(s.xong)return (s.daSua||s.dau!==s.doan?'Đã sửa đúng. ':'')+lichSu+duDoan+(m.ket?m.ket+' ':'')+m.chot;
  const canSua=['dauHieu','lyDo'].filter(id=>kq.fields[id]==='miss').map(id=>id==='dauHieu'?'dấu hiệu':'lý do');
  return lichSu+duDoan+(canSua.length?'Em chọn sai '+canSua.join(' và ')+'. ':'')+m.goi+' Chọn lại dựa trên bằng chứng.';
}
export function viecTiep(m,s){
  if(s.dau==null||s.xong||du(m,s)||s.t<1)return;
  if(m.dieuKien&&!m.dieuKien(s))return {label:m.veMoc,veMoc:true};
  if(!m.mau)return {label:m.nhac};
  const k=m.mau.findIndex((_,j)=>!s.thu.includes(j));
  if(k>=0)return {label:'Thử '+m.mau[k],k};
}
