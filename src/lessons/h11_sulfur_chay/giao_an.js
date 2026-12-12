/* Giáo án bài CHEM11-20: Sulfur cháy trong không khí và trong oxygen (Hoá 11 · Kết nối tri thức · chương 2 · bài 7 · tr. 45).
   Dựng bàn kiểu ngon_lua đặt trong tủ hút hood của họ G3 từ khuôn chuẩn kit/khuon_ban.js; mọi con số lấy từ model.js.
   Chú thích chèn giữa dòng nhiều lệnh chỉ dùng cú pháp khối. */

import { fmt } from '../../shell/shell.js';
import { KE, SINK, WASH, WASTE, rinse, banNgonLua } from '../../kit/khuon_ban.js';
import {
  EQ_CHAY,
  DUR_FLAME,
  WINDOW_2,
  SPEED_2,
  WINDOW_3,
  SPEED_3,
  V_BINH_2,
  V_BINH_3,
  MUC_O2_2,
  MUC_S_2,
  REF_O2_2,
  REF_S_2,
  M_S_SAT_HACH,
  MUC_O2_AN,
  BINH_AN,
  WASTE_ML,
  HOOD_OPTS,
  MAU,
  LOI_DEN_TAT_HO,
  LOI_DEN_TAT_DOT,
  LOI_DEN_TAT_THU,
  LOI_KHOA_GAN,
  LOI_CHUA_DUNG,
  chiSoLua,
  dotChay,
  trangThaiTai,
  xao,
  kiemNhan,
  nhanKhiOption,
  tenKhiChip,
} from './model.js';

export const VIEC_BUOC_2 = ['chonO2_2', 'chonS2', 'batQuat2', 'xucS2', 'chamDen2', 'dotNgoai2', 'haBinh2', 'tatDen2'];
export const VIEC_BUOC_3 = ['batQuat3', 'chamDen3', 'xucSX', 'dotNgoaiX', 'haBinhX', 'xucSY', 'dotNgoaiY', 'haBinhY', 'tatDen3', 'nX', 'nY'];

const RINSE_LUA = rinse(WASTE_ML);
const laBuoc3 = (B) => !!(B && B.opts && B.opts.step === 2);

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const setDongHo = (B, t, chot = false) => {
  const now = typeof performance !== 'undefined' ? performance.now() : 0;
  if (!chot && B._tAt && now - B._tAt < 120) return;
  B._tAt = now;
  B.clock(t);
};

/* Lấy muôi đốt, đèn khí và bình thu khí từ khuôn banNgonLua của kit/khuon_ban.js, ánh xạ đúng bảng món mục 4 của đề */
function taoTramLua() {
  const goc = banNgonLua({ x: 0, muoi: true, khiCap: V_BINH_2 });
  const muoiGoc = goc.find((it) => it.kind === 'deflag');
  const denGoc = goc.find((it) => it.kind === 'burner');
  const binhGoc = goc.find((it) => it.kind === 'gasjar');
  return [
    {
      ...muoiGoc,
      id: 'deflag',
      at: [-1.8, 0.05],
      lop: 'giua',
      tram: 'lua',
      opts: { chat: 'S' },
      tag: 'Muôi đốt · rỗng',
    },
    {
      ...denGoc,
      id: 'burner',
      at: [0, 0.05],
      lop: 'giua',
      tram: 'lua',
      opts: { lua: 'xanh' },
      tag: 'Đèn khí · tắt',
    },
    {
      ...binhGoc,
      id: 'jar2',
      at: [1.3, 0.05],
      lop: 'giua',
      tram: 'lua',
      opts: { khi: 'O2', cap: V_BINH_2 },
      tag: `Bình ${V_BINH_2} mL · ${REF_O2_2} % O₂`,
      show: (B) => !laBuoc3(B),
    },
    {
      ...binhGoc,
      id: 'jarX',
      at: [1.2, 0.05],
      lop: 'giua',
      tram: 'lua',
      opts: { khi: 'O2', cap: V_BINH_3 },
      tag: `Bình X · ${V_BINH_3} mL`,
      show: (B) => laBuoc3(B),
    },
    {
      ...binhGoc,
      id: 'jarY',
      at: [2.3, 0.05],
      lop: 'giua',
      tram: 'lua',
      opts: { khi: 'O2', cap: V_BINH_3 },
      tag: `Bình Y · ${V_BINH_3} mL`,
      show: (B) => laBuoc3(B),
    },
  ];
}

export const meta = {
  id: 'h11_sulfur_chay',
  grade: 'Hoá 11',
  book: {
    code: 'CHEM11-20',
    series: 'Kết nối tri thức',
    chapter: 2,
    chapterTitle: 'Nitrogen – sulfur',
    lesson: 7,
    lessonTitle: 'Sulfur và sulfur dioxide',
    pages: '45',
  },
  title: 'Sulfur cháy trong không khí và trong oxygen',
  equation: EQ_CHAY,
  layout: 'full',
  chain: [
    ['Ngoài không khí (21 % O₂)', 'S nóng chảy, cháy ngọn lửa xanh nhạt'],
    ['Trong bình O₂ (100 % O₂)', 'lửa xanh sáng mạnh, cháy nhanh hơn hẳn'],
    ['Vì sao & an toàn', 'S⁰ nhường 4e cho O₂ tạo phân tử SO₂ góc, mùi hắc độc'],
    ['Sát hạch', 'nhận biết hai bình khí mất nhãn qua ngọn lửa'],
  ],
  mainQuestion:
    'Khi đốt bột S ngoài không khí rồi hạ vào bình có % O₂ khác nhau, màu – độ sáng ngọn lửa, thời gian cháy và phần S còn lại trên muôi thay đổi thế nào theo % O₂ và lượng S?',
  disclaimer:
    'Bản dựng thử, chưa có giáo viên duyệt. Thí nghiệm theo bài 7 Hoá 11 Kết nối tri thức (lấy qua mô tả của dự án, chưa đối chiếu trực tiếp sách in). Dung tích bình, khối lượng mẫu S và tốc độ cháy là số minh hoạ chiều hướng do bài tự đặt (mô hình giả định tốc độ cháy không đổi theo % O₂ ban đầu tới khi một chất hết, không tính hiện tượng lửa yếu dần và tắt sớm khi % O₂ giảm).',
};

