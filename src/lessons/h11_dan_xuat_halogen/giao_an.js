/* GIÁO ÁN bài CHEM11-36 · Thuỷ phân bromoethane và nhận biết ion bromide (Hoá 11 · Chương 5 · Bài 19).
   Một giáo án dùng chung cho cả 2D (flat/labset2d.js) và 3D (kit/labset.js).
   Mọi con số và kết quả phản ứng lấy từ model.js; dữ kiện và nguồn ghi ở facts.md. */

import {
  KE, SINK, WASH, WASTE, rinse, giaOng, hole,
} from '../../kit/khuon_ban.js';
import { fmt } from '../../shell/shell.js';
import {
  GIOT_ML, WASTE_ML, V_MAU_ML, V_B1_GOC_ML, C_MAU,
  C_NAOH, GIOT_NAOH_B1, GIOT_NAOH, C_HNO3, GIOT_HNO3, C_AGNO3, GIOT_AG_B3, GIOT_AG_B4,
  NHIET_PHONG, NHIET_NGAM, MUC_NUOC_COC, DIEM_SOI_C2H5BR,
  MUC_PHUT, PHUT_MAC_DINH, SO_MUC_BAT_BUOC, PHUT_SANG_GIAY,
  THOI_GIAN_NGAM_THUC, THOI_GIAN_KET_TUA, GIU_CAN_CANH_S,
  DO_DUC_TRONG, DO_DUC_SAU_KIEM, DO_DUC_KET_TUA, TY_LE_PHA_MAU_AGBR, MUC_TAM_NUOC_AM,
  MAU, DS_SAT_HACH,
  nhanCongThuc, theTichB1, theTichB3, theTichB4,
  thuyPhan, thuAgNO3, thuMauSatHach, seedPhien, xao, kiemNhan,
} from './model.js';

export {
  WASTE_ML, V_MAU_ML, C_MAU, C_NAOH, GIOT_NAOH_B1, GIOT_NAOH, C_HNO3, GIOT_HNO3, C_AGNO3, GIOT_AG_B3, GIOT_AG_B4,
  NHIET_PHONG, NHIET_NGAM, MUC_PHUT, PHUT_MAC_DINH, SO_MUC_BAT_BUOC,
  DS_SAT_HACH, nhanCongThuc, thuyPhan, thuAgNO3, thuMauSatHach, seedPhien, xao, kiemNhan,
};

const clamp = (x) => Math.min(1, Math.max(0, x));
const sm = (p) => p * p * (3 - 2 * p);
const mixHex = (a, b, k) => {
  const p = (s, i) => parseInt(s.slice(1 + 2 * i, 3 + 2 * i), 16);
  const q = clamp(k);
  return '#' + [0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * q).toString(16).padStart(2, '0')).join('');
};

/* Cập nhật mặt số đồng hồ khoảng 5 lần mỗi giây để chữ số không nháy, cuối lượt luôn chốt đúng số */
const setT = (B, t, last = false) => {
  const now = Date.now();
  if (!last && B._tAt && now - B._tAt < 190) return;
  B._tAt = now;
  B.clock(t);
};

export const COLS_THU = {
  buoc3: ['Thời gian ngâm ở B1', 'Ống đã ngâm', 'Ống chưa ngâm', 'AgBr tính theo mô hình (mg)'],
  buoc4: ['Ống', 'Hiện tượng', 'Nhãn đã gán', 'Kết quả'],
};

export const VIEC_THU = {
  buoc3: ['hno3_3', 'ag_3'],
  buoc4: ['ag_4', 'nX', 'nY'],
};

export const meta = {
  id: 'h11_dan_xuat_halogen',
  grade: 'Hoá 11',
  layout: 'full',
  book: {
    code: 'CHEM11-36',
    series: 'Kết nối tri thức',
    chapter: 5,
    chapterTitle: 'Dẫn xuất halogen – alcohol – phenol',
    lesson: 19,
    lessonTitle: 'Dẫn xuất halogen',
    pages: '114',
  },
  title: 'Dẫn xuất halogen: tách ion Br⁻ khỏi C₂H₅Br',
  equation: 'C₂H₅Br + NaOH → C₂H₅OH + NaBr',
  mainQuestion: 'Phân tử C₂H₅Br chứa nguyên tử Br nhưng không tự phân li ra ion Br⁻ trong nước. Làm sao tách Br thành ion Br⁻ và chứng minh ion đó đã sinh ra?',
  chain: [
    ['B1 · Ngâm với NaOH', 'gia nhiệt trong kiềm'],
    ['B2 · Thử AgNO₃', 'trung hoà rồi hiện AgBr vàng nhạt'],
    ['Vì sao', 'OH⁻ đẩy Br⁻ khỏi liên kết C–Br'],
    ['Sát hạch', 'hai ống mất nhãn'],
  ],
  disclaimer: 'Bản dựng thử, chưa có giáo viên duyệt. Thí nghiệm theo bài 19 Hoá 11 Kết nối tri thức (lấy qua mô tả của dự án, chưa đối chiếu sách in). Nồng độ, thể tích, số giọt, nhiệt độ cốc nước ấm và tốc độ thuỷ phân theo thời gian ngâm do bài tự đặt; thời gian ngâm trên đồng hồ đã rút ngắn so với thật; khối lượng AgBr là số tính theo mô hình; màu kết tủa trên màn hình là minh hoạ.',
};

