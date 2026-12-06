/* GIÁO ÁN bài CHEM11-43 · Phản ứng tráng bạc của aldehyde (thuốc thử Tollens) (Hoá 11 · Chương 6 · Bài 23).
   Một giáo án dùng chung cho cả 2D (flat/labset2d.js) và 3D (kit/labset.js).
   Mọi con số và phép tính hoá học lấy từ model.js; dữ kiện và nguồn ghi ở facts.md. */

import {
  KE, SINK, WASH, WASTE, rinse, giaOng, hole,
} from '../../kit/khuon_ban.js';
import {
  DROP_ML, LUONG, NHIET_MAC_DINH, NHIET_BAT_BUOC_NONG, NHIET_AN_NONG,
  MUC_NHIET_THU, MUC_NHIET_BAT_BUOC, MUC_NHIET_AN, WINDOW, SPEED,
  PPT_MOC, HIEN_THI, MAU, DS_ALDEHYDE_THU, DS_SAT_HACH, CONG_THUC,
  PT_CH3CHO, PT_HCHO, EQ_CH3CHO, EQ_HCHO,
  luongBanThu, luongBanAn, tHoanTat, trangThaiThu, trangThaiSatHach,
  chipOngThu, chipOngAn, seedPhien, xao, kiemNhan,
} from './model.js';

