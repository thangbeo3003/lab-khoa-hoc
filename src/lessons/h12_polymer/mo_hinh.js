import {soDong,canh,hat,lien,cong,e,em,noi,so,tron} from '../../kit/hat/bai/canh.js';
export function ve(i,s){
  const c=canh(-18+em(s.t)*24,12),t=em(s.t),n=i===3?5:3+Math.round(s.v);
  if(i===2){
    c.nghieng=0;
    // Hai đầu –COOH và H₂N–. Bảo toàn O và H của phân tử nước tách ra.
    const u=em((s.t-.25)/.65);
    hat(c,'C',[0,1.1,0],.36,'c');hat(c,'O',[1.1,1.65,0],.34,'o');lien(c,'c','o','doi');
    hat(c,'C',[-.96,1.83,0],.36,'r');lien(c,'r','c');
    hat(c,'N',[0,-1.05+.85*u,0],.34,'n');hat(c,'C',[.95,-1.87+.85*u,0],.36,'r2');lien(c,'r2','n');
    hat(c,'H',[-.65,-1.5+.85*u,0],.21,'h1');lien(c,'h1','n');
    const p=[-.97-1.1*u,.37,0];hat(c,'O',p,.34,'o2');hat(c,'H',cong(p,[-.71,.38,0]),.2,'h2');lien(c,'o2','h2');
    hat(c,'H',[noi(.62,p[0]-.18,u),noi(-.58,p[1]-.79,u),.65*Math.sin(Math.PI*u)],.2,'h3');
    if(u<.2){lien(c,'o2','c');lien(c,'h3','n')}
    if(u>.78){lien(c,'o2','h3');lien(c,'c','n')}
    c.chu=u<.8?'Trích đoạn · –COOH và –NH₂':'Trích đoạn · –CO–NH– và H₂O';
    return c;
  }
  /* Đặt mạch dài dọc đường chéo khung, giữ các H tách nhau khi chiếu. */
  c.cheo=true;
  for(let j=0;j<2*n;j++){
    const d=j%2?1:-1,k=Math.floor(j/2);
    const p=[d*.39,(j-n+.5)*1.14+(k-(n-1)/2)*(1-t)*.78,0];
    const id=hat(c,'C',p,.44);
    if(j%2)lien(c,'c'+k,id,t<.65?'doi':'don');
    else {c.hat.at(-1).id='c'+k;if(j&&t>.75)lien(c,'h'+(3*(j-1)),'c'+k)}
    for(const a of [-1,1]){
      const r=cong(p,[d*.57,0,a*.78]);
      lien(c,c.hat[3*j].id,hat(c,'H',r,.255));
    }
  }
  const phan=t<.65?['',' phân tử ethylene']:['[–CH₂–CH₂–]ₙ · trích ',' mắt xích'];
  if(t>=.65&&t<=.75)c.chu='Đang nối mạch';
  else if(i===1)soDong(c,phan,[n],[3,6]);
  else c.chu=phan.join(n);
  return c;
}
