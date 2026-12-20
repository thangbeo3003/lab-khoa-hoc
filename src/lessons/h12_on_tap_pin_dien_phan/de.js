// CHEM12-56 · Ôn tập chương 5 (Hoá 12 KNTT bài 17, tr. 85–86): thiết kế pin và bể điện phân.
// Khuôn K2 (DEFINE_ON_TAP mục 2g): lấy NGUYÊN bàn Sát hạch của hai bài gốc đã nghiệm thu,
//   12-01 bàn `pin_sat_hach` (lắp pin đạt E°pin đích) và 12-02 bàn `ma` (mạ đồng lên lá Fe đạt khối lượng đích).
// Đề theo stemlabs (CSV dòng CHEM12-56): NV1 chọn cặp điện cực, dung dịch để pin đạt E mục tiêu; NV2 chọn điện cực, dòng, thời gian để mạ lượng kim loại cho trước;
// HS dự đoán trước khi chạy. Câu vận dụng mạ 6,5 g Zn, 2,0 A, hiệu suất 80 % lấy từ CSV (app_source "giả định" → bai_tu_dat).
// Không gõ số tay: E°, đích, khối lượng mạ, F, M đều gọi hàm/hằng của model bài gốc (phép thử T20).
import { LESSONS } from '../../catalog/hoa.js';
import { fmt } from '../../shell/shell.js';
import { lab as LAB_PIN, sucDienDong, mucTieu, seedMoi as seedMoiPin, seedPhien as seedPhienPin, datDich, eqCuaBan as eqPin } from '../h12_pin_galvani/giao_an.js';
import { THE_CHUAN, F_CONST, M_ZN, M_CU, MUC_TIEU } from '../h12_pin_galvani/model.js';
import { lab as LAB_DP, dongMa, maDong, mucTieuMa, nextSeed, seedPhien as seedPhienMa, kiemMa, eqCuaBan as eqDp } from '../h12_dien_phan/giao_an.js';
import { DONG_MA, TG_MA } from '../h12_dien_phan/model.js';

const book = LESSONS.find((o) => o.code === 'CHEM12-56');
const benchOf = (L, id) => L.benches.find((b) => b.id === id);
const PIN = benchOf(LAB_PIN, 'pin_sat_hach');
const MA = benchOf(LAB_DP, 'ma');

/* Lựa chọn của bàn gốc (không gõ lại): kim loại cực âm, cực dương ở bàn pin */
const optsOf = (B, sid) => B.steps.find((s) => s.id === sid).options.map((o) => o.v);
export const AM = optsOf(PIN, 'chonMuoiAm4');
export const DUONG = optsOf(PIN, 'chonMuoiDuong4');
export const CAP = AM.flatMap((a) => DUONG.map((c) => ({ v: `${a}_${c}`, an: a, cat: c, e: sucDienDong(a, c, true, true).ePin })));
export const COMBO = DONG_MA.flatMap((I) => TG_MA.map((t) => ({ I, t, q: +(I * t).toFixed(1) })));

/* Đưa seed đề vào bàn gốc như lesson.js của bài gốc vẫn làm (opts.seed + mở khoá dữ liệu Sát hạch) */
function datSeed(B, seed) {
  if (!B) return;
  B.opts.seed = seed;
  if (B.data) Object.assign(B.data, { seed, khoa: false, examOk: false, examSai: false, eVuaDo: null });
}
const sv = (v) => fmt(v, 2) + ' V';
const dauThe = (v) => (Math.abs(v) < 1e-6 ? '0,00' : (v > 0 ? '+' : '−') + fmt(Math.abs(v), 2));

/* Đáp án đúng của ô đoán: cặp có E°pin bằng đích; Q của tổ hợp (I, t) mạ trúng khoảng đích (hàm bài gốc) */
export const capDung = (seed) => CAP.find((c) => datDich(c.e, mucTieu(seed)));
export const qDung = (seed) => COMBO.filter((c) => kiemMa('dung', c.I, c.t, seed).dat);
function bonQ(seed) {
  const dung = qDung(seed)[0];
  const gan = COMBO.filter((c) => c.q !== dung.q).sort((a, b) => Math.abs(a.q - dung.q) - Math.abs(b.q - dung.q)).slice(0, 3);
  return [dung, ...gan].sort((a, b) => a.q - b.q).filter((c, k, l) => !k || c.q !== l[k - 1].q);
}

