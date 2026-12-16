// Phép thử năm khoảnh khắc vật thao tác CHEM10-02 (12/12/2026, LOGIC_FINAL_MO_HINH_HAT mục 4.8, 9) và bố cục bốn vùng (mục 4.7), H14, H15.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as K from './khoanh_khac.js';
import { MANG, THU_TU_TAN, TAM, GOC_CHEO as GOC_CHEO_K } from './mo_hinh.js';
import { KHOANH, KET_LUAN } from './giao_an.js';
import { khoangCach, lanCan, cauBaoChieu, trucMay, chieu } from '../../kit/hat/du_lieu.js';
import { doH12, doH15 } from '../../kiem/kiem_hat.js';
import { boCuc, doH14, hopChong, KET_CHUA } from '../../kit/hat/bon_vung.js';
import { vungChua } from '../../kit/hat/vung_chua.js';
import { diemVat } from '../../kit/hat/vat_thao_tac.js';

const H3 = (c) => { const h = c.hat, loi = []; for (let i = 0; i < h.length; i++) for (let j = i + 1; j < h.length; j++) if (khoangCach(h[i].p, h[j].p) < 0.9 * ((h[i].r ?? 0.4) + (h[j].r ?? 0.4))) loi.push(h[i].id + '–' + h[j].id); return loi; };
const vaiTT = (c) => (c.vatTT || []).filter((v) => v.vai === 'vat_thao_tac').map((v) => v.kieu);

test('K1 phóng liên tục từ hạt muối qua bậc lập phương đến mạng ion (mm → µm → nm)', () => {
  const ds = [0, 0.1, 0.2, 0.3, 0.45, 0.55, 0.7, 1].map((z) => K.canhK1(z));
  assert.equal(ds[0].thuocK1.chu, '1 mm'); assert.equal(ds[3].thuocK1.chu, '1 µm'); assert.equal(ds[6].thuocK1, null); assert.equal(ds[6].thuoc, 'that');
  for (const c of ds) {
    assert.ok(!vaiTT(c).length);
    assert.deepEqual(c.khoanh.vat.ds.map(v => v.glb), ['muoi_hat']);
    assert.deepEqual(c.khoanh.vat.lop2d, ['muoi']);
    assert.equal(c.khoanh.khongVien, true);
  }
  /* mạng hiện từ giữa và lớn dần tới đúng cỡ, cùng 27 ion của bảng dữ liệu */
  assert.equal(ds[0].hat.length, 0); assert.equal(ds[7].hat.length, 27); assert.ok(ds[5].sMang < ds[6].sMang && ds[6].sMang < ds[7].sMang); assert.equal(ds[7].sMang, 1);
  /* còn vật thật vĩ mô thì cảnh là 'vat' (H12 cho phép), hết vật thật thì là cảnh mô hình */
  for (const c of ds) assert.equal(c.kieu === 'vat', c.vatTT.some((v) => v.vai === 'vat_that'));
  for (const c of ds) assert.deepEqual(doH12(c.vatTT.map((v) => ({ loai: v.vai, ten: v.kieu })), c.kieu), []);
  /* khung cố định trong lúc phóng: máy không lùi theo hạt muối đang lớn */
  assert.ok(ds.every((c) => c.fit && c.fit.r === ds[0].fit.r));
});

