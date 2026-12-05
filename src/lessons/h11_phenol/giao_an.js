// GIÁO ÁN bài CHEM11-42 · Phenol: phản ứng thế ở vòng benzene (Hoá 11 · Chương 5 · Bài 21).
// Tệp này chỉ khai vai trò dụng cụ, các việc trên hai bàn và lộ trình MIX; một giáo án chạy chung cho cả 2D và 3D.
// Mọi con số hoá học và sắc độ lấy từ model.js; dữ kiện và nguồn ghi ở facts.md cùng thư mục.
import { fmt } from '../../shell/shell.js';
import { KE, SINK, WASH, WASTE, rinse, giaOng, hole } from '../../kit/khuon_ban.js';
import {
  V_MAU_ML, C_PHENOL, C_BR2, DROP_ML, TI_LE_BR2, M_KET_TUA, N_PHENOL, N_BR2_GIOT, N_BR2_TOI_DA, GIOT_VUA_DU,
  MAU_BR2, MAU_KET_TUA, MAU_NITRO, DO_DUC_NITRO, DO_NHAM_KET_TUA, DO_NHAM_TRONG,
  GIOT_BUOC_2, GIOT_BUOC_4, WASTE_ML,
  THOI_GIAN_CHAY, MOC_XONG, THOI_GIAN_XEM, MOC_XEM, GIU_CAN_CANH,
  GIOI_HAN_DONG, THOI_GIAN_TOAST, CHU_KY_DOC,
  molPhenolTuV, giotVuaDu, xao, nho, datDich, duBr2, sacDoOng, hienTuongOng, chipOngBr,
} from './model.js';

export {
  V_MAU_ML, C_PHENOL, C_BR2, DROP_ML, TI_LE_BR2, M_KET_TUA, N_PHENOL, N_BR2_GIOT, N_BR2_TOI_DA, GIOT_VUA_DU,
  GIOT_BUOC_2, GIOT_BUOC_4,
  GIOI_HAN_DONG, THOI_GIAN_TOAST, CHU_KY_DOC,
  molPhenolTuV, giotVuaDu, xao, nho, datDich, duBr2, hienTuongOng, chipOngBr,
};

let SEQ = 0;
const nextSeq = () => ++SEQ;

const RINSE = rinse(WASTE_ML);
const vOngBr = (B) => (B && B.opts && B.opts.step === 3 ? xao(B.opts.seed) : V_MAU_ML);

const LOI_NITRO = 'Ba nhóm –NO₂ thế vào vị trí 2, 4, 6 của vòng phenol, cho sản phẩm màu vàng. Phần này chỉ xem: sản phẩm khi khô dễ nổ, không làm ở trường.';

function apMauOngBr(B, id, soGiotThuc) {
  const v = B.vessel[id];
  if (!v) return;
  const molPhenol = id === 'tPh' ? molPhenolTuV(vOngBr(B)) : 0;
  const s = sacDoOng(soGiotThuc, molPhenol);
  if (s.kMau <= 0 && s.kKetTua <= 0) {
    v.clear();
    return;
  }
  v.tint(s.mau, s.kMau, { opacity: s.doDuc, rough: id === 'tPh' && s.mau === MAU_KET_TUA ? DO_NHAM_KET_TUA : DO_NHAM_TRONG });
  v.ppt(s.kKetTua, MAU_KET_TUA);
}

function trongKhiNho(B, _o, k) {
  const id = this.into[0];
  const cu = B.data.tongGiot || 0;
  const them = B.level.giot;
  apMauOngBr(B, id, cu + k * them);
}

function xongMotDotNho(B) {
  const cu = B.data.tongGiot || 0;
  const them = B.level.giot;
  const tong = cu + them;
  const vMl = vOngBr(B);
  const molPh = molPhenolTuV(vMl);
  B.data.tongGiot = tong;
  B.data.vPhenol = vMl;
  apMauOngBr(B, 'tPh', tong);
  if (B.opts.step !== 3) apMauOngBr(B, 'tW', tong);
  const kqPh = nho(tong, molPh);
  const kqW = nho(tong, 0);
  B.data.last = {
    n: nextSeq(),
    step: B.opts.step,
    vMl,
    them,
    tongGiot: tong,
    kqPh,
    kqW,
  };
  if (B.opts.step === 3 && duBr2(tong, vMl)) {
    B.say(`${tong} giọt: đã dư Br₂, dung dịch giữ màu vàng cam. Bấm Làm lại để thử lại.`);
  }
}

