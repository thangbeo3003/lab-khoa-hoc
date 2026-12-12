/* GIÁO ÁN bài CHEM10-17 · Xác định chất oxi hoá, chất khử: Fe với CuSO₄ và với H₂SO₄ loãng (Hoá 10 · Chương 4 · Bài 15).
   Dùng chung cho cảnh 2D (flat/labset2d.js) và 3D (kit/labset.js).
   Mọi con số và phép tính hoá học lấy từ model.js; dữ kiện và nguồn ghi ở facts.md. */

import {
  KE, SINK, WASH, WASTE, rinse, giaOng, hole,
} from '../../kit/khuon_ban.js';
import {
  EPS, GIAY_MOI_PHUT, M0_FE_G, SO_DINH_MOI_DIA,
  V_TIEN_HANH, DRAW_TIEN_HANH, V_SAT_HACH, DRAW_SAT_HACH,
  CONC_CU_THAP, CONC_CU_CAO, MUC_CONC_CU,
  CONC_AC_THAP, CONC_AC_CAO, MUC_CONC_AC,
  TG_TH_NGAN, MUC_TG_TIEN_HANH, MUC_TG_SAT_HACH,
  THOI_LUONG_THUC, WASTE_ML, EQ_CUSO4, EQ_H2SO4,
  MAU, HIEN_THI, BO_TRI, CH4_SAI,
  phanUngCuSO4, phanUngH2SO4, mauCuBanDau,
  seedPhien, mucTieu, datMucTieu, cauHoiSatHach, trangThaiMauCu, fmtSo,
} from './model.js';

export {
  V_TIEN_HANH, V_SAT_HACH,
  CONC_CU_THAP, CONC_CU_CAO, MUC_CONC_CU,
  CONC_AC_THAP, CONC_AC_CAO, MUC_CONC_AC,
  MUC_TG_TIEN_HANH, MUC_TG_SAT_HACH,
  EQ_CUSO4, EQ_H2SO4, HIEN_THI, CH4_SAI,
  phanUngCuSO4, phanUngH2SO4,
  seedPhien, mucTieu, datMucTieu, cauHoiSatHach, fmtSo,
};

export const COLS_CUSO4_TH = ['Điều kiện (3,0 mL)', 'Cu bám trên Fe', 'Màu ống thí nghiệm', 'e trao đổi'];
export const COLS_H2SO4_TH = ['Điều kiện (3,0 mL)', 'Khí H₂ (đkc)', 'Ống thí nghiệm', 'e trao đổi'];
export const COLS_CUSO4_SH = ['Nồng độ · thời gian', 'Cu bám (mg)', 'Mục tiêu đề', 'Kết quả'];

const NOTE_CUSO4 = 'Muối đồng (CuSO₄) độc, không được đổ xuống cống hay bồn rửa: đeo kính và găng khi làm thí nghiệm, đổ toàn bộ dung dịch đã dùng vào cốc thải trên bàn.';
const NOTE_H2SO4 = 'Dung dịch H₂SO₄ loãng gây kích ứng da và mắt; khí H₂ thoát ra dễ cháy nổ nên tránh xa nguồn lửa, đeo kính và găng; dung dịch đã dùng đổ vào cốc thải.';

const RINSE = rinse(WASTE_ML);
const nowMs = () => (globalThis.performance ? globalThis.performance.now() : Date.now());
const ganBang = (a, b) => Math.abs((Number(a) || 0) - (Number(b) || 0)) < 1e-6;
const ongThamGia = (B, tid) => !B.solo || B.solo === tid;
const laSatHach = (B) => !!(B && B.opts && B.opts.step === 3);
const seedBan = (B) => ((B && B.opts && B.opts.seed != null) ? B.opts.seed : (B && B.data && B.data.seed != null ? B.data.seed : 0));

function datDongHo(B, t, cuoi = false) {
  const now = nowMs();
  if (!cuoi && B._tAt && now - B._tAt < HIEN_THI.nhipDongHoMs) return;
  B._tAt = now;
  B.clock(t);
}

export const meta = {
  id: 'h10_fe_oxi_hoa_khu',
  grade: 'Hoá 10',
  layout: 'full',
  book: {
    code: 'CHEM10-17',
    series: 'Kết nối tri thức',
    chapter: 4,
    chapterTitle: 'Phản ứng oxi hoá – khử',
    lesson: 15,
    lessonTitle: 'Phản ứng oxi hoá – khử',
    pages: '73',
  },
  title: 'Phản ứng oxi hoá – khử: đinh Fe với CuSO₄ và H₂SO₄ loãng',
  equation: 'Fe + CuSO₄ → FeSO₄ + Cu · Fe + H₂SO₄ → FeSO₄ + H₂↑',
  mainQuestion: 'Cho đinh Fe lần lượt vào dung dịch CuSO₄ và dung dịch H₂SO₄ loãng: dấu hiệu nào cho biết đã có sự nhường – nhận electron, chất nào là chất khử và chất nào là chất oxi hoá trong mỗi phản ứng?',
  chain: [
    ['Fe + CuSO₄', 'Cu đỏ bám, xanh lam nhạt dần'],
    ['Fe + H₂SO₄ loãng', 'sủi bọt khí H₂'],
    ['Nhường – nhận e', 'Fe là chất khử, Cu²⁺ và H⁺ là chất oxi hoá'],
    ['Sát hạch', 'chọn điều kiện thu đúng lượng Cu'],
  ],
  disclaimer: 'Bản dựng thử, chưa có giáo viên duyệt. Thí nghiệm theo bài 15 Hoá 10 Kết nối tri thức (lấy qua mô tả dự án, chưa đối chiếu sách in). Thể tích dung dịch, nồng độ, thời gian theo dõi và tốc độ phản ứng trên đinh Fe do bài tự đặt để quan sát rõ hiện tượng; thời gian trên bàn đã tua nhanh so với thực tế.',
};

