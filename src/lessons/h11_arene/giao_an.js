/* GIÁO ÁN bài CHEM11-35 · Oxi hoá C₆H₅CH₃ và C₆H₆ bằng dung dịch KMnO₄ (Hoá 11 · Chương 4 · Bài 17).
   Một giáo án dùng chung cho cả 2D (flat/labset2d.js) và 3D (kit/labset.js).
   Mọi con số và phép tính hoá học lấy từ model.js; dữ kiện và nguồn ghi ở facts.md. */

import {
  KE, SINK, WASH, WASTE, rinse, giaOng, hole,
} from '../../kit/khuon_ban.js';
import {
  DROP_ML, LUONG, NHIET_MAC_DINH, NHIET_NONG, MUC_NHIET_THU, MUC_NHIET_BAT_BUOC, MUC_NHIET_AN,
  WINDOW, SPEED, SHAKE_DUR, PPT_MAX, HIEN_THI, MAU, DS_CHAT, CONG_THUC, PHUONG_TRINH, EQ_DAY_DU,
  luongKMnO4BanDau, tMatMau, trangThaiOng, chipOng, seedPhien, xao, kiemNhan,
} from './model.js';

export {
  DROP_ML, LUONG, NHIET_MAC_DINH, NHIET_NONG, MUC_NHIET_THU, MUC_NHIET_BAT_BUOC, MUC_NHIET_AN,
  WINDOW, SPEED, SHAKE_DUR, PPT_MAX, HIEN_THI, MAU, DS_CHAT, CONG_THUC, PHUONG_TRINH, EQ_DAY_DU,
  luongKMnO4BanDau, tMatMau, trangThaiOng, chipOng, seedPhien, xao, kiemNhan,
};

const clamp = (x) => Math.min(1, Math.max(0, x));
const fmt = (x, d = 1) => Number(x).toFixed(d).replace('.', ',');
const mixHex = (a, b, k) => {
  const p = (s, i) => parseInt(s.slice(1 + 2 * i, 3 + 2 * i), 16);
  const q = clamp(k);
  return '#' + [0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * q).toString(16).padStart(2, '0')).join('');
};
const nowMs = () => (globalThis.performance ? globalThis.performance.now() : Date.now());
const setT = (B, t, last = false) => {
  const now = nowMs();
  if (!last && B._tAt && now - B._tAt < HIEN_THI.nhipDongHoMs) return;
  B._tAt = now;
  B.clock(t);
};

const NOTE_AN_TOAN = 'C₆H₆ và C₆H₅CH₃ dễ cháy, độc (C₆H₆ gây ung thư, phòng thí nghiệm trường tránh dùng, ở trường chỉ xem mô phỏng); ngoài thật hơi C₆H₆ thoát mạnh khi làm nóng nên chỉ làm trong tủ hút, đun cách thuỷ, không dùng lửa trần, đeo găng và kính.';

export const meta = {
  id: 'h11_arene',
  grade: 'Hoá 11',
  layout: 'full',
  book: {
    code: 'CHEM11-35',
    series: 'Kết nối tri thức',
    chapter: 4,
    chapterTitle: 'Hydrocarbon',
    lesson: 17,
    lessonTitle: 'Arene (Hydrocarbon thơm)',
    pages: '107',
  },
  title: 'Arene với KMnO₄: vòng bền, nhánh –CH₃ bị oxi hoá',
  equation: PHUONG_TRINH.text,
  mainQuestion: 'C₆H₆ (benzene) và C₆H₅CH₃ (toluene) đều mang vòng benzene bền và không tan trong nước. Khi lắc với dung dịch KMnO₄ rồi ngâm ở 25 °C và 70 °C, hai chất này giống và khác nhau thế nào?',
  chain: [
    ['Ngâm ở 25 °C', 'lớp KMnO₄ cả hai ống giữ màu tím'],
    ['Ngâm ở 70 °C', 'chỉ C₆H₅CH₃ làm mất màu tím'],
    ['Vì sao', 'vòng π bền, nhóm –CH₃ bị oxi hoá'],
    ['Sát hạch', 'phân biệt hai mẫu không nhãn'],
  ],
  disclaimer: 'Bản dựng thử, chưa có giáo viên duyệt. Thí nghiệm theo bài 17 Hoá 11 Kết nối tri thức (lấy qua mô tả của dự án, chưa đối chiếu sách in). Thể tích, nồng độ, mức nhiệt và thời gian mất màu là số minh hoạ do bài tự đặt (đã rút ngắn so với thật); cốc nước trên bàn được giản lược là nước pha sẵn theo mức nhiệt đã chọn thay cho bộ đun cách thuỷ đầy đủ. Ngoài đời C₆H₆ gây ung thư nên phòng thí nghiệm trường học tránh dùng, ở trường chỉ xem mô phỏng.',
};

