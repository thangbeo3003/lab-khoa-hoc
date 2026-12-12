/* Bài CHEM10-17 · Xác định chất oxi hoá, chất khử: Fe với CuSO₄ và với H₂SO₄ loãng (Hoá 10 · Chương 4 · Bài 15).
   Nối 4 bước của giáo án với bộ máy bàn 2D/3D dùng chung và khung MIX 5 vùng. */

import { h } from '../../shell/shell.js';
import { procList, bindSafeArea, vcard, benchCard, tuckHandles, zoomBox } from '../../shell/labui.js';
import { createLab } from '../../kit/labset.js';
import {
  meta, steps, MIX, lab as DECL,
  COLS_CUSO4_TH, COLS_H2SO4_TH, COLS_CUSO4_SH,
  CONC_CU_CAO, MUC_CONC_CU, MUC_CONC_AC, MUC_TG_TIEN_HANH,
  HIEN_THI, CH4_SAI,
  seedPhien, mucTieu, cauHoiSatHach, fmtSo,
} from './giao_an.js';

export { meta, steps, MIX };

const flat = new URLSearchParams(location.search).get('mode') === '2d';
const { createLab2d } = flat ? await import('../../flat/labset2d.js') : {};

const BENCH = Object.fromEntries(DECL.benches.map((b) => [b.id, b]));
const TOUR = DECL.benches.map((b) => b.id);
const VIEC_CU_TH = ['conc', 'nap1', 'nap2', 'tg', 'go'];
const VIEC_CU_SH = ['conc4', 'nap4_1', 'nap4_2', 'tg4', 'go4'];
const ganBang = (a, b) => Math.abs((Number(a) || 0) - (Number(b) || 0)) < 1e-6;

function cotCuaBuoc(stepIdx) {
  if (stepIdx === 2) return [COLS_H2SO4_TH, ['dkAc', 'khiH2', 'ongAc', 'eAc']];
  if (stepIdx === 3) return [COLS_CUSO4_SH, ['dkSh', 'cuSh', 'mucTieuSh', 'ketQuaSh']];
  return [COLS_CUSO4_TH, ['dkCu', 'cuBam', 'mauOngCu', 'eCu']];
}

