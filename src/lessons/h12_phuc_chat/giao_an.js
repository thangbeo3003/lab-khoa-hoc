/* GIÁO ÁN bài CHEM12-05: Phức chất của Cu²⁺ — tạo phức với NH₃ và thế phối tử bằng Cl⁻.
   Một giáo án dùng chung cho cả 2D và 3D. Mọi con số tính qua model.js; dữ kiện và nguồn ở facts.md. */
import { fmt } from '../../shell/shell.js';
import { KE, SINK, WASH, WASTE, rinse, giaOng, hole } from '../../kit/khuon_ban.js';
import {
  V_CU_ML, C_CU_CHUAN, C_NH3, C_HCL, TI_LE_KET_TUA, TI_LE_HOA_TAN, DROP_ML,
  MAU, MAU_GIOT, LUA_CHON, WASTE_ML, TRAN_GIOT_NH3, TRAN_GIOT_HCL, THOI_GIAN_PHAN_UNG, GIU_CAN_CANH, SO_DONG_TOI_DA,
  nongDoSatHach, mucOng, luongCu, giotKetTuaCucDai, giotTanHet, nhoNH3, nhoHCl, chamSatHach,
} from './model.js';

export {
  V_CU_ML, C_CU_CHUAN, C_NH3, C_HCL, TI_LE_KET_TUA, TI_LE_HOA_TAN, LUA_CHON, SO_DONG_TOI_DA,
  nongDoSatHach, luongCu, giotKetTuaCucDai, giotTanHet, nhoNH3, nhoHCl, chamSatHach,
};

const CHUA_DUNG_SH = 'Chưa đúng. Bấm Làm lại để thử đề mới.';
const soLe = (x) => (Math.abs(x * 100 - Math.round(x * 100)) > 1e-6 ? 3 : Math.abs(x * 10 - Math.round(x * 10)) > 1e-6 ? 2 : 1);
export const fmtGon = (x) => fmt(x, soLe(x));

const clamp = (x) => Math.min(1, Math.max(0, x));
let SEQ = 0;
const nextSeq = () => ++SEQ;

export const meta = {
  id: 'h12_phuc_chat',
  grade: 'Hoá 12',
  book: {
    code: 'CHEM12-05',
    series: 'Kết nối tri thức',
    chapter: 8,
    chapterTitle: 'Sơ lược về dãy kim loại chuyển tiếp thứ nhất và phức chất',
    lesson: 29,
    lessonTitle: 'Một số tính chất và ứng dụng của phức chất',
    pages: '139',
  },
  title: 'Phức chất của Cu²⁺: NH₃ và Cl⁻ tranh chỗ quanh ion đồng',
  equation: 'Cu(OH)₂ + 4NH₃ → [Cu(NH₃)₄]²⁺ + 2OH⁻',
  layout: 'full',
  chain: [
    ['B1 · NH₃', 'kết tủa rồi tan thành phức xanh đậm'],
    ['B2 · HCl đặc', 'Cl⁻ thay chỗ, màu vàng lục'],
    ['Vì sao', 'phối tử bao quanh ion trung tâm'],
    ['Sát hạch', 'đổi nồng độ, đoán số giọt'],
  ],
  mainQuestion: 'Nhỏ NH₃ vào dung dịch Cu²⁺ thì có kết tủa, nhỏ thêm thì kết tủa tan và dung dịch xanh đậm hẳn. Chuyện gì xảy ra với ion Cu²⁺?',
  disclaimer: 'Bản dựng thử, chưa có giáo viên duyệt. Thí nghiệm theo bài 29 Hoá 12 Kết nối tri thức (lấy qua mô tả của dự án, chưa đối chiếu sách in). Số giọt tính theo tỉ lệ phương trình, đã làm gọn; ngoài thật cần nhiều NH₃ hơn. Màu trên màn hình là minh hoạ.',
};

