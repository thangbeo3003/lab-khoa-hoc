/* Giáo án bài CHEM11-05: Chưng cất và chiết hợp chất hữu cơ (Hoá 11 · Kết nối tri thức · bài 11 · tr. 64; 66).
   Khai báo meta, steps, MIX và hai bàn thí nghiệm (cat, chiet) thuộc họ G4 lắp bộ dùng chung cho bộ máy 2D và 3D.
   Mọi con số hoá học lấy từ model.js và đối chiếu nguồn trong facts.md. */

import { fmt } from '../../shell/shell.js';
import { KE, SINK, WASH, WASTE, rinse, banLapBo } from '../../kit/khuon_ban.js';
import {
  V0_CAT,
  P_BEP_W,
  T_PHONG,
  T_NGUOI,
  T_BEP_DUN,
  SPEED_CAT,
  FIZZ_CAT,
  NGUNG_CAT,
  KD_CAR,
  MAU_A,
  MAU_B,
  CAP_BINH_ML,
  MAU_DA_BOT,
  MAU_TRONG_SUOT,
  WASTE_CAT_ML,
  WASTE_CHIET_ML,
  DUR_LAC_PHEU,
  mauLop,
  mauSoHex,
  moPhongChungCat,
  trangThaiCatTai,
  chietNhieuLan,
  mucTieu,
  datDichChiet,
} from './model.js';

export const OPACITY_TRONG = 0.45;
export const OPACITY_LOP_CHIET = 0.72;
export const CLOSEUP_HOLD_GIAY = 1.2;
export const CLAMP_Y_CAT = 2.6;
export const CLAMP_Y_COND = 2.2;
export const COC_NUOC_H = 0.9;
export const CYL_OPTS = Object.freeze({ h: 1.6, r: 0.17 });
export const THERMO_AT = Object.freeze([0, 1.75, 0]);
export const BAN_CAT_AT = Object.freeze([-5.6, -2.2]);
export const BAN_CHIET_AT = Object.freeze([5.6, -2.2]);

export const CH4_SAI = 'Chưa đúng. Bấm Làm lại để thử đề mới.';

const laBuocSatHach = (B) => !!(B && B.opts && B.opts.step === 3);

/* Lấy cụm bộ chưng cất từ khuôn chuẩn banLapBo, ánh xạ đúng id và chữ chip theo mục 4 của đề */
const boChungCat = () =>
  banLapBo({ x: 0, flaskCap: CAP_BINH_ML, bep: true, sinhHan: true, chiet: false }).map((it) => {
    if (it.id === 'bep') return { ...it, id: 'plate', tag: 'Bếp điện · tắt' };
    if (it.id === 'giaBinh') return { ...it, id: 'clamp', opts: { y: CLAMP_Y_CAT } };
    if (it.id === 'binhCat') return { ...it, id: 'distill', tag: 'Bình cất · rỗng' };
    if (it.id === 'giaSH') return { ...it, id: 'clampCond', opts: { giu: 'cond', y: CLAMP_Y_COND } };
    if (it.id === 'sinhHan') return { ...it, id: 'cond', tag: 'Sinh hàn · chưa lắp' };
    if (it.id === 'binhHung') return { ...it, id: 'recv', opts: { vessel: true, cap: CAP_BINH_ML }, tag: 'Bình hứng · chưa lắp' };
    return it;
  });

/* Lấy cụm phễu chiết và cốc hứng lớp nước từ khuôn chuẩn banLapBo */
const boPheuChiet = () =>
  banLapBo({ x: 0, bep: false, sinhHan: false, chiet: true, pheuCap: CAP_BINH_ML })
    .filter((it) => it.tram === 'chiet')
    .map((it) => {
      if (it.id === 'pheu') {
        return { ...it, id: 'sep', at: [0, 0.05], opts: { cap: CAP_BINH_ML }, tag: 'Phễu chiết 100 mL · khoá đóng' };
      }
      if (it.id === 'cocHung') {
        return {
          ...it,
          id: 'cNuoc',
          at: [0.85, 0.05],
          opts: { vessel: true, cap: CAP_BINH_ML, h: COC_NUOC_H, fill: 0, khoi: true },
          tag: 'Cốc lớp nước · rỗng',
        };
      }
      return it;
    });

/* Bật / tắt các việc trên bàn chiet theo bước đang mở (bước 3 hoặc bước 4) và phương án đang chọn */
const VIEC_BUOC_3 = [
  'chonCachChiet3',
  'dongMau3',
  'rotMau3',
  'dongHex3_1a',
  'dongHex3_1b',
  'rotHex3_1',
  'lac3_1',
  'xaAp3_1',
  'xaNuoc3_1',
  'rotChiet3_1',
  'rotLai3_2',
  'dongHex3_2',
  'rotHex3_2',
  'lac3_2',
  'xaAp3_2',
  'xaNuoc3_2',
  'rotChiet3_2',
];

const VIEC_BUOC_4 = [
  'chonVo4',
  'chonSoLan4',
  'dongMau4',
  'rotMau4',
  'dongHex4_1a',
  'dongHex4_1b',
  'rotHex4_1',
  'lac4_1',
  'xaAp4_1',
  'xaNuoc4_1',
  'rotChiet4_1',
  'rotLai4_2',
  'dongHex4_2a',
  'dongHex4_2b',
  'rotHex4_2',
  'lac4_2',
  'xaAp4_2',
  'xaNuoc4_2',
  'rotChiet4_2',
];

export function dongBoViecChiet(B) {
  if (!B || !B.off) return;
  const setViec = (sid, bat) => {
    if (bat) B.off.delete(sid);
    else B.off.add(sid);
  };
  const laSat = laBuocSatHach(B);
  if (!laSat) {
    VIEC_BUOC_4.forEach((sid) => setViec(sid, false));
    const soLan = Number(B.level.soLan) || 1;
    setViec('chonCachChiet3', true);
    setViec('dongMau3', true);
    setViec('rotMau3', true);
    setViec('dongHex3_1a', soLan === 1);
    setViec('dongHex3_1b', soLan === 2);
    setViec('rotHex3_1', true);
    setViec('lac3_1', true);
    setViec('xaAp3_1', true);
    setViec('xaNuoc3_1', true);
    setViec('rotChiet3_1', true);
    const chuKi2 = soLan === 2;
    ['rotLai3_2', 'dongHex3_2', 'rotHex3_2', 'lac3_2', 'xaAp3_2', 'xaNuoc3_2', 'rotChiet3_2'].forEach((sid) => setViec(sid, chuKi2));
  } else {
    VIEC_BUOC_3.forEach((sid) => setViec(sid, false));
    const vHex4 = Number(B.level.vHex4) || 10;
    const soLan4 = Number(B.level.soLan4) || 1;
    setViec('chonVo4', true);
    setViec('chonSoLan4', true);
    setViec('dongMau4', true);
    setViec('rotMau4', true);
    setViec('dongHex4_1a', vHex4 === 10);
    setViec('dongHex4_1b', vHex4 === 20);
    setViec('rotHex4_1', true);
    setViec('lac4_1', true);
    setViec('xaAp4_1', true);
    setViec('xaNuoc4_1', true);
    setViec('rotChiet4_1', true);
    const chuKi2 = soLan4 === 2;
    setViec('rotLai4_2', chuKi2);
    setViec('dongHex4_2a', chuKi2 && vHex4 === 10);
    setViec('dongHex4_2b', chuKi2 && vHex4 === 20);
    ['rotHex4_2', 'lac4_2', 'xaAp4_2', 'xaNuoc4_2', 'rotChiet4_2'].forEach((sid) => setViec(sid, chuKi2));
  }
}

export function taoDongCat(B) {
  const pct0 = Number(B.level.phanTramDau) || 25;
  const moc = B.level.mocNgat || 'bac_dau';
  const sim = B.data.sim || moPhongChungCat(pct0, moc, P_BEP_W);
  const tenMoc = moc === 'qua_bac' ? 'Sang bậc H₂O · 99,0 °C' : 'Vừa rời bậc C₂H₅OH';
  const c1 = `C₂H₅OH ${pct0} % (${fmt(V0_CAT, 1)} mL)`;
  const c2 = tenMoc;
  const c3 = `${fmt(sim.vCat, 1)} mL`;
  const c4 = `${fmt(sim.pctCat, 1)} %`;
  const c5 = `${fmt(sim.pctCon, 1)} % (còn ${fmt(sim.vCon, 1)} mL)`;
  return {
    key: `cat_${pct0}_${moc}`,
    phanTramDau: pct0,
    mocNgat: moc,
    level: { phanTramDau: pct0, mocNgat: moc },
    vCat: sim.vCat,
    pctCat: sim.pctCat,
    vCon: sim.vCon,
    pctCon: sim.pctCon,
    tKetThuc: sim.tKetThuc,
    points: sim.points,
    b2_c1: c1,
    b2_c2: c2,
    b2_c3: c3,
    b2_c4: c4,
    b2_c5: c5,
    cells: [c1, c2, c3, c4, c5],
  };
}

export function taoDongChiet3(B) {
  const soLan = Number(B.level.soLan) || 1;
  const vMoiLan = soLan === 1 ? 20 : 10;
  const kq = chietNhieuLan(MAU_A.vNuoc, MAU_A.m0, vMoiLan, soLan, KD_CAR);
  const c1 = soLan === 1 ? '1 lần × 20,0 mL' : '2 lần × 10,0 mL';
  const c2 = `${fmt(kq.hieuSuat, 1)} %`;
  const c3 = `${fmt(kq.mChiet, 2)} mg`;
  const c4 = `${fmt(kq.pctCon, 1)} % (${fmt(kq.mCon, 2)} mg)`;
  return {
    key: `chiet3_${soLan}`,
    soLan,
    vMoiLan,
    level: { soLan },
    hieuSuat: kq.hieuSuat,
    mChiet: kq.mChiet,
    mCon: kq.mCon,
    pctCon: kq.pctCon,
    b3_c1: c1,
    b3_c2: c2,
    b3_c3: c3,
    b3_c4: c4,
    cells: [c1, c2, c3, c4],
  };
}

