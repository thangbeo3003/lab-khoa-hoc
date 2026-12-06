/* Bài CHEM11-43 · Hợp chất carbonyl: phản ứng tráng bạc với thuốc thử Tollens (Hoá 11 · Chương 6 · Bài 23).
   Nối 3 bước của giáo án với bộ máy bàn 2D/3D dùng chung và khung MIX 5 vùng. */

import { h } from '../../shell/shell.js';
import { procList, bindSafeArea, vcard, benchCard, tuckHandles, zoomBox } from '../../shell/labui.js';
import { createLab } from '../../kit/labset.js';
import {
  meta, steps, MIX, lab as DECL,
  NHIET_MAC_DINH, NHIET_BAT_BUOC_NONG, NHIET_AN_NONG, MUC_NHIET_BAT_BUOC,
  HIEN_THI, CONG_THUC, EQ_CH3CHO, EQ_HCHO, seedPhien,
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
    : ['mauNhiet', 'ongExp', 'ongRef', 'xongSau'];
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
    inReplayRun: false,
  };

  const rows = (i) => D.rows[i] || (D.rows[i] = []);
  const duHaiLuotThu = () => MUC_NHIET_BAT_BUOC.every(
    (t) => rows(1).some((r) => !r.solo && r.chat === 'CH3CHO' && r.nhietSo === t),
  );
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
  setTimeout(makeThumbs, HIEN_THI.henAnhNho1Ms);
  setTimeout(makeThumbs, HIEN_THI.henAnhNho2Ms);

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
    if (S.replaying || S.inReplayRun || !text) return;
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
  function phuongTrinhBan(id) {
    if (id === 'thu') {
      const B = lab.benches.thu;
      const dungHcho = (B && B.data && B.data.mauExp === 'HCHO') || (B && B.st && B.st.nhoHcho);
      return dungHcho ? EQ_HCHO : EQ_CH3CHO;
    }
    return BENCH[id] ? BENCH[id].eq : '';
  }

  function showEq(id) {
    const b = id && BENCH[id];
    const anEq = id === 'an' && !D.done[2];
    eqCard.hidden = !b || anEq;
    if (eqCard.hidden) return;
    const cond = typeof b.cond === 'function' ? b.cond(lab.benches[id]) : b.cond;
    eqCard.replaceChildren(
      h('small', {}, h('i', { style: `background:${b.color}` }), b.name),
      h('b', { text: phuongTrinhBan(id) }),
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

  /* Làm lại ở bước 3 Sát hạch: tăng seed ra đề mới, ẩn lại eq và Kết luận, không bao giờ tự chuyển phần (CD11b) */
  lab.on('rinse', (bid) => {
    if (S.replaying) return;
    S.inReplayRun = false;
    if (bid === 'thu') {
      showEq('thu');
      syncInsets();
    } else if (bid === 'an' && S.step === 2) {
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
    if (S.replaying || S.inReplayRun) return;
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
      if (row.solo === 'tRef') {
        toast(`Ngâm ở ${row.nhietSo} °C xong: ống đối chứng CH₃COCH₃ ${row.ongRef}.`);
      } else if (row.solo === 'tExp') {
        const ct = CONG_THUC[row.chat || 'CH3CHO'];
        toast(
          row.xongSau !== '–'
            ? `Ngâm ở ${row.nhietSo} °C xong: ống thí nghiệm (${ct}) ${row.ongExp} sau ${row.xongSau}.`
            : `Ngâm ở ${row.nhietSo} °C xong: ống thí nghiệm (${ct}) ${row.ongExp}.`,
        );
      } else {
        const ct = CONG_THUC[row.chat || 'CH3CHO'];
        toast(
          row.xongSau !== '–'
            ? `Ngâm ở ${row.nhietSo} °C xong: ống CH₃COCH₃ vẫn trong suốt; ống ${ct} ${row.ongExp} sau ${row.xongSau}.`
            : `Ngâm ở ${row.nhietSo} °C xong: cả ống ${ct} lẫn ống CH₃COCH₃ đều chưa hiện lớp bạc.`,
        );
      }
    } else if (bid === 'an') {
      if (row.solo === 'tX' || row.solo === 'tY') {
        const ky = row.solo === 'tX' ? 'X' : 'Y';
        const ht = ky === 'X' ? row.mauX : row.mauY;
        toast(`Ngâm ở ${row.nhiet} xong: Mẫu ${ky} ${ht}. Cần chạy đủ hai ống X, Y ở ${NHIET_AN_NONG} °C để gán nhãn.`);
      } else {
        toast(
          row.nhietSo === NHIET_AN_NONG
            ? `Đã ngâm xong ở ${NHIET_AN_NONG} °C: quan sát thành hai ống X, Y rồi gán nhãn cho cả hai ống.`
            : `Ở ${NHIET_MAC_DINH} °C cả hai ống X, Y đều chưa xuất hiện lớp bạc. Hãy bấm Làm lại và chọn ${NHIET_AN_NONG} °C.`,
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
      const curKey = `${B.opts.seed ?? B.data.seed}:${B.level.nhiet ?? NHIET_MAC_DINH}`;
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
    if (S.replaying || S.inReplayRun || D.done[i] || !DONE[i]()) return;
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
    if (cam0 && resetBtn.hidden && stage.camera.position.distanceTo(cam0) > HIEN_THI.nguongXoayCam) {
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
        big: String(TOUR.length),
        unit: 'bàn thí nghiệm',
        cells: [
          ['Khảo sát', 'CH₃CHO · HCHO · CH₃COCH₃'],
          ['Thuốc thử', '[Ag(NH₃)₂]OH (pha ngay)'],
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

  /* Câu Kết luận từng bước chép nguyên văn từ mục 8 của đề thiet_ke_bai/CHEM11-43.md (luật cứng #17, S22) */
  function conclusion(i) {
    switch (i) {
      case 0:
        return [
          'Phòng có 2 bàn thí nghiệm: bàn 1 so sánh aldehyde (CH₃CHO, HCHO) và ketone đối chứng (CH₃COCH₃) với thuốc thử Tollens ở các mức nhiệt độ cốc nước; bàn 2 dùng phản ứng đó để phân biệt hai mẫu mất nhãn X và Y.',
          [
            'Hai ống trên cùng một bàn chứa sẵn cùng thể tích dung dịch, nhận cùng số giọt mẫu hoặc thuốc thử và cùng ngâm vào một cốc nước.',
            'Cốc thải, vòi nước và bình tia nước cất đặt ở mép phải mỗi bàn để thu hồi dịch bạc và rửa dụng cụ ngay sau thí nghiệm.',
          ],
          'chưa biết từng bàn đặt dụng cụ gì và so sánh điều kiện nào.',
        ];
      case 1:
        return [
          'Khi ngâm ở 25 °C trong 180 s, cả ống aldehyde lẫn ống CH₃COCH₃ đều chưa hiện lớp bạc; khi ngâm nóng ở 60 °C (hoặc 70 °C), ống CH₃COCH₃ vẫn trong suốt, còn ống CH₃CHO phủ lớp bạc sáng trên thành ống (2,70 mg Ag, xong sau 120,0 s ở 60 °C và 75,0 s ở 70 °C; nếu thử HCHO cùng số mol thì xong sớm hơn và cho 5,39 mg Ag).',
          [
            'Chỉ hợp chất có nhóm –CHO mới khử được ion phức [Ag(NH₃)₂]⁺ thành Ag kim loại bám lên thành ống khi đun cách thuỷ; CH₃CHO phản ứng theo tỉ lệ 1 : 2 Ag, còn HCHO có hai nguyên tử H gắn vào nhóm >C=O nên phản ứng tới tỉ lệ 1 : 4 Ag.',
            'Ketone CH₃COCH₃ có nhóm >C=O gắn giữa hai gốc –CH₃ nên không bị thuốc thử Tollens oxi hoá ở mọi mức nhiệt khảo sát.',
          ],
          '',
        ];
      default:
        return [
          'Sau khi thêm 10 giọt [Ag(NH₃)₂]OH 0,10 M và ngâm cách thuỷ ở 65 °C, mẫu phủ lớp bạc sáng trên thành ống sau 100,0 s (4,31 mg Ag) là CH₃CHO; mẫu giữ nguyên dung dịch trong suốt suốt 180 s là CH₃COCH₃.',
          [
            'Ở 25 °C cả hai ống đều chưa xuất hiện lớp bạc trong cửa sổ theo dõi nên phải ngâm nước nóng 65 °C mới phân biệt được CH₃CHO với CH₃COCH₃.',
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
    S.inReplayRun = false;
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
        S.inReplayRun = true;
        const lv = r.level || {
          ...(r.chat === 'HCHO' ? { nhoHcho: true } : { nhoCh3cho: true }),
          nhiet: r.nhietSo ?? NHIET_MAC_DINH,
        };
        lab.replay('thu', lv);
        showEq('thu');
        syncInsets();
        S.at.thu = -1;
        S.replaying = false;
      },
      compareRows(list) {
        const r25 = list.find((r) => !r.solo && r.chat === 'CH3CHO' && r.nhietSo === NHIET_MAC_DINH);
        const r60 = list.find((r) => !r.solo && r.chat === 'CH3CHO' && r.nhietSo === NHIET_BAT_BUOC_NONG);
        return r25 && r60 ? [r25, r60] : list.slice(-2);
      },
      knob: {
        rows: () => Object.entries(D.rows).flatMap(([step, list]) => list.map((r) => ({ ...r, step: Number(step), id: step + '/' + r.key }))),
        same: (r) => r.step === S.step && r.key === lab.benches[steps[S.step].bench]?.run?.row?.key,
      },
      cols: {
        mauNhiet: ['Mẫu thử · nhiệt độ', (r) => r.mauNhiet],
        ongExp: ['Ống thí nghiệm', (r) => r.ongExp],
        ongRef: ['Ống CH₃COCH₃', (r) => r.ongRef],
        xongSau: ['Xong bạc sau', (r) => r.xongSau],
        nhiet: ['Nhiệt độ', (r) => r.nhiet],
        mauX: ['Mẫu X', (r) => r.mauX],
        mauY: ['Mẫu Y', (r) => r.mauY],
        nhanX: ['Nhãn X', (r) => r.nhanX || '—'],
        nhanY: ['Nhãn Y', (r) => r.nhanY || '—'],
      },
      nextAction(i) {
        if (i === 0) return { label: 'Quan sát bàn 1 · Thuốc thử Tollens', act: () => pick('thu') };
        if (i === 2) {
          const B = lab.benches.an;
          const P = lab.proc('an');
          if (B && B.data && B.data.examSai && !P?.busy) {
            return { label: 'Làm lại để thử đề mới', act: () => lab.rinse('an') };
          }
          if (P && !P.busy && P.run && P.run.done && !B.st.du65) {
            return { label: `Làm lại và chọn ${NHIET_AN_NONG} °C`, act: () => lab.rinse('an') };
          }
          if (P && !P.busy && !(P.run && !P.run.done)) {
            const ch = P.steps.find((s) => !s.done && s.can && s.options);
            if (ch) return { label: ch.label, opts: { bid: 'an', s: ch }, hint: '', act: () => {} };
          }
          return null;
        }
        const bid = steps[i].bench;
        if (bid && lab.proc(bid)?.rinse?.next && !D.done[i]) {
          return { label: 'Làm lại để chạy lượt bắt buộc còn lại', act: () => lab.rinse(bid) };
        }
        return null;
      },
    },
    enter(i) {
      S.step = i;
      S.ui = null;
      S.inReplayRun = false;
      toastT = 0;
      toastEl.hidden = true;
      lab.setHands(i !== 0, 'Bước 1 chỉ xem phòng. Sang bước của bàn này để tự tay làm thí nghiệm.');
      setBench(i);
      focus(i === 0 ? S.tour : steps[i].bench);
      if (i === 0 && !Object.keys(S.thumbs).length) setTimeout(makeThumbs, HIEN_THI.henAnhNhoVaoMs);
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