test('K2 đèn sưởi: chỉ các mức nhiệt có nguồn (40, 46, 68, 801 °C); nến chảy ở 46–68 °C, mạng ion rung mạnh dần, giữ khối tới 801 °C', () => {
  assert.deepEqual(K.NHIET_K2, [40, 46, 68, 801]);
  const facts = readFileSync(new URL('./facts.md', import.meta.url), 'utf8');
  for (const T of K.NHIET_K2) assert.ok(facts.includes(String(T)), T + ' có trong facts.md');
  assert.deepEqual(K.trangThaiK2(40), { nenChay: 0, muoiChay: 0 }); assert.ok(K.trangThaiK2(46).nenChay > 0 && K.trangThaiK2(46).nenChay < 1);
  assert.deepEqual(K.trangThaiK2(68), { nenChay: 1, muoiChay: 0 }); assert.equal(K.trangThaiK2(801).muoiChay, 1);
  /* rung: độ lệch lớn nhất khỏi chỗ mạng tăng theo nhiệt độ; dưới 801 °C que mạng còn đủ (giữ khối) */
  const lech = (T) => { const c = K.canhK2({ T, Tc: T, t: 1.3 }); return Math.max(...c.hat.filter((h) => h.p0).map((h) => khoangCach(h.p, [h.p0[0] + K.K2_MUOI[0], h.p0[1], h.p0[2]]))); };
  assert.ok(lech(40) < lech(68) && lech(68) < lech(700));
  const que = (T) => K.canhK2({ T, Tc: T, t: 0.7 }).lien.filter((l) => l.kieu === 'mang').length;
  assert.equal(que(68), MANG.ke.length); assert.equal(que(801), 0);
  /* mạch paraffin ở 68 °C tách xa nhau hơn ở 40 °C */
  const tam = (c, k) => { const ds = c.hat.filter((h) => h.id.startsWith('p' + k + 'C')); return ds.reduce((a, h) => a.map((v, i) => v + h.p[i] / ds.length), [0, 0, 0]); };
  const gian = (T) => { const c = K.canhK2({ T, Tc: T, t: 0 }); return khoangCach(tam(c, 0), tam(c, 1)) + khoangCach(tam(c, 0), tam(c, 2)); };
  assert.ok(gian(68) > gian(40) + 1);
  for (const T of K.NHIET_K2) for (const t of [0, 0.4, 1.9]) assert.deepEqual(H3(K.canhK2({ T, Tc: T, t })), [], `H3 ở ${T} °C, t ${t}`);
  assert.deepEqual(vaiTT(K.canhK2({ T: 68 })), []); assert.deepEqual(K.canhK2({ T: 68 }).khoanh.vat.ds.map((v) => v.glb), ['bep', 'muoi_hat', 'nen']);
});

test('K3 búa: sau khi lớp trên trượt nửa ô, số cặp ion cùng dấu đối diện > 0 (trước đó = 0); muối vỡ dọc mặt, nến chỉ bẹp', () => {
  assert.equal(K.canhK3({ muoi: 0 }).k3.cap, 0);
  assert.equal(K.dichK3(0.55).truot, MANG.d, 'trượt đúng một khoảng hai ion kề = nửa cạnh ô mạng');
  const sau = K.canhK3({ muoi: 0.6 });
  assert.ok(sau.k3.cap > 0); assert.ok(sau.mui.length > 0, 'có mũi tên đẩy');
  /* trước khi trượt, mọi cặp đối diện giữa hai lớp là trái dấu */
  const truoc = K.khoiMang(K.K3_MUOI); truoc.hat.forEach((h, i) => { h.lop = MANG.hat[i].ijk[1]; });
  assert.equal(K.capCungDau(truoc.hat).length, 0);
  /* vỡ: lớp trên tách lên, que nối giữa hai lớp mất; nến: không que nào đứt */
  const vo = K.canhK3({ muoi: 1 }), nguyen = K.canhK3({ muoi: 0 });
  assert.ok(vo.lien.filter((l) => l.kieu === 'mang').length < nguyen.lien.filter((l) => l.kieu === 'mang').length);
  const ben = K.canhK3({ nen: 1 }); assert.equal(ben.lien.filter((l) => l.kieu === 'don').length, nguyen.lien.filter((l) => l.kieu === 'don').length);
  for (const s of [{ muoi: 0.3 }, { muoi: 0.6 }, { muoi: 1 }, { nen: 0.5 }, { nen: 1 }, { muoi: 1, nen: 1 }]) assert.deepEqual(H3(K.canhK3(s)), [], JSON.stringify(s));
  /* búa chỉ hiện trong lúc gõ */
  assert.deepEqual(vaiTT(K.canhK3({ muoi: 0.4 })), []); /* búa là vật thật bên trái, hạ xuống khi gõ */
  const b0 = K.canhK3({ muoi: 0 }).khoanh.vat.ds.find((v) => v.id === 'bua'), b1 = K.canhK3({ muoi: 0.2 }).khoanh.vat.ds.find((v) => v.id === 'bua'); assert.ok(b1.dich[1] < b0.dich[1] - 1);
});

