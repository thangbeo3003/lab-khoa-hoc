/* GIÁO ÁN · CHEM11-02 · Chuẩn độ acid – base (NaOH bằng HCl).
   Một bàn chuẩn độ họ G1 (banChuanDo từ kit/khuon_ban.js) dùng cho bước 2 (Tiến hành mẫu A) và bước 3 (Sát hạch mẫu B ẩn).
   Mọi con số và công thức lấy từ model.js; dữ kiện và nguồn đối chiếu tại facts.md. */
import { fmt } from '../../shell/shell.js';
import { KE, SINK, WASH, WASTE, rinse, banChuanDo } from '../../kit/khuon_ban.js';
import {
  C_HCL,
  V_NAOH,
  DROP_ML,
  ML_NHANH,
  C_MAU_A,
  CAP_BURET,
  VACH_BURET,
  CAP_FLASK,
  CAP_CUP,
  WASTE_ML,
  ROT_COC_ML,
  TRANG_BURET_ML,
  SO_GIOT_CHI_THI,
  C_MIN,
  C_MAX,
  C_STEP,
  C_DEF,
  C_DIGITS,
  MAU_TRONG,
  MAU_MO_CAM,
  HEX_LO_MO,
  MAU_BAN_CD,
  EQ_CHUAN_DO,
  TOA_DO_BAN_CD,
  THU_TU_CHAI,
  DO_MO_TRONG,
  DO_MO_MAU,
  GIU_CAN_CANH_S,
  PROPS_PHONG,
  VIEW_OVERVIEW,
  VIEW_CD,
  lamTronMl,
  vDauTheoLuot,
  vDauTheoSeed,
  trangThaiBinh,
  thongKeLuot,
  coNhomDuBa,
  nongDoAn,
  seedMoi,
} from './model.js';

export const CH4_SAI = 'Chưa đúng. Bấm Làm lại để thử đề mới.';
export const TEN_CHI_THI = { pp: 'Phenolphthalein', mo: 'Methyl orange' };

export const VIEC_B2_CHUOI = [
  'rotCoc2',
  'trangBuret2',
  'napBuret2',
  'docDau2',
  'hutMau2',
  'chonChiThi2',
  'chuanDo2',
  'docCuoi2',
];
export const VIEC_B3 = [
  'rotCoc3',
  'trangBuret3',
  'napBuret3',
  'docDau3',
  'hutMau3',
  'nhoChiThi3',
  'chuanDo3',
  'docCuoi3',
  'chotNongDo3',
];

export const COLS_B2 = ['Lượt · chỉ thị', 'V đầu (mL)', 'V cuối (mL)', 'V dùng (mL)', 'Trạng thái'];
export const COLS_B3 = ['Mẫu · lượt', 'V đầu (mL)', 'V cuối (mL)', 'V dùng (mL)', 'C tính (M)', 'Kết quả'];

/* Móc nối không phụ thuộc DOM giữa giáo án và lesson.js */
const MOC = {
  layLuotB2: () => [],
  daChotDungB2: () => false,
  chiThiGanNhat: () => 'pp',
  dangReplay: () => false,
  vDauReplay: () => null,
  ghiLuotB2: () => {},
  chotNongDoB2: () => {},
  ghiDocCuoiB3: () => {},
  chamNongDoB3: () => {},
};

let seedB3HienTai = null;
let doiSeedKhiReset = false;

export function ganMocBai(hooks) {
  Object.assign(MOC, hooks || {});
}

export function danhDauDoiSeedB3() {
  doiSeedKhiReset = true;
}

function damBaoSeedB3() {
  if (seedB3HienTai == null) {
    seedB3HienTai = ((Date.now() & 0x7fffffff) ^ 0x13579bdf) || 1;
  }
  if (doiSeedKhiReset) {
    seedB3HienTai = seedMoi(seedB3HienTai);
    doiSeedKhiReset = false;
  }
  return seedB3HienTai;
}

const laBuoc3 = (B) => B && B.opts && B.opts.step === 2;
const cMauHienTai = (B) => (laBuoc3(B) ? nongDoAn(B.data.seed ?? damBaoSeedB3()) : C_MAU_A);
const vConLaiBuret = (B) => lamTronMl(CAP_BURET - (B.data.vHienTai ?? CAP_BURET));

function trangThaiHienTai(B) {
  const chiThi = B.data.chiThi || null;
  const vDaThem = B.data.vDaThem || 0;
  return trangThaiBinh(vDaThem, cMauHienTai(B), chiThi);
}

function capNhatBinhSauChay(B, stepObj, opt) {
  const chay = lamTronMl(B.chay || 0);
  B.data.vDaThem = lamTronMl((B.data.vDaThem || 0) + chay);
  B.data.vHienTai = Math.min(CAP_BURET, lamTronMl((B.data.vDau || 0) + B.data.vDaThem));
  if (Array.isArray(B.data.todo) && chay > 0) {
    B.data.todo.push([stepObj.id, opt && typeof opt.v === 'number' ? opt.v : 0]);
  }
  const tt = trangThaiHienTai(B);
  const doMo = tt.hex === MAU_TRONG ? DO_MO_TRONG : DO_MO_MAU;
  B.vessel.flask.setFill(B.vessel.flask.fillOf(V_NAOH + B.data.vDaThem));
  B.vessel.flask.look(tt.hex, doMo);
  B.vessel.buret.setFill(B.vessel.buret.fillOf(Math.max(0, CAP_BURET - B.data.vHienTai)));
  if (B.data.vHienTai >= CAP_BURET - 1e-6) {
    stepObj.repeat = false;
    const idDoc = laBuoc3(B) ? 'Đọc vạch cuối V cuối trên buret' : 'Đọc vạch cuối V cuối và ghi lượt đo';
    B.say(`Buret đã chạm vạch ${fmt(CAP_BURET, 2)} mL. Hãy bấm "${idDoc}".`);
  }
}

