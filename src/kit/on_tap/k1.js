// KHUÔN K1 · BÀI ÔN TẬP "LỌ KHÔNG NHÃN" (19/12, DEFINE_ON_TAP.md mục 2c, 2d; chủ: "lấy luôn lap 2 và mix sao cho phù hợp").
// Bài là bài trong 78 bài (index.html?bai=…), chạy trong khung 5 vùng như mọi bài. Sân khấu dùng NGUYÊN bàn, sổ ống nghiệm và máy phản ứng của Lab 2
// (flat/bench2d.js | free/bench.js, free/tubechem.js, chem/engine.js), nhập thẳng, không chép. Lớp ôn tập đặt lên trên:
//   L1 tủ chỉ có lọ của đề (Lọ 1…n + thuốc thử) · L2 lọ mẫu không lộ tên, dấu hiệu chỉ ghi màu và bọt · L3 bảng lưới lọ × thuốc thử tự điền
//   L4 gán nhãn từng lọ · L5 chấm: đúng hết mới đạt, kèm số phép thử so với số ít nhất (k1_logic.itNhat) · L6 đề theo phiên, Sát hạch đề mới.
// Mỗi bài chỉ khai: lọ mẫu, thuốc thử, lượng, câu chữ (xem lessons/h10_on_tap_halide/lesson.js).
import { h } from '../../shell/shell.js';
import { BY_ID, banSao, goc } from '../../chem/data.js';
import { pretty } from '../../chem/formula.js';
import { newTube, add, beginPour, endPour, look, litmus, heat, pptTotal, DROP_ML, SPLINT } from '../../free/tubechem.js';
import { dauHieu, dauHieuQuy, bangDau, itNhat, xao, seedMoi, cham, nhanXet, QUY, LUA, DUNG_CU, lua, dauHieuLua, giotOf, nhoKem, kemList, nhoMot, oThieu, DUN, DOM, NK, TEN_CONG, khoaMoi, tenKhoa, dauHieuDom, mucNhiet, dauHieuNk } from './k1_logic.js';
import { LENS_K1 } from './kinh_hat.js';
import { icon } from '../../free/icons.js'; /* biểu tượng dụng cụ của Lab 2 */

const MODE = new URLSearchParams(location.search).get('mode') === '2d' ? '2d' : '3d';
const BEN = await import(MODE === '2d' ? '../../flat/bench2d.js' : '../../free/bench.js');
const LAB3 = MODE === '3d' ? await import('../materials.js').catch(() => null) : null;
const FORM_PUFF = { keo: 1.7, bông: 1.5, 'vón cục': 1.1 };
const LET = 'ABCDE';
const fm = (x, d = 1) => Number(x).toFixed(d).replace('.', ',');
let TEN = {}; /* cfg.tenThuoc: tên hiện của thuốc thử pha kèm, vd. 'KMnO₄/H₂SO₄' */
const ten1 = (id) => TEN_CONG[id] || TEN[id] || pretty(BY_ID[id].f);
const ten = (id) => tenKhoa(id, ten1); /* cột bảng có thể là chuỗi việc trên một ống: "NaOH → Đun nóng" */
/* lời số giọt: '5 giọt' hoặc '10 giọt NaOH, NH₃; 5 giọt KMnO₄/H₂SO₄' */
const loiGiot = (L, ds) => { if (typeof L.giot !== 'object') return `${L.giot} giọt`; const g = new Map(); for (const r of ds) { const k = giotOf(L, r); (g.get(k) || g.set(k, []).get(k)).push(ten(r)); } return [...g].map(([k, a]) => `${k} giọt ${a.join(', ')}`).join('; '); };

export function baiK1(cfg) {
  const n = cfg.mau.length, THUOC = cfg.thuoc; // THUOC: id lọ thuốc thử, có thể kèm QUY (giấy quỳ, dụng cụ)
  TEN = cfg.tenThuoc || {};
  const meta = {
    id: cfg.id, title: cfg.title, grade: cfg.grade, layout: 'full', book: cfg.book, mainQuestion: cfg.question, disclaimer: cfg.disclaimer || '',
    chain: cfg.chain,
  };
  const steps = [
    { short: 'Đặt vấn đề', sub: cfg.dat.sub, goal: cfg.dat.goal, kind: 'dat' },
    { short: cfg.loai.short, sub: cfg.loai.sub, goal: cfg.loai.goal, kind: 'loai', luong: cfg.loai.luong },
    { short: cfg.sat.short, sub: cfg.sat.sub, goal: cfg.sat.goal, kind: 'sat', luong: cfg.sat.luong },
  ];
  // Bảng dấu hiệu của từng lượng (tính bằng chính sổ ống Lab 2) và số phép thử ít nhất: tính một lần khi nạp bài.
  const DAU = { 1: bangDau(cfg.mau, THUOC, cfg.loai.luong, cfg), 2: bangDau(cfg.mau, THUOC, cfg.sat.luong, cfg) };
  for (const st of [1, 2]) { const x = oThieu(DAU[st]); if (x.length) console.error(`[K1 ${cfg.id}] máy Lab 2 chưa có dữ liệu: ${x.join('; ')}`); }
  const BAN = cfg.mauBanDau ? Object.fromEntries(cfg.mau.map((m) => [m, mauBan(cfg, m)])) : null; /* màu ban đầu: biết sẵn, không tốn phép thử */
  const MIN = { 1: itNhat(cfg.mau, THUOC, DAU[1], BAN), 2: itNhat(cfg.mau, THUOC, DAU[2], BAN) };
  let lensStep = 1;
  const MIX = {
    parts: [
      { name: 'Đặt vấn đề', sub: cfg.dat.sub, kind: 'rieng', sum: cfg.dat.sum, scenes: [{ n: 'Đặt vấn đề', steps: [0], sub: cfg.dat.sub }] },
      { name: 'Tiến hành thí nghiệm', sub: cfg.loai.sub, kind: 'rieng', sum: cfg.loai.sum, scenes: [{ n: cfg.loai.short, steps: [1], sub: cfg.loai.sub, kq: 'đã gán đúng hết' }] },
      { name: 'Giải thích', sub: cfg.giai.n, kind: 'rieng', scenes: [{ n: cfg.giai.n, id: cfg.id + '-giai', giai: { get buoc() { return lensStep; }, hinh: 'lens', q: cfg.giai.q, doc: cfg.giai.doc, luu: cfg.giai.luu } }] },
      { name: 'Vận dụng', sub: cfg.sat.sub, kind: 'rieng', sum: cfg.sat.sum, scenes: [{ n: cfg.sat.short, steps: [2], sub: cfg.sat.sub, kq: 'đạt' }] },
    ],
    tongKet: cfg.tongKet,
    tu: cfg.tu || [],
  };
  return { meta, steps, MIX, DAU, MIN, createLesson: (shell) => mount(shell, cfg, steps, DAU, MIN, (i) => { lensStep = i; }) };
}