export const steps = [
  {
    short: 'Xem cả phòng',
    bench: null,
    link: [0, 1, 2, 3],
    q: 'Vì sao người trồng cà phê, hồ tiêu không pha thuốc trừ nấm chứa CuSO₄ trong thùng sắt, và sắt gặp acid loãng lại sủi bọt khí? Trong hai trường hợp đó, chất nào nhường và chất nào nhận electron?',
    todo: 'Kéo để xoay nhìn quanh phòng, hoặc chạm vào một bàn để tới gần.',
    goal: 'Xoay nhìn quanh phòng, hoặc chạm vào một bàn để tới gần.',
  },
  {
    short: 'Fe với CuSO₄',
    bench: 'cuso4',
    eq: EQ_CUSO4,
    link: [0, 2],
    q: 'Thả đinh Fe sạch vào dung dịch CuSO₄ thì bề mặt đinh Fe và màu xanh lam của dung dịch biến đổi thế nào so với ống đối chứng không có đinh Fe?',
    todo: 'Chọn nồng độ CuSO₄ (0,10 M hoặc 0,20 M), lấy 3,0 mL cho vào cả hai ống, chọn thời gian theo dõi rồi dùng kẹp gắp đinh Fe thả vào ống thí nghiệm. Rửa dụng cụ và làm đủ cả hai mức nồng độ 0,10 M và 0,20 M.',
    goal: 'Hoàn thành đủ hai mức nồng độ CuSO₄ 0,10 M và 0,20 M.',
  },
  {
    short: 'Fe với H₂SO₄',
    bench: 'h2so4',
    eq: EQ_H2SO4,
    link: [1, 2],
    q: 'Thay CuSO₄ bằng dung dịch H₂SO₄ loãng, dấu hiệu phản ứng trên bề mặt đinh Fe thay đổi ra sao khi tăng nồng độ acid hoặc kéo dài thời gian?',
    todo: 'Chọn nồng độ H₂SO₄ loãng (0,25 M hoặc 0,50 M), lấy 3,0 mL cho vào cả hai ống, chọn thời gian theo dõi rồi dùng kẹp gắp đinh Fe thả vào ống thí nghiệm. Rửa dụng cụ và làm đủ cả hai mức nồng độ 0,25 M và 0,50 M.',
    goal: 'Hoàn thành đủ hai mức nồng độ H₂SO₄ loãng 0,25 M và 0,50 M.',
  },
  {
    short: 'Sát hạch',
    bench: 'cuso4',
    eq: EQ_CUSO4,
    link: 3,
    q: cauHoiSatHach(0),
    todo: 'Chọn nồng độ CuSO₄, lấy 4,0 mL vào ống phản ứng, chọn thời gian theo dõi rồi dùng kẹp gắp đinh Fe thả vào ống. Chưa đạt thì bấm Làm lại để thử đề mới.',
    goal: 'Chọn nồng độ và thời gian để thu lượng Cu đỏ nằm trong khoảng mục tiêu.',
  },
];

export const MIX = {
  tu: [
    [
      'Chất khử (chất bị oxi hoá)',
      'Chất nhường electron trong phản ứng nên có số oxi hoá tăng lên. Trong cả hai thí nghiệm của bài, nguyên tử Fe nhường 2 electron thành ion Fe²⁺ (số oxi hoá tăng từ 0 lên +2) nên Fe là chất khử.',
    ],
    [
      'Chất oxi hoá (chất bị khử)',
      'Chất nhận electron trong phản ứng nên có số oxi hoá giảm xuống. Ở bàn 1, ion Cu²⁺ trong CuSO₄ nhận 2 electron thành Cu kim loại (từ +2 về 0); ở bàn 2, ion H⁺ trong H₂SO₄ loãng nhận electron thành khí H₂ (từ +1 về 0).',
    ],
    [
      'Quá trình oxi hoá và quá trình khử',
      'Quá trình chất khử nhường electron gọi là quá trình oxi hoá (Fe → Fe²⁺ + 2e); quá trình chất oxi hoá nhận electron gọi là quá trình khử (Cu²⁺ + 2e → Cu hoặc 2H⁺ + 2e → H₂). Hai quá trình này luôn xảy ra đồng thời.',
    ],
  ],
  parts: [
    {
      name: 'Đặt vấn đề',
      sub: 'Vì sao sắt phản ứng với CuSO₄ và H₂SO₄ loãng',
      scenes: [{ n: 'Khám phá phòng thí nghiệm', steps: [0] }],
    },
    {
      name: 'Tiến hành thí nghiệm',
      sub: 'Khảo sát đinh Fe với hai chất oxi hoá',
      kind: 'rieng',
      chot: 'doc',
      scenes: [
        {
          n: 'Đinh Fe trong dung dịch CuSO₄',
          sub: 'Khảo sát ở 0,10 M và 0,20 M (3 hoặc 6 phút)',
          kq: 'Cu đỏ bám, xanh nhạt dần',
          steps: [1],
          cot: ['dkCu', 'cuBam', 'mauOngCu', 'eCu'],
        },
        {
          n: 'Đinh Fe trong dung dịch H₂SO₄ loãng',
          sub: 'Khảo sát ở 0,25 M và 0,50 M (3 hoặc 6 phút)',
          kq: 'sủi bọt khí H₂',
          steps: [2],
          cot: ['dkAc', 'khiH2', 'ongAc', 'eAc'],
        },
      ],
      sum: 'Đinh Fe làm dung dịch CuSO₄ nhạt màu xanh và phủ lớp Cu đỏ, đồng thời làm dung dịch H₂SO₄ loãng sủi bọt khí H₂; nồng độ càng cao và thời gian càng dài thì lượng chất biến đổi càng lớn.',
    },
    {
      name: 'Giải thích',
      sub: 'Sự nhường – nhận electron ở hai phản ứng',
      scenes: [
        {
          n: 'Vai trò chất khử và chất oxi hoá',
          id: 'nhuong-nhan-e',
          giai: {
            /* Chỉ số mảng steps đếm từ 0: bước 2 trên lộ trình = 1 */
            buoc: 1,
            q: 'Hai thí nghiệm có hiện tượng bề ngoài khác hẳn nhau (một bên bám lớp Cu đỏ, một bên sủi bọt khí H₂), vì sao cả hai đều là phản ứng oxi hoá – khử và Fe giữ cùng một vai trò?',
            doc: [
              'Ở cả hai ống thí nghiệm, nguyên tử Fe tại bề mặt đinh sắt đều nhường 2 electron để trở thành ion Fe²⁺ tan vào dung dịch (quá trình oxi hoá: Fe → Fe²⁺ + 2e, số oxi hoá tăng từ 0 lên +2). Vì nhường electron nên Fe đều đóng vai trò chất khử.',
              'Sự khác nhau về dấu hiệu nhìn thấy đến từ chất nhận electron (chất oxi hoá): trong dung dịch CuSO₄, ion Cu²⁺ nhận 2 electron thành kim loại Cu màu đỏ bám ngay lên đinh và làm nhạt màu xanh của dung dịch (Cu²⁺ + 2e → Cu); còn trong dung dịch H₂SO₄ loãng, ion H⁺ nhận electron tạo khí H₂ không màu sủi bọt thoát ra khỏi dung dịch (2H⁺ + 2e → H₂). Ion SO₄²⁻ giữ nguyên số oxi hoá nên không tham gia trao đổi electron.',
            ],
            luu: 'Xem lại khối lượng Cu bám, thể tích khí H₂ và số mmol electron trao đổi của từng lượt ở tab Số liệu.',
          },
        },
      ],
      sum: 'Trong cả hai phản ứng, Fe đều nhường 2 electron (chất khử, từ 0 lên +2), còn Cu²⁺ trong CuSO₄ và H⁺ trong H₂SO₄ loãng là chất nhận electron (chất oxi hoá).',
    },
    {
      name: 'Vận dụng',
      sub: 'Chọn điều kiện thu lượng Cu theo mục tiêu',
      scenes: [
        {
          n: 'Sát hạch: thu lớp Cu theo mục tiêu',
          sub: 'Chọn nồng độ và thời gian trên 4,0 mL CuSO₄',
          kq: 'đạt mục tiêu Cu đỏ',
          steps: [3],
          cot: ['dkSh', 'cuSh', 'mucTieuSh', 'ketQuaSh'],
        },
      ],
      sum: 'Từ tỉ lệ trao đổi electron 1 : 1 giữa Fe và Cu²⁺ cùng tốc độ theo nồng độ, chọn được nồng độ và thời gian để thu lượng Cu theo mục tiêu.',
    },
  ],
  tongKet: 'Phản ứng oxi hoá – khử luôn có sự nhường và nhận electron đồng thời: khi tác dụng với dung dịch CuSO₄ hay H₂SO₄ loãng, Fe đều là chất khử (nhường 2e thành Fe²⁺), còn CuSO₄ (ion Cu²⁺ nhận 2e thành Cu đỏ) và H₂SO₄ loãng (ion H⁺ nhận e thành khí H₂) là chất oxi hoá.',
};

