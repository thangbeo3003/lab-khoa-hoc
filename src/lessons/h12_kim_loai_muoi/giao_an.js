/* GIÁO ÁN bài CHEM12-35 · Kim loại tác dụng với dung dịch muối (đinh sắt trong CuSO₄) (Hoá 12 · Chương 6 · Bài 19).
   Một giáo án dùng chung cho cả 2D (flat/labset2d.js) và 3D (kit/labset.js).
   Mọi con số và phép tính hoá học lấy từ model.js; dữ kiện và nguồn ghi ở facts.md. */

import {
  KE, SINK, WASH, WASTE, rinse, giaOng, hole,
} from '../../kit/khuon_ban.js';
import {
  V_ONG, DRAW_ML, C_NGAM, C_AN, NHIET_DO_C, WASTE_ML,
  SO_DINH_NGAM, SO_DAY_NGAM, SO_DAY_AN,
  MUC_TG_NGAM, TG_MAC_DINH, TG_AN_PHUT, WINDOW_AN, SPEED_AN,
  SO_MOC_FE_CU_CAN, SO_LUOT_CU_FE_CAN,
  DS_SAT_HACH, KY_HIEU_AN, CONG_THUC, MAU, HIEN_THI,
  EQ_FE_CU, EQ_CU_AG,
  windowNgam, speedNgam, phuongTrinhNgam,
  mauDungDich, doMoDungDich, ngamKimLoai,
  chipOngNgam, chipOngAn, hienTuongBangAn,
  seedPhien, xao, kiemNhan,
} from './model.js';

export {
  V_ONG, DRAW_ML, C_NGAM, C_AN, WASTE_ML,
  MUC_TG_NGAM, TG_MAC_DINH, TG_AN_PHUT, WINDOW_AN,
  SO_MOC_FE_CU_CAN, SO_LUOT_CU_FE_CAN,
  DS_SAT_HACH, KY_HIEU_AN, CONG_THUC, MAU, HIEN_THI,
  EQ_FE_CU, EQ_CU_AG,
  phuongTrinhNgam, ngamKimLoai, hienTuongBangAn,
  seedPhien, xao, kiemNhan,
};

const fmt = (x, d = 1) => Number(x).toFixed(d).replace('.', ',');
const nowMs = () => (globalThis.performance ? globalThis.performance.now() : Date.now());

const setT = (B, t, last = false) => {
  const now = nowMs();
  if (!last && B._tAt && now - B._tAt < HIEN_THI.nhipDongHoMs) return;
  B._tAt = now;
  B.clock(t);
};

const NOTE_NGAM = 'Muối đồng độc với sinh vật thuỷ sinh: dùng kẹp gắp kim loại thả nhẹ dọc thành ống, đeo găng và kính; dung dịch đã dùng phải đổ vào cốc thải để thu gom xử lý, không đổ xuống bồn rửa.';
const NOTE_AN = 'AgNO₃ làm sẫm đen da, muối đồng và muối kẽm độc với sinh vật thuỷ sinh: dùng kẹp gắp dây Cu, đeo găng và kính; thu gom toàn bộ dung dịch đã thử vào cốc thải, không đổ xuống bồn rửa.';

export const meta = {
  id: 'h12_kim_loai_muoi',
  grade: 'Hoá 12',
  layout: 'full',
  book: {
    code: 'CHEM12-35',
    series: 'Kết nối tri thức',
    chapter: 6,
    chapterTitle: 'Đại cương về kim loại',
    lesson: 19,
    lessonTitle: 'Tính chất vật lí và tính chất hoá học của kim loại',
    pages: '93',
  },
  title: 'Kim loại với dung dịch muối: đinh Fe trong CuSO₄',
  equation: EQ_FE_CU,
  mainQuestion: 'Khi ngâm một kim loại vào dung dịch muối (như đinh Fe trong dung dịch CuSO₄), khi nào phản ứng đẩy kim loại xảy ra, và bề mặt kim loại cùng màu dung dịch biến đổi thế nào theo thời gian ngâm?',
  chain: [
    ['Fe + CuSO₄', 'đinh phủ Cu đỏ, dung dịch nhạt màu xanh'],
    ['Cu + FeSO₄', 'chiều ngược lại không xảy ra'],
    ['Vì sao', 'Fe khử mạnh hơn Cu, nhường electron cho Cu²⁺'],
    ['Sát hạch', 'nhận ra AgNO₃ và ZnSO₄ bằng dây Cu'],
  ],
  disclaimer: 'Bản dựng thử, chưa có giáo viên duyệt. Thí nghiệm theo bài 19 Hoá 12 Kết nối tri thức (lấy qua mô tả của dự án, chưa đối chiếu sách in). Thể tích, nồng độ, khối lượng đinh kim loại và tốc độ bám kim loại theo thời gian ngâm do bài tự đặt để quan sát rõ trên bàn; thời gian đồng hồ được tua nhanh so với thực tế.',
};

