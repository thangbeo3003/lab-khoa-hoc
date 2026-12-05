/* Bài CHEM11-35 · Arene với KMnO₄: vòng bền, nhánh –CH₃ bị oxi hoá (Hoá 11 · Chương 4 · Bài 17).
   Nối 3 bước của giáo án với bộ máy bàn 2D/3D dùng chung và khung MIX 5 vùng. */

import { h } from '../../shell/shell.js';
import { procList, bindSafeArea, vcard, benchCard, tuckHandles, zoomBox } from '../../shell/labui.js';
import { createLab } from '../../kit/labset.js';
import {
  meta, steps, MIX, lab as DECL,
  NHIET_MAC_DINH, NHIET_NONG, MUC_NHIET_BAT_BUOC, HIEN_THI, CONG_THUC, seedPhien,
} from './giao_an.js';

export { meta, steps, MIX };

const flat = new URLSearchParams(location.search).get('mode') === '2d';
const { createLab2d } = flat ? await import('../../flat/labset2d.js') : {};

const BENCH = Object.fromEntries(DECL.benches.map((b) => [b.id, b]));
const TOUR = DECL.benches.map((b) => b.id);

/* Bảng kết quả theo cột riêng của từng bàn (4 cột ở bàn thu, 5 cột ở bàn an) */
function bangKetQua(list, cols, stepIdx) {
  if (!list.length) {
    return h('p', { class: 'lk-msg', text: 'Chưa có lượt chạy nào hoàn thành. Làm từng việc trên bàn để ghi nhận.' });
  }
  const keys = stepIdx === 2
    ? ['nhiet', 'mauX', 'mauY', 'nhanX', 'nhanY']
    : ['nhiet', 'bz', 'tol', 'matMau'];
  return h(
    'table',
    { class: 'lk-table' },
    h('thead', {}, h('tr', {}, cols.map((c) => h('th', { text: c })))),
    h('tbody', {}, list.map((r) => h('tr', {}, keys.map((k) => h('td', { text: r[k] || '—' }))))),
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
  const duHaiLuotThu = () => MUC_NHIET_BAT_BUOC.every((t) => rows(1).some((r) => !r.solo && r.dun === t));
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
  const resetBtn = h('button', { class: 'lk-btn lk-reset', type: 'button', hidden: true, onclick: () => stage.resetView() }, '⟲ Về góc chuẩn');
  shell.els.stage.append(eqCard, toastEl, resetBtn);

  let cam0 = null;
  stage.setMoveHandler((moved) => {
    cam0 = moved ? stage.camera.position.clone() : null;
    resetBtn.hidden = true;
  });
  stage.onFrame((dt) => { lab.update(dt); tick(dt); });

  let toastT = 0;
  const toast = (text, sec = HIEN_THI.toastGiay) => {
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
  function showEq(id) {
    const b = id && BENCH[id];
    const anEq = id === 'an' && !D.done[2];
    eqCard.hidden = !b || anEq;
    if (eqCard.hidden) return;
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
  lab.on('say', (t) => toast(t, HIEN_THI.toastSayGiay));
  lab.on('mark', (_bid, m) => { if (m.say) toast(m.say, HIEN_THI.toastMarkGiay); });

  /* Làm lại ở bước 3 Sát hạch: tăng seed ra đề mới, ẩn lại eq và Kết luận, không chuyển phần */
  lab.on('rinse', (bid) => {
    if (S.replaying) return;
    if (bid === 'an' && S.step === 2) {
      const B = lab.benches.an;
      D.seed = (D.seed || seedPhien()) + 1;
      D.examOk = false;
      D.done[2] = false;
      D.reveal[2] = false;
      D.rows[2] = [];
      B.opts.seed = D.seed;
      if (B.data) {
        B.data.seed = D.seed;
        B.data.examOk = false;
        B.data.examSai = false;
        B.data.gan = {};
      }
      showEq('an');
      syncInsets();
      shell.save();
      syncTable();
      shell.refresh();
    }
  });

  lab.on('done', (bid, row) => {
    if (S.replaying) return;
    const i = S.step;
    if (steps[i].bench !== bid || !row) return;
    row.at = Date.now();
    const list = rows(i);
    const idx = list.findIndex((r) => r.key === row.key);
    if (idx >= 0) list[idx] = row;
    else list.push(row);
    if (list.length > HIEN_THI.toiDaDongBang) list.shift();
    shell.save();
    syncTable();
    check();
    shell.refresh();

    if (bid === 'thu') {
      if (row.solo === 'tBz') {
        toast(`Ngâm ở ${row.nhiet} xong: ống C₆H₆ ${row.bz}.`);
      } else if (row.solo === 'tTol') {
        toast(row.matMau !== '–'
          ? `Ngâm ở ${row.nhiet} xong: ống C₆H₅CH₃ mất màu tím lớp dưới sau ${row.matMau}.`
          : `Ngâm ở ${row.nhiet} xong: ống C₆H₅CH₃ giữ nguyên màu tím.`);
      } else {
        toast(
          row.matMau !== '–'
            ? `Ngâm ở ${row.nhiet} xong: ống C₆H₆ giữ màu tím; ống C₆H₅CH₃ mất màu tím lớp dưới sau ${row.matMau}.`
            : `Ngâm ở ${row.nhiet} xong: lớp KMnO₄ ở cả hai ống C₆H₆ và C₆H₅CH₃ đều giữ nguyên màu tím.`,
        );
      }
    } else if (bid === 'an') {
      if (row.solo === 'tX' || row.solo === 'tY') {
        const ky = row.solo === 'tX' ? 'X' : 'Y';
        const ht = ky === 'X' ? row.mauX : row.mauY;
        toast(`Ngâm ở ${row.nhiet} xong: Mẫu ${ky} ${ht}. Cần chạy đủ hai ống X, Y ở ${NHIET_NONG} °C để gán nhãn.`);
      } else {
        toast(
          row.dun === NHIET_NONG
            ? 'Đã ngâm xong ở 70 °C: quan sát hai ống X, Y rồi chọn nhãn cho cả hai ống.'
            : 'Ở 25 °C cả hai ống X, Y đều giữ màu tím, chưa phân biệt được. Hãy bấm Làm lại và chọn 70 °C.',
        );
      }
    }
  });

  lab.on('change', (bid) => {
    if (S.replaying) return;
    if (bid === 'an' && S.step === 2) {
      const B = lab.benches.an;
      const gan = (B.data && B.data.gan) || {};
      const list = rows(2);
      const curKey = `${B.opts.seed ?? B.data.seed}:${B.level.dun ?? NHIET_MAC_DINH}`;
      const row = list.find((r) => r.key === curKey);
      if (row) {
        const nx = gan.X ? CONG_THUC[gan.X] : '—';
        const ny = gan.Y ? CONG_THUC[gan.Y] : '—';
        if (row.nhanX !== nx || row.nhanY !== ny) {
          row.nhanX = nx;
          row.nhanY = ny;
          shell.save();
          syncTable();
          shell.refresh();
        }
      }
      if (!B.rinsing && B.data && B.data.examOk && !D.examOk) {
        D.examOk = true;
        shell.save();
        check();
        showEq('an');
        syncInsets();
        shell.refresh();
      }
    }
    if (shown === bid) showEq(bid);
    if (S.ui && S.ui.bench === bid) syncProc();
  });

  const DONE = [
    () => S.moved || S.picks.size > 0,
    () => duHaiLuotThu(),
    () => !!D.examOk,
  ];

  function check() {
    const i = S.step;
    if (S.replaying || D.done[i] || !DONE[i]()) return;
    D.done[i] = true;
    if (i === 2) {
      showEq('an');
      syncInsets();
    }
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
    if (S.acc >= HIEN_THI.nhipOdocGiay) {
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
          ['Hai chất', 'C₆H₆ · C₆H₅CH₃'],
          ['Thuốc thử', 'KMnO₄ 0,01 M'],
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
      ui.table.replaceChildren(bangKetQua(rows(S.step), BENCH[ui.bench].cols, S.step));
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
    return h(
      'p',
      { class: 'lk-where' },
      h('i', { class: 'lk-dot', style: `background:${b.color}` }),
      h('span', {}, h('b', { text: b.name + '. ' }), b.text, b.note ? ' ' + b.note : ''),
    );
  };

  /* Câu Kết luận từng bước chép nguyên văn từ mục 8 của đề (luật cứng #17, S22) */
  function conclusion(i) {
    switch (i) {
      case 0:
        return [
          'Phòng có 2 bàn thí nghiệm: bàn 1 khảo sát C₆H₆ và C₆H₅CH₃ với dung dịch KMnO₄ ở 25 °C và 70 °C; bàn 2 dùng kết quả đó để phân biệt hai mẫu không nhãn X và Y.',
          [
            'Hai ống trên cùng một bàn nhận cùng lượng KMnO₄, cùng được lắc hai lớp và cùng ngâm vào một cốc nước.',
            'Cốc thải, vòi nước và bình tia nước cất đặt ở mép phải mỗi bàn để rửa dụng cụ đúng quy trình.',
          ],
          'chưa biết từng bàn đặt dụng cụ gì và so sánh điều kiện nào.',
        ];
      case 1:
        return [
          'Trong ống tách hai lớp (arene không màu ở trên, dung dịch KMnO₄ ở dưới): khi ngâm ở 25 °C cả hai ống đều giữ màu tím suốt 240 s; khi ngâm ở 70 °C, ống C₆H₆ vẫn giữ màu tím, còn ống C₆H₅CH₃ mất hết màu tím ở lớp dưới sau 90,0 s, có vẩn nâu đen MnO₂ lắng một lớp mỏng.',
          [
            'Vòng benzene phẳng có hệ electron π bền nên C₆H₆ không bị dung dịch KMnO₄ oxi hoá cả khi làm nóng; ở C₆H₅CH₃, nhóm –CH₃ gắn trên vòng bị oxi hoá thành –COOK theo tỉ lệ 1 C₆H₅CH₃ : 2 KMnO₄.',
            '10 giọt (0,50 mL) KMnO₄ 0,01 M chứa 5,0 µmol KMnO₄, bị lượng dư C₆H₅CH₃ khử hết thành 5,0 µmol MnO₂↓ (0,43 mg) sau 90,0 s ở 70 °C (hoặc sau 180,0 s nếu thử ở 60 °C).',
          ],
          '',
        ];
      default:
        return [
          'Sau khi lắc với 10 giọt KMnO₄ 0,01 M và ngâm cốc nước 70 °C, mẫu có lớp dưới mất hết màu tím sau 90,0 s kèm vẩn nâu đen MnO₂ lắng một lớp mỏng (0,43 mg) là C₆H₅CH₃; mẫu giữ nguyên màu tím suốt 240 s là C₆H₆.',
          [
            'Ở 25 °C lớp KMnO₄ trong cả hai ống đều giữ màu tím nên phải làm nóng ở 70 °C mới phân biệt được C₆H₅CH₃ và C₆H₆.',
          ],
          '',
        ];
    }
  }

  function setBench(i, force) {
    const b = steps[i].bench;
    if (!b) return;
    if (!force && S.at[b] === i) return;
    S.at[b] = i;
    if (b === 'thu') {
      lab.setup('thu', { step: i });
    } else if (b === 'an') {
      lab.setup('an', { step: i, seed: D.seed });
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
    if (i === 2) {
      D.examOk = false;
      D.seed = (D.seed || seedPhien()) + 1;
    }
    setBench(i, true);
    showEq(steps[i].bench);
    syncInsets();
    shell.save();
    shell.refresh();
    shell.rerenderPanel();
    toast('Đã đặt lại màn về trạng thái ban đầu.');
  }

  function renderCard(i, host) {
    const s = steps[i];
    const isExam = i === 2;
    const done = !!D.done[i];
    const open = isExam ? done : (done || D.reveal[i]);
    const at = i === 0 ? S.tour : s.bench;
    put(
      host,
      ph('Bước này', `Bước ${i + 1}/${steps.length} · Câu hỏi → Làm thử → Kết luận`),
      h('div', { class: 'lk-step-head' }, h('span', { class: 'lk-num', text: String(i + 1) }), h('span', { class: 'lk-short', text: s.short })),
      h('h2', { class: 'lk-q', text: s.q }),
      at && where(at),
      i === 0 && S.tour && h(
        'div',
        { class: 'lk-cardfoot' },
        h('button', { class: 'lk-btn', type: 'button', onclick: () => { S.tour = null; focus(null); shell.refresh(); shell.rerenderPanel(); } }, '‹ Về toàn cảnh'),
      ),
      h(
        'div',
        { class: 'lk-task' },
        h('b', {}, 'Làm thử', h('span', { class: 'lk-status' + (done ? ' is-done' : ''), text: done ? 'Đã làm' : 'Chưa làm' })),
        h('p', { text: flat && i === 0 ? 'Chạm vào ô một bàn để xem dụng cụ trên bàn đó.' : s.todo }),
      ),
    );
    if (open) {
      const [main, points, without] = conclusion(i);
      put(
        host,
        h('div', { class: 'lk-concl' }, h('b', { text: 'Kết luận' }), h('p', { text: main })),
        h(
          'ul',
          { class: 'lk-ideas' },
          points.map((t) => h('li', { text: t })),
          without && h('li', { class: 'is-without', text: 'Bỏ bước này thì ' + without }),
        ),
      );
    }
    put(
      host,
      h(
        'div',
        { class: 'lk-cardfoot' },
        !open && !isExam && h('button', { class: 'lk-btn is-pri', type: 'button', onclick: () => { D.reveal[i] = true; shell.save(); shell.refresh(); } }, 'Hiện kết luận'),
        h('button', { class: 'lk-btn', type: 'button', onclick: () => resetStep(i) }, 'Đặt lại bước này'),
        done && !shell.uxMix && i < steps.length - 1 && h('button', { class: 'lk-btn', type: 'button', onclick: () => shell.go(i + 1) }, `Sang bước ${i + 2} ›`),
      ),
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
        lab.replay('thu', { dun: r.dun });
        S.at.thu = -1;
        S.replaying = false;
      },
      compareRows(list) {
        const r25 = list.find((r) => !r.solo && r.dun === NHIET_MAC_DINH);
        const r70 = list.find((r) => !r.solo && r.dun === NHIET_NONG);
        return r25 && r70 ? [r25, r70] : list.slice(-2);
      },
      knob: {
        rows: () => Object.entries(D.rows).flatMap(([step, list]) => list.map((r) => ({ ...r, step: Number(step), id: step + '/' + r.key }))),
        same: (r) => r.step === S.step && r.key === lab.benches[steps[S.step].bench]?.run?.row?.key,
      },
      cols: {
        nhiet: ['Nhiệt độ', (r) => r.nhiet],
        bz: ['Ống C₆H₆', (r) => r.bz],
        tol: ['Ống C₆H₅CH₃', (r) => r.tol],
        matMau: ['Mất màu sau', (r) => r.matMau],
        mauX: ['Mẫu X', (r) => r.mauX],
        mauY: ['Mẫu Y', (r) => r.mauY],
        nhanX: ['Nhãn X', (r) => r.nhanX || '—'],
        nhanY: ['Nhãn Y', (r) => r.nhanY || '—'],
      },
      nextAction(i) {
        if (i === 0) return { label: 'Quan sát bàn 1 · Thử với KMnO₄', act: () => pick('thu') };
        if (i === 2) {
          const B = lab.benches.an;
          const P = lab.proc('an');
          if (B && B.data && B.data.examSai && !P?.busy) {
            return { label: 'Làm lại để thử đề mới', act: () => lab.rinse('an') };
          }
          if (P && !P.busy && P.run && P.run.done && !B.st.du70) {
            return { label: 'Làm lại và chọn 70 °C', act: () => lab.rinse('an') };
          }
          if (P && !P.busy && !(P.run && !P.run.done)) {
            const ch = P.steps.find((s) => !s.done && s.can && s.options);
            if (ch) return { label: ch.label, opts: { bid: 'an', s: ch }, hint: '', act: () => {} };
          }
          return null;
        }
        const bid = steps[i].bench;
        if (bid && lab.proc(bid)?.rinse?.next && !D.done[i]) {
          return { label: 'Làm lại để chạy lượt nhiệt độ còn lại', act: () => lab.rinse(bid) };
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
      return i !== 2 || !!D.done[1];
    },
    renderCard,
    renderPanel,
    isDone(i) {
      return !!D.done[i];
    },
  };
}
