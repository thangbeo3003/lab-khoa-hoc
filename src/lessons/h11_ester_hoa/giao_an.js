/* GIÁO ÁN bài CHEM11-47 · Phản ứng ester hoá: điều chế ethyl acetate (Hoá 11 · Chương 6 · Bài 24 · tr. 150).
   Một giáo án dùng chung cho cả 2D (flat/labset2d.js) và 3D (kit/labset.js).
   Món chuẩn import từ app/src/kit/khuon_ban.js; mọi con số lấy từ model.js; dữ kiện và nguồn ghi ở facts.md. */

import {
  KE, SINK, WASH, WASTE, rinse, giaOng, hole,
} from '../../kit/khuon_ban.js';
import {
  V_ETOH_B2, V_ETOH_B3, T_B2, T_B3, TI_LE_LIST, TG_B2, TG_B3,
  SO_GIOT_XT, V_XT, V_NACL, SPEED_B2, SPEED_B3, DUR_LAC, WASTE_ML,
  FILL_BATH, H_BATH, MAU, HIEN_THI, EQ_ESTER,
  esterHoa, duongCong, duHaiCap, mucTieu, seedMoi, seedPhien, datDich,
} from './model.js';

export {
  V_ETOH_B2, V_ETOH_B3, T_B2, T_B3, TI_LE_LIST, TG_B2, TG_B3,
  SO_GIOT_XT, V_XT, V_NACL, SPEED_B2, SPEED_B3, DUR_LAC, WASTE_ML,
  MAU, HIEN_THI, EQ_ESTER,
  esterHoa, duongCong, duHaiCap, mucTieu, seedMoi, seedPhien, datDich,
};

export const fmt = (x, d = 1) => Number(x).toFixed(d).replace('.', ',');
const nowMs = () => (globalThis.performance ? globalThis.performance.now() : Date.now());
const setT = (B, t, last = false) => {
  const now = nowMs();
  if (!last && B._tAt && now - B._tAt < HIEN_THI.nhipDongHoMs) return;
  B._tAt = now;
  B.clock(t);
};

export const OFF_BUOC_2 = ['choAcid3', 'xt3', 'lac3', 'tg3', 'ngam3', 'themNaCl3'];
export const OFF_BUOC_3 = ['choAcid2', 'xt2', 'lac2', 'tg2', 'ngam2', 'themNaCl2'];

const RINSE = rinse(WASTE_ML);
const NOTE_AN_TOAN = 'H₂SO₄ đặc ăn mòn mạnh gây bỏng nặng; C₂H₅OH và CH₃COOC₂H₅ dễ bay hơi và dễ cháy (sôi dưới 79 °C): chỉ đun cách thuỷ trong cốc nước nóng (không dùng lửa trần), đeo kính và găng, nhỏ H₂SO₄ đặc từ từ dọc thành ống; dung dịch thừa đổ vào cốc thải.';

export const cauHoiSatHach = (mt) => `Điều chế CH₃COOC₂H₅ từ ${fmt(V_ETOH_B3, 1)} mL C₂H₅OH ở ${T_B3} °C sao cho hiệu suất đạt trong khoảng ${mt.lo}–${mt.hi} %.`;

export const meta = {
  id: 'h11_ester_hoa',
  grade: 'Hoá 11',
  layout: 'full',
  book: {
    code: 'CHEM11-47',
    series: 'Kết nối tri thức',
    chapter: 6,
    chapterTitle: 'Hợp chất carbonyl – carboxylic acid',
    lesson: 24,
    lessonTitle: 'Carboxylic acid',
    pages: '150',
  },
  title: 'Phản ứng ester hoá: điều chế CH₃COOC₂H₅',
  equation: EQ_ESTER,
  mainQuestion: 'Khi đun cách thuỷ hỗn hợp CH₃COOH và C₂H₅OH rồi thêm dung dịch NaCl bão hoà, lớp CH₃COOC₂H₅ tách ra và hiệu suất phản ứng biến đổi ra sao theo thời gian khi có hoặc không có xúc tác H₂SO₄ đặc, và khi tăng tỉ lệ CH₃COOH : C₂H₅OH?',
  chain: [
    ['Điều chế ester', 'có H₂SO₄ đặc tạo ester nhanh, thêm NaCl bão hoà tách lớp rõ; dư acid nâng hiệu suất'],
    ['Vì sao', 'phản ứng thuận nghịch, xúc tác tăng tốc, dư chất đầu dịch cân bằng'],
    ['Sát hạch', 'chọn tỉ lệ và thời gian đạt mục tiêu hiệu suất'],
  ],
  disclaimer: 'Bản dựng thử, chưa có giáo viên duyệt. Thí nghiệm theo bài 24 Hoá 11 Kết nối tri thức (lấy qua mô tả của dự án, chưa đối chiếu sách in). Thể tích hoá chất, điều kiện Sát hạch, tốc độ tiến tới cân bằng và phần ester tan vào lớp nước muối là mô hình minh hoạ do bài tự đặt (thời gian trên đồng hồ đã rút ngắn so với thật). Hằng số cân bằng giữ ở K = 4 (bỏ qua phần nước bị lượng nhỏ H₂SO₄ đặc hút); lớp CH₃COOC₂H₅ sau khi thêm NaCl bão hoà được tô ánh vàng rơm nhạt để nhìn rõ vạch phân lớp trên màn hình.',
};

