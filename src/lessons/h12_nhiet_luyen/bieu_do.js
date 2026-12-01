import {h} from '../../shell/shell.js';
import {banGhi} from '../../shell/luot.js';
import {tienHanh} from './luot_bai.js';

export function drawOutcomes(host,rows,step,readOutcome){
  const scene=tienHanh[step===1?0:1];
  const figure=h('figure',{class:'sb-chart','aria-label':'Sơ đồ kết quả nhiệt luyện',style:'width:100%;margin:0;padding:12px;box-sizing:border-box'});
  figure.append(h('figcaption',{class:'sb-chart-title'},scene.steps[0]===1?'Giữ Fe₂O₃, đổi chất khử':'Giữ than cốc tạo CO, đổi oxide'));
  for(const [i,trial] of scene.luot.entries()){
    const recorded=banGhi(rows,scene,i), outcome=recorded&&readOutcome(recorded);
    const marker=h('span',{'aria-hidden':'true',style:'font-size:16px;color:'+(outcome?.ran?'#237469':'#626978')},outcome?(outcome.ran?'●':'○'):'—');
    figure.append(h('div',{style:'padding:8px 0;border-bottom:1px solid #d7dddf;font-size:13px'},
      h('strong',{},trial.ten),h('div',{},marker,' ',outcome?outcome.day:'Chưa chạy'),
      outcome&&h('div',{},'Khí ở đỉnh lò · '+outcome.khiDinh)));
  }
  host.replaceChildren(figure);
}
