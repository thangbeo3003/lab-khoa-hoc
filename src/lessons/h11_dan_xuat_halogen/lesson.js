/* Bài CHEM11-36 · Thuỷ phân bromoethane và nhận biết ion bromide (Hoá 11 · Chương 5 · Bài 19).
   Nối 4 bước của giáo án với bộ máy 2D/3D dùng chung và khung MIX 5 vùng. */

import { h, fmt } from '../../shell/shell.js';
import {
  procList, bindSafeArea, vcard, benchCard, tuckHandles, zoomBox,
} from '../../shell/labui.js';
import { createLab } from '../../kit/labset.js';
import {
  meta, steps, MIX, lab as DECL, COLS_THU, VIEC_THU,
  C_NAOH, GIOT_NAOH_B1, C_HNO3, GIOT_HNO3, C_AGNO3, GIOT_AG_B3, GIOT_AG_B4,
  NHIET_PHONG, NHIET_NGAM, PHUT_MAC_DINH, SO_MUC_BAT_BUOC, seedPhien,
} from './giao_an.js';

export { meta, steps, MIX };

const flat = new URLSearchParams(location.search).get('mode') === '2d';
const { createLab2d } = flat ? await import('../../flat/labset2d.js') : {};

const BENCH = Object.fromEntries(DECL.benches.map((b) => [b.id, b]));
const TOUR = DECL.benches.map((b) => b.id);

