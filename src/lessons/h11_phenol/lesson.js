// Bài CHEM11-42 · Phenol: phản ứng thế ở vòng benzene (Hoá 11 · Chương 5 · Bài 21).
// Tệp này nối 4 bước của bài với 2 bàn thí nghiệm khai trong giao_an.js, chạy chung cho cả 2D và 3D.
import { h, fmt } from '../../shell/shell.js';
import { procList, bindSafeArea, vcard, benchCard, tuckHandles, zoomBox } from '../../shell/labui.js';
import { createLab } from '../../kit/labset.js';
import {
  meta, steps, MIX, lab as DECL,
  V_MAU_ML, C_PHENOL, C_BR2, TI_LE_BR2, N_PHENOL, GIOT_VUA_DU,
  GIOT_BUOC_2, GIOT_BUOC_4,
  GIOI_HAN_DONG, THOI_GIAN_TOAST, CHU_KY_DOC,
  molPhenolTuV, giotVuaDu, xao, nho, datDich, duBr2, hienTuongOng,
} from './giao_an.js';

export { meta, steps, MIX };

const flat = new URLSearchParams(location.search).get('mode') === '2d';
const { createLab2d } = flat ? await import('../../flat/labset2d.js') : {};
const BENCH = Object.fromEntries(DECL.benches.map((b) => [b.id, b]));
const TOUR = DECL.benches.map((b) => b.id);

function bangKetQua(list, cols) {
  if (!list.length) {
    return h('p', { class: 'lk-msg', text: 'Chưa có đợt nhỏ nào. Mỗi đợt nhỏ xong sẽ ghi hiện tượng của ống vào đây.' });
  }
  return h('table', { class: 'lk-table' },
    h('thead', {}, h('tr', {}, cols.map((c) => h('th', { text: c })))),
    h('tbody', {}, list.map((r) => h('tr', {},
      h('td', { text: r.ong }),
      h('td', { text: r.giot }),
      h('td', { text: r.hienTuong })))));
}