export const steps = [
  {
    short: 'Xem cả phòng',
    bench: null,
    link: [0, 1, 2, 3],
    q: 'Dung dịch CuSO₄ xanh nhạt. Thêm NH₃ thì vẩn đục, thêm nữa thì trong lại và xanh đậm hẳn. Vì sao?',
    todo: 'Kéo để xoay nhìn quanh phòng, hoặc chạm vào bàn để tới gần.',
    goal: 'Xoay nhìn quanh phòng, hoặc chạm vào bàn để tới gần.',
  },
  {
    short: 'B1 · NH₃',
    bench: 'cu',
    link: 0,
    q: 'Cần bao nhiêu giọt NH₃ để kết tủa tan hết?',
    todo: 'Chọn dự đoán, rồi nhỏ NH₃ từng ít một. Theo dõi ba ô đọc và dừng khi ống trong lại.',
    goal: 'Chọn dự đoán, rồi nhỏ NH₃ từng đợt tới khi kết tủa tan hết.',
  },
  {
    short: 'B2 · HCl đặc',
    bench: 'cu',
    eq: '[Cu(NH₃)₄]²⁺ + 4H⁺ → Cu²⁺ + 4NH₄⁺ · Cu²⁺ + 4Cl⁻ ⇌ [CuCl₄]²⁻', /* Lead 04/12: đề mục 6 dòng "HCl đặc vào phức (B2)" */
    link: 1,
    q: 'Nhỏ HCl đặc vào chính dung dịch xanh đậm vừa tạo, màu sẽ thế nào?',
    todo: 'Nhỏ HCl đặc từng đợt, nhìn màu đổi và đọc [Cl⁻].',
    goal: 'Nhỏ HCl đặc từng đợt tới khi dung dịch chuyển sang vàng lục.',
  },
  {
    short: 'Sát hạch',
    bench: 'cu',
    link: 3,
    q: 'Ống CuSO₄ mới có nồng độ khác bước 2 (ghi trên chip). Kết tủa tan hết sau bao nhiêu giọt NH₃?',
    todo: 'Chọn dự đoán, rồi nhỏ từng giọt và dừng đúng lúc kết tủa vừa tan hết.',
    goal: 'Dự đoán đúng số giọt và dừng nhỏ đúng lúc kết tủa vừa tan hết.',
  },
];

const COT = ['cond', 'exp', 'ref', 'ratio'];

