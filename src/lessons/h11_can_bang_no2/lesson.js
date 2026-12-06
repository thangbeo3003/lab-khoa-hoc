/* Bài CHEM11-01 · Chuyển dịch cân bằng 2NO₂ ⇌ N₂O₄ và thuỷ phân CH₃COONa theo nhiệt độ
   (Hoá 11 · Chương 1 · Bài 1 · tr. 10–11).
   Nối 4 bước của giáo án (3 bàn: no2, muoi, sat) với bộ máy bàn 2D/3D dùng chung và khung MIX 5 vùng. */

import { h } from '../../shell/shell.js';
import { procList, bindSafeArea, vcard, benchCard, tuckHandles, zoomBox } from '../../shell/labui.js';
import { createLab } from '../../kit/labset.js';
import {
  meta, steps, MIX, lab as DECL,
  NHIET_DOI_CHUNG, BAT_BUOC_NO2, NHIET_NO2_MAC_DINH,
  BAT_BUOC_MUOI, NHIET_MUOI_MAC_DINH,
  SAT_RANGE, HIEN_THI,
  seedPhien, mucTieu, nextSeed,
} from './giao_an.js';

export { meta, steps, MIX };

const flat = new URLSearchParams(location.search).get('mode') === '2d';
const { createLab2d } = flat ? await import('../../flat/labset2d.js') : {};

const BENCH = Object.fromEntries(DECL.benches.map((b) => [b.id, b]));
const TOUR = DECL.benches.map((b) => b.id);
const fmt = (x, d = 1) => Number(x).toFixed(d).replace('.', ',');

