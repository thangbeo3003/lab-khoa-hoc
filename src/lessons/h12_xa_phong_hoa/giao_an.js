// Giáo án bài CHEM12-08: Xà phòng hoá chất béo (Hoá 12 · Chương 1 · Bài 2).
// Dùng chung cho cả hai chế độ 2D và 3D; món chuẩn import từ kit/khuon_ban.js, mọi con số lấy từ model.js.

import { fmt } from '../../shell/shell.js';
import { KE, SINK, WASH, WASTE, rinse } from '../../kit/khuon_ban.js';
import {
  C_NAOH, V_NACL, V_NUOC_DC, V_NAOH_CAP_DC, V_OIL_B2, V_OIL_B3,
  T_PHONG, T_B2, T_B3, DRAW_ML, CAP_BOWL, WASTE_ML,
  MUC_NAOH_B2, MUC_TG_B2, MUC_NAOH_B3, MUC_TG_B3,
  MAU, DO_DUC, HIEN_THI, EQ_XP, EQ_DC, CH4_LOI,
  tocDoTua, xaPhongHoa, phaMauHex, mauLopTren, opLopTren,
  duongCong, duDieuKienB2, mucTieu, seedMoi, seedPhien, datDich,
} from './model.js';

export {
  C_NAOH, V_NACL, V_NUOC_DC, V_OIL_B2, V_OIL_B3,
  T_PHONG, T_B2, T_B3, MUC_NAOH_B2, MUC_TG_B2, MUC_NAOH_B3, MUC_TG_B3,
  MAU, HIEN_THI, EQ_XP, EQ_DC, CH4_LOI,
  xaPhongHoa, duongCong, duDieuKienB2, mucTieu, seedMoi, seedPhien, datDich,
};

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const RINSE = rinse(WASTE_ML);

let SEQ = 0;
const nextSeq = () => { SEQ += 1; return SEQ; };

export const VIEC_BUOC = {
  0: ['rotDau2', 'chonKiem2', 'hutNaOH2', 'hutH2O2', 'tg2', 'dun2', 'themNaCl2'],
  1: ['rotDau2', 'chonKiem2', 'hutNaOH2', 'hutH2O2', 'tg2', 'dun2', 'themNaCl2'],
  2: ['rotDau3', 'chonKiem3', 'hutNaOH3', 'tg3', 'dun3', 'themNaCl3'],
};

export const MOI_VIEC_XP = [
  'rotDau2', 'chonKiem2', 'hutNaOH2', 'hutH2O2', 'tg2', 'dun2', 'themNaCl2',
  'rotDau3', 'chonKiem3', 'hutNaOH3', 'tg3', 'dun3', 'themNaCl3',
];

export const COLS_BUOC = {
  1: ['Kiềm · thời gian (85 °C)', 'Chuyển hoá (%)', 'Xà phòng (g)', 'Lớp nổi sau NaCl'],
  2: ['NaOH · thời gian (75 °C)', 'Chuyển hoá (%)', 'Xà phòng (g)', 'Mục tiêu'],
};

export const cauHoiBuoc3 = (mt) => (
  `Xà phòng hoá 12,0 mL dầu ăn ở 75 °C sao cho mức độ chuyển hoá đạt đúng trong khoảng ${mt.lo}–${mt.hi} %.`
);

const TU_CAN_BIET = [
  [
    'Chất béo (triolein)',
    'Trieste của glycerol C₃H₅(OH)₃ với các acid béo; trong bài dầu ăn lỏng được đại diện bằng triolein (C₁₇H₃₃COO)₃C₃H₅, nhẹ hơn nước và không tan trong nước.',
  ],
  [
    'Phản ứng xà phòng hoá',
    'Phản ứng thuỷ phân chất béo trong dung dịch kiềm (như NaOH) khi đun nóng, xảy ra một chiều tạo muối của acid béo (xà phòng, như C₁₇H₃₃COONa) và glycerol C₃H₅(OH)₃.',
  ],
  [
    'Tách muối bằng NaCl bão hoà',
    'Thêm dung dịch NaCl bão hoà vào hỗn hợp sau khi đun để làm giảm độ tan của muối xà phòng và tăng khối lượng riêng lớp nước dưới, giúp lớp xà phòng rắn nổi rõ lên trên; NaCl không phản ứng với chất béo hay xà phòng.',
  ],
  [
    'Mức độ xà phòng hoá (%)',
    'Phần trăm số mol chất béo ban đầu đã phản ứng tạo muối xà phòng; khi thiếu NaOH theo tỉ lệ 1 : 3, mức này bị chặn dưới 100 % dù đun rất lâu.',
  ],
  [
    'Micelle xà phòng',
    'Tập hợp các ion muối acid béo xếp sao cho đuôi kị nước quay vào trong ôm giọt dầu mỡ còn đầu ưa nước quay ra ngoài tan trong nước, giúp cuốn sạch vết dầu khi giặt rửa.',
  ],
];

