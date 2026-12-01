import {samples} from './mo_hinh.js';

/* Nhãn của từng lọ cũng là đích chạm bằng bàn phím. Vị trí đi theo giá trong cảnh. */
export function vialLabels(host, action){
  const buttons=Object.keys(samples).map(element=>{
    const b=document.createElement('button');
    b.type='button';b.className='ms-vial';b.textContent=element;
    b.setAttribute('aria-label','Nạp lọ '+element);
    b.onclick=()=>action('sample',element);
    host.append(b);return b;
  });
  return (state,locate)=>{
    const points=buttons.map((_,i)=>locate(i));
    const gap=36;
    const center=Math.min(host.clientWidth-18-gap,Math.max(18+gap,points[1][0]));
    buttons.forEach((b,i)=>{
      b.hidden=state.step!==1;
      if(b.hidden)return;
      let [x,y]=points[i];
      if(points[1][0]-points[0][0]<gap||points[2][0]-points[1][0]<gap)x=center+(i-1)*gap;
      x=Math.min(host.clientWidth-17,Math.max(17,x));
      b.style.left=x+'px';b.style.top=y+'px';
      b.disabled=state.running;b.setAttribute('aria-pressed',String(b.textContent===state.element));
    });
  };
}
