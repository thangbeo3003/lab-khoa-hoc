/* BÀI HỌC · CHEM10-25 · Nhận biết ion halide bằng AgNO₃.
   Nối lộ trình 4 bước và MIX với hai bàn thí nghiệm (mau, an) cho cả hai chế độ 2D và 3D. */
import { h, fmt } from '../../shell/shell.js';
import { procList, bindSafeArea, vcard, benchCard, tuckHandles, zoomBox } from '../../shell/labui.js';
import { createLab } from '../../kit/labset.js';
import {
  meta,
  steps,
  MIX,
  lab as DECL,
  ONG_MAU,
  MUOI,
  BANG_MUOI,
  V_MUOI_ML,
  C_MUOI,
  C_AGNO3,
  SEED_AN,
  SO_GIOT,
  seedDauPhien,
  ketTua,
} from './giao_an.js';

export { meta, steps, MIX };

const flat = new URLSearchParams(location.search).get('mode') === '2d';
const { createLab2d } = flat ? await import('../../flat/labset2d.js') : {};
const BENCH = Object.fromEntries(DECL.benches.map((b) => [b.id, b]));
const TOUR = DECL.benches.map((b) => b.id);

function bangKetQua(list, cols) {
  if (!list.length) {
    return h('p', {
      class: 'lk-empty',
      text: 'Chưa có dữ liệu. Nhỏ AgNO₃ vào từng ống trên bàn để ghi nhận hiện tượng.',
    });
  }
  return h(
    'table',
    { class: 'lk-table', style: 'table-layout:auto;width:100%' },
    h(
      'thead',
      {},
      h(
        'tr',
        {},
        cols.map((c, k) =>
          h('th', { text: c, style: k === 0 ? 'white-space:nowrap' : 'white-space:normal' })
        )
      )
    ),
    h(
      'tbody',
      {},
      list.map((r) =>
        h(
          'tr',
          {},
          (r.cols || []).map((cell, k) =>
            h('td', {
              text: cell,
              style: k === 0 ? 'white-space:nowrap;font-weight:600' : 'white-space:normal;overflow-wrap:anywhere',
            })
          )
        )
      )
    )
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

  shell.state.step = 0;

  const S = {
    step: 0,
    picks: new Set(D.picks),
    tour: null,
    tags: true,
    at: {},
    ui: null,
    acc: 0,
    moved: false,
    thumbs: {},
    lastSeq: { mau: 0, an: 0 },
    seedSatHach: seedDauPhien(),
    luotSatHach: 1,
    satHachDaThu: false,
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
  const resetBtn = h(
    'button',
    { class: 'lk-btn lk-reset', type: 'button', hidden: true, onclick: () => stage.resetView() },
    '⟲ Về góc chuẩn'
  );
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
    toastT = 5;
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
        lab.setNames(S.tags);
      },
    },
    'Tên dụng cụ'
  );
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
      cond && h('em', { text: cond })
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

  /* Khoá bước theo lộ trình mục 3: bước 3 mở khi xong bước 2; bước 4 mở khi xong bước 3. */
  function canEnter(i) {
    if (i <= 1) return true;
    if (i === 2) return !!D.done[1];
    if (i === 3) return !!D.done[2];
    return true;
  }

  /* Điều kiện hoàn thành từng bước; bước 3 và bước 4 chỉ mở Kết luận khi lượt đang chạy trên bàn an đã gán đúng 4/4 */
  const coCham = (i) => i === 2 || i === 3;
  const luotDat = (i) =>
    coCham(i) &&
    S.at.an === i &&
    !lab.benches.an.rinsing &&
    !!(lab.benches.an.data.cham && lab.benches.an.data.cham.dung === MUOI.length && !lab.benches.an.data.cham.trung) &&
    rows(i).length >= MUOI.length &&
    rows(i).every((r) => r.dat4);

  const DONE = [
    () => S.moved || S.picks.size > 0,
    () => new Set(rows(1).map((r) => r.key)).size >= MUOI.length,
    () => luotDat(2),
    () => luotDat(3),
  ];

  function check() {
    const i = S.step;
    if (i === 1 && DONE[1]()) D.bangMauChuan = rows(1).slice();
    if (D.done[i] || !DONE[i]()) return;
    D.done[i] = true;
    shell.save();
    shell.refresh();
    if (i === 1) {
      toast('Đã thử đủ 4 ống mẫu: bảng màu kết tủa đã sẵn sàng để nhận biết các ống mất nhãn.');
    } else if (i === 3) {
      toast('ĐẠT SÁT HẠCH: nhận biết đúng cả 4 ống chỉ với một lần thử mỗi ống.');
    }
  }

  function dongBoSuKienBan(bid) {
    const B = lab.benches[bid];
    const sk = B && B.data && B.data.suKien;
    if (!sk || sk.seq === S.lastSeq[bid]) return;
    S.lastSeq[bid] = sk.seq;
    const i = S.step;
    if (steps[i].bench !== bid) return;
    D.rows[i] = sk.rows.map((r) => ({ ...r, at: Date.now() }));
    const truoc = !!D.done[i];
    shell.save();
    syncTable();
    check();
    if (truoc === !!D.done[i]) shell.refresh();
  }

  lab.on('pick', pick);
  lab.on('say', toast);
  lab.on('mark', (bid, m) => {
    if (m && m.say) toast(m.say);
  });
  lab.on('rinse', (bid) => {
    toastT = 0;
    toastEl.hidden = true;
    if (bid === 'mau') {
      D.rows[1] = [];
      D.reveal[1] = false;
    } else if (bid === 'an') {
      const k = S.step === 3 ? 3 : 2;
      D.rows[k] = [];
      D.reveal[k] = false;
      if (k === 3) {
        S.seedSatHach += 1;
        S.luotSatHach += 1;
        S.satHachDaThu = false;
      }
    }
    shell.save();
    syncTable();
    shell.refresh();
  });
  lab.on('change', (bid) => {
    if (bid === 'an' && S.step === 3 && !lab.benches.an.rinsing) {
      const daThu = lab.benches.an.data && lab.benches.an.data.daThu;
      if (daThu && Object.keys(daThu).length > 0) S.satHachDaThu = true;
    }
    dongBoSuKienBan(bid);
    if (shown === bid) showEq(bid);
    if (S.ui && S.ui.bench === bid) {
      syncProc();
      syncRead();
      syncTable();
    }
  });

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
        unit: 'bàn ống nghiệm',
        cells: [
          ['Mỗi bàn', `${MUOI.length} ống`],
          ['Thuốc thử', 'AgNO₃'],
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
    if (ui && ui.table && ui.bench) {
      ui.table.replaceChildren(bangKetQua(rows(S.step), BENCH[ui.bench].cols));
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

    /* Ở bàn ống mất nhãn (bước 3), hiển thị thêm bảng tóm tắt dấu hiệu từ bước 2 nếu đã làm để đối chiếu */
    const dsMau = rows(1).length ? rows(1) : D.bangMauChuan || [];
    const bangMauThamChieu =
      i === 2 &&
      dsMau.length > 0 &&
      h(
        'div',
        { class: 'lk-box' },
        h('h3', { text: 'Bảng màu đã lập ở bàn Ống mẫu' }),
        bangKetQua(dsMau, BENCH.mau.cols)
      );

    put(
      host,
      ph('Bảng điều khiển', b ? 'Chạm dụng cụ trên bàn, hoặc bấm nút cùng số' : 'Chạm một bàn để tới gần'),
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
            })
          )
        ),
      b && [
        h('h3', { class: 'lk-sub', text: 'Việc của bàn này' }),
        proc,
        h('div', { class: 'lk-box' }, h('h3', { text: 'Bảng kết quả' }), table),
        bangMauThamChieu,
      ]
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
      h('span', {}, h('b', { text: b.name + '. ' }), b.text, b.note ? ' ' + b.note : '')
    );
  };

  const tomTatMau = () =>
    MUOI.map((m) => {
      const kt = ketTua(m, SO_GIOT);
      return kt.f ? `${m} cho kết tủa ${kt.mau} ${kt.f}` : `${m} vẫn trong suốt (không kết tủa)`;
    }).join(', ');

  function conclusion(i) {
    switch (i) {
      case 0:
        return [
          `Phòng có hai bàn ống nghiệm: bàn Ống mẫu lập bảng màu kết tủa khi nhỏ ${SO_GIOT} giọt AgNO₃ ${fmt(C_AGNO3, 1)} M vào ${V_MUOI_ML} mL từng dung dịch NaF, NaCl, NaBr, NaI ${fmt(C_MUOI, 1)} M; bàn Ống mất nhãn đối chiếu bảng màu để nhận ra bốn ống A, B, C, D.`,
          [
            'Bốn dung dịch muối ban đầu đều trong suốt, không màu nên không thể phân biệt bằng mắt khi chưa có thuốc thử.',
            'Chất thải chứa bạc được thu vào cốc thải riêng trên bàn, không đổ xuống bồn rửa.',
          ],
          'chưa nắm cách nối từ bảng mẫu sang nhận biết mẫu mất nhãn.',
        ];
      case 1: {
        const daLam = rows(1);
        const dau =
          daLam.length >= MUOI.length
            ? `Đã thử đủ ${daLam.length}/${MUOI.length} ống mẫu (${V_MUOI_ML} mL dung dịch ${fmt(C_MUOI, 1)} M + ${SO_GIOT} giọt AgNO₃ ${fmt(C_AGNO3, 1)} M): `
            : daLam.length > 0
              ? `Mới thử ${daLam.length}/${MUOI.length} ống (${daLam.map((r) => `${r.ong}: ${r.hienTuong}`).join('; ')}). Ở mức của bài (${V_MUOI_ML} mL mỗi dung dịch ${fmt(C_MUOI, 1)} M + ${SO_GIOT} giọt AgNO₃ ${fmt(C_AGNO3, 1)} M), mô hình cho: `
              : `Ở mức của bài (${V_MUOI_ML} mL mỗi dung dịch ${fmt(C_MUOI, 1)} M + ${SO_GIOT} giọt AgNO₃ ${fmt(C_AGNO3, 1)} M), mô hình cho: `;
        return [
          dau + tomTatMau() + '.',
          [
            'AgF tan tốt trong nước nên ống NaF không tạo kết tủa.',
            'Ba kết tủa AgCl, AgBr, AgI có màu đậm dần từ trắng → vàng nhạt → vàng.',
          ],
          'không có bảng chuẩn để đối chiếu khi gặp các ống mất nhãn ở bàn sau.',
        ];
      }
      case 2: {
        const soDung = rows(2).filter((r) => r.dat4).length;
        const bangIon = MUOI.map((m) => {
          const kt = ketTua(m, SO_GIOT);
          return `${BANG_MUOI[m].ion} → ${kt.f ? `${kt.f} (${kt.mau})` : 'không kết tủa'}`;
        }).join('; ');
        return [
          `Đã đối chiếu hiện tượng với bảng mẫu và nhận biết đúng ${soDung}/${MUOI.length} ống mất nhãn chỉ bằng ${SO_GIOT} giọt AgNO₃ ${fmt(C_AGNO3, 1)} M mỗi ống: ${bangIon}.`,
          [
            `Mỗi ống cùng ${V_MUOI_ML} mL dung dịch ${fmt(C_MUOI, 1)} M và cùng ${SO_GIOT} giọt AgNO₃ ${fmt(C_AGNO3, 1)} M, chỉ khác ion halide.`,
            'Có kết tủa hay không và màu của kết tủa quyết định nhãn muối của từng ống.',
          ],
          'chưa kiểm chứng được bảng màu có đủ để phân biệt trọn bộ bốn muối hay không.',
        ];
      }
      default: {
        const soDung = rows(3).filter((r) => r.dat4).length;
        return [
          `Đạt sát hạch (${soDung}/${MUOI.length} ống đúng, mỗi ống chỉ nhỏ 1 lần với ${SO_GIOT} giọt AgNO₃ ${fmt(C_AGNO3, 1)} M): biết trước dấu hiệu của từng ion halide với Ag⁺ thì một lần thử là đủ xác định cả bộ mẫu.`,
          [
            `Với ${SO_GIOT} giọt AgNO₃ ${fmt(C_AGNO3, 1)} M vào ${V_MUOI_ML} mL muối ${fmt(C_MUOI, 1)} M, Ag⁺ hết trước và tạo khoảng ${fmt(ketTua('NaCl', SO_GIOT).mg, 2)} mg AgCl, ${fmt(ketTua('NaBr', SO_GIOT).mg, 2)} mg AgBr hoặc ${fmt(ketTua('NaI', SO_GIOT).mg, 2)} mg AgI.`,
            'Một thuốc thử AgNO₃ phân biệt trọn bộ 4 ion F⁻, Cl⁻, Br⁻, I⁻ nhờ độ tan và màu sắc khác nhau của AgX.',
          ],
          '',
        ];
      }
    }
  }

  function setBench(i, force) {
    const b = steps[i].bench;
    if (!b) return;
    if (!force && S.at[b] === i) return;
    const prevAt = S.at[b];
    S.at[b] = i;
    if (b === 'mau') {
      lab.reset('mau');
      if (force) D.rows[1] = [];
    } else if (i === 2) {
      D.rows[2] = [];
      D.reveal[2] = false;
      lab.setup('an', { satHach: false, laySeed: () => SEED_AN });
    } else if (i === 3) {
      if ((force && prevAt === 3) || S.satHachDaThu) {
        S.seedSatHach += 1;
        S.luotSatHach += 1;
        S.satHachDaThu = false;
      }
      D.rows[3] = [];
      D.reveal[3] = false;
      lab.setup('an', { satHach: true, laySeed: () => S.seedSatHach, layLuot: () => S.luotSatHach });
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
    toast(
      i === 3
        ? 'Đã đặt lại Sát hạch: các ống A–D đã được xáo sang thứ tự mới.'
        : 'Đã đặt lại bước: bàn về trạng thái đầu.'
    );
  }

  function renderCard(i, host) {
    const s = steps[i];
    const done = !!D.done[i];
    const cham = coCham(i);
    const open = cham ? luotDat(i) : DONE[i]() || !!D.reveal[i];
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
            '‹ Về toàn cảnh'
          )
        ),
      h(
        'div',
        { class: 'lk-task' },
        h('b', {}, 'Làm thử', h('span', { class: 'lk-status' + (done ? ' is-done' : ''), text: done ? 'Đã làm' : 'Chưa làm' })),
        h('p', { text: flat && i === 0 ? 'Chạm vào hình một bàn để xem bộ ống nghiệm và thuốc thử.' : s.todo })
      )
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
          without && h('li', { class: 'is-without', text: 'Bỏ bước này thì ' + without })
        )
      );
    }
    put(
      host,
      h(
        'div',
        { class: 'lk-cardfoot' },
        !cham &&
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
            'Hiện kết luận'
          ),
        h('button', { class: 'lk-btn', type: 'button', onclick: () => resetStep(i) }, 'Đặt lại bước này'),
        done &&
          !shell.uxMix &&
          i < steps.length - 1 &&
          canEnter(i + 1) &&
          h('button', { class: 'lk-btn', type: 'button', onclick: () => shell.go(i + 1) }, `Sang bước ${i + 2} ›`)
      )
    );
    requestAnimationFrame(syncInsets);
  }

  return {
    lab,
    state: S,
    canEnter,
    mix: {
      bid: () => steps[S.step].bench,
      reset: resetStep,
      replay(i) {
        if (i !== 1) return;
        const nguon = rows(1).length ? rows(1) : D.bangMauChuan || [];
        const daCo = new Set(nguon.map((r) => r.key));
        const dsViec = ONG_MAU.filter(([, muoi]) => daCo.has(muoi)).map(([, muoi]) => ['d' + muoi.slice(2)]);
        if (!dsViec.length) return;
        lab.preset('mau', dsViec);
        S.at.mau = -1;
      },
      knob: {
        rows: () =>
          Object.entries(D.rows).flatMap(([step, list]) =>
            (list || []).map((r) => ({
              ...r,
              step: Number(step),
              id: `${step}/${r.key}/${r.nhanGan || ''}/${r.ketQua || ''}`,
            }))
          ),
        same: (r) => r.step === S.step,
      },
      cols: {
        ong: ['Ống', (r) => r.ong],
        hienTuong: ['Hiện tượng', (r) => r.hienTuong],
        eq: ['Phương trình', (r) => r.eq || '–'],
        nhanGan: ['Nhãn đã gán', (r) => r.nhanGan || 'chưa gán'],
        ketQua: ['Kết quả', (r) => r.ketQua || '–'],
      },
      nextAction(i) {
        if (i === 0) return { label: 'Quan sát bàn Ống mẫu', act: () => pick('mau') };
        if (i === 3 && lab.benches.an.data.khoaSatHach) {
          const busy = !!lab.proc('an')?.busy;
          return busy
            ? { label: 'Đang rửa ống và xáo đề mới…', disabled: true }
            : { label: 'Làm lại để xáo ống sang thứ tự mới', act: () => lab.rinse('an') };
        }
        return null;
      },
    },
    enter(i) {
      S.step = i;
      S.ui = null;
      toastT = 0;
      toastEl.hidden = true;
      lab.setHands(i !== 0, 'Bước 1 chỉ xem phòng. Sang bước của bàn này để tự tay nhỏ AgNO₃.');
      setBench(i, false);
      focus(i === 0 ? S.tour : steps[i].bench);
      if (i === 0 && !Object.keys(S.thumbs).length) setTimeout(makeThumbs, 400);
    },
    renderCard,
    renderPanel,
    isDone: (i) => !!D.done[i],
  };
}
