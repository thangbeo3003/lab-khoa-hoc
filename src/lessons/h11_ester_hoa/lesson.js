/* Bài CHEM11-47 · Phản ứng ester hoá: điều chế ethyl acetate (Hoá 11 · Chương 6 · Bài 24 · tr. 150).
   Nối 3 bước của giáo án với bộ máy bàn 2D/3D dùng chung, đồ thị RunGraph và khung MIX 5 vùng. */

import { h } from '../../shell/shell.js';
import { RunGraph } from '../../shell/graph.js';
import { procList, bindSafeArea, vcard, benchCard, tuckHandles, zoomBox } from '../../shell/labui.js';
import { createLab } from '../../kit/labset.js';
import {
  meta, steps, MIX, lab as DECL,
  OFF_BUOC_2, OFF_BUOC_3,
  V_ETOH_B2, V_ETOH_B3, T_B2, T_B3, SO_GIOT_XT, V_NACL,
  MAU, HIEN_THI, EQ_ESTER,
  fmt, cauHoiSatHach, duongCong, duHaiCap, mucTieu, seedMoi, seedPhien,
} from './giao_an.js';

export { meta, steps, MIX };

const flat = new URLSearchParams(location.search).get('mode') === '2d';
const { createLab2d } = flat ? await import('../../flat/labset2d.js') : {};

const BENCH = Object.fromEntries(DECL.benches.map((b) => [b.id, b]));
const TOUR = DECL.benches.map((b) => b.id);
const COLS_B2 = ['Tỉ lệ · thời gian', 'Có H₂SO₄ đặc (H %)', 'Không xúc tác (H %)', 'Lớp ester (mL)'];
const COLS_B3 = ['Tỉ lệ · thời gian (60 °C)', 'Hiệu suất (%)', 'Lớp ester (mL)', 'Mục tiêu'];