export const steps = [
  {
    short: 'Xem cả phòng',
    bench: null,
    link: [0, 1, 2, 3],
    q: 'Đốt cùng một mẩu bột S trên muôi đốt ngoài không khí chỉ thấy ngọn lửa xanh rất nhạt, nhưng khi hạ vào bình chứa O₂ thì ngọn lửa đổi khác ra sao?',
    todo: 'Kéo để xoay nhìn quanh phòng, hoặc chạm vào bàn thí nghiệm có tủ hút để tới gần.',
  },
  {
    short: 'Đốt sulfur',
    bench: 'lua',
    link: [0, 1],
    eq: EQ_CHAY,
    cond: 'bình 500 mL đậy nắp trong tủ hút · đổi % O₂ (21 · 60 · 100 %) và khối lượng S (0,05 · 0,10 · 0,20 g) · mỗi cặp đối chứng chỉ khác một yếu tố',
    cols: ['% O₂ · lượng S', 'Ngọn lửa trong bình', 'Thời gian cháy (s)', 'Mẫu S trên muôi'],
    q: 'Đổi hàm lượng O₂ trong bình 500 mL (21 % không khí so với 100 % O₂) và khối lượng bột S (0,05 · 0,10 · 0,20 g) thì màu – độ sáng ngọn lửa, thời gian cháy và phần S trên muôi thay đổi thế nào?',
    todo: 'Chọn % O₂ và khối lượng S, bật quạt tủ hút, xúc bột S lên muôi, châm đèn khí, hơ muôi bắt cháy ngoài không khí, hạ vào bình đậy nắp theo dõi rồi tắt đèn khí. Bấm Làm lại để hoàn thành đủ một cặp cùng lượng S ≤ 0,10 g (0,05 g hoặc 0,10 g) ở 21 % và 100 % O₂, và một cặp khác lượng S ở 100 % O₂.',
  },
  {
    short: 'Sát hạch',
    bench: 'lua',
    link: 3,
    eq: '',
    cond: 'hai bình X, Y 300 mL mất nhãn trong tủ hút · mỗi bình đốt 0,04 g S · chỉ khác khí trong bình',
    cols: ['Bình X (lửa · t)', 'Bình Y (lửa · t)', 'Nhãn X', 'Nhãn Y', 'Kết quả'],
    q: 'Hai bình thu khí X, Y (300 mL) mất nhãn chứa riêng không khí (21 % O₂) và O₂ tinh khiết (100 % O₂). Hãy đốt thử S để xác định đúng khí trong mỗi bình.',
    todo: 'Bật quạt tủ hút, châm đèn khí, lần lượt xúc 0,04 g bột S hơ bắt cháy rồi hạ vào bình X và bình Y để đối chiếu ngọn lửa, tắt đèn khí, sau đó gán nhãn cho cả hai bình X, Y.',
  },
];