export const steps = [
  {
    short: 'Xem cả phòng',
    bench: null,
    link: [0, 1, 2, 3],
    q: 'C₆H₅CH₃ (toluene) có trong sơn, keo dán ở xưởng giày và đồ gỗ, còn C₆H₆ (benzene) thì phòng thí nghiệm trường học tránh dùng. Đều mang vòng benzene, hai chất này có phân biệt được bằng dung dịch KMnO₄ không?',
    todo: 'Kéo để xoay nhìn quanh phòng, hoặc chạm vào một bàn để tới gần.',
    goal: 'Xoay nhìn quanh phòng, hoặc chạm vào một bàn để tới gần.',
  },
  {
    short: 'Thử với KMnO₄',
    bench: 'thu',
    link: [0, 1],
    q: 'Nhỏ cùng lượng KMnO₄ vào ống C₆H₆ và ống C₆H₅CH₃, lắc đều hai lớp rồi ngâm vào cốc nước 25 °C và 70 °C: lớp KMnO₄ ở ống nào mất màu tím?',
    todo: 'Nhỏ 10 giọt KMnO₄ vào hai ống, lắc đều, chọn 25 °C rồi ngâm vào cốc nước để theo dõi; xong thì Làm lại, đổi cốc nước sang 70 °C và chạy lượt hai.',
    goal: 'Hoàn thành cả hai lượt ngâm ở 25 °C và 70 °C trên bàn Thử với KMnO₄.',
  },
  {
    short: 'Sát hạch',
    bench: 'an',
    link: 3,
    q: 'Hai ống X, Y chứa C₆H₆ và C₆H₅CH₃ nhưng đã mất nhãn. Hãy dùng các dụng cụ trên bàn để xác định chất trong mỗi ống.',
    todo: 'Nhỏ 10 giọt KMnO₄ vào hai ống X, Y, lắc đều, chọn nhiệt độ cốc nước phù hợp, ngâm hai ống tới khi chạy xong rồi chọn nhãn cho cả X và Y.',
    goal: 'Ngâm hai ống X, Y ở 70 °C rồi gán đúng nhãn cho cả hai ống.',
  },
];

