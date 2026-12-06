/* GIÁO ÁN bài CHEM11-01 · Chuyển dịch cân bằng 2NO₂ ⇌ N₂O₄ và thuỷ phân CH₃COONa theo nhiệt độ
   (Hoá 11 · Chương 1 · Bài 1 · tr. 10–11).
   Một giáo án dùng chung cho cả 2D (flat/labset2d.js) và 3D (kit/labset.js).
   Mọi con số và phép tính hoá học lấy từ model.js; dữ kiện và nguồn ghi ở facts.md. */

import {
  KE, SINK, WASH, WASTE, rinse, giaOng, hole,
} from '../../kit/khuon_ban.js';
import {
  NHIET_DOI_CHUNG, LUONG,
  MUC_NHIET_NO2, BAT_BUOC_NO2, NHIET_NO2_MAC_DINH,
  MUC_NHIET_MUOI, BAT_BUOC_MUOI, NHIET_MUOI_MAC_DINH,
  SAT_RANGE, WINDOW, SPEED,
  MAU, HIEN_THI, EQ_NO2, EQ_MUOI,
  MOC_NO2_25, MOC_MUOI_25,
  canBangOngKin, trangThaiNo2, thuyPhan, trangThaiMuoi,
  nhanMauHong, soSanhMauNo2, chipCoc, chipOngNo2, chipOngMuoi,
  seedPhien, mucTieu, nextSeed, kiemDich,
} from './model.js';

export {
  NHIET_DOI_CHUNG, LUONG,
  MUC_NHIET_NO2, BAT_BUOC_NO2, NHIET_NO2_MAC_DINH,
  MUC_NHIET_MUOI, BAT_BUOC_MUOI, NHIET_MUOI_MAC_DINH,
  SAT_RANGE, WINDOW, SPEED,
  MAU, HIEN_THI, EQ_NO2, EQ_MUOI,
  MOC_NO2_25, MOC_MUOI_25,
  canBangOngKin, trangThaiNo2, thuyPhan, trangThaiMuoi,
  nhanMauHong, soSanhMauNo2, chipCoc, chipOngNo2, chipOngMuoi,
  seedPhien, mucTieu, nextSeed, kiemDich,
};

const fmt = (x, d = 1) => Number(x).toFixed(d).replace('.', ',');
const nowMs = () => (globalThis.performance ? globalThis.performance.now() : Date.now());

const setT = (B, t, last = false) => {
  const now = nowMs();
  if (!last && B._tAt && now - B._tAt < HIEN_THI.nhipDongHoMs) return;
  B._tAt = now;
  B.clock(t);
};

const NOTE_NO2 = 'NO₂ rất độc, có thể gây phù phổi muộn nên không tự điều chế mà dùng ống thuỷ tinh hàn kín sẵn (không mở ống); ống kín chứa khí tăng áp suất mạnh khi đun nóng (nguy cơ vỡ) nên không đun trên lửa trần, chỉ ngâm nước nóng ≤ 90 °C và đeo kính bảo hộ.';
const NOTE_MUOI = 'Ngâm nước nóng bằng cốc cách thuỷ, không hướng miệng ống về phía người và đeo kính bảo hộ; dung dịch đã dùng đổ vào cốc thải.';

const RINSE_MUOI = rinse(LUONG.cocThaiMl);
const RINSE_KIN = { ...rinse(LUONG.cocThaiMl), label: 'Làm lại: đưa ống kín về 25 °C' };
const RINSE_SAT = { ...rinse(LUONG.cocThaiMl), label: 'Làm lại: đưa ống kín về 25 °C và đổi đề mới' };

const ongThamGia = (B, tid) => !B.solo || B.solo === tid;

/* Đặt màu khí trong ống kín bằng E21 B.vessel[id].gas(...) — không dùng tint hay mL trên ống kín */
function veKhiNo2(v, kq) {
  if (!v || !kq) return;
  v.gas(MAU.no2, kq.kMau, { opacity: kq.opNo2 });
}

/* Đặt màu dung dịch hồng phenolphthalein trên bàn muoi */
function veMauMuoi(v, kq, heSo = 1) {
  if (!v) return;
  if (!kq || heSo <= 0) {
    v.tint(0xffffff, 0);
    return;
  }
  v.tint(MAU.hongPP, kq.kHong * heSo, { opacity: kq.opHong });
}

/* Khởi tạo hai ống khí kín ở trạng thái cân bằng 25 °C */
function khoiTaoOngKin(B, extra = {}) {
  B.data = { ...extra };
  veKhiNo2(B.vessel.tRef, MOC_NO2_25);
  veKhiNo2(B.vessel.tExp, MOC_NO2_25);
  B.clock(0);
}