export const steps = [
  {
    short: 'Xem cả phòng',
    bench: null,
    link: [0, 1, 2],
    q: 'Nhiều hương liệu trái cây như mùi chuối, mùi dứa là các ester điều chế từ carboxylic acid và alcohol. Khi đun cách thuỷ CH₃COOH với C₂H₅OH rồi thêm NaCl bão hoà, xúc tác H₂SO₄ đặc, tỉ lệ chất đầu và thời gian ảnh hưởng tới lớp ester và hiệu suất ra sao?',
    todo: 'Kéo để xoay nhìn quanh phòng, hoặc chạm vào bàn thí nghiệm để tới gần.',
    goal: 'Xoay nhìn quanh phòng, hoặc chạm vào bàn thí nghiệm để tới gần.',
  },
  {
    short: 'Điều chế ester',
    bench: 'ester',
    eq: EQ_ESTER,
    link: [0],
    q: 'Ở 70 °C, đường cong hiệu suất và lớp CH₃COOC₂H₅ tách ra sau khi thêm NaCl bão hoà đổi thế nào khi có hoặc không có xúc tác H₂SO₄ đặc, khi tăng tỉ lệ CH₃COOH : C₂H₅OH và khi kéo dài thời gian cách thuỷ?',
    todo: 'Chọn tỉ lệ CH₃COOH : C₂H₅OH để hút CH₃COOH vào hai ống, nhỏ 10 giọt H₂SO₄ đặc vào ống thí nghiệm, lắc đều, chọn thời gian, ngâm cả hai ống vào cốc nước 70 °C rồi nhỏ 3 mL NaCl bão hoà để tách lớp. Rửa dụng cụ và chạy đủ một cặp cùng tỉ lệ khác thời gian và một cặp cùng thời gian khác tỉ lệ; mở tab Đồ thị để đọc đường cong hiệu suất.',
    goal: 'Chạy đủ một cặp cùng tỉ lệ khác thời gian và một cặp cùng thời gian khác tỉ lệ.',
  },
  {
    short: 'Sát hạch',
    bench: 'ester',
    eq: EQ_ESTER,
    link: [2],
    q: 'Điều chế CH₃COOC₂H₅ từ 1,5 mL C₂H₅OH ở 60 °C sao cho hiệu suất đạt trong khoảng mục tiêu đề giao.',
    todo: 'Chọn tỉ lệ CH₃COOH : C₂H₅OH hút vào ống, nhỏ 10 giọt H₂SO₄ đặc, lắc đều, chọn thời gian, ngâm vào cốc nước 60 °C rồi nhỏ 3 mL NaCl bão hoà để tách lớp. Nếu chưa đạt, bấm Làm lại để nhận mục tiêu mới và vận dụng quy luật ở bước 2 để chọn lại tỉ lệ và thời gian.',
    goal: 'Chọn đúng tỉ lệ CH₃COOH : C₂H₅OH và thời gian cách thuỷ ở 60 °C để đạt khoảng hiệu suất mục tiêu.',
  },
];