export const steps = [
  {
    short: 'Xem cả phòng',
    bench: null,
    link: [0, 1, 2, 3],
    q: 'Phân tử C₂H₅Br mang nguyên tử Br gắn với mạch carbon. Làm thế nào kiểm tra được nguyên tử Br đó có tách ra thành ion tự do trong dung dịch hay không?',
    todo: 'Kéo để xoay nhìn quanh phòng, hoặc chạm một bàn để tới gần.',
    goal: 'Xoay nhìn quanh phòng, hoặc chạm một bàn để tới gần.',
  },
  {
    short: 'B1 · Ngâm với NaOH',
    bench: 'dun',
    link: 0,
    eq: 'C₂H₅Br + NaOH → C₂H₅OH + NaBr (đun nóng)',
    q: 'Ngâm ấm C₂H₅Br với dung dịch NaOH, chỉ nhìn bằng mắt đã biết phản ứng xảy ra chưa?',
    todo: `Nhỏ NaOH vào cả hai ống, chọn thời gian ngâm rồi ngâm ống thí nghiệm vào cốc nước ấm ${NHIET_NGAM} °C. So hai ống khi ngâm xong.`,
    goal: 'Nhỏ NaOH vào hai ống, chọn thời gian và ngâm ống thí nghiệm vào cốc nước ấm.',
  },
  {
    short: 'B2 · Thử AgNO₃',
    bench: 'thu',
    link: 1,
    eq: 'HNO₃ + NaOH → NaNO₃ + H₂O; AgNO₃ + NaBr → AgBr↓ + NaNO₃',
    q: 'Trung hoà kiềm dư rồi nhỏ AgNO₃ vào hai phần trích từ B1, ống nào xuất hiện kết tủa và ngâm lâu hơn thì khác gì?',
    todo: `Nhỏ HNO₃ vào hai ống thử để trung hoà NaOH dư, sau đó nhỏ AgNO₃. Quay lại B1 đổi thời gian ngâm để hoàn tất ít nhất ${SO_MUC_BAT_BUOC} mức thời gian.`,
    goal: `Trung hoà rồi thử AgNO₃ cho ít nhất ${SO_MUC_BAT_BUOC} mức thời gian ngâm ở B1.`,
  },
  {
    short: 'Sát hạch',
    bench: 'thu',
    link: 3,
    eq: '', /* S23: trước khi đạt để trống, không lộ quy tắc phản ứng */
    eqSauDat: 'AgNO₃ + NaBr → AgBr↓ + NaNO₃',
    q: 'Hai ống mất nhãn X và Y: một ống chứa C₂H₅Br, một ống chứa NaBr. Ống nào chứa chất nào?',
    todo: 'Thực hiện phép thử với dụng cụ trên bàn cho cả hai ống X và Y, rồi gán nhãn từng ống.',
    goal: 'Thử hai ống X, Y bằng dụng cụ trên bàn rồi gán đúng nhãn.',
  },
];