export const meta = {
  id: 'h12_xa_phong_hoa',
  grade: 'Hoá 12',
  layout: 'full',
  book: {
    code: 'CHEM12-08',
    series: 'Kết nối tri thức',
    chapter: 1,
    chapterTitle: 'Ester – lipid',
    lesson: 2,
    lessonTitle: 'Xà phòng và chất giặt rửa',
    pages: '16',
  },
  title: 'Xà phòng hoá chất béo',
  equation: EQ_XP,
  mainQuestion: 'Khi đun nóng và khuấy đều dầu ăn với dung dịch NaOH đặc trong bát sứ rồi thêm dung dịch NaCl bão hoà, hỗn hợp biến đổi thế nào ở từng giai đoạn, và lượng NaOH cùng thời gian đun ảnh hưởng ra sao tới mức độ xà phòng hoá và lớp xà phòng nổi lên?',
  chain: [
    ['Xà phòng hoá', 'đun khuấy với đủ NaOH rồi thêm NaCl bão hoà cho lớp xà phòng trắng nổi lên'],
    ['Vì sao', 'kiềm cắt liên kết ester một chiều; NaCl bão hoà làm giảm độ tan và tách lớp xà phòng'],
    ['Sát hạch', 'chọn lượng NaOH và thời gian đun đạt mục tiêu ở 75 °C'],
  ],
  disclaimer: 'Bản dựng thử, chưa có giáo viên duyệt. Thí nghiệm theo bài 2 Hoá 12 Kết nối tri thức (lấy qua mô tả của dự án, chưa đối chiếu sách in). Bài đại diện dầu ăn bằng chất béo lỏng triolein (C₁₇H₃₃COO)₃C₃H₅; nồng độ NaOH 10 M, thể tích các chất, nhiệt độ đun, điều kiện Sát hạch và tốc độ chuyển hoá theo thời gian là mô hình minh hoạ do bài tự đặt (thời gian chạy đã rút ngắn so với thật).',
  tu: TU_CAN_BIET,
};

export const steps = [
  {
    short: 'Xem cả phòng',
    bench: null,
    link: [0, 1, 2],
    q: 'Từ dầu ăn lỏng và dung dịch kiềm đặc, làm thế nào tách ra được lớp xà phòng rắn nổi trên mặt bát sứ, và lượng kiềm cùng thời gian đun quyết định điều gì?',
    todo: 'Kéo để xoay nhìn quanh phòng, hoặc chạm vào bàn thí nghiệm để tới gần.',
  },
  {
    short: 'Xà phòng hoá',
    bench: 'xp',
    eq: EQ_XP,
    link: 0,
    q: 'Với 10,0 mL dầu ăn đun ở 85 °C và khuấy liên tục rồi rót 20 mL NaCl bão hoà, có hay không có NaOH, lượng NaOH và thời gian đun làm đổi lớp nổi trên bát sứ và mức độ xà phòng hoá ra sao?',
    todo: 'Rót 10 mL dầu ăn vào bát sứ, chọn lượng rồi dùng ống hút lấy H₂O đối chứng hoặc NaOH 10 M, chọn thời gian, đun trên bếp điện 85 °C và khuấy liên tục rồi rót 20 mL NaCl bão hoà. Rửa bát và chạy đủ 1 cặp lượt H₂O đối chứng và 4 mL NaOH 10 M cùng thời gian đun, 1 cặp cùng lượng NaOH khác thời gian và 1 cặp cùng thời gian khác lượng NaOH; mở tab Đồ thị để so đường cong.',
  },
  {
    short: 'Sát hạch',
    bench: 'xp',
    eq: EQ_XP,
    link: 2,
    q: cauHoiBuoc3(mucTieu(1)),
    todo: 'Rót 12 mL dầu ăn vào bát sứ, chọn lượng rồi dùng ống hút lấy NaOH 10 M, chọn thời gian đun ở 75 °C, đun khuấy rồi rót 20 mL NaCl bão hoà tách lớp. Nếu chưa đạt, bấm Làm lại để nhận mục tiêu mới và vận dụng tỉ lệ 1 : 3 cùng tốc độ theo thời gian để chọn lại.',
  },
];

