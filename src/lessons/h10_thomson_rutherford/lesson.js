/* Bài CHEM10-07 · Thí nghiệm Thomson và Rutherford: phát hiện electron và hạt nhân
   (Hoá 10 · Kết nối tri thức · Chương 1 Cấu tạo nguyên tử · Bài 1 Thành phần của nguyên tử · tr. 13–16).
   Nối 4 bước của giáo án với bộ máy bàn họ nguyên tử 2D/3D dùng chung và khung lộ trình MIX 5 vùng. */

import { h } from '../../shell/shell.js';
import {
  procList, bindSafeArea, vcard, benchCard, tuckHandles, zoomBox,
} from '../../shell/labui.js';
import { createLab } from '../../kit/labset.js';
import {
  meta, steps, MIX, lab as DECL, COLS_BANG, VIEC_RUTHERFORD,
  HIEN_THI, UA_CHUAN, E_CHUAN_MEV, D_CHUAN_UM,
  duBonLuotThomson, duBaLuotRutherford, seedMoi, seedDauPhien,
} from './giao_an.js';
import { keyThomson, keyRutherford } from './model.js';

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
      : COLS_BANG.buoc4;
  const keys = stepIdx === 1
    ? ['cauHinhB2', 'uaB2', 'yB2', 'chieuB2']
    : stepIdx === 2
      ? ['laB3', 'thangB3', 'lechB3', 'batB3']
      : ['mauSH', 'thangSH', 'lechSH', 'batSH', 'kqSH'];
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
    lastSeq: { thomson: 0, rutherford: 0 },
    thumbs: {},
    ui: null,
    acc: 0,
    moved: false,
    replaying: false,
  };

  const rows = (i) => D.rows[i] || (D.rows[i] = []);
  const latest = (i) => {
    const list = rows(i);
    return list.length ? list[list.length - 1] : null;
  };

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
    return !!(lab.benches.rutherford && lab.benches.rutherford.data && lab.benches.rutherford.data.examOk);
  }

  function eqOfStep(id) {
    if (S.step === 0) return BENCH[id] ? BENCH[id].eq : '';
    const st = steps[S.step];
    if (S.step === 3) return datSatHachHienTai() ? st.eqSauDat : '';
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
    const anEq = S.step === 3 && id === 'rutherford' && !datSatHachHienTai();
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

  /* Làm lại trên từng bàn: không bao giờ tự chuyển bước (FINAL_DANG_BAN CD11b, D11) */
  lab.on('rinse', (bid) => {
    if (S.replaying) return;
    if (bid === 'rutherford' && S.step === 3) {
      D.seed = seedMoi(D.seed || seedDauPhien());
      D.reveal[3] = false;
      D.rows[3] = [];
      const B = lab.benches.rutherford;
      B.opts.seed = D.seed;
      if (B.data) {
        B.data.seed = D.seed;
        B.data.ketQua = null;
        B.data.daBan = {};
        B.data.gan = { X: null, Y: null, Z: null };
        B.data.khoa = false;
        B.data.examOk = false;
        B.data.examSai = false;
        B.data.laCuoi = null;
      }
      shell.save();
      showEq('rutherford');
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

  function dongBoSuKien(bid) {
    const B = lab.benches[bid];
    const sk = B && B.data && B.data.suKien;
    if (!sk || sk.seq === S.lastSeq[bid]) return;
    S.lastSeq[bid] = sk.seq;
    if (S.replaying) return;

    if (bid === 'thomson' && S.step === 1 && sk.step === 1 && sk.row) {
      ghiDongTheoKey(1, sk.row);
      shell.save();
      syncTable();
      check();
      shell.refresh();
      return;
    }

    if (bid === 'rutherford' && S.step === 2 && sk.step === 2 && sk.row) {
      ghiDongTheoKey(2, sk.row);
      shell.save();
      syncTable();
      check();
      shell.refresh();
      return;
    }

    if (bid === 'rutherford' && S.step === 3 && sk.exam && Array.isArray(sk.rows)) {
      D.rows[3] = sk.rows.map((r) => ({ ...r, at: Date.now() }));
      shell.save();
      syncTable();
      check();
      showEq('rutherford');
      syncInsets();
      shell.refresh();
    }
  }

  lab.on('change', (bid) => {
    if (bid === 'thomson' || bid === 'rutherford') dongBoSuKien(bid);
    if (shown === bid) showEq(bid);
    if (S.ui && S.ui.bench === bid) {
      syncProc();
      syncRead();
    }
  });

  const DONE = [
    () => S.moved || S.picks.size > 0,
    () => duBonLuotThomson(rows(1)),
    () => duBaLuotRutherford(rows(2)),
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
          ['Bàn 1 · Thomson', 'Ống phóng điện · điện trường, từ trường'],
          ['Bàn 2 · Rutherford', 'Hạt α bắn lá vàng Au · màn ZnS'],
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

  /* Câu Kết luận chép nguyên văn từ mục 8 của đề thiet_ke_bai/CHEM10-07.md (luật KT9, S22) */
  function conclusion(i) {
    switch (i) {
      case 0:
        return [
          'Phòng thí nghiệm có 2 bàn mô phỏng hai thí nghiệm lịch sử về cấu tạo nguyên tử: bàn 1 là ống phóng điện Thomson khảo sát tia âm cực trong điện trường và từ trường; bàn 2 là hệ nguồn hạt α bắn qua lá vàng Au và màn huỳnh quang tròn ZnS của Rutherford.',
          [
            'Mỗi bàn đều có lượt đối chứng (tắt trường ở bàn 1; không đặt lá vàng ở bàn 2) và cụm vòi nước, bình tia, cốc thải chuẩn ở mép phải.',
            'Hoàn thành đủ các lượt bắt buộc ở bước 2 và bước 3 sẽ mở bước 4 Sát hạch nhận biết 3 lá vàng ẩn độ dày.',
          ],
          '',
        ];
      case 1:
        return [
          'Ở U_a = 5,0 kV khi không có trường ngoài, chùm tia âm cực đi thẳng tới tâm màn huỳnh quang (0,0 mm); khi bật điện trường 0,50 kV chùm tia luôn bị hút lệch về phía bản cực dương (+15,0 mm khi bản trên +, −15,0 mm khi đảo bản dưới +, tăng gấp đôi +30,0 mm ở 1,00 kV) và bị lệch hướng khi đưa nam châm 0,50 mT lại gần (−18,9 mm khi cực N phía trước).',
          [
            'Việc tia âm cực luôn bám theo cực dương khi đảo cực chứng tỏ chùm tia gồm các hạt mang điện tích âm (electron, e⁻), không phải ánh sáng trung hoà hay sai lệch cơ học của ống.',
            'Bản chất tia âm cực không phụ thuộc vật liệu làm cực âm hay khí loãng trong ống, chứng tỏ electron là thành phần có mặt trong mọi nguyên tử.',
          ],
          '',
        ];
      case 2:
        return [
          'Khi không đặt lá vàng, toàn bộ 80 000 hạt α (5,0 MeV) đi thẳng; khi đặt lá vàng 0,4 µm, đa số tuyệt đối (78 690 hạt = 98,36 %) vẫn đi xuyên thẳng, 1 300 hạt (1,63 %) lệch góc 10°–90° và chỉ 10 hạt (0,0125 %, đúng tỉ lệ 1/8000) bật ngược > 90°; khi lá dày gấp đôi 0,8 µm, số hạt lệch (2 600) và bật ngược (20) tăng đúng gấp đôi.',
          [
            'Phần lớn hạt α đi xuyên thẳng chứng tỏ nguyên tử có cấu tạo rỗng; chỉ rất ít hạt va chạm gần tâm bị đẩy bật ngược chứng tỏ điện tích dương và gần như toàn bộ khối lượng nguyên tử tập trung trong hạt nhân cực nhỏ.',
            'Tăng gấp đôi độ dày lá vàng làm tăng gấp đôi mật độ hạt nhân chắn trên đường đi nên xác suất tán xạ tăng gấp đôi; ngược lại tăng năng lượng hạt α lên 8,0 MeV làm hạt khó bị đẩy lệch hơn (chỉ còn 508 hạt lệch và 4 hạt bật ngược ở lá 0,4 µm).',
          ],
          '',
        ];
      default:
        return [
          'Ở cùng mức năng lượng 6,0 MeV và 100 000 hạt α, xác suất tán xạ qua lá vàng mỏng tỉ lệ thuận với độ dày lá: lá 0,2 µm cho ít hạt lệch và bật ngược nhất (564 lệch · 4 bật ngược), lá 0,6 µm tăng gấp 3 lần (1 693 lệch · 13 bật ngược) và lá 1,2 µm tăng gấp 6 lần (3 385 lệch · 26 bật ngược).',
          [
            'So sánh trực tiếp số hạt lệch hướng và bật ngược ở cùng điều kiện nguồn α cho phép xếp hạng và xác định chính xác độ dày từng lá vàng mà không cần chạm đo cơ học.',
          ],
          '',
        ];
    }
  }

  function configureRutherford(exam) {
    VIEC_RUTHERFORD.buoc3.forEach((sid) => lab.enable('rutherford', sid, !exam));
    VIEC_RUTHERFORD.buoc4.forEach((sid) => lab.enable('rutherford', sid, !!exam));
  }

  function setBench(i, force) {
    const b = steps[i].bench;
    if (!b) return;
    if (!force && S.at[b] === i) return;
    S.at[b] = i;
    if (b === 'thomson') {
      lab.setup('thomson', { step: i });
    } else if (b === 'rutherford') {
      const exam = i === 3;
      configureRutherford(exam);
      lab.setup('rutherford', {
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
    if (i === 3) {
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
    const isExam = i === 3;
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
        h('p', { text: flat && i === 0 ? 'Chạm vào ô một bàn để xem hệ thiết bị trên bàn đó.' : s.todo })),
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
      /* Màn Giải thích dựng lại vệt sáng lưu ảnh / bộ đếm của lượt gần nhất (hoặc lượt chuẩn nếu chưa chạy) */
      replay(i) {
        if (!lab.replay) return;
        if (i === 1) {
          const r = latest(1);
          const level = (r && r.level) || { truong: 'e_05_len', namCham: 'khong', ua: UA_CHUAN };
          S.replaying = true;
          lab.replay('thomson', level);
          S.replaying = false;
          const sk = lab.benches.thomson?.data?.suKien;
          if (sk) S.lastSeq.thomson = sk.seq;
          S.at.thomson = -1;
          syncRead();
          return;
        }
        if (i === 2) {
          const r = latest(2);
          const level = (r && r.level) || { doDay: D_CHUAN_UM, eMeV: E_CHUAN_MEV };
          S.replaying = true;
          configureRutherford(false);
          lab.setup('rutherford', { step: 2, exam: false });
          lab.replay('rutherford', level);
          S.replaying = false;
          const sk = lab.benches.rutherford?.data?.suKien;
          if (sk) S.lastSeq.rutherford = sk.seq;
          S.at.rutherford = -1;
          syncRead();
        }
      },
      compareRows: (list) => list.slice(-2),
      knob: {
        rows: () => Object.entries(D.rows).flatMap(([step, list]) => list.map((r) => ({ ...r, step: Number(step), id: `${step}/${r.key}` }))),
        same: (r) => {
          if (r.step !== S.step) return false;
          if (S.step === 1) {
            const B = lab.benches.thomson;
            if (!B) return false;
            return r.key === keyThomson(B.level.ua || UA_CHUAN, B.level.truong || 'tat', B.level.namCham || 'khong');
          }
          if (S.step === 2) {
            const B = lab.benches.rutherford;
            if (!B) return false;
            return r.key === keyRutherford(B.level.doDay != null ? Number(B.level.doDay) : D_CHUAN_UM, B.level.eMeV || E_CHUAN_MEV);
          }
          if (S.step === 3) {
            const B = lab.benches.rutherford;
            return !!(B && r.key === (B.data?.laCuoi || B.level.laAn));
          }
          return true;
        },
      },
      cols: {
        cauHinhB2: ['Cấu hình trường', (r) => r.cauHinhB2],
        uaB2: ['U_a (kV)', (r) => r.uaB2],
        yB2: ['Độ lệch y (mm)', (r) => r.yB2],
        chieuB2: ['Chiều lệch', (r) => r.chieuB2],
        laB3: ['Lá vàng · E_α', (r) => r.laB3],
        thangB3: ['Đi thẳng (< 10°)', (r) => r.thangB3],
        lechB3: ['Lệch (10°–90°)', (r) => r.lechB3],
        batB3: ['Bật ngược (> 90°)', (r) => r.batB3],
        mauSH: ['Mẫu lá', (r) => r.mauSH],
        thangSH: ['Đi thẳng (< 10°)', (r) => r.thangSH],
        lechSH: ['Lệch (10°–90°)', (r) => r.lechSH],
        batSH: ['Bật ngược (> 90°)', (r) => r.batSH],
        kqSH: ['Kết quả', (r) => r.kqSH],
      },
      nextAction(i) {
        if (i === 0) return { label: 'Quan sát Bàn 1 · Ống phóng điện Thomson', act: () => pick('thomson') };
        const bid = steps[i] && steps[i].bench;
        if (!bid) return null;
        const B = lab.benches[bid];
        const P = lab.proc(bid);
        if (i === 3 && B && B.data && B.data.khoa && !P?.busy) {
          return { label: 'Làm lại để thử đề mới', act: () => lab.rinse('rutherford') };
        }
        if (P && !P.busy && !(P.run && !P.run.done)) {
          const nx = P.steps.find((s) => s.next && s.can);
          if (!nx) {
            const ch = P.steps.find((s) => !s.done && s.can && s.options);
            if (ch) return { label: ch.label, opts: { bid, s: ch }, hint: '', act: () => {} };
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
      lab.setHands(i !== 0, 'Bước 1 chỉ xem phòng. Sang bước của bàn này để tự tay làm thí nghiệm.');
      if (i === 0 && lab.benches.rutherford && lab.benches.rutherford.opts && lab.benches.rutherford.opts.exam) {
        setBench(2, true);
      } else {
        setBench(i);
      }
      focus(i === 0 ? S.tour : steps[i].bench);
      if (i === 0 && !Object.keys(S.thumbs).length) setTimeout(makeThumbs, HIEN_THI.henAnhNhoVaoMs);
    },
    canEnter(i) {
      if (i === 3) return !!(D.done[1] && D.done[2]);
      return true;
    },
    renderCard,
    renderPanel,
    isDone(i) {
      return !!D.done[i];
    },
  };
}
