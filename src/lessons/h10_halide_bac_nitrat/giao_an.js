/* GIÁO ÁN · CHEM10-25 · Nhận biết ion halide bằng AgNO₃ (Hoá 10 · Kết nối tri thức · Bài 22).
   Tệp này chỉ khai dữ liệu lộ trình, bàn thí nghiệm, dụng cụ theo lớp (lop, tram) và các việc thao tác.
   Mọi con số và logic hoá học lấy từ model.js; nguồn ghi tại facts.md. */
import { fmt } from '../../shell/shell.js';
import { KE, SINK, WASH, WASTE, rinse, giaOng, hole } from '../../kit/khuon_ban.js';
import {
  V_MUOI_ML,
  C_MUOI,
  C_AGNO3,
  SO_GIOT,
  WASTE_ML,
  THOI_GIAN_KET_TUA,
  THOI_GIAN_LEN_MAU,
  THOI_GIAN_TRE_LANG,
  MAU_TRONG,
  DO_DUC_TRONG,
  DO_DUC_VAN,
  DO_DUC_GIAM_LANG,
  MUC_KET_TUA_DAY,
  SEED_AN,
  SEED_SAT_HACH,
  MUOI,
  ONG_AN,
  BANG_MUOI,
  seedDauPhien,
  ketTua,
  xao,
  kiemNhan,
} from './model.js';

export {
  V_MUOI_ML,
  C_MUOI,
  C_AGNO3,
  SO_GIOT,
  SEED_AN,
  SEED_SAT_HACH,
  MUOI,
  ONG_AN,
  BANG_MUOI,
  seedDauPhien,
  ketTua,
  xao,
  kiemNhan,
};

const clamp = (x) => Math.min(1, Math.max(0, x));
let SEQ = 0;
const nextSeq = () => ++SEQ;
let luotSatHachTuDong = seedDauPhien() - 1;

const phaMau = (a, b, k) => {
  const doc = (h, i) => parseInt(h.slice(1 + 2 * i, 3 + 2 * i), 16);
  return (
    '#' +
    [0, 1, 2]
      .map((i) => Math.round(doc(a, i) + (doc(b, i) - doc(a, i)) * k).toString(16).padStart(2, '0'))
      .join('')
  );
};

export const ONG_MAU = [
  ['tF', 'NaF'],
  ['tCl', 'NaCl'],
  ['tBr', 'NaBr'],
  ['tI', 'NaI'],
];

export const ONG_MAT_NHAN = [
  ['tA', 'A'],
  ['tB', 'B'],
  ['tC', 'C'],
  ['tD', 'D'],
];

export const meta = {
  id: 'h10_halide_bac_nitrat',
  grade: 'Hoá 10',
  book: {
    code: 'CHEM10-25',
    series: 'Kết nối tri thức',
    chapter: 7,
    chapterTitle: 'Nguyên tố nhóm halogen',
    lesson: 22,
    lessonTitle: 'Hydrogen halide. Muối halide',
    pages: '115–116',
  },
  title: 'Nhận biết ion halide: một lọ AgNO₃, bốn ống trong suốt',
  equation: 'Ag⁺ + X⁻ → AgX↓',
  layout: 'full',
  chain: [
    ['Ống mẫu', 'mỗi ion một màu kết tủa'],
    ['Ống mất nhãn', 'đối chiếu màu để gán nhãn'],
    ['Vì sao', 'AgF tan, AgCl, AgBr, AgI không tan'],
    ['Sát hạch', 'mỗi ống chỉ một lần thử'],
  ],
  mainQuestion:
    'Bốn dung dịch NaF, NaCl, NaBr, NaI đều trong suốt như nước. Chỉ có một lọ AgNO₃, làm sao biết ống nào chứa muối nào?',
  disclaimer:
    'Bản dựng thử, chưa có giáo viên duyệt. Thí nghiệm theo bài 22 Hoá 10 Kết nối tri thức (lấy qua mô tả của dự án, chưa đối chiếu sách in). Nồng độ, thể tích và số giọt do bài tự đặt; màu kết tủa trên màn hình là minh hoạ.',
};