const RANGE_NONG_DO = {
  min: C_MIN,
  max: C_MAX,
  step: C_STEP,
  digits: C_DIGITS,
  unit: 'M',
  def: C_DEF,
  act: 'Xác nhận',
};

export const meta = {
  id: 'h11_chuan_do_acid_base',
  grade: 'Hoá 11',
  layout: 'full',
  book: {
    code: 'CHEM11-02',
    series: 'Kết nối tri thức',
    chapter: 1,
    chapterTitle: 'Cân bằng hoá học',
    lesson: 2,
    lessonTitle: 'Cân bằng trong dung dịch nước',
    pages: '25',
  },
  title: 'Chuẩn độ acid – base: xác định nồng độ NaOH bằng HCl',
  equation: EQ_CHUAN_DO,
  mainQuestion:
    'Làm thế nào dùng dung dịch chuẩn HCl 0,100 M trong buret và sự đổi màu của chất chỉ thị ở điểm cuối để xác định chính xác nồng độ dung dịch NaOH chưa biết, và vì sao quanh điểm tương đương chỉ hai giọt HCl đã làm pH nhảy vọt?',
  chain: [
    ['Chuẩn bị dụng cụ', 'tráng buret bằng HCl chuẩn, đọc đáy mặt khum, hút 10,00 mL NaOH'],
    ['Điểm cuối chỉ thị', 'màu đổi dứt khoát ngay bước nhảy pH quanh V tương đương'],
    ['Đo lặp ≥ 3 lượt', 'bỏ lượt quá điểm cuối, lấy V trung bình tính C(NaOH) và đối chứng MO'],
    ['Sát hạch', 'xác định nồng độ mẫu NaOH ẩn trong sai số ±0,002 M'],
  ],
  disclaimer:
    'Bản dựng thử, chưa có giáo viên duyệt. Thí nghiệm theo bài 2 Hoá 11 Kết nối tri thức (lấy qua mô tả của dự án và tài liệu đối chiếu, chưa đối chiếu trực tiếp sách in). Nồng độ mẫu NaOH ở Tiến hành và Sát hạch, lượng chảy nhanh và ngưỡng chấm do bài tự đặt trong miền tham số của dự án.',
};

export const steps = [
  {
    short: 'Xem cả phòng',
    bench: null,
    link: [0, 1, 2, 3],
    q: 'Có một chai dung dịch NaOH chưa rõ nồng độ và một chai dung dịch chuẩn HCl 0,100 M. Làm sao biết chính xác trong mỗi lít dung dịch NaOH đó có bao nhiêu mol NaOH?',
    todo: 'Kéo để xoay nhìn quanh phòng, hoặc chạm vào bàn chuẩn độ để tới gần xem bộ buret, pipette và bình tam giác.',
  },
  {
    short: 'Chuẩn độ NaOH',
    bench: 'cd',
    eq: EQ_CHUAN_DO,
    link: [0, 1, 2],
    goal: 'Đo ít nhất 3 lượt hợp lệ với phenolphthalein, xác nhận C(NaOH) mẫu A và đo ít nhất 1 lượt hợp lệ với methyl orange.',
    q: 'Chuẩn độ 10,00 mL NaOH mẫu A bằng HCl 0,100 M qua ít nhất 3 lượt hợp lệ thì thể tích HCl trung bình và nồng độ mẫu A là bao nhiêu, và hai chỉ thị phenolphthalein, methyl orange cho điểm cuối lệch nhau thế nào?',
    todo: 'Rót HCl ra cốc rót, tráng rồi nạp buret, đọc V đầu ở đáy mặt khum; dùng pipette hút 10,00 mL NaOH mẫu A vào bình tam giác, chọn chỉ thị nhỏ 2 giọt; mở khoá chảy nhanh lúc đầu rồi chuyển sang từng giọt khi sát điểm cuối, ngừng ngay khi chỉ thị đổi màu và đọc V cuối. Bấm Làm lại để hoàn tất đủ ít nhất 3 lượt hợp lệ với phenolphthalein, đặt và xác nhận nồng độ NaOH tính từ V trung bình, và đo ít nhất 1 lượt hợp lệ với methyl orange để so sánh.',
  },
  {
    short: 'Sát hạch',
    bench: 'cd',
    eq: EQ_CHUAN_DO,
    link: [0, 1, 3],
    goal: 'Chuẩn độ 10,00 mL mẫu B ẩn với phenolphthalein và xác nhận nồng độ trong sai số ±0,002 M.',
    q: 'Chuẩn độ 10,00 mL dung dịch NaOH mẫu B (nồng độ ẩn) bằng HCl 0,100 M với phenolphthalein (chấm 1 lượt) để xác định nồng độ mol của mẫu B trong sai số ±0,002 M.',
    todo: 'Thực hiện đúng quy trình tráng, nạp buret, đọc V đầu, hút 10,00 mL mẫu B, nhỏ 2 giọt phenolphthalein, mở khoá chuẩn độ để dừng ngay giọt làm mất màu hồng, đọc V cuối rồi tính C(NaOH) = 0,100 × V dùng / 10,00 và xác nhận.',
  },
];

