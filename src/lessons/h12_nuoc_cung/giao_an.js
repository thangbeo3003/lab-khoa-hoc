/* Giáo án bài CHEM12-46 · Nước cứng và các cách làm mềm nước (Hoá 12 · Kết nối tri thức · Bài 25).
   Ba bàn thí nghiệm theo lớp: dun (bước 2 và bước 5 Sát hạch), ket_tua (bước 3), ion (bước 4).
   Số liệu và công thức lấy từ ./model.js (nguồn: ./facts.md); món chuẩn lấy từ ../../kit/khuon_ban.js. */
import { fmt } from '../../shell/shell.js';
import { KE, SINK, WASH, WASTE, rinse, giaOng, hole, banCotIon } from '../../kit/khuon_ban.js';
import {
  V_ONG, V_COT, CAP_COT_ML, CAP_COC_HUNG_ML,
  MUC_GIOT_NA2CO3, GIOT_NA2CO3_MAC_DINH, GIOT_SOAP_TH,
  V_SH, GIOT_SOAP_SH,
  NHIET_PHONG_C, NHIET_SOI_C,
  TG_NGAM_TH_S, TG_TONG_TH_S, SPEED_DUN_TH,
  TG_NGAM_SH_S, TG_TONG_SH_S, SPEED_DUN_SH,
  DUR_LAC_S, TG_ON_DINH_S, SPEED_ON_DINH,
  CAO_COC_SOI, FILL_COC_SOI, CAP_COC_SOI_ML,
  CAO_ONG_DONG, BAN_KINH_ONG_DONG, WASTE_ML,
  MAU_VAN_DUC, MAU_TUA_CACO3, MAU_VANG_STEARAT, MAU_DUC_STEARAT, MAU_BOT_XA_PHONG,
  DANH_SACH_NHAN, TEN_NHAN, LOI_SAI_SAT_HACH,
  dunSoiMau, ketTuaNa2CO3, traoDoiIon, thuSatHach, xao,
} from './model.js';

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const setT = (B, t, last = false) => {
  const now = typeof performance !== 'undefined' ? performance.now() : 0;
  if (!last && B._tAt && now - B._tAt < 180) return;
  B._tAt = now;
  B.clock(t);
};

export const EQ_BUOC_2 = 'Ca(HCO₃)₂ → CaCO₃↓ + CO₂↑ + H₂O (t°) · 2C₁₇H₃₅COONa + Ca²⁺ → (C₁₇H₃₅COO)₂Ca↓ + 2Na⁺';
export const EQ_BUOC_3 = 'Ca(HCO₃)₂ + Na₂CO₃ → CaCO₃↓ + 2NaHCO₃ · CaCl₂ + Na₂CO₃ → CaCO₃↓ + 2NaCl · 2C₁₇H₃₅COONa + Ca²⁺ → (C₁₇H₃₅COO)₂Ca↓ + 2Na⁺';
export const EQ_BUOC_4 = '2RNa + Ca²⁺ → R₂Ca + 2Na⁺ · 2C₁₇H₃₅COONa + Ca²⁺ → (C₁₇H₃₅COO)₂Ca↓ + 2Na⁺';
export const EQ_BUOC_5 = EQ_BUOC_2;

export const COND_BUOC_2 = 'hai cặp ống 4,0 mL mẫu 0,005 M (500,4 mg/L CaCO₃) · đun cách thuỷ trong nước sôi 100 °C (5 phút) rồi để nguội, cả 4 ống thử xà phòng ở 25 °C (6 giọt C₁₇H₃₅COONa 0,10 M) · mỗi cặp chỉ khác có đun hay giữ 25 °C';
export const COND_BUOC_3 = 'hai cặp ống 4,0 mL mẫu 0,005 M ở 25 °C · mỗi cặp một ống + Na₂CO₃ 0,10 M và một ống + H₂O (2, 4 hoặc 6 giọt) rồi thử 6 giọt C₁₇H₃₅COONa 0,10 M · mỗi cặp chỉ khác chất thêm';
export const COND_BUOC_4 = 'đong 10,0 mL mẫu 0,005 M qua cột nhựa RNa · so 4,0 mL trước cột và 4,0 mL sau cột ở 25 °C với 6 giọt C₁₇H₃₅COONa 0,10 M · chỉ khác việc qua cột và loại nước cứng';
export const COND_BUOC_5 = '3 ống mẫu mất nhãn X, Y, Z (mỗi ống 3,0 mL) · đun cách thuỷ trong nước sôi 100 °C (4 phút) rồi để nguội, cả 3 ống thử xà phòng ở 25 °C (8 giọt C₁₇H₃₅COONa 0,10 M) · chỉ khác bản chất mẫu nước trong ống';

export const COLS_BUOC = {
  1: ['Ống (cặp mẫu)', 'Sau đun cách thuỷ', 'Độ cứng (mg/L)', 'Cột bọt xà phòng'],
  2: ['Lượng Na₂CO₃', 'Tạm thời (+ Na₂CO₃ / + H₂O)', 'Vĩnh cửu (+ Na₂CO₃ / + H₂O)', 'Độ cứng sau Na₂CO₃'],
  3: ['Mẫu nước đưa vào cột', 'Trước cột (độ cứng · bọt)', 'Sau cột RNa (độ cứng · bọt)', 'Ca²⁺ giữ trên nhựa'],
  4: ['Ống', 'Sau đun cách thuỷ', 'Sau lắc xà phòng', 'Nhãn đã chọn', 'Kết quả'],
};

export const meta = {
  id: 'h12_nuoc_cung',
  grade: 'Hoá 12',
  book: {
    code: 'CHEM12-46',
    series: 'Kết nối tri thức',
    chapter: 7,
    chapterTitle: 'Nguyên tố nhóm IA và nhóm IIA',
    lesson: 25,
    lessonTitle: 'Nguyên tố nhóm IIA',
    pages: '124',
  },
  title: 'Nước cứng và các cách làm mềm nước',
  equation: 'Ca(HCO₃)₂ → CaCO₃↓ + CO₂↑ + H₂O · Ca²⁺ + CO₃²⁻ → CaCO₃↓ · 2RNa + Ca²⁺ → R₂Ca + 2Na⁺',
  layout: 'full',
  chain: [
    ['Đun cách thuỷ sôi', 'chỉ tách Ca²⁺ của nước cứng tạm thời thành CaCO₃↓'],
    ['Dùng Na₂CO₃', 'kết tủa CaCO₃↓ ở cả tạm thời lẫn vĩnh cửu'],
    ['Trao đổi ion', 'nhựa RNa giữ Ca²⁺, Mg²⁺ và nhả Na⁺ cho cả hai loại'],
    ['Sát hạch', 'phân biệt 3 mẫu nước bằng đun cách thuỷ sôi và xà phòng'],
  ],
  mainQuestion: 'Vì sao nước cứng làm xà phòng ít tạo bọt, và ba phương pháp đun cách thuỷ trong nước sôi, dùng Na₂CO₃ và trao đổi ion làm giảm độ cứng cũng như khôi phục khả năng tạo bọt của nước cứng tạm thời và nước cứng vĩnh cửu khác nhau thế nào?',
  disclaimer: 'Bản dựng thử, chưa có giáo viên duyệt. Thí nghiệm theo bài 25 Hoá 12 Kết nối tri thức (lấy qua mô tả của dự án, chưa đối chiếu sách in). Nồng độ các mẫu nước cứng (đại diện bằng Ca(HCO₃)₂ và CaCl₂), số giọt hoá chất, dung lượng cột nhựa và chiều cao cột bọt xà phòng là số liệu minh hoạ do bài tự đặt; thời gian đun cách thuỷ và để nguội trên đồng hồ đã được tua nhanh.',
};

