/* Bài học CHEM12-05: Phức chất của Cu²⁺ — tạo phức và thế phối tử (Hoá 12 · Bài 29).
   Nối 4 bước của bài với bàn thí nghiệm 2D/3D và khung lộ trình 5 vùng (MIX). */
import { h } from '../../shell/shell.js';
import { procList, resultTable, bindSafeArea, vcard, benchCard, tuckHandles, zoomBox } from '../../shell/labui.js';
import { createLab } from '../../kit/labset.js';
import { ganKiemBoCuc } from '../../kiem/kiem_bo_cuc.js';
import {
  meta, steps, MIX, lab as DECL,
  V_CU_ML, C_CU_CHUAN, C_NH3, C_HCL, TI_LE_KET_TUA, TI_LE_HOA_TAN, SO_DONG_TOI_DA,
  fmtGon, nongDoSatHach, luongCu, giotKetTuaCucDai, giotTanHet, nhoNH3, nhoHCl, apTrangThaiOng,
} from './giao_an.js';

export { meta, steps, MIX };

const flat = new URLSearchParams(location.search).get('mode') === '2d';
const { createLab2d } = flat ? await import('../../flat/labset2d.js') : {};

const BENCH = Object.fromEntries(DECL.benches.map((b) => [b.id, b]));
const TOUR = DECL.benches.map((b) => b.id);
const STEP_ACTIONS = {
  0: [],
  1: ['doan', 'giot', 'nhoNh3'],
  2: ['giotHcl', 'nhoHcl'],
  3: ['doanSh', 'nhoSh'],
};
const ALL_ACTIONS = ['doan', 'giot', 'nhoNh3', 'giotHcl', 'nhoHcl', 'doanSh', 'nhoSh'];