function bangKetQua(list, stepIdx) {
  if (!list.length) {
    return h('p', { class: 'lk-msg', text: 'Chưa có lượt chạy nào hoàn thành. Làm từng việc trên bàn để ghi nhận.' });
  }
  const cols = stepIdx === 2 ? COLS_B3 : COLS_B2;
  const keys = stepIdx === 2
    ? ['tiLeTgSat', 'hSat', 'lopSat', 'mucTieu']
    : ['tiLeTg', 'hXt', 'hKxt', 'lopEster'];
  return h(
    'table',
    { class: 'lk-table' },
    h('thead', {}, h('tr', {}, cols.map((c) => h('th', { text: c })))),
    h('tbody', {}, list.map((r) => h('tr', {}, keys.map((k) => h('td', { text: r[k] || '—' }))))),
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
  if (!D.seed) {
    D.seed = seedPhien();
    shell.save();
  }
  D.examLast = D.examLast || null;

  const capNhatCauHoiSatHach = () => {
    steps[2].q = cauHoiSatHach(mucTieu(D.seed));
  };
  capNhatCauHoiSatHach();

  const S = {
    step: 0,
    picks: new Set(D.picks),
    tour: null,
    tags: true,
    at: {},
    thumbs: {},
    ui: null,
    tabGraph: null,
    tabChartNote: null,
    acc: 0,
    moved: false,
    replaying: false,
    inReplayRun: false,
    examOpen: !!(D.done[2] && D.examLast),
  };

  const rows = (i) => D.rows[i] || (D.rows[i] = []);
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
  function showEq(id) {
    const b = id && BENCH[id];
    eqCard.hidden = !b;
    if (eqCard.hidden) return;
    const eqText = steps[S.step]?.eq || b.eq || EQ_ESTER;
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

  function ghiDong(stepIdx, row) {
    if (!row) return;
    row.at = Date.now();
    const list = rows(stepIdx);
    const idx = list.findIndex((r) => r.key === row.key);
    if (idx >= 0) list[idx] = row;
    else list.push(row);
    if (list.length > HIEN_THI.toiDaDongBang) list.shift();
    shell.save();
    syncTable();
    syncGraphs();
  }

  lab.on('pick', pick);
  lab.on('say', (t) => toast(t, HIEN_THI.toastSayGiay));
  lab.on('mark', (_bid, m) => { if (m.say) toast(m.say, HIEN_THI.toastMarkGiay); });

  lab.on('act', (bid, sid) => {
    if (S.replaying || S.inReplayRun || bid !== 'ester') return;
    const B = lab.benches.ester;
    if (sid === 'themNaCl2' && S.step === 1) {
      const row = B.data && B.data.row;
      if (row) {
        ghiDong(1, row);
        check();
        shell.refresh();
        toast(`Xong lượt ${row.tiLeTg}: ống có H₂SO₄ đặc đạt H = ${row.hXt} (lớp CH₃COOC₂H₅ ${row.lopEster}), đối chứng không xúc tác ${row.hKxt} (chưa tách lớp).`);
      }
    } else if (sid === 'themNaCl3' && S.step === 2) {
      const row = B.data && B.data.row;
      if (row) {
        ghiDong(2, row);
        if (row.dat) {
          D.done[2] = true;
          D.examLast = {
            mt: { id: row.mtId, lo: row.mtLo, hi: row.mtHi },
            tl: row.tiLe,
            tg: row.tg,
            h: row.hSo,
            vLop: row.vLopSo,
          };
          S.examOpen = true;
          shell.save();
          shell.refresh();
          toast(`ĐẠT: ở ${T_B3} °C, tỉ lệ ${row.tiLe} : 1 đun ${row.tg} phút đạt hiệu suất ${row.hSat} (mục tiêu ${row.mtLo}–${row.mtHi} %, lớp ester ${row.lopSat}).`);
        } else {
          shell.refresh();
          toast(`Hiệu suất đạt ${row.hSat}, chưa nằm trong khoảng mục tiêu ${row.mtLo}–${row.mtHi} %. Bấm Làm lại để thử mục tiêu mới.`);
        }
      }
    }
  });

  /* Làm lại không bao giờ tự chuyển phần (CD11b); ở bước 3 mọi lần Làm lại đều đổi seed sang mục tiêu mới (CH4) */
  lab.on('rinse', (bid) => {
    if (S.replaying || bid !== 'ester') return;
    S.inReplayRun = false;
    const B = lab.benches.ester;
    if (S.step === 2) {
      D.seed = seedMoi(D.seed || seedPhien());
      S.examOpen = false;
      D.reveal[2] = false;
      B.opts.seed = D.seed;
      if (B.data) B.data.seed = D.seed;
      capNhatCauHoiSatHach();
      shell.save();
    }
    showEq('ester');
    syncInsets();
    syncGraphs();
    shell.refresh();
    shell.rerenderPanel();
  });

  lab.on('change', (bid) => {
    if (shown === bid) showEq(bid);
    if (S.ui && S.ui.bench === bid) syncProc();
    syncGraphs();
  });

  const DONE = [
    () => S.moved || S.picks.size > 0,
    () => duHaiCap(rows(1)),
    () => !!D.done[2],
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
    if (cam0 && resetBtn.hidden && stage.camera.position.distanceTo(cam0) > HIEN_THI.lechCam) {
      resetBtn.hidden = false;
      if (S.step === 0) {
        S.moved = true;
        check();
      }
    }
    S.acc += dt;
    if (S.acc >= HIEN_THI.tickReadS) {
      S.acc = 0;
      syncRead();
    }
  }

  function capNhatDoThi(graph, noteEl) {
    if (!graph) return;
    const B = lab.benches.ester;
    const sat = S.step === 2;
    const kq = B && B.data && B.data.ketQua;
    const series = [];

    if (sat) {
      const mt = mucTieu(D.seed);
      graph.o.yMax = HIEN_THI.yMaxDoThi;
      graph.o.ref = (mt.lo + mt.hi) / 2;
      graph.o.refLabel = `mục tiêu ${mt.lo}–${mt.hi} %`;
      if (kq && kq.phut > 0) {
        series.push({
          points: duongCong(kq.tiLe, true, kq.phut, T_B3, V_ETOH_B3),
          color: MAU.duongXt,
          label: `Thí nghiệm · ${kq.tiLe} : 1 (${T_B3} °C)`,
          live: !!B.run,
        });
      }
      rows(2).forEach((r) => {
        if (kq && r.tiLe === kq.tiLe && r.tg === kq.tg) return;
        series.push({
          points: duongCong(r.tiLe, true, r.tg, T_B3, V_ETOH_B3),
          color: MAU.duongCu,
          thin: true,
        });
      });
      if (noteEl) {
        noteEl.textContent = `Nhiệt độ ${T_B3} °C · ${fmt(V_ETOH_B3, 1)} mL C₂H₅OH · mục tiêu ${mt.lo}–${mt.hi} %. Rê chuột trên đường cong để đọc hiệu suất theo thời gian.`;
      }
    } else {
      const refRow = latest(1);
      const tlNow = kq ? kq.tiLe : refRow ? refRow.tiLe : null;
      const tNow = kq ? kq.phut : refRow ? refRow.tg : 0;
      const hCb = kq ? kq.exp.hCb : refRow ? refRow.hCbSo : null;
      graph.o.yMax = HIEN_THI.yMaxDoThi;
      graph.o.ref = hCb != null ? hCb : null;
      graph.o.refLabel = hCb != null ? `cân bằng ${fmt(hCb, 1)} %` : '';

      if (tlNow != null && tNow > 0) {
        series.push({
          points: duongCong(tlNow, true, tNow, T_B2, V_ETOH_B2),
          color: MAU.duongXt,
          label: `Có H₂SO₄ đặc · ${tlNow} : 1`,
          live: !!(B && B.run),
        });
        series.push({
          points: duongCong(tlNow, false, tNow, T_B2, V_ETOH_B2),
          color: MAU.duongKxt,
          label: 'Không xúc tác',
          live: !!(B && B.run),
        });
      }
      rows(1).forEach((r) => {
        if (tlNow != null && r.tiLe === tlNow && r.tg === (kq ? kq.tg : refRow?.tg)) return;
        series.push({
          points: duongCong(r.tiLe, true, r.tg, T_B2, V_ETOH_B2),
          color: MAU.duongCu,
          thin: true,
        });
      });
      if (noteEl) {
        noteEl.textContent = `Nhiệt độ ${T_B2} °C · ${fmt(V_ETOH_B2, 1)} mL C₂H₅OH. Rê chuột trên đồ thị để đọc hiệu suất H (%) tại mọi thời điểm; đường nét mảnh là các lượt đã chạy trước đó.`;
      }
    }
    graph.set(series);
  }

  function syncGraphs() {
    if (S.ui && S.ui.graph) capNhatDoThi(S.ui.graph, null);
    if (S.tabGraph) capNhatDoThi(S.tabGraph, S.tabChartNote);
  }

  function readout(i) {
    const b = steps[i].bench;
    if (i === 0) {
      return {
        label: 'Phòng thí nghiệm hôm nay có',
        big: '1',
        unit: 'bàn thí nghiệm',
        cells: [
          ['Mỗi lượt B2', '2 ống so sánh'],
          ['Cách đun', `cách thuỷ ${T_B2} °C`],
          ['Đã xem', `${TOUR.filter((id) => S.picks.has(id)).length}/${TOUR.length}`],
        ],
      };
    }
    return BENCH[b].chem.read(lab.benches[b]);
  }

  function syncRead() {
    const ui = S.ui;
    if (ui) {
      const r = readout(S.step);
      ui.label.textContent = r.label;
      ui.big.textContent = r.big;
      ui.unit.textContent = r.unit;
      r.cells.forEach((c, n) => ui.cells[n].set(c[0], c[1]));
    }
    syncGraphs();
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
    if (ui && ui.table) ui.table.replaceChildren(bangKetQua(rows(S.step), S.step));
  }

  function renderPanel(i, host) {
    const b = steps[i].bench;
    const real = !!b;
    const cells = [0, 1, 2].map(() => vcard());
    const label = h('span');
    const big = h('b');
    const unit = h('em');
    const proc = real && h('div', { class: 'hg-compact' });
    const table = real && h('div');
    const gHost = real && h('div');

    put(
      host,
      ph('Bảng điều khiển', real ? 'Tay làm trên bàn, hoặc bấm nút cùng số' : 'Chạm vào bàn để tới gần'),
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
      real && [
        h('h3', { class: 'lk-sub', text: 'Việc của bàn này' }),
        proc,
        h('div', { class: 'lk-box' }, h('h3', { text: 'Đồ thị hiệu suất theo thời gian' }), gHost),
        h('div', { class: 'lk-box' }, h('h3', { text: 'Bảng kết quả' }), table),
      ],
    );

    const graph = real ? new RunGraph(gHost, {
      yMax: HIEN_THI.yMaxDoThi,
      yUnit: '%',
      xUnit: 'phút',
      yTitle: 'H (%)',
    }) : null;

    S.ui = { label, big, unit, cells, bench: real ? b : null, proc, table, graph };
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

  /* Câu Kết luận chép đúng từng chữ từ thiet_ke_bai/CHEM11-47.md mục 8 (S22) */
  function conclusion(i) {
    switch (i) {
      case 0:
        return [
          'Bàn thí nghiệm gồm giá ống nghiệm, ba lọ CH₃COOH, H₂SO₄ đặc, NaCl bão hoà trên kệ, cốc nước cách thuỷ, đồng hồ và cụm rửa.',
          [
            'Bước 2 so song song hai ống chỉ khác xúc tác H₂SO₄ đặc, đồng thời thay đổi tỉ lệ CH₃COOH : C₂H₅OH và thời gian cách thuỷ ở 70 °C.',
            'Sau khi ngâm cách thuỷ, nhỏ thêm 3 mL NaCl bão hoà để tách rõ lớp CH₃COOC₂H₅ nổi lên trên.',
          ],
          '',
        ];
      case 1:
        return [
          'Ở 70 °C với 2,0 mL C₂H₅OH, trong lúc đun hỗn hợp giữ một lớp đồng nhất; sau khi thêm 3,0 mL NaCl bão hoà, ống đối chứng không xúc tác hầu như chưa tạo ester sau 15 phút (H ≤ 5,1 %, không tách lớp), trong khi ống có 10 giọt H₂SO₄ đặc tách rõ lớp CH₃COOC₂H₅ nổi lên trên (ngoài thực tế có mùi thơm đặc trưng) và đường hiệu suất tăng nhanh rồi tiến tới giới hạn cân bằng: tỉ lệ 1 : 1 đạt 46,1 · 60,6 · 65,2 % sau 5 · 10 · 15 phút (trần 67,3 %, lớp ester 1,93 mL ở 15 phút); tăng CH₃COOH lên 2 : 1 và 3 : 1 nâng hiệu suất sau 15 phút lên 82,2 % (trần 84,9 %, lớp ester 2,50 mL) và 87,7 % (trần 90,5 %, lớp ester 2,68 mL).',
          [
            'H₂SO₄ đặc làm chất xúc tác giúp phản ứng tiến tới gần cân bằng nhanh hơn gấp nhiều lần, còn trong thực tế lượng lớn H₂SO₄ đặc cũng hút bớt nước.',
            'Vì phản ứng thuận nghịch nên tỉ lệ 1 : 1 không vượt quá 67,3 %; muốn nâng hiệu suất phải lấy dư một chất đầu (như tăng tỉ lệ CH₃COOH : C₂H₅OH) để cân bằng chuyển dịch theo chiều thuận.',
          ],
          '',
        ];
      default: {
        const e = D.examLast;
        if (!e) return ['', [], ''];
        return [
          `Ở 60 °C với 1,5 mL C₂H₅OH và 10 giọt H₂SO₄ đặc, cấu hình đạt mục tiêu ${e.mt.lo}–${e.mt.hi} % là tỉ lệ CH₃COOH : C₂H₅OH = ${e.tl} : 1 đun cách thuỷ ${e.tg} phút (hiệu suất ${fmt(e.h, 1)} %, sau khi thêm NaCl bão hoà tách lớp CH₃COOC₂H₅ dày ${fmt(e.vLop, 2)} mL).`,
          [
            'Tỉ lệ 1 : 1 có giới hạn cân bằng 67,3 % (ở 60 °C sau 24 phút mới đạt 63,1 %); trong các mốc thời gian trên bàn, muốn vượt 67,3 % (và đạt các mục tiêu từ 66 % trở lên) phải dùng dư CH₃COOH để đẩy cân bằng sang chiều tạo ester.',
            'Hạ nhiệt độ từ 70 °C xuống 60 °C làm tốc độ giảm một nửa nên cần thời gian cách thuỷ đủ dài để hiệu suất tiến gần giới hạn cân bằng.',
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
    if (i === 2) {
      capNhatCauHoiSatHach();
      OFF_BUOC_3.forEach((sid) => lab.enable('ester', sid, false));
      OFF_BUOC_2.forEach((sid) => lab.enable('ester', sid, true));
      lab.setup('ester', { step: 2, seed: D.seed });
    } else {
      OFF_BUOC_2.forEach((sid) => lab.enable('ester', sid, false));
      OFF_BUOC_3.forEach((sid) => lab.enable('ester', sid, true));
      lab.setup('ester', { step: 1 });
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
      D.examLast = null;
      S.examOpen = false;
      D.seed = seedMoi(D.seed || seedPhien());
      capNhatCauHoiSatHach();
    }
    setBench(i, true);
    showEq(steps[i].bench);
    syncInsets();
    syncGraphs();
    shell.save();
    shell.refresh();
    shell.rerenderPanel();
    toast('Đã đặt lại màn về trạng thái ban đầu.');
  }

  function renderCard(i, host) {
    if (i === 2) capNhatCauHoiSatHach();
    const s = steps[i];
    const isExam = i === 2;
    const done = !!D.done[i];
    const open = isExam ? (S.examOpen && !!D.examLast) : (done || D.reveal[i]);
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
        h('p', { text: flat && i === 0 ? 'Chạm vào ô bàn thí nghiệm để xem dụng cụ trên bàn.' : s.todo }),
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
        toastT = 0;
        toastEl.hidden = true;
        S.replaying = true;
        S.inReplayRun = true;
        setBench(1, true);
        lab.replay('ester', r.level || { tiLe: r.tiLe, tg: r.tg });
        showEq('ester');
        syncInsets();
        syncGraphs();
        S.at.ester = -1;
        S.replaying = false;
      },
      chart(host) {
        const gHost = h('div');
        const note = h('p', { class: 'sb-note' });
        host.replaceChildren(
          h('div', { class: 'lk-box' }, h('h3', { text: 'Đồ thị hiệu suất ester hoá theo thời gian' }), gHost, note),
        );
        S.tabGraph = new RunGraph(gHost, {
          yMax: HIEN_THI.yMaxDoThi,
          yUnit: '%',
          xUnit: 'phút',
          yTitle: 'H (%)',
        });
        S.tabChartNote = note;
        syncGraphs();
      },
      compareRows(list) {
        if (list.length <= 2) return list;
        const a = list.find((x, i) => list.some((y, j) => j > i && x.tg === y.tg && x.tiLe !== y.tiLe));
        if (a) {
          const b = list.find((y) => y !== a && y.tg === a.tg && y.tiLe !== a.tiLe);
          if (b) return [a, b];
        }
        return list.slice(-2);
      },
      knob: {
        rows: () => Object.entries(D.rows).flatMap(([step, list]) => list.map((r) => ({ ...r, step: Number(step), id: step + '/' + r.key }))),
        same: (r) => r.step === S.step && r.key === lab.benches.ester?.data?.row?.key,
      },
      cols: {
        tiLeTg: ['Tỉ lệ · thời gian', (r) => r.tiLeTg],
        hXt: ['Có H₂SO₄ đặc (H %)', (r) => r.hXt],
        hKxt: ['Không xúc tác (H %)', (r) => r.hKxt],
        lopEster: ['Lớp ester (mL)', (r) => r.lopEster],
        tiLeTgSat: ['Tỉ lệ · thời gian (60 °C)', (r) => r.tiLeTgSat],
        hSat: ['Hiệu suất (%)', (r) => r.hSat],
        lopSat: ['Lớp ester (mL)', (r) => r.lopSat],
        mucTieu: ['Mục tiêu', (r) => r.mucTieu],
      },
      nextAction(i) {
        if (i === 0) return { label: 'Quan sát bàn 1 · Phản ứng ester hoá', act: () => pick('ester') };
        const B = lab.benches.ester;
        const P = lab.proc('ester');
        if (!B || !P || P.busy) return null;
        if (i === 1 && B.st.themNaCl2 && !D.done[1]) {
          return { label: 'Làm lại · chạy lượt tiếp', act: () => lab.rinse('ester') };
        }
        if (i === 2 && B.st.themNaCl3 && !D.done[2]) {
          return { label: 'Làm lại · mục tiêu mới', act: () => lab.rinse('ester') };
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
      syncGraphs();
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
