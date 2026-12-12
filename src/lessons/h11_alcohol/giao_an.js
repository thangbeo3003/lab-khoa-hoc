/* Giáo án bài CHEM11-40: Alcohol: phản ứng với Na, oxi hoá bằng CuO, tách nước (Hoá 11 · Kết nối tri thức · bài 20).
   Khai báo dữ liệu meta, steps, MIX và ba bàn thí nghiệm (na, cuo, tach) dùng chung cho bộ máy 2D và 3D.
   Mọi con số hoá học lấy từ model.js (nguồn đối chiếu ở facts.md). Chú thích chèn giữa dòng dùng cú pháp khối. */

import { fmt } from '../../shell/shell.js';
import { KE, SINK, WASH, WASTE, rinse, giaOng, hole } from '../../kit/khuon_ban.js';
import { denBat } from '../../kit/ho_07_chung.js';
import {
  T_PHONG,
  V_MAU_ML,
  V_SH_ML,
  M_NA_MAU,
  DUR_NUNG_B3,
  DUR_NUNG_SH,
  CAP_FLASK_TACH,
  CAP_WASHER_TACH,
  V_HON_HOP_TACH,
  T_DUN_TACH,
  T_NGUOI_TACH,
  THOI_GIAN_DUN_TACH,
  V_NAOH_RUA,
  C_NAOH_RUA,
  V_BR2_ONG,
  C_BR2_ONG,
  WASTE_ML_NA,
  WASTE_ML_CUO,
  WASTE_ML_TACH,
  MAU,
  DONG_PHAN,
  MA_NHAN_SH,
  phanUngNa,
  trangThaiNaTai,
  oxiHoaCuO,
  tachNuoc,
  trangThaiTachTai,
  seedDauPhien,
  xao,
  kiemNhan,
} from './model.js';

export const VIEC_CUO_B3 = [
  'chonBacCuo',
  'layRefCuo',
  'layExpCuo1',
  'layExpCuo2',
  'chamDen3',
  'nungDayRef',
  'nhungRef',
  'nungDayExp',
  'nhungExp',
  'tatDen3',
];

export const VIEC_CUO_B5 = [
  'layMauX',
  'layMauY',
  'chamDen5',
  'nungDayX',
  'nhungMauX',
  'nungDayY',
  'nhungMauY',
  'tatDen5',
  'nX',
  'nY',
];

export const laSatHachCuo = (B) => !!(B && B.opts && B.opts.step === 4);

const setDongHo = (B, t, chot = false) => {
  const now = typeof performance !== 'undefined' ? performance.now() : 0;
  if (!chot && B._tAt && now - B._tAt < 180) return;
  B._tAt = now;
  B.clock(t);
};

function dongBoLayExpNa(B) {
  const bac = B.level.bacNa || 2;
  if (bac === 2) {
    B.off.delete('layExpNa2');
    B.off.add('layExpNa3');
  } else {
    B.off.add('layExpNa2');
    B.off.delete('layExpNa3');
  }
}

function dongBoLayExpCuo(B) {
  if (laSatHachCuo(B)) return;
  const bac = B.level.bacCuo || 1;
  if (bac === 1) {
    B.off.delete('layExpCuo1');
    B.off.add('layExpCuo2');
  } else {
    B.off.add('layExpCuo1');
    B.off.delete('layExpCuo2');
  }
}

export const meta = {
  id: 'h11_alcohol',
  grade: 'Hoá 11',
  book: {
    code: 'CHEM11-40',
    series: 'Kết nối tri thức',
    chapter: 5,
    chapterTitle: 'Dẫn xuất halogen – alcohol – phenol',
    lesson: 20,
    lessonTitle: 'Alcohol',
    pages: '119–127',
  },
  title: 'Alcohol: thế Na, oxi hoá bằng CuO và tách nước theo bậc',
  equation: '2R–OH + 2Na → 2R–ONa + H₂↑',
  layout: 'full',
  chain: [
    ['Nhóm –OH + Na', 'cắt O–H, sủi H₂ (I > II > III)'],
    ['Dây CuO nóng', 'bậc I, II hoá đỏ; bậc III giữ đen'],
    ['H₂SO₄ đặc 170 °C', 'tách nước tạo alkene (Zaitsev)'],
    ['Sát hạch', 'phân biệt bậc bằng CuO'],
  ],
  mainQuestion:
    'Cùng công thức C₄H₉OH mang nhóm –OH, bậc I, bậc II hay bậc III làm thay đổi thế nào phản ứng với Na, với CuO đun nóng và phản ứng tách nước tạo alkene?',
  disclaimer:
    'Bản dựng thử, chưa có giáo viên duyệt. Thí nghiệm theo bài 20 Hoá 11 Kết nối tri thức (lấy qua mô tả của dự án, chưa đối chiếu sách in). Bộ mẫu đồng phân C₄H₉OH ở 30 °C, khối lượng Na, thể tích và nồng độ thuốc thử do bài tự đặt để giữ đúng đối chứng một yếu tố; thời gian và nhiệt độ trên bàn là số minh hoạ chiều hướng (bai_tu_dat); hỗn hợp với H₂SO₄ đặc ngoài thật phải pha ngay khi dùng.',
};

export const steps = [
  {
    short: 'Xem cả phòng',
    bench: null,
    link: [0, 1, 2, 3],
    q: 'Ba đồng phân alcohol cùng công thức C₄H₉OH đều có nhóm –OH, vậy phản ứng nào cả ba cùng có và phản ứng nào phụ thuộc rõ rệt vào bậc của alcohol?',
    todo: 'Kéo để xoay nhìn quanh phòng, hoặc chạm vào một bàn để tới gần xem dụng cụ trên bàn đó.',
  },
  {
    short: 'Với kim loại Na',
    bench: 'na',
    link: 0,
    eq: '2C₄H₉OH + 2Na → 2C₄H₉ONa + H₂↑',
    cond: 'hai ống cùng 2,0 mL C₄H₉OH khan ở 30 °C + 1 mẩu Na 0,023 g · chỉ khác bậc của alcohol',
    cols: [`Mẫu thử (${fmt(V_MAU_ML, 1)} mL)`, 'Bậc alcohol', 'Hiện tượng với Na', 'Thời gian Na tan hết (s)'],
    q: 'Thả mẩu Na bằng nhau (0,023 g) vào 2,0 mL alcohol bậc I, bậc II và bậc III ở 30 °C thì ống nào sủi bọt H₂ nhanh hơn?',
    todo: 'Lấy 2,0 mL butan-1-ol (bậc I) vào ống đối chứng, chọn lấy 2,0 mL alcohol bậc II hoặc bậc III vào ống thí nghiệm rồi dùng kẹp gắp mẩu Na thả vào hai ống. Chạy đủ hai lượt bậc II và bậc III.',
  },
  {
    short: 'Oxi hoá bằng CuO',
    bench: 'cuo',
    link: 1,
    eq: 'CH₃[CH₂]₂CH₂OH + CuO → CH₃[CH₂]₂CHO + Cu + H₂O',
    cond: 'hai ống cùng 2,0 mL C₄H₉OH khan ở 30 °C + dây Cu đốt 2,5 s phủ CuO đen · chỉ khác bậc của alcohol',
    cols: [`Mẫu alcohol (${fmt(V_MAU_ML, 1)} mL)`, 'Bậc alcohol', 'Màu dây CuO sau khi nhúng', 'Sản phẩm hữu cơ'],
    q: 'Nhúng sợi dây Cu vừa đốt phủ CuO đen vào alcohol bậc I, bậc II so với bậc III thì ống nào làm lớp CuO đen hoá đỏ trở lại?',
    todo: 'Lấy 2,0 mL (CH₃)₃COH (bậc III) vào ống đối chứng và 2,0 mL alcohol bậc I hoặc bậc II vào ống thí nghiệm; châm đèn cồn, đốt dây Cu nhúng thử lần lượt hai ống rồi đậy nắp tắt đèn. Làm đủ cả bậc I và bậc II.',
  },
  {
    short: 'Tách nước tạo alkene',
    bench: 'tach',
    link: 2,
    eq: 'CH₃CH₂CH₂CH₂OH → CH₂=CHCH₂CH₃↑ + H₂O',
    cond: '5,0 mL hỗn hợp C₄H₉OH + H₂SO₄ đặc (4 : 1) đun 170 °C · rửa khí qua NaOH 1,0 M · chỉ khác bậc của alcohol',
    cols: [`Hỗn hợp đun (${fmt(T_DUN_TACH, 0)} °C)`, 'Ống đối chứng Br₂', 'Ống sục khí alkene', 'Sản phẩm alkene (quy tắc)'],
    q: 'Đun hỗn hợp C₄H₉OH + H₂SO₄ đặc ở 170 °C cho ra khí gì làm mất màu nước Br₂, và butan-2-ol tách nước ưu tiên theo hướng nào?',
    todo: 'Chọn hỗn hợp của từng bậc alcohol rót 5,0 mL vào bình cầu, thả 2 viên đá bọt, lắp bình rửa NaOH 1,0 M, bật bếp điện đun tới 170 °C rồi tắt bếp. Thực hiện đủ cả ba bậc I, II, III.',
  },
  {
    short: 'Sát hạch',
    bench: 'cuo',
    link: 3,
    eq: '',
    cond: 'hai ống cùng 3,0 mL đồng phân C₄H₉OH mất nhãn ở 30 °C · thử bằng dây Cu đốt 3,5 s phủ CuO đen',
    cols: [`Mẫu ẩn (${fmt(V_SH_ML, 1)} mL)`, 'Màu dây CuO sau nhúng', 'Nhãn đã gán', 'Kết quả'],
    q: 'Hai lọ mất nhãn Mẫu X, Mẫu Y chứa riêng butan-1-ol (bậc I) và (CH₃)₃COH (bậc III): hãy dùng dây Cu đốt nóng để xác định đúng từng mẫu.',
    todo: 'Lấy 3,0 mL mỗi mẫu vào hai ống X, Y, châm đèn cồn, đốt dây Cu 3,5 s nhúng thử lần lượt hai ống, đậy nắp tắt đèn cồn rồi gán nhãn cho cả cặp X, Y.',
  },
];

