// Giáo án bài CHEM11-03: Tính háo nước và tính oxi hoá của H₂SO₄ đặc (kèm nhận biết SO₄²⁻).
// Khai meta, steps, MIX và 5 bàn thí nghiệm (pha, duong, cu, so4, sat) chạy chung cho cả 2D và 3D.
// Món chuẩn (KE, SINK, WASH, WASTE, rinse, giaOng, hole) import từ kit/khuon_ban.js; mọi con số lấy từ model.js.

import { fmt } from '../../shell/shell.js';
import { KE, SINK, WASH, WASTE, rinse, giaOng, hole } from '../../kit/khuon_ban.js';
import {
  DROP_ML, CAP_COC, CAP_COC_DUONG, V_NUOC_PHA, V_ACID_PHA, V_NUOC_SAI, T_REF, T_SOI_NUOC, T_MAT_SAI,
  WINDOW_PHA, WINDOW_PHA_SAI, SPEED_PHA_DUNG, SPEED_PHA_SAI, DUR_KHUAY,
  WASTE_ML_PHA, WASTE_ML,
  M_DUONG_G, V_ACID_DUONG, WINDOW_DUONG, SPEED_DUONG,
  GIOT_ACID_CU, M_CU_G, NHIET_CU_BAT_BUOC, NHIET_CU_CAO, WINDOW_CU, SPEED_CU,
  V_MAU_SO4, C_MAU_SO4, GIOT_BA_SO4, C_BACL2, GIOT_HCL_SO4, WINDOW_TUA,
  V_MAU_SAT, C_MAU_SAT, GIOT_QUY_SAT, GIOT_BA_SAT,
  CONG_THUC, NHAN_SAT, MAU, HIEN_THI, EQ, CH4_LOI,
  phaLoang, thanHoa, dongAcid, thuSulfate,
  xao, nextSeed, seedPhien, kiemNhan, thuMauAn,
} from './model.js';

export {
  T_REF, T_SOI_NUOC, WINDOW_PHA, WINDOW_PHA_SAI, WINDOW_DUONG, WINDOW_CU,
  NHIET_CU_BAT_BUOC, NHIET_CU_CAO, CONG_THUC, HIEN_THI, EQ, CH4_LOI,
  xao, nextSeed, seedPhien, kiemNhan, thuMauAn,
};

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const setT = (B, t, last = false) => {
  const now = performance.now();
  if (!last && B._tAt && now - B._tAt < HIEN_THI.nhipDongHoMs) return;
  B._tAt = now;
  B.clock(t);
};

const RINSE_PHA = rinse(WASTE_ML_PHA);
const RINSE = rinse(WASTE_ML);
const HOOD_SPEC = { id: 'hood', kind: 'hood', at: [0, -0.55], opts: { w: 8.0, d: 3.3, h: 4.7 }, tag: 'Tủ hút · quạt tắt', lop: 'sau' };
const TIMER_SAY = 'Đồng hồ tự chạy khi thí nghiệm bắt đầu.';
const CANH_BAO_PHA_SAI = `Cảnh báo: Đổ nước vào H₂SO₄ 98 % làm lớp mặt vọt ${fmt(T_MAT_SAI, 1)} °C (> ${fmt(T_SOI_NUOC, 0)} °C), sôi bùng và bắn acid gây bỏng nặng!\nSơ cứu: Rửa ngay bằng nhiều nước lạnh chảy liên tục, sau đó trung hoà bằng dung dịch NaHCO₃ loãng.`;

// Bật/tắt nhóm việc theo lựa chọn trên từng bàn (đồng bộ cho cả init và apply)
function syncPha(B) {
  const sai = B.level.thuTu === 'sai';
  ['rotNuocDung', 'rotThemRef', 'rotAcidDung', 'khuayDung'].forEach((id) => (sai ? B.off.add(id) : B.off.delete(id)));
  if (sai) B.off.delete('doNuocSai');
  else B.off.add('doNuocSai');
  if (B.vessel.cRef && B.vessel.cExp) {
    B.vessel.cRef.setFill(0);
    B.vessel.cExp.spatter(0);
    B.vessel.cExp.bubbles = 0;
    if (sai) {
      B.vessel.cExp.setFill(B.vessel.cExp.fillOf(V_ACID_PHA));
      B.vessel.cExp.tint(MAU.nuoc, 0.28, { opacity: 0.55 });
    } else {
      B.vessel.cExp.setFill(0);
      B.vessel.cExp.tint(MAU.nuoc, 0);
    }
  }
}

function syncDuong(B) {
  const is70 = B.level.conc === 70;
  if (is70) { B.off.add('go98'); B.off.delete('go70'); }
  else { B.off.delete('go98'); B.off.add('go70'); }
}

function syncCu(B) {
  const is10 = B.level.conc === 10;
  if (is10) { B.off.add('nhoA98'); B.off.delete('nhoA10'); }
  else { B.off.delete('nhoA98'); B.off.add('nhoA10'); }
}

// Vẽ màu dung dịch và kết tủa cho 3 ống Sát hạch đúng từng ống (CD10)
export function veSat(B) {
  const D = B.data;
  if (!D || !D.seed) return;
  const map = xao(D.seed);
  [['X', 'tX'], ['Y', 'tY'], ['Z', 'tZ']].forEach(([ky, id]) => {
    const v = B.vessel[id];
    if (!v) return;
    const kq = thuMauAn(map[ky], !!D.daQuy, !!D.daBa);
    v.mL(kq.vTongMl);
    if (D.daQuy) v.look(kq.mauHex, 0.72);
    else v.tint(MAU.nuoc, 0);
    v.ppt(kq.coTua ? 0.58 : 0, MAU.tuaTrang);
  });
}

function chamBoSat(B) {
  const D = B.data;
  if (!D || !D.gan) return;
  if (!D.gan.X || !D.gan.Y || !D.gan.Z) return;
  if (kiemNhan(D.gan, D.seed)) {
    D.examOk = true;
    D.examSai = false;
    B.say('Đạt! Đã xác định chính xác cả ba dung dịch X, Y, Z.');
  } else {
    D.examSai = true;
    D.examOk = false;
    B.say(CH4_LOI);
  }
}

function taoViecGanSat(ky) {
  const varName = 'n' + ky;
  return {
    id: varName,
    role: 'choose',
    var: varName,
    group: 'nhan',
    optional: true,
    repeat: true,
    free: true,
    needs: ['nhoBa'],
    verb: 'none',
    label: `Gán nhãn ống ${ky}`,
    options: NHAN_SAT.map((v) => ({
      v,
      label: CONG_THUC[v],
      off: (B) => !!(B.data && (B.data.examSai || B.data.examOk)),
    })),
    guard(B) {
      if (!B.data || !B.data.daBa) return 'Cần nhỏ đủ quỳ tím và BaCl₂ vào ba ống trước khi gán nhãn.';
      if (B.data.examSai) return CH4_LOI;
      if (B.data.examOk) return 'Lượt này đã đạt. Bấm Làm lại nếu muốn thử đề mới.';
      return null;
    },
    apply(B, o) {
      B.data.gan = B.data.gan || {};
      B.data.gan[ky] = o.v;
      chamBoSat(B);
    },
  };
}