export function taoDongChiet4(B, seq = 1) {
  const vHex4 = Number(B.level.vHex4) || 10;
  const soLan4 = Number(B.level.soLan4) || 1;
  const seed = (B.opts && B.opts.seed) || B.data.seed || 1;
  const mt = mucTieu(seed);
  const kq = chietNhieuLan(MAU_B.vNuoc, MAU_B.m0, vHex4, soLan4, KD_CAR);
  const dat = datDichChiet(kq.hieuSuat, mt);
  const c1 = `${soLan4} lần × ${fmt(vHex4, 1)} mL`;
  const c2 = `${fmt(kq.vTongHex, 1)} mL`;
  const c3 = `${fmt(kq.hieuSuat, 1)} %`;
  const c4 = `${fmt(mt.lo, 1)}–${fmt(mt.hi, 1)} % · ${dat ? 'Đạt' : 'Chưa đạt'}`;
  return {
    key: `sat_${seed}_${soLan4}x${vHex4}_${seq}`,
    seed,
    vHex4,
    soLan4,
    vTongHex: kq.vTongHex,
    hieuSuat: kq.hieuSuat,
    mChiet: kq.mChiet,
    mtLo: mt.lo,
    mtHi: mt.hi,
    dat,
    level: { vHex4, soLan4 },
    b4_c1: c1,
    b4_c2: c2,
    b4_c3: c3,
    b4_c4: c4,
    cells: [c1, c2, c3, c4],
  };
}

export const meta = {
  id: 'h11_chung_cat_chiet',
  grade: 'Hoá 11',
  book: {
    code: 'CHEM11-05',
    series: 'Kết nối tri thức',
    chapter: 3,
    chapterTitle: 'Đại cương về hoá học hữu cơ',
    lesson: 11,
    lessonTitle: 'Phương pháp tách biệt và tinh chế hợp chất hữu cơ',
    pages: '64; 66',
  },
  title: 'Chưng cất và chiết: tách hợp chất hữu cơ bằng cách nào?',
  equation: 'C₂H₅OH(l) → C₂H₅OH(g) → C₂H₅OH(l) · C₄₀H₅₆(H₂O) ⇌ C₄₀H₅₆(C₆H₁₄)',
  layout: 'full',
  chain: [
    ['Chưng cất thường', 'hứng ở bậc sôi gần 78,4 °C thu dịch cất giàu C₂H₅OH'],
    ['Chiết lỏng – lỏng', 'C₄₀H₅₆ chuyển từ nước sang lớp C₆H₁₄ nhẹ hơn ở trên'],
    ['Vì sao hiệu quả hơn', 'chênh lệch độ bay hơi và định luật phân bố K_D khi chia nhỏ dung môi'],
    ['Sát hạch', 'chọn thể tích và số lần chiết đạt mục tiêu thu hồi'],
  ],
  mainQuestion:
    'Khi nào dùng phương pháp chưng cất và khi nào dùng phương pháp chiết lỏng – lỏng để tách hợp chất hữu cơ, và vì sao cắt phân đoạn ngay khi nhiệt độ hơi rời bậc sôi hay chia nhỏ dung môi chiết nhiều lần lại nâng cao độ tinh khiết và hiệu suất tách?',
  disclaimer:
    'Bản dựng thử, chưa có giáo viên duyệt. Thí nghiệm theo bài 11 Hoá 11 Kết nối tri thức (lấy qua mô tả của dự án, chưa đối chiếu trực tiếp sách in). Đường nhiệt độ hơi đơn giản hoá theo STEMLabs; K_D đặt nhỏ để thấy rõ khác biệt giữa chiết 1 lần và 2 lần. Phần trăm C₂H₅OH đầu và nồng độ mẫu C₄₀H₅₆ do bài tự đặt trong miền tham số của dự án.',
};

export const steps = [
  {
    short: 'Xem cả phòng',
    bench: null,
    link: [0, 1],
    q: 'Một bình đựng hỗn hợp C₂H₅OH tan lẫn hoàn toàn trong nước, bình kia đựng C₄₀H₅₆ màu cam phân tán trong nước. Vì sao không thể dùng cùng một bộ dụng cụ để tách cả hai bình?',
    todo: 'Kéo để xoay nhìn quanh phòng, hoặc chạm vào từng bàn để tới gần xem bộ chưng cất có ống sinh hàn và bộ phễu chiết trên giá vòng.',
  },
  {
    short: 'Chưng cất',
    bench: 'cat',
    link: 0,
    eq: 'C₂H₅OH(l) → C₂H₅OH(g) → C₂H₅OH(l)',
    cond: '50,0 mL hỗn hợp C₂H₅OH – H₂O · đá bọt + nước sinh hàn vào dưới – ra trên · đun bếp điện 300 W · so ngừng lúc rời bậc C₂H₅OH và đun tới 99,0 °C',
    cols: ['Hỗn hợp đầu', 'Chế độ ngắt', 'V dịch cất (mL)', '% C₂H₅OH dịch cất', '% C₂H₅OH còn lại'],
    q: 'Khi đun 50,0 mL hỗn hợp C₂H₅OH – H₂O, nhiệt độ hơi ở nhánh bình cất thay đổi ra sao, và ngừng thu ngay khi nhiệt độ hơi vừa rời bậc sôi C₂H₅OH khác gì với đun tiếp lên 99,0 °C?',
    todo: 'Chọn hỗn hợp C₂H₅OH – H₂O rót 50 mL vào bình cất, chọn thời điểm ngừng thu, gắp đá bọt thả vào bình, lắp ống sinh hàn rồi lắp bình hứng, mở nước làm lạnh vào dưới – ra trên, bật bếp điện 300 W, sau đó thôi đun chờ nguội rồi khoá nước. Chạy đủ cả hai chế độ ngắt trên mẫu 25 % để so sánh.',
  },
  {
    short: 'Chiết lỏng – lỏng',
    bench: 'chiet',
    link: 1,
    eq: 'C₄₀H₅₆(H₂O) ⇌ C₄₀H₅₆(C₆H₁₄)',
    cond: '40,0 mL C₄₀H₅₆/H₂O mẫu A (0,100 g/L) · cùng tổng 20,0 mL C₆H₁₄ (K_D = 6,0) · chỉ khác chiết 1 × 20,0 mL hay 2 × 10,0 mL',
    cols: ['Phương án (tổng 20 mL C₆H₁₄)', 'Đã chiết (%)', 'Thu được (mg)', 'Còn trong H₂O (%)'],
    q: 'Với cùng 40,0 mL hỗn hợp C₄₀H₅₆/H₂O và cùng tổng 20,0 mL C₆H₁₄, chiết một lần hết 20,0 mL hay chia đôi chiết hai lần mỗi lần 10,0 mL thu được nhiều C₄₀H₅₆ hơn?',
    todo: 'Chọn phương án, đong 40,0 mL mẫu A rót vào phễu chiết, đong C₆H₁₄ rót vào phễu, đậy nút lắc đều, dốc ngược mở khoá xả áp, tháo nút trên rồi mở khoá đáy xả lớp nước dưới tới đúng ranh giới vào cốc, sau đó rót lớp C₆H₁₄ trên qua miệng phễu vào bình dịch chiết. Chạy đủ cả phương án 1 × 20,0 mL và 2 × 10,0 mL để đối chiếu.',
  },
  {
    short: 'Sát hạch',
    bench: 'chiet',
    link: 3,
    eq: 'C₄₀H₅₆(H₂O) ⇌ C₄₀H₅₆(C₆H₁₄)',
    cond: (B) => {
      const mt = mucTieu((B && B.opts && B.opts.seed) || (B && B.data && B.data.seed) || 1);
      return `30,0 mL C₄₀H₅₆/H₂O mẫu B · chiết bằng C₆H₁₄ (K_D = 6,0) · mục tiêu thu hồi ${fmt(mt.lo, 1)}–${fmt(mt.hi, 1)} %`;
    },
    cols: ['Cấu hình đã chạy', 'Tổng C₆H₁₄ (mL)', 'Hiệu suất thu hồi (%)', 'Mục tiêu · Kết quả'],
    q: 'Với 30,0 mL hỗn hợp C₄₀H₅₆/H₂O mẫu B (K_D = 6,0), hãy chọn thể tích C₆H₁₄ mỗi lần và số lần chiết lặp để hiệu suất thu hồi nằm đúng trong khoảng mục tiêu của đề mà không dùng dư dung môi.',
    todo: 'Tính theo quy luật phân bố, chọn thể tích C₆H₁₄ mỗi lần và số lần chiết, rồi thực hiện trọn vẹn quy trình đong, rót, lắc, xả áp, tháo nút xả lớp dưới và rót dịch chiết trên phễu chiết để chấm kết quả.',
  },
];

