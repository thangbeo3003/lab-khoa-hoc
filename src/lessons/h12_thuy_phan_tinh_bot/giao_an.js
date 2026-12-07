/* GIÁO ÁN bài CHEM12-15 · Thuỷ phân tinh bột (Hoá 12 · Chương 2 · Bài 6 · tr. 29).
   Một giáo án dùng chung cho cả 2D (flat/labset2d.js) và 3D (kit/labset.js).
   Mọi con số và phép tính hoá học lấy từ model.js; dữ kiện và nguồn ghi ở facts.md. */

import {
  KE, SINK, WASH, WASTE, rinse, giaOng, hole,
} from '../../kit/khuon_ban.js';
import {
  DROP_ML, SPEED, PHUT_SANG_GIAY,
  C_TB, V_GOC, GIOT_ACID_GOC, C_ACID, V_GOC_SAU_ACID, V_TRICH,
  C_I2, GIOT_I2_B2, GIOT_I2_SH,
  C_NAOH, GIOT_NAOH, C_CUSO4, GIOT_CUSO4,
  V_SH, C_SH, PPT_MAX, MOL_CUOH2_CHUAN,
  NHIET_PHONG, MUC_NHIET, MUC_PHUT, NHIET_MAC_DINH, PHUT_MAC_DINH, CHUAN_B1,
  NHAN_SH, DS_SAT_HACH, WASTE_ML, CAO_COC, MUC_NUOC_COC,
  MAU, HIEN_THI, EQ_B1, EQ_B2, EQ_B3,
  phaMauHex, mauDungDich, hThuyPhan, thuyPhan, thuIodine, thuCuOH2,
  xao, seedMoi, seedPhien, thuSatHach, kiemNhan, datDieuKienB2,
} from './model.js';

export {
  DROP_ML, SPEED, PHUT_SANG_GIAY,
  C_TB, V_GOC, GIOT_ACID_GOC, C_ACID, V_GOC_SAU_ACID, V_TRICH,
  C_I2, GIOT_I2_B2, GIOT_I2_SH,
  C_NAOH, GIOT_NAOH, C_CUSO4, GIOT_CUSO4,
  V_SH, C_SH, PPT_MAX, MOL_CUOH2_CHUAN,
  NHIET_PHONG, MUC_NHIET, MUC_PHUT, NHIET_MAC_DINH, PHUT_MAC_DINH, CHUAN_B1,
  NHAN_SH, DS_SAT_HACH, WASTE_ML, MAU, HIEN_THI, EQ_B1, EQ_B2, EQ_B3,
  mauDungDich, hThuyPhan, thuyPhan, thuIodine, thuCuOH2,
  xao, seedMoi, seedPhien, thuSatHach, kiemNhan, datDieuKienB2,
};

const clamp = (x) => Math.min(1, Math.max(0, x));
const sm = (p) => p * p * (3 - 2 * p);
const fmt = (x, d = 1) => Number(x).toFixed(d).replace('.', ',');
const nowMs = () => (globalThis.performance ? globalThis.performance.now() : Date.now());

const setT = (B, t, last = false) => {
  const now = nowMs();
  if (!last && B._tAt && now - B._tAt < HIEN_THI.nhipDongHoMs) return;
  B._tAt = now;
  B.clock(t);
};

export const COLS_IOD = {
  buoc3: ['Chế độ đun B1', 'Ống thí nghiệm (+ I₂)', 'Ống đối chứng (+ I₂)', 'Mức thuỷ phân (mô hình)'],
  buoc5: ['Ống', 'Màu sau khi nhỏ I₂', 'Nhãn đã chọn', 'Kết quả'],
};

export const VIEC_IOD = {
  buoc3: ['thuI2'],
  buoc5: ['thuSH', 'nX', 'nY', 'nZ'],
};

const NOTE_DUN = 'Acid nóng gây bỏng da, mắt: đun cách thuỷ trong cốc nước nóng, không hướng miệng ống nghiệm về phía người, đeo kính và găng tay; để nguội trước khi lấy mẫu thử.';
const NOTE_IOD = 'Nước I₂ làm ố da và kích ứng mắt; hỗn hợp từ B1 còn chứa H₂SO₄ loãng: đeo kính, găng tay và đổ dung dịch sau thử vào cốc thải.';
const NOTE_SP = 'H₂SO₄ và NaOH ăn da, gây bỏng; muối đồng không đổ xuống cống: đeo kính, găng tay và đổ toàn bộ dung dịch, kết tủa sau thử vào cốc thải.';

export const meta = {
  id: 'h12_thuy_phan_tinh_bot',
  grade: 'Hoá 12',
  layout: 'full',
  book: {
    code: 'CHEM12-15',
    series: 'Kết nối tri thức',
    chapter: 2,
    chapterTitle: 'Carbohydrate',
    lesson: 6,
    lessonTitle: 'Tinh bột và cellulose',
    pages: '29',
  },
  title: 'Thuỷ phân tinh bột: theo dõi bằng I₂ và thử sản phẩm',
  equation: EQ_B1,
  mainQuestion: 'Khi đun nóng hồ tinh bột với dung dịch H₂SO₄, mạch tinh bột biến đổi theo thời gian và nhiệt độ như thế nào, làm sao biết tinh bột đã thuỷ phân hết và sản phẩm tạo thành có tính chất gì khác tinh bột?',
  chain: [
    ['B1 · Đun với H₂SO₄', 'cắt mạch tinh bột khi đun cách thuỷ'],
    ['B2 · Thử I₂', 'màu xanh tím nhạt dần rồi biến mất'],
    ['B3 · Thử Cu(OH)₂', 'sản phẩm hoà tan kết tủa thành xanh lam'],
    ['Sát hạch', 'nhận biết 3 mức độ thuỷ phân'],
  ],
  disclaimer: 'Bản dựng thử, chưa có giáo viên duyệt. Thí nghiệm theo bài 6 Hoá 12 Kết nối tri thức (lấy qua mô tả của dự án, chưa đối chiếu sách in). Nồng độ hồ tinh bột, số giọt hoá chất, các mức nhiệt độ, tốc độ thuỷ phân và màu sắc hiển thị là số liệu minh hoạ do bài tự đặt (thời gian chạy trên màn hình đã tua nhanh).',
};

