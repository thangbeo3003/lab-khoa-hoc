// LOGIC CHEM10-02: phân loại liên kết, kéo cặp nguyên tử, đếm lân cận, cụm phân tử theo nhiệt độ, nước kéo ion khỏi mạng.
// dungCanh(): dựng MỘT cảnh (hạt, liên kết, electron, vỏ, chip) từ bảng dữ liệu hạt. 2D (flat/hat_2d.js) và 3D (kit/hat/mo_hinh_3d.js) vẽ cùng cảnh này (L1, H2).
// Thuần tính toán: chạy được bằng node (mo_hinh.test.mjs).
import { trucMay, deltaChi, loaiLienKet, lanCan, hatTam, so, cong, nhan, tru, donVi, khoangCach, LOAI } from '../../kit/hat/du_lieu.js';
import { mauHat } from '../../kit/hat/mau_hat.js';
import { CHI, LOP_E, CAP, VO, NHAN_ION, NHIET, NHIET_CUM, GOC, mangNaCl, cumNuoc, cumMethane, machParaffin, phanTuNuoc } from './du_lieu_hat.js';

export { LOAI };
export const capTheoId = (id) => CAP.find((c) => c.id === id);
/* Δχ và loại liên kết của một cặp (máy tính, ẩn tới khi học sinh chốt: L5) */
export function phanLoai(id) {
  const c = capTheoId(id), d = deltaChi(CHI, c.a, c.b);
  return { d, loai: loaiLienKet(d), chuoi: so(d) };
}

const lopNgoai = (el) => LOP_E[el].length;
const rNgoai = (el) => VO.r(lopNgoai(el));
/* Khoảng cách hai hạt nhân theo độ kéo kc (0 = xa, 1 = sát ở vị trí liên kết). Sơ đồ minh hoạ, không theo tỉ lệ (bai_tu_dat) */
export function khoangCachCap(id, kc) {
  const c = capTheoId(id), ion = phanLoai(id).loai === 'ion';
  const gan = ion ? VO.r(lopNgoai(c.a) - 1) + rNgoai(c.b) + 0.9 : 0.78 * (rNgoai(c.a) + rNgoai(c.b));
  const xa = rNgoai(c.a) + rNgoai(c.b) + 3.2;
  return gan + (1 - Math.max(0, Math.min(1, kc))) * (xa - gan);
}
/* Mức electron đáng chuyển hoặc góp ở độ kéo kc: chỉ khi đủ gần (L3: không trạng thái tự có) */
export const mucElectron = (kc) => Math.max(0, Math.min(1, (kc - 0.72) / 0.28));
/* Đồ thị thế năng: dạng Morse, chỉ hình dáng (sơ đồ minh hoạ, chờ số của sách). x = khoảng cách / khoảng cách liên kết */
const SAU = { NaCl: 1, OH: 0.82, CH: 0.7 };
export const theNang = (id, x) => SAU[id] * ((1 - Math.exp(-2.1 * (x - 1))) ** 2 - 1);
export function diemDoThi(id, kc) { const d = khoangCachCap(id, kc), d0 = khoangCachCap(id, 1); return { x: d / d0, u: theNang(id, d / d0) }; }

/* TINH THỂ: ô mạng 3 × 3 × 3 (27 ion, chốt 11/12), ion tâm và các ion sát nó (máy tính từ toạ độ, H1) */
export const MANG = mangNaCl();
export const TAM = hatTam(MANG.hat);
export const LAN_CAN_TAM = lanCan(MANG.hat, TAM).map((j) => MANG.hat[j].id);
export function demLanCan(i = TAM) { return lanCan(MANG.hat, i).length; }
/* Thứ tự nước kéo ion ra (Vận dụng): ion ít lân cận nhất bị kéo trước. Ô 3×3×3 có đỉnh khối là Cl⁻ (3 lân cận), nên mỗi lượt kéo một Cl⁻ ở đỉnh
   rồi một Na⁺ kề nó (Cl⁻ đi rồi thì Na⁺ đó chỉ còn 3 lân cận): nước kéo ra cả Na⁺ lẫn Cl⁻. 3 lượt × 2 ion (bai_tu_dat) */