export const meta = {
  id: 'h11_phenol',
  grade: 'Hoá 11',
  book: {
    code: 'CHEM11-42',
    series: 'Kết nối tri thức',
    chapter: 5,
    chapterTitle: 'Dẫn xuất halogen – alcohol – phenol',
    lesson: 21,
    lessonTitle: 'Phenol',
    pages: '131–132',
  },
  title: 'Phenol: vòng benzene dễ bị thế',
  equation: 'C₆H₅OH + 3Br₂ → C₆H₂Br₃OH↓ + 3HBr',
  layout: 'full',
  chain: [
    ['Nước Br₂', 'mất màu ngay, kết tủa trắng'],
    ['Nitro hoá', 'sản phẩm vàng'],
    ['Vì sao', 'nhóm –OH hoạt hoá vị trí 2, 4, 6'],
    ['Sát hạch', 'vừa đủ Br₂'],
  ],
  mainQuestion: 'Phenol và benzene đều có vòng benzene. Vì sao vòng của phenol bị thế dễ hơn hẳn?',
  disclaimer: 'Bản dựng thử, chưa có giáo viên duyệt. Thí nghiệm theo bài 21 Hoá 11 Kết nối tri thức (lấy qua mô tả của dự án, chưa đối chiếu sách in). Nồng độ và thể tích do bài tự đặt. Nitro hoá chỉ minh hoạ màu sản phẩm, không có quy trình.',
};

export const steps = [
  {
    short: 'Xem cả phòng',
    bench: null,
    link: [0, 1, 2, 3],
    q: 'Benzene cần xúc tác mới phản ứng với Br₂. Phenol thì sao?',
    todo: 'Kéo để xoay nhìn quanh phòng, hoặc chạm một bàn để tới gần.',
    goal: 'Xoay nhìn quanh phòng, hoặc chạm một bàn để tới gần.',
  },
  {
    short: 'Nước Br₂',
    bench: 'br',
    link: 0,
    q: 'Nhỏ nước Br₂ vào phenol ở nhiệt độ thường, màu cam có còn không?',
    todo: 'Chọn số giọt, nhỏ vào ống phenol và ống nước cất. Nhỏ thêm tới khi ống phenol giữ được màu.',
    goal: 'Nhỏ nước Br₂ vào hai ống tới khi ống phenol giữ được màu.',
  },
  {
    short: 'Nitro hoá',
    bench: 'nitro',
    link: 1,
    q: 'Thế nhóm –NO₂ vào vòng phenol thì sản phẩm trông thế nào?',
    todo: 'Chạm ống sản phẩm để so màu với ống phenol.',
    goal: 'Chạm ống sản phẩm nitro hoá để so màu với ống phenol.',
  },
  {
    short: 'Sát hạch',
    bench: 'br',
    link: [0, 2, 3],
    q: 'Nhỏ Br₂ vừa đủ để phenol trong ống phản ứng hết, không dư.',
    todo: 'Nhỏ từng ít một, dừng ngay khi màu cam bắt đầu giữ lại.',
    goal: 'Nhỏ Br₂ vừa đủ hết phenol (tổng giọt vừa chạm ngưỡng hết).',
  },
];

export const MIX = {
  parts: [
    {
      name: 'Đặt vấn đề',
      sub: 'So phenol với benzene',
      scenes: [{ n: 'Khám phá phòng thí nghiệm', steps: [0] }],
    },
    {
      name: 'Tiến hành thí nghiệm',
      sub: 'Hai phản ứng thế ở vòng phenol',
      kind: 'rieng',
      scenes: [
        { n: 'Phenol với nước Br₂', sub: 'Nhỏ giọt, so với nước cất', steps: [1], cot: ['ong', 'giot', 'hienTuong'] },
        { n: 'Nitro hoá (chỉ xem)', sub: 'So màu sản phẩm với phenol', steps: [2] },
      ],
      sum: 'Phenol làm mất màu nước Br₂ ngay và cho kết tủa trắng; thế nhóm –NO₂ cho sản phẩm vàng.',
    },
    {
      name: 'Giải thích',
      sub: 'Ảnh hưởng của nhóm –OH lên vòng benzene',
      scenes: [
        {
          n: 'Nhóm –OH hoạt hoá vòng',
          id: 'vi-sao',
          giai: {
            buoc: 1,
            q: 'Vì sao vòng của phenol dễ bị thế hơn vòng của benzene?',
            doc: [
              'Nhóm –OH đẩy electron vào vòng benzene, nhất là ở vị trí 2, 4, 6. Các vị trí này dễ bị Br hay –NO₂ thế vào, ngay ở điều kiện mà benzene không phản ứng.',
              'Mỗi phân tử phenol nhận 3 nguyên tử Br ở ba vị trí đó, nên phản ứng với 3 phân tử Br₂.',
            ],
            luu: 'Xem lại số giọt đã nhỏ ở tab Số liệu.',
          },
        },
      ],
      sum: 'Nhóm –OH làm vòng benzene dễ bị thế ở vị trí 2, 4, 6.',
    },
    {
      name: 'Vận dụng',
      sub: 'Canh lượng thuốc thử theo tỉ lệ 1 : 3',
      scenes: [
        { n: 'Vừa đủ Br₂', sub: 'Dừng đúng lúc phenol vừa hết', steps: [3], cot: ['ong', 'giot', 'hienTuong'] },
      ],
      sum: 'Biết tỉ lệ 1 : 3 thì tính được lượng Br₂ vừa đủ.',
    },
  ],
  tongKet: 'Nhóm –OH làm vòng benzene của phenol dễ bị thế ở ba vị trí 2, 4, 6: phenol phản ứng ngay với nước Br₂ cho kết tủa trắng, và nitro hoá cho sản phẩm màu vàng.',
};

