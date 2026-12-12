/* GIÁO ÁN bài CHEM10-10 · Xu hướng bán kính, độ âm điện, tính kim loại – phi kim.
   Một giáo án dùng chung cho cả 2D (flat/labset2d.js) và 3D (kit/labset.js).
   Món chuẩn import từ kit/khuon_ban.js; mọi con số lấy từ model.js; nguồn đối chiếu ghi ở facts.md. */

import {
  KE, SINK, WASH, WASTE, rinse, giaOng, hole,
} from '../../kit/khuon_ban.js';
import {
  DROP_ML, NHIET_PHONG, NHIET_SOI,
  CAP_CHAU_ML, V_CHAU_ML, GIOT_PP_NA, M_NA_G, M_MG_G, TG_NA_S, SPEED_NA, WASTE_NA_ML,
  V_ONG_MG_ML, GIOT_PP_MG, TG_NGAM_MG_S, TG_NGUOI_MG_S, TG_TONG_MG_S, SPEED_MG, PHUT_SANG_GIAY,
  CAO_COC_SOI, FILL_COC_SOI,
  HOOD_OPTS, V_HAL_TH_ML, C_HAL_TH, C_CL2, MUC_GIOT_CL2, GIOT_CL2_MAC_DINH, GIOT_TB_TH,
  V_SH_ML, C_SH, GIOT_CL2_SH, GIOT_TB_SH, WASTE_ONG_ML,
  DS_MUOI_SH, LOI_SAI_SAT_HACH, MAU, HIEN_THI,
  EQ_BUOC_2, EQ_BUOC_3, EQ_BUOC_4, EQ_BUOC_5_SAU_DAT,
  DS_DAY_DO_THI, DS_DAI_LUONG_DO_THI,
  diemDoThi, phanUngChau, phanUngMg, theHalogen, thuSatHach,
  duHaiMucHalogen, xao, seedMoi, seedDauPhien, kiemNhan,
} from './model.js';

