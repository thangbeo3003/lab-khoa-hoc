// Mạch bài của dạng hạt: mỗi màn nói rõ vì sao làm, em thấy gì, vậy thì sao.
// Hình giữ nguyên. Lời ở đây chỉ nhắc lại điều hình đã cho thấy, không thêm số mới:
// số nào trong "thay" và "vay" cũng phải có trong nhãn động, dữ liệu màn hoặc facts.md
// của bài (dev/hat13_mach.test.mjs kiểm).
//
// Mỗi màn một mục, theo thứ tự b.ds:
//   vi       Vì sao làm bước này. Bắt đầu bằng "Để", nối về câu hỏi chính.
//   nhin     Cách làm, chỉ ghi khi màn chưa có lời hướng dẫn riêng (hd).
//   thay     Điều em thấy. Mảng thì xếp theo b.ds[j].mau, mỗi mẫu một dòng và ở lại
//            sau khi đổi mẫu. Chuỗi thì dùng cho màn một mẫu.
//   sauKiem  true khi điều em thấy chính là đáp án phải tự đếm hay tự đo:
//            chỉ hiện sau khi kiểm đúng.
//   vay      Một câu trả lời thẳng câu hỏi của màn. Chỉ hiện khi đã đúng.
//   truocSau Tên hai ô khi máy xếp khung lúc đầu cạnh khung lúc cuối của một mẫu (mặc định "Lúc đầu", "Lúc cuối");
//            false thì không xếp. Bỏ trống: máy chỉ xếp khi hai khung khác nhau.
//   do       Số đo của từng mẫu cho thước so trên hình: {dv: đơn vị, so: [...]} xếp theo mau.
//            Số ghi ở đây phải trùng số trong "thay" của mẫu đó.
//   truocSau Màn một mẫu: false để không xếp khung lúc đầu cạnh khung lúc cuối,
//            hoặc [tên khung đầu, tên khung cuối]. Bỏ trống thì máy tự xếp khi hai khung khác nhau.
// Màn Vận dụng chỉ cần "vi": hình tình huống đã có số đo, câu kết lấy từ "ket" của màn.
export const MACH={
'CHEM10-01':[
 {vi:'Để biết vì sao hai lô cùng là lithium mà số đo trung bình lại khác nhau.',
  thay:'Khi phần ⁶Li trong mẫu giảm, số trung bình tăng từ 6,940 u lên 6,990 u.',
  vay:'Lô B chứa ít ⁶Li hơn lô A nên nguyên tử khối trung bình của B lớn hơn.'},
 {vi:'Để phân biệt hai cách một nguyên tử lithium có thể khác đi: đổi neutron hay đổi electron.',
  thay:['3 p · 3 n · 3 e','3 p · 4 n · 3 e','3 p · 4 n · 2 e'],
  vay:'Từ ⁷Li sang ⁷Li⁺ chỉ mất 1 electron. Proton và neutron giữ nguyên nên khối lượng gần như không đổi.'},
 {vi:'Để biết electron của nguyên tử chiếm những vùng không gian có hình dạng nào.',
  thay:['một khối cầu quanh hạt nhân','hai thuỳ ở hai bên hạt nhân, giữa có vùng trống','cấu hình [Ar] 3d⁶ 4s²','cấu hình [Ar] 3d⁶'],
  vay:'Orbital p là hình có hai thuỳ khác dấu. Orbital s là hình cầu.'},
 {vi:'Để trả lời câu hỏi chính bằng số đo: tìm tỉ lệ ⁶Li của lô B.'}
],
'CHEM10-29':[
 {vi:'Để tìm điểm riêng của Ar khiến nó được nạp vào bóng đèn.',
  thay:['lớp ngoài cùng có 8 e','lớp ngoài cùng có 1 e','lớp ngoài cùng có 7 e'],
  vay:'Ar đã đủ 8 electron ở lớp ngoài cùng nên ít phản ứng. Na có 1, Cl có 7 nên chưa bền.',do:{dv:' e',so:[8,1,7]}},
 {vi:'Để thấy nguyên tử chưa đủ 8 electron như Na và Cl đạt lớp ngoài bền bằng cách nào.',
  thay:'1 electron chuyển từ Na sang Cl. Na thành Na⁺, Cl thành Cl⁻.',
  vay:'Tổng điện tích bằng 0: một điện tích dương của Na⁺ bù một điện tích âm của Cl⁻.'},
 {vi:'Để thấy cách thứ hai để đủ lớp ngoài: hai nguyên tử góp electron dùng chung.',
  thay:['1 cặp chấm nằm giữa hai hạt nhân','2 cặp chấm nằm giữa hai hạt nhân','3 cặp chấm nằm giữa hai hạt nhân'],
  vay:'N₂ dùng chung 3 cặp electron. H₂ dùng chung 1 cặp, O₂ dùng chung 2 cặp.',do:{dv:' cặp',so:[1,2,3]}},
 {vi:'Để dùng ion Na⁺ và Cl⁻ vừa học giải thích việc muối tan trong nước.'}
],
'CHEM10-15':[
 {vi:'Để biết ba nét của C≡C có giống nhau không.',
  nhin:'Xem khung C₂H₂ được ghép. Tách phần nối dọc trục C–C khỏi các phần nằm hai bên trục.',
  thay:'Giữa hai C có 1 phần nối dọc trục và 2 phần xen phủ ở hai bên trục.',
  vay:'C≡C gồm 1 liên kết σ và 2 liên kết π, không phải ba liên kết giống nhau.'},
 {vi:'Để tập đếm σ và π trên cả phân tử, không chỉ ở một liên kết.',sauKiem:true,
  thay:['2 cặp nguyên tử nối nhau, không có phần xen phủ bên','2 cặp nguyên tử nối nhau, mỗi cặp thêm 1 phần xen phủ bên','1 cặp nguyên tử nối nhau, thêm 2 phần xen phủ bên','5 cặp nguyên tử nối nhau, riêng cặp C–C thêm 1 phần xen phủ bên','3 cặp nguyên tử nối nhau, riêng cặp C–C thêm 2 phần xen phủ bên'],
  vay:'Mỗi cặp nguyên tử nối nhau góp 1σ. Mỗi phần xen phủ bên góp 1π.'},
 {vi:'Để hình dung hai liên kết π của một liên kết ba nằm thế nào trong không gian.',sauKiem:true,
  thay:'Nhìn dọc trục N–N, cặp thuỳ tím và cặp thuỳ cam nằm trên hai đường cắt nhau 90°.',
  vay:'Hai mặt phẳng chứa hai hệ π vuông góc với nhau.'},
 {vi:'Để trả lời câu hỏi chính bằng tay: lắp H–C≡C–H và đếm từng loại que.'}
],
'CHEM10-16':[
 {vi:'Để biết vì sao băng nổi lên mặt hồ chứ không chìm.',
  thay:'Cùng 6 phân tử: ở băng chúng xếp thành vòng mở rộng, ở nước lỏng chúng xích lại gần nhau.',
  truocSau:['Băng','Nước lỏng'],
  vay:'Băng chiếm nhiều chỗ hơn nước lỏng có cùng số phân tử, nên băng nhẹ hơn và nổi.'},
 {vi:'Để thấy liên kết hydrogen giữ các phân tử H₂O với nhau mạnh đến mức nào.',
  thay:['các phân tử tách nhau ở khoảng 100 °C','các phân tử tách nhau ở khoảng −60,3 °C'],
  vay:'H₂S sôi trước, ở khoảng −60,3 °C. H₂O phải tới 100 °C mới sôi.',do:{dv:' °C',so:[100,-60.3]}},
 {vi:'Để so với nước: khi không có liên kết hydrogen, nhiệt độ sôi phụ thuộc vào đâu.',
  thay:['sôi ở khoảng −161,5 °C','sôi ở khoảng −88,6 °C','sôi ở khoảng −42,1 °C','sôi ở khoảng −0,5 °C','sôi ở khoảng 36,1 °C','sôi ở khoảng −188 °C','sôi ở khoảng −34 °C','sôi ở khoảng 59 °C','sôi ở khoảng 184 °C'],
  vay:'Trong dãy alkane thẳng, phân tử càng lớn thì nhiệt độ sôi càng cao.',do:{dv:' °C',so:[-161.5,-88.6,-42.1,-0.5,36.1,-188,-34,59,184]}},
 {vi:'Để trả lời trọn câu hỏi chính: băng đã nổi thì nước bên dưới ra sao.'}
],
'CHEM11-13':[
 {vi:'Để biết vì sao bình thường nitrogen trong không khí không tự xuống đất được.',
  nhin:'Đếm số nét nối giữa hai nguyên tử trong N₂ rồi trong O₂.',
  thay:'N₂ có 3 nét nối giữa hai N. O₂ có 2 nét nối giữa hai O.',
  vay:'N₂ có liên kết ba rất bền nên ở điều kiện thường khó phản ứng với O₂.'},
 {vi:'Để biết tia sét làm được việc gì mà điều kiện thường không làm được.',
  thay:['N₂ và O₂ vẫn nguyên, không có N nào nối với O','N và O đổi chỗ nối, tạo ra 2 phân tử NO'],
  vay:'Phải có nhiệt độ cao của tia sét thì N₂ và O₂ mới tạo thành NO.'},
 {vi:'Để theo nguyên tử N từ NO trên trời tới giọt nước mưa.',
  thay:'Nguyên tử N được đánh dấu lần lượt nối với 1, 2 rồi 3 nguyên tử O: NO, NO₂, rồi HNO₃. Trong nước là NO₃⁻.',
  vay:'Nitrogen theo nước mưa xuống đất ở dạng ion nitrate NO₃⁻.'},
 {vi:'Để tính xem một trận mưa đưa xuống ruộng bao nhiêu nitrogen.'}
],
'CHEM11-26':[
 {vi:'Để có mẫu so sánh: bốn nguyên tử C của butane nối với nhau thế nào.',
  nhin:'Xoay khung butane rồi xem C thứ hai nối với mấy nguyên tử C.',
  thay:'Trong butane, C thứ hai nối với 2 C: bốn C tạo thành một mạch thẳng.',
  vay:'Không nhất thiết. Cùng C₄H₁₀ nhưng bốn C còn có thể nối theo cách khác, phần sau em sẽ lắp thử.'},
 {vi:'Để tự tìm ra các cách nối bốn nguyên tử C của C₄H₁₀.',
  thay:['C thứ hai nối với 2 C: mạch thẳng','C thứ hai nối với 3 C: mạch có nhánh'],
  vay:'Có 2 khung khác nhau: mạch thẳng là butane, mạch nhánh là 2-methylpropane.'},
 {vi:'Để không nhầm một phân tử nhìn từ góc khác với một chất mới.',
  thay:'Xoay xong, C thứ hai vẫn nối với đúng 2 C như lúc đầu.',
  vay:'Xoay không tạo đồng phân mới vì cách nối giữa các nguyên tử không đổi.'},
 {vi:'Để thấy khác cách nối thì tính chất cũng khác: hai chất sôi ở hai nhiệt độ.'}
],
'CHEM12-14':[
 {vi:'Để biết phân tử saccharose sẽ bị cắt ở chỗ nào khi thuỷ phân.',
  thay:'Giữa hai vòng chỉ có 1 hạt đỏ làm cầu nối. Hạt đỏ là O.',
  vay:'Hai gốc đường của saccharose nối với nhau qua một nguyên tử O.'},
 {vi:'Để biết thuỷ phân biến saccharose thành những chất nào.',
  thay:['1 phân tử nước đi vào chỗ cắt, một đầu nhận H, đầu kia nhận OH. Tách ra glucose và fructose','1 phân tử nước đi vào chỗ cắt, một đầu nhận H, đầu kia nhận OH. Tách ra glucose và fructose'],
  vay:'Nước tham gia phản ứng: 1 saccharose và 1 H₂O cho 1 glucose và 1 fructose.'},
 {vi:'Để kiểm tra trực tiếp câu hỏi chính: sau thuỷ phân, nước đường có tính khử không.',
  thay:['ống nghiệm không có lớp bạc','ống nghiệm có lớp bạc','ống nghiệm có lớp bạc'],
  vay:'Chỉ mẫu sau thuỷ phân tạo lớp bạc với Tollens: nó có tính khử, saccharose ban đầu thì không.'},
 {vi:'Để tính lượng glucose thu được khi thuỷ phân một mẻ nước đường.'}
],
'CHEM12-22':[
 {vi:'Để có mốc so sánh: mẫu gần như không mang điện thì đi đâu.',
  thay:'Gly có pI ≈ 5,97, gần pH 6. Điện tích trung bình gần 0 và vạch Gly gần như đứng yên.',
  vay:'Khi pH gần bằng pI, amino acid gần như không mang điện nên ở gần vạch xuất phát.'},
 {vi:'Để biết ở cùng pH 6 mỗi amino acid mang điện dấu gì.',
  thay:['pI ≈ 5,97, gần pH 6: điện tích gần 0','pI ≈ 9,74, cao hơn pH 6: mang điện dương','pI ≈ 3,22, thấp hơn pH 6: mang điện âm'],
  vay:'Ở pH 6, Lys mang điện dương vì pI ≈ 9,74 cao hơn 6. Glu mang điện âm, Gly gần như trung hoà.'},
 {vi:'Để trả lời câu hỏi chính: mẫu mang điện dương và mẫu mang điện âm đi về đâu.',
  thay:['cực âm ở bên trái, vạch Lys đi sang trái','cực âm ở bên phải, vạch Lys đi sang phải'],
  vay:'Lys mang điện dương nên luôn đi về cực âm. Đảo cực thì nó đổi hướng theo.'},
 {vi:'Để dùng quy tắc vừa tìm đọc một bản điện di đã đảo cực.'}
],
'CHEM12-26':[
 {vi:'Để biết các phân tử ethylene nối với nhau ở chỗ nào.',
  thay:'Liên kết đôi C=C của mỗi ethylene mở ra, hai C nối sang phân tử bên cạnh. Các liên kết C–H giữ nguyên.',
  vay:'Ethylene nối mạch qua liên kết đôi C=C. Liên kết C–H không tham gia.'},
 {vi:'Để kiểm tra có phân tử nhỏ nào bị tách ra khi tạo PE không.',
  thay:'3 phân tử ethylene nối thành đoạn 3 mắt xích. Không có phân tử nào rời ra.',
  vay:'Trùng hợp ethylene không tách nước: mọi nguyên tử của ethylene đều nằm lại trong mạch PE.'},
 {vi:'Để so với PE: có cách tạo polymer khác làm tách ra phân tử nhỏ.',
  thay:'OH rời đầu –COOH, H rời đầu –NH₂. Chúng ghép thành 1 phân tử H₂O nằm cạnh liên kết –CO–NH– mới.',
  vay:'Mỗi liên kết amide mới tạo ra kèm một phân tử H₂O tách ra.'},
 {vi:'Để ước tính một mạch PE thật dài bao nhiêu mắt xích.'}
],
'CHEM12-27':[
 {vi:'Để biết lưu hoá đã thêm gì vào giữa các mạch cao su.',
  thay:'Đoạn màu vàng gồm 2 nguyên tử S, một đầu gắn vào mạch này, đầu kia gắn vào mạch bên cạnh.',
  vay:'Cầu lưu huỳnh nối hai mạch cao su với nhau.'},
 {vi:'Để đo xem cầu nối cản hai mạch trượt qua nhau đến đâu.',
  thay:['hai hạt đánh dấu lệch nhau 126%','hai hạt đánh dấu lệch nhau 50%','hai hạt đánh dấu lệch nhau 19%'],
  vay:'Càng nhiều cầu, hai mạch càng khó trượt: độ lệch giảm từ 126% xuống 50% rồi 19%.',do:{dv:'%',so:[126,50,19]}},
 {vi:'Để trả lời câu hỏi chính: sau khi bị kéo, mẫu nào trở lại hình dạng cũ.',
  thay:['sau khi thả, mạch dài 102,5% so với ban đầu','sau khi thả, mạch dài 100% so với ban đầu'],
  vay:'Mẫu có cầu trở về đúng chiều dài ban đầu. Mẫu không cầu vẫn còn dài 102,5%.',do:{dv:'%',so:[102.5,100]}},
 {vi:'Để thấy điều đó trên lốp xe khi bánh lăn qua mặt đường.'}
],
'CHEM12-31':[
 {vi:'Để biết các nguyên tử đồng trong lõi dây xếp thế nào.',
  thay:'Ngoài 8 hạt ở đỉnh, mỗi mặt của ô lập phương có 1 hạt ở chính giữa. Ô có 6 mặt.',
  vay:'Trong ô mạng của Cu, ngoài các đỉnh còn có nguyên tử ở tâm của cả 6 mặt.'},
 {vi:'Để đếm đúng số nguyên tử thuộc về một ô mạng.',sauKiem:true,
  thay:['8 hạt ở đỉnh, 1 hạt ở tâm khối','8 hạt ở đỉnh, 6 hạt ở tâm mặt','12 hạt ở đỉnh, 2 hạt ở tâm đáy, 3 hạt bên trong'],
  vay:'Tính phần thuộc ô của từng hạt rồi cộng lại: BCC 2, FCC 4, HCP 6 nguyên tử.'},
 {vi:'Để trả lời câu hỏi chính: trong lõi đồng, hạt nào chuyển động tạo ra dòng điện.',
  thay:['điện trường hướng sang phải, các chấm cam trôi sang trái','điện trường hướng sang trái, các chấm cam trôi sang phải'],
  vay:'Electron tự do trôi ngược chiều điện trường. Các ion đồng ở nút mạng không đi theo.'},
 {vi:'Để kiểm tra trên một mạch đèn: đảo nguồn thì electron và đèn thay đổi ra sao.'}
],
'CHEM12-39':[
 {vi:'Để biết vàng tây khác vàng nguyên chất ở thành phần nào.',
  nhin:'Đối chiếu màu từng hạt với chú giải Au và Cu dưới hình.',
  thay:'Trong 32 hạt của mẫu có 4 hạt Cu nằm giữa các hạt Au.',
  vay:'Vàng tây là hợp kim: ngoài Au còn có nguyên tử kim loại khác, ở đây là Cu.'},
 {vi:'Để phân biệt hai cách nguyên tử lạ nằm trong mạng kim loại.',
  thay:['cả 32 nút mạng đều là Au','8 hạt Cu nằm đúng tại nút mạng, thay chỗ Au','8 hạt C nhỏ nằm ở khe giữa các nút Fe'],
  vay:'Ở kiểu xen kẽ, nguyên tử nhỏ nằm trong khe giữa các nút mạng, không thay nút nào.'},
 {vi:'Để trả lời câu hỏi chính: cùng một lực, lớp nguyên tử của mẫu nào trượt ít hơn.',
  thay:['lớp trên trượt 98,5% một bước mạng','lớp trên trượt 24,2% một bước mạng'],
  vay:'Hợp kim trượt ít hơn hẳn: 24,2% so với 98,5% của vàng nguyên chất, nên khó biến dạng hơn.',do:{dv:'%',so:[98.5,24.2]}},
 {vi:'Để kiểm tra bằng phép thử ép: mẫu nào bị lõm ít hơn.'}
],
'CHEM12-50':[
 {vi:'Để biết các nhóm trong cisplatin sắp quanh nguyên tử nào.',
  nhin:'Tìm hạt mà mọi nhóm cùng nối vào, rồi tra màu của nó trong chú giải.',
  thay:'Hạt Pt ở giữa nối trực tiếp với 2 Cl và 2 N.',
  vay:'Pt là nguyên tử trung tâm của cisplatin.'},
 {vi:'Để biết quanh một nguyên tử trung tâm có thể gắn bao nhiêu phối tử.',sauKiem:true,
  thay:['4 nguyên tử gắn trực tiếp vào Pt','4 nguyên tử gắn trực tiếp vào Zn','6 nguyên tử gắn trực tiếp vào Fe'],
  vay:'Số phối trí lần lượt là 4, 4 và 6. Cùng số phối trí 4 vẫn có hai hình dạng: vuông phẳng và tứ diện.',do:{dv:' nguyên tử',so:[4,4,6]}},
 {vi:'Để trả lời câu hỏi chính: hai dạng cùng thành phần khác nhau ở vị trí hai Cl.',sauKiem:true,
  thay:['hai Cl nằm cạnh nhau, góc Cl–Pt–Cl là 90°','hai Cl nằm đối diện nhau, góc Cl–Pt–Cl là 180°'],
  vay:'Dạng cis có góc Cl–Pt–Cl bằng 90°. Dạng trans là 180°.',do:{dv:'°',so:[90,180]}},
 {vi:'Để dùng góc Cl–Pt–Cl tìm ra thẻ mẫu bị dán nhầm nhãn.'}
]};

