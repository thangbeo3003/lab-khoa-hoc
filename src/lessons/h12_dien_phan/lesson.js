// Bài CHEM12-02 · Điện phân dung dịch CuSO₄ / NaCl (định luật Faraday).
// Nối 5 bước của giao_an.js với phòng thí nghiệm 2D/3D dùng chung, đồ thị RunGraph và khung lộ trình MIX.

import { h, fmt } from '../../shell/shell.js';
import { RunGraph } from '../../shell/graph.js';
import { procList, bindSafeArea, vcard, benchCard, tuckHandles, zoomBox } from '../../shell/labui.js';
import { createLab } from '../../kit/labset.js';
import {
  meta, steps, MIX, lab as DECL,
  WINDOW_CU, DONG_FARADAY_BAT_BUOC, DO_THI_FARADAY, HIEN_THI,
  dienPhanCuSO4, mucTieuMa, nextSeed, seedPhien,
  dongFaraday, dongDienCuc, dongMa, eqCuaBan,
} from './giao_an.js';

export { meta, steps, MIX };

const flat = new URLSearchParams(location.search).get('mode') === '2d';
const { createLab2d } = flat ? await import('../../flat/labset2d.js') : {};

const BENCH = Object.fromEntries(DECL.benches.map((b) => [b.id, b]));
const TOUR = DECL.benches.map((b) => b.id);

const COT_KEYS = {
  1: ['dongTg', 'dmCu', 'vO2', 'cCuCon'],
  2: ['loaiAnode', 'htAnode', 'dmAnode', 'cCuSau'],
  3: ['cheDo', 'mauChiThi', 'botHaiCuc', 'vKhi'],
  4: ['cachMac', 'dmFe', 'mucTieu', 'ketQua'],
};

const MAU_DUONG_DO_THI = {
  0.5: '#087b91',
  1: '#c2410c',
  2: '#6254f4',
  3: '#14624f',
};

