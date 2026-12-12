/* Giáo án bài CHEM10-07 · Thí nghiệm Thomson và Rutherford: phát hiện electron và hạt nhân
   (Hoá 10 · Kết nối tri thức · Chương 1 Cấu tạo nguyên tử · Bài 1 Thành phần của nguyên tử · tr. 13–16).
   Dựng đúng theo bảng thiết kế thiet_ke_bai/CHEM10-07.md; món chuẩn và khuôn trạm họ nguyên tử
   import từ ../../kit/khuon_ban.js; toàn bộ con số và phép tính lấy từ ./model.js. */

import {
  SINK, WASH, WASTE, rinse, banThomson, banRutherford,
} from '../../kit/khuon_ban.js';
import {
  UA_CHUAN, UA_CAO, UE_TAT, UE_CHUAN, UE_CAO, B_MT, DUR_THOMSON,
  TOI_DA_UA_KV, TOI_DA_UE_KV,
  D_KHONG_UM, D_CHUAN_UM, D_GAP_DOI_UM, E_CHUAN_MEV, E_CAO_MEV,
  N_ALPHA_TH, E_SH_MEV, N_ALPHA_SH, DO_DAY_SH, MA_LA_AN,
  DUR_RUTHERFORD, GOC_MAN_DEG, WASTE_ML,
  HIEN_THI, MAU_BAN, VI_TRI_BAN, GOC_NHIN,
  CHE_DO_TRUONG, CHE_DO_NAM_CHAM,
  fmtSoNguyen, fmtThapPhan,
  tinhThomson, keyThomson, duBonLuotThomson,
  tinhRutherford, keyRutherford, duBaLuotRutherford,
  xao, seedMoi, seedDauPhien, thuSatHach, kiemNhan,
} from './model.js';

export {
  HIEN_THI, MAU_BAN, UA_CHUAN, E_CHUAN_MEV, E_SH_MEV, D_CHUAN_UM,
  duBonLuotThomson, duBaLuotRutherford, seedMoi, seedDauPhien,
};

const RINSE_KHO = rinse(WASTE_ML);
const CH4_SAI = 'Chưa đúng. Bấm Làm lại để thử đề mới.';

export const COLS_BANG = {
  buoc2: ['Cấu hình trường', 'U_a (kV)', 'Độ lệch y (mm)', 'Chiều lệch'],
  buoc3: ['Lá vàng · E_α', 'Đi thẳng (< 10°)', 'Lệch (10°–90°)', 'Bật ngược (> 90°)'],
  buoc4: ['Mẫu lá', 'Đi thẳng (< 10°)', 'Lệch (10°–90°)', 'Bật ngược (> 90°)', 'Kết quả'],
};

export const VIEC_RUTHERFORD = {
  buoc3: ['chonLa', 'chonNangLuong', 'banAlpha'],
  buoc4: ['chonLaAn', 'banAlphaSh', 'nX', 'nY', 'nZ'],
};

export const meta = {
  id: 'h10_thomson_rutherford',
  grade: 'Hoá 10',
  book: {
    code: 'CHEM10-07',
    series: 'Kết nối tri thức',
    chapter: 1,
    chapterTitle: 'Cấu tạo nguyên tử',
    lesson: 1,
    lessonTitle: 'Thành phần của nguyên tử',
    pages: '13–16',
  },
  title: 'Thí nghiệm Thomson và Rutherford: phát hiện electron và hạt nhân',
  equation: 'e⁻ (q < 0) lệch về bản + · ⁴He²⁺ (α) + ¹⁹⁷Au → p_bật(d, E) ∝ d / E²',
  layout: 'full',
  chain: [
    ['Ống phóng điện Thomson', 'tia âm cực lệch về bản + → electron'],
    ['Hạt α bắn lá vàng', 'đa số đi thẳng, 1/8000 bật ngược → hạt nhân'],
    ['Cấu tạo rỗng', 'r(Au) ≈ 20 000 × R(hạt nhân)'],
    ['Sát hạch', 'đo độ dày 3 lá vàng ẩn bằng hạt α'],
  ],
  mainQuestion: 'Hai thí nghiệm lịch sử của Thomson và Rutherford cung cấp những bằng chứng thực nghiệm nào về các hạt cấu tạo nên nguyên tử và cấu tạo rỗng của nguyên tử?',
  disclaimer: 'Bản dựng thử, chưa có giáo viên duyệt. Nội dung thí nghiệm theo bài 1 Hoá 10 Kết nối tri thức (lấy qua mô tả và tài liệu dự án, chưa đối chiếu sách in). Ống phóng điện cao thế và nguồn phóng xạ α chỉ mô phỏng vì lý do an toàn. Kích thước ống, các mức điện áp, từ trường, mức năng lượng bổ sung và bộ số đếm hạt tất định từng vùng góc là số liệu minh hoạ do bài tự đặt, hiệu chỉnh theo mốc tỉ lệ 1/8000 của Geiger–Marsden.',
};