export const steps = [
  {
    short: 'Xem cả phòng',
    bench: null,
    link: [0, 1, 2, 3],
    q: 'Bốn dung dịch NaF, NaCl, NaBr, NaI đều trong suốt, không màu. Chỉ với một lọ AgNO₃, làm sao biết ống nào chứa muối nào?',
    todo: 'Kéo để xoay nhìn quanh phòng, hoặc chạm một bàn để tới gần.',
    goal: 'Xoay nhìn quanh phòng, hoặc chạm một bàn để tới gần.',
  },
  {
    short: 'Ống mẫu',
    bench: 'mau',
    link: 0,
    q: 'Bốn ống đã ghi tên muối. Nhỏ cùng một lượng AgNO₃ vào mỗi ống, ống nào vẩn đục, đục màu gì?',
    todo: `Chọn từng ống, nhỏ ${SO_GIOT} giọt AgNO₃, nhìn ống và đọc bảng. Thử đủ 4 ống.`,
    goal: `Nhỏ ${SO_GIOT} giọt AgNO₃ vào đủ cả 4 ống mẫu để lập bảng màu kết tủa.`,
  },
  {
    short: 'Ống mất nhãn',
    bench: 'an',
    link: 1,
    q: 'Bốn ống A, B, C, D là bốn muối trên nhưng đã mất nhãn. Ống nào là ống nào?',
    todo: 'Nhỏ AgNO₃ vào từng ống, so màu với bảng của bàn Ống mẫu, rồi gán nhãn cho cả 4 ống.',
    goal: 'Nhỏ AgNO₃ vào 4 ống A–D, rồi gán đúng nhãn cho cả 4 ống.',
  },
  {
    short: 'Sát hạch',
    bench: 'an',
    link: 3,
    q: 'Thứ tự ống đã bị xáo lại. Mỗi ống chỉ được thử một lần, bạn có gán đúng cả 4 không?',
    todo: 'Nhỏ AgNO₃ một lần vào mỗi ống, gán đủ 4 nhãn. Sai thì Làm lại: các ống được xáo lần nữa.',
    goal: 'Nhỏ AgNO₃ đúng một lần mỗi ống và gán đúng cả 4 nhãn.',
  },
];

export const MIX = {
  parts: [
    {
      name: 'Đặt vấn đề',
      sub: 'Bốn dung dịch trong suốt và một lọ thuốc thử',
      scenes: [{ n: 'Khám phá phòng thí nghiệm', steps: [0] }],
    },
    {
      name: 'Thiết lập thí nghiệm',
      sub: 'Lập bảng dấu hiệu trên 4 ống mẫu đã biết tên',
      scenes: [
        {
          n: 'Bảng màu kết tủa',
          sub: `Nhỏ ${SO_GIOT} giọt AgNO₃ vào từng ống mẫu`,
          steps: [1],
          cot: ['ong', 'hienTuong', 'eq'],
        },
      ],
      sum: 'Cùng một thuốc thử cho bốn hiện tượng khác nhau: đó là bảng để nhận ra từng ion.',
    },
    {
      name: 'Tiến hành thí nghiệm',
      sub: 'Đối chiếu bảng màu để nhận dạng bộ mẫu mất nhãn',
      scenes: [
        {
          n: 'Nhận ra 4 ống A–D',
          sub: 'Nhỏ AgNO₃ rồi gán nhãn cho cả 4 ống',
          steps: [2],
          cot: ['ong', 'hienTuong', 'nhanGan', 'ketQua'],
        },
      ],
      sum: 'Đối chiếu màu kết tủa với bảng mẫu, gán được nhãn cho cả bốn ống chỉ bằng một lọ AgNO₃.',
    },
    {
      name: 'Giải thích',
      sub: 'Vì sao có ống tạo kết tủa, có ống vẫn trong suốt',
      scenes: [
        {
          n: 'Vì sao',
          id: 'vi-sao',
          /* shell/mix.js dùng chỉ số 0-based của mảng steps: steps[1] là bước 2 (bàn mau) */
          giai: {
            buoc: 1,
            q: 'Vì sao ống NaF không vẩn đục, còn ba ống kia có kết tủa?',
            doc: [
              'Ag⁺ gặp Cl⁻, Br⁻, I⁻ tạo AgCl, AgBr, AgI. Ba chất này gần như không tan trong nước nên tách ra thành chất rắn, làm ống vẩn đục.',
              'AgF tan tốt trong nước nên Ag⁺ và F⁻ vẫn ở dạng ion, ống vẫn trong. Màu kết tủa đậm dần từ AgCl trắng, AgBr vàng nhạt tới AgI vàng.',
            ],
            luu: 'Xem lại các lượt đã thử ở tab Số liệu.',
          },
        },
      ],
      sum: 'Có kết tủa hay không, và kết tủa màu gì, cho biết ion halide nào có trong ống.',
    },
    {
      name: 'Vận dụng',
      sub: 'Xáo lại thứ tự, mỗi ống chỉ thử một lần',
      scenes: [
        {
          n: 'Sát hạch: xáo lại, mỗi ống nhỏ một lần',
          sub: 'Gán đúng 4/4 với mỗi ống một lần nhỏ',
          steps: [3],
          cot: ['ong', 'hienTuong', 'nhanGan', 'ketQua'],
        },
      ],
      sum: 'Biết trước dấu hiệu của từng ion thì mỗi mẫu chỉ cần một lần thử.',
    },
  ],
  tongKet:
    'AgNO₃ nhận biết được ion halide: Cl⁻ cho kết tủa trắng, Br⁻ vàng nhạt, I⁻ vàng, F⁻ không có kết tủa vì AgF tan.',
};

