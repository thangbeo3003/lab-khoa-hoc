/* Nối lộ trình 9 bước và khung MIX của bài CHEM10-05 (Điều chế Cl₂, so sánh tính oxi hoá của các halogen) với năm bàn thí nghiệm.
   Quản lý trạng thái hoàn thành từng bước, khoá bước theo mục 3 đề bài, bảng kết quả 4–5 cột, bước luyện xếp thứ tự và Sát hạch đổi seed. */

import { h, fmt } from '../../shell/shell.js';
import { procList, resultTable, bindSafeArea, vcard, benchCard, tuckHandles, zoomBox } from '../../shell/labui.js';
import { createLab } from '../../kit/labset.js';
import { meta, steps, MIX, lab as DECL, vKiSatBan } from './giao_an.js';
import { giotVuaDuI, phanUngHalogen, seedDauPhien, seedMoi } from './model.js';

export { meta, steps, MIX };

const flat = new URLSearchParams(location.search).get('mode') === '2d';
const { createLab2d } = flat ? await import('../../flat/labset2d.js') : {};
const BENCH = Object.fromEntries(DECL.benches.map((b) => [b.id, b]));
const TOUR = DECL.benches.map((b) => b.id);

const VIEC_DC_B2 = ['lapPheu', 'lapRua', 'lapThu', 'lapNaOH', 'batQuat2', 'chonTocDo', 'moPheu2'];
const VIEC_DC_B3 = ['chonLoi3', 'tatQuat3', 'nhacNaOH3', 'moPheuSai', 'batLaiQuat3', 'datLaiNaOH3'];
const VIEC_CL_B4 = ['batQuat4', 'chonGiot4', 'nhoNuoc4', 'nhoCl4'];
const VIEC_CL_B5 = ['batQuat5', 'chonGiot5', 'nhoNuoc5', 'nhoCl5', 'nhoTinhBot'];
const VIEC_CL_B9 = ['batQuat9', 'chonGiot9', 'nhoCl9'];