function bangKetQua(list, cols, stepIdx) {
  if (!list.length) {
    return h('p', { class: 'lk-msg', text: 'Chưa có lượt nào hoàn tất. Làm đủ các việc trên bàn để ghi vào bảng.' });
  }
  const keys = COT_KEYS[stepIdx] || [];
  return h(
    'table',
    { class: 'lk-table' },
    h('thead', {}, h('tr', {}, cols.map((c) => h('th', { text: c })))),
    h('tbody', {}, list.map((r) => h('tr', {}, keys.map((k) => h('td', { text: r[k] || '—' }))))),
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
  D.examOk = !!D.examOk;
  if (!Number.isInteger(D.seed) || D.seed < 1) {
    D.seed = seedPhien();
    shell.save();
  }
  if (lab.benches.ma) {
    lab.benches.ma.opts.seed = D.seed;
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
    mixGraph: null,
    acc: 0,
    moved: false,
    replaying: false,
  };

  const rows = (i) => D.rows[i] || (D.rows[i] = []);
  const tienHanhXong = () => !!(D.done[1] && D.done[2] && D.done[3]);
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
  const resetBtn = h('button', { class: 'lk-btn lk-reset', type: 'button', hidden: true, onclick: () => stage.resetView() }, '⟲ Về góc chuẩn');
  shell.els.stage.append(eqCard, toastEl, resetBtn);

  let cam0 = null;
  let toastT = 0;
  stage.setMoveHandler((moved) => {
    cam0 = moved ? stage.camera.position.clone() : null;
    resetBtn.hidden = true;
  });
  stage.onFrame((dt) => {
    lab.update(dt);
    tick(dt);
  });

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
    eqCard.hidden = !b;
    if (!b) return;
    const B = lab.benches[id];
    const anEq = id === 'ma' && !(D.examOk || (B && B.data && B.data.examOk));
    const eqText = eqCuaBan(id, B);
    const cond = typeof b.cond === 'function' ? b.cond(B) : b.cond;
    eqCard.replaceChildren(
      ...[
        h('small', {}, h('i', { style: `background:${b.color}` }), b.name),
        !anEq && eqText && h('b', { text: eqText }),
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

  function ghiDongBang(stepIdx, row) {
    if (S.replaying || !row) return;
    row.at = Date.now();
    const list = rows(stepIdx);
    const idx = list.findIndex((r) => r.key === row.key);
    if (idx >= 0) list[idx] = row;
    else list.push(row);
    if (list.length > HIEN_THI.toiDaDongBang) list.shift();
    shell.save();
    syncTable();
    syncGraph();
    check();
    shell.refresh();
  }

  lab.on('pick', pick);
  lab.on('say', (t) => toast(t, HIEN_THI.toastSayGiay));
  lab.on('mark', (_bid, m) => { if (m.say) toast(m.say, HIEN_THI.toastGiay); });

  // Làm lại không bao giờ tự chuyển phần (CD11b, mục 5c)
  lab.on('rinse', (bid) => {
    if (S.replaying) return;
    if (bid === 'ma') {
      const B = lab.benches.ma;
      D.seed = nextSeed(D.seed);
      D.examOk = false;
      D.reveal[4] = false;
      B.opts.seed = D.seed;
      if (B.data) {
        B.data.seed = D.seed;
        B.data.khoa = false;
        B.data.examOk = false;
        B.data.examSai = false;
      }
      showEq('ma');
      syncInsets();
      shell.save();
      syncTable();
      shell.refresh();
    }
  });

  // Bàn nacl không có bước cân sau nên ghi dòng ngay khi chạy hết 300 s
  lab.on('done', (bid, row) => {
    if (S.replaying) return;
    if (bid === 'nacl' && S.step === 3 && row) {
      ghiDongBang(3, row);
      toast(
        row.mang
          ? 'Xong: có màng ngăn giữ OH⁻ ở ngăn cathode (−) làm hồng đậm riêng ngăn (−), cả hai cực đều sủi bọt khí rõ.'
          : 'Xong: không màng ngăn nên màu hồng nhạt lan cả bình và Cl₂ gặp NaOH tạo nước Javel khiến bọt ở anode rất thưa.',
      );
    }
  });

  // Ba bàn có bước cân lại điện cực sau điện phân: ghi dòng kết quả ngay khi cân xong
  lab.on('act', (bid, sid) => {
    if (S.replaying) return;
    if (bid === 'faraday' && sid === 'canSau' && S.step === 1) {
      const B = lab.benches.faraday;
      const row = dongFaraday(B);
      ghiDongBang(1, row);
      toast(`Đã cân cathode: khối lượng Cu bám đạt ${row.dmCu} mg (khí O₂ tính ${row.vO2} mL).`);
    } else if (bid === 'diencuc' && (sid === 'canSauC' || sid === 'canSauCu') && S.step === 2) {
      const B = lab.benches.diencuc;
      const row = dongDienCuc(B);
      ghiDongBang(2, row);
      toast(
        row.anode === 'Cu'
          ? `Đã cân lá Cu anode (+): lá Cu tan ${row.dmAnode} mg, không sủi bọt khí và [Cu²⁺] giữ nguyên ${row.cCuSau} M.`
          : `Đã cân thanh C anode (+): khối lượng giữ nguyên (${row.dmAnode} mg), sủi bọt O₂ và [Cu²⁺] giảm còn ${row.cCuSau} M.`,
      );
    } else if (bid === 'ma' && sid === 'canSau' && S.step === 4) {
      const B = lab.benches.ma;
      const row = dongMa(B);
      if (row.dat) {
        D.examOk = true;
        D.maDatRow = row;
      }
      ghiDongBang(4, row);
      showEq('ma');
      syncInsets();
    }
  });

  lab.on('change', (bid) => {
    if (S.replaying) return;
    if (shown === bid) showEq(bid);
    if (S.ui && S.ui.bench === bid) syncProc();
    if (bid === 'faraday') syncGraph();
  });

  const DONE = [
    () => S.moved || S.picks.size > 0,
    () => DONG_FARADAY_BAT_BUOC.every((d) => rows(1).some((r) => Math.abs(r.dong - d) < 1e-6)),
    () => rows(2).some((r) => r.anode === 'C') && rows(2).some((r) => r.anode === 'Cu'),
    () => rows(3).some((r) => r.mang === true) && rows(3).some((r) => r.mang === false),
    () => !!D.examOk || !!D.done[4],
  ];

  function check() {
    const i = S.step;
    if (S.replaying || D.done[i] || !DONE[i]()) return;
    D.done[i] = true;
    if (i === 4) {
      showEq('ma');
      syncInsets();
    }
    shell.save();
    shell.refresh();
  }

  function seriesFaraday() {
    const B = lab.benches.faraday;
    const daLuu = rows(1).slice().sort((a, c) => a.dong - c.dong);
    const dangChay = !!(B && B.run && !B.run.done);
    const dongChay = B ? (B.level.dong || 1.0) : 1.0;
    const list = [];

    daLuu.forEach((r) => {
      if (dangChay && Math.abs(r.dong - dongChay) < 1e-6) return;
      list.push({
        points: [[0, 0], [WINDOW_CU, r.mCuMg]],
        color: MAU_DUONG_DO_THI[r.dong] || '#2563eb',
        label: `I = ${fmt(r.dong, 1)} A`,
        live: false,
      });
    });

    if (B && (dangChay || (B.data && B.data.daChay && !daLuu.some((r) => Math.abs(r.dong - dongChay) < 1e-6)))) {
      const t = dangChay ? Math.min(B.run.t, WINDOW_CU) : (B.data.tChay || WINDOW_CU);
      if (t > 0.5) {
        const kq = dienPhanCuSO4(dongChay, t, 'C');
        list.push({
          points: [[0, 0], [t, kq.mCuMg]],
          color: MAU_DUONG_DO_THI[dongChay] || '#c2410c',
          label: `I = ${fmt(dongChay, 1)} A`,
          live: dangChay,
        });
      }
    }
    return list;
  }

  function syncGraph() {
    const g1 = S.ui && S.ui.graph;
    const g2 = S.mixGraph;
    if (!g1 && !g2) return;
    const s = seriesFaraday();
    if (g1) g1.set(s);
    if (g2) g2.set(s);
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
      if (S.step === 1) syncGraph();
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
          ['Tiến hành', '3 khía cạnh điện phân'],
          ['Vận dụng', 'Mạ đồng lên lá Fe'],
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
    const real = !!b;
    const hasGraph = b === 'faraday';
    const gHost = hasGraph && h('div');
    const cells = [0, 1, 2].map(() => vcard());
    const label = h('span');
    const big = h('b');
    const unit = h('em');
    const proc = real && h('div', { class: 'hg-compact' });
    const table = real && h('div');
    put(
      host,
      ph('Bảng điều khiển', real ? 'Tay làm trên bàn, hoặc bấm nút cùng số' : 'Chạm một bàn để tới gần'),
      h('div', { class: 'lk-read' }, label, h('div', {}, big, unit)),
      h('div', { class: 'lk-vcards' }, cells.map((c) => c.el)),
      i === 0 && h(
        'ul',
        { class: 'lk-blist' },
        TOUR.map((id) => benchCard({
          name: BENCH[id].name,
          color: BENCH[id].color,
          done: S.picks.has(id),
          on: S.tour === id,
          thumb: S.thumbs[id],
          onPick: () => pick(id),
          text: typeof BENCH[id].cond === 'function' ? BENCH[id].cond(lab.benches[id]) : BENCH[id].cond,
        })),
      ),
      real && [
        h('h3', { class: 'lk-sub', text: 'Việc của bàn này' }),
        proc,
        hasGraph && h('div', { class: 'lk-box' }, h('h3', { text: 'Đồ thị m(Cu) theo thời gian t' }), gHost),
        h('div', { class: 'lk-box' }, h('h3', { text: 'Bảng kết quả' }), table),
      ],
    );
    S.ui = {
      label,
      big,
      unit,
      cells,
      bench: real ? b : null,
      proc,
      table,
      graph: hasGraph ? new RunGraph(gHost, { ...DO_THI_FARADAY }) : null,
    };
    syncRead();
    syncProc();
    syncTable();
    syncGraph();
  }

  // Câu Kết luận chép đúng nguyên văn từ thiet_ke_bai/CHEM12-02.md mục 8 (KT9, S22)
  function conclusion(i) {
    switch (i) {
      case 0:
        return [
          'Phòng có 4 bàn mạch điện hoá một chiều: 3 bàn khảo sát ba khía cạnh độc lập của điện phân dung dịch (định luật Faraday với CuSO₄, đối chiếu anode trơ C với anode tan Cu, đối chiếu điện phân NaCl có và không có màng ngăn), và 1 bàn Sát hạch mạ đồng lên lá Fe.',
          [
            'Mỗi bàn đều có đối chứng chỉ khác đúng một yếu tố để tách riêng vai trò của dòng điện, bản chất điện cực và màng ngăn.',
          ],
          '',
        ];
      case 1:
        return [
          'Khi điện phân 100 mL CuSO₄ 0,20 M với hai điện cực trơ C, Cu²⁺ bị khử ở C · cathode (−) thành lớp Cu đỏ nên dung dịch mất dần Cu²⁺ và nhạt màu; ở C · anode (+) H₂O bị oxi hoá, sủi bọt O₂ và tạo H⁺ (dung dịch thành acid); theo định luật Faraday m = M·I·t/(z·F) (coi hiệu suất dòng 100 %), khối lượng Cu bám tăng tuyến tính theo thời gian t và tỉ lệ thuận với cường độ dòng điện I (sau 600 s: 98,8 mg ở 0,5 A; 197,6 mg và 38,5 mL O₂ tính ở 1,0 A; 395,2 mg và 77,1 mL O₂ tính ở 2,0 A; 592,7 mg ở 3,0 A).',
          [
            'Tại cathode (−), ion Cu²⁺ dễ nhận electron hơn H₂O nên Cu²⁺ bị khử trước (Cu²⁺ + 2e → Cu); tại anode (+), ion SO₄²⁻ không bị oxi hoá trong nước nên H₂O nhường electron sinh O₂ và H⁺ (2H₂O → O₂↑ + 4H⁺ + 4e).',
            'Đường đồ thị m(Cu)–t đi thẳng qua gốc toạ độ cho thấy ở dòng I không đổi thì lượng chất điện phân tỉ lệ thuận với thời gian t, và gấp đôi I thì độ dốc cùng lượng sản phẩm trong cùng thời gian tăng đúng gấp đôi.',
          ],
          '',
        ];
      case 2:
        return [
          'Cùng điện phân 100 mL CuSO₄ 0,20 M ở 2,0 A trong 600 s, cả hai lượt đều phủ +395,2 mg Cu đỏ lên C · cathode (−); nhưng với C · anode (+): anode sủi 77,1 mL O₂ (tính), Cu²⁺ mất đi ở cathode không được bù nên [Cu²⁺] còn 0,1378 M (dung dịch nhạt màu, khối lượng anode giữ 5,0000 g); còn với Cu · anode (+): chính lá Cu bị oxi hoá tan bớt −395,2 mg (còn 7,6048 g), không sủi bọt khí và bù đủ Cu²⁺ nên nồng độ CuSO₄ giữ nguyên 0,2000 M (màu xanh lam không đổi).',
          [
            'Vì kim loại Cu ở cực dương dễ nhường electron hơn H₂O và SO₄²⁻ nên xảy ra bán phản ứng Cu → Cu²⁺ + 2e thay cho sự oxi hoá nước.',
            'Số mol Cu²⁺ tan ra từ anode bằng đúng số mol Cu²⁺ kết tủa ở cathode, nhờ đó bể tinh luyện đồng và bể mạ đồng luôn giữ nồng độ ion Cu²⁺ ổn định.',
          ],
          '',
        ];
      case 3:
        return [
          'Điện phân 100 mL NaCl 2,0 M với hai điện cực trơ C ở 2,0 A trong 300 s khi có màng ngăn tạo 77,1 mL H₂ (tính) và 248,7 mg NaOH (tính) làm hồng đậm phenolphthalein riêng ở ngăn cathode (−), đồng thời thoát 77,1 mL khí Cl₂ (tính) ở ngăn anode (+) không hoá hồng; khi bỏ màng ngăn, OH⁻ không còn bị giữ ở phía cathode nên màu hồng lan cả bình, đồng thời Cl₂ gặp NaOH tạo nước Javel (NaCl + NaClO, 231,5 mg NaClO tính) nên bọt ở anode gần như mất (chỉ còn bọt rất thưa).',
          [
            'Tại cathode (−), H₂O dễ bị khử hơn ion Na⁺ nên nước nhận electron tạo H₂ và OH⁻ (2H₂O + 2e → H₂↑ + 2OH⁻); tại anode (+), ion Cl⁻ dễ bị oxi hoá hơn H₂O nên nhường electron tạo Cl₂ (2Cl⁻ → Cl₂↑ + 2e).',
            'Màng ngăn giữ vai trò quyết định để sản xuất riêng xút NaOH và khí Cl₂ tinh khiết, còn điện phân không màng ngăn được ứng dụng để điều chế nước Javel khử trùng, tẩy trắng (ngoài thật nếu để lâu hoặc ClO⁻ đặc thì chất chỉ thị có thể bị tẩy nhạt màu sau đó).',
          ],
          '',
        ];
      default: {
        const r = D.maDatRow || latest(4, (x) => x.dat);
        const dong = r ? fmt(r.dong, 1) : '1,4';
        const tg = r ? String(r.tg) : '200';
        const qC = r ? fmt(r.dong * r.tg, 0) : '280';
        const dm = r ? fmt(r.dmFeMg, 1) : '92,2';
        const mt = r ? r.mt : mucTieuMa(D.seed);
        const lo = fmt(mt.lo, 1);
        const hi = fmt(mt.hi, 1);
        return [
          `Kẹp dây âm vào lá Fe làm cathode (−) và dây dương vào lá Cu làm anode (+), bật nguồn rồi cắm lá Fe chạy dòng ${dong} A trong ${tg} s (Q = ${qC} C) đã mạ phủ +${dm} mg Cu đỏ lên lá Fe, đạt mục tiêu +${lo} đến +${hi} mg.`,
          [
            'Trong mạ điện, vật cần mạ (lá Fe) bắt buộc nối với cực âm (−) và đưa vào bể khi nguồn đã bật để nhận ngay lớp kim loại Cu²⁺ + 2e → Cu bám chắc; nếu nối ngược vào cực dương (+), chính lá Fe thành anode và bị oxi hoá tan vào dung dịch.',
            'Từ công thức Faraday m = M·I·t/(z·F), biết khối lượng lớp mạ cần đạt sẽ tính được ngay điện lượng Q = I·t cần thiết.',
          ],
          '',
        ];
      }
    }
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

  function setBench(i, force) {
    const b = steps[i].bench;
    if (!b) return;
    if (!force && S.at[b] === i) return;
    S.at[b] = i;
    if (b === 'ma') {
      const B = lab.benches.ma;
      B.opts.seed = D.seed;
      lab.reset('ma');
    } else {
      lab.reset(b);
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
      D.examOk = false;
      D.maDatRow = null;
      D.seed = nextSeed(D.seed);
    }
    setBench(i, true);
    if (steps[i].bench) showEq(steps[i].bench);
    shell.save();
    shell.refresh();
    shell.rerenderPanel();
    syncGraph();
    toast('Đã đặt lại bước: bàn về trạng thái đầu của bước này.');
  }

  function renderCard(i, host) {
    const s = steps[i];
    const done = !!D.done[i];
    const isExam = i === 4;
    const open = isExam ? !!D.examOk : (done || D.reveal[i]);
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

  function curKeyOf(stepIdx) {
    const bid = steps[stepIdx] && steps[stepIdx].bench;
    const B = bid && lab.benches[bid];
    if (!B) return '';
    if (bid === 'faraday' && B.data && B.data.daCanSau) return `I_${B.level.dong || 1.0}`;
    if (bid === 'diencuc' && B.data && B.data.daCanSau) return `an_${B.level.anode === 'Cu' ? 'Cu' : 'C'}`;
    if (bid === 'nacl' && B.run && B.run.done) return B.level.mang !== false ? 'co_mang' : 'khong_mang';
    if (bid === 'ma' && B.data && B.data.daCanSau) {
      const cuc = B.level.amVao === 'eCu' ? 'nguoc' : 'dung';
      return `s${B.data.seed}_${cuc}_${B.level.dong}_${B.level.tg}`;
    }
    return '';
  }

  return {
    lab,
    state: S,
    mix: {
      bid: () => steps[S.step].bench,
      reset: resetStep,
      chart(host) {
        const wrap = h('div', { class: 'lk-box' }, h('h3', { text: 'Đồ thị m(Cu) theo thời gian t (bàn 1 · Faraday)' }));
        const gHost = h('div');
        wrap.append(gHost);
        host.append(wrap);
        S.mixGraph = new RunGraph(gHost, { ...DO_THI_FARADAY });
        syncGraph();
      },
      replay(i) {
        if (i !== 1 || !lab.replay) return;
        const r = latest(1);
        const level = r && r.level ? r.level : { dong: 1.0 };
        S.replaying = true;
        lab.replay('faraday', level);
        S.at.faraday = -1;
        S.replaying = false;
        syncGraph();
      },
      compareRows: (list) => list.slice(-2),
      knob: {
        rows: () => Object.entries(D.rows).flatMap(([step, list]) => list.map((r) => ({ ...r, step: Number(step), id: step + '/' + r.key }))),
        same: (r) => r.step === S.step && r.key === curKeyOf(S.step),
      },
      cols: {
        dongTg: ['Dòng I · thời gian', (r) => r.dongTg],
        dmCu: ['Cathode (−): Δm(Cu) (mg)', (r) => r.dmCu],
        vO2: ['V(O₂) (mL, tính)', (r) => r.vO2],
        cCuCon: ['[Cu²⁺] còn (M, tính)', (r) => r.cCuCon],
        loaiAnode: ['Loại anode (+)', (r) => r.loaiAnode],
        htAnode: ['Hiện tượng ở anode', (r) => r.htAnode],
        dmAnode: ['Δm anode (mg)', (r) => r.dmAnode],
        cCuSau: ['[Cu²⁺] sau 600 s (M, tính)', (r) => r.cCuSau],
        cheDo: ['Chế độ bình', (r) => r.cheDo],
        mauChiThi: ['Màu chỉ thị', (r) => r.mauChiThi],
        botHaiCuc: ['Bọt khí hai cực', (r) => r.botHaiCuc],
        vKhi: ['Khí H₂ / Cl₂ (mL, tính)', (r) => r.vKhi],
        cachMac: ['Cách mắc · I · t', (r) => r.cachMac],
        dmFe: ['Δm lá Fe (mg)', (r) => r.dmFe],
        mucTieu: ['Mục tiêu (mg)', (r) => r.mucTieu],
        ketQua: ['Kết quả', (r) => r.ketQua],
      },
      nextAction(i) {
        if (i === 0) return { label: 'Quan sát bàn 1 · CuSO₄ và định luật Faraday', act: () => pick('faraday') };
        const bid = steps[i].bench;
        if (!bid) return null;
        const B = lab.benches[bid];
        const P = lab.proc(bid);
        if (!B || !P || P.busy || (P.run && !P.run.done)) return null;
        if (i === 4) {
          if (B.data && B.data.examSai) {
            return { label: 'Làm lại để thử đề mới', act: () => lab.rinse('ma') };
          }
          return null;
        }
        const xongLuot = bid === 'nacl'
          ? !!(P.rinse && P.rinse.next)
          : !!(B.data && B.data.daCanSau);
        if (xongLuot && !D.done[i]) {
          const msg = bid === 'faraday'
            ? 'Làm lại để thử mức dòng bắt buộc còn lại'
            : bid === 'diencuc'
              ? 'Làm lại để thử loại anode còn lại'
              : 'Làm lại để thử chế độ màng ngăn còn lại';
          return { label: msg, act: () => lab.rinse(bid) };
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
      return i !== 4 || tienHanhXong();
    },
    renderCard,
    renderPanel,
    isDone(i) {
      return !!D.done[i];
    },
  };
}
