// Bài CHEM12-08 · Xà phòng hoá chất béo (Hoá 12 · Chương 1 · Bài 2).
// Nối 3 bước của giao_an.js với bàn thí nghiệm 2D/3D dùng chung, đồ thị RunGraph và lộ trình MIX.

import { h, fmt } from '../../shell/shell.js';
import { RunGraph } from '../../shell/graph.js';
import { procList, bindSafeArea, vcard, benchCard, tuckHandles, zoomBox } from '../../shell/labui.js';
import { createLab } from '../../kit/labset.js';
import {
  meta, steps, MIX, lab as DECL,
  V_OIL_B2, V_OIL_B3, T_B2, T_B3,
  MUC_NAOH_B2, MUC_TG_B2, MAU, HIEN_THI, EQ_XP, EQ_DC,
  VIEC_BUOC, MOI_VIEC_XP, COLS_BUOC, cauHoiBuoc3,
  xaPhongHoa, duongCong, duDieuKienB2, mucTieu, seedMoi, seedPhien,
} from './giao_an.js';

export { meta, steps, MIX };

const flat = new URLSearchParams(location.search).get('mode') === '2d';
const { createLab2d } = flat ? await import('../../flat/labset2d.js') : {};

const BENCH = Object.fromEntries(DECL.benches.map((b) => [b.id, b]));
const TOUR = DECL.benches.map((b) => b.id);

const COT_KEYS = {
  1: ['dieuKien', 'chuyenHoa', 'xaPhong', 'lopNoi'],
  2: ['dieuKien', 'chuyenHoa', 'xaPhong', 'mucTieu'],
};

function bangKetQua(list, stepIdx) {
  const cols = COLS_BUOC[stepIdx] || COLS_BUOC[1];
  const keys = COT_KEYS[stepIdx] || COT_KEYS[1];
  if (!list.length) {
    return h('p', { class: 'lk-msg', text: 'Chưa có lượt chạy nào hoàn thành. Làm từng việc trên bàn rồi rót NaCl bão hoà để ghi nhận.' });
  }
  return h(
    'table',
    { class: 'lk-table' },
    h('thead', {}, h('tr', {}, cols.map((c) => h('th', { text: c })))),
    h('tbody', {}, list.map((r) => h('tr', {}, keys.map((k) => h('td', { text: r[k] || '—' }))))),
  );
}