export {
  DROP_ML, NHIET_PHONG, NHIET_SOI,
  V_CHAU_ML, GIOT_PP_NA, M_NA_G, M_MG_G, TG_NA_S,
  V_ONG_MG_ML, GIOT_PP_MG, TG_NGAM_MG_S, TG_NGUOI_MG_S, TG_TONG_MG_S, PHUT_SANG_GIAY,
  V_HAL_TH_ML, C_HAL_TH, C_CL2, MUC_GIOT_CL2, GIOT_CL2_MAC_DINH, GIOT_TB_TH,
  V_SH_ML, C_SH, GIOT_CL2_SH, GIOT_TB_SH,
  DS_MUOI_SH, LOI_SAI_SAT_HACH, MAU, HIEN_THI,
  EQ_BUOC_2, EQ_BUOC_3, EQ_BUOC_4, EQ_BUOC_5_SAU_DAT,
  DS_DAY_DO_THI, DS_DAI_LUONG_DO_THI,
  diemDoThi, phanUngChau, phanUngMg, theHalogen, thuSatHach,
  duHaiMucHalogen, xao, seedMoi, seedDauPhien, kiemNhan,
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

const thamGia = (B, id) => !B.solo || B.solo === id;

let SEQ = 0;
const nextSeq = () => ++SEQ;

export const COLS_BANG = {
  buoc2: ['Chậu (2,00 mmol)', 'Hiện tượng ở 25 °C (10 s)', 'Khí H₂ (mL)', 'pH · màu PP'],
  buoc3: ['Ống', 'Điều kiện', 'Phản ứng sau 3 phút', 'pH · màu PP'],
  buoc4: ['Lượng Cl₂', 'Cặp KBr (+ Cl₂ / + H₂O)', 'Cặp KI (+ Cl₂ / + H₂O)', 'Halogen sinh ra'],
  buoc5: ['Ống', 'Sau + Cl₂', 'Sau + Hồ tinh bột', 'Nhãn đã chọn', 'Kết quả'],
};

export const VIEC_HALOGEN = {
  buoc4: ['chonGiot4', 'nhoH2O4', 'nhoCl2_4', 'nhoTb4'],
  buoc5: ['nhoCl2_5', 'nhoTb5', 'nX', 'nY', 'nZ'],
};

const COND_BUOC_2 = 'hai chậu 100 mL H₂O ở 25 °C · cùng 5 giọt Phenolphthalein · cùng 2,00 mmol kim loại (0,046 g Na và 0,0486 g Mg) · chỉ khác kim loại (Na / Mg)';
const COND_BUOC_3 = '3 ống 4,0 mL H₂O + 3 giọt Phenolphthalein · dải Mg sạch 0,0486 g (2,00 mmol) · chỉ khác có Mg hay không và nhiệt độ nước (25 °C so với đun cách thuỷ 100 °C)';
const COND_BUOC_4 = 'tủ hút bật quạt · hai cặp ống 2,0 mL muối 0,10 M (KBr, KI) ở 25 °C · mỗi cặp một ống + Cl₂ 0,05 M và một ống + H₂O (4 hoặc 8 giọt) rồi thêm 2 giọt Hồ tinh bột · mỗi cặp chỉ khác chất thêm';
const COND_BUOC_5 = 'tủ hút bật quạt · 3 ống dung dịch mất nhãn X, Y, Z (mỗi ống 3,0 mL · 0,08 M) ở 25 °C · cùng 6 giọt nước Cl₂ 0,05 M và 3 giọt Hồ tinh bột · chỉ khác ion halide nhóm VIIA trong ống';

const NOTE_NA = 'Na phản ứng rất mãnh liệt với nước, toả nhiều nhiệt và khí H₂ dễ bốc cháy: ngoài thật bảo quản Na trong dầu hoả, chỉ dùng kẹp sắt gắp một mẩu rất nhỏ đã thấm khô dầu, đeo kính và có tấm chắn bảo vệ; dung dịch sau phản ứng đổ vào cốc thải.';
const NOTE_MG = 'Bếp điện và cốc nước sôi 100 °C gây bỏng nhiệt: đeo kính bảo hộ, không chạm tay vào cốc nước sôi, chờ ống nghiệm về giá nguội xuống 25 °C rồi mới thu dọn và đổ dung dịch vào cốc thải.';
const NOTE_HALOGEN = 'Nước Cl₂ giải phóng hơi Cl₂ rất độc, gây kích ứng mắt và đường hô hấp: làm trong tủ hút đang bật quạt, đeo kính và găng tay; dung dịch sau thử đổ vào cốc thải, không đổ xuống bồn rửa.';

export const meta = {
  id: 'h10_xu_huong_chu_ki',
  grade: 'Hoá 10',
  layout: 'full',
  book: {
    code: 'CHEM10-10',
    series: 'Kết nối tri thức',
    chapter: 2,
    chapterTitle: 'Bảng tuần hoàn các nguyên tố hoá học và định luật tuần hoàn',
    lesson: 6,
    lessonTitle: 'Xu hướng biến đổi một số tính chất của nguyên tử các nguyên tố trong một chu kì và trong một nhóm',
    pages: '34–39',
  },
  title: 'Xu hướng biến đổi trong một chu kì và một nhóm',
  equation: '2Na + 2H₂O → 2NaOH + H₂↑ · Mg + 2H₂O → Mg(OH)₂ + H₂↑ · Cl₂ + 2KI → 2KCl + I₂',
  mainQuestion: 'Đi từ trái sang phải trong một chu kì và từ trên xuống dưới trong một nhóm A, bán kính nguyên tử, độ âm điện, tính kim loại và tính phi kim biến đổi theo chiều nào, và các thí nghiệm của Na, Mg với nước cùng nước Cl₂ với muối halide chứng minh quy luật đó ra sao?',
  chain: [
    ['Chu kì 3: Na và Mg', 'tính kim loại giảm từ Na sang Mg'],
    ['Mg ở 25 °C và 100 °C', 'đun nóng Mg mới phản ứng rõ với nước'],
    ['Nhóm VIIA: Cl₂ đẩy Br₂, I₂', 'tính phi kim giảm từ Cl xuống I'],
    ['Đồ thị r, χ và Sát hạch', 'giải thích quy luật, nhận biết 3 muối'],
  ],
  disclaimer: 'Bản dựng thử, chưa có giáo viên duyệt. Thí nghiệm và nội dung theo bài 6 Hoá 10 Kết nối tri thức (lấy qua mô tả của dự án, chưa đối chiếu sách in). Khối lượng kim loại, thể tích dung dịch, nồng độ muối, số giọt thuốc thử và thời gian để nguội rút ngắn trên bàn Mg là số liệu minh hoạ do bài tự đặt. Bán kính nguyên tử trên đồ thị lấy theo thang cộng hoá trị liên kết đơn Pyykkö & Atsumi (pm), độ âm điện theo thang Pauling.',
};

export const steps = [
  {
    short: 'Xem cả phòng',
    bench: null,
    link: [0, 1, 2],
    q: 'Trong phòng thí nghiệm, Na phải ngâm kín trong dầu hoả còn dải Mg đứng ngay kế bên trong chu kì 3 lại để được ngoài không khí. Tính chất các nguyên tố biến đổi theo quy luật nào trong chu kì và trong nhóm?',
    todo: 'Kéo để xoay nhìn quanh phòng, hoặc chạm vào một bàn để tới gần xem dụng cụ trên bàn đó.',
    goal: 'Xoay nhìn quanh phòng, hoặc chạm vào một bàn để tới gần.',
  },
  {
    short: 'Na, Mg với nước',
    bench: 'na',
    link: 0,
    eq: EQ_BUOC_2,
    cond: COND_BUOC_2,
    q: 'Cùng 2,00 mmol kim loại chu kì 3 gặp 100 mL nước cất có Phenolphthalein ở 25 °C, mẩu Na (Z = 11) và dải Mg (Z = 12) phản ứng khác nhau thế nào?',
    todo: 'Nhỏ 5 giọt Phenolphthalein vào hai chậu nước, dùng kẹp gắp dải Mg thả vào chậu Mg, rồi gắp mẩu nhỏ Na thả vào chậu Na và quan sát trong 10 s.',
    goal: 'Thả dải Mg và mẩu Na vào hai chậu nước có Phenolphthalein ở 25 °C và theo dõi 10 s.',
  },
  {
    short: 'Mg với nước',
    bench: 'mg',
    link: 1,
    eq: EQ_BUOC_3,
    cond: COND_BUOC_3,
    q: 'Dải Mg gặp nước cất có Phenolphthalein ở 25 °C và khi đun cách thuỷ trong nước sôi 100 °C cho hiện tượng khác nhau ra sao?',
    todo: 'Nhỏ 3 giọt Phenolphthalein vào 3 ống nước, dùng kẹp gắp dải Mg thả vào 2 ống thử, rồi đun cách thuỷ ống thứ ba trong cốc nước sôi 100 °C và đối chiếu cả 3 ống sau khi nguội.',
    goal: 'Đun cách thuỷ ống Mg trong nước sôi 100 °C rồi để nguội về 25 °C để đối chiếu 3 ống.',
  },
  {
    short: 'Cl₂ với muối halide',
    bench: 'halogen',
    link: 2,
    eq: EQ_BUOC_4,
    cond: COND_BUOC_4,
    q: 'Trong nhóm VIIA, nước Cl₂ (Z = 17) có đẩy được Br₂ và I₂ ra khỏi dung dịch KBr (Z = 35) và KI (Z = 53) không?',
    todo: 'Chọn mức 4 giọt hoặc 8 giọt, nhỏ H₂O vào 2 ống đối chứng, nhỏ nước Cl₂ vào 2 ống thí nghiệm trong tủ hút, rồi nhỏ 2 giọt Hồ tinh bột vào cả 4 ống. Làm đủ cả hai mức 4 giọt và 8 giọt (bấm Làm lại sau lượt đầu để chạy mức còn lại).',
    goal: 'Thử đủ cả hai mức 4 giọt và 8 giọt nước Cl₂ 0,05 M kèm Hồ tinh bột.',
  },
  {
    short: 'Sát hạch',
    bench: 'halogen',
    link: 3,
    eq: '',
    eqSauDat: EQ_BUOC_5_SAU_DAT,
    cond: COND_BUOC_5,
    q: 'Ba ống X, Y, Z chứa ba dung dịch không màu KCl, KBr, KI (3,0 mL · 0,08 M) đã bị xáo nhãn. Dựa vào quy luật nhóm VIIA, ống nào chứa muối nào?',
    todo: 'Nhỏ 6 giọt nước Cl₂ 0,05 M rồi nhỏ 3 giọt Hồ tinh bột vào cả 3 ống X, Y, Z trong tủ hút, quan sát màu và gán nhãn cho đủ cả 3 ống. Sai thì bấm Làm lại để nhận bộ mẫu mới.',
    goal: 'Nhỏ nước Cl₂ 0,05 M và Hồ tinh bột vào 3 ống X, Y, Z rồi gán đúng cả 3 nhãn.',
  },
];

export const MIX = {
  tu: [
    [
      'Bán kính nguyên tử r (pm)',
      'Khoảng cách quy ước từ tâm hạt nhân tới rìa lớp vỏ electron (1 pm = 10⁻¹² m; đồ thị trong bài biểu diễn bán kính cộng hoá trị liên kết đơn theo Pyykkö & Atsumi). Trong một chu kì (Z tăng), r giảm; trong một nhóm A (Z tăng), r tăng.',
    ],
    [
      'Độ âm điện χ (thang Pauling)',
      'Đại lượng đặc trưng cho khả năng hút cặp electron liên kết của một nguyên tử trong phân tử (số không thứ nguyên theo thang Pauling: K = 0,82; Na = 0,93; Mg = 1,31; Cl = 3,16; F = 3,98).',
    ],
    [
      'Tính kim loại và tính phi kim',
      'Tính kim loại là tính dễ nhường electron của nguyên tử (càng dễ nhường thì tính kim loại càng mạnh, như Na mạnh hơn Mg); tính phi kim là tính dễ nhận electron (càng dễ nhận thì tính phi kim càng mạnh, như Cl mạnh hơn Br và I).',
    ],
    [
      'Bảo quản kim loại kiềm',
      'Na (và K ở chu kì 4 nhóm IA, có r lớn hơn và χ nhỏ hơn Na) phản ứng ngay với O₂ và hơi nước trong không khí nên phải ngâm kín trong dầu hoả khan; Mg có r nhỏ hơn, χ lớn hơn và có màng oxide mỏng bền che phủ nên để được dạng dải ngoài không khí khô.',
    ],
  ],
  parts: [
    {
      name: 'Đặt vấn đề',
      sub: 'Quan sát 3 bàn thí nghiệm trong phòng',
      scenes: [{ n: 'Khám phá phòng thí nghiệm', steps: [0] }],
    },
    {
      name: 'Tiến hành thí nghiệm',
      sub: 'Khảo sát chu kì 3 và nhóm VIIA trên 3 bàn độc lập',
      kind: 'rieng',
      chot: 'doc',
      scenes: [
        {
          n: 'Na và Mg tác dụng với nước ở 25 °C',
          sub: 'Hai chậu 100 mL H₂O + 5 giọt Phenolphthalein · cùng 2,00 mmol',
          kq: 'Na hồng đậm, Mg không màu',
          steps: [1],
          cot: ['chauB2', 'htB2', 'h2B2', 'phB2'],
        },
        {
          n: 'Mg với nước ở 25 °C và 100 °C',
          sub: 'Đun cách thuỷ trong nước sôi 100 °C rồi để nguội',
          kq: '100 °C hồng rõ',
          steps: [2],
          cot: ['ongB3', 'dkB3', 'puB3', 'phB3'],
        },
        {
          n: 'Nước Cl₂ đẩy Br₂, I₂ khỏi muối',
          sub: 'Thử 4 giọt và 8 giọt Cl₂ 0,05 M + Hồ tinh bột trong tủ hút',
          kq: 'Br₂ vàng cam, I₂ xanh đen',
          steps: [3],
          cot: ['luongB4', 'capBrB4', 'capIB4', 'halB4'],
        },
      ],
      sum: 'Trên cùng điều kiện 25 °C, Na phản ứng mãnh liệt với nước còn Mg giữ không màu nên tính kim loại Na > Mg trong chu kì 3 (Mg chỉ phản ứng rõ khi đun 100 °C); nước Cl₂ đẩy được Br₂ và I₂ khỏi KBr, KI nên tính phi kim Cl > Br > I trong nhóm VIIA.',
    },
    {
      name: 'Giải thích',
      sub: 'Đồ thị bán kính nguyên tử r và độ âm điện χ theo Z',
      scenes: [
        {
          n: 'Xu hướng biến đổi r và χ theo Z',
          id: 'do-thi-z',
          giai: {
            buoc: 1,
            hinh: 'chart',
            q: 'Đọc đồ thị bán kính nguyên tử r và độ âm điện χ theo Z: vì sao trong một chu kì tính kim loại giảm – tính phi kim tăng, còn trong một nhóm A thì ngược lại?',
            doc: [
              'Trong cùng chu kì 3 (từ Na Z = 11 đến Cl Z = 17), số lớp electron giữ nguyên là 3 nhưng điện tích hạt nhân tăng dần, hút lớp vỏ mạnh hơn làm bán kính nguyên tử co dần (155 pm ở Na xuống 139 pm ở Mg và 99 pm ở Cl) và độ âm điện tăng dần (0,93 ở Na lên 1,31 ở Mg và 3,16 ở Cl). Khả năng nhường electron giảm nên Mg phản ứng với nước yếu hơn hẳn Na; khả năng hút electron tăng nên tính phi kim tăng dần về cuối chu kì.',
              'Trong cùng một nhóm A đi từ trên xuống dưới, số lớp electron tăng lên chiếm ưu thế nên bán kính nguyên tử tăng và độ âm điện giảm: ở nhóm IA (Li 133 pm → Na 155 pm → K 196 pm; χ từ 0,98 → 0,93 → 0,82) tính kim loại mạnh dần (K còn phản ứng với nước mãnh liệt hơn Na nên cũng phải ngâm trong dầu hoả); ở nhóm VIIA (F 64 pm → Cl 99 pm → Br 114 pm → I 133 pm; χ từ 3,98 → 3,16 → 2,96 → 2,66) khả năng nhận electron giảm nên tính phi kim giảm dần, giải thích vì sao Cl₂ đẩy được Br⁻ và I⁻ ra khỏi muối.',
            ],
            luu: 'Bấm các nút phía trên đồ thị để chuyển đổi giữa Chu kì 3, Nhóm IA, Nhóm VIIA và giữa Bán kính r (pm) với Độ âm điện χ; rê chuột trên đường biểu diễn để đọc giá trị từng nguyên tố.',
          },
        },
      ],
      sum: 'Theo chiều tăng Z: trong một chu kì r giảm, χ tăng nên tính kim loại giảm, tính phi kim tăng; trong một nhóm A r tăng, χ giảm nên tính kim loại tăng, tính phi kim giảm.',
    },
    {
      name: 'Vận dụng',
      sub: 'Nhận biết ba dung dịch muối nhóm VIIA mất nhãn',
      scenes: [
        {
          n: 'Ba ống muối nhóm VIIA mất nhãn X, Y, Z',
          sub: 'Nhỏ nước Cl₂ 0,05 M và Hồ tinh bột rồi gán nhãn',
          kq: 'đúng X, Y, Z',
          steps: [4],
          cot: ['ongSH', 'sauCl2SH', 'sauTbSH', 'nhanSH', 'kqSH'],
        },
      ],
      sum: 'Vận dụng thứ tự tính phi kim Cl > Br > I và thuốc thử Hồ tinh bột giúp phân biệt chính xác ba dung dịch KCl, KBr, KI không màu.',
    },
  ],
  tongKet: 'Tính chất của các nguyên tố biến đổi tuần hoàn theo chiều tăng của điện tích hạt nhân Z: đi từ trái sang phải trong một chu kì, bán kính nguyên tử giảm, độ âm điện tăng, tính kim loại giảm (Na > Mg) và tính phi kim tăng; đi từ trên xuống dưới trong một nhóm A, bán kính nguyên tử tăng, độ âm điện giảm, tính kim loại tăng (Li < Na < K) và tính phi kim giảm (F > Cl > Br > I).',
};

const RINSE_NA = rinse(WASTE_NA_ML);
const RINSE_ONG = rinse(WASTE_ONG_ML);

/* Sinh bảng dòng cho bước 2 (hai chậu chExp và chMg) */
export function taoDongBuoc2(solo = null) {
  const na = phanUngChau('Na', 1);
  const ds = [];
  if (!solo || solo === 'chExp') {
    ds.push({
      key: 'chExp',
      solo: solo || null,
      chauB2: `Chậu Na (${fmt(M_NA_G, 3)} g)`,
      htB2: 'Nổi, chạy nhanh, sủi bọt mạnh, tan hết',
      h2B2: `${fmt(na.h2Ml, 1)} mL`,
      phB2: `pH ${fmt(na.pH, 2)} · ${na.mauPp}`,
    });
  }
  if (!solo || solo === 'chMg') {
    ds.push({
      key: 'chMg',
      solo: solo || null,
      chauB2: `Chậu Mg (${fmt(M_MG_G, 4)} g)`,
      htB2: 'Chìm ở đáy, chưa thấy sủi bọt',
      h2B2: '0,0 mL',
      phB2: 'pH < 8,2 · không màu',
    });
  }
  return ds;
}

/* Sinh bảng dòng cho bước 3 (ba ống tW0, tMg25, tMg100) */
export function taoDongBuoc3(solo = null) {
  const dc = phanUngMg('doi_chung');
  const m25 = phanUngMg('25', 1);
  const m100 = phanUngMg('100', 1);
  const ds = [];
  if (!solo || solo === 'tW0') {
    ds.push({
      key: 'tW0',
      solo: solo || null,
      ongB3: 'Đối chứng H₂O',
      dkB3: `${NHIET_PHONG} °C · không có Mg`,
      puB3: 'Không phản ứng, không sủi bọt',
      phB3: `pH ${fmt(dc.pH, 2)} · ${dc.mauPp}`,
    });
  }
  if (!solo || solo === 'tMg25') {
    ds.push({
      key: 'tMg25',
      solo: solo || null,
      ongB3: `Mg · ${NHIET_PHONG} °C`,
      dkB3: `${NHIET_PHONG} °C · ${fmt(M_MG_G, 4)} g Mg`,
      puB3: `Vài bọt H₂ li ti, Mg còn ${fmt(m25.nMgConMmol, 2)} mmol`,
      phB3: `pH ${fmt(m25.pH, 2)} · ${m25.mauPp}`,
    });
  }
  if (!solo || solo === 'tMg100') {
    ds.push({
      key: 'tMg100',
      solo: solo || null,
      ongB3: `Mg · đun ${NHIET_SOI} °C`,
      dkB3: `${NHIET_SOI} °C (3 phút) → nguội ${NHIET_PHONG} °C`,
      puB3: `Sủi ${fmt(m100.h2Ml, 2)} mL H₂, Mg còn ${fmt(m100.nMgConMmol, 2)} mmol`,
      phB3: `pH ${fmt(m100.pH, 2)} · ${m100.mauPp} (sau nguội)`,
    });
  }
  return ds;
}

/* Ghi nhận trạng thái 3 dòng bảng Sát hạch bước 5 (tuyệt đối không lộ công thức muối trước khi đạt) */
function ghiSuKienSH(B) {
  const D = B.data || {};
  const seed = B.opts.seed ?? D.seed ?? seedDauPhien();
  const dapAn = xao(seed);
  const gan = D.gan || { X: null, Y: null, Z: null };
  const trangThaiKq = D.examOk ? 'Đúng' : D.examSai ? 'Chưa đúng' : '—';

  D.suKien = {
    seq: nextSeq(),
    exam: true,
    rows: ['X', 'Y', 'Z'].map((ky) => {
      const tid = 't' + ky;
      const kq = thuSatHach(dapAn[ky]);
      const daCl2 = !!(D.daCl2 && D.daCl2[tid]);
      const daTb = !!(D.daTb && D.daTb[tid]);
      return {
        key: 'sh_' + ky,
        ongSH: 'Ống ' + ky,
        sauCl2SH: daCl2 ? kq.mauSauCl2 : '—',
        sauTbSH: daTb ? kq.mauSauTb : '—',
        nhanSH: gan[ky] || '—',
        kqSH: trangThaiKq,
      };
    }),
  };
}

function apMauOngHalogenB4(B) {
  const giot = B.level.giotCl2 || GIOT_CL2_MAC_DINH;
  const opHal = giot >= 8 ? HIEN_THI.opHal8 : HIEN_THI.opHal4;
  const D = B.data || {};
  const vH2O = V_HAL_TH_ML + giot * DROP_ML;
  const vCuoi = vH2O + GIOT_TB_TH * DROP_ML;

  ['tBr0', 'tI0'].forEach((tid) => {
    const v = B.vessel[tid];
    if (!v) return;
    const ml = D.daTb?.[tid] ? vCuoi : D.daH2O?.[tid] ? vH2O : V_HAL_TH_ML;
    v.mL(ml);
    v.tint(MAU.nuoc, 0);
  });

  if (B.vessel.tBr) {
    const ml = D.daTb?.tBr ? vCuoi : D.daCl2?.tBr ? vH2O : V_HAL_TH_ML;
    B.vessel.tBr.mL(ml);
    if (D.daCl2?.tBr) B.vessel.tBr.look(MAU.br2, opHal);
    else B.vessel.tBr.tint(MAU.nuoc, 0);
  }

  if (B.vessel.tI) {
    const ml = D.daTb?.tI ? vCuoi : D.daCl2?.tI ? vH2O : V_HAL_TH_ML;
    B.vessel.tI.mL(ml);
    if (D.daTb?.tI) B.vessel.tI.look(MAU.i2Tb, HIEN_THI.opXanhDen);
    else if (D.daCl2?.tI) B.vessel.tI.look(MAU.i2, opHal);
    else B.vessel.tI.tint(MAU.nuoc, 0);
  }
}

function apMauOngSatHach(B) {
  const D = B.data || {};
  const seed = B.opts.seed ?? D.seed ?? seedDauPhien();
  const dapAn = xao(seed);
  const vSauCl2 = V_SH_ML + GIOT_CL2_SH * DROP_ML;
  const vCuoi = vSauCl2 + GIOT_TB_SH * DROP_ML;

  ['X', 'Y', 'Z'].forEach((ky) => {
    const tid = 't' + ky;
    const v = B.vessel[tid];
    if (!v) return;
    const kq = thuSatHach(dapAn[ky]);
    if (D.daTb?.[tid]) {
      v.mL(vCuoi);
      const op = kq.hexSauTb === MAU.i2Tb
        ? HIEN_THI.opXanhDen
        : kq.hexSauTb === MAU.cl2Loang
          ? HIEN_THI.opCl2Loang
          : HIEN_THI.opHalSh;
      v.look(kq.hexSauTb, op);
    } else if (D.daCl2?.[tid]) {
      v.mL(vSauCl2);
      const op = kq.hexSauCl2 === MAU.cl2Loang ? HIEN_THI.opCl2Loang : HIEN_THI.opHalSh;
      v.look(kq.hexSauCl2, op);
    } else {
      v.mL(V_SH_ML);
      v.tint(MAU.nuoc, 0);
    }
  });
}

export const lab = {
  glass: 'e',
  mode3d: {
    room: { photo: './assets/env_v3/', top: 0x1b1e21, dim: 0.72 },
    props: [
      { kind: 'stool', at: [-2.4, 5.2], opts: { color: 0x4b5563 } },
      { kind: 'stool', at: [2.4, 4.6], opts: { color: 0x4b5563 } },
      { kind: 'coatstand', at: [-22.0, -17.6], ry: 0.5 },
      { kind: 'trolley', at: [18.6, -17.2], ry: -0.2 },
    ],
    overview: { target: [0, 2.5, -2.5], w: 30.0, h: 21.0, el: 22, az: 0, fov: 40, maxDist: 80, cy: 0.5 },
  },
  benches: [
    /* ---------- Bàn 1 · na: So trực tiếp Na và Mg với nước ở 25 °C (bước 2) ---------- */
    {
      id: 'na',
      name: 'Bàn 1 · Na, Mg với nước (25 °C)',
      short: 'Na, Mg với nước',
      color: MAU.banNa,
      at: [-9.2, -5.8],
      closeup: true,
      closeupHold: HIEN_THI.giuCanCanhS,
      eq: EQ_BUOC_2,
      cond: COND_BUOC_2,
      text: 'Hai chậu thuỷ tinh miệng rộng chứa sẵn 100 mL H₂O cất ở 25 °C. Nhỏ 5 giọt Phenolphthalein vào hai chậu, dùng kẹp gắp dải Mg thả vào chậu Mg và mẩu nhỏ Na thả vào chậu Na để so sánh.',
      note: NOTE_NA,
      view: { target: [0, 1.05, 0.25], w: 8.4, h: 2.9, el: 25, az: -4 },
      items: [
        KE,
        {
          id: 'chMg',
          kind: 'trough',
          at: [-1.0, 0.05],
          opts: { vessel: true, cap: CAP_CHAU_ML },
          tag: 'Chậu Mg · H₂O · 100 mL',
          lop: 'giua',
          tram: 'ref',
        },
        {
          id: 'chExp',
          kind: 'trough',
          at: [1.0, 0.05],
          opts: { vessel: true, cap: CAP_CHAU_ML },
          tag: 'Chậu Na · H₂O · 100 mL',
          lop: 'giua',
          tram: 'exp',
        },
        {
          id: 'pp',
          kind: 'dropper',
          at: [-2.4, -0.85],
          opts: { title: 'PP', name: 'Phenolphthalein', pip: true, clear: true },
          tag: 'Phenolphthalein · chỉ thị',
          lop: 'sau',
          tram: 'thu',
        },
        {
          id: 'dMgNa',
          kind: 'dish',
          at: [-1.4, 1.25],
          opts: { chem: 'Mg', n: 1 },
          tag: 'Mg · 1 dải sạch',
          lop: 'truoc',
        },
        {
          id: 'dNa',
          kind: 'dish',
          at: [-0.6, 1.25],
          opts: { chem: 'Na', n: 1 },
          tag: 'Na · 1 mẩu nhỏ',
          lop: 'truoc',
        },
        {
          id: 'tongs',
          kind: 'tongs',
          at: [0.8, 1.25],
          tag: 'Kẹp gắp',
          lop: 'truoc',
        },
        {
          id: 'timer',
          kind: 'timer',
          at: [0, 1.05],
          tag: 'Đồng hồ',
          say: 'Đồng hồ tự chạy khi gắp mẩu Na thả vào chậu nước.',
          lop: 'truoc',
          tram: ['ref', 'exp'],
        },
        SINK, WASH, WASTE,
      ],
      init(B) {
        B.data = { daPp: {}, daMg: false, daNa: false };
        ['chMg', 'chExp'].forEach((cid) => {
          const v = B.vessel[cid];
          if (!v) return;
          v.setFill(v.fillOf(V_CHAU_ML));
          v.tint(MAU.nuoc, 0);
          v.bubbles = 0;
          v.vatNoi?.(0);
        });
        B.clock(0);
        B.d.chem.show(B);
      },
      steps: [
        {
          id: 'nhoPpNa',
          role: 'prepare',
          verb: 'drip',
          item: 'pp',
          into: ['chMg', 'chExp'],
          n: GIOT_PP_NA,
          dropMl: DROP_ML,
          drop: MAU.giotPp,
          label: 'Nhỏ 5 giọt Phenolphthalein vào hai chậu nước',
          apply(B) {
            const vSau = V_CHAU_ML + GIOT_PP_NA * DROP_ML;
            ['chMg', 'chExp'].forEach((cid) => {
              if (!thamGia(B, cid)) return;
              B.data.daPp[cid] = true;
              const v = B.vessel[cid];
              v.setFill(v.fillOf(vSau));
              v.tint(MAU.nuoc, 0);
            });
            B.d.chem.show(B);
          },
        },
        {
          id: 'thaMgNa',
          role: 'prepare',
          verb: 'drop',
          item: 'dMgNa',
          tool: 'tongs',
          pieces: [['dMgNa', 'chMg']],
          solid: { chem: 'Mg' },
          needs: ['nhoPpNa'],
          label: 'Dùng kẹp gắp dải Mg thả vào chậu Mg',
          apply(B) {
            if (thamGia(B, 'chMg')) B.data.daMg = true;
            B.d.chem.show(B);
          },
        },
        {
          id: 'thaNa',
          role: 'start',
          verb: 'drop',
          item: 'dNa',
          tool: 'tongs',
          pieces: [['dNa', 'chExp']],
          solid: { chem: 'Na' },
          needs: ['thaMgNa'],
          label: 'Dùng kẹp gắp mẩu Na thả vào chậu Na (đồng hồ chạy)',
          apply(B) {
            if (thamGia(B, 'chExp')) B.data.daNa = true;
            B.d.chem.show(B);
          },
        },
      ],
      rinse: RINSE_NA,
      cols: COLS_BANG.buoc2,
      chem: {
        speed: SPEED_NA,
        marks(B) {
          if (!thamGia(B, 'chExp')) return [];
          const na = phanUngChau('Na', 1);
          const duHaiChau = !B.solo && !!(B.data && B.data.daMg);
          return [{
            tag: 'chExp',
            ring: 'chExp',
            at: TG_NA_S * 0.96,
            say: duHaiChau
              ? `Mẩu Na tan hết sau ${fmt(TG_NA_S, 1)} s, giải phóng ${fmt(na.h2Ml, 1)} mL khí H₂ và làm nước hoá hồng đậm (pH = ${fmt(na.pH, 2)}); chậu Mg vẫn không màu.`
              : `Chậu Na: mẩu Na tan hết sau ${fmt(TG_NA_S, 1)} s, giải phóng ${fmt(na.h2Ml, 1)} mL khí H₂ và làm nước hoá hồng đậm (pH = ${fmt(na.pH, 2)}).`,
          }];
        },
        show(B) {
          const fin = !!(B.run && B.run.done);
          const dangChay = !!(B.run && !B.run.done);
          const D = B.data || {};

          if ((fin || dangChay) && thamGia(B, 'chMg')) {
            B.tag('chMg', 'Chậu Mg · 25 °C · không màu');
          } else if (D.daMg) {
            B.tag('chMg', 'Chậu Mg · + dải Mg · không màu');
          } else if (D.daPp?.chMg) {
            B.tag('chMg', 'Chậu Mg · + PP · không màu');
          } else {
            B.tag('chMg', 'Chậu Mg · H₂O · 100 mL');
          }

          if (fin && thamGia(B, 'chExp')) {
            B.tag('chExp', 'Chậu Na · tan hết · hồng đậm');
          } else if (dangChay && thamGia(B, 'chExp')) {
            B.tag('chExp', 'Chậu Na · đang chạy · sủi H₂');
          } else if (D.daPp?.chExp) {
            B.tag('chExp', 'Chậu Na · + PP · không màu');
          } else {
            B.tag('chExp', 'Chậu Na · H₂O · 100 mL');
          }
        },
        frame(B, t) {
          const tCur = Math.min(t, TG_NA_S);
          const k = clamp(tCur / TG_NA_S);
          const fin = t >= TG_NA_S;

          if (thamGia(B, 'chExp') && B.vessel.chExp) {
            B.vessel.chExp.vatNoi?.(fin ? 0 : Math.max(0, 1 - k), MAU.hatNa);
            B.vessel.chExp.bubbles = fin ? 0 : HIEN_THI.botNaMax * (1 - 0.55 * k);
            B.vessel.chExp.tint(MAU.ppDam, sm(k), { opacity: HIEN_THI.opPpDam });
          }
          if (thamGia(B, 'chMg') && B.vessel.chMg) {
            B.vessel.chMg.bubbles = 0;
            B.vessel.chMg.tint(MAU.nuoc, 0);
          }

          setT(B, tCur, fin);
          this.show(B);
          return { done: fin };
        },
        row(B) {
          const items = taoDongBuoc2(B.solo || null);
          return {
            key: B.solo ? `na_${B.solo}` : 'na_25',
            solo: B.solo || null,
            items,
            ...items[0],
          };
        },
        read(B) {
          const tCur = B.run ? Math.min(B.run.t, TG_NA_S) : 0;
          const k = B.run ? clamp(tCur / TG_NA_S) : 0;
          const fin = !!(B.run && B.run.done);
          const na = phanUngChau('Na', k);
          const D = B.data || {};
          const ttNa = !thamGia(B, 'chExp')
            ? 'chờ thả'
            : fin
              ? `tan hết · pH ${fmt(na.pH, 2)}`
              : B.run
                ? 'đang chạy · sủi H₂'
                : 'chờ thả';
          const ttMg = D.daMg ? 'không màu (pH < 8,2)' : 'chờ thả';
          return {
            label: 'Đồng hồ theo dõi ở 25 °C',
            big: fmt(tCur, 1),
            unit: 's',
            cells: [
              ['Chậu Na (2,00 mmol)', ttNa],
              ['Chậu Mg (2,00 mmol)', ttMg],
              ['Khí H₂ (chậu Na)', `${fmt(B.run && thamGia(B, 'chExp') ? na.h2Ml : 0, 1)} mL`],
            ],
          };
        },
      },
    },

    /* ---------- Bàn 2 · mg: Dải Mg với nước ở 25 °C và đun cách thuỷ 100 °C (bước 3) ---------- */
    {
      id: 'mg',
      name: 'Bàn 2 · Mg với nước (25 °C và 100 °C)',
      short: 'Mg với nước',
      color: MAU.banMg,
      at: [0, -6.2],
      closeup: true,
      closeupHold: HIEN_THI.giuCanCanhS,
      eq: EQ_BUOC_3,
      cond: COND_BUOC_3,
      text: 'Ba ống chứa sẵn 4,0 mL H₂O cất trên giá cạnh cốc nước sôi 100 °C trên bếp điện. Nhỏ Phenolphthalein vào 3 ống, thả dải Mg vào 2 ống thử rồi đun cách thuỷ ống thứ ba trong 3,0 phút và để nguội về 25 °C.',
      note: NOTE_MG,
      view: { target: [0, 1.05, 0.25], w: 8.4, h: 2.9, el: 25, az: 0 },
      items: [
        KE,
        {
          id: 'plate',
          kind: 'hotplate',
          at: [-0.9, 0.05],
          tag: 'Bếp điện · 100 °C',
          lop: 'giua',
          tram: 'bep',
        },
        {
          id: 'bath',
          kind: 'beaker',
          at: [-0.9, 0.385, 0.05],
          opts: { h: CAO_COC_SOI, fill: FILL_COC_SOI, khoi: true },
          tag: 'H₂O sôi · 100 °C',
          lop: 'giua',
          tram: 'bep',
        },
        giaOng('ong', 0.6),
        {
          id: 'tW0',
          kind: 'tube',
          at: hole(0.6, 0),
          tag: 'Đối chứng · 25 °C · 4,0 mL',
          lop: 'giua',
          tram: 'ong',
        },
        {
          id: 'tMg25',
          kind: 'tube',
          at: hole(0.6, 2),
          tag: 'Mg · 25 °C · 4,0 mL',
          lop: 'giua',
          tram: 'ong',
        },
        {
          id: 'tMg100',
          kind: 'tube',
          at: hole(0.6, 4),
          tag: 'Mg · sẽ đun · 4,0 mL',
          lop: 'giua',
          tram: 'ong',
        },
        {
          id: 'pp',
          kind: 'dropper',
          at: [-2.4, -0.85],
          opts: { title: 'PP', name: 'Phenolphthalein', pip: true, clear: true },
          tag: 'Phenolphthalein · chỉ thị',
          lop: 'sau',
          tram: 'thu',
        },
        {
          id: 'dMg',
          kind: 'dish',
          at: [-1.2, 1.25],
          opts: { chem: 'Mg', n: 2 },
          tag: 'Mg · 2 dải sạch',
          lop: 'truoc',
        },
        {
          id: 'tongs',
          kind: 'tongs',
          at: [-0.4, 1.25],
          tag: 'Kẹp gắp',
          lop: 'truoc',
        },
        {
          id: 'timer',
          kind: 'timer',
          at: [0.6, 1.05],
          tag: 'Đồng hồ',
          say: 'Đồng hồ đếm 3,0 phút đun cách thuỷ ở 100 °C và 1,0 phút để nguội rút ngắn.',
          lop: 'truoc',
          tram: 'ong',
        },
        SINK, WASH, WASTE,
      ],
      init(B) {
        B.data = { daPp: {}, daMg: {}, daVeGia: false };
        B.temp('plate', NHIET_SOI);
        B.fizz('bath', HIEN_THI.hoiCocSoi);
        ['tW0', 'tMg25', 'tMg100'].forEach((tid) => {
          const v = B.vessel[tid];
          if (!v) return;
          v.mL(V_ONG_MG_ML);
          v.tint(MAU.nuoc, 0);
          v.bubbles = 0;
          v.ppt?.(0);
        });
        B.clock(0);
        B.d.chem.show(B);
      },
      steps: [
        {
          id: 'nhoPpMg',
          role: 'prepare',
          verb: 'drip',
          item: 'pp',
          into: ['tW0', 'tMg25', 'tMg100'],
          n: GIOT_PP_MG,
          dropMl: DROP_ML,
          drop: MAU.giotPp,
          label: 'Nhỏ 3 giọt Phenolphthalein vào cả 3 ống nước',
          apply(B) {
            const vSau = V_ONG_MG_ML + GIOT_PP_MG * DROP_ML;
            ['tW0', 'tMg25', 'tMg100'].forEach((tid) => {
              if (!thamGia(B, tid)) return;
              B.data.daPp[tid] = true;
              B.vessel[tid].mL(vSau);
              B.vessel[tid].tint(MAU.nuoc, 0);
            });
            B.d.chem.show(B);
          },
        },
        {
          id: 'thaMg',
          role: 'prepare',
          verb: 'drop',
          item: 'dMg',
          tool: 'tongs',
          pieces: [['dMg', 'tMg25'], ['dMg', 'tMg100']],
          solid: { chem: 'Mg' },
          needs: ['nhoPpMg'],
          label: 'Dùng kẹp gắp dải Mg thả vào hai ống thử',
          apply(B) {
            ['tMg25', 'tMg100'].forEach((tid) => {
              if (thamGia(B, tid)) B.data.daMg[tid] = true;
            });
            B.d.chem.show(B);
          },
        },
        {
          id: 'ngamMg',
          role: 'start',
          verb: 'dip',
          item: 'bath',
          vessels: ['tMg100'],
          items: ['plate', 'timer', 'tMg100'],
          needs: ['thaMg'],
          label: 'Đun cách thuỷ ống Mg trong nước sôi 100 °C rồi để nguội',
          guard(B) {
            if (B.solo && B.solo !== 'tMg100') return 'Chỉ ống Mg thứ ba được ngâm vào cốc nước sôi 100 °C.';
            return null;
          },
        },
      ],
      rinse: RINSE_ONG,
      cols: COLS_BANG.buoc3,
      chem: {
        speed: SPEED_MG,
        marks(B) {
          if (!thamGia(B, 'tMg100')) return [];
          const m25 = phanUngMg('25', 1);
          const m100 = phanUngMg('100', 1);
          const duBaOng = !B.solo && !!(B.data && B.data.daMg?.tMg25 && B.data.daPp?.tW0);
          return [{
            tag: 'tMg100',
            ring: 'tMg100',
            at: TG_TONG_MG_S * 0.98,
            say: duBaOng
              ? `Sau 3,0 phút đun 100 °C và để nguội về 25 °C: ống đun nóng hoá hồng rõ (pH = ${fmt(m100.pH, 2)}), ống Mg 25 °C chỉ thoáng hồng rất nhạt (pH = ${fmt(m25.pH, 2)}), ống đối chứng không màu.`
              : `Sau 3,0 phút đun 100 °C và để nguội về 25 °C: ống Mg đun nóng sủi bọt H₂ và hoá hồng rõ (pH = ${fmt(m100.pH, 2)}).`,
          }];
        },
        show(B) {
          const fin = !!(B.run && B.run.done);
          const dangChay = !!(B.run && !B.run.done);
          const tCur = B.run ? B.run.t : 0;
          const dangNguoi = dangChay && tCur >= TG_NGAM_MG_S;
          const D = B.data || {};

          if ((fin || dangChay) && thamGia(B, 'tW0')) {
            B.tag('tW0', 'Đối chứng · 25 °C · không màu');
          } else if (D.daPp?.tW0) {
            B.tag('tW0', 'Đối chứng · + PP · không màu');
          } else {
            B.tag('tW0', 'Đối chứng · 25 °C · 4,0 mL');
          }

          if ((fin || dangChay) && thamGia(B, 'tMg25')) {
            B.tag('tMg25', 'Mg · 25 °C · hồng rất nhạt');
          } else if (D.daMg?.tMg25) {
            B.tag('tMg25', 'Mg · 25 °C · đã thả Mg');
          } else if (D.daPp?.tMg25) {
            B.tag('tMg25', 'Mg · 25 °C · + PP');
          } else {
            B.tag('tMg25', 'Mg · 25 °C · 4,0 mL');
          }

          if (fin && thamGia(B, 'tMg100')) {
            B.tag('tMg100', 'Mg · sau khi nguội · hồng rõ');
          } else if (dangNguoi && thamGia(B, 'tMg100')) {
            B.tag('tMg100', 'Mg · đang nguội · hồng rõ');
          } else if (dangChay && thamGia(B, 'tMg100')) {
            B.tag('tMg100', 'Mg · đun 100 °C · sủi H₂');
          } else if (D.daMg?.tMg100) {
            B.tag('tMg100', 'Mg · sẽ đun · đã thả Mg');
          } else if (D.daPp?.tMg100) {
            B.tag('tMg100', 'Mg · sẽ đun · + PP');
          } else {
            B.tag('tMg100', 'Mg · sẽ đun · 4,0 mL');
          }
        },
        frame(B, t) {
          const tCur = Math.min(t, TG_TONG_MG_S);
          const fin = t >= TG_TONG_MG_S;
          const kNgam = clamp(tCur / TG_NGAM_MG_S);

          if (tCur >= TG_NGAM_MG_S && B.data && !B.data.daVeGia) {
            B.data.daVeGia = true;
            B.dipped = null;
            B.home('tMg100');
          }

          if (thamGia(B, 'tW0') && B.vessel.tW0) {
            B.vessel.tW0.bubbles = 0;
            B.vessel.tW0.tint(MAU.nuoc, 0);
          }

          if (thamGia(B, 'tMg25') && B.vessel.tMg25) {
            B.vessel.tMg25.bubbles = fin ? 0 : HIEN_THI.botMg25;
            B.vessel.tMg25.tint(MAU.ppNhat, sm(kNgam), { opacity: HIEN_THI.opPpNhat });
          }

          if (thamGia(B, 'tMg100') && B.vessel.tMg100) {
            const kNguoi = tCur >= TG_NGAM_MG_S ? clamp((tCur - TG_NGAM_MG_S) / TG_NGUOI_MG_S) : 0;
            B.vessel.tMg100.bubbles = fin
              ? 0
              : tCur < TG_NGAM_MG_S
                ? HIEN_THI.botMg100
                : HIEN_THI.botMg100 * 0.25 * (1 - kNguoi);
            B.vessel.tMg100.tint(MAU.ppDam, sm(kNgam), { opacity: HIEN_THI.opPpDam });
          }

          B.fizz('bath', HIEN_THI.hoiCocSoi);
          setT(B, tCur, fin);
          this.show(B);
          return { done: fin };
        },
        row(B) {
          const items = taoDongBuoc3(B.solo || null);
          return {
            key: B.solo ? `mg_${B.solo}` : 'mg_so_nhiet',
            solo: B.solo || null,
            items,
            ...items[0],
          };
        },
        read(B) {
          const tCur = B.run ? Math.min(B.run.t, TG_TONG_MG_S) : 0;
          const fin = !!(B.run && B.run.done);
          const dangNguoi = !!(B.run && !fin && tCur >= TG_NGAM_MG_S);
          const D = B.data || {};
          const m25 = phanUngMg('25', 1);
          const m100 = phanUngMg('100', 1);
          return {
            label: 'Đồng hồ đun cách thuỷ và để nguội',
            big: fmt(tCur / PHUT_SANG_GIAY, 1),
            unit: 'phút',
            cells: [
              ['Mg · 25 °C', B.run && D.daMg?.tMg25 ? `ít bọt · pH ${fmt(m25.pH, 2)}` : D.daMg?.tMg25 ? 'đã thả Mg' : 'chưa thả'],
              ['Mg · đun 100 °C', !thamGia(B, 'tMg100') ? 'chưa đun' : fin ? `pH ${fmt(m100.pH, 2)} (đọc sau khi nguội)` : dangNguoi ? 'đang nguội về 25 °C…' : B.run ? 'đang đun 100 °C…' : 'chưa đun'],
              ['Đối chứng H₂O', 'pH 7,00 · không màu'],
            ],
          };
        },
      },
    },

    /* ---------- Bàn 3 · halogen: Nước Cl₂ với muối halide trong tủ hút (bước 4 & bước 5 Sát hạch) ---------- */
    {
      id: 'halogen',
      name: 'Bàn 3 · Nước Cl₂ và muối halide (tủ hút)',
      short: 'Cl₂ và halide',
      color: MAU.banHalogen,
      at: [9.2, -5.8],
      ref: { giotCl2: GIOT_CL2_MAC_DINH },
      closeup: true,
      closeupHold: HIEN_THI.giuCanCanhS,
      eq: EQ_BUOC_4,
      cond: (B) => (B.opts && B.opts.exam ? COND_BUOC_5 : COND_BUOC_4),
      text: 'Giá ống nghiệm đặt trong tủ hút đang bật quạt. Bước 4 nhỏ nước Cl₂ 0,05 M (so với H₂O đối chứng) rồi Hồ tinh bột vào cặp ống KBr và KI; bước 5 nhận biết 3 ống KCl, KBr, KI mất nhãn X, Y, Z.',
      note: NOTE_HALOGEN,
      view: { target: [0, 1.05, 0.25], w: 8.4, h: 2.9, el: 25, az: 4 },
      items: [
        KE,
        {
          id: 'hood',
          kind: 'hood',
          at: [0, -0.55],
          opts: HOOD_OPTS,
          tag: 'Tủ hút · quạt bật',
          lop: 'sau',
        },
        giaOng('ong'),
        {
          id: 'tBr0',
          kind: 'tube',
          at: hole(0, 0),
          tag: 'KBr · đối chứng · 2,0 mL',
          lop: 'giua',
          tram: 'ong',
          show: (B) => !(B.opts && B.opts.exam),
        },
        {
          id: 'tBr',
          kind: 'tube',
          at: hole(0, 1),
          tag: 'KBr · thử Cl₂ · 2,0 mL',
          lop: 'giua',
          tram: 'ong',
          show: (B) => !(B.opts && B.opts.exam),
        },
        {
          id: 'tI0',
          kind: 'tube',
          at: hole(0, 3),
          tag: 'KI · đối chứng · 2,0 mL',
          lop: 'giua',
          tram: 'ong',
          show: (B) => !(B.opts && B.opts.exam),
        },
        {
          id: 'tI',
          kind: 'tube',
          at: hole(0, 4),
          tag: 'KI · thử Cl₂ · 2,0 mL',
          lop: 'giua',
          tram: 'ong',
          show: (B) => !(B.opts && B.opts.exam),
        },
        {
          id: 'tX',
          kind: 'tube',
          at: hole(0, 0),
          tag: 'Ống X · mẫu ẩn · 3,0 mL',
          lop: 'giua',
          tram: 'ong',
          show: (B) => !!(B.opts && B.opts.exam),
        },
        {
          id: 'tY',
          kind: 'tube',
          at: hole(0, 2),
          tag: 'Ống Y · mẫu ẩn · 3,0 mL',
          lop: 'giua',
          tram: 'ong',
          show: (B) => !!(B.opts && B.opts.exam),
        },
        {
          id: 'tZ',
          kind: 'tube',
          at: hole(0, 4),
          tag: 'Ống Z · mẫu ẩn · 3,0 mL',
          lop: 'giua',
          tram: 'ong',
          show: (B) => !!(B.opts && B.opts.exam),
        },
        {
          id: 'dH2O',
          kind: 'dropper',
          at: [-3.0, -0.85],
          opts: { title: 'H₂O', sub: 'cất', name: 'Distilled water', pip: true, clear: true },
          tag: 'H₂O · đối chứng',
          lop: 'sau',
          tram: 'thu',
          show: (B) => !(B.opts && B.opts.exam),
        },
        {
          id: 'cl2',
          kind: 'dropper',
          at: [-2.1, -0.85],
          opts: { title: 'Cl₂', sub: '0,05 M', name: 'Chlorine water', pip: true, clear: true, content: 0xdfeca8 },
          tag: 'Cl₂ · 0,05 M',
          lop: 'sau',
          tram: 'thu',
        },
        {
          id: 'tb',
          kind: 'dropper',
          at: [-1.2, -0.85],
          opts: { title: 'Hồ TB', name: 'Starch indicator', pip: true, clear: true },
          tag: 'Hồ tinh bột · chỉ thị',
          lop: 'sau',
          tram: 'thu',
        },
        SINK, WASH, WASTE,
      ],
      init(B) {
        B.switch('hood', true);
        B.tag('hood', 'Tủ hút · quạt bật');
        if (B.opts && B.opts.exam) {
          const seed = B.opts.seed ?? seedDauPhien();
          B.opts.seed = seed;
          B.data = {
            exam: true,
            seed,
            daCl2: {},
            daTb: {},
            gan: { X: null, Y: null, Z: null },
            khoa: false,
            examOk: false,
            examSai: false,
            suKien: null,
          };
          ['tX', 'tY', 'tZ'].forEach((tid) => {
            const v = B.vessel[tid];
            if (!v) return;
            v.mL(V_SH_ML);
            v.tint(MAU.nuoc, 0);
            v.bubbles = 0;
            v.ppt?.(0);
          });
          ['tBr0', 'tBr', 'tI0', 'tI'].forEach((tid) => {
            if (!B.vessel[tid]) return;
            B.vessel[tid].setFill(0);
            B.vessel[tid].tint(MAU.nuoc, 0);
          });
          B.d.chem.show(B);
          return;
        }

        B.level.giotCl2 = GIOT_CL2_MAC_DINH;
        B.data = {
          exam: false,
          daH2O: {},
          daCl2: {},
          daTb: {},
          suKien: null,
        };
        ['tBr0', 'tBr', 'tI0', 'tI'].forEach((tid) => {
          const v = B.vessel[tid];
          if (!v) return;
          v.mL(V_HAL_TH_ML);
          v.tint(MAU.nuoc, 0);
          v.bubbles = 0;
          v.ppt?.(0);
        });
        ['tX', 'tY', 'tZ'].forEach((tid) => {
          if (!B.vessel[tid]) return;
          B.vessel[tid].setFill(0);
          B.vessel[tid].tint(MAU.nuoc, 0);
        });
        B.d.chem.show(B);
      },
      steps: [
        /* --- Việc của bước 4: Nước Cl₂ với KBr, KI và đối chứng H₂O --- */
        {
          id: 'chonGiot4',
          role: 'choose',
          var: 'giotCl2',
          verb: 'none',
          optional: true,
          repeat: true,
          until: 'nhoH2O4',
          due: (B) => !B.st.chonGiot4 && !B.st.nhoH2O4,
          label: 'Chọn số giọt nước Cl₂ 0,05 M',
          options: MUC_GIOT_CL2.map((g) => ({
            v: g,
            label: `${g} giọt`,
            off: (B) => !!(B.st.nhoH2O4 || B.st.nhoCl2_4 || B.run),
          })),
          guard(B) {
            if (B.st.nhoH2O4 || B.st.nhoCl2_4 || B.run) {
              return 'Đã bắt đầu nhỏ vào ống. Bấm Làm lại để rửa ống trước khi đổi số giọt.';
            }
            return null;
          },
          apply(B) {
            B.d.chem.show(B);
          },
        },
        {
          id: 'nhoH2O4',
          role: 'prepare',
          verb: 'drip',
          item: 'dH2O',
          into: ['tBr0', 'tI0'],
          count: (B) => B.level.giotCl2 || GIOT_CL2_MAC_DINH,
          dropMl: DROP_ML,
          drop: MAU.nuoc,
          label: 'Nhỏ cùng số giọt H₂O vào 2 ống đối chứng',
          apply(B) {
            ['tBr0', 'tI0'].forEach((tid) => {
              if (thamGia(B, tid)) B.data.daH2O[tid] = true;
            });
            apMauOngHalogenB4(B);
            B.d.chem.show(B);
          },
        },
        {
          id: 'nhoCl2_4',
          role: 'prepare',
          verb: 'drip',
          item: 'cl2',
          into: ['tBr', 'tI'],
          count: (B) => B.level.giotCl2 || GIOT_CL2_MAC_DINH,
          dropMl: DROP_ML,
          drop: MAU.cl2Lo,
          needs: ['nhoH2O4'],
          label: 'Nhỏ nước Cl₂ 0,05 M vào 2 ống thí nghiệm',
          during(B, _o, k) {
            const giot = B.level.giotCl2 || GIOT_CL2_MAC_DINH;
            const opHal = giot >= 8 ? HIEN_THI.opHal8 : HIEN_THI.opHal4;
            const f0 = B.vessel.tBr.fillOf(V_HAL_TH_ML);
            if (thamGia(B, 'tBr') && B.vessel.tBr.fill > f0 + 1e-4) {
              B.vessel.tBr.tint(MAU.br2, clamp(k * 1.4), { opacity: opHal });
            }
            if (thamGia(B, 'tI') && B.vessel.tI.fill > f0 + 1e-4) {
              B.vessel.tI.tint(MAU.i2, clamp((k - 0.35) * 1.6), { opacity: opHal });
            }
          },
          apply(B) {
            ['tBr', 'tI'].forEach((tid) => {
              if (thamGia(B, tid)) B.data.daCl2[tid] = true;
            });
            apMauOngHalogenB4(B);
            B.d.chem.show(B);
          },
        },
        {
          id: 'nhoTb4',
          role: 'start',
          verb: 'drip',
          item: 'tb',
          into: ['tBr0', 'tBr', 'tI0', 'tI'],
          n: GIOT_TB_TH,
          dropMl: DROP_ML,
          drop: MAU.giotPp,
          needs: ['nhoCl2_4'],
          label: 'Nhỏ 2 giọt Hồ tinh bột vào cả 4 ống',
          during(B) {
            const giot = B.level.giotCl2 || GIOT_CL2_MAC_DINH;
            const fSauCl2 = B.vessel.tI.fillOf(V_HAL_TH_ML + giot * DROP_ML);
            if (thamGia(B, 'tI') && B.vessel.tI.fill > fSauCl2 + 1e-4) {
              B.vessel.tI.look(MAU.i2Tb, HIEN_THI.opXanhDen);
            }
          },
          apply(B) {
            ['tBr0', 'tBr', 'tI0', 'tI'].forEach((tid) => {
              if (thamGia(B, tid)) B.data.daTb[tid] = true;
            });
            apMauOngHalogenB4(B);
            B.d.chem.show(B);
          },
        },

        /* --- Việc của bước 5: Sát hạch 3 ống muối nhóm VIIA mất nhãn X, Y, Z --- */
        {
          id: 'nhoCl2_5',
          role: 'prepare',
          off: true,
          verb: 'drip',
          item: 'cl2',
          into: ['tX', 'tY', 'tZ'],
          n: GIOT_CL2_SH,
          dropMl: DROP_ML,
          drop: MAU.cl2Lo,
          label: 'Nhỏ 6 giọt nước Cl₂ 0,05 M vào 3 ống X, Y, Z',
          during(B) {
            const seed = B.opts.seed ?? B.data.seed;
            const dapAn = xao(seed);
            const f0 = B.vessel.tX.fillOf(V_SH_ML);
            ['X', 'Y', 'Z'].forEach((ky) => {
              const tid = 't' + ky;
              const v = B.vessel[tid];
              if (!thamGia(B, tid) || v.fill <= f0 + 1e-4) return;
              const kq = thuSatHach(dapAn[ky]);
              const op = kq.hexSauCl2 === MAU.cl2Loang ? HIEN_THI.opCl2Loang : HIEN_THI.opHalSh;
              v.look(kq.hexSauCl2, op);
            });
          },
          apply(B) {
            ['tX', 'tY', 'tZ'].forEach((tid) => {
              if (thamGia(B, tid)) B.data.daCl2[tid] = true;
            });
            apMauOngSatHach(B);
            ghiSuKienSH(B);
            B.d.chem.show(B);
          },
        },
        {
          id: 'nhoTb5',
          role: 'prepare',
          off: true,
          verb: 'drip',
          item: 'tb',
          into: ['tX', 'tY', 'tZ'],
          n: GIOT_TB_SH,
          dropMl: DROP_ML,
          drop: MAU.giotPp,
          needs: ['nhoCl2_5'],
          label: 'Nhỏ 3 giọt Hồ tinh bột vào 3 ống X, Y, Z',
          during(B) {
            const seed = B.opts.seed ?? B.data.seed;
            const dapAn = xao(seed);
            const fSauCl2 = B.vessel.tX.fillOf(V_SH_ML + GIOT_CL2_SH * DROP_ML);
            ['X', 'Y', 'Z'].forEach((ky) => {
              const tid = 't' + ky;
              const v = B.vessel[tid];
              if (!thamGia(B, tid) || v.fill <= fSauCl2 + 1e-4) return;
              const kq = thuSatHach(dapAn[ky]);
              const op = kq.hexSauTb === MAU.i2Tb
                ? HIEN_THI.opXanhDen
                : kq.hexSauTb === MAU.cl2Loang
                  ? HIEN_THI.opCl2Loang
                  : HIEN_THI.opHalSh;
              v.look(kq.hexSauTb, op);
            });
          },
          apply(B) {
            ['tX', 'tY', 'tZ'].forEach((tid) => {
              if (thamGia(B, tid)) B.data.daTb[tid] = true;
            });
            apMauOngSatHach(B);
            ghiSuKienSH(B);
            B.d.chem.show(B);
          },
        },
        ...['X', 'Y', 'Z'].map((ky) => ({
          id: 'n' + ky,
          role: 'choose',
          group: 'nhan',
          off: true,
          optional: true,
          free: true,
          repeat: true,
          var: 'n' + ky,
          verb: 'none',
          needs: ['nhoTb5'],
          due: (B) => !!B.st.nhoTb5 && !B.st['n' + ky] && !(B.data && (B.data.khoa || B.data.examOk)),
          label: `Gán nhãn ống ${ky}`,
          options: DS_MUOI_SH.map((m) => ({
            v: m,
            label: m,
            off: (B) => !!(B.data && (B.data.khoa || B.data.examOk)),
          })),
          guard(B, opt) {
            if (!B.st.nhoTb5) return 'Hãy nhỏ nước Cl₂ và Hồ tinh bột vào 3 ống trước khi gán nhãn.';
            if (B.data && B.data.khoa) return LOI_SAI_SAT_HACH;
            if (B.data && B.data.examOk) return 'Lượt này đã đạt. Bấm Làm lại nếu muốn thử đề mới.';
            const khac = ['X', 'Y', 'Z'].filter((k) => k !== ky);
            const trung = opt && khac.find((k) => B.st['n' + k] && B.level['n' + k] === opt.v);
            if (trung) return `Nhãn ${opt.label} đã gán cho ống ${trung}. Mỗi nhãn chỉ gán cho một ống.`;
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
            const seed = B.opts.seed ?? B.data.seed;
            const kq = kiemNhan(B.data.gan, seed);
            if (kq.dat) {
              B.data.examOk = true;
              B.data.examSai = false;
              B.data.khoa = false;
              ghiSuKienSH(B);
              B.d.chem.show(B);
              B.say('Chính xác! Bạn đã nhận biết đúng cả ba ống X, Y và Z.');
            } else {
              B.data.examOk = false;
              B.data.examSai = true;
              B.data.khoa = true;
              ghiSuKienSH(B);
              B.d.chem.show(B);
              B.say(LOI_SAI_SAT_HACH);
            }
          },
        })),
      ],
      rinse: RINSE_ONG,
      cols: COLS_BANG.buoc4,
      chem: {
        speed: 1,
        marks(B) {
          if (B.opts && B.opts.exam) return [];
          const giot = B.level.giotCl2 || GIOT_CL2_MAC_DINH;
          const br = theHalogen('KBr', giot);
          const iod = theHalogen('KI', giot);
          const D = B.data || {};
          if (B.solo) {
            const phan = [];
            let dich = B.solo;
            if (D.daCl2?.tBr) {
              phan.push(`ống KBr giữ vàng cam (${fmt(br.x2Mg, 2)} mg Br₂)`);
              dich = 'tBr';
            }
            if (D.daCl2?.tI) {
              phan.push(`ống KI chuyển xanh đen với Hồ tinh bột (${fmt(iod.x2Mg, 2)} mg I₂)`);
              dich = 'tI';
            }
            if (D.daH2O?.tBr0 || D.daH2O?.tI0) {
              phan.push('ống đối chứng thêm H₂O giữ không màu');
            }
            if (!phan.length) return [];
            return [{
              tag: dich,
              ring: dich,
              at: HIEN_THI.thoiGianGiuTbS * 0.9,
              say: `Mức ${giot} giọt: ${phan.join('; ')}.`,
            }];
          }
          return [{
            tag: 'tI',
            ring: 'tI',
            at: HIEN_THI.thoiGianGiuTbS * 0.9,
            say: `Mức ${giot} giọt Cl₂ 0,05 M: ống KBr giữ vàng cam (${fmt(br.x2Mg, 2)} mg Br₂), ống KI chuyển xanh đen với Hồ tinh bột (${fmt(iod.x2Mg, 2)} mg I₂), 2 ống đối chứng không màu.`,
          }];
        },
        show(B) {
          B.tag('hood', 'Tủ hút · quạt bật');
          const D = B.data || {};
          if (B.opts && B.opts.exam) {
            const seed = B.opts.seed ?? D.seed ?? seedDauPhien();
            const dapAn = xao(seed);
            ['X', 'Y', 'Z'].forEach((ky) => {
              const tid = 't' + ky;
              const kq = thuSatHach(dapAn[ky]);
              if (D.examOk) {
                B.tag(tid, `Ống ${ky} · ${dapAn[ky]} · ${kq.mauSauTb}`);
              } else if (D.daTb?.[tid]) {
                B.tag(tid, `Ống ${ky} · + hồ TB · ${kq.mauSauTb}`);
              } else if (D.daCl2?.[tid]) {
                B.tag(tid, `Ống ${ky} · + Cl₂ · ${kq.mauSauCl2}`);
              } else {
                B.tag(tid, `Ống ${ky} · mẫu ẩn · 3,0 mL`);
              }
            });
            return;
          }

          B.tag('tBr0', D.daH2O?.tBr0 ? 'KBr · + H₂O · không màu' : 'KBr · đối chứng · 2,0 mL');
          B.tag('tI0', D.daH2O?.tI0 ? 'KI · + H₂O · không màu' : 'KI · đối chứng · 2,0 mL');
          B.tag('tBr', D.daTb?.tBr
            ? 'KBr · + hồ TB · vàng cam'
            : D.daCl2?.tBr
              ? 'KBr · + Cl₂ · vàng cam'
              : 'KBr · thử Cl₂ · 2,0 mL');
          B.tag('tI', D.daTb?.tI
            ? 'KI · + hồ TB · xanh đen'
            : D.daCl2?.tI
              ? 'KI · + Cl₂ · đỏ nâu'
              : 'KI · thử Cl₂ · 2,0 mL');
        },
        frame(B, t) {
          apMauOngHalogenB4(B);
          this.show(B);
          return { done: t >= HIEN_THI.thoiGianGiuTbS };
        },
        row(B) {
          const giot = B.level.giotCl2 || GIOT_CL2_MAC_DINH;
          const br = theHalogen('KBr', giot);
          const iod = theHalogen('KI', giot);
          const D = B.data || {};
          if (B.solo) {
            const halPhan = [];
            if (D.daCl2?.tBr) halPhan.push(`${fmt(br.x2Mg, 2)} mg Br₂`);
            if (D.daCl2?.tI) halPhan.push(`${fmt(iod.x2Mg, 2)} mg I₂`);
            return {
              key: `cl2_${giot}_${B.solo}`,
              giotCl2: giot,
              solo: B.solo,
              level: { giotCl2: giot },
              luongB4: `${giot} giọt Cl₂ 0,05 M (${B.solo})`,
              capBrB4: D.daCl2?.tBr ? 'Vàng cam (+ hồ TB giữ vàng cam)' : D.daH2O?.tBr0 ? 'ĐC + H₂O không màu' : '—',
              capIB4: D.daCl2?.tI ? 'Đỏ nâu → xanh đen (+ hồ TB)' : D.daH2O?.tI0 ? 'ĐC + H₂O không màu' : '—',
              halB4: halPhan.length ? halPhan.join(' · ') : '0,00 mg',
            };
          }
          return {
            key: `cl2_${giot}`,
            giotCl2: giot,
            solo: null,
            level: { giotCl2: giot },
            luongB4: `${giot} giọt Cl₂ 0,05 M`,
            capBrB4: 'Vàng cam (+ hồ TB giữ vàng cam) / ĐC không màu',
            capIB4: 'Đỏ nâu → xanh đen (+ hồ TB) / ĐC không màu',
            halB4: `${fmt(br.x2Mg, 2)} mg Br₂ · ${fmt(iod.x2Mg, 2)} mg I₂`,
          };
        },
        read(B) {
          const D = B.data || {};
          if (B.opts && B.opts.exam) {
            const seed = B.opts.seed ?? D.seed ?? seedDauPhien();
            const dapAn = xao(seed);
            const ttBig = D.examOk
              ? 'Đã đạt (3/3)'
              : D.examSai
                ? 'Chưa đúng'
                : B.st.nhoTb5
                  ? 'Chờ gán đủ 3 nhãn'
                  : B.st.nhoCl2_5
                    ? 'Chờ nhỏ Hồ tinh bột'
                    : 'Chờ nhỏ nước Cl₂';
            const moTaOng = (ky) => {
              const tid = 't' + ky;
              const kq = thuSatHach(dapAn[ky]);
              if (D.examOk) return `${dapAn[ky]} · ${kq.mauSauTb}`;
              if (D.daTb?.[tid]) return kq.mauSauTb;
              if (D.daCl2?.[tid]) return kq.mauSauCl2;
              return 'không màu (mẫu ẩn)';
            };
            return {
              label: 'Trạng thái Sát hạch 3 ống mẫu ẩn',
              big: ttBig,
              unit: '',
              cells: [
                ['Ống X', moTaOng('X')],
                ['Ống Y', moTaOng('Y')],
                ['Ống Z', moTaOng('Z')],
              ],
            };
          }

          const giot = B.level.giotCl2 || GIOT_CL2_MAC_DINH;
          const br = theHalogen('KBr', giot);
          const daBr = !!(D.daCl2 && D.daCl2.tBr);
          const daI = !!(D.daCl2 && D.daCl2.tI);
          const daTbI = !!(D.daTb && D.daTb.tI);
          return {
            label: `Lượng đơn chất mỗi ống (${giot} giọt Cl₂ 0,05 M)`,
            big: daBr || daI ? fmt(br.x2Mmol, 3) : '0,000',
            unit: 'mmol',
            cells: [
              ['Ống KBr + Cl₂', daBr ? 'vàng cam (Br₂)' : '—'],
              ['Ống KI + Cl₂ (+ hồ TB)', daTbI ? 'đỏ nâu → xanh đen (I₂)' : daI ? 'đỏ nâu (I₂)' : '—'],
              ['2 ống + H₂O', 'không màu'],
            ],
          };
        },
      },
    },
  ],
};
