import { format } from './mo_hinh.js';
export function plot(canvas,row,progress=1,hideMean=false,minFont=0){
  const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  ctx.fillStyle='#142935';ctx.fillRect(0,0,w,h);
  ctx.fillStyle='#e0eeed';ctx.font='600 '+Math.max(minFont,Math.round(h*.09))+'px system-ui';
  ctx.textAlign='left';ctx.fillText('Phổ đồng vị'+(row?' · '+row.element:''),w*.07,h*.13);
  if(!row){ctx.fillText('Chờ đo mẫu',w*.07,h*.57);return;}
  const left=w*.12, span=w*.78,base=h*.75;
  ctx.strokeStyle='#668083';ctx.beginPath();ctx.moveTo(left,h*.23);ctx.lineTo(left,base);ctx.lineTo(w*.95,base);ctx.stroke();
  const first=row.masses[0],last=row.masses.at(-1);
  row.masses.forEach((m,i)=>{
    const x=left+span*(m-first+.5)/(last-first+1);
    const height=h*.44*row.fractions[i]/100*progress;
    ctx.fillStyle=['#6be5bd','#ffcf78','#8ac8ff'][i];ctx.fillRect(x-w*.008,base-height,w*.016,height);
    ctx.textAlign='center';ctx.fillText(m,x,base+h*.095);
    if(progress>=1)ctx.fillText(format(row.fractions[i])+'%',x,base-height-h*.035);
  });
  ctx.textAlign='left';ctx.fillStyle='#c2d9dc';ctx.font=Math.max(minFont,Math.round(h*.082))+'px system-ui';
  ctx.fillText('m/z',w*.88,h*.93);
  if(!hideMean&&progress>=1)ctx.fillText('Ā ≈ '+format(row.mean),w*.07,h*.95);
}

/* Detector báo trạng thái lượt. Màn máy tính mới hiển thị đồ thị đầy đủ. */
export function detectorStatus(canvas,{running,hasResult,progress=0}){
  const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  ctx.fillStyle='#17272e';
  ctx.fillRect(0,0,w,h);
  ctx.fillStyle=running?'#ebbf77':hasResult?'#90d7c2':'#aec3cc';
  ctx.beginPath();
  ctx.arc(w*.16,h*.44,w*.022,0,Math.PI*2);
  ctx.fill();
  ctx.textBaseline='middle';
  ctx.font='600 '+Math.round(h*.25)+'px system-ui';
  ctx.fillText(running?'Đang đo':hasResult?'Đã ghi phổ':'Chờ đo',w*.23,h*.44);
  if(running){
    ctx.fillStyle='#46616b';
    ctx.fillRect(w*.135,h*.76,w*.73,h*.045);
    ctx.fillStyle='#ebbf77';
    ctx.fillRect(w*.135,h*.76,w*.73*progress,h*.045);
  }
}