export const MIX = {
  tu: [
    [
      'Tính khử của S khi cháy',
      'Đơn chất S có số oxi hoá 0; khi cháy trong O₂, mỗi nguyên tử S nhường 4 electron cho O₂ để tăng lên số oxi hoá +4 trong SO₂ (S⁰ → S⁺⁴ + 4e), nên S đóng vai trò chất khử còn O₂ là chất oxi hoá.',
    ],
    [
      'SO₂ (sulfur dioxide)',
      'Chất khí không màu, mùi hắc, độc, kích ứng mạnh niêm mạc mắt và đường hô hấp; phân tử SO₂ có cấu tạo dạng góc vì nguyên tử S trung tâm còn một cặp electron hoá trị chưa liên kết.',
    ],
    [
      'Chất hết và chất dư trong bình kín',
      'Trong bình thu khí đậy nắp kín, lượng O₂ là hữu hạn (bình 500 mL không khí 21 % O₂ ở đkc chỉ chứa khoảng 4,24 mmol O₂, đủ đốt tối đa khoảng 0,14 g S theo tỉ lệ 1 : 1); nếu lấy lượng S lớn hơn, thiếu O₂ làm ngọn lửa yếu dần rồi tắt và trên muôi còn lại S vàng chưa cháy hết.',
    ],
  ],
  parts: [
    {
      name: 'Đặt vấn đề',
      sub: 'Quan sát bàn thí nghiệm đốt S trong tủ hút',
      scenes: [{ n: 'Khám phá phòng thí nghiệm', steps: [0] }],
    },
    {
      name: 'Tiến hành thí nghiệm',
      sub: 'Khảo sát ảnh hưởng của % O₂ và khối lượng bột S',
      scenes: [
        {
          n: 'S cháy trong không khí và trong O₂',
          sub: '21 · 60 · 100 % O₂ và 0,05 · 0,10 · 0,20 g S',
          steps: [1],
          cot: ['b2_c1', 'b2_c2', 'b2_c3', 'b2_c4'],
        },
      ],
    },
    {
      name: 'Giải thích',
      sub: 'Mật độ va chạm O₂, sự nhường electron của S và độc tính SO₂',
      chot: 'doc',
      scenes: [
        {
          n: 'Vì sao S cháy sáng mạnh trong O₂ và phải giữ kín trong tủ hút?',
          id: 'vi-sao',
          giai: {
            buoc: 1,
            q: 'Vì sao cùng một lượng S cháy trong O₂ tinh khiết lại sáng mạnh và nhanh hơn hẳn trong không khí, chất nào là chất khử – chất oxi hoá trong phản ứng, và vì sao khí SO₂ sinh ra buộc phải giữ kín trong tủ hút thay vì đốt trong phòng kín?',
            doc: [
              'Ở cấp độ vi mô, trong không khí O₂ chỉ chiếm khoảng 21 % thể tích (phần còn lại chủ yếu là N₂ không duy trì sự cháy của S), nên tần suất va chạm hiệu quả giữa các phân tử O₂ và bề mặt giọt S nóng chảy thấp: phản ứng S + O₂ → SO₂ toả nhiệt chậm, ngọn lửa chỉ có màu xanh nhạt. Trong bình O₂ 100 %, mật độ phân tử O₂ cao gần gấp 5 lần không khí nên tần suất va chạm tăng vọt, nhiệt toả ra dồn dập trong thời gian ngắn làm ngọn lửa bùng sáng mạnh. Trong phản ứng này, mỗi nguyên tử S nhường 4 electron tăng số oxi hoá từ 0 lên +4 (S là chất khử), còn O₂ nhận electron giảm từ 0 xuống −2 (O₂ là chất oxi hoá), tạo phân tử SO₂ có cấu tạo dạng góc.',
              'Mỗi 1 mol S cháy tiêu thụ 1 mol O₂ và sinh ra 1 mol khí SO₂ không màu, mùi hắc, độc hại. Nếu đốt S trong phòng kín (như xông lưu huỳnh bảo quản nông sản khô không đúng quy trình), nồng độ O₂ giảm xuống làm lửa yếu đi nhưng khí SO₂ đã tích tụ nhanh gây kích ứng dữ dội đường hô hấp và ngạt thở; vì vậy ở phòng thí nghiệm chỉ được đốt một lượng rất nhỏ S trong bình đậy nắp đặt bên trong tủ hút đang bật quạt.',
            ],
            luu: 'Mở tab Số liệu để đối chiếu màu ngọn lửa, thời gian cháy và trạng thái mẫu S trên muôi giữa các mức 21 %, 60 % và 100 % O₂.',
          },
        },
      ],
      sum: 'Tăng hàm lượng O₂ làm tăng mật độ va chạm nên S cháy sáng và nhanh hơn; trong phản ứng S + O₂ → SO₂, S là chất khử (0 → +4) tạo khí SO₂ dạng góc độc hại nên phải làm kín trong tủ hút.',
    },
    {
      name: 'Vận dụng',
      sub: 'Nhận biết hai bình khí mất nhãn qua ngọn lửa của S',
      chot: 'doc',
      scenes: [
        {
          n: 'Nhận biết hai bình khí mất nhãn X, Y',
          sub: 'Đốt 0,04 g S trong bình 300 mL và gán nhãn cho cả cặp',
          steps: [2],
          cot: ['b3_c1', 'b3_c2', 'b3_c3', 'b3_c4', 'b3_c5'],
        },
      ],
      sum: 'Đối chiếu độ sáng ngọn lửa (xanh sáng mạnh so với xanh nhạt) và thời gian cháy của cùng một lượng nhỏ S giúp nhận biết chính xác bình chứa O₂ và bình chứa không khí.',
    },
  ],
  tongKet:
    'Bột S nóng chảy và cháy ngoài không khí (21 % O₂) với ngọn lửa xanh nhạt, nhưng khi hạ vào bình O₂ nguyên chất thì cháy mãnh liệt với ngọn lửa xanh sáng mạnh do mật độ phân tử O₂ cao hơn hẳn; nếu lượng S vượt quá lượng O₂ trong bình kín thì ngọn lửa yếu dần rồi tắt và còn S vàng dư. Phản ứng S + O₂ → SO₂ thể hiện tính khử của S (0 → +4) và sinh ra khí SO₂ mùi hắc, độc với đường hô hấp nên chỉ làm với lượng nhỏ trong bình đậy nắp bên trong tủ hút.',
};

/* ---------- Trạng thái độ lớn lửa trên muôi trong bình (0…1 cho lower.tam theo FINAL 7b.2) ---------- */
function trangThaiB2HienTai(B) {
  const pO2 = B.level.pO2 ?? REF_O2_2;
  const mS = B.level.mS ?? REF_S_2;
  const t = B.run ? Math.min(B.run.t, WINDOW_2) : B.data.daXongJar2 ? WINDOW_2 : 0;
  return trangThaiTai(t, mS, pO2, V_BINH_2);
}

function trangThaiB3HienTai(B, ky) {
  const d = xao(B.data.seed || 1);
  const pO2 = d[ky];
  const dangBinhNay = B.data.binhDangDot === ky && !!B.run;
  const daXong = !!B.data[`xong${ky}`];
  const t = dangBinhNay ? Math.min(B.run.t, WINDOW_3) : daXong ? WINDOW_3 : 0;
  return trangThaiTai(t, M_S_SAT_HACH, pO2, V_BINH_3);
}

