/* GIÁO ÁN bài CHEM11-27 · Alkane: C₆H₁₄ với nước Br₂ và dung dịch KMnO₄ (Hoá 11 · Chương 4 · Bài 15).
   Một giáo án dùng chung cho cả 2D (flat/labset2d.js) và 3D (kit/labset.js).
   Mọi con số và kết quả hoá học lấy từ model.js; dữ kiện và nguồn ghi ở facts.md. */

import { fmt } from '../../shell/shell.js';
import {
  KE, SINK, WASH, WASTE, rinse, giaOng, hole,
} from '../../kit/khuon_ban.js';
import {
  V_MAU, DROP_ML, FILL_BATH, WASTE_ML,
  C_BR2_GOC, GIOT_BR2_BUOC2, DS_GIOT_SAT_HACH,
  C_KMNO4_GOC, GIOT_KMNO4,
  NHIET_THUONG, DS_NHIET_BUOC2, DS_NHIET_BUOC4, MAC_DINH_BR,
  SPEED_BR, THOI_GIAN_KMNO4, THOI_LUONG_LAC, DICH_SAT_HACH, GIU_CAN_CANH, MAU, DO_DUC,
  phaMau, sacBr2, sacKMnO4, thoiGianMatMau, cuaSoBr2, trangThaiBr2, datDich, thuKMnO4,
} from './model.js';

export {
  V_MAU, DROP_ML, C_BR2_GOC, GIOT_BR2_BUOC2, DS_GIOT_SAT_HACH,
  C_KMNO4_GOC, GIOT_KMNO4, NHIET_THUONG, DS_NHIET_BUOC2, DS_NHIET_BUOC4,
  MAC_DINH_BR, THOI_GIAN_KMNO4, DICH_SAT_HACH,
  thoiGianMatMau, cuaSoBr2, trangThaiBr2, datDich, thuKMnO4,
};

const clamp = (x) => Math.min(1, Math.max(0, x));
const soPhay = (x, d = 2) => fmt(x, d);

/* Đổi số trên đồng hồ tối đa khoảng 5 lần mỗi giây để số không nháy, khung cuối chốt đúng số */
const setT = (B, t, last = false) => {
  const now = performance.now();
  if (!last && B._tAt && now - B._tAt < 180) return;
  B._tAt = now;
  B.clock(t);
};

/* Áp trạng thái hai lớp (mL, lớp dưới, lớp trên) lên một ống nghiệm trên bàn br */
function veOngBr2(v, st) {
  if (!v) return;
  v.mL(st.vTong);
  if (!st.daLac) {
    v.look(MAU.br2, DO_DUC.br2Goc);
    v.layer(st.tyLeTren, MAU.trong, DO_DUC.trong);
    return;
  }
  const mauTren = sacBr2(st.doDamTren);
  v.look(MAU.trong, DO_DUC.trong);
  v.layer(st.tyLeTren, mauTren.hex, mauTren.opacity);
}

/* Áp trạng thái lên ống tHex hoặc tW trên bàn kmno4 */
function veOngKMnO4(v, kq) {
  if (!v) return;
  v.mL(kq.vTong);
  if (kq.tachLop) {
    v.look(kq.hexDuoi, DO_DUC.kmno4Goc);
    v.layer(kq.tyLeTren, kq.hexTren, DO_DUC.trong);
  } else {
    v.layer(0);
    v.look(kq.hex, kq.opacity);
  }
}

export const COLS_BUOC = {
  1: ['Nhiệt độ', 'Ống thí nghiệm', `Đối chứng ${NHIET_THUONG} °C`, 'Kết quả'],
  2: ['Ống', 'Thuốc thử', 'Hiện tượng', 'Kết luận'],
  3: ['Giọt Br₂', 'Nhiệt độ', 'Mất màu sau', `Đích ${fmt(DICH_SAT_HACH.min, 0)}–${fmt(DICH_SAT_HACH.max, 0)} s`],
};

export const VIEC_BR = {
  buoc2: ['drip2', 'shake2', 'temp2', 'go2'],
  buoc4: ['giot4', 'drip4', 'shake4', 'temp4', 'go4'],
};

export const meta = {
  id: 'h11_alkane',
  grade: 'Hoá 11',
  layout: 'full',
  book: {
    code: 'CHEM11-27',
    series: 'Kết nối tri thức',
    chapter: 4,
    chapterTitle: 'Hydrocarbon',
    lesson: 15,
    lessonTitle: 'Alkane',
    pages: '86–88',
  },
  title: 'Alkane: vì sao C₆H₁₄ trơ ở điều kiện thường?',
  equation: 'C₆H₁₄ + Br₂ → C₆H₁₃Br + HBr (nước ấm hoặc ánh sáng)',
  mainQuestion: 'Ở nhiệt độ thường, C₆H₁₄ có làm mất màu nước Br₂ và dung dịch KMnO₄ không? Cần điều kiện gì để C₆H₁₄ phản ứng?',
  chain: [
    ['Nước Br₂', '25 °C giữ màu, nước ấm nhạt màu'],
    ['Dung dịch KMnO₄', 'màu tím không mất'],
    ['Vì sao', 'liên kết σ C–C, C–H bền'],
    ['Sát hạch', 'chọn lượng và nhiệt độ'],
  ],
  disclaimer: 'Bản dựng thử, chưa có giáo viên duyệt. Thí nghiệm theo bài 15 Hoá 11 Kết nối tri thức (lấy qua mô tả dự án, chưa đối chiếu sách in). Nồng độ, số giọt và thời gian nhạt màu do bài tự đặt để quan sát trên bàn.',
};