export const MIX = {
  tu: [
    [
      'Thuỷ phân dẫn xuất halogen',
      'Phản ứng dùng dung dịch kiềm khi gia nhiệt để nhóm –OH thay chỗ nguyên tử halogen gắn với carbon, giải phóng ion halide tự do vào dung dịch.',
    ],
    [
      'Trung hoà kiềm dư',
      'Nhỏ HNO₃ để phản ứng hết OH⁻ còn thừa sau khi ngâm; nếu còn OH⁻ thì Ag⁺ sẽ tạo kết tủa Ag₂O nâu đen ở cả hai ống, che lấp kết tủa vàng nhạt AgBr.',
    ],
    [
      'AgBr tính theo mô hình (mg)',
      'Khối lượng kết tủa vàng nhạt AgBr do mô hình ước tính từ số mol ion Br⁻ đã tách ra (trên bàn không dùng cân).',
    ],
  ],
  parts: [
    {
      name: 'Đặt vấn đề',
      sub: 'Hai bàn cho chuỗi thuỷ phân rồi nhận biết',
      scenes: [{ n: 'Khám phá phòng thí nghiệm', steps: [0] }],
    },
    {
      name: 'Tiến hành thí nghiệm',
      sub: 'Ngâm ấm trong kiềm rồi thử sản phẩm',
      kind: 'quytrinh',
      scenes: [
        {
          n: 'Thuỷ phân C₂H₅Br trong nước ấm',
          sub: `Ngâm ở ${NHIET_NGAM} °C, đối chứng ${NHIET_PHONG} °C`,
          kq: '2 ống trong suốt',
          steps: [1],
          cot: ['cond', 'exp', 'ref', 'ratio'],
        },
        {
          n: 'Trung hoà kiềm dư và nhận biết Br⁻',
          sub: `Thử ít nhất ${SO_MUC_BAT_BUOC} mức thời gian ngâm`,
          kq: 'AgBr vàng nhạt',
          can: 'san_pham',
          steps: [2],
          cot: ['condB2', 'expB2', 'refB2', 'mgB2'],
        },
      ],
      sum: 'Gia nhiệt C₂H₅Br với NaOH giải phóng ion Br⁻ tăng theo thời gian ngâm; trung hoà bằng HNO₃ rồi thêm AgNO₃ thấy kết tủa vàng nhạt ở ống đã ngâm còn ống chưa ngâm vẫn trong.',
    },
    {
      name: 'Giải thích',
      sub: 'Cơ chế thế và lý do trung hoà kiềm dư',
      scenes: [
        {
          n: 'Vì sao phải gia nhiệt và trung hoà',
          id: 'vi-sao',
          giai: {
            buoc: 2, /* chỉ số mảng steps, đếm từ 0: bước 3 trên lộ trình */
            q: 'Vì sao phải gia nhiệt C₂H₅Br với NaOH rồi trung hoà bằng HNO₃ trước khi nhỏ AgNO₃?',
            doc: [
              'Trong phân tử C₂H₅Br, liên kết C–Br là liên kết cộng hoá trị nên C₂H₅Br không tự phân li ra ion Br⁻ ở nhiệt độ thường. Khi ngâm ấm với NaOH, ion OH⁻ tấn công nguyên tử carbon mang Br và đẩy Br⁻ ra khỏi phân tử, tạo C₂H₅OH cùng ion Br⁻ tự do; ngâm lâu hơn thì lượng Br⁻ tách ra nhiều hơn.',
              'Sau khi ngâm, cả hai ống đều còn dư OH⁻ của NaOH. Nếu nhỏ ngay AgNO₃ khi còn OH⁻, ion Ag⁺ gặp OH⁻ sẽ tạo kết tủa Ag₂O nâu đen ở cả hai ống, che mất phép thử. Nhỏ HNO₃ trước giúp trung hoà hết OH⁻ mà ion NO₃⁻ không tạo kết tủa với Ag⁺, nhờ đó kết tủa vàng nhạt AgBr chỉ hiện ra ở ống đã sinh Br⁻.',
            ],
            luu: 'Đối chiếu hiện tượng và lượng AgBr tính theo mô hình ứng với từng mức thời gian ngâm ở tab Số liệu.',
          },
        },
      ],
      sum: 'Ion OH⁻ thế nguyên tử Br trong C₂H₅Br khi ngâm ấm, còn HNO₃ loại bỏ OH⁻ dư để tránh kết tủa Ag₂O nâu đen che mất màu vàng nhạt của AgBr.',
    },
    {
      name: 'Vận dụng',
      sub: 'Phân biệt dẫn xuất cộng hoá trị và muối ion',
      scenes: [
        {
          n: 'Hai ống mất nhãn C₂H₅Br và NaBr',
          sub: 'Thử trên bàn rồi gán nhãn',
          kq: 'đúng X, Y',
          steps: [3],
          cot: ['ong', 'hienTuong', 'nhanGan', 'ketQua'],
        },
      ],
      sum: 'Muối NaBr có sẵn ion Br⁻ tự do ở nhiệt độ thường, khác với dẫn xuất cộng hoá trị C₂H₅Br chưa thuỷ phân.',
    },
  ],
  tongKet: 'Ngâm ấm C₂H₅Br với dung dịch NaOH làm OH⁻ thế chỗ Br, giải phóng ion Br⁻; trung hoà kiềm dư bằng HNO₃ để tránh tạo Ag₂O nâu đen rồi thêm AgNO₃ thì mẫu đã thuỷ phân cho kết tủa AgBr vàng nhạt, phân biệt rõ với mẫu chưa gia nhiệt.',
};

const RINSE = rinse(WASTE_ML);
let SEQ = 0;
const nextSeq = () => ++SEQ;

function ghiSuKienB4(B) {
  const gan = B.data.gan || { X: null, Y: null };
  const daCham = !!B.st.daCham;
  const kqXY = B.data.kqXY || {};
  const ketQua = !daCham
    ? (gan.X || gan.Y ? 'chờ gán đủ 2 ống' : '–')
    : (B.data.examOk ? 'Đúng' : 'Chưa đúng');
  B.data.suKien = {
    seq: nextSeq(),
    exam: true,
    rows: ['X', 'Y'].map((ky) => ({
      key: 'ong_' + ky,
      ong: 'Ống ' + ky,
      hienTuong: kqXY[ky] ? kqXY[ky].hienTuong : 'chưa thử',
      nhanGan: gan[ky] ? nhanCongThuc(gan[ky]) : 'chưa gán',
      ketQua,
    })),
  };
}