export const steps = [
  {
    short: 'Xem cả phòng',
    bench: null,
    link: [0, 1, 2, 3],
    q: 'Tinh bột và glucose cùng nguồn gốc carbohydrate, vậy khi đun hồ tinh bột với acid trong phòng thí nghiệm, làm sao biết tinh bột đã chuyển hết thành glucose?',
    todo: 'Kéo để xoay nhìn quanh phòng, hoặc chạm vào một bàn để tới gần.',
    goal: 'Xoay nhìn quanh phòng, hoặc chạm vào một bàn để tới gần.',
  },
  {
    short: 'B1 · Đun với H₂SO₄',
    bench: 'dun',
    link: 0,
    eq: EQ_B1,
    q: 'Thêm H₂SO₄ vào hai ống hồ tinh bột rồi chỉ ngâm ống thí nghiệm trong cốc nước nóng: nhìn bằng mắt thường có biết tinh bột đã thuỷ phân hết chưa?',
    todo: `Nhỏ ${GIOT_ACID_GOC} giọt H₂SO₄ ${fmt(C_ACID, 1)} M vào cả hai ống, chọn nhiệt độ cốc nước và thời gian ngâm, rồi ngâm ống thí nghiệm vào cốc nước. Xong lượt đầu thì sang B2 thử I₂; sau đó quay lại B1 Làm lại và đổi mốc thời gian hoặc nhiệt độ để so sánh.`,
    goal: 'Thêm H₂SO₄, chọn nhiệt độ cùng thời gian và ngâm ống thí nghiệm trong cốc nước nóng.',
  },
  {
    short: 'B2 · Thử I₂',
    bench: 'iod',
    link: 1,
    eq: EQ_B2,
    q: `Nhỏ nước I₂ vào hai phần mẫu nguội trích từ B1, màu sắc của ống thí nghiệm khác ống đối chứng ${NHIET_PHONG} °C thế nào khi đổi thời gian và nhiệt độ?`,
    todo: `Nhỏ ${GIOT_I2_B2} giọt nước I₂ ${fmt(C_I2, 2)} M vào cả hai ống và so màu. Quay lại B1 giữ cùng một nhiệt độ và đổi mốc thời gian (ít nhất một cặp cùng nhiệt, khác thời gian) rồi thử lại ở B2 tới khi ống thí nghiệm mất màu xanh tím, chuyển sang vàng nâu nhạt.`,
    goal: 'Thử nước I₂ ở ít nhất một cặp lượt cùng nhiệt độ, khác thời gian (gồm lượt còn màu tím và lượt vàng nâu nhạt).',
  },
  {
    short: 'B3 · Thử Cu(OH)₂',
    bench: 'sp',
    link: 2,
    eq: EQ_B3,
    q: 'Lấy phần mẫu sạch (chưa nhỏ I₂) từ lượt đun B1, trung hoà acid bằng NaOH dư rồi tạo kết tủa Cu(OH)₂ và lắc đều: ống nào hoà tan được kết tủa?',
    todo: `Nhỏ ${GIOT_NAOH} giọt NaOH ${fmt(C_NAOH, 1)} M, nhỏ ${GIOT_CUSO4} giọt CuSO₄ ${fmt(C_CUSO4, 1)} M, rồi lắc đều cả hai ống để quan sát kết tủa và màu dung dịch.`,
    goal: 'Trung hoà acid bằng NaOH dư, tạo Cu(OH)₂ bằng CuSO₄ và lắc đều hai ống.',
  },
  {
    short: 'Sát hạch',
    bench: 'iod',
    link: 3,
    eq: '', /* S23: ẩn trước khi đạt */
    eqSauDat: EQ_B2,
    q: `Ba ống X, Y, Z ở ${NHIET_PHONG} °C chứa ba mẫu ở các mức độ thuỷ phân khác nhau đã mất nhãn. Hãy dùng nước I₂ để xác định đúng từng ống.`,
    todo: `Nhỏ ${GIOT_I2_SH} giọt nước I₂ ${fmt(C_I2, 2)} M vào cả 3 ống X, Y, Z, quan sát màu rồi gán đúng nhãn cho cả ba ống.`,
    goal: 'Thử nước I₂ cho cả 3 ống X, Y, Z và gán đúng cả bộ 3 nhãn.',
  },
];

export const MIX = {
  tu: [
    [
      'Thuỷ phân tinh bột',
      'Phản ứng cắt các liên kết giữa những mắt xích C₆H₁₀O₅ trong mạch tinh bột nhờ nước khi đun nóng có xúc tác acid (H⁺), tạo dần các mạch ngắn hơn rồi thành glucose (C₆H₁₂O₆).',
    ],
    [
      'Đun cách thuỷ',
      'Đặt ống nghiệm trong cốc nước nóng ở nhiệt độ cố định (60–95 °C) thay vì hơ trực tiếp trên ngọn lửa, giúp nhiệt phân bố đều và hạn chế dung dịch acid sôi trào gây bỏng.',
    ],
    [
      'Phức màu xanh tím với I₂',
      `Mạch amylose trong tinh bột có dạng xoắn, giữ được các phân tử I₂ ở bên trong tạo màu xanh tím đậm; khi mạch xoắn bị cắt ngắn hết thành C₆H₁₂O₆ thì màu xanh tím biến mất. Phức tinh bột – I₂ cũng mất màu khi nóng nên phải để nguội mẫu về ${NHIET_PHONG} °C trước khi nhỏ I₂.`,
    ],
    [
      'Mức độ thuỷ phân (mô hình)',
      'Phần trăm mắt xích tinh bột đã bị cắt thành C₆H₁₂O₆ do mô hình động học minh hoạ tính theo nhiệt độ và thời gian ngâm.',
    ],
    [
      'Trung hoà acid trước khi thử Cu(OH)₂',
      'H₂SO₄ xúc tác không mất đi sau khi đun, nên ở B3 phải thêm dư NaOH để trung hoà hết H₂SO₄ rồi mới tạo được kết tủa Cu(OH)₂ với CuSO₄.',
    ],
  ],
  parts: [
    {
      name: 'Đặt vấn đề',
      sub: 'Ba bàn nối chuỗi thuỷ phân, thử I₂ và thử Cu(OH)₂',
      scenes: [{ n: 'Khám phá phòng thí nghiệm', steps: [0] }],
    },
    {
      name: 'Tiến hành thí nghiệm',
      sub: 'Đun với acid, thử I₂ theo thời gian rồi thử sản phẩm',
      kind: 'quytrinh',
      scenes: [
        {
          n: 'Đun cách thuỷ hồ tinh bột với H₂SO₄',
          sub: `Ngâm 60–95 °C trong 4–16 phút, đối chứng ${NHIET_PHONG} °C`,
          kq: 'xong ngâm',
          steps: [1],
          cot: ['nhietB1', 'tgB1', 'expB1', 'refB1'],
        },
        {
          n: 'Thử nước I₂ theo thời gian và nhiệt độ',
          sub: 'So màu theo cặp cùng nhiệt, khác thời gian',
          kq: 'mất xanh tím',
          can: 'san_pham',
          steps: [2],
          cot: ['cheDoB2', 'expB2', 'refB2', 'mucB2'],
        },
        {
          n: 'Trung hoà acid và thử sản phẩm bằng Cu(OH)₂',
          sub: 'Thêm NaOH dư, CuSO₄ rồi lắc đều',
          kq: 'tan thành xanh lam',
          can: 'san_pham',
          steps: [3],
          cot: ['cheDoB3', 'expB3', 'refB3', 'tanB3'],
        },
      ],
      sum: 'Đun nóng hồ tinh bột với acid cắt dần mạch tinh bột thành C₆H₁₂O₆: màu xanh tím với I₂ nhạt dần rồi biến mất theo thời gian và nhiệt độ, còn dung dịch sau trung hoà hoà tan được Cu(OH)₂ thành màu xanh lam đậm.',
    },
    {
      name: 'Giải thích',
      sub: 'Cấu trúc mạch xoắn amylose và tính chất của C₆H₁₂O₆',
      scenes: [
        {
          n: 'Vì sao mất màu I₂ và hoà tan Cu(OH)₂',
          id: 'vi-sao',
          giai: {
            buoc: 2, /* chỉ số mảng steps, đếm từ 0: bước 3 trên lộ trình (bàn iod) */
            q: 'Vì sao màu xanh tím với I₂ biến mất khi đun lâu hồ tinh bột với H₂SO₄, và vì sao dung dịch sau thuỷ phân lại hoà tan được Cu(OH)₂?',
            doc: [
              'Phân tử tinh bột gồm nhiều mắt xích C₆H₁₀O₅ nối thành mạch dài; riêng mạch amylose cuộn xoắn trong không gian nên giữ được các phân tử I₂ ở bên trong, tạo phức màu xanh tím đậm. Khi đun nóng với dung dịch H₂SO₄, ion H⁺ xúc tác cho nước cắt dần các liên kết trong mạch tinh bột thành các đoạn ngắn hơn rồi cuối cùng thành các phân tử glucose (C₆H₁₂O₆). Nhiệt độ càng cao và thời gian đun càng dài, mạch xoắn amylose bị phá vỡ càng nhiều nên màu xanh tím với I₂ nhạt dần rồi biến mất hẳn.',
              'Hồ tinh bột ban đầu không hoà tan được Cu(OH)₂ ở nhiệt độ thường. Sau khi thuỷ phân tạo thành C₆H₁₂O₆ mang nhiều nhóm –OH kề nhau, chỉ cần trung hoà hết H₂SO₄ xúc tác bằng NaOH dư rồi tạo kết tủa Cu(OH)₂ và lắc nhẹ, kết tủa sẽ tan tạo phức đồng màu xanh lam đậm — xác nhận sản phẩm thuỷ phân đã hình thành.',
            ],
            luu: 'Mở tab Số liệu để đối chiếu màu I₂ ở B2 và lượng Cu(OH)₂ đã tan ở B3 giữa các mốc thời gian và nhiệt độ đã chạy ở B1.',
          },
        },
      ],
      sum: 'Mạch xoắn amylose bị cắt dần làm mất phức màu xanh tím với I₂ và giải phóng C₆H₁₂O₆ có nhiều nhóm –OH kề nhau hoà tan được Cu(OH)₂.',
    },
    {
      name: 'Vận dụng',
      sub: 'Nhận biết ba mẫu ở ba mức độ thuỷ phân',
      scenes: [
        {
          n: 'Ba ống mất nhãn ở ba mức độ thuỷ phân',
          sub: 'Thử nước I₂ rồi gán nhãn X, Y, Z',
          kq: 'đúng X, Y, Z',
          steps: [4],
          cot: ['ong', 'mauSH', 'nhanGan', 'ketQua'],
        },
      ],
      sum: 'Màu sắc khi thử nước I₂ ở nhiệt độ thường cho phép nhận biết ngay mẫu chưa thuỷ phân, thuỷ phân một phần hay đã hết tinh bột (I₂ không còn xanh tím).',
    },
  ],
  tongKet: 'Tinh bột thuỷ phân trong môi trường acid khi đun nóng tạo thành C₆H₁₂O₆: quá trình cắt mạch diễn ra nhanh hơn khi tăng nhiệt độ và kéo dài thời gian, được nhận biết bằng sự mất màu xanh tím với I₂ và khả năng hoà tan Cu(OH)₂ tạo dung dịch xanh lam đậm sau khi trung hoà acid.',
};

