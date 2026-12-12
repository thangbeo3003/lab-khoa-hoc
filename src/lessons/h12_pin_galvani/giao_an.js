// Giáo án bài CHEM12-01: Pin Galvani Zn – Cu và pin trái cây.
// Khai meta, steps, MIX và 4 bàn mạch điện hoá G2 + G5 (pin_zn_cu, cap_dien_cuc, pin_chanh, pin_sat_hach) chạy chung 2D/3D.
// Món chuẩn (KE, SINK, WASH, WASTE, rinse, banPin) import từ kit/khuon_ban.js; mọi con số lấy từ model.js.

import { fmt } from '../../shell/shell.js';
import { KE, SINK, WASH, WASTE, rinse, banPin } from '../../kit/khuon_ban.js';
import {
  THE_CHUAN, CAP_COC_ML, V_COC_ML, U_MO_LED_V, WASTE_ML,
  WINDOW_PIN_S, WINDOW_CHANH_S, SPEED_PIN, SPEED_CHANH,
  MAU, HIEN_THI, EQ, MUOI_CUA, CH4_LOI,
  sucDienDong, pinChanh, mucTieu, seedMoi, seedPhien, thuTuCap, datDich,
} from './model.js';

export {
  U_MO_LED_V, WINDOW_PIN_S, WINDOW_CHANH_S, HIEN_THI, EQ, CH4_LOI,
  sucDienDong, pinChanh, mucTieu, seedMoi, seedPhien, datDich,
};

const RINSE = rinse(WASTE_ML);

export function dauThe(v) {
  if (Math.abs(v) < 1e-6) return '0,00';
  return (v > 0 ? '+' : '−') + fmt(Math.abs(v), 2);
}

const mauDungDich = (kl) => {
  if (kl === 'Cu') return MAU.cuSo4;
  if (kl === 'Fe') return MAU.feSo4;
  return MAU.khongMau;
};

const CHAI_ZNSO4 = {
  id: 'znso4',
  kind: 'bottle',
  at: [-2.8, -0.85],
  opts: { title: 'ZnSO₄', sub: '1,0 M', name: 'Zinc sulfate' },
  tag: 'ZnSO₄ 1,0 M',
  lop: 'sau',
  tram: 'mau',
};

const CHAI_FESO4_MAU = {
  id: 'feso4',
  kind: 'bottle',
  at: [-2.1, -0.85],
  opts: { title: 'FeSO₄', sub: '1,0 M', name: 'Iron(II) sulfate', content: MAU.feSo4Chai },
  tag: 'FeSO₄ 1,0 M',
  lop: 'sau',
  tram: 'mau',
};

const CHAI_FESO4_THU = {
  ...CHAI_FESO4_MAU,
  at: [-1.4, -0.85],
  tram: 'thu',
};

const CHAI_CUSO4 = {
  id: 'cuso4',
  kind: 'bottle',
  at: [-2.1, -0.85],
  opts: { title: 'CuSO₄', sub: '1,0 M', name: 'Copper(II) sulfate', content: MAU.cuSo4Chai },
  tag: 'CuSO₄ 1,0 M',
  lop: 'sau',
  tram: 'thu',
};

const CHAI_AGNO3 = {
  id: 'agno3',
  kind: 'bottle',
  at: [-1.4, -0.85],
  opts: { title: 'AgNO₃', sub: '1,0 M', name: 'Silver nitrate' },
  tag: 'AgNO₃ 1,0 M',
  lop: 'sau',
  tram: 'thu',
};

function hienMon(B, id) {
  const it = B.items && B.items[id];
  if (!it) return;
  if (it.obj) it.obj.visible = true;
  else it.visible = true;
}

// Dựng bộ món bàn 1 (pin_zn_cu) từ khuôn banPin
function monBanPinZnCu() {
  return banPin({
    x: 0,
    chatA: 'Zn',
    chatK: 'Cu',
    tagA: 'Cốc trái · cốc rỗng',
    tagK: 'Cốc phải · cốc rỗng',
    cauMuoi: 'KNO₃',
  }).map((it) => {
    if (it.id === 'cA' || it.id === 'cK') {
      return { ...it, opts: { ...it.opts, cap: CAP_COC_ML } };
    }
    if (it.id === 'eA' || it.id === 'eK') {
      return { ...it, opts: { ...it.opts, dang: 'lá' } };
    }
    if (it.id === 'bridge') {
      return { ...it, lop: 'giua', tag: 'Cầu muối KNO₃ · đang nối' };
    }
    return it;
  });
}

// Dựng bộ món bàn 2 (cap_dien_cuc) từ khuôn banPin: giữ eA (Zn) trong cA, tách cathode thành hai lá rời eCu, eFe ở lớp trước
function monBanCapDienCuc() {
  const goc = banPin({
    x: 0,
    chatA: 'Zn',
    chatK: 'Cu',
    tagA: 'Bán pin âm · cốc rỗng',
    tagK: 'Bán pin dương · cốc rỗng',
    cauMuoi: 'KNO₃',
  });
  const ds = [];
  goc.forEach((it) => {
    if (it.id === 'eK') return;
    if (it.id === 'cA' || it.id === 'cK') {
      ds.push({ ...it, opts: { ...it.opts, cap: CAP_COC_ML } });
      return;
    }
    if (it.id === 'eA') {
      ds.push({ ...it, opts: { ...it.opts, dang: 'lá' } });
      return;
    }
    if (it.id === 'bridge') {
      ds.push({ ...it, lop: 'giua', tag: 'Cầu muối KNO₃ · đang nối' });
      return;
    }
    if (it.id === 'wK') {
      ds.push({
        ...it,
        opts: {
          ...it.opts,
          den: (B) => (B.level.catKl === 'Fe' ? 'eFe' : 'eCu'),
        },
      });
      return;
    }
    ds.push(it);
  });
  ds.push(
    {
      id: 'eCu',
      kind: 'electrode',
      at: [-0.45, 1.45],
      opts: { chat: 'Cu', dang: 'lá', cuc: 'cathode' },
      tag: 'Cu · cathode (+)',
      lop: 'truoc',
    },
    {
      id: 'eFe',
      kind: 'electrode',
      at: [0.45, 1.45],
      opts: { chat: 'Fe', dang: 'lá', cuc: 'cathode' },
      tag: 'Fe · cathode (+)',
      lop: 'truoc',
    },
  );
  return ds;
}