export const lab = {
  mode3d: {
    room: { photo: './assets/env_v3/', top: 0x1b1e21, dim: 0.72 },
    props: [
      { kind: 'stool', at: [-2.2, 5.2], opts: { color: 0x4b5563 } },
      { kind: 'stool', at: [2.3, 4.6], opts: { color: 0x4b5563 } },
      { kind: 'coatstand', at: [-22.0, -17.6], ry: 0.5 },
      { kind: 'trolley', at: [18.6, -17.2], ry: -0.2 },
    ],
    overview: { target: [0, 2.5, -3.5], w: 29.0, h: 19.0, el: 22, az: 0, fov: 40, maxDist: 80, cy: 0.5 },
  },
  benches: [
    /* ---------- Bàn 1 · dun: Ngâm ấm C₂H₅Br với NaOH (bước 2 · B1) ---------- */
    {
      id: 'dun',
      name: 'Bàn 1 · Ngâm ấm với NaOH',
      short: 'Ngâm với NaOH',
      color: '#087b91',
      at: [-9.0, -5.9],
      ref: { tg: PHUT_MAC_DINH },
      prefill: true,
      closeup: true,
      closeupHold: GIU_CAN_CANH_S,
      eq: 'C₂H₅Br + NaOH → C₂H₅OH + NaBr (đun nóng)',
      cond: `cùng lượng C₂H₅Br ${fmt(C_MAU, 2)} M và ${GIOT_NAOH_B1} giọt NaOH ${fmt(C_NAOH, 0)} M · chỉ khác trạng thái ngâm ấm ${NHIET_NGAM} °C`,
      text: `Hai ống nghiệm có sẵn C₂H₅Br. Nhỏ NaOH vào cả hai ống, rồi nhấc ống thí nghiệm ngâm vào cốc nước ấm ${NHIET_NGAM} °C (ống đối chứng giữ ở ${NHIET_PHONG} °C).`,
      note: `C₂H₅Br độc, dễ bay hơi (sôi ở ${fmt(DIEM_SOI_C2H5BR, 1)} °C) và hơi dễ bắt cháy; NaOH ăn da: chỉ ngâm bằng cốc nước ấm, tuyệt đối không đun trên ngọn lửa trần, làm nơi thoáng hoặc trong tủ hút, đeo kính và găng.`,
      view: { target: [0, 1.05, 0.25], w: 8.2, h: 2.9, el: 25, az: -4 },
      items: [
        KE,
        giaOng('ong'),
        { id: 'tRef', kind: 'tube', at: hole(0, 1), tag: `Đối chứng · C₂H₅Br · ${NHIET_PHONG} °C`, lop: 'giua', tram: 'ong' },
        { id: 'tExp', kind: 'tube', at: hole(0, 3), tag: 'Thí nghiệm · C₂H₅Br · chưa ngâm', lop: 'giua', tram: 'ong' },
        {
          id: 'bath',
          kind: 'beaker',
          at: [1.15, 0],
          opts: { khoi: true, fill: MUC_NUOC_COC },
          tag: `Cốc nước ấm ${NHIET_NGAM} °C`,
          lop: 'giua',
          tram: 'ong',
        },
        {
          id: 'naoh',
          kind: 'dropper',
          at: [1.5, -0.85],
          opts: { title: 'NaOH', sub: `${fmt(C_NAOH, 0)} M`, name: 'Sodium hydroxide', pip: true, clear: true },
          tag: `NaOH ${fmt(C_NAOH, 0)} M`,
          lop: 'sau',
          tram: 'thu',
        },
        {
          id: 'timer',
          kind: 'timer',
          at: [0, 1.2],
          tag: 'Đồng hồ',
          say: 'Đồng hồ tự chạy khi ngâm ống thí nghiệm vào cốc nước ấm.',
          lop: 'truoc',
          tram: 'ong',
        },
        SINK, WASH, WASTE,
      ],
      init(B) {
        B.data = {};
        ['tRef', 'tExp'].forEach((tid) => {
          const v = B.vessel[tid];
          v.mL(theTichB1(false));
          v.look(MAU.trong, DO_DUC_TRONG);
          v.ppt?.(0);
        });
      },
      steps: [
        {
          id: 'naoh',
          role: 'prepare',
          verb: 'drip',
          item: 'naoh',
          into: ['tRef', 'tExp'],
          n: GIOT_NAOH_B1,
          dropMl: GIOT_ML,
          drop: MAU.trong,
          label: `Nhỏ ${GIOT_NAOH_B1} giọt NaOH ${fmt(C_NAOH, 0)} M vào cả hai ống`,
          apply(B) {
            ['tRef', 'tExp'].forEach((tid) => {
              B.vessel[tid].mL(theTichB1(true));
              B.vessel[tid].look(MAU.trong, DO_DUC_SAU_KIEM);
            });
          },
        },
        {
          id: 'tg',
          role: 'choose',
          var: 'tg',
          repeat: true,
          verb: 'none',
          label: 'Chọn thời gian ngâm ống thí nghiệm',
          options: MUC_PHUT.map((p) => ({ v: p, label: `${p} phút` })),
          guard(B) {
            if (B.st.ngam || B.run) {
              return 'Đã ngâm xong lượt này. Bấm Làm lại để rửa ống trước khi chọn thời gian ngâm khác.';
            }
            return null;
          },
        },
        {
          id: 'ngam',
          role: 'start',
          verb: 'dip',
          item: 'bath',
          vessels: ['tExp'],
          needs: ['naoh'],
          label: 'Ngâm ống thí nghiệm vào cốc nước ấm (đồng hồ chạy)',
        },
      ],
      rinse: RINSE,
      cols: ['Thời gian ngâm', `Ống thí nghiệm (${NHIET_NGAM} °C)`, `Ống đối chứng (${NHIET_PHONG} °C)`, 'Nhìn bằng mắt'],
      chem: {
        window(B) {
          return (B.level.tg || PHUT_MAC_DINH) * PHUT_SANG_GIAY;
        },
        speed(B) {
          return this.window(B) / THOI_GIAN_NGAM_THUC;
        },
        marks(B) {
          const w = this.window(B);
          const p = B.level.tg || PHUT_MAC_DINH;
          return [{
            tag: 'tExp',
            ring: 'tExp',
            at: w * 0.985,
            say: `Ngâm ấm ${p} phút đã xong: cả hai ống đều vẫn trong suốt không màu. Sang B2 để trích mẫu thử bằng AgNO₃.`,
          }];
        },
        show(B) {
          const p = B.level.tg || PHUT_MAC_DINH;
          const fin = !!(B.run && B.run.done);
          const dangNgam = !!(B.run && !B.run.done);
          B.tag('tRef', fin
            ? `Đối chứng · ${NHIET_PHONG} °C · trong suốt`
            : B.st.naoh
              ? `Đối chứng · + NaOH · ${NHIET_PHONG} °C`
              : `Đối chứng · C₂H₅Br · ${NHIET_PHONG} °C`);
          B.tag('tExp', fin
            ? `Thí nghiệm · ngâm ${p} phút · trong suốt`
            : dangNgam
              ? `Thí nghiệm · đang ngâm ${NHIET_NGAM} °C`
              : B.st.tg
                ? `Thí nghiệm · chọn ${p} phút`
                : B.st.naoh
                  ? 'Thí nghiệm · + NaOH · chưa ngâm'
                  : 'Thí nghiệm · C₂H₅Br · chưa ngâm');
        },
        frame(B, t) {
          const w = this.window(B);
          const fin = t >= w;
          B.fizz('bath', fin ? 0 : MUC_TAM_NUOC_AM);
          setT(B, Math.min(t, w), fin);
          this.show(B);
          return { done: fin };
        },
        row(B) {
          const p = B.level.tg || PHUT_MAC_DINH;
          return {
            key: 'b1_' + p,
            phut: p,
            level: { ...B.level },
            cond: `${p} phút (${p * PHUT_SANG_GIAY} s)`,
            exp: 'trong suốt, không màu',
            ref: 'trong suốt, không màu',
            ratio: 'chưa phân biệt được bằng mắt',
          };
        },
        read(B) {
          const w = this.window(B);
          const p = B.level.tg || PHUT_MAC_DINH;
          const t = B.run ? Math.min(B.run.t, w) : 0;
          const fin = !!(B.run && B.run.done);
          return {
            label: 'Đồng hồ thời gian ngâm ấm (s)',
            big: fmt(t, 0),
            unit: 's',
            cells: [
              ['Mức chọn', `${p} phút (${w} s)`],
              [`Ống ${NHIET_NGAM} °C`, fin ? 'đã ngâm · trong suốt' : B.run ? 'đang ngâm…' : 'chưa ngâm'],
              [`Ống ${NHIET_PHONG} °C`, B.st.naoh ? 'không ngâm · trong suốt' : 'chưa nhỏ NaOH'],
            ],
          };
        },
      },
    },

    /* ---------- Bàn 2 · thu: Trung hoà kiềm dư và thử AgNO₃ (bước 3 · B2 & bước 4 · Sát hạch) ---------- */
    {
      id: 'thu',
      name: 'Bàn 2 · Trung hoà và thử AgNO₃',
      short: 'Thử AgNO₃',
      color: '#475569',
      at: [9.0, -5.9],
      prefill: true,
      closeup: true,
      closeupHold: GIU_CAN_CANH_S,
      eq: 'HNO₃ + NaOH → NaNO₃ + H₂O; AgNO₃ + NaBr → AgBr↓ + NaNO₃',
      cond: (B) => (B.opts.exam
        ? `hai ống mất nhãn X, Y (mỗi ống ${V_MAU_ML} mL mẫu ${fmt(C_MAU, 2)} M ở ${NHIET_PHONG} °C) · chỉ khác chất trong ống`
        : `hai phần trích từ B1 · ${GIOT_HNO3} giọt HNO₃ ${fmt(C_HNO3, 0)} M · ${GIOT_AG_B3} giọt AgNO₃ ${fmt(C_AGNO3, 1)} M · chỉ khác đã ngâm hay chưa ngâm`),
      text: 'Bước 3: trích một phần hỗn hợp từ B1 sang hai ống thử, nhỏ HNO₃ trung hoà kiềm dư rồi nhỏ AgNO₃. Bước 4: thử hai ống mất nhãn X, Y ở nhiệt độ thường rồi gán nhãn.',
      note: 'AgNO₃ làm đen da, NaOH và HNO₃ gây bỏng: đeo găng và kính; chất thải chứa bạc và dẫn xuất halogen đổ vào cốc thải, không đổ xuống bồn.',
      view: { target: [0, 1.05, 0.25], w: 8.2, h: 2.9, el: 25, az: 4 },
      items: [
        KE,
        giaOng('ong'),
        { id: 'tRef', kind: 'tube', at: hole(0, 1), tag: 'Chưa ngâm · từ B1', lop: 'giua', tram: 'ong', show: (B) => !B.opts.exam },
        { id: 'tExp', kind: 'tube', at: hole(0, 3), tag: `Đã ngâm ${PHUT_MAC_DINH} phút · từ B1`, lop: 'giua', tram: 'ong', show: (B) => !B.opts.exam },
        { id: 'tX', kind: 'tube', at: hole(0, 1), tag: 'Ống X · chưa thử', lop: 'giua', tram: 'ong', show: (B) => !!B.opts.exam },
        { id: 'tY', kind: 'tube', at: hole(0, 3), tag: 'Ống Y · chưa thử', lop: 'giua', tram: 'ong', show: (B) => !!B.opts.exam },
        {
          id: 'hno3',
          kind: 'dropper',
          at: [-2.4, -0.85],
          opts: { title: 'HNO₃', sub: `${fmt(C_HNO3, 0)} M`, name: 'Nitric acid loãng', pip: true, clear: true },
          tag: `HNO₃ ${fmt(C_HNO3, 0)} M`,
          lop: 'sau',
          tram: 'thu',
          show: (B) => !B.opts.exam,
        },
        {
          id: 'ag',
          kind: 'dropper',
          at: [1.5, -0.85],
          opts: { title: 'AgNO₃', sub: `${fmt(C_AGNO3, 1)} M`, name: 'Silver nitrate', pip: true },
          tag: `AgNO₃ ${fmt(C_AGNO3, 1)} M`,
          lop: 'sau',
          tram: 'thu',
        },
        SINK, WASH, WASTE,
      ],
      init(B) {
        if (B.opts.exam) {
          const seed = B.opts.seed ?? seedPhien();
          B.data = {
            exam: true,
            seed,
            anim: null,
            daThuAg: false,
            kqXY: {},
            gan: { X: null, Y: null },
            examOk: false,
            examSai: false,
            suKien: null,
          };
          ['tX', 'tY'].forEach((tid) => {
            const v = B.vessel[tid];
            v.mL(theTichB4(false));
            v.look(MAU.trong, DO_DUC_TRONG);
            v.ppt?.(0);
          });
          ['tRef', 'tExp'].forEach((tid) => {
            B.vessel[tid].setFill(0);
            B.vessel[tid].ppt?.(0);
          });
          return;
        }
        const phutB1 = B.opts.phutB1 ?? PHUT_MAC_DINH;
        B.data = {
          exam: false,
          phutB1,
          b1Exp: thuyPhan(phutB1),
          b1Ref: thuyPhan(0),
          anim: null,
          daThuAg: false,
          kqExp: null,
          kqRef: null,
          suKien: null,
        };
        ['tRef', 'tExp'].forEach((tid) => {
          const v = B.vessel[tid];
          v.mL(theTichB3(false, false));
          v.look(MAU.trong, DO_DUC_TRONG);
          v.ppt?.(0);
        });
        ['tX', 'tY'].forEach((tid) => {
          B.vessel[tid].setFill(0);
          B.vessel[tid].ppt?.(0);
        });
      },
      steps: [
        /* --- Việc của bước 3 (B2 · Trung hoà và thử AgNO₃) --- */
        {
          id: 'hno3_3',
          role: 'prepare',
          verb: 'drip',
          item: 'hno3',
          into: ['tRef', 'tExp'],
          n: GIOT_HNO3,
          dropMl: GIOT_ML,
          drop: MAU.trong,
          label: `Nhỏ ${GIOT_HNO3} giọt HNO₃ ${fmt(C_HNO3, 0)} M trung hoà kiềm dư ở hai ống`,
          apply(B) {
            ['tRef', 'tExp'].forEach((tid) => {
              B.vessel[tid].mL(theTichB3(true, false));
              B.vessel[tid].look(MAU.trong, DO_DUC_TRONG);
            });
          },
        },
        {
          id: 'ag_3',
          role: 'start',
          needs: ['hno3_3'],
          verb: 'drip',
          item: 'ag',
          into: ['tRef', 'tExp'],
          n: GIOT_AG_B3,
          dropMl: GIOT_ML,
          drop: MAU.trong,
          label: `Nhỏ ${GIOT_AG_B3} giọt AgNO₃ ${fmt(C_AGNO3, 1)} M vào hai ống`,
          apply(B) {
            ['tRef', 'tExp'].forEach((tid) => {
              B.vessel[tid].mL(theTichB3(true, true));
            });
            B.data.anim = { kind: 'b3', dur: THOI_GIAN_KET_TUA };
          },
        },

        /* --- Việc của bước 4 (Sát hạch · Hai ống mất nhãn X, Y) --- */
        {
          id: 'ag_4',
          role: 'start',
          off: true,
          verb: 'drip',
          item: 'ag',
          into: ['tX', 'tY'],
          n: GIOT_AG_B4,
          dropMl: GIOT_ML,
          drop: MAU.trong,
          label: `Nhỏ ${GIOT_AG_B4} giọt AgNO₃ ${fmt(C_AGNO3, 1)} M vào hai ống X, Y`,
          apply(B) {
            ['tX', 'tY'].forEach((tid) => {
              B.vessel[tid].mL(theTichB4(true));
            });
            B.data.anim = { kind: 'b4', dur: THOI_GIAN_KET_TUA };
          },
        },
        ...['X', 'Y'].map((ky) => ({
          id: 'n' + ky,
          role: 'choose',
          group: 'nhan',
          off: true,
          free: true,
          var: 'n' + ky,
          repeat: true,
          needs: ['ag_4'],
          until: 'daCham',
          due: (B) => !!B.st.ag_4 && !!(B.run && B.run.done) && !B.st['n' + ky] && !B.st.daCham,
          verb: 'none',
          label: `Gán nhãn ống ${ky}`,
          options: DS_SAT_HACH.map((x) => ({
            v: x.key,
            label: x.label,
            off: (B) => !!(B.run && !B.run.done),
          })),
          guard(B, opt) {
            if (B.run && !B.run.done) return 'Chờ nhỏ thuốc thử và hiện tượng ổn định rồi gán nhãn.';
            if (B.st.daCham) return 'Lượt này đã chấm. Bấm Làm lại để thử đề mới.';
            const kia = ky === 'X' ? 'Y' : 'X';
            if (opt && B.st['n' + kia] && B.level['n' + kia] === opt.v) {
              return `Nhãn ${opt.label} đã gán cho ống ${kia}. Mỗi nhãn chỉ gán cho một ống.`;
            }
            return null;
          },
          apply(B) {
            B.data.gan = {
              X: B.st.nX ? B.level.nX : null,
              Y: B.st.nY ? B.level.nY : null,
            };
            if (!B.st.nX || !B.st.nY) {
              ghiSuKienB4(B);
              return;
            }
            B.st.daCham = true;
            const seed = B.opts.seed ?? B.data.seed;
            const kq = kiemNhan(B.data.gan, seed);
            if (kq.dat) {
              B.data.examOk = true;
              B.data.examSai = false;
              ghiSuKienB4(B);
              B.say('Chính xác! Bạn đã phân biệt đúng cả hai ống X và Y.');
            } else {
              B.data.examOk = false;
              B.data.examSai = true;
              ghiSuKienB4(B);
              B.say('Chưa đúng. Bấm Làm lại để thử đề mới.');
            }
          },
        })),
      ],
      rinse: RINSE,
      cols: COLS_THU.buoc3,
      chem: {
        speed: 1,
        marks(B) {
          const A = B.data.anim;
          if (!A) return [];
          if (A.kind === 'b3') {
            return [{
              tag: 'tExp',
              ring: 'tExp',
              at: Math.max(0.1, A.dur - 0.06),
              say: `Đã nhỏ AgNO₃: ống trích từ mẫu đã ngâm ${B.data.phutB1} phút xuất hiện kết tủa vàng nhạt; ống chưa ngâm vẫn trong suốt.`,
            }];
          }
          return [{
            tag: 'tX',
            ring: 'tX',
            at: Math.max(0.1, A.dur - 0.06),
            say: 'Đã nhỏ AgNO₃ vào ống X và ống Y. Quan sát hiện tượng trong hai ống để gán nhãn.',
          }];
        },
        frame(B, t) {
          const A = B.data.anim;
          if (!A) return { done: true };
          const k = sm(clamp(t / A.dur));
          if (A.kind === 'b3') {
            const kqExp = thuAgNO3(B.data.b1Exp);
            const kqRef = thuAgNO3(B.data.b1Ref);
            const vExp = B.vessel.tExp;
            const vRef = B.vessel.tRef;
            vExp.look(mixHex(MAU.trong, MAU.agbr, TY_LE_PHA_MAU_AGBR * k), DO_DUC_TRONG + (DO_DUC_KET_TUA - DO_DUC_TRONG) * k);
            vExp.ppt?.(kqExp.pptK * k, MAU.agbr);
            vRef.look(MAU.trong, DO_DUC_TRONG);
            vRef.ppt?.(0);
            if (t >= A.dur) {
              B.data.daThuAg = true;
              B.data.kqExp = kqExp;
              B.data.kqRef = kqRef;
              B.data.anim = null;
              const p = B.data.phutB1;
              B.data.suKien = {
                seq: nextSeq(),
                exam: false,
                row: {
                  key: 'b2_' + p,
                  phut: p,
                  condB2: `${p} phút`,
                  expB2: kqExp.hienTuong,
                  refB2: kqRef.hienTuong,
                  mgB2: `${fmt(kqExp.agbrMg, 2)} mg`,
                },
              };
              this.show(B);
              return { done: true };
            }
            this.show(B);
            return { done: false };
          }
          /* Bước 4 Sát hạch */
          const seed = B.opts.seed ?? B.data.seed;
          const dapAn = xao(seed);
          [['tX', 'X'], ['tY', 'Y']].forEach(([tid, ky]) => {
            const kq = thuMauSatHach(dapAn[ky]);
            const v = B.vessel[tid];
            if (kq.coKetTua) {
              v.look(mixHex(MAU.trong, MAU.agbr, TY_LE_PHA_MAU_AGBR * k), DO_DUC_TRONG + (DO_DUC_KET_TUA - DO_DUC_TRONG) * k);
              v.ppt?.(kq.pptK * k, MAU.agbr);
            } else {
              v.look(MAU.trong, DO_DUC_TRONG);
              v.ppt?.(0);
            }
          });
          if (t >= A.dur) {
            B.data.daThuAg = true;
            B.data.kqXY = {
              X: thuMauSatHach(dapAn.X),
              Y: thuMauSatHach(dapAn.Y),
            };
            B.data.anim = null;
            ghiSuKienB4(B);
            this.show(B);
            return { done: true };
          }
          this.show(B);
          return { done: false };
        },
        show(B) {
          const A = B.data.anim;
          if (B.opts.exam) {
            const kqXY = B.data.kqXY || {};
            const gan = B.data.gan || {};
            [['tX', 'X'], ['tY', 'Y']].forEach(([tid, ky]) => {
              const ten = 'Ống ' + ky;
              const v = B.vessel[tid];
              if (A && A.kind === 'b4') {
                B.tag(tid, `${ten} · đang phản ứng`);
              } else if (B.data.daThuAg && kqXY[ky]) {
                const kq = kqXY[ky];
                if (kq.coKetTua) {
                  v.look(mixHex(MAU.trong, MAU.agbr, TY_LE_PHA_MAU_AGBR), DO_DUC_KET_TUA);
                  v.ppt?.(kq.pptK, MAU.agbr);
                } else {
                  v.look(MAU.trong, DO_DUC_TRONG);
                  v.ppt?.(0);
                }
                if (B.data.examOk && gan[ky]) {
                  B.tag(tid, `${ten} · ${nhanCongThuc(gan[ky])}`);
                } else {
                  B.tag(tid, `${ten} · ${kq.hienTuong}`);
                }
              } else {
                B.tag(tid, `${ten} · chưa thử`);
              }
            });
            return;
          }
          const p = (B.data && B.data.phutB1) || B.opts.phutB1 || PHUT_MAC_DINH;
          if (A && A.kind === 'b3') {
            B.tag('tRef', 'Chưa ngâm · đang thử AgNO₃');
            B.tag('tExp', `Đã ngâm ${p} phút · đang thử AgNO₃`);
            return;
          }
          if (B.data && B.data.daThuAg && B.data.kqExp) {
            const kqExp = B.data.kqExp;
            B.vessel.tExp.look(mixHex(MAU.trong, MAU.agbr, TY_LE_PHA_MAU_AGBR), DO_DUC_KET_TUA);
            B.vessel.tExp.ppt?.(kqExp.pptK, MAU.agbr);
            B.vessel.tRef.look(MAU.trong, DO_DUC_TRONG);
            B.vessel.tRef.ppt?.(0);
            B.tag('tRef', 'Chưa ngâm · không kết tủa');
            B.tag('tExp', `Đã ngâm ${p} phút · ${kqExp.hienTuong}`);
          } else if (B.st.hno3_3) {
            B.tag('tRef', 'Chưa ngâm · đã trung hoà');
            B.tag('tExp', `Đã ngâm ${p} phút · đã trung hoà`);
          } else {
            B.tag('tRef', 'Chưa ngâm · từ B1');
            B.tag('tExp', `Đã ngâm ${p} phút · từ B1`);
          }
        },
        row(B) {
          if (B.opts.exam) return null;
          const p = (B.data && B.data.phutB1) || PHUT_MAC_DINH;
          const kqExp = (B.data && B.data.kqExp) || thuAgNO3(thuyPhan(p));
          return {
            key: 'b2_' + p,
            phut: p,
            condB2: `${p} phút`,
            expB2: kqExp.hienTuong,
            refB2: 'không kết tủa',
            mgB2: `${fmt(kqExp.agbrMg, 2)} mg`,
          };
        },
        read(B) {
          if (B.opts.exam) {
            const gan = (B.data && B.data.gan) || {};
            return {
              label: 'Sát hạch hai ống mất nhãn X và Y',
              big: B.data.examOk ? 'ĐẠT' : B.data.examSai ? 'Chưa đúng' : B.data.daThuAg ? 'Gán nhãn' : 'Chưa thử',
              unit: B.data.examOk ? '2/2 đúng' : '',
              cells: [
                ['Phép thử', B.data.daThuAg ? 'đã nhỏ AgNO₃' : 'chưa nhỏ'],
                ['Ống X', gan.X ? nhanCongThuc(gan.X) : 'chưa gán'],
                ['Ống Y', gan.Y ? nhanCongThuc(gan.Y) : 'chưa gán'],
              ],
            };
          }
          const p = (B.data && B.data.phutB1) || B.opts.phutB1 || PHUT_MAC_DINH;
          const kqExp = B.data && B.data.kqExp;
          return {
            label: 'Khối lượng AgBr tính theo mô hình',
            big: kqExp ? fmt(kqExp.agbrMg, 2) : '–',
            unit: kqExp ? 'mg' : '',
            cells: [
              ['Mẫu từ B1', `đã ngâm ${p} phút`],
              ['Trung hoà', B.st.hno3_3 ? 'đã nhỏ HNO₃' : 'chưa trung hoà'],
              ['Ống chưa ngâm', B.data && B.data.daThuAg ? 'không kết tủa' : 'chưa thử AgNO₃'],
            ],
          };
        },
      },
    },
  ],
};
