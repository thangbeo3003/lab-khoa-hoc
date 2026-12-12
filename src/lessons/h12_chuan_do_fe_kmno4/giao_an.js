/* GIÁO ÁN · CHEM12-48 · Chuẩn độ muối Fe(II) bằng dung dịch thuốc tím (Hoá 12, bài 27, tr. 132).
   Một bàn chuẩn độ họ G1 (banChuanDo từ kit/khuon_ban.js) dùng cho bước 2 (mẫu A FeSO₄) và bước 3 (Sát hạch mẫu ẩn FeSO₄ theo seed).
   Mọi con số và công thức lấy từ model.js; dữ kiện và nguồn đối chiếu tại facts.md. */
import { fmt } from '../../shell/shell.js';
import { KE, SINK, WASH, WASTE, rinse, banChuanDo } from '../../kit/khuon_ban.js';
import {
  EQ_CHUAN_DO,
  C_KMNO4,
  V_MAU,
  V_ACID,
  C_ACID,
  V_TRANG_BURET,
  V_ROT_COC,
  MUC_TITRATE,
  CAP_BURET,
  VACH_BURET,
  SO_LUOT_LAP,
  C_MAU_B2,
  RANGE_C,
  CAP_FLASK,
  CAP_CUP,
  WASTE_ML,
  HEX_TRONG,
  HEX_FESO4,
  HEX_KMNO4,
  SO_CON_FESO4,
  SO_CON_KMNO4,
  DO_MO_TRONG,
  DO_MO_MAU_NHAT,
  DO_MO_KMNO4,
  GIU_CAN_CANH_S,
  lamTronMl,
  vDauLuot,
  trangThaiBinh,
  ghiLuot,
  demLuotHopLe,
  vTrungBinh,
  nongDoAn,
  seedMoi,
} from './model.js';

export const CH4_SAI = 'Chưa đúng. Bấm Làm lại để thử đề mới.';

export const COLS_CHUAN_DO = [
  'Lượt',
  'V đầu (mL)',
  'V cuối (mL)',
  'V dùng (mL)',
  'Đánh giá · Kết quả',
];

export const VIEC_B2_CHUOI = [
  'rotCoc2',
  'trangBuret2',
  'napBuret2',
  'docDau2',
  'hutMau2',
  'themAcid2',
  'nhoChuanDo2',
  'docCuoi2',
];

export const VIEC_B3_CHUOI = [
  'rotCoc3',
  'trangBuret3',
  'napBuret3',
  'docDau3',
  'hutMau3',
  'themAcid3',
  'nhoChuanDo3',
  'docCuoi3',
];

const RANGE_NONG_DO = {
  ...RANGE_C,
  ref: RANGE_C.min,
  act: 'Chốt',
};

const PROPS_PHONG = [
  { kind: 'stool', at: [-2.2, 4.8], opts: { color: 0x4b5563 } },
  { kind: 'stool', at: [2.2, 4.8], opts: { color: 0x4b5563 } },
  { kind: 'coatstand', at: [-18.5, -16.8], ry: 0.45 },
  { kind: 'trolley', at: [16.5, -16.4], ry: -0.2 },
];

const VIEW_OVERVIEW = {
  target: [0, 2.2, -3.4],
  w: 22.0,
  h: 15.6,
  el: 22,
  az: 0,
  fov: 38,
  maxDist: 72,
  cy: 0.5,
};

const VIEW_CD = {
  target: [0, 1.05, 0.25],
  w: 8.2,
  h: 2.8,
  el: 25,
  az: -4,
};

const MAU_BAN_CD = '#7c3aed';
const TOA_DO_BAN_CD = [0, -5.2];
const VI_TRI_CHAI = { feso4: -2.9, h2so4: -2.2, kmno4: -1.5, z: -0.85 };

/* Móc nối không phụ thuộc DOM giữa giáo án và lesson.js */
const MOC = {
  layLuotB2: () => [],
  layLuotB3: () => [],
  daChotDungB2: () => false,
  dangKhoaLuotB3: () => false,
  ghiLuotB2: () => {},
  chotNongDoB2: () => {},
  ghiLuotB3: () => {},
  chamNongDoB3: () => {},
};

let seedB3HienTai = null;
let doiSeedKhiReset = false;
let vDauPhatLai = null;

export function ganMocBai(hooks) {
  Object.assign(MOC, hooks || {});
}

export function laySeedB3HienTai() {
  if (seedB3HienTai == null) {
    seedB3HienTai = ((Date.now() & 0x7fffffff) ^ 0x2468ace1) || 1;
  }
  return seedB3HienTai;
}

export function datSeedB3HienTai(seed) {
  if (Number.isFinite(seed) && seed > 0) {
    seedB3HienTai = Math.trunc(seed);
  }
}

export function danhDauDoiSeedB3() {
  doiSeedKhiReset = true;
}

export function datVDauPhatLai(v) {
  vDauPhatLai = Number.isFinite(v) ? v : null;
  capNhatTrangOptional();
}

function damBaoSeedB3() {
  const cur = laySeedB3HienTai();
  if (doiSeedKhiReset) {
    seedB3HienTai = seedMoi(cur);
    doiSeedKhiReset = false;
  }
  return seedB3HienTai;
}

const laBuoc3 = (B) => Boolean(B && B.opts && B.opts.step === 2);
const cMauHienTai = (B) => (laBuoc3(B) ? nongDoAn(B.data.seed ?? damBaoSeedB3()) : C_MAU_B2);
const vConLaiBuret = (B) => lamTronMl(CAP_BURET - (B.data.vHienTai ?? CAP_BURET));
const duBaHopLe = (rows) => demLuotHopLe(rows) >= SO_LUOT_LAP;

function trangThaiHienTai(B) {
  return trangThaiBinh(B.data.vThem || 0, cMauHienTai(B));
}

