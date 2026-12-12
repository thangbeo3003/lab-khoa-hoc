// Bài CHEM12-04: Thử màu ngọn lửa và phổ phát xạ (Hoá 12, bài 24, tr. 112).
// Nối 5 bước của lộ trình với phòng lab 4 bàn kiểu ngon_lua ở cả hai chế độ 2D và 3D.
// Chú thích chèn giữa dòng nhiều lệnh dùng /* */.
import { h } from '../../shell/shell.js';
import { procList, resultTable, bindSafeArea, vcard, benchCard, tuckHandles, zoomBox } from '../../shell/labui.js';
import { createLab } from '../../kit/labset.js';
import { meta, steps, MIX, lab as DECL } from './giao_an.js';
import { MAU_ION, DANH_SACH_IA, DANH_SACH_IIA, DANH_SACH_LOC, LO_AN } from './model.js';

export { meta, steps, MIX };

const flat = new URLSearchParams(location.search).get('mode') === '2d';
const { createLab2d } = flat ? await import('../../flat/labset2d.js') : {};

const BENCH = Object.fromEntries(DECL.benches.map((b) => [b.id, b]));
const TOUR = DECL.benches.map((b) => b.id);
const STEP_OF_BENCH = { ia: 1, iia: 2, loc: 3, an: 4 };