export const MIX = {
  parts: [
    {
      name: 'Đặt vấn đề',
      sub: 'Quan sát bàn thí nghiệm phức chất đồng',
      scenes: [{ n: 'Khám phá phòng thí nghiệm', steps: [0] }],
    },
    {
      name: 'Tiến hành thí nghiệm',
      sub: 'Tạo phức với NH₃ rồi thế phối tử bằng Cl⁻',
      kind: 'quytrinh',
      scenes: [
        { n: 'Nhỏ NH₃ vào Cu²⁺', sub: 'Kết tủa xuất hiện rồi tan thành phức xanh đậm', steps: [1], cot: COT, kq: 'xanh lam đậm' },
        { n: 'Nhỏ HCl đặc vào dung dịch phức', sub: 'H⁺ phá phức NH₃, Cl⁻ nhiều cho màu vàng lục', steps: [2], can: 'san_pham', cot: COT, kq: 'vàng lục' },
      ],
      sum: 'Phối tử quanh Cu²⁺ đổi theo chất thêm vào, và màu dung dịch đổi theo.',
    },
    {
      name: 'Giải thích',
      sub: 'Phối tử bao quanh ion trung tâm',
      scenes: [
        {
          n: 'Phối tử quanh ion Cu²⁺',
          id: 'vi-sao',
          giai: {
            buoc: 1,
            q: 'Vì sao kết tủa Cu(OH)₂ lại tan khi thêm NH₃?',
            doc: [
              'Ion Cu²⁺ luôn có các phân tử bao quanh, gọi là phối tử. Trong nước, đó là các phân tử H₂O. Lúc NH₃ còn ít, OH⁻ sinh ra kéo Cu²⁺ thành kết tủa Cu(OH)₂.',
              'Khi NH₃ nhiều, bốn phân tử NH₃ bám vào Cu²⁺ chắc hơn, tạo ion phức [Cu(NH₃)₄]²⁺ tan, màu xanh lam đậm. Thêm HCl đặc thì H⁺ lấy NH₃ ra khỏi phức; khi Cl⁻ thật nhiều, Cl⁻ bám quanh Cu²⁺, cho [CuCl₄]²⁻ màu vàng lục.',
            ],
            luu: 'Xem lại số giọt từng lần ở tab Số liệu.',
          },
        },
      ],
      sum: 'Phức chất gồm ion trung tâm và các phối tử bám quanh; phối tử khác cho màu khác.',
    },
    {
      name: 'Vận dụng',
      sub: 'Dự đoán số giọt ở nồng độ mới',
      scenes: [
        { n: 'Đổi nồng độ Cu²⁺', sub: 'Ống CuSO₄ nồng độ mới · đoán và dừng đúng lúc tan hết', steps: [3], cot: COT, kq: 'vừa tan hết' },
      ],
      sum: 'Biết tỉ lệ phương trình thì đoán được số giọt NH₃ cần cho mỗi nồng độ Cu²⁺.',
    },
  ],
  tongKet: 'NH₃ ít tạo kết tủa Cu(OH)₂, NH₃ dư hoà tan kết tủa thành phức [Cu(NH₃)₄]²⁺ xanh lam đậm. Cl⁻ nhiều thì thay chỗ phối tử, cho [CuCl₄]²⁻ vàng lục.',
};

/* Cụm rửa từ khuôn món chuẩn kit/khuon_ban.js; sức chứa cốc thải lấy từ model.js */
const RINSE = rinse(WASTE_ML);

const nongDoCuaBan = (B) => ((B.opts.step ?? 0) === 3 ? nongDoSatHach(B.opts.seed ?? B.data.seed ?? 0) : C_CU_CHUAN);
const tenNongDo = (B) => `${fmtGon(B.data.nongDoM ?? nongDoCuaBan(B))} M`;

/* Đưa trạng thái mô hình lên hình ống nghiệm */
export function apTrangThaiOng(B, st) {
  const v = B.vessel.tCu;
  if (!v || !st) return;
  v.setFill(mucOng(st.theTichMl));
  v.look(st.hex, st.op);
  v.ppt(st.pptK, st.pptHex);
}

/* Chữ trên chip ống tCu theo đúng giai đoạn phản ứng */
function chipOng(B) {
  const D = B.data;
  const st = D.st;
  const step = B.opts.step ?? 0;
  if (!st) return `CuSO₄ ${tenNongDo(B)} · ${V_CU_ML} mL`;
  if (step === 2) {
    if (!st.tongGiotHcl) return `CuSO₄ · ${st.tongGiot} giọt NH₃ · xanh lam đậm`;
    return `Cu²⁺ · ${st.tongGiotHcl} giọt HCl · ${st.tenMau}`;
  }
  if (!st.tongGiot) return `CuSO₄ ${tenNongDo(B)} · ${V_CU_ML} mL`;
  if (st.giaiDoan === 'ket_tua') return `CuSO₄ · ${st.tongGiot} giọt NH₃ · kết tủa xanh`;
  if (st.giaiDoan === 'tan_dan') return `CuSO₄ · ${st.tongGiot} giọt NH₃ · kết tủa tan dần`;
  return `CuSO₄ · ${st.tongGiot} giọt NH₃ · xanh lam đậm`;
}

