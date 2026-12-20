// Khuôn K2 · ôn tập đạt mục tiêu trên bàn của bài gốc (DEFINE_ON_TAP mục 2g, chủ 19/12 "Duyệt, làm 12-56").
// Lấy NGUYÊN khai báo bàn (lab.benches) + hàm số của bài chính đã nghiệm thu; bài ôn tập chỉ khai nhiệm vụ trong de.js:
// bàn nào, đích nào (hàm mục tiêu của bài gốc), ô đoán trước khi làm (OT3), cách ghi một dòng kết quả.
// Khung điều khiển chép theo lesson.js của bài bàn (12-01): phòng nhiều bàn, procList, bảng kết quả, MIX năm phần.
// Lộ trình: bước 0 xem phòng · mỗi nhiệm vụ một bước Luyện (Tiến hành) · mỗi nhiệm vụ một bước Sát hạch (Vận dụng, đích mới).
import { h } from '../../shell/shell.js';
import { procList, bindSafeArea, vcard, benchCard, tuckHandles, zoomBox } from '../../shell/labui.js';
import { createLab } from '../labset.js';

const flat = new URLSearchParams(location.search).get('mode') === '2d';
const { createLab2d } = flat ? await import('../../flat/labset2d.js') : {};

const TOAST_S = 5.5;
const TOI_DA_DONG = 8;

/* Dựng meta, steps, MIX từ cfg. Bước i của nhiệm vụ k: luyện = 1 + k, sát hạch = 1 + N + k. */
export function baiK2(cfg) {
  const N = cfg.nv.length;
  const meta = {
    id: cfg.id, title: cfg.title, grade: cfg.grade, layout: 'full', book: cfg.book,
    mainQuestion: cfg.question, disclaimer: cfg.disclaimer || '', chain: cfg.chain || [], tu: cfg.tu || [],
  };
  const steps = [
    { short: 'Xem cả phòng', bench: null, q: cfg.dat.q, todo: 'Kéo để xoay nhìn quanh phòng, hoặc chạm vào một bàn để tới gần.' },
    ...cfg.nv.map((v, k) => ({ short: v.short, bench: v.bench, nv: k, thi: false, q: v.q, todo: v.todo })),
    ...cfg.nv.map((v, k) => ({ short: 'Sát hạch · ' + v.short, bench: v.bench, nv: k, thi: true, q: v.qThi, todo: v.todo })),
  ];
  const COT = (k) => [...Object.keys(cfg.nv[k].cot), 'doanTxt', 'khopTxt', 'ketQua']; /* cột đầu là việc đã làm trên bàn */
  const MIX = {
    parts: [
      { name: 'Đặt vấn đề', sub: cfg.dat.sub, scenes: [{ n: 'Khám phá phòng thí nghiệm', steps: [0] }] },
      {
        name: 'Tiến hành thí nghiệm', sub: cfg.tienHanh.sub, kind: 'rieng', chot: 'doc',
        scenes: cfg.nv.map((v, k) => ({ n: v.ten, sub: v.sub, steps: [1 + k], cot: COT(k) })),
        sum: cfg.tienHanh.sum,
      },
      { name: 'Giải thích', sub: cfg.giai.sub, scenes: [{ n: cfg.giai.n, id: 'vi-sao', giai: cfg.giai.giai }], sum: cfg.giai.sum },
      {
        name: 'Vận dụng', sub: cfg.vanDung.sub,
        scenes: cfg.nv.map((v, k) => ({ n: 'Sát hạch · ' + v.short, sub: v.subThi, steps: [1 + N + k], cot: COT(k) })),
        sum: cfg.vanDung.sum,
      },
    ],
    tu: meta.tu,
    tongKet: cfg.tongKet,
  };
  return { meta, steps, MIX, createLesson: (shell) => mount(shell, cfg, steps) };
}