export const MIX = {
  parts: [
    {
      name: 'Đặt vấn đề',
      sub: 'Quan sát ba bàn khảo sát tính chất của alcohol theo bậc',
      scenes: [{ n: 'Khám phá phòng thí nghiệm', steps: [0] }],
    },
    {
      name: 'Tiến hành thí nghiệm',
      sub: 'Khảo sát ba phản ứng theo bậc alcohol I, II, III',
      kind: 'rieng',
      chot: 'doc',
      scenes: [
        {
          steps: [1],
          n: 'Phản ứng thế H của nhóm –OH với Na',
          sub: 'butan-2-ol · bậc II · (CH₃)₃COH · bậc III',
          cot: ['b2_c1', 'b2_c2', 'b2_c3', 'b2_c4'],
        },
        {
          steps: [2],
          n: 'Đốt dây Cu thành CuO thử alcohol bậc I, II, III',
          sub: 'butan-1-ol · bậc I · butan-2-ol · bậc II',
          cot: ['b3_c1', 'b3_c2', 'b3_c3', 'b3_c4'],
        },
        {
          steps: [3],
          n: 'Đun tách nước với H₂SO₄ đặc (170 °C) và quy tắc Zaitsev',
          sub: 'Bậc I · Bậc II (Zaitsev) · Bậc III',
          cot: ['b4_c1', 'b4_c2', 'b4_c3', 'b4_c4'],
        },
      ],
      sum: 'Cả ba bậc alcohol đều tác dụng với Na giải phóng H₂ (tốc độ bậc I > II > III) và đều tách nước ở 170 °C tạo alkene làm mất màu nước Br₂ (khả năng bậc III > II > I, tuân theo quy tắc Zaitsev); riêng với CuO đun nóng chỉ alcohol bậc I và bậc II làm CuO đen hoá Cu đỏ, còn bậc III không phản ứng.',
    },
    {
      name: 'Giải thích',
      sub: 'Ba hướng đứt liên kết phân cực và hiệu ứng bậc alcohol',
      scenes: [
        {
          n: 'Ba vị trí đứt liên kết trên phân tử alcohol',
          id: 'vi-sao',
          giai: {
            buoc: 1,
            q: 'Vì sao ba phản ứng của alcohol lại cắt vào ba vị trí liên kết khác nhau của phân tử, và vì sao bậc alcohol làm đảo chiều độ dễ giữa thế Na và tách nước?',
            doc: [
              'Xét trên phân tử tiêu biểu ethanol CH₃–CH₂–OH (cũng như các đồng phân C₄H₉OH): do độ âm điện của oxygen lớn hơn hẳn hydrogen và carbon (O > C > H), cả hai liên kết C–O và O–H đều phân cực về phía nguyên tử O. Khi gặp kim loại mạnh như Na, chỉ liên kết O–H bị cắt để Na thế nguyên tử H linh động (2C₂H₅OH + 2Na → 2C₂H₅ONa + H₂↑). Càng nhiều nhóm alkyl gắn vào carbon mang nhóm –OH (từ bậc I sang bậc III), mật độ electron dồn về O càng lớn làm liên kết O–H bớt phân cực và bị che chắn không gian, nên tốc độ sủi bọt H₂ giảm theo thứ tự bậc I > bậc II > bậc III.',
              'Khi tiếp xúc với CuO đun nóng, phản ứng oxi hoá không hoàn toàn cần cắt đồng thời liên kết O–H và một liên kết C–H ngay tại nguyên tử carbon mang nhóm –OH để tạo liên kết đôi C=O: ethanol chuyển thành ethanal (C₂H₅OH + CuO → CH₃CHO + Cu + H₂O), butan-1-ol chuyển thành butanal, butan-2-ol chuyển thành butanone, còn alcohol bậc III như (CH₃)₃COH không có liên kết C–H ở vị trí này nên không bị CuO oxi hoá.',
              'Khi đun nóng với H₂SO₄ đặc ở 170 °C, nhóm –OH nhận proton H⁺ khiến liên kết C–O dễ đứt tách ra dạng H₂O cùng một nguyên tử H ở carbon kế bên (Cβ) để đóng liên kết π tạo alkene. Trạng thái trung gian mang điện tích dương trên carbon càng bền khi bậc alcohol càng cao, nên khả năng tách nước tăng ngược chiều với phản ứng thế Na (bậc III > bậc II > bậc I), và với alcohol bậc II bất đối xứng như butan-2-ol, H tách ưu tiên ở carbon Cβ bậc cao hơn tạo alkene bền hơn làm sản phẩm chính (quy tắc Zaitsev).',
            ],
            luu: 'Mở tab Số liệu để đối chiếu chiều biến đổi theo bậc I, II, III ở cả ba bàn thí nghiệm.',
          },
        },
      ],
      sum: 'Thế Na cắt liên kết O–H, oxi hoá bằng CuO cắt cả O–H và C–H tại carbon mang –OH, còn tách nước cắt liên kết C–OH cùng C–H ở carbon kế bên theo quy tắc Zaitsev.',
    },
    {
      name: 'Vận dụng',
      sub: 'Nhận biết đồng phân alcohol mất nhãn bằng dây Cu đốt nóng',
      scenes: [
        {
          steps: [4],
          n: 'Phân biệt hai mẫu alcohol mất nhãn X, Y',
          sub: 'Dùng dây Cu đốt phủ CuO đen nhận biết butan-1-ol và (CH₃)₃COH',
          cot: ['b5_c1', 'b5_c2', 'b5_c3', 'b5_c4'],
        },
      ],
      sum: 'Dựa vào việc alcohol bậc III không có H ở carbon mang nhóm –OH nên giữ nguyên màu đen của dây CuO nóng, phân biệt được ngay với đồng phân alcohol bậc I và bậc II.',
    },
  ],
  tu: [
    [
      'Bậc của alcohol (I, II, III)',
      'Bằng bậc của nguyên tử carbon no liên kết trực tiếp với nhóm –OH: butan-1-ol có –CH₂OH là bậc I, butan-2-ol có >CH–OH là bậc II, còn 2-methylpropan-2-ol (CH₃)₃COH có >C(OH)– là bậc III.',
    ],
    [
      'Quy tắc Zaitsev (tách nước)',
      'Trong phản ứng tách nước tạo alkene từ alcohol, nhóm –OH ưu tiên tách ra cùng nguyên tử H gắn với nguyên tử carbon bên cạnh có bậc cao hơn (ít H hơn) để tạo alkene nhiều nhóm thế hơn làm sản phẩm chính.',
    ],
    [
      'Vai trò bình rửa NaOH 1,0 M',
      'Khi đun nóng alcohol với H₂SO₄ đặc, một phần nhỏ alcohol bị oxi hoá sinh khí SO₂ và CO₂; bình NaOH giữ sạch SO₂ (chất cũng làm mất màu nước Br₂) để khí sang ống thử chỉ còn alkene.',
    ],
  ],
  tongKet:
    'Tính chất hoá học của alcohol do nhóm –OH phân cực và cấu tạo gốc hydrocarbon quyết định: liên kết O–H đứt khi gặp Na giải phóng H₂ ở mọi bậc (nhanh nhất ở bậc I); liên kết O–H cùng C–H α đứt khi gặp CuO nóng chuyển bậc I thành aldehyde, bậc II thành ketone còn bậc III không phản ứng; liên kết C–OH cùng C–H β đứt khi đun với H₂SO₄ đặc ở 170 °C tạo alkene dễ nhất ở bậc III và tuân theo quy tắc Zaitsev.',
};

/* Chấm kết quả gán nhãn hai mẫu X, Y ở bước 5 Sát hạch */
function xuLyGanNhanSatHach(B) {
  if (!B.st.nX || !B.st.nY) {
    if (B.d.onDongBoBang5) B.d.onDongBoBang5(B);
    B.d.chem.show(B);
    return;
  }
  const kq = kiemNhan({ X: B.level.nX, Y: B.level.nY }, B.data.seed);
  B.data.daCham = true;
  if (kq.dat) {
    B.data.satDat = true;
    B.data.khoaGan = false;
    B.data.ketQuaCham = kq;
    B.d.chem.show(B);
    if (B.d.onDongBoBang5) B.d.onDongBoBang5(B);
    if (B.d.onChamSatHach) B.d.onChamSatHach(B, true, kq);
    return;
  }
  B.data.satDat = false;
  B.data.khoaGan = true;
  B.data.ketQuaCham = kq;
  B.d.chem.show(B);
  if (B.d.onDongBoBang5) B.d.onDongBoBang5(B);
  B.say('Chưa đúng. Bấm Làm lại để thử đề mới.');
  if (B.d.onChamSatHach) B.d.onChamSatHach(B, false, kq);
}

