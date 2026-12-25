// GIÁO ÁN bài BIO11-23 · Các dạng hệ tuần hoàn ở động vật (Sinh 11 · Bài 10). BẢN CHẠY THỬ 23/12/2026: hình là khối thô, để chủ chấm luồng và cách thể hiện.
// Tệp thuần dữ liệu. Số ở mo_hinh.js, đường máu ở duong_mau.js, nguồn ở facts.md.
export const meta = {
  id: 's11_tuan_hoan', grade: 'Sinh 11', layout: 'full',
  book: { code: 'BIO11-23', series: 'Kết nối tri thức', chapter: 1, chapterTitle: 'Trao đổi chất và chuyển hoá năng lượng ở sinh vật', lesson: 10, lessonTitle: 'Tuần hoàn ở động vật', pages: '61–68', modes: ['2d', '3d'] },
  title: 'Tim 2, 3, 4 ngăn: máu đi nuôi cơ thể khác nhau ra sao?',
  mainQuestion: 'Số ngăn tim ảnh hưởng thế nào tới máu đi nuôi cơ thể?',
  chain: [['Số ngăn tim', '2, 3, 4'], ['Đường đi của máu', 'một hay hai vòng'], ['Máu đi nuôi cơ thể', 'pha hay không pha']],
  disclaimer: 'Bản chạy thử, chưa có giáo viên duyệt. Hình tim cá, ếch, côn trùng là minh hoạ, bốn tim không cùng tỉ lệ. Số liệu là giả định của STEMLabs, chờ đối chiếu SGK trang 61–68.',
};
// nhom: bước này xem tim nào · viec: các việc theo thứ tự. chon: [chữ, đúng?, lời đáp]
const NGAN = (dung) => [['1 ống', 0], ['2', 2], ['3', 3], ['4', 4]].map(([t, n]) => [t, n === dung, n === dung ? '' : 'Chưa đúng. Đếm các khoang chứa máu trong mặt cắt, không tính mạch máu.']);
const THEO = (nhom, short, q, dungNgan, dap, hoi, chon, ket) => ({ nhom, short, q, goal: 'Đếm ngăn, cho tim đập rồi trả lời câu hỏi về đường máu.', link: 1, ket,
  viec: [{ id: 'ngan', label: 'Tim có mấy ngăn?', chon: NGAN(dungNgan), dap }, { id: 'dap', label: 'Cho tim đập', giay: 8 }, { id: 'mau', label: hoi, chon }] });