export const meta = {
  id: 'h11_h2so4_dac',
  grade: 'Hoá 11',
  book: {
    code: 'CHEM11-03',
    series: 'Kết nối tri thức',
    chapter: 2,
    chapterTitle: 'Nitrogen – sulfur',
    lesson: 8,
    lessonTitle: 'Sulfuric acid và muối sulfate',
    pages: '51; 53',
  },
  title: 'H₂SO₄ đặc: pha loãng an toàn, tính háo nước, oxi hoá mạnh và nhận biết SO₄²⁻',
  equation: 'C₁₂H₂₂O₁₁ → 12C + 11H₂O · Cu + 2H₂SO₄(đặc, nóng) → CuSO₄ + SO₂↑ + 2H₂O · Ba²⁺ + SO₄²⁻ → BaSO₄↓',
  layout: 'full',
  chain: [
    ['Pha loãng', 'rót chậm acid vào nước'],
    ['Háo nước', 'đường mía hoá cột than đen'],
    ['Oxi hoá mạnh', 'Cu tan, xanh lam, sinh SO₂'],
    ['Nhận biết SO₄²⁻', 'BaSO₄↓ trắng không tan trong HCl'],
  ],
  mainQuestion: 'H₂SO₄ đặc khác H₂SO₄ loãng thế nào khi gặp nước, gặp đường và gặp Cu, và nhận biết ion SO₄²⁻ bằng cách nào?',
  disclaimer: 'Bản dựng thử, chưa có giáo viên duyệt. Nội dung theo bài 8 Hoá 11 Kết nối tri thức (lấy qua mô tả và tài liệu của dự án, chưa đối chiếu sách in). Lượng chất, nồng độ một số dung dịch, tốc độ phồng cột than và thời gian phản ứng (đã tua nhanh) là số do bài tự đặt để minh hoạ chiều hướng. Nhiệt pha loãng dùng ΔH_dil = −96 kJ/mol: mô hình coi như pha loãng vô hạn, số đo thật thấp hơn. Lượt "Mô phỏng SAI: nước vào acid" chỉ là mô phỏng cảnh báo rủi ro trên máy, tuyệt đối không làm ngoài đời.',
  tu: [
    ['Nhiệt pha loãng H₂SO₄', 'Khi hoà tan H₂SO₄ đặc vào nước, quá trình hydrate hoá toả nhiệt lượng rất lớn (ΔH_dil ≈ −96 kJ/mol; mô hình coi như pha loãng vô hạn, số đo thật thấp hơn). Vì H₂SO₄ đặc nặng hơn nước (1,84 so với 1,00 g/mL), rót chậm acid vào nước giúp acid chìm xuống và nhiệt tản đều trong cả khối nước.'],
    ['Tính háo nước', 'Khả năng hút mạnh nước và chiếm nguyên tố H, O (theo tỉ lệ nước H₂O) của H₂SO₄ đặc từ nhiều hợp chất hữu cơ như đường mía C₁₂H₂₂O₁₁, biến đường thành than đen C.'],
    ['Tính oxi hoá mạnh', 'Trong H₂SO₄ đặc nóng, lưu huỳnh ở số oxi hoá cao nhất (+6) dễ nhận electron nên oxi hoá được hầu hết kim loại (trừ Au, Pt), kể cả kim loại đứng sau H như Cu, và một số phi kim như C, thường sinh khí SO₂ (+4).'],
    ['Ion sulfate (SO₄²⁻)', 'Anion có trong dung dịch H₂SO₄ và các muối sulfate tan như Na₂SO₄; kết hợp với ion Ba²⁺ tạo kết tủa trắng mịn BaSO₄ không tan trong nước và không tan trong acid mạnh như HCl.'],
  ],
};

export const steps = [
  {
    short: 'Xem cả phòng',
    bench: null,
    link: [0, 1, 2, 3],
    q: 'Cùng là H₂SO₄, acid đặc và acid loãng tác dụng với nước, với đường và với Cu có giống nhau không?',
    todo: 'Kéo để xoay nhìn quanh phòng, hoặc chạm vào một bàn để tới gần.',
  },
  {
    short: 'Pha loãng acid',
    bench: 'pha',
    link: 0,
    q: 'Khi pha loãng H₂SO₄ 98 %, vì sao phải rót chậm acid vào nước và điều gì xảy ra nếu đổ ngược nước vào acid?',
    todo: 'Chạy lượt 1 ở chế độ Acid vào nước (đúng): rót 50 mL H₂O vào hai cốc, thêm 5 mL H₂O vào cốc đối chứng, rót chậm 5 mL H₂SO₄ 98 % vào cốc thí nghiệm rồi khuấy đều. Sau đó bấm Làm lại, chọn Mô phỏng SAI: nước vào acid rồi bấm Mô phỏng SAI: rót nước vào H₂SO₄ 98 % để xem cảnh báo hậu quả.',
  },
  {
    short: 'Than hoá đường',
    bench: 'duong',
    link: 1,
    q: 'Rót H₂SO₄ 98 % vào đường saccharose C₁₂H₂₂O₁₁ khác gì với rót H₂SO₄ 10 %?',
    todo: 'Giữ mức H₂SO₄ 98 % (đặc), bật quạt tủ hút, rót 10 mL H₂SO₄ 10 % vào cốc đối chứng rồi rót 10 mL H₂SO₄ 98 % vào cốc thí nghiệm và quan sát 120 s. Có thể Làm lại và thử thêm H₂SO₄ 70 %.',
  },
  {
    short: 'Cu + acid đặc nóng',
    bench: 'cu',
    link: 2,
    q: 'Đồng Cu có phản ứng với H₂SO₄ đặc khi không đun nóng, và với H₂SO₄ loãng khi đun nóng không?',
    todo: 'Lượt 1: giữ H₂SO₄ 98 %, bật quạt tủ hút, nhỏ 20 giọt vào hai ống, gắp thả mảnh Cu vào hai ống nguội rồi đun ống thí nghiệm tới 95 °C và quan sát 60 s (có thể thử thêm 120 °C). Xong thì Làm lại, chọn H₂SO₄ 10 %, bật quạt tủ hút, nhỏ acid, thả Cu và đun 95 °C để so sánh.',
  },
  {
    short: 'Nhận biết SO₄²⁻',
    bench: 'so4',
    link: 3,
    q: 'Dấu hiệu nào với BaCl₂ và HCl giúp nhận ra dung dịch có chứa ion SO₄²⁻?',
    todo: 'Nhỏ 10 giọt BaCl₂ 0,50 M vào cả ba ống (NaCl, H₂SO₄, Na₂SO₄), quan sát ống nào có kết tủa trắng, rồi nhỏ tiếp 10 giọt HCl 1,0 M để kiểm tra kết tủa có tan không.',
  },
  {
    short: 'Sát hạch',
    bench: 'sat',
    link: [0, 1, 2, 3],
    q: 'Ba ống X, Y, Z chứa riêng ba dung dịch 0,20 M là H₂SO₄, Na₂SO₄ và NaCl. Hãy làm phép thử và gán đúng nhãn cho cả ba ống.',
    todo: 'Nhỏ 3 giọt quỳ tím vào ba ống X, Y, Z, sau đó nhỏ 14 giọt BaCl₂ 0,50 M vào cả ba ống, đối chiếu hiện tượng rồi gán đủ ba nhãn không trùng. Nếu chưa đúng, bấm Làm lại để thử đề mới.',
  },
];

export const MIX = {
  parts: [
    {
      name: 'Đặt vấn đề',
      sub: 'Quan sát 5 bàn thí nghiệm trong phòng',
      scenes: [{ n: 'Khám phá phòng thí nghiệm', steps: [0] }],
    },
    {
      name: 'Tiến hành thí nghiệm',
      sub: 'Khảo sát 4 tính chất độc lập',
      kind: 'rieng',
      scenes: [
        { n: 'Pha loãng acid', sub: 'Acid vào nước và mô phỏng sai', steps: [1], cot: ['thuTu', 'nhietKhoi', 'lopMat', 'anToan'] },
        { n: 'Than hoá đường', sub: 'C₁₂H₂₂O₁₁ với H₂SO₄ đặc', steps: [2], cot: ['nongDo', 'mau', 'cotThan', 'khiHoi'] },
        { n: 'Cu + acid đặc nóng', sub: 'So nhiệt độ và nồng độ', steps: [3], cot: ['dieuKien', 'vSo2', 'mauDd', 'cuCon'] },
        { n: 'Nhận biết SO₄²⁻', sub: 'Thử BaCl₂ rồi HCl', steps: [4], cot: ['mauThu', 'themBa', 'themHcl', 'mBaSo4'] },
      ],
      sum: 'H₂SO₄ đặc toả nhiệt rất mạnh khi pha loãng (phải rót chậm acid vào nước), có tính háo nước (than hoá đường), có tính oxi hoá mạnh khi đun nóng (hoà tan Cu sinh SO₂), còn ion SO₄²⁻ được nhận biết bằng kết tủa trắng BaSO₄ không tan trong HCl.',
    },
    {
      name: 'Giải thích',
      sub: 'Liên hệ cấu tạo phân tử và số oxi hoá +6',
      scenes: [
        {
          n: 'Vì sao H₂SO₄ đặc khác loãng?',
          id: 'vi-sao',
          giai: {
            buoc: 2, /* chỉ số mảng steps, đếm từ 0: bước 3 trên lộ trình (bàn duong) */
            q: 'Vì sao H₂SO₄ đặc lại vừa toả nhiệt rất mạnh khi gặp nước, vừa làm đường mía hoá than và hoà tan được Cu, còn H₂SO₄ loãng thì không?',
            doc: [
              'Khác với H₂SO₄ loãng (đã điện li hoàn toàn thành ion H⁺ và SO₄²⁻ trong nhiều nước), H₂SO₄ đặc 98 % gồm chủ yếu các phân tử H₂SO₄ hầu như chưa hydrate hoá. Khi gặp nước, quá trình hydrate hoá toả lượng nhiệt rất lớn (ΔH_dil ≈ −96 kJ/mol; mô hình coi như pha loãng vô hạn, số đo thật thấp hơn). Do H₂SO₄ đặc nặng hơn nước (1,84 g/mL so với 1,00 g/mL), rót chậm acid vào nước giúp acid chìm xuống và tản nhiệt đều; đổ ngược nước vào acid khiến lớp nước nhẹ nổi trên mặt sôi bùng và bắn acid gây bỏng nặng.',
              'Cũng nhờ ái lực cực mạnh với nước, H₂SO₄ đặc chiếm nước trực tiếp từ phân tử đường C₁₂H₂₂O₁₁ để lại than đen C (tính háo nước), làm hỗn hợp nóng lên và bốc hơi nước trắng; rồi nhờ nhiệt do chính phản ứng toả ra, lưu huỳnh (+6) trong phân tử H₂SO₄ đặc oxi hoá một phần C thành khí CO₂ và SO₂ cùng hơi nước đẩy cột than phồng trồi khỏi miệng cốc.',
              'Trong H₂SO₄ loãng, chất oxi hoá là ion H⁺ nên không oxi hoá được kim loại đứng sau H như Cu. Trái lại, trong H₂SO₄ đặc nóng, nguyên tử lưu huỳnh ở số oxi hoá cao nhất (+6) là chất oxi hoá rất mạnh, oxi hoá được hầu hết kim loại (trừ Au, Pt) kể cả Cu để tạo dung dịch CuSO₄ màu xanh lam và khí SO₂ không màu, mùi hắc (+4).',
              'Dù là H₂SO₄ loãng hay muối sulfate tan (Na₂SO₄), hễ dung dịch có ion SO₄²⁻ thì đều gặp ion Ba²⁺ tạo kết tủa trắng mịn BaSO₄ không tan trong nước và không tan trong acid mạnh HCl.',
            ],
            luu: 'Mở tab Số liệu để đối chiếu nhiệt độ pha loãng (bước 2), cột than theo nồng độ acid (bước 3), thể tích khí SO₂ theo nồng độ và nhiệt độ (bước 4) và khối lượng BaSO₄ (bước 5).',
          },
        },
      ],
      sum: 'Ái lực cực mạnh với nước và số oxi hoá +6 của lưu huỳnh trong H₂SO₄ đặc tạo nên tính háo nước và tính oxi hoá mạnh; còn kết tủa bền BaSO₄ nhận biết đặc trưng ion SO₄²⁻.',
    },
    {
      name: 'Vận dụng',
      sub: 'Nhận biết 3 dung dịch mất nhãn',
      scenes: [
        { n: 'Sát hạch', sub: 'Xác định X, Y, Z', steps: [5], cot: ['ongMau', 'quyTim', 'themBa', 'nhanGan'] },
      ],
      sum: 'Phối hợp chỉ thị pH (quỳ tím) với thuốc thử BaCl₂ phân biệt gọn gàng acid H₂SO₄, muối sulfate và muối không chứa SO₄²⁻.',
    },
  ],
  tongKet: 'H₂SO₄ đặc khác hẳn H₂SO₄ loãng ở ba điểm nổi bật: pha loãng toả nhiệt rất lớn (bắt buộc rót chậm acid đặc vào nước và khuấy đều, tuyệt đối không làm ngược), tính háo nước mạnh (biến đường mía thành cột than đen phồng trồi khỏi miệng cốc) và tính oxi hoá mạnh khi đun nóng (hoà tan Cu tạo dung dịch xanh lam CuSO₄ và khí SO₂ không màu, mùi hắc). Trong dung dịch, ion SO₄²⁻ luôn được nhận biết bằng dung dịch muối Ba²⁺ tạo kết tủa trắng BaSO₄ không tan trong acid HCl.',
};

