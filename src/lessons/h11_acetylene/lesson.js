/* Nối lộ trình 6 bước và khung MIX của bài CHEM11-32 (Điều chế và thử tính chất của acetylene) với ba bàn thí nghiệm.
   Quản lý trạng thái hoàn thành từng bước, khoá bước theo DEFINE_UX_BAI_HOC 3c.6, đổi seed Sát hạch và bảng kết quả. */

import { h, fmt } from '../../shell/shell.js';
import { procList, resultTable, bindSafeArea, vcard, benchCard, tuckHandles, zoomBox } from '../../shell/labui.js';
import { createLab } from '../../kit/labset.js';
import { meta, steps, MIX, lab as DECL, mDatDenBan } from './giao_an.js';
import { MUC_M_SAT, RANGE_V_SAT, THUOC_THU, seedMoi, seedDauPhien, vC2H2TheoGam, soMolCaC2 } from './model.js';

export { meta, steps, MIX };

const flat = new URLSearchParams(location.search).get('mode') === '2d';
const { createLab2d } = flat ? await import('../../flat/labset2d.js') : {};
const BENCH = Object.fromEntries(DECL.benches.map((b) => [b.id, b]));
const TOUR = DECL.benches.map((b) => b.id);

const VIEC_DIEU_CHE_B2 = ['lapPheu', 'lapRua', 'lapThu', 'chonTocDo', 'nhoNuoc'];
const VIEC_DIEU_CHE_B6 = ['chonTheTich', 'chayKiemChung'];
const VIEC_SUC_B3 = ['chonThuocThu3', 'layBr2', 'layKmno4', 'sucKhi3'];
const VIEC_SUC_B4 = ['layTol4', 'sucKhi4'];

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
    satVuaDat: null,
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
      const tt = THUOC_THU[lab.benches.suc_khi.level.thuocThu || 'Br2'] || THUOC_THU.Br2;
      return [tt.eq, steps[2].cond];
    }
    if (S.step === 5) {
      const m = mDatDenBan(lab.benches.dieu_che);
      const eq = S.satVuaDat ? 'CaC₂ + 2H₂O → C₂H₂↑ + Ca(OH)₂' : '';
      return [eq, steps[5].cond.replace('mẫu đất đèn', `Mẫu ${fmt(m, 2)} g đất đèn`)];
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

  lab.on('pick', pick);
  lab.on('say', toast);
  lab.on('mark', (_bid, m) => {
    if (m.say) toast(m.say);
  });

  lab.on('rinse', (bid) => {
    if (bid === 'dot') {
      const B = lab.benches.dot;
      B.switch('funnel', false);
      B.ngonLua('flask', 0);
      B.data.pheuMo = false;
      B.data.tiaChay = false;
    }
    if (bid === 'dieu_che' && S.step === 5) {
      S.satSeed = seedMoi(S.satSeed);
      S.satVuaDat = null;
      lab.benches.dieu_che.opts.seed = S.satSeed;
      lab.setWant('dieu_che', 'chonTheTich', RANGE_V_SAT.def);
    }
  });

  lab.on('change', (bid) => {
    if (shown === bid) showEq(bid);
    if (S.ui && S.ui.bench === bid) syncProc();
    if (bid === 'dieu_che' && S.step === 5 && !lab.benches.dieu_che.rinsing) {
      shell.refresh();
    }
  });

  function ghiDongKetQua(i, row) {
    row.at = Date.now();
    const list = rows(i);
    const at = list.findIndex((r) => r.key === row.key);
    if (at >= 0) list[at] = row;
    else list.push(row);
    if (list.length > 8) list.shift();
    shell.save();
    syncTable();
  }

  /* Bước 5 hoàn tất khi học sinh đã khoá phễu và đậy nắp tắt đèn cồn (tatDen5) */
  BENCH.dot.onDotHoanTat = (B) => {
    if (S.step !== 4) return;
    const row = BENCH.dot.chem.row(B);
    ghiDongKetQua(4, row);
    check();
    shell.refresh();
    toast('Hoàn tất lượt đốt C₂H₂: đã khoá phễu tắt lửa đầu ống và đậy nắp tắt đèn cồn an toàn.');
  };

  lab.on('done', (bid, row) => {
    const i = S.step;
    if (steps[i].bench !== bid || !row) return;
    ghiDongKetQua(i, row);
    if (i === 5) {
      if (row.dat) {
        S.satVuaDat = row;
        check();
        showEq(shown);
        shell.refresh();
        toast(`ĐẠT: mẫu ${fmt(row.m, 2)} g đất đèn thu được ${fmt(row.vThuc, 1)} mL C₂H₂ (khớp dự đoán ${fmt(row.vDuDoan, 0)} mL).`);
      } else {
        S.satVuaDat = null;
        showEq(shown);
        syncProc();
        shell.refresh();
        toast('Chưa đúng. Bấm Làm lại để thử đề mới.');
      }
      return;
    }
    const was = !!D.done[i];
    check();
    if (was) shell.refresh();
    if (i === 1) {
      toast(`Xong lượt ${row.cond}: thu hết ${row.ratio} C₂H₂ sạch sau ${row.exp} (tốc độ TB ${row.ref}).`);
    } else if (i === 2 || i === 3) {
      const hienTuong = row.ref ? row.ref[0].toLowerCase() + row.ref.slice(1) : '';
      toast(`Xong lượt ${row.cond}: ống sục C₂H₂ ${hienTuong}.`);
    }
  });

  const distinct = (i) => new Set(rows(i).map((r) => r.key)).size;
  const DONE = [
    () => S.moved || S.picks.size > 0,
    () => distinct(1) >= 2,
    () => distinct(2) >= 2,
    () => rows(3).length >= 1,
    () => rows(4).length >= 1,
    () => rows(5).some((r) => r.dat === true),
  ];

  function check() {
    const i = S.step;
    if (D.done[i] || !DONE[i]()) return;
    D.done[i] = true;
    shell.save();
    shell.refresh();
  }

  /* Khoá bước theo DEFINE_UX_BAI_HOC 3c.6: riêng Phần 3 khoá tới khi xong bước 2; Phần 4 mở tự do; Phần 5 mở khi xong bước 2, 3, 4, 5 */
  function canEnter(i) {
    if (i <= 1) return true;
    if (i >= 2 && i <= 4) return !!D.done[1];
    return !!(D.done[1] && D.done[2] && D.done[3] && D.done[4]);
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
          ['Nguồn khí', 'CaC₂ + H₂O'],
          ['Rửa sạch khí', 'CuSO₄ 0,10 M'],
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
          'Phòng thí nghiệm gồm 3 bàn: bàn 1 lắp bộ điều chế, rửa sạch và thu khí C₂H₂ từ đất đèn; bàn 2 dẫn dòng khí C₂H₂ sạch sục qua Br₂, KMnO₄ và [Ag(NH₃)₂]OH có ống đối chứng; bàn 3 đuổi không khí và đốt tia C₂H₂ ở đầu ống dẫn vuốt nhọn.',
          [
            'Bình rửa CuSO₄ 0,10 M giữ lại H₂S và PH₃ để khí C₂H₂ thu được sạch.',
            'Các ống đối chứng giữ nguyên màu để xác nhận hiện tượng là do phản ứng với C₂H₂.',
          ],
          '',
        ];
      case 1:
        return [
          'Từ 0,32 g đất đèn (80 % CaC₂, tức 0,256 g hay 3,994 mmol CaC₂) cần đúng 0,144 mL H₂O để phản ứng hết, nên cả hai mức mở khoá đều thu được 99,0 mL khí C₂H₂ sạch sau khi qua bình rửa CuSO₄ 0,10 M; nhỏ chậm (0,0125 mL/s) sinh hết khí trong 11,5 s (8,60 mL/s) với dòng bọt êm, còn nhỏ nhanh (0,0375 mL/s) rút ngắn còn 3,8 s (25,80 mL/s) nhưng làm bình sủi dữ dội và toả nhiệt mạnh.',
          [
            'Tốc độ nhỏ H₂O quyết định tốc độ sinh khí trong lúc còn CaC₂ (phần H₂O nhỏ dư sau mốc 0,144 mL không sinh thêm khí), còn tổng thể tích C₂H₂ cuối cùng do lượng CaC₂ quyết định.',
            'Bình rửa CuSO₄ 0,10 M giữ lại cả H₂S và PH₃ sinh ra từ tạp chất trong đất đèn kĩ thuật để khí thu được sạch và không làm sai lệch các phép thử phía sau.',
          ],
          '',
        ];
      case 2:
        return [
          'Ngay ở 25 °C, dòng khí C₂H₂ sạch làm mất màu cam của 2,0 mL nước Br₂ 0,05 M và làm mất màu tím của 2,0 mL dung dịch KMnO₄ 0,01 M kèm kết tủa nâu đen MnO₂ (1,74 mg), trong khi các ống đối chứng không sục khí giữ nguyên màu ban đầu.',
          [
            'Liên kết ba của C₂H₂ chứa hai liên kết π kém bền nên dễ tham gia phản ứng cộng với Br₂ (tối đa tỉ lệ 1 : 2 tạo C₂H₂Br₄) và dễ bị KMnO₄ oxi hoá không hoàn toàn ở nhiệt độ thường.',
            'Ống đối chứng giữ nguyên màu xác nhận thuốc thử đổi màu là do phản ứng với C₂H₂.',
          ],
          '',
        ];
      case 3:
        return [
          'Khi sục khí C₂H₂ sạch vào 2,0 mL dung dịch [Ag(NH₃)₂]OH 0,05 M không màu ở 25 °C, ống thí nghiệm xuất hiện ngay kết tủa vàng C₂Ag₂ (11,99 mg), còn ống đối chứng không sục khí vẫn trong suốt.',
          [
            'Hai nguyên tử H gắn trực tiếp vào nguyên tử carbon liên kết ba của HC≡CH linh động hơn H của alkene và alkane, nên bị thế bởi ion Ag⁺ trong môi trường NH₃.',
            'Kết tủa C₂Ag₂ khi khô dễ nổ khi va chạm nên phải giữ ẩm, còn thuốc thử [Ag(NH₃)₂]OH chỉ pha ngay trước khi dùng.',
          ],
          '',
        ];
      case 4:
        return [
          'Sau khi dòng C₂H₂ đuổi sạch không khí khỏi bình cầu và ống dẫn, tia khí C₂H₂ cháy ở đầu ống vuốt nhọn trong không khí với ngọn lửa vàng sáng chói và bốc khói đen muội than ở chóp lửa; khi khoá phễu ngừng cấp khí thì ngọn lửa tắt.',
          [
            'C₂H₂ có hàm lượng carbon rất cao (92,3 % khối lượng) nên ngoài không khí thường O₂ không cấp kịp để đốt cháy hết carbon, phần carbon chưa cháy hết tạo hạt muội than nóng sáng màu vàng rồi thoát ra thành khói đen.',
            'Đuổi hết không khí trước khi châm lửa là thao tác an toàn bắt buộc vì hỗn hợp C₂H₂ với không khí nổ mạnh khi bắt lửa.',
          ],
          '',
        ];
      default: {
        const mMac = MUC_M_SAT[1];
        const r = S.satVuaDat || latest(5, (x) => x.dat) || {
          m: mMac,
          nCaC2: soMolCaC2(mMac),
          vThuc: vC2H2TheoGam(mMac),
        };
        const mStr = fmt(r.m, 2);
        return [
          `Mẫu ${mStr} g đất đèn (80 % CaC₂) chứa ${fmt(r.nCaC2, 3)} mmol CaC₂, phản ứng hết với H₂O dư theo tỉ lệ 1 : 1 thu được ${fmt(r.vThuc, 1)} mL khí C₂H₂ ở 25 °C, 1 bar (khớp dự đoán trong ngưỡng ±2,0 mL).`,
          [
            `Thể tích C₂H₂ thu được tỉ lệ thuận với khối lượng CaC₂ nguyên chất trong mẫu đất đèn (tăng từ 0,32 g ở Thiết lập sang ${mStr} g thì thể tích đổi theo đúng tỉ lệ m / 0,32).`,
          ],
          '',
        ];
      }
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
      S.satSeed = seedMoi(S.satSeed);
      S.satVuaDat = null;
    }
    setBench(i, true);
    showEq(shown);
    shell.save();
    shell.refresh();
    shell.rerenderPanel();
    toast('Đã đặt lại bước: bàn về trạng thái đầu của bước này.');
  }

  function renderCard(i, host) {
    const s = steps[i];
    const done = !!D.done[i];
    const open = i === 5 ? !!S.satVuaDat : done || !!D.reveal[i];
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
          i !== 5 &&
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

    if (b === 'dieu_che') {
      const laSat = i === 5;
      VIEC_DIEU_CHE_B2.forEach((sid) => lab.enable('dieu_che', sid, !laSat));
      VIEC_DIEU_CHE_B6.forEach((sid) => lab.enable('dieu_che', sid, laSat));
      if (laSat) {
        S.satVuaDat = null;
        lab.setWant('dieu_che', 'chonTheTich', RANGE_V_SAT.def);
        lab.setup('dieu_che', { step: 5, seed: S.satSeed });
      } else {
        lab.setup('dieu_che', { step: 1, seed: null });
      }
      return;
    }

    if (b === 'suc_khi') {
      const laAg = i === 3;
      VIEC_SUC_B3.forEach((sid) => lab.enable('suc_khi', sid, !laAg));
      VIEC_SUC_B4.forEach((sid) => lab.enable('suc_khi', sid, laAg));
      lab.setup('suc_khi', { step: i, seed: null });
      return;
    }

    lab.setup('dot', { step: 4, seed: null });
  }

  const COLS_MIX = {
    b2_c1: ['Tốc độ nhỏ H₂O', (r) => r.cond],
    b2_c2: ['Thời gian sinh hết khí', (r) => r.exp],
    b2_c3: ['Tốc độ khí TB', (r) => r.ref],
    b2_c4: ['Thể tích C₂H₂ cuối', (r) => r.ratio],
    b3_c1: ['Thuốc thử (2,0 mL)', (r) => r.cond],
    b3_c2: ['Ống đối chứng', (r) => r.exp],
    b3_c3: ['Ống sục C₂H₂', (r) => r.ref],
    b3_c4: ['Lượng sản phẩm tính', (r) => r.ratio],
    b4_c1: ['Mẫu thử (2,0 mL)', (r) => r.cond],
    b4_c2: ['Ống đối chứng', (r) => r.exp],
    b4_c3: ['Ống sục C₂H₂', (r) => r.ref],
    b4_c4: ['Kết tủa C₂Ag₂ (mg)', (r) => r.ratio],
    b5_c1: ['Trạng thái đuổi khí', (r) => r.cond],
    b5_c2: ['% khối lượng C', (r) => r.exp],
    b5_c3: ['Màu ngọn lửa', (r) => r.ref],
    b5_c4: ['Khói muội than', (r) => r.ratio],
    b6_c1: ['Đất đèn (80 % CaC₂)', (r) => r.cond],
    b6_c2: ['V dự đoán (mL)', (r) => r.exp],
    b6_c3: ['V thu được (mL)', (r) => r.ref],
    b6_c4: ['Kết quả', (r) => r.ratio],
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
        const r = b && latest(i);
        if (!r || !lab.replay) return;
        if (i === 1) {
          lab.preset('dieu_che', [
            ['lapPheu'],
            ['lapRua'],
            ['lapThu'],
            ['chonTocDo', r.tocDo === 'nhanh' ? 1 : 0],
            ['nhoNuoc'],
          ]);
          S.at.dieu_che = -1;
          return;
        }
        lab.replay(b, r.level);
        S.at[b] = -1;
      },
      knob: {
        rows: () => Object.entries(D.rows).flatMap(([st, list]) => list.map((r) => ({ ...r, step: Number(st), id: st + '/' + r.key }))),
        same: (r) => r.step === S.step && r.key === lab.benches[steps[S.step].bench]?.run?.row?.key,
      },
      compareRows: (rs) => rs.slice(-2),
      cols: COLS_MIX,
      nextAction(i) {
        if (i === 0) return { label: 'Quan sát bàn điều chế C₂H₂', act: () => pick('dieu_che') };
        const bid = steps[i].bench;
        if (bid && lab.proc(bid)?.rinse?.next) {
          return { label: 'Làm lại: đổ vào cốc thải, rửa ở vòi, tráng nước cất', act: () => lab.rinse(bid) };
        }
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
