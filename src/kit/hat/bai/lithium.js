// x là phần trăm số nguyên tử ⁶Li. Chỉ phục dựng nhãn từ phiếu phân tích.
export const khoiLuong=x=>6.0151*x/100+7.0160*(1-x/100);
export const mucTieu=6.990;
export const inKhoiLuong=x=>khoiLuong(x).toFixed(3).replace('.',',')+' u';
export const khop=x=>Math.abs(x-2.6)<=.200001;
export function thuTiLe(s,x){
 if(s.xong||s.dau==null)return;
 s.v=x;
 s.thu=[s.chon];
 if(!khop(x)){
   delete s.dauHieu;delete s.lyDo;s.kiem=false;
 }
}
// Thử các nhãn trên phiếu, không làm biến đổi nguyên tử trong lọ.
export const soLi=x=>x.toFixed(1).replace('.',',');
export const nhanThu=[1,2.6,5];
export function buocLi(s){
 if(s.dau==null)return '1/3 · Có thể dùng nhãn của lô A cho lô B không?';
 if(s.xong)return 'Đã khôi phục nhãn lô B · Khoảng 2,6% ⁶Li.';
 if(s.kiem)return 'Xem lại phiếu rồi sửa câu trả lời.';
 if(!s.thu.length||s.xemA)return '2/3 · Mẫu quá nhẹ. Bấm một nhãn khác để thử.';
 if(khop(s.v)){
   if(s.dauHieu==null)return '2/3 · Chọn nhãn gần nhất với tỉ lệ vừa thử.';
   return s.lyDo==null?'3/3 · Vì sao nguyên tử ⁶Li nhẹ hơn ⁷Li?':'3/3 · Em đã chọn nhãn và giải thích xong.';
 }
 return khoiLuong(s.v)>mucTieu?'2/3 · Quá nặng. Thử nhãn có nhiều ⁶Li hơn.':'2/3 · Quá nhẹ. Thử nhãn có ít ⁶Li hơn.';
}