export const steps = [
  { nhom: 'bon', short: 'Bốn quả tim', link: 0, q: 'Ếch và thú, máu của loài nào đi nuôi cơ thể giàu O₂ hơn?', goal: 'Nhìn bốn quả tim rồi chọn dự đoán.',
    ket: 'Em đã ghi dự đoán. Cuối bài ta xem lại.',
    viec: [{ id: 'doan', label: 'Dự đoán của em', duDoan: true, chon: [['Ếch', false], ['Thú', true], ['Như nhau', false]] }] },
  { nhom: 'thu', short: 'Bên trong tim', link: 0, ten: true, tach: true, q: 'Tim thú có những ngăn nào, mỗi ngăn làm việc gì?', goal: 'Mở quả tim, bấm từng ngăn để xem gần, rồi tìm bộ phận theo việc của nó.',
    ket: 'Tim thú có bốn ngăn: hai tâm nhĩ nhận máu, hai tâm thất bơm máu đi. Nửa phải chứa máu nghèo O₂, nửa trái chứa máu giàu O₂.',
    viec: [{ id: 'tach', label: 'Mở quả tim, tách hai nửa' }, { id: 'cham', label: 'Bấm vào bốn ngăn tim', dem: 4 },
      { id: 'tim', label: 'Tìm trên quả tim', dem: 3, hoi: [['Bấm vào ngăn bơm máu đi khắp cơ thể', 'tam_that_trai'], ['Bấm vào ngăn nhận máu từ phổi về', 'tam_nhi_trai'], ['Bấm vào bộ phận ngăn cách hai tâm thất', 'vach_lien_that']] }] },
  { nhom: 'thu', short: 'Một nhịp tim', link: 0, ten: true, nhip: true, q: 'Trong một nhịp, tim làm việc theo thứ tự nào?', goal: 'Cho tim đập chậm, xem riêng từng pha rồi trả lời.',
    ket: 'Mỗi nhịp: tâm nhĩ co, tâm thất co, rồi dãn chung. Van giữ cho máu chỉ đi một chiều. Tâm thất nghỉ lâu hơn làm việc nên tim đập được cả đời.',
    viec: [{ id: 'dap', label: 'Cho tim đập chậm', giay: 8 }, { id: 'pha', label: 'Bấm xem từng pha', dem: 3 },
      { id: 'van', label: 'Khi tâm thất co, van nào mở?', chon: [['Van nhĩ thất', false, 'Lúc tâm thất co, van nhĩ thất đóng để máu không chảy ngược lên tâm nhĩ. Bấm lại pha 2 và nhìn hai loại van.'], ['Van động mạch', true, 'Đúng. Van động mạch mở cho máu ra động mạch, van nhĩ thất đóng.']] },
      { id: 'nghi', label: 'Mỗi nhịp 0,8 s, tâm thất được nghỉ bao lâu?', chon: [['0,3 s', false, 'Đó là thời gian tâm thất co. Lấy cả nhịp trừ đi thời gian co.'], ['0,4 s', false, 'Đó mới là pha dãn chung. Lúc tâm nhĩ co, tâm thất cũng đang nghỉ.'], ['0,5 s', true, 'Đúng. 0,8 − 0,3 = 0,5 s: nghỉ nhiều hơn làm.']] }] },
  THEO('con_trung', 'Côn trùng', 'Máu côn trùng chảy đi đâu sau khi ra khỏi tim?', 0, 'Đúng. Côn trùng chỉ có một ống tim, không chia ngăn.', 'Ra khỏi động mạch, máu đi đâu?',
    [['Vào tĩnh mạch', false, 'Nhìn đầu mạch bên trái: máu ra ngoài mạch, không có mạch nào nối tiếp.'], ['Tràn vào khoang cơ thể', true, 'Đúng. Máu ra khỏi mạch rồi trở về qua các lỗ tim: hệ tuần hoàn hở.']],
    'Hệ tuần hoàn hở: máu tràn vào khoang cơ thể, tiếp xúc trực tiếp với tế bào rồi về tim qua các lỗ tim. Máu côn trùng không chở O₂.'),
  THEO('ca', 'Cá', 'Đi hết một vòng, máu cá qua tim mấy lần?', 2, 'Đúng. Tim cá có một tâm nhĩ và một tâm thất.', 'Đi hết một vòng, máu qua tim mấy lần?',
    [['1 lần', true, 'Đúng. Máu qua tim một lần, tới mang lấy O₂ rồi đi thẳng tới cơ thể.'], ['2 lần', false, 'Theo dõi dòng máu: sau khi tới mang, máu có quay lại tim trước khi đi khắp cơ thể không?']],
    'Hệ tuần hoàn đơn: tim cá chỉ chứa máu nghèo O₂. Máu lấy O₂ ở mang rồi đi thẳng tới cơ thể, không về tim lần nữa.'),
  THEO('ech', 'Ếch', 'Trong tâm thất ếch, hai dòng máu gặp nhau thì sao?', 3, 'Đúng. Tim ếch có hai tâm nhĩ và một tâm thất.', 'Máu rời tâm thất có màu gì?',
    [['Đỏ', false, 'Nhìn thân động mạch ở giữa: màu có giống màu trong tâm nhĩ trái không?'], ['Xanh', false, 'Nhìn thân động mạch ở giữa: màu có giống màu trong tâm nhĩ phải không?'], ['Tím', true, 'Đúng. Máu giàu O₂ và nghèo O₂ trộn nhau trong tâm thất chung.']],
    'Tuần hoàn kép, máu pha: ếch chỉ có một tâm thất nên máu giàu O₂ và nghèo O₂ trộn vào nhau trước khi đi nuôi cơ thể.'),
  THEO('thu', 'Chim, thú', 'Vì sao hai dòng máu trong tim thú không trộn vào nhau?', 4, 'Đúng. Tim thú có hai tâm nhĩ và hai tâm thất.', 'Bộ phận nào giữ hai dòng máu tách nhau?',
    [['Vách liên thất', true, 'Đúng. Vách ngăn hai tâm thất nên máu ra động mạch chủ vẫn đỏ.'], ['Van ba lá', false, 'Van ba lá nằm giữa nhĩ phải và thất phải, chỉ giữ máu đi một chiều.']],
    'Tuần hoàn kép, máu không pha: vách ngăn tách hẳn hai nửa tim, nên máu đi nuôi cơ thể giàu O₂.'),
  { nhom: 'thu', short: 'Lỗ ở vách tim', link: 2, lo: true, q: 'Nếu vách liên thất có lỗ thông, máu đi nuôi cơ thể thay đổi thế nào?', goal: 'Mở lỗ ở vách liên thất rồi xem màu máu và số O₂ ở động mạch chủ.',
    ket: 'Qua lỗ thông, máu nghèo O₂ lẫn vào máu đi nuôi cơ thể. Tim 4 ngăn lúc này cho máu pha, gần giống tim ếch.',
    viec: [{ id: 'dap', label: 'Cho tim đập', giay: 6 }, { id: 'lo', label: 'Mở lỗ ở vách liên thất' }, { id: 'mau', label: 'Máu đi nuôi cơ thể lúc này giống ở loài nào?', chon: [['Cá', false, 'Máu cá đi tới cơ thể không bị pha. Xem lại màu ở động mạch chủ.'], ['Ếch', true, 'Đúng. Cả hai đều là máu pha.'], ['Thú khoẻ mạnh', false, 'Ở thú khoẻ mạnh, máu trong động mạch chủ đỏ và O₂ khoảng 98 %. Bây giờ thấp hơn.']] }] },
  { nhom: 'bon', short: 'So bốn nhóm', link: 2, bang: true, q: 'Vì sao máu đi nuôi cơ thể của ếch nghèo O₂ hơn của chim và thú?', goal: 'So bốn nhóm rồi chọn câu trả lời.',
    ket: 'Ếch chỉ có một tâm thất nên máu giàu O₂ và nghèo O₂ trộn vào nhau. Tim chim, thú có hai tâm thất tách hẳn nên máu không pha.',
    viec: [{ id: 'chot', label: 'Vì sao có khác biệt đó?', doc: true, chon: [['Tim ếch nhỏ hơn', false, 'Kích thước không làm máu bị pha. Xem số tâm thất ở hai loài.'], ['Ếch chỉ có một tâm thất', true, 'Đúng. Máu từ hai tâm nhĩ trộn nhau trong tâm thất chung.'], ['Ếch không có phổi', false, 'Ếch có phổi và còn lấy O₂ qua da. Xem chỗ hai dòng máu gặp nhau.']] }] },
];
const man = (i, kq, them = {}) => ({ n: steps[i].short, steps: [i], kq, ...them });
export const MIX = {
  tongKet: 'Côn trùng có hệ tuần hoàn hở. Cá, ếch, chim và thú có hệ tuần hoàn kín. Cá có một vòng tuần hoàn; ếch, chim và thú có hai vòng. Tim ếch 3 ngăn nên máu đi nuôi cơ thể bị pha; tim chim, thú 4 ngăn nên máu không pha.',
  tu: [
    ['Hệ tuần hoàn hở', 'Có đoạn máu ra khỏi mạch, tràn vào khoang cơ thể.'], ['Hệ tuần hoàn kín', 'Máu luôn chảy trong mạch, trao đổi chất qua thành mao mạch.'],
    ['Tuần hoàn đơn', 'Máu qua tim một lần trong mỗi vòng đi.'], ['Tuần hoàn kép', 'Máu qua tim hai lần: một vòng tới phổi, một vòng tới cơ thể.'],
    ['Tâm nhĩ', 'Ngăn tim nhận máu từ tĩnh mạch.'], ['Tâm thất', 'Ngăn tim bơm máu ra động mạch.'], ['Máu pha', 'Máu giàu O₂ trộn với máu nghèo O₂.'], ['Chu kì tim', 'Một nhịp đập: nhĩ co, thất co, dãn chung.'],
  ],
  parts: [
    { name: 'Đặt vấn đề', sub: 'xem và dự đoán', kind: 'rieng', scenes: [man(0, 'đã dự đoán')] },
    { name: 'Làm quen quả tim', sub: 'bên trong, nhịp đập', kind: 'rieng', sum: 'Tim thú có bốn ngăn. Mỗi nhịp, tâm nhĩ co, tâm thất co, rồi cả tim dãn; van giữ máu đi một chiều.', scenes: [man(1, 'đủ bốn ngăn'), man(2, 'ba pha')] },
    { name: 'Theo dòng máu', sub: 'bốn nhóm động vật', kind: 'rieng', sum: 'Bốn nhóm khác nhau ở số ngăn tim, hệ hở hay kín, một hay hai vòng. Chỉ máu ếch đi nuôi cơ thể bị pha.',
      scenes: [man(3, 'hệ hở'), man(4, 'một vòng'), man(5, 'máu pha'), man(6, 'không pha')] },
    { name: 'Giải thích', sub: 'hở, kín, đơn, kép', kind: 'rieng', sum: 'Hệ kín giữ máu trong mạch nên đẩy được máu đi nhanh và xa. Vòng kép đưa máu về tim sau khi lấy O₂, nên máu tới cơ thể với áp lực cao hơn.',
      scenes: [
        { n: 'Hở hay kín', id: 'ho-kin', kq: 'đã đọc', giai: { hinh: 'chart', buoc: 3, q: 'Máu có rời khỏi mạch hay không?', doc: ['Ở côn trùng, máu ra khỏi động mạch, tràn vào khoang cơ thể và tiếp xúc trực tiếp với tế bào. Đó là hệ tuần hoàn hở.', 'Ở cá, ếch, chim và thú, máu luôn nằm trong mạch. Trao đổi chất diễn ra qua thành mao mạch. Đó là hệ tuần hoàn kín.', 'Trong mạch kín, tim đẩy máu với áp lực cao hơn nên máu đi nhanh và xa hơn.'], luu: 'Đỏ là máu giàu O₂, xanh là máu nghèo O₂, tím là máu pha, vàng lục là máu côn trùng.' } },
        { n: 'Đơn hay kép', id: 'don-kep', kq: 'đã đọc', giai: { hinh: 'chart', buoc: 5, q: 'Lấy O₂ xong, máu có trở về tim không?', doc: ['Ở cá, máu lấy O₂ ở mang rồi đi thẳng tới cơ thể: tuần hoàn đơn. Qua mang, áp lực máu giảm đi.', 'Ở ếch, chim và thú, máu lấy O₂ xong thì về tim để được bơm lần nữa: tuần hoàn kép.', 'Tâm thất ếch không có vách ngăn nên hai dòng máu trộn nhau. Tim chim, thú có vách ngăn nên hai dòng tách hẳn.'], luu: 'Sơ đồ không theo tỉ lệ. Ếch còn lấy O₂ qua da.' } } ] },
    { name: 'Vận dụng', sub: 'lỗ thông vách tim', kind: 'rieng', scenes: [man(7, 'O₂ giảm')] },
    { name: 'Trả lời câu hỏi chính', sub: 'so bốn nhóm', kind: 'rieng', scenes: [man(8, 'đã trả lời', { cot: ['nhom', 'ngan', 'he', 'vong', 'o2'] })] },
  ],
};
