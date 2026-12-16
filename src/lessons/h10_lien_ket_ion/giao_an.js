// GIÁO ÁN CHEM10-02 theo LOGIC_FINAL_MO_HINH_HAT mục 9 (bài mốc dạng mô hình hạt). Bản dựng thử 11/12/2026.
// Khung MIX: Đặt vấn đề → Tiến hành (lưới 5 màn, kind 'rieng') → Giải thích → Vận dụng. Bỏ Thiết lập (bài không cần bày đồ).
// Sửa 11/12 (chủ duyệt ảnh cầu–que): tinh thể là ô mạng 3×3×3 (27 ion) kiểu cầu–que, bấm "Đặc khít" xem cầu theo bán kính thật; bóc lớp nhấc từng lớp.
export const meta = {
  id: 'h10_lien_ket_ion', title: 'Liên kết ion · Tinh thể NaCl', grade: 'Hoá 10', layout: 'full',
  book: { code: 'CHEM10-02', series: 'Kết nối tri thức', chapter: 3, chapterTitle: 'Liên kết hoá học', lesson: 11, lessonTitle: 'Liên kết ion', pages: '51–54' },
  mainQuestion: 'Vì sao khi cùng được đun nóng, sáp nến chảy trước hạt muối Bạc Liêu?',
  chain: [['Δχ', 'loại liên kết'], ['Hạt', 'mạng ion · phân tử'], ['Lực giữ hạt', 'nhiệt độ nóng chảy']],
};
export const steps = [
  { short: 'Muối và nến dưới nắng', q: 'Đồng muối và cây nến cùng phơi nắng 40 °C. Bên trong hai vật có những hạt gì?', goal: 'Phóng to hạt muối, rồi phóng to sáp nến.', link: 1 },
  { short: 'Na–Cl', q: 'Kéo Na lại gần Cl: electron chuyển hẳn hay góp chung?', goal: 'Đoán loại liên kết, kéo Na lại gần Cl, rồi kiểm tra dự đoán.', link: 0 },
  { short: 'C–H', q: 'Kéo H lại gần C: cặp electron nằm ở đâu?', goal: 'Đoán loại liên kết, kéo H lại gần C, rồi kiểm tra dự đoán.', link: 0 },
  { short: 'O–H', q: 'Kéo H lại gần O: cặp electron lệch về phía nào?', goal: 'Đoán loại liên kết, kéo H lại gần O, rồi kiểm tra dự đoán.', link: 0 },
  { short: 'Tinh thể NaCl', q: 'Trong tinh thể NaCl, mỗi Na⁺ có bao nhiêu Cl⁻ sát bên?', goal: 'Xếp khối 3 ion mỗi cạnh, nhấc từng lớp hoặc cắt khối, đếm các Cl⁻ sát Na⁺ tâm.', link: 1 },
  { short: 'Nước và methane', q: 'Nâng nhiệt độ, cụm H₂O hay cụm CH₄ tách trước?', goal: 'Đổi nhiệt độ hai cụm phân tử, tìm mức mà một cụm tách còn cụm kia giữ.', link: [1, 2] },
  { short: 'Mưa trái mùa', q: 'Nước mưa làm gì với mặt tinh thể muối?', goal: 'Thả phân tử H₂O vào mặt tinh thể, rồi trả lời ba câu bậc thang.', link: 2 },
];
const tn = (i, n, kq, sub) => ({ n, steps: [i], kq, sub });
export const MIX = {
  parts: [
    { name: 'Đặt vấn đề', sub: 'soi muối và nến', kind: 'rieng', scenes: [tn(0, 'Muối và nến dưới nắng', 'đã soi hai vật')] },
    { name: 'Tiến hành thí nghiệm', sub: 'ba cặp, tinh thể, hai cụm', kind: 'rieng', sum: 'Na–Cl có Δχ ≥ 1,7: electron chuyển hẳn, thành Na⁺ và Cl⁻ xếp xen kẽ, mỗi ion trong lòng tinh thể có 6 ion trái dấu gần nhất. C–H có Δχ < 0,4: góp chung gần giữa. O–H phân cực: H₂O hút nhau bằng liên kết hydrogen.',
      scenes: [tn(1, 'Na–Cl', 'đã phân loại', 'đoán rồi kéo'), tn(2, 'C–H', 'đã phân loại', 'đoán rồi kéo'), tn(3, 'O–H', 'đã phân loại', 'đoán rồi kéo'), tn(4, 'Tinh thể NaCl', 'đã đếm lân cận', 'xếp, bóc, đếm'), tn(5, 'Nước và methane', 'đã so hai cụm', 'nâng nhiệt độ')] },
    { name: 'Giải thích', sub: 'lực giữ hạt', kind: 'rieng', scenes: [{ n: 'Lực giữ hạt', id: 'luc-giu', giai: { hinh: 'mo_hinh', buoc: 4,
      q: 'Vì sao NaCl nóng chảy ở 801 °C, còn nến chỉ ở 46–68 °C?',
      doc: ['Trong muối, mỗi Na⁺ bị các Cl⁻ sát bên (số em đã đếm ở màn Tinh thể NaCl) hút từ mọi phía, mỗi Cl⁻ cũng vậy. Cần nhiều năng lượng để phá vỡ trật tự của mạng. Khi nóng chảy, các ion di chuyển được và vẫn hút nhau.',
        'Trong sáp nến, các phân tử paraffin hút nhau bằng tương tác van der Waals yếu. Ở 40 °C, sáp vẫn rắn. Khi nhiệt độ sáp đạt khoảng 46–68 °C, các mạch trượt qua nhau và sáp nóng chảy.',
        'Lực giữ hạt: liên kết ion trong mạng ≫ tương tác van der Waals giữa các mạch paraffin.'],
      luu: 'Mô hình bên phải là mạch paraffin rút gọn 6 C (sơ đồ minh hoạ); paraffin thật dài hơn.' } }] },
    { name: 'Vận dụng', sub: 'mưa trái mùa', kind: 'rieng', scenes: [tn(6, 'Mưa trái mùa', 'đã trả lời ba câu')] },
  ],
  tongKet: 'Muối là mạng ion Na⁺, Cl⁻: lực hút giữa các ion rất mạnh nên muối chỉ nóng chảy ở 801 °C, nắng 40 °C không làm muối chảy. Nến là các phân tử paraffin không phân cực, chỉ hút nhau yếu nên chảy ở 46–68 °C. Nước phân cực kéo được ion ra khỏi mạng, vì vậy mưa làm tan muối.',
  tu: [['Δχ', 'Hiệu độ âm điện của hai nguyên tử, Δχ = |χA − χB|, thang Pauling.'], ['Liên kết ion', 'Lực hút tĩnh điện giữa các ion trái dấu. Trong bài này, Δχ ≥ 1,7 là dấu hiệu dự đoán liên kết ion.'],
    ['Cộng hoá trị', 'Hai nguyên tử góp chung cặp electron. Δχ < 0,4: không phân cực; 0,4 ≤ Δχ < 1,7: phân cực.'], ['Liên kết hydrogen', 'Trong nước, H liên kết với O của một phân tử bị hút bởi cặp electron riêng của O ở phân tử bên cạnh.'],
    ['van der Waals', 'Lực hút yếu giữa các phân tử nằm gần nhau.'], ['Mạng tinh thể', 'Cách các hạt xếp đều đặn lặp lại trong chất rắn.']],
};