/* ---------- Cụm rửa và cấu hình dùng chung trên hai bàn (lấy từ kit/khuon_ban.js) ---------- */
const RINSE = rinse(WASTE_ML);
const NOTE_AN_TOAN =
  'AgNO₃ làm đen da, kích ứng mắt: đeo găng, kính. Chất thải chứa bạc đổ vào cốc thải, không đổ xuống bồn.';
const COND_CHUNG = `mỗi ống ${V_MUOI_ML} mL muối ${fmt(C_MUOI, 1)} M · ${SO_GIOT} giọt AgNO₃ ${fmt(C_AGNO3, 1)} M · chỉ khác ion halide`;
const TAG_AG = `AgNO₃ ${fmt(C_AGNO3, 1)} M`;
const TUBE_TAG = [0, 2.05, 0];

/* Khởi tạo dung dịch muối không màu có sẵn trong các ống */
function napSanMuoi(B, danhSach) {
  danhSach.forEach(([id, muoi]) => {
    B.data.muoi[id] = muoi;
    const v = B.vessel[id];
    if (!v) return;
    v.mL(V_MUOI_ML);
    v.look(MAU_TRONG, DO_DUC_TRONG);
    v.ppt(0);
  });
}

/* Ghi nhận trạng thái bảng của bàn để lesson.js đồng bộ sang bảng kết quả */
function phatBangMau(B) {
  const rows = ONG_MAU.filter(([id]) => B.data.xong[id]).map(([id, muoi]) => {
    const info = BANG_MUOI[muoi];
    return {
      key: muoi,
      ong: muoi,
      hienTuong: info.hienTuong,
      eq: info.eq,
      cols: [muoi, info.hienTuong, info.eq],
    };
  });
  B.data.suKien = { seq: nextSeq(), rows };
}

function phatBangAn(B) {
  const kqCham = B.data.cham;
  const rows = ONG_MAT_NHAN.filter(([id]) => B.data.xong[id]).map(([id, kyHieu]) => {
    const muoiThat = B.data.muoi[id];
    const info = BANG_MUOI[muoiThat];
    const nhan = B.st['n' + kyHieu] ? B.level['n' + kyHieu] : null;
    const ketQua =
      kqCham && kqCham.dung === 4
        ? `Đúng (${muoiThat})`
        : B.data.khoaSatHach
          ? 'Chưa đúng · Làm lại'
          : B.data.vuaSai && B.data.vuaSai.includes(kyHieu)
            ? 'Sai · gán lại'
            : nhan
              ? 'chờ đủ 4 nhãn'
              : '–';
    return {
      key: `${B.data.seed}|${kyHieu}`,
      seed: B.data.seed,
      ong: `Ống ${kyHieu}`,
      hienTuong: info.hienTuong,
      nhanGan: nhan || 'chưa gán',
      ketQua,
      dat4: !!(kqCham && kqCham.dung === 4),
      cols: [`Ống ${kyHieu}`, info.hienTuong, nhan || 'chưa gán', ketQua],
    };
  });
  B.data.suKien = { seq: nextSeq(), rows, dat4: !!(kqCham && kqCham.dung === 4), seed: B.data.seed };
}

