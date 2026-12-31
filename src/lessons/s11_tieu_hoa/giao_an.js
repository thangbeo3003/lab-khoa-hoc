// GIÁO ÁN bài BIO11-20 · Dinh dưỡng và tiêu hoá ở động vật (Sinh 11 · Bài 8). BẢN CHẠY THỬ 31/12/2026, mạch màn theo DEFINE_BAI_S11-20.md.
// Tệp thuần dữ liệu. Số ở mo_hinh.js, đường hạt ở hat.js, nguồn ở facts.md. Các kiểu việc (kieu) do kit/vat_mau/bai.js chạy.
export const meta = {
  id: 's11_tieu_hoa', grade: 'Sinh 11', layout: 'full',
  book: { code: 'BIO11-20', series: 'Kết nối tri thức', chapter: 1, chapterTitle: 'Trao đổi chất và chuyển hoá năng lượng ở sinh vật', lesson: 8, lessonTitle: 'Dinh dưỡng và tiêu hoá ở động vật', pages: '46–53', modes: ['2d', '3d'] },
  title: 'Bữa ăn thành chất nuôi cơ thể thế nào?',
  mainQuestion: 'Một bữa ăn đi qua cơ thể thế nào mà thành chất nuôi ta?',
  chain: [['Lấy thức ăn', 'lọc, hút, ăn rắn'], ['Tiêu hoá', 'cơ học, enzyme'], ['Hấp thụ, đồng hoá', 'lông ruột, tế bào']],
  disclaimer: 'Bản chạy thử, chưa có giáo viên duyệt. Đầu, miệng, thực quản, lông ruột, thuỷ tức và bọt biển là hình minh hoạ. Các vật không cùng tỉ lệ. Thực đơn là ví dụ học tập, không thay lời bác sĩ.',
};
// vat: vật của việc · kieu: chon (mặc định) | nhieu | vao | mo | cham | tim | chay | muc · chon: [chữ, đúng?, lời đáp]
export const steps = [
  { muc_sach: 'I, I.1', short: 'Thức ăn đi đâu', link: 0, q: 'Chất dinh dưỡng trong bữa ăn vào máu chủ yếu ở đâu?', goal: 'Dự đoán trước, rồi xem thức ăn đi từ miệng tới cuối ống tiêu hoá.',
    doc: ['Động vật lấy thức ăn theo ba kiểu. Trai lọc vụn thức ăn trong nước. Muỗi hút dịch lỏng. Hổ, voi ăn thức ăn rắn. Sau đó thức ăn được tiêu hoá, hấp thụ, rồi đồng hoá thành chất của cơ thể.'],
    ket: 'Dinh dưỡng ở động vật có bốn giai đoạn: lấy thức ăn, tiêu hoá, hấp thụ, đồng hoá. Có ba kiểu lấy thức ăn: ăn lọc, ăn hút, ăn thức ăn rắn.',
    viec: [
      { id: 'doan', vat: 'he_tieu_hoa', label: 'Dự đoán của em', duDoan: true, chon: [['Ở dạ dày', false], ['Ở ruột non', true], ['Ở ruột già', false]] },
      { id: 'duong', vat: 'he_tieu_hoa', kieu: 'chay', label: 'Xem đường đi của thức ăn', giay: 8, nhac: 'Nhìn hạt nhỏ dần, và nhìn xem hạt biến mất nhiều nhất ở đoạn nào.' },
      { id: 'loc', vat: 'he_tieu_hoa', kieu: 'nhieu', nhieu: true, label: 'Chọn hai con ăn lọc', dem: 2, chon: [['Hàu', true], ['Rệp', false, 'Rệp hút dịch của cây, đó là ăn hút.'], ['Đại bàng', false, 'Đại bàng xé mồi, đó là ăn thức ăn rắn.'], ['Sò', true]] }] },
  { muc_sach: 'I.2a, I.2b', short: 'Chưa có ống tiêu hoá', link: 0, q: 'Không có dạ dày, bọt biển và thuỷ tức ăn bằng cách nào?', goal: 'Cho nước chảy qua bọt biển, rồi xem thuỷ tức ăn một con mồi.',
    ket: 'Bọt biển tiêu hoá thức ăn ngay trong tế bào (nội bào). Thuỷ tức có túi tiêu hoá: enzyme cắt mồi trong túi trước (ngoại bào), rồi tế bào thành túi tiêu hoá tiếp (nội bào). Túi chỉ có một lỗ, nên chất thải ra lại qua miệng.',
    viec: [
      { id: 'nuoc', vat: 'than_lo', kieu: 'chay', label: 'Cho nước chảy qua bọt biển', giay: 7, nhac: 'Nhìn vụn thức ăn theo nước vào, rồi dừng lại ở đâu.' },
      { id: 'noi', vat: 'than_lo', label: 'Bọt biển tiêu hoá vụn thức ăn ở đâu?', chon: [['Trong lỗ nước', false, 'Trong lỗ nước, vụn chỉ đi qua. Nhìn chỗ vụn dừng lại.'], ['Trong một cái túi', false, 'Bọt biển chưa có túi tiêu hoá.'], ['Bên trong tế bào', true, 'Đúng. Tế bào cổ áo, tế bào amip bắt vụn rồi tiêu hoá bên trong tế bào.']] },
      { id: 'tt', vat: 'thuy_tuc', kieu: 'muc', label: 'Xem thuỷ tức ăn mồi', dem: 3, cac: [['bat', '1 Bắt mồi', 'Tua đưa con mồi qua miệng vào túi tiêu hoá.'], ['tui', '2 Trong túi', 'Tế bào thành túi tiết enzyme, cắt mồi thành mảnh nhỏ. Đây là tiêu hoá ngoại bào.'], ['tb', '3 Trong tế bào', 'Tế bào thành túi nhận mảnh nhỏ và tiêu hoá tiếp. Đây là tiêu hoá nội bào. Phần không dùng được đi trở ra.']] },
      { id: 'thai', vat: 'thuy_tuc', kieu: 'tim', label: 'Trả lời bằng cách bấm hình', dem: 1, hoi: [['Chất thải của thuỷ tức ra ngoài qua đâu?', 'mieng_tt']] }] },
  { muc_sach: 'I.2c', short: 'Đi dọc ống tiêu hoá', link: 1, q: 'Miếng cơm có thịt thay đổi thế nào ở từng chặng?', goal: 'Bấm từng cơ quan, rồi theo miếng thức ăn qua bốn chặng.',
    ket: 'Ở miệng, amylase cắt tinh bột thành maltose. Ở dạ dày, pepsin cắt protein thành peptide. Ở ruột non, nhiều enzyme cắt nốt thành đường đơn, amino acid, acid béo và glycerol. Ruột già tạo phân.',
    viec: [
      { id: 'cham', vat: 'he_tieu_hoa', kieu: 'cham', label: 'Bấm xem năm cơ quan', manh: ['nuoc_bot', 'da_day', 'gan', 'tuy_tang', 'ruot_non', 'ruot_gia', 'thuc_quan', 'tui_mat', 'mieng', 'truc_trang'], dem: 5 },
      { id: 'chang', vat: 'he_tieu_hoa', kieu: 'muc', label: 'Theo miếng thức ăn', dem: 4, cac: [
        ['mieng', '1 Miệng', 'Răng nghiền nhỏ. Amylase trong nước bọt cắt tinh bột thành maltose.'], ['da_day', '2 Dạ dày', 'Dạ dày co bóp, trộn thức ăn với dịch vị. Pepsin cắt protein thành peptide.'],
        ['ruot_non', '3 Ruột non', 'Dịch tuỵ, dịch mật, dịch ruột cùng đổ vào. Các chất thành đường đơn, amino acid, acid béo và glycerol.'], ['ruot_gia', '4 Ruột già', 'Phần không tiêu hoá được thành phân, đẩy về trực tràng rồi ra ngoài qua hậu môn.']] },
      { id: 'tim', vat: 'he_tieu_hoa', kieu: 'tim', label: 'Trả lời bằng cách bấm hình', dem: 3, hoi: [['Cơ quan nào tiết dịch mật?', 'gan'], ['Tinh bột bị enzyme cắt lần đầu ở đâu?', ['mieng', 'nuoc_bot']], ['Các chất được cắt đến cỡ nhỏ nhất ở đâu?', 'ruot_non']] }] },
  { muc_sach: 'I.2c', short: 'Dạ dày và dịch mật', link: 1, moRong: true, q: 'Dạ dày bóp và cắt thức ăn ra sao, dịch mật giúp gì?', goal: 'Vào trong dạ dày, xem ba việc nó làm, rồi thử có và không có dịch mật.',
    ket: 'Dạ dày vừa co bóp (tiêu hoá cơ học) vừa dùng pepsin và HCl (tiêu hoá hoá học). Dịch mật chia giọt mỡ lớn thành giọt nhỏ, để lipase cắt được nhanh hơn.',
    viec: [
      { id: 'vaodd', vat: 'he_tieu_hoa', kieu: 'vao', label: 'Bấm vào dạ dày', bam: ['da_day'], khac: { gan: 'Đây là gan. Dạ dày ở bên cạnh, màu hồng, hình túi cong.' }, bay: { den: 'da_day', at: [0.62, 0.47, -0.05], cho: [0.5, 0.45, 0], s: 0.24, ti: 2.2 } },
      { id: 'lam', vat: 'da_day', kieu: 'muc', label: 'Xem dạ dày làm việc', dem: 3, cac: [['bop', '1 Co bóp', 'Lớp cơ co thành sóng, bóp nhỏ và trộn đều thức ăn. Đây là tiêu hoá cơ học.'], ['vi', '2 Dịch vị', 'Thành dạ dày tiết HCl và pepsin. Pepsin cắt protein thành peptide.'], ['mon', '3 Qua môn vị', 'Thức ăn đã nhuyễn đi từng ít một qua môn vị sang ruột non.']] },
      { id: 'pep', vat: 'da_day', label: 'Pepsin cắt chất nào?', chon: [['Protein', true, 'Đúng. Protein bị cắt thành peptide, ngắn hơn.'], ['Tinh bột', false, 'Tinh bột do amylase cắt. Xem lại nút “2 Dịch vị”.'], ['Lipid', false, 'Lipid do lipase cắt. Xem lại nút “2 Dịch vị”.']] },
      { id: 'mat', vat: 'da_day', kieu: 'muc', label: 'Thử có và không có dịch mật', dem: 2, giay: 6, cac: [['khong', 'Không có dịch mật', 'Giọt mỡ vẫn to. Lipase chỉ cắt được ở mặt ngoài nên rất ít acid béo.'], ['co', 'Có dịch mật', 'Giọt mỡ lớn tách thành nhiều giọt nhỏ, lipase cắt được nhiều chỗ, nhiều acid béo và glycerol.']] },
      { id: 'vimat', vat: 'da_day', label: 'Dịch mật giúp tiêu hoá lipid vì sao?', chon: [['Dịch mật cắt lipid thành acid béo', false, 'Cắt lipid là việc của lipase. So hai lần chạy: cỡ giọt mỡ khác nhau.'], ['Dịch mật làm giọt mỡ nhỏ đi', true, 'Đúng. Giọt nhỏ thì tổng mặt ngoài lớn, lipase gặp mỡ nhiều hơn.'], ['Dịch mật làm mỡ biến mất', false, 'Mỡ không mất đi. So cỡ giọt mỡ ở hai lần chạy.']] }] },
  { muc_sach: 'I.3, I.4', short: 'Vào máu ở lông ruột', link: 2, q: 'Vì sao ruột non hấp thụ được nhiều chất đến vậy?', goal: 'Vào một lông ruột, xem các phần, rồi cho chất dinh dưỡng đi qua.',
    ket: 'Ruột non có nếp gấp, lông ruột và vi nhung mao, nên bề mặt hấp thụ tới 250–300 m². Chất dinh dưỡng qua tế bào niêm mạc vào máu và bạch huyết, rồi tới tế bào để đồng hoá thành chất sống, chất dự trữ và năng lượng.',
    viec: [
      { id: 'vaolr', vat: 'he_tieu_hoa', kieu: 'vao', label: 'Bấm vào ruột non', bam: ['ruot_non'], khac: { ruot_gia: 'Đây là ruột già. Ruột non cuộn ở giữa.' }, bay: { den: 'long_ruot', at: [0.5, 0.72, -0.05], cho: [0.5, 0.5, 0], s: 0.06, ti: 3 } },
      { id: 'cham', vat: 'long_ruot', kieu: 'cham', label: 'Bấm xem bốn phần', manh: ['te_bao', 'vi_nhung_mao', 'mao_mach', 'bach_huyet', 'tinh_mach', 'long_ruot', 'thanh_ruot'], dem: 4 },
      { id: 'hap', vat: 'long_ruot', kieu: 'chay', label: 'Cho chất dinh dưỡng đi vào', giay: 8, nhac: 'Nhìn mỗi loại hạt qua lớp tế bào rồi vào mạch nào.' },
      { id: 'tim', vat: 'long_ruot', kieu: 'tim', label: 'Trả lời bằng cách bấm hình', dem: 2, hoi: [['Đường đơn và amino acid vào mạch nào?', ['mao_mach', 'tinh_mach']], ['Phần lớn chất từ lipid vào mạch nào?', 'bach_huyet']] },
      { id: 'dt', vat: 'long_ruot', label: 'Nhờ đâu bề mặt hấp thụ rộng tới 250–300 m²?', chon: [['Ruột non rất to', false, 'Ruột non dài nhưng hẹp hơn ruột già. Nhìn các phần nhô lên trên hình.'], ['Nhiều mạch máu', false, 'Mạch máu chở chất đi. Bề mặt là chỗ chất đi vào.'], ['Nếp gấp, lông ruột, vi nhung mao', true, 'Đúng. Ba tầng gấp nhô làm bề mặt rộng ra rất nhiều.']] },
      { id: 'dong', vat: 'long_ruot', label: 'Amino acid tới tế bào cơ rồi được dùng làm gì?', chon: [['Thải ngay ra ngoài', false, 'Thứ thải ra là phần không tiêu hoá, không hấp thụ được.'], ['Tạo protein của cơ thể', true, 'Đúng. Đó là đồng hoá: biến chất hấp thụ thành chất của mình.'], ['Quay lại dạ dày', false, 'Chất đã vào máu thì đi tới các tế bào.']] }] },
  { muc_sach: 'II.1', short: 'Ăn bao nhiêu là đủ', link: 2, q: 'Cùng một thực đơn, vì sao người này đủ mà người kia thiếu?', goal: 'Chọn một người, thử thực đơn, so với nhu cầu mỗi ngày.',
    ket: 'Chế độ ăn hợp lí phải đủ năng lượng và đủ nhóm chất: carbohydrate, lipid, protein, vitamin, khoáng, nước. Nhu cầu khác nhau theo tuổi, giới và tình trạng cơ thể.',
    viec: [
      { id: 'nguoi', vat: 'he_tieu_hoa', kieu: 'muc', label: 'Chọn một người', dem: 1, cac: [['nam', 'Nam 15–19 tuổi', ''], ['nu', 'Nữ 15–19 tuổi', ''], ['me', 'Mẹ mang thai', '']] },
      { id: 'bua', vat: 'he_tieu_hoa', kieu: 'muc', label: 'Thử thực đơn một ngày', dem: 2, giay: 4, ghi: true, cac: [['com', 'Nhiều cơm, ít thức ăn', ''], ['du', 'Đủ các món', ''], ['chien', 'Nhiều đồ chiên, nước ngọt', '']] },
      { id: 'nl', vat: 'he_tieu_hoa', label: 'Cùng một gam, chất nào cho nhiều năng lượng nhất?', chon: [['Protein', false, 'Protein cho 4,1 kcal mỗi gam. Còn chất cho nhiều hơn.'], ['Lipid', true, 'Đúng. Lipid cho 9,3 kcal mỗi gam, nên ăn nhiều đồ chiên dễ thừa năng lượng.'], ['Vitamin', false, 'Vitamin cần cho cơ thể nhưng không cung cấp năng lượng.']] },
      { id: 'khac', vat: 'he_tieu_hoa', label: 'Cùng ăn “Đủ các món”, vì sao bạn nam thiếu, bạn nữ thừa năng lượng?', chon: [['Nhu cầu mỗi người khác nhau', true, 'Đúng. Nhu cầu đổi theo tuổi, giới, và khi mang thai.'], ['Bạn nam không tiêu hoá được cơm', false, 'Cả hai đều tiêu hoá như nhau. So cột năng lượng cần ở bảng bên phải.'], ['Thực đơn thiếu nhóm chất', false, 'Thực đơn này đủ sáu nhóm chất. So cột năng lượng cần ở bảng bên phải.']] }] },
  { muc_sach: 'II.2, II.3', short: 'Uống sữa bị đau bụng', link: 2, q: 'Vì sao có người uống sữa là đầy hơi, đau bụng?', goal: 'Theo đường lactose của sữa khi có và khi thiếu enzyme lactase.',
    ket: 'Thiếu lactase thì lactose không bị cắt ở ruột non, xuống ruột già cho vi khuẩn lên men, gây đầy hơi, đau bụng, tiêu chảy. Ăn sạch, đủ chất, điều độ, ít rượu bia giúp phòng bệnh tiêu hoá.',
    viec: [
      { id: 'lac', vat: 'he_tieu_hoa', kieu: 'muc', label: 'Uống một cốc sữa', dem: 2, giay: 7, cac: [['co', 'Đủ lactase', 'Lactase cắt lactose thành đường đơn. Đường đơn vào máu ở ruột non.'], ['thieu', 'Thiếu lactase', 'Lactose còn nguyên xuống ruột già. Vi khuẩn lên men, sinh khí.']] },
      { id: 'hoi', vat: 'he_tieu_hoa', kieu: 'tim', label: 'Trả lời bằng cách bấm hình', dem: 1, hoi: [['Thiếu lactase, khí sinh ra ở đoạn nào?', 'ruot_gia']] },
      { id: 'nen', vat: 'he_tieu_hoa', kieu: 'nhieu', nhieu: true, label: 'Chọn ba việc nên làm', dem: 3, chon: [['Ăn chín, rửa tay sạch', true], ['Nhịn ăn sáng cho dạ dày nghỉ', false, 'Ăn uống thất thường dễ gây bệnh dạ dày. Nên ăn điều độ.'], ['Bớt mặn, bớt đồ chiên', true], ['Chạy nhanh ngay sau khi ăn', false, 'Vận động mạnh ngay sau ăn không tốt cho tiêu hoá.'], ['Ăn đúng bữa, đủ chất', true]] }] },
  { muc_sach: 'I–II', short: 'Tổng kết', link: 2, bang: true, q: 'Một bữa ăn đi qua cơ thể thế nào mà thành chất nuôi ta?', goal: 'Xem lại các ý của bài rồi trả lời câu hỏi chính.',
    ket: 'Thức ăn được nghiền nhỏ và cắt bằng enzyme thành chất đơn giản, hấp thụ chủ yếu ở ruột non, rồi tế bào đồng hoá thành chất của cơ thể.',
    viec: [{ id: 'chot', vat: 'he_tieu_hoa', label: 'Câu trả lời của em', chon: [['Thức ăn vào thẳng máu ở dạ dày', false, 'Phân tử lớn chưa vào máu được. Xem lại màn “Đi dọc ống tiêu hoá”.'], ['Thức ăn nằm trong ruột rồi thành phân hết', false, 'Chỉ phần không tiêu hoá, không hấp thụ mới thành phân.'], ['Thức ăn được cắt nhỏ, hấp thụ ở ruột non, rồi đồng hoá', true, 'Đúng. Đủ bốn giai đoạn: lấy thức ăn, tiêu hoá, hấp thụ, đồng hoá.']] }] },
];
// Bảng tổng kết theo mục của bài (màn 7)
export const BANG = [['Lấy thức ăn', 'Ăn lọc, ăn hút, ăn thức ăn rắn.'], ['Tiêu hoá', 'Nội bào (bọt biển); túi tiêu hoá: ngoại bào rồi nội bào (thuỷ tức); ống tiêu hoá: ngoại bào (người).'], ['Hấp thụ', 'Chủ yếu ở ruột non, qua lông ruột vào máu và bạch huyết.'], ['Đồng hoá', 'Thành chất sống, chất dự trữ, năng lượng.'], ['Ăn khoẻ', 'Đủ năng lượng, đủ nhóm chất, thực phẩm sạch, ăn điều độ.']];
const man = (i, kq, them = {}) => ({ n: steps[i].short, steps: [i], kq, ...them });
export const MIX = {
  tongKet: 'Động vật lấy thức ăn, tiêu hoá thành chất đơn giản, hấp thụ rồi đồng hoá. Bọt biển tiêu hoá trong tế bào, thuỷ tức có túi tiêu hoá, người có ống tiêu hoá. Ở người, ruột non là nơi tiêu hoá xong và hấp thụ chủ yếu. Ăn đủ năng lượng, đủ nhóm chất, sạch và điều độ để khoẻ.',
  tu: [
    ['Tiêu hoá', 'Biến thức ăn thành chất đơn giản mà tế bào hấp thụ được.'], ['Tiêu hoá nội bào', 'Tiêu hoá bên trong tế bào.'], ['Tiêu hoá ngoại bào', 'Tiêu hoá bên ngoài tế bào, trong túi hoặc ống.'], ['Enzyme', 'Chất giúp cắt phân tử lớn thành phân tử nhỏ.'],
    ['Peptide', 'Đoạn ngắn bị cắt ra từ protein.'], ['Dịch mật', 'Do gan tiết, trữ ở túi mật, làm giọt mỡ nhỏ đi.'], ['Lông ruột', 'Phần nhô rất nhỏ ở mặt trong ruột non.'], ['Hấp thụ', 'Đưa chất dinh dưỡng vào máu và bạch huyết.'], ['Đồng hoá', 'Biến chất hấp thụ thành chất của cơ thể.'], ['Lactase', 'Enzyme cắt lactose, đường có trong sữa.'],
  ],
  parts: [
    { name: 'Mở đầu', sub: 'dự đoán, đường thức ăn', kind: 'rieng', scenes: [man(0, 'đã dự đoán')] },
    { name: 'Tiến hành', sub: 'tiêu hoá, hấp thụ', kind: 'rieng', sum: 'Bọt biển tiêu hoá trong tế bào, thuỷ tức trong túi, người trong ống. Ruột non là nơi hấp thụ chính.', scenes: [man(1, 'nội bào, ngoại bào'), man(2, 'đủ bốn chặng'), man(3, 'có dịch mật, giọt mỡ nhỏ'), man(4, 'đã vào máu')] },
    { name: 'Ăn bao nhiêu là đủ', sub: 'người, thực đơn', kind: 'rieng', scenes: [man(5, 'đã so thực đơn', { cot: ['nguoi', 'bua', 'kcal', 'nl', 'pr'] })] },
    { name: 'Vận dụng', sub: 'lactase, phòng bệnh', kind: 'rieng', scenes: [man(6, 'đã tìm nguyên nhân')] },
    { name: 'Trả lời câu hỏi chính', sub: 'tổng kết', kind: 'rieng', scenes: [man(7, 'đã trả lời')] },
  ],
};
