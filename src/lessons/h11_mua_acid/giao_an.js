import {comparison} from './luot_bai.js';
export const meta={
  id:'h11_mua_acid',title:'Mưa acid từ NOₓ và SO₂',grade:'Hoá 11',layout:'full',
  book:{code:'CHEM11-16',series:'Kết nối tri thức',chapter:2,chapterTitle:'Nitrogen – Sulfur',lesson:6,lessonTitle:'Một số hợp chất của nitrogen với oxygen',pages:'38–39'},
  mainQuestion:'Vì sao khí thải từ nhà máy và giao thông làm nước mưa có tính acid mạnh hơn?',
  chain:[['Nguồn','SO₂ và NOₓ'],['Khí quyển','tạo acid'],['Nước mưa','đo pH']]
};
export const steps=[
  {short:'Nhận diện nguồn',q:'SO₂ và NOₓ có thể đến từ đâu?',goal:'Chạm nhà máy và xe trên đường để nhận diện hai nguồn.'},
  {short:'Đo hai trận mưa',q:'Cùng điều kiện mưa và giao thông, xử lí SO₂ làm pH đổi thế nào?',goal:'Đo hai lượt tại trạm hứng mưa và đọc hai số pH.'},
  {short:'Giảm phát thải',q:'Làm thế nào để giảm lượng acid đến khu dân cư?',goal:'Áp dụng một biện pháp và đo pH ở trạm hứng.'},
  {short:'Tính lượng đá vôi',q:'Nhà máy cần bao nhiêu đá vôi tinh khiết để khử hết SO₂?',goal:'Nhập hai khối lượng theo tấn mỗi ngày.'}
];
export const acidEquations=[
  '2SO₂ + O₂ + 2H₂O → 2H₂SO₄',
  '4NO₂ + O₂ + 2H₂O → 4HNO₃'
];
export const MIX={parts:[
  {name:'Đặt vấn đề',kind:'rieng',sub:'nhà máy và giao thông',scenes:[{n:'Tìm nguồn phát thải',steps:[0],kq:'đã nhận diện hai nguồn'}]},
  {name:'Tiến hành thí nghiệm',kind:'rieng',sub:'so hai mẫu nước mưa',scenes:[comparison]},
  {name:'Giải thích',kind:'rieng',sub:'từ khí thải đến nước mưa',scenes:[{n:'Giải thích hai số đo pH',id:'acid-hoa',giai:{buoc:1,hinh:'chart',q:'Vì sao bật xử lí SO₂ làm pH tăng mà mẫu vẫn là mưa acid?',doc:['Phương trình tổng quát trong khí quyển',...acidEquations,'SO₂ bị oxi hoá trong khí quyển và góp phần tạo H₂SO₄ trong nước. NO từ quá trình đốt có thể chuyển thành NO₂ rồi góp phần tạo HNO₃. Xử lí SO₂ làm giảm đóng góp từ nguồn sulfur nhưng các oxide của nitrogen vẫn có thể tạo acid. Nồng độ H⁺ tăng làm pH giảm.','Nước mưa thông thường có pH khoảng 5,6 do CO₂ hoà tan. Mưa có pH dưới 5,6 được gọi là mưa acid.','Phơi nhiễm lặp lại có thể làm suy yếu cây, acid hoá hồ và bào mòn công trình bằng đá vôi.'],luu:'Màu giọt mưa là quy ước của mô hình. Nước mưa ngoài thực tế cần được đo pH.'}}]},
  {name:'Vận dụng',kind:'rieng',sub:'kiểm soát khí thải',scenes:[
    {n:'Chọn biện pháp giảm phát thải',steps:[2],kq:'đã kiểm nghiệm biện pháp'},
    {n:'Tính đá vôi cho nhà máy',steps:[3],kq:'đã tính cân bằng vật chất'}],
    sum:'Biện pháp kiểm soát cần phù hợp nguồn phát thải. Nhu cầu đá vôi lí thuyết phụ thuộc vào lượng sulfur trong nhiên liệu.'}
],tu:[['NOₓ','Kí hiệu chung cho các oxide của nitrogen. Bài xét đóng góp của NO và NO₂.'],['pH','Đại lượng đặc trưng độ acid hoặc base. pH càng thấp, môi trường càng acid.'],['Trạm hứng mưa','Hứng nước mưa trước khi chạm đất để đo pH.']],
tongKet:'Khí thải từ đốt nhiên liệu có thể tạo acid trong khí quyển. Có thể kiểm tra tác động của một biện pháp bằng cách chỉ thay đổi biện pháp đó rồi so pH của hai mẫu nước mưa.'};

export const causeQuestion={
  id:'nguon-acid',q:'Khi tháp chỉ giữ SO₂, vì sao khí thải giao thông vẫn có thể làm mưa acid?',
  chon:[
    {k:'CO2',text:'NOₓ chuyển thành CO₂ và tạo carbonic acid trong mưa.',dung:false,vi_sao:'NOₓ chứa nitrogen và oxygen. CO₂ hoà tan giải thích một phần độ acid tự nhiên của nước mưa.'},
    {k:'HNO3',text:'NOₓ từ động cơ có thể bị oxi hoá và góp phần tạo HNO₃ trong nước mưa.',dung:true,vi_sao:'Đúng. Tháp xử lí SO₂ ở nhà máy giảm tác nhân tạo H₂SO₄. NOₓ từ nguồn khác vẫn có thể góp phần tạo HNO₃.'}
  ]
};