export const MIX = {
  tu: [
    [
      'Dung dịch chuẩn',
      'Dung dịch đã biết chính xác nồng độ mol (trong bài là HCl 0,100 M nạp trong buret), dùng để xác định nồng độ của dung dịch chưa biết.',
    ],
    [
      'Điểm tương đương',
      'Thời điểm số mol H⁺ từ buret nhỏ xuống vừa bằng đúng số mol OH⁻ có trong bình tam giác (C_a·V_a = C_b·V_b); với HCl và NaOH ở 25 °C, tại điểm tương đương dung dịch chỉ chứa NaCl nên pH = 7,00.',
    ],
    [
      'Điểm cuối chuẩn độ',
      'Thời điểm chất chỉ thị đổi màu rõ rệt báo cho người làm ngừng nhỏ từ buret; chọn chỉ thị có khoảng đổi màu nằm trong bước nhảy pH giúp điểm cuối sát khít điểm tương đương.',
    ],
    [
      'Bước nhảy chuẩn độ',
      'Đoạn đường cong pH–V gần như dựng đứng quanh điểm tương đương: chỉ thêm 2 giọt HCl 0,100 M (0,10 mL) đã làm pH tụt từ trên 10 xuống dưới 4.',
    ],
    [
      'Đọc đáy mặt khum',
      'Với dung dịch trong suốt như HCl hay NaOH, mặt thoáng trong ống buret võng xuống; mắt đặt ngang tầm vạch và đọc giá trị tại điểm thấp nhất của mặt võng đó.',
    ],
  ],
  parts: [
    {
      name: 'Đặt vấn đề',
      sub: 'Làm quen trạm buret, pipette và bình tam giác',
      scenes: [{ n: 'Khám phá phòng thí nghiệm', steps: [0] }],
    },
    {
      name: 'Tiến hành thí nghiệm',
      sub: 'Chuẩn độ mẫu A lặp ≥ 3 lượt hợp lệ và đối chứng hai chỉ thị',
      scenes: [
        {
          n: 'Chuẩn độ NaOH mẫu A bằng HCl 0,100 M',
          sub: 'Đo lặp ≥ 3 lượt PP · xác nhận C(NaOH) · đối chứng MO',
          steps: [1],
          cot: ['luot', 'vDau', 'vCuoi', 'vDung', 'trangThai'],
          so: 'vDung',
        },
      ],
    },
    {
      name: 'Giải thích',
      sub: 'Bước nhảy pH quanh điểm tương đương và quy tắc tráng dụng cụ',
      chot: 'doc',
      scenes: [
        {
          n: 'Bước nhảy pH và quy tắc chuẩn độ',
          id: 'vi-sao',
          giai: {
            buoc: 1,
            q: 'Vì sao quanh điểm tương đương chỉ hai giọt HCl đã làm nồng độ H⁺ tăng hàng triệu lần (pH từ 10,36 xuống 3,64), vì sao phải tráng buret bằng chính HCl chuẩn mà bình tam giác lại chỉ tráng bằng nước cất, và vì sao cần đo lặp ít nhất 3 lần?',
            doc: [
              'Ở lớp vi mô, mỗi ion H⁺ từ buret rơi xuống kết hợp ngay với một ion OH⁻ trong bình tam giác tạo thành phân tử H₂O (H⁺ + OH⁻ → H₂O), còn Na⁺ và Cl⁻ nằm lại trong dung dịch. Khi còn cách điểm tương đương vài mL, lượng OH⁻ dư còn lớn nên pH giảm rất chậm quanh mức 12–13. Nhưng khi chỉ còn 1 giọt trước điểm tương đương (11,95 mL ở mẫu A), toàn bộ bình 21,95 mL chỉ còn 0,005 mmol OH⁻ ([H⁺] = 4,39 × 10⁻¹¹ M, pH = 10,36); thêm 1 giọt HCl 0,100 M đưa dung dịch về trung hoà pH = 7,00, và thêm đúng 1 giọt nữa (12,05 mL) đã làm dư 0,005 mmol H⁺ ([H⁺] = 2,27 × 10⁻⁴ M, tăng hơn 5 triệu lần, pH = 3,64). Bước nhảy dựng đứng qua gần 7 đơn vị pH này đi qua trọn khoảng đổi màu của phenolphthalein (8,2–10,0) và rơi vào trong khoảng đổi màu của methyl orange (3,1–4,4).',
              'Trước khi nạp buret, nước đọng trên thành ống sẽ làm loãng HCl 0,100 M nên bắt buộc phải tráng buret bằng chính dung dịch HCl chuẩn. Ngược lại, bình tam giác chỉ tráng bằng nước cất (không tráng bằng dung dịch NaOH mẫu), vì lượng mol NaOH trong bình đã được pipette 10,00 mL đong cố định — thêm vài giọt nước cất không làm đổi số mol OH⁻ cần trung hoà, còn nếu tráng bằng NaOH sẽ làm dư thêm OH⁻ gây sai số dương. Đo lặp ít nhất 3 lượt hợp lệ rồi lấy V trung bình giúp triệt giảm sai số ngẫu nhiên khi đọc mặt khum và canh giọt cuối.',
            ],
            luu: 'Mở tab Đồ thị và tab Số liệu để quan sát bước nhảy dựng đứng trên đường cong pH–V và đối chiếu hai dòng Trung bình của phenolphthalein và methyl orange.',
          },
        },
      ],
      sum: 'Bước nhảy pH dựng đứng quanh điểm tương đương (C_a·V_a = C_b·V_b) làm chất chỉ thị đổi màu dứt khoát chỉ trong 1–2 giọt; tráng đúng quy tắc và lấy trung bình từ ít nhất 3 lượt hợp lệ bảo đảm độ chính xác của phép chuẩn độ.',
    },
    {
      name: 'Vận dụng',
      sub: 'Tự canh điểm cuối xác định nồng độ NaOH mẫu B ẩn',
      chot: 'doc',
      scenes: [
        {
          n: 'Xác định nồng độ NaOH mẫu B ẩn',
          sub: 'Chuẩn độ với phenolphthalein · sai số ±0,002 M',
          steps: [2],
          cot: ['mauLuot', 'vDau', 'vCuoi', 'vDung', 'cTinh', 'ketQua'],
          so: 'ketQua',
        },
      ],
      sum: 'Phối hợp nhịp chảy nhanh lúc đầu, nhỏ từng giọt khi thấy sắc hồng rất nhạt báo trước và đọc đúng đáy mặt khum giúp xác định chính xác nồng độ dung dịch kiềm chưa biết.',
    },
  ],
  tongKet:
    'Chuẩn độ dung dịch NaOH chưa biết nồng độ bằng dung dịch chuẩn HCl dựa trên phản ứng trung hoà H⁺ + OH⁻ → H₂O tỉ lệ 1 : 1: đọc chính xác V đầu và V cuối ở đáy mặt khum trên buret, dừng ngay tại điểm cuối khi chất chỉ thị đổi màu trong bước nhảy pH, và ở phép đo chuẩn lấy thể tích trung bình của ít nhất 3 lượt hợp lệ để tính C(NaOH) = C(HCl)·V_tb / V(NaOH).',
};