export const steps = [
  {
    short: 'Xem cả phòng',
    bench: null,
    link: [0, 1, 2, 3],
    q: 'Trong xưởng chế biến đậu nành và cám gạo, người ta dùng C₆H₁₄ để chiết dầu ra mà C₆H₁₄ không phản ứng với dầu. Vì sao các alkane lại kém hoạt động như vậy?',
    todo: 'Kéo để xoay nhìn quanh phòng, hoặc chạm vào một bàn để tới gần.',
    goal: 'Xoay nhìn quanh phòng, hoặc chạm vào một bàn để tới gần.',
  },
  {
    short: 'Nước Br₂',
    bench: 'br',
    link: 0,
    q: 'Nhỏ nước Br₂ vào hai ống C₆H₁₄, lắc đều rồi chỉ ngâm một ống vào nước ấm, lớp màu cam ở ống nào nhạt đi?',
    todo: 'Nhỏ 4 giọt nước Br₂ vào hai ống, lắc đều, chọn nhiệt độ cốc nước (40 °C hoặc 50 °C) rồi chạm cốc để ngâm ống thí nghiệm. Rửa ống và thử đủ cả hai mức 40 °C và 50 °C.',
    goal: 'Thử đủ hai mức nước ấm 40 °C và 50 °C để so với ống đối chứng 25 °C.',
  },
  {
    short: 'Dung dịch KMnO₄',
    bench: 'kmno4',
    link: 1,
    q: 'Dung dịch KMnO₄ oxi hoá được nhiều chất hữu cơ. C₆H₁₄ có làm mất màu tím của KMnO₄ không?',
    todo: 'Nhỏ 5 giọt dung dịch KMnO₄ vào ống C₆H₁₄ và ống H₂O, lắc đều hai ống rồi quan sát các lớp chất lỏng.',
    goal: 'Nhỏ KMnO₄ vào hai ống, lắc đều và quan sát màu từng lớp.',
  },
  {
    short: 'Sát hạch',
    bench: 'br',
    link: 3,
    q: 'Chọn số giọt nước Br₂ và nhiệt độ cốc nước để ống C₆H₁₄ mất màu cam trong khoảng 14 đến 16 giây.',
    todo: 'Chọn số giọt Br₂, nhỏ vào ống, lắc đều, chọn nhiệt độ rồi ngâm ống vào cốc. Chưa trúng khoảng 14–16 giây thì rửa ống và thử lại.',
    goal: 'Chọn số giọt Br₂ và nhiệt độ cốc nước để mất màu cam trong 14–16 giây.',
  },
];

export const MIX = {
  tu: [
    [
      'Liên kết σ (sigma)',
      'Liên kết đơn bền vững dọc theo trục nối hai nguyên tử; trong phân tử alkane chỉ có các liên kết đơn C–C và C–H hầu như không phân cực.',
    ],
    [
      'Phản ứng thế của alkane',
      'Phân tử halogen (như Br₂) khi gặp điều kiện (nước ấm hoặc ánh sáng) tách ra và thay thế nguyên tử H gắn trên mạch carbon của alkane, tạo dẫn xuất halogen và HBr.',
    ],
  ],
  parts: [
    {
      name: 'Đặt vấn đề',
      sub: 'Vì sao alkane kém hoạt động?',
      scenes: [{ n: 'Khám phá phòng thí nghiệm', steps: [0] }],
    },
    {
      name: 'Tiến hành thí nghiệm',
      sub: 'Hai phép thử độc lập trên hai bàn',
      kind: 'rieng',
      scenes: [
        {
          n: 'C₆H₁₄ với nước Br₂',
          sub: 'Lắc ở 25 °C rồi ngâm nước ấm 40 °C, 50 °C',
          kq: 'nước ấm mất màu',
          steps: [1],
          cot: ['nhietDo', 'ongThiNghiem', 'doiChung', 'ketQua'],
        },
        {
          n: 'C₆H₁₄ với KMnO₄',
          sub: 'Lắc ở 25 °C, đối chiếu ống H₂O',
          kq: 'màu tím không mất',
          steps: [2],
          cot: ['ong', 'thuocThu', 'hienTuong', 'ketLuan'],
        },
      ],
      sum: 'Ở nhiệt độ thường C₆H₁₄ không làm mất màu nước Br₂ và dung dịch KMnO₄; khi ngâm nước ấm, C₆H₁₄ mới làm nhạt màu Br₂.',
    },
    {
      name: 'Giải thích',
      sub: 'Liên kết bền và vai trò của nhiệt, ánh sáng',
      scenes: [
        {
          n: 'Vì sao cần nước ấm hoặc ánh sáng',
          id: 'vi-sao',
          giai: {
            buoc: 1,
            q: 'Vì sao ở nhiệt độ thường C₆H₁₄ không phản ứng với Br₂ và KMnO₄, nhưng khi có điều kiện (nước ấm hoặc ánh sáng) lại làm nhạt màu Br₂?',
            doc: [
              'Phân tử C₆H₁₄ có mạch carbon gấp khúc chỉ gồm các liên kết đơn C–C và C–H bền, hầu như không phân cực. Vì vậy ở điều kiện thường, C₆H₁₄ không bị dung dịch KMnO₄ oxi hoá và cũng chưa phản ứng với nước Br₂.',
              'Khi có điều kiện (nước ấm hoặc ánh sáng), năng lượng cung cấp giúp cắt liên kết để nguyên tử Br thay thế nguyên tử H trên mạch C₆H₁₄, tạo C₆H₁₃Br và HBr nên màu cam của lớp C₆H₁₄ nhạt dần.',
            ],
            luu: 'Xem lại thời gian nhạt màu ở 40 °C và 50 °C trong tab Số liệu.',
          },
        },
      ],
      sum: 'Phân tử chỉ chứa liên kết σ C–C và C–H bền nên alkane kém hoạt động, cần điều kiện (nước ấm hoặc ánh sáng) mới tham gia phản ứng thế.',
    },
    {
      name: 'Vận dụng',
      sub: 'Chọn lượng Br₂ và nhiệt độ cốc nước',
      scenes: [
        {
          n: 'Sát hạch: chọn điều kiện mất màu',
          sub: 'Mất màu cam trong 14–16 giây',
          kq: 'đạt 14–16 s',
          steps: [3],
          cot: ['giotBr2', 'nhietDo', 'matMauSau', 'dich'],
        },
      ],
      sum: 'C₆H₁₄ chỉ làm mất màu Br₂ khi được cấp nhiệt, và thời gian mất màu trong mô hình của bài phụ thuộc vào cả lượng Br₂ lẫn nhiệt độ cốc nước.',
    },
  ],
  tongKet: 'Alkane như C₆H₁₄ kém hoạt động hoá học ở điều kiện thường vì chỉ có các liên kết đơn C–C và C–H bền: không làm mất màu dung dịch KMnO₄ và chỉ tham gia phản ứng thế với Br₂ khi có điều kiện (nước ấm hoặc ánh sáng).',
};