export const steps = [
  {
    short: 'Xem cả phòng',
    bench: null,
    link: [0, 1, 2, 3],
    q: 'Nguyên tử nhỏ tới mức không thể nhìn bằng kính hiển vi quang học. Thomson và Rutherford đã dùng hai thí nghiệm nào để phát hiện ra electron và hạt nhân?',
    todo: 'Kéo để xoay nhìn quanh phòng, hoặc chạm vào một bàn để tới gần xem hệ thiết bị trên bàn đó.',
  },
  {
    short: 'Ống phóng điện Thomson',
    bench: 'thomson',
    link: 0,
    eq: 'e⁻ (q < 0): F_E = q·E (hướng về bản +) · F_B = q·(v × B)',
    cond: 'Ống phóng điện chân không · U_a = 5,0 kV (tuỳ chọn 10,0 kV) · điện trường bản tụ hoặc nam châm B = 0,50 mT',
    q: 'Chùm tia phát từ cực âm trong ống phóng điện đi theo đường nào khi tắt trường, và bị lệch về phía nào khi đặt vào điện trường hoặc từ trường?',
    todo: 'Lần lượt chọn chế độ trường rồi bật nguồn cao thế cho đủ 4 lượt bắt buộc: tắt trường đối chứng, điện trường 0,50 kV (bản trên +), đảo cực điện trường (bản dưới +), và tắt điện trường + đưa nam châm chữ U lại gần ống. Có thể thử thêm 1,00 kV hoặc U_a = 10,0 kV.',
  },
  {
    short: 'Hạt α bắn lá vàng',
    bench: 'rutherford',
    link: 1,
    eq: '⁴He²⁺ (α) + ¹⁹⁷Au → đa số đi thẳng · p_bật(d, E) ∝ d / E²',
    cond: 'Chùm 80 000 hạt α · E_α = 5,0 MeV (tuỳ chọn 8,0 MeV) · lá vàng Au 0 / 0,4 / 0,8 µm · màn ZnS 340°',
    q: 'Khi bắn 80 000 hạt α (5,0 MeV) qua lá vàng cực mỏng (0,4 µm rồi 0,8 µm) so với khi không đặt lá, số hạt đi thẳng, lệch hướng và bật ngược thay đổi ra sao?',
    todo: 'Lần lượt thay lá vàng và mở cửa trập nguồn α cho đủ 3 lượt bắt buộc ở 5,0 MeV: không đặt lá (đối chứng), lá vàng 0,4 µm và lá vàng dày gấp đôi 0,8 µm. Có thể đổi năng lượng sang 8,0 MeV để quan sát thêm.',
  },
  {
    short: 'Sát hạch',
    bench: 'rutherford',
    link: [1, 2, 3],
    eq: '',
    eqSauDat: '⁴He²⁺ (α) + ¹⁹⁷Au: p_lệch ∝ d (cùng E_α = 6,0 MeV)',
    cond: 'Chùm 100 000 hạt α · E_α = 6,0 MeV · 3 lá vàng mất nhãn độ dày (0,2 · 0,6 · 1,2 µm)',
    q: 'Ba lá vàng mất nhãn độ dày Lá X, Lá Y, Lá Z ứng với 0,2 µm, 0,6 µm và 1,2 µm. Lá nào có độ dày nào?',
    todo: 'Lắp từng lá ẩn Lá X, Lá Y, Lá Z vào tâm màn huỳnh quang, mở cửa trập nguồn α 6,0 MeV bắn 100 000 hạt để đọc số hạt lệch và bật ngược, rồi gán đủ 3 nhãn độ dày. Sai thì bấm Làm lại để nhận bộ đề mới.',
  },
];