export const THU_TU_TAN = (() => {
  const ke = (i) => lanCan(MANG.hat, i, { tol: 0.01 }), ds = [], da = new Set();
  for (const i of MANG.hat.map((_, i) => i).filter((i) => ke(i).length === 3)) {
    const j = ke(i).find((x) => !da.has(x) && MANG.hat[x].el !== MANG.hat[i].el); if (j == null || ds.length >= 6) continue;
    ds.push(MANG.hat[i].id, MANG.hat[j].id); da.add(i); da.add(j);
  }
  return ds;
})();

/* CỤM PHÂN TỬ theo nhiệt độ: cụm tách khi nhiệt độ vượt mốc của nó (khoa_hoc, chờ đối chiếu SGK) */
export const trangThaiCum = (T) => ({ ch4: T >= NHIET_CUM.tachCH4 ? 'tach' : 'giu', h2o: T >= NHIET_CUM.tachH2O ? 'tach' : 'giu' });
export const thayKhacBiet = (T) => trangThaiCum(T).ch4 === 'tach' && trangThaiCum(T).h2o === 'giu';
export const CUM_NUOC = cumNuoc([-4.6, 0, 0]);
export const CUM_CH4 = cumMethane([4.6, 0, 0]);

/* Câu chấm (đáp án đọc từ dữ liệu, không gõ tay) */
export const CAU_LOAI = [['ion', LOAI.ion], ['phan_cuc', LOAI.phan_cuc], ['khong_phan_cuc', LOAI.khong_phan_cuc]];
const demHat = Object.fromEntries(['Cl','Na'].map(el=>[el,MANG.hat.filter(h=>h.el===el).length]));
export function soLieuTinhThe(hat) {
  const n = hat.filter(h=>h.so).length;
  return {
    demHat, canh:MANG.canh, moTa:'Số ion trong khối '+MANG.canh+' × '+MANG.canh+' × '+MANG.canh,
    nguCanh:'Trong tinh thể', tiLe:'Na⁺ : Cl⁻ = 1 : 1',
    giaiThich:'Khối minh họa chỉ là một phần của mạng. Các ion ở biên được chia sẻ với các ô bên cạnh.',
    dem:n+'/'+(n >= LAN_CAN_TAM.length ? LAN_CAN_TAM.length : '?'),
  };
}

export const CAU_PHOI_TRI = { q: 'Mỗi Na⁺ có bao nhiêu Cl⁻ sát bên?', chon: [4, 6, 8].map((n) => ({ k: String(n), text: n + ' Cl⁻', dung: n === demLanCan() })) };
export const CAU_CUM = { q: 'Vì sao cụm H₂O còn giữ nhau khi cụm CH₄ đã tách?', chon: [
  { k: 'h', text: 'Liên kết hydrogen giữa các phân tử H₂O', dung: true, vi_sao: 'Đúng. O–H phân cực mạnh (Δχ đã đo ở màn O–H), H của phân tử này hút O của phân tử kia.' },
  { k: 'i', text: 'Liên kết ion giữa các phân tử H₂O', dung: false, vi_sao: 'H₂O không có ion. Xem lại Δχ của O–H: liên kết trong H₂O là cộng hoá trị phân cực.' },
  { k: 'n', text: 'Phân tử H₂O nặng hơn phân tử CH₄ nhiều', dung: false, vi_sao: 'H₂O và CH₄ nặng gần bằng nhau. Nhìn các nét đứt nối H của phân tử này với O của phân tử kia.' }] };
