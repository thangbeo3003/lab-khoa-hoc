// Giáo án bài CHEM12-02: Điện phân dung dịch CuSO₄ / NaCl (định luật Faraday).
// Khai meta, steps, MIX và 4 bàn mạch điện hoá G2 (faraday, diencuc, nacl, ma) chạy chung cho cả 2D và 3D.
// Món chuẩn (KE, SINK, WASH, WASTE, rinse, banDienPhan) import từ kit/khuon_ban.js; mọi con số lấy từ model.js.

import { fmt } from '../../shell/shell.js';
import { KE, SINK, WASH, WASTE, rinse, banDienPhan } from '../../kit/khuon_ban.js';
import {
  CAP_CELL_ML, V_DD_ML, DROP_ML, GIOT_PP, WASTE_ML,
  M0_C_G, M0_CU_G, M0_FE_G,
  MAX_A, WINDOW_CU, WINDOW_NACL, THOI_GIAN_THUC_S, SPEED_CU, SPEED_NACL,
  DONG_FARADAY, DONG_FARADAY_BAT_BUOC, DONG_FARADAY_MAC_DINH,
  DONG_DIENCUC_A, DONG_NACL_A, DONG_MA, TG_MA,
  MAU, DO_THI_FARADAY, HIEN_THI, EQ, CH4_LOI,
  dienPhanCuSO4, dienPhanNaCl, maDong, phaMau,
  xaoIdx, thuTuLuaChon, mucTieuMa, nextSeed, seedPhien, kiemMa,
} from './model.js';

export {
  WINDOW_CU, WINDOW_NACL, DONG_FARADAY_BAT_BUOC, DO_THI_FARADAY,
  HIEN_THI, EQ, CH4_LOI,
  dienPhanCuSO4, dienPhanNaCl, maDong,
  xaoIdx, thuTuLuaChon, mucTieuMa, nextSeed, seedPhien, kiemMa,
};

const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));

const setT = (B, t, last = false) => {
  const now = performance.now();
  if (!last && B._tAt && now - B._tAt < HIEN_THI.nhipDongHoMs) return;
  B._tAt = now;
  B.clock(t);
};

const RINSE = rinse(WASTE_ML);
const TIMER_SAY = 'Đồng hồ tự chạy khi mạch điện phân bắt đầu hoạt động.';
const LOI_MACH_HO = 'Mạch hở: cần nối đủ hai dây kẹp cá sấu vào hai điện cực trước khi bật nguồn.';
const LOI_CHUA_QUAT = 'Cần bật quạt tủ hút trước khi lấy hoá chất vì điện phân NaCl sinh khí Cl₂ rất độc.';
const LOI_CAM_FE_SOM = 'Cần bật nguồn một chiều trước khi cắm lá Fe vào bể CuSO₄ để tránh phản ứng trao đổi Fe + Cu²⁺ lúc mạch hở.';
const CANH_BAO_JAVEL = 'Tạo nước Javel (NaCl + NaClO): không có màng ngăn nên OH⁻ lan khắp bình làm hồng cả bình, đồng thời Cl₂ sinh ra ở anode gặp NaOH tạo nước Javel khiến bọt ở anode gần như mất.\nAn toàn: tuyệt đối không trộn nước Javel với chất tẩy rửa chứa acid vì sinh khí Cl₂ rất độc.';

const NHAN_KEP_AM = {
  eFe: 'Kẹp vào lá Fe',
  eCu: 'Kẹp vào lá Cu',
};

const CHAI_CUSO4 = {
  id: 'bCu',
  kind: 'bottle',
  at: [-2.4, -0.85],
  opts: { title: 'CuSO₄', sub: '0,20 M', name: 'Copper(II) sulfate', content: MAU.cuSo4Chai },
  tag: 'CuSO₄ 0,20 M',
  lop: 'sau',
  tram: 'mau',
};

const HOOD_SPEC = {
  id: 'hood',
  kind: 'hood',
  at: [0, -0.55],
  opts: { w: 8.0, d: 3.3, h: 4.7 },
  tag: 'Tủ hút · quạt tắt',
  lop: 'sau',
};

function duHaiDay(B) {
  return B.daNoi('wK') && B.daNoi('wA');
}

// Dựng bộ món bàn diencuc từ khuôn banDienPhan: cathode C cắm sẵn, anode tách thành hai điện cực rời ở lớp trước
function monBanDienCuc() {
  const goc = banDienPhan({
    x: -0.6,
    cap: CAP_CELL_ML,
    chatK: 'C',
    chatA: 'C',
    mang: false,
    maxA: MAX_A,
    tagCell: 'Bình điện phân · rỗng',
  });
  const ds = [];
  goc.forEach((it) => {
    if (it.id === 'eA') return;
    if (it.id === 'wA') {
      ds.push({
        ...it,
        opts: {
          ...it.opts,
          den: (B) => (B.level.anode === 'Cu' ? 'eAnCu' : 'eAnC'),
        },
      });
      return;
    }
    ds.push(it);
  });
  return ds;
}

// Dựng bộ món bàn ma từ khuôn banDienPhan: lá Fe rời ở lớp trước, lá Cu trong bể, không lộ dấu cực lúc đầu
function monBanMa() {
  const goc = banDienPhan({
    x: -0.6,
    cap: CAP_CELL_ML,
    chatK: 'Fe',
    chatA: 'Cu',
    mang: false,
    maxA: MAX_A,
    tagCell: 'Bể mạ · rỗng',
  });
  const ds = [];
  goc.forEach((it) => {
    if (it.id === 'eK') {
      ds.push({
        id: 'eFe',
        kind: 'electrode',
        at: [0.95, 1.45],
        opts: { chat: 'Fe', dang: 'lá' },
        tag: 'Lá Fe',
        lop: 'truoc',
      });
      return;
    }
    if (it.id === 'eA') {
      ds.push({
        id: 'eCu',
        kind: 'electrode',
        in: 'cell',
        at: [0.2, 0.04, 0],
        opts: { chat: 'Cu', dang: 'lá' },
        tag: 'Lá Cu',
      });
      return;
    }
    if (it.id === 'wK') {
      ds.push({
        ...it,
        opts: {
          ...it.opts,
          den: (B) => (B.data && B.data.amTam) || B.level.amVao || 'eFe',
        },
      });
      return;
    }
    if (it.id === 'wA') {
      ds.push({
        ...it,
        opts: {
          ...it.opts,
          den: (B) => (((B.data && B.data.amTam) || B.level.amVao) === 'eCu' ? 'eFe' : 'eCu'),
        },
      });
      return;
    }
    ds.push(it);
  });
  return ds;
}

function syncDienCuc(B) {
  const laCu = B.level.anode === 'Cu';
  if (laCu) {
    B.off.add('canDauC');
    B.off.delete('canDauCu');
    B.off.add('canSauC');
    B.off.delete('canSauCu');
  } else {
    B.off.delete('canDauC');
    B.off.add('canDauCu');
    B.off.delete('canSauC');
    B.off.add('canSauCu');
  }
}

function syncLuaChonMa(B) {
  const s = B.d.steps.find((x) => x.id === 'noiAm');
  if (!s) return;
  const thuTu = thuTuLuaChon((B.data && B.data.seed) || 1);
  s.options = thuTu.map((id) => ({
    v: id,
    label: NHAN_KEP_AM[id],
    off: (B0) => !!(B0.data && B0.data.khoa),
  }));
}

// Dòng kết quả của từng bàn để ghi vào bảng số liệu và ô So các lượt
export function dongFaraday(B) {
  const dong = B.level.dong || DONG_FARADAY_MAC_DINH;
  const kq = dienPhanCuSO4(dong, WINDOW_CU, 'C');
  return {
    key: `I_${dong}`,
    level: { dong },
    dong,
    mCuMg: kq.mCuMg,
    dongTg: `${fmt(dong, 1)} A · ${WINDOW_CU} s`,
    dmCu: `+${fmt(kq.mCuMg, 1)}`,
    vO2: fmt(kq.vO2Ml, 1),
    cCuCon: fmt(kq.cCuConM, 4),
  };
}

export function dongDienCuc(B) {
  const anode = B.level.anode === 'Cu' ? 'Cu' : 'C';
  const kq = dienPhanCuSO4(DONG_DIENCUC_A, WINDOW_CU, anode);
  return {
    key: `an_${anode}`,
    level: { anode },
    anode,
    loaiAnode: anode === 'Cu' ? 'Lá Cu (anode tan)' : 'Thanh C (anode trơ)',
    htAnode: anode === 'Cu' ? 'Lá Cu tan dần, không sủi bọt' : `Sủi bọt O₂ (${fmt(kq.vO2Ml, 1)} mL tính)`,
    dmAnode: anode === 'Cu' ? `−${fmt(Math.abs(kq.dmAnodeMg), 1)}` : '0,0',
    cCuSau: fmt(kq.cCuConM, 4),
  };
}