export const MIX = {
  parts: [
    {
      name: 'Đặt vấn đề',
      sub: 'Quan sát bàn thí nghiệm xà phòng hoá chất béo',
      scenes: [{ n: 'Khám phá phòng thí nghiệm', steps: [0] }],
    },
    {
      name: 'Tiến hành thí nghiệm',
      sub: 'Khảo sát vai trò NaOH, lượng NaOH và thời gian đun ở 85 °C',
      scenes: [
        {
          n: 'Đun dầu ăn với NaOH ở 85 °C',
          sub: 'Rót dầu ăn, lấy H₂O hoặc NaOH 10 M, đun khuấy rồi thêm NaCl bão hoà',
          steps: [1],
          cot: ['dieuKien', 'chuyenHoa', 'xaPhong', 'lopNoi'],
        },
      ],
    },
    {
      name: 'Giải thích',
      sub: 'Liên hệ phản ứng thuỷ phân một chiều, tách muối và micelle',
      chot: 'doc',
      scenes: [
        {
          n: 'Vì sao NaOH cắt liên kết ester và NaCl tách lớp xà phòng?',
          id: 'vi-sao',
          giai: {
            buoc: 1, /* chỉ số mảng steps, đếm từ 0: bước 2 Xà phòng hoá trên lộ trình */
            q: 'Vì sao phải đun nóng, khuấy đều dầu ăn với đủ lượng NaOH, vì sao thêm NaCl bão hoà thì lớp xà phòng mới nổi lên, và xà phòng rửa sạch vết dầu mỡ bằng cách nào?',
            doc: [
              'Dầu ăn không tan và nhẹ hơn nước nên nổi thành lớp riêng phía trên; khuấy liên tục khi đun nóng giúp phân tán giọt dầu tiếp xúc đều với ion OH⁻ và tránh sôi trào bắn kiềm. Ion OH⁻ cắt ba liên kết ester trong phân tử chất béo (C₁₇H₃₃COO)₃C₃H₅ theo chiều thuận một chiều (tỉ lệ 1 : 3), tạo ra glycerol C₃H₅(OH)₃ tan trong nước và ba phân tử muối C₁₇H₃₃COONa (xà phòng). Vì vậy thiếu NaOH thì chất béo không thể phản ứng hết, còn đủ hoặc dư NaOH và đun đủ lâu thì lớp dầu vàng biến mất.',
              'Sau khi đun xong, muối xà phòng phân tán trong hỗn hợp nước – glycerol tạo khối lỏng sệt đồng nhất. Khi thêm dung dịch NaCl bão hoà, nồng độ ion Na⁺ tăng cao làm giảm mạnh độ tan của muối xà phòng đồng thời làm lớp dung dịch bên dưới nặng hơn, nên lớp xà phòng rắn trắng đục tách hẳn và nổi lên trên. Khi giặt rửa, các ion muối acid béo xếp thành hạt micelle có đuôi kị nước bám vào giọt dầu mỡ còn đầu –COO⁻ ưa nước hướng ra ngoài nước, cuốn vết bẩn dầu mỡ rời khỏi bề mặt.',
            ],
            luu: 'Mở tab Đồ thị và tab Số liệu để đối chiếu đường cong xà phòng hoá giữa lượt đối chứng H₂O, lượt thiếu NaOH và các lượt dư NaOH.',
          },
        },
      ],
      sum: 'Xà phòng hoá chất béo bằng NaOH khi đun khuấy là phản ứng một chiều tỉ lệ 1 : 3 tạo muối acid béo và glycerol; dung dịch NaCl bão hoà giúp tách lớp xà phòng rắn nổi lên trên, còn cấu trúc micelle giải thích khả năng cuốn vết dầu của xà phòng.',
    },
    {
      name: 'Vận dụng',
      sub: 'Chọn lượng NaOH và thời gian đạt mục tiêu ở 75 °C',
      chot: 'doc',
      scenes: [
        {
          n: 'Đạt mục tiêu xà phòng hoá ở 75 °C',
          sub: '12,0 mL dầu ăn ở 75 °C · mục tiêu chuyển hoá theo đề',
          steps: [2],
          cot: ['dieuKien', 'chuyenHoa', 'xaPhong', 'mucTieu'],
        },
      ],
      sum: 'Tính đúng lượng kiềm tối thiểu theo tỉ lệ 1 : 3 và phối hợp lượng NaOH dư với thời gian gia nhiệt giúp kiểm soát mức độ xà phòng hoá đạt mục tiêu đề ra.',
    },
  ],
  tu: TU_CAN_BIET,
  tongKet: 'Đun nóng và khuấy đều chất béo với dung dịch NaOH đặc xảy ra phản ứng xà phòng hoá một chiều theo tỉ lệ 1 : 3 tạo muối acid béo (xà phòng) và glycerol; đun lâu hơn giúp phản ứng triệt để hơn, NaOH dư nhiều giúp phản ứng nhanh hơn, còn dung dịch NaCl bão hoà làm tách rõ lớp xà phòng rắn màu trắng đục nổi lên trên.',
};

const fmtGonMl = (v) => (Math.abs(v - Math.round(v)) < 1e-6 ? String(Math.round(v)) : fmt(v, 1));

function moTaLopChip(kq) {
  if (kq.khongXaPhong) return 'chỉ còn dầu vàng';
  return kq.lopTrang ? 'xà phòng trắng nổi' : 'còn váng dầu';
}

function moTaLopBang(kq) {
  if (kq.khongXaPhong) return `Chỉ còn dầu vàng (${fmt(kq.vOilCon, 2)} mL)`;
  if (kq.lopTrang) return 'Xà phòng rắn trắng đục nổi rõ';
  return `Váng xà phòng lẫn ${fmt(kq.vOilCon, 2)} mL dầu`;
}

/* Giữ đồng bộ mặt chất lỏng và hai lớp trong bát sứ ở cả 2D và 3D (kể cả sau applyFade của 3D) */
export function apTrangThaiBat(B) {
  const v = B.vessel && B.vessel.bowl;
  if (!v || B.rinsing) return;
  if (B.run && !B.run.done) return;

  const D = B.data || {};
  const laSH = !!(B.opts && B.opts.step === 2);
  const vOil = laSH ? V_OIL_B3 : V_OIL_B2;

  if (D.daThemNaCl && D.kqSau) {
    const kq = D.kqSau;
    v.mix(0);
    v.look(MAU.nuoc, DO_DUC.nuoc);
    v.layer(
      kq.kLop,
      kq.lopTrang ? MAU.xaPhong : mauLopTren(kq.h),
      kq.lopTrang ? DO_DUC.xaPhong : opLopTren(kq.h),
    );
    return;
  }

  if (D.daDun && D.kqTruoc) {
    const kq = D.kqTruoc;
    v.mix(0);
    if (kq.khongXaPhong) {
      v.look(MAU.nuoc, DO_DUC.nuoc);
      v.layer(kq.kLop, MAU.dau, DO_DUC.dauTruoc);
    } else if (kq.kLop <= 0) {
      v.layer(0);
      v.look(MAU.set, DO_DUC.set);
    } else {
      v.look(MAU.set, DO_DUC.set);
      v.layer(kq.kLop, MAU.dau, DO_DUC.lopMin);
    }
    return;
  }

  if (B.st.hutNaOH2 || B.st.hutH2O2 || B.st.hutNaOH3) {
    const vDd = B.st.hutH2O2 ? V_NUOC_DC : B.level.vNaOH;
    v.mix(0);
    v.look(MAU.nuoc, DO_DUC.nuoc);
    v.layer(vOil / (vOil + vDd), MAU.dau, DO_DUC.dauTruoc);
    return;
  }

  if (!B.seq.busy()) {
    v.mix(0);
    v.layer(0);
    v.look(MAU.dau, DO_DUC.dau);
  }
}