export const meta = {
  id: 'h11_can_bang_no2',
  grade: 'Hoá 11',
  layout: 'full',
  book: {
    code: 'CHEM11-01',
    series: 'Kết nối tri thức',
    chapter: 1,
    chapterTitle: 'Cân bằng hoá học',
    lesson: 1,
    lessonTitle: 'Khái niệm về cân bằng hoá học',
    pages: '10–11',
  },
  title: 'Cân bằng hoá học: chuyển dịch theo nhiệt độ',
  equation: '2NO₂(g) ⇌ N₂O₄(g) (ΔrH° < 0) · CH₃COO⁻ + H₂O ⇌ CH₃COOH + OH⁻ (ΔrH° > 0)',
  mainQuestion: 'Khi tăng hoặc hạ nhiệt độ, một hệ cân bằng hoá học chuyển dịch theo chiều nào — và vì sao đun nóng làm cả ống NO₂/N₂O₄ lẫn ống CH₃COONa có phenolphthalein cùng đậm màu dù một cân bằng dịch chiều nghịch, một cân bằng dịch chiều thuận?',
  chain: [
    ['2NO₂ ⇌ N₂O₄', 'lạnh nhạt màu, nóng đậm màu'],
    ['Thuỷ phân CH₃COONa', 'nóng hồng đậm hơn'],
    ['Nguyên lí Le Chatelier', 'tăng T dịch chiều thu nhiệt'],
    ['Sát hạch', 'chỉnh nhiệt độ tới đích NO₂'],
  ],
  disclaimer: 'Bản dựng thử, chưa có giáo viên duyệt. Thí nghiệm theo bài 1 Hoá 11 Kết nối tri thức (lấy qua mô tả và số liệu nhiệt động của dự án, chưa đối chiếu sách in). Thể tích ống kín, lượng khí nạp, nồng độ muối và thời gian ổn định 60 s (tua nhanh thành 4,0 s) là số do bài tự đặt; cường độ màu hiển thị là minh hoạ chiều hướng.',
};

export const steps = [
  {
    short: 'Xem cả phòng',
    bench: null,
    link: [0, 1, 2, 3],
    q: 'Cùng một ống khí nâu đỏ NO₂ / N₂O₄, nhúng vào cốc nước đá thì nhạt đi, nhúng vào cốc nước nóng lại sậm hẳn lên. Nhiệt độ đã đẩy cân bằng hoá học đi về phía nào?',
    todo: 'Kéo để xoay nhìn quanh phòng, hoặc chạm vào một bàn để tới gần.',
    goal: 'Xoay nhìn quanh phòng, hoặc chạm vào một bàn để tới gần.',
  },
  {
    short: 'Cân bằng NO₂ / N₂O₄',
    bench: 'no2',
    link: [0],
    q: 'Ngâm ống khí kín NO₂ / N₂O₄ vào cốc nước đá 0 °C rồi vào cốc nước nóng 80 °C, màu sắc và phần mol NO₂ thay đổi thế nào so với ống đối chứng ở 25 °C?',
    todo: 'Chọn mức 0 °C (đá) rồi ngâm ống thí nghiệm 60 s và quan sát màu so với ống đối chứng 25 °C. Xong thì bấm Làm lại, chọn 80 °C chạy lượt hai (có thể thử thêm mức 50 °C).',
    goal: 'Hoàn thành hai lượt ngâm ống khí kín ở 0 °C và 80 °C.',
  },
  {
    short: 'Thuỷ phân CH₃COONa',
    bench: 'muoi',
    link: [1],
    q: 'Khi ngâm ống dung dịch CH₃COONa 0,50 M có phenolphthalein vào nước nóng 60 °C và 80 °C, màu hồng đổi thế nào so với ống đối chứng 25 °C?',
    todo: 'Nhỏ 3 giọt phenolphthalein vào hai ống, chọn 60 °C rồi ngâm ống thí nghiệm 60 s. Xong thì bấm Làm lại, nhỏ phenolphthalein và thử lượt 80 °C (có thể thử thêm nước đá 0 °C).',
    goal: 'Hoàn thành hai lượt ngâm dung dịch CH₃COONa có phenolphthalein ở 60 °C và 80 °C.',
  },
  {
    short: 'Sát hạch',
    bench: 'sat',
    link: [3],
    q: 'Dựa vào bảng số liệu vừa đo, hãy chọn nhiệt độ cốc nước phù hợp để đưa phần mol NO₂ trong ống kín vào đúng khoảng mục tiêu của đề.',
    todo: 'Chỉnh nhiệt độ trên thanh chọn (nút −, + hoặc bảng phải), xác nhận mức nhiệt cốc nước rồi ngâm ống thí nghiệm 60 s để kiểm tra. Nếu chưa đúng, bấm Làm lại để thử mục tiêu mới.',
    goal: 'Chọn nhiệt độ cốc nước để phần mol NO₂ nằm đúng trong khoảng mục tiêu của đề.',
  },
];

