/* GIÁO ÁN · CHEM10-12 · Tính acid – base của oxide và hydroxide chu kì 3 (Hoá 10 · Kết nối tri thức · Bài 7).
   Tệp này chỉ khai dữ liệu lộ trình, hai bàn thí nghiệm theo lớp (lop, tram) và các việc thao tác.
   Mọi con số và phép tính hoá học lấy từ model.js; nguồn ghi tại facts.md. */
import { fmt } from '../../shell/shell.js';
import { KE, SINK, WASH, WASTE, rinse, giaOng, hole } from '../../kit/khuon_ban.js';
import {
  OXIDES,
  CONG_THUC,
  PHUONG_TRINH_OXIDE,
  KY_HIEU_ONG_AN,
  V_NUOC_OXIDE_ML,
  MUC_LUONG_BOT,
  LUONG_BOT_MAC_DINH,
  NHAN_LUONG_BOT,
  NHAN_LUONG_NGAN,
  SO_GIOT_CHI_THI,
  V_BAN_CO2_ML,
  C_HNO3,
  C_NA2CO3,
  MUC_GIOT_CO3,
  GIOT_CO3_MAC_DINH,
  GIOT_VUA_HET_ACID,
  GIOT_NGUNG_SUI_TOI_THIEU,
  GIOT_CO3_TOI_DA,
  WASTE_ML,
  THOI_GIAN_LAC,
  THOI_GIAN_LAN_MAU,
  THOI_GIAN_SUI_CO2,
  MUC_CAN_MGO,
  MAU_NUOC,
  MAU_QUY_TIM,
  MAU_PP_GIOT,
  MAU_CAN_TRANG,
  mauChiThi,
  hoaTanOxide,
  nhoCarbonate,
  xao,
  seedDauPhien,
  seedKeTiep,
  kiemNhan,
} from './model.js';

export {
  OXIDES,
  CONG_THUC,
  PHUONG_TRINH_OXIDE,
  KY_HIEU_ONG_AN,
  V_NUOC_OXIDE_ML,
  MUC_LUONG_BOT,
  LUONG_BOT_MAC_DINH,
  NHAN_LUONG_NGAN,
  SO_GIOT_CHI_THI,
  V_BAN_CO2_ML,
  C_HNO3,
  C_NA2CO3,
  MUC_GIOT_CO3,
  GIOT_CO3_MAC_DINH,
  GIOT_VUA_HET_ACID,
  GIOT_NGUNG_SUI_TOI_THIEU,
  mauChiThi,
  hoaTanOxide,
  nhoCarbonate,
  xao,
  seedDauPhien,
  seedKeTiep,
  kiemNhan,
};

const clamp = (x) => Math.min(1, Math.max(0, x));
let SEQ = 0;
const nextSeq = () => ++SEQ;

const phaMau = (a, b, k) => {
  const doc = (h, i) => parseInt(h.slice(1 + 2 * i, 3 + 2 * i), 16);
  return (
    '#' +
    [0, 1, 2]
      .map((i) => Math.round(doc(a, i) + (doc(b, i) - doc(a, i)) * k).toString(16).padStart(2, '0'))
      .join('')
  );
};

export const EQ_OXIDE_DU = 'Na₂O + H₂O → 2NaOH · MgO + H₂O ⇌ Mg(OH)₂ · P₂O₅ + 3H₂O → 2H₃PO₄';
export const EQ_OXIDE_SAT_HACH = 'Ba mẫu mất nhãn: Na₂O · MgO · P₂O₅ (thử bằng H₂O và quỳ tím)';
export const EQ_CO2 = 'Na₂CO₃ + 2HNO₃ → 2NaNO₃ + CO₂↑ + H₂O';

export const VIEC_BUOC_2 = ['luong', 'xucNa', 'xucMg', 'xucP', 'do', 'lac', 'thuQuy', 'thuPp'];
export const VIEC_BUOC_4 = ['nhoQuy', 'nX', 'nY', 'nZ'];
export const ONG_SAT_HACH = [
  ['tX', 'X'],
  ['tY', 'Y'],
  ['tZ', 'Z'],
];

export const meta = {
  id: 'h10_oxide_chu_ki_3',
  grade: 'Hoá 10',
  book: {
    code: 'CHEM10-12',
    series: 'Kết nối tri thức',
    chapter: 2,
    chapterTitle: 'Bảng tuần hoàn các nguyên tố hoá học và định luật tuần hoàn',
    lesson: 7,
    lessonTitle: 'Xu hướng biến đổi thành phần và một số tính chất của hợp chất trong một chu kì',
    pages: '41',
  },
  title: 'Oxide và hydroxide trong một chu kì: từ kiềm mạnh sang acid',
  equation: EQ_OXIDE_DU,
  layout: 'full',
  chain: [
    ['Oxide chu kì 3', 'xanh đậm → xanh nhạt → đỏ'],
    ['Na₂CO₃ + HNO₃', 'sủi CO₂: HNO₃ mạnh hơn H₂CO₃'],
    ['Vì sao', 'đi sang phải tính base giảm, acid tăng'],
    ['Sát hạch', 'nhận ra 3 ống mất nhãn'],
  ],
  mainQuestion: 'Đi từ trái sang phải trong một chu kì, tính base và tính acid của oxide, hydroxide biến đổi theo chiều nào?',
  disclaimer:
    'Bản dựng thử, chưa có giáo viên duyệt. Thí nghiệm theo bài 7 Hoá 10 Kết nối tri thức (lấy qua mô tả của dự án, chưa đối chiếu sách in). Lượng bột oxide, thể tích nước, nồng độ, số giọt và ngưỡng đậm nhạt theo pH do bài tự đặt; màu chỉ thị trên màn hình là minh hoạ. Với phenolphthalein trong NaOH, dung dịch hoá hồng ngay khi nhỏ; bài không dựng hiện tượng phai màu trong kiềm đặc.',
};