test('K4 pin + bóng đèn: muối rắn đèn tắt (ion đứng yên); nước muối đèn sáng, Na⁺ về cực âm (trái), Cl⁻ về cực dương (phải)', () => {
  const ran = K.canhK4({ kieu: 'ran', t: 0 }), ran2 = K.canhK4({ kieu: 'ran', t: 2 });
  assert.equal(ran.k4.den, 0); assert.equal(ran.hat.length, 27);
  const dich = Math.max(...ran.hat.map((h, i) => khoangCach(h.p, ran2.hat[i].p))); assert.ok(dich < 0.2, 'rắn: ion chỉ rung tại chỗ');
  const dd = K.canhK4({ kieu: 'dd', t: 0 }); assert.equal(dd.k4.den, 1);
  /* vận tốc: Na⁺ chạy về x âm, Cl⁻ về x dương (dt nhỏ để không vượt vòng) */
  for (const [k, h] of K.ION_DD.entries()) { const a = K.viTriK4(h, k, 1), b = K.viTriK4(h, k, 1.2); if (Math.abs(b[0] - a[0]) > 1) continue; assert.ok(h.el === 'Na' ? b[0] < a[0] : b[0] > a[0], h.id); }
  for (const t of [0, 0.7, 3.1, 6.4]) assert.deepEqual(H3(K.canhK4({ kieu: 'dd', t })), [], 'H3 t ' + t);
  /* ion trong dung dịch nằm giữa hai cực */
  for (const t of [0, 5]) for (const h of K.canhK4({ kieu: 'dd', t }).hat) assert.ok(Math.abs(h.p[0]) < K.K4_CUC, h.id);
  assert.deepEqual([...new Set(vaiTT(dd))], ['cuc']); assert.equal(dd.khoanh.vat.ds.find((v) => v.id === 'den').tt.sang, 1); assert.equal(ran.khoanh.vat.ds.find((v) => v.id === 'den').tt.sang, 0);
  /* nhãn: O δ⁻ quay về Na⁺: O gần Na⁺ hơn H; H δ⁺ quay về Cl⁻ */
  const p = new Map(dd.hat.map((h) => [h.id, h.p]));
  for (const h of K.ION_DD) { const O = p.get('n' + h.id + 'O'), H1 = p.get('n' + h.id + 'H1'); assert.ok(h.el === 'Na' ? khoangCach(O, p.get(h.id)) < khoangCach(H1, p.get(h.id)) : khoangCach(H1, p.get(h.id)) < khoangCach(O, p.get(h.id)), h.id); }
});

test('K5 cốc nước: ion góc khối (ít lân cận nhất) bị kéo ra trước; O (δ⁻) quay về Na⁺, H (δ⁺) quay về Cl⁻; ghi δ⁻/δ⁺, không ghi O⁻/H⁺', () => {
  const lc = MANG.hat.map((h) => K.lanCanIon(h.id)), min = Math.min(...lc);
  assert.equal(K.lanCanIon(THU_TU_TAN[0]), min); assert.equal(min, 3);
  assert.ok(lanCan(MANG.hat, TAM, { tol: 0.01 }).length > K.lanCanIon(THU_TU_TAN[0]), 'ion tâm nhiều lân cận hơn ion ra đầu');
  const c = K.canhK5({ do: 1, tan: [{ id: THU_TU_TAN[0], t: 1 }, { id: THU_TU_TAN[1], t: 1 }], t: 0.5 });
  assert.ok(c.chip.some((x) => x.s === 'δ⁻') && c.chip.some((x) => x.s === 'δ⁺'));
  assert.ok(!c.chip.some((x) => /O⁻|H⁺|phân tử NaCl/.test(x.s)));
  /* phân tử nước tự do quanh khối: nguyên tử gần ion nhất là O nếu ion là Na⁺, là H nếu ion là Cl⁻ */
  const ion = c.hat.filter((h) => h.p0), nuoc = [...new Set(c.hat.filter((h) => /^f\d/.test(h.id)).map((h) => h.id.match(/^f\d+/)[0]))];
  assert.ok(nuoc.length >= 4);
  for (const f of nuoc) {
    const at = c.hat.filter((h) => h.id.startsWith(f) && /^f\d+(O|H\d)$/.test(h.id)), O = at.find((h) => h.el === 'O');
    const gan = ion.reduce((a, b) => (khoangCach(b.p, O.p) < khoangCach(a.p, O.p) ? b : a)), xa = (h) => khoangCach(h.p, gan.p), g = at.reduce((a, b) => (xa(b) < xa(a) ? b : a));
    assert.equal(g.el, gan.el === 'Na' ? 'O' : 'H', f + ' quanh ' + gan.id);
  }
  for (const s of [{ do: 0 }, { do: 0.5 }, { do: 1 }, { do: 1, tan: THU_TU_TAN.map((id) => ({ id, t: 1 })) }, { do: 1, tan: THU_TU_TAN.slice(0, 2).map((id) => ({ id, t: 0.5 })) }]) assert.deepEqual(H3(K.canhK5({ t: 0.3, ...s })), [], JSON.stringify(s));
  assert.deepEqual(vaiTT(c), []); assert.equal(c.khoanh.vat.ds[0].glb, 'coc');
});

