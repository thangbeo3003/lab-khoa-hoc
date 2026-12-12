/* Bài học · CHEM12-48 · Chuẩn độ muối Fe(II) bằng dung dịch thuốc tím (Hoá 12, bài 27, tr. 132).
   Nối 3 bước trên lộ trình với bàn chuẩn độ cd (2D / 3D), bảng 3 phép đo lặp hợp lệ có dòng Trung bình (3 lượt)
   tính trên 3 lượt hợp lệ đầu tiên và bước Sát hạch mẫu ẩn FeSO₄ theo seed. */
import { h, fmt } from '../../shell/shell.js';
import { procList, bindSafeArea, vcard, benchCard, tuckHandles, zoomBox } from '../../shell/labui.js';
import { createLab } from '../../kit/labset.js';
import {
  meta,
  steps,
  MIX,
  lab as DECL,
  CH4_SAI,
  COLS_CHUAN_DO,
  ganMocBai,
  laySeedB3HienTai,
  datSeedB3HienTai,
  danhDauDoiSeedB3,
  datVDauPhatLai,
  dongBoMoChot,
  khoaLuotHienTaiB3,
  chuanBiBuoc,
} from './giao_an.js';
import {
  C_KMNO4,
  V_MAU,
  SO_LUOT_LAP,
  C_MAU_B2,
  RANGE_C,
  TOAST_GIAY,
  CHU_KY_DOC_GIAY,
  HEN_ANH_NHO_MS,
  NGUONG_XOAY_CAM,
  vTuongDuong,
  demLuotHopLe,
  vTrungBinh,
  tinhNongDo,
  nongDoAn,
  chamNongDo,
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
  D.picks = D.picks || [];
  D.rows = D.rows || {};
  D.b2ChotDung = Boolean(D.b2ChotDung);
  D.b2CTinhDung = D.b2CTinhDung ?? null;
  D.b2CTinhWant = D.b2CTinhWant ?? null;
  D.b3LanDatGanNhat = D.b3LanDatGanNhat || null;
  if (Number.isFinite(D.b3Seed) && D.b3Seed > 0) {
    datSeedB3HienTai(D.b3Seed);
  } else {
    D.b3Seed = laySeedB3HienTai();
  }
  shell.state.step = 0;

  const rows = (i) => D.rows[i] || (D.rows[i] = []);
  const S = {
    step: 0,
    picks: new Set(D.picks),
    tour: null,
    tags: true,
    moved: false,
    thumbs: {},
    ui: null,
    acc: 0,
    b3DatHienTai: false,
    b3KhoaLuot: false,
    b3CTinhVuaCham: null,
  };

  if (D.b2ChotDung && D.b2CTinhDung != null) {
    lab.setWant('cd', 'tinhNongDo2', D.b2CTinhDung);
  } else if (D.b2CTinhWant != null) {
    lab.setWant('cd', 'tinhNongDo2', D.b2CTinhWant);
  }

  const eqCard = h('div', { class: 'lk-eqcard is-bottom', hidden: true });
  const toastEl = h('div', { class: 'lk-toast', hidden: true, role: 'status' });
  const resetBtn = h('button', { class: 'lk-btn lk-reset', type: 'button', hidden: true, onclick: () => stage.resetView() }, '⟲ Về góc chuẩn');
  shell.els.stage.append(eqCard, toastEl, resetBtn);

  let toastT = 0;
  const toast = (text) => {
    toastEl.textContent = text;
    toastEl.hidden = false;
    toastT = TOAST_GIAY;
  };

  let cam0 = null;
  stage.setMoveHandler((moved) => {
    cam0 = moved ? stage.camera.position.clone() : null;
    resetBtn.hidden = true;
  });
  stage.onFrame((dt) => {
    lab.update(dt);
    tick(dt);
  });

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
  function showEq(id) {
    const b = id && BENCH[id];
    eqCard.hidden = !b;
    if (!b) return;
    const eqText = (steps[S.step] && steps[S.step].eq) || b.eq;
    const cond = typeof b.cond === 'function' ? b.cond(lab.benches[id]) : b.cond;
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

  function makeThumbs() {
    if (S.step !== 0 || shown || cam0) return;
    const ins = syncInsets.insets();
    TOUR.forEach((id) => {
      S.thumbs[id] = lab.snapshot(id, ins);
    });
    lab.view('all', true);
    shell.rerenderPanel();
  }
  HEN_ANH_NHO_MS.forEach((ms) => setTimeout(makeThumbs, ms));

  const duDieuKienB2 = () => demLuotHopLe(rows(1)) >= SO_LUOT_LAP && Boolean(D.b2ChotDung);

  function check() {
    const i = S.step;
    if (D.done[i]) return;
    const ok = i === 0 ? S.moved || S.picks.size > 0 : i === 1 ? duDieuKienB2() : S.b3DatHienTai;
    if (!ok) return;
    D.done[i] = true;
    shell.save();
    shell.refresh();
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

  /* ---------- Nối dữ liệu chuẩn độ từ giao_an.js ---------- */
  ganMocBai({
    layLuotB2: () => rows(1),
    layLuotB3: () => rows(2),
    daChotDungB2: () => Boolean(D.b2ChotDung),
    dangKhoaLuotB3: () => Boolean(S.b3KhoaLuot),

    ghiLuotB2(info) {
      const list = rows(1);
      const stt = list.length + 1;
      const row = {
        id: `b2-${stt}-${Date.now()}`,
        step: 1,
        stt,
        vDau: info.vDau,
        vCuoi: info.vCuoi,
        vDung: info.vDung,
        phanLoai: info.phanLoai,
        hopLe: info.hopLe,
        nhan: info.nhan,
        todo: info.todo,
        at: Date.now(),
      };
      list.push(row);
      dongBoMoChot(lab);

      shell.save();
      syncTable();
      syncRead();
      syncProc();
      shell.refresh();

      const soHopLe = demLuotHopLe(list);
      const vTb = vTrungBinh(list);
      if (row.phanLoai === 'chua_toi') {
        toast(
          `Lượt ${stt}: V dùng = ${fmt(row.vDung, 2)} mL (${row.nhan}) — chưa xuất hiện màu hồng nhạt bền nên không tính vào V trung bình. Bấm Làm lại để đo lượt mới.`,
        );
      } else if (row.phanLoai === 'qua_diem_cuoi') {
        toast(
          `Lượt ${stt}: V dùng = ${fmt(row.vDung, 2)} mL (${row.nhan}) — dư nhiều KMnO₄, không tính vào V trung bình. Bấm Làm lại để đo lượt mới.`,
        );
      } else if (soHopLe >= SO_LUOT_LAP && !D.b2ChotDung) {
        toast(
          `Lượt ${stt} (${row.nhan}): V dùng = ${fmt(row.vDung, 2)} mL. Đã đủ 3 lượt hợp lệ đầu tiên (V̄ = ${fmt(vTb, 2)} mL): hãy tính và chốt C(FeSO₄) mẫu A.`,
        );
      } else {
        toast(
          `Lượt ${stt} (${row.nhan}): V dùng = ${fmt(row.vDung, 2)} mL. Tiến độ: ${Math.min(soHopLe, SO_LUOT_LAP)}/${SO_LUOT_LAP} lượt hợp lệ. Bấm Làm lại để đo tiếp.`,
        );
      }
    },

    chotNongDoB2(cNhap) {
      const list = rows(1);
      D.b2CTinhWant = cNhap;
      const kq = chamNongDo(cNhap, list);
      if (!kq.dat) {
        if (!D.done[1]) D.b2ChotDung = false;
        shell.save();
        syncTable();
        syncRead();
        syncProc();
        shell.refresh();
        toast(
          `Chưa khớp nồng độ mẫu A (đang đặt ${fmt(cNhap, RANGE_C.digits)} M). Hãy tính theo tỉ lệ 5 Fe²⁺ : 1 MnO₄⁻: C(FeSO₄) = 5 × ${fmt(C_KMNO4, 3)} × V̄ / ${fmt(V_MAU, 1)} với V̄ = ${fmt(kq.vTb, 2)} mL rồi chốt lại.`,
        );
        return;
      }

      D.b2ChotDung = true;
      D.b2CTinhDung = cNhap;
      lab.setWant('cd', 'tinhNongDo2', cNhap);
      D.done[1] = true;
      shell.save();
      syncTable();
      syncRead();
      syncProc();
      shell.rerenderPanel();
      shell.refresh();
      toast(
        `ĐẠT bước 2: V̄ = ${fmt(kq.vTb, 2)} mL, C(FeSO₄) mẫu A = ${fmt(cNhap, RANGE_C.digits)} M. Đã mở Kết luận bước 2 và mở khoá bước 3 Sát hạch.`,
      );
    },

    ghiLuotB3(info) {
      const list = rows(2);
      const stt = list.length + 1;
      const row = {
        id: `b3-${stt}-${Date.now()}`,
        step: 2,
        stt,
        seed: info.seed,
        vDau: info.vDau,
        vCuoi: info.vCuoi,
        vDung: info.vDung,
        phanLoai: info.phanLoai,
        hopLe: info.hopLe,
        nhan: info.nhan,
        at: Date.now(),
      };
      list.push(row);
      dongBoMoChot(lab);

      shell.save();
      syncTable();
      syncRead();
      syncProc();
      shell.refresh();

      const soHopLe = demLuotHopLe(list);
      const vTb = vTrungBinh(list);
      if (row.phanLoai === 'chua_toi') {
        toast(
          `Lượt ${stt}: V dùng = ${fmt(row.vDung, 2)} mL (${row.nhan}) — không tính vào V trung bình. Bấm Làm lại để đo lượt kế tiếp trên cùng mẫu ẩn.`,
        );
      } else if (row.phanLoai === 'qua_diem_cuoi') {
        toast(
          `Lượt ${stt}: V dùng = ${fmt(row.vDung, 2)} mL (${row.nhan}) — không tính vào V trung bình. Bấm Làm lại để đo lượt kế tiếp trên cùng mẫu ẩn.`,
        );
      } else if (soHopLe >= SO_LUOT_LAP) {
        toast(
          `Lượt ${stt} (${row.nhan}): V dùng = ${fmt(row.vDung, 2)} mL. Đã đủ 3 lượt hợp lệ đầu tiên (V̄ = ${fmt(vTb, 2)} mL): hãy chỉnh và bấm chốt C(FeSO₄) mẫu ẩn.`,
        );
      } else {
        toast(
          `Lượt ${stt} (${row.nhan}): V dùng = ${fmt(row.vDung, 2)} mL. Tiến độ: ${Math.min(soHopLe, SO_LUOT_LAP)}/${SO_LUOT_LAP} lượt hợp lệ. Bấm Làm lại để đo tiếp.`,
        );
      }
    },

    chamNongDoB3(cNhap, B) {
      const list = rows(2);
      const kq = chamNongDo(cNhap, list);
      S.b3CTinhVuaCham = cNhap;
      if (!kq.dat) {
        S.b3DatHienTai = false;
        S.b3KhoaLuot = true;
        khoaLuotHienTaiB3(lab);
        shell.save();
        syncTable();
        syncRead();
        syncProc();
        shell.refresh();
        toast(CH4_SAI);
        return;
      }

      const seed = (B && B.data && B.data.seed) || D.b3Seed || laySeedB3HienTai();
      const cAn = nongDoAn(seed);
      S.b3DatHienTai = true;
      S.b3KhoaLuot = false;
      D.b3LanDatGanNhat = {
        seed,
        vTb: kq.vTb,
        cTuVTb: kq.cDung,
        vTd: vTuongDuong(cAn),
        cAn,
        cTinh: cNhap,
      };
      D.done[2] = true;
      shell.save();
      syncTable();
      syncRead();
      syncProc();
      shell.rerenderPanel();
      shell.refresh();
      toast(
        `ĐẠT Sát hạch: V̄ = ${fmt(kq.vTb, 2)} mL, xác định đúng nồng độ mẫu ẩn C(FeSO₄) = ${fmt(cNhap, RANGE_C.digits)} M.`,
      );
    },
  });

  lab.on('pick', pick);
  lab.on('say', toast);
  lab.on('rinse', (bid) => {
    if (bid !== 'cd') return;
    if (S.step === 1) {
      const B = lab.benches.cd;
      if (B && Number.isFinite(B.want.cTinh2)) {
        D.b2CTinhWant = B.want.cTinh2;
      }
      shell.save();
    } else if (S.step === 2) {
      if (S.b3KhoaLuot || S.b3DatHienTai) {
        const vuaMoKetLuan = S.b3DatHienTai;
        danhDauDoiSeedB3();
        D.rows[2] = [];
        S.b3KhoaLuot = false;
        S.b3DatHienTai = false;
        S.b3CTinhVuaCham = null;
        lab.setWant('cd', 'chotNongDo3', RANGE_C.min);
        lab.enable('cd', 'chotNongDo3', false);
        shell.save();
        syncTable();
        syncRead();
        syncProc();
        if (vuaMoKetLuan) shell.rerenderPanel();
        shell.refresh();
      }
    }
  });

  lab.on('change', (bid) => {
    if (bid === 'cd') {
      const B = lab.benches.cd;
      if (B && S.step === 2 && Number.isFinite(B.data.seed) && B.data.seed !== D.b3Seed) {
        D.b3Seed = B.data.seed;
        shell.save();
      }
      dongBoMoChot(lab);
    }
    if (shown === bid) showEq(bid);
    if (S.ui && S.ui.bench === bid) {
      syncProc();
      syncRead();
      syncTable();
    }
  });

  /* ---------- Bảng số liệu chuẩn độ (chung 5 cột ở bước 2 và bước 3) ---------- */
  function dongTrungBinh(stepIdx) {
    const list = rows(stepIdx);
    const vTb = vTrungBinh(list);
    if (vTb == null) return null;
    let ketQuaText = 'đủ 3 lượt hợp lệ · chờ chốt C(FeSO₄)';
    if (stepIdx === 1 && D.b2ChotDung && D.b2CTinhDung != null) {
      ketQuaText = `hồng nhạt bền · C = ${fmt(D.b2CTinhDung, RANGE_C.digits)} M (Đạt)`;
    } else if (stepIdx === 2 && S.b3DatHienTai && S.b3CTinhVuaCham != null) {
      ketQuaText = `hồng nhạt bền · C = ${fmt(S.b3CTinhVuaCham, RANGE_C.digits)} M (Đạt)`;
    } else if (stepIdx === 2 && S.b3KhoaLuot && S.b3CTinhVuaCham != null) {
      ketQuaText = `C đặt = ${fmt(S.b3CTinhVuaCham, RANGE_C.digits)} M · Chưa đúng`;
    }
    return {
      id: `tb-${stepIdx}`,
      step: stepIdx,
      laTrungBinh: true,
      tenLuot: 'Trung bình (3 lượt)',
      vDungText: fmt(vTb, 2),
      ketQuaText,
    };
  }

  function bangKetQua(stepIdx) {
    const list = rows(stepIdx);
    if (!list.length) {
      return h(
        'p',
        {
          class: 'lk-msg',
          text: stepIdx === 2
            ? 'Chưa có lượt chuẩn độ mẫu ẩn nào. Hoàn thành đủ 3 lượt hồng nhạt bền để mở việc chốt C(FeSO₄).'
            : 'Chưa có lượt chuẩn độ nào. Mỗi lần đọc V cuối sẽ ghi một dòng vào bảng tại đây.',
        },
      );
    }
    const tb = dongTrungBinh(stepIdx);
    return h(
      'table',
      { class: 'lk-table' },
      h('thead', {}, h('tr', {}, COLS_CHUAN_DO.map((c) => h('th', { text: c })))),
      h(
        'tbody',
        {},
        list.map((r) => h(
          'tr',
          {},
          h('td', { text: `Lượt ${r.stt}` }),
          h('td', { text: fmt(r.vDau, 2) }),
          h('td', { text: fmt(r.vCuoi, 2) }),
          h('td', { text: fmt(r.vDung, 2) }),
          h('td', { text: r.nhan }),
        )),
        tb && h(
          'tr',
          {},
          h('td', {}, h('b', { text: tb.tenLuot })),
          h('td', { text: '—' }),
          h('td', { text: '—' }),
          h('td', {}, h('b', { text: tb.vDungText })),
          h('td', { text: tb.ketQuaText }),
        ),
      ),
    );
  }

  /* ---------- Bảng điều khiển (phải) ---------- */
  function readout(i) {
    if (i === 0) {
      return {
        label: 'Phòng thí nghiệm chuẩn độ hôm nay có',
        big: String(TOUR.length),
        unit: 'bàn chuẩn độ',
        cells: [
          ['Dụng cụ đo', 'Buret 25 mL · Pipette 10,0 mL'],
          ['Dung dịch chuẩn', 'KMnO₄ 0,020 M (tự chỉ thị)'],
          ['Đã xem', `${TOUR.filter((id) => S.picks.has(id)).length}/${TOUR.length}`],
        ],
      };
    }
    return BENCH.cd.chem.read(lab.benches.cd);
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
    if (!ui || !ui.table || S.step === 0) return;
    ui.table.replaceChildren(bangKetQua(S.step));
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
      ph('Bảng điều khiển', b ? 'Tay làm trên bàn, hoặc bấm nút cùng số' : 'Chạm vào bàn chuẩn độ để tới gần'),
      h('div', { class: 'lk-read' }, label, h('div', {}, big, unit)),
      h('div', { class: 'lk-vcards' }, cells.map((c) => c.el)),
      i === 0
        && h(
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
      b && [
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
      bench: b || null,
      proc,
      table,
    };
    syncRead();
    syncProc();
    syncTable();
  }

  /* ---------- Thẻ "Bước này" (không có nút Hiện kết luận trước khi đạt) ---------- */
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
    if (i === 0) {
      return [
        'Bàn chuẩn độ gồm buret 25 mL kẹp thẳng đứng trên bình tam giác đặt trên tờ giấy trắng, pipette bầu 10,0 mL gắn quả bóp cao su, cốc rót và cụm rửa có cốc thải.',
        [
          'Dung dịch KMnO₄ 0,020 M có màu tím sẫm nên đọc vạch buret ở mép trên mặt khum.',
          'Tờ giấy trắng dưới đáy bình tam giác giúp nhận rõ sắc hồng nhạt bền ngay giọt KMnO₄ dư đầu tiên.',
        ],
      ];
    }
    if (i === 1) {
      const vTbVal = vTrungBinh(rows(1)) ?? vTuongDuong(C_MAU_B2);
      const vTb = fmt(vTbVal, 2);
      const cTuVTb = fmt(tinhNongDo(vTbVal) ?? C_MAU_B2, RANGE_C.digits);
      return [
        `Với 10,0 mL mẫu A FeSO₄ trong môi trường H₂SO₄ loãng dư, điểm tương đương lý thuyết cần 10,00 mL KMnO₄ 0,020 M và điểm cuối hồng nhạt bền đạt ở 10,05–10,20 mL (dư 1–4 giọt); từ thể tích trung bình 3 lượt hợp lệ đầu tiên V̄ = ${vTb} mL, nồng độ mẫu A tính theo tỉ lệ 5 : 1 là C(FeSO₄) = ${cTuVTb} M (nồng độ thực của mẫu A là 0,100 M).`,
        [
          'Trong môi trường H₂SO₄ loãng, MnO₄⁻ (tím) bị Fe²⁺ khử hoàn toàn về Mn²⁺ gần như không màu theo tỉ lệ 1 MnO₄⁻ : 5 Fe²⁺; ngay giọt KMnO₄ dư đầu tiên sau khi Fe²⁺ hết làm dung dịch giữ màu hồng nhạt bền nên không cần chất chỉ thị ngoài.',
          'Đọc vạch buret ở mép trên mặt khum, loại bỏ lượt quá điểm cuối và lấy trung bình 3 lượt hợp lệ đầu tiên theo quy tắc chuẩn độ giúp giảm sai số ngẫu nhiên.',
        ],
      ];
    }
    const r = D.b3LanDatGanNhat;
    const vTb = fmt(r.vTb, 2);
    const vTd = fmt(r.vTd, 2);
    const cTuVTb = fmt(r.cTuVTb, RANGE_C.digits);
    const cAn = fmt(r.cAn, RANGE_C.digits);
    return [
      `Với 10,0 mL mẫu ẩn FeSO₄ chuẩn độ bằng KMnO₄ 0,020 M trong môi trường H₂SO₄ loãng, thể tích trung bình của 3 lượt hợp lệ đầu tiên dừng ở màu hồng nhạt bền là V̄ = ${vTb} mL (điểm tương đương lý thuyết ${vTd} mL), xác định được nồng độ mẫu ẩn C(FeSO₄) = 5 × 0,020 × ${vTb} / 10,0 = ${cTuVTb} M (nồng độ thực của mẫu ẩn là ${cAn} M).`,
      [
        'Khi gần tới điểm tương đương, vết tím lúc xoay bình mất màu chậm dần; chuyển từ mức Chảy nhanh sang Từng giọt 0,05 mL giúp dừng đúng ở giọt KMnO₄ dư đầu tiên.',
        'Mỗi lượt dừng muộn (tím hồng đậm) làm V dùng lớn hơn thực tế nên phải ghi riêng nhãn quá điểm cuối và không đưa vào V̄.',
      ],
    ];
  }

  function resetStep(i) {
    D.done[i] = false;
    D.rows[i] = [];
    if (i === 0) {
      S.picks.clear();
      D.picks = [];
      S.moved = false;
      S.tour = null;
      focus(null);
    } else if (i === 1) {
      D.b2ChotDung = false;
      D.b2CTinhDung = null;
      D.b2CTinhWant = RANGE_C.min;
      lab.setWant('cd', 'tinhNongDo2', RANGE_C.min);
      chuanBiBuoc(lab, 1);
      focus('cd');
    } else if (i === 2) {
      D.b3LanDatGanNhat = null;
      S.b3DatHienTai = false;
      S.b3KhoaLuot = false;
      S.b3CTinhVuaCham = null;
      danhDauDoiSeedB3();
      lab.setWant('cd', 'chotNongDo3', RANGE_C.min);
      chuanBiBuoc(lab, 2);
      focus('cd');
      if (lab.benches.cd && Number.isFinite(lab.benches.cd.data.seed)) {
        D.b3Seed = lab.benches.cd.data.seed;
      }
    }
    shell.save();
    shell.refresh();
    shell.rerenderPanel();
    toast('Đã đặt lại bước: bàn về trạng thái đầu của bước này.');
  }

  function renderCard(i, host) {
    const s = steps[i];
    const done = Boolean(D.done[i]);
    const openConcl = i === 2 ? S.b3DatHienTai && Boolean(D.b3LanDatGanNhat) : done;
    const at = i === 0 ? S.tour : s.bench;

    put(
      host,
      ph('Bước này', `Bước ${i + 1}/${steps.length} · Câu hỏi → Làm thử → Kết luận`),
      h('div', { class: 'lk-step-head' }, h('span', { class: 'lk-num', text: String(i + 1) }), h('span', { class: 'lk-short', text: s.short })),
      h('h2', { class: 'lk-q', text: s.q }),
      at && where(at),
      i === 0
        && S.tour
        && h(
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
        h('p', { text: flat && i === 0 ? 'Chạm vào hình bàn chuẩn độ để xem bộ buret, pipette và bình tam giác.' : s.todo }),
      ),
    );

    if (openConcl) {
      const [main, points] = conclusion(i);
      put(
        host,
        h('div', { class: 'lk-concl' }, h('b', { text: 'Kết luận' }), h('p', { text: main })),
        h('ul', { class: 'lk-ideas' }, points.map((t) => h('li', { text: t }))),
      );
    }

    put(
      host,
      h(
        'div',
        { class: 'lk-cardfoot' },
        h('button', { class: 'lk-btn', type: 'button', onclick: () => resetStep(i) }, 'Đặt lại bước này'),
        done && !shell.uxMix && i < steps.length - 1 && h('button', { class: 'lk-btn', type: 'button', onclick: () => shell.go(i + 1) }, `Sang bước ${i + 2} ›`),
      ),
    );
    requestAnimationFrame(syncInsets);
  }

  function tick(dt) {
    if (toastT > 0) {
      toastT -= dt;
      if (toastT <= 0) toastEl.hidden = true;
    }
    if (cam0 && resetBtn.hidden && stage.camera.position.distanceTo(cam0) > NGUONG_XOAY_CAM) {
      resetBtn.hidden = false;
      if (S.step === 0) {
        S.moved = true;
        check();
      }
    }
    S.acc += dt;
    if (S.acc >= CHU_KY_DOC_GIAY) {
      S.acc = 0;
      syncRead();
    }
  }

  /* ---------- Dữ liệu cho tab Số liệu và ô So các lượt của khung MIX ---------- */
  function tatCaDongMix() {
    const out = [];
    const listB2 = rows(1);
    listB2.forEach((r) => out.push(r));
    const tb2 = dongTrungBinh(1);
    if (tb2) out.push(tb2);

    const listB3 = rows(2);
    listB3.forEach((r) => out.push(r));
    const tb3 = dongTrungBinh(2);
    if (tb3) out.push(tb3);
    return out;
  }

  return {
    lab,
    state: S,
    isDone: (i) => Boolean(D.done[i]),
    canEnter: (i) => (i < 2 ? true : Boolean(D.done[1])),
    renderCard,
    renderPanel,
    mix: {
      bid: () => steps[S.step].bench,
      reset: resetStep,
      replay(i) {
        if (i !== 1) return;
        const list = rows(1);
        const r = [...list].reverse().find((x) => x.hopLe && Array.isArray(x.todo) && x.todo.length)
          || list[list.length - 1];
        chuanBiBuoc(lab, 1);
        if (r && Array.isArray(r.todo) && r.todo.length) {
          datVDauPhatLai(r.vDau);
          try {
            lab.preset('cd', r.todo);
          } finally {
            datVDauPhatLai(null);
          }
        }
      },
      knob: {
        rows: () => tatCaDongMix(),
        same: (r) => {
          if (!r || r.laTrungBinh || r.step !== S.step) return false;
          const list = rows(S.step);
          return list.length > 0 && list[list.length - 1].id === r.id;
        },
      },
      compareRows: (list) => list.filter((r) => !r.laTrungBinh).slice(-2),
      hit: (r) => Boolean(r && !r.laTrungBinh && r.hopLe),
      cols: {
        luot: ['Lượt', (r) => (r.laTrungBinh ? r.tenLuot : `Lượt ${r.stt}`)],
        vDau: ['V đầu (mL)', (r) => (r.laTrungBinh ? '—' : fmt(r.vDau, 2))],
        vCuoi: ['V cuối (mL)', (r) => (r.laTrungBinh ? '—' : fmt(r.vCuoi, 2))],
        vDung: ['V dùng (mL)', (r) => (r.laTrungBinh ? r.vDungText : fmt(r.vDung, 2))],
        danhGia: ['Đánh giá · Kết quả', (r) => (r.laTrungBinh ? r.ketQuaText : r.nhan)],
      },
      nextAction(i) {
        if (i === 0) return { label: 'Tới gần bàn chuẩn độ', act: () => pick('cd') };
        const B = lab.benches.cd;
        if (!B || B.seq.busy()) return null;
        if (i === 1 && B.st.docCuoi2) {
          if (demLuotHopLe(rows(1)) >= SO_LUOT_LAP && !D.b2ChotDung) return null;
          return { label: 'Làm lại để đo lượt kế tiếp', act: () => lab.rinse('cd') };
        }
        if (i === 2) {
          if (S.b3KhoaLuot) {
            return { label: 'Làm lại để thử đề mới', act: () => lab.rinse('cd') };
          }
          if (B.st.docCuoi3 && demLuotHopLe(rows(2)) < SO_LUOT_LAP) {
            return { label: 'Làm lại để đo lượt kế tiếp', act: () => lab.rinse('cd') };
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
      resetBtn.hidden = true;
      cam0 = null;

      if (i === 0) {
        S.tour = null;
        chuanBiBuoc(lab, 0);
        focus(null);
      } else if (i === 1) {
        if (D.b2ChotDung && D.b2CTinhDung != null) {
          lab.setWant('cd', 'tinhNongDo2', D.b2CTinhDung);
        } else if (D.b2CTinhWant != null) {
          lab.setWant('cd', 'tinhNongDo2', D.b2CTinhWant);
        }
        chuanBiBuoc(lab, 1);
        focus('cd');
      } else if (i === 2) {
        if (Number.isFinite(D.b3Seed) && D.b3Seed > 0) {
          datSeedB3HienTai(D.b3Seed);
        }
        if (!rows(2).length && !S.b3KhoaLuot && !S.b3DatHienTai) {
          lab.setWant('cd', 'chotNongDo3', RANGE_C.min);
        }
        chuanBiBuoc(lab, 2);
        focus('cd');
        if (lab.benches.cd && Number.isFinite(lab.benches.cd.data.seed)) {
          D.b3Seed = lab.benches.cd.data.seed;
          shell.save();
        }
      }
    },
  };
}
