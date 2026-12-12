/* Nối lộ trình 5 bước và khung MIX của bài CHEM11-40 (Alcohol: phản ứng với Na, oxi hoá bằng CuO, tách nước) với ba bàn thí nghiệm.
   Quản lý điều kiện hoàn thành từng bước, khoá bước Sát hạch theo DEFINE_UX_BAI_HOC 3c.5, đổi seed Sát hạch và bảng số liệu.
   Chú thích chèn giữa dòng dùng cú pháp khối. */

import { h, fmt } from '../../shell/shell.js';
import { procList, resultTable, bindSafeArea, vcard, benchCard, tuckHandles, zoomBox } from '../../shell/labui.js';
import { createLab } from '../../kit/labset.js';
import { meta, steps, MIX, lab as DECL, VIEC_CUO_B3, VIEC_CUO_B5 } from './giao_an.js';
import {
  T_PHONG,
  V_SH_ML,
  DUR_NUNG_SH,
  DONG_PHAN,
  MA_NHAN_SH,
  phanUngNa,
  oxiHoaCuO,
  seedDauPhien,
  seedMoi,
  xao,
  kiemNhan,
} from './model.js';

export { meta, steps, MIX };

const flat = new URLSearchParams(location.search).get('mode') === '2d';
const { createLab2d } = flat ? await import('../../flat/labset2d.js') : {};
const BENCH = Object.fromEntries(DECL.benches.map((b) => [b.id, b]));
const TOUR = DECL.benches.map((b) => b.id);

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
    satSeed: seedDauPhien(),
    satDat: null,
  };
  const rows = (i) => D.rows[i] || (D.rows[i] = []);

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
  const resetBtn = h('button', { class: 'lk-btn lk-reset', type: 'button', hidden: true, onclick: () => stage.resetView() }, '⟲ Về góc chuẩn');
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
    toastT = 5.5;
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
    'Tên dụng cụ',
  );
  shell.els.actions.append(tagBtn);

  const syncInsets = bindSafeArea(shell, stage, () => (eqCard.hidden ? 0 : eqCard.offsetHeight));
  tuckHandles(shell, () => requestAnimationFrame(() => syncInsets()));
  zoomBox(lab, shell.els.stage);

  let shown = null;
  function eqTheoBuoc(bid) {
    const b = BENCH[bid];
    if (S.step === 0) return [b.eq, b.cond];
    if (S.step === 2) {
      const bac = lab.benches.cuo.level.bacCuo === 2 ? 2 : 1;
      return [DONG_PHAN[bac].eqCuo, steps[2].cond];
    }
    if (S.step === 3) {
      const b0 = lab.benches.tach.level.bacTach;
      const bac = b0 === 2 || b0 === 3 ? b0 : 1;
      return [DONG_PHAN[bac].eqTach, steps[3].cond];
    }
    if (S.step === 4) {
      const eq = S.satDat ? DONG_PHAN[1].eqCuo : '';
      return [eq, steps[4].cond];
    }
    return [steps[S.step].eq ?? b.eq, steps[S.step].cond ?? b.cond];
  }

  function showEq(id) {
    const b = id && BENCH[id];
    eqCard.hidden = !b;
    if (!b) return;
    const [eq, cond] = eqTheoBuoc(id);
    eqCard.replaceChildren(
      h('small', {}, h('i', { style: `background:${b.color}` }), b.name),
      eq && h('b', { text: eq }),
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

  function ghiDongKetQua(i, row) {
    row.at = Date.now();
    const list = rows(i);
    const at = list.findIndex((r) => r.key === row.key);
    if (at >= 0) list[at] = row;
    else list.push(row);
    if (list.length > 10) list.shift();
    shell.save();
    syncTable();
  }

  /* Bước 3 hoàn tất lượt khi học sinh đã đậy nắp tắt đèn cồn (tatDen3) */
  BENCH.cuo.onCuo3HoanTat = (B) => {
    if (S.step !== 2) return;
    if (!B.solo || B.solo === 'ref') {
      const kqRef = oxiHoaCuO(3);
      ghiDongKetQua(2, {
        key: 'ref_3',
        bac: 3,
        level: { ...B.level },
        cond: `${kqRef.ten} (đối chứng)`,
        exp: 'Bậc III',
        ref: kqRef.moTaDay,
        ratio: kqRef.sanPhamBang,
      });
    }
    if (!B.solo || B.solo === 'exp') {
      const row = BENCH.cuo.chem.row(B);
      ghiDongKetQua(2, row);
      toast(`Xong lượt ${row.cond} (${row.exp}): ${row.ref.toLowerCase()}, tạo ${row.ratio}.`);
    }
    check();
    shell.refresh();
  };

  /* Bước 4 hoàn tất lượt khi học sinh đã tắt bếp điện để bình cầu nguội (tatBep) */
  BENCH.tach.onTachHoanTat = (B) => {
    if (S.step !== 3) return;
    const row = BENCH.tach.chem.row(B);
    ghiDongKetQua(3, row);
    check();
    shell.refresh();
    toast(`Xong lượt đun tách nước ${row.cond}: ống Br₂ mất màu cam, sinh ${row.ratio}.`);
  };

  /* Bước 5 Sát hạch: đồng bộ bảng số liệu và xử lý kết quả chấm gán nhãn */
  BENCH.cuo.onDongBoBang5 = (B) => {
    if (S.step !== 4) return;
    const seed = B.data.seed || S.satSeed;
    const de = xao(seed);
    const kqX = oxiHoaCuO(de.X, V_SH_ML, DUR_NUNG_SH);
    const kqY = oxiHoaCuO(de.Y, V_SH_ML, DUR_NUNG_SH);
    const nhanX = B.st.nX && MA_NHAN_SH[B.level.nX] ? MA_NHAN_SH[B.level.nX].nhan : 'chưa gán';
    const nhanY = B.st.nY && MA_NHAN_SH[B.level.nY] ? MA_NHAN_SH[B.level.nY].nhan : 'chưa gán';
    const ketQua = B.data.satDat
      ? 'Đúng'
      : B.data.khoaGan
        ? 'Chưa đúng'
        : B.st.nX || B.st.nY
          ? 'Chờ đủ 2 nhãn'
          : 'Chờ gán nhãn';
    const now = Date.now();
    D.rows[4] = [
      {
        key: `${seed}_X`,
        mau: 'X',
        cond: 'Mẫu X',
        exp: B.data.daNhungX ? kqX.moTaDay : 'chưa nhúng dây',
        ref: nhanX,
        ratio: ketQua,
        at: now,
      },
      {
        key: `${seed}_Y`,
        mau: 'Y',
        cond: 'Mẫu Y',
        exp: B.data.daNhungY ? kqY.moTaDay : 'chưa nhúng dây',
        ref: nhanY,
        ratio: ketQua,
        at: now + 1,
      },
    ];
    shell.save();
    syncTable();
    syncRead();
  };

  BENCH.cuo.onChamSatHach = (_B, dat, kq) => {
    if (S.step !== 4) return;
    if (dat) {
      S.satDat = kq;
      check();
      showEq(shown);
      syncProc();
      shell.refresh();
      shell.rerenderPanel();
      toast(`ĐẠT Sát hạch: ${kq.mauBac1} là butan-1-ol (bậc I) và ${kq.mauBac3} là (CH₃)₃COH (bậc III).`);
    } else {
      S.satDat = null;
      showEq(shown);
      syncProc();
      shell.refresh();
      shell.rerenderPanel();
    }
  };

  lab.on('pick', pick);
  lab.on('say', toast);
  lab.on('mark', (_bid, m) => {
    if (m.say) toast(m.say);
  });

  lab.on('rinse', (bid) => {
    const B = lab.benches[bid];
    if (!B) return;
    if (bid === 'cuo') {
      if (B.den07 && B.den07.lamp) {
        B.den07.lamp = false;
        B.tag('lamp', 'Đèn cồn · tắt');
      }
      if (S.step === 4) {
        S.satSeed = seedMoi(S.satSeed);
        S.satDat = null;
        D.reveal[4] = false;
        D.rows[4] = [];
        B.opts.seed = S.satSeed;
        showEq(shown);
        syncTable();
        shell.save();
        shell.refresh();
      }
    }
    if (bid === 'tach') {
      B.data.bepBat = false;
      B.data.nhietDo = T_PHONG;
      B.temp('plate', T_PHONG);
      B.temp('thTach', T_PHONG);
      B.fizz('washer', 0);
      B.flow(0);
    }
  });

  lab.on('change', (bid) => {
    if (shown === bid) showEq(bid);
    if (S.ui && S.ui.bench === bid) {
      syncProc();
      syncRead();
    }
    if (bid === 'cuo' && S.step === 4 && !lab.benches.cuo.rinsing) {
      shell.refresh();
    }
  });

  lab.on('done', (bid, row) => {
    const i = S.step;
    if (steps[i].bench !== bid || !row) return;
    if (i === 1 && bid === 'na') {
      const B = lab.benches.na;
      if (!B.solo) {
        const r1 = phanUngNa(1);
        ghiDongKetQua(1, {
          key: 'ref_1',
          solo: null,
          bac: 1,
          level: { ...B.level },
          cond: `${r1.ten} (đối chứng)`,
          exp: 'Bậc I',
          ref: r1.moTa,
          ratio: `${fmt(r1.tTan, 1)} s`,
        });
      }
      ghiDongKetQua(1, row);
      const was = !!D.done[1];
      check();
      if (was) shell.refresh();
      toast(`Xong lượt ${row.cond} (${row.exp}): mẩu Na tan hết hoàn toàn sau ${row.ratio}.`);
    }
  });

  const hasKeys = (i, keys) => {
    const co = new Set(rows(i).map((r) => r.key));
    return keys.every((k) => co.has(k));
  };

  const DONE = [
    () => S.moved || S.picks.size > 0,
    () => hasKeys(1, ['exp_2', 'exp_3']),
    () => hasKeys(2, ['exp_1', 'exp_2']),
    () => hasKeys(3, ['tach_1', 'tach_2', 'tach_3']),
    () => !!S.satDat,
  ];

  function check() {
    const i = S.step;
    if (D.done[i] || !DONE[i]()) return;
    D.done[i] = true;
    shell.save();
    shell.refresh();
  }

  /* Khoá bước 5 Sát hạch cho tới khi hoàn thành đủ cả 3 màn Tiến hành (bước 2, 3, 4) */
  function canEnter(i) {
    if (i < 4) return true;
    return !!(D.done[1] && D.done[2] && D.done[3]);
  }

  function tick(dt) {
    if (toastT > 0) {
      toastT -= dt;
      if (toastT <= 0) toastEl.hidden = true;
    }
    if (cam0 && resetBtn.hidden && stage.camera && stage.camera.position.distanceTo(cam0) > 0.08) {
      resetBtn.hidden = false;
      if (S.step === 0) {
        S.moved = true;
        check();
      }
    }
    S.acc += dt;
    if (S.acc >= 0.1) {
      S.acc = 0;
      syncRead();
    }
  }

  function readout(i) {
    const b = steps[i].bench;
    if (i === 0) {
      return {
        label: 'Phòng thí nghiệm hôm nay có',
        big: '3',
        unit: 'bàn thí nghiệm',
        cells: [
          ['Bộ mẫu đồng phân', 'C₄H₉OH (I, II, III)'],
          ['Nhiệt độ phòng', `${fmt(T_PHONG, 0)} °C`],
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
      const cols = steps[S.step].cols || BENCH[ui.bench].cols;
      ui.table.replaceChildren(resultTable(rows(S.step), cols));
    }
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
              text: BENCH[id].cond,
            }),
          ),
        ),
      b && [h('h3', { class: 'lk-sub', text: 'Việc của bàn này' }), proc, h('div', { class: 'lk-box' }, h('h3', { text: 'Bảng kết quả' }), table)],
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
      h('span', {}, h('b', { text: b.name + '. ' }), b.text, b.note ? ' Lưu ý an toàn: ' + b.note : ''),
    );
  };

  const latest = (i, f = () => true) =>
    rows(i)
      .map((r, n) => [r.at || 0, n, r])
      .filter((x) => f(x[2]))
      .sort((a, c) => a[0] - c[0] || a[1] - c[1])
      .map((x) => x[2])
      .pop() || null;

  function conclusion(i) {
    switch (i) {
      case 0:
        return [
          'Phòng thí nghiệm gồm 3 bàn khảo sát các đồng phân C₄H₉OH ở 30 °C: bàn 1 cho alcohol bậc I, II, III tác dụng với Na theo dõi tốc độ sủi bọt H₂; bàn 2 dùng sợi dây Cu đốt phủ CuO đen nhúng thử khả năng oxi hoá không hoàn toàn; bàn 3 đun tách nước với H₂SO₄ đặc ở 170 °C dẫn khí qua NaOH 1,0 M vào nước Br₂.',
          [
            'Ba đồng phân butan-1-ol (bậc I), butan-2-ol (bậc II) và (CH₃)₃COH (bậc III) có cùng công thức phân tử C₄H₉OH để mỗi phép thử chỉ khác đúng bậc của alcohol.',
            'Mọi hoá chất đã dùng đều thu gom vào cốc thải, không đổ Na rắn dư vào bồn nước và luôn đậy nắp tắt đèn cồn sau khi đốt dây đồng.',
          ],
          '',
        ];
      case 1:
        return [
          'Ở 30 °C, cả ba đồng phân C₄H₉OH khan (2,0 mL) đều phản ứng với mẩu Na (0,023 g = 1,00 mmol) giải phóng 0,50 mmol khí H₂ không màu và hoà tan hết Na, nhưng thời gian Na tan hết tăng dần từ butan-1-ol bậc I (12,0 s) sang butan-2-ol bậc II (24,0 s) và (CH₃)₃COH bậc III (48,0 s).',
          [
            'Mọi alcohol đều có nguyên tử H linh động trong liên kết phân cực O–H nên đều bị Na thế giải phóng H₂ theo tỉ lệ mol 2 : 1.',
            'Bậc alcohol tăng làm gốc hydrocarbon đẩy electron mạnh hơn và tăng án ngữ không gian quanh nhóm –OH, khiến độ linh động của nguyên tử H trong O–H giảm từ bậc I > bậc II > bậc III.',
          ],
          '',
        ];
      case 2:
        return [
          'Khi nhúng dây đồng đang nóng phủ 0,050 mmol CuO đen vào 2,0 mL alcohol ở 30 °C, cả butan-1-ol (bậc I) và butan-2-ol (bậc II) đều khử hết lớp CuO đen thành Cu đỏ sáng, trong khi ống đối chứng (CH₃)₃COH (bậc III) giữ nguyên màu đen của CuO.',
          [
            'CuO đun nóng oxi hoá không hoàn toàn alcohol bậc I thành aldehyde (CH₃[CH₂]₂CHO) và alcohol bậc II thành ketone (CH₃COC₂H₅) nhờ tách đồng thời H của nhóm –OH và H gắn trực tiếp vào carbon mang nhóm –OH.',
            'Ở alcohol bậc III như (CH₃)₃COH, nguyên tử carbon mang nhóm –OH không còn nguyên tử H nào gắn trực tiếp nên không xảy ra phản ứng oxi hoá êm dịu bằng CuO.',
          ],
          '',
        ];
      case 3:
        return [
          'Khi đun nóng ở 170 °C với xúc tác H₂SO₄ đặc (đã rửa khí qua NaOH 1,0 M giữ SO₂, CO₂), cả ba đồng phân C₄H₉OH đều tách nước sinh khí alkene C₄H₈ làm mất màu hoàn toàn 2,0 mL nước Br₂ 0,05 M (ống đối chứng giữ màu cam), với cường độ sinh khí tăng dần từ bậc I < bậc II < bậc III.',
          [
            'Theo quy tắc Zaitsev, khi tách nước từ alcohol bất đối xứng như butan-2-ol, nhóm –OH ưu tiên tách cùng nguyên tử H ở carbon bên cạnh có bậc cao hơn (C3 bậc II) tạo but-2-ene là sản phẩm chính, kèm but-1-ene là sản phẩm phụ.',
            'Bình rửa NaOH 1,0 M giữ lại tạp chất SO₂ do H₂SO₄ đặc oxi hoá phụ sinh ra, đảm bảo sự mất màu nước Br₂ là bằng chứng của liên kết đôi C=C trong alkene.',
          ],
          '',
        ];
      default: {
        const kq = S.satDat || kiemNhan(xao(S.satSeed), S.satSeed);
        const tenB1 = kq.mauBac1;
        const tenB3 = kq.mauBac3;
        return [
          `${tenB1} là butan-1-ol (alcohol bậc I) vì khử hết lớp CuO đen (5,57 mg) trên dây nóng thành Cu đỏ sáng (4,45 mg), còn ${tenB3} là (CH₃)₃COH (alcohol bậc III) vì dây CuO giữ nguyên màu đen.`,
          [
            'Phép thử với dây Cu đốt phủ CuO đen phân biệt trực tiếp alcohol bậc III với alcohol bậc I và bậc II có cùng công thức phân tử.',
          ],
          '',
        ];
      }
    }
  }

  function resetStep(i) {
    if (i === 4) {
      S.satSeed = seedMoi(S.satSeed);
      S.satDat = null;
    } else {
      D.done[i] = false;
    }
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
    showEq(shown);
    shell.save();
    shell.refresh();
    shell.rerenderPanel();
    toast(i === 4 ? 'Đã đặt lại bước Sát hạch với đề mới.' : 'Đã đặt lại bước: bàn về trạng thái đầu của bước này.');
  }

  function renderCard(i, host) {
    const s = steps[i];
    const done = !!D.done[i];
    /* Bước 5 Sát hạch (i === 4) không có nút Hiện kết luận và chỉ mở Kết luận khi lượt hiện tại đã chấm đạt */
    const open = i === 4 ? !!S.satDat : done || !!D.reveal[i];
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
            '‹ Về toàn cảnh',
          ),
        ),
      h(
        'div',
        { class: 'lk-task' },
        h('b', {}, 'Làm thử', h('span', { class: 'lk-status' + (done ? ' is-done' : ''), text: done ? 'Đã làm' : 'Chưa làm' })),
        h('p', { text: flat && i === 0 ? 'Chạm vào hình một bàn để tới gần xem dụng cụ trên bàn đó.' : s.todo }),
      ),
    );
    if (open) {
      const [main, points, without] = conclusion(i);
      put(
        host,
        h('div', { class: 'lk-concl' }, h('b', { text: 'Kết luận' }), h('p', { text: main })),
        h('ul', { class: 'lk-ideas' }, points.map((t) => h('li', { text: t })), without && h('li', { class: 'is-without', text: 'Bỏ bước này thì ' + without })),
      );
    }
    put(
      host,
      h(
        'div',
        { class: 'lk-cardfoot' },
        !open &&
          i !== 4 &&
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
            'Hiện kết luận',
          ),
        h('button', { class: 'lk-btn', type: 'button', onclick: () => resetStep(i) }, 'Đặt lại bước này'),
        done && !shell.uxMix && i < steps.length - 1 && h('button', { class: 'lk-btn', type: 'button', onclick: () => shell.go(i + 1) }, `Sang bước ${i + 2} ›`),
      ),
    );
    requestAnimationFrame(syncInsets);
  }

  function setBench(i, force = false) {
    const b = steps[i].bench;
    if (!b) return;
    if (!force && S.at[b] === i) return;
    S.at[b] = i;

    if (b === 'cuo') {
      const laSat = i === 4;
      VIEC_CUO_B3.forEach((sid) => lab.enable('cuo', sid, !laSat && sid !== 'layExpCuo2'));
      VIEC_CUO_B5.forEach((sid) => lab.enable('cuo', sid, laSat));
      if (laSat) {
        S.satDat = null;
        lab.setup('cuo', { step: 4, seed: S.satSeed });
      } else {
        lab.setup('cuo', { step: 2, seed: null });
      }
      return;
    }

    if (b === 'na') {
      lab.enable('na', 'layExpNa2', true);
      lab.enable('na', 'layExpNa3', false);
      lab.setup('na', { step: 1, seed: null });
      return;
    }

    lab.setup('tach', { step: 3, seed: null });
  }

  const COLS_MIX = {
    b2_c1: [steps[1].cols[0], (r) => r.cond],
    b2_c2: [steps[1].cols[1], (r) => r.exp],
    b2_c3: [steps[1].cols[2], (r) => r.ref],
    b2_c4: [steps[1].cols[3], (r) => r.ratio],
    b3_c1: [steps[2].cols[0], (r) => r.cond],
    b3_c2: [steps[2].cols[1], (r) => r.exp],
    b3_c3: [steps[2].cols[2], (r) => r.ref],
    b3_c4: [steps[2].cols[3], (r) => r.ratio],
    b4_c1: [steps[3].cols[0], (r) => r.cond],
    b4_c2: [steps[3].cols[1], (r) => r.exp],
    b4_c3: [steps[3].cols[2], (r) => r.ref],
    b4_c4: [steps[3].cols[3], (r) => r.ratio],
    b5_c1: [steps[4].cols[0], (r) => r.cond],
    b5_c2: [steps[4].cols[1], (r) => r.exp],
    b5_c3: [steps[4].cols[2], (r) => r.ref],
    b5_c4: [steps[4].cols[3], (r) => r.ratio],
  };

  return {
    lab,
    state: S,
    canEnter,
    mix: {
      bid: () => steps[S.step].bench,
      reset: resetStep,
      replay(i) {
        const b = steps[i] && steps[i].bench;
        const r = b && latest(i, (x) => !String(x.key || '').startsWith('ref_'));
        if (!r || !lab.preset) return;
        if (i === 1) {
          const bac = r.bac === 3 ? 3 : 2;
          lab.preset('na', [
            ['chonBacNa', bac === 3 ? 1 : 0],
            ['layRefNa'],
            [bac === 3 ? 'layExpNa3' : 'layExpNa2'],
            ['thaNa'],
          ]);
          S.at.na = -1;
          return;
        }
        if (i === 2) {
          const bac = r.bac === 2 ? 2 : 1;
          lab.preset('cuo', [
            ['chonBacCuo', bac === 2 ? 1 : 0],
            ['layRefCuo'],
            [bac === 2 ? 'layExpCuo2' : 'layExpCuo1'],
            ['chamDen3'],
            ['nungDayRef'],
            ['nhungRef'],
            ['nungDayExp'],
            ['nhungExp'],
            ['tatDen3'],
          ]);
          S.at.cuo = -1;
          return;
        }
        if (i === 3) {
          const bac = r.bac === 2 || r.bac === 3 ? r.bac : 1;
          lab.preset('tach', [
            ['chonHonHop', bac - 1],
            ['thaDaBot'],
            ['lapBinhRua'],
            ['dunTach'],
            ['tatBep'],
          ]);
          S.at.tach = -1;
        }
      },
      knob: {
        rows: () => Object.entries(D.rows).flatMap(([st, list]) => list.map((r) => ({ ...r, step: Number(st), id: st + '/' + r.key }))),
        same(r) {
          if (r.step !== S.step) return false;
          if (S.step === 1) return r.key === lab.benches.na?.run?.row?.key;
          if (S.step === 2) {
            const B = lab.benches.cuo;
            return !!(B && B.st.tatDen3 && r.key === `exp_${B.level.bacCuo === 2 ? 2 : 1}`);
          }
          if (S.step === 3) {
            const B = lab.benches.tach;
            const b0 = B && B.level.bacTach;
            const bac = b0 === 2 || b0 === 3 ? b0 : 1;
            return !!(B && B.st.tatBep && r.key === `tach_${bac}`);
          }
          return true;
        },
      },
      compareRows: (rs) => rs.filter((r) => !String(r.key || '').startsWith('ref_')).slice(-2),
      cols: COLS_MIX,
      nextAction(i) {
        if (i === 0) return { label: 'Quan sát bàn phản ứng với Na', act: () => pick('na') };
        const bid = steps[i].bench;
        const P = bid && lab.proc(bid);
        if (!P || P.busy) return null;
        if (i === 1 && P.rinse?.next) {
          return { label: 'Làm lại: đổ vào cốc thải, rửa ở vòi, tráng nước cất', act: () => lab.rinse('na') };
        }
        if (i === 2 && lab.benches.cuo.st.tatDen3) {
          return { label: 'Làm lại: đổ vào cốc thải, rửa ở vòi, tráng nước cất', act: () => lab.rinse('cuo') };
        }
        if (i === 3 && lab.benches.tach.st.tatBep) {
          return { label: 'Làm lại: đổ vào cốc thải, rửa ở vòi, tráng nước cất', act: () => lab.rinse('tach') };
        }
        if (i === 4 && (lab.benches.cuo.data.khoaGan || lab.benches.cuo.data.satDat)) {
          return { label: 'Làm lại để thử đề mới', act: () => lab.rinse('cuo') };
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
    renderCard,
    renderPanel,
    isDone(i) {
      return !!D.done[i];
    },
  };
}