test('Giáo án: năm khoảnh khắc đủ đoán → làm → kiểm tra dự đoán, đúng một đáp án, câu chốt có nguồn; số trong câu chốt có ở facts.md', () => {
  const facts = readFileSync(new URL('./facts.md', import.meta.url), 'utf8');
  assert.deepEqual(Object.keys(KHOANH), ['K1', 'K2', 'K3', 'K4', 'K5']);
  for (const [id, k] of Object.entries(KHOANH)) {
    assert.ok(k.q && k.lam && k.chot && k.vat, id); assert.equal(k.chon.filter((o) => o.dung).length, 1, id);
    assert.match(k.nguon, /^(sach|stemlabs|khoa_hoc|bai_tu_dat)/, id);
    for (const s of (k.chot.match(/\d+(?:,\d+)?/g) || [])) assert.ok(facts.includes(s), `${id}: số ${s} không có ở facts.md`);
  }
  assert.match(KHOANH.K3.nguon, /chờ đối chiếu sách/); assert.match(KHOANH.K4.nguon, /chờ đối chiếu sách/);
  for (const k of Object.values(KET_LUAN)) for (const s of (k.s.match(/\d+(?:,\d+)?/g) || [])) assert.ok(facts.includes(s), s);
  assert.ok(!/phân tử NaCl rời/.test(KHOANH.K1.chot));
});

test('Bốn vùng: khung đặt từ cỡ sân khấu, không theo mode; không chồng; vòng kính là ô vuông giữa né cả ba vùng; H14 so ±2 %', () => {
  for (const [W, H] of [[806, 690], [600, 560], [560, 430], [980, 700]]) {
    const b = boCuc(W, H, { cot: true }), dai = { l: W / 2 - 150, r: W / 2 + 150, ...b.dai };
    const tam = [{ ten: 'dai', ...dai }, { ten: 'cot', ...b.cot }, { ten: 'ket', ...b.ket }], v = vungChua(W, H, tam), s = Math.min(W - 2 * v.l, H - 2 * v.t);
    const vong = { l: W / 2 - s / 2, r: W / 2 + s / 2, t: H / 2 - s / 2, b: H / 2 + s / 2 };
    assert.deepEqual(hopChong({ dai, cot: b.cot, vong, ket: b.ket }), [], `${W}×${H}`);
    assert.ok(b.ket.b === H - 12 && b.ket.t >= H - KET_CHUA, 'kết luận ở đáy');
    assert.ok(b.cot.r < vong.l && b.dai.b < vong.t + 8);
  }
  const a = { dai: { l: 300, r: 500, t: 56, b: 106 }, cot: { l: 12, r: 150, t: 56, b: 600 }, vong: { l: 200, r: 600, t: 150, b: 550 }, ket: { l: 20, r: 780, t: 620, b: 680 } };
  assert.deepEqual(doH14(a, structuredClone(a), 800, 700), []);
  const lech = structuredClone(a); lech.vong.l += 30; assert.equal(doH14(a, lech, 800, 700).length, 1);
  assert.deepEqual(doH14(a, { ...a, cot: null }, 800, 700), ['cot: có ở một mode, thiếu ở mode kia']);
});

