// Bài CHEM11-03 · Tính háo nước và tính oxi hoá của H₂SO₄ đặc (kèm nhận biết SO₄²⁻).
// Nối 6 bước của giao_an.js với phòng thí nghiệm 2D/3D dùng chung, bảng điều khiển và khung lộ trình MIX.

import { h, fmt } from '../../shell/shell.js';
import { procList, bindSafeArea, vcard, benchCard, tuckHandles, zoomBox } from '../../shell/labui.js';
import { createLab } from '../../kit/labset.js';
import {
  meta, steps, MIX, lab as DECL,
  T_REF, T_SOI_NUOC, NHIET_CU_BAT_BUOC, CONG_THUC, HIEN_THI,
  xao, nextSeed, seedPhien, veSat,
} from './giao_an.js';

export { meta, steps, MIX };

const flat = new URLSearchParams(location.search).get('mode') === '2d';
const { createLab2d } = flat ? await import('../../flat/labset2d.js') : {};

const BENCH = Object.fromEntries(DECL.benches.map((b) => [b.id, b]));
const TOUR = DECL.benches.map((b) => b.id);

const COT_KEYS = {
  1: ['thuTu', 'nhietKhoi', 'lopMat', 'anToan'],
  2: ['nongDo', 'mau', 'cotThan', 'khiHoi'],
  3: ['dieuKien', 'vSo2', 'mauDd', 'cuCon'],
  4: ['mauThu', 'themBa', 'themHcl', 'mBaSo4'],
  5: ['ongMau', 'quyTim', 'themBa', 'nhanGan'],
};