export const MIX = {
  tu: [
    [
      'Phản ứng ester hoá',
      'Phản ứng thuận nghịch giữa carboxylic acid (CH₃COOH) và alcohol (C₂H₅OH) khi đun nóng có H₂SO₄ đặc làm xúc tác, tạo thành ester (CH₃COOC₂H₅) và H₂O.',
    ],
    [
      'Hiệu suất phản ứng (%)',
      'Tỉ số phần trăm giữa số mol CH₃COOC₂H₅ thực tế tạo thành và số mol tối đa tính theo chất giới hạn (C₂H₅OH); vì phản ứng thuận nghịch nên hiệu suất luôn nhỏ hơn 100 %.',
    ],
    [
      'Hiệu suất cân bằng',
      'Mức hiệu suất cao nhất mà hệ tiến tới ở một tỉ lệ chất đầu cho trước khi tốc độ phản ứng thuận bằng tốc độ phản ứng nghịch; xúc tác giúp tiến tới mức này nhanh hơn nhưng không nâng mức trần này.',
    ],
    [
      'Tách lớp bằng NaCl bão hoà',
      'Khi đun xong, CH₃COOH và C₂H₅OH còn dư tan lẫn với CH₃COOC₂H₅ nên hỗn hợp vẫn một lớp; thêm dung dịch NaCl bão hoà làm tăng khối lượng riêng lớp nước và giảm độ tan của CH₃COOC₂H₅ nên lớp ester nổi rõ lên trên.',
    ],
    [
      'Đun cách thuỷ',
      'Ngâm ống nghiệm trong cốc nước nóng dưới điểm sôi thay vì hơ trực tiếp trên ngọn lửa, giúp giữ nhiệt đều và ngăn hơi C₂H₅OH, CH₃COOC₂H₅ dễ cháy bắt lửa.',
    ],
  ],
  parts: [
    {
      name: 'Đặt vấn đề',
      sub: 'Khám phá phòng thí nghiệm',
      scenes: [{ n: 'Khám phá phòng thí nghiệm', steps: [0] }],
    },
    {
      name: 'Tiến hành thí nghiệm',
      sub: 'Khảo sát xúc tác, tỉ lệ mol và thời gian ở 70 °C',
      scenes: [
        {
          n: 'Phản ứng ester hoá ở 70 °C',
          sub: 'Đun cách thuỷ hai ống và thêm NaCl bão hoà',
          kq: 'đủ hai cặp so sánh',
          steps: [1],
          cot: ['tiLeTg', 'hXt', 'hKxt', 'lopEster'],
        },
      ],
    },
    {
      name: 'Giải thích',
      sub: 'Vì sao thuận nghịch, vai trò xúc tác và NaCl bão hoà',
      scenes: [
        {
          n: 'Vì sao phản ứng ester hoá thuận nghịch',
          id: 'vi-sao',
          giai: {
            /* Chỉ số mảng steps đếm từ 0: bước 2 trên lộ trình = 1 */
            buoc: 1,
            q: 'Vì sao phải có H₂SO₄ đặc và đun cách thuỷ, vì sao phải thêm NaCl bão hoà lớp ester mới nổi lên, vì sao hiệu suất ở tỉ lệ 1 : 1 không đạt 100 %, và vì sao dùng dư CH₃COOH lại tạo nhiều CH₃COOC₂H₅ hơn?',
            doc: [
              'Trong phản ứng ester hoá, nhóm –OH của phân tử CH₃COOH kết hợp với nguyên tử H trong nhóm –OH của phân tử C₂H₅OH tách ra phân tử H₂O, phần còn lại ghép thành CH₃COOC₂H₅. Trong lúc đun, CH₃COOH và C₂H₅OH còn dư tan lẫn hoàn toàn với CH₃COOC₂H₅ nên hỗn hợp vẫn là một lớp đồng nhất; chỉ khi thêm dung dịch NaCl bão hoà, acid và alcohol dư tan vào lớp nước muối nặng hơn phía dưới còn CH₃COOC₂H₅ nhẹ hơn và ít tan nổi thành lớp riêng có mùi thơm phía trên.',
              'Ở nhiệt độ thường hoặc không có xúc tác, phản ứng xảy ra rất chậm; đun cách thuỷ (dưới điểm sôi 77,1 °C của CH₃COOC₂H₅ để tránh cháy) cùng xúc tác H₂SO₄ đặc làm tốc độ tăng mạnh. Tuy nhiên CH₃COOC₂H₅ và H₂O sinh ra lại phản ứng ngược tạo CH₃COOH và C₂H₅OH nên hệ tiến tới cân bằng (K = 4, hiệu suất cân bằng khoảng 67 % ở tỉ lệ 1 : 1). Theo nguyên lí chuyển dịch cân bằng Le Chatelier, dùng dư CH₃COOH làm cân bằng chuyển dịch sang chiều thuận, nâng hiệu suất tính theo C₂H₅OH; ngoài đời H₂SO₄ đặc còn hút bớt H₂O cũng góp phần dịch chuyển cân bằng theo chiều thuận.',
            ],
            luu: 'Mở tab Đồ thị và tab Số liệu để đối chiếu đường cong hiệu suất giữa hai ống có và không có xúc tác, và giữa các tỉ lệ CH₃COOH : C₂H₅OH đã chạy.',
          },
        },
      ],
      sum: 'Ester hoá là phản ứng thuận nghịch: H₂SO₄ đặc và đun cách thuỷ làm tăng nhanh tốc độ tiến tới cân bằng, dùng dư một chất đầu đẩy cân bằng sang chiều thuận để tăng hiệu suất, còn dung dịch NaCl bão hoà giúp tách rõ lớp ester nổi lên trên.',
    },
    {
      name: 'Vận dụng',
      sub: 'Đạt mục tiêu hiệu suất ở 60 °C',
      scenes: [
        {
          n: 'Đạt mục tiêu hiệu suất ở 60 °C',
          sub: 'Chọn tỉ lệ CH₃COOH : C₂H₅OH và thời gian cách thuỷ',
          kq: 'đạt mục tiêu',
          steps: [2],
          cot: ['tiLeTgSat', 'hSat', 'lopSat', 'mucTieu'],
        },
      ],
      sum: 'Phối hợp đúng tỉ lệ mol chất đầu, xúc tác H₂SO₄ đặc và thời gian đun cách thuỷ giúp điều khiển hiệu suất phản ứng ester hoá đạt mục tiêu đề ra.',
    },
  ],
  tongKet: 'Khi đun cách thuỷ CH₃COOH với C₂H₅OH có H₂SO₄ đặc làm xúc tác, phản ứng thuận nghịch tạo CH₃COOC₂H₅ trong hỗn hợp một lớp đồng nhất và tách thành lớp nổi lên trên sau khi thêm dung dịch NaCl bão hoà; xúc tác rút ngắn thời gian tiến tới cân bằng, còn tăng tỉ lệ CH₃COOH : C₂H₅OH làm chuyển dịch cân bằng theo chiều thuận và nâng hiệu suất phản ứng.',
};

