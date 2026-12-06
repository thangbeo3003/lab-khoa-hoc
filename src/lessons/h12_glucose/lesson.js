/* Bài CHEM12-12 · Glucose: hai phép thử, ba loại đường (Hoá 12 · Chương 2 · Bài 4).
   Nối 4 bước của giáo án với bộ máy 2D/3D dùng chung và khung MIX 5 vùng. */

import { h } from '../../shell/shell.js';
import { procList, bindSafeArea, vcard, benchCard, tuckHandles, zoomBox } from '../../shell/labui.js';
import { createLab } from '../../kit/labset.js';
import {
  meta, steps, MIX, lab as DECL, VIEC_TOLLENS,
  LUONG, DUONG, DS_DUONG, seedPhien,
} from './giao_an.js';

export { meta, steps, MIX };

const flat = new URLSearchParams(location.search).get('mode') === '2d';
const { createLab2d } = flat ? await import('../../flat/labset2d.js') : {};

const BENCH = Object.fromEntries(DECL.benches.map((b) => [b.id, b]));
const TOUR = DECL.benches.map((b) => b.id);

/* Bảng kết quả linh hoạt 3 hoặc 4 cột theo cols của từng bàn */
function bangKetQua(list, cols) {
  if (!list.length) return h('p', { class: 'lk-msg', text: 'Chưa có ống nào hoàn thành. Làm từng bước trên bàn để ghi hiện tượng.' });
  const keys = cols.length === 4 ? ['ong', 'duong', 'hienTuong', 'khiDun'] : ['ong', 'duong', 'hienTuong'];
  return h('table', { class: 'lk-table' },
    h('thead', {}, h('tr', {}, cols.map((c) => h('th', { text: c })))),
    h('tbody', {}, list.map((r) => h('tr', {}, keys.map((k) => h('td', { text: r[k] || '–' }))))));
}

