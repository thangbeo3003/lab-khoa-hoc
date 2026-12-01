// GIÁO ÁN bài "Nhiệt luyện" (Hoá 12 · Chương 6 · Bài 20 · CHEM12-38). Chủ duyệt 30/11/2026: "Duyệt, dựng đi"; đổi sân khấu 30/11: "ok làm ddi".
// MỘT SA BÀN LÒ CAO cho cả bài (chủ 30/11 hỏi "phần thí nghiệm lại k thể hiện trên sa bàn mà lại vào lap à", rồi duyệt): phần Tiến hành làm ngay trên lò cao,
// nạp oxide từ bãi liệu, đổi chất khử ở mắt gió (than cốc tạo CO, bồn H₂, hoặc chỉ gió nóng), xem đáy lò có kim loại hay chỉ có xỉ và khí ra ở đỉnh lò.
// Theo mô tả STEMLabs: 2D "lò ảo chọn oxide, chất khử", 3D "lò cao cắt dọc". Tệp này không chạm vật thể: hình do lo_cao_3d.js và so_do_2d.js dựng.
// Nguồn từng dữ kiện: facts.md. Lượt và câu hỏi: luot_bai.js.
import { nung, OXIT } from './mo_hinh.js';
import { phanBaiHoc } from './luot_bai.js';

export const meta = {
  id: 'h12_nhiet_luyen',
  grade: 'Hoá 12',
  book: { code: 'CHEM12-38', series: 'Kết nối tri thức', chapter: 6, chapterTitle: 'Đại cương về kim loại', lesson: 20, lessonTitle: 'Kim loại trong tự nhiên và phương pháp tách kim loại', pages: '94–98' },
  title: 'Nhiệt luyện: vì sao luyện được gang mà không luyện được nhôm bằng CO?',
  equation: 'Fe₂O₃ + 3CO → 2Fe + 3CO₂',
  layout: 'full',
  chain: [['Lò cao', 'quặng và than cốc'], ['Chất khử', 'CO, H₂ lấy oxygen'], ['Oxide', 'Fe₂O₃, CuO bị khử; CaO thì không'], ['Gang', 'chảy xuống đáy lò']],
  mainQuestion: 'Vì sao luyện gang dùng CO khử quặng sắt, mà nhôm hay calcium thì không lấy ra được bằng cách đó?',
  disclaimer: 'Bản thử nghiệm, chưa có giáo viên duyệt. Sa bàn là sơ đồ dạy học, không theo bản vẽ nhà máy nào. Thổi H₂ là cách luyện sắt bằng hydrogen, khác lò cao truyền thống; nạp CuO vào lò cao là phép thử minh hoạ (đồng không luyện trong lò cao). Kết quả định tính theo hoá học chuẩn; chưa đối chiếu câu chữ SGK trang 94–98.',
};
export const SUMMARY = 'Nhiệt luyện dùng chất khử C, CO, H₂ ở nhiệt độ cao để lấy oxygen ra khỏi oxide của kim loại hoạt động trung bình và yếu như Fe, Cu. Kim loại hoạt động mạnh như Ca, Al giữ oxygen quá chặt nên không tách được bằng cách này. Lò cao luyện gang là nhiệt luyện ở quy mô nhà máy: than cốc cháy tạo CO, CO khử quặng sắt, sắt hoà tan carbon thành gang chảy xuống đáy lò.';
export const SAFETY = 'An toàn: khí lò cao chứa CO là khí độc, không màu, không mùi; khí ra được lọc bụi rồi đốt hoặc tận dụng. H₂ dễ cháy nổ. Ở đây chỉ mô phỏng.';

