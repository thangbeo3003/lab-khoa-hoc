import {drawOutcomes} from './bieu_do.js';
// Bài "Nhiệt luyện" (Hoá 12 · Bài 20 · CHEM12-38). Dựng lại 30/11/2026 theo giáo án chủ duyệt, cùng khuôn với Ammonia (bài mẫu):
// khung lộ trình 5 vùng (shell/mix.js), luật lượt chung (shell/luot.js), bộ máy bàn 3D (kit/labset.js) và 2D (flat/labset2d.js).
// MỘT SA BÀN LÒ CAO cho cả bài (chủ 30/11 "ok làm ddi"): Tiến hành nạp oxide và đổi chất khử ngay trên lò, Vận dụng cho lò chạy như nhà máy. Bản lò ống cũ: SSD truoc_lo_cao_thi_nghiem_3011/.
import { h } from '../../shell/shell.js';
import { procList, bindSafeArea, vcard, tuckHandles, zoomBox } from '../../shell/labui.js';
import { createLab } from '../../kit/labset.js';
import { khop, banGhi, luotXong, manXong, catBot, caiDatBuoc, thuocMan, datLaiMan } from '../../shell/luot.js';
import { tienHanh } from './luot_bai.js';
import { meta, steps, lab as DECL, SUMMARY, SAFETY, MIX, TEN_KHU } from './giao_an.js';
import { OXIT, KHU, NHAN_KHI, NHAN_LO_CAO, nung, coGangLong, chuTrinhOxygen, mocLo, TACH_SAN_PHAM, ROT_GANG } from './mo_hinh.js';
import { taoOxygenBox } from './chuyen_oxygen.js';
const MODE2D = /[?&]mode=2d(?![\w])/.test(location.search);
const { createLab2d } = MODE2D ? await import('../../flat/labset2d.js') : {};
const { declaration2d, HONG_2D } = MODE2D ? await import('./so_do_2d.js') : {}; /* 04/12: 2D là ảnh render từ cảnh 3D (LOGIC_FINAL_SA_BAN 3b); &so-do=cu xem bản ghép ảnh kho cũ */
const { itemsLoCao, phongLoCao, suongLoCao } = MODE2D ? {} : await import('./lo_cao_3d.js');
const query = new URLSearchParams(location.search);
// Từ 02/12 (chủ: "Đặt mặc định") thân lò Blender và cảnh ngoài trời LÀ bản chạy của bài; trước đó phải xin bằng &vo-lo=blender và &canh-lo=ngoai-troi.
// Xem lại bản dựng bằng mã: &vo-lo=cu, &canh-lo=cu. Tải GLB lỗi thì bài tự rơi về bản mã và báo bằng lời (xem toast ở dưới), không chặn bài.
const dungBlender = !MODE2D && query.get('vo-lo') !== 'cu';
const dungCanhNgoai = !MODE2D && query.get('canh-lo') !== 'cu';
const [voBlender, [canhNgoai, datTroiNgoai]] = await Promise.all([
  dungBlender ? import('./vo_lo_blender.js').then((m) => m.loadVoLoBlender()).catch((error) => {
    console.warn('Thân lò Blender không tải được.', error);
    return null;
  }) : null,
  dungCanhNgoai ? import('./boi_canh_lo_cao.js').then(async (m) => [await m.loadCanhLoCao(), m.datTroiNgoai]).catch((error) => {
    console.warn('Bối cảnh lò cao không tải được.', error);
    return [];
  }) : [],
]);

export { meta, steps, MIX };

// Khai 3D: món nào dựng bằng hàm nào; sa bàn lò cao đặt trên nền trơn có phông xa (không phòng lab, không mặt bàn)
const declaration3d = (decl) => ({ ...decl, benches: decl.benches.map((b) => ({
  ...b, backdrop: 0xf2f6ff, island: false,
  tagFocus: canhNgoai ? ['lo', 'quang', 'bonh2', 'toa'] : b.tagFocus,
  view: canhNgoai ? { ...b.view, target: [0, 1.95, 0], el: 13, fov: 37, h: 7.1, w: 13.9 } : b.view,
  items: itemsLoCao(b.items, { voBlender, canhNgoai: canhNgoai?.landscape, stone: canhNgoai?.stone }),
})) });