/* Mô tả hiện tượng ngắn cho cột Hiện tượng trong bảng kết quả */
function moTaHienTuong(step, st) {
  if (step === 2) {
    if (st.mau === 'xanh_dam_nhat') return 'Xanh đậm nhạt';
    const nhan = st.mau === 'vang_luc' ? 'Vàng lục' : st.mau === 'xanh_luc' ? 'Xanh lục' : 'Xanh nhạt';
    return `${nhan} · ${fmt(st.clM, 2)} M`;
  }
  if (st.giaiDoan === 'ket_tua') return 'Kết tủa xanh';
  if (st.giaiDoan === 'tan_dan') return 'Kết tủa tan dần';
  return 'Xanh lam đậm';
}

/* Cập nhật hình ống dần theo từng giọt đang rơi */
function nhoDanNh3(B, themGiot) {
  const D = B.data;
  const cu = luongCu(D.nongDoM ?? nongDoCuaBan(B));
  apTrangThaiOng(B, nhoNH3(cu, (D.giotNh3 || 0) + themGiot));
}

function nhoDanHcl(B, themGiot) {
  const D = B.data;
  if (!D.gocPhuc) return;
  apTrangThaiOng(B, nhoHCl(D.gocPhuc, (D.giotHcl || 0) + themGiot));
}

/* Ghi nhận kết quả một đợt nhỏ NH₃ (B1 hoặc Sát hạch) */
function xongDotNh3(B, soGiotThem, laSatHach) {
  const D = B.data;
  const step = laSatHach ? 3 : 1;
  const nongDoM = D.nongDoM ?? nongDoCuaBan(B);
  const cu = luongCu(nongDoM);
  const truocTanHet = !!(D.st && D.st.tanHet);
  D.lan = (D.lan || 0) + 1;
  D.giotNh3 = (D.giotNh3 || 0) + soGiotThem;
  const st = nhoNH3(cu, D.giotNh3);
  D.st = st;
  D.tanHet = st.tanHet;
  const duDoan = laSatHach ? B.level.doanSh : B.level.doan;
  let loiNhac = '';
  let danhDauXong = false;

  if (laSatHach) {
    const kq = chamSatHach(duDoan, cu, D.giotNh3);
    D.duNh3 = kq.duNh3;
    D.saiDuDoan = st.tanHet && !kq.dungDuDoan;
    D.datSh = kq.dat;
    if (kq.duNh3 || D.saiDuDoan) {
      D.khoaSh = true;
      B.st.khoaSh = true;
      loiNhac = CHUA_DUNG_SH;
    } else if (kq.dat) {
      danhDauXong = true;
      loiNhac = `ĐẠT: dự đoán đúng ${kq.can} giọt và dừng đúng lúc kết tủa vừa tan hết.`;
    }
  } else if (st.tanHet && !truocTanHet) {
    danhDauXong = true;
    loiNhac = `Kết tủa đã tan hết sau ${st.tongGiot} giọt NH₃ (dự đoán ban đầu: ${duDoan} giọt), tạo phức [Cu(NH₃)₄]²⁺ xanh lam đậm.`;
  }

  const seq = nextSeq();
  D.lastSeq = seq;
  D.last = {
    seq,
    step,
    nongDoM,
    lan: D.lan,
    tongGiot: st.tongGiot,
    duDoan,
    tanHet: st.tanHet,
    datSh: !!D.datSh,
    duNh3: !!D.duNh3,
    khoaSh: !!D.khoaSh,
    cond: `Lần ${D.lan} (+${soGiotThem})`,
    exp: `${st.tongGiot} giọt`,
    ref: moTaHienTuong(step, st),
    ratio: `${duDoan} giọt`,
  };
  D.anim = { dur: THOI_GIAN_PHAN_UNG, say: loiNhac, mark: danhDauXong };
  apTrangThaiOng(B, st);
}

