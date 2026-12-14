import {pose} from '../../kit/hat/bai/banh_xe.js';
import {theoDoi,khoangDo} from '../../kit/hat/bai/theo_doi.js';
import {ganSoDo,canh,hat,lien,cong,e,em,noi,so,tron} from '../../kit/hat/bai/canh.js';
export function ve(i,s){
  const c=canh(15,12),n=i===1?s.chon:i===2?s.chon*2:1;
  const a=s.t<.55?em(s.t/.55):1-em((s.t-.55)/.45);
  const giu=n===0?.25*em(s.t):0;
  const nen=i===3?pose(s.t).stress:0;
  const z=i===3?0:i===1?0:a*(1-.2*n)+giu;
  // Giữ cùng thước đo giữa hai mẫu. Không cho máy tự lùi theo chiều kéo.
  if(i===2||i===0||i===3)c.doCaoChuan=9.14;
  // Sau khi nối cầu, giữ mạch trái và dịch mạch phải theo cùng chiều.
  // Độ lệch chỉ để so sánh định tính, không phải đáp ứng cơ học đo được.
  const truot=i===1?[1.18,.47,.18][n]*em((s.t-.48)/.52):0;
  const buoc=.94;
  const y=j=>(j-4)*(buoc+z*.095);
  const x=(d,j)=>(1.58-.29*nen)*d+nen*.12*Math.sin(j)+Math.sin(j*Math.PI/2)*(.5-.25*z);
  for(const d of [-1,1])for(let j=0;j<9;j++){
    const id=d+'-'+j;hat(c,'C',[x(d,j),y(j)+(d>0?truot:0),0],.33,id);
    if(j)lien(c,d+'-'+(j-1),id);
  }
  const at=[4,2,6].slice(0,n);
  for(const j of at){
    const off=i===1?(1-em(s.t/.45))*1.7:0;
    for(const d of [-1,1]){
      const id=hat(c,'S',[.52*d,y(j)+truot*(.5+d*.17),off],.38);
      if(!off||off<.45)lien(c,d+'-'+j,id);
    }
    lien(c,c.hat.at(-2).id,c.hat.at(-1).id);
  }
  c.chu=i===1?(n&&em(s.t)<.74?'Đang tạo cầu':n+' cầu –S–S–'):s.t<.55?'Kéo · cùng tác động':'Thả · so mức hồi phục';
  if(i===1){
    const trai=c.hat[4],phai=c.hat[13];
    c.ghim=[trai.id,phai.id];
    c.mocTruot=[trai.p,[phai.p[0],trai.p[1],0],phai.p];
    c.chu=s.t<.48?(n?'Đang nối cầu lưu huỳnh':'Hai mạch chưa nối'):'So hai hạt đánh dấu · '+n+' cầu';
    if(s.t>=.48&&(s.dau!=null||s.kiem)){
      ganSoDo(c,theoDoi({id:'h4/h13',ten:'Độ lệch',moc:0,thang:buoc,
        hienTai:khoangDo(trai.p,phai.p,1),le:0,nguon:'bai_tu_dat',nhip:n+' cầu'}),['0,94','100']);
    }
  }
  if(i===2&&(s.dau!=null||s.kiem)){
    const dau=c.hat[0],cuoi=c.hat[8],moc=8*buoc;
    dau.sang=cuoi.sang=true;
    ganSoDo(c,theoDoi({id:[dau.id,cuoi.id].join('/'),ten:'Độ dài',moc,thang:moc,
      hienTai:khoangDo(dau.p,cuoi.p,1),le:1,nguon:'bai_tu_dat',
      nhip:s.t===0?'Ban đầu':s.t===1?'Sau thả':s.t<=.55?'Kéo':'Thả'}),['0,94','100']);
  }
  if(i===3)c.chu=nen?'Mạch biến dạng · cầu vẫn nối':'Mạch cao su · cầu lưu huỳnh';
  return c;
}
