/* Mô hình xu hướng ở cùng lượng mưa và điều kiện vận chuyển.
   Các hệ số là phần đóng góp H⁺ hiệu dụng tại điểm hứng, đơn vị mol/L. */
const sulfur = { cao: 0.000040, thap: 0.000010 };
const nitrogen = { cao: 0.000010, thap: 0.0000025 };
export function measure({factory,traffic,filter}) {
  const hydrogen = 10 ** -5.6 + sulfur[factory] * (filter ? 0.2 : 1) + nitrogen[traffic];
  return {factory,traffic,filter,ph:-Math.log10(hydrogen)};
}
export function fuelBalance(coalTonnes, sulfurPercent) {
  const sulfurTonnes=coalTonnes*sulfurPercent/100;
  return {so2:sulfurTonnes*64/32,carbonate:sulfurTonnes*100/32};
}
export const phText = value => value.toLocaleString('vi-VN',{minimumFractionDigits:2,maximumFractionDigits:2});

export function rainColor(ph){
  if(ph<4.5)return '#b5683a';
  return ph<5.6?'#ae8a2d':'#558caa';
}