export const MIX = {
  tu: [
    [
      'Cân bằng hoá học',
      'Trạng thái của phản ứng thuận nghịch khi tốc độ chiều thuận bằng tốc độ chiều nghịch, nên lượng các chất và màu sắc giữ nguyên nếu điều kiện không đổi.',
    ],
    [
      'Phần mol NO₂ (%)',
      'Tỉ lệ phần trăm số phân tử khí NO₂ trên tổng số phân tử khí (NO₂ và N₂O₄) trong ống kín; phần mol NO₂ càng lớn thì màu nâu đỏ càng đậm.',
    ],
    [
      'Hằng số cân bằng Kc',
      'Tỉ số [N₂O₄] / [NO₂]² tại trạng thái cân bằng, chỉ phụ thuộc vào nhiệt độ; với chiều thuận toả nhiệt (ΔrH° < 0), tăng nhiệt độ làm Kc giảm.',
    ],
    [
      'Nguyên lí Le Chatelier',
      'Khi tác động vào một hệ đang cân bằng (như thay đổi nhiệt độ, áp suất hay nồng độ), cân bằng sẽ chuyển dịch theo chiều làm giảm tác động đó.',
    ],
    [
      'Thuỷ phân muối CH₃COONa',
      'Ion CH₃COO⁻ phản ứng thuận nghịch với nước tạo CH₃COOH và ion OH⁻; quá trình này thu nhiệt nên khi tăng nhiệt độ sẽ tạo thêm OH⁻ làm phenolphthalein hoá hồng đậm hơn.',
    ],
  ],
  parts: [
    {
      name: 'Đặt vấn đề',
      sub: 'Khí nâu đỏ đổi màu theo nhiệt độ',
      scenes: [{ n: 'Khám phá phòng thí nghiệm', steps: [0] }],
    },
    {
      name: 'Tiến hành thí nghiệm',
      sub: 'Khảo sát hai cân bằng theo nhiệt độ',
      kind: 'rieng',
      scenes: [
        {
          n: 'Chuyển dịch 2NO₂ ⇌ N₂O₄ theo nhiệt độ',
          sub: 'Ngâm ống khí kín ở 0 °C và 80 °C (thử thêm 50 °C)',
          kq: 'lạnh nhạt, nóng đậm',
          steps: [1],
          cot: ['nhiet', 'no2Pct', 'cNo2', 'pBar', 'so25'],
        },
        {
          n: 'Thuỷ phân CH₃COONa có phenolphthalein',
          sub: 'Ngâm nóng ở 60 °C và 80 °C (thử thêm 0 °C)',
          kq: 'nóng hồng đậm hơn',
          steps: [2],
          cot: ['nhiet', 'ohUm', 'so25', 'mauPP'],
        },
      ],
      sum: 'Tăng nhiệt độ đẩy cân bằng toả nhiệt 2NO₂ ⇌ N₂O₄ sang chiều nghịch (nâu đỏ đậm hơn) và đẩy cân bằng thu nhiệt CH₃COO⁻ + H₂O ⇌ CH₃COOH + OH⁻ sang chiều thuận (hồng đậm hơn).',
    },
    {
      name: 'Giải thích',
      sub: 'Nguyên lí Le Chatelier và dấu ΔrH°',
      scenes: [
        {
          n: 'Vì sao đun nóng làm cả hai đều đậm màu',
          id: 'vi-sao',
          giai: {
            /* Chỉ số mảng steps đếm từ 0: bước 2 trên lộ trình = 1 */
            buoc: 1,
            q: 'Vì sao đun nóng làm cả ống NO₂/N₂O₄ lẫn ống CH₃COONa có phenolphthalein cùng đậm màu dù một cân bằng dịch chiều nghịch, một cân bằng dịch chiều thuận?',
            doc: [
              'Theo nguyên lí Le Chatelier, khi tăng nhiệt độ, hệ cân bằng chuyển dịch theo chiều thu nhiệt (ΔrH° > 0) để hấp thụ bớt nhiệt; khi hạ nhiệt độ, cân bằng chuyển dịch theo chiều toả nhiệt (ΔrH° < 0).',
              'Ở cân bằng 2NO₂(g) ⇌ N₂O₄(g), chiều thuận ghép đôi hai phân tử NO₂ (nâu đỏ) thành một phân tử N₂O₄ (không màu) là chiều toả nhiệt (ΔrH° = −57,23 kJ/mol). Vì vậy làm lạnh 0 °C đẩy cân bằng sang phải (nhạt màu), còn đun nóng 80 °C đẩy cân bằng sang trái tách N₂O₄ thành 2NO₂ (sậm màu). Lưu ý thêm với áp suất: vì 2 mol khí tạo 1 mol khí, tăng áp suất (nén thể tích) làm màu sậm tức thì do nồng độ tăng, rồi nhạt dần khi cân bằng dịch sang phía ít mol khí hơn là N₂O₄.',
              'Ngược lại, cân bằng thuỷ phân CH₃COO⁻ + H₂O ⇌ CH₃COOH + OH⁻ có chiều thuận là thu nhiệt (ΔrH° > 0). Khi đun nóng 60–80 °C, cân bằng dịch sang phải tạo thêm ion OH⁻ nên dung dịch có phenolphthalein hoá hồng đậm hơn.',
            ],
            luu: 'Mở tab Số liệu để đối chiếu phần mol NO₂, áp suất ống kín ở bước 2 và nồng độ [OH⁻] ở bước 3 theo từng mức nhiệt độ.',
          },
        },
      ],
      sum: 'Theo nguyên lí Le Chatelier, tăng nhiệt độ luôn làm cân bằng chuyển dịch theo chiều thu nhiệt và giảm nhiệt độ làm cân bằng chuyển dịch theo chiều toả nhiệt.',
    },
    {
      name: 'Vận dụng',
      sub: 'Chỉnh nhiệt độ tới đích NO₂',
      scenes: [
        {
          n: 'Chỉnh nhiệt độ tới phần mol NO₂ mục tiêu',
          sub: 'Tự chọn mức nhiệt cốc nước và ngâm ống kín kiểm tra',
          kq: 'đạt đích NO₂',
          steps: [3],
          cot: ['nhiet', 'no2Pct', 'mucTieu', 'ketQua'],
        },
      ],
      sum: 'Từ quy luật chuyển dịch cân bằng theo nhiệt độ, chọn đúng mức nhiệt cốc nước sẽ đưa thành phần hỗn hợp NO₂ / N₂O₄ tới đúng mục tiêu đặt ra.',
    },
  ],
  tongKet: 'Nhiệt độ làm chuyển dịch cân bằng hoá học theo nguyên lí Le Chatelier: tăng nhiệt độ ưu tiên chiều thu nhiệt, hạ nhiệt độ ưu tiên chiều toả nhiệt. Do đó khi đun nóng, cân bằng toả nhiệt 2NO₂(g) ⇌ N₂O₄(g) dịch sang chiều nghịch tạo thêm khí NO₂ nâu đỏ đậm, còn cân bằng thu nhiệt thuỷ phân CH₃COONa dịch sang chiều thuận tạo thêm OH⁻ làm dung dịch phenolphthalein hoá hồng đậm hơn.',
};