export const steps = [
  {
    short: 'Xem cả phòng',
    bench: null,
    link: [0, 1, 2, 3],
    q: 'Na, Mg và P cùng nằm ở chu kì 3, nhưng oxide của chúng gặp nước lại cho môi trường trái ngược nhau. Chúng đổi tính chất theo chiều nào?',
    todo: 'Kéo để xoay nhìn quanh phòng, hoặc chạm vào một bàn để tới gần.',
    goal: 'Xoay nhìn quanh phòng, hoặc chạm vào một bàn để tới gần.',
  },
  {
    short: 'Oxide chu kì 3',
    bench: 'oxide',
    eq: EQ_OXIDE_DU,
    link: 0,
    q: 'Cho riêng từng bột Na₂O, MgO, P₂O₅ vào nước cất, lắc ống rồi nhỏ quỳ tím, độ tan và màu chỉ thị thay đổi thế nào từ Na sang P?',
    todo: 'Chọn một lọ oxide trên kệ để xúc bột, cho vào ống thí nghiệm, lắc ống rồi nhỏ quỳ tím vào cả hai ống. Rửa dụng cụ và làm đủ cả 3 oxide; có thể thử thêm phenolphthalein hoặc đổi lượng bột.',
    goal: 'Thử đủ cả 3 oxide (Na₂O, MgO, P₂O₅) với nước và quỳ tím.',
  },
  {
    short: 'Na₂CO₃ và HNO₃',
    bench: 'co2',
    eq: EQ_CO2,
    link: 1,
    q: 'Carbon đứng ngay trước nitrogen trong chu kì 2. Nhỏ Na₂CO₃ vào HNO₃ loãng có hiện tượng gì, từ đó biết H₂CO₃ hay HNO₃ mạnh hơn?',
    todo: 'Chọn số giọt, nhỏ Na₂CO₃ vào ống HNO₃ loãng và ống nước cất. Nhỏ tiếp thêm đợt nữa tới khi thấy ống HNO₃ không còn sủi thêm bọt.',
    goal: 'Nhỏ Na₂CO₃ từng đợt tới khi thấy ống HNO₃ ngừng sủi thêm bọt.',
  },
  {
    short: 'Sát hạch',
    bench: 'oxide',
    eq: EQ_OXIDE_SAT_HACH,
    link: 3,
    q: 'Ba ống X, Y, Z chứa nước đã cho riêng từng oxide Na₂O, MgO, P₂O₅ nhưng mất nhãn. Ống nào ứng với oxide nào?',
    todo: 'Nhỏ quỳ tím vào cả 3 ống X, Y, Z, quan sát hiện tượng rồi gán nhãn cho từng ống. Gán chưa đúng thì bấm Làm lại để nhận bộ mẫu mới.',
    goal: 'Nhỏ quỳ tím vào 3 ống X, Y, Z rồi gán đúng cả 3 nhãn.',
  },
];

export const MIX = {
  parts: [
    {
      name: 'Đặt vấn đề',
      sub: 'Các nguyên tố cùng một chu kì cho hợp chất khác tính chất',
      scenes: [{ n: 'Khám phá phòng thí nghiệm', steps: [0] }],
    },
    {
      name: 'Tiến hành thí nghiệm',
      sub: 'Khảo sát dãy oxide chu kì 3 và so độ mạnh hai acid',
      kind: 'rieng',
      chot: 'doc',
      scenes: [
        {
          n: 'Ba oxide chu kì 3 với nước',
          sub: 'Na₂O · MgO · P₂O₅ thử chỉ thị',
          kq: 'kiềm → yếu → acid',
          steps: [1],
          cot: ['oxideLuong', 'chiThiTen', 'doTanMau', 'phMoiTruong'],
        },
        {
          n: 'So độ mạnh H₂CO₃ và HNO₃',
          sub: 'Na₂CO₃ nhỏ vào HNO₃ loãng',
          kq: 'sủi CO₂ rồi ngừng',
          steps: [2],
          cot: ['tongGiotTxt', 'ongAcidTxt', 'ongNuocTxt', 'co2SinhTxt'],
        },
      ],
      sum: 'Trong chu kì 3, Na₂O tạo kiềm mạnh, MgO rất ít tan tạo base yếu, P₂O₅ tạo acid; ở chu kì 2, HNO₃ mạnh hơn H₂CO₃ nên đẩy được CO₂ khỏi muối carbonate.',
    },
    {
      name: 'Giải thích',
      sub: 'Liên hệ vị trí trong chu kì với độ tan và vùng pH',
      scenes: [
        {
          n: 'Vì sao',
          id: 'vi-sao',
          /* Chỉ số mảng steps đếm từ 0: bước 2 trên lộ trình là giai.buoc = 1 */
          giai: {
            buoc: 1,
            q: 'Vì sao từ Na₂O sang MgO rồi P₂O₅, dung dịch đổi từ kiềm mạnh sang kiềm yếu rồi thành acid?',
            doc: [
              'Trong chu kì 3, đi từ trái sang phải theo chiều điện tích hạt nhân tăng dần, tính kim loại giảm và tính phi kim tăng. Na₂O tác dụng hoàn toàn với nước tạo NaOH là base mạnh (pH > 13); MgO rất ít tan, tạo Mg(OH)₂ là base yếu (pH ≈ 10,4); còn P₂O₅ là oxide của phi kim, tác dụng với nước tạo H₃PO₄ có tính acid (pH < 2).',
              'Quy luật này lặp lại ở các chu kì khác: trong chu kì 2 từ C sang N, HNO₃ có tính acid mạnh hơn H₂CO₃ nên đẩy được CO₂ ra khỏi muối Na₂CO₃.',
            ],
            luu: 'Xem lại pH, màu chỉ thị và lượng CO₂ sinh ra của từng lượt ở tab Số liệu.',
          },
        },
      ],
      sum: 'Đi từ trái sang phải trong một chu kì, tính base của oxide và hydroxide giảm dần, đồng thời tính acid tăng dần.',
    },
    {
      name: 'Vận dụng',
      sub: 'Nhận biết ba ống mẫu mất nhãn trong một lượt đề',
      scenes: [
        {
          n: 'Ba ống oxide mất nhãn',
          sub: 'Nhỏ quỳ tím, gán đúng X, Y, Z',
          kq: 'đạt 3/3 mẫu',
          steps: [3],
          cot: ['ong', 'hienTuong', 'nhanChon', 'ketQua'],
        },
      ],
      sum: 'Kết hợp độ tan trong nước và vùng pH qua màu quỳ tím, phân biệt được oxide base mạnh, oxide base ít tan và oxide acid.',
    },
  ],
  tu: [
    [
      'Oxide base và oxide acid',
      'Oxide tác dụng với nước hoặc acid, base tương ứng: đầu chu kì 3 (Na₂O, MgO) mang tính base, cuối chu kì (P₂O₅, SO₃, Cl₂O₇) mang tính acid.',
    ],
    [
      'Phản ứng đẩy acid yếu khỏi muối',
      'Acid mạnh hơn (HNO₃) tác dụng với muối của acid yếu hơn (Na₂CO₃) tạo H₂CO₃ kém bền, phân huỷ ngay thành khí CO₂ và H₂O.',
    ],
  ],
  tongKet:
    'Trong một chu kì, theo chiều tăng điện tích hạt nhân từ trái sang phải, tính base của oxide và hydroxide giảm dần còn tính acid tăng dần: NaOH là kiềm mạnh, Mg(OH)₂ là base yếu ít tan, H₃PO₄ là acid, và HNO₃ mạnh hơn H₂CO₃.',
};

