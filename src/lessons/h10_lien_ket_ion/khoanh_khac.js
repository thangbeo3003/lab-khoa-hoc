// NĂM KHOẢNH KHẮC VẬT THAO TÁC của CHEM10-02 (LOGIC_FINAL_MO_HINH_HAT mục 4.8, 4.9, bảng mục 9; chủ 12/12 "Làm cả 5", rồi "chỉ là sắp xếp thêm"). Thuần tính: chạy được bằng node.
// Sửa 12/12 (TK3 xếp lại): mỗi khoảnh khắc = CẢNH VẬT THẬT (trái, vat_khoanh.js: GLB ở 3D, ảnh Cycles ở 2D) + BONG BÓNG PHÓNG TO (phải) chứa hạt.
//   Cảnh khai canh.khoanh = { vat, bong: [{ c, r, nhan }] }; mỗi hạt, que, nhãn, mũi tên, vật trong bong bóng có b = số bong bóng (0 hoặc 1).
//   HẠT CHỈ NẰM TRONG BONG BÓNG, ít và rõ: không nhồi mạng ion vào trong cốc hay trong vật (lỗi lượt trước). Bộ vẽ chiếu cụm (c, r) vừa bong bóng (kit/hat/bong_bong.js).
// Hiện tượng hạt chạy bằng mã từ cùng dữ liệu (không video dựng sẵn): rung theo nhiệt độ, lớp trượt nửa ô, ion chạy về cực, nước kéo ion góc.
// Số: chỉ số có trong facts.md (40, 46–68, 801 °C: stemlabs); điều định tính K1, K3, K4, K5: khoa_hoc (K3, K4 chờ đối chiếu sách Hoá 10).
import { cong, nhan, tru, donVi, khoangCach, lanCan, trucMay } from '../../kit/hat/du_lieu.js';
import { mauHat } from '../../kit/hat/mau_hat.js';
import { NHIET, machParaffin, phanTuNuoc } from './du_lieu_hat.js';
import { MANG, TAM, THU_TU_TAN, GOC_CHEO, canhTinhThe } from './mo_hinh.js';
import { vatK1, vatK2, vatK3, vatK4, vatK5 } from './vat_khoanh.js';

const kep = (x) => Math.max(0, Math.min(1, x));
const em = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const raSau = (t) => 1 - (1 - t) ** 3;
const QUE = 0.05; /* que ô mạng, như mo_hinh.js */
const D = MANG.d;
const X7 = '×10⁷';
/* gắn số bong bóng cho hạt, nhãn của một cụm (KHÔNG cho liên kết: l.b là id hạt thứ hai; que theo bong bóng của hạt l.a) */
const gan = (ds, b) => ds.map((x) => ({ ...x, b }));

/* Nhiệt độ K2 (°C, stemlabs): nắng 40; paraffin bắt đầu tách 46, chảy hết 68; NaCl nóng chảy 801 */
const [P0, P1] = String(NHIET.nongChayParaffin).split('–').map(Number);
export const NHIET_K2 = [NHIET.nangC, P0, P1, NHIET.nongChayNaCl];

