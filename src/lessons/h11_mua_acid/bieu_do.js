import {h} from '../../shell/shell.js';
import {banGhi} from '../../shell/luot.js';
import {comparison} from './luot_bai.js';
import {phText} from './mo_hinh.js';

/* Dùng cùng bản ghi mà khung MIX dùng để chấm hai lượt bắt buộc. */
export function drawPH(host, rows, application){
  const samples=comparison.luot.map((trial,i)=>[trial.ten,banGhi(rows,comparison,i)]);
  if(application)samples.push(['Biện pháp đã thử',application]);
  const plot=h('figure',{class:'sb-chart','aria-label':'Biểu đồ pH nước mưa',style:'width:100%;margin:0;box-sizing:border-box;padding:12px'});
  plot.append(h('figcaption',{class:'sb-chart-title'},'pH của các mẫu nước mưa'));
  const left=6,right=94;
  const position=value=>left+(value-4)/2*(right-left);
  const chart=h('div',{style:'position:relative;margin-top:12px;'});
  for(const [label,row] of samples){
    const value=row?phText(row.ph):'Chưa đo';
    const track=h('div',{style:'position:relative;height:14px;border-bottom:1px solid #bcc6c8;background:#f4f7f6'});
    track.append(h('span',{'aria-hidden':'true',style:'position:absolute;border-left:2px dashed #667875;inset-block:0;left:'+position(5.6)+'%'}));
    if(row)track.append(h('span',{'aria-hidden':'true',style:'position:absolute;top:2px;width:10px;height:10px;border-radius:50%;background:#215d62;transform:translateX(-50%);left:'+position(row.ph)+'%'}));
    chart.append(h('div',{style:'display:flex;justify-content:space-between;gap:8px;font-size:13px;margin-top:8px'},label,h('strong',{},value)),track);
  }
  const axis=h('div',{style:'position:relative;height:22px'});
  for(const tick of [4,5,5.6,6])axis.append(h('span',{style:'position:absolute;font-size:12px;transform:translateX(-50%);left:'+position(tick)+'%'},String(tick).replace('.',',')));
  chart.append(axis);
  plot.append(chart,h('p',{style:'font-size:13px;margin:4px 0'},'Mốc nét đứt ở pH 5,6. Điểm nằm bên trái mốc là mẫu mưa acid.'));
  if(application)plot.append(h('p',{style:'font-size:13px'},'Lượt vận dụng đã đo với mức đốt '+(application.factory==='cao'?'cao':'thấp')+', giao thông '+(application.traffic==='cao'?'cao':'thấp')+' và tháp xử lí '+(application.filter?'bật.':'tắt.')));
  host.replaceChildren(plot);
}