export function createLesson(shell) {
  if (/[?&]room=tron(?![\w])/.test(location.search)) delete (DECL.mode3d || DECL).room;
  { const k = /[?&]kinh=([a-e])(?![\w])/.exec(location.search), g = k ? k[1] : 'e'; if (g !== 'a') DECL.glass = g; }

  const lab = (flat ? createLab2d : createLab)(shell.els.stage, DECL);
  const stage = lab.stage;
  import('../../kiem/kiem_bo_cuc.js').then((m) => m.ganKiemBoCuc(lab));
  shell.els.stage.closest('.lk').classList.add('is-v3');

  const D = shell.state.data;
  D.done = D.done || {};
  D.reveal = D.reveal || {};
  D.picks = D.picks || [];
  D.rows = D.rows || {};
  if (!D.seed) {
    D.seed = seedPhien();
    shell.save();
  }
  D.examOk = !!D.examOk;
  D.lastTollens = D.lastTollens || null;

  const S = {
    step: 0,
    picks: new Set(D.picks),
    tour: null,
    tags: true,
    at: {},
    seen: { cuoh: 0, tollens: 0 },
    thumbs: {},
    ui: null,
    acc: 0,
    moved: false,
    replaying: false,
  };

  const rows = (i) => D.rows[i] || (D.rows[i] = []);
  const duongDaThu = (i) => new Set(rows(i).map((r) => r.duongKey).filter(Boolean));
  const step3Done = () => !!D.done[2] || duongDaThu(2).size >= DS_DUONG.length;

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
  stage.setMoveHandler((moved) => {
    cam0 = moved ? stage.camera.position.clone() : null;
    resetBtn.hidden = true;
  });
  stage.onFrame((dt) => { lab.update(dt); tick(dt); });

  let toastT = 0;
  const toast = (text, sec = 5.5) => {
    if (S.replaying || !text) return;
    toastEl.textContent = text;
    toastEl.hidden = false;
    toastT = sec;
  };

  const tagBtn = h('button', {
    class: 'lk-btn lk-act is-on',
    type: 'button',
    'aria-pressed': 'true',
    onclick: () => {
      S.tags = !S.tags;
      tagBtn.classList.toggle('is-on', S.tags);
      tagBtn.setAttribute('aria-pressed', String(S.tags));
      lab.setNames(S.tags, false);
    },
  }, 'Tên dụng cụ');
  shell.els.actions.append(tagBtn);

  const syncInsets = bindSafeArea(shell, stage, () => (eqCard.hidden ? 0 : eqCard.offsetHeight));
  tuckHandles(shell, () => requestAnimationFrame(() => syncInsets()));
  zoomBox(lab, shell.els.stage); /* 04/12: 2D cũng phóng to, dời khung được (LOGIC_FINAL 5.20) nên thanh − % + hiện ở cả hai mode */

  let shown = null;
  function showEq(id) {
    const b = id && BENCH[id];
    eqCard.hidden = !b;
    if (!b) return;
    const cond = typeof b.cond === 'function' ? b.cond(lab.benches[id]) : b.cond;
    eqCard.replaceChildren(
      h('small', {}, h('i', { style: `background:${b.color}` }), b.name),
      h('b', { text: b.eq }),
      cond && h('em', { text: cond }),
    );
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

  lab.on('pick', pick);
  lab.on('say', (t) => toast(t, 6.5));
  lab.on('mark', (_bid, m) => { if (m.say) toast(m.say, 6); });

  /* Làm lại ở bước 4 Sát hạch: tăng seed để xao(seed) đổi vị trí hai lọ X, Y */
  lab.on('rinse', (bid) => {
    if (S.replaying) return;
    if (bid === 'tollens' && S.step === 3) {
      const B = lab.benches.tollens;
      D.seed = (D.seed || seedPhien()) + 1;
      D.examOk = false;
      D.done[3] = false;
      D.reveal[3] = false;
      D.rows[3] = [];
      B.opts.seed = D.seed;
      if (B.data) {
        B.data.examOk = false;
        B.data.examSai = false;
        B.data.gan = {};
      }
      shell.save();
      syncTable();
      shell.refresh();
    }
  });

  function flushEvents(bid) {
    const B = lab.benches[bid];
    const evs = (B.data && B.data.events) || [];
    const fresh = evs.filter((e) => e.n > (S.seen[bid] || 0));
    if (!fresh.length) return;
    S.seen[bid] = fresh[fresh.length - 1].n;
    if (S.replaying || steps[S.step].bench !== bid) return;

    const list = rows(S.step);
    fresh.forEach((ev) => {
      const row = { ...ev, at: Date.now() };
      const idx = list.findIndex((r) => r.key === row.key);
      if (idx >= 0) list[idx] = row;
      else list.push(row);
    });

    if (bid === 'tollens' && S.step === 2) {
      const doneSteps = ['tG_3', 'tF_3', 'tS_3'].filter((k) => B.st[k]).map((k) => [k]);
      if (doneSteps.length) D.lastTollens = [['tol3'], ...doneSteps, ['ngam3']];
    }
    if (bid === 'tollens' && S.step === 3 && B.data.examOk) {
      D.examOk = true;
    }

    shell.save();
    syncTable();
    check();
    shell.refresh();
  }

  lab.on('change', (bid) => {
    flushEvents(bid);
    if (shown === bid) showEq(bid);
    if (S.ui && S.ui.bench === bid) syncProc();
    if (bid === 'tollens' && S.step === 3 && !lab.benches.tollens.rinsing && lab.benches.tollens.data.examOk && !D.examOk) {
      D.examOk = true;
      shell.save();
      check();
      shell.refresh();
    }
  });

  const DONE = [
    () => S.moved || S.picks.size > 0,
    () => duongDaThu(1).size >= DS_DUONG.length,
    () => duongDaThu(2).size >= DS_DUONG.length,
    () => !!D.examOk,
  ];

  function check() {
    const i = S.step;
    if (S.replaying || D.done[i] || !DONE[i]()) return;
    D.done[i] = true;
    shell.save();
    shell.refresh();
  }

  function tick(dt) {
    if (toastT > 0) {
      toastT -= dt;
      if (toastT <= 0) toastEl.hidden = true;
    }
    if (cam0 && resetBtn.hidden && stage.camera.position.distanceTo(cam0) > 0.08) {
      resetBtn.hidden = false;
      if (S.step === 0) { S.moved = true; check(); }
    }
    S.acc += dt;
    if (S.acc >= 0.12) {
      S.acc = 0;
      syncRead();
    }
  }

  function readout(i) {
    const b = steps[i].bench;
    if (i === 0) {
      return {
        label: 'Phòng lab hôm nay có',
        big: '2',
        unit: 'bàn thí nghiệm',
        cells: [
          ['Ba đường', `Glucose · ${DUONG.glucose.f}\nFructose · ${DUONG.fructose.f}\nSaccharose · ${DUONG.saccharose.f}`],
          ['Hai phép thử', 'Cu(OH)₂ · Tollens'],
          ['Đã xem', `${TOUR.filter((id) => S.picks.has(id)).length}/${TOUR.length}`],
        ],
      };
    }
    return BENCH[b].chem.read(lab.benches[b]);
  }

  function syncRead() {
    const ui = S.ui;
    if (!ui) return;
    const r = readout(S.step);
    ui.label.textContent = r.label;
    ui.big.textContent = r.big;
    ui.unit.textContent = r.unit;
    r.cells.forEach((c, n) => ui.cells[n].set(c[0], c[1]));
  }

  const put = (host, ...kids) => host.append(...kids.flat(3).filter(Boolean));
  const ph = (title, hint) => h('div', { class: 'lk-ph' }, h('b', { text: title }), h('span', { text: hint }));

  function syncProc() {
    const ui = S.ui;
    if (ui && ui.proc) {
      ui.proc.replaceChildren();
      put(ui.proc, procList(lab, ui.bench));
    }
  }
  function syncTable() {
    const ui = S.ui;
    if (ui && ui.table) ui.table.replaceChildren(bangKetQua(rows(S.step), BENCH[ui.bench].cols));
  }

  function renderPanel(i, host) {
    const b = steps[i].bench;
    const cells = [0, 1, 2].map(() => {
      const c = vcard();
      const vv = c.el.querySelector('.lk-vv');
      if (vv) vv.style.whiteSpace = 'pre-line';
      return c;
    });
    const label = h('span'), big = h('b'), unit = h('em');
    const proc = b && h('div', { class: 'hg-compact' });
    const table = b && h('div');
    put(
      host,
      ph('Bảng điều khiển', b ? 'Tay làm trên bàn, hoặc bấm nút cùng số' : 'Chạm một bàn để tới gần'),
      h('div', { class: 'lk-read' }, label, h('div', {}, big, unit)),
      h('div', { class: 'lk-vcards' }, cells.map((c) => c.el)),
      i === 0 && h('ul', { class: 'lk-blist' }, TOUR.map((id) => benchCard({
        name: BENCH[id].name,
        color: BENCH[id].color,
        done: S.picks.has(id),
        on: S.tour === id,
        thumb: S.thumbs[id],
        onPick: () => pick(id),
        text: typeof BENCH[id].cond === 'function' ? BENCH[id].cond(lab.benches[id]) : BENCH[id].cond,
      }))),
      b && [
        h('h3', { class: 'lk-sub', text: 'Việc của bàn này' }),
        proc,
        h('div', { class: 'lk-box' }, h('h3', { text: 'Bảng kết quả' }), table),
        BENCH[b].note && h('p', { class: 'lk-msg', text: BENCH[b].note }),
      ],
    );
    S.ui = { label, big, unit, cells, bench: b || null, proc, table };
    syncRead();
    syncProc();
    syncTable();
  }

  const where = (id) => {
    const b = BENCH[id];
    return h('p', { class: 'lk-where' },
      h('i', { class: 'lk-dot', style: `background:${b.color}` }),
      h('span', {}, h('b', { text: b.name + '. ' }), b.text, b.note ? ' ' + b.note : ''));
  };

  function conclusion(i) {
    switch (i) {
      case 0:
        return [
          'Phòng có 2 bàn cho hai phép thử kinh điển với carbohydrate: bàn 1 thử với Cu(OH)₂ ở nhiệt độ thường, bàn 2 thử với thuốc thử Tollens khi ngâm nước nóng.',
          [
            'Trong mỗi bàn, ba ống nghiệm có cùng thuốc thử, cùng lượng và cùng nhiệt độ, chỉ khác loại đường.',
            'Cốc thải, vòi nước và bình tia nước cất đặt ở mép phải mỗi bàn để làm lại đúng quy trình.',
          ],
          'chưa nắm được hai phép thử đang đặt ở đâu và so sánh điều gì.',
        ];
      case 1: {
        const list = rows(1);
        const daThu = DS_DUONG.filter((k) => list.some((r) => r.duongKey === k));
        const daDun = list.filter((r) => r.dun);
        const cauDe = 'Cả ba ống chứa glucose, fructose và saccharose đều hoà tan kết tủa Cu(OH)₂ tạo dung dịch xanh lam trong suốt ở nhiệt độ thường. Phép thử này cho thấy cả ba đều có nhiều nhóm –OH kề nhau (tính chất polyalcohol), nhưng không tách riêng được chúng.';
        const main = daThu.length >= DS_DUONG.length
          ? cauDe
          : daThu.length > 0
            ? `Trên bàn mới thử ${daThu.join(' và ')} (${daThu.length > 1 ? 'đều ' : ''}hoà tan Cu(OH)₂ thành dung dịch xanh lam). Khi thử đủ: ${cauDe}`
            : `Trên bàn chưa thử ống đường nào với Cu(OH)₂. Khi thử đủ: ${cauDe}`;
        const yDun = daDun.length
          ? `Khi đun nóng thêm: ống glucose và fructose xuất hiện kết tủa đỏ gạch Cu₂O; ống saccharose vẫn xanh lam (trên bàn đã đun: ${daDun.map((r) => `${r.ong.toLowerCase()} · ${r.duongKey} → ${r.khiDun}`).join('; ')}).`
          : 'Khi đun nóng thêm: ống glucose và fructose xuất hiện kết tủa đỏ gạch Cu₂O; ống saccharose vẫn xanh lam.';
        return [
          main,
          [
            '2C₆H₁₂O₆ + Cu(OH)₂ → (C₆H₁₁O₆)₂Cu + 2H₂O (glucose, fructose).',
            yDun,
          ],
          '',
        ];
      }
      case 2: {
        const list = rows(2);
        const daThu = DS_DUONG.filter((k) => list.some((r) => r.duongKey === k));
        const cauDe = `Khi ngâm trong cốc nước nóng ${LUONG.nhietCoc} °C với thuốc thử Tollens, thành ống chứa glucose và fructose phủ lớp bạc sáng như gương; ống chứa saccharose vẫn trong suốt, không có bạc.`;
        const main = daThu.length >= DS_DUONG.length
          ? cauDe
          : daThu.length > 0
            ? `Trên bàn mới thử ${list.map((r) => `${r.ong.toLowerCase()} (${r.duongKey}: ${r.hienTuong})`).join(', ')}. Khi thử đủ: ${cauDe}`
            : `Trên bàn chưa ngâm ống đường nào với thuốc thử Tollens. ${cauDe}`;
        return [
          main,
          [
            'CH₂OH[CHOH]₄CHO + 2[Ag(NH₃)₂]OH → CH₂OH[CHOH]₄COONH₄ + 2Ag↓ + 3NH₃ + H₂O.',
            'Thuốc thử Tollens tách được saccharose ra khỏi glucose và fructose.',
          ],
          '',
        ];
      }
      default:
        return [
          'Chỉ cần một phép thử với thuốc thử Tollens ngâm nóng: lọ cho lớp bạc sáng trên thành ống là glucose, lọ không tạo bạc là saccharose.',
          [
            'Nếu dùng Cu(OH)₂ ở nhiệt độ thường, cả hai ống đều cho dung dịch xanh lam nên không phân biệt được.',
          ],
          '',
        ];
    }
  }

  function configureTollens(exam) {
    VIEC_TOLLENS.buoc3.forEach((sid) => lab.enable('tollens', sid, !exam));
    VIEC_TOLLENS.buoc4.forEach((sid) => lab.enable('tollens', sid, !!exam));
  }

  function setBench(i, force) {
    const b = steps[i].bench;
    if (!b) return;
    if (!force && S.at[b] === i) return;
    S.at[b] = i;
    if (b === 'cuoh') {
      lab.setup('cuoh', { step: i });
    } else if (b === 'tollens') {
      const exam = i === 3;
      configureTollens(exam);
      lab.setup('tollens', { step: i, exam, seed: D.seed });
    }
  }

  function resetStep(i) {
    D.done[i] = false;
    D.reveal[i] = false;
    D.rows[i] = [];
    if (i === 0) {
      S.picks.clear();
      D.picks = [];
      S.moved = false;
      S.tour = null;
      focus(null);
    }
    if (i === 2) D.lastTollens = null;
    if (i === 3) {
      D.examOk = false;
      D.seed = (D.seed || seedPhien()) + 1;
    }
    setBench(i, true);
    shell.save();
    shell.refresh();
    shell.rerenderPanel();
    toast('Đã đặt lại màn về trạng thái ban đầu.');
  }

  function renderCard(i, host) {
    const s = steps[i];
    const isExam = i === 3;
    const done = !!D.done[i];
    const open = isExam ? done : (done || D.reveal[i]);
    const at = i === 0 ? S.tour : s.bench;
    put(
      host,
      ph('Bước này', `Bước ${i + 1}/${steps.length} · Câu hỏi → Làm thử → Kết luận`),
      h('div', { class: 'lk-step-head' }, h('span', { class: 'lk-num', text: String(i + 1) }), h('span', { class: 'lk-short', text: s.short })),
      h('h2', { class: 'lk-q', text: s.q }),
      at && where(at),
      i === 0 && S.tour && h('div', { class: 'lk-cardfoot' },
        h('button', { class: 'lk-btn', type: 'button', onclick: () => { S.tour = null; focus(null); shell.refresh(); shell.rerenderPanel(); } }, '‹ Về toàn cảnh')),
      h('div', { class: 'lk-task' },
        h('b', {}, 'Làm thử', h('span', { class: 'lk-status' + (done ? ' is-done' : ''), text: done ? 'Đã làm' : 'Chưa làm' })),
        h('p', { text: flat && i === 0 ? 'Chạm vào ô một bàn để xem dụng cụ trên bàn đó.' : s.todo })),
    );
    if (open) {
      const [main, points, without] = conclusion(i);
      put(
        host,
        h('div', { class: 'lk-concl' }, h('b', { text: 'Kết luận' }), h('p', { text: main })),
        h('ul', { class: 'lk-ideas' },
          points.map((t) => h('li', { text: t })),
          without && h('li', { class: 'is-without', text: 'Bỏ bước này thì ' + without })),
      );
    }
    put(
      host,
      h('div', { class: 'lk-cardfoot' },
        !open && !isExam && h('button', { class: 'lk-btn is-pri', type: 'button', onclick: () => { D.reveal[i] = true; shell.save(); shell.refresh(); } }, 'Hiện kết luận'),
        h('button', { class: 'lk-btn', type: 'button', onclick: () => resetStep(i) }, 'Đặt lại bước này'),
        done && !shell.uxMix && i < steps.length - 1 && h('button', { class: 'lk-btn', type: 'button', onclick: () => shell.go(i + 1) }, `Sang bước ${i + 2} ›`)),
    );
    requestAnimationFrame(syncInsets);
  }

  return {
    lab,
    state: S,
    mix: {
      bid: () => steps[S.step].bench,
      reset: resetStep,
      replay(i) {
        if (i !== 2) return;
        S.replaying = true;
        configureTollens(false);
        lab.setup('tollens', { step: 2, exam: false });
        if (D.lastTollens && D.lastTollens.length) lab.preset('tollens', D.lastTollens);
        const evs = lab.benches.tollens.data.events || [];
        if (evs.length) S.seen.tollens = Math.max(S.seen.tollens || 0, evs[evs.length - 1].n);
        S.at.tollens = -1;
        S.replaying = false;
      },
      knob: {
        rows: () => Object.entries(D.rows).flatMap(([step, list]) => list.map((r) => ({ ...r, step: Number(step), id: step + '/' + r.key }))),
        same: (r) => r.step === S.step,
      },
      cols: {
        ong: ['Ống', (r) => r.ong],
        duong: ['Đường', (r) => r.duong],
        hienTuong: ['Hiện tượng', (r) => r.hienTuong],
        khiDun: ['Khi đun', (r) => r.khiDun || '–'],
      },
      nextAction(i) {
        if (i === 0) return { label: 'Quan sát bàn 1 · Cu(OH)₂', act: () => pick('cuoh') };
        if (i === 3) {
          const B = lab.benches.tollens;
          const P = lab.proc('tollens');
          if (B && B.data && B.data.examSai && !P?.busy) {
            return { label: 'Làm lại để thử đề mới', act: () => lab.rinse('tollens') };
          }
          if (P && !P.busy && !(P.run && !P.run.done)) {
            const ch = P.steps.find((s) => !s.done && s.can && s.options);
            if (ch) return { label: ch.label, opts: { bid: 'tollens', s: ch }, hint: '', act: () => {} };
          }
          return null;
        }
        const bid = steps[i].bench;
        if (bid && lab.proc(bid)?.rinse?.next && !D.done[i]) {
          return { label: 'Rửa ống để thử nốt đường còn lại', act: () => lab.rinse(bid) };
        }
        return null;
      },
    },
    enter(i) {
      S.step = i;
      S.ui = null;
      toastT = 0;
      toastEl.hidden = true;
      lab.setHands(i !== 0, 'Bước 1 chỉ xem phòng. Sang bước của bàn này để tự tay làm thí nghiệm.');
      setBench(i);
      focus(i === 0 ? S.tour : steps[i].bench);
      if (i === 0 && !Object.keys(S.thumbs).length) setTimeout(makeThumbs, 400);
    },
    canEnter(i) {
      return i !== 3 || step3Done();
    },
    renderCard,
    renderPanel,
    isDone(i) {
      return !!D.done[i];
    },
  };
}
