// Bài CHEM10-03 · Nhiệt lượng kế: biến thiên enthalpy (Hoá 10 · Bài 17).
// Nối 5 bước của giao_an.js với phòng thí nghiệm 2D/3D dùng chung, đồ thị RunGraph T–t và khung lộ trình MIX.

import { h, fmt } from '../../shell/shell.js';
import { RunGraph } from '../../shell/graph.js';
import { procList, bindSafeArea, vcard, benchCard, tuckHandles, zoomBox } from '../../shell/labui.js';
import { createLab } from '../../kit/labset.js';
import {
  meta, steps, MIX, lab as DECL,
  COLS_BY_STEP, F_LOSS_FOAM, F_LOSS_GLASS, T0_TH, T0_SH,
  V_NA_B2, V_HCL_B2, C_HCL, C_NA_REF, C_NA_EXP, C_NA_ALL,
  V_H2O_B3, M_SALT_REF, M_SALT_OPTS,
  V_NA_B4, V_HCL_B4, C_NA_B4,
  V_NA_B5, V_HCL_OPTS,
  WINDOW, GRAPH_CFG, MAU, HIEN_THI, CH4_LOI,
  trungHoa, hoaTanNH4NO3, duongCong,
  mucTieu, seedMoi, seedPhien, cauHoiSat,
} from './giao_an.js';

export { meta, steps, MIX };

const flat = new URLSearchParams(location.search).get('mode') === '2d';
const { createLab2d } = flat ? await import('../../flat/labset2d.js') : {};

const BENCH = Object.fromEntries(DECL.benches.map((b) => [b.id, b]));
const TOUR = DECL.benches.map((b) => b.id);

const COT_KEYS = {
  1: ['naohTn', 'tCuoi', 'dT', 'drH'],
  2: ['mMuoi', 'tCuoi', 'dT', 'dH'],
  3: ['loaiCoc', 'tDinh', 'dTDinh', 'drHDo', 'lechPct'],
  4: ['phaTron', 'tCuoi', 'dT', 'mucTieu'],
};

function bangKetQua(list, cols, stepIdx) {
  if (!list.length) {
    return h('p', { class: 'lk-msg', text: 'Chưa có lượt chạy nào hoàn thành. Làm từng việc trên bàn để ghi nhận.' });
  }
  const keys = COT_KEYS[stepIdx] || [];
  return h(
    'table',
    { class: 'lk-table' },
    h('thead', {}, h('tr', {}, cols.map((c) => h('th', { text: c })))),
    h('tbody', {}, list.map((r) => h('tr', {}, keys.map((k) => h('td', { text: r[k] || '—' }))))),
  );
}