// Dựng bộ món bàn 4 (pin_sat_hach) từ khuôn banPin: bốn lá điện cực rời ở lớp trước
function monBanSatHach() {
  const goc = banPin({
    x: 0,
    chatA: 'Zn',
    chatK: 'Cu',
    tagA: 'Cốc âm (−) · cốc rỗng',
    tagK: 'Cốc dương (+) · cốc rỗng',
    cauMuoi: 'KNO₃',
  });
  const ds = [];
  goc.forEach((it) => {
    if (it.id === 'eA' || it.id === 'eK') return;
    if (it.id === 'cA' || it.id === 'cK') {
      ds.push({ ...it, opts: { ...it.opts, cap: CAP_COC_ML } });
      return;
    }
    if (it.id === 'bridge') {
      ds.push({ ...it, lop: 'giua', tag: 'Cầu muối KNO₃ · đang nối' });
      return;
    }
    if (it.id === 'wA') {
      ds.push({
        ...it,
        opts: {
          ...it.opts,
          den: (B) => (B.level.anKl === 'Fe' ? 'eFe' : 'eZn'),
        },
      });
      return;
    }
    if (it.id === 'wK') {
      ds.push({
        ...it,
        opts: {
          ...it.opts,
          den: (B) => (B.level.catKl === 'Ag' ? 'eAg' : 'eCu'),
        },
      });
      return;
    }
    ds.push(it);
  });
  ds.push(
    {
      id: 'eZn',
      kind: 'electrode',
      at: [-1.45, 1.45],
      opts: { chat: 'Zn', dang: 'lá', cuc: 'anode' },
      tag: 'Zn · anode (−)',
      lop: 'truoc',
    },
    {
      id: 'eFe',
      kind: 'electrode',
      at: [-0.5, 1.45],
      opts: { chat: 'Fe', dang: 'lá', cuc: 'anode' },
      tag: 'Fe · anode (−)',
      lop: 'truoc',
    },
    {
      id: 'eCu',
      kind: 'electrode',
      at: [0.5, 1.45],
      opts: { chat: 'Cu', dang: 'lá', cuc: 'cathode' },
      tag: 'Cu · cathode (+)',
      lop: 'truoc',
    },
    {
      id: 'eAg',
      kind: 'electrode',
      at: [1.45, 1.45],
      opts: { chat: 'Ag', dang: 'lá', cuc: 'cathode' },
      tag: 'Ag · cathode (+)',
      lop: 'truoc',
    },
  );
  return ds;
}

const LUA_CHON_AM = {
  Zn: { v: 'Zn', item: 'znso4', label: 'ZnSO₄ 1,0 M' },
  Fe: { v: 'Fe', item: 'feso4', label: 'FeSO₄ 1,0 M' },
};

const LUA_CHON_DUONG = {
  Cu: { v: 'Cu', item: 'cuso4', label: 'CuSO₄ 1,0 M' },
  Ag: { v: 'Ag', item: 'agno3', label: 'AgNO₃ 1,0 M' },
};

function syncLuaChonSatHach(B) {
  const seed = (B.data && B.data.seed) || (B.opts && B.opts.seed) || 1;
  const sAm = B.d.steps.find((x) => x.id === 'chonMuoiAm4');
  const sDuong = B.d.steps.find((x) => x.id === 'chonMuoiDuong4');
  if (sAm) {
    sAm.options = thuTuCap(seed, ['Zn', 'Fe']).map((kl) => ({
      ...LUA_CHON_AM[kl],
      off: (B0) => !!(B0.data && B0.data.khoa),
    }));
  }
  if (sDuong) {
    sDuong.options = thuTuCap(seed + 5, ['Cu', 'Ag']).map((kl) => ({
      ...LUA_CHON_DUONG[kl],
      off: (B0) => !!(B0.data && B0.data.khoa),
    }));
  }
}

// Dòng kết quả của từng bàn để ghi vào bảng số liệu và ô So các lượt
export function dongPinZnCu(coCauMuoi) {
  const kq = sucDienDong('Zn', 'Cu', coCauMuoi, true);
  return {
    key: coCauMuoi ? 'co_cau' : 'nhac_cau',
    coCauMuoi: !!coCauMuoi,
    level: { coCauMuoi: !!coCauMuoi },
    trangThaiCau: coCauMuoi ? 'Có cầu muối KNO₃' : 'Nhấc cầu muối · mạch hở',
    machDien: coCauMuoi ? 'Mạch kín' : 'Mạch trong hở',
    soChiV: fmt(kq.ePin, 2),
    capCuc: 'Zn (−) · Cu (+)',
  };
}

export function dongCapDienCuc(B) {
  const catKl = B.level.catKl === 'Fe' ? 'Fe' : 'Cu';
  const kq = sucDienDong('Zn', catKl, true, true);
  return {
    key: `Zn_${catKl}`,
    catKl,
    level: { catKl },
    capPin: `Zn (−) / ${catKl} (+)`,
    theChuan: `${dauThe(THE_CHUAN.Zn)} · ${dauThe(THE_CHUAN[catKl])}`,
    soChiV: fmt(kq.ePin, 2),
    soVoiMoc: catKl === 'Cu' ? 'Mốc đối chứng' : 'Thấp hơn',
  };
}

export function dongPinChanh(soQua) {
  const kq = pinChanh(soQua, true);
  return {
    key: `qua_${soQua}`,
    soQua,
    level: { soQua },
    soQuaTxt: soQua === 1 ? '1 quả' : `${soQua} quả nối tiếp`,
    eChuaLed: fmt(kq.eChuaLed, 2),
    uKhiLed: fmt(kq.uDo, 2),
    dongMa: fmt(kq.iMa, 2),
    ledSang: kq.ledSang,
    denLed: kq.ledSang ? 'Sáng đỏ' : 'Tắt',
  };
}

export function dongSatHach(B) {
  const seed = (B.data && B.data.seed) || (B.opts && B.opts.seed) || 1;
  const mt = mucTieu(seed);
  const anKl = B.level.anKl === 'Fe' ? 'Fe' : 'Zn';
  const catKl = B.level.catKl === 'Ag' ? 'Ag' : 'Cu';
  const kq = sucDienDong(anKl, catKl, true, true);
  const dat = datDich(kq.ePin, mt);
  return {
    key: `s${seed}_${anKl}_${catKl}`,
    seed,
    anKl,
    catKl,
    eDo: kq.ePin,
    dat,
    mt,
    banPin: dat ? `${anKl} (−) · ${catKl} (+)` : '—',
    eDoTxt: dat ? `${fmt(kq.ePin, 2)} V` : '—',
    mucTieuTxt: `${fmt(mt.ePin, 2)} V`,
    ketQua: dat ? 'Đạt mục tiêu' : 'Chưa đúng',
  };
}

export function eqCuaBan(bid, B) {
  if (bid === 'pin_zn_cu') {
    const dangKin = !!(B && B.st && B.st.noiDay1 && !B.ngoai('bridge'));
    return dangKin ? EQ.znCu : EQ.znCuHo;
  }
  if (bid === 'cap_dien_cuc') {
    return B && B.level && B.level.catKl === 'Fe' ? EQ.znFe : EQ.znCu;
  }
  if (bid === 'pin_chanh') {
    const dangSang = !!(B && B.st && B.st.macQua3);
    return dangSang ? EQ.chanhSang : EQ.chanhTat;
  }
  if (bid === 'pin_sat_hach') {
    const seed = (B && B.data && B.data.seed) || (B && B.opts && B.opts.seed) || 1;
    return mucTieu(seed).eq;
  }
  return '';
}