export const lab = {
  mode3d: {
    room: { photo: './assets/env_v3/', top: 0x1b1e21, dim: 0.72 },
    props: [
      { kind: 'stool', at: [-2.4, 5.4], opts: { color: 0x4b5563 } },
      { kind: 'stool', at: [2.5, 5.0], opts: { color: 0x4b5563 } },
      { kind: 'coatstand', at: [-22.0, -17.6], ry: 0.5 },
      { kind: 'trolley', at: [18.6, -17.2], ry: -0.2 },
    ],
    overview: { target: [0, 2.4, -1.2], w: 25.0, h: 17.5, el: 22, az: 0, fov: 40, maxDist: 80, cy: 0.5 },
  },
  benches: [
    // ---------- Bàn 1 · Nước Br₂: phenol + nước Br₂ so với nước cất ----------
    {
      id: 'br',
      name: 'Bàn 1 · Nước Br₂',
      short: 'Nước Br₂',
      color: '#087b91',
      at: [-6.6, -1.2],
      prefill: true,
      ref: { giot: GIOT_BUOC_2[1] },
      closeup: true,
      closeupHold: GIU_CAN_CANH,
      eq: 'C₆H₅OH + 3Br₂ → C₆H₂Br₃OH↓ + 3HBr',
      cond: (B) => (B && B.opts && B.opts.step === 3
        ? `C₆H₅OH ${fmt(C_PHENOL, 2)} M · ${fmt(vOngBr(B), 1)} mL · nhỏ cộng dồn Br₂ ${fmt(C_BR2, 2)} M`
        : `${V_MAU_ML} mL phenol ${fmt(C_PHENOL, 2)} M và ${V_MAU_ML} mL nước cất · cùng số giọt Br₂ ${fmt(C_BR2, 2)} M`),
      text: 'Trên giá có ống phenol không màu và ống nước cất để so màu. Nhỏ cùng số giọt nước Br₂ vào các ống, quan sát hiện tượng mất màu và kết tủa trắng.',
      text4: (B) => `Trên giá có ống C₆H₅OH ${fmt(C_PHENOL, 2)} M · ${fmt(vOngBr(B), 1)} mL. Nhỏ cộng dồn từng đợt nước Br₂ ${fmt(C_BR2, 2)} M để dừng đúng lúc C₆H₅OH vừa phản ứng hết.`,
      note: 'Phenol và Br₂ rất độc, gây bỏng: ngoài thật chỉ làm trong tủ hút, đeo găng và kính.',
      view: { target: [0.1, 1.05, 0.25], w: 8.2, h: 2.8, el: 25, az: -4 },
      items: [
        KE,
        giaOng('ong'),
        { id: 'tPh', kind: 'tube', at: hole(0, 2), tag: chipOngBr(0, true), role: `ống đựng dung dịch C₆H₅OH ${fmt(C_PHENOL, 2)} M`, lop: 'giua', tram: 'ong' },
        { id: 'tW', kind: 'tube', at: hole(0, 4), tag: chipOngBr(0, false), role: `ống đựng ${V_MAU_ML} mL nước cất nhận cùng số giọt Br₂ để so màu`, lop: 'giua', tram: 'ong', show: (B) => B.opts.step !== 3 },
        { id: 'br2', kind: 'dropper', at: [1.7, -0.85], opts: { title: 'Br₂', name: 'Nước bromine', pip: true }, tag: `Nước Br₂ ${fmt(C_BR2, 2)} M`, role: `lọ nước Br₂ ${fmt(C_BR2, 2)} M có ống hút để nhỏ từng giọt`, lop: 'sau', tram: 'thu' },
        SINK, WASH, WASTE,
      ],
      init(B) {
        Object.assign(B.data, { tongGiot: 0, vPhenol: vOngBr(B), last: null });
        B.vessel.tPh.clear();
        if (B.vessel.tW) B.vessel.tW.clear();
      },
      steps: [
        {
          id: 'giot2',
          role: 'choose',
          var: 'giot',
          repeat: true,
          label: 'Số giọt Br₂ mỗi lần nhỏ',
          verb: 'none',
          options: GIOT_BUOC_2.map((v) => ({ v, label: `${v} giọt` })),
        },
        {
          id: 'nho2',
          role: 'start',
          repeat: true,
          label: 'Nhỏ Br₂ vào các ống',
          verb: 'drip',
          item: 'br2',
          into: ['tPh', 'tW'],
          count: (B) => B.level.giot,
          drop: MAU_BR2,
          during: trongKhiNho,
          due: (B) => !!B.st.giot2 && nho(B.data.tongGiot || 0, N_PHENOL).conBr2 <= 0,
          apply: xongMotDotNho,
        },
        {
          id: 'giot4',
          role: 'choose',
          var: 'giot',
          repeat: true,
          off: true,
          label: 'Số giọt Br₂ mỗi lần nhỏ',
          verb: 'none',
          options: GIOT_BUOC_4.map((v) => ({ v, label: `${v} giọt` })),
        },
        {
          id: 'nho4',
          role: 'start',
          repeat: true,
          off: true,
          label: 'Nhỏ Br₂ vào ống C₆H₅OH',
          verb: 'drip',
          item: 'br2',
          into: ['tPh'],
          count: (B) => B.level.giot,
          drop: MAU_BR2,
          during: trongKhiNho,
          due: (B) => !!B.st.giot4 && (B.data.tongGiot || 0) < giotVuaDu(vOngBr(B)),
          guard(B) {
            if (duBr2(B.data.tongGiot || 0, vOngBr(B))) {
              return 'Ống đã dư Br₂: bấm Làm lại để rửa ống rồi thử lại.';
            }
            return null;
          },
          apply: xongMotDotNho,
        },
      ],
      rinse: RINSE,
      cols: ['Ống', 'Tổng giọt', 'Hiện tượng'],
      chem: {
        speed: 1,
        marks(B) {
          const g = B.data.tongGiot || 0;
          const vMl = vOngBr(B);
          const kqPh = nho(g, molPhenolTuV(vMl));
          if (B.opts.step === 3) {
            return datDich(g, vMl)
              ? [{ tag: 'tPh', ring: 'tPh', at: MOC_XONG, say: `ĐẠT: ${g} giọt Br₂ vừa đủ để ${fmt(vMl, 1)} mL C₆H₅OH phản ứng hết.` }]
              : [];
          }
          return kqPh.conBr2 > 0
            ? [{ tag: 'tPh', ring: 'tPh', at: MOC_XONG, say: `Tổng ${g} giọt: phenol đã phản ứng hết, dung dịch bắt đầu giữ màu vàng cam.` }]
            : [];
        },
        show(B) {
          const g = B.data.tongGiot || 0;
          const laBuoc4 = B.opts.step === 3;
          const vMl = vOngBr(B);
          if (!B.seq.busy() && !B.rinsing) {
            apMauOngBr(B, 'tPh', g);
            if (!laBuoc4) apMauOngBr(B, 'tW', g);
          }
          B.tag('tPh', chipOngBr(g, true, laBuoc4 ? vMl : null));
          if (!laBuoc4) B.tag('tW', chipOngBr(g, false));
        },
        frame(B, t) {
          this.show(B);
          if (t >= THOI_GIAN_CHAY) return { done: true, end: true };
          return { done: false };
        },
        read(B) {
          const g = B.data.tongGiot || 0;
          const vMl = vOngBr(B);
          const molPh = molPhenolTuV(vMl);
          const kq = nho(g, molPh);
          if (B.opts.step === 3) {
            const tt = g === 0 ? 'chưa nhỏ' : datDich(g, vMl) ? 'vừa đủ (ĐẠT)' : duBr2(g, vMl) ? 'dư Br₂ · Làm lại' : 'C₆H₅OH chưa hết';
            return {
              label: 'Tổng giọt Br₂ đã nhỏ vào ống C₆H₅OH',
              big: String(g),
              unit: 'giọt',
              cells: [
                ['Mẫu C₆H₅OH', `${fmt(C_PHENOL, 2)} M · ${fmt(vMl, 1)} mL`],
                ['Hiện tượng', hienTuongOng(g, molPh)],
                ['Mục tiêu', tt],
              ],
            };
          }
          return {
            label: 'Tổng giọt Br₂ đã nhỏ vào mỗi ống',
            big: String(g),
            unit: 'giọt',
            cells: [
              ['Ống C₆H₅OH', hienTuongOng(g, N_PHENOL)],
              ['Ống nước cất', hienTuongOng(g, 0)],
              ['Kết tủa C₆H₂Br₃OH', `${fmt(kq.mKetTuaMg, 2)} mg`],
            ],
          };
        },
      },
    },

    // ---------- Bàn 2 · Nitro hoá: chỉ xem và so màu sản phẩm ----------
    {
      id: 'nitro',
      name: 'Bàn 2 · Nitro hoá',
      short: 'Nitro hoá',
      color: '#b45309',
      at: [6.6, -1.2],
      prefill: true,
      closeup: true,
      closeupHold: GIU_CAN_CANH,
      eq: 'C₆H₅OH + 3HNO₃ → C₆H₂(NO₂)₃OH + 3H₂O (xúc tác H₂SO₄ đặc)',
      cond: 'chỉ minh hoạ màu sản phẩm · không có quy trình trên bàn',
      text: 'Hai ống làm sẵn đặt trên giá: ống phenol không màu và ống sản phẩm nitro hoá màu vàng để đối chiếu.',
      note: 'Sản phẩm nitro hoá phenol khi khô dễ nổ: chỉ quan sát màu minh hoạ, không làm ở trường.',
      view: { target: [0.1, 1.05, 0.25], w: 8.0, h: 2.8, el: 25, az: 4 },
      items: [
        giaOng('ong'),
        { id: 'tPh', kind: 'tube', at: hole(0, 1), tag: 'C₆H₅OH · không màu', role: 'ống phenol không màu để đối chiếu', lop: 'giua', tram: 'ong' },
        { id: 'tN', kind: 'tube', at: hole(0, 3), tag: 'Sản phẩm nitro hoá · vàng (minh hoạ)', role: 'ống mẫu sản phẩm nitro hoá làm sẵn; chạm để so màu với phenol', lop: 'giua', tram: 'ong' },
        SINK, WASH, WASTE,
      ],
      init(B) {
        Object.assign(B.data, { seen: false, n: 0 });
        B.vessel.tPh.clear();
        B.vessel.tN.look(MAU_NITRO, DO_DUC_NITRO);
      },
      steps: [
        {
          id: 'so',
          role: 'start',
          repeat: true,
          label: 'So màu sản phẩm với phenol',
          verb: 'none',
          item: 'tN',
          due: (B) => !B.data.seen,
          apply(B) {
            B.data.seen = true;
            B.data.n = nextSeq();
            B.say(LOI_NITRO);
          },
        },
      ],
      chem: {
        speed: 1,
        marks(B) {
          return B.data.seen ? [{ tag: 'tN', ring: 'tN', at: MOC_XEM }] : [];
        },
        show(B) {
          if (!B.rinsing) {
            B.vessel.tPh.clear();
            B.vessel.tN.look(MAU_NITRO, DO_DUC_NITRO);
          }
          B.tag('tPh', 'C₆H₅OH · không màu');
          B.tag('tN', B.data.seen ? 'C₆H₂(NO₂)₃OH · vàng (minh hoạ)' : 'Sản phẩm nitro hoá · vàng (minh hoạ)');
        },
        frame(B, t) {
          this.show(B);
          if (t >= THOI_GIAN_XEM) return { done: true, end: true };
          return { done: false };
        },
        read(B) {
          return {
            label: 'So màu sản phẩm nitro hoá với phenol',
            big: B.data.seen ? 'màu vàng' : 'chưa so',
            unit: B.data.seen ? 'C₆H₂(NO₂)₃OH' : '',
            cells: [
              ['Ống C₆H₅OH', 'không màu'],
              ['Sản phẩm nitro hoá', 'vàng (minh hoạ)'],
              ['An toàn', 'chỉ xem, không đun'],
            ],
          };
        },
      },
    },
  ],
};