export const MIX = {
  tu: [
    [
      'Tia âm cực và electron (e⁻)',
      'Chùm hạt phát ra từ cực âm (cathode) trong ống phóng điện khí loãng ở điện áp cao; vì luôn bị hút về bản dương (+) và bị lệch trong từ trường nên các hạt này mang điện tích âm, gọi là electron (e = 1,602 × 10⁻¹⁹ C, m_e = 9,109 × 10⁻³¹ kg).',
    ],
    [
      'Hạt α (⁴He²⁺)',
      'Hạt mang điện tích dương (+2e) có khối lượng lớn hơn electron hơn 7 000 lần, phát ra từ nguồn phóng xạ trong hộp chì có khe chuẩn trực; dùng làm "đạn" dò cấu tạo bên trong lá vàng mỏng.',
    ],
    [
      'Màn huỳnh quang ZnS',
      'Màn phủ kẽm sulfide (ZnS) hình vòng tròn bao quanh lá vàng; mỗi khi một hạt α đập tới, màn phát ra một chấm sáng nhỏ giúp đếm số hạt đi thẳng (< 10°), lệch hướng (10°–90°) và bật ngược (> 90°).',
    ],
    [
      'Hạt nhân nguyên tử và cấu tạo rỗng',
      'Tâm cực nhỏ ở giữa nguyên tử mang toàn bộ điện tích dương và gần như toàn bộ khối lượng nguyên tử (với ¹⁹⁷Au, bán kính nguyên tử 144 pm lớn gấp khoảng 20 000 lần bán kính hạt nhân 7,27 fm). Vì hạt nhân mang điện dương nên đẩy mạnh hạt α (+2), còn neutron không mang điện ở lò phản ứng hạt nhân dễ tiến tới hạt nhân hơn.',
    ],
  ],
  parts: [
    {
      name: 'Đặt vấn đề',
      sub: 'Quan sát hai hệ thí nghiệm nguyên tử',
      scenes: [{ n: 'Khám phá phòng thí nghiệm', steps: [0] }],
    },
    {
      name: 'Tiến hành thí nghiệm',
      sub: 'Khảo sát độc lập hai thí nghiệm lịch sử',
      kind: 'rieng',
      chot: 'doc',
      scenes: [
        {
          n: 'Ống phóng điện Thomson',
          sub: 'Tia âm cực trong điện trường và từ trường',
          steps: [1],
          cot: ['cauHinhB2', 'uaB2', 'yB2', 'chieuB2'],
        },
        {
          n: 'Hạt α bắn lá vàng',
          sub: 'Đếm hạt đi thẳng, lệch, bật ngược (0,4 và 0,8 µm)',
          steps: [2],
          cot: ['laB3', 'thangB3', 'lechB3', 'batB3'],
        },
      ],
      sum: 'Thí nghiệm Thomson chứng tỏ nguyên tử chứa electron mang điện âm (tia âm cực lệch về bản dương và lệch trong từ trường); thí nghiệm Rutherford chứng tỏ nguyên tử có cấu tạo rỗng với hạt nhân cực nhỏ mang điện dương ở tâm (đa số hạt α đi thẳng, rất ít bật ngược và tăng gấp đôi khi lá vàng dày gấp đôi).',
    },
    {
      name: 'Giải thích',
      sub: 'Từ bằng chứng thí nghiệm tới cấu tạo nguyên tử',
      scenes: [
        {
          n: 'Vì sao tia âm cực là electron?',
          id: 'giai-thomson',
          giai: {
            buoc: 1, /* chỉ số mảng steps, đếm từ 0: bước 2 bàn thomson */
            q: 'Vì sao tia âm cực lệch về bản dương (+) trong điện trường và bị lệch trong từ trường chứng tỏ nguyên tử không còn là khối cầu đặc không chia nhỏ được?',
            doc: [
              'Trong ống phóng điện khí loãng, khi đặt điện áp cao (U_a = 5,0 kV), chùm tia phát từ cathode đi thẳng tới tâm màn huỳnh quang. Ngay khi bật điện trường giữa hai bản tụ, lực điện F_E = q·E kéo chùm tia về phía bản dương (+); đảo cực bản tụ thì chùm tia lập tức đảo chiều để tiếp tục hướng về bản dương (+). Đặt nam châm chữ U lại gần, lực Lorentz F_B = q·(v × B) tiếp tục bẻ cong chùm tia.',
              'Hai bằng chứng đó khẳng định tia âm cực là dòng hạt vật chất mang điện tích âm — gọi là electron (e⁻). Thomson còn đo được tỉ số e/m_e giống hệt nhau dù thay đổi kim loại làm điện cực hay loại khí loãng, chứng minh electron là hạt sơ cấp có mặt trong mọi nguyên tử.',
            ],
            luu: 'Xem lại độ lệch y (mm) ở các chế độ điện trường và từ trường trong tab Số liệu.',
          },
        },
        {
          n: 'Vì sao nguyên tử có cấu tạo rỗng?',
          id: 'giai-rutherford',
          giai: {
            buoc: 2, /* chỉ số mảng steps, đếm từ 0: bước 3 bàn rutherford */
            q: 'Vì sao kết quả bắn hạt α qua lá vàng bác bỏ mô hình "bánh pudding" của Thomson và dẫn tới mô hình hạt nhân nguyên tử?',
            doc: [
              'Nếu điện tích dương trải đều khắp nguyên tử như mô hình "bánh pudding" của Thomson thì điện trường bên trong nguyên tử quá yếu, không bao giờ đẩy bật ngược được hạt α nặng và bay nhanh. Thực tế trên lá vàng 0,4 µm, tới 98,36 % hạt α đi xuyên thẳng, chỉ 1,63 % lệch hướng và khoảng 1/8000 (10/80 000) hạt bị bật ngược quá 90°.',
              'Để đẩy bật ngược được hạt α (+2e), toàn bộ điện tích dương và gần như toàn bộ khối lượng nguyên tử phải nén vào một hạt nhân cực nhỏ ở tâm: với ¹⁹⁷Au, bán kính hạt nhân chỉ R ≈ 7,27 fm so với bán kính nguyên tử r ≈ 144 pm (tỉ số khoảng 2,0 × 10⁴ lần, phần thể tích hạt nhân chỉ cỡ 1,3 × 10⁻¹³ — hình dung hạt nhân như viên bi 1 cm đặt giữa khoảng trống rộng gần 200 m).',
              'Cũng vì hạt nhân mang điện tích dương rất lớn (như 52 proton ở ¹³⁰Te trong lò phản ứng hạt nhân Đà Lạt) nên hạt α (+2) bị đẩy mạnh, còn neutron không mang điện không bị lực đẩy tĩnh điện nên dễ đi thẳng tới hạt nhân hơn để tạo đồng vị phóng xạ I-131.',
            ],
            luu: 'Xem lại số hạt đi thẳng, lệch hướng và bật ngược ở tab Số liệu khi thay đổi độ dày lá và năng lượng hạt α.',
          },
        },
      ],
      sum: 'Sự lệch về bản dương xác định electron mang điện âm; tỉ lệ bật ngược khoảng 1/8000 ở lá vàng 0,4 µm bác bỏ mô hình trải đều điện tích và cho thấy bán kính nguyên tử lớn gấp khoảng 10⁴ lần bán kính hạt nhân.',
    },
    {
      name: 'Vận dụng',
      sub: 'Xác định độ dày 3 lá vàng ẩn bằng hạt α',
      scenes: [
        {
          n: 'Sát hạch',
          sub: 'Gán đúng độ dày 3 lá vàng ẩn X, Y, Z',
          steps: [3],
          cot: ['mauSH', 'thangSH', 'lechSH', 'batSH', 'kqSH'],
        },
      ],
      sum: 'Với cùng nguồn hạt α, số hạt lệch hướng và bật ngược tỉ lệ thuận với độ dày lá vàng, giúp phân biệt chính xác ba lá vàng ẩn độ dày.',
    },
  ],
  tongKet: 'Nguyên tử gồm lớp vỏ chứa các electron mang điện tích âm (phát hiện qua thí nghiệm ống phóng điện của Thomson) và hạt nhân cực nhỏ ở tâm mang điện tích dương, chứa gần như toàn bộ khối lượng nguyên tử (phát hiện qua thí nghiệm bắn hạt α vào lá vàng của Rutherford). Khoảng không gian giữa hạt nhân và lớp vỏ là rất lớn nên nguyên tử có cấu tạo rỗng.',
};