export function createLesson(shell) {
  const lab = (flat ? createLab2d : createLab)(shell.els.stage, DECL);
  const stage = lab.stage;
  ganKiemBoCuc(lab);
  shell.els.stage.closest('.lk').classList.add('is-v3');

  const D = shell.state.data;
  D.done = D.done || {};
  D.reveal = D.reveal || {};
  D.picks = D.picks || [];
  D.rows = D.rows || {};
  D.phucB1Giot = D.phucB1Giot || 0;
  if (!Number.isInteger(D.seedSh)) {
    D.seedSh = Math.floor(Math.random() * 900) + 1;
  }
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
    seenSeq: 0,
    replaying: false,
  };
  const rows = (i) => D.rows[i] || (D.rows[i] = []);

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
  stage.onFrame((dt) => {
    lab.update(dt);
    tick(dt);
  });

  let toastT = 0;
  const toast = (text) => {
    if (!text || S.replaying) return;
    toastEl.textContent = text;
    toastEl.hidden = false;
    toastT = 5.5;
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
    const cond = typeof b.cond === 'function' ? b.cond(lab.benches[id]) : b.cond;
    eqCard.replaceChildren(
      h('small', {}, h('i', { style: `background:${b.color}` }), b.name),
      h('b', { text: (steps[S.step] && steps[S.step].bench === id && steps[S.step].eq) || b.eq }), /* Lead 04/12: phương trình theo bước (bàn dùng ở 3 bước; bước HCl trước đây hiện phương trình của NH₃) */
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
  lab.on('say', toast);
  lab.on('mark', (_bid, m) => { if (m.say) toast(m.say); });

  /* Rửa ống (Làm lại): không tự chuyển bước; ở B1 khoá lại B2, ở B2 lấy lại 1 mL dung dịch phức như lúc mở B2, ở Sát hạch đổi sang seed mới */
  lab.on('rinse', (bid) => {
    if (bid !== 'cu') return;
    const B = lab.benches.cu;
    if (S.step === 1) {
      D.done[1] = false;
      D.reveal[1] = false;
      D.rows[1] = [];
      D.phucB1Giot = 0;
      D.done[2] = false;
      D.reveal[2] = false;
      D.rows[2] = [];
    } else if (S.step === 2) {
      B.opts.step = 2;
      B.opts.phucGiot = D.phucB1Giot || giotTanHet(luongCu(C_CU_CHUAN));
      D.done[2] = false;
      D.reveal[2] = false;
      D.rows[2] = [];
    } else if (S.step === 3) {
      D.seedSh = (D.seedSh || 0) + 1;
      B.opts.seed = D.seedSh;
      D.done[3] = false;
      D.reveal[3] = false;
      D.rows[3] = [];
    }
    shell.save();
    syncTable();
    syncRead();
    shell.refresh();
  });

  lab.on('change', (bid) => {
    const B = lab.benches[bid];
    if (B && !S.replaying && B.data.last && B.data.last.seq > S.seenSeq) {
      const r = { ...B.data.last, at: Date.now() };
      S.seenSeq = r.seq;
      const i = S.step;
      if (steps[i] && steps[i].bench === bid && r.step === i) {
        const list = rows(i);
        list.push(r);
        if (list.length > SO_DONG_TOI_DA) list.shift();
        if (i === 1 && r.tanHet) D.phucB1Giot = r.tongGiot;
        if (i === 3 && (r.duNh3 || r.khoaSh)) {
          if (D.done[3]) D.done[3] = false;
          stage.setTag?.('cu/tCu', { done: false });
          if (B.items?.tCu) B.items.tCu.done = false;
        }
        shell.save();
        syncTable();
        check();
        shell.refresh();
      }
    }
    if (shown === bid) showEq(bid);
    if (S.ui && S.ui.bench === bid) syncProc();
    syncRead();
  });

  const DONE = [
    () => S.moved || S.picks.size > 0,
    () => rows(1).some((r) => r.tanHet),
    () => rows(2).some((r) => r.mau === 'vang_luc'),
    () => {
      const list = rows(3);
      const last = list[list.length - 1];
      return !!(last && last.datSh && !last.duNh3);
    },
  ];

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
        label: 'Phòng lab hôm nay có',
        big: '1',
        unit: 'bàn thí nghiệm',
        cells: [
          ['Mẫu thử', `CuSO₄ ${V_CU_ML} mL`],
          ['Thuốc thử', 'NH₃ · HCl đặc'],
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
    if (ui.cells.length !== r.cells.length) {
      ui.cells = r.cells.map(() => vcard());
      ui.vcards.style.gridTemplateColumns = ui.cells.length === 4 ? 'repeat(2, minmax(0, 1fr))' : '';
      ui.vcards.replaceChildren(...ui.cells.map((c) => c.el));
    }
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
    const r0 = readout(i);
    const cells = r0.cells.map(() => vcard());
    const vcards = h('div', {
      class: 'lk-vcards',
      style: cells.length === 4 ? 'grid-template-columns:repeat(2, minmax(0, 1fr))' : null,
    }, cells.map((c) => c.el));
    const label = h('span');
    const big = h('b');
    const unit = h('em');
    const proc = b && h('div', { class: 'hg-compact' });
    const table = b && h('div');

    put(
      host,
      ph('Bảng điều khiển', b ? 'Tay làm trên bàn, hoặc bấm nút cùng số' : 'Chạm vào bàn để tới gần'),
      h('div', { class: 'lk-read' }, label, h('div', {}, big, unit)),
      vcards,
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

    S.ui = { label, big, unit, cells, vcards, bench: b || null, proc, table };
    syncRead();
    syncProc();
    syncTable();
  }

  const where = (id) => {
    const b = BENCH[id];
    return h('p', { class: 'lk-where' }, h('i', { class: 'lk-dot', style: `background:${b.color}` }), h('span', {}, h('b', { text: b.name + '. ' }), b.text, b.note ? ' ' + b.note : ''));
  };

  function conclusion(i) {
    switch (i) {
      case 0:
        return [
          `Bàn thí nghiệm có một ống CuSO₄ ${fmtGon(C_CU_CHUAN)} M (${V_CU_ML} mL) trên giá gỗ và hai lọ thuốc thử có ống hút (NH₃ ${C_NH3} M dùng ở B1, HCl đặc ${C_HCL} M dùng ở B2), cùng cụm cốc thải, vòi rửa, bình tia.`,
          [
            'Theo dõi cùng một mẫu đồng qua hai bước liên tiếp: tạo phức với NH₃ rồi thay phối tử bằng Cl⁻.',
            'Muối đồng sau thí nghiệm đổ vào cốc thải, không đổ xuống cống.',
          ],
          'chưa nắm được bố trí dụng cụ trước khi nhỏ từng đợt thuốc thử.',
        ];
      case 1: {
        const cu = luongCu(C_CU_CHUAN);
        const n = giotTanHet(cu);
        const k = giotKetTuaCucDai(cu);
        return [
          `Với ${V_CU_ML} mL CuSO₄ ${fmtGon(C_CU_CHUAN)} M (${fmtGon(cu)} mmol Cu²⁺), mốc vừa đủ theo phương trình là ${n} giọt NH₃ ${C_NH3} M: ${k} giọt đầu tạo kết tủa xanh Cu(OH)₂↓; thêm tiếp ${n - k} giọt NH₃ thì kết tủa tan hết thành phức [Cu(NH₃)₄]²⁺ màu xanh lam đậm.`,
          [
            'Cu²⁺ + 2NH₃ + 2H₂O → Cu(OH)₂↓ + 2NH₄⁺',
            'Cu(OH)₂ + 4NH₃ → [Cu(NH₃)₄]²⁺ + 2OH⁻',
          ],
          'không có dung dịch phức [Cu(NH₃)₄]²⁺ để thử phản ứng thế phối tử ở B2.',
        ];
      }
      case 2:
        return [
          `Khi nhỏ HCl đặc ${C_HCL} M vào dung dịch phức, H⁺ trung hoà NH₃ làm mất màu xanh lam đậm của [Cu(NH₃)₄]²⁺ về Cu²⁺ xanh nhạt; khi [Cl⁻] tăng cao, Cl⁻ thế chỗ phối tử tạo [CuCl₄]²⁻ màu vàng lục.`,
          [
            '[Cu(NH₃)₄]²⁺ + 4H⁺ → Cu²⁺ + 4NH₄⁺',
            'Cu²⁺ + 4Cl⁻ ⇌ [CuCl₄]²⁻',
          ],
          'chưa thấy được phối tử khác nhau cho màu phức chất khác nhau quanh cùng ion Cu²⁺.',
        ];
      default: {
        const cSh = lab.benches.cu?.data?.nongDoM ?? nongDoSatHach(D.seedSh ?? 0);
        const cu = luongCu(cSh);
        const n = giotTanHet(cu);
        const k = giotKetTuaCucDai(cu);
        const nChuan = giotTanHet(luongCu(C_CU_CHUAN));
        return [
          `Với ${V_CU_ML} mL CuSO₄ ${fmtGon(cSh)} M (${fmtGon(cu)} mmol Cu²⁺), cần đúng ${n} giọt NH₃ ${C_NH3} M: ${k} giọt đầu tạo kết tủa Cu(OH)₂ cực đại và ${n - k} giọt tiếp theo hoà tan hết kết tủa.`,
          [
            `Tỉ lệ cả quá trình là ${TI_LE_KET_TUA + TI_LE_HOA_TAN} mol NH₃ cho mỗi mol Cu²⁺, nên số giọt cần tỉ lệ thuận với nồng độ Cu²⁺ (${fmtGon(C_CU_CHUAN)} M cần ${nChuan} giọt).`,
          ],
          '',
        ];
      }
    }
  }

  function enableForStep(i) {
    const on = new Set(STEP_ACTIONS[i] || []);
    ALL_ACTIONS.forEach((sid) => lab.enable('cu', sid, on.has(sid)));
  }

  function setBench(i, force) {
    const b = steps[i].bench;
    if (!b) return;
    if (!force && S.at[b] === i) return;
    S.at[b] = i;
    enableForStep(i);
    const phucGiot = i === 2 ? (D.phucB1Giot || giotTanHet(luongCu(C_CU_CHUAN))) : 0;
    const seed = i === 3 ? D.seedSh : null;
    lab.setup('cu', { step: i, phucGiot, seed });
    if (!force && (i === 1 || i === 2) && rows(i).length) {
      const last = rows(i)[rows(i).length - 1];
      const B = lab.benches.cu;
      if (i === 1) {
        const st = nhoNH3(luongCu(C_CU_CHUAN), last.tongGiot);
        B.st.doan = true;
        B.st.giot = true;
        B.st.nhoNh3 = true;
        if (last.duDoan != null) B.level.doan = last.duDoan;
        Object.assign(B.data, { lan: last.lan || rows(1).length, giotNh3: last.tongGiot, st, tanHet: st.tanHet, lastSeq: last.seq || 0 });
        apTrangThaiOng(B, st);
      } else {
        const st = nhoHCl(B.data.gocPhuc, last.tongGiot);
        B.st.giotHcl = true;
        B.st.nhoHcl = true;
        Object.assign(B.data, { lan: last.lan || rows(2).length, giotHcl: last.tongGiot, st, mau: st.mau, lastSeq: last.seq || 0 });
        apTrangThaiOng(B, st);
      }
      B.d.chem.show(B);
      syncProc();
      syncRead();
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
    } else {
      if (i === 1) {
        D.phucB1Giot = 0;
        D.done[2] = false;
        D.reveal[2] = false;
        D.rows[2] = [];
      } else if (i === 3) {
        D.seedSh = (D.seedSh || 0) + 1;
      }
      setBench(i, true);
    }
    shell.save();
    shell.refresh();
    shell.rerenderPanel();
    toast('Đã đặt lại bước về trạng thái ban đầu.');
  }

  function renderCard(i, host) {
    const s = steps[i];
    const done = !!D.done[i];
    const open = i === 3 ? done : (done || D.reveal[i]);
    const at = i === 0 ? S.tour : s.bench;

    put(
      host,
      ph('Bước này', `Bước ${i + 1}/${steps.length} · Câu hỏi → Làm thử → Kết luận`),
      h('div', { class: 'lk-step-head' }, h('span', { class: 'lk-num', text: String(i + 1) }), h('span', { class: 'lk-short', text: s.short })),
      h('h2', { class: 'lk-q', text: s.q }),
      at && where(at),
      i === 0 && S.tour && h('div', { class: 'lk-cardfoot' }, h('button', {
        class: 'lk-btn',
        type: 'button',
        onclick: () => {
          S.tour = null;
          focus(null);
          shell.refresh();
          shell.rerenderPanel();
        },
      }, '‹ Về toàn cảnh')),
      h('div', { class: 'lk-task' },
        h('b', {}, 'Làm thử', h('span', { class: 'lk-status' + (done ? ' is-done' : ''), text: done ? 'Đã làm' : 'Chưa làm' })),
        h('p', { text: flat && i === 0 ? 'Chạm vào hình bàn thí nghiệm để tới gần xem ống CuSO₄ và các lọ thuốc thử.' : s.todo })),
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
      h('div', { class: 'lk-cardfoot' },
        !open && i !== steps.length - 1 && h('button', { class: 'lk-btn is-pri', type: 'button', onclick: () => { D.reveal[i] = true; shell.save(); shell.refresh(); } }, 'Hiện kết luận'), /* bước Sát hạch có chấm: chỉ hiện kết luận sau khi đạt */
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
      /* Màn Giải thích (giai.buoc: 1) dựng lại trạng thái phức đã tạo ở B1 để sân khấu và ba ô đọc khớp với lời giải thích */
      replay(i) {
        if (i !== 1 || !rows(1).length) return;
        const last = rows(1)[rows(1).length - 1];
        S.replaying = true;
        enableForStep(1);
        lab.setup('cu', { step: 1, phucGiot: 0 });
        const B = lab.benches.cu;
        const st = nhoNH3(luongCu(C_CU_CHUAN), last.tongGiot);
        B.data.st = st;
        B.data.giotNh3 = last.tongGiot;
        B.data.tanHet = st.tanHet;
        apTrangThaiOng(B, st);
        B.d.chem.show(B);
        S.replaying = false;
        S.at.cu = -1;
        syncRead();
      },
      knob: {
        rows: () => Object.entries(D.rows).flatMap(([step, list]) => list.map((r, idx) => ({ ...r, step: Number(step), id: step + '/' + (r.seq || idx) }))),
        same: (r) => r.step === S.step && r.seq === lab.benches.cu?.data?.lastSeq,
      },
      cols: {
        cond: ['Lần nhỏ', (r) => r.cond],
        exp: ['Tổng giọt', (r) => r.exp],
        ref: ['Hiện tượng', (r) => r.ref],
        ratio: ['Dự đoán', (r) => r.ratio],
      },
      nextAction(i) {
        if (i === 0) return { label: 'Quan sát bàn phức chất Cu²⁺', act: () => pick('cu') };
        if (i === 3) {
          const d = lab.benches.cu?.data;
          if (d && d.khoaSh) {
            return { label: 'Làm lại: rửa ống để thử đề mới', act: () => lab.rinse('cu') };
          }
        }
        return null;
      },
    },
    enter(i) {
      S.step = i;
      S.ui = null;
      toastT = 0;
      toastEl.hidden = true;
      lab.setHands(i !== 0, 'Bước 1 chỉ xem phòng. Sang bước thí nghiệm để tự tay nhỏ thuốc thử.');
      if (i === 0) enableForStep(1);
      else setBench(i);
      focus(i === 0 ? S.tour : steps[i].bench);
      if (i === 0 && !Object.keys(S.thumbs).length) setTimeout(makeThumbs, 400);
    },
    renderCard,
    renderPanel,
    canEnter(i) { return i !== 2 || !!D.done[1]; },
    isDone(i) { return !!D.done[i]; },
  };
}
