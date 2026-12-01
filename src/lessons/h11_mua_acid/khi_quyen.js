/* Trường mật độ liên tục tạo viền mây mềm và mặt dưới tối ở mọi cỡ khung. */
export function cloudTexture(makeTexture){
  return makeTexture(480,208,(c,w,h)=>{
    let seed=116;
    const grid=Float32Array.from({length:128*128},()=>{
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;
    });
    function noise(x,y){
      const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy;
      const tx=fx*fx*(3-2*fx),ty=fy*fy*(3-2*fy);
      const at=(i,j)=>grid[(i&127)+128*(j&127)];
      const a=at(ix,iy)*(1-tx)+at(ix+1,iy)*tx,b=at(ix,iy+1)*(1-tx)+at(ix+1,iy+1)*tx;
      return a*(1-ty)+b*ty;
    }
    const pixels=c.createImageData(w,h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const u=2*x/w-1,v=2*y/h-1;
      const n=.57*noise(3.1*u+8,2.8*v+4)+.26*noise(8.3*u,6.7*v)+.12*noise(19*u,16*v)+.05*noise(48*u,37*v);
      const profile=1-u*u*1.35-(v+.1*Math.sin(u*5))**2*1.5;
      const density=Math.max(0,Math.min(1,(profile+1.9*(n-.52)-.24)*2.7));
      const light=Math.min(1,Math.max(0,.56-.28*v+.65*(n-.48)));
      const k=4*(x+y*w);
      pixels.data[k]=115+light*127;pixels.data[k+1]=132+light*112;
      pixels.data[k+2]=141+light*106;pixels.data[k+3]=density*density*244;
    }
    c.putImageData(pixels,0,0);
  });
}
