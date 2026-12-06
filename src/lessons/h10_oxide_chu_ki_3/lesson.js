/* BÀI HỌC · CHEM10-12 · Tính acid – base của oxide và hydroxide chu kì 3.
   Nối lộ trình 4 bước và MIX với hai bàn thí nghiệm (oxide, co2) ở cả hai chế độ 2D và 3D. */
import { h, fmt } from '../../shell/shell.js';
import { procList, bindSafeArea, vcard, benchCard, tuckHandles, zoomBox } from '../../shell/labui.js';
import { createLab } from '../../kit/labset.js';
import {
  meta,
  steps,
  MIX,
  lab as DECL,
  OXIDES,
  MUC_LUONG_BOT,
  MUC_GIOT_CO3,
  EQ_OXIDE_DU,
  EQ_OXIDE_SAT_HACH,
  VIEC_BUOC_2,
  VIEC_BUOC_4,
  V_NUOC_OXIDE_ML,
  V_BAN_CO2_ML,
  C_HNO3,
  C_NA2CO3,
  SO_GIOT_CHI_THI,
  seedDauPhien,
  seedKeTiep,
} from './giao_an.js';

export { meta, steps, MIX };

const flat = new URLSearchParams(location.search).get('mode') === '2d';
const { createLab2d } = flat ? await import('../../flat/labset2d.js') : {};
const BENCH = Object.fromEntries(DECL.benches.map((b) => [b.id, b]));
const TOUR = DECL.benches.map((b) => b.id);

const COLS_BUOC_4 = ['Ống', 'Hiện tượng quan sát', 'Nhãn đã chọn', 'Kết quả'];