const BID = (i) => steps[i].bench;
const CUT = ['cut']; /* mở mặt cắt là việc thật ở cả 2D và 3D (chủ 30/11) */
const NAP = ['nap_Fe2O3', 'nap_CuO', 'nap_CaO'], VAN = ['van_CO', 'van_H2'];
const ON = { 0: [], 1: [...CUT, ...VAN, 'run'], 2: [...CUT, ...NAP, ...VAN, 'run'], 3: [...CUT, 'run', 'chon_gang', 'chon_xi'] };
const ALL = { locao: [...NAP, ...VAN, ...CUT, 'run', 'chon_gang', 'chon_xi'] };
const TIEN_HANH = (i) => i === 1 || i === 2;
const manBuoc = (i) => tienHanh.find((M) => M.steps.includes(i));
const FRAME = { 1: [['lo', 'quang', 'cuo', 'cao', 'than', 'bonh2'], { az: -26, el: 16 }], 2: [['lo', 'quang', 'cuo', 'cao', 'than', 'bonh2'], { az: -26, el: 16 }], 3: [['lo', 'gio', 'nhaduc', 'toa'], { az: -38, el: 9 }] }; /* Vận dụng: góc thấp lệch trái, mái nhà đúc không che đáy lò khi mở mặt cắt (kiểm 04/12) */ /* khung theo bước: Tiến hành nhìn mặt cắt từ phía trái, thấp, để mái nhà đúc không che đáy lò; ôm bãi liệu và bồn H₂ */
const CSS = `
.sb-legend { display:flex; flex-wrap:wrap; gap:4px 12px; margin:0 0 8px; font-size:11.5px; color:var(--muted,#666878); }
.sb-legend i { display:inline-block; width:9px; height:9px; border-radius:50%; margin-right:4px; vertical-align:middle; box-shadow:0 0 0 1px #0003; }
.sb-note { margin:6px 0 0; font-size:11px; line-height:15px; color:var(--muted,#666878); }
.sb-fixed { margin:0 0 10px; padding:7px 9px; border-radius:8px; background:var(--surface-2,#f4f4f8); font-size:12px; line-height:16px; color:var(--text,#090a2b); }
.lk-panel .sb-read em { display:block; margin:0; }
.nl-oxygen { flex:none; background:#fff; border:1px solid var(--border,#dddce7); border-radius:14px; }
.nl-oxygen summary { cursor:pointer; padding:9px 10px; font-size:13px; color:var(--text,#15172c); }
.nl-oxygen summary small { display:block; margin:2px 0 0 15px; color:var(--muted,#525b6e); font-size:11px; }
.nl-oxy-tools { display:flex; justify-content:flex-end; padding:0 9px 5px; }
.nl-oxy-zoom { border:1px solid #d9d8e3; border-radius:6px; background:#fff; color:#45408b; padding:3px 7px; cursor:pointer; font:600 11px/16px system-ui; }
.nl-oxy-dialog { width:min(490px,calc(100% - 24px)); padding:13px 14px 15px; border:1px solid #d9d8e3; border-radius:16px; background:#fff; color:#181e32; }
.nl-oxy-dialog::backdrop { background:#18213a75; }
.nl-oxy-dialog header { display:flex; justify-content:space-between; align-items:center; gap:12px; padding:0 9px 10px; }
.nl-oxy-dialog .nl-oxy-note { font-size:14px; min-height:0; }
.nl-oxy-dialog .nl-oxy-eq { font-size:15px; }
.nl-oxy-dialog .nl-oxy-steps button,.nl-oxy-dialog .nl-oxy-play { font-size:13px; min-height:33px; }
.nl-oxy-content { display:grid; gap:7px; padding:0 9px 10px; }
.nl-oxy-content canvas { display:block; background:#edf3f8; border-radius:8px; width:100%; height:auto; }
.nl-oxy-eq { font-size:11px; text-align:center; min-height:15px; overflow-wrap:anywhere; }
.nl-oxy-steps { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:3px; }
.nl-oxy-steps button,.nl-oxy-play { background:#fff; border:1px solid #d9d8e3; border-radius:7px; min-height:27px; padding:1px 2px; font:600 11px/15px system-ui; color:var(--text,#15172c); cursor:pointer; }
.nl-oxy-steps button[aria-pressed="true"],.nl-oxy-play { background:#efecff; border-color:#c4b9ff; color:#3930a3; }
.nl-oxy-steps button:disabled,.nl-oxy-play:disabled { cursor:default; }
.nl-oxy-note { margin:0; font-size:11.5px; line-height:1.32; color:var(--text,#15172c); min-height:30px; }
.nl-oxy-help { font-size:10.5px; line-height:1.25; color:var(--muted,#525b6e); }
.lk-eqcard.nl-flow b { font-size:15px; line-height:20px; white-space:normal; }
.lk-eqcard.nl-flow em { font-size:11.5px; line-height:15px; color:#43506a; }
.ds.is-v3 .lk-stage.is-zoomed .lk-eqcard.nl-flow.is-bottom { display:flex; flex-wrap:wrap; justify-content:center; border-radius:12px; gap:2px 8px; }
.ds.is-v3 .lk-stage.is-zoomed .lk-eqcard.nl-flow.is-bottom em { display:block; }
.nl-pt { font:600 13px/18px "IBM Plex Sans", system-ui, sans-serif; color:var(--text,#090a2b); }
`;

