/* Bài CHEM12-35 · Kim loại tác dụng với dung dịch muối: đinh Fe trong CuSO₄ (Hoá 12 · Chương 6 · Bài 19).
   Nối 3 bước của giáo án với bộ máy bàn 2D/3D dùng chung và khung MIX 5 vùng. */

import { h } from '../../shell/shell.js';
import { procList, bindSafeArea, vcard, benchCard, tuckHandles, zoomBox } from '../../shell/labui.js';
import { createLab } from '../../kit/labset.js';
import {
  meta, steps, MIX, lab as DECL,
  SO_MOC_FE_CU_CAN, SO_LUOT_CU_FE_CAN,
  TG_MAC_DINH, TG_AN_PHUT,
  HIEN_THI, CONG_THUC, EQ_CU_AG,
  phuongTrinhNgam, seedPhien,
} from './giao_an.js';

export { meta, steps, MIX };

const flat = new URLSearchParams(location.search).get('mode') === '2d';
const { createLab2d } = flat ? await import('../../flat/labset2d.js') : {};

const BENCH = Object.fromEntries(DECL.benches.map((b) => [b.id, b]));
const TOUR = DECL.benches.map((b) => b.id);

/* Bảng kết quả theo cột riêng của từng bàn (4 cột ở bàn ngam, 4 cột ở bàn an) */
function bangKetQua(list, cols, stepIdx) {
  if (!list.length) {
    return h('p', { class: 'lk-msg', text: 'Chưa có lượt chạy nào hoàn thành. Làm từng việc trên bàn để ghi nhận.' });
  }
  const keys = stepIdx === 2
    ? ['ong', 'hienTuong', 'nhan', 'ketQua']
    : ['capTg', 'ongExp', 'ongRef', 'klBam'];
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

  const demLuotNgam = () => {
    const hopLe = rows(1).filter((r) => !r.solo);
    const feCuMocs = new Set(
      hopLe.filter((r) => r.kimLoai === 'Fe' && r.muoi === 'CuSO4').map((r) => r.tg),
    );
    const cuFeLuot = hopLe.filter((r) => r.kimLoai === 'Cu' && r.muoi === 'FeSO4').length;
    return { feCuMocs, cuFeLuot };
  };

  const duLuotNgam = () => {
    const { feCuMocs, cuFeLuot } = demLuotNgam();
    return feCuMocs.size >= SO_MOC_FE_CU_CAN && cuFeLuot >= SO_LUOT_CU_FE_CAN;
  };

  const luotDatSatHach = () => !!(lab.benches.an && lab.benches.an.data && lab.benches.an.data.examOk);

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
  function phuongTrinhBan(id) {
    if (id === 'ngam') {
      const B = lab.benches.ngam;
      const muoi = (B && B.data && B.data.muoi)
        || (B && B.st && B.st.choFeSO4 ? 'FeSO4' : B && B.st && B.st.choCuSO4 ? 'CuSO4' : null);
      const kl = (B && B.data && B.data.kimLoai)
        || (B && B.st && B.st.thaCu ? 'Cu' : B && B.st && B.st.thaFe ? 'Fe' : null);
      return phuongTrinhNgam(kl, muoi);
    }
    if (id === 'an') return EQ_CU_AG;
    return BENCH[id] ? BENCH[id].eq : '';
  }

  function showEq(id) {
    const b = id && BENCH[id];
    const anEq = id === 'an' && !luotDatSatHach();
    eqCard.hidden = !b || anEq;
    if (eqCard.hidden) return;
    const cond = typeof b.cond === 'function' ? b.cond(lab.benches[id]) : b.cond;
    eqCard.replaceChildren(
      h('small', {}, h('i', { style: `background:${b.color}` }), b.name),
      h('b', { text: phuongTrinhBan(id) }),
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

  /* Làm lại: ở bước 3 Sát hạch tăng seed ra đề mới, ẩn lại eq, read và Kết luận của lượt mới, giữ nguyên dấu đạt Phần 4 nếu đã đạt (mục 5c, CD11b) */
  lab.on('rinse', (bid) => {
    if (S.replaying) return;
    S.inReplayRun = false;
    if (bid === 'ngam') {
      showEq('ngam');
      syncRead();
      syncInsets();
    } else if (bid === 'an' && S.step === 2) {
      const B = lab.benches.an;
      D.seed = (D.seed || seedPhien()) + 1;
      D.reveal[2] = false;
      D.rows[2] = [];
      B.opts.seed = D.seed;
      if (B.data) {
        B.data.seed = D.seed;
        B.data.examOk = false;
        B.data.khoa = false;
        B.data.gan = {};
      }
      if (B.d && B.d.chem && B.d.chem.show) B.d.chem.show(B);
      showEq('an');
      syncRead();
      syncInsets();
      shell.save();
      syncTable();
      shell.refresh();
    }
  });

  lab.on('done', (bid, row) => {
    if (S.replaying || S.inReplayRun) return;
    const i = S.step;
    if (steps[i].bench !== bid || !row) return;
    const now = Date.now();

    if (bid === 'ngam') {
      row.at = now;
      const list = rows(1);
      const idx = list.findIndex((r) => r.key === row.key);
      if (idx >= 0) list[idx] = row;
      else list.push(row);
      if (list.length > HIEN_THI.toiDaDongBang) list.shift();
      shell.save();
      syncTable();
      check();
      shell.refresh();

      if (row.solo === 'tRef') {
        toast(`Hết ${row.tg} phút: ống đối chứng (${row.ongRef}).`);
      } else if (row.solo === 'tExp') {
        toast(`Hết ${row.tg} phút (${CONG_THUC[row.kimLoai]} + ${CONG_THUC[row.muoi]}): ống thí nghiệm ${row.ongExp} (${row.klBam}).`);
      } else {
        toast(`Hết ${row.tg} phút (${CONG_THUC[row.kimLoai]} + ${CONG_THUC[row.muoi]}): ống thí nghiệm ${row.ongExp} (${row.klBam}); ống đối chứng ${row.ongRef}.`);
      }
    } else if (bid === 'an') {
      const dongAn = [
        {
          key: `${row.key}:X`,
          runKey: row.key,
          seed: row.seed,
          solo: row.solo,
          ky: 'X',
          ong: 'Ống X',
          hienTuong: row.htX,
          nhan: '—',
          ketQua: '—',
          at: now,
        },
        {
          key: `${row.key}:Y`,
          runKey: row.key,
          seed: row.seed,
          solo: row.solo,
          ky: 'Y',
          ong: 'Ống Y',
          hienTuong: row.htY,
          nhan: '—',
          ketQua: '—',
          at: now,
        },
      ];
      D.rows[2] = dongAn;
      shell.save();
      syncTable();
      shell.refresh();

      if (row.solo === 'tX' || row.solo === 'tY') {
        const ky = row.solo === 'tX' ? 'X' : 'Y';
        const ht = ky === 'X' ? row.htX : row.htY;
        toast(`Sau ${TG_AN_PHUT} phút: Ống ${ky} ${ht}. Cần thả dây Cu vào đủ hai ống X, Y để gán nhãn.`);
      } else {
        toast(`Đã ngâm xong ${TG_AN_PHUT} phút: quan sát bề mặt dây Cu và màu dung dịch ở hai ống X, Y rồi gán nhãn cho cả cặp.`);
      }
    }
  });

  lab.on('change', (bid) => {
    if (S.replaying) return;
    if (bid === 'an' && S.step === 2) {
      const B = lab.benches.an;
      const gan = (B.data && B.data.gan) || {};
      const list = rows(2);
      const daCham = !!(B.st && B.st.daCham);
      const ketQuaText = !daCham ? '—' : B.data && B.data.examOk ? 'Đúng' : 'Chưa đúng';
      let doiBang = false;
      list.forEach((r) => {
        const nhanMoi = gan[r.ky] ? CONG_THUC[gan[r.ky]] : '—';
        if (r.nhan !== nhanMoi || r.ketQua !== ketQuaText) {
          r.nhan = nhanMoi;
          r.ketQua = ketQuaText;
          doiBang = true;
        }
      });
      if (doiBang) {
        shell.save();
        syncTable();
      }
      if (!B.rinsing && B.data && B.data.examOk) {
        if (!D.done[2]) {
          D.done[2] = true;
          shell.save();
        }
        showEq('an');
        syncRead();
        syncInsets();
        shell.refresh();
      } else if (doiBang) {
        shell.refresh();
      }
    }
    if (shown === bid) showEq(bid);
    if (S.ui && S.ui.bench === bid) syncProc();
  });

  const DONE = [
    () => S.moved || S.picks.size > 0,
    () => duLuotNgam(),
    () => luotDatSatHach(),
  ];

  function check() {
    const i = S.step;
    if (S.replaying || S.inReplayRun || D.done[i] || !DONE[i]()) return;
    D.done[i] = true;
    if (i === 2) {
      showEq('an');
      syncRead();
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
          ['Khảo sát', 'Fe + CuSO₄ · Cu + FeSO₄'],
          ['Sát hạch', 'AgNO₃ · ZnSO₄ (dây Cu)'],
          ['Đã xem', `${TOUR.filter((id) => S.picks.has(id)).length}/${TOUR.length}`],
        ],
      };
    }
    return BENCH[b].chem.read(lab.benches[b]);
  }

  function syncRead() {
    const ui = S.ui;
    if (!ui) return;
    const anRead = S.step === 2 && !luotDatSatHach();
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
    const readWrap = h('div', { class: 'lk-read' }, label, h('div', {}, big, unit));
    const cardsWrap = h('div', { class: 'lk-vcards' }, cells.map((c) => c.el));
    const proc = b && h('div', { class: 'hg-compact' });
    const table = b && h('div');
    put(
      host,
      ph('Bảng điều khiển', b ? 'Tay làm trên bàn, hoặc bấm nút cùng số' : 'Chạm một bàn để tới gần'),
      readWrap,
      cardsWrap,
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
    S.ui = { label, big, unit, cells, readWrap, cardsWrap, bench: b || null, proc, table };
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

  /* Câu Kết luận từng bước chép nguyên văn từ mục 8 của đề thiet_ke_bai/CHEM12-35.md (luật cứng #17, S22) */
  function conclusion(i) {
    switch (i) {
      case 0:
        return [
          'Phòng có 2 bàn thí nghiệm: bàn 1 khảo sát phản ứng giữa kim loại và dung dịch muối theo thời gian ngâm (Fe + CuSO₄ và đối chiếu chiều ngược lại Cu + FeSO₄); bàn 2 dùng dây Cu để nhận biết hai dung dịch muối không màu mất nhãn X và Y.',
          [
            'Trên bàn 1, ống đối chứng chứa cùng thể tích dung dịch muối nhưng không thả kim loại để đối chiếu màu dung dịch.',
            'Cốc thải, vòi nước và bình tia nước cất đặt ở mép phải mỗi bàn để thu gom dung dịch muối kim loại nặng và rửa ống sau mỗi lượt.',
          ],
          'chưa nắm được bố cục hai bàn và vai trò của ống đối chứng.',
        ];
      case 1:
        return [
          'Trong 3,0 mL CuSO₄ 0,1 M (0,300 mmol), đinh Fe xám phủ dần lớp Cu màu đỏ và dung dịch nhạt dần màu xanh lam chuyển sang lục nhạt của FeSO₄ so với ống đối chứng giữ màu xanh lam (trong mô hình của bài: 9,53 mg Cu ở 5 phút, 16,68 mg ở 15 phút, 18,77 mg ở 30 phút); ngược lại, dây Cu ngâm trong FeSO₄ 0,1 M không có hiện tượng gì.',
          [
            'Fe có tính khử mạnh hơn Cu nên đẩy được Cu ra khỏi dung dịch CuSO₄ theo tỉ lệ 1 : 1; thời gian ngâm càng dài thì lượng Cu²⁺ bị khử thành Cu đỏ bám trên đinh và lượng Fe²⁺ đi vào dung dịch càng lớn.',
            'Cu yếu hơn Fe nên không khử được ion Fe²⁺ trong dung dịch FeSO₄; phản ứng chỉ xảy ra theo một chiều từ chất khử mạnh hơn sang chất oxi hoá mạnh hơn.',
          ],
          '',
        ];
      default:
        return [
          'Sau 10 phút ngâm dây Cu vào hai ống dung dịch 0,05 M, ống có dây Cu phủ lớp Ag trắng xám (15,17 mg theo mô hình) và dung dịch chuyển sang màu xanh lam nhạt của Cu(NO₃)₂ là AgNO₃; ống có dây Cu giữ màu đỏ và dung dịch vẫn không màu là ZnSO₄.',
          [
            'Trong dãy hoạt động Zn > Cu > Ag, Cu khử được ion Ag⁺ ra khỏi dung dịch AgNO₃ theo tỉ lệ 1 Cu : 2 AgNO₃ nhưng không khử được ion Zn²⁺ trong ZnSO₄.',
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
    if (b === 'ngam') {
      lab.setup('ngam', { step: i });
    } else if (b === 'an') {
      lab.setup('an', { step: i, seed: D.seed });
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
    if (i === 2) {
      D.seed = (D.seed || seedPhien()) + 1;
    }
    setBench(i, true);
    showEq(steps[i].bench);
    syncRead();
    syncInsets();
    shell.save();
    shell.refresh();
    shell.rerenderPanel();
    toast('Đã đặt lại màn về trạng thái ban đầu.');
  }

  function renderCard(i, host) {
    const s = steps[i];
    const isExam = i === 2;
    const done = !!D.done[i];
    const open = isExam ? luotDatSatHach() : (done || D.reveal[i]);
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
        const r = latest(1, (x) => !x.solo && x.kimLoai === 'Fe' && x.muoi === 'CuSO4') || latest(1);
        if (!r) return;
        S.replaying = true;
        S.inReplayRun = true;
        const lv = r.level || {
          ...(r.muoi === 'FeSO4' ? { choFeSO4: true } : { choCuSO4: true }),
          tg: r.tg ?? TG_MAC_DINH,
          ...(r.kimLoai === 'Cu' ? { thaCu: true } : { thaFe: true }),
        };
        lab.replay('ngam', lv);
        showEq('ngam');
        syncRead();
        syncInsets();
        S.at.ngam = -1;
        S.replaying = false;
      },
      compareRows(list) {
        return list.slice(-2);
      },
      knob: {
        rows: () => Object.entries(D.rows).flatMap(([step, list]) => list.map((r) => ({ ...r, step: Number(step), id: step + '/' + r.key }))),
        same: (r) => r.step === S.step && (r.runKey || r.key) === lab.benches[steps[S.step].bench]?.run?.row?.key,
      },
      cols: {
        capTg: ['Cặp · thời gian', (r) => r.capTg],
        ongExp: ['Ống thí nghiệm', (r) => r.ongExp],
        ongRef: ['Ống đối chứng', (r) => r.ongRef],
        klBam: ['Kim loại bám (mg)', (r) => r.klBam],
        ong: ['Ống', (r) => r.ong],
        hienTuong: ['Hiện tượng sau 10 phút', (r) => r.hienTuong],
        nhan: ['Nhãn đã chọn', (r) => r.nhan || '—'],
        ketQua: ['Kết quả', (r) => r.ketQua || '—'],
      },
      nextAction(i) {
        if (i === 0) return { label: 'Quan sát bàn 1 · Ngâm kim loại', act: () => pick('ngam') };
        if (i === 1) {
          const B = lab.benches.ngam;
          const P = lab.proc('ngam');
          if (P && P.rinse && P.rinse.next && !D.done[1]) {
            return { label: 'Làm lại cho lượt tiếp theo', act: () => lab.rinse('ngam') };
          }
          if (B && P && !P.busy && !P.run && !B.st.daChoMuoi && !D.done[1]) {
            const { feCuMocs, cuFeLuot } = demLuotNgam();
            if (feCuMocs.size >= SO_MOC_FE_CU_CAN && cuFeLuot < SO_LUOT_CU_FE_CAN) {
              const sFeSO4 = P.steps.find((s) => s.id === 'choFeSO4');
              if (sFeSO4 && sFeSO4.can) {
                return { label: sFeSO4.label, act: () => lab.act('ngam', 'choFeSO4') };
              }
            }
          }
          return null;
        }
        if (i === 2) {
          const B = lab.benches.an;
          const P = lab.proc('an');
          if (B && B.data && B.data.khoa && !P?.busy) {
            return { label: 'Làm lại để thử đề mới', act: () => lab.rinse('an') };
          }
          if (P && !P.busy && !(P.run && !P.run.done)) {
            const ch = P.steps.find((s) => !s.done && s.can && s.options);
            if (ch) return { label: ch.label, opts: { bid: 'an', s: ch }, hint: '', act: () => {} };
          }
          return null;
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
      return i !== 2 || !!D.done[1];
    },
    renderCard,
    renderPanel,
    isDone(i) {
      return !!D.done[i];
    },
  };
}