function bangKetQua(list, stepIdx) {
  if (!list.length) {
    return h('p', { class: 'lk-msg', text: 'Chưa có lượt chạy nào hoàn thành. Làm từng việc trên bàn để ghi nhận.' });
  }
  const [cols, keys] = cotCuaBuoc(stepIdx);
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
  D.examRow = D.examRow || null;
  steps[3].q = cauHoiSatHach(D.seed);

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
  const duHaiMucCu = () => MUC_CONC_CU.every((c) => rows(1).some((r) => !r.solo && ganBang(r.conc, c)));
  const duHaiMucAc = () => MUC_CONC_AC.every((c) => rows(2).some((r) => !r.solo && ganBang(r.conc, c)));
  const latest = (i, f = () => true) => rows(i)
    .map((r, n) => [r.at || 0, n, r])
    .filter((x) => f(x[2]))
    .sort((a, c) => a[0] - c[0] || a[1] - c[1])
    .map((x) => x[2])
    .pop() || null;

  function enableForStep(i) {
    const sh = i === 3;
    VIEC_CU_TH.forEach((sid) => lab.enable('cuso4', sid, !sh));
    VIEC_CU_SH.forEach((sid) => lab.enable('cuso4', sid, sh));
  }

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
  function showEq(id) {
    const b = id && BENCH[id];
    eqCard.hidden = !b;
    if (eqCard.hidden) return;
    const cond = typeof b.cond === 'function' ? b.cond(lab.benches[id]) : b.cond;
    const eqTxt = (steps[S.step] && steps[S.step].bench === id && steps[S.step].eq) || b.eq;
    eqCard.replaceChildren(
      h('small', {}, h('i', { style: `background:${b.color}` }), b.name),
      h('b', { text: eqTxt }),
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

  /* Làm lại ở bước 4 Sát hạch: tăng seed ra đề mới, đóng lại Kết luận nếu đang mở, không bao giờ tự chuyển phần */
  lab.on('rinse', (bid) => {
    if (S.replaying) return;
    S.inReplayRun = false;
    if (bid === 'cuso4' && S.step === 3) {
      const B = lab.benches.cuso4;
      D.seed = (D.seed || seedPhien()) + 1;
      D.examOk = false;
      D.examRow = null;
      D.done[3] = false;
      D.reveal[3] = false;
      steps[3].q = cauHoiSatHach(D.seed);
      B.opts.seed = D.seed;
      if (B.data) B.data.seed = D.seed;
      showEq('cuso4');
      syncInsets();
      shell.save();
      syncTable();
      shell.refresh();
      return;
    }
    showEq(bid);
    syncInsets();
  });

  function loiBaoXong(i, row) {
    if (i === 3) {
      return row.dat
        ? `Đạt mục tiêu: với 4,0 mL CuSO₄ ${fmtSo(row.conc, 2)} M sau ${row.tg} phút thu được ${fmtSo(row.mCuMg, 2)} mg Cu đỏ (mục tiêu ${row.khoangChu}).`
        : CH4_SAI;
    }
    if (i === 1) {
      if (row.solo === 'tRef') {
        return `Hết ${row.tg} phút: ống đối chứng CuSO₄ ${fmtSo(row.conc, 2)} M không có đinh Fe nên giữ nguyên màu xanh lam.`;
      }
      if (row.solo === 'tExp') {
        return `Hết ${row.tg} phút: ống thí nghiệm CuSO₄ ${fmtSo(row.conc, 2)} M có ${fmtSo(row.mCuMg, 2)} mg Cu đỏ bám trên đinh Fe, dung dịch ${row.mauOngCu}.`;
      }
      return `Hết ${row.tg} phút ở CuSO₄ ${fmtSo(row.conc, 2)} M: đinh Fe phủ ${fmtSo(row.mCuMg, 2)} mg Cu đỏ (${row.mauOngCu}), ống đối chứng giữ màu xanh lam.`;
    }
    if (row.solo === 'tRef') {
      return `Hết ${row.tg} phút: ống đối chứng H₂SO₄ ${fmtSo(row.conc, 2)} M không có đinh Fe nên không sủi bọt.`;
    }
    if (row.solo === 'tExp') {
      return `Hết ${row.tg} phút: ống thí nghiệm H₂SO₄ ${fmtSo(row.conc, 2)} M thoát ${fmtSo(row.vH2Ml, 2)} mL khí H₂ (đkc).`;
    }
    return `Hết ${row.tg} phút ở H₂SO₄ ${fmtSo(row.conc, 2)} M: ống có đinh Fe thoát ${fmtSo(row.vH2Ml, 2)} mL khí H₂ (đkc), ống đối chứng không sủi bọt.`;
  }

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

    if (i === 3) {
      if (row.dat) {
        D.examOk = true;
        D.examRow = row;
      } else {
        D.examOk = false;
        D.examRow = null;
        D.done[3] = false;
        D.reveal[3] = false;
      }
    }

    shell.save();
    syncTable();
    check();
    shell.refresh();
    toast(loiBaoXong(i, row));
  });

  lab.on('change', (bid) => {
    if (S.replaying) return;
    if (shown === bid) showEq(bid);
    if (S.ui && S.ui.bench === bid) syncProc();
  });

  const DONE = [
    () => S.moved || S.picks.size > 0,
    () => duHaiMucCu(),
    () => duHaiMucAc(),
    () => !!D.examOk,
  ];

  function check() {
    const i = S.step;
    if (S.replaying || S.inReplayRun || D.done[i] || !DONE[i]()) return;
    D.done[i] = true;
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
          ['Chất khử chung', 'Đinh Fe sạch (0,50 g)'],
          ['Hai chất oxi hoá', 'CuSO₄ · H₂SO₄ loãng'],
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
      ui.table.replaceChildren(bangKetQua(rows(S.step), S.step));
    }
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

  /* Câu Kết luận từng bước chép nguyên văn từ mục 8 của đề thiet_ke_bai/CHEM10-17.md (S22) */
  function conclusion(i) {
    switch (i) {
      case 0:
        return [
          'Phòng có 2 bàn thí nghiệm: bàn 1 khảo sát đinh Fe trong dung dịch CuSO₄ (theo dõi lớp Cu màu đỏ bám trên đinh và màu xanh lam nhạt dần), bàn 2 khảo sát đinh Fe trong dung dịch H₂SO₄ loãng (theo dõi bọt khí H₂ thoát ra).',
          [
            'Trên mỗi bàn, ống đối chứng không thả đinh Fe chỉ khác ống thí nghiệm đúng một yếu tố là sự có mặt của đinh Fe.',
            'Mỗi bàn đều có cốc thải, vòi nước và bình tia nước cất ở mép phải để thu hồi dung dịch sau phản ứng.',
          ],
          'chưa biết hai bàn đặt dụng cụ gì và đối chứng điều kiện nào.',
        ];
      case 1:
        return [
          'Với 3,0 mL CuSO₄, ống có đinh Fe xuất hiện lớp Cu màu đỏ bám trên bề mặt đinh và màu xanh lam của dung dịch nhạt dần (trong mô hình của bài: sau 3 phút phản ứng một nửa lượng Cu²⁺, sau 6 phút Cu²⁺ phản ứng hết cho dung dịch FeSO₄ lục nhạt, tạo 19,07 mg Cu ở 0,10 M và 38,13 mg Cu ở 0,20 M), còn ống đối chứng không có đinh Fe giữ nguyên màu xanh lam.',
          [
            'Nguyên tử Fe (số oxi hoá 0) nhường 2 electron thành Fe²⁺ (+2) đi vào dung dịch nên Fe là chất khử; ion Cu²⁺ (+2) nhận 2 electron thành Cu (0) màu đỏ bám lên đinh nên CuSO₄ là chất oxi hoá.',
            'Ở cùng thời gian theo dõi, dung dịch CuSO₄ 0,20 M cho lượng electron trao đổi và khối lượng Cu đỏ bám trên đinh gấp đôi mức 0,10 M.',
          ],
          '',
        ];
      case 2:
        return [
          'Với 3,0 mL H₂SO₄ loãng, ống có đinh Fe sủi bọt khí H₂ không màu từ bề mặt đinh và dung dịch ngả dần sang lục rất nhạt (trong mô hình của bài: ở 0,25 M thu 7,44 mL H₂ sau 3 phút và 14,87 mL sau 6 phút; ở 0,50 M thu 14,87 mL sau 3 phút và 29,75 mL sau 6 phút ở đkc), còn ống đối chứng không sủi bọt.',
          [
            'Nguyên tử Fe (0) vẫn nhường 2 electron thành Fe²⁺ (+2) nên Fe là chất khử; hai ion H⁺ (+1) của H₂SO₄ nhận 2 electron thành phân tử khí H₂ (0) thoát ra nên H₂SO₄ là chất oxi hoá.',
            'Tăng nồng độ H₂SO₄ loãng từ 0,25 M lên 0,50 M làm tốc độ sủi bọt khí H₂ và lượng electron trao đổi trong cùng thời gian tăng gấp đôi.',
          ],
          '',
        ];
      default: {
        const r = D.examRow || latest(3, (x) => x.dat);
        const conc = r ? fmtSo(r.conc, 2) : '–';
        const tg = r ? r.tg : '–';
        const nE = r ? fmtSo(r.nElectron, 3) : '–';
        const mCu = r ? fmtSo(r.mCuMg, 2) : '–';
        const khoangChu = r ? r.khoangChu : mucTieu(D.seed).khoangChu;
        return [
          `Với 4,0 mL CuSO₄ ${conc} M trong ${tg} phút, đinh Fe đã nhường ${nE} mmol electron cho ion Cu²⁺ và thu được ${mCu} mg Cu đỏ bám trên đinh, đạt đúng mục tiêu ${khoangChu}.`,
          [
            'Mỗi 1 mmol CuSO₄ phản ứng nhận 2 mmol electron từ Fe và tạo ra 1 mmol Cu đỏ (63,55 mg).',
          ],
          '',
        ];
      }
    }
  }

  function setBench(i, force) {
    const b = steps[i].bench;
    if (!b) return;
    enableForStep(i);
    if (!force && S.at[b] === i) return;
    S.at[b] = i;
    if (b === 'cuso4') {
      if (i === 3) {
        if (lab.benches.cuso4.solo) lab.solo('cuso4', null);
        steps[3].q = cauHoiSatHach(D.seed);
        lab.setup('cuso4', { step: 3, seed: D.seed });
        if (lab.benches.cuso4.data) lab.benches.cuso4.data.seed = D.seed;
      } else {
        lab.setup('cuso4', { step: 1 });
      }
    } else {
      lab.setup('h2so4', { step: 2 });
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
    if (i === 3) {
      D.examOk = false;
      D.examRow = null;
      D.seed = (D.seed || seedPhien()) + 1;
      steps[3].q = cauHoiSatHach(D.seed);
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
        if (i !== 1) return;
        const r = latest(1);
        if (!r || !lab.preset) return;
        S.replaying = true;
        S.inReplayRun = true;
        enableForStep(1);
        lab.setup('cuso4', { step: 1 });
        if ((lab.benches.cuso4.solo || null) !== (r.solo || null)) {
          lab.solo('cuso4', r.solo || null);
        }
        const idxConc = Math.max(0, MUC_CONC_CU.findIndex((c) => ganBang(c, r.conc)));
        const idNap = ganBang(r.conc, CONC_CU_CAO) ? 'nap2' : 'nap1';
        const idxTg = Math.max(0, MUC_TG_TIEN_HANH.findIndex((m) => m === r.tg));
        lab.preset('cuso4', [['conc', idxConc], [idNap], ['tg', idxTg], ['go']]);
        showEq('cuso4');
        syncInsets();
        S.at.cuso4 = -1;
        S.replaying = false;
      },
      compareRows(list) {
        if (!list.length) return [];
        const duHai = list.filter((r) => !r.solo);
        if (duHai.length >= 2) {
          const dau = duHai[0];
          const khac = duHai.find((r) => !ganBang(r.conc, dau.conc));
          if (khac) return [dau, khac];
        }
        return list.slice(-2);
      },
      knob: {
        rows: () => Object.entries(D.rows).flatMap(([step, list]) => list.map((r) => ({ ...r, step: Number(step), id: step + '/' + r.key }))),
        same: (r) => r.step === S.step && r.key === lab.benches[steps[S.step].bench]?.run?.row?.key,
      },
      cols: {
        dkCu: ['Điều kiện (3,0 mL)', (r) => r.dkCu],
        cuBam: ['Cu bám trên Fe', (r) => r.cuBam],
        mauOngCu: ['Màu ống thí nghiệm', (r) => r.mauOngCu],
        eCu: ['e trao đổi', (r) => r.eCu],
        dkAc: ['Điều kiện (3,0 mL)', (r) => r.dkAc],
        khiH2: ['Khí H₂ (đkc)', (r) => r.khiH2],
        ongAc: ['Ống thí nghiệm', (r) => r.ongAc],
        eAc: ['e trao đổi', (r) => r.eAc],
        dkSh: ['Nồng độ · thời gian', (r) => r.dkSh],
        cuSh: ['Cu bám (mg)', (r) => r.cuSh],
        mucTieuSh: ['Mục tiêu đề', (r) => r.mucTieuSh],
        ketQuaSh: ['Kết quả', (r) => r.ketQuaSh],
      },
      nextAction(i) {
        if (i === 0) return { label: 'Quan sát bàn 1 · Đinh Fe và CuSO₄', act: () => pick('cuso4') };
        const bid = steps[i].bench;
        const P = bid && lab.proc(bid);
        if (i === 3) {
          if (P && !P.busy && P.run && P.run.done && !D.done[3]) {
            return { label: 'Làm lại để thử đề mới', act: () => lab.rinse('cuso4') };
          }
          return null;
        }
        if (bid && P?.rinse?.next && !D.done[i]) {
          return { label: 'Rửa dụng cụ để thử nồng độ còn lại', act: () => lab.rinse(bid) };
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
      return i !== 3 || !!D.done[1];
    },
    renderCard,
    renderPanel,
    isDone(i) {
      return !!D.done[i];
    },
  };
}