/* Chốt kết quả lượt chạy sau khi rót 20 mL NaCl bão hoà tách lớp */
function xongThemNaCl(B, laSH) {
  const vOil = laSH ? V_OIL_B3 : V_OIL_B2;
  const T = laSH ? T_B3 : T_B2;
  const vNaOH = laSH ? B.level.vNaOH : (B.st.hutH2O2 ? 0 : B.level.vNaOH);
  const tg = B.level.tg;
  const kqSau = xaPhongHoa(vNaOH, tg, T, vOil, true);
  const v = B.vessel.bowl;

  v.setFill(v.fillOf(kqSau.vTong));
  B.data.daThemNaCl = true;
  B.data.kqSau = kqSau;
  apTrangThaiBat(B);

  if (laSH) {
    const seed = (B.opts && B.opts.seed) ?? B.data.seed ?? 1;
    const mt = mucTieu(seed);
    const dat = datDich(kqSau.h, mt);
    B.data.datSh = dat;
    B.data.khoaSh = true;
    const row = {
      key: `${seed}|${vNaOH}|${tg}`,
      seed,
      vNaOH,
      tg,
      T,
      vOil,
      h: kqSau.h,
      hMaxPct: kqSau.hMaxPct,
      mSoapG: kqSau.mSoapG,
      vOilCon: kqSau.vOilCon,
      dat,
      lo: mt.lo,
      hi: mt.hi,
      dieuKien: `${fmt(vNaOH, 1)} mL NaOH 10 M · ${tg} phút`,
      chuyenHoa: `${fmt(kqSau.h, 1)} %`,
      xaPhong: `${fmt(kqSau.mSoapG, 2)} g`,
      mucTieu: `${mt.lo}–${mt.hi} % (${dat ? 'Đạt' : 'Chưa đúng'})`,
    };
    B.data.suKien = { seq: nextSeq(), step: 2, row };
    if (dat) {
      B.say(`Đạt mục tiêu! Với ${fmt(vNaOH, 1)} mL NaOH 10 M đun ${tg} phút ở ${T_B3} °C, chuyển hoá đạt ${fmt(kqSau.h, 1)} % (trong khoảng ${mt.lo}–${mt.hi} %), tách ra ${fmt(kqSau.mSoapG, 2)} g xà phòng.`);
    } else {
      B.say(CH4_LOI);
    }
    return;
  }

  const row = {
    key: `${vNaOH}|${tg}`,
    vNaOH,
    tg,
    T,
    vOil,
    h: kqSau.h,
    hMaxPct: kqSau.hMaxPct,
    mSoapG: kqSau.mSoapG,
    vOilCon: kqSau.vOilCon,
    dieuKien: vNaOH === 0
      ? `0 mL NaOH (${fmtGonMl(V_NUOC_DC)} mL H₂O) · ${tg} phút`
      : `${fmt(vNaOH, 1)} mL NaOH 10 M · ${tg} phút`,
    chuyenHoa: `${fmt(kqSau.h, 1)} %`,
    xaPhong: `${fmt(kqSau.mSoapG, 2)} g`,
    lopNoi: moTaLopBang(kqSau),
  };
  B.data.suKien = { seq: nextSeq(), step: 1, row };

  if (vNaOH === 0) {
    B.say(`Đối chứng H₂O (${tg} phút, ${T_B2} °C): không xảy ra xà phòng hoá (H = 0,0 %), sau khi rót NaCl bão hoà vẫn chỉ còn lớp dầu vàng.`);
  } else if (kqSau.lopTrang) {
    B.say(`Xong (${fmtGonMl(vNaOH)} mL NaOH · ${tg} phút): chuyển hoá đạt ${fmt(kqSau.h, 1)} %, tách rõ lớp xà phòng rắn trắng đục (${fmt(kqSau.mSoapG, 2)} g) nổi lên trên.`);
  } else {
    B.say(`Xong (${fmtGonMl(vNaOH)} mL NaOH · ${tg} phút): chuyển hoá đạt ${fmt(kqSau.h, 1)} % (${fmt(kqSau.mSoapG, 2)} g xà phòng), vẫn còn ${fmt(kqSau.vOilCon, 2)} mL dầu vàng lẫn trong lớp váng nổi.`);
  }
}

