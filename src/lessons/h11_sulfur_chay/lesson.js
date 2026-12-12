/* Nối lộ trình 3 bước và khung MIX của bài CHEM11-20 (Sulfur cháy trong không khí và trong oxygen) với bàn thí nghiệm tủ hút họ G3.
   Chú thích chèn giữa dòng nhiều lệnh chỉ dùng cú pháp khối. */

import { h } from '../../shell/shell.js';
import { procList, resultTable, bindSafeArea, vcard, benchCard, tuckHandles, zoomBox } from '../../shell/labui.js';
import { createLab } from '../../kit/labset.js';
import { meta, steps, MIX, lab as DECL, VIEC_BUOC_2, VIEC_BUOC_3 } from './giao_an.js';
import { EQ_CHAY, MUC_O2_2, MUC_S_2, duDieuKienB2, seedDauPhien, seedMoi } from './model.js';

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
    satSeed: seedDauPhien(),
    satDatLuot: false,
  };
  const rows = (i) => D.rows[i] || (D.rows[i] = []);

  function makeThumbs() {
    if (S.step !== 0 || shown || cam0) return;
    const ins = syncInsets.insets();
    TOUR.forEach((id) => {
      S.thumbs[id] = lab.snapshot(id, ins);
    });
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
  stage.onFrame((dt) => {
    lab.update(dt);
    tick(dt);
  });

  let toastT = 0;
  const toast = (text) => {
    if (!text) return;
    toastEl.textContent = text;
    toastEl.hidden = false;
    toastT = 5.5;
  };

  const tagBtn = h(
    'button',
    {
      class: 'lk-btn lk-act is-on',
      type: 'button',
      'aria-pressed': 'true',
      onclick: () => {
        S.tags = !S.tags;
        tagBtn.classList.toggle('is-on', S.tags);
        tagBtn.setAttribute('aria-pressed', String(S.tags));
        lab.setNames(S.tags, false);
      },
    },
    'Tên dụng cụ',
  );
  shell.els.actions.append(tagBtn);

  const syncInsets = bindSafeArea(shell, stage, () => (eqCard.hidden ? 0 : eqCard.offsetHeight));
  tuckHandles(shell, () => requestAnimationFrame(() => syncInsets()));
  zoomBox(lab, shell.els.stage);

  let shown = null;
  function eqTheoBuoc(bid) {
    const b = BENCH[bid];
    if (S.step === 0) return [b.eq, b.cond];
    if (S.step === 2) {
      const eq = S.satDatLuot ? EQ_CHAY : '';
      return [eq, steps[2].cond];
    }
    return [steps[1].eq, steps[1].cond];
  }

  function showEq(id) {
    const b = id && BENCH[id];
    if (!b) {
      eqCard.hidden = true;
      return;
    }
    const [eqText, cond] = eqTheoBuoc(id);
    eqCard.hidden = false;
    eqCard.replaceChildren(
      h('small', {}, h('i', { style: `background:${b.color}` }), b.name),
      eqText && h('b', { text: eqText }),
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

  function ghiDongB2(B) {
    const row = BENCH.lua.chem.row(B);
    row.at = Date.now();
    const list = rows(1);
    const idx = list.findIndex((r) => r.key === row.key);
    if (idx >= 0) list[idx] = row;
    else list.push(row);
    if (list.length > 9) list.shift();
    const was = !!D.done[1];
    shell.save();
    syncTable();
    syncRead();
    check();
    if (was) shell.refresh();
    toast(`Đã ghi lượt ${row.cond}: ${row.exp}, tắt sau ${row.ref} (${row.ratio}).`);
  }

  function dongBoBangB3(B) {
    if (!B.st.tatDen3) return;
    const row = BENCH.lua.chem.row(B);
    row.at = Date.now();
    D.rows[2] = [row];
    shell.save();
    syncTable();
    syncRead();
  }

  BENCH.lua.onHoanTatB2 = (B) => {
    if (S.step !== 1) return;
    ghiDongB2(B);
  };

  BENCH.lua.onKhoiTaoB3 = () => {
    D.rows[2] = [];
    S.satDatLuot = false;
    D.reveal[2] = false;
    if (shown === 'lua') showEq('lua');
    if (S.step === 2) shell.refresh();
  };

  BENCH.lua.onCapNhatBangB3 = (B) => {
    if (S.step !== 2) return;
    dongBoBangB3(B);
  };

  BENCH.lua.onChamB3 = (B, dat) => {
    if (S.step !== 2) return;
    S.satDatLuot = !!dat;
    dongBoBangB3(B);
    showEq(shown);
    syncProc();
    if (dat) {
      check();
      shell.refresh();
      shell.rerenderPanel();
      toast('ĐẠT Sát hạch: đã xác định chính xác bình không khí (21 % O₂) và bình O₂ (100 % O₂).');
    } else {
      shell.refresh();
      shell.rerenderPanel();
    }
  };

  lab.on('pick', pick);
  lab.on('say', toast);
  lab.on('rinse', (bid) => {
    const B = lab.benches[bid];
    if (!B) return;
    /* An toàn G3.5: tắt ngọn lửa đèn khí và dập lửa trên muôi trước khi dọn rửa dụng cụ */
    if (B.data.denBat) {
      B.ngonLua('burner', 0);
      B.tag('burner', 'Đèn khí · tắt');
      B.data.denBat = false;
    }
    B.ngonLua('deflag', 0);
    if (S.step === 2) {
      S.satSeed = seedMoi(S.satSeed);
      B.opts.seed = S.satSeed;
      S.satDatLuot = false;
      D.reveal[2] = false;
      D.rows[2] = [];
      shell.save();
      if (shown === 'lua') showEq('lua');
      shell.refresh();
    }
  });

  lab.on('change', (bid) => {
    if (shown === bid) showEq(bid);
    if (S.ui && S.ui.bench === bid) {
      syncProc();
      syncTable();
      syncRead();
    }
    if (steps[S.step] && steps[S.step].bench === bid) check();
  });

  const DONE = [
    () => S.moved || S.picks.size > 0,
    () => duDieuKienB2(rows(1)),
    () => !!S.satDatLuot,
  ];

  function canEnter(i) {
    if (i === 2) return !!D.done[1];
    return true;
  }

  function check() {
    const i = S.step;
    if (D.done[i] || !DONE[i]()) return;
    D.done[i] = true;
    shell.save();
    shell.refresh();
  }

  function tick(dt) {
    if (toastT > 0) {
      toastT -= dt;
      if (toastT <= 0) toastEl.hidden = true;
    }
    if (cam0 && resetBtn.hidden && stage.camera && stage.camera.position.distanceTo(cam0) > 0.08) {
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
    if (i === 0) {
      return {
        label: 'Phòng thí nghiệm hôm nay có',
        big: '1',
        unit: 'bàn tủ hút',
        cells: [
          ['Đối chứng khí', '21 % với 100 % O₂'],
          ['Đo thời gian', 'đồng hồ bấm giây'],
          ['Đã xem', `${TOUR.filter((id) => S.picks.has(id)).length}/${TOUR.length}`],
        ],
      };
    }
    const b = steps[i].bench;
    return BENCH[b].chem.read(lab.benches[b]);
  }

  function syncRead() {
    const ui = S.ui;
    if (!ui) return;
    const r = readout(S.step);
    ui.label.textContent = r.label;
    ui.big.textContent = r.big;
    ui.unit.textContent = r.unit ? ' ' + r.unit : '';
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
    if (!ui || !ui.table) return;
    ui.table.replaceChildren(resultTable(rows(S.step), steps[S.step].cols || BENCH[ui.bench].cols));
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
      ph('Bảng điều khiển', b ? 'Tay làm trên bàn, hoặc bấm nút cùng số' : 'Chạm vào bàn có tủ hút để tới gần'),
      h('div', { class: 'lk-read' }, label, h('div', {}, big, unit)),
      h('div', { class: 'lk-vcards' }, cells.map((c) => c.el)),
      i === 0 &&
        h(
          'ul',
          { class: 'lk-blist' },
          TOUR.map((id) =>
            benchCard({
              name: BENCH[id].name,
              color: BENCH[id].color,
              done: S.picks.has(id),
              on: S.tour === id,
              thumb: S.thumbs[id],
              onPick: () => pick(id),
              text: BENCH[id].cond,
            }),
          ),
        ),
      b && [
        h('h3', { class: 'lk-sub', text: 'Việc của bàn này' }),
        proc,
        h('div', { class: 'lk-box' }, h('h3', { text: 'Bảng kết quả' }), table),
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

  function conclusion(i) {
    switch (i) {
      case 0:
        return [
          'Phòng thí nghiệm bố trí bàn đốt chất rắn đặt bên trong tủ hút có quạt hút khí độc SO₂, gồm kệ đựng lọ bột S vàng, đèn khí, muôi đốt có đĩa chắn miệng bình, bình thu khí đậy nắp kính và đồng hồ bấm giây.',
          [
            'Mọi lượt đốt S đều bắt buộc bật quạt tủ hút trước khi lấy mẫu và châm đèn khí, đậy kín nắp bình khi theo dõi và tắt đèn khí khi xong lượt.',
            'Xong mỗi lượt bấm Làm lại để tráng sạch SO₂ trong bình thu khí đổ vào cốc thải trước khi chạy lượt đối chứng tiếp theo.',
          ],
          '',
        ];
      case 1:
        return [
          'Cùng một lượng S cháy hết (0,05 g hoặc 0,10 g) đốt trong bình 500 mL đậy nắp, ở không khí (21 % O₂) S cháy êm với ngọn lửa xanh nhạt (0,05 g cháy 9,3 s; 0,10 g cháy 18,6 s), còn trong O₂ tinh khiết (100 % O₂) S bùng cháy ngọn lửa xanh sáng mạnh nhanh hơn hẳn (0,05 g cháy 1,9 s; 0,10 g cháy 3,9 s).',
          [
            'Hàm lượng O₂ càng cao thì mật độ phân tử O₂ tiếp xúc với S nóng chảy càng lớn nên tốc độ cháy càng nhanh và ngọn lửa càng sáng mạnh.',
            'Trong bình 100 % O₂ dư, tăng lượng S từ 0,05 g lên 0,10 g và 0,20 g thì mẫu S đều cháy hết nhưng thời gian cháy dài hơn (1,9 → 3,9 → 7,8 s); riêng trong bình 500 mL không khí kín (21 % O₂, theo phương trình S + O₂ → SO₂ lượng O₂ trong bình chỉ có 4,24 mmol, đủ đốt khoảng 0,14 g S), khi lấy 0,20 g S (6,24 mmol) thì thiếu O₂ nên ngọn lửa yếu dần rồi tắt và trên muôi còn S vàng dư.',
          ],
          '',
        ];
      default:
        return [
          'Khi đốt cùng 0,04 g S trong bình 300 mL đậy nắp, bình làm S bùng cháy ngọn lửa xanh sáng mạnh và hết nhanh sau 1,6 s là bình chứa O₂ (100 % O₂); bình chỉ giữ ngọn lửa xanh nhạt cháy êm suốt 7,4 s là bình chứa không khí (21 % O₂).',
          [
            'Sự chênh lệch rõ rệt về độ sáng ngọn lửa và tốc độ cháy của cùng 0,04 g S cho phép phân biệt trực tiếp bình O₂ tinh khiết với bình không khí.',
            'Cả hai phép thử đều sinh khí SO₂ mùi hắc độc hại nên phải bật quạt tủ hút trước khi đốt, đậy nắp bình và tắt đèn khí trước khi kết luận.',
          ],
          '',
        ];
    }
  }

  function resetStep(i) {
    if (i === 2) {
      S.satSeed = seedMoi(S.satSeed);
      S.satDatLuot = false;
    } else {
      D.done[i] = false;
    }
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
    toast(i === 2 ? 'Đã đặt lại bước Sát hạch với cặp bình khí mất nhãn mới.' : 'Đã đặt lại bước: bàn về trạng thái đầu của bước này.');
  }

  function renderCard(i, host) {
    const s = steps[i];
    const done = !!D.done[i];
    /* Bước 3 Sát hạch (i === 2) không có nút Hiện kết luận và chỉ mở Kết luận khi lượt hiện tại chấm đạt (CH5) */
    const open = i === 2 ? !!S.satDatLuot : done || !!D.reveal[i];
    const at = i === 0 ? S.tour : s.bench;
    put(
      host,
      ph('Bước này', `Bước ${i + 1}/${steps.length} · Câu hỏi → Làm thử → Kết luận`),
      h('div', { class: 'lk-step-head' }, h('span', { class: 'lk-num', text: String(i + 1) }), h('span', { class: 'lk-short', text: s.short })),
      h('h2', { class: 'lk-q', text: s.q }),
      at && where(at),
      i === 0 &&
        S.tour &&
        h(
          'div',
          { class: 'lk-cardfoot' },
          h(
            'button',
            {
              class: 'lk-btn',
              type: 'button',
              onclick: () => {
                S.tour = null;
                focus(null);
                shell.refresh();
                shell.rerenderPanel();
              },
            },
            '‹ Về toàn cảnh',
          ),
        ),
      h(
        'div',
        { class: 'lk-task' },
        h('b', {}, 'Làm thử', h('span', { class: 'lk-status' + (done ? ' is-done' : ''), text: done ? 'Đã làm' : 'Chưa làm' })),
        h('p', { text: flat && i === 0 ? 'Chạm vào hình bàn có tủ hút để xem dụng cụ đốt S.' : s.todo }),
      ),
    );
    if (open) {
      const [main, points, without] = conclusion(i);
      put(
        host,
        h('div', { class: 'lk-concl' }, h('b', { text: 'Kết luận' }), h('p', { text: main })),
        h('ul', { class: 'lk-ideas' }, points.map((t) => h('li', { text: t })), without && h('li', { class: 'is-without', text: 'Bỏ bước này thì ' + without })),
      );
    }
    put(
      host,
      h(
        'div',
        { class: 'lk-cardfoot' },
        i !== 2 &&
          !open &&
          h(
            'button',
            {
              class: 'lk-btn is-pri',
              type: 'button',
              onclick: () => {
                D.reveal[i] = true;
                shell.save();
                shell.refresh();
              },
            },
            'Hiện kết luận',
          ),
        h('button', { class: 'lk-btn', type: 'button', onclick: () => resetStep(i) }, 'Đặt lại bước này'),
        done && !shell.uxMix && i < steps.length - 1 && h('button', { class: 'lk-btn', type: 'button', onclick: () => shell.go(i + 1) }, `Sang bước ${i + 2} ›`),
      ),
    );
    requestAnimationFrame(syncInsets);
  }

  function setBench(i, force = false) {
    const b = steps[i].bench;
    if (!b) return;
    if (!force && S.at[b] === i) return;
    S.at[b] = i;

    const laSat = i === 2;
    VIEC_BUOC_2.forEach((sid) => lab.enable('lua', sid, !laSat));
    VIEC_BUOC_3.forEach((sid) => lab.enable('lua', sid, laSat));
    if (laSat) {
      S.satDatLuot = false;
      D.reveal[2] = false;
      lab.setup('lua', { step: 2, seed: S.satSeed });
    } else {
      lab.setup('lua', { step: 1, seed: null });
    }
  }

  const latestRow = (i) => {
    const list = rows(i);
    return list.length ? list[list.length - 1] : null;
  };

  const COLS_MIX = {
    b2_c1: ['% O₂ · lượng S', (r) => (r.cols ? r.cols[0] : r.cond)],
    b2_c2: ['Ngọn lửa trong bình', (r) => (r.cols ? r.cols[1] : r.exp)],
    b2_c3: ['Thời gian cháy (s)', (r) => (r.cols ? r.cols[2] : r.ref)],
    b2_c4: ['Mẫu S trên muôi', (r) => (r.cols ? r.cols[3] : r.ratio)],
    b3_c1: ['Bình X (lửa · t)', (r) => (r.cols ? r.cols[0] : r.c1)],
    b3_c2: ['Bình Y (lửa · t)', (r) => (r.cols ? r.cols[1] : r.c2)],
    b3_c3: ['Nhãn X', (r) => (r.cols ? r.cols[2] : r.c3)],
    b3_c4: ['Nhãn Y', (r) => (r.cols ? r.cols[3] : r.c4)],
    b3_c5: ['Kết quả', (r) => (r.cols ? r.cols[4] : r.c5)],
  };

  return {
    lab,
    state: S,
    canEnter,
    mix: {
      bid: () => steps[S.step].bench,
      reset: resetStep,
      replay(i) {
        const r = i === 1 && latestRow(1);
        if (!r || !lab.preset) return;
        VIEC_BUOC_2.forEach((sid) => lab.enable('lua', sid, true));
        VIEC_BUOC_3.forEach((sid) => lab.enable('lua', sid, false));
        lab.setup('lua', { step: 1, seed: null });
        const iO2 = Math.max(0, MUC_O2_2.indexOf(r.pO2));
        const iS = Math.max(0, MUC_S_2.findIndex((m) => Math.abs(m - r.mS) < 1e-6));
        lab.preset('lua', [
          ['chonO2_2', iO2],
          ['chonS2', iS],
          ['batQuat2'],
          ['xucS2'],
          ['chamDen2'],
          ['dotNgoai2'],
          ['haBinh2'],
          ['tatDen2'],
        ]);
        S.at.lua = -1;
      },
      knob: {
        rows: () =>
          [1, 2].flatMap((stepIdx) =>
            rows(stepIdx).map((r, k) => ({
              ...r,
              step: stepIdx,
              id: `${stepIdx}/${r.key}_${k}`,
            })),
          ),
        same: (r) => {
          const B = lab.benches.lua;
          if (!B) return false;
          if (S.step === 1 && r.step === 1) {
            return r.pO2 === B.level.pO2 && Math.abs(r.mS - B.level.mS) < 1e-6 && !!B.data.daTatDen2;
          }
          if (S.step === 2 && r.step === 2) return true;
          return false;
        },
      },
      compareRows: (rs) => rs.slice(-2),
      cols: COLS_MIX,
      nextAction(i) {
        if (i === 0) return { label: 'Quan sát bàn đốt sulfur trong tủ hút', act: () => pick('lua') };
        const B = lab.benches.lua;
        if (!B) return null;
        const pr = lab.proc('lua');
        if (pr && pr.busy) return { label: 'Đang thao tác…', disabled: true };
        if (i === 1 && B.data.daTatDen2 && !D.done[1]) {
          return { label: 'Làm lại để thử cặp đối chứng tiếp theo', act: () => lab.rinse('lua') };
        }
        if (i === 2 && B.data.khoaGan) {
          return { label: 'Làm lại để thử đề mới', act: () => lab.rinse('lua') };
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
    renderCard,
    renderPanel,
    isDone(i) {
      return !!D.done[i];
    },
  };
}