export const MIX = {
  tu: [
    ['Arene (hydrocarbon thơm)', 'Hydrocarbon trong phân tử có chứa một hay nhiều vòng benzene, như C₆H₆ và C₆H₅CH₃.'],
    ['Đun cách thuỷ', 'Làm nóng ống nghiệm gián tiếp qua nước nóng trong cốc thay vì hơ trên ngọn lửa trần, bắt buộc khi làm việc với chất lỏng hữu cơ dễ bay hơi và dễ cháy.'],
  ],
  parts: [
    {
      name: 'Đặt vấn đề',
      sub: 'Hai arene trước dung dịch KMnO₄',
      scenes: [{ n: 'Khám phá phòng thí nghiệm', steps: [0] }],
    },
    {
      name: 'Tiến hành thí nghiệm',
      sub: 'So hai ống ở 25 °C và 70 °C',
      scenes: [
        {
          n: 'C₆H₆ và C₆H₅CH₃ với KMnO₄',
          sub: 'Lắc hai lớp rồi ngâm ở 25 °C và 70 °C',
          kq: '70 °C: C₆H₅CH₃ mất màu',
          steps: [1],
          cot: ['nhiet', 'bz', 'tol', 'matMau'],
        },
      ],
    },
    {
      name: 'Giải thích',
      sub: 'Vai trò vòng π và nhánh –CH₃',
      scenes: [
        {
          n: 'Vòng bền và nhánh –CH₃',
          id: 'vi-sao',
          giai: {
            buoc: 1, /* chỉ số mảng steps, đếm từ 0: bước 2 trên lộ trình = 1 */
            q: 'Vì sao khi làm nóng ở 70 °C, dung dịch KMnO₄ oxi hoá được C₆H₅CH₃ mà không oxi hoá được C₆H₆, và vì sao trường học tránh dùng C₆H₆?',
            doc: [
              'Phân tử C₆H₆ có vòng 6 cạnh phẳng với đám mây electron π bền vững, nên vòng benzene đứng riêng không bị dung dịch KMnO₄ oxi hoá cả ở 25 °C lẫn khi ngâm nóng 70 °C. Hai pha chất lỏng không tan vào nhau nên cần lắc ống để tăng tiếp xúc giữa lớp arene ở trên và lớp KMnO₄ ở dưới.',
              'Ở C₆H₅CH₃, nhóm –CH₃ gắn vào vòng benzene bị KMnO₄ oxi hoá khi làm nóng tạo thành C₆H₅COOK tan trong nước, làm lớp dưới mất màu tím và sinh ra vẩn nâu đen MnO₂ lắng một lớp mỏng. Ngoài thực tế, C₆H₆ gây ung thư nên phòng thí nghiệm trường học tránh dùng chất này.',
            ],
            luu: 'Mở tab Số liệu để đối chiếu hai lượt ngâm ở 25 °C và 70 °C của bàn Thử với KMnO₄.',
          },
        },
      ],
      sum: 'Vòng benzene phẳng với đám mây π rất bền trước KMnO₄; ở C₆H₅CH₃ chính nhóm –CH₃ gắn trên vòng bị oxi hoá khi làm nóng.',
    },
    {
      name: 'Vận dụng',
      sub: 'Nhận biết hai mẫu không nhãn',
      scenes: [
        {
          n: 'Phân biệt hai mẫu X, Y',
          sub: 'Lắc với KMnO₄, ngâm nóng và gán nhãn',
          kq: 'đúng X, Y',
          steps: [2],
          cot: ['nhiet', 'mauX', 'mauY', 'nhanX', 'nhanY'],
        },
      ],
      sum: 'Phải kết hợp thuốc thử KMnO₄, lắc hai lớp và ngâm nước nóng 70 °C mới phân biệt được C₆H₅CH₃ với C₆H₆.',
    },
  ],
  tongKet: 'C₆H₆ và C₆H₅CH₃ nhẹ hơn nước, không tan trong nước nên tách lớp trên dung dịch KMnO₄; ở 25 °C cả hai đều không phản ứng. Khi ngâm nước nóng 70 °C, C₆H₆ vẫn giữ màu tím nhờ vòng π bền, còn nhóm –CH₃ của C₆H₅CH₃ bị oxi hoá tạo C₆H₅COOK làm mất màu tím lớp dưới và sinh vẩn nâu đen MnO₂ lắng lớp mỏng; phòng thí nghiệm trường tránh dùng C₆H₆ vì chất này gây ung thư.',
};

const RINSE = rinse(LUONG.cocThaiMl);
const ongThamGia = (B, tid) => !B.solo || B.solo === tid;

/* Khởi tạo hai ống chứa sẵn 1,0 mL arene không màu và lưu khoảng fill cho lúc nhỏ KMnO₄ */
function khoiTaoHaiOng(B, ids, extra = {}) {
  B.data = { dripFill: {}, daNho: {}, ...extra };
  ids.forEach((tid) => {
    const v = B.vessel[tid];
    v.mL(LUONG.tongMl);
    const f1 = v.fill;
    v.mL(LUONG.mauMl);
    const f0 = v.fill;
    B.data.dripFill[tid] = [f0, Math.max(1e-6, f1 - f0)];
    B.data.daNho[tid] = false;
    v.look(MAU.khongMau, HIEN_THI.alphaLopTren);
    v.layer(0, MAU.khongMau, HIEN_THI.alphaLopTren);
    v.ppt?.(0);
  });
  B.clock(0);
}

/* Vẽ hai lớp trong lúc từng giọt KMnO₄ rơi vào ống: lớp tím ở dưới dày dần, đẩy arene lên trên */
function capNhatLucNho(B, ids) {
  ids.forEach((tid) => {
    if (!ongThamGia(B, tid)) return;
    const v = B.vessel[tid];
    const [f0] = B.data.dripFill[tid] || [v.fill];
    if (v.fill > f0 + 1e-4) {
      B.data.daNho[tid] = true;
      const kTop = Math.max(LUONG.phanLopTren, Math.min(0.95, f0 / v.fill));
      v.look(MAU.kmno4, HIEN_THI.alphaKmno4);
      v.layer(kTop, MAU.khongMau, HIEN_THI.alphaLopTren);
      v.ppt?.(0);
    }
  });
}