export const CAU_VD = [
  { id: 'a', q: '(a) Xếp nhiệt độ nóng chảy từ cao xuống thấp', chon: [
    { k: '0', text: 'NaCl > nến > nước đá', dung: true, vi_sao: `Đúng: ${NHIET.nongChayNaCl} °C > ${NHIET.nongChayParaffin} °C > ${NHIET.nongChayNuocDa} °C.` },
    { k: '1', text: 'nến > NaCl > nước đá', dung: false, vi_sao: 'Ở 40 °C, cả hai còn rắn. Khi tăng nhiệt độ, sáp chảy trước muối. Lực giữ hạt trong muối mạnh hơn.' },
    { k: '2', text: 'nước đá > nến > NaCl', dung: false, vi_sao: 'Nước đá tan ở 0 °C, thấp nhất trong ba chất.' }] },
  { id: 'b', q: '(b) Thứ gì giữ các hạt trong muối và trong nến?', chon: [
    { k: '0', text: 'Muối: lực hút giữa Na⁺ và Cl⁻. Nến: các phân tử paraffin không phân cực hút nhau yếu', dung: true, vi_sao: 'Đúng. Δχ(Na–Cl) ≥ 1,7 nên là liên kết ion; Δχ(C–H) < 0,4 nên phân tử paraffin chỉ hút nhau bằng van der Waals.' },
    { k: '1', text: 'Cả hai đều là liên kết ion', dung: false, vi_sao: 'Δχ(C–H) nhỏ hơn 0,4: liên kết cộng hoá trị không phân cực, không có ion trong nến.' },
    { k: '2', text: 'Muối: liên kết hydrogen. Nến: liên kết ion', dung: false, vi_sao: 'Xem lại bảng phân loại ba cặp ở phần Tiến hành.' }] },
  { id: 'c', q: '(c) Mưa trái mùa, diêm dân nên làm gì để giữ muối?', chon: [
    { k: '0', text: 'Che phủ ụ muối, thu hoạch sớm trước mưa', dung: true, vi_sao: 'Đúng. Phân tử H₂O phân cực kéo từng Na⁺, Cl⁻ ra khỏi mạng, nên cần giữ muối khỏi nước mưa.' },
    { k: '1', text: 'Để nguyên cho nắng làm khô lại', dung: false, vi_sao: 'Ion đã bị nước kéo ra thì trôi theo nước mưa, nắng sau đó không lấy lại được.' },
    { k: '2', text: 'Tưới thêm nước ngọt để rửa muối', dung: false, vi_sao: 'Thêm nước làm tan thêm muối: nước kéo ion ra khỏi mạng.' }] },
];

/* ---------- DỰNG CẢNH ---------- */
/* GÓC NHÌN MẶC ĐỊNH CHÉO (LOGIC_FINAL mục 3a, chốt 11/12): mọi cảnh có khối 3D (tinh thể, cụm phân tử, mạch paraffin) nhìn chéo yaw 35°, ngẩng 25°,
   không nhìn dọc trục mạng. Riêng cặp nguyên tử vỏ e (vòng trong mặt phẳng xy) nhìn thẳng để vòng tròn; cảnh vật thật nhìn ngang nhẹ */
export const GOC_CHEO = Object.freeze({ yaw: 35, pitch: 25 });
const mau = mauHat; /* mọi màu hạt lấy ở kit/hat/mau_hat.js */
/* Vỏ electron của một nguyên tử: các vòng và chấm electron. ngoai(k, n, goc0): vị trí chấm thứ k của lớp ngoài. Trả hạt nhân, vòng, electron */
function nguyenTuVo(id, el, tam, { boLopNgoai = 0, nhanHat = el, giuChoLienKet = null } = {}) {
  const lop = LOP_E[el], vong = [], e = [];
  lop.forEach((n, li) => {
    const R = el === 'H' ? VO.r(1) * 0.9 : VO.r(li + 1), ngoai = li === lop.length - 1;
    vong.push({ tam, r: R, mo: ngoai ? boLopNgoai : 0 });
    if (ngoai && giuChoLienKet != null) {
      /* chỗ 0 hướng về bạn liên kết (electron đó do canhCap vẽ riêng), các electron còn lại chia đều quanh vòng */
      for (let k = 1; k < n; k++) { const a = giuChoLienKet + (k * 2 * Math.PI) / n; e.push({ id: `${id}e${li}_${k}`, p: cong(tam, [R * Math.cos(a), R * Math.sin(a), 0]), mo: boLopNgoai }); }
      return;
    }
    for (let k = 0; k < n; k++) { const a = (k / n) * 2 * Math.PI + (li === 0 && (el === 'C' || el === 'O') ? Math.PI / 2 : 0.4); e.push({ id: `${id}e${li}_${k}`, p: cong(tam, [R * Math.cos(a), R * Math.sin(a), 0]), mo: ngoai ? boLopNgoai : 0 }); }
  });
  return { hat: { id, el, nhan: nhanHat, p: tam, r: VO.nhan * (el === 'H' ? 1.12 : 1.25), mau: mau(el) }, vong, e };
}