const doLonLuaB2 = (B) => {
  if (!B.run && B.data.daXongJar2) return 0;
  return trangThaiB2HienTai(B).doLonHienTai;
};

const doLonLuaB3 = (B, ky) => {
  if (!B.run && B.data[`xong${ky}`]) return 0;
  return trangThaiB3HienTai(B, ky).doLonHienTai;
};

const nhanLuaNgan = (pO2) => {
  if (pO2 === 21) return `${pO2} % O₂ (không khí)`;
  if (pO2 === 100) return `${pO2} % O₂ (oxygen)`;
  return `${pO2} % O₂`;
};

function dongBoViecTheoBuoc(B) {
  const b3 = laBuoc3(B);
  VIEC_BUOC_2.forEach((id) => (b3 ? B.off.add(id) : B.off.delete(id)));
  VIEC_BUOC_3.forEach((id) => (b3 ? B.off.delete(id) : B.off.add(id)));
}

function taoViecGanNhan(ky) {
  const id = `n${ky}`;
  return {
    id,
    role: 'choose',
    var: id,
    verb: 'none',
    group: 'nhan',
    optional: true,
    repeat: true,
    free: true,
    needs: ['tatDen3'],
    due: (B) => laBuoc3(B) && !!B.st.tatDen3 && !B.data.khoaGan && !B.data.satDat && !B.st[id],
    options: MUC_O2_AN.map((pO2) => ({
      label: nhanKhiOption(pO2),
      v: pO2,
      off: (B) => !!(B.data.khoaGan || B.data.satDat),
    })),
    label: `Gán nhãn bình ${ky}`,
    guard(B) {
      if (B.data.khoaGan) return LOI_KHOA_GAN;
      if (B.data.satDat) return 'Lượt này đã đạt. Bấm Làm lại nếu muốn thử đề mới.';
      if (!B.st.tatDen3) return 'Hãy thử xong hai bình X, Y và tắt đèn khí trước khi gán nhãn.';
      return null;
    },
    apply(B, o) {
      if (!o || B.data.khoaGan || B.data.satDat) return;
      B.data.gan = B.data.gan || {};
      B.data.gan[ky] = o.v;
      B.d.onCapNhatBangB3?.(B);
      if (B.data.gan.X != null && B.data.gan.Y != null) {
        const kq = kiemNhan(B.data.gan, B.data.seed);
        if (kq.dat) {
          B.data.satDat = true;
          B.data.ketQuaCham = 'dat';
          B.d.chem.show(B);
          B.d.onChamB3?.(B, true);
        } else {
          B.data.khoaGan = true;
          B.data.ketQuaCham = 'sai';
          B.d.chem.show(B);
          B.d.onChamB3?.(B, false);
          B.say(LOI_CHUA_DUNG);
        }
      } else {
        B.d.chem.show(B);
      }
    },
  };
}

