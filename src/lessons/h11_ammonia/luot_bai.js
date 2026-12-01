import { RANGE } from './mo_hinh.js';

const t1 = {
  id: 't1', q: "Từ 200 °C lên 450 °C, cột NH₃ tối đa lúc cân bằng giảm. Vì sao?",
  chon: [
    { k: "sai1", text: "Nhiệt độ cao làm phản ứng chậm lại nên còn ít NH₃.", dung: false, vi_sao: "Cột NH₃ sau 60 giây cho thấy 450 °C nhanh hơn 200 °C. Lượng NH₃ tối đa lúc cân bằng không do tốc độ quyết định." },
    { k: "dung", text: "Chiều thuận toả nhiệt (ΔᵣH° = −91,8 kJ < 0). Tăng nhiệt độ thì cân bằng chuyển dịch theo chiều thu nhiệt, tức chiều nghịch, nên NH₃ lúc cân bằng giảm.", dung: true },
    { k: "sai2", text: "Chiều thuận thu nhiệt nên nóng lên thì NH₃ giảm.", dung: false, vi_sao: "ΔᵣH° mang dấu âm nghĩa là chiều thuận toả nhiệt." },
  ],
};
const t2 = {
  id: 't2', q: "Vậy vì sao sau 60 giây, 450 °C lại thu được nhiều NH₃ hơn 200 °C?",
  chon: [
    { k: "sai1", text: "Nhiệt độ thấp làm phản ứng nhanh hơn.", dung: false, vi_sao: "Ở 200 °C, NH₃ sau 60 giây còn rất xa mức tối đa lúc cân bằng: phản ứng quá chậm." },
    { k: "sai2", text: "Ở 450 °C, NH₃ tối đa lúc cân bằng lớn hơn.", dung: false, vi_sao: "Cột NH₃ tối đa ở 450 °C thấp hơn ở 200 °C." },
    { k: "dung", text: "Nhiệt độ cao làm phản ứng nhanh hơn, nên trong 60 giây hỗn hợp tiến gần cân bằng hơn.", dung: true },
  ],
};
const p1 = {
  id: 'p1', q: "Từ 100 bar lên 200 bar, NH₃ tăng. Vì sao, và vì sao nhà máy không nén cao mãi?",
  chon: [
    { k: "dung", text: "Vế trái có 4 mol khí, vế phải có 2 mol khí. Tăng áp suất thì cân bằng chuyển dịch về phía ít mol khí, tức phía NH₃. Nén cao hơn tốn năng lượng và cần thiết bị chịu áp, nên nhà máy dùng 150–200 bar.", dung: true },
    { k: "sai1", text: "Giảm áp suất có lợi cho NH₃ vì khí loãng phản ứng dễ hơn.", dung: false, vi_sao: "Bảng cho thấy 100 bar có ít NH₃ hơn 200 bar. Giảm áp suất làm cân bằng chuyển dịch về phía nhiều mol khí, tức phía N₂ và H₂." },
    { k: "sai2", text: "Áp suất chỉ làm phản ứng nhanh hơn, không làm đổi cân bằng.", dung: false, vi_sao: "Cột NH₃ tối đa lúc cân bằng đã đổi giữa hai lượt, tức cân bằng đã chuyển dịch." },
  ],
};
const f1 = {
  id: 'f1', q: "So hai lượt có Fe và không Fe ở cùng 450 °C, 200 bar. Xúc tác Fe làm gì?",
  chon: [
    { k: "sai1", text: "Fe làm tăng lượng NH₃ lúc cân bằng.", dung: false, vi_sao: "Cột NH₃ tối đa của hai lượt bằng nhau. Chỉ cột NH₃ sau 60 giây khác nhau." },
    { k: "sai2", text: "Fe không có tác dụng gì.", dung: false, vi_sao: "Không có Fe, NH₃ sau 60 giây chưa tới 0,1 %; có Fe thì nhiều hơn hàng trăm lần." },
    { k: "dung", text: "Fe giúp phản ứng tiến tới cân bằng nhanh hơn. Lượng NH₃ tối đa lúc cân bằng giữ nguyên.", dung: true },
  ],
};

function man(sid, fields, giu, trials) {
  return { sid, ...fields, range: RANGE, giu, luot: trials.map(([ten, step, dat]) => ({ ten, step, dat: { ...giu, ...dat } })) };
}
const off = { loop: false, rec: 0 };
export const tienHanh = [
  man('1.0', { n: 'Nhiệt độ', steps: [1, 2], bien: 'T', unit: '°C', cot: ['T', 'eq', 'out'], kq: '450 °C nhanh hơn', hoi: [t1, t2] },
    { p: 200, r: 3, cat: true, sep: false, ...off }, [['200 °C', 1, { T: 200 }], ['450 °C', 2, { T: 450 }]]),
  man('1.1', { n: 'Áp suất', steps: [3], can: 'ket_luan', bien: 'p', unit: 'bar', cot: ['p', 'eq', 'out', 'cost'], so: 'out', kq: 'thêm NH₃, tốn hơn', hoi: [p1] },
    { T: 450, r: 3, cat: true, sep: false, ...off }, [['100 bar', 3, { p: 100 }], ['200 bar', 3, { p: 200 }]]),
  man('1.2', { n: 'Xúc tác Fe', steps: [4], can: 'ket_luan', cot: ['cat', 'eq', 'out'], kq: 'chỉ làm nhanh', hoi: [f1] },
    { T: 450, p: 200, r: 3, sep: false, ...off }, [['có Fe', 4, { cat: true }], ['không Fe', 4, { cat: false }]]),
  man('1.3', { n: 'Tách và tuần hoàn', steps: [5], can: 'ket_luan', cot: ['rec', 'out', 'use', 'tpd'], kq: 'Mở rộng mô phỏng STEMLabs · khí dư quay lại' },
    { T: 450, p: 200, r: 3, cat: true, sep: true }, [['chỉ tách', 5, off], ['tuần hoàn 90 %', 5, { loop: true, rec: 90 }]]),
];