export function createLesson(shell) {
  DECL.glass = 'e';
  const lab = (flat ? createLab2d : createLab)(shell.els.stage, DECL);
  const stage = lab.stage;
  import('../../kiem/kiem_bo_cuc.js').then((m) => m.ganKiemBoCuc(lab));
  shell.els.stage.closest('.lk').classList.add('is-v3');

  const D = shell.state.data;
  D.done = D.done || {};
  D.reveal = D.reveal || {};
  D.picks = D.picks || [];
  D.rows = D.rows || {};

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
    datLuotAn: false,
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
  const toast = (text) => {
    if (!text) return;
    toastEl.textContent = text;
    toastEl.hidden = false;
    toastT = 5;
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
    if (!b) { eqCard.hidden = true; return; }
    const B = lab.benches[id];
    const eqText = id === 'an' ? (B && B.data.ketQuaCham === 'dat' ? b.eqSauDat : '') : b.eq;
    if (!eqText) { eqCard.hidden = true; return; }
    const cond = typeof b.cond === 'function' ? b.cond(B) : b.cond;
    eqCard.hidden = false;
    eqCard.replaceChildren(
      h('small', {}, h('i', { style: `background:${b.color}` }), b.name),
      h('b', { text: eqText }),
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

  /* ---------- Ghi dòng bảng kết quả và lời báo theo đúng mẫu vừa thử (CD10) ---------- */
  function ghiDongTienHanh(B, row) {
    const stepIdx = STEP_OF_BENCH[B.id];
    if (stepIdx == null) return;
    row.at = Date.now();
    const list = rows(stepIdx);
    if (!row.ban) {
      const idx = list.findIndex((r) => !r.ban && r.ma === row.ma);
      if (idx >= 0) list[idx] = { ...list[idx], ...row };
      else list.push(row);
    } else {
      list.push(row);
      if (list.length > 8) {
        const idxBan = list.findIndex((r) => r.ban);
        if (idxBan >= 0) list.splice(idxBan, 1);
      }
    }
    shell.save();
    syncTable();
    syncRead();
    if (row.ban) {
      toast('Dây Pt chưa rửa: ngọn lửa bị lẫn màu mẫu cũ. Hãy rửa dây trong HCl rồi thử lại mẫu này.');
    } else {
      toast(`${row.cond}: ngọn lửa nhuộm màu ${MAU_ION[row.ma].tenMau}.`);
    }
  }

  function capNhatSoiTienHanh(B, ma, ban, patch) {
    const stepIdx = STEP_OF_BENCH[B.id];
    if (stepIdx == null) return;
    const list = rows(stepIdx);
    const idx = ban
      ? list.map((r, k) => (r.ban && r.ma === ma ? k : -1)).filter((k) => k >= 0).pop()
      : list.findIndex((r) => !r.ban && r.ma === ma);
    if (idx != null && idx >= 0) list[idx] = { ...list[idx], ...patch, at: Date.now() };
    shell.save();
    syncTable();
    syncRead();
    if (B.id === 'ia') {
      toast(ban ? `Dây Pt chưa rửa: phổ hiện cả vạch mẫu cũ (${patch.ref}).` : `${MAU_ION[ma].ct} · 1,0 M: kính quang phổ hiện vạch ${patch.ref}.`);
    } else if (B.id === 'loc') {
      toast(ban ? `Dây Pt chưa rửa: qua kính cobalt thấy ${patch.ref}.` : `Qua kính lọc cobalt xanh: thấy ${patch.ref}.`);
    }
  }

  function dongBoBangAn(B) {
    const list = [];
    LO_AN.forEach((lo) => {
      const thu = B.data.thuAn[lo];
      const maGan = B.data.gan[lo];
      if (!thu && !maGan) return;
      const hienTuong = thu
        ? `${thu.mauLuaHoa || 'chưa đốt'} · ${thu.cobalt ? thu.cobalt : 'chưa soi kính'}`
        : 'chưa thử lửa';
      const nhan = maGan ? MAU_ION[maGan].ct : 'chưa gán';
      const kq = B.data.ketQuaCham === 'dat'
        ? 'Đúng'
        : B.data.ketQuaCham === 'sai'
          ? 'Chưa đúng'
          : maGan
            ? 'Chờ đủ 3 lọ'
            : 'Đang thử';
      list.push({ key: lo, lo, cond: `Mẫu ${lo}`, exp: hienTuong, ref: nhan, ratio: kq, at: Date.now() });
    });
    D.rows[4] = list;
    shell.save();
    syncTable();
    syncRead();
  }

  BENCH.ia.onGhiDong = ghiDongTienHanh;
  BENCH.ia.onCapNhatSoi = capNhatSoiTienHanh;
  BENCH.ia.onKiemXong = () => { check(); shell.refresh(); };

  BENCH.iia.onGhiDong = ghiDongTienHanh;
  BENCH.iia.onKiemXong = () => { check(); shell.refresh(); };

  BENCH.loc.onGhiDong = ghiDongTienHanh;
  BENCH.loc.onCapNhatSoi = capNhatSoiTienHanh;
  BENCH.loc.onKiemXong = () => { check(); shell.refresh(); };

  BENCH.an.onKhoiTaoAn = () => {
    D.rows[4] = [];
    S.datLuotAn = false;
    D.reveal[4] = false;
    if (shown === 'an') showEq('an');
    if (S.step === 4) shell.refresh();
  };
  BENCH.an.onDongBoBangAn = dongBoBangAn;
  BENCH.an.onChamAn = (B, dat) => {
    S.datLuotAn = !!dat;
    showEq(shown);
    if (dat) {
      check();
      shell.refresh();
      shell.rerenderPanel();
      toast('ĐẠT Sát hạch: em đã phân biệt đúng cả 3 lọ mẫu mất nhãn LiCl, NaCl và KCl + NaCl.');
    } else {
      shell.refresh();
      shell.rerenderPanel();
    }
  };

  /* ---------- Sự kiện từ bộ máy bàn ---------- */
  lab.on('pick', pick);
  lab.on('say', toast);
  lab.on('rinse', (bid) => {
    const B = lab.benches[bid];
    if (!B) return;
    /* Tắt ngọn lửa đèn khí ngay trước khi mang cốc HCl đi rửa (an toàn G3.5) */
    if (B.data.denBat) {
      B.ngonLua('den', 0);
      B.tag('den', 'Đèn khí · tắt');
      B.data.denBat = false;
    }
    if (bid === 'an') {
      B._doiSeed = true;
      S.datLuotAn = false;
      D.reveal[4] = false;
      D.rows[4] = [];
      shell.save();
      if (S.step === 4) shell.refresh();
    }
  });
  lab.on('change', (bid) => {
    if (shown === bid) showEq(bid);
    if (S.ui && S.ui.bench === bid) {
      syncProc();
      syncTable();
      syncRead();
    }
    if (S.step === STEP_OF_BENCH[bid]) check();
  });

  /* ---------- Điều kiện hoàn thành từng bước và khoá bước 5 ---------- */
  const duBaMauSach = (stepIdx, danhSach, canSoiKey = null) => {
    const ds = rows(stepIdx).filter((r) => !r.ban && (!canSoiKey || r[canSoiKey]));
    const daCo = new Set(ds.map((r) => r.ma));
    return danhSach.every((ma) => daCo.has(ma));
  };

  const DONE = [
    () => S.moved || S.picks.size > 0,
    () => duBaMauSach(1, DANH_SACH_IA, 'daSoiPho') && !lab.benches.ia.data.denBat && !!lab.benches.ia.data.daTatDen,
    () => duBaMauSach(2, DANH_SACH_IIA) && !lab.benches.iia.data.denBat && !!lab.benches.iia.data.daTatDen,
    () => duBaMauSach(3, DANH_SACH_LOC, 'daSoiCobalt') && !lab.benches.loc.data.denBat && !!lab.benches.loc.data.daTatDen,
    () => !!S.datLuotAn,
  ];

  function canEnter(i) {
    if (i === 4) return !!(D.done[1] && D.done[2] && D.done[3]);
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
    if (toastT > 0) { toastT -= dt; if (toastT <= 0) toastEl.hidden = true; }
    if (cam0 && resetBtn.hidden && stage.camera && stage.camera.position.distanceTo(cam0) > 0.08) {
      resetBtn.hidden = false;
      if (S.step === 0) { S.moved = true; check(); }
    }
    S.acc += dt;
    if (S.acc >= 0.15) { S.acc = 0; syncRead(); }
  }

  /* ---------- Bảng điều khiển (tab Tham số) ---------- */
  function readout(i) {
    if (i === 0) {
      return {
        label: 'Phòng thí nghiệm hôm nay có',
        big: String(TOUR.length),
        unit: 'bàn ngọn lửa',
        cells: [
          ['Đối chứng nền', 'HCl 2,0 M'],
          ['Quan sát bằng', 'kính phổ & cobalt'],
          ['Đã xem', `${TOUR.filter((id) => S.picks.has(id)).length}/${TOUR.length}`],
        ],
      };
    }
    const b = steps[i].bench;
    return BENCH[b].chem.read(lab.benches[b]);
  }

  function syncRead() {
    const ui = S.ui;
    if (!ui) return;
    const r = readout(S.step);
    ui.label.textContent = r.label;
    ui.big.textContent = r.big;
    ui.unit.textContent = r.unit ? ' ' + r.unit : '';
    r.cells.forEach((c, n) => ui.cells[n].set(c[0], c[1]));
  }

  const put = (host, ...kids) => host.append(...kids.flat(3).filter(Boolean));
  const ph = (title, hint) => h('div', { class: 'lk-ph' }, h('b', { text: title }), h('span', { text: hint }));
  function syncProc() { const ui = S.ui; if (ui && ui.proc) { ui.proc.replaceChildren(); put(ui.proc, procList(lab, ui.bench)); } }
  function syncTable() { const ui = S.ui; if (ui && ui.table) ui.table.replaceChildren(resultTable(rows(S.step), BENCH[ui.bench].cols)); }

  function renderPanel(i, host) {
    const b = steps[i].bench;
    const cells = [0, 1, 2].map(() => vcard());
    const label = h('span'), big = h('b'), unit = h('em');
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
        text: BENCH[id].cond,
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

  /* ---------- Thẻ "Bước này" (tab Hướng dẫn) & câu Kết luận nguyên văn từ đề ---------- */
  const where = (id) => {
    const b = BENCH[id];
    return h('p', { class: 'lk-where' },
      h('i', { class: 'lk-dot', style: `background:${b.color}` }),
      h('span', {}, h('b', { text: b.name + '. ' }), b.text, b.note ? ' ' + b.note : ''));
  };

  function conclusion(i) {
    switch (i) {
      case 0:
        return [
          'Phòng thí nghiệm có 4 bàn kiểu ngọn lửa đèn khí: 3 bàn ở phần Tiến hành lần lượt khảo sát màu lửa và vạch phổ của nhóm IA (Li⁺, Na⁺, K⁺), mở rộng màu lửa của nhóm IIA (Ca²⁺, Sr²⁺, Ba²⁺), dùng kính lọc cobalt xanh tách K⁺ khỏi tạp Na⁺; bàn thứ 4 ở phần Vận dụng nhận biết 3 mẫu mất nhãn.',
          [
            'Mỗi bàn đều có cốc HCl 2,0 M rửa sạch vòng dây Pt làm đối chứng nền lửa xanh nhạt trước khi thử mẫu mới.',
            'Xong mỗi lượt thử trên bàn đều phải tắt đèn khí và đổ dung dịch HCl đã dùng vào cốc thải.',
          ],
          '',
        ];
      case 1:
        return [
          'Trên ngọn lửa xanh nhạt của đèn khí (đối chứng vòng dây Pt rửa HCl không đổi màu lửa), mỗi cation nhóm IA cho màu lửa và vạch phát xạ đặc trưng riêng: Li⁺ (LiCl) cháy đỏ tía với vạch đỏ 670,8 nm; Na⁺ (NaCl) cháy vàng tươi với vạch vàng 589,0 nm; K⁺ (KCl) cháy tím nhạt với vạch tím 404,4 nm và vạch đỏ sẫm 766,5 nm.',
          [
            'Theo hệ thức ΔE = h·c/λ, vạch phổ có bước sóng λ càng ngắn thì ứng với bước nhảy năng lượng electron càng lớn; bộ vạch λ của mỗi nguyên tố là duy nhất nên kính quang phổ giúp nhận diện chính xác từng kim loại kiềm.',
            'Nếu không rửa sạch vòng dây bằng HCl và đốt hết vết muối cũ trước khi lấy mẫu mới, vết Na⁺ còn bám trên dây sẽ phát ánh vàng mạnh làm sai lệch màu của mẫu sau.',
          ],
          '',
        ];
      case 2:
        return [
          'Khi đốt trên vòng dây Pt sạch (đối chứng HCl giữ lửa xanh nhạt), ba muối chloride nhóm IIA nhuộm ngọn lửa sang ba sắc màu phân biệt rõ: CaCl₂ (Ca²⁺) cho màu đỏ cam, SrCl₂ (Sr²⁺) cho màu đỏ son và BaCl₂ (Ba²⁺) cho màu lục vàng.',
          [
            'Trong ngọn lửa của muối kiềm thổ, bức xạ màu đặc trưng đến từ sự kích thích nhiệt của cả nguyên tử và các phân tử / gốc chứa kim loại ở pha khí (ứng dụng tạo pháo hoa màu đỏ từ hợp chất Sr và màu lục từ hợp chất Ba).',
            'Các muối Sr²⁺ và nhất là Ba²⁺ tan trong nước rất độc khi nuốt, còn chế phẩm pháo hoa dễ cháy nổ nên chỉ khảo sát lượng vi mô trong phòng thí nghiệm và tuyệt đối không tự chế pháo hoa.',
          ],
          '',
        ];
      case 3:
        return [
          'Khi nhìn trực tiếp bằng mắt thường, hỗn hợp KCl + NaCl (1,0 / 0,10 M) cháy vàng tươi giống hệt NaCl nguyên chất vì phát xạ vàng 589,0 nm của Na⁺ rất mạnh đã che khuất màu tím nhạt của K⁺; khi nhìn qua kính lọc cobalt xanh, ánh vàng của NaCl bị hấp thụ hết (nền tối xanh sẫm), còn cả KCl và hỗn hợp KCl + NaCl đều hiện rõ màu tím hồng của K⁺.',
          [
            'Chỉ một lượng nhỏ tạp Na⁺ (tỉ lệ mol 1 : 10 so với K⁺) đã đủ làm ngọn lửa ngả vàng vì vạch 589,0 nm có cường độ phát xạ rất lớn và rơi gần vùng mắt người nhạy nhất (~555 nm).',
            'Đặt kính lọc cobalt xanh trước mắt là phép kiểm bắt buộc khi thử ngọn lửa tìm K⁺ để loại bỏ nhiễu ánh vàng từ tạp Na⁺.',
          ],
          '',
        ];
      default:
        return [
          'Kết hợp thử màu ngọn lửa trên vòng dây Pt sạch với kính lọc cobalt xanh (và kính quang phổ) đã phân biệt trọn bộ 3 mẫu mất nhãn: lọ cho lửa đỏ tía (qua cobalt thấy đỏ sẫm tối, vạch 670,8 nm) là LiCl; trong hai lọ cùng cho lửa vàng tươi khi nhìn trực tiếp, lọ bị kính cobalt chặn tối (chỉ có vạch 589,0 nm) là NaCl đơn chất, còn lọ hiện sắc tím hồng qua kính cobalt (có đủ các vạch 404,4, 589,0 và 766,5 nm) là hỗn hợp KCl + NaCl.',
          [
            'Rửa sạch vòng dây bằng HCl rồi đốt kiểm tra nền lửa xanh trước mỗi mẫu mới giúp ngăn vết Na⁺ từ lọ trước lây sang làm lọ LiCl bị ngả vàng cam.',
          ],
          '',
        ];
    }
  }

  function resetStep(i) {
    if (i === 4) {
      lab.benches.an._doiSeed = true;
      S.datLuotAn = false;
    } else {
      D.done[i] = false;
    }
    D.reveal[i] = false;
    D.rows[i] = [];
    if (i === 0) { S.picks.clear(); D.picks = []; S.moved = false; S.tour = null; focus(null); }
    setBench(i, true);
    shell.save();
    shell.refresh();
    shell.rerenderPanel();
    toast(i === 4 ? 'Đã đặt lại bước Sát hạch với bộ mẫu bí ẩn mới.' : 'Đã đặt lại bước: bàn về trạng thái đầu của bước này.');
  }

  function renderCard(i, host) {
    const s = steps[i];
    const done = !!D.done[i];
    /* Bước 5 Sát hạch (i === 4) không có nút Hiện kết luận và chỉ mở Kết luận khi lượt hiện tại đã chấm đạt (CH5) */
    const open = i === 4 ? !!S.datLuotAn : (done || !!D.reveal[i]);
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
        h('p', { text: flat && i === 0 ? 'Chạm vào hình một bàn để xem dụng cụ thử màu ngọn lửa.' : s.todo })),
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
      h('div', { class: 'lk-cardfoot' },
        i !== 4 && !open && h('button', { class: 'lk-btn is-pri', type: 'button', onclick: () => { D.reveal[i] = true; shell.save(); shell.refresh(); } }, 'Hiện kết luận'),
        h('button', { class: 'lk-btn', type: 'button', onclick: () => resetStep(i) }, 'Đặt lại bước này'),
        done && !shell.uxMix && i < steps.length - 1 && h('button', { class: 'lk-btn', type: 'button', onclick: () => shell.go(i + 1) }, `Sang bước ${i + 2} ›`)),
    );
    requestAnimationFrame(syncInsets);
  }

  function setBench(i, force) {
    const b = steps[i].bench;
    if (!b) return;
    if (!force && S.at[b] === i) return;
    S.at[b] = i;
    lab.reset(b);
  }

  const latestRow = (i) => {
    const list = rows(i);
    return list.length ? list[list.length - 1] : null;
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
        const r = b && latestRow(i);
        if (!r || !lab.replay) return;
        lab.replay(b, { mau: r.ma });
        S.at[b] = -1;
      },
      knob: {
        rows: () => [1, 2, 3].flatMap((stepIdx) => rows(stepIdx).map((r, k) => ({ ...r, step: stepIdx, id: `${stepIdx}/${r.key}_${k}` }))),
        same: (r) => {
          const b = steps[S.step].bench;
          const B = b && lab.benches[b];
          const cur = B && B.data && B.data.ketQuaVuaDot;
          return r.step === S.step && !!cur && r.ma === cur.ma && !!r.ban === !!cur.ban;
        },
      },
      cols: {
        cond: ['Dung dịch mẫu', (r) => r.cond],
        iaMau: ['Màu lửa', (r) => r.exp],
        iaPho: ['Vạch phổ (nm)', (r) => r.ref],
        iiaIon: ['Cation', (r) => r.exp],
        iiaMau: ['Màu lửa', (r) => r.ref],
        locTrucTiep: ['Trực tiếp', (r) => r.exp],
        locCobalt: ['Qua cobalt', (r) => r.soCobalt || r.ref],
        locNhanXet: ['Nhận xét', (r) => r.soNhanXet || r.ratio],
        day: ['Dây Pt', (r) => r.ratio],
      },
      nextAction(i) {
        if (i === 0) return { label: 'Quan sát Bàn 1 · Nhóm IA', act: () => pick('ia') };
        const bid = steps[i].bench;
        const B = bid && lab.benches[bid];
        if (!B) return null;
        if (lab.proc(bid)?.busy) return { label: 'Đang thao tác…', disabled: true };
        if (bid === 'an' && B.data.khoa) {
          return { label: 'Làm lại để thử đề mới', act: () => lab.rinse('an') };
        }
        if (bid !== 'an' && !B.data.denBat && B.data.daTatDen && !D.done[i]) {
          return { label: 'Châm đèn khí để thử mẫu tiếp theo', act: () => lab.act(bid, 'chamDen') };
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
    isDone(i) { return !!D.done[i]; },
  };
}