/* Khối NaCl 3×3×3 đặt ở `goc`, cầu–que. f(h, k) trả độ dời thêm của ion h; que nối hai ion kề khi khoảng cách lệch d không quá `tol` */
export function khoiMang(goc, { f = null, tol = 0.02, bo = null, dao = false } = {}) {
  const hat = [], lien = [];
  MANG.hat.forEach((h, k) => {
    const p0 = dao ? nhan(h.p, -1) : h.p, dich = f ? f(h, k) : [0, 0, 0];
    hat.push({ id: h.id, el: h.el, nhan: h.nhan, p: cong(cong(p0, goc), dich), p0, r: h.rQue, mau: mauHat(h.el) });
  });
  for (const [x, y] of MANG.ke) {
    const A = hat[x], B = hat[y]; if (bo && (bo(MANG.hat[x]) || bo(MANG.hat[y]))) continue;
    if (Math.abs(khoangCach(A.p, B.p) - D) <= tol) lien.push({ a: A.id, b: B.id, kieu: 'mang', w: QUE });
  }
  return { hat, lien };
}
/* Ba mạch paraffin (cùng machParaffin của bài) ở `goc`; dich(k, h) độ dời của nguyên tử h thuộc mạch k */
export function khoiParaffin(goc, dich = null) {
  const hat = [], lien = [];
  [[0, 0, 0], [0, 2.6, 0.6], [0, -2.6, 0.6]].forEach((o, k) => {
    const m = machParaffin(6, 'p' + k);
    m.hat.forEach((h) => hat.push({ id: h.id, el: h.el, nhan: h.el, p: cong(cong(cong(h.p, o), goc), dich ? dich(k, h) : [0, 0, 0]), r: h.el === 'H' ? 0.26 : 0.38, mau: mauHat(h.el) }));
    lien.push(...m.lien);
  });
  return { hat, lien };
}
const rung = (seed, t, a) => [a * Math.sin(t * 9.1 + seed * 1.7), a * Math.sin(t * 7.3 + seed * 2.9), a * Math.cos(t * 8.2 + seed * 0.7)];
/* H₂O có đường phân giác góc H–O–H theo hướng u (đầu H quay theo u, đầu O quay ngược u): O (δ⁻) gần ion hơn mọi H khi u hướng ra xa ion.
   phanTuNuoc đặt H1 theo `huong`, H2 lệch 104,5° trong mặt (huong, phu): chọn huong = u xoay −52,25° để phân giác trùng u */
function nuocPhanGiac(id, O, u, phu0 = [0, 1, 0]) {
  const a = (104.5 * Math.PI) / 180, x = donVi(u); let w = tru(phu0, nhan(x, x[0] * phu0[0] + x[1] * phu0[1] + x[2] * phu0[2])); if (Math.hypot(...w) < 1e-6) w = [1, 0, 0]; w = donVi(w);
  const h1 = cong(nhan(x, Math.cos(a / 2)), nhan(w, -Math.sin(a / 2))), y = cong(nhan(x, Math.sin(a / 2)), nhan(w, Math.cos(a / 2)));
  return phanTuNuoc(id, O, h1, y);
}
const nuocHat = (w, b = 0) => w.hat.map((x) => ({ ...x, nhan: x.el, r: 0.3 * (x.el === 'H' ? 0.75 : 1), mau: mauHat(x.el), b }));
const nen = (o = {}) => ({ hat: [], lien: [], vong: [], e: [], mui: [], chip: [], vatTT: [], ...o });

/* ---------------- K1 · PHÓNG TO: hạt muối thật (trái) → bong bóng phóng liên tục (Đặt vấn đề) ----------------
   z 0..1: mặt hạt muối (cỡ mm) → bậc lập phương (cỡ µm) → mạng Na⁺ Cl⁻ (cỡ nm), cùng tâm bong bóng. Thước đổi mm → µm → nm theo bậc đang chiếm bong bóng */
export const K1_HAT = 5; /* cạnh hạt muối khi z = 0 (đơn vị cảnh), ứng 1 mm trên thước */
export const K1_R = 5.8; /* cụm của bong bóng K1 (cố định trong lúc phóng: bong bóng không co giãn theo vật đang lớn) */
export function k1Bac(z) {
  const Z = kep(z);
  // Hạt lập phương ở cột trái. Vùng mô hình chỉ phóng bậc bề mặt rồi chuyển sang ion.
  const sBac = 1.45 + .90 * em(kep(Z / .58)), moBac = 1 - kep((Z-.5)/.12);
  const sMang = Z < 0.44 ? 0 : 0.07 * (1 / 0.07) ** kep((Z - 0.44) / 0.56);
  const thuoc = Z < 0.24 ? { chu: '1 mm', donVi: K1_HAT * sBac / 1.45 } : Z < 0.6 ? { chu: '1 µm', donVi: 1.2 * sBac } : null;
  return { Z, sBac, moBac, sMang, thuoc };
}
export function canhK1(z, { dac = 0 } = {}) {
  const b = k1Bac(z), c = canhTinhThe({ xep: 1, dac });
  const s = b.sMang;
  const hat = s > 0 ? c.hat.map((h) => ({ ...h, p: nhan(h.p, s), r: h.r * s, b: 0 })) : [];
  const lien = s > 0 ? c.lien.map((l) => ({ ...l, w: (l.w ?? QUE) * s })) : [];
  const vatTT = [];
  if (b.moBac > 0.01) vatTT.push({ kieu: 'bac_muoi', vai: 'vat_that', p: [0, 0, 0], s: b.sBac, mo: 1 - b.moBac, b: 0 });
  const kieu = vatTT.some((v) => v.vai === 'vat_that') ? 'vat' : dac >= 0.5 ? 'cau_dac' : 'cau_que'; /* còn vật thật vĩ mô trong bong bóng thì là cảnh 'vat' (H12) */
  return nen({ kieu, cam: GOC_CHEO, thuoc: b.thuoc ? 'k1' : 'that', thuocK1: b.thuoc, hat, lien, vatTT, vat: 'muoi', fit: { c: [0, 0, 0], r: K1_R }, k1: b.Z, sMang: s || 1,
    khoanh: { vat: vatK1(), khongVien: true, bong: [{ c: [0, 0, 0], r: K1_R }] },
    chip: b.Z >= 0.95 ? [] : [{ id: 'k1', s: b.Z < 0.3 ? 'mặt hạt muối' : b.Z < 0.6 ? 'bậc lập phương' : 'mạng Na⁺ Cl⁻', p: [0, -4.4, 0], b: 0 }] });
}

