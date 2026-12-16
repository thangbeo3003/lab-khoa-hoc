import test from 'node:test';
import assert from 'node:assert/strict';
import { phanLoai, MANG, TAM, LAN_CAN_TAM, demLanCan, THU_TU_TAN, CUM_NUOC, CUM_CH4, canhCap, canhTinhThe, canhCum, canhMoBai, mucElectron, khoangCachCap, trangThaiCum, thayKhacBiet, CAU_PHOI_TRI, diemDoThi } from './mo_hinh.js';
import { bangDayDu, machParaffin, GOC } from './du_lieu_hat.js';
import { kiemBang, goc, soPhoiTri, deltaChi, loaiLienKet, trucMay, chieu, khoangCach } from '../../kit/hat/du_lieu.js';
import { vungChua, lanTam } from '../../kit/hat/vung_chua.js';
import { doH1, doH7 } from '../../kiem/kiem_hat.js';
import { netHinhHoc, PHAN_TU_GOC, dichLop, SO_LOP_BOC } from './mo_hinh.js';
import { readFileSync } from 'node:fs';
import { MAU_HAT, mauHat, toMau, mauGiua, sacDo, lechSac, ganTrang, soMauHat, hexRgb } from '../../kit/hat/mau_hat.js';
import { doH11, doH12, VAI_SAN } from '../../kiem/kiem_hat.js';
import { chonDiem, biChe, dinhBong, UNG_VIEN } from '../../kit/hat/lay_mau.js';
import { GOC_CHEO } from './mo_hinh.js';
import { bongKhoi, NEN } from '../../kit/hat/du_lieu.js';

test('Δχ ba cặp khớp đáp số STEMLabs và phân loại theo ngưỡng 0,4 / 1,7', () => {
  assert.deepEqual(phanLoai('NaCl'), { d: 2.23, loai: 'ion', chuoi: '2,23' });
  assert.deepEqual(phanLoai('CH'), { d: 0.35, loai: 'khong_phan_cuc', chuoi: '0,35' });
  assert.deepEqual(phanLoai('OH'), { d: 1.24, loai: 'phan_cuc', chuoi: '1,24' });
  assert.equal(loaiLienKet(0.4), 'phan_cuc'); assert.equal(loaiLienKet(1.7), 'ion'); assert.equal(loaiLienKet(0.39), 'khong_phan_cuc');
  assert.throws(() => deltaChi({ Na: 0.93 }, 'Na', 'Xx'), RangeError);
});

test('NaCl ô mạng 3×3×3: 27 ion, góc khối là Cl⁻, ion tâm là Na⁺ có 6 Cl⁻ kề', () => {
  assert.equal(MANG.canh, 3); assert.equal(MANG.hat.length, 27);
  assert.equal(MANG.hat.filter((h) => h.el === 'Na').length, 13); assert.equal(MANG.hat.filter((h) => h.el === 'Cl').length, 14);
  for (const h of MANG.hat) if (h.ijk.every((v) => v === 0 || v === 2)) assert.equal(h.el, 'Cl', h.id + ' góc khối');
  assert.equal(MANG.hat[TAM].id, 'm111');
  assert.equal(MANG.hat[TAM].el, 'Na');
  assert.equal(demLanCan(), 6);
  assert.equal(LAN_CAN_TAM.length, 6);
  assert.ok(LAN_CAN_TAM.every((id) => MANG.hat.find((h) => h.id === id).el === 'Cl'));
  assert.equal(soPhoiTri(MANG.hat, 0), 3); /* đỉnh khối */
  /* Vận dụng: 3 lượt × (1 Cl⁻ ở đỉnh khối + 1 Na⁺ kề nó): nước kéo ra cả hai loại ion */
  assert.equal(THU_TU_TAN.length, 6);
  const el = (id) => MANG.hat.find((h) => h.id === id).el;
  for (let k = 0; k < 6; k += 2) { assert.equal(el(THU_TU_TAN[k]), 'Cl'); assert.equal(el(THU_TU_TAN[k + 1]), 'Na'); assert.equal(soPhoiTri(MANG.hat, MANG.hat.findIndex((h) => h.id === THU_TU_TAN[k])), 3); }
  assert.deepEqual(CAU_PHOI_TRI.chon.filter((c) => c.dung).map((c) => c.k), ['6']);
});

test('Bảng dữ liệu hạt hợp lệ, góc dựng lại từ toạ độ lệch ≤ 1°', () => {
  assert.deepEqual(kiemBang(bangDayDu()), []);
  for (const cum of [CUM_NUOC, CUM_CH4, machParaffin(6)]) {
    const p = Object.fromEntries(cum.hat.map((h) => [h.id, h.p]));
    for (const [a, b, c, g] of cum.goc) assert.ok(Math.abs(goc(p[a], p[b], p[c]) - g) <= 1, `${a}-${b}-${c}`);
  }
  assert.equal(GOC.HOH, 104.5);
  /* liên kết hydrogen: H của phân tử này gần O của phân tử kế hơn mọi O khác */
  const p = Object.fromEntries(CUM_NUOC.hat.map((h) => [h.id, h.p]));
  for (const l of CUM_NUOC.hydro) assert.ok(khoangCach(p[l.a], p[l.b]) < 2.2);
});