export const steps = [
  { short: 'Xem lò cao', bench: 'locao',
    q: 'Quặng sắt chứa Fe₂O₃. Trong lò cao, thứ gì lấy oxygen ra khỏi quặng để có sắt?',
    todo: 'Kéo để xoay quanh sa bàn. Đi theo đường nguyên liệu: bãi liệu, cầu nạp liệu lên đỉnh lò, lò gió nóng thổi gió vào mắt gió, nhà đúc và toa chở gang ở đáy lò.',
    goal: 'Xoay nhìn quanh sa bàn lò cao và đi theo đường nguyên liệu.',
    todo2d: 'Chạm từng khối trên sơ đồ để biết tên và việc của nó.', goal2d: 'Chạm một khối trên sơ đồ để biết tên và việc của nó.' },
  { short: 'Chất khử nào', bench: 'locao',
    bridge: 'Thử ngay trên lò cao: giữ quặng Fe₂O₃, đổi thứ lấy oxygen ra khỏi quặng.',
    q: 'Nạp quặng Fe₂O₃. Dùng than cốc (tạo CO), thổi H₂, hay chỉ thổi gió nóng: lượt nào cho sắt ở đáy lò?',
    todo: 'Chạm thân lò để mở mặt cắt. Chạm bãi than cốc để nạp hoặc thôi nạp than cốc, chạm bồn H₂ để mở hoặc đóng van thổi H₂ (tắt cả hai là chỉ thổi gió nóng), rồi chạm lò gió nóng để chạy một lượt. Xem đáy lò và khí ra ở đỉnh lò.',
    goal: 'Chạy đủ ba lượt: than cốc (CO), H₂ và chỉ gió nóng.' },
  { short: 'Oxide nào', bench: 'locao',
    bridge: 'Giữ than cốc (CO), đổi oxide nạp vào lò.',
    q: 'Nạp Fe₂O₃, CuO rồi CaO cùng than cốc: oxide nào cho kim loại ở đáy lò?',
    todo: 'Mở mặt cắt thân lò nếu đang đóng. Chạm một bãi oxide để nạp vào lò, rồi chạm lò gió nóng. Làm với cả ba oxide, so đáy lò và khí ra ở đỉnh lò.',
    goal: 'Chạy đủ ba lượt: Fe₂O₃, CuO và CaO.' },
  { short: 'Vận hành lò cao', bench: 'locao',
    bridge: 'Giờ cho lò chạy như nhà máy thật: quặng sắt và than cốc.',
    q: 'Thổi gió nóng cho lò cao chạy. Gang lỏng tụ ở đâu?',
    todo: 'Chạm lò gió nóng để thổi gió vào lò. Chạm thân lò để mở mặt cắt, theo dõi liệu đi xuống, khí đi lên. Khi lò tháo gang, chạm đúng lớp gang ở đáy lò.',
    goal: 'Thổi gió cho lò chạy, mở mặt cắt và chạm đúng lớp gang.' },
];

const clamp = (x) => Math.max(0, Math.min(1, x));
const DUR_LO = 9; /* một lượt chạy lò cao diễn trong 9 giây */
const TEN_KHU = { CO: 'than cốc (CO)', H2: 'H₂', none: 'chỉ gió nóng' };

// ---------- Việc làm bằng tay trên sa bàn ----------
const nap = (ox, item) => ({ id: 'nap_' + ox, role: 'prepare', label: `Nạp ${OXIT[ox].ten} vào lò`, verb: 'press', item, optional: true, repeat: true,
  guard: (B) => (B.data.live ? 'Lò đang chạy: chờ lượt này xong.' : null),
  apply(B) { B.data.oxit = ox; },
  due: (B) => !!B.opts.goal && B.opts.goal.oxit === ox && B.data.oxit !== ox });
const khu = (k, label, item) => ({ id: 'van_' + k, role: 'prepare', label, verb: 'press', item, optional: true, repeat: true,
  guard: (B) => (B.data.live ? 'Lò đang chạy: chờ lượt này xong.' : null),
  apply(B) { B.data.khu = B.data.khu === k ? 'none' : k; },
  due: (B) => !!B.opts.goal && B.opts.goal.khu != null && B.data.khu !== B.opts.goal.khu && (B.opts.goal.khu === k || B.data.khu === k) });
function loiBao(B, c, r) {
  if (B.opts.step === 3) return 'Lò đã chạy một vòng: gang lỏng và xỉ tụ ở đáy lò. Mở mặt cắt và chạm đúng lớp gang.';
  if (r.ran) return `${r.pt}. Đáy lò: ${r.day}. Khí ra ở đỉnh lò: ${r.khiDinh}.`;
  if (c.khu === 'none') return `Chỉ thổi gió nóng, không có chất khử: ${OXIT[c.oxit].ten} còn nguyên, đáy lò không có kim loại.`;
  return `${OXIT[c.oxit].ten} không bị ${c.khu === 'H2' ? 'H₂' : 'CO'} khử: ${c.oxit === 'CaO' ? 'CaO chỉ đi vào xỉ' : 'oxide còn nguyên'}, đáy lò không có kim loại. Khí ra: ${r.khiDinh}.`;
}

