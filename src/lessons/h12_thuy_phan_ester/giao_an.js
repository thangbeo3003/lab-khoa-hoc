/* GIÁO ÁN · bài CHEM12-07: Thuỷ phân ester trong môi trường acid và base (Hoá 12 · Chương 1 · Bài 1).
   Một giáo án dùng chung cho cả 2D (flat/labset2d.js) và 3D (kit/labset.js).
   Món chuẩn import từ kit/khuon_ban.js; mọi con số và kết quả hoá học lấy từ model.js; dữ kiện ghi ở facts.md. */

import { fmt } from '../../shell/shell.js';
import {
  KE, SINK, WASH, WASTE, rinse, giaOng, hole,
} from '../../kit/khuon_ban.js';
import {
  V_DD, V_ESTER_TIEN_HANH, V_ESTER_SAT_HACH,
  C_H2SO4, C_NAOH, NHIET_SOI_ESTER,
  NHIET_DOI_CHUNG, NHIET_BUOC_2, DS_TG_BUOC_2, TG_BAT_BUOC_BUOC_2, TG_MAC_DINH,
  DS_NHIET_BUOC_3, NHIET_BAT_BUOC_BUOC_3, NHIET_MAC_DINH, TG_BUOC_3,
  NHIET_SAT_HACH, TG_SAT_HACH,
  SPEED_CHEM, PHUT_SANG_GIAY, THOI_LUONG_LAC, WASTE_ML,
  CAO_COC_BATH, FILL_BATH, MAU, DO_DUC,
  DS_MOI_TRUONG, CONG_THUC_MT, KY_HIEU_AN, LOI_BAO_CH4,
  thoiGianMatHetBase, trangThaiEster, xao, seedDauPhien, seedMoi, kiemNhan,
} from './model.js';

export {
  V_DD, V_ESTER_TIEN_HANH, V_ESTER_SAT_HACH,
  C_H2SO4, C_NAOH, NHIET_SOI_ESTER,
  NHIET_DOI_CHUNG, NHIET_BUOC_2, DS_TG_BUOC_2, TG_BAT_BUOC_BUOC_2, TG_MAC_DINH,
  DS_NHIET_BUOC_3, NHIET_BAT_BUOC_BUOC_3, NHIET_MAC_DINH, TG_BUOC_3,
  NHIET_SAT_HACH, TG_SAT_HACH,
  DS_MOI_TRUONG, CONG_THUC_MT, KY_HIEU_AN, LOI_BAO_CH4,
  trangThaiEster, xao, seedDauPhien, seedMoi, kiemNhan,
};

const clamp = (x) => Math.min(1, Math.max(0, x));
const trongLuot = (B, tid) => !B.solo || B.solo === tid;
const ml2 = (x) => fmt(x, 2);
const ml1 = (x) => fmt(x, 1);
const ml0 = (x) => fmt(x, 0);

let eventSeq = 0;
const nextSeq = () => {
  eventSeq += 1;
  return eventSeq;
};

/* Đổi số trên đồng hồ tối đa khoảng 5 lần mỗi giây để số không nháy, khung cuối chốt đúng số */
const setT = (B, t, last = false) => {
  const now = performance.now();
  if (!last && B._tAt && now - B._tAt < 180) return;
  B._tAt = now;
  B.clock(t);
};

/* Áp mực chất lỏng tổng và lớp ester phía trên lên một ống nghiệm (khi kLop = 0 thì xoá vạch phân lớp) */
function veOngEster(v, st) {
  if (!v) return;
  v.mL(st.vTong);
  v.look(MAU.nuoc, DO_DUC.nuoc);
  v.layer(st.kLop, MAU.ester, DO_DUC.ester);
}

/* Đặt ống nghiệm về trạng thái mở bước: có sẵn 4,0 mL dung dịch không màu, không phân lớp */
function datOngMoBuoc(B, ids, vEsterMuc) {
  ids.forEach((tid) => {
    const v = B.vessel[tid];
    if (!v) return;
    v.mL(V_DD + vEsterMuc);
    const fDich = v.fill;
    v.mL(V_DD);
    const f0 = v.fill;
    B.data.dripFill[tid] = [f0, Math.max(1e-6, fDich - f0)];
    v.layer(0);
    v.look(MAU.nuoc, DO_DUC.nuoc);
  });
}

export const EQ_BUOC_2 =
  'CH₃COOC₂H₅ + H₂O ⇌ CH₃COOH + C₂H₅OH (H⁺, t°) · CH₃COOC₂H₅ + NaOH → CH₃COONa + C₂H₅OH (t°)';
export const EQ_BUOC_3 =
  'CH₃COOC₂H₅ + H₂O ⇌ CH₃COOH + C₂H₅OH (H₂SO₄, t°)';

export const COLS_BUOC = {
  1: [`Thời gian (${NHIET_BUOC_2} °C)`, 'Ống H₂O (mL ester)', 'Ống H₂SO₄ (mL ester)', 'Ống NaOH (mL ester)'],
  2: [`Nhiệt độ (${TG_BUOC_3} phút)`, `Đối chứng ${NHIET_DOI_CHUNG} °C`, 'Ống thí nghiệm', 'Lượng ester đã giảm'],
  3: ['Ống', `Sau ${TG_SAT_HACH} phút (${NHIET_SAT_HACH} °C)`, 'Nhãn đã chọn', 'Kết quả'],
};

export const VIEC_MT = {
  buoc2: ['them2', 'lac2', 'tg', 'ngam2'],
  buoc4: ['them4', 'lac4', 'ngam4', 'nX', 'nY', 'nZ'],
};

const ONG_BUOC_2 = [
  ['tW', 'H2O', `Đối chứng · H₂O ${ml0(V_DD)} mL`, 'H₂O'],
  ['tAcid', 'H2SO4', `Acid · H₂SO₄ ${ml0(C_H2SO4)} M · ${ml0(V_DD)} mL`, 'H₂SO₄'],
  ['tBase', 'NaOH', `Kiềm · NaOH ${ml0(C_NAOH)} M · ${ml0(V_DD)} mL`, 'NaOH'],
];

const ONG_SAT_HACH = [
  ['tX', 'X'],
  ['tY', 'Y'],
  ['tZ', 'Z'],
];

/* Dựng bảng 3 dòng của bước 4 Sát hạch: cột Kết quả để trống tới khi đạt, sau khi đạt mới ghi chất từng ống */
function phatBangSatHach(B) {
  if (!B.opts.satHach) return;
  if (!B.data.xongNgam) {
    B.data.suKien = { seq: nextSeq(), rows: [], dat: false, seed: B.data.seed };
    return;
  }
  const dat = !!B.data.datSatHach;
  const rows = ONG_SAT_HACH.map(([tid, k]) => {
    const mt = B.data.de[k];
    const st = trangThaiEster(mt, NHIET_SAT_HACH, TG_SAT_HACH, V_ESTER_SAT_HACH);
    const sau12Phut = st.matHetLop
      ? `mất hết lớp ester (${ml2(0)} mL)`
      : `còn lớp ester ${ml2(st.vCon)} mL`;
    const nhanChon = B.st['n' + k] ? CONG_THUC_MT[B.level['n' + k]] : '—';
    const ketQua = dat ? CONG_THUC_MT[mt] : '';
    return {
      key: `${B.data.seed}|${k}`,
      seed: B.data.seed,
      ong: `Ống ${k}`,
      sau12Phut,
      nhanChon,
      ketQua,
      dat3: dat,
      cond: `Ống ${k}`,
      exp: sau12Phut,
      ref: nhanChon,
      ratio: ketQua,
      cols: [`Ống ${k}`, sau12Phut, nhanChon, ketQua],
    };
  });
  B.data.suKien = { seq: nextSeq(), rows, dat, seed: B.data.seed };
}