export const steps = [
  {
    short: 'Xem cả phòng',
    bench: null,
    link: [0, 1, 2, 3],
    q: 'Nước giếng vùng đá vôi đun lâu đóng cặn trắng dưới đáy ấm và giặt bằng xà phòng rất ít bọt. Mỗi loại nước cứng cần làm mềm bằng cách nào?',
    todo: 'Kéo để xoay nhìn quanh phòng, hoặc chạm vào một bàn để tới gần.',
  },
  {
    short: 'Đun cách thuỷ sôi',
    bench: 'dun',
    link: 0,
    eq: EQ_BUOC_2,
    cond: COND_BUOC_2,
    q: 'Đun cách thuỷ trong nước sôi hai ống xử lý Ca(HCO₃)₂ và CaCl₂ rồi để nguội và so từng ống với ống đối chứng 25 °C của chính nó khi thử xà phòng: loại nước cứng nào được làm mềm?',
    todo: 'Đun cách thuỷ 2 ống xử lý trong cốc nước sôi 100 °C rồi chờ về giá nguội hẳn xuống 25 °C, sau đó nhỏ 6 giọt C₁₇H₃₅COONa 0,10 M vào cả 4 ống và lắc đều.',
  },
  {
    short: 'Dùng Na₂CO₃',
    bench: 'ket_tua',
    link: 1,
    eq: EQ_BUOC_3,
    cond: COND_BUOC_3,
    q: 'Không đun nóng mà nhỏ dung dịch Na₂CO₃ 0,10 M ở 25 °C thì có làm mềm được cả nước cứng tạm thời lẫn nước cứng vĩnh cửu so với ống đối chứng thêm H₂O của từng loại không?',
    todo: 'Chọn số giọt Na₂CO₃, nhỏ H₂O vào 2 ống đối chứng, nhỏ Na₂CO₃ vào 2 ống xử lý, rồi nhỏ 6 giọt C₁₇H₃₅COONa 0,10 M vào cả 4 ống và lắc đều. Thử ít nhất 1 lượt thiếu (2 giọt) và 1 lượt vừa đủ hoặc dư (4 hoặc 6 giọt).',
  },
  {
    short: 'Trao đổi ion',
    bench: 'ion',
    link: 2,
    eq: EQ_BUOC_4,
    cond: COND_BUOC_4,
    q: 'Cho nước cứng chảy qua cột nhựa trao đổi cation RNa thì nước hứng ra thay đổi thế nào so với mẫu trước cột khi thử với xà phòng?',
    todo: 'Chọn loại nước cứng, đong 4,0 mL rót tới vạch 4 mL của ống trước cột, đong 10,0 mL rót vào đỉnh cột RNa, mở khoá hứng nước ra cốc, rót tới vạch 4 mL của ống sau cột, rồi nhỏ 6 giọt C₁₇H₃₅COONa 0,10 M vào 2 ống và lắc đều. Thử đủ cả hai loại nước cứng.',
  },
  {
    short: 'Sát hạch',
    bench: 'dun',
    link: 3,
    eq: '',
    cond: COND_BUOC_5,
    q: 'Ba ống mất nhãn X, Y, Z chứa riêng Nước mềm, Nước cứng tạm thời và Nước cứng vĩnh cửu. Hãy đun cách thuỷ trong nước sôi rồi thử xà phòng để gọi đúng tên từng ống.',
    todo: 'Đun cách thuỷ cả 3 ống X, Y, Z trong cốc nước sôi 100 °C rồi chờ về giá nguội hẳn xuống 25 °C, nhỏ 8 giọt C₁₇H₃₅COONa 0,10 M vào cả 3 ống, lắc đều rồi gán nhãn cho X, Y, Z.',
  },
];

export const MIX = {
  tu: [
    ['Nước cứng và nước mềm', 'Nước chứa nhiều ion Ca²⁺ và Mg²⁺ là nước cứng; nước chứa ít hoặc không chứa các ion này là nước mềm. Theo quy chuẩn QCVN 01-1:2018/BYT, nước sạch sinh hoạt có độ cứng quy đổi theo CaCO₃ không vượt quá 300 mg/L.'],
    ['Tính cứng tạm thời và tính cứng vĩnh cửu', 'Tính cứng tạm thời do các muối Ca(HCO₃)₂, Mg(HCO₃)₂ gây ra và mất đi khi đun ở nhiệt độ nước sôi; tính cứng vĩnh cửu do các muối chloride, sulfate như CaCl₂, MgSO₄ gây ra và không mất đi khi đun.'],
    ['Độ cứng quy theo CaCO₃ (mg/L)', 'Đại lượng biểu diễn tổng nồng độ mol của Ca²⁺ và Mg²⁺ trong 1 lít nước quy về khối lượng CaCO₃ tương đương (mỗi 1 mmol/L Ca²⁺ hoặc Mg²⁺ ứng với 100,086 mg/L CaCO₃).'],
    ['Chiều cao cột bọt xà phòng (cm)', 'Chiều cao lớp bọt trắng nổi trên mặt dung dịch sau khi nhỏ cùng một lượng C₁₇H₃₅COONa và lắc đều ở 25 °C: ion Ca²⁺, Mg²⁺ kết tủa gốc C₁₇H₃₅COO⁻ thành váng trắng không tan làm mất bọt, nên nước càng mềm cột bọt càng cao.'],
    ['Nhựa trao đổi ion (hạt cationit RNa)', 'Vật liệu polymer không tan mang các ion Na⁺ linh động; khi nước cứng chảy qua cột, các ion Ca²⁺ và Mg²⁺ bám vào khung nhựa thay chỗ cho Na⁺ đi vào nước (2RNa + Ca²⁺ → R₂Ca + 2Na⁺).'],
  ],
  parts: [
    {
      name: 'Đặt vấn đề',
      sub: 'Tác hại của nước cứng và câu hỏi làm mềm',
      scenes: [{ n: 'Khám phá phòng thí nghiệm', steps: [0] }],
    },
    {
      name: 'Tiến hành thí nghiệm',
      sub: 'Khảo sát ba phương pháp làm mềm trên hai loại nước cứng',
      kind: 'rieng',
      chot: 'doc',
      scenes: [
        {
          steps: [1],
          n: 'Đun cách thuỷ trong nước sôi hai loại nước cứng',
          sub: 'So từng ống đã đun với ống đối chứng 25 °C',
          cot: ['b2_ong', 'b2_dun', 'b2_cung', 'b2_bot'],
        },
        {
          steps: [2],
          n: 'Làm mềm bằng dung dịch Na₂CO₃',
          sub: 'Khảo sát mức thiếu, vừa đủ và dư ở 25 °C',
          cot: ['b3_luong', 'b3_tam', 'b3_vinh', 'b3_cung'],
        },
        {
          steps: [3],
          n: 'Làm mềm qua cột nhựa trao đổi ion',
          sub: 'So mẫu trước và sau cột RNa ở hai loại nước cứng',
          cot: ['b4_mau', 'b4_truoc', 'b4_sau', 'b4_giu'],
        },
      ],
      sum: 'Đun cách thuỷ trong nước sôi chỉ làm mềm được nước cứng tạm thời, còn dùng đủ Na₂CO₃ hoặc cho qua cột nhựa trao đổi ion làm mềm được cả nước cứng tạm thời lẫn nước cứng vĩnh cửu, khôi phục khả năng tạo bọt cao với xà phòng.',
    },
    {
      name: 'Giải thích',
      sub: 'Nguyên tắc chung và cơ chế trên hạt nhựa trao đổi ion',
      chot: 'doc',
      scenes: [
        {
          n: 'Nguyên tắc giảm Ca²⁺, Mg²⁺ và cơ chế trao đổi ion',
          id: 'vi-sao',
          giai: {
            buoc: 3,
            q: 'Vì sao nguyên tắc chung của mọi cách làm mềm nước cứng đều là làm giảm nồng độ ion Ca²⁺ và Mg²⁺ tự do trong nước, và cơ chế trên hạt nhựa trao đổi ion diễn ra thế nào?',
            doc: [
              'Trong nước cứng, các ion Ca²⁺ và Mg²⁺ phản ứng với anion stearate C₁₇H₃₅COO⁻ của xà phòng tạo muối (C₁₇H₃₅COO)₂Ca và (C₁₇H₃₅COO)₂Mg kết tủa trắng đục bám lên sợi vải, làm tiêu hao xà phòng nên dung dịch không tạo được bọt; khi đun nấu, muối HCO₃⁻ còn phân huỷ tạo cặn CaCO₃ bám đáy nồi và đường ống. Vì vậy, nguyên tắc làm mềm nước cứng là làm giảm nồng độ các ion Ca²⁺ và Mg²⁺ trong nước.',
              'Ba phương pháp thực hiện nguyên tắc đó theo hai hướng: (1) chuyển Ca²⁺, Mg²⁺ thành kết tủa không tan để tách ra — đun ở nhiệt độ nước sôi hoặc dùng Ca(OH)₂ vừa đủ chỉ chuyển được HCO₃⁻ thành CO₃²⁻ nên chỉ khử tính cứng tạm thời, còn dùng Na₂CO₃ (hoặc Na₃PO₄) cung cấp thẳng CO₃²⁻, PO₄³⁻ nên khử được cả tính cứng tạm thời lẫn tính cứng vĩnh cửu; (2) trao đổi ion — khi nước chảy qua cột nhựa cationit RNa, các ion Ca²⁺ và Mg²⁺ mang điện tích 2+ bám chặt vào các tâm âm trên hạt nhựa và đẩy các ion Na⁺ đi vào nước (2RNa + Ca²⁺ → R₂Ca + 2Na⁺; 2RNa + Mg²⁺ → R₂Mg + 2Na⁺), giúp khử cả hai loại tính cứng mà không sinh kết tủa.',
            ],
            luu: 'Mở tab Số liệu để đối chiếu bảng kết quả giữa hai loại nước cứng qua cả ba phương pháp làm mềm.',
          },
        },
      ],
      sum: 'Mọi phương pháp làm mềm nước cứng đều nhằm tách bỏ ion Ca²⁺ và Mg²⁺ tự do khỏi dung dịch bằng cách tạo kết tủa hoặc thay thế bằng ion Na⁺ trên nhựa trao đổi ion.',
    },
    {
      name: 'Vận dụng',
      sub: 'Nhận biết 3 mẫu nước không màu mất nhãn',
      scenes: [
        {
          steps: [4],
          n: 'Ba mẫu nước mất nhãn X, Y, Z',
          sub: 'Đun cách thuỷ sôi và thử xà phòng ở 25 °C',
          cot: ['b5_ong', 'b5_dun', 'b5_lac', 'b5_nhan', 'b5_kq'],
        },
      ],
      sum: 'Đối chiếu sự tạo cặn khi đun cách thuỷ trong nước sôi với độ tạo bọt xà phòng ở 25 °C giúp nhận biết chính xác mẫu nước mềm, nước cứng tạm thời và nước cứng vĩnh cửu.',
    },
  ],
  tongKet: 'Nước cứng chứa nhiều ion Ca²⁺, Mg²⁺ làm kết tủa xà phòng và đóng cặn khi đun. Nguyên tắc làm mềm nước cứng là giảm nồng độ Ca²⁺, Mg²⁺: đun ở nhiệt độ nước sôi chỉ khử được tính cứng tạm thời, trong khi dùng hoá chất kết tủa như Na₂CO₃ hoặc trao đổi ion qua nhựa RNa khử được cả tính cứng tạm thời lẫn tính cứng vĩnh cửu.',
};