function bangKetQua(list, cols, stepIdx) {
  const dong = (stepIdx === 4 || stepIdx === 5)
    ? (list[list.length - 1]?.items || [])
    : list;
  if (!dong.length) {
    return h('p', { class: 'lk-msg', text: 'Chưa có lượt chạy nào hoàn thành. Làm từng việc trên bàn để ghi nhận.' });
  }
  const keys = COT_KEYS[stepIdx] || [];
  return h(
    'table',
    { class: 'lk-table' },
    h('thead', {}, h('tr', {}, cols.map((c) => h('th', { text: c })))),
    h('tbody', {}, dong.map((r) => h('tr', {}, keys.map((k) => h('td', { text: r[k] || '—' }))))),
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
  const tienHanhXong = () => !!(D.done[1] && D.done[2] && D.done[3] && D.done[4]);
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
  zoomBox(lab, shell.els.stage); /* 2D và 3D đều có thanh phóng to − % + */

  let shown = null;
  function showEq(id) {
    const b = id && BENCH[id];
    eqCard.hidden = !b;
    if (!b) return;
    const B = lab.benches[id];
    const anEq = id === 'sat' && !(D.examOk || (B && B.data && B.data.examOk)); /* CH5: ẩn phương trình ở Sát hạch trước khi đạt */
    const cond = typeof b.cond === 'function' ? b.cond(B) : b.cond;
    eqCard.replaceChildren(
      ...[
        h('small', {}, h('i', { style: `background:${b.color}` }), b.name),
        !anEq && b.eq && h('b', { text: b.eq }),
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

  // Làm lại không tự chuyển phần (CD11b, mục 5c)
  lab.on('rinse', (bid) => {
    if (S.replaying) return;
    if (bid === 'sat' && S.step === 5) {
      const B = lab.benches.sat;
      D.seed = nextSeed(D.seed);
      D.examOk = false; /* đóng lại Kết luận và ẩn eq cho lượt đề mới; giữ nguyên dấu đạt D.done[5] nếu đã từng đạt */
      D.reveal[5] = false;
      D.rows[5] = [];
      B.opts.seed = D.seed;
      if (B.data) {
        B.data.seed = D.seed;
        B.data.daQuy = false;
        B.data.daBa = false;
        B.data.gan = {};
        B.data.examOk = false;
        B.data.examSai = false;
      }
      showEq('sat');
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

    if (bid === 'pha') {
      toast(
        row.sai
          ? `Mô phỏng SAI: lớp mặt vọt ${fmt(row.tMat, 1)} °C, sôi bắn nguy hiểm! Ngoài đời tuyệt đối không đổ nước vào H₂SO₄ đặc.`
          : `Pha đúng (acid vào nước): nhiệt độ cốc thí nghiệm tăng êm lên ${fmt(row.tEnd, 1)} °C (< ${fmt(T_SOI_NUOC, 0)} °C), cốc đối chứng giữ ${fmt(T_REF, 1)} °C.`,
      );
    } else if (bid === 'duong') {
      toast(
        row.conc === 98
          ? 'Xong: H₂SO₄ 98 % làm đường hoá than đen, nóng lên, hơi nước cùng CO₂ và SO₂ đẩy cột than trồi khỏi miệng cốc; cốc 10 % không hoá than.'
          : 'Xong: trong 120 s, H₂SO₄ 70 % chỉ làm hỗn hợp ngả vàng nâu nhạt, không dựng cột than xốp như 98 %.',
      );
    } else if (bid === 'cu') {
      toast(
        row.conc === 98
          ? `Xong: ở ${row.nhiet} °C, mảnh Cu tan dần trong H₂SO₄ 98 % tạo dung dịch xanh lam CuSO₄ và ${row.vSo2} khí SO₂; ống đối chứng ${fmt(T_REF, 0)} °C không sủi khí.`
          : `Xong: H₂SO₄ 10 % không phản ứng với Cu ngay cả khi đun tới ${NHIET_CU_BAT_BUOC} °C.`,
      );
    } else if (bid === 'so4') {
      toast(`Xong: H₂SO₄ và Na₂SO₄ đều tạo kết tủa trắng mịn BaSO₄↓ (${row.items[1].mBaSo4}) không tan trong HCl; đối chứng NaCl trong suốt.`);
    } else if (bid === 'sat') {
      toast('Đã nhỏ đủ quỳ tím và BaCl₂ vào ba ống X, Y, Z. Quan sát màu và kết tủa rồi gán đủ ba nhãn không trùng.');
    }
  });

  lab.on('change', (bid) => {
    if (S.replaying) return;
    if (bid === 'sat' && S.step === 5) {
      const B = lab.benches.sat;
      const gan = (B.data && B.data.gan) || {};
      const list = rows(5);
      const row = list.find((r) => r.seed === (B.opts.seed ?? B.data.seed));
      if (row && Array.isArray(row.items)) {
        let doi = false;
        row.items.forEach((it) => {
          const val = gan[it.ky] ? CONG_THUC[gan[it.ky]] : '—';
          if (it.nhanGan !== val) { it.nhanGan = val; doi = true; }
        });
        if (doi) {
          row.nhanGan = row.items.map((r) => `${r.ky}=${r.nhanGan}`).join(' · ');
          shell.save();
          syncTable();
          shell.refresh();
        }
      }
      if (!B.rinsing && B.data && B.data.examOk && !D.examOk) {
        D.examOk = true;
        D.satDatMap = xao(B.data.seed);
        shell.save();
        check();
        showEq('sat');
        syncInsets();
        shell.refresh();
      }
    }
    if (shown === bid) showEq(bid);
    if (S.ui && S.ui.bench === bid) syncProc();
  });

  const DONE = [
    () => S.moved || S.picks.size > 0,
    () => rows(1).some((r) => r.key === 'dung') && rows(1).some((r) => r.key === 'sai'),
    () => rows(2).some((r) => r.conc === 98),
    () => rows(3).some((r) => r.conc === 98 && r.nhiet === NHIET_CU_BAT_BUOC)
      && rows(3).some((r) => r.conc === 10 && r.nhiet === NHIET_CU_BAT_BUOC),
    () => rows(4).length >= 1,
    () => !!D.examOk || !!D.done[5],
  ];

  function check() {
    const i = S.step;
    if (S.replaying || D.done[i] || !DONE[i]()) return;
    D.done[i] = true;
    if (i === 5) {
      showEq('sat');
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
        big: String(TOUR.length),
        unit: 'bàn thí nghiệm',
        cells: [
          ['Tiến hành', '4 tính chất độc lập'],
          ['Vận dụng', '3 mẫu mất nhãn X, Y, Z'],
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
    if (ui && ui.table) ui.table.replaceChildren(bangKetQua(rows(S.step), BENCH[ui.bench].cols, S.step));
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
        h('div', { class: 'lk-box' }, h('h3', { text: 'Bảng kết quả' }), table),
      ],
    );
    S.ui = { label, big, unit, cells, bench: real ? b : null, proc, table };
    syncRead();
    syncProc();
    syncTable();
  }

  // Câu Kết luận chép đúng nguyên văn từ thiet_ke_bai/CHEM11-03.md mục 8 (KT9, S22)
  function conclusion(i) {
    switch (i) {
      case 0:
        return [
          'Phòng có 5 bàn: 4 bàn khảo sát bốn tính chất độc lập của H₂SO₄ đặc và muối sulfate (pha loãng an toàn, tính háo nước với đường, tính oxi hoá mạnh với Cu, nhận biết ion SO₄²⁻), và 1 bàn Sát hạch nhận biết 3 dung dịch mất nhãn.',
          ['Mỗi bàn đều có đối chứng chỉ khác đúng một yếu tố để đọc rõ bằng chứng.'],
          '',
        ];
      case 1:
        return [
          'Pha loãng H₂SO₄ đặc toả nhiệt lượng rất lớn (ΔH_dil ≈ −96 kJ/mol; mô hình coi như pha loãng vô hạn, số đo thật thấp hơn): khi rót chậm 5,0 mL H₂SO₄ 98 % vào 50,0 mL H₂O rồi khuấy đều, nhiệt độ tăng êm từ 25,0 °C lên 60,7 °C (cốc đối chứng H₂O giữ 25,0 °C, an toàn dưới ngưỡng sôi); ngược lại, nếu đổ nước lên mặt acid đặc, nước nhẹ hơn (1,00 so với 1,84 g/mL) nổi thành lớp mỏng, nhiệt độ lớp mặt vọt quá 100 °C gây sôi bùng và bắn acid cực kỳ nguy hiểm.',
          [
            'Quy tắc bắt buộc khi pha loãng là rót từ từ H₂SO₄ đặc dọc đũa thuỷ tinh vào nước và khuấy nhẹ, tuyệt đối không bao giờ đổ nước vào acid đặc.',
            'Nếu bị bắn acid ngoài đời, phải rửa ngay bằng nhiều nước lạnh chảy liên tục rồi trung hoà bằng dung dịch NaHCO₃ loãng.',
          ],
          '',
        ];
      case 2:
        return [
          'H₂SO₄ đặc 98 % có tính háo nước rất mạnh: khi rót 10 mL H₂SO₄ 98 % vào 10,0 g đường mía C₁₂H₂₂O₁₁, đường chuyển vàng → nâu → than đen C (C₁₂H₂₂O₁₁ → 12C + 11H₂O), hỗn hợp nóng lên, hơi nước bốc trắng, đồng thời một phần nhỏ carbon bị H₂SO₄ đặc oxi hoá nhờ nhiệt do chính phản ứng toả ra sinh khí CO₂ và SO₂ cùng hơi nước đẩy khối than xốp đen phồng trồi khỏi miệng cốc, trong khi cốc đối chứng dùng H₂SO₄ loãng 10 % không hề hoá than.',
          [
            'H₂SO₄ 70 % có tính háo nước yếu hơn hẳn ở nhiệt độ thường nên trong 120 s của bài chỉ làm hỗn hợp ngả vàng nâu nhạt, không dựng cột than xốp như H₂SO₄ 98 %.',
            'Chính vì háo nước mạnh nên H₂SO₄ đặc gây bỏng sâu rất nặng khi tiếp xúc da, vải hay giấy.',
          ],
          '',
        ];
      case 3:
        return [
          'H₂SO₄ đặc nóng có tính oxi hoá mạnh: ở 95 °C (và nhanh hơn nữa ở 120 °C), mảnh Cu tan dần trong H₂SO₄ 98 % tạo dung dịch CuSO₄ màu xanh lam và khí SO₂ không màu, mùi hắc, làm đỏ quỳ ẩm (Cu + 2H₂SO₄ → CuSO₄ + SO₂↑ + 2H₂O), còn ống đối chứng giữ ở 25 °C và ống chứa H₂SO₄ loãng 10 % dù đun 95 °C đều không phản ứng.',
          [
            'Phản ứng của Cu đòi hỏi đồng thời cả hai điều kiện: H₂SO₄ phải đặc (chứa lưu huỳnh +6 có tính oxi hoá mạnh) và phải đun nóng.',
            'Trong mọi lượt với 1,00 mL H₂SO₄ 98 % và 0,100 g Cu, H₂SO₄ đặc luôn dư lớn nên lượng CuSO₄ và khí SO₂ tối đa (39,0 mL khi Cu tan hết ở 120 °C) do lượng Cu quyết định.',
          ],
          '',
        ];
      case 4:
        return [
          'Ion SO₄²⁻ trong cả dung dịch acid H₂SO₄ lẫn muối Na₂SO₄ (0,10 M) đều tạo kết tủa trắng mịn BaSO₄↓ (46,7 mg mỗi ống) ngay khi nhỏ dung dịch BaCl₂ 0,50 M, và kết tủa này không tan khi nhỏ thêm HCl 1,0 M, trong khi ống đối chứng NaCl không tạo kết tủa.',
          [
            'Cả H₂SO₄ và Na₂SO₄ đều cho cùng hiện tượng vì phản ứng bản chất là phản ứng giữa hai ion Ba²⁺ + SO₄²⁻ → BaSO₄↓.',
            'Thử thêm HCl loãng giúp khẳng định kết tủa là BaSO₄ bền trong acid, phân biệt với các kết tủa trắng dễ tan trong acid.',
          ],
          '',
        ];
      default: {
        const B = lab.benches.sat;
        const map = D.satDatMap || xao((B && B.data && B.data.seed) || D.seed);
        return [
          `Đã nhận biết chính xác cả ba mẫu ẩn: ống X là ${CONG_THUC[map.X]}, ống Y là ${CONG_THUC[map.Y]}, ống Z là ${CONG_THUC[map.Z]}.`,
          [
            'Quỳ tím hoá đỏ giúp tách ngay dung dịch acid H₂SO₄ (pH ≈ 0,6 sau khi nhỏ BaCl₂, vì ion H⁺ không mất đi).',
            'Dung dịch BaCl₂ 0,50 M tạo kết tủa trắng BaSO₄↓ (70,0 mg) ở hai ống chứa SO₄²⁻ (H₂SO₄ và Na₂SO₄), giúp tách muối Na₂SO₄ khỏi NaCl không kết tủa.',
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
    if (b === 'sat') {
      const B = lab.benches.sat;
      B.opts.seed = D.seed;
      lab.reset('sat');
      veSat(B);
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
    if (i === 5) {
      D.examOk = false;
      D.satDatMap = null;
      D.seed = nextSeed(D.seed);
    }
    setBench(i, true);
    if (steps[i].bench) showEq(steps[i].bench);
    shell.save();
    shell.refresh();
    shell.rerenderPanel();
    toast('Đã đặt lại bước: bàn về trạng thái đầu của bước này.');
  }

  function renderCard(i, host) {
    const s = steps[i];
    const done = !!D.done[i];
    const isExam = i === 5;
    const open = isExam ? !!D.examOk : (done || D.reveal[i]); /* Sát hạch: chỉ mở Kết luận sau khi đạt lượt hiện tại; Làm lại đóng lại */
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
        if (i !== 2 || !lab.replay) return;
        const r = latest(2);
        const conc = r ? r.conc : 98;
        S.replaying = true;
        lab.replay('duong', { conc });
        S.at.duong = -1;
        S.replaying = false;
      },
      knob: {
        rows: () => Object.entries(D.rows).flatMap(([step, list]) => list.map((r) => ({ ...r, step: Number(step), id: step + '/' + r.key }))),
        same: (r) => r.step === S.step && r.key === lab.benches[steps[S.step].bench]?.run?.row?.key,
      },
      cols: {
        thuTu: ['Thứ tự pha', (r) => r.thuTu],
        nhietKhoi: ['Nhiệt khối (°C)', (r) => r.nhietKhoi],
        lopMat: ['Lớp mặt (°C)', (r) => r.lopMat],
        anToan: ['Mức an toàn', (r) => r.anToan],
        nongDo: ['Nồng độ H₂SO₄', (r) => r.nongDo],
        mau: ['Màu hỗn hợp', (r) => r.mau],
        cotThan: ['Cột than', (r) => r.cotThan],
        khiHoi: ['Khí và hơi', (r) => r.khiHoi],
        dieuKien: ['Acid · nhiệt độ', (r) => r.dieuKien],
        vSo2: ['Khí SO₂ (mL)', (r) => r.vSo2],
        mauDd: ['Màu dung dịch', (r) => r.mauDd],
        cuCon: ['Mảnh Cu còn lại (g)', (r) => r.cuCon],
        mauThu: ['Mẫu thử', (r) => r.mauThu],
        themBa: ['Thêm BaCl₂', (r) => r.themBa],
        themHcl: ['Thêm HCl', (r) => r.themHcl],
        mBaSo4: ['Khối lượng BaSO₄ (mg)', (r) => r.mBaSo4],
        ongMau: ['Ống mẫu', (r) => r.ongMau],
        quyTim: ['Quỳ tím', (r) => r.quyTim],
        nhanGan: ['Nhãn đã gán', (r) => r.nhanGan],
      },
      nextAction(i) {
        if (i === 0) return { label: 'Quan sát bàn 1 · Pha loãng acid', act: () => pick('pha') };
        if (i === 5) {
          const B = lab.benches.sat;
          const P = lab.proc('sat');
          if (B && B.data && B.data.examSai && !P?.busy) {
            return { label: 'Làm lại để thử đề mới', act: () => lab.rinse('sat') };
          }
          if (P && !P.busy && !(P.run && !P.run.done)) {
            const ch = P.steps.find((s) => !s.done && s.can && s.options);
            if (ch) return { label: ch.label, opts: { bid: 'sat', s: ch }, hint: '', act: () => {} };
          }
          return null;
        }
        const bid = steps[i].bench;
        if (bid && lab.proc(bid)?.rinse?.next && !D.done[i]) {
          const msg = bid === 'pha'
            ? 'Làm lại để chạy lượt còn lại'
            : bid === 'cu'
              ? 'Làm lại để thử nồng độ còn lại'
              : 'Làm lại để thử mức khác';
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
      return i !== 5 || tienHanhXong();
    },
    renderCard,
    renderPanel,
    isDone(i) {
      return !!D.done[i];
    },
  };
}