export function dongNaCl(B) {
  const mang = B.level.mang !== false;
  const kq = dienPhanNaCl(DONG_NACL_A, WINDOW_NACL, mang);
  return {
    key: mang ? 'co_mang' : 'khong_mang',
    level: { mang },
    mang,
    cheDo: mang ? 'Có màng ngăn' : 'Không màng ngăn (Javel)',
    mauChiThi: mang ? 'Hồng đậm riêng ngăn (−)' : 'Hồng nhạt lan cả bình',
    botHaiCuc: mang ? 'Sủi rõ cả hai cực' : 'Ngăn (−) sủi H₂, (+) bọt rất thưa',
    vKhi: mang ? `${fmt(kq.vH2Ml, 1)} / ${fmt(kq.vCl2Ml, 1)}` : `${fmt(kq.vH2Ml, 1)} / ≈ 0,0`,
  };
}

export function dongMa(B) {
  const seed = (B.data && B.data.seed) || (B.opts && B.opts.seed) || 1;
  const cuc = B.level.amVao === 'eCu' ? 'nguoc' : 'dung';
  const dong = B.level.dong || DONG_MA[0];
  const tg = B.level.tg || TG_MA[0];
  const cham = kiemMa(cuc, dong, tg, seed);
  const dauDm = cham.dmFeMg >= 0 ? `+${fmt(cham.dmFeMg, 1)}` : `−${fmt(Math.abs(cham.dmFeMg), 1)}`;
  return {
    key: `s${seed}_${cuc}_${dong}_${tg}`,
    seed,
    cuc,
    dong,
    tg,
    dat: cham.dat,
    dmFeMg: cham.dmFeMg,
    mt: cham.mt,
    cachMac: `${cuc === 'dung' ? 'Fe (−), Cu (+)' : 'Fe (+), Cu (−)'} · ${fmt(dong, 1)} A · ${tg} s`,
    dmFe: dauDm,
    mucTieu: `+${fmt(cham.mt.lo, 1)}..+${fmt(cham.mt.hi, 1)}`,
    ketQua: cham.dat ? 'Đạt mục tiêu' : 'Chưa đúng',
  };
}

export function eqCuaBan(bid, B) {
  if (bid === 'faraday') return EQ.cuTro;
  if (bid === 'diencuc') return B && B.level.anode === 'Cu' ? EQ.cuTan : EQ.cuTro;
  if (bid === 'nacl') return B && B.level.mang === false ? EQ.naclKhongMang : EQ.naclMang;
  if (bid === 'ma') return EQ.cuTan;
  return '';
}

export const meta = {
  id: 'h12_dien_phan',
  grade: 'Hoá 12',
  book: {
    code: 'CHEM12-02',
    series: 'Kết nối tri thức',
    chapter: 5,
    chapterTitle: 'Pin điện và điện phân',
    lesson: 16,
    lessonTitle: 'Điện phân',
    pages: '80–81',
  },
  title: 'Điện phân dung dịch CuSO₄, NaCl và định luật Faraday',
  equation: '2CuSO₄ + 2H₂O → 2Cu + O₂↑ + 2H₂SO₄ · 2NaCl + 2H₂O → 2NaOH + H₂↑ + Cl₂↑',
  layout: 'full',
  chain: [
    ['Điện cực trơ', 'cathode khử, anode oxi hoá'],
    ['Faraday', 'm tỉ lệ thuận với I và t'],
    ['Anode tan & màng ngăn', 'giữ [Cu²⁺] ổn định · tách Cl₂ khỏi NaOH'],
    ['Mạ điện', 'vật cần mạ ở cathode (−)'],
  ],
  mainQuestion: 'Khi cho dòng điện một chiều đi qua dung dịch CuSO₄ hoặc NaCl, chất nào sinh ra ở cathode (−) và anode (+), vai trò của bản chất điện cực và màng ngăn là gì, và lượng chất điện phân phụ thuộc cường độ dòng điện cùng thời gian theo quy luật nào?',
  disclaimer: 'Bản dựng thử, chưa có giáo viên duyệt. Nội dung theo bài 16 Hoá 12 Kết nối tri thức (lấy qua mô tả và tài liệu dự án, chưa đối chiếu sách in). Vạch định mức 100 mL, nồng độ CuSO₄ 0,20 M, khối lượng đầu điện cực và lưới thông số mạ điện do bài tự đặt; đồng hồ được tua nhanh còn 4 giây thật mỗi lượt. Mô hình coi hiệu suất dòng điện bằng 100 %, bỏ qua lượng khí hoà tan trong nước khi tính thể tích khí và bỏ qua lượng dung dịch bám ướt khi cân điện cực.',
  tu: [
    ['Cathode (−) và anode (+) trong bình điện phân', 'Ở bình điện phân, điện cực nối với cực âm (−) của nguồn một chiều là cathode (nơi xảy ra quá trình khử nhận electron), còn điện cực nối với cực dương (+) của nguồn là anode (nơi xảy ra quá trình oxi hoá nhường electron) — dấu cực ngược với pin Galvani đã học ở Hoá 12 Bài 15 "Thế điện cực và nguồn điện hoá học".'],
    ['Điện lượng Q và định luật Faraday', 'Điện lượng đi qua bình là Q = I·t (đơn vị coulomb, C), ứng với số mol electron trao đổi n_e = I·t / F (F = 96485 C/mol). Khối lượng chất giải phóng ở điện cực tính bằng m = M·I·t / (z·F), tỉ lệ thuận với cả cường độ dòng điện I và thời gian t.'],
    ['Điện cực trơ và anode tan', 'Điện cực trơ (như graphite C, Pt) không tham gia phản ứng điện cực mà chỉ dẫn electron; anode tan (như lá Cu nối cực dương) tự bị oxi hoá thành ion đi vào dung dịch (Cu → Cu²⁺ + 2e), dùng trong tinh luyện kim loại và mạ điện.'],
    ['Màng ngăn trong điện phân dung dịch NaCl', 'Vách ngăn xốp hoặc màng trao đổi ion đặt giữa cathode và anode để giữ riêng OH⁻ ở ngăn cathode và ngăn khí Cl₂ sinh ra ở anode khuếch tán sang gặp NaOH; nhấc màng ngăn ra thì OH⁻ lan khắp bình và phản ứng với Cl₂ tạo nước Javel (hỗn hợp NaCl và NaClO).'],
  ],
};

export const steps = [
  {
    short: 'Xem cả phòng',
    bench: null,
    link: [0, 1, 2, 3],
    q: 'Không thêm chất khử kim loại, chỉ dẫn dòng điện một chiều vào dung dịch muối đồng hay nước muối thì biến đổi hoá học nào xảy ra ở hai cực?',
    todo: 'Kéo để xoay nhìn quanh phòng, hoặc chạm vào một bàn để tới gần.',
  },
  {
    short: 'CuSO₄ · dòng điện',
    bench: 'faraday',
    link: [0, 1],
    q: 'Điện phân 100 mL CuSO₄ 0,20 M với hai điện cực trơ graphite C trong 600 s: chất gì sinh ra ở mỗi cực, và khi tăng dòng điện từ 1,0 A lên 2,0 A thì khối lượng Cu bám đổi thế nào?',
    todo: 'Cân thanh C · cathode (−) khô, rót CuSO₄ 0,20 M tới vạch 100 mL, nối hai dây kẹp cá sấu, chỉnh dòng 1,0 A, bật nguồn chạy 600 s rồi cân lại thanh cathode. Xong thì bấm Làm lại và chạy lượt 2 ở dòng 2,0 A để so trên đồ thị và bảng số liệu (có thể thử thêm 0,5 A, 3,0 A).',
  },
  {
    short: 'Anode trơ và tan',
    bench: 'diencuc',
    link: 2,
    q: 'Cùng điện phân CuSO₄ 0,20 M ở 2,0 A trong 600 s, thay cực dương từ thanh C trơ sang lá Cu thì hiện tượng ở anode (+), khối lượng anode và màu dung dịch khác nhau ra sao?',
    todo: 'Lượt 1: chọn Thanh C · anode (+) cắm vào bình, cân khối lượng đầu, rót CuSO₄ 0,20 M tới vạch 100 mL, nối hai dây, bật nguồn 2,0 A chạy 600 s rồi cân lại cực dương. Sau đó bấm Làm lại, chọn Lá Cu · anode (+) và làm tương tự cho lượt 2.',
  },
  {
    short: 'NaCl · màng ngăn',
    bench: 'nacl',
    link: 2,
    q: 'Điện phân 100 mL NaCl 2,0 M có nhỏ phenolphthalein ở 2,0 A trong 300 s: có màng ngăn và không có màng ngăn làm màu chỉ thị và bọt khí khác nhau ra sao?',
    todo: 'Lượt 1: để chế độ Có màng ngăn, bật quạt tủ hút, rót NaCl 2,0 M tới vạch 100 mL, nhỏ 4 giọt phenolphthalein, nối hai dây rồi bật nguồn chạy 300 s. Xong thì bấm Làm lại, nhấc vách sang Không màng ngăn (tạo Javel), bật quạt tủ hút và chạy lượt 2.',
  },
  {
    short: 'Sát hạch: mạ đồng',
    bench: 'ma',
    link: [1, 3],
    q: 'Hãy mạ lên lá sắt Fe một lớp đồng Cu có khối lượng tăng thêm nằm trong khoảng mục tiêu trên ô đọc.',
    todo: 'Cân lá Fe khô ban đầu, rót CuSO₄ 0,20 M tới vạch 100 mL, chọn kẹp dây âm (−) và dây dương (+) vào đúng lá kim loại, tính theo Faraday để chỉnh dòng điện I và đặt thời gian t, bật nguồn trước rồi cắm lá Fe vào bể mạ chạy hết lượt và cân lại lá Fe. Chưa đúng thì bấm Làm lại để nhận mục tiêu mới.',
  },
];

