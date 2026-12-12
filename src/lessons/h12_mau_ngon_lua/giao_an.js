// GIÁO ÁN bài CHEM12-04: Thử màu ngọn lửa và phổ phát xạ (Hoá 12, chương 7, bài 24, tr. 112).
// Dựng theo kiểu bàn ngon_lua của họ G3 từ khuôn chuẩn kit/khuon_ban.js; mọi con số lấy từ model.js.
// Chú thích chèn giữa dòng nhiều lệnh dùng /* */.
import { KE, SINK, WASH, WASTE, rinse, banNgonLua } from '../../kit/khuon_ban.js';
import {
  CONC_TIEN_HANH, CONC_SAT_HACH, V_HCL_ML, CAP_COC_HCL_ML, WASTE_ML,
  DUR_FLAME, DUR_VIEW, DUR_CLEAN, HEX_COBALT_TOI, MAU_ION, DANH_SACH_IA, DANH_SACH_IIA,
  DANH_SACH_LOC, LO_AN, fmtVach, ruaDayHcl, dotVongDay, xao, seedDauPhien,
  nextSeed, kiemNhan,
} from './model.js';

export const LOI_NHAC_DEN_TAT = 'Đèn khí đang tắt: cần châm đèn khí trước khi đốt rửa dây, thử màu ngọn lửa hoặc soi kính.';
export const LOI_CHUA_DUNG_CH4 = 'Chưa đúng. Bấm Làm lại để thử đề mới.';

const RINSE = rinse(WASTE_ML);
const tramLua = (ids) => banNgonLua({ x: 0, cocCap: CAP_COC_HCL_ML }).filter((it) => ids.includes(it.id));

export const meta = {
  id: 'h12_mau_ngon_lua',
  grade: 'Hoá 12',
  book: {
    code: 'CHEM12-04',
    series: 'Kết nối tri thức',
    chapter: 7,
    chapterTitle: 'Nguyên tố nhóm IA và nhóm IIA',
    lesson: 24,
    lessonTitle: 'Nguyên tố nhóm IA',
    pages: '112',
  },
  title: 'Thử màu ngọn lửa và phổ phát xạ của ion kim loại',
  equation: 'M* → M + hν · ΔE = h·c/λ',
  layout: 'full',
  chain: [
    ['Nhóm IA & phổ vạch', 'Li⁺ đỏ tía · Na⁺ vàng · K⁺ tím'],
    ['Nhóm IIA mở rộng', 'Ca²⁺ đỏ cam · Sr²⁺ đỏ son · Ba²⁺ lục vàng'],
    ['Kính cobalt xanh', 'lọc vàng 589 nm, lộ tím hồng K⁺'],
    ['Bước nhảy electron', 'ΔE = h·c/λ đặc trưng từng nguyên tố'],
  ],
  mainQuestion: 'Vì sao mỗi ion kim loại nhóm IA, IIA lại nhuộm ngọn lửa sang một màu và vạch phổ bước sóng riêng, và làm thế nào nhận ra K⁺ khi bị ánh vàng của tạp Na⁺ che khuất?',
  disclaimer: 'Bản dựng thử, chưa có giáo viên duyệt. Thí nghiệm phân biệt Li⁺, Na⁺, K⁺ theo bài 24 Hoá 12 Kết nối tri thức (lấy qua mô tả và tài liệu dự án, chưa đối chiếu sách in); phần ion nhóm IIA, kính quang phổ và kính lọc cobalt là mở rộng theo tài liệu dự án. Nồng độ dung dịch, thể tích màng bám trên vòng dây, thời lượng đốt và soi 3,0 giây, giả thiết màu giữ đều trong 3,0 giây và mã màu trên màn hình do bài tự đặt để minh hoạ.',
};

export const steps = [
  {
    short: 'Xem cả phòng',
    bench: null,
    link: [0, 1, 2, 3],
    q: 'Cùng là dung dịch muối chloride trong suốt không màu, vì sao khi đưa vào ngọn lửa đèn khí thì muối này cháy vàng rực, muối kia lại cháy đỏ tía hay lục vàng?',
    todo: 'Kéo để xoay nhìn quanh phòng, hoặc chạm vào một bàn để tới gần.',
  },
  {
    short: 'Nhóm IA & phổ vạch',
    bench: 'ia',
    link: 0,
    q: 'Đưa riêng LiCl, NaCl, KCl vào ngọn lửa xanh của đèn khí và soi qua kính quang phổ: mỗi ion nhóm IA cho màu lửa và các vạch bước sóng nào?',
    todo: 'Châm đèn khí, rửa vòng dây Pt trong HCl rồi đốt 2,0 s kiểm tra lửa nền xanh. Lần lượt chọn từng lọ LiCl, NaCl, KCl để nhúng dây, đốt 3,0 s và soi kính quang phổ 3,0 s (nhớ rửa sạch dây bằng HCl trước mỗi mẫu mới), xong tắt đèn khí.',
  },
  {
    short: 'Nhóm IIA mở rộng',
    bench: 'iia',
    link: 1,
    q: 'Mở rộng sang CaCl₂, SrCl₂, BaCl₂ của nhóm IIA: mỗi cation kim loại kiềm thổ nhuộm ngọn lửa đèn khí sang màu gì?',
    todo: 'Châm đèn khí, rửa sạch vòng dây Pt trong HCl; lần lượt chọn thử cả 3 lọ CaCl₂, SrCl₂, BaCl₂ trên đèn khí (rửa sạch dây giữa hai mẫu), cuối cùng tắt đèn khí.',
  },
  {
    short: 'Kính cobalt & tạp Na⁺',
    bench: 'loc',
    link: 2,
    q: 'Khi dung dịch KCl + NaCl cháy trên đèn khí, nhìn trực tiếp và nhìn qua kính lọc cobalt xanh cho kết quả khác nhau thế nào?',
    todo: 'Châm đèn khí, rửa sạch vòng dây Pt; lần lượt chọn thử NaCl · 1,0 M, KCl · 1,0 M và hỗn hợp KCl + NaCl · 1,0 / 0,10 M: mỗi mẫu đốt 3,0 s nhìn trực tiếp rồi soi qua kính lọc cobalt xanh 3,0 s (rửa sạch dây trước mỗi mẫu mới), xong tắt đèn khí.',
  },
  {
    short: 'Sát hạch: mẫu bí ẩn',
    bench: 'an',
    link: [0, 2, 3],
    q: 'Ba lọ mất nhãn Mẫu X, Mẫu Y, Mẫu Z chứa riêng LiCl, NaCl và hỗn hợp KCl + NaCl. Lọ nào chứa chất nào?',
    todo: 'Châm đèn khí, rửa sạch vòng dây Pt; lần lượt chọn Mẫu X, Mẫu Y, Mẫu Z để nhúng dây, đốt 3,0 s và soi kính lọc cobalt xanh 3,0 s (có thể soi thêm kính quang phổ; nhớ rửa sạch dây bằng HCl trước mỗi mẫu mới), tắt đèn khí rồi gán đủ 3 nhãn. Chưa đúng thì bấm Làm lại để nhận bộ đề mới.',
  },
];

