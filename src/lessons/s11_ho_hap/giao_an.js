// GIÁO ÁN bài BIO11-21 · Hô hấp ở động vật (Sinh 11 · Bài 9). BẢN CHẠY THỬ 31/12/2026, mạch màn theo DEFINE_BAI_S11-21.md.
// Tệp thuần dữ liệu. Số ở mo_hinh.js, đường hạt ở hat.js, nguồn ở facts.md. Các kiểu việc (kieu) do kit/vat_mau/bai.js chạy.
export const meta = {
  id: 's11_ho_hap', grade: 'Sinh 11', layout: 'full',
  book: { code: 'BIO11-21', series: 'Kết nối tri thức', chapter: 1, chapterTitle: 'Trao đổi chất và chuyển hoá năng lượng ở sinh vật', lesson: 9, lessonTitle: 'Hô hấp ở động vật', pages: '54–60', modes: ['2d', '3d'] },
  title: 'Động vật lấy O₂ bằng cách nào?',
  mainQuestion: 'Cá voi sống dưới nước, sao vẫn phải ngoi lên thở?',
  chain: [['Bề mặt trao đổi khí', 'da, ống khí, mang, phổi'], ['Khuếch tán', 'từ nơi nhiều sang nơi ít'], ['Tế bào dùng O₂', 'tạo năng lượng, thải CO₂']],
  disclaimer: 'Bản chạy thử, chưa có giáo viên duyệt. Phế nang, phiến mang, ống khí, giun đất, túi khí của chim là hình minh hoạ. Các vật không cùng tỉ lệ. Số về dòng nước ở mang là số giả định.',
};
// vat: vật của việc · kieu: chon (mặc định) | nhieu | vao | mo | cham | tim | chay | muc · chon: [chữ, đúng?, lời đáp]
export const steps = [
  { muc_sach: 'Mở bài', short: 'Ngoi lên để thở', link: 0, q: 'Cá voi sống dưới nước, sao vẫn phải ngoi lên thở?', goal: 'Dự đoán trước, rồi xem một hơi thở đi vào và đi ra khỏi phổi.',
    doc: ['Cá voi, cá heo thở bằng phổi như hình bên. Cá chép thì ở dưới nước suốt đời. Hai con vật lấy O₂ ở hai chỗ khác nhau trên cơ thể.'],
    ket: 'Hô hấp là lấy O₂ từ môi trường vào để tế bào tạo năng lượng, rồi thải CO₂ ra ngoài.',
    viec: [
      { id: 'doan', vat: 'he_ho_hap', label: 'Dự đoán của em', duDoan: true, chon: [['Vì nước biển không có O₂', false], ['Vì phổi chỉ lấy được O₂ của không khí', true], ['Vì lên cao để tìm mồi', false]] },
      { id: 'tho', vat: 'he_ho_hap', kieu: 'chay', label: 'Xem một hơi thở', giay: 12, nhac: 'Nhìn O₂ đi vào khi phổi nở, CO₂ đi ra khi phổi xẹp.' },
      { id: 'de', vat: 'he_ho_hap', label: 'Tế bào dùng O₂ để làm gì?', chon: [['Tạo năng lượng', true, 'Đúng. Hô hấp tế bào dùng O₂ và thải ra CO₂.'], ['Làm ra CO₂ cho phổi', false, 'CO₂ là chất thải, không phải thứ tế bào cần làm ra.'], ['Làm mát cơ thể', false, 'O₂ không dùng để làm mát. Tế bào cần nó cho việc sống còn hơn.']] }] },
  { muc_sach: 'I, II', short: 'O₂ đi tới đâu', link: 1, q: 'Hít vào rồi, O₂ đi những chặng nào mới tới tế bào?', goal: 'Bay vào một chùm phế nang, cho khí và máu chạy qua.',
    ket: 'Hô hấp ở người có năm giai đoạn: thông khí, trao đổi khí ở phổi, vận chuyển khí, trao đổi khí ở mô, hô hấp tế bào. O₂ và CO₂ khuếch tán từ nơi có phân áp cao sang nơi có phân áp thấp, qua một lớp mỏng và ẩm.',
    viec: [
      { id: 'vao', vat: 'he_ho_hap', kieu: 'vao', label: 'Bấm vào phổi đã cắt mở', bam: ['mo_phoi', 'phoi_trai', 'phe_quan', 'pn_nho'], khac: { phoi_phai: 'Đây là lá phổi còn nguyên. Lá phổi cắt mở ở bên phải của hình.', co_hoanh: 'Đây là cơ hoành, nằm dưới phổi.' }, bay: { den: 'phe_nang', at: [0.672, 0.61, -0.05], cho: [0.5, 0.5, 0], s: 0.05, ti: 2.8 } },
      { id: 'cham', vat: 'phe_nang', kieu: 'cham', label: 'Bấm xem ba phần', manh: ['thanh_pn', 'mm_den', 'mm_giua', 'mm_di', 'tieu_pq', 'pn_ben'], dem: 3 },
      { id: 'doi', vat: 'phe_nang', kieu: 'chay', label: 'Cho khí và máu chạy', giay: 9, nhac: 'Nhìn O₂ đi từ phế nang vào máu, CO₂ đi ngược lại. Máu đổi màu ở đâu?' },
      { id: 'vi', vat: 'phe_nang', label: 'Vì sao O₂ đi từ phế nang vào máu?', chon: [['Tim hút O₂ vào', false, 'Tim đẩy máu đi, không hút khí. So lượng O₂ ở hai bên thành phế nang.'], ['Phế nang có nhiều O₂ hơn máu', true, 'Đúng. Phân áp O₂ ở phế nang cao hơn nên O₂ khuếch tán sang máu.'], ['Máu có nhiều O₂ hơn phế nang', false, 'Máu tới phổi là máu nghèo O₂. Khí đi từ nơi nhiều sang nơi ít.']] },
      { id: 'tiep', vat: 'phe_nang', label: 'Máu nhận O₂ rồi đưa đi đâu?', chon: [['Trở lại phế nang', false, 'Máu rời phổi, không quay lại ngay.'], ['Giữ mãi trong máu', false, 'Máu chỉ chở. Nơi dùng O₂ là tế bào.'], ['Tới mô, cho tế bào dùng', true, 'Đúng. Ở mô, O₂ sang tế bào còn CO₂ sang máu.']] }] },
  { muc_sach: 'II.1, II.2', short: 'Không có phổi', link: 0, q: 'Giun đất và châu chấu không có phổi, O₂ vào bằng đường nào?', goal: 'Xem O₂ qua da giun, rồi theo không khí vào lỗ thở của châu chấu.',
    ket: 'Giun đất trao đổi khí qua da ẩm, máu chở O₂ đi. Côn trùng dùng ống khí: không khí qua lỗ thở có van, qua ống lớn, ống nhỏ, tới ống tận sát tế bào.',
    viec: [
      { id: 'da', vat: 'giun_dat', kieu: 'chay', label: 'Xem khí qua da giun', giay: 9, nhac: 'Nhìn O₂ qua da vào mao mạch, CO₂ ra ngoài.' },
      { id: 'kho', vat: 'giun_dat', label: 'Vì sao da giun khô thì giun chết?', chon: [['Giun khát nước', false, 'Mất nước cũng hại, nhưng giun chết nhanh vì một lí do khác. Nhìn chỗ O₂ đi vào.'], ['Da nứt làm mất máu', false, 'Da khô chưa làm giun mất máu. Nhìn chỗ O₂ đi vào.'], ['O₂ không qua được da khô', true, 'Đúng. Khí chỉ khuếch tán tốt qua bề mặt ẩm. Vì thế nuôi giun, nuôi ếch phải giữ ẩm.']] },
      { id: 'khi', vat: 'chau_chau', kieu: 'chay', label: 'Cho châu chấu thở', giay: 8, nhac: 'Thân mờ đi để thấy ống khí bên trong. Không khí vào ở đâu?' },
      { id: 'vaolo', vat: 'chau_chau', kieu: 'vao', label: 'Bấm vào một lỗ thở', bam: ['lo_tho', 'ong_than'], khac: { dau_cc: 'Châu chấu không thở bằng miệng. Tìm hàng chấm tối dọc thân.', canh: 'Đây là cánh. Tìm hàng chấm tối dọc thân.', than_cc: 'Gần đúng rồi. Bấm vào chấm tối trên thân.' }, bay: { den: 'ong_khi', at: [0.445, 0.485, -0.12], cho: [0.14, 0.5, 0], s: 0.05, ti: 2.8 } },
      { id: 'sau', vat: 'ong_khi', kieu: 'chay', label: 'Theo O₂ vào sâu trong thân', giay: 9, nhac: 'Theo hạt O₂ từ lỗ thở tới đầu ống nhỏ nhất.' },
      { id: 'tim', vat: 'ong_khi', kieu: 'tim', label: 'Trả lời bằng cách bấm hình', dem: 2, hoi: [['Phần nào đóng, mở lỗ thở?', 'van'], ['O₂ sang tế bào từ loại ống nào?', 'ong_tan']] }] },
  { muc_sach: 'II.3', short: 'Mang cá', link: 1, moRong: true, q: 'Trong nước ít O₂, sao mang cá vẫn lấy được nhiều?', goal: 'Mở nắp mang, xem cá thở, rồi so nước và máu chảy ngược chiều với cùng chiều.',
    ket: 'Mỗi mang có 4 cung mang, nhiều sợi mang và phiến mang nên bề mặt rất rộng. Nước qua mang một chiều, liên tục. Máu trong phiến chảy ngược chiều với nước, nên lấy được nhiều O₂.',
    viec: [
      { id: 'nuoc', vat: 'ca', kieu: 'muc', label: 'Xem cá thở', dem: 2, giay: 5, cac: [['hit', 'Hít vào', 'Miệng mở, nền khoang miệng hạ xuống, nắp mang đóng. Nước vào miệng.'], ['ra', 'Thở ra', 'Miệng ngậm, nền khoang miệng nâng lên, nắp mang mở. Nước qua mang rồi ra ngoài.']] },
      { id: 'mo', vat: 'ca', kieu: 'mo', cho: true, label: 'Mở hẳn nắp mang', thanh: 'Mở nắp', chu: 'Bên trong có 4 cung mang. Mỗi cung mang hàng trăm sợi mang màu đỏ, vì có nhiều máu.' },
      { id: 'vaopm', vat: 'ca', kieu: 'vao', label: 'Bấm vào sợi mang đỏ', bam: ['soi_mang', 'cung_mang'], khac: { than_ca: 'Đây là thân cá. Sợi mang nằm trong khoang vừa mở.', khoang_mang: 'Đây là khoang mang. Bấm vào các sợi đỏ.' }, bay: { den: 'phien_mang', at: [0.19, 0.47, -0.08], cho: [0.5, 0.5, 0], s: 0.03, ti: 2.8, nap: 1 } },
      { id: 'chieu', vat: 'phien_mang', kieu: 'muc', label: 'So hai cách chảy', dem: 2, giay: 8, ghi: true, cac: [['cung', 'Cùng chiều', 'Lúc đầu O₂ sang máu nhanh. Tới nửa đường nước và máu có O₂ bằng nhau, máu không lấy thêm được.'], ['nguoc', 'Ngược chiều', 'Máu càng đi càng gặp nước mới giàu O₂ hơn, nên lấy O₂ suốt cả phiến. Cá thật có kiểu này.']] },
      { id: 'vi', vat: 'phien_mang', label: 'Vì sao chảy ngược chiều lấy được nhiều O₂ hơn?', chon: [['Nước luôn giàu O₂ hơn máu, suốt phiến', true, 'Đúng. Chênh lệch còn giữ thì O₂ còn khuếch tán.'], ['Máu chảy nhanh hơn', false, 'Hai lần chạy, máu chảy nhanh như nhau. So màu của nước và máu ở cuối phiến.'], ['Nước có thêm O₂', false, 'Nước vào giống nhau ở cả hai lần. So màu của nước và máu ở cuối phiến.']] }] },
  { muc_sach: 'II.4', short: 'Phổi người, phổi chim', link: 1, q: 'Không khí vào phổi nhờ đâu? Phổi chim có gì hơn?', goal: 'Cho người thở, tìm cơ làm việc, rồi xem khí đi qua túi khí của chim.',
    ket: 'Khi hít vào, cơ liên sườn và cơ hoành co, lồng ngực rộng ra, phổi nở theo. Phổi người có rất nhiều phế nang nên bề mặt trao đổi khí tới 100–120 m². Ở chim, nhờ túi khí, cả lúc hít vào và thở ra đều có không khí giàu O₂ đi qua phổi theo một chiều.',
    viec: [
      { id: 'tho', vat: 'he_ho_hap', kieu: 'muc', label: 'Cho người thở', dem: 2, giay: 4, cac: [['hit', 'Hít vào', 'Xương sườn nâng lên, cơ hoành hạ xuống. Lồng ngực rộng ra, phổi nở, khí đi vào.'], ['ra', 'Thở ra', 'Xương sườn hạ, cơ hoành nâng lên. Lồng ngực hẹp lại, phổi xẹp, khí đi ra.']] },
      { id: 'co', vat: 'he_ho_hap', kieu: 'tim', label: 'Trả lời bằng cách bấm hình', dem: 1, hoi: [['Cơ nào hạ xuống khi ta hít vào?', 'co_hoanh']] },
      { id: 'dt', vat: 'he_ho_hap', label: 'Nhờ đâu bề mặt trao đổi khí rộng tới 100–120 m²?', chon: [['Phổi người rất to', false, 'Phổi nằm gọn trong lồng ngực. Nhìn các chùm nhỏ ở lá phổi cắt mở.'], ['Có hàng triệu phế nang', true, 'Đúng. Nhiều túi nhỏ thì tổng bề mặt lớn, hơn 50 lần diện tích da.'], ['Khí quản dài', false, 'Khí quản chỉ dẫn khí. Trao đổi khí xảy ra ở phế nang.']] },
      { id: 'chim', vat: 'chim', kieu: 'muc', label: 'Cho chim thở', dem: 2, giay: 4, cac: [['hit', 'Hít vào', 'Túi khí phồng. Khí giàu O₂ vào phổi và vào túi khí sau.'], ['ra', 'Thở ra', 'Túi khí xẹp. Khí giàu O₂ từ túi khí sau đẩy vào phổi, khí nghèo O₂ ra ngoài.']] },
      { id: 'tui', vat: 'chim', kieu: 'tim', label: 'Trả lời bằng cách bấm hình', dem: 1, hoi: [['Lúc thở ra, khí giàu O₂ vào phổi từ đâu?', 'tui_sau']] },
      { id: 'hon', vat: 'chim', label: 'Vì sao chim lấy O₂ giỏi hơn thú?', chon: [['Chim thở nhanh hơn', false, 'Thở nhanh chưa đủ giải thích. Xem lại phổi chim lúc thở ra.'], ['Phổi chim to hơn phổi thú', false, 'Phổi chim khá nhỏ. Xem lại phổi chim lúc thở ra.'], ['Hít vào hay thở ra, phổi đều có khí mới', true, 'Đúng. Phổi chim luôn có khí giàu O₂ đi qua, không có khí cặn.']] }] },
  { muc_sach: 'III, IV', short: 'Khói thuốc và phổi', link: 1, q: 'Khói thuốc làm hại việc lấy O₂ như thế nào?', goal: 'So phế nang khi thở không khí sạch và khi hít khói thuốc.',
    ket: 'Khói thuốc có CO chiếm chỗ của O₂ trong máu, có hắc ín làm hại phổi, có nicotin gây nghiện. Người hít phải khói cũng bị hại. Không hút thuốc, giữ không khí sạch và tập luyện đều giúp hô hấp khoẻ.',
    viec: [
      { id: 'khoi', vat: 'phe_nang', kieu: 'muc', label: 'So hai loại không khí', dem: 2, giay: 8, cac: [['sach', 'Không khí sạch', 'O₂ sang máu dễ dàng. Máu rời phổi đều giàu O₂.'], ['thuoc', 'Có khói thuốc', 'CO vào máu, chiếm chỗ của O₂. Hắc ín bám lại trong phế nang.']] },
      { id: 'co', vat: 'phe_nang', label: 'Vì sao hít CO thì cơ thể thiếu O₂?', chon: [['CO bám vào hemoglobin, O₂ hết chỗ', true, 'Đúng. Hemoglobin là chất chở O₂ trong hồng cầu.'], ['CO làm phổi ngừng thở', false, 'Phổi vẫn thở. Nhìn thứ máu chở đi khi có khói.'], ['CO biến O₂ thành CO₂', false, 'CO không làm mất O₂ trong phế nang. Nhìn thứ máu chở đi khi có khói.']] },
      { id: 'nen', vat: 'he_ho_hap', kieu: 'nhieu', nhieu: true, label: 'Chọn ba việc giúp hô hấp khoẻ', dem: 3, chon: [['Tránh xa khói thuốc', true], ['Đeo khẩu trang nơi nhiều bụi', true], ['Hút thuốc lá có đầu lọc', false, 'Khói qua đầu lọc vẫn có CO, nicotin, hắc ín.'], ['Tập thể thao đều', true], ['Đốt rác ngay cạnh nhà', false, 'Khói đốt rác có nhiều bụi và khí độc.']] },
      { id: 'tap', vat: 'he_ho_hap', label: 'Người tập luyện đều, lúc nghỉ thở thế nào?', chon: [['Nông và nhanh hơn', false, 'Cơ hô hấp khoẻ thì mỗi lần hít được nhiều khí hơn.'], ['Sâu và chậm hơn', true, 'Đúng. Mỗi hơi lấy được nhiều khí hơn nên không cần thở nhanh.'], ['Không đổi', false, 'Tập luyện làm cơ hô hấp khoẻ hơn, nên cách thở cũng đổi.']] }] },
  { muc_sach: 'I–IV', short: 'Tổng kết', link: 1, bang: true, q: 'Cá voi sống dưới nước, sao vẫn phải ngoi lên thở?', goal: 'Xem lại bốn kiểu hô hấp rồi trả lời câu hỏi chính.',
    ket: 'Mỗi loài có bề mặt trao đổi khí riêng: da, ống khí, mang hay phổi. Cá voi là thú, thở bằng phổi, nên phải lên mặt nước lấy không khí.',
    viec: [{ id: 'chot', vat: 'he_ho_hap', label: 'Câu trả lời của em', chon: [['Cá voi có mang nhưng mang nhỏ', false, 'Cá voi không có mang. Nó là thú.'], ['Dưới nước không có O₂', false, 'Trong nước có O₂ hoà tan, cá chép lấy được nhờ mang.'], ['Cá voi thở bằng phổi, cần không khí', true, 'Đúng. Phổi không lấy được O₂ hoà tan trong nước như mang.']] }] },
];
// Bảng tổng kết theo mục của bài (màn 6)
export const BANG = [['Qua da', 'Giun đất, ếch: da mỏng, ẩm, nhiều mao mạch.'], ['Ống khí', 'Côn trùng: lỗ thở, ống khí lớn, nhỏ, tận tới tế bào.'], ['Mang', 'Cá: phiến mang, nước và máu chảy ngược chiều.'], ['Phổi', 'Người, thú: phế nang. Chim: phổi và túi khí, khí đi một chiều.'], ['Giữ khoẻ', 'Không khói thuốc, không khí sạch, tập luyện đều.']];
const man = (i, kq, them = {}) => ({ n: steps[i].short, steps: [i], kq, ...them });
export const MIX = {
  tongKet: 'Động vật lấy O₂ và thải CO₂ qua bề mặt trao đổi khí mỏng, ẩm, rộng, có nhiều mao mạch. Có bốn kiểu: qua da, qua ống khí, qua mang, qua phổi. Khí luôn khuếch tán từ nơi có phân áp cao sang nơi có phân áp thấp. Khói thuốc và không khí bẩn làm hại bề mặt này.',
  tu: [
    ['Bề mặt trao đổi khí', 'Nơi O₂ vào cơ thể và CO₂ ra ngoài.'], ['Khuếch tán', 'Chất tự đi từ nơi nhiều sang nơi ít.'], ['Phân áp', 'Cho biết một chất khí nhiều hay ít ở một nơi.'], ['Thông khí', 'Đưa không khí hoặc nước đi qua bề mặt trao đổi khí.'], ['Phế nang', 'Túi khí rất nhỏ trong phổi, có mao mạch bao quanh.'],
    ['Lỗ thở', 'Lỗ trên thân côn trùng, cho không khí vào ống khí.'], ['Phiến mang', 'Tấm rất mỏng trên sợi mang, có mao mạch.'], ['Cơ hoành', 'Cơ mỏng ngăn ngực với bụng, giúp hít vào.'], ['Túi khí', 'Túi chứa khí ở chim, giúp khí đi một chiều qua phổi.'], ['Hemoglobin', 'Chất trong hồng cầu, chở O₂.'],
  ],
  parts: [
    { name: 'Mở đầu', sub: 'dự đoán, một hơi thở', kind: 'rieng', scenes: [man(0, 'đã dự đoán')] },
    { name: 'Tiến hành', sub: 'da, ống khí, mang, phổi', kind: 'rieng', sum: 'O₂ vào qua da ẩm, ống khí, mang hoặc phổi, luôn từ nơi nhiều sang nơi ít.', scenes: [man(1, 'đủ năm giai đoạn'), man(2, 'da ẩm, ống khí'), man(3, 'ngược chiều lấy nhiều O₂', { cot: ['chieu', 'lay', 'cuoi'] }), man(4, 'phế nang, túi khí')] },
    { name: 'Vận dụng', sub: 'khói thuốc, tập luyện', kind: 'rieng', scenes: [man(5, 'đã so hai loại khí')] },
    { name: 'Trả lời câu hỏi chính', sub: 'tổng kết', kind: 'rieng', scenes: [man(6, 'đã trả lời')] },
  ],
};