/* Cảnh kéo cặp: s = { kc, g, hien (đã chốt, được hiện Δχ) } */
export function canhCap(id, s) {
  const c = capTheoId(id), pl = phanLoai(id), d = khoangCachCap(id, s.kc), g = s.g;
  const A = [-d / 2, 0, 0], B = [d / 2, 0, 0], ion = pl.loai === 'ion';
  const RA = el => (el === 'H' ? VO.r(1) * 0.9 : rNgoai(el));
  const a = nguyenTuVo('A', c.a, A, { giuChoLienKet: 0, boLopNgoai: ion ? g : 0, nhanHat: ion && g >= 1 ? NHAN_ION[c.a] : c.a });
  const b = nguyenTuVo('B', c.b, B, { giuChoLienKet: Math.PI, nhanHat: ion && g >= 1 ? NHAN_ION[c.b] : c.b });
  const eA0 = cong(A, [RA(c.a), 0, 0]), eB0 = cong(B, [-RA(c.b), 0, 0]);
  let eA, eB;
  if (ion) {
    const Rb = RA(c.b), dich = Math.PI - Math.PI / 4;
    // Giãn bảy vị trí cũ để electron thứ tám ở đúng trên lớp ngoài Cl.
    const ngoai = b.e.filter(e=>e.id.startsWith('Be'+(lopNgoai(c.b)-1)+'_'));
    ngoai.forEach((e,k)=>{
      const v = Math.PI + 2*Math.PI*(k+1)*((1-g)/7+g/8);
      e.p = cong(B,[Rb*Math.cos(v),Rb*Math.sin(v),0]);
    });
    if (g===1) a.vong.pop();
    eA = lerp3(eA0, cong(B, [Rb * Math.cos(dich), Rb * Math.sin(dich), 0]), g); eA[1] += .48*Math.sin(g*Math.PI); eB = eB0;
  } else {
    /* cặp góp chung: lệch về nguyên tử có độ âm điện lớn hơn theo Δχ (b luôn là C hoặc O ở bài này) */
    const lech = Math.min(0.85, pl.d / 1.7), giua = cong(nhan(cong(A, B), 0.5), [lech * d * 0.32 * Math.sign(CHI[c.b] - CHI[c.a]), 0, 0]);
    eA = lerp3(eA0, cong(giua, [0, 0.16, 0]), g); eB = lerp3(eB0, cong(giua, [0, -0.16, 0]), g);
    const nhanh = .22*Math.sin(g*Math.PI);
    eA[1] += nhanh; eB[1] -= nhanh;
  }
  const e = [...a.e, ...b.e, { id: 'eA', p: eA, chuyen: true }, { id: 'eB', p: eB }];
  const chip = [
    { id: 'A', s: a.hat.nhan, p: cong(A, [0, -RA(c.a) - 0.55, 0]) },
    { id: 'B', s: b.hat.nhan, p: cong(B, [0, -RA(c.b) - 0.55, 0]) },
  ];
  const mui = [];
  if (g >= 1 && pl.loai === 'phan_cuc') {
    mui.push({ tu: cong(A, [0, RA(c.b) + 0.5, 0]), den: cong(B, [0, RA(c.b) + 0.5, 0]) });
    chip.push({ id: 'dA', s: 'δ+', p: cong(A, [-0.5, RA(c.b) + 0.95, 0]) }, { id: 'dB', s: 'δ−', p: cong(B, [0.5, RA(c.b) + 0.95, 0]) });
  }
  if (s.hien) chip.push({ id: 'kq', s: `Δχ = ${pl.chuoi}`, p: [0, RA(c.b) + 1.7, 0], kq: true });
  /* công thức Lewis (dạng sách, 2D): electron lớp ngoài đọc từ LOP_E */
  const nA = LOP_E[c.a].at(-1), nB = LOP_E[c.b].at(-1), PHAI = [0, 1, 3, 2], TRAI = [2, 1, 3, 0];
  const lewis = g < 1 ? [{ kh: c.a, e: nA, thuTu: PHAI }, { kh: c.b, e: nB, thuTu: TRAI }]
    : ion ? [{ kh: c.a, e: 0, q: '+' }, { kh: c.b, e: nB + nA, q: '−', ngoac: true }]
      : [{ kh: c.a, e: nA - 1, thuTu: TRAI }, { chung: 2 }, { kh: c.b, e: nB - 1, thuTu: [1, 3, 0, 2] }];
  return { kieu: 'vo_e', cam: { yaw: 0, pitch: 0 }, thuoc: 'so_do', hat: [a.hat, b.hat], lien: [], vong: [...a.vong, ...b.vong], e, mui, chip, lewis, vat: c.vat, keo: 'A' };
}
const lerp3 = (a, b, t) => cong(a, nhan(tru(b, a), t));

