import {h} from '../../shell/shell.js';
import {fuelBalance} from './mo_hinh.js';

const expected=fuelBalance(10000,1);
export function fuelForm(draft, save, submit){
  const form=h('form',{class:'lk-field'});
  const fields=[['so2','Khối lượng SO₂ (t/ngày)'],['carbonate','Khối lượng CaCO₃ (t/ngày)']];
  for(const [key,label] of fields){
    const input=h('input',{type:'text',inputmode:'decimal',required:true,'aria-label':label,value:draft[key]||'',style:'width:100%;box-sizing:border-box;margin:.25rem 0 .75rem;padding:.6rem'});
    input.oninput=()=>{draft[key]=input.value;save();};
    form.append(h('label',{},label,input));
  }
  form.append(h('button',{type:'submit',class:'lk-btn is-pri'},'Kiểm tra phép tính'));
  form.onsubmit=e=>{
    e.preventDefault();
    const matches=key=>{
      const text=(draft[key]||'').trim().replace(',','.');
      return /^\d+(\.\d+)?$/.test(text)&&Number(text)===expected[key];
    };
    if(!matches('so2'))submit(false,'Tính khối lượng S từ lượng than và phần trăm S, rồi nhân với 64/32 để đổi sang SO₂.');
    else if(!matches('carbonate'))submit(false,'Mỗi mol SO₂ cần một mol CaCO₃. Đổi khối lượng SO₂ sang CaCO₃ theo tỉ lệ 100/64.');
    else submit(true,'Đúng. Mỗi ngày 100 t S tạo 200 t SO₂ và cần 312,5 t CaCO₃ tinh khiết để xử lí hoàn toàn.');
  };
  return form;
}
