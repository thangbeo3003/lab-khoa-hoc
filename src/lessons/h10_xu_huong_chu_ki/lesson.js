/* Bài CHEM10-10 · Xu hướng bán kính, độ âm điện, tính kim loại – phi kim (Hoá 10 · Chương 2 · Bài 6 · tr. 34–39).
   Nối 5 bước của giáo án với bộ máy bàn 2D/3D dùng chung, khung đồ thị RunGraph theo Z và khung lộ trình MIX 5 vùng. */

import { h } from '../../shell/shell.js';
import {
  procList, bindSafeArea, vcard, benchCard, tuckHandles, zoomBox,
} from '../../shell/labui.js';
import { RunGraph } from '../../shell/graph.js';
import { createLab } from '../../kit/labset.js';
import {
  meta, steps, MIX, lab as DECL, COLS_BANG, VIEC_HALOGEN,
  MUC_GIOT_CL2, MAU, HIEN_THI,
  DS_DAY_DO_THI, DS_DAI_LUONG_DO_THI,
  diemDoThi, duHaiMucHalogen, seedMoi, seedDauPhien,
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
      text: 'Chưa có dữ liệu ở màn này. Làm từng việc trên bàn để ghi nhận kết quả.',
    });
  }
  const cols = stepIdx === 1
    ? COLS_BANG.buoc2
    : stepIdx === 2
      ? COLS_BANG.buoc3
      : stepIdx === 3
        ? COLS_BANG.buoc4
        : COLS_BANG.buoc5;
  const keys = stepIdx === 1
    ? ['chauB2', 'htB2', 'h2B2', 'phB2']
    : stepIdx === 2
      ? ['ongB3', 'dkB3', 'puB3', 'phB3']
      : stepIdx === 3
        ? ['luongB4', 'capBrB4', 'capIB4', 'halB4']
        : ['ongSH', 'sauCl2SH', 'sauTbSH', 'nhanSH', 'kqSH'];
  return h(
    'table',
    { class: 'lk-table' },
    h('thead', {}, h('tr', {}, cols.map((c) => h('th', { text: c })))),
    h('tbody', {}, list.map((r) => h('tr', {}, keys.map((k) => h('td', { text: r[k] ?? '' }))))),
  );
}