const MUC_CHUAN_DO = [
  { ten: 'Chảy nhanh', ml: ML_NHANH },
  { ten: 'Từng giọt', ml: DROP_ML },
];

const STEPS_CD = [
  /* ---------- Bước 2 · Tiến hành thí nghiệm (mẫu A) ---------- */
  {
    id: 'rotCoc2',
    role: 'prepare',
    optional: true,
    due: (B) => !laBuoc3(B) && !B.st.rotCoc2,
    verb: 'pour',
    item: 'hcl',
    into: ['cup'],
    fill: (B) => [0, B.vessel.cup.fillOf(ROT_COC_ML)],
    label: 'Rót 35 mL HCl 0,100 M ra cốc rót',
    apply(B) {
      B.data.cupMl = ROT_COC_ML;
      B.data.todo = [['rotCoc2']];
      B.vessel.cup.setFill(B.vessel.cup.fillOf(ROT_COC_ML));
      B.vessel.cup.look(MAU_TRONG, DO_MO_TRONG);
    },
  },
  {
    id: 'trangBuret2',
    role: 'prepare',
    optional: true,
    needs: ['rotCoc2'],
    due: (B) => !laBuoc3(B) && Boolean(B.st.rotCoc2) && !B.st.trangBuret2,
    verb: 'rinse',
    item: 'cup',
    into: ['buret'],
    ml: TRANG_BURET_ML,
    label: 'Tráng buret bằng HCl 0,100 M',
    apply(B) {
      B.data.cupMl = lamTronMl(ROT_COC_ML - TRANG_BURET_ML);
      B.data.todo.push(['trangBuret2']);
      B.vessel.cup.setFill(B.vessel.cup.fillOf(B.data.cupMl));
      B.vessel.buret.setFill(0);
    },
  },
  {
    id: 'napBuret2',
    role: 'prepare',
    optional: true,
    needs: ['trangBuret2'],
    due: (B) => !laBuoc3(B) && Boolean(B.st.trangBuret2) && !B.st.napBuret2,
    verb: 'pour',
    item: 'cup',
    into: ['buret'],
    fill: (B) => [0, B.vessel.buret.fillOf(CAP_BURET - B.data.vDau)],
    label: 'Rót HCl 0,100 M từ cốc vào buret và đuổi bọt khí',
    apply(B) {
      const napMl = lamTronMl(CAP_BURET - B.data.vDau);
      B.data.cupMl = Math.max(0, lamTronMl(ROT_COC_ML - TRANG_BURET_ML - napMl));
      B.data.vHienTai = B.data.vDau;
      B.data.todo.push(['napBuret2']);
      B.vessel.cup.setFill(B.vessel.cup.fillOf(B.data.cupMl));
      B.vessel.buret.setFill(B.vessel.buret.fillOf(napMl));
      B.vessel.buret.look(MAU_TRONG, DO_MO_TRONG);
    },
  },
  {
    id: 'docDau2',
    role: 'prepare',
    optional: true,
    needs: ['napBuret2'],
    due: (B) => !laBuoc3(B) && Boolean(B.st.napBuret2) && !B.st.docDau2,
    verb: 'read',
    item: 'buret',
    mep: 'day',
    label: 'Đọc vạch đầu V đầu ở đáy mặt khum',
    apply(B) {
      B.data.daDocDau = true;
      B.data.todo.push(['docDau2']);
      B.say(`Đáy mặt khum buret ở vạch V đầu = ${fmt(B.data.vDau, 2)} mL.`);
    },
  },
  {
    id: 'hutMau2',
    role: 'prepare',
    optional: true,
    needs: ['docDau2'],
    due: (B) => !laBuoc3(B) && Boolean(B.st.docDau2) && !B.st.hutMau2,
    verb: 'pipet',
    item: 'naoh2',
    tool: 'pip',
    into: ['flask'],
    ml: V_NAOH,
    label: 'Dùng pipette hút 10,00 mL NaOH mẫu A vào bình tam giác',
    apply(B) {
      B.data.coMau = true;
      B.data.todo.push(['hutMau2']);
      B.vessel.flask.setFill(B.vessel.flask.fillOf(V_NAOH));
      B.vessel.flask.look(MAU_TRONG, DO_MO_TRONG);
    },
  },
  {
    id: 'chonChiThi2',
    role: 'choose',
    var: 'chiThi',
    optional: true,
    needs: ['hutMau2'],
    due: (B) => !laBuoc3(B) && Boolean(B.st.hutMau2) && !B.st.chonChiThi2,
    verb: 'drip',
    item: 'pp',
    into: ['flask'],
    n: SO_GIOT_CHI_THI,
    label: 'Chọn chất chỉ thị và nhỏ 2 giọt vào bình tam giác',
    options: [
      { v: 'pp', item: 'pp', label: 'Phenolphthalein' },
      { v: 'mo', item: 'mo', label: 'Methyl orange' },
    ],
    guard(B, o) {
      const chon = o && o.item ? o.item : 'pp';
      this.item = chon;
      this.drop = chon === 'mo' ? MAU_MO_CAM : MAU_TRONG;
      void B;
      return null;
    },
    apply(B, o) {
      const ct = (o && o.v) || 'pp';
      B.data.chiThi = ct;
      B.data.todo.push(['chonChiThi2', ct === 'mo' ? 1 : 0]);
      const tt = trangThaiBinh(0, C_MAU_A, ct);
      B.vessel.flask.setFill(B.vessel.flask.fillOf(V_NAOH));
      B.vessel.flask.look(tt.hex, DO_MO_MAU);
      B.say(`Đã nhỏ ${SO_GIOT_CHI_THI} giọt ${TEN_CHI_THI[ct]}: dung dịch mẫu A có màu ${tt.mau} (pH ${fmt(tt.ph, 2)}).`);
    },
  },
  {
    id: 'chuanDo2',
    role: 'prepare',
    optional: true,
    needs: ['chonChiThi2'],
    until: 'docCuoi2',
    repeat: true,
    due: (B) => !laBuoc3(B) && Boolean(B.st.chonChiThi2) && !B.st.docCuoi2 && vConLaiBuret(B) > 1e-6 && trangThaiHienTai(B).trangThai === 'chua_toi',
    verb: 'titrate',
    item: 'buret',
    into: ['flask'],
    muc: MUC_CHUAN_DO,
    label: 'Mở khoá buret chuẩn độ (chảy nhanh / từng giọt)',
    apply(B, o) {
      capNhatBinhSauChay(B, this, o);
    },
  },
  {
    id: 'docCuoi2',
    role: 'prepare',
    optional: true,
    needs: ['chuanDo2'],
    due: (B) => !laBuoc3(B) && Boolean(B.st.chuanDo2) && !B.st.docCuoi2 && (vConLaiBuret(B) <= 1e-6 || trangThaiHienTai(B).trangThai !== 'chua_toi'),
    verb: 'read',
    item: 'buret',
    mep: 'day',
    label: 'Đọc vạch cuối V cuối và ghi lượt đo',
    guard(B) {
      const tt = trangThaiHienTai(B);
      if (tt.trangThai === 'chua_toi' && vConLaiBuret(B) > 1e-6) {
        return `Dung dịch trong bình vẫn còn màu ${tt.mau} (chưa tới điểm cuối). Hãy mở khoá nhỏ thêm từng giọt tới khi chỉ thị đổi màu rồi mới đọc V cuối.`;
      }
      return null;
    },
    apply(B) {
      const vCuoi = lamTronMl(B.data.vHienTai);
      const vDung = lamTronMl(vCuoi - B.data.vDau);
      const tt = trangThaiBinh(vDung, C_MAU_A, B.data.chiThi);
      B.data.daDocCuoi = true;
      B.data.vCuoi = vCuoi;
      B.data.vDung = vDung;
      B.data.trangThaiCuoi = tt.trangThai;
      B.data.todo.push(['docCuoi2']);
      if (!MOC.dangReplay()) {
        MOC.ghiLuotB2({
          chiThi: B.data.chiThi,
          vDau: B.data.vDau,
          vCuoi,
          vDung,
          trangThai: tt.trangThai,
          mau: tt.mau,
          ph: tt.ph,
          todo: B.data.todo.map((x) => [...x]),
        });
      }
    },
  },
  {
    id: 'chotNongDo2',
    role: 'choose',
    var: 'cTinh2',
    optional: true,
    off: true,
    repeat: true,
    due: (B) => !laBuoc3(B) && Boolean(B.st.docCuoi2) && coNhomDuBa(MOC.layLuotB2()) && !MOC.daChotDungB2(),
    verb: 'none',
    range: RANGE_NONG_DO,
    label: 'Xác nhận nồng độ NaOH mẫu A tính từ V trung bình',
    apply(B, o) {
      const cTinh = o && Number.isFinite(o.v) ? o.v : C_DEF;
      MOC.chotNongDoB2(cTinh, B);
    },
  },

  /* ---------- Bước 3 · Sát hạch (mẫu B ẩn theo seed) ---------- */
  {
    id: 'rotCoc3',
    role: 'prepare',
    off: true,
    verb: 'pour',
    item: 'hcl',
    into: ['cup'],
    fill: (B) => [0, B.vessel.cup.fillOf(ROT_COC_ML)],
    label: 'Rót 35 mL HCl 0,100 M ra cốc rót',
    apply(B) {
      B.data.cupMl = ROT_COC_ML;
      B.vessel.cup.setFill(B.vessel.cup.fillOf(ROT_COC_ML));
      B.vessel.cup.look(MAU_TRONG, DO_MO_TRONG);
    },
  },
  {
    id: 'trangBuret3',
    role: 'prepare',
    off: true,
    needs: ['rotCoc3'],
    verb: 'rinse',
    item: 'cup',
    into: ['buret'],
    ml: TRANG_BURET_ML,
    label: 'Tráng buret bằng HCl 0,100 M',
    apply(B) {
      B.data.cupMl = lamTronMl(ROT_COC_ML - TRANG_BURET_ML);
      B.vessel.cup.setFill(B.vessel.cup.fillOf(B.data.cupMl));
      B.vessel.buret.setFill(0);
    },
  },
  {
    id: 'napBuret3',
    role: 'prepare',
    off: true,
    needs: ['trangBuret3'],
    verb: 'pour',
    item: 'cup',
    into: ['buret'],
    fill: (B) => [0, B.vessel.buret.fillOf(CAP_BURET - B.data.vDau)],
    label: 'Rót HCl 0,100 M từ cốc vào buret và đuổi bọt khí',
    apply(B) {
      const napMl = lamTronMl(CAP_BURET - B.data.vDau);
      B.data.cupMl = Math.max(0, lamTronMl(ROT_COC_ML - TRANG_BURET_ML - napMl));
      B.data.vHienTai = B.data.vDau;
      B.vessel.cup.setFill(B.vessel.cup.fillOf(B.data.cupMl));
      B.vessel.buret.setFill(B.vessel.buret.fillOf(napMl));
      B.vessel.buret.look(MAU_TRONG, DO_MO_TRONG);
    },
  },
  {
    id: 'docDau3',
    role: 'prepare',
    off: true,
    needs: ['napBuret3'],
    verb: 'read',
    item: 'buret',
    mep: 'day',
    label: 'Đọc vạch đầu V đầu ở đáy mặt khum',
    apply(B) {
      B.data.daDocDau = true;
      B.say(`Đáy mặt khum buret ở vạch V đầu = ${fmt(B.data.vDau, 2)} mL.`);
    },
  },
  {
    id: 'hutMau3',
    role: 'prepare',
    off: true,
    needs: ['docDau3'],
    verb: 'pipet',
    item: 'naoh3',
    tool: 'pip',
    into: ['flask'],
    ml: V_NAOH,
    label: 'Dùng pipette hút 10,00 mL NaOH mẫu B vào bình tam giác',
    apply(B) {
      B.data.coMau = true;
      B.vessel.flask.setFill(B.vessel.flask.fillOf(V_NAOH));
      B.vessel.flask.look(MAU_TRONG, DO_MO_TRONG);
    },
  },
  {
    id: 'nhoChiThi3',
    role: 'prepare',
    off: true,
    needs: ['hutMau3'],
    verb: 'drip',
    item: 'pp',
    into: ['flask'],
    n: SO_GIOT_CHI_THI,
    drop: MAU_TRONG,
    label: 'Nhỏ 2 giọt phenolphthalein vào bình tam giác',
    apply(B) {
      B.data.chiThi = 'pp';
      const tt = trangThaiBinh(0, cMauHienTai(B), 'pp');
      B.vessel.flask.setFill(B.vessel.flask.fillOf(V_NAOH));
      B.vessel.flask.look(tt.hex, DO_MO_MAU);
      B.say(`Đã nhỏ ${SO_GIOT_CHI_THI} giọt phenolphthalein: dung dịch mẫu B có màu ${tt.mau}.`);
    },
  },
  {
    id: 'chuanDo3',
    role: 'prepare',
    off: true,
    needs: ['nhoChiThi3'],
    until: 'docCuoi3',
    repeat: true,
    verb: 'titrate',
    item: 'buret',
    into: ['flask'],
    muc: MUC_CHUAN_DO,
    label: 'Mở khoá buret chuẩn độ (chảy nhanh / từng giọt)',
    apply(B, o) {
      capNhatBinhSauChay(B, this, o);
    },
  },
  {
    id: 'docCuoi3',
    role: 'prepare',
    off: true,
    needs: ['chuanDo3'],
    verb: 'read',
    item: 'buret',
    mep: 'day',
    label: 'Đọc vạch cuối V cuối trên buret',
    apply(B) {
      const vCuoi = lamTronMl(B.data.vHienTai);
      const vDung = lamTronMl(vCuoi - B.data.vDau);
      const cThuc = cMauHienTai(B);
      const tt = trangThaiBinh(vDung, cThuc, 'pp');
      B.data.daDocCuoi = true;
      B.data.vCuoi = vCuoi;
      B.data.vDung = vDung;
      MOC.ghiDocCuoiB3({
        seed: B.data.seed,
        vDau: B.data.vDau,
        vCuoi,
        vDung,
        trangThai: tt.trangThai,
        mau: tt.mau,
        ph: tt.ph,
        cThuc,
      });
      B.say(`Đọc đáy mặt khum: V cuối = ${fmt(vCuoi, 2)} mL (V dùng = ${fmt(vDung, 2)} mL). Hãy tính C(NaOH) và xác nhận.`);
    },
  },
  {
    id: 'chotNongDo3',
    role: 'choose',
    var: 'cTinh3',
    off: true,
    needs: ['docCuoi3'],
    verb: 'none',
    range: RANGE_NONG_DO,
    label: 'Chọn đáp án nồng độ NaOH mẫu B đã tính',
    apply(B, o) {
      const cTinh = o && Number.isFinite(o.v) ? o.v : C_DEF;
      MOC.chamNongDoB3(cTinh, B);
    },
  },
];