const manThu = (step, n, sub, cot, so) => ({ steps: [step], n, sub, cot, so });

export const MIX = {
  tu: [
    ['Phổ phát xạ vạch', 'Dải gồm các vạch sáng màu tách rời trên nền tối thu được khi phân tách ánh sáng từ hơi nguyên tử bị kích thích qua kính quang phổ; mỗi nguyên tố hoá học có bộ bước sóng λ riêng như dấu vân tay quang học.'],
    ['Bước nhảy năng lượng electron (ΔE)', 'Khi nhận nhiệt từ ngọn lửa, electron nhảy từ mức năng lượng thấp lên mức kích thích cao hơn rồi rơi về mức thấp, phát ra photon có năng lượng ΔE = h·c/λ (liên hệ cấu trúc lớp vỏ electron ở Hoá 10 Bài 3 "Cấu trúc lớp vỏ electron nguyên tử"). Bước sóng λ càng ngắn thì ΔE càng lớn.'],
    ['Kính lọc cobalt xanh', 'Tấm thuỷ tinh pha ion cobalt(II) có màu xanh lam sẫm, hấp thụ rất mạnh ánh sáng vùng vàng quanh 589,0 nm của Na⁺ nhưng cho ánh sáng vùng tím và đỏ sẫm của K⁺ đi qua, dùng để phát hiện K⁺ khi mẫu bị lẫn tạp Na⁺.'],
  ],
  parts: [
    {
      name: 'Đặt vấn đề',
      sub: 'Muối chloride không màu nhưng ngọn lửa nhiều sắc màu',
      scenes: [{ n: 'Khám phá phòng thí nghiệm', steps: [0] }],
    },
    {
      name: 'Tiến hành thí nghiệm',
      sub: 'Khảo sát màu ngọn lửa, phổ vạch và kính lọc cobalt',
      kind: 'rieng',
      chot: 'doc',
      scenes: [
        manThu(1, 'Màu ngọn lửa và phổ vạch của Li⁺, Na⁺, K⁺', 'Đốt riêng từng muối nhóm IA và đọc bước sóng λ qua kính quang phổ', ['cond', 'iaMau', 'iaPho', 'day'], 'iaPho'),
        manThu(2, 'Màu ngọn lửa của Ca²⁺, Sr²⁺, Ba²⁺', 'Mở rộng sắc lửa đặc trưng sang ba cation nhóm IIA', ['cond', 'iiaIon', 'iiaMau', 'day'], 'iiaMau'),
        manThu(3, 'Lọc ánh vàng Na⁺ bằng kính cobalt xanh', 'So kết quả nhìn trực tiếp và nhìn qua tấm kính lọc cobalt xanh', ['cond', 'locTrucTiep', 'locCobalt', 'locNhanXet'], 'locCobalt'),
      ],
      sum: 'Mỗi cation nhóm IA, IIA nhuộm ngọn lửa sang một màu đặc trưng (Li⁺ đỏ tía 670,8 nm, Na⁺ vàng tươi 589,0 nm, K⁺ tím nhạt 404,4 & 766,5 nm; Ca²⁺ đỏ cam, Sr²⁺ đỏ son, Ba²⁺ lục vàng); khi lẫn Na⁺, kính lọc cobalt xanh chặn ánh vàng để làm lộ sắc tím hồng của K⁺.',
    },
    {
      name: 'Giải thích',
      sub: 'Liên hệ màu lửa, vạch phổ với bước nhảy năng lượng electron',
      scenes: [
        {
          n: 'Bước nhảy electron và vai trò kính lọc cobalt',
          id: 'vi-sao',
          giai: {
            buoc: 1,
            q: 'Vì sao mỗi nguyên tố kim loại lại phát ra màu ngọn lửa và bước sóng vạch phổ riêng, và vì sao chỉ một vết nhỏ Na⁺ đã che khuất màu tím của K⁺?',
            doc: [
              'Trong ngọn lửa đèn khí, dung dịch muối trên vòng dây Pt bay hơi và chuyển hoá thành các nguyên tử (hoặc tiểu phân chứa kim loại ở nhóm IIA) tự do ở pha khí. Nhiệt năng của ngọn lửa kích thích electron hoá trị nhảy từ mức năng lượng cơ bản (E_cơ bản) lên mức năng lượng cao hơn (E_kích thích); trạng thái này kém bền nên electron lập tức rơi về mức thấp và phát ra photon ánh sáng có năng lượng ΔE = E_kích thích − E_cơ bản = h·c/λ.',
              'Cấu trúc lớp vỏ electron và khoảng cách giữa các mức năng lượng của mỗi nguyên tố là duy nhất, nên bước sóng λ phát ra cũng đặc trưng cho từng nguyên tố (λ càng ngắn thì bước nhảy năng lượng ΔE càng lớn): với nhóm IA, Na phát mạnh ở 589,0 nm (vàng tươi), Li ở 670,8 nm (đỏ tía) và K ở 404,4 nm kèm 766,5 nm (tím nhạt); với nhóm IIA trong ngọn lửa có thêm phát xạ từ các phân tử chứa kim loại tạo màu đỏ cam (Ca), đỏ son (Sr) và lục vàng (Ba).',
              'Vạch 589,0 nm của Na có cường độ phát xạ rất lớn và rơi gần vùng mắt người nhạy nhất (~555 nm), trong khi hai vạch 404,4 nm và 766,5 nm của K nằm ở hai rìa phổ nhìn thấy nơi mắt kém nhạy hơn nhiều; vì vậy vết Na⁺ dễ dàng lấn át màu K⁺ cho tới khi dùng kính lọc cobalt xanh hấp thụ dải vàng ~589 nm hoặc tách vạch bằng kính quang phổ.',
            ],
            luu: 'Xem lại màu ngọn lửa và bước sóng λ của từng ion ở tab Số liệu.',
          },
        },
      ],
      sum: 'Khoảng chênh lệch mức năng lượng electron ΔE = h·c/λ đặc trưng cho từng nguyên tố quyết định bước sóng và màu phát xạ; kính cobalt xanh lọc bỏ vùng vàng ~589 nm gần cực đại nhạy sáng của mắt để tách riêng tín hiệu của K⁺.',
    },
    {
      name: 'Vận dụng',
      sub: 'Nhận biết ba dung dịch mất nhãn có bẫy Na⁺ lấn màu',
      scenes: [
        {
          n: 'Nhận biết LiCl, NaCl và hỗn hợp KCl + NaCl',
          steps: [4],
          sub: 'Thử màu lửa, soi kính cobalt xanh và gán đủ 3 nhãn',
        },
      ],
      sum: 'Phối hợp rửa sạch dây Pt bằng HCl, quan sát màu lửa trực tiếp và kiểm tra qua kính lọc cobalt xanh (hoặc kính quang phổ) cho phép nhận biết chính xác cả muối đơn lẫn hỗn hợp KCl + NaCl có bẫy Na⁺ lấn màu.',
    },
  ],
  tongKet: 'Thử màu ngọn lửa và phổ phát xạ dựa trên sự dịch chuyển electron giữa các mức năng lượng lượng tử hoá (ΔE = h·c/λ): Li⁺ cho lửa đỏ tía (670,8 nm), Na⁺ vàng tươi (589,0 nm), K⁺ tím nhạt (404,4 và 766,5 nm), Ca²⁺ đỏ cam, Sr²⁺ đỏ son và Ba²⁺ lục vàng. Vì ánh vàng 589,0 nm của Na⁺ rất mạnh và gần vùng mắt nhạy nhất nên dễ che lấp màu khác, luôn phải rửa vòng dây bằng HCl rồi đốt sạch trước mỗi mẫu mới và dùng kính lọc cobalt xanh hoặc kính quang phổ khi cần phát hiện K⁺ trong mẫu lẫn Na⁺.',
};