function bangKetQua(list, cols, emptyMsg) {
  if (!list.length) {
    return h('p', {
      class: 'lk-empty',
      text: emptyMsg || 'Chưa có lượt thử nào ở bước này.',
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
    ui: null,
    acc: 0,
    moved: false,
    thumbs: {},
    lastSeq: { oxide: 0, co2: 0 },
    seedSatHach: seedDauPhien(),
    luotSatHach: 1,
  };
  const rows = (i) => D.rows[i] || (D.rows[i] = []);

  const tapOxideDaThuQuy = () =>
    new Set(
      rows(1)
        .filter((r) => r.chiThi === 'quy' && r.oxide)
        .map((r) => r.oxide)
    );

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
  zoomBox(lab, shell.els.stage); /* Thanh − % + hiện ở cả hai mode 2D và 3D */

  /* Bước 4 là bước chấm Sát hạch */
  const laSatHach = (i) => i === 3;
  const luotDatSatHach = () =>
    S.at.oxide === 3 &&
    !lab.benches.oxide.rinsing &&
    !!lab.benches.oxide.data.datSatHach &&
    rows(3).length === OXIDES.length &&
    rows(3).every((r) => r.dat3);

  /* Khoá bước theo mục 3 của đề: bước 2 và bước 3 mở độc lập; bước 4 mở khi bước 2 đã xong */
  function canEnter(i) {
    if (i === 3) return !!D.done[1];
    return true;
  }

  const DONE = [
    () => S.moved || S.picks.size > 0,
    () => tapOxideDaThuQuy().size >= OXIDES.length,
    () => rows(2).some((r) => r.ngungSui),
    () => luotDatSatHach(),
  ];

  let shown = null;
  function showEq(id) {
    const b = id && BENCH[id];
    eqCard.hidden = !b;
    if (!b) return;
    const eqTxt =
      S.step === 3
        ? luotDatSatHach()
          ? EQ_OXIDE_DU
          : EQ_OXIDE_SAT_HACH
        : (steps[S.step] && steps[S.step].eq) || b.eq;
    const cond = typeof b.cond === 'function' ? b.cond(lab.benches[id]) : b.cond;
    eqCard.replaceChildren(
      h('small', {}, h('i', { style: `background:${b.color}` }), b.name),
      h('b', { text: eqTxt }),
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

  function check() {
    const i = S.step;
    if (D.done[i] || !DONE[i]()) return;
    D.done[i] = true;
    shell.save();
    shell.refresh();
    if (i === 1) {
      toast('Đã thử đủ cả 3 oxide chu kì 3 với quỳ tím: bước Sát hạch đã mở.');
    } else if (i === 2) {
      toast('Đã kiểm chứng tới lúc ống HNO₃ ngừng sủi thêm bọt CO₂.');
    } else if (i === 3) {
      toast('ĐẠT SÁT HẠCH: nhận biết đúng cả 3 ống mẫu mất nhãn.');
    }
  }

  function dongBoSuKienBan(bid) {
    const B = lab.benches[bid];
    const sk = B && B.data && B.data.suKien;
    if (!sk || sk.seq === S.lastSeq[bid]) return;
    S.lastSeq[bid] = sk.seq;
    const i = S.step;
    if (steps[i].bench !== bid) return;
    if (bid === 'oxide' && i !== 3) return;
    D.rows[i] = sk.rows.map((r) => ({ ...r, at: Date.now() }));
    const truoc = !!D.done[i];
    shell.save();
    syncTable();
    syncRead();
    if (shown === bid) showEq(bid);
    check();
    if (truoc === !!D.done[i]) shell.refresh();
  }

  lab.on('pick', pick);
  lab.on('say', toast);
  lab.on('mark', (_bid, m) => {
    if (m && m.say) toast(m.say);
  });
  lab.on('done', (bid, row) => {
    const i = S.step;
    if (steps[i].bench !== bid || !row) return;
    if (bid === 'oxide' && i === 1) {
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
    }
  });
  lab.on('rinse', (bid) => {
    /* Làm lại không bao giờ tự chuyển phần (CD11b).
       Bước 2: giữ nguyên D.rows[1] để tích luỹ đủ 3 oxide.
       Bước 3: xoá lịch sử giọt của lượt vừa rửa.
       Bước 4: tăng seed sang đề mới và xoá bảng Sát hạch cũ. */
    if (bid === 'co2' && S.step === 2) {
      D.rows[2] = [];
    } else if (bid === 'oxide' && S.step === 3) {
      S.seedSatHach = seedKeTiep(S.seedSatHach);
      S.luotSatHach += 1;
      D.rows[3] = [];
      D.reveal[3] = false;
    }
    shell.save();
    syncTable();
    syncRead();
    if (shown === bid) showEq(bid);
    shell.refresh();
  });
  lab.on('change', (bid) => {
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
        big: '2',
        unit: 'bàn thí nghiệm',
        cells: [
          ['Bàn 1', `3 oxide · ${V_NUOC_OXIDE_ML} mL H₂O`],
          ['Bàn 2', `Na₂CO₃ ${fmt(C_NA2CO3, 1)} M + HNO₃`],
          ['Đã xem', `${TOUR.filter((id) => S.picks.has(id)).length}/${TOUR.length}`],
        ],
      };
    }
    return BENCH[b].chem.read(lab.benches[b]);
  }

  function syncRead() {
    const ui = S.ui;
    if (!ui) return;
    /* Bước 4 Sát hạch: ẩn hoàn toàn ô đọc (pH, độ tan, môi trường) cho tới khi chấm đạt */
    const anRead = S.step === 3 && !luotDatSatHach();
    if (ui.readWrap) ui.readWrap.hidden = anRead;
    if (ui.cardsWrap) ui.cardsWrap.hidden = anRead;
    if (anRead) return;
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

  function colsOfStep(i) {
    if (i === 3) return COLS_BUOC_4;
    const b = steps[i].bench;
    return b ? BENCH[b].cols : [];
  }

  function syncTable() {
    const ui = S.ui;
    if (ui && ui.table && ui.bench) {
      const msg =
        S.step === 3
          ? 'Nhỏ quỳ tím vào 3 ống X, Y, Z rồi gán nhãn để ghi nhận kết quả.'
          : S.step === 2
            ? 'Nhỏ Na₂CO₃ vào hai ống để ghi nhận hiện tượng và lượng CO₂ sinh ra.'
            : 'Xúc một bột oxide, cho vào ống, lắc rồi nhỏ chỉ thị để ghi nhận kết quả.';
      ui.table.replaceChildren(bangKetQua(rows(S.step), colsOfStep(S.step), msg));
    }
  }

  function renderPanel(i, host) {
    const b = steps[i].bench;
    const cells = [0, 1, 2].map(() => vcard());
    const label = h('span');
    const big = h('b');
    const unit = h('em');
    const readWrap = h('div', { class: 'lk-read' }, label, h('div', {}, big, unit));
    const cardsWrap = h('div', { class: 'lk-vcards' }, cells.map((c) => c.el));
    const proc = b && h('div', { class: 'hg-compact' });
    const table = b && h('div');

    put(
      host,
      ph('Bảng điều khiển', b ? 'Chạm dụng cụ trên bàn, hoặc bấm nút cùng số' : 'Chạm một bàn để tới gần'),
      readWrap,
      cardsWrap,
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
              text: typeof BENCH[id].cond === 'function' ? BENCH[id].cond(lab.benches[id]) : BENCH[id].cond,
            })
          )
        ),
      b && [
        h('h3', { class: 'lk-sub', text: 'Việc của bàn này' }),
        proc,
        h('div', { class: 'lk-box' }, h('h3', { text: 'Bảng kết quả' }), table),
      ]
    );
    S.ui = { label, big, unit, cells, readWrap, cardsWrap, bench: b || null, proc, table };
    syncRead();
    syncProc();
    syncTable();
  }

  const where = (id) => {
    const b = BENCH[id];
    const moTa =
      id === 'oxide' && S.step === 3
        ? `Ba ống X, Y, Z chứa ${V_NUOC_OXIDE_ML} mL nước đã cho sẵn từng oxide chu kì 3 nhưng mất nhãn. Dùng lọ quỳ tím (${SO_GIOT_CHI_THI} giọt mỗi ống) để nhận biết.`
        : b.text;
    return h(
      'p',
      { class: 'lk-where' },
      h('i', { class: 'lk-dot', style: `background:${b.color}` }),
      h('span', {}, h('b', { text: b.name + '. ' }), moTa, b.note ? ' ' + b.note : '')
    );
  };

  /* Câu Kết luận chép đúng từ mục 8 của đề */
  function conclusion(i) {
    switch (i) {
      case 0:
        return [
          `Phòng thí nghiệm gồm hai bàn: bàn 1 khảo sát ba oxide chu kì 3 (Na₂O, MgO, P₂O₅) trong ${V_NUOC_OXIDE_ML} mL nước cất với chỉ thị; bàn 2 nhỏ Na₂CO₃ ${fmt(C_NA2CO3, 1)} M vào ${V_BAN_CO2_ML} mL HNO₃ ${fmt(C_HNO3, 2)} M để so độ mạnh acid.`,
          [
            'Mỗi phép thử đều có ống nước cất đối chứng nhận cùng lượng thuốc thử để so sánh.',
            'Hoá chất đã dùng đổ vào cốc thải trước khi rửa dưới vòi và tráng nước cất.',
          ],
          'chưa nắm bố cục hai bàn trước khi tiến hành.',
        ];
      case 1:
        return [
          'Sau khi lắc với nước, Na₂O tan hết cho dung dịch kiềm mạnh (pH > 13, quỳ hoá xanh đậm), MgO rất ít tan để lại cặn trắng và chỉ cho pH base yếu (pH ≈ 10,4, quỳ hoá xanh nhạt), còn P₂O₅ tan hết cho dung dịch acid (pH < 2, quỳ hoá đỏ); ống nước cất (pH = 7) quỳ vẫn tím.',
          [
            'Đi từ Na sang Mg rồi P trong chu kì 3, độ tan tạo kiềm và pH giảm dần, chuyển từ oxide base mạnh qua base yếu sang oxide acid.',
            'Ống nước cất đối chứng giữ pH = 7, xác nhận sự đổi pH và màu chỉ thị ở ống thí nghiệm là do phản ứng của từng oxide với nước.',
          ],
          'thiếu bằng chứng thực nghiệm về chiều biến đổi tính base – acid trong chu kì 3.',
        ];
      case 2:
        return [
          'Tới 10 giọt Na₂CO₃ 0,5 M, ống HNO₃ loãng sủi bọt khí CO₂ không màu trong khi ống nước cất không có hiện tượng; từ giọt 11 trở đi đợt nhỏ mới không sủi thêm bọt vì 0,500 mmol HNO₃ đã phản ứng hết.',
          [
            'HNO₃ đẩy được H₂CO₃ (kém bền, phân huỷ thành CO₂ và H₂O) ra khỏi muối Na₂CO₃, chứng tỏ HNO₃ có tính acid mạnh hơn H₂CO₃.',
            'Đi từ C sang N trong chu kì 2, tính acid của hydroxide tương ứng tăng từ H₂CO₃ đến HNO₃.',
          ],
          'chưa thấy cách so sánh trực tiếp độ mạnh giữa hai oxoacid trong cùng chu kì.',
        ];
      default:
        return [
          'Ba mẫu tách nhau nhờ độ tan trong nước và vùng pH đọc qua màu quỳ tím: MgO rất ít tan còn cặn trắng và cho pH base yếu (quỳ xanh nhạt); hai ống tan hết khác hẳn vùng pH vì Na₂O cho kiềm mạnh pH > 13 (quỳ xanh đậm) còn P₂O₅ cho acid pH < 2 (quỳ đỏ).',
          [
            'Độ tan và pH dung dịch phản ánh sự chuyển dần từ oxide base mạnh qua base yếu sang oxide acid trong chu kì 3.',
          ],
          '',
        ];
    }
  }

  function cauHinhBanOxide(laBuocSatHach) {
    VIEC_BUOC_2.forEach((sid) => lab.enable('oxide', sid, !laBuocSatHach));
    VIEC_BUOC_4.forEach((sid) => lab.enable('oxide', sid, laBuocSatHach));
  }

  function setBench(i, force) {
    const b = steps[i].bench;
    if (!b) return;
    if (!force && S.at[b] === i) return;
    const prevAt = S.at[b];
    S.at[b] = i;

    if (b === 'oxide') {
      if (i === 1) {
        cauHinhBanOxide(false);
        lab.setup('oxide', {
          satHach: false,
          daCoQuy: tapOxideDaThuQuy,
        });
      } else if (i === 3) {
        if (force && prevAt === 3) {
          S.seedSatHach = seedKeTiep(S.seedSatHach);
          S.luotSatHach += 1;
        }
        D.rows[3] = [];
        D.reveal[3] = false;
        cauHinhBanOxide(true);
        lab.setup('oxide', {
          satHach: true,
          laySeed: () => S.seedSatHach,
          layLuot: () => S.luotSatHach,
        });
      }
    } else if (b === 'co2') {
      if (force) D.rows[2] = [];
      lab.reset('co2');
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
    if (shown) showEq(shown);
    shell.save();
    shell.refresh();
    shell.rerenderPanel();
    toast(
      i === 3
        ? 'Đã đặt lại Sát hạch: các ống X, Y, Z đã được xáo sang bộ mẫu mới.'
        : 'Đã đặt lại bước: bàn về trạng thái đầu.'
    );
  }

  function renderCard(i, host) {
    const s = steps[i];
    const done = !!D.done[i];
    const cham = laSatHach(i);
    const open = cham ? luotDatSatHach() : done || !!D.reveal[i];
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
        h('p', { text: flat && i === 0 ? 'Chạm vào hình một bàn để xem dụng cụ và ống đối chứng.' : s.todo })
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
        /* Bước 4 Sát hạch không có nút Hiện kết luận trước khi đạt */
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

  const latest = (i) => {
    const ds = rows(i);
    return ds.length ? ds[ds.length - 1] : null;
  };

  return {
    lab,
    state: S,
    canEnter,
    mix: {
      bid: () => steps[S.step].bench,
      reset: resetStep,
      /* Màn Giải thích (giai.buoc = 1) dựng lại lượt gần nhất của bước 2 trên bàn oxide */
      replay(i) {
        if (i !== 1) return;
        const r = latest(1);
        if (!r || !r.oxide) return;
        cauHinhBanOxide(false);
        lab.setup('oxide', { satHach: false, daCoQuy: tapOxideDaThuQuy });
        const stepXuc = r.oxide === 'MgO' ? 'xucMg' : r.oxide === 'P2O5' ? 'xucP' : 'xucNa';
        const stepCt = r.chiThi === 'pp' ? 'thuPp' : 'thuQuy';
        const idxLuong = Math.max(0, MUC_LUONG_BOT.indexOf(r.gam));
        lab.preset('oxide', [['luong', idxLuong], [stepXuc], ['do'], ['lac'], [stepCt]]);
        S.at.oxide = -1;
      },
      compareRows: (list) => list.slice(-2),
      knob: {
        rows: () =>
          Object.entries(D.rows).flatMap(([step, list]) =>
            (list || []).map((r) => ({
              ...r,
              step: Number(step),
              id: `${step}/${r.key}/${r.nhanChon || ''}/${r.ketQua || ''}`,
            }))
          ),
        same: (r) => {
          if (r.step !== S.step) return false;
          if (S.step === 1) return r.key === lab.benches.oxide.run?.row?.key;
          if (S.step === 2) return Number(r.tongGiot) === Number(lab.benches.co2.data?.tongGiot || -1);
          if (S.step === 3) return r.ong === `Ống ${lab.benches.oxide.data?.vuaGan || 'Z'}`;
          return true;
        },
      },
      cols: {
        oxideLuong: ['Oxide · lượng', (r) => r.oxideLuong],
        chiThiTen: ['Chỉ thị', (r) => r.chiThiTen],
        doTanMau: ['Độ tan & màu', (r) => r.doTanMau],
        phMoiTruong: ['pH · môi trường', (r) => r.phMoiTruong],
        tongGiotTxt: ['Tổng giọt Na₂CO₃', (r) => r.tongGiotTxt],
        ongAcidTxt: ['Ống HNO₃', (r) => r.ongAcidTxt],
        ongNuocTxt: ['Ống nước cất', (r) => r.ongNuocTxt],
        co2SinhTxt: ['CO₂ sinh ra', (r) => r.co2SinhTxt],
        ong: ['Ống', (r) => r.ong],
        hienTuong: ['Hiện tượng quan sát', (r) => r.hienTuong],
        nhanChon: ['Nhãn đã chọn', (r) => r.nhanChon || '—'],
        ketQua: ['Kết quả', (r) => r.ketQua || '—'],
      },
      nextAction(i) {
        if (i === 0) return { label: 'Quan sát bàn Oxide chu kì 3', act: () => pick('oxide') };
        if (i === 1 && lab.proc('oxide')?.rinse?.next) {
          return { label: 'Làm lại: rửa ống để thử oxide kế tiếp', act: () => lab.rinse('oxide') };
        }
        if (i === 3 && lab.benches.oxide.data.khoaSatHach) {
          const busy = !!lab.proc('oxide')?.busy;
          return busy
            ? { label: 'Đang rửa ống và xáo đề mới…', disabled: true }
            : { label: 'Làm lại để thử đề mới', act: () => lab.rinse('oxide') };
        }
        return null;
      },
    },
    enter(i) {
      S.step = i;
      S.ui = null;
      toastT = 0;
      toastEl.hidden = true;
      void MUC_GIOT_CO3;
      lab.setHands(i !== 0, 'Bước 1 chỉ xem phòng. Sang bước của bàn này để tự tay làm thí nghiệm.');
      setBench(i, false);
      focus(i === 0 ? S.tour : steps[i].bench);
      if (i === 0 && !Object.keys(S.thumbs).length) setTimeout(makeThumbs, 400);
    },
    renderCard,
    renderPanel,
    isDone: (i) => !!D.done[i],
  };
}