export const MIX = {
  parts: [
    {
      name: 'Đặt vấn đề',
      sub: 'Quan sát 4 bàn điện phân và mạ điện',
      scenes: [{ n: 'Khám phá phòng thí nghiệm', steps: [0] }],
    },
    {
      name: 'Tiến hành thí nghiệm',
      sub: 'Khảo sát 3 khía cạnh độc lập của điện phân',
      kind: 'rieng',
      chot: 'doc',
      scenes: [
        { n: 'CuSO₄ · dòng điện', sub: 'Định luật Faraday', steps: [1], cot: ['dongTg', 'dmCu', 'vO2', 'cCuCon'] },
        { n: 'Anode trơ và tan', sub: 'Thanh C trơ và lá Cu tan', steps: [2], cot: ['loaiAnode', 'htAnode', 'dmAnode', 'cCuSau'] },
        { n: 'NaCl · màng ngăn', sub: 'Có màng ngăn và nước Javel', steps: [3], cot: ['cheDo', 'mauChiThi', 'botHaiCuc', 'vKhi'] },
      ],
      sum: 'Ở bình điện phân, cathode (−) khử chất oxi hoá mạnh hơn và anode (+) oxi hoá chất khử mạnh hơn (kể cả kim loại làm anode tan); màng ngăn quyết định thu riêng NaOH + Cl₂ hay tạo nước Javel, còn khối lượng sản phẩm tuân theo m = M·I·t/(z·F).',
    },
    {
      name: 'Giải thích',
      sub: 'Thứ tự điện phân và bảo toàn mol electron',
      scenes: [
        {
          n: 'Vì sao sản phẩm khác nhau và m tỉ lệ với I·t?',
          id: 'vi-sao',
          giai: {
            buoc: 1, /* chỉ số mảng steps, đếm từ 0: bước 2 trên lộ trình (bàn faraday) */
            q: 'Vì sao khi điện phân dung dịch nước, có ion bị điện phân trực tiếp ở cực nhưng cũng có trường hợp chính phân tử nước lại nhường hoặc nhận electron, và vì sao khối lượng chất sinh ra luôn tỉ lệ với tích I·t?',
            doc: [
              'Dưới tác dụng của điện trường một chiều, cation đi về cathode (−), anion đi về anode (+); H₂O trung hoà điện có sẵn ở cả hai cực. Tại cathode (−) xảy ra sự khử ưu tiên chất có tính oxi hoá mạnh hơn: Cu²⁺ mạnh hơn H₂O nên bị khử thành Cu đỏ trong dung dịch CuSO₄, còn Na⁺ rất yếu nên trong dung dịch NaCl chính H₂O bị khử sinh khí H₂ và ion OH⁻.',
              'Tại anode (+) xảy ra sự oxi hoá ưu tiên chất có tính khử mạnh hơn: nếu anode làm bằng kim loại như Cu, Fe thì chính kim loại nhường electron tan vào dung dịch (anode tan); nếu dùng điện cực trơ C thì xét các phần tử trong dung dịch — ion Cl⁻ dễ nhường electron hơn H₂O nên sinh khí Cl₂, còn ion SO₄²⁻ bền không bị oxi hoá nên H₂O nhường electron sinh khí O₂ và H⁺.',
              'Mỗi nguyên tử Cu kết tủa luôn đòi hỏi đúng 2 electron đi qua mạch ngoài (z = 2). Điện lượng qua bình trong thời gian t ở dòng không đổi I là Q = I·t, tương ứng số mol electron n_e = I·t / F (F = 96485 C/mol), nên lượng chất sinh ra ở điện cực m = M·I·t / (z·F) tăng bậc nhất theo t và tỉ lệ thuận với I.',
            ],
            luu: 'Xem lại đường thẳng m(Cu)–t trên sân khấu và mở tab Số liệu để đối chiếu kết quả của cả ba thí nghiệm.',
          },
        },
      ],
      sum: 'Thứ tự nhường – nhận electron tại hai cực giải thích bản chất sản phẩm điện phân dung dịch, còn sự bảo toàn mol electron n_e = I·t/F giải thích quan hệ tuyến tính của định luật Faraday.',
    },
    {
      name: 'Vận dụng',
      sub: 'Mạ đồng lên lá Fe theo mục tiêu',
      scenes: [
        { n: 'Sát hạch: mạ đồng', sub: 'Mạ Cu lên lá Fe đạt khoảng mục tiêu', steps: [4], cot: ['cachMac', 'dmFe', 'mucTieu', 'ketQua'] },
      ],
      sum: 'Muốn mạ điện đạt đúng khối lượng yêu cầu, phải kẹp vật cần mạ vào cực âm cathode (−), dùng kim loại mạ làm cực dương anode (+), đưa vật mạ vào bể khi nguồn đã bật và chọn tích điện lượng Q = I·t theo định luật Faraday.',
    },
  ],
  tu: meta.tu,
  tongKet: 'Điện phân là quá trình oxi hoá – khử cưỡng bức nhờ dòng điện một chiều: tại cathode (−) xảy ra sự khử (Cu²⁺ thành Cu đỏ trong CuSO₄; H₂O thành H₂ + OH⁻ trong NaCl), tại anode (+) xảy ra sự oxi hoá (H₂O thành O₂ với anode trơ trong CuSO₄; chính Cu tan ra bổ sung Cu²⁺ với anode đồng; Cl⁻ thành Cl₂ trong NaCl). Màng ngăn giữ OH⁻ và Cl₂ tách biệt để sản xuất xút – chlorine, còn bỏ màng ngăn thu được nước Javel; lượng chất biến đổi ở điện cực tuân theo định luật Faraday m = M·I·t/(z·F), làm cơ sở điều khiển tinh luyện kim loại và mạ điện.',
};

const VIEC_CHON_ANODE = {
  id: 'chonAnode',
  role: 'choose',
  var: 'anode',
  verb: 'dip',
  item: 'eAnC',
  into: ['cell'],
  label: 'Chọn điện cực anode (+) cắm vào bình điện phân',
  options: [
    { v: 'C', item: 'eAnC', label: 'Thanh C · anode (+)' },
    { v: 'Cu', item: 'eAnCu', label: 'Lá Cu · anode (+)' },
  ],
  guard(_B, o) {
    VIEC_CHON_ANODE.item = o && o.v === 'Cu' ? 'eAnCu' : 'eAnC';
    return null;
  },
  apply(B) {
    syncDienCuc(B);
  },
};