/* Rải ion theo góc vàng trên mặt phẳng nhìn, xen nhẹ chiều sâu.
   Đảo thứ tự cố định để không làm lộ mạng trước khi xếp. */
export const ION_ROI = (() => {
  const { phai, len, truoc } = trucMay(GOC_CHEO);
  const goc = Math.PI * (3 - Math.sqrt(5));
  return MANG.hat.map((_, i) => {
    const j = (i * 11) % MANG.hat.length;
    const a = j * goc, r = 0.45 * MANG.d * Math.sqrt(j + 0.5);
    return cong(cong(nhan(phai, r * Math.cos(a)), nhan(len, r * Math.sin(a))),
      nhan(truoc, 0.14 * MANG.d * Math.sin(3 * a)));
  });
})();

/* BÓC LỚP (boc 'lop', chốt 11/12): nhấc TỪNG lớp một theo trục đứng rồi đặt sang bên khối; các lớp còn lại đứng yên (không đẩy giãn cả khối).
   boc[0] là tiến độ (0..1) của lớp trên cùng, boc[1] của lớp kế… Lớp đáy không nhấc. Lớp thứ nhất sang phải, lớp thứ hai sang trái.
   Đường đi: nhấc lên 1,3 d (0–35 %), trượt ngang (30–75 %), hạ xuống ngang đáy khối (70–100 %). Lớp đặt cách khối một khe 0,6 đơn vị.
   r: bán kính Cl⁻ đang vẽ (cầu–que hay đặc khít). Trả độ dời của lớp j */
export const SO_LOP_BOC = MANG.canh - 1;
export function dichLop(j, boc = [], { r = MANG.hat[0].rQue } = {}) {
  const k = MANG.canh - 1 - j, t = k >= 0 && k < SO_LOP_BOC ? boc[k] || 0 : 0;
  if (t <= 0) return [0, 0, 0];
  const d = MANG.d, g = (MANG.canh - 1) / 2, nua = g * d + r, cao = 1.3 * d, kep = (x) => Math.max(0, Math.min(1, x));
  const xa = (2 * nua + 0.6) * (k % 2 ? -1 : 1), cuoi = -j * d; /* độ dời đứng cuối cùng: hạ xuống ngang đáy khối */
  const a = easeInOut(kep(t / 0.35)), b = easeInOut(kep((t - 0.3) / 0.45)), c = easeInOut(kep((t - 0.7) / 0.3));
  return [xa * b, a * cao + c * (cuoi - cao), 0];
}
const QUE_MANG = 0.05; /* bán kính que ô mạng (đơn vị cảnh), mảnh hơn que phân tử */

// Bước 5 mở bằng mạng hoàn chỉnh. Tách hai mặt ngoài theo trục y,
// giữ nguyên lớp giữa rồi ghép lớp dưới và lớp trên lần lượt.
// Cùng hàm cho thanh tua và Xem cả lượt, không thay tọa độ chuẩn p0.
function doDoiKhiXep(j, t) {
  const phia = j - (MANG.canh - 1) / 2;
  if (!phia || t <= 0 || t >= 1) return 0;
  const den = phia < 0 ? .38 : .65;
  const mo = easeInOut(Math.min(1, t / .31));
  const ghep = easeInOut(Math.min(1, Math.max(0, (t - den) / .35)));
  return phia * MANG.d * .86 * mo * (1 - ghep);
}

/* Cảnh tinh thể: s = { xep (0..1), dac (0..1: cầu–que → đặc khít), boc ([0..1] mỗi lớp), cat (0..1), dem: [id], tan: [{id, t}], chipTam }.
   Mặc định cầu–que ô 3×3×3: cầu thu nhỏ (Cl⁻ 0,30 d, Na⁺ 0,21 d), que xám nối ion kề. dac = 1: cầu theo bán kính thật (102 : 181 pm), que tắt.
   Mỗi ion có p0 = chỗ của nó trong mạng (H1 đo phối trí trên p0 cả khi ion còn rời hay đang bóc) */
