import {daDien,bieuDien} from './bieu_dien.js';
// Các mẫu độc lập trong Phần 3. Không ghi đè tham số thí nghiệm.
const goc=(ten,i,chon=0,t=1,v=0,chu)=>({ten,i,chon,t,v,chu});
export const cachXem={
 '10-01':[goc('⁶Li',1,0),goc('⁷Li',1,1),goc('⁷Li⁺',1,2)],
 '10-15':[goc('Cầu–que',1,4),goc('Cấu tạo',1,4,1,0,'H–C≡C–H · đếm cả hai đầu'),goc('Xen phủ',1,4)],
 '10-16':[goc('Băng',0,0,0),goc('Nước lỏng',0),goc('So hai cụm',3)],
 '10-29':[goc('Cho nhận',1,0,1,0,'[Na]⁺ và [Cl]⁻ · chuyển electron'),goc('Lewis O₂',2,1,1,0,'O₂ · hai cặp chung, mỗi O giữ hai cặp riêng'),goc('Cấu tạo',2,1,1,0,'O=O · hai cặp electron chung')],
 '11-13':[goc('Tia sét',1,1,1,0,'N₂ + O₂ → 2NO · nhiệt độ cao'),goc('Oxi hoá',2,0,0,0,'2NO + O₂ → 2NO₂'),goc('Nước mưa',2,0,1,0,'4NO₂ + O₂ + 2H₂O → 4HNO₃')],
 '11-26':[goc('Mạch thẳng',1,0,1,0,'CH₃–CH₂–CH₂–CH₃'),goc('Mạch nhánh',1,1,1,0,'CH₃–CH(CH₃)–CH₃'),goc('So khung C',3)],
 '12-14':[goc('Cầu O',0),goc('Thêm nước',1,0,0),goc('Sản phẩm',1)],
 '12-22':[goc('Gần pI',1,0,1,6),goc('Lys',2),goc('Đảo cực',2,1)],
 '12-26':[goc('Ethylene',1,0,0),goc('Đoạn PE',1,0,1,0,'[–CH₂–CH₂–]ₙ · trích đoạn'),goc('Tạo amide',2)],
 '12-27':[goc('Hai mạch',1),goc('Một cầu',1,1),goc('Hai cầu',1,2)],
 '12-31':[goc('Ô Cu',0,0,0),goc('Đặc khít',0),goc('Mặt cắt',1,1,1,1)],
 '12-39':[goc('Au–Cu',1,1,1,25),goc('Thép Fe–C',1,2,1,12),goc('Cắt lớp',1,2,1,12,'Lát cắt Fe–C · giữ C ở khe')],
 '12-50':[goc('Vuông phẳng',1),goc('Tứ diện',1,1),goc('Bát diện',1,2)]
};
export function giaiThich(b,s){
 const id=b.code.slice(4),j=s.gocDoc??0;
 const a=(b.cachXem ?? cachXem[id])[j];
 const st={...s,...a,kiem:true,dem:[],xenPhu:j===2};
 const c=b.ve(a.i,st);
 if(a.chu){c.chu=a.chu;delete c.soDong}
 function loc(giu){
   c.hat=c.hat.filter(giu);
   const ids=new Set(c.hat.map(x=>x.id));
   c.lien=c.lien.filter(l=>ids.has(l.a)&&ids.has(l.b));
 }
 if(id==='10-15'&&j===1)return bieuDien(c,'Cấu tạo',b.code,st);
 if(id==='10-29'&&j>0)return bieuDien(c,j===1?'Lewis':'Cấu tạo',b.code,st);
 if(id==='11-26'&&j===2)loc(h=>h.el==='C');
 if(id==='12-14')c.ghim=['og',...(j?['ow']:[])];
 if(id==='12-39'&&j===2)loc(h=>h.p[2]<1);
 if(id==='12-50')daDien(c);
 return c;
}