const NV_PIN = {
  bench: 'pin_sat_hach',
  short: 'Pin đạt E đích',
  ten: 'Nhiệm vụ 1 · Lắp pin đạt sức điện động đích',
  sub: 'Chọn cặp bán pin 1,0 M',
  subThi: 'Đích E°pin mới, làm một lần',
  q: 'Có ZnSO₄, FeSO₄, CuSO₄, AgNO₃ 1,0 M và bốn lá kim loại tương ứng. Lắp pin Galvani nào để vôn kế chỉ đúng sức điện động đích?',
  qThi: 'Sát hạch: đích E°pin mới. Tính trước, lắp một lần; sai thì phải làm đề mới.',
  todo: 'Chọn muối rót vào cốc âm (−), cắm lá kim loại tương ứng; làm tương tự ở cốc dương (+); kẹp dây qua cầu muối KNO₃ vào vôn kế để đo.',
  seedPhien: seedPhienPin,
  seedMoi: (seed, B) => seedMoiPin(seed, B && B.data && Number.isFinite(B.data.eVuaDo) ? B.data.eVuaDo : null),
  datSeed,
  dich: (seed) => `Vôn kế chỉ đúng E°pin = ${sv(mucTieu(seed).ePin)} (mỗi cốc 100 mL dung dịch 1,0 M, 25 °C, có cầu muối KNO₃).`,
  doan: {
    cot: 'Cặp em đoán',
    hoi: (seed) => `Cặp nào cho E°pin = ${sv(mucTieu(seed).ePin)}? Dùng E°(+) − E°(−).`,
    luaChon: () => CAP.map((c) => ({ v: c.v, label: `${c.an} (−) · ${c.cat} (+)` })),
  },
  cot: { capLap: 'Cặp đã lắp', eDo: 'E đo (V)', dich: 'Đích (V)' },
  xong: { su: 'done' },
  dong(B, seed) {
    const an = B.level.anKl === 'Fe' ? 'Fe' : 'Zn';
    const cat = B.level.catKl === 'Ag' ? 'Ag' : 'Cu';
    const e = sucDienDong(an, cat, true, true).ePin;
    const mt = mucTieu(seed);
    return { key: `s${seed}_${an}_${cat}`, an, cat, e, capLap: `${an} (−) · ${cat} (+)`, eDo: fmt(e, 2), dich: fmt(mt.ePin, 2), dat: datDich(e, mt) };
  },
  key: (B, seed) => `s${seed}_${B.level.anKl === 'Fe' ? 'Fe' : 'Zn'}_${B.level.catKl === 'Ag' ? 'Ag' : 'Cu'}`,
  khop: (doan, row, seed) => !!doan && doan === (capDung(seed) || {}).v,
  loi(row, kh, thi, seed) {
    const ve = row.dat ? `Vôn kế ${row.eDo} V = đích. Đạt!` : `Vôn kế ${row.eDo} V, đích ${row.dich} V: chưa đạt. Bấm Làm lại để thử đề mới.`;
    const vd = thi && !row.dat ? '' : kh ? ' Lời đoán khớp.' : ` Lời đoán lệch: cặp đúng là ${(capDung(seed) || {}).an} (−) · ${(capDung(seed) || {}).cat} (+).`;
    return `${row.capLap}: ${ve}${vd}`;
  },
  eq: (B) => eqPin('pin_sat_hach', B),
  ketLuan(seed) {
    const mt = mucTieu(seed);
    return [
      `Ghép bán pin âm ${mt.anode} (${mt.muoiAm} 1,0 M, E° = ${dauThe(mt.eAm)} V) với bán pin dương ${mt.cathode} (${mt.muoiDuong} 1,0 M, E° = ${dauThe(mt.eDuong)} V) cho E°pin = ${dauThe(mt.eDuong)} − (${dauThe(mt.eAm)}) = ${sv(mt.ePin)}.`,
      ['Kim loại có E° nhỏ hơn làm anode (−), bị oxi hoá; kim loại có E° lớn hơn làm cathode (+), ion của nó bị khử.', 'Hai thế chuẩn cách nhau càng xa thì E°pin càng lớn.'],
    ];
  },
};