export function canhTinhThe(s, { giai = false, theoLop = false } = {}) {
  const C = MANG.canh, N = MANG.hat.length, dem = s.dem || [], dac = easeInOut(Math.max(0, Math.min(1, s.dac || 0)));
  const rCl = MANG.hat.find((h) => h.el === 'Cl'), rLop = rCl.rQue + (rCl.r - rCl.rQue) * dac; /* bán kính Cl⁻ đang vẽ: khe giữa lớp nhấc và khối */
  const tan = new Map((s.tan || []).map((x) => [x.id, x.t]));
  const hat = [], nuoc = { hat: [], lien: [] };
  MANG.hat.forEach((h, k) => {
    const r = h.rQue + (h.r - h.rQue) * dac;
    let p = h.p;
    if (theoLop) {
      p = cong(p, [0, doDoiKhiXep(h.ijk[1], s.xep ?? 1), 0]);
    } else if (s.xep < 1) {
      const thu = (h.ijk[1] * C * C + h.ijk[2] * C + h.ijk[0]) / N;
      const vao = Math.max(0, Math.min(1, (s.xep - thu * .8) / .2));
      const e = easeInOut(vao);
      if (vao < 1) p = cong(lerp3(ION_ROI[k], h.p, e), [0, 2.6 * Math.sin(Math.PI * e), 0]);
    }
    if (theoLop && s.boc) {
      // Nhấc từng mặt theo trục y. Chừa một khoảng giữa hai lớp cho lượt nhấc tiếp theo.
      const j = h.ijk[1], t = easeInOut(s.boc[C-1-j] || 0);
      p = cong(p, [0,j*(1.35*MANG.d + 1.4*(rLop-rCl.rQue))*t,0]);
    } else p = cong(p, dichLop(h.ijk[1], s.boc, { r: rLop }));
    const so = dem.indexOf(h.id), mo = (s.cat || 0) > 0 && h.p[2] > 0.1 ? 0.85 * s.cat : 0;
    if (tan.has(h.id)) {
      const t = tan.get(h.id), ra = donVi(h.p); p = cong(p, nhan(ra, (s.xa ?? 7) * easeOut(t))); /* xa: quãng nước kéo ion ra (K5 trong cốc: 4,2 cho vừa cốc) */
      /* Na⁺: đầu O hướng vào ion; Cl⁻: một H hướng vào ion, O lùi xa hơn để H không lồng vào cầu Cl⁻ (H3, cả cầu–que và đặc khít) */
      const w = phanTuNuoc('n' + h.id, cong(p, nhan(ra, r + (h.el === 'Cl' ? 1.3 : 1.2))), h.el === 'Na' ? ra : nhan(ra, -1), [0, 1, 0]);
      nuoc.hat.push(...w.hat.map((x) => ({ ...x, r: 0.3 * (x.el === 'H' ? 0.75 : 1), mau: mau(x.el), mo: 0 }))); nuoc.lien.push(...w.lien);
    }
    hat.push({ id: h.id, el: h.el, nhan: h.nhan, p, p0: h.p, r, mau: mau(h.el), mo, so: so >= 0 ? so + 1 : null, sang: k === TAM && dem.length > 0, tan: tan.has(h.id) });
  });
  /* que ô mạng: chỉ nối hai ion kề đang đứng đúng khoảng cách mạng (ion đang bay, lớp đang nhấc, ion bị nước kéo thì que tự tắt); tắt dần khi sang đặc khít */
  const mang = [], day = 1 - Math.min(1, dac * 2);
  if (day > 0) for (const [x, y] of MANG.ke) {
    const A = hat[x], B = hat[y];
    if (A.mo > 0.4 || B.mo > 0.4 || A.tan || B.tan || Math.abs(khoangCach(A.p, B.p) - MANG.d) > 0.02) continue;
    mang.push({ a: A.id, b: B.id, kieu: 'mang', w: QUE_MANG * day });
  }
  hat.forEach((h) => { delete h.tan; });
  const tam = hat.find((h) => h.id === MANG.hat[TAM].id);
  const chip = [];
  if (tam && s.chipTam) chip.push({ id: 'tam', s: 'Na⁺ tâm', p: cong(tam.p, [0, -1.5, 0]) });
  hat.filter((h) => h.so).forEach((h) => chip.push({ id: 'so' + h.id, s: String(h.so), p: h.p, tren: true }));
  const them = giai ? canhParaffin([11, 0, 0]) : null;
  return {
    kieu: dac >= 0.5 ? 'cau_dac' : 'cau_que',
    cam: theoLop || giai ? { yaw: giai ? 154 : 26, pitch: 15 } : GOC_CHEO,
    tachLop: theoLop ? easeInOut(s.boc?.[0] || 0) : 0,
    khongVien: theoLop || giai, thuoc: 'that', bong: (s.xep ?? 1) >= 1 && !s.boc?.some(Boolean) && !giai,
    hat: [...hat, ...nuoc.hat, ...(them ? them.hat : [])], lien: [...mang, ...nuoc.lien, ...(them ? them.lien : [])],
    vong: [], e: [], mui: [], chip: [...chip, ...(them ? them.chip : [])], vat: 'muoi',
  };
}
const easeOut = (t) => 1 - (1 - t) ** 3;
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/* Ba mạch paraffin song song: các phân tử chỉ nằm cạnh nhau (van der Waals), không có liên kết giữa mạch */
export function canhParaffin(goc = [0, 0, 0]) {
  const hat = [], lien = [];
  [[0, 0, 0], [0, 2.6, 0.6], [0, -2.6, 0.6]].forEach((o, k) => {
    const m = machParaffin(6, 'p' + k);
    m.hat.forEach((h) => hat.push({ ...h, p: cong(cong(h.p, o), goc), r: h.el === 'H' ? 0.26 : 0.38, mau: mau(h.el), que: true }));
    lien.push(...m.lien);
  });
  return { hat, lien, chip: [{ id: 'paraffin', s: 'mạch paraffin (rút gọn)', p: cong(goc, [0, -4.4, 0]) }] };
}