const RINSE = rinse(WASTE_ML);
const ongThamGia = (B, tid) => !B.solo || B.solo === tid;

let SEQ = 0;
const nextSeq = () => ++SEQ;

function layB1(B) {
  const src = B.opts && B.opts.b1;
  if (src && src.nhiet != null && src.phut != null) return src;
  return thuyPhan(CHUAN_B1.nhiet, CHUAN_B1.tg);
}

function ghiSuKienSH(B) {
  const gan = (B.data && B.data.gan) || { X: null, Y: null, Z: null };
  const kqSH = (B.data && B.data.kqSH) || {};
  const seed = B.opts.seed ?? (B.data && B.data.seed) ?? seedPhien();
  const dapAn = xao(seed);
  const ok = !!(B.data && B.data.examOk);
  B.data.suKien = {
    seq: nextSeq(),
    exam: true,
    rows: ['X', 'Y', 'Z'].map((ky) => ({
      key: 'ong_' + ky,
      ong: 'Ống ' + ky,
      mauSH: kqSH[ky] ? kqSH[ky].mauTen : 'chưa thử',
      nhanGan: gan[ky] ? NHAN_SH[gan[ky]] : '—',
      ketQua: ok ? NHAN_SH[dapAn[ky]] : '', /* S23: cột Kết quả để trống tới khi đạt */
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
    overview: { target: [0, 2.5, -2.5], w: 30.0, h: 21.0, el: 22, az: 0, fov: 40, maxDist: 80, cy: 0.5 },
  },
  benches: [
    /* ---------- Bàn 1 · dun: Đun cách thuỷ hồ tinh bột với H₂SO₄ (bước 2 · B1) ---------- */
    {
      id: 'dun',
      name: 'Bàn 1 · Đun cách thuỷ với H₂SO₄',
      short: 'Đun với H₂SO₄',
      color: MAU.banDun,
      at: [-9.0, -5.9],
      ref: { nhiet: NHIET_MAC_DINH, tg: PHUT_MAC_DINH },
      prefill: true,
      closeup: true,
      closeupHold: HIEN_THI.giuCanCanhS,
      eq: EQ_B1,
      cond: `mỗi ống ${fmt(V_GOC, 1)} mL hồ tinh bột ${fmt(C_TB, 2)} M + ${GIOT_ACID_GOC} giọt H₂SO₄ ${fmt(C_ACID, 1)} M · chỉ khác nhiệt độ (${NHIET_PHONG} °C với cốc nước nóng) và thời gian ngâm`,
      text: `Hai ống nghiệm có sẵn ${fmt(V_GOC, 1)} mL hồ tinh bột ${fmt(C_TB, 2)} M. Nhỏ H₂SO₄ vào cả hai ống, chọn nhiệt độ cốc nước và thời gian ngâm rồi ngâm ống thí nghiệm (ống đối chứng giữ trên giá ở ${NHIET_PHONG} °C).`,
      note: NOTE_DUN,
      view: { target: [0, 1.05, 0.25], w: 8.2, h: 2.9, el: 25, az: -4 },
      items: [
        KE,
        giaOng('ong'),
        {
          id: 'tRef',
          kind: 'tube',
          at: hole(0, 1),
          tag: `Đối chứng · ${NHIET_PHONG} °C · ${fmt(V_GOC, 1)} mL`,
          role: `ống đối chứng chứa sẵn ${fmt(V_GOC, 1)} mL hồ tinh bột, giữ ở ${NHIET_PHONG} °C`,
          lop: 'giua',
          tram: 'ong',
        },
        {
          id: 'tExp',
          kind: 'tube',
          at: hole(0, 3),
          tag: `Thí nghiệm · ${NHIET_MAC_DINH} °C · ${PHUT_MAC_DINH} phút · ${fmt(V_GOC, 1)} mL`,
          role: `ống thí nghiệm chứa sẵn ${fmt(V_GOC, 1)} mL hồ tinh bột để ngâm trong cốc nước nóng`,
          lop: 'giua',
          tram: 'ong',
        },
        {
          id: 'acid',
          kind: 'dropper',
          at: [1.5, -0.85],
          opts: { title: 'H₂SO₄', sub: `${fmt(C_ACID, 1)} M`, name: 'Sulfuric acid loãng', pip: true, clear: true },
          tag: `H₂SO₄ ${fmt(C_ACID, 1)} M`,
          role: 'lọ dung dịch H₂SO₄ loãng xúc tác thuỷ phân, có ống hút rời',
          lop: 'sau',
          tram: 'thu',
        },
        {
          id: 'bath',
          kind: 'beaker',
          at: [-0.8, 0.25],
          opts: { h: CAO_COC, fill: MUC_NUOC_COC, khoi: true },
          tag: `H₂O · ${NHIET_MAC_DINH} °C`,
          role: 'cốc nước pha sẵn theo mức nhiệt đã chọn để đun cách thuỷ',
          lop: 'truoc',
        },
        {
          id: 'timer',
          kind: 'timer',
          at: [0, 1.0],
          tag: 'Đồng hồ',
          say: 'Đồng hồ tự chạy khi ngâm ống thí nghiệm vào cốc nước nóng.',
          role: 'đồng hồ bấm giờ theo dõi thời gian đun cách thuỷ',
          lop: 'truoc',
          tram: 'ong',
        },
        SINK, WASH, WASTE,
      ],
      init(B) {
        B.data = { daNho: { tRef: false, tExp: false } };
        ['tRef', 'tExp'].forEach((tid) => {
          const v = B.vessel[tid];
          v.mL(V_GOC);
          v.look(mauDungDich(0), HIEN_THI.doDucHo);
          v.ppt?.(0);
        });
        B.clock(0);
      },
      steps: [
        {
          id: 'nhoAcid',
          role: 'prepare',
          verb: 'drip',
          item: 'acid',
          into: ['tRef', 'tExp'],
          n: GIOT_ACID_GOC,
          dropMl: DROP_ML,
          drop: MAU.trong,
          label: `Nhỏ ${GIOT_ACID_GOC} giọt H₂SO₄ ${fmt(C_ACID, 1)} M vào cả hai ống`,
          apply(B) {
            ['tRef', 'tExp'].forEach((tid) => {
              if (!ongThamGia(B, tid)) return;
              B.data.daNho[tid] = true;
              B.vessel[tid].mL(V_GOC_SAU_ACID);
              B.vessel[tid].look(mauDungDich(0), HIEN_THI.doDucHo);
            });
            B.d.chem.show(B);
          },
        },
        {
          id: 'nhiet',
          role: 'choose',
          var: 'nhiet',
          repeat: true,
          needs: ['nhoAcid'],
          until: 'ngam',
          verb: 'none',
          items: ['bath'],
          label: 'Chọn nhiệt độ cốc nước',
          options: MUC_NHIET.map((t) => ({
            v: t,
            label: `${t} °C`,
            off: (B) => !!(B.st.ngam || B.run),
          })),
          guard(B) {
            if (B.st.ngam || B.run) return 'Đã ngâm xong lượt này. Bấm Làm lại để rửa ống trước khi đổi nhiệt độ.';
            return null;
          },
          apply(B) {
            B.d.chem.show(B);
          },
        },
        {
          id: 'tg',
          role: 'choose',
          var: 'tg',
          repeat: true,
          needs: ['nhoAcid'],
          until: 'ngam',
          verb: 'none',
          label: 'Chọn thời gian ngâm cách thuỷ',
          options: MUC_PHUT.map((p) => ({
            v: p,
            label: `${p} phút`,
            off: (B) => !!(B.st.ngam || B.run),
          })),
          guard(B) {
            if (B.st.ngam || B.run) return 'Đã ngâm xong lượt này. Bấm Làm lại để rửa ống trước khi đổi thời gian.';
            return null;
          },
          apply(B) {
            B.d.chem.show(B);
          },
        },
        {
          id: 'ngam',
          role: 'start',
          verb: 'dip',
          item: 'bath',
          vessels: ['tExp'],
          items: ['timer', 'tExp'],
          needs: ['nhoAcid'],
          label: 'Ngâm ống thí nghiệm vào cốc nước (đồng hồ chạy)',
          guard(B) {
            if (B.solo === 'tRef') return 'Ống đối chứng giữ trên giá ở 25 °C, không ngâm vào cốc nước nóng.';
            return null;
          },
        },
      ],
      rinse: RINSE,
      cols: ['Nhiệt độ', 'Thời gian', 'Ống thí nghiệm', `Ống đối chứng (${NHIET_PHONG} °C)`],
      chem: {
        window(B) {
          return (B.level.tg || PHUT_MAC_DINH) * PHUT_SANG_GIAY;
        },
        speed: SPEED,
        marks(B) {
          const w = this.window(B);
          const T = B.level.nhiet || NHIET_MAC_DINH;
          const p = B.level.tg || PHUT_MAC_DINH;
          const say = B.solo === 'tExp'
            ? `Đã ngâm xong ống thí nghiệm ${p} phút ở ${T} °C: nhìn bằng mắt thường dung dịch vẫn không màu hơi mờ nhẹ.`
            : `Đã ngâm xong ${p} phút ở ${T} °C: nhìn bằng mắt thường cả hai ống vẫn không màu hơi mờ nhẹ. Sang B2 để thử nước I₂.`;
          return [{
            tag: 'tExp',
            ring: 'tExp',
            at: w * 0.985,
            say,
          }];
        },
        show(B) {
          const T = B.level.nhiet || NHIET_MAC_DINH;
          const p = B.level.tg || PHUT_MAC_DINH;
          const fin = !!(B.run && B.run.done);
          const dangNgam = !!(B.run && !B.run.done);
          const vRef = B.data && B.data.daNho && B.data.daNho.tRef ? V_GOC_SAU_ACID : V_GOC;
          const vExp = B.data && B.data.daNho && B.data.daNho.tExp ? V_GOC_SAU_ACID : V_GOC;

          B.tag('bath', `H₂O · ${T} °C`);
          B.tag('tRef', fin && ongThamGia(B, 'tRef')
            ? `Đối chứng · ${NHIET_PHONG} °C · chưa rõ bằng mắt`
            : `Đối chứng · ${NHIET_PHONG} °C · ${fmt(vRef, 1)} mL`);
          B.tag('tExp', fin && ongThamGia(B, 'tExp')
            ? `Thí nghiệm · ${T} °C · ${p} phút · xong ngâm`
            : dangNgam && ongThamGia(B, 'tExp')
              ? `Thí nghiệm · ${T} °C · ${p} phút · đang ngâm`
              : `Thí nghiệm · ${T} °C · ${p} phút · ${fmt(vExp, 1)} mL`);

          if (fin && ongThamGia(B, 'tExp')) {
            const h = hThuyPhan(T, p);
            B.vessel.tExp.mL(V_GOC_SAU_ACID);
            B.vessel.tExp.look(mauDungDich(h), HIEN_THI.doDucHo - (HIEN_THI.doDucHo - HIEN_THI.doDucTrong) * h);
          }
        },
        frame(B, t) {
          const w = this.window(B);
          const T = B.level.nhiet || NHIET_MAC_DINH;
          const tCur = Math.min(t, w);
          const fin = t >= w;
          if (ongThamGia(B, 'tExp')) {
            const h = hThuyPhan(T, tCur / PHUT_SANG_GIAY);
            B.vessel.tExp.look(mauDungDich(h), HIEN_THI.doDucHo - (HIEN_THI.doDucHo - HIEN_THI.doDucTrong) * h);
          }
          if (ongThamGia(B, 'tRef')) {
            B.vessel.tRef.look(mauDungDich(0), HIEN_THI.doDucHo);
          }
          B.fizz('bath', fin ? 0 : HIEN_THI.hoiCocNong);
          setT(B, tCur, fin);
          this.show(B);
          return { done: fin };
        },
        row(B) {
          const T = B.level.nhiet || NHIET_MAC_DINH;
          const p = B.level.tg || PHUT_MAC_DINH;
          return {
            key: `b1_${T}_${p}` + (B.solo ? `_${B.solo}` : ''),
            nhiet: T,
            tg: p,
            solo: B.solo || null,
            level: { ...B.level },
            nhietB1: `${T} °C`,
            tgB1: `${p} phút`,
            expB1: ongThamGia(B, 'tExp') ? 'không màu, hơi mờ nhẹ' : '—',
            refB1: ongThamGia(B, 'tRef') ? 'không màu, hơi mờ nhẹ' : '—',
          };
        },
        read(B) {
          const w = this.window(B);
          const T = B.level.nhiet || NHIET_MAC_DINH;
          const tCur = B.run ? Math.min(B.run.t, w) : 0;
          const fin = !!(B.run && B.run.done);
          return {
            label: 'Đồng hồ thời gian ngâm cách thuỷ',
            big: fmt(tCur / PHUT_SANG_GIAY, 1),
            unit: 'phút',
            cells: [
              ['Nhiệt độ ngâm', `${T} °C`],
              ['Đối chứng', `${NHIET_PHONG} °C (trên giá)`],
              ['Quan sát mắt thường', fin ? 'chưa rõ bằng mắt' : B.run ? 'đang ngâm…' : 'chưa ngâm'],
            ],
          };
        },
      },
    },

    /* ---------- Bàn 2 · iod: Thử nước I₂ (bước 3 · B2) & Sát hạch 3 mẫu ẩn (bước 5) ---------- */
    {
      id: 'iod',
      name: 'Bàn 2 · Thử nước I₂',
      short: 'Thử I₂',
      color: MAU.banIod,
      at: [9.0, -5.9],
      prefill: true,
      closeup: true,
      closeupHold: HIEN_THI.giuCanCanhS,
      eq: EQ_B2,
      cond: (B) => (B.opts.exam
        ? `3 ống mẫu mất nhãn X, Y, Z ở ${NHIET_PHONG} °C (mỗi ống ${fmt(V_SH, 1)} mL + ${GIOT_I2_SH} giọt nước I₂ ${fmt(C_I2, 2)} M) · chỉ khác mức độ thuỷ phân trong ống`
        : `hai phần trích nguội ${fmt(V_TRICH, 1)} mL từ B1 + ${GIOT_I2_B2} giọt nước I₂ ${fmt(C_I2, 2)} M ở ${NHIET_PHONG} °C · chỉ khác chế độ đun ở B1`),
      text: `Bước 3: nhỏ ${GIOT_I2_B2} giọt nước I₂ vào hai phần trích nguội từ B1 ở ${NHIET_PHONG} °C để theo dõi lượng tinh bột còn lại. Bước 5: thử 3 ống mẫu mất nhãn X, Y, Z rồi gán đúng bộ 3 nhãn.`,
      note: NOTE_IOD,
      view: { target: [0, 1.05, 0.25], w: 8.2, h: 2.9, el: 25, az: 4 },
      items: [
        KE,
        giaOng('ong'),
        {
          id: 'tRef',
          kind: 'tube',
          at: hole(0, 1),
          tag: `Đối chứng · ${NHIET_PHONG} °C · ${fmt(V_TRICH, 1)} mL`,
          role: 'phần trích nguội từ ống đối chứng chưa đun ở B1',
          lop: 'giua',
          tram: 'ong',
          show: (B) => !B.opts.exam,
        },
        {
          id: 'tExp',
          kind: 'tube',
          at: hole(0, 3),
          tag: `Thí nghiệm · ${CHUAN_B1.nhiet} °C · ${CHUAN_B1.tg} phút · ${fmt(V_TRICH, 1)} mL`,
          role: 'phần trích nguội từ ống thí nghiệm đã đun ở B1',
          lop: 'giua',
          tram: 'ong',
          show: (B) => !B.opts.exam,
        },
        {
          id: 'tX',
          kind: 'tube',
          at: hole(0, 0),
          tag: `Ống X · mẫu ẩn · ${fmt(V_SH, 1)} mL`,
          role: 'ống mẫu ẩn X ở 25 °C',
          lop: 'giua',
          tram: 'ong',
          show: (B) => !!B.opts.exam,
        },
        {
          id: 'tY',
          kind: 'tube',
          at: hole(0, 2),
          tag: `Ống Y · mẫu ẩn · ${fmt(V_SH, 1)} mL`,
          role: 'ống mẫu ẩn Y ở 25 °C',
          lop: 'giua',
          tram: 'ong',
          show: (B) => !!B.opts.exam,
        },
        {
          id: 'tZ',
          kind: 'tube',
          at: hole(0, 4),
          tag: `Ống Z · mẫu ẩn · ${fmt(V_SH, 1)} mL`,
          role: 'ống mẫu ẩn Z ở 25 °C',
          lop: 'giua',
          tram: 'ong',
          show: (B) => !!B.opts.exam,
        },
        {
          id: 'i2',
          kind: 'dropper',
          at: [1.5, -0.85],
          opts: { title: 'I₂', sub: `${fmt(C_I2, 2)} M`, name: 'Nước iodine (trong KI)', pip: true },
          tag: `Nước I₂ ${fmt(C_I2, 2)} M`,
          role: 'lọ nâu đựng nước I₂ 0,01 M (trong KI), có ống hút rời',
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
            daThuI2: false,
            daNho: { tX: false, tY: false, tZ: false },
            kqSH: {},
            gan: { X: null, Y: null, Z: null },
            examOk: false,
            examSai: false,
            suKien: null,
          };
          ['tX', 'tY', 'tZ'].forEach((tid) => {
            const v = B.vessel[tid];
            v.mL(V_SH);
            v.look(mauDungDich(0), HIEN_THI.doDucHo); /* đồng nhất màu để không lộ đáp án trước khi thử I₂ */
            v.ppt?.(0);
          });
          ['tRef', 'tExp'].forEach((tid) => {
            B.vessel[tid].setFill(0);
            B.vessel[tid].ppt?.(0);
          });
          return;
        }

        const b1 = layB1(B);
        B.data = {
          exam: false,
          b1,
          b1Ref: thuyPhan(NHIET_PHONG, b1.phut),
          anim: null,
          daThuI2: false,
          daNho: { tRef: false, tExp: false },
          kqExp: null,
          kqRef: null,
          suKien: null,
        };
        B.vessel.tRef.mL(V_TRICH);
        B.vessel.tRef.look(mauDungDich(0), HIEN_THI.doDucHo);
        B.vessel.tRef.ppt?.(0);
        B.vessel.tExp.mL(V_TRICH);
        B.vessel.tExp.look(mauDungDich(b1.h), HIEN_THI.doDucHo - (HIEN_THI.doDucHo - HIEN_THI.doDucTrong) * b1.h);
        B.vessel.tExp.ppt?.(0);
        ['tX', 'tY', 'tZ'].forEach((tid) => {
          B.vessel[tid].setFill(0);
          B.vessel[tid].ppt?.(0);
        });
      },
      steps: [
        /* --- Việc của bước 3 (B2 · Thử I₂) --- */
        {
          id: 'thuI2',
          role: 'start',
          verb: 'drip',
          item: 'i2',
          into: ['tRef', 'tExp'],
          n: GIOT_I2_B2,
          dropMl: DROP_ML,
          drop: MAU.iodLo,
          label: `Nhỏ ${GIOT_I2_B2} giọt nước I₂ ${fmt(C_I2, 2)} M vào cả hai ống`,
          apply(B) {
            const b1 = B.data.b1 || layB1(B);
            const kqExp = thuIodine(b1.h, V_TRICH, GIOT_I2_B2);
            const kqRef = thuIodine(0, V_TRICH, GIOT_I2_B2);
            if (ongThamGia(B, 'tRef')) {
              B.data.daNho.tRef = true;
              B.vessel.tRef.mL(kqRef.vTong);
            }
            if (ongThamGia(B, 'tExp')) {
              B.data.daNho.tExp = true;
              B.vessel.tExp.mL(kqExp.vTong);
            }
            B.data.anim = { kind: 'b2', dur: HIEN_THI.thoiGianHienMauS };
          },
        },

        /* --- Việc của bước 5 (Sát hạch · Ba ống mất nhãn X, Y, Z) --- */
        {
          id: 'thuSH',
          role: 'start',
          off: true,
          verb: 'drip',
          item: 'i2',
          into: ['tX', 'tY', 'tZ'],
          n: GIOT_I2_SH,
          dropMl: DROP_ML,
          drop: MAU.iodLo,
          label: `Nhỏ ${GIOT_I2_SH} giọt nước I₂ ${fmt(C_I2, 2)} M vào 3 ống X, Y, Z`,
          apply(B) {
            ['tX', 'tY', 'tZ'].forEach((tid) => {
              if (!ongThamGia(B, tid)) return;
              B.data.daNho[tid] = true;
              B.vessel[tid].mL(thuSatHach('chua').vTong);
            });
            B.data.anim = { kind: 'b5', dur: HIEN_THI.thoiGianHienMauS };
          },
        },
        ...['X', 'Y', 'Z'].map((ky) => ({
          id: 'n' + ky,
          role: 'choose',
          group: 'nhan',
          off: true,
          free: true,
          var: 'n' + ky,
          repeat: true,
          needs: ['thuSH'],
          until: 'daCham',
          due: (B) => !!B.st.thuSH && !!(B.run && B.run.done) && !B.st['n' + ky] && !B.st.daCham,
          verb: 'none',
          label: `Gán nhãn ống ${ky}`,
          options: DS_SAT_HACH.map((x) => ({
            v: x.key,
            label: x.label,
            off: (B) => !!B.st.daCham || !!(B.run && !B.run.done),
          })),
          guard(B, opt) {
            if (B.run && !B.run.done) return 'Chờ màu trong ba ống ổn định rồi gán nhãn.';
            if (B.st.daCham) return 'Lượt này đã chấm và bị khoá. Bấm Làm lại để thử đề mới.';
            const khac = ['X', 'Y', 'Z'].filter((k) => k !== ky);
            const trungOng = opt && khac.find((k) => B.st['n' + k] && B.level['n' + k] === opt.v);
            if (trungOng) return `Nhãn "${opt.label}" đã gán cho ống ${trungOng}. Mỗi nhãn chỉ gán cho một ống.`;
            return null;
          },
          apply(B) {
            B.data.gan = {
              X: B.st.nX ? B.level.nX : null,
              Y: B.st.nY ? B.level.nY : null,
              Z: B.st.nZ ? B.level.nZ : null,
            };
            if (!B.st.nX || !B.st.nY || !B.st.nZ) {
              ghiSuKienSH(B);
              B.d.chem.show(B);
              return;
            }
            B.st.daCham = true;
            const seed = B.opts.seed ?? B.data.seed;
            const kq = kiemNhan(B.data.gan, seed);
            if (kq.dat) {
              B.data.examOk = true;
              B.data.examSai = false;
              ghiSuKienSH(B);
              B.d.chem.show(B);
              B.say('Chính xác! Bạn đã xác định đúng cả ba ống X, Y và Z.');
            } else {
              B.data.examOk = false;
              B.data.examSai = true;
              ghiSuKienSH(B);
              B.d.chem.show(B);
              B.say('Chưa đúng. Bấm Làm lại để thử đề mới.');
            }
          },
        })),
      ],
      rinse: RINSE,
      cols: COLS_IOD.buoc3,
      chem: {
        speed: 1,
        marks(B) {
          const A = B.data && B.data.anim;
          if (!A) return [];
          if (A.kind === 'b2') {
            const b1 = B.data.b1 || layB1(B);
            const kqExp = thuIodine(b1.h, V_TRICH, GIOT_I2_B2);
            const msg = B.solo === 'tRef'
              ? 'Đã nhỏ nước I₂ vào ống đối chứng 25 °C: dung dịch có màu xanh tím đậm.'
              : B.solo === 'tExp'
                ? `Đã nhỏ nước I₂ vào ống thí nghiệm (${b1.nhiet} °C · ${b1.phut} phút): dung dịch có màu ${kqExp.mauTen}.`
                : `Đã nhỏ nước I₂: ống đối chứng ${NHIET_PHONG} °C màu xanh tím đậm, ống thí nghiệm (${b1.nhiet} °C · ${b1.phut} phút) màu ${kqExp.mauTen}.`;
            return [{
              tag: B.solo === 'tRef' ? 'tRef' : 'tExp',
              ring: B.solo === 'tRef' ? 'tRef' : 'tExp',
              at: Math.max(0.1, A.dur - 0.06),
              say: msg,
            }];
          }
          const ky = B.solo && /^t[XYZ]$/.test(B.solo) ? B.solo.slice(1) : null;
          const seed = B.opts.seed ?? B.data.seed;
          const saySH = ky
            ? `Đã nhỏ nước I₂ vào ống ${ky}: dung dịch có màu ${thuSatHach(xao(seed)[ky], GIOT_I2_SH).mauTen}.`
            : 'Đã nhỏ nước I₂ vào cả 3 ống X, Y, Z. Quan sát màu từng ống rồi gán đủ ba nhãn.';
          return [{
            tag: B.solo || 'tX',
            ring: B.solo || 'tX',
            at: Math.max(0.1, A.dur - 0.06),
            say: saySH,
          }];
        },
        frame(B, t) {
          const A = B.data && B.data.anim;
          if (!A) return { done: true };
          const k = sm(clamp(t / A.dur));
          if (A.kind === 'b2') {
            const b1 = B.data.b1 || layB1(B);
            const kqExp = thuIodine(b1.h, V_TRICH, GIOT_I2_B2);
            const kqRef = thuIodine(0, V_TRICH, GIOT_I2_B2);
            if (ongThamGia(B, 'tRef') && B.data.daNho.tRef) {
              const duc0 = HIEN_THI.doDucHo;
              B.vessel.tRef.look(phaMauHex(mauDungDich(0), kqRef.mauHex, k), duc0 + (kqRef.doDuc - duc0) * k);
            }
            if (ongThamGia(B, 'tExp') && B.data.daNho.tExp) {
              const duc0 = HIEN_THI.doDucHo - (HIEN_THI.doDucHo - HIEN_THI.doDucTrong) * b1.h;
              B.vessel.tExp.look(phaMauHex(mauDungDich(b1.h), kqExp.mauHex, k), duc0 + (kqExp.doDuc - duc0) * k);
            }
            if (t >= A.dur) {
              B.data.daThuI2 = true;
              B.data.kqExp = ongThamGia(B, 'tExp') ? kqExp : null;
              B.data.kqRef = ongThamGia(B, 'tRef') ? kqRef : null;
              B.data.anim = null;
              B.data.suKien = {
                seq: nextSeq(),
                exam: false,
                row: {
                  key: `b2_${b1.nhiet}_${b1.phut}` + (B.solo ? `_${B.solo}` : ''),
                  nhiet: b1.nhiet,
                  tg: b1.phut,
                  h: b1.h,
                  matXanhTim: kqExp.matXanhTim,
                  solo: B.solo || null,
                  cheDoB2: `${b1.nhiet} °C · ${b1.phut} phút`,
                  expB2: ongThamGia(B, 'tExp') ? kqExp.mauTen : '—',
                  refB2: ongThamGia(B, 'tRef') ? kqRef.mauTen : '—',
                  mucB2: `${fmt(b1.h * 100, 1)} %`,
                },
              };
              this.show(B);
              return { done: true };
            }
            this.show(B);
            return { done: false };
          }

          /* Bước 5 · Sát hạch */
          const seed = B.opts.seed ?? B.data.seed;
          const dapAn = xao(seed);
          [['tX', 'X'], ['tY', 'Y'], ['tZ', 'Z']].forEach(([tid, ky]) => {
            if (!ongThamGia(B, tid) || !B.data.daNho[tid]) return;
            const kq = thuSatHach(dapAn[ky], GIOT_I2_SH);
            const duc0 = HIEN_THI.doDucHo;
            B.vessel[tid].look(phaMauHex(mauDungDich(0), kq.mauHex, k), duc0 + (kq.doDuc - duc0) * k);
          });
          if (t >= A.dur) {
            B.data.daThuI2 = true;
            B.data.kqSH = {};
            [['tX', 'X'], ['tY', 'Y'], ['tZ', 'Z']].forEach(([tid, ky]) => {
              if (ongThamGia(B, tid) && B.data.daNho[tid]) {
                B.data.kqSH[ky] = thuSatHach(dapAn[ky], GIOT_I2_SH);
              }
            });
            B.data.anim = null;
            ghiSuKienSH(B);
            this.show(B);
            return { done: true };
          }
          this.show(B);
          return { done: false };
        },
        show(B) {
          const A = B.data && B.data.anim;
          if (B.opts.exam) {
            const kqSH = (B.data && B.data.kqSH) || {};
            const seed = B.opts.seed ?? (B.data && B.data.seed) ?? seedPhien();
            const dapAn = xao(seed);
            [['tX', 'X'], ['tY', 'Y'], ['tZ', 'Z']].forEach(([tid, ky]) => {
              const ten = 'Ống ' + ky;
              if (A && A.kind === 'b5' && ongThamGia(B, tid)) {
                B.tag(tid, `${ten} · đang thử I₂`);
              } else if (B.data && B.data.daThuI2 && kqSH[ky]) {
                const kq = kqSH[ky];
                B.vessel[tid].mL(kq.vTong);
                B.vessel[tid].look(kq.mauHex, kq.doDuc);
                if (B.data.examOk) {
                  B.tag(tid, `${ten} · ${NHAN_SH[dapAn[ky]]} · ${kq.mauTen}`);
                } else {
                  B.tag(tid, `${ten} · ${kq.mauTen}`);
                }
              } else {
                B.tag(tid, `${ten} · mẫu ẩn · ${fmt(V_SH, 1)} mL`);
              }
            });
            return;
          }

          const b1 = (B.data && B.data.b1) || layB1(B);
          const dkExp = `Thí nghiệm · ${b1.nhiet} °C · ${b1.phut} phút`;
          if (A && A.kind === 'b2') {
            B.tag('tRef', ongThamGia(B, 'tRef') ? `Đối chứng · ${NHIET_PHONG} °C · đang thử I₂` : `Đối chứng · ${NHIET_PHONG} °C · ${fmt(V_TRICH, 1)} mL`);
            B.tag('tExp', ongThamGia(B, 'tExp') ? `${dkExp} · đang thử I₂` : `${dkExp} · ${fmt(V_TRICH, 1)} mL`);
            return;
          }
          if (B.data && B.data.daThuI2) {
            if (B.data.kqRef) {
              B.vessel.tRef.mL(B.data.kqRef.vTong);
              B.vessel.tRef.look(B.data.kqRef.mauHex, B.data.kqRef.doDuc);
              B.tag('tRef', `Đối chứng · ${NHIET_PHONG} °C · ${B.data.kqRef.mauTen}`);
            } else {
              B.tag('tRef', `Đối chứng · ${NHIET_PHONG} °C · ${fmt(V_TRICH, 1)} mL`);
            }
            if (B.data.kqExp) {
              B.vessel.tExp.mL(B.data.kqExp.vTong);
              B.vessel.tExp.look(B.data.kqExp.mauHex, B.data.kqExp.doDuc);
              B.tag('tExp', `${dkExp} · ${B.data.kqExp.mauTen}`);
            } else {
              B.tag('tExp', `${dkExp} · ${fmt(V_TRICH, 1)} mL`);
            }
          } else {
            B.tag('tRef', `Đối chứng · ${NHIET_PHONG} °C · ${fmt(V_TRICH, 1)} mL`);
            B.tag('tExp', `${dkExp} · ${fmt(V_TRICH, 1)} mL`);
          }
        },
        row(B) {
          if (B.opts.exam) return null;
          const b1 = (B.data && B.data.b1) || layB1(B);
          const kqExp = (B.data && B.data.kqExp) || thuIodine(b1.h, V_TRICH, GIOT_I2_B2);
          const kqRef = (B.data && B.data.kqRef) || thuIodine(0, V_TRICH, GIOT_I2_B2);
          return {
            key: `b2_${b1.nhiet}_${b1.phut}` + (B.solo ? `_${B.solo}` : ''),
            nhiet: b1.nhiet,
            tg: b1.phut,
            h: b1.h,
            matXanhTim: kqExp.matXanhTim,
            solo: B.solo || null,
            cheDoB2: `${b1.nhiet} °C · ${b1.phut} phút`,
            expB2: ongThamGia(B, 'tExp') ? kqExp.mauTen : '—',
            refB2: ongThamGia(B, 'tRef') ? kqRef.mauTen : '—',
            mucB2: `${fmt(b1.h * 100, 1)} %`,
          };
        },
        read(B) {
          if (B.opts.exam) {
            const kqSH = (B.data && B.data.kqSH) || {};
            const seed = B.opts.seed ?? (B.data && B.data.seed) ?? seedPhien();
            const dapAn = xao(seed);
            const ok = !!(B.data && B.data.examOk);
            const sai = !!(B.data && B.data.examSai);
            const big = ok ? 'Đã đạt (3/3)' : sai ? 'Chưa đúng' : (B.data && B.data.daThuI2) ? 'Chờ gán đủ 3 nhãn' : 'Chờ thử I₂';
            return {
              label: 'Sát hạch 3 ống mẫu mất nhãn X, Y, Z',
              big,
              unit: '',
              cells: ['X', 'Y', 'Z'].map((ky) => [
                'Ống ' + ky,
                ok ? NHAN_SH[dapAn[ky]] : (kqSH[ky] ? kqSH[ky].mauTen : 'chưa thử'),
              ]),
            };
          }
          const b1 = (B.data && B.data.b1) || layB1(B);
          const daThu = !!(B.data && B.data.daThuI2);
          const kqExp = B.data && B.data.kqExp;
          const kqRef = B.data && B.data.kqRef;
          return {
            label: `Mức độ thuỷ phân (${b1.nhiet} °C · ${b1.phut} phút, mô hình)`,
            big: daThu && kqExp ? fmt(b1.h * 100, 1) : '–',
            unit: daThu && kqExp ? '%' : '',
            cells: [
              ['Ống thí nghiệm (+ I₂)', kqExp ? kqExp.mauTen : 'chưa thử'],
              ['Ống đối chứng (+ I₂)', kqRef ? kqRef.mauTen : 'chưa thử'],
              ['Tinh bột còn (mô hình)', daThu && kqExp ? `${fmt(b1.tbConMmol, 4)} mmol` : '–'],
            ],
          };
        },
      },
    },

    /* ---------- Bàn 3 · sp: Trung hoà acid và thử sản phẩm với Cu(OH)₂ (bước 4 · B3) ---------- */
    {
      id: 'sp',
      name: 'Bàn 3 · Thử sản phẩm với Cu(OH)₂',
      short: 'Thử Cu(OH)₂',
      color: MAU.banSp,
      at: [-9.0, 5.9],
      prefill: true,
      closeup: true,
      closeupHold: HIEN_THI.giuCanCanhS,
      eq: EQ_B3,
      cond: `hai phần trích sạch ${fmt(V_TRICH, 1)} mL từ B1 + ${GIOT_NAOH} giọt NaOH ${fmt(C_NAOH, 1)} M + ${GIOT_CUSO4} giọt CuSO₄ ${fmt(C_CUSO4, 1)} M · lắc đều · chỉ khác chế độ đun ở B1`,
      text: `Hai ống chứa phần trích sạch (chưa nhỏ I₂) từ lượt đun B1. Nhỏ NaOH dư để trung hoà acid, nhỏ CuSO₄ tạo kết tủa Cu(OH)₂ rồi lắc đều hai ống.`,
      note: NOTE_SP,
      view: { target: [0, 1.05, 0.25], w: 8.2, h: 2.9, el: 25, az: -4 },
      items: [
        KE,
        giaOng('ong'),
        {
          id: 'tRef',
          kind: 'tube',
          at: hole(0, 1),
          tag: `Đối chứng · ${NHIET_PHONG} °C · ${fmt(V_TRICH, 1)} mL`,
          role: 'phần trích sạch từ ống đối chứng chưa đun ở B1',
          lop: 'giua',
          tram: 'ong',
        },
        {
          id: 'tExp',
          kind: 'tube',
          at: hole(0, 3),
          tag: `Thí nghiệm · ${CHUAN_B1.nhiet} °C · ${CHUAN_B1.tg} phút · ${fmt(V_TRICH, 1)} mL`,
          role: 'phần trích sạch từ ống thí nghiệm đã đun ở B1',
          lop: 'giua',
          tram: 'ong',
        },
        {
          id: 'naoh',
          kind: 'dropper',
          at: [-2.2, -0.85],
          opts: { title: 'NaOH', sub: `${fmt(C_NAOH, 1)} M`, name: 'Sodium hydroxide', pip: true, clear: true },
          tag: `NaOH ${fmt(C_NAOH, 1)} M`,
          role: 'lọ dung dịch NaOH 1,0 M trung hoà acid và tạo môi trường kiềm dư',
          lop: 'sau',
          tram: 'thu',
        },
        {
          id: 'cuso4',
          kind: 'dropper',
          at: [1.5, -0.85],
          opts: { title: 'CuSO₄', sub: `${fmt(C_CUSO4, 1)} M`, name: 'Copper(II) sulfate', pip: true, clear: true },
          tag: `CuSO₄ ${fmt(C_CUSO4, 1)} M`,
          role: 'lọ dung dịch CuSO₄ 0,1 M tạo kết tủa Cu(OH)₂ trong môi trường kiềm',
          lop: 'sau',
          tram: 'thu',
        },
        SINK, WASH, WASTE,
      ],
      init(B) {
        const b1 = layB1(B);
        B.data = {
          b1,
          b1Ref: thuyPhan(NHIET_PHONG, b1.phut),
          daNaOH: { tRef: false, tExp: false },
          daCu: { tRef: false, tExp: false },
          daLac: false,
          kqExp: null,
          kqRef: null,
        };
        B.vessel.tRef.mL(V_TRICH);
        B.vessel.tRef.look(mauDungDich(0), HIEN_THI.doDucHo);
        B.vessel.tRef.ppt?.(0);
        B.vessel.tExp.mL(V_TRICH);
        B.vessel.tExp.look(mauDungDich(b1.h), HIEN_THI.doDucHo - (HIEN_THI.doDucHo - HIEN_THI.doDucTrong) * b1.h);
        B.vessel.tExp.ppt?.(0);
      },
      steps: [
        {
          id: 'nhoNaOH',
          role: 'prepare',
          verb: 'drip',
          item: 'naoh',
          into: ['tRef', 'tExp'],
          n: GIOT_NAOH,
          dropMl: DROP_ML,
          drop: MAU.trong,
          label: `Nhỏ ${GIOT_NAOH} giọt NaOH ${fmt(C_NAOH, 1)} M trung hoà acid và tạo kiềm dư`,
          apply(B) {
            const b1 = B.data.b1 || layB1(B);
            const vSau = thuCuOH2(b1).vSauNaOH;
            ['tRef', 'tExp'].forEach((tid) => {
              if (!ongThamGia(B, tid)) return;
              B.data.daNaOH[tid] = true;
              B.vessel[tid].mL(vSau);
            });
            B.d.chem.show(B);
          },
        },
        {
          id: 'nhoCu',
          role: 'prepare',
          needs: ['nhoNaOH'],
          verb: 'drip',
          item: 'cuso4',
          into: ['tRef', 'tExp'],
          n: GIOT_CUSO4,
          dropMl: DROP_ML,
          drop: MAU.cuso4,
          label: `Nhỏ ${GIOT_CUSO4} giọt CuSO₄ ${fmt(C_CUSO4, 1)} M tạo kết tủa Cu(OH)₂`,
          apply(B) {
            const b1 = B.data.b1 || layB1(B);
            const vTong = thuCuOH2(b1).vTong;
            ['tRef', 'tExp'].forEach((tid) => {
              if (!ongThamGia(B, tid)) return;
              B.data.daCu[tid] = true;
              B.vessel[tid].mL(vTong);
              B.vessel[tid].look(tid === 'tRef' ? mauDungDich(0) : mauDungDich(b1.h), HIEN_THI.doDucKetTua);
              B.vessel[tid].ppt?.(PPT_MAX, MAU.cuoh2);
            });
            B.d.chem.show(B);
          },
        },
        {
          id: 'lac',
          role: 'start',
          needs: ['nhoCu'],
          verb: 'shake',
          vessels: ['tRef', 'tExp'],
          dur: HIEN_THI.thoiGianLacS,
          label: 'Lắc đều cả hai ống để thử độ tan của Cu(OH)₂',
          during(B, _o, k) {
            const b1 = B.data.b1 || layB1(B);
            const p = sm(clamp(k));
            if (ongThamGia(B, 'tRef') && B.data.daCu.tRef) {
              B.vessel.tRef.look(mauDungDich(0), HIEN_THI.doDucKetTua);
              B.vessel.tRef.ppt?.(PPT_MAX, MAU.cuoh2);
            }
            if (ongThamGia(B, 'tExp') && B.data.daCu.tExp) {
              const kq = thuCuOH2(b1);
              const mau0 = mauDungDich(b1.h);
              const ducCuoi = kq.tiLeTan > 1e-9 ? HIEN_THI.doDucPhuc : HIEN_THI.doDucKetTua;
              B.vessel.tExp.look(phaMauHex(mau0, kq.mauHex, p), HIEN_THI.doDucKetTua + (ducCuoi - HIEN_THI.doDucKetTua) * p);
              B.vessel.tExp.ppt?.(PPT_MAX + (kq.pptK - PPT_MAX) * p, MAU.cuoh2);
            }
          },
          apply(B) {
            const b1 = B.data.b1 || layB1(B);
            B.data.daLac = true;
            B.data.kqExp = ongThamGia(B, 'tExp') ? thuCuOH2(b1) : null;
            B.data.kqRef = ongThamGia(B, 'tRef') ? thuCuOH2(B.data.b1Ref || thuyPhan(NHIET_PHONG, b1.phut)) : null;
            B.d.chem.show(B);
          },
        },
      ],
      rinse: RINSE,
      cols: ['Chế độ đun B1', 'Ống thí nghiệm (+ Cu(OH)₂)', 'Ống đối chứng (+ Cu(OH)₂)', 'Cu(OH)₂ đã tan (mô hình)'],
      chem: {
        speed: 1,
        marks(B) {
          const b1 = (B.data && B.data.b1) || layB1(B);
          const kqExp = (B.data && B.data.kqExp) || thuCuOH2(b1);
          const msg = B.solo === 'tRef'
            ? `Sau khi lắc ống đối chứng ${NHIET_PHONG} °C: kết tủa keo Cu(OH)₂ không tan.`
            : B.solo === 'tExp'
              ? `Sau khi lắc ống thí nghiệm (${b1.nhiet} °C · ${b1.phut} phút): ${kqExp.trangThai}.`
              : `Sau khi lắc: ống đối chứng ${NHIET_PHONG} °C vẫn còn kết tủa Cu(OH)₂ không tan; ống thí nghiệm (${b1.nhiet} °C · ${b1.phut} phút): ${kqExp.trangThai}.`;
          return [{
            tag: B.solo === 'tRef' ? 'tRef' : 'tExp',
            ring: B.solo === 'tRef' ? 'tRef' : 'tExp',
            at: Math.max(0.1, HIEN_THI.thoiGianOnDinhS - 0.06),
            say: msg,
          }];
        },
        frame(B, t) {
          const fin = t >= HIEN_THI.thoiGianOnDinhS;
          this.show(B);
          return { done: fin };
        },
        show(B) {
          const b1 = (B.data && B.data.b1) || layB1(B);
          const dkExp = `Thí nghiệm · ${b1.nhiet} °C · ${b1.phut} phút`;
          if (B.data && B.data.daLac) {
            if (B.data.kqRef) {
              const r = B.data.kqRef;
              B.vessel.tRef.mL(r.vTong);
              B.vessel.tRef.look(mauDungDich(0), HIEN_THI.doDucKetTua);
              B.vessel.tRef.ppt?.(r.pptK, MAU.cuoh2);
              B.tag('tRef', `Đối chứng · ${NHIET_PHONG} °C · ${r.trangThai}`);
            } else {
              B.tag('tRef', `Đối chứng · ${NHIET_PHONG} °C · ${fmt(V_TRICH, 1)} mL`);
            }
            if (B.data.kqExp) {
              const e = B.data.kqExp;
              B.vessel.tExp.mL(e.vTong);
              B.vessel.tExp.look(e.mauHex, e.tiLeTan > 1e-9 ? HIEN_THI.doDucPhuc : HIEN_THI.doDucKetTua);
              B.vessel.tExp.ppt?.(e.pptK, MAU.cuoh2);
              B.tag('tExp', `${dkExp} · ${e.trangThai}`);
            } else {
              B.tag('tExp', `${dkExp} · ${fmt(V_TRICH, 1)} mL`);
            }
            return;
          }
          if (B.data && (B.data.daCu.tRef || B.data.daCu.tExp)) {
            B.tag('tRef', B.data.daCu.tRef ? `Đối chứng · ${NHIET_PHONG} °C · tạo Cu(OH)₂↓` : `Đối chứng · ${NHIET_PHONG} °C · ${fmt(V_TRICH, 1)} mL`);
            B.tag('tExp', B.data.daCu.tExp ? `${dkExp} · tạo Cu(OH)₂↓` : `${dkExp} · ${fmt(V_TRICH, 1)} mL`);
          } else if (B.data && (B.data.daNaOH.tRef || B.data.daNaOH.tExp)) {
            B.tag('tRef', B.data.daNaOH.tRef ? `Đối chứng · ${NHIET_PHONG} °C · đã trung hoà` : `Đối chứng · ${NHIET_PHONG} °C · ${fmt(V_TRICH, 1)} mL`);
            B.tag('tExp', B.data.daNaOH.tExp ? `${dkExp} · đã trung hoà` : `${dkExp} · ${fmt(V_TRICH, 1)} mL`);
          } else {
            B.tag('tRef', `Đối chứng · ${NHIET_PHONG} °C · ${fmt(V_TRICH, 1)} mL`);
            B.tag('tExp', `${dkExp} · ${fmt(V_TRICH, 1)} mL`);
          }
        },
        row(B) {
          const b1 = (B.data && B.data.b1) || layB1(B);
          const e = (B.data && B.data.kqExp) || thuCuOH2(b1);
          const r = (B.data && B.data.kqRef) || thuCuOH2(thuyPhan(NHIET_PHONG, b1.phut));
          return {
            key: `b3_${b1.nhiet}_${b1.phut}` + (B.solo ? `_${B.solo}` : ''),
            nhiet: b1.nhiet,
            tg: b1.phut,
            solo: B.solo || null,
            cheDoB3: `${b1.nhiet} °C · ${b1.phut} phút`,
            expB3: ongThamGia(B, 'tExp') ? e.trangThai : '—',
            refB3: ongThamGia(B, 'tRef') ? r.trangThai : '—',
            tanB3: ongThamGia(B, 'tExp')
              ? `${fmt(e.cuoh2TanMmol, 3)} / ${fmt(MOL_CUOH2_CHUAN, 3)} mmol` + (e.tanHet ? ' (tan hết)' : '')
              : '—',
          };
        },
        read(B) {
          const daLac = !!(B.data && B.data.daLac);
          const e = B.data && B.data.kqExp;
          const r = B.data && B.data.kqRef;
          return {
            label: 'Lượng Cu(OH)₂ đã tan ở ống thí nghiệm (mô hình)',
            big: daLac && e ? `${fmt(e.cuoh2TanMmol, 3)} / ${fmt(MOL_CUOH2_CHUAN, 3)}` : '–',
            unit: daLac && e ? 'mmol' : '',
            cells: [
              ['Ống thí nghiệm', e ? (e.tanHet ? 'Cu(OH)₂ tan hết' : e.tiLeTan > 1e-9 ? 'Cu(OH)₂ tan một phần' : 'Cu(OH)₂ không tan') : 'chưa lắc'],
              ['Ống đối chứng', r ? `Cu(OH)₂ không tan (${fmt(r.cuoh2ConMmol, 3)} mmol↓)` : 'chưa lắc'],
              ['Phức đồng (mô hình)', daLac && e ? `${fmt(e.phucMg, 2)} mg` : '–'],
            ],
          };
        },
      },
    },
  ],
};