/* ---------- Hàm trợ giúp đồng bộ chip, bảng và sự kiện trên hai bàn ---------- */
let seqDem = 0;
function phatSuKien(B, payload) {
  seqDem += 1;
  B.data.suKien = { seq: seqDem, ...payload };
}

function tenCauHinhThomson(kq) {
  if (kq.ueKv === 0 && kq.bMt === 0) return 'Tắt trường (đối chứng)';
  if (kq.ueKv > 0 && kq.bMt === 0) return kq.tenTruong;
  if (kq.ueKv === 0 && kq.bMt > 0) return kq.tenNamCham;
  return `${kq.tenTruong} + ${kq.tenNamCham}`;
}

function chipCrt(kq) {
  if (!kq) return 'Ống phóng điện · chưa bật';
  const yTxt = `${fmtThapPhan(kq.yHienMm, 1, true)} mm`;
  if (Math.abs(kq.yHienMm) < 0.05) return `Ống phóng điện · thẳng · ${fmtThapPhan(0, 1)} mm`;
  if (kq.ueKv > 0 && kq.bMt === 0) return `Ống phóng điện · lệch bản + · ${yTxt}`;
  if (kq.ueKv === 0 && kq.bMt > 0) return `Ống phóng điện · lệch từ trường · ${yTxt}`;
  return `Ống phóng điện · lệch điện + từ · ${yTxt}`;
}

function chipMag(nc) {
  if (nc === 'co_N') return 'Nam châm · cực N trước';
  if (nc === 'co_S') return 'Nam châm · cực S trước';
  return 'Nam châm chữ U · ngoài ống';
}

function chipHv(B, dangPhat = false) {
  const ua = Number(B.level.ua) || UA_CHUAN;
  if (dangPhat) return `Nguồn cao thế · bật · ${fmtThapPhan(ua, 1)} kV`;
  return `Nguồn cao thế · tắt · ${fmtThapPhan(0, 1)} kV`;
}

function chipSrc(B, dangBan = false) {
  const isExam = !!(B.opts && B.opts.exam);
  const e = isExam ? E_SH_MEV : (Number(B.level.eMeV) || E_CHUAN_MEV);
  return `Nguồn α · ${dangBan ? 'đang bắn' : 'đóng'} · ${fmtThapPhan(e, 1)} MeV`;
}

function chipFoilB3(dUm) {
  if (dUm <= 0) return 'Lá vàng Au · không đặt';
  return `Lá vàng Au · ${fmtThapPhan(dUm, 1)} µm`;
}

function chipFoilB4(B, la) {
  const m = la || B.level.laAn || MA_LA_AN[0];
  if (B.data.examOk) {
    const bo = xao(B.data.seed);
    return `Lá ${m} · ${fmtThapPhan(bo[m], 1)} µm`;
  }
  const daBan = !!(B.data.daBan && B.data.daBan[m]);
  return `Lá ${m} · ${daBan ? 'đã bắn' : 'đã lắp'}`;
}

function chipMan(kq) {
  if (!kq) return 'Màn ZnS · 0 hạt';
  if (kq.nLech === 0 && kq.nBat === 0) return `Màn ZnS · ${fmtSoNguyen(kq.nThang)} thẳng · 0 bật`;
  return `Màn ZnS · ${fmtSoNguyen(kq.nLech)} lệch · ${fmtSoNguyen(kq.nBat)} bật`;
}