test('H15: vật thao tác chỉ hiện khi dùng; H12 nhận vai vat_thao_tac; vật thao tác vào khung máy quay (diemVat)', () => {
  assert.deepEqual(doH15([], []), []);
  assert.deepEqual(doH15([{ loai: 'vat_thao_tac', ten: 'bua' }], []), ['"bua" hiện mà cảnh không dùng']);
  assert.deepEqual(doH15([], [{ kieu: 'coc', vai: 'vat_thao_tac' }]), ['"coc" cảnh dùng mà không vẽ']);
  assert.deepEqual(doH15([{ loai: 'vat_thao_tac', ten: 'coc' }, { loai: 'hat' }], [{ kieu: 'coc', vai: 'vat_thao_tac' }]), []);
  assert.deepEqual(doH12([{ loai: 'vat_thao_tac', ten: 'den' }, { loai: 'hat' }], 'cau_que'), []);
  assert.equal(doH12([{ loai: 'vat_that', ten: 'hat_muoi' }], 'cau_que').length, 1, 'vật thật ngoài cảnh vat vẫn là vật lạ');
  for (const v of K.canhK4({ kieu: 'dd' }).vatTT) assert.ok(diemVat(v).length > 0, v.kieu);
  /* cầu bao canh theo hình chiếu: tâm khung chiếu đúng giữa */
  const c = K.canhK4({ kieu: 'dd' }), diem = [...c.hat.map((h) => ({ p: h.p, r: h.r })), ...c.vatTT.flatMap(diemVat)], b = cauBaoChieu(diem, c.cam), t = trucMay(c.cam);
  const q = diem.map((h) => chieu(h.p, t)), lo = [0, 1].map((i) => Math.min(...q.map((v, k) => v[i] - diem[k].r))), hi = [0, 1].map((i) => Math.max(...q.map((v, k) => v[i] + diem[k].r))), tc = chieu(b.c, t);
  for (const i of [0, 1]) assert.ok(Math.abs((lo[i] + hi[i]) / 2 - tc[i]) < 1e-9);
});

test('Mục 4.9 / H16: mọi hạt của mọi khoảnh khắc nằm trọn trong cụm (c, r) của bong bóng mình, ở mọi trạng thái; có vật thật và điểm soi cho từng bong bóng', () => {
  const T = trucMay(GOC_CHEO_K), ds = [];
  for (const z of [0, 0.2, 0.5, 0.8, 1]) ds.push(['K1 ' + z, K.canhK1(z)]);
  for (const T2 of K.NHIET_K2) for (const t of [0, 0.5, 1.7]) ds.push([`K2 ${T2} ${t}`, K.canhK2({ T: T2, Tc: T2, t })]);
  for (const s of [{ muoi: 0 }, { muoi: 0.4 }, { muoi: 0.6 }, { muoi: 1 }, { nen: 0.5 }, { muoi: 1, nen: 1 }]) ds.push(['K3 ' + JSON.stringify(s), K.canhK3(s)]);
  for (const kieu of ['ran', 'dd']) for (const t of [0, 1.3, 4.2]) ds.push([`K4 ${kieu} ${t}`, K.canhK4({ kieu, t })]);
  const tan = (n, t) => THU_TU_TAN.slice(0, n).map((id) => ({ id, t }));
  for (const s of [{ do: 0 }, { do: 1 }, { do: 1, tan: tan(2, 0.4) }, { do: 1, tan: tan(2, 1) }, { do: 1, tan: tan(4, 1) }, { do: 1, tan: tan(6, 1) }]) ds.push(['K5 ' + JSON.stringify(s), K.canhK5({ t: 0.6, ...s })]);
  for (const [ten, c] of ds) {
    assert.ok(c.khoanh && c.khoanh.bong.length >= 1 && c.khoanh.vat.ds.length >= 1, ten);
    assert.equal(c.khoanh.vat.soi.length, c.khoanh.bong.length, ten + ': mỗi bong bóng một điểm soi');
    for (const h of c.hat) {
      const cl = c.khoanh.bong[h.b ?? 0], q = chieu(h.p.map((v, i) => v - cl.c[i]), T);
      assert.ok(Math.hypot(q[0], q[1]) + (h.r ?? 0.4) <= cl.r + 1e-6, `${ten}: ${h.id} ra ngoài bong bóng (${(Math.hypot(q[0], q[1]) + h.r).toFixed(2)} > ${cl.r})`);
    }
    assert.deepEqual(H3(c), [], ten + ' H3');
  }
});
