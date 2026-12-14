import {sinhCanhPhang} from './ho_bang.js';
import {MAU_HAT} from '../mau_hat.js';
// Mặt cắt dọc 2D. Không cần WebGL khi học sinh chọn chế độ phẳng.
function dayDong(cv){
  const ctx=cv.getContext('2d');
  const muot=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t)};
  return (t,angle,tilt,zoom)=>{
    const w=cv.clientWidth,H=cv.clientHeight,pr=Math.min(2,devicePixelRatio);
    if(cv.width!==Math.round(w*pr)||cv.height!==Math.round(H*pr)){
      cv.width=Math.round(w*pr);cv.height=Math.round(H*pr);
    }
    ctx.setTransform(pr,0,0,pr,0,0);ctx.clearRect(0,0,w,H);
    const k=Math.min(w/8.6,H/5.8,Math.min(w,H)/(5.8+3*Math.abs(Math.sin(angle))))*zoom,vo=muot((t-.08)/.21),soi=muot((t-.33)/.25);
    ctx.translate(w/2,H/2);ctx.scale(k,k);ctx.rotate(.18+angle);
    function thanh(x,y,d,r,colors){
      const g=ctx.createLinearGradient(0,y-r,0,y+r);
      colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
      ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(x,y-r,d,r*2,.04);ctx.fill();
      ctx.beginPath();ctx.ellipse(x+d,y,r*.28,r,0,0,2*Math.PI);
      ctx.fillStyle=colors[2];ctx.fill();
    }
    const cu=['#844426','#ffcf9d','#cd713d','#803218'];
    for(let j=-3;j<=3;j++)if(!j||soi<1)thanh(-3.7,j*.235+(j?Math.sign(j)*soi:0),7.35,j?.118*(1-soi):.118,cu);
    if(soi<1)for(const d of [-1,1]){
      thanh(-3.82,d*(.54+vo*.74+soi*.36),5.1,.55*(1-soi),['#202333','#595f6b','#383c46','#161a22']);
    }
  };
}