/* ---------- Khởi tạo trạng thái chung trên từng bàn ngọn lửa ---------- */
function khoiTaoChung(B) {
  Object.values(B.items).forEach((it) => { if (it.spec.tag) B.tag(it.id, it.spec.tag); });
  if (B.vessel.cocHCl) B.vessel.cocHCl.setFill(B.vessel.cocHCl.fillOf(V_HCL_ML));
  Object.assign(B.data, {
    denBat: false,
    wireClean: true,
    mauTon: null,
    mauDangThu: null,
    tonLucNhung: null,
    daDotHienTai: false,
    daTatDen: false,
    soLanRua: 0,
    ketQuaVuaDot: null,
    vachVuaSoi: null,
    cobaltVuaSoi: null,
  });
}

function trangThaiDayChu(B) {
  if (B.dayChuaRua && B.dayChuaRua('day')) return 'dây chưa rửa';
  if (B.data.tonLucNhung) return 'dây chưa rửa';
  if (!B.data.wireClean || B.data.mauTon) return 'còn vết mẫu';
  return 'sạch';
}

function ghiNhanNhung(B, ma) {
  const cu = B.data.mauTon || B.data.mauDangThu || null;
  const chuaRua = !B.data.wireClean || !!B.data.mauDangThu || !!(B.dayChuaRua && B.dayChuaRua('day'));
  B.data.tonLucNhung = chuaRua ? cu : null;
  B.data.mauDangThu = ma;
  B.data.daDotHienTai = false;
}

const guardDen = (B) => (!B.data.denBat ? LOI_NHAC_DEN_TAT : null);
const guardDot = (B) => guardDen(B) || (!B.data.mauDangThu ? 'Chưa nhúng mẫu lên vòng dây Pt: hãy chọn một lọ dung dịch mẫu trước.' : null);
const guardSoi = (B) => guardDen(B) || (!B.data.daDotHienTai ? 'Cần đốt mẫu trên ngọn lửa đèn khí trước khi đưa kính lên soi.' : null);
const guardKhoa = (B) => (B.data.khoa ? 'Lượt đã khoá. Bấm Làm lại để thử đề mới.' : null);
const touchKhiDenTat = (B, itemId) => {
  if (B.data.khoa) return 'Lượt đã khoá. Bấm Làm lại để thử đề mới.';
  if (!B.data.denBat && itemId !== 'den' && !['sink', 'wash', 'waste'].includes(itemId)) return LOI_NHAC_DEN_TAT;
  return null;
};

function ketQuaTienHanhTam(B) {
  const ma = B.data.mauDangThu || B.level.mau || 'Li';
  return dotVongDay(ma, B.data.tonLucNhung, CONC_TIEN_HANH);
}

function tinhKetQuaAn(B) {
  const lo = B.data.mauDangThu || B.level.mau || 'X';
  const bang = xao(B.data.seed || B._seedAn || 1);
  const maMoi = bang[lo] || 'Li';
  const maTon = B.data.tonLucNhung ? bang[B.data.tonLucNhung] || null : null;
  return dotVongDay(maMoi, maTon, CONC_SAT_HACH);
}

const NHAN_LOC = {
  Na: 'NaCl · 1,0 M',
  K: 'KCl · 1,0 M',
  NaK: 'KCl + NaCl · 1,0 / 0,10 M',
};

const LO_ID = {
  Li: 'bLi', Na: 'bNa', K: 'bK',
  Ca: 'bCa', Sr: 'bSr', Ba: 'bBa',
  NaK: 'bMix',
  X: 'bX', Y: 'bY', Z: 'bZ',
};

const VIEW_BAN = { target: [0, 1.05, 0.25], w: 8.4, h: 3.0, el: 25, az: -4 };