/* ---------------- K2 · ĐUN NÓNG: hạt muối và cây nến trên bếp (trái) → HAI bong bóng đối chứng (Đặt vấn đề, Giải thích) ----------------
   T (°C, một trong NHIET_K2) đã đạt; Tc: nhiệt độ đang chạy (cho rung êm); t: giây. Bong bóng 1: mạng ion rung mạnh dần theo T, giữ khối tới 801 °C;
   bong bóng 2: mạch paraffin tách khỏi nhau trong 46–68 °C (nến chảy) */
export const K2_MUOI = [-14, 0, 0], K2_NEN = [14, 0, 0], K2_R = [8.4, 8.4];
export function trangThaiK2(T) { return { nenChay: T >= P1 ? 1 : T >= P0 ? 0.15 + .85*(T-P0)/(P1-P0) : 0, muoiChay: T >= NHIET.nongChayNaCl ? 1 : 0 }; }
export function canhK2({ T = NHIET_K2[0], Tc = T, t = 0 } = {}) {
  const st = trangThaiK2(Tc), a = 0.03 + 0.12 * kep(Tc / NHIET.nongChayNaCl), chay = st.muoiChay ? em(kep((Tc - 700) / 101)) : 0;
  /* rung tại chỗ, biên độ tăng theo nhiệt độ (≤ 0,15 đơn vị: hai ion kề không chạm, H3). Nóng chảy (801 °C): mạng giãn 1,3 lần, ion lệch khỏi hàng, sụt xuống, que tắt */
  const m = khoiMang(K2_MUOI, { tol: chay > 0.05 ? -1 : 0.9, f: (h, k) => cong(rung(k, t, a), nhan(cong(nhan(h.p, 0.3), [Math.sin(k * 2.3) * 0.3, -0.9 - Math.abs(Math.cos(k * 1.9)) * 0.3, Math.cos(k * 3.1) * 0.3]), chay)) });
  const tach = st.nenChay, p = khoiParaffin(K2_NEN, (k, h) => cong(rung(k * 5 + (h.id.length % 3), t * 0.8, 0.05 + 0.12 * tach), [((k + 1) % 3 - 1) * 1.6 * tach, (k === 0 ? 0 : k === 1 ? 1.4 : -1.8) * tach, (k - 1) * 1.8 * tach]));
  return nen({
    kieu: 'cau_que', cam: GOC_CHEO, thuoc: 'so_do', hat: [...gan(m.hat, 0), ...gan(p.hat, 1)], lien: [...m.lien, ...p.lien], vat: 'muoi_nen',
    khoanh: { vat: vatK2(Tc), bong: [{ c: K2_MUOI, r: K2_R[0], nhan: X7 }, { c: K2_NEN, r: K2_R[1], nhan: X7 }] },
    chip: [{ id: 'T', s: Tc===T ? `${T} °C` : (Tc<T?'Đang tăng nhiệt':'Đang hạ nhiệt'), p: cong(K2_MUOI, [0, 5.4, 0]), b: 0 }, { id: 'muoi', s: st.muoiChay ? 'NaCl chảy' : 'NaCl rắn', p: cong(K2_MUOI, [0, -5.6, 0]), b: 0 }, { id: 'nen', s: tach >= 1 ? 'paraffin chảy' : tach>0 ? 'sáp bắt đầu chảy' : 'paraffin rắn', p: cong(K2_NEN, [0, -5.6, 0]), b: 1 }],
    k2: { T, ...st },
  });
}