export function createLesson(shell) {
  const lab = (flat ? createLab2d : createLab)(shell.els.stage, DECL);
  const stage = lab.stage;
  import('../../kiem/kiem_bo_cuc.js').then((m) => m.ganKiemBoCuc(lab));
  shell.els.stage.closest('.lk').classList.add('is-v3');

  const taoSeed = (khac = 0) => {
    let s = ((Date.now() & 0x3fffffff) ^ Math.floor(Math.random() * 0x7ffffffe)) + 1;
    while (s === khac) s = Math.floor(Math.random() * 0x7ffffffe) + 1;
    return s;
  };

  const D = shell.state.data;
  D.done = D.done || {};
  D.reveal = D.reveal || {};
  D.picks = D.picks || [];
  D.rows = D.rows || {};
  D.rowSeq = D.rowSeq || 0;
  D.maxGiot2 = D.maxGiot2 || 0;
  D.seenNitro = !!D.seenNitro;
  D.lastLog2 = D.lastLog2 || null;
  D.vDat4 = D.vDat4 || null;
  try {
    if (!sessionStorage.getItem('chem11_42_phien')) {
      sessionStorage.setItem('chem11_42_phien', '1');
      if (!D.done[3]) D.seed4 = taoSeed(D.seed4);
    }
  } catch { /* bỏ qua nếu trình duyệt chặn sessionStorage */ }
  if (!D.seed4) D.seed4 = taoSeed(0);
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
    replaying: false,
    seen: { br: 0, nitro: 0 },
    curLog: [],
    thumbs: {},
  };
  const rows = (i) => D.rows[i] || (D.rows[i] = []);
  const moBuoc4 = () => !!D.done[1];

  let shown = null;
  let cam0 = null;
  let toastT = 0;

  const eqCard = h('div', { class: 'lk-eqcard is-bottom', hidden: true });
  const toastEl = h('div', { class: 'lk-toast', hidden: true, role: 'status' });
  const resetBtn = h('button', { class: 'lk-btn lk-reset', type: 'button', hidden: true, onclick: () => stage.resetView() }, '⟲ Về góc chuẩn');
  shell.els.stage.append(eqCard, toastEl, resetBtn);

  const toast = (text) => {
    if (S.replaying || !text) return;
    toastEl.textContent = text;
    toastEl.hidden = false;
    toastT = THOI_GIAN_TOAST;
  };

  const tagBtn = h('button', {
    class: 'lk-btn lk-act is-on',
    type: 'button',
    'aria-pressed': 'true',
    onclick: () => {
      S.tags = !S.tags;
      tagBtn.classList.toggle('is-on', S.tags);
      tagBtn.setAttribute('aria-pressed', String(S.tags));
      lab.setNames(S.tags);
    },
  }, 'Tên dụng cụ');
  shell.els.actions.append(tagBtn);

  const syncInsets = bindSafeArea(shell, stage, () => (eqCard.hidden ? 0 : eqCard.offsetHeight));
  tuckHandles(shell, () => requestAnimationFrame(() => syncInsets()));
  zoomBox(lab, shell.els.stage); /* 04/12: 2D cũng phóng to, dời khung được (LOGIC_FINAL 5.20) nên thanh − % + hiện ở cả hai mode */

  function makeThumbs() {
    if (S.step !== 0 || shown || cam0) return;
    const ins = syncInsets.insets();
    TOUR.forEach((id) => { S.thumbs[id] = lab.snapshot(id, ins); });
    lab.view('all', true);
    shell.rerenderPanel();
  }
  setTimeout(makeThumbs, 1200);
  setTimeout(makeThumbs, 4200);

  stage.setMoveHandler((moved) => {
    cam0 = moved ? stage.camera.position.clone() : null;
    resetBtn.hidden = true;
  });
  stage.onFrame((dt) => {
    lab.update(dt);
    tick(dt);
  });

  function showEq(id) {
    const b = id && BENCH[id];
    eqCard.hidden = !b;
    if (!b) return;
    const cond = typeof b.cond === 'function' ? b.cond(lab.benches[id]) : b.cond;
    eqCard.replaceChildren(
      h('small', {}, h('i', { style: `background:${b.color}` }), b.name),
      h('b', { text: b.eq }),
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

  const DONE = [
    () => S.moved || S.picks.size > 0,
    () => nho(D.maxGiot2 || 0, N_PHENOL).conBr2 > 0,
    () => !!D.seenNitro,
    () => rows(3).some((r) => r.seed === D.seed4 && datDich(r.tongGiot, r.vMl || xao(D.seed4))),
  ];

  function check() {
    const i = S.step;
    if (S.replaying || D.done[i] || !DONE[i]()) return;
    D.done[i] = true;
    if (i === 3) D.vDat4 = xao(D.seed4);
    shell.save();
    shell.refresh();
  }

  const pushRow = (i, r) => {
    const list = rows(i);
    list.push({ id: ++D.rowSeq, step: i, at: Date.now(), ...r });
    while (list.length > GIOI_HAN_DONG) {
      const idx = list.findIndex((x) => !(i === 3 && datDich(x.tongGiot, x.vMl || xao(D.seed4))));
      list.splice(idx >= 0 ? idx : 0, 1);
    }
  };

  lab.on('pick', pick);
  lab.on('say', toast);
  lab.on('mark', (_bid, m) => { if (m.say) toast(m.say); });
  lab.on('rinse', (bid) => {
    if (bid !== 'br' || S.replaying) return;
    S.curLog = [];
    if (S.step === 3) {
      D.seed4 = taoSeed(D.seed4);
      lab.benches.br.opts.seed = D.seed4;
      D.done[3] = false;
      D.reveal[3] = false;
      D.vDat4 = null;
      D.rows[3] = [];
      if (D.mix && D.mix.pin) delete D.mix.pin['3.0'];
      shell.save();
      syncTable();
      shell.refresh();
    }
  });
  lab.on('change', (bid) => {
    const B = lab.benches[bid];
    if (bid === 'br' && B.data.last && B.data.last.n > S.seen.br) {
      S.seen.br = B.data.last.n;
      if (!S.replaying) {
        const i = S.step;
        const { them, tongGiot } = B.data.last;
        const opts = i === 3 ? GIOT_BUOC_4 : GIOT_BUOC_2;
        const kOpt = Math.max(0, opts.indexOf(them));
        S.curLog.push([i === 3 ? 'giot4' : 'giot2', kOpt], [i === 3 ? 'nho4' : 'nho2']);
        if (i === 1) {
          D.maxGiot2 = Math.max(D.maxGiot2 || 0, tongGiot);
          D.lastLog2 = [...S.curLog];
          pushRow(1, {
            laPhenol: true,
            tongGiot,
            ong: 'C₆H₅OH',
            giot: `${tongGiot} giọt`,
            hienTuong: hienTuongOng(tongGiot, N_PHENOL),
          });
          pushRow(1, {
            laPhenol: false,
            tongGiot,
            ong: 'Nước cất',
            giot: `${tongGiot} giọt`,
            hienTuong: hienTuongOng(tongGiot, 0),
          });
        } else if (i === 3) {
          const vMl = B.data.last.vMl || xao(D.seed4);
          pushRow(3, {
            laPhenol: true,
            seed: D.seed4,
            vMl,
            tongGiot,
            ong: `C₆H₅OH (${fmt(vMl, 1)} mL)`,
            giot: `${tongGiot} giọt`,
            hienTuong: hienTuongOng(tongGiot, molPhenolTuV(vMl)),
          });
        }
        const was = !!D.done[i];
        shell.save();
        syncTable();
        check();
        if (was) shell.refresh();
      }
    }
    if (bid === 'nitro' && B.data.n > S.seen.nitro) {
      S.seen.nitro = B.data.n;
      if (!S.replaying && B.data.seen) {
        D.seenNitro = true;
        shell.save();
        check();
      }
    }
    if (shown === bid) showEq(bid);
    if (S.ui && S.ui.bench === bid) syncProc();
    syncRead();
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
    if (S.acc >= CHU_KY_DOC) {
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
          ['Bàn 1 · Nước Br₂', 'nhỏ giọt, so màu'],
          ['Bàn 2 · Nitro hoá', 'chỉ xem màu vàng'],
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
    if (ui && ui.table && BENCH[ui.bench].cols) {
      ui.table.replaceChildren(bangKetQua(rows(S.step), BENCH[ui.bench].cols));
    }
  }

  function renderPanel(i, host) {
    const b = steps[i].bench;
    const cells = [0, 1, 2].map(() => vcard());
    const label = h('span');
    const big = h('b');
    const unit = h('em');
    const proc = b && h('div', { class: 'hg-compact' });
    const table = b && BENCH[b].cols && h('div');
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
        table && h('div', { class: 'lk-box' }, h('h3', { text: 'Bảng kết quả' }), table),
      ],
    );
    S.ui = { label, big, unit, cells, bench: b || null, proc, table };
    syncRead();
    syncProc();
    syncTable();
  }

  const where = (id) => {
    const b = BENCH[id];
    const raw = S.step === 3 && b.text4 ? b.text4 : b.text;
    const txt = typeof raw === 'function' ? raw(lab.benches[id]) : raw;
    return h('p', { class: 'lk-where' },
      h('i', { class: 'lk-dot', style: `background:${b.color}` }),
      h('span', {}, h('b', { text: b.name + '. ' }), txt, b.note ? ' ' + b.note : ''));
  };

  function conclusion(i) {
    switch (i) {
      case 0:
        return [
          `Phòng thí nghiệm có ${TOUR.length} bàn cho hai phản ứng thế ở vòng của C₆H₅OH: bàn nước Br₂ (nhỏ giọt trực tiếp, có ống nước cất đối chứng) và bàn nitro hoá (quan sát mẫu màu sản phẩm vì chất khô dễ nổ).`,
          [
            'Ống nước cất nhận cùng số giọt nước Br₂ để thấy rõ màu cam của chính thuốc thử.',
            'Phản ứng trên bàn nước Br₂ diễn ra ngay ở nhiệt độ thường, không cần bột sắt hay đun nóng như với benzene.',
          ],
          'chưa phân biệt được bàn làm trực tiếp với bàn chỉ quan sát mẫu an toàn.',
        ];
      case 1:
        return [
          `Tới ${GIOT_VUA_DU} giọt, mỗi giọt nước Br₂ vào ống C₆H₅OH đều mất màu ngay và cho kết tủa trắng C₆H₂Br₃OH, trong khi ống nước cất có màu cam từ giọt đầu. Từ giọt ${GIOT_VUA_DU + 1}, ống C₆H₅OH mới giữ màu: C₆H₅OH đã phản ứng hết.`,
          [
            `Nhóm –OH làm vòng benzene dễ bị thế ở vị trí 2, 4, 6 nên C₆H₅OH phản ứng với Br₂ theo tỉ lệ 1 : ${TI_LE_BR2} ngay ở nhiệt độ thường.`,
            'Ống nước cất có màu ngay từ đầu, cho thấy ống C₆H₅OH mất màu là do phản ứng, không phải do pha loãng.',
          ],
          '',
        ];
      case 2:
        return [
          'Thế ba nhóm –NO₂ vào vị trí 2, 4, 6 của vòng C₆H₅OH cho C₆H₂(NO₂)₃OH màu vàng, khác hẳn dung dịch C₆H₅OH không màu.',
          [
            'Br và –NO₂ đều vào các vị trí 2, 4, 6 (tính từ carbon mang nhóm –OH).',
            'C₆H₂(NO₂)₃OH khô dễ nổ nên ở trường chỉ xem màu minh hoạ, không làm phản ứng này.',
          ],
          '',
        ];
      default: {
        const vDat = D.vDat4 || xao(D.seed4);
        const G = giotVuaDu(vDat);
        return [
          `${fmt(vDat, 1)} mL C₆H₅OH ${fmt(C_PHENOL, 2)} M cần ${G} giọt nước Br₂ ${fmt(C_BR2, 2)} M theo tỉ lệ 1 : ${TI_LE_BR2} (${GIOT_VUA_DU} giọt cho mỗi ${V_MAU_ML} mL); dừng ở ${G}–${G + 1} giọt là vừa đủ.`,
          [
            'Giọt đầu tiên giữ được màu báo C₆H₅OH đã hết.',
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
    if (b === 'br') {
      S.curLog = [];
      lab.enable('br', 'giot2', i !== 3);
      lab.enable('br', 'nho2', i !== 3);
      lab.enable('br', 'giot4', i === 3);
      lab.enable('br', 'nho4', i === 3);
      lab.setup('br', { step: i, seed: D.seed4 });
    } else {
      lab.setup('nitro', { step: i });
      if (i === 2 && D.seenNitro) {
        S.replaying = true;
        lab.preset('nitro', [['so']]);
        S.seen.nitro = lab.benches.nitro.data.n || S.seen.nitro;
        S.replaying = false;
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
    if (i === 1) {
      D.maxGiot2 = 0;
      D.lastLog2 = null;
      if (D.mix && D.mix.pin) delete D.mix.pin['1.0'];
    }
    if (i === 2) D.seenNitro = false;
    if (i === 3) {
      D.seed4 = taoSeed(D.seed4);
      D.vDat4 = null;
      if (D.mix && D.mix.pin) delete D.mix.pin['3.0'];
    }
    setBench(i, true);
    shell.save();
    shell.refresh();
    shell.rerenderPanel();
    toast('Đã đặt lại bước: bàn về trạng thái đầu của bước này.');
  }

  function renderCard(i, host) {
    const s = steps[i];
    const done = !!D.done[i];
    const coCham = i === 3;
    const open = coCham ? done : (done || !!D.reveal[i]);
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
        h('p', { text: flat && i === 0 ? 'Chạm vào hình một bàn để xem dụng cụ và các ống so sánh.' : s.todo })),
      i === 3 && !moBuoc4() && h('p', { class: 'lk-ctx', text: 'Bước này mở khi bước 2 (Nước Br₂) đã nhỏ tới lúc ống C₆H₅OH giữ màu.' }),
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
        !open && !coCham && h('button', { class: 'lk-btn is-pri', type: 'button', onclick: () => { D.reveal[i] = true; shell.save(); shell.refresh(); } }, 'Hiện kết luận'),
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
        if (i !== 1 || !D.lastLog2 || !D.lastLog2.length) return;
        S.replaying = true;
        lab.enable('br', 'giot2', true);
        lab.enable('br', 'nho2', true);
        lab.enable('br', 'giot4', false);
        lab.enable('br', 'nho4', false);
        lab.setup('br', { step: 1 });
        lab.preset('br', D.lastLog2);
        const B = lab.benches.br;
        if (B.data.last) S.seen.br = B.data.last.n;
        S.replaying = false;
        S.at.br = -1;
        showEq('br');
        syncRead();
        syncProc();
        syncTable();
      },
      knob: {
        rows: () => Object.entries(D.rows).flatMap(([st, list]) => (list || []).map((r, idx) => ({
          ...r,
          step: Number(st),
          id: r.id != null ? r.id : `${st}.${idx}`,
        }))),
        same: (r) => {
          const sid = shell.currentMixScene && shell.currentMixScene();
          if (!sid || !(D.mix && D.mix.pin && D.mix.pin[sid] && D.mix.pin[sid].length)) return false;
          const g = lab.benches.br ? lab.benches.br.data.tongGiot || 0 : 0;
          return r.step === S.step && r.laPhenol && r.tongGiot === g;
        },
      },
      cols: {
        ong: ['Ống', (r) => r.ong],
        giot: ['Tổng giọt', (r) => r.giot],
        hienTuong: ['Hiện tượng', (r) => r.hienTuong],
      },
      hit: (r) => (r.step === 3 ? datDich(r.tongGiot, r.vMl || xao(D.seed4)) : r.laPhenol && nho(r.tongGiot, N_PHENOL).conBr2 > 0),
      nextAction(i) {
        if (i === 0) return { label: 'Xem Bàn 1 · Nước Br₂', act: () => pick('br') };
        if (i === 3) {
          const B = lab.benches.br;
          const vMl = xao(D.seed4);
          if (!B.seq.busy() && duBr2(B.data.tongGiot || 0, vMl)) {
            return {
              label: 'Làm lại: rửa ống để thử lại',
              hint: 'Ống đã dư Br₂, cần rửa sạch trước khi nhỏ lại',
              act: () => lab.rinse('br'),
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
      setBench(i);
      focus(i === 0 ? S.tour : steps[i].bench);
      if (i === 0 && !Object.keys(S.thumbs).length) setTimeout(makeThumbs, 400);
    },
    renderCard,
    renderPanel,
    canEnter(i) {
      return i !== 3 || moBuoc4();
    },
    isDone(i) {
      return !!D.done[i];
    },
  };
}