/* ---------- Khai báo phòng và 4 bàn kiểu ngon_lua ---------- */
export const lab = {
  mode3d: {
    room: { photo: './assets/env_v3/', top: 0x1b1e21, dim: 0.72 },
    props: [
      { kind: 'stool', at: [-2.2, 5.2], opts: { color: 0x4b5563 } },
      { kind: 'stool', at: [2.3, 4.6], opts: { color: 0x4b5563 } },
      { kind: 'coatstand', at: [-13.5, -10.5] },
      { kind: 'trolley', at: [13.2, -10.2] },
    ],
    overview: { target: [0, 2.2, -1.0], w: 28.0, h: 18.0, el: 24, az: 0, fov: 40, maxDist: 80, cy: 0.5 },
  },
  benches: [
    /* ==================== BÀN 1: ia (Bước 2 · Nhóm IA và phổ vạch) ==================== */
    {
      id: 'ia',
      name: 'Bàn 1 · Nhóm IA & phổ vạch',
      short: 'Nhóm IA',
      color: '#e0243c',
      at: [-8.8, -5.8],
      view: VIEW_BAN,
      closeup: true,
      text: 'Thử màu ngọn lửa và soi phổ phát xạ của LiCl, NaCl, KCl 1,0 M.',
      eq: 'M* → M + hν (M = Li, Na, K) · ΔE = h·c/λ',
      cond: 'vòng dây Pt sạch rửa bằng HCl 2,0 M · mỗi mẫu 1,0 M · đốt 3,0 s và soi phổ 3,0 s trên đèn khí · chỉ khác cation nhóm IA (Li⁺, Na⁺, K⁺)',
      note: 'Ngọn lửa đèn khí và đầu vòng dây Pt rất nóng gây bỏng nặng: không chạm tay vào đầu dây hay miệng đèn, đèn đang cháy không rời trạm, xong thí nghiệm phải tắt đèn. Dung dịch HCl gây kích ứng da, mắt; muối Li⁺ độc khi nuốt: đeo kính bảo hộ, đổ HCl đã dùng vào cốc thải và tuyệt đối không tự chế pháo hoa.',
      ref: { mau: 'Li' },
      cols: ['Dung dịch mẫu', 'Màu ngọn lửa', 'Vạch phổ λ (nm)', 'Trạng thái dây'],
      items: [
        KE,
        ...tramLua(['den', 'cocHCl', 'day', 'kqp']),
        { id: 'bLi', kind: 'bottle', at: [-2.9, -0.85], opts: { title: 'LiCl', sub: '1,0 M', name: 'Lithium chloride' }, tag: 'LiCl · 1,0 M', lop: 'sau', tram: 'mau' },
        { id: 'bNa', kind: 'bottle', at: [-2.2, -0.85], opts: { title: 'NaCl', sub: '1,0 M', name: 'Sodium chloride' }, tag: 'NaCl · 1,0 M', lop: 'sau', tram: 'mau' },
        { id: 'bK', kind: 'bottle', at: [-1.5, -0.85], opts: { title: 'KCl', sub: '1,0 M', name: 'Potassium chloride' }, tag: 'KCl · 1,0 M', lop: 'sau', tram: 'mau' },
        SINK, WASH, WASTE,
      ],
      init(B) { khoiTaoChung(B); },
      touch: touchKhiDenTat,
      steps: [
        {
          id: 'chamDen', role: 'prepare', repeat: true, verb: 'light', item: 'den', on: true,
          label: 'Châm đèn khí mở ngọn lửa xanh',
          guard: (B) => (B.data.denBat ? 'Đèn khí đang cháy ngọn lửa xanh.' : null),
          apply(B) { B.data.denBat = true; },
        },
        {
          id: 'ruaDay', role: 'prepare', repeat: true, needs: ['chamDen'], verb: 'clean', item: 'day', from: 'cocHCl', tool: 'den', dur: DUR_CLEAN,
          label: 'Rửa vòng dây Pt trong HCl rồi đốt kiểm tra lửa nền',
          guard: guardDen,
          apply(B) {
            const kq = ruaDayHcl(B.data.soLanRua);
            B.data.soLanRua += 1;
            B.data.wireClean = kq.wireClean;
            B.data.mauTon = kq.mauTon;
            B.data.mauDangThu = null;
            B.data.tonLucNhung = null;
            B.data.daDotHienTai = false;
            B.data.vachVuaSoi = null;
          },
        },
        {
          id: 'nhungMau', role: 'choose', var: 'mau', repeat: true, verb: 'sample', item: 'day',
          from: (B, o) => LO_ID[(o && o.v) || B.level.mau || 'Li'],
          options: DANH_SACH_IA.map((ma) => ({ label: `${MAU_ION[ma].ct} · 1,0 M`, v: ma, item: LO_ID[ma] })),
          label: 'Chọn dung dịch muối IA và nhúng vòng dây Pt',
          guard: guardDen,
          apply(B, o) {
            const ma = (o && o.v) || B.level.mau || 'Li';
            ghiNhanNhung(B, ma);
            B.data.vachVuaSoi = null;
            if (B.data.tonLucNhung) B.tag('day', 'Dây Pt · dây chưa rửa');
            else B.tag('day', `Dây Pt · đã nhúng ${MAU_ION[ma].ct}`);
          },
        },
        {
          id: 'dotMau', role: 'prepare', repeat: true, needs: ['nhungMau'], verb: 'flame', item: 'day', tool: 'den', dur: DUR_FLAME,
          color: (B) => ketQuaTienHanhTam(B).hexLua,
          label: 'Đưa vòng dây vào ngọn lửa đèn khí trong 3,0 s',
          guard: guardDot,
          apply(B) {
            const ma = B.data.mauDangThu || B.level.mau || 'Li';
            const kq = dotVongDay(ma, B.data.tonLucNhung, CONC_TIEN_HANH);
            B.data.ketQuaVuaDot = kq;
            B.data.daDotHienTai = true;
            B.data.wireClean = false;
            B.data.mauTon = kq.ban && B.data.tonLucNhung && MAU_ION[B.data.tonLucNhung].coNa ? B.data.tonLucNhung : ma;
            if (!kq.ban) {
              B.tag(LO_ID[ma], `${kq.ct} · 1,0 M · lửa ${kq.tenMau}`);
              B.tag('day', `Dây Pt · còn vết ${kq.ct}`);
            }
            B.d.onGhiDong?.(B, {
              key: kq.ban ? `ban_${Date.now()}` : ma,
              ma,
              ban: kq.ban,
              daSoiPho: false,
              cond: `${MAU_ION[ma].ct} · 1,0 M`,
              exp: kq.tenMauHoa,
              ref: 'chưa soi',
              ratio: kq.trangThaiDay,
            });
          },
        },
        {
          id: 'soiPho', role: 'prepare', repeat: true, needs: ['dotMau'], verb: 'view', item: 'kqp', tool: 'den', dur: DUR_VIEW,
          vach: (B) => (B.data.ketQuaVuaDot ? B.data.ketQuaVuaDot.vachNm : MAU_ION[B.level.mau || 'Li'].vachNm),
          label: 'Soi ngọn lửa qua kính quang phổ trong 3,0 s',
          guard: guardSoi,
          apply(B) {
            const kq = B.data.ketQuaVuaDot;
            if (!kq) return;
            const chu = fmtVach(kq.vachNm);
            B.data.vachVuaSoi = chu;
            B.tag('kqp', `Kính quang phổ · ${chu}`);
            B.d.onCapNhatSoi?.(B, kq.ma, kq.ban, { ref: chu, daSoiPho: true });
          },
        },
        {
          id: 'tatDen', role: 'prepare', repeat: true, needs: ['soiPho'], verb: 'light', item: 'den', on: false,
          label: 'Tắt đèn khí khi kết thúc lượt thử',
          guard: (B) => (!B.data.denBat ? 'Đèn khí đã tắt.' : null),
          apply(B) { B.data.denBat = false; B.data.daTatDen = true; B.d.onKiemXong?.(B); },
        },
      ],
      rinse: RINSE,
      chem: {
        read(B) {
          const kq = B.data.ketQuaVuaDot;
          const ma = B.data.mauDangThu || (kq && kq.ma) || B.level.mau || 'Li';
          return {
            label: 'Vạch phát xạ trên kính quang phổ',
            big: B.data.vachVuaSoi || 'chưa soi',
            unit: '',
            cells: [
              ['Màu ngọn lửa', kq ? kq.tenMauHoa : 'chưa đốt'],
              ['Cation nhóm IA', MAU_ION[ma].ion],
              ['Trạng thái vòng dây', trangThaiDayChu(B)],
            ],
          };
        },
      },
    },

    /* ==================== BÀN 2: iia (Bước 3 · Nhóm IIA mở rộng) ==================== */
    {
      id: 'iia',
      name: 'Bàn 2 · Nhóm IIA mở rộng',
      short: 'Nhóm IIA',
      color: '#ff5a1f',
      at: [8.8, -5.8],
      view: VIEW_BAN,
      closeup: true,
      text: 'Khảo sát màu ngọn lửa của CaCl₂, SrCl₂, BaCl₂ 1,0 M trên đèn khí.',
      eq: 'CaCl₂, SrCl₂, BaCl₂ (ngọn lửa đèn khí) → phát xạ ánh sáng màu đặc trưng',
      cond: 'vòng dây Pt sạch rửa bằng HCl 2,0 M · mỗi mẫu 1,0 M · đốt 3,0 s trên đèn khí · chỉ khác cation nhóm IIA (Ca²⁺, Sr²⁺, Ba²⁺)',
      note: 'Ngọn lửa đèn khí và đầu vòng dây Pt gây bỏng nặng: đèn đang cháy không mang đi, xong phải tắt đèn. Các muối Sr²⁺ và đặc biệt Ba²⁺ (BaCl₂) rất độc khi nuốt, HCl gây kích ứng: đeo kính bảo hộ, rửa tay sau thí nghiệm, đổ HCl đã dùng vào cốc thải và tuyệt đối không tự chế pháo hoa.',
      ref: { mau: 'Ca' },
      cols: ['Dung dịch mẫu', 'Cation nhóm IIA', 'Màu ngọn lửa', 'Trạng thái dây'],
      items: [
        KE,
        ...tramLua(['den', 'cocHCl', 'day']),
        { id: 'bCa', kind: 'bottle', at: [-2.9, -0.85], opts: { title: 'CaCl₂', sub: '1,0 M', name: 'Calcium chloride' }, tag: 'CaCl₂ · 1,0 M', lop: 'sau', tram: 'mau' },
        { id: 'bSr', kind: 'bottle', at: [-2.2, -0.85], opts: { title: 'SrCl₂', sub: '1,0 M', name: 'Strontium chloride' }, tag: 'SrCl₂ · 1,0 M', lop: 'sau', tram: 'mau' },
        { id: 'bBa', kind: 'bottle', at: [-1.5, -0.85], opts: { title: 'BaCl₂', sub: '1,0 M', name: 'Barium chloride' }, tag: 'BaCl₂ · 1,0 M', lop: 'sau', tram: 'mau' },
        SINK, WASH, WASTE,
      ],
      init(B) { khoiTaoChung(B); },
      touch: touchKhiDenTat,
      steps: [
        {
          id: 'chamDen', role: 'prepare', repeat: true, verb: 'light', item: 'den', on: true,
          label: 'Châm đèn khí mở ngọn lửa xanh',
          guard: (B) => (B.data.denBat ? 'Đèn khí đang cháy ngọn lửa xanh.' : null),
          apply(B) { B.data.denBat = true; },
        },
        {
          id: 'ruaDay', role: 'prepare', repeat: true, needs: ['chamDen'], verb: 'clean', item: 'day', from: 'cocHCl', tool: 'den', dur: DUR_CLEAN,
          label: 'Rửa vòng dây Pt trong HCl rồi đốt kiểm tra lửa nền',
          guard: guardDen,
          apply(B) {
            const kq = ruaDayHcl(B.data.soLanRua);
            B.data.soLanRua += 1;
            B.data.wireClean = kq.wireClean;
            B.data.mauTon = kq.mauTon;
            B.data.mauDangThu = null;
            B.data.tonLucNhung = null;
            B.data.daDotHienTai = false;
          },
        },
        {
          id: 'nhungMau', role: 'choose', var: 'mau', repeat: true, verb: 'sample', item: 'day',
          from: (B, o) => LO_ID[(o && o.v) || B.level.mau || 'Ca'],
          options: DANH_SACH_IIA.map((ma) => ({ label: `${MAU_ION[ma].ct} · 1,0 M`, v: ma, item: LO_ID[ma] })),
          label: 'Chọn dung dịch muối IIA và nhúng vòng dây Pt',
          guard: guardDen,
          apply(B, o) {
            const ma = (o && o.v) || B.level.mau || 'Ca';
            ghiNhanNhung(B, ma);
            if (B.data.tonLucNhung) B.tag('day', 'Dây Pt · dây chưa rửa');
            else B.tag('day', `Dây Pt · đã nhúng ${MAU_ION[ma].ct}`);
          },
        },
        {
          id: 'dotMau', role: 'prepare', repeat: true, needs: ['nhungMau'], verb: 'flame', item: 'day', tool: 'den', dur: DUR_FLAME,
          color: (B) => ketQuaTienHanhTam(B).hexLua,
          label: 'Đưa vòng dây vào ngọn lửa đèn khí trong 3,0 s',
          guard: guardDot,
          apply(B) {
            const ma = B.data.mauDangThu || B.level.mau || 'Ca';
            const kq = dotVongDay(ma, B.data.tonLucNhung, CONC_TIEN_HANH);
            B.data.ketQuaVuaDot = kq;
            B.data.daDotHienTai = true;
            B.data.wireClean = false;
            B.data.mauTon = ma;
            if (!kq.ban) {
              B.tag(LO_ID[ma], `${kq.ct} · 1,0 M · lửa ${kq.tenMau}`);
              B.tag('day', `Dây Pt · còn vết ${kq.ct}`);
            }
            B.d.onGhiDong?.(B, {
              key: kq.ban ? `ban_${Date.now()}` : ma,
              ma,
              ban: kq.ban,
              cond: `${MAU_ION[ma].ct} · 1,0 M`,
              exp: MAU_ION[ma].ion,
              ref: kq.tenMauHoa,
              ratio: kq.trangThaiDay,
            });
          },
        },
        {
          id: 'tatDen', role: 'prepare', repeat: true, needs: ['dotMau'], verb: 'light', item: 'den', on: false,
          label: 'Tắt đèn khí khi kết thúc lượt thử',
          guard: (B) => (!B.data.denBat ? 'Đèn khí đã tắt.' : null),
          apply(B) { B.data.denBat = false; B.data.daTatDen = true; B.d.onKiemXong?.(B); },
        },
      ],
      rinse: RINSE,
      chem: {
        read(B) {
          const kq = B.data.ketQuaVuaDot;
          const ma = B.data.mauDangThu || (kq && kq.ma) || B.level.mau || 'Ca';
          return {
            label: 'Màu ngọn lửa vừa quan sát',
            big: kq ? kq.tenMauHoa : 'chưa đốt',
            unit: '',
            cells: [
              ['Cation thử', MAU_ION[ma].ion],
              ['Đối chứng nền HCl', 'xanh nhạt (không đổi)'],
              ['Trạng thái vòng dây', trangThaiDayChu(B)],
            ],
          };
        },
      },
    },

    /* ==================== BÀN 3: loc (Bước 4 · Kính cobalt & tạp Na⁺) ==================== */
    {
      id: 'loc',
      name: 'Bàn 3 · Kính cobalt & tạp Na⁺',
      short: 'Kính cobalt',
      color: '#1d4ed8',
      at: [-8.8, 2.2],
      view: VIEW_BAN,
      closeup: true,
      text: 'So sánh ngọn lửa NaCl, KCl và hỗn hợp KCl + NaCl khi nhìn trực tiếp và qua kính cobalt xanh.',
      eq: 'Na* → Na + hν (589,0 nm, kính cobalt hấp thụ) · K* → K + hν (truyền qua kính cobalt)',
      cond: 'vòng dây Pt sạch · NaCl 1,0 M, KCl 1,0 M và hỗn hợp KCl + NaCl (1,0 / 0,10 M) · chỉ khác không đặt hay đặt kính lọc cobalt xanh (và có hay không lẫn tạp NaCl)',
      note: 'Ngọn lửa đèn khí và vòng dây Pt rất nóng gây bỏng: không đưa kính lọc cobalt và tay vào ngọn lửa, giữ kính cách ngọn lửa ở khoảng nhìn an toàn, xong thí nghiệm phải tắt đèn khí; dung dịch HCl rửa dây đã dùng đổ vào cốc thải.',
      ref: { mau: 'Na' },
      cols: ['Dung dịch mẫu', 'Màu trực tiếp', 'Qua kính cobalt xanh', 'Nhận xét'],
      items: [
        KE,
        ...tramLua(['den', 'cocHCl', 'day', 'kco']),
        { id: 'bNa', kind: 'bottle', at: [-2.9, -0.85], opts: { title: 'NaCl', sub: '1,0 M', name: 'Sodium chloride' }, tag: 'NaCl · 1,0 M', lop: 'sau', tram: 'mau' },
        { id: 'bK', kind: 'bottle', at: [-2.2, -0.85], opts: { title: 'KCl', sub: '1,0 M', name: 'Potassium chloride' }, tag: 'KCl · 1,0 M', lop: 'sau', tram: 'mau' },
        { id: 'bMix', kind: 'bottle', at: [-1.5, -0.85], opts: { title: 'KCl + NaCl', sub: '1,0 / 0,10 M', name: 'Potassium chloride + sodium chloride' }, tag: 'KCl + NaCl · 1,0 / 0,10 M', lop: 'sau', tram: 'mau' },
        SINK, WASH, WASTE,
      ],
      init(B) { khoiTaoChung(B); },
      touch: touchKhiDenTat,
      steps: [
        {
          id: 'chamDen', role: 'prepare', repeat: true, verb: 'light', item: 'den', on: true,
          label: 'Châm đèn khí mở ngọn lửa xanh',
          guard: (B) => (B.data.denBat ? 'Đèn khí đang cháy ngọn lửa xanh.' : null),
          apply(B) { B.data.denBat = true; },
        },
        {
          id: 'ruaDay', role: 'prepare', repeat: true, needs: ['chamDen'], verb: 'clean', item: 'day', from: 'cocHCl', tool: 'den', dur: DUR_CLEAN,
          label: 'Rửa vòng dây Pt trong HCl rồi đốt kiểm tra lửa nền',
          guard: guardDen,
          apply(B) {
            const kq = ruaDayHcl(B.data.soLanRua);
            B.data.soLanRua += 1;
            B.data.wireClean = kq.wireClean;
            B.data.mauTon = kq.mauTon;
            B.data.mauDangThu = null;
            B.data.tonLucNhung = null;
            B.data.daDotHienTai = false;
            B.data.cobaltVuaSoi = null;
          },
        },
        {
          id: 'nhungMau', role: 'choose', var: 'mau', repeat: true, verb: 'sample', item: 'day',
          from: (B, o) => LO_ID[(o && o.v) || B.level.mau || 'Na'],
          options: DANH_SACH_LOC.map((ma) => ({ label: NHAN_LOC[ma], v: ma, item: LO_ID[ma] })),
          label: 'Chọn dung dịch thử và nhúng vòng dây Pt',
          guard: guardDen,
          apply(B, o) {
            const ma = (o && o.v) || B.level.mau || 'Na';
            ghiNhanNhung(B, ma);
            B.data.cobaltVuaSoi = null;
            if (B.data.tonLucNhung) B.tag('day', 'Dây Pt · dây chưa rửa');
            else B.tag('day', `Dây Pt · đã nhúng ${MAU_ION[ma].ct}`);
          },
        },
        {
          id: 'dotMau', role: 'prepare', repeat: true, needs: ['nhungMau'], verb: 'flame', item: 'day', tool: 'den', dur: DUR_FLAME,
          color: (B) => ketQuaTienHanhTam(B).hexLua,
          label: 'Đốt mẫu trên đèn khí trong 3,0 s và nhìn trực tiếp',
          guard: guardDot,
          apply(B) {
            const ma = B.data.mauDangThu || B.level.mau || 'Na';
            const kq = dotVongDay(ma, B.data.tonLucNhung, CONC_TIEN_HANH);
            B.data.ketQuaVuaDot = kq;
            B.data.daDotHienTai = true;
            B.data.wireClean = false;
            B.data.mauTon = kq.ban && B.data.tonLucNhung && MAU_ION[B.data.tonLucNhung].coNa ? B.data.tonLucNhung : ma;
            if (!kq.ban) {
              const nhanLo = ma === 'NaK' ? 'KCl + NaCl' : `${kq.ct} · 1,0 M`;
              B.tag(LO_ID[ma], `${nhanLo} · lửa ${kq.tenMau}`);
              B.tag('day', `Dây Pt · còn vết ${kq.ct}`);
            }
            B.d.onGhiDong?.(B, {
              key: kq.ban ? `ban_${Date.now()}` : ma,
              ma,
              ban: kq.ban,
              daSoiCobalt: false,
              cond: NHAN_LOC[ma],
              exp: kq.tenMauHoa,
              ref: 'chưa soi kính',
              ratio: kq.ban ? kq.trangThaiDay : 'cần soi kính cobalt',
              soCobalt: 'chưa soi',
              soNhanXet: kq.ban ? 'dây bẩn' : 'cần soi',
            });
          },
        },
        {
          id: 'soiCobalt', role: 'prepare', repeat: true, needs: ['dotMau'], verb: 'view', item: 'kco', tool: 'den', dur: DUR_VIEW,
          color: (B) => (B.data.ketQuaVuaDot ? B.data.ketQuaVuaDot.hexCobalt : MAU_ION[B.level.mau || 'Na'].hexCobalt),
          label: 'Soi ngọn lửa qua kính lọc cobalt xanh trong 3,0 s',
          guard: guardSoi,
          apply(B) {
            const kq = B.data.ketQuaVuaDot;
            if (!kq) return;
            const hienThi = kq.hexCobalt === HEX_COBALT_TOI ? 'Tối, mất vàng' : 'Tím hồng';
            B.data.cobaltVuaSoi = hienThi;
            B.tag('kco', `Kính cobalt · ${kq.chipCobalt}`);
            const nhanXet = kq.ban
              ? kq.trangThaiDay
              : kq.ma === 'Na'
                ? 'chỉ có Na⁺ (kính chặn vàng)'
                : kq.ma === 'K'
                  ? 'ánh tím K⁺ truyền qua kính'
                  : 'Na⁺ che mắt thường, lộ K⁺ qua kính';
            const soNhanXet = kq.ban
              ? 'dây bẩn'
              : kq.ma === 'Na'
                ? 'chặn Na⁺'
                : kq.ma === 'K'
                  ? 'qua K⁺'
                  : 'lộ K⁺';
            B.d.onCapNhatSoi?.(B, kq.ma, kq.ban, {
              ref: kq.tenCobalt,
              ratio: nhanXet,
              soCobalt: kq.chipCobalt,
              soNhanXet,
              daSoiCobalt: true,
            });
          },
        },
        {
          id: 'tatDen', role: 'prepare', repeat: true, needs: ['soiCobalt'], verb: 'light', item: 'den', on: false,
          label: 'Tắt đèn khí khi kết thúc lượt thử',
          guard: (B) => (!B.data.denBat ? 'Đèn khí đã tắt.' : null),
          apply(B) { B.data.denBat = false; B.data.daTatDen = true; B.d.onKiemXong?.(B); },
        },
      ],
      rinse: RINSE,
      chem: {
        read(B) {
          const kq = B.data.ketQuaVuaDot;
          return {
            label: 'Quan sát qua kính lọc cobalt',
            big: B.data.cobaltVuaSoi || 'chưa soi kính',
            unit: '',
            cells: [
              ['Nhìn trực tiếp', kq ? kq.tenMauHoa : 'chưa đốt'],
              ['Qua kính cobalt', B.data.cobaltVuaSoi ? kq.tenCobalt : 'chưa soi kính'],
              ['Trạng thái vòng dây', trangThaiDayChu(B)],
            ],
          };
        },
      },
    },

    /* ==================== BÀN 4: an (Bước 5 · Sát hạch nhận biết 3 mẫu bí ẩn) ==================== */
    {
      id: 'an',
      name: 'Bàn 4 · Sát hạch mẫu bí ẩn',
      short: 'Mẫu bí ẩn',
      color: '#7c3aed',
      at: [8.8, 2.2],
      view: VIEW_BAN,
      closeup: true,
      text: 'Nhận biết ba dung dịch mất nhãn Mẫu X, Mẫu Y, Mẫu Z bằng thử lửa và kính lọc cobalt xanh.',
      eq: '',
      eqSauDat: 'M* → M + hν (M = Li, Na, K) · kính cobalt hấp thụ ánh vàng 589,0 nm của Na',
      cond: '3 lọ dung dịch mất nhãn X, Y, Z (nồng độ 0,5 M; lọ hỗn hợp có thêm 0,05 M tạp) · rửa dây Pt bằng HCl 2,0 M giữa các lọ · chỉ khác thành phần cation trong từng lọ',
      note: 'Ngọn lửa đèn khí và đầu vòng dây Pt gây bỏng; các mẫu bí ẩn có thể chứa muối Li⁺ độc khi nuốt và cốc HCl gây kích ứng da, mắt: đeo kính bảo hộ, tắt đèn khí ngay khi thử xong, đổ HCl đã dùng vào cốc thải và tuyệt đối không tự chế pháo hoa.',
      ref: { mau: 'X' },
      cols: ['Lọ mẫu', 'Màu lửa · qua kính cobalt', 'Nhãn đã gán', 'Kết quả'],
      items: [
        KE,
        ...tramLua(['den', 'cocHCl', 'day', 'kqp', 'kco']),
        { id: 'bX', kind: 'bottle', at: [-2.9, -0.85], opts: { title: 'X', name: 'Unknown sample X' }, tag: 'Mẫu X', lop: 'sau', tram: 'mau' },
        { id: 'bY', kind: 'bottle', at: [-2.2, -0.85], opts: { title: 'Y', name: 'Unknown sample Y' }, tag: 'Mẫu Y', lop: 'sau', tram: 'mau' },
        { id: 'bZ', kind: 'bottle', at: [-1.5, -0.85], opts: { title: 'Z', name: 'Unknown sample Z' }, tag: 'Mẫu Z', lop: 'sau', tram: 'mau' },
        SINK, WASH, WASTE,
      ],
      init(B) {
        khoiTaoChung(B);
        if (B._seedAn == null) B._seedAn = seedDauPhien();
        else if (B._doiSeed) { B._seedAn = nextSeed(B._seedAn); B._doiSeed = false; }
        B.data.seed = B._seedAn;
        B.data.khoa = false;
        B.data.gan = {};
        B.data.thuAn = {};
        B.data.ketQuaCham = null;
        B.d.onKhoiTaoAn?.(B);
      },
      touch: touchKhiDenTat,
      steps: [
        {
          id: 'chamDen', role: 'prepare', repeat: true, verb: 'light', item: 'den', on: true,
          label: 'Châm đèn khí mở ngọn lửa xanh',
          guard: (B) => guardKhoa(B) || (B.data.denBat ? 'Đèn khí đang cháy ngọn lửa xanh.' : null),
          apply(B) { B.data.denBat = true; },
        },
        {
          id: 'ruaDay', role: 'prepare', repeat: true, needs: ['chamDen'], verb: 'clean', item: 'day', from: 'cocHCl', tool: 'den', dur: DUR_CLEAN,
          label: 'Rửa vòng dây Pt trong HCl rồi đốt kiểm tra lửa nền',
          guard: (B) => guardKhoa(B) || guardDen(B),
          apply(B) {
            const kq = ruaDayHcl(B.data.soLanRua);
            B.data.soLanRua += 1;
            B.data.wireClean = kq.wireClean;
            B.data.mauTon = kq.mauTon;
            B.data.mauDangThu = null;
            B.data.tonLucNhung = null;
            B.data.daDotHienTai = false;
            B.data.vachVuaSoi = null;
            B.data.cobaltVuaSoi = null;
          },
        },
        {
          id: 'nhungMau', role: 'choose', var: 'mau', repeat: true, verb: 'sample', item: 'day',
          from: (B, o) => LO_ID[(o && o.v) || B.level.mau || 'X'],
          options: LO_AN.map((lo) => ({ label: `Mẫu ${lo}`, v: lo, item: LO_ID[lo], off: (B) => !!B.data.khoa })),
          label: 'Chọn lọ mẫu bí ẩn và nhúng vòng dây Pt',
          guard: (B) => guardKhoa(B) || guardDen(B),
          apply(B, o) {
            const lo = (o && o.v) || B.level.mau || 'X';
            ghiNhanNhung(B, lo);
            B.data.vachVuaSoi = null;
            B.data.cobaltVuaSoi = null;
            if (B.data.tonLucNhung) B.tag('day', 'Dây Pt · dây chưa rửa');
            else B.tag('day', `Dây Pt · đã nhúng Mẫu ${lo}`);
          },
        },
        {
          id: 'dotMau', role: 'prepare', repeat: true, needs: ['nhungMau'], verb: 'flame', item: 'day', tool: 'den', dur: DUR_FLAME,
          color: (B) => tinhKetQuaAn(B).hexLua,
          label: 'Đưa vòng dây vào ngọn lửa đèn khí trong 3,0 s',
          guard: (B) => guardKhoa(B) || guardDot(B),
          apply(B) {
            const lo = B.data.mauDangThu || B.level.mau || 'X';
            const kq = tinhKetQuaAn(B);
            B.data.ketQuaVuaDot = { ...kq, lo };
            B.data.daDotHienTai = true;
            B.data.wireClean = false;
            B.data.mauTon = lo;
            if (!kq.ban) {
              const cur = B.data.thuAn[lo] || {};
              B.data.thuAn[lo] = { ...cur, mauLua: kq.tenMau, mauLuaHoa: kq.tenMauHoa };
              if (!B.data.gan[lo]) B.tag(LO_ID[lo], `Mẫu ${lo} · lửa ${kq.tenMau}`);
              B.tag('day', `Dây Pt · còn vết Mẫu ${lo}`);
            } else if (!B.data.thuAn[lo]) {
              B.data.thuAn[lo] = { mauLua: kq.tenMau, mauLuaHoa: kq.tenMauHoa, ban: true };
            }
            B.d.onDongBoBangAn?.(B);
          },
        },
        {
          id: 'soiCobalt', role: 'prepare', repeat: true, needs: ['dotMau'], verb: 'view', item: 'kco', tool: 'den', dur: DUR_VIEW,
          color: (B) => (B.data.ketQuaVuaDot ? B.data.ketQuaVuaDot.hexCobalt : tinhKetQuaAn(B).hexCobalt),
          label: 'Soi ngọn lửa qua kính lọc cobalt xanh trong 3,0 s',
          guard: (B) => guardKhoa(B) || guardSoi(B),
          apply(B) {
            const kq = B.data.ketQuaVuaDot;
            if (!kq) return;
            /* Không lộ chữ "lộ K⁺": chỉ ghi màu quan sát được qua kính cobalt xanh */
            const chip = kq.ban ? kq.chipCobalt : kq.coK ? 'tím hồng' : kq.ma === 'Li' ? 'đỏ sẫm tối' : 'tối, mất vàng';
            B.data.cobaltVuaSoi = kq.tenCobalt;
            B.tag('kco', `Kính cobalt · ${chip}`);
            if (!kq.ban) {
              const cur = B.data.thuAn[kq.lo] || {};
              B.data.thuAn[kq.lo] = { ...cur, mauLua: kq.tenMau, mauLuaHoa: kq.tenMauHoa, cobalt: kq.tenCobalt, sach: true };
            }
            B.d.onDongBoBangAn?.(B);
          },
        },
        {
          id: 'soiPho', role: 'prepare', optional: true, repeat: true, needs: ['dotMau'], verb: 'view', item: 'kqp', tool: 'den', dur: DUR_VIEW,
          vach: (B) => (B.data.ketQuaVuaDot ? B.data.ketQuaVuaDot.vachNm : tinhKetQuaAn(B).vachNm),
          label: 'Soi ngọn lửa qua kính quang phổ trong 3,0 s',
          guard: (B) => guardKhoa(B) || guardSoi(B),
          apply(B) {
            const kq = B.data.ketQuaVuaDot;
            if (!kq) return;
            const chu = fmtVach(kq.vachNm);
            B.data.vachVuaSoi = chu;
            B.tag('kqp', `Kính quang phổ · ${chu}`);
          },
        },
        {
          id: 'tatDen', role: 'prepare', repeat: true, needs: ['soiCobalt'], verb: 'light', item: 'den', on: false,
          label: 'Tắt đèn khí sau khi thử mẫu',
          guard: (B) => guardKhoa(B) || (!B.data.denBat ? 'Đèn khí đã tắt.' : null),
          apply(B) { B.data.denBat = false; B.data.daTatDen = true; },
        },
        ...LO_AN.map((lo) => ({
          id: `n${lo}`,
          role: 'choose',
          var: `n${lo}`,
          verb: 'none',
          group: 'nhan',
          optional: true,
          free: true,
          repeat: true,
          needs: ['soiCobalt'],
          due: (B) => !!B.st.tatDen && !B.data.khoa && !B.st[`n${lo}`],
          options: [
            { label: 'LiCl', v: 'Li', off: (B) => !!B.data.khoa },
            { label: 'NaCl', v: 'Na', off: (B) => !!B.data.khoa },
            { label: 'KCl + NaCl', v: 'NaK', off: (B) => !!B.data.khoa },
          ],
          label: `Gán nhãn Mẫu ${lo}`,
          guard: guardKhoa,
          apply(B, o) {
            if (!o || B.data.khoa) return;
            B.data.gan[lo] = o.v;
            B.tag(LO_ID[lo], `Mẫu ${lo} · gán ${MAU_ION[o.v].ct}`);
            if (B.data.gan.X && B.data.gan.Y && B.data.gan.Z) {
              const kqCham = kiemNhan(B.data.gan, B.data.seed);
              if (kqCham.dat) {
                B.data.ketQuaCham = 'dat';
                LO_AN.forEach((k) => B.tag(LO_ID[k], `Mẫu ${k} · ${MAU_ION[B.data.gan[k]].ct}`));
                if (B.data.denBat) { B.ngonLua('den', 0); B.tag('den', 'Đèn khí · tắt'); B.data.denBat = false; }
                B.d.onDongBoBangAn?.(B);
                B.d.onChamAn?.(B, true);
              } else {
                B.data.ketQuaCham = 'sai';
                B.data.khoa = true;
                B.d.onDongBoBangAn?.(B);
                B.d.onChamAn?.(B, false);
                B.say(LOI_CHUA_DUNG_CH4);
              }
            } else {
              B.d.onDongBoBangAn?.(B);
            }
          },
        })),
      ],
      rinse: RINSE,
      chem: {
        read(B) {
          const soDaGan = Object.keys(B.data.gan || {}).length;
          const kq = B.data.ketQuaVuaDot;
          const ttCham = B.data.ketQuaCham === 'dat' ? 'Đạt cả 3 lọ' : B.data.ketQuaCham === 'sai' ? 'Chưa đúng' : 'Chờ gán đủ 3 lọ';
          return {
            label: 'Tiến độ nhận biết mẫu bí ẩn',
            big: `Đã gán ${soDaGan}/3 lọ`,
            unit: '',
            cells: [
              ['Màu lửa mẫu vừa đốt', kq ? kq.tenMauHoa : 'chưa đốt'],
              ['Qua kính cobalt', B.data.cobaltVuaSoi || 'chưa soi'],
              ['Trạng thái chấm', ttCham],
            ],
          };
        },
      },
    },
  ],
};
