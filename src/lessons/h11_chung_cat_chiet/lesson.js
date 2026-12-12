/* Nối 4 bước của bài CHEM11-05 (Chưng cất và chiết hợp chất hữu cơ) với phòng thí nghiệm 2D / 3D và khung MIX.
   Quản lý tiến độ từng màn, đồ thị nhiệt độ hơi T–t (RunGraph), bảng kết quả nhiều cột và luật chấm Sát hạch theo seed. */

import { h, fmt } from '../../shell/shell.js';
import { RunGraph } from '../../shell/graph.js';
import { procList, bindSafeArea, vcard, benchCard, tuckHandles, zoomBox } from '../../shell/labui.js';
import { createLab } from '../../kit/labset.js';
import {
  V0_CAT,
  P_BEP_W,
  T_SOI_ETOH,
  T_SOI_H2O,
  PHAN_TRAM_KL_AZ,
  KD_CAR,
  MAU_A,
  MAU_B,
  moPhongChungCat,
  trangThaiCatTai,
  chietNhieuLan,
  seedDauPhien,
  mucTieu,
  seedMoi,
} from './model.js';
import { meta, steps, MIX, lab as DECL, CH4_SAI } from './giao_an.js';

export { meta, steps, MIX };

const flat = new URLSearchParams(location.search).get('mode') === '2d';
const { createLab2d } = flat ? await import('../../flat/labset2d.js') : {};

export const DO_THI_OPTS = Object.freeze({
  yMin: 20,
  yMax: 100,
  yStep: 20,
  yUnit: '°C',
  xUnit: 's',
  yTitle: '°C',
  ref: T_SOI_ETOH,
  refLabel: '78,4 °C (sôi C₂H₅OH)',
});

export const UI_SO = Object.freeze({
  toastGiay: 5,
  nhipDocGiay: 0.1,
  nguongXoayCam: 0.08,
  toiDaDongBang: 8,
  henAnhLan1Ms: 1500,
  henAnhLan2Ms: 4500,
  henAnhVaoMs: 400,
});

const MAU_DUONG_CU = ['#087b91', '#6254f4', '#14624f', '#9a3412'];
const BENCH = Object.fromEntries(DECL.benches.map((b) => [b.id, b]));
const TOUR = DECL.benches.map((b) => b.id);

/* Các số cố định từ model.js cho câu kết luận chuẩn bước 2 và bước 3 */
const CAT_25_BAC = moPhongChungCat(25, 'bac_dau', P_BEP_W);
const CAT_25_QUA = moPhongChungCat(25, 'qua_bac', P_BEP_W);
const CAT_50_BAC = moPhongChungCat(50, 'bac_dau', P_BEP_W);
const CHIET_A_1 = chietNhieuLan(MAU_A.vNuoc, MAU_A.m0, 20, 1, KD_CAR);
const CHIET_A_2 = chietNhieuLan(MAU_A.vNuoc, MAU_A.m0, 10, 2, KD_CAR);