/* Ghi nhận kết quả một đợt nhỏ HCl đặc ở B2 */
function xongDotHcl(B, soGiotThem) {
  const D = B.data;
  const truocVang = !!(D.st && D.st.mau === 'vang_luc');
  D.lan = (D.lan || 0) + 1;
  D.giotHcl = (D.giotHcl || 0) + soGiotThem;
  const st = nhoHCl(D.gocPhuc, D.giotHcl);
  D.st = st;
  D.mau = st.mau;
  const vuaVang = st.mau === 'vang_luc' && !truocVang;
  const loiNhac = vuaVang
    ? `Sau ${st.tongGiotHcl} giọt HCl đặc ([Cl⁻] = ${fmt(st.clM, 2)} M): Cl⁻ thay chỗ phối tử, dung dịch chuyển sang vàng lục.`
    : '';
  const seq = nextSeq();
  D.lastSeq = seq;
  D.last = {
    seq,
    step: 2,
    lan: D.lan,
    tongGiot: st.tongGiotHcl,
    clM: st.clM,
    mau: st.mau,
    cond: `Lần ${D.lan} (+${soGiotThem})`,
    exp: `${st.tongGiotHcl} giọt`,
    ref: moTaHienTuong(2, st),
    ratio: '–',
  };
  D.anim = { dur: THOI_GIAN_PHAN_UNG, say: loiNhac, mark: vuaVang };
  apTrangThaiOng(B, st);
}