function bangKetQua(stepIdx, list) {
  if (!list.length) {
    return h('p', {
      class: 'lk-msg',
      text: 'Chưa có lượt nào hoàn thành ở màn này. Làm từng việc trên bàn để ghi kết quả.',
    });
  }
  const cols = stepIdx === 1
    ? BENCH.dun.cols
    : stepIdx === 2
      ? COLS_THU.buoc3
      : COLS_THU.buoc4;
  const keys = stepIdx === 1
    ? ['cond', 'exp', 'ref', 'ratio']
    : stepIdx === 2
      ? ['condB2', 'expB2', 'refB2', 'mgB2']
      : ['ong', 'hienTuong', 'nhanGan', 'ketQua'];
  return h(
    'table',
    { class: 'lk-table' },
    h('thead', {}, h('tr', {}, cols.map((c) => h('th', { text: c })))),
    h('tbody', {}, list.map((r) => h('tr', {}, keys.map((k) => h('td', { text: r[k] || '–' }))))),
  );
}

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
  if (!D.seed) {
    D.seed = seedPhien();
    shell.save();
  }
  D.examOk = !!D.examOk;
  if (D.b1Phut === undefined) D.b1Phut = null;

  const S = {
    step: 0,
    picks: new Set(D.picks),
    tour: null,
    tags: true,
    at: {},
    lastSeqThu: 0,
    thumbs: {},
    ui: null,
    acc: 0,
    moved: false,
    replaying: false,
  };

  const rows = (i) => D.rows[i] || (D.rows[i] = []);
  const mucDaThuB2 = () => new Set(rows(2).map((r) => r.phut).filter(Boolean));
  const latest = (i) => rows(i).slice().sort((a, b) => (a.at || 0) - (b.at || 0)).pop() || null;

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
  zoomBox(lab, shell.els.stage);

  let shown = null;
  function eqOfStep(id) {
    if (S.step === 0) return BENCH[id] ? BENCH[id].eq : '';
    const st = steps[S.step];
    if (S.step === 3) return D.done[3] ? st.eqSauDat : st.eq;
    return typeof st.eq === 'string' ? st.eq : (BENCH[id] ? BENCH[id].eq : '');
  }

  function showEq(id) {
    const b = id && BENCH[id];
    eqCard.hidden = !b;
    if (!b) return;
    const eqTxt = eqOfStep(id);
    const cond = typeof b.cond === 'function' ? b.cond(lab.benches[id]) : b.cond;
    eqCard.replaceChildren(
      ...[
        h('small', {}, h('i', { style: `background:${b.color}` }), b.name),
        eqTxt && h('b', { text: eqTxt }),
        cond && h('em', { text: cond }),
      ].filter(Boolean),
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
  lab.on('mark', (_bid, m) => { if (m && m.say) toast(m.say, 6); });

  /* Rửa / Làm lại trên từng bàn */
  lab.on('rinse', (bid) => {
    if (S.replaying) return;
    if (bid === 'dun') {
      /* Làm lại ở bước 2: hai ống về C₂H₅Br ban đầu, khoá lại bước 3 tới khi ngâm xong lượt mới */
      D.b1Phut = null;
      D.done[1] = false;
      S.at.thu = -1;
      shell.save();
      shell.refresh();
      return;
    }
    if (bid === 'thu' && S.step === 3) {
      /* Làm lại ở bước 4 Sát hạch: tăng seed xáo đề mới, đóng lại Kết luận và ẩn lại phương trình */
      D.seed = (D.seed || seedPhien()) + 1;
      D.examOk = false;
      D.done[3] = false;
      D.reveal[3] = false;
      D.rows[3] = [];
      lab.benches.thu.opts.seed = D.seed;
      shell.save();
      showEq('thu');
      syncTable();
      shell.refresh();
    }
  });

  /* Bàn dun kết thúc một lượt ngâm */
  lab.on('done', (bid, row) => {
    if (S.replaying || bid !== 'dun' || S.step !== 1 || !row) return;
    const item = { ...row, at: Date.now() };
    const list = rows(1);
    const idx = list.findIndex((r) => r.key === item.key);
    if (idx >= 0) list[idx] = item;
    else list.push(item);

    D.b1Phut = item.phut;
    S.at.thu = -1; /* Bước 3 sẽ nạp phần trích mới từ mức thời gian vừa ngâm */
    shell.save();
    syncTable();
    check();
    shell.refresh();
  });

  function dongBoBanThu() {
    const B = lab.benches.thu;
    const sk = B && B.data && B.data.suKien;
    if (!sk || sk.seq === S.lastSeqThu) return;
    S.lastSeqThu = sk.seq;
    if (S.replaying || steps[S.step].bench !== 'thu') return;

    if (sk.exam && S.step === 3) {
      D.rows[3] = sk.rows.map((r) => ({ ...r, at: Date.now() }));
      if (B.data.examOk) D.examOk = true;
      shell.save();
      syncTable();
      check();
      showEq('thu');
      shell.refresh();
      return;
    }

    if (!sk.exam && S.step === 2 && sk.row) {
      const list = rows(2);
      const item = { ...sk.row, at: Date.now() };
      const idx = list.findIndex((r) => r.key === item.key);
      if (idx >= 0) list[idx] = item;
      else list.push(item);
      shell.save();
      syncTable();
      check();
      shell.refresh();
    }
  }

  lab.on('change', (bid) => {
    if (bid === 'thu') dongBoBanThu();
    if (shown === bid) showEq(bid);
    if (S.ui && S.ui.bench === bid) {
      syncProc();
      syncRead();
    }
  });

  const DONE = [
    () => S.moved || S.picks.size > 0,
    () => D.b1Phut != null,
    () => mucDaThuB2().size >= SO_MUC_BAT_BUOC,
    () => !!D.examOk,
  ];

  function check() {
    const i = S.step;
    if (S.replaying || D.done[i] || !DONE[i]()) return;
    D.done[i] = true;
    shell.save();
    showEq(shown);
    shell.refresh();
  }

  function tick(dt) {
    if (toastT > 0) {
      toastT -= dt;
      if (toastT <= 0) toastEl.hidden = true;
    }
    if (cam0 && resetBtn.hidden && stage.camera.position.distanceTo(cam0) > 0.08) {
      resetBtn.hidden = false;
      if (S.step === 0) {
        S.moved = true;
        check();
      }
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
        label: 'Phòng thí nghiệm hôm nay có',
        big: String(TOUR.length),
        unit: 'bàn nối chuỗi',
        cells: [
          ['Bàn 1', 'C₂H₅Br + NaOH ấm'],
          ['Bàn 2', 'HNO₃ rồi AgNO₃'],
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
    if (ui && ui.table) ui.table.replaceChildren(bangKetQua(S.step, rows(S.step)));
  }

  function renderPanel(i, host) {
    const b = steps[i].bench;
    const cells = [0, 1, 2].map(() => vcard());
    const label = h('span');
    const big = h('b');
    const unit = h('em');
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
    return h(
      'p',
      { class: 'lk-where' },
      h('i', { class: 'lk-dot', style: `background:${b.color}` }),
      h('span', {}, h('b', { text: b.name + '. ' }), b.text, b.note ? ' ' + b.note : ''),
    );
  };

  /* Câu Kết luận chép nguyên văn từ mục 8 của đề thiet_ke_bai/CHEM11-36.md (luật KT3, KT9) */
  function conclusion(i) {
    switch (i) {
      case 0:
        return [
          `Phòng có 2 bàn nối tiếp nhau: bàn 1 ngâm ấm C₂H₅Br với dung dịch NaOH so với ống đối chứng ở ${NHIET_PHONG} °C; bàn 2 trích mẫu để trung hoà kiềm dư bằng HNO₃ rồi nhận biết ion Br⁻ bằng AgNO₃.`,
          [
            'Mỗi phép so trên bàn chỉ khác đúng một yếu tố giữa hai ống.',
            'Cốc thải, vòi nước và bình tia nước cất đặt ở mép phải mỗi bàn để làm lại đúng quy trình.',
          ],
          'chưa nắm được hai công đoạn nối nhau ở đâu trong phòng.',
        ];
      case 1:
        return [
          `Sau khi thêm ${GIOT_NAOH_B1} giọt NaOH ${fmt(C_NAOH, 0)} M và ngâm ống thí nghiệm trong cốc nước ấm ${NHIET_NGAM} °C, cả ống đã ngâm lẫn ống đối chứng ${NHIET_PHONG} °C đều vẫn trong suốt, không màu như nhau.`,
          [
            'Nhìn bằng mắt thường chưa thấy dấu hiệu khác nhau giữa hai ống nên chưa biết ion Br⁻ đã tách ra khỏi C₂H₅Br hay chưa.',
            'Cần chuyển sang bước 3, trích mẫu để trung hoà kiềm dư và dùng thuốc thử kiểm tra.',
          ],
          'chưa có hỗn hợp sản phẩm đã ngâm ấm để đưa sang phép thử ở bước 3.',
        ];
      case 2:
        return [
          `Sau khi nhỏ ${GIOT_HNO3} giọt HNO₃ ${fmt(C_HNO3, 0)} M trung hoà hết kiềm dư và thêm ${GIOT_AG_B3} giọt AgNO₃ ${fmt(C_AGNO3, 1)} M, chỉ ống trích từ mẫu đã ngâm ấm ở B1 tạo kết tủa vàng nhạt AgBr, còn ống chưa ngâm vẫn trong suốt.`,
          [
            'Ngâm ấm ở B1 càng lâu thì lượng Br⁻ tách ra càng nhiều nên lớp kết tủa vàng nhạt càng dày (đối chiếu các lượt thời gian đã thử ở bảng Số liệu).',
            `Ống đối chứng ${NHIET_PHONG} °C không tạo kết tủa cho thấy C₂H₅Br chưa thuỷ phân không tự phân li ra ion Br⁻.`,
          ],
          'không chứng minh được ion Br⁻ đã tách ra khỏi C₂H₅Br sau khi ngâm với kiềm.',
        ];
      default:
        return [
          `Ở ${NHIET_PHONG} °C không ngâm nóng, nhỏ ${GIOT_AG_B4} giọt AgNO₃ ${fmt(C_AGNO3, 1)} M thì ống chứa NaBr cho ngay kết tủa vàng nhạt AgBr, còn ống chứa C₂H₅Br vẫn trong suốt.`,
          [
            'NaBr phân li sẵn ra ion Br⁻ trong nước nên phản ứng ngay với Ag⁺; C₂H₅Br giữ liên kết cộng hoá trị C–Br nên không tạo kết tủa khi chưa thuỷ phân.',
          ],
          '',
        ];
    }
  }

  function configureThu(exam) {
    VIEC_THU.buoc3.forEach((sid) => lab.enable('thu', sid, !exam));
    VIEC_THU.buoc4.forEach((sid) => lab.enable('thu', sid, !!exam));
  }

  function setBench(i, force) {
    const b = steps[i].bench;
    if (!b) return;
    if (!force && S.at[b] === i) return;
    S.at[b] = i;
    if (b === 'dun') {
      lab.setup('dun', { step: i });
    } else if (b === 'thu') {
      const exam = i === 3;
      configureThu(exam);
      lab.setup('thu', {
        step: i,
        exam,
        phutB1: D.b1Phut ?? PHUT_MAC_DINH,
        seed: D.seed,
      });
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
    if (i === 1) {
      D.b1Phut = null;
      S.at.thu = -1;
    }
    if (i === 3) {
      D.examOk = false;
      D.seed = (D.seed || seedPhien()) + 1;
    }
    setBench(i, true);
    shell.save();
    showEq(shown);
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
    const daThu = mucDaThuB2().size;
    put(
      host,
      ph('Bước này', `Bước ${i + 1}/${steps.length} · Câu hỏi → Làm thử → Kết luận`),
      h('div', { class: 'lk-step-head' }, h('span', { class: 'lk-num', text: String(i + 1) }), h('span', { class: 'lk-short', text: s.short })),
      h('h2', { class: 'lk-q', text: s.q }),
      at && where(at),
      i === 0 && S.tour && h('div', { class: 'lk-cardfoot' },
        h('button', { class: 'lk-btn', type: 'button', onclick: () => { S.tour = null; focus(null); shell.refresh(); shell.rerenderPanel(); } }, '‹ Về toàn cảnh')),
      h('div', { class: 'lk-task' },
        h('b', {}, 'Làm thử', h('span', { class: 'lk-status' + (done ? ' is-done' : ''), text: done ? 'Đã làm' : (i === 2 && daThu > 0 ? `Đã thử ${daThu}/${SO_MUC_BAT_BUOC} mức` : 'Chưa làm') })),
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
        const r = latest(2);
        if (!r) return;
        S.replaying = true;
        configureThu(false);
        lab.setup('thu', { step: 2, exam: false, phutB1: r.phut || PHUT_MAC_DINH });
        lab.preset('thu', [['hno3_3'], ['ag_3']]);
        const sk = lab.benches.thu.data && lab.benches.thu.data.suKien;
        if (sk) S.lastSeqThu = Math.max(S.lastSeqThu, sk.seq);
        S.at.thu = -1;
        S.replaying = false;
      },
      knob: {
        rows: () => Object.entries(D.rows).flatMap(([step, list]) => list.map((r) => ({ ...r, step: Number(step), id: step + '/' + r.key }))),
        same: (r) => r.step === S.step,
      },
      cols: {
        cond: ['Thời gian ngâm', (r) => r.cond],
        exp: [`Ống thí nghiệm (${NHIET_NGAM} °C)`, (r) => r.exp],
        ref: [`Ống đối chứng (${NHIET_PHONG} °C)`, (r) => r.ref],
        ratio: ['Nhìn bằng mắt', (r) => r.ratio],
        condB2: ['Thời gian ngâm ở B1', (r) => r.condB2],
        expB2: ['Ống đã ngâm', (r) => r.expB2],
        refB2: ['Ống chưa ngâm', (r) => r.refB2],
        mgB2: ['AgBr tính theo mô hình (mg)', (r) => r.mgB2],
        ong: ['Ống', (r) => r.ong],
        hienTuong: ['Hiện tượng', (r) => r.hienTuong],
        nhanGan: ['Nhãn đã gán', (r) => r.nhanGan],
        ketQua: ['Kết quả', (r) => r.ketQua],
      },
      nextAction(i) {
        if (i === 0) return { label: 'Quan sát Bàn 1 · Ngâm ấm với NaOH', act: () => pick('dun') };
        if (i === 2) {
          const B = lab.benches.thu;
          if (B && B.data && B.data.daThuAg && mucDaThuB2().size < SO_MUC_BAT_BUOC && !lab.proc('thu')?.busy) {
            return {
              label: `Quay về B1 đổi thời gian ngâm (${mucDaThuB2().size}/${SO_MUC_BAT_BUOC} mức)`,
              act: () => {
                shell.go(1);
                lab.rinse('dun');
              },
            };
          }
          return null;
        }
        if (i === 3) {
          const B = lab.benches.thu;
          if (B && B.data && B.data.examSai && !lab.proc('thu')?.busy) {
            return { label: 'Làm lại để thử đề mới', act: () => lab.rinse('thu') };
          }
          return null;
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
      if (i === 0 && lab.benches.thu && lab.benches.thu.opts && lab.benches.thu.opts.exam) {
        setBench(2, true);
      } else {
        setBench(i);
      }
      focus(i === 0 ? S.tour : steps[i].bench);
      if (i === 0 && !Object.keys(S.thumbs).length) setTimeout(makeThumbs, 400);
    },
    canEnter(i) {
      if (i === 2) return !!D.done[1];
      if (i === 3) return !!D.done[2];
      return true;
    },
    renderCard,
    renderPanel,
    isDone(i) {
      return !!D.done[i];
    },
  };
}