/* Thêm &mach=0 vào địa chỉ để xem cách trình bày cũ (so sánh trước và sau). */
const tat=typeof location!=='undefined'&&new URLSearchParams(location.search).get('mach')==='0';
export const machMan=(b,j)=>tat?undefined:(b.mach??MACH[b.code])?.[j];

/* Các dòng "Em thấy" của màn j ở trạng thái s. Mẫu đã thử ở lại, mẫu chưa thử chưa hiện. */
export function emThay(b,j,s){
  const mb=machMan(b,j),m=b.ds[j];
  if(!mb?.thay||s.dau==null||!s.thu.length||mb.sauKiem&&!s.xong)return [];
  if(!Array.isArray(mb.thay))return [{chu:mb.thay}];
  /* Màn chấm riêng từng mẫu chỉ nói về mẫu đang xem, không lộ mẫu chưa kiểm. */
  const ds=typeof m.dung==='function'?s.thu.filter(k=>k===s.chon):[...s.thu].sort((x,y)=>x-y);
  return ds.filter(k=>mb.thay[k]&&m.mau?.[k]).map(k=>({k,ten:m.mau[k],chu:mb.thay[k]}));
}

/* Thước số đo của một màn: chữ ghi số của mẫu k và độ dài cột (%) trên cùng một thang cho mọi mẫu. */
export const soDo=(v,dv='')=>String(v).replace('-','−').replace('.',',')+dv;
export function thuocDo(d){
  const lo=Math.min(0,...d.so),hi=Math.max(...d.so);
  return {chu:k=>soDo(d.so[k],d.dv),phan:k=>Math.round(6+94*(d.so[k]-lo)/((hi-lo)||1))};
}
