// Bài CHEM12-21: Aniline gặp nước Br₂ (Hoá 12 · Chương 3 · Bài 8 Amine).
// Nối 4 bước của giao_an.js với phòng thí nghiệm 2D/3D, bảng điều khiển, bảng kết quả và khung lộ trình MIX.

import { h } from '../../shell/shell.js';
import { procList, resultTable, bindSafeArea, vcard, benchCard, tuckHandles, zoomBox } from '../../shell/labui.js';
import { createLab } from '../../kit/labset.js';
import { GIOT_CHON, GIOT_VUA_DU, SO_LUOT_XAO, SO_DONG_BANG, ONG_THEO_BUOC, TEN_ONG, xao, chamKetLuan, ketLuanBuoc } from './model.js';
import { meta, steps, MIX, lab as DECL, veOng } from './giao_an.js';

export { meta, steps, MIX };

const flat = new URLSearchParams(location.search).get('mode') === '2d';
const { createLab2d } = flat ? await import('../../flat/labset2d.js') : {};

const BENCH = Object.fromEntries(DECL.benches.map((b) => [b.id, b]));
const TOUR = DECL.benches.map((b) => b.id);
const ALL_STEPS = ['giot', 'drip2', 'drip3', 'drip4', 'ketluan'];
const ON_BY_STEP = {
  0: ['giot', 'drip2'],
  1: ['giot', 'drip2'],
  2: ['giot', 'drip3'],
  3: ['giot', 'drip4', 'ketluan'],
};
const DRIP_ID = { 1: 'drip2', 2: 'drip3', 3: 'drip4' };
const SEED_KEY = 'chem12_21_seed';

// Tách tổng số giọt thành dãy các lần chọn từ GIOT_CHON để dựng lại bàn ở màn Giải thích
function tachGiot(tong) {
  const ds = GIOT_CHON.slice().sort((a, b) => b - a);
  const out = [];
  let con = Math.max(0, Math.round(tong || 0));
  while (con > 0) {
    const chon = ds.find((g) => g <= con) || GIOT_CHON[0];
    out.push(chon);
    con -= chon;
  }
  return out;
}