export const steps = [
  {
    short: 'Xem cả phòng',
    bench: null,
    link: [0, 1, 2, 3],
    q: 'Trong bể xử lý nước thải xưởng mạ, người ta cho phoi Fe vào để tách ion Cu²⁺ ra thành kim loại đỏ. Ngâm đinh Fe vào dung dịch CuSO₄ thì điều gì diễn ra theo thời gian, và làm chiều ngược lại có được không?',
    todo: 'Kéo để xoay nhìn quanh phòng, hoặc chạm vào một bàn để tới gần.',
    goal: 'Xoay nhìn quanh phòng, hoặc chạm vào một bàn để tới gần.',
  },
  {
    short: 'Ngâm kim loại',
    bench: 'ngam',
    link: [0, 1],
    q: 'Ngâm đinh Fe vào dung dịch CuSO₄ ở các mốc thời gian khác nhau và đối chiếu với dây Cu trong dung dịch FeSO₄: bề mặt kim loại và màu dung dịch đổi thế nào so với ống đối chứng?',
    todo: 'Nhỏ 3 mL dung dịch muối vào hai ống, chọn thời gian ngâm rồi dùng kẹp gắp kim loại thả vào ống thí nghiệm. Rửa ống để thử ít nhất 2 mốc thời gian của Fe + CuSO₄ và 1 lượt Cu + FeSO₄.',
    goal: 'Chạy ít nhất 2 mốc thời gian của Fe + CuSO₄ và 1 lượt đối chiếu Cu + FeSO₄.',
  },
  {
    short: 'Sát hạch',
    bench: 'an',
    link: 3,
    q: 'Hai ống mất nhãn X và Y chứa hai dung dịch không màu là AgNO₃ và ZnSO₄. Hãy dùng các đoạn dây Cu trên bàn để xác định chất trong mỗi ống.',
    todo: 'Dùng kẹp gắp dây Cu thả vào cả hai ống X và Y, chờ đồng hồ chạy hết 10 phút, quan sát bề mặt dây và màu dung dịch rồi gán nhãn cho X và Y.',
    goal: 'Thả dây Cu ngâm hết 10 phút vào hai ống X, Y rồi gán đúng nhãn cả hai ống.',
  },
];

export const MIX = {
  tu: [
    [
      'Phản ứng đẩy kim loại khỏi dung dịch muối',
      'Kim loại hoạt động mạnh hơn (không phản ứng trực tiếp với nước ở nhiệt độ thường, như Zn, Fe, Cu) khử được ion của kim loại yếu hơn trong dung dịch muối thành kim loại tự do bám trên bề mặt và tạo muối mới.',
    ],
    [
      'Cặp oxi hoá – khử của kim loại',
      'Dạng oxi hoá Mⁿ⁺ và dạng khử M của cùng một nguyên tố kim loại (như Fe²⁺/Fe, Cu²⁺/Cu, Ag⁺/Ag); đã học ở Hoá 12.',
    ],
    [
      'Kim loại bám (mg)',
      'Khối lượng lớp Cu đỏ hoặc Ag trắng xám sinh ra trên bề mặt kim loại theo tính toán của mô hình từ lượng muối đã phản ứng (trên bàn không dùng cân).',
    ],
  ],
  parts: [
    {
      name: 'Đặt vấn đề',
      sub: 'Kim loại mạnh và ion kim loại yếu trong muối',
      scenes: [{ n: 'Khám phá phòng thí nghiệm', steps: [0] }],
    },
    {
      name: 'Tiến hành thí nghiệm',
      sub: 'Theo dõi bề mặt kim loại và màu dung dịch',
      scenes: [
        {
          n: 'Kim loại với dung dịch muối',
          sub: 'Fe + CuSO₄ theo thời gian và đối chiếu Cu + FeSO₄',
          kq: 'Fe đẩy Cu, nhạt xanh',
          steps: [1],
          cot: ['capTg', 'ongExp', 'ongRef', 'klBam'],
        },
      ],
    },
    {
      name: 'Giải thích',
      sub: 'Chiều nhường – nhận electron trên bề mặt',
      scenes: [
        {
          n: 'Vì sao Fe đẩy được Cu còn chiều ngược lại không xảy ra',
          id: 'vi-sao',
          giai: {
            /* Chỉ số mảng steps, đếm từ 0: bước 2 trên lộ trình = 1 */
            buoc: 1,
            q: 'Vì sao đinh Fe phủ lớp Cu đỏ và làm nhạt màu xanh của dung dịch CuSO₄, còn dây Cu trong dung dịch FeSO₄ lại không phản ứng?',
            doc: [
              'Tại bề mặt đinh sắt ngâm trong dung dịch CuSO₄, mỗi nguyên tử Fe nhường 2 electron cho 1 ion Cu²⁺ đang tiếp xúc với đinh: Fe + Cu²⁺ → Fe²⁺ + Cu. Các nguyên tử Cu sinh ra bám ngay lên thân đinh thành lớp màu đỏ ngày càng dày, còn ion Fe²⁺ khuếch tán dần vào dung dịch thay chỗ Cu²⁺ nên màu xanh lam nhạt dần sang lục nhạt.',
              'Phản ứng xảy ra vì Fe có tính khử mạnh hơn Cu (và ion Cu²⁺ có tính oxi hoá mạnh hơn Fe²⁺). Khi thả dây Cu vào dung dịch FeSO₄, Cu không nhường được electron cho Fe²⁺ nên cả bề mặt dây Cu lẫn màu dung dịch đều giữ nguyên.',
            ],
            luu: 'Mở tab Số liệu để đối chiếu lượng Cu bám và màu dung dịch giữa các mốc thời gian đã chạy và lượt đối chiếu Cu + FeSO₄.',
          },
        },
      ],
      sum: 'Kim loại mạnh hơn (không khử nước ở nhiệt độ thường) nhường electron cho cation kim loại yếu hơn trong dung dịch muối, tạo lớp kim loại mới trên bề mặt và muối mới trong dung dịch.',
    },
    {
      name: 'Vận dụng',
      sub: 'Nhận biết hai dung dịch muối không màu',
      scenes: [
        {
          n: 'Phân biệt hai mẫu X, Y',
          sub: 'Thử bằng dây Cu trong 10 phút và gán nhãn',
          kq: 'đúng X, Y',
          steps: [2],
          cot: ['ong', 'hienTuong', 'nhan', 'ketQua'],
        },
      ],
      sum: 'Dựa vào thứ tự Zn > Cu > Ag, chỉ dùng một kim loại trung gian là dây Cu đã phân biệt được hai dung dịch muối không màu AgNO₃ và ZnSO₄.',
    },
  ],
  tongKet: 'Kim loại hoạt động mạnh hơn như Fe khử được ion Cu²⁺ trong dung dịch CuSO₄ thành lớp Cu đỏ bám trên bề mặt đinh và tạo Fe²⁺ làm dung dịch nhạt dần màu xanh lam theo thời gian ngâm, trong khi chiều ngược lại Cu + FeSO₄ không xảy ra; cùng quy luật đó giúp dùng Cu nhận biết dung dịch AgNO₃ với ZnSO₄.',
};