export const MIX = {
  parts: [
    {
      name: 'Đặt vấn đề',
      sub: 'Quan sát bộ chưng cất thường và bộ phễu chiết',
      scenes: [{ n: 'Khám phá phòng thí nghiệm', steps: [0] }],
    },
    {
      name: 'Tiến hành thí nghiệm',
      sub: 'Hai phương pháp tách hợp chất hữu cơ độc lập',
      kind: 'rieng',
      chot: 'doc',
      scenes: [
        {
          steps: [1],
          n: 'Chưng cất thường hỗn hợp C₂H₅OH – H₂O',
          sub: 'Bậc nhiệt độ hơi gần 78,4 °C · so vừa rời bậc và 99,0 °C',
          cot: ['b2_c1', 'b2_c2', 'b2_c3', 'b2_c4', 'b2_c5'],
        },
        {
          steps: [2],
          n: 'Chiết C₄₀H₅₆ từ nước sang C₆H₁₄',
          sub: 'Cùng tổng 20,0 mL C₆H₁₄ · so 1 × 20,0 mL và 2 × 10,0 mL',
          cot: ['b3_c1', 'b3_c2', 'b3_c3', 'b3_c4'],
        },
      ],
      sum: 'Chưng cất thường tách hỗn hợp lỏng tan lẫn bằng cách thu phân đoạn hơi trên bậc nhiệt độ sôi thấp hơn (gần 78,4 °C với C₂H₅OH) trước khi nhiệt độ hơi tăng vọt; chiết lỏng – lỏng rút chất hữu cơ sang lớp dung môi không trộn lẫn (C₆H₁₄ nổi ở trên) và đạt hiệu suất cao hơn khi chia nhỏ dung môi chiết nhiều lần.',
    },
    {
      name: 'Giải thích',
      sub: 'Nhiệt độ hơi ở nhánh bình cất và quy luật phân bố K_D',
      chot: 'doc',
      scenes: [
        {
          n: 'Vì sao cắt đúng bậc sôi và chia nhỏ dung môi chiết nhiều lần?',
          id: 'vi-sao',
          giai: {
            buoc: 1,
            q: 'Vì sao bầu nhiệt kế phải đặt ngang nhánh bình cất và nước sinh hàn phải vào từ cửa dưới, và vì sao chia nhỏ dung môi để chiết nhiều lần lại tách được nhiều chất tan hơn chiết một lần?',
            doc: [
              'Trong chưng cất thường, đại lượng quyết định thành phần giọt dịch cất đang chảy vào bình hứng là nhiệt độ của luồng hơi vừa đi vào nhánh ống sinh hàn, không phải nhiệt độ hỗn hợp lỏng đang sôi ở đáy bình. Vì vậy bầu nhiệt kế phải đặt đúng ngang nhánh bình cất (nếu cắm tụt xuống dịch sôi sẽ đọc cao hơn nhiệt độ hơi; nếu kéo quá cao trên nhánh sẽ đọc thấp hơn thực tế). Đồng thời, nước làm lạnh bắt buộc vào từ cửa dưới và ra ở cửa trên để nước choán đầy toàn bộ áo sinh hàn và chảy ngược chiều với luồng hơi nóng, giúp ngưng tụ triệt để hơi C₂H₅OH dễ cháy.',
              'Trong chiết lỏng – lỏng, chất tan phân bố giữa hai pha không trộn lẫn theo tỉ số nồng độ không đổi K_D = C_hữu_cơ / C_nước. Với 40,0 mL nước và K_D = 6,0, dùng gộp cả 20,0 mL C₆H₁₄ một lần để lại phần chưa tách q₁ = 40 / (40 + 6 × 20) = 0,25 (còn 25,0 %, thu 75,0 %). Khi chia đôi thành 2 lần × 10,0 mL, lần đầu để lại q = 40 / (40 + 6 × 10) = 0,40, và lần thứ hai tiếp xúc với C₆H₁₄ mới tinh khiết tiếp tục kéo phần còn lại xuống q₂ = 0,40 × 0,40 = 0,16 (chỉ còn 16,0 %, thu gộp 84,0 %).',
            ],
            luu: 'Xem lại đường cong nhiệt độ hơi có bậc gần 78,4 °C ở tab Đồ thị và đối chiếu bảng kết quả của hai bàn ở tab Số liệu.',
          },
        },
      ],
      sum: 'Đặt bầu nhiệt kế ngang nhánh bình cất, dẫn nước sinh hàn ngược chiều từ dưới lên trên và vận dụng quy luật phân bố q_n = [V_n / (V_n + K_D·V_o)]ⁿ là cơ sở khoa học để điều khiển độ tinh khiết và hiệu suất tách.',
    },
    {
      name: 'Vận dụng',
      sub: 'Chọn chế độ chiết đạt khoảng hiệu suất mục tiêu',
      scenes: [
        {
          steps: [3],
          n: 'Chọn chế độ chiết đạt mục tiêu thu hồi',
          sub: '30,0 mL mẫu B (K_D = 6,0) · không dùng dư dung môi C₆H₁₄',
          cot: ['b4_c1', 'b4_c2', 'b4_c3', 'b4_c4'],
        },
      ],
      sum: 'Từ hệ số phân bố K_D và thể tích mẫu nước, tính được ngay chế độ chiết vừa đạt hiệu suất mục tiêu vừa tiết kiệm dung môi hữu cơ.',
    },
  ],
  tu: [
    [
      'Chưng cất thường',
      'Phương pháp tách các chất lỏng tan lẫn vào nhau nhưng có nhiệt độ sôi khác nhau đáng kể bằng cách đun sôi cho chất dễ bay hơi hoá hơi trước rồi làm lạnh ngưng tụ ở ống sinh hàn.',
    ],
    [
      'Bậc nhiệt độ hơi',
      'Đoạn đường cong nhiệt độ hơi gần như nằm ngang sát điểm sôi của cấu tử dễ bay hơi (gần 78,4 °C với C₂H₅OH trong mô hình); khi chất dễ bay hơi vơi đi, đường nhiệt độ rời bậc và tăng vọt về 100,0 °C.',
    ],
    [
      'Hỗn hợp đẳng phí',
      'Hỗn hợp C₂H₅OH – H₂O ở 95,6 % khối lượng (khoảng 97 % thể tích) C₂H₅OH sôi ở 78,2 °C có thành phần hơi bằng đúng thành phần lỏng, nên chưng cất thường không vượt qua được giới hạn đẳng phí này.',
    ],
    [
      'Chiết lỏng – lỏng',
      'Phương pháp dùng một dung môi không trộn lẫn với dung môi ban đầu (như C₆H₁₄ không tan trong H₂O) để rút chất tan hữu cơ (C₄₀H₅₆) sang pha dung môi hoà tan nó tốt hơn.',
    ],
    [
      'Hệ số phân bố K_D',
      'Tỉ số nồng độ chất tan trong pha hữu cơ so với trong pha nước khi hai lớp đạt cân bằng ở nhiệt độ không đổi (trong bài đặt K_D = 6,0 cho hệ C₄₀H₅₆ giữa C₆H₁₄ và H₂O).',
    ],
  ],
  tongKet:
    'Chưng cất và chiết lỏng – lỏng tách hợp chất hữu cơ dựa trên hai nguyên lý vật lý khác nhau: chưng cất tách các chất lỏng tan lẫn có nhiệt độ sôi khác nhau bằng cách hoá hơi rồi ngưng tụ và ngắt đúng lúc nhiệt độ hơi rời bậc sôi ở nhánh bình cất, còn chiết dùng dung môi không trộn lẫn (như C₆H₁₄) để rút chất tan (như C₄₀H₅₆) qua phễu chiết, trong đó chia nhỏ dung môi chiết lặp nhiều lần luôn cho hiệu suất thu hồi cao hơn dùng gộp một lần.',
};

/* Chuẩn bị màu hai lớp trong phễu chiết khi lắc và sau khi lắc */
function capNhatHaiLopSauLac(B, vNuoc, m0Mg, vHex, lan) {
  const kq = chietNhieuLan(vNuoc, m0Mg, vHex, lan, KD_CAR);
  const ck = kq.chuKi[lan - 1];
  B.data.ketQuaChiet = kq;
  B.data.chuKiHienTai = ck;
  B.vessel.sep.tint(ck.mauNuoc, 1, { opacity: OPACITY_LOP_CHIET });
  B.vessel.sep.layer(ck.kLayer, ck.mauHex, OPACITY_LOP_CHIET);
}

