/* Bài CHEM11-27 · Alkane: vì sao C₆H₁₄ trơ ở điều kiện thường? (Hoá 11 · Chương 4 · Bài 15).
   Nối 4 bước của giáo án với bộ máy 2D/3D dùng chung và khung MIX 5 vùng. */

import { h, fmt } from '../../shell/shell.js';
import {
  procList, resultTable, bindSafeArea, vcard, benchCard, tuckHandles, zoomBox,
} from '../../shell/labui.js';
import { createLab } from '../../kit/labset.js';
import {
  meta, steps, MIX, lab as DECL, COLS_BUOC, VIEC_BR,
  V_MAU, NHIET_THUONG, DS_NHIET_BUOC2, DICH_SAT_HACH,
} from './giao_an.js';

export { meta, steps, MIX };

const flat = new URLSearchParams(location.search).get('mode') === '2d';
const { createLab2d } = flat ? await import('../../flat/labset2d.js') : {};

const BENCH = Object.fromEntries(DECL.benches.map((b) => [b.id, b]));
const TOUR = DECL.benches.map((b) => b.id);

export function createLesson(shell) {
  if (/[?&]room=tron(?![\w])/.test(location.search)) delete (DECL.mode3d || DECL).room;
  {
    const k = /[?&]kinh=([a-e])(?![\w])/.exec(location.search);
    const g = k ? k[1] : 'e';
    if (g !== 'a') DECL.glass = g;
  }

  const lab = (flat ? createLab2d : createLab)(shell.els.stage, DECL);
  const stage = lab.stage;
  import('../../kiem/kiem_bo_cuc.js').then((m) => m.ganKiemBoCuc(lab));
  shell.els.stage.closest('.lk').classList.add('is-v3');

  const D = shell.state.data;
  D.done = D.done || {};
  D.reveal = D.reveal || {};
  D.picks = D.picks || [];
  D.rows = D.rows || {};
  shell.state.step = 0;

  const S = {
    step: 0,
    picks: new Set(D.picks),
    tour: null,
    tags: true,
    at: {},
    thumbs: {},
    ui: null,
    acc: 0,
    moved: false,
    replaying: false,
  };

  const rows = (i) => D.rows[i] || (D.rows[i] = []);
  const nhietDaThu = () => new Set(rows(1).map((r) => r.temp).filter(Boolean));
  const duHaiNhiet = () => DS_NHIET_BUOC2.every((t) => nhietDaThu().has(t));
  const step2Done = () => !!D.done[1] || duHaiNhiet();

  const latest = (i, f = () => true) => rows(i)
    .map((r, n) => [r.at || 0, n, r])
    .filter((x) => f(x[2]))
    .sort((a, c) => a[0] - c[0] || a[1] - c[1])
    .map((x) => x[2])
    .pop() || null;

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
  const resetBtn = h('button', {
    class: 'lk-btn lk-reset',
    type: 'button',
    hidden: true,
    onclick: () => stage.resetView(),
  }, '⟲ Về góc chuẩn');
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
  zoomBox(lab, shell.els.stage); /* 2D và 3D đều có thanh phóng to − % + (LOGIC_FINAL 5.20) */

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
  lab.on('say', (t) => toast(t, 6));
  lab.on('mark', (_bid, m) => { if (m.say) toast(m.say, 6); });
  lab.on('change', (bid) => {
    if (shown === bid) showEq(bid);
    if (S.ui && S.ui.bench === bid) syncProc();
  });
  lab.on('done', (bid, row) => {
    const i = S.step;
    if (S.replaying || steps[i].bench !== bid || !row) return;
    const list = rows(i);
    const now = Date.now();
    if (Array.isArray(row.pairRows)) {
      row.pairRows.forEach((pr, idx) => {
        const item = { ...pr, at: now + idx };
        const at = list.findIndex((r) => r.key === item.key);
        if (at >= 0) list[at] = item;
        else list.push(item);
      });
    } else {
      const item = { ...row, at: now };
      const at = list.findIndex((r) => r.key === item.key);
      if (at >= 0) list[at] = item;
      else list.push(item);
      if (list.length > 8) list.shift();
    }
    shell.save();
    syncTable();
    check();
    shell.refresh();
  });

  const DONE = [
    () => S.moved || S.picks.size > 0,
    () => duHaiNhiet(),
    () => rows(2).length >= 2,
    () => rows(3).some((r) => r.pass),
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
          ['Mẫu khảo sát', `C₆H₁₄ · ${fmt(V_MAU, 0)} mL`],
          ['Hai thuốc thử', 'Nước Br₂ · KMnO₄'],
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
    if (ui && ui.table) {
      const cols = COLS_BUOC[S.step] || BENCH[ui.bench].cols;
      ui.table.replaceChildren(resultTable(rows(S.step), cols));
    }
  }

  function renderPanel(i, host) {
    const b = steps[i].bench;
    const cells = [0, 1, 2].map(() => vcard());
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
          'Phòng có 2 bàn khảo sát tính kém hoạt động hoá học của alkane C₆H₁₄: bàn 1 thử với nước Br₂ ở 25 °C và khi ngâm nước ấm, bàn 2 thử với dung dịch KMnO₄ ở điều kiện thường.',
          [
            'Mỗi bàn đều có ống đối chứng hoặc ống so màu đặt cạnh ống thí nghiệm trên cùng giá.',
            'Cốc thải, vòi nước và bình tia nước cất đặt ở mép phải mỗi bàn để làm lại đúng quy trình.',
          ],
          'chưa nắm được hai phép thử đang đặt ở đâu và đối chiếu điều gì.',
        ];
      case 1: {
        const list = rows(1);
        const cauDe = 'Với cùng 4 giọt nước Br₂ 0,05 M lắc với 1 mL C₆H₁₄, ống giữ ở 25 °C vẫn còn lớp trên màu vàng cam, còn ống ngâm nước ấm nhạt màu dần tới mất hết màu (trong mô hình của bài: 20,0 s ở 40 °C và 10,0 s ở 50 °C).';
        const main = duHaiNhiet()
          ? cauDe
          : list.length === 1
            ? `Trên bàn mới thử mức ${list[0].nhietDo} (${list[0].ongThiNghiem}). Khi thử đủ hai mức: ${cauDe}`
            : `Trên bàn chưa ngâm mức nhiệt nào. Khi thử đủ hai mức: ${cauDe}`;
        return [
          main,
          [
            'Sau khi lắc, Br₂ tan tốt trong C₆H₁₄ nên chuyển lên lớp C₆H₁₄ phía trên; ở 25 °C phản ứng thế chưa xảy ra.',
            'Khi cấp nhiệt bằng nước ấm (40 °C, 50 °C), C₆H₁₄ phản ứng thế với Br₂ và mất màu sớm hơn ở mức nhiệt cao hơn.',
          ],
          '',
        ];
      }
      case 2: {
        const cauDe = 'Nhỏ 5 giọt KMnO₄ 0,01 M rồi lắc, màu tím không mất và không có kết tủa: ống C₆H₁₄ tách hai lớp (C₆H₁₄ không màu nổi trên, lớp nước tím đậm 0,01 M ở dưới), còn ống H₂O cho một lớp tím nhạt đều (0,002 M).';
        const main = rows(2).length >= 2
          ? cauDe
          : `Trên bàn chưa nhỏ và lắc KMnO₄. Khi làm xong: ${cauDe}`;
        return [
          main,
          [
            'C₆H₁₄ bền trước dung dịch KMnO₄ ở điều kiện thường nên lượng KMnO₄ không bị tiêu hao.',
            'KMnO₄ không tan trong C₆H₁₄ nên nằm trọn trong 0,25 mL lớp nước dưới đáy, không bị pha loãng ra 1,25 mL như ở ống H₂O.',
          ],
          '',
        ];
      }
      default:
        return [
          'Ở 50 °C, 6 giọt nước Br₂ 0,05 M (0,015 mmol) phản ứng hết với C₆H₁₄ dư sau 15,0 s trong mô hình của bài, đạt khoảng đích 14–16 s.',
          [
            'Trong mô hình của bài ở 50 °C, 6 giọt Br₂ cần 15,0 s để mất hết màu cam, lâu hơn mức 4 giọt (10,0 s).',
            'Ở 25 °C phản ứng không xảy ra nên lớp C₆H₁₄ phía trên giữ nguyên màu vàng cam.',
          ],
          '',
        ];
    }
  }

  function configureBr(exam) {
    VIEC_BR.buoc2.forEach((sid) => lab.enable('br', sid, !exam));
    VIEC_BR.buoc4.forEach((sid) => lab.enable('br', sid, !!exam));
  }

  function setBench(i, force) {
    const b = steps[i].bench;
    if (!b) return;
    if (!force && S.at[b] === i) return;
    S.at[b] = i;
    if (b === 'br') {
      const exam = i === 3;
      configureBr(exam);
      lab.setup('br', { step: i, exam });
    } else if (b === 'kmno4') {
      lab.setup('kmno4', { step: i });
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
        if (i !== 1 || !lab.replay) return;
        const r = latest(1);
        if (!r) return;
        S.replaying = true;
        configureBr(false);
        lab.setup('br', { step: 1, exam: false });
        lab.replay('br', r.level);
        S.at.br = -1;
        S.replaying = false;
      },
      knob: {
        rows: () => Object.entries(D.rows).flatMap(([st, list]) => list.map((r) => ({ ...r, step: Number(st), id: st + '/' + r.key }))),
        same: (r) => r.step === S.step && r.key === lab.benches[steps[S.step].bench]?.data?.lastKey,
      },
      compareRows: (list) => {
        const bid = steps[S.step]?.bench;
        if (!bid || !lab.benches[bid]?.data?.lastKey) return [];
        return list.slice(-2);
      },
      hit: (r) => !!r.pass,
      cols: {
        nhietDo: ['Nhiệt độ', (r) => r.nhietDo || '–'],
        ongThiNghiem: ['Ống thí nghiệm', (r) => r.ongThiNghiem || '–'],
        doiChung: [`Đối chứng ${NHIET_THUONG} °C`, (r) => r.doiChung || '–'],
        ketQua: ['Kết quả', (r) => r.ketQua || '–'],
        ong: ['Ống', (r) => r.ong || '–'],
        thuocThu: ['Thuốc thử', (r) => r.thuocThu || '–'],
        hienTuong: ['Hiện tượng', (r) => r.hienTuong || '–'],
        ketLuan: ['Kết luận', (r) => r.ketLuan || '–'],
        giotBr2: ['Giọt Br₂', (r) => r.giotBr2 || '–'],
        matMauSau: ['Mất màu sau', (r) => r.matMauSau || '–'],
        dich: [`Đích ${fmt(DICH_SAT_HACH.min, 0)}–${fmt(DICH_SAT_HACH.max, 0)} s`, (r) => r.dich || '–'],
      },
      nextAction(i) {
        if (i === 0) return { label: 'Quan sát bàn 1 · Nước Br₂', act: () => pick('br') };
        const bid = steps[i].bench;
        if (bid && !D.done[i] && lab.proc(bid)?.rinse?.next) {
          if (i === 1) {
            const con = DS_NHIET_BUOC2.find((t) => !nhietDaThu().has(t));
            return {
              label: con ? `Rửa ống để thử mức ${con} °C` : 'Rửa ống để thử mức nhiệt còn lại',
              act: () => lab.rinse(bid),
            };
          }
          return {
            label: 'Rửa ống để thử điều kiện khác',
            act: () => lab.rinse(bid),
          };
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
      return i !== 3 || step2Done();
    },
    renderCard,
    renderPanel,
    isDone(i) {
      return !!D.done[i];
    },
  };
}