function bangSatHach(B) {
  const daBan = B.data.daBan || {};
  const gan = B.data.gan || {};
  const bo = B.data.examOk ? xao(B.data.seed) : null;
  return MA_LA_AN.map((m) => {
    const r = daBan[m];
    const g = gan[m];
    const kq = B.data.examOk
      ? `Đúng (${fmtThapPhan(bo[m], 1)} µm)`
      : g != null
        ? `Gán ${fmtThapPhan(g, 1)} µm`
        : '—';
    return {
      key: m,
      mauSH: `Lá ${m}`,
      thangSH: r ? `${fmtSoNguyen(r.nThang)} (${fmtThapPhan(r.pctThang, 2)} %)` : 'Chưa bắn',
      lechSH: r ? `${fmtSoNguyen(r.nLech)} (${fmtThapPhan(r.pctLech, 2)} %)` : '—',
      batSH: r ? `${fmtSoNguyen(r.nBat)} (${fmtThapPhan(r.pctBat, 4)} %)` : '—',
      kqSH: kq,
    };
  });
}

function capNhatGanNhan(B, maLa, giaTri) {
  B.data.gan[maLa] = giaTri;
  const kq = kiemNhan(B.data.gan, B.data.seed);
  if (kq.du) {
    if (kq.dat) {
      B.data.examOk = true;
      B.data.examSai = false;
      B.data.khoa = false;
      B.tag('foil', chipFoilB4(B, B.level.laAn));
      B.say('ĐẠT: đã xác định đúng độ dày cả ba lá vàng ẩn theo tỉ lệ tán xạ hạt α.');
    } else {
      B.data.examOk = false;
      B.data.examSai = true;
      B.data.khoa = true;
      B.say(CH4_SAI);
    }
  }
  phatSuKien(B, { exam: true, rows: bangSatHach(B), dat: !!B.data.examOk, sai: !!B.data.examSai });
}

function taoOptionsNhan(maLa) {
  return DO_DAY_SH.map((d) => ({
    v: d,
    label: `${fmtThapPhan(d, 1)} µm`,
    off: (B) => !!B.data.khoa,
  }));
}

function taoViecGanNhan(id, maLa) {
  return {
    id,
    role: 'choose',
    var: id,
    verb: 'none',
    group: 'nhan',
    optional: true,
    free: true,
    repeat: true,
    needs: ['banAlphaSh'],
    label: `Gán nhãn độ dày cho Lá ${maLa}`,
    options: taoOptionsNhan(maLa),
    apply(B, o) {
      capNhatGanNhan(B, maLa, o.v);
    },
  };
}