/* ---------- Phụ trợ hiện tượng và chip cho từng bàn ---------- */
const laBuoc5 = (B) => B.opts && B.opts.step === 4;
const laBuoc2 = (B) => !laBuoc5(B);

const LO_SOAP = {
  id: 'soap',
  kind: 'dropper',
  at: [-1.2, -0.85],
  opts: { title: 'C₁₇H₃₅COONa', sub: '0,10 M', name: 'Sodium stearate (soap solution)', pip: true, clear: true },
  tag: 'C₁₇H₃₅COONa · 0,10 M',
  lop: 'sau',
  tram: 'thu',
};

function hienStearat(v, k, pptMax = 0.36) {
  const q = clamp01(k);
  v.tint(MAU_DUC_STEARAT, 0.72 * q, { opacity: 0.78, rough: 0.55 });
  v.ppt(pptMax * q, MAU_VANG_STEARAT);
  v.foam(0);
}

function hienLacBuoc2(B, k) {
  const q = clamp01(k);
  const kqTam = dunSoiMau('tam_thoi', true);
  B.vessel.tTam.tint(MAU_VAN_DUC, 0.08);
  B.vessel.tTam.ppt(0.32, MAU_TUA_CACO3);
  B.vessel.tTam.foam(kqTam.xaPhong.foamK * q, MAU_BOT_XA_PHONG);
  ['tTam0', 'tVinh0', 'tVinh'].forEach((id) => hienStearat(B.vessel[id], q, 0.36));
}

function hienLacBuoc5(B, k) {
  const q = clamp01(k);
  const phanBo = xao(B.data.seed || 1);
  [['tX', phanBo.X], ['tY', phanBo.Y], ['tZ', phanBo.Z]].forEach(([id, loai]) => {
    const v = B.vessel[id];
    const kq = thuSatHach(loai);
    if (loai === 'mem') {
      v.tint(0xffffff, 0);
      v.ppt(0);
      v.foam(kq.xaPhong.foamK * q, MAU_BOT_XA_PHONG);
    } else if (loai === 'tam_thoi') {
      v.tint(MAU_VAN_DUC, 0.08);
      v.ppt(0.34, MAU_TUA_CACO3);
      v.foam(kq.xaPhong.foamK * q, MAU_BOT_XA_PHONG);
    } else {
      hienStearat(v, q, 0.42);
    }
  });
}

function showBanDun(B) {
  B.tag('plate', `Bếp điện · ${NHIET_SOI_C} °C`);
  B.tag('bath', `H₂O sôi · ${NHIET_SOI_C} °C`);
  if (!laBuoc5(B)) {
    const kqTam = dunSoiMau('tam_thoi', true);
    const kqTam0 = dunSoiMau('tam_thoi', false);
    const kqVinh0 = dunSoiMau('vinh_cuu', false);
    const kqVinh = dunSoiMau('vinh_cuu', true);
    if (B.st.lac2) {
      B.tag('tTam0', `Ca(HCO₃)₂ · 25 °C · bọt ${fmt(kqTam0.xaPhong.caoBotCm, 1)} cm`);
      B.tag('tTam', `Ca(HCO₃)₂ · đã đun · bọt ${fmt(kqTam.xaPhong.caoBotCm, 1)} cm`);
      B.tag('tVinh0', `CaCl₂ · 25 °C · bọt ${fmt(kqVinh0.xaPhong.caoBotCm, 1)} cm`);
      B.tag('tVinh', `CaCl₂ · đã đun · bọt ${fmt(kqVinh.xaPhong.caoBotCm, 1)} cm`);
    } else if (B.st.nhoXp2) {
      B.tag('tTam0', 'Ca(HCO₃)₂ · 25 °C · +xà phòng');
      B.tag('tTam', 'Ca(HCO₃)₂ · đã đun · +xà phòng');
      B.tag('tVinh0', 'CaCl₂ · 25 °C · +xà phòng');
      B.tag('tVinh', 'CaCl₂ · đã đun · +xà phòng');
    } else if (B.data.daDun) {
      B.tag('tTam0', 'Ca(HCO₃)₂ · 25 °C');
      B.tag('tTam', 'Ca(HCO₃)₂ · CaCO₃↓');
      B.tag('tVinh0', 'CaCl₂ · 25 °C');
      B.tag('tVinh', 'CaCl₂ · không cặn');
    } else if (B.run) {
      const nguoi = B.run.t >= TG_NGAM_TH_S;
      B.tag('tTam0', 'Ca(HCO₃)₂ · 25 °C');
      B.tag('tTam', nguoi ? 'Ca(HCO₃)₂ · CaCO₃↓' : 'Ca(HCO₃)₂ · sủi CO₂');
      B.tag('tVinh0', 'CaCl₂ · 25 °C');
      B.tag('tVinh', nguoi ? 'CaCl₂ · đang nguội' : 'CaCl₂ · đang đun');
    } else {
      B.tag('tTam0', 'Ca(HCO₃)₂ · 25 °C');
      B.tag('tTam', 'Ca(HCO₃)₂ · sẽ đun');
      B.tag('tVinh0', 'CaCl₂ · 25 °C');
      B.tag('tVinh', 'CaCl₂ · sẽ đun');
    }
    return;
  }

  /* Bước 5 · Sát hạch: tuyệt đối không lộ danh tính mẫu ẩn trước khi đạt cả bộ 3 ống */
  const phanBo = xao(B.data.seed || 1);
  [['X', 'tX', phanBo.X], ['Y', 'tY', phanBo.Y], ['Z', 'tZ', phanBo.Z]].forEach(([kyHieu, id, loai]) => {
    const kq = thuSatHach(loai);
    const bot = fmt(kq.xaPhong.caoBotCm, 1);
    const coCan = loai === 'tam_thoi';
    if (B.data.datSH) {
      B.tag(id, `Ống ${kyHieu} · ${TEN_NHAN[loai]} · bọt ${bot} cm`);
    } else if (B.st.lac5) {
      const dauHieu = loai === 'mem' ? 'không cặn' : loai === 'tam_thoi' ? 'cặn đáy' : 'váng đục';
      B.tag(id, `Ống ${kyHieu} · ${dauHieu} · bọt ${bot} cm`);
    } else if (B.st.nhoXp5) {
      B.tag(id, `Ống ${kyHieu} · đã đun · + xà phòng`);
    } else if (B.data.daDun) {
      B.tag(id, `Ống ${kyHieu} · đã đun · ${coCan ? 'cặn CaCO₃↓' : 'không cặn'}`);
    } else if (B.run) {
      const nguoi = B.run.t >= TG_NGAM_SH_S;
      const dh = coCan ? (nguoi ? 'cặn CaCO₃↓' : 'sủi CO₂') : 'không cặn';
      B.tag(id, `Ống ${kyHieu} · ${nguoi ? 'đang nguội' : 'đang đun'} · ${dh}`);
    } else {
      B.tag(id, `Ống ${kyHieu} · mẫu ẩn · ${fmt(V_SH, 1)} mL`);
    }
  });
}

