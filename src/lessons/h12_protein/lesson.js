/* Bài CHEM12-24 · Protein: đông tụ bởi nhiệt và phản ứng màu với HNO₃ đặc (Hoá 12 · Chương 3 · Bài 10).
   Nối 4 bước của giáo án với bộ máy bàn 2D/3D dùng chung và khung MIX 5 vùng. */

import { h } from '../../shell/shell.js';
import {
  procList, bindSafeArea, vcard, benchCard, tuckHandles, zoomBox,
} from '../../shell/labui.js';
import { createLab } from '../../kit/labset.js';
import {
  meta, steps, MIX, lab as DECL, COLS_BUOC, VIEC_HNO3,
  NHIET_DOI_CHUNG, MUC_NHIET_BUOC2, WINDOW_NHIET, C_HNO3_DAC,
  PHAN_TRAM_PROTEIN, EQ_HNO3, TEN_NHAN, HIEN_THI, seedPhien,
} from './giao_an.js';

export { meta, steps, MIX };

const flat = new URLSearchParams(location.search).get('mode') === '2d';
const { createLab2d } = flat ? await import('../../flat/labset2d.js') : {};

const BENCH = Object.fromEntries(DECL.benches.map((b) => [b.id, b]));
const TOUR = DECL.benches.map((b) => b.id);
const fmt = (x, d = 1) => Number(x).toFixed(d).replace('.', ',');

const KEYS_BANG = {
  1: ['nhietCoc', 'ongThiNghiem', 'doiChung25', 'dongTuSau'],
  2: ['thuocThu', 'ongProtein', 'ongNuoc', 'gocNitro'],
  3: ['mauX', 'mauY', 'nhanXY', 'ketQua'],
};