/* ---------- Phụ trợ cho bàn cuso4 (dùng chung bước 2 và bước 4 Sát hạch) ---------- */
function theTichBanCu(B) {
  return laSatHach(B) ? V_SAT_HACH : V_TIEN_HANH;
}

function napDungDichCu(B, dsOng, vMl, conc) {
  const mau = mauCuBanDau(conc);
  B.st.daNap = true;
  dsOng.forEach((tid) => {
    if (!ongThamGia(B, tid)) return;
    const v = B.vessel[tid];
    if (!v) return;
    v.mL(vMl);
    v.look(mau, HIEN_THI.opacityCu);
  });
}

function toMauTrongKhiHutCu(B, dsOng, conc) {
  const mau = mauCuBanDau(conc);
  dsOng.forEach((tid) => {
    const v = B.vessel[tid];
    if (v && v.fill > 0.004) v.look(mau, HIEN_THI.opacityCu);
  });
}

function showBanCu(B) {
  if (B.run) return;
  const sh = laSatHach(B);
  B._tAt = 0;
  B.clock(0);
  B.tag('fe', B.st.go || B.st.go4 ? 'Đĩa Fe · đã lấy đinh' : 'Fe · 1 đinh sạch');
  if (!B.st.daNap) {
    if (!sh) B.tag('tRef', 'Đối chứng · ống rỗng');
    B.tag('tExp', sh ? 'Ống phản ứng · ống rỗng' : 'Thí nghiệm · ống rỗng');
    return;
  }
  const conc = B.level.conc || CONC_CU_THAP;
  const vMl = theTichBanCu(B);
  const mau = mauCuBanDau(conc);
  if (!sh && ongThamGia(B, 'tRef')) {
    B.vessel.tRef.mL(vMl);
    B.vessel.tRef.look(mau, HIEN_THI.opacityCu);
    B.tag('tRef', `Đối chứng · CuSO₄ ${fmtSo(conc, 2)} M`);
  }
  if (ongThamGia(B, 'tExp')) {
    B.vessel.tExp.mL(vMl);
    B.vessel.tExp.look(mau, HIEN_THI.opacityCu);
    B.tag('tExp', `${sh ? 'Ống phản ứng' : 'Thí nghiệm'} · CuSO₄ ${fmtSo(conc, 2)} M`);
  }
}