/* ---------- Khai báo phòng lab và hai bàn thí nghiệm ---------- */
export const lab = {
  mode3d: {
    room: { photo: './assets/env_v3/', top: 0x1b1e21, dim: 0.72 },
    overview: GOC_NHIN.toanCanh,
  },
  benches: [
    {
      id: 'thomson',
      name: 'Bàn 1 · Ống phóng điện Thomson',
      short: 'Ống phóng điện Thomson',
      color: MAU_BAN.thomson,
      at: VI_TRI_BAN.thomson,
      view: GOC_NHIN.ban,
      closeup: true,
      text: 'Nguồn cao thế DC nối kín với ống phóng điện chân không (cathode, khe anode, hai bản tụ, màn huỳnh quang chia vạch mm) và nam châm chữ U.',
      eq: steps[1].eq,
      cond: steps[1].cond,
      note: 'Ống phóng điện dùng điện áp rất cao (hàng kilovolt), nguy hiểm điện giật và có thể phát tia X yếu: không thí nghiệm trực tiếp ở trường phổ thông, bài này chỉ mô phỏng.',
      items: [
        ...banThomson({ maxUaKv: TOI_DA_UA_KV, maxUeKv: TOI_DA_UE_KV, bMt: B_MT }),
        SINK, WASH, WASTE,
      ],
      ref: { truong: 'tat', namCham: 'khong', ua: UA_CHUAN },
      rinse: RINSE_KHO,
      cols: COLS_BANG.buoc2,
      init(B) {
        B.data = { ketQua: null, suKien: null };
        if (B.doc) B.doc('hv', { on: false, uaKv: 0, uaDat: UA_CHUAN, ueKv: UE_TAT, polE: 0 });
        if (B.tia) B.tia('crt', { bat: false, luuVet: false, yMm: 0, ueKv: UE_TAT, polE: 0, namCham: 'khong' });
        B.tag('hv', chipHv(B, false));
        B.tag('crt', chipCrt(null));
        B.tag('mag', chipMag('khong'));
      },
      steps: [
        {
          id: 'chonTruong',
          role: 'choose',
          var: 'truong',
          verb: 'press',
          item: 'hv',
          repeat: true,
          label: 'Chọn chế độ điện trường trên nguồn cao thế',
          options: [
            { v: 'tat', label: 'Tắt điện trường (0 kV · đối chứng)' },
            { v: 'e_05_len', label: 'Điện trường 0,50 kV (bản trên +)' },
            { v: 'e_05_xuong', label: 'Điện trường 0,50 kV (đảo cực · dưới +)' },
            { v: 'e_10_len', label: 'Điện trường 1,00 kV (bản trên +)' },
          ],
          apply(B, o) {
            const cfg = CHE_DO_TRUONG[o.v] || CHE_DO_TRUONG.tat;
            const cur = (B.diemNt && B.diemNt('crt', 'tia')) || {};
            if (B.tia) B.tia('crt', { ...cur, bat: false, luuVet: false, ueKv: cfg.ueKv, polE: cfg.polE });
            B.tag('hv', chipHv(B, false));
          },
        },
        {
          id: 'datNamCham',
          role: 'choose',
          var: 'namCham',
          verb: 'move',
          item: 'mag',
          to: 'crt',
          optional: true,
          repeat: true,
          label: 'Đặt hoặc rút nam châm chữ U cạnh ống phóng điện',
          options: [
            { v: 'khong', label: 'Không đặt nam châm' },
            { v: 'co_N', label: 'Đưa nam châm lại gần (cực N phía trước)' },
            { v: 'co_S', label: 'Đưa nam châm đảo cực (cực S phía trước)' },
          ],
          apply(B, o) {
            B.tag('mag', chipMag(o.v));
          },
        },
        {
          id: 'chonUa',
          role: 'choose',
          var: 'ua',
          verb: 'press',
          item: 'hv',
          optional: true,
          repeat: true,
          label: 'Chọn điện áp tăng tốc chùm tia âm cực',
          options: [
            { v: UA_CHUAN, label: '5,0 kV (chuẩn)' },
            { v: UA_CAO, label: '10,0 kV (tăng tốc cao)' },
          ],
          apply(B, o) {
            if (B.doc) B.doc('hv', { uaDat: o.v });
            B.tag('hv', chipHv(B, false));
          },
        },
        {
          id: 'batCaoThe',
          role: 'prepare',
          verb: 'switch',
          item: 'hv',
          into: ['crt'],
          dur: DUR_THOMSON,
          repeat: true,
          label: 'Bật nguồn cao thế phóng chùm tia âm cực',
          tia(B) {
            const ua = Number(B.level.ua) || UA_CHUAN;
            const tr = B.level.truong || 'tat';
            const nc = B.level.namCham || 'khong';
            const kq = tinhThomson(ua, tr, nc);
            B.data.ketQua = kq;
            B.tag('hv', chipHv(B, true));
            B.tag('crt', chipCrt(kq));
            return { yMm: kq.yHienMm, ueKv: kq.ueKv, polE: kq.polE, namCham: nc };
          },
          apply(B) {
            const ua = Number(B.level.ua) || UA_CHUAN;
            const tr = B.level.truong || 'tat';
            const nc = B.level.namCham || 'khong';
            const kq = tinhThomson(ua, tr, nc);
            B.data.ketQua = kq;
            B.tag('hv', chipHv(B, false));
            B.tag('crt', chipCrt(kq));
            const row = {
              key: keyThomson(ua, tr, nc),
              level: { ua, truong: tr, namCham: nc },
              cauHinhB2: tenCauHinhThomson(kq),
              uaB2: `${fmtThapPhan(ua, 1)} kV`,
              yB2: `${fmtThapPhan(kq.yHienMm, 1, Math.abs(kq.yHienMm) >= 0.05)} mm`,
              chieuB2: kq.chieuLech,
              donYeuTo: kq.donYeuTo,
            };
            phatSuKien(B, { step: 1, row, kq });
          },
        },
      ],
      chem: {
        show(B) {
          if (!B.data) return;
          if (!B.data.ketQua) {
            B.tag('hv', chipHv(B, false));
            B.tag('crt', chipCrt(null));
          }
        },
        read(B) {
          const kq = B.data && B.data.ketQua;
          const ua = Number(B.level.ua) || UA_CHUAN;
          const tr = B.level.truong || 'tat';
          const nc = B.level.namCham || 'khong';
          const cfgE = CHE_DO_TRUONG[tr] || CHE_DO_TRUONG.tat;
          const bTxt = nc === 'co_N'
            ? `${fmtThapPhan(B_MT, 2)} mT (cực N)`
            : nc === 'co_S'
              ? `${fmtThapPhan(B_MT, 2)} mT (cực S)`
              : 'Không';
          const big = kq
            ? `${fmtThapPhan(kq.yHienMm, 1, Math.abs(kq.yHienMm) >= 0.05)} mm`
            : 'chưa bật';
          return {
            label: 'Độ lệch vệt sáng trên màn huỳnh quang',
            big,
            unit: '',
            cells: [
              ['Chiều lệch', kq ? kq.chieuLech : 'Chưa phát tia'],
              ['Điện áp U_a · U_E', `${fmtThapPhan(ua, 1)} kV · ${fmtThapPhan(cfgE.ueKv, 2)} kV`],
              ['Nam châm B', bTxt],
            ],
          };
        },
      },
    },
    {
      id: 'rutherford',
      name: 'Bàn 2 · Hạt α bắn lá vàng Rutherford',
      short: 'Hạt α bắn lá vàng',
      color: MAU_BAN.rutherford,
      at: VI_TRI_BAN.rutherford,
      view: GOC_NHIN.ban,
      closeup: true,
      text: 'Hộp chì chứa nguồn phát hạt α có khe chuẩn trực và cửa trập, khung lá vàng Au đồng tâm bên trong màn huỳnh quang tròn phủ ZnS 340°.',
      eq: steps[2].eq,
      cond: steps[2].cond,
      note: 'Nguồn phát hạt α là chất phóng xạ nguy hiểm (phải bọc trong hộp chì có cửa trập, không chạm trực tiếp): không sử dụng ở trường phổ thông, bài này chỉ mô phỏng.',
      items: [
        ...banRutherford({ eMeV: E_CHUAN_MEV, dUm: D_CHUAN_UM, arcDeg: GOC_MAN_DEG }),
        SINK, WASH, WASTE,
      ],
      ref: { doDay: D_CHUAN_UM, eMeV: E_CHUAN_MEV, laAn: MA_LA_AN[0] },
      rinse: RINSE_KHO,
      cols: COLS_BANG.buoc3,
      init(B) {
        const isExam = !!(B.opts && B.opts.exam);
        const seed = (B.opts && B.opts.seed) || seedDauPhien();
        B.data = {
          seed,
          ketQua: null,
          daBan: {},
          gan: { X: null, Y: null, Z: null },
          khoa: false,
          examOk: false,
          examSai: false,
          laCuoi: null,
          suKien: null,
        };
        const e0 = isExam ? E_SH_MEV : E_CHUAN_MEV;
        if (B.doc) B.doc('src', e0, 'MeV');
        if (B.alpha) B.alpha('screen', { bat: false, luuVet: false, dUm: D_CHUAN_UM, eMeV: e0, nThang: 0, nLech: 0, nBat: 0, k: 0 });
        if (isExam) {
          if (B.laVang) B.laVang('foil', { dUm: D_CHUAN_UM, nhan: MA_LA_AN[0], ngoai: false });
          B.tag('src', chipSrc(B, false));
          B.tag('foil', chipFoilB4(B, MA_LA_AN[0]));
          B.tag('screen', chipMan(null));
        } else {
          if (B.laVang) B.laVang('foil', { dUm: D_CHUAN_UM, nhan: null, ngoai: false });
          B.tag('src', chipSrc(B, false));
          B.tag('foil', chipFoilB3(D_CHUAN_UM));
          B.tag('screen', chipMan(null));
        }
      },
      steps: [
        /* ----- Bước 3 · Tiến hành thí nghiệm ----- */
        {
          id: 'chonLa',
          role: 'choose',
          var: 'doDay',
          verb: 'lift',
          item: 'foil',
          to: 'screen',
          repeat: true,
          label: 'Thay lá vàng Au vào tâm màn huỳnh quang',
          options: [
            { v: D_KHONG_UM, label: 'Không đặt lá (0 µm · đối chứng)' },
            { v: D_CHUAN_UM, label: 'Lá vàng 0,4 µm (chuẩn)' },
            { v: D_GAP_DOI_UM, label: 'Lá vàng 0,8 µm (dày gấp đôi)' },
          ],
          apply(B, o) {
            B.tag('foil', chipFoilB3(o.v));
          },
        },
        {
          id: 'chonNangLuong',
          role: 'choose',
          var: 'eMeV',
          verb: 'press',
          item: 'src',
          optional: true,
          repeat: true,
          label: 'Chọn mức năng lượng chùm hạt α trên nguồn',
          options: [
            { v: E_CHUAN_MEV, label: '5,0 MeV (chuẩn)' },
            { v: E_CAO_MEV, label: '8,0 MeV (năng lượng cao)' },
          ],
          apply(B) {
            B.tag('src', chipSrc(B, false));
          },
        },
        {
          id: 'banAlpha',
          role: 'prepare',
          verb: 'switch',
          item: 'src',
          into: ['screen'],
          dur: DUR_RUTHERFORD,
          repeat: true,
          label: 'Mở cửa trập nguồn α bắn 80 000 hạt',
          alpha(B) {
            const dUm = B.level.doDay != null ? Number(B.level.doDay) : D_CHUAN_UM;
            const eMeV = Number(B.level.eMeV) || E_CHUAN_MEV;
            const kq = tinhRutherford(dUm, eMeV, N_ALPHA_TH);
            B.data.ketQua = kq;
            B.tag('src', chipSrc(B, true));
            B.tag('screen', chipMan(kq));
            return { dUm, eMeV, nThang: kq.nThang, nLech: kq.nLech, nBat: kq.nBat };
          },
          apply(B) {
            const dUm = B.level.doDay != null ? Number(B.level.doDay) : D_CHUAN_UM;
            const eMeV = Number(B.level.eMeV) || E_CHUAN_MEV;
            const kq = tinhRutherford(dUm, eMeV, N_ALPHA_TH);
            B.data.ketQua = kq;
            B.tag('src', chipSrc(B, false));
            B.tag('screen', chipMan(kq));
            const laTen = dUm <= 0
              ? `0 µm (không lá) · ${fmtThapPhan(eMeV, 1)} MeV`
              : `${fmtThapPhan(dUm, 1)} µm · ${fmtThapPhan(eMeV, 1)} MeV`;
            const row = {
              key: keyRutherford(dUm, eMeV),
              level: { doDay: dUm, eMeV },
              laB3: laTen,
              thangB3: `${fmtSoNguyen(kq.nThang)} (${fmtThapPhan(kq.pctThang, 2)} %)`,
              lechB3: `${fmtSoNguyen(kq.nLech)} (${fmtThapPhan(kq.pctLech, 2)} %)`,
              batB3: `${fmtSoNguyen(kq.nBat)} (${fmtThapPhan(kq.pctBat, 4)} %)`,
            };
            phatSuKien(B, { step: 2, row, kq });
          },
        },

        /* ----- Bước 4 · Sát hạch (3 lá ẩn X, Y, Z theo seed) ----- */
        {
          id: 'chonLaAn',
          role: 'choose',
          var: 'laAn',
          verb: 'lift',
          item: 'foil',
          to: 'screen',
          repeat: true,
          label: 'Lắp lá vàng ẩn vào tâm màn huỳnh quang',
          options: MA_LA_AN.map((m) => ({
            v: m,
            label: `Lá ${m}`,
            off: (B) => !!B.data.khoa,
          })),
          apply(B, o) {
            B.tag('foil', chipFoilB4(B, o.v));
          },
        },
        {
          id: 'banAlphaSh',
          role: 'prepare',
          verb: 'switch',
          item: 'src',
          into: ['screen'],
          dur: DUR_RUTHERFORD,
          repeat: true,
          label: 'Mở cửa trập nguồn α 6,0 MeV bắn 100 000 hạt',
          guard: (B) => B.data.khoa && 'Lượt đã chấm sai. Bấm Làm lại để thử đề mới.',
          alpha(B) {
            const la = B.level.laAn || MA_LA_AN[0];
            const kq = thuSatHach(la, B.data.seed);
            B.data.ketQua = kq;
            B.data.laCuoi = la;
            B.tag('src', chipSrc(B, true));
            B.tag('screen', chipMan(kq));
            return { dUm: kq.doDayUm, eMeV: E_SH_MEV, nThang: kq.nThang, nLech: kq.nLech, nBat: kq.nBat };
          },
          apply(B) {
            const la = B.level.laAn || MA_LA_AN[0];
            const kq = thuSatHach(la, B.data.seed);
            B.data.ketQua = kq;
            B.data.laCuoi = la;
            B.data.daBan[la] = kq;
            B.tag('src', chipSrc(B, false));
            B.tag('foil', chipFoilB4(B, la));
            B.tag('screen', chipMan(kq));
            phatSuKien(B, { exam: true, rows: bangSatHach(B), dat: !!B.data.examOk, sai: !!B.data.examSai });
          },
        },
        taoViecGanNhan('nX', 'X'),
        taoViecGanNhan('nY', 'Y'),
        taoViecGanNhan('nZ', 'Z'),
      ],
      chem: {
        show(B) {
          if (!B.data) return;
          const isExam = !!(B.opts && B.opts.exam);
          if (!B.data.ketQua) {
            B.tag('src', chipSrc(B, false));
            B.tag('screen', chipMan(null));
            B.tag('foil', isExam ? chipFoilB4(B, B.level.laAn) : chipFoilB3(B.level.doDay != null ? Number(B.level.doDay) : D_CHUAN_UM));
          }
        },
        read(B) {
          const isExam = !!(B.opts && B.opts.exam);
          const kq = B.data && B.data.ketQua;
          if (isExam) {
            const daGan = MA_LA_AN.filter((m) => B.data && B.data.gan && B.data.gan[m] != null).length;
            const tt = B.data && B.data.examOk
              ? 'Đạt cả 3 lá'
              : B.data && B.data.examSai
                ? 'Chưa đúng'
                : 'Chờ gán đủ 3 lá';
            return {
              label: 'Tiến độ nhận biết 3 lá vàng ẩn',
              big: `Đã gán ${daGan}/${MA_LA_AN.length} lá`,
              unit: '',
              cells: [
                ['Lá vừa bắn', B.data && B.data.laCuoi ? `Lá ${B.data.laCuoi}` : 'Chưa bắn'],
                ['Lệch · Bật ngược', kq ? `${fmtSoNguyen(kq.nLech)} · ${fmtSoNguyen(kq.nBat)} hạt` : '—'],
                ['Trạng thái chấm', tt],
              ],
            };
          }
          return {
            label: 'Số hạt α bật ngược (> 90°)',
            big: kq ? `${fmtSoNguyen(kq.nBat)} hạt` : '0 hạt',
            unit: '',
            cells: [
              ['Đi thẳng (< 10°)', kq ? `${fmtSoNguyen(kq.nThang)} (${fmtThapPhan(kq.pctThang, 2)} %)` : 'Chưa bắn'],
              ['Lệch (10°–90°)', kq ? `${fmtSoNguyen(kq.nLech)} (${fmtThapPhan(kq.pctLech, 2)} %)` : '—'],
              ['Bật ngược (> 90°)', kq ? `${fmtSoNguyen(kq.nBat)} (${fmtThapPhan(kq.pctBat, 4)} %)` : '—'],
            ],
          };
        },
      },
    },
  ],
};