test('Kéo cặp: electron chỉ chuyển khi đủ gần, đổi dần (L3); Δχ ẩn tới khi chốt (L5)', () => {
  assert.equal(mucElectron(0), 0); assert.equal(mucElectron(0.5), 0); assert.equal(mucElectron(1), 1);
  assert.ok(khoangCachCap('NaCl', 0) > khoangCachCap('NaCl', 1));
  const xa = canhCap('NaCl', { kc: 0, g: 0, hien: false }), gan = canhCap('NaCl', { kc: 1, g: 1, hien: true });
  assert.ok(!xa.chip.some((c) => /Δχ/.test(c.s)));
  assert.ok(gan.chip.some((c) => c.s === 'Δχ = 2,23'));
  assert.deepEqual(gan.hat.map((h) => h.nhan), ['Na⁺', 'Cl⁻']);
  /* electron Na chuyển hẳn sang vỏ Cl: gần hạt nhân Cl hơn hạt nhân Na */
  const e = gan.e.find((x) => x.id === 'eA');
  assert.ok(khoangCach(e.p, gan.hat[1].p) < khoangCach(e.p, gan.hat[0].p));
  /* đếm electron: Na 11, Cl 17 */
  assert.equal(xa.e.length, 28);
  /* O–H: cặp góp chung lệch về O; C–H gần giữa hơn */
  const oh = canhCap('OH', { kc: 1, g: 1 }), ch = canhCap('CH', { kc: 1, g: 1 });
  const lech = (c) => { const e1 = c.e.find((x) => x.id === 'eA').p; return (e1[0] - (c.hat[0].p[0] + c.hat[1].p[0]) / 2) / khoangCach(c.hat[0].p, c.hat[1].p); };
  assert.ok(lech(oh) > lech(ch) && lech(ch) >= 0);
  assert.equal(oh.mui.length, 1); assert.equal(ch.mui.length, 0);
  assert.ok(diemDoThi('NaCl', 1).u < diemDoThi('NaCl', 0).u);
});

test('Cảnh tinh thể: đếm, bóc lớp, cắt, tan; cụm phân tử theo nhiệt độ', () => {
  const c = canhTinhThe({ xep: 1, boc: [1, 0], cat: 1, dem: LAN_CAN_TAM.slice(0, 2), chipTam: true });
  assert.equal(c.hat.length, 27);
  assert.deepEqual(c.hat.filter((h) => h.so).map((h) => h.so), [1, 2]);
  assert.ok(c.hat.some((h) => h.mo > 0));
  /* sửa 11/12: trước khi Xếp, 27 ion nằm rời (không ở chỗ mạng), mỗi ion mang p0 = chỗ trong mạng; ion rời không có que */
  const roi = canhTinhThe({ xep: 0 });
  assert.equal(roi.hat.length, 27);
  assert.ok(roi.hat.filter((h) => khoangCach(h.p, h.p0) > 0.5).length > 20);
  assert.equal(roi.lien.filter((l) => l.kieu === 'mang').length, 0);
  assert.ok(canhTinhThe({ xep: 1 }).hat.every((h) => khoangCach(h.p, h.p0) < 1e-9));
  const t = canhTinhThe({ xep: 1, tan: [{ id: THU_TU_TAN[0], t: 1 }] });
  assert.equal(t.hat.filter((h) => h.el === 'O').length, 1);
  assert.deepEqual(trangThaiCum(100), { ch4: 'giu', h2o: 'giu' });
  assert.ok(thayKhacBiet(200) && thayKhacBiet(300) && !thayKhacBiet(400) && !thayKhacBiet(100));
  const k = canhCum({ T: 200, Tmuc: 200, t: 0, tachCH4: 1, tachH2O: 0 });
  assert.equal(k.lien.filter((l) => l.kieu === 'hydro').length, 6);
  assert.equal(canhMoBai(null).vatThat.length, 2);
});

test('Hình chiếu 2D theo cùng trục máy quay 3D', () => {
  const t = trucMay({ yaw: 0, pitch: 0 });
  assert.deepEqual(chieu([1, 2, 3], t), [1, 2, 3]);
  const r = trucMay({ yaw: 35, pitch: 25 });
  const n = (v) => Math.hypot(...v);
  for (const v of [r.phai, r.len, r.truoc]) assert.ok(Math.abs(n(v) - 1) < 1e-9);
});

/* ---------- sửa lỗi 11/12 (khung, H1) ---------- */
test('H7 trừ tấm nổi thật: hạt nằm dưới chip tên màn bị bắt; khung trống của vungChua tránh mọi tấm', () => {
  const W = 560, H = 430, tam = [
    { ten: 'chip tên màn', l: 8, t: 8, r: 300, b: 40 }, { ten: 'ô phóng', l: 330, t: 8, r: 552, b: 44 },
    { ten: 'ô kính soi', l: 12, t: 288, r: 144, b: 418 }, { ten: 'thước', l: 470, t: 380, r: 546, b: 416 }, { ten: 'nút nhìn cả bàn', l: 440, t: 330, r: 546, b: 362 }];
  /* khung cũ (lỗi Lead bắt ở 850): lớp ion trên cùng nằm ở y ≈ 20, dưới chip tên màn */
  const cu = { W, H, ok: true, dia: [[150, 22, 14, 'a'], [280, 200, 14, 'b']] };
  const r1 = doH7([[0, cu]], tam);
  assert.deepEqual(r1.tran, []); assert.equal(r1.che.length, 1); assert.match(r1.che[0], /chip tên màn/);
  /* khung mới: mô hình canh vào khung trống */
  const v = vungChua(W, H, tam), w = W - v.l - v.r, h = H - v.t - v.b, cx = v.l + w / 2, cy = v.t + h / 2, R = Math.min(w, h) / 2 / 1.06;
  assert.ok(w > 200 && h > 200, JSON.stringify(v));
  const dia = []; for (let a = 0; a < 360; a += 10) dia.push([cx + (R - 8) * Math.cos(a * Math.PI / 180), cy + (R - 8) * Math.sin(a * Math.PI / 180), 8, 'x' + a]);
  const r2 = doH7([[0, { W, H, ok: true, dia }]], tam);
  assert.deepEqual(r2.che, []);
  assert.ok(lanTam(10, 10, 5, { l: 0, t: 0, r: 20, b: 20 }) > 0 && lanTam(40, 40, 5, { l: 0, t: 0, r: 20, b: 20 }) < 0);
});