const RINSE = rinse(WASTE_ML);
const ongThamGia = (B, tid) => !B.solo || B.solo === tid;

function layMuoiNgam(B) {
  if (B.data && B.data.muoi) return B.data.muoi;
  if (B.st && B.st.choFeSO4) return 'FeSO4';
  if (B.st && B.st.choCuSO4) return 'CuSO4';
  return null;
}

function layKimLoaiNgam(B) {
  if (B.data && B.data.kimLoai) return B.data.kimLoai;
  if (B.st && B.st.thaCu) return 'Cu';
  if (B.st && B.st.thaFe) return 'Fe';
  return null;
}

function toMauOng(v, muoi, h, vMl, cM, coatK = 0, coatHex = null) {
  if (!v) return;
  if (!muoi) {
    v.mL(0);
    v.tint(0xffffff, 0);
    v.coat?.(0);
    return;
  }
  v.look(mauDungDich(muoi, h, vMl, cM), doMoDungDich(muoi, h, vMl, cM));
  if (coatK > 0 && coatHex) v.coat?.(coatK, coatHex);
  else v.coat?.(0);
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
    /* ---------- Bàn 1 · ngam: Khảo sát cặp kim loại – dung dịch muối theo thời gian ngâm ---------- */
    {
      id: 'ngam',
      name: 'Bàn 1 · Ngâm kim loại trong muối',
      short: 'Ngâm kim loại',
      color: MAU.banNgam,
      at: [-9.0, -5.9],
      ref: { tg: TG_MAC_DINH },
      prefill: false,
      closeup: true,
      closeupHold: HIEN_THI.giuCanCanh,
      eq: EQ_FE_CU,
      cond: `mỗi ống ${fmt(V_ONG, 1)} mL dung dịch muối ${fmt(C_NGAM, 1)} M ở ${NHIET_DO_C} °C · chỉ khác có hay không có kim loại ngâm trong ống (và khác cặp chất, thời gian giữa các lượt)`,
      text: `Nhỏ ${fmt(V_ONG, 1)} mL dung dịch CuSO₄ (hoặc FeSO₄) vào cả hai ống bằng ống hút rời, chọn thời gian ngâm rồi dùng kẹp gắp đinh Fe (hoặc dây Cu) thả vào ống thí nghiệm để đối chiếu bề mặt kim loại và màu dung dịch.`,
      note: NOTE_NGAM,
      view: { target: [0, 1.05, 0.25], w: 8.0, h: 2.9, el: 25, az: -4 },
      items: [
        KE,
        giaOng('ong'),
        {
          id: 'tRef',
          kind: 'tube',
          at: hole(0, 1),
          tag: 'Đối chứng · ống rỗng',
          role: 'ống đối chứng giữ nguyên dung dịch muối không thả kim loại để so màu',
          lop: 'giua',
          tram: 'ong',
        },
        {
          id: 'tExp',
          kind: 'tube',
          at: hole(0, 3),
          tag: 'Thí nghiệm · ống rỗng',
          role: 'ống thí nghiệm nhận mẩu kim loại để theo dõi bề mặt và màu dung dịch theo thời gian',
          lop: 'giua',
          tram: 'ong',
        },
        {
          id: 'cuso4',
          kind: 'dropper',
          at: [-2.8, -0.85],
          opts: {
            title: 'CuSO₄',
            sub: `${fmt(C_NGAM, 1)} M`,
            name: 'Copper(II) sulfate',
            pip: true,
            clear: true,
            content: MAU.cuso4Hex,
          },
          tag: `CuSO₄ ${fmt(C_NGAM, 1)} M`,
          role: 'lọ dung dịch CuSO₄ 0,1 M màu xanh lam có ống hút rời',
          lop: 'sau',
          tram: 'mau',
        },
        {
          id: 'feso4',
          kind: 'dropper',
          at: [-1.9, -0.85],
          opts: {
            title: 'FeSO₄',
            sub: `${fmt(C_NGAM, 1)} M`,
            name: 'Iron(II) sulfate',
            pip: true,
            clear: true,
            content: MAU.feso4Hex,
          },
          tag: `FeSO₄ ${fmt(C_NGAM, 1)} M`,
          role: 'lọ dung dịch FeSO₄ 0,1 M màu lục nhạt có ống hút rời',
          lop: 'sau',
          tram: 'mau',
        },
        {
          id: 'dFe',
          kind: 'dish',
          at: [-1.2, 1.3],
          opts: { chem: 'Fe', n: SO_DINH_NGAM },
          tag: 'Đinh Fe',
          role: 'đĩa sứ đựng mẩu đinh sắt nhỏ 0,50 g dài khoảng 1,5 cm',
          lop: 'truoc',
        },
        {
          id: 'dCu',
          kind: 'dish',
          at: [-0.8, 1.3],
          opts: { chem: 'Cu', n: SO_DAY_NGAM },
          tag: 'Dây Cu',
          role: 'đĩa sứ đựng đoạn dây đồng đỏ 0,30 g dài khoảng 1,5 cm',
          lop: 'truoc',
        },
        {
          id: 'tongs',
          kind: 'tongs',
          at: [-0.4, 1.5],
          tag: 'Kẹp gắp',
          role: 'kẹp thép gắp mẩu kim loại thả vào miệng ống nghiệm',
          lop: 'truoc',
        },
        {
          id: 'timer',
          kind: 'timer',
          at: [0, 1.0],
          tag: 'Đồng hồ',
          say: 'Đồng hồ tự chạy khi thả kim loại vào ống thí nghiệm.',
          role: 'đồng hồ theo dõi thời gian ngâm',
          lop: 'truoc',
          tram: 'ong',
        },
        SINK, WASH, WASTE,
      ],
      init(B) {
        B.data = {
          muoi: null,
          kimLoai: null,
          daNho: { tRef: false, tExp: false },
          daThaExp: false,
        };
        ['tRef', 'tExp'].forEach((tid) => {
          toMauOng(B.vessel[tid], null, 0, V_ONG, C_NGAM);
        });
        B.clock(0);
      },
      steps: [
        {
          id: 'choCuSO4',
          var: 'choCuSO4',
          role: 'prepare',
          optional: true,
          until: 'daChoMuoi',
          due: (B) => !B.st.daChoMuoi,
          verb: 'drip',
          item: 'cuso4',
          into: ['tRef', 'tExp'],
          ml: V_ONG,
          drawMl: DRAW_ML,
          drop: MAU.cuso4,
          label: `Nhỏ ${fmt(V_ONG, 0)} mL CuSO₄ ${fmt(C_NGAM, 1)} M vào hai ống`,
          guard(B) {
            if (B.st.daChoMuoi) return 'Hai ống đã có dung dịch muối. Bấm Làm lại để rửa ống trước khi đổi dung dịch.';
            return null;
          },
          during(B) {
            ['tRef', 'tExp'].forEach((tid) => {
              if (!ongThamGia(B, tid)) return;
              B.vessel[tid].look(MAU.cuso4, HIEN_THI.opacityCuSO4);
            });
          },
          apply(B) {
            B.st.daChoMuoi = true;
            B.data.muoi = 'CuSO4';
            ['tRef', 'tExp'].forEach((tid) => {
              if (!ongThamGia(B, tid)) return;
              B.data.daNho[tid] = true;
              B.vessel[tid].mL(V_ONG);
              toMauOng(B.vessel[tid], 'CuSO4', 0, V_ONG, C_NGAM);
            });
            B.d.chem.show(B);
          },
        },
        {
          id: 'choFeSO4',
          var: 'choFeSO4',
          role: 'prepare',
          optional: true,
          until: 'daChoMuoi',
          verb: 'drip',
          item: 'feso4',
          into: ['tRef', 'tExp'],
          ml: V_ONG,
          drawMl: DRAW_ML,
          drop: MAU.feso4,
          label: `Nhỏ ${fmt(V_ONG, 0)} mL FeSO₄ ${fmt(C_NGAM, 1)} M vào hai ống`,
          guard(B) {
            if (B.st.daChoMuoi) return 'Hai ống đã có dung dịch muối. Bấm Làm lại để rửa ống trước khi đổi dung dịch.';
            return null;
          },
          during(B) {
            ['tRef', 'tExp'].forEach((tid) => {
              if (!ongThamGia(B, tid)) return;
              B.vessel[tid].look(MAU.feso4, HIEN_THI.opacityFeSO4);
            });
          },
          apply(B) {
            B.st.daChoMuoi = true;
            B.data.muoi = 'FeSO4';
            ['tRef', 'tExp'].forEach((tid) => {
              if (!ongThamGia(B, tid)) return;
              B.data.daNho[tid] = true;
              B.vessel[tid].mL(V_ONG);
              toMauOng(B.vessel[tid], 'FeSO4', 0, V_ONG, C_NGAM);
            });
            B.d.chem.show(B);
          },
        },
        {
          id: 'tg',
          role: 'choose',
          var: 'tg',
          repeat: true,
          needs: ['daChoMuoi'],
          until: 'daThaKl',
          due: (B) => !!B.st.daChoMuoi && !B.st.tg && !B.st.daThaKl,
          verb: 'none',
          label: 'Chọn thời gian ngâm',
          options: MUC_TG_NGAM.map((p) => ({
            v: p,
            label: `${p} phút`,
            off: (B) => !B.st.daChoMuoi || !!B.st.daThaKl || !!B.run,
          })),
          guard(B) {
            if (!B.st.daChoMuoi) return 'Hãy nhỏ dung dịch muối vào hai ống trước khi chọn thời gian ngâm.';
            if (B.run || B.st.daThaKl) return 'Đã thả kim loại bắt đầu ngâm. Bấm Làm lại để chọn thời gian khác.';
            return null;
          },
          apply(B) {
            B.d.chem.show(B);
          },
        },
        {
          id: 'thaFe',
          var: 'thaFe',
          role: 'start',
          optional: true,
          needs: ['daChoMuoi', 'tg'],
          until: 'daThaKl',
          due: (B) => !!B.st.daChoMuoi && !!B.st.tg && layMuoiNgam(B) === 'CuSO4' && !B.st.daThaKl,
          verb: 'drop',
          item: 'dFe',
          items: ['tongs'],
          tool: 'tongs',
          pieces: [['dFe', 'tExp']],
          solid: { chem: 'Fe' },
          label: 'Gắp đinh Fe thả vào ống thí nghiệm (đồng hồ chạy)',
          guard(B) {
            if (!B.st.daChoMuoi) return 'Hãy nhỏ dung dịch muối vào hai ống trước.';
            if (!B.st.tg) return 'Hãy chọn thời gian ngâm trước khi thả đinh Fe.';
            if (B.st.daThaKl) return 'Ống thí nghiệm đã có mẩu kim loại. Bấm Làm lại để thử lượt mới.';
            return null;
          },
          apply(B) {
            B.st.daThaKl = true;
            B.data.kimLoai = 'Fe';
            B.data.daThaExp = ongThamGia(B, 'tExp');
            B.d.chem.show(B);
          },
        },
        {
          id: 'thaCu',
          var: 'thaCu',
          role: 'start',
          optional: true,
          needs: ['daChoMuoi', 'tg'],
          until: 'daThaKl',
          due: (B) => !!B.st.daChoMuoi && !!B.st.tg && layMuoiNgam(B) === 'FeSO4' && !B.st.daThaKl,
          verb: 'drop',
          item: 'dCu',
          items: ['tongs'],
          tool: 'tongs',
          pieces: [['dCu', 'tExp']],
          solid: { chem: 'Cu' },
          label: 'Gắp dây Cu thả vào ống thí nghiệm (đồng hồ chạy)',
          guard(B) {
            if (!B.st.daChoMuoi) return 'Hãy nhỏ dung dịch muối vào hai ống trước.';
            if (!B.st.tg) return 'Hãy chọn thời gian ngâm trước khi thả dây Cu.';
            if (B.st.daThaKl) return 'Ống thí nghiệm đã có mẩu kim loại. Bấm Làm lại để thử lượt mới.';
            return null;
          },
          apply(B) {
            B.st.daThaKl = true;
            B.data.kimLoai = 'Cu';
            B.data.daThaExp = ongThamGia(B, 'tExp');
            B.d.chem.show(B);
          },
        },
      ],
      rinse: RINSE,
      cols: ['Cặp · thời gian', 'Ống thí nghiệm', 'Ống đối chứng', 'Kim loại bám (mg)'],
      chem: {
        speed: (B) => speedNgam(B.level.tg || TG_MAC_DINH),
        marks() {
          return [];
        },
        frame(B, t) {
          const muoi = layMuoiNgam(B) || 'CuSO4';
          const kl = layKimLoaiNgam(B) || 'Fe';
          const tg = B.level.tg || TG_MAC_DINH;
          const w = windowNgam(tg);
          const tCur = Math.min(t, w);
          const phutCur = tCur / (w / tg);

          if (B.data.daNho.tRef) {
            toMauOng(B.vessel.tRef, muoi, 0, V_ONG, C_NGAM);
          } else {
            toMauOng(B.vessel.tRef, null, 0, V_ONG, C_NGAM);
          }
          if (!B.data.daNho.tExp) {
            toMauOng(B.vessel.tExp, null, 0, V_ONG, C_NGAM);
          } else if (B.data.daThaExp) {
            const kq = ngamKimLoai(kl, muoi, phutCur, V_ONG, C_NGAM);
            toMauOng(B.vessel.tExp, muoi, kq.h, V_ONG, C_NGAM, kq.coatK, kq.coatHex);
          } else {
            toMauOng(B.vessel.tExp, muoi, 0, V_ONG, C_NGAM);
          }

          const fin = t >= w;
          setT(B, tCur, fin);
          this.show(B);
          return { done: fin };
        },
        show(B) {
          const muoi = layMuoiNgam(B);
          const kl = layKimLoaiNgam(B);
          const tg = B.level.tg || TG_MAC_DINH;
          if (!muoi) {
            B.tag('tRef', chipOngNgam('tRef', 'rong'));
            B.tag('tExp', chipOngNgam('tExp', 'rong'));
            return;
          }
          const coRef = !!(B.data && B.data.daNho && B.data.daNho.tRef);
          const coExp = !!(B.data && B.data.daNho && B.data.daNho.tExp);
          if (coRef) B.vessel.tRef.mL(V_ONG);
          else toMauOng(B.vessel.tRef, null, 0, V_ONG, C_NGAM);
          if (coExp) B.vessel.tExp.mL(V_ONG);
          else toMauOng(B.vessel.tExp, null, 0, V_ONG, C_NGAM);

          if (!B.run) {
            if (coRef) {
              toMauOng(B.vessel.tRef, muoi, 0, V_ONG, C_NGAM);
              B.tag('tRef', chipOngNgam('tRef', 'da_nho', { muoi, tg }));
            } else {
              B.tag('tRef', chipOngNgam('tRef', 'rong'));
            }
            if (coExp) {
              toMauOng(B.vessel.tExp, muoi, 0, V_ONG, C_NGAM);
              B.tag('tExp', chipOngNgam('tExp', 'da_nho', { muoi, tg, daChonTg: !!B.st.tg }));
            } else {
              B.tag('tExp', chipOngNgam('tExp', 'rong'));
            }
            return;
          }
          const w = windowNgam(tg);
          const tCur = Math.min(B.run.t, w);
          const phutCur = tCur / (w / tg);
          const pha = B.run.done ? 'xong' : 'dang_chay';
          B.tag('tRef', coRef ? chipOngNgam('tRef', pha, { muoi, tg }) : chipOngNgam('tRef', 'rong'));
          if (!coExp) {
            B.tag('tExp', chipOngNgam('tExp', 'rong'));
            return;
          }
          if (!B.data.daThaExp) {
            B.tag('tExp', chipOngNgam('tExp', 'da_nho', { muoi, tg, daChonTg: false }));
            return;
          }
          const kq = ngamKimLoai(kl, muoi, phutCur, V_ONG, C_NGAM);
          if (B.run.done) {
            toMauOng(B.vessel.tExp, muoi, kq.h, V_ONG, C_NGAM, kq.coatK, kq.coatHex);
          }
          B.tag('tExp', chipOngNgam('tExp', pha, { kimLoai: kl, muoi, tg, kq }));
        },
        row(B) {
          const muoi = layMuoiNgam(B) || 'CuSO4';
          const kl = layKimLoaiNgam(B) || 'Fe';
          const tg = B.level.tg || TG_MAC_DINH;
          const kq = B.data.daThaExp ? ngamKimLoai(kl, muoi, tg, V_ONG, C_NGAM) : null;
          const mauRef = muoi === 'CuSO4' ? 'CuSO₄ 0,1 M · giữ xanh lam' : 'FeSO₄ 0,1 M · giữ lục nhạt';
          const ongExp = !B.data.daThaExp
            ? 'chưa thả kim loại (chế độ 1 ống)'
            : kq.coPhanUng
              ? 'đinh phủ Cu đỏ, nhạt màu xanh'
              : 'không phản ứng, giữ màu ban đầu';
          const klBam = !B.data.daThaExp
            ? '—'
            : kq.coPhanUng
              ? `${fmt(kq.klBamMg, 2)} mg Cu`
              : '0,00 mg';
          return {
            key: `${kl}|${muoi}|${tg}${B.solo ? ':' + B.solo : ''}`,
            kimLoai: kl,
            muoi,
            tg,
            solo: B.solo || null,
            level: {
              ...(muoi === 'FeSO4' ? { choFeSO4: true } : { choCuSO4: true }),
              tg,
              ...(kl === 'Cu' ? { thaCu: true } : { thaFe: true }),
            },
            capTg: `${CONG_THUC[kl]} + ${CONG_THUC[muoi]} · ${tg} phút`,
            ongExp,
            ongRef: B.solo === 'tExp' ? '— (chế độ 1 ống)' : mauRef,
            klBam,
          };
        },
        read(B) {
          const muoi = layMuoiNgam(B);
          const kl = layKimLoaiNgam(B);
          const tg = B.level.tg || TG_MAC_DINH;
          const w = windowNgam(tg);
          const tCur = B.run ? Math.min(B.run.t, w) : 0;
          const phutCur = w > 0 ? (tCur / w) * tg : 0;
          if (!muoi) {
            return {
              label: 'Đồng hồ theo dõi thời gian ngâm',
              big: fmt(0, 1),
              unit: 'phút',
              cells: [
                ['Cu²⁺ còn lại', '—'],
                ['Fe²⁺ trong ống', '—'],
                ['Cu bám trên đinh', '0,00 mg'],
              ],
            };
          }
          const kq = B.run && B.data.daThaExp
            ? ngamKimLoai(kl, muoi, phutCur, V_ONG, C_NGAM)
            : ngamKimLoai(kl || 'Fe', muoi, 0, V_ONG, C_NGAM);
          const cu2Con = muoi === 'CuSO4' ? `${fmt(kq.nMuoiCon, 2)} mmol` : '0,00 mmol';
          const fe2TrongOng = muoi === 'FeSO4'
            ? `${fmt(kq.nMuoi0, 2)} mmol`
            : `${fmt(kq.nIonMoi, 2)} mmol`;
          const cuBam = `${fmt(kq.klBamMg, 2)} mg`;
          return {
            label: `Đồng hồ theo dõi (${ B.st.tg || B.run ? `${tg} phút · ${fmt(tCur, 0)} s` : 'chờ chọn thời gian' })`,
            big: fmt(phutCur, 1),
            unit: 'phút',
            cells: [
              ['Cu²⁺ còn lại', cu2Con],
              ['Fe²⁺ trong ống', fe2TrongOng],
              ['Cu bám trên đinh', cuBam],
            ],
          };
        },
      },
    },

    /* ---------- Bàn 2 · an: Sát hạch phân biệt hai ống dung dịch muối mất nhãn X, Y bằng dây Cu ---------- */
    {
      id: 'an',
      name: 'Bàn 2 · Sát hạch hai mẫu mất nhãn',
      short: 'Sát hạch',
      color: MAU.banAn,
      at: [9.0, -5.9],
      prefill: true,
      closeup: true,
      closeupHold: HIEN_THI.giuCanCanh,
      eq: EQ_CU_AG,
      cond: `hai ống mất nhãn X, Y (mỗi ống ${fmt(V_ONG, 1)} mL dung dịch không màu ${fmt(C_AN, 2)} M ở ${NHIET_DO_C} °C) · cùng thả 1 đoạn dây Cu · chỉ khác muối trong ống`,
      text: `Hai ống X, Y có sẵn ${fmt(V_ONG, 1)} mL hai dung dịch không màu AgNO₃ và ZnSO₄ ${fmt(C_AN, 2)} M đã mất nhãn. Dùng kẹp gắp dây Cu thả vào hai ống, theo dõi hết ${TG_AN_PHUT} phút rồi gán nhãn cho cả cặp.`,
      note: NOTE_AN,
      view: { target: [0, 1.0, 0.25], w: 7.6, h: 2.8, el: 25, az: 4 },
      items: [
        giaOng('ong'),
        {
          id: 'tX',
          kind: 'tube',
          at: hole(0, 1),
          tag: `Ống X · ${fmt(V_ONG, 1)} mL · chưa thử`,
          role: 'ống mất nhãn X chứa sẵn 3,0 mL dung dịch muối không màu 0,05 M',
          lop: 'giua',
          tram: 'ong',
        },
        {
          id: 'tY',
          kind: 'tube',
          at: hole(0, 3),
          tag: `Ống Y · ${fmt(V_ONG, 1)} mL · chưa thử`,
          role: 'ống mất nhãn Y chứa sẵn 3,0 mL dung dịch muối không màu 0,05 M',
          lop: 'giua',
          tram: 'ong',
        },
        {
          id: 'dCu',
          kind: 'dish',
          at: [-1.2, 1.3],
          opts: { chem: 'Cu', n: SO_DAY_AN },
          tag: 'Dây Cu · 2 đoạn',
          role: 'đĩa sứ đựng 2 đoạn dây đồng đỏ 0,30 g dài khoảng 1,5 cm',
          lop: 'truoc',
        },
        {
          id: 'tongs',
          kind: 'tongs',
          at: [-0.6, 1.5],
          tag: 'Kẹp gắp',
          role: 'kẹp thép gắp từng đoạn dây Cu thả vào ống X và ống Y',
          lop: 'truoc',
        },
        {
          id: 'timer',
          kind: 'timer',
          at: [0, 1.0],
          tag: 'Đồng hồ',
          say: 'Đồng hồ tự chạy khi thả dây Cu vào các ống.',
          role: 'đồng hồ theo dõi lượt ngâm 10 phút',
          lop: 'truoc',
          tram: 'ong',
        },
        SINK, WASH, WASTE,
      ],
      init(B) {
        B.data = {
          seed: B.opts.seed ?? seedPhien(),
          daTha: { tX: false, tY: false },
          gan: {},
          examOk: false,
          khoa: false,
        };
        ['tX', 'tY'].forEach((tid) => {
          B.vessel[tid].mL(V_ONG);
          toMauOng(B.vessel[tid], 'ZnSO4', 0, V_ONG, C_AN);
        });
        B.clock(0);
      },
      steps: [
        {
          id: 'thaCuAn',
          role: 'start',
          verb: 'drop',
          item: 'dCu',
          items: ['tongs'],
          tool: 'tongs',
          pieces: [['dCu', 'tX'], ['dCu', 'tY']],
          solid: { chem: 'Cu' },
          label: 'Gắp dây Cu thả vào hai ống X, Y (đồng hồ chạy)',
          apply(B) {
            B.data.daTha = {
              tX: ongThamGia(B, 'tX'),
              tY: ongThamGia(B, 'tY'),
            };
            B.d.chem.show(B);
          },
        },
        ...KY_HIEU_AN.map((ky) => ({
          id: `n${ky}`,
          role: 'choose',
          group: 'nhan',
          var: `n${ky}`,
          optional: true,
          repeat: true,
          free: true,
          needs: ['thaCuAn', 'xongNgamAn'],
          until: 'daCham',
          due: (B) => !!B.st.xongNgamAn && !!(B.run && B.run.done) && !B.st[`n${ky}`] && !B.st.daCham,
          verb: 'none',
          label: `Gán nhãn ống ${ky}`,
          options: DS_SAT_HACH.map((c) => ({
            v: c,
            label: CONG_THUC[c],
            off: (B) => !B.st.xongNgamAn || !!B.st.daCham || !!B.data.khoa || !!(B.run && !B.run.done),
          })),
          guard(B, o) {
            if (B.st.daCham || B.data.khoa) {
              return 'Lượt này đã chấm và bị khoá. Bấm Làm lại để thử đề mới.';
            }
            if (!B.run || !B.run.done || !B.st.xongNgamAn) {
              return `Cần thả dây Cu vào đủ hai ống X, Y và chờ hết ${TG_AN_PHUT} phút trước khi gán nhãn.`;
            }
            const kia = ky === 'X' ? 'nY' : 'nX';
            if (o && B.st[kia] && B.level[kia] === o.v) {
              return `${CONG_THUC[o.v]} đã gán cho ống kia. Mỗi nhãn chỉ gán cho một ống.`;
            }
            return null;
          },
          apply(B) {
            B.data.gan = {
              X: B.st.nX ? B.level.nX : null,
              Y: B.st.nY ? B.level.nY : null,
            };
            if (!B.st.nX || !B.st.nY) {
              B.d.chem.show(B);
              return;
            }
            B.st.daCham = true;
            const seed = B.opts.seed ?? B.data.seed;
            const kq = kiemNhan(B.data.gan, seed);
            if (kq.dat) {
              B.data.examOk = true;
              B.data.khoa = false;
              B.d.chem.show(B);
              B.say(`Đạt Sát hạch: Ống X là ${CONG_THUC[B.data.gan.X]}, Ống Y là ${CONG_THUC[B.data.gan.Y]}.`);
            } else {
              B.data.examOk = false;
              B.data.khoa = true;
              B.d.chem.show(B);
              B.say('Chưa đúng. Bấm Làm lại để thử đề mới.');
            }
          },
        })),
      ],
      rinse: RINSE,
      cols: ['Ống', 'Hiện tượng sau 10 phút', 'Nhãn đã chọn', 'Kết quả'],
      chem: {
        speed: SPEED_AN,
        marks() {
          return [];
        },
        frame(B, t) {
          const dapAn = xao(B.opts.seed ?? B.data.seed);
          const tCur = Math.min(t, WINDOW_AN);
          const phutCur = (tCur / WINDOW_AN) * TG_AN_PHUT;

          KY_HIEU_AN.forEach((ky) => {
            const tid = `t${ky}`;
            const chat = dapAn[ky];
            if (B.data.daTha[tid]) {
              const kq = ngamKimLoai('Cu', chat, phutCur, V_ONG, C_AN);
              toMauOng(B.vessel[tid], chat, kq.h, V_ONG, C_AN, kq.coatK, kq.coatHex);
            } else {
              toMauOng(B.vessel[tid], 'ZnSO4', 0, V_ONG, C_AN);
            }
          });

          const fin = t >= WINDOW_AN;
          if (fin && B.data.daTha.tX && B.data.daTha.tY && !B.solo) {
            B.st.xongNgamAn = true;
          }
          setT(B, tCur, fin);
          this.show(B);
          return { done: fin };
        },
        show(B) {
          const dapAn = xao(B.opts.seed ?? B.data.seed);
          const gan = (B.data && B.data.gan) || {};
          KY_HIEU_AN.forEach((ky) => {
            const tid = `t${ky}`;
            const chat = dapAn[ky];
            B.vessel[tid].mL(V_ONG);
            if (!B.run || !B.data.daTha[tid]) {
              toMauOng(B.vessel[tid], 'ZnSO4', 0, V_ONG, C_AN);
              B.tag(tid, chipOngAn(ky, chat, false, 'ban_dau'));
              return;
            }
            const tCur = Math.min(B.run.t, WINDOW_AN);
            const phutCur = (tCur / WINDOW_AN) * TG_AN_PHUT;
            const pha = B.run.done ? 'xong' : 'dang_chay';
            const kq = ngamKimLoai('Cu', chat, phutCur, V_ONG, C_AN);
            if (B.run.done) {
              toMauOng(B.vessel[tid], chat, kq.h, V_ONG, C_AN, kq.coatK, kq.coatHex);
            }
            B.tag(tid, chipOngAn(ky, chat, !!B.data.examOk, pha, kq, gan[ky] || null));
          });
        },
        row(B) {
          const seed = B.opts.seed ?? B.data.seed;
          const dapAn = xao(seed);
          const sX = B.data.daTha.tX ? ngamKimLoai('Cu', dapAn.X, TG_AN_PHUT, V_ONG, C_AN) : null;
          const sY = B.data.daTha.tY ? ngamKimLoai('Cu', dapAn.Y, TG_AN_PHUT, V_ONG, C_AN) : null;
          return {
            key: `${seed}${B.solo ? ':' + B.solo : ''}`,
            seed,
            solo: B.solo || null,
            htX: sX ? hienTuongBangAn(sX) : '— (chưa thử)',
            htY: sY ? hienTuongBangAn(sY) : '— (chưa thử)',
          };
        },
        read(B) {
          /* Ẩn ô đọc trước khi chấm đạt ở bước Sát hạch (S23, CH5) */
          if (!B.data || !B.data.examOk) {
            return {
              label: '',
              big: '',
              unit: '',
              cells: [['', ''], ['', ''], ['', '']],
            };
          }
          const kqAg = ngamKimLoai('Cu', 'AgNO3', TG_AN_PHUT, V_ONG, C_AN);
          const dapAn = xao(B.opts.seed ?? B.data.seed);
          return {
            label: `Kết quả sau ${TG_AN_PHUT} phút ngâm dây Cu`,
            big: fmt(kqAg.klBamMg, 2),
            unit: 'mg Ag',
            cells: [
              ['Ống X', `${CONG_THUC[dapAn.X]}`],
              ['Ống Y', `${CONG_THUC[dapAn.Y]}`],
              ['Chấm nhãn', 'Đúng cả cặp'],
            ],
          };
        },
      },
    },
  ],
};