/* màu nhìn thấy của mẫu trước khi thử: lấy màu dung dịch ở kho Lab 2; bài có thể khai lời riêng (cfg.mauBanDau[id]) khi màu quá nhạt để mắt phân biệt */
const mauBan = (cfg, id) => (typeof cfg.mauBanDau === 'object' && cfg.mauBanDau[id]) || BY_ID[id].color || 'không màu';

function mount(shell, cfg, steps, DAU, MIN, setLensStep) {
  const n = cfg.mau.length, THUOC = cfg.thuoc, LO = THUOC.filter((x) => !DUNG_CU.includes(x));
  /* thuốc thử trùng một chất mẫu (vd. Na₂CO₃ ở 12-58): lọ thuốc thử trên bàn dùng bản sao id riêng (banSao), phản ứng như chất gốc */
  const BID = Object.fromEntries(LO.map((r) => [r, cfg.mau.includes(r) ? banSao(r, 'tt') : r]));
  /* 19/12: mẫu là nước (12-53): Lab 2 vẽ H₂O thành bình tia, lộ đáp án; lọ mẫu dùng bản sao id riêng (vẽ như lọ thường). lo giữ id trên bàn, chấm và tra bảng dùng goc(). */
  const MB = Object.fromEntries(cfg.mau.map((m) => [m, m === 'H2O' ? banSao('H2O', 'mau') : m]));
  const root = shell.els.stage.closest('.lk') || document.body;
  root.classList.add('is-v3', 'ot-root');
  if (!document.getElementById('ot-css')) document.head.append(h('link', { id: 'ot-css', rel: 'stylesheet', href: './src/kit/on_tap/k1.css' }));
  const D = shell.state.data; D.onTap ||= { s: {}, r: {}, dat: null };
  const run = (st) => (D.onTap.r[st] ||= { luoi: {}, so: 0, nhan: Array(n).fill(''), xong: false, khoa: false, kq: null });
  for (const st of [1, 2]) if (!D.onTap.s[st]) D.onTap.s[st] = seedMoi(st === 2 ? D.onTap.s[1] : 0);
  shell.save();

  // ---------- bàn Lab 2 trong sân khấu bài ----------
  const host = h('div', { class: 'ot-ban' });
  shell.els.stage.prepend(host);
  if (BEN.FLAT_NEN) BEN.FLAT_NEN.b2 = true; /* nền hình B bản 2 (FINAL HT20c) */
  let ix = 0, lo = [], S = null, lens = null;
  const loOf = (id) => lo.indexOf(id); // số lọ (0…n-1) của một chất mẫu, -1 nếu là thuốc thử
  if (BEN.FLAT_CONC) {
    BEN.FLAT_CONC.title = (id) => { const k = loOf(id); return k < 0 ? null : run(ix || 1).xong && ix ? pretty(BY_ID[id].f) : `Lọ ${k + 1}`; };
    BEN.FLAT_CONC.text = (id) => { const k = loOf(id); return k < 0 ? (BY_ID[id].khi ? 'chất khí' : `${String(BY_ID[id].conc).replace('.', ',')} M`) : run(ix || 1).xong && ix ? 'đã nhận ra' : 'không nhãn'; };
  }
  const nameOf = (id) => { const k = loOf(id); return k < 0 ? ten(id) : `Lọ ${k + 1}`; };
  const bench = BEN.createFreeBench(host, { nameOf, theme: { tagOn: '#eeecff', tagOnInk: '#4d3fdc', tagOnLine: '#6254f4', accent: '98,84,244', chip: 'rgba(98,84,244,0.96)' } });
  const TUBES = bench.tubes.filter((t) => (t.kind || 'tube') === 'tube').map((t) => t.i);
  bench.tubes.forEach((t, i) => { t.name ??= `Ống ${LET[i]}`; });
  const relabel3d = (id) => { /* 3D: nhãn lọ mẫu ghi "Lọ k" (L2) */ const b = bench.bottles?.[id]; if (!b || !LAB3 || !b.obj.userData.label) return; const k = loOf(id); if (k < 0) return; const m = b.obj.userData.label.material; m.map?.dispose(); m.map = LAB3.labelTexture(run(ix || 1).xong && ix ? pretty(BY_ID[id].f) : `Lọ ${k + 1}`, run(ix || 1).xong && ix ? 'đã nhận ra' : 'không nhãn', '', '100 mL'); m.needsUpdate = true; };
  const bringOut = (id) => { const r = bench.bringOut(id, []); if (!r.full && MODE === '3d') relabel3d(id); return r; };

  function freshS() {
    return { tube: 0, chem: null, busy: false, t: TUBES.map(() => newTube()), info: TUBES.map(() => ({ mau: null, khac: false, thuoc: new Set(), chuoi: null })), last: TUBES.map(() => null), khiDen: TUBES.map(() => 0), nongDen: TUBES.map(() => 0) }; /* nongDen: ống vừa đun còn nóng 60 s (nhiệt kế) */
  }
  function layerH(t) { const mmol = pptTotal(t) * 1000; if (mmol <= 0) return 0; const puff = Math.max(...t.ppt.map((p) => FORM_PUFF[p.form] || 0.8)); return Math.min(0.3, 0.012 + 0.07 * Math.sqrt(mmol) * puff); }
  function sync(ti, events = []) { /* như free/lab.js sync(): hình trong ống theo sổ ống */
    const t = S.t[ti], V = bench.tubes[ti], L = look(t); V.setLook({ mL: t.vol, hex: L.hex, opacity: L.opacity });
    for (const e of events) { if (e.kind !== 'reaction') continue; for (const m of e.made || []) { if (m.mark === '↓' && m.mol > 0) { const p = t.ppt.find((q) => q.f === m.f); if (p) V.precipitate(BEN.PPT_HEX[p.color] ?? 0xeef1f4, p.form, m.mol * 1000, layerH(t), false); } if (m.mark === '↑') { V.gas?.(0.6, 3); S.khiDen[ti] = performance.now() + 15000; } } } /* khí còn thoát 15 s: que đóm thử được (như free/lab.js gasUntil) */
  }
  function tag(ti) { const I = S.info[ti], t = S.t[ti]; bench.setTubeTag(ti, `${I.mau != null && !I.khac ? LET[ti] + ' · Lọ ' + (I.mau + 1) : I.khac ? LET[ti] + ' · trộn' : 'Ống ' + LET[ti]}${t.vol > 0.001 ? `\n${fm(t.vol, t.vol < 1 ? 2 : 1)} mL` : ''}`); }
  function flash(ti, text) { bench.setFlash(ti, text, false); clearTimeout(flash.t); flash.t = setTimeout(() => bench.setFlash(ti, ''), 3200); }

  // Ghi một phép thử vào bảng lưới (L3): chỉ khi ống chứa đúng MỘT lọ mẫu và thuốc thử này chưa nhỏ vào ống đó.
  function ghi(ti, thuoc, dau) {
    const I = S.info[ti]; if (I.mau == null || I.khac || I.thuoc.has(thuoc)) return false;
    I.thuoc.add(thuoc); const R = run(ix); R.so++; const key = `${I.mau}|${thuoc}`;
    const cu = R.luoi[key]; R.luoi[key] = dau; shell.save();
    if (cu) say('Cặp này đã có kết quả trong bảng.');
    return true;
  }
  let note = '';
  const say = (t) => { note = t; renderNote(); };

  function choCht(id, ti) { /* chất đang chọn vào ống ti: lọ mẫu rót cfg mL, thuốc thử nhỏ cfg giọt */
    if (ix === 0) { say('Màn này chỉ quan sát. Sang Tiến hành để thử.'); return; }
    if (run(ix).khoa) { say('Đã nộp nhãn. Bấm "Làm đề mới" để làm lại.'); return; }
    if (S.busy) { say('Đợi thao tác đang chạy xong rồi chạm tiếp.'); return; } const t = S.t[ti], I = S.info[ti], L = steps[ix].luong, k = loOf(id);
    if (!bench.has(id) && bringOut(id).full) { say('Bàn đã đủ lọ, đợi rót xong.'); return; }
    S.busy = true; S.tube = ti; bench.setActive(ti);
    const xong = () => { S.busy = false; tag(ti); renderPanel(); shell.refresh(); renderObs(); };
    if (cfg.thuocTruoc) { nguoc(id, ti, t, I, L, k, xong); return; }
    if (k >= 0) { /* lọ mẫu: rót */
      if (t.vol + L.mL > t.cap - 0.2) { S.busy = false; say(`Ống ${LET[ti]} không đủ chỗ. Đổ bỏ rồi dùng lại.`); return; }
      if (I.mau != null && I.mau !== k) I.khac = true; else if (t.vol > 0.001 && I.mau == null) I.khac = true; else I.mau = k;
      beginPour(t, id);
      bench.pour(id, ti, { target: L.mL, onChunk: (mL) => { const r = add(t, id, { mL }); sync(ti, r.events); return !r.full; }, onDone: () => { const r = endPour(t); sync(ti, r.events); say(`Đã lấy ${fm(L.mL)} mL Lọ ${k + 1} vào ống ${LET[ti]}.`); resetLens(ti); xong(); } });
      return;
    }
    if (t.vol <= 0.001) { S.busy = false; say(`Ống ${LET[ti]} đang trống: lấy mẫu từ một lọ trước rồi mới nhỏ thuốc thử.`); return; }
    const g0 = goc(id), ev = []; let left = giotOf(L, g0); /* thuốc thử pha kèm (acid; hoặc chuỗi NaOH, đun, HNO₃ ở 11-53): làm phần kèm trước, cùng một phép thử; bước đun dùng động tác đèn cồn */
    const ket = () => { sync(ti, []); const d = dauHieu(ev); S.last[ti] = { thuoc: g0, dau: d, ev }; const kk = khoaMoi(I.chuoi, g0); ghi(ti, kk, d); I.chuoi = kk; /* ống đã có việc trước (đun, thuốc thử khác): ghi theo chuỗi */ flash(ti, d[0].toUpperCase() + d.slice(1)); const kt = kemList(cfg.kem?.[g0]).map((b) => (b.dun ? 'đun nhẹ' : `${b.giot} giọt ${pretty(BY_ID[b.id].f)}`)).join(', '); say(`Ống ${LET[ti]}${kt ? ': ' + kt + ', rồi' : ' +'} ${giotOf(L, g0)} giọt ${pretty(BY_ID[g0].f)}${cfg.dun?.[g0] ? ' rồi đun nhẹ' : ''}: ${d}.`); feedLens(ti, ev, { id, mL: giotOf(L, g0) * DROP_ML }); xong(); };
    /* thuốc thử dùng kèm đun nóng (cfg.dun, vd. NaOH đun nhẹ ở 11-50): nhỏ xong thì đun bằng động tác đèn cồn của Lab 2 (2D hai pha, 3D một pha như free/lab.js) */
    const dun = () => { const hot = () => { const r = heat(t); S.nongDen[ti] = performance.now() + 60000; ev.push(...r); sync(ti, r); }; if (bench.twoPhaseHeat) bench.heatTube(ti, hot, ket); else bench.heatTube(ti, () => { hot(); ket(); }); };
    const truoc = (ds, next) => { if (!ds.length) { beginPour(t, id); next(); return; } const [b, ...rest] = ds; if (!b.dun) { const e0 = []; nhoMot(t, b, e0); ev.push(...e0); sync(ti, e0); truoc(rest, next); return; }
      say(`Ống ${LET[ti]}: đun nhẹ trên đèn cồn.`); const hot = () => { const r = heat(t); S.nongDen[ti] = performance.now() + 60000; ev.push(...r); sync(ti, r); }; if (bench.twoPhaseHeat) bench.heatTube(ti, hot, () => truoc(rest, next)); else bench.heatTube(ti, () => { hot(); truoc(rest, next); }); };
    const one = () => { if (left <= 0) { ev.push(...endPour(t).events); if (cfg.dun?.[g0]) dun(); else ket(); return; }
      left--; if (!bench.dropOne(() => { const r = add(t, id, { mL: DROP_ML, drop: true }); ev.push(...r.events); sync(ti, r.events); one(); })) { left = 0; one(); } };
    truoc(kemList(cfg.kem?.[g0]), () => { const a = bench.armed(); if (a && a.id === id && a.ti === ti) one(); else bench.arm(id, ti, one); });
  }
  // 19/12 · cfg.thuocTruoc (11-52, mẫu có chất khí): rót thuốc thử vào ống trống trước, rồi thêm mẫu: mẫu khí sục qua ống dẫn (bench.sucKhi), mẫu lỏng nhỏ giọt.
  function nguoc(id, ti, t, I, L, k, xong) {
    const g0 = goc(id);
    if (k < 0) {
      if (t.vol > 0.001) { S.busy = false; say(`Ống ${LET[ti]} đã có chất. Đổ bỏ rồi dùng lại.`); return; }
      I.tt = g0; beginPour(t, id);
      bench.pour(id, ti, { target: L.mL, onChunk: (mL) => { const r = add(t, id, { mL }); sync(ti, r.events); return !r.full; }, onDone: () => { const r = endPour(t); sync(ti, r.events); say(`Đã rót ${fm(L.mL)} mL ${ten(g0)} vào ống ${LET[ti]}. Giờ thêm mẫu từ một lọ.`); resetLens(ti); xong(); } });
      return;
    }
    if (!I.tt) { S.busy = false; say(`Ống ${LET[ti]} chưa có thuốc thử: rót thuốc thử vào ống trống trước rồi mới thêm mẫu.`); return; }
    if (I.mau != null) { S.busy = false; say(`Ống ${LET[ti]} đã thử một mẫu. Đổ bỏ rồi dùng lại.`); return; }
    I.mau = k; const ev = [], khi = BY_ID[g0].khi, tt = I.tt;
    const ket = () => { sync(ti, []); const d = dauHieu(ev); S.last[ti] = { thuoc: tt, dau: d, ev }; const kk = khoaMoi(I.chuoi, tt); ghi(ti, kk, d); I.chuoi = kk; /* ống đã có việc trước (đun, thuốc thử khác): ghi theo chuỗi */ flash(ti, d[0].toUpperCase() + d.slice(1));
      say(`Ống ${LET[ti]} (${fm(L.mL)} mL ${ten(tt).replace(/, đun$/, '')}) + ${khi ? `sục ${L.khiMl} mL khí Lọ ${k + 1}` : `${L.giotMau} giọt Lọ ${k + 1}`}${cfg.dun?.[tt] ? ', đun nhẹ' : ''}: ${d}.`); feedLens(ti, ev, { id, mL: khi ? 0 : L.giotMau * DROP_ML }); xong(); };
    const sau = () => { if (!cfg.dun?.[tt]) { ket(); return; } const hot = () => { const r = heat(t); S.nongDen[ti] = performance.now() + 60000; ev.push(...r); sync(ti, r); }; if (bench.twoPhaseHeat) bench.heatTube(ti, hot, ket); else bench.heatTube(ti, () => { hot(); ket(); }); };
    if (khi) { say(`Sục khí Lọ ${k + 1} vào ống ${LET[ti]}…`); bench.sucKhi(ti, id, () => { const r = add(t, id, { khiMl: L.khiMl }); ev.push(...r.events); sync(ti, r.events); sau(); }); return; }
    let left = L.giotMau; beginPour(t, id);
    const one = () => { if (left <= 0) { ev.push(...endPour(t).events); sau(); return; } left--; if (!bench.dropOne(() => { const r = add(t, id, { mL: DROP_ML, drop: true }); ev.push(...r.events); sync(ti, r.events); one(); })) { left = 0; one(); } };
    const a = bench.armed(); if (a && a.id === id && a.ti === ti) one(); else bench.arm(id, ti, one);
  }
  function thuQuy() {
    if (ix === 0 || S.busy || run(ix).khoa) return; const ti = S.tube, t = S.t[ti];
    if (t.vol <= 0.001) { say(`Ống ${LET[ti]} đang trống, chưa có gì để thử.`); return; }
    const r = litmus(t), d = dauHieuQuy(r); S.busy = true;
    bench.litmusTest(ti, r.hex, () => { S.busy = false; ghiCong(ti, QUY, d); flash(ti, d[0].toUpperCase() + d.slice(1)); say(`Giấy quỳ chấm ống ${LET[ti]}: ${d}.`); renderPanel(); shell.refresh(); renderObs(); });
  }
  /* thử màu lửa: dây platin nhúng dung dịch trong ống đang chọn (chỉ khi ống mới có mẫu, chưa thêm thuốc thử), động tác bench.flameTest của Lab 2 */
  function thuLua() {
    if (ix === 0 || S.busy || run(ix).khoa) return; const ti = S.tube, t = S.t[ti], I = S.info[ti];
    if (t.vol <= 0.001 || I.mau == null) { say(`Ống ${LET[ti]} chưa có mẫu. Rót mẫu một lọ vào ống trước.`); return; }
    if (I.khac || I.thuoc.size) { say(`Ống ${LET[ti]} đã lẫn thuốc thử: rót mẫu sạch vào ống khác rồi mới thử màu lửa.`); return; }
    const r = lua(lo[I.mau]), d = dauHieuLua(r); S.busy = true;
    bench.flameTest(ti, r?.hex || null, () => { S.busy = false; ghi(ti, LUA, d); flash(ti, d[0].toUpperCase() + d.slice(1)); say(`Dây platin nhúng ống ${LET[ti]} rồi đưa vào lửa: ${d}.`); renderPanel(); shell.refresh(); renderObs(); });
  }
  function doBo(ti = S.tube) {
    if (S.busy) return; S.busy = true;
    bench.discard(ti, () => { S.t[ti] = newTube(); S.info[ti] = { mau: null, khac: false, thuoc: new Set(), chuoi: null }; S.last[ti] = null; S.khiDen[ti] = 0; S.nongDen[ti] = 0; S.busy = false; tag(ti); resetLens(ti); renderPanel(); });
  }
  function lac() { const ti = S.tube; if (S.busy || S.t[ti].vol <= 0.001) { if (!S.busy) say(`Ống ${LET[ti]} đang trống.`); return; } S.busy = true; bench.shake(ti, () => { S.busy = false; say(`Đã lắc ống ${LET[ti]}.`); }); }
  // ---------- 19/12 · hàng dụng cụ Lab 2 làm trên chính ống của bài (chủ "Thêm đủ luôn", "phải được thao tác cùng với nội dung bài") ----------
  // Đun, que đóm, nhiệt kế, giấy quỳ: đọc đúng chất trong ống, ghi dòng + bảng (theo chuỗi việc trên ống: ghiCong), tính phép thử, chạy kính soi. Nước cất, lắc, khuấy: thao tác, không tính phép thử.
  function ghiCong(ti, cong, d, doiChat = false) { const I = S.info[ti], k = khoaMoi(I.chuoi, cong); if (I.mau == null || I.khac) return false; const ok = ghi(ti, k, d); if (doiChat) I.chuoi = k; return ok; } /* chỉ việc làm đổi chất trong ống (thuốc thử, đun có phản ứng) mới nối chuỗi; quỳ, que đóm, nhiệt kế là quan sát */
  const coThe = (ti, viec) => { if (ix === 0) { say('Màn này chỉ quan sát. Sang Tiến hành để thử.'); return false; } if (run(ix).khoa) { say('Đã nộp nhãn. Bấm "Làm đề mới" để làm lại.'); return false; } if (S.busy) { say('Đợi thao tác đang chạy xong rồi bấm tiếp.'); return false; } if (S.t[ti].vol <= 0.001) { say(`Ống ${LET[ti]} đang trống, chưa có gì để ${viec}.`); return false; } return true; };
  const xongCong = (ti, d, loi) => { S.busy = false; flash(ti, d[0].toUpperCase() + d.slice(1)); say(loi); tag(ti); renderPanel(); shell.refresh(); renderObs(); };
  function nuocCat() { /* bình tia nước cất: thêm 1 mL vào ống đang chọn (pha loãng), như Lab 2 */
    if (ix === 0 || S.busy || run(ix).khoa) return; const ti = S.tube, t = S.t[ti];
    if (t.vol + 1 > t.cap - 0.2) { say(`Ống ${LET[ti]} không đủ chỗ thêm nước.`); return; }
    if (!bench.has('H2O') && bringOut('H2O').full) { say('Bàn đã đủ lọ, cất bớt một lọ rồi lấy nước cất.'); return; }
    S.busy = true; beginPour(t, 'H2O');
    bench.pour('H2O', ti, { target: 1, onChunk: (mL) => { const r = add(t, 'H2O', { mL }); sync(ti, r.events); return !r.full; }, onDone: () => { const r = endPour(t); sync(ti, r.events); S.busy = false; tag(ti); resetLens(ti); say(`Đã thêm 1 mL nước cất vào ống ${LET[ti]}.`); renderPanel(); } });
  }
  function khuay() { const ti = S.tube; if (!coThe(ti, 'khuấy')) return; if (!bench.stir) { say('Bàn này chưa có đũa thuỷ tinh.'); return; } S.busy = true; bench.stir(ti, () => { S.busy = false; say(`Đã khuấy ống ${LET[ti]} bằng đũa thuỷ tinh.`); }); }
  function dunNong() {
    const ti = S.tube, t = S.t[ti]; if (!coThe(ti, 'đun')) return; S.busy = true; const ev = [];
    const hot = () => { const r = heat(t); S.nongDen[ti] = performance.now() + 60000; ev.push(...r); sync(ti, r); feedLens(ti, r); };
    const ket = () => { const pu = ev.some((e) => e.kind === 'reaction'), d = pu ? dauHieu(ev) : 'không hiện tượng'; if (pu) S.last[ti] = { thuoc: DUN, dau: d, ev }; ghiCong(ti, DUN, d, pu); xongCong(ti, d, `Đun nhẹ ống ${LET[ti]} trên đèn cồn: ${d}.`); };
    if (bench.twoPhaseHeat) bench.heatTube(ti, hot, ket); else bench.heatTube(ti, () => { hot(); ket(); });
  }
  function queDom() {
    const ti = S.tube, t = S.t[ti]; if (!coThe(ti, 'thử')) return; const live = performance.now() < S.khiDen[ti] && t.lastGas, info = live ? SPLINT[t.lastGas] : null, d = dauHieuDom(info, !live && !!t.lastGas);
    S.busy = true; bench.splintTest(ti, info ? info.act : 'none', () => { ghiCong(ti, DOM, d); xongCong(ti, d, `Que đóm đang cháy đưa tới miệng ống ${LET[ti]}: ${d}.${!live && t.lastGas ? ' Thử ngay lúc ống đang sủi bọt.' : ''}`); });
  }
  function nhietKe() {
    const ti = S.tube; if (!coThe(ti, 'đo')) return; if (!bench.thermoTest) { say('Bàn này chưa có nhiệt kế.'); return; }
    const nong = performance.now() < S.nongDen[ti], lv = nong ? 2 : mucNhiet(S.last[ti]?.ev), d = nong ? 'nhiệt kế tăng mạnh (ống vừa được đun)' : dauHieuNk(lv); S.busy = true;
    bench.thermoTest(ti, lv, () => { ghiCong(ti, NK, d); xongCong(ti, d, `Nhúng nhiệt kế vào ống ${LET[ti]}: ${d}.`); });
  }
  function canCanh() { if (!bench.view || !bench.currentView) return; bench.view(bench.currentView() === 'tube' ? 'all' : 'tube'); renderPanel(); }
  function chonChat(id) { S.chem = id; if (!bench.has(id)) bringOut(id); bench.setSelected(id, nameOf(id)); bench.setAwait(!!id); renderPanel(); }
  bench.onPick((pid) => {
    const [kind, v] = pid.split(':');
    if (kind === 'chem') { chonChat(v); return; }
    if (kind === 'away') return;
    const i = Number(v); if (!Number.isInteger(i) || !TUBES.includes(i)) return;
    S.tube = i; bench.setActive(i); resetLens(i);
    if (kind === 'tube' && S.chem) choCht(S.chem, i); else renderPanel();
  });

  // ---------- kính soi hạt (mục 2d): ống đang chọn ----------
  function feedLens(ti, ev, vao) { if (lens && ti === S.tube) lens.feed(S.t[ti], ev, run(ix).xong, vao); } /* vao: chất vừa thêm → hạt bay vào kính (như Lab 2 lensFeed) */
  function resetLens(ti) { if (lens) lens.reset(S.t[ti], { an: !run(ix || 1).xong }); }

  // ---------- màn Giải thích: bày bằng chứng trên bàn (luật "kết quả thể hiện qua hình", 17/12) ----------
  // Mỗi lọ một ống + thuốc thử chia nhiều nhóm nhất (cfg.giai.thuoc), đặt cạnh nhau trên giá; kính soi ống cfg.giai.soi. Số và hình đều từ sổ ống Lab 2.
  function bayBangChung() {
    const G = cfg.giai, L = steps[1].luong; if (!G.thuoc) return;
    const bay = (G.bay ? G.bay.map((m) => MB[m]) : lo).slice(0, TUBES.length); /* giá chỉ có TUBES.length ống: bài nhiều lọ hơn thì khai giai.bay (các mẫu đáng bày) */
    bay.forEach((id, k) => { const ti = TUBES[k], t = S.t[ti], ev = [];
      if (cfg.thuocTruoc) { add(t, G.thuoc, { mL: L.mL }); S.info[ti].tt = G.thuoc; S.info[ti].mau = lo.indexOf(id); /* 11-52: thuốc thử trước, mẫu sau */
        if (BY_ID[goc(id)].khi) ev.push(...add(t, id, { khiMl: L.khiMl }).events); else { beginPour(t, id); for (let g = 0; g < L.giotMau; g++) ev.push(...add(t, id, { mL: DROP_ML, drop: true }).events); ev.push(...endPour(t).events); }
        if (cfg.dun?.[G.thuoc]) ev.push(...heat(t)); sync(ti, ev); S.last[ti] = { thuoc: G.thuoc, dau: dauHieu(ev), ev }; bench.setTubeTag(ti, `${LET[ti]} · ${cfg.nhanOng?.[goc(id)] || pretty(BY_ID[id].f)}`); return; }
      add(t, id, { mL: L.mL }); S.info[ti].mau = lo.indexOf(id);
      nhoKem(t, cfg.kem?.[G.thuoc], ev); beginPour(t, G.thuoc); for (let g = 0; g < giotOf(L, G.thuoc); g++) ev.push(...add(t, G.thuoc, { mL: DROP_ML, drop: true }).events);
      ev.push(...endPour(t).events); if (cfg.dun?.[G.thuoc]) ev.push(...heat(t)); sync(ti, ev); S.last[ti] = { thuoc: G.thuoc, dau: dauHieu(ev), ev };
      bench.setTubeTag(ti, `${LET[ti]} · ${cfg.nhanOng?.[goc(id)] || pretty(BY_ID[id].f)}`); }); /* cfg.nhanOng: chữ ngắn trên chip ống khi công thức dài (vd. Fe³⁺ thay Fe₂(SO₄)₃) để 5 chip không đè nhau */
    const k = Math.max(0, bay.indexOf(G.soi)); S.tube = TUBES[k] ?? 0; bench.setActive(S.tube);
    if (lens) { const t = S.t[S.tube], ev = S.last[S.tube]?.ev || []; lens.reset(newTube(), { an: false }); const t0 = newTube(); add(t0, G.soi, { mL: L.mL }); lens.reset(t0, { an: false }); setTimeout(() => lens.feed(t, ev, true, { id: G.thuoc, mL: giotOf(L, G.thuoc) * DROP_ML }), 900); }
    say(cfg.thuocTruoc ? `Mỗi ống: ${fm(L.mL)} mL ${ten(G.thuoc)} + một mẫu (khí: sục ${L.khiMl} mL; lỏng: ${L.giotMau} giọt)${cfg.dun?.[G.thuoc] ? ', đun nhẹ' : ''}. Kính soi ống ${LET[S.tube]} (${pretty(BY_ID[G.soi].f)}).` : `Mỗi ống: ${fm(L.mL)} mL một lọ + ${giotOf(L, G.thuoc)} giọt ${ten(G.thuoc)}. Kính soi ống ${LET[S.tube]} (${pretty(BY_ID[G.soi].f)}).`);
    /* cfg.giai.e: sau cảnh kết tủa, kính soi mô hình phản ứng oxi hoá – khử của bài (đủ lượng để các hạt gặp nhau) → thấy electron chuyển (mục 2d E4) */
    const tok = ++eTok; clearTimeout(eT); if (lens && G.e) eT = setTimeout(() => { if (tok !== eTok) return; const E = G.e, t1 = newTube(); add(t1, E.mau, { mL: E.mL }); lens.reset(t1, { an: false });
      setTimeout(() => { if (tok !== eTok) return; beginPour(t1, E.thuoc); const ev = []; for (let k = 0; k < 4; k++) ev.push(...add(t1, E.thuoc, { mL: E.mL / 4 }).events); ev.push(...endPour(t1).events); lens.feed(t1, ev, true, { id: E.thuoc, mL: E.mL });
        say(`Kính soi (mô hình): ${fm(E.mL)} mL ${pretty(BY_ID[E.mau].f)} + ${fm(E.mL)} mL nước ${pretty(BY_ID[E.thuoc].f)}. Chấm cam là electron chuyển.`); }, 1200); }, 9000);
  }
  let eT = 0, eTok = 0; /* rời màn Giải thích (enter) thì huỷ mô hình electron đang chờ */

  // ---------- đề của màn: xếp chất vào lọ theo hạt giống ----------
  function datDe(i) {
    const st = i === 0 ? 1 : i, p = xao(n, D.onTap.s[st]);
    lo = p.map((j) => MB[cfg.mau[j]]);
    S = freshS();
    for (const id of Object.keys(bench.bottles || {})) bench.putAway(id);
    TUBES.forEach((ti) => { bench.tubes[ti].setLook({ mL: 0, hex: '#dcecf5', opacity: 0.3 }); bench.tubes[ti].reset?.(); tag(ti); bench.setFlash(ti, ''); });
    const ra = [...lo, ...LO].slice(0, bench.maxBottles || 5);
    /* chỗ đặt lọ của bàn Lab 2 không xếp trái → phải (2D: sát giá trước; 3D: theo kệ). Đưa ra một lượt, đo vị trí từng chỗ,
       rồi đưa lại theo thứ tự để nhìn từ trái sang phải là Lọ 1, Lọ 2… (dùng chung cho 2D và 3D) */
    ra.forEach((id) => bench.bringOut(id, []));
    const xOf = (id) => { const b = bench.bottles[id]; return b ? (b.rest ? b.rest.x : b.x) : 0; };
    const hang = ra.map((id, j) => ({ j, x: xOf(id) })).sort((a, b) => a.x - b.x).map((o) => o.j); /* hang[r] = chỗ thứ j đứng ở vị trí r từ trái */
    ra.forEach((id) => bench.putAway(id));
    const thuTu = []; hang.forEach((j, r) => { thuTu[j] = ra[r]; });
    thuTu.forEach((id) => bringOut(id));
    bench.setSelected(null, ''); bench.setAwait(false); bench.setActive(0);
    note = '';
  }

  // ---------- bảng điều khiển (tab Tham số) ----------
  let panelHost = null, noteEl = null;
  function renderNote() { if (noteEl) noteEl.textContent = note; }
  function renderPanel(i = ix, hostEl = panelHost) {
    if (!hostEl) return; panelHost = hostEl; const R = i ? run(i) : null;
    const box = h('div', { class: 'ot-panel' });
    if (i === 0) {
      box.append(h('p', { class: 'ot-q', text: cfg.dat.hoi }), h('div', { class: 'lk-seg ot-seg doc', role: 'radiogroup' }, THUOC.map((r) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(D.onTap.dat === r), class: D.onTap.dat === r ? 'is-on' : '', onclick: () => { D.onTap.dat = r; shell.save(); renderPanel(); shell.refresh(); } }, ten(r)))));
      if (D.onTap.dat) box.append(h('p', { class: 'ot-muted', text: 'Đã ghi dự đoán. Sang Tiến hành để thử thật trên bàn.' }));
      hostEl.replaceChildren(box); return;
    }
    const L = steps[i].luong, khoa = R.khoa;
    box.append(h('div', { class: 'ot-sec', text: 'Tủ của đề' }),
      h('div', { class: 'ot-chips' }, lo.map((id, k) => h('button', { type: 'button', class: 'ot-chip' + (S.chem === id ? ' is-on' : ''), disabled: khoa || null, onclick: () => chonChat(id) }, R.xong ? pretty(BY_ID[id].f) : `Lọ ${k + 1}`)),
        LO.map((id) => h('button', { type: 'button', class: 'ot-chip ot-thuoc' + (S.chem === BID[id] ? ' is-on' : ''), disabled: khoa || null, onclick: () => chonChat(BID[id]) }, ten(id)))),
      h('p', { class: 'ot-muted', text: cfg.thuocTruoc ? `Chọn lọ rồi chạm một ống trên giá. Thuốc thử: rót ${fm(L.mL)} mL vào ống trống trước. Mẫu lỏng: nhỏ ${L.giotMau} giọt; mẫu khí: sục ${L.khiMl} mL qua ống dẫn.` : `Chọn lọ rồi chạm một ống trên giá. Lọ mẫu: rót ${fm(L.mL)} mL. Thuốc thử: nhỏ ${loiGiot(L, LO)}.` }));
    box.append(h('div', { class: 'ot-sec', text: `Ống đang chọn: Ống ${LET[S.tube]}` }),
      h('p', { class: 'ot-muted ot-nhom', text: 'Thao tác trên ống' }),
      h('div', { class: 'ot-pad' }, nut('droplet', 'Nước cất', 'Thêm 1 mL nước cất vào ống đang chọn', nuocCat, khoa), nut('wind', 'Lắc', 'Lắc ống đang chọn', lac, false), nut('stir', 'Khuấy', 'Khuấy ống đang chọn bằng đũa thuỷ tinh', khuay, khoa), nut('flame', 'Đun nóng', 'Đun nhẹ ống đang chọn trên đèn cồn (tính một phép thử)', dunNong, khoa)),
      h('p', { class: 'ot-muted ot-nhom', text: 'Phép thử và quan sát' }),
      h('div', { class: 'ot-pad' }, nut('litmus', 'Giấy quỳ', 'Chấm dung dịch trong ống lên giấy quỳ (tính một phép thử)', thuQuy, khoa), nut('splint', 'Que đóm', 'Đưa que đóm đang cháy tới miệng ống (tính một phép thử)', queDom, khoa), nut('thermo', 'Nhiệt kế', 'Đo xem ống ấm lên hay không (tính một phép thử)', nhietKe, khoa), nut('scan', bench.currentView?.() === 'tube' ? 'Toàn bàn' : 'Cận cảnh', 'Phóng tới ống đang chọn', canCanh, false)),
      h('div', { class: 'ot-row' }, THUOC.includes(LUA) && h('button', { type: 'button', class: 'lk-btn', disabled: khoa || null, onclick: thuLua }, 'Thử màu lửa'), h('button', { type: 'button', class: 'lk-btn', disabled: khoa || null, onclick: () => doBo() }, 'Đổ bỏ ống')));
    noteEl = h('p', { class: 'ot-note', 'aria-live': 'polite', text: note }); box.append(noteEl);
    box.append(h('div', { class: 'ot-sec' }, h('span', { text: 'Gán nhãn' }), h('span', { class: 'ot-mono', text: `${R.so} phép thử` })));
    const ch = R.kq ? cham(R.nhan, lo.map(goc)) : null;
    box.append(h('div', { class: 'ot-nhan' }, lo.map((id, k) => h('label', { class: 'ot-nhan-row' + (ch ? (ch.dung[k] ? ' is-ok' : ' is-miss') : '') }, h('b', { text: `Lọ ${k + 1}` }),
      h('select', { 'aria-label': `Nhãn của lọ ${k + 1}`, disabled: khoa || R.xong || null, onchange: (e) => { R.nhan[k] = e.target.value; R.kq = null; shell.save(); renderPanel(); } },
        h('option', { value: '', selected: !R.nhan[k] }, 'Chọn…'), cfg.mau.map((m) => h('option', { value: m, selected: R.nhan[k] === m }, pretty(BY_ID[m].f))))))));
    if (!R.xong && !khoa) box.append(h('button', { type: 'button', class: 'lk-btn is-pri', onclick: () => nop(i) }, i === 2 ? 'Nộp nhãn (một lần)' : 'Kiểm tra nhãn'));
    if (R.kq) box.append(h('p', { class: 'ot-kq ' + (R.xong ? 'is-ok' : 'is-miss'), text: R.kq }));
    if (i === 2 && khoa && !R.xong) box.append(h('button', { type: 'button', class: 'lk-btn', onclick: () => deMoi(2) }, 'Làm đề mới'));
    if (i === 1 && R.xong) box.append(h('button', { type: 'button', class: 'lk-btn', onclick: () => deMoi(1) }, 'Luyện thêm đề khác'));
    hostEl.replaceChildren(box);
  }
  function nop(i) {
    const R = run(i), c = cham(R.nhan, lo.map(goc));
    if (!c.du) { R.kq = 'Gán đủ nhãn cho cả ' + n + ' lọ rồi mới kiểm tra.'; renderPanel(); return; }
    if (c.xong) { R.xong = true; R.kq = `Đúng cả ${n} lọ. ${nhanXet(R.so, MIN[i])}`; lo.forEach((id) => { if (MODE === '3d') relabel3d(id); }); resetLens(S.tube); }
    else { R.kq = i === 2 ? `Đúng ${c.soDung}/${n} lọ. Sát hạch chỉ nộp một lần: làm đề mới để thử lại.` : `Đúng ${c.soDung}/${n} lọ. Xem lại các lọ tô đỏ, đối chiếu bảng ở tab Số liệu.`; if (i === 2) R.khoa = true; }
    shell.save(); renderPanel(); shell.refresh(); renderObs();
  }
  function deMoi(i) { D.onTap.s[i] = seedMoi(D.onTap.s[i]); D.onTap.r[i] = null; run(i); shell.save(); datDe(i); renderPanel(); shell.refresh(); renderObs(); }

  // ---------- tab Số liệu: bảng lưới lọ × thuốc thử (L3) ----------
  let obsHost = null;
  function renderChart(hostEl) {
    const i = ix || 1, D0 = DAU[i], rows = THUOC.map((r) => { const g = new Map(); for (const m of cfg.mau) { const d = D0[m][r]; g.set(d, (g.get(d) || 0) + 1); } return { r, g }; });
    const R = run(i), mo = R.xong || ix === 0;
    hostEl.replaceChildren(h('div', { class: 'ot-obs' }, h('p', { class: 'ot-sec', text: 'Mỗi thuốc thử chia ' + n + ' lọ thành mấy nhóm' }),
      ...rows.map(({ r, g }) => h('div', { class: 'ot-bar' }, h('div', { class: 'ot-bar-head' }, h('b', { text: ten(r) }), h('small', { text: `${g.size} nhóm` })), h('div', { class: 'ot-bar-row' }, [...g.entries()].map(([d, c]) => h('span', { class: 'ot-bar-seg' }, mo ? `${d}: ${c} lọ` : `${c} lọ`))))),
      h('p', { class: 'ot-muted', text: mo ? `Cách ngắn nhất bảo đảm cần ${MIN[i]} phép thử.` : 'Nhóm càng nhiều, một thuốc thử tách được càng nhiều lọ. Gán đúng hết thì hiện tên dấu hiệu từng nhóm.' })));
  }
  const nut = (ic, chu, title, fn, tat) => { const b = h('button', { type: 'button', class: 'ot-key', title, 'aria-label': chu, disabled: tat || null, onclick: fn }); b.append(icon(ic), h('span', { text: chu })); return b; };
  /* cột bảng: thuốc thử của đề, rồi các chuỗi việc khác đã làm (dụng cụ) theo thứ tự xuất hiện */
  const cotBang = (R) => { const them = []; for (const k of Object.keys(R.luoi)) { const c = k.slice(k.indexOf('|') + 1); if (!THUOC.includes(c) && !them.includes(c)) them.push(c); } return [...THUOC, ...them]; };
  function renderObs(tab = 'data', hostEl = obsHost) {
    if (hostEl && tab === 'chart') { renderChart(hostEl); return; }
    if (!hostEl || tab !== 'data') return; obsHost = hostEl; const i = ix || 1, R = run(i);
    const tb = h('table', { class: 'ot-luoi' }, h('thead', {}, h('tr', {}, h('th', { text: 'Lọ' }), cfg.mauBanDau && h('th', { text: 'Màu ban đầu' }), cotBang(R).map((r) => h('th', { text: ten(r) })))),
      h('tbody', {}, lo.map((id, k) => h('tr', {}, h('th', { text: R.xong ? `Lọ ${k + 1} · ${pretty(BY_ID[id].f)}` : `Lọ ${k + 1}` }), cfg.mauBanDau && h('td', { text: mauBan(cfg, goc(id)) }), cotBang(R).map((r) => h('td', { class: R.luoi[`${k}|${r}`] ? '' : 'is-empty', text: R.luoi[`${k}|${r}`] || '' }))))));
    hostEl.replaceChildren(h('div', { class: 'ot-obs' }, h('p', { class: 'ot-sec', text: `${steps[i].short} · ${R.so} phép thử` }), h('div', { class: 'ot-cuon' }, tb),
      h('p', { class: 'ot-muted', text: `Mỗi ô ghi dấu hiệu của một phép thử: ${fm(steps[i].luong.mL)} mL mẫu + ${loiGiot(steps[i].luong, LO)}${THUOC.includes(QUY) ? ' (giấy quỳ: chấm một lần)' : ''}${THUOC.includes(LUA) ? ' (màu lửa: nhúng dây platin vào ống chỉ có mẫu)' : ''}.${cfg.mauBanDau ? ' Cột Màu ban đầu nhìn thấy ngay, không tốn phép thử.' : ''} Lọ chưa nhận ra thì không ghi tên chất.` })));
  }

  // ---------- thẻ Hướng dẫn ----------
  function renderCard(i, hostEl) {
    const st = steps[i], R = i ? run(i) : null, c = cfg[st.kind];
    hostEl.append(h('div', { class: 'ot-guide' }, h('h2', { class: 'lk-q', text: c.q }), h('p', { class: 'ot-vi', text: c.vi }),
      !isDone(i) && h('p', { class: 'ot-cach', text: c.goal }),
      i === 0 && D.onTap.dat && h('p', { class: 'ot-muted', text: `Em chọn thử ${ten(D.onTap.dat)} trước.` }),
      R && R.xong && h('div', { class: 'lk-concl' }, h('b', { text: 'Kết luận' }), h('p', { text: R.kq + ' ' + c.ketLuan }))));
  }
  const isDone = (i) => (i === 0 ? !!D.onTap.dat : !!run(i).xong);

  function enter(i) { eTok++;
    ix = i; setLensStep(i === 0 ? 1 : i);
    datDe(i);
    if (i > 0) { const R = run(i); /* bảng lưới còn lưu, ống trên giá thì làm lại từ đầu */ R.kq = R.xong ? R.kq : R.khoa ? R.kq : null; }
    if (!lens) { lens = LENS_K1(shell.els.stage, { bench, mode: MODE }); lens.setReagents(LO); }
    resetLens(0);
  }
  return {
    enter,
    renderPanel: (i, hostEl) => renderPanel(i, hostEl),
    renderCard,
    isDone,
    canEnter: (i) => i <= 1 || isDone(1),
    mix: {
      sanRong: true,
      observations: (tab, hostEl) => renderObs(tab, hostEl),
      taskGoal: () => true,
      reset: (i) => { if (i > 0) deMoi(i); },
      replay: (i) => { ix = i; bayBangChung(); },
      lens: () => lens && lens.show(S.t[S.tube], !run(ix || 1).xong),
      nextAction: (st) => st === 0 ? { label: 'Chọn thuốc thử em sẽ thử trước', act: () => panelHost?.scrollIntoView({ block: 'nearest' }), hint: cfg.dat.goal }
        : run(st).khoa && !run(st).xong ? { label: 'Làm đề mới', act: () => deMoi(st) }
        : { label: run(st).nhan.every(Boolean) ? (st === 2 ? 'Nộp nhãn' : 'Kiểm tra nhãn') : 'Thử mẫu rồi gán nhãn', act: () => (run(st).nhan.every(Boolean) ? nop(st) : panelHost?.scrollIntoView({ block: 'nearest' })), hint: steps[st].goal },
      verdict: () => { const R = ix ? run(ix) : null; return !R || !R.kq ? null : R.xong ? { kind: 'ok', text: 'Đúng' } : { kind: 'miss', text: 'Cần sửa' }; },
    },
  };
}