export {
  DROP_ML, LUONG, NHIET_MAC_DINH, NHIET_BAT_BUOC_NONG, NHIET_AN_NONG,
  MUC_NHIET_THU, MUC_NHIET_BAT_BUOC, MUC_NHIET_AN, WINDOW, SPEED,
  PPT_MOC, HIEN_THI, MAU, DS_ALDEHYDE_THU, DS_SAT_HACH, CONG_THUC,
  PT_CH3CHO, PT_HCHO, EQ_CH3CHO, EQ_HCHO,
  luongBanThu, luongBanAn, tHoanTat, trangThaiThu, trangThaiSatHach,
  chipOngThu, chipOngAn, seedPhien, xao, kiemNhan,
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

const NOTE_AN_TOAN = 'Thuốc thử Tollens phải pha ngay khi dùng và đổ vào cốc thải để huỷ ngay sau thí nghiệm (để lâu sinh chất kết tủa dễ nổ); dung dịch bạc làm đen da, hơi hợp chất carbonyl độc và dễ cháy: ngoài thật làm nơi thoáng hoặc trong tủ hút, chỉ đun cách thuỷ bằng cốc nước nóng, không dùng lửa trần, đeo găng và kính.';

export const meta = {
  id: 'h11_trang_bac',
  grade: 'Hoá 11',
  layout: 'full',
  book: {
    code: 'CHEM11-43',
    series: 'Kết nối tri thức',
    chapter: 6,
    chapterTitle: 'Hợp chất carbonyl – carboxylic acid',
    lesson: 23,
    lessonTitle: 'Hợp chất carbonyl',
    pages: '140',
  },
  title: 'Hợp chất carbonyl: phản ứng tráng bạc với thuốc thử Tollens',
  equation: PT_CH3CHO.text,
  mainQuestion: 'Aldehyde và ketone đều mang nhóm carbonyl (>C=O). Khi ngâm cách thuỷ với thuốc thử Tollens ([Ag(NH₃)₂]OH), chất nào tạo được lớp gương bạc sáng bám trên thành ống nghiệm và nhiệt độ cốc nước ảnh hưởng thế nào?',
  chain: [
    ['Ngâm ở 25 °C', 'cả hai ống chưa hiện lớp bạc'],
    ['Ngâm ở 60–70 °C', 'aldehyde phủ gương bạc, ketone không đổi'],
    ['Vì sao', 'nhóm –CHO bị oxi hoá, phức bạc pha ngay'],
    ['Sát hạch', 'nhận biết hai mẫu mất nhãn'],
  ],
  disclaimer: 'Bản dựng thử, chưa có giáo viên duyệt. Thí nghiệm theo bài 23 Hoá 11 Kết nối tri thức (lấy qua mô tả của dự án, chưa đối chiếu sách in). Thể tích, nồng độ, mức nhiệt cốc nước và thời gian xuất hiện lớp bạc là số minh hoạ do bài tự đặt (đã rút ngắn so với thật); bộ đun cách thuỷ giản lược thành cốc nước pha sẵn theo mức nhiệt đã chọn, và lớp bạc trên màn hình là minh hoạ.',
};

export const steps = [
  {
    short: 'Xem cả phòng',
    bench: null,
    link: [0, 1, 2, 3],
    q: 'Lớp mặt sau của gương soi hay mặt trong ruột phích đều là một màng bạc rất mỏng tạo ra từ dung dịch trong suốt. Vì sao aldehyde tráng được lớp bạc đó còn ketone thì không?',
    todo: 'Kéo để xoay nhìn quanh phòng, hoặc chạm vào một bàn để tới gần.',
    goal: 'Xoay nhìn quanh phòng, hoặc chạm vào một bàn để tới gần.',
  },
  {
    short: 'Thuốc thử Tollens',
    bench: 'thu',
    link: [0, 1],
    q: 'Cho cùng số giọt ketone (CH₃COCH₃) và aldehyde (CH₃CHO hoặc HCHO) vào hai ống chứa [Ag(NH₃)₂]OH rồi ngâm ở 25 °C và 60 °C, thành ống nào phủ lớp bạc sáng?',
    todo: 'Nhỏ 5 giọt CH₃COCH₃ vào ống đối chứng và 5 giọt CH₃CHO vào ống thí nghiệm, ngâm ở 25 °C để theo dõi; xong thì Làm lại, giữ CH₃CHO và đổi cốc nước sang 60 °C chạy lượt hai (có thể thử thêm ở 70 °C hoặc đổi sang HCHO).',
    goal: 'Hoàn thành hai lượt ngâm CH₃CHO đối chứng CH₃COCH₃ ở 25 °C và 60 °C.',
  },
  {
    short: 'Sát hạch',
    bench: 'an',
    link: 3,
    q: 'Hai ống X, Y chứa riêng dung dịch CH₃CHO và CH₃COCH₃ nhưng đã mất nhãn. Hãy dùng thuốc thử và cốc nước trên bàn để xác định chất trong mỗi ống.',
    todo: 'Nhỏ 10 giọt [Ag(NH₃)₂]OH 0,10 M vào hai ống X, Y, chọn nhiệt độ cốc nước phù hợp, ngâm hai ống tới khi chạy xong rồi gán nhãn cho cả X và Y.',
    goal: 'Ngâm hai ống X, Y ở 65 °C rồi gán đúng nhãn cho cả hai ống.',
  },
];

export const MIX = {
  tu: [
    [
      'Thuốc thử Tollens ([Ag(NH₃)₂]OH)',
      'Dung dịch phức bạc – ammonia trong môi trường kiềm, dùng để nhận biết nhóm chức aldehyde qua lớp bạc sáng bám thành ống; phải pha ngay trước khi dùng và huỷ ngay sau thí nghiệm vì để lâu tạo kết tủa dễ nổ.',
    ],
    [
      'Đun cách thuỷ',
      'Làm nóng ống nghiệm gián tiếp trong cốc nước nóng (60–70 °C) thay vì hơ trực tiếp trên ngọn lửa trần, vừa tránh bắt cháy hơi chất hữu cơ vừa giúp bạc kết tinh đều thành mặt gương sáng thay vì vẩn đen.',
    ],
    [
      'Ag bám (thí nghiệm)',
      'Khối lượng bạc kim loại kết tủa lên thành ống nghiệm do mô hình tính từ số mol phức bạc đã phản ứng theo phương trình (trên bàn không cạo lớp bạc ra cân).',
    ],
  ],
  parts: [
    {
      name: 'Đặt vấn đề',
      sub: 'Aldehyde và ketone trước thuốc thử Tollens',
      scenes: [{ n: 'Khám phá phòng thí nghiệm', steps: [0] }],
    },
    {
      name: 'Tiến hành thí nghiệm',
      sub: 'So aldehyde và ketone ở các mức nhiệt',
      scenes: [
        {
          n: 'Aldehyde và ketone với [Ag(NH₃)₂]OH',
          sub: 'Ngâm cách thuỷ ở 25 °C và 60 °C (thử thêm 70 °C, HCHO)',
          kq: '60 °C: aldehyde phủ bạc',
          steps: [1],
          cot: ['mauNhiet', 'ongExp', 'ongRef', 'xongSau'],
        },
      ],
    },
    {
      name: 'Giải thích',
      sub: 'Vai trò nhóm –CHO và an toàn thuốc thử',
      scenes: [
        {
          n: 'Vì sao tráng được gương bạc',
          id: 'vi-sao',
          giai: {
            /* Chỉ số mảng steps đếm từ 0: bước 2 trên lộ trình = 1 */
            buoc: 1,
            q: 'Vì sao aldehyde tráng được gương bạc còn ketone thì không, và vì sao thuốc thử Tollens phải pha ngay trước khi dùng?',
            doc: [
              'Trong phân tử aldehyde (như CH₃CHO và HCHO), nhóm carbonyl liên kết trực tiếp với ít nhất một nguyên tử H tạo thành nhóm –CHO dễ bị oxi hoá nhẹ. Khi đun cách thuỷ ở 60–70 °C, nhóm –CHO khử phức [Ag(NH₃)₂]⁺ về kim loại Ag kết tinh đều trên thành thuỷ tinh sạch tạo lớp gương sáng (riêng HCHO bị oxi hoá tiếp thành muối carbonate nên 1 mol HCHO cho tối đa 4 mol Ag). Ở ketone như CH₃COCH₃, nguyên tử carbon của nhóm >C=O liên kết với hai gốc hydrocarbon bền nên không phản ứng với thuốc thử Tollens.',
              'Dung dịch thuốc thử Tollens chứa phức bạc – ammonia trong môi trường kiềm; nếu pha sẵn để lâu sẽ chuyển hoá dần tạo kết tủa bạc nitride (Ag₃N) rất nhạy nổ ngay cả khi chạm nhẹ. Vì vậy trong phòng thí nghiệm cũng như ở xưởng tráng gương, tráng ruột phích, thuốc thử này luôn được pha ngay trước lúc dùng và phần dư phải đổ vào cốc thải để huỷ ngay sau thí nghiệm.',
            ],
            luu: 'Mở tab Số liệu để đối chiếu thời gian phủ bạc và lượng bạc tính theo mô hình giữa các mức nhiệt độ và giữa CH₃CHO với HCHO.',
          },
        },
      ],
      sum: 'Nhóm –CHO giúp aldehyde khử [Ag(NH₃)₂]⁺ thành lớp gương bạc khi đun cách thuỷ, khác hẳn ketone; thuốc thử Tollens phải pha ngay khi dùng để tránh tạo kết tủa gây nổ.',
    },
    {
      name: 'Vận dụng',
      sub: 'Nhận biết hai mẫu mất nhãn',
      scenes: [
        {
          n: 'Phân biệt hai mẫu mất nhãn X, Y',
          sub: 'Thêm [Ag(NH₃)₂]OH, ngâm nóng và gán nhãn',
          kq: 'đúng X, Y',
          steps: [2],
          cot: ['nhiet', 'mauX', 'mauY', 'nhanX', 'nhanY'],
        },
      ],
      sum: 'Kết hợp thuốc thử Tollens với đun cách thuỷ ở 65 °C giúp nhận biết chính xác mẫu aldehyde CH₃CHO ra khỏi mẫu ketone CH₃COCH₃.',
    },
  ],
  tongKet: 'Cùng mang nhóm >C=O nhưng chỉ aldehyde (có nhóm –CHO) mới bị thuốc thử Tollens oxi hoá khi đun cách thuỷ 60–70 °C tạo lớp bạc sáng bám thành ống (1 mol CH₃CHO cho 2 mol Ag, 1 mol HCHO cho 4 mol Ag), còn ketone như CH₃COCH₃ không phản ứng; thuốc thử Tollens phải pha ngay khi dùng và huỷ ngay sau thí nghiệm để đảm bảo an toàn.',
};

const RINSE = rinse(LUONG.cocThaiMl);
const ongThamGia = (B, tid) => !B.solo || B.solo === tid;

/* Vẽ lớp gương bạc trên thành ống theo kết luận cổng C2: chỉ dùng v.tint theo tiến độ p, không gọi v.ppt cho bạc */
function veOngTrangBac(v, kq) {
  if (!v) return;
  const k = sm(clamp(kq ? kq.p : 0));
  if (k > 0) {
    v.tint(MAU.bac, k, { opacity: HIEN_THI.opacityBac, rough: HIEN_THI.roughBac });
  } else {
    v.tint(0xffffff, 0);
  }
  v.ppt?.(0);
}

/* Đặt dung dịch trong suốt ban đầu cho hai ống của bàn */
function khoiTaoHaiOng(B, ids, mlBanDau, extra = {}) {
  B.data = { daNho: {}, ...extra };
  ids.forEach((tid) => {
    const v = B.vessel[tid];
    v.mL(mlBanDau);
    veOngTrangBac(v, null);
    B.data.daNho[tid] = false;
  });
  B.clock(0);
}

/* Lấy mã aldehyde đang dùng trong ống thí nghiệm trên bàn thu */
function layAldehydeThu(B) {
  if (B.data && B.data.mauExp) return B.data.mauExp;
  if (B.st && B.st.nhoHcho) return 'HCHO';
  if (B.st && B.st.nhoCh3cho) return 'CH3CHO';
  return null;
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
    /* ---------- Bàn 1 · Thuốc thử Tollens: so sánh aldehyde (CH₃CHO, HCHO) với ketone đối chứng (CH₃COCH₃) ---------- */
    {
      id: 'thu',
      name: 'Bàn 1 · Thuốc thử Tollens',
      short: 'Thuốc thử Tollens',
      color: MAU.banThu,
      at: [-9.0, -5.9],
      ref: { nhiet: NHIET_MAC_DINH },
      prefill: true,
      closeup: true,
      closeupHold: HIEN_THI.giuCanCanh,
      eq: EQ_CH3CHO,
      cond: `mỗi ống ${fmt(LUONG.tolThuMl, 1)} mL [Ag(NH₃)₂]OH ${fmt(LUONG.tolThuM, 2)} M · ${LUONG.mauThuGiot} giọt mẫu ${fmt(LUONG.mauThuM, 2)} M · ngâm cốc nước ${WINDOW} s · chỉ khác chất carbonyl (và nhiệt độ cốc giữa các lượt)`,
      text: `Hai ống nghiệm có sẵn ${fmt(LUONG.tolThuMl, 1)} mL [Ag(NH₃)₂]OH ${fmt(LUONG.tolThuM, 2)} M vừa pha. Nhỏ CH₃COCH₃ vào ống đối chứng, chọn nhỏ CH₃CHO (hoặc HCHO) vào ống thí nghiệm rồi ngâm cách thuỷ để so thành ống.`,
      note: NOTE_AN_TOAN,
      view: { target: [0, 1.05, 0.25], w: 8.0, h: 2.9, el: 25, az: -4 },
      items: [
        KE,
        giaOng('ong'),
        {
          id: 'tRef',
          kind: 'tube',
          at: hole(0, 1),
          tag: `Đối chứng · [Ag(NH₃)₂]OH ${fmt(LUONG.tolThuMl, 1)} mL`,
          role: `ống đối chứng chứa sẵn ${fmt(LUONG.tolThuMl, 1)} mL [Ag(NH₃)₂]OH ${fmt(LUONG.tolThuM, 2)} M`,
          lop: 'giua',
          tram: 'ong',
        },
        {
          id: 'tExp',
          kind: 'tube',
          at: hole(0, 3),
          tag: `Thí nghiệm · [Ag(NH₃)₂]OH ${fmt(LUONG.tolThuMl, 1)} mL`,
          role: `ống thí nghiệm chứa sẵn ${fmt(LUONG.tolThuMl, 1)} mL [Ag(NH₃)₂]OH ${fmt(LUONG.tolThuM, 2)} M`,
          lop: 'giua',
          tram: 'ong',
        },
        {
          id: 'ket',
          kind: 'dropper',
          at: [-3.2, -0.85],
          opts: { title: 'CH₃COCH₃', sub: `${fmt(LUONG.mauThuM, 2)} M`, name: 'Acetone (propanone)', pip: true, clear: true },
          tag: `CH₃COCH₃ ${fmt(LUONG.mauThuM, 2)} M`,
          role: 'lọ dung dịch ketone CH₃COCH₃ 0,05 M có ống hút rời',
          lop: 'sau',
          tram: 'mau',
        },
        {
          id: 'ch3cho',
          kind: 'dropper',
          at: [-2.2, -0.85],
          opts: { title: 'CH₃CHO', sub: `${fmt(LUONG.mauThuM, 2)} M`, name: 'Acetaldehyde (ethanal)', pip: true, clear: true },
          tag: `CH₃CHO ${fmt(LUONG.mauThuM, 2)} M`,
          role: 'lọ dung dịch aldehyde CH₃CHO 0,05 M có ống hút rời',
          lop: 'sau',
          tram: 'mau',
        },
        {
          id: 'hcho',
          kind: 'dropper',
          at: [-1.2, -0.85],
          opts: { title: 'HCHO', sub: `${fmt(LUONG.mauThuM, 2)} M`, name: 'Formaldehyde (methanal)', pip: true, clear: true },
          tag: `HCHO ${fmt(LUONG.mauThuM, 2)} M`,
          role: 'lọ dung dịch aldehyde HCHO 0,05 M có ống hút rời',
          lop: 'sau',
          tram: 'mau',
        },
        {
          id: 'bath',
          kind: 'beaker',
          at: [-0.8, 0.25],
          opts: { h: LUONG.caoCoc, fill: LUONG.mucNuocCoc, khoi: true },
          tag: `H₂O · ${NHIET_MAC_DINH} °C`,
          role: 'cốc nước pha sẵn theo mức nhiệt đã chọn để ngâm ống nghiệm',
          lop: 'truoc',
        },
        {
          id: 'timer',
          kind: 'timer',
          at: [0, 1.0],
          tag: 'Đồng hồ',
          say: 'Đồng hồ tự chạy khi bắt đầu ngâm hai ống vào cốc nước.',
          role: 'đồng hồ bấm giây theo dõi thời gian ngâm',
          lop: 'truoc',
          tram: 'ong',
        },
        SINK, WASH, WASTE,
      ],
      init(B) {
        khoiTaoHaiOng(B, ['tRef', 'tExp'], LUONG.tolThuMl, { mauExp: null });
      },
      steps: [
        {
          id: 'nhoKet',
          role: 'prepare',
          verb: 'drip',
          item: 'ket',
          into: ['tRef'],
          n: LUONG.mauThuGiot,
          drop: MAU.khongMau,
          label: `Nhỏ ${LUONG.mauThuGiot} giọt CH₃COCH₃ ${fmt(LUONG.mauThuM, 2)} M vào ống đối chứng`,
          during(B) {
            if (!ongThamGia(B, 'tRef')) return;
            veOngTrangBac(B.vessel.tRef, null);
          },
          apply(B) {
            if (ongThamGia(B, 'tRef')) {
              B.data.daNho.tRef = true;
              B.vessel.tRef.mL(LUONG.tongThuMl);
              veOngTrangBac(B.vessel.tRef, null);
            }
            B.d.chem.show(B);
          },
        },
        {
          id: 'nhoCh3cho',
          role: 'prepare',
          verb: 'drip',
          item: 'ch3cho',
          into: ['tExp'],
          n: LUONG.mauThuGiot,
          drop: MAU.khongMau,
          optional: true,
          var: 'nhoCh3cho',
          until: 'nhoHcho',
          due: (B) => !!B.st.nhoKet && !B.st.nhoCh3cho && !B.st.nhoHcho && ongThamGia(B, 'tExp'),
          label: `Nhỏ ${LUONG.mauThuGiot} giọt CH₃CHO ${fmt(LUONG.mauThuM, 2)} M vào ống thí nghiệm`,
          guard(B) {
            if (!ongThamGia(B, 'tExp')) return 'Đang ở chế độ chỉ làm với ống đối chứng.';
            if (B.st.nhoHcho) return 'Ống thí nghiệm đã có HCHO. Muốn đổi sang CH₃CHO thì bấm Làm lại.';
            return null;
          },
          during(B) {
            if (!ongThamGia(B, 'tExp')) return;
            veOngTrangBac(B.vessel.tExp, null);
          },
          apply(B) {
            if (ongThamGia(B, 'tExp')) {
              B.data.daNho.tExp = true;
              B.data.mauExp = 'CH3CHO';
              B.vessel.tExp.mL(LUONG.tongThuMl);
              veOngTrangBac(B.vessel.tExp, null);
            }
            B.d.chem.show(B);
          },
        },
        {
          id: 'nhoHcho',
          role: 'prepare',
          verb: 'drip',
          item: 'hcho',
          into: ['tExp'],
          n: LUONG.mauThuGiot,
          drop: MAU.khongMau,
          optional: true,
          var: 'nhoHcho',
          until: 'nhoCh3cho',
          label: `Nhỏ ${LUONG.mauThuGiot} giọt HCHO ${fmt(LUONG.mauThuM, 2)} M vào ống thí nghiệm`,
          guard(B) {
            if (!ongThamGia(B, 'tExp')) return 'Đang ở chế độ chỉ làm với ống đối chứng.';
            if (B.st.nhoCh3cho) return 'Ống thí nghiệm đã có CH₃CHO. Muốn đổi sang HCHO thì bấm Làm lại.';
            return null;
          },
          during(B) {
            if (!ongThamGia(B, 'tExp')) return;
            veOngTrangBac(B.vessel.tExp, null);
          },
          apply(B) {
            if (ongThamGia(B, 'tExp')) {
              B.data.daNho.tExp = true;
              B.data.mauExp = 'HCHO';
              B.vessel.tExp.mL(LUONG.tongThuMl);
              veOngTrangBac(B.vessel.tExp, null);
            }
            B.d.chem.show(B);
          },
        },
        {
          id: 'nhietThu',
          role: 'choose',
          var: 'nhiet',
          repeat: true,
          verb: 'none',
          items: ['bath'],
          due: (B) => !!B.st.nhoKet && (!ongThamGia(B, 'tExp') || !!(B.st.nhoCh3cho || B.st.nhoHcho)) && !B.st.nhietThu,
          label: 'Chọn nhiệt độ cốc nước',
          options: MUC_NHIET_THU.map((t) => ({
            v: t,
            label: `${t} °C`,
            off: (B) => !!(B.run || B.st.goThu),
          })),
          guard(B) {
            if (B.run || B.st.goThu) return 'Lượt ngâm đã bắt đầu. Bấm Làm lại để thử mức nhiệt khác.';
            return null;
          },
          apply(B) {
            B.d.chem.show(B);
          },
        },
        {
          id: 'goThu',
          role: 'start',
          verb: 'dip',
          item: 'bath',
          vessels: ['tRef', 'tExp'],
          items: ['timer', 'tRef', 'tExp'],
          needs: ['nhoKet'],
          due: (B) => !!B.st.nhoKet && (!ongThamGia(B, 'tExp') || !!(B.st.nhoCh3cho || B.st.nhoHcho)) && !!B.st.nhietThu && !B.st.goThu,
          label: 'Ngâm hai ống vào cốc nước và bấm đồng hồ',
          guard(B) {
            if (ongThamGia(B, 'tExp') && !B.st.nhoCh3cho && !B.st.nhoHcho) {
              return 'Hãy nhỏ 5 giọt CH₃CHO hoặc HCHO vào ống thí nghiệm trước khi ngâm.';
            }
            return null;
          },
        },
      ],
      rinse: RINSE,
      cols: ['Mẫu thử · nhiệt độ', 'Ống thí nghiệm', 'Ống CH₃COCH₃', 'Xong bạc sau'],
      chem: {
        speed: SPEED,
        marks(B) {
          if (!ongThamGia(B, 'tExp')) return [];
          const chatExp = layAldehydeThu(B);
          if (!chatExp) return [];
          const nhiet = B.level.nhiet ?? NHIET_MAC_DINH;
          const tx = tHoanTat(chatExp, nhiet);
          if (tx === null) return [];
          const kqXong = trangThaiThu(chatExp, nhiet, tx);
          return [{
            tag: 'tExp',
            ring: 'tExp',
            at: tx,
            say: `Ống thí nghiệm (${CONG_THUC[chatExp]}): thành ống đã ${kqXong.nhanBac} (${fmt(kqXong.agMg, 2)} mg Ag) sau ${fmt(tx, 1)} s.`,
          }];
        },
        frame(B, t) {
          const nhiet = B.level.nhiet ?? NHIET_MAC_DINH;
          const chatExp = layAldehydeThu(B);
          const tCur = Math.min(t, WINDOW);
          if (ongThamGia(B, 'tRef') && B.data.daNho.tRef) {
            veOngTrangBac(B.vessel.tRef, trangThaiThu('CH3COCH3', nhiet, tCur));
          }
          if (ongThamGia(B, 'tExp') && chatExp) {
            veOngTrangBac(B.vessel.tExp, trangThaiThu(chatExp, nhiet, tCur));
          }
          B.fizz('bath', nhiet > NHIET_MAC_DINH && t < WINDOW ? HIEN_THI.hoiCocNong : 0);
          const fin = t >= WINDOW;
          if (fin) B.fizz('bath', 0);
          setT(B, tCur, fin);
          this.show(B);
          return { done: fin };
        },
        show(B) {
          const nhiet = B.level.nhiet ?? NHIET_MAC_DINH;
          B.tag('bath', `H₂O · ${nhiet} °C`);

          /* Ống đối chứng tRef */
          if (!ongThamGia(B, 'tRef') || (!B.data.daNho.tRef && !B.run)) {
            B.vessel.tRef.mL(LUONG.tolThuMl);
            veOngTrangBac(B.vessel.tRef, null);
            B.tag('tRef', chipOngThu('ref', 'CH3COCH3', nhiet, 'ban_dau'));
          } else if (!B.run) {
            B.vessel.tRef.mL(LUONG.tongThuMl);
            veOngTrangBac(B.vessel.tRef, null);
            B.tag('tRef', chipOngThu('ref', 'CH3COCH3', nhiet, 'chuan_bi'));
          } else {
            const tCur = Math.min(B.run.t, WINDOW);
            const kqRef = trangThaiThu('CH3COCH3', nhiet, tCur);
            B.vessel.tRef.mL(LUONG.tongThuMl);
            if (B.run.done) veOngTrangBac(B.vessel.tRef, kqRef);
            B.tag('tRef', chipOngThu('ref', 'CH3COCH3', nhiet, B.run.done ? 'xong' : 'dang_chay', kqRef));
          }

          /* Ống thí nghiệm tExp */
          const chatExp = layAldehydeThu(B);
          if (!ongThamGia(B, 'tExp') || (!chatExp && !B.run)) {
            B.vessel.tExp.mL(LUONG.tolThuMl);
            veOngTrangBac(B.vessel.tExp, null);
            B.tag('tExp', chipOngThu('exp', 'CH3CHO', nhiet, 'ban_dau'));
          } else if (!B.run) {
            B.vessel.tExp.mL(LUONG.tongThuMl);
            veOngTrangBac(B.vessel.tExp, null);
            B.tag('tExp', chipOngThu('exp', chatExp, nhiet, 'chuan_bi'));
          } else {
            const c = chatExp || 'CH3CHO';
            const tCur = Math.min(B.run.t, WINDOW);
            const kqExp = trangThaiThu(c, nhiet, tCur);
            B.vessel.tExp.mL(LUONG.tongThuMl);
            if (B.run.done) veOngTrangBac(B.vessel.tExp, kqExp);
            B.tag('tExp', chipOngThu('exp', c, nhiet, B.run.done ? 'xong' : 'dang_chay', kqExp));
          }
        },
        row(B) {
          const nhiet = B.level.nhiet ?? NHIET_MAC_DINH;
          const chatExp = ongThamGia(B, 'tExp') ? (layAldehydeThu(B) || 'CH3CHO') : null;
          const sExp = chatExp ? trangThaiThu(chatExp, nhiet, WINDOW) : null;
          const sRef = ongThamGia(B, 'tRef') ? trangThaiThu('CH3COCH3', nhiet, WINDOW) : null;
          const tx = sExp ? sExp.tHoanTat : null;
          return {
            key: B.solo ? `${chatExp || 'ref'}:${nhiet}:${B.solo}` : `${chatExp}:${nhiet}`,
            chat: chatExp,
            nhietSo: nhiet,
            solo: B.solo || null,
            level: { ...B.level },
            mauNhiet: chatExp ? `${CONG_THUC[chatExp]} · ${nhiet} °C` : `CH₃COCH₃ · ${nhiet} °C`,
            ongExp: sExp
              ? (sExp.daPhuBac ? `${sExp.nhanBac} (${fmt(sExp.agMg, 2)} mg)` : sExp.hienTuongThu)
              : '—',
            ongRef: sRef ? sRef.hienTuongThu : '—',
            xongSau: tx !== null ? `${fmt(tx, 1)} s` : '–',
          };
        },
        read(B) {
          const nhiet = B.level.nhiet ?? NHIET_MAC_DINH;
          const tCur = B.run ? Math.min(B.run.t, WINDOW) : 0;
          const chatExp = ongThamGia(B, 'tExp') ? layAldehydeThu(B) : null;
          const sExp = chatExp && B.run ? trangThaiThu(chatExp, nhiet, tCur) : null;
          const sRef = ongThamGia(B, 'tRef') && B.run ? trangThaiThu('CH3COCH3', nhiet, tCur) : null;
          const tx = sExp ? sExp.tHoanTat : null;
          return {
            label: `Đồng hồ theo dõi ở ${nhiet} °C`,
            big: fmt(tCur, 1),
            unit: 's',
            cells: [
              ['Ag bám (thí nghiệm)', sExp ? `${fmt(sExp.agMg, 2)} mg` : '0,00 mg'],
              ['Ag bám (CH₃COCH₃)', sRef ? `${fmt(sRef.agMg, 2)} mg` : '0,00 mg'],
              ['Xong bạc sau', B.run && tx !== null && tCur >= tx ? `${fmt(tx, 1)} s` : '–'],
            ],
          };
        },
      },
    },

    /* ---------- Bàn 2 · Sát hạch: phân biệt hai mẫu mất nhãn X, Y ---------- */
    {
      id: 'an',
      name: 'Bàn 2 · Hai mẫu mất nhãn X, Y',
      short: 'Sát hạch',
      color: MAU.banAn,
      at: [9.0, -5.9],
      ref: { nhiet: NHIET_MAC_DINH },
      prefill: true,
      closeup: true,
      closeupHold: HIEN_THI.giuCanCanh,
      eq: EQ_CH3CHO,
      cond: `mỗi ống ${fmt(LUONG.mauAnMl, 1)} mL mẫu ẩn ${fmt(LUONG.mauAnM, 2)} M · ${LUONG.tolAnGiot} giọt [Ag(NH₃)₂]OH ${fmt(LUONG.tolAnM, 2)} M · ngâm cốc nước ${WINDOW} s · chỉ khác mẫu trong ống`,
      text: `Hai ống X, Y có sẵn ${fmt(LUONG.mauAnMl, 1)} mL hai dung dịch CH₃CHO và CH₃COCH₃ ${fmt(LUONG.mauAnM, 2)} M đã mất nhãn. Nhỏ thuốc thử Tollens, chọn nhiệt độ cốc nước phù hợp rồi ngâm để xác định từng ống.`,
      note: NOTE_AN_TOAN,
      view: { target: [0, 1.05, 0.25], w: 8.0, h: 2.9, el: 25, az: 4 },
      items: [
        KE,
        giaOng('ong'),
        {
          id: 'tX',
          kind: 'tube',
          at: hole(0, 1),
          tag: `Mẫu X · ${fmt(LUONG.mauAnMl, 1)} mL`,
          role: `ống mất nhãn X chứa sẵn ${fmt(LUONG.mauAnMl, 1)} mL dung dịch mẫu ẩn`,
          lop: 'giua',
          tram: 'ong',
        },
        {
          id: 'tY',
          kind: 'tube',
          at: hole(0, 3),
          tag: `Mẫu Y · ${fmt(LUONG.mauAnMl, 1)} mL`,
          role: `ống mất nhãn Y chứa sẵn ${fmt(LUONG.mauAnMl, 1)} mL dung dịch mẫu ẩn`,
          lop: 'giua',
          tram: 'ong',
        },
        {
          id: 'tol',
          kind: 'dropper',
          at: [1.5, -0.85],
          opts: { title: '[Ag(NH₃)₂]OH', sub: `${fmt(LUONG.tolAnM, 2)} M`, name: 'Thuốc thử Tollens (pha ngay)', pip: true },
          tag: `[Ag(NH₃)₂]OH ${fmt(LUONG.tolAnM, 2)} M`,
          role: 'lọ tối màu chứa thuốc thử Tollens 0,10 M vừa pha, có ống hút rời',
          lop: 'sau',
          tram: 'thu',
        },
        {
          id: 'bath',
          kind: 'beaker',
          at: [-0.8, 0.25],
          opts: { h: LUONG.caoCoc, fill: LUONG.mucNuocCoc, khoi: true },
          tag: `H₂O · ${NHIET_MAC_DINH} °C`,
          role: 'cốc nước pha sẵn theo mức nhiệt đã chọn để ngâm ống nghiệm',
          lop: 'truoc',
        },
        {
          id: 'timer',
          kind: 'timer',
          at: [0, 1.0],
          tag: 'Đồng hồ',
          say: 'Đồng hồ tự chạy khi bắt đầu ngâm hai ống X, Y vào cốc nước.',
          role: 'đồng hồ bấm giây theo dõi thời gian ngâm',
          lop: 'truoc',
          tram: 'ong',
        },
        SINK, WASH, WASTE,
      ],
      init(B) {
        khoiTaoHaiOng(B, ['tX', 'tY'], LUONG.mauAnMl, {
          gan: {},
          examOk: false,
          examSai: false,
          seed: B.opts.seed ?? seedPhien(),
        });
      },
      steps: [
        {
          id: 'nhoTol',
          role: 'prepare',
          verb: 'drip',
          item: 'tol',
          into: ['tX', 'tY'],
          n: LUONG.tolAnGiot,
          drop: MAU.khongMau,
          label: `Nhỏ ${LUONG.tolAnGiot} giọt [Ag(NH₃)₂]OH ${fmt(LUONG.tolAnM, 2)} M vào hai ống X, Y`,
          during(B) {
            ['tX', 'tY'].forEach((tid) => {
              if (!ongThamGia(B, tid)) return;
              veOngTrangBac(B.vessel[tid], null);
            });
          },
          apply(B) {
            ['tX', 'tY'].forEach((tid) => {
              if (!ongThamGia(B, tid)) return;
              B.data.daNho[tid] = true;
              B.vessel[tid].mL(LUONG.tongAnMl);
              veOngTrangBac(B.vessel[tid], null);
            });
            B.d.chem.show(B);
          },
        },
        {
          id: 'nhietAn',
          role: 'choose',
          var: 'nhiet',
          repeat: true,
          needs: ['nhoTol'],
          verb: 'none',
          items: ['bath'],
          label: 'Chọn nhiệt độ cốc nước',
          options: MUC_NHIET_AN.map((t) => ({
            v: t,
            label: `${t} °C`,
            off: (B) => !!(B.run || B.st.goAn),
          })),
          guard(B) {
            if (B.run || B.st.goAn) return 'Lượt ngâm đã bắt đầu. Bấm Làm lại để thử mức nhiệt khác.';
            return null;
          },
          apply(B) {
            B.d.chem.show(B);
          },
        },
        {
          id: 'goAn',
          role: 'start',
          verb: 'dip',
          item: 'bath',
          vessels: ['tX', 'tY'],
          items: ['timer', 'tX', 'tY'],
          needs: ['nhoTol'],
          label: 'Ngâm hai ống X, Y vào cốc nước và bấm đồng hồ',
        },
        ...['X', 'Y'].map((ky) => ({
          id: `n${ky}`,
          role: 'choose',
          group: 'nhan',
          var: `n${ky}`,
          optional: true,
          repeat: true,
          free: true,
          needs: ['goAn', 'du65'],
          until: 'daCham',
          due: (B) => !!B.st.du65 && !!(B.run && B.run.done) && !B.st[`n${ky}`] && !B.st.daCham,
          verb: 'none',
          label: `Gán nhãn ống ${ky}`,
          options: DS_SAT_HACH.map((c) => ({
            v: c,
            label: CONG_THUC[c],
            off: (B) => !B.st.du65 || !!B.st.daCham || !!(B.run && !B.run.done),
          })),
          guard(B, o) {
            if (B.st.daCham) return 'Lượt này đã chấm và bị khoá. Bấm Làm lại để thử đề mới.';
            if (!B.run || !B.run.done || !B.st.du65) {
              return `Cần chạy xong lượt ngâm nước nóng ${NHIET_AN_NONG} °C để có bằng chứng trước khi gán nhãn.`;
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
              B.data.examSai = false;
              B.d.chem.show(B);
              B.say(`Đạt Sát hạch: Mẫu X là ${CONG_THUC[B.data.gan.X]}, Mẫu Y là ${CONG_THUC[B.data.gan.Y]}.`);
            } else {
              B.data.examOk = false;
              B.data.examSai = true;
              B.d.chem.show(B);
              B.say('Chưa đúng. Bấm Làm lại để thử đề mới.');
            }
          },
        })),
      ],
      rinse: RINSE,
      cols: ['Nhiệt độ', 'Mẫu X', 'Mẫu Y', 'Nhãn X', 'Nhãn Y'],
      chem: {
        speed: SPEED,
        marks(B) {
          const nhiet = B.level.nhiet ?? NHIET_MAC_DINH;
          if (nhiet !== NHIET_AN_NONG) return [];
          const dapAn = xao(B.opts.seed ?? B.data.seed);
          const kyBac = dapAn.X === 'CH3CHO' ? 'X' : 'Y';
          const tid = `t${kyBac}`;
          if (!ongThamGia(B, tid)) return [];
          const tx = tHoanTat('CH3CHO', nhiet);
          if (tx === null) return [];
          return [{
            tag: tid,
            ring: tid,
            at: tx,
            say: `Mẫu ${kyBac}: thành ống đã phủ lớp bạc sáng sau ${fmt(tx, 1)} s.`,
          }];
        },
        frame(B, t) {
          const nhiet = B.level.nhiet ?? NHIET_MAC_DINH;
          const dapAn = xao(B.opts.seed ?? B.data.seed);
          const tCur = Math.min(t, WINDOW);
          if (ongThamGia(B, 'tX') && B.data.daNho.tX) {
            veOngTrangBac(B.vessel.tX, trangThaiSatHach(dapAn.X, nhiet, tCur));
          }
          if (ongThamGia(B, 'tY') && B.data.daNho.tY) {
            veOngTrangBac(B.vessel.tY, trangThaiSatHach(dapAn.Y, nhiet, tCur));
          }
          B.fizz('bath', nhiet > NHIET_MAC_DINH && t < WINDOW ? HIEN_THI.hoiCocNong : 0);
          const fin = t >= WINDOW;
          if (fin) {
            B.fizz('bath', 0);
            if (nhiet === NHIET_AN_NONG && !B.solo) B.st.du65 = true;
          }
          setT(B, tCur, fin);
          this.show(B);
          return { done: fin };
        },
        show(B) {
          const nhiet = B.level.nhiet ?? NHIET_MAC_DINH;
          const dapAn = xao(B.opts.seed ?? B.data.seed);
          B.tag('bath', `H₂O · ${nhiet} °C`);
          const capNhatOng = (tid, ky) => {
            const chat = dapAn[ky];
            if (!ongThamGia(B, tid) || (!B.data.daNho[tid] && !B.run)) {
              B.vessel[tid].mL(LUONG.mauAnMl);
              veOngTrangBac(B.vessel[tid], null);
              B.tag(tid, chipOngAn(ky, chat, false, nhiet, 'ban_dau'));
              return;
            }
            if (!B.run) {
              B.vessel[tid].mL(LUONG.tongAnMl);
              veOngTrangBac(B.vessel[tid], null);
              B.tag(tid, chipOngAn(ky, chat, !!B.data.examOk, nhiet, 'chuan_bi'));
              return;
            }
            const tCur = Math.min(B.run.t, WINDOW);
            const pha = B.run.done ? 'xong' : 'dang_chay';
            const kq = trangThaiSatHach(chat, nhiet, tCur);
            B.vessel[tid].mL(LUONG.tongAnMl);
            if (B.run.done) veOngTrangBac(B.vessel[tid], kq);
            B.tag(tid, chipOngAn(ky, chat, !!B.data.examOk, nhiet, pha, kq));
          };
          capNhatOng('tX', 'X');
          capNhatOng('tY', 'Y');
        },
        row(B) {
          const nhiet = B.level.nhiet ?? NHIET_MAC_DINH;
          const dapAn = xao(B.opts.seed ?? B.data.seed);
          const sX = ongThamGia(B, 'tX') ? trangThaiSatHach(dapAn.X, nhiet, WINDOW) : null;
          const sY = ongThamGia(B, 'tY') ? trangThaiSatHach(dapAn.Y, nhiet, WINDOW) : null;
          const gan = B.data.gan || {};
          return {
            key: `${B.opts.seed ?? B.data.seed}:${nhiet}${B.solo ? ':' + B.solo : ''}`,
            nhietSo: nhiet,
            solo: B.solo || null,
            seed: B.opts.seed ?? B.data.seed,
            nhiet: `${nhiet} °C`,
            mauX: sX ? sX.hienTuongAn : '—',
            mauY: sY ? sY.hienTuongAn : '—',
            nhanX: gan.X ? CONG_THUC[gan.X] : '—',
            nhanY: gan.Y ? CONG_THUC[gan.Y] : '—',
          };
        },
        read(B) {
          const nhiet = B.level.nhiet ?? NHIET_MAC_DINH;
          const dapAn = xao(B.opts.seed ?? B.data.seed);
          const tCur = B.run ? Math.min(B.run.t, WINDOW) : 0;
          const sX = B.run && ongThamGia(B, 'tX') ? trangThaiSatHach(dapAn.X, nhiet, tCur) : null;
          const sY = B.run && ongThamGia(B, 'tY') ? trangThaiSatHach(dapAn.Y, nhiet, tCur) : null;
          const thanhOng = (s) => {
            if (!s) return 'trong suốt';
            if (s.daPhuBac) return 'phủ bạc sáng';
            if (s.p > HIEN_THI.nguongDangPhu) return 'đang phủ bạc';
            return 'trong suốt';
          };
          const trangThaiCham = B.data.examOk
            ? 'Đã đạt'
            : B.data.examSai
              ? 'Chưa đúng'
              : 'Chờ gán đủ 2 nhãn';
          return {
            label: `Đồng hồ theo dõi ở ${nhiet} °C`,
            big: fmt(tCur, 1),
            unit: 's',
            cells: [
              ['Thành ống X', thanhOng(sX)],
              ['Thành ống Y', thanhOng(sY)],
              ['Chấm nhãn', trangThaiCham],
            ],
          };
        },
      },
    },
  ],
};