export const lab = {
  id: 'h11_alcohol',
  grade: 'Hoá 11',
  title: meta.title,
  glass: 'e',
  mode3d: {
    room: { photo: './assets/env_v3/', top: 0x1b1e21, dim: 0.72 },
    overview: { target: [0, 2.2, 0], w: 24.0, h: 15.0, el: 22, az: 0, fov: 38, maxDist: 70, cy: 0.5 },
    props: [
      { kind: 'stool', at: [-5.2, -2.5] },
      { kind: 'stool', at: [5.2, -2.5] },
      { kind: 'trolley', at: [12.5, -8.5], ry: -0.5 },
    ],
  },
  benches: [
    /* ---------- Bàn 1 · na: bước 2 (Phản ứng thế H của nhóm –OH với kim loại Na) ---------- */
    {
      id: 'na',
      name: 'Bàn 1 · Phản ứng với kim loại Na',
      short: 'Với kim loại Na',
      color: '#0e7490',
      at: [-8.5, -4.5],
      ref: { bacNa: 2 },
      closeup: true,
      closeupHold: 1.4,
      eq: steps[1].eq,
      cond: steps[1].cond,
      text: `Ba lọ đồng phân C₄H₉OH khan ở ${fmt(T_PHONG, 0)} °C và đĩa sứ có sẵn 2 mẩu nhỏ Na (${fmt(M_NA_MAU, 3)} g). So sánh tốc độ sủi bọt H₂ và thời gian Na tan hết giữa bậc I, bậc II và bậc III.`,
      note: 'Kim loại Na phản ứng mạnh với nước và alcohol, sinh khí H₂ dễ cháy nổ: chỉ gắp mẩu rất nhỏ bằng kẹp khô, tuyệt đối không cầm tay, xa nguồn lửa và không đổ Na rắn dư vào bồn nước.',
      view: { target: [0.1, 1.25, 0.25], w: 8.2, h: 3.3, el: 24, az: -4 },
      items: [
        KE,
        giaOng('ong'),
        {
          id: 'tRef',
          kind: 'tube',
          at: hole(0, 1),
          of: 'ref',
          tag: 'Đối chứng (bậc I) · ống rỗng',
          role: 'ống đối chứng nhận 2,0 mL butan-1-ol (bậc I) và 1 mẩu Na 0,023 g',
          lop: 'giua',
          tram: 'ong',
        },
        {
          id: 'tExp',
          kind: 'tube',
          at: hole(0, 3),
          of: 'exp',
          tag: 'Thí nghiệm · ống rỗng',
          role: 'ống thí nghiệm nhận 2,0 mL alcohol bậc II hoặc bậc III và 1 mẩu Na 0,023 g',
          lop: 'giua',
          tram: 'ong',
        },
        {
          id: 'bAlc1',
          kind: 'dropper',
          at: [0, 0],
          opts: { title: 'C₄H₉OH (I)', sub: 'butan-1-ol', name: 'Butan-1-ol', pip: true, clear: true },
          tag: 'butan-1-ol · bậc I',
          role: 'đồng phân alcohol bậc I khan (CH₃[CH₂]₂CH₂OH)',
          lop: 'sau',
          tram: 'mau',
        },
        {
          id: 'bAlc2',
          kind: 'dropper',
          at: [1, 0],
          opts: { title: 'C₄H₉OH (II)', sub: 'butan-2-ol', name: 'Butan-2-ol', pip: true, clear: true },
          tag: 'butan-2-ol · bậc II',
          role: 'đồng phân alcohol bậc II khan (CH₃CH(OH)C₂H₅)',
          lop: 'sau',
          tram: 'mau',
        },
        {
          id: 'bAlc3',
          kind: 'dropper',
          at: [2, 0],
          opts: { title: 'C₄H₉OH (III)', sub: '(CH₃)₃COH', name: '2-Methylpropan-2-ol', pip: true, clear: true },
          tag: '(CH₃)₃COH · bậc III',
          role: 'đồng phân alcohol bậc III khan (2-methylpropan-2-ol)',
          lop: 'sau',
          tram: 'mau',
        },
        {
          id: 'dNa',
          kind: 'dish',
          at: [0, 0],
          opts: { chem: 'Na', n: 2 },
          tag: `Na · 2 mẩu nhỏ (${fmt(M_NA_MAU, 3)} g)`,
          role: `đĩa sứ khô đựng 2 mẩu kim loại Na bằng nhau (${fmt(M_NA_MAU, 3)} g mỗi mẩu) đã thấm khô dầu hoả`,
          lop: 'truoc',
        },
        {
          id: 'tongs',
          kind: 'tongs',
          at: [1, 0],
          tag: 'Kẹp gắp',
          role: 'kẹp kim loại khô dùng gắp từng mẩu Na thả vào ống nghiệm',
          lop: 'truoc',
        },
        {
          id: 'timer',
          kind: 'timer',
          at: [0, 0],
          tag: 'Đồng hồ',
          role: 'đồng hồ bấm giây đo thời gian mẩu Na tan hết',
          lop: 'truoc',
          tram: 'ong',
        },
        SINK,
        WASH,
        WASTE,
      ],
      init(B) {
        B.vessel.tRef.clear();
        B.vessel.tRef.setFill(0);
        B.vessel.tExp.clear();
        B.vessel.tExp.setFill(0);
        B.clock(0);
        dongBoLayExpNa(B);
        this.chem.show(B);
      },
      steps: [
        {
          id: 'chonBacNa',
          role: 'choose',
          var: 'bacNa',
          repeat: true,
          until: 'thaNa',
          verb: 'none',
          label: 'Chọn đồng phân C₄H₉OH bậc II hoặc bậc III',
          guard: (B) => (B.st.layExpNa2 || B.st.layExpNa3 ? 'Ống thí nghiệm đã lấy alcohol: bấm Làm lại để thử đồng phân kia.' : null),
          options: [
            {
              v: 2,
              item: 'bAlc2',
              label: 'butan-2-ol · bậc II',
              off: (B) => !!(B.st.layExpNa2 || B.st.layExpNa3),
            },
            {
              v: 3,
              item: 'bAlc3',
              label: '(CH₃)₃COH · bậc III',
              off: (B) => !!(B.st.layExpNa2 || B.st.layExpNa3),
            },
          ],
          apply(B) {
            dongBoLayExpNa(B);
            B.d.chem.show(B);
          },
        },
        {
          id: 'layRefNa',
          role: 'prepare',
          verb: 'drip',
          item: 'bAlc1',
          into: ['tRef'],
          ml: V_MAU_ML,
          drawMl: 1,
          drop: MAU.trong,
          label: 'Lấy 2,0 mL butan-1-ol (bậc I) bằng ống hút vào ống đối chứng',
          during(B) {
            if (B.vessel.tRef.fill > 0.005) B.vessel.tRef.look(MAU.trong, 0.42);
          },
          apply(B) {
            B.vessel.tRef.mL(V_MAU_ML);
            B.vessel.tRef.look(MAU.trong, 0.42);
            B.d.chem.show(B);
          },
        },
        {
          id: 'layExpNa2',
          role: 'prepare',
          needs: ['layRefNa'],
          verb: 'drip',
          item: 'bAlc2',
          into: ['tExp'],
          ml: V_MAU_ML,
          drawMl: 1,
          drop: MAU.trong,
          label: 'Lấy 2,0 mL butan-2-ol (bậc II) bằng ống hút vào ống thí nghiệm',
          during(B) {
            if (B.vessel.tExp.fill > 0.005) B.vessel.tExp.look(MAU.trong, 0.42);
          },
          apply(B) {
            B.vessel.tExp.mL(V_MAU_ML);
            B.vessel.tExp.look(MAU.trong, 0.42);
            B.d.chem.show(B);
          },
        },
        {
          id: 'layExpNa3',
          role: 'prepare',
          off: true,
          needs: ['layRefNa'],
          verb: 'drip',
          item: 'bAlc3',
          into: ['tExp'],
          ml: V_MAU_ML,
          drawMl: 1,
          drop: MAU.trong,
          label: 'Lấy 2,0 mL (CH₃)₃COH (bậc III) bằng ống hút vào ống thí nghiệm',
          during(B) {
            if (B.vessel.tExp.fill > 0.005) B.vessel.tExp.look(MAU.trong, 0.42);
          },
          apply(B) {
            B.vessel.tExp.mL(V_MAU_ML);
            B.vessel.tExp.look(MAU.trong, 0.42);
            B.d.chem.show(B);
          },
        },
        {
          id: 'thaNa',
          role: 'start',
          verb: 'drop',
          tool: 'tongs',
          pieces: [
            ['dNa', 'tRef'],
            ['dNa', 'tExp'],
          ],
          solid: { chem: 'Na' },
          guard(B) {
            const canRef = !B.solo || B.solo === 'ref';
            const canExp = !B.solo || B.solo === 'exp';
            if (canRef && !B.st.layRefNa) return `Lấy ${fmt(V_MAU_ML, 1)} mL butan-1-ol vào ống đối chứng trước khi thả Na.`;
            if (canExp && !B.st.layExpNa2 && !B.st.layExpNa3) return `Lấy ${fmt(V_MAU_ML, 1)} mL alcohol vào ống thí nghiệm trước khi thả Na.`;
            return null;
          },
          label: 'Dùng kẹp gắp từng mẩu Na thả vào hai ống (đồng hồ chạy)',
          apply(B) {
            B.d.chem.show(B);
          },
        },
      ],
      rinse: rinse(WASTE_ML_NA),
      cols: steps[1].cols,
      chem: {
        bacExp(B) {
          return B.level.bacNa === 3 ? 3 : 2;
        },
        speed(B) {
          return phanUngNa(this.bacExp(B)).speed;
        },
        marks(B) {
          const r1 = phanUngNa(1);
          const rE = phanUngNa(this.bacExp(B));
          const ds = [];
          if (!B.solo || B.solo === 'ref') {
            ds.push({
              tag: 'tRef',
              ring: 'tRef',
              at: r1.tTan,
              say: `Ống đối chứng (butan-1-ol · bậc I): mẩu Na sủi H₂ mạnh và tan hết sau ${fmt(r1.tTan, 1)} s.`,
            });
          }
          if (!B.solo || B.solo === 'exp') {
            ds.push({
              tag: 'tExp',
              ring: 'tExp',
              at: rE.tTan,
              say: `Ống thí nghiệm (${rE.nhan}): mẩu Na tan hết sau ${fmt(rE.tTan, 1)} s.`,
            });
          }
          return ds;
        },
        show(B) {
          const bac = this.bacExp(B);
          const dp = DONG_PHAN[bac];
          const r1 = phanUngNa(1);
          const rE = phanUngNa(bac);
          const daLayExp = !!(B.st.layExpNa2 || B.st.layExpNa3);
          const coThaRef = !B.solo || B.solo === 'ref';
          const coThaExp = !B.solo || B.solo === 'exp';
          const t = B.run ? B.run.t : -1;

          if (B.st.layRefNa && !B.run) {
            B.vessel.tRef.mL(V_MAU_ML);
            B.vessel.tRef.look(MAU.trong, 0.42);
          }
          if (daLayExp && !B.run) {
            B.vessel.tExp.mL(V_MAU_ML);
            B.vessel.tExp.look(MAU.trong, 0.42);
          }

          if (!B.st.layRefNa) {
            B.tag('tRef', 'Đối chứng (bậc I) · ống rỗng');
          } else if (coThaRef && t >= r1.tTan) {
            B.tag('tRef', `Đối chứng (bậc I) · tan hết ${fmt(r1.tTan, 1)} s`);
          } else if (coThaRef && B.run) {
            B.tag('tRef', 'Đối chứng (bậc I) · đang sủi H₂');
          } else {
            B.tag('tRef', `Đối chứng (bậc I) · ${fmt(V_MAU_ML, 1)} mL butan-1-ol`);
          }

          if (!daLayExp) {
            B.tag('tExp', 'Thí nghiệm · ống rỗng');
          } else if (coThaExp && t >= rE.tTan) {
            B.tag('tExp', `Thí nghiệm (bậc ${dp.bacLaMa}) · tan hết ${fmt(rE.tTan, 1)} s`);
          } else if (coThaExp && B.run) {
            B.tag('tExp', `Thí nghiệm (bậc ${dp.bacLaMa}) · đang sủi H₂`);
          } else {
            B.tag('tExp', `Thí nghiệm (bậc ${dp.bacLaMa}) · ${fmt(V_MAU_ML, 1)} mL ${dp.ten}`);
          }
        },
        frame(B, t) {
          const bac = this.bacExp(B);
          const r1 = phanUngNa(1);
          const rE = phanUngNa(bac);
          const st1 = trangThaiNaTai(t, 1);
          const stE = trangThaiNaTai(t, bac);

          if (!B.solo || B.solo === 'ref') {
            const vr = B.vessel.tRef;
            vr.mL(V_MAU_ML);
            vr.look(MAU.trong, 0.42);
            vr.bubbles = st1.bubbles;
            vr.solid(st1.conRan);
            if (vr.vatNoi && vr.vatNoiK && vr.vatNoiK() > 0) vr.vatNoi(st1.conRan, MAU.na);
          }
          if (!B.solo || B.solo === 'exp') {
            const ve = B.vessel.tExp;
            ve.mL(V_MAU_ML);
            ve.look(MAU.trong, 0.42);
            ve.bubbles = stE.bubbles;
            ve.solid(stE.conRan);
            if (ve.vatNoi && ve.vatNoiK && ve.vatNoiK() > 0) ve.vatNoi(stE.conRan, MAU.na);
          }

          const tMax = B.solo === 'ref' ? r1.tTan : rE.tTan;
          const fin = t >= tMax * 1.01;
          setDongHo(B, Math.min(t, tMax), fin);
          if (fin) {
            B.vessel.tRef.bubbles = 0;
            B.vessel.tExp.bubbles = 0;
            if (B.vessel.tRef.vatNoi) B.vessel.tRef.vatNoi(0);
            if (B.vessel.tExp.vatNoi) B.vessel.tExp.vatNoi(0);
          }
          this.show(B);
          return { done: fin };
        },
        row(B) {
          const bac = this.bacExp(B);
          const rE = phanUngNa(bac);
          if (B.solo === 'ref') {
            const r1 = phanUngNa(1);
            return {
              key: 'ref_1',
              solo: 'ref',
              bac: 1,
              level: { ...B.level },
              cond: `${r1.ten} (đối chứng)`,
              exp: `Bậc ${r1.bacLaMa}`,
              ref: r1.moTa,
              ratio: `${fmt(r1.tTan, 1)} s`,
            };
          }
          return {
            key: `exp_${bac}`,
            solo: B.solo || null,
            bac,
            level: { ...B.level, bacNa: bac },
            cond: rE.ten,
            exp: `Bậc ${rE.bacLaMa}`,
            ref: rE.moTa,
            ratio: `${fmt(rE.tTan, 1)} s`,
          };
        },
        read(B) {
          const bac = this.bacExp(B);
          const r1 = phanUngNa(1);
          const rE = phanUngNa(bac);
          const coThaRef = !B.solo || B.solo === 'ref';
          const coThaExp = !B.solo || B.solo === 'exp';
          const tMax = B.solo === 'ref' ? r1.tTan : rE.tTan;
          const go = !!B.run;
          const t = go ? Math.min(B.run.t, tMax) : 0;
          return {
            label: 'Đồng hồ theo dõi mẩu Na tan trong C₄H₉OH',
            big: fmt(t, 1),
            unit: 's',
            cells: [
              [
                'Đối chứng (bậc I)',
                !go || !coThaRef ? 'chưa thả Na' : t >= r1.tTan ? `${fmt(r1.tTan, 1)} s (xong)` : 'đang sủi H₂',
              ],
              [
                `Thí nghiệm (bậc ${rE.bacLaMa})`,
                !go || !coThaExp ? 'chưa thả Na' : t >= rE.tTan ? `${fmt(rE.tTan, 1)} s (xong)` : 'đang sủi H₂',
              ],
              [
                'Khí H₂ mỗi ống',
                !go
                  ? '–'
                  : B.run.done || t >= tMax
                    ? `${fmt(rE.nH2, 2)} mmol (${fmt(rE.mgH2, 2)} mg)`
                    : 'đang thoát khí…',
              ],
            ],
          };
        },
      },
    },

    /* ---------- Bàn 2 · cuo: bước 3 (Oxi hoá bằng CuO) và bước 5 (Sát hạch nhận biết Mẫu X, Y) ---------- */
    {
      id: 'cuo',
      name: 'Bàn 2 · Oxi hoá không hoàn toàn bằng CuO',
      short: 'Oxi hoá bằng CuO',
      color: '#c2410c',
      at: [0, -5.8],
      ref: { bacCuo: 1 },
      closeup: true,
      closeupHold: 1.3,
      eq: steps[2].eq,
      cond: steps[2].cond,
      text: 'Hơ nóng sợi dây Cu xoắn trên ngọn lửa đèn cồn cho phủ lớp CuO đen rồi nhúng ngay vào các đồng phân C₄H₉OH khan ở 30 °C để quan sát sự đổi màu bề mặt dây đồng.',
      note: 'Hơi alcohol rất dễ bắt cháy: giữ các lọ và ống alcohol cách xa ngọn lửa đèn cồn, không nhúng dây nóng vào lọ gốc trên kệ; tắt đèn cồn bằng nắp chụp ngay sau khi thử xong.',
      view: { target: [0.1, 1.25, 0.25], w: 8.2, h: 3.3, el: 24, az: 3 },
      items: [
        KE,
        {
          id: 'cuWire',
          kind: 'loop',
          at: [0, 0],
          opts: { chat: 'Cu' },
          tag: 'Dây Cu xoắn · đỏ đồng',
          role: 'sợi dây đồng xoắn có cán cầm dùng đốt phủ CuO đen rồi nhúng vào alcohol',
          lop: 'giua',
          tram: 'lua',
        },
        {
          id: 'lamp',
          kind: 'lamp',
          at: [1, 0],
          tag: 'Đèn cồn · tắt',
          role: 'đèn cồn dùng hơ nóng sợi dây Cu xoắn trong không khí tạo lớp CuO đen',
          lop: 'giua',
          tram: 'lua',
        },
        giaOng('lua', 2),
        {
          id: 'tRef',
          kind: 'tube',
          at: hole(2, 1),
          tag: 'Đối chứng (bậc III) · ống rỗng',
          role: 'ống đối chứng bước 3 chứa 2,0 mL (CH₃)₃COH (bậc III)',
          lop: 'giua',
          tram: 'lua',
          show: (B) => !laSatHachCuo(B),
        },
        {
          id: 'tExp',
          kind: 'tube',
          at: hole(2, 3),
          tag: 'Thí nghiệm · ống rỗng',
          role: 'ống thí nghiệm bước 3 chứa 2,0 mL alcohol bậc I hoặc bậc II',
          lop: 'giua',
          tram: 'lua',
          show: (B) => !laSatHachCuo(B),
        },
        {
          id: 'tX',
          kind: 'tube',
          at: hole(2, 1),
          tag: 'Ống X · rỗng',
          role: 'ống nghiệm nhận 3,0 mL Mẫu X mất nhãn ở bước Sát hạch',
          lop: 'giua',
          tram: 'lua',
          show: (B) => laSatHachCuo(B),
        },
        {
          id: 'tY',
          kind: 'tube',
          at: hole(2, 3),
          tag: 'Ống Y · rỗng',
          role: 'ống nghiệm nhận 3,0 mL Mẫu Y mất nhãn ở bước Sát hạch',
          lop: 'giua',
          tram: 'lua',
          show: (B) => laSatHachCuo(B),
        },
        {
          id: 'bAlc1',
          kind: 'dropper',
          at: [0, 0],
          opts: { title: 'C₄H₉OH (I)', sub: 'butan-1-ol', name: 'Butan-1-ol', pip: true, clear: true },
          tag: 'butan-1-ol · bậc I',
          role: 'lọ đồng phân alcohol bậc I khan (butan-1-ol)',
          lop: 'sau',
          tram: 'mau',
          show: (B) => !laSatHachCuo(B),
        },
        {
          id: 'bAlc2',
          kind: 'dropper',
          at: [1, 0],
          opts: { title: 'C₄H₉OH (II)', sub: 'butan-2-ol', name: 'Butan-2-ol', pip: true, clear: true },
          tag: 'butan-2-ol · bậc II',
          role: 'lọ đồng phân alcohol bậc II khan (butan-2-ol)',
          lop: 'sau',
          tram: 'mau',
          show: (B) => !laSatHachCuo(B),
        },
        {
          id: 'bAlc3',
          kind: 'dropper',
          at: [2, 0],
          opts: { title: 'C₄H₉OH (III)', sub: '(CH₃)₃COH', name: '2-Methylpropan-2-ol', pip: true, clear: true },
          tag: '(CH₃)₃COH · bậc III',
          role: 'lọ đồng phân alcohol bậc III khan ((CH₃)₃COH)',
          lop: 'sau',
          tram: 'mau',
          show: (B) => !laSatHachCuo(B),
        },
        {
          id: 'bX',
          kind: 'dropper',
          at: [0, 0],
          opts: { title: 'X', name: 'Unknown alcohol X', pip: true, clear: true },
          tag: 'Mẫu X',
          role: 'lọ đồng phân C₄H₉OH mất nhãn X',
          lop: 'sau',
          tram: 'mau',
          show: (B) => laSatHachCuo(B),
        },
        {
          id: 'bY',
          kind: 'dropper',
          at: [1, 0],
          opts: { title: 'Y', name: 'Unknown alcohol Y', pip: true, clear: true },
          tag: 'Mẫu Y',
          role: 'lọ đồng phân C₄H₉OH mất nhãn Y',
          lop: 'sau',
          tram: 'mau',
          show: (B) => laSatHachCuo(B),
        },
        SINK,
        WASH,
        WASTE,
      ],
      init(B) {
        const laSat = laSatHachCuo(B);
        B.data.dayDangNongCuO = false;
        B.data.trangThaiDay = 'goc';
        B.data.daNhungRef = false;
        B.data.daNhungExp = false;
        B.data.daNhungX = false;
        B.data.daNhungY = false;
        B.data.seed = laSat ? (B.opts && B.opts.seed) || seedDauPhien() : null;
        B.data.khoaGan = false;
        B.data.satDat = false;
        B.data.daCham = false;
        B.data.ketQuaCham = null;
        ['tRef', 'tExp', 'tX', 'tY'].forEach((tid) => {
          if (B.vessel[tid]) {
            B.vessel[tid].clear();
            B.vessel[tid].setFill(0);
          }
        });
        if (!laSat) dongBoLayExpCuo(B);
        this.chem.show(B);
      },
      steps: [
        /* ---------- Bộ việc bước 3 (Tiến hành) ---------- */
        {
          id: 'chonBacCuo',
          role: 'choose',
          var: 'bacCuo',
          repeat: true,
          verb: 'none',
          label: 'Chọn đồng phân C₄H₉OH bậc I hoặc bậc II',
          guard: (B) => (B.st.layExpCuo1 || B.st.layExpCuo2 ? 'Ống thí nghiệm đã lấy alcohol: bấm Làm lại để thử đồng phân kia.' : null),
          options: [
            {
              v: 1,
              item: 'bAlc1',
              label: 'butan-1-ol · bậc I',
              off: (B) => !!(B.st.layExpCuo1 || B.st.layExpCuo2),
            },
            {
              v: 2,
              item: 'bAlc2',
              label: 'butan-2-ol · bậc II',
              off: (B) => !!(B.st.layExpCuo1 || B.st.layExpCuo2),
            },
          ],
          apply(B) {
            dongBoLayExpCuo(B);
            B.d.chem.show(B);
          },
        },
        {
          id: 'layRefCuo',
          role: 'prepare',
          verb: 'drip',
          item: 'bAlc3',
          into: ['tRef'],
          ml: V_MAU_ML,
          drawMl: 1,
          drop: MAU.trong,
          label: 'Lấy 2,0 mL (CH₃)₃COH (bậc III) bằng ống hút vào ống đối chứng',
          during(B) {
            if (B.vessel.tRef.fill > 0.005) B.vessel.tRef.look(MAU.trong, 0.42);
          },
          apply(B) {
            B.vessel.tRef.mL(V_MAU_ML);
            B.vessel.tRef.look(MAU.trong, 0.42);
            B.d.chem.show(B);
          },
        },
        {
          id: 'layExpCuo1',
          role: 'prepare',
          needs: ['layRefCuo'],
          verb: 'drip',
          item: 'bAlc1',
          into: ['tExp'],
          ml: V_MAU_ML,
          drawMl: 1,
          drop: MAU.trong,
          label: 'Lấy 2,0 mL butan-1-ol (bậc I) bằng ống hút vào ống thí nghiệm',
          during(B) {
            if (B.vessel.tExp.fill > 0.005) B.vessel.tExp.look(MAU.trong, 0.42);
          },
          apply(B) {
            B.vessel.tExp.mL(V_MAU_ML);
            B.vessel.tExp.look(MAU.trong, 0.42);
            B.d.chem.show(B);
          },
        },
        {
          id: 'layExpCuo2',
          role: 'prepare',
          off: true,
          needs: ['layRefCuo'],
          verb: 'drip',
          item: 'bAlc2',
          into: ['tExp'],
          ml: V_MAU_ML,
          drawMl: 1,
          drop: MAU.trong,
          label: 'Lấy 2,0 mL butan-2-ol (bậc II) bằng ống hút vào ống thí nghiệm',
          during(B) {
            if (B.vessel.tExp.fill > 0.005) B.vessel.tExp.look(MAU.trong, 0.42);
          },
          apply(B) {
            B.vessel.tExp.mL(V_MAU_ML);
            B.vessel.tExp.look(MAU.trong, 0.42);
            B.d.chem.show(B);
          },
        },
        {
          id: 'chamDen3',
          role: 'prepare',
          optional: true,
          due: (B) => !laSatHachCuo(B) && !!B.st.layRefCuo && !!(B.st.layExpCuo1 || B.st.layExpCuo2) && !denBat(B, 'lamp') && !B.st.tatDen3,
          guard: (B) => (!B.st.layRefCuo || (!B.st.layExpCuo1 && !B.st.layExpCuo2) ? `Lấy đủ ${fmt(V_MAU_ML, 1)} mL alcohol vào hai ống trước khi châm đèn cồn.` : null),
          verb: 'light',
          item: 'lamp',
          on: true,
          label: 'Mở nắp châm đèn cồn',
          apply(B) {
            B.d.chem.show(B);
          },
        },
        {
          id: 'nungDayRef',
          role: 'prepare',
          guard(B) {
            if (!B.st.layRefCuo || (!B.st.layExpCuo1 && !B.st.layExpCuo2)) {
              return `Lấy đủ ${fmt(V_MAU_ML, 1)} mL alcohol vào ống đối chứng và ống thí nghiệm trước.`;
            }
            if (!denBat(B, 'lamp')) {
              return 'Đèn cồn đang tắt: cần mở nắp châm đèn cồn trước khi đốt dây Cu.';
            }
            return null;
          },
          verb: 'flame',
          item: 'cuWire',
          tool: 'lamp',
          tip: MAU.cuoDen,
          dur: DUR_NUNG_B3,
          label: 'Hơ đốt dây Cu trên ngọn lửa đèn cồn 2,5 s tạo lớp CuO đen',
          apply(B) {
            B.data.dayDangNongCuO = true;
            B.data.trangThaiDay = 'nongCuO';
            B.d.chem.show(B);
          },
        },
        {
          id: 'nhungRef',
          role: 'prepare',
          needs: ['nungDayRef'],
          guard: (B) => (!B.data.dayDangNongCuO ? 'Cần hơ đốt dây Cu phủ lớp CuO đen đang nóng trước khi nhúng.' : null),
          verb: 'sample',
          item: 'cuWire',
          from: 'tRef',
          color: MAU.cuoDen,
          label: 'Nhúng ngay dây CuO đen đang nóng vào ống đối chứng (bậc III)',
          apply(B) {
            B.data.dayDangNongCuO = false;
            B.data.trangThaiDay = 'giuDen';
            B.data.daNhungRef = true;
            B.d.chem.show(B);
          },
        },
        {
          id: 'nungDayExp',
          role: 'prepare',
          needs: ['nhungRef'],
          guard: (B) => (!denBat(B, 'lamp') ? 'Đèn cồn đang tắt: cần mở nắp châm đèn cồn trước khi đốt dây Cu.' : null),
          verb: 'flame',
          item: 'cuWire',
          tool: 'lamp',
          tip: MAU.cuoDen,
          dur: DUR_NUNG_B3,
          label: 'Hơ đốt lại dây Cu trên đèn cồn 2,5 s tạo lớp CuO đen nóng',
          apply(B) {
            B.data.dayDangNongCuO = true;
            B.data.trangThaiDay = 'nongCuO';
            B.d.chem.show(B);
          },
        },
        {
          id: 'nhungExp',
          role: 'prepare',
          needs: ['nungDayExp'],
          guard: (B) => (!B.data.dayDangNongCuO ? 'Cần hơ đốt lại dây Cu phủ lớp CuO đen đang nóng trước khi nhúng.' : null),
          verb: 'sample',
          item: 'cuWire',
          from: 'tExp',
          color: MAU.cuDoSang,
          label: 'Nhúng ngay dây CuO đen đang nóng vào ống thí nghiệm',
          apply(B) {
            B.data.dayDangNongCuO = false;
            B.data.trangThaiDay = 'doSang';
            B.data.daNhungExp = true;
            B.d.chem.show(B);
          },
        },
        {
          id: 'tatDen3',
          role: 'prepare',
          needs: ['nhungExp'],
          guard: (B) => (!denBat(B, 'lamp') ? 'Đèn cồn đã tắt.' : null),
          verb: 'light',
          item: 'lamp',
          on: false,
          label: 'Đậy nắp tắt đèn cồn kết thúc lượt thử',
          apply(B) {
            B.d.chem.show(B);
            if (B.d.onCuo3HoanTat) B.d.onCuo3HoanTat(B);
          },
        },

        /* ---------- Bộ việc bước 5 (Sát hạch) ---------- */
        {
          id: 'layMauX',
          role: 'prepare',
          off: true,
          verb: 'drip',
          item: 'bX',
          into: ['tX'],
          ml: V_SH_ML,
          drawMl: 1,
          drop: MAU.trong,
          label: 'Lấy 3,0 mL Mẫu X bằng ống hút vào ống X',
          during(B) {
            if (B.vessel.tX.fill > 0.005) B.vessel.tX.look(MAU.trong, 0.42);
          },
          apply(B) {
            B.vessel.tX.mL(V_SH_ML);
            B.vessel.tX.look(MAU.trong, 0.42);
            B.d.chem.show(B);
          },
        },
        {
          id: 'layMauY',
          role: 'prepare',
          off: true,
          needs: ['layMauX'],
          verb: 'drip',
          item: 'bY',
          into: ['tY'],
          ml: V_SH_ML,
          drawMl: 1,
          drop: MAU.trong,
          label: 'Lấy 3,0 mL Mẫu Y bằng ống hút vào ống Y',
          during(B) {
            if (B.vessel.tY.fill > 0.005) B.vessel.tY.look(MAU.trong, 0.42);
          },
          apply(B) {
            B.vessel.tY.mL(V_SH_ML);
            B.vessel.tY.look(MAU.trong, 0.42);
            B.d.chem.show(B);
          },
        },
        {
          id: 'chamDen5',
          role: 'prepare',
          off: true,
          optional: true,
          needs: ['layMauY'],
          due: (B) => laSatHachCuo(B) && !!B.st.layMauY && !denBat(B, 'lamp') && !B.st.tatDen5,
          verb: 'light',
          item: 'lamp',
          on: true,
          label: 'Mở nắp châm đèn cồn',
          apply(B) {
            B.d.chem.show(B);
          },
        },
        {
          id: 'nungDayX',
          role: 'prepare',
          off: true,
          needs: ['layMauY'],
          guard: (B) => (!denBat(B, 'lamp') ? 'Đèn cồn đang tắt: cần mở nắp châm đèn cồn trước khi đốt dây Cu.' : null),
          verb: 'flame',
          item: 'cuWire',
          tool: 'lamp',
          tip: MAU.cuoDen,
          dur: DUR_NUNG_SH,
          label: 'Hơ đốt dây Cu trên đèn cồn 3,5 s tạo lớp CuO đen (lần 1)',
          apply(B) {
            B.data.dayDangNongCuO = true;
            B.data.trangThaiDay = 'nongCuO';
            B.d.chem.show(B);
          },
        },
        {
          id: 'nhungMauX',
          role: 'prepare',
          off: true,
          needs: ['nungDayX'],
          guard: (B) => (!B.data.dayDangNongCuO ? 'Cần hơ đốt dây Cu phủ lớp CuO đen đang nóng trước khi nhúng.' : null),
          verb: 'sample',
          item: 'cuWire',
          from: 'tX',
          color: (B) => oxiHoaCuO(xao(B.data.seed).X, V_SH_ML, DUR_NUNG_SH).mauDay,
          label: 'Nhúng ngay dây CuO đen đang nóng vào ống X',
          apply(B) {
            const kqX = oxiHoaCuO(xao(B.data.seed).X, V_SH_ML, DUR_NUNG_SH);
            B.data.dayDangNongCuO = false;
            B.data.trangThaiDay = kqX.phanUng ? 'doSang' : 'giuDen';
            B.data.daNhungX = true;
            B.d.chem.show(B);
          },
        },
        {
          id: 'nungDayY',
          role: 'prepare',
          off: true,
          needs: ['nhungMauX'],
          guard: (B) => (!denBat(B, 'lamp') ? 'Đèn cồn đang tắt: cần mở nắp châm đèn cồn trước khi đốt dây Cu.' : null),
          verb: 'flame',
          item: 'cuWire',
          tool: 'lamp',
          tip: MAU.cuoDen,
          dur: DUR_NUNG_SH,
          label: 'Hơ đốt lại dây Cu trên đèn cồn 3,5 s tạo lớp CuO đen (lần 2)',
          apply(B) {
            B.data.dayDangNongCuO = true;
            B.data.trangThaiDay = 'nongCuO';
            B.d.chem.show(B);
          },
        },
        {
          id: 'nhungMauY',
          role: 'prepare',
          off: true,
          needs: ['nungDayY'],
          guard: (B) => (!B.data.dayDangNongCuO ? 'Cần hơ đốt lại dây Cu phủ lớp CuO đen đang nóng trước khi nhúng.' : null),
          verb: 'sample',
          item: 'cuWire',
          from: 'tY',
          color: (B) => oxiHoaCuO(xao(B.data.seed).Y, V_SH_ML, DUR_NUNG_SH).mauDay,
          label: 'Nhúng ngay dây CuO đen đang nóng vào ống Y',
          apply(B) {
            const kqY = oxiHoaCuO(xao(B.data.seed).Y, V_SH_ML, DUR_NUNG_SH);
            B.data.dayDangNongCuO = false;
            B.data.trangThaiDay = kqY.phanUng ? 'doSang' : 'giuDen';
            B.data.daNhungY = true;
            B.d.chem.show(B);
          },
        },
        {
          id: 'tatDen5',
          role: 'prepare',
          off: true,
          needs: ['nhungMauY'],
          guard: (B) => (!denBat(B, 'lamp') ? 'Đèn cồn đã tắt.' : null),
          verb: 'light',
          item: 'lamp',
          on: false,
          label: 'Đậy nắp tắt đèn cồn trước khi gán nhãn',
          apply(B) {
            B.d.chem.show(B);
            if (B.d.onDongBoBang5) B.d.onDongBoBang5(B);
          },
        },
        {
          id: 'nX',
          role: 'choose',
          var: 'nX',
          group: 'nhan',
          off: true,
          optional: true,
          repeat: true,
          free: true,
          needs: ['tatDen5'],
          due: (B) => laSatHachCuo(B) && !!B.st.tatDen5 && !B.st.nX && !B.data.khoaGan && !B.data.satDat,
          verb: 'none',
          label: 'Gán nhãn Mẫu X',
          guard(B) {
            if (B.data.satDat) return 'Đã nhận biết đúng cả hai mẫu. Bấm Làm lại nếu muốn thử đề mới.';
            if (B.data.khoaGan) return 'Chưa đúng. Bấm Làm lại để thử đề mới.';
            return null;
          },
          options: [
            { v: 'bac1', label: 'butan-1-ol · bậc I', off: (B) => !!(B.data.khoaGan || B.data.satDat) },
            { v: 'bac3', label: '(CH₃)₃COH · bậc III', off: (B) => !!(B.data.khoaGan || B.data.satDat) },
          ],
          apply(B) {
            xuLyGanNhanSatHach(B);
          },
        },
        {
          id: 'nY',
          role: 'choose',
          var: 'nY',
          group: 'nhan',
          off: true,
          optional: true,
          repeat: true,
          free: true,
          needs: ['tatDen5'],
          due: (B) => laSatHachCuo(B) && !!B.st.tatDen5 && !B.st.nY && !B.data.khoaGan && !B.data.satDat,
          verb: 'none',
          label: 'Gán nhãn Mẫu Y',
          guard(B) {
            if (B.data.satDat) return 'Đã nhận biết đúng cả hai mẫu. Bấm Làm lại nếu muốn thử đề mới.';
            if (B.data.khoaGan) return 'Chưa đúng. Bấm Làm lại để thử đề mới.';
            return null;
          },
          options: [
            { v: 'bac1', label: 'butan-1-ol · bậc I', off: (B) => !!(B.data.khoaGan || B.data.satDat) },
            { v: 'bac3', label: '(CH₃)₃COH · bậc III', off: (B) => !!(B.data.khoaGan || B.data.satDat) },
          ],
          apply(B) {
            xuLyGanNhanSatHach(B);
          },
        },
      ],
      rinse: rinse(WASTE_ML_CUO),
      cols: steps[2].cols,
      chem: {
        speed: 1,
        marks: () => [],
        bacExp(B) {
          return B.level.bacCuo === 2 ? 2 : 1;
        },
        show(B) {
          const laSat = laSatHachCuo(B);
          const dangChayDen = denBat(B, 'lamp');
          B.tag('lamp', dangChayDen ? 'Đèn cồn · đang cháy' : 'Đèn cồn · tắt');

          const ttDay = B.data.trangThaiDay || 'goc';
          B.tag(
            'cuWire',
            ttDay === 'nongCuO'
              ? 'Dây Cu · phủ CuO đen (nóng)'
              : ttDay === 'doSang'
                ? 'Dây Cu · hoá đỏ sáng'
                : ttDay === 'giuDen'
                  ? 'Dây Cu · vẫn đen (đã nguội)'
                  : 'Dây Cu xoắn · đỏ đồng',
          );

          if (laSat) {
            const de = xao(B.data.seed || 1);
            const kqX = oxiHoaCuO(de.X, V_SH_ML, DUR_NUNG_SH);
            const kqY = oxiHoaCuO(de.Y, V_SH_ML, DUR_NUNG_SH);
            if (B.st.layMauX) {
              B.vessel.tX.mL(V_SH_ML);
              B.vessel.tX.look(MAU.trong, 0.42);
            }
            if (B.st.layMauY) {
              B.vessel.tY.mL(V_SH_ML);
              B.vessel.tY.look(MAU.trong, 0.42);
            }

            if (B.data.satDat) {
              const dpX = MA_NHAN_SH[de.X];
              const dpY = MA_NHAN_SH[de.Y];
              B.tag('bX', `Mẫu X · ${dpX.ten}`);
              B.tag('bY', `Mẫu Y · ${dpY.ten}`);
              B.tag('tX', `Ống X (${dpX.ten}) · ${kqX.phanUng ? 'CuO đen hoá đỏ' : 'CuO giữ màu đen'}`);
              B.tag('tY', `Ống Y (${dpY.ten}) · ${kqY.phanUng ? 'CuO đen hoá đỏ' : 'CuO giữ màu đen'}`);
              return;
            }

            B.tag('bX', 'Mẫu X');
            B.tag('bY', 'Mẫu Y');
            B.tag(
              'tX',
              !B.st.layMauX
                ? 'Ống X · rỗng'
                : B.data.daNhungX
                  ? `Ống X · ${kqX.phanUng ? 'CuO đen hoá đỏ' : 'CuO giữ màu đen'}`
                  : `Ống X · ${fmt(V_SH_ML, 1)} mL Mẫu X`,
            );
            B.tag(
              'tY',
              !B.st.layMauY
                ? 'Ống Y · rỗng'
                : B.data.daNhungY
                  ? `Ống Y · ${kqY.phanUng ? 'CuO đen hoá đỏ' : 'CuO giữ màu đen'}`
                  : `Ống Y · ${fmt(V_SH_ML, 1)} mL Mẫu Y`,
            );
            return;
          }

          const bac = this.bacExp(B);
          const dp = DONG_PHAN[bac];
          const daLayExp = !!(B.st.layExpCuo1 || B.st.layExpCuo2);
          if (B.st.layRefCuo) {
            B.vessel.tRef.mL(V_MAU_ML);
            B.vessel.tRef.look(MAU.trong, 0.42);
          }
          if (daLayExp) {
            B.vessel.tExp.mL(V_MAU_ML);
            B.vessel.tExp.look(MAU.trong, 0.42);
          }

          B.tag(
            'tRef',
            !B.st.layRefCuo
              ? 'Đối chứng (bậc III) · ống rỗng'
              : B.data.daNhungRef
                ? 'Đối chứng (bậc III) · CuO giữ màu đen'
                : `Đối chứng (bậc III) · ${fmt(V_MAU_ML, 1)} mL (CH₃)₃COH`,
          );
          B.tag(
            'tExp',
            !daLayExp
              ? 'Thí nghiệm · ống rỗng'
              : B.data.daNhungExp
                ? `Thí nghiệm (bậc ${dp.bacLaMa}) · CuO đen hoá đỏ`
                : `Thí nghiệm (bậc ${dp.bacLaMa}) · ${fmt(V_MAU_ML, 1)} mL ${dp.ten}`,
          );
        },
        frame: () => ({ done: true, end: true }),
        row(B) {
          const bac = this.bacExp(B);
          const kq = oxiHoaCuO(bac, V_MAU_ML, DUR_NUNG_B3);
          return {
            key: `exp_${bac}`,
            bac,
            level: { ...B.level, bacCuo: bac },
            cond: kq.ten,
            exp: `Bậc ${kq.bacLaMa}`,
            ref: kq.moTaDay,
            ratio: kq.sanPhamBang,
          };
        },
        read(B) {
          if (laSatHachCuo(B)) {
            const de = xao(B.data.seed || 1);
            const kqX = oxiHoaCuO(de.X, V_SH_ML, DUR_NUNG_SH);
            const kqY = oxiHoaCuO(de.Y, V_SH_ML, DUR_NUNG_SH);
            const soDaGan = (B.st.nX ? 1 : 0) + (B.st.nY ? 1 : 0);
            return {
              label: 'Sát hạch nhận biết hai mẫu C₄H₉OH bằng dây CuO',
              big: B.data.satDat ? '2/2' : `${soDaGan}/2`,
              unit: B.data.satDat ? 'đúng' : 'nhãn',
              cells: [
                [`Ống X (${fmt(V_SH_ML, 1)} mL)`, B.data.daNhungX ? kqX.moTaDay : 'chưa nhúng dây'],
                [`Ống Y (${fmt(V_SH_ML, 1)} mL)`, B.data.daNhungY ? kqY.moTaDay : 'chưa nhúng dây'],
                ['Trạng thái', B.data.satDat ? 'Đạt Sát hạch' : B.data.khoaGan ? 'Chưa đúng · Làm lại' : denBat(B, 'lamp') ? 'Đèn đang cháy' : 'Đang làm'],
              ],
            };
          }
          const bac = this.bacExp(B);
          const kq = oxiHoaCuO(bac, V_MAU_ML, DUR_NUNG_B3);
          return {
            label: 'Trạng thái bề mặt sợi dây đồng xoắn (Cu / CuO)',
            big:
              B.data.trangThaiDay === 'nongCuO'
                ? 'CuO đen'
                : B.data.trangThaiDay === 'doSang'
                  ? 'Cu đỏ sáng'
                  : B.data.trangThaiDay === 'giuDen'
                    ? 'Giữ đen'
                    : 'Đỏ đồng',
            unit: '',
            cells: [
              ['Đối chứng (bậc III)', B.data.daNhungRef ? 'CuO giữ màu đen' : 'chưa nhúng'],
              [`Thí nghiệm (bậc ${kq.bacLaMa})`, B.data.daNhungExp ? 'CuO đen hoá đỏ' : 'chưa nhúng'],
              ['Lượng Cu sinh ra', B.data.daNhungExp ? `${fmt(kq.mgCu, 2)} mg Cu` : `màng ${fmt(kq.mgCuO, 2)} mg CuO`],
            ],
          };
        },
      },
    },

    /* ---------- Bàn 3 · tach: bước 4 (Đun tách nước tạo alkene ở 170 °C và quy tắc Zaitsev) ---------- */
    {
      id: 'tach',
      name: 'Bàn 3 · Đun tách nước tạo alkene',
      short: 'Tách nước',
      color: '#7c3aed',
      at: [8.5, -4.5],
      ref: { bacTach: 1 },
      prefill: true,
      pipesOff: true,
      closeup: true,
      closeupHold: 1.4,
      eq: steps[3].eq,
      cond: steps[3].cond,
      text: `Đun nóng ${fmt(V_HON_HOP_TACH, 1)} mL hỗn hợp C₄H₉OH + H₂SO₄ đặc (4 : 1) có đá bọt tới ${fmt(T_DUN_TACH, 0)} °C, dẫn khí qua bình rửa NaOH ${fmt(C_NAOH_RUA, 1)} M rồi sục vào ${fmt(V_BR2_ONG, 1)} mL nước Br₂ ${fmt(C_BR2_ONG, 2)} M.`,
      note: 'H₂SO₄ đặc ăn mòn mạnh, toả nhiều nhiệt nên hỗn hợp với alcohol ngoài thật phải pha ngay khi dùng (trên bàn chỉ mô phỏng sẵn trong chai), thêm đá bọt chống sôi trào, đun bằng bếp điện và dẫn khí qua bình rửa NaOH.',
      view: { target: [0.2, 1.35, 0.25], w: 8.6, h: 3.5, el: 24, az: -3 },
      pipes: [
        ['flask', 'washer'],
        ['washer', 'tExp'],
      ],
      items: [
        KE,
        {
          id: 'plate',
          kind: 'hotplate',
          at: [0, 0],
          tag: 'Bếp điện · tắt',
          role: 'bếp điện điều nhiệt đun hỗn hợp phản ứng tới 170 °C',
          lop: 'giua',
          tram: 'bo',
        },
        {
          id: 'clamp',
          kind: 'clamp',
          at: [0, 0],
          opts: { y: 2.6 },
          lop: 'giua',
          tram: 'bo',
        },
        {
          id: 'flask',
          kind: 'sideflask',
          at: [0, 0],
          opts: { vessel: true, cap: CAP_FLASK_TACH },
          tag: 'Bình cầu nhánh · rỗng',
          role: 'bình cầu có nhánh chứa hỗn hợp C₄H₉OH + H₂SO₄ đặc và đá bọt',
          lop: 'giua',
          tram: 'bo',
        },
        {
          id: 'thTach',
          kind: 'thermo',
          in: 'flask',
          at: [0, 0.12, 0],
        },
        {
          id: 'washer',
          kind: 'gaswash',
          at: [0, 0],
          opts: { cap: CAP_WASHER_TACH, fill: 0.5 },
          tag: 'Bình rửa NaOH · chưa lắp',
          role: `bình rửa khí chứa ${fmt(V_NAOH_RUA, 1)} mL dung dịch NaOH ${fmt(C_NAOH_RUA, 1)} M giữ tạp chất SO₂, CO₂`,
          lop: 'truoc',
        },
        giaOng('bo', 2),
        {
          id: 'tRef',
          kind: 'tube',
          at: hole(2, 1),
          tag: `Đối chứng · Br₂ ${fmt(V_BR2_ONG, 1)} mL`,
          role: `ống đối chứng chứa ${fmt(V_BR2_ONG, 1)} mL nước Br₂ ${fmt(C_BR2_ONG, 2)} M không sục khí`,
          lop: 'giua',
          tram: 'bo',
        },
        {
          id: 'tExp',
          kind: 'tube',
          at: hole(2, 3),
          tag: `Thí nghiệm · Br₂ ${fmt(V_BR2_ONG, 1)} mL`,
          role: `ống thí nghiệm chứa ${fmt(V_BR2_ONG, 1)} mL nước Br₂ ${fmt(C_BR2_ONG, 2)} M nhận dòng khí alkene sau bình rửa NaOH`,
          lop: 'giua',
          tram: 'bo',
        },
        {
          id: 'stones',
          kind: 'dish',
          at: [0, 0],
          opts: { form: 'vien', color: MAU.daBot },
          tag: 'Đá bọt · 2 viên',
          role: 'đá bọt gốm xốp tạo tâm sôi đều chống sôi trào khi đun H₂SO₄ đặc',
          lop: 'truoc',
        },
        {
          id: 'tongs',
          kind: 'tongs',
          at: [1, 0],
          tag: 'Kẹp gắp',
          role: 'kẹp gắp đá bọt thả vào bình cầu nhánh',
          lop: 'truoc',
        },
        {
          id: 'mix1',
          kind: 'bottle',
          at: [0, 0],
          opts: { title: 'butan-1-ol', sub: '+ H₂SO₄ đặc', name: 'Butan-1-ol + conc. sulfuric acid (4:1)' },
          tag: 'butan-1-ol + H₂SO₄ đặc',
          role: 'hỗn hợp butan-1-ol (bậc I) + H₂SO₄ đặc tỉ lệ 4 : 1 (mô phỏng pha sẵn)',
          lop: 'sau',
          tram: 'mau',
        },
        {
          id: 'mix2',
          kind: 'bottle',
          at: [1, 0],
          opts: { title: 'butan-2-ol', sub: '+ H₂SO₄ đặc', name: 'Butan-2-ol + conc. sulfuric acid (4:1)' },
          tag: 'butan-2-ol + H₂SO₄ đặc',
          role: 'hỗn hợp butan-2-ol (bậc II) + H₂SO₄ đặc tỉ lệ 4 : 1 (mô phỏng pha sẵn)',
          lop: 'sau',
          tram: 'mau',
        },
        {
          id: 'mix3',
          kind: 'bottle',
          at: [2, 0],
          opts: { title: '(CH₃)₃COH', sub: '+ H₂SO₄ đặc', name: '2-Methylpropan-2-ol + conc. sulfuric acid (4:1)' },
          tag: '(CH₃)₃COH + H₂SO₄ đặc',
          role: 'hỗn hợp (CH₃)₃COH (bậc III) + H₂SO₄ đặc tỉ lệ 4 : 1 (mô phỏng pha sẵn)',
          lop: 'sau',
          tram: 'mau',
        },
        SINK,
        WASH,
        WASTE,
      ],
      init(B) {
        B.data.nhietDo = T_PHONG;
        B.data.bepBat = false;
        B.data.daDunXong = false;
        B.data.daNguoi = false;
        B.vessel.flask.clear();
        B.vessel.flask.setFill(0);
        [B.vessel.tRef, B.vessel.tExp].forEach((v) => {
          v.clear();
          v.mL(V_BR2_ONG);
          v.look(MAU.br2, 0.72);
        });
        B.temp('plate', T_PHONG);
        B.temp('thTach', T_PHONG);
        B.fizz('washer', 0);
        B.flow(0);
        B.pipe('flask', 'washer', false);
        B.pipe('washer', 'tExp', false);
        this.chem.show(B);
      },
      steps: [
        {
          id: 'chonHonHop',
          role: 'choose',
          var: 'bacTach',
          verb: 'pour',
          into: ['flask'],
          fill: (B) => [0, B.vessel.flask.fillOf(V_HON_HOP_TACH)],
          label: 'Chọn hỗn hợp C₄H₉OH + H₂SO₄ đặc và rót 5,0 mL vào bình cầu',
          options: [
            { v: 1, item: 'mix1', label: 'butan-1-ol · bậc I' },
            { v: 2, item: 'mix2', label: 'butan-2-ol · bậc II' },
            { v: 3, item: 'mix3', label: '(CH₃)₃COH · bậc III' },
          ],
          apply(B) {
            B.vessel.flask.mL(V_HON_HOP_TACH);
            B.vessel.flask.look(MAU.trong, 0.44);
            B.d.chem.show(B);
          },
        },
        {
          id: 'thaDaBot',
          role: 'prepare',
          needs: ['chonHonHop'],
          verb: 'drop',
          tool: 'tongs',
          pieces: [['stones', 'flask']],
          solid: { form: 'vien', color: MAU.daBot },
          label: 'Dùng kẹp gắp 2 viên đá bọt thả vào bình cầu nhánh',
          apply(B) {
            B.d.chem.show(B);
          },
        },
        {
          id: 'lapBinhRua',
          role: 'prepare',
          needs: ['thaDaBot'],
          verb: 'assemble',
          item: 'washer',
          to: 'flask',
          label: 'Lắp bình rửa khí NaOH 1,0 M nối giữa bình cầu và ống Br₂',
          apply(B) {
            B.pipe('flask', 'washer', true);
            B.pipe('washer', 'tExp', true);
            B.d.chem.show(B);
          },
        },
        {
          id: 'dunTach',
          role: 'start',
          needs: ['lapBinhRua'],
          verb: 'warm',
          item: 'plate',
          vessel: 'flask',
          temp: T_DUN_TACH,
          label: 'Bật bếp điện đun tới 170 °C dẫn khí alkene qua ống Br₂',
          apply(B) {
            B.data.bepBat = true;
            B.d.chem.show(B);
          },
        },
        {
          id: 'tatBep',
          role: 'prepare',
          needs: ['dunTach'],
          guard: (B) => (!B.data.daDunXong ? `Chờ hỗn hợp sôi ở ${fmt(T_DUN_TACH, 0)} °C và khí alkene làm mất màu nước Br₂ trước khi tắt bếp.` : null),
          verb: 'press',
          item: 'plate',
          label: 'Tắt bếp điện để bình cầu nguội',
          apply(B) {
            B.data.bepBat = false;
            B.data.daNguoi = true;
            B.data.nhietDo = T_NGUOI_TACH;
            B.temp('plate', T_PHONG);
            B.temp('thTach', T_NGUOI_TACH);
            B.vessel.flask.bubbles = 0;
            B.fizz('washer', 0);
            B.flow(0);
            B.d.chem.show(B);
            if (B.d.onTachHoanTat) B.d.onTachHoanTat(B);
          },
        },
      ],
      rinse: rinse(WASTE_ML_TACH),
      cols: steps[3].cols,
      chem: {
        speed: 1,
        bacOf(B) {
          const b = B.level.bacTach;
          return b === 2 || b === 3 ? b : 1;
        },
        marks(B) {
          const tn = tachNuoc(this.bacOf(B));
          return [
            {
              tag: 'tExp',
              ring: 'tExp',
              at: THOI_GIAN_DUN_TACH * 0.98,
              say: `Ống Br₂ thí nghiệm mất màu cam hoàn toàn: khí alkene (${tn.tenSanPham}) đã cộng hết ${fmt(tn.nBr2, 3)} mmol Br₂.`,
            },
          ];
        },
        show(B) {
          const bac = this.bacOf(B);
          const dp = DONG_PHAN[bac];
          const daLap = !!(B.lap07 && B.lap07.washer);
          const dangChay = !!(B.run && !B.run.done);
          const daDun = !!B.data.daDunXong;

          if (!dangChay) {
            B.vessel.tRef.mL(V_BR2_ONG);
            B.vessel.tRef.look(MAU.br2, 0.72);
            B.vessel.tExp.mL(V_BR2_ONG);
            if (daDun) {
              B.vessel.tExp.look(MAU.trong, 0.4);
            } else {
              B.vessel.tExp.look(MAU.br2, 0.72);
            }
            if (B.st.chonHonHop) {
              B.vessel.flask.mL(V_HON_HOP_TACH);
              B.vessel.flask.look(MAU.trong, 0.44);
            }
          }

          B.tag(
            'plate',
            B.data.bepBat || dangChay ? `Bếp điện · ${fmt(B.data.nhietDo || T_DUN_TACH, 0)} °C` : 'Bếp điện · tắt',
          );
          B.tag('washer', daLap ? `Bình rửa · NaOH ${fmt(C_NAOH_RUA, 1)} M` : 'Bình rửa NaOH · chưa lắp');
          B.tag(
            'flask',
            B.data.daNguoi
              ? `Bình cầu · đã nguội ${fmt(T_NGUOI_TACH, 0)} °C`
              : daDun
                ? `Bình cầu · ${fmt(T_DUN_TACH, 0)} °C · đã tách nước`
                : dangChay
                  ? `Bình cầu · đang sôi ${fmt(B.data.nhietDo || T_PHONG, 0)} °C`
                  : B.st.thaDaBot
                    ? `Bình cầu · ${fmt(V_HON_HOP_TACH, 1)} mL (bậc ${dp.bacLaMa}) + đá bọt`
                    : B.st.chonHonHop
                      ? `Bình cầu · ${fmt(V_HON_HOP_TACH, 1)} mL hỗn hợp (bậc ${dp.bacLaMa})`
                      : 'Bình cầu nhánh · rỗng',
          );
          B.tag('tRef', daDun ? 'Đối chứng · Br₂ giữ màu cam' : `Đối chứng · Br₂ ${fmt(V_BR2_ONG, 1)} mL`);
          B.tag(
            'tExp',
            daDun
              ? 'Thí nghiệm · mất màu Br₂'
              : dangChay
                ? 'Thí nghiệm · đang sục khí alkene'
                : `Thí nghiệm · Br₂ ${fmt(V_BR2_ONG, 1)} mL`,
          );
        },
        frame(B, t) {
          const bac = this.bacOf(B);
          const st = trangThaiTachTai(t, bac);
          B.data.nhietDo = st.nhietDo;
          B.temp('thTach', st.nhietDo);
          B.temp('plate', st.nhietDo);

          const vf = B.vessel.flask;
          vf.mL(V_HON_HOP_TACH);
          vf.look(MAU.trong, 0.44);
          vf.bubbles = st.fizzFlask;

          B.fizz('washer', st.fizzRua);
          B.flow(st.fizzRua, MAU.khiAlkene);

          const ve = B.vessel.tExp;
          ve.mL(V_BR2_ONG);
          ve.bubbles = st.fizzRua;
          if (st.kMatMauBr2 >= 0.995) {
            ve.look(MAU.trong, 0.4);
          } else if (st.kMatMauBr2 > 0.01) {
            ve.tint(MAU.br2, 1 - st.kMatMauBr2, { opacity: 0.4 + 0.32 * (1 - st.kMatMauBr2) });
          } else {
            ve.look(MAU.br2, 0.72);
          }

          if (st.xong) {
            B.data.daDunXong = true;
            B.data.nhietDo = T_DUN_TACH;
            B.temp('thTach', T_DUN_TACH);
            ve.bubbles = 0;
            ve.look(MAU.trong, 0.4);
            B.fizz('washer', 0);
            B.flow(0);
          }
          this.show(B);
          return st.xong ? { done: true, end: true } : { done: false };
        },
        row(B) {
          const bac = this.bacOf(B);
          const tn = tachNuoc(bac);
          return {
            key: `tach_${bac}`,
            bac,
            level: { ...B.level, bacTach: bac },
            cond: `${tn.ten} + H₂SO₄ đặc`,
            exp: 'Giữ màu cam',
            ref: 'Mất màu cam hoàn toàn',
            ratio: tn.alkeneBang,
          };
        },
        read(B) {
          const bac = this.bacOf(B);
          const tn = tachNuoc(bac);
          const T = B.data.nhietDo ?? T_PHONG;
          return {
            label: 'Nhiệt kế hỗn hợp phản ứng tách nước',
            big: fmt(T, 1),
            unit: '°C',
            cells: [
              ['Hỗn hợp đun', `${tn.ten} (bậc ${tn.bacLaMa})`],
              ['Ống Br₂ sục khí', B.data.daDunXong ? 'Mất màu cam hoàn toàn' : B.run ? 'Đang sục khí…' : `Màu cam ${fmt(C_BR2_ONG, 2)} M`],
              ['Alkene sinh ra', B.data.daDunXong ? tn.tenSanPham : '–'],
            ],
          };
        },
      },
    },
  ],
};
