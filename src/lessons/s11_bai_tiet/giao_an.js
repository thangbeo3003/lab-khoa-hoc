// GIÁO ÁN bài BIO11-26 · Bài tiết và cân bằng nội môi (Sinh 11 · Bài 13). BẢN CHẠY THỬ 31/12/2026, mạch màn theo DEFINE_BAI_S11-26.md.
// Tệp thuần dữ liệu. Số ở mo_hinh.js, đường hạt ở hat.js, nguồn ở facts.md. Các kiểu việc (kieu) do kit/vat_mau/bai.js chạy.
export const meta = {
  id: 's11_bai_tiet', grade: 'Sinh 11', layout: 'full',
  book: { code: 'BIO11-26', series: 'Kết nối tri thức', chapter: 1, chapterTitle: 'Trao đổi chất và chuyển hoá năng lượng ở sinh vật', lesson: 13, lessonTitle: 'Bài tiết và cân bằng nội môi', pages: '80–86', modes: ['2d', '3d'] },
  title: 'Thận làm gì để máu gần như không đổi?',
  mainQuestion: 'Uống ít hay ăn nhiều, vì sao máu trong người vẫn gần như không đổi?',
  chain: [['Máu lệch đi', 'uống ít, ăn nhiều'], ['Cơ thể nhận ra', 'hormone'], ['Thận, gan kéo về', 'cân bằng động']],
  disclaimer: 'Bản chạy thử, chưa có giáo viên duyệt. Nephron, bàng quang, niệu quản nối dài và mạch nối tuỵ với gan là hình minh hoạ. Các vật không cùng tỉ lệ. Phiếu xét nghiệm là ví dụ học tập, không thay lời bác sĩ.',
};
// vat: vật của việc · kieu: chon (mặc định) | nhieu | vao | mo | cham | tim | chay | muc · chon: [chữ, đúng?, lời đáp]
export const steps = [
  { muc_sach: 'I', short: 'Cơ thể thải gì, qua đâu', link: 0, q: 'Đi nắng cả buổi, uống rất ít nước thì nước tiểu ra sao?', goal: 'Dự đoán trước, rồi xem nước tiểu đi từ đâu tới đâu.',
    doc: ['Tế bào hoạt động luôn sinh chất thải. Phổi thải CO₂. Thận thải urea và chất dư thừa qua nước tiểu. Da thải mồ hôi. Hệ tiêu hoá thải bilirubin. Thải chất không cần ra khỏi cơ thể gọi là bài tiết.'],
    ket: 'Bài tiết giúp cơ thể bỏ chất thải và chất dư. Nước tiểu do thận tạo ra, theo niệu quản xuống bàng quang.',
    viec: [
      { id: 'doan', vat: 'he_tiet_nieu', label: 'Dự đoán của em', duDoan: true, chon: [['Nhiều và nhạt', false], ['Ít và sẫm', true], ['Như thường', false]] },
      { id: 'duong', vat: 'he_tiet_nieu', kieu: 'chay', label: 'Xem đường nước tiểu', giay: 6, nhac: 'Nhìn nước tiểu đi từ hai quả thận xuống bàng quang.' },
      { id: 'urea', vat: 'he_tiet_nieu', label: 'Cơ quan nào thải urea nhiều nhất?', chon: [['Phổi', false, 'Phổi thải CO₂. Xem lại ô đọc: urea đi ra theo nước tiểu.'], ['Da', false, 'Da thải mồ hôi, urea theo mồ hôi rất ít.'], ['Thận', true, 'Đúng. Urea tan trong nước tiểu, do thận tạo ra.']] }] },
  { muc_sach: 'II.1', short: 'Bên trong quả thận', link: 0, q: 'Quả thận có những phần nào, máu được lọc ở đâu?', goal: 'Bấm quả thận, mở dọc, xem từng phần rồi vào tận một nephron.',
    ket: 'Thận gồm phần vỏ, phần tuỷ và bể thận. Mỗi quả có khoảng một triệu nephron. Mỗi nephron gồm cầu thận (quản cầu, nang Bowman) và ống thận; ống góp nhận nước tiểu của nhiều nephron.',
    nhan: { he_tiet_nieu: ['than_phai', 'than_trai'], nephron: ['mao_mach', 'ong_than'] },
    viec: [
      { id: 'vaothan', vat: 'he_tiet_nieu', kieu: 'vao', label: 'Bấm vào quả thận phải', bam: ['than_phai'], khac: { than_trai: 'Đây là thận trái. Bấm quả bên kia: hình mở dọc là thận phải.' }, bay: { den: 'than_cat', at: [0.345, 0.27, -0.02], cho: [0.47, 0.46, 0], s: 0.44, ti: 1.8, nap: 0 } },
      { id: 'mo', vat: 'than_cat', kieu: 'mo', label: 'Mở dọc quả thận', thanh: 'Mở thận', chu: 'Đây là mặt cắt dọc. Bấm vào từng phần để xem gần.' },
      { id: 'cham', vat: 'than_cat', kieu: 'cham', label: 'Bấm xem bốn phần', manh: ['phan_vo', 'phan_tuy', 'be_than', 'nieu_quan'], dem: 4 },
      { id: 'vaonep', vat: 'than_cat', kieu: 'vao', label: 'Vào xem một nephron', bay: { den: 'nephron', at: [0.275, 0.235, -0.10], cho: [0.5, 0.5, 0], s: 0.07, ti: 3.2 } },
      { id: 'tim', vat: 'nephron', kieu: 'tim', label: 'Trả lời bằng cách bấm hình', dem: 3, hoi: [['Máu được lọc ở búi mạch nào?', 'quan_cau'], ['Dịch lọc rơi vào đâu đầu tiên?', 'nang_bowman'], ['Ống nào nhận nước tiểu của nhiều nephron?', 'ong_gop']] }] },
  { muc_sach: 'II.2', short: 'Bốn chặng làm ra nước tiểu', link: 0, moRong: true, q: 'Từ máu tới nước tiểu, các chất rẽ đi đâu?', goal: 'Cho máu chạy, xem từng chặng rồi tìm hạt ở lại và hạt đi tiếp.',
    ket: 'Bốn chặng: lọc ở cầu thận, tái hấp thụ ở ống thận, tiết thêm chất thải vào ống, ống góp hấp thụ bớt nước. Tế bào máu và protein ở lại trong mạch. Glucose được lấy lại hết. Urea ra theo nước tiểu.',
    viec: [
      { id: 'chay', vat: 'nephron', kieu: 'chay', label: 'Cho máu chạy', giay: 7, nhac: 'Nhìn hạt nào ở lại trong mạch, hạt nào sang ống.' },
      { id: 'chang', vat: 'nephron', kieu: 'muc', label: 'Xem từng chặng', dem: 4, cac: [
        ['loc', '1 Lọc', 'Nước và chất tan nhỏ từ quản cầu sang nang Bowman, thành dịch lọc cầu thận. Tế bào máu, protein ở lại trong mạch.'], ['tai', '2 Tái hấp thụ', 'Ống thận đưa nước, ion và toàn bộ glucose về mao mạch.'],
        ['tiet', '3 Tiết', 'Mao mạch đưa thêm chất thải và ion dư vào ống thận.'], ['gop', '4 Ống góp', 'Ống góp hấp thụ bớt nước. Phần còn lại là nước tiểu chính thức.']] },
      { id: 'olai', vat: 'nephron', label: 'Hạt nào không lọt sang nang Bowman?', chon: [['Protein', true, 'Đúng. Protein và tế bào máu quá lớn nên ở lại trong mạch.'], ['Glucose', false, 'Tìm hạt vàng sáu cạnh: nó có mặt trong nang Bowman.'], ['Urea', false, 'Tìm hạt cam tam giác: nó sang ống và đi tới cuối.']] },
      { id: 'layhet', vat: 'nephron', label: 'Chất nào có trong dịch lọc mà không còn trong nước tiểu?', chon: [['Nước', false, 'Phần lớn nước về máu, nhưng vẫn còn nước ở cuối ống góp.'], ['Urea', false, 'Urea vẫn còn ở cuối ống góp. Nhìn hạt cam tam giác.'], ['Glucose', true, 'Đúng. Ống thận đưa hết glucose trở lại máu.']] }] },
  { muc_sach: 'III.1, III.2a', short: 'Uống ít nước thì thận làm gì', link: 1, q: 'Uống ít nước, thận giữ nước lại bằng cách nào?', goal: 'Chọn mức nước uống, xem đường áp suất thẩm thấu, ADH và nước tiểu.',
    ket: 'Uống ít nước, áp suất thẩm thấu của máu tăng. Vùng dưới đồi nhận ra, tuyến yên tiết thêm ADH. Ống thận, ống góp lấy lại nhiều nước hơn nên nước tiểu ít và sẫm. Em cũng thấy khát.',
    viec: [
      { id: 'muc', vat: 'nephron', kieu: 'muc', label: 'Chọn mức nước uống', dem: 2, giay: 8, ghi: true, cac: [
        ['it', 'Uống ít', 'Áp suất thẩm thấu tăng, ADH nhiều lên, nhiều hạt nước rời ống góp về máu. Nước tiểu ít và sẫm. Em thấy khát.'], ['du', 'Uống đủ', 'Áp suất thẩm thấu quanh mức cũ, ADH vừa phải, nước tiểu vàng nhạt.'],
        ['nhieu', 'Uống nhiều', 'Áp suất thẩm thấu giảm, ADH ít đi, ống góp lấy lại ít nước. Nước tiểu nhiều và nhạt.']] },
      { id: 'adh', vat: 'nephron', label: 'Khi có nhiều ADH, ống góp làm gì?', chon: [['Đẩy thêm nước vào nước tiểu', false, 'Chạy lại mức “Uống ít”: hạt nước đi từ ống góp ra mạch, không đi ngược lại.'], ['Lấy lại nhiều nước hơn', true, 'Đúng. Nước rời ống góp về máu, nên nước tiểu ít và sẫm.'], ['Không làm gì', false, 'So số hạt nước rời ống góp ở hai mức em đã chạy.']] }] },
  { muc_sach: 'III.2b', short: 'Sau bữa cơm, glucose đi đâu', link: 1, q: 'Ăn no hay nhịn đói, vì sao glucose máu vẫn quanh một khoảng?', goal: 'Chạy cả hai ca, tìm cơ quan tiết hormone, xem gan trữ hay thả glucose.',
    ket: 'Glucose máu tăng thì tuỵ tiết insulin, gan trữ glucose thành glycogen. Glucose máu giảm thì tuỵ tiết glucagon, gan phân giải glycogen, thả glucose vào máu.',
    nhan: { gan_tuy: ['gan', 'tuy_tang', 'tui_mat', 'ta_trang'] },
    viec: [
      { id: 'ca', vat: 'gan_tuy', kieu: 'muc', label: 'Chọn một ca', dem: 2, giay: 8, ghi: true, cac: [['an', 'Vừa ăn cơm', 'Glucose máu tăng. Insulin theo máu tới gan, gan trữ glucose, đường được kéo về trong khoảng.'], ['doi', 'Nhịn đói lâu', 'Glucose máu giảm. Glucagon theo máu tới gan, đường được kéo về trong khoảng.']] },
      { id: 'tim', vat: 'gan_tuy', kieu: 'tim', label: 'Bấm hình để trả lời', dem: 1, hoi: [['Cơ quan nào tiết insulin và glucagon?', 'tuy_tang']] },
      { id: 'gan', vat: 'gan_tuy', label: 'Nhịn đói lâu, gan đang làm gì?', chon: [['Trữ glucose', false, 'Đó là lúc vừa ăn cơm. Chạy lại ca “Nhịn đói lâu” và nhìn hướng của hạt glucose.'], ['Thả glucose vào máu', true, 'Đúng. Glucagon làm gan phân giải glycogen, glucose ra máu.'], ['Đứng yên', false, 'Nhìn hạt vàng sáu cạnh ở gan trong ca “Nhịn đói lâu”.']] }] },
  { muc_sach: 'III.1, III.2c', short: 'Đủ ba khâu, tắt một khâu', link: 2, q: 'Mất một khâu thì máu có về lại khoảng cũ được không?', goal: 'Tìm cơ quan làm từng khâu, rồi thử tắt một khâu.',
    ket: 'Máu luôn lệch đi rồi được kéo về, nên gọi là cân bằng động. Cần đủ ba khâu: tiếp nhận, điều khiển, thực hiện. Phổi cũng góp phần: thải CO₂ giúp pH máu giữ quanh 7,35.',
    viec: [
      { id: 'ganglu', vat: 'gan_tuy', kieu: 'tim', the: true, label: 'Tìm ba khâu của ca glucose', dem: 3, hoi: [['Khâu tiếp nhận: cơ quan nào nhận ra glucose máu thay đổi?', 'tuy_tang'], ['Khâu điều khiển: cơ quan nào tiết hormone?', 'tuy_tang'], ['Khâu thực hiện: cơ quan nào trữ hoặc thả glucose?', 'gan']] },
      { id: 'gannuoc', vat: 'nephron', kieu: 'tim', the: true, label: 'Tìm ba khâu của ca uống ít nước', dem: 3, hoi: [['Khâu tiếp nhận: phần nào của não nhận ra áp suất thẩm thấu tăng?', ['vung_duoi_doi']], ['Khâu điều khiển: tuyến nào tiết ADH vào máu?', ['tuyen_yen']], ['Khâu thực hiện: ống nào lấy lại nước?', ['ong_gop', 'ong_than']]] },
      { id: 'tat', vat: 'nephron', kieu: 'muc', label: 'Thử tắt một khâu', dem: 1, giay: 8, cac: [['nhan', 'Tắt tiếp nhận', 'Không nơi nào nhận ra máu lệch nên ADH không tăng. Áp suất thẩm thấu không về khoảng cũ.'], ['dieu_khien', 'Tắt điều khiển', 'Tuyến yên không tiết thêm ADH, ống góp không giữ thêm nước. Áp suất thẩm thấu không về khoảng cũ.'],
        ['thuc_hien', 'Tắt thực hiện', 'ADH vẫn tăng nhưng ống góp không giữ thêm nước. Áp suất thẩm thấu không về khoảng cũ.']], them: [['du', 'Đủ ba khâu', 'Đủ ba khâu thì áp suất thẩm thấu được kéo về khoảng cũ.']] },
      { id: 'ruou', vat: 'nephron', label: 'Rượu làm tuyến yên tiết ít ADH. Người uống rượu sẽ thế nào?', chon: [['Đi tiểu nhiều, dễ mất nước', true, 'Đúng. Ít ADH thì ống góp lấy lại ít nước, nước ra theo nước tiểu.'], ['Đi tiểu ít hơn', false, 'Đi tiểu ít là khi có nhiều ADH. Xem lại ca “Uống ít”.'], ['Không thay đổi', false, 'ADH ở khâu điều khiển. Khâu này yếu đi thì khâu thực hiện cũng yếu theo.']] }] },
  { muc_sach: 'IV', short: 'Đọc phiếu, bảo vệ thận', link: 2, phieu: true, q: 'Phiếu này cho thấy cơ quan nào cần kiểm tra?', goal: 'So từng chỉ số với khoảng bình thường, rồi xem viên sỏi chặn đường nước tiểu.',
    ket: 'Urea và creatinin cao là dấu hiệu thận lọc kém. Sỏi chặn đường làm nước tiểu ứ lại. Uống đủ nước, ăn hợp lí, ít rượu bia và không lạm dụng thuốc giúp bảo vệ thận.',
    viec: [
      { id: 'danhdau', vat: 'than_cat', kieu: 'nhieu', nhieu: true, label: 'Chọn hai chỉ số ngoài khoảng', dem: 2, chon: [['Urea', true], ['Glucose', false, 'Glucose 5,1 mmol/L nằm trong khoảng 3,9–6,4.'], ['Creatinin', true], ['Uric acid', false, 'Uric acid 298 µmol/L nằm trong khoảng 150–360.']] },
      { id: 'coquan', vat: 'than_cat', label: 'Cơ quan nào cần kiểm tra?', chon: [['Gan', false, 'Hai chỉ số cao là chất thải ra ngoài qua nước tiểu.'], ['Thận', true, 'Đúng. Thận lọc kém thì urea, creatinin ứ lại trong máu.'], ['Phổi', false, 'Phổi thải CO₂, không thải urea và creatinin.']] },
      { id: 'soi', vat: 'than_cat', kieu: 'chay', label: 'Xem viên sỏi chặn niệu quản', giay: 7, nhac: 'Nhìn nước tiểu dồn lại phía trên viên sỏi.' },
      { id: 'nen', vat: 'than_cat', kieu: 'nhieu', nhieu: true, label: 'Chọn hai việc nên làm', dem: 2, chon: [['Nhịn uống cho thận nghỉ', false, 'Thiếu nước, nước tiểu đậm hơn và dễ tạo sỏi.'], ['Uống đủ nước', true], ['Tự mua thuốc uống dài ngày', false, 'Lạm dụng thuốc làm hại thận.'], ['Ăn hợp lí, ít rượu bia', true]] }] },
  { muc_sach: 'I–IV', short: 'Tổng kết', link: 2, bang: true, q: 'Uống ít hay ăn nhiều, vì sao máu vẫn gần như không đổi?', goal: 'Xem lại bốn ý của bài rồi trả lời câu hỏi chính.',
    ket: 'Mỗi khi máu lệch đi, cơ thể nhận ra, tiết hormone, rồi thận và gan kéo máu về khoảng cũ.',
    viec: [{ id: 'chot', vat: 'he_tiet_nieu', label: 'Câu trả lời của em', chon: [['Vì máu không nhận thêm gì từ thức ăn, nước uống', false, 'Glucose và nước đều vào máu. Xem lại hai đường em đã chạy.'], ['Vì cơ thể ngừng bài tiết khi thiếu nước', false, 'Thiếu nước, nước tiểu ít đi nhưng vẫn có, vẫn mang urea ra ngoài.'], ['Vì thận và gan liên tục kéo máu về khoảng cũ', true, 'Đúng. Đó là cân bằng động nội môi.']] }] },
];
// Bảng tổng kết theo mục của bài (màn 7)
export const BANG = [['I', 'Bài tiết: thải CO₂ qua phổi, urea qua thận, mồ hôi qua da, bilirubin qua hệ tiêu hoá.'], ['II', 'Thận: lọc, tái hấp thụ, tiết, ống góp hấp thụ bớt nước.'], ['III', 'Cân bằng nội môi: ba khâu tiếp nhận, điều khiển, thực hiện kéo máu về khoảng cũ.'], ['IV', 'Bảo vệ thận: uống đủ nước, ăn hợp lí, ít rượu bia, không lạm dụng thuốc.']];
const man = (i, kq, them = {}) => ({ n: steps[i].short, steps: [i], kq, ...them });
export const MIX = {
  tongKet: 'Thận lọc máu, lấy lại chất cần dùng, thải urea và nước thừa. Uống ít nước thì ADH tăng, thận giữ nước. Ăn no thì insulin tăng, gan trữ glucose; nhịn đói thì glucagon tăng, gan thả glucose. Nhờ vậy máu dao động quanh một khoảng, gọi là cân bằng động.',
  tu: [
    ['Bài tiết', 'Thải chất thải, chất dư ra khỏi cơ thể.'], ['Nội môi', 'Môi trường trong cơ thể: máu, bạch huyết, dịch mô.'], ['Nephron', 'Đơn vị nhỏ tạo ra nước tiểu, nằm trong thận.'], ['Dịch lọc cầu thận', 'Còn gọi là nước tiểu đầu: phần máu lọt sang nang Bowman.'],
    ['Tái hấp thụ', 'Đưa chất cần dùng từ ống thận về máu.'], ['Tiết', 'Đưa thêm chất thải từ máu vào ống thận.'], ['ADH', 'Hormone làm ống thận, ống góp lấy lại nhiều nước hơn.'], ['Insulin, glucagon', 'Hai hormone của tuỵ: một làm giảm, một làm tăng glucose máu.'], ['Glycogen', 'Dạng trữ glucose ở gan.'],
  ],
  parts: [
    { name: 'Mở đầu', sub: 'dự đoán, đường thải', kind: 'rieng', scenes: [man(0, 'đã dự đoán')] },
    { name: 'Tiến hành', sub: 'thận, nước, glucose', kind: 'rieng', sum: 'Thận tạo nước tiểu qua bốn chặng. ADH giúp thận giữ nước khi uống ít. Insulin và glucagon giúp gan giữ glucose máu trong khoảng.',
      scenes: [man(1, 'đã vào nephron'), man(2, 'đủ bốn chặng'), man(3, 'đã so hai mức', { cot: ['muc', 'adh', 'tieu', 'mau'] }), man(4, 'đã chạy hai ca', { cot: ['muc', 'hormone', 'gan'] })] },
    { name: 'Vì sao cân bằng động', sub: 'ba khâu, tắt thử', kind: 'rieng', scenes: [man(5, 'cần đủ ba khâu')] },
    { name: 'Vận dụng', sub: 'phiếu xét nghiệm, sỏi', kind: 'rieng', scenes: [man(6, 'đã đọc phiếu')] },
    { name: 'Trả lời câu hỏi chính', sub: 'tổng kết', kind: 'rieng', scenes: [man(7, 'đã trả lời')] },
  ],
};
