/* Nối 5 bước của bài CHEM12-46 · Nước cứng và các cách làm mềm nước với phòng thí nghiệm 3 bàn.
   Chỉ dùng bộ máy chung (kit/labset.js, flat/labset2d.js, shell/shell.js, shell/labui.js); không tự đọc ?buoc. */
import { h, fmt } from '../../shell/shell.js';
import { procList, bindSafeArea, vcard, benchCard, tuckHandles, zoomBox } from '../../shell/labui.js';
import { createLab } from '../../kit/labset.js';
import {
  meta, steps, MIX, lab as DECL,
  EQ_BUOC_5, COLS_BUOC,
  dongBoViecIon, taoDongBuoc2, taoDongBuoc5,
} from './giao_an.js';
import { LOI_SAI_SAT_HACH, dunSoiMau, seedDauPhien, seedMoi, kiemNhan } from './model.js';

export { meta, steps, MIX };

const flat = new URLSearchParams(location.search).get('mode') === '2d';
const { createLab2d } = flat ? await import('../../flat/labset2d.js') : {};

const BENCH = Object.fromEntries(DECL.benches.map((b) => [b.id, b]));
const TOUR = DECL.benches.map((b) => b.id);
const VIEC_BUOC_2 = ['dun2', 'nhoXp2', 'lac2'];
const VIEC_BUOC_5 = ['dun5', 'nhoXp5', 'lac5', 'nX', 'nY', 'nZ'];

