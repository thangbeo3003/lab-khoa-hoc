const fixed = {factory:'cao',traffic:'cao'};
export const comparison = {
  sid:'1.0', n:'Đo pH trước và sau xử lí', steps:[1], giu:fixed, range:{},
  cot:['filter','factory','traffic','ph'], so:'ph', kq:'đã so hai mẫu nước mưa',
  luot:[
    {ten:'Chưa xử lí SO₂', step:1, dat:{...fixed,filter:false}},
    {ten:'Đã xử lí SO₂', step:1, dat:{...fixed,filter:true}}
  ],
  hoi:[{id:'acid',q:'Khi chỉ bật hệ xử lí SO₂, hai mẫu nước mưa cho thấy điều gì?',chon:[
    {k:'rise',text:'pH tăng. Lượng acid tạo thành giảm, nhưng các nguồn phát thải vẫn còn.',dung:true,vi_sao:'Xử lí SO₂ làm giảm phần acid từ sulfur. NOₓ vẫn góp phần tạo nitric acid.'},
    {k:'fall',text:'pH giảm vì nước mưa chứa ít acid hơn.',dung:false,vi_sao:'Nồng độ H⁺ thấp hơn ứng với pH cao hơn. Hãy so hai số đo ở trạm hứng mưa.'},
    {k:'neutral',text:'pH đạt 7 vì toàn bộ khí gây mưa acid đã được loại bỏ.',dung:false,vi_sao:'Thiết bị chỉ giảm SO₂. NOₓ vẫn có trong khí quyển và nước mưa nền có pH khoảng 5,6.'}
  ]},{id:'nguong',q:'Đối chiếu hai điểm đã đo với mốc pH 5,6. Mẫu nào là mưa acid?',chon:[
    {k:'one',text:'Chỉ mẫu thu trước khi xử lí SO₂.',dung:false,vi_sao:'Điểm sau xử lí dịch sang phải nhưng vẫn nằm bên trái mốc 5,6.'},
    {k:'both',text:'Cả hai mẫu, vì cả hai giá trị pH đều dưới 5,6.',dung:true,vi_sao:'Xử lí làm pH tăng nhưng chưa đưa mẫu qua ngưỡng 5,6.'},
    {k:'none',text:'Cả hai mẫu đều vượt mốc 5,6.',dung:false,vi_sao:'Đọc vị trí hai điểm trên trục pH rồi so từng điểm với đường nét đứt.'}
  ]}]
};