const NV_MA = {
  bench: 'ma',
  short: 'Mạ đủ khối lượng',
  ten: 'Nhiệm vụ 2 · Mạ đồng đạt khối lượng đích',
  sub: 'Chọn cách mắc, dòng I, thời gian t',
  subThi: 'Khoảng khối lượng mới, làm một lần',
  q: 'Bể mạ CuSO₄ 0,20 M có lá Fe và lá Cu. Mắc thế nào, chọn dòng I và thời gian t bao nhiêu để lá Fe được mạ đúng lượng Cu đề cho?',
  qThi: 'Sát hạch: khoảng khối lượng mới. Tính Q = I·t trước, mạ một lần; sai thì phải làm đề mới.',
  todo: 'Cân lá Fe, rót CuSO₄; nối dây âm (−) và dương (+) vào hai lá; chọn dòng I và thời gian t; bật nguồn rồi cắm lá Fe; hết giờ thì cân lại lá Fe.',
  seedPhien: seedPhienMa,
  seedMoi: (seed) => nextSeed(seed),
  datSeed,
  dich: (seed) => { const mt = mucTieuMa(seed); return `Lá Fe nặng thêm từ +${fmt(mt.lo, 1)} đến +${fmt(mt.hi, 1)} mg Cu (100 mL CuSO₄ 0,20 M).`; },
  doan: {
    cot: 'Q em đoán',
    hoi: (seed) => { const mt = mucTieuMa(seed); return `Cần điện lượng Q bao nhiêu để mạ +${fmt(mt.lo, 1)} đến +${fmt(mt.hi, 1)} mg Cu? Dùng m = Q·M(Cu) / (2F).`; },
    luaChon: (seed) => bonQ(seed).map((c) => ({ v: c.q, label: `Q = ${fmt(c.q, 0)} C` })),
  },
  cot: { cachMac: 'Cách mắc · I · t', qTxt: 'Q = I·t (C)', dmFe: 'Δm lá Fe (mg)', mucTieu: 'Đích (mg)' },
  xong: { su: 'act', sid: 'canSau' },
  dong(B) {
    const r = dongMa(B);
    const q = +(r.dong * r.tg).toFixed(1);
    return { ...r, q, qTxt: fmt(q, 0) };
  },
  key: (B) => dongMa(B).key,
  khop: (doan, row, seed) => doan != null && qDung(seed).some((c) => c.q === doan),
  loi(row, kh, thi, seed) {
    const ve = row.dat ? `Lá Fe nặng thêm ${row.dmFe} mg, trong khoảng đích. Đạt!` : row.cuc === 'nguoc'
      ? `Lá Fe nối cực dương (+) nên bị tan ${row.dmFe} mg: chưa đạt. Bấm Làm lại để thử đề mới.`
      : `Lá Fe nặng thêm ${row.dmFe} mg, đích ${row.mucTieu} mg: chưa đạt. Bấm Làm lại để thử đề mới.`;
    const d = qDung(seed)[0];
    const vd = thi && !row.dat ? '' : kh ? ' Lời đoán khớp.' : ` Lời đoán lệch: Q đúng là ${fmt(d.q, 0)} C (${fmt(d.I, 1)} A × ${d.t} s).`;
    return `${row.cachMac}: ${ve}${vd}`;
  },
  eq: (B) => eqDp('ma', B),
  ketLuan(seed, last) {
    const d = qDung(seed)[0];
    const kq = maDong('dung', d.I, d.t);
    return [
      `Lá Fe nối cực âm (−) làm cathode, lá Cu nối cực dương (+) làm anode. Q = I·t = ${fmt(d.I, 1)} A × ${d.t} s = ${fmt(d.q, 0)} C cho m(Cu) = Q·M(Cu)/(2F) = ${fmt(kq.dmFeMg, 1)} mg.`,
      ['Ở cathode (−): Cu²⁺ + 2e → Cu bám lên lá Fe; ở anode (+): Cu → Cu²⁺ + 2e, nên nồng độ CuSO₄ gần như không đổi.', 'Khối lượng kim loại bám tỉ lệ với điện lượng Q = I·t (định luật Faraday).', last && last.cuc === 'nguoc' ? 'Nối ngược thì lá Fe thành anode và bị tan.' : ''].filter(Boolean),
    ];
  },
};