function frameBanCu(B, t) {
  const sh = laSatHach(B);
  const conc = B.level.conc || CONC_CU_THAP;
  const tgPhut = B.level.tg || TG_TH_NGAN;
  const tgGiay = tgPhut * GIAY_MOI_PHUT;
  const vMl = theTichBanCu(B);
  const done = t >= tgGiay * HIEN_THI.ketThucDu || tgGiay - t < 0.02;
  const tClamp = done ? tgGiay : Math.min(t, tgGiay);
  const phutHienTai = tClamp / GIAY_MOI_PHUT;

  datDongHo(B, tClamp, done);

  if (!sh && ongThamGia(B, 'tRef')) {
    const kqRef = phanUngCuSO4(conc, vMl, phutHienTai, false);
    B.vessel.tRef.look(kqRef.mauDd, kqRef.opacityDd);
    B.tag('tRef', `Đối chứng · CuSO₄ ${fmtSo(conc, 2)} M · giữ màu xanh lam`);
  }

  if (ongThamGia(B, 'tExp')) {
    B.tag('fe', 'Đĩa Fe · đã lấy đinh');
    const kqExp = phanUngCuSO4(conc, vMl, phutHienTai, true);
    B.vessel.tExp.look(kqExp.mauDd, kqExp.opacityDd);
    B.vessel.tExp.coat(kqExp.coatK, MAU.lopCuDo);
    const dau = sh ? 'Ống phản ứng' : 'Thí nghiệm';
    B.tag('tExp', `${dau} · Cu đỏ ${fmtSo(kqExp.mCuMg, 2)} mg · ${trangThaiMauCu(kqExp)}`);
  }

  return { done };
}

function rowBanCu(B) {
  const sh = laSatHach(B);
  const conc = B.level.conc || CONC_CU_THAP;
  const tgPhut = B.level.tg || TG_TH_NGAN;
  const vMl = theTichBanCu(B);
  const coFe = ongThamGia(B, 'tExp');
  const kq = phanUngCuSO4(conc, vMl, tgPhut, coFe);

  if (sh) {
    const sd = seedBan(B);
    const de = mucTieu(sd);
    const dat = datMucTieu(conc, tgPhut, sd);
    return {
      key: `sh:${sd}:${conc}:${tgPhut}`,
      seed: sd,
      conc,
      tg: tgPhut,
      dat,
      mCuMg: kq.mCuMg,
      nElectron: kq.nElectron,
      khoangChu: de.khoangChu,
      dkSh: `${fmtSo(conc, 2)} M · ${tgPhut} phút`,
      cuSh: `${fmtSo(kq.mCuMg, 2)} mg`,
      mucTieuSh: de.khoangChu,
      ketQuaSh: dat ? 'Đạt mục tiêu' : 'Chưa đúng',
      level: { ...B.level },
    };
  }

  const dk = `${fmtSo(conc, 2)} M · ${tgPhut} phút${B.solo === 'tRef' ? ' (chỉ đối chứng)' : B.solo === 'tExp' ? ' (chỉ thí nghiệm)' : ''}`;
  return {
    key: `cu:${conc}:${tgPhut}:${B.solo || 'hai'}`,
    solo: B.solo || null,
    conc,
    tg: tgPhut,
    mCuMg: kq.mCuMg,
    nElectron: kq.nElectron,
    cCuCon: kq.cCuCon,
    hetCu: kq.hetCu,
    dkCu: dk,
    cuBam: coFe ? `${fmtSo(kq.mCuMg, 2)} mg` : '0,00 mg (không đinh Fe)',
    mauOngCu: coFe ? trangThaiMauCu(kq) : 'giữ màu xanh lam',
    eCu: `${fmtSo(kq.nElectron, 3)} mmol`,
    level: { ...B.level },
  };
}

function readBanCu(B) {
  const sh = laSatHach(B);
  const conc = B.level.conc;
  const tgPhut = B.level.tg;
  const vMl = theTichBanCu(B);
  const tgGiay = (tgPhut || 0) * GIAY_MOI_PHUT;
  const tNow = B.run ? Math.min(B.run.t, tgGiay) : 0;
  const phutNow = tNow / GIAY_MOI_PHUT;

  if (sh) {
    const sd = seedBan(B);
    const de = mucTieu(sd);
    if (!B.run) {
      return {
        label: 'Đồng hồ theo dõi Sát hạch',
        big: '0,0',
        unit: 's',
        cells: [
          ['Cu đỏ thu được (mg)', '–'],
          ['Mục tiêu cần đạt', de.khoangChu],
          ['Trạng thái', 'Chờ chạy'],
        ],
      };
    }
    const kq = phanUngCuSO4(conc || CONC_CU_THAP, vMl, phutNow, true);
    const trangThai = !B.run.done
      ? 'Đang phản ứng'
      : datMucTieu(conc, tgPhut, sd) ? 'Đạt' : 'Chưa đúng';
    return {
      label: 'Đồng hồ theo dõi Sát hạch',
      big: fmtSo(tNow, 1),
      unit: 's',
      cells: [
        ['Cu đỏ thu được (mg)', `${fmtSo(kq.mCuMg, 2)} mg`],
        ['Mục tiêu cần đạt', de.khoangChu],
        ['Trạng thái', trangThai],
      ],
    };
  }

  if (!B.st.daNap && !B.run) {
    return {
      label: 'Đồng hồ theo dõi phản ứng',
      big: '0,0',
      unit: 's',
      cells: [
        ['Cu đỏ bám trên Fe (mg)', '–'],
        ['Cu²⁺ còn lại (M)', '–'],
        ['Electron trao đổi (mmol)', '–'],
      ],
    };
  }
  const coFe = B.run ? ongThamGia(B, 'tExp') : false;
  const kq = phanUngCuSO4(conc || CONC_CU_THAP, vMl, B.run ? phutNow : 0, coFe);
  return {
    label: 'Đồng hồ theo dõi phản ứng',
    big: fmtSo(tNow, 1),
    unit: 's',
    cells: [
      ['Cu đỏ bám trên Fe (mg)', B.run ? `${fmtSo(kq.mCuMg, 2)} mg` : '0,00 mg'],
      ['Cu²⁺ còn lại (M)', `${fmtSo(kq.cCuCon, 3)} M`],
      ['Electron trao đổi (mmol)', B.run ? `${fmtSo(kq.nElectron, 3)} mmol` : '0,000 mmol'],
    ],
  };
}

/* ---------- Phụ trợ cho bàn h2so4 (bước 3) ---------- */
function napDungDichAc(B) {
  B.st.daNap = true;
  ['tRef', 'tExp'].forEach((tid) => {
    if (!ongThamGia(B, tid)) return;
    const v = B.vessel[tid];
    if (!v) return;
    v.mL(V_TIEN_HANH);
    v.look(MAU.khongMau, HIEN_THI.opacityAc);
  });
}