function bangKetQua(dsDong, cols) {
  if (!dsDong.length) {
    return h('p', { class: 'lk-msg', text: 'Chưa có lượt hoàn tất nào. Mỗi lượt hoàn tất sẽ ghi một dòng vào bảng.' });
  }
  return h(
    'table',
    { class: 'lk-table' },
    h('thead', {}, h('tr', {}, cols.map((c) => h('th', { text: c })))),
    h(
      'tbody',
      {},
      dsDong.map((r) =>
        h(
          'tr',
          {},
          (r.cells || []).map((val) => h('td', { text: val })),
        ),
      ),
    ),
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
  if (!D.seed) D.seed = seedDauPhien();
  if (D.satHienKetLuan == null) D.satHienKetLuan = false;

  shell.state.step = 0;

  const S = {
    step: 0,
    picks: new Set(D.picks),
    tour: null,
    tags: true,
    at: {},
    ui: null,
    chartTabGraph: null,
    acc: 0,
    moved: false,
    replaying: false,
    thumbs: {},
  };

  const rows = (i) => D.rows[i] || (D.rows[i] = []);
  const latest = (i, f = () => true) =>
    rows(i)
      .map((r, n) => [r.at || 0, n, r])
      .filter((x) => f(x[2]))
      .sort((a, c) => a[0] - c[0] || a[1] - c[1])
      .map((x) => x[2])
      .pop() || null;

  let shown = null;
  let cam0 = null;
  let toastT = 0;

  const eqCard = h('div', { class: 'lk-eqcard is-bottom', hidden: true });
  const toastEl = h('div', { class: 'lk-toast', hidden: true, role: 'status' });
  const resetBtn = h('button', { class: 'lk-btn lk-reset', type: 'button', hidden: true, onclick: () => stage.resetView() }, '⟲ Về góc chuẩn');
  shell.els.stage.append(eqCard, toastEl, resetBtn);

  stage.setMoveHandler((moved) => {
    cam0 = moved ? stage.camera.position.clone() : null;
    resetBtn.hidden = true;
  });
  stage.onFrame((dt) => {
    lab.update(dt);
    tick(dt);
  });

  const toast = (text, giay = UI_SO.toastGiay) => {
    toastEl.textContent = text;
    toastEl.hidden = false;
    toastT = giay;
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
        lab.setNames(S.tags, false);
      },
    },
    'Tên dụng cụ',
  );
  shell.els.actions.append(tagBtn);

  const syncInsets = bindSafeArea(shell, stage, () => (eqCard.hidden ? 0 : eqCard.offsetHeight));
  tuckHandles(shell, () => requestAnimationFrame(() => syncInsets()));
  zoomBox(lab, shell.els.stage);

  function makeThumbs() {
    if (S.step !== 0 || shown || cam0) return;
    const ins = syncInsets.insets();
    TOUR.forEach((id) => {
      S.thumbs[id] = lab.snapshot(id, ins);
    });
    lab.view('all', true);
    shell.rerenderPanel();
  }
  setTimeout(makeThumbs, UI_SO.henAnhLan1Ms);
  setTimeout(makeThumbs, UI_SO.henAnhLan2Ms);

  function showEq(id) {
    const b = id && BENCH[id];
    eqCard.hidden = !b;
    if (!b) return;
    const st = steps[S.step];
    const eqTxt = (st && st.bench === id && st.eq) || b.eq;
    const condRaw = st && st.bench === id && st.cond ? st.cond : b.cond;
    const cond = typeof condRaw === 'function' ? condRaw(lab.benches[id]) : condRaw;
    eqCard.replaceChildren(
      ...[
        h('small', {}, h('i', { style: `background:${b.color}` }), b.name),
        eqTxt && h('b', { text: eqTxt }),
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

  /* Điều kiện hoàn thành từng bước (mục 3 của đề) */
  const DONE = [
    () => S.moved || S.picks.size > 0,
    () =>
      rows(1).some((r) => r.phanTramDau === 25 && r.mocNgat === 'bac_dau') &&
      rows(1).some((r) => r.phanTramDau === 25 && r.mocNgat === 'qua_bac'),
    () => rows(2).some((r) => r.soLan === 1) && rows(2).some((r) => r.soLan === 2),
    () => rows(3).some((r) => !!r.dat),
  ];

  function check() {
    const i = S.step;
    if (D.done[i] || !DONE[i]()) return;
    D.done[i] = true;
    shell.save();
    shell.refresh();
  }

  /* Ghi nhận hoàn tất một lượt chưng cất ở bước 2 (sau khi thôi đun, để nguội và khoá nước sinh hàn) */
  BENCH.cat.onCatHoanTat = (_B, row) => {
    if (S.replaying || S.step !== 1 || !row) return;
    const item = { ...row, at: Date.now() };
    const list = rows(1);
    const idx = list.findIndex((r) => r.key === item.key);
    if (idx >= 0) list[idx] = item;
    else list.push(item);
    if (list.length > UI_SO.toiDaDongBang) list.shift();
    shell.save();
    syncTable();
    capNhatDoThi();
    check();
    shell.refresh();
    toast(
      `Hoàn tất lượt chưng cất C₂H₅OH ${item.phanTramDau} %: thu ${fmt(item.vCat, 1)} mL dịch cất đạt ${fmt(item.pctCat, 1)} % C₂H₅OH.`,
    );
  };

  /* Ghi nhận hoàn tất một lượt chiết ở bước 3 hoặc bước 4 Sát hạch */
  BENCH.chiet.onChietHoanTat = (_B, row, opts = {}) => {
    if (S.replaying || !row) return;
    if (!opts.laSat && S.step === 2) {
      const item = { ...row, at: Date.now() };
      const list = rows(2);
      const idx = list.findIndex((r) => r.key === item.key);
      if (idx >= 0) list[idx] = item;
      else list.push(item);
      if (list.length > UI_SO.toiDaDongBang) list.shift();
      shell.save();
      syncTable();
      check();
      shell.refresh();
      toast(
        `Hoàn tất phương án ${item.b3_c1}: tách được ${fmt(item.hieuSuat, 1)} % C₄₀H₅₆ (${fmt(item.mChiet, 2)} mg).`,
      );
      return;
    }

    if (opts.laSat && S.step === 3) {
      const item = { ...row, at: Date.now() };
      const list = rows(3);
      list.push(item);
      if (list.length > UI_SO.toiDaDongBang) list.shift();
      if (opts.dat) {
        D.done[3] = true;
        D.satHienKetLuan = true;
        shell.save();
        syncTable();
        syncProc();
        shell.refresh();
        toast(
          `ĐẠT mục tiêu ${fmt(item.mtLo, 1)}–${fmt(item.mtHi, 1)} %: thu hồi ${fmt(item.hieuSuat, 1)} % (${fmt(item.mChiet, 2)} mg C₄₀H₅₆).`,
        );
      } else {
        D.satHienKetLuan = false;
        shell.save();
        syncTable();
        syncProc();
        shell.refresh();
        toast(CH4_SAI);
      }
    }
  };

  lab.on('pick', pick);
  lab.on('say', (t) => toast(t));
  lab.on('mark', (_bid, m) => {
    if (m && m.say) toast(m.say);
  });
  lab.on('change', (bid) => {
    if (shown === bid) showEq(bid);
    if (S.ui && S.ui.bench === bid) syncProc();
    if (bid === 'cat') capNhatDoThi();
  });

  /* Làm lại (rinse): không bao giờ tự chuyển bước (CD11b); ở bước 4 luôn đổi seed sang khoảng mục tiêu mới (CH4) */
  lab.on('rinse', (bid) => {
    if (S.replaying) return;
    if (bid === 'chiet' && S.step === 3) {
      D.seed = seedMoi(D.seed || 1);
      D.satHienKetLuan = false;
      const B = lab.benches.chiet;
      B.opts = { ...(B.opts || {}), step: 3, seed: D.seed };
      if (B.data) {
        B.data.seed = D.seed;
        B.data.khoa = false;
      }
      shell.save();
      showEq('chiet');
      syncInsets();
      syncRead();
      shell.refresh();
    }
  });

  /* Xây dựng tập đường cong nhiệt độ hơi T–t cho RunGraph */
  function taoSeriesDoThi() {
    const B = lab.benches.cat;
    const ds = [];
    const daLuu = rows(1);
    const dangSim = B && B.data ? B.data.sim : null;
    const keyDangChay = dangSim ? `cat_${dangSim.phanTramDau}_${dangSim.moc}` : null;

    daLuu.forEach((r, idx) => {
      if (B && B.data && B.data.dangDun && r.key === keyDangChay) return;
      const pts =
        r.points ||
        moPhongChungCat(r.phanTramDau || 25, r.mocNgat || 'bac_dau', P_BEP_W).points;
      ds.push({
        points: pts,
        color: MAU_DUONG_CU[idx % MAU_DUONG_CU.length],
        label: `C₂H₅OH ${r.phanTramDau} % · ${r.mocNgat === 'qua_bac' ? '99,0 °C' : 'rời bậc'}`,
        thin: !!(dangSim && (!B.st.khoaNuoc || r.key !== keyDangChay)),
        live: false,
      });
    });

    if (dangSim && (!B.st.khoaNuoc || !daLuu.some((r) => r.key === keyDangChay))) {
      const tCap = Math.min(B.data.tHienTai || 0, dangSim.tKetThuc);
      const st = trangThaiCatTai(dangSim, tCap);
      const pts = dangSim.points.filter((p) => p[0] < tCap - 1e-6);
      pts.push([tCap, st.temp]);
      if (pts.length === 1) pts.unshift([0, pts[0][1]]);
      ds.push({
        points: pts,
        color: '#c2410c',
        label: `C₂H₅OH ${dangSim.phanTramDau} % · ${dangSim.moc === 'qua_bac' ? '99,0 °C' : 'rời bậc'}`,
        thin: false,
        live: !!(B.data.dangDun && !B.data.daDunXong),
      });
    }
    return ds;
  }

  function capNhatDoThi() {
    const series = taoSeriesDoThi();
    if (S.ui && S.ui.graph) S.ui.graph.set(series);
    if (S.chartTabGraph) S.chartTabGraph.set(series);
  }

  function tick(dt) {
    if (toastT > 0) {
      toastT -= dt;
      if (toastT <= 0) toastEl.hidden = true;
    }
    if (cam0 && resetBtn.hidden && stage.camera.position.distanceTo(cam0) > UI_SO.nguongXoayCam) {
      resetBtn.hidden = false;
      if (S.step === 0) {
        S.moved = true;
        check();
      }
    }
    S.acc += dt;
    if (S.acc >= UI_SO.nhipDocGiay) {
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
        unit: 'bàn tách chất',
        cells: [
          ['Bàn 1', 'Chưng cất thường'],
          ['Bàn 2', 'Chiết lỏng – lỏng'],
          ['Đã xem', `${TOUR.filter((id) => S.picks.has(id)).length}/${TOUR.length}`],
        ],
      };
    }
    return BENCH[b].chem.read(lab.benches[b]);
  }

  function syncRead() {
    const ui = S.ui;
    if (ui) {
      const r = readout(S.step);
      ui.label.textContent = r.label;
      ui.big.textContent = r.big;
      ui.unit.textContent = r.unit;
      r.cells.forEach((c, n) => ui.cells[n].set(c[0], c[1]));
    }
    if ((S.ui && S.ui.graph) || S.chartTabGraph) capNhatDoThi();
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
      ui.table.replaceChildren(bangKetQua(rows(S.step), cols));
    }
  }

  function renderPanel(i, host) {
    const b = steps[i].bench;
    const cells = [0, 1, 2].map(() => vcard());
    const label = h('span');
    const big = h('b');
    const unit = h('em');
    const hasGraph = b === 'cat';
    const gHost = hasGraph && h('div');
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
              text: typeof BENCH[id].cond === 'function' ? BENCH[id].cond(lab.benches[id]) : BENCH[id].cond,
            }),
          ),
        ),
      b && [h('h3', { class: 'lk-sub', text: 'Việc của bàn này' }), proc, h('div', { class: 'lk-box' }, h('h3', { text: 'Bảng kết quả' }), table)],
      hasGraph && h('div', { class: 'lk-box' }, h('h3', { text: 'Nhiệt độ hơi ở nhánh bình cất theo thời gian' }), gHost),
    );

    S.ui = {
      label,
      big,
      unit,
      cells,
      bench: b || null,
      proc,
      table,
      graph: hasGraph ? new RunGraph(gHost, DO_THI_OPTS) : null,
    };
    syncRead();
    syncProc();
    syncTable();
    capNhatDoThi();
  }

  /* Kết luận từng bước bám đúng câu chữ mục 8 của đề */
  function conclusion(i) {
    switch (i) {
      case 0:
        return [
          'Phòng thí nghiệm có hai bàn cho hai hệ hỗn hợp khác hẳn nhau: bàn 1 dùng bộ chưng cất có ống sinh hàn thẳng để tách hai chất lỏng tan lẫn có nhiệt độ sôi khác nhau (C₂H₅OH và H₂O), còn bàn 2 dùng phễu chiết trên giá vòng để rút chất tan hữu cơ (C₄₀H₅₆) sang dung môi không trộn lẫn với nước (C₆H₁₄).',
          [
            'Bàn 1 đun bằng bếp điện và lắp nhiệt kế ngang nhánh bình cất để đọc đúng nhiệt độ hơi sang sinh hàn.',
            'Bàn 2 lợi dụng sự tách hai lớp lỏng không tan vào nhau và sự chênh lệch độ tan K_D.',
          ],
          'sẽ chọn nhầm bộ dụng cụ cho hỗn hợp lỏng tan lẫn và hỗn hợp phân bố giữa hai dung môi không trộn lẫn.',
        ];
      case 1:
        return [
          `Chưng cất ${fmt(V0_CAT, 1)} mL hỗn hợp C₂H₅OH 25 % ở ${P_BEP_W} W tạo bậc nhiệt độ hơi gần ${fmt(T_SOI_ETOH, 1)} °C: ngừng thu ngay khi nhiệt độ hơi vừa rời bậc bắt đầu tăng vọt nhận được ${fmt(CAT_25_BAC.vCat, 1)} mL dịch cất giàu cồn đạt ${fmt(CAT_25_BAC.pctCat, 1)} % C₂H₅OH, còn nếu đun tiếp sang vùng sôi của H₂O tới 99,0 °C thì hơi nước sôi sau kéo sang làm dịch cất (${fmt(CAT_25_QUA.vCat, 1)} mL) bị pha loãng chỉ còn ${fmt(CAT_25_QUA.pctCat, 1)} % C₂H₅OH.`,
          [
            `C₂H₅OH có nhiệt độ sôi thấp hơn H₂O (${fmt(T_SOI_ETOH, 1)} °C so với ${fmt(T_SOI_H2O, 1)} °C) nên hoá hơi ưu tiên trước; tuy nhiên do tạo hỗn hợp đẳng phí ở ${fmt(PHAN_TRAM_KL_AZ, 1)} % khối lượng (khoảng 97 % thể tích), chưng cất thường chỉ làm giàu C₂H₅OH (mẫu 50 % lên ${fmt(CAT_50_BAC.pctCat, 1)} % thể tích khi vừa rời bậc sôi) chứ không tách được C₂H₅OH 100 %.`,
            'Nước làm lạnh phải đi ngược chiều từ dưới lên trên để luôn điền đầy áo ống sinh hàn, mở trước khi đun và chỉ khoá sau khi đã thôi đun, để nguội.',
          ],
          '',
        ];
      case 2:
        return [
          `Trên cùng ${fmt(MAU_A.vNuoc, 1)} mL hỗn hợp C₄₀H₅₆/H₂O (${fmt(MAU_A.m0, 2)} mg) và cùng tổng 20,0 mL dung môi C₆H₁₄ (K_D = ${fmt(KD_CAR, 1)}), chiết lặp 2 lần × 10,0 mL thu được ${fmt(CHIET_A_2.hieuSuat, 1)} % C₄₀H₅₆ (${fmt(CHIET_A_2.mChiet, 2)} mg), cao hơn hẳn chiết 1 lần × 20,0 mL chỉ đạt ${fmt(CHIET_A_1.hieuSuat, 1)} % (${fmt(CHIET_A_1.mChiet, 2)} mg).`,
          [
            'C₄₀H₅₆ không phân cực tan tốt trong C₆H₁₄ không phân cực hơn trong nước; vì C₆H₁₄ nhẹ hơn nước (0,659 g/mL) nên lớp dịch chiết màu cam đậm nổi ở trên và phải rót ra đằng miệng phễu sau khi đã tháo nút trên, xả lớp nước dưới qua khoá đáy.',
            'Chia nhỏ cùng một lượng dung môi để chiết lặp nhiều lần làm phần còn lại q_n = [V_n / (V_n + K_D·V_o)]ⁿ giảm theo luỹ thừa (từ 0,250 xuống 0,400² = 0,160), nâng cao hiệu suất tách mà không tốn thêm dung môi.',
          ],
          '',
        ];
      default: {
        const r = latest(3, (x) => !!x.dat);
        const mt = mucTieu(D.seed || 1);
        const main = r
          ? `Với ${fmt(MAU_B.vNuoc, 1)} mL mẫu B (${fmt(MAU_B.m0, 2)} mg C₄₀H₅₆, K_D = ${fmt(KD_CAR, 1)}), chế độ chiết ${r.soLan4} lần × ${fmt(r.vHex4, 1)} mL C₆H₁₄ (tổng ${fmt(r.vTongHex, 1)} mL) thu được ${fmt(r.mChiet, 2)} mg C₄₀H₅₆, đạt hiệu suất ${fmt(r.hieuSuat, 1)} % nằm trọn trong khoảng mục tiêu ${fmt(r.mtLo, 1)}–${fmt(r.mtHi, 1)} %.`
          : `Chế độ chiết phù hợp giúp hiệu suất thu hồi trên ${fmt(MAU_B.vNuoc, 1)} mL mẫu B nằm trọn trong khoảng mục tiêu ${fmt(mt.lo, 1)}–${fmt(mt.hi, 1)} %.`;
        return [
          main,
          [
            'Áp dụng q_n = [30,0 / (30,0 + 6,0·V_o)]ⁿ giúp chọn đúng thể tích và số lần chiết vừa đủ đạt mục tiêu mà không lãng phí dung môi C₆H₁₄ dễ cháy.',
            'Sau mỗi lần lắc phải dốc ngược phễu, mở khoá xả áp hơi C₆H₁₄; khi tách lớp, tháo nút trên rồi xả lớp dưới dừng đúng vạch ranh giới để dịch chiết không lẫn nước.',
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
    if (b === 'chiet') {
      lab.setup('chiet', { step: i, seed: i === 3 ? D.seed : null });
    } else {
      lab.setup('cat', { step: i });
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
    if (i === 3) {
      D.seed = seedMoi(D.seed || 1);
      D.satHienKetLuan = false;
    }
    setBench(i, true);
    shell.save();
    shell.refresh();
    shell.rerenderPanel();
    capNhatDoThi();
    toast('Đã đặt lại bước: bàn về trạng thái đầu của bước này.');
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

  function renderCard(i, host) {
    const s = steps[i];
    const isExam = i === 3;
    const done = !!D.done[i];
    const open = isExam ? !!D.satHienKetLuan : done || !!D.reveal[i];
    const at = i === 0 ? S.tour : s.bench;
    const mt = isExam ? mucTieu(D.seed || 1) : null;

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
        h(
          'p',
          {
            text:
              flat && i === 0
                ? 'Chạm vào ô một bàn để xem bộ chưng cất có ống sinh hàn và bộ phễu chiết trên giá vòng.'
                : isExam
                  ? `${s.todo} Mục tiêu đề hiện tại: ${fmt(mt.lo, 1)}–${fmt(mt.hi, 1)} %.`
                  : s.todo,
          },
        ),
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
        !open &&
          !isExam &&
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

  return {
    lab,
    state: S,
    mix: {
      bid: () => steps[S.step].bench,
      reset: resetStep,
      replay(i) {
        if (i !== 1) return;
        const r = latest(1);
        if (!r) {
          capNhatDoThi();
          return;
        }
        const idxPct = r.phanTramDau === 50 ? 1 : 0;
        const idxMoc = r.mocNgat === 'qua_bac' ? 1 : 0;
        S.replaying = true;
        lab.setup('cat', { step: 1 });
        lab.preset('cat', [
          ['chonHonHop', idxPct],
          ['chonMocNgat', idxMoc],
          ['thaDaBot'],
          ['lapSinhHan'],
          ['lapBinhHung'],
          ['moNuoc'],
          ['dunCat'],
          ['tatBepNguoi'],
          ['khoaNuoc'],
        ]);
        S.at.cat = -1;
        S.replaying = false;
        capNhatDoThi();
      },
      chart(pane) {
        pane.replaceChildren();
        const gBox = h('div');
        pane.append(
          h('h3', { class: 'lk-sub', text: 'Đường cong nhiệt độ hơi ở nhánh bình cất (T–t)' }),
          h(
            'p',
            {
              class: 'sb-note',
              text: 'Theo dõi bậc nhiệt độ hơi gần 78,4 °C trong giai đoạn hơi giàu C₂H₅OH ngưng tụ và đoạn tăng vọt lên 99,0 °C khi hơi nước chiếm ưu thế.',
            },
          ),
          gBox,
        );
        S.chartTabGraph = new RunGraph(gBox, DO_THI_OPTS);
        capNhatDoThi();
      },
      knob: {
        rows: () => Object.entries(D.rows).flatMap(([step, list]) => list.map((r) => ({ ...r, step: Number(step), id: step + '/' + r.key }))),
        same: (r) => r.step === S.step && r.key === lab.benches[steps[S.step].bench]?.run?.row?.key,
      },
      compareRows: (list) => list.slice(-2),
      cols: {
        b2_c1: ['Hỗn hợp đầu', (r) => r.b2_c1],
        b2_c2: ['Chế độ ngắt', (r) => r.b2_c2],
        b2_c3: ['V dịch cất (mL)', (r) => r.b2_c3],
        b2_c4: ['% C₂H₅OH dịch cất', (r) => r.b2_c4],
        b2_c5: ['% C₂H₅OH còn lại', (r) => r.b2_c5],
        b3_c1: ['Phương án (tổng 20 mL C₆H₁₄)', (r) => r.b3_c1],
        b3_c2: ['Đã chiết (%)', (r) => r.b3_c2],
        b3_c3: ['Thu được (mg)', (r) => r.b3_c3],
        b3_c4: ['Còn trong H₂O (%)', (r) => r.b3_c4],
        b4_c1: ['Cấu hình đã chạy', (r) => r.b4_c1],
        b4_c2: ['Tổng C₆H₁₄ (mL)', (r) => r.b4_c2],
        b4_c3: ['Hiệu suất thu hồi (%)', (r) => r.b4_c3],
        b4_c4: ['Mục tiêu · Kết quả', (r) => r.b4_c4],
      },
      nextAction(i) {
        if (i === 0) return { label: 'Quan sát Bàn 1 · Chưng cất', act: () => pick('cat') };
        const bid = steps[i].bench;
        if (!bid) return null;
        const P = lab.proc(bid);
        const B = lab.benches[bid];
        if (i === 3 && B && B.data && B.data.khoa && !P?.busy) {
          return { label: 'Làm lại để thử đề mới', act: () => lab.rinse('chiet') };
        }
        if (P?.rinse?.next) {
          return { label: 'Rửa dụng cụ để chạy lượt tiếp theo', act: () => lab.rinse(bid) };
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
      if (i === 0 && lab.benches.chiet && lab.benches.chiet.opts && lab.benches.chiet.opts.step === 3) {
        setBench(2, true);
      } else {
        setBench(i);
      }
      focus(i === 0 ? S.tour : steps[i].bench);
      if (i === 0 && !Object.keys(S.thumbs).length) setTimeout(makeThumbs, UI_SO.henAnhVaoMs);
    },
    canEnter(i) {
      if (i === 3) return !!D.done[1] && !!D.done[2];
      return true;
    },
    renderCard,
    renderPanel,
    isDone(i) {
      return !!D.done[i];
    },
  };
}
