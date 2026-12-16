import {theoDoi,khoangDo} from '../../kit/hat/bai/theo_doi.js';
import {luc} from '../../kit/hat/bai/thuc_hanh.js';
import {capMau,ganSoDo,canh,hat,em,soDong} from '../../kit/hat/bai/canh.js';
export const phanCu=(25/63.5)/(25/63.5+75/197);
export function ve(i,s){
  if(i===3){
    const mau=chon=>ve(2,{...s,chon,epNhan:true,t:s.so?.ep?(s.t-.27)/.22:0});
    return capMau(mau(0),mau(1),['Au','Au–Cu'],'Trượt lớp · cùng lực ép');
  }
  const t=em(s.t),truot=i===2;
  const type=i===1?s.chon:truot?s.chon:1,thep=type===2;
  /* Nhìn dọc khe giữa các hàng Fe để lớp trước không chắn C. */
  const c=thep?canh(-9+18*t,10):truot?canh(7,9):canh(21+(i===1||i===3?30*t:0),18);
  const n=s.epNhan?Math.round(32*phanCu):i===0?Math.round(t*4):truot?4:Math.max(1,Math.round((s.v||25)*32/100));
  const buoc=1.32;
  const d=truot?(s.epNhan?luc(s):1)*t*(type?.32:1.3):0;
  for(let j=0;j<32;j++){
    const x=j%4,y=Math.floor(j/4)%4,z=Math.floor(j/16),thay=type===1&&j*11%32<n;
    const a=thay?.1:0;
    hat(c,thep?'Fe':thay?'Cu':'Au',[(x-1.5)*buoc+(y>=2?d:0)+a,(y-1.5)*buoc+a,z*buoc],thep?.45:thay?.44:.56);
  }
  if(thep)c.canThay=['Fe','C'];
  if(thep)for(let j=0;j<n;j++){
    const k=(j*5+4)%9;
    hat(c,'C',[(k%3-1)*buoc,(Math.floor(k/3)-1)*buoc,.66],.265);
  }
  if(truot){
    c.nghieng=0;
    /* Một mốc đứng yên trên lớp dưới, một mốc đi cùng hàng trên. */
    const tren=c.hat[24].p,duoi=c.hat[20].p;
    const moc=[duoi[0],tren[1],tren[2]];
    c.mocTruot=[duoi,moc,tren];
    c.ghi.push({p:[d,2.83,.66],r:.12,s:'Lớp trượt →'},{p:[0,-2.83,.66],r:.12,s:'Lớp cố định'});
    const ten=type?'Au–Cu':'Au';
    c.chu=ten+' · so độ lệch hai hàng';
    if(s.dau!=null||s.kiem)ganSoDo(c,theoDoi({id:'h20/h24',ten:'Trượt',moc:0,thang:buoc,
      hienTai:khoangDo(moc,tren,0),le:1,nguon:'bai_tu_dat',nhip:ten}),['1,32','100']);
  }
  else if(i===1&&type)soDong(c,[thep?'Thép Fe–C · ':'Au–Cu · ',thep?' hạt C':' hạt Cu'],[n]);
  else c.chu=n+' vị trí khác loại · '+c.hat.length+' hạt';
  return c;
}