function mount(shell, cfg, steps) {
  if (!document.getElementById('k2-css')) document.head.append(h('link', { id: 'k2-css', rel: 'stylesheet', href: './src/kit/on_tap/k2.css' }));
  const N = cfg.nv.length;
  const DECL = cfg.lab;
  const lab = (flat ? createLab2d : createLab)(shell.els.stage, DECL);
  const stage = lab.stage;
  import('../../kiem/kiem_bo_cuc.js').then((m) => m.ganKiemBoCuc(lab));
  shell.els.stage.closest('.lk').classList.add('is-v3');
  const BENCH = Object.fromEntries(DECL.benches.map((b) => [b.id, b]));
  const TOUR = DECL.benches.map((b) => b.id);

  const D = shell.state.data;
  D.done = D.done || {};
  D.rows = D.rows || {};
  D.picks = D.picks || [];
  D.doan = D.doan || {}; /* bước → giá trị đã đoán cho đề đang làm */
  D.seed = D.seed || {}; /* bước → seed đề đang làm */
  D.dat = D.dat || {};
  D.vd = D.vd || null; /* câu tính ở bước Sát hạch cuối */
  steps.forEach((s, i) => {
    if (!s.bench) return;
    if (!Number.isInteger(D.seed[i]) || D.seed[i] < 1) {
      const v = cfg.nv[s.nv];
      D.seed[i] = s.thi ? v.seedMoi(D.seed[1 + s.nv] || v.seedPhien(), null) : v.seedPhien();
    }
  });
  shell.save();
  shell.state.step = 0;

  const S = { step: 0, picks: new Set(D.picks), tour: null, at: {}, thumbs: {}, ui: null, acc: 0, moved: false };
  const rows = (i) => D.rows[i] || (D.rows[i] = []);
  const nvOf = (i) => steps[i] && steps[i].bench ? cfg.nv[steps[i].nv] : null;
  const luyenXong = () => cfg.nv.every((_, k) => !!D.done[1 + k]);

  function makeThumbs() {
    if (S.step !== 0 || shown || cam0) return;
    const ins = syncInsets.insets();
    TOUR.forEach((id) => { S.thumbs[id] = lab.snapshot(id, ins); });
    lab.view('all', true);
    shell.rerenderPanel();
  }
  setTimeout(makeThumbs, 1500);
  setTimeout(makeThumbs, 4500);

  const eqCard = h('div', { class: 'lk-eqcard is-bottom', hidden: true });
  const toastEl = h('div', { class: 'lk-toast', hidden: true, role: 'status' });
  const resetBtn = h('button', { class: 'lk-btn lk-reset', type: 'button', hidden: true, onclick: () => stage.resetView() }, '⟲ Về góc chuẩn');
  shell.els.stage.append(eqCard, toastEl, resetBtn);

  let cam0 = null;
  let toastT = 0;
  stage.setMoveHandler((moved) => { cam0 = moved ? stage.camera.position.clone() : null; resetBtn.hidden = true; });
  stage.onFrame((dt) => { lab.update(dt); tick(dt); });
  const toast = (text, sec = TOAST_S) => { if (!text) return; toastEl.textContent = text; toastEl.hidden = false; toastT = sec; };

  const syncInsets = bindSafeArea(shell, stage, () => (eqCard.hidden ? 0 : eqCard.offsetHeight));
  tuckHandles(shell, () => requestAnimationFrame(() => syncInsets()));
  zoomBox(lab, shell.els.stage);

  let shown = null;
  function showEq(id) {
    const b = id && BENCH[id];
    eqCard.hidden = !b;
    if (!b) return;
    const B = lab.benches[id];
    const v = cfg.nv.find((x) => x.bench === id);
    const i = S.step;
    const lo = i > 0 && steps[i].bench === id && !!D.dat[i]; /* phương trình là đáp án: chỉ hiện khi đã đạt đích của bước này */
    const eq = v && lo ? v.eq(B) : '';
    const cond = typeof b.cond === 'function' ? b.cond(B) : b.cond;
    eqCard.replaceChildren(...[
      h('small', {}, h('i', { style: `background:${b.color}` }), b.name),
      eq && h('b', { text: eq }),
      cond && h('em', { text: cond }),
    ].filter(Boolean));
  }

  function focus(id) {
    shown = id || null;
    lab.setActive(shown);
    showEq(shown);
    syncInsets();
    lab.view(shown || 'all');
  }

  function pick(id) {
    if (S.step !== 0 || !BENCH[id]) return;
    S.picks.add(id);
    D.picks = [...S.picks];
    shell.save();
    S.tour = id;
    focus(id);
    check();
    shell.refresh();
    shell.rerenderPanel();
  }

  /* Khoá tay khi chưa đoán (OT3): chạm món hay bấm nút đều hiện lời nhắc. */
  function syncHands() {
    const i = S.step;
    if (i === 0) return lab.setHands(false, 'Bước 1 chỉ xem phòng. Sang bước của nhiệm vụ để tự tay làm.');
    const daDoan = D.doan[i] != null;
    lab.setHands(daDoan, 'Chọn ý em đoán ở thẻ "Bước này" trước, rồi mới làm trên bàn.');
  }

  function ghiDong(i, row) {
    if (!row) return;
    const v = nvOf(i);
    const doan = D.doan[i];
    const kh = v.khop(doan, row, D.seed[i]);
    const opt = v.doan.luaChon(D.seed[i]).find((o) => o.v === doan);
    const full = { ...row, seed: D.seed[i], at: Date.now(), doanTxt: opt ? opt.label : '—', khopTxt: kh ? 'Khớp' : 'Lệch', ketQua: row.dat ? 'Đạt' : 'Chưa đạt' };
    const list = rows(i);
    const idx = list.findIndex((r) => r.key === full.key);
    if (idx >= 0) list[idx] = full;
    else list.push(full);
    if (list.length > TOI_DA_DONG) list.shift();
    if (row.dat) D.dat[i] = true;
    shell.save();
    toast(v.loi(full, kh, steps[i].thi, D.seed[i]));
    syncTable();
    check();
    showEq(steps[i].bench);
    syncInsets();
    shell.refresh();
    shell.rerenderPanel();
  }

  lab.on('pick', pick);
  lab.on('say', (t) => toast(t, 4.5));
  lab.on('mark', (_bid, m) => { if (m.say) toast(m.say); });

  /* Làm lại (rửa bàn) = đề mới theo hàm seed của bài gốc; đoán lại từ đầu. */
  lab.on('rinse', (bid) => {
    const i = S.step;
    if (!steps[i] || steps[i].bench !== bid) return;
    const v = nvOf(i);
    const B = lab.benches[bid];
    D.seed[i] = v.seedMoi(D.seed[i], B);
    D.doan[i] = null;
    D.dat[i] = false;
    v.datSeed(B, D.seed[i]);
    shell.save();
    syncHands();
    showEq(bid);
    syncInsets();
    syncTable();
    shell.refresh();
    shell.rerenderPanel();
  });

  /* Kết quả: bàn báo qua 'done' (hết cửa sổ chạy) hoặc 'act' (một việc cụ thể như cân sau). */
  lab.on('done', (bid) => {
    const i = S.step, v = nvOf(i);
    if (!v || steps[i].bench !== bid || v.xong.su !== 'done') return;
    ghiDong(i, v.dong(lab.benches[bid], D.seed[i]));
  });
  lab.on('act', (bid, sid) => {
    const i = S.step, v = nvOf(i);
    if (!v || steps[i].bench !== bid || v.xong.su !== 'act' || v.xong.sid !== sid) return;
    ghiDong(i, v.dong(lab.benches[bid], D.seed[i]));
  });
  lab.on('change', (bid) => {
    if (shown === bid) showEq(bid);
    if (S.ui && S.ui.bench === bid) syncProc();
  });

  const isDone = (i) => (i === 0 ? S.moved || S.picks.size > 0 : !!D.dat[i]);
  function check() {
    const i = S.step;
    if (D.done[i] || !isDone(i)) return;
    D.done[i] = true;
    shell.save();
    shell.refresh();
  }

  function tick(dt) {
    if (toastT > 0) { toastT -= dt; if (toastT <= 0) toastEl.hidden = true; }
    if (cam0 && resetBtn.hidden && stage.camera.position.distanceTo(cam0) > 0.08) {
      resetBtn.hidden = false;
      if (S.step === 0) { S.moved = true; check(); }
    }
    S.acc += dt;
    if (S.acc >= 0.1) { S.acc = 0; syncRead(); }
  }

  function readout(i) {
    if (i === 0) {
      return {
        label: 'Phòng lab hôm nay có', big: String(TOUR.length), unit: 'bàn nhiệm vụ',
        cells: [['Tiến hành', `${N} nhiệm vụ luyện`], ['Vận dụng', `${N} nhiệm vụ đích mới`], ['Đã xem', `${TOUR.filter((id) => S.picks.has(id)).length}/${TOUR.length}`]],
      };
    }
    const b = steps[i].bench;
    const r = BENCH[b].chem.read(lab.benches[b]);
    /* Sát hạch: giữ ô đọc của bài gốc, bỏ ô có thể lộ cách làm */
    return r;
  }
  function syncRead() {
    const ui = S.ui;
    if (!ui) return;
    const r = readout(S.step);
    ui.label.textContent = r.label;
    ui.big.textContent = r.big;
    ui.unit.textContent = r.unit;
    r.cells.forEach((c, n) => ui.cells[n] && ui.cells[n].set(c[0], c[1]));
  }

  const put = (host, ...kids) => host.append(...kids.flat(3).filter(Boolean));
  const ph = (title, hint) => h('div', { class: 'lk-ph' }, h('b', { text: title }), h('span', { text: hint }));

  function syncProc() {
    const ui = S.ui;
    if (ui && ui.proc) { ui.proc.replaceChildren(); put(ui.proc, procList(lab, ui.bench)); }
  }
  function bang(i) {
    const list = rows(i);
    if (!list.length) return h('p', { class: 'lk-msg', text: 'Chưa có lượt nào. Đoán trước, làm đủ các việc trên bàn để ghi vào bảng.' });
    const v = nvOf(i);
    const keys = [...Object.keys(v.cot), 'doanTxt', 'khopTxt', 'ketQua'];
    const ten = { doanTxt: 'Em đoán', khopTxt: 'Đoán', ketQua: 'Kết quả', ...v.cot };
    return h('table', { class: 'lk-table' },
      h('thead', {}, h('tr', {}, keys.map((k) => h('th', { text: ten[k] })))),
      h('tbody', {}, list.map((r) => h('tr', {}, keys.map((k) => h('td', { text: r[k] == null ? '—' : String(r[k]) }))))));
  }
  function syncTable() {
    const ui = S.ui;
    if (ui && ui.table) ui.table.replaceChildren(bang(S.step));
  }

  function renderPanel(i, host) {
    const b = steps[i].bench;
    const real = !!b;
    const cells = [0, 1, 2].map(() => vcard());
    const label = h('span'), big = h('b'), unit = h('em');
    const proc = real && h('div', { class: 'hg-compact' });
    const table = real && h('div');
    put(host,
      ph('Bảng điều khiển', real ? 'Tay làm trên bàn, hoặc bấm nút cùng số' : 'Chạm một bàn để tới gần'),
      h('div', { class: 'lk-read' }, label, h('div', {}, big, unit)),
      h('div', { class: 'lk-vcards' }, cells.map((c) => c.el)),
      i === 0 && h('ul', { class: 'lk-blist' }, TOUR.map((id) => benchCard({
        name: BENCH[id].name, color: BENCH[id].color, done: S.picks.has(id), on: S.tour === id, thumb: S.thumbs[id],
        onPick: () => pick(id), text: BENCH[id].text,
      }))),
      real && [h('h3', { class: 'lk-sub', text: 'Việc của bàn này' }), proc, h('div', { class: 'lk-box' }, h('h3', { text: 'Bảng kết quả' }), table)],
    );
    S.ui = { label, big, unit, cells, bench: real ? b : null, proc, table };
    syncRead();
    syncProc();
    syncTable();
  }

  /* Thẻ "Bước này": câu hỏi · đích · ô đoán (khoá tay tới khi chọn) · kết luận khi đạt. */
  function renderCard(i, host) {
    const s = steps[i];
    const v = nvOf(i);
    const done = !!D.done[i];
    put(host,
      ph('Bước này', `Bước ${i + 1}/${steps.length} · Đoán trước → Làm trên bàn → So khớp`),
      h('div', { class: 'lk-step-head' }, h('span', { class: 'lk-num', text: String(i + 1) }), h('span', { class: 'lk-short', text: s.short })),
      h('h2', { class: 'lk-q', text: s.q }),
    );
    if (i === 0) {
      put(host, S.tour && where(S.tour), h('div', { class: 'lk-task' },
        h('b', {}, 'Làm thử', h('span', { class: 'lk-status' + (done ? ' is-done' : ''), text: done ? 'Đã xem' : 'Chưa xem' })),
        h('p', { text: flat ? 'Chạm vào ô một bàn để xem dụng cụ trên bàn đó.' : s.todo })));
      if (S.tour) put(host, h('div', { class: 'lk-cardfoot' }, h('button', { class: 'lk-btn', type: 'button', onclick: () => { S.tour = null; focus(null); shell.refresh(); shell.rerenderPanel(); } }, '‹ Về toàn cảnh')));
      requestAnimationFrame(syncInsets);
      return;
    }
    const B = lab.benches[s.bench];
    const seed = D.seed[i];
    const doan = D.doan[i];
    const opts = v.doan.luaChon(seed);
    put(host,
      where(s.bench),
      h('div', { class: 'k2-dich' }, h('b', { text: s.thi ? 'Đích Sát hạch' : 'Đích nhiệm vụ' }), h('p', { text: v.dich(seed) })),
      h('div', { class: 'lk-task k2-doan' },
        h('b', {}, 'Em đoán trước', h('span', { class: 'lk-status' + (doan != null ? ' is-done' : ''), text: doan != null ? 'Đã đoán' : 'Chưa đoán' })),
        h('p', { text: v.doan.hoi(seed) }),
        h('div', { class: 'lk-seg k2-chon', role: 'radiogroup', 'aria-label': v.doan.hoi(seed) }, opts.map((o) => h('button', {
          type: 'button', role: 'radio', 'aria-checked': String(doan === o.v), class: doan === o.v ? 'is-on' : '',
          disabled: rows(i).some((r) => r.seed === seed) || (B && B.data && B.data.khoa) || null, /* đã chạy đề này thì không đổi lời đoán */
          onclick: () => { D.doan[i] = o.v; shell.save(); syncHands(); shell.refresh(); shell.rerenderPanel(); },
        }, o.label)))),
      h('div', { class: 'lk-task' },
        h('b', {}, 'Làm trên bàn', h('span', { class: 'lk-status' + (done ? ' is-done' : ''), text: done ? 'Đạt đích' : 'Chưa đạt' })),
        h('p', { text: s.todo })),
    );
    const last = rows(i).filter((r) => r.seed === seed).slice(-1)[0]; /* chỉ lượt của đề đang làm */
    if (last) put(host, h('div', { class: 'k2-so ' + (last.dat ? 'is-ok' : 'is-miss') }, h('b', { text: v.loi(last, last.khopTxt === 'Khớp', s.thi, seed) })));
    if (done && (!s.thi || D.dat[i])) {
      const [main, points] = v.ketLuan(seed, last);
      put(host, h('div', { class: 'lk-concl' }, h('b', { text: 'Kết luận' }), h('p', { text: main })), h('ul', { class: 'lk-ideas' }, points.map((t) => h('li', { text: t }))));
    }
    if (s.thi && i === steps.length - 1 && cfg.vanDung.cau) put(host, cauTinh(cfg.vanDung.cau));
    put(host, h('div', { class: 'lk-cardfoot' },
      h('button', { class: 'lk-btn', type: 'button', onclick: () => resetStep(i) }, 'Đặt lại bước này'),
      done && !shell.uxMix && i < steps.length - 1 && h('button', { class: 'lk-btn', type: 'button', onclick: () => shell.go(i + 1) }, `Sang bước ${i + 2} ›`)));
    requestAnimationFrame(syncInsets);
  }

  /* Câu tính vận dụng (đề CSV), đáp án tính từ hàm/hằng của bài gốc trong de.js. */
  function cauTinh(c) {
    const chon = D.vd;
    const opts = c.luaChon();
    return h('div', { class: 'lk-task k2-cau' },
      h('b', {}, 'Câu tính', h('span', { class: 'lk-status' + (chon != null ? ' is-done' : ''), text: chon != null ? 'Đã trả lời' : 'Chưa trả lời' })),
      h('p', { text: c.hoi }),
      h('div', { class: 'lk-seg k2-chon', role: 'radiogroup', 'aria-label': c.hoi }, opts.map((o) => h('button', {
        type: 'button', role: 'radio', 'aria-checked': String(chon === o.v), class: chon === o.v ? 'is-on' : '',
        onclick: () => { D.vd = o.v; shell.save(); shell.refresh(); shell.rerenderPanel(); },
      }, o.label))),
      chon != null && h('p', { class: 'k2-so ' + (chon === c.dung() ? 'is-ok' : 'is-miss'), text: (chon === c.dung() ? 'Đúng. ' : 'Chưa đúng. ') + c.giai() }));
  }

  const where = (id) => {
    const b = BENCH[id];
    return h('p', { class: 'lk-where' }, h('i', { class: 'lk-dot', style: `background:${b.color}` }), h('span', {}, h('b', { text: b.name + '. ' }), b.text, b.note ? ' ' + b.note : ''));
  };

  function setBench(i, force) {
    const b = steps[i].bench;
    if (!b) return;
    if (!force && S.at[b] === i) return;
    S.at[b] = i;
    const v = nvOf(i);
    v.datSeed(lab.benches[b], D.seed[i]);
    lab.reset(b);
  }

  function resetStep(i) {
    D.done[i] = false;
    D.rows[i] = [];
    D.dat[i] = false;
    if (i === 0) { S.picks.clear(); D.picks = []; S.moved = false; S.tour = null; focus(null); }
    else {
      const v = nvOf(i);
      D.seed[i] = v.seedMoi(D.seed[i], lab.benches[steps[i].bench]);
      D.doan[i] = null;
      if (i === steps.length - 1) D.vd = null;
    }
    setBench(i, true);
    syncHands();
    if (steps[i].bench) showEq(steps[i].bench);
    shell.save();
    shell.refresh();
    shell.rerenderPanel();
    toast('Đã đặt lại bước: đề mới, bàn về trạng thái đầu.');
  }

  function curKey(i) {
    const s = steps[i];
    const B = s && s.bench && lab.benches[s.bench];
    return B ? nvOf(i).key(B, D.seed[i]) : '';
  }

  const colsAll = {
    doanTxt: ['Em đoán', (r) => r.doanTxt],
    khopTxt: ['Đoán', (r) => r.khopTxt],
    ketQua: ['Kết quả', (r) => r.ketQua],
  };
  cfg.nv.forEach((v) => { Object.entries(v.cot).forEach(([k, t]) => { colsAll[k] = [t, (r) => r[k]]; }); });

  return {
    lab,
    state: S,
    mix: {
      bid: () => steps[S.step].bench,
      reset: resetStep,
      compareRows: (list) => list.slice(-3),
      knob: {
        rows: () => Object.entries(D.rows).flatMap(([st, list]) => list.map((r) => ({ ...r, step: Number(st), id: st + '/' + r.key }))),
        same: (r) => r.step === S.step && r.key === curKey(S.step),
      },
      cols: colsAll,
      nextAction(i) {
        if (i === 0) return { label: 'Quan sát ' + BENCH[TOUR[0]].name, act: () => pick(TOUR[0]) };
        const bid = steps[i].bench;
        const B = lab.benches[bid];
        const P = lab.proc(bid);
        if (!B || !P || P.busy || (P.run && !P.run.done)) return null;
        if (B.data && B.data.examSai) return { label: 'Làm lại với đề mới', act: () => lab.rinse(bid) };
        return null;
      },
    },
    enter(i) {
      S.step = i;
      S.ui = null;
      toastT = 0;
      toastEl.hidden = true;
      setBench(i);
      syncHands();
      focus(i === 0 ? S.tour : steps[i].bench);
      if (i === 0 && !Object.keys(S.thumbs).length) setTimeout(makeThumbs, 400);
    },
    canEnter(i) {
      return !steps[i].thi || luyenXong();
    },
    renderCard,
    renderPanel,
    isDone(i) { return !!D.done[i]; },
  };
}
