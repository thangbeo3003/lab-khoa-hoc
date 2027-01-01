// GIÁO ÁN bài BIO11-50 · Mối quan hệ giữa các quá trình sinh lí trong cơ thể sinh vật (Sinh 11 · Bài 28). BẢN CHẠY THỬ 31/12/2026, mạch màn theo DEFINE_BAI_S11-50.md.
// Tệp thuần dữ liệu. Số ở mo_hinh.js, đường hạt ở hat.js, nguồn ở facts.md. Các kiểu việc (kieu) do kit/vat_mau/bai.js chạy.
export const meta = {
  id: 's11_quan_he', grade: 'Sinh 11', layout: 'full',
  book: { code: 'BIO11-50', series: 'Kết nối tri thức', chapter: 5, chapterTitle: 'Mối quan hệ giữa các quá trình sinh lí trong cơ thể sinh vật', lesson: 28, lessonTitle: 'Mối quan hệ giữa các quá trình sinh lí trong cơ thể sinh vật', pages: '183–184', modes: ['2d', '3d'] },
  title: 'Các cơ quan phối hợp với nhau thế nào?',
  mainQuestion: 'Chỉ chân chạy, sao cả người cùng phải làm việc?',
  chain: [['Trao đổi với môi trường', 'lấy vào, thải ra'], ['Các hệ cơ quan phối hợp', 'máu nối các cơ quan'], ['Tự điều chỉnh', 'giữ cơ thể ổn định']],
  disclaimer: 'Bản chạy thử, chưa có giáo viên duyệt. Cơ đùi, mạch máu, thân cây cắt mở, rễ, lát cắt lá là hình minh hoạ. Các vật không cùng tỉ lệ.',
};
// vat: vật của việc · kieu: chon (mặc định) | nhieu | vao | mo | cham | tim | chay | muc · chon: [chữ, đúng?, lời đáp]
export const steps = [
  { muc_sach: 'Mở bài', short: 'Khi ta chạy', link: 1, q: 'Chỉ chân chạy, sao cả người cùng phải làm việc?', goal: 'Dự đoán trước, rồi xem cơ thể lúc đang chạy.',
    doc: ['Chạy một vòng sân, em thở gấp, tim đập nhanh, mặt đỏ, người đổ mồ hôi. Việc chạy là của cơ chân, mà tim và phổi cũng bận theo.'],
    ket: 'Khi chạy, tim đập nhanh hơn, phổi thở nhanh hơn, máu tới cơ chân nhiều hơn. Nhiều cơ quan cùng đổi một lúc.',
    viec: [
      { id: 'doan', vat: 'co_the', label: 'Dự đoán của em', duDoan: true, chon: [['Vì cơ nào cũng phải chạy', false], ['Vì chân cần thứ do cơ quan khác đưa tới', true], ['Vì ta hồi hộp', false]] },
      { id: 'xem', vat: 'co_the', kieu: 'chay', label: 'Cho người chạy bộ', giay: 9, nhac: 'Nhìn tim, phổi và dòng máu tới cơ đùi.' },
      { id: 'doi', vat: 'co_the', kieu: 'nhieu', nhieu: true, dem: 2, label: 'Chọn hai thứ thay đổi em vừa thấy', chon: [['Phổi nở, xẹp nhanh hơn', true], ['Dạ dày to ra', false, 'Dạ dày không đổi. Nhìn cơ quan nằm trong ngực.'], ['Tim đập nhanh hơn', true]] }] },
  { muc_sach: 'I', short: 'Bên trong cái cây', link: 1, q: 'Rễ hút nước thì lá được lợi gì?', goal: 'Theo nước đi lên, theo đường đi xuống, rồi bay vào bên trong một chiếc lá.',
    ket: 'Rễ hút nước, muối khoáng, mạch gỗ đưa lên lá. Lá dùng nước và CO₂ để quang hợp, tạo ra đường và O₂. Mạch rây đưa đường xuống nuôi rễ. Thoát hơi nước ở lá lại giúp kéo nước từ rễ lên.',
    viec: [
      { id: 'cham', vat: 'cay', kieu: 'cham', label: 'Bấm xem ba phần của cây', manh: ['la', 'mach_go', 'mach_ray', 're', 'than_cay', 'dat'], dem: 3 },
      { id: 'dong', vat: 'cay', kieu: 'chay', label: 'Cho nước và đường chảy', giay: 9, nhac: 'Hạt nào đi lên, hạt nào đi xuống?' },
      { id: 'tim', vat: 'cay', kieu: 'tim', label: 'Trả lời bằng cách bấm hình', dem: 2, hoi: [['Nước đi lên lá theo mạch nào?', 'mach_go'], ['Mạch nào đưa đường xuống nuôi rễ?', 'mach_ray']] },
      { id: 'vao', vat: 'cay', kieu: 'vao', label: 'Bấm vào một chiếc lá', bam: ['la'], khac: { than_cay: 'Đây là thân cây. Lá ở phía trên.', re: 'Đây là rễ, nằm trong đất. Lá ở phía trên.', dat: 'Đây là đất. Lá ở phía trên.', mach_go: 'Đây là mạch gỗ trong thân. Lá ở phía trên.', mach_ray: 'Đây là mạch rây trong thân. Lá ở phía trên.' }, bay: { den: 'la_cat', at: [0.2, 0.2, 0], cho: [0.5, 0.5, 0], s: 0.04, ti: 2.8 } },
      { id: 'khi', vat: 'la_cat', kieu: 'chay', label: 'Xem lá làm việc', giay: 9, nhac: 'CO₂ vào bằng cửa nào? O₂ và hơi nước ra bằng cửa nào?' },
      { id: 'cua', vat: 'la_cat', label: 'Vì sao thoát hơi nước lại có lợi cho rễ?', chon: [['Nó làm rễ dài ra', false, 'Thoát hơi nước xảy ra ở lá. Nhìn dòng nước trong mạch gỗ.'], ['Nó làm đất ẩm hơn', false, 'Hơi nước bay ra không khí, không về đất ngay. Nhìn dòng nước trong mạch gỗ.'], ['Nó kéo nước từ rễ lên', true, 'Đúng. Nước mất ở lá thì nước trong mạch gỗ được kéo lên bù vào.']] }] },
  { muc_sach: 'I', short: 'Khi đất khô', link: 2, q: 'Đất khô thì vì sao cây làm ra ít đường?', goal: 'So lá của cây ở đất ẩm và đất khô.',
    ket: 'Thiếu nước, khí khổng khép lại để giữ nước. CO₂ vào ít nên quang hợp giảm, đường ít đi. Hút nước, thoát hơi nước, quang hợp gắn với nhau: một quá trình đổi thì quá trình khác đổi theo.',
    viec: [
      { id: 'dat', vat: 'la_cat', kieu: 'muc', label: 'So hai loại đất', dem: 2, giay: 8, ghi: true, cac: [['am', 'Đất ẩm', 'Khí khổng mở. CO₂ vào nhiều, O₂ và hơi nước ra nhiều, lá làm được nhiều đường.'], ['kho', 'Đất khô', 'Khí khổng khép. Lá giữ được nước, nhưng CO₂ vào ít nên đường cũng ít.']] },
      { id: 'tim', vat: 'la_cat', kieu: 'tim', label: 'Trả lời bằng cách bấm hình', dem: 1, hoi: [['Phần nào khép lại khi đất khô?', ['kk_khep', 'kk_mo']]] },
      { id: 'vi', vat: 'la_cat', label: 'Khí khổng khép thì vì sao đường ít đi?', chon: [['CO₂ vào lá ít đi', true, 'Đúng. CO₂ là nguyên liệu của quang hợp.'], ['Lá mất hết lục lạp', false, 'Lục lạp vẫn còn đủ. So số hạt đi qua khí khổng ở hai lần.'], ['Ánh sáng không vào được lá', false, 'Ánh sáng không đi qua khí khổng. So số hạt đi qua khí khổng ở hai lần.']] },
      { id: 'nong', vat: 'la_cat', label: 'Rễ bị úng, không hút được nước. Lá sẽ thế nào?', chon: [['Không ảnh hưởng gì', false, 'Nước ở lá là do rễ hút lên.'], ['Héo, quang hợp giảm', true, 'Đúng. Rễ hỏng thì lá thiếu nước, dù rễ và lá cách xa nhau.'], ['Quang hợp mạnh hơn', false, 'Thiếu nước thì khí khổng khép, CO₂ vào ít.']] }] },
  { muc_sach: 'I', short: 'Bốn hệ cơ quan', link: 1, q: 'O₂ và thức ăn tới cơ bằng đường nào, chất thải đi đâu?', goal: 'Theo từng chất đi từ cơ quan này sang cơ quan khác.',
    ket: 'Hệ tiêu hoá lấy chất dinh dưỡng, hệ hô hấp lấy O₂. Hệ tuần hoàn chở hai thứ đó tới tế bào, rồi chở CO₂ về phổi, urea về thận để thải ra ngoài. Một hệ ngừng thì các hệ khác cũng ngừng theo.',
    viec: [
      { id: 'cham', vat: 'co_the', kieu: 'cham', label: 'Bấm xem bốn cơ quan', manh: ['phoi', 'tim', 'ruot_non', 'than', 'gan', 'da_day', 'co_dui', 'khi_quan', 'ruot_gia'], dem: 4 },
      { id: 'theo', vat: 'co_the', kieu: 'muc', label: 'Theo từng chất', dem: 3, giay: 9, cac: [['oxi', 'O₂', 'O₂ vào phổi, sang máu, qua tim rồi tới cơ đùi.'], ['duong', 'Glucose', 'Glucose từ ruột non vào máu, qua gan, về tim rồi tới cơ đùi.'], ['thai', 'Chất thải', 'CO₂ từ cơ theo máu về phổi. Urea từ gan theo máu tới thận.']] },
      { id: 'tim', vat: 'co_the', kieu: 'tim', label: 'Trả lời bằng cách bấm hình', dem: 3, hoi: [['Cơ quan nào đẩy máu đi khắp cơ thể?', 'tim'], ['CO₂ rời cơ thể ở cơ quan nào?', ['phoi', 'khi_quan']], ['Cơ quan nào lọc urea ra khỏi máu?', 'than']] },
      { id: 'vi', vat: 'co_the', label: 'Tim yếu, máu chảy chậm. Cơ quan nào bị ảnh hưởng?', chon: [['Chỉ có tim', false, 'Các cơ quan khác nhận O₂ và glucose từ đâu?'], ['Chỉ có phổi', false, 'Phổi có bị, nhưng chưa đủ. Máu tới những nơi nào?'], ['Mọi cơ quan', true, 'Đúng. Cơ quan nào cũng cần máu đưa O₂, chất dinh dưỡng tới và chở chất thải đi.']] }] },
  { muc_sach: 'I', short: 'Lúc nghỉ và lúc chạy', link: 1, q: 'Khi chạy, tim và phổi tăng nhịp để làm gì?', goal: 'So cơ thể lúc ngồi nghỉ với lúc đang chạy.',
    ket: 'Cơ làm việc mạnh thì cần nhiều O₂, glucose và thải nhiều CO₂. Phổi thở nhanh, tim đập nhanh để đưa tới và chở đi kịp. Hệ thần kinh và hormone điều khiển cho các cơ quan cùng đổi.',
    viec: [
      { id: 'so', vat: 'co_the', kieu: 'muc', label: 'So hai lúc', dem: 2, giay: 9, ghi: true, cac: [['nghi', 'Ngồi nghỉ', 'Tim đập chậm, thở chậm. Máu tới cơ đùi vừa đủ.'], ['chay', 'Đang chạy', 'Tim đập nhanh, thở nhanh. Máu tới cơ đùi nhanh và nhiều hơn.']] },
      { id: 'vi', vat: 'co_the', label: 'Vì sao lúc chạy phải thở nhanh?', chon: [['Để lấy thêm O₂, thải thêm CO₂', true, 'Đúng. Cơ dùng nhiều O₂ hơn và tạo nhiều CO₂ hơn.'], ['Để dạ dày tiêu hoá nhanh', false, 'Lúc chạy, máu dồn cho cơ, tiêu hoá không nhanh hơn. Nhìn chất đi qua khí quản.'], ['Để tim nghỉ ngơi', false, 'Lúc chạy tim cũng đập nhanh. Nhìn chất đi qua khí quản.']] },
      { id: 'dung', vat: 'co_the', label: 'Vừa dừng chạy, vì sao em còn thở gấp?', chon: [['Vì phổi chưa biết đã dừng', false, 'Nhịp thở do não điều khiển theo lượng CO₂ trong máu.'], ['Vì còn phải bù O₂ và thải nốt CO₂', true, 'Đúng. Khi máu trở lại bình thường thì thở chậm dần.'], ['Vì tim đã ngừng đập nhanh', false, 'Lúc vừa dừng, tim vẫn đập nhanh.']] }] },
  { muc_sach: 'II', short: 'Hệ mở, tự điều chỉnh', link: 2, moRong: true, q: 'Trời nóng, vì sao đi tiểu ít hơn?', goal: 'Xem cơ thể trao đổi nước với môi trường khi trời mát và khi trời nóng.',
    ket: 'Cơ thể là hệ mở: luôn lấy O₂, nước, chất dinh dưỡng và thải chất thải, nhiệt. Cơ thể cũng tự điều chỉnh: trời nóng thì ra nhiều mồ hôi cho mát, thận giữ lại nước nên nước tiểu ít đi.',
    viec: [
      { id: 'vao', vat: 'co_the', kieu: 'nhieu', nhieu: true, label: 'Chọn ba thứ cơ thể lấy vào', dem: 3, chon: [['O₂', true], ['CO₂', false, 'CO₂ là chất thải của tế bào, đi ra qua phổi.'], ['Nước', true], ['Urea', false, 'Urea là chất thải, đi ra theo nước tiểu.'], ['Chất dinh dưỡng', true]] },
      { id: 'troi', vat: 'co_the', kieu: 'muc', label: 'So hai kiểu thời tiết', dem: 2, giay: 8, cac: [['mat', 'Trời mát', 'Mồ hôi ít. Nước thừa ra theo nước tiểu.'], ['nong', 'Trời nóng', 'Mồ hôi nhiều để toả nhiệt. Thận giữ nước lại, nước tiểu ít.']] },
      { id: 'tim', vat: 'co_the', kieu: 'tim', label: 'Trả lời bằng cách bấm hình', dem: 1, hoi: [['Cơ quan nào giữ nước lại khi trời nóng?', 'than']] },
      { id: 'vi', vat: 'co_the', label: 'Chạy lâu dưới nắng mà không uống nước thì sao?', chon: [['Không sao, vì cơ thể tự điều chỉnh', false, 'Tự điều chỉnh có giới hạn. Nước mất qua mồ hôi phải được bù.'], ['Chỉ thấy khát', false, 'Khát là dấu hiệu đầu tiên. Máu mất nước thì tim, cơ, thận đều bị ảnh hưởng.'], ['Máu thiếu nước, nhiều cơ quan rối loạn', true, 'Đúng. Vì thế phải uống nước đều khi vận động.']] }] },
  { muc_sach: 'I, II', short: 'Tổng kết', link: 1, bang: true, q: 'Chỉ chân chạy, sao cả người cùng phải làm việc?', goal: 'Xem lại các cặp quá trình rồi trả lời câu hỏi chính.',
    ket: 'Các quá trình trong cơ thể gắn với nhau. Cơ chân chạy được là nhờ phổi lấy O₂, ruột lấy glucose, tim đẩy máu, thận và phổi thải chất thải. Cơ thể là một khối thống nhất.',
    viec: [{ id: 'chot', vat: 'co_the', label: 'Câu trả lời của em', chon: [['Vì mọi cơ quan đều muốn vận động', false, 'Cơ quan không tự chọn việc. Nghĩ xem cơ cần gì.'], ['Vì cơ cần O₂, glucose do cơ quan khác đưa tới', true, 'Đúng. Phổi, ruột, tim, thận phải cùng tăng hoặc giảm theo cơ.'], ['Vì chạy làm cơ thể nóng lên', false, 'Nóng lên là kết quả. Nghĩ xem cơ lấy O₂ và glucose từ đâu.']] }] },
];
// Bảng tổng kết: các cặp quá trình gắn với nhau
export const BANG = [['Quang hợp, hô hấp', 'Đường và O₂ của quang hợp dùng cho hô hấp. CO₂ và nước của hô hấp dùng lại cho quang hợp.'], ['Hút nước, thoát hơi nước', 'Lá thoát hơi nước thì rễ hút được nước lên.'], ['Tiêu hoá, tuần hoàn', 'Ruột đưa chất dinh dưỡng vào máu. Máu nuôi ruột.'], ['Hô hấp, tuần hoàn', 'Phổi đưa O₂ vào máu, lấy CO₂ từ máu ra.'], ['Tuần hoàn, bài tiết', 'Máu đưa chất thải tới thận. Thận giữ cho máu ổn định.']];
const man = (i, kq, them = {}) => ({ n: steps[i].short, steps: [i], kq, ...them });
export const MIX = {
  tongKet: 'Cơ thể là một khối thống nhất. Các quá trình sinh lí gắn với nhau: quá trình này đổi thì quá trình khác đổi theo. Cơ thể là hệ mở, luôn trao đổi chất và năng lượng với môi trường, và tự điều chỉnh để giữ ổn định.',
  tu: [
    ['Hệ mở', 'Hệ luôn trao đổi chất và năng lượng với bên ngoài.'], ['Tự điều chỉnh', 'Cơ thể tự đổi hoạt động để giữ bên trong ổn định.'], ['Mạch gỗ', 'Ống dẫn nước, muối khoáng từ rễ lên lá.'], ['Mạch rây', 'Ống dẫn đường từ lá tới nơi cần.'], ['Khí khổng', 'Lỗ nhỏ trên lá, khép mở được, cho khí và hơi nước qua.'],
    ['Lục lạp', 'Nơi quang hợp trong tế bào lá.'], ['Thoát hơi nước', 'Nước bay hơi khỏi lá.'], ['Glucose', 'Đường đơn, chất đốt chính của tế bào.'], ['Urea', 'Chất thải chứa nitrogen, làm ra ở gan, thải qua thận.'], ['Bài tiết', 'Thải chất thừa, chất độc ra khỏi cơ thể.'],
  ],
  parts: [
    { name: 'Mở đầu', sub: 'dự đoán, cho người chạy', kind: 'rieng', scenes: [man(0, 'đã dự đoán')] },
    { name: 'Tiến hành', sub: 'cây, lá, bốn hệ cơ quan', kind: 'rieng', sum: 'Ở cây và ở người, quá trình này đổi thì quá trình khác đổi theo.', scenes: [man(1, 'nước lên, đường xuống'), man(2, 'khí khổng khép, ít đường', { cot: ['dat', 'khi', 'ra'] }), man(3, 'máu nối các cơ quan'), man(4, 'tim, phổi tăng theo cơ', { cot: ['luc', 'tim', 'tho'] })] },
    { name: 'Vận dụng', sub: 'trời nóng, mất nước', kind: 'rieng', scenes: [man(5, 'mồ hôi nhiều, tiểu ít')] },
    { name: 'Trả lời câu hỏi chính', sub: 'tổng kết', kind: 'rieng', scenes: [man(6, 'đã trả lời')] },
  ],
};