export const phanBaiHoc = (MECH) => [
    { name: 'Đặt vấn đề', sub: 'dây chuyền nhà máy', kind: 'rieng', sum: 'Khí đi một vòng: bình khí, máy nén, tháp tổng hợp, làm lạnh, bồn NH₃ lỏng.',
      scenes: [{ n: 'Xem sa bàn', steps: [0], kq: 'đã xem' }] },
    // CHUỖI theo logic bài giảng (define 3b.0): mỗi màn đứng trên kết luận của màn trước ("Nhiệt độ đã chọn xong. Còn áp suất…"; STEMLabs: chọn điều kiện tối ưu từng bước).
    { name: 'Tiến hành thí nghiệm', sub: 'chọn điều kiện từng bước', kind: 'quytrinh', sum: 'Nhà máy chọn từng điều kiện: khoảng 450 °C để phản ứng đủ nhanh dù lượng NH₃ tối đa thấp đi; khoảng 200 bar để được thêm NH₃ mà chưa quá tốn năng lượng nén; xúc tác Fe để tới cân bằng nhanh, không đổi lượng tối đa; tách NH₃ lỏng và cho khí dư quay lại để dùng gần hết nguyên liệu.',
      scenes: tienHanh },
    // Phần Giải thích: KHÔNG có thí nghiệm mới. Mỗi màn (giai) dùng bằng chứng đã có ở phần Tiến hành để trả lời "vì sao". hinh: thứ hiện trên sân khấu; buoc: bước của bài dùng làm cảnh nền.
    { name: 'Giải thích', sub: 'vì sao lại như vậy', kind: 'rieng', sum: 'Lạnh thì mức NH₃ tối đa cao nhưng N₂ hầu như không tách kịp trên bề mặt sắt nên phản ứng quá chậm. Nóng thì nhanh nhưng mức tối đa thấp đi. Nhà máy chọn 400–450 °C là chỗ dung hoà hai điều đó, và dùng Fe để tới cân bằng nhanh hơn.',
      scenes: [
        { n: 'Nhìn bề mặt Fe', id: 'be-mat-fe', kq: 'N₂ tách chậm nhất', giai: { hinh: 'lens', buoc: 4,
          q: 'Vì sao nóng lên thì phản ứng nhanh hơn, và vì sao Fe làm phản ứng nhanh mà không đổi lượng NH₃ tối đa?',
          doc: [MECH, 'Nóng lên thì nhiều phân tử N₂ tách kịp hơn, nên phản ứng nhanh hơn. Sắt chỉ là chỗ để các phân tử bám vào và tách ra dễ hơn; nó giúp cả chiều tạo NH₃ lẫn chiều ngược lại, nên mức NH₃ tối đa lúc cân bằng không đổi.'],
          luu: 'Kính soi là sơ đồ minh hoạ, không theo tỉ lệ. Nhịp nhanh chậm theo mô hình của bài.' } },
        { n: 'Đọc đồ thị', id: 'doc-do-thi', kq: 'chọn chỗ dung hoà', giai: { hinh: 'chart',
          q: 'Vì sao nhà máy chọn 400–450 °C, không lạnh hơn và cũng không nóng hơn?',
          doc: ['Đường liền là lượng NH₃ tối đa lúc cân bằng: càng nóng, đường càng xuống thấp.', 'Đường đứt là lượng NH₃ thu được sau 60 giây; mỗi chấm là một lượt em đã chạy. Ở nhiệt độ thấp, đường đứt nằm rất xa phía dưới đường liền vì phản ứng quá chậm. Nóng lên thì hai đường tiến sát nhau.', 'Nóng quá thì chính đường liền đã xuống thấp, nên có tới cân bằng cũng được ít NH₃. Dải 400–450 °C (đánh dấu "sách") là chỗ hai đường gần chạm nhau trong khi đường liền chưa xuống quá thấp.'],
          luu: 'Muốn có thêm chấm, quay lại màn Nhiệt độ và chạy thêm vài nhiệt độ. Đường liền tính từ hằng số cân bằng; đường đứt và các chấm theo mô hình tốc độ của bài, chỉ để thấy chiều hướng.' } }] },
    { name: 'Vận dụng', sub: 'Một ngày ở Đạm Phú Mỹ', kind: 'rieng', sum: 'Vận dụng điều kiện tổng hợp NH₃ để hoàn thành nhiệm vụ ở Đạm Phú Mỹ.',
      scenes: [{ n: 'Nhiệm vụ Thực tế', mode: 'thuc-te', sub: 'Một ngày ở Đạm Phú Mỹ' }] },
  ];