export const lab = {
  glass: 'e',
  mode3d: {
    room: { photo: './assets/env_v3/', top: 0x1b1e21, dim: 0.72 },
    props: [
      { kind: 'stool', at: [-6.4, 4.8], opts: { color: 0x4b5563 } },
      { kind: 'stool', at: [6.6, 4.4], opts: { color: 0x4b5563 } },
    ],
    overview: { target: [0, 1.8, -0.5], w: 16.5, h: 10.5, el: 22, az: 0, fov: 38, maxDist: 65, cy: 0.5 },
  },
  benches: [
    {
      id: 'cu',
      name: 'Bàn · Phức chất của Cu²⁺',
      short: 'Phức chất Cu²⁺',
      color: MAU.phucNh3,
      at: [0, 0],
      tagY: 3.4,
      closeup: true,
      closeupHold: GIU_CAN_CANH,
      ref: {
        doan: LUA_CHON.doanB1[2],
        giot: LUA_CHON.giotNh3[1],
        giotHcl: LUA_CHON.giotHcl[1],
        doanSh: LUA_CHON.doanSh[1],
      },
      eq: 'Cu(OH)₂ + 4NH₃ → [Cu(NH₃)₄]²⁺ + 2OH⁻',
      cond: `${V_CU_ML} mL CuSO₄ · NH₃ ${C_NH3} M · HCl đặc ${C_HCL} M · nhỏ từng giọt`,
      text: `Ống nghiệm chứa sẵn ${V_CU_ML} mL dung dịch CuSO₄ trên giá gỗ. B1 nhỏ từng đợt NH₃ ${C_NH3} M tạo kết tủa rồi hoà tan thành phức xanh lam đậm; B2 nhỏ HCl đặc ${C_HCL} M vào chính dung dịch phức đó.`,
      note: 'NH₃ và HCl đặc bay hơi, kích ứng mắt và đường thở: ngoài thật làm trong tủ hút. Muối đồng đổ vào cốc thải, không đổ xuống cống.',
      view: { target: [0.1, 1.15, 0.25], w: 7.8, h: 3.0, el: 25, az: -4 },
      items: [
        KE,
        giaOng('ong'),
        { id: 'tCu', kind: 'tube', at: hole(0, 2), tag: `CuSO₄ ${fmtGon(C_CU_CHUAN)} M · ${V_CU_ML} mL`, pick: false, lop: 'giua', tram: 'ong' },
        {
          id: 'nh3',
          kind: 'dropper',
          at: [-2.8, -0.85],
          opts: { title: 'NH₃', name: 'Dung dịch ammonia', pip: true, clear: true },
          tag: `NH₃ ${C_NH3} M`,
          lop: 'sau',
          tram: 'thu',
          show: (B) => B.opts.step !== 2,
        },
        {
          id: 'hcl',
          kind: 'dropper',
          at: [-2.0, -0.85],
          opts: { title: 'HCl', sub: 'đặc', name: 'Hydrochloric acid', pip: true, clear: true },
          tag: `HCl đặc ${C_HCL} M`,
          lop: 'sau',
          tram: 'thu',
          show: (B) => B.opts.step === 2,
        },
        SINK,
        WASH,
        WASTE,
      ],
      init(B) {
        const step = B.opts.step ?? 0;
        if (step === 2) {
          const cu = luongCu(C_CU_CHUAN);
          const g0 = B.opts.phucGiot || giotTanHet(cu);
          const gocPhuc = nhoNH3(cu, g0);
          const st0 = nhoHCl(gocPhuc, 0);
          Object.assign(B.data, { seed: null, nongDoM: C_CU_CHUAN, lan: 0, giotNh3: g0, giotHcl: 0, gocPhuc, st: st0, mau: st0.mau, anim: null, last: null, lastSeq: 0 });
          apTrangThaiOng(B, st0);
          B.d.chem.show(B);
          return;
        }
        const seed = step === 3 ? (B.opts.seed ?? 0) : null;
        const nongDoM = step === 3 ? nongDoSatHach(seed) : C_CU_CHUAN;
        const cu = luongCu(nongDoM);
        const st0 = nhoNH3(cu, 0);
        Object.assign(B.data, { seed, nongDoM, lan: 0, giotNh3: 0, giotHcl: 0, gocPhuc: null, st: st0, tanHet: false, duNh3: false, saiDuDoan: false, khoaSh: false, datSh: false, anim: null, last: null, lastSeq: 0 });
        apTrangThaiOng(B, st0);
        B.d.chem.show(B);
      },
      steps: [
        /* Bước 2 (B1): đoán số giọt → chọn số giọt mỗi đợt → nhỏ NH₃ cộng dồn */
        {
          id: 'doan',
          role: 'choose',
          var: 'doan',
          verb: 'none',
          repeat: true,
          until: 'nhoNh3',
          label: 'Dự đoán: kết tủa tan hết sau bao nhiêu giọt NH₃?',
          options: LUA_CHON.doanB1.map((v) => ({ v, label: `${v} giọt` })),
        },
        {
          id: 'giot',
          role: 'choose',
          var: 'giot',
          verb: 'none',
          repeat: true,
          label: 'Số giọt NH₃ mỗi lần nhỏ',
          options: LUA_CHON.giotNh3.map((v) => ({ v, label: `${v} giọt` })),
        },
        {
          id: 'nhoNh3',
          role: 'start',
          verb: 'drip',
          item: 'nh3',
          into: ['tCu'],
          repeat: true,
          dropMl: DROP_ML,
          drop: MAU_GIOT.nh3,
          count: (B) => B.level.giot,
          label: 'Nhỏ NH₃ vào ống CuSO₄',
          due: (B) => !!B.st.doan && !!B.st.giot && !B.data.tanHet,
          guard: (B) => (B.data.giotNh3 >= TRAN_GIOT_NH3 ? 'Ống đã nhận nhiều NH₃ dư. Sang B2 hoặc bấm Làm lại để thử lại.' : null),
          during: (B, _o, k) => nhoDanNh3(B, Math.max(1, Math.round(k * B.level.giot))),
          apply: (B) => xongDotNh3(B, B.level.giot, false),
        },
        /* Bước 3 (B2): chọn số giọt HCl đặc → nhỏ cộng dồn vào chính dung dịch phức của B1 */
        {
          id: 'giotHcl',
          role: 'choose',
          var: 'giotHcl',
          verb: 'none',
          repeat: true,
          off: true,
          label: 'Số giọt HCl đặc mỗi lần nhỏ',
          options: LUA_CHON.giotHcl.map((v) => ({ v, label: `${v} giọt` })),
        },
        {
          id: 'nhoHcl',
          role: 'start',
          verb: 'drip',
          item: 'hcl',
          into: ['tCu'],
          repeat: true,
          off: true,
          dropMl: DROP_ML,
          drop: MAU_GIOT.hcl,
          count: (B) => B.level.giotHcl,
          label: 'Nhỏ HCl đặc vào dung dịch phức',
          due: (B) => !!B.st.giotHcl && B.data.mau !== 'vang_luc',
          guard: (B) => (B.data.giotHcl >= TRAN_GIOT_HCL ? 'Ống đã có nhiều HCl đặc (màu vàng lục). Bấm Làm lại nếu muốn thử lại.' : null),
          during: (B, _o, k) => nhoDanHcl(B, Math.max(1, Math.round(k * B.level.giotHcl))),
          apply: (B) => xongDotHcl(B, B.level.giotHcl),
        },
        /* Bước 4 (Sát hạch): CuSO₄ nồng độ chọn theo seed {0,025; 0,05; 0,075 M}, dự đoán (3 · 6 · 9 · 12) rồi nhỏ từng giọt */
        {
          id: 'doanSh',
          role: 'choose',
          var: 'doanSh',
          verb: 'none',
          repeat: true,
          until: 'nhoSh',
          off: true,
          label: 'Dự đoán: kết tủa tan hết sau bao nhiêu giọt NH₃?',
          options: LUA_CHON.doanSh.map((v) => ({ v, label: `${v} giọt`, off: (B) => !!B.data.khoaSh })),
        },
        {
          id: 'nhoSh',
          role: 'start',
          verb: 'drip',
          item: 'nh3',
          into: ['tCu'],
          n: 1,
          repeat: true,
          until: 'khoaSh',
          off: true,
          dropMl: DROP_ML,
          drop: MAU_GIOT.nh3,
          label: 'Nhỏ 1 giọt NH₃ vào ống CuSO₄',
          due: (B) => !!B.st.doanSh && !B.data.tanHet && !B.data.khoaSh,
          guard: (B) => (B.data.khoaSh ? CHUA_DUNG_SH : null),
          during: (B) => nhoDanNh3(B, 1),
          apply: (B) => xongDotNh3(B, 1, true),
        },
      ],
      rinse: RINSE,
      cols: ['Lần nhỏ', 'Tổng giọt', 'Hiện tượng', 'Dự đoán'],
      chem: {
        speed: 1,
        marks(B) {
          const A = B.data.anim;
          return A && A.mark ? [{ tag: 'tCu', ring: 'tCu', at: A.dur * 0.85, say: A.say }] : [];
        },
        show(B) {
          B.tag('tCu', chipOng(B));
        },
        frame(B, t) {
          const A = B.data.anim;
          if (!A) return { done: true, end: true };
          const p = clamp(t / A.dur);
          if (p < 1) {
            this.show(B);
            return { done: false };
          }
          if (A.say && !A.mark) B.say(A.say);
          B.data.anim = null;
          this.show(B);
          return { done: true, end: true };
        },
        read(B) {
          const step = B.opts.step ?? 1;
          const st = B.data.st || nhoNH3(luongCu(nongDoCuaBan(B)), 0);
          const baO = [
            ['Cu²⁺ tự do', `${st.pctTuDo}%`],
            ['trong Cu(OH)₂', `${st.pctKetTua}%`],
            ['trong phức NH₃', `${st.pctPhuc}%`],
          ];
          if (step === 2) {
            return {
              label: 'Tổng giọt HCl đặc đã nhỏ',
              big: String(st.tongGiotHcl || 0),
              unit: 'giọt',
              cells: [...baO, ['[Cl⁻] (M)', `${fmt(st.clM || 0, 2)} M`]],
            };
          }
          return {
            label: 'Tổng giọt NH₃ đã nhỏ',
            big: String(st.tongGiot || 0),
            unit: 'giọt',
            cells: baO,
          };
        },
      },
    },
  ],
};
