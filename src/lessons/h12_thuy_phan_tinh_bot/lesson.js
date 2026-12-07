/* Bài CHEM12-15 · Thuỷ phân tinh bột (Hoá 12 · Chương 2 · Bài 6 · tr. 29).
   Nối 5 bước của giáo án với bộ máy bàn 2D/3D dùng chung và khung MIX 5 vùng. */

import { h, fmt } from '../../shell/shell.js';
import {
  procList, bindSafeArea, vcard, benchCard, tuckHandles, zoomBox,
} from '../../shell/labui.js';
import { createLab } from '../../kit/labset.js';
import {
  meta, steps, MIX, lab as DECL, COLS_IOD, VIEC_IOD,
  C_ACID, GIOT_ACID_GOC, C_I2, GIOT_I2_B2, GIOT_I2_SH,
  C_NAOH, GIOT_NAOH, C_CUSO4, GIOT_CUSO4, MOL_CUOH2_CHUAN,
  NHIET_PHONG, CHUAN_B1, HIEN_THI,
  thuyPhan, seedMoi, seedPhien, datDieuKienB2,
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
      text: 'Chưa có lượt nào hoàn thành ở màn này. Làm từng việc trên bàn để ghi nhận.',
    });
  }
  const cols = stepIdx === 1
    ? BENCH.dun.cols
    : stepIdx === 2
      ? COLS_IOD.buoc3
      : stepIdx === 3
        ? BENCH.sp.cols
        : COLS_IOD.buoc5;
  const keys = stepIdx === 1
    ? ['nhietB1', 'tgB1', 'expB1', 'refB1']
    : stepIdx === 2
      ? ['cheDoB2', 'expB2', 'refB2', 'mucB2']
      : stepIdx === 3
        ? ['cheDoB3', 'expB3', 'refB3', 'tanB3']
        : ['ong', 'mauSH', 'nhanGan', 'ketQua'];
  return h(
    'table',
    { class: 'lk-table' },
    h('thead', {}, h('tr', {}, cols.map((c) => h('th', { text: c })))),
    h('tbody', {}, list.map((r) => h('tr', {}, keys.map((k) => h('td', { text: r[k] ?? '' }))))),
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
  if (D.b1GanNhat === undefined) D.b1GanNhat = null;
  D.b2DaThuLuot = !!D.b2DaThuLuot;

  const S = {
    step: 0,
    picks: new Set(D.picks),
    tour: null,
    tags: true,
    at: {},
    lastSeqIod: 0,
    thumbs: {},
    ui: null,
    acc: 0,
    moved: false,
    replaying: false,
  };

  const rows = (i) => D.rows[i] || (D.rows[i] = []);
  const latest = (i) => rows(i).slice().sort((a, b) => (a.at || 0) - (b.at || 0)).pop() || null;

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
  function eqOfStep(id) {
    if (S.step === 0) return BENCH[id] ? BENCH[id].eq : '';
    const st = steps[S.step];
    if (S.step === 4) return D.done[4] ? st.eqSauDat : st.eq;
    return typeof st.eq === 'string' ? st.eq : (BENCH[id] ? BENCH[id].eq : '');
  }

  function showEq(id) {
    const b = id && BENCH[id];
    const anEq = S.step === 4 && id === 'iod' && !D.done[4];
    eqCard.hidden = !b || anEq;
    if (eqCard.hidden) return;
    const eqTxt = eqOfStep(id);
    const cond = typeof b.cond === 'function' ? b.cond(lab.benches[id]) : b.cond;
    eqCard.replaceChildren(
      ...[
        h('small', {}, h('i', { style: `background:${b.color}` }), b.name),
        eqTxt && h('b', { text: eqTxt }),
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
  lab.on('mark', (_bid, m) => { if (m && m.say) toast(m.say, HIEN_THI.toastSayGiay); });

  /* Rửa / Làm lại trên từng bàn: không bao giờ tự chuyển phần (FINAL CD11b) */
  lab.on('rinse', (bid) => {
    if (S.replaying) return;
    if (bid === 'dun') {
      D.b1GanNhat = null;
      D.done[1] = false;
      D.b2DaThuLuot = false;
      S.at.iod = -1;
      S.at.sp = -1;
      shell.save();
      shell.refresh();
      return;
    }
    if (bid === 'iod' && S.step === 4) {
      D.seed = seedMoi(D.seed || seedPhien());
      D.examOk = false;
      D.done[4] = false;
      D.reveal[4] = false;
      D.rows[4] = [];
      const B = lab.benches.iod;
      B.opts.seed = D.seed;
      if (B.data) {
        B.data.seed = D.seed;
        B.data.examOk = false;
        B.data.examSai = false;
        B.data.gan = { X: null, Y: null, Z: null };
      }
      shell.save();
      showEq('iod');
      syncInsets();
      syncTable();
      shell.refresh();
    }
  });

  lab.on('done', (bid, row) => {
    if (S.replaying || !row) return;
    const i = S.step;
    if (steps[i].bench !== bid) return;

    if (bid === 'dun' && i === 1) {
      const item = { ...row, at: Date.now() };
      const list = rows(1);
      const idx = list.findIndex((r) => r.key === item.key);
      if (idx >= 0) list[idx] = item;
      else list.push(item);
      if (list.length > HIEN_THI.toiDaDongBang) list.shift();

      if (!item.solo) {
        D.b1GanNhat = thuyPhan(item.nhiet, item.tg);
        D.b2DaThuLuot = false;
        S.at.iod = -1;
        S.at.sp = -1;
      }
      shell.save();
      syncTable();
      check();
      shell.refresh();
      return;
    }

    if (bid === 'sp' && i === 3) {
      const item = { ...row, at: Date.now() };
      const list = rows(3);
      const idx = list.findIndex((r) => r.key === item.key);
      if (idx >= 0) list[idx] = item;
      else list.push(item);
      if (list.length > HIEN_THI.toiDaDongBang) list.shift();
      shell.save();
      syncTable();
      check();
      shell.refresh();
    }
  });

  function dongBoBanIod() {
    const B = lab.benches.iod;
    const sk = B && B.data && B.data.suKien;
    if (!sk || sk.seq === S.lastSeqIod) return;
    S.lastSeqIod = sk.seq;
    if (S.replaying || steps[S.step].bench !== 'iod') return;

    if (sk.exam && S.step === 4) {
      D.rows[4] = sk.rows.map((r) => ({ ...r, at: Date.now() }));
      if (B.data.examOk) D.examOk = true;
      shell.save();
      syncTable();
      check();
      showEq('iod');
      syncInsets();
      shell.refresh();
      return;
    }

    if (!sk.exam && S.step === 2 && sk.row) {
      const list = rows(2);
      const item = { ...sk.row, at: Date.now() };
      const idx = list.findIndex((r) => r.key === item.key);
      if (idx >= 0) list[idx] = item;
      else list.push(item);
      if (list.length > HIEN_THI.toiDaDongBang) list.shift();
      if (!item.solo) D.b2DaThuLuot = true;
      shell.save();
      syncTable();
      check();
      shell.refresh();
    }
  }

  lab.on('change', (bid) => {
    if (bid === 'iod') dongBoBanIod();
    if (shown === bid) showEq(bid);
    if (S.ui && S.ui.bench === bid) {
      syncProc();
      syncRead();
    }
  });

  const DONE = [
    () => S.moved || S.picks.size > 0,
    () => D.b1GanNhat != null,
    () => datDieuKienB2(rows(2)),
    () => rows(3).some((r) => !r.solo),
    () => !!D.examOk,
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
        unit: 'bàn nối chuỗi',
        cells: [
          ['Bàn 1 · 2', 'Đun H₂SO₄ · thử I₂'],
          ['Bàn 3', 'NaOH · CuSO₄ · lắc'],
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

  /* Câu Kết luận chép nguyên văn từ mục 8 của đề thiet_ke_bai/CHEM12-15.md (luật KT9, S22) */
  function conclusion(i) {
    switch (i) {
      case 0:
        return [
          'Phòng có 3 bàn nối chuỗi: bàn 1 đun cách thuỷ hồ tinh bột với H₂SO₄ so với ống đối chứng 25 °C; bàn 2 trích mẫu nguội để thử nước I₂ theo dõi lượng tinh bột còn lại (và Sát hạch 3 mẫu ẩn); bàn 3 trung hoà acid bằng NaOH dư rồi thử sản phẩm bằng Cu(OH)₂.',
          [
            'Hai ống trên mỗi bàn tiến hành chỉ khác đúng một yếu tố giữa ống đối chứng và ống thí nghiệm.',
            'Cốc thải, vòi nước và bình tia nước cất đặt ở mép phải mỗi bàn để rửa và làm lại đúng quy trình.',
          ],
          '',
        ];
      case 1:
        return [
          `Sau khi thêm ${GIOT_ACID_GOC} giọt H₂SO₄ ${fmt(C_ACID, 1)} M và đun cách thuỷ ống thí nghiệm ở 60–95 °C trong 4–16 phút, cả hai ống đều vẫn là dung dịch không màu hơi mờ nhẹ nên không thể dựa vào mắt thường để biết tinh bột đã thuỷ phân hết hay chưa.`,
          [
            `H₂SO₄ đóng vai trò xúc tác cung cấp ion H⁺ để nước cắt mạch tinh bột khi đun nóng, còn ống đối chứng giữ ở ${NHIET_PHONG} °C hầu như không thuỷ phân.`,
            'Cần để nguội rồi trích mẫu sang B2 thử bằng nước I₂ để theo dõi lượng tinh bột còn lại.',
          ],
          '',
        ];
      case 2:
        return [
          `Khi nhỏ ${GIOT_I2_B2} giọt nước I₂ ${fmt(C_I2, 2)} M ở ${NHIET_PHONG} °C, ống đối chứng chưa đun luôn cho màu xanh tím đậm, còn ở ống thí nghiệm đã đun với H₂SO₄ màu xanh tím nhạt dần theo thời gian (tím đỏ → nâu tím nhạt) rồi mất hẳn, chỉ còn màu vàng nâu nhạt khi tinh bột đã thuỷ phân hết hoặc gần hết; tăng nhiệt độ làm chuyển sang vàng nâu nhạt sớm hơn (ở 80 °C đạt ở mốc 16 phút, ở 95 °C đạt ngay mốc 8 phút, còn ở 60 °C sau 16 phút vẫn tím đỏ).`,
          [
            'Màu xanh tím chỉ xuất hiện khi còn mạch xoắn amylose đủ dài giữ phân tử I₂; chuyển sang vàng nâu nhạt báo mạch tinh bột đã bị cắt hết hoặc gần hết.',
            `Phải thử I₂ trên phần trích đã để nguội về ${NHIET_PHONG} °C vì phức tinh bột – I₂ tự mất màu tạm thời khi nóng.`,
          ],
          '',
        ];
      case 3:
        return [
          `Sau khi trung hoà hết 0,100 mmol H₂SO₄ trong phần trích bằng ${GIOT_NAOH} giọt NaOH ${fmt(C_NAOH, 1)} M dư và tạo ${fmt(MOL_CUOH2_CHUAN, 3)} mmol Cu(OH)₂↓ từ ${GIOT_CUSO4} giọt CuSO₄ ${fmt(C_CUSO4, 1)} M, ống đối chứng chưa đun (${NHIET_PHONG} °C) giữ nguyên kết tủa keo Cu(OH)₂ không tan, còn ống đã đun thuỷ phân hoà tan được Cu(OH)₂ tạo dung dịch xanh lam (tan một phần khi mới thuỷ phân dở như 80 °C · 4 phút, và tan hết thành dung dịch xanh lam đậm trong suốt khi đã thuỷ phân xong như 80 °C · 16 phút).`,
          [
            'Tinh bột ban đầu không hoà tan được Cu(OH)₂, nhưng sản phẩm thuỷ phân C₆H₁₂O₆ có nhiều nhóm –OH kề nhau nên hoà tan Cu(OH)₂ theo tỉ lệ 2 C₆H₁₂O₆ : 1 Cu(OH)₂ tạo phức (C₆H₁₁O₆)₂Cu màu xanh lam đậm.',
            'Cần thêm dư NaOH trước khi nhỏ CuSO₄ để trung hoà hết acid xúc tác từ B1 và vẫn còn kiềm tạo kết tủa Cu(OH)₂.',
          ],
          '',
        ];
      default:
        return [
          `Ở ${NHIET_PHONG} °C sau khi nhỏ ${GIOT_I2_SH} giọt nước I₂ ${fmt(C_I2, 2)} M, ống cho màu xanh tím đậm là mẫu chưa thuỷ phân (mạch amylose nguyên vẹn), ống cho màu tím đỏ là mẫu thuỷ phân một phần (mạch bị cắt ngắn dở dang), và ống chỉ còn màu vàng nâu nhạt là mẫu hết tinh bột — đã thuỷ phân hết hoặc gần hết (I₂ không còn màu xanh tím).`,
          [
            'Chỉ cần một phép thử với nước I₂ ở nhiệt độ thường đã theo dõi được tiến trình cắt mạch tinh bột từ đầu tới khi không còn màu xanh tím.',
          ],
          '',
        ];
    }
  }

  function configureIod(exam) {
    VIEC_IOD.buoc3.forEach((sid) => lab.enable('iod', sid, !exam));
    VIEC_IOD.buoc5.forEach((sid) => lab.enable('iod', sid, !!exam));
  }

  function b1HienTai() {
    return D.b1GanNhat || thuyPhan(CHUAN_B1.nhiet, CHUAN_B1.tg);
  }

  function setBench(i, force) {
    const b = steps[i].bench;
    if (!b) return;
    if (!force && S.at[b] === i) return;
    S.at[b] = i;
    if (b === 'dun') {
      lab.setup('dun', { step: i });
    } else if (b === 'iod') {
      const exam = i === 4;
      configureIod(exam);
      lab.setup('iod', {
        step: i,
        exam,
        b1: b1HienTai(),
        seed: D.seed,
      });
    } else if (b === 'sp') {
      lab.setup('sp', {
        step: i,
        b1: b1HienTai(),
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
    if (i === 1) {
      D.b1GanNhat = null;
      D.b2DaThuLuot = false;
      S.at.iod = -1;
      S.at.sp = -1;
    }
    if (i === 2) {
      D.b2DaThuLuot = false;
    }
    if (i === 4) {
      D.examOk = false;
      D.seed = seedMoi(D.seed || seedPhien());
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
    const open = isExam ? done : (done || D.reveal[i]);
    const at = i === 0 ? S.tour : s.bench;
    put(
      host,
      ph('Bước này', `Bước ${i + 1}/${steps.length} · Câu hỏi → Làm thử → Kết luận`),
      h('div', { class: 'lk-step-head' }, h('span', { class: 'lk-num', text: String(i + 1) }), h('span', { class: 'lk-short', text: s.short })),
      h('h2', { class: 'lk-q', text: s.q }),
      at && where(at),
      i === 0 && S.tour && h('div', { class: 'lk-cardfoot' },
        h('button', { class: 'lk-btn', type: 'button', onclick: () => { S.tour = null; focus(null); shell.refresh(); shell.rerenderPanel(); } }, '‹ Về toàn cảnh')),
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
        !open && !isExam && h('button', { class: 'lk-btn is-pri', type: 'button', onclick: () => { D.reveal[i] = true; shell.save(); shell.refresh(); } }, 'Hiện kết luận'),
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
      replay(i) {
        if (i !== 2) return;
        const r = latest(2);
        const b1 = r && r.nhiet != null && r.tg != null
          ? thuyPhan(r.nhiet, r.tg)
          : b1HienTai();
        S.replaying = true;
        configureIod(false);
        lab.setup('iod', { step: 2, exam: false, b1 });
        lab.preset('iod', [['thuI2']]);
        const sk = lab.benches.iod.data && lab.benches.iod.data.suKien;
        if (sk) S.lastSeqIod = Math.max(S.lastSeqIod, sk.seq);
        S.at.iod = -1;
        S.replaying = false;
      },
      knob: {
        rows: () => Object.entries(D.rows).flatMap(([step, list]) => list.map((r) => ({ ...r, step: Number(step), id: step + '/' + r.key }))),
        same: (r) => r.step === S.step,
      },
      cols: {
        nhietB1: ['Nhiệt độ', (r) => r.nhietB1],
        tgB1: ['Thời gian', (r) => r.tgB1],
        expB1: ['Ống thí nghiệm', (r) => r.expB1],
        refB1: [`Ống đối chứng (${NHIET_PHONG} °C)`, (r) => r.refB1],
        cheDoB2: ['Chế độ đun B1', (r) => r.cheDoB2],
        expB2: ['Ống thí nghiệm (+ I₂)', (r) => r.expB2],
        refB2: ['Ống đối chứng (+ I₂)', (r) => r.refB2],
        mucB2: ['Mức thuỷ phân (mô hình)', (r) => r.mucB2],
        cheDoB3: ['Chế độ đun B1', (r) => r.cheDoB3],
        expB3: ['Ống thí nghiệm (+ Cu(OH)₂)', (r) => r.expB3],
        refB3: ['Ống đối chứng (+ Cu(OH)₂)', (r) => r.refB3],
        tanB3: ['Cu(OH)₂ đã tan (mô hình)', (r) => r.tanB3],
        ong: ['Ống', (r) => r.ong],
        mauSH: ['Màu sau khi nhỏ I₂', (r) => r.mauSH],
        nhanGan: ['Nhãn đã chọn', (r) => r.nhanGan],
        ketQua: ['Kết quả', (r) => r.ketQua],
      },
      nextAction(i) {
        if (i === 0) return { label: 'Quan sát Bàn 1 · Đun với H₂SO₄', act: () => pick('dun') };
        if (i === 2) {
          const B = lab.benches.iod;
          if (B && B.data && B.data.daThuI2 && !datDieuKienB2(rows(2)) && !lab.proc('iod')?.busy) {
            return {
              label: 'Đổi thời gian / nhiệt độ ở B1',
              act: () => {
                shell.go(1);
                lab.rinse('dun');
              },
            };
          }
          return null;
        }
        if (i === 4) {
          const B = lab.benches.iod;
          const P = lab.proc('iod');
          if (B && B.data && B.data.examSai && !P?.busy) {
            return { label: 'Làm lại để thử đề mới', act: () => lab.rinse('iod') };
          }
          if (P && !P.busy && !(P.run && !P.run.done)) {
            const ch = P.steps.find((s) => !s.done && s.can && s.options);
            if (ch) return { label: ch.label, opts: { bid: 'iod', s: ch }, hint: '', act: () => {} };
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
      if (i === 0 && lab.benches.iod && lab.benches.iod.opts && lab.benches.iod.opts.exam) {
        setBench(2, true);
      } else {
        setBench(i);
      }
      focus(i === 0 ? S.tour : steps[i].bench);
      if (i === 0 && !Object.keys(S.thumbs).length) setTimeout(makeThumbs, HIEN_THI.henAnhNhoVaoMs);
    },
    canEnter(i) {
      if (i === 2) return D.b1GanNhat != null;
      if (i === 3) return D.b1GanNhat != null && !!D.b2DaThuLuot;
      if (i === 4) return !!D.done[2] && !!D.done[3];
      return true;
    },
    renderCard,
    renderPanel,
    isDone(i) {
      return !!D.done[i];
    },
  };
}
