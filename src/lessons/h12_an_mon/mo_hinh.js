export const metals = ['Fe','Zn','Cu','Sn'];
export const sampleName = metal => metal==='Fe'?'Fe trần':'Fe–'+metal;
export const sampleEffects = {
  Fe:'Fe xuất hiện gỉ',
  Zn:'Fe ít gỉ hơn · Zn bị hao',
  Cu:'Fe gỉ mạnh hơn ở chỗ tiếp xúc Cu',
  Sn:'Fe gỉ mạnh hơn ở chỗ tiếp xúc Sn'
};
export function circuit(closed){
  return {closed, observation:closed?'H₂ thoát rõ trên Cu · Zn bị oxi hoá':'H₂ thoát trên Zn · Cu chưa có bọt rõ',
    path:closed?'Zn → Cu qua dây':'Mạch ngoài hở'};
}
export function sample(metal){
  if(!metals.includes(metal))throw Error('Mẫu kim loại không hợp lệ');
  return {metal,observation:sampleEffects[metal],path:{Fe:'Giữa các vi điện cực trên thép',Zn:'Zn → Fe',Cu:'Fe → Cu',Sn:'Fe → Sn'}[metal]};
}
const hours=365*24, current=.5, capacity=780, utilization=.8;
export const demand=hours*current;
export const idealCapacity=2*96485/65.38/3.6;
export const minMass=demand/(capacity*utilization);
export const format=(n,d=1)=>n.toLocaleString('vi-VN',{maximumFractionDigits:d});
export function hull(metal,connected,kg){
  if(![null,'Zn','Cu'].includes(metal)||!Number.isFinite(kg)||kg<0)throw Error('Cấu hình vỏ tàu không hợp lệ');
  const protective=metal==='Zn'&&connected, available=protective?kg*capacity*utilization:0;
  const success=protective&&available>=demand;
  const observation=metal===null?'Thép trần · gỉ trên vết tróc sơn':!connected?'Mối nối hở · thép lộ vẫn gỉ':metal==='Cu'?'Fe gỉ nhanh cạnh Cu':success?'Zn hao · thép được bảo vệ đủ một năm':'Zn hết dung lượng bảo vệ · thép lộ lại bị gỉ';
  const loss=protective?utilization*Math.min(1,demand/available):0;
  return {metal,connected,kg,available,loss,success,optimal:success&&Math.round(kg*10)===Math.ceil(minMass*10),observation};
}

/* Mức gỉ tương đối của riêng kịch bản nước biển STEMLabs, xem facts.md. */
export const seaRust={Fe:2,Zn:0,Cu:4,Sn:3};
export function rankedSamples(order){
  return order.length===metals.length&&new Set(order).size===metals.length&&
    order.every((m,i)=>metals.includes(m)&&(i===0||seaRust[order[i-1]]>seaRust[m]));
}

export function hullAt(row,progress){
  const year=Math.max(0,Math.min(1,progress));
  if(!row)return {loss:0,rust:0,flow:0};
  if(!row.connected||row.metal==='Cu')return {loss:0,rust:year*(row.connected&&row.metal==='Cu'?1:.46),flow:row.connected?-1:0};
  const life=row.available/demand;
  return {loss:life>0?utilization*Math.min(1,year/life):0,rust:.46*Math.max(0,year-life),flow:year<=life&&life>0?1:0};
}
