/* Bài học · CHEM11-02 · Chuẩn độ acid – base: xác định nồng độ NaOH bằng HCl (Hoá 11).
   Nối 3 bước của bài với bàn chuẩn độ cd (2D / 3D), bảng kết quả có hai dòng Trung bình riêng theo chỉ thị,
   đường cong pH–V trực tiếp và kiểm tra Sát hạch mẫu B ẩn theo seed. */
import { h, fmt } from '../../shell/shell.js';
import { RunGraph } from '../../shell/graph.js';
import { procList, bindSafeArea, vcard, benchCard, tuckHandles, zoomBox } from '../../shell/labui.js';
import { createLab } from '../../kit/labset.js';
import {
  meta,
  steps,
  MIX,
  lab as DECL,
  CH4_SAI,
  TEN_CHI_THI,
  COLS_B2,
  COLS_B3,
  ganMocBai,
  danhDauDoiSeedB3,
  dongBoMoChotB2,
  chuanBiBuoc,
} from './giao_an.js';
import {
  C_HCL,
  V_NAOH,
  C_MAU_A,
  SO_LUOT_LAP,
  SO_LUOT_DOI_CHUNG_MO,
  C_DEF,
  C_DIGITS,
  PH_TD,
  PH_MIN_DO_THI,
  PH_MAX_DO_THI,
  PH_BUOC_DO_THI,
  SO_LE_DO_THI,
  MAU_DUONG_PP,
  MAU_DUONG_MO,
  TOAST_GIAY,
  CHU_KY_DOC_GIAY,
  HEN_ANH_NHO_MS,
  NGUONG_XOAY_CAM,
  theTichTuongDuong,
  duongCongPh,
  thongKeLuot,
  coNhomDuBa,
  duDieuKienB2,
  datNongDo,
} from './model.js';

export { meta, steps, MIX };

const flat = new URLSearchParams(location.search).get('mode') === '2d';
const { createLab2d } = flat ? await import('../../flat/labset2d.js') : {};

const BENCH = Object.fromEntries(DECL.benches.map((b) => [b.id, b]));
const TOUR = DECL.benches.map((b) => b.id);

