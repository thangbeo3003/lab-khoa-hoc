/* BÀI HỌC · CHEM12-07: Thuỷ phân ester trong môi trường acid và base (Hoá 12 · Chương 1 · Bài 1).
   Nối lộ trình 4 bước và MIX với hai bàn thí nghiệm (mt, nhiet) ở cả hai chế độ 2D và 3D. */

import { h, fmt } from '../../shell/shell.js';
import {
  procList, bindSafeArea, vcard, benchCard, tuckHandles, zoomBox,
} from '../../shell/labui.js';
import { createLab } from '../../kit/labset.js';
import {
  meta,
  steps,
  MIX,
  lab as DECL,
  COLS_BUOC,
  VIEC_MT,
  EQ_BUOC_2,
  V_DD,
  V_ESTER_TIEN_HANH,
  V_ESTER_SAT_HACH,
  NHIET_BUOC_2,
  NHIET_DOI_CHUNG,
  TG_BAT_BUOC_BUOC_2,
  DS_NHIET_BUOC_3,
  NHIET_BAT_BUOC_BUOC_3,
  TG_BUOC_3,
  NHIET_SAT_HACH,
  TG_SAT_HACH,
  KY_HIEU_AN,
  seedDauPhien,
  seedMoi,
} from './giao_an.js';

export { meta, steps, MIX };

const flat = new URLSearchParams(location.search).get('mode') === '2d';
const { createLab2d } = flat ? await import('../../flat/labset2d.js') : {};
const BENCH = Object.fromEntries(DECL.benches.map((b) => [b.id, b]));
const TOUR = DECL.benches.map((b) => b.id);