export const lab = {
  id: 'h11_chung_cat_chiet',
  grade: 'Hoá 11',
  title: meta.title,
  mode3d: {
    room: true,
    overview: { target: [0, 2.0, -1.0], w: 19.0, h: 12.0, el: 22, az: 0, fov: 38, maxDist: 62, cy: 0.5 },
    props: [
      { kind: 'stool', at: [-5.6, 0.2] },
      { kind: 'stool', at: [5.6, 0.2] },
    ],
  },
  benches: [
    /* ---------- Bàn 1 · cat: Chưng cất thường hỗn hợp C₂H₅OH – H₂O (bước 2) ---------- */
    {
      id: 'cat',
      name: 'Bàn 1 · Chưng cất thường C₂H₅OH – H₂O',
      short: 'Chưng cất',
      color: '#0e7490',
      at: [...BAN_CAT_AT],
      ref: { phanTramDau: 25, mocNgat: 'bac_dau' },
      closeup: true,
      closeupHold: CLOSEUP_HOLD_GIAY,
      eq: steps[1].eq,
      cond: steps[1].cond,
      cols: steps[1].cols,
      text: 'Bình cầu nhánh 100 mL đứng trên bếp điện 300 W có nhiệt kế đặt ngang nhánh, gắn trực tiếp ống sinh hàn thẳng (nước vào dưới – ra trên) và bình hứng dịch cất.',
      note: 'C₂H₅OH dễ bay hơi và rất dễ cháy: tuyệt đối không đun bằng ngọn lửa trần (dùng bếp điện), thả đá bọt chống sôi trào, không đậy kín hoàn toàn đầu ra; mở nước sinh hàn trước khi đun và chỉ khoá nước sau khi đã thôi đun, để nguội.',
      view: { target: [0.2, 1.35, 0.2], w: 8.6, h: 3.5, el: 23, az: -4 },
      rinse: rinse(WASTE_CAT_ML),
      items: [
        ...boChungCat(),
        { id: 'thCat', kind: 'thermo', in: 'distill', at: [...THERMO_AT] },
        { id: 'stones', kind: 'dish', at: [-1.7, 1.45], opts: { form: 'vien', color: MAU_DA_BOT }, tag: 'Đá bọt · 2 viên', lop: 'truoc' },
        { id: 'tongs', kind: 'tongs', at: [-1.15, 1.45], tag: 'Kẹp gắp', lop: 'truoc' },
        KE,
        {
          id: 'eth25',
          kind: 'bottle',
          at: [-2.1, -1.6],
          opts: { title: 'C₂H₅OH', sub: '25 % (V/V)', name: 'Ethanol 25% aqueous mixture' },
          tag: 'C₂H₅OH 25 % · trong H₂O',
          lop: 'sau',
          tram: 'mau',
        },
        {
          id: 'eth50',
          kind: 'bottle',
          at: [-1.3, -1.6],
          opts: { title: 'C₂H₅OH', sub: '50 % (V/V)', name: 'Ethanol 50% aqueous mixture' },
          tag: 'C₂H₅OH 50 % · trong H₂O',
          lop: 'sau',
          tram: 'mau',
        },
        SINK,
        WASH,
        WASTE,
      ],
      init(B) {
        B.data.sim = null;
        B.data.tHienTai = 0;
        B.data.nuocMo = false;
        B.data.canhBaoChuaMoNuoc = false;
        B.data.dangDun = false;
        B.data.daDunXong = false;
        B.data.daNguoi = false;
        B.data.daKhoaNuoc = false;
        B.temp('thCat', T_PHONG);
        B.temp('plate', T_PHONG);
        if (B.nuoc) B.nuoc('cond', false);
        if (B.ngung) B.ngung('cond', 0);
        B.fizz('distill', 0);
        B.canhBao(null);
        this.chem.show(B);
      },
      touch(B, itemId) {
        if (itemId === 'recv' && !B.st.lapSinhHan) {
          return 'Chưa lắp ống sinh hàn thẳng vào nhánh bình cất: hãy lắp ống sinh hàn trước khi lắp bình hứng (G4.2).';
        }
        if (itemId === 'plate' && B.st.lapBinhHung && !B.st.dunCat && !B.data.nuocMo) {
          B.data.canhBaoChuaMoNuoc = true;
          B.d.chem.show(B);
          return 'Chưa mở nước làm lạnh ống sinh hàn: hơi C₂H₅OH dễ cháy sẽ thoát ra ngoài mà không ngưng tụ (G4.3).';
        }
        if (itemId === 'cond' && B.data.nuocMo && (B.data.dangDun || !B.data.daNguoi)) {
          return 'Chưa thể khoá nước sinh hàn khi đang đun hoặc bình cất còn nóng: phải thôi đun và chờ bình cất nguội trước (G4.3).';
        }
        return null;
      },
      steps: [
        {
          id: 'chonHonHop',
          role: 'choose',
          var: 'phanTramDau',
          verb: 'pour',
          into: ['distill'],
          fill: (B) => [0, B.vessel.distill.fillOf(V0_CAT)],
          label: 'Chọn hỗn hợp C₂H₅OH – H₂O và rót 50 mL vào bình cất',
          options: [
            { v: 25, item: 'eth25', label: 'C₂H₅OH 25 %' },
            { v: 50, item: 'eth50', label: 'C₂H₅OH 50 %' },
          ],
          apply(B) {
            B.vessel.distill.tint(MAU_TRONG_SUOT, 1, { opacity: OPACITY_TRONG });
            B.d.chem.show(B);
          },
        },
        {
          id: 'chonMocNgat',
          role: 'choose',
          var: 'mocNgat',
          repeat: true,
          until: 'dunCat',
          needs: ['chonHonHop'],
          verb: 'none',
          label: 'Chọn thời điểm ngừng thu dịch cất',
          options: [
            { v: 'bac_dau', label: 'Vừa rời bậc C₂H₅OH' },
            { v: 'qua_bac', label: 'Sang bậc H₂O · 99,0 °C' },
          ],
          apply(B) {
            B.d.chem.show(B);
          },
        },
        {
          id: 'thaDaBot',
          role: 'prepare',
          verb: 'drop',
          tool: 'tongs',
          pieces: [['stones', 'distill']],
          solid: { form: 'vien', color: MAU_DA_BOT },
          needs: ['chonHonHop'],
          label: 'Dùng kẹp gắp 2 viên đá bọt thả vào bình cất',
          apply(B) {
            B.d.chem.show(B);
          },
        },
        {
          id: 'lapSinhHan',
          role: 'prepare',
          verb: 'assemble',
          item: 'cond',
          to: 'distill',
          needs: ['thaDaBot'],
          label: 'Lắp ống sinh hàn thẳng vào nhánh bình cất',
          apply(B) {
            B.d.chem.show(B);
          },
        },
        {
          id: 'lapBinhHung',
          role: 'prepare',
          verb: 'assemble',
          item: 'recv',
          to: 'cond',
          needs: ['lapSinhHan'],
          label: 'Lắp bình hứng vào đầu ra ống sinh hàn',
          apply(B) {
            B.d.chem.show(B);
          },
        },
        {
          id: 'moNuoc',
          role: 'prepare',
          verb: 'press',
          item: 'cond',
          optional: true,
          due: (B) => !!B.st.lapBinhHung && !B.st.moNuoc && !B.st.dunCat,
          needs: ['lapBinhHung'],
          label: 'Mở khoá nước làm lạnh ống sinh hàn',
          apply(B) {
            B.data.nuocMo = true;
            B.data.canhBaoChuaMoNuoc = false;
            if (B.nuoc) B.nuoc('cond', true);
            B.d.chem.show(B);
          },
        },
        {
          id: 'dunCat',
          role: 'start',
          verb: 'warm',
          item: 'plate',
          vessel: 'distill',
          temp: T_BEP_DUN,
          needs: ['lapBinhHung'],
          label: 'Bật bếp điện 300 W đun sôi và hứng dịch cất',
          guard(B) {
            const mo = B.data.nuocMo && (!B.nuocMo || B.nuocMo('cond'));
            if (!mo) {
              B.data.canhBaoChuaMoNuoc = true;
              B.d.chem.show(B);
              return 'Chưa mở nước làm lạnh ống sinh hàn: hơi C₂H₅OH dễ cháy sẽ thoát ra ngoài mà không ngưng tụ (G4.3).';
            }
            return null;
          },
          apply(B) {
            const pct0 = Number(B.level.phanTramDau) || 25;
            const moc = B.level.mocNgat || 'bac_dau';
            B.data.sim = moPhongChungCat(pct0, moc, P_BEP_W);
            B.data.tHienTai = 0;
            B.data.dangDun = true;
            B.data.daDunXong = false;
            B.data.daNguoi = false;
            B.temp('plate', T_BEP_DUN);
            B.vessel.recv.tint(MAU_TRONG_SUOT, 1, { opacity: OPACITY_TRONG });
            B.d.chem.show(B);
          },
        },
        {
          id: 'tatBepNguoi',
          role: 'prepare',
          verb: 'press',
          item: 'plate',
          needs: ['dunCat'],
          label: 'Thôi đun và chờ bình cất nguội',
          apply(B) {
            B.data.dangDun = false;
            B.data.daDunXong = true;
            B.data.daNguoi = true;
            if (B.data.sim) B.data.tHienTai = B.data.sim.tKetThuc;
            B.fizz('distill', 0);
            if (B.ngung) B.ngung('cond', 0);
            B.temp('plate', T_PHONG);
            B.temp('thCat', T_NGUOI);
            B.d.chem.show(B);
          },
        },
        {
          id: 'khoaNuoc',
          role: 'prepare',
          verb: 'press',
          item: 'cond',
          needs: ['tatBepNguoi'],
          label: 'Khoá nước sinh hàn sau khi bình đã nguội',
          guard(B) {
            if (B.data.dangDun || !B.data.daNguoi) {
              return 'Chưa thể khoá nước sinh hàn khi bình cất còn nóng: phải thôi đun và chờ bình cất nguội trước (G4.3).';
            }
            return null;
          },
          apply(B) {
            B.data.nuocMo = false;
            B.data.daKhoaNuoc = true;
            if (B.nuoc) B.nuoc('cond', false);
            if (B.ngung) B.ngung('cond', 0);
            const row = taoDongCat(B);
            B.run = { t: B.data.sim ? B.data.sim.tKetThuc : 1, done: true, row };
            B.d.chem.show(B);
            if (B.d.onCatHoanTat) B.d.onCatHoanTat(B, row);
          },
        },
      ],
      chem: {
        speed: SPEED_CAT,
        show(B) {
          const pct0 = Number(B.level.phanTramDau) || 25;
          const sim = B.data.sim;
          const st = sim ? trangThaiCatTai(sim, B.data.tHienTai || 0) : null;

          B.tag(
            'plate',
            B.data.dangDun ? `Bếp điện · đang đun ${P_BEP_W} W` : B.st.tatBepNguoi ? 'Bếp điện · đã tắt' : 'Bếp điện · tắt',
          );

          if (!B.st.chonHonHop) {
            B.tag('distill', 'Bình cất · rỗng');
          } else if (!st) {
            B.tag('distill', `Bình cất · ${fmt(V0_CAT, 1)} mL C₂H₅OH ${pct0} %`);
          } else if (B.data.daDunXong || st.xong) {
            B.tag('distill', `Bình cất · còn ${fmt(st.vCon, 1)} mL (${fmt(st.pctCon, 1)} % C₂H₅OH)`);
          } else {
            B.tag('distill', `Bình cất · ${fmt(st.vCon, 1)} mL · ${fmt(st.temp, 1)} °C`);
          }

          if (B.data.canhBaoChuaMoNuoc && !B.data.nuocMo) {
            B.tag('cond', 'Sinh hàn · chưa mở nước!');
          } else if (!B.st.lapSinhHan) {
            B.tag('cond', 'Sinh hàn · chưa lắp');
          } else if (B.st.khoaNuoc) {
            B.tag('cond', 'Sinh hàn · đã khoá nước');
          } else if (B.data.nuocMo) {
            B.tag('cond', 'Sinh hàn · nước đang chảy');
          } else {
            B.tag('cond', 'Sinh hàn · nước khoá');
          }

          if (!B.st.lapBinhHung) {
            B.tag('recv', 'Bình hứng · chưa lắp');
          } else if (!st || st.vCat < 0.05) {
            B.tag('recv', 'Bình hứng · 0,0 mL');
          } else {
            B.tag('recv', `Bình hứng · ${fmt(st.vCat, 1)} mL · ${fmt(st.pctCat, 1)} % C₂H₅OH`);
          }

          B.tag('stones', B.st.thaDaBot ? 'Đá bọt · đã thả' : 'Đá bọt · 2 viên');
        },
        frame(B, t) {
          const sim = B.data.sim || moPhongChungCat(B.level.phanTramDau || 25, B.level.mocNgat || 'bac_dau', P_BEP_W);
          B.data.sim = sim;
          const tCap = Math.min(t, sim.tKetThuc);
          B.data.tHienTai = tCap;
          const st = trangThaiCatTai(sim, tCap);

          B.temp('thCat', st.temp);
          B.vessel.distill.setFill(B.vessel.distill.fillOf(st.vCon));
          B.vessel.recv.setFill(B.vessel.recv.fillOf(st.vCat));

          if (st.xong) {
            B.data.daDunXong = true;
            B.fizz('distill', 0.15);
            if (B.ngung) B.ngung('cond', 0.18, MAU_TRONG_SUOT);
            this.show(B);
            return { done: true, end: true };
          }

          const mucSoi = st.dangSoi ? FIZZ_CAT : 0.12 * (tCap / Math.max(1, sim.tSoi));
          B.fizz('distill', mucSoi);
          if (B.ngung) B.ngung('cond', st.dangSoi ? NGUNG_CAT : 0, MAU_TRONG_SUOT);
          this.show(B);
          return { done: false };
        },
        read(B) {
          const sim = B.data.sim;
          const st = sim ? trangThaiCatTai(sim, B.data.tHienTai || 0) : null;
          const tDoc = B.st.tatBepNguoi ? T_NGUOI : st ? st.temp : T_PHONG;
          const vCat = st ? st.vCat : 0;
          const pctCat = st && st.vCat >= 0.05 ? st.pctCat : 0;
          return {
            label: 'Nhiệt độ hơi ở nhánh bình cất',
            big: fmt(tDoc, 1),
            unit: '°C',
            cells: [
              ['V dịch cất', `${fmt(vCat, 1)} mL`],
              ['% C₂H₅OH dịch cất', st && st.vCat >= 0.05 ? `${fmt(pctCat, 1)} %` : '0,0 %'],
              ['Nước sinh hàn', B.data.nuocMo ? 'đang chảy' : 'đã khoá'],
            ],
          };
        },
      },
    },

    /* ---------- Bàn 2 · chiet: Chiết lỏng – lỏng C₄₀H₅₆ giữa H₂O và C₆H₁₄ (bước 3 và bước 4 Sát hạch) ---------- */
    {
      id: 'chiet',
      name: 'Bàn 2 · Chiết lỏng – lỏng C₄₀H₅₆ sang C₆H₁₄',
      short: 'Chiết lỏng – lỏng',
      color: '#c2410c',
      at: [...BAN_CHIET_AT],
      ref: { soLan: 1, vHex4: 10, soLan4: 1 },
      closeup: true,
      closeupHold: CLOSEUP_HOLD_GIAY,
      eq: steps[2].eq,
      cond: (B) => (laBuocSatHach(B) ? steps[3].cond(B) : steps[2].cond),
      cols: steps[2].cols,
      text: 'Phễu chiết 100 mL đặt trên giá vòng sắt kèm cốc hứng lớp nước dưới ở khoá đáy và bình tam giác 100 mL nhận lớp dịch chiết C₆H₁₄ nhẹ hơn rót qua miệng phễu.',
      note: 'C₆H₁₄ rất dễ cháy và gây độc thần kinh khi hít hơi lâu: làm nơi thông thoáng xa nguồn nhiệt, sau mỗi lần lắc phễu chiết phải dốc ngược mở khoá xả áp hơi dung môi; dung dịch đã dùng đổ vào cốc thải.',
      view: { target: [0.3, 1.35, 0.2], w: 8.4, h: 3.5, el: 23, az: 4 },
      rinse: rinse(WASTE_CHIET_ML),
      items: [
        ...boPheuChiet(),
        {
          id: 'cChiet',
          kind: 'flask',
          at: [1.7, 0.05],
          opts: { vessel: true, cap: CAP_BINH_ML },
          tag: 'Bình dịch chiết · rỗng',
          lop: 'giua',
          tram: 'chiet',
        },
        { id: 'cyl', kind: 'cylinder', at: [-1.1, 1.45], opts: { ...CYL_OPTS }, tag: 'Ống đong · 0 mL', lop: 'truoc' },
        KE,
        {
          id: 'bCar3',
          kind: 'bottle',
          at: [-2.1, -1.6],
          opts: {
            title: 'C₄₀H₅₆',
            sub: 'mẫu A · H₂O',
            name: 'Beta-carotene aqueous mixture A',
            content: mauSoHex(MAU_A.c0),
          },
          tag: 'C₄₀H₅₆/H₂O · mẫu A · 0,100 g/L',
          lop: 'sau',
          tram: 'mau',
          show: (B) => !laBuocSatHach(B),
        },
        {
          id: 'bCar4',
          kind: 'bottle',
          at: [-2.1, -1.6],
          opts: {
            title: 'C₄₀H₅₆',
            sub: 'mẫu B · H₂O',
            name: 'Beta-carotene aqueous mixture B',
            content: mauSoHex(MAU_B.c0),
          },
          tag: 'C₄₀H₅₆/H₂O · mẫu B',
          lop: 'sau',
          tram: 'mau',
          show: (B) => laBuocSatHach(B),
        },
        {
          id: 'bHex',
          kind: 'bottle',
          at: [-1.3, -1.6],
          opts: { title: 'C₆H₁₄', sub: 'tinh khiết', name: 'Hexane' },
          tag: 'C₆H₁₄ · dung môi chiết',
          lop: 'sau',
          tram: 'thu',
        },
        SINK,
        WASH,
        WASTE,
      ],
      init(B) {
        const laSat = laBuocSatHach(B);
        B.data.seed = laSat ? (B.opts && B.opts.seed) || 1 : null;
        B.data.khoa = false;
        B.data.chuaXaAp = false;
        B.data.daXaApVuaXong = false;
        B.data.canhBaoQuenXaAp = false;
        B.data.cylMl = 0;
        B.data.cylChat = '';
        B.data.sepPha = 'rong';
        B.data.lanDangChiet = 1;
        B.data.cNuocHienTai = 0;
        B.data.vChietHienTai = 0;
        B.data.daXongLuot = false;
        B.data.ketQuaChiet = null;
        B.data.chuKiHienTai = null;
        B.data.daDoiMauLac = false;
        B.vessel.sep.clear();
        B.vessel.sep.setFill(0);
        B.vessel.cNuoc.clear();
        B.vessel.cNuoc.setFill(0);
        B.vessel.cChiet.clear();
        B.vessel.cChiet.setFill(0);
        B.canhBao(null);
        dongBoViecChiet(B);
        this.chem.show(B);
      },
      steps: [
        /* ---------- Bộ việc của bước 3 (Chiết lỏng – lỏng mẫu A) ---------- */
        {
          id: 'chonCachChiet3',
          role: 'choose',
          var: 'soLan',
          repeat: true,
          until: 'dongMau3',
          verb: 'none',
          label: 'Chọn phương án chiết với tổng 20 mL C₆H₁₄',
          options: [
            { v: 1, label: '1 lần × 20,0 mL (đối chứng)' },
            { v: 2, label: '2 lần × 10,0 mL (thí nghiệm)' },
          ],
          apply(B) {
            dongBoViecChiet(B);
            B.d.chem.show(B);
          },
        },
        {
          id: 'dongMau3',
          role: 'choose',
          var: 'vMau3',
          verb: 'measure',
          item: 'bCar3',
          tool: 'cyl',
          n: 1,
          needs: ['chonCachChiet3'],
          label: 'Đong 40,0 mL hỗn hợp C₄₀H₅₆/H₂O mẫu A vào ống đong',
          options: [{ v: 40, label: '40,0 mL' }],
          apply(B) {
            B.data.cylMl = MAU_A.vNuoc;
            B.data.cylChat = 'mẫu A';
            B.d.chem.show(B);
          },
        },
        {
          id: 'rotMau3',
          role: 'prepare',
          verb: 'pour',
          item: 'cyl',
          into: ['sep'],
          drain: true,
          fill: (B) => [0, B.vessel.sep.fillOf(MAU_A.vNuoc)],
          needs: ['dongMau3'],
          label: 'Rót 40,0 mL mẫu A từ ống đong vào phễu chiết',
          apply(B) {
            B.data.cylMl = 0;
            B.data.cylChat = '';
            B.data.sepPha = 'nuoc';
            B.data.lanDangChiet = 1;
            B.vessel.sep.layer(0);
            B.vessel.sep.tint(mauLop(MAU_A.c0), 1, { opacity: OPACITY_LOP_CHIET });
            B.d.chem.show(B);
          },
        },
        {
          id: 'dongHex3_1a',
          role: 'choose',
          var: 'vHex3_1a',
          verb: 'measure',
          item: 'bHex',
          tool: 'cyl',
          n: 1,
          needs: ['rotMau3'],
          label: 'Đong 20,0 mL C₆H₁₄ vào ống đong',
          options: [{ v: 20, label: '20,0 mL' }],
          apply(B) {
            B.data.cylMl = 20;
            B.data.cylChat = 'C₆H₁₄';
            B.d.chem.show(B);
          },
        },
        {
          id: 'dongHex3_1b',
          role: 'choose',
          var: 'vHex3_1b',
          verb: 'measure',
          item: 'bHex',
          tool: 'cyl',
          n: 1,
          needs: ['rotMau3'],
          label: 'Đong 10,0 mL C₆H₁₄ lần 1 vào ống đong',
          options: [{ v: 10, label: '10,0 mL' }],
          apply(B) {
            B.data.cylMl = 10;
            B.data.cylChat = 'C₆H₁₄';
            B.d.chem.show(B);
          },
        },
        {
          id: 'rotHex3_1',
          role: 'prepare',
          verb: 'pour',
          item: 'cyl',
          into: ['sep'],
          drain: true,
          fill: (B) => {
            const vHex = (Number(B.level.soLan) || 1) === 1 ? 20 : 10;
            return [B.vessel.sep.fillOf(MAU_A.vNuoc), B.vessel.sep.fillOf(MAU_A.vNuoc + vHex)];
          },
          needs: ['rotMau3'],
          guard: (B) => (B.st.dongHex3_1a || B.st.dongHex3_1b ? null : 'Hãy đong C₆H₁₄ vào ống đong trước khi rót.'),
          label: 'Rót C₆H₁₄ từ ống đong vào phễu chiết (lần 1)',
          apply(B) {
            const vHex = (Number(B.level.soLan) || 1) === 1 ? 20 : 10;
            const k = vHex / (MAU_A.vNuoc + vHex);
            B.data.cylMl = 0;
            B.data.cylChat = '';
            B.data.sepPha = 'hai_lop_chua_lac';
            B.data.daDoiMauLac = false;
            B.vessel.sep.tint(mauLop(MAU_A.c0), 1, { opacity: OPACITY_LOP_CHIET });
            B.vessel.sep.layer(k, MAU_TRONG_SUOT, OPACITY_TRONG);
            B.d.chem.show(B);
          },
        },
        {
          id: 'lac3_1',
          role: 'prepare',
          verb: 'shake',
          item: 'sep',
          dur: DUR_LAC_PHEU,
          needs: ['rotHex3_1'],
          label: 'Đậy nút, lắc phễu chiết rồi để yên tách hai lớp (lần 1)',
          during(B, _o, k) {
            if (k >= 0.5 && !B.data.daDoiMauLac) {
              B.data.daDoiMauLac = true;
              const vHex = (Number(B.level.soLan) || 1) === 1 ? 20 : 10;
              capNhatHaiLopSauLac(B, MAU_A.vNuoc, MAU_A.m0, vHex, 1);
            }
          },
          apply(B) {
            const vHex = (Number(B.level.soLan) || 1) === 1 ? 20 : 10;
            capNhatHaiLopSauLac(B, MAU_A.vNuoc, MAU_A.m0, vHex, 1);
            B.data.sepPha = 'hai_lop_da_lac';
            B.data.chuaXaAp = true;
            B.data.daXaApVuaXong = false;
            B.data.canhBaoQuenXaAp = false;
            B.d.chem.show(B);
          },
        },
        {
          id: 'xaAp3_1',
          role: 'prepare',
          verb: 'vent',
          item: 'sep',
          optional: true,
          due: (B) => !!B.st.lac3_1 && !B.st.xaAp3_1 && !B.st.xaNuoc3_1,
          label: 'Dốc ngược phễu chiết, mở khoá xả áp (lần 1)',
          apply(B) {
            B.data.chuaXaAp = false;
            B.data.daXaApVuaXong = true;
            B.data.canhBaoQuenXaAp = false;
            B.d.chem.show(B);
          },
        },
        {
          id: 'xaNuoc3_1',
          role: 'prepare',
          verb: 'drain',
          item: 'sep',
          into: ['cNuoc'],
          needs: ['lac3_1'],
          label: 'Tháo nút trên, mở khoá đáy xả lớp nước dưới tới ranh giới (lần 1)',
          apply(B) {
            const vHex = (Number(B.level.soLan) || 1) === 1 ? 20 : 10;
            const kq = chietNhieuLan(MAU_A.vNuoc, MAU_A.m0, vHex, 1, KD_CAR);
            const ck = kq.chuKi[0];
            if (B.data.chuaXaAp) {
              B.data.canhBaoQuenXaAp = true;
              B.data.chuaXaAp = false;
            }
            B.data.daXaApVuaXong = false;
            B.data.sepPha = 'chi_hex';
            B.data.cNuocHienTai = MAU_A.vNuoc;
            B.data.chuKiHienTai = ck;
            B.vessel.cNuoc.setFill(B.vessel.cNuoc.fillOf(MAU_A.vNuoc));
            B.vessel.cNuoc.tint(ck.mauNuoc, 1, { opacity: OPACITY_LOP_CHIET });
            B.vessel.sep.layer(0);
            B.vessel.sep.setFill(B.vessel.sep.fillOf(vHex));
            B.vessel.sep.tint(ck.mauHex, 1, { opacity: OPACITY_LOP_CHIET });
            B.d.chem.show(B);
          },
        },
        {
          id: 'rotChiet3_1',
          role: 'prepare',
          verb: 'pour',
          item: 'sep',
          into: ['cChiet'],
          fill: (B) => {
            const vHex = (Number(B.level.soLan) || 1) === 1 ? 20 : 10;
            return [0, B.vessel.cChiet.fillOf(vHex)];
          },
          needs: ['xaNuoc3_1'],
          label: 'Rót lớp dịch chiết C₆H₁₄ ở trên qua miệng phễu vào bình',
          apply(B) {
            const soLan = Number(B.level.soLan) || 1;
            const vHex = soLan === 1 ? 20 : 10;
            const kq = chietNhieuLan(MAU_A.vNuoc, MAU_A.m0, vHex, 1, KD_CAR);
            const ck = kq.chuKi[0];
            B.vessel.sep.clear();
            B.vessel.sep.setFill(0);
            B.vessel.cChiet.setFill(B.vessel.cChiet.fillOf(vHex));
            B.vessel.cChiet.tint(ck.mauHexGop, 1, { opacity: OPACITY_LOP_CHIET });
            B.data.sepPha = 'rong';
            B.data.vChietHienTai = vHex;
            B.data.ketQuaChiet = kq;
            if (soLan === 1) {
              B.data.daXongLuot = true;
              const row = taoDongChiet3(B);
              B.run = { t: 1, done: true, row };
              B.d.chem.show(B);
              if (B.d.onChietHoanTat) B.d.onChietHoanTat(B, row, { laSat: false });
            } else {
              B.d.chem.show(B);
            }
          },
        },
        {
          id: 'rotLai3_2',
          role: 'prepare',
          verb: 'pour',
          item: 'cNuoc',
          into: ['sep'],
          fill: (B) => [0, B.vessel.sep.fillOf(MAU_A.vNuoc)],
          needs: ['rotChiet3_1'],
          label: 'Rót lớp nước từ cốc trở lại phễu chiết để chiết lần 2',
          apply(B) {
            const kq1 = chietNhieuLan(MAU_A.vNuoc, MAU_A.m0, 10, 1, KD_CAR);
            B.vessel.cNuoc.clear();
            B.vessel.cNuoc.setFill(0);
            B.data.cNuocHienTai = 0;
            B.data.sepPha = 'nuoc';
            B.data.lanDangChiet = 2;
            B.data.canhBaoQuenXaAp = false;
            B.vessel.sep.layer(0);
            B.vessel.sep.setFill(B.vessel.sep.fillOf(MAU_A.vNuoc));
            B.vessel.sep.tint(kq1.mauNuoc, 1, { opacity: OPACITY_LOP_CHIET });
            B.d.chem.show(B);
          },
        },
        {
          id: 'dongHex3_2',
          role: 'choose',
          var: 'vHex3_2',
          verb: 'measure',
          item: 'bHex',
          tool: 'cyl',
          n: 1,
          needs: ['rotLai3_2'],
          label: 'Đong 10,0 mL C₆H₁₄ lần 2 vào ống đong',
          options: [{ v: 10, label: '10,0 mL' }],
          apply(B) {
            B.data.cylMl = 10;
            B.data.cylChat = 'C₆H₁₄';
            B.d.chem.show(B);
          },
        },
        {
          id: 'rotHex3_2',
          role: 'prepare',
          verb: 'pour',
          item: 'cyl',
          into: ['sep'],
          drain: true,
          fill: (B) => [B.vessel.sep.fillOf(MAU_A.vNuoc), B.vessel.sep.fillOf(MAU_A.vNuoc + 10)],
          needs: ['dongHex3_2'],
          label: 'Rót 10,0 mL C₆H₁₄ lần 2 vào phễu chiết',
          apply(B) {
            const kq1 = chietNhieuLan(MAU_A.vNuoc, MAU_A.m0, 10, 1, KD_CAR);
            const k = 10 / (MAU_A.vNuoc + 10);
            B.data.cylMl = 0;
            B.data.cylChat = '';
            B.data.sepPha = 'hai_lop_chua_lac';
            B.data.daDoiMauLac = false;
            B.vessel.sep.tint(kq1.mauNuoc, 1, { opacity: OPACITY_LOP_CHIET });
            B.vessel.sep.layer(k, MAU_TRONG_SUOT, OPACITY_TRONG);
            B.d.chem.show(B);
          },
        },
        {
          id: 'lac3_2',
          role: 'prepare',
          verb: 'shake',
          item: 'sep',
          dur: DUR_LAC_PHEU,
          needs: ['rotHex3_2'],
          label: 'Đậy nút, lắc phễu chiết rồi để yên tách hai lớp (lần 2)',
          during(B, _o, k) {
            if (k >= 0.5 && !B.data.daDoiMauLac) {
              B.data.daDoiMauLac = true;
              capNhatHaiLopSauLac(B, MAU_A.vNuoc, MAU_A.m0, 10, 2);
            }
          },
          apply(B) {
            capNhatHaiLopSauLac(B, MAU_A.vNuoc, MAU_A.m0, 10, 2);
            B.data.sepPha = 'hai_lop_da_lac';
            B.data.chuaXaAp = true;
            B.data.daXaApVuaXong = false;
            B.data.canhBaoQuenXaAp = false;
            B.d.chem.show(B);
          },
        },
        {
          id: 'xaAp3_2',
          role: 'prepare',
          verb: 'vent',
          item: 'sep',
          optional: true,
          due: (B) => !!B.st.lac3_2 && !B.st.xaAp3_2 && !B.st.xaNuoc3_2,
          label: 'Dốc ngược phễu chiết, mở khoá xả áp (lần 2)',
          apply(B) {
            B.data.chuaXaAp = false;
            B.data.daXaApVuaXong = true;
            B.data.canhBaoQuenXaAp = false;
            B.d.chem.show(B);
          },
        },
        {
          id: 'xaNuoc3_2',
          role: 'prepare',
          verb: 'drain',
          item: 'sep',
          into: ['cNuoc'],
          needs: ['lac3_2'],
          label: 'Tháo nút trên, mở khoá đáy xả lớp nước dưới tới ranh giới (lần 2)',
          apply(B) {
            const kq = chietNhieuLan(MAU_A.vNuoc, MAU_A.m0, 10, 2, KD_CAR);
            const ck = kq.chuKi[1];
            if (B.data.chuaXaAp) {
              B.data.canhBaoQuenXaAp = true;
              B.data.chuaXaAp = false;
            }
            B.data.daXaApVuaXong = false;
            B.data.sepPha = 'chi_hex';
            B.data.cNuocHienTai = MAU_A.vNuoc;
            B.data.chuKiHienTai = ck;
            B.vessel.cNuoc.setFill(B.vessel.cNuoc.fillOf(MAU_A.vNuoc));
            B.vessel.cNuoc.tint(ck.mauNuoc, 1, { opacity: OPACITY_LOP_CHIET });
            B.vessel.sep.layer(0);
            B.vessel.sep.setFill(B.vessel.sep.fillOf(10));
            B.vessel.sep.tint(ck.mauHex, 1, { opacity: OPACITY_LOP_CHIET });
            B.d.chem.show(B);
          },
        },
        {
          id: 'rotChiet3_2',
          role: 'prepare',
          verb: 'pour',
          item: 'sep',
          into: ['cChiet'],
          fill: (B) => [B.vessel.cChiet.fillOf(10), B.vessel.cChiet.fillOf(20)],
          needs: ['xaNuoc3_2'],
          label: 'Rót lớp C₆H₁₄ lần 2 qua miệng phễu gộp vào bình dịch chiết',
          apply(B) {
            const kq = chietNhieuLan(MAU_A.vNuoc, MAU_A.m0, 10, 2, KD_CAR);
            B.vessel.sep.clear();
            B.vessel.sep.setFill(0);
            B.vessel.cChiet.setFill(B.vessel.cChiet.fillOf(20));
            B.vessel.cChiet.tint(kq.mauHexGop, 1, { opacity: OPACITY_LOP_CHIET });
            B.data.sepPha = 'rong';
            B.data.vChietHienTai = 20;
            B.data.ketQuaChiet = kq;
            B.data.daXongLuot = true;
            const row = taoDongChiet3(B);
            B.run = { t: 1, done: true, row };
            B.d.chem.show(B);
            if (B.d.onChietHoanTat) B.d.onChietHoanTat(B, row, { laSat: false });
          },
        },

        /* ---------- Bộ việc của bước 4 (Sát hạch trên 30,0 mL mẫu B) ---------- */
        {
          id: 'chonVo4',
          role: 'choose',
          var: 'vHex4',
          repeat: true,
          until: 'dongMau4',
          verb: 'none',
          label: 'Chọn thể tích C₆H₁₄ cho mỗi lần chiết',
          guard: (B) => (B.data.khoa ? CH4_SAI : null),
          options: [
            { v: 10, label: '10,0 mL mỗi lần', off: (B) => !!B.data.khoa || !!B.st.dongMau4 },
            { v: 20, label: '20,0 mL mỗi lần', off: (B) => !!B.data.khoa || !!B.st.dongMau4 },
          ],
          apply(B) {
            dongBoViecChiet(B);
            B.d.chem.show(B);
          },
        },
        {
          id: 'chonSoLan4',
          role: 'choose',
          var: 'soLan4',
          repeat: true,
          until: 'dongMau4',
          needs: ['chonVo4'],
          verb: 'none',
          label: 'Chọn số lần chiết lặp trên 30,0 mL mẫu B',
          guard: (B) => (B.data.khoa ? CH4_SAI : null),
          options: [
            { v: 1, label: '1 lần', off: (B) => !!B.data.khoa || !!B.st.dongMau4 },
            { v: 2, label: '2 lần', off: (B) => !!B.data.khoa || !!B.st.dongMau4 },
          ],
          apply(B) {
            dongBoViecChiet(B);
            B.d.chem.show(B);
          },
        },
        {
          id: 'dongMau4',
          role: 'choose',
          var: 'vMau4',
          verb: 'measure',
          item: 'bCar4',
          tool: 'cyl',
          n: 1,
          needs: ['chonSoLan4'],
          label: 'Đong 30,0 mL C₄₀H₅₆/H₂O mẫu B vào ống đong',
          options: [{ v: 30, label: '30,0 mL', off: (B) => !!B.data.khoa }],
          apply(B) {
            B.data.cylMl = MAU_B.vNuoc;
            B.data.cylChat = 'mẫu B';
            B.d.chem.show(B);
          },
        },
        {
          id: 'rotMau4',
          role: 'prepare',
          verb: 'pour',
          item: 'cyl',
          into: ['sep'],
          drain: true,
          fill: (B) => [0, B.vessel.sep.fillOf(MAU_B.vNuoc)],
          needs: ['dongMau4'],
          label: 'Rót 30,0 mL mẫu B từ ống đong vào phễu chiết',
          apply(B) {
            B.data.cylMl = 0;
            B.data.cylChat = '';
            B.data.sepPha = 'nuoc';
            B.data.lanDangChiet = 1;
            B.vessel.sep.layer(0);
            B.vessel.sep.tint(mauLop(MAU_B.c0), 1, { opacity: OPACITY_LOP_CHIET });
            B.d.chem.show(B);
          },
        },
        {
          id: 'dongHex4_1a',
          role: 'choose',
          var: 'vHex4_1a',
          verb: 'measure',
          item: 'bHex',
          tool: 'cyl',
          n: 1,
          needs: ['rotMau4'],
          label: 'Đong 10,0 mL C₆H₁₄ lần 1 vào ống đong',
          options: [{ v: 10, label: '10,0 mL' }],
          apply(B) {
            B.data.cylMl = 10;
            B.data.cylChat = 'C₆H₁₄';
            B.d.chem.show(B);
          },
        },
        {
          id: 'dongHex4_1b',
          role: 'choose',
          var: 'vHex4_1b',
          verb: 'measure',
          item: 'bHex',
          tool: 'cyl',
          n: 1,
          needs: ['rotMau4'],
          label: 'Đong 20,0 mL C₆H₁₄ lần 1 vào ống đong',
          options: [{ v: 20, label: '20,0 mL' }],
          apply(B) {
            B.data.cylMl = 20;
            B.data.cylChat = 'C₆H₁₄';
            B.d.chem.show(B);
          },
        },
        {
          id: 'rotHex4_1',
          role: 'prepare',
          verb: 'pour',
          item: 'cyl',
          into: ['sep'],
          drain: true,
          fill: (B) => {
            const vHex = Number(B.level.vHex4) || 10;
            return [B.vessel.sep.fillOf(MAU_B.vNuoc), B.vessel.sep.fillOf(MAU_B.vNuoc + vHex)];
          },
          needs: ['rotMau4'],
          guard: (B) => (B.st.dongHex4_1a || B.st.dongHex4_1b ? null : 'Hãy đong C₆H₁₄ lần 1 vào ống đong trước khi rót.'),
          label: 'Rót C₆H₁₄ từ ống đong vào phễu chiết (lần 1)',
          apply(B) {
            const vHex = Number(B.level.vHex4) || 10;
            const k = vHex / (MAU_B.vNuoc + vHex);
            B.data.cylMl = 0;
            B.data.cylChat = '';
            B.data.sepPha = 'hai_lop_chua_lac';
            B.data.daDoiMauLac = false;
            B.vessel.sep.tint(mauLop(MAU_B.c0), 1, { opacity: OPACITY_LOP_CHIET });
            B.vessel.sep.layer(k, MAU_TRONG_SUOT, OPACITY_TRONG);
            B.d.chem.show(B);
          },
        },
        {
          id: 'lac4_1',
          role: 'prepare',
          verb: 'shake',
          item: 'sep',
          dur: DUR_LAC_PHEU,
          needs: ['rotHex4_1'],
          label: 'Đậy nút, lắc phễu chiết rồi để yên tách hai lớp (lần 1)',
          during(B, _o, k) {
            if (k >= 0.5 && !B.data.daDoiMauLac) {
              B.data.daDoiMauLac = true;
              const vHex = Number(B.level.vHex4) || 10;
              capNhatHaiLopSauLac(B, MAU_B.vNuoc, MAU_B.m0, vHex, 1);
            }
          },
          apply(B) {
            const vHex = Number(B.level.vHex4) || 10;
            capNhatHaiLopSauLac(B, MAU_B.vNuoc, MAU_B.m0, vHex, 1);
            B.data.sepPha = 'hai_lop_da_lac';
            B.data.chuaXaAp = true;
            B.data.daXaApVuaXong = false;
            B.data.canhBaoQuenXaAp = false;
            B.d.chem.show(B);
          },
        },
        {
          id: 'xaAp4_1',
          role: 'prepare',
          verb: 'vent',
          item: 'sep',
          optional: true,
          due: (B) => !!B.st.lac4_1 && !B.st.xaAp4_1 && !B.st.xaNuoc4_1,
          label: 'Dốc ngược phễu chiết, mở khoá xả áp (lần 1)',
          apply(B) {
            B.data.chuaXaAp = false;
            B.data.daXaApVuaXong = true;
            B.data.canhBaoQuenXaAp = false;
            B.d.chem.show(B);
          },
        },
        {
          id: 'xaNuoc4_1',
          role: 'prepare',
          verb: 'drain',
          item: 'sep',
          into: ['cNuoc'],
          needs: ['lac4_1'],
          label: 'Tháo nút trên, mở khoá đáy xả lớp nước dưới tới ranh giới (lần 1)',
          apply(B) {
            const vHex = Number(B.level.vHex4) || 10;
            const kq = chietNhieuLan(MAU_B.vNuoc, MAU_B.m0, vHex, 1, KD_CAR);
            const ck = kq.chuKi[0];
            if (B.data.chuaXaAp) {
              B.data.canhBaoQuenXaAp = true;
              B.data.chuaXaAp = false;
            }
            B.data.daXaApVuaXong = false;
            B.data.sepPha = 'chi_hex';
            B.data.cNuocHienTai = MAU_B.vNuoc;
            B.data.chuKiHienTai = ck;
            B.vessel.cNuoc.setFill(B.vessel.cNuoc.fillOf(MAU_B.vNuoc));
            B.vessel.cNuoc.tint(ck.mauNuoc, 1, { opacity: OPACITY_LOP_CHIET });
            B.vessel.sep.layer(0);
            B.vessel.sep.setFill(B.vessel.sep.fillOf(vHex));
            B.vessel.sep.tint(ck.mauHex, 1, { opacity: OPACITY_LOP_CHIET });
            B.d.chem.show(B);
          },
        },
        {
          id: 'rotChiet4_1',
          role: 'prepare',
          verb: 'pour',
          item: 'sep',
          into: ['cChiet'],
          fill: (B) => {
            const vHex = Number(B.level.vHex4) || 10;
            return [0, B.vessel.cChiet.fillOf(vHex)];
          },
          needs: ['xaNuoc4_1'],
          label: 'Rót lớp dịch chiết C₆H₁₄ ở trên qua miệng phễu vào bình',
          apply(B) {
            const vHex = Number(B.level.vHex4) || 10;
            const soLan4 = Number(B.level.soLan4) || 1;
            const kq = chietNhieuLan(MAU_B.vNuoc, MAU_B.m0, vHex, 1, KD_CAR);
            const ck = kq.chuKi[0];
            B.vessel.sep.clear();
            B.vessel.sep.setFill(0);
            B.vessel.cChiet.setFill(B.vessel.cChiet.fillOf(vHex));
            B.vessel.cChiet.tint(ck.mauHexGop, 1, { opacity: OPACITY_LOP_CHIET });
            B.data.sepPha = 'rong';
            B.data.vChietHienTai = vHex;
            B.data.ketQuaChiet = kq;
            if (soLan4 === 1) {
              B.data.daXongLuot = true;
              B.data.demSat = (B.data.demSat || 0) + 1;
              const row = taoDongChiet4(B, B.data.demSat);
              B.data.khoa = !row.dat;
              B.run = { t: 1, done: true, row };
              B.d.chem.show(B);
              if (B.d.onChietHoanTat) B.d.onChietHoanTat(B, row, { laSat: true, dat: row.dat });
            } else {
              B.d.chem.show(B);
            }
          },
        },
        {
          id: 'rotLai4_2',
          role: 'prepare',
          verb: 'pour',
          item: 'cNuoc',
          into: ['sep'],
          fill: (B) => [0, B.vessel.sep.fillOf(MAU_B.vNuoc)],
          needs: ['rotChiet4_1'],
          label: 'Rót 30,0 mL lớp nước từ cốc trở lại phễu chiết',
          apply(B) {
            const vHex = Number(B.level.vHex4) || 10;
            const kq1 = chietNhieuLan(MAU_B.vNuoc, MAU_B.m0, vHex, 1, KD_CAR);
            B.vessel.cNuoc.clear();
            B.vessel.cNuoc.setFill(0);
            B.data.cNuocHienTai = 0;
            B.data.sepPha = 'nuoc';
            B.data.lanDangChiet = 2;
            B.data.canhBaoQuenXaAp = false;
            B.vessel.sep.layer(0);
            B.vessel.sep.setFill(B.vessel.sep.fillOf(MAU_B.vNuoc));
            B.vessel.sep.tint(kq1.mauNuoc, 1, { opacity: OPACITY_LOP_CHIET });
            B.d.chem.show(B);
          },
        },
        {
          id: 'dongHex4_2a',
          role: 'choose',
          var: 'vHex4_2a',
          verb: 'measure',
          item: 'bHex',
          tool: 'cyl',
          n: 1,
          needs: ['rotLai4_2'],
          label: 'Đong 10,0 mL C₆H₁₄ lần 2 vào ống đong',
          options: [{ v: 10, label: '10,0 mL' }],
          apply(B) {
            B.data.cylMl = 10;
            B.data.cylChat = 'C₆H₁₄';
            B.d.chem.show(B);
          },
        },
        {
          id: 'dongHex4_2b',
          role: 'choose',
          var: 'vHex4_2b',
          verb: 'measure',
          item: 'bHex',
          tool: 'cyl',
          n: 1,
          needs: ['rotLai4_2'],
          label: 'Đong 20,0 mL C₆H₁₄ lần 2 vào ống đong',
          options: [{ v: 20, label: '20,0 mL' }],
          apply(B) {
            B.data.cylMl = 20;
            B.data.cylChat = 'C₆H₁₄';
            B.d.chem.show(B);
          },
        },
        {
          id: 'rotHex4_2',
          role: 'prepare',
          verb: 'pour',
          item: 'cyl',
          into: ['sep'],
          drain: true,
          fill: (B) => {
            const vHex = Number(B.level.vHex4) || 10;
            return [B.vessel.sep.fillOf(MAU_B.vNuoc), B.vessel.sep.fillOf(MAU_B.vNuoc + vHex)];
          },
          needs: ['rotLai4_2'],
          guard: (B) => (B.st.dongHex4_2a || B.st.dongHex4_2b ? null : 'Hãy đong C₆H₁₄ lần 2 vào ống đong trước khi rót.'),
          label: 'Rót C₆H₁₄ lần 2 vào phễu chiết',
          apply(B) {
            const vHex = Number(B.level.vHex4) || 10;
            const kq1 = chietNhieuLan(MAU_B.vNuoc, MAU_B.m0, vHex, 1, KD_CAR);
            const k = vHex / (MAU_B.vNuoc + vHex);
            B.data.cylMl = 0;
            B.data.cylChat = '';
            B.data.sepPha = 'hai_lop_chua_lac';
            B.data.daDoiMauLac = false;
            B.vessel.sep.tint(kq1.mauNuoc, 1, { opacity: OPACITY_LOP_CHIET });
            B.vessel.sep.layer(k, MAU_TRONG_SUOT, OPACITY_TRONG);
            B.d.chem.show(B);
          },
        },
        {
          id: 'lac4_2',
          role: 'prepare',
          verb: 'shake',
          item: 'sep',
          dur: DUR_LAC_PHEU,
          needs: ['rotHex4_2'],
          label: 'Đậy nút, lắc phễu chiết rồi để yên tách hai lớp (lần 2)',
          during(B, _o, k) {
            if (k >= 0.5 && !B.data.daDoiMauLac) {
              B.data.daDoiMauLac = true;
              const vHex = Number(B.level.vHex4) || 10;
              capNhatHaiLopSauLac(B, MAU_B.vNuoc, MAU_B.m0, vHex, 2);
            }
          },
          apply(B) {
            const vHex = Number(B.level.vHex4) || 10;
            capNhatHaiLopSauLac(B, MAU_B.vNuoc, MAU_B.m0, vHex, 2);
            B.data.sepPha = 'hai_lop_da_lac';
            B.data.chuaXaAp = true;
            B.data.daXaApVuaXong = false;
            B.data.canhBaoQuenXaAp = false;
            B.d.chem.show(B);
          },
        },
        {
          id: 'xaAp4_2',
          role: 'prepare',
          verb: 'vent',
          item: 'sep',
          optional: true,
          due: (B) => !!B.st.lac4_2 && !B.st.xaAp4_2 && !B.st.xaNuoc4_2,
          label: 'Dốc ngược phễu chiết, mở khoá xả áp (lần 2)',
          apply(B) {
            B.data.chuaXaAp = false;
            B.data.daXaApVuaXong = true;
            B.data.canhBaoQuenXaAp = false;
            B.d.chem.show(B);
          },
        },
        {
          id: 'xaNuoc4_2',
          role: 'prepare',
          verb: 'drain',
          item: 'sep',
          into: ['cNuoc'],
          needs: ['lac4_2'],
          label: 'Tháo nút trên, mở khoá đáy xả lớp nước dưới tới ranh giới (lần 2)',
          apply(B) {
            const vHex = Number(B.level.vHex4) || 10;
            const kq = chietNhieuLan(MAU_B.vNuoc, MAU_B.m0, vHex, 2, KD_CAR);
            const ck = kq.chuKi[1];
            if (B.data.chuaXaAp) {
              B.data.canhBaoQuenXaAp = true;
              B.data.chuaXaAp = false;
            }
            B.data.daXaApVuaXong = false;
            B.data.sepPha = 'chi_hex';
            B.data.cNuocHienTai = MAU_B.vNuoc;
            B.data.chuKiHienTai = ck;
            B.vessel.cNuoc.setFill(B.vessel.cNuoc.fillOf(MAU_B.vNuoc));
            B.vessel.cNuoc.tint(ck.mauNuoc, 1, { opacity: OPACITY_LOP_CHIET });
            B.vessel.sep.layer(0);
            B.vessel.sep.setFill(B.vessel.sep.fillOf(vHex));
            B.vessel.sep.tint(ck.mauHex, 1, { opacity: OPACITY_LOP_CHIET });
            B.d.chem.show(B);
          },
        },
        {
          id: 'rotChiet4_2',
          role: 'prepare',
          verb: 'pour',
          item: 'sep',
          into: ['cChiet'],
          fill: (B) => {
            const vHex = Number(B.level.vHex4) || 10;
            return [B.vessel.cChiet.fillOf(vHex), B.vessel.cChiet.fillOf(2 * vHex)];
          },
          needs: ['xaNuoc4_2'],
          label: 'Rót lớp C₆H₁₄ lần 2 qua miệng phễu gộp vào bình dịch chiết',
          apply(B) {
            const vHex = Number(B.level.vHex4) || 10;
            const kq = chietNhieuLan(MAU_B.vNuoc, MAU_B.m0, vHex, 2, KD_CAR);
            B.vessel.sep.clear();
            B.vessel.sep.setFill(0);
            B.vessel.cChiet.setFill(B.vessel.cChiet.fillOf(2 * vHex));
            B.vessel.cChiet.tint(kq.mauHexGop, 1, { opacity: OPACITY_LOP_CHIET });
            B.data.sepPha = 'rong';
            B.data.vChietHienTai = 2 * vHex;
            B.data.ketQuaChiet = kq;
            B.data.daXongLuot = true;
            B.data.demSat = (B.data.demSat || 0) + 1;
            const row = taoDongChiet4(B, B.data.demSat);
            B.data.khoa = !row.dat;
            B.run = { t: 1, done: true, row };
            B.d.chem.show(B);
            if (B.d.onChietHoanTat) B.d.onChietHoanTat(B, row, { laSat: true, dat: row.dat });
          },
        },
      ],
      chem: {
        show(B) {
          const laSat = laBuocSatHach(B);
          const vNuocMau = laSat ? MAU_B.vNuoc : MAU_A.vNuoc;
          const ck = B.data.chuKiHienTai;
          const kq = B.data.ketQuaChiet;

          if (B.data.cylMl > 0) {
            B.tag('cyl', `Ống đong · ${fmt(B.data.cylMl, 1)} mL ${B.data.cylChat}`);
          } else {
            B.tag('cyl', 'Ống đong · 0 mL');
          }

          if (B.data.canhBaoQuenXaAp) {
            B.tag('sep', 'Phễu chiết · cảnh báo: quên xả áp!');
          } else if (B.data.chuaXaAp) {
            B.tag('sep', 'Phễu chiết 100 mL · chưa xả áp');
          } else if (B.data.daXaApVuaXong) {
            B.tag('sep', 'Phễu chiết 100 mL · đã xả áp');
          } else if (B.data.sepPha === 'nuoc') {
            B.tag('sep', `Phễu chiết 100 mL · ${fmt(vNuocMau, 1)} mL pha nước`);
          } else if (B.data.sepPha === 'hai_lop_chua_lac') {
            B.tag('sep', 'Phễu chiết 100 mL · 2 lớp chưa lắc');
          } else if (B.data.sepPha === 'hai_lop_da_lac') {
            B.tag('sep', 'Phễu chiết 100 mL · đã tách 2 lớp');
          } else if (B.data.sepPha === 'chi_hex') {
            B.tag('sep', 'Phễu chiết 100 mL · còn lớp C₆H₁₄');
          } else {
            B.tag('sep', 'Phễu chiết 100 mL · khoá đóng');
          }

          if (B.data.cNuocHienTai <= 0) {
            B.tag('cNuoc', 'Cốc lớp nước · rỗng');
          } else if (!laSat && ck) {
            B.tag('cNuoc', `Cốc lớp nước · ${fmt(MAU_A.vNuoc, 1)} mL · còn ${fmt(ck.pctCon, 1)} %`);
          } else if (laSat && B.data.daXongLuot && kq) {
            B.tag('cNuoc', `Cốc lớp nước · ${fmt(MAU_B.vNuoc, 1)} mL · còn ${fmt(kq.pctCon, 1)} %`);
          } else {
            B.tag('cNuoc', `Cốc lớp nước · ${fmt(vNuocMau, 1)} mL`);
          }

          if (B.data.vChietHienTai <= 0) {
            B.tag('cChiet', 'Bình dịch chiết · rỗng');
          } else if (!laSat && kq) {
            if (B.data.daXongLuot) {
              B.tag('cChiet', `Bình dịch chiết · ${fmt(kq.vTongHex, 1)} mL · thu ${fmt(kq.hieuSuat, 1)} % (${fmt(kq.mChiet, 2)} mg)`);
            } else {
              B.tag('cChiet', `Bình dịch chiết · ${fmt(B.data.vChietHienTai, 1)} mL · thu ${fmt(kq.hieuSuat, 1)} %`);
            }
          } else if (laSat && B.data.daXongLuot && kq) {
            B.tag('cChiet', `Bình dịch chiết · ${fmt(kq.vTongHex, 1)} mL · thu ${fmt(kq.hieuSuat, 1)} %`);
          } else {
            B.tag('cChiet', `Bình dịch chiết · ${fmt(B.data.vChietHienTai, 1)} mL`);
          }
        },
        read(B) {
          const laSat = laBuocSatHach(B);
          if (!laSat) {
            const soLan = Number(B.level.soLan) || 1;
            const kq = B.data.vChietHienTai > 0 && B.data.ketQuaChiet ? B.data.ketQuaChiet : null;
            const hieuSuat = kq ? kq.hieuSuat : 0;
            const mChiet = kq ? kq.mChiet : 0;
            const pctCon = kq ? kq.pctCon : 100;
            const mCon = kq ? kq.mCon : MAU_A.m0;
            return {
              label: 'Hiệu suất C₄₀H₅₆ đã tách sang C₆H₁₄',
              big: fmt(hieuSuat, 1),
              unit: '%',
              cells: [
                ['Phương án', soLan === 1 ? '1 × 20,0 mL' : '2 × 10,0 mL'],
                ['Thu được trong C₆H₁₄', `${fmt(mChiet, 2)} mg`],
                ['Còn trong H₂O', `${fmt(pctCon, 1)} % (${fmt(mCon, 2)} mg)`],
              ],
            };
          }

          const seed = (B.opts && B.opts.seed) || B.data.seed || 1;
          const mt = mucTieu(seed);
          const daChonDu = !!B.st.chonVo4 && !!B.st.chonSoLan4;
          const vHex4 = Number(B.level.vHex4) || 10;
          const soLan4 = Number(B.level.soLan4) || 1;
          const kq = B.data.daXongLuot ? B.data.ketQuaChiet : null;
          return {
            label: kq ? 'Hiệu suất thu hồi đạt được' : 'Mục tiêu hiệu suất thu hồi',
            big: kq ? fmt(kq.hieuSuat, 1) : `${fmt(mt.lo, 1)}–${fmt(mt.hi, 1)}`,
            unit: '%',
            cells: [
              ['Mẫu nước B', `${fmt(MAU_B.vNuoc, 1)} mL`],
              ['Cấu hình chọn', daChonDu ? `${soLan4} × ${fmt(vHex4, 1)} mL C₆H₁₄` : 'chưa chọn đủ'],
              ['Hiệu suất lượt này', kq ? `${fmt(kq.hieuSuat, 1)} %` : 'chờ tách xong'],
            ],
          };
        },
      },
    },
  ],
};