export const meta = {
  id: 'h12_pin_galvani',
  grade: 'Hoá 12',
  book: {
    code: 'CHEM12-01',
    series: 'Kết nối tri thức',
    chapter: 5,
    chapterTitle: 'Pin điện và điện phân',
    lesson: 15,
    lessonTitle: 'Thế điện cực và nguồn điện hoá học',
    pages: '75',
  },
  title: 'Pin Galvani Zn – Cu và pin trái cây',
  equation: 'E°pin = E°cathode(+) − E°anode(−)',
  layout: 'full',
  chain: [
    ['Pin Zn–Cu', 'có cầu muối mới khép mạch 1,10 V'],
    ['Đổi cặp cực', 'E°pin bằng hiệu hai thế chuẩn'],
    ['Pin chanh', '3 quả nối tiếp vượt ngưỡng LED 1,80 V'],
    ['Sát hạch', 'chọn đúng cặp cực đạt E°pin đích'],
  ],
  mainQuestion: 'Pin Galvani tạo ra dòng điện nhờ điều kiện nào của mạch và của cặp điện cực kim loại, và vì sao cần mắc nối tiếp nhiều quả chanh mới thắp sáng được đèn LED?',
  disclaimer: 'Bản dựng thử, chưa có giáo viên duyệt. Thí nghiệm theo bài 15 Hoá 12 Kết nối tri thức (lấy qua mô tả của dự án, chưa đối chiếu sách in). Thể tích dung dịch mỗi cốc, khối lượng lá điện cực và điện trở nhánh LED do bài tự đặt để khớp số đo chuẩn ở 25 °C.',
  tu: [
    ['Anode (−) và cathode (+) trong pin điện hoá', 'Ở pin Galvani, anode (−) là điện cực xảy ra quá trình oxi hoá (kim loại hoạt động mạnh hơn nhường electron), còn cathode (+) là điện cực xảy ra quá trình khử (cation nhận electron).'],
    ['Cầu muối', 'Ống chữ U chứa dung dịch chất điện li trơ như KNO₃ bão hoà nối hai cốc bán pin, cho các ion K⁺ và NO₃⁻ di chuyển vào hai dung dịch để giữ trung hoà điện và khép kín mạch trong. Khi có dung dịch chứa ion Ag⁺ (như AgNO₃), không dùng cầu muối KCl vì ion Cl⁻ tạo kết tủa trắng AgCl làm tắc đầu cầu muối.'],
    ['Thế điện cực chuẩn E° và sức điện động chuẩn E°pin', 'Thế điện cực đo ở nồng độ ion 1,0 M, 25 °C so với điện cực hydrogen chuẩn (0,00 V): Zn²⁺/Zn = −0,76 V, Fe²⁺/Fe = −0,44 V, Cu²⁺/Cu = +0,34 V, Ag⁺/Ag = +0,80 V; sức điện động chuẩn của pin bằng E°cathode(+) − E°anode(−).'],
    ['Sụt áp do điện trở trong của pin chanh', 'Mỗi quả chanh cắm Zn–Cu cho sức điện động 0,90 V khi chưa nối LED nhưng có điện trở trong lớn (khoảng 200 Ω), nên khi phát dòng 1,00 mA điện áp hai cực mỗi quả giảm còn 0,70 V theo U = E − I·r.'],
  ],
};

export const steps = [
  {
    short: 'Xem cả phòng',
    bench: null,
    link: [0, 1, 2, 3],
    q: 'Ghép hai lá Zn và Cu vào hai cốc dung dịch muối hoặc cắm vào mấy quả chanh mà thắp sáng được bóng đèn LED: dòng điện ấy lấy từ đâu và cần điều kiện gì để chạy?',
    todo: 'Kéo để xoay nhìn quanh phòng, hoặc chạm vào một bàn để tới gần.',
  },
  {
    short: 'Pin Zn–Cu',
    bench: 'pin_zn_cu',
    link: 0,
    q: 'Lắp pin Galvani Zn – Cu ở nồng độ chuẩn 1,0 M: vôn kế chỉ bao nhiêu V khi có cầu muối KNO₃, và chuyện gì xảy ra ngay khi nhấc cầu muối ra?',
    todo: 'Rót 100 mL ZnSO₄ 1,0 M và 100 mL CuSO₄ 1,0 M vào hai cốc đang nối cầu muối KNO₃, kẹp dây nối vào vôn kế để đọc số chỉ mạch kín, rồi nhấc cầu muối ra để so sánh.',
  },
  {
    short: 'Đổi cặp cực',
    bench: 'cap_dien_cuc',
    link: 1,
    q: 'Giữ nguyên bán pin âm Zn trong ZnSO₄ 1,0 M, khi đổi bán pin dương từ Cu trong CuSO₄ 1,0 M sang Fe trong FeSO₄ 1,0 M thì số chỉ vôn kế đổi thế nào?',
    todo: 'Rót ZnSO₄ 1,0 M vào cốc trái, chọn muối 1,0 M cho cốc phải, cắm lá kim loại tương ứng, rồi nối dây vôn kế qua cầu muối KNO₃. Rửa cốc để đo đủ cả hai cặp Zn–Cu và Zn–Fe.',
  },
  {
    short: 'Pin chanh',
    bench: 'pin_chanh',
    link: 2,
    q: 'Một quả chanh cắm cặp lá Zn – Cu cho bao nhiêu V so với 1,10 V của pin chuẩn, và khi nối tiếp thêm từng quả chanh thì tới quả thứ mấy đèn LED đỏ (ngưỡng 1,80 V) mới sáng?',
    todo: 'Nối quả chanh 1 (đã cắm cặp lá Zn và Cu) với vôn kế và đèn LED đỏ, rồi lần lượt nối tiếp thêm quả chanh 2 và quả chanh 3 cho tới khi đèn LED sáng.',
  },
  {
    short: 'Sát hạch',
    bench: 'pin_sat_hach',
    link: 3,
    q: 'Dựa vào thế điện cực chuẩn ở 25 °C (Zn²⁺/Zn −0,76 V; Fe²⁺/Fe −0,44 V; Cu²⁺/Cu +0,34 V; Ag⁺/Ag +0,80 V), hãy lắp một pin Galvani 1,0 M đạt đúng sức điện động chuẩn mục tiêu đề giao.',
    todo: 'Chọn muối 1,0 M và cắm điện cực cho cốc âm (−), chọn muối 1,0 M và cắm điện cực cho cốc dương (+), rồi kẹp dây nối qua cầu muối KNO₃ vào vôn kế để chấm.',
  },
];