function capNhatSauNhungNho(B, stepObj, opt) {
  const chay = lamTronMl(B.chay || 0);
  B.data.vThem = lamTronMl((B.data.vThem || 0) + chay);
  B.data.vHienTai = Math.min(CAP_BURET, lamTronMl((B.data.vDau || 0) + B.data.vThem));
  if (Array.isArray(B.data.todo) && chay > 0) {
    B.data.todo.push([stepObj.id, opt && typeof opt.v === 'number' ? opt.v : 0]);
  }
  const st = trangThaiHienTai(B);
  B.vessel.flask.setFill(B.vessel.flask.fillOf(V_MAU + V_ACID + B.data.vThem));
  B.vessel.flask.look(st.mauHex, st.doMo);
  B.vessel.buret.setFill(B.vessel.buret.fillOf(Math.max(0, CAP_BURET - B.data.vHienTai)));
  B.vessel.buret.look(HEX_KMNO4, DO_MO_KMNO4);
  if (vDauPhatLai == null && B.data.vHienTai >= CAP_BURET - 1e-6) {
    B.say(`Buret đã chạm vạch ${fmt(CAP_BURET, 2)} mL. Hãy bấm đọc V cuối.`);
  }
}

export const meta = {
  id: 'h12_chuan_do_fe_kmno4',
  grade: 'Hoá 12',
  layout: 'full',
  book: {
    code: 'CHEM12-48',
    series: 'Kết nối tri thức',
    chapter: 8,
    chapterTitle: 'Sơ lược về dãy kim loại chuyển tiếp thứ nhất và phức chất',
    lesson: 27,
    lessonTitle: 'Đại cương về kim loại chuyển tiếp dãy thứ nhất',
    pages: '132',
  },
  title: 'Chuẩn độ muối Fe(II) bằng dung dịch KMnO₄',
  equation: EQ_CHUAN_DO,
  mainQuestion:
    'Không cần thêm chất chỉ thị ngoài, làm thế nào dùng dung dịch chuẩn KMnO₄ 0,020 M trên buret để nhận ra điểm cuối chuẩn độ dung dịch FeSO₄ trong môi trường H₂SO₄ loãng và tính chính xác nồng độ FeSO₄ từ ba phép đo lặp?',
  chain: [
    ['Trong bình còn Fe²⁺', 'màu tím KMnO₄ mất ngay khi xoay bình'],
    ['Giọt dư đầu tiên', 'dung dịch giữ màu hồng nhạt bền'],
    ['Vì sao', 'tỉ lệ 5 Fe²⁺ : 1 MnO₄⁻ trong acid, KMnO₄ tự chỉ thị'],
    ['Sát hạch', 'chuẩn độ 3 lượt tìm nồng độ mẫu ẩn'],
  ],
  disclaimer:
    'Bản dựng thử, chưa có giáo viên duyệt. Thí nghiệm theo bài 27 Hoá 12 Kết nối tri thức, trang 132 (lấy qua mô tả của dự án và bảng đối chiếu 3 phép đo lặp, chưa đối chiếu trực tiếp trang sách in). Nồng độ KMnO₄ 0,020 M, H₂SO₄ 1,0 M, thể tích lấy mẫu 10,0 mL và nồng độ các mẫu FeSO₄ là số do bài tự đặt để thực hành chuẩn độ.',
};

export const steps = [
  {
    short: 'Xem cả phòng',
    bench: null,
    link: [0, 1, 2, 3],
    q: 'Dung dịch KMnO₄ có màu tím rất đậm, còn muối FeSO₄ trong acid gần như không màu. Làm sao lợi dụng chính sự đổi màu ấy trên bộ buret – bình tam giác để đo nồng độ FeSO₄?',
    todo: 'Kéo để xoay nhìn quanh phòng, hoặc chạm vào bàn chuẩn độ để tới gần.',
  },
  {
    short: 'Chuẩn độ FeSO₄',
    bench: 'cd',
    eq: EQ_CHUAN_DO,
    link: [0, 1, 2],
    goal: 'Hoàn thành đủ 3 lượt chuẩn độ hợp lệ dừng ở màu hồng nhạt bền và chốt đúng C(FeSO₄) mẫu A.',
    q: 'Nhỏ KMnO₄ 0,020 M từ buret vào 10,0 mL mẫu A FeSO₄ có thêm khoảng 5 mL H₂SO₄ 1,0 M: dừng ở dấu hiệu nào cho mỗi lượt, và từ trung bình 3 lượt hợp lệ tính ra nồng độ mẫu A bằng bao nhiêu?',
    todo: 'Tráng buret bằng KMnO₄, rót KMnO₄ vào buret và đọc V đầu ở mép trên mặt khum; dùng pipette hút 10,0 mL mẫu A FeSO₄ vào bình tam giác, rót khoảng 5 mL H₂SO₄ 1,0 M; bấm mở khoá Chảy nhanh lúc đầu rồi chuyển sang Từng giọt khi gần điểm cuối tới lúc bình giữ màu hồng nhạt bền thì đọc V cuối. Bấm Làm lại rửa bình để đo đủ 3 lượt hợp lệ rồi tính và chốt nồng độ C(FeSO₄).',
  },
  {
    short: 'Sát hạch',
    bench: 'cd',
    eq: EQ_CHUAN_DO,
    link: [0, 1, 3],
    goal: 'Chuẩn độ đủ 3 lượt hợp lệ trên mẫu ẩn FeSO₄ và chốt C(FeSO₄) trong sai số ±0,003 M.',
    q: 'Xác định nồng độ mol của mẫu ẩn FeSO₄ (trong khoảng 0,060–0,140 M) bằng 3 lượt chuẩn độ hợp lệ với KMnO₄ 0,020 M.',
    todo: 'Chuẩn độ 10,0 mL mẫu ẩn FeSO₄ trong môi trường khoảng 5 mL H₂SO₄ 1,0 M: chuyển sang mức Từng giọt ngay khi chip báo mất màu chậm để dừng đúng ở màu hồng nhạt bền, đọc V cuối. Lặp đủ 3 lượt hợp lệ (loại lượt quá điểm cuối), tính C(FeSO₄) từ V trung bình rồi chỉnh mức và bấm chốt.',
  },
];