export const lab = {
  mode3d: {
    room: { photo: './assets/env_v3/', top: 0x1b1e21, dim: 0.72 },
    props: [],
    overview: { target: [0, 1.2, 0], w: 9.5, h: 4.8, el: 22, az: 0, fov: 28, maxDist: 40, cy: 0.5 },
  },
  benches: [
    { id: 'locao', name: 'Sa bàn · Lò cao luyện gang', short: 'Lò cao', color: '#c0562a', at: [60, 0], w: 10.4, d: 5.0, tagY: 6.4,
      eq: 'C + O₂ → CO₂ · CO₂ + C → 2CO · Fe₂O₃ + 3CO → 2Fe + 3CO₂', cond: 'lò cao: chất khử lấy oxygen của oxide khi liệu đi xuống; kim loại lỏng và xỉ tụ ở đáy lò',
      text: 'Sa bàn khu luyện gang: bãi liệu (quặng sắt Fe₂O₃, CuO, CaO, than cốc), cầu nạp liệu lên đỉnh lò, lò cao có vành ống gió và mắt gió, bồn H₂ nối vào mắt gió, ba lò gió nóng, ống khí lò sang tháp lọc bụi, nhà đúc và đường ray có toa chở gang.',
      view: { target: [0, 2.0, 0], w: 12.6, h: 6.4, el: 26, az: -12, fov: 22, swing: 80, elMin: 5, elMax: 62 },
      items: [
        { id: 'base', kind: 'stand', at: [0, 0, 0] },
        { id: 'quang', kind: 'gaswash', at: [-4.85, 0.3, -1.35], tag: 'Quặng sắt (Fe₂O₃)', tagAt: [0, 1.0, 0], role: 'bãi quặng sắt (chứa Fe₂O₃); chạm để nạp vào lò' },
        { id: 'cuo', kind: 'gaswash', at: [-5.42, 0.3, 1.12], tag: 'CuO', tagAt: [0, 0.8, 0], role: 'bãi CuO (phép thử minh hoạ: đồng không luyện trong lò cao); chạm để nạp vào lò' },
        { id: 'cao', kind: 'gaswash', at: [-4.28, 0.3, 1.12], tag: 'CaO', tagAt: [0, 0.8, 0], role: 'bãi vôi sống CaO; chạm để nạp vào lò' },
        { id: 'than', kind: 'gaswash', at: [-4.85, 0.3, -0.12], tag: 'Than cốc · đang nạp', tagAt: [0, 0.95, 0], role: 'than cốc: nhiên liệu và nguồn CO; chạm để nạp hoặc thôi nạp' },
        { id: 'cau', kind: 'gaswash', at: [-2.15, 0.3, 0], tag: 'Cầu nạp liệu', tagAt: [0.4, 3.0, 0], role: 'xe skip kéo liệu lên đỉnh lò', pick: false },
        { id: 'lo', kind: 'dropfunnel', at: [0, 0.3, 0], tag: 'Lò cao', tagAt: [0, 6.0, 0], role: 'lò cao; chạm để mở hoặc đóng mặt cắt' },
        { id: 'bonh2', kind: 'gaswash', at: [3.6, 0.3, 0.9], tag: 'Bồn H₂ · van đóng', tagAt: [0, 1.5, 0], role: 'bồn khí H₂ thổi vào mắt gió (cách luyện sắt bằng hydrogen); chạm để mở hoặc đóng van' },
        { id: 'gio', kind: 'dropfunnel', at: [2.95, 0.3, -1.75], tag: 'Lò gió nóng · nghỉ', tagAt: [0, 5.6, 0], role: 'ba lò gió nóng nung không khí rồi thổi vào lò qua vành ống gió; chạm để chạy lò một lượt' },
        { id: 'bui', kind: 'stand', at: [1.6, 0.3, -0.55], pick: false },
        { id: 'nhaduc', kind: 'stand', at: [1.0, 0.3, 1.4], pick: false },
        { id: 'toa', kind: 'gaswash', at: [2.9, 0.3, 2.15], tag: 'Toa chở gang', tagAt: [0, 1.1, 0], role: 'toa chở kim loại lỏng tháo ra từ đáy lò', pick: false },
        { id: 'xi', kind: 'dropfunnel', at: [0, 0.3, 0], tag: 'Lớp xỉ', tagAt: [0.62, 1.42, 0.5], role: 'lớp xỉ ở đáy lò; chạm để chọn', ringY: -9 },
        { id: 'gang', kind: 'dropfunnel', at: [0, 0.3, 0], tag: 'Lớp gang', tagAt: [0.62, 0.92, 0.5], role: 'lớp gang lỏng ở đáy lò; chạm để chọn', ringY: -9 },
      ],
      init(B) { Object.assign(B.data, { cut: false, prog: 0, live: null, chay: 0, chon: null, n: 0, oxit: 'Fe2O3', khu: 'CO', res: [], last: null }); },
      steps: [
        nap('Fe2O3', 'quang'), nap('CuO', 'cuo'), nap('CaO', 'cao'),
        khu('CO', 'Nạp / thôi nạp than cốc (tạo CO)', 'than'), khu('H2', 'Mở / đóng van thổi H₂ vào mắt gió', 'bonh2'),
        /* mở lò là một việc thật (chủ 30/11: "trước khi cut ngang cái lò ntn-cần có thao tác mở lò nữa chứ"): Tiến hành mở trước tiên; Vận dụng mở sau khi lò chạy */
        { id: 'cut', role: 'prepare', label: 'Mở / đóng mặt cắt thân lò', verb: 'press', item: 'lo', optional: true, repeat: true,
          guard: (B) => (B.data.live ? 'Lò đang chạy: chờ lượt này xong.' : null),
          apply(B) { B.data.cut = !B.data.cut; }, due: (B) => !B.data.cut && (B.opts.step === 3 ? B.data.chay > 0 : B.opts.step === 1 || B.opts.step === 2) },
        { id: 'run', role: 'start', label: 'Thổi gió nóng cho lò chạy một lượt', verb: 'press', item: 'gio', repeat: true,
          guard: (B) => (B.data.live ? 'Lò đang chạy: chờ lượt này xong.' : (B.opts.step === 1 || B.opts.step === 2) && !B.data.cut ? 'Mở mặt cắt thân lò trước, để thấy bên trong lò khi chạy.' : null),
          apply(B) { const c = { oxit: B.data.oxit, khu: B.data.khu }; B.data.live = { c, r: nung(c) }; B.data.prog = 0; } },
        { id: 'chon_gang', role: 'prepare', label: 'Chạm lớp gang ở đáy lò', verb: 'press', item: 'gang', optional: true, repeat: true,
          guard: (B) => (!B.data.chay ? 'Thổi gió cho lò chạy trước, để gang và xỉ tụ ở đáy lò.' : !B.data.cut ? 'Mở mặt cắt thân lò để thấy đáy lò.' : null),
          apply(B) { B.data.chon = 'gang'; B.say('Đúng: gang lỏng nặng hơn, nằm dưới cùng; xỉ nhẹ nổi bên trên.'); }, due: (B) => B.data.chay > 0 && B.data.cut && B.data.chon !== 'gang' },
        { id: 'chon_xi', role: 'prepare', label: 'Chạm lớp xỉ ở đáy lò', verb: 'press', item: 'xi', optional: true, repeat: true,
          guard: (B) => (!B.data.chay ? 'Thổi gió cho lò chạy trước.' : !B.data.cut ? 'Mở mặt cắt thân lò để thấy đáy lò.' : null),
          apply(B) { B.data.chon = 'xi'; B.say('Đây là lớp xỉ: nhẹ hơn gang nên nổi bên trên. Gang lỏng nằm ngay dưới.'); } },
      ],
      chem: {
        speed: 1,
        frame(B, t) {
          const D = B.data, L = D.live; if (!L) return { done: true, end: true };
          D.prog = clamp(t / DUR_LO);
          if (t < DUR_LO) { this.show(B); return { done: false }; }
          const res = { n: ++D.n, kind: 'run', ...L.c, ...L.r }; D.res.push(res); D.last = res; D.live = null; D.prog = 0; D.chay++;
          if (B.opts.dangXem !== false) B.say(loiBao(B, L.c, L.r));
          this.show(B); return { done: true, end: true };
        },
        show(B) {
          const D = B.data;
          B.tag('gio', `Lò gió nóng · ${D.live ? 'đang thổi gió' : 'nghỉ'}`);
          B.tag('lo', D.live ? `Lò cao · đang chạy · ${OXIT[D.live.c.oxit].ten}` : `Lò cao · liệu ${OXIT[D.oxit].ten}`);
          B.tag('than', `Than cốc · ${D.khu === 'CO' ? 'đang nạp' : 'không nạp'}`);
          B.tag('bonh2', `Bồn H₂ · van ${D.khu === 'H2' ? 'mở' : 'đóng'}`);
        },
      },
    },
  ],
};
export { TEN_KHU };