const taoViecNhan = (kyHieu) => ({
  id: 'n' + kyHieu,
  off: true,
  role: 'choose',
  var: 'n' + kyHieu,
  verb: 'none',
  group: 'nhan',
  free: true,
  repeat: true,
  needs: ['lac5'],
  label: 'Gán nhãn ống ' + kyHieu,
  guard: (B) => (B.data.khoa ? LOI_SAI_SAT_HACH : null),
  options: DANH_SACH_NHAN.map((ten) => ({
    v: ten,
    label: ten,
    off: (B) => Boolean(B.data.khoa || B.data.datSH),
  })),
});

export function dongBoViecIon(B) {
  const laTam = B.level.loaiNuoc !== 'vinh';
  if (laTam) {
    B.off.delete('dongRefTam');
    B.off.delete('dongCotTam');
    B.off.add('dongRefVinh');
    B.off.add('dongCotVinh');
  } else {
    B.off.add('dongRefTam');
    B.off.add('dongCotTam');
    B.off.delete('dongRefVinh');
    B.off.delete('dongCotVinh');
  }
}

export function taoDongBuoc2() {
  const tam0 = dunSoiMau('tam_thoi', false);
  const tam = dunSoiMau('tam_thoi', true);
  const vinh0 = dunSoiMau('vinh_cuu', false);
  const vinh = dunSoiMau('vinh_cuu', true);
  return [
    {
      key: 'b2_tam_dun',
      cells: ['Tạm thời · đã đun', `cặn trắng CaCO₃↓ (${fmt(tam.caco3Mg, 2)} mg)`, `${fmt(tam.doCungSau, 1)} mg/L`, `${fmt(tam.xaPhong.caoBotCm, 1)} cm`],
    },
    {
      key: 'b2_tam_25',
      cells: ['Tạm thời · đối chứng 25 °C', 'không cặn (trong suốt)', `${fmt(tam0.doCungSau, 1)} mg/L`, `${fmt(tam0.xaPhong.caoBotCm, 1)} cm (váng ${fmt(tam0.xaPhong.stearatMg, 2)} mg)`],
    },
    {
      key: 'b2_vinh_dun',
      cells: ['Vĩnh cửu · đã đun', 'không cặn (trong suốt)', `${fmt(vinh.doCungSau, 1)} mg/L`, `${fmt(vinh.xaPhong.caoBotCm, 1)} cm (váng ${fmt(vinh.xaPhong.stearatMg, 2)} mg)`],
    },
    {
      key: 'b2_vinh_25',
      cells: ['Vĩnh cửu · đối chứng 25 °C', 'không cặn (trong suốt)', `${fmt(vinh0.doCungSau, 1)} mg/L`, `${fmt(vinh0.xaPhong.caoBotCm, 1)} cm (váng ${fmt(vinh0.xaPhong.stearatMg, 2)} mg)`],
    },
  ];
}

export function taoDongBuoc3(giot) {
  const tam = ketTuaNa2CO3('tam_thoi', giot, false);
  const tam0 = ketTuaNa2CO3('tam_thoi', giot, true);
  const vinh = ketTuaNa2CO3('vinh_cuu', giot, false);
  const vinh0 = ketTuaNa2CO3('vinh_cuu', giot, true);
  return {
    key: 'giot_' + giot,
    giot,
    level: { giotNa2CO3: giot },
    cells: [
      `${giot} giọt (${tam.trangThaiLuong})`,
      `CaCO₃↓ ${fmt(tam.caco3Mg, 2)} mg · bọt ${fmt(tam.xaPhong.caoBotCm, 1)} cm / +H₂O: ${fmt(tam0.xaPhong.caoBotCm, 1)} cm`,
      `CaCO₃↓ ${fmt(vinh.caco3Mg, 2)} mg · bọt ${fmt(vinh.xaPhong.caoBotCm, 1)} cm / +H₂O: ${fmt(vinh0.xaPhong.caoBotCm, 1)} cm`,
      `${fmt(tam.doCungSau, 1)} mg/L (đối chứng ${fmt(tam0.doCungSau, 1)} mg/L)`,
    ],
  };
}

export function taoDongBuoc4(loaiNuoc) {
  const ma = loaiNuoc === 'vinh' ? 'vinh_cuu' : 'tam_thoi';
  const ten = loaiNuoc === 'vinh' ? 'Vĩnh cửu · CaCl₂ 0,005 M' : 'Tạm thời · Ca(HCO₃)₂ 0,005 M';
  const kq = traoDoiIon(ma);
  return {
    key: 'ion_' + loaiNuoc,
    loaiNuoc,
    level: { loaiNuoc, moKhoaMuc: 0 },
    cells: [
      ten,
      `${fmt(kq.doCungTruoc, 1)} mg/L · bọt ${fmt(kq.truocCot.caoBotCm, 1)} cm`,
      `${fmt(kq.doCungSau, 1)} mg/L · bọt ${fmt(kq.sauCot.caoBotCm, 1)} cm`,
      `${fmt(kq.caGiuMmol, 3)} mmol (nhả ${fmt(kq.naPhongThichMmol, 3)} mmol Na⁺)`,
    ],
  };
}