export const MIX = {
  tu: [
    [
      'Chuẩn độ oxi hoá – khử',
      'Phương pháp xác định nồng độ chưa biết của chất khử (như FeSO₄) bằng cách nhỏ từ buret dung dịch chất oxi hoá đã biết chính xác nồng độ (như KMnO₄ 0,020 M) cho tới khi phản ứng vừa kết thúc.',
    ],
    [
      'Điểm tương đương và điểm cuối',
      'Điểm tương đương là thời điểm số mol Fe²⁺ và MnO₄⁻ vừa đúng tỉ lệ phương trình 5 : 1; điểm cuối là thời điểm dừng chuẩn độ khi giọt KMnO₄ dư đầu tiên làm bình giữ màu hồng nhạt bền trên nền giấy trắng.',
    ],
    [
      'Tự chỉ thị của KMnO₄',
      'Trong môi trường H₂SO₄ loãng, MnO₄⁻ màu tím đậm bị khử thành Mn²⁺ gần như không màu; ngay khi hết Fe²⁺, chỉ một giọt MnO₄⁻ dư đã tạo sắc hồng nhạt dễ nhận ra nên không cần thêm chất chỉ thị riêng.',
    ],
    [
      'Đọc mép trên mặt khum',
      'Với dung dịch trong suốt mắt đọc ở đáy mặt khum lõm, nhưng dung dịch KMnO₄ có màu tím sẫm che khuất đáy mặt khum nên phải đọc vạch buret ngang mép trên mặt khum ở cả V đầu và V cuối.',
    ],
    [
      'Thể tích trung bình 3 lượt (V̄)',
      'Trung bình cộng của V dùng = V cuối − V đầu từ 3 lượt chuẩn độ hợp lệ đầu tiên cùng điều kiện; các lượt nhỏ quá tay (tím hồng đậm) mang nhãn quá điểm cuối và bị loại khỏi V̄ để không làm kết quả nồng độ cao giả tạo.',
    ],
  ],
  parts: [
    {
      name: 'Đặt vấn đề',
      sub: 'Làm quen bộ buret, pipette bầu và bình tam giác trên nền giấy trắng',
      scenes: [{ n: 'Khám phá phòng thí nghiệm', steps: [0] }],
    },
    {
      name: 'Tiến hành thí nghiệm',
      sub: 'Chuẩn độ mẫu A FeSO₄ đủ 3 lượt hợp lệ và tính nồng độ từ V̄',
      scenes: [
        {
          n: 'Chuẩn độ 3 lượt mẫu A FeSO₄',
          sub: 'Đọc mép trên mặt khum · dừng ở hồng nhạt bền · chốt C(FeSO₄)',
          steps: [1],
          cot: ['luot', 'vDau', 'vCuoi', 'vDung', 'danhGia'],
          so: 'vDung',
        },
      ],
    },
    {
      name: 'Giải thích',
      sub: 'Vai trò môi trường acid, cơ chế tự chỉ thị và quy tắc đọc vạch',
      chot: 'doc',
      scenes: [
        {
          n: 'Cơ chế tự chỉ thị và quy tắc chuẩn độ',
          id: 'vi-sao',
          giai: {
            buoc: 1,
            q: 'Vì sao chuẩn độ Fe²⁺ bằng KMnO₄ phải thêm H₂SO₄ loãng dư, không cần chất chỉ thị riêng, đọc vạch ở mép trên mặt khum và phải lấy trung bình ba lượt hợp lệ?',
            doc: [
              'Trong môi trường H₂SO₄ loãng dư, nguyên tử Mn(+7) trong ion MnO₄⁻ màu tím nhận 5 electron để khử sâu về Mn²⁺ gần như không màu, đồng thời mỗi ion Fe²⁺ nhường 1 electron thành Fe³⁺ vàng rất nhạt: 5Fe²⁺ + MnO₄⁻ + 8H⁺ → 5Fe³⁺ + Mn²⁺ + 4H₂O. Nếu thiếu acid, MnO₄⁻ chỉ bị khử về kết tủa nâu đen MnO₂ làm đục bình và sai lệch tỉ lệ mol 5 : 1. Nhờ sản phẩm gần như không màu trên nền giấy trắng, ngay giọt KMnO₄ dư đầu tiên sau khi hết Fe²⁺ đã tạo sắc hồng nhạt bền làm dấu hiệu điểm cuối.',
              'Dung dịch KMnO₄ 0,020 M có màu tím đậm che khuất đáy mặt khum nên cả V đầu và V cuối trên buret đều phải đọc thống nhất ở mép trên mặt khum để hiệu số V dùng = V cuối − V đầu không mang sai số hệ thống. Thực hiện đủ 3 phép đo lặp dừng đúng màu hồng nhạt bền (loại bỏ lượt quá điểm cuối) rồi tính C(FeSO₄) = 5 × C(KMnO₄) × V̄ / V(FeSO₄) giúp giảm sai số ngẫu nhiên của từng giọt.',
            ],
            luu: 'Mở tab Số liệu để xem lại V đầu, V cuối, V dùng của từng lượt và giá trị V trung bình 3 lượt hợp lệ đầu tiên.',
          },
        },
      ],
      sum: 'Trong môi trường H₂SO₄ loãng dư, KMnO₄ oxi hoá Fe²⁺ theo tỉ lệ 1 : 5 và tự báo điểm cuối bằng màu hồng nhạt bền ở giọt dư đầu tiên; đọc mép trên mặt khum và lấy trung bình 3 lượt hợp lệ cho kết quả nồng độ chính xác.',
    },
    {
      name: 'Vận dụng',
      sub: 'Chuẩn độ đủ 3 lượt hợp lệ xác định nồng độ mẫu ẩn FeSO₄',
      chot: 'doc',
      scenes: [
        {
          n: 'Xác định nồng độ mẫu ẩn FeSO₄',
          sub: 'Chuẩn độ 3 lượt hợp lệ · sai số ±0,003 M',
          steps: [2],
          cot: ['luot', 'vDau', 'vCuoi', 'vDung', 'danhGia'],
          so: 'danhGia',
        },
      ],
      sum: 'Phối hợp mức mở khoá Chảy nhanh khi xa điểm cuối với Từng giọt khi vết tím tan chậm giúp xác định tin cậy nồng độ mọi mẫu Fe(II) chưa biết.',
    },
  ],
  tongKet:
    'Chuẩn độ dung dịch muối Fe(II) bằng dung dịch chuẩn KMnO₄ trong môi trường H₂SO₄ loãng dựa trên phản ứng 5Fe²⁺ + MnO₄⁻ + 8H⁺ → 5Fe³⁺ + Mn²⁺ + 4H₂O: dừng ngay khi xuất hiện màu hồng nhạt bền ở giọt KMnO₄ dư đầu tiên, đọc V đầu và V cuối ở mép trên mặt khum, lặp đủ 3 lượt hợp lệ lấy V̄ rồi tính C(FeSO₄) = 5 × C(KMnO₄) × V̄ / V(FeSO₄).',
};