/* Bảng kết quả theo cột riêng của từng bàn */
function bangKetQua(list, cols, stepIdx) {
  if (!list.length) {
    return h('p', { class: 'lk-msg', text: 'Chưa có lượt chạy nào hoàn thành. Làm từng việc trên bàn để ghi nhận.' });
  }
  const keys = stepIdx === 1
    ? ['nhiet', 'no2Pct', 'cNo2', 'pBar', 'so25']
    : stepIdx === 2
      ? ['nhiet', 'ohUm', 'so25', 'mauPP']
      : ['nhiet', 'no2Pct', 'mucTieu', 'ketQua'];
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
  D.satOkLuot = !!D.satOkLuot;
  D.satKetQua = D.satKetQua || null;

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
  const duHaiLuotNo2 = () => BAT_BUOC_NO2.every((t) => rows(1).some((r) => !r.solo && r.nhietSo === t));
  const duHaiLuotMuoi = () => BAT_BUOC_MUOI.every((t) => rows(2).some((r) => !r.solo && r.nhietSo === t));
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
  /* Ở bàn sat (Sát hạch): ẩn phương trình eq cho tới khi đạt lượt hiện tại, vẫn giữ dòng cond nêu khoảng mục tiêu (CH5) */
  function showEq(id) {
    const b = id && BENCH[id];
    eqCard.hidden = !b;
    if (eqCard.hidden) return;
    const hienEq = id !== 'sat' || !!D.satOkLuot;
    const cond = typeof b.cond === 'function' ? b.cond(lab.benches[id]) : b.cond;
    eqCard.replaceChildren(...[
      h('small', {}, h('i', { style: `background:${b.color}` }), b.name),
      hienEq && h('b', { text: b.eq }),
      cond && h('em', { text: cond }),
    ].filter(Boolean));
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

  /* Làm lại: không bao giờ tự chuyển phần (CD11b); ở bước 4 đổi seed, ẩn eq và đóng Kết luận lượt mới nhưng GIỮ dấu đạt D.done[3] (mục 5c) */
  lab.on('rinse', (bid) => {
    if (S.replaying) return;
    S.inReplayRun = false;
    if (bid === 'sat' && S.step === 3) {
      const B = lab.benches.sat;
      D.seed = nextSeed(D.seed || seedPhien());
      D.satOkLuot = false;
      B.opts.seed = D.seed;
      if (B.data) {
        B.data.seed = D.seed;
        B.data.examOk = false;
        B.data.examSai = false;
      }
      lab.setWant('sat', 'nhietSat', SAT_RANGE.def);
      shell.save();
      showEq('sat');
      syncInsets();
      syncTable();
      shell.refresh();
    } else if (shown === bid) {
      showEq(bid);
      syncInsets();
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

    if (bid === 'sat') {
      if (row.dat) {
        D.done[3] = true;
        D.satOkLuot = true;
        D.satKetQua = { nhietSo: row.nhietSo, ySo: row.ySo, yMin: row.yMin, yMax: row.yMax };
        showEq('sat');
        syncInsets();
        toast(`Đạt mục tiêu! Ngâm ở ${row.nhiet} đưa NO₂ đạt ${row.no2Pct}, nằm trong khoảng ${row.mucTieu}.`);
      } else {
        /* Đúng nguyên văn CH4 (FINAL_DANG_BAN mục 3) */
        toast('Chưa đúng. Bấm Làm lại để thử đề mới.');
      }
    } else if (bid === 'no2') {
      if (row.solo === 'tRef') {
        toast(`Ống đối chứng giữ ở ${NHIET_DOI_CHUNG} °C: màu nâu vừa giữ ổn định.`);
      } else {
        toast(`Ngâm ở ${row.nhiet} xong: NO₂ đạt ${row.no2Pct} (${row.so25} so với đối chứng ${NHIET_DOI_CHUNG} °C), áp suất ${row.pBar}.`);
      }
    } else if (bid === 'muoi') {
      if (row.solo === 'tRef') {
        toast(`Ống đối chứng giữ ở ${NHIET_DOI_CHUNG} °C: màu hồng rất nhạt giữ ổn định.`);
      } else {
        toast(`Ngâm ở ${row.nhiet} xong: dung dịch chuyển sang ${row.mauPP} ([OH⁻] = ${row.ohUm}, ${row.so25} đối chứng ${NHIET_DOI_CHUNG} °C).`);
      }
    }

    shell.save();
    syncTable();
    check();
    shell.refresh();
  });

  lab.on('change', (bid) => {
    if (S.replaying) return;
    if (shown === bid) showEq(bid);
    if (S.ui && S.ui.bench === bid) {
      syncProc();
      syncRead();
    }
  });

  const DONE = [
    () => S.moved || S.picks.size > 0,
    () => duHaiLuotNo2(),
    () => duHaiLuotMuoi(),
    () => !!D.done[3],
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
          ['Hệ 1 (toả nhiệt)', '2NO₂ ⇌ N₂O₄'],
          ['Hệ 2 (thu nhiệt)', 'CH₃COONa + H₂O'],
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

  /* Câu Kết luận từng bước chép nguyên văn từ mục 8 của đề thiet_ke_bai/CHEM11-01.md (luật cứng #17, S22) */
  function conclusion(i) {
    switch (i) {
      case 0:
        return [
          'Phòng có 3 bàn thí nghiệm: bàn 1 khảo sát cân bằng khí toả nhiệt 2NO₂ ⇌ N₂O₄ theo nhiệt độ, bàn 2 khảo sát cân bằng thuỷ phân thu nhiệt CH₃COONa có phenolphthalein theo nhiệt độ, bàn 3 là Sát hạch chỉnh nhiệt độ tới phần mol NO₂ mục tiêu.',
          [
            'Trên mỗi bàn, ống bên trái luôn giữ ở 25 °C trên giá làm đối chứng, ống bên phải ngâm vào cốc nước để chỉ đổi duy nhất một yếu tố là nhiệt độ.',
            'Hai ống khí NO₂ / N₂O₄ được hàn kín sẵn để đảm bảo an toàn vì NO₂ rất độc.',
          ],
          'chưa biết từng bàn đặt dụng cụ gì và so sánh yếu tố nào.',
        ];
      case 1:
        return [
          'Với cân bằng toả nhiệt 2NO₂(g) ⇌ N₂O₄(g) (ΔrH° = −57,23 kJ/mol < 0) trong ống kín, so với ống đối chứng ở 25 °C (NO₂ chiếm 32,0 %, màu nâu vừa), ngâm lạnh ở 0 °C làm màu khí nhạt rõ vì NO₂ giảm còn 13,8 % (chuyển dịch chiều thuận tạo N₂O₄ không màu), còn ngâm nóng ở 80 °C làm màu chuyển nâu đỏ sẫm vì NO₂ tăng lên 80,4 % (chuyển dịch chiều nghịch).',
          [
            'Khi nhiệt độ tăng từ 0 °C lên 80 °C, hằng số cân bằng Kc giảm mạnh từ 1266,3 xuống 5,43 M⁻¹, đồng thời cả nhiệt độ tuyệt đối tăng (273,15 → 353,15 K, × 1,29) lẫn tổng số mol khí tăng theo chiều tạo NO₂ (0,537 → 0,836 mmol, × 1,56) cùng đẩy áp suất trong ống kín tăng gấp đôi, từ 0,81 bar lên 1,64 bar.',
            'Ống đối chứng giữ cố định ở 25 °C cho thấy sự nhạt đi hay sậm lên hoàn toàn do nhiệt độ làm cân bằng chuyển dịch, không phải do mất khí.',
          ],
          '',
        ];
      case 2:
        return [
          'Với cân bằng thu nhiệt CH₃COO⁻ + H₂O ⇌ CH₃COOH + OH⁻ (ΔrH° > 0), ống đối chứng ở 25 °C chỉ có màu hồng rất nhạt ([OH⁻] = 16,5 µM); khi ngâm nóng ở 60 °C ([OH⁻] = 54,3 µM, gấp 3,3 lần) và 80 °C ([OH⁻] = 96,4 µM, gấp 5,9 lần), cân bằng chuyển dịch theo chiều thuận làm màu hồng phenolphthalein đậm hẳn lên (ngược lại, làm lạnh ở 0 °C đẩy cân bằng về chiều nghịch khiến màu nhạt sang gần không màu).',
          [
            'Cả hai ống cùng chứa 3,0 mL CH₃COONa 0,50 M và 3 giọt phenolphthalein nên mức đậm màu hồng tăng theo nhiệt độ là bằng chứng trực tiếp cho thấy cân bằng thuỷ phân là quá trình thu nhiệt.',
            'Đun nóng làm cả hai hệ cùng đậm màu nhưng chiều chuyển dịch trái ngược nhau: cân bằng thuỷ phân dịch sang chiều thuận (ΔrH° > 0, tạo thêm OH⁻), còn 2NO₂ ⇌ N₂O₄ dịch sang chiều nghịch (chiều thuận có ΔrH° < 0, tạo thêm NO₂).',
          ],
          '',
        ];
      default: {
        const kq = D.satKetQua;
        const mt = mucTieu(D.seed);
        const nhietStr = kq ? String(kq.nhietSo) : '—';
        const yStr = kq ? fmt(kq.ySo, 1) : '—';
        const yMin = kq ? kq.yMin : mt.yMin;
        const yMax = kq ? kq.yMax : mt.yMax;
        return [
          `Ngâm ống kín ở ${nhietStr} °C đưa phần mol NO₂ đạt ${yStr} %, nằm đúng trong khoảng mục tiêu ${yMin}–${yMax} % (so với 32,0 % ở ống đối chứng 25 °C).`,
          [
            'Do chiều 2NO₂ ⇌ N₂O₄ toả nhiệt (ΔrH° < 0), muốn giảm phần mol NO₂ xuống dưới 32,0 % phải hạ nhiệt độ xuống dưới 25 °C, còn muốn tăng phần mol NO₂ lên trên 32,0 % phải tăng nhiệt độ lên trên 25 °C.',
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
    S.at[b] = i;
    if (b === 'sat') {
      lab.setup('sat', { step: i, seed: D.seed });
      lab.setWant('sat', 'nhietSat', SAT_RANGE.def);
    } else {
      lab.setup(b, { step: i });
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
      D.satOkLuot = false;
      D.satKetQua = null;
      D.seed = nextSeed(D.seed || seedPhien());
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
    const open = isExam ? !!D.satOkLuot : (done || D.reveal[i]);
    const at = i === 0 ? S.tour : s.bench;
    const mtSat = isExam ? mucTieu(D.seed) : null;
    const todoText = flat && i === 0
      ? 'Chạm vào ô một bàn để xem dụng cụ trên bàn đó.'
      : isExam
        ? `Mục tiêu lượt này: đưa phần mol NO₂ vào khoảng ${mtSat.yMin}–${mtSat.yMax} %. ${s.todo}`
        : s.todo;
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
        h('p', { text: todoText }),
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
        lab.replay('no2', r.level || { nhiet2: r.nhietSo ?? NHIET_NO2_MAC_DINH });
        showEq('no2');
        syncInsets();
        S.at.no2 = -1;
        S.replaying = false;
      },
      compareRows(list) {
        if (S.step === 1) {
          const r0 = list.find((r) => !r.solo && r.nhietSo === BAT_BUOC_NO2[0]);
          const r80 = list.find((r) => !r.solo && r.nhietSo === BAT_BUOC_NO2[1]);
          return r0 && r80 ? [r0, r80] : list.slice(-2);
        }
        if (S.step === 2) {
          const r60 = list.find((r) => !r.solo && r.nhietSo === BAT_BUOC_MUOI[0]);
          const r80 = list.find((r) => !r.solo && r.nhietSo === BAT_BUOC_MUOI[1]);
          return r60 && r80 ? [r60, r80] : list.slice(-2);
        }
        return list.slice(-2);
      },
      knob: {
        rows: () => Object.entries(D.rows).flatMap(([step, list]) => list.map((r) => ({ ...r, step: Number(step), id: step + '/' + r.key }))),
        same: (r) => r.step === S.step && r.key === lab.benches[steps[S.step].bench]?.run?.row?.key,
      },
      cols: {
        nhiet: ['Nhiệt độ', (r) => r.nhiet],
        no2Pct: ['NO₂ (%)', (r) => r.no2Pct],
        cNo2: ['[NO₂] (mM)', (r) => r.cNo2],
        pBar: ['Áp suất (bar)', (r) => r.pBar],
        so25: ['So với 25 °C', (r) => r.so25],
        ohUm: ['[OH⁻] (µM)', (r) => r.ohUm],
        mauPP: ['Màu phenolphthalein', (r) => r.mauPP],
        mucTieu: ['Mục tiêu (%)', (r) => r.mucTieu],
        ketQua: ['Kết quả', (r) => r.ketQua],
      },
      nextAction(i) {
        if (i === 0) return { label: 'Quan sát bàn 1 · Cân bằng NO₂ / N₂O₄', act: () => pick('no2') };
        if (i === 3) {
          const B = lab.benches.sat;
          const P = lab.proc('sat');
          if (B && B.data && B.data.examSai && !P?.busy) {
            return { label: 'Làm lại để thử đề mới', act: () => lab.rinse('sat') };
          }
          return null;
        }
        const bid = steps[i].bench;
        if (bid && lab.proc(bid)?.rinse?.next && !D.done[i]) {
          return { label: 'Làm lại · chạy lượt còn lại', act: () => lab.rinse(bid) };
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
      return i !== 3 || (!!D.done[1] && !!D.done[2]);
    },
    renderCard,
    renderPanel,
    isDone(i) {
      return !!D.done[i];
    },
  };
}