/* NĂM KHOẢNH KHẮC VẬT THAO TÁC (LOGIC_FINAL_MO_HINH_HAT mục 4.8, bảng mục 9; chủ 12/12 "Làm cả 5"). Mỗi khoảnh khắc là việc của màn:
   đoán trước (q, chon) → làm động tác thật (lam) → kiểm tra dự đoán (chot, có nguồn). Hiện tượng hạt chạy từ cùng dữ liệu hạt (khoanh_khac.js), không video dựng sẵn.
   man: chỉ số bước (0 Đặt vấn đề, 6 Vận dụng) hoặc 'giai' (màn Giải thích "Lực giữ hạt"). Số chỉ lấy ở facts.md */
export const KHOANH = {
  K1: { vat: 'hạt muối', man: 0, q: 'Bên trong một hạt muối có gì?', lam: 'Phóng to hạt muối',
    chon: [{ k: 'mang', text: 'Các ion Na⁺, Cl⁻ xếp đều thành mạng', dung: true }, { k: 'phan_tu', text: 'Các phân tử NaCl rời nhau' }, { k: 'lien', text: 'Một khối liền, không có hạt nào' }],
    chot: 'Hạt muối là mạng ion: Na⁺ và Cl⁻ xếp xen kẽ, lặp lại đều theo ba hướng; mặt hạt muối là các bậc lập phương của chính mạng đó.', nguon: 'khoa_hoc' },
  K2: { vat: 'đèn sưởi', man: 0, q: 'Đun muối và nến cùng lúc: vật nào chảy trước?', lam: 'Kéo nhiệt độ đèn sưởi lên 68 °C, rồi 801 °C',
    chon: [{ k: 'nen', text: 'Nến chảy trước', dung: true }, { k: 'muoi', text: 'Muối chảy trước' }, { k: 'cung', text: 'Chảy cùng lúc' }],
    chot: 'Nến chảy ở 46–68 °C: các mạch paraffin chỉ hút nhau yếu nên tách khỏi nhau. Mạng ion chỉ rung mạnh dần, giữ khối tới 801 °C.', nguon: 'stemlabs (số) · khoa_hoc (hình hạt)' },
  K3: { vat: 'búa', man: 'giai', q: 'Gõ búa vào hạt muối, rồi vào nến: vật nào vỡ vụn?', lam: 'Gõ búa vào muối, rồi gõ vào nến',
    chon: [{ k: 'muoi', text: 'Muối vỡ, nến chỉ bẹp', dung: true }, { k: 'nen', text: 'Nến vỡ, muối chỉ bẹp' }, { k: 'ca_hai', text: 'Cả hai chỉ bẹp' }],
    chot: 'Một lớp ion trượt nửa ô: Na⁺ đối Na⁺, Cl⁻ đối Cl⁻, các ion cùng dấu đẩy nhau nên muối vỡ dọc mặt. Nến chỉ bẹp: các mạch trượt lên nhau mà không đẩy nhau.', nguon: 'khoa_hoc (chờ đối chiếu sách Hoá 10)' },
  K4: { vat: 'pin + bóng đèn', man: 'giai', q: 'Nối pin và bóng đèn: đèn sáng khi hai cực nhúng vào đâu?', lam: 'Nối dây vào muối rắn, rồi vào nước muối',
    chon: [{ k: 'dd', text: 'Nước muối', dung: true }, { k: 'ran', text: 'Muối rắn' }, { k: 'ca_hai', text: 'Cả hai' }],
    chot: 'Muối rắn: ion dao động quanh nút mạng, đèn tắt. Nước muối: ion chạy được, Na⁺ về cực âm, Cl⁻ về cực dương, đèn sáng.', nguon: 'khoa_hoc (chờ đối chiếu sách Hoá 10)' },
  K5: { vat: 'cốc nước', man: 6, q: 'Đổ hạt muối vào cốc nước: ion nào bị nước kéo ra trước?', lam: 'Kéo hạt muối đổ vào cốc nước',
    chon: [{ k: 'goc', text: 'Ion ở góc khối', dung: true }, { k: 'tam', text: 'Ion ở tâm khối' }, { k: 'cung', text: 'Mọi ion cùng lúc' }],
    chot: 'Đầu O (δ⁻) của H₂O quay về Na⁺, đầu H (δ⁺) quay về Cl⁻. Trong mô hình này, ion ở góc có ít ion trái dấu kề bên hơn ion ở tâm nên được tách trước.', nguon: 'khoa_hoc' },
};
/* ④ DÒNG KẾT LUẬN của từng màn (LOGIC_FINAL mục 4.7): chỉ hiện khi xong việc của màn (L5). Số chỉ lấy ở facts.md */
export const KET_LUAN = {
  0: { s: 'Muối là mạng ion Na⁺ Cl⁻ giữ khối tới 801 °C; nến là các mạch paraffin rời, chảy ở 46–68 °C.', nguon: 'stemlabs · khoa_hoc' },
  1: { s: 'Na–Cl: Δχ ≥ 1,7, electron chuyển hẳn, tạo Na⁺ và Cl⁻: liên kết ion.', nguon: 'stemlabs' },
  2: { s: 'C–H: Δχ < 0,4, cặp electron góp chung gần giữa: cộng hoá trị không phân cực.', nguon: 'stemlabs' },
  3: { s: 'O–H: 0,4 ≤ Δχ < 1,7, cặp electron lệch về O: cộng hoá trị phân cực.', nguon: 'stemlabs' },
  4: { s: 'Trong lòng tinh thể NaCl, các ion trái dấu xếp xen kẽ dọc theo ba trục.', nguon: 'khoa_hoc' },
  5: { s: 'Liên kết hydrogen giữ các phân tử H₂O với nhau; CH₄ không có nên tách trước.', nguon: 'khoa_hoc' },
  6: { s: 'H₂O phân cực kéo ion góc khối ra trước, nên mưa làm tan muối; diêm dân che phủ, thu hoạch sớm.', nguon: 'stemlabs · khoa_hoc' },
  giai: { s: 'Lực giữ hạt: liên kết ion trong mạng ≫ tương tác van der Waals giữa các mạch paraffin.', nguon: 'stemlabs · khoa_hoc' },
};