/* ---------- Món chuẩn import từ khuôn kit/khuon_ban.js ---------- */
const RINSE = rinse(WASTE_ML);
const TUBE_TAG = [0, 2.05, 0];

const NOTE_OXIDE =
  'Na₂O ăn da, P₂O₅ hút ẩm mạnh và ăn mòn, phản ứng với nước toả nhiệt: cho bột vào nước từng ít, không làm ngược lại; ống nóng lên, hướng miệng ống ra xa; đậy lọ ngay sau khi xúc; đeo kính và găng. Dung dịch đã dùng đổ vào cốc thải.';
const NOTE_CO2 =
  'HNO₃ gây bỏng da và mắt: dùng lượng nhỏ dung dịch loãng, đeo kính và găng. Chất thải đổ vào cốc thải, không đổ xuống bồn.';

const nhanLuong = (gam) => NHAN_LUONG_NGAN[gam] || `≈ ${fmt(gam, 2)} g`;

/* Đặt mực chất lỏng ban đầu cho một ống nghiệm */
function datNuocOng(v, ml) {
  if (!v) return;
  if (v.mL) v.mL(ml);
  else v.setFill(ml / 10);
  v.look(MAU_NUOC, 0.34);
  v.dust?.(0);
  v.ppt?.(0);
  v.bubbles = 0;
}

/* Phát bảng sự kiện bước 4 (Sát hạch) cho lesson.js đồng bộ */
function phatBangSatHach(B) {
  if (!B.opts.satHach) return;
  if (!B.data.xongQuySatHach) {
    B.data.suKien = { seq: nextSeq(), rows: [], dat: false, seed: B.data.seed };
    return;
  }
  const dat = !!B.data.datSatHach;
  const khoa = !!B.data.khoaSatHach;
  const rows = ONG_SAT_HACH.map(([id, kyHieu]) => {
    const kq = B.data.kqAn[id];
    const hienTuong = kq.coCan ? `cặn trắng, ${kq.mauNhan}` : kq.mauNhan;
    const daChon = B.st['n' + kyHieu] ? CONG_THUC[B.level['n' + kyHieu]] : null;
    /* Trước khi đạt không chấm riêng từng ống để không lộ ống nào đúng hay sai */
    const ketQua = dat ? 'Đúng' : khoa ? 'Chưa đúng' : '—';
    return {
      key: `${B.data.seed}|${kyHieu}`,
      seed: B.data.seed,
      ong: `Ống ${kyHieu}`,
      hienTuong,
      nhanChon: daChon || '—',
      ketQua,
      dat3: dat,
      cols: [`Ống ${kyHieu}`, hienTuong, daChon || '—', ketQua],
    };
  });
  B.data.suKien = { seq: nextSeq(), rows, dat, seed: B.data.seed };
}

/* Tạo dòng kết quả của một lượt thử ở bước 2 trên bàn oxide */
function taoDongOxideBuoc2(B) {
  const ox = B.data.oxide || 'Na2O';
  const gam = B.level.luong ?? LUONG_BOT_MAC_DINH;
  const chiThi = B.data.chiThi || 'quy';
  const kqExp = hoaTanOxide(ox, gam, V_NUOC_OXIDE_ML, chiThi);
  const chiThiTen = chiThi === 'pp' ? 'Phenolphthalein' : 'Quỳ tím';
  const doTanMau = `${kqExp.doTan} · ${kqExp.mauNhan}`;
  const phMoiTruong = `pH ${fmt(kqExp.ph, 2)} · ${kqExp.moiTruong}`;
  const oxideLuong = `${kqExp.congThuc} · ${nhanLuong(gam)}`;
  return {
    key: `${ox}|${gam}|${chiThi}`,
    oxide: ox,
    gam,
    chiThi,
    level: { luong: gam, oxide: ox, chiThi },
    oxideLuong,
    chiThiTen,
    doTanMau,
    phMoiTruong,
    ph: kqExp.ph,
    cols: [oxideLuong, chiThiTen, doTanMau, phMoiTruong],
  };
}

/* Kiểm tra oxide nào tiếp theo cần gợi ý xúc ở bước 2 */
function oxideGoiYBuoc2(B) {
  const daCo = typeof B.opts.daCoQuy === 'function' ? B.opts.daCoQuy() : new Set();
  return OXIDES.find((ox) => !daCo.has(ox)) || 'Na2O';
}

/* Việc xúc bột cho từng lọ oxide trên kệ (tách 3 việc vì scoop đọc s.item cố định) */
function viecXucOxide(stepId, itemId, ox) {
  const ct = CONG_THUC[ox];
  return {
    id: stepId,
    role: 'prepare',
    verb: 'scoop',
    item: itemId,
    tool: 'spatula',
    powderHex: MAU_CAN_TRANG,
    optional: true,
    until: 'do',
    due: (B) => !B.opts.satHach && !B.loaded && !B.st.do && oxideGoiYBuoc2(B) === ox,
    label: `Xúc bột ${ct}`,
    guard(B) {
      if (B.st.do) return 'Ống thí nghiệm đã có bột oxide. Hãy tiếp tục lắc ống hoặc bấm Làm lại.';
      if (B.loaded) return 'Thìa đang có bột oxide. Hãy cho bột vào ống thí nghiệm trước.';
      return null;
    },
    apply(B) {
      B.data.oxide = ox;
    },
  };
}

/* Việc gán nhãn cho từng ống X, Y, Z ở bước 4 Sát hạch */
function viecGanNhanSatHach(kyHieu) {
  const stepId = 'n' + kyHieu;
  return {
    id: stepId,
    role: 'choose',
    var: stepId,
    group: 'nhan',
    verb: 'none',
    optional: true,
    repeat: true,
    needs: ['nhoQuy'],
    due: (B) =>
      !!B.opts.satHach &&
      !!B.data.xongQuySatHach &&
      !B.st[stepId] &&
      !B.data.datSatHach &&
      !B.data.khoaSatHach,
    label: `Gán nhãn ống ${kyHieu}`,
    options: OXIDES.map((ox) => ({
      v: ox,
      label: CONG_THUC[ox],
      off: (B) => !!(B.data.khoaSatHach || B.data.datSatHach),
    })),
    guard(B) {
      if (!B.data.xongQuySatHach) return 'Hãy nhỏ quỳ tím vào 3 ống X, Y, Z và chờ màu hiện rõ trước.';
      if (B.data.datSatHach) return 'Đã gán đúng cả 3 ống. Bấm Làm lại nếu muốn thử bộ mẫu mới.';
      if (B.data.khoaSatHach) return 'Chưa đúng. Bấm Làm lại để thử đề mới.';
      return null;
    },
    apply(B) {
      B.data.vuaGan = kyHieu;
      if (!KY_HIEU_ONG_AN.every((k) => B.st['n' + k])) {
        phatBangSatHach(B);
        return;
      }
      const gan = KY_HIEU_ONG_AN.map((k) => B.level['n' + k]);
      const kq = kiemNhan(gan, B.data.seed);
      if (kq.dat) {
        B.data.datSatHach = true;
        B.data.khoaSatHach = false;
        phatBangSatHach(B);
        const tomTat = KY_HIEU_ONG_AN.map((k, idx) => `${k} là ${CONG_THUC[gan[idx]]}`).join(', ');
        B.say(`Đúng cả 3 ống: ${tomTat}.`);
      } else {
        /* Đúng nguyên văn CH4: không nói ống nào sai, khoá gán cho tới khi Làm lại */
        B.data.khoaSatHach = true;
        phatBangSatHach(B);
        B.say('Chưa đúng. Bấm Làm lại để thử đề mới.');
      }
    },
  };
}