/* Bắt đầu quá trình tạo kết tủa ngay sau khi nhỏ xong lượng giọt AgNO₃ của mô hình */
function batDauKetTua(B, tubeId, laBanAn) {
  const muoi = B.data.muoi[tubeId];
  const info = BANG_MUOI[muoi];
  const kt = ketTua(muoi, SO_GIOT);
  B.data.daThu[tubeId] = true;
  if (!kt.f) {
    /* NaF: AgF tan nên dung dịch giữ trong suốt ngay khi giọt rơi */
    B.data.xong[tubeId] = true;
    B.vessel[tubeId].look(MAU_TRONG, DO_DUC_TRONG);
    B.vessel[tubeId].ppt(0);
    B.data.anim = { tubeId, info, kt, dur: THOI_GIAN_TRE_LANG, laBanAn };
    if (laBanAn) phatBangAn(B);
    else phatBangMau(B);
    return;
  }
  B.data.anim = { tubeId, info, kt, dur: THOI_GIAN_KET_TUA, laBanAn };
}

/* Chạy khung hình kết tủa dùng chung cho hai bàn */
function chayKhungKetTua(B, t, showFn) {
  const A = B.data.anim;
  if (!A) return { done: true, end: true };
  const v = B.vessel[A.tubeId];
  if (A.kt.f && v) {
    const kMau = clamp(t / THOI_GIAN_LEN_MAU);
    const kLang = clamp((t - THOI_GIAN_TRE_LANG) / Math.max(0.2, A.dur - THOI_GIAN_TRE_LANG));
    /* Dung dịch vẩn đục dần theo màu kết tủa rồi lắng lớp kết tủa xuống đáy ống */
    v.look(phaMau(MAU_TRONG, A.kt.hex, kMau), DO_DUC_TRONG + DO_DUC_VAN * kMau - DO_DUC_GIAM_LANG * kLang);
    v.ppt(MUC_KET_TUA_DAY * kLang, A.kt.hex);
  }
  if (t >= A.dur) {
    B.data.xong[A.tubeId] = true;
    B.data.anim = null;
    if (A.kt.f) {
      if (A.laBanAn) phatBangAn(B);
      else phatBangMau(B);
    }
    showFn(B);
    return { done: true, end: true };
  }
  showFn(B);
  return { done: false };
}

/* Tạo việc nhỏ giọt AgNO₃ cho từng ống (optional + due để chọn ống bất kỳ mà vẫn có gợi ý tuần tự) */
function viecNhoMau(stepId, tubeId, muoi) {
  return {
    id: stepId,
    role: 'start',
    optional: true,
    due: (B) => !B.st[stepId],
    label: `Nhỏ ${SO_GIOT} giọt AgNO₃ vào ống ${muoi}`,
    verb: 'drip',
    item: 'ag',
    items: ['ag', tubeId],
    ring: ['ag', tubeId],
    into: [tubeId],
    n: SO_GIOT,
    drop: MAU_TRONG,
    guard: (B) => (B.data.daThu[tubeId] ? 'Ống này đã thử. Chọn ống khác hoặc Làm lại.' : null),
    apply: (B) => batDauKetTua(B, tubeId, false),
  };
}

function viecNhoAn(stepId, tubeId, kyHieu) {
  return {
    id: stepId,
    role: 'start',
    optional: true,
    due: (B) => !B.st[stepId],
    label: `Nhỏ ${SO_GIOT} giọt AgNO₃ vào ống ${kyHieu}`,
    verb: 'drip',
    item: 'ag',
    items: ['ag', tubeId],
    ring: ['ag', tubeId],
    into: [tubeId],
    n: SO_GIOT,
    drop: MAU_TRONG,
    guard: (B) => (B.data.daThu[tubeId] ? 'Ống này đã thử. Chọn ống khác hoặc Làm lại.' : null),
    apply: (B) => {
      B.data.vuaSai = null;
      batDauKetTua(B, tubeId, true);
    },
  };
}