/* ---------------- K3 · BÚA: gõ muối thì vỡ, gõ nến thì bẹp (Giải thích) ----------------
   s = { muoi: 0..1 (tiến độ gõ muối), nen: 0..1 }. Muối: búa chạm (0–25 %) → lớp trên trượt nửa ô (= một khoảng ion d) dọc trục x (25–55 %)
   → Na⁺ đối Na⁺, Cl⁻ đối Cl⁻, mũi tên đẩy (55–100 %) → lớp trên tách ra dọc mặt (75–100 %). Nến: các mạch ép sát, xoè ngang, không đứt */
export const K3_MUOI = [-14, 0, 0], K3_NEN = [14, 0, 0], K3_R = [7.3, 7.2];
export const LOP_TREN = MANG.canh - 1;
export function dichK3(t) { const truot = em(kep((t - 0.25) / 0.3)) * D, tach = em(kep((t - 0.75) / 0.25)); return { truot, tach }; }
/* Cặp ion cùng dấu nằm đối diện nhau giữa lớp trên và lớp ngay dưới (cùng x, z): đếm từ toạ độ đang vẽ */
export function capCungDau(hat, { lopTren = (h) => h.lop === LOP_TREN, tol = 0.05 } = {}) {
  const tren = hat.filter(lopTren), duoi = hat.filter((h) => h.lop === LOP_TREN - 1), cap = [];
  for (const a of tren) for (const b of duoi) if (Math.abs(a.p[0] - b.p[0]) < tol && Math.abs(a.p[2] - b.p[2]) < tol && a.el === b.el) cap.push([a.id, b.id]);
  return cap;
}
export function canhK3({ muoi = 0, nen: tNen = 0, dang = null } = {}) {
  const k = dichK3(muoi);
  /* lớp trên trượt rồi tách; cả khối lùi xuống nửa quãng tách để cụm vẫn giữa bong bóng */
  const m = khoiMang(K3_MUOI, { f: (h) => (h.ijk[1] === LOP_TREN ? [k.truot - D / 2 * em(kep((muoi - 0.25) / 0.3)), k.tach * 2.4 - 1.2 * k.tach, 0] : [-D / 2 * em(kep((muoi - 0.25) / 0.3)), -1.2 * k.tach, 0]) });
  m.hat.forEach((h, i) => { h.lop = MANG.hat[i].ijk[1]; });
  const mui = [], cap = muoi >= 0.55 ? capCungDau(m.hat.map((h) => ({ ...h, p: [h.p[0], h.p[1], h.p[2]] }))) : [];
  if (muoi >= 0.55) {
    const vt = new Map(m.hat.map((h) => [h.id, h])), dai = 0.5 + 0.5 * kep((muoi - 0.55) / 0.2);
    for (const [a, b] of cap.filter(([a]) => vt.get(a).p[2] >= -0.01).slice(0, 4)) {
      const A = vt.get(a), B = vt.get(b), y = (A.p[1] + B.p[1]) / 2, x = A.p[0] + 0.55, z = A.p[2];
      mui.push({ tu: [x, y + 0.15, z], den: [x, y + 0.15 + dai, z], kieu: 'day', b: 0 }, { tu: [x, y - 0.15, z], den: [x, y - 0.15 - dai, z], kieu: 'day', b: 0 });
    }
  }
  m.hat.forEach((h) => { delete h.lop; });
  const e = em(kep(tNen / 0.6));
  const p = khoiParaffin(K3_NEN, (kk, h) => [h.p[0] * 0.12 * e, -(kk === 0 ? 0 : kk === 1 ? 1.3 : -1.3) * e - 0.6 * e, (kk === 0 ? -1.6 : kk === 1 ? 0 : 1.6) * e]); /* bẹp: ép dọc, xoè ngang thành lớp, các mạch không chồng (H3) */
  const chip = [{ id: 'muoi', s: muoi >= 0.75 ? 'NaCl vỡ dọc mặt' : 'NaCl', p: cong(K3_MUOI, [0, -5.2, 0]), b: 0 }, { id: 'nen', s: tNen >= 0.6 ? 'paraffin bẹp' : 'paraffin', p: cong(K3_NEN, [0, -5.0, 0]), b: 1 }];
  if (muoi >= 0.55) chip.push({ id: 'day', s: 'cùng dấu: đẩy nhau', p: cong(K3_MUOI, [0, 4.8, 0]), b: 0 });
  const dangGo = dang || (tNen > 0 && tNen < 1 ? 'nen' : 'muoi');
  return nen({ kieu: 'cau_que', cam: GOC_CHEO, thuoc: 'so_do', hat: [...gan(m.hat, 0), ...gan(p.hat, 1)], lien: [...m.lien, ...p.lien], mui, chip, vat: 'muoi_nen',
    khoanh: { vat: vatK3({ muoi, nen: tNen, dang: dangGo }), bong: [{ c: K3_MUOI, r: K3_R[0], nhan: X7 }, { c: K3_NEN, r: K3_R[1], nhan: X7 }] }, k3: { cap: cap.length } });
}