/* Tạo một việc gán nhãn cho ống X, Y hoặc Z ở bước 4 Sát hạch */
function viecGanNhan(kyHieu) {
  const stepId = 'n' + kyHieu;
  return {
    id: stepId,
    role: 'choose',
    var: stepId,
    group: 'nhan',
    verb: 'none',
    off: true,
    free: true,
    repeat: true,
    needs: ['ngam4'],
    label: `Gán nhãn ống ${kyHieu}`,
    options: DS_MOI_TRUONG.map((mt) => ({
      v: mt,
      label: CONG_THUC_MT[mt],
      off: (B) => !!(B.data.khoaSatHach || B.data.datSatHach),
    })),
    guard(B) {
      if (!B.data.xongNgam) {
        return `Hãy ngâm 3 ống X, Y, Z ở ${NHIET_SAT_HACH} °C hết ${TG_SAT_HACH} phút trước khi gán nhãn.`;
      }
      if (B.data.datSatHach) {
        return 'Đã gán đúng cả 3 ống. Bấm Làm lại nếu muốn thử bộ mẫu mới.';
      }
      if (B.data.khoaSatHach) {
        return LOI_BAO_CH4;
      }
      return null;
    },
    apply(B) {
      B.data.vuaGan = kyHieu;
      const duBa = KY_HIEU_AN.every((k) => B.st['n' + k]);
      if (!duBa) {
        phatBangSatHach(B);
        return;
      }
      const gan = Object.fromEntries(KY_HIEU_AN.map((k) => [k, B.level['n' + k]]));
      const kq = kiemNhan(gan, B.data.seed);
      if (kq.dat) {
        B.data.datSatHach = true;
        B.data.khoaSatHach = false;
        phatBangSatHach(B);
        const chiTiet = KY_HIEU_AN.map((k) => `${k} là ${CONG_THUC_MT[gan[k]]}`).join(', ');
        B.say(`Đúng cả 3 ống: ${chiTiet}.`);
      } else {
        B.data.khoaSatHach = true;
        phatBangSatHach(B);
        B.say(LOI_BAO_CH4);
      }
    },
  };
}

export const meta = {
  id: 'h12_thuy_phan_ester',
  grade: 'Hoá 12',
  layout: 'full',
  book: {
    code: 'CHEM12-07',
    series: 'Kết nối tri thức',
    chapter: 1,
    chapterTitle: 'Ester – lipid',
    lesson: 1,
    lessonTitle: 'Ester – Lipid',
    pages: '8',
  },
  title: 'Thuỷ phân ester: thuận nghịch trong acid, một chiều trong kiềm',
  equation: 'CH₃COOC₂H₅ + H₂O ⇌ CH₃COOH + C₂H₅OH · CH₃COOC₂H₅ + NaOH → CH₃COONa + C₂H₅OH',
  mainQuestion:
    'Đun cách thuỷ CH₃COOC₂H₅ trong H₂O, dung dịch H₂SO₄ và dung dịch NaOH, tốc độ và mức độ mỏng đi của lớp ester khác nhau thế nào, và khi đổi nhiệt độ thì tốc độ thuỷ phân thay đổi ra sao?',
  chain: [
    ['Môi trường · 60 °C', 'NaOH mất hết lớp, H₂SO₄ tiến dần tới cân bằng, vẫn còn lớp ester'],
    ['Nhiệt độ · H₂SO₄', '40 °C chậm hơn 60 °C'],
    ['Vì sao', 'acid thuận nghịch, OH⁻ một chiều'],
    ['Sát hạch', 'nhận ra 3 ống môi trường'],
  ],
  disclaimer:
    'Bản dựng thử, chưa có giáo viên duyệt. Thí nghiệm theo bài 1 Hoá 12 Kết nối tri thức (lấy qua mô tả và kịch bản dự án, chưa đối chiếu sách in). Nồng độ dung dịch, điều kiện Sát hạch và tốc độ giảm lớp ester theo thời gian là mô hình minh hoạ do bài tự đặt (thời gian trên đồng hồ đã rút ngắn so với thật). Mô hình bỏ qua phần ester tan vào lớp nước. Lớp CH₃COOC₂H₅ được tô ánh vàng rơm nhạt để nhìn rõ ranh giới hai lớp chất lỏng trên màn hình.',
};

export const steps = [
  {
    short: 'Xem cả phòng',
    bench: null,
    link: [0, 1, 2, 3],
    q: 'Một số dược phẩm mang nhóm chức ester nếu để nơi nóng ẩm lâu ngày sẽ bị biến đổi. Môi trường acid, môi trường kiềm và nhiệt độ làm ester thuỷ phân khác nhau ra sao?',
    todo: 'Kéo để xoay nhìn quanh phòng, hoặc chạm vào một bàn để tới gần.',
    goal: 'Xoay nhìn quanh phòng, hoặc chạm vào một bàn để tới gần.',
  },
  {
    short: `Môi trường · ${NHIET_BUOC_2} °C`,
    bench: 'mt',
    eq: EQ_BUOC_2,
    link: 0,
    q: 'Cùng 2,0 mL CH₃COOC₂H₅ ngâm cách thuỷ ở 60 °C trong H₂O, dung dịch H₂SO₄ và dung dịch NaOH, lớp ester ở ống nào mỏng đi nhanh nhất và ống nào mất hẳn lớp ester?',
    todo: 'Hút thêm 2,0 mL CH₃COOC₂H₅ vào cả 3 ống, lắc đều, chọn thời gian rồi ngâm vào cốc nước 60 °C. Rửa dụng cụ và chạy đủ cả hai mốc 5 phút và 15 phút (có thể thử thêm mốc 10 phút).',
    goal: 'Chạy đủ hai mốc 5 phút và 15 phút ở 60 °C để so tốc độ và mức độ giảm lớp ester.',
  },
  {
    short: 'Nhiệt độ · H₂SO₄',
    bench: 'nhiet',
    eq: EQ_BUOC_3,
    link: 1,
    q: 'Giữ cùng môi trường H₂SO₄, hạ nhiệt độ cốc nước từ 60 °C xuống 40 °C (so với ống đối chứng 25 °C) thì lớp ester mỏng đi nhanh hay chậm hơn?',
    todo: 'Hút thêm 2,0 mL CH₃COOC₂H₅ vào hai ống H₂SO₄, lắc đều, chọn nhiệt độ cốc nước rồi ngâm ống thí nghiệm 15 phút. Rửa ống và chạy đủ cả hai mức 40 °C và 60 °C.',
    goal: 'Chạy đủ hai mức nhiệt 40 °C và 60 °C để đối chiếu tốc độ giảm lớp ester.',
  },
  {
    short: 'Sát hạch',
    bench: 'mt',
    eq: '',
    link: 3,
    q: 'Ba ống X, Y, Z chứa sẵn 4,0 mL một trong ba môi trường H₂O, H₂SO₄, NaOH nhưng đã mất nhãn. Ống nào chứa môi trường nào?',
    todo: 'Hút thêm 1,5 mL CH₃COOC₂H₅ vào cả 3 ống X, Y, Z, lắc đều, ngâm vào cốc nước 65 °C trong 12 phút, quan sát lớp ester còn lại rồi gán nhãn cho cả 3 ống.',
    goal: 'Ngâm 3 ống ở 65 °C trong 12 phút và gán đúng cả 3 nhãn H₂O, H₂SO₄, NaOH.',
  },
];