export const MIX = {
  parts: [
    {
      name: 'Đặt vấn đề',
      sub: 'Quan sát 4 bàn pin Galvani và pin chanh',
      scenes: [{ n: 'Khám phá phòng thí nghiệm', steps: [0] }],
    },
    {
      name: 'Tiến hành thí nghiệm',
      sub: 'Khảo sát điều kiện khép mạch, cặp điện cực và ghép nguồn nối tiếp',
      kind: 'rieng',
      chot: 'doc',
      scenes: [
        { n: 'Pin Zn–Cu và vai trò cầu muối', sub: 'Có cầu muối KNO₃ và mạch hở', steps: [1], cot: ['trangThaiCau', 'machDien', 'soChiV', 'capCuc'] },
        { n: 'Sức điện động theo cặp kim loại', sub: 'Đối chiếu Zn–Cu và Zn–Fe', steps: [2], cot: ['capPin', 'theChuan', 'soChiV', 'soVoiMoc'] },
        { n: 'Mắc nối tiếp pin chanh thắp LED', sub: '1 → 2 → 3 quả chanh nối tiếp', steps: [3], cot: ['soQuaTxt', 'eChuaLed', 'uKhiLed', 'dongMa', 'denLed'] },
      ],
      sum: 'Pin Galvani chỉ phát điện khi mạch ngoài và cầu muối KNO₃ cùng khép kín, cho E°pin = E°(+) − E°(−); ghép nối tiếp các pin đơn giúp cộng điện áp để vượt ngưỡng mở của tải như đèn LED.',
    },
    {
      name: 'Giải thích',
      sub: 'Đường đi của electron, ion và điện trở trong của pin chanh',
      scenes: [
        {
          n: 'Vì sao cần cầu muối và cần đủ 3 quả chanh?',
          id: 'vi-sao',
          giai: {
            buoc: 1, /* chỉ số mảng steps, đếm từ 0: bước 2 trên lộ trình (bàn pin_zn_cu) */
            q: 'Electron và các ion đi theo con đường nào trong pin Galvani, và vì sao một quả chanh cắm Zn – Cu chỉ cho 0,90 V (và còn 0,70 V khi nối tải phát dòng 1,00 mA) thay vì 1,10 V?',
            doc: [
              'Ở pin Galvani Zn – Cu, nguyên tử Zn tại anode (−) nhường electron thành ion Zn²⁺ tan vào dung dịch: Zn → Zn²⁺ + 2e⁻. Các electron theo dây dẫn mạch ngoài chạy sang lá Cu là cathode (+), nơi ion Cu²⁺ trong dung dịch nhận electron thành Cu bám lên lá Cu: Cu²⁺ + 2e⁻ → Cu. Đồng thời trong cầu muối KNO₃, anion NO₃⁻ đi về cốc ZnSO₄ và cation K⁺ đi về cốc CuSO₄ để giữ trung hoà điện cho cả hai bán pin; nhấc cầu muối ra là vòng dẫn ion bị cắt nên dòng điện dừng ngay (0,00 V).',
              'Trong pin chanh dùng cùng hai lá Zn và Cu, môi trường điện li là dịch chanh chứa citric acid mà không có ion Cu²⁺ 1,0 M, nên tại lá Cu xảy ra sự khử ion H⁺ thành khí H₂ (Zn + 2H⁺ → Zn²⁺ + H₂↑) làm sức điện động khi chưa nối LED chỉ đạt khoảng 0,90 V. Ở 1 quả (0,90 V < 1,80 V) và 2 quả nối tiếp (1,80 V vừa chạm ngưỡng mở, không còn hiệu điện thế dư), đèn LED chưa dẫn dòng (I = 0,00 mA). Tới 3 quả nối tiếp (2,70 V khi chưa nối LED), mạch phát dòng 1,00 mA qua điện trở trong lớn của chanh (200 Ω mỗi quả, sụt áp 0,20 V mỗi quả còn 0,70 V/quả) nên điện áp trên đèn đạt 2,10 V ≥ 1,80 V và đèn sáng đỏ.',
            ],
            luu: 'Mở tab Số liệu để đối chiếu số chỉ vôn kế ở hai bàn pin Galvani với các dòng 1, 2, 3 quả chanh nối tiếp.',
          },
        },
      ],
      sum: 'Electron đi ở dây dẫn ngoài từ anode (−) sang cathode (+), còn ion qua cầu muối khép kín mạch trong; điện trở trong lớn làm điện áp hai cực của pin chanh giảm khi có dòng chạy qua.',
    },
    {
      name: 'Vận dụng',
      sub: 'Lắp pin đạt sức điện động đích',
      scenes: [
        { n: 'Sát hạch', sub: 'Chọn cặp bán pin đạt E°pin mục tiêu', steps: [4], cot: ['banPin', 'eDoTxt', 'mucTieuTxt', 'ketQua'] },
      ],
      sum: 'Từ bảng thế điện cực chuẩn E°, tính được hiệu E°cathode(+) − E°anode(−) để chọn đúng cặp bán pin tạo ra sức điện động mong muốn.',
    },
  ],
  tu: meta.tu,
  tongKet: 'Pin Galvani biến đổi trực tiếp hoá năng của phản ứng oxi hoá – khử tự diễn biến thành điện năng với E°pin = E°cathode(+) − E°anode(−) khi mạch dây dẫn và cầu muối KNO₃ cùng khép kín; khi một nguồn đơn có sức điện động thấp và điện trở trong lớn như pin chanh (0,90 V khi chưa nối LED, 0,70 V ở 1,00 mA), mắc nối tiếp đủ 3 quả giúp đạt 2,10 V để thắp sáng đèn LED đỏ.',
};

const VIEC_CAM_CUC2 = {
  id: 'camCuc2',
  role: 'prepare',
  verb: 'dip',
  item: 'eCu',
  items: ['eCu', 'eFe'],
  into: ['cK'],
  needs: ['chonMuoi2'],
  label: 'Cắm lá điện cực dương (+) tương ứng vào cốc bán pin dương',
  guard(B) {
    VIEC_CAM_CUC2.item = B.level.catKl === 'Fe' ? 'eFe' : 'eCu';
    return null;
  },
};

const VIEC_CAM_AM4 = {
  id: 'camAm4',
  role: 'prepare',
  verb: 'dip',
  item: 'eZn',
  items: ['eZn', 'eFe'],
  into: ['cA'],
  needs: ['chonMuoiAm4'],
  label: 'Cắm lá điện cực âm (−) tương ứng vào cốc âm',
  guard(B) {
    VIEC_CAM_AM4.item = B.level.anKl === 'Fe' ? 'eFe' : 'eZn';
    return null;
  },
};

const VIEC_CAM_DUONG4 = {
  id: 'camDuong4',
  role: 'prepare',
  verb: 'dip',
  item: 'eCu',
  items: ['eCu', 'eAg'],
  into: ['cK'],
  needs: ['chonMuoiDuong4'],
  label: 'Cắm lá điện cực dương (+) tương ứng vào cốc dương',
  guard(B) {
    VIEC_CAM_DUONG4.item = B.level.catKl === 'Ag' ? 'eAg' : 'eCu';
    return null;
  },
};

