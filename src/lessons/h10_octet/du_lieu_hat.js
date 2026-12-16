import {ganVanDung} from '../../kit/hat/bai/van_dung.js';
import {manGoi} from '../../kit/hat/bai/canh.js';
import {ve} from './mo_hinh.js';
const tachLop={
  "loai": "den",
  "names": [
    "Bóng đèn",
    "Dây tóc",
    "Khí Ar"
  ],
  "chu": [
    "Bên trong bóng đèn dây tóc có gì?",
    "Chấm xanh minh hoạ Ar quanh dây tóc.",
    "Xét một nguyên tử Ar trong khí nạp."
  ],
  "ve": "Về Ar",
  "goiY": "Dự đoán vì sao Ar ít phản ứng."
};
export const bai={
traLoiChinh:'Argon có lớp electron ngoài cùng bão hoà nên rất ít phản ứng. Dùng argon thay cho không khí giúp hạn chế dây tóc nóng bị oxi hoá.',
chat:'nhua',tachLop,giai:0,...{"code":"CHEM10-29","id":"h10_octet","ten":"Quy tắc octet","anh":"bong_den_ar","vat":"Đèn argon","q":"Vì sao argon thích hợp để bảo vệ dây tóc bóng đèn?","chot":"Argon có lớp electron ngoài bão hoà. Quy tắc octet giúp giải thích nhiều trường hợp liên kết, còn H chỉ cần hai electron ở lớp thứ nhất."},ve,ds:[
manGoi('Đếm các chấm trên vòng xa tâm nhất của mỗi nguyên tử.','Khí trong bóng đèn','Vì sao Ar ít phản ứng hơn Na và Cl?','Đánh dấu lớp ngoài của từng mẫu','Lớp ngoài đã bão hoà|Ar không có electron|Ar là kim loại',0,'Ar có lớp ngoài bão hoà. Trong mô hình này Na dễ nhường, Cl dễ nhận một electron.',{hd:'Quan sát khí quanh dây tóc. Sau dự đoán, lần lượt chọn Ar, Na và Cl để so lớp electron ngoài cùng.',mau:['Ar','Na','Cl'],du:s=>s.thu.length===3,nhac:'Xem cả ba nguyên tử'}),
manGoi('Cộng điện tích của cả cặp sau khi chấm màu chuyển chỗ.','Nhường và nhận','Sau khi Na nhường một electron cho Cl, tổng điện tích là bao nhiêu?','Theo dõi electron của Na','−1|0|+1',1,'Một Na⁺ và một Cl⁻ có điện tích tổng bằng 0. Đây là sơ đồ trao đổi e hoá trị. NaCl rắn gồm mạng ion, không gồm từng phân tử NaCl.'),
manGoi('Ghép từng đôi chấm ở vùng chung giữa các hạt nhân.','Dùng chung','Trong N₂, hai nguyên tử N dùng chung mấy cặp electron?','So lần lượt H₂, O₂, N₂','Một|Hai|Ba',2,'H₂ dùng chung một cặp để mỗi H có 2 electron. O₂ dùng chung hai cặp, N₂ dùng chung ba cặp để mỗi O hay N đủ 8.',{mau:['H₂','O₂','N₂'],du:s=>s.thu.length===3,nhac:'Xem đủ ba phân tử'}),
manGoi('Theo dõi đích đến của từng chấm màu rời nguyên tử cho.','Cân bằng điện tích','Một Mg nhường hai electron. Cần bao nhiêu Cl nếu mỗi Cl nhận một electron?','Theo dõi hai electron rời Mg','Một|Hai|Ba',1,'Hai Cl nhận hai electron. Mg²⁺ và hai Cl⁻ trung hoà điện tích, công thức MgCl₂.')
]};
ganVanDung(bai);