test('H1 đo phối trí Na⁺ tâm ở cảnh tinh thể: cả lúc ion còn rời, đang bóc lớp, đã xếp; thiếu ion là lỗi', () => {
  const tam = MANG.hat[TAM].id, pt = [{ id: tam, can: 6, loc: (x) => x.el === 'Na' || x.el === 'Cl' }];
  const ve = (c) => ({ hat: c.hat.map((h) => ({ id: h.id, el: h.el, p: h.p, p0: h.p0, r: h.r })) });
  for (const s of [{ xep: 0 }, { xep: 0.5 }, { xep: 1, boc: [1, 0] }, { xep: 1, boc: [1, 0.5] }, { xep: 1, boc: [1, 1], dac: 1 }, { xep: 1, cat: 1 }, { xep: 1, tan: THU_TU_TAN.slice(0, 6).map((id) => ({ id, t: 1 })) }]) {
    const r = doH1(ve(canhTinhThe(s)), [], pt);
    assert.equal(r.n, 1, JSON.stringify(s)); assert.deepEqual(r.loi, [], JSON.stringify(s)); assert.ok(r.p0);
  }
  const r = doH1({ hat: [] }, [], pt); assert.equal(r.n, 1); assert.equal(r.loi.length, 1);
  /* góc H–O–H, H–C–H vẫn đo trên toạ độ đang vẽ */
  const k = canhCum({ T: 200, Tmuc: 200, t: 0.7, tachCH4: 1, tachH2O: 0 }), g = doH1(ve(k), [...CUM_NUOC.goc, ...CUM_CH4.goc], []);
  assert.equal(g.n, 12); assert.deepEqual(g.loi, []);
});

test('Nét đứt hình học: cung H–O–H và 6 cạnh tứ diện CH₄ bám đúng phân tử, nhãn có trong facts.md', () => {
  const k = canhCum({ T: 100, Tmuc: 100, t: 1.1, tachCH4: 0, tachH2O: 0 }), g = netHinhHoc(k), p = Object.fromEntries(k.hat.map((h) => [h.id, h.p]));
  assert.equal(g.net.filter((n) => n.id.startsWith('tu')).length, 6);
  for (const n of g.net.filter((x) => x.id.startsWith('tu'))) assert.ok(n.pts.every((q) => [0, 1, 2, 3].some((i) => khoangCach(q, p[PHAN_TU_GOC.ch4 + 'H' + i]) < 1e-9)));
  const cung = g.net.find((n) => n.id === 'cungHOH'); assert.ok(cung.pts.every((q) => Math.abs(khoangCach(q, p[PHAN_TU_GOC.nuoc + 'O']) - 0.5) < 1e-9));
  assert.deepEqual(g.chip.map((c) => c.s), ['H–O–H 104,5°', 'H–C–H 109,5°']);
});

/* ---------- Màu, chất liệu, cầu–que, bóc lớp từng lớp (chốt 11/12, chủ duyệt ảnh "kiểu này đc đấy") ---------- */
const nguon = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');

test('Cầu–que mặc định: cầu thu nhỏ Cl⁻ 0,30 d, Na⁺ 0,21 d, 54 que nối ion kề; "Đặc khít" về bán kính thật 102 : 181 pm, que tắt', () => {
  const q = canhTinhThe({ xep: 1 }), d = MANG.d, tim = (c, el) => c.hat.find((h) => h.el === el);
  assert.equal(q.kieu, 'cau_que');
  assert.ok(Math.abs(tim(q, 'Cl').r - 0.30 * d) < 1e-9 && Math.abs(tim(q, 'Na').r - 0.21 * d) < 1e-9);
  const que = q.lien.filter((l) => l.kieu === 'mang'); assert.equal(que.length, 54);
  for (const l of que) { const a = q.hat.find((h) => h.id === l.a), b = q.hat.find((h) => h.id === l.b); assert.ok(Math.abs(khoangCach(a.p, b.p) - d) < 1e-9); assert.notEqual(a.el, b.el); assert.ok(khoangCach(a.p, b.p) >= 0.9 * (a.r + b.r)); }
  const dk = canhTinhThe({ xep: 1, dac: 1 });
  assert.equal(dk.kieu, 'cau_dac'); assert.equal(dk.lien.filter((l) => l.kieu === 'mang').length, 0);
  assert.ok(Math.abs(tim(dk, 'Na').r - 1.02) < 1e-9 && Math.abs(tim(dk, 'Cl').r - 1.81) < 1e-9);
  /* đổi êm: giữa chừng bán kính nằm giữa hai kiểu, Na⁺ luôn nhỏ hơn Cl⁻ */
  const g = canhTinhThe({ xep: 1, dac: 0.5 }); assert.ok(tim(g, 'Cl').r > 0.30 * d && tim(g, 'Cl').r < 1.81 && tim(g, 'Na').r < tim(g, 'Cl').r);
});

