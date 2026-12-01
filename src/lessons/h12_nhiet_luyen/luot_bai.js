// DỮ LIỆU LƯỢT VÀ CÂU HỎI của bài Nhiệt luyện (CHEM12-38): thuần dữ liệu, không đụng 3D, chạy được bằng Node.
// Phần Tiến hành là LƯỚI A (define 3c): hai màn độc lập, mỗi màn tự có lượt đối chứng của nó, cùng làm NGAY TRÊN LÒ CAO của sa bàn (chủ 30/11 "ok làm ddi": nạp oxide ở phễu, đổi chất khử ở mắt gió, xem đáy lò).
// Biến của lượt: oxit (Fe2O3, CuO, CaO) và khu (CO, H2, none). Mỗi lượt khai đủ cả biến giữ nguyên (luật lượt chung, shell/luot.js).

const k1 = {
  id: 'k1', q: 'Ba lượt cùng nung Fe₂O₃. Lượt nào cho sắt, và bằng chứng là gì?',
  chon: [
    { k: 'sai1', text: 'Cả ba lượt đều cho sắt, vì Fe₂O₃ đã được gió nóng nung nóng.', dung: false, vi_sao: 'Ở lượt chỉ thổi gió nóng, đáy lò không có kim loại và lớp liệu vẫn đỏ nâu: chỉ nung thôi thì không tách được oxygen khỏi Fe₂O₃.' },
    { k: 'dung', text: 'Lượt than cốc (CO) và lượt H₂: đáy lò có sắt. CO lấy oxygen thành CO₂, H₂ lấy oxygen thành hơi nước; khí ra ở đỉnh lò cho thấy điều đó.', dung: true },
    { k: 'sai2', text: 'Chỉ lượt than cốc cho sắt; H₂ không khử được oxide sắt.', dung: false, vi_sao: 'Ở lượt H₂, đáy lò cũng có sắt. Khí ra ở đỉnh lò là hơi nước chứ không phải CO₂, nhưng sắt vẫn tạo thành.' },
  ],
};
const o1 = {
  id: 'o1', q: 'Cùng than cốc tạo CO, nạp lần lượt ba oxide. Vì sao nạp CaO thì đáy lò không có kim loại?',
  chon: [
    { k: 'sai1', text: 'Vì lò chưa đủ nóng; chạy lâu hơn thì CaO cũng cho calcium.', dung: false, vi_sao: 'Ba lượt cùng gió nóng và cùng thời gian, Fe₂O₃ cho gang, CuO cho đồng. CO không lấy được oxygen của CaO, nên CaO chỉ đi vào xỉ.' },
    { k: 'sai2', text: 'Vì CaO không chứa oxygen.', dung: false, vi_sao: 'CaO là một oxide, có oxygen. Calcium giữ oxygen rất chặt nên CO không lấy ra được.' },
    { k: 'dung', text: 'Ca là kim loại hoạt động mạnh, giữ oxygen chặt nên CO không lấy được. Nhiệt luyện chỉ dùng cho oxide của kim loại hoạt động trung bình và yếu như Fe, Cu.', dung: true },
  ],
};

function man(sid, fields, giu, trials) {
  return { sid, ...fields, range: {}, giu, luot: trials.map(([ten, step, dat]) => ({ ten, step, dat: { ...giu, ...dat } })) };
}
export const tienHanh = [
  man('1.0', { n: 'Chất khử nào lấy được Fe?', steps: [1], cot: ['khu', 'day', 'khi'], so: 'day', kq: 'CO và H₂ đều khử được', hoi: [k1] },
    { oxit: 'Fe2O3' }, [['than cốc (CO)', 1, { khu: 'CO' }], ['H₂', 1, { khu: 'H2' }], ['chỉ gió nóng', 1, { khu: 'none' }]]),
  man('1.1', { n: 'Oxide nào bị CO khử?', steps: [2], cot: ['oxit', 'day', 'khi'], so: 'day', kq: 'CaO không bị khử', hoi: [o1] },
    { khu: 'CO' }, [['Fe₂O₃', 2, { oxit: 'Fe2O3' }], ['CuO', 2, { oxit: 'CuO' }], ['CaO', 2, { oxit: 'CaO' }]]),
];

export const phanBaiHoc = () => [
  { name: 'Đặt vấn đề', sub: 'lò cao luyện gang', kind: 'rieng', sum: 'Quặng sắt và than cốc nạp từ đỉnh lò, gió nóng thổi vào ở mắt gió, gang và xỉ tháo ra ở đáy lò.',
    scenes: [{ n: 'Xem lò cao', steps: [0], kq: 'đã xem' }] },
  { name: 'Tiến hành thí nghiệm', sub: 'thử ngay trên lò cao', kind: 'rieng', sum: 'CO (từ than cốc) và H₂ đều lấy được oxygen của Fe₂O₃ và CuO: đáy lò có kim loại. Không lấy được oxygen của CaO: CaO chỉ đi vào xỉ. Chỉ thổi gió nóng, không có chất khử, thì oxide còn nguyên.',
    scenes: tienHanh },
  { name: 'Giải thích', sub: 'vì sao lại như vậy', kind: 'rieng', sum: 'Nhiệt luyện tách kim loại hoạt động trung bình và yếu ra khỏi oxide bằng C, CO, H₂ ở nhiệt độ cao. Kim loại hoạt động mạnh như Ca, Al giữ oxygen quá chặt nên không dùng được cách này.',
    scenes: [
      { n: 'Ai giữ oxygen chặt hơn', id: 'giu-oxygen', kq: 'Ca giữ chặt nhất', giai: { hinh: 'chart', buoc: 2,
        q: 'Vì sao CO lấy được oxygen của Fe₂O₃, CuO mà không lấy được của CaO?',
        doc: ['Chất khử chỉ lấy được oxygen khi nó giữ oxygen chặt hơn kim loại trong oxide. CO thành CO₂, H₂ thành H₂O.',
          'Fe và Cu là kim loại hoạt động trung bình và yếu: chúng giữ oxygen không chặt bằng CO, H₂ ở nhiệt độ cao, nên oxide của chúng bị khử.',
          'Ca là kim loại hoạt động mạnh: nó giữ oxygen chặt hơn CO, H₂, nên CaO không đổi. Vì vậy nhiệt luyện chỉ dùng cho oxide của kim loại hoạt động trung bình và yếu.'],
        luu: 'Bảng kết quả hai màn thí nghiệm nằm ở tab Số liệu. Lời giải thích viết theo nội dung chuẩn của bài nhiệt luyện; chưa đối chiếu câu chữ SGK trang 94–98.' } }] },
  { name: 'Vận dụng', sub: 'lò cao luyện gang', kind: 'rieng', sum: 'Lò cao là nhiệt luyện ở quy mô nhà máy: than cốc cháy tạo CO, CO khử quặng sắt; sắt hoà tan carbon thành gang chảy xuống đáy, xỉ nhẹ nổi trên gang.',
    scenes: [{ n: 'Vận hành lò cao', steps: [3], kq: 'gang ở đáy, dưới xỉ' }] },
];