export const MIX = {
  tu: [
    [
      'Thuỷ phân trong môi trường acid',
      'Phản ứng giữa ester và nước có ion H⁺ làm xúc tác (CH₃COOC₂H₅ + H₂O ⇌ CH₃COOH + C₂H₅OH): là phản ứng thuận nghịch hai chiều nên khi đạt cân bằng vẫn còn một phần lớp ester không phản ứng hết.',
    ],
    [
      'Phản ứng xà phòng hoá',
      'Phản ứng thuỷ phân ester bằng dung dịch kiềm đun nóng (CH₃COOC₂H₅ + NaOH → CH₃COONa + C₂H₅OH): muối carboxylate không tác dụng ngược lại với alcohol nên phản ứng xảy ra một chiều; khi NaOH dư, lớp ester mất hết.',
    ],
    [
      'Đun cách thuỷ',
      'Làm nóng ống nghiệm gián tiếp trong cốc nước nóng dưới điểm sôi thay vì hơ trên lửa trần, giúp cấp nhiệt đều và ngăn hơi ester dễ cháy bắt lửa.',
    ],
  ],
  parts: [
    {
      name: 'Đặt vấn đề',
      sub: 'Môi trường và nhiệt độ tác động lên ester',
      scenes: [{ n: 'Khám phá phòng thí nghiệm', steps: [0] }],
    },
    {
      name: 'Tiến hành thí nghiệm',
      sub: 'Hai phép thử độc lập về môi trường và nhiệt độ',
      kind: 'rieng',
      scenes: [
        {
          n: 'Ba môi trường H₂O, H₂SO₄, NaOH',
          sub: 'Đun cách thuỷ ở 60 °C (5 và 15 phút)',
          kq: 'NaOH mất hết lớp',
          steps: [1],
          cot: ['thoiGian', 'ongNuoc', 'ongAcid', 'ongBase'],
        },
        {
          n: 'Thuỷ phân ở 40 °C và 60 °C',
          sub: 'Cùng H₂SO₄ 2 M, theo dõi 15 phút',
          kq: '40 °C chậm hơn 60 °C',
          steps: [2],
          cot: ['nhietDo', 'doiChung', 'thiNghiem', 'daGiam'],
        },
      ],
      sum: 'Ở 60 °C tốc độ giảm lớp ester theo thứ tự NaOH > H₂SO₄ > H₂O: ống NaOH mất hết lớp ester còn ống H₂SO₄ tiến dần tới cân bằng, vẫn còn lớp ester; trong H₂SO₄, ngâm ở 40 °C chậm hơn hẳn ở 60 °C.',
    },
    {
      name: 'Giải thích',
      sub: 'Bản chất thuận nghịch trong acid và một chiều trong kiềm',
      scenes: [
        {
          n: 'Vì sao acid còn lớp ester còn kiềm mất hết',
          id: 'vi-sao',
          giai: {
            buoc: 1,
            q: 'Vì sao CH₃COOC₂H₅ mất hết lớp ester trong dung dịch NaOH nhưng luôn còn lại một lớp ester trong dung dịch H₂SO₄, và vì sao tăng nhiệt độ lại làm lớp ester mỏng nhanh hơn?',
            doc: [
              'CH₃COOC₂H₅ nhẹ hơn nước và ít tan trong nước nên nổi thành lớp riêng ở trên; khi liên kết C–O của nhóm chức ester bị cắt, các sản phẩm sinh ra (CH₃COOH hoặc CH₃COONa cùng C₂H₅OH) đều tan tốt vào lớp nước bên dưới làm lớp ester mỏng dần. Trong nước thuần tuý chỉ có rất ít H⁺ và OH⁻, phân tử H₂O tấn công liên kết C–O rất chậm; khi có mặt H₂SO₄, ion H⁺ hoạt hoá nhóm chức giúp phản ứng nhanh lên nhưng CH₃COOH và C₂H₅OH sinh ra lại kết hợp ngược trở lại tạo ester nên hệ tiến dần tới cân bằng, vẫn còn lớp ester.',
              'Trong dung dịch NaOH dư, ion OH⁻ cắt liên kết C–O và chuyển phần acid thành muối CH₃COONa không phản ứng ngược với C₂H₅OH, nên phản ứng đi một chiều tới khi hết sạch lớp ester. Khi tăng nhiệt độ cốc nước từ 40 °C lên 60 °C, chuyển động và tần số va chạm hiệu quả tại mặt tiếp xúc hai pha tăng mạnh nên tốc độ thuỷ phân tăng rõ rệt.',
            ],
            luu: 'Mở tab Số liệu để đối chiếu thể tích lớp ester còn lại giữa ba môi trường ở 60 °C và giữa các mức nhiệt 40 °C, 60 °C.',
          },
        },
      ],
      sum: 'Thuỷ phân ester với xúc tác acid là phản ứng thuận nghịch hai chiều, còn thuỷ phân trong kiềm dư tạo muối carboxylate nên xảy ra một chiều tới hết ester.',
    },
    {
      name: 'Vận dụng',
      sub: 'Nhận biết ba ống môi trường mất nhãn',
      scenes: [
        {
          n: 'Ba ống môi trường mất nhãn',
          sub: 'Ngâm 65 °C trong 12 phút, gán X, Y, Z',
          kq: 'đạt 3/3 mẫu',
          steps: [3],
          cot: ['ong', 'sau12Phut', 'nhanChon', 'ketQua'],
        },
      ],
      sum: 'Độ dày lớp ester còn lại sau khi đun cách thuỷ phản ánh trực tiếp bản chất một chiều trong kiềm, thuận nghịch trong acid và tốc độ rất chậm trong nước.',
    },
  ],
  tongKet:
    'CH₃COOC₂H₅ nhẹ hơn và ít tan trong nước nên tách lớp phía trên: khi đun cách thuỷ, tốc độ thuỷ phân tăng theo nhiệt độ và giảm dần theo môi trường NaOH > H₂SO₄ > H₂O; phản ứng trong NaOH dư là một chiều làm mất hết lớp ester, còn trong H₂SO₄ là thuận nghịch nên H₂SO₄ tiến dần tới cân bằng, vẫn còn lớp ester.',
};

const RINSE = rinse(WASTE_ML);

const NOTE_MT =
  'NaOH và H₂SO₄ gây bỏng da, mắt; CH₃COOC₂H₅ dễ bay hơi và rất dễ cháy: chỉ đun cách thuỷ trong cốc nước nóng (không dùng ngọn lửa trần), đeo kính và găng; chất thải đổ vào cốc thải.';
const NOTE_NHIET =
  `H₂SO₄ gây bỏng; CH₃COOC₂H₅ dễ bay hơi và dễ cháy (sôi ở ${ml1(NHIET_SOI_ESTER)} °C): chỉ đun cách thuỷ dưới điểm sôi, không đun trực tiếp trên lửa trần, đeo kính và găng; chất thải đổ vào cốc thải.`;