const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
export function phanDoan(t){return [smooth((t-.035)/.255),smooth((t-.32)/.25)]}
export function taoHinhPhang(cv,loai){
  if(loai==='dong')return dayDong(cv);
  const c=cv.getContext('2d');
  const rect=(x,y,w,h,r,color)=>{
    c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
  };
  const oval=(x,y,w,h,color,edge)=>{
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,2*Math.PI);c.fill();
    if(edge){c.strokeStyle=edge;c.lineWidth=.04;c.stroke()}
  };
  const gradient=(a,b,...colors)=>{
    const g=c.createLinearGradient(a,0,b,0);
    colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g;
  };
  const path=(d,color,edge='#356184',w=.04)=>{
    const p=new Path2D(d);
    if(color){c.fillStyle=color;c.fill(p)}
    c.strokeStyle=edge;c.lineWidth=w;c.stroke(p);
  };
  function draw(a,b){
    if(loai==='pin'){
      const g=gradient(-1,1,'#4d596c','#f9ffff','#aab9c9','#39475b');
      c.globalAlpha=1-b;
      for(let j=0;j<8;j++){
        const x=(j-4)*.22;
        rect(x*(1+a*.19),-1.91,.217,3.82,.02,['#308e94','#eee4d5','#344760','#ebf5fb'][j%4]);
      }
      c.globalAlpha=b;
      for(let k=-1;k<=1;k++){
        const x=k*1.79;
        rect(x-.73,-1.7,1.46,3.53,.055,['#344760','#e5d8bf','#20858a'][k+1]);
        if(k){
          rect(x+.3*k-.18,-2,.36,.31,.02,k<0?'#b47758':'#747d8c');
          rect(x-.23,-.88,.46,.08,.01,'white');
          if(k>0)rect(x-.04,-1.07,.08,.46,.01,'white');
        }
      }
      c.globalAlpha=1-b;
      for(const k of [-1,1])rect(k*(.5+a*1.65)-.52,-2.13,1.04,4.26,.13,g);
      rect(-.97,-2.3-.28*a,1.94,.23,.09,g);rect(-.4,-2.5-.28*a,.8,.24,.07,'#455673');
      rect(-.98,2.02+.38*a,1.96,.23,.08,g);
    }else if(loai==='den'){
      c.globalAlpha=1-b;
      for(const k of [1,-1]){
        c.save();c.scale(k,1);c.translate(a*1.08,0);
        path('M0 -2.65 C1.7 -2.66 2 -1.05 1.4 -.1 Q .75 .78 .74 1.25 H0','#b1d6f875','#5590af');
        c.restore();
      }
      for(const k of [1,-1])path('M'+k*.26+' 1.2 L'+k*.3+' .08 L'+k*.76+' -.56',null,'#344559',.055);
      let f='M-.76 -.56';for(let j=1;j<=32;j++)f+=' L'+(-.76+j*.0475)+' '+(-.56+.11*Math.sin(j*Math.PI/2));
      path(f,null,'#cf6f18',.05);
      rect(-.42,2.13,.84,.4,.18,'#394a60');
      const g=gradient(-.79,.79,'#526577','#fff','#64778a');
      for(let j=0;j<5;j++)rect(-.8,1.1+j*.23,1.6,.24,.09,g);
      c.globalAlpha=a;
      for(let j=0;j<15;j++){
        const th=j*2.4,r=Math.sqrt(j/15)*(1.31+b*.86);
        oval(r*Math.cos(th),-1.23*(1-b)+r*Math.sin(th),.058+.129*b,.058+.129*b,MAU_HAT.Ar,'#275e70');
      }
    }else if(loai==='bang'||loai==='hoBang'){
      const y=.04+.43*a;
      c.save();c.translate(1.41*b,-1.37*b);c.scale(1-.54*b,1-.24*b);
      rect(-2.53,y,5.06,2.03,.14,gradient(-2.5,2.5,'#2983b4','#8de3f7','#419cc9'));
      for(let j=0;j<3;j++)path('M-2.38 '+(y+.29+j*.42)+' q.4 -.18 .8 0 t.8 0 t.8 0 t.8 0 t.8 0 t.8 0',null,'#c3f6ff',.033);
      if(loai==='hoBang')sinhCanhPhang(c,y,b);
      c.restore();c.translate(-1.41*b,-a*.8+1.06*b);c.scale(1-.54*b,1+.36*b);
      path('M-2.5 .04 L-2.52 -.73 L-1.2 -.86 L-.9 -.74 L.64 -.84 L1.2 -.9 L2.5 -.7 L2.5 .04 Z','#b1deed','#5497b9');
      path('M-1.62 -.78 L-1.21 -.44 L-.85 -.34 L-.6 .02 M-1.21 -.44 L-1.35 -.2 M.65 -.82 L1 -.36 L1.56 -.12',null,'#fff',.064);
    }else if(loai==='tui'){
      for(const k of [-1,1]){
        c.save();c.translate(0,2.18);c.rotate(k*.23*a*(1-b));c.translate(0,-2.18);
        c.globalAlpha=k===1?1:1-b;
        path('M-1.49 2.18 L-1.45 -2.2 H-.82 V-1.47 Q-.8 -.85 0 -.86 Q.8 -.85 .82 -1.47 V-2.2 H1.45 L1.49 2.18 Z',gradient(-1.5,1.5,'#74a2d2a9','#faffffb0','#89c1dc9f','#d6f9ffcd'),'#5d96b3');
        path('M-1.35 2.04 H1.36 M-1.15 -2 L-1 .33 L-1.26 1.45 M1.25 -2 L1 1.57',null,'#fafefe',.04);c.restore();
      }
    }else if(loai==='lop'){
      c.translate(0,.49*a+.86*b);c.globalAlpha=1-b;
      oval(0,0,2.06,2.06,'#26303c');oval(0,0,1.83,1.83,'#414f5d','#b9c6cc');
      oval(0,0,1.26,1.26,'#e7ebee','#171e28');
      for(let j=0;j<40;j++){
        c.save();c.rotate(j*Math.PI/20);
        if(j>4&&j<36)rect(-.145,-2.18,.29,.26,.04,'#202b35');
        else rect(-.13,-2.09,.26,.12,.03,'#a7bed1');
        c.restore();
      }
      c.globalAlpha=1;c.translate(0,-.76*a+2.16*b);c.scale(1+.53*b,1+.53*b);
      for(let j=-4;j<=4;j++){
        c.save();c.rotate(j*Math.PI/20);rect(-.155,-2.19,.31,.26,.035,'#202c39');c.restore()
      }
    }
  }
  return (t,angle,tilt,zoom)=>{
    const w=cv.clientWidth,h=cv.clientHeight,r=Math.min(2,devicePixelRatio);
    if(cv.width!==Math.round(w*r)||cv.height!==Math.round(h*r)){cv.width=Math.round(w*r);cv.height=Math.round(h*r)}
    const k=Math.min(w,h)/6.15*zoom;
    c.setTransform(r,0,0,r,0,0);c.clearRect(0,0,w,h);c.save();
    c.translate(w*.5,h*.5);c.scale(k,k);c.rotate(angle);draw(...phanDoan(t));c.restore();
  };
}