test('Bóc lớp: mỗi lần bấm chỉ nhấc MỘT lớp, đặt sang bên khối; các lớp còn lại đứng yên; Na⁺ tâm và 6 Cl⁻ kề vẫn chạm được', () => {
  assert.equal(SO_LOP_BOC, 2);
  const doi = (c) => [...new Set(c.hat.filter((h) => h.p0 && khoangCach(h.p, h.p0) > 1e-9).map((h) => MANG.hat.find((m) => m.id === h.id).ijk[1]))].sort();
  assert.deepEqual(doi(canhTinhThe({ xep: 1, boc: [0, 0] })), []);
  assert.deepEqual(doi(canhTinhThe({ xep: 1, boc: [0.5, 0] })), [2]); /* đang nhấc lớp trên: chỉ lớp trên chạy */
  assert.deepEqual(doi(canhTinhThe({ xep: 1, boc: [1, 0] })), [2]);
  assert.deepEqual(doi(canhTinhThe({ xep: 1, boc: [1, 0.4] })), [1, 2]); /* lớp trên đã nằm yên bên khối, chỉ lớp giữa đang chạy */
  const a = canhTinhThe({ xep: 1, boc: [1, 0] }), b = canhTinhThe({ xep: 1, boc: [1, 0.4] });
  for (const h of a.hat.filter((x) => MANG.hat.find((m) => m.id === x.id).ijk[1] === 2)) assert.deepEqual(h.p, b.hat.find((x) => x.id === h.id).p);
  /* lớp nhấc ra nằm ngang đáy khối, bên cạnh, không chạm khối kể cả kiểu đặc khít */
  for (const dac of [0, 1]) {
    const c = canhTinhThe({ xep: 1, boc: [1, 1], dac }), day = (-MANG.d * (MANG.canh - 1)) / 2, con = c.hat.filter((h) => khoangCach(h.p, h.p0) < 1e-9), roi = c.hat.filter((h) => khoangCach(h.p, h.p0) > 1e-9);
    assert.equal(con.length, 9); assert.equal(roi.length, 18);
    for (const h of roi) assert.ok(Math.abs(h.p[1] - day) < 1e-9, `${h.id} chưa hạ xuống ngang đáy`);
    for (const h of roi) for (const k of con) assert.ok(khoangCach(h.p, k.p) >= h.r + k.r, `${h.id} chạm ${k.id}`);
  }
  /* đường đi êm: nhấc lên trước khi trượt ngang (không xuyên khối) */
  const p1 = dichLop(2, [0.3]); assert.ok(p1[1] > 0 && Math.abs(p1[0]) < 0.2 * MANG.d);
  /* Na⁺ tâm không dời khi nhấc lớp trên; 6 Cl⁻ kề đều có trong cảnh, Cl⁻ trên đầu nằm ở lớp vừa nhấc */
  const tam = a.hat.find((h) => h.id === MANG.hat[TAM].id); assert.ok(khoangCach(tam.p, tam.p0) < 1e-9);
  assert.equal(LAN_CAN_TAM.filter((id) => a.hat.some((h) => h.id === id)).length, 6);
  assert.equal(LAN_CAN_TAM.filter((id) => { const h = a.hat.find((x) => x.id === id); return khoangCach(h.p, h.p0) > 1e-9; }).length, 1);
  /* lesson.js: bấm "Bóc lớp" lần một nhấc 1 lớp, lần hai thêm 1 lớp, tối đa SO_LOP_BOC; "Ghép lại" về 0 */
  const L = nguon('./lesson.js');
  assert.match(L, /t\.lop = t\.boc === 'lop' \? t\.lop \+ 1 : 1/); assert.match(L, /t\.lop >= M\.SO_LOP_BOC/); assert.match(L, /t\.boc = key; t\.lop = 0/);
});