/* ---------------- K4 · PIN + BÓNG ĐÈN: muối rắn đèn tắt, nước muối đèn sáng (Giải thích) ----------------
   s = { kieu: 'ran' | 'dd', t: giây }. Trong bong bóng: hai điện cực (âm trái, dương phải). Rắn: 27 ion đứng yên trong mạng (chỉ rung tại chỗ).
   Dung dịch: vài ion (4 Na⁺ + 4 Cl⁻, lấy từ chính các ion của mạng) có H₂O bám; Na⁺ chạy về cực âm, Cl⁻ về cực dương */
export const K4_CUC = 5.6, K4_R = 6.6;
export const ION_DD = (() => { const na = MANG.hat.filter((h) => h.el === 'Na').slice(0, 4), cl = MANG.hat.filter((h) => h.el === 'Cl').slice(0, 4); return [...na, ...cl]; })();
/* Mỗi loại ion chạy trên làn riêng (y, z) để không chồng nhau (H3): Na⁺ hai làn, Cl⁻ hai làn, các ion cùng làn cách đều, cùng tốc độ */
const LAN = { Na: [[-3.3, -1.8], [1.8, 1.8]], Cl: [[-3.3, 1.8], [1.8, -1.8]] };
export function viTriK4(h, k, t) {
  const loai = ION_DD.filter((x) => x.el === h.el), i = loai.indexOf(h), lan = LAN[h.el][i % 2], cung = loai.filter((_, j) => j % 2 === i % 2).length, thu = Math.floor(i / 2);
  /* Một đoạn hữu hạn. Ion không nhảy từ cực này sang cực kia. */
  const dau = h.el === 'Na' ? -1 : 1, u = kep(t / 5);
  const x = (thu - (cung-1)/2) * 4.1 + dau * (u-.5)*3.9;
  const lech = rung(k,t*.52,.085);
  return [x, lan[0]+lech[1], lan[1]+lech[2]];
}
export function canhK4({ kieu = 'ran', t = 0 } = {}) {
  const dd = kieu === 'dd';
  let hat = [], lien = [];
  if (!dd) { const m = khoiMang([0, 0, 0], { tol: 0.4, f: (h, k) => rung(k, t, 0.04) }); hat = m.hat; lien = m.lien; }
  else {
    ION_DD.forEach((h, k) => {
      const p = viTriK4(h, k, t), ra = h.el === 'Na' ? [0.35, 0.94, 0] : [-0.35, 0.94, 0];
      hat.push({ id: h.id, el: h.el, nhan: h.nhan, p, r: h.rQue, mau: mauHat(h.el) });
      /* một H₂O bám mỗi ion: O (δ⁻) hướng về Na⁺, H (δ⁺) hướng về Cl⁻ */
      const O = cong(p, nhan(donVi(ra), h.rQue + (h.el === 'Cl' ? 1.3 : 1.2))), w = h.el === 'Na' ? nuocPhanGiac('n' + h.id, O, ra, [0, 0, 1]) : phanTuNuoc('n' + h.id, O, nhan(ra, -1), [1, 0, 0]);
      hat.push(...nuocHat(w)); lien.push(...w.lien);
    });
  }
  const vatTT = [{ kieu: 'cuc', vai: 'vat_thao_tac', p: [-K4_CUC, 0, 0], s: 1, dau: '−', b: 0 }, { kieu: 'cuc', vai: 'vat_thao_tac', p: [K4_CUC, 0, 0], s: 1, dau: '+', b: 0 }];
  return nen({ kieu: 'cau_que', cam: GOC_CHEO, thuoc: 'so_do', hat: gan(hat, 0), lien, vatTT, vat: dd ? 'nuoc_muoi' : 'muoi',
    khoanh: { vat: vatK4({ dd: dd ? 1 : 0 }), bong: [{ c: [0, 0, 0], r: K4_R, nhan: X7 }] },
    chip: [{ id: 'am', s: 'cực −', p: [-K4_CUC, -4.8, 0], b: 0 }, { id: 'duong', s: 'cực +', p: [K4_CUC, -4.8, 0], b: 0 }, { id: 'den', s: dd ? 'ion chạy: đèn sáng' : 'ion đứng yên: đèn tắt', p: [0, 5.0, 0], b: 0 }], k4: { dd, den: dd ? 1 : 0 } });
}