function bangKetQua(rows, cols) {
  if (!rows.length) {
    return h('p', { class: 'lk-msg', text: 'Chưa có lần chạy nào. Mỗi lần chạy xong sẽ ghi vào bảng kết quả.' });
  }
  return h(
    'table',
    { class: 'lk-table' },
    h('thead', {}, h('tr', {}, cols.map((c) => h('th', { text: c })))),
    h('tbody', {}, rows.map((r) => h('tr', {}, (r.cells || []).map((v) => h('td', { text: v }))))),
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
    examSeed: seedDauPhien(),
    satHachDat: false,
    curKey: {},
  };

  const rows = (i) => D.rows[i] || (D.rows[i] = []);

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
  stage.setMoveHandler((moved) => { cam0 = moved ? stage.camera.position.clone() : null; resetBtn.hidden = true; });
  stage.onFrame((dt) => { lab.update(dt); tick(dt); });

  let toastT = 0;
  const toast = (text) => { toastEl.textContent = text; toastEl.hidden = false; toastT = 5; };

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
    if (!b) {
      eqCard.hidden = true;
      return;
    }
    const st = steps[S.step] || {};
    /* Bước 5 Sát hạch: trước khi đạt để trống phương trình, chỉ hiện điều kiện của bước */
    const eqText = S.step === 4 ? (S.satHachDat ? EQ_BUOC_5 : '') : (typeof st.eq === 'string' ? st.eq : b.eq);
    const condText = st.cond || (typeof b.cond === 'function' ? b.cond(lab.benches[id]) : b.cond);
    eqCard.hidden = false;
    eqCard.replaceChildren(
      h('small', {}, h('i', { style: `background:${b.color}` }), b.name),
      eqText && h('b', { text: eqText }),
      condText && h('em', { text: condText }),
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

  function luuDong(i, row) {
    row.at = Date.now();
    const list = rows(i);
    const idx = list.findIndex((r) => r.key === row.key);
    if (idx >= 0) list[idx] = row;
    else list.push(row);
    if (list.length > 8) list.shift();
    S.curKey[i] = row.key;
  }

  function capNhatBangBuoc5(focusKey) {
    const B = lab.benches.dun;
    const ds = taoDongBuoc5(B);
    D.rows[4] = ds.map((r) => ({ ...r, at: Date.now() }));
    S.curKey[4] = focusKey || ds[ds.length - 1].key;
    shell.save();
    syncTable();
  }

  lab.on('pick', pick);
  lab.on('say', toast);

  /* Khi Làm lại: giữ cốc nước sôi bath và cột nhựa cot tại chỗ, không mang ra vòi; ở bước 5 đổi sang seed mới */
  lab.on('rinse', (bid) => {
    if (bid === 'dun' && lab.benches.dun.vessel.bath) {
      lab.benches.dun.vessel.bath.setFill(0);
    }
    if (bid === 'ion' && lab.benches.ion.vessel.cot) {
      lab.benches.ion.vessel.cot.setFill(0);
    }
    if (S.step === 4 && bid === 'dun') {
      S.examSeed = seedMoi(S.examSeed);
      S.satHachDat = false;
      D.reveal[4] = false;
      D.rows[4] = [];
      lab.benches.dun.opts.seed = S.examSeed;
      showEq('dun');
      shell.save();
      syncTable();
      shell.refresh();
    }
  });

  lab.on('change', (bid) => {
    if (shown === bid) showEq(bid);
    if (S.ui && S.ui.bench === bid) syncProc();
  });

  lab.on('act', (bid, sid) => {
    /* Bước 2: kết thúc ở việc lắc 4 ống (lac2) */
    if (bid === 'dun' && S.step === 1 && sid === 'lac2') {
      taoDongBuoc2().forEach((r) => luuDong(1, r));
      const was = Boolean(D.done[1]);
      shell.save();
      syncTable();
      check();
      if (was) shell.refresh();
      const botTam = fmt(dunSoiMau('tam_thoi', true).xaPhong.caoBotCm, 1);
      toast(`Đã đo xong: chỉ ống nước cứng tạm thời đã đun tạo cặn CaCO₃↓ và nổi cột bọt ${botTam} cm.`);
      return;
    }

    /* Bước 5 · Sát hạch: cập nhật bảng và chấm một lần ngay khi gán đủ cả 3 nhãn */
    if (bid === 'dun' && S.step === 4) {
      const B = lab.benches.dun;
      if (sid === 'lac5') {
        capNhatBangBuoc5();
        return;
      }
      if (sid === 'nX' || sid === 'nY' || sid === 'nZ') {
        const focusKey = 'sh_' + sid.slice(1);
        if (B.st.nX && B.st.nY && B.st.nZ && !B.data.daCham) {
          B.data.daCham = true;
          const kq = kiemNhan({ X: B.level.nX, Y: B.level.nY, Z: B.level.nZ }, B.data.seed);
          if (kq.dat) {
            B.data.datSH = true;
            S.satHachDat = true;
            D.done[4] = true;
            BENCH.dun.chem.show(B);
            capNhatBangBuoc5(focusKey);
            showEq('dun');
            shell.save();
            shell.refresh();
            syncProc();
            toast('ĐẠT: Em đã nhận biết chính xác cả 3 mẫu nước X, Y, Z.');
          } else {
            B.data.khoa = true;
            capNhatBangBuoc5(focusKey);
            syncProc();
            shell.refresh();
            toast(LOI_SAI_SAT_HACH);
          }
        } else {
          capNhatBangBuoc5(focusKey);
          shell.refresh();
        }
      }
    }
  });

  lab.on('done', (bid, row) => {
    const i = S.step;
    if (steps[i].bench !== bid || !row) return;
    luuDong(i, row);
    const was = Boolean(D.done[i]);
    shell.save();
    syncTable();
    check();
    if (was) shell.refresh();
    if (bid === 'ket_tua') {
      toast(`Đã ghi lượt ${row.giot} giọt Na₂CO₃ vào bảng kết quả.`);
    } else if (bid === 'ion') {
      toast(`Đã ghi lượt trao đổi ion (${row.loaiNuoc === 'vinh' ? 'CaCl₂' : 'Ca(HCO₃)₂'}) vào bảng kết quả.`);
    }
  });

  /* ---------- Điều kiện hoàn thành từng bước và khoá bước 5 ---------- */
  const DONE = [
    () => S.moved || S.picks.size > 0,
    () => rows(1).length >= 1,
    () => {
      const rs = rows(2);
      return rs.some((r) => r.giot === 2) && rs.some((r) => r.giot === 4 || r.giot === 6);
    },
    () => {
      const rs = rows(3);
      return rs.some((r) => r.loaiNuoc === 'tam') && rs.some((r) => r.loaiNuoc === 'vinh');
    },
    () => Boolean(D.done[4]),
  ];

  function canEnter(i) {
    if (i === 4) return Boolean(D.done[1] && D.done[2] && D.done[3]);
    return true;
  }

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

  /* ---------- Bảng phải (Tham số & Bảng kết quả) ---------- */
  function readout(i) {
    const b = steps[i].bench;
    if (i === 0) {
      return {
        label: 'Phòng thí nghiệm hôm nay có',
        big: '3',
        unit: 'bàn phương pháp',
        cells: [
          ['2 loại nước cứng', 'Ca(HCO₃)₂ · CaCl₂'],
          ['Thử độ mềm bằng', 'cột bọt xà phòng'],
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
      const cols = COLS_BUOC[S.step] || BENCH[ui.bench].cols;
      ui.table.replaceChildren(bangKetQua(rows(S.step), cols));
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
        text: BENCH[id].text,
      }))),
      b && [
        h('h3', { class: 'lk-sub', text: 'Việc của bàn này' }),
        proc,
        h('div', { class: 'lk-box' }, h('h3', { text: 'Bảng kết quả' }), table),
      ],
    );
    S.ui = { label, big, unit, cells, bench: b || null, proc, table };
    syncRead();
    syncProc();
    syncTable();
  }

  /* ---------- Thẻ "Bước này" (Hướng dẫn & Kết luận) ---------- */
  const where = (id) => {
    const b = BENCH[id];
    return h(
      'p',
      { class: 'lk-where' },
      h('i', { class: 'lk-dot', style: `background:${b.color}` }),
      h('span', {}, h('b', { text: b.name + '. ' }), b.text, b.note ? ' ' + b.note : ''),
    );
  };

  function conclusion(i) {
    switch (i) {
      case 0:
        return [
          'Phòng thí nghiệm gồm 3 bàn khảo sát ba cách làm mềm trên hai loại nước cứng đại diện là Ca(HCO₃)₂ (tạm thời) và CaCl₂ (vĩnh cửu): đun cách thuỷ trong nước sôi, kết tủa bằng Na₂CO₃ và trao đổi ion qua cột nhựa RNa.',
          [
            'Mỗi loại nước cứng trên từng bàn đều có ống đối chứng riêng giữ nguyên mọi điều kiện, chỉ khác đúng một yếu tố xử lý.',
            'Chiều cao cột bọt xà phòng ở 25 °C cho biết lượng xà phòng tự do không bị Ca²⁺ làm kết tủa.',
          ],
        ];
      case 1:
        return [
          'Trên hai cặp ống 4,0 mL mẫu 0,005 M (500,4 mg/L CaCO₃) sau khi đun cách thuỷ trong nước sôi 100 °C (5,0 phút) và để nguội về 25 °C rồi thử 6 giọt C₁₇H₃₅COONa 0,10 M: ở cặp Ca(HCO₃)₂, ống đã đun lắng 2,00 mg cặn trắng CaCO₃↓ (độ cứng về 0,0 mg/L) và nổi cột bọt cao 4,2 cm, khác hẳn ống đối chứng Ca(HCO₃)₂ 25 °C không cặn (500,4 mg/L, tạo 9,11 mg váng stearate, bọt 0,0 cm); còn ở cặp CaCl₂, ống đã đun vẫn không cặn (500,4 mg/L) và tạo 9,11 mg váng stearate không lên bọt (0,0 cm) giống hệt ống đối chứng CaCl₂ 25 °C của chính nó.',
          [
            'Đun cách thuỷ trong nước sôi chỉ làm mềm được nước cứng tạm thời vì HCO₃⁻ bị nhiệt phân thành CO₃²⁻ kết tủa với Ca²⁺ (và Mg²⁺), còn muối CaCl₂ bền nhiệt nên nước cứng vĩnh cửu không giảm độ cứng so với mẫu CaCl₂ chưa đun.',
            'Cả 4 ống đều được để nguội về 25 °C trước khi nhỏ xà phòng, đảm bảo mỗi cặp so sánh chỉ khác duy nhất việc đã đun hay giữ ở 25 °C.',
          ],
        ];
      case 2:
        return [
          'Ở 25 °C trên hai cặp ống 4,0 mL mẫu 0,005 M, nhỏ Na₂CO₃ 0,10 M tạo kết tủa trắng CaCO₃↓ ở cả ống xử lý Ca(HCO₃)₂ lẫn ống xử lý CaCl₂: ở mức thiếu 2 giọt mới tách được một nửa Ca²⁺ (còn 244,1 mg/L, cột bọt thấp 1,4 cm), còn từ mức vừa đủ 4 giọt trở lên (2,00 mg CaCO₃↓, độ cứng về 0,0 mg/L) cả hai ống xử lý đều nổi cột bọt trắng cao 4,2 cm, trong khi từng ống đối chứng thêm cùng số giọt H₂O (cả Ca(HCO₃)₂ + H₂O lẫn CaCl₂ + H₂O) đều không lên bọt (0,0 cm).',
          [
            'Ion CO₃²⁻ từ Na₂CO₃ kết hợp trực tiếp với Ca²⁺ theo tỉ lệ 1 : 1 tạo CaCO₃↓ không tan nên làm mềm được cả nước cứng tạm thời lẫn nước cứng vĩnh cửu khi dùng đủ lượng.',
            'Đối chiếu từng ống xử lý với đúng ống đối chứng cùng loại nước thêm H₂O (chỉ giảm nhẹ nồng độ còn 488,2–465,5 mg/L) chứng minh việc mất tính cứng là do phản ứng kết tủa với Na₂CO₃, không phải do pha loãng.',
          ],
        ];
      case 3:
        return [
          'Khi đong 10,0 mL mẫu 0,005 M của cả nước cứng tạm thời Ca(HCO₃)₂ lẫn nước cứng vĩnh cửu CaCl₂ cho chảy qua cột nhựa RNa, nước hứng ra đều trong suốt không kết tủa, độ cứng giảm từ 500,4 mg/L về 0,0 mg/L và 4,0 mL nước sau cột cho cột bọt xà phòng cao 4,2 cm, trái ngược với 4,0 mL mẫu đối chứng trước cột tạo 9,11 mg váng đục và cột bọt 0,0 cm.',
          [
            'Các hạt nhựa trao đổi cation giữ lại ion Ca²⁺ (và Mg²⁺) trên khung nhựa rồi nhả ion Na⁺ vào nước theo tỉ lệ 1 Ca²⁺ : 2 Na⁺, mà Na⁺ không tạo kết tủa với xà phòng.',
            'Phương pháp trao đổi ion làm mềm hiệu quả cả tính cứng tạm thời lẫn tính cứng vĩnh cửu ngay ở nhiệt độ thường mà không để lại cặn rắn trong nước.',
          ],
        ];
      default:
        return [
          'Trên 3,0 mL mỗi mẫu sau khi đun cách thuỷ trong nước sôi 4,0 phút và để nguội về 25 °C rồi thử 8 giọt C₁₇H₃₅COONa 0,10 M và lắc đều: ống không có cặn lúc đun và nổi cột bọt cao 5,6 cm là Nước mềm; ống lắng 2,25 mg cặn trắng CaCO₃↓ lúc đun rồi nổi cột bọt cao 5,6 cm là Nước cứng tạm thời (đã được làm mềm nhờ đun); ống không có cặn lúc đun nhưng tạo 12,14 mg váng đục (C₁₇H₃₅COO)₂Ca↓ và cột bọt 0,0 cm là Nước cứng vĩnh cửu.',
          [
            'Kết hợp hai dấu hiệu cặn sau đun cách thuỷ trong nước sôi và chiều cao cột bọt xà phòng ở 25 °C cho phép phân biệt dứt khoát nước mềm, nước cứng tạm thời và nước cứng vĩnh cửu.',
          ],
        ];
    }
  }

  function datBanChoBuoc(i, force) {
    const b = steps[i].bench;
    if (!b) return;
    if (!force && S.at[b] === i) return;
    S.at[b] = i;
    if (b === 'dun') {
      const laSH = i === 4;
      VIEC_BUOC_2.forEach((id) => lab.enable('dun', id, !laSH));
      VIEC_BUOC_5.forEach((id) => lab.enable('dun', id, laSH));
      if (laSH) {
        S.satHachDat = false;
        D.rows[4] = [];
      }
      lab.setup('dun', { step: i, seed: S.examSeed });
    } else {
      lab.setup(b, { step: i });
    }
  }

  function resetStep(i) {
    if (i === 4) {
      /* Ở Sát hạch: đặt lại đổi đề mới như Làm lại, không tự chuyển bước; giữ dấu đạt phần nếu đã đạt trước đó */
      S.examSeed = seedMoi(S.examSeed);
      S.satHachDat = false;
      D.reveal[4] = false;
      D.rows[4] = [];
    } else {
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
    }
    datBanChoBuoc(i, true);
    showEq(steps[i].bench);
    shell.save();
    shell.refresh();
    shell.rerenderPanel();
    toast(i === 4 ? 'Đã phát bộ mẫu ẩn mới cho bước Sát hạch.' : 'Đã đặt lại màn về trạng thái ban đầu.');
  }

  function renderCard(i, host) {
    const s = steps[i];
    const done = Boolean(D.done[i]);
    const laSH = i === 4;
    const open = laSH ? S.satHachDat : (done || Boolean(D.reveal[i]));
    const at = i === 0 ? S.tour : s.bench;
    put(
      host,
      ph('Bước này', `Bước ${i + 1}/${steps.length} · Câu hỏi → Làm thử → Kết luận`),
      h('div', { class: 'lk-step-head' }, h('span', { class: 'lk-num', text: String(i + 1) }), h('span', { class: 'lk-short', text: s.short })),
      h('h2', { class: 'lk-q', text: s.q }),
      at && where(at),
      i === 0 && S.tour && h('div', { class: 'lk-cardfoot' }, h('button', { class: 'lk-btn', type: 'button', onclick: () => { S.tour = null; focus(null); shell.refresh(); shell.rerenderPanel(); } }, '‹ Về toàn cảnh')),
      h(
        'div',
        { class: 'lk-task' },
        h('b', {}, 'Làm thử', h('span', { class: 'lk-status' + (done ? ' is-done' : ''), text: done ? 'Đã làm' : 'Chưa làm' })),
        h('p', { text: flat && i === 0 ? 'Chạm vào hình một bàn để xem dụng cụ và các ống đối chứng.' : s.todo }),
      ),
    );
    if (open) {
      const [main, points] = conclusion(i);
      put(
        host,
        h('div', { class: 'lk-concl' }, h('b', { text: 'Kết luận' }), h('p', { text: main })),
        h('ul', { class: 'lk-ideas' }, points.map((t) => h('li', { text: t }))),
      );
    }
    /* Bước 5 Sát hạch không có nút "Hiện kết luận" trước khi đạt (luật CH5) */
    put(
      host,
      h(
        'div',
        { class: 'lk-cardfoot' },
        !open && !laSH && h('button', { class: 'lk-btn is-pri', type: 'button', onclick: () => { D.reveal[i] = true; shell.save(); shell.refresh(); } }, 'Hiện kết luận'),
        h('button', { class: 'lk-btn', type: 'button', onclick: () => resetStep(i) }, laSH ? 'Đề mới (rửa ống)' : 'Đặt lại bước này'),
      ),
    );
    requestAnimationFrame(syncInsets);
  }

  const latest = (i) => {
    const list = rows(i);
    if (!list.length) return null;
    return list.slice().sort((a, b) => (a.at || 0) - (b.at || 0)).pop() || null;
  };

  return {
    lab,
    state: S,
    canEnter,
    isDone: (i) => Boolean(D.done[i]),
    renderCard,
    renderPanel,
    mix: {
      bid: () => steps[S.step].bench,
      reset: resetStep,
      replay(i) {
        const b = steps[i] && steps[i].bench;
        const r = b && latest(i);
        if (!r || !r.level || !lab.replay) return;
        if (b === 'ion') {
          const B = lab.benches.ion;
          B.level.loaiNuoc = r.level.loaiNuoc || 'tam';
          dongBoViecIon(B);
        }
        lab.replay(b, r.level);
        S.at[b] = -1;
      },
      knob: {
        rows: () => Object.entries(D.rows).flatMap(([step, list]) => list.map((r) => ({ ...r, step: Number(step), id: step + '/' + r.key }))),
        same: (r) => r.step === S.step && r.key === S.curKey[S.step],
      },
      cols: {
        b2_ong: ['Ống (cặp mẫu)', (r) => (r.cells || [])[0] || ''],
        b2_dun: ['Sau đun cách thuỷ', (r) => (r.cells || [])[1] || ''],
        b2_cung: ['Độ cứng (mg/L)', (r) => (r.cells || [])[2] || ''],
        b2_bot: ['Cột bọt xà phòng', (r) => (r.cells || [])[3] || ''],
        b3_luong: ['Lượng Na₂CO₃', (r) => (r.cells || [])[0] || ''],
        b3_tam: ['Tạm thời (+ Na₂CO₃ / + H₂O)', (r) => (r.cells || [])[1] || ''],
        b3_vinh: ['Vĩnh cửu (+ Na₂CO₃ / + H₂O)', (r) => (r.cells || [])[2] || ''],
        b3_cung: ['Độ cứng sau Na₂CO₃', (r) => (r.cells || [])[3] || ''],
        b4_mau: ['Mẫu nước đưa vào cột', (r) => (r.cells || [])[0] || ''],
        b4_truoc: ['Trước cột (độ cứng · bọt)', (r) => (r.cells || [])[1] || ''],
        b4_sau: ['Sau cột RNa (độ cứng · bọt)', (r) => (r.cells || [])[2] || ''],
        b4_giu: ['Ca²⁺ giữ trên nhựa', (r) => (r.cells || [])[3] || ''],
        b5_ong: ['Ống', (r) => (r.cells || [])[0] || ''],
        b5_dun: ['Sau đun cách thuỷ', (r) => (r.cells || [])[1] || ''],
        b5_lac: ['Sau lắc xà phòng', (r) => (r.cells || [])[2] || ''],
        b5_nhan: ['Nhãn đã chọn', (r) => (r.cells || [])[3] || ''],
        b5_kq: ['Kết quả', (r) => (r.cells || [])[4] || ''],
      },
      nextAction(i) {
        if (i === 0) return { label: 'Quan sát bàn Đun cách thuỷ sôi', act: () => pick('dun') };
        const bid = steps[i].bench;
        if (!bid) return null;
        const B = lab.benches[bid];
        const P = lab.proc(bid);
        if (P.busy || (P.run && !P.run.done)) return null;
        if (i === 2 && P.rinse && P.rinse.next && !D.done[2]) {
          return { label: 'Làm lại để thử mức số giọt Na₂CO₃ còn lại', act: () => lab.rinse(bid) };
        }
        if (i === 3 && P.rinse && P.rinse.next && !D.done[3]) {
          return { label: 'Làm lại để thử loại nước cứng còn lại', act: () => lab.rinse(bid) };
        }
        if (i === 4 && B.data.khoa && P.rinse && P.rinse.can) {
          return { label: 'Làm lại để thử đề mới', act: () => lab.rinse('dun') };
        }
        return null;
      },
    },
    enter(i) {
      S.step = i;
      S.ui = null;
      toastT = 0;
      toastEl.hidden = true;
      datBanChoBuoc(i, false);
      const b = steps[i].bench;
      focus(i === 0 ? S.tour : b);
      lab.setHands(true);
    },
  };
}