/* Câu vận dụng (CSV): thời gian mạ 6,5 g Zn với dòng 2,0 A, hiệu suất 80 %. Zn²⁺ nhận 2e. */
const ZN = { m: 6.5, I: 2.0, H: 0.8 }; /* bai_tu_dat (stemlabs CSV, app_source giả định) */
const tGiay = (k = 1) => (ZN.m / M_ZN) * 2 * F_CONST / (ZN.I * ZN.H) * k;
const nhanT = (s) => `≈ ${fmt(s / 3600, 1)} giờ (${fmt(Math.round(s), 0)} s)`;
const CAU = {
  hoi: `Mạ ${fmt(ZN.m, 1)} g Zn lên đồ sắt bằng dòng ${fmt(ZN.I, 1)} A, hiệu suất dòng ${Math.round(ZN.H * 100)} %. Cần điện phân trong bao lâu?`,
  luaChon: () => [
    { v: 'dung', label: nhanT(tGiay()) },
    { v: 'boH', label: nhanT(tGiay(ZN.H)) },
    { v: 'n1', label: nhanT(tGiay(0.5)) },
    { v: 'nhanH', label: nhanT(tGiay(ZN.H * ZN.H)) },
  ].sort((a, b) => a.label.localeCompare(b.label)),
  dung: () => 'dung',
  giai: () => `n(Zn) = ${fmt(ZN.m, 1)} / ${fmt(M_ZN, 2)} mol; Q cần = n·2·F; dòng chỉ có ích ${Math.round(ZN.H * 100)} % nên t = n·2·F / (I·H) ${nhanT(tGiay())}.`,
};

/* Phòng: hai bàn của hai bài gốc đặt cạnh nhau, giữ nguyên món và hành vi; chỉ đổi tên, chỗ đứng */
const LAB = {
  mode3d: LAB_PIN.mode3d,
  benches: [
    { ...PIN, name: 'Bàn 1 · Pin đạt sức điện động đích', short: 'Pin', color: '#2563eb', at: [-7.0, -3.6] },
    { ...MA, name: 'Bàn 2 · Bể mạ đồng đạt khối lượng đích', short: 'Bể mạ', color: '#7c3aed', at: [7.0, -3.6] },
  ],
};