/* Chấm kết quả khi người học đã gán đủ cả 4 nhãn trên bàn an */
function chamDuBonNhan(B) {
  if (!ONG_AN.every((k) => B.st['n' + k])) {
    phatBangAn(B);
    return;
  }
  const gan = ONG_AN.map((k) => B.level['n' + k]);
  const kq = kiemNhan(gan, B.data.seed);
  if (kq.dung === 4 && !kq.trung) {
    B.data.cham = kq;
    B.data.vuaSai = null;
    phatBangAn(B);
    const tomTat = ONG_AN.map((k, i) => `${k} là ${gan[i]}`).join(', ');
    B.say(`Đúng cả 4 ống: ${tomTat}.`);
    return;
  }
  if (B.data.laSatHach) {
    /* Bước 4 Sát hạch (FINAL_DANG_BAN CH4): chỉ báo Chưa đúng, không nêu tên ống sai, khoá lượt */
    B.data.vuaSai = null;
    B.data.khoaSatHach = true;
    phatBangAn(B);
    B.say('Chưa đúng. Bấm Làm lại để thử đề mới.');
  } else {
    /* Bước 3 luyện tập (FINAL_DANG_BAN CH3): báo ống nào sai và xoá 4 nhãn để gán lại */
    const dsSai = kq.sai.map((k) => `ống ${k}`).join(', ');
    B.data.vuaSai = kq.sai.slice();
    B.undo('nA', 'nB', 'nC', 'nD');
    ONG_AN.forEach((k) => {
      delete B.level['n' + k];
    });
    phatBangAn(B);
    B.say(`Chưa đúng ở ${dsSai}. Đã xoá 4 nhãn vừa gán: đối chiếu lại màu kết tủa rồi gán lại.`);
  }
}

function viecGanNhan(kyHieu, stepNho) {
  const stepId = 'n' + kyHieu;
  return {
    id: stepId,
    role: 'choose',
    var: stepId,
    group: 'nhan',
    verb: 'none',
    optional: true,
    repeat: true,
    needs: [stepNho],
    due: (B) => ONG_AN.every((k) => B.st['d' + k]) && !B.st[stepId] && !(B.data.cham && B.data.cham.dung === 4) && !B.data.khoaSatHach,
    label: `Gán nhãn ống ${kyHieu}`,
    options: MUOI.map((m) => ({
      v: m,
      label: m,
      off: (B) => !!(B.data.khoaSatHach || (B.data.cham && B.data.cham.dung === 4)),
    })),
    guard(B) {
      if (B.data.cham && B.data.cham.dung === 4) {
        return 'Đã nhận biết đúng cả 4 ống. Bấm Làm lại nếu muốn thử lại.';
      }
      if (B.data.khoaSatHach) {
        return 'Lượt sát hạch này chưa đạt. Bấm Làm lại để xáo các ống sang thứ tự mới.';
      }
      return null;
    },
    apply(B) {
      B.data.vuaSai = null;
      chamDuBonNhan(B);
    },
  };
}