export const lab = {
  glass: 'e',
  mode3d: {
    room: { photo: './assets/env_v3/', top: 0x1b1e21, dim: 0.72 },
    props: [
      { kind: 'stool', at: [-2.2, 5.2], opts: { color: 0x4b5563 } },
      { kind: 'stool', at: [2.3, 4.6], opts: { color: 0x4b5563 } },
      { kind: 'coatstand', at: [-22.0, -17.6], ry: 0.5 },
      { kind: 'trolley', at: [18.6, -17.2], ry: -0.2 },
    ],
    overview: { target: [0, 2.5, -3.5], w: 29.0, h: 19.0, el: 23, az: 0, fov: 40, maxDist: 80, cy: 0.5 },
  },
  benches: [
    /* ---------- Bàn 1 · mt: Ba môi trường ở 60 °C (bước 2) & Ba ống môi trường mất nhãn (bước 4) ---------- */
    {
      id: 'mt',
      name: 'Bàn 1 · Môi trường thuỷ phân',
      short: 'Môi trường',
      color: MAU.banMt,
      at: [-9.0, -5.9],
      ref: { tg: TG_MAC_DINH },
      prefill: true,
      closeup: true,
      eq: EQ_BUOC_2,
      cond: (B) => (B.opts.satHach
        ? `3 ống mất nhãn X, Y, Z (mỗi ống ${ml1(V_DD)} mL mẫu + ${ml1(V_ESTER_SAT_HACH)} mL CH₃COOC₂H₅ · ngâm ${NHIET_SAT_HACH} °C trong ${TG_SAT_HACH} phút) · chỉ khác môi trường trong ống`
        : `mỗi ống ${ml1(V_DD)} mL dung dịch + ${ml1(V_ESTER_TIEN_HANH)} mL CH₃COOC₂H₅ · ngâm ${NHIET_BUOC_2} °C · chỉ khác môi trường (H₂O, H₂SO₄, NaOH)`),
      text: `Ba ống nghiệm trên giá chứa sẵn ${ml1(V_DD)} mL H₂O, H₂SO₄ ${ml0(C_H2SO4)} M và NaOH ${ml0(C_NAOH)} M. Hút thêm ${ml1(V_ESTER_TIEN_HANH)} mL CH₃COOC₂H₅ vào từng ống, lắc đều rồi ngâm vào cốc nước nóng ${NHIET_BUOC_2} °C.`,
      note: NOTE_MT,
      view: { target: [0, 1.05, 0.25], w: 8.2, h: 2.8, el: 25, az: -4 },
      items: [
        KE,
        giaOng('ong'),
        {
          id: 'tW',
          kind: 'tube',
          at: hole(0, 0),
          tag: ONG_BUOC_2[0][2],
          lop: 'giua',
          tram: 'ong',
          show: (B) => !B.opts.satHach,
        },
        {
          id: 'tAcid',
          kind: 'tube',
          at: hole(0, 2),
          tag: ONG_BUOC_2[1][2],
          lop: 'giua',
          tram: 'ong',
          show: (B) => !B.opts.satHach,
        },
        {
          id: 'tBase',
          kind: 'tube',
          at: hole(0, 4),
          tag: ONG_BUOC_2[2][2],
          lop: 'giua',
          tram: 'ong',
          show: (B) => !B.opts.satHach,
        },
        {
          id: 'tX',
          kind: 'tube',
          at: hole(0, 0),
          tag: `Ống X · mẫu ${ml0(V_DD)} mL`,
          lop: 'giua',
          tram: 'ong',
          show: (B) => !!B.opts.satHach,
        },
        {
          id: 'tY',
          kind: 'tube',
          at: hole(0, 2),
          tag: `Ống Y · mẫu ${ml0(V_DD)} mL`,
          lop: 'giua',
          tram: 'ong',
          show: (B) => !!B.opts.satHach,
        },
        {
          id: 'tZ',
          kind: 'tube',
          at: hole(0, 4),
          tag: `Ống Z · mẫu ${ml0(V_DD)} mL`,
          lop: 'giua',
          tram: 'ong',
          show: (B) => !!B.opts.satHach,
        },
        {
          id: 'ester',
          kind: 'dropper',
          at: [1.5, -0.85],
          opts: { title: 'CH₃COOC₂H₅', name: 'Ethyl acetate', pip: true, clear: true },
          tag: 'CH₃COOC₂H₅',
          lop: 'sau',
          tram: 'thu',
        },
        {
          id: 'bath',
          kind: 'beaker',
          at: [-0.8, 0.25],
          opts: { h: CAO_COC_BATH, fill: FILL_BATH, khoi: true },
          tag: `H₂O · ${NHIET_BUOC_2} °C`,
          lop: 'truoc',
        },
        {
          id: 'timer',
          kind: 'timer',
          at: [0.3, 1.2],
          tag: 'Đồng hồ',
          say: 'Đồng hồ tự chạy khi ngâm các ống vào cốc nước nóng.',
          lop: 'truoc',
          tram: 'ong',
        },
        SINK, WASH, WASTE,
      ],
      init(B) {
        const laSH = !!B.opts.satHach;
        const seed = laSH
          ? (typeof B.opts.laySeed === 'function' ? B.opts.laySeed() : seedDauPhien())
          : null;
        B.data = {
          seed,
          de: laSH ? xao(seed) : null,
          dripFill: {},
          daThem: {},
          daLac: false,
          xongNgam: false,
          datSatHach: false,
          khoaSatHach: false,
          vuaGan: null,
          lastKey: null,
          suKien: null,
        };
        B._tAt = 0;
        B.clock(0);
        if (laSH) {
          datOngMoBuoc(B, ['tX', 'tY', 'tZ'], V_ESTER_SAT_HACH);
          phatBangSatHach(B);
        } else {
          datOngMoBuoc(B, ['tW', 'tAcid', 'tBase'], V_ESTER_TIEN_HANH);
        }
      },
      steps: [
        /* ---------- Các việc của Bước 2 (mặc định mở) ---------- */
        {
          id: 'them2',
          role: 'prepare',
          verb: 'drip',
          item: 'ester',
          into: ['tW', 'tAcid', 'tBase'],
          ml: V_ESTER_TIEN_HANH,
          drawMl: V_ESTER_TIEN_HANH,
          drop: MAU.ester,
          label: `Hút thêm ${ml1(V_ESTER_TIEN_HANH)} mL CH₃COOC₂H₅ vào cả 3 ống`,
          during(B) {
            let doi = false;
            ONG_BUOC_2.forEach(([tid]) => {
              const v = B.vessel[tid];
              if (!trongLuot(B, tid)) {
                datOngMoBuoc(B, [tid], V_ESTER_TIEN_HANH);
                return;
              }
              const [f0, df] = B.data.dripFill[tid] || [0, 1];
              const p = clamp((v.fill - f0) / df);
              if (p > 0.01) {
                const vThem = p * V_ESTER_TIEN_HANH;
                v.look(MAU.nuoc, DO_DUC.nuoc);
                v.layer(vThem / (V_DD + vThem), MAU.ester, DO_DUC.ester);
                if (p >= 0.99 && !B.data.daThem[tid]) {
                  B.data.daThem[tid] = true;
                  doi = true;
                }
              }
            });
            if (doi) B.d.chem.show(B);
          },
          apply(B) {
            ONG_BUOC_2.forEach(([tid, mt]) => {
              if (!trongLuot(B, tid)) {
                datOngMoBuoc(B, [tid], V_ESTER_TIEN_HANH);
                return;
              }
              veOngEster(B.vessel[tid], trangThaiEster(mt, NHIET_BUOC_2, 0, V_ESTER_TIEN_HANH));
              B.data.daThem[tid] = true;
            });
            B.say(
              B.solo
                ? 'CH₃COOC₂H₅ nhẹ hơn và ít tan trong nước nên nổi thành lớp phía trên.'
                : 'CH₃COOC₂H₅ nhẹ hơn và ít tan trong nước nên nổi thành lớp phía trên ở cả 3 ống.',
            );
          },
        },
        {
          id: 'lac2',
          role: 'prepare',
          verb: 'shake',
          vessels: (B) => ['tW', 'tAcid', 'tBase'].filter((k) => trongLuot(B, k)),
          dur: THOI_LUONG_LAC,
          needs: ['them2'],
          label: 'Lắc đều cả 3 ống trước khi ngâm',
          apply(B) {
            B.data.daLac = true;
            ONG_BUOC_2.forEach(([tid, mt]) => {
              if (!trongLuot(B, tid)) return;
              veOngEster(B.vessel[tid], trangThaiEster(mt, NHIET_BUOC_2, 0, V_ESTER_TIEN_HANH));
            });
            B.say(`Sau khi lắc ở nhiệt độ phòng, hai lớp tách lại và lớp CH₃COOC₂H₅ vẫn còn nguyên ${ml2(V_ESTER_TIEN_HANH)} mL.`);
          },
        },
        {
          id: 'tg',
          role: 'choose',
          var: 'tg',
          verb: 'none',
          repeat: true,
          needs: ['lac2'],
          until: 'ngam2',
          label: `Chọn thời gian cách thuỷ ở ${NHIET_BUOC_2} °C`,
          options: DS_TG_BUOC_2.map((m) => ({ v: m, label: `${m} phút` })),
        },
        {
          id: 'ngam2',
          role: 'start',
          verb: 'dip',
          item: 'bath',
          vessels: (B) => ['tW', 'tAcid', 'tBase'].filter((k) => trongLuot(B, k)),
          needs: ['lac2', 'tg'],
          label: `Ngâm cả 3 ống vào cốc nước ${NHIET_BUOC_2} °C (đồng hồ chạy)`,
        },

        /* ---------- Các việc của Bước 4 Sát hạch (mặc định tắt, mở khi vào bước 4) ---------- */
        {
          id: 'them4',
          role: 'prepare',
          verb: 'drip',
          item: 'ester',
          into: ['tX', 'tY', 'tZ'],
          ml: V_ESTER_SAT_HACH,
          drawMl: V_ESTER_SAT_HACH,
          drop: MAU.ester,
          off: true,
          label: `Hút thêm ${ml1(V_ESTER_SAT_HACH)} mL CH₃COOC₂H₅ vào 3 ống X, Y, Z`,
          during(B) {
            let doi = false;
            ONG_SAT_HACH.forEach(([tid]) => {
              const v = B.vessel[tid];
              const [f0, df] = B.data.dripFill[tid] || [0, 1];
              const p = clamp((v.fill - f0) / df);
              if (p > 0.01) {
                const vThem = p * V_ESTER_SAT_HACH;
                v.look(MAU.nuoc, DO_DUC.nuoc);
                v.layer(vThem / (V_DD + vThem), MAU.ester, DO_DUC.ester);
                if (p >= 0.99 && !B.data.daThem[tid]) {
                  B.data.daThem[tid] = true;
                  doi = true;
                }
              }
            });
            if (doi) B.d.chem.show(B);
          },
          apply(B) {
            ONG_SAT_HACH.forEach(([tid, k]) => {
              const mt = B.data.de[k];
              veOngEster(B.vessel[tid], trangThaiEster(mt, NHIET_SAT_HACH, 0, V_ESTER_SAT_HACH));
              B.data.daThem[tid] = true;
            });
            B.say(`Cả 3 ống X, Y, Z đều tách hai lớp với ${ml2(V_ESTER_SAT_HACH)} mL CH₃COOC₂H₅ ở lớp trên.`);
          },
        },
        {
          id: 'lac4',
          role: 'prepare',
          verb: 'shake',
          items: ['tX', 'tY', 'tZ'],
          vessels: ['tX', 'tY', 'tZ'],
          dur: THOI_LUONG_LAC,
          off: true,
          needs: ['them4'],
          label: 'Lắc đều cả 3 ống X, Y, Z',
          apply(B) {
            B.data.daLac = true;
            ONG_SAT_HACH.forEach(([tid, k]) => {
              const mt = B.data.de[k];
              veOngEster(B.vessel[tid], trangThaiEster(mt, NHIET_SAT_HACH, 0, V_ESTER_SAT_HACH));
            });
          },
        },
        {
          id: 'ngam4',
          role: 'start',
          verb: 'dip',
          item: 'bath',
          vessels: ['tX', 'tY', 'tZ'],
          off: true,
          needs: ['lac4'],
          label: `Ngâm 3 ống X, Y, Z vào cốc nước ${NHIET_SAT_HACH} °C trong ${TG_SAT_HACH} phút`,
        },
        viecGanNhan('X'),
        viecGanNhan('Y'),
        viecGanNhan('Z'),
      ],
      rinse: RINSE,
      cols: COLS_BUOC[1],
      chem: {
        speed: SPEED_CHEM,
        window(B) {
          const phut = B.opts.satHach ? TG_SAT_HACH : (B.level.tg || TG_MAC_DINH);
          return phut * PHUT_SANG_GIAY;
        },
        marks(B) {
          const w = this.window(B);
          if (B.opts.satHach) {
            return [{
              tag: 'tX',
              at: w * 0.995,
              say: `Đã ngâm xong ${TG_SAT_HACH} phút ở ${NHIET_SAT_HACH} °C. Quan sát lớp ester còn lại ở 3 ống X, Y, Z rồi gán nhãn cho cả 3 ống.`,
            }];
          }
          const tg = B.level.tg || TG_MAC_DINH;
          if (B.solo) {
            const cap = ONG_BUOC_2.find(([tid]) => tid === B.solo) || ONG_BUOC_2[0];
            const st = trangThaiEster(cap[1], NHIET_BUOC_2, tg, V_ESTER_TIEN_HANH);
            return [{
              tag: cap[0],
              ring: cap[0],
              at: w * 0.995,
              say: st.matHetLop
                ? `Sau ${tg} phút ở ${NHIET_BUOC_2} °C: ống ${cap[3]} mất hết lớp ester (${ml2(0)} mL).`
                : `Sau ${tg} phút ở ${NHIET_BUOC_2} °C: ống ${cap[3]} còn ${ml2(st.vCon)} mL ester.`,
            }];
          }
          const stW = trangThaiEster('H2O', NHIET_BUOC_2, tg, V_ESTER_TIEN_HANH);
          const stA = trangThaiEster('H2SO4', NHIET_BUOC_2, tg, V_ESTER_TIEN_HANH);
          const stB = trangThaiEster('NaOH', NHIET_BUOC_2, tg, V_ESTER_TIEN_HANH);
          const tHet = thoiGianMatHetBase(NHIET_BUOC_2, V_ESTER_TIEN_HANH);
          const ds = [];
          if (tHet !== null && tHet < tg - 0.1) {
            ds.push({
              tag: 'tBase',
              ring: 'tBase',
              at: tHet * PHUT_SANG_GIAY,
              say: `Ống NaOH đã mất hết lớp CH₃COOC₂H₅ tại phút thứ ${ml1(tHet)}.`,
            });
          }
          ds.push({
            tag: 'tAcid',
            ring: 'tAcid',
            at: w * 0.995,
            say: stB.matHetLop
              ? `Sau ${tg} phút ở ${NHIET_BUOC_2} °C: ống NaOH mất hết lớp ester (${ml2(0)} mL), ống H₂SO₄ còn ${ml2(stA.vCon)} mL, ống H₂O còn ${ml2(stW.vCon)} mL.`
              : `Sau ${tg} phút ở ${NHIET_BUOC_2} °C: lớp ester còn ${ml2(stB.vCon)} mL (NaOH), ${ml2(stA.vCon)} mL (H₂SO₄) và ${ml2(stW.vCon)} mL (H₂O).`,
          });
          return ds;
        },
        show(B) {
          const laSH = !!B.opts.satHach;
          B.tag('bath', `H₂O · ${laSH ? NHIET_SAT_HACH : NHIET_BUOC_2} °C`);
          const done = !!(B.run && B.run.done);
          const running = !!(B.run && !B.run.done);

          if (laSH) {
            ONG_SAT_HACH.forEach(([tid, k]) => {
              const mt = B.data?.de?.[k] || 'H2O';
              if (done) {
                const st = trangThaiEster(mt, NHIET_SAT_HACH, TG_SAT_HACH, V_ESTER_SAT_HACH);
                const hienTuong = st.matHetLop
                  ? 'mất hết lớp ester'
                  : `còn lớp ester ${ml2(st.vCon)} mL`;
                if (B.data?.datSatHach) {
                  B.tag(tid, `Ống ${k} · ${CONG_THUC_MT[mt]} · ${hienTuong}`);
                } else {
                  const duoiGan = B.st['n' + k]
                    ? ` · gán ${CONG_THUC_MT[B.level['n' + k]]}`
                    : '';
                  B.tag(tid, `Ống ${k} · ${hienTuong}${duoiGan}`);
                }
              } else if (running) {
                B.tag(tid, `Ống ${k} · ngâm ${NHIET_SAT_HACH} °C`);
              } else if (B.st.them4 || B.data?.daThem?.[tid]) {
                B.tag(tid, `Ống ${k} · hai lớp · ester ${ml2(V_ESTER_SAT_HACH)} mL`);
              } else {
                B.tag(tid, `Ống ${k} · mẫu ${ml0(V_DD)} mL`);
              }
            });
            return;
          }

          /* Bước 2: ba ống H₂O, H₂SO₄, NaOH */
          const tg = B.level.tg || TG_MAC_DINH;
          ONG_BUOC_2.forEach(([tid, mt, tagGoc, nhanNgan]) => {
            if (!trongLuot(B, tid)) {
              B.tag(tid, tagGoc);
              return;
            }
            if (done) {
              const st = trangThaiEster(mt, NHIET_BUOC_2, tg, V_ESTER_TIEN_HANH);
              B.tag(
                tid,
                st.matHetLop
                  ? `${nhanNgan} · ${tg} phút · mất hết lớp ester`
                  : `${nhanNgan} · ${tg} phút · ester ${ml2(st.vCon)} mL`,
              );
            } else if (running) {
              B.tag(tid, `${nhanNgan} · ngâm ${NHIET_BUOC_2} °C`);
            } else if (B.data?.daThem?.[tid]) {
              B.tag(tid, `${nhanNgan} · hai lớp · ester ${ml2(V_ESTER_TIEN_HANH)} mL`);
            } else {
              B.tag(tid, tagGoc);
            }
          });
        },
        frame(B, t) {
          const w = this.window(B);
          const tc = Math.min(t, w);
          const phut = tc / PHUT_SANG_GIAY;
          const fin = t >= w;

          if (B.opts.satHach) {
            ONG_SAT_HACH.forEach(([tid, k]) => {
              if (!trongLuot(B, tid)) return;
              const mt = B.data.de[k];
              veOngEster(B.vessel[tid], trangThaiEster(mt, NHIET_SAT_HACH, phut, V_ESTER_SAT_HACH));
            });
            if (fin && !B.data.xongNgam) {
              B.data.xongNgam = true;
              phatBangSatHach(B);
            }
          } else {
            ONG_BUOC_2.forEach(([tid, mt]) => {
              if (!trongLuot(B, tid)) return;
              veOngEster(B.vessel[tid], trangThaiEster(mt, NHIET_BUOC_2, phut, V_ESTER_TIEN_HANH));
            });
          }

          setT(B, tc, fin);
          this.show(B);
          return { done: fin };
        },
        row(B) {
          if (B.opts.satHach) return null;
          const tg = B.level.tg || TG_MAC_DINH;
          const stW = trangThaiEster('H2O', NHIET_BUOC_2, tg, V_ESTER_TIEN_HANH);
          const stA = trangThaiEster('H2SO4', NHIET_BUOC_2, tg, V_ESTER_TIEN_HANH);
          const stB = trangThaiEster('NaOH', NHIET_BUOC_2, tg, V_ESTER_TIEN_HANH);
          const thoiGian = `${tg} phút`;
          const ongNuoc = trongLuot(B, 'tW') ? `${ml2(stW.vCon)} mL` : '–';
          const ongAcid = trongLuot(B, 'tAcid') ? `${ml2(stA.vCon)} mL` : '–';
          const ongBase = trongLuot(B, 'tBase')
            ? (stB.matHetLop ? `${ml2(0)} mL (mất hết lớp)` : `${ml2(stB.vCon)} mL`)
            : '–';
          const key = B.solo ? `${tg}|${B.solo}` : String(tg);
          B.data.lastKey = key;
          return {
            key,
            tg,
            solo: !!B.solo,
            level: { ...B.level, tg },
            thoiGian,
            ongNuoc,
            ongAcid,
            ongBase,
            cond: thoiGian,
            exp: ongNuoc,
            ref: ongAcid,
            ratio: ongBase,
            cols: [thoiGian, ongNuoc, ongAcid, ongBase],
          };
        },
        read(B) {
          const w = this.window(B);
          const tc = B.run ? Math.min(B.run.t, w) : 0;
          const phut = tc / PHUT_SANG_GIAY;

          if (B.opts.satHach) {
            const dat = !!B.data?.datSatHach;
            const khoa = !!B.data?.khoaSatHach;
            const soDaGan = KY_HIEU_AN.filter((k) => B.st['n' + k]).length;
            if (dat) {
              const de = B.data.de;
              return {
                label: `Đồng hồ: phút ngâm ở ${NHIET_SAT_HACH} °C`,
                big: ml1(phut),
                unit: 'phút',
                cells: [
                  ['Trạng thái chấm', 'Đã đạt (3/3)'],
                  ['Ống X · Ống Y', `${CONG_THUC_MT[de.X]} · ${CONG_THUC_MT[de.Y]}`],
                  ['Ống Z', CONG_THUC_MT[de.Z]],
                ],
              };
            }
            const trangThai = khoa
              ? 'Chưa đúng'
              : B.run?.done
                ? 'Chờ gán đủ 3 nhãn'
                : B.run
                  ? `Đang ngâm ${NHIET_SAT_HACH} °C`
                  : 'Chờ ngâm xong';
            return {
              label: `Đồng hồ: phút ngâm ở ${NHIET_SAT_HACH} °C`,
              big: ml1(phut),
              unit: 'phút',
              cells: [
                ['Trạng thái chấm', trangThai],
                ['Nhãn đã chọn', `${soDaGan}/3 ống`],
                ['Điều kiện thử', `${NHIET_SAT_HACH} °C · ${TG_SAT_HACH} phút`],
              ],
            };
          }

          const daCoEster = !!(B.st.them2 || B.run);
          const stW = trangThaiEster('H2O', NHIET_BUOC_2, phut, V_ESTER_TIEN_HANH);
          const stA = trangThaiEster('H2SO4', NHIET_BUOC_2, phut, V_ESTER_TIEN_HANH);
          const stB = trangThaiEster('NaOH', NHIET_BUOC_2, phut, V_ESTER_TIEN_HANH);
          return {
            label: `Đồng hồ: phút ngâm ở ${NHIET_BUOC_2} °C`,
            big: ml1(phut),
            unit: 'phút',
            cells: [
              ['Ống H₂O', daCoEster ? `${ml2(stW.vCon)} mL ester` : 'chưa thêm ester'],
              ['Ống H₂SO₄', daCoEster ? `${ml2(stA.vCon)} mL ester` : 'chưa thêm ester'],
              ['Ống NaOH', daCoEster ? `${ml2(stB.vCon)} mL ester` : 'chưa thêm ester'],
            ],
          };
        },
      },
    },

    /* ---------- Bàn 2 · nhiet: Ảnh hưởng nhiệt độ trong môi trường H₂SO₄ (bước 3) ---------- */
    {
      id: 'nhiet',
      name: 'Bàn 2 · Nhiệt độ thuỷ phân',
      short: 'Nhiệt độ',
      color: MAU.banNhiet,
      at: [9.0, -5.9],
      ref: { nhiet: NHIET_MAC_DINH },
      prefill: true,
      closeup: true,
      eq: EQ_BUOC_3,
      cond: `mỗi ống ${ml1(V_DD)} mL H₂SO₄ ${ml0(C_H2SO4)} M + ${ml1(V_ESTER_TIEN_HANH)} mL CH₃COOC₂H₅ · theo dõi ${TG_BUOC_3} phút · chỉ khác nhiệt độ`,
      text: `Hai ống nghiệm đều chứa sẵn ${ml1(V_DD)} mL H₂SO₄ ${ml0(C_H2SO4)} M. Hút thêm ${ml1(V_ESTER_TIEN_HANH)} mL CH₃COOC₂H₅ vào hai ống, lắc đều, giữ ống đối chứng ở ${NHIET_DOI_CHUNG} °C và ngâm ống thí nghiệm vào cốc nước ${TG_BUOC_3} phút.`,
      note: NOTE_NHIET,
      view: { target: [0, 1.05, 0.25], w: 7.8, h: 2.8, el: 25, az: 4 },
      items: [
        KE,
        giaOng('ong'),
        {
          id: 'tRef',
          kind: 'tube',
          at: hole(0, 1),
          tag: `Đối chứng · H₂SO₄ · ${NHIET_DOI_CHUNG} °C`,
          lop: 'giua',
          tram: 'ong',
        },
        {
          id: 'tExp',
          kind: 'tube',
          at: hole(0, 3),
          tag: 'Thí nghiệm · H₂SO₄ · chưa ngâm',
          lop: 'giua',
          tram: 'ong',
        },
        {
          id: 'ester',
          kind: 'dropper',
          at: [1.5, -0.85],
          opts: { title: 'CH₃COOC₂H₅', name: 'Ethyl acetate', pip: true, clear: true },
          tag: 'CH₃COOC₂H₅',
          lop: 'sau',
          tram: 'thu',
        },
        {
          id: 'bath',
          kind: 'beaker',
          at: [-0.8, 0.25],
          opts: { h: CAO_COC_BATH, fill: FILL_BATH, khoi: true },
          tag: `H₂O · ${NHIET_MAC_DINH} °C`,
          lop: 'truoc',
        },
        {
          id: 'timer',
          kind: 'timer',
          at: [0.3, 1.2],
          tag: 'Đồng hồ',
          say: 'Đồng hồ tự chạy khi ngâm ống thí nghiệm vào cốc nước.',
          lop: 'truoc',
          tram: 'ong',
        },
        SINK, WASH, WASTE,
      ],
      init(B) {
        B.data = {
          dripFill: {},
          daThem: {},
          daLac: false,
          lastKey: null,
        };
        B._tAt = 0;
        B.clock(0);
        datOngMoBuoc(B, ['tRef', 'tExp'], V_ESTER_TIEN_HANH);
      },
      steps: [
        {
          id: 'them3',
          role: 'prepare',
          verb: 'drip',
          item: 'ester',
          into: ['tRef', 'tExp'],
          ml: V_ESTER_TIEN_HANH,
          drawMl: V_ESTER_TIEN_HANH,
          drop: MAU.ester,
          label: `Hút thêm ${ml1(V_ESTER_TIEN_HANH)} mL CH₃COOC₂H₅ vào hai ống`,
          during(B) {
            let doi = false;
            ['tRef', 'tExp'].forEach((tid) => {
              const v = B.vessel[tid];
              if (!trongLuot(B, tid)) {
                datOngMoBuoc(B, [tid], V_ESTER_TIEN_HANH);
                return;
              }
              const [f0, df] = B.data.dripFill[tid] || [0, 1];
              const p = clamp((v.fill - f0) / df);
              if (p > 0.01) {
                const vThem = p * V_ESTER_TIEN_HANH;
                v.look(MAU.nuoc, DO_DUC.nuoc);
                v.layer(vThem / (V_DD + vThem), MAU.ester, DO_DUC.ester);
                if (p >= 0.99 && !B.data.daThem[tid]) {
                  B.data.daThem[tid] = true;
                  doi = true;
                }
              }
            });
            if (doi) B.d.chem.show(B);
          },
          apply(B) {
            const st0 = trangThaiEster('H2SO4', NHIET_DOI_CHUNG, 0, V_ESTER_TIEN_HANH);
            ['tRef', 'tExp'].forEach((tid) => {
              if (!trongLuot(B, tid)) {
                datOngMoBuoc(B, [tid], V_ESTER_TIEN_HANH);
                return;
              }
              veOngEster(B.vessel[tid], st0);
              B.data.daThem[tid] = true;
            });
            B.say(
              B.solo
                ? `Ống H₂SO₄ tách hai lớp với ${ml2(V_ESTER_TIEN_HANH)} mL CH₃COOC₂H₅ nổi ở trên.`
                : `Cả hai ống H₂SO₄ đều tách hai lớp với ${ml2(V_ESTER_TIEN_HANH)} mL CH₃COOC₂H₅ nổi ở trên.`,
            );
          },
        },
        {
          id: 'lac3',
          role: 'prepare',
          verb: 'shake',
          vessels: (B) => ['tRef', 'tExp'].filter((k) => trongLuot(B, k)),
          dur: THOI_LUONG_LAC,
          needs: ['them3'],
          label: 'Lắc đều hai ống trước khi thử nhiệt độ',
          apply(B) {
            B.data.daLac = true;
            const st0 = trangThaiEster('H2SO4', NHIET_DOI_CHUNG, 0, V_ESTER_TIEN_HANH);
            ['tRef', 'tExp'].forEach((tid) => {
              if (trongLuot(B, tid)) veOngEster(B.vessel[tid], st0);
            });
            B.say(
              B.solo
                ? `Hai lớp trộn đục tạm thời rồi tách lại ở ${NHIET_DOI_CHUNG} °C.`
                : `Hai lớp trộn đục tạm thời rồi tách lại như nhau ở ${NHIET_DOI_CHUNG} °C.`,
            );
          },
        },
        {
          id: 'nhiet',
          role: 'choose',
          var: 'nhiet',
          verb: 'none',
          repeat: true,
          needs: ['lac3'],
          until: 'ngam3',
          label: 'Chọn nhiệt độ cốc nước cho ống thí nghiệm',
          options: DS_NHIET_BUOC_3.map((t) => ({ v: t, label: `${t} °C` })),
        },
        {
          id: 'ngam3',
          role: 'start',
          verb: 'dip',
          item: 'bath',
          vessels: (B) => ['tExp'].filter((k) => trongLuot(B, k)),
          needs: ['lac3', 'nhiet'],
          label: `Ngâm ống thí nghiệm vào cốc nước ${TG_BUOC_3} phút (đồng hồ chạy)`,
        },
      ],
      rinse: RINSE,
      cols: COLS_BUOC[2],
      chem: {
        speed: SPEED_CHEM,
        window() {
          return TG_BUOC_3 * PHUT_SANG_GIAY;
        },
        marks(B) {
          const w = this.window();
          const T = B.level.nhiet || NHIET_MAC_DINH;
          const stRef = trangThaiEster('H2SO4', NHIET_DOI_CHUNG, TG_BUOC_3, V_ESTER_TIEN_HANH);
          const stExp = trangThaiEster('H2SO4', T, TG_BUOC_3, V_ESTER_TIEN_HANH);
          if (B.solo === 'tExp') {
            return [{
              tag: 'tExp',
              ring: 'tExp',
              at: w * 0.995,
              say: `Sau ${TG_BUOC_3} phút: ống thí nghiệm ngâm ở ${T} °C còn ${ml2(stExp.vCon)} mL ester (đã giảm ${ml2(stExp.vPhanUng)} mL).`,
            }];
          }
          if (B.solo === 'tRef') {
            return [{
              tag: 'tRef',
              ring: 'tRef',
              at: w * 0.995,
              say: `Sau ${TG_BUOC_3} phút: ống đối chứng ${NHIET_DOI_CHUNG} °C trên giá còn ${ml2(stRef.vCon)} mL ester.`,
            }];
          }
          return [{
            tag: 'tExp',
            ring: 'tExp',
            at: w * 0.995,
            say: `Sau ${TG_BUOC_3} phút: ống ngâm ở ${T} °C còn ${ml2(stExp.vCon)} mL ester (đã giảm ${ml2(stExp.vPhanUng)} mL), ống đối chứng ${NHIET_DOI_CHUNG} °C trên giá còn ${ml2(stRef.vCon)} mL.`,
          }];
        },
        show(B) {
          const T = B.level.nhiet || NHIET_MAC_DINH;
          B.tag('bath', `H₂O · ${T} °C`);
          const done = !!(B.run && B.run.done);
          const running = !!(B.run && !B.run.done);
          const stRef = trangThaiEster('H2SO4', NHIET_DOI_CHUNG, TG_BUOC_3, V_ESTER_TIEN_HANH);
          const stExp = trangThaiEster('H2SO4', T, TG_BUOC_3, V_ESTER_TIEN_HANH);

          if (!trongLuot(B, 'tRef')) {
            B.tag('tRef', `Đối chứng · H₂SO₄ · ${NHIET_DOI_CHUNG} °C`);
          } else if (done) {
            B.tag('tRef', `Đối chứng · ${NHIET_DOI_CHUNG} °C · ester ${ml2(stRef.vCon)} mL`);
          } else if (running) {
            B.tag('tRef', `Đối chứng · ${NHIET_DOI_CHUNG} °C · trên giá`);
          } else {
            B.tag(
              'tRef',
              B.data?.daThem?.tRef
                ? `Đối chứng · ${NHIET_DOI_CHUNG} °C · ester ${ml2(V_ESTER_TIEN_HANH)} mL`
                : `Đối chứng · H₂SO₄ · ${NHIET_DOI_CHUNG} °C`,
            );
          }

          if (!trongLuot(B, 'tExp')) {
            B.tag('tExp', 'Thí nghiệm · H₂SO₄ · chưa ngâm');
          } else if (done) {
            B.tag('tExp', `Thí nghiệm · ${T} °C · ester ${ml2(stExp.vCon)} mL`);
          } else if (running) {
            B.tag('tExp', `Thí nghiệm · ngâm ${T} °C`);
          } else if (B.data?.daThem?.tExp) {
            B.tag(
              'tExp',
              B.st.nhiet
                ? `Thí nghiệm · ${T} °C · ester ${ml2(V_ESTER_TIEN_HANH)} mL`
                : `Thí nghiệm · hai lớp · ester ${ml2(V_ESTER_TIEN_HANH)} mL`,
            );
          } else {
            B.tag(
              'tExp',
              B.st.nhiet
                ? `Thí nghiệm · H₂SO₄ · ${T} °C`
                : 'Thí nghiệm · H₂SO₄ · chưa ngâm',
            );
          }
        },
        frame(B, t) {
          const w = this.window();
          const tc = Math.min(t, w);
          const phut = tc / PHUT_SANG_GIAY;
          const T = B.level.nhiet || NHIET_MAC_DINH;

          /* Cả ống tExp ngâm trong cốc và ống tRef giữ trên giá ở 25 °C đều cập nhật trong lượt chạy (khi tham gia lượt) */
          if (trongLuot(B, 'tExp')) {
            veOngEster(B.vessel.tExp, trangThaiEster('H2SO4', T, phut, V_ESTER_TIEN_HANH));
          }
          if (trongLuot(B, 'tRef')) {
            veOngEster(B.vessel.tRef, trangThaiEster('H2SO4', NHIET_DOI_CHUNG, phut, V_ESTER_TIEN_HANH));
          }

          const fin = t >= w;
          setT(B, tc, fin);
          this.show(B);
          return { done: fin };
        },
        row(B) {
          const T = B.level.nhiet || NHIET_MAC_DINH;
          const stRef = trangThaiEster('H2SO4', NHIET_DOI_CHUNG, TG_BUOC_3, V_ESTER_TIEN_HANH);
          const stExp = trangThaiEster('H2SO4', T, TG_BUOC_3, V_ESTER_TIEN_HANH);
          const nhietDo = `${T} °C`;
          const doiChung = trongLuot(B, 'tRef') ? `${ml2(stRef.vCon)} mL` : '–';
          const thiNghiem = trongLuot(B, 'tExp') ? `${ml2(stExp.vCon)} mL` : '–';
          const daGiam = trongLuot(B, 'tExp') ? `${ml2(stExp.vPhanUng)} mL` : '–';
          const key = B.solo ? `${T}|${B.solo}` : String(T);
          B.data.lastKey = key;
          return {
            key,
            nhiet: T,
            solo: !!B.solo,
            level: { ...B.level, nhiet: T },
            nhietDo,
            doiChung,
            thiNghiem,
            daGiam,
            cond: nhietDo,
            exp: doiChung,
            ref: thiNghiem,
            ratio: daGiam,
            cols: [nhietDo, doiChung, thiNghiem, daGiam],
          };
        },
        read(B) {
          const w = this.window();
          const tc = B.run ? Math.min(B.run.t, w) : 0;
          const phut = tc / PHUT_SANG_GIAY;
          const T = B.level.nhiet || NHIET_MAC_DINH;
          const daCoEster = !!(B.st.them3 || B.run);
          const stRef = trangThaiEster('H2SO4', NHIET_DOI_CHUNG, phut, V_ESTER_TIEN_HANH);
          const stExp = trangThaiEster('H2SO4', T, phut, V_ESTER_TIEN_HANH);
          return {
            label: `Đồng hồ: phút theo dõi (${TG_BUOC_3} phút)`,
            big: ml1(phut),
            unit: 'phút',
            cells: [
              [`Đối chứng ${NHIET_DOI_CHUNG} °C`, daCoEster ? `${ml2(stRef.vCon)} mL ester` : 'chưa thêm ester'],
              ['Thí nghiệm', daCoEster ? `${ml2(stExp.vCon)} mL ester` : 'chưa thêm ester'],
              ['Đã thuỷ phân (TN)', daCoEster ? `${ml2(stExp.vPhanUng)} mL` : '–'],
            ],
          };
        },
      },
    },
  ],
};
