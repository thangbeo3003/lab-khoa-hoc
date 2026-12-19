// CHEM12-57 · Ôn tập chương 6 (Hoá 12 KNTT bài 23, tr. 106–107): dãy hoạt động và tách kim loại.
// Khuôn K1, chế độ đoán rồi kiểm (kieu 'ro', DEFINE_ON_TAP OT3, L7). Đề theo stemlabs (CSV dòng CHEM12-57): cho kim loại vào dung dịch muối hoặc acid, đoán có phản ứng không,
// rồi chạy kiểm; chọn cách tách (nhiệt luyện, thuỷ luyện, điện phân) cho Al, Fe, Cu. "Có phản ứng" do máy Lab 2 tính theo dãy hoạt động (metal rule, bài gốc 12-35).
// Cách tách: sach (Hoá 12 KNTT chương 6) và tóm tắt bài gốc 12-38 nhiệt luyện (giao_an SUMMARY: Fe, Cu tách được bằng nhiệt luyện; Ca, Al thì không).
import { LESSONS } from '../../catalog/hoa.js';

const book = LESSONS.find((o) => o.code === 'CHEM12-57');
const ca = (mau, thuoc) => ({ mau, thuoc });
export const DE = {
  id: 'CHEM12-57-on-tap',
  kieu: 'ro',
  title: 'Ôn tập chương 6: dãy hoạt động và tách kim loại',
  grade: 'Hoá 12',
  book: { ...book, series: 'Kết nối tri thức' },
  question: 'Kim loại nào đẩy được kim loại khác ra khỏi dung dịch muối, kim loại nào tan trong acid? Từ đó, nên tách Al, Fe, Cu khỏi quặng bằng cách nào?',
  chain: [['Đoán trước', 'có phản ứng không'], ['Làm thật', 'thả mẩu kim loại'], ['Chọn cách tách', 'Al, Fe, Cu'], ['Sát hạch', '4 ca mới, làm một lần']],
  disclaimer: 'Bản dựng thử, chưa có giáo viên duyệt. Thể tích, cỡ mẩu kim loại do bài tự đặt; màu trên màn hình là minh hoạ. Acid gây bỏng; CO trong nhiệt luyện rất độc, chỉ mô phỏng.',
  mau: ['CuSO4', 'FeSO4', 'AgNO3', 'HCl', 'ZnSO4'],
  thuoc: ['Zn', 'Fe', 'Cu', 'Ag', 'Mg'],
  hoi: ['pu'],
  nhanOng: { CuSO4: 'CuSO₄', FeSO4: 'FeSO₄', AgNO3: 'AgNO₃', HCl: 'HCl', ZnSO4: 'ZnSO₄' },
  tachCach: {
    nhiet: 'Nhiệt luyện: C, CO, H₂ khử oxide ở nhiệt độ cao',
    thuy: 'Thuỷ luyện: kim loại mạnh hơn đẩy kim loại khỏi dung dịch muối',
    dpnc: 'Điện phân nóng chảy hợp chất của kim loại',
  },
  tach: {
    Al: { dung: ['dpnc'], goi: 'Al đứng gần đầu dãy hoạt động, giữ oxygen rất chặt trong Al₂O₃.', vi: 'Al hoạt động mạnh: C, CO không lấy được oxygen của Al₂O₃, cũng không kim loại thường dùng nào đẩy được Al khỏi muối. Chỉ điện phân Al₂O₃ nóng chảy mới tách được Al.' },
    Fe: { dung: ['nhiet'], goi: 'Fe đứng giữa dãy hoạt động; quặng sắt là oxide.', vi: 'Fe hoạt động trung bình: trong lò cao, CO khử quặng sắt thành sắt (nhiệt luyện, bài 12-38).' },
    Cu: { dung: ['nhiet', 'thuy'], goi: 'Cu đứng sau H trong dãy hoạt động.', vi: 'Cu hoạt động yếu: CO, H₂ khử được CuO (nhiệt luyện); Zn, Fe đẩy được Cu khỏi dung dịch CuSO₄ (thuỷ luyện, chính ca Zn + CuSO₄ ở trên).' },
  },
  dat: {
    sub: 'đoán trước',
    q: 'Thả một mẩu Zn vào dung dịch CuSO₄ màu xanh. Điều gì xảy ra?',
    vi: 'Phần Tiến hành có 6 ca trên bàn và 3 thẻ chọn cách tách. Mỗi ca em đoán trước rồi mới làm.',
    hoi: 'Em nghĩ điều gì xảy ra?',
    chon: ['Cu màu đỏ bám lên mẩu Zn', 'Zn bám lên đáy ống', 'Không có gì xảy ra'],
    goal: 'Chọn một ý ở bảng bên phải.',
    sum: 'Kim loại đứng trước đẩy kim loại đứng sau ra khỏi dung dịch muối.',
  },
  loai: {
    short: 'Đoán rồi kiểm 9 ca', sub: 'đoán, làm, chọn cách tách',
    q: 'Mỗi ca: đoán có phản ứng không rồi thả mẩu kim loại để kiểm. Ba thẻ cuối: chọn cách tách Al, Fe, Cu.',
    vi: 'Chọn ca ở mục Các ca, chọn lời đoán. Rót 2 mL dung dịch vào ống trống, thả một mẩu kim loại. Thẻ tách kim loại bấm Kiểm.',
    goal: 'Kiểm đủ 9 ca.',
    luong: { mL: 2, giot: 10 }, // bai_tu_dat; kim loại: một mẩu (Lab 2 PIECE)
    ca: [ca('CuSO4', 'Zn'), ca('CuSO4', 'Ag'), ca('FeSO4', 'Cu'), ca('AgNO3', 'Cu'), ca('HCl', 'Fe'), ca('HCl', 'Cu'), { kim: 'Al' }, { kim: 'Fe' }, { kim: 'Cu' }],
    ketLuan: 'Theo dãy hoạt động Mg, Zn, Fe, (H), Cu, Ag: kim loại đứng trước đẩy được kim loại đứng sau khỏi dung dịch muối; kim loại đứng trước H tan trong HCl. Kim loại càng mạnh càng khó tách: Al phải điện phân nóng chảy, Fe nhiệt luyện, Cu nhiệt luyện hoặc thuỷ luyện.',
    sum: 'Một dãy hoạt động giải thích cả phản ứng kim loại – muối và cách tách kim loại.',
  },
  giai: {
    n: 'Dãy hoạt động quyết định chiều electron',
    ca: [ca('CuSO4', 'Zn'), ca('CuSO4', 'Ag'), ca('AgNO3', 'Cu'), ca('HCl', 'Fe'), ca('HCl', 'Cu')],
    nhan: ['Zn/Cu', 'Ag/Cu', 'Cu/Ag', 'Fe/H', 'Cu/H'], // nhãn ống ngắn: kim loại / ion trong dung dịch
    soi: 0,
    q: 'Vì sao Zn đẩy được Cu khỏi CuSO₄, còn Ag thì không?',
    doc: [
      'Zn + Cu²⁺ → Zn²⁺ + Cu: Zn nhường 2 electron cho Cu²⁺. Zn đứng trước Cu trong dãy hoạt động nên dễ nhường electron hơn Cu.',
      'Ag đứng sau Cu: Ag giữ electron chặt hơn nên không nhường cho Cu²⁺, ống không đổi. Ngược lại Cu đẩy được Ag khỏi AgNO₃.',
      'Kim loại đứng trước H (Fe, Zn, Mg) nhường electron cho H⁺ của acid, giải phóng H₂; Cu, Ag đứng sau H nên không tan trong HCl.',
      'Kim loại càng dễ nhường electron thì ion của nó càng khó nhận lại electron, nên càng khó tách khỏi hợp chất: Al phải điện phân nóng chảy, còn Fe, Cu khử được bằng CO (nhiệt luyện, bài 12-38).',
    ],
    luu: 'Trên giá: A Zn + CuSO₄, B Ag + CuSO₄, C Cu + AgNO₃, D Fe + HCl, E Cu + HCl. Kính soi ống A (Zn + Cu²⁺): chấm cam là electron chuyển. Chạm ống khác để soi.',
  },
  sat: {
    short: 'Sát hạch', sub: '4 ca mới, làm một lần',
    q: '4 ca chưa làm ở phần trước. Đoán có phản ứng không rồi làm, mỗi ca một lần.',
    vi: 'Lượng khác: 1,5 mL dung dịch. Đạt khi khớp từ 80% số câu đoán. Chưa đạt thì làm đề mới.',
    goal: 'Khớp từ 80% số câu đoán.',
    luong: { mL: 1.5, giot: 8 }, // bai_tu_dat, khác bước luyện (CH6)
    ca: [ca('CuSO4', 'Fe'), ca('ZnSO4', 'Fe'), ca('FeSO4', 'Zn'), ca('FeSO4', 'Mg'), ca('HCl', 'Ag'), ca('AgNO3', 'Fe'), ca('HCl', 'Zn')],
    so: 4,
    ketLuan: 'Đoán đúng các cặp chưa từng làm nhờ vị trí trong dãy hoạt động.',
    sum: 'Dùng dãy hoạt động để đoán phản ứng của các cặp mới.',
  },
  tongKet: 'Dãy hoạt động Mg, Zn, Fe, (H), Cu, Ag: kim loại đứng trước đẩy kim loại đứng sau khỏi dung dịch muối, kim loại đứng trước H tan trong HCl giải phóng H₂. Tách kim loại: Al điện phân nóng chảy; Fe nhiệt luyện (lò cao); Cu nhiệt luyện hoặc thuỷ luyện.',
  tu: [
    ['Dãy hoạt động', 'Thứ tự kim loại theo khả năng nhường electron, mạnh đứng trước.'],
    ['Thuỷ luyện', 'Dùng kim loại mạnh hơn đẩy kim loại cần tách khỏi dung dịch muối của nó.'],
  ],
};