function isSat(B) {
  return B.opts && B.opts.step === 2;
}

function mtOf(B) {
  const s = (B.data && B.data.seed) || (B.opts && B.opts.seed) || 1;
  return mucTieu(s);
}

export function taoDongBuoc2(tl, tg) {
  const exp = esterHoa(tl, true, tg, T_B2, V_ETOH_B2, true);
  const ref = esterHoa(tl, false, tg, T_B2, V_ETOH_B2, true);
  return {
    key: `${tl}|${tg}`,
    tiLe: tl,
    tg,
    level: { tiLe: tl, tg },
    tiLeTg: `${tl} : 1 · ${tg} phút`,
    hXt: `${fmt(exp.h, 1)} %`,
    hKxt: `${fmt(ref.h, 1)} %`,
    lopEster: `${fmt(exp.vLop, 2)} mL`,
    hExpSo: exp.h,
    hRefSo: ref.h,
    hCbSo: exp.hCb,
    vLopSo: exp.vLop,
  };
}

export function taoDongBuoc3(tl, tg, mt) {
  const exp = esterHoa(tl, true, tg, T_B3, V_ETOH_B3, true);
  const dat = datDich(exp.h, mt);
  return {
    key: `${tl}|${tg}|${mt.id}`,
    tiLe: tl,
    tg,
    level: { tiLe: tl, tg },
    tiLeTgSat: `${tl} : 1 · ${tg} phút`,
    hSat: `${fmt(exp.h, 1)} %`,
    lopSat: `${fmt(exp.vLop, 2)} mL`,
    mucTieu: `${mt.lo}–${mt.hi} % · ${dat ? 'Đạt' : 'Chưa'}`,
    mtId: mt.id,
    mtLo: mt.lo,
    mtHi: mt.hi,
    hSo: exp.h,
    vLopSo: exp.vLop,
    dat,
  };
}

