import {h} from '../../shell/shell.js';
import {idealCapacity,minMass} from './mo_hinh.js';
export const checks=[
  ['steel','Loại thép dùng cho vỏ'],['paint','Độ dày và chỗ bong sơn'],
  ['blocks','Số lượng và vị trí khối Zn'],['weld','Mối nối giữa các kim loại'],
  ['name','Kiểu chữ của tên tàu']
];
export function auditForm(d,edit,submit){
  const form=h('form',{class:'dock-form'});
  const fields=[['cap','Dung lượng lí thuyết (Ah/kg)'],['eff','Hiệu suất (%)'],['mass','Khối lượng Zn (kg)']];
  for(const [key,label] of fields){
    const input=h('input',{required:true,inputmode:'decimal',value:d[key]??'','aria-label':label});
    input.oninput=()=>{d[key]=input.value;edit();};
    form.append(h('label',{},label,input));
  }
  for(const [key,label] of checks){
    const input=h('input',{type:'checkbox',checked:!!d[key],value:key});
    input.onchange=()=>{d[key]=input.checked;edit();};
    form.append(h('label',{},input,' '+label));
  }
  form.append(h('button',{class:'lk-btn is-pri',type:'submit'},'Nghiệm thu'));
  form.onsubmit=e=>{
    e.preventDefault();
    const number=k=>Number(String(d[k]??'').trim().replace(',','.'));
    if(number('cap')!==Math.round(idealCapacity)||number('eff')!==Math.round(780/idealCapacity*100))return submit(false,'Đổi điện lượng 2F của một mol Zn sang Ah, rồi chia cho khối lượng mol theo kg. Lấy 780 chia cho dung lượng lí thuyết để tính hiệu suất.');
    if(number('mass')!==Number(minMass.toFixed(1)))return submit(false,'Lấy điện lượng một năm chia cho 780 × 0,8 rồi làm tròn tới 0,1 kg.');
    if(!checks.every(([k])=>Boolean(d[k])===(k!=='name')))return submit(false,'Kiểm vật liệu vỏ, lớp sơn, anode và mối nối điện.');
    submit(true,'Đạt: 820 Ah/kg, khoảng 95% và 7,0 kg khi làm tròn. Khi lắp theo nấc 0,1 kg cần ít nhất 7,1 kg để đủ một năm.');
  };
  return form;
}