const VIEC_CHON_MANG = {
  id: 'chonMang',
  role: 'choose',
  var: 'mang',
  repeat: true,
  until: 'rotNaCl',
  verb: 'lift',
  item: 'cell',
  label: 'Lắp hoặc nhấc vách màng ngăn của bình điện phân',
  options: [
    { v: true, label: 'Có màng ngăn' },
    { v: false, label: 'Không màng ngăn (tạo Javel)' },
  ],
  guard(B, o) {
    const dangCo = B.level.mang !== false;
    VIEC_CHON_MANG.verb = Boolean(o && o.v) === dangCo ? 'none' : 'lift';
    return null;
  },
  apply(B) {
    B.tag(
      'cell',
      B.level.mang !== false
        ? 'Bình điện phân · có màng ngăn · rỗng'
        : 'Bình điện phân · không màng ngăn · rỗng',
    );
  },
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
    overview: { target: [0, 2.7, -2.0], w: 32.0, h: 22.0, el: 22, az: 0, fov: 40, maxDist: 86, cy: 0.5 },
  },
  benches: [
    // ---------- Bàn 1 · Điện phân CuSO₄ và định luật Faraday ----------
    {
      id: 'faraday',
      name: 'Bàn 1 · CuSO₄ và định luật Faraday',
      short: 'Faraday',
      color: '#2563eb',
      at: [-10.0, -5.6],
      ref: { dong: DONG_FARADAY_MAC_DINH },
      closeup: true,
      closeupHold: HIEN_THI.closeupHold,
      eq: EQ.cuTro,
      cond: '100 mL CuSO₄ 0,20 M · hai điện cực trơ graphite C · chạy 600 s · chỉ khác cường độ dòng điện I (mốc chuẩn 1,0 A)',
      text: 'Bình điện phân với hai điện cực trơ graphite C nối nguồn một chiều và cân phân tích. Đối chiếu khối lượng Cu bám ở cathode (−) theo thời gian và cường độ dòng điện.',
      note: 'Nguồn điện một chiều: không để hai kẹp cá sấu chạm trực tiếp vào nhau gây chập mạch nguồn; ngắt nguồn trước khi tháo và cân điện cực. Dung dịch CuSO₄ và H₂SO₄ loãng sau điện phân hại da, mắt: đeo kính, găng tay và đổ dung dịch đã dùng vào cốc thải.',
      view: { target: [0.2, 1.0, 0.25], w: 8.6, h: 2.8, el: 25, az: -4 },
      cols: ['Dòng I · thời gian', 'Cathode (−): Δm(Cu) (mg)', 'V(O₂) (mL, tính)', '[Cu²⁺] còn (M, tính)'],
      items: [
        KE,
        ...banDienPhan({
          x: -0.6,
          cap: CAP_CELL_ML,
          chatK: 'C',
          chatA: 'C',
          mang: false,
          maxA: MAX_A,
          tagCell: 'Bình điện phân · rỗng',
        }),
        CHAI_CUSO4,
        { id: 'timer', kind: 'timer', at: [-0.6, 1.15], ry: 0.15, tag: 'Đồng hồ', say: TIMER_SAY, lop: 'truoc', tram: 'dien' },
        { id: 'scale', kind: 'balance', at: [1.85, 1.2], tag: 'Cân phân tích', lop: 'truoc' },
        SINK, WASH, WASTE,
      ],
      init(B) {
        B.level.dong = DONG_FARADAY_MAC_DINH;
        B.switch('power', false);
        B.doc('power', 0, 'A');
        B.doc('scale', 0, 'g');
        B.coat('eK', 0, MAU.cuDo);
        B.fizz('eK', 0);
        B.fizz('eA', 0);
        B.clock(0);
        B.tag('power', 'Nguồn DC · mạch hở');
        B.tag('cell', 'Bình điện phân · rỗng');
        B.tag('eK', 'C · cathode (−)');
        B.tag('eA', 'C · anode (+)');
      },
      touch(B, id) {
        if (id === 'power' && !duHaiDay(B)) return LOI_MACH_HO;
        return null;
      },
      steps: [
        {
          id: 'canDau',
          role: 'prepare',
          verb: 'weigh',
          item: 'eK',
          tool: 'scale',
          g: M0_C_G,
          label: 'Cân thanh C · cathode (−) khô trước khi điện phân',
          apply(B) {
            B.data.daCanDau = true;
            B.doc('scale', M0_C_G, 'g');
          },
        },
        {
          id: 'rotCu',
          role: 'prepare',
          verb: 'pour',
          item: 'bCu',
          into: ['cell'],
          fill: (B) => [0, B.vessel.cell.fillOf(V_DD_ML)],
          needs: ['canDau'],
          label: 'Rót CuSO₄ 0,20 M tới vạch 100 mL',
          apply(B) {
            B.vessel.cell.look(MAU.cuSo4, 0.58);
            B.tag('cell', 'Bình điện phân · 100 mL CuSO₄');
          },
        },
        {
          id: 'noiDay',
          role: 'prepare',
          verb: 'connect',
          wires: ['wK', 'wA'],
          items: ['wK', 'wA', 'eK', 'eA'],
          needs: ['rotCu'],
          label: 'Nối hai dây kẹp cá sấu từ nguồn vào hai điện cực',
          apply(B) {
            B.tag('power', 'Nguồn DC · tắt');
            B.doc('power', 0, 'A');
          },
        },
        {
          id: 'chonDong',
          role: 'choose',
          var: 'dong',
          repeat: true,
          until: 'batNguon',
          needs: ['noiDay'],
          verb: 'press',
          item: 'power',
          label: 'Chỉnh cường độ dòng điện trên nguồn DC',
          options: DONG_FARADAY.map((v) => ({ v, label: `${fmt(v, 1)} A` })),
          apply(B) {
            B.doc('power', B.level.dong, 'A');
          },
        },
        {
          id: 'batNguon',
          role: 'start',
          verb: 'switch',
          item: 'power',
          on: true,
          needs: ['noiDay', 'chonDong'],
          label: 'Bật nguồn điện phân trong 600 s',
          guard(B) {
            if (!duHaiDay(B)) return LOI_MACH_HO;
            return null;
          },
          apply(B) {
            B.switch('power', true);
            B.doc('power', B.level.dong || DONG_FARADAY_MAC_DINH, 'A');
            B.tag('power', 'Nguồn DC · bật');
          },
        },
        {
          id: 'canSau',
          role: 'prepare',
          verb: 'weigh',
          item: 'eK',
          tool: 'scale',
          g: (B) => dienPhanCuSO4(B.level.dong || DONG_FARADAY_MAC_DINH, WINDOW_CU, 'C').mCatSauG,
          needs: ['batNguon'],
          label: 'Cân thanh C · cathode (−) sau khi điện phân',
          apply(B) {
            const dong = B.level.dong || DONG_FARADAY_MAC_DINH;
            const kq = dienPhanCuSO4(dong, WINDOW_CU, 'C');
            B.data.daCanSau = true;
            B.doc('scale', kq.mCatSauG, 'g');
            B.tag('cell', 'Bình điện phân · nhạt màu xanh lam');
            B.tag('eK', `C · cathode (−) · bám +${fmt(kq.mCuMg, 1)} mg Cu`);
            B.tag('eA', 'C · anode (+) · sủi bọt O₂');
          },
        },
      ],
      rinse: RINSE,
      chem: {
        speed: SPEED_CU,
        window: () => WINDOW_CU,
        frame(B, t) {
          const tt = Math.min(t, WINDOW_CU);
          const dong = B.level.dong || DONG_FARADAY_MAC_DINH;
          const kq = dienPhanCuSO4(dong, tt, 'C');
          B.data.tChay = tt;
          setT(B, tt, tt >= WINDOW_CU);
          B.vessel.cell.look(kq.mauDd, 0.56);
          B.coat('eK', kq.coatK, MAU.cuDo);
          if (tt < WINDOW_CU) {
            B.switch('power', true);
            B.doc('power', dong, 'A');
            B.fizz('eA', kq.botAnode);
            return { done: false };
          }
          B.data.daChay = true;
          B.fizz('eA', 0);
          B.switch('power', false);
          B.doc('power', 0, 'A');
          B.tag('power', 'Nguồn DC · tắt');
          B.tag('cell', 'Bình điện phân · nhạt màu xanh lam');
          B.tag('eK', `C · cathode (−) · bám +${fmt(kq.mCuMg, 1)} mg Cu`);
          B.tag('eA', 'C · anode (+) · sủi bọt O₂');
          return { done: true, end: true };
        },
        show(B) {
          if (B.data && B.data.daChay) {
            const kq = dienPhanCuSO4(B.level.dong || DONG_FARADAY_MAC_DINH, WINDOW_CU, 'C');
            B.vessel.cell.look(kq.mauDd, 0.56);
            B.coat('eK', kq.coatK, MAU.cuDo);
          } else if (B.st.rotCu) {
            B.vessel.cell.look(MAU.cuSo4, 0.58);
          }
        },
        read(B) {
          const dong = B.st.chonDong ? B.level.dong : DONG_FARADAY_MAC_DINH;
          const t = B.run ? Math.min(B.run.t, WINDOW_CU) : (B.data && B.data.tChay) || 0;
          const kq = dienPhanCuSO4(dong, t, 'C');
          const daCanSau = !!(B.data && B.data.daCanSau);
          return {
            label: 'Độ tăng khối lượng cathode Δm(Cu)',
            big: daCanSau ? `+${fmt(kq.mCuMg, 1)}` : B.data && B.data.daCanDau ? 'chờ cân lại' : 'chưa cân',
            unit: daCanSau ? 'mg' : '',
            cells: [
              ['Điện lượng Q = I·t', `${fmt(kq.qC, 0)} C`],
              ['Khí O₂ (tính)', `${fmt(kq.vO2Ml, 1)} mL`],
              ['[Cu²⁺] còn (tính)', B.st.rotCu ? `${fmt(kq.cCuConM, 4)} M` : '—'],
            ],
          };
        },
      },
    },

    // ---------- Bàn 2 · Điện cực trơ C và anode tan Cu ----------
    {
      id: 'diencuc',
      name: 'Bàn 2 · Anode trơ C và anode tan Cu',
      short: 'Anode trơ / tan',
      color: '#0891b2',
      at: [10.0, -5.6],
      ref: { anode: 'C' },
      closeup: true,
      closeupHold: HIEN_THI.closeupHold,
      eq: EQ.cuTro,
      cond: '100 mL CuSO₄ 0,20 M · C · cathode (−) · dòng 2,0 A trong 600 s · chỉ khác chất liệu điện cực anode (+) (C trơ so với Cu tan)',
      text: 'Cathode graphite C cắm sẵn; chọn cắm thanh C trơ hoặc lá Cu vào cực dương anode (+), chạy cùng dòng 2,0 A trong 600 s rồi cân lại anode.',
      note: 'Nguồn điện một chiều: tránh chập mạch hai đầu kẹp cá sấu, chỉ tháo và cân điện cực khi nguồn đã tắt; đeo kính, găng tay và đổ toàn bộ dung dịch CuSO₄ đã dùng vào cốc thải, không đổ xuống bồn rửa.',
      view: { target: [0.3, 1.0, 0.25], w: 9.0, h: 2.8, el: 25, az: -4 },
      cols: ['Loại anode (+)', 'Hiện tượng ở anode', 'Δm anode (mg)', '[Cu²⁺] sau 600 s (M, tính)'],
      items: [
        KE,
        ...monBanDienCuc(),
        CHAI_CUSO4,
        { id: 'timer', kind: 'timer', at: [-0.6, 1.15], ry: 0.15, tag: 'Đồng hồ', say: TIMER_SAY, lop: 'truoc', tram: 'dien' },
        { id: 'eAnC', kind: 'electrode', at: [0.85, 1.45], opts: { chat: 'C', dang: 'thanh', cuc: 'anode' }, tag: 'C · anode (+)', lop: 'truoc' },
        { id: 'eAnCu', kind: 'electrode', at: [1.45, 1.45], opts: { chat: 'Cu', dang: 'lá', cuc: 'anode' }, tag: 'Cu · anode (+)', lop: 'truoc' },
        { id: 'scale', kind: 'balance', at: [2.45, 1.2], tag: 'Cân phân tích', lop: 'truoc' },
        SINK, WASH, WASTE,
      ],
      init(B) {
        B.level.anode = 'C';
        VIEC_CHON_ANODE.item = 'eAnC';
        syncDienCuc(B);
        B.switch('power', false);
        B.doc('power', 0, 'A');
        B.doc('scale', 0, 'g');
        B.coat('eK', 0, MAU.cuDo);
        B.fizz('eK', 0);
        B.fizz('eAnC', 0);
        B.fizz('eAnCu', 0);
        B.clock(0);
        B.tag('power', 'Nguồn DC · mạch hở');
        B.tag('cell', 'Bình điện phân · rỗng');
        B.tag('eK', 'C · cathode (−)');
        B.tag('eAnC', 'C · anode (+)');
        B.tag('eAnCu', 'Cu · anode (+)');
      },
      touch(B, id) {
        if (id === 'power' && !duHaiDay(B)) return LOI_MACH_HO;
        return null;
      },
      steps: [
        VIEC_CHON_ANODE,
        {
          id: 'canDauC',
          role: 'prepare',
          verb: 'weigh',
          item: 'eAnC',
          tool: 'scale',
          g: M0_C_G,
          needs: ['chonAnode'],
          label: 'Cân điện cực anode (+) trước khi điện phân',
          apply(B) {
            B.data.daCanDau = true;
            B.doc('scale', M0_C_G, 'g');
          },
        },
        {
          id: 'canDauCu',
          role: 'prepare',
          off: true,
          verb: 'weigh',
          item: 'eAnCu',
          tool: 'scale',
          g: M0_CU_G,
          needs: ['chonAnode'],
          label: 'Cân điện cực anode (+) trước khi điện phân',
          apply(B) {
            B.data.daCanDau = true;
            B.doc('scale', M0_CU_G, 'g');
          },
        },
        {
          id: 'rotCu',
          role: 'prepare',
          verb: 'pour',
          item: 'bCu',
          into: ['cell'],
          fill: (B) => [0, B.vessel.cell.fillOf(V_DD_ML)],
          needs: ['chonAnode'],
          label: 'Rót CuSO₄ 0,20 M tới vạch 100 mL',
          guard(B) {
            if (!B.data.daCanDau) return 'Cần cân điện cực anode (+) trước khi rót CuSO₄ 0,20 M.';
            return null;
          },
          apply(B) {
            B.vessel.cell.look(MAU.cuSo4, 0.58);
            B.tag('cell', 'Bình điện phân · 100 mL CuSO₄');
          },
        },
        {
          id: 'noiDay',
          role: 'prepare',
          verb: 'connect',
          wires: ['wK', 'wA'],
          items: ['wK', 'wA', 'eK', 'eAnC', 'eAnCu'],
          needs: ['rotCu'],
          label: 'Nối hai dây kẹp cá sấu từ nguồn 2,0 A vào hai điện cực',
          apply(B) {
            B.tag('power', 'Nguồn DC · tắt');
            B.doc('power', DONG_DIENCUC_A, 'A');
          },
        },
        {
          id: 'batNguon',
          role: 'start',
          verb: 'switch',
          item: 'power',
          on: true,
          needs: ['noiDay'],
          label: 'Bật nguồn 2,0 A điện phân trong 600 s',
          guard(B) {
            if (!duHaiDay(B)) return LOI_MACH_HO;
            return null;
          },
          apply(B) {
            B.switch('power', true);
            B.doc('power', DONG_DIENCUC_A, 'A');
            B.tag('power', 'Nguồn DC · bật');
          },
        },
        {
          id: 'canSauC',
          role: 'prepare',
          verb: 'weigh',
          item: 'eAnC',
          tool: 'scale',
          g: () => dienPhanCuSO4(DONG_DIENCUC_A, WINDOW_CU, 'C').mAnodeSauG,
          needs: ['batNguon'],
          label: 'Cân điện cực anode (+) sau khi điện phân',
          apply(B) {
            const kq = dienPhanCuSO4(DONG_DIENCUC_A, WINDOW_CU, 'C');
            B.data.daCanSau = true;
            B.doc('scale', kq.mAnodeSauG, 'g');
            B.tag('cell', 'Bình điện phân · nhạt màu xanh lam');
            B.tag('eAnC', 'C · anode (+) · Δm 0,0 mg, sủi O₂');
            B.tag('eK', `C · cathode (−) · bám +${fmt(kq.mCuMg, 1)} mg Cu`);
          },
        },
        {
          id: 'canSauCu',
          role: 'prepare',
          off: true,
          verb: 'weigh',
          item: 'eAnCu',
          tool: 'scale',
          g: () => dienPhanCuSO4(DONG_DIENCUC_A, WINDOW_CU, 'Cu').mAnodeSauG,
          needs: ['batNguon'],
          label: 'Cân điện cực anode (+) sau khi điện phân',
          apply(B) {
            const kq = dienPhanCuSO4(DONG_DIENCUC_A, WINDOW_CU, 'Cu');
            B.data.daCanSau = true;
            B.doc('scale', kq.mAnodeSauG, 'g');
            B.tag('cell', 'Bình điện phân · giữ xanh lam');
            B.tag('eAnCu', `Cu · anode (+) · tan −${fmt(Math.abs(kq.dmAnodeMg), 1)} mg`);
            B.tag('eK', `C · cathode (−) · bám +${fmt(kq.mCuMg, 1)} mg Cu`);
          },
        },
      ],
      rinse: RINSE,
      chem: {
        speed: SPEED_CU,
        window: () => WINDOW_CU,
        frame(B, t) {
          const tt = Math.min(t, WINDOW_CU);
          const anode = B.level.anode === 'Cu' ? 'Cu' : 'C';
          const idAn = anode === 'Cu' ? 'eAnCu' : 'eAnC';
          const kq = dienPhanCuSO4(DONG_DIENCUC_A, tt, anode);
          B.data.tChay = tt;
          setT(B, tt, tt >= WINDOW_CU);
          B.vessel.cell.look(kq.mauDd, anode === 'Cu' ? 0.58 : 0.56);
          B.coat('eK', kq.coatK, MAU.cuDo);
          if (tt < WINDOW_CU) {
            B.switch('power', true);
            B.doc('power', DONG_DIENCUC_A, 'A');
            B.fizz(idAn, kq.botAnode);
            return { done: false };
          }
          B.data.daChay = true;
          B.fizz(idAn, 0);
          B.switch('power', false);
          B.doc('power', 0, 'A');
          B.tag('power', 'Nguồn DC · tắt');
          B.tag('cell', anode === 'Cu' ? 'Bình điện phân · giữ xanh lam' : 'Bình điện phân · nhạt màu xanh lam');
          B.tag('eK', `C · cathode (−) · bám +${fmt(kq.mCuMg, 1)} mg Cu`);
          return { done: true, end: true };
        },
        show(B) {
          if (B.data && B.data.daChay) {
            const anode = B.level.anode === 'Cu' ? 'Cu' : 'C';
            const kq = dienPhanCuSO4(DONG_DIENCUC_A, WINDOW_CU, anode);
            B.vessel.cell.look(kq.mauDd, anode === 'Cu' ? 0.58 : 0.56);
            B.coat('eK', kq.coatK, MAU.cuDo);
          } else if (B.st.rotCu) {
            B.vessel.cell.look(MAU.cuSo4, 0.58);
          }
        },
        read(B) {
          const anode = B.level.anode === 'Cu' ? 'Cu' : 'C';
          const t = B.run ? Math.min(B.run.t, WINDOW_CU) : (B.data && B.data.tChay) || 0;
          const kq = dienPhanCuSO4(DONG_DIENCUC_A, t, anode);
          const daCanSau = !!(B.data && B.data.daCanSau);
          const chuDm = anode === 'Cu' ? `−${fmt(Math.abs(kq.dmAnodeMg), 1)}` : '0,0';
          return {
            label: 'Độ biến thiên khối lượng anode Δm',
            big: daCanSau ? chuDm : B.data && B.data.daCanDau ? 'chờ cân lại' : 'chưa cân',
            unit: daCanSau ? 'mg' : '',
            cells: [
              ['Cathode (−) (tính)', t > 0 ? `+${fmt(kq.mCuMg, 1)} mg Cu` : '0,0 mg Cu'],
              ['Khí O₂ ở anode (tính)', anode === 'Cu' ? '0,0 mL (không sủi bọt)' : `${fmt(kq.vO2Ml, 1)} mL`],
              ['[Cu²⁺] còn (tính)', !B.st.rotCu ? '—' : anode === 'Cu' ? `${fmt(kq.cCuConM, 4)} M (giữ nguyên)` : `${fmt(kq.cCuConM, 4)} M (nhạt dần)`],
            ],
          };
        },
      },
    },

    // ---------- Bàn 3 · Điện phân NaCl có màng ngăn và nước Javel ----------
    {
      id: 'nacl',
      name: 'Bàn 3 · Điện phân NaCl và màng ngăn',
      short: 'NaCl · màng ngăn',
      color: '#db2777',
      at: [-10.0, 5.6],
      ref: { mang: true },
      closeup: true,
      closeupHold: HIEN_THI.closeupHold,
      eq: EQ.naclMang,
      cond: '100 mL NaCl 2,0 M + 4 giọt phenolphthalein · hai điện cực trơ C · dòng 2,0 A trong 300 s trong tủ hút · chỉ khác có hay không có màng ngăn',
      text: 'Bình điện phân đặt trong tủ hút có vách ngăn xốp lắp/nhấc được. Nhỏ phenolphthalein rồi đối chiếu vùng màu hồng và bọt khí ở hai cực khi có và không có màng ngăn.',
      note: 'Khí Cl₂ sinh ra rất độc, khí H₂ dễ cháy nổ (nhất là hỗn hợp H₂–Cl₂) và dung dịch NaOH ăn da: bắt buộc bật quạt tủ hút trước khi lấy hoá chất và điện phân, không cúi sát, không ngửi trực tiếp khí ở miệng bình, tránh tia lửa và chập mạch nguồn; không trộn nước Javel với chất tẩy chứa acid.',
      view: { target: [0.2, 1.1, 0.25], w: 8.8, h: 3.0, el: 25, az: -4 },
      cols: ['Chế độ bình', 'Màu chỉ thị', 'Bọt khí hai cực', 'Khí H₂ / Cl₂ (mL, tính)'],
      items: [
        KE,
        HOOD_SPEC,
        ...banDienPhan({
          x: -0.6,
          cap: CAP_CELL_ML,
          chatK: 'C',
          chatA: 'C',
          mang: (B) => B.level.mang !== false,
          maxA: MAX_A,
          tagCell: 'Bình điện phân · có màng ngăn · rỗng',
        }),
        { id: 'bNaCl', kind: 'bottle', at: [-2.6, -0.85], opts: { title: 'NaCl', sub: '2,0 M', name: 'Sodium chloride' }, tag: 'NaCl 2,0 M', lop: 'sau', tram: 'mau' },
        { id: 'dPp', kind: 'dropper', at: [-1.5, -0.85], opts: { title: 'PP', name: 'Phenolphthalein', pip: true, clear: true }, tag: 'Phenolphthalein', lop: 'sau', tram: 'thu' },
        { id: 'timer', kind: 'timer', at: [-0.6, 1.15], ry: 0.15, tag: 'Đồng hồ', say: TIMER_SAY, lop: 'truoc', tram: 'dien' },
        SINK, WASH, WASTE,
      ],
      init(B) {
        B.level.mang = true;
        VIEC_CHON_MANG.verb = 'lift';
        if (B.vessel.cell && B.vessel.cell.sides) B.vessel.cell.sides(null, null);
        B.switch('hood', false);
        B.switch('power', false);
        B.doc('power', 0, 'A');
        B.fizz('eK', 0);
        B.fizz('eA', 0);
        B.clock(0);
        B.canhBao(null);
        B.tag('hood', 'Tủ hút · quạt tắt');
        B.tag('power', 'Nguồn DC · mạch hở');
        B.tag('cell', 'Bình điện phân · có màng ngăn · rỗng');
        B.tag('eK', 'C · cathode (−)');
        B.tag('eA', 'C · anode (+)');
      },
      touch(B, id) {
        if ((id === 'bNaCl' || id === 'dPp') && !B.st.batQuat) return LOI_CHUA_QUAT;
        if (id === 'power' && !duHaiDay(B)) return LOI_MACH_HO;
        return null;
      },
      steps: [
        VIEC_CHON_MANG,
        {
          id: 'batQuat',
          role: 'prepare',
          verb: 'press',
          item: 'hood',
          label: 'Bật quạt tủ hút',
          apply(B) {
            B.switch('hood', true);
            B.tag('hood', 'Tủ hút · quạt bật');
          },
        },
        {
          id: 'rotNaCl',
          role: 'prepare',
          verb: 'pour',
          item: 'bNaCl',
          into: ['cell'],
          fill: (B) => [0, B.vessel.cell.fillOf(V_DD_ML)],
          needs: ['batQuat'],
          label: 'Rót NaCl 2,0 M tới vạch 100 mL',
          guard(B) {
            if (!B.st.batQuat) return LOI_CHUA_QUAT;
            return null;
          },
          apply(B) {
            if (B.vessel.cell.sides) B.vessel.cell.sides(null, null);
            B.vessel.cell.tint(MAU.nuoc, 0);
            B.tag(
              'cell',
              B.level.mang !== false
                ? 'Có màng ngăn · 100 mL NaCl'
                : 'Không màng ngăn · 100 mL NaCl',
            );
          },
        },
        {
          id: 'nhoPp',
          role: 'prepare',
          verb: 'drip',
          item: 'dPp',
          into: ['cell'],
          n: GIOT_PP,
          dropMl: DROP_ML,
          drop: MAU.nuoc,
          needs: ['rotNaCl'],
          label: 'Nhỏ 4 giọt phenolphthalein vào bình điện phân',
          apply(B) {
            B.vessel.cell.setFill(B.vessel.cell.fillOf(V_DD_ML + GIOT_PP * DROP_ML));
            if (B.vessel.cell.sides) B.vessel.cell.sides(null, null);
            B.vessel.cell.tint(MAU.nuoc, 0);
            B.tag(
              'cell',
              B.level.mang !== false
                ? 'Có màng ngăn · NaCl + PP (pH 7)'
                : 'Không màng ngăn · NaCl + PP (pH 7)',
            );
          },
        },
        {
          id: 'noiDay',
          role: 'prepare',
          verb: 'connect',
          wires: ['wK', 'wA'],
          items: ['wK', 'wA', 'eK', 'eA'],
          needs: ['nhoPp'],
          label: 'Nối hai dây kẹp cá sấu từ nguồn 2,0 A vào hai điện cực',
          apply(B) {
            B.tag('power', 'Nguồn DC · tắt');
            B.doc('power', DONG_NACL_A, 'A');
          },
        },
        {
          id: 'batNguon',
          role: 'start',
          verb: 'switch',
          item: 'power',
          on: true,
          needs: ['noiDay'],
          label: 'Bật nguồn 2,0 A điện phân trong 300 s',
          guard(B) {
            if (!duHaiDay(B)) return LOI_MACH_HO;
            return null;
          },
          apply(B) {
            B.switch('power', true);
            B.doc('power', DONG_NACL_A, 'A');
            B.tag('power', 'Nguồn DC · bật');
          },
        },
      ],
      rinse: RINSE,
      chem: {
        speed: SPEED_NACL,
        window: () => WINDOW_NACL,
        row: (B) => dongNaCl(B),
        frame(B, t) {
          const tt = Math.min(t, WINDOW_NACL);
          const mang = B.level.mang !== false;
          const kq = dienPhanNaCl(DONG_NACL_A, tt, mang);
          const k = clamp(tt / WINDOW_NACL, 0, 1);
          setT(B, tt, tt >= WINDOW_NACL);
          if (mang && B.vessel.cell.sides) {
            if (k > 0.01) {
              B.vessel.cell.sides(
                phaMau(MAU.nuoc, kq.mauCat, 0.85 * k),
                phaMau(MAU.nuoc, kq.mauAn, 0.72 * k),
                0.62,
              );
            } else {
              B.vessel.cell.sides(null, null);
              B.vessel.cell.tint(MAU.nuoc, 0);
            }
          } else {
            if (B.vessel.cell.sides) B.vessel.cell.sides(null, null);
            B.vessel.cell.tint(kq.mauCat, (mang ? 0.78 : 0.5) * k, { opacity: mang ? 0.62 : 0.52 });
          }
          if (!mang && tt > 20) B.canhBao(CANH_BAO_JAVEL);
          if (tt < WINDOW_NACL) {
            B.switch('power', true);
            B.doc('power', DONG_NACL_A, 'A');
            B.fizz('eK', kq.botCat);
            B.fizz('eA', kq.botAnode);
            return { done: false };
          }
          B.fizz('eK', 0);
          B.fizz('eA', 0);
          B.switch('power', false);
          B.doc('power', 0, 'A');
          B.tag('power', 'Nguồn DC · tắt');
          B.tag(
            'cell',
            mang
              ? 'Có màng ngăn · ngăn (−) hồng, ngăn (+) không hồng'
              : 'Không màng ngăn · hồng lan cả bình',
          );
          B.tag('eK', 'C · cathode (−) · sủi bọt H₂');
          B.tag('eA', mang ? 'C · anode (+) · sủi bọt Cl₂' : 'C · anode (+) · bọt rất thưa');
          if (!mang) B.canhBao(CANH_BAO_JAVEL);
          return { done: true };
        },
        show(B) {
          if (B.run && B.run.done) {
            const mang = B.level.mang !== false;
            const kq = dienPhanNaCl(DONG_NACL_A, WINDOW_NACL, mang);
            if (mang && B.vessel.cell.sides) {
              B.vessel.cell.sides(
                phaMau(MAU.nuoc, kq.mauCat, 0.85),
                phaMau(MAU.nuoc, kq.mauAn, 0.72),
                0.62,
              );
            } else {
              if (B.vessel.cell.sides) B.vessel.cell.sides(null, null);
              B.vessel.cell.tint(kq.mauCat, mang ? 0.78 : 0.5, { opacity: mang ? 0.62 : 0.52 });
            }
          } else if (B.st.rotNaCl) {
            if (B.vessel.cell.sides) B.vessel.cell.sides(null, null);
            B.vessel.cell.tint(MAU.nuoc, 0);
          }
        },
        read(B) {
          const mang = B.level.mang !== false;
          const t = B.run ? Math.min(B.run.t, WINDOW_NACL) : 0;
          const kq = dienPhanNaCl(DONG_NACL_A, t, mang);
          return {
            label: 'Thời gian điện phân NaCl',
            big: fmt(t, 0),
            unit: 's',
            cells: [
              ['Màu chỉ thị', t <= 0 ? 'không màu (pH 7)' : mang ? 'hồng riêng ngăn (−)' : 'hồng lan cả bình'],
              ['Khí H₂ / Cl₂ (tính)', t <= 0 ? '0,0 / 0,0 mL' : mang ? `${fmt(kq.vH2Ml, 1)} / ${fmt(kq.vCl2Ml, 1)} mL` : `${fmt(kq.vH2Ml, 1)} / ≈ 0,0 mL (bọt thưa)`],
              ['Trong dung dịch (tính)', t <= 0 ? 'NaCl 2,0 M' : mang ? `${fmt(kq.mNaOHMg, 1)} mg NaOH` : `${fmt(kq.mNaClOMg, 1)} mg NaClO (Javel)`],
            ],
          };
        },
      },
    },

    // ---------- Bàn 4 · Sát hạch mạ đồng lên lá Fe ----------
    {
      id: 'ma',
      name: 'Bàn 4 · Sát hạch mạ đồng lên lá Fe',
      short: 'Sát hạch: mạ đồng',
      color: '#7c3aed',
      at: [10.0, 5.6],
      ref: {},
      closeup: true,
      closeupHold: HIEN_THI.closeupHold,
      eq: EQ.cuTan,
      cond: (B) => {
        const seed = (B && B.data && B.data.seed) || (B && B.opts && B.opts.seed) || 1;
        const mt = mucTieuMa(seed);
        return `100 mL CuSO₄ 0,20 M · lá Fe (đầu 4,0000 g) và lá Cu · mục tiêu mạ +${fmt(mt.lo, 1)} đến +${fmt(mt.hi, 1)} mg Cu lên lá Fe`;
      },
      text: 'Bể mạ CuSO₄ 0,20 M với lá Fe (chưa nhúng) và lá Cu, nguồn một chiều, đồng hồ và cân phân tích. Lắp đúng cực, tính Q = I·t theo Faraday rồi mạ đạt khoảng khối lượng mục tiêu.',
      note: 'Nguồn điện một chiều: kẹp chắc dây dẫn vào hai lá kim loại, tránh chạm chập hai cực nguồn; ngắt nguồn trước khi tháo cân lá Fe và đổ dung dịch bể mạ CuSO₄ đã dùng vào cốc thải.',
      view: { target: [0.3, 1.0, 0.25], w: 8.8, h: 2.8, el: 25, az: -4 },
      cols: ['Cách mắc · I · t', 'Δm lá Fe (mg)', 'Mục tiêu (mg)', 'Kết quả'],
      items: [
        KE,
        ...monBanMa(),
        CHAI_CUSO4,
        { id: 'timer', kind: 'timer', at: [-0.6, 1.15], ry: 0.15, tag: 'Đồng hồ', say: TIMER_SAY, lop: 'truoc', tram: 'dien' },
        { id: 'scale', kind: 'balance', at: [1.95, 1.2], tag: 'Cân phân tích', lop: 'truoc' },
        SINK, WASH, WASTE,
      ],
      init(B) {
        B.data.seed = (B.opts && B.opts.seed) || 1;
        B.data.khoa = false;
        B.data.examOk = false;
        B.data.examSai = false;
        B.data.amTam = null;
        syncLuaChonMa(B);
        B.switch('power', false);
        B.doc('power', 0, 'A');
        B.doc('scale', 0, 'g');
        B.coat('eFe', 0, MAU.cuDo);
        B.coat('eCu', 0, MAU.cuDo);
        B.fizz('eFe', 0);
        B.fizz('eCu', 0);
        B.clock(0);
        B.tag('power', 'Nguồn DC · mạch hở');
        B.tag('cell', 'Bể mạ · rỗng');
        B.tag('eFe', 'Lá Fe');
        B.tag('eCu', 'Lá Cu');
      },
      touch(B, id) {
        if (id === 'power' && !duHaiDay(B)) return LOI_MACH_HO;
        if (id === 'eFe' && B.st.canDau && !B.st.batNguon) return LOI_CAM_FE_SOM;
        return null;
      },
      steps: [
        {
          id: 'canDau',
          role: 'prepare',
          verb: 'weigh',
          item: 'eFe',
          tool: 'scale',
          g: M0_FE_G,
          label: 'Cân lá Fe khô trước khi mạ',
          guard(B) {
            if (B.data && B.data.khoa) return CH4_LOI;
            return null;
          },
          apply(B) {
            B.data.daCanDau = true;
            B.doc('scale', M0_FE_G, 'g');
          },
        },
        {
          id: 'rotCu',
          role: 'prepare',
          verb: 'pour',
          item: 'bCu',
          into: ['cell'],
          fill: (B) => [0, B.vessel.cell.fillOf(V_DD_ML)],
          needs: ['canDau'],
          label: 'Rót CuSO₄ 0,20 M tới vạch 100 mL',
          apply(B) {
            B.vessel.cell.look(MAU.cuSo4, 0.58);
            B.tag('cell', 'Bể mạ · 100 mL CuSO₄');
          },
        },
        {
          id: 'noiAm',
          role: 'choose',
          var: 'amVao',
          repeat: true,
          until: 'noiDuong',
          needs: ['rotCu'],
          verb: 'connect',
          wires: ['wK'],
          items: ['wK', 'eFe', 'eCu'],
          label: 'Nối dây âm (−) từ nguồn vào một lá kim loại',
          options: thuTuLuaChon(1).map((id) => ({
            v: id,
            label: NHAN_KEP_AM[id],
            off: (B) => !!(B.data && B.data.khoa),
          })),
          guard(B, o) {
            if (B.data && B.data.khoa) return CH4_LOI;
            B.data.amTam = (o && o.v) || 'eFe';
            return null;
          },
          apply(B, o) {
            const v = (o && o.v) || B.level.amVao || 'eFe';
            B.data.amTam = v;
            if (v === 'eFe') {
              B.tag('eFe', 'Fe · cathode (−)');
              B.tag('eCu', 'Lá Cu');
            } else {
              B.tag('eCu', 'Cu · cathode (−)');
              B.tag('eFe', 'Lá Fe');
            }
          },
        },
        {
          id: 'noiDuong',
          role: 'prepare',
          verb: 'connect',
          wires: ['wA'],
          items: ['wA', 'eFe', 'eCu'],
          needs: ['noiAm'],
          label: 'Nối dây dương (+) từ nguồn vào lá kim loại còn lại',
          apply(B) {
            if (B.level.amVao === 'eCu') {
              B.tag('eFe', 'Fe · anode (+)');
              B.tag('eCu', 'Cu · cathode (−)');
            } else {
              B.tag('eFe', 'Fe · cathode (−)');
              B.tag('eCu', 'Cu · anode (+)');
            }
            B.tag('power', 'Nguồn DC · tắt');
          },
        },
        {
          id: 'chonDong',
          role: 'choose',
          var: 'dong',
          repeat: true,
          until: 'batNguon',
          needs: ['noiDuong'],
          verb: 'press',
          item: 'power',
          label: 'Chỉnh cường độ dòng điện mạ trên nguồn DC',
          options: DONG_MA.map((v) => ({
            v,
            label: `${fmt(v, 1)} A`,
            off: (B) => !!(B.data && B.data.khoa),
          })),
          guard(B) {
            if (B.data && B.data.khoa) return CH4_LOI;
            return null;
          },
          apply(B) {
            B.doc('power', B.level.dong, 'A');
          },
        },
        {
          id: 'chonTg',
          role: 'choose',
          var: 'tg',
          repeat: true,
          until: 'batNguon',
          needs: ['chonDong'],
          verb: 'press',
          item: 'timer',
          label: 'Đặt thời gian điện phân trên đồng hồ',
          options: TG_MA.map((v) => ({
            v,
            label: `${v} s`,
            off: (B) => !!(B.data && B.data.khoa),
          })),
          guard(B) {
            if (B.data && B.data.khoa) return CH4_LOI;
            return null;
          },
        },
        {
          id: 'batNguon',
          role: 'prepare',
          verb: 'switch',
          item: 'power',
          on: true,
          needs: ['noiDuong', 'chonDong', 'chonTg'],
          label: 'Bật nguồn một chiều trước khi cắm lá Fe',
          guard(B) {
            if (!duHaiDay(B)) return LOI_MACH_HO;
            return null;
          },
          apply(B) {
            B.switch('power', true);
            B.doc('power', 0, 'A');
            B.tag('power', 'Nguồn DC · bật (chờ cắm lá Fe)');
          },
        },
        {
          id: 'camFe',
          role: 'start',
          verb: 'dip',
          item: 'eFe',
          into: ['cell'],
          needs: ['batNguon'],
          label: 'Cắm lá Fe vào bể mạ khi nguồn đã bật',
          guard(B) {
            if (!B.st.batNguon) return LOI_CAM_FE_SOM;
            return null;
          },
          apply(B) {
            B.doc('power', B.level.dong || DONG_MA[0], 'A');
            B.tag('power', 'Nguồn DC · bật');
          },
        },
        {
          id: 'canSau',
          role: 'prepare',
          verb: 'weigh',
          item: 'eFe',
          tool: 'scale',
          g: (B) => {
            const cuc = B.level.amVao === 'eCu' ? 'nguoc' : 'dung';
            return maDong(cuc, B.level.dong || DONG_MA[0], B.level.tg || TG_MA[0]).mFeSauG;
          },
          needs: ['camFe'],
          label: 'Cân lá Fe sau khi điện phân để kiểm tra khối lượng',
          apply(B) {
            const cuc = B.level.amVao === 'eCu' ? 'nguoc' : 'dung';
            const dong = B.level.dong || DONG_MA[0];
            const tg = B.level.tg || TG_MA[0];
            const seed = (B.data && B.data.seed) || (B.opts && B.opts.seed) || 1;
            const cham = kiemMa(cuc, dong, tg, seed);
            B.data.daCanSau = true;
            B.data.khoa = true;
            B.doc('scale', cham.mFeSauG, 'g');
            if (cuc === 'dung') {
              B.tag('eFe', `Fe · cathode (−) · mạ +${fmt(cham.dmFeMg, 1)} mg Cu`);
              B.tag('eCu', 'Cu · anode (+)');
            } else {
              B.tag('eFe', `Fe · anode (+) · tan −${fmt(Math.abs(cham.dmFeMg), 1)} mg Fe`);
              B.tag('eCu', 'Cu · cathode (−) · bám Cu');
            }
            if (cham.dat) {
              B.data.examOk = true;
              B.data.examSai = false;
              B.say(`Đạt! Lá Fe đã được mạ phủ +${fmt(cham.dmFeMg, 1)} mg Cu, nằm trong mục tiêu +${fmt(cham.mt.lo, 1)} đến +${fmt(cham.mt.hi, 1)} mg.`);
            } else {
              B.data.examOk = false;
              B.data.examSai = true;
              B.say(CH4_LOI);
            }
          },
        },
      ],
      rinse: RINSE,
      chem: {
        speed: (B) => (B.level.tg || TG_MA[0]) / THOI_GIAN_THUC_S,
        window: (B) => B.level.tg || TG_MA[0],
        frame(B, t) {
          const w = B.level.tg || TG_MA[0];
          const tt = Math.min(t, w);
          const cuc = B.level.amVao === 'eCu' ? 'nguoc' : 'dung';
          const dong = B.level.dong || DONG_MA[0];
          const kq = maDong(cuc, dong, tt);
          B.data.tChay = tt;
          setT(B, tt, tt >= w);
          B.vessel.cell.look(kq.mauDd, 0.58);
          B.coat('eFe', kq.coatK, MAU.cuDo);
          B.coat('eCu', kq.coatCuK, MAU.cuDo);
          if (tt < w) {
            B.switch('power', true);
            B.doc('power', dong, 'A');
            return { done: false };
          }
          B.data.daChay = true;
          B.switch('power', false);
          B.doc('power', 0, 'A');
          B.tag('power', 'Nguồn DC · tắt');
          return { done: true, end: true };
        },
        show(B) {
          if (B.data && B.data.daChay) {
            const cuc = B.level.amVao === 'eCu' ? 'nguoc' : 'dung';
            const kq = maDong(cuc, B.level.dong || DONG_MA[0], B.level.tg || TG_MA[0]);
            B.vessel.cell.look(kq.mauDd, 0.58);
            B.coat('eFe', kq.coatK, MAU.cuDo);
            B.coat('eCu', kq.coatCuK, MAU.cuDo);
          } else if (B.st.rotCu) {
            B.vessel.cell.look(MAU.cuSo4, 0.58);
          }
        },
        read(B) {
          const seed = (B.data && B.data.seed) || (B.opts && B.opts.seed) || 1;
          const mt = mucTieuMa(seed);
          const daCanDau = !!(B.data && B.data.daCanDau);
          const daCanSau = !!(B.data && B.data.daCanSau);
          const cuc = B.level.amVao === 'eCu' ? 'nguoc' : 'dung';
          const kq = maDong(cuc, B.level.dong || DONG_MA[0], B.level.tg || TG_MA[0]);
          const chuDm = kq.dmFeMg >= 0 ? `+${fmt(kq.dmFeMg, 1)} mg` : `−${fmt(Math.abs(kq.dmFeMg), 1)} mg`;
          const trangThai = daCanSau
            ? (B.data.examOk ? 'Đạt mục tiêu' : 'Chưa đúng')
            : 'Chờ cân sau mạ';
          return {
            label: 'Mục tiêu mạ đồng lên lá Fe',
            big: `+${fmt(mt.lo, 1)}..+${fmt(mt.hi, 1)}`,
            unit: 'mg',
            cells: [
              ['Lá Fe đầu', daCanDau ? `${fmt(M0_FE_G, 4)} g` : 'chưa cân'],
              ['Δm lá Fe sau cân', daCanSau ? chuDm : 'chưa cân'],
              ['Trạng thái chấm', trangThai],
            ],
          };
        },
      },
    },
  ],
};