export function createLesson(shell) {
  const lab = MODE2D ? createLab2d(shell.els.stage, declaration2d(DECL)) : createLab(shell.els.stage, declaration3d(DECL)), stage = lab.stage;
  shell.els.stage.closest('.lk').classList.add('is-v3');
  if (!document.getElementById('nl-css')) document.head.append(h('style', { id: 'nl-css', text: CSS }));
  // Sa bàn lò cao: phông xa, sương, độ sáng theo bảng 10.8 (cả bài một sa bàn)
  const LOCAO = DECL.benches.find((b) => b.id === 'locao');
  if (!MODE2D && stage.scene) {
    if (canhNgoai) datTroiNgoai(stage, LOCAO.at, canhNgoai.sky);
    else {
      stage.scene.add(phongLoCao(LOCAO.at));
      stage.scene.fog = suongLoCao();
    }
    stage.renderer.toneMappingExposure = 0.98;
  }
  const oxygenBox = taoOxygenBox();
  const D = shell.state.data;
  D.done = D.done || {}; D.reveal = D.reveal || {}; D.rows = D.rows || []; D.lc = { chay: 0, chon: null, ...(D.lc || {}) };
  D.lastRunId = Math.max(D.lastRunId || 0, ...D.rows.map((r) => r.id || 0));
  const S = { step: 0, ui: null, acc: 0, replaying: false, seen: 0, moved: false };
  const B = (id = BID(S.step)) => lab.benches[id], U = (id, bid) => B(bid).items[id].obj.userData;

  const eqCard = h('div', { class: 'lk-eqcard is-bottom', hidden: true, role: 'status' }), toastEl = h('div', { class: 'lk-toast', hidden: true, role: 'status' });
  const resetBtn = h('button', { class: 'lk-btn lk-reset', type: 'button', hidden: true, onclick: () => stage.resetView() }, '⟲ Về góc chuẩn');
  shell.els.stage.append(eqCard, toastEl, resetBtn);
  let cam0 = null, toastT = 0;
  const toast = (text, sec = 7) => { if (S.replaying) return; toastEl.textContent = text; toastEl.hidden = false; toastT = sec; };
  if (stage.setMoveHandler) stage.setMoveHandler((moved) => { cam0 = moved ? stage.camera.position.clone() : null; resetBtn.hidden = true; });
  stage.onFrame((dt) => { lab.update(dt); tick(dt); });
  const NAMES = ['Tên: tất cả', 'Tên: theo việc', 'Tên: tắt'];
  const applyNames = () => { const m = S.tagMode ?? (innerWidth < 900 ? 1 : 0); lab.setNames(m !== 2, m === 1); tagBtn.textContent = NAMES[m]; tagBtn.setAttribute('aria-pressed', String(m !== 2)); };
  const tagBtn = h('button', { class: 'lk-btn lk-act is-on', type: 'button', onclick: () => { S.tagMode = ((S.tagMode ?? (innerWidth < 900 ? 1 : 0)) + 1) % 3; applyNames(); } });
  if (!MODE2D) shell.els.actions.append(tagBtn);
  const syncInsets = bindSafeArea(shell, stage, () => (eqCard.hidden ? 0 : eqCard.offsetHeight));
  tuckHandles(shell, () => requestAnimationFrame(() => syncInsets()));
  zoomBox(lab, shell.els.stage); /* 06/12: 2D sa bàn cũng phóng to, dời khung (LOGIC_FINAL_SA_BAN 3b.8, bộ máy labset2d) */

  // ---------- Cài đặt đang đặt và lượt đang hiện (luật lượt chung) ----------
  const curSet = () => { const d = (lab.benches.locao || {}).data || {}; return { oxit: d.oxit || null, khu: d.khu || 'none' }; };
  const kqOf = (r) => (r ? { ...nung({ oxit: r.oxit, khu: r.khu }), ...r } : null); /* dòng bảng cũ thiếu trường mới (đáy lò, khí ra ở đỉnh, màu kim loại): tính lại bằng mô hình */
  const sameRow = (row, cfg = curSet()) => khop(row, cfg);
  const activeMan = () => S.manHienTai?.() || manBuoc(S.step)?.sid;
  const lastRow = () => {
    const M = manBuoc(S.step); if (!M) return null; const sid = activeMan(), cfg = curSet();
    if (!shell.uxMix) return D.rows.filter((r) => r.step === S.step).at(-1) || null;
    return D.rows.findLast((r) => (r.man ? r.man === sid : thuocMan(r, M)) && sameRow(r, cfg)) || null;
  };
  function isDone(i) {
    if (i === 0) return S.moved || !!D.moved;
    if (i === 3) return D.lc.chay > 0 && D.lc.chon === 'gang';
    const M = manBuoc(i), done = luotXong(D.rows, M); return M.luot.every((l, k) => l.step !== i || done[k]);
  }
  function check() { const i = S.step; if (S.replaying || D.done[i] || !isDone(i)) return; D.done[i] = true; shell.save(); shell.refresh(); }

  lab.on('say', (t) => { toast(t, 9); if (MODE2D && S.step === 0 && !S.moved) { S.moved = true; D.moved = true; shell.save(); check(); } });
  lab.on('act', (bid, action) => {
    if (S.replaying) return;
    const d = B('locao').data; if (action === 'chon_gang' || action === 'chon_xi') { D.lc.chon = d.chon; shell.save(); check(); shell.refresh(); }
    if (action === 'cut' && TIEN_HANH(S.step)) D.moLo = !!d.cut; /* nhớ lò đã mở trong phần Tiến hành */
    if (TIEN_HANH(S.step)) { setGoal(); showEq(); }
    shell.save(); void bid;
  });
  lab.on('change', (bid) => {
    const lc = lab.benches.locao.data;
    if (lc.n > S.seen) { S.seen = lc.n; if (!S.replaying) {
      if (TIEN_HANH(S.step) && lc.last) onResult(lc.last); /* lượt của phần Tiến hành vào bảng lượt */
      if (S.step === 3) { D.lc.chay += 1; shell.save(); check(); shell.refresh(); } } } /* phần Vận dụng đếm vòng chạy riêng */
    syncProc(); sync3D(); check(); void bid;
  });
  const chartHosts=new Set();
  function refreshCharts(){
    for(const el of chartHosts)drawOutcomes(el,D.rows,S.step,kqOf);
  }
  function onResult(r) {
    const { step, man, oxit, khu, ran, sp, khi, voi, pt, day, khiDinh } = r;
    D.rows.push({ id: ++D.lastRunId, step: S.step, man: man || activeMan(), oxit, khu, ran, sp, khi, voi, pt, day, khiDinh }); void step;
    D.rows = catBot(D.rows, 40, tienHanh);
    refreshCharts(); setGoal(); shell.save(); showEq(); check(); shell.refresh(); shell.rerenderPanel();
  }
  // Lượt kế tiếp của màn (để gợi ý việc đến lượt: mở đúng van, cho đúng oxide)
  function setGoal() { const M = manBuoc(S.step), b = lab.benches.locao; if (!b) return; b.opts.goal = M ? caiDatBuoc(D.rows, M, S.step) : null; }

  // ---------- Đưa trạng thái lên hình (gọi đều, rẻ) ----------
  function sync3D() {
    const lc = lab.benches.locao; if (!lc || !lc.items.lo) return;
    const d = lc.data, live = d.live, run = !!live, th = TIEN_HANH(S.step), r = th ? lastRow() : null;
    /* kết quả đang hiện: lượt đang chạy; ở Tiến hành là lượt đã ghi khớp cài đặt; ở Vận dụng là vòng chạy quặng sắt + than cốc nếu đã chạy */
    const kq = live ? live.r : th ? kqOf(r) : S.step === 3 && D.lc.chay > 0 ? nung({ oxit: 'Fe2O3', khu: 'CO' }) : null;
    const cfg = live?.c || { oxit: d.oxit || 'Fe2O3', khu: d.khu || 'none' };
    oxygenBox.sync(cfg, run, d.prog || 0, !!kq && !run);
    lc.opts.lastRow2d = r; lc.opts.kq2d = kq; /* sơ đồ 2D đọc cùng kết quả với 3D */
    U('lo', 'locao').set({ cut: !!d.cut, prog: d.prog || 0, chay: run, n: d.chay || 0, cfg, kq });
    [['quang', 'Fe2O3'], ['cuo', 'CuO'], ['cao', 'CaO']].forEach(([id, ox]) => U(id, 'locao').set({ chon: th && d.oxit === ox }));
    U('than', 'locao').set({ chon: th && d.khu === 'CO' }); U('bonh2', 'locao').set({ mo: d.khu === 'H2', chay: run });
    U('gio', 'locao').set({ chay: run }); U('cau', 'locao').set({ chay: run }); U('toa', 'locao').set({ hung: run && d.prog >= ROT_GANG && coGangLong(cfg, kq) });
    const toi = !run || d.prog >= TACH_SAN_PHAM;
    const coKL = !!d.cut && !!kq?.ran && toi, coXi = !!d.cut && !!kq?.xi && toi;
    U('gang', 'locao').set({ hien: coKL }); U('xi', 'locao').set({ hien: coXi });
    if (lc.items.gang.obj) lc.items.gang.obj.visible = coKL;
    if (lc.items.xi.obj) lc.items.xi.obj.visible = coXi;
    /* bộ máy chỉ tính lại thẻ và vùng chạm khi đặt tên: lớp gang/xỉ hiện hay ẩn thì đặt lại */
    const day = `${coKL}${coXi}`; if (S.day !== day) { S.day = day; if (!MODE2D) applyNames(); }
    /* Tiến hành: thẻ ở đáy lò đọc kết quả lượt (kim loại lỏng, hay không có kim loại); Vận dụng giữ tên hai lớp để chạm */
    if (lc.tag) { const t = th && kq && toi ? `Đáy lò: ${kq.day}` : null;
      lc.tag('gang', t && kq.ran ? t : 'Lớp gang'); lc.tag('xi', t && !kq.ran ? t : 'Lớp xỉ'); }
    showEq(live, cfg, kq, d.prog);
  }
  function tick(dt) {
    if (toastT > 0) { toastT -= dt; if (toastT <= 0) toastEl.hidden = true; }
    if (cam0 && resetBtn.hidden && stage.camera.position.distanceTo(cam0) > 0.08) { resetBtn.hidden = false; if (S.step === 0 && !S.moved) { S.moved = true; D.moved = true; shell.save(); check(); } }
    S.acc += dt; if (S.acc >= 0.1) { S.acc = 0; sync3D(); syncRead(); }
  }

  // ---------- Bảng điều khiển (phải) ----------
  const put = (host, ...kids) => host.append(...kids.flat(3).filter(Boolean));
  const ph = (title, hint) => h('div', { class: 'lk-ph' }, h('b', { text: title }), h('span', { text: hint }));
  function syncProc() { const ui = S.ui; if (ui && ui.proc) { ui.proc.replaceChildren(); put(ui.proc, procList(lab, BID(S.step))); } }
  function syncRead() {
    const ui = S.ui; if (!ui) return; const c = lab.benches.locao.data;
    if (!TIEN_HANH(S.step)) { ui.label.textContent = c.live ? 'Lò đang chạy' : 'Lò cao'; ui.big.textContent = c.live ? `${Math.round((c.prog || 0) * 100)} %` : D.lc.chay ? 'đã chạy' : 'chưa chạy'; ui.unit.textContent = c.live ? 'gió nóng vào, khí khử đi lên, liệu đi xuống' : D.lc.chon === 'gang' ? 'đã chỉ đúng lớp gang' : 'chạm lò gió nóng để thổi gió'; ui.cells.forEach((x) => x.set('', '')); return; }
    const live = c.live, r = live ? null : kqOf(lastRow());
    ui.label.textContent = live ? 'Lò đang chạy' : 'Đáy lò sau lượt';
    ui.big.textContent = live ? `${Math.round(c.prog * 100)} %` : r ? r.day : 'chưa chạy';
    ui.unit.textContent = live ? `${OXIT[live.c.oxit].ten} · ${TEN_KHU[live.c.khu]}` : r ? `${OXIT[r.oxit].ten} · ${TEN_KHU[r.khu]}` : `${OXIT[c.oxit || 'Fe2O3'].ten} · ${TEN_KHU[c.khu || 'none']}`;
    ui.cells[0].set('Khí ra ở đỉnh lò', r ? r.khiDinh : '—'); ui.cells[1].set('Có xỉ không', r ? (r.xi ? 'có xỉ' : 'không') : '—'); ui.cells[2].set('Phương trình', r ? r.pt || 'không phản ứng' : '—');
  }
  function renderPanel(i, host) {
    const cells = [0, 1, 2].map(() => vcard()), label = h('span'), big = h('b'), unit = h('em'), proc = h('div', { class: 'hg-compact' }), th = TIEN_HANH(i);
    put(host, ph('Bảng điều khiển', i === 0 ? 'Bước này chỉ xem sa bàn' : `Chạm ngay trên ${MODE2D ? 'sơ đồ' : 'sa bàn'}`),
      h('div', { class: 'lk-read sb-read' }, label, h('div', {}, big, unit)),
      th && h('div', { class: 'lk-vcards' }, cells.map((c) => c.el)),
      i === 1 && h('p', { class: 'sb-fixed', text: 'Màn này giữ nguyên quặng Fe₂O₃; chỉ đổi chất khử (bài đặt).' }),
      i === 2 && h('p', { class: 'sb-fixed', text: 'Màn này giữ nguyên than cốc (tạo CO); chỉ đổi oxide nạp vào lò (bài đặt).' }),
      h('div', { class: 'sb-legend' }, (th ? [...NHAN_LO_CAO, ...NHAN_KHI.slice(2)] : NHAN_LO_CAO).map(([name, color]) => h('span', {}, h('i', { style: `background:${color}` }), name)), h('span', { text: 'chấm = phân tử khí' })),
      i > 0 && [h('h3', { class: 'lk-sub', text: 'Việc trên sa bàn' }), proc],
      h('p', { class: 'sb-note', text: th ? 'Thổi H₂ là cách luyện sắt bằng hydrogen; nạp CuO vào lò cao là phép thử minh hoạ. Kết quả định tính theo hoá học chuẩn (facts.md).' : 'Sa bàn là sơ đồ dạy học, 1 ô lát nền = 8 m. Không ghi số nhiệt độ: màu nóng chỉ để thấy chỗ nóng hơn.' }));
    S.ui = { label, big, unit, cells, proc: i > 0 ? proc : null };
    syncRead(); syncProc();
  }

  // ---------- Thẻ "Bước này" ----------
  function conclusion(i) {
    if (i === 0) return 'Quặng sắt và than cốc từ hai bãi liệu được xe skip kéo lên đỉnh lò. Lò gió nóng thổi gió nóng vào lò qua vành ống gió và các mắt gió. Gang lỏng và xỉ tháo ra ở đáy lò, gang chảy theo máng xuống toa chở gang.';
    if (i === 3) return D.lc.chon === 'gang' ? 'Than cốc cháy nhờ gió nóng, tạo CO. CO đi lên, lấy oxygen của quặng sắt rồi ra khỏi lò thành CO₂. Sắt nóng chảy hoà tan carbon thành gang, nặng nên tụ dưới cùng; xỉ nhẹ hơn nổi bên trên.' : 'Thổi gió cho lò chạy, mở mặt cắt rồi chạm đúng lớp gang.';
    const M = manBuoc(i), miss = M.luot.map((l, k) => (banGhi(D.rows, M, k) ? null : 'chưa chạy lượt ' + l.ten)).filter(Boolean);
    if (miss.length) return miss.join(' · ');
    const g = (k) => banGhi(D.rows, M, k);
    const k = (n) => kqOf(g(n));
    if (i === 1) return `Than cốc (CO): đáy lò có ${k(0).day}, khí ra ${k(0).khiDinh}. Thổi H₂: đáy lò có ${k(1).day}, khí ra ${k(1).khiDinh}. Chỉ gió nóng: ${k(2).day}. Phải có chất khử lấy oxygen của Fe₂O₃ thì mới có sắt.`;
    return `Cùng than cốc: Fe₂O₃ → ${k(0).day}; CuO → ${k(1).day}; CaO → ${k(2).day}. CO lấy được oxygen của oxide sắt, đồng nhưng không lấy được của CaO.`;
  }
  function resetStep(i) {
    const M = shell.uxMix && manBuoc(i);
    if (M) datLaiMan(D, M); else if (M === undefined || !M) D.rows = D.rows.filter((r) => r.step !== i);
    delete D.done[i]; delete D.reveal[i];
    if (i === 0) { S.moved = false; D.moved = false; } if (i === 3) D.lc = { chay: 0, chon: null }; if (TIEN_HANH(i)) D.moLo = false; /* đặt lại màn thì lò đóng lại */
    refreshCharts(); setBench(i); shell.save(); showEq(); shell.refresh(); shell.rerenderPanel(); toast('Đã đặt lại bước này.', 5);
  }
  function renderCard(i, host) {
    const M = shell.uxMix && manBuoc(i), s0 = steps[i], s = { ...s0, goal: (MODE2D && s0.goal2d) || s0.goal, todo: (MODE2D && s0.todo2d) || s0.todo };
    const done = M ? manXong(D.rows, M, D.mix?.tl?.[M.sid]) : isDone(i), open = done || D.reveal[i];
    host.classList.add('hg-card', 'sb-card');
    put(host, ph('Bước này', `Bước ${i + 1}/${steps.length} · Câu hỏi → Làm thử → Kết luận`),
      h('div', { class: 'lk-step-head' }, h('span', { class: 'lk-num', text: String(i + 1) }), h('span', { class: 'lk-short', text: s.short })),
      h('h2', { class: 'lk-q', text: s.q }),
      !open && s.bridge && h('p', { class: 'lk-ctx lk-bridge', text: s.bridge }),
      !done && h('div', { class: 'lk-task' }, h('b', {}, 'Việc bước này', h('span', { class: 'lk-status', text: 'Chưa làm' })), h('p', { text: s.goal })));
    if (open) put(host, h('div', { class: 'lk-concl' }, h('b', { class: 'hg-concl-head' }, 'Kết luận', done && h('span', { class: 'lk-status is-done', text: 'Đã làm' })), h('p', { text: conclusion(i) })));
    const b = DECL.benches.find((x) => x.id === BID(i));
    put(host,
      h('details', { class: 'hg-more' }, h('summary', { text: 'Xem thêm: trên sa bàn có gì, làm thế nào' }), h('p', { class: 'lk-ctx', text: b.text }), h('p', { class: 'lk-ctx', text: s.todo }), TIEN_HANH(i) && h('p', { class: 'lk-ctx', text: SAFETY }), i === 3 && h('p', { class: 'lk-ctx', text: SUMMARY })),
      h('div', { class: 'lk-cardfoot' },
        !open && h('button', { class: 'lk-btn is-pri', type: 'button', onclick: () => { D.reveal[i] = true; shell.save(); shell.refresh(); } }, 'Hiện kết luận'),
        h('button', { class: 'lk-btn', type: 'button', onclick: () => resetStep(i) }, 'Đặt lại bước này')));
    requestAnimationFrame(syncInsets);
  }
  let eqKey = '';
  function showEq(live, cfg, result, p = 0) {
    const b = DECL.benches.find((x) => x.id === BID(S.step));
    // Những lượt không khử được hiện kết quả của chính lượt đó, kể cả sau khi khí đã ngừng chạy.
    if (!cfg) {
      const d = lab.benches.locao.data;
      if (d.live) return showEq(d.live,d.live.c,d.live.r,d.prog);
      const r = kqOf(lastRow());
      result = r || (S.step === 3 && D.lc.chay > 0 ? nung({ oxit: 'Fe2O3', khu: 'CO' }) : null);
      cfg = r ? { oxit: r.oxit, khu: r.khu } : curSet();
    }
    let headline = b.eq, detail = b.cond, phase = '';
    if (live) {
      const i = mocLo(p), story = chuTrinhOxygen(cfg,result);
      headline = [story.first, story.transfer, story.final][i];
      phase = ['Dòng đi ngược chiều', 'Khí gặp oxide', 'Tách sản phẩm'][i];
      detail = i === 2 ? result.pt || 'Oxide không bị khử' : '';
    } else if (result) {
      phase = 'Kết quả lượt';
      headline = chuTrinhOxygen(cfg,result).final;
      detail = result.pt || 'Oxide không bị khử';
    }
    if (result?.xi && coGangLong(cfg,result) && detail) detail += ' · Xỉ nổi trên gang.';
    const key = phase + '|' + headline + '|' + detail;
    if (eqKey === key) return;
    eqKey = key;
    eqCard.hidden = false;
    eqCard.classList.toggle('nl-flow', !!phase);
    eqCard.replaceChildren(h('small', {}, h('i', { style: `background:${b.color}` }), phase || (MODE2D ? b.name.replace('Sa bàn','Sơ đồ') : b.name)),
      h('b', { text: headline }), detail && h('em', { text: detail }));
  }

  // Vào một bước: đặt lại bàn theo màn (biến giữ nguyên + lượt đầu chưa xong)
  function setBench(i) {
    const M = manBuoc(i);
    S.replaying = true;
    lab.setup('locao', { step: i, manHienTai: activeMan, mixView: !!shell.uxMix });
    const d = lab.benches.locao.data;
    if (M) { d.oxit = 'oxit' in M.giu ? M.giu.oxit : 'Fe2O3'; d.khu = 'khu' in M.giu ? M.giu.khu : 'none'; d.cut = !!D.moLo; setGoal(); } /* Tiến hành: biến giữ nguyên đặt sẵn, biến khảo sát để học sinh tự chọn; lò đóng tới khi học sinh mở (đã mở ở màn trước thì giữ) */
    else { d.oxit = 'Fe2O3'; d.khu = 'CO'; d.cut = false; d.chay = i === 3 ? D.lc.chay : 0; d.chon = i === 3 ? D.lc.chon : null; lab.benches.locao.opts.goal = null; }
    const b = lab.benches.locao; if (b.d.chem) b.d.chem.show(b);
    S.seen = d.n || 0; S.replaying = false;
    sync3D();
  }

  return {
    lab, state: S,
    enter(i) {
      const bid = BID(i); Object.values(lab.benches).forEach((b) => b.seq && b.seq.flush());
      S.step = i; refreshCharts(); S.ui = null; toastT = 0; toastEl.hidden = true;
      Object.entries(ALL).forEach(([b, ids]) => ids.forEach((sid) => lab.enable(b, sid, b === bid && ON[i].includes(sid))));
      lab.setHands(i !== 0, 'Bước 1 chỉ xem sa bàn. Sang bước sau để tự tay làm.');
      setBench(i);
      lab.setActive(bid); applyNames(); showEq(); syncInsets();
      if (!MODE2D) { const f = FRAME[i]; lab.frame(bid, f ? f[0] : null, f ? f[1] : null); }
      lab.view(bid);
      if (dungCanhNgoai && !canhNgoai) toast('Bối cảnh ngoài trời tải lỗi. Đang hiển thị cảnh dựng bằng mã.', 12);
      if (HONG_2D) toast('Ảnh sơ đồ 2D tải lỗi. Đang hiển thị bản ghép ảnh cũ.', 12);
      else if (dungBlender && !voBlender) toast('Thân lò Blender tải lỗi. Đang hiển thị thân lò dựng bằng mã.', 12);
      else if (TIEN_HANH(i) && !D.rows.some((r) => r.step === i)) toast(SAFETY, 8);
    },
    renderCard, renderPanel, isDone,
    mix: {
      outlineExtra: () => oxygenBox.panel,
      chart(el){chartHosts.add(el);drawOutcomes(el,D.rows,S.step,kqOf);},
      bid: () => BID(S.step), bindScene: (read) => { S.manHienTai = read; }, reset: (i) => resetStep(i),
      knob: { get: (k) => curSet()[k], set: (k, v) => {
        const d = lab.benches.locao.data; if (!TIEN_HANH(S.step)) return;
        if (k === 'khu') { if (v === 'none') { if (d.khu !== 'none') lab.act('locao', 'van_' + d.khu); } else if (d.khu !== v) lab.act('locao', 'van_' + v); }
        if (k === 'oxit' && d.oxit !== v) lab.act('locao', 'nap_' + v);
      }, range: () => null, rows: () => D.rows, view: () => lastRow(), cur: () => curSet(), same: (x) => sameRow(x) },
      cols: {
        khu: ['Chất khử', (r) => TEN_KHU[r.khu]], oxit: ['Oxide nạp', (r) => OXIT[r.oxit].ten], day: ['Đáy lò', (r) => kqOf(r).day],
        khi: ['Khí ra ở đỉnh lò', (r) => kqOf(r).khiDinh], sp: ['Chất rắn', (r) => r.sp],
      },
    },
  };
}