/* Dựng bảng số liệu theo đúng bộ cột riêng của từng bước */
function bangKetQua(list, cols, stepIdx) {
  if (!list.length) {
    return h('p', { class: 'lk-msg', text: 'Chưa có lượt chạy nào hoàn thành. Làm từng việc trên bàn để ghi nhận.' });
  }
  const keys = KEYS_BANG[stepIdx] || KEYS_BANG[1];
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
    replaying: false,
  };

  const rows = (i) => D.rows[i] || (D.rows[i] = []);
  const duHaiNhiet = () => MUC_NHIET_BUOC2.every((t) => rows(1).some((r) => !r.solo && r.nhiet === t));
  const examDatLuotNay = () => !!(lab.benches.hno3 && lab.benches.hno3.data && lab.benches.hno3.data.examOk);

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
    if (!b) {
      eqCard.hidden = true;
      return;
    }
    const laSatHach = S.step === 3 && id === 'hno3';
    if (laSatHach && !examDatLuotNay()) {
      eqCard.hidden = true;
      return;
    }
    const eqText = laSatHach
      ? EQ_HNO3
      : (S.step > 0 && steps[S.step].bench === id && typeof steps[S.step].eq === 'string'
        ? steps[S.step].eq
        : b.eq);
    eqCard.hidden = !eqText;
    if (eqCard.hidden) return;
    const cond = typeof b.cond === 'function' ? b.cond(lab.benches[id]) : b.cond;
    eqCard.replaceChildren(
      h('small', {}, h('i', { style: `background:${b.color}` }), b.name),
      h('b', { text: eqText }),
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

  /* Làm lại ở bước 4 Sát hạch (mục 5c): giữ nguyên dấu đạt Phần 4 nếu đã đạt, tăng seed sang đề mới, ẩn lại eq/ô đọc/Kết luận */
  lab.on('rinse', (bid) => {
    if (S.replaying) return;
    if (bid === 'hno3' && S.step === 3) {
      const B = lab.benches.hno3;
      D.seed = (D.seed || seedPhien()) + 1;
      D.reveal[3] = false;
      B.opts.seed = D.seed;
      if (B.data) {
        B.data.examOk = false;
        B.data.examSai = false;
        B.data.gan = {};
      }
      showEq('hno3');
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

    if (bid === 'nhiet') {
      if (row.solo === 'tRef') {
        toast(`Theo dõi ${fmt(WINDOW_NHIET, 1)} s xong: ống đối chứng ở ${NHIET_DOI_CHUNG} °C vẫn trong suốt.`);
      } else if (row.solo === 'tExp') {
        toast(`Ngâm ở ${row.nhietCoc} xong: ống thí nghiệm đông tụ hết thành mảng trắng sau ${row.dongTuSau}.`);
      } else {
        toast(`Ngâm ở ${row.nhietCoc} xong: ống thí nghiệm đông tụ trắng sau ${row.dongTuSau}; ống đối chứng ${NHIET_DOI_CHUNG} °C vẫn trong suốt.`);
      }
    } else if (bid === 'hno3' && i === 2) {
      if (row.solo === 'tProt') {
        toast('Theo dõi xong: ống lòng trắng trứng xuất hiện kết tủa màu vàng.');
      } else if (row.solo === 'tW') {
        toast('Theo dõi xong: ống H₂O đối chứng vẫn trong suốt không màu.');
      } else {
        toast('Theo dõi xong: ống lòng trắng trứng xuất hiện kết tủa màu vàng; ống H₂O đối chứng không hiện tượng.');
      }
    } else if (bid === 'hno3' && i === 3) {
      if (row.solo) {
        toast('Đã thử một ống. Cần thử đồng thời cả hai ống X, Y để đối chiếu và gán nhãn.');
      } else {
        toast('Đã quan sát xong hai ống X, Y: hãy gán nhãn cho cả hai ống.');
      }
    }
  });

  lab.on('change', (bid) => {
    if (S.replaying) return;
    if (bid === 'hno3' && S.step === 3) {
      const B = lab.benches.hno3;
      if (B && !B.rinsing && B.data) {
        const gan = B.data.gan || {};
        const nx = gan.X ? TEN_NHAN[gan.X] : null;
        const ny = gan.Y ? TEN_NHAN[gan.Y] : null;
        const nhanXY = nx || ny ? `${nx || '?'} · ${ny || '?'}` : 'chưa gán';
        const ketQua = B.data.examOk ? 'Đạt' : B.data.examSai ? 'Chưa đúng' : 'Chờ gán nhãn';
        const curKey = B.solo ? `${B.data.seed}:${B.solo}` : String(B.data.seed);
        const row = rows(3).find((r) => r.key === curKey);
        if (row && (row.nhanXY !== nhanXY || row.ketQua !== ketQua)) {
          row.nhanXY = nhanXY;
          row.ketQua = ketQua;
          shell.save();
          syncTable();
        }
        if (B.data.examOk) {
          check();
          showEq('hno3');
          syncInsets();
          shell.refresh();
        }
      }
    }
    if (shown === bid) showEq(bid);
    if (S.ui && S.ui.bench === bid) syncProc();
  });

  const DONE = [
    () => S.moved || S.picks.size > 0,
    () => duHaiNhiet(),
    () => rows(2).some((r) => !r.solo),
    () => examDatLuotNay(),
  ];

  function check() {
    const i = S.step;
    if (S.replaying || D.done[i] || !DONE[i]()) return;
    D.done[i] = true;
    if (i === 3) {
      showEq('hno3');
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
          ['Mẫu khảo sát', `Lòng trắng trứng ${PHAN_TRAM_PROTEIN} %`],
          ['Hai tác nhân', `Nhiệt độ · HNO₃ đặc ${C_HNO3_DAC} M`],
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
      const cols = COLS_BUOC[S.step] || BENCH[ui.bench].cols;
      ui.table.replaceChildren(bangKetQua(rows(S.step), cols, S.step));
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

  /* Câu Kết luận từng bước chép nguyên văn từ mục 8 của đề (luật KT9, S22) */
  function conclusion(i) {
    switch (i) {
      case 0:
        return [
          'Phòng có 2 bàn thí nghiệm khảo sát hai tác nhân tác động lên dung dịch lòng trắng trứng: bàn 1 ngâm ống nghiệm trong cốc nước nóng 70 °C và 85 °C (đối chiếu ống giữ ở 25 °C); bàn 2 nhỏ HNO₃ đặc 14 M ở 25 °C (đối chiếu ống H₂O) và dùng dấu hiệu đó ở màn Sát hạch.',
          [
            'Mỗi bàn đều có ống đối chứng đặt cạnh ống thí nghiệm trên cùng giá để chỉ thay đổi đúng một yếu tố.',
            'Cốc thải, vòi nước và bình tia nước cất đặt ở mép phải mỗi bàn để thu gom hỗn hợp sau thử nghiệm và rửa ống đúng quy trình.',
          ],
          '',
        ];
      case 1:
        return [
          'Với cùng 2,0 mL dung dịch lòng trắng trứng 2 % (40,0 mg protein), ống đối chứng giữ ở 25 °C vẫn trong suốt suốt 90,0 s, còn ống ngâm nước nóng vẩn đục trắng dần rồi đông tụ hết thành mảng trắng không tan (sau 60,0 s ở 70 °C và sau 30,0 s ở 85 °C trong mô hình của bài).',
          [
            'Khi đun nóng, chuỗi protein đang cuộn gấp bị duỗi ra rồi kết tụ với nhau thành mảng rắn màu trắng (sự đông tụ bởi nhiệt).',
            'Ở 85 °C quá trình đông tụ hoàn tất sớm gấp 2,0 lần so với ở 70 °C; ống ở 25 °C giữ nguyên trong suốt xác nhận sự đông tụ là do tác dụng của nhiệt.',
          ],
          '',
        ];
      case 2:
        return [
          'Khi nhỏ 8 giọt HNO₃ đặc 14 M (5,60 mmol) và lắc nhẹ ở 25 °C, ống chứa 2,0 mL dung dịch lòng trắng trứng xuất hiện kết tủa màu vàng (40,90 mg theo mô hình), còn ống H₂O đối chứng vẫn trong suốt không màu.',
          [
            'HNO₃ đặc vừa làm protein đông tụ trong môi trường acid mạnh, vừa thế nhóm –NO₂ vào vòng benzene của một số gốc amino acid tạo sản phẩm rắn màu vàng.',
            'Ống H₂O đối chứng không đổi màu xác nhận màu vàng là sản phẩm phản ứng của protein với HNO₃ đặc (cũng là nguyên nhân HNO₃ đặc dính vào da làm vàng da).',
          ],
          '',
        ];
      default:
        return [
          'Với 1,5 mL mẫu ở 25 °C và 6 giọt HNO₃ đặc 14 M, mẫu xuất hiện kết tủa màu vàng là dung dịch lòng trắng trứng (protein); mẫu vẫn trong suốt không màu là H₂O.',
          [
            'Phản ứng tạo kết tủa màu vàng với HNO₃ đặc giúp nhận biết dung dịch protein ngay ở nhiệt độ thường mà không cần đun nóng.',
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
    if (lab.benches[b]?.solo) lab.solo(b, null);
    if (b === 'nhiet') {
      lab.setup('nhiet', { step: i });
    } else if (b === 'hno3') {
      VIEC_HNO3.buoc3.forEach((sid) => lab.enable('hno3', sid, i === 2));
      VIEC_HNO3.buoc4.forEach((sid) => lab.enable('hno3', sid, i === 3));
      lab.setup('hno3', { step: i, exam: i === 3, seed: D.seed });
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
    if (i === 3) {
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
    const isExam = i === 3;
    const done = !!D.done[i];
    const open = isExam ? examDatLuotNay() : (done || D.reveal[i]);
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
        const r = latest(1, (x) => !x.solo);
        if (!r) return;
        S.replaying = true;
        lab.replay('nhiet', { nhiet: r.nhiet });
        S.at.nhiet = -1;
        S.replaying = false;
      },
      compareRows(list) {
        const r70 = list.find((r) => !r.solo && r.nhiet === MUC_NHIET_BUOC2[0]);
        const r85 = list.find((r) => !r.solo && r.nhiet === MUC_NHIET_BUOC2[1]);
        return r70 && r85 ? [r70, r85] : list.slice(-2);
      },
      knob: {
        rows: () => Object.entries(D.rows).flatMap(([step, list]) => list.map((r) => ({ ...r, step: Number(step), id: step + '/' + r.key }))),
        same: (r) => r.step === S.step && r.key === lab.benches[steps[S.step].bench]?.run?.row?.key,
      },
      cols: {
        nhietCoc: ['Nhiệt độ cốc', (r) => r.nhietCoc],
        ongThiNghiem: ['Ống thí nghiệm', (r) => r.ongThiNghiem],
        doiChung25: ['Đối chứng 25 °C', (r) => r.doiChung25],
        dongTuSau: ['Đông tụ hết sau', (r) => r.dongTuSau],
        thuocThu: ['Thuốc thử', (r) => r.thuocThu],
        ongProtein: ['Ống lòng trắng trứng', (r) => r.ongProtein],
        ongNuoc: ['Ống H₂O (đối chứng)', (r) => r.ongNuoc],
        gocNitro: ['Gốc nitro (mô hình)', (r) => r.gocNitro],
        mauX: ['Mẫu X', (r) => r.mauX],
        mauY: ['Mẫu Y', (r) => r.mauY],
        nhanXY: ['Nhãn X · Nhãn Y', (r) => r.nhanXY || 'chưa gán'],
        ketQua: ['Kết quả', (r) => r.ketQua || '—'],
      },
      nextAction(i) {
        if (i === 0) return { label: 'Quan sát bàn 1 · Đun nóng lòng trắng trứng', act: () => pick('nhiet') };
        if (i === 3) {
          const B = lab.benches.hno3;
          const P = lab.proc('hno3');
          if (B && B.data && B.data.examSai && !P?.busy) {
            return { label: 'Làm lại để thử đề mới', act: () => lab.rinse('hno3') };
          }
          if (P && !P.busy && P.run && P.run.done && !examDatLuotNay()) {
            const ch = P.steps.find((s) => !s.done && s.can && s.options);
            if (ch) return { label: ch.label, opts: { bid: 'hno3', s: ch }, hint: '', act: () => {} };
          }
          return null;
        }
        const bid = steps[i].bench;
        if (bid && lab.proc(bid)?.rinse?.next && !D.done[i]) {
          return { label: 'Làm lại để chạy mức nhiệt còn lại', act: () => lab.rinse(bid) };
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
      return i !== 3 || (!!D.done[1] && !!D.done[2]);
    },
    renderCard,
    renderPanel,
    isDone(i) {
      return !!D.done[i];
    },
  };
}