export const lab = {
  glass: 'e',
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
    /* ---------- Bàn 1 · Ống mẫu có nhãn ---------- */
    {
      id: 'mau',
      name: 'Bàn 1 · Ống mẫu',
      short: 'Ống mẫu',
      color: '#0e7490',
      at: [-9.8, -5.9],
      prefill: true,
      closeup: true,
      closeupHold: 1.6,
      tagY: 3.8,
      eq: 'Ag⁺ + X⁻ → AgX↓ (X = Cl, Br, I)',
      cond: COND_CHUNG,
      text: `Bốn ống nghiệm đã có sẵn ${V_MUOI_ML} mL dung dịch NaF, NaCl, NaBr, NaI ${fmt(C_MUOI, 1)} M trong suốt. Nhỏ ${SO_GIOT} giọt AgNO₃ ${fmt(C_AGNO3, 1)} M vào từng ống để lập bảng màu kết tủa.`,
      note: NOTE_AN_TOAN,
      view: { target: [0.1, 1.25, 0.25], w: 8.2, h: 3.1, el: 24, az: -4 },
      items: [
        KE,
        giaOng('ong'),
        ...ONG_MAU.map(([id, muoi], i) => ({
          id,
          kind: 'tube',
          at: hole(0, i),
          tag: `${muoi} · ${V_MUOI_ML} mL`,
          tagAt: TUBE_TAG,
          role: `ống mẫu chứa ${V_MUOI_ML} mL dung dịch ${muoi} ${fmt(C_MUOI, 1)} M`,
          lop: 'giua',
          tram: 'ong',
        })),
        {
          id: 'ag',
          kind: 'dropper',
          at: [-2.4, -0.85],
          opts: { title: 'AgNO₃', name: 'Silver nitrate', pip: true },
          tag: TAG_AG,
          role: `thuốc thử AgNO₃ ${fmt(C_AGNO3, 1)} M có ống hút rời`,
          lop: 'sau',
          tram: 'thu',
        },
        SINK,
        WASH,
        WASTE,
      ],
      init(B) {
        Object.assign(B.data, { muoi: {}, daThu: {}, xong: {}, anim: null, suKien: null });
        napSanMuoi(B, ONG_MAU);
      },
      touch(B, itemId) {
        if (B.data.daThu && B.data.daThu[itemId]) {
          return 'Ống này đã thử. Chọn ống khác hoặc Làm lại.';
        }
        return null;
      },
      steps: [
        viecNhoMau('dF', 'tF', 'NaF'),
        viecNhoMau('dCl', 'tCl', 'NaCl'),
        viecNhoMau('dBr', 'tBr', 'NaBr'),
        viecNhoMau('dI', 'tI', 'NaI'),
      ],
      rinse: RINSE,
      cols: ['Ống', 'Hiện tượng', 'Phương trình'],
      chem: {
        speed: 1,
        marks(B) {
          const A = B.data.anim;
          if (!A) return [];
          const muoi = B.data.muoi[A.tubeId];
          return [
            {
              tag: A.tubeId,
              ring: A.tubeId,
              at: Math.max(0.08, A.dur - 0.1),
              say: `Ống ${muoi}: ${A.info.hienTuong}.`,
            },
          ];
        },
        show(B) {
          ONG_MAU.forEach(([id, muoi]) => {
            const info = BANG_MUOI[muoi];
            const nhan = B.data.xong[id]
              ? `${muoi} · ${info.hienTuong}`
              : B.data.daThu[id]
                ? `${muoi} · đang kết tủa…`
                : `${muoi} · ${V_MUOI_ML} mL`;
            B.tag(id, nhan);
          });
        },
        frame(B, t) {
          return chayKhungKetTua(B, t, this.show.bind(this));
        },
        read(B) {
          const soDaThu = ONG_MAU.filter(([id]) => B.data.xong[id]).length;
          const coKetTua = ONG_MAU.filter(([id, m]) => B.data.xong[id] && BANG_MUOI[m].ketTua).length;
          return {
            label: 'Ống mẫu đã thử AgNO₃',
            big: `${soDaThu}/4`,
            unit: 'ống',
            cells: [
              ['Có kết tủa', `${coKetTua} ống`],
              ['Không kết tủa', B.data.xong.tF ? 'NaF' : '–'],
              ['Mỗi lần nhỏ', `${SO_GIOT} giọt`],
            ],
          };
        },
      },
    },

    /* ---------- Bàn 2 · Ống mất nhãn A, B, C, D ---------- */
    {
      id: 'an',
      name: 'Bàn 2 · Ống mất nhãn',
      short: 'Ống mất nhãn',
      color: '#b45309',
      at: [9.8, 5.2],
      prefill: true,
      closeup: true,
      closeupHold: 1.6,
      tagY: 3.8,
      eq: 'Ag⁺ + X⁻ → AgX↓ (X = Cl, Br, I)',
      cond: COND_CHUNG,
      text: `Bốn ống A, B, C, D chứa ${V_MUOI_ML} mL của bốn muối NaF, NaCl, NaBr, NaI ${fmt(C_MUOI, 1)} M đã bị mất nhãn. Nhỏ ${SO_GIOT} giọt AgNO₃ vào từng ống, đối chiếu màu kết tủa rồi gán nhãn.`,
      note: NOTE_AN_TOAN,
      view: { target: [0.1, 1.25, 0.25], w: 8.2, h: 3.1, el: 24, az: 4 },
      items: [
        KE,
        giaOng('ong'),
        ...ONG_MAT_NHAN.map(([id, kyHieu], i) => ({
          id,
          kind: 'tube',
          at: hole(0, i),
          tag: `Ống ${kyHieu} · ?`,
          tagAt: TUBE_TAG,
          role: `ống mất nhãn ${kyHieu} chứa ${V_MUOI_ML} mL một dung dịch muối halide`,
          lop: 'giua',
          tram: 'ong',
        })),
        {
          id: 'ag',
          kind: 'dropper',
          at: [-2.4, -0.85],
          opts: { title: 'AgNO₃', name: 'Silver nitrate', pip: true },
          tag: TAG_AG,
          role: `thuốc thử AgNO₃ ${fmt(C_AGNO3, 1)} M có ống hút rời`,
          lop: 'sau',
          tram: 'thu',
        },
        SINK,
        WASH,
        WASTE,
      ],
      init(B) {
        /* Đọc tuỳ chọn từ B.opts (chỉ đọc, không ghi vào B.opts); mọi trạng thái lượt lưu ở B.data */
        const laSatHach = !!B.opts.satHach;
        const seed =
          typeof B.opts.laySeed === 'function'
            ? B.opts.laySeed()
            : B.opts.seed || (laSatHach ? ++luotSatHachTuDong : SEED_AN);
        const luot = typeof B.opts.layLuot === 'function' ? B.opts.layLuot() : 1;
        const thuTu = xao(seed);
        Object.assign(B.data, {
          laSatHach,
          seed,
          luot,
          muoi: {},
          daThu: {},
          xong: {},
          anim: null,
          cham: null,
          vuaSai: null,
          khoaSatHach: false,
          suKien: null,
        });
        napSanMuoi(
          B,
          ONG_MAT_NHAN.map(([id], i) => [id, thuTu[i]])
        );
      },
      touch(B, itemId) {
        if (B.data.khoaSatHach) {
          return 'Lượt sát hạch này chưa đạt. Chạm vòi nước hoặc bấm Làm lại để xáo các ống sang thứ tự mới.';
        }
        if (B.data.daThu && B.data.daThu[itemId]) {
          return 'Ống này đã thử. Chọn ống khác hoặc Làm lại.';
        }
        return null;
      },
      steps: [
        viecNhoAn('dA', 'tA', 'A'),
        viecNhoAn('dB', 'tB', 'B'),
        viecNhoAn('dC', 'tC', 'C'),
        viecNhoAn('dD', 'tD', 'D'),
        viecGanNhan('A', 'dA'),
        viecGanNhan('B', 'dB'),
        viecGanNhan('C', 'dC'),
        viecGanNhan('D', 'dD'),
      ],
      rinse: RINSE,
      cols: ['Ống', 'Hiện tượng', 'Nhãn đã gán', 'Kết quả'],
      chem: {
        speed: 1,
        marks(B) {
          const A = B.data.anim;
          if (!A) return [];
          const kyHieu = ONG_MAT_NHAN.find(([id]) => id === A.tubeId)?.[1] || '';
          return [
            {
              tag: A.tubeId,
              ring: A.tubeId,
              at: Math.max(0.08, A.dur - 0.1),
              say: `Ống ${kyHieu}: ${A.info.hienTuong}.`,
            },
          ];
        },
        show(B) {
          const daDung = B.data.cham && B.data.cham.dung === 4;
          ONG_MAT_NHAN.forEach(([id, kyHieu]) => {
            const muoiThat = B.data.muoi[id];
            const info = BANG_MUOI[muoiThat];
            const daGan = B.st['n' + kyHieu] ? B.level['n' + kyHieu] : null;
            const nhan = daDung
              ? `Ống ${kyHieu} · ${muoiThat}`
              : daGan
                ? `Ống ${kyHieu} · gán ${daGan}`
                : B.data.xong[id]
                  ? `Ống ${kyHieu} · ${info.hienTuong}`
                  : B.data.daThu[id]
                    ? `Ống ${kyHieu} · đang kết tủa…`
                    : `Ống ${kyHieu} · ?`;
            B.tag(id, nhan);
          });
        },
        frame(B, t) {
          return chayKhungKetTua(B, t, this.show.bind(this));
        },
        read(B) {
          const soDaThu = ONG_MAT_NHAN.filter(([id]) => B.data.xong[id]).length;
          const soDaGan = ONG_AN.filter((k) => B.st['n' + k]).length;
          const daDung = B.data.cham && B.data.cham.dung === 4;
          return {
            label: B.data.laSatHach ? `Sát hạch (lượt ${B.data.luot || 1}) · nhận biết` : 'Ống mất nhãn đã gán',
            big: daDung ? '4/4' : `${soDaGan}/4`,
            unit: daDung ? 'đúng' : 'nhãn',
            cells: [
              ['Đã nhỏ AgNO₃', `${soDaThu}/4 ống`],
              ['Trạng thái', daDung ? 'Đạt 4/4' : B.data.khoaSatHach ? 'Chưa đúng · Làm lại' : 'Đang làm'],
              ['Mỗi ống thử', '1 lần'],
            ],
          };
        },
      },
    },
  ],
};