function taoDoThiPh(host) {
  return new RunGraph(host, {
    yMin: PH_MIN_DO_THI,
    yMax: PH_MAX_DO_THI,
    yStep: PH_BUOC_DO_THI,
    yUnit: '',
    xUnit: 'mL',
    xTitle: 'V(HCl)',
    yTitle: 'pH',
    xDigits: SO_LE_DO_THI,
    yDigits: SO_LE_DO_THI,
    ref: PH_TD,
    refLabel: 'pH = 7,00 (điểm tương đương)',
  });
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
  D.picks = D.picks || [];
  D.rows = D.rows || {};
  D.b2ChotDung = Boolean(D.b2ChotDung);
  D.b2CTinhDung = D.b2CTinhDung ?? null;
  D.b3LanDatGanNhat = D.b3LanDatGanNhat || null;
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
    chartMix: null,
    acc: 0,
    chiThiGanNhat: 'pp',
    b2VuaChotSai: false,
    b3RowDangCho: null,
    b3DatHienTai: false,
    b3ChamSaiHienTai: false,
    replaying: false,
    replayVDau: null,
  };

  /* Khôi phục chỉ thị gần nhất và mức cTinh đúng đã chốt ở bước 2 nếu mở lại trang */
  if (rows(1).length) {
    S.chiThiGanNhat = rows(1)[rows(1).length - 1].chiThi || 'pp';
  }
  if (D.b2ChotDung && D.b2CTinhDung != null) {
    lab.setWant('cd', 'chotNongDo2', D.b2CTinhDung);
  }

  const eqCard = h('div', { class: 'lk-eqcard is-bottom', hidden: true });
  const toastEl = h('div', { class: 'lk-toast', hidden: true, role: 'status' });
  const resetBtn = h('button', { class: 'lk-btn lk-reset', type: 'button', hidden: true, onclick: () => stage.resetView() }, '⟲ Về góc chuẩn');
  shell.els.stage.append(eqCard, toastEl, resetBtn);

  let toastT = 0;
  const toast = (text) => {
    if (S.replaying) return;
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

  function check() {
    const i = S.step;
    if (D.done[i]) return;
    const ok = i === 0 ? S.moved || S.picks.size > 0 : i === 1 ? duDieuKienB2(rows(1), D.b2ChotDung) : S.b3DatHienTai;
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
    daChotDungB2: () => Boolean(D.b2ChotDung),
    chiThiGanNhat: () => S.chiThiGanNhat || 'pp',
    dangReplay: () => Boolean(S.replaying),
    vDauReplay: () => S.replayVDau,

    ghiLuotB2(info) {
      const list = rows(1);
      const stt = list.length + 1;
      const row = {
        id: `b2-${stt}-${Date.now()}`,
        step: 1,
        stt,
        chiThi: info.chiThi,
        vDau: info.vDau,
        vCuoi: info.vCuoi,
        vDung: info.vDung,
        trangThai: info.trangThai,
        mau: info.mau,
        ph: info.ph,
        todo: info.todo,
        at: Date.now(),
      };
      list.push(row);
      S.chiThiGanNhat = info.chiThi;
      dongBoMoChotB2(lab);

      const wasDone = Boolean(D.done[1]);
      if (!wasDone && duDieuKienB2(list, D.b2ChotDung)) {
        D.done[1] = true;
      }
      shell.save();
      syncTable();
      syncRead();
      syncChart();
      syncProc();
      shell.refresh();

      const tkPp = thongKeLuot(list, 'pp');
      const tkMo = thongKeLuot(list, 'mo');
      if (row.trangThai === 'qua_diem_cuoi') {
        toast(
          `Lượt ${stt} (${TEN_CHI_THI[row.chiThi]}): V dùng = ${fmt(row.vDung, 2)} mL (${row.mau}) — quá điểm cuối, không tính vào V trung bình. Bấm Làm lại để đo lượt mới.`,
        );
      } else if (!wasDone && D.done[1]) {
        toast('ĐẠT bước 2: đã đủ ≥ 3 lượt Phenolphthalein hợp lệ, xác nhận đúng C(NaOH) mẫu A và đối chứng Methyl orange.');
      } else if (coNhomDuBa(list) && !D.b2ChotDung) {
        toast(
          `Lượt ${stt} hợp lệ (V dùng = ${fmt(row.vDung, 2)} mL). Đã có V trung bình: hãy đặt và xác nhận C(NaOH) mẫu A${tkMo.soHopLe < SO_LUOT_DOI_CHUNG_MO ? ', đồng thời nhớ đo ít nhất 1 lượt Methyl orange' : ''}.`,
        );
      } else {
        toast(
          `Lượt ${stt} (${TEN_CHI_THI[row.chiThi]}) hợp lệ: V dùng = ${fmt(row.vDung, 2)} mL. Tiến độ: PP ${tkPp.soHopLe}/${SO_LUOT_LAP} lượt · MO ${tkMo.soHopLe}/${SO_LUOT_DOI_CHUNG_MO} lượt. Bấm Làm lại để đo tiếp.`,
        );
      }
    },

    chotNongDoB2(cTinh) {
      const list = rows(1);
      if (!datNongDo(cTinh, C_MAU_A)) {
        S.b2VuaChotSai = true;
        if (!D.done[1]) D.b2ChotDung = false;
        shell.save();
        syncRead();
        shell.refresh();
        toast(
          `Chưa khớp nồng độ mẫu A (đang đặt ${fmt(cTinh, C_DIGITS)} M). Hãy tính theo C(NaOH) = C(HCl) × V_tb / V(NaOH) với C(HCl) = ${fmt(C_HCL, C_DIGITS)} M, V(NaOH) = ${fmt(V_NAOH, 2)} mL rồi xác nhận lại.`,
        );
        return;
      }

      S.b2VuaChotSai = false;
      D.b2ChotDung = true;
      D.b2CTinhDung = cTinh;
      lab.setWant('cd', 'chotNongDo2', cTinh);
      const duCaBa = duDieuKienB2(list, true);
      if (duCaBa) D.done[1] = true;
      shell.save();
      syncTable();
      syncRead();
      syncChart();
      syncProc();
      shell.refresh();

      if (duCaBa) {
        toast(`ĐẠT bước 2: C(NaOH) mẫu A = ${fmt(cTinh, C_DIGITS)} M. Đã mở Kết luận bước 2 và mở khoá bước 3 Sát hạch.`);
      } else if (!thongKeLuot(list, 'pp').duBaLuot) {
        toast(
          `Đã xác nhận đúng C(NaOH) = ${fmt(cTinh, C_DIGITS)} M. Bấm Làm lại để hoàn tất đủ ít nhất ${SO_LUOT_LAP} lượt hợp lệ với Phenolphthalein.`,
        );
      } else {
        toast(
          `Đã xác nhận đúng C(NaOH) = ${fmt(cTinh, C_DIGITS)} M. Bấm Làm lại để đo thêm ít nhất ${SO_LUOT_DOI_CHUNG_MO} lượt hợp lệ với Methyl orange đối chứng.`,
        );
      }
    },

    ghiDocCuoiB3(info) {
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
        trangThai: info.trangThai,
        mau: info.mau,
        ph: info.ph,
        cThuc: info.cThuc,
        cTinh: null,
        cTinhText: '—',
        ketQua: '—',
        daCham: false,
        at: Date.now(),
      };
      list.push(row);
      S.b3RowDangCho = row;
      shell.save();
      syncTable();
      syncRead();
    },

    chamNongDoB3(cTinh, B) {
      const list = rows(2);
      const row = S.b3RowDangCho || list[list.length - 1];
      if (!row) return;
      const dungDiemCuoi = row.trangThai === 'hop_le';
      const dungNongDo = datNongDo(cTinh, row.cThuc);
      const dat = dungDiemCuoi && dungNongDo;
      const ketQua = dat
        ? 'Đạt'
        : row.trangThai === 'chua_toi'
          ? 'Chưa tới điểm cuối'
          : row.trangThai === 'qua_diem_cuoi'
            ? 'quá điểm cuối'
            : 'Sai nồng độ';

      row.cTinh = cTinh;
      row.cTinhText = fmt(cTinh, C_DIGITS);
      row.ketQua = ketQua;
      row.daCham = true;
      row.at = Date.now();
      B.data.ketQuaB3 = ketQua;
      S.b3RowDangCho = null;

      if (dat) {
        S.b3DatHienTai = true;
        S.b3ChamSaiHienTai = false;
        D.b3LanDatGanNhat = { ...row };
        D.done[2] = true;
        shell.save();
        shell.rerenderPanel();
        syncChart();
        shell.refresh();
        toast(`ĐẠT Sát hạch: dừng hợp lệ tại V dùng = ${fmt(row.vDung, 2)} mL, C(NaOH) mẫu B = ${fmt(cTinh, C_DIGITS)} M.`);
      } else {
        S.b3DatHienTai = false;
        S.b3ChamSaiHienTai = true;
        shell.save();
        syncTable();
        syncRead();
        syncChart();
        syncProc();
        shell.refresh();
        toast(CH4_SAI);
      }
    },
  });

  lab.on('pick', pick);
  lab.on('say', toast);
  lab.on('rinse', (bid) => {
    if (bid !== 'cd') return;
    if (S.step === 1) {
      if (S.b2VuaChotSai) {
        lab.setWant('cd', 'chotNongDo2', C_DEF);
        S.b2VuaChotSai = false;
      } else if (D.b2ChotDung && D.b2CTinhDung != null) {
        lab.setWant('cd', 'chotNongDo2', D.b2CTinhDung);
      }
    } else if (S.step === 2) {
      const vuaCoDoThi = S.b3DatHienTai;
      danhDauDoiSeedB3();
      lab.setWant('cd', 'chotNongDo3', C_DEF);
      S.b3DatHienTai = false;
      S.b3ChamSaiHienTai = false;
      S.b3RowDangCho = null;
      syncChart();
      shell.refresh();
      if (vuaCoDoThi) shell.rerenderPanel();
    }
  });

  lab.on('change', (bid) => {
    if (shown === bid) showEq(bid);
    if (S.ui && S.ui.bench === bid) {
      syncProc();
      syncRead();
      syncChart();
    }
  });

  /* ---------- Đường cong pH–V (bước 2 vẽ trực tiếp; bước 3 ẩn trước khi đạt) ---------- */
  function duLieuDoThi() {
    const B = lab.benches.cd;
    if (S.step === 2) {
      if (!S.b3DatHienTai || !D.b3LanDatGanNhat) return { an: true, series: [] };
      const r = D.b3LanDatGanNhat;
      return {
        an: false,
        series: [
          {
            points: duongCongPh(r.vDung, r.cThuc),
            color: MAU_DUONG_PP,
            label: `Mẫu B · V dùng ${fmt(r.vDung, 2)} mL`,
            live: false,
          },
        ],
      };
    }

    if (S.step !== 1) return { an: false, series: [] };

    const series = [];
    const daXong = rows(1);
    daXong.slice(-4).forEach((r) => {
      series.push({
        points: duongCongPh(r.vDung, C_MAU_A),
        color: r.chiThi === 'mo' ? MAU_DUONG_MO : MAU_DUONG_PP,
        label: '',
        thin: true,
        live: false,
      });
    });

    const dangChuanDo = B && B.st.chonChiThi2;
    if (dangChuanDo) {
      const vNow = B.data.daDocCuoi ? B.data.vDung : B.data.vDaThem || 0;
      const ct = B.data.chiThi || 'pp';
      series.push({
        points: duongCongPh(vNow, C_MAU_A),
        color: ct === 'mo' ? MAU_DUONG_MO : MAU_DUONG_PP,
        label: `Lượt đang đo (${TEN_CHI_THI[ct]})`,
        live: !B.data.daDocCuoi,
      });
    } else if (daXong.length) {
      const last = daXong[daXong.length - 1];
      series.push({
        points: duongCongPh(last.vDung, C_MAU_A),
        color: last.chiThi === 'mo' ? MAU_DUONG_MO : MAU_DUONG_PP,
        label: `Lượt ${last.stt} (${TEN_CHI_THI[last.chiThi]})`,
        live: false,
      });
    }

    return { an: false, series };
  }

  function dongBoNutTabDoThi(anTab) {
    const root = shell.els.stage.closest('.lk');
    if (!root) return;
    const btnChart = root.querySelector('.mx-tabs button[data-k="chart"]');
    if (btnChart) btnChart.hidden = Boolean(anTab);
    if (anTab && root.dataset.mxtab === 'chart') {
      const btnGuide = root.querySelector('.mx-tabs button[data-k="guide"]');
      if (btnGuide) btnGuide.click();
    }
  }

  function syncChart() {
    const info = duLieuDoThi();
    dongBoNutTabDoThi(S.step === 2 && info.an);
    if (S.ui && S.ui.graph) {
      S.ui.graph.set(info.an ? [] : info.series);
    }
    if (S.chartMix) {
      S.chartMix.box.hidden = info.an;
      S.chartMix.lock.hidden = !info.an;
      S.chartMix.empty.hidden = info.an || info.series.length > 0;
      S.chartMix.graph.set(info.an ? [] : info.series);
    }
  }

  /* ---------- Bảng kết quả (bước 2 có 2 dòng Trung bình riêng; bước 3 có 6 cột) ---------- */
  function dongTrungBinhB2(chiThi) {
    const tk = thongKeLuot(rows(1), chiThi);
    const ten = `Trung bình (${TEN_CHI_THI[chiThi]})`;
    const vTbText = tk.duBaLuot ? fmt(tk.vTb, 2) : '—';
    const trangThaiText = tk.duBaLuot
      ? `C ≈ ${fmt(tk.cTuVTb, C_DIGITS)} M (${tk.soHopLe} lượt)`
      : chiThi === 'mo' && tk.soHopLe >= SO_LUOT_DOI_CHUNG_MO
        ? `Đã đối chứng (${tk.soHopLe} lượt · cần ≥ ${SO_LUOT_LAP} để tính V_tb)`
        : `cần ≥ ${SO_LUOT_LAP} lượt hợp lệ (${tk.soHopLe}/${SO_LUOT_LAP})`;
    return {
      id: `tb-${chiThi}`,
      step: 1,
      laTrungBinh: true,
      chiThi,
      tenLuot: ten,
      vDauText: '—',
      vCuoiText: '—',
      vDungText: vTbText,
      trangThaiText,
    };
  }

  function bangKetQuaB2() {
    const list = rows(1);
    const tbPp = dongTrungBinhB2('pp');
    const tbMo = dongTrungBinhB2('mo');
    return h(
      'table',
      { class: 'lk-table' },
      h('thead', {}, h('tr', {}, COLS_B2.map((c) => h('th', { text: c })))),
      h(
        'tbody',
        {},
        !list.length
          && h(
            'tr',
            {},
            h('td', { colspan: String(COLS_B2.length), text: 'Chưa có lượt chuẩn độ nào. Mỗi lần đọc V cuối sẽ ghi một dòng tại đây.' }),
          ),
        list.map((r) => h(
          'tr',
          {},
          h('td', { text: `Lượt ${r.stt} · ${TEN_CHI_THI[r.chiThi]}` }),
          h('td', { text: fmt(r.vDau, 2) }),
          h('td', { text: fmt(r.vCuoi, 2) }),
          h('td', { text: fmt(r.vDung, 2) }),
          h('td', { text: r.trangThai === 'hop_le' ? 'Hợp lệ' : 'quá điểm cuối' }),
        )),
        [tbPp, tbMo].map((tb) => h(
          'tr',
          {},
          h('td', {}, h('b', { text: tb.tenLuot })),
          h('td', { text: tb.vDauText }),
          h('td', { text: tb.vCuoiText }),
          h('td', {}, h('b', { text: tb.vDungText })),
          h('td', { text: tb.trangThaiText }),
        )),
      ),
    );
  }

  function bangKetQuaB3() {
    const list = rows(2);
    if (!list.length) {
      return h('p', { class: 'lk-msg', text: 'Chưa có lượt Sát hạch nào. Đọc V cuối rồi xác nhận nồng độ để chấm.' });
    }
    return h(
      'table',
      { class: 'lk-table' },
      h('thead', {}, h('tr', {}, COLS_B3.map((c) => h('th', { text: c })))),
      h(
        'tbody',
        {},
        list.map((r) => h(
          'tr',
          {},
          h('td', { text: `Mẫu B · lượt ${r.stt}` }),
          h('td', { text: fmt(r.vDau, 2) }),
          h('td', { text: fmt(r.vCuoi, 2) }),
          h('td', { text: fmt(r.vDung, 2) }),
          h('td', { text: r.cTinhText }),
          h('td', { text: r.ketQua }),
        )),
      ),
    );
  }

  /* ---------- Bảng điều khiển (phải) ---------- */
  function readout(i) {
    if (i === 0) {
      return {
        label: 'Phòng thí nghiệm chuẩn độ hôm nay có',
        big: String(TOUR.length),
        unit: 'trạm chuẩn độ',
        cells: [
          ['Dụng cụ đo', 'Buret 25 mL · Pipette 10,0 mL'],
          ['Chỉ thị', 'PP · Methyl orange'],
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
    if (!ui || !ui.table) return;
    ui.table.replaceChildren(S.step === 2 ? bangKetQuaB3() : bangKetQuaB2());
  }

  function renderPanel(i, host) {
    const b = steps[i].bench;
    const cells = [0, 1, 2].map(() => vcard());
    const label = h('span');
    const big = h('b');
    const unit = h('em');
    const hasGraph = i === 1 || (i === 2 && S.b3DatHienTai);
    const gHost = hasGraph && h('div');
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
      hasGraph && h('div', { class: 'lk-box' }, h('h3', { text: 'Đường cong chuẩn độ pH – V(HCl)' }), gHost),
    );

    S.ui = {
      label,
      big,
      unit,
      cells,
      bench: b || null,
      proc,
      table,
      graph: hasGraph ? taoDoThiPh(gHost) : null,
    };
    syncRead();
    syncProc();
    syncTable();
    syncChart();
  }

  /* ---------- Thẻ "Bước này" (trái / tab Hướng dẫn): không có nút Hiện kết luận trước khi đạt ---------- */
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
        'Trạm chuẩn độ gồm buret 25 mL kẹp thẳng đứng trên bình tam giác lót giấy trắng, đi kèm pipette bầu 10,0 mL gắn quả bóp cao su, cốc rót HCl và cụm rửa có cốc thải.',
        [
          'Buret đọc thể tích dung dịch chuẩn HCl 0,100 M tới 0,05 mL ở đúng đáy mặt khum.',
          'Tờ giấy trắng dưới đáy bình tam giác giúp nhận ra khoảnh khắc chất chỉ thị vừa đổi màu.',
        ],
      ];
    }
    if (i === 1) {
      return [
        'Với 10,00 mL dung dịch NaOH mẫu A chuẩn độ bằng HCl 0,100 M, điểm tương đương nằm tại V dùng = 12,00 mL (pH = 7,00), ứng với nồng độ NaOH mẫu A là 0,120 M; thực hiện ít nhất 3 lượt chuẩn độ hợp lệ cùng điều kiện rồi lấy thể tích trung bình V_tb giúp giảm sai số ngẫu nhiên giữa các lần đọc vạch.',
        [
          'Quanh điểm tương đương, chỉ trong 2 giọt HCl 0,100 M (từ 11,95 mL sang 12,05 mL), pH giảm vọt từ 10,36 xuống 3,64 nên cả phenolphthalein (8,2–10,0, mất màu hồng từ 12,00 mL) lẫn methyl orange (3,1–4,4, chuyển da cam từ 12,05 mL) đều đổi màu sát điểm tương đương.',
          'Dừng muộn quá 2 giọt ở phenolphthalein (từ 12,15 mL) hoặc sang vùng đỏ pH < 3,1 ở methyl orange (từ 12,20 mL) thì lượng HCl dư vượt cửa sổ hợp lệ, lượt đo mang nhãn quá điểm cuối và không được gộp vào V trung bình.',
        ],
      ];
    }
    const r = D.b3LanDatGanNhat;
    const vTd = fmt(theTichTuongDuong(r.cThuc), 2);
    const cThuc = fmt(r.cThuc, C_DIGITS);
    const vDung = fmt(r.vDung, 2);
    const cTinh = fmt(r.cTinh, C_DIGITS);
    return [
      `10,00 mL dung dịch NaOH mẫu B có điểm tương đương lý thuyết tại ${vTd} mL HCl 0,100 M (nồng độ thực ${cThuc} M); dừng chuẩn độ hợp lệ ở V dùng = ${vDung} mL ngay khi phenolphthalein vừa mất màu hồng xác định được nồng độ mẫu B là ${cTinh} M (nằm trong ngưỡng ±0,002 M).`,
      [
        'Khi sắc hồng chuyển sang hồng rất nhạt ở 2 giọt cuối trước V tương đương, dùng mức từng giọt giúp dừng đúng lúc dung dịch vừa mất màu mà không vượt quá cửa sổ hợp lệ.',
        'Hiệu số V dùng = V cuối − V đầu đọc ở đúng đáy mặt khum cho thẳng số mol H⁺ đã trung hoà hết OH⁻ theo tỉ lệ 1 : 1.',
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
      S.b2VuaChotSai = false;
      S.chiThiGanNhat = 'pp';
      lab.setWant('cd', 'chotNongDo2', C_DEF);
      chuanBiBuoc(lab, 1);
      focus('cd');
    } else if (i === 2) {
      D.b3LanDatGanNhat = null;
      S.b3RowDangCho = null;
      S.b3DatHienTai = false;
      S.b3ChamSaiHienTai = false;
      danhDauDoiSeedB3();
      lab.setWant('cd', 'chotNongDo3', C_DEF);
      chuanBiBuoc(lab, 2);
      focus('cd');
    }
    shell.save();
    shell.refresh();
    shell.rerenderPanel();
    syncChart();
    toast('Đã đặt lại bước: bàn về trạng thái đầu của bước này.');
  }

  function renderCard(i, host) {
    const s = steps[i];
    const done = i === 2 ? Boolean(D.done[2]) : Boolean(D.done[i]);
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

  /* ---------- Dữ liệu cho tab Số liệu và tab Đồ thị của khung MIX ---------- */
  function tatCaDongMix() {
    const out = [];
    const listB2 = rows(1);
    listB2.forEach((r) => out.push(r));
    if (listB2.length) {
      out.push(dongTrungBinhB2('pp'), dongTrungBinhB2('mo'));
    }
    rows(2).forEach((r) => out.push(r));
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
        const r = list[list.length - 1];
        S.replaying = true;
        S.replayVDau = r && Number.isFinite(r.vDau) ? r.vDau : null;
        try {
          chuanBiBuoc(lab, 1);
          if (r && Array.isArray(r.todo) && r.todo.length) {
            lab.preset('cd', r.todo);
          }
        } finally {
          S.replaying = false;
          S.replayVDau = null;
        }
        syncRead();
        syncTable();
        syncChart();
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
      hit: (r) => (r.laTrungBinh ? false : r.step === 1 ? r.trangThai === 'hop_le' : r.ketQua === 'Đạt'),
      cols: {
        luot: ['Lượt · chỉ thị', (r) => (r.laTrungBinh ? r.tenLuot : `Lượt ${r.stt} · ${TEN_CHI_THI[r.chiThi]}`)],
        mauLuot: ['Mẫu · lượt', (r) => `Mẫu B · lượt ${r.stt}`],
        vDau: ['V đầu (mL)', (r) => (r.laTrungBinh ? r.vDauText : fmt(r.vDau, 2))],
        vCuoi: ['V cuối (mL)', (r) => (r.laTrungBinh ? r.vCuoiText : fmt(r.vCuoi, 2))],
        vDung: ['V dùng (mL)', (r) => (r.laTrungBinh ? r.vDungText : fmt(r.vDung, 2))],
        trangThai: ['Trạng thái', (r) => (r.laTrungBinh ? r.trangThaiText : r.trangThai === 'hop_le' ? 'Hợp lệ' : 'quá điểm cuối')],
        cTinh: ['C tính (M)', (r) => r.cTinhText],
        ketQua: ['Kết quả', (r) => r.ketQua],
      },
      chart(host) {
        const box = h('div', { class: 'lk-box' }, h('h3', { text: 'Đường cong chuẩn độ pH – V(HCl)' }));
        const gHost = h('div');
        box.append(gHost);
        const empty = h('p', {
          class: 'sb-note',
          text: 'Bắt đầu hút 10,00 mL NaOH và nhỏ chỉ thị ở bước Chuẩn độ NaOH để vẽ trực tiếp đường cong pH – V(HCl).',
        });
        const lock = h('p', {
          class: 'sb-note',
          hidden: true,
          text: 'Đường cong pH – V đang ẩn trong lúc làm bài Sát hạch. Hãy hoàn tất chuẩn độ và xác nhận đúng nồng độ để mở đường cong.',
        });
        host.replaceChildren(lock, empty, box);
        S.chartMix = { box, empty, lock, graph: taoDoThiPh(gHost) };
        syncChart();
      },
      nextAction(i) {
        if (i === 0) return { label: 'Tới gần bàn chuẩn độ', act: () => pick('cd') };
        const B = lab.benches.cd;
        if (!B || B.seq.busy()) return null;
        if (i === 1 && B.st.docCuoi2) {
          if (coNhomDuBa(rows(1)) && !D.b2ChotDung) return null;
          return { label: 'Làm lại để đo lượt kế tiếp', act: () => lab.rinse('cd') };
        }
        if (i === 2 && B.st.chotNongDo3 && !S.b3DatHienTai) {
          return { label: 'Làm lại để thử đề mới', act: () => lab.rinse('cd') };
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
          lab.setWant('cd', 'chotNongDo2', D.b2CTinhDung);
        }
        chuanBiBuoc(lab, 1);
        focus('cd');
      } else if (i === 2) {
        S.b3DatHienTai = false;
        S.b3ChamSaiHienTai = false;
        S.b3RowDangCho = null;
        lab.setWant('cd', 'chotNongDo3', C_DEF);
        chuanBiBuoc(lab, 2);
        focus('cd');
      }
      syncChart();
    },
  };
}