export const lab = {
  mode3d: {
    room: { photo: './assets/env_v3/', top: 0x1b1e21, dim: 0.72 },
    props: [
      { kind: 'stool', at: [-2.4, 5.4], opts: { color: 0x4b5563 } },
      { kind: 'stool', at: [2.4, 4.8], opts: { color: 0x4b5563 } },
      { kind: 'coatstand', at: [-22.0, -17.6], ry: 0.5 },
      { kind: 'trolley', at: [18.6, -17.2], ry: -0.2 },
    ],
    overview: { target: [0, 2.7, -2.0], w: 32.0, h: 22.0, el: 22, az: 0, fov: 40, maxDist: 86, cy: 0.5 },
  },
  benches: [
    // ---------- Bàn 1 · Pin Galvani Zn – Cu và vai trò cầu muối ----------
    {
      id: 'pin_zn_cu',
      name: 'Bàn 1 · Pin Zn – Cu và vai trò cầu muối',
      short: 'Pin Zn–Cu',
      color: '#2563eb',
      at: [-10.0, -5.6],
      closeup: true,
      closeupHold: HIEN_THI.closeupHold,
      eq: EQ.znCu,
      cond: 'mỗi cốc 100 mL dung dịch 1,0 M ở 25 °C · Zn (−) và Cu (+) · chỉ khác có hay không có cầu muối KNO₃',
      text: 'Hai cốc bán pin Zn và Cu nối qua cầu muối KNO₃ và vôn kế. Đối chiếu số chỉ vôn kế khi có cầu muối và ngay khi nhấc cầu muối ra.',
      note: 'Muối đồng độc khi nuốt: đeo găng và kính khi rót CuSO₄, đổ dung dịch đã dùng vào cốc thải; ngoài đời không tháo rời pin hay ắc quy thương mại.',
      view: { target: [0.1, 0.95, 0.2], w: 8.2, h: 2.6, el: 25, az: -4 },
      cols: ['Trạng thái cầu muối', 'Mạch điện', 'Số chỉ vôn kế (V)', 'Cực (−) · Cực (+)'],
      items: [
        KE,
        ...monBanPinZnCu(),
        CHAI_ZNSO4,
        CHAI_CUSO4,
        SINK, WASH, WASTE,
      ],
      init(B) {
        B.doc('vk', 0, 'V');
        B.tag('cA', 'Cốc trái · cốc rỗng');
        B.tag('cK', 'Cốc phải · cốc rỗng');
        B.tag('eA', 'Zn · anode (−)');
        B.tag('eK', 'Cu · cathode (+)');
        B.tag('bridge', 'Cầu muối KNO₃ · đang nối');
        B.tag('vk', 'Vôn kế');
      },
      steps: [
        {
          id: 'rotZn1',
          role: 'prepare',
          verb: 'pour',
          item: 'znso4',
          into: ['cA'],
          fill: (B) => [B.vessel.cA.fill, B.vessel.cA.fillOf(V_COC_ML)],
          label: 'Rót 100 mL ZnSO₄ 1,0 M vào cốc trái',
          apply(B) {
            B.vessel.cA.look(MAU.khongMau, 0.45);
            B.tag('cA', 'Cốc trái · ZnSO₄ 1,0 M');
          },
        },
        {
          id: 'rotCu1',
          role: 'prepare',
          verb: 'pour',
          item: 'cuso4',
          into: ['cK'],
          fill: (B) => [B.vessel.cK.fill, B.vessel.cK.fillOf(V_COC_ML)],
          needs: ['rotZn1'],
          label: 'Rót 100 mL CuSO₄ 1,0 M vào cốc phải',
          apply(B) {
            B.vessel.cK.look(MAU.cuSo4, 0.58);
            B.tag('cK', 'Cốc phải · CuSO₄ 1,0 M');
          },
        },
        {
          id: 'noiDay1',
          role: 'prepare',
          verb: 'connect',
          wires: ['wA', 'wK'],
          items: ['wA', 'wK', 'eA', 'eK', 'vk'],
          needs: ['rotCu1'],
          label: 'Kẹp dây nối Zn (−) và Cu (+) vào vôn kế (đọc khi có cầu muối)',
          apply(B) {
            const coCau = !B.ngoai('bridge');
            const kq = sucDienDong('Zn', 'Cu', coCau, true);
            B.data.daDoKin = coCau;
            B.doc('vk', kq.ePin, 'V');
          },
        },
        {
          id: 'nhacCau1',
          role: 'prepare',
          repeat: true,
          verb: 'lift',
          item: 'bridge',
          needs: ['noiDay1'],
          label: 'Nhấc cầu muối KNO₃ khỏi hai cốc (đối chứng mạch hở)',
          apply(B) {
            const daNhac = B.ngoai('bridge');
            const kq = sucDienDong('Zn', 'Cu', !daNhac, true);
            B.doc('vk', kq.ePin, 'V');
            B.tag('bridge', daNhac ? 'Cầu muối KNO₃ · đã nhấc' : 'Cầu muối KNO₃ · đang nối');
            if (daNhac) B.data.daNhacCau = true;
          },
        },
      ],
      rinse: RINSE,
      chem: {
        speed: SPEED_PIN,
        window: () => WINDOW_PIN_S,
        frame() {
          return { done: true, end: true };
        },
        show(B) {
          if (B.st.rotZn1) B.vessel.cA.look(MAU.khongMau, 0.45);
          if (B.st.rotCu1) B.vessel.cK.look(MAU.cuSo4, 0.58);
          if (B.st.noiDay1) {
            const kq = sucDienDong('Zn', 'Cu', !B.ngoai('bridge'), true);
            B.doc('vk', kq.ePin, 'V');
          }
        },
        read(B) {
          const daNoi = !!B.st.noiDay1;
          const coCau = !B.ngoai('bridge');
          const kq = sucDienDong('Zn', 'Cu', coCau, daNoi);
          const ttCau = !daNoi && coCau ? 'Đang nối (chưa kẹp dây)' : coCau ? 'Đang nối' : 'Đã nhấc';
          return {
            label: 'Số chỉ vôn kế',
            big: fmt(kq.ePin, 2),
            unit: 'V',
            cells: [
              ['Anode (−)', 'Zn / Zn²⁺'],
              ['Cathode (+)', 'Cu²⁺ / Cu'],
              ['Cầu muối KNO₃', ttCau],
            ],
          };
        },
      },
    },

    // ---------- Bàn 2 · Sức điện động theo cặp kim loại ----------
    {
      id: 'cap_dien_cuc',
      name: 'Bàn 2 · Sức điện động theo cặp kim loại',
      short: 'Đổi cặp cực',
      color: '#0891b2',
      at: [10.0, -5.6],
      ref: { catKl: 'Cu' },
      closeup: true,
      closeupHold: HIEN_THI.closeupHold,
      eq: EQ.znCu,
      cond: 'mỗi cốc 100 mL dung dịch 1,0 M ở 25 °C · giữ Zn trong ZnSO₄ 1,0 M (−) và cầu muối KNO₃ · chỉ khác cặp điện cực dương (+)',
      text: 'Giữ nguyên bán pin âm Zn trong ZnSO₄ 1,0 M và cầu muối KNO₃, thay đổi bán pin dương giữa CuSO₄/Cu và FeSO₄/Fe để so sánh E°pin.',
      note: 'Muối đồng độc khi nuốt: đeo găng và kính khi thao tác với dung dịch muối, thu gom dung dịch sau thí nghiệm vào cốc thải, không đổ thẳng xuống bồn rửa.',
      view: { target: [0.1, 0.95, 0.25], w: 8.6, h: 2.7, el: 25, az: -4 },
      cols: ['Cặp pin (− / +)', 'E°(−) · E°(+) (V)', 'Số chỉ vôn kế (V)', 'So với Zn–Cu'],
      items: [
        KE,
        ...monBanCapDienCuc(),
        CHAI_ZNSO4,
        CHAI_CUSO4,
        CHAI_FESO4_THU,
        SINK, WASH, WASTE,
      ],
      init(B) {
        B.level.catKl = 'Cu';
        VIEC_CAM_CUC2.item = 'eCu';
        B.doc('vk', 0, 'V');
        B.tag('cA', 'Bán pin âm · cốc rỗng');
        B.tag('cK', 'Bán pin dương · cốc rỗng');
        B.tag('eA', 'Zn · anode (−)');
        B.tag('eCu', 'Cu · cathode (+)');
        B.tag('eFe', 'Fe · cathode (+)');
        B.tag('bridge', 'Cầu muối KNO₃ · đang nối');
        B.tag('vk', 'Vôn kế');
      },
      touch(B, id) {
        if (B.st.chonMuoi2 && !B.st.camCuc2) {
          if (id === 'eCu' && B.level.catKl === 'Fe') {
            return 'Cốc bán pin dương đang chứa FeSO₄ 1,0 M: hãy cắm lá Fe · cathode (+).';
          }
          if (id === 'eFe' && B.level.catKl === 'Cu') {
            return 'Cốc bán pin dương đang chứa CuSO₄ 1,0 M: hãy cắm lá Cu · cathode (+).';
          }
        }
        return null;
      },
      steps: [
        {
          id: 'rotZn2',
          role: 'prepare',
          verb: 'pour',
          item: 'znso4',
          into: ['cA'],
          fill: (B) => [B.vessel.cA.fill, B.vessel.cA.fillOf(V_COC_ML)],
          label: 'Rót 100 mL ZnSO₄ 1,0 M vào cốc bán pin âm',
          apply(B) {
            B.vessel.cA.look(MAU.khongMau, 0.45);
            B.tag('cA', 'Bán pin âm · ZnSO₄ 1,0 M');
          },
        },
        {
          id: 'chonMuoi2',
          role: 'choose',
          var: 'catKl',
          verb: 'pour',
          into: ['cK'],
          fill: (B) => [B.vessel.cK.fill, B.vessel.cK.fillOf(V_COC_ML)],
          needs: ['rotZn2'],
          label: 'Chọn dung dịch muối 1,0 M rót vào cốc bán pin dương',
          options: [
            { v: 'Cu', item: 'cuso4', label: 'CuSO₄ 1,0 M' },
            { v: 'Fe', item: 'feso4', label: 'FeSO₄ 1,0 M' },
          ],
          apply(B) {
            const kl = B.level.catKl === 'Fe' ? 'Fe' : 'Cu';
            VIEC_CAM_CUC2.item = kl === 'Fe' ? 'eFe' : 'eCu';
            B.vessel.cK.look(mauDungDich(kl), kl === 'Cu' ? 0.58 : 0.52);
            B.tag('cK', `Bán pin dương · ${MUOI_CUA[kl]} 1,0 M`);
          },
        },
        VIEC_CAM_CUC2,
        {
          id: 'noiDo2',
          role: 'start',
          verb: 'connect',
          wires: ['wA', 'wK'],
          items: ['wA', 'wK', 'eA', 'eCu', 'eFe', 'bridge', 'vk'],
          needs: ['camCuc2'],
          label: 'Kẹp dây nối hai điện cực vào vôn kế để đo E°pin',
          apply(B) {
            const kl = B.level.catKl === 'Fe' ? 'Fe' : 'Cu';
            const kq = sucDienDong('Zn', kl, true, true);
            B.data.ePin = kq.ePin;
            B.doc('vk', kq.ePin, 'V');
          },
        },
      ],
      rinse: RINSE,
      chem: {
        speed: SPEED_PIN,
        window: () => WINDOW_PIN_S,
        frame(B, t) {
          const kl = B.level.catKl === 'Fe' ? 'Fe' : 'Cu';
          const kq = sucDienDong('Zn', kl, true, true);
          B.doc('vk', kq.ePin, 'V');
          if (t < WINDOW_PIN_S) return { done: false };
          B.data.daDo = true;
          return { done: true };
        },
        row: (B) => dongCapDienCuc(B),
        show(B) {
          if (B.st.rotZn2) B.vessel.cA.look(MAU.khongMau, 0.45);
          if (B.st.chonMuoi2) {
            const kl = B.level.catKl === 'Fe' ? 'Fe' : 'Cu';
            B.vessel.cK.look(mauDungDich(kl), kl === 'Cu' ? 0.58 : 0.52);
          }
          if (B.st.noiDo2) {
            const kl = B.level.catKl === 'Fe' ? 'Fe' : 'Cu';
            B.doc('vk', sucDienDong('Zn', kl, true, true).ePin, 'V');
          }
        },
        read(B) {
          const daChon = !!B.st.chonMuoi2;
          const kl = B.level.catKl === 'Fe' ? 'Fe' : 'Cu';
          const daDo = !!B.st.noiDo2;
          const kq = daDo ? sucDienDong('Zn', kl, true, true) : { ePin: 0 };
          return {
            label: 'Số chỉ vôn kế',
            big: fmt(kq.ePin, 2),
            unit: 'V',
            cells: [
              ['E°(−) Zn²⁺/Zn', `${dauThe(THE_CHUAN.Zn)} V`],
              ['E°(+) đang chọn', daChon ? `${dauThe(THE_CHUAN[kl])} V` : '—'],
              ['So với Zn–Cu', daDo ? (kl === 'Cu' ? 'Mốc đối chứng' : 'Thấp hơn') : '—'],
            ],
          };
        },
      },
    },

    // ---------- Bàn 3 · Mắc nối tiếp pin chanh thắp LED ----------
    {
      id: 'pin_chanh',
      name: 'Bàn 3 · Mắc nối tiếp pin chanh thắp LED',
      short: 'Pin chanh',
      color: '#ca8a04',
      at: [-10.0, 5.2],
      closeup: true,
      closeupHold: HIEN_THI.closeupHold,
      eq: EQ.chanhTat,
      cond: 'cặp lá Zn (−) và Cu (+) cắm trong quả chanh · LED đỏ mở từ 1,80 V (cần ≥ 1,00 mA) · chỉ khác số quả mắc nối tiếp',
      text: 'Ba quả chanh cắm sẵn cặp lá Zn và Cu nối với vôn kế và đèn LED đỏ. Thêm lần lượt quả 1 → quả 2 → quả 3 nối tiếp để tìm ngưỡng đèn sáng.',
      note: 'Quả chanh đã cắm lá kim loại không dùng làm thực phẩm sau thí nghiệm; pin và ắc quy thương mại chứa acid, kiềm và kim loại nặng, hết hạn phải thu gom đúng nơi, không tháo rời.',
      view: { target: [0.1, 0.9, 0.25], w: 8.6, h: 2.6, el: 25, az: -4 },
      cols: ['Số quả nối tiếp', 'E chưa nối LED (V)', 'U khi nối LED (V)', 'Dòng I (mA)', 'Đèn LED'],
      items: [
        { id: 'fr1', kind: 'fruit', at: [-1.5, 0.05], tag: 'Chanh 1 · Zn (−) · Cu (+)', lop: 'giua', tram: 'f1' },
        { id: 'fr2', kind: 'fruit', at: [-0.3, 0.05], tag: 'Chanh 2 · Zn (−) · Cu (+)', lop: 'giua', tram: 'f2' },
        { id: 'fr3', kind: 'fruit', at: [0.9, 0.05], tag: 'Chanh 3 · Zn (−) · Cu (+)', lop: 'giua', tram: 'f3' },
        { id: 'z1', kind: 'electrode', in: 'fr1', at: [0, 0.1, 0], opts: { chat: 'Zn', dang: 'lá', cuc: 'anode' } },
        { id: 'c1', kind: 'electrode', in: 'fr1', at: [0, 0.1, 0], opts: { chat: 'Cu', dang: 'lá', cuc: 'cathode' } },
        { id: 'z2', kind: 'electrode', in: 'fr2', at: [0, 0.1, 0], opts: { chat: 'Zn', dang: 'lá', cuc: 'anode' } },
        { id: 'c2', kind: 'electrode', in: 'fr2', at: [0, 0.1, 0], opts: { chat: 'Cu', dang: 'lá', cuc: 'cathode' } },
        { id: 'z3', kind: 'electrode', in: 'fr3', at: [0, 0.1, 0], opts: { chat: 'Zn', dang: 'lá', cuc: 'anode' } },
        { id: 'c3', kind: 'electrode', in: 'fr3', at: [0, 0.1, 0], opts: { chat: 'Cu', dang: 'lá', cuc: 'cathode' } },
        { id: 'vm3', kind: 'meter', at: [2.1, 0.05], opts: { donVi: 'V' }, tag: 'Vôn kế', lop: 'giua', tram: ['f1', 'f2', 'f3'] },
        { id: 'led1', kind: 'led', at: [-0.3, 1.15], tag: 'LED đỏ · tắt', lop: 'truoc', tram: ['f1', 'f2', 'f3'] },
        { id: 'wNeg3', kind: 'wire', opts: { tu: 'vm3', den: 'z1', mau: 'den' } },
        { id: 'wPos3', kind: 'wire', opts: { tu: 'vm3', den: (B) => ((B.data && B.data.qua) === 3 ? 'c3' : (B.data && B.data.qua) === 2 ? 'c2' : 'c1'), mau: 'do' } },
        { id: 'wLedNeg', kind: 'wire', opts: { tu: 'led1', den: 'z1', mau: 'den' } },
        { id: 'wLedPos', kind: 'wire', opts: { tu: 'led1', den: (B) => ((B.data && B.data.qua) === 3 ? 'c3' : (B.data && B.data.qua) === 2 ? 'c2' : 'c1'), mau: 'do' } },
        { id: 'w12', kind: 'wire', opts: { tu: 'c1', den: 'z2', mau: 'vang' }, show: (B) => !!(B.st.macQua2 || (B.data && B.data.qua >= 2)) },
        { id: 'w23', kind: 'wire', opts: { tu: 'c2', den: 'z3', mau: 'vang' }, show: (B) => !!(B.st.macQua3 || (B.data && B.data.qua >= 3)) },
        SINK, WASH, WASTE,
      ],
      init(B) {
        B.data.qua = 0;
        B.doc('vm3', 0, 'V');
        B.doc('led1', 0);
        B.switch('led1', false);
        B.tag('fr1', 'Chanh 1 · Zn (−) · Cu (+)');
        B.tag('fr2', 'Chanh 2 · Zn (−) · Cu (+)');
        B.tag('fr3', 'Chanh 3 · Zn (−) · Cu (+)');
        B.tag('led1', 'LED đỏ · tắt');
        B.tag('vm3', 'Vôn kế');
      },
      steps: [
        {
          id: 'macQua1',
          role: 'prepare',
          verb: 'connect',
          wires: ['wNeg3', 'wPos3', 'wLedNeg', 'wLedPos'],
          items: ['fr1', 'vm3', 'led1', 'wNeg3', 'wPos3', 'wLedNeg', 'wLedPos'],
          label: 'Nối quả chanh 1 với vôn kế và đèn LED đỏ',
          guard(B) {
            B.data.qua = 1;
            return null;
          },
          apply(B) {
            const kq = pinChanh(1, true);
            B.data.qua = 1;
            B.doc('vm3', kq.uDo, 'V');
            B.doc('led1', 0);
            B.switch('led1', false);
            B.tag('led1', 'LED đỏ · tắt');
          },
        },
        {
          id: 'macQua2',
          role: 'prepare',
          verb: 'connect',
          wires: ['w12', 'wPos3', 'wLedPos'],
          items: ['fr2', 'w12', 'wPos3', 'wLedPos'],
          needs: ['macQua1'],
          label: 'Nối tiếp thêm quả chanh 2 (chuyển kẹp dương sang quả 2)',
          guard(B) {
            B.data.qua = 2;
            hienMon(B, 'w12');
            return null;
          },
          apply(B) {
            const kq = pinChanh(2, true);
            B.data.qua = 2;
            B.doc('vm3', kq.uDo, 'V');
            B.doc('led1', 0);
            B.switch('led1', false);
            B.tag('led1', 'LED đỏ · tắt');
          },
        },
        {
          id: 'macQua3',
          role: 'start',
          verb: 'connect',
          wires: ['w23', 'wPos3', 'wLedPos'],
          items: ['fr3', 'w23', 'wPos3', 'wLedPos'],
          needs: ['macQua2'],
          label: 'Nối tiếp thêm quả chanh 3 (chuyển kẹp dương sang quả 3)',
          guard(B) {
            B.data.qua = 3;
            hienMon(B, 'w12');
            hienMon(B, 'w23');
            return null;
          },
          apply(B) {
            const kq = pinChanh(3, true);
            B.data.qua = 3;
            B.doc('vm3', kq.uDo, 'V');
            B.doc('led1', kq.ledSang ? 1 : 0);
            B.switch('led1', kq.ledSang);
            B.tag('led1', kq.ledSang ? `LED đỏ · sáng (${fmt(kq.iMa, 2)} mA)` : 'LED đỏ · tắt');
          },
        },
      ],
      rinse: RINSE,
      chem: {
        speed: SPEED_CHANH,
        window: () => WINDOW_CHANH_S,
        frame(B, t) {
          const kq = pinChanh(3, true);
          B.doc('vm3', kq.uDo, 'V');
          B.doc('led1', kq.ledSang ? 1 : 0);
          B.switch('led1', kq.ledSang);
          if (t < WINDOW_CHANH_S) return { done: false };
          B.data.daSang3 = true;
          return { done: true };
        },
        row: () => dongPinChanh(3),
        show(B) {
          const n = B.st.macQua3 ? 3 : B.st.macQua2 ? 2 : B.st.macQua1 ? 1 : 0;
          if (n > 0) {
            const kq = pinChanh(n, true);
            B.doc('vm3', kq.uDo, 'V');
            B.doc('led1', kq.ledSang ? 1 : 0);
            B.switch('led1', kq.ledSang);
          }
        },
        read(B) {
          const n = B.st.macQua3 ? 3 : B.st.macQua2 ? 2 : B.st.macQua1 ? 1 : 0;
          const kq = pinChanh(n, true);
          return {
            label: 'Số chỉ vôn kế',
            big: fmt(kq.uDo, 2),
            unit: 'V',
            cells: [
              ['E chưa nối LED', `${fmt(kq.eChuaLed, 2)} V`],
              ['Dòng qua LED', `${fmt(kq.iMa, 2)} mA`],
              ['Đèn LED đỏ', kq.ledSang ? 'Sáng' : 'Tắt'],
            ],
          };
        },
      },
    },

    // ---------- Bàn 4 · Sát hạch lắp pin đạt sức điện động đích ----------
    {
      id: 'pin_sat_hach',
      name: 'Bàn 4 · Sát hạch: lắp pin đạt sức điện động đích',
      short: 'Sát hạch',
      color: '#7c3aed',
      at: [10.0, 5.2],
      ref: { anKl: 'Zn', catKl: 'Cu' },
      closeup: true,
      closeupHold: HIEN_THI.closeupHold,
      eq: EQ.feCu,
      cond: (B) => {
        const seed = (B && B.data && B.data.seed) || (B && B.opts && B.opts.seed) || 1;
        const mt = mucTieu(seed);
        return `mỗi cốc 100 mL dung dịch 1,0 M ở 25 °C · cầu muối KNO₃ · lắp pin đạt mục tiêu E°pin = ${fmt(mt.ePin, 2)} V`;
      },
      text: 'Bốn dung dịch muối 1,0 M và bốn lá kim loại tương ứng ở 25 °C. Tự tính E°pin = E°(+) − E°(−) để lắp đúng pin Galvani đạt sức điện động chuẩn đề giao.',
      note: 'Muối đồng độc khi nuốt: đeo găng và kính khi rót các dung dịch muối, đổ dung dịch đã dùng vào cốc thải; ngoài đời không tháo rời hay làm đoản mạch pin thương mại.',
      view: { target: [0.1, 0.95, 0.25], w: 9.0, h: 2.8, el: 25, az: -4 },
      cols: ['Bán pin (−) · (+)', 'E đo được (V)', 'Mục tiêu (V)', 'Kết quả'],
      items: [
        KE,
        ...monBanSatHach(),
        CHAI_ZNSO4,
        CHAI_FESO4_MAU,
        CHAI_CUSO4,
        CHAI_AGNO3,
        SINK, WASH, WASTE,
      ],
      init(B) {
        const seed = (B.opts && B.opts.seed) || (B.data && B.data.seed) || 1;
        B.data.seed = seed;
        B.data.khoa = false;
        B.data.examOk = false;
        B.data.examSai = false;
        B.data.eVuaDo = null;
        B.level.anKl = 'Zn';
        B.level.catKl = 'Cu';
        VIEC_CAM_AM4.item = 'eZn';
        VIEC_CAM_DUONG4.item = 'eCu';
        syncLuaChonSatHach(B);
        B.doc('vk', 0, 'V');
        B.tag('cA', 'Cốc âm (−) · cốc rỗng');
        B.tag('cK', 'Cốc dương (+) · cốc rỗng');
        B.tag('eZn', 'Zn · anode (−)');
        B.tag('eFe', 'Fe · anode (−)');
        B.tag('eCu', 'Cu · cathode (+)');
        B.tag('eAg', 'Ag · cathode (+)');
        B.tag('bridge', 'Cầu muối KNO₃ · đang nối');
        B.tag('vk', 'Vôn kế');
      },
      touch(B, id) {
        if (B.st.chonMuoiAm4 && !B.st.camAm4) {
          if (id === 'eZn' && B.level.anKl === 'Fe') return 'Cốc âm (−) đang chứa FeSO₄ 1,0 M: hãy cắm lá Fe · anode (−).';
          if (id === 'eFe' && B.level.anKl === 'Zn') return 'Cốc âm (−) đang chứa ZnSO₄ 1,0 M: hãy cắm lá Zn · anode (−).';
        }
        if (B.st.chonMuoiDuong4 && !B.st.camDuong4) {
          if (id === 'eCu' && B.level.catKl === 'Ag') return 'Cốc dương (+) đang chứa AgNO₃ 1,0 M: hãy cắm lá Ag · cathode (+).';
          if (id === 'eAg' && B.level.catKl === 'Cu') return 'Cốc dương (+) đang chứa CuSO₄ 1,0 M: hãy cắm lá Cu · cathode (+).';
        }
        return null;
      },
      steps: [
        {
          id: 'chonMuoiAm4',
          role: 'choose',
          var: 'anKl',
          verb: 'pour',
          into: ['cA'],
          fill: (B) => [B.vessel.cA.fill, B.vessel.cA.fillOf(V_COC_ML)],
          label: 'Chọn muối 1,0 M rót vào cốc âm (−)',
          options: [
            { ...LUA_CHON_AM.Zn, off: (B) => !!(B.data && B.data.khoa) },
            { ...LUA_CHON_AM.Fe, off: (B) => !!(B.data && B.data.khoa) },
          ],
          apply(B) {
            const kl = B.level.anKl === 'Fe' ? 'Fe' : 'Zn';
            VIEC_CAM_AM4.item = kl === 'Fe' ? 'eFe' : 'eZn';
            B.vessel.cA.look(mauDungDich(kl), kl === 'Fe' ? 0.52 : 0.45);
            B.tag('cA', `Cốc âm (−) · ${MUOI_CUA[kl]} 1,0 M`);
          },
        },
        VIEC_CAM_AM4,
        {
          id: 'chonMuoiDuong4',
          role: 'choose',
          var: 'catKl',
          verb: 'pour',
          into: ['cK'],
          fill: (B) => [B.vessel.cK.fill, B.vessel.cK.fillOf(V_COC_ML)],
          needs: ['camAm4'],
          label: 'Chọn muối 1,0 M rót vào cốc dương (+)',
          options: [
            { ...LUA_CHON_DUONG.Cu, off: (B) => !!(B.data && B.data.khoa) },
            { ...LUA_CHON_DUONG.Ag, off: (B) => !!(B.data && B.data.khoa) },
          ],
          apply(B) {
            const kl = B.level.catKl === 'Ag' ? 'Ag' : 'Cu';
            VIEC_CAM_DUONG4.item = kl === 'Ag' ? 'eAg' : 'eCu';
            B.vessel.cK.look(mauDungDich(kl), kl === 'Cu' ? 0.58 : 0.45);
            B.tag('cK', `Cốc dương (+) · ${MUOI_CUA[kl]} 1,0 M`);
          },
        },
        VIEC_CAM_DUONG4,
        {
          id: 'noiDo4',
          role: 'start',
          verb: 'connect',
          wires: ['wA', 'wK'],
          items: ['wA', 'wK', 'eZn', 'eFe', 'eCu', 'eAg', 'bridge', 'vk'],
          needs: ['camDuong4'],
          label: 'Kẹp dây nối hai lá điện cực vào vôn kế để đo và chấm',
          apply(B) {
            const anKl = B.level.anKl === 'Fe' ? 'Fe' : 'Zn';
            const catKl = B.level.catKl === 'Ag' ? 'Ag' : 'Cu';
            const kq = sucDienDong(anKl, catKl, true, true);
            B.data.eVuaDo = kq.ePin;
            B.doc('vk', kq.ePin, 'V');
          },
        },
      ],
      rinse: RINSE,
      chem: {
        speed: SPEED_PIN,
        window: () => WINDOW_PIN_S,
        frame(B, t) {
          const anKl = B.level.anKl === 'Fe' ? 'Fe' : 'Zn';
          const catKl = B.level.catKl === 'Ag' ? 'Ag' : 'Cu';
          const kq = sucDienDong(anKl, catKl, true, true);
          B.doc('vk', kq.ePin, 'V');
          if (t < WINDOW_PIN_S) return { done: false };
          const seed = (B.data && B.data.seed) || (B.opts && B.opts.seed) || 1;
          const mt = mucTieu(seed);
          const ok = datDich(kq.ePin, mt);
          B.data.eVuaDo = kq.ePin;
          if (ok) {
            B.data.examOk = true;
            B.data.examSai = false;
            B.data.khoa = false;
          } else {
            B.data.examOk = false;
            B.data.examSai = true;
            B.data.khoa = true;
            B.say(CH4_LOI);
          }
          return { done: true };
        },
        row: (B) => dongSatHach(B),
        show(B) {
          if (B.st.chonMuoiAm4) {
            const kl = B.level.anKl === 'Fe' ? 'Fe' : 'Zn';
            B.vessel.cA.look(mauDungDich(kl), kl === 'Fe' ? 0.52 : 0.45);
          }
          if (B.st.chonMuoiDuong4) {
            const kl = B.level.catKl === 'Ag' ? 'Ag' : 'Cu';
            B.vessel.cK.look(mauDungDich(kl), kl === 'Cu' ? 0.58 : 0.45);
          }
          if (B.st.noiDo4) {
            const anKl = B.level.anKl === 'Fe' ? 'Fe' : 'Zn';
            const catKl = B.level.catKl === 'Ag' ? 'Ag' : 'Cu';
            B.doc('vk', sucDienDong(anKl, catKl, true, true).ePin, 'V');
          }
        },
        read(B) {
          const seed = (B.data && B.data.seed) || (B.opts && B.opts.seed) || 1;
          const mt = mucTieu(seed);
          const daDo = !!B.st.noiDo4;
          const eDo = daDo && B.data && Number.isFinite(B.data.eVuaDo) ? B.data.eVuaDo : 0;
          const tt = !daDo
            ? 'Chưa đo'
            : B.data && B.data.examOk
              ? 'Đạt'
              : B.data && B.data.examSai
                ? 'Chưa đúng'
                : 'Đang chấm';
          return {
            label: 'Số chỉ vôn kế',
            big: fmt(eDo, 2),
            unit: 'V',
            cells: [
              ['Mục tiêu E°pin', `${fmt(mt.ePin, 2)} V`],
              ['E vừa đo', daDo ? `${fmt(eDo, 2)} V` : '—'],
              ['Trạng thái', tt],
            ],
          };
        },
      },
    },
  ],
};