export function taoDongBuoc5(B) {
  const phanBo = xao(B.data.seed || 1);
  const ketQua = B.data.datSH ? 'Đúng' : B.data.khoa ? 'Chưa đúng' : '—';
  return [['X', 'nX', phanBo.X], ['Y', 'nY', phanBo.Y], ['Z', 'nZ', phanBo.Z]].map(([kyHieu, vKey, loai]) => {
    const kq = thuSatHach(loai);
    const sauDun = B.data.daDun
      ? (loai === 'tam_thoi' ? `cặn trắng CaCO₃↓ (${fmt(kq.caco3Mg, 2)} mg)` : 'không cặn (trong suốt)')
      : '—';
    const sauLac = B.st.lac5
      ? (loai === 'vinh_cuu'
        ? `váng đục (${fmt(kq.xaPhong.stearatMg, 2)} mg) · bọt ${fmt(kq.xaPhong.caoBotCm, 1)} cm`
        : `${loai === 'tam_thoi' ? 'giữ cặn đáy' : 'trong suốt'} · bọt ${fmt(kq.xaPhong.caoBotCm, 1)} cm`)
      : '—';
    const daChon = B.st[vKey] ? B.level[vKey] : '—';
    return {
      key: 'sh_' + kyHieu,
      cells: [`Ống ${kyHieu}`, sauDun, sauLac, daChon, ketQua],
    };
  });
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
    overview: { target: [0, 2.5, -1.5], w: 28.0, h: 20.0, el: 23, az: 0, fov: 40, maxDist: 80, cy: 0.5 },
  },
  benches: [
    /* ---------- Bàn 1 · Đun cách thuỷ trong nước sôi (bước 2) & Sát hạch (bước 5) ---------- */
    {
      id: 'dun',
      name: 'Bàn 1 · Đun cách thuỷ sôi',
      short: 'Đun cách thuỷ sôi',
      color: '#d96b27',
      at: [-8.8, -4.8],
      closeup: true,
      closeupHold: 1.2,
      eq: EQ_BUOC_2,
      cond: (B) => (laBuoc5(B) ? COND_BUOC_5 : COND_BUOC_2),
      text: 'Đun cách thuỷ các ống xử lý trong cốc nước sôi 100 °C trên bếp điện rồi chờ về giá nguội xuống 25 °C trước khi nhỏ xà phòng và lắc đều.',
      note: 'Bếp điện và cốc nước sôi ở 100 °C dễ gây bỏng nhiệt, dung dịch xà phòng gây trơn trượt và kích ứng mắt: thao tác cẩn thận, chờ các ống về giá nguội hẳn xuống 25 °C rồi mới nhỏ thuốc thử và lắc nhẹ cổ tay; chất thải đổ vào cốc thải.',
      view: { target: [0.1, 1.0, 0.25], w: 8.6, h: 2.8, el: 25, az: -5 },
      items: [
        KE,
        { id: 'plate', kind: 'hotplate', at: [-0.9, 0.05], tag: 'Bếp điện · 100 °C', lop: 'giua', tram: 'bo' },
        { id: 'bath', kind: 'beaker', at: [-0.9, 0.06], opts: { vessel: true, cap: CAP_COC_SOI_ML, h: CAO_COC_SOI, fill: FILL_COC_SOI, khoi: true }, tag: 'H₂O sôi · 100 °C', lop: 'giua', tram: 'bo' },
        giaOng('ong', 0.6),
        { id: 'tTam0', kind: 'tube', at: hole(0.6, 0), tag: 'Ca(HCO₃)₂ · 25 °C', lop: 'giua', tram: 'ong', show: laBuoc2 },
        { id: 'tTam', kind: 'tube', at: hole(0.6, 1), tag: 'Ca(HCO₃)₂ · sẽ đun', lop: 'giua', tram: 'ong', show: laBuoc2 },
        { id: 'tVinh0', kind: 'tube', at: hole(0.6, 3), tag: 'CaCl₂ · 25 °C', lop: 'giua', tram: 'ong', show: laBuoc2 },
        { id: 'tVinh', kind: 'tube', at: hole(0.6, 4), tag: 'CaCl₂ · sẽ đun', lop: 'giua', tram: 'ong', show: laBuoc2 },
        { id: 'tX', kind: 'tube', at: hole(0.6, 0), tag: 'Ống X · mẫu ẩn · 3,0 mL', lop: 'giua', tram: 'ong', show: laBuoc5 },
        { id: 'tY', kind: 'tube', at: hole(0.6, 2), tag: 'Ống Y · mẫu ẩn · 3,0 mL', lop: 'giua', tram: 'ong', show: laBuoc5 },
        { id: 'tZ', kind: 'tube', at: hole(0.6, 4), tag: 'Ống Z · mẫu ẩn · 3,0 mL', lop: 'giua', tram: 'ong', show: laBuoc5 },
        { ...LO_SOAP },
        { id: 'timer', kind: 'timer', at: [0.6, 1.05], ry: 0.15, tag: 'Đồng hồ', say: 'Đồng hồ đếm thời gian đun cách thuỷ và để nguội về 25 °C.', lop: 'truoc', tram: 'ong' },
        SINK, WASH, WASTE,
      ],
      init(B) {
        B.temp('plate', NHIET_SOI_C);
        if (B.vessel.bath) {
          B.vessel.bath.setFill(FILL_COC_SOI);
          B.vessel.bath.bubbles = 0.32;
        }
        if (laBuoc5(B)) {
          B.data.seed = (B.opts && B.opts.seed) || 1;
          ['tX', 'tY', 'tZ'].forEach((id) => B.vessel[id].mL(V_SH));
        } else {
          ['tTam0', 'tTam', 'tVinh0', 'tVinh'].forEach((id) => B.vessel[id].mL(V_ONG));
        }
      },
      steps: [
        /* Việc bước 2 */
        {
          id: 'dun2',
          role: 'start',
          verb: 'dip',
          item: 'bath',
          items: ['plate'],
          vessels: ['tTam', 'tVinh'],
          label: 'Đun cách thuỷ 2 ống trong nước sôi rồi để nguội',
        },
        {
          id: 'nhoXp2',
          role: 'prepare',
          verb: 'drip',
          item: 'soap',
          into: ['tTam0', 'tTam', 'tVinh0', 'tVinh'],
          n: GIOT_SOAP_TH,
          needs: ['dun2'],
          guard: (B) => (!B.data.daDun ? 'Chờ 2 ống về giá nguội hẳn xuống 25 °C rồi mới nhỏ xà phòng.' : null),
          label: 'Nhỏ 6 giọt C₁₇H₃₅COONa 0,10 M vào cả 4 ống',
        },
        {
          id: 'lac2',
          role: 'prepare',
          verb: 'shake',
          vessels: ['tTam0', 'tTam', 'tVinh0', 'tVinh'],
          dur: DUR_LAC_S,
          needs: ['nhoXp2'],
          label: 'Lắc đều 4 ống để đọc chiều cao cột bọt',
          during(B, o, k) { hienLacBuoc2(B, k); },
          apply(B) { hienLacBuoc2(B, 1); },
        },
        /* Việc bước 5 · Sát hạch */
        {
          id: 'dun5',
          off: true,
          role: 'start',
          verb: 'dip',
          item: 'bath',
          items: ['plate'],
          vessels: ['tX', 'tY', 'tZ'],
          label: 'Đun cách thuỷ 3 ống X, Y, Z trong nước sôi rồi để nguội',
        },
        {
          id: 'nhoXp5',
          off: true,
          role: 'prepare',
          verb: 'drip',
          item: 'soap',
          into: ['tX', 'tY', 'tZ'],
          n: GIOT_SOAP_SH,
          needs: ['dun5'],
          guard: (B) => (!B.data.daDun ? 'Chờ cả 3 ống về giá nguội hẳn xuống 25 °C rồi mới nhỏ xà phòng.' : null),
          label: 'Nhỏ 8 giọt C₁₇H₃₅COONa 0,10 M vào 3 ống X, Y, Z',
        },
        {
          id: 'lac5',
          off: true,
          role: 'prepare',
          verb: 'shake',
          vessels: ['tX', 'tY', 'tZ'],
          dur: DUR_LAC_S,
          needs: ['nhoXp5'],
          label: 'Lắc đều 3 ống X, Y, Z để đọc cột bọt',
          during(B, o, k) { hienLacBuoc5(B, k); },
          apply(B) { hienLacBuoc5(B, 1); },
        },
        taoViecNhan('X'),
        taoViecNhan('Y'),
        taoViecNhan('Z'),
      ],
      rinse: rinse(WASTE_ML),
      cols: COLS_BUOC[1],
      chem: {
        speed: (B) => (laBuoc5(B) ? SPEED_DUN_SH : SPEED_DUN_TH),
        show: showBanDun,
        frame(B, t) {
          B.temp('plate', NHIET_SOI_C);
          if (B.vessel.bath) B.vessel.bath.bubbles = 0.32;
          if (!laBuoc5(B)) {
            const pNgam = clamp01(t / TG_NGAM_TH_S);
            const dangNgam = t < TG_NGAM_TH_S;
            B.vessel.tTam.bubbles = dangNgam ? 0.45 * (1 - 0.5 * pNgam) : 0;
            B.vessel.tTam.tint(MAU_VAN_DUC, dangNgam ? 0.38 * Math.sin(Math.PI * pNgam) + 0.08 * pNgam : 0.08, { opacity: 0.62 });
            B.vessel.tTam.ppt(0.32 * pNgam, MAU_TUA_CACO3);
            B.vessel.tVinh.bubbles = 0;
            if (!dangNgam && !B.data.veGia) {
              B.data.veGia = true;
              B.home('tTam', 'tVinh');
            }
            const fin = t >= TG_TONG_TH_S;
            setT(B, Math.min(t, TG_TONG_TH_S), fin);
            if (fin) {
              B.data.daDun = true;
              B.vessel.tTam.bubbles = 0;
              B.home('tTam', 'tVinh');
            }
            showBanDun(B);
            return fin ? { done: true, end: true } : { done: false };
          }

          /* Bước 5 · Sát hạch */
          const phanBo = xao(B.data.seed || 1);
          const pNgam = clamp01(t / TG_NGAM_SH_S);
          const dangNgam = t < TG_NGAM_SH_S;
          [['tX', phanBo.X], ['tY', phanBo.Y], ['tZ', phanBo.Z]].forEach(([id, loai]) => {
            const v = B.vessel[id];
            if (loai === 'tam_thoi') {
              v.bubbles = dangNgam ? 0.45 * (1 - 0.5 * pNgam) : 0;
              v.tint(MAU_VAN_DUC, dangNgam ? 0.38 * Math.sin(Math.PI * pNgam) + 0.08 * pNgam : 0.08, { opacity: 0.62 });
              v.ppt(0.34 * pNgam, MAU_TUA_CACO3);
            } else {
              v.bubbles = 0;
            }
          });
          if (!dangNgam && !B.data.veGia) {
            B.data.veGia = true;
            B.home('tX', 'tY', 'tZ');
          }
          const fin = t >= TG_TONG_SH_S;
          setT(B, Math.min(t, TG_TONG_SH_S), fin);
          if (fin) {
            B.data.daDun = true;
            ['tX', 'tY', 'tZ'].forEach((id) => { B.vessel[id].bubbles = 0; });
            B.home('tX', 'tY', 'tZ');
          }
          showBanDun(B);
          return fin ? { done: true, end: true } : { done: false };
        },
        read(B) {
          if (!laBuoc5(B)) {
            const tGiay = B.run ? Math.min(B.run.t, TG_TONG_TH_S) : B.data.daDun ? TG_TONG_TH_S : 0;
            const tam = dunSoiMau('tam_thoi', true);
            const tam0 = dunSoiMau('tam_thoi', false);
            const vinh = dunSoiMau('vinh_cuu', true);
            const vinh0 = dunSoiMau('vinh_cuu', false);
            const trangNhiet = B.run
              ? (B.run.t < TG_NGAM_TH_S ? `đang đun ${NHIET_SOI_C} °C` : `đang nguội về ${NHIET_PHONG_C} °C`)
              : `${NHIET_PHONG_C} °C`;
            return {
              label: 'Thời gian đun cách thuỷ và để nguội',
              big: fmt(tGiay / 60, 1),
              unit: 'phút',
              cells: [
                ['Cặp tạm thời (đun / 25 °C)', B.st.lac2 ? `${fmt(tam.doCungSau, 1)} vs ${fmt(tam0.doCungSau, 1)} mg/L · bọt ${fmt(tam.xaPhong.caoBotCm, 1)} vs ${fmt(tam0.xaPhong.caoBotCm, 1)} cm` : B.data.daDun ? `${fmt(tam.doCungSau, 1)} vs ${fmt(tam0.doCungSau, 1)} mg/L · cặn / trong` : `${fmt(tam.doCungTruoc, 1)} vs ${fmt(tam0.doCungTruoc, 1)} mg/L · chưa đun`],
                ['Cặp vĩnh cửu (đun / 25 °C)', B.st.lac2 ? `${fmt(vinh.doCungSau, 1)} vs ${fmt(vinh0.doCungSau, 1)} mg/L · bọt ${fmt(vinh.xaPhong.caoBotCm, 1)} vs ${fmt(vinh0.xaPhong.caoBotCm, 1)} cm` : `${fmt(vinh.doCungSau, 1)} vs ${fmt(vinh0.doCungSau, 1)} mg/L · không cặn`],
                ['Trạng thái nhiệt', trangNhiet],
              ],
            };
          }

          /* Ô đọc bước 5 Sát hạch: chỉ hiện dấu hiệu quan sát được trước khi đạt */
          const phanBo = xao(B.data.seed || 1);
          const trangThai = B.data.datSH
            ? 'Đã đạt (3/3)'
            : B.data.khoa
              ? 'Chưa đúng'
              : B.st.lac5
                ? 'Chờ gán đủ 3 nhãn'
                : B.data.daDun
                  ? 'Chờ thử xà phòng'
                  : B.run
                    ? (B.run.t < TG_NGAM_SH_S ? 'Đang đun 100 °C' : 'Đang nguội về 25 °C')
                    : 'Chờ đun cách thuỷ';
          const moTaOng = (loai) => {
            const kq = thuSatHach(loai);
            if (B.data.datSH) return `${TEN_NHAN[loai]} · bọt ${fmt(kq.xaPhong.caoBotCm, 1)} cm`;
            if (B.st.lac5) return `${loai === 'tam_thoi' ? 'cặn đáy' : loai === 'mem' ? 'không cặn' : 'váng đục'} · bọt ${fmt(kq.xaPhong.caoBotCm, 1)} cm`;
            if (B.data.daDun) return loai === 'tam_thoi' ? 'có cặn trắng CaCO₃↓' : 'trong suốt, không cặn';
            return `${fmt(V_SH, 1)} mL mẫu không màu`;
          };
          return {
            label: 'Trạng thái Sát hạch 3 mẫu X, Y, Z',
            big: trangThai,
            unit: '',
            cells: [
              ['Ống X', moTaOng(phanBo.X)],
              ['Ống Y', moTaOng(phanBo.Y)],
              ['Ống Z', moTaOng(phanBo.Z)],
            ],
          };
        },
      },
    },

    /* ---------- Bàn 2 · Làm mềm bằng dung dịch Na₂CO₃ (bước 3) ---------- */
    {
      id: 'ket_tua',
      name: 'Bàn 2 · Dùng Na₂CO₃',
      short: 'Dùng Na₂CO₃',
      color: '#0f8a6c',
      at: [8.8, -4.8],
      ref: { giotNa2CO3: GIOT_NA2CO3_MAC_DINH },
      closeup: true,
      closeupHold: 1.0,
      eq: EQ_BUOC_3,
      cond: COND_BUOC_3,
      text: 'So từng ống nước cứng thêm dung dịch Na₂CO₃ 0,10 M với ống đối chứng cùng loại nước thêm H₂O ở 25 °C, sau đó thử xà phòng và lắc đều.',
      note: 'Dung dịch Na₂CO₃ có tính kiềm, gây kích ứng da và mắt khi tiếp xúc trực tiếp: đeo kính, găng tay, giữ thẳng ống hút khi nhỏ giọt và thu gom toàn bộ dung dịch có kết tủa vào cốc thải.',
      view: { target: [0.1, 0.95, 0.25], w: 8.4, h: 2.8, el: 25, az: -4 },
      items: [
        KE,
        giaOng('ong', 0),
        { id: 'tTam0', kind: 'tube', at: hole(0, 0), tag: 'Ca(HCO₃)₂ · +H₂O', lop: 'giua', tram: 'ong' },
        { id: 'tTam', kind: 'tube', at: hole(0, 1), tag: 'Ca(HCO₃)₂ · +Na₂CO₃', lop: 'giua', tram: 'ong' },
        { id: 'tVinh0', kind: 'tube', at: hole(0, 3), tag: 'CaCl₂ · +H₂O', lop: 'giua', tram: 'ong' },
        { id: 'tVinh', kind: 'tube', at: hole(0, 4), tag: 'CaCl₂ · +Na₂CO₃', lop: 'giua', tram: 'ong' },
        { id: 'dH2O', kind: 'dropper', at: [-2.8, -0.85], opts: { title: 'H₂O', sub: 'cất', name: 'Distilled water', pip: true, clear: true }, tag: 'H₂O cất', lop: 'sau', tram: 'thu' },
        { id: 'na2co3', kind: 'dropper', at: [-2.0, -0.85], opts: { title: 'Na₂CO₃', sub: '0,10 M', name: 'Sodium carbonate', pip: true, clear: true }, tag: 'Na₂CO₃ · 0,10 M', lop: 'sau', tram: 'thu' },
        { ...LO_SOAP },
        SINK, WASH, WASTE,
      ],
      init(B) {
        ['tTam0', 'tTam', 'tVinh0', 'tVinh'].forEach((id) => B.vessel[id].mL(V_ONG));
      },
      steps: [
        {
          id: 'chonGiot',
          role: 'choose',
          var: 'giotNa2CO3',
          verb: 'none',
          repeat: true,
          until: 'nhoH2ORef',
          label: 'Chọn số giọt Na₂CO₃ 0,10 M',
          guard: (B) => (B.st.nhoH2ORef ? 'Đã nhỏ vào ống: bấm Làm lại để chọn số giọt khác.' : null),
          options: MUC_GIOT_NA2CO3.map((g) => ({
            v: g,
            label: `${g} giọt (${g === 2 ? 'thiếu' : g === 4 ? 'vừa đủ' : 'dư'})`,
          })),
        },
        {
          id: 'nhoH2ORef',
          role: 'prepare',
          verb: 'drip',
          item: 'dH2O',
          into: ['tTam0', 'tVinh0'],
          count: (B) => B.level.giotNa2CO3,
          label: 'Nhỏ cùng số giọt H₂O vào 2 ống đối chứng',
        },
        {
          id: 'nhoNa2CO3',
          role: 'prepare',
          verb: 'drip',
          item: 'na2co3',
          into: ['tTam', 'tVinh'],
          count: (B) => B.level.giotNa2CO3,
          needs: ['nhoH2ORef'],
          label: 'Nhỏ Na₂CO₃ 0,10 M vào 2 ống xử lý',
          during(B, o, k) {
            const kq = ketTuaNa2CO3('tam_thoi', B.level.giotNa2CO3, false);
            const mucTua = (kq.caco3Mg / 2.0) * 0.34 * clamp01(k);
            ['tTam', 'tVinh'].forEach((id) => {
              B.vessel[id].tint(MAU_VAN_DUC, 0.22 * clamp01(k), { opacity: 0.58 });
              B.vessel[id].ppt(mucTua, MAU_TUA_CACO3);
            });
          },
          apply(B) {
            const kq = ketTuaNa2CO3('tam_thoi', B.level.giotNa2CO3, false);
            const mucTua = (kq.caco3Mg / 2.0) * 0.34;
            ['tTam', 'tVinh'].forEach((id) => {
              B.vessel[id].tint(MAU_VAN_DUC, 0.14, { opacity: 0.54 });
              B.vessel[id].ppt(mucTua, MAU_TUA_CACO3);
            });
          },
        },
        {
          id: 'nhoXp3',
          role: 'prepare',
          verb: 'drip',
          item: 'soap',
          into: ['tTam0', 'tTam', 'tVinh0', 'tVinh'],
          n: GIOT_SOAP_TH,
          needs: ['nhoNa2CO3'],
          label: 'Nhỏ 6 giọt C₁₇H₃₅COONa 0,10 M vào cả 4 ống',
        },
        {
          id: 'lac3',
          role: 'start',
          verb: 'shake',
          vessels: ['tTam0', 'tTam', 'tVinh0', 'tVinh'],
          dur: DUR_LAC_S,
          needs: ['nhoXp3'],
          label: 'Lắc đều 4 ống để đọc chiều cao cột bọt',
          during(B, o, k) {
            const q = clamp01(k);
            const kq = ketTuaNa2CO3('tam_thoi', B.level.giotNa2CO3, false);
            const mucTua = (kq.caco3Mg / 2.0) * 0.34;
            ['tTam0', 'tVinh0'].forEach((id) => hienStearat(B.vessel[id], q, 0.36));
            ['tTam', 'tVinh'].forEach((id) => {
              const v = B.vessel[id];
              if (kq.xaPhong.stearatMg > 0) {
                v.tint(MAU_DUC_STEARAT, 0.45 * q, { opacity: 0.68 });
                v.ppt(Math.max(mucTua, 0.28 * q), MAU_TUA_CACO3);
              } else {
                v.tint(MAU_VAN_DUC, 0.1);
                v.ppt(mucTua, MAU_TUA_CACO3);
              }
              v.foam(kq.xaPhong.foamK * q, MAU_BOT_XA_PHONG);
            });
          },
        },
      ],
      rinse: rinse(WASTE_ML),
      cols: COLS_BUOC[2],
      chem: {
        speed: SPEED_ON_DINH,
        show(B) {
          const giot = B.level.giotNa2CO3;
          const kqTam = ketTuaNa2CO3('tam_thoi', giot, false);
          const dcTam = ketTuaNa2CO3('tam_thoi', giot, true);
          const kqVinh = ketTuaNa2CO3('vinh_cuu', giot, false);
          const dcVinh = ketTuaNa2CO3('vinh_cuu', giot, true);
          if (B.st.lac3) {
            B.tag('tTam0', `Ca(HCO₃)₂ · +H₂O · bọt ${fmt(dcTam.xaPhong.caoBotCm, 1)} cm`);
            B.tag('tTam', `Ca(HCO₃)₂ · +Na₂CO₃ · bọt ${fmt(kqTam.xaPhong.caoBotCm, 1)} cm`);
            B.tag('tVinh0', `CaCl₂ · +H₂O · bọt ${fmt(dcVinh.xaPhong.caoBotCm, 1)} cm`);
            B.tag('tVinh', `CaCl₂ · +Na₂CO₃ · bọt ${fmt(kqVinh.xaPhong.caoBotCm, 1)} cm`);
          } else if (B.st.nhoXp3) {
            B.tag('tTam0', 'Ca(HCO₃)₂ · +H₂O · +xà phòng');
            B.tag('tTam', 'Ca(HCO₃)₂ · +Na₂CO₃ · +xà phòng');
            B.tag('tVinh0', 'CaCl₂ · +H₂O · +xà phòng');
            B.tag('tVinh', 'CaCl₂ · +Na₂CO₃ · +xà phòng');
          } else {
            B.tag('tTam0', B.st.nhoH2ORef ? 'Ca(HCO₃)₂ · +H₂O · trong' : 'Ca(HCO₃)₂ · +H₂O');
            B.tag('tVinh0', B.st.nhoH2ORef ? 'CaCl₂ · +H₂O · trong' : 'CaCl₂ · +H₂O');
            B.tag('tTam', B.st.nhoNa2CO3 ? 'Ca(HCO₃)₂ · CaCO₃↓' : 'Ca(HCO₃)₂ · +Na₂CO₃');
            B.tag('tVinh', B.st.nhoNa2CO3 ? 'CaCl₂ · CaCO₃↓' : 'CaCl₂ · +Na₂CO₃');
          }
        },
        frame(B, t) {
          this.show(B);
          return { done: t >= TG_ON_DINH_S };
        },
        row(B) {
          return taoDongBuoc3(B.level.giotNa2CO3);
        },
        read(B) {
          const giot = B.level.giotNa2CO3;
          const kq = ketTuaNa2CO3('tam_thoi', giot, false);
          const dc = ketTuaNa2CO3('tam_thoi', giot, true);
          const doCungHien = B.st.nhoNa2CO3 ? kq.doCungSau : kq.doCungTruoc;
          return {
            label: 'Độ cứng còn lại ở 2 ống + Na₂CO₃',
            big: fmt(doCungHien, 1),
            unit: 'mg/L',
            cells: [
              ['Lượng Na₂CO₃', `${giot} giọt (${kq.trangThaiLuong})`],
              ['2 ống + Na₂CO₃', B.st.lac3 ? `cột bọt ${fmt(kq.xaPhong.caoBotCm, 1)} cm` : B.st.nhoNa2CO3 ? `tủa CaCO₃↓ ${fmt(kq.caco3Mg, 2)} mg` : 'chưa nhỏ Na₂CO₃'],
              ['2 ống + H₂O (đối chứng)', B.st.lac3 ? `${fmt(dc.doCungSau, 1)} mg/L · bọt ${fmt(dc.xaPhong.caoBotCm, 1)} cm` : B.st.nhoH2ORef ? `${fmt(dc.doCungSau, 1)} mg/L · trong suốt` : `${fmt(dc.doCungTruoc, 1)} mg/L · chưa nhỏ`],
            ],
          };
        },
      },
    },

    /* ---------- Bàn 3 · Làm mềm qua cột nhựa trao đổi ion RNa (bước 4) ---------- */
    {
      id: 'ion',
      name: 'Bàn 3 · Trao đổi ion',
      short: 'Trao đổi ion',
      color: '#2b6cb0',
      at: [0.0, 5.2],
      ref: { loaiNuoc: 'tam' },
      closeup: true,
      closeupHold: 1.0,
      eq: EQ_BUOC_4,
      cond: COND_BUOC_4,
      text: 'Cho 10,0 mL nước cứng chảy qua cột nhựa trao đổi cation RNa, rồi so cột bọt xà phòng của 4,0 mL mẫu trước cột với 4,0 mL nước hứng sau cột.',
      note: 'Hoá chất làm mềm nước và dung dịch muối gây kích ứng da, mắt: đong đúng vạch trên ống đong, rót chậm vào đỉnh cột nhựa tránh tràn, đeo găng tay và đổ dung dịch sau thử vào cốc thải, không đổ xuống bồn rửa.',
      view: { target: [0.1, 1.15, 0.25], w: 8.8, h: 3.1, el: 25, az: -4 },
      items: [
        KE,
        ...banCotIon({ x: -0.9, cap: CAP_COT_ML, cupCap: CAP_COC_HUNG_ML }),
        giaOng('ong', 0.8),
        { id: 'tRef', kind: 'tube', at: hole(0.8, 1), tag: 'Trước cột · ống rỗng', lop: 'giua', tram: 'ong' },
        { id: 'tSau', kind: 'tube', at: hole(0.8, 3), tag: 'Sau cột · ống rỗng', lop: 'giua', tram: 'ong' },
        { id: 'cyl', kind: 'cylinder', at: [-2.2, 1.0], opts: { h: CAO_ONG_DONG, r: BAN_KINH_ONG_DONG }, tag: 'Ống đong · 0 mL', lop: 'truoc' },
        { id: 'bTam', kind: 'bottle', at: [-2.8, -0.85], opts: { title: 'Ca(HCO₃)₂', sub: '0,005 M', name: 'Calcium hydrogencarbonate' }, tag: 'Ca(HCO₃)₂ · 0,005 M', lop: 'sau', tram: 'mau' },
        { id: 'bVinh', kind: 'bottle', at: [-1.9, -0.85], opts: { title: 'CaCl₂', sub: '0,005 M', name: 'Calcium chloride' }, tag: 'CaCl₂ · 0,005 M', lop: 'sau', tram: 'mau' },
        { ...LO_SOAP },
        SINK, WASH, WASTE,
      ],
      init(B) {
        dongBoViecIon(B);
        B.tag('cot', 'Cột nhựa RNa · khoá đóng');
        B.tag('hung', 'Cốc hứng · rỗng');
      },
      steps: [
        {
          id: 'chonMau',
          role: 'choose',
          var: 'loaiNuoc',
          verb: 'none',
          repeat: true,
          label: 'Chọn mẫu nước cứng khảo sát',
          guard: (B) => ((B.st.dongRefTam || B.st.dongRefVinh) ? 'Đã đong mẫu vào ống đong: bấm Làm lại để chọn mẫu nước cứng khác.' : null),
          options: [
            { v: 'tam', item: 'bTam', label: 'Tạm thời · Ca(HCO₃)₂' },
            { v: 'vinh', item: 'bVinh', label: 'Vĩnh cửu · CaCl₂' },
          ],
          apply(B) { dongBoViecIon(B); },
        },
        {
          id: 'dongRefTam',
          role: 'prepare',
          verb: 'measure',
          item: 'bTam',
          tool: 'cyl',
          n: V_ONG,
          label: 'Đong 4,0 mL Ca(HCO₃)₂ 0,005 M vào ống đong',
          apply(B) { B.data.cylMl = V_ONG; },
        },
        {
          id: 'dongRefVinh',
          off: true,
          role: 'prepare',
          verb: 'measure',
          item: 'bVinh',
          tool: 'cyl',
          n: V_ONG,
          label: 'Đong 4,0 mL CaCl₂ 0,005 M vào ống đong',
          apply(B) { B.data.cylMl = V_ONG; },
        },
        {
          id: 'rotRef',
          role: 'prepare',
          verb: 'pour',
          item: 'cyl',
          into: ['tRef'],
          drain: true,
          fill: (B) => [0, B.vessel.tRef.fillOf(V_ONG)],
          guard: (B) => (!(B.st.dongRefTam || B.st.dongRefVinh) ? 'Đong 4,0 mL mẫu vào ống đong trước.' : null),
          label: 'Rót 4,0 mL mẫu từ ống đong tới vạch 4 mL của ống trước cột',
          apply(B) { B.data.cylMl = 0; B.data.daRotRef = true; },
        },
        {
          id: 'dongCotTam',
          role: 'prepare',
          verb: 'measure',
          item: 'bTam',
          tool: 'cyl',
          n: V_COT,
          needs: ['rotRef'],
          label: 'Đong 10,0 mL Ca(HCO₃)₂ 0,005 M vào ống đong',
          apply(B) { B.data.cylMl = V_COT; },
        },
        {
          id: 'dongCotVinh',
          off: true,
          role: 'prepare',
          verb: 'measure',
          item: 'bVinh',
          tool: 'cyl',
          n: V_COT,
          needs: ['rotRef'],
          label: 'Đong 10,0 mL CaCl₂ 0,005 M vào ống đong',
          apply(B) { B.data.cylMl = V_COT; },
        },
        {
          id: 'rotCot',
          role: 'prepare',
          verb: 'pour',
          item: 'cyl',
          into: ['cot'],
          drain: true,
          fill: (B) => [0, B.vessel.cot.fillOf(V_COT)],
          guard: (B) => (!(B.st.dongCotTam || B.st.dongCotVinh) ? 'Đong 10,0 mL mẫu vào ống đong trước.' : null),
          label: 'Rót 10,0 mL mẫu từ ống đong vào đỉnh cột RNa',
          apply(B) { B.data.cylMl = 0; B.data.daRotCot = true; },
        },
        {
          id: 'moKhoa',
          role: 'prepare',
          verb: 'titrate',
          item: 'cot',
          into: ['hung'],
          muc: [{ ten: 'Mở khoá', ml: V_COT }],
          needs: ['rotCot'],
          label: 'Mở khoá cột hứng 10,0 mL nước đã trao đổi ion ra cốc',
          apply(B) { B.data.daMoKhoa = true; },
        },
        {
          id: 'rotSau',
          role: 'prepare',
          verb: 'pour',
          item: 'hung',
          into: ['tSau'],
          fill: (B) => [0, B.vessel.tSau.fillOf(V_ONG)],
          needs: ['moKhoa'],
          label: 'Rót từ cốc hứng tới vạch 4 mL của ống sau cột',
          apply(B) {
            B.vessel.hung.setFill(B.vessel.hung.fillOf(V_COT - V_ONG));
            B.data.daRotSau = true;
          },
        },
        {
          id: 'nhoXp4',
          role: 'prepare',
          verb: 'drip',
          item: 'soap',
          into: ['tRef', 'tSau'],
          n: GIOT_SOAP_TH,
          needs: ['rotSau'],
          label: 'Nhỏ 6 giọt C₁₇H₃₅COONa 0,10 M vào 2 ống',
        },
        {
          id: 'lac4',
          role: 'start',
          verb: 'shake',
          vessels: ['tRef', 'tSau'],
          dur: DUR_LAC_S,
          needs: ['nhoXp4'],
          label: 'Lắc đều 2 ống để so cột bọt trước và sau cột',
          during(B, o, k) {
            const q = clamp01(k);
            const kq = traoDoiIon(B.level.loaiNuoc === 'vinh' ? 'vinh_cuu' : 'tam_thoi');
            hienStearat(B.vessel.tRef, q, 0.36);
            B.vessel.tSau.tint(0xffffff, 0);
            B.vessel.tSau.ppt(0);
            B.vessel.tSau.foam(kq.sauCot.foamK * q, MAU_BOT_XA_PHONG);
          },
        },
      ],
      rinse: rinse(WASTE_ML),
      cols: COLS_BUOC[3],
      chem: {
        speed: SPEED_ON_DINH,
        show(B) {
          const mlCyl = B.read('cyl');
          const tenMau = B.level.loaiNuoc === 'vinh' ? 'CaCl₂' : 'Ca(HCO₃)₂';
          const kq = traoDoiIon(B.level.loaiNuoc === 'vinh' ? 'vinh_cuu' : 'tam_thoi');
          B.tag('cyl', mlCyl > 0.05 ? `Ống đong · ${fmt(mlCyl, 1)} mL` : 'Ống đong · 0 mL');
          B.tag('cot', B.st.moKhoa ? 'Cột nhựa RNa · đã giữ Ca²⁺' : B.st.rotCot ? `Cột nhựa RNa · ${fmt(V_COT, 1)} mL` : 'Cột nhựa RNa · khoá đóng');
          B.tag('hung', B.st.rotSau ? `Cốc hứng · còn ${fmt(kq.vConTrongCocMl, 1)} mL` : B.st.moKhoa ? `Cốc hứng · ${fmt(V_COT, 1)} mL` : 'Cốc hứng · rỗng');
          if (B.st.lac4) {
            B.tag('tRef', `Trước cột · váng đục · bọt ${fmt(kq.truocCot.caoBotCm, 1)} cm`);
            B.tag('tSau', `Sau cột · nước mềm · bọt ${fmt(kq.sauCot.caoBotCm, 1)} cm`);
          } else if (B.st.nhoXp4) {
            B.tag('tRef', `Trước cột · ${tenMau} · + xà phòng`);
            B.tag('tSau', 'Sau cột · đã lọc · + xà phòng');
          } else {
            B.tag('tRef', B.st.rotRef ? `Trước cột · ${tenMau} · ${fmt(V_ONG, 1)} mL` : 'Trước cột · ống rỗng');
            B.tag('tSau', B.st.rotSau ? `Sau cột · đã lọc · ${fmt(V_ONG, 1)} mL` : 'Sau cột · ống rỗng');
          }
        },
        frame(B, t) {
          this.show(B);
          return { done: t >= TG_ON_DINH_S };
        },
        row(B) {
          return taoDongBuoc4(B.level.loaiNuoc);
        },
        read(B) {
          const kq = traoDoiIon(B.level.loaiNuoc === 'vinh' ? 'vinh_cuu' : 'tam_thoi');
          const daQuaCot = Boolean(B.st.moKhoa);
          return {
            label: daQuaCot ? 'Độ cứng của nước sau cột RNa' : 'Độ cứng mẫu nước trước khi qua cột',
            big: fmt(daQuaCot ? kq.doCungSau : kq.doCungTruoc, 1),
            unit: 'mg/L',
            cells: [
              ['Trước cột (tRef)', B.st.lac4 ? `${fmt(kq.doCungTruoc, 1)} mg/L · bọt ${fmt(kq.truocCot.caoBotCm, 1)} cm` : B.st.rotRef ? `${fmt(kq.doCungTruoc, 1)} mg/L · ${fmt(V_ONG, 1)} mL` : '—'],
              ['Sau cột RNa (tSau)', B.st.lac4 ? `${fmt(kq.doCungSau, 1)} mg/L · bọt ${fmt(kq.sauCot.caoBotCm, 1)} cm` : B.st.rotSau ? `${fmt(kq.doCungSau, 1)} mg/L · ${fmt(V_ONG, 1)} mL` : '—'],
              ['Ca²⁺ giữ trên nhựa', daQuaCot ? `${fmt(kq.caGiuMmol, 3)} mmol` : '0,000 mmol'],
            ],
          };
        },
      },
    },
  ],
};