function datLaiRepeatChuanDo() {
  for (const id of ['chuanDo2', 'chuanDo3']) {
    const s = STEPS_CD.find((x) => x.id === id);
    if (s) s.repeat = true;
  }
}

export function dongBoMoChotB2(labInst) {
  const B = labInst && labInst.benches && labInst.benches.cd;
  if (!B) return;
  const oBuoc2 = B.opts && B.opts.step === 1;
  labInst.enable('cd', 'chotNongDo2', oBuoc2 && coNhomDuBa(MOC.layLuotB2()));
}

export function chuanBiBuoc(labInst, stepIdx) {
  if (!labInst) return;
  labInst.setup('cd', { step: stepIdx });
  VIEC_B2_CHUOI.forEach((id) => labInst.enable('cd', id, stepIdx !== 2));
  labInst.enable('cd', 'chotNongDo2', stepIdx === 1 && coNhomDuBa(MOC.layLuotB2()));
  VIEC_B3.forEach((id) => labInst.enable('cd', id, stepIdx === 2));
}

export const lab = {
  mode3d: {
    room: { photo: './assets/env_v3/', top: 0x1b1e21, dim: 0.72 },
    props: PROPS_PHONG,
    overview: VIEW_OVERVIEW,
  },
  benches: [
    {
      id: 'cd',
      name: 'Bàn chuẩn độ acid – base',
      short: 'Chuẩn độ',
      color: MAU_BAN_CD,
      at: TOA_DO_BAN_CD,
      ref: { cTinh2: C_DEF, cTinh3: C_DEF },
      closeup: true,
      closeupHold: GIU_CAN_CANH_S,
      eq: EQ_CHUAN_DO,
      cond: (B) => (laBuoc3(B)
        ? '10,00 mL NaOH mẫu B (nồng độ ẩn) · chuẩn độ bằng HCl 0,100 M với phenolphthalein · sai số nồng độ cho phép ±0,002 M'
        : '10,00 mL NaOH mẫu A · chuẩn độ bằng HCl 0,100 M · đọc đáy mặt khum · ít nhất 3 lượt hợp lệ với phenolphthalein + 1 lượt hợp lệ với methyl orange'),
      text: 'Buret 25 mL kẹp thẳng đứng trên bình tam giác lót giấy trắng; dùng pipette bầu có quả bóp hút 10,00 mL NaOH rồi chuẩn độ bằng HCl 0,100 M.',
      note: 'NaOH ăn da mạnh, đặc biệt nguy hiểm với mắt; HCl gây kích ứng: phải đeo kính bảo hộ, tuyệt đối không hút pipette bằng miệng mà dùng quả bóp cao su; dung dịch tráng và chuẩn độ xong đổ vào cốc thải.',
      view: VIEW_CD,
      items: [
        KE,
        ...banChuanDo({
          x: 0,
          cap: CAP_BURET,
          vach: VACH_BURET,
          flaskCap: CAP_FLASK,
          pipCap: V_NAOH,
          cupCap: CAP_CUP,
          tagFlask: 'Bình tam giác · rỗng',
          tagCup: 'Cốc rót HCl · rỗng',
        }),
        {
          id: 'naoh2',
          kind: 'bottle',
          at: [THU_TU_CHAI.naoh, THU_TU_CHAI.z],
          opts: { title: 'NaOH', sub: 'mẫu A', name: 'Sodium hydroxide' },
          tag: 'NaOH · mẫu A',
          lop: 'sau',
          tram: 'mau',
          show: (B) => !laBuoc3(B),
        },
        {
          id: 'naoh3',
          kind: 'bottle',
          at: [THU_TU_CHAI.naoh, THU_TU_CHAI.z],
          opts: { title: 'NaOH', sub: 'mẫu B', name: 'Sodium hydroxide' },
          tag: 'NaOH · mẫu B',
          lop: 'sau',
          tram: 'mau',
          show: (B) => laBuoc3(B),
        },
        {
          id: 'hcl',
          kind: 'bottle',
          at: [THU_TU_CHAI.hcl, THU_TU_CHAI.z],
          opts: { title: 'HCl', sub: '0,100 M', name: 'Hydrochloric acid' },
          tag: 'HCl 0,100 M',
          lop: 'sau',
          tram: 'thu',
        },
        {
          id: 'pp',
          kind: 'dropper',
          at: [THU_TU_CHAI.pp, THU_TU_CHAI.z],
          opts: { title: 'PP', name: 'Phenolphthalein', pip: true, clear: true },
          tag: 'Phenolphthalein',
          lop: 'sau',
          tram: 'thu',
        },
        {
          id: 'mo',
          kind: 'dropper',
          at: [THU_TU_CHAI.mo, THU_TU_CHAI.z],
          opts: { title: 'MO', name: 'Methyl orange', pip: true, content: HEX_LO_MO },
          tag: 'Methyl orange',
          lop: 'sau',
          tram: 'thu',
          show: (B) => !laBuoc3(B),
        },
        SINK,
        WASH,
        WASTE,
      ],
      steps: STEPS_CD,
      rinse: rinse(WASTE_ML),
      cols: COLS_B2,
      init(B) {
        datLaiRepeatChuanDo();
        if (laBuoc3(B)) {
          const seed = damBaoSeedB3();
          B.data.seed = seed;
          B.data.vDau = vDauTheoSeed(seed);
        } else {
          const vdReplay = MOC.vDauReplay();
          const luotIdx = MOC.layLuotB2().length;
          B.data.luotIdx = luotIdx;
          B.data.vDau = Number.isFinite(vdReplay) ? vdReplay : vDauTheoLuot(luotIdx);
        }
        B.data.vDaThem = 0;
        B.data.vHienTai = CAP_BURET;
        B.data.cupMl = 0;
        B.data.chiThi = null;
        B.data.daDocDau = false;
        B.data.daDocCuoi = false;
        B.data.coMau = false;
        B.data.todo = [];
      },
      chem: {
        show(B) {
          const b3 = laBuoc3(B);
          const daRotCoc = b3 ? B.st.rotCoc3 : B.st.rotCoc2;
          const daTrang = b3 ? B.st.trangBuret3 : B.st.trangBuret2;
          const daNap = b3 ? B.st.napBuret3 : B.st.napBuret2;
          const daDocDau = b3 ? B.st.docDau3 : B.st.docDau2;
          const daHut = b3 ? B.st.hutMau3 : B.st.hutMau2;
          const daChiThi = b3 ? B.st.nhoChiThi3 : B.st.chonChiThi2;
          const daChuanDo = b3 ? B.st.chuanDo3 : B.st.chuanDo2;
          const daDocCuoi = b3 ? B.st.docCuoi3 : B.st.docCuoi2;
          const daChot3 = b3 && B.st.chotNongDo3;

          B.tag('pip', `Pipette ${fmt(V_NAOH, 1)} mL`);

          if (!daRotCoc) B.tag('cup', 'Cốc rót HCl · rỗng');
          else if (!daTrang) B.tag('cup', `Cốc rót HCl · ${fmt(ROT_COC_ML, 1)} mL`);
          else if (!daNap) B.tag('cup', `Cốc rót HCl · ${fmt(ROT_COC_ML - TRANG_BURET_ML, 1)} mL`);
          else B.tag('cup', `Cốc rót HCl · còn ${fmt(B.data.cupMl, 1)} mL`);

          if (!daTrang) B.tag('buret', `Buret ${CAP_BURET} mL · rỗng`);
          else if (!daNap) B.tag('buret', `Buret ${CAP_BURET} mL · đã tráng HCl`);
          else if (!daDocDau) B.tag('buret', `Buret ${CAP_BURET} mL · đã nạp HCl`);
          else if (!daDocCuoi) B.tag('buret', `Buret ${CAP_BURET} mL · V đầu ${fmt(B.data.vDau, 2)} mL`);
          else B.tag('buret', `Buret ${CAP_BURET} mL · V đầu ${fmt(B.data.vDau, 2)} → V cuối ${fmt(B.data.vCuoi, 2)} mL`);

          if (!daHut) {
            B.tag('flask', 'Bình tam giác · rỗng');
          } else if (!daChiThi) {
            B.tag('flask', `Bình tam giác · ${fmt(V_NAOH, 2)} mL NaOH`);
          } else {
            const tt = trangThaiHienTai(B);
            if (!daDocCuoi) {
              B.tag('flask', daChuanDo ? `Bình tam giác · đang chuẩn độ · ${tt.mau}` : `Bình tam giác · ${fmt(V_NAOH, 2)} mL · ${tt.mau}`);
            } else if (!b3) {
              const nhanTt = tt.trangThai === 'hop_le' ? 'hợp lệ' : 'quá điểm cuối';
              B.tag('flask', `Bình tam giác · V dùng ${fmt(B.data.vDung, 2)} mL · ${tt.mau} (${nhanTt})`);
            } else if (!daChot3) {
              B.tag('flask', `Bình tam giác · V dùng ${fmt(B.data.vDung, 2)} mL · ${tt.mau}`);
            } else {
              B.tag('flask', `Bình tam giác · V dùng ${fmt(B.data.vDung, 2)} mL · ${tt.mau} (${B.data.ketQuaB3 || ''})`);
            }
          }
        },
        read(B) {
          const b3 = laBuoc3(B);
          const daDocDau = b3 ? B.st.docDau3 : B.st.docDau2;
          const daHut = b3 ? B.st.hutMau3 : B.st.hutMau2;
          const daDocCuoi = b3 ? B.st.docCuoi3 : B.st.docCuoi2;
          const vDung = B.data.vDaThem || 0;
          const chuVDau = daDocDau ? fmt(B.data.vDau, 2) : '—';
          const chuVCuoi = daDocCuoi ? fmt(B.data.vCuoi, 2) : '—';
          const tt = trangThaiHienTai(B);
          const tenMau = daHut ? tt.mau : 'chưa có mẫu';

          if (b3) {
            const cDangDat = B.want.cTinh3 ?? C_DEF;
            return {
              label: 'Thể tích HCl 0,100 M đã thêm (mẫu B)',
              big: fmt(vDung, 2),
              unit: 'mL',
              cells: [
                ['V đầu → V cuối', `${chuVDau} → ${chuVCuoi} mL`],
                ['Màu trong bình', tenMau],
                ['C đang đặt', `${fmt(cDangDat, C_DIGITS)} M`],
              ],
            };
          }

          const ctHienTai = B.data.chiThi || MOC.chiThiGanNhat() || 'pp';
          const tk = thongKeLuot(MOC.layLuotB2(), ctHienTai);
          const chuMauPh = daHut ? `${tenMau} (pH ${fmt(tt.ph, 2)})` : 'chưa có mẫu';
          const chuVTb = tk.duBaLuot ? `${fmt(tk.vTb, 2)} mL` : 'cần ≥ 3 lượt';
          return {
            label: 'Thể tích HCl 0,100 M đã thêm (mẫu A)',
            big: fmt(vDung, 2),
            unit: 'mL',
            cells: [
              ['V đầu → V cuối', `${chuVDau} → ${chuVCuoi} mL`],
              ['Màu · pH bình', chuMauPh],
              ['V trung bình', chuVTb],
            ],
          };
        },
      },
    },
  ],
};