/* Bảng ánh xạ cột cho tab Số liệu và ô So các lượt của khung MIX */
const COLS_MIX = {};
[
  [1, 'b2'],
  [2, 'b3'],
  [3, 'b4'],
  [4, 'b5'],
  [5, 'b6'],
  [6, 'b7'],
  [7, 'b8'],
  [8, 'b9'],
].forEach(([stepIdx, prefix]) => {
  (steps[stepIdx].cols || []).forEach((title, idx) => {
    const field = `c${idx + 1}`;
    COLS_MIX[`${prefix}_${field}`] = [title, (r) => (Array.isArray(r.cols) ? r.cols[idx] : r[field]) ?? '–'];
  });
});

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
    xepVuaDat: false,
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
    if (S.step === 7) {
      return [S.xepVuaDat ? 'Cl₂ > Br₂ > I₂' : '', steps[7].cond];
    }
    if (S.step === 8) {
      const v = vKiSatBan(lab.benches.cl);
      const eq = S.satVuaDat ? 'Cl₂ + 2KI → 2KCl + I₂↓' : '';
      return [eq, steps[8].cond.replace('V mL', `${fmt(v, 1)} mL`)];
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
    if (!row) return;
    row.at = Date.now();
    const list = rows(i);
    const at = list.findIndex((r) => r.key === row.key);
    if (at >= 0) list[at] = row;
    else list.push(row);
    if (list.length > 8) list.shift();
    shell.save();
    syncTable();
  }

  /* Bật đúng cặp việc thử sai và khắc phục cho tình huống đang chọn ở bước 3 */
  function apLoiBuoc3(v, B) {
    const laNaOH = v === 'naoh';
    if (B && !B.data.leaked) {
      if (laNaOH && !B.data.fan) {
        B.data.fan = true;
        B.switch('hood', true);
        B.undo('tatQuat3');
      } else if (!laNaOH && B.data.trapOut) {
        B.data.trapOut = false;
        B.undo('nhacNaOH3');
        if (B.datHo07) B.datHo07(false);
      }
    }
    lab.enable('dieu_che', 'tatQuat3', !laNaOH);
    lab.enable('dieu_che', 'batLaiQuat3', !laNaOH);
    lab.enable('dieu_che', 'nhacNaOH3', laNaOH);
    lab.enable('dieu_che', 'datLaiNaOH3', laNaOH);
    syncProc();
  }

  BENCH.dieu_che.onChonLoi = (B, v) => {
    if (S.step !== 2) return;
    apLoiBuoc3(v, B);
  };

  /* Cập nhật bảng và xét hoàn thành ngay khi nhỏ 10 giọt hồ tinh bột ở bước 5 */
  BENCH.cl.onTinhBot = (B) => {
    if (S.step !== 4) return;
    const row = BENCH.cl.chem.row(B);
    ghiDongKetQua(4, row);
    const was = !!D.done[4];
    check();
    if (was) shell.refresh();
    toast('Đã nhỏ 10 giọt hồ tinh bột: ống thí nghiệm hoá xanh đen xác nhận có đơn chất I₂, còn ống đối chứng vẫn không màu.');
  };

  /* Phản hồi bước 8 (Xếp tính oxi hoá) khi học sinh gán đủ 3 bậc */
  BENCH.xep.onXepCham = (B, ok) => {
    if (S.step !== 7) return;
    if (ok) {
      S.xepVuaDat = true;
      const row = BENCH.xep.chem.row(B);
      ghiDongKetQua(7, row);
      const was = !!D.done[7];
      check();
      showEq(shown);
      if (was) shell.refresh();
    } else {
      S.xepVuaDat = false;
      showEq(shown);
      syncProc();
      shell.refresh();
    }
  };

  lab.on('pick', pick);
  lab.on('say', toast);
  lab.on('mark', (_bid, m) => {
    if (m && m.say) toast(m.say);
  });

  lab.on('rinse', (bid) => {
    if (bid === 'dieu_che' && S.step === 2) {
      apLoiBuoc3('quat', null);
      lab.benches.dieu_che.level.loi = 'quat';
      shell.refresh();
      return;
    }
    if (bid === 'xep' && S.step === 7) {
      S.xepVuaDat = false;
      showEq(shown);
      shell.refresh();
      return;
    }
    if (bid === 'cl' && S.step === 8) {
      S.satSeed = seedMoi(S.satSeed);
      S.satVuaDat = null;
      lab.benches.cl.opts.seed = S.satSeed;
      lab.benches.cl.level.buocGiot = 2;
      showEq(shown);
      shell.refresh();
    }
  });

  lab.on('change', (bid) => {
    if (shown === bid) showEq(bid);
    if (S.ui && S.ui.bench === bid) {
      syncProc();
      syncRead();
    }
    if (bid === 'cl' && S.step === 8 && !lab.benches.cl.rinsing) {
      shell.refresh();
    }
  });

  lab.on('done', (bid, row) => {
    const i = S.step;
    if (steps[i].bench !== bid || !row) return;
    if (i === 7) {
      /* Bước 8 đã ghi dòng, cập nhật S.xepVuaDat và hiện thông báo trong onXepCham */
      return;
    }
    ghiDongKetQua(i, row);
    if (i === 8) {
      if (row.trangThai === 'dat') {
        S.satVuaDat = row;
        const was = !!D.done[8];
        check();
        showEq(shown);
        if (was) shell.refresh();
        toast(`ĐẠT: mẫu ${row.c1} KI 0,10 M vừa tách kết tủa tinh thể I₂ xám đen tại ${row.c2} nước Cl₂.`);
      } else if (row.trangThai === 'du') {
        S.satVuaDat = null;
        showEq(shown);
        syncProc();
        shell.refresh();
        toast('Chưa đúng. Bấm Làm lại để thử đề mới.');
      } else {
        S.satVuaDat = null;
        syncProc();
        shell.refresh();
        toast('Dung dịch vẫn đỏ nâu, chưa tách kết tủa I₂. Nhỏ thêm nước Cl₂.');
      }
      return;
    }
    const was = !!D.done[i];
    check();
    if (was || i === 2 || i === 4) shell.refresh();
    if (i === 1) {
      toast(`Xong lượt ${row.c1}: ${row.c4.toLowerCase()}, đồng hồ phòng giữ ở mức ${row.c5}.`);
    } else if (i === 2) {
      if (row.fixed) {
        toast('Đã khắc phục an toàn: khí Cl₂ trong tủ hút đã được hút sạch, đồng hồ phòng trở về An toàn.');
      }
    } else if (i === 3) {
      toast(`Xong lượt ${row.c1}: ống thí nghiệm NaBr chuyển ${row.c3.toLowerCase()} (${row.c4} Br₂), ống đối chứng vẫn không màu.`);
    } else if (i === 4) {
      toast(`Xong lượt ${row.c1}: ống thí nghiệm KI cho ${row.c3.toLowerCase()}. Nhỏ thêm 10 giọt hồ tinh bột để kiểm chứng I₂.`);
    } else if (i === 5) {
      toast(`Xong lượt ${row.c1} nước Br₂: ống KI phản ứng (${row.c2.toLowerCase()}), ống NaCl giữ màu cam hệt ống H₂O.`);
    } else if (i === 6) {
      toast(`Xong lượt ${row.c1} nước I₂: cả ba ống cùng màu nâu nhạt, không xảy ra phản ứng.`);
    }
  });

  /* Điều kiện hoàn thành từng bước theo mục 3 đề bài */
  const DONE = [
    () => S.moved || S.picks.size > 0,
    () => ['cham', 'nhanh'].every((td) => rows(1).some((r) => r.tocDo === td)),
    () => rows(2).some((r) => r.fixed === true),
    () => rows(3).some((r) => r.soGiot === 20),
    () => rows(4).some((r) => r.soGiot === 20) && rows(4).some((r) => r.soGiot === 50) && rows(4).some((r) => r.daThuTinhBot === true),
    () => rows(5).some((r) => r.soGiot === 20),
    () => rows(6).some((r) => r.soGiot === 20),
    () => rows(7).some((r) => r.dat === true),
    () => rows(8).some((r) => r.dat === true),
  ];

  function check() {
    const i = S.step;
    if (D.done[i] || !DONE[i]()) return;
    D.done[i] = true;
    shell.save();
    shell.refresh();
  }

  /* Khoá bước theo mục 3 đề bài:
     - bước 3 khoá cho tới khi xong bước 2 (can: 'an_toan');
     - bốn bước Phần 3 Tiến hành (4, 5, 6, 7) và Phần 4 Giải thích mở tự do;
     - Phần 5 Vận dụng (bước 8, bước 9) mở khi hoàn thành đủ cả 4 bước Tiến hành 4, 5, 6, 7. */
  function canEnter(i) {
    if (i <= 1) return true;
    if (i === 2) return !!D.done[1];
    if (i >= 3 && i <= 6) return true;
    return !!(D.done[3] && D.done[4] && D.done[5] && D.done[6]);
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
        big: String(TOUR.length),
        unit: 'bàn thí nghiệm',
        cells: [
          ['Điều chế', 'Cl₂ trong tủ hút'],
          ['Halogen thử', 'Cl₂ · Br₂ · I₂'],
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
      const cols = steps[S.step].cols || BENCH[ui.bench].cols;
      const list = rows(S.step).map((r) =>
        Array.isArray(r.cols) ? r : { ...r, cols: [r.c1, r.c2, r.c3, r.c4, r.c5].slice(0, cols.length).map((v) => v ?? '–') },
      );
      ui.table.replaceChildren(resultTable(list, cols));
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

  /* Nguyên văn Kết luận từng bước từ mục 8 đề bài CHEM10-05 */
  function conclusion(i) {
    switch (i) {
      case 0:
        return [
          'Phòng thí nghiệm gồm 5 bàn: bàn 1 lắp bộ điều chế Cl₂ từ KMnO₄ và HCl đặc trong tủ hút có bình rửa khí và cốc NaOH hấp thụ khí thừa; các bàn 2, 3, 4 thử lần lượt nước Cl₂, nước Br₂, nước I₂ với dung dịch muối halide có ống đối chứng và ống so màu; bàn 5 đối chiếu mẫu kết quả để xếp thứ tự tính oxi hoá.',
          [
            'Khí Cl₂ và hơi Br₂ rất độc nên mọi phép thử liên quan đều tiến hành trong tủ hút quạt đang chạy.',
            'Ống đối chứng nước cất và ống so màu H₂O giúp phân biệt màu mới sinh ra do phản ứng với màu sẵn có của thuốc thử.',
          ],
          '',
        ];
      case 1:
        return [
          'Lắp kín bộ dụng cụ trong tủ hút theo đúng chiều dòng khí (phễu HCl đặc → bình cầu KMnO₄ → bình rửa NaCl bão hoà → bình thu khí → cốc NaOH) và bật quạt trước khi mở khoá phễu giúp thu đầy khí Cl₂ màu vàng lục mà đồng hồ phòng luôn giữ ở mức An toàn; mở khoá nhỏ nhanh làm đầy bình nhanh gấp đôi mức nhỏ chậm nhưng cùng tạo khí Cl₂ theo phản ứng giữa KMnO₄ và HCl đặc.',
          [
            'Bình rửa chứa NaCl bão hoà giữ lại hơi HCl bay theo khí, còn cốc dung dịch NaOH hấp thụ khí Cl₂ thừa theo phản ứng Cl₂ + 2NaOH → NaCl + NaClO + H₂O.',
            'Khí Cl₂ rất độc nên ngoài đời chỉ điều chế trong tủ hút; bài chỉ mô phỏng hiện tượng và không hiển thị tỉ lệ pha chế.',
          ],
          '',
        ];
      case 2:
        return [
          'Khi quạt tủ hút tắt hoặc cốc NaOH hấp thụ khí thừa bị nhấc ra, khí Cl₂ thoát khỏi đường thu làm khí vàng lục loang trong tủ và đồng hồ khí độc vọt lên vùng Nguy hiểm; chỉ khi bật lại quạt và đặt cốc NaOH về đúng chỗ thì khí mới được hút sạch về mức An toàn.',
          [
            'Cả hai rào chắn an toàn (tủ hút đang chạy và cốc NaOH hấp thụ khí thừa) đều bắt buộc phải sẵn sàng trước khi sinh khí Cl₂.',
            'Khi xảy ra rò rỉ khí độc, bước đầu tiên là ngừng nguồn sinh khí (khoá phễu) và khôi phục hệ thống thông gió, hấp thụ.',
          ],
          '',
        ];
      case 3:
        return [
          'Khi nhỏ nước Cl₂ 0,05 M vào 2,0 mL dung dịch NaBr 0,10 M ở 25 °C, dung dịch chuyển sang màu vàng cam rồi cam (tạo Br₂, đậm dần từ 10 đến 40 giọt khi Br⁻ vừa phản ứng hết), trong khi ống đối chứng nhỏ cùng số giọt H₂O vẫn trong suốt không màu.',
          [
            'Cl₂ đã oxi hoá ion Br⁻ thành đơn chất Br₂ theo phương trình Cl₂ + 2NaBr → 2NaCl + Br₂, chứng tỏ tính oxi hoá của Cl₂ mạnh hơn Br₂.',
            'Ống đối chứng giữ không màu xác nhận màu cam không phải do pha loãng hay do nước cất gây ra.',
          ],
          '',
        ];
      case 4:
        return [
          'Khi nhỏ nước Cl₂ 0,05 M vào 2,0 mL dung dịch KI 0,10 M ở 25 °C, ở mức nhỏ ít (dưới 40 giọt, còn dư ion I⁻) dung dịch có màu đỏ nâu do I₂ tan tạo ion I₃⁻; từ mốc 40 giọt trở lên (hết ion I⁻, như lượt 50 giọt) I₂ tách ra thành kết tủa tinh thể xám đen (25,38 mg); khi nhỏ thêm 10 giọt hồ tinh bột, ống thí nghiệm hoá xanh đen còn ống đối chứng vẫn không màu.',
          [
            'Cl₂ oxi hoá được ion I⁻ thành đơn chất I₂ theo phương trình Cl₂ + 2KI → 2KCl + I₂, nên tính oxi hoá của Cl₂ mạnh hơn I₂.',
            'Hồ tinh bột chỉ chuyển màu xanh đen khi gặp đơn chất I₂ (không đổi màu với ion I⁻ ở ống đối chứng), là dấu hiệu nhận biết trực tiếp I₂.',
          ],
          '',
        ];
      case 5:
        return [
          'Khi nhỏ cùng số giọt nước Br₂ 0,05 M vào ba ống 2,0 mL ở 25 °C, ống KI chuyển sang màu đỏ nâu ở mức 20 giọt (và tách kết tủa tinh thể xám đen I₂ từ mốc 40 giọt trở lên, như lượt 50 giọt), còn ống NaCl giữ nguyên màu cam pha loãng giống hệt ống so màu H₂O.',
          [
            'Br₂ đẩy được I₂ ra khỏi dung dịch KI (Br₂ + 2KI → 2KBr + I₂) nhưng không đẩy được Cl₂ ra khỏi dung dịch NaCl.',
            'Từ kết quả này rút ra thứ tự tính oxi hoá: Cl₂ > Br₂ > I₂ xét trên hai cặp so với Br₂.',
          ],
          '',
        ];
      case 6:
        return [
          'Khi nhỏ cùng số giọt nước I₂ 0,01 M vào ba ống 2,0 mL ở 25 °C, cả hai ống NaBr và NaCl đều giữ đúng sắc nâu nhạt của nước I₂ pha loãng giống hệt ống so màu H₂O, không xuất hiện màu hay kết tủa mới.',
          [
            'I₂ không oxi hoá được ion Br⁻ và cũng không oxi hoá được ion Cl⁻, tức I₂ có tính oxi hoá yếu hơn cả Br₂ và Cl₂.',
            'Ống so màu H₂O nhận cùng số giọt nước I₂ giúp phân biệt rõ màu sẵn có của thuốc thử với màu do phản ứng sinh ra.',
          ],
          '',
        ];
      case 7:
        return [
          'Từ kết quả bốn thí nghiệm đẩy halogen, tính oxi hoá của ba đơn chất halogen giảm dần theo thứ tự Cl₂ > Br₂ > I₂.',
          [
            'Halogen đứng trước (tính oxi hoá mạnh hơn) lấy electron của ion halide đứng sau và đẩy halogen yếu hơn ra khỏi dung dịch muối: Cl₂ đẩy được cả Br₂ và I₂; Br₂ chỉ đẩy được I₂; I₂ không đẩy được ai.',
          ],
          '',
        ];
      default: {
        const r = S.satVuaDat || latest(8, (x) => x.dat) || { vBanDau: vKiSatBan(lab.benches.cl) };
        const v = r.vBanDau;
        const G = giotVuaDuI(v, 'Cl2');
        const mI2 = fmt(phanUngHalogen('Cl2', 'KI', G, v, false).mgKetTua, 2);
        const V = fmt(v, 1);
        return [
          `Với ${V} mL dung dịch KI 0,10 M (tỉ lệ 20 giọt nước Cl₂ 0,05 M cho mỗi 1,0 mL KI 0,10 M theo phương trình Cl₂ + 2KI → 2KCl + I₂), ion I⁻ vừa phản ứng hết tại mốc ${G} giọt và tách ra ${mI2} mg tinh thể I₂ xám đen; dừng trong khoảng ${G}–${G + 1} giọt là vừa đủ.`,
          [
            `Trước mốc ${G} giọt dung dịch còn dư I⁻ nên I₂ tan thành I₃⁻ màu đỏ nâu; ngay khi hết sạch I⁻ tại giọt thứ ${G}, I₂ tách ra thành kết tủa xám đen báo hiệu điểm kết thúc.`,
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
    if (i === 7) S.xepVuaDat = false;
    if (i === 8) {
      S.satSeed = seedMoi(S.satSeed);
      S.satVuaDat = null;
    }
    setBench(i, true);
    showEq(shown);
    shell.save();
    shell.refresh();
    shell.rerenderPanel();
    toast(i === 8 ? 'Đã đặt lại Sát hạch: mẫu KI đã đổi sang thể tích mới.' : 'Đã đặt lại bước: bàn về trạng thái đầu của bước này.');
  }

  /* Hai bước có chấm (bước 8 Xếp tính oxi hoá và bước 9 Sát hạch) không có nút Hiện kết luận trước khi đạt */
  const laBuocCham = (i) => i === 7 || i === 8;

  function renderCard(i, host) {
    const s = steps[i];
    const done = !!D.done[i];
    const cham = laBuocCham(i);
    const open = i === 7 ? S.xepVuaDat : i === 8 ? !!S.satVuaDat : done || !!D.reveal[i];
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
          !cham &&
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
        done &&
          !shell.uxMix &&
          i < steps.length - 1 &&
          canEnter(i + 1) &&
          h('button', { class: 'lk-btn', type: 'button', onclick: () => shell.go(i + 1) }, `Sang bước ${i + 2} ›`),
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
      const laSai = i === 2;
      VIEC_DC_B2.forEach((sid) => lab.enable('dieu_che', sid, !laSai));
      if (laSai) {
        lab.enable('dieu_che', 'chonLoi3', true);
        lab.enable('dieu_che', 'tatQuat3', true);
        lab.enable('dieu_che', 'batLaiQuat3', true);
        lab.enable('dieu_che', 'nhacNaOH3', false);
        lab.enable('dieu_che', 'datLaiNaOH3', false);
        lab.enable('dieu_che', 'moPheuSai', true);
        lab.setup('dieu_che', { step: 2 });
      } else {
        VIEC_DC_B3.forEach((sid) => lab.enable('dieu_che', sid, false));
        lab.setup('dieu_che', { step: 1 });
      }
      return;
    }

    if (b === 'cl') {
      const laB4 = i === 3;
      const laB5 = i === 4;
      const laB9 = i === 8;
      VIEC_CL_B4.forEach((sid) => lab.enable('cl', sid, laB4));
      VIEC_CL_B5.forEach((sid) => lab.enable('cl', sid, laB5));
      VIEC_CL_B9.forEach((sid) => lab.enable('cl', sid, laB9));
      if (laB9) {
        S.satVuaDat = null;
        lab.setup('cl', { step: 8, seed: S.satSeed });
      } else {
        lab.setup('cl', { step: i, seed: null });
      }
      return;
    }

    if (b === 'xep') {
      S.xepVuaDat = false;
      lab.setup('xep', { step: 7 });
      return;
    }

    lab.setup(b, { step: i });
  }

  return {
    lab,
    state: S,
    canEnter,
    mix: {
      bid: () => steps[S.step].bench,
      reset: resetStep,
      replay(i) {
        if (i !== 3) return;
        const r = latest(3);
        if (!r || !lab.replay) return;
        lab.replay('cl', r.level);
        S.at.cl = -1;
      },
      knob: {
        rows: () => Object.entries(D.rows).flatMap(([st, list]) => list.map((r) => ({ ...r, step: Number(st), id: st + '/' + r.key }))),
        same: (r) => r.step === S.step && r.key === lab.benches[steps[S.step].bench]?.run?.row?.key,
      },
      compareRows: (rs) => rs.slice(-2),
      cols: COLS_MIX,
      nextAction(i) {
        if (i === 0) return { label: 'Quan sát bàn Điều chế Cl₂', act: () => pick('dieu_che') };
        const bid = steps[i].bench;
        if (!bid) return null;
        const B = lab.benches[bid];
        const pr = lab.proc(bid);
        if (pr.busy || (pr.run && !pr.run.done)) return { label: 'Đang chạy…', disabled: true };

        /* Bước 3: sau khi rò rỉ bị khoá phễu, dẫn ngay tới việc khắc phục tương ứng */
        if (i === 2 && B.data.leaked && !B.data.fixed) {
          if (!B.data.fan) return { label: 'Khắc phục: bật lại quạt tủ hút', act: () => lab.act('dieu_che', 'batLaiQuat3') };
          if (B.data.trapOut) return { label: 'Khắc phục: đặt lại cốc NaOH vào ống dẫn', act: () => lab.act('dieu_che', 'datLaiNaOH3') };
        }

        /* Bước 5: sau khi nhỏ nước Cl₂ vào KI, nhắc nhỏ 10 giọt hồ tinh bột trước khi Làm lại */
        if (i === 4 && B.data.daNhoExp && !B.data.daThuTinhBot) {
          return { label: 'Nhỏ 10 giọt hồ tinh bột vào cả hai ống kiểm tra I₂', act: () => lab.act('cl', 'nhoTinhBot') };
        }

        /* Bước 9 Sát hạch: dư Cl₂ → buộc Làm lại sang đề mới; chưa tới mốc → tiếp tục nhỏ cộng dồn */
        if (i === 8) {
          if (B.data.khoa) return { label: 'Làm lại để thử đề mới', act: () => lab.rinse('cl') };
          if (B.data.satDat) return null;
          if (B.st.batQuat9 && B.st.chonGiot9) {
            return { label: `Nhỏ thêm ${B.level.buocGiot || 2} giọt nước Cl₂ vào ống KI`, act: () => lab.act('cl', 'nhoCl9') };
          }
          return null;
        }

        if (pr.rinse && pr.rinse.next) {
          return { label: 'Làm lại: đổ vào cốc thải, rửa ở vòi, tráng nước cất', act: () => lab.rinse(bid) };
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