/* Phát bảng sự kiện cho bàn co2 (bước 3) */
function phatBangCo2(B) {
  const ds = B.data.lichSu || [];
  const rows = ds.map((d) => ({
    key: String(d.tongGiot),
    tongGiot: d.tongGiot,
    ngungSui: d.ngungSui,
    tongGiotTxt: `${d.tongGiot} giọt`,
    ongAcidTxt: d.ongAcidTxt,
    ongNuocTxt: 'không hiện tượng',
    co2SinhTxt: `${fmt(d.nCO2, 3)} mmol (${fmt(d.mgCO2, 2)} mg)`,
    cols: [
      `${d.tongGiot} giọt`,
      d.ongAcidTxt,
      'không hiện tượng',
      `${fmt(d.nCO2, 3)} mmol (${fmt(d.mgCO2, 2)} mg)`,
    ],
  }));
  B.data.suKien = {
    seq: nextSeq(),
    rows,
    ngungSui: !!B.data.ngungSui,
  };
}

export const lab = {
  mode3d: {
    room: { photo: './assets/env_v3/', top: 0x1b1e21, dim: 0.72 },
    props: [
      { kind: 'stool', at: [-1.8, 5.4], opts: { color: 0x4b5563 } },
      { kind: 'stool', at: [1.8, -5.4], opts: { color: 0x4b5563 } },
      { kind: 'coatstand', at: [-23.2, -17.6], ry: 0.5 },
      { kind: 'trolley', at: [23.0, -17.2], ry: -0.2 },
    ],
    overview: { target: [0, 2.5, -1.5], w: 31.0, h: 22.0, el: 22, az: 0, fov: 40, maxDist: 80, cy: 0.5 },
  },
  benches: [
    /* ---------- Bàn 1 · oxide: Ba oxide chu kì 3 (bước 2) & Ba ống mất nhãn (bước 4) ---------- */
    {
      id: 'oxide',
      name: 'Bàn 1 · Oxide chu kì 3',
      short: 'Oxide chu kì 3',
      color: '#087b91',
      at: [-9.2, -5.6],
      ref: { luong: LUONG_BOT_MAC_DINH },
      prefill: true,
      closeup: true,
      closeupHold: 1.6,
      tagY: 3.8,
      eq: EQ_OXIDE_DU,
      cond: (B) =>
        B && B.opts && B.opts.satHach
          ? `mỗi ống ${V_NUOC_OXIDE_ML} mL H₂O + ≈ ${fmt(LUONG_BOT_MAC_DINH, 2)} g một oxide (khác số mol) · ${SO_GIOT_CHI_THI} giọt quỳ tím · chỉ khác loại oxide`
          : `mỗi ống ${V_NUOC_OXIDE_ML} mL H₂O · bột ${nhanLuong((B && B.level && B.level.luong) || LUONG_BOT_MAC_DINH)} (khác số mol) · cùng ${SO_GIOT_CHI_THI} giọt chỉ thị · chỉ khác oxide cho vào nước`,
      text: `Xúc từng bột Na₂O, MgO, P₂O₅ cho vào ống ${V_NUOC_OXIDE_ML} mL nước cất, lắc ống rồi nhỏ cùng ${SO_GIOT_CHI_THI} giọt chỉ thị vào ống thí nghiệm và ống nước cất đối chứng.`,
      note: NOTE_OXIDE,
      view: { target: [0.1, 1.25, 0.25], w: 8.4, h: 3.2, el: 24, az: -4 },
      items: [
        KE,
        giaOng('ong'),
        {
          id: 'ref',
          kind: 'tube',
          at: hole(0, 1),
          tag: `Đối chứng · ${V_NUOC_OXIDE_ML} mL H₂O`,
          tagAt: TUBE_TAG,
          role: `ống đối chứng chứa ${V_NUOC_OXIDE_ML} mL nước cất`,
          lop: 'giua',
          tram: 'ong',
          show: (B) => !(B.opts && B.opts.satHach),
        },
        {
          id: 'exp',
          kind: 'tube',
          at: hole(0, 3),
          tag: `Thí nghiệm · ${V_NUOC_OXIDE_ML} mL H₂O`,
          tagAt: TUBE_TAG,
          role: `ống thí nghiệm chứa ${V_NUOC_OXIDE_ML} mL nước cất để hoà tan bột oxide`,
          lop: 'giua',
          tram: 'ong',
          show: (B) => !(B.opts && B.opts.satHach),
        },
        ...ONG_SAT_HACH.map(([id, kyHieu], idx) => ({
          id,
          kind: 'tube',
          at: hole(0, idx * 2),
          tag: `Ống ${kyHieu} · trong suốt, chưa thử`,
          tagAt: TUBE_TAG,
          role: `ống mất nhãn ${kyHieu} chứa ${V_NUOC_OXIDE_ML} mL nước đã cho sẵn một oxide chu kì 3`,
          lop: 'giua',
          tram: 'ong',
          show: (B) => !!(B.opts && B.opts.satHach),
        })),
        {
          id: 'na2o',
          kind: 'jar',
          at: [-3.2, -0.85],
          opts: { title: 'Na₂O', sub: 'rắn', name: 'Sodium oxide', content: 0xf2f2ee },
          tag: 'Bột Na₂O',
          role: 'lọ bột Na₂O màu trắng',
          lop: 'sau',
          tram: 'mau',
          show: (B) => !(B.opts && B.opts.satHach),
        },
        {
          id: 'mgo',
          kind: 'jar',
          at: [-2.2, -0.85],
          opts: { title: 'MgO', sub: 'rắn', name: 'Magnesium oxide', content: 0xf2f2ee },
          tag: 'Bột MgO',
          role: 'lọ bột MgO màu trắng',
          lop: 'sau',
          tram: 'mau',
          show: (B) => !(B.opts && B.opts.satHach),
        },
        {
          id: 'p2o5',
          kind: 'jar',
          at: [-1.2, -0.85],
          opts: { title: 'P₂O₅', sub: 'rắn', name: 'Phosphorus(V) oxide', content: 0xf2f2ee },
          tag: 'Bột P₂O₅',
          role: 'lọ bột P₂O₅ màu trắng, hút ẩm mạnh',
          lop: 'sau',
          tram: 'mau',
          show: (B) => !(B.opts && B.opts.satHach),
        },
        {
          id: 'quy',
          kind: 'dropper',
          at: [1.1, -0.85],
          opts: { title: 'Quỳ', name: 'Quỳ tím', pip: true },
          tag: 'Quỳ tím',
          role: 'lọ dung dịch quỳ tím có ống hút rời',
          lop: 'sau',
          tram: 'thu',
        },
        {
          id: 'pp',
          kind: 'dropper',
          at: [2.1, -0.85],
          opts: { title: 'PP', name: 'Phenolphthalein', pip: true, clear: true },
          tag: 'Phenolphthalein',
          role: 'lọ dung dịch phenolphthalein không màu có ống hút rời',
          lop: 'sau',
          tram: 'thu',
          show: (B) => !(B.opts && B.opts.satHach),
        },
        {
          id: 'spatula',
          kind: 'spatula',
          at: [-2.4, 1.3],
          tag: 'Thìa xúc',
          role: 'thìa khô lấy bột oxide',
          lop: 'truoc',
          show: (B) => !(B.opts && B.opts.satHach),
        },
        SINK,
        WASH,
        WASTE,
      ],
      init(B) {
        const satHach = !!(B.opts && B.opts.satHach);
        if (!satHach) {
          Object.assign(B.data, {
            satHach: false,
            seed: null,
            oxide: null,
            chiThi: null,
            xongLanMau: false,
            suKien: null,
          });
          datNuocOng(B.vessel.ref, V_NUOC_OXIDE_ML);
          datNuocOng(B.vessel.exp, V_NUOC_OXIDE_ML);
        } else {
          const seed = typeof B.opts.laySeed === 'function' ? B.opts.laySeed() : seedDauPhien();
          const thuTu = xao(seed);
          const muoiAn = {};
          const kqAn = {};
          ONG_SAT_HACH.forEach(([id], idx) => {
            const ox = thuTu[idx];
            const kq = hoaTanOxide(ox, LUONG_BOT_MAC_DINH, V_NUOC_OXIDE_ML, 'quy');
            muoiAn[id] = ox;
            kqAn[id] = kq;
            const v = B.vessel[id];
            datNuocOng(v, V_NUOC_OXIDE_ML);
            if (kq.coCan && v) v.ppt?.(MUC_CAN_MGO, MAU_CAN_TRANG);
          });
          Object.assign(B.data, {
            satHach: true,
            seed,
            luot: typeof B.opts.layLuot === 'function' ? B.opts.layLuot() : 1,
            muoiAn,
            kqAn,
            dangNhoSatHach: false,
            xongQuySatHach: false,
            datSatHach: false,
            khoaSatHach: false,
            vuaGan: null,
            suKien: null,
          });
        }
        B.d.chem.show(B);
      },
      touch(B, itemId) {
        if (B.opts && B.opts.satHach && B.data.khoaSatHach) {
          return 'Chưa đúng. Bấm Làm lại để thử đề mới.';
        }
        return null;
      },
      steps: [
        /* --- Các việc của bước 2 --- */
        {
          id: 'luong',
          role: 'choose',
          var: 'luong',
          verb: 'none',
          optional: true,
          repeat: true,
          until: 'do',
          label: 'Chọn lượng bột oxide ước lượng trên thìa',
          options: MUC_LUONG_BOT.map((g) => ({ v: g, label: NHAN_LUONG_BOT[g] })),
        },
        viecXucOxide('xucNa', 'na2o', 'Na2O'),
        viecXucOxide('xucMg', 'mgo', 'MgO'),
        viecXucOxide('xucP', 'p2o5', 'P2O5'),
        {
          id: 'do',
          role: 'prepare',
          verb: 'tip',
          tool: 'spatula',
          into: 'exp',
          items: ['spatula', 'exp'],
          ring: ['spatula', 'exp'],
          due: (B) => !(B.opts && B.opts.satHach) && !!B.loaded && !B.st.do,
          label: 'Cho bột oxide vào ống thí nghiệm',
          guard: (B) => (!B.loaded ? 'Hãy chọn một lọ oxide trên kệ để xúc bột trước.' : null),
        },
        {
          id: 'lac',
          role: 'prepare',
          verb: 'shake',
          vessels: ['exp'],
          items: ['exp'],
          ring: ['exp'],
          dur: THOI_GIAN_LAC,
          needs: ['do'],
          due: (B) => !(B.opts && B.opts.satHach) && !!B.st.do && !B.st.lac,
          label: 'Lắc ống thí nghiệm cho bột hoà tan',
          during(B, _o, k) {
            const v = B.vessel.exp;
            if (!v) return;
            const kq = hoaTanOxide(B.data.oxide, B.level.luong ?? LUONG_BOT_MAC_DINH, V_NUOC_OXIDE_ML, 'quy');
            v.dust?.(1 - k, MAU_CAN_TRANG);
            if (kq.coCan) v.ppt?.(MUC_CAN_MGO * k, MAU_CAN_TRANG);
          },
          apply(B) {
            const v = B.vessel.exp;
            if (!v) return;
            const kq = hoaTanOxide(B.data.oxide, B.level.luong ?? LUONG_BOT_MAC_DINH, V_NUOC_OXIDE_ML, 'quy');
            v.dust?.(0);
            v.ppt?.(kq.coCan ? MUC_CAN_MGO : 0, MAU_CAN_TRANG);
          },
        },
        {
          id: 'thuQuy',
          role: 'start',
          verb: 'drip',
          item: 'quy',
          items: ['quy', 'ref', 'exp'],
          ring: ['quy'],
          into: ['ref', 'exp'],
          n: SO_GIOT_CHI_THI,
          drop: MAU_QUY_TIM,
          optional: true,
          needs: ['lac'],
          until: 'thuPp',
          due: (B) => !(B.opts && B.opts.satHach) && !!B.st.lac && !B.st.thuQuy && !B.st.thuPp,
          label: 'Nhỏ quỳ tím vào hai ống',
          apply(B) {
            B.data.chiThi = 'quy';
            B.data.xongLanMau = false;
          },
        },
        {
          id: 'thuPp',
          role: 'start',
          verb: 'drip',
          item: 'pp',
          items: ['pp', 'ref', 'exp'],
          ring: ['pp'],
          into: ['ref', 'exp'],
          n: SO_GIOT_CHI_THI,
          drop: MAU_PP_GIOT,
          optional: true,
          needs: ['lac'],
          until: 'thuQuy',
          label: 'Nhỏ phenolphthalein vào hai ống',
          apply(B) {
            B.data.chiThi = 'pp';
            B.data.xongLanMau = false;
          },
        },
        /* --- Các việc của bước 4 (Sát hạch) --- */
        {
          id: 'nhoQuy',
          role: 'start',
          verb: 'drip',
          item: 'quy',
          items: ['quy', 'tX', 'tY', 'tZ'],
          ring: ['quy'],
          into: ['tX', 'tY', 'tZ'],
          n: SO_GIOT_CHI_THI,
          drop: MAU_QUY_TIM,
          due: (B) => !!(B.opts && B.opts.satHach) && !B.st.nhoQuy,
          label: 'Nhỏ quỳ tím vào cả 3 ống X, Y, Z',
          guard: (B) => (B.data.xongQuySatHach ? 'Đã nhỏ quỳ tím vào cả 3 ống. Hãy gán nhãn cho X, Y, Z.' : null),
          apply(B) {
            B.data.dangNhoSatHach = true;
            B.data.xongQuySatHach = false;
          },
        },
        viecGanNhanSatHach('X'),
        viecGanNhanSatHach('Y'),
        viecGanNhanSatHach('Z'),
      ],
      rinse: RINSE,
      cols: ['Oxide · lượng', 'Chỉ thị', 'Độ tan & màu', 'pH · môi trường'],
      chem: {
        speed: 1,
        marks(B) {
          if (B.opts && B.opts.satHach) return [];
          if (!B.data.oxide || !B.data.chiThi) return [];
          const kq = hoaTanOxide(
            B.data.oxide,
            B.level.luong ?? LUONG_BOT_MAC_DINH,
            V_NUOC_OXIDE_ML,
            B.data.chiThi
          );
          return [
            {
              tag: 'exp',
              ring: 'exp',
              at: Math.max(0.1, THOI_GIAN_LAN_MAU - 0.08),
              say: `Ống ${kq.congThuc}: ${kq.doTan}, ${kq.mauNhan} (pH ${fmt(kq.ph, 2)}).`,
            },
          ];
        },
        show(B) {
          if (B.opts && B.opts.satHach) {
            const dat = !!B.data.datSatHach;
            ONG_SAT_HACH.forEach(([id, kyHieu]) => {
              const oxThat = B.data.muoiAn && B.data.muoiAn[id];
              const kq = B.data.kqAn && B.data.kqAn[id];
              if (!oxThat || !kq) return;
              const daChon = B.st['n' + kyHieu] ? CONG_THUC[B.level['n' + kyHieu]] : null;
              let chu;
              if (dat) {
                chu = `Ống ${kyHieu} · ${CONG_THUC[oxThat]}`;
              } else if (B.data.xongQuySatHach) {
                const ht = kq.coCan ? `cặn trắng, ${kq.mauNhan}` : kq.mauNhan;
                chu = daChon ? `Ống ${kyHieu} · ${ht} · gán ${daChon}` : `Ống ${kyHieu} · ${ht}`;
              } else if (B.data.dangNhoSatHach) {
                chu = `Ống ${kyHieu} · đang lên màu`;
              } else {
                chu = kq.coCan ? `Ống ${kyHieu} · cặn trắng, chưa thử` : `Ống ${kyHieu} · trong suốt, chưa thử`;
              }
              B.tag(id, chu);
            });
            return;
          }

          /* Bước 2: hai ống ref và exp */
          const ox = B.data.oxide;
          const gam = B.level.luong ?? LUONG_BOT_MAC_DINH;
          const chiThi = B.data.chiThi || 'quy';
          if (B.data.xongLanMau && ox && B.data.chiThi) {
            const kqRef = hoaTanOxide('H2O', 0, V_NUOC_OXIDE_ML, chiThi);
            const kqExp = hoaTanOxide(ox, gam, V_NUOC_OXIDE_ML, chiThi);
            B.tag('ref', `Đối chứng · H₂O · ${kqRef.mauNhan}`);
            B.tag(
              'exp',
              kqExp.coCan
                ? `Thí nghiệm · ${kqExp.congThuc} · cặn trắng, ${kqExp.mauNhan}`
                : `Thí nghiệm · ${kqExp.congThuc} · ${kqExp.mauNhan}`
            );
          } else {
            B.tag('ref', `Đối chứng · ${V_NUOC_OXIDE_ML} mL H₂O`);
            if (B.st.lac && ox) {
              const kq = hoaTanOxide(ox, gam, V_NUOC_OXIDE_ML, 'quy');
              B.tag('exp', `Thí nghiệm · ${kq.congThuc} · ${kq.coCan ? 'cặn trắng' : 'đã tan hết'}`);
            } else if (B.st.do && ox) {
              B.tag('exp', `Thí nghiệm · H₂O + ${CONG_THUC[ox]} (chưa lắc)`);
            } else {
              B.tag('exp', `Thí nghiệm · ${V_NUOC_OXIDE_ML} mL H₂O`);
            }
          }
          B.tag('spatula', B.loaded && ox ? `Thìa xúc · bột ${CONG_THUC[ox]}` : 'Thìa xúc');
        },
        frame(B, t) {
          const p = clamp(t / THOI_GIAN_LAN_MAU);
          if (B.opts && B.opts.satHach) {
            ONG_SAT_HACH.forEach(([id]) => {
              const v = B.vessel[id];
              const kq = B.data.kqAn && B.data.kqAn[id];
              if (!v || !kq) return;
              if (kq.hex) v.look(phaMau(MAU_NUOC, kq.hex, p), 0.34 + 0.44 * p);
              else v.look(MAU_NUOC, 0.34);
              if (kq.coCan) v.ppt?.(MUC_CAN_MGO, MAU_CAN_TRANG);
            });
            if (t >= THOI_GIAN_LAN_MAU) {
              B.data.dangNhoSatHach = false;
              B.data.xongQuySatHach = true;
              phatBangSatHach(B);
              this.show(B);
              /* Kết thúc hẳn lần chạy để mở ngay 3 việc gán nhãn nX, nY, nZ */
              return { done: true, end: true };
            }
            this.show(B);
            return { done: false };
          }

          /* Bước 2 */
          const ox = B.data.oxide || 'Na2O';
          const gam = B.level.luong ?? LUONG_BOT_MAC_DINH;
          const chiThi = B.data.chiThi || 'quy';
          const kqRef = hoaTanOxide('H2O', 0, V_NUOC_OXIDE_ML, chiThi);
          const kqExp = hoaTanOxide(ox, gam, V_NUOC_OXIDE_ML, chiThi);

          if (B.vessel.ref) {
            if (kqRef.hex) B.vessel.ref.look(phaMau(MAU_NUOC, kqRef.hex, p), 0.34 + 0.42 * p);
            else B.vessel.ref.look(MAU_NUOC, 0.34);
          }
          if (B.vessel.exp) {
            if (kqExp.hex) B.vessel.exp.look(phaMau(MAU_NUOC, kqExp.hex, p), 0.34 + 0.46 * p);
            else B.vessel.exp.look(MAU_NUOC, 0.34);
            B.vessel.exp.ppt?.(kqExp.coCan ? MUC_CAN_MGO : 0, MAU_CAN_TRANG);
          }

          const fin = t >= THOI_GIAN_LAN_MAU;
          if (fin) B.data.xongLanMau = true;
          this.show(B);
          return { done: fin };
        },
        row(B) {
          if (B.opts && B.opts.satHach) return null;
          return taoDongOxideBuoc2(B);
        },
        read(B) {
          /* Ở bước 4 ẩn toàn bộ pH, độ tan, môi trường trước khi đạt (S23, CH5) */
          if (B.opts && B.opts.satHach) {
            if (!B.data.datSatHach) {
              return {
                label: 'Sát hạch · 3 mẫu mất nhãn',
                big: `${KY_HIEU_ONG_AN.filter((k) => B.st['n' + k]).length}/3`,
                unit: 'nhãn',
                cells: [
                  ['Quỳ tím', B.data.xongQuySatHach ? 'đã nhỏ' : 'chưa nhỏ'],
                  ['Trạng thái', B.data.khoaSatHach ? 'Chưa đúng' : 'Đang nhận biết'],
                  ['Lượt đề', `#${B.data.luot || 1}`],
                ],
              };
            }
            return {
              label: 'pH dung dịch 3 mẫu vừa nhận biết',
              big: '3/3',
              unit: 'đúng',
              cells: [
                ['Na₂O', `tan hết · pH ${fmt(hoaTanOxide('Na2O').ph, 2)}`],
                ['MgO', `cặn trắng · pH ${fmt(hoaTanOxide('MgO').ph, 2)}`],
                ['P₂O₅', `tan hết · pH ${fmt(hoaTanOxide('P2O5').ph, 2)}`],
              ],
            };
          }

          const ox = B.data.oxide;
          const gam = B.level.luong ?? LUONG_BOT_MAC_DINH;
          if (!ox || !B.st.lac) {
            return {
              label: 'pH dung dịch ống thí nghiệm',
              big: fmt(hoaTanOxide('H2O').ph, 2),
              unit: '(H₂O)',
              cells: [
                ['pH dung dịch', `${fmt(hoaTanOxide('H2O').ph, 2)} (nước cất)`],
                ['Độ tan mẫu', ox && B.st.do ? 'chưa lắc' : 'chưa thêm bột'],
                ['Môi trường', 'trung tính'],
              ],
            };
          }
          const kq = hoaTanOxide(ox, gam, V_NUOC_OXIDE_ML, B.data.chiThi || 'quy');
          return {
            label: `pH dung dịch (${kq.congThuc} · ${nhanLuong(gam)})`,
            big: fmt(kq.ph, 2),
            unit: '',
            cells: [
              ['pH dung dịch', fmt(kq.ph, 2)],
              ['Độ tan mẫu', kq.doTan],
              ['Môi trường', kq.moiTruong],
            ],
          };
        },
      },
    },

    /* ---------- Bàn 2 · co2: Nhỏ Na₂CO₃ vào HNO₃ loãng và nước cất (bước 3) ---------- */
    {
      id: 'co2',
      name: 'Bàn 2 · Na₂CO₃ và HNO₃',
      short: 'Na₂CO₃ và HNO₃',
      color: '#b45309',
      at: [9.2, 5.2],
      ref: { giot: GIOT_CO3_MAC_DINH },
      prefill: true,
      closeup: true,
      closeupHold: 1.6,
      tagY: 3.8,
      eq: EQ_CO2,
      cond: `mỗi ống ${V_BAN_CO2_ML} mL · cùng số giọt Na₂CO₃ ${fmt(C_NA2CO3, 1)} M · chỉ khác HNO₃ loãng hay nước cất`,
      text: `Ống trái chứa ${V_BAN_CO2_ML} mL HNO₃ ${fmt(C_HNO3, 2)} M, ống phải chứa ${V_BAN_CO2_ML} mL nước cất đối chứng. Nhỏ từng đợt Na₂CO₃ ${fmt(C_NA2CO3, 1)} M vào cả hai ống để quan sát sự thoát khí CO₂.`,
      note: NOTE_CO2,
      view: { target: [0.1, 1.25, 0.25], w: 8.2, h: 3.1, el: 24, az: 4 },
      items: [
        KE,
        giaOng('ong'),
        {
          id: 'tAcid',
          kind: 'tube',
          at: hole(0, 1),
          tag: `HNO₃ ${fmt(C_HNO3, 2)} M · ${V_BAN_CO2_ML} mL`,
          tagAt: TUBE_TAG,
          role: `ống thí nghiệm chứa ${V_BAN_CO2_ML} mL dung dịch HNO₃ loãng ${fmt(C_HNO3, 2)} M`,
          lop: 'giua',
          tram: 'ong',
        },
        {
          id: 'tW',
          kind: 'tube',
          at: hole(0, 3),
          tag: `Nước cất · ${V_BAN_CO2_ML} mL (đối chứng)`,
          tagAt: TUBE_TAG,
          role: `ống đối chứng chứa ${V_BAN_CO2_ML} mL nước cất`,
          lop: 'giua',
          tram: 'ong',
        },
        {
          id: 'na2co3',
          kind: 'dropper',
          at: [-2.2, -0.85],
          opts: { title: 'Na₂CO₃', name: 'Sodium carbonate', pip: true, clear: true },
          tag: `Na₂CO₃ ${fmt(C_NA2CO3, 1)} M`,
          role: `lọ dung dịch Na₂CO₃ ${fmt(C_NA2CO3, 1)} M có ống hút rời`,
          lop: 'sau',
          tram: 'thu',
        },
        SINK,
        WASH,
        WASTE,
      ],
      init(B) {
        Object.assign(B.data, {
          tongGiot: 0,
          dotHienTai: null,
          ngungSui: false,
          lichSu: [],
          suKien: null,
        });
        datNuocOng(B.vessel.tAcid, V_BAN_CO2_ML);
        datNuocOng(B.vessel.tW, V_BAN_CO2_ML);
        B.d.chem.show(B);
      },
      steps: [
        {
          id: 'giot',
          role: 'choose',
          var: 'giot',
          verb: 'none',
          repeat: true,
          label: 'Số giọt Na₂CO₃ mỗi đợt thêm',
          options: MUC_GIOT_CO3.map((n) => ({ v: n, label: `${n} giọt` })),
        },
        {
          id: 'nhoCo3',
          role: 'start',
          verb: 'drip',
          item: 'na2co3',
          items: ['na2co3', 'tAcid', 'tW'],
          ring: ['na2co3'],
          into: ['tAcid', 'tW'],
          count: (B) => B.level.giot ?? GIOT_CO3_MAC_DINH,
          drop: MAU_NUOC,
          repeat: true,
          needs: ['giot'],
          /* Còn chưa thấy đợt ngừng sủi (tổng ≥ 11 giọt và deltaCO2 = 0) thì gợi ý nhỏ tiếp */
          due: (B) => !!B.st.giot && !B.data.ngungSui,
          label: 'Nhỏ Na₂CO₃ vào ống HNO₃ và ống nước cất',
          guard(B) {
            const them = B.level.giot ?? GIOT_CO3_MAC_DINH;
            if ((B.data.tongGiot || 0) + them > GIOT_CO3_TOI_DA) {
              return 'Ống đã nhận nhiều dung dịch. Hãy bấm Làm lại để rửa ống trước khi thử lại.';
            }
            return null;
          },
          apply(B) {
            const them = B.level.giot ?? GIOT_CO3_MAC_DINH;
            const kqAcid = nhoCarbonate(B.data.tongGiot || 0, them, V_BAN_CO2_ML, C_HNO3, C_NA2CO3);
            const kqNuoc = nhoCarbonate(B.data.tongGiot || 0, them, V_BAN_CO2_ML, 0, C_NA2CO3);
            B.data.tongGiot = kqAcid.tongGiot;
            if (kqAcid.ngungSui) B.data.ngungSui = true;
            const ongAcidTxt = !kqAcid.suiBot
              ? 'ngừng sủi (hết acid)'
              : kqAcid.vuaHet
                ? 'sủi CO₂ (vừa hết acid)'
                : kqAcid.hetAcid
                  ? 'sủi CO₂ rồi hết acid'
                  : 'sủi CO₂';
            const dur = kqAcid.suiBot ? THOI_GIAN_SUI_CO2 : 0.45;
            B.data.dotHienTai = { kqAcid, kqNuoc, ongAcidTxt, dur };
          },
        },
      ],
      rinse: RINSE,
      cols: ['Tổng giọt Na₂CO₃', 'Ống HNO₃', 'Ống nước cất', 'CO₂ sinh ra'],
      chem: {
        speed: 1,
        marks(B) {
          const D0 = B.data.dotHienTai;
          if (!D0) return [];
          const { kqAcid, dur } = D0;
          const loi = !kqAcid.suiBot
            ? `Tổng ${kqAcid.tongGiot} giọt: ống HNO₃ không sủi thêm bọt vì ${fmt(kqAcid.nHNO3, 3)} mmol HNO₃ đã phản ứng hết.`
            : kqAcid.vuaHet
              ? `Tổng ${kqAcid.tongGiot} giọt: ống HNO₃ sủi bọt CO₂ (${fmt(kqAcid.nCO2, 3)} mmol) và vừa hết acid.`
              : `Tổng ${kqAcid.tongGiot} giọt: ống HNO₃ sủi bọt CO₂ (${fmt(kqAcid.nCO2, 3)} mmol); ống nước cất không sủi bọt.`;
          return [
            {
              tag: 'tAcid',
              ring: 'tAcid',
              at: Math.max(0.08, dur - 0.08),
              say: loi,
            },
          ];
        },
        show(B) {
          const g = B.data.tongGiot || 0;
          if (!g) {
            B.tag('tAcid', `HNO₃ ${fmt(C_HNO3, 2)} M · ${V_BAN_CO2_ML} mL`);
            B.tag('tW', `Nước cất · ${V_BAN_CO2_ML} mL (đối chứng)`);
            return;
          }
          const cuoi = (B.data.lichSu && B.data.lichSu[B.data.lichSu.length - 1]) || B.data.dotHienTai;
          const tt = cuoi ? cuoi.ongAcidTxt : 'sủi CO₂';
          B.tag('tAcid', `HNO₃ · ${g} giọt · ${tt}`);
          B.tag('tW', `Nước cất · ${g} giọt · không hiện tượng`);
        },
        frame(B, t) {
          const D0 = B.data.dotHienTai;
          if (!D0) return { done: true, end: true };
          const { kqAcid, ongAcidTxt, dur } = D0;
          if (B.vessel.tAcid) {
            if (kqAcid.suiBot) {
              const con = clamp(1 - t / dur);
              B.vessel.tAcid.bubbles = 0.82 * Math.pow(con, 0.6);
            } else {
              B.vessel.tAcid.bubbles = 0;
            }
          }
          if (B.vessel.tW) B.vessel.tW.bubbles = 0;

          if (t >= dur) {
            if (B.vessel.tAcid) B.vessel.tAcid.bubbles = 0;
            B.data.lichSu.push({
              tongGiot: kqAcid.tongGiot,
              nCO2: kqAcid.nCO2,
              mgCO2: kqAcid.mgCO2,
              conAcid: kqAcid.conAcid,
              ngungSui: !!B.data.ngungSui,
              ongAcidTxt,
            });
            B.data.dotHienTai = null;
            phatBangCo2(B);
            this.show(B);
            /* Giải phóng B.run về null để người học nhỏ cộng dồn tiếp đợt sau mà không phải rửa */
            return { done: true, end: true };
          }
          this.show(B);
          return { done: false };
        },
        read(B) {
          const g = B.data.tongGiot || 0;
          const kq = nhoCarbonate(0, g, V_BAN_CO2_ML, C_HNO3, C_NA2CO3);
          const tt =
            g === 0
              ? 'chưa nhỏ Na₂CO₃'
              : B.data.ngungSui
                ? 'ngừng sủi (hết acid)'
                : kq.hetAcid
                  ? `hết acid ở ${GIOT_VUA_HET_ACID} giọt`
                  : 'còn HNO₃, sủi CO₂';
          return {
            label: `CO₂ sinh ra (tổng ${g} giọt Na₂CO₃)`,
            big: fmt(kq.nCO2, 3),
            unit: 'mmol',
            cells: [
              ['CO₂ sinh ra (mmol)', `${fmt(kq.nCO2, 3)} mmol (${fmt(kq.mgCO2, 2)} mg)`],
              ['HNO₃ còn lại (mmol)', `${fmt(kq.conAcid, 3)} mmol`],
              ['Trạng thái ống HNO₃', tt],
            ],
          };
        },
      },
    },
  ],
};