export function createLesson(shell) {
  if (/[?&]room=tron(?![\w])/.test(location.search)) delete (DECL.mode3d || DECL).room;
  const lab = (flat ? createLab2d : createLab)(shell.els.stage, DECL);
  const stage = lab.stage;
  import('../../kiem/kiem_bo_cuc.js').then((m) => m.ganKiemBoCuc(lab));
  shell.els.stage.closest('.lk').classList.add('is-v3');

  const D = shell.state.data;
  D.done = D.done || {};
  D.reveal = D.reveal || {};
  D.picks = D.picks || [];
  D.rows = D.rows || {};
  D.log = D.log || {};
  D.ketluan = D.ketluan || null;
  if (!Number.isInteger(D.seed)) {
    let ss = NaN;
    try { ss = Number(sessionStorage.getItem(SEED_KEY)); } catch {}
    D.seed = Number.isInteger(ss) && ss >= 0 ? ss : Math.floor(Math.random() * SO_LUOT_XAO) + 1;
    try { sessionStorage.setItem(SEED_KEY, String(D.seed)); } catch {}
    shell.save();
  }

  const luuSeed = (v) => {
    D.seed = v;
    try { sessionStorage.setItem(SEED_KEY, String(v)); } catch {}
  };

  const S = {
    step: 0,
    picks: new Set(D.picks),
    tour: null,
    tags: true,
    at: {},
    ui: null,
    acc: 0,
    moved: false,
    replaying: false,
    seenSeq: 0,
    seenKl: 0,
    seenInit: 0,
    thumbs: {},
  };

  const rows = (i) => D.rows[i] || (D.rows[i] = []);
  const tienHanhXong = () => !!D.done[1] && !!D.done[2];
  const mauXHienTai = () => lab.benches.br?.data?.mauX || xao(D.seed);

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
      lab.setNames(S.tags);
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
    const st = steps[S.step] && steps[S.step].bench === id ? steps[S.step] : null; /* bàn dùng ở nhiều bước: phương trình và điều kiện của đúng bước đang xem */
    const cond = (st && st.cond) || (typeof b.cond === 'function' ? b.cond(lab.benches[id]) : b.cond);
    eqCard.replaceChildren(
      h('small', {}, h('i', { style: `background:${b.color}` }), b.name),
      h('b', { text: (st && st.eq) || b.eq }),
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
  lab.on('mark', (_bid, m) => { if (m.say) toast(m.say, 5.5); });

  lab.on('act', (bid, sid, k) => {
    if (S.replaying || steps[S.step].bench !== bid) return;
    (D.log[S.step] = D.log[S.step] || []).push(k === undefined ? [sid] : [sid, k]);
    if (sid === 'ketluan') D.ketluan = lab.benches.br.level.ketluan;
    shell.save();
  });

  lab.on('rinse', (bid) => {
    if (S.replaying || steps[S.step].bench !== bid) return;
    D.log[S.step] = [];
    if (S.step === 3) {
      luuSeed(D.seed + 1);
      lab.benches.br.opts.seed = D.seed;
      D.done[3] = false;
      D.reveal[3] = false;
      D.ketluan = null;
      D.rows[3] = [];
    }
    shell.save();
    syncTable();
    shell.refresh();
  });

  function ghiDotNho(V) {
    const i = S.step;
    if (V.step !== i) return;
    const list = rows(i);
    const now = Date.now();
    V.rows.forEach((r, idx) => {
      const row = { ...r, at: now + idx };
      const k = list.findIndex((x) => x.key === row.key);
      if (k >= 0) list[k] = row;
      else list.push(row);
    });
    while (list.length > SO_DONG_BANG) list.shift();
    shell.save();
    syncTable();
    const truoc = !!D.done[i];
    check();
    if (truoc || D.reveal[i]) shell.refresh();
    if (i === 1 && !D.done[1] && V.tongGiot <= GIOT_VUA_DU) {
      toast(`Đã nhỏ ${V.tongGiot} giọt mỗi ống: ống C₆H₅NH₂ vẫn làm mất màu hết Br₂. Nhỏ thêm (quá ${GIOT_VUA_DU} giọt) tới khi ống C₆H₅NH₂ giữ được màu vàng cam.`, 6);
    }
    if (i === 2 && !D.done[2] && V.tongGiot < GIOT_VUA_DU) {
      toast(`Đã nhỏ ${V.tongGiot} giọt mỗi ống: chất trong ống chưa hết. Nhỏ thêm Br₂ (từ ${GIOT_VUA_DU} giọt) để đọc tỉ lệ tối đa Br₂ : chất.`, 6);
    }
  }

  lab.on('change', (bid) => {
    if (shown === bid) showEq(bid);
    const B = lab.benches[bid];
    if (B && B.data.initSeq && B.data.initSeq > S.seenInit) {
      S.seenInit = B.data.initSeq;
      if (!S.replaying) {
        syncRead();
        syncTable();
        shell.refresh();
      }
    }
    if (B && B.data.vuaNho && B.data.vuaNho.seq > S.seenSeq) {
      S.seenSeq = B.data.vuaNho.seq;
      if (!S.replaying) ghiDotNho(B.data.vuaNho);
    }
    if (B && B.data.ketLuanSeq && B.data.ketLuanSeq > S.seenKl) {
      S.seenKl = B.data.ketLuanSeq;
      if (!S.replaying) {
        check();
        shell.refresh();
      }
    }
    if (S.ui && S.ui.bench === bid) syncProc();
  });

  // Điều kiện hoàn thành từng bước
  const DONE = [
    () => S.moved || S.picks.size > 0,
    () => rows(1).some((r) => r.ongId === 'tA' && r.conBr2 > 0),
    () => rows(2).some((r) => r.het),
    () => rows(3).length >= 1 && chamKetLuan(D.ketluan || lab.benches.br.level.ketluan, mauXHienTai()),
  ];

  function check() {
    if (S.replaying) return;
    const i = S.step;
    if (D.done[i] || !DONE[i]()) return;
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
    if (S.acc >= 0.12) { S.acc = 0; syncRead(); }
  }

  // ---------- Bảng điều khiển (tab Tham số) ----------
  function readout(i) {
    const b = steps[i].bench;
    if (i === 0) {
      return {
        label: 'Phòng thí nghiệm hôm nay có',
        big: '1',
        unit: 'bàn ống nghiệm',
        cells: [
          ['Thuốc thử', 'Nước Br₂'],
          ['So sánh', '3 hợp chất thơm'],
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
    if (ui && ui.table) ui.table.replaceChildren(resultTable(rows(S.step), BENCH[ui.bench].cols));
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
      ph('Bảng điều khiển', b ? 'Tay làm trên bàn, hoặc bấm nút cùng số' : 'Chạm vào bàn để tới gần'),
      h('div', { class: 'lk-read' }, label, h('div', {}, big, unit)),
      h('div', { class: 'lk-vcards' }, cells.map((c) => c.el)),
      i === 0 && h('ul', { class: 'lk-blist' }, TOUR.map((id) => benchCard({
        name: BENCH[id].name,
        color: BENCH[id].color,
        done: S.picks.has(id),
        on: S.tour === id,
        thumb: S.thumbs[id],
        onPick: () => pick(id),
        text: BENCH[id].cond,
      }))),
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

  // ---------- Thẻ "Bước này" (tab Hướng dẫn) ----------
  const where = (id, i) => {
    const b = BENCH[id];
    const st = steps[i] && steps[i].bench === id ? steps[i] : null;
    const moTa = st && st.cond ? `${st.cond}.` : b.text;
    return h('p', { class: 'lk-where' },
      h('i', { class: 'lk-dot', style: `background:${b.color}` }),
      h('span', {}, h('b', { text: b.name + '. ' }), moTa, b.note ? ' ' + b.note : ''));
  };

  const ganNhat = (i) => {
    const ds = rows(i);
    return ds.length ? ds[ds.length - 1] : null;
  };

  const giotHienTai = (i) => {
    if (S.at.br === i && lab.benches.br?.data) return lab.benches.br.data.tongGiot ?? 0;
    const last = ganNhat(i);
    return last ? last.tongGiot : 0;
  };

  function conclusion(i) {
    return ketLuanBuoc(i, giotHienTai(i), mauXHienTai());
  }

  function resetStep(i) {
    if (i === 3 && ((D.log[3] && D.log[3].length) || D.ketluan)) luuSeed(D.seed + 1);
    D.done[i] = false;
    D.reveal[i] = false;
    D.rows[i] = [];
    D.log[i] = [];
    if (i === 0) {
      S.picks.clear();
      D.picks = [];
      S.moved = false;
      S.tour = null;
      focus(null);
    }
    if (i === 3) D.ketluan = null;
    setBench(i, true);
    shell.save();
    shell.refresh();
    shell.rerenderPanel();
    toast('Đã đặt lại bước: bàn về trạng thái đầu của bước này.');
  }

  function renderCard(i, host) {
    const s = steps[i];
    const done = !!D.done[i];
    const cham = i === 3; /* bước 4 (Sát hạch) là bước có chấm: không có nút Hiện kết luận trước khi đạt (luật 16) */
    const open = cham ? done : (done || D.reveal[i]);
    const atBench = i === 0 ? S.tour : s.bench;

    put(
      host,
      ph('Bước này', `Bước ${i + 1}/${steps.length} · Câu hỏi → Làm thử → Kết luận`),
      h('div', { class: 'lk-step-head' }, h('span', { class: 'lk-num', text: String(i + 1) }), h('span', { class: 'lk-short', text: s.short })),
      h('h2', { class: 'lk-q', text: s.q }),
      atBench && where(atBench, i),
      i === 0 && S.tour && h('div', { class: 'lk-cardfoot' }, h('button', {
        class: 'lk-btn',
        type: 'button',
        onclick: () => { S.tour = null; focus(null); shell.refresh(); shell.rerenderPanel(); },
      }, '‹ Về toàn cảnh')),
      h('div', { class: 'lk-task' },
        h('b', {}, 'Làm thử', h('span', { class: 'lk-status' + (done ? ' is-done' : ''), text: done ? 'Đã làm' : 'Chưa làm' })),
        h('p', { text: flat && i === 0 ? 'Chạm vào hình bàn thí nghiệm để xem giá ống nghiệm và lọ nước Br₂.' : s.todo })),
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

    put(host, h('div', { class: 'lk-cardfoot' },
      !open && !cham && h('button', { class: 'lk-btn is-pri', type: 'button', onclick: () => { D.reveal[i] = true; shell.save(); shell.refresh(); } }, 'Hiện kết luận'),
      h('button', { class: 'lk-btn', type: 'button', onclick: () => resetStep(i) }, 'Đặt lại bước này'),
      done && !shell.uxMix && i < steps.length - 1 && h('button', { class: 'lk-btn', type: 'button', onclick: () => shell.go(i + 1) }, `Sang bước ${i + 2} ›`)));
    requestAnimationFrame(syncInsets);
  }

  function enableFor(i) {
    const on = new Set(ON_BY_STEP[i] || ON_BY_STEP[1]);
    ALL_STEPS.forEach((sid) => lab.enable('br', sid, on.has(sid)));
  }

  function setBench(i, force) {
    const b = steps[i].bench;
    if (!b) return;
    if (!force && S.at[b] === i) return;
    S.at[b] = i;
    enableFor(i);
    S.replaying = true;
    lab.setup('br', { step: i, seed: D.seed });
    const log = D.log[i] || [];
    if (log.length) lab.preset('br', log);
    const B = lab.benches.br;
    S.seenInit = Math.max(S.seenInit, B.data.initSeq || 0);
    S.seenSeq = Math.max(S.seenSeq, B.data.vuaNho ? B.data.vuaNho.seq : 0);
    S.seenKl = Math.max(S.seenKl, B.data.ketLuanSeq || 0);
    S.replaying = false;
  }

  return {
    lab,
    state: S,
    canEnter(i) {
      return i !== 3 || tienHanhXong();
    },
    mix: {
      bid: () => steps[S.step].bench,
      reset: resetStep,
      replay(i) {
        const b = steps[i] && steps[i].bench;
        const last = ganNhat(i);
        if (!b || !last) return;
        enableFor(i);
        S.replaying = true;
        lab.setup('br', { step: i, seed: D.seed });
        const dSid = DRIP_ID[i];
        const todo = tachGiot(last.tongGiot).flatMap((g) => [['giot', Math.max(0, GIOT_CHON.indexOf(g))], [dSid]]);
        if (todo.length) lab.preset('br', todo);
        else {
          const B = lab.benches.br;
          (ONG_THEO_BUOC[i] || []).forEach((id) => {
            B.data.drops[id] = last.tongGiot;
            veOng(B, id, last.tongGiot);
          });
          B.data.tongGiot = last.tongGiot;
          BENCH.br.chem.show(B);
        }
        const B = lab.benches.br;
        S.seenInit = Math.max(S.seenInit, B.data.initSeq || 0);
        S.seenSeq = Math.max(S.seenSeq, B.data.vuaNho ? B.data.vuaNho.seq : 0);
        S.replaying = false;
        S.at[b] = -1;
      },
      knob: {
        rows: () => Object.entries(D.rows).flatMap(([st, list]) => list.map((r) => ({ ...r, step: Number(st), id: st + '/' + r.key }))),
        same: (r) => r.step === S.step && r.tongGiot === (lab.benches.br?.data?.tongGiot ?? -1),
      },
      compareRows: (list) => list.slice(-2),
      cols: {
        cond: ['Ống', (r) => r.cond || TEN_ONG[r.ongId] || ''],
        exp: ['Tổng giọt', (r) => r.exp],
        ref: ['Hiện tượng', (r) => r.ref],
        ratio: ['Br₂ phản ứng : chất', (r) => r.ratio],
      },
      nextAction(i) {
        if (i === 0) return { label: 'Tới bàn nước Br₂', act: () => pick('br') };
        if (i === 1 && !D.done[1] && (lab.benches.br?.data?.tongGiot || 0) > 0 && (lab.benches.br?.data?.tongGiot || 0) <= GIOT_VUA_DU) {
          return {
            label: 'Nhỏ Br₂ vào các ống',
            hint: `Nhỏ thêm quá ${GIOT_VUA_DU} giọt tới khi ống C₆H₅NH₂ giữ được màu vàng cam`,
            act: () => lab.act('br', 'drip2'),
          };
        }
        if (i === 2 && !D.done[2] && (lab.benches.br?.data?.tongGiot || 0) > 0 && (lab.benches.br?.data?.tongGiot || 0) < GIOT_VUA_DU) {
          return {
            label: 'Nhỏ Br₂ vào các ống',
            hint: `Nhỏ thêm tới ${GIOT_VUA_DU} giọt để đọc tỉ lệ Br₂ : chất`,
            act: () => lab.act('br', 'drip3'),
          };
        }
        if (i === 3 && lab.benches.br?.data?.khoaLuot) {
          return {
            label: 'Làm lại để thử đề mới',
            hint: 'Đã khoá lượt sai; rửa dụng cụ để nhận mẫu X mới',
            act: () => lab.rinse('br'),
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
      enableFor(i);
      lab.setHands(i !== 0, 'Bước 1 chỉ xem phòng. Sang bước của bàn này để tự tay làm thí nghiệm.');
      setBench(i);
      focus(i === 0 ? S.tour : steps[i].bench);
      if (i === 0 && !Object.keys(S.thumbs).length) setTimeout(makeThumbs, 400);
    },
    renderCard,
    renderPanel,
    isDone(i) { return !!D.done[i]; },
  };
}