// LỘ TRÌNH KHUNG 5 VÙNG (DEFINE_UX_BAI_HOC.md). Phần Tiến hành là lưới A, hai màn độc lập mỗi màn tự có lượt đối chứng.
export const MIX = {
  tongKet: SUMMARY,
  tu: [
    ['Nhiệt luyện', 'Cách tách kim loại ra khỏi oxide bằng chất khử (C, CO, H₂) ở nhiệt độ cao. Dùng cho kim loại hoạt động trung bình và yếu như Fe, Cu.'],
    ['Chất khử', 'Chất lấy oxygen ra khỏi oxide. CO lấy oxygen thành CO₂, H₂ lấy oxygen thành hơi nước.'],
    ['Than cốc', 'Than đã luyện, gần như toàn carbon: cháy trong lò cho nhiệt và tạo ra chất khử CO.'],
    ['Mắt gió', 'Các lỗ ở thân dưới lò cao, nơi gió nóng (hoặc khí H₂ ở cách luyện bằng hydrogen) thổi vào lò.'],
    ['Gang', 'Sắt có hoà tan carbon, tạo ra trong lò cao. Gang lỏng nặng nên chảy xuống đáy lò.'],
    ['Xỉ', 'Phần tạp chất nóng chảy trong lò cao, nhẹ hơn gang nên nổi bên trên lớp gang.'],
  ],
  parts: phanBaiHoc(),
};