/* Chốt trạng thái hai lớp sau khi đã nhỏ đủ 10 giọt KMnO₄ cho đúng các ống tham gia (CD10) */
function chotSauKhiNho(B, ids) {
  ids.forEach((tid) => {
    if (!ongThamGia(B, tid)) return;
    B.data.daNho[tid] = true;
    const v = B.vessel[tid];
    v.mL(LUONG.tongMl);
    v.look(MAU.kmno4, HIEN_THI.alphaKmno4);
    v.layer(LUONG.phanLopTren, MAU.khongMau, HIEN_THI.alphaLopTren);
    v.ppt?.(0);
  });
}

/* Vẽ màu hai lớp và vẩn nâu đen MnO₂ của một ống theo kết quả mô hình */
function veOngTheoTrangThai(v, kq) {
  v.layer(LUONG.phanLopTren, MAU.khongMau, HIEN_THI.alphaLopTren);
  v.look(mixHex(MAU.kmno4, MAU.khongMau, kq.p), HIEN_THI.alphaKmno4 - HIEN_THI.giamAlphaKmno4 * kq.p);
  v.ppt?.(kq.pptMuc, MAU.mno2);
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
    /* ---------- Bàn 1 · Thử với KMnO₄: hai ống có nhãn C₆H₆ và C₆H₅CH₃ ---------- */
    {
      id: 'thu',
      name: 'Bàn 1 · Thử với KMnO₄',
      short: 'Thử với KMnO₄',
      color: MAU.banThu,
      at: [-9.0, -5.9],
      ref: { dun: NHIET_MAC_DINH },
      prefill: true,
      closeup: true,
      closeupHold: HIEN_THI.giuCanCanh,
      eq: EQ_DAY_DU,
      cond: `mỗi ống ${fmt(LUONG.mauMl, 1)} mL mẫu · ${LUONG.kmno4Giot} giọt KMnO₄ ${fmt(LUONG.kmno4M, 2)} M · lắc đều · ngâm cốc nước ${WINDOW} s · chỉ khác chất trong ống (và nhiệt độ cốc nước giữa các lượt)`,
      text: `Hai ống nghiệm có sẵn ${fmt(LUONG.mauMl, 1)} mL C₆H₆ (trái) và C₆H₅CH₃ (phải). Nhỏ KMnO₄, lắc hai lớp không trộn rồi ngâm vào cốc nước để so màu tím lớp dưới theo thời gian.`,
      note: NOTE_AN_TOAN,
      view: { target: [0, 1.05, 0.25], w: 8.0, h: 2.9, el: 25, az: -4 },
      items: [
        KE,
        giaOng('ong'),
        { id: 'tBz', kind: 'tube', at: hole(0, 1), tag: 'C₆H₆ · 1,0 mL', lop: 'giua', tram: 'ong' },
        { id: 'tTol', kind: 'tube', at: hole(0, 3), tag: 'C₆H₅CH₃ · 1,0 mL', lop: 'giua', tram: 'ong' },
        {
          id: 'kmno4',
          kind: 'dropper',
          at: [1.5, -0.85],
          opts: { title: 'KMnO₄', sub: `${fmt(LUONG.kmno4M, 2)} M`, name: 'Potassium permanganate', pip: true },
          tag: `KMnO₄ ${fmt(LUONG.kmno4M, 2)} M`,
          lop: 'sau',
          tram: 'thu',
        },
        {
          id: 'bath',
          kind: 'beaker',
          at: [-0.8, 0.25],
          opts: { h: LUONG.caoCoc, fill: LUONG.mucNuocCoc, khoi: true },
          tag: `H₂O · ${NHIET_MAC_DINH} °C`,
          lop: 'truoc',
        },
        {
          id: 'timer',
          kind: 'timer',
          at: [0, 1.0],
          tag: 'Đồng hồ',
          say: 'Đồng hồ tự chạy khi bắt đầu ngâm hai ống vào cốc nước.',
          lop: 'truoc',
          tram: 'ong',
        },
        SINK, WASH, WASTE,
      ],
      init(B) {
        khoiTaoHaiOng(B, ['tBz', 'tTol']);
      },
      steps: [
        {
          id: 'drip',
          role: 'prepare',
          verb: 'drip',
          item: 'kmno4',
          into: ['tBz', 'tTol'],
          n: LUONG.kmno4Giot,
          drop: MAU.kmno4,
          label: `Nhỏ ${LUONG.kmno4Giot} giọt KMnO₄ ${fmt(LUONG.kmno4M, 2)} M vào hai ống`,
          during(B) {
            capNhatLucNho(B, ['tBz', 'tTol']);
          },
          apply(B) {
            chotSauKhiNho(B, ['tBz', 'tTol']);
          },
        },
        {
          id: 'shake',
          role: 'prepare',
          verb: 'shake',
          vessels: ['tBz', 'tTol'],
          items: ['tBz', 'tTol'],
          dur: SHAKE_DUR,
          label: 'Lắc đều hai ống',
        },
        {
          id: 'dun',
          role: 'choose',
          var: 'dun',
          repeat: true,
          verb: 'none',
          items: ['bath'],
          label: 'Chọn nhiệt độ cốc nước',
          options: MUC_NHIET_THU.map((t) => ({ v: t, label: `${t} °C` })),
        },
        {
          id: 'go',
          role: 'start',
          verb: 'dip',
          item: 'bath',
          vessels: ['tBz', 'tTol'],
          items: ['timer', 'tBz', 'tTol'],
          label: 'Ngâm hai ống vào cốc nước và bấm đồng hồ',
        },
      ],
      rinse: RINSE,
      cols: ['Nhiệt độ', 'Ống C₆H₆', 'Ống C₆H₅CH₃', 'Mất màu sau'],
      chem: {
        speed: SPEED,
        marks(B) {
          if (!ongThamGia(B, 'tTol')) return [];
          const nhiet = B.level.dun ?? NHIET_MAC_DINH;
          const tm = tMatMau('C6H5CH3', nhiet);
          if (tm === null) return [];
          return [{
            tag: 'tTol',
            ring: 'tTol',
            at: tm,
            say: `Ống C₆H₅CH₃: lớp dưới đã mất hết màu tím sau ${fmt(tm, 1)} s, có vẩn nâu đen MnO₂.`,
          }];
        },
        frame(B, t) {
          const nhiet = B.level.dun ?? NHIET_MAC_DINH;
          const tCur = Math.min(t, WINDOW);
          if (ongThamGia(B, 'tBz')) veOngTheoTrangThai(B.vessel.tBz, trangThaiOng('C6H6', nhiet, tCur));
          if (ongThamGia(B, 'tTol')) veOngTheoTrangThai(B.vessel.tTol, trangThaiOng('C6H5CH3', nhiet, tCur));
          B.fizz('bath', nhiet > NHIET_MAC_DINH && t < WINDOW ? HIEN_THI.hoiCocNong : 0);
          const fin = t >= WINDOW;
          if (fin) B.fizz('bath', 0);
          setT(B, tCur, fin);
          this.show(B);
          return { done: fin };
        },
        show(B) {
          const nhiet = B.level.dun ?? NHIET_MAC_DINH;
          B.tag('bath', `H₂O · ${nhiet} °C`);
          const capNhatOng = (tid, chat) => {
            const ten = CONG_THUC[chat];
            if (!ongThamGia(B, tid) || (!B.st.drip && !B.run)) {
              B.tag(tid, chipOng(ten, nhiet, 'ban_dau'));
              return;
            }
            if (!B.run) {
              chotSauKhiNho(B, [tid]);
              B.tag(tid, chipOng(ten, nhiet, 'chuan_bi'));
              return;
            }
            const tCur = Math.min(B.run.t, WINDOW);
            const pha = B.run.done ? 'xong' : 'dang_chay';
            const kq = trangThaiOng(chat, nhiet, tCur);
            if (B.run.done) veOngTheoTrangThai(B.vessel[tid], kq);
            B.tag(tid, chipOng(ten, nhiet, pha, kq));
          };
          capNhatOng('tBz', 'C6H6');
          capNhatOng('tTol', 'C6H5CH3');
        },
        row(B) {
          const nhiet = B.level.dun ?? NHIET_MAC_DINH;
          const sBz = ongThamGia(B, 'tBz') ? trangThaiOng('C6H6', nhiet, WINDOW) : null;
          const sTol = ongThamGia(B, 'tTol') ? trangThaiOng('C6H5CH3', nhiet, WINDOW) : null;
          const tm = sTol ? sTol.tMatMau : null;
          return {
            key: B.solo ? `${nhiet}:${B.solo}` : String(nhiet),
            dun: nhiet,
            solo: B.solo || null,
            level: { ...B.level },
            nhiet: `${nhiet} °C`,
            bz: sBz ? sBz.hienTuong : '—',
            tol: sTol ? sTol.hienTuong : '—',
            matMau: tm !== null ? `${fmt(tm, 1)} s` : '–',
          };
        },
        read(B) {
          const nhiet = B.level.dun ?? NHIET_MAC_DINH;
          const tCur = B.run ? Math.min(B.run.t, WINDOW) : 0;
          const coBz = (!!B.st.drip || !!B.run) && ongThamGia(B, 'tBz');
          const coTol = (!!B.st.drip || !!B.run) && ongThamGia(B, 'tTol');
          const sBz = coBz ? trangThaiOng('C6H6', nhiet, tCur) : null;
          const sTol = coTol ? trangThaiOng('C6H5CH3', nhiet, tCur) : null;
          const tm = sTol ? sTol.tMatMau : null;
          return {
            label: `Đồng hồ theo dõi ở ${nhiet} °C`,
            big: fmt(tCur, 1),
            unit: 's',
            cells: [
              ['KMnO₄ còn (C₆H₆)', sBz ? `${fmt(sBz.kmno4ConUmol, 1)} µmol` : 'chưa nhỏ'],
              ['KMnO₄ còn (C₆H₅CH₃)', sTol ? `${fmt(sTol.kmno4ConUmol, 1)} µmol` : 'chưa nhỏ'],
              ['Mất màu sau', B.run && tm !== null && tCur >= tm ? `${fmt(tm, 1)} s` : '–'],
            ],
          };
        },
      },
    },

    /* ---------- Bàn 2 · Sát hạch: phân biệt hai ống mất nhãn X và Y ---------- */
    {
      id: 'an',
      name: 'Bàn 2 · Hai mẫu không nhãn X, Y',
      short: 'Sát hạch',
      color: MAU.banAn,
      at: [9.0, -5.9],
      ref: { dun: NHIET_MAC_DINH },
      prefill: true,
      closeup: true,
      closeupHold: HIEN_THI.giuCanCanh,
      eq: EQ_DAY_DU,
      cond: `mỗi ống ${fmt(LUONG.mauMl, 1)} mL mẫu ẩn · ${LUONG.kmno4Giot} giọt KMnO₄ ${fmt(LUONG.kmno4M, 2)} M · lắc đều · ngâm cốc nước ${WINDOW} s · chỉ khác mẫu trong ống`,
      text: `Hai ống X, Y có sẵn ${fmt(LUONG.mauMl, 1)} mL hai mẫu C₆H₆ và C₆H₅CH₃ đã mất nhãn. Nhỏ KMnO₄, lắc hai lớp, chọn nhiệt độ cốc nước phù hợp rồi ngâm để xác định từng mẫu.`,
      note: NOTE_AN_TOAN,
      view: { target: [0, 1.05, 0.25], w: 8.0, h: 2.9, el: 25, az: 4 },
      items: [
        KE,
        giaOng('ong'),
        { id: 'tX', kind: 'tube', at: hole(0, 1), tag: 'Mẫu X · 1,0 mL', lop: 'giua', tram: 'ong' },
        { id: 'tY', kind: 'tube', at: hole(0, 3), tag: 'Mẫu Y · 1,0 mL', lop: 'giua', tram: 'ong' },
        {
          id: 'kmno4',
          kind: 'dropper',
          at: [1.5, -0.85],
          opts: { title: 'KMnO₄', sub: `${fmt(LUONG.kmno4M, 2)} M`, name: 'Potassium permanganate', pip: true },
          tag: `KMnO₄ ${fmt(LUONG.kmno4M, 2)} M`,
          lop: 'sau',
          tram: 'thu',
        },
        {
          id: 'bath',
          kind: 'beaker',
          at: [-0.8, 0.25],
          opts: { h: LUONG.caoCoc, fill: LUONG.mucNuocCoc, khoi: true },
          tag: `H₂O · ${NHIET_MAC_DINH} °C`,
          lop: 'truoc',
        },
        {
          id: 'timer',
          kind: 'timer',
          at: [0, 1.0],
          tag: 'Đồng hồ',
          say: 'Đồng hồ tự chạy khi bắt đầu ngâm hai ống X, Y vào cốc nước.',
          lop: 'truoc',
          tram: 'ong',
        },
        SINK, WASH, WASTE,
      ],
      init(B) {
        khoiTaoHaiOng(B, ['tX', 'tY'], {
          gan: {},
          examOk: false,
          examSai: false,
          seed: B.opts.seed ?? seedPhien(),
        });
      },
      steps: [
        {
          id: 'drip',
          role: 'prepare',
          verb: 'drip',
          item: 'kmno4',
          into: ['tX', 'tY'],
          n: LUONG.kmno4Giot,
          drop: MAU.kmno4,
          label: `Nhỏ ${LUONG.kmno4Giot} giọt KMnO₄ ${fmt(LUONG.kmno4M, 2)} M vào hai ống X, Y`,
          during(B) {
            capNhatLucNho(B, ['tX', 'tY']);
          },
          apply(B) {
            chotSauKhiNho(B, ['tX', 'tY']);
          },
        },
        {
          id: 'shake',
          role: 'prepare',
          verb: 'shake',
          vessels: ['tX', 'tY'],
          items: ['tX', 'tY'],
          dur: SHAKE_DUR,
          label: 'Lắc đều hai ống X, Y',
        },
        {
          id: 'dun',
          role: 'choose',
          var: 'dun',
          repeat: true,
          verb: 'none',
          items: ['bath'],
          label: 'Chọn nhiệt độ cốc nước',
          options: MUC_NHIET_AN.map((t) => ({ v: t, label: `${t} °C` })),
        },
        {
          id: 'go',
          role: 'start',
          verb: 'dip',
          item: 'bath',
          vessels: ['tX', 'tY'],
          items: ['timer', 'tX', 'tY'],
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
          needs: ['go', 'du70'],
          until: 'daCham',
          due: (B) => !!B.st.du70 && !!(B.run && B.run.done) && !B.st[`n${ky}`] && !B.st.daCham,
          verb: 'none',
          label: `Gán nhãn ống ${ky}`,
          options: DS_CHAT.map((c) => ({
            v: c,
            label: CONG_THUC[c],
            off: (B) => !B.st.du70 || !!B.st.daCham || !!(B.run && !B.run.done),
          })),
          guard(B, o) {
            if (B.st.daCham) return 'Lượt này đã chấm và bị khoá. Bấm Làm lại để thử đề mới.';
            if (!B.run || !B.run.done || !B.st.du70) {
              return 'Cần chạy xong lượt ngâm nước nóng 70 °C để có bằng chứng trước khi gán nhãn.';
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
            if (!B.st.nX || !B.st.nY) return;
            B.st.daCham = true;
            const seed = B.opts.seed ?? B.data.seed;
            const kq = kiemNhan(B.data.gan, seed);
            if (kq.dat) {
              B.data.examOk = true;
              B.data.examSai = false;
              B.say(`Đạt Sát hạch: Mẫu X là ${CONG_THUC[B.data.gan.X]}, Mẫu Y là ${CONG_THUC[B.data.gan.Y]}.`);
            } else {
              B.data.examOk = false;
              B.data.examSai = true;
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
          const nhiet = B.level.dun ?? NHIET_MAC_DINH;
          if (nhiet !== NHIET_NONG) return [];
          const dapAn = xao(B.opts.seed ?? B.data.seed);
          const kyMat = dapAn.X === 'C6H5CH3' ? 'X' : 'Y';
          const tid = `t${kyMat}`;
          if (!ongThamGia(B, tid)) return [];
          const tm = tMatMau('C6H5CH3', nhiet);
          if (tm === null) return [];
          return [{
            tag: tid,
            ring: tid,
            at: tm,
            say: `Mẫu ${kyMat}: lớp dưới đã mất hết màu tím sau ${fmt(tm, 1)} s, xuất hiện vẩn nâu đen MnO₂.`,
          }];
        },
        frame(B, t) {
          const nhiet = B.level.dun ?? NHIET_MAC_DINH;
          const dapAn = xao(B.opts.seed ?? B.data.seed);
          const tCur = Math.min(t, WINDOW);
          if (ongThamGia(B, 'tX')) veOngTheoTrangThai(B.vessel.tX, trangThaiOng(dapAn.X, nhiet, tCur));
          if (ongThamGia(B, 'tY')) veOngTheoTrangThai(B.vessel.tY, trangThaiOng(dapAn.Y, nhiet, tCur));
          B.fizz('bath', nhiet > NHIET_MAC_DINH && t < WINDOW ? HIEN_THI.hoiCocNong : 0);
          const fin = t >= WINDOW;
          if (fin) {
            B.fizz('bath', 0);
            if (nhiet === NHIET_NONG && !B.solo) B.st.du70 = true;
          }
          setT(B, tCur, fin);
          this.show(B);
          return { done: fin };
        },
        show(B) {
          const nhiet = B.level.dun ?? NHIET_MAC_DINH;
          const dapAn = xao(B.opts.seed ?? B.data.seed);
          B.tag('bath', `H₂O · ${nhiet} °C`);
          const capNhatOng = (tid, ky) => {
            const chat = dapAn[ky];
            const ten = B.data.examOk ? CONG_THUC[chat] : `Mẫu ${ky}`;
            if (!ongThamGia(B, tid) || (!B.st.drip && !B.run)) {
              B.tag(tid, chipOng(`Mẫu ${ky}`, nhiet, 'ban_dau'));
              return;
            }
            if (!B.run) {
              chotSauKhiNho(B, [tid]);
              B.tag(tid, chipOng(ten, nhiet, 'chuan_bi'));
              return;
            }
            const tCur = Math.min(B.run.t, WINDOW);
            const pha = B.run.done ? 'xong' : 'dang_chay';
            const kq = trangThaiOng(chat, nhiet, tCur);
            if (B.run.done) veOngTheoTrangThai(B.vessel[tid], kq);
            B.tag(tid, chipOng(ten, nhiet, pha, kq));
          };
          capNhatOng('tX', 'X');
          capNhatOng('tY', 'Y');
        },
        row(B) {
          const nhiet = B.level.dun ?? NHIET_MAC_DINH;
          const dapAn = xao(B.opts.seed ?? B.data.seed);
          const sX = ongThamGia(B, 'tX') ? trangThaiOng(dapAn.X, nhiet, WINDOW) : null;
          const sY = ongThamGia(B, 'tY') ? trangThaiOng(dapAn.Y, nhiet, WINDOW) : null;
          const gan = B.data.gan || {};
          return {
            key: `${B.opts.seed ?? B.data.seed}:${nhiet}${B.solo ? ':' + B.solo : ''}`,
            dun: nhiet,
            solo: B.solo || null,
            seed: B.opts.seed ?? B.data.seed,
            nhiet: `${nhiet} °C`,
            mauX: sX ? sX.hienTuong : '—',
            mauY: sY ? sY.hienTuong : '—',
            nhanX: gan.X ? CONG_THUC[gan.X] : '—',
            nhanY: gan.Y ? CONG_THUC[gan.Y] : '—',
          };
        },
        read(B) {
          const nhiet = B.level.dun ?? NHIET_MAC_DINH;
          const dapAn = xao(B.opts.seed ?? B.data.seed);
          const tCur = B.run ? Math.min(B.run.t, WINDOW) : 0;
          const coX = (!!B.st.drip || !!B.run) && ongThamGia(B, 'tX');
          const coY = (!!B.st.drip || !!B.run) && ongThamGia(B, 'tY');
          const sX = coX ? trangThaiOng(dapAn.X, nhiet, tCur) : null;
          const sY = coY ? trangThaiOng(dapAn.Y, nhiet, tCur) : null;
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
              ['KMnO₄ còn (Mẫu X)', sX ? `${fmt(sX.kmno4ConUmol, 1)} µmol` : 'chưa nhỏ'],
              ['KMnO₄ còn (Mẫu Y)', sY ? `${fmt(sY.kmno4ConUmol, 1)} µmol` : 'chưa nhỏ'],
              ['Chấm nhãn', trangThaiCham],
            ],
          };
        },
      },
    },
  ],
};