function toMauTrongKhiHutAc(B) {
  ['tRef', 'tExp'].forEach((tid) => {
    const v = B.vessel[tid];
    if (v && v.fill > 0.004) v.look(MAU.khongMau, HIEN_THI.opacityAc);
  });
}

function showBanAc(B) {
  if (B.run) return;
  B._tAt = 0;
  B.clock(0);
  B.tag('fe', B.st.go ? 'Đĩa Fe · đã lấy đinh' : 'Fe · 1 đinh sạch');
  if (!B.st.daNap) {
    B.tag('tRef', 'Đối chứng · ống rỗng');
    B.tag('tExp', 'Thí nghiệm · ống rỗng');
    return;
  }
  const conc = B.level.conc || CONC_AC_THAP;
  if (ongThamGia(B, 'tRef')) {
    B.vessel.tRef.mL(V_TIEN_HANH);
    B.vessel.tRef.look(MAU.khongMau, HIEN_THI.opacityAc);
    B.tag('tRef', `Đối chứng · H₂SO₄ ${fmtSo(conc, 2)} M`);
  }
  if (ongThamGia(B, 'tExp')) {
    B.vessel.tExp.mL(V_TIEN_HANH);
    B.vessel.tExp.look(MAU.khongMau, HIEN_THI.opacityAc);
    B.tag('tExp', `Thí nghiệm · H₂SO₄ ${fmtSo(conc, 2)} M`);
  }
}

function frameBanAc(B, t) {
  const conc = B.level.conc || CONC_AC_THAP;
  const tgPhut = B.level.tg || TG_TH_NGAN;
  const tgGiay = tgPhut * GIAY_MOI_PHUT;
  const done = t >= tgGiay * HIEN_THI.ketThucDu || tgGiay - t < 0.02;
  const tClamp = done ? tgGiay : Math.min(t, tgGiay);
  const phutHienTai = tClamp / GIAY_MOI_PHUT;
  const laCao = ganBang(conc, CONC_AC_CAO);

  datDongHo(B, tClamp, done);

  if (ongThamGia(B, 'tRef')) {
    B.vessel.tRef.look(MAU.khongMau, HIEN_THI.opacityAc);
    B.vessel.tRef.bubbles = 0;
    B.tag('tRef', `Đối chứng · H₂SO₄ ${fmtSo(conc, 2)} M · không sủi bọt`);
  }

  if (ongThamGia(B, 'tExp')) {
    B.tag('fe', 'Đĩa Fe · đã lấy đinh');
    const kqExp = phanUngH2SO4(conc, V_TIEN_HANH, phutHienTai, true);
    B.vessel.tExp.look(kqExp.mauDd, kqExp.opacityDd);
    B.vessel.tExp.solid(kqExp.tyLeFeCon);
    B.vessel.tExp.bubbles = !kqExp.dangSui
      ? 0
      : done
        ? (laCao ? HIEN_THI.bubblesSauDung50 : HIEN_THI.bubblesSauDung25)
        : (laCao ? HIEN_THI.bubblesAc50 : HIEN_THI.bubblesAc25);
    B.tag('tExp', `Thí nghiệm · sủi H₂ ${fmtSo(kqExp.vH2Ml, 2)} mL · lục rất nhạt`);
  }

  return { done };
}

function rowBanAc(B) {
  const conc = B.level.conc || CONC_AC_THAP;
  const tgPhut = B.level.tg || TG_TH_NGAN;
  const coFe = ongThamGia(B, 'tExp');
  const kq = phanUngH2SO4(conc, V_TIEN_HANH, tgPhut, coFe);
  const dk = `${fmtSo(conc, 2)} M · ${tgPhut} phút${B.solo === 'tRef' ? ' (chỉ đối chứng)' : B.solo === 'tExp' ? ' (chỉ thí nghiệm)' : ''}`;
  return {
    key: `ac:${conc}:${tgPhut}:${B.solo || 'hai'}`,
    solo: B.solo || null,
    conc,
    tg: tgPhut,
    vH2Ml: kq.vH2Ml,
    nElectron: kq.nElectron,
    cHPlusCon: kq.cHPlusCon,
    dkAc: dk,
    khiH2: coFe ? `${fmtSo(kq.vH2Ml, 2)} mL` : '0,00 mL (không đinh Fe)',
    ongAc: coFe ? 'sủi H₂ · lục nhạt' : 'không sủi bọt',
    eAc: `${fmtSo(kq.nElectron, 3)} mmol`,
    level: { ...B.level },
  };
}

function readBanAc(B) {
  const conc = B.level.conc;
  const tgPhut = B.level.tg;
  const tgGiay = (tgPhut || 0) * GIAY_MOI_PHUT;
  const tNow = B.run ? Math.min(B.run.t, tgGiay) : 0;
  const phutNow = tNow / GIAY_MOI_PHUT;

  if (!B.st.daNap && !B.run) {
    return {
      label: 'Đồng hồ theo dõi phản ứng',
      big: '0,0',
      unit: 's',
      cells: [
        ['Thể tích H₂ đkc (mL)', '–'],
        ['H⁺ còn lại (M)', '–'],
        ['Electron trao đổi (mmol)', '–'],
      ],
    };
  }
  const coFe = B.run ? ongThamGia(B, 'tExp') : false;
  const kq = phanUngH2SO4(conc || CONC_AC_THAP, V_TIEN_HANH, B.run ? phutNow : 0, coFe);
  return {
    label: 'Đồng hồ theo dõi phản ứng',
    big: fmtSo(tNow, 1),
    unit: 's',
    cells: [
      ['Thể tích H₂ đkc (mL)', B.run ? `${fmtSo(kq.vH2Ml, 2)} mL` : '0,00 mL'],
      ['H⁺ còn lại (M)', `${fmtSo(kq.cHPlusCon, 3)} M`],
      ['Electron trao đổi (mmol)', B.run ? `${fmtSo(kq.nElectron, 3)} mmol` : '0,000 mmol'],
    ],
  };
}