test('Mọi màu hạt lấy từ kit/hat/mau_hat.js; Na⁺ #7b3fd6, Cl⁻ #1f9e3e; không còn tron( hay pha trắng, pha nền trên màu hạt', () => {
  assert.equal(MAU_HAT.Na, '#7b3fd6'); assert.equal(MAU_HAT.Cl, '#1f9e3e');
  for (const el of ['H', 'O', 'C', 'N']) assert.ok(MAU_HAT[el], el);
  const ds = [canhTinhThe({ xep: 1 }), canhTinhThe({ xep: 0.4, dac: 1 }), canhTinhThe({ xep: 1, tan: THU_TU_TAN.slice(0, 2).map((id) => ({ id, t: 1 })) }), canhTinhThe({ xep: 1 }, { giai: true }),
    canhCap('NaCl', { kc: 1, g: 1 }), canhCap('CH', { kc: 0, g: 0 }), canhCap('OH', { kc: 1, g: 1 }), canhCum({ T: 100, Tmuc: 100, t: 0, tachCH4: 0, tachH2O: 0 }), canhMoBai('nen'), canhMoBai('muoi')];
  for (const c of ds) for (const h of c.hat) assert.equal(h.mau, mauHat(h.el), `${h.id} ${h.el}`);
  const s2 = nguon('../../flat/hat_2d.js'), s3 = nguon('../../kit/hat/mo_hinh_3d.js');
  for (const [ten, s] of [['hat_2d', s2], ['mo_hinh_3d', s3]]) {
    assert.ok(!/\btron\(/.test(s), ten + ': còn tron(');
    assert.ok(!/lerp\(new T\.Color\('#ffffff'\)/.test(s), ten + ': còn pha trắng');
    assert.ok(!/\.mau[^\n]{0,40}\.lerp\(/.test(s), ten + ': còn pha màu hạt');
    assert.ok(!/'#9aa4ae'/.test(s), ten + ': còn màu dự phòng riêng (phải lấy mauHat)');
  }
  assert.ok(!/lerp\(bg, e\.mo/.test(s3), 'electron 3D còn pha màu nền');
  /* 2D: hạt vẽ bằng ảnh cầu (drawImage), không còn gradient tô tay */
  /* 12/12 (&chat): màu hạt qua mauCua(x) = x.mau || mauHat(x.el) với nhựa; thuỷ tinh, gốm thì mauChat (cùng sắc độ, kit/hat/mau_hat.js) */
  assert.match(s2, /veCau\(net, mauCua\(x\)/); assert.match(s2, /mauChat\(x\.el, chat\) : x\.mau \|\| mauHat\(x\.el\)/); assert.ok(!/createRadialGradient\(px - r/.test(s2));
});

test('Ảnh quả cầu 2D = công thức đèn 3D: điểm giữa đúng màu gốc, mép tối hơn, điểm bóng trắng về phía đèn; H10, H11 bắt lỗi', async () => {
  for (const [el, hex] of Object.entries(MAU_HAT)) {
    const g = mauGiua(hex), a = sacDo(g), b = sacDo(hexRgb(hex));
    if (b.s >= 0.3) assert.ok(lechSac(a.h, b.h) <= 3, `${el} lệch ${lechSac(a.h, b.h)}`);
    assert.ok(Math.abs(a.v - b.v) < 0.12, `${el} độ sáng ${a.v} / ${b.v}`);
    if (el !== 'H') assert.ok(!ganTrang(g), el + ' gần trắng');
  }
  const giua = mauGiua('#7b3fd6'); assert.ok(sacDo(toMau('#7b3fd6', [0.7, -0.7, 0.14])).v < sacDo(giua).v);
  const L = [-0.45, 0.6, 0.66], l = Math.hypot(...L), H = [L[0] / l, L[1] / l, L[2] / l + 1], hh = Math.hypot(...H), bong = toMau('#7b3fd6', H.map((v) => v / hh));
  assert.ok(Math.min(...bong) > 220, 'điểm bóng phải gần trắng: ' + bong);
  assert.deepEqual(soMauHat({ Na: giua, Cl: mauGiua('#1f9e3e'), H: mauGiua(MAU_HAT.H), C: mauGiua(MAU_HAT.C) }), []);
  /* bản cũ: Na⁺ #b294f0 pha 45 % vào nền #d7e6e3 thì gần trắng; Cl⁻ xanh bạc thì lệch sắc độ */
  const cu = (x, y, t) => hexRgb(x).map((v, i) => Math.round(v * (1 - t) + hexRgb(y)[i] * t));
  assert.ok(soMauHat({ Na: cu('#b294f0', '#d7e6e3', 0.45) }).some((e) => /gần trắng/.test(e)));
  assert.ok(soMauHat({ Cl: [60, 160, 200] }).some((e) => /lệch sắc độ/.test(e)));
  assert.deepEqual(doH11({ hat: [1, 2, 3], veCau: 3, tronPhang: 0 }), []); assert.equal(doH11({ hat: [1, 2, 3], veCau: 2, tronPhang: 1 }).length, 2); assert.equal(doH11({ hat: [] }), null);
  /* ảnh cầu 2D chạy trên canvas giả: điểm giữa ảnh đúng mauGiua, góc ảnh trong suốt, lưu sẵn */
  globalThis.document = { createElement: () => { const cv = { width: 0, height: 0, getContext: () => ({ createImageData: (w, h2) => ({ data: new Uint8ClampedArray(w * h2 * 4) }), putImageData: (im) => { cv.im = im; } }) }; return cv; } };
  const { anhCau } = await import('../../flat/hat_2d.js'), a = anhCau('#1f9e3e', 30), n = a.width, o = (y, x) => (y * n + x) * 4;
  assert.equal(n, 60); assert.equal(a.im.data[3], 0);
  const c = [0, 1, 2].map((k) => a.im.data[o(30, 30) + k]), m = mauGiua('#1f9e3e'); assert.ok(c.every((v, k) => Math.abs(v - m[k]) <= 6), c + ' / ' + m);
  assert.equal(anhCau('#1f9e3e', 30), a);
  delete globalThis.document;
});

test('H1 đếm đủ 27 ion của khối; bóng đổ mềm nằm dưới đáy khối', () => {
  const ids = MANG.hat.map((h) => h.id), ve = (c) => ({ hat: c.hat.map((h) => ({ id: h.id, el: h.el, p: h.p, p0: h.p0, r: h.r })) }), pt = [{ id: MANG.hat[TAM].id, can: 6, loc: (x) => x.el === 'Na' || x.el === 'Cl' }];
  assert.deepEqual(doH1(ve(canhTinhThe({ xep: 1, boc: [1, 1] })), [], pt, { ids, can: 27 }).loi, []);
  const thieu = ve(canhTinhThe({ xep: 1 })); thieu.hat.pop(); assert.match(doH1(thieu, [], pt, { ids, can: 27 }).loi.join(), /26 ion, cần 27/);
  for (const dac of [0, 1]) { const c = canhTinhThe({ xep: 1, dac }), b = bongKhoi(c.hat), day = Math.min(...c.hat.map((h) => h.p[1] - h.r)); assert.ok(b.tam[1] < day && b.R > 0); }
});

/* ---------- Không gian sáng, gỡ kiểu bàn (chủ 11/12: "A sáng"; LOGIC_FINAL mục 4.0, 5, 6) ---------- */
test('Một nền không gian sáng: không còn nhánh &kieu=ban, &nen=toi; không import ban.js, ban_3d.js; tham số cũ bị lờ đi', () => {
  const L = nguon('./lesson.js'), s2 = nguon('../../flat/hat_2d.js'), s3 = nguon('../../kit/hat/mo_hinh_3d.js'), M = nguon('./mo_hinh.js');
  for (const [ten, s] of [['lesson', L], ['hat_2d', s2], ['mo_hinh_3d', s3], ['mo_hinh', M]]) {
    assert.ok(!/from '[^']*\/ban(_3d)?\.js'|import\('[^']*\/ban(_3d)?\.js'\)/.test(s), ten + ': còn import ban.js / ban_3d.js');
    assert.ok(!/\bKIEU_BAN\b|\bNEN_SAN\b|\bBANG\b|NEN_BAN|MAU_BAN_2D|datLop|caBan|datBan|Nhìn cả bàn/.test(s), ten + ': còn mã kiểu bàn hoặc nền tối');
    assert.ok(!/NEN\[|nen === 'toi'|Q\.get\('nen'\)|Q\.get\('kieu'\)/.test(s), ten + ': còn đọc &nen / &kieu');
  }
  /* lesson.js chỉ đọc &mode (và &chat, &do_tia: bản thử chất liệu 12/12) trên URL; &nen=toi, &kieu=ban không đổi gì */
  assert.deepEqual([...L.matchAll(/Q\.get\('(\w+)'\)/g)].map((m) => m[1]), ['mode', 'chat', 'do_tia']);
  /* một nền: xám rất nhạt trung tính */
  assert.equal(typeof NEN.bg, 'string'); assert.ok(!('toi' in NEN) && !('sang' in NEN));
  const [r, g, b] = hexRgb(NEN.bg); assert.ok(Math.min(r, g, b) > 220 && Math.max(r, g, b) - Math.min(r, g, b) < 12, NEN.bg);
  /* 2D, 3D không còn hàm vẽ bàn, đế, tường */
  assert.ok(!/function veBan|function veDe|function veXem|tuong0|makeNenB|makeBanNoi/.test(s2 + s3));
});

test('Góc nhìn mặc định chéo ở mọi màn có khối 3D (không nhìn dọc trục mạng)', () => {
  const cheo = (cam) => { const y = ((cam.yaw % 90) + 90) % 90; return y >= 15 && y <= 75 && cam.pitch >= 15 && cam.pitch <= 40; };
  const ds = [canhTinhThe({ xep: 0 }), canhTinhThe({ xep: 1 }), canhTinhThe({ xep: 1, dac: 1 }), canhTinhThe({ xep: 1 }, { giai: true }), canhTinhThe({ xep: 1, tan: THU_TU_TAN.slice(0, 2).map((id) => ({ id, t: 1 })) }),
    canhCum({ T: 100, Tmuc: 100, t: 0, tachCH4: 0, tachH2O: 0 }), canhMoBai('muoi'), canhMoBai('nen')];
  for (const c of ds) { assert.ok(c.kieu === 'cau_que' || c.kieu === 'cau_dac'); assert.ok(cheo(c.cam), `${c.kieu} ${JSON.stringify(c.cam)}`); }
  assert.ok(cheo(GOC_CHEO));
  /* cặp nguyên tử vỏ e: vòng trong mặt xy nên nhìn thẳng (không phải khối) */
  assert.equal(canhCap('NaCl', { kc: 0, g: 0 }).kieu, 'vo_e');
});

test('H10 lấy mẫu đúng điểm không bị che: tránh que vắt qua tâm, tránh điểm bóng, tránh nhãn; hạt bị che hết thì không lấy', () => {
  /* điểm bóng nằm phía đèn chính (trên trái), tâm không dính bóng */
  assert.ok(!dinhBong(0, 0)); assert.ok(UNG_VIEN.some(([u, v]) => u < 0 && v < 0 && dinhBong(u, v)));
  const dich = { x: 100, y: 100, r: 30 };
  assert.deepEqual(chonDiem(dich, []), [100, 100]);
  /* que ngang vắt qua tâm (lỗi Lead 11/12: tâm Na⁺ trúng que, đọc ra rgb 161,155,189) */
  const que = { kieu: 'doan', x1: 40, y1: 100, x2: 160, y2: 100, w: 4 };
  const p = chonDiem(dich, [que]); assert.ok(p && !biChe(p[0], p[1], [que]) && Math.abs(p[1] - 100) > 4, String(p));
  assert.ok(Math.hypot(p[0] - 100, p[1] - 100) <= 0.45 * 30 + 1e-9);
  assert.ok(!dinhBong((p[0] - 100) / 30, (p[1] - 100) / 30));
  /* nhãn che nửa trên, que dọc che giữa: vẫn tìm được điểm sạch ở nửa dưới */
  const nhan = { kieu: 'hop', l: 60, t: 60, r: 140, b: 100 }, doc = { kieu: 'doan', x1: 100, y1: 40, x2: 100, y2: 160, w: 4 };
  const q = chonDiem(dich, [nhan, doc, que]); assert.ok(q && q[1] > 103 && Math.abs(q[0] - 100) > 4, String(q));
  /* hạt khác che kín, hạt quá nhỏ: không lấy */
  assert.equal(chonDiem(dich, [{ kieu: 'tron', x: 100, y: 100, r: 30 }]), null);
  assert.equal(chonDiem({ x: 10, y: 10, r: 2 }, []), null);
  /* sát mép khung: chỉ lấy điểm nằm trong khung */
  const m = chonDiem({ x: 1, y: 25, r: 20 }, [], { W: 50, H: 50 }); assert.ok(m && m[0] >= 2, String(m));
  /* 3D: hàm thay (tia đầu tiên chạm đúng hạt) loại điểm */
  assert.equal(chonDiem(dich, [], { thay: () => false }), null);
});

test('H10 bắt màu sai: màu nhạt, màu xám (cả khi sắc độ còn gần đúng), sai sắc độ; màu đúng ở mọi điểm ứng viên thì đạt', () => {
  /* ca Lead đo 11/12: 3D mẫu Na⁺ ra rgb(161,155,189) (màu que lẫn vào) mà máy cũ báo đạt */
  assert.ok(soMauHat({ Na: [161, 155, 189] }).some((e) => /độ bão hoà/.test(e)), 'xám ánh tím phải trượt');
  assert.ok(soMauHat({ Na: [196, 178, 236] }).some((e) => /độ bão hoà/.test(e)), 'tím nhạt phải trượt');
  assert.ok(soMauHat({ Cl: [126, 160, 134] }).some((e) => /độ bão hoà/.test(e)), 'xanh xám phải trượt');
  assert.ok(soMauHat({ Cl: [155, 161, 168] }).length > 0, 'màu que phải trượt');
  assert.ok(soMauHat({ Cl: [60, 160, 200] }).some((e) => /lệch sắc độ/.test(e)));
  assert.ok(soMauHat({ C: [210, 212, 216] }).some((e) => /độ sáng/.test(e)), 'C nhạt phải trượt');
  assert.ok(soMauHat({ O: [240, 236, 236] }).length >= 2, 'O gần trắng phải trượt');
  /* màu đúng: mọi điểm ứng viên không dính bóng đều đạt (đổ bóng không làm trượt) */
  for (const [el, hex] of Object.entries(MAU_HAT)) for (const [u, v] of UNG_VIEN) {
    if (dinhBong(u, v)) continue;
    const n = [u, -v, Math.sqrt(1 - u * u - v * v)];
    assert.deepEqual(soMauHat({ [el]: toMau(hex, n) }), [], `${el} ở (${u.toFixed(2)}, ${v.toFixed(2)})`);
  }
});

test('H12: sân khấu chỉ có mô hình và chú thích khoa học; nền, đế, tường, khay bị bắt; vật thật chỉ được ở cảnh vật thật', () => {
  const mo = ['nen', 'bong', 'hat', 'que', 'vong', 'e', 'nhan', 'mui', 'net', 'lewis', 'danh_dau'].map((loai) => ({ loai }));
  assert.deepEqual(doH12(mo, 'cau_que'), []);
  assert.deepEqual(doH12([...mo, { loai: 'la', ten: 'Mesh' }, { loai: 'la', ten: 'Mesh' }, { loai: 'de', ten: 'đế' }], 'cau_que'), ['2 × Mesh (la)', 'đế (de)']);
  assert.deepEqual(doH12([{ loai: 'vat_that', ten: 'muối' }], 'cau_que'), ['muối (vat_that)']);
  assert.deepEqual(doH12([{ loai: 'vat_that', ten: 'muối' }], 'vat'), []);
  assert.ok(!VAI_SAN.includes('vat_that') && !VAI_SAN.includes('la'));
  /* 3D: mọi vật trên sân khấu có vai; vật thật được gắn vai 'vat_that'; không còn mesh bàn, đế, tường */
  const s3 = nguon('../../kit/hat/mo_hinh_3d.js');
  for (const ten of ['cau', 'cauMo', 'que', 'hydro', 'vong', 'elec', 'hao']) assert.match(s3, new RegExp(`const ${ten} = mk\\(`), ten);
  assert.match(s3, /userData\.loai = 'vat_that'/); assert.match(s3, /userData\.loai = 'bong'/); assert.match(s3, /userData\.loai = 'net'/);
  assert.ok(!/dungBan3D|contactShadow|CylinderGeometry\(BAN/.test(s3));
});

test('Ô kính soi 2D: không còn chữ TODO; đọc ảnh kho theo tên tệp, chưa có tệp thì vẽ hình có sáng tối', async () => {
  const K = nguon('../../kit/hat/kinh_soi.js');
  assert.ok(!/TODO/.test(K), 'còn chữ TODO');
  const { ANH_VAT, veVatThat2D, anhVat } = await import('../../kit/hat/kinh_soi.js');
  assert.deepEqual(ANH_VAT, { muoi: 'vat_muoi.webp', nen: 'vat_nen.webp', nuoc: 'vat_giot_nuoc.webp' });
  assert.equal(anhVat('muoi'), null); /* chạy bằng node: không có Image, dùng hình vẽ */
  const dem = { chu: 0, grad: 0, drawImage: 0 }, g = { addColorStop: () => {} };
  const ctx = new Proxy({ fillText: () => { dem.chu++; }, strokeText: () => { dem.chu++; }, createLinearGradient: () => { dem.grad++; return g; }, createRadialGradient: () => { dem.grad++; return g; }, drawImage: () => { dem.drawImage++; } }, { get: (o, k) => (k in o ? o[k] : () => {}), set: () => true });
  for (const k of ['muoi', 'nen', 'nuoc']) assert.equal(veVatThat2D(ctx, k, 50, 50, 100), 'hinh');
  assert.equal(dem.chu, 0, 'vẽ vật không được có chữ'); assert.ok(dem.grad >= 9, 'thiếu sáng tối: ' + dem.grad);
  /* có ảnh (giả lập trình duyệt): vẽ ảnh thay cho hình */
  class Img { constructor() { Img.cuoi = this; } set src(v) { this._src = v; setTimeout(() => { this.naturalWidth = 200; this.naturalHeight = 160; this.onload(); }, 0); } get src() { return this._src; } }
  globalThis.Image = Img;
  const mod = await import('../../kit/hat/kinh_soi.js?anh=1');
  let goi = 0; assert.equal(mod.anhVat('nen', () => { goi++; }), null);
  assert.match(Img.cuoi.src, /assets\/flat\/vat_nen\.webp$/);
  await new Promise((r) => setTimeout(r, 5));
  assert.equal(goi, 1); assert.equal(mod.veVatThat2D(ctx, 'nen', 50, 50, 100), 'anh'); assert.equal(dem.drawImage, 1);
  delete globalThis.Image;
});

/* ---------- sửa 12/12: mô hình chính giữa sân khấu (LOGIC_FINAL_MO_HINH_HAT mục 4.5) ---------- */
test('vungChua đối xứng: l = r, t = b; tấm nổi lệch một phía chỉ làm thu nhỏ, không dời tâm; ô vuông giữa né mọi tấm', () => {
  const ca = [
    [560, 430, [{ ten: 'chip tên màn', l: 8, t: 8, r: 300, b: 40 }, { ten: 'ô phóng', l: 330, t: 8, r: 552, b: 44 }, { ten: 'ô kính soi', l: 12, t: 288, r: 144, b: 418 }, { ten: 'thước', l: 470, t: 380, r: 546, b: 416 }, { ten: 'nút nhìn cả bàn', l: 440, t: 330, r: 546, b: 362 }]],
    [800, 500, [{ ten: 'ô kính soi', l: 12, t: 360, r: 150, b: 488 }, { ten: 'chip tên màn', l: 10, t: 10, r: 200, b: 40 }]],
    [1000, 600, []],
  ];
  for (const [W, H, tam] of ca) {
    const v = vungChua(W, H, tam);
    assert.equal(v.l, v.r, JSON.stringify(v)); assert.equal(v.t, v.b, JSON.stringify(v));
    const w = W - v.l - v.r, h = H - v.t - v.b, s = Math.min(w, h);
    assert.equal(v.l + w / 2, W / 2); assert.equal(v.t + h / 2, H / 2);
    /* ô vuông cạnh s giữa sân khấu không chạm tấm nào */
    const o = { l: W / 2 - s / 2, r: W / 2 + s / 2, t: H / 2 - s / 2, b: H / 2 + s / 2 };
    for (const p of tam) assert.ok(!(p.r > o.l && p.l < o.r && p.b > o.t && p.t < o.b), `${W}×${H}: ${p.ten} chạm ô vuông ${JSON.stringify(o)}`);
    if (!tam.length) assert.equal(s, Math.min(W, H));
  }
  /* chỉ một tấm ở góc dưới trái: trước 12/12 khung dời sang phải; nay tâm giữ nguyên, chỉ thu nhỏ */
  const v = vungChua(800, 500, [{ ten: 'ô kính soi', l: 12, t: 360, r: 150, b: 488 }]);
  assert.ok(Math.min(800 - 2 * v.l, 500 - 2 * v.t) < 500 && v.l === v.r && v.t === v.b);
  /* không phụ thuộc thứ tự tấm */
  const T = ca[0][2]; assert.deepEqual(vungChua(560, 430, T), vungChua(560, 430, [...T].reverse()));
});

test('H7 đo lệch tâm: tâm khung bao mô hình lệch tâm sân khấu > 3 % mỗi chiều là lỗi, in số lệch x, y', () => {
  const W = 800, H = 500, giua = { W, H, ok: true, dia: [[400, 250, 100, 'a'], [300, 250, 30, 'b'], [500, 250, 30, 'c']] };
  const r1 = doH7([[0, giua], [90, giua]], []);
  assert.deepEqual(r1.lechQua, []); assert.equal(r1.lech.length, 2); assert.ok(Math.abs(r1.lech[0].x) < 1e-9 && Math.abs(r1.lech[0].y) < 1e-9);
  /* lỗi chủ bắt 12/12: tâm khối ≈ (430, 240) trên khung 800 × 500, tâm sân khấu (400, 250) → lệch x 3,75 %, y −2 % */
  const lech = { W, H, ok: true, dia: [[430, 240, 120, 'a']] };
  const r2 = doH7([[0, lech]], []);
  assert.equal(r2.lechQua.length, 1); assert.match(r2.lechQua[0], /x 3\.8 %, y -2\.0 %/);
  assert.ok(Math.abs(r2.lech[0].x - 3.75) < 1e-9 && Math.abs(r2.lech[0].y + 2) < 1e-9);
  /* khối gồm cả vỏ electron và nhãn (bao): hạt nhân cao hơn tâm nhưng nhãn dưới cân lại → khối ở giữa, không báo lệch; không bao thì báo */
  const vo = { W, H, ok: true, dia: [[400, 220, 10, 'C']], bao: [[400, 220, 80], [400, 320, 20]] };
  assert.deepEqual(doH7([[0, vo]], []).lechQua, []);
  assert.equal(doH7([[0, { ...vo, bao: [] }]], []).lechQua.length, 1);
});