function bangKetQua(list, cols, emptyMsg) {
  if (!list.length) {
    return h('p', {
      class: 'lk-msg',
      text: emptyMsg || 'Chưa có lần chạy nào ở bước này.',
    });
  }
  return h(
    'table',
    { class: 'lk-table', style: 'table-layout:auto;width:100%' },
    h(
      'thead',
      {},
      h(
        'tr',
        {},
        cols.map((c, k) =>
          h('th', { text: c, style: k === 0 ? 'white-space:nowrap' : 'white-space:normal' }),
        ),
      ),
    ),
    h(
      'tbody',
      {},
      list.map((r) =>
        h(
          'tr',
          {},
          (r.cols || [r.cond, r.exp, r.ref, r.ratio]).map((cell, k) =>
            h('td', {
              text: cell ?? '',
              style: k === 0
                ? 'white-space:nowrap;font-weight:600'
                : 'white-space:normal;overflow-wrap:anywhere',
            }),
          ),
        ),
      ),
    ),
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
    lastSeqMt: 0,
    seedSatHach: seedDauPhien(),
  };

  const rows = (i) => D.rows[i] || (D.rows[i] = []);
  const tgDaChay = () => new Set(rows(1).filter((r) => !r.solo).map((r) => r.tg).filter(Boolean));
  const nhietDaChay = () => new Set(rows(2).filter((r) => !r.solo).map((r) => r.nhiet).filter(Boolean));
  const duHaiTgBuoc2 = () => TG_BAT_BUOC_BUOC_2.every((m) => tgDaChay().has(m));
  const duHaiNhietBuoc3 = () => NHIET_BAT_BUOC_BUOC_3.every((t) => nhietDaChay().has(t));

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
  stage.onFrame((dt) => { lab.update(dt); tick(dt); });

  let toastT = 0;
  const toast = (text, sec = 5.5) => {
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
  zoomBox(lab, shell.els.stage); /* Thanh phóng to − % + hiện ở cả hai mode 2D và 3D */

  const laSatHach = (i) => i === 3;
  const luotDatSatHach = () =>
    S.at.mt === 3
    && !lab.benches.mt.rinsing
    && !!lab.benches.mt.data?.datSatHach
    && rows(3).length === KY_HIEU_AN.length
    && rows(3).every((r) => r.dat3);

  /* Khoá bước theo mục 3 của đề: bước 4 chỉ mở khi đã hoàn thành cả bước 2 và bước 3 */
  function canEnter(i) {
    if (i === 3) {
      const xong2 = !!D.done[1] || duHaiTgBuoc2();
      const xong3 = !!D.done[2] || duHaiNhietBuoc3();
      return xong2 && xong3;
    }
    return true;
  }

  const DONE = [
    () => S.moved || S.picks.size > 0,
    () => duHaiTgBuoc2(),
    () => duHaiNhietBuoc3(),
    () => luotDatSatHach(),
  ];

  let shown = null;
  function showEq(id) {
    const b = id && BENCH[id];
    eqCard.hidden = !b;
    if (!b) return;
    const eqTxt = S.step === 3
      ? (luotDatSatHach() ? EQ_BUOC_2 : '')
      : ((steps[S.step] && steps[S.step].eq) ?? b.eq);
    const cond = typeof b.cond === 'function' ? b.cond(lab.benches[id]) : b.cond;
    eqCard.replaceChildren(
      h('small', {}, h('i', { style: `background:${b.color}` }), b.name),
      eqTxt && h('b', { text: eqTxt }),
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

  function check() {
    const i = S.step;
    if (S.replaying || D.done[i] || !DONE[i]()) return;
    D.done[i] = true;
    shell.save();
    shell.refresh();
    if (i === 3) {
      toast('ĐẠT SÁT HẠCH: đã nhận biết đúng cả 3 ống môi trường mất nhãn.');
    }
  }

  function dongBoBangSatHach() {
    const B = lab.benches.mt;
    const sk = B && B.data && B.data.suKien;
    if (!sk || sk.seq === S.lastSeqMt) return;
    S.lastSeqMt = sk.seq;
    if (S.step !== 3) return;
    D.rows[3] = sk.rows.map((r) => ({ ...r, at: Date.now() }));
    const truoc = !!D.done[3];
    shell.save();
    syncTable();
    syncRead();
    if (shown === 'mt') showEq('mt');
    check();
    if (truoc === !!D.done[3]) shell.refresh();
  }

  lab.on('pick', pick);
  lab.on('say', (t) => toast(t, 6));
  lab.on('mark', (_bid, m) => { if (m && m.say) toast(m.say, 6); });

  lab.on('done', (bid, row) => {
    const i = S.step;
    if (S.replaying || steps[i].bench !== bid || !row) return;
    const list = rows(i);
    const item = { ...row, at: Date.now() };
    const idx = list.findIndex((r) => r.key === item.key);
    if (idx >= 0) list[idx] = item;
    else list.push(item);
    if (list.length > 8) list.shift();
    shell.save();
    syncTable();
    syncRead();
    check();
    shell.refresh();
  });

  lab.on('rinse', (bid) => {
    /* Làm lại không bao giờ tự chuyển phần (FINAL CD11b).
       Ở bước 4 Sát hạch (dù sau chấm sai hay sau khi đạt): tăng seed sang đề mới, xoá bảng và đóng Kết luận. */
    if (bid === 'mt' && S.step === 3) {
      S.seedSatHach = seedMoi(S.seedSatHach);
      D.rows[3] = [];
      D.reveal[3] = false;
    }
    shell.save();
    syncTable();
    syncRead();
    if (shown === bid) showEq(bid);
    shell.refresh();
  });

  lab.on('change', (bid) => {
    if (bid === 'mt') dongBoBangSatHach();
    if (shown === bid) showEq(bid);
    if (S.ui && S.ui.bench === bid) {
      syncProc();
      syncRead();
      syncTable();
    }
  });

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
    if (S.acc >= 0.12) {
      S.acc = 0;
      syncRead();
    }
  }

  function readout(i) {
    const b = steps[i].bench;
    if (i === 0) {
      return {
        label: 'Phòng thí nghiệm hôm nay có',
        big: '2',
        unit: 'bàn thí nghiệm',
        cells: [
          ['Bàn 1', `3 môi trường · ${NHIET_BUOC_2} °C`],
          ['Bàn 2', `H₂SO₄ · ${DS_NHIET_BUOC_3[0]}–${DS_NHIET_BUOC_3[DS_NHIET_BUOC_3.length - 1]} °C`],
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
    if (ui && ui.table && ui.bench) {
      const cols = COLS_BUOC[S.step] || BENCH[ui.bench].cols;
      const msg = S.step === 3
        ? `Ngâm 3 ống X, Y, Z ở ${NHIET_SAT_HACH} °C trong ${TG_SAT_HACH} phút rồi gán nhãn để ghi nhận kết quả.`
        : S.step === 2
          ? `Chọn nhiệt độ cốc nước và ngâm ống thí nghiệm ${TG_BUOC_3} phút để ghi nhận kết quả.`
          : `Chọn mốc thời gian và ngâm 3 ống ở ${NHIET_BUOC_2} °C để ghi nhận kết quả.`;
      ui.table.replaceChildren(bangKetQua(rows(S.step), cols, msg));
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
    const moTa = id === 'mt' && S.step === 3
      ? `Ba ống X, Y, Z chứa sẵn ${fmt(V_DD, 1)} mL mẫu mất nhãn. Hút thêm ${fmt(V_ESTER_SAT_HACH, 1)} mL CH₃COOC₂H₅, lắc đều và ngâm cốc nước ${NHIET_SAT_HACH} °C trong ${TG_SAT_HACH} phút.`
      : b.text;
    return h(
      'p',
      { class: 'lk-where' },
      h('i', { class: 'lk-dot', style: `background:${b.color}` }),
      h('span', {}, h('b', { text: b.name + '. ' }), moTa, b.note ? ' ' + b.note : ''),
    );
  };

  /* Câu Kết luận chép đúng nguyên văn từ mục 8 của bảng thiết kế thiet_ke_bai/CHEM12-07.md */
  function conclusion(i) {
    switch (i) {
      case 0:
        return [
          `Phòng thí nghiệm gồm hai bàn khảo sát phản ứng thuỷ phân CH₃COOC₂H₅ bằng cách đun cách thuỷ: bàn 1 so ba môi trường (H₂O, H₂SO₄, NaOH) ở ${NHIET_BUOC_2} °C, bàn 2 so ảnh hưởng nhiệt độ (${NHIET_DOI_CHUNG} °C, ${NHIET_BAT_BUOC_BUOC_3[0]} °C, ${NHIET_BAT_BUOC_BUOC_3[1]} °C) trong môi trường H₂SO₄.`,
          [
            `Mỗi ống chứa sẵn ${fmt(V_DD, 1)} mL dung dịch môi trường; khi thêm ${fmt(V_ESTER_TIEN_HANH, 1)} mL CH₃COOC₂H₅ nhẹ hơn nước sẽ tách lớp ở trên.`,
            'Hoá chất sau thí nghiệm đổ vào cốc thải trước khi rửa dưới vòi và tráng nước cất.',
          ],
          '',
        ];
      case 1:
        return [
          'Với 2,00 mL CH₃COOC₂H₅ ngâm ở 60 °C, tốc độ mỏng đi của lớp ester giảm theo thứ tự NaOH > H₂SO₄ > H₂O (sau 5 phút còn 0,75 mL < 1,23 mL < 1,98 mL); sau 15 phút ống NaOH mất hết lớp ester (0,00 mL), ống H₂SO₄ tiến dần tới cân bằng, vẫn còn lớp ester (0,80 mL), còn ống H₂O gần như giữ nguyên (1,94 mL).',
          [
            'Trong dung dịch NaOH dư, phản ứng xà phòng hoá xảy ra một chiều nên toàn bộ CH₃COOC₂H₅ chuyển hết thành CH₃COONa và C₂H₅OH tan vào nước.',
            'Trong dung dịch H₂SO₄, H⁺ xúc tác cho phản ứng thuận nghịch nên H₂SO₄ tiến dần tới cân bằng, vẫn còn lớp ester; ống H₂O chỉ có rất ít H⁺, OH⁻ nên hầu như chưa thuỷ phân.',
          ],
          '',
        ];
      case 2:
        return [
          'Sau 15 phút trong cùng dung dịch H₂SO₄ 2 M với 2,00 mL CH₃COOC₂H₅ ban đầu, lớp ester còn 0,80 mL khi ngâm ở 60 °C, mỏng hơn rõ rệt so với 1,36 mL ở 40 °C (1,04 mL nếu thử ở 50 °C) và 1,72 mL ở ống đối chứng 25 °C.',
          [
            'Hạ nhiệt độ từ 60 °C xuống 40 °C làm tốc độ thuỷ phân CH₃COOC₂H₅ chậm đi rõ rệt: lượng ester đã thuỷ phân sau 15 phút ở 40 °C (0,64 mL) chỉ bằng hơn một nửa ở 60 °C (1,20 mL).',
            'Cần đun cách thuỷ dưới điểm sôi 77,1 °C của CH₃COOC₂H₅ để vừa tăng tốc độ phản ứng vừa tránh bay hơi mạnh và bắt cháy.',
          ],
          '',
        ];
      default:
        return [
          'Sau 12 phút ngâm ở 65 °C với 1,50 mL CH₃COOC₂H₅ ban đầu, ba môi trường tách biệt rõ: ống NaOH thuỷ phân một chiều mất hết lớp ester (0,00 mL), ống H₂SO₄ thuỷ phân thuận nghịch còn lớp mỏng 0,58 mL, còn ống H₂O hầu như không đổi (còn 1,43 mL).',
          [
            'Dựa vào sự biến mất hoàn toàn hay chỉ mỏng đi một phần của lớp ester phía trên, phân biệt được môi trường kiềm, acid và nước trung tính mà không cần thuốc thử chỉ thị.',
          ],
          '',
        ];
    }
  }

  function cauHinhBanMt(satHach) {
    VIEC_MT.buoc2.forEach((sid) => lab.enable('mt', sid, !satHach));
    VIEC_MT.buoc4.forEach((sid) => lab.enable('mt', sid, !!satHach));
  }

  function setBench(i, force) {
    const b = steps[i].bench;
    if (!b) return;
    if (!force && S.at[b] === i) return;
    const prevAt = S.at[b];
    S.at[b] = i;

    if (b === 'mt') {
      if (i === 1) {
        cauHinhBanMt(false);
        lab.setup('mt', { step: 1, satHach: false });
      } else if (i === 3) {
        if (force && prevAt === 3) {
          S.seedSatHach = seedMoi(S.seedSatHach);
        }
        D.rows[3] = [];
        D.reveal[3] = false;
        cauHinhBanMt(true);
        lab.setup('mt', {
          step: 3,
          satHach: true,
          laySeed: () => S.seedSatHach,
        });
      }
    } else if (b === 'nhiet') {
      lab.setup('nhiet', { step: 2 });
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
    setBench(i, true);
    if (shown) showEq(shown);
    shell.save();
    shell.refresh();
    shell.rerenderPanel();
    toast(
      i === 3
        ? 'Đã đặt lại Sát hạch: 3 ống X, Y, Z đã được xáo sang bộ mẫu mới.'
        : 'Đã đặt lại màn về trạng thái ban đầu.',
    );
  }

  function renderCard(i, host) {
    const s = steps[i];
    const done = !!D.done[i];
    const cham = laSatHach(i);
    const open = cham ? luotDatSatHach() : (done || !!D.reveal[i]);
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
        /* Bước 4 Sát hạch không có nút Hiện kết luận trước khi đạt */
        !cham && !open && h('button', {
          class: 'lk-btn is-pri',
          type: 'button',
          onclick: () => {
            D.reveal[i] = true;
            shell.save();
            shell.refresh();
          },
        }, 'Hiện kết luận'),
        h('button', { class: 'lk-btn', type: 'button', onclick: () => resetStep(i) }, 'Đặt lại bước này'),
        done && !shell.uxMix && i < steps.length - 1 && canEnter(i + 1) && h('button', {
          class: 'lk-btn',
          type: 'button',
          onclick: () => shell.go(i + 1),
        }, `Sang bước ${i + 2} ›`),
      ),
    );
    requestAnimationFrame(syncInsets);
  }

  return {
    lab,
    state: S,
    canEnter,
    mix: {
      bid: () => steps[S.step].bench,
      reset: resetStep,
      /* Màn Giải thích (giai.buoc = 1) dựng lại lượt gần nhất của bước 2 trên bàn mt */
      replay(i) {
        if (i !== 1 || !lab.replay) return;
        const r = latest(1);
        if (!r || !r.level) return;
        S.replaying = true;
        cauHinhBanMt(false);
        lab.setup('mt', { step: 1, satHach: false });
        lab.replay('mt', r.level);
        S.at.mt = -1;
        S.replaying = false;
      },
      knob: {
        rows: () => Object.entries(D.rows).flatMap(([st, list]) =>
          (list || []).map((r) => ({
            ...r,
            step: Number(st),
            id: `${st}/${r.key}/${r.nhanChon || ''}/${r.ketQua || ''}`,
          })),
        ),
        same: (r) => {
          if (r.step !== S.step) return false;
          if (S.step === 1) return r.key === lab.benches.mt?.data?.lastKey;
          if (S.step === 2) return r.key === lab.benches.nhiet?.data?.lastKey;
          if (S.step === 3) return r.ong === `Ống ${lab.benches.mt?.data?.vuaGan || 'Z'}`;
          return false;
        },
      },
      compareRows: (list) => {
        if (S.step === 3) return [];
        const bid = steps[S.step]?.bench;
        if (!bid || !lab.benches[bid]?.data?.lastKey) return [];
        return list.slice(-2);
      },
      cols: {
        thoiGian: [`Thời gian (${NHIET_BUOC_2} °C)`, (r) => r.thoiGian || '–'],
        ongNuoc: ['Ống H₂O (mL ester)', (r) => r.ongNuoc || '–'],
        ongAcid: ['Ống H₂SO₄ (mL ester)', (r) => r.ongAcid || '–'],
        ongBase: ['Ống NaOH (mL ester)', (r) => r.ongBase || '–'],
        nhietDo: [`Nhiệt độ (${TG_BUOC_3} phút)`, (r) => r.nhietDo || '–'],
        doiChung: [`Đối chứng ${NHIET_DOI_CHUNG} °C`, (r) => r.doiChung || '–'],
        thiNghiem: ['Ống thí nghiệm', (r) => r.thiNghiem || '–'],
        daGiam: ['Lượng ester đã giảm', (r) => r.daGiam || '–'],
        ong: ['Ống', (r) => r.ong || '–'],
        sau12Phut: [`Sau ${TG_SAT_HACH} phút (${NHIET_SAT_HACH} °C)`, (r) => r.sau12Phut || '–'],
        nhanChon: ['Nhãn đã chọn', (r) => r.nhanChon || '—'],
        ketQua: ['Kết quả', (r) => r.ketQua ?? ''],
      },
      nextAction(i) {
        if (i === 0) return { label: 'Quan sát bàn 1 · Môi trường thuỷ phân', act: () => pick('mt') };
        if (i === 3) {
          const B = lab.benches.mt;
          const P = lab.proc('mt');
          if (B && B.data && B.data.khoaSatHach && !P?.busy) {
            return { label: 'Làm lại để thử đề mới', act: () => lab.rinse('mt') };
          }
          if (P && !P.busy && !(P.run && !P.run.done)) {
            const ch = P.steps.find((s) => !s.done && s.can && s.options);
            if (ch) return { label: ch.label, opts: { bid: 'mt', s: ch }, hint: '', act: () => {} };
          }
          return null;
        }
        const bid = steps[i].bench;
        if (bid && !D.done[i] && lab.proc(bid)?.rinse?.next) {
          if (i === 1) {
            const con = TG_BAT_BUOC_BUOC_2.find((m) => !tgDaChay().has(m));
            return {
              label: con ? `Rửa ống để chạy mốc ${con} phút` : 'Rửa ống để chạy mốc còn lại',
              act: () => lab.rinse(bid),
            };
          }
          if (i === 2) {
            const con = NHIET_BAT_BUOC_BUOC_3.find((t) => !nhietDaChay().has(t));
            return {
              label: con ? `Rửa ống để thử mức ${con} °C` : 'Rửa ống để thử mức nhiệt còn lại',
              act: () => lab.rinse(bid),
            };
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
      setBench(i, false);
      focus(i === 0 ? S.tour : steps[i].bench);
      if (i === 0 && !Object.keys(S.thumbs).length) setTimeout(makeThumbs, 400);
    },
    renderCard,
    renderPanel,
    isDone: (i) => !!D.done[i],
  };
}