function taoDoThi(host) {
  return new RunGraph(host, {
    yMin: 0,
    yMax: HIEN_THI.yMaxDoThi,
    yStep: HIEN_THI.yStepDoThi,
    yUnit: '%',
    xUnit: 'phút',
    xTitle: 'thời gian đun',
    yTitle: 'H (%)',
    xDigits: HIEN_THI.xDigits,
    yDigits: HIEN_THI.yDigits,
  });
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
  D.satDatLuot = D.satDatLuot || null;
  if (!Number.isInteger(D.seed) || D.seed < 1) {
    D.seed = seedPhien();
    shell.save();
  }
  if (D.satDatLuot && D.satDatLuot.seed !== D.seed) {
    D.satDatLuot = null;
  }

  function dongBoCauHoiSatHach() {
    steps[2].q = cauHoiBuoc3(mucTieu(D.seed));
  }
  dongBoCauHoiSatHach();
  shell.state.step = 0;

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
    seenSeq: 0,
    replaying: false,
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
  zoomBox(lab, shell.els.stage); /* Thanh phóng to − % + ở cả 2D và 3D (LF 5.20) */

  let shown = null;
  function phuongTrinhHienTai(B) {
    if (S.step === 1 && B && ((B.st.chonKiem2 && B.level.vNaOH === 0) || B.st.hutH2O2)) {
      return EQ_DC;
    }
    return EQ_XP;
  }

  function showEq(id) {
    const b = id && BENCH[id];
    eqCard.hidden = !b;
    if (!b) return;
    const B = lab.benches[id];
    const cond = typeof b.cond === 'function' ? b.cond(B) : b.cond;
    eqCard.replaceChildren(
      ...[
        h('small', {}, h('i', { style: `background:${b.color}` }), b.name),
        h('b', { text: phuongTrinhHienTai(B) }),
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
  lab.on('mark', (_bid, m) => { if (m.say) toast(m.say, HIEN_THI.toastGiay); });

  /* Làm lại không bao giờ tự chuyển phần (FINAL F9, CD11b, mục 5c) */
  lab.on('rinse', (bid) => {
    if (S.replaying || bid !== 'xp') return;
    const B = lab.benches.xp;
    if (S.step === 2) {
      D.seed = seedMoi(D.seed);
      D.satDatLuot = null; /* Đóng lại Kết luận bước 3 cho mục tiêu mới; giữ nguyên D.rows[2] và dấu đạt D.done[2] */
      D.reveal[2] = false;
      dongBoCauHoiSatHach();
      B.opts.step = 2;
      B.opts.seed = D.seed;
      if (B.data) {
        B.data.seed = D.seed;
        B.data.datSh = false;
        B.data.khoaSh = false;
      }
    } else if (S.step === 1) {
      B.opts.step = 1;
      B.opts.seed = null;
    }
    showEq('xp');
    syncInsets();
    shell.save();
    syncTable();
    syncRead();
    syncGraphs();
    shell.refresh();
  });

  lab.on('change', (bid) => {
    const B = lab.benches[bid];
    if (B && !S.replaying && B.data && B.data.suKien && B.data.suKien.seq > S.seenSeq) {
      const sk = B.data.suKien;
      S.seenSeq = sk.seq;
      if (sk.step === S.step && steps[S.step].bench === bid) {
        const row = { ...sk.row, at: Date.now() };
        const list = rows(S.step);
        const idx = list.findIndex((r) => r.key === row.key);
        if (idx >= 0) list[idx] = row;
        else list.push(row);
        if (list.length > HIEN_THI.toiDaDongBang) list.shift();

        if (S.step === 2) {
          D.satDatLuot = row.dat
            ? { seed: row.seed, lo: row.lo, hi: row.hi, vNaOH: row.vNaOH, tg: row.tg, h: row.h, mSoapG: row.mSoapG }
            : null;
        }

        shell.save();
        syncTable();
        check();
        shell.refresh();
      }
    }
    if (shown === bid) showEq(bid);
    if (S.ui && S.ui.bench === bid) syncProc();
    syncRead();
    syncGraphs();
  });

  const DONE = [
    () => S.moved || S.picks.size > 0,
    () => duDieuKienB2(rows(1)),
    () => !!(D.satDatLuot || D.done[2]),
  ];

  function check() {
    const i = S.step;
    if (S.replaying || D.done[i] || !DONE[i]()) return;
    D.done[i] = true;
    shell.save();
    shell.refresh();
  }

  /* Dựng dữ liệu đồ thị RunGraph cho bước 2 (85 °C) và bước 3 Sát hạch (75 °C) */
  function duLieuDoThi() {
    const st = S.step === 2 ? 2 : 1;
    const B = lab.benches.xp;
    const laBanHienTai = B && ((st === 2 && B.opts.step === 2) || (st === 1 && B.opts.step !== 2));
    const dangDun = !!(laBanHienTai && B.run && !B.run.done);
    const daDun = !!(laBanHienTai && B.data && B.data.daDun);
    const list = rows(st);
    const series = [];

    if (st === 2) {
      const mt = mucTieu(D.seed);
      const ref = (mt.lo + mt.hi) / 2;
      const refLabel = `mục tiêu ${mt.lo}–${mt.hi} %`;
      const curKey = (dangDun || daDun) ? `${D.seed}|${B.level.vNaOH}|${B.level.tg}` : null;

      list.forEach((r) => {
        if (curKey && r.key === curKey) return;
        series.push({
          points: duongCong(r.vNaOH, r.tg, T_B3, V_OIL_B3),
          color: MAU.duongCu,
          thin: true,
        });
      });

      if (dangDun || daDun) {
        const tMax = dangDun ? Math.max(0.05, Math.min(B.run.t, B.level.tg)) : B.level.tg;
        series.push({
          points: duongCong(B.level.vNaOH, tMax, T_B3, V_OIL_B3),
          color: MAU.ban,
          label: `${fmt(B.level.vNaOH, 1)} mL NaOH (${T_B3} °C)`,
          live: dangDun,
        });
      }

      const note = `12,0 mL dầu ăn ở ${T_B3} °C · mục tiêu ${mt.lo}–${mt.hi} %`;
      return { series, ref, refLabel, note };
    }

    /* Bước 2 (và màn Giải thích chiếu lại bước 2) */
    if (dangDun || daDun) {
      const vNaOH = B.st.hutH2O2 ? 0 : B.level.vNaOH;
      const tg = B.level.tg;
      const curKey = `${vNaOH}|${tg}`;
      list.forEach((r) => {
        if (r.key === curKey) return;
        series.push({
          points: duongCong(r.vNaOH, r.tg, T_B2, V_OIL_B2),
          color: MAU.duongCu,
          thin: true,
        });
      });
      const tMax = dangDun ? Math.max(0.05, Math.min(B.run.t, tg)) : tg;
      const hMax = xaPhongHoa(vNaOH, tg, T_B2, V_OIL_B2, false).hMaxPct;
      series.push({
        points: duongCong(vNaOH, tMax, T_B2, V_OIL_B2),
        color: MAU.ban,
        label: vNaOH === 0 ? '0 mL NaOH (H₂O)' : `${fmt(vNaOH, 1)} mL NaOH 10 M`,
        live: dangDun,
      });
      return {
        series,
        ref: hMax,
        refLabel: `trần theo chất giới hạn ${fmt(hMax, 1)} %`,
        note: `10,0 mL dầu ăn ở ${T_B2} °C · so đường cong giữa các lượt`,
      };
    }

    const last = latest(1);
    if (last) {
      list.forEach((r) => {
        if (r.key === last.key) return;
        series.push({
          points: duongCong(r.vNaOH, r.tg, T_B2, V_OIL_B2),
          color: MAU.duongCu,
          thin: true,
        });
      });
      series.push({
        points: duongCong(last.vNaOH, last.tg, T_B2, V_OIL_B2),
        color: MAU.ban,
        label: last.vNaOH === 0 ? '0 mL NaOH (H₂O)' : `${fmt(last.vNaOH, 1)} mL NaOH 10 M`,
        live: false,
      });
      return {
        series,
        ref: last.hMaxPct,
        refLabel: `trần theo chất giới hạn ${fmt(last.hMaxPct, 1)} %`,
        note: `10,0 mL dầu ăn ở ${T_B2} °C · lượt gần nhất và các lượt trước`,
      };
    }

    return {
      series: [],
      ref: HIEN_THI.yMaxDoThi,
      refLabel: 'trần theo chất giới hạn 100,0 %',
      note: `Chạy một lượt đun khuấy trên bàn để vẽ đường cong H(t) theo phút.`,
    };
  }

  function apDoThi(g, info) {
    if (!g) return;
    g.o.ref = info.ref;
    g.o.refLabel = info.refLabel;
    g.set(info.series);
  }

  function syncGraphs() {
    const has = !!(S.ui && S.ui.graph) || !!S.tabGraph;
    if (!has) return;
    const info = duLieuDoThi();
    if (S.ui && S.ui.graph) apDoThi(S.ui.graph, info);
    if (S.tabGraph) apDoThi(S.tabGraph, info);
    if (S.tabChartNote) S.tabChartNote.textContent = info.note;
  }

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
    if (S.acc >= HIEN_THI.nhipOdocGiay) {
      S.acc = 0;
      syncRead();
      if (lab.benches.xp && lab.benches.xp.run) syncGraphs();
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
          ['Tiến hành', `10,0 mL dầu · ${T_B2} °C`],
          ['Sát hạch', `12,0 mL dầu · ${T_B3} °C`],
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
        h('div', { class: 'lk-box' }, h('h3', { text: 'Bảng kết quả' }), table),
        h('div', { class: 'lk-box' }, h('h3', { text: 'Mức độ xà phòng hoá (%) theo thời gian đun' }), gHost),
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
      graph: real ? taoDoThi(gHost) : null,
    };
    syncRead();
    syncProc();
    syncTable();
    syncGraphs();
  }

  /* Câu Kết luận chép đúng nguyên văn từ thiet_ke_bai/CHEM12-08.md mục 8 (KT9, S22) */
  function conclusion(i) {
    switch (i) {
      case 0:
        return [
          'Phòng thí nghiệm có bàn Xà phòng hoá chất béo gồm bát sứ, bếp điện, đũa thuỷ tinh, dầu ăn, dung dịch NaOH 10 M (kèm H₂O đối chứng ở bước khảo sát), dung dịch NaCl bão hoà và cụm rửa dụng cụ.',
          [
            'Quy trình trên bát sứ gồm hai chặng nối tiếp: đun khuấy chất béo với kiềm tạo hỗn hợp sệt, rồi rót NaCl bão hoà để tách lớp xà phòng rắn nổi lên trên.',
            'Hoá chất sau thí nghiệm đổ vào cốc thải trước khi rửa dưới vòi nước và tráng nước cất.',
          ],
          '',
        ];
      case 1:
        return [
          'Với 10,0 mL dầu ăn (10,33 mmol, cần tối thiểu 31,00 mmol = 3,10 mL NaOH 10 M) đun khuấy ở 85 °C rồi thêm 20 mL NaCl bão hoà, lượt đối chứng H₂O không tạo xà phòng (0,0 %, vẫn chỉ còn 10,00 mL dầu vàng); lượt thiếu NaOH (2,0 mL) bị chặn dưới 64,5 % (30 phút mới đạt 57,2 %, còn 4,28 mL dầu lẫn váng); lượt đủ và dư NaOH (4,0 và 6,0 mL) đạt 96,1 % (9,07 g) và 98,7 % (9,31 g) sau 30 phút, tách rõ lớp xà phòng rắn màu trắng đục nổi lên trên.',
          [
            'Đun khuấy càng lâu thì mức xà phòng hoá càng cao; NaOH dư nhiều làm phản ứng nhanh hơn (ở 15 phút: 6,0 mL đạt 88,5 %, 4,0 mL đạt 80,4 %), nhưng lượng xà phòng tối đa luôn bị giới hạn bởi lượng chất béo ban đầu (9,44 g cho 10,0 mL dầu).',
            'Trước khi rót NaCl bão hoà, hỗn hợp đã xà phòng hoá gần hết ở dạng lỏng sệt đồng nhất; chỉ sau khi thêm NaCl bão hoà, lớp xà phòng rắn trắng đục mới tách hẳn nổi lên trên lớp nước muối – glycerol.',
          ],
          '',
        ];
      default: {
        const r = D.satDatLuot || latest(2, (x) => x.dat);
        if (!r) return ['', [], ''];
        return [
          `Với 12,0 mL dầu ăn (12,40 mmol, cần tối thiểu 3,72 mL NaOH 10 M) đun khuấy ở 75 °C rồi rót 20 mL NaCl bão hoà, cấu hình đạt mục tiêu ${r.lo}–${r.hi} % là ${fmt(r.vNaOH, 1)} mL NaOH 10 M đun trong ${r.tg} phút (chuyển hoá ${fmt(r.h, 1)} %, tách ra ${fmt(r.mSoapG, 2)} g xà phòng).`,
          [
            'Mức 2,5 mL NaOH 10 M (25,0 mmol < 37,2 mmol) thiếu kiềm theo tỉ lệ 1 : 3, trần chỉ 67,2 %, và ở 75 °C sau 35 phút mới đạt 48,9 % nên không đạt mục tiêu nào.',
            'Hạ nhiệt độ bếp từ 85 °C xuống 75 °C làm tốc độ phản ứng giảm một nửa nên phải phối hợp đủ lượng NaOH dư và thời gian đun thích hợp.',
          ],
          '',
        ];
      }
    }
  }

  const where = (id, stepIdx = S.step) => {
    const b = BENCH[id];
    const moTa = stepIdx === 2 && b.textSatHach ? b.textSatHach : b.text;
    return h(
      'p',
      { class: 'lk-where' },
      h('i', { class: 'lk-dot', style: `background:${b.color}` }),
      h('span', {}, h('b', { text: b.name + '. ' }), moTa, b.note ? ' ' + b.note : ''),
    );
  };

  function enableForStep(i) {
    const on = new Set(VIEC_BUOC[i] || VIEC_BUOC[1]);
    MOI_VIEC_XP.forEach((sid) => lab.enable('xp', sid, on.has(sid)));
    BENCH.xp.cols = COLS_BUOC[i] || COLS_BUOC[1];
  }

  function setBench(i, force) {
    const b = steps[i].bench;
    if (!b) return;
    if (!force && S.at[b] === i) return;
    S.at[b] = i;
    dongBoCauHoiSatHach();
    enableForStep(i);
    lab.setup('xp', { step: i, seed: i === 2 ? D.seed : null });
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
    } else if (i === 2) {
      D.satDatLuot = null;
      D.seed = seedMoi(D.seed);
      dongBoCauHoiSatHach();
    }
    setBench(i, true);
    if (steps[i].bench) showEq(steps[i].bench);
    shell.save();
    syncGraphs();
    shell.refresh();
    shell.rerenderPanel();
    toast('Đã đặt lại bước: bàn về trạng thái đầu của bước này.');
  }

  function renderCard(i, host) {
    const s = steps[i];
    const done = !!D.done[i];
    const isExam = i === 2;
    /* Sát hạch (CH5): không có nút Hiện kết luận trước khi đạt; chỉ mở Kết luận khi lượt mục tiêu hiện tại đã đạt */
    const open = isExam ? !!D.satDatLuot : (done || !!D.reveal[i]);
    const at = i === 0 ? S.tour : s.bench;

    put(
      host,
      ph('Bước này', `Bước ${i + 1}/${steps.length} · Câu hỏi → Làm thử → Kết luận`),
      h('div', { class: 'lk-step-head' }, h('span', { class: 'lk-num', text: String(i + 1) }), h('span', { class: 'lk-short', text: s.short })),
      h('h2', { class: 'lk-q', text: s.q }),
      at && where(at, i),
      i === 0 && S.tour && h(
        'div',
        { class: 'lk-cardfoot' },
        h('button', { class: 'lk-btn', type: 'button', onclick: () => { S.tour = null; focus(null); shell.refresh(); shell.rerenderPanel(); } }, '‹ Về toàn cảnh'),
      ),
      h(
        'div',
        { class: 'lk-task' },
        h('b', {}, 'Làm thử', h('span', { class: 'lk-status' + (done ? ' is-done' : ''), text: done ? 'Đã làm' : 'Chưa làm' })),
        h('p', { text: flat && i === 0 ? 'Chạm vào ô bàn thí nghiệm để tới gần xem bát sứ, bếp điện và các lọ hoá chất.' : s.todo }),
      ),
    );

    if (open) {
      const [main, points, without] = conclusion(i);
      if (main) {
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
      chart(host) {
        const note = h('p', { class: 'sb-note', text: '' });
        const gHost = h('div');
        const box = h(
          'div',
          { class: 'lk-box' },
          h('h3', { text: 'Mức độ xà phòng hoá (%) theo thời gian đun (phút)' }),
          note,
          gHost,
        );
        host.replaceChildren(box);
        S.tabChartNote = note;
        S.tabGraph = taoDoThi(gHost);
        syncGraphs();
      },
      /* Màn Giải thích (giai.buoc: 1) dựng lại trạng thái bát sứ sau khi rót NaCl bão hoà của lượt gần nhất */
      replay(i) {
        if (i !== 1) return;
        const r = latest(1);
        if (!r) return;
        S.replaying = true;
        enableForStep(1);
        lab.setup('xp', { step: 1, seed: null });
        const kKiem = Math.max(0, MUC_NAOH_B2.indexOf(r.vNaOH));
        const kTg = Math.max(0, MUC_TG_B2.indexOf(r.tg));
        lab.preset('xp', [
          ['rotDau2'],
          ['chonKiem2', kKiem],
          [r.vNaOH > 0 ? 'hutNaOH2' : 'hutH2O2'],
          ['tg2', kTg],
          ['dun2'],
          ['themNaCl2'],
        ]);
        S.at.xp = -1;
        S.replaying = false;
        showEq('xp');
        syncRead();
        syncGraphs();
      },
      compareRows(list) {
        return list.slice(-2);
      },
      knob: {
        rows: () => Object.entries(D.rows).flatMap(([step, list]) => list.map((r) => ({ ...r, step: Number(step), id: step + '/' + r.key }))),
        same: (r) => {
          const B = lab.benches.xp;
          if (!B || !B.data || !B.data.daThemNaCl || r.step !== S.step) return false;
          const v = r.step === 2 ? B.level.vNaOH : (B.st.hutH2O2 ? 0 : B.level.vNaOH);
          const key = r.step === 2 ? `${(B.opts && B.opts.seed) ?? B.data.seed}|${v}|${B.level.tg}` : `${v}|${B.level.tg}`;
          return r.key === key;
        },
      },
      cols: {
        dieuKien: ['Điều kiện đun', (r) => r.dieuKien],
        chuyenHoa: ['Chuyển hoá (%)', (r) => r.chuyenHoa],
        xaPhong: ['Xà phòng (g)', (r) => r.xaPhong],
        lopNoi: ['Lớp nổi sau NaCl', (r) => r.lopNoi || '—'],
        mucTieu: ['Mục tiêu', (r) => r.mucTieu || '—'],
      },
      nextAction(i) {
        if (i === 0) return { label: 'Quan sát bàn Xà phòng hoá', act: () => pick('xp') };
        const B = lab.benches.xp;
        const P = lab.proc('xp');
        if (!B || !P || P.busy || (P.run && !P.run.done)) return null;
        if (i === 1 && B.st.themNaCl2 && !D.done[1]) {
          return { label: 'Làm lại để chạy lượt tiếp theo', act: () => lab.rinse('xp') };
        }
        if (i === 2 && B.st.themNaCl3 && !D.satDatLuot) {
          return { label: 'Làm lại để thử mục tiêu mới', act: () => lab.rinse('xp') };
        }
        return null;
      },
    },
    enter(i) {
      S.step = i;
      S.ui = null;
      toastT = 0;
      toastEl.hidden = true;
      dongBoCauHoiSatHach();
      lab.setHands(i !== 0, 'Bước 1 chỉ xem phòng. Sang bước thí nghiệm để tự tay làm trên bàn.');
      if (i === 0) enableForStep(1);
      else setBench(i);
      focus(i === 0 ? S.tour : steps[i].bench);
      syncGraphs();
      if (i === 0 && !Object.keys(S.thumbs).length) setTimeout(makeThumbs, 400);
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