export const DE = {
  id: 'CHEM12-56-on-tap',
  title: 'Ôn tập chương 5: thiết kế pin và bể điện phân',
  grade: 'Hoá 12',
  book: { ...book, series: 'Kết nối tri thức' },
  question: 'Pin Galvani và bể điện phân đều có anode, cathode: chọn cặp điện cực nào để pin đạt sức điện động cho trước, và chọn dòng, thời gian bao nhiêu để mạ đúng lượng kim loại?',
  chain: [['Pin', 'chọn cặp đạt E đích'], ['Bể mạ', 'chọn I, t đạt m đích'], ['Sát hạch', 'đích mới, làm một lần']],
  disclaimer: 'Bản dựng thử, chưa có giáo viên duyệt. Hai bàn lấy nguyên từ bài 12-01 và 12-02; thể tích, nồng độ, mức dòng và thời gian do bài tự đặt. Muối đồng, muối bạc độc; chỉ dùng nguồn điện hạ áp.',
  tu: [
    ['Anode và cathode', 'Anode luôn là nơi xảy ra sự oxi hoá, cathode là nơi xảy ra sự khử. Ở pin Galvani anode là cực âm (−); ở bình điện phân anode nối cực dương (+) của nguồn.'],
    ['E°pin', `E°pin = E°cathode(+) − E°anode(−); thế chuẩn ở 25 °C: Zn²⁺/Zn ${dauThe(THE_CHUAN.Zn)} V, Fe²⁺/Fe ${dauThe(THE_CHUAN.Fe)} V, Cu²⁺/Cu ${dauThe(THE_CHUAN.Cu)} V, Ag⁺/Ag ${dauThe(THE_CHUAN.Ag)} V.`],
    ['Định luật Faraday', `m = A·I·t / (n·F), với F = ${fmt(F_CONST, 0)} C/mol; mạ Cu thì n = 2, A = ${fmt(M_CU, 2)} g/mol.`],
  ],
  lab: LAB,
  dat: {
    q: 'Phòng có hai bàn: một bàn lắp pin Galvani, một bàn mạ đồng. Cùng là phản ứng oxi hoá – khử: ở bàn nào phản ứng tự sinh ra điện, ở bàn nào phải tốn điện để phản ứng xảy ra?',
    sub: 'Quan sát bàn pin và bàn bể mạ',
  },
  tienHanh: {
    sub: 'Hai nhiệm vụ: pin đạt E đích, mạ đủ khối lượng',
    sum: 'Pin đạt E đích khi chọn đúng hai thế chuẩn cách nhau một khoảng bằng E°pin; bể mạ đạt khối lượng khi lá cần mạ làm cathode (−) và Q = I·t đúng theo định luật Faraday.',
  },
  giai: {
    sub: 'Anode, cathode ở pin và ở bình điện phân',
    n: 'Vì sao dấu của anode đổi mà vai trò không đổi?',
    giai: {
      buoc: 1,
      q: 'Ở pin Galvani anode là cực âm, ở bể mạ anode lại nối cực dương. Vậy điều gì giống nhau ở anode của cả hai?',
      doc: [
        `Ở pin, kim loại có thế chuẩn nhỏ hơn tự nhường electron (bị oxi hoá) nên dư electron, là cực âm (−); electron chạy qua dây sang cathode (+), nơi ion có thế chuẩn lớn hơn nhận electron. Phản ứng tự xảy ra, hoá năng thành điện năng, E°pin = E°(+) − E°(−).`,
        `Ở bể mạ, nguồn điện bơm electron vào lá Fe nối cực âm (−), nên lá Fe là cathode: Cu²⁺ + 2e → Cu bám lên. Lá Cu nối cực dương (+) bị rút electron, là anode: Cu → Cu²⁺ + 2e. Điện năng ép phản ứng xảy ra; lượng Cu bám tỉ lệ với Q = I·t.`,
        'Giống nhau: anode luôn là nơi oxi hoá, cathode luôn là nơi khử. Khác nhau: dấu của điện cực, vì ở pin dấu do phản ứng tự sinh, còn ở bình điện phân dấu do nguồn điện áp đặt.',
      ],
      luu: 'Mở tab Số liệu để so các lượt lắp pin và các lượt mạ ở hai nhiệm vụ.',
    },
    sum: 'Anode luôn là nơi oxi hoá, cathode luôn là nơi khử; dấu của điện cực ở pin do phản ứng tự sinh, ở bình điện phân do nguồn điện.',
  },
  vanDung: {
    sub: 'Đích mới cho cả hai bàn, thêm một câu tính',
    sum: 'Thiết kế được nguồn điện hoá học theo E° và tính được điện lượng cần để mạ một lượng kim loại cho trước.',
    cau: CAU,
  },
  tongKet: 'Pin Galvani và bình điện phân là hai chiều của cùng một loại phản ứng oxi hoá – khử: pin tự sinh điện với E°pin = E°(+) − E°(−), còn bình điện phân dùng điện để phản ứng xảy ra, lượng chất ở điện cực tỉ lệ Q = I·t. Ở cả hai, anode là nơi oxi hoá, cathode là nơi khử.',
  nv: [NV_PIN, NV_MA],
};

/* Cho bộ kiểm T19–T20 */
export const _kiem = { CAP, COMBO, capDung, qDung, bonQ, MUC_TIEU, mucTieu, mucTieuMa, tGiay, CAU };