export const lab = {
  mode3d: {
    room: { photo: './assets/env_v3/', top: 0x1b1e21, dim: 0.72 },
    props: [
      { kind: 'stool', at: [-2.2, 5.2], opts: { color: 0x4b5563 } },
      { kind: 'stool', at: [2.3, 4.6], opts: { color: 0x4b5563 } },
      { kind: 'coatstand', at: [-22.0, -17.6], ry: 0.5 },
      { kind: 'trolley', at: [18.6, -17.2], ry: -0.2 },
    ],
    overview: { target: [0, 2.5, -2.0], w: 30.0, h: 21.0, el: 22, az: 0, fov: 40, maxDist: 80, cy: 0.5 },
  },
  benches: [
    /* ---------- Bàn 1 · Cân bằng 2NO₂ ⇌ N₂O₄ (bước 2 · không kệ KE, ống hàn kín opts.kin) ---------- */
    {
      id: 'no2',
      name: 'Bàn 1 · Cân bằng NO₂ / N₂O₄',
      short: 'NO₂ / N₂O₄',
      color: MAU.banNo2,
      at: [-9.0, -5.9],
      ref: { nhiet2: NHIET_NO2_MAC_DINH },
      prefill: true,
      closeup: true,
      closeupHold: HIEN_THI.giuCanCanh,
      eq: EQ_NO2,
      cond: `hai ống kín ${fmt(LUONG.vNo2Ml, 1)} mL chứa cùng ${fmt(LUONG.n0No2Mmol, 3)} mmol quy về NO₂ · đối chứng ${NHIET_DOI_CHUNG} °C · chỉ khác nhiệt độ ngâm`,
      text: 'Hai ống thuỷ tinh hàn kín giống hệt nhau chứa hỗn hợp khí NO₂ / N₂O₄ ở 25 °C. Giữ ống trái trên giá làm đối chứng, chọn mức nhiệt cốc nước rồi ngâm ống phải trong 60 s để so màu.',
      note: NOTE_NO2,
      view: { target: [0, 1.05, 0.25], w: 7.8, h: 2.9, el: 25, az: -4 },
      items: [
        giaOng('ong'),
        {
          id: 'tRef',
          kind: 'tube',
          at: hole(0, 1),
          opts: { kin: true },
          tag: chipOngNo2('ref', NHIET_DOI_CHUNG, false),
          role: 'ống khí kín đối chứng giữ ở 25 °C trên giá',
          lop: 'giua',
          tram: 'ong',
        },
        {
          id: 'tExp',
          kind: 'tube',
          at: hole(0, 3),
          opts: { kin: true },
          tag: chipOngNo2('exp', NHIET_DOI_CHUNG, false),
          role: 'ống khí kín thí nghiệm mang ngâm vào cốc nước',
          lop: 'giua',
          tram: 'ong',
        },
        {
          id: 'bath',
          kind: 'beaker',
          at: [-0.8, 0.25],
          opts: {
            h: LUONG.caoCoc,
            fill: LUONG.mucNuocCoc,
            khoi: true,
            da: (B) => (B.level.nhiet2 ?? NHIET_NO2_MAC_DINH) === 0,
          },
          tag: chipCoc(NHIET_NO2_MAC_DINH),
          role: 'cốc nước đặt theo mức nhiệt đã chọn (có đá khi ở 0 °C)',
          lop: 'truoc',
        },
        {
          id: 'timer',
          kind: 'timer',
          at: [0, 1.0],
          tag: 'Đồng hồ',
          say: 'Đồng hồ tự chạy khi bắt đầu ngâm ống thí nghiệm vào cốc nước.',
          role: 'đồng hồ bấm giây theo dõi thời gian ngâm',
          lop: 'truoc',
          tram: 'ong',
        },
        SINK, WASH, WASTE,
      ],
      init(B) {
        khoiTaoOngKin(B);
      },
      steps: [
        {
          id: 'nhiet2',
          role: 'choose',
          var: 'nhiet2',
          repeat: true,
          until: 'go2',
          verb: 'none',
          items: ['bath'],
          label: 'Chọn nhiệt độ cốc nước',
          options: MUC_NHIET_NO2.map((t) => ({
            v: t,
            label: t === 0 ? '0 °C (đá)' : `${t} °C`,
            off: (B) => !!(B.run || B.st.go2),
          })),
          guard(B) {
            if (B.run || B.st.go2) return 'Lượt ngâm đã chạy. Bấm Làm lại để chọn mức nhiệt khác.';
            return null;
          },
          apply(B) {
            B.d.chem.show(B);
          },
        },
        {
          id: 'go2',
          role: 'start',
          verb: 'dip',
          item: 'bath',
          vessels: ['tExp'],
          items: ['timer', 'tExp'],
          needs: ['nhiet2'],
          label: 'Ngâm ống thí nghiệm vào cốc nước và bấm đồng hồ',
        },
      ],
      rinse: RINSE_KIN,
      cols: ['Nhiệt độ cốc', 'NO₂ (%)', '[NO₂] (mM)', 'Áp suất (bar)', 'So với 25 °C'],
      chem: {
        speed: SPEED,
        frame(B, t) {
          const nhiet = B.level.nhiet2 ?? NHIET_NO2_MAC_DINH;
          const tCur = Math.min(t, WINDOW);
          veKhiNo2(B.vessel.tRef, MOC_NO2_25);
          if (ongThamGia(B, 'tExp')) {
            veKhiNo2(B.vessel.tExp, trangThaiNo2(nhiet, tCur));
          }
          B.fizz('bath', nhiet >= HIEN_THI.mocHoiNongC && t < WINDOW ? HIEN_THI.hoiCocNong : 0);
          const fin = t >= WINDOW;
          if (fin) B.fizz('bath', 0);
          setT(B, tCur, fin);
          this.show(B);
          return { done: fin };
        },
        show(B) {
          const nhiet = B.level.nhiet2 ?? NHIET_NO2_MAC_DINH;
          B.tag('bath', chipCoc(nhiet));
          if (!B.run) {
            veKhiNo2(B.vessel.tRef, MOC_NO2_25);
            veKhiNo2(B.vessel.tExp, MOC_NO2_25);
            B.tag('tRef', chipOngNo2('ref', NHIET_DOI_CHUNG, false));
            B.tag('tExp', chipOngNo2('exp', NHIET_DOI_CHUNG, false));
            return;
          }
          const tCur = Math.min(B.run.t, WINDOW);
          const kq = trangThaiNo2(nhiet, tCur);
          veKhiNo2(B.vessel.tRef, MOC_NO2_25);
          B.tag('tRef', chipOngNo2('ref', NHIET_DOI_CHUNG, true, MOC_NO2_25.yPct));
          if (ongThamGia(B, 'tExp')) {
            veKhiNo2(B.vessel.tExp, kq);
            B.tag('tExp', chipOngNo2('exp', kq.T, true, kq.yPct));
          } else {
            veKhiNo2(B.vessel.tExp, MOC_NO2_25);
            B.tag('tExp', chipOngNo2('exp', NHIET_DOI_CHUNG, false));
          }
        },
        row(B) {
          const nhiet = B.level.nhiet2 ?? NHIET_NO2_MAC_DINH;
          const kq = canBangOngKin(nhiet);
          return {
            key: B.solo ? `${nhiet}:${B.solo}` : String(nhiet),
            solo: B.solo || null,
            level: { nhiet2: nhiet },
            nhietSo: nhiet,
            nhiet: nhiet === 0 ? '0 °C (đá)' : `${nhiet} °C`,
            no2Pct: `${fmt(kq.yPct, 1)} %`,
            cNo2: `${fmt(kq.cNo2Mm, 2)} mM`,
            pBar: `${fmt(kq.pBar, 2)} bar`,
            so25: soSanhMauNo2(nhiet),
          };
        },
        read(B) {
          const nhiet = B.level.nhiet2 ?? NHIET_NO2_MAC_DINH;
          const tCur = B.run ? Math.min(B.run.t, WINDOW) : 0;
          const kq = B.run && ongThamGia(B, 'tExp') ? trangThaiNo2(nhiet, tCur) : MOC_NO2_25;
          return {
            label: 'Đồng hồ: giây từ lúc ngâm ống',
            big: fmt(tCur, 1),
            unit: 's',
            cells: [
              ['NO₂ (thí nghiệm)', `${fmt(kq.yPct, 1)} %`],
              ['[NO₂] (TN / ĐC)', `${fmt(kq.cNo2Mm, 1)} / ${fmt(MOC_NO2_25.cNo2Mm, 1)} mM`],
              ['Áp suất ống TN', `${fmt(kq.pBar, 2)} bar`],
            ],
          };
        },
      },
    },

    /* ---------- Bàn 2 · Thuỷ phân CH₃COONa có phenolphthalein (bước 3 · có kệ KE với 1 lọ pp) ---------- */
    {
      id: 'muoi',
      name: 'Bàn 2 · Thuỷ phân CH₃COONa',
      short: 'Thuỷ phân CH₃COONa',
      color: MAU.banMuoi,
      at: [9.0, -5.9],
      ref: { nhiet3: NHIET_MUOI_MAC_DINH },
      prefill: true,
      closeup: true,
      closeupHold: HIEN_THI.giuCanCanh,
      eq: EQ_MUOI,
      cond: `hai ống ${fmt(LUONG.vMuoiMl, 1)} mL CH₃COONa ${fmt(LUONG.cMuoiGoc, 2)} M + ${LUONG.giotPP} giọt phenolphthalein · đối chứng ${NHIET_DOI_CHUNG} °C · chỉ khác nhiệt độ ngâm`,
      text: 'Hai ống nghiệm chứa sẵn 3,0 mL dung dịch CH₃COONa 0,50 M. Nhỏ 3 giọt phenolphthalein vào cả hai ống, giữ ống trái ở 25 °C làm đối chứng rồi ngâm ống phải vào cốc nước để so màu hồng.',
      note: NOTE_MUOI,
      view: { target: [0, 1.05, 0.25], w: 8.0, h: 2.9, el: 25, az: 4 },
      items: [
        KE,
        giaOng('ong'),
        {
          id: 'tRef',
          kind: 'tube',
          at: hole(0, 1),
          tag: chipOngMuoi('ref', 'ban_dau'),
          role: 'ống đối chứng chứa sẵn 3,0 mL CH₃COONa 0,50 M giữ ở 25 °C',
          lop: 'giua',
          tram: 'ong',
        },
        {
          id: 'tExp',
          kind: 'tube',
          at: hole(0, 3),
          tag: chipOngMuoi('exp', 'ban_dau'),
          role: 'ống thí nghiệm chứa sẵn 3,0 mL CH₃COONa 0,50 M mang ngâm cốc nước',
          lop: 'giua',
          tram: 'ong',
        },
        {
          id: 'pp',
          kind: 'dropper',
          at: [-2.2, -0.85],
          opts: { title: 'PP', name: 'Phenolphthalein', pip: true, clear: true },
          tag: 'Phenolphthalein',
          role: 'lọ dung dịch chỉ thị phenolphthalein có ống hút rời',
          lop: 'sau',
          tram: 'thu',
        },
        {
          id: 'bath',
          kind: 'beaker',
          at: [-0.8, 0.25],
          opts: {
            h: LUONG.caoCoc,
            fill: LUONG.mucNuocCoc,
            khoi: true,
            da: (B) => (B.level.nhiet3 ?? NHIET_MUOI_MAC_DINH) === 0,
          },
          tag: chipCoc(NHIET_MUOI_MAC_DINH),
          role: 'cốc nước đặt theo mức nhiệt đã chọn (có đá khi ở 0 °C)',
          lop: 'truoc',
        },
        {
          id: 'timer',
          kind: 'timer',
          at: [0, 1.0],
          tag: 'Đồng hồ',
          say: 'Đồng hồ tự chạy khi bắt đầu ngâm ống thí nghiệm vào cốc nước.',
          role: 'đồng hồ bấm giây theo dõi thời gian ngâm',
          lop: 'truoc',
          tram: 'ong',
        },
        SINK, WASH, WASTE,
      ],
      init(B) {
        B.data = { daNhoPP: false };
        ['tRef', 'tExp'].forEach((tid) => {
          B.vessel[tid].mL(LUONG.vMuoiMl);
          veMauMuoi(B.vessel[tid], null);
        });
        B.clock(0);
      },
      steps: [
        {
          id: 'nhoPP',
          role: 'prepare',
          verb: 'drip',
          item: 'pp',
          into: ['tRef', 'tExp'],
          n: LUONG.giotPP,
          drop: MAU.giotPP,
          label: `Nhỏ ${LUONG.giotPP} giọt phenolphthalein vào hai ống`,
          during(B, _o, k) {
            ['tRef', 'tExp'].forEach((tid) => {
              if (!ongThamGia(B, tid)) return;
              veMauMuoi(B.vessel[tid], MOC_MUOI_25, k);
            });
          },
          apply(B) {
            B.data.daNhoPP = true;
            ['tRef', 'tExp'].forEach((tid) => {
              if (!ongThamGia(B, tid)) return;
              B.vessel[tid].mL(LUONG.vTongMuoiMl);
              veMauMuoi(B.vessel[tid], MOC_MUOI_25, 1);
            });
            B.d.chem.show(B);
          },
        },
        {
          id: 'nhiet3',
          role: 'choose',
          var: 'nhiet3',
          repeat: true,
          needs: ['nhoPP'],
          until: 'go3',
          verb: 'none',
          items: ['bath'],
          label: 'Chọn nhiệt độ cốc nước',
          options: MUC_NHIET_MUOI.map((t) => ({
            v: t,
            label: t === 0 ? '0 °C (đá)' : `${t} °C`,
            off: (B) => !!(B.run || B.st.go3),
          })),
          guard(B) {
            if (B.run || B.st.go3) return 'Lượt ngâm đã chạy. Bấm Làm lại để thử mức nhiệt khác.';
            return null;
          },
          apply(B) {
            B.d.chem.show(B);
          },
        },
        {
          id: 'go3',
          role: 'start',
          verb: 'dip',
          item: 'bath',
          vessels: ['tExp'],
          items: ['timer', 'tExp'],
          needs: ['nhiet3'],
          label: 'Ngâm ống thí nghiệm vào cốc nước và bấm đồng hồ',
        },
      ],
      rinse: RINSE_MUOI,
      cols: ['Nhiệt độ cốc', '[OH⁻] (µM)', 'So với 25 °C', 'Màu phenolphthalein'],
      chem: {
        speed: SPEED,
        frame(B, t) {
          const nhiet = B.level.nhiet3 ?? NHIET_MUOI_MAC_DINH;
          const tCur = Math.min(t, WINDOW);
          if (ongThamGia(B, 'tRef') && (B.st.nhoPP || B.data.daNhoPP)) {
            veMauMuoi(B.vessel.tRef, MOC_MUOI_25, 1);
          }
          if (ongThamGia(B, 'tExp') && (B.st.nhoPP || B.data.daNhoPP)) {
            veMauMuoi(B.vessel.tExp, trangThaiMuoi(nhiet, tCur), 1);
          }
          B.fizz('bath', nhiet >= HIEN_THI.mocHoiNongC && t < WINDOW ? HIEN_THI.hoiCocNong : 0);
          const fin = t >= WINDOW;
          if (fin) B.fizz('bath', 0);
          setT(B, tCur, fin);
          this.show(B);
          return { done: fin };
        },
        show(B) {
          const nhiet = B.level.nhiet3 ?? NHIET_MUOI_MAC_DINH;
          B.tag('bath', chipCoc(nhiet));
          const daNho = !!(B.st.nhoPP || B.data?.daNhoPP || B.run);
          if (!daNho) {
            B.vessel.tRef.mL(LUONG.vMuoiMl);
            B.vessel.tExp.mL(LUONG.vMuoiMl);
            veMauMuoi(B.vessel.tRef, null);
            veMauMuoi(B.vessel.tExp, null);
            B.tag('tRef', chipOngMuoi('ref', 'ban_dau'));
            B.tag('tExp', chipOngMuoi('exp', 'ban_dau'));
            return;
          }
          if (!B.run) {
            if (ongThamGia(B, 'tRef')) {
              B.vessel.tRef.mL(LUONG.vTongMuoiMl);
              veMauMuoi(B.vessel.tRef, MOC_MUOI_25, 1);
              B.tag('tRef', chipOngMuoi('ref', 'da_nho', NHIET_DOI_CHUNG));
            } else {
              B.tag('tRef', chipOngMuoi('ref', 'ban_dau'));
            }
            if (ongThamGia(B, 'tExp')) {
              B.vessel.tExp.mL(LUONG.vTongMuoiMl);
              veMauMuoi(B.vessel.tExp, MOC_MUOI_25, 1);
              B.tag('tExp', chipOngMuoi('exp', 'da_nho', NHIET_DOI_CHUNG));
            } else {
              B.tag('tExp', chipOngMuoi('exp', 'ban_dau'));
            }
            return;
          }
          const tCur = Math.min(B.run.t, WINDOW);
          const kq = trangThaiMuoi(nhiet, tCur);
          if (ongThamGia(B, 'tRef')) {
            veMauMuoi(B.vessel.tRef, MOC_MUOI_25, 1);
            B.tag('tRef', chipOngMuoi('ref', 'da_nho', NHIET_DOI_CHUNG));
          } else {
            B.tag('tRef', chipOngMuoi('ref', 'ban_dau'));
          }
          if (ongThamGia(B, 'tExp')) {
            veMauMuoi(B.vessel.tExp, kq, 1);
            B.tag('tExp', chipOngMuoi('exp', 'da_nho', kq.T));
          } else {
            B.tag('tExp', chipOngMuoi('exp', 'ban_dau'));
          }
        },
        row(B) {
          const nhiet = B.level.nhiet3 ?? NHIET_MUOI_MAC_DINH;
          const kq = thuyPhan(nhiet);
          const tyLe = kq.ohUm / MOC_MUOI_25.ohUm;
          return {
            key: B.solo ? `${nhiet}:${B.solo}` : String(nhiet),
            solo: B.solo || null,
            level: { nhiet3: nhiet },
            nhietSo: nhiet,
            nhiet: nhiet === 0 ? '0 °C (đá)' : `${nhiet} °C`,
            ohUm: `${fmt(kq.ohUm, 1)} µM`,
            so25: `${fmt(tyLe, tyLe < 1 ? 2 : 1)} lần`,
            mauPP: nhanMauHong(nhiet),
          };
        },
        read(B) {
          const nhiet = B.level.nhiet3 ?? NHIET_MUOI_MAC_DINH;
          const tCur = B.run ? Math.min(B.run.t, WINDOW) : 0;
          const daNho = !!(B.st.nhoPP || B.data?.daNhoPP || B.run);
          const kq = B.run && ongThamGia(B, 'tExp') ? trangThaiMuoi(nhiet, tCur) : MOC_MUOI_25;
          const tyLe = kq.ohUm / MOC_MUOI_25.ohUm;
          return {
            label: 'Đồng hồ: giây từ lúc ngâm ống',
            big: fmt(tCur, 1),
            unit: 's',
            cells: [
              ['[OH⁻] (thí nghiệm)', daNho ? `${fmt(kq.ohUm, 1)} µM` : 'chưa nhỏ PP'],
              ['[OH⁻] (đối chứng)', `${fmt(MOC_MUOI_25.ohUm, 1)} µM`],
              ['Gấp đối chứng', B.run && ongThamGia(B, 'tExp') ? `${fmt(tyLe, tyLe < 1 ? 2 : 1)} lần` : '–'],
            ],
          };
        },
      },
    },

    /* ---------- Bàn 3 · Sát hạch: tự chọn nhiệt độ cốc nước đưa phần mol NO₂ tới đích theo seed ---------- */
    {
      id: 'sat',
      name: 'Bàn 3 · Sát hạch',
      short: 'Sát hạch',
      color: MAU.banSat,
      at: [0.0, 5.9],
      ref: { nhietSat: SAT_RANGE.def },
      prefill: true,
      closeup: true,
      closeupHold: HIEN_THI.giuCanCanh,
      eq: EQ_NO2, /* ẩn ở lesson.js tới khi đạt lượt hiện tại (CH5) */
      cond: (B) => {
        const seed = (B && B.opts && B.opts.seed) ?? (B && B.data && B.data.seed) ?? 1;
        const mt = mucTieu(seed);
        return `Mục tiêu: đưa phần mol NO₂ trong ống kín vào khoảng ${mt.yMin}–${mt.yMax} % · đối chứng ${NHIET_DOI_CHUNG} °C (${fmt(MOC_NO2_25.yPct, 1)} %) · chỉ khác nhiệt độ ngâm`;
      },
      text: 'Hai ống khí kín NO₂ / N₂O₄ giống bàn 1. Tự chỉnh nhiệt độ cốc nước trên thanh chọn rồi ngâm ống thí nghiệm 60 s để đưa phần mol NO₂ vào đúng khoảng mục tiêu của đề.',
      note: NOTE_NO2,
      view: { target: [0, 1.05, 0.25], w: 7.8, h: 2.9, el: 25, az: 0 },
      items: [
        giaOng('ong'),
        {
          id: 'tRef',
          kind: 'tube',
          at: hole(0, 1),
          opts: { kin: true },
          tag: chipOngNo2('ref', NHIET_DOI_CHUNG, false),
          role: 'ống khí kín đối chứng giữ ở 25 °C trên giá',
          lop: 'giua',
          tram: 'ong',
        },
        {
          id: 'tExp',
          kind: 'tube',
          at: hole(0, 3),
          opts: { kin: true },
          tag: chipOngNo2('exp', NHIET_DOI_CHUNG, false),
          role: 'ống khí kín thí nghiệm mang ngâm ở nhiệt độ tự chọn',
          lop: 'giua',
          tram: 'ong',
        },
        {
          id: 'bath',
          kind: 'beaker',
          at: [-0.8, 0.25],
          opts: { h: LUONG.caoCoc, fill: LUONG.mucNuocCoc, khoi: true },
          tag: chipCoc(SAT_RANGE.def),
          role: 'cốc nước đặt theo nhiệt độ tự chọn để ngâm ống kiểm tra',
          lop: 'truoc',
        },
        {
          id: 'timer',
          kind: 'timer',
          at: [0, 1.0],
          tag: 'Đồng hồ',
          say: 'Đồng hồ tự chạy khi bắt đầu ngâm ống thí nghiệm vào cốc nước.',
          role: 'đồng hồ bấm giây theo dõi thời gian ngâm',
          lop: 'truoc',
          tram: 'ong',
        },
        SINK, WASH, WASTE,
      ],
      init(B) {
        const seed = (B.opts && B.opts.seed) ?? 1;
        if (B.want) B.want.nhietSat = SAT_RANGE.def;
        khoiTaoOngKin(B, { seed, examOk: false, examSai: false });
      },
      steps: [
        {
          id: 'nhietSat',
          role: 'choose',
          var: 'nhietSat',
          repeat: true,
          until: 'go4',
          verb: 'none',
          items: ['bath'],
          range: SAT_RANGE,
          label: 'Chọn nhiệt độ cốc nước: tự chọn mức nhiệt',
          guard(B) {
            if (B.run || B.st.go4) return 'Lượt ngâm đã chạy xong. Bấm Làm lại để thử đề mới.';
            return null;
          },
          apply(B) {
            B.d.chem.show(B);
          },
        },
        {
          id: 'go4',
          role: 'start',
          verb: 'dip',
          item: 'bath',
          vessels: ['tExp'],
          items: ['timer', 'tExp'],
          needs: ['nhietSat'],
          label: 'Ngâm ống thí nghiệm vào cốc nước và bấm đồng hồ',
        },
      ],
      rinse: RINSE_SAT,
      cols: ['Nhiệt độ đặt', 'NO₂ đo được (%)', 'Mục tiêu (%)', 'Kết quả'],
      chem: {
        speed: SPEED,
        frame(B, t) {
          const nhiet = B.level.nhietSat ?? SAT_RANGE.def;
          const tCur = Math.min(t, WINDOW);
          veKhiNo2(B.vessel.tRef, MOC_NO2_25);
          if (ongThamGia(B, 'tExp')) {
            veKhiNo2(B.vessel.tExp, trangThaiNo2(nhiet, tCur));
          }
          B.fizz('bath', nhiet >= HIEN_THI.mocHoiNongC && t < WINDOW ? HIEN_THI.hoiCocNong : 0);
          const fin = t >= WINDOW;
          if (fin) B.fizz('bath', 0);
          setT(B, tCur, fin);
          this.show(B);
          return { done: fin };
        },
        show(B) {
          const nhiet = B.level.nhietSat ?? SAT_RANGE.def;
          B.tag('bath', chipCoc(nhiet));
          if (!B.run) {
            veKhiNo2(B.vessel.tRef, MOC_NO2_25);
            veKhiNo2(B.vessel.tExp, MOC_NO2_25);
            B.tag('tRef', chipOngNo2('ref', NHIET_DOI_CHUNG, false));
            B.tag('tExp', chipOngNo2('exp', NHIET_DOI_CHUNG, false));
            return;
          }
          const tCur = Math.min(B.run.t, WINDOW);
          const kq = trangThaiNo2(nhiet, tCur);
          veKhiNo2(B.vessel.tRef, MOC_NO2_25);
          B.tag('tRef', chipOngNo2('ref', NHIET_DOI_CHUNG, true, MOC_NO2_25.yPct));
          if (ongThamGia(B, 'tExp')) {
            veKhiNo2(B.vessel.tExp, kq);
            B.tag('tExp', chipOngNo2('exp', kq.T, true, kq.yPct));
          } else {
            veKhiNo2(B.vessel.tExp, MOC_NO2_25);
            B.tag('tExp', chipOngNo2('exp', NHIET_DOI_CHUNG, false));
          }
        },
        row(B) {
          const seed = (B.opts && B.opts.seed) ?? (B.data && B.data.seed) ?? 1;
          const nhiet = B.level.nhietSat ?? SAT_RANGE.def;
          const cham = kiemDich(nhiet, seed);
          const dat = !B.solo && cham.dat;
          if (B.data) {
            B.data.examOk = dat;
            B.data.examSai = !dat;
          }
          return {
            key: `${seed}:${nhiet}`,
            solo: B.solo || null,
            seed,
            level: { nhietSat: nhiet },
            nhietSo: nhiet,
            nhiet: `${nhiet} °C`,
            no2Pct: `${fmt(cham.yPct, 1)} %`,
            ySo: cham.yPct,
            mucTieu: `${cham.mt.yMin}–${cham.mt.yMax} %`,
            yMin: cham.mt.yMin,
            yMax: cham.mt.yMax,
            ketQua: dat ? 'Đạt' : 'Chưa đúng',
            dat,
          };
        },
        read(B) {
          const seed = (B.opts && B.opts.seed) ?? (B.data && B.data.seed) ?? 1;
          const mt = mucTieu(seed);
          const nhiet = B.level.nhietSat ?? SAT_RANGE.def;
          const tCur = B.run ? Math.min(B.run.t, WINDOW) : 0;
          const kq = B.run && ongThamGia(B, 'tExp') ? trangThaiNo2(nhiet, tCur) : MOC_NO2_25;
          const tt = !B.run
            ? 'Chưa chạy'
            : !B.run.done
              ? 'Đang chạy'
              : (B.data && B.data.examOk ? 'Đã đạt' : 'Chưa đúng');
          return {
            label: 'Đồng hồ: giây từ lúc ngâm ống',
            big: fmt(tCur, 1),
            unit: 's',
            cells: [
              ['Mục tiêu NO₂', `${mt.yMin}–${mt.yMax} %`],
              ['NO₂ đo được', B.run ? `${fmt(kq.yPct, 1)} %` : '—'],
              ['Chấm đích', tt],
            ],
          };
        },
      },
    },
  ],
};
