export const meta = {
  id: 'h10_khoi_pho_ke', title: 'Khối phổ kế · Đồng vị', grade: 'Hoá 10', layout: 'full',
  book: { code:'CHEM10-08', series:'Kết nối tri thức', chapter:1, chapterTitle:'Cấu tạo nguyên tử', lesson:2, lessonTitle:'Nguyên tố hoá học', pages:'17–20' },
  mainQuestion:'Hai mẫu của cùng một nguyên tố có thể có nguyên tử khối trung bình khác nhau vì sao?',
  chain:[['Mẫu','đồng vị'],['Phân tích','tách ion'],['Detector','phổ khối']],
};
export const steps=[
  { short:'Xem đường ion', q:'Từ cửa nạp mẫu tới detector, ion đi qua đâu?',goal:'Chạm vỏ máy để mở mặt cắt.' },
  { short:'Đo phổ của mẫu', q:'Khi đổi tỉ lệ đồng vị, vị trí đỉnh và nguyên tử khối trung bình thay đổi thế nào?',goal:'Chọn mẫu, đo hai thành phần khác nhau của cùng nguyên tố rồi giải thích.' },
  { short:'Iodine trong thực tế',q:'¹²⁷I trong muối i-ốt và ¹³¹I dùng trong y học khác nhau ở hạt nào?',goal:'Dùng số hiệu nguyên tử của iodine (Z = 53) để giải thích.' },
];
export const experiment={n:'Đổi thành phần đồng vị',steps:[1],sid:'1.0',cot:['element','fractions','mean'],so:'mean',kq:'đã so phổ và giải thích'};
export const MIX={
  parts:[
    {name:'Đặt vấn đề',sub:'đường đi của ion',kind:'rieng',scenes:[{n:'Xem khối phổ kế',steps:[0],kq:'đã mở mặt cắt'}]},
    {name:'Tiến hành thí nghiệm',sub:'khám phá một khối phổ kế',kind:'rieng',scenes:[experiment]},
    {name:'Giải thích',sub:'đọc phổ và tính trung bình',kind:'rieng',scenes:[{n:'Đọc phổ đồng vị',id:'doc-pho',giai:{hinh:'chart',buoc:1,q:'Tại sao đỉnh cao hơn làm giá trị trung bình gần số khối của đồng vị đó hơn?',doc:['Trong mô hình, mọi ion có điện tích +1 và detector có cùng đáp ứng. Vị trí đỉnh biểu thị m/z. Chiều cao biểu thị phần trăm số ion.','Đổi thành phần mẫu làm đổi chiều cao các đỉnh. Nguyên tử khối trung bình gần đúng bằng tổng của từng số khối nhân với phần số nguyên tử tương ứng.'],luu:'Máy hiển thị các vạch phổ danh định, lấy số khối xấp xỉ khối lượng đồng vị.'}}]},
    {name:'Vận dụng',sub:'iodine-127 và iodine-131',kind:'rieng',scenes:[{n:'Nhận diện hai đồng vị iodine',steps:[2],kq:'đã giải thích bằng cấu tạo nguyên tử'}]},
  ],
  tongKet:'Các đồng vị cùng số proton và khác số neutron. Phổ cho biết các số khối danh định và thành phần đồng vị của mẫu. Giá trị trung bình phụ thuộc thành phần đó.',
  tu:[['Đồng vị','Các nguyên tử cùng số proton nhưng khác số neutron.'],['m/z','Tỉ số khối lượng ion trên số điện tích. Bài dùng ion đơn điện tích dương.'],['Detector','Bộ phận ghi tín hiệu khi ion tới.']],
};

export const questions={
  answer:{id:'answer',q:steps[1].q,chon:[
    {k:'0',text:'Mỗi đồng vị giữ vị trí đỉnh của nó. Chiều cao đỉnh và nguyên tử khối trung bình thay đổi theo tỉ lệ đồng vị.',dung:true,vi_sao:'Đúng. Tỉ lệ đồng vị thay đổi trọng số trong phép tính trung bình.'},
    {k:'1',text:'Đổi tỉ lệ đồng vị làm các đỉnh dịch sang số khối mới.',dung:false,vi_sao:'Hai đỉnh vẫn ở cùng giá trị m/z vì số khối và điện tích của từng loại ion vẫn giữ nguyên. Hãy so chiều cao của cùng một đỉnh ở hai lượt.'}
  ]},
  iodine:{id:'iodine',q:steps[2].q,chon:[
    {k:'0',text:'Cùng 53 proton. ¹²⁷I có 74 neutron, ¹³¹I có 78 neutron. Hai đồng vị có cấu hình electron như nhau ở trạng thái nguyên tử trung hoà.',dung:true,vi_sao:'Đúng. Cấu hình electron tương ứng giải thích tính chất hoá học rất gần nhau của hai đồng vị.'},
    {k:'1',text:'¹³¹I có thêm bốn proton và cùng số neutron với ¹²⁷I.',dung:false,vi_sao:'Cả hai đều là iodine nên cùng có 53 proton. Hiệu 131 − 127 = 4 là số neutron chênh lệch.'}
  ]}
};
