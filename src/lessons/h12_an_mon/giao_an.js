import {metals,sampleName} from './mo_hinh.js';
export const meta={id:'h12_an_mon',title:'Ăn mòn điện hoá và bảo vệ vỏ tàu',grade:'Hoá 12',layout:'full',
  book:{code:'CHEM12-03',series:'Kết nối tri thức',chapter:6,chapterTitle:'Đại cương về kim loại',lesson:22,lessonTitle:'Sự ăn mòn kim loại',pages:'103–104'},
  mainQuestion:'Vì sao gắn Zn vào phần chìm của vỏ thép có thể bảo vệ tàu?',
  chain:[['Giá thử','quan sát điện cực'],['Mẫu Fe','so mức gỉ'],['Mạn tàu','lắp anode'] ]};
export const steps=[
  {short:'Khảo sát ụ tàu',q:'Phần thép nào cần bảo vệ, và thử vật liệu ở đâu?',goal:'Chạm vị trí lắp dưới đường nước và giá mẫu trên cầu tàu.'},
  {short:'Mạch Zn–Cu',q:'Khi đóng khoá nối Zn với Cu, bọt H₂ xuất hiện rõ ở đâu?',goal:'So hai lượt ở cùng bộ điện cực trong H₂SO₄ loãng.'},
  {short:'Bốn mẫu Fe',q:'Cùng thời gian ngâm, kim loại nào giúp Fe ít gỉ hơn?',goal:'Tua cả giá tới ngày thứ ba, rồi chạm từng mẫu để so dấu gỉ.'},
  {short:'Lắp anode',q:'Có thể bảo vệ phần thép lộ đủ một năm bằng khối kim loại nào?',goal:'Lắp khối dưới đường nước, nối điện với vỏ rồi kiểm tra một năm.'},
  {short:'Nghiệm thu',q:'Lượng Zn nhỏ nhất là bao nhiêu và cần kiểm gì khi nghiệm thu tàu?',goal:'Tính dung lượng, hiệu suất và khối lượng. Chọn hạng mục cần kiểm.'}
];
export const trials=[
  {sid:'1.0',n:'Đóng và mở khoá K',steps:[1],giu:{},cot:['closed','observation','path'],so:'observation',luot:[false,true].map(closed=>({ten:closed?'Đóng K':'Mở K',step:1,dat:{closed}})),
    hoi:[{id:'gas',q:'Dấu hiệu nào cho thấy electron từ Zn đã đến Cu?',chon:[
      {k:'wrong',text:'Cu tan thành ion và giải phóng H₂.',dung:false,vi_sao:'Cu nhận electron qua dây; ion H⁺ nhận electron tại bề mặt Cu.'},
      {k:'gas',text:'Khi đóng K, bọt H₂ xuất hiện rõ trên Cu.',dung:true,vi_sao:'Zn nhường electron. Ion H⁺ nhận electron tại Cu và tạo H₂.'}]}]},
  {sid:'1.1',n:'So bốn mẫu Fe',steps:[2],giu:{},cot:['metal','observation','path'],so:'observation',luot:metals.map(metal=>({ten:sampleName(metal),step:2,dat:{metal}})),
    hoi:[{id:'protect',q:'Mẫu nào cho bằng chứng để chọn anode bảo vệ vỏ tàu?',chon:[
      {k:'cu',text:'Fe–Cu, vì Cu bền nên Fe sẽ bền theo.',dung:false,vi_sao:'Fe đóng vai trò anode khi tiếp xúc Cu; phần thép lộ bị ăn mòn.'},
      {k:'zn',text:'Fe–Zn, vì Zn hao trong khi Fe ít gỉ hơn mẫu trần.',dung:true,vi_sao:'Zn bị oxi hoá và cung cấp electron cho Fe qua mối tiếp xúc.'}]}]}
];
export const MIX={parts:[
  {name:'Đặt vấn đề',kind:'rieng',sub:'ụ tàu ven biển',scenes:[{n:'Khảo sát mạn và cầu tàu',steps:[0]}]},
  {name:'Tiến hành thí nghiệm',kind:'rieng',sub:'giá thử trên cầu tàu',scenes:trials,sum:'Khoá K khép kín đường dẫn electron. Trong nước có oxygen, Fe tiếp xúc Zn ít gỉ hơn Fe trần; Fe tiếp xúc Cu hoặc Sn bị ăn mòn ở phần thép lộ.'},
  {name:'Giải thích',kind:'rieng',sub:'đường đi của electron',scenes:[{n:'Lần theo electron',id:'electron',giai:{buoc:2,hinh:'chart',q:'Tại sao Zn hao trong khi Fe được bảo vệ?',doc:[
    'Ở anode, Zn → Zn²⁺ + 2e⁻. Electron đi qua mối nối kim loại tới vỏ thép.',
    'Trong nước có oxygen, ở cathode: O₂ + 2H₂O + 4e⁻ → 4OH⁻. Nếu Fe là anode thì Fe → Fe²⁺ + 2e⁻; các sản phẩm tiếp tục biến đổi và tạo gỉ.',
    'Trong cốc acid ở màn khoá K, phản ứng cathode là 2H⁺ + 2e⁻ → H₂. Trên tàu, mối nối điện và nước biển quanh hai kim loại duy trì mạch bảo vệ.'],luu:'Lớp sơn nguyên vẹn cách li thép với môi trường. Phép so kim loại tiếp xúc dùng thép có phần bề mặt lộ.'}}]},
  {name:'Vận dụng',kind:'quytrinh',sub:'cứu vỏ tàu Bình Định',scenes:[{n:'Thử trong nước biển và lắp khối bảo vệ',steps:[3]},{n:'Tính Zn và nghiệm thu',steps:[4],can:'ket_luan'}],sum:'Kiểm đủ dung lượng Zn, vị trí lắp dưới nước và mối nối dẫn điện; kiểm tra cả thép và lớp sơn.'}
],tu:[['Anode','Điện cực xảy ra sự oxi hoá.'],['Cathode','Điện cực xảy ra sự khử.'],['Anode hi sinh','Kim loại hoạt động hơn bị hao để bảo vệ thép.'],['Ah','Ampere-giờ, đơn vị điện lượng.']],
tongKet:'Tấm Zn nối điện với vỏ thép cùng ngập trong nước biển đóng vai trò anode. Zn bị oxi hoá và cung cấp electron cho thép.'};
