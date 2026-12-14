import {theoDoi,khoangDo} from './theo_doi.js';
const PI=Math.PI, Sin=Math.sin,Cos=Math.cos;
const trong=109,ngoai=164,matDuong=148;
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
export function pose(t){
  const a=1.2-2.4*t, x=450-ngoai*a;
  const delta=b=>Math.max(0,ngoai*Cos(b)-matDuong);
  function pt(b,r){
    const weight=Math.max(0,(r-106)/(ngoai-106));
    return [r*Sin(b),r*Cos(b)-delta(b)*weight];
  }
  return {x,a,pt,stress:delta(a)/(ngoai-matDuong)};
}
export function doDay(t){
 const {a,pt}=pose(t);
 const moc=ngoai-trong, hienTai=khoangDo(pt(a,trong),pt(a,ngoai));
 const nhip=hienTai<moc-1e-6?(t<.5?'Đang nén':t>.5?'Đang hồi phục':'Giữa vùng tiếp xúc'):
   t<.5?'Chưa chạm đường':'Đã rời đường';
 return theoDoi({id:'vach-cam',ten:'Độ dày tại vạch trắng',moc,hienTai,thang:moc,nguon:'bai_tu_dat',nhip});
}
function dauDo(t){
 const {a,x,pt,stress:k}=pose(t);
 const [x0,y0]=pt(a,trong),[x1,y1]=pt(a,ngoai);
 const line=`M${x0} ${y0} L${x1} ${y1}`;
 const h=Math.sqrt(ngoai**2-matDuong**2);
 const dau=k<=0?'':`<g opacity="${Math.min(1,k*3)}">
   <path d="M${-h} 152 H${h}" stroke="#ffbc60" stroke-width="6" stroke-linecap="round"/>
   <path d="M${-h} 148 A164 164 0 0 0 ${h} 148" stroke="white" fill="none" stroke-dasharray="6 5" stroke-width="2.6"/>
   ${[-1,1].map(d=>`<g transform="translate(${d*(h+19)} 148)" fill="none" stroke="#713604" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
   <path d="M0 -50V-8M-8 -17L0 -8L8 -17M0 28V9M-8 18L0 9L8 18" stroke="#fff" stroke-width="8"/>
   <path d="M0 -50V-8M-8 -17L0 -8L8 -17M0 28V9M-8 18L0 9L8 18"/></g>`).join('')}
 </g>`;
 return `<g transform="translate(${x} 212)">${dau}
 <path d="${line}" stroke="#9d410a" stroke-width="8"/>
 <path d="${line}" stroke="white" stroke-width="4"/>
 ${[[x0,y0],[x1,y1]].map(([u,v])=>`<circle cx="${u}" cy="${v}" r="5" fill="#fff" stroke="#893500" stroke-width="2"/>`).join('')}
 </g>`;
}
const mauDo=Array.from({length:101},(_,j)=>doDay(j/100).giaTri);
function bieuDo(t,phepDo){
 const x=v=>48+v*376,y=v=>13+(100-v)*1.65;
 /* Chỉ vẽ phần đường đã tới. Tua ngược không để sót dữ liệu tương lai. */
 const ds=seq(Math.ceil(t*100),j=>x(j/100)+','+y(mauDo[j])+' ')+x(t)+','+y(phepDo.giaTri);
 return `<svg viewBox="0 0 438 95" aria-hidden="true" font-family="system-ui,sans-serif">
 <g font-size="12" fill="#4b5871" text-anchor="end">
 ${[100,70].map(n=>`<text x="39" y="${y(n)+4}">${n}%</text><path d="M48 ${y(n)}H424" stroke="#c9d3df" stroke-dasharray="5 4"/>`).join('')}
 </g>
 <g fill="#495673" font-size="12">
 <text x="48" y="89">Đầu lượt</text><text x="236" y="89" text-anchor="middle">Giữa lượt</text><text x="424" y="89" text-anchor="end">Cuối lượt</text>
 </g>
 <polyline points="${ds}" stroke="#5245ce" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
 <path d="M${x(t)} 7V71" stroke="#5642ce" opacity=".35" stroke-dasharray="3 3"/>
 <circle cx="${x(t)}" cy="${y(phepDo.giaTri)}" r="5.5" fill="#5043d1" stroke="white" stroke-width="2"/>
 </svg>`;
}
export function wheel(t,sau=false){
 const {a,x,pt}=pose(t);
 const points=(b,r)=>pt(b,r).map(x=>x.toFixed(2)).join(',');
 function band(from,to,r1,r2,n=4){
   return 'M'+seq(n+1,i=>points(from+(to-from)*i/n,r2)+' ')+'L'+seq(n+1,i=>points(to-(to-from)*i/n,r1)+' ')+'Z';
 }
 const cx=x+pt(a,137)[0];
 return `<defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#d6e8f2"/><stop offset="1" stop-color="#f9faf7"/></linearGradient>
 <linearGradient id="metal" x2=".75" y2="1"><stop stop-color="#687583"/><stop offset=".33" stop-color="#fff"/><stop offset=".56" stop-color="#a3b0bc"/><stop offset=".76" stop-color="#edf1f2"/><stop offset="1" stop-color="#576575"/></linearGradient>
 <radialGradient id="rubber"><stop offset=".64" stop-color="#191e24"/><stop offset=".7" stop-color="#424850"/><stop offset=".77" stop-color="#30353b"/><stop offset=".9" stop-color="#1d2229"/><stop offset="1" stop-color="#353b44"/></radialGradient>
 <pattern id="road" width="64" height="23" patternUnits="userSpaceOnUse"><path d="M2 4h10m23 10h6m15-7h3M20 20h7" stroke="#fff" opacity=".12" stroke-width="2"/></pattern>
 </defs>
 <rect width="900" height="365" fill="url(#sky)"/>
 <path fill="#bed3d7" d="M0 230Q94 160 200 202T460 196T680 175T900 188V374H0Z"/>
 <path fill="#a1bdbb" d="M0 248Q160 192 290 249T540 230T900 248V369H0Z"/>
 <path fill="#8fa9a1" d="M0 319Q150 285 318 320T650 301T900 315V370H0Z"/>
 <path d="M0 339H900" stroke="#dae5dd" stroke-width="12"/>
 <rect y="360" width="900" height="100" fill="#4f5b68"/><rect y="360" width="900" height="100" fill="url(#road)"/>
 <path d="M0 425H900" stroke="#f7eee1" stroke-width="8" stroke-dasharray="112 66"/>
 <ellipse cx="${x}" cy="360" rx="150" ry="10" fill="#172638" opacity=".24"/>
 ${sau?matLop(t):""}
 <g transform="translate(${x},212)">
 <path d="${band(0,PI*2,97,161,152)}" fill="url(#rubber)" stroke="#191f26" stroke-width="2"/>
 ${seq(72,i=>`<path d="${band(a+i*PI/36-.037,a+i*PI/36+.037,150,164)}" fill="#272e37" stroke="#101720" stroke-width="1.6"/>`)}
 ${[112,116,124,140,144].map(r=>`<path d="${band(0,PI*2,r,r+1,132)}" fill="#919aa2" opacity=".24"/>`).join('')}
 <circle r="105" fill="url(#metal)" stroke="#1b2026" stroke-width="3"/>
 <circle r="94" fill="#17212a" stroke="#64707d" stroke-width="2"/>
 <circle r="74" fill="#73808b"/><circle r="64" fill="none" stroke="#aeb7c0" stroke-width="10"/>
 <g transform="rotate(${-a*180/PI})">
 ${seq(30,i=>`<circle cx="68" r="2.3" fill="#414955" transform="rotate(${12*i})"/>`)}
 ${seq(10,i=>`<g transform="rotate(${36*i})"><path d="M-11 18L-15 95L10 95L8 18Z" fill="url(#metal)" stroke="#53606b" stroke-width="2"/><path d="M-4 34L-11 91H-7L1 34Z" fill="#707c86"/></g>`)}
 <circle r="35" fill="url(#metal)" stroke="#4f5963" stroke-width="2"/>
 ${seq(5,i=>`<circle cx="24" r="5" fill="#384352" stroke="#ecf0f5" transform="rotate(${i*72})"/>`)}
 <circle r="14" fill="#46535e" stroke="#f2f3f8" stroke-width="2"/>
 </g>
 <path d="${band(a-.19,a+.19,trong,ngoai,20)}" fill="#ff953b" stroke="#713808" stroke-width="2"/>
 ${seq(5,i=>`<path d="M${points(a+(i-2)*.08,149)} L${points(a+(i-2)*.08,163)}" stroke="#a64b14" stroke-width="3"/>`)}

 </g>
 ${dauDo(t)}
 <rect x="${cx-121}" y="388" width="242" height="46" rx="12" fill="#fff" stroke="#ccdbdf"/>
 <text x="${cx}" y="418" text-anchor="middle" font-size="21" fill="#8d390e" font-weight="bold">${doDay(t).nhip}</text>
 <path d="M${x-91} 17h104m-14-12 14 12-14 12" stroke="#425975" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
}

// Chiếu song song các mặt gai lốp theo trục bánh. Tính lại từng đỉnh khi tiếp xúc.
function matLop(t){
 const {a,x,pt}=pose(t);
 const p=(b,z)=>{const [u,v]=pt(b,ngoai);return [x+u+z*45,212+v-z*22].join(',')};
 return seq(96,i=>{
   const b=a+i*PI/48;
   if(45*Sin(b)-22*Cos(b)<0)return '';
   const q=b+PI/48;
   return '<polygon points="'+[p(b,0),p(q,0),p(q,1),p(b,1)].join(' ')+'" fill="'+(i<3||i>=93?'#c36120':'#393f46')+'" stroke="#191f26" stroke-width="1.5"/>';
 });
}
export const doThi=t=>bieuDo(t,doDay(t));