export const lab = {
  mode3d: {
    room: { photo: './assets/env_v3/', top: 0x1b1e21, dim: 0.72 },
    props: [
      { kind: 'stool', at: [-2.4, 5.2], opts: { color: 0x4b5563 } },
      { kind: 'stool', at: [2.4, 4.8], opts: { color: 0x4b5563 } },
      { kind: 'coatstand', at: [-22.0, -17.6], ry: 0.5 },
      { kind: 'trolley', at: [18.6, -17.2], ry: -0.2 },
    ],
    overview: { target: [0, 2.2, -1.5], w: 22.0, h: 14.5, el: 22, az: 0, fov: 40, maxDist: 72, cy: 0.5 },
  },
  benches: [
    {
      id: 'xp',
      name: 'Bàn · Xà phòng hoá chất béo',
      short: 'Xà phòng hoá',
      color: MAU.ban,
      at: [0, 0],
      ref: { vNaOH: V_NAOH_CAP_DC, tg: MUC_TG_B2[1] },
      closeup: true,
      closeupHold: HIEN_THI.closeupHold,
      eq: EQ_XP,
      cond(B) {
        if (B && B.opts && B.opts.step === 2) {
          const mt = mucTieu((B.opts && B.opts.seed) ?? (B.data && B.data.seed) ?? 1);
          return `12,0 mL dầu ăn · đun 75 °C và khuấy liên tục · thêm 20 mL NaCl bão hoà · mục tiêu chuyển hoá ${mt.lo}–${mt.hi} %`;
        }
        return '10,0 mL dầu ăn · đun 85 °C và khuấy liên tục · thêm 20 mL NaCl bão hoà · chỉ khác lượng NaOH (hoặc H₂O) và thời gian giữa các lượt';
      },
      text: 'Bát sứ đặt cạnh bếp điện cùng đũa thuỷ tinh khuấy, dầu ăn, dung dịch NaOH 10 M, H₂O đối chứng và dung dịch NaCl bão hoà.',
      textSatHach: 'Bát sứ đặt cạnh bếp điện cùng đũa thuỷ tinh khuấy, dầu ăn, dung dịch NaOH 10 M và dung dịch NaCl bão hoà.',
      note: 'NaOH đặc (10 M) rất ăn da và dễ bắn khi đun sôi: đeo kính, găng tay, khuấy liên tục bằng đũa thuỷ tinh và tránh ghé sát bát sứ nóng; không cầm bát sứ nóng bằng tay, để nguội rồi mới nhấc; chất thải đổ vào cốc thải.',
      view: { target: [0.1, 1.05, 0.25], w: 8.2, h: 2.9, el: 25, az: -4 },
      items: [
        KE,
        { id: 'bowl', kind: 'bowl', at: [-0.4, 0], opts: { cap: CAP_BOWL }, tag: 'Bát sứ · rỗng', lop: 'giua', tram: 'exp' },
        { id: 'plate', kind: 'hotplate', at: [0.8, 0], tag: 'Bếp điện · 25 °C', lop: 'giua', tram: 'exp' },
        {
          id: 'dau',
          kind: 'bottle',
          at: [-3.2, -0.85],
          opts: { title: 'Dầu ăn', sub: '(C₁₇H₃₃COO)₃C₃H₅', name: 'Vegetable oil (triolein)', content: MAU.dauHexSo },
          tag: 'Dầu ăn',
          lop: 'sau',
          tram: 'mau',
        },
        {
          id: 'dH2O',
          kind: 'dropper',
          at: [-2.2, -0.85],
          opts: { title: 'H₂O', sub: 'đối chứng', name: 'Distilled water', pip: true, clear: true },
          tag: 'H₂O · đối chứng',
          lop: 'sau',
          tram: 'mau',
          show: (B) => B.opts.step !== 2,
        },
        {
          id: 'dNaOH',
          kind: 'dropper',
          at: [-1.1, -0.85],
          opts: { title: 'NaOH', sub: '10 M', name: 'Sodium hydroxide', pip: true, clear: true },
          tag: 'NaOH 10 M',
          lop: 'sau',
          tram: 'thu',
        },
        {
          id: 'nacl',
          kind: 'bottle',
          at: [0.0, -0.85],
          opts: { title: 'NaCl', sub: 'bão hoà', name: 'Sodium chloride' },
          tag: 'NaCl bão hoà',
          lop: 'sau',
          tram: 'thu',
        },
        { id: 'rod', kind: 'rod', at: [-1.1, 0.25], tag: 'Đũa thuỷ tinh', lop: 'truoc' },
        SINK,
        WASH,
        WASTE,
      ],
      init(B) {
        const laSH = !!(B.opts && B.opts.step === 2);
        B.level.vNaOH = laSH ? MUC_NAOH_B3[1] : V_NAOH_CAP_DC;
        B.level.tg = laSH ? MUC_TG_B3[1] : MUC_TG_B2[1];
        B.data = {
          seed: laSH ? (B.opts.seed ?? 1) : null,
          tHien: 0,
          daDun: false,
          daThemNaCl: false,
          kqTruoc: null,
          kqSau: null,
          datSh: false,
          khoaSh: false,
          suKien: null,
        };
        if (B.vessel.bowl) {
          B.vessel.bowl.setFill(0);
          B.vessel.bowl.layer(0);
          B.vessel.bowl.mix(0);
          B.vessel.bowl.look(MAU.dau, DO_DUC.dau);
        }
      },
      steps: [
        /* ---------- Bộ việc của Bước 2: Xà phòng hoá (85 °C, 10,0 mL dầu ăn) ---------- */
        {
          id: 'rotDau2',
          role: 'prepare',
          verb: 'pour',
          item: 'dau',
          into: ['bowl'],
          fill: (B) => [0, B.vessel.bowl.fillOf(V_OIL_B2)],
          label: 'Rót 10 mL dầu ăn vào bát sứ',
          apply(B) {
            B.vessel.bowl.setFill(B.vessel.bowl.fillOf(V_OIL_B2));
            apTrangThaiBat(B);
          },
        },
        {
          id: 'chonKiem2',
          role: 'choose',
          var: 'vNaOH',
          verb: 'none',
          repeat: true,
          needs: ['rotDau2'],
          until: 'daHut2',
          label: 'Chọn lượng NaOH 10 M (hoặc H₂O đối chứng)',
          options: MUC_NAOH_B2.map((v) => ({
            v,
            label: v === 0 ? `0 mL NaOH (${fmtGonMl(V_NUOC_DC)} mL H₂O)` : `${fmtGonMl(v)} mL NaOH 10 M`,
          })),
          guard(B) {
            if (B.st.hutNaOH2 || B.st.hutH2O2) {
              return 'Đã hút chất lỏng vào bát sứ: bấm Làm lại nếu muốn chọn lượng khác.';
            }
            return null;
          },
        },
        {
          id: 'hutNaOH2',
          role: 'prepare',
          verb: 'drip',
          item: 'dNaOH',
          into: ['bowl'],
          ml: (B) => B.level.vNaOH,
          drawMl: DRAW_ML,
          drop: MAU.nuoc,
          needs: ['chonKiem2'],
          optional: true,
          until: 'hutH2O2',
          due: (B) => !!B.st.chonKiem2 && B.level.vNaOH > 0 && !B.st.hutNaOH2 && !B.st.hutH2O2,
          label: 'Hút NaOH 10 M vào bát sứ bằng ống hút',
          guard(B) {
            if (B.level.vNaOH <= 0) {
              return 'Đang chọn 0 mL NaOH (đối chứng): hãy bấm nút hút 4 mL H₂O đối chứng.';
            }
            return null;
          },
          during(B, _o, k) {
            const vThem = Math.max(0.01, k * B.level.vNaOH);
            const v = B.vessel.bowl;
            v.look(MAU.nuoc, DO_DUC.nuoc);
            v.layer(V_OIL_B2 / (V_OIL_B2 + vThem), MAU.dau, DO_DUC.dauTruoc);
          },
          apply(B) {
            B.st.daHut2 = true;
            B.vessel.bowl.setFill(B.vessel.bowl.fillOf(V_OIL_B2 + B.level.vNaOH));
            apTrangThaiBat(B);
          },
        },
        {
          id: 'hutH2O2',
          role: 'prepare',
          verb: 'drip',
          item: 'dH2O',
          into: ['bowl'],
          ml: V_NUOC_DC,
          drawMl: DRAW_ML,
          drop: MAU.nuoc,
          needs: ['chonKiem2'],
          optional: true,
          until: 'hutNaOH2',
          due: (B) => !!B.st.chonKiem2 && B.level.vNaOH === 0 && !B.st.hutNaOH2 && !B.st.hutH2O2,
          label: 'Hút 4 mL H₂O (đối chứng) vào bát sứ bằng ống hút',
          guard(B) {
            if (B.level.vNaOH > 0) {
              return 'Đang chọn NaOH 10 M: hãy dùng lọ NaOH 10 M để hút vào bát sứ.';
            }
            return null;
          },
          during(B, _o, k) {
            const vThem = Math.max(0.01, k * V_NUOC_DC);
            const v = B.vessel.bowl;
            v.look(MAU.nuoc, DO_DUC.nuoc);
            v.layer(V_OIL_B2 / (V_OIL_B2 + vThem), MAU.dau, DO_DUC.dauTruoc);
          },
          apply(B) {
            B.st.daHut2 = true;
            B.vessel.bowl.setFill(B.vessel.bowl.fillOf(V_OIL_B2 + V_NUOC_DC));
            apTrangThaiBat(B);
          },
        },
        {
          id: 'tg2',
          role: 'choose',
          var: 'tg',
          verb: 'none',
          repeat: true,
          until: 'dun2',
          label: 'Chọn thời gian trên bếp (85 °C)',
          options: MUC_TG_B2.map((v) => ({ v, label: `${v} phút` })),
          guard(B) {
            if (!B.st.hutNaOH2 && !B.st.hutH2O2) {
              return 'Hãy dùng ống hút cho NaOH 10 M (hoặc H₂O đối chứng) vào bát sứ trước.';
            }
            return null;
          },
        },
        {
          id: 'dun2',
          role: 'start',
          verb: 'stir',
          tool: 'rod',
          vessel: 'bowl',
          item: 'plate',
          temp: T_B2,
          dur: HIEN_THI.durKhuay,
          needs: ['tg2'],
          label: 'Đun bát sứ trên bếp 85 °C và khuấy liên tục',
          guard(B) {
            if (!B.st.hutNaOH2 && !B.st.hutH2O2) {
              return 'Hãy dùng ống hút cho NaOH 10 M (hoặc H₂O đối chứng) vào bát sứ trước khi đun.';
            }
            return null;
          },
        },
        {
          id: 'themNaCl2',
          role: 'prepare',
          verb: 'pour',
          item: 'nacl',
          into: ['bowl'],
          needs: ['dun2'],
          fill: (B) => {
            const vNaOH = B.st.hutH2O2 ? 0 : B.level.vNaOH;
            const kq = xaPhongHoa(vNaOH, B.level.tg, T_B2, V_OIL_B2, true);
            return [B.vessel.bowl.fill, B.vessel.bowl.fillOf(kq.vTong)];
          },
          label: 'Rót 20 mL NaCl bão hoà để tách lớp xà phòng',
          apply(B) {
            xongThemNaCl(B, false);
          },
        },

        /* ---------- Bộ việc của Bước 3: Sát hạch (75 °C, 12,0 mL dầu ăn) ---------- */
        {
          id: 'rotDau3',
          role: 'prepare',
          off: true,
          verb: 'pour',
          item: 'dau',
          into: ['bowl'],
          fill: (B) => [0, B.vessel.bowl.fillOf(V_OIL_B3)],
          label: 'Rót 12 mL dầu ăn vào bát sứ',
          apply(B) {
            B.vessel.bowl.setFill(B.vessel.bowl.fillOf(V_OIL_B3));
            apTrangThaiBat(B);
          },
        },
        {
          id: 'chonKiem3',
          role: 'choose',
          off: true,
          var: 'vNaOH',
          verb: 'none',
          repeat: true,
          needs: ['rotDau3'],
          until: 'hutNaOH3',
          label: 'Chọn lượng NaOH 10 M',
          options: MUC_NAOH_B3.map((v) => ({
            v,
            label: `${fmt(v, 1)} mL NaOH 10 M`,
            off: (B) => !!(B.data && B.data.khoaSh),
          })),
        },
        {
          id: 'hutNaOH3',
          role: 'prepare',
          off: true,
          verb: 'drip',
          item: 'dNaOH',
          into: ['bowl'],
          ml: (B) => B.level.vNaOH,
          drawMl: DRAW_ML,
          drop: MAU.nuoc,
          needs: ['chonKiem3'],
          label: 'Hút NaOH 10 M vào bát sứ bằng ống hút',
          during(B, _o, k) {
            const vThem = Math.max(0.01, k * B.level.vNaOH);
            const v = B.vessel.bowl;
            v.look(MAU.nuoc, DO_DUC.nuoc);
            v.layer(V_OIL_B3 / (V_OIL_B3 + vThem), MAU.dau, DO_DUC.dauTruoc);
          },
          apply(B) {
            B.vessel.bowl.setFill(B.vessel.bowl.fillOf(V_OIL_B3 + B.level.vNaOH));
            apTrangThaiBat(B);
          },
        },
        {
          id: 'tg3',
          role: 'choose',
          off: true,
          var: 'tg',
          verb: 'none',
          repeat: true,
          needs: ['hutNaOH3'],
          until: 'dun3',
          label: 'Chọn thời gian trên bếp (75 °C)',
          options: MUC_TG_B3.map((v) => ({
            v,
            label: `${v} phút`,
            off: (B) => !!(B.data && B.data.khoaSh),
          })),
        },
        {
          id: 'dun3',
          role: 'start',
          off: true,
          verb: 'stir',
          tool: 'rod',
          vessel: 'bowl',
          item: 'plate',
          temp: T_B3,
          dur: HIEN_THI.durKhuay,
          needs: ['tg3'],
          label: 'Đun bát sứ trên bếp 75 °C và khuấy liên tục',
        },
        {
          id: 'themNaCl3',
          role: 'prepare',
          off: true,
          verb: 'pour',
          item: 'nacl',
          into: ['bowl'],
          needs: ['dun3'],
          fill: (B) => {
            const kq = xaPhongHoa(B.level.vNaOH, B.level.tg, T_B3, V_OIL_B3, true);
            return [B.vessel.bowl.fill, B.vessel.bowl.fillOf(kq.vTong)];
          },
          label: 'Rót 20 mL NaCl bão hoà để tách lớp xà phòng',
          apply(B) {
            xongThemNaCl(B, true);
          },
        },
      ],
      rinse: RINSE,
      cols: COLS_BUOC[1],
      chem: {
        speed(B) {
          const laSH = !!(B.opts && B.opts.step === 2);
          return tocDoTua(laSH, B.level.tg);
        },
        show(B) {
          const laSH = !!(B.opts && B.opts.step === 2);
          const T = laSH ? T_B3 : T_B2;
          const dangDun = !!(B.run && !B.run.done);
          const D = B.data || {};
          apTrangThaiBat(B);

          B.tag('plate', `Bếp điện · ${dangDun ? T : T_PHONG} °C`);

          if (dangDun) {
            const tg = B.level.tg;
            const tPhut = Math.min(B.run.t, tg);
            B.tag('bowl', `Bát sứ · Đun ${fmt(tPhut, 1)} phút · ${T} °C`);
            return;
          }

          if (D.daThemNaCl && D.kqSau) {
            const kq = D.kqSau;
            if (laSH) {
              B.tag('bowl', `Bát sứ · ${fmt(kq.vNaOH, 1)} mL NaOH · ${kq.phut} phút · H ${fmt(kq.h, 1)} % · ${fmt(kq.mSoapG, 2)} g xà phòng`);
            } else if (kq.vNaOH === 0) {
              B.tag('bowl', `Bát sứ · H₂O · ${kq.phut} phút · H 0,0 % · chỉ còn dầu vàng`);
            } else {
              B.tag('bowl', `Bát sứ · ${fmtGonMl(kq.vNaOH)} mL NaOH · ${kq.phut} phút · ${fmt(kq.mSoapG, 2)} g xà phòng · ${moTaLopChip(kq)}`);
            }
            return;
          }

          if (D.daDun && D.kqTruoc) {
            const kq = D.kqTruoc;
            if (laSH) {
              B.tag('bowl', `Bát sứ · ${fmt(kq.vNaOH, 1)} mL NaOH · Đun ${kq.phut} phút · ${T} °C · H ${fmt(kq.h, 1)} % (thêm NaCl)`);
            } else if (kq.vNaOH === 0) {
              B.tag('bowl', `Bát sứ · H₂O · Đun ${kq.phut} phút · ${T} °C · tách dầu vàng (thêm NaCl)`);
            } else {
              B.tag('bowl', `Bát sứ · ${fmtGonMl(kq.vNaOH)} mL NaOH · Đun ${kq.phut} phút · ${T} °C · H ${fmt(kq.h, 1)} % (thêm NaCl)`);
            }
            return;
          }

          if (laSH) {
            if (B.st.hutNaOH3) B.tag('bowl', `Bát sứ · 12 mL dầu + ${fmt(B.level.vNaOH, 1)} mL NaOH`);
            else if (B.st.rotDau3) B.tag('bowl', 'Bát sứ · 12 mL dầu ăn');
            else B.tag('bowl', 'Bát sứ · rỗng');
            return;
          }

          if (B.st.hutH2O2) B.tag('bowl', 'Bát sứ · 10 mL dầu + 4 mL H₂O');
          else if (B.st.hutNaOH2) B.tag('bowl', `Bát sứ · 10 mL dầu + ${fmtGonMl(B.level.vNaOH)} mL NaOH`);
          else if (B.st.rotDau2) B.tag('bowl', 'Bát sứ · 10 mL dầu ăn');
          else B.tag('bowl', 'Bát sứ · rỗng');
        },
        frame(B, t) {
          const laSH = !!(B.opts && B.opts.step === 2);
          const vOil = laSH ? V_OIL_B3 : V_OIL_B2;
          const T = laSH ? T_B3 : T_B2;
          const vNaOH = laSH ? B.level.vNaOH : (B.st.hutH2O2 ? 0 : B.level.vNaOH);
          const tg = B.level.tg;
          const tNow = Math.min(t, tg);
          const done = t >= tg;
          const kq = xaPhongHoa(vNaOH, tNow, T, vOil, false);
          const v = B.vessel.bowl;

          B.data.tHien = tNow;

          if (!done) {
            const mauNen = vNaOH === 0 ? MAU.nuoc : phaMauHex(MAU.nuoc, MAU.set, clamp01(kq.h / 100));
            const mauTren = vNaOH === 0 ? MAU.dau : phaMauHex(MAU.dau, MAU.set, clamp01(kq.h / 100));
            const tyLeDau = Math.max(0.05, (vOil * (1 - kq.hFrac)) / kq.vTruoc);
            v.look(mauNen, DO_DUC.set);
            v.layer(tyLeDau, mauTren, DO_DUC.dauTruoc);
            v.mix(DO_DUC.tron);
            this.show(B);
            return { done: false };
          }

          B.data.daDun = true;
          B.data.kqTruoc = kq;
          apTrangThaiBat(B);
          this.show(B);
          return { done: true, end: true };
        },
        read(B) {
          const laSH = !!(B.opts && B.opts.step === 2);
          const T = laSH ? T_B3 : T_B2;
          const vOil = laSH ? V_OIL_B3 : V_OIL_B2;
          const D = B.data || {};
          const dangDun = !!(B.run && !B.run.done);
          const daRotDau = laSH ? !!B.st.rotDau3 : !!B.st.rotDau2;
          const vNaOH = laSH ? B.level.vNaOH : (B.st.hutH2O2 ? 0 : B.level.vNaOH);

          const tHien = dangDun
            ? Math.min(B.run.t, B.level.tg)
            : (D.daDun ? B.level.tg : 0);
          const kqHien = D.daThemNaCl && D.kqSau
            ? D.kqSau
            : (dangDun || D.daDun ? xaPhongHoa(vNaOH, tHien, T, vOil, false) : null);
          const hHien = kqHien ? kqHien.h : 0;

          if (laSH) {
            const mt = mucTieu((B.opts && B.opts.seed) ?? D.seed ?? 1);
            return {
              label: `Thời gian đun trên bếp điện (${T_B3} °C)`,
              big: fmt(tHien, 1),
              unit: 'phút',
              cells: [
                ['Chuyển hoá H', `${fmt(hHien, 1)} %`],
                ['Xà phòng tách ra', D.daThemNaCl && D.kqSau ? `${fmt(D.kqSau.mSoapG, 2)} g` : 'chưa thêm NaCl'],
                ['Mục tiêu', `${mt.lo}–${mt.hi} %`],
              ],
            };
          }

          const vOilConHien = kqHien ? kqHien.vOilCon : (daRotDau ? vOil : 0);
          return {
            label: `Thời gian đun trên bếp điện (${T_B2} °C)`,
            big: fmt(tHien, 1),
            unit: 'phút',
            cells: [
              ['Chuyển hoá H', `${fmt(hHien, 1)} %`],
              ['Xà phòng tạo ra', D.daThemNaCl && D.kqSau ? `${fmt(D.kqSau.mSoapG, 2)} g` : 'chưa thêm NaCl'],
              ['Dầu ăn còn lại', `${fmt(vOilConHien, 2)} mL`],
            ],
          };
        },
      },
    },
  ],
};