/* Cảnh hai cụm theo nhiệt độ: s = { T, t (giây, cho chuyển động nhiệt), tachCH4 (0..1), tachH2O (0..1) } */
export function canhCum(s) {
  const hat = [], lien = [], hydro = [];
  const lac = (id, k) => { const a = 0.05 + 0.0011 * s.T; return [a * Math.sin(s.t * 3.1 + k * 1.7), a * Math.sin(s.t * 2.3 + k * 2.9), a * Math.cos(s.t * 2.7 + k)]; };
  // Bố trí hai tâm trên trục ngang của máy, chừa chỗ theo độ giãn của cả hai cụm.
  const ngang=trucMay(GOC_CHEO).phai;
  const gian = 3.2;
  const ban=4.95 + gian/2*(easeOut(s.tachCH4)+easeOut(s.tachH2O));
  const trai=nhan(ngang,-ban), phai=nhan(ngang,ban);
  const datCum = (cum, tam, tach, ten) => {
    const doiTam=tru(ten==='c'?phai:trai,tam);
    const dich = {};
    for (const h of cum.hat) {
      const k = Number(h.phanTu.slice(1));
      if (!dich[h.phanTu]) { const ra = donVi(tru(cum.hat.find((x) => x.phanTu === h.phanTu).p, tam)); dich[h.phanTu] = cong(lac(h.phanTu, k + (ten === 'c' ? 7 : 0)), nhan(ra, gian * easeOut(tach))); }
      hat.push({ id: h.id, el: h.el, nhan: h.el, p: cong(cong(h.p, doiTam), dich[h.phanTu]), r: h.el === 'H' ? 0.26 : 0.4, mau: mau(h.el), phanTu: h.phanTu, b: ten === 'w' ? 0 : 1 });
    }
    lien.push(...cum.lien);
  };
  datCum(CUM_NUOC, [-4.6, 0, 0], s.tachH2O, 'w'); datCum(CUM_CH4, [4.6, 0, 0], s.tachCH4, 'c');
  if (s.tachH2O < 0.15) hydro.push(...CUM_NUOC.hydro);
  return {
    kieu: 'cau_que', cam: GOC_CHEO, thuoc: 'so_do', bong: false, hat, lien: [...lien, ...hydro], vong: [], e: [], mui: [],
    // Tâm kính gắn với cụm, không phụ thuộc vị trí nhãn hay rung nhiệt.
    tamCum: [trai, phai], gianCum: gian * easeOut(Math.max(s.tachH2O, s.tachCH4)),
    chip: [{ id: 'w', s: 'H₂O', p: cong(trai,[0,-4.9,0]) }, { id: 'c', s: 'CH₄', p: cong(phai,[0,-4.9,0]) }, { id: 'T', s: `${s.Tmuc} K`, p: [0, 4.6, 0] }], vat: 'nuoc',
  };
}