const STEPS_CD = [
  /* ---------- Bước 2 · Tiến hành thí nghiệm (mẫu A FeSO₄) ---------- */
  {
    id: 'rotCoc2',
    role: 'prepare',
    optional: true,
    due: (B) => !laBuoc3(B) && !B.st.rotCoc2,
    verb: 'pour',
    item: 'kmno4',
    into: ['cup'],
    fill: (B) => [0, B.vessel.cup.fillOf(V_ROT_COC)],
    label: 'Rót 30 mL KMnO₄ 0,020 M ra cốc rót',
    guard(B) {
      B.vessel.cup.look(HEX_KMNO4, DO_MO_KMNO4);
      return null;
    },
    apply(B) {
      B.data.cupMl = V_ROT_COC;
      B.data.todo.push(['rotCoc2']);
      B.vessel.cup.setFill(B.vessel.cup.fillOf(V_ROT_COC));
      B.vessel.cup.look(HEX_KMNO4, DO_MO_KMNO4);
    },
  },
  {
    id: 'trangBuret2',
    role: 'prepare',
    optional: false,
    needs: ['rotCoc2'],
    until: 'napBuret2',
    due: (B) => !laBuoc3(B) && Boolean(B.st.rotCoc2) && MOC.layLuotB2().length === 0 && !B.st.trangBuret2 && !B.st.napBuret2,
    verb: 'rinse',
    item: 'cup',
    into: ['buret'],
    ml: V_TRANG_BURET,
    label: 'Tráng buret bằng KMnO₄ từ cốc rót',
    guard(B) {
      B.vessel.buret.look(HEX_KMNO4, DO_MO_KMNO4);
      return null;
    },
    apply(B) {
      B.data.cupMl = lamTronMl(Math.max(0, (B.data.cupMl || V_ROT_COC) - V_TRANG_BURET));
      B.data.todo.push(['trangBuret2']);
      B.vessel.buret.setFill(0);
      B.vessel.cup.setFill(B.vessel.cup.fillOf(B.data.cupMl));
      if (B.data.cupMl > 0) B.vessel.cup.look(HEX_KMNO4, DO_MO_KMNO4);
    },
  },
  {
    id: 'napBuret2',
    role: 'prepare',
    optional: true,
    needs: ['rotCoc2'],
    due: (B) => !laBuoc3(B) && Boolean(B.st.rotCoc2) && (MOC.layLuotB2().length > 0 || Boolean(B.st.trangBuret2)) && !B.st.napBuret2,
    verb: 'pour',
    item: 'cup',
    into: ['buret'],
    fill: (B) => [0, B.vessel.buret.fillOf(CAP_BURET - B.data.vDau)],
    label: 'Rót KMnO₄ 0,020 M từ cốc vào buret',
    guard(B) {
      if (MOC.layLuotB2().length === 0 && !B.st.trangBuret2 && vDauPhatLai == null) {
        return 'Ở lượt đầu tiên, hãy tráng buret bằng dung dịch KMnO₄ 0,020 M trước khi nạp buret.';
      }
      B.vessel.buret.look(HEX_KMNO4, DO_MO_KMNO4);
      return null;
    },
    apply(B) {
      const napMl = lamTronMl(CAP_BURET - B.data.vDau);
      B.data.cupMl = lamTronMl(Math.max(0, (B.data.cupMl || V_ROT_COC) - napMl));
      B.data.vHienTai = B.data.vDau;
      B.data.todo.push(['napBuret2']);
      B.vessel.cup.setFill(B.vessel.cup.fillOf(B.data.cupMl));
      if (B.data.cupMl > 0) B.vessel.cup.look(HEX_KMNO4, DO_MO_KMNO4);
      B.vessel.buret.setFill(B.vessel.buret.fillOf(napMl));
      B.vessel.buret.look(HEX_KMNO4, DO_MO_KMNO4);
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
    mep: 'tren',
    label: 'Đọc V đầu trên buret ở mép trên mặt khum',
    apply(B) {
      B.data.daDocDau = true;
      B.data.todo.push(['docDau2']);
      if (vDauPhatLai == null) {
        B.say(`Mép trên mặt khum buret ở vạch V đầu = ${fmt(B.data.vDau, 2)} mL.`);
      }
    },
  },
  {
    id: 'hutMau2',
    role: 'prepare',
    optional: true,
    needs: ['docDau2'],
    due: (B) => !laBuoc3(B) && Boolean(B.st.docDau2) && !B.st.hutMau2,
    verb: 'pipet',
    item: 'feso4A',
    tool: 'pip',
    into: ['flask'],
    ml: V_MAU,
    color: HEX_FESO4,
    label: 'Dùng pipette hút 10,0 mL mẫu A FeSO₄ vào bình tam giác',
    apply(B) {
      B.data.todo.push(['hutMau2']);
      B.vessel.flask.setFill(B.vessel.flask.fillOf(V_MAU));
      B.vessel.flask.look(HEX_FESO4, DO_MO_MAU_NHAT);
    },
  },
  {
    id: 'themAcid2',
    role: 'prepare',
    optional: true,
    needs: ['hutMau2'],
    due: (B) => !laBuoc3(B) && Boolean(B.st.hutMau2) && !B.st.themAcid2,
    verb: 'pour',
    item: 'h2so4',
    into: ['flask'],
    fill: (B) => [B.vessel.flask.fillOf(V_MAU), B.vessel.flask.fillOf(V_MAU + V_ACID)],
    label: 'Rót khoảng 5 mL H₂SO₄ 1,0 M vào bình tam giác',
    apply(B) {
      B.data.todo.push(['themAcid2']);
      const st = trangThaiBinh(0, C_MAU_B2);
      B.vessel.flask.setFill(B.vessel.flask.fillOf(V_MAU + V_ACID));
      B.vessel.flask.look(st.mauHex, st.doMo);
    },
  },
  {
    id: 'nhoChuanDo2',
    role: 'prepare',
    optional: true,
    needs: ['themAcid2'],
    until: 'docCuoi2',
    repeat: true,
    due: (B) => !laBuoc3(B) && Boolean(B.st.themAcid2) && !B.st.docCuoi2 && vConLaiBuret(B) > 1e-6 && trangThaiHienTai(B).phanLoai === 'chua_toi',
    verb: 'titrate',
    item: 'buret',
    into: ['flask'],
    muc: MUC_TITRATE,
    label: 'Mở khoá buret chuẩn độ xuống bình tam giác',
    guard(B, o) {
      if (B.st.docCuoi2) return 'Lượt này đã đọc V cuối. Bấm Làm lại để đo lượt kế tiếp.';
      const ml = (o && o.ml) || MUC_TITRATE[1].ml;
      if ((B.data.vDau || 0) + (B.data.vThem || 0) + ml > CAP_BURET + 1e-6) {
        return `Phần KMnO₄ còn lại trong buret không đủ ${fmt(ml, 2)} mL. Hãy chọn Từng giọt hoặc dừng đọc V cuối.`;
      }
      return null;
    },
    apply(B, o) {
      capNhatSauNhungNho(B, this, o);
    },
  },
  {
    id: 'docCuoi2',
    role: 'prepare',
    optional: true,
    needs: ['nhoChuanDo2'],
    due: (B) => !laBuoc3(B) && Boolean(B.st.nhoChuanDo2) && !B.st.docCuoi2 && (vConLaiBuret(B) <= 1e-6 || trangThaiHienTai(B).phanLoai !== 'chua_toi'),
    verb: 'read',
    item: 'buret',
    mep: 'tren',
    label: 'Dừng chuẩn độ, đọc V cuối ở mép trên mặt khum',
    guard(B) {
      if ((B.data.vThem || 0) <= 1e-6) {
        return 'Hãy mở khoá buret nhỏ KMnO₄ xuống bình tam giác trước khi đọc V cuối.';
      }
      return null;
    },
    apply(B) {
      const vCuoi = lamTronMl(B.data.vHienTai);
      const kq = ghiLuot(B.data.vDau, vCuoi, C_MAU_B2);
      B.data.daDocCuoi = true;
      B.data.vCuoi = kq.vCuoi;
      B.data.vDung = kq.vDung;
      if (vDauPhatLai == null) {
        B.data.todo.push(['docCuoi2']);
        MOC.ghiLuotB2({
          ...kq,
          todo: B.data.todo.map((x) => [...x]),
        });
      }
    },
  },
  {
    id: 'tinhNongDo2',
    role: 'choose',
    var: 'cTinh2',
    optional: true,
    off: true,
    repeat: true,
    due: (B) => !laBuoc3(B) && duBaHopLe(MOC.layLuotB2()) && !MOC.daChotDungB2(),
    verb: 'none',
    range: RANGE_NONG_DO,
    label: 'Chốt nồng độ mẫu A FeSO₄ từ V trung bình: tự chọn',
    apply(B, o) {
      const cNhap = o && Number.isFinite(o.v) ? o.v : (B.want.cTinh2 ?? RANGE_C.min);
      MOC.chotNongDoB2(cNhap, B);
    },
  },

  /* ---------- Bước 3 · Sát hạch (mẫu ẩn FeSO₄ theo seed) ---------- */
  {
    id: 'rotCoc3',
    role: 'prepare',
    optional: true,
    off: true,
    needs: ['__moB3'],
    due: (B) => laBuoc3(B) && !B.data.khoaLuot && !B.st.rotCoc3,
    verb: 'pour',
    item: 'kmno4',
    into: ['cup'],
    fill: (B) => [0, B.vessel.cup.fillOf(V_ROT_COC)],
    label: 'Rót 30 mL KMnO₄ 0,020 M ra cốc rót',
    guard(B) {
      if (B.data.khoaLuot) return CH4_SAI;
      B.vessel.cup.look(HEX_KMNO4, DO_MO_KMNO4);
      return null;
    },
    apply(B) {
      B.data.cupMl = V_ROT_COC;
      B.vessel.cup.setFill(B.vessel.cup.fillOf(V_ROT_COC));
      B.vessel.cup.look(HEX_KMNO4, DO_MO_KMNO4);
    },
  },
  {
    id: 'trangBuret3',
    role: 'prepare',
    optional: false,
    off: true,
    needs: ['__moB3', 'rotCoc3'],
    until: 'napBuret3',
    due: (B) => laBuoc3(B) && !B.data.khoaLuot && Boolean(B.st.rotCoc3) && MOC.layLuotB3().length === 0 && !B.st.trangBuret3 && !B.st.napBuret3,
    verb: 'rinse',
    item: 'cup',
    into: ['buret'],
    ml: V_TRANG_BURET,
    label: 'Tráng buret bằng KMnO₄ từ cốc rót',
    guard(B) {
      if (B.data.khoaLuot) return CH4_SAI;
      B.vessel.buret.look(HEX_KMNO4, DO_MO_KMNO4);
      return null;
    },
    apply(B) {
      B.data.cupMl = lamTronMl(Math.max(0, (B.data.cupMl || V_ROT_COC) - V_TRANG_BURET));
      B.vessel.buret.setFill(0);
      B.vessel.cup.setFill(B.vessel.cup.fillOf(B.data.cupMl));
      if (B.data.cupMl > 0) B.vessel.cup.look(HEX_KMNO4, DO_MO_KMNO4);
    },
  },
  {
    id: 'napBuret3',
    role: 'prepare',
    optional: true,
    off: true,
    needs: ['__moB3', 'rotCoc3'],
    due: (B) => laBuoc3(B) && !B.data.khoaLuot && Boolean(B.st.rotCoc3) && (MOC.layLuotB3().length > 0 || Boolean(B.st.trangBuret3)) && !B.st.napBuret3,
    verb: 'pour',
    item: 'cup',
    into: ['buret'],
    fill: (B) => [0, B.vessel.buret.fillOf(CAP_BURET - B.data.vDau)],
    label: 'Rót KMnO₄ 0,020 M từ cốc vào buret',
    guard(B) {
      if (B.data.khoaLuot) return CH4_SAI;
      if (MOC.layLuotB3().length === 0 && !B.st.trangBuret3) {
        return 'Ở lượt đầu của đề hiện tại, hãy tráng buret bằng dung dịch KMnO₄ 0,020 M trước khi nạp buret.';
      }
      B.vessel.buret.look(HEX_KMNO4, DO_MO_KMNO4);
      return null;
    },
    apply(B) {
      const napMl = lamTronMl(CAP_BURET - B.data.vDau);
      B.data.cupMl = lamTronMl(Math.max(0, (B.data.cupMl || V_ROT_COC) - napMl));
      B.data.vHienTai = B.data.vDau;
      B.vessel.cup.setFill(B.vessel.cup.fillOf(B.data.cupMl));
      if (B.data.cupMl > 0) B.vessel.cup.look(HEX_KMNO4, DO_MO_KMNO4);
      B.vessel.buret.setFill(B.vessel.buret.fillOf(napMl));
      B.vessel.buret.look(HEX_KMNO4, DO_MO_KMNO4);
    },
  },
  {
    id: 'docDau3',
    role: 'prepare',
    optional: true,
    off: true,
    needs: ['__moB3', 'napBuret3'],
    due: (B) => laBuoc3(B) && !B.data.khoaLuot && Boolean(B.st.napBuret3) && !B.st.docDau3,
    verb: 'read',
    item: 'buret',
    mep: 'tren',
    label: 'Đọc V đầu trên buret ở mép trên mặt khum',
    apply(B) {
      B.data.daDocDau = true;
      B.say(`Mép trên mặt khum buret ở vạch V đầu = ${fmt(B.data.vDau, 2)} mL.`);
    },
  },
  {
    id: 'hutMau3',
    role: 'prepare',
    optional: true,
    off: true,
    needs: ['__moB3', 'docDau3'],
    due: (B) => laBuoc3(B) && !B.data.khoaLuot && Boolean(B.st.docDau3) && !B.st.hutMau3,
    verb: 'pipet',
    item: 'feso4B',
    tool: 'pip',
    into: ['flask'],
    ml: V_MAU,
    color: HEX_FESO4,
    label: 'Dùng pipette hút 10,0 mL mẫu ẩn FeSO₄ vào bình tam giác',
    apply(B) {
      B.vessel.flask.setFill(B.vessel.flask.fillOf(V_MAU));
      B.vessel.flask.look(HEX_FESO4, DO_MO_MAU_NHAT);
    },
  },
  {
    id: 'themAcid3',
    role: 'prepare',
    optional: true,
    off: true,
    needs: ['__moB3', 'hutMau3'],
    due: (B) => laBuoc3(B) && !B.data.khoaLuot && Boolean(B.st.hutMau3) && !B.st.themAcid3,
    verb: 'pour',
    item: 'h2so4',
    into: ['flask'],
    fill: (B) => [B.vessel.flask.fillOf(V_MAU), B.vessel.flask.fillOf(V_MAU + V_ACID)],
    label: 'Rót khoảng 5 mL H₂SO₄ 1,0 M vào bình tam giác',
    apply(B) {
      const st = trangThaiBinh(0, cMauHienTai(B));
      B.vessel.flask.setFill(B.vessel.flask.fillOf(V_MAU + V_ACID));
      B.vessel.flask.look(st.mauHex, st.doMo);
    },
  },
  {
    id: 'nhoChuanDo3',
    role: 'prepare',
    optional: true,
    off: true,
    needs: ['__moB3', 'themAcid3'],
    until: 'docCuoi3',
    repeat: true,
    due: (B) => laBuoc3(B) && !B.data.khoaLuot && Boolean(B.st.themAcid3) && !B.st.docCuoi3 && vConLaiBuret(B) > 1e-6 && trangThaiHienTai(B).phanLoai === 'chua_toi',
    verb: 'titrate',
    item: 'buret',
    into: ['flask'],
    muc: MUC_TITRATE,
    label: 'Mở khoá buret chuẩn độ xuống bình tam giác',
    guard(B, o) {
      if (B.data.khoaLuot) return CH4_SAI;
      if (B.st.docCuoi3) return 'Lượt này đã đọc V cuối. Bấm Làm lại để đo lượt kế tiếp.';
      const ml = (o && o.ml) || MUC_TITRATE[1].ml;
      if ((B.data.vDau || 0) + (B.data.vThem || 0) + ml > CAP_BURET + 1e-6) {
        return `Phần KMnO₄ còn lại trong buret không đủ ${fmt(ml, 2)} mL. Hãy chọn Từng giọt hoặc dừng đọc V cuối.`;
      }
      return null;
    },
    apply(B, o) {
      capNhatSauNhungNho(B, this, o);
    },
  },
  {
    id: 'docCuoi3',
    role: 'prepare',
    optional: true,
    off: true,
    needs: ['__moB3', 'nhoChuanDo3'],
    due: (B) => laBuoc3(B) && !B.data.khoaLuot && Boolean(B.st.nhoChuanDo3) && !B.st.docCuoi3 && (vConLaiBuret(B) <= 1e-6 || trangThaiHienTai(B).phanLoai !== 'chua_toi'),
    verb: 'read',
    item: 'buret',
    mep: 'tren',
    label: 'Dừng chuẩn độ, đọc V cuối ở mép trên mặt khum',
    guard(B) {
      if (B.data.khoaLuot) return CH4_SAI;
      if ((B.data.vThem || 0) <= 1e-6) {
        return 'Hãy mở khoá buret nhỏ KMnO₄ xuống bình tam giác trước khi đọc V cuối.';
      }
      return null;
    },
    apply(B) {
      const vCuoi = lamTronMl(B.data.vHienTai);
      const cAn = cMauHienTai(B);
      const kq = ghiLuot(B.data.vDau, vCuoi, cAn);
      B.data.daDocCuoi = true;
      B.data.vCuoi = kq.vCuoi;
      B.data.vDung = kq.vDung;
      MOC.ghiLuotB3({
        ...kq,
        seed: B.data.seed,
      });
    },
  },
  {
    id: 'chotNongDo3',
    role: 'choose',
    var: 'cTinh3',
    optional: true,
    off: true,
    needs: ['__moB3'],
    repeat: true,
    due: (B) => laBuoc3(B) && !B.data.khoaLuot && duBaHopLe(MOC.layLuotB3()) && !B.st.chotNongDo3,
    verb: 'none',
    range: RANGE_NONG_DO,
    label: 'Chốt nồng độ mẫu ẩn FeSO₄ từ V trung bình: tự chọn',
    guard(B) {
      if (B.data.khoaLuot) return CH4_SAI;
      return null;
    },
    apply(B, o) {
      const cNhap = o && Number.isFinite(o.v) ? o.v : (B.want.cTinh3 ?? RANGE_C.min);
      MOC.chamNongDoB3(cNhap, B);
    },
  },
];

function capNhatTrangOptional() {
  const s2 = STEPS_CD.find((x) => x.id === 'trangBuret2');
  const s3 = STEPS_CD.find((x) => x.id === 'trangBuret3');
  if (s2) s2.optional = vDauPhatLai != null || MOC.layLuotB2().length > 0;
  if (s3) s3.optional = MOC.layLuotB3().length > 0;
}

export function dongBoMoChot(labInst) {
  const B = labInst && labInst.benches && labInst.benches.cd;
  if (!B) return;
  const stepIdx = B.opts ? B.opts.step : 0;
  labInst.enable('cd', 'tinhNongDo2', stepIdx === 1 && duBaHopLe(MOC.layLuotB2()));
  labInst.enable(
    'cd',
    'chotNongDo3',
    stepIdx === 2 && duBaHopLe(MOC.layLuotB3()),
  );
}

export function khoaLuotHienTaiB3(labInst) {
  const B = labInst && labInst.benches && labInst.benches.cd;
  if (!B) return;
  B.data.khoaLuot = true;
  delete B.st.__moB3;
}

export function chuanBiBuoc(labInst, stepIdx) {
  if (!labInst) return;
  capNhatTrangOptional();
  labInst.setup('cd', { step: stepIdx });
  VIEC_B2_CHUOI.forEach((id) => labInst.enable('cd', id, stepIdx !== 2));
  VIEC_B3_CHUOI.forEach((id) => labInst.enable('cd', id, stepIdx === 2));
  dongBoMoChot(labInst);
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
      name: 'Bàn chuẩn độ oxi hoá – khử',
      short: 'Chuẩn độ',
      color: MAU_BAN_CD,
      at: TOA_DO_BAN_CD,
      ref: { cTinh2: RANGE_C.min, cTinh3: RANGE_C.min },
      closeup: true,
      closeupHold: GIU_CAN_CANH_S,
      eq: EQ_CHUAN_DO,
      cond: (B) => (laBuoc3(B)
        ? '10,0 mL mẫu ẩn FeSO₄ + khoảng 5 mL H₂SO₄ 1,0 M · chuẩn độ bằng KMnO₄ 0,020 M · đo đủ 3 lượt hợp lệ rồi chốt C(FeSO₄)'
        : '10,0 mL mẫu A FeSO₄ + khoảng 5 mL H₂SO₄ 1,0 M · chuẩn độ bằng KMnO₄ 0,020 M · đo đủ 3 lượt hợp lệ rồi tính C(FeSO₄)'),
      text: 'Buret 25 mL chứa dung dịch chuẩn KMnO₄ 0,020 M kẹp thẳng đứng trên bình tam giác lót giấy trắng; dùng pipette bầu có quả bóp hút 10,0 mL FeSO₄ và thêm khoảng 5 mL H₂SO₄ 1,0 M.',
      note: 'KMnO₄ là chất oxi hoá mạnh, dây ra tay sẽ nhuộm nâu da và quần áo; H₂SO₄ loãng gây kích ứng da và mắt: đeo kính, găng tay, dùng quả bóp cao su khi hút bằng pipette (tuyệt đối không hút bằng miệng) và đổ dung dịch sau chuẩn độ vào cốc thải.',
      view: VIEW_CD,
      items: [
        KE,
        ...banChuanDo({
          x: 0,
          cap: CAP_BURET,
          vach: VACH_BURET,
          flaskCap: CAP_FLASK,
          pipCap: V_MAU,
          cupCap: CAP_CUP,
          tagFlask: 'Bình tam giác · rỗng',
          tagCup: 'Cốc rót · rỗng',
        }),
        {
          id: 'feso4A',
          kind: 'bottle',
          at: [VI_TRI_CHAI.feso4, VI_TRI_CHAI.z],
          opts: {
            title: 'FeSO₄',
            sub: 'mẫu A',
            name: 'Iron(II) sulfate',
            content: SO_CON_FESO4,
          },
          tag: 'FeSO₄ · mẫu A',
          lop: 'sau',
          tram: 'mau',
          show: (B) => !laBuoc3(B),
        },
        {
          id: 'feso4B',
          kind: 'bottle',
          at: [VI_TRI_CHAI.feso4, VI_TRI_CHAI.z],
          opts: {
            title: 'FeSO₄',
            sub: 'mẫu ẩn',
            name: 'Iron(II) sulfate',
            content: SO_CON_FESO4,
          },
          tag: 'FeSO₄ · mẫu ẩn',
          lop: 'sau',
          tram: 'mau',
          show: (B) => laBuoc3(B),
        },
        {
          id: 'h2so4',
          kind: 'bottle',
          at: [VI_TRI_CHAI.h2so4, VI_TRI_CHAI.z],
          opts: {
            title: 'H₂SO₄',
            sub: `${fmt(C_ACID, 1)} M`,
            name: 'Sulfuric acid loãng',
          },
          tag: `H₂SO₄ ${fmt(C_ACID, 1)} M`,
          lop: 'sau',
          tram: 'thu',
        },
        {
          id: 'kmno4',
          kind: 'bottle',
          at: [VI_TRI_CHAI.kmno4, VI_TRI_CHAI.z],
          opts: {
            title: 'KMnO₄',
            sub: `${fmt(C_KMNO4, 3)} M`,
            name: 'Potassium permanganate',
            content: SO_CON_KMNO4,
          },
          tag: `KMnO₄ ${fmt(C_KMNO4, 3)} M`,
          lop: 'sau',
          tram: 'thu',
        },
        SINK,
        WASH,
        WASTE,
      ],
      steps: STEPS_CD,
      rinse: rinse(WASTE_ML),
      cols: COLS_CHUAN_DO,
      init(B) {
        capNhatTrangOptional();
        if (laBuoc3(B)) {
          const seed = damBaoSeedB3();
          const luotIdx = MOC.layLuotB3().length;
          B.data.seed = seed;
          B.data.luotIdx = luotIdx;
          B.data.vDau = vDauLuot(luotIdx);
          B.data.khoaLuot = MOC.dangKhoaLuotB3();
          if (!B.data.khoaLuot) B.st.__moB3 = true;
        } else {
          const luotIdx = MOC.layLuotB2().length;
          B.data.luotIdx = luotIdx;
          B.data.vDau = vDauPhatLai != null ? vDauPhatLai : vDauLuot(luotIdx);
          B.data.khoaLuot = false;
        }
        B.data.vThem = 0;
        B.data.vHienTai = CAP_BURET;
        B.data.cupMl = 0;
        B.data.daDocDau = false;
        B.data.daDocCuoi = false;
        B.data.vCuoi = null;
        B.data.vDung = 0;
        B.data.todo = [];
        if (B.vessel.cup) {
          B.vessel.cup.setFill(0);
          B.vessel.cup.look(HEX_TRONG, DO_MO_TRONG);
        }
      },
      chem: {
        show(B) {
          const b3 = laBuoc3(B);
          const daRotCoc = b3 ? B.st.rotCoc3 : B.st.rotCoc2;
          const daTrang = b3 ? B.st.trangBuret3 : B.st.trangBuret2;
          const daNap = b3 ? B.st.napBuret3 : B.st.napBuret2;
          const daDocDau = b3 ? B.st.docDau3 : B.st.docDau2;
          const daHut = b3 ? B.st.hutMau3 : B.st.hutMau2;
          const daAcid = b3 ? B.st.themAcid3 : B.st.themAcid2;
          const daChuanDo = b3 ? B.st.nhoChuanDo3 : B.st.nhoChuanDo2;
          const daDocCuoi = b3 ? B.st.docCuoi3 : B.st.docCuoi2;

          B.tag('pip', `Pipette ${fmt(V_MAU, 1)} mL`);

          const cupMl = B.data.cupMl || 0;
          if (!daRotCoc || cupMl <= 0.01) {
            B.tag('cup', 'Cốc rót · rỗng');
          } else if (!daNap) {
            B.tag('cup', `Cốc rót · ${fmt(cupMl, 1)} mL KMnO₄`);
          } else {
            B.tag('cup', `Cốc rót · còn ${fmt(cupMl, 1)} mL`);
          }

          if (!daTrang && !daNap) {
            B.tag('buret', `Buret ${CAP_BURET} mL · rỗng`);
          } else if (daTrang && !daNap) {
            B.tag('buret', `Buret ${CAP_BURET} mL · đã tráng KMnO₄`);
          } else if (daNap && !daDocDau) {
            B.tag('buret', `Buret ${CAP_BURET} mL · đã nạp KMnO₄`);
          } else if (daDocCuoi) {
            B.tag('buret', `Buret ${CAP_BURET} mL · V cuối ${fmt(B.data.vCuoi, 2)} mL`);
          } else if (daChuanDo && (B.data.vThem || 0) > 0) {
            B.tag('buret', `Buret ${CAP_BURET} mL · vạch ${fmt(B.data.vHienTai, 2)} mL`);
          } else {
            B.tag('buret', `Buret ${CAP_BURET} mL · V đầu ${fmt(B.data.vDau, 2)} mL`);
          }

          const tenMau = b3 ? 'mẫu ẩn' : 'mẫu A';
          if (!daHut) {
            B.tag('flask', 'Bình tam giác · rỗng');
          } else if (!daAcid) {
            B.tag('flask', `Bình tam giác · ${fmt(V_MAU, 1)} mL ${tenMau}`);
          } else if ((B.data.vThem || 0) <= 0) {
            B.tag('flask', `Bình tam giác · ${tenMau} + H₂SO₄`);
          } else {
            const st = trangThaiHienTai(B);
            if (st.phanLoai === 'hop_le') {
              B.tag('flask', 'Bình tam giác · hồng nhạt bền (điểm cuối)');
            } else if (st.phanLoai === 'qua_diem_cuoi') {
              B.tag('flask', 'Bình tam giác · tím hồng đậm (quá điểm cuối)');
            } else if (st.ganDiemCuoi) {
              B.tag('flask', 'Bình tam giác · mất màu chậm, gần điểm cuối');
            } else {
              B.tag('flask', 'Bình tam giác · mất màu tím');
            }
          }
        },
        read(B) {
          const b3 = laBuoc3(B);
          const daDocDau = b3 ? B.st.docDau3 : B.st.docDau2;
          const daDocCuoi = b3 ? B.st.docCuoi3 : B.st.docCuoi2;
          const ds = b3 ? MOC.layLuotB3() : MOC.layLuotB2();
          const soHopLe = demLuotHopLe(ds);
          const vTb = vTrungBinh(ds);
          const vachDoc = !daDocDau ? '—' : fmt(daDocCuoi ? B.data.vCuoi : B.data.vHienTai, 2);
          return {
            label: b3
              ? 'Vạch buret KMnO₄ 0,020 M (mép trên · mẫu ẩn)'
              : 'Vạch buret KMnO₄ 0,020 M (mép trên · mẫu A)',
            big: vachDoc,
            unit: daDocDau ? 'mL' : '',
            cells: [
              ['V đã nhỏ lượt này', `${fmt(B.data.vThem || 0, 2)} mL`],
              ['Lượt hợp lệ', `${Math.min(soHopLe, SO_LUOT_LAP)}/${SO_LUOT_LAP} lượt`],
              ['V trung bình (3 lượt)', vTb != null ? `${fmt(vTb, 2)} mL` : 'chờ đủ 3 lượt'],
            ],
          };
        },
      },
    },
  ],
};