export const lab = {
  mode3d: {
    room: { photo: './assets/env_v3/', top: 0x1b1e21, dim: 0.72 },
    props: [
      { kind: 'stool', at: [-2.2, 5.2], opts: { color: 0x4b5563 } },
      { kind: 'stool', at: [2.3, 4.6], opts: { color: 0x4b5563 } },
      { kind: 'coatstand', at: [-20.0, -16.0], ry: 0.5 },
      { kind: 'trolley', at: [17.0, -16.0], ry: -0.2 },
    ],
    overview: { target: [0, 2.2, -1.8], w: 18.0, h: 12.0, el: 22, az: 0, fov: 40, maxDist: 60, cy: 0.5 },
  },
  benches: [
    {
      id: 'ester',
      name: 'Bàn 1 · Phản ứng ester hoá',
      short: 'Ester hoá',
      color: MAU.ban,
      at: [0, -3.5],
      ref: { tiLe: TI_LE_LIST[0], tg: TG_B2[0] },
      prefill: true,
      closeup: true,
      closeupHold: HIEN_THI.closeupHold,
      eq: EQ_ESTER,
      cond: (B) => (isSat(B)
        ? `${fmt(V_ETOH_B3, 1)} mL C₂H₅OH + CH₃COOH + ${SO_GIOT_XT} giọt H₂SO₄ đặc · ngâm ${T_B3} °C rồi thêm ${fmt(V_NACL, 0)} mL NaCl bão hoà · mục tiêu hiệu suất ${mtOf(B).lo}–${mtOf(B).hi} %`
        : `mỗi ống ${fmt(V_ETOH_B2, 1)} mL C₂H₅OH + CH₃COOH (tỉ lệ 1 : 1 · 2 : 1 · 3 : 1) · ngâm ${T_B2} °C rồi thêm ${fmt(V_NACL, 0)} mL NaCl bão hoà · chỉ khác xúc tác H₂SO₄ đặc giữa hai ống`),
      text: 'Cho CH₃COOH vào ống chứa sẵn C₂H₅OH, nhỏ xúc tác H₂SO₄ đặc vào ống thí nghiệm, lắc đều, ngâm cách thuỷ rồi nhỏ dung dịch NaCl bão hoà để tách lớp CH₃COOC₂H₅ nổi lên trên.',
      note: NOTE_AN_TOAN,
      view: { target: [0.2, 1.0, 0.2], w: 8.6, h: 2.9, el: 18, az: -4 },
      items: [
        KE,
        giaOng('ong'),
        {
          id: 'tRef',
          kind: 'tube',
          at: hole(0, 1),
          tag: 'Đối chứng · C₂H₅OH 2 mL',
          lop: 'giua',
          tram: 'ong',
          show: (B) => !isSat(B),
        },
        {
          id: 'tExp',
          kind: 'tube',
          at: hole(0, 3),
          tag: 'Thí nghiệm · C₂H₅OH 2 mL',
          lop: 'giua',
          tram: 'ong',
          show: (B) => !isSat(B),
        },
        {
          id: 'tSat',
          kind: 'tube',
          at: hole(0, 2),
          tag: 'Thí nghiệm · C₂H₅OH 1,5 mL',
          lop: 'giua',
          tram: 'ong',
          show: (B) => isSat(B),
        },
        {
          id: 'acid',
          kind: 'dropper',
          at: [-3.0, -0.85],
          opts: { title: 'CH₃COOH', name: 'Acetic acid', pip: true, clear: true },
          tag: 'CH₃COOH',
          lop: 'sau',
          tram: 'mau',
        },
        {
          id: 'h2so4',
          kind: 'dropper',
          at: [-1.8, -0.85],
          opts: { title: 'H₂SO₄', sub: 'đặc', name: 'Sulfuric acid', pip: true },
          tag: 'H₂SO₄ đặc',
          lop: 'sau',
          tram: 'thu',
        },
        {
          id: 'nacl',
          kind: 'dropper',
          at: [-0.8, -0.85],
          opts: { title: 'NaCl', sub: 'bão hoà', name: 'Sodium chloride', pip: true, clear: true },
          tag: 'NaCl bão hoà',
          lop: 'sau',
          tram: 'thu',
        },
        {
          id: 'bath',
          kind: 'beaker',
          at: [-0.8, 0.25],
          opts: { h: H_BATH, fill: FILL_BATH, khoi: true },
          tag: `H₂O · ${T_B2} °C`,
          lop: 'truoc',
        },
        {
          id: 'timer',
          kind: 'timer',
          at: [0.2, 1.1],
          tag: 'Đồng hồ',
          say: 'Đồng hồ tự chạy khi ngâm ống vào cốc nước nóng.',
          lop: 'truoc',
          tram: 'ong',
        },
        SINK,
        WASH,
        WASTE,
      ],
      init(B) {
        const sat = isSat(B);
        B.data.seed = (B.opts && B.opts.seed) || seedPhien();
        B.data.mlChon = null;
        B.data.ketQua = null;
        B.data.ngamXong = false;
        B.data.daThemNaCl = false;
        B.data.row = null;
        B.clock(0);
        if (sat) {
          B.vessel.tRef.clear();
          B.vessel.tRef.mL(0);
          B.vessel.tExp.clear();
          B.vessel.tExp.mL(0);
          B.vessel.tSat.clear();
          B.vessel.tSat.look(MAU.trong, 0.55);
          B.vessel.tSat.mL(V_ETOH_B3);
        } else {
          B.vessel.tSat.clear();
          B.vessel.tSat.mL(0);
          ['tRef', 'tExp'].forEach((id) => {
            B.vessel[id].clear();
            B.vessel[id].look(MAU.trong, 0.55);
            B.vessel[id].mL(V_ETOH_B2);
          });
        }
        B.tag('bath', sat ? `H₂O · ${T_B3} °C` : `H₂O · ${T_B2} °C`);
      },
      steps: [
        /* ----- Bộ việc bước 2 (Tiến hành thí nghiệm · 70 °C) ----- */
        {
          id: 'choAcid2',
          role: 'choose',
          var: 'tiLe',
          label: 'Chọn tỉ lệ CH₃COOH : C₂H₅OH và hút CH₃COOH vào hai ống',
          verb: 'drip',
          item: 'acid',
          into: ['tRef', 'tExp'],
          drawMl: V_ETOH_B2,
          drop: MAU.trong,
          options: TI_LE_LIST.map((tl) => ({
            v: tl,
            ml: tl * V_ETOH_B2,
            label: `${tl} : 1 (${tl * V_ETOH_B2} mL)`,
          })),
          guard(B, o) {
            if (o && o.ml) B.data.mlChon = o.ml;
            return null;
          },
          ml: (B) => B.data.mlChon || (B.level.tiLe || TI_LE_LIST[0]) * V_ETOH_B2,
          apply(B, o) {
            const vTong = V_ETOH_B2 + (o ? o.ml : (B.level.tiLe || TI_LE_LIST[0]) * V_ETOH_B2);
            ['tRef', 'tExp'].forEach((id) => {
              B.vessel[id].look(MAU.trong, 0.55);
              B.vessel[id].mL(vTong);
              B.vessel[id].layer(0);
            });
          },
        },
        {
          id: 'xt2',
          role: 'prepare',
          label: `Nhỏ ${SO_GIOT_XT} giọt H₂SO₄ đặc (xúc tác) vào ống thí nghiệm`,
          verb: 'drip',
          item: 'h2so4',
          into: ['tExp'],
          n: SO_GIOT_XT,
          drop: MAU.acidDac,
          needs: ['choAcid2'],
          apply(B) {
            const tl = B.level.tiLe || TI_LE_LIST[0];
            B.vessel.tExp.mL(V_ETOH_B2 + tl * V_ETOH_B2 + V_XT);
            B.vessel.tExp.layer(0);
          },
        },
        {
          id: 'lac2',
          role: 'prepare',
          label: 'Lắc đều hai ống nghiệm',
          verb: 'shake',
          vessels: ['tRef', 'tExp'],
          dur: DUR_LAC,
          needs: ['xt2'],
        },
        {
          id: 'tg2',
          role: 'choose',
          var: 'tg',
          label: `Chọn thời gian cách thuỷ ở ${T_B2} °C`,
          verb: 'none',
          repeat: true,
          needs: ['lac2'],
          until: 'ngam2',
          options: TG_B2.map((m) => ({ v: m, label: `${m} phút` })),
        },
        {
          id: 'ngam2',
          role: 'start',
          label: `Ngâm hai ống vào cốc nước ${T_B2} °C (đồng hồ chạy)`,
          verb: 'dip',
          item: 'bath',
          vessels: ['tRef', 'tExp'],
          needs: ['tg2'],
        },
        {
          id: 'themNaCl2',
          role: 'prepare',
          label: `Nhỏ ${fmt(V_NACL, 0)} mL NaCl bão hoà vào hai ống để tách lớp ester`,
          verb: 'drip',
          item: 'nacl',
          into: ['tRef', 'tExp'],
          ml: V_NACL,
          drawMl: V_NACL,
          drop: MAU.trong,
          needs: ['ngam2'],
          apply(B) {
            const tl = B.level.tiLe || TI_LE_LIST[0];
            const tg = B.level.tg || TG_B2[0];
            const exp = esterHoa(tl, true, tg, T_B2, V_ETOH_B2, true);
            const ref = esterHoa(tl, false, tg, T_B2, V_ETOH_B2, true);
            B.vessel.tRef.look(MAU.trong, 0.55);
            B.vessel.tRef.mL(ref.vTong);
            B.vessel.tRef.layer(0);
            B.vessel.tExp.look(MAU.trong, 0.55);
            B.vessel.tExp.mL(exp.vTong);
            B.vessel.tExp.layer(exp.kLop, MAU.ester, MAU.esterOpacity);
            B.data.daThemNaCl = true;
            B.data.ketQua = { phut: tg, tiLe: tl, tg, T: T_B2, vEtoh: V_ETOH_B2, exp, ref };
            B.data.row = taoDongBuoc2(tl, tg);
          },
        },

        /* ----- Bộ việc bước 3 (Sát hạch · 60 °C) ----- */
        {
          id: 'choAcid3',
          role: 'choose',
          var: 'tiLe',
          off: true,
          label: 'Chọn tỉ lệ CH₃COOH : C₂H₅OH và hút CH₃COOH vào ống',
          verb: 'drip',
          item: 'acid',
          into: ['tSat'],
          drawMl: V_ETOH_B3,
          drop: MAU.trong,
          options: TI_LE_LIST.map((tl) => ({
            v: tl,
            ml: tl * V_ETOH_B3,
            label: `${tl} : 1 · ${fmt(tl * V_ETOH_B3, 1)} mL`,
          })),
          guard(B, o) {
            if (o && o.ml) B.data.mlChon = o.ml;
            return null;
          },
          ml: (B) => B.data.mlChon || (B.level.tiLe || TI_LE_LIST[0]) * V_ETOH_B3,
          apply(B, o) {
            const vTong = V_ETOH_B3 + (o ? o.ml : (B.level.tiLe || TI_LE_LIST[0]) * V_ETOH_B3);
            B.vessel.tSat.look(MAU.trong, 0.55);
            B.vessel.tSat.mL(vTong);
            B.vessel.tSat.layer(0);
          },
        },
        {
          id: 'xt3',
          role: 'prepare',
          off: true,
          label: `Nhỏ ${SO_GIOT_XT} giọt H₂SO₄ đặc (xúc tác) vào ống`,
          verb: 'drip',
          item: 'h2so4',
          into: ['tSat'],
          n: SO_GIOT_XT,
          drop: MAU.acidDac,
          needs: ['choAcid3'],
          apply(B) {
            const tl = B.level.tiLe || TI_LE_LIST[0];
            B.vessel.tSat.mL(V_ETOH_B3 + tl * V_ETOH_B3 + V_XT);
            B.vessel.tSat.layer(0);
          },
        },
        {
          id: 'lac3',
          role: 'prepare',
          off: true,
          label: 'Lắc đều ống nghiệm',
          verb: 'shake',
          vessels: ['tSat'],
          dur: DUR_LAC,
          needs: ['xt3'],
        },
        {
          id: 'tg3',
          role: 'choose',
          var: 'tg',
          off: true,
          label: `Chọn thời gian cách thuỷ ở ${T_B3} °C`,
          verb: 'none',
          repeat: true,
          needs: ['lac3'],
          until: 'ngam3',
          options: TG_B3.map((m) => ({ v: m, label: `${m} phút` })),
        },
        {
          id: 'ngam3',
          role: 'start',
          off: true,
          label: `Ngâm ống vào cốc nước ${T_B3} °C (đồng hồ chạy)`,
          verb: 'dip',
          item: 'bath',
          vessels: ['tSat'],
          needs: ['tg3'],
        },
        {
          id: 'themNaCl3',
          role: 'prepare',
          off: true,
          label: `Nhỏ ${fmt(V_NACL, 0)} mL NaCl bão hoà vào ống để tách lớp ester`,
          verb: 'drip',
          item: 'nacl',
          into: ['tSat'],
          ml: V_NACL,
          drawMl: V_NACL,
          drop: MAU.trong,
          needs: ['ngam3'],
          apply(B) {
            const tl = B.level.tiLe || TI_LE_LIST[0];
            const tg = B.level.tg || TG_B3[0];
            const mt = mtOf(B);
            const exp = esterHoa(tl, true, tg, T_B3, V_ETOH_B3, true);
            B.vessel.tSat.look(MAU.trong, 0.55);
            B.vessel.tSat.mL(exp.vTong);
            B.vessel.tSat.layer(exp.kLop, MAU.ester, MAU.esterOpacity);
            B.data.daThemNaCl = true;
            B.data.ketQua = { phut: tg, tiLe: tl, tg, T: T_B3, vEtoh: V_ETOH_B3, exp, ref: null };
            B.data.row = taoDongBuoc3(tl, tg, mt);
          },
        },
      ],
      rinse: RINSE,
      cols: ['Tỉ lệ · thời gian', 'Có H₂SO₄ đặc (H %)', 'Không xúc tác (H %)', 'Lớp ester (mL)'],
      chem: {
        speed: (B) => (isSat(B) ? SPEED_B3 : SPEED_B2),
        show(B) {
          const sat = isSat(B);
          const tl = B.level.tiLe || TI_LE_LIST[0];
          const kq = B.data && B.data.ketQua;
          B.tag('bath', sat ? `H₂O · ${T_B3} °C` : `H₂O · ${T_B2} °C`);
          if (sat) {
            if (B.data.daThemNaCl && kq) {
              B.tag('tSat', `Thí nghiệm · ${kq.tiLe} : 1 · ${kq.tg} phút · H ${fmt(kq.exp.h, 1)} % · ester ${fmt(kq.exp.vLop, 2)} mL (mùi thơm)`);
            } else if (B.data.ngamXong && kq) {
              B.tag('tSat', `Thí nghiệm · ${kq.tiLe} : 1 · ${kq.tg} phút · H ${fmt(kq.exp.h, 1)} % · 1 lớp`);
            } else if (B.run && kq) {
              B.tag('tSat', `Thí nghiệm · ${kq.tiLe} : 1 · H ${fmt(kq.exp.h, 1)} % · 1 lớp`);
            } else if (B.st.lac3) {
              B.tag('tSat', `Thí nghiệm · ${tl} : 1 · H₂SO₄ đặc · đã lắc`);
            } else if (B.st.xt3) {
              B.tag('tSat', `Thí nghiệm · ${tl} : 1 · đã thêm H₂SO₄ đặc`);
            } else if (B.st.choAcid3) {
              B.tag('tSat', `Thí nghiệm · ${tl} : 1 · ${fmt(V_ETOH_B3 + tl * V_ETOH_B3, 1)} mL`);
            } else {
              B.tag('tSat', 'Thí nghiệm · C₂H₅OH 1,5 mL');
            }
            return;
          }

          if (B.data.daThemNaCl && kq) {
            B.tag('tRef', `Đối chứng · không xúc tác · ${kq.tg} phút · H ${fmt(kq.ref.h, 1)} % · chưa tách lớp`);
            B.tag('tExp', `Thí nghiệm · ${kq.tiLe} : 1 · ${kq.tg} phút · H ${fmt(kq.exp.h, 1)} % · ester ${fmt(kq.exp.vLop, 2)} mL (mùi thơm)`);
          } else if (B.data.ngamXong && kq) {
            B.tag('tRef', `Đối chứng · ${kq.tg} phút · 1 lớp (thêm NaCl)`);
            B.tag('tExp', `Thí nghiệm · ${kq.tiLe} : 1 · ${kq.tg} phút · H ${fmt(kq.exp.h, 1)} % · 1 lớp`);
          } else if (B.run && kq) {
            B.tag('tRef', `Đối chứng · đang ngâm ${T_B2} °C · 1 lớp`);
            B.tag('tExp', `Thí nghiệm · ${kq.tiLe} : 1 · H ${fmt(kq.exp.h, 1)} % · 1 lớp`);
          } else if (B.st.lac2) {
            B.tag('tRef', `Đối chứng · ${tl} : 1 · đã lắc đều`);
            B.tag('tExp', `Thí nghiệm · ${tl} : 1 · H₂SO₄ đặc · đã lắc`);
          } else if (B.st.xt2) {
            B.tag('tRef', `Đối chứng · ${tl} : 1 · không xúc tác`);
            B.tag('tExp', `Thí nghiệm · ${tl} : 1 · đã thêm H₂SO₄ đặc`);
          } else if (B.st.choAcid2) {
            const vH = fmt(V_ETOH_B2 + tl * V_ETOH_B2, 1);
            B.tag('tRef', `Đối chứng · ${tl} : 1 · ${vH} mL`);
            B.tag('tExp', `Thí nghiệm · ${tl} : 1 · ${vH} mL`);
          } else {
            B.tag('tRef', 'Đối chứng · C₂H₅OH 2 mL');
            B.tag('tExp', 'Thí nghiệm · C₂H₅OH 2 mL');
          }
        },
        frame(B, t) {
          const sat = isSat(B);
          const T = sat ? T_B3 : T_B2;
          const vEtoh = sat ? V_ETOH_B3 : V_ETOH_B2;
          const tl = B.level.tiLe || TI_LE_LIST[0];
          const tg = B.level.tg || (sat ? TG_B3[0] : TG_B2[0]);
          const tEnd = tg * HIEN_THI.giayMoiPhut;
          const tNow = Math.min(t, tEnd);
          const phut = tNow / HIEN_THI.giayMoiPhut;
          const exp = esterHoa(tl, true, phut, T, vEtoh, false);
          const ref = sat ? null : esterHoa(tl, false, phut, T, vEtoh, false);

          /* Trong suốt quá trình đun cách thuỷ giữ một lớp đồng nhất (Đ5) */
          if (sat) {
            B.vessel.tSat.layer(0);
          } else {
            B.vessel.tRef.layer(0);
            B.vessel.tExp.layer(0);
          }

          B.data.ketQua = { phut, tiLe: tl, tg, T, vEtoh, exp, ref };
          const fin = t >= tEnd;
          setT(B, tNow, fin);

          if (fin) {
            B.data.ngamXong = true;
            /* Đưa ống nghiệm về đúng lỗ giá trước khi nhỏ NaCl bão hoà (lệnh B.home chính thức) */
            if (sat) B.home('tSat');
            else B.home('tRef', 'tExp');
            this.show(B);
            return { done: true, end: true };
          }
          this.show(B);
          return { done: false };
        },
        row(B) {
          return (B.data && B.data.row) || null;
        },
        read(B) {
          const sat = isSat(B);
          const kq = B.data && B.data.ketQua;
          const phut = kq ? kq.phut : 0;
          if (sat) {
            const mt = mtOf(B);
            return {
              label: `Đồng hồ cách thuỷ ${T_B3} °C`,
              big: fmt(phut, 1),
              unit: 'phút',
              cells: [
                ['Hiệu suất đo', kq ? `${fmt(kq.exp.h, 1)} %` : '—'],
                ['Lớp ester', B.data.daThemNaCl && kq ? `${fmt(kq.exp.vLop, 2)} mL` : kq ? 'chưa thêm NaCl' : '—'],
                ['Mục tiêu', `${mt.lo}–${mt.hi} %`],
              ],
            };
          }
          return {
            label: `Đồng hồ cách thuỷ ${T_B2} °C`,
            big: fmt(phut, 1),
            unit: 'phút',
            cells: [
              ['Có H₂SO₄ đặc', kq ? `${fmt(kq.exp.h, 1)} %` : '—'],
              ['Không xúc tác', kq && kq.ref ? `${fmt(kq.ref.h, 1)} %` : '—'],
              ['Lớp ester (TN)', B.data.daThemNaCl && kq ? `${fmt(kq.exp.vLop, 2)} mL` : kq ? 'chưa thêm NaCl' : '—'],
            ],
          };
        },
      },
    },
  ],
};