/* Cảnh vật thật mở bài: muối và nến dưới nắng 40 °C (stemlabs). soi: 'muoi' | 'nen' | null → hiện mô hình hạt của vật đang soi */
export function canhMoBai(soi, s = {}) {
  if (soi === 'muoi') { const c = canhTinhThe({ xep: 1, dac: s.dac || 0 }); c.vat = 'muoi'; return c; }
  if (soi === 'nen') { const p = canhParaffin(); return { kieu: 'cau_que', cam: GOC_CHEO, thuoc: 'so_do', hat: p.hat, lien: p.lien, vong: [], e: [], mui: [], chip: p.chip, vat: 'nen' }; }
  return { kieu: 'vat', cam: { yaw: 0, pitch: 12 }, thuoc: 'vat', hat: [], lien: [], vong: [], e: [], mui: [], vatThat: [{ kieu: 'muoi', p: [-3.2, 0, 0] }, { kieu: 'nen', p: [3.2, 0, 0] }],
    chip: [{ id: 'm', s: 'Hạt muối', p: [-3.2, -2.6, 0] }, { id: 'n', s: 'Cây nến', p: [3.2, -2.6, 0] }, { id: 'nang', s: `Nắng ${NHIET.nangC} °C`, p: [0, 3.4, 0] }], vat: null };
}

/* NÉT ĐỨT HÌNH HỌC kiểu Lab-SML (màn Nước và methane; trước chỉ bật ở &kieu=ban, kiểu đó đã gỡ 11/12 nên hiện chưa màn nào gọi, giữ để Lead quyết): cung góc H–O–H trên một phân tử H₂O, sáu cạnh khối tứ diện trên một phân tử CH₄.
   Dựng từ toạ độ đang vẽ của cảnh (bám theo phân tử khi nó dao động); số góc lấy từ GOC (khoa_hoc, facts.md). Chọn phân tử ở phía trước nhất của mỗi cụm */
const truocNhat = (cum, el) => cum.hat.filter((h) => h.el === el).reduce((a, b) => (b.p[2] > a.p[2] ? b : a)).phanTu;
export const PHAN_TU_GOC = { nuoc: truocNhat(CUM_NUOC, 'O'), ch4: truocNhat(CUM_CH4, 'C') };
export function netHinhHoc(c) {
  const p = new Map(c.hat.map((h) => [h.id, h.p])), net = [], chip = [], w = PHAN_TU_GOC.nuoc, m = PHAN_TU_GOC.ch4;
  if (p.has(w + 'O')) {
    const O = p.get(w + 'O'), u = donVi(tru(p.get(w + 'H1'), O)), v = donVi(tru(p.get(w + 'H2'), O)), pts = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(cong(O, nhan(donVi(cong(nhan(u, 1 - t), nhan(v, t))), 0.5))); }
    net.push({ id: 'cungHOH', pts });
    chip.push({ id: 'gHOH', s: `H–O–H ${so(GOC.HOH, 1)}°`, p: cong(O, nhan(donVi(cong(u, v)), 1.45)) });
  }
  if (p.has(m + 'C')) {
    const H = [0, 1, 2, 3].map((i) => p.get(m + 'H' + i));
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) net.push({ id: `tu${i}${j}`, pts: [H[i], H[j]] });
    chip.push({ id: 'gHCH', s: `H–C–H ${so(GOC.HCH, 1)}°`, p: cong(p.get(m + 'C'), [0, 1.9, 0]) });
  }
  return { net, chip };
}

export const khoangCachHat = khoangCach;