export const lab = {
  mode3d: {
    room: { photo: './assets/env_v3/', top: 0x1b1e21, dim: 0.72 },
    props: [
      { kind: 'stool', at: [-2.4, 5.4], opts: { color: 0x4b5563 } },
      { kind: 'stool', at: [2.4, 4.8], opts: { color: 0x4b5563 } },
      { kind: 'coatstand', at: [-22.0, -17.6], ry: 0.5 },
      { kind: 'trolley', at: [18.6, -17.2], ry: -0.2 },
    ],
    overview: { target: [0, 2.7, -2.0], w: 34.0, h: 24.0, el: 22, az: 0, fov: 40, maxDist: 86, cy: 0.5 },
  },
  benches: [
    // ---------- Bàn 1 · Pha loãng H₂SO₄ đặc ----------
    {
      id: 'pha',
      name: 'Bàn 1 · Pha loãng acid',
      short: 'Pha loãng',
      color: '#dc2626',
      at: [-11.0, -6.0],
      ref: { thuTu: 'dung' },
      closeup: true,
      closeupHold: HIEN_THI.closeupHold,
      eq: EQ.pha,
      cond: 'cùng 5,0 mL H₂SO₄ 98 % và nước cất 25,0 °C · đối chứng H₂O · khác thứ tự rót (cách sai dừng ngay khi giọt nước đầu chạm acid)',
      text: 'Hai cốc chịu nhiệt cắm nhiệt kế và đũa thuỷ tinh khuấy. Rót chậm H₂SO₄ 98 % vào nước rồi khuấy, và quan sát mô phỏng cảnh báo khi làm ngược.',
      note: 'H₂SO₄ đặc gây bỏng hoá học và bỏng nhiệt rất nặng: tuyệt đối không đổ nước vào acid đặc; ngoài thật luôn rót chậm acid đặc dọc đũa thuỷ tinh vào nước, khuấy nhẹ và đeo găng, kính bảo hộ. Sơ cứu khi dính acid: rửa ngay bằng nhiều nước lạnh chảy liên tục, sau đó trung hoà bằng dung dịch NaHCO₃ loãng.',
      view: { target: [0.3, 1.0, 0.25], w: 8.5, h: 2.8, el: 18, az: -4 },
      items: [
        KE,
        { id: 'cRef', kind: 'beaker', at: [-0.7, 0.05], opts: { h: 1.0, fill: 0, khoi: true, vessel: true, cap: CAP_COC }, tag: 'Đối chứng · cốc rỗng · 25,0 °C', lop: 'giua', tram: 'ref' },
        { id: 'thRef', kind: 'thermo', in: 'cRef', at: [0.08, 0.04, 0] },
        { id: 'cExp', kind: 'beaker', at: [0.7, 0.05], opts: { h: 1.0, fill: 0, khoi: true, vessel: true, cap: CAP_COC }, tag: 'Thí nghiệm · cốc rỗng · 25,0 °C', lop: 'giua', tram: 'exp' },
        { id: 'thExp', kind: 'thermo', in: 'cExp', at: [0.08, 0.04, 0] },
        { id: 'bW', kind: 'bottle', at: [-2.8, -0.85], opts: { title: 'H₂O', sub: 'cất', name: 'Distilled water' }, tag: 'H₂O (nước cất)', lop: 'sau', tram: 'mau' },
        { id: 'bAcid', kind: 'bottle', at: [-1.4, -0.85], opts: { title: 'H₂SO₄', sub: '98 %', name: 'Concentrated sulfuric acid', amber: true }, tag: 'H₂SO₄ 98 % (đặc)', lop: 'sau', tram: 'thu' },
        { id: 'rod', kind: 'rod', at: [-1.1, 1.15], tag: 'Đũa thuỷ tinh', lop: 'truoc' },
        { id: 'timer', kind: 'timer', at: [0, 1.15], ry: 0.15, tag: 'Đồng hồ', say: TIMER_SAY, lop: 'truoc', tram: ['ref', 'exp'] },
        SINK, WASH, WASTE,
      ],
      init(B) {
        B.level.thuTu = 'dung';
        B.temp('thRef', T_REF);
        B.temp('thExp', T_REF);
        B.canhBao(null);
        syncPha(B);
      },
      steps: [
        {
          id: 'thuTu',
          role: 'choose',
          var: 'thuTu',
          repeat: true,
          verb: 'none',
          label: 'Chọn thứ tự pha loãng',
          options: [
            { v: 'dung', label: 'Acid vào nước (đúng)' },
            { v: 'sai', label: 'Mô phỏng SAI: nước vào acid' },
          ],
          guard(B) {
            if (B.st.rotNuocDung || B.st.rotThemRef || B.st.rotAcidDung || B.st.doNuocSai || B.run) {
              return 'Đã bắt đầu rót: bấm Làm lại nếu muốn đổi thứ tự pha.';
            }
            return null;
          },
          apply(B) { syncPha(B); },
        },
        {
          id: 'rotNuocDung',
          role: 'prepare',
          label: 'Rót 50 mL H₂O vào hai cốc',
          verb: 'pour',
          item: 'bW',
          into: ['cRef', 'cExp'],
          fill: (B) => [0, B.vessel.cExp.fillOf(V_NUOC_PHA)],
        },
        {
          id: 'rotThemRef',
          role: 'prepare',
          label: 'Rót thêm 5 mL H₂O vào cốc đối chứng',
          verb: 'pour',
          item: 'bW',
          into: ['cRef'],
          fill: (B) => [B.vessel.cRef.fillOf(V_NUOC_PHA), B.vessel.cRef.fillOf(V_NUOC_PHA + V_ACID_PHA)],
          needs: ['rotNuocDung'],
        },
        {
          id: 'rotAcidDung',
          role: 'prepare',
          label: 'Rót chậm 5 mL H₂SO₄ 98 % vào cốc thí nghiệm',
          verb: 'pour',
          item: 'bAcid',
          into: ['cExp'],
          thin: true,
          fill: (B) => [B.vessel.cExp.fillOf(V_NUOC_PHA), B.vessel.cExp.fillOf(V_NUOC_PHA + V_ACID_PHA)],
          needs: ['rotThemRef'],
          apply(B) { B.vessel.cExp.setFill(B.vessel.cExp.fillOf(V_NUOC_PHA + V_ACID_PHA)); },
        },
        {
          id: 'khuayDung',
          role: 'start',
          label: 'Khuấy đều hai cốc bằng đũa thuỷ tinh',
          verb: 'stir',
          tool: 'rod',
          into: ['cRef', 'cExp'],
          dur: DUR_KHUAY,
          needs: ['rotAcidDung'],
        },
        {
          id: 'doNuocSai',
          role: 'start',
          off: true,
          label: 'Mô phỏng SAI: rót nước vào H₂SO₄ 98 %',
          verb: 'pour',
          item: 'bW',
          into: ['cExp'],
          fill: (B) => [B.vessel.cExp.fillOf(V_ACID_PHA), B.vessel.cExp.fillOf(V_ACID_PHA + V_NUOC_SAI)],
        },
      ],
      rinse: RINSE_PHA,
      cols: ['Thứ tự pha', 'Nhiệt khối (°C)', 'Lớp mặt (°C)', 'Mức an toàn'],
      chem: {
        speed: (B) => (B.level.thuTu === 'sai' ? SPEED_PHA_SAI : SPEED_PHA_DUNG),
        show(B) {
          const sai = B.level.thuTu === 'sai';
          const t = B.run ? B.run.t : -1;
          const kq = t >= 0 ? phaLoang(sai ? 'sai' : 'dung', t) : null;
          if (!sai) {
            if (kq && B.run.done) {
              B.tag('cRef', `Đối chứng · H₂O · ${fmt(T_REF, 1)} °C`);
              B.tag('cExp', `Thí nghiệm · H₂SO₄ loãng · ${fmt(kq.T, 1)} °C`);
            } else if (kq) {
              B.tag('cRef', `Đối chứng · H₂O · ${fmt(T_REF, 1)} °C`);
              B.tag('cExp', `Thí nghiệm · đang khuấy · ${fmt(kq.T, 1)} °C`);
            } else {
              B.tag('cRef', B.st.rotThemRef ? `Đối chứng · ${fmt(V_NUOC_PHA + V_ACID_PHA, 0)} mL H₂O · ${fmt(T_REF, 1)} °C` : B.st.rotNuocDung ? `Đối chứng · ${fmt(V_NUOC_PHA, 0)} mL H₂O · ${fmt(T_REF, 1)} °C` : `Đối chứng · cốc rỗng · ${fmt(T_REF, 1)} °C`);
              B.tag('cExp', B.st.rotAcidDung ? 'Thí nghiệm · đã rót acid · chờ khuấy' : B.st.rotNuocDung ? `Thí nghiệm · ${fmt(V_NUOC_PHA, 0)} mL H₂O · ${fmt(T_REF, 1)} °C` : `Thí nghiệm · cốc rỗng · ${fmt(T_REF, 1)} °C`);
            }
          } else {
            B.tag('cRef', `Đối chứng · cốc rỗng · ${fmt(T_REF, 1)} °C`);
            if (kq && kq.nguyHiem) {
              B.tag('cExp', `Mô phỏng SAI · H₂O vào H₂SO₄ 98 % · sôi bắn ${fmt(kq.tMat, 1)} °C`);
            } else {
              B.tag('cExp', `Mô phỏng SAI · H₂SO₄ 98 % · ${fmt(V_ACID_PHA, 1)} mL`);
            }
          }
        },
        frame(B, t) {
          const sai = B.level.thuTu === 'sai';
          const win = sai ? WINDOW_PHA_SAI : WINDOW_PHA;
          const tNow = Math.min(t, win);
          const kq = phaLoang(sai ? 'sai' : 'dung', tNow);
          B.temp('thRef', T_REF);
          B.temp('thExp', kq.T);
          if (sai) {
            B.vessel.cExp.bubbles = kq.nguyHiem ? 1.0 : 0.35;
            B.vessel.cExp.spatter(kq.soiBong ? 1.0 : 0);
            if (kq.nguyHiem) B.canhBao(CANH_BAO_PHA_SAI);
          } else {
            B.vessel.cExp.bubbles = 0;
            B.vessel.cExp.spatter(0);
            B.canhBao(null);
          }
          const done = t >= win;
          setT(B, tNow, done);
          this.show(B);
          return { done };
        },
        row(B) {
          const sai = B.level.thuTu === 'sai';
          const kq = phaLoang(sai ? 'sai' : 'dung', sai ? WINDOW_PHA_SAI : WINDOW_PHA);
          return {
            key: sai ? 'sai' : 'dung',
            level: { thuTu: sai ? 'sai' : 'dung' },
            thuTu: sai ? 'Mô phỏng SAI: nước vào acid' : 'Acid vào nước (đúng)',
            nhietKhoi: `${fmt(kq.T, 1)} °C`,
            lopMat: sai ? `${fmt(kq.tMat, 1)} °C (sôi bắn)` : `${fmt(kq.tMat, 1)} °C`,
            anToan: sai ? `Nguy hiểm (> ${fmt(T_SOI_NUOC, 0)} °C)` : `An toàn (< ${fmt(T_SOI_NUOC, 0)} °C)`,
            tEnd: kq.T,
            tMat: kq.tMat,
            sai,
          };
        },
        read(B) {
          const sai = B.level.thuTu === 'sai';
          const win = sai ? WINDOW_PHA_SAI : WINDOW_PHA;
          const t = B.run ? Math.min(B.run.t, win) : 0;
          const kq = B.run ? phaLoang(sai ? 'sai' : 'dung', t) : null;
          return {
            label: 'Nhiệt kế cốc thí nghiệm (khối dung dịch)',
            big: fmt(kq ? kq.T : T_REF, 1),
            unit: '°C',
            cells: [
              ['Cốc đối chứng', `${fmt(T_REF, 1)} °C`],
              ['Lớp mặt', !kq ? `${fmt(T_REF, 1)} °C` : sai ? (kq.nguyHiem ? `${fmt(kq.tMat, 1)} °C (SÔI BẮN!)` : `${fmt(kq.tMat, 1)} °C`) : `${fmt(kq.tMat, 1)} °C (đồng đều)`],
              ['An toàn', !kq ? 'Chưa chạy' : sai ? 'NGUY HIỂM · Rửa nước lạnh + NaHCO₃' : `An toàn (< ${T_SOI_NUOC} °C)`],
            ],
          };
        },
      },
    },

    // ---------- Bàn 2 · Tính háo nước (đường saccharose) ----------
    {
      id: 'duong',
      name: 'Bàn 2 · Than hoá đường',
      short: 'Than hoá',
      color: '#92400e',
      at: [0, -6.0],
      ref: { conc: 98 },
      closeup: true,
      closeupHold: HIEN_THI.closeupHold,
      eq: EQ.duong,
      cond: 'mỗi cốc 10,0 g C₁₂H₂₂O₁₁ + 10,0 mL H₂SO₄ · trong tủ hút · đối chứng 10 % · chỉ khác nồng độ acid',
      text: 'Hai cốc đặt trong tủ hút chứa sẵn 10,0 g đường mía C₁₂H₂₂O₁₁. Bật quạt tủ hút, rót H₂SO₄ 10 % vào cốc đối chứng và H₂SO₄ 98 % (hoặc 70 %) vào cốc thí nghiệm.',
      note: 'H₂SO₄ đặc gây bỏng rất nặng và phản ứng than hoá sinh khí SO₂ độc, mùi hắc: phải bật quạt tủ hút trước khi rót acid, đeo găng và kính bảo hộ, không chạm tay vào khối than còn thấm acid.',
      view: { target: [0.2, 1.0, 0.25], w: 8.5, h: 2.9, el: 18, az: 0 },
      items: [
        HOOD_SPEC,
        KE,
        { id: 'cRef', kind: 'beaker', at: [-0.7, 0.05], opts: { h: 1.25, fill: 0, khoi: true, vessel: true, cap: CAP_COC_DUONG }, tag: 'Đối chứng · C₁₂H₂₂O₁₁ · 10 g', lop: 'giua', tram: 'ref' },
        { id: 'cExp', kind: 'beaker', at: [0.7, 0.05], opts: { h: 1.25, fill: 0, khoi: true, vessel: true, cap: CAP_COC_DUONG }, tag: 'Thí nghiệm · C₁₂H₂₂O₁₁ · 10 g', lop: 'giua', tram: 'exp' },
        { id: 'a10', kind: 'bottle', at: [-3.2, -0.85], opts: { title: 'H₂SO₄', sub: '10 %', name: 'Dilute sulfuric acid 10%' }, tag: 'H₂SO₄ 10 %', lop: 'sau', tram: 'mau' },
        { id: 'a70', kind: 'bottle', at: [-2.1, -0.85], opts: { title: 'H₂SO₄', sub: '70 %', name: 'Sulfuric acid 70%' }, tag: 'H₂SO₄ 70 %', lop: 'sau', tram: 'mau' },
        { id: 'a98', kind: 'bottle', at: [-1.0, -0.85], opts: { title: 'H₂SO₄', sub: '98 %', name: 'Concentrated sulfuric acid 98%', amber: true }, tag: 'H₂SO₄ 98 % (đặc)', lop: 'sau', tram: 'thu' },
        { id: 'timer', kind: 'timer', at: [0, 1.15], ry: 0.15, tag: 'Đồng hồ', say: TIMER_SAY, lop: 'truoc', tram: ['ref', 'exp'] },
        SINK, WASH, WASTE,
      ],
      init(B) {
        B.level.conc = 98;
        B.switch('hood', false);
        B.tag('hood', 'Tủ hút · quạt tắt');
        if (B.vessel.cRef) { B.vessel.cRef.dust(1, MAU.duong); B.vessel.cRef.foam(0); }
        if (B.vessel.cExp) { B.vessel.cExp.dust(1, MAU.duong); B.vessel.cExp.foam(0); }
        syncDuong(B);
      },
      steps: [
        {
          id: 'chonAcid',
          role: 'choose',
          var: 'conc',
          repeat: true,
          until: 'rotRef',
          verb: 'none',
          label: 'Chọn nồng độ H₂SO₄ cho cốc thí nghiệm',
          options: [
            { v: 98, item: 'a98', label: 'H₂SO₄ 98 % (đặc)' },
            { v: 70, item: 'a70', label: 'H₂SO₄ 70 %' },
          ],
          guard(B) {
            if (B.st.rotRef || B.run) return 'Đã bắt đầu rót acid: bấm Làm lại để đổi nồng độ.';
            return null;
          },
          apply(B) { syncDuong(B); },
        },
        {
          id: 'batQuat',
          role: 'prepare',
          label: 'Bật quạt tủ hút',
          verb: 'press',
          item: 'hood',
          apply(B) {
            B.switch('hood', true);
            B.tag('hood', 'Tủ hút · quạt bật');
          },
        },
        {
          id: 'rotRef',
          role: 'prepare',
          label: 'Rót 10 mL H₂SO₄ 10 % vào cốc đối chứng',
          verb: 'pour',
          item: 'a10',
          into: ['cRef'],
          fill: (B) => [0, B.vessel.cRef.fillOf(V_ACID_DUONG)],
          needs: ['batQuat'],
        },
        {
          id: 'go98',
          role: 'start',
          label: 'Rót 10 mL H₂SO₄ 98 % vào cốc thí nghiệm (đồng hồ chạy)',
          verb: 'pour',
          item: 'a98',
          into: ['cExp'],
          fill: (B) => [0, B.vessel.cExp.fillOf(V_ACID_DUONG)],
          needs: ['rotRef'],
        },
        {
          id: 'go70',
          role: 'start',
          off: true,
          label: 'Rót 10 mL H₂SO₄ 70 % vào cốc thí nghiệm (đồng hồ chạy)',
          verb: 'pour',
          item: 'a70',
          into: ['cExp'],
          fill: (B) => [0, B.vessel.cExp.fillOf(V_ACID_DUONG)],
          needs: ['rotRef'],
        },
      ],
      rinse: RINSE,
      cols: ['Nồng độ H₂SO₄', 'Màu hỗn hợp', 'Cột than', 'Khí và hơi'],
      chem: {
        speed: SPEED_DUONG,
        show(B) {
          const t = B.run ? B.run.t : -1;
          const c = B.level.conc || 98;
          B.tag('hood', B.st.batQuat ? 'Tủ hút · quạt bật' : 'Tủ hút · quạt tắt');
          if (t >= 0) {
            const kq = thanHoa(c, Math.min(t, WINDOW_DUONG));
            B.tag('cRef', 'Đối chứng · H₂SO₄ 10 % · không hoá than');
            B.tag('cExp', `Thí nghiệm · H₂SO₄ ${c} % · ${kq.trangThai}`);
          } else {
            B.tag('cRef', B.st.rotRef ? 'Đối chứng · H₂SO₄ 10 % · chưa hoá than' : `Đối chứng · C₁₂H₂₂O₁₁ · ${fmt(M_DUONG_G, 0)} g`);
            B.tag('cExp', `Thí nghiệm · C₁₂H₂₂O₁₁ · ${fmt(M_DUONG_G, 0)} g`);
          }
        },
        frame(B, t) {
          const tNow = Math.min(t, WINDOW_DUONG);
          const c = B.level.conc || 98;
          const kqRef = thanHoa(10, tNow);
          const kqExp = thanHoa(c, tNow);
          B.vessel.cRef.tint(kqRef.mau, 0);
          B.vessel.cRef.dust(0.5, MAU.duong);
          B.vessel.cRef.foam(0);
          B.vessel.cRef.bubbles = 0;

          B.vessel.cExp.tint(kqExp.mau, kqExp.kMau, { opacity: c === 98 ? 0.9 : 0.65 });
          B.vessel.cExp.dust(c === 98 ? clamp(1 - kqExp.kThan, 0, 1) : 0.7, kqExp.mau);
          B.vessel.cExp.bubbles = kqExp.bot;
          B.vessel.cExp.foam(kqExp.kThan, MAU.den, { tuDay: true });

          const done = t >= WINDOW_DUONG;
          setT(B, tNow, done);
          this.show(B);
          return { done };
        },
        row(B) {
          const c = B.level.conc || 98;
          return {
            key: String(c),
            level: { conc: c },
            conc: c,
            nongDo: `H₂SO₄ ${c} %`,
            mau: c === 98 ? 'vàng → nâu → đen' : 'vàng nâu nhạt',
            cotThan: c === 98 ? 'trồi khỏi miệng cốc' : 'không',
            khiHoi: c === 98 ? 'hơi nước, CO₂, SO₂' : 'không rõ',
          };
        },
        read(B) {
          const t = B.run ? Math.min(B.run.t, WINDOW_DUONG) : 0;
          const c = B.level.conc || 98;
          const kq = B.run ? thanHoa(c, t) : null;
          return {
            label: 'Đồng hồ theo dõi than hoá',
            big: fmt(t, 1),
            unit: 's',
            cells: [
              ['Cột than (TN)', !kq ? 'chưa rót' : c === 98 ? kq.trangThai : 'không'],
              ['Đối chứng 10 %', B.st.rotRef ? 'không hoá than' : 'chưa rót'],
              ['Khí và hơi', !kq ? 'chưa có' : c === 98 && kq.kThan > 0.05 ? 'hơi nước, CO₂, SO₂' : 'không'],
            ],
          };
        },
      },
    },

    // ---------- Bàn 3 · Cu + H₂SO₄ đặc nóng ----------
    {
      id: 'cu',
      name: 'Bàn 3 · Cu + acid đặc nóng',
      short: 'Cu + H₂SO₄',
      color: '#0284c7',
      at: [11.0, -6.0],
      ref: { conc: 98, nhiet: T_REF },
      tagY: 3.9,
      closeup: true,
      closeupHold: HIEN_THI.closeupHold,
      eq: EQ.cu,
      cond: 'mỗi ống 1,00 mL H₂SO₄ + 0,100 g Cu · trong tủ hút · đối chứng 25 °C · chỉ khác nhiệt độ (và nồng độ giữa các lượt)',
      text: 'Hai ống nghiệm đặt trong tủ hút: ống đối chứng trên giá ở 25 °C, ống thí nghiệm kẹp phía trên đèn cồn. Bật quạt tủ hút, nhỏ acid, gắp mảnh Cu thả vào hai ống nguội rồi đun ống thí nghiệm.',
      note: 'H₂SO₄ đặc nóng gây bỏng rất nặng và khí SO₂ độc, mùi hắc, kích ứng mạnh đường hô hấp: phải bật quạt tủ hút trước khi đun, ngoài thật nút bông tẩm NaOH loãng ở miệng ống để hấp thụ SO₂ thừa, không hướng miệng ống về phía người và tắt đèn cồn bằng nắp chụp.',
      view: { target: [0.25, 1.5, 0.35], w: 8.2, h: 3.9, el: 14, az: 4 },
      items: [
        HOOD_SPEC,
        KE,
        giaOng('ref', -1.3),
        { id: 'tRef', kind: 'tube', at: hole(-1.3, 2), tag: 'Đối chứng · ống rỗng · 25 °C', tagAt: [0, 2.05, 0], pick: false, lop: 'giua', tram: 'ref' },
        { id: 'thRef', kind: 'thermo', in: 'tRef', at: [0.02, 0.12, 0] },
        { id: 'clamp', kind: 'clamp', at: [0.7, 0.2], opts: { y: 2.6 }, lop: 'giua', tram: 'exp' },
        { id: 'tExp', kind: 'tube', at: [0.7, 1.42, 0.2], tag: 'Thí nghiệm · ống rỗng · 25 °C', tagAt: [0, 2.05, 0], pick: false, fixed: true, lop: 'giua', tram: 'exp' },
        { id: 'thExp', kind: 'thermo', in: 'tExp', at: [0.02, 0.12, 0] },
        { id: 'lamp', kind: 'lamp', at: [0.7, 0.2], tag: 'Đèn cồn', lop: 'giua', tram: 'exp' },
        { id: 'a10', kind: 'dropper', at: [-2.8, -0.85], opts: { title: 'H₂SO₄', sub: '10 %', name: 'Dilute sulfuric acid 10%', pip: true, clear: true }, tag: 'H₂SO₄ 10 % (loãng)', lop: 'sau', tram: 'mau' },
        { id: 'a98', kind: 'dropper', at: [-1.5, -0.85], opts: { title: 'H₂SO₄', sub: '98 %', name: 'Concentrated sulfuric acid 98%', pip: true }, tag: 'H₂SO₄ 98 % (đặc)', lop: 'sau', tram: 'thu' },
        { id: 'cuDish', kind: 'dish', at: [-0.5, 1.3], opts: { chem: 'Cu', n: 2 }, tag: 'Cu · 2 mảnh × 0,100 g', lop: 'truoc' },
        { id: 'tongs', kind: 'tongs', at: [-0.9, 1.5], tag: 'Kẹp gắp', lop: 'truoc' },
        { id: 'timer', kind: 'timer', at: [2.1, 1.0], ry: -0.15, tag: 'Đồng hồ', say: TIMER_SAY, lop: 'truoc', tram: ['ref', 'exp'] },
        SINK, WASH, WASTE,
      ],
      init(B) {
        B.level.conc = 98;
        B.level.nhiet = T_REF;
        B.switch('hood', false);
        B.tag('hood', 'Tủ hút · quạt tắt');
        B.temp('thRef', T_REF);
        B.temp('thExp', T_REF);
        syncCu(B);
      },
      steps: [
        {
          id: 'chonAcid',
          role: 'choose',
          var: 'conc',
          repeat: true,
          verb: 'none',
          label: 'Chọn loại H₂SO₄ cho hai ống',
          options: [
            { v: 98, item: 'a98', label: 'H₂SO₄ 98 % (đặc)' },
            { v: 10, item: 'a10', label: 'H₂SO₄ 10 % (loãng)' },
          ],
          guard(B) {
            if (B.st.nhoA98 || B.st.nhoA10 || B.run) return 'Đã nhỏ acid vào ống: bấm Làm lại để đổi loại acid.';
            return null;
          },
          apply(B) { syncCu(B); },
        },
        {
          id: 'batQuat',
          role: 'prepare',
          label: 'Bật quạt tủ hút',
          verb: 'press',
          item: 'hood',
          apply(B) {
            B.switch('hood', true);
            B.tag('hood', 'Tủ hút · quạt bật');
          },
        },
        {
          id: 'nhoA98',
          role: 'prepare',
          label: 'Nhỏ 20 giọt H₂SO₄ 98 % vào hai ống',
          verb: 'drip',
          item: 'a98',
          into: ['tRef', 'tExp'],
          n: GIOT_ACID_CU,
          drop: MAU.nuoc,
          needs: ['batQuat'],
        },
        {
          id: 'nhoA10',
          role: 'prepare',
          off: true,
          label: 'Nhỏ 20 giọt H₂SO₄ 10 % vào hai ống',
          verb: 'drip',
          item: 'a10',
          into: ['tRef', 'tExp'],
          n: GIOT_ACID_CU,
          drop: MAU.nuoc,
          needs: ['batQuat'],
        },
        {
          id: 'thaCu',
          role: 'prepare',
          label: 'Gắp mảnh Cu thả vào hai ống nguội',
          verb: 'drop',
          item: 'cuDish',
          tool: 'tongs',
          pieces: [['cuDish', 'tRef'], ['cuDish', 'tExp']],
          solid: { chem: 'Cu', scale: 0.4 },
          guard(B) {
            if (!B.st.nhoA98 && !B.st.nhoA10) return 'Hãy nhỏ H₂SO₄ vào hai ống trước khi thả mảnh Cu.';
            return null;
          },
        },
        {
          id: 'dun',
          role: 'start',
          var: 'nhiet',
          label: 'Đun nóng ống thí nghiệm bằng đèn cồn (đồng hồ chạy)',
          verb: 'heat',
          item: 'lamp',
          thermo: 'thExp',
          needs: ['thaCu'],
          options: [
            { v: NHIET_CU_BAT_BUOC, label: `${NHIET_CU_BAT_BUOC} °C` },
            { v: NHIET_CU_CAO, label: `${NHIET_CU_CAO} °C`, off: (B) => B.level.conc === 10 },
          ],
          show: (B, t) => B.tag('tExp', `Thí nghiệm · H₂SO₄ ${B.level.conc} % · ${Math.round(t)} °C`),
        },
      ],
      rinse: RINSE,
      cols: ['Acid · nhiệt độ', 'Khí SO₂ (mL)', 'Màu dung dịch', 'Mảnh Cu còn lại (g)'],
      chem: {
        speed: SPEED_CU,
        show(B) {
          const c = B.level.conc || 98;
          const T = B.level.nhiet || T_REF;
          const t = B.run ? B.run.t : -1;
          B.tag('hood', B.st.batQuat ? 'Tủ hút · quạt bật' : 'Tủ hút · quạt tắt');
          if (t >= 0) {
            const kq = dongAcid(c, T, Math.min(t, WINDOW_CU));
            B.tag('tRef', `Đối chứng · H₂SO₄ ${c} % · ${fmt(T_REF, 0)} °C, không sủi khí`);
            B.tag('tExp', kq.vSo2Ml > 0.1
              ? `Thí nghiệm · H₂SO₄ ${c} % · ${T} °C, xanh lam + SO₂`
              : `Thí nghiệm · H₂SO₄ ${c} % · ${T} °C, không phản ứng`);
          } else {
            const daAcid = !!(B.st.nhoA98 || B.st.nhoA10);
            const daCu = !!B.st.thaCu;
            B.tag('tRef', daCu ? `Đối chứng · H₂SO₄ ${c} % + Cu · ${fmt(T_REF, 0)} °C` : daAcid ? `Đối chứng · H₂SO₄ ${c} % · ${fmt(T_REF, 0)} °C` : `Đối chứng · ống rỗng · ${fmt(T_REF, 0)} °C`);
            B.tag('tExp', daCu ? `Thí nghiệm · H₂SO₄ ${c} % + Cu · ${fmt(T_REF, 0)} °C` : daAcid ? `Thí nghiệm · H₂SO₄ ${c} % · ${fmt(T_REF, 0)} °C` : `Thí nghiệm · ống rỗng · ${fmt(T_REF, 0)} °C`);
          }
        },
        frame(B, t) {
          const tNow = Math.min(t, WINDOW_CU);
          const c = B.level.conc || 98;
          const T = B.level.nhiet || T_REF;
          const kqRef = dongAcid(c, T_REF, tNow);
          const kqExp = dongAcid(c, T, tNow);
          B.temp('thRef', T_REF);
          B.temp('thExp', T);

          B.vessel.tRef.tint(MAU.xanhCu, kqRef.kXanh);
          B.vessel.tRef.solid(kqRef.mCuConG / M_CU_G);
          B.vessel.tRef.bubbles = kqRef.bot;

          B.vessel.tExp.tint(MAU.xanhCu, kqExp.kXanh, { opacity: 0.78 });
          B.vessel.tExp.solid(kqExp.mCuConG / M_CU_G);
          B.vessel.tExp.bubbles = kqExp.bot;

          const done = t >= WINDOW_CU;
          setT(B, tNow, done);
          this.show(B);
          return { done };
        },
        row(B) {
          const c = B.level.conc || 98;
          const T = B.level.nhiet || T_REF;
          const kq = dongAcid(c, T, WINDOW_CU);
          return {
            key: `${c}|${T}`,
            level: { conc: c, nhiet: T },
            conc: c,
            nhiet: T,
            dieuKien: `H₂SO₄ ${c} % · ${T} °C`,
            vSo2: `${fmt(kq.vSo2Ml, 1)} mL`,
            mauDd: kq.vSo2Ml > 0.1 ? 'xanh lam' : 'không màu',
            cuCon: `${fmt(kq.mCuConG, 3)} g`,
          };
        },
        read(B) {
          const t = B.run ? Math.min(B.run.t, WINDOW_CU) : 0;
          const c = B.level.conc || 98;
          const T = B.level.nhiet || T_REF;
          const kq = B.run ? dongAcid(c, T, t) : null;
          return {
            label: 'Đồng hồ theo dõi Cu + H₂SO₄',
            big: fmt(t, 1),
            unit: 's',
            cells: [
              ['SO₂ (TN / ĐC)', kq ? `${fmt(kq.vSo2Ml, 1)} / 0,0 mL` : '0,0 / 0,0 mL'],
              ['Màu dung dịch', kq && kq.vSo2Ml > 0.1 ? 'xanh lam' : 'không màu'],
              ['Mảnh Cu còn lại', `${fmt(kq ? kq.mCuConG : M_CU_G, 3)} g`],
            ],
          };
        },
      },
    },

    // ---------- Bàn 4 · Nhận biết ion SO₄²⁻ ----------
    {
      id: 'so4',
      name: 'Bàn 4 · Nhận biết SO₄²⁻',
      short: 'Thử SO₄²⁻',
      color: '#0891b2',
      at: [-6.0, 5.5],
      ref: {},
      closeup: true,
      closeupHold: HIEN_THI.closeupHold,
      eq: EQ.so4,
      cond: 'mỗi ống 2,0 mL mẫu 0,10 M + 10 giọt BaCl₂ 0,50 M + 10 giọt HCl 1,0 M · đối chứng NaCl · chỉ khác ion SO₄²⁻',
      text: 'Ba ống chứa sẵn 2,0 mL dung dịch 0,10 M: NaCl (đối chứng), H₂SO₄ và Na₂SO₄. Nhỏ BaCl₂ 0,50 M rồi nhỏ thêm HCl 1,0 M vào cả ba ống.',
      note: 'Muối Ba²⁺ tan (BaCl₂) độc nếu nuốt phải; dung dịch H₂SO₄ và HCl ăn mòn da, mắt: đeo găng và kính bảo hộ, đổ dung dịch và kết tủa vào cốc thải sau thí nghiệm.',
      view: { target: [0.2, 1.0, 0.25], w: 7.4, h: 2.8, el: 18, az: -3 },
      items: [
        KE,
        giaOng('ong'),
        { id: 't1', kind: 'tube', at: hole(0, 0), tag: 'Đối chứng · NaCl · 2,0 mL', lop: 'giua', tram: 'ong' },
        { id: 't2', kind: 'tube', at: hole(0, 2), tag: 'Thử · H₂SO₄ · 2,0 mL', lop: 'giua', tram: 'ong' },
        { id: 't3', kind: 'tube', at: hole(0, 4), tag: 'Thử · Na₂SO₄ · 2,0 mL', lop: 'giua', tram: 'ong' },
        { id: 'bacl2', kind: 'dropper', at: [-2.4, -0.85], opts: { title: 'BaCl₂', sub: '0,50 M', name: 'Barium chloride', pip: true, clear: true }, tag: 'BaCl₂ 0,50 M', lop: 'sau', tram: 'thu' },
        { id: 'hcl', kind: 'dropper', at: [-1.2, -0.85], opts: { title: 'HCl', sub: '1,0 M', name: 'Hydrochloric acid', pip: true, clear: true }, tag: 'HCl 1,0 M', lop: 'sau', tram: 'thu' },
        SINK, WASH, WASTE,
      ],
      init(B) {
        B.data.daBa = false;
        B.data.daHcl = false;
        ['t1', 't2', 't3'].forEach((id) => {
          if (B.vessel[id]) { B.vessel[id].mL(V_MAU_SO4); B.vessel[id].ppt(0, MAU.tuaTrang); }
        });
      },
      steps: [
        {
          id: 'nhoBa',
          role: 'prepare',
          label: 'Nhỏ 10 giọt BaCl₂ 0,50 M vào ba ống',
          verb: 'drip',
          item: 'bacl2',
          into: ['t1', 't2', 't3'],
          n: GIOT_BA_SO4,
          drop: MAU.nuoc,
          during(B) {
            const f0 = B.vessel.t2.fillOf(V_MAU_SO4);
            const f1 = B.vessel.t2.fillOf(V_MAU_SO4 + GIOT_BA_SO4 * DROP_ML);
            if (B.vessel.t1.fill > f0 + 1e-4) B.tag('t1', 'Đối chứng · NaCl · trong suốt');
            [['t2', 'H₂SO₄'], ['t3', 'Na₂SO₄']].forEach(([id, ct]) => {
              const v = B.vessel[id];
              const k = clamp((v.fill - f0) / Math.max(1e-6, f1 - f0), 0, 1);
              if (k > 0.01) {
                v.ppt(0.55 * k, MAU.tuaTrang);
                B.tag(id, `Thử · ${ct} · kết tủa trắng`);
              }
            });
          },
          apply(B) {
            B.data.daBa = true;
            B.vessel.t1.ppt(0, MAU.tuaTrang);
            B.vessel.t2.ppt(0.55, MAU.tuaTrang);
            B.vessel.t3.ppt(0.55, MAU.tuaTrang);
          },
        },
        {
          id: 'nhoHcl',
          role: 'start',
          label: 'Nhỏ 10 giọt HCl 1,0 M vào ba ống',
          verb: 'drip',
          item: 'hcl',
          into: ['t1', 't2', 't3'],
          n: GIOT_HCL_SO4,
          drop: MAU.nuoc,
          needs: ['nhoBa'],
          apply(B) {
            B.data.daHcl = true;
            B.vessel.t1.ppt(0, MAU.tuaTrang);
            B.vessel.t2.ppt(0.55, MAU.tuaTrang);
            B.vessel.t3.ppt(0.55, MAU.tuaTrang);
          },
        },
      ],
      rinse: RINSE,
      cols: ['Mẫu thử', 'Thêm BaCl₂', 'Thêm HCl', 'Khối lượng BaSO₄ (mg)'],
      chem: {
        speed: 1,
        show(B) {
          if (B.data.daHcl) {
            B.tag('t1', 'Đối chứng · NaCl · trong suốt');
            B.tag('t2', 'Thử · H₂SO₄ · kết tủa không tan');
            B.tag('t3', 'Thử · Na₂SO₄ · kết tủa không tan');
          } else if (B.data.daBa) {
            B.tag('t1', 'Đối chứng · NaCl · trong suốt');
            B.tag('t2', 'Thử · H₂SO₄ · kết tủa trắng');
            B.tag('t3', 'Thử · Na₂SO₄ · kết tủa trắng');
          } else {
            B.tag('t1', `Đối chứng · NaCl · ${fmt(V_MAU_SO4, 1)} mL`);
            B.tag('t2', `Thử · H₂SO₄ · ${fmt(V_MAU_SO4, 1)} mL`);
            B.tag('t3', `Thử · Na₂SO₄ · ${fmt(V_MAU_SO4, 1)} mL`);
          }
        },
        frame(B, t) {
          B.vessel.t1.ppt(0, MAU.tuaTrang);
          B.vessel.t2.ppt(0.55, MAU.tuaTrang);
          B.vessel.t3.ppt(0.55, MAU.tuaTrang);
          this.show(B);
          return { done: t >= WINDOW_TUA };
        },
        row() {
          const rNaCl = thuSulfate('NaCl', V_MAU_SO4, C_MAU_SO4, GIOT_BA_SO4, C_BACL2, GIOT_HCL_SO4);
          const rH2SO4 = thuSulfate('H2SO4', V_MAU_SO4, C_MAU_SO4, GIOT_BA_SO4, C_BACL2, GIOT_HCL_SO4);
          const rNa2SO4 = thuSulfate('Na2SO4', V_MAU_SO4, C_MAU_SO4, GIOT_BA_SO4, C_BACL2, GIOT_HCL_SO4);
          return {
            key: 'so4',
            level: {},
            mauThu: 'NaCl · H₂SO₄ · Na₂SO₄',
            themBa: 'NaCl trong · H₂SO₄, Na₂SO₄ tủa trắng',
            themHcl: 'kết tủa không tan',
            mBaSo4: `${fmt(rNaCl.mBaSo4Mg, 1)} · ${fmt(rH2SO4.mBaSo4Mg, 1)} · ${fmt(rNa2SO4.mBaSo4Mg, 1)} mg`,
            items: [
              { key: 'NaCl', mauThu: 'NaCl 0,10 M (ĐC)', themBa: 'không kết tủa', themHcl: 'trong suốt', mBaSo4: `${fmt(rNaCl.mBaSo4Mg, 1)} mg` },
              { key: 'H2SO4', mauThu: 'H₂SO₄ 0,10 M', themBa: 'kết tủa trắng BaSO₄↓', themHcl: 'không tan', mBaSo4: `${fmt(rH2SO4.mBaSo4Mg, 1)} mg` },
              { key: 'Na2SO4', mauThu: 'Na₂SO₄ 0,10 M', themBa: 'kết tủa trắng BaSO₄↓', themHcl: 'không tan', mBaSo4: `${fmt(rNa2SO4.mBaSo4Mg, 1)} mg` },
            ],
          };
        },
        read(B) {
          const kq = thuSulfate('Na2SO4', V_MAU_SO4, C_MAU_SO4, GIOT_BA_SO4, C_BACL2, GIOT_HCL_SO4);
          return {
            label: 'Khối lượng BaSO₄↓ ở mỗi ống có SO₄²⁻',
            big: B.data.daBa ? fmt(kq.mBaSo4Mg, 1) : '0,0',
            unit: 'mg',
            cells: [
              ['NaCl (ĐC)', B.data.daBa ? 'trong suốt' : 'chưa thử'],
              ['H₂SO₄ / Na₂SO₄', B.data.daBa ? 'kết tủa trắng' : 'chưa thử'],
              ['Thêm HCl 1,0 M', B.data.daHcl ? 'không tan' : 'chưa nhỏ'],
            ],
          };
        },
      },
    },

    // ---------- Bàn 5 · Sát hạch nhận biết 3 mẫu mất nhãn ----------
    {
      id: 'sat',
      name: 'Bàn 5 · Sát hạch',
      short: 'Sát hạch',
      color: '#7c3aed',
      at: [6.0, 5.5],
      ref: {},
      closeup: true,
      closeupHold: HIEN_THI.closeupHold,
      eq: EQ.so4, /* lesson.js ẩn thẻ eq trước khi đạt (CH5) */
      cond: '3 ống mất nhãn X, Y, Z (1,5 mL, 0,20 M) · nhỏ quỳ tím rồi BaCl₂ 0,50 M · xác định đủ 3 mẫu',
      text: 'Ba ống mất nhãn X, Y, Z chứa riêng ba dung dịch loãng 0,20 M. Làm hai phép thử trên bàn rồi gán đúng nhãn không trùng cho cả ba ống.',
      note: 'Muối Ba²⁺ tan (BaCl₂) độc nếu nuốt phải; mẫu ẩn có chứa dung dịch acid loãng ăn mòn da, mắt: đeo găng và kính bảo hộ, đổ dung dịch và kết tủa vào cốc thải sau thí nghiệm.',
      view: { target: [0.2, 1.0, 0.25], w: 7.4, h: 2.8, el: 18, az: 3 },
      items: [
        KE,
        giaOng('ong'),
        { id: 'tX', kind: 'tube', at: hole(0, 0), tag: 'Mẫu X · 1,5 mL', lop: 'giua', tram: 'ong' },
        { id: 'tY', kind: 'tube', at: hole(0, 2), tag: 'Mẫu Y · 1,5 mL', lop: 'giua', tram: 'ong' },
        { id: 'tZ', kind: 'tube', at: hole(0, 4), tag: 'Mẫu Z · 1,5 mL', lop: 'giua', tram: 'ong' },
        { id: 'quy', kind: 'dropper', at: [-2.4, -0.85], opts: { title: 'Quỳ', name: 'Litmus indicator', pip: true }, tag: 'Quỳ tím', lop: 'sau', tram: 'thu' },
        { id: 'bacl2', kind: 'dropper', at: [-1.2, -0.85], opts: { title: 'BaCl₂', sub: '0,50 M', name: 'Barium chloride', pip: true, clear: true }, tag: 'BaCl₂ 0,50 M', lop: 'sau', tram: 'thu' },
        SINK, WASH, WASTE,
      ],
      init(B) {
        const seed = B.opts.seed || seedPhien();
        B.opts.seed = seed;
        B.data.seed = seed;
        B.data.daQuy = false;
        B.data.daBa = false;
        B.data.gan = {};
        B.data.examOk = false;
        B.data.examSai = false;
        veSat(B);
      },
      steps: [
        {
          id: 'nhoQuy',
          role: 'prepare',
          label: 'Nhỏ 3 giọt quỳ tím vào ba ống X, Y, Z',
          verb: 'drip',
          item: 'quy',
          into: ['tX', 'tY', 'tZ'],
          n: GIOT_QUY_SAT,
          drop: MAU.quyTim,
          during(B) {
            const map = xao(B.data.seed);
            const f0 = B.vessel.tX.fillOf(V_MAU_SAT);
            [['X', 'tX'], ['Y', 'tY'], ['Z', 'tZ']].forEach(([ky, id]) => {
              const v = B.vessel[id];
              if (v.fill > f0 + 1e-4) {
                const kq = thuMauAn(map[ky], true, false);
                v.look(kq.mauHex, 0.72);
                B.tag(id, `Mẫu ${ky} · ${kq.hienTuong}`);
              }
            });
          },
          apply(B) {
            B.data.daQuy = true;
            veSat(B);
          },
        },
        {
          id: 'nhoBa',
          role: 'start',
          label: 'Nhỏ 14 giọt BaCl₂ 0,50 M vào ba ống X, Y, Z',
          verb: 'drip',
          item: 'bacl2',
          into: ['tX', 'tY', 'tZ'],
          n: GIOT_BA_SAT,
          drop: MAU.nuoc,
          needs: ['nhoQuy'],
          during(B) {
            const map = xao(B.data.seed);
            const f0 = B.vessel.tX.fillOf(V_MAU_SAT + GIOT_QUY_SAT * DROP_ML);
            const f1 = B.vessel.tX.fillOf(V_MAU_SAT + (GIOT_QUY_SAT + GIOT_BA_SAT) * DROP_ML);
            [['X', 'tX'], ['Y', 'tY'], ['Z', 'tZ']].forEach(([ky, id]) => {
              const v = B.vessel[id];
              const kq = thuMauAn(map[ky], true, true);
              if (v.fill > f0 + 1e-4) {
                if (kq.coTua) {
                  const k = clamp((v.fill - f0) / Math.max(1e-6, f1 - f0), 0, 1);
                  v.ppt(0.58 * k, MAU.tuaTrang);
                }
                B.tag(id, `Mẫu ${ky} · ${kq.hienTuong}`);
              }
            });
          },
          apply(B) {
            B.data.daBa = true;
            veSat(B);
          },
        },
        taoViecGanSat('X'),
        taoViecGanSat('Y'),
        taoViecGanSat('Z'),
      ],
      rinse: RINSE,
      cols: ['Ống mẫu', 'Quỳ tím', 'Thêm BaCl₂', 'Nhãn đã gán'],
      chem: {
        speed: 1,
        show(B) {
          const D = B.data;
          if (!D || !D.seed) return;
          const map = xao(D.seed);
          [['X', 'tX'], ['Y', 'tY'], ['Z', 'tZ']].forEach(([ky, id]) => {
            const kq = thuMauAn(map[ky], !!D.daQuy, !!D.daBa);
            const dau = D.examOk ? `Mẫu ${ky} (${CONG_THUC[map[ky]]})` : `Mẫu ${ky}`;
            B.tag(id, `${dau} · ${kq.hienTuong}`);
          });
        },
        frame(B, t) {
          veSat(B);
          this.show(B);
          return { done: t >= WINDOW_TUA };
        },
        row(B) {
          const D = B.data;
          const map = xao(D.seed);
          const gan = D.gan || {};
          const items = ['X', 'Y', 'Z'].map((ky) => {
            const kq = thuMauAn(map[ky], !!D.daQuy, !!D.daBa);
            return {
              key: `${D.seed}:${ky}`,
              ky,
              ongMau: `Mẫu ${ky}`,
              quyTim: kq.mauQuy,
              themBa: kq.coTua ? 'kết tủa trắng' : 'không tủa',
              nhanGan: gan[ky] ? CONG_THUC[gan[ky]] : '—',
            };
          });
          return {
            key: `sat:${D.seed}`,
            seed: D.seed,
            level: {},
            ongMau: 'X · Y · Z',
            quyTim: items.map((r) => `${r.ky}: ${r.quyTim}`).join(' · '),
            themBa: items.map((r) => `${r.ky}: ${r.themBa}`).join(' · '),
            nhanGan: items.map((r) => `${r.ky}=${r.nhanGan}`).join(' · '),
            items,
          };
        },
        read(B) {
          const D = B.data || {};
          const map = D.seed ? xao(D.seed) : null;
          const gan = D.gan || {};
          const daGan = ['X', 'Y', 'Z'].filter((k) => gan[k]).length;
          const ht = (ky) => {
            if (!map) return `${fmt(V_MAU_SAT, 1)} mL`;
            const kq = thuMauAn(map[ky], !!D.daQuy, !!D.daBa);
            return kq.hienTuong;
          };
          return {
            label: D.examOk ? 'Kết quả Sát hạch: Đạt' : D.examSai ? 'Kết quả Sát hạch: Chưa đúng' : 'Số ống đã gán nhãn',
            big: `${daGan}/3`,
            unit: 'ống',
            cells: [
              ['Ống X', ht('X')],
              ['Ống Y', ht('Y')],
              ['Ống Z', ht('Z')],
            ],
          };
        },
      },
    },
  ],
};
