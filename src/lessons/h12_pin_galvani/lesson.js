// Bài CHEM12-01 · Pin Galvani Zn – Cu và pin trái cây.
// Nối 5 bước của giao_an.js với phòng thí nghiệm 2D/3D dùng chung và khung lộ trình MIX.

import { h, fmt } from '../../shell/shell.js';
import { procList, bindSafeArea, vcard, benchCard, tuckHandles, zoomBox } from '../../shell/labui.js';
import { createLab } from '../../kit/labset.js';
import {
  meta, steps, MIX, lab as DECL,
  U_MO_LED_V, HIEN_THI, mucTieu, seedMoi, seedPhien, dauThe,
  dongPinZnCu, dongPinChanh, eqCuaBan,
} from './giao_an.js';

export { meta, steps, MIX };

const flat = new URLSearchParams(location.search).get('mode') === '2d';
const { createLab2d } = flat ? await import('../../flat/labset2d.js') : {};

const BENCH = Object.fromEntries(DECL.benches.map((b) => [b.id, b]));
const TOUR = DECL.benches.map((b) => b.id);

const COT_KEYS = {
  1: ['trangThaiCau', 'machDien', 'soChiV', 'capCuc'],
  2: ['capPin', 'theChuan', 'soChiV', 'soVoiMoc'],
  3: ['soQuaTxt', 'eChuaLed', 'uKhiLed', 'dongMa', 'denLed'],
  4: ['banPin', 'eDoTxt', 'mucTieuTxt', 'ketQua'],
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
  if (lab.benches.pin_sat_hach) {
    lab.benches.pin_sat_hach.opts.seed = D.seed;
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
    const anEq = id === 'pin_sat_hach' && !(D.examOk || (B && B.data && B.data.examOk));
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
    check();
    shell.refresh();
  }

  lab.on('pick', pick);
  lab.on('say', (t) => toast(t, HIEN_THI.toastSayGiay));
  lab.on('mark', (_bid, m) => { if (m.say) toast(m.say, HIEN_THI.toastGiay); });

  // Làm lại không bao giờ tự chuyển phần (CD11b, mục 5c)
  lab.on('rinse', (bid) => {
    if (S.replaying) return;
    if (bid === 'pin_sat_hach') {
      const B = lab.benches.pin_sat_hach;
      const eVuaDo = B && B.data && Number.isFinite(B.data.eVuaDo) ? B.data.eVuaDo : null;
      D.seed = seedMoi(D.seed, eVuaDo);
      D.examOk = false;
      D.reveal[4] = false;
      B.opts.seed = D.seed;
      if (B.data) {
        B.data.seed = D.seed;
        B.data.khoa = false;
        B.data.examOk = false;
        B.data.examSai = false;
        B.data.eVuaDo = null;
      }
      showEq('pin_sat_hach');
      syncInsets();
      shell.save();
      syncTable();
      shell.refresh();
    }
  });

  // Các nhịp đọc tức thì ở bàn 1 (noiDay1, nhacCau1) và bàn 3 (macQua1, macQua2)
  lab.on('act', (bid, sid) => {
    if (S.replaying) return;
    if (bid === 'pin_zn_cu' && S.step === 1) {
      const B = lab.benches.pin_zn_cu;
      if (sid === 'noiDay1') {
        const coCau = !B.ngoai('bridge');
        const row = dongPinZnCu(coCau);
        ghiDongBang(1, row);
        toast(
          coCau
            ? `Mạch kín qua cầu muối KNO₃: vôn kế chỉ ${row.soChiV} V.`
            : `Mạch trong đang hở (chưa có cầu muối KNO₃): vôn kế chỉ ${row.soChiV} V.`,
        );
      } else if (sid === 'nhacCau1') {
        const daNhac = B.ngoai('bridge');
        const row = dongPinZnCu(!daNhac);
        ghiDongBang(1, row);
        toast(
          daNhac
            ? `Đã nhấc cầu muối KNO₃: mạch trong bị hở, vôn kế tụt ngay về ${row.soChiV} V.`
            : `Đã đặt lại cầu muối KNO₃: mạch kín trở lại, vôn kế chỉ ${row.soChiV} V.`,
        );
      }
      showEq('pin_zn_cu');
      syncInsets();
    } else if (bid === 'pin_chanh' && S.step === 3) {
      if (sid === 'macQua1') {
        const row = dongPinChanh(1);
        ghiDongBang(3, row);
        toast(`1 quả chanh: vôn kế chỉ ${row.uKhiLed} V (< ngưỡng ${fmt(U_MO_LED_V, 2)} V), dòng I = ${row.dongMa} mA nên đèn LED đỏ tắt.`);
      } else if (sid === 'macQua2') {
        const row = dongPinChanh(2);
        ghiDongBang(3, row);
        toast(`2 quả chanh nối tiếp: ${row.uKhiLed} V vừa bằng ngưỡng mở nên chưa có dòng (I = ${row.dongMa} mA), đèn LED đỏ vẫn tắt.`);
      }
      showEq('pin_chanh');
      syncInsets();
    }
  });

  // Các lượt hoàn tất qua cửa sổ chạy ngắn ở bàn 2, bàn 3 (nhịp 3 quả) và bàn 4 (Sát hạch)
  lab.on('done', (bid, row) => {
    if (S.replaying || !row) return;
    if (bid === 'cap_dien_cuc' && S.step === 2) {
      ghiDongBang(2, row);
      toast(
        row.catKl === 'Cu'
          ? `Cặp đối chứng Zn (−) / Cu (+): vôn kế chỉ ${row.soChiV} V.`
          : `Cặp Zn (−) / ${row.catKl} (+): vôn kế chỉ ${row.soChiV} V, thấp hơn mốc Zn–Cu.`,
      );
      showEq('cap_dien_cuc');
      syncInsets();
    } else if (bid === 'pin_chanh' && S.step === 3) {
      ghiDongBang(3, row);
      toast(
        row.ledSang
          ? `3 quả chanh nối tiếp: mạch phát dòng ${row.dongMa} mA, điện áp trên tải đạt ${row.uKhiLed} V làm đèn LED đỏ phát sáng!`
          : `3 quả chanh nối tiếp: vôn kế chỉ ${row.uKhiLed} V, dòng I = ${row.dongMa} mA nên đèn LED đỏ tắt.`,
      );
      showEq('pin_chanh');
      syncInsets();
    } else if (bid === 'pin_sat_hach' && S.step === 4) {
      if (row.dat) {
        D.examOk = true;
        D.satHachDatRow = row;
        ghiDongBang(4, row);
        toast(`Đạt mục tiêu! Cặp ${row.anKl} (−) · ${row.catKl} (+) cho đúng E°pin = ${fmt(row.eDo, 2)} V.`);
      } else {
        ghiDongBang(4, row);
      }
      showEq('pin_sat_hach');
      syncInsets();
      syncProc();
    }
  });

  lab.on('change', (bid) => {
    if (S.replaying) return;
    if (shown === bid) showEq(bid);
    if (S.ui && S.ui.bench === bid) syncProc();
  });

  const DONE = [
    () => S.moved || S.picks.size > 0,
    () => rows(1).some((r) => r.key === 'co_cau') && rows(1).some((r) => r.key === 'nhac_cau'),
    () => rows(2).some((r) => r.catKl === 'Cu') && rows(2).some((r) => r.catKl === 'Fe'),
    () => [1, 2, 3].every((n) => rows(3).some((r) => r.soQua === n)),
    () => !!D.examOk || !!D.done[4],
  ];

  function check() {
    const i = S.step;
    if (S.replaying || D.done[i] || !DONE[i]()) return;
    D.done[i] = true;
    if (i === 4) {
      showEq('pin_sat_hach');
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
          ['Tiến hành', '3 thí nghiệm độc lập'],
          ['Vận dụng', 'Lắp pin đạt E°pin đích'],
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
    S.ui = {
      label,
      big,
      unit,
      cells,
      bench: real ? b : null,
      proc,
      table,
    };
    syncRead();
    syncProc();
    syncTable();
  }

  // Câu Kết luận chép đúng nguyên văn từ thiet_ke_bai/CHEM12-01.md mục 8 (KT9, S22)
  function conclusion(i) {
    switch (i) {
      case 0:
        return [
          'Phòng có 4 bàn mạch điện hoá: 3 bàn khảo sát ba câu hỏi độc lập của pin điện hoá (vai trò cầu muối KNO₃ trong pin Zn – Cu, sức điện động theo cặp điện cực kim loại, và ghép nối tiếp các quả chanh để vượt ngưỡng mở đèn LED đỏ), cùng 1 bàn Sát hạch lắp pin đạt sức điện động mục tiêu.',
          [
            'Mỗi bàn chỉ thay đổi đúng một yếu tố so với cấu hình đối chứng để thấy rõ nguyên nhân gây ra sự thay đổi trên mặt vôn kế và đèn LED.',
          ],
          '',
        ];
      case 1:
        return [
          'Pin Galvani Zn – Cu (ZnSO₄ 1,0 M và CuSO₄ 1,0 M) ở 25 °C có Zn là anode (−), Cu là cathode (+) và cho sức điện động chuẩn 1,10 V khi có cầu muối KNO₃ nối hai cốc; lúc chưa đặt hoặc vừa nhấc cầu muối ra thì mạch trong bị hở và số chỉ vôn kế bằng 0,00 V.',
          [
            'Sức điện động chuẩn bằng E°(Cu²⁺/Cu) − E°(Zn²⁺/Zn) = +0,34 − (−0,76) = 1,10 V.',
            'Cầu muối KNO₃ cho các ion di chuyển bù điện tích giữa hai cốc mà không trộn lẫn trực tiếp hai dung dịch; thiếu cầu muối thì dòng điện không thể duy trì.',
          ],
          '',
        ];
      case 2:
        return [
          'Khi giữ nguyên bán pin âm Zn trong ZnSO₄ 1,0 M (−0,76 V), bán pin dương dùng Cu trong CuSO₄ 1,0 M (+0,34 V) cho E°pin = 1,10 V, còn đổi sang Fe trong FeSO₄ 1,0 M (−0,44 V) thì E°pin giảm xuống còn 0,32 V.',
          [
            'Kim loại có thế điện cực chuẩn nhỏ hơn đóng vai trò anode (−), kim loại có thế điện cực chuẩn lớn hơn đóng vai trò cathode (+).',
            'Khoảng cách thế điện cực chuẩn E°cathode − E°anode giữa hai cặp càng lớn thì sức điện động chuẩn của pin càng lớn.',
          ],
          '',
        ];
      case 3:
        return [
          'Mỗi quả chanh cắm cặp lá Zn – Cu cho sức điện động 0,90 V khi chưa nối LED (thấp hơn 1,10 V của pin Zn–Cu chuẩn); khi nối với đèn LED đỏ có ngưỡng mở 1,80 V, mắc 1 quả hay 2 quả nối tiếp đèn vẫn tắt, phải mắc nối tiếp đủ 3 quả chanh (đạt 2,10 V ở dòng 1,00 mA) đèn LED mới sáng.',
          [
            'Trong nước chanh không có sẵn ion Cu²⁺ 1,0 M mà ion H⁺ của acid hữu cơ bị khử trên bề mặt lá Cu, nên sức điện động một quả khi chưa nối LED chỉ khoảng 0,90 V.',
            'Do quả chanh có điện trở trong lớn (200 Ω/quả), khi phát dòng 1,00 mA mỗi quả chỉ còn 0,70 V; mắc nối tiếp 3 quả mới cộng đủ điện áp 3 × 0,70 = 2,10 V ≥ 1,80 V để đèn LED sáng.',
          ],
          '',
        ];
      default: {
        const r = D.satHachDatRow || latest(4, (x) => x.dat);
        const mt = r ? r.mt : mucTieu(D.seed);
        return [
          `Ghép bán pin âm ${mt.anode} (${mt.muoiAm} 1,0 M, E° = ${dauThe(mt.eAm)} V) với bán pin dương ${mt.cathode} (${mt.muoiDuong} 1,0 M, E° = ${dauThe(mt.eDuong)} V) qua cầu muối KNO₃ cho đúng sức điện động chuẩn E°pin = ${fmt(mt.ePin, 2)} V theo phương trình ${mt.eq}.`,
          [
            'Áp dụng E°pin = E°cathode(+) − E°anode(−) giúp tính trước và chọn đúng cặp điện cực cần lắp cho nguồn điện hoá học.',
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
    if (b === 'pin_sat_hach') {
      const B = lab.benches.pin_sat_hach;
      B.opts.seed = D.seed;
      lab.reset('pin_sat_hach');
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
      const B = lab.benches.pin_sat_hach;
      const eVuaDo = B && B.data && Number.isFinite(B.data.eVuaDo) ? B.data.eVuaDo : null;
      D.examOk = false;
      D.satHachDatRow = null;
      D.seed = seedMoi(D.seed, eVuaDo);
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
    if (bid === 'pin_zn_cu' && B.st.noiDay1) {
      return B.ngoai('bridge') ? 'nhac_cau' : 'co_cau';
    }
    if (bid === 'cap_dien_cuc' && B.run && B.run.done) {
      return `Zn_${B.level.catKl === 'Fe' ? 'Fe' : 'Cu'}`;
    }
    if (bid === 'pin_chanh') {
      const n = B.st.macQua3 ? 3 : B.st.macQua2 ? 2 : B.st.macQua1 ? 1 : 0;
      return n ? `qua_${n}` : '';
    }
    if (bid === 'pin_sat_hach' && B.run && B.run.done) {
      const anKl = B.level.anKl === 'Fe' ? 'Fe' : 'Zn';
      const catKl = B.level.catKl === 'Ag' ? 'Ag' : 'Cu';
      return `s${B.data.seed}_${anKl}_${catKl}`;
    }
    return '';
  }

  return {
    lab,
    state: S,
    mix: {
      bid: () => steps[S.step].bench,
      reset: resetStep,
      replay(i) {
        if (i !== 1 || !lab.preset) return;
        S.replaying = true;
        lab.preset('pin_zn_cu', [['rotZn1'], ['rotCu1'], ['noiDay1']]);
        S.at.pin_zn_cu = -1;
        S.replaying = false;
        showEq('pin_zn_cu');
      },
      compareRows: (list) => list.slice(-3),
      knob: {
        rows: () => Object.entries(D.rows).flatMap(([step, list]) => list.map((r) => ({ ...r, step: Number(step), id: step + '/' + r.key }))),
        same: (r) => r.step === S.step && r.key === curKeyOf(S.step),
      },
      cols: {
        trangThaiCau: ['Trạng thái cầu muối', (r) => r.trangThaiCau],
        machDien: ['Mạch điện', (r) => r.machDien],
        soChiV: ['Số chỉ vôn kế (V)', (r) => r.soChiV],
        capCuc: ['Cực (−) · Cực (+)', (r) => r.capCuc],
        capPin: ['Cặp pin (− / +)', (r) => r.capPin],
        theChuan: ['E°(−) · E°(+) (V)', (r) => r.theChuan],
        soVoiMoc: ['So với Zn–Cu', (r) => r.soVoiMoc],
        soQuaTxt: ['Số quả nối tiếp', (r) => r.soQuaTxt],
        eChuaLed: ['E chưa nối LED (V)', (r) => r.eChuaLed],
        uKhiLed: ['U khi nối LED (V)', (r) => r.uKhiLed],
        dongMa: ['Dòng I (mA)', (r) => r.dongMa],
        denLed: ['Đèn LED', (r) => r.denLed],
        banPin: ['Bán pin (−) · (+)', (r) => r.banPin],
        eDoTxt: ['E đo được (V)', (r) => r.eDoTxt],
        mucTieuTxt: ['Mục tiêu (V)', (r) => r.mucTieuTxt],
        ketQua: ['Kết quả', (r) => r.ketQua],
      },
      nextAction(i) {
        if (i === 0) return { label: 'Quan sát bàn 1 · Pin Zn – Cu và vai trò cầu muối', act: () => pick('pin_zn_cu') };
        const bid = steps[i].bench;
        if (!bid) return null;
        const B = lab.benches[bid];
        const P = lab.proc(bid);
        if (!B || !P || P.busy || (P.run && !P.run.done)) return null;
        if (i === 4) {
          if (B.data && B.data.examSai) {
            return { label: 'Làm lại để thử đề mới', act: () => lab.rinse('pin_sat_hach') };
          }
          return null;
        }
        if (i === 2 && P.rinse && P.rinse.next && !D.done[2]) {
          return { label: 'Làm lại để đo cặp điện cực dương còn lại', act: () => lab.rinse('cap_dien_cuc') };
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