/* ---------- Khai báo phòng và hai bàn thí nghiệm ---------- */
export const lab = {
  room: {
    top: BO_TRI.topPhong,
    dim: BO_TRI.dimPhong,
    props: [
      { kind: 'stool', at: BO_TRI.ghe1, color: BO_TRI.mauGhe },
      { kind: 'stool', at: BO_TRI.ghe2, color: BO_TRI.mauGhe },
      { kind: 'coatstand', at: BO_TRI.cayAo, ry: BO_TRI.ryCayAo },
      { kind: 'trolley', at: BO_TRI.xeDay, ry: BO_TRI.ryXeDay },
    ],
  },
  overview: BO_TRI.overview,
  benches: [
    {
      id: 'cuso4',
      name: 'Bàn 1 · Đinh Fe và CuSO₄',
      color: MAU.banCu,
      at: BO_TRI.banCuAt,
      view: BO_TRI.viewBan,
      text: 'Hai ống nghiệm trên cùng một giá: ống đối chứng chỉ chứa dung dịch CuSO₄ và ống thí nghiệm thả thêm 1 đinh Fe sạch (ở bước Sát hạch dùng 1 ống phản ứng chứa 4,0 mL dung dịch).',
      eq: EQ_CUSO4,
      cond: (B) => (laSatHach(B)
        ? `${fmtSo(V_SAT_HACH, 1)} mL dung dịch CuSO₄ · 1 đinh Fe (${fmtSo(M0_FE_G, 2)} g) ở 25 °C · mục tiêu: thu ${mucTieu(seedBan(B)).khoangChu} Cu đỏ`
        : `mỗi ống ${fmtSo(V_TIEN_HANH, 1)} mL CuSO₄ cùng nồng độ · 25 °C · chỉ khác có hay không có đinh Fe (${fmtSo(M0_FE_G, 2)} g)`),
      note: NOTE_CUSO4,
      cols: COLS_CUSO4_TH,
      closeup: true,
      closeupHold: HIEN_THI.giuCanCanh,
      rinse: RINSE,
      init(B) {
        if (B.opts && B.opts.seed != null) {
          B.data.seed = B.opts.seed;
        }
      },
      items: [
        KE, SINK, WASH, WASTE,
        giaOng('ong'),
        { id: 'tRef', kind: 'tube', at: hole(0, BO_TRI.loOngRef), lop: 'giua', tram: 'ong', tag: 'Đối chứng · ống rỗng', show: (B) => !laSatHach(B) },
        { id: 'tExp', kind: 'tube', at: hole(0, BO_TRI.loOngExp), lop: 'giua', tram: 'ong', tag: 'Thí nghiệm · ống rỗng' },
        {
          id: 'cu1',
          kind: 'dropper',
          at: BO_TRI.loTraiAt,
          lop: 'sau',
          tram: 'thu',
          tag: 'CuSO₄ 0,10 M',
          opts: { title: 'CuSO₄', sub: '0,10 M', name: 'Copper(II) sulfate · 0,10 M', pip: true, clear: true, content: MAU.cu10Hex },
        },
        {
          id: 'cu2',
          kind: 'dropper',
          at: BO_TRI.loPhaiAt,
          lop: 'sau',
          tram: 'thu',
          tag: 'CuSO₄ 0,20 M',
          opts: { title: 'CuSO₄', sub: '0,20 M', name: 'Copper(II) sulfate · 0,20 M', pip: true, clear: true, content: MAU.cu20Hex },
        },
        { id: 'fe', kind: 'dish', at: BO_TRI.diaFeAt, lop: 'truoc', tag: 'Fe · 1 đinh sạch', opts: { chem: 'Fe', n: SO_DINH_MOI_DIA } },
        { id: 'tongs', kind: 'tongs', at: BO_TRI.kepAt, lop: 'truoc', tag: 'Kẹp gắp' },
        { id: 'timer', kind: 'timer', at: BO_TRI.dongHoAt, lop: 'truoc', tram: 'ong', tag: 'Đồng hồ' },
      ],
      steps: [
        /* Bộ việc bước 2 (Tiến hành · 3,0 mL mỗi ống) */
        {
          id: 'conc',
          role: 'choose',
          var: 'conc',
          verb: 'none',
          label: 'Chọn nồng độ dung dịch CuSO₄',
          repeat: true,
          until: 'daNap',
          options: MUC_CONC_CU.map((c) => ({ label: `${fmtSo(c, 2)} M`, v: c })),
          apply(B, o) {
            B.st.chonThap = ganBang(o && o.v, CONC_CU_THAP);
            B.st.chonCao = ganBang(o && o.v, CONC_CU_CAO);
          },
        },
        {
          id: 'nap1',
          role: 'prepare',
          verb: 'drip',
          item: 'cu1',
          into: ['tRef', 'tExp'],
          ml: V_TIEN_HANH,
          drawMl: DRAW_TIEN_HANH,
          drop: MAU.cu10,
          label: 'Lấy 3,0 mL CuSO₄ 0,10 M cho vào hai ống',
          optional: true,
          needs: ['conc', 'chonThap'],
          due: (B) => !!B.st.conc && ganBang(B.level.conc, CONC_CU_THAP) && !B.st.daNap,
          until: 'daNap',
          guard: (B) => (ganBang(B.level.conc, CONC_CU_THAP) ? null : 'Đã chọn CuSO₄ 0,20 M: hãy hút từ lọ CuSO₄ 0,20 M.'),
          during(B) { toMauTrongKhiHutCu(B, ['tRef', 'tExp'], CONC_CU_THAP); },
          apply(B) { napDungDichCu(B, ['tRef', 'tExp'], V_TIEN_HANH, CONC_CU_THAP); },
        },
        {
          id: 'nap2',
          role: 'prepare',
          verb: 'drip',
          item: 'cu2',
          into: ['tRef', 'tExp'],
          ml: V_TIEN_HANH,
          drawMl: DRAW_TIEN_HANH,
          drop: MAU.cu20,
          label: 'Lấy 3,0 mL CuSO₄ 0,20 M cho vào hai ống',
          optional: true,
          needs: ['conc', 'chonCao'],
          due: (B) => !!B.st.conc && ganBang(B.level.conc, CONC_CU_CAO) && !B.st.daNap,
          until: 'daNap',
          guard: (B) => (ganBang(B.level.conc, CONC_CU_CAO) ? null : 'Đã chọn CuSO₄ 0,10 M: hãy hút từ lọ CuSO₄ 0,10 M.'),
          during(B) { toMauTrongKhiHutCu(B, ['tRef', 'tExp'], CONC_CU_CAO); },
          apply(B) { napDungDichCu(B, ['tRef', 'tExp'], V_TIEN_HANH, CONC_CU_CAO); },
        },
        {
          id: 'tg',
          role: 'choose',
          var: 'tg',
          verb: 'none',
          label: 'Chọn thời gian theo dõi phản ứng',
          repeat: true,
          needs: ['daNap'],
          options: MUC_TG_TIEN_HANH.map((m) => ({ label: `${m} phút`, v: m })),
        },
        {
          id: 'go',
          role: 'start',
          verb: 'drop',
          item: 'fe',
          into: 'tExp',
          tool: 'tongs',
          pieces: [['fe', 'tExp']],
          solid: { chem: 'Fe' },
          needs: ['daNap', 'tg'],
          label: 'Dùng kẹp gắp đinh Fe thả vào ống thí nghiệm',
        },

        /* Bộ việc bước 4 (Sát hạch · 4,0 mL vào ống phản ứng tExp) */
        {
          id: 'conc4',
          role: 'choose',
          var: 'conc',
          verb: 'none',
          label: 'Chọn nồng độ dung dịch CuSO₄',
          repeat: true,
          until: 'daNap',
          options: MUC_CONC_CU.map((c) => ({ label: `${fmtSo(c, 2)} M`, v: c })),
          apply(B, o) {
            B.st.chonThap4 = ganBang(o && o.v, CONC_CU_THAP);
            B.st.chonCao4 = ganBang(o && o.v, CONC_CU_CAO);
          },
        },
        {
          id: 'nap4_1',
          role: 'prepare',
          verb: 'drip',
          item: 'cu1',
          into: ['tExp'],
          ml: V_SAT_HACH,
          drawMl: DRAW_SAT_HACH,
          drop: MAU.cu10,
          label: 'Lấy 4,0 mL CuSO₄ 0,10 M cho vào ống phản ứng',
          optional: true,
          needs: ['conc4', 'chonThap4'],
          due: (B) => !!B.st.conc4 && ganBang(B.level.conc, CONC_CU_THAP) && !B.st.daNap,
          until: 'daNap',
          guard: (B) => (ganBang(B.level.conc, CONC_CU_THAP) ? null : 'Đã chọn CuSO₄ 0,20 M: hãy hút từ lọ CuSO₄ 0,20 M.'),
          during(B) { toMauTrongKhiHutCu(B, ['tExp'], CONC_CU_THAP); },
          apply(B) { napDungDichCu(B, ['tExp'], V_SAT_HACH, CONC_CU_THAP); },
        },
        {
          id: 'nap4_2',
          role: 'prepare',
          verb: 'drip',
          item: 'cu2',
          into: ['tExp'],
          ml: V_SAT_HACH,
          drawMl: DRAW_SAT_HACH,
          drop: MAU.cu20,
          label: 'Lấy 4,0 mL CuSO₄ 0,20 M cho vào ống phản ứng',
          optional: true,
          needs: ['conc4', 'chonCao4'],
          due: (B) => !!B.st.conc4 && ganBang(B.level.conc, CONC_CU_CAO) && !B.st.daNap,
          until: 'daNap',
          guard: (B) => (ganBang(B.level.conc, CONC_CU_CAO) ? null : 'Đã chọn CuSO₄ 0,10 M: hãy hút từ lọ CuSO₄ 0,10 M.'),
          during(B) { toMauTrongKhiHutCu(B, ['tExp'], CONC_CU_CAO); },
          apply(B) { napDungDichCu(B, ['tExp'], V_SAT_HACH, CONC_CU_CAO); },
        },
        {
          id: 'tg4',
          role: 'choose',
          var: 'tg',
          verb: 'none',
          label: 'Chọn thời gian theo dõi phản ứng',
          repeat: true,
          needs: ['daNap'],
          options: MUC_TG_SAT_HACH.map((m) => ({ label: `${m} phút`, v: m })),
        },
        {
          id: 'go4',
          role: 'start',
          verb: 'drop',
          item: 'fe',
          into: 'tExp',
          tool: 'tongs',
          pieces: [['fe', 'tExp']],
          solid: { chem: 'Fe' },
          needs: ['daNap', 'tg4'],
          label: 'Dùng kẹp gắp đinh Fe thả vào ống phản ứng',
        },
      ],
      chem: {
        speed: (B) => (((B.level.tg || TG_TH_NGAN) * GIAY_MOI_PHUT) / THOI_LUONG_THUC),
        show: showBanCu,
        frame: frameBanCu,
        row: rowBanCu,
        read: readBanCu,
        marks(B) {
          const tgGiay = (B.level.tg || TG_TH_NGAN) * GIAY_MOI_PHUT;
          const tid = B.solo === 'tRef' && !laSatHach(B) ? 'tRef' : 'tExp';
          return [{ at: tgGiay, tag: tid, ring: tid }];
        },
      },
    },
    {
      id: 'h2so4',
      name: 'Bàn 2 · Đinh Fe và H₂SO₄ loãng',
      color: MAU.banAc,
      at: BO_TRI.banAcAt,
      view: BO_TRI.viewBan,
      text: 'Hai ống nghiệm trên cùng một giá: ống đối chứng chỉ chứa dung dịch H₂SO₄ loãng và ống thí nghiệm thả thêm 1 đinh Fe sạch để theo dõi bọt khí H₂.',
      eq: EQ_H2SO4,
      cond: `mỗi ống ${fmtSo(V_TIEN_HANH, 1)} mL H₂SO₄ loãng cùng nồng độ · 25 °C · chỉ khác có hay không có đinh Fe (${fmtSo(M0_FE_G, 2)} g)`,
      note: NOTE_H2SO4,
      cols: COLS_H2SO4_TH,
      closeup: true,
      closeupHold: HIEN_THI.giuCanCanh,
      rinse: RINSE,
      items: [
        KE, SINK, WASH, WASTE,
        giaOng('ong'),
        { id: 'tRef', kind: 'tube', at: hole(0, BO_TRI.loOngRef), lop: 'giua', tram: 'ong', tag: 'Đối chứng · ống rỗng' },
        { id: 'tExp', kind: 'tube', at: hole(0, BO_TRI.loOngExp), lop: 'giua', tram: 'ong', tag: 'Thí nghiệm · ống rỗng' },
        {
          id: 'ac1',
          kind: 'dropper',
          at: BO_TRI.loTraiAt,
          lop: 'sau',
          tram: 'thu',
          tag: 'H₂SO₄ 0,25 M',
          opts: { title: 'H₂SO₄', sub: '0,25 M', name: 'Sulfuric acid loãng · 0,25 M', pip: true, clear: true },
        },
        {
          id: 'ac2',
          kind: 'dropper',
          at: BO_TRI.loPhaiAt,
          lop: 'sau',
          tram: 'thu',
          tag: 'H₂SO₄ 0,50 M',
          opts: { title: 'H₂SO₄', sub: '0,50 M', name: 'Sulfuric acid loãng · 0,50 M', pip: true, clear: true },
        },
        { id: 'fe', kind: 'dish', at: BO_TRI.diaFeAt, lop: 'truoc', tag: 'Fe · 1 đinh sạch', opts: { chem: 'Fe', n: SO_DINH_MOI_DIA } },
        { id: 'tongs', kind: 'tongs', at: BO_TRI.kepAt, lop: 'truoc', tag: 'Kẹp gắp' },
        { id: 'timer', kind: 'timer', at: BO_TRI.dongHoAt, lop: 'truoc', tram: 'ong', tag: 'Đồng hồ' },
      ],
      steps: [
        {
          id: 'conc',
          role: 'choose',
          var: 'conc',
          verb: 'none',
          label: 'Chọn nồng độ dung dịch H₂SO₄ loãng',
          repeat: true,
          until: 'daNap',
          options: MUC_CONC_AC.map((c) => ({ label: `${fmtSo(c, 2)} M`, v: c })),
          apply(B, o) {
            B.st.chonThap = ganBang(o && o.v, CONC_AC_THAP);
            B.st.chonCao = ganBang(o && o.v, CONC_AC_CAO);
          },
        },
        {
          id: 'nap1',
          role: 'prepare',
          verb: 'drip',
          item: 'ac1',
          into: ['tRef', 'tExp'],
          ml: V_TIEN_HANH,
          drawMl: DRAW_TIEN_HANH,
          label: 'Lấy 3,0 mL H₂SO₄ 0,25 M cho vào hai ống',
          optional: true,
          needs: ['conc', 'chonThap'],
          due: (B) => !!B.st.conc && ganBang(B.level.conc, CONC_AC_THAP) && !B.st.daNap,
          until: 'daNap',
          guard: (B) => (ganBang(B.level.conc, CONC_AC_THAP) ? null : 'Đã chọn H₂SO₄ 0,50 M: hãy hút từ lọ H₂SO₄ 0,50 M.'),
          during(B) { toMauTrongKhiHutAc(B); },
          apply(B) { napDungDichAc(B); },
        },
        {
          id: 'nap2',
          role: 'prepare',
          verb: 'drip',
          item: 'ac2',
          into: ['tRef', 'tExp'],
          ml: V_TIEN_HANH,
          drawMl: DRAW_TIEN_HANH,
          label: 'Lấy 3,0 mL H₂SO₄ 0,50 M cho vào hai ống',
          optional: true,
          needs: ['conc', 'chonCao'],
          due: (B) => !!B.st.conc && ganBang(B.level.conc, CONC_AC_CAO) && !B.st.daNap,
          until: 'daNap',
          guard: (B) => (ganBang(B.level.conc, CONC_AC_CAO) ? null : 'Đã chọn H₂SO₄ 0,25 M: hãy hút từ lọ H₂SO₄ 0,25 M.'),
          during(B) { toMauTrongKhiHutAc(B); },
          apply(B) { napDungDichAc(B); },
        },
        {
          id: 'tg',
          role: 'choose',
          var: 'tg',
          verb: 'none',
          label: 'Chọn thời gian theo dõi phản ứng',
          repeat: true,
          needs: ['daNap'],
          options: MUC_TG_TIEN_HANH.map((m) => ({ label: `${m} phút`, v: m })),
        },
        {
          id: 'go',
          role: 'start',
          verb: 'drop',
          item: 'fe',
          into: 'tExp',
          tool: 'tongs',
          pieces: [['fe', 'tExp']],
          solid: { chem: 'Fe' },
          needs: ['daNap', 'tg'],
          label: 'Dùng kẹp gắp đinh Fe thả vào ống thí nghiệm',
        },
      ],
      chem: {
        speed: (B) => (((B.level.tg || TG_TH_NGAN) * GIAY_MOI_PHUT) / THOI_LUONG_THUC),
        show: showBanAc,
        frame: frameBanAc,
        row: rowBanAc,
        read: readBanAc,
        marks(B) {
          const tgGiay = (B.level.tg || TG_TH_NGAN) * GIAY_MOI_PHUT;
          const tid = B.solo === 'tRef' ? 'tRef' : 'tExp';
          return [{ at: tgGiay, tag: tid, ring: tid }];
        },
      },
    },
  ],
};
