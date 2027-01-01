// GIÁO ÁN bài BIO11-05 · Cảm ứng ở động vật (Sinh 11 · Bài 17). BẢN CHẠY THỬ 31/12/2026, mạch màn theo DEFINE_BAI_S11-05.md.
// Tệp thuần dữ liệu. Số ở mo_hinh.js, đường hạt ở hat.js, nguồn ở facts.md. Các kiểu việc (kieu) do kit/vat_mau/bai.js chạy.
export const meta = {
  id: 's11_cam_ung', grade: 'Sinh 11', layout: 'full',
  book: { code: 'BIO11-05', series: 'Kết nối tri thức', chapter: 2, chapterTitle: 'Cảm ứng ở sinh vật', lesson: 17, lessonTitle: 'Cảm ứng ở động vật', pages: '100–114', modes: ['2d', '3d'] },
  title: 'Cảm ứng ở động vật',
  mainQuestion: 'Chạm tay vào gai, vì sao tay rụt lại trước khi kịp nghĩ?',
  chain: [['Nhận kích thích', 'thụ thể ở da, mắt, tai'], ['Truyền và xử lí', 'neuron, synapse, tuỷ sống, não'], ['Đáp ứng', 'cơ co, tuyến tiết']],
  disclaimer: 'Bản chạy thử, chưa có giáo viên duyệt. Hệ thần kinh, neuron, synapse, tuỷ sống, cầu mắt, tai trong là hình minh hoạ. Các vật không cùng tỉ lệ.',
};
// vat: vật của việc · kieu: chon (mặc định) | nhieu | vao | mo | cham | tim | chay | muc · chon: [chữ, đúng?, lời đáp]
export const steps = [
  { muc_sach: 'Mở bài', short: 'Chạm phải gai', link: 1, q: 'Chạm tay vào gai, vì sao tay rụt lại trước khi kịp nghĩ?', goal: 'Dự đoán trước, rồi xem chuyện gì xảy ra trong dây thần kinh.',
    doc: ['Em lỡ chạm ngón tay vào gai xương rồng. Tay giật lại ngay, rồi em mới thấy đau.'],
    ket: 'Gai chạm da thì một tín hiệu gọi là xung thần kinh chạy về tuỷ sống. Tuỷ sống gửi xung ra cơ, cơ co làm tay rụt lại. Xung lên não tới sau nên em thấy đau sau.',
    viec: [
      { id: 'doan', vat: 'cung', label: 'Dự đoán: nơi nào ra lệnh rụt tay?', duDoan: true, chon: [['Não', false], ['Ngón tay', false], ['Tuỷ sống', true]] },
      { id: 'xem', vat: 'cung', kieu: 'chay', label: 'Cho tay chạm gai', giay: 12, nhac: 'Theo ngôi sao vàng: nó tới đâu thì tay rụt lại?' },
      { id: 'dau', vat: 'cung', label: 'Tay rụt lại khi xung vừa tới đâu?', chon: [['Tới cơ cánh tay', true, 'Đúng. Xung đi từ ngón tay, qua tuỷ sống, ra cơ là tay rụt.'], ['Tới não', false, 'Xung lên não đi theo đường màu tím. Lúc tay rụt, nó còn đang trên đường.'], ['Tới khuỷu tay', false, 'Lúc xung qua khuỷu, tay vẫn còn chạm gai.']] }] },
  { muc_sach: 'I', short: 'Ba kiểu hệ thần kinh', link: 2, q: 'Vì sao chạm nhẹ mà con co cả mình, con chỉ co một chân?', goal: 'So hệ thần kinh của thuỷ tức, châu chấu và người.',
    ket: 'Hệ thần kinh dạng lưới: chạm một chỗ thì cả cơ thể co. Dạng chuỗi hạch: mỗi hạch điều khiển một vùng, nên phản ứng gọn hơn. Dạng ống, như ở người, có não và tuỷ sống làm trung ương, phản ứng nhanh, chính xác nhất.',
    viec: [
      { id: 'cham', vat: 'ba_dang', kieu: 'cham', label: 'Bấm xem hệ thần kinh ba loài', moi: 'Bấm vào phần màu vàng của từng loài', manh: ['tt_luoi', 'cc_chuoi', 'ng_day', 'ng_nao', 'tt_than', 'cc_than', 'cc_dau', 'ng_da'], dem: 3 },
      { id: 'con', vat: 'ba_dang', kieu: 'muc', label: 'Chạm vào từng con', dem: 3, giay: 6, cac: [['tt', 'Thuỷ tức', 'Xung toả ra khắp lưới. Cả mình thuỷ tức co lại.'], ['cc', 'Châu chấu', 'Xung về hạch gần nhất rồi quay ra. Chỉ chân bị chạm co lại.'], ['ng', 'Người', 'Xung về tuỷ sống rồi ra cơ tay. Chỉ cánh tay bị chạm gập lại.']] },
      { id: 'tim', vat: 'ba_dang', kieu: 'tim', label: 'Trả lời bằng cách bấm hình', dem: 3, hoi: [['Con nào có hệ thần kinh dạng lưới?', ['tt_luoi', 'tt_than']], ['Con nào có hệ thần kinh dạng chuỗi hạch?', ['cc_chuoi', 'cc_than', 'cc_dau', 'cc_canh', 'cc_chan']], ['Ở người, phần nào nằm trong hộp sọ và là trung ương thần kinh?', 'ng_nao']] },
      { id: 'vi', vat: 'ba_dang', label: 'Vì sao châu chấu chỉ co một chân?', chon: [['Vì mỗi hạch điều khiển một vùng', true, 'Đúng. Hạch gần chân đó nhận xung rồi ra lệnh cho riêng chân đó.'], ['Vì các chân khác không có dây thần kinh', false, 'Chân nào cũng có dây thần kinh. Nhìn xem xung về đâu rồi quay ra.'], ['Vì châu chấu nhỏ hơn thuỷ tức', false, 'Thuỷ tức nhỏ hơn châu chấu nhiều. So hình dạng hai hệ thần kinh.']] }] },
  { muc_sach: 'II', short: 'Xung chạy trong neuron', link: 2, q: 'Hai sợi thần kinh dài như nhau, vì sao một sợi truyền nhanh hơn hẳn?', goal: 'Xem từng phần của neuron, xem điện đổi ở màng, rồi cho hai sợi đua nhau.',
    ket: 'Neuron có thân, sợi nhánh, sợi trục. Bị kích thích, Na⁺ đi vào làm màng đảo cực, rồi K⁺ đi ra đưa màng về như cũ: đó là một xung. Ở sợi có bao myelin, xung nhảy từ eo Ranvier này sang eo khác nên nhanh hơn sợi không có bao.',
    viec: [
      { id: 'cham', vat: 'neuron', kieu: 'cham', label: 'Bấm xem các phần của neuron', manh: ['nr_than', 'nr_nhanh', 'nr_nhan', 'nr_truc', 'nr_bao', 'nr_eo', 'nr_chuy', 'nr_tran'], dem: 4 },
      { id: 'dien', vat: 'neuron', kieu: 'muc', label: 'Xem điện ở màng đổi thế nào', dem: 3, giay: 5, cac: [['nghi', '1 Lúc nghỉ', 'Chưa có kích thích. Bên trong màng âm hơn bên ngoài.'], ['khu', '2 Na⁺ đi vào', 'Bị kích thích. Na⁺ đi vào, bên trong thành dương: khử cực rồi đảo cực.'], ['tai', '3 K⁺ đi ra', 'K⁺ đi ra, bên trong lại âm: tái phân cực.']] },
      { id: 'dua', vat: 'neuron', kieu: 'chay', label: 'Cho hai xung đua nhau', giay: 7, nhac: 'Xung ở sợi trên đi kiểu gì? Sợi nào tới trước?' },
      { id: 'tim', vat: 'neuron', kieu: 'tim', label: 'Trả lời bằng cách bấm hình', dem: 2, hoi: [['Phần nào bọc cách điện quanh sợi trục?', 'nr_bao'], ['Thân neuron là phần nào?', ['nr_than', 'nr_nhan']]] },
      { id: 'vi', vat: 'neuron', label: 'Vì sao sợi có bao myelin truyền nhanh hơn?', chon: [['Vì sợi đó ngắn hơn', false, 'Hai sợi dài bằng nhau. Nhìn cách xung đi ở sợi trên.'], ['Vì xung nhảy qua các eo Ranvier', true, 'Đúng. Xung không phải đi qua từng đoạn màng như ở sợi dưới.'], ['Vì sợi đó không cần Na⁺', false, 'Ở eo Ranvier vẫn cần Na⁺ đi vào. Nhìn cách xung đi ở sợi trên.']] }] },
  { muc_sach: 'III', short: 'Qua khe synapse', link: 2, q: 'Hai tế bào không chạm nhau, làm sao xung sang được bên kia?', goal: 'Theo từng chất ở chỗ nối giữa hai tế bào.',
    ket: 'Xung tới chuỳ synapse thì Ca²⁺ đi vào, túi mở ra, thả acetylcholine vào khe. Chất này gắn vào thụ thể, Na⁺ đi vào và tế bào sau có xung mới. Enzyme phân huỷ acetylcholine để synapse nghỉ. Túi chỉ ở một bên, thụ thể ở bên kia, nên xung đi một chiều.',
    viec: [
      { id: 'cham', vat: 'synapse', kieu: 'cham', label: 'Bấm xem các phần của synapse', manh: ['sn_chuy', 'sn_tui', 'sn_ti', 'sn_kenh', 'sn_sau', 'sn_thu', 'sn_enzim'], dem: 4 },
      { id: 'ca', vat: 'synapse', kieu: 'muc', label: 'Cho xung tới synapse', dem: 2, giay: 9, cac: [['thuong', 'Bình thường', 'Ca²⁺ vào, acetylcholine sang khe, tế bào sau có xung mới.'], ['bot', 'Có độc tố botulinum', 'Ca²⁺ vẫn vào nhưng túi không thả acetylcholine. Tế bào sau không có xung.']] },
      { id: 'tim', vat: 'synapse', kieu: 'tim', label: 'Trả lời bằng cách bấm hình', dem: 2, hoi: [['Acetylcholine được cất ở đâu khi chưa có xung?', 'sn_tui'], ['Acetylcholine gắn vào phần nào của tế bào sau?', 'sn_thu']] },
      { id: 'chieu', vat: 'synapse', label: 'Vì sao xung không đi ngược lại được?', chon: [['Vì khe quá rộng', false, 'Chiều đi vẫn qua được khe đó. So hai bên khe có gì khác nhau.'], ['Vì enzyme chặn đường về', false, 'Enzyme chỉ phân huỷ acetylcholine. So hai bên khe có gì khác nhau.'], ['Vì túi chỉ có ở một bên, thụ thể ở bên kia', true, 'Đúng. Tế bào sau không có túi để thả chất ngược lại.']] },
      { id: 'enz', vat: 'synapse', label: 'Enzyme bị hỏng thì cơ sẽ thế nào?', chon: [['Cơ co mãi, khó dãn', true, 'Đúng. Acetylcholine còn trong khe thì cứ kích thích cơ mãi.'], ['Cơ không co được', false, 'Đó là khi thiếu acetylcholine. Ở đây chất này không bị dọn đi.'], ['Cơ vẫn như thường', false, 'Acetylcholine không bị dọn đi thì vẫn gắn vào thụ thể.']] }] },
  { muc_sach: 'IV.1', short: 'Cung phản xạ', link: 3, q: 'Hỏng một khâu thì tay còn rụt được không?', goal: 'Theo xung đi hết một vòng, rồi thử làm hỏng từng khâu.',
    ket: 'Cung phản xạ có năm bộ phận: thụ thể, đường cảm giác, trung ương, đường vận động, cơ hoặc tuyến. Hỏng một bộ phận thì phản xạ không xảy ra. Vẫn thấy đau hay không là do xung có lên được não không.',
    viec: [
      { id: 'cham', vat: 'cung', kieu: 'cham', label: 'Bấm xem các phần của cung phản xạ', manh: ['tay_da', 'day_cg', 'hach', 'tuy_xam', 'tuy_trang', 'nr_tg', 'day_vd', 'tay_co', 'day_len', 'tay_xuong'], dem: 4 },
      { id: 'hong', vat: 'cung', kieu: 'muc', label: 'Thử hỏng từng khâu', dem: 3, giay: 6, ghi: true, cac: [['khong', 'Không hỏng', 'Xung đi trọn vòng. Tay rụt lại, rồi thấy đau.'], ['te', 'Bôi thuốc tê ở ngón tay', 'Thuốc tê chặn xung ở sợi cảm giác. Tay không rụt, cũng không thấy đau.'], ['tg', 'Hỏng neuron trung gian', 'Xung không sang được dây vận động. Tay không rụt, nhưng não vẫn nhận tin nên vẫn đau.'], ['van', 'Đứt dây vận động', 'Lệnh không tới được cơ. Tay không rụt, nhưng vẫn thấy đau.'], ['co', 'Cơ không co được', 'Xung tới nơi mà cơ không co. Tay không rụt, nhưng vẫn thấy đau.']] },
      { id: 'tim', vat: 'cung', kieu: 'tim', label: 'Trả lời bằng cách bấm hình', dem: 3, hoi: [['Đường nào đưa xung từ da về tuỷ sống?', ['day_cg', 'hach']], ['Đường nào đưa lệnh từ tuỷ sống ra cơ?', 'day_vd'], ['Bộ phận nào đáp ứng, kéo tay lên?', 'tay_co']] },
      { id: 'vi', vat: 'cung', label: 'Một người vẫn thấy đau nhưng không rụt tay được. Khâu nào có thể hỏng?', chon: [['Thụ thể ở da', false, 'Hỏng thụ thể thì xung không lên được não, sẽ không thấy đau.'], ['Dây vận động', true, 'Đúng. Đường về tuỷ sống và lên não vẫn tốt, chỉ lệnh ra cơ bị mất.'], ['Dây cảm giác', false, 'Đứt dây cảm giác thì xung không lên được não, sẽ không thấy đau.']] }] },
  { muc_sach: 'IV.2–5', short: 'Mắt và tai', link: 1, q: 'Ánh sáng, âm thanh thành xung thần kinh ở chỗ nào?', goal: 'Theo ánh sáng vào mắt, rồi theo âm thanh vào tai.',
    ket: 'Mỗi loại thụ thể nhận một loại kích thích. Trong mắt, ánh sáng thành xung ở võng mạc. Trong tai, rung động thành xung ở ốc tai. Dây thần kinh đưa xung lên não, lúc đó ta mới thấy, mới nghe. Lưỡi và mũi nhận ra các chất nhờ thụ thể hoá học.',
    viec: [
      { id: 'cham', vat: 'mat', kieu: 'cham', label: 'Bấm xem các phần của mắt', manh: ['mt_giac', 'mt_mong', 'mt_the', 'mt_mi', 'mt_vong', 'mt_mach', 'mt_cung', 'mt_day', 'mt_mau', 'mt_co'], dem: 4 },
      { id: 'anh', vat: 'mat', kieu: 'chay', label: 'Cho ánh sáng vào mắt', giay: 8, nhac: 'Ánh sáng dừng ở đâu? Từ chỗ đó cái gì đi tiếp?' },
      { id: 'tim', vat: 'mat', kieu: 'tim', label: 'Trả lời bằng cách bấm hình', dem: 2, hoi: [['Ánh sáng thành xung thần kinh ở phần nào?', ['mt_vong', 'mt_mau']], ['Phần nào phồng lên khi ta nhìn vật ở gần?', 'mt_the']] },
      { id: 'am', vat: 'tai', kieu: 'chay', label: 'Cho âm thanh vào tai', giay: 9, nhac: 'Rung động đi qua những phần nào rồi thành xung?' },
      { id: 'tim2', vat: 'tai', kieu: 'tim', label: 'Trả lời bằng cách bấm hình', dem: 2, hoi: [['Rung động thành xung thần kinh ở phần nào?', 'ta_oc'], ['Phần nào giúp cơ thể giữ thăng bằng?', 'ta_bk']] },
      { id: 'vi', vat: 'tai', label: 'Lưỡi nhận ra vị ngọt nhờ loại thụ thể nào?', chon: [['Thụ thể cơ học', false, 'Loại này nhận va chạm, rung động, như ở da và tai.'], ['Thụ thể nhiệt', false, 'Loại này nhận nóng, lạnh. Đường là một chất tan trong nước bọt.'], ['Thụ thể hoá học', true, 'Đúng. Chất tan trong nước bọt gắn vào thụ thể. Mũi ngửi mùi cũng vậy.']] }] },
  { muc_sach: 'IV.6, V, VI', short: 'Học và giữ gìn', link: 3, q: 'Vì sao chỉ nghe chuông mà chó cũng chảy nước bọt?', goal: 'Xem não hình thành một phản xạ mới, rồi xử lí vài tình huống.',
    doc: ['Nhà khoa học Pavlov rung chuông mỗi lần cho chó ăn. Hình dưới dùng não người để chỉ các vùng.'],
    ket: 'Phản xạ không điều kiện có từ lúc sinh ra. Phản xạ có điều kiện do học mà có, dễ mất nếu không lặp lại. Khi học, não hình thành đường nối giữa các vùng. Muốn hệ thần kinh khoẻ thì ngủ đủ, tránh căng thẳng, tránh xa chất gây nghiện.',
    viec: [
      { id: 'hoc', vat: 'nao', kieu: 'muc', label: 'Xem ba giai đoạn', dem: 3, giay: 7, cac: [['truoc', '1 Chỉ rung chuông', 'Xung chỉ tới vùng thính giác. Chưa có nước bọt.'], ['cung', '2 Chuông và thức ăn', 'Lặp lại nhiều lần, hai vùng cùng hoạt động. Đường nối giữa chúng hình thành.'], ['sau', '3 Chỉ rung chuông', 'Xung theo đường nối mới sang vùng vị giác. Không có thức ăn mà nước bọt vẫn chảy.']] },
      { id: 'tim', vat: 'nao', kieu: 'tim', label: 'Trả lời bằng cách bấm hình', dem: 2, hoi: [['Phần nào mới hình thành sau khi học?', 'no_lk'], ['Vùng nào nhận xung từ mắt?', 'no_nhin']] },
      { id: 'loai', vat: 'nao', label: 'Việc nào là phản xạ có điều kiện?', chon: [['Rụt tay khi chạm gai', false, 'Việc này có từ lúc sinh ra, không cần học.'], ['Dừng xe khi thấy đèn đỏ', true, 'Đúng. Phải học thì mới biết đèn đỏ nghĩa là dừng.'], ['Chớp mắt khi bụi bay vào', false, 'Em bé mới sinh cũng làm được, không cần học.']] },
      { id: 'thuoc', vat: 'nao', label: 'Vì sao không được tự ý dùng thuốc giảm đau có morphin?', chon: [['Vì thuốc làm hỏng thụ thể ở da', false, 'Morphin tác động lên trung ương thần kinh, không phải lên da.'], ['Vì thuốc làm đau hơn', false, 'Thuốc giảm đau thật. Vấn đề là người dùng khó bỏ được thuốc.'], ['Vì thuốc dễ gây nghiện', true, 'Đúng. Thuốc này chỉ dùng khi bác sĩ kê đơn.']] },
      { id: 'giu', vat: 'nao', kieu: 'nhieu', nhieu: true, dem: 3, label: 'Chọn ba việc tốt cho hệ thần kinh', chon: [['Ngủ đủ giấc', true], ['Uống rượu bia cho dễ ngủ', false, 'Rượu bia là chất kích thích, gây nghiện, hại hệ thần kinh.'], ['Tập thể dục đều', true], ['Thức khuya học dồn', false, 'Thiếu ngủ làm giảm trí nhớ, căng thẳng thêm.'], ['Ăn uống đủ chất', true]] }] },
  { muc_sach: 'Cả bài', short: 'Tổng kết', link: 3, bang: true, q: 'Chạm tay vào gai, vì sao tay rụt lại trước khi kịp nghĩ?', goal: 'Xem lại các ý chính rồi trả lời câu hỏi chính.',
    ket: 'Rụt tay là phản xạ do tuỷ sống điều khiển. Xung đi từ da về tuỷ sống rồi ra cơ, đường này ngắn hơn đường lên não. Não nhận tin sau nên ta thấy đau khi tay đã rụt.',
    viec: [{ id: 'chot', vat: 'cung', label: 'Câu trả lời của em', chon: [['Vì não nghĩ rất nhanh', false, 'Xem lại hình: lúc tay rụt, xung lên não còn đang trên đường.'], ['Vì tuỷ sống ra lệnh, không chờ não', true, 'Đúng. Đường qua tuỷ sống ngắn nên cơ co trước khi não nhận tin.'], ['Vì cơ tay tự co khi chạm gai', false, 'Đứt dây vận động thì cơ không co. Cơ cần xung gửi tới.']] }] },
];
// Bảng tổng kết theo mục của sách
export const BANG = [['Hệ thần kinh', 'Dạng lưới co cả mình. Dạng chuỗi hạch co một vùng. Dạng ống có não, tuỷ sống.'], ['Neuron', 'Na⁺ vào, K⁺ ra tạo thành xung. Có bao myelin thì xung nhảy qua các eo, nhanh hơn.'], ['Synapse', 'Acetylcholine chở tín hiệu qua khe, chỉ đi một chiều.'], ['Cung phản xạ', 'Thụ thể, đường cảm giác, trung ương, đường vận động, cơ hoặc tuyến.'], ['Giác quan', 'Võng mạc nhận ánh sáng. Ốc tai nhận rung động. Lưỡi, mũi nhận các chất.'], ['Học', 'Phản xạ có điều kiện hình thành khi lặp lại, mất đi khi bỏ lâu.']];
const man = (i, kq, them = {}) => ({ n: steps[i].short, steps: [i], kq, ...them });
export const MIX = {
  tongKet: 'Động vật nhận kích thích bằng thụ thể, truyền tin bằng xung thần kinh, xử lí ở trung ương rồi đáp ứng bằng cơ hoặc tuyến. Hỏng một khâu thì không có phản xạ. Phản xạ đơn giản do tuỷ sống điều khiển nên rất nhanh.',
  tu: [
    ['Cảm ứng', 'Nhận kích thích từ môi trường và đáp ứng lại.'], ['Neuron', 'Tế bào thần kinh.'], ['Xung thần kinh', 'Thay đổi điện ở màng, lan dọc theo neuron.'], ['Bao myelin', 'Lớp bọc cách điện quanh sợi trục.'], ['Eo Ranvier', 'Chỗ hở giữa hai đoạn bao myelin.'],
    ['Synapse', 'Chỗ nối giữa neuron với tế bào khác.'], ['Acetylcholine', 'Chất chở tín hiệu qua khe synapse.'], ['Thụ thể', 'Phần nhận kích thích hoặc nhận chất hoá học.'], ['Phản xạ', 'Đáp ứng của cơ thể nhờ hệ thần kinh.'], ['Hạch', 'Nơi thân các neuron tụ lại.'],
  ],
  parts: [
    { name: 'Mở đầu', sub: 'dự đoán, chạm gai', kind: 'rieng', scenes: [man(0, 'tay rụt trước, đau sau')] },
    { name: 'Tiến hành', sub: 'neuron, synapse, phản xạ, giác quan', kind: 'rieng', sum: 'Xung đi từ thụ thể, qua neuron và synapse, tới trung ương rồi ra cơ.', scenes: [man(1, 'lưới, chuỗi hạch, ống'), man(2, 'nhảy qua eo thì nhanh'), man(3, 'chất trung gian qua khe'), man(4, 'hỏng một khâu là mất', { cot: ['khau', 'rut', 'dau'] }), man(5, 'võng mạc, ốc tai')] },
    { name: 'Vận dụng', sub: 'phản xạ học được, giữ gìn', kind: 'rieng', scenes: [man(6, 'có đường nối mới')] },
    { name: 'Trả lời câu hỏi chính', sub: 'tổng kết', kind: 'rieng', scenes: [man(7, 'đã trả lời')] },
  ],
};