export function createLesson(shell) {
  const lab = (flat ? createLab2d : createLab)(shell.els.stage, DECL);
  const stage = lab.stage;
  import('../../kiem/kiem_bo_cuc.js').then((m) => m.ganKiemBoCuc(lab));
  shell.els.stage.closest('.lk').classList.add('is-v3');

  const D = shell.state.data;
  D.done = D.done || {};
  D.reveal = D.reveal || {};
  D.picks = D.picks || [];
  D.rows = D.rows || {};
  D.satOkLuot = !!D.satOkLuot;
  if (!Number.isInteger(D.seed) || D.seed < 1) {
    D.seed = seedPhien();
    shell.save();
  }
  steps[4].q = cauHoiSat(D.seed);
  shell.state.step = 0;

  const S = {
    step: 0,
    picks: new Set(D.picks),
    tour: null,
    tags: true,
    at: {},
    thumbs: {},
    ui: null,
    mixGraph: null,
    mixGraphTitle: null,
    acc: 0,
    moved: false,
    replaying: false,
  };

  const rows = (i) => D.rows[i] || (D.rows[i] = []);
  const tienHanhXong = () => !!(D.done[1] && D.done[2] && D.done[3]);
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
  setTimeout(makeThumbs, HIEN_THI.thumbMs[0]);
  setTimeout(makeThumbs, HIEN_THI.thumbMs[1]);

  const eqCard = h('div', { class: 'lk-eqcard is-bottom', hidden: true });
  const toastEl = h('div', { class: 'lk-toast', hidden: true, role: 'status' });
  const resetBtn = h('button', { class: 'lk-btn lk-reset', type: 'button', hidden: true, onclick: () => stage.resetView() }, '⟲ Về góc chuẩn');
  shell.els.stage.append(eqCard, toastEl, resetBtn);

  let cam0 = null;
  let toastT = 0;
  stage.setMoveHandler((moved) => {
    cam0 = moved ? stage.camera.position.clone() : null;
    resetBtn.hidden = true;
  });
  stage.onFrame((dt) => {
    lab.update(dt);
    tick(dt);
  });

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
  zoomBox(lab, shell.els.stage); /* Thanh phóng to hiện ở cả 2D và 3D */

  let shown = null;
  function showEq(id) {
    const b = id && BENCH[id];
    eqCard.hidden = !b;
    if (!b) return;
    const B = lab.benches[id];
    const eqText = (steps[S.step] && steps[S.step].bench === id && steps[S.step].eq) || b.eq;
    const cond = typeof b.cond === 'function' ? b.cond(B) : b.cond;
    eqCard.replaceChildren(
      ...[
        h('small', {}, h('i', { style: `background:${b.color}` }), b.name),
        eqText && h('b', { text: eqText }),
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
  lab.on('say', (t) => toast(t, HIEN_THI.toastSayGiay));
  lab.on('mark', (_bid, m) => { if (m.say) toast(m.say, HIEN_THI.toastGiay); });

  // Làm lại không tự chuyển phần (CD11b); ở bước 5 mọi lần Làm lại đều đổi sang seed mới (CH4)
  lab.on('rinse', (bid) => {
    if (S.replaying) return;
    if (bid === 'trung_hoa' && S.step === 4) {
      const B = lab.benches.trung_hoa;
      D.seed = seedMoi(D.seed);
      steps[4].q = cauHoiSat(D.seed);
      D.satOkLuot = false;
      D.reveal[4] = false;
      B.opts.step = 5;
      B.opts.seed = D.seed;
      if (B.data) B.data.seed = D.seed;
      showEq('trung_hoa');
      syncInsets();
      shell.save();
      syncTable();
      syncRead();
      syncGraph();
      shell.refresh();
      return;
    }
    if (shown === bid) {
      showEq(bid);
      syncInsets();
    }
    syncRead();
    syncGraph();
  });

  lab.on('done', (bid, row) => {
    if (S.replaying) return;
    const i = S.step;
    if (steps[i].bench !== bid || !row) return;
    const now = Date.now();
    if (i === 3 && Array.isArray(row.items)) {
      D.rows[3] = row.items.map((it) => ({ ...it, at: now }));
    } else {
      row.at = now;
      const list = rows(i);
      const idx = list.findIndex((r) => r.key === row.key);
      if (idx >= 0) list[idx] = row;
      else list.push(row);
      if (list.length > HIEN_THI.toiDaDongBang) list.shift();
    }

    if (i === 4) {
      if (row.dat) {
        D.satOkLuot = true;
        D.satDatRow = row;
        D.done[4] = true;
        toast(`ĐẠT: nhiệt độ cuối ${row.tCuoi} (${row.dT}) rơi đúng khoảng mục tiêu ${fmt(row.mtLo, 1)}–${fmt(row.mtHi, 1)} °C.`);
      } else {
        D.satOkLuot = false;
        toast(CH4_LOI);
      }
    } else if (i === 1) {
      toast(`Xong: NaOH ${fmt(row.cNa, 1)} M tăng lên ${row.tCuoi} (${row.dT}), đối chứng ${fmt(C_NA_REF, 1)} M đạt ${fmt(row.tRefSo, 1)} °C; ΔrH = ${row.drH}.`);
    } else if (i === 2) {
      toast(`Xong: hoà tan ${row.mMuoi} NH₄NO₃ làm dung dịch hạ xuống ${row.tCuoi} (${row.dT}), đối chứng H₂O giữ ${fmt(T0_TH, 1)} °C; ΔH = ${row.dH}.`);
    } else if (i === 3) {
      const [xop, tt] = row.items;
      toast(`Xong: cốc xốp đạt đỉnh ${xop.tDinh} (ΔrH = ${xop.drHDo}); cốc thuỷ tinh chỉ lên đỉnh ${tt.tDinh} rồi nguội còn ${fmt(row.t60Exp, 1)} °C (ΔrH đo = ${tt.drHDo}, lệch ${tt.lechPct}).`);
    }

    shell.save();
    syncTable();
    syncRead();
    syncGraph();
    check();
    shell.refresh();
  });

  lab.on('change', (bid) => {
    if (S.replaying) return;
    if (shown === bid) showEq(bid);
    if (S.ui && S.ui.bench === bid) syncProc();
    syncRead();
    syncGraph();
  });

  const DONE = [
    () => S.moved || S.picks.size > 0,
    () => C_NA_EXP.every((c) => rows(1).some((r) => r.cNa === c)),
    () => M_SALT_OPTS.every((m) => rows(2).some((r) => r.mSalt === m)),
    () => rows(3).length >= 1,
    () => !!D.satOkLuot || !!D.done[4],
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
    if (cam0 && resetBtn.hidden && stage.camera.position.distanceTo(cam0) > HIEN_THI.camMoveDist) {
      resetBtn.hidden = false;
      if (S.step === 0) { S.moved = true; check(); }
    }
    S.acc += dt;
    if (S.acc >= HIEN_THI.nhipOdocGiay) {
      S.acc = 0;
      syncRead();
      if (steps[S.step]?.bench) {
        const B = lab.benches[steps[S.step].bench];
        if (B && B.run && !B.run.done) syncGraph();
      }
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
          ['Tiến hành', '3 thí nghiệm độc lập'],
          ['Vận dụng', 'đạt T mục tiêu ở 20 °C'],
          ['Đã xem', `${TOUR.filter((id) => S.picks.has(id)).length}/${TOUR.length}`],
        ],
      };
    }
    return BENCH[b].chem.read(lab.benches[b]);
  }

  // Dựng dữ liệu đường T–t cho bước đang mở (cả bảng điều khiển và tab Đồ thị bên phải)
  function graphDataForStep(i) {
    const idx = i === 0 ? 1 : i;
    if (idx === 1) {
      const B = lab.benches.trung_hoa;
      const onStep = S.step === 1 && B && B.opts.step !== 5 && !!B.run;
      const curCNa = onStep ? (B.level.cNa ?? C_NA_EXP[0]) : null;
      const series = [];
      if (onStep) {
        const tCut = Math.min(B.run.t, WINDOW);
        const kqExp = trungHoa(curCNa, V_NA_B2, C_HCL, V_HCL_B2, T0_TH, F_LOSS_FOAM);
        const kqRef = trungHoa(C_NA_REF, V_NA_B2, C_HCL, V_HCL_B2, T0_TH, F_LOSS_FOAM);
        series.push({
          points: duongCong(kqExp, T0_TH, tCut),
          color: MAU.duongChinh,
          label: `Thí nghiệm (NaOH ${fmt(curCNa, 1)} M)`,
          live: !B.run.done,
        });
        series.push({
          points: duongCong(kqRef, T0_TH, tCut),
          color: MAU.duongDoiChung,
          label: `Đối chứng (NaOH ${fmt(C_NA_REF, 1)} M)`,
          live: !B.run.done,
        });
      }
      rows(1).forEach((r) => {
        if (onStep && r.cNa === curCNa) return;
        const kqOld = trungHoa(r.cNa, V_NA_B2, C_HCL, V_HCL_B2, T0_TH, F_LOSS_FOAM);
        series.push({
          points: duongCong(kqOld, T0_TH, WINDOW),
          color: MAU.duongCu,
          label: `NaOH ${fmt(r.cNa, 1)} M`,
          thin: true,
        });
      });
      if (!onStep && rows(1).length > 0) {
        const kqRef = trungHoa(C_NA_REF, V_NA_B2, C_HCL, V_HCL_B2, T0_TH, F_LOSS_FOAM);
        series.push({
          points: duongCong(kqRef, T0_TH, WINDOW),
          color: MAU.duongDoiChung,
          label: `Đối chứng (NaOH ${fmt(C_NA_REF, 1)} M)`,
          thin: true,
        });
      }
      return {
        title: 'Đồ thị T–t · Trung hoà HCl + NaOH',
        ref: T0_TH,
        refLabel: `T₀ = ${fmt(T0_TH, 1)} °C`,
        series,
      };
    }

    if (idx === 2) {
      const B = lab.benches.thu_nhiet;
      const onStep = S.step === 2 && B && !!B.run;
      const curM = onStep ? (B.level.mSalt ?? M_SALT_OPTS[0]) : null;
      const series = [];
      if (onStep) {
        const tCut = Math.min(B.run.t, WINDOW);
        const kqExp = hoaTanNH4NO3(curM, V_H2O_B3, T0_TH, F_LOSS_FOAM);
        const kqRef = hoaTanNH4NO3(M_SALT_REF, V_H2O_B3, T0_TH, F_LOSS_FOAM);
        series.push({
          points: duongCong(kqExp, T0_TH, tCut),
          color: MAU.duongChinh,
          label: `Thí nghiệm (${fmt(curM, 2)} g NH₄NO₃)`,
          live: !B.run.done,
        });
        series.push({
          points: duongCong(kqRef, T0_TH, tCut),
          color: MAU.duongDoiChung,
          label: 'Đối chứng (H₂O)',
          live: !B.run.done,
        });
      }
      rows(2).forEach((r) => {
        if (onStep && r.mSalt === curM) return;
        const kqOld = hoaTanNH4NO3(r.mSalt, V_H2O_B3, T0_TH, F_LOSS_FOAM);
        series.push({
          points: duongCong(kqOld, T0_TH, WINDOW),
          color: MAU.duongCu,
          label: `${fmt(r.mSalt, 2)} g NH₄NO₃`,
          thin: true,
        });
      });
      return {
        title: 'Đồ thị T–t · Hoà tan NH₄NO₃',
        ref: T0_TH,
        refLabel: `T₀ = ${fmt(T0_TH, 1)} °C`,
        series,
      };
    }

    if (idx === 3) {
      const B = lab.benches.loai_coc;
      const onStep = S.step === 3 && B && !!B.run;
      const hasSaved = rows(3).length > 0;
      const series = [];
      if (onStep || hasSaved) {
        const tCut = onStep ? Math.min(B.run.t, WINDOW) : WINDOW;
        const kqRef = trungHoa(C_NA_B4, V_NA_B4, C_HCL, V_HCL_B4, T0_TH, F_LOSS_FOAM);
        const kqExp = trungHoa(C_NA_B4, V_NA_B4, C_HCL, V_HCL_B4, T0_TH, F_LOSS_GLASS);
        series.push({
          points: duongCong(kqRef, T0_TH, tCut),
          color: MAU.duongChinh,
          label: 'Cốc xốp',
          live: onStep && !B.run.done,
        });
        series.push({
          points: duongCong(kqExp, T0_TH, tCut),
          color: MAU.duongDoiChung,
          label: 'Cốc thuỷ tinh',
          live: onStep && !B.run.done,
        });
      }
      return {
        title: 'Đồ thị T–t · Cốc xốp và cốc thuỷ tinh',
        ref: T0_TH,
        refLabel: `T₀ = ${fmt(T0_TH, 1)} °C`,
        series,
      };
    }

    const B = lab.benches.trung_hoa;
    const mt = mucTieu(D.seed);
    const onStep = S.step === 4 && B && B.opts.step === 5 && !!B.run;
    const curCNa = onStep ? (B.level.cNa ?? C_NA_ALL[0]) : null;
    const curVHCl = onStep ? (B.level.vHCl ?? V_HCL_OPTS[0]) : null;
    const curKey = onStep ? `s${B.data.seed || D.seed}|${curCNa}|${curVHCl}` : '';
    const series = [];
    if (onStep) {
      const tCut = Math.min(B.run.t, WINDOW);
      const kq = trungHoa(curCNa, V_NA_B5, C_HCL, curVHCl, T0_SH, F_LOSS_FOAM);
      series.push({
        points: duongCong(kq, T0_SH, tCut),
        color: MAU.duongChinh,
        label: `Lượt thử (${fmt(curCNa, 1)} M · ${curVHCl} mL)`,
        live: !B.run.done,
      });
    }
    rows(4).forEach((r) => {
      if (onStep && r.key === curKey) return;
      const kqOld = trungHoa(r.cNa, V_NA_B5, C_HCL, r.vHCl, T0_SH, F_LOSS_FOAM);
      series.push({
        points: duongCong(kqOld, T0_SH, WINDOW),
        color: MAU.duongCu,
        label: `${fmt(r.cNa, 1)} M · ${r.vHCl} mL`,
        thin: true,
      });
    });
    return {
      title: `Đồ thị T–t · Sát hạch ở ${fmt(T0_SH, 1)} °C`,
      ref: +((mt.lo + mt.hi) / 2).toFixed(2),
      refLabel: `mục tiêu ${fmt(mt.lo, 1)}–${fmt(mt.hi, 1)} °C`,
      series,
    };
  }

  function applyGraph(g, data) {
    if (!g) return;
    g.o.ref = data.ref;
    g.o.refLabel = data.refLabel;
    g.set(data.series);
  }

  function syncGraph() {
    const data = graphDataForStep(S.step);
    if (S.ui && S.ui.graph) {
      if (S.ui.graphTitle) S.ui.graphTitle.textContent = data.title;
      applyGraph(S.ui.graph, data);
    }
    if (S.mixGraph) {
      if (S.mixGraphTitle) S.mixGraphTitle.textContent = data.title;
      applyGraph(S.mixGraph, data);
    }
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
    if (ui && ui.table && COLS_BY_STEP[S.step]) {
      ui.table.replaceChildren(bangKetQua(rows(S.step), COLS_BY_STEP[S.step], S.step));
    }
  }

  function makeTempGraph(host, ref = T0_TH, refLabel = `T₀ = ${fmt(T0_TH, 1)} °C`) {
    return new RunGraph(host, {
      yMin: GRAPH_CFG.yMin,
      yMax: GRAPH_CFG.yMax,
      yStep: GRAPH_CFG.yStep,
      yUnit: GRAPH_CFG.yUnit,
      xUnit: GRAPH_CFG.xUnit,
      yTitle: GRAPH_CFG.yTitle,
      ref,
      refLabel,
    });
  }

  function renderPanel(i, host) {
    const b = steps[i].bench;
    const real = !!b;
    const cells = [0, 1, 2].map(() => vcard());
    const label = h('span');
    const big = h('b');
    const unit = h('em');
    const proc = real && h('div', { class: 'hg-compact' });
    const table = real && h('div');
    const gTitle = real && h('h3', { text: 'Đồ thị nhiệt độ theo thời gian T–t' });
    const gHost = real && h('div');

    put(
      host,
      ph('Bảng điều khiển', real ? 'Tay làm trên bàn, hoặc bấm nút cùng số' : 'Chạm một bàn để tới gần'),
      h('div', { class: 'lk-read' }, label, h('div', {}, big, unit)),
      h('div', { class: 'lk-vcards' }, cells.map((c) => c.el)),
      i === 0 && h(
        'ul',
        { class: 'lk-blist' },
        TOUR.map((id) => benchCard({
          name: BENCH[id].name,
          color: BENCH[id].color,
          done: S.picks.has(id),
          on: S.tour === id,
          thumb: S.thumbs[id],
          onPick: () => pick(id),
          text: typeof BENCH[id].cond === 'function' ? BENCH[id].cond(lab.benches[id]) : BENCH[id].cond,
        })),
      ),
      real && [
        h('h3', { class: 'lk-sub', text: 'Việc của bàn này' }),
        proc,
        h('div', { class: 'lk-box' }, gTitle, gHost),
        h('div', { class: 'lk-box' }, h('h3', { text: 'Bảng kết quả' }), table),
      ],
    );

    S.ui = {
      label,
      big,
      unit,
      cells,
      bench: real ? b : null,
      proc,
      table,
      graphTitle: gTitle || null,
      graph: real ? makeTempGraph(gHost) : null,
    };
    syncRead();
    syncProc();
    syncTable();
    syncGraph();
  }

  // Câu Kết luận từng bước chép nguyên văn từ mục 8 của đề thiet_ke_bai/CHEM10-03.md (KT9, S22)
  function conclusion(i) {
    switch (i) {
      case 0:
        return [
          'Phòng có 3 bàn nhiệt lượng kế khảo sát ba nội dung: phản ứng toả nhiệt HCl + NaOH, quá trình thu nhiệt hoà tan NH₄NO₃, ảnh hưởng thất thoát nhiệt giữa cốc xốp và cốc thuỷ tinh thường, cùng phần Sát hạch ở 20,0 °C.',
          [
            'Trên mỗi bàn, cốc thí nghiệm chỉ khác cốc đối chứng đúng một yếu tố.',
            'Nhiệt kế cắm qua nắp cốc và đồ thị T–t cập nhật đồng bộ theo thời gian thực.',
          ],
          '',
        ];
      case 1:
        return [
          'Phản ứng trung hoà HCl + NaOH toả nhiệt nên nhiệt độ dung dịch tăng mạnh: với 50 mL HCl 2,0 M và 50 mL NaOH ở 25,0 °C, nồng độ 0,5 M · 1,0 M · 2,0 M làm nhiệt độ tăng lần lượt +3,34 °C (28,3 °C) · +6,67 °C (31,7 °C) · +13,35 °C (38,3 °C), nhưng biến thiên enthalpy ΔrH = −Q/n luôn giữ nguyên −55,8 kJ/mol.',
          [
            'Nhiệt độ tăng (ΔT > 0) cho thấy dung dịch nhận nhiệt từ phản ứng toả nhiệt nên ΔrH mang dấu âm (< 0).',
            'Tăng gấp đôi hay gấp bốn số mol NaOH phản ứng làm nhiệt lượng Q và ΔT tăng đúng theo tỉ lệ đó, còn ΔrH tính cho 1 mol phản ứng không đổi.',
          ],
          '',
        ];
      case 2:
        return [
          'Hoà tan NH₄NO₃ rắn vào 50 mL H₂O ở 25,0 °C là quá trình thu nhiệt: cốc đối chứng chỉ có nước giữ nguyên 25,0 °C, còn cốc chứa 4,00 g và 8,00 g NH₄NO₃ hạ xuống 19,3 °C (ΔT = −5,69 °C) và 14,4 °C (ΔT = −10,59 °C), đều cho ΔH = +25,7 kJ/mol.',
          [
            'Nhiệt độ giảm (ΔT < 0) cho thấy quá trình lấy nhiệt từ dung dịch nên biến thiên enthalpy mang dấu dương (> 0).',
            'Gấp đôi khối lượng NH₄NO₃ thì số mol và nhiệt lượng thu vào |Q| cùng gấp đôi nên ΔH = −Q/n không đổi; |ΔT| tăng chưa tới gấp đôi (5,69 → 10,59 °C) vì khối lượng dung dịch cũng tăng từ 54,0 g lên 58,0 g.',
          ],
          '',
        ];
      case 3:
        return [
          'Cùng trộn 50 mL NaOH 2,0 M và 50 mL HCl 2,0 M ở 25,0 °C, cốc xốp đạt đỉnh 38,3 °C (ΔT = +13,35 °C, ΔrH = −55,8 kJ/mol), còn cốc thuỷ tinh thường chỉ lên đỉnh 35,7 °C (ΔT = +10,68 °C) rồi nguội dần xuống 31,4 °C, khiến ΔrH đo được hụt còn −44,6 kJ/mol (thấp hơn 20,0 % về độ lớn).',
          [
            'Cốc không cách nhiệt làm một phần nhiệt thoát ra không khí nên đỉnh nhiệt độ thấp hơn và đường T–t tụt dần sau đỉnh.',
            'Trong bài cốc xốp được coi như cách nhiệt hoàn toàn; cốc thật vẫn mất một ít nhiệt nên đo gần đúng hơn cốc thuỷ tinh.',
          ],
          '',
        ];
      default: {
        const r = D.satDatRow || latest(4, (x) => x.dat);
        const mt = mucTieu(D.seed);
        const cNa = r ? fmt(r.cNa, 1) : '—';
        const vHCl = r ? String(r.vHCl) : '—';
        const n = r ? fmt(r.n, 3) : '—';
        const m = r ? fmt(r.m, 0) : '—';
        const dT = r ? fmt(r.dTSo, 2) : '—';
        const tCuoi = r ? fmt(r.tCuoiSo, 1) : '—';
        const mtLo = fmt(r ? r.mtLo : mt.lo, 1);
        const mtHi = fmt(r ? r.mtHi : mt.hi, 1);
        return [
          `Ở 20,0 °C với 40 mL NaOH ${cNa} M và ${vHCl} mL HCl 2,0 M trong cốc xốp (n = ${n} mol, tổng khối lượng dung dịch ${m} g), nhiệt độ tăng +${dT} °C lên ${tCuoi} °C, rơi đúng khoảng mục tiêu ${mtLo}–${mtHi} °C.`,
          [
            'Từ ΔT = (n·|ΔrH|) / (m·c), muốn điều chỉnh nhiệt độ cuối cần cân nhắc cả số mol chất giới hạn n lẫn tổng khối lượng dung dịch m nhận nhiệt.',
            'Khi HCl đã dư, rót thêm HCl không tạo thêm nhiệt lượng Q nhưng làm tăng tổng khối lượng dung dịch m nên ΔT giảm đi.',
          ],
          '',
        ];
      }
    }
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

  function setBench(i, force) {
    const b = steps[i].bench;
    if (!b) return;
    if (!force && S.at[b] === i) return;
    S.at[b] = i;
    if (i === 4) {
      steps[4].q = cauHoiSat(D.seed);
      lab.setup('trung_hoa', { step: 5, seed: D.seed });
    } else if (i === 1) {
      lab.setup('trung_hoa', { step: 2 });
    } else {
      lab.setup(b, { step: i + 1 });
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
    if (i === 4) {
      D.satOkLuot = false;
      D.satDatRow = null;
      D.seed = seedMoi(D.seed);
      steps[4].q = cauHoiSat(D.seed);
    }
    setBench(i, true);
    if (steps[i].bench) showEq(steps[i].bench);
    syncInsets();
    shell.save();
    shell.refresh();
    shell.rerenderPanel();
    syncGraph();
    toast('Đã đặt lại bước: bàn về trạng thái đầu của bước này.');
  }

  function renderCard(i, host) {
    const s = steps[i];
    const done = !!D.done[i];
    const isExam = i === 4;
    if (isExam) steps[4].q = cauHoiSat(D.seed);
    const open = isExam ? !!D.satOkLuot : (done || D.reveal[i]); /* CH5: Sát hạch chỉ mở Kết luận khi lượt hiện tại đã đạt */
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
      chart(host) {
        const gTitle = h('h3', { text: 'Đồ thị nhiệt độ theo thời gian T–t' });
        const gHost = h('div');
        const wrap = h('div', { class: 'lk-box' }, gTitle, gHost);
        host.append(wrap);
        S.mixGraphTitle = gTitle;
        S.mixGraph = makeTempGraph(gHost);
        syncGraph();
      },
      replay(i) {
        if (i !== 1 || !lab.replay) return;
        const r = latest(1);
        if (!r) return;
        S.replaying = true;
        lab.setup('trung_hoa', { step: 2 });
        lab.replay('trung_hoa', { cNa: r.cNa });
        S.at.trung_hoa = -1;
        S.replaying = false;
        showEq('trung_hoa');
        syncInsets();
        syncRead();
        syncGraph();
      },
      compareRows(list) {
        if (S.step === 1) {
          const r1 = list.find((r) => r.cNa === C_NA_EXP[0]);
          const r2 = list.find((r) => r.cNa === C_NA_EXP[1]);
          return r1 && r2 ? [r1, r2] : list.slice(-2);
        }
        if (S.step === 2) {
          const r4 = list.find((r) => r.mSalt === M_SALT_OPTS[0]);
          const r8 = list.find((r) => r.mSalt === M_SALT_OPTS[1]);
          return r4 && r8 ? [r4, r8] : list.slice(-2);
        }
        return list.slice(-2);
      },
      knob: {
        rows: () => Object.entries(D.rows).flatMap(([step, list]) => list.map((r) => ({ ...r, step: Number(step), id: step + '/' + r.key }))),
        same: (r) => {
          const b = steps[S.step]?.bench;
          if (!b || r.step !== S.step) return false;
          const rowKey = lab.benches[b]?.run?.row?.key;
          if (S.step === 3 && rowKey === 'so_coc') return true;
          return r.key === rowKey;
        },
      },
      cols: {
        naohTn: ['NaOH (TN)', (r) => r.naohTn],
        tCuoi: ['T cuối (°C)', (r) => r.tCuoi],
        dT: ['ΔT (°C)', (r) => r.dT],
        drH: ['ΔrH (kJ/mol)', (r) => r.drH],
        mMuoi: ['NH₄NO₃ (g)', (r) => r.mMuoi],
        dH: ['ΔH (kJ/mol)', (r) => r.dH],
        loaiCoc: ['Loại cốc', (r) => r.loaiCoc],
        tDinh: ['T đỉnh (°C)', (r) => r.tDinh],
        dTDinh: ['ΔT đỉnh (°C)', (r) => r.dTDinh],
        drHDo: ['ΔrH đo (kJ/mol)', (r) => r.drHDo],
        lechPct: ['Lệch (%)', (r) => r.lechPct],
        phaTron: ['NaOH · HCl', (r) => r.phaTron],
        mucTieu: ['Mục tiêu', (r) => r.mucTieu],
      },
      nextAction(i) {
        if (i === 0) return { label: 'Quan sát bàn 1 · Trung hoà HCl + NaOH', act: () => pick('trung_hoa') };
        const bid = steps[i].bench;
        if (!bid) return null;
        const P = lab.proc(bid);
        if (i === 4 && P?.rinse?.next && !D.satOkLuot) {
          return { label: 'Làm lại để nhận mục tiêu mới', act: () => lab.rinse('trung_hoa') };
        }
        if (P?.rinse?.next && !D.done[i]) {
          return { label: 'Làm lại để đo mức còn lại', act: () => lab.rinse(bid) };
        }
        return null;
      },
    },
    enter(i) {
      S.step = i;
      S.ui = null;
      toastT = 0;
      toastEl.hidden = true;
      if (i === 4) steps[4].q = cauHoiSat(D.seed);
      lab.setHands(i !== 0, 'Bước 1 chỉ xem phòng. Sang bước của bàn này để tự tay làm thí nghiệm.');
      setBench(i);
      focus(i === 0 ? S.tour : steps[i].bench);
      syncGraph();
      if (i === 0 && !Object.keys(S.thumbs).length) setTimeout(makeThumbs, HIEN_THI.thumbMs[2]);
    },
    canEnter(i) {
      return i !== 4 || tienHanhXong();
    },
    renderCard,
    renderPanel,
    isDone(i) {
      return !!D.done[i];
    },
  };
}