const RINSE = rinse(WASTE_ML);

export const lab = {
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
    /* ---------- Bàn 1 · Nước Br₂: C₆H₁₄ với nước Br₂ ở 25 °C và khi ngâm nước ấm ---------- */
    {
      id: 'br',
      name: 'Bàn 1 · Nước Br₂',
      short: 'Nước Br₂',
      color: MAU.banBr,
      at: [-9.0, -5.9],
      ref: { ...MAC_DINH_BR },
      prefill: true,
      closeup: true,
      closeupHold: GIU_CAN_CANH,
      eq: 'C₆H₁₄ + Br₂ → C₆H₁₃Br + HBr (nước ấm hoặc ánh sáng)',
      cond: (B) => (B.opts.exam
        ? `${fmt(V_MAU, 0)} mL C₆H₁₄ · chọn giọt Br₂ ${soPhay(C_BR2_GOC)} M và nhiệt độ cốc · đích mất màu ${fmt(DICH_SAT_HACH.min, 0)}–${fmt(DICH_SAT_HACH.max, 0)} s`
        : `mỗi ống ${fmt(V_MAU, 0)} mL C₆H₁₄ · ${GIOT_BR2_BUOC2} giọt nước Br₂ ${soPhay(C_BR2_GOC)} M · đã lắc đều · chỉ khác nhiệt độ`),
      text: 'Hai ống nghiệm có sẵn 1 mL C₆H₁₄. Nhỏ nước Br₂ vào ống, lắc đều cho hai lớp tiếp xúc, rồi ngâm ống thí nghiệm vào cốc nước để so với ống đối chứng giữ ở 25 °C.',
      note: 'Nước Br₂ độc và gây bỏng, C₆H₁₄ rất dễ cháy: ngoài thật chỉ làm trong tủ hút, đeo găng và kính, để xa nguồn lửa (dùng cốc nước ấm, không đun bằng đèn cồn).',
      view: { target: [0, 1.05, 0.25], w: 8.0, h: 2.8, el: 25, az: -4 },
      items: [
        KE,
        giaOng('ong'),
        {
          id: 'tRef',
          kind: 'tube',
          at: hole(0, 1),
          tag: `Đối chứng · C₆H₁₄ ${fmt(V_MAU, 0)} mL · ${NHIET_THUONG} °C`,
          lop: 'giua',
          tram: 'ong',
          show: (B) => !B.opts.exam,
        },
        {
          id: 'tExp',
          kind: 'tube',
          at: hole(0, 3),
          tag: `Thí nghiệm · C₆H₁₄ ${fmt(V_MAU, 0)} mL`,
          lop: 'giua',
          tram: 'ong',
        },
        {
          id: 'br2',
          kind: 'dropper',
          at: [1.5, -0.85],
          opts: { title: 'Br₂', sub: `${soPhay(C_BR2_GOC)} M`, name: 'Bromine water', pip: true },
          tag: `Nước Br₂ ${soPhay(C_BR2_GOC)} M`,
          lop: 'sau',
          tram: 'thu',
        },
        {
          id: 'bath',
          kind: 'beaker',
          at: [-0.8, 1.2],
          opts: { khoi: true, fill: FILL_BATH },
          tag: `H₂O · ${MAC_DINH_BR.temp} °C`,
          lop: 'truoc',
        },
        {
          id: 'timer',
          kind: 'timer',
          at: [0.3, 1.2],
          tag: 'Đồng hồ',
          say: 'Đồng hồ tự chạy khi bắt đầu ngâm ống vào cốc nước.',
          lop: 'truoc',
          tram: 'ong',
        },
        SINK, WASH, WASTE,
      ],
      init(B) {
        B.data = { dripFill: {}, daNho: {}, daLac: false, lastKey: null };
        ['tRef', 'tExp'].forEach((tid) => {
          const v = B.vessel[tid];
          v.mL(V_MAU + GIOT_BR2_BUOC2 * DROP_ML);
          const f4 = v.fill;
          v.mL(V_MAU);
          const f0 = v.fill;
          B.data.dripFill[tid] = [f0, Math.max(1e-6, f4 - f0)];
          v.layer(0);
          v.look(MAU.trong, DO_DUC.trong);
        });
      },
      steps: [
        /* ---------- Các việc của Bước 2 (mặc định mở) ---------- */
        {
          id: 'drip2',
          role: 'prepare',
          verb: 'drip',
          item: 'br2',
          into: ['tRef', 'tExp'],
          n: GIOT_BR2_BUOC2,
          drop: MAU.br2,
          label: `Nhỏ ${GIOT_BR2_BUOC2} giọt nước Br₂ vào hai ống C₆H₁₄`,
          during(B) {
            let doi = false;
            ['tRef', 'tExp'].forEach((tid) => {
              const v = B.vessel[tid];
              const [f0, df] = B.data.dripFill[tid];
              const p = clamp((v.fill - f0) / df);
              if (p > 0.01) {
                const vDuoi = p * GIOT_BR2_BUOC2 * DROP_ML;
                v.look(MAU.br2, DO_DUC.br2Goc);
                v.layer(V_MAU / (V_MAU + vDuoi), MAU.trong, DO_DUC.trong);
                if (p >= 0.99 && !B.data.daNho[tid]) {
                  B.data.daNho[tid] = true;
                  doi = true;
                }
              }
            });
            if (doi) B.d.chem.show(B);
          },
          apply(B) {
            const st0 = trangThaiBr2(GIOT_BR2_BUOC2, NHIET_THUONG, 0, false);
            ['tRef', 'tExp'].forEach((tid) => {
              veOngBr2(B.vessel[tid], st0);
              B.data.daNho[tid] = true;
            });
            B.say('Nước Br₂ nặng hơn và không trộn với C₆H₁₄ nên nằm ở lớp dưới màu vàng cam, lớp C₆H₁₄ không màu nổi phía trên.');
          },
        },
        {
          id: 'shake2',
          role: 'prepare',
          verb: 'shake',
          items: ['tRef', 'tExp'],
          vessels: ['tRef', 'tExp'],
          dur: THOI_LUONG_LAC,
          needs: ['drip2'],
          label: 'Lắc đều hai ống',
          during(B, _o, k) {
            const st = trangThaiBr2(GIOT_BR2_BUOC2, NHIET_THUONG, 0, true);
            const dich = sacBr2(st.doDamTren);
            ['tRef', 'tExp'].forEach((tid) => {
              const v = B.vessel[tid];
              v.look(phaMau(MAU.br2, MAU.trong, k), DO_DUC.br2Goc - (DO_DUC.br2Goc - DO_DUC.trong) * k);
              v.layer(st.tyLeTren, phaMau(MAU.trong, dich.hex, k), DO_DUC.trong + (dich.opacity - DO_DUC.trong) * k);
            });
          },
          apply(B) {
            B.data.daLac = true;
            const st = trangThaiBr2(GIOT_BR2_BUOC2, NHIET_THUONG, 0, true);
            ['tRef', 'tExp'].forEach((tid) => veOngBr2(B.vessel[tid], st));
            B.say('Sau khi lắc ở 25 °C: Br₂ chuyển lên lớp C₆H₁₄ phía trên cho màu vàng cam, lớp nước dưới gần không màu.');
          },
        },
        {
          id: 'temp2',
          role: 'choose',
          var: 'temp',
          verb: 'none',
          repeat: true,
          needs: ['shake2'],
          label: 'Chọn nhiệt độ cốc nước cho ống thí nghiệm',
          options: DS_NHIET_BUOC2.map((t) => ({ v: t, label: `${t} °C` })),
        },
        {
          id: 'go2',
          role: 'start',
          verb: 'dip',
          item: 'bath',
          vessels: ['tExp'],
          needs: ['shake2', 'temp2'],
          label: 'Ngâm ống thí nghiệm vào cốc nước (đồng hồ chạy)',
        },

        /* ---------- Các việc của Bước 4 Sát hạch (mặc định tắt, mở khi vào bước 4) ---------- */
        {
          id: 'giot4',
          role: 'choose',
          var: 'giot',
          verb: 'none',
          off: true,
          repeat: true,
          until: 'drip4',
          label: 'Chọn lượng nước Br₂ mỗi lượt',
          options: DS_GIOT_SAT_HACH.map((g) => ({ v: g, label: `${g} giọt` })),
        },
        {
          id: 'drip4',
          role: 'prepare',
          verb: 'drip',
          item: 'br2',
          into: ['tExp'],
          off: true,
          needs: ['giot4'],
          count: (B) => B.level.giot,
          drop: MAU.br2,
          label: 'Nhỏ nước Br₂ vào ống C₆H₁₄',
          during(B) {
            const v = B.vessel.tExp;
            const g = B.level.giot;
            const [f0, df4] = B.data.dripFill.tExp;
            const df = df4 * (g / GIOT_BR2_BUOC2);
            const p = clamp((v.fill - f0) / Math.max(1e-6, df));
            if (p > 0.01) {
              const vDuoi = p * g * DROP_ML;
              v.look(MAU.br2, DO_DUC.br2Goc);
              v.layer(V_MAU / (V_MAU + vDuoi), MAU.trong, DO_DUC.trong);
              if (p >= 0.99 && !B.data.daNho.tExp) {
                B.data.daNho.tExp = true;
                B.d.chem.show(B);
              }
            }
          },
          apply(B) {
            const st0 = trangThaiBr2(B.level.giot, NHIET_THUONG, 0, false);
            veOngBr2(B.vessel.tExp, st0);
            B.data.daNho.tExp = true;
          },
        },
        {
          id: 'shake4',
          role: 'prepare',
          verb: 'shake',
          items: ['tExp'],
          vessels: ['tExp'],
          dur: THOI_LUONG_LAC,
          off: true,
          needs: ['drip4'],
          label: 'Lắc đều ống C₆H₁₄',
          during(B, _o, k) {
            const st = trangThaiBr2(B.level.giot, NHIET_THUONG, 0, true);
            const dich = sacBr2(st.doDamTren);
            const v = B.vessel.tExp;
            v.look(phaMau(MAU.br2, MAU.trong, k), DO_DUC.br2Goc - (DO_DUC.br2Goc - DO_DUC.trong) * k);
            v.layer(st.tyLeTren, phaMau(MAU.trong, dich.hex, k), DO_DUC.trong + (dich.opacity - DO_DUC.trong) * k);
          },
          apply(B) {
            B.data.daLac = true;
            veOngBr2(B.vessel.tExp, trangThaiBr2(B.level.giot, NHIET_THUONG, 0, true));
          },
        },
        {
          id: 'temp4',
          role: 'choose',
          var: 'temp',
          verb: 'none',
          off: true,
          repeat: true,
          needs: ['shake4'],
          label: 'Chọn nhiệt độ cốc nước cho ống',
          options: DS_NHIET_BUOC4.map((t) => ({ v: t, label: `${t} °C` })),
        },
        {
          id: 'go4',
          role: 'start',
          verb: 'dip',
          item: 'bath',
          vessels: ['tExp'],
          off: true,
          needs: ['shake4', 'temp4'],
          label: 'Ngâm ống vào cốc nước (đồng hồ chạy)',
        },
      ],
      rinse: RINSE,
      cols: COLS_BUOC[1],
      chem: {
        speed: SPEED_BR,
        giotOf: (B) => (B.opts.exam ? B.level.giot : GIOT_BR2_BUOC2),
        window(B) {
          return cuaSoBr2(this.giotOf(B), B.level.temp);
        },
        marks(B) {
          const g = this.giotOf(B);
          const T = B.level.temp;
          const tm = thoiGianMatMau(g, T);
          const w = cuaSoBr2(g, T);
          if (B.opts.exam) {
            if (tm === null) {
              return [{
                tag: 'tExp',
                ring: 'tExp',
                at: w * 0.995,
                say: `Ở nhiệt độ thường (${NHIET_THUONG} °C), C₆H₁₄ không phản ứng với nước Br₂ nên lớp trên giữ nguyên màu cam. Bấm Làm lại để chỉnh số giọt hoặc nhiệt độ.`,
              }];
            }
            const ok = datDich(g, T);
            return [{
              tag: 'tExp',
              ring: 'tExp',
              at: tm * 0.995,
              say: ok
                ? `ĐẠT: lớp C₆H₁₄ mất hết màu cam sau ${fmt(tm, 1)} s (trong khoảng đích ${fmt(DICH_SAT_HACH.min, 0)}–${fmt(DICH_SAT_HACH.max, 0)} s).`
                : `Lớp C₆H₁₄ mất màu sau ${fmt(tm, 1)} s (ngoài khoảng đích ${fmt(DICH_SAT_HACH.min, 0)}–${fmt(DICH_SAT_HACH.max, 0)} s). Bấm Làm lại để chỉnh số giọt hoặc nhiệt độ.`,
            }];
          }
          return [
            {
              tag: 'tExp',
              ring: 'tExp',
              at: tm * 0.995,
              say: `Ống thí nghiệm (${T} °C) đã mất hết màu cam sau ${fmt(tm, 1)} s; ống đối chứng (${NHIET_THUONG} °C) vẫn giữ màu cam ở lớp trên.`,
            },
          ];
        },
        show(B) {
          B.tag('bath', `H₂O · ${B.level.temp} °C`);
          const g = this.giotOf(B);
          const T = B.level.temp;
          const tm = thoiGianMatMau(g, T);
          const done = !!(B.run && B.run.done);
          const running = !!(B.run && !B.run.done);

          if (B.opts.exam) {
            if (done) {
              B.tag(
                'tExp',
                tm === null
                  ? `C₆H₁₄ · ${NHIET_THUONG} °C · lớp trên giữ màu cam`
                  : `C₆H₁₄ · ${T} °C · mất màu sau ${fmt(tm, 1)} s`,
              );
            } else if (running) {
              B.tag('tExp', `C₆H₁₄ · ngâm ${T} °C`);
            } else if (B.st.shake4) {
              B.tag('tExp', `C₆H₁₄ · ${g} giọt · lớp trên màu cam`);
            } else if (B.st.drip4 || B.data?.daNho?.tExp) {
              B.tag('tExp', `C₆H₁₄ · ${g} giọt Br₂ · cam dưới`);
            } else {
              B.tag('tExp', `C₆H₁₄ · ${fmt(V_MAU, 0)} mL`);
            }
            return;
          }

          /* Bước 2: có cả ống đối chứng tRef và ống thí nghiệm tExp */
          if (done) {
            B.tag('tRef', `Đối chứng · ${NHIET_THUONG} °C · lớp trên giữ màu cam`);
            B.tag('tExp', `Thí nghiệm · ${T} °C · mất màu sau ${fmt(tm, 1)} s`);
          } else if (running) {
            B.tag('tRef', `Đối chứng · ${NHIET_THUONG} °C · lớp trên màu cam`);
            B.tag('tExp', `Thí nghiệm · ngâm ${T} °C`);
          } else if (B.st.shake2) {
            B.tag('tRef', `Đối chứng · ${NHIET_THUONG} °C · lớp trên màu cam`);
            B.tag(
              'tExp',
              B.st.temp2
                ? `Thí nghiệm · lớp trên cam · ${T} °C`
                : 'Thí nghiệm · lớp trên màu cam',
            );
          } else {
            B.tag(
              'tRef',
              (B.st.drip2 || B.data?.daNho?.tRef)
                ? 'Đối chứng · 2 lớp, cam dưới'
                : `Đối chứng · C₆H₁₄ ${fmt(V_MAU, 0)} mL · ${NHIET_THUONG} °C`,
            );
            B.tag(
              'tExp',
              (B.st.drip2 || B.data?.daNho?.tExp)
                ? 'Thí nghiệm · 2 lớp, cam dưới'
                : `Thí nghiệm · C₆H₁₄ ${fmt(V_MAU, 0)} mL`,
            );
          }
        },
        frame(B, t) {
          const g = this.giotOf(B);
          const T = B.level.temp;
          const w = this.window(B);
          const tc = Math.min(t, w);

          veOngBr2(B.vessel.tExp, trangThaiBr2(g, T, tc, true));
          if (!B.opts.exam) {
            veOngBr2(B.vessel.tRef, trangThaiBr2(GIOT_BR2_BUOC2, NHIET_THUONG, tc, true));
          }

          const fin = t >= w;
          setT(B, tc, fin);
          this.show(B);
          return { done: fin };
        },
        row(B) {
          const g = this.giotOf(B);
          const T = B.level.temp;
          const tm = thoiGianMatMau(g, T);
          if (B.opts.exam) {
            const key = `${g}|${T}`;
            const pass = datDich(g, T);
            const matMauText = tm === null ? `không mất màu (${fmt(cuaSoBr2(g, T), 1)} s)` : `${fmt(tm, 1)} s`;
            const dichText = pass ? 'Đạt' : 'Chưa đạt';
            B.data.lastKey = key;
            return {
              key,
              level: { ...B.level },
              giot: g,
              temp: T,
              tm,
              pass,
              giotBr2: `${g} giọt`,
              nhietDo: `${T} °C`,
              matMauSau: matMauText,
              dich: dichText,
              cond: `${g} giọt`,
              exp: `${T} °C`,
              ref: matMauText,
              ratio: dichText,
            };
          }
          const key = String(T);
          const expText = `mất màu sau ${fmt(tm, 1)} s`;
          const refText = 'lớp trên giữ màu cam';
          const kqText = 'nước ấm làm nhạt màu Br₂';
          B.data.lastKey = key;
          return {
            key,
            level: { ...B.level },
            giot: g,
            temp: T,
            tm,
            nhietDo: `${T} °C`,
            ongThiNghiem: expText,
            doiChung: refText,
            ketQua: kqText,
            cond: `${T} °C`,
            exp: expText,
            ref: refText,
            ratio: kqText,
          };
        },
        read(B) {
          const g = this.giotOf(B);
          const T = B.level.temp;
          const tm = thoiGianMatMau(g, T);
          const w = this.window(B);
          const t = B.run ? Math.min(B.run.t, w) : 0;
          const done = !!(B.run && B.run.done);
          const stNow = B.data?.daLac ? trangThaiBr2(g, T, t, true) : null;

          const dichLabel = `Đích ${fmt(DICH_SAT_HACH.min, 0)}–${fmt(DICH_SAT_HACH.max, 0)} s`;
          if (B.opts.exam) {
            return {
              label: 'Đồng hồ: giây từ lúc ngâm ống',
              big: fmt(t, 1),
              unit: 's',
              cells: [
                ['Cài đặt', `${B.st.giot4 ? g + ' giọt' : 'chưa chọn'} · ${T} °C`],
                ['Mất màu sau', done ? (tm === null ? 'không mất màu' : `${fmt(tm, 1)} s`) : 'đang chờ'],
                [dichLabel, done ? (datDich(g, T) ? 'Đạt' : 'Chưa đạt') : '–'],
              ],
            };
          }

          return {
            label: 'Đồng hồ: giây từ lúc ngâm ống thí nghiệm',
            big: fmt(t, 1),
            unit: 's',
            cells: [
              ['Ống thí nghiệm', done ? `${fmt(tm, 1)} s (${T} °C)` : B.run ? `ngâm ${T} °C` : 'chưa ngâm'],
              [`Đối chứng ${NHIET_THUONG} °C`, B.data?.daLac ? 'lớp trên giữ màu cam' : 'chưa lắc'],
              ['Br₂ còn lại', stNow ? `${fmt(stNow.conBr2, 3)} mmol` : '–'],
            ],
          };
        },
      },
    },

    /* ---------- Bàn 2 · Dung dịch KMnO₄: C₆H₁₄ và H₂O với dung dịch KMnO₄ ---------- */
    {
      id: 'kmno4',
      name: 'Bàn 2 · Dung dịch KMnO₄',
      short: 'Dung dịch KMnO₄',
      color: MAU.banKmno4,
      at: [9.0, -5.9],
      ref: {},
      prefill: true,
      closeup: true,
      closeupHold: GIU_CAN_CANH,
      eq: 'C₆H₁₄ + KMnO₄ → không phản ứng',
      cond: `${fmt(V_MAU, 0)} mL C₆H₁₄ và ${fmt(V_MAU, 0)} mL H₂O · ${GIOT_KMNO4} giọt KMnO₄ ${soPhay(C_KMNO4_GOC)} M · lắc ở ${NHIET_THUONG} °C · chỉ khác chất trong ống`,
      text: 'Một ống chứa 1 mL C₆H₁₄, một ống chứa 1 mL H₂O làm mốc pha loãng. Nhỏ cùng 5 giọt KMnO₄ 0,01 M vào cả hai ống, lắc đều rồi để yên xem màu tím có mất không.',
      note: 'C₆H₁₄ rất dễ cháy, dễ bay hơi; KMnO₄ oxi hoá mạnh và làm bẩn da: ngoài thật làm trong tủ hút, xa nguồn lửa, đổ dung dịch đã dùng vào cốc thải.',
      view: { target: [0, 1.05, 0.25], w: 7.6, h: 2.8, el: 25, az: 4 },
      items: [
        KE,
        giaOng('ong'),
        {
          id: 'tHex',
          kind: 'tube',
          at: hole(0, 1),
          tag: `C₆H₁₄ · ${fmt(V_MAU, 0)} mL`,
          lop: 'giua',
          tram: 'ong',
        },
        {
          id: 'tW',
          kind: 'tube',
          at: hole(0, 3),
          tag: `H₂O · ${fmt(V_MAU, 0)} mL (so màu)`,
          lop: 'giua',
          tram: 'ong',
        },
        {
          id: 'kmno4',
          kind: 'dropper',
          at: [1.5, -0.85],
          opts: { title: 'KMnO₄', sub: `${soPhay(C_KMNO4_GOC)} M`, name: 'Potassium permanganate', pip: true },
          tag: `KMnO₄ ${soPhay(C_KMNO4_GOC)} M`,
          lop: 'sau',
          tram: 'thu',
        },
        SINK, WASH, WASTE,
      ],
      init(B) {
        B.data = { dripFill: {}, daNho: {}, lastKey: null };
        ['tHex', 'tW'].forEach((tid) => {
          const v = B.vessel[tid];
          v.mL(V_MAU + GIOT_KMNO4 * DROP_ML);
          const f5 = v.fill;
          v.mL(V_MAU);
          const f0 = v.fill;
          B.data.dripFill[tid] = [f0, Math.max(1e-6, f5 - f0)];
          v.layer(0);
          v.look(MAU.trong, DO_DUC.trong);
        });
      },
      steps: [
        {
          id: 'dripK',
          role: 'prepare',
          verb: 'drip',
          item: 'kmno4',
          into: ['tHex', 'tW'],
          n: GIOT_KMNO4,
          drop: MAU.kmno4,
          label: `Nhỏ ${GIOT_KMNO4} giọt dung dịch KMnO₄ vào ống C₆H₁₄ và ống H₂O`,
          during(B) {
            let doi = false;
            ['tHex', 'tW'].forEach((tid) => {
              const v = B.vessel[tid];
              const [f0, df] = B.data.dripFill[tid];
              const p = clamp((v.fill - f0) / df);
              if (p > 0.01) {
                if (tid === 'tHex') {
                  const vDuoi = p * GIOT_KMNO4 * DROP_ML;
                  v.look(MAU.kmno4, DO_DUC.kmno4Goc);
                  v.layer(V_MAU / (V_MAU + vDuoi), MAU.trong, DO_DUC.trong);
                } else {
                  const kqW = thuKMnO4('H2O', GIOT_KMNO4);
                  const mauW = sacKMnO4(kqW.doDam * p);
                  v.layer(0);
                  v.look(mauW.hex, mauW.opacity);
                }
                if (p >= 0.99 && !B.data.daNho[tid]) {
                  B.data.daNho[tid] = true;
                  doi = true;
                }
              }
            });
            if (doi) B.d.chem.show(B);
          },
          apply(B) {
            veOngKMnO4(B.vessel.tHex, thuKMnO4('C6H14', GIOT_KMNO4));
            veOngKMnO4(B.vessel.tW, thuKMnO4('H2O', GIOT_KMNO4));
            B.data.daNho.tHex = true;
            B.data.daNho.tW = true;
            B.say('Ống C₆H₁₄ tách hai lớp (lớp nước tím đậm dưới đáy); ống H₂O hoà thành một lớp tím nhạt đều.');
          },
        },
        {
          id: 'shakeK',
          role: 'start',
          verb: 'shake',
          items: ['tHex', 'tW'],
          vessels: ['tHex', 'tW'],
          dur: THOI_LUONG_LAC,
          needs: ['dripK'],
          label: 'Lắc đều hai ống và theo dõi màu',
          apply(B) {
            veOngKMnO4(B.vessel.tHex, thuKMnO4('C6H14', GIOT_KMNO4));
            veOngKMnO4(B.vessel.tW, thuKMnO4('H2O', GIOT_KMNO4));
          },
        },
      ],
      rinse: RINSE,
      cols: COLS_BUOC[2],
      chem: {
        speed: 1,
        marks() {
          const kqW = thuKMnO4('H2O', GIOT_KMNO4);
          return [{
            tag: 'tHex',
            ring: 'tHex',
            at: THOI_GIAN_KMNO4 * 0.98,
            say: `Sau khi lắc và để yên: màu tím không mất, không có kết tủa. Ống C₆H₁₄ tách 2 lớp (dưới tím đậm ${soPhay(C_KMNO4_GOC)} M), ống H₂O tím nhạt đều (${fmt(kqW.conc, 3)} M).`,
          }];
        },
        show(B) {
          const kqW = thuKMnO4('H2O', GIOT_KMNO4);
          const done = !!(B.run && B.run.done);
          if (done) {
            B.tag('tHex', 'C₆H₁₄ · 2 lớp, tím đậm dưới · không mất màu');
            B.tag('tW', `H₂O · tím nhạt đều (${fmt(kqW.conc, 3)} M)`);
          } else if (B.run) {
            B.tag('tHex', 'C₆H₁₄ · 2 lớp, đang theo dõi');
            B.tag('tW', 'H₂O · tím nhạt đều');
          } else {
            B.tag(
              'tHex',
              (B.st.dripK || B.data?.daNho?.tHex)
                ? 'C₆H₁₄ · 2 lớp, tím đậm dưới'
                : `C₆H₁₄ · ${fmt(V_MAU, 0)} mL`,
            );
            B.tag(
              'tW',
              (B.st.dripK || B.data?.daNho?.tW)
                ? 'H₂O · tím nhạt đều'
                : `H₂O · ${fmt(V_MAU, 0)} mL (so màu)`,
            );
          }
        },
        frame(B, t) {
          const fin = t >= THOI_GIAN_KMNO4;
          this.show(B);
          return { done: fin };
        },
        row(B) {
          const kqHex = thuKMnO4('C6H14', GIOT_KMNO4);
          const kqW = thuKMnO4('H2O', GIOT_KMNO4);
          const thuocThu = `${GIOT_KMNO4} giọt KMnO₄ ${soPhay(C_KMNO4_GOC)} M`;
          const rHex = {
            key: 'C6H14',
            level: {},
            ong: `C₆H₁₄ · ${fmt(V_MAU, 0)} mL`,
            thuocThu,
            hienTuong: `2 lớp: trên không màu, dưới tím đậm (${soPhay(kqHex.conc)} M)`,
            ketLuan: 'màu tím không mất, không kết tủa',
            cond: `C₆H₁₄ · ${fmt(V_MAU, 0)} mL`,
            exp: thuocThu,
            ref: `2 lớp: trên không màu, dưới tím đậm (${soPhay(kqHex.conc)} M)`,
            ratio: 'màu tím không mất, không kết tủa',
          };
          const rW = {
            key: 'H2O',
            level: {},
            ong: `H₂O · ${fmt(V_MAU, 0)} mL (so màu)`,
            thuocThu,
            hienTuong: `1 lớp tím nhạt đều (${fmt(kqW.conc, 3)} M)`,
            ketLuan: 'mốc pha loãng, không phản ứng',
            cond: `H₂O · ${fmt(V_MAU, 0)} mL (so màu)`,
            exp: thuocThu,
            ref: `1 lớp tím nhạt đều (${fmt(kqW.conc, 3)} M)`,
            ratio: 'mốc pha loãng, không phản ứng',
          };
          B.data.lastKey = 'C6H14';
          return { ...rHex, pairRows: [rHex, rW] };
        },
        read(B) {
          const kqHex = thuKMnO4('C6H14', GIOT_KMNO4);
          const kqW = thuKMnO4('H2O', GIOT_KMNO4);
          const done = !!(B.run && B.run.done);
          const dripped = !!B.st.dripK;
          return {
            label: 'Trạng thái hai ống sau khi thêm KMnO₄',
            big: done ? 'Không đổi màu' : B.run ? 'Đang theo dõi' : dripped ? 'Chờ lắc ống' : 'Chưa nhỏ',
            unit: '',
            cells: [
              ['Ống C₆H₁₄', dripped ? `2 lớp · dưới ${soPhay(kqHex.conc)} M` : 'chưa nhỏ'],
              ['Ống H₂O', dripped ? `1 lớp · ${fmt(kqW.conc, 3)} M` : 'chưa nhỏ'],
              ['Kết tủa', dripped ? 'không có' : '–'],
            ],
          };
        },
      },
    },
  ],
};