export const lab = {
  mode3d: {
    room: { photo: './assets/env_v3/', top: 0x1b1e21, dim: 0.72 },
    props: [
      { kind: 'stool', at: [-2.2, 5.2], opts: { color: 0x4b5563 } },
      { kind: 'stool', at: [2.2, 4.8], opts: { color: 0x4b5563 } },
      { kind: 'coatstand', at: [-12.5, -9.8] },
      { kind: 'trolley', at: [12.2, -9.6] },
    ],
    overview: { target: [0, 2.1, -1.2], w: 22.0, h: 14.0, el: 23, az: 0, fov: 38, maxDist: 68, cy: 0.5 },
  },
  benches: [
    {
      id: 'lua',
      name: 'Bàn · Đốt sulfur trong tủ hút',
      short: 'Đốt sulfur',
      color: '#2563eb',
      at: [0, -4.6],
      view: { target: [0.2, 1.15, 0.25], w: 8.6, h: 3.1, el: 22, az: -3 },
      closeup: true,
      closeupHold: 1.0,
      text: 'Tủ hút có đèn khí, muôi đốt bột S vàng và bình thu khí đậy nắp kính kèm đồng hồ bấm giây.',
      eq: EQ_CHAY,
      cond: steps[1].cond,
      note: 'Khí SO₂ độc, mùi hắc, gây kích ứng đường hô hấp: chỉ đốt một lượng nhỏ S trong tủ hút đã bật quạt, đậy kín nắp bình thu khí khi đốt, không mang đèn đang cháy rời trạm và tắt đèn khí ngay khi xong lượt.',
      ref: { pO2: REF_O2_2, mS: REF_S_2 },
      cols: steps[1].cols,
      items: [
        { id: 'hood', kind: 'hood', at: [0, -0.55], opts: HOOD_OPTS, tag: 'Tủ hút · quạt tắt', lop: 'sau' },
        KE,
        {
          id: 'sJar',
          kind: 'jar',
          at: [-2.4, -0.85],
          opts: { title: 'S', sub: 'bột', name: 'Sulfur powder', content: parseInt(MAU.botS.slice(1), 16) },
          tag: 'S · bột vàng',
          lop: 'sau',
          tram: 'mau',
        },
        ...taoTramLua(),
        {
          id: 'timer',
          kind: 'timer',
          at: [1.2, 1.15],
          tag: 'Đồng hồ',
          say: 'Đồng hồ tự chạy khi hạ muôi S đang cháy vào bình thu khí.',
          lop: 'truoc',
          tram: 'lua',
        },
        SINK,
        WASH,
        WASTE,
      ],
      init(B) {
        dongBoViecTheoBuoc(B);
        const b3 = laBuoc3(B);
        Object.assign(B.data, {
          seed: b3 ? (B.opts && B.opts.seed) || 1 : null,
          quatBat: false,
          denBat: false,
          giaiDoanMuoi: 'rong',
          daXongJar2: false,
          daTatDen2: false,
          tCuoi2: 0,
          binhDangDot: null,
          xongX: false,
          xongY: false,
          daTatDen3: false,
          tCuoi3: 0,
          gan: {},
          khoaGan: false,
          satDat: false,
          ketQuaCham: null,
        });
        B.switch('hood', false);
        if (B.khi) {
          B.khi('jar2', 0);
          B.khi('jarX', 0);
          B.khi('jarY', 0);
        }
        B.clock(0);
        this.chem.show(B);
        if (b3) B.d.onKhoiTaoB3?.(B);
      },
      touch(B, itemId) {
        if (['sink', 'wash', 'waste'].includes(itemId)) return null;
        if (laBuoc3(B) && B.data.khoaGan) return LOI_KHOA_GAN;
        if (!laBuoc3(B) && B.st.tatDen2 && !B.data.denBat && (itemId === 'deflag' || itemId === 'jar2')) {
          return LOI_DEN_TAT_HO;
        }
        if (laBuoc3(B) && B.st.tatDen3 && !B.data.denBat && ['deflag', 'jarX', 'jarY', 'sJar'].includes(itemId)) {
          return LOI_DEN_TAT_HO;
        }
        return null;
      },
      steps: [
        /* ==================== BỘ VIỆC BƯỚC 2: Tiến hành thí nghiệm ==================== */
        {
          id: 'chonO2_2',
          role: 'choose',
          var: 'pO2',
          verb: 'none',
          repeat: true,
          until: 'chamDen2',
          label: `Chọn hàm lượng O₂ trong bình ${V_BINH_2} mL`,
          options: MUC_O2_2.map((pO2) => ({
            label: nhanLuaNgan(pO2),
            v: pO2,
          })),
          guard: (B) => (B.st.chamDen2 || B.run ? 'Đã châm đèn khí: bấm Làm lại để đổi hàm lượng O₂.' : null),
          apply(B) {
            B.d.chem.show(B);
          },
        },
        {
          id: 'chonS2',
          role: 'choose',
          var: 'mS',
          verb: 'none',
          repeat: true,
          until: 'xucS2',
          label: 'Chọn khối lượng bột S lấy lên muôi',
          options: MUC_S_2.map((mS) => ({
            label: `${fmt(mS, 2)} g S`,
            v: mS,
          })),
          guard: (B) => (B.st.xucS2 || B.run ? 'Đã xúc bột S lên muôi: bấm Làm lại để đổi khối lượng S.' : null),
          apply(B) {
            B.d.chem.show(B);
          },
        },
        {
          id: 'batQuat2',
          role: 'prepare',
          verb: 'press',
          item: 'hood',
          label: 'Bật quạt tủ hút',
          apply(B) {
            B.data.quatBat = true;
            B.switch('hood', true);
            B.d.chem.show(B);
          },
        },
        {
          id: 'xucS2',
          role: 'prepare',
          verb: 'sample',
          item: 'deflag',
          from: 'sJar',
          powderHex: MAU.botS,
          needs: ['batQuat2'],
          label: 'Xúc bột S từ lọ lên muôi đốt',
          guard: (B) => (!B.st.batQuat2 ? 'Khí SO₂ độc: cần bật quạt tủ hút trước khi lấy mẫu và đốt S.' : null),
          apply(B) {
            B.data.giaiDoanMuoi = 'daXuc';
            B.d.chem.show(B);
          },
        },
        {
          id: 'chamDen2',
          role: 'prepare',
          verb: 'light',
          item: 'burner',
          on: true,
          needs: ['xucS2'],
          label: 'Châm đèn khí',
          guard: (B) =>
            !B.st.batQuat2
              ? 'Khí SO₂ độc: cần bật quạt tủ hút trước khi châm đèn khí.'
              : B.data.denBat
                ? 'Đèn khí đang cháy lửa xanh.'
                : null,
          apply(B) {
            B.data.denBat = true;
            B.d.chem.show(B);
          },
        },
        {
          id: 'dotNgoai2',
          role: 'prepare',
          verb: 'flame',
          item: 'deflag',
          tool: 'burner',
          color: MAU.luaNhat,
          melt: MAU.nongChay,
          powderHex: MAU.botS,
          dur: DUR_FLAME,
          needs: ['chamDen2'],
          label: 'Hơ muôi S trên đèn khí cho bắt cháy ngoài không khí',
          guard: (B) => (!B.data.denBat ? LOI_DEN_TAT_HO : null),
          apply(B) {
            B.data.giaiDoanMuoi = 'chayNgoai';
            B.d.chem.show(B);
          },
        },
        {
          id: 'haBinh2',
          role: 'start',
          verb: 'lower',
          item: 'deflag',
          into: ['jar2'],
          color: (B) => chiSoLua(B.level.pO2 ?? REF_O2_2).hexLua,
          tam: (B) => doLonLuaB2(B),
          needs: ['dotNgoai2'],
          label: `Hạ muôi S đang cháy vào bình ${V_BINH_2} mL và đậy nắp (đồng hồ chạy)`,
          guard: (B) => (!B.data.denBat ? LOI_DEN_TAT_DOT : null),
          apply(B) {
            B.data.giaiDoanMuoi = 'trongBinh2';
            B.data.daXongJar2 = false;
            B.d.chem.show(B);
          },
        },
        {
          id: 'tatDen2',
          role: 'prepare',
          verb: 'light',
          item: 'burner',
          on: false,
          needs: ['haBinh2'],
          label: 'Tắt đèn khí sau khi đốt xong',
          guard: (B) =>
            !B.data.daXongJar2
              ? `Chờ theo dõi hết cửa sổ ${fmt(WINDOW_2, 1)} s trong bình rồi mới tắt đèn khí.`
              : !B.data.denBat
                ? 'Đèn khí đã tắt.'
                : null,
          apply(B) {
            B.data.denBat = false;
            B.data.daTatDen2 = true;
            B.d.chem.show(B);
            B.d.onHoanTatB2?.(B);
          },
        },

        /* ==================== BỘ VIỆC BƯỚC 3: Sát hạch nhận biết X, Y ==================== */
        {
          id: 'batQuat3',
          role: 'prepare',
          verb: 'press',
          item: 'hood',
          label: 'Bật quạt tủ hút',
          guard: (B) => (B.data.khoaGan ? LOI_KHOA_GAN : null),
          apply(B) {
            B.data.quatBat = true;
            B.switch('hood', true);
            B.d.chem.show(B);
          },
        },
        {
          id: 'chamDen3',
          role: 'prepare',
          verb: 'light',
          item: 'burner',
          on: true,
          needs: ['batQuat3'],
          label: 'Châm đèn khí',
          guard: (B) =>
            B.data.khoaGan
              ? LOI_KHOA_GAN
              : !B.st.batQuat3
                ? 'Khí SO₂ độc: cần bật quạt tủ hút trước khi châm đèn khí.'
                : B.data.denBat
                  ? 'Đèn khí đang cháy lửa xanh.'
                  : null,
          apply(B) {
            B.data.denBat = true;
            B.d.chem.show(B);
          },
        },
        {
          id: 'xucSX',
          role: 'prepare',
          verb: 'sample',
          item: 'deflag',
          from: 'sJar',
          powderHex: MAU.botS,
          needs: ['chamDen3'],
          label: `Xúc ${fmt(M_S_SAT_HACH, 2)} g bột S lên muôi (thử bình X)`,
          guard: (B) => (B.data.khoaGan ? LOI_KHOA_GAN : !B.data.denBat ? LOI_DEN_TAT_THU : null),
          apply(B) {
            B.data.giaiDoanMuoi = 'daXucX';
            B.d.chem.show(B);
          },
        },
        {
          id: 'dotNgoaiX',
          role: 'prepare',
          verb: 'flame',
          item: 'deflag',
          tool: 'burner',
          color: MAU.luaNhat,
          melt: MAU.nongChay,
          powderHex: MAU.botS,
          dur: DUR_FLAME,
          needs: ['xucSX'],
          label: 'Hơ muôi S bắt cháy ngoài không khí (lần 1)',
          guard: (B) => (B.data.khoaGan ? LOI_KHOA_GAN : !B.data.denBat ? LOI_DEN_TAT_HO : null),
          apply(B) {
            B.data.giaiDoanMuoi = 'chayNgoaiX';
            B.d.chem.show(B);
          },
        },
        {
          id: 'haBinhX',
          role: 'start',
          verb: 'lower',
          item: 'deflag',
          into: ['jarX'],
          color: (B) => chiSoLua(xao(B.data.seed || 1).X).hexLua,
          tam: (B) => doLonLuaB3(B, 'X'),
          needs: ['dotNgoaiX'],
          label: 'Hạ muôi S đang cháy vào bình X và đậy nắp (đồng hồ chạy)',
          guard: (B) => (B.data.khoaGan ? LOI_KHOA_GAN : !B.data.denBat ? LOI_DEN_TAT_DOT : null),
          apply(B) {
            B.data.binhDangDot = 'X';
            B.data.giaiDoanMuoi = 'trongBinhX';
            B.data.xongX = false;
            B.clock(0);
            B.d.chem.show(B);
          },
        },
        {
          id: 'xucSY',
          role: 'prepare',
          verb: 'sample',
          item: 'deflag',
          from: 'sJar',
          powderHex: MAU.botS,
          needs: ['haBinhX'],
          label: `Xúc ${fmt(M_S_SAT_HACH, 2)} g bột S lên muôi (thử bình Y)`,
          guard: (B) =>
            B.data.khoaGan
              ? LOI_KHOA_GAN
              : !B.data.xongX
                ? `Chờ theo dõi hết cửa sổ ${fmt(WINDOW_3, 1)} s ở bình X trước khi thử bình Y.`
                : !B.data.denBat
                  ? LOI_DEN_TAT_THU
                  : null,
          apply(B) {
            B.data.giaiDoanMuoi = 'daXucY';
            B.d.chem.show(B);
          },
        },
        {
          id: 'dotNgoaiY',
          role: 'prepare',
          verb: 'flame',
          item: 'deflag',
          tool: 'burner',
          color: MAU.luaNhat,
          melt: MAU.nongChay,
          powderHex: MAU.botS,
          dur: DUR_FLAME,
          needs: ['xucSY'],
          label: 'Hơ muôi S bắt cháy ngoài không khí (lần 2)',
          guard: (B) => (B.data.khoaGan ? LOI_KHOA_GAN : !B.data.denBat ? LOI_DEN_TAT_HO : null),
          apply(B) {
            B.data.giaiDoanMuoi = 'chayNgoaiY';
            B.d.chem.show(B);
          },
        },
        {
          id: 'haBinhY',
          role: 'start',
          verb: 'lower',
          item: 'deflag',
          into: ['jarY'],
          color: (B) => chiSoLua(xao(B.data.seed || 1).Y).hexLua,
          tam: (B) => doLonLuaB3(B, 'Y'),
          needs: ['dotNgoaiY'],
          label: 'Hạ muôi S đang cháy vào bình Y và đậy nắp (đồng hồ chạy)',
          guard: (B) => (B.data.khoaGan ? LOI_KHOA_GAN : !B.data.denBat ? LOI_DEN_TAT_DOT : null),
          apply(B) {
            B.data.binhDangDot = 'Y';
            B.data.giaiDoanMuoi = 'trongBinhY';
            B.data.xongY = false;
            B.clock(0);
            B.d.chem.show(B);
          },
        },
        {
          id: 'tatDen3',
          role: 'prepare',
          verb: 'light',
          item: 'burner',
          on: false,
          needs: ['haBinhY'],
          label: 'Tắt đèn khí sau khi thử hai bình',
          guard: (B) =>
            B.data.khoaGan
              ? LOI_KHOA_GAN
              : !B.data.xongY
                ? `Chờ theo dõi hết cửa sổ ${fmt(WINDOW_3, 1)} s ở bình Y rồi mới tắt đèn khí.`
                : !B.data.denBat
                  ? 'Đèn khí đã tắt.'
                  : null,
          apply(B) {
            B.data.denBat = false;
            B.data.daTatDen3 = true;
            B.d.chem.show(B);
            B.d.onCapNhatBangB3?.(B);
          },
        },
        ...BINH_AN.map((ky) => taoViecGanNhan(ky)),
      ],
      rinse: RINSE_LUA,
      chem: {
        speed: (B) => (laBuoc3(B) ? SPEED_3 : SPEED_2),
        marks: () => [],
        show(B) {
          const b3 = laBuoc3(B);
          B.tag('hood', B.data.quatBat ? 'Tủ hút · quạt bật' : 'Tủ hút · quạt tắt');
          B.tag('sJar', 'S · bột vàng');
          B.tag('burner', B.data.denBat ? 'Đèn khí · lửa xanh' : 'Đèn khí · tắt');
          B.tag('timer', 'Đồng hồ');

          if (!b3) {
            const pO2 = B.level.pO2 ?? REF_O2_2;
            const mS = B.level.mS ?? REF_S_2;
            const st = trangThaiB2HienTai(B);
            const daHa = B.data.giaiDoanMuoi === 'trongBinh2' || B.data.daXongJar2;
            if (!daHa) {
              B.tag('jar2', `Bình ${V_BINH_2} mL · ${pO2} % O₂`);
            } else if (!st.daTatLua) {
              B.tag('jar2', `Bình ${V_BINH_2} mL · ${st.nhanLua}`);
            } else {
              B.tag('jar2', `Bình ${V_BINH_2} mL · đã tắt (${st.nhanLua})`);
            }

            if (B.data.giaiDoanMuoi === 'rong') {
              B.tag('deflag', 'Muôi đốt · rỗng');
            } else if (B.data.giaiDoanMuoi === 'daXuc') {
              B.tag('deflag', `Muôi đốt · ${fmt(mS, 2)} g S`);
            } else if (B.data.giaiDoanMuoi === 'chayNgoai') {
              B.tag('deflag', `Muôi đốt · ${fmt(mS, 2)} g S · lửa xanh nhạt`);
            } else if (!st.daTatLua) {
              B.tag('deflag', `Muôi đốt · ${fmt(mS, 2)} g S · ${st.nhanLua}`);
            } else {
              B.tag('deflag', st.sHet ? 'Muôi đốt · cháy hết S' : 'Muôi đốt · còn S vàng dư');
            }
            return;
          }

          /* Bước 3: chip jarX, jarY và deflag không lộ đáp án trước khi chấm đạt */
          const d = xao(B.data.seed || 1);
          BINH_AN.forEach((ky) => {
            const jid = `jar${ky}`;
            const st = trangThaiB3HienTai(B, ky);
            const dangDot = B.data.binhDangDot === ky && !!B.run;
            const daXong = !!B.data[`xong${ky}`];
            if (B.data.satDat) {
              B.tag(jid, `Bình ${ky} (${tenKhiChip(d[ky])}) · ${st.nhanLua}`);
            } else if (!dangDot && !daXong) {
              B.tag(jid, `Bình ${ky} · ${V_BINH_3} mL`);
            } else if (!st.daTatLua) {
              B.tag(jid, `Bình ${ky} · ${st.nhanLua}`);
            } else {
              B.tag(jid, `Bình ${ky} · đã tắt (${st.nhanLua})`);
            }
          });

          const gd = B.data.giaiDoanMuoi;
          if (gd === 'rong') {
            B.tag('deflag', 'Muôi đốt · rỗng');
          } else if (gd === 'daXucX' || gd === 'daXucY') {
            B.tag('deflag', `Muôi đốt · ${fmt(M_S_SAT_HACH, 2)} g S`);
          } else if (gd === 'chayNgoaiX' || gd === 'chayNgoaiY') {
            B.tag('deflag', `Muôi đốt · ${fmt(M_S_SAT_HACH, 2)} g S · lửa xanh nhạt`);
          } else {
            const ky = gd === 'trongBinhY' ? 'Y' : 'X';
            const st = trangThaiB3HienTai(B, ky);
            if (!st.daTatLua && !!B.run) {
              B.tag('deflag', `Muôi đốt · ${fmt(M_S_SAT_HACH, 2)} g S · ${st.nhanLua}`);
            } else {
              B.tag('deflag', 'Muôi đốt · cháy hết S');
            }
          }
        },
        frame(B, t) {
          if (!laBuoc3(B)) {
            const pO2 = B.level.pO2 ?? REF_O2_2;
            const mS = B.level.mS ?? REF_S_2;
            const tNow = Math.min(t, WINDOW_2);
            const st = trangThaiTai(tNow, mS, pO2, V_BINH_2);
            const xong = t >= WINDOW_2;
            B.data.tCuoi2 = tNow;
            if (B.khi) B.khi('jar2', clamp01(0.18 * st.p), MAU.khiSo2);
            if (xong) B.data.daXongJar2 = true;
            setDongHo(B, tNow, xong);
            this.show(B);
            return xong ? { done: true, end: true } : { done: false };
          }

          const ky = B.data.binhDangDot || 'X';
          const pO2 = xao(B.data.seed || 1)[ky];
          const tNow = Math.min(t, WINDOW_3);
          const st = trangThaiTai(tNow, M_S_SAT_HACH, pO2, V_BINH_3);
          const xong = t >= WINDOW_3;
          B.data.tCuoi3 = tNow;
          if (B.khi) B.khi(`jar${ky}`, clamp01(0.18 * st.p), MAU.khiSo2);
          if (xong) {
            B.data[`xong${ky}`] = true;
            B.data.binhDangDot = null;
          }
          setDongHo(B, tNow, xong);
          this.show(B);
          return xong ? { done: true, end: true } : { done: false };
        },
        row(B) {
          if (laBuoc3(B)) {
            const d = xao(B.data.seed || 1);
            const kqX = dotChay(M_S_SAT_HACH, d.X, V_BINH_3);
            const kqY = dotChay(M_S_SAT_HACH, d.Y, V_BINH_3);
            const gan = B.data.gan || {};
            const ketQua = B.data.satDat ? 'Đạt' : B.data.khoaGan ? 'Chưa đúng' : 'Chờ gán đủ 2 nhãn';
            const cols = [
              B.data.xongX ? `${kqX.nhanLua} · ${fmt(kqX.tChay, 1)} s` : 'Chưa thử',
              B.data.xongY ? `${kqY.nhanLua} · ${fmt(kqY.tChay, 1)} s` : 'Chưa thử',
              gan.X != null ? nhanKhiOption(gan.X) : 'chưa gán',
              gan.Y != null ? nhanKhiOption(gan.Y) : 'chưa gán',
              ketQua,
            ];
            return {
              key: `sat_${B.data.seed || 1}`,
              dat: !!B.data.satDat,
              cols,
            };
          }
          const pO2 = B.level.pO2 ?? REF_O2_2;
          const mS = B.level.mS ?? REF_S_2;
          const kq = dotChay(mS, pO2, V_BINH_2);
          const cond = `${pO2} % O₂ · ${fmt(mS, 2)} g S`;
          const exp = kq.nhanLua;
          const ref = `${fmt(kq.tChay, 1)} s`;
          const ratio = kq.trangThaiSMuoi;
          return {
            key: `${pO2}_${mS.toFixed(2)}`,
            pO2,
            mS,
            level: { pO2, mS },
            cols: [cond, exp, ref, ratio],
            cond,
            exp,
            ref,
            ratio,
          };
        },
        read(B) {
          if (!laBuoc3(B)) {
            const pO2 = B.level.pO2 ?? REF_O2_2;
            const mS = B.level.mS ?? REF_S_2;
            const daHa = B.data.giaiDoanMuoi === 'trongBinh2' || B.data.daXongJar2;
            const tHien = B.run ? Math.min(B.run.t, WINDOW_2) : B.data.daXongJar2 ? WINDOW_2 : 0;
            const st = trangThaiTai(tHien, mS, pO2, V_BINH_2);
            return {
              label: `Đồng hồ theo dõi đốt S trong bình ${V_BINH_2} mL`,
              big: fmt(tHien, 1),
              unit: 's',
              cells: [
                ['Ngọn lửa trong bình', daHa ? st.nhanLua : 'chưa hạ muôi'],
                ['Thời gian cháy', !daHa ? '–' : st.daTatLua ? `${fmt(st.tChay, 1)} s` : 'đang cháy…'],
                ['Mẫu S trên muôi', !B.st.xucS2 ? 'chưa lấy S' : !daHa ? `${fmt(mS, 2)} g S` : st.trangThaiSMuoi],
              ],
            };
          }

          const d = xao(B.data.seed || 1);
          const tHien3 = B.run ? Math.min(B.run.t, WINDOW_3) : B.data.tCuoi3 || 0;
          const tomTat = (ky) => {
            const dang = B.data.binhDangDot === ky && !!B.run;
            const xong = !!B.data[`xong${ky}`];
            if (!dang && !xong) return 'Chưa thử';
            const st = trangThaiTai(dang ? Math.min(B.run.t, WINDOW_3) : WINDOW_3, M_S_SAT_HACH, d[ky], V_BINH_3);
            return st.daTatLua ? `${st.nhanLua} (${fmt(st.tChay, 1)} s)` : 'đang cháy…';
          };
          const trangThaiCham = B.data.satDat ? 'Đạt' : B.data.khoaGan ? 'Chưa đúng' : 'Chờ thử & gán đủ 2 nhãn';
          return {
            label: `Đồng hồ theo dõi thử S trong bình ${V_BINH_3} mL`,
            big: fmt(tHien3, 1),
            unit: 's',
            cells: [
              ['Bình X', tomTat('X')],
              ['Bình Y', tomTat('Y')],
              ['Chấm nhãn', trangThaiCham],
            ],
          };
        },
      },
    },
  ],
};