/* ---------------- K5 · CỐC NƯỚC: tinh thể muối trên miệng cốc, kéo thả vào cốc (trái) → bong bóng: nước kéo ion góc ra trước (Vận dụng) ----------------
   s = { do: 0..1 (đổ muối vào cốc), tan: [{id, t}] (ion đã bị kéo, theo THU_TU_TAN của bài, mỗi lượt hai ion), t: giây }.
   Khối nhìn từ góc máy hạt với toạ độ đảo qua tâm (mạng NaCl đối xứng tâm), nên ion góc bị kéo trước quay về phía người xem.
   Trong bong bóng: khối ion; sau khi đổ, vài H₂O tự do quay đầu về ion gần nhất; cặp ion vừa bị kéo ra có vỏ nước: Na⁺ được ba H₂O quay đầu O (δ⁻) vây,
   Cl⁻ được ba H₂O quay đầu H (δ⁺) vây. Cặp kéo ra từ lượt trước đã trôi đi (ra khỏi bong bóng) nên không vẽ. Ghi δ⁻/δ⁺, không ghi O⁻/H⁺ */
export const K5_R = 11.6;
const XA_K5 = 3.4;
/* bốn hướng tứ diện quanh trục u (một hướng ngược u bị khối che nên bỏ: dùng ba hướng nghiêng 70° quanh u và một hướng dọc u) */
function huongVo(u) {
  const x = donVi(u), p = Math.abs(x[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], a = donVi(tru(p, nhan(x, x[0] * p[0] + x[1] * p[1] + x[2] * p[2]))), c = [x[1] * a[2] - x[2] * a[1], x[2] * a[0] - x[0] * a[2], x[0] * a[1] - x[1] * a[0]];
  const ds = [x]; for (let k = 0; k < 3; k++) { const g = (k * 2 * Math.PI) / 3, n = cong(nhan(a, Math.cos(g)), nhan(c, Math.sin(g))); ds.push(donVi(cong(nhan(x, 0.34), nhan(n, 0.94)))); }
  return ds;
}
function voNuoc(ion, p, u, t, benCanh) {
  const hat = [], lien = [], gan = 1 + 1.6 * (1 - em(t));
  /* Chừa phía có ion kề đang rời mạng. Ba phân tử nước đại diện như trong cận cảnh. */
  const huong = huongVo(u);
  const diem = v => v.reduce((a,x,i)=>a+x*benCanh[i],0);
  const bo = huong.slice(1).reduce((a,b)=>diem(a)>diem(b)?a:b);
  huong.forEach((v, k) => {
    if(v===bo) return;
    const id = 'v' + ion.id + k, Odis = ion.rQue + (ion.el === 'Cl' ? 1.25 : 1.1) * gan, O = cong(p, nhan(v, Odis));
    const w = ion.el === 'Na' ? nuocPhanGiac(id, O, v, k ? u : [0, 1, 0]) : phanTuNuoc(id, O, nhan(v, -1), k ? u : [0, 1, 0]);
    hat.push(...nuocHat(w)); lien.push(...w.lien);
  });
  return { hat, lien };
}
export function canhK5({ do: tDo = 0, tan = [], t = 0 } = {}) {
  const daTan = new Map(tan.map((x) => [x.id, x.t])), cuoi = tan.length >= 2 ? tan.slice(-2).map((x) => x.id) : [];
  const m = khoiMang([0, 0, 0], { dao: true, bo: (h) => daTan.has(h.id) });
  const hat = [], lien = [...m.lien], chip = [];
  for (const h of m.hat) {
    if (!daTan.has(h.id)) { hat.push(h); continue; }
    if (!cuoi.includes(h.id)) continue; /* cặp lượt trước đã trôi đi */
    const ion = MANG.hat.find((x) => x.id === h.id), u = donVi(h.p0), tt = daTan.get(h.id), p = cong(h.p0, nhan(u, (ion.el === 'Na' ? XA_K5 + 1.2 : XA_K5) * raSau(kep((tt-.42)/.48))));
    hat.push({ ...h, p });
    const ke = MANG.hat.find(x=>x.id!==ion.id && cuoi.includes(x.id));
    const v = voNuoc(ion, p, u, kep((tt-.05)/.55), tru(ion.p,ke.p)); hat.push(...v.hat); lien.push(...v.lien);
    if (ion.el === 'Na') chip.push({ id: 'dO', s: 'δ⁻', p: cong(v.hat[0].p, [0, 0.8, 0]) });
    else chip.push({ id: 'dH', s: 'δ⁺', p: cong(v.hat[1].p, [0, 0.7, 0]) });
  }
  /* H₂O tự do (sau khi muối vào nước): đầu O quay về Na⁺ gần nhất, đầu H quay về Cl⁻; nhường chỗ cho ion đang bị kéo ra */
  if (tDo >= 1) {
    const con = hat.filter((h) => h.p0), dung = hat.filter((h) => !h.p0 || cuoi.includes(h.id));
    const CHO = [[-6.4, 2.2, 1.6], [2.0, -6.4, 1.2], [-2.4, 1.8, -6.6], [6.2, -3.0, -3.2], [-4.6, -5.0, -1.8], [1.2, 6.6, -2.6], [6.6, 2.4, -2.8], [-5.8, -2.2, 4.6]];
    let n = 0;
    CHO.forEach((q, k) => {
      if (n >= 4) return; const p = cong(q, rung(k, t * 0.3, 0.12));
      if (dung.some((h) => khoangCach(h.p, p) < 2.9)) return;
      const g = con.reduce((a, b) => (khoangCach(b.p, p) < khoangCach(a.p, p) ? b : a), con[0]); if (!g) return;
      const toi = donVi(tru(g.p, p)), w = g.el === 'Na' ? nuocPhanGiac('f' + k, p, nhan(toi, -1)) : phanTuNuoc('f' + k, p, toi, [0, 1, 0]);
      hat.push(...nuocHat(w)); lien.push(...w.lien); n++;
      if (!chip.some((c) => c.id === 'dO') && g.el === 'Na') chip.push({ id: 'dO', s: 'δ⁻', p: cong(w.hat[0].p, [0, 0.8, 0]) });
      if (!chip.some((c) => c.id === 'dH') && g.el === 'Cl') chip.push({ id: 'dH', s: 'δ⁺', p: cong(w.hat[1].p, [0, 0.7, 0]) });
    });
  }
  // Trước khi thả, kính chỉ cần ôm khối muối. Lùi dần để đón nước và ion.
  const u = kep((tDo - 0.35) / 0.65);
  const rKinh = tan.length ? K5_R : 6.25 + 2.75 * u * u * (3 - 2 * u);
  const daKeo = tan.reduce((so,x)=>so+em(kep((x.t-.42)/.48)),0);
  return nen({ kieu: 'cau_que', cam: GOC_CHEO, thuoc: 'so_do', hat: gan(hat, 0), lien, chip: gan(chip, 0), vat: 'muoi',
    khoanh: { vat: vatK5({ do: tDo, tan: daKeo / THU_TU_TAN.length }), bong: [{ c: [0, 0, 0], r: rKinh, nhan: X7 }] }, k5: { do: tDo } });
}
/* Thứ tự kéo ra: số lân cận (máy đếm từ toạ độ) của ion bị kéo đầu tiên là nhỏ nhất trong khối */
export function lanCanIon(id) { const i = MANG.hat.findIndex((h) => h.id === id); return lanCan(MANG.hat, i, { tol: 0.01 }).length; }
export { TAM, raSau, trucMay };