export function createLesson(shell) {
  DECL.glass = 'e';

  const lab = (flat ? createLab2d : createLab)(shell.els.stage, DECL);
  const stage = lab.stage;
  import('../../kiem/kiem_bo_cuc.js').then((m) => m.ganKiemBoCuc(lab));
  shell.els.stage.closest('.lk').classList.add('is-v3');

  const D = shell.state.data;
  D.done = D.done || {};
  D.reveal = D.reveal || {};
  D.picks = D.picks || [];
  D.rows = D.rows || {};
  if (!Number.isInteger(D.seed) || D.seed < 1) {
    D.seed = seedDauPhien();
    shell.save();
  }

  const S = {
    step: 0,
    picks: new Set(D.picks),
    tour: null,
    tags: true,
    at: {},
    lastSeqHal: 0,
    thumbs: {},
    ui: null,
    acc: 0,
    moved: false,
    replaying: false,
    chartDay: 'chu_ki_3',
    chartMetric: 'r',
  };

  const rows = (i) => D.rows[i] || (D.rows[i] = []);
  const chartViews = [];

  function taoSeriesDoThi(info) {
    const chinh = {
      label: info.nhanDuong,
      color: MAU.duongDoThi,
      live: true,
      points: info.points,
    };
    /* Đánh dấu chấm tròn từng nguyên tố trung gian trên đường biểu diễn mà không sinh thêm chú giải hay dòng tooltip thừa */
    const diemPhu = info.points.slice(0, -1).map((pt) => ({
      thin: true,
      live: true,
      color: MAU.duongDoThi,
      points: [pt, pt],
    }));
    return [chinh, ...diemPhu];
  }

  function capNhatTatCaDoThi() {
    const info = diemDoThi(S.chartDay, S.chartMetric);
    const series = taoSeriesDoThi(info);
    chartViews.forEach((v) => {
      v.dayBtns.forEach((btn) => {
        const on = btn.dataset.id === S.chartDay;
        btn.classList.toggle('is-on', on);
        btn.setAttribute('aria-checked', String(on));
      });
      v.metricBtns.forEach((btn) => {
        const on = btn.dataset.id === S.chartMetric;
        btn.classList.toggle('is-on', on);
        btn.setAttribute('aria-checked', String(on));
      });
      Object.assign(v.graph.o, info.truc);
      v.graph.set(series);
      v.tomTatEl.textContent = info.tomTat;
      v.danhSachEl.textContent = info.danhSach;
      requestAnimationFrame(() => v.graph.draw());
    });
  }

  function dungKhungDoThi(host) {
    const info0 = diemDoThi(S.chartDay, S.chartMetric);
    const dayBtns = DS_DAY_DO_THI.map((d) => h('button', {
      type: 'button',
      role: 'radio',
      'data-id': d.id,
      class: d.id === S.chartDay ? 'is-on' : '',
      'aria-checked': String(d.id === S.chartDay),
      onclick: () => {
        S.chartDay = d.id;
        capNhatTatCaDoThi();
      },
    }, d.label));

    const metricBtns = DS_DAI_LUONG_DO_THI.map((m) => h('button', {
      type: 'button',
      role: 'radio',
      'data-id': m.id,
      class: m.id === S.chartMetric ? 'is-on' : '',
      'aria-checked': String(m.id === S.chartMetric),
      onclick: () => {
        S.chartMetric = m.id;
        capNhatTatCaDoThi();
      },
    }, m.label));

    const gHost = h('div');
    const tomTatEl = h('p', { class: 'sb-note', style: 'margin:8px 0 4px;font-weight:600;' });
    const danhSachEl = h('p', { class: 'sb-note', style: 'margin:0;opacity:0.88;' });

    const box = h(
      'div',
      { class: 'sb-chart', style: 'padding:12px;border-radius:12px;background:#ffffff;border:1px solid rgba(15,23,42,0.1);' },
      h('div', {
        class: 'sb-chart-title',
        style: 'font-weight:700;margin-bottom:8px;color:#0f172a;',
        text: 'Xu hướng bán kính nguyên tử r và độ âm điện χ theo Z',
      }),
      h('div', { style: 'display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px;' },
        h('div', { class: 'lk-seg', role: 'radiogroup', 'aria-label': 'Chọn dãy nguyên tố' }, dayBtns)),
      h('div', { style: 'display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;' },
        h('div', { class: 'lk-seg', role: 'radiogroup', 'aria-label': 'Chọn đại lượng' }, metricBtns)),
      gHost,
      tomTatEl,
      danhSachEl,
    );

    host.replaceChildren(box);
    const graph = new RunGraph(gHost, info0.truc);
    chartViews.push({ graph, dayBtns, metricBtns, tomTatEl, danhSachEl });
    capNhatTatCaDoThi();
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
  const resetBtn = h('button', {
    class: 'lk-btn lk-reset',
    type: 'button',
    hidden: true,
    onclick: () => stage.resetView(),
  }, '⟲ Về góc chuẩn');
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
  function datSatHachHienTai() {
    return !!(lab.benches.halogen && lab.benches.halogen.data && lab.benches.halogen.data.examOk);
  }

  function eqOfStep(id) {
    if (S.step === 0) return BENCH[id] ? BENCH[id].eq : '';
    const st = steps[S.step];
    if (S.step === 4) return datSatHachHienTai() ? st.eqSauDat : '';
    return typeof st.eq === 'string' ? st.eq : (BENCH[id] ? BENCH[id].eq : '');
  }

  function condOfStep(id) {
    const b = BENCH[id];
    if (!b) return '';
    if (S.step > 0 && steps[S.step] && steps[S.step].cond) return steps[S.step].cond;
    return typeof b.cond === 'function' ? b.cond(lab.benches[id]) : b.cond;
  }

  function showEq(id) {
    const b = id && BENCH[id];
    const anEq = S.step === 4 && id === 'halogen' && !datSatHachHienTai();
    eqCard.hidden = !b || anEq;
    if (eqCard.hidden) return;
    const eqTxt = eqOfStep(id);
    const condTxt = condOfStep(id);
    eqCard.replaceChildren(
      ...[
        h('small', {}, h('i', { style: `background:${b.color}` }), b.name),
        eqTxt && h('b', { text: eqTxt }),
        condTxt && h('em', { text: condTxt }),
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
  lab.on('mark', (_bid, m) => { if (m && m.say) toast(m.say, HIEN_THI.toastSayGiay); });

  /* Rửa / Làm lại trên từng bàn: không bao giờ tự chuyển bước (FINAL_DANG_BAN CD11b) */
  lab.on('rinse', (bid) => {
    if (S.replaying) return;
    if (bid === 'halogen' && S.step === 4) {
      D.seed = seedMoi(D.seed || seedDauPhien());
      D.reveal[4] = false;
      D.rows[4] = [];
      const B = lab.benches.halogen;
      B.opts.seed = D.seed;
      if (B.data) {
        B.data.seed = D.seed;
        B.data.daCl2 = {};
        B.data.daTb = {};
        B.data.gan = { X: null, Y: null, Z: null };
        B.data.khoa = false;
        B.data.examOk = false;
        B.data.examSai = false;
      }
      B.d.chem.show(B);
      shell.save();
      showEq('halogen');
      syncInsets();
      syncTable();
      syncRead();
      shell.refresh();
      return;
    }
    shell.save();
    showEq(shown);
    syncInsets();
    syncTable();
    syncRead();
    shell.refresh();
  });

  function ghiDongTheoKey(stepIdx, item) {
    const list = rows(stepIdx);
    const entry = { ...item, at: Date.now() };
    const idx = list.findIndex((r) => r.key === entry.key);
    if (idx >= 0) list[idx] = entry;
    else list.push(entry);
    while (list.length > HIEN_THI.toiDaDongBang) list.shift();
  }

  lab.on('done', (bid, row) => {
    if (S.replaying || !row) return;
    const i = S.step;
    if (steps[i].bench !== bid) return;

    if ((bid === 'na' && i === 1) || (bid === 'mg' && i === 2)) {
      const ds = Array.isArray(row.items) && row.items.length ? row.items : [row];
      ds.forEach((it) => ghiDongTheoKey(i, it));
      shell.save();
      syncTable();
      check();
      shell.refresh();
      return;
    }

    if (bid === 'halogen' && i === 3) {
      ghiDongTheoKey(3, row);
      shell.save();
      syncTable();
      check();
      shell.refresh();
    }
  });

  function dongBoSatHach() {
    const B = lab.benches.halogen;
    const sk = B && B.data && B.data.suKien;
    if (!sk || sk.seq === S.lastSeqHal) return;
    S.lastSeqHal = sk.seq;
    if (S.replaying || S.step !== 4 || !sk.exam) return;

    D.rows[4] = sk.rows.map((r) => ({ ...r, at: Date.now() }));
    shell.save();
    syncTable();
    check();
    showEq('halogen');
    syncInsets();
    shell.refresh();
  }

  lab.on('change', (bid) => {
    if (bid === 'halogen') dongBoSatHach();
    if (shown === bid) showEq(bid);
    if (S.ui && S.ui.bench === bid) {
      syncProc();
      syncRead();
    }
  });

  const DONE = [
    () => S.moved || S.picks.size > 0,
    () => rows(1).some((r) => !r.solo),
    () => rows(2).some((r) => !r.solo),
    () => duHaiMucHalogen(rows(3)),
    () => datSatHachHienTai(),
  ];

  function check() {
    const i = S.step;
    if (S.replaying || D.done[i] || !DONE[i]()) return;
    D.done[i] = true;
    shell.save();
    showEq(shown);
    syncInsets();
    shell.refresh();
  }

  function tick(dt) {
    if (toastT > 0) {
      toastT -= dt;
      if (toastT <= 0) toastEl.hidden = true;
    }
    if (cam0 && resetBtn.hidden && stage.camera.position.distanceTo(cam0) > HIEN_THI.nguongXoayCam) {
      resetBtn.hidden = false;
      if (S.step === 0) {
        S.moved = true;
        check();
      }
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
        label: 'Phòng thí nghiệm hôm nay có',
        big: String(TOUR.length),
        unit: 'bàn thí nghiệm',
        cells: [
          ['Chu kì 3', 'Na, Mg + H₂O (25 °C · 100 °C)'],
          ['Nhóm VIIA', 'Cl₂ + KBr, KI (tủ hút)'],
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

  /* Câu Kết luận chép nguyên văn từ mục 8 của đề thiet_ke_bai/CHEM10-10.md (luật KT9, S22) */
  function conclusion(i) {
    switch (i) {
      case 0:
        return [
          'Phòng thí nghiệm có 3 bàn khảo sát quy luật chu kì và nhóm: bàn 1 so trực tiếp Na và Mg trong hai chậu nước ở 25 °C; bàn 2 khảo sát dải Mg với nước ở 25 °C và khi đun cách thuỷ 100 °C; bàn 3 đặt trong tủ hút để thử nước Cl₂ với các dung dịch muối halide.',
          [
            'Mỗi bàn đều có trạm đối chứng chỉ khác đúng một yếu tố và cụm cốc thải, vòi nước, bình tia ở mép phải.',
            'Tab Đồ thị bên phải và màn Giải thích cho phép đọc trực tiếp bán kính nguyên tử r (pm) và độ âm điện χ theo Z.',
          ],
          '',
        ];
      case 1:
        return [
          'Trong hai chậu cùng chứa 100 mL H₂O và 5 giọt Phenolphthalein ở 25 °C với cùng 2,00 mmol kim loại, mẩu Na (0,046 g) nổi lên, nóng chảy thành hạt tròn chạy nhanh trên mặt nước, sủi mạnh 24,8 mL khí H₂, tan hết trong 10,0 s và làm nước hoá hồng đậm (pH = 12,30), còn chậu dải Mg (0,0486 g) giữ không màu (pH < 8,2).',
          [
            'Ở cùng điều kiện 25 °C trên một bàn, Na (Z = 11) khử H₂O mãnh liệt tạo kiềm mạnh NaOH trong khi Mg (Z = 12) chưa làm đổi màu chỉ thị: đi từ trái sang phải trong chu kì 3, tính kim loại giảm rõ rệt từ Na sang Mg.',
            'Vì phản ứng rất mạnh với hơi ẩm và O₂ không khí, ngoài thực tế Na (và K mạnh hơn ở dưới Na trong nhóm IA) phải ngâm chìm trong dầu hoả khan.',
          ],
          '',
        ];
      case 2:
        return [
          'Với 0,0486 g Mg (2,00 mmol) trong 4,0 mL nước có 3 giọt Phenolphthalein, ở 25 °C dải Mg phản ứng rất chậm (chỉ vài bọt H₂ li ti, dung dịch thoáng hồng rất nhạt pH = 8,68); khi đun cách thuỷ trong nước sôi 100 °C phản ứng xảy ra rõ hơn, sủi bọt H₂ (0,50 mL) và cho dung dịch bão hoà Mg(OH)₂ màu hồng rõ (pH = 10,35 đọc sau khi nguội), còn ống đối chứng không có Mg vẫn không màu (pH = 7,00).',
          [
            'Ở nhiệt độ thường, lớp Mg(OH)₂ rất ít tan bám trên bề mặt dải Mg làm phản ứng với nước lạnh gần như dừng lại; đun trong nước sôi 100 °C giúp Mg(OH)₂ tan tốt hơn và tăng tốc độ phản ứng.',
            'Ở điều kiện thường bề mặt Mg có màng oxide/hydroxide ít tan che phủ nên dải Mg để được ngoài không khí khô.',
          ],
          '',
        ];
      case 3:
        return [
          'Nước Cl₂ 0,05 M (4 giọt tạo 0,010 mmol và 8 giọt tạo 0,020 mmol đơn chất) oxi hoá được Br⁻ trong KBr thành Br₂ màu vàng cam (không đổi màu Hồ tinh bột) và oxi hoá được I⁻ trong KI thành I₂ màu đỏ nâu (làm Hồ tinh bột hoá xanh đen), trong khi hai ống đối chứng thêm H₂O vẫn không màu.',
          [
            'Đơn chất Cl₂ đẩy được cả Br₂ lẫn I₂ ra khỏi dung dịch muối halide chứng tỏ tính oxi hoá (tính phi kim) giảm dần từ Cl (Z = 17) xuống Br (Z = 35) và I (Z = 53) trong nhóm VIIA.',
            'Tăng gấp đôi số giọt nước Cl₂ từ 4 lên 8 giọt (khi KBr, KI còn dư) làm lượng Br₂ (1,60 → 3,20 mg) và I₂ (2,54 → 5,08 mg) sinh ra tăng gấp đôi, màu dung dịch đậm hơn.',
          ],
          '',
        ];
      default:
        return [
          'Trong 3,0 mL dung dịch 0,08 M với 6 giọt nước Cl₂ 0,05 M và 3 giọt Hồ tinh bột, ống KCl không xảy ra phản ứng thế nên chỉ ngả vàng lục rất nhạt của Cl₂ loãng, ống KBr giải phóng 2,40 mg Br₂ giữ màu vàng cam, còn ống KI giải phóng 3,81 mg I₂ chuyển sang xanh đen với Hồ tinh bột.',
          [
            'Đi từ trên xuống dưới trong nhóm VIIA (Cl → Br → I), bán kính nguyên tử tăng và độ âm điện giảm nên Cl₂ oxi hoá được Br⁻, I⁻ (đứng dưới Cl trong nhóm); với KCl không có phản ứng thế, ống chỉ mang màu Cl₂ loãng.',
          ],
          '',
        ];
    }
  }

  function configureHalogen(exam) {
    VIEC_HALOGEN.buoc4.forEach((sid) => lab.enable('halogen', sid, !exam));
    VIEC_HALOGEN.buoc5.forEach((sid) => lab.enable('halogen', sid, !!exam));
  }

  function setBench(i, force) {
    const b = steps[i].bench;
    if (!b) return;
    if (!force && S.at[b] === i) return;
    S.at[b] = i;
    if (b === 'na') {
      lab.setup('na', { step: i });
    } else if (b === 'mg') {
      lab.setup('mg', { step: i });
    } else if (b === 'halogen') {
      const exam = i === 4;
      configureHalogen(exam);
      lab.setup('halogen', {
        step: i,
        exam,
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
    if (i === 4) {
      D.seed = seedMoi(D.seed || seedDauPhien());
    }
    setBench(i, true);
    shell.save();
    showEq(shown);
    syncInsets();
    shell.refresh();
    shell.rerenderPanel();
    toast('Đã đặt lại màn về trạng thái ban đầu.');
  }

  function renderCard(i, host) {
    const s = steps[i];
    const isExam = i === 4;
    const done = !!D.done[i];
    const open = isExam ? datSatHachHienTai() : (done || D.reveal[i]);
    const at = i === 0 ? S.tour : s.bench;
    put(
      host,
      ph('Bước này', `Bước ${i + 1}/${steps.length} · Câu hỏi → Làm thử → Kết luận`),
      h('div', { class: 'lk-step-head' }, h('span', { class: 'lk-num', text: String(i + 1) }), h('span', { class: 'lk-short', text: s.short })),
      h('h2', { class: 'lk-q', text: s.q }),
      at && where(at),
      i === 0 && S.tour && h('div', { class: 'lk-cardfoot' },
        h('button', {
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
        !open && !isExam && h('button', {
          class: 'lk-btn is-pri',
          type: 'button',
          onclick: () => {
            D.reveal[i] = true;
            shell.save();
            shell.refresh();
          },
        }, 'Hiện kết luận'),
        h('button', { class: 'lk-btn', type: 'button', onclick: () => resetStep(i) }, 'Đặt lại bước này'),
        done && !shell.uxMix && i < steps.length - 1 && h('button', {
          class: 'lk-btn',
          type: 'button',
          onclick: () => shell.go(i + 1),
        }, `Sang bước ${i + 2} ›`)),
    );
    requestAnimationFrame(syncInsets);
  }

  return {
    lab,
    state: S,
    mix: {
      bid: () => steps[S.step].bench,
      reset: resetStep,
      chart: dungKhungDoThi,
      knob: {
        rows: () => Object.entries(D.rows).flatMap(([step, list]) => list.map((r) => ({ ...r, step: Number(step), id: `${step}/${r.key}` }))),
        same: (r) => r.step === S.step,
      },
      cols: {
        chauB2: ['Chậu (2,00 mmol)', (r) => r.chauB2],
        htB2: ['Hiện tượng ở 25 °C (10 s)', (r) => r.htB2],
        h2B2: ['Khí H₂ (mL)', (r) => r.h2B2],
        phB2: ['pH · màu PP', (r) => r.phB2],
        ongB3: ['Ống', (r) => r.ongB3],
        dkB3: ['Điều kiện', (r) => r.dkB3],
        puB3: ['Phản ứng sau 3 phút', (r) => r.puB3],
        phB3: ['pH · màu PP', (r) => r.phB3],
        luongB4: ['Lượng Cl₂', (r) => r.luongB4],
        capBrB4: ['Cặp KBr (+ Cl₂ / + H₂O)', (r) => r.capBrB4],
        capIB4: ['Cặp KI (+ Cl₂ / + H₂O)', (r) => r.capIB4],
        halB4: ['Halogen sinh ra', (r) => r.halB4],
        ongSH: ['Ống', (r) => r.ongSH],
        sauCl2SH: ['Sau + Cl₂', (r) => r.sauCl2SH],
        sauTbSH: ['Sau + Hồ tinh bột', (r) => r.sauTbSH],
        nhanSH: ['Nhãn đã chọn', (r) => r.nhanSH],
        kqSH: ['Kết quả', (r) => r.kqSH],
      },
      nextAction(i) {
        if (i === 0) return { label: 'Quan sát Bàn 1 · Na, Mg với nước', act: () => pick('na') };
        if (i === 3) {
          const P = lab.proc('halogen');
          if (P && !P.busy && P.run && P.run.done && !duHaiMucHalogen(rows(3))) {
            const daCo = new Set(rows(3).filter((r) => !r.solo).map((r) => Number(r.giotCl2)));
            const conLai = MUC_GIOT_CL2.find((g) => !daCo.has(g)) || MUC_GIOT_CL2[1];
            return {
              label: `Làm lại để thử mức ${conLai} giọt Cl₂`,
              act: () => lab.rinse('halogen'),
            };
          }
          return null;
        }
        if (i === 4) {
          const B = lab.benches.halogen;
          const P = lab.proc('halogen');
          if (B && B.data && B.data.khoa && !P?.busy) {
            return { label: 'Làm lại để thử đề mới', act: () => lab.rinse('halogen') };
          }
          if (P && !P.busy && !(P.run && !P.run.done)) {
            const ch = P.steps.find((s) => !s.done && s.can && s.options);
            if (ch) return { label: ch.label, opts: { bid: 'halogen', s: ch }, hint: '', act: () => {} };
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
      if (i === 0 && lab.benches.halogen && lab.benches.halogen.opts && lab.benches.halogen.opts.exam) {
        setBench(3, true);
      } else {
        setBench(i);
      }
      focus(i === 0 ? S.tour : steps[i].bench);
      if (i === 0 && !Object.keys(S.thumbs).length) setTimeout(makeThumbs, HIEN_THI.henAnhNhoVaoMs);
    },
    canEnter(i) {
      if (i === 4) return !!(D.done[1] && D.done[2] && D.done[3]);
      return true;
    },
    renderCard,
    renderPanel,
    isDone(i) {
      return !!D.done[i];
    },
  };
}
