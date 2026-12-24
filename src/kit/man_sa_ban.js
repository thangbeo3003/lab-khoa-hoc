/* MÀN SA BÀN NHÀ MÁY CỦA PHẦN VẬN DỤNG · phần nối dùng chung (DEFINE_NANG_SA_BAN.md mục 8 · 22/12/2026).
   Tách từ bài thử 12-02 (h12_dien_phan/man_nha_may.js) khi dựng bài thứ hai 12-46. Bài chỉ khai: bước và màn thêm vào, trạng thái mặc định, danh sách việc,
   câu dự đoán, hàm tính, chữ của thẻ Hướng dẫn và bảng Tham số.
   LUẬT CHUNG (chủ 23/12 "bỏ cờ đi"): màn bật MẶC ĐỊNH ở mode 3D. Thêm &sb=0 để xem bài như bản bàn đã duyệt (không có màn này, không nạp GLB). Mode 2D không bao giờ có màn này.
   Bật: bài thêm một bước (không bàn) và phần Vận dụng thêm một màn đứng sau Sát hạch. Sa bàn vẽ trên một sân khấu riêng (kit/stage.js) phủ lên sân khấu bàn;
   bàn tạm ẩn khi đang ở màn này. Đổi mode: đang ở màn sa bàn mà sang 2D thì về màn Sát hạch (giữ tiến độ); quay lại 3D thì về đúng màn sa bàn (khoá phiên).
   Dự đoán trước, máy kiểm sau: chưa chọn dự đoán thì chưa chạy được; số chỉ hiện khi mức đang đặt đã chạy xong. */
import { h } from '../shell/shell.js';
import { vcard } from '../shell/labui.js';

import { kiemCheNhaMay, kiemNhaMayDayDu } from '../kiem/kiem_nha_may.js';
const Q = new URLSearchParams(location.search);
export const HAI_D = Q.get('mode') === '2d';
const BAT = Q.get('sb') !== '0'; /* 23/12: mặc định bật; &sb=0 tắt */
export const CO_SA_BAN = !HAI_D && BAT;
const BAT_THU = Q.get('sb') === '1';
export const CO_SA_BAN_THU = !HAI_D && BAT_THU; /* màn CHƯA nghiệm thu (NM1): bài khai `thu: true`, chỉ bật khi có &sb=1 */

/* Gọi ngay lúc nạp mô-đun của bài, trước khi khung bài đọc URL. */
export function nhoManTheoMode({ khoa, iSatHach, iSaBan, thu = false }) {
  const u = new URL(location.href), buoc = Number(u.searchParams.get('buoc')), bat = thu ? BAT_THU : BAT, co = !HAI_D && bat;
  let doi = false;
  try {
    if (bat && HAI_D && buoc === iSaBan + 1) { sessionStorage.setItem(khoa, '1'); u.searchParams.set('buoc', String(iSatHach + 1)); u.searchParams.delete('man'); /* khung MIX tự tìm màn theo bước; không ép mở màn để khỏi hiện lời báo khoá phần */ doi = true; }
    else if (co && buoc === iSatHach + 1 && sessionStorage.getItem(khoa) === '1') { sessionStorage.removeItem(khoa); u.searchParams.set('buoc', String(iSaBan + 1)); u.searchParams.delete('man'); doi = true; }
    else if (!HAI_D) sessionStorage.removeItem(khoa);
  } catch { /* lưu trữ riêng tư: bỏ qua việc nhớ màn */ }
  if (doi) history.replaceState(null, '', u.toString());
}
/* 2D: rời màn Sát hạch thì thôi nhớ "quay về sa bàn" */
export function quenMan({ khoa, iSatHach }, i) { if (HAI_D && i !== iSatHach) { try { sessionStorage.removeItem(khoa); } catch { /* bỏ qua */ } } }
export function moRongBai(steps, MIX, { iSatHach, buoc, man, subPhan }) {
  const parts = MIX.parts.map((p) => (p.scenes.some((sc) => (sc.steps || []).includes(iSatHach)) ? { ...p, sub: subPhan || p.sub, scenes: [...p.scenes, man] } : p));
  return { steps: [...steps, buoc], MIX: { ...MIX, parts } };
}

const CSS = `
.nm-host{position:absolute;inset:0;overflow:hidden;background:#cfe0ea}
.nm-msg{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);padding:10px 16px;border-radius:12px;background:rgba(255,255,255,.94);border:1px solid var(--border,#d9dce6);font-size:13.5px;font-weight:600;max-width:80%;text-align:center}
.nm-doan{position:absolute;left:50%;bottom:calc(var(--toast-b,14px) + 6px);transform:translateX(-50%);z-index:3;width:min(560px,calc(100% - 24px));padding:10px 12px 12px;border-radius:14px;background:rgba(255,255,255,.96);border:1px solid var(--accent-border,#c9c4f7);box-shadow:0 6px 22px rgba(20,24,40,.16)}
.nm-doan b{display:block;font-size:13px;margin:0 0 8px}
.nm-doan .lk-seg{display:flex}.nm-doan .lk-seg button{flex:1}
.nm-goc{position:absolute;left:12px;top:calc(var(--chua-t,48px) + 6px);z-index:2;display:flex;gap:8px;align-items:center;flex-wrap:wrap;max-width:calc(100% - 24px)}
.nm-chu[hidden]{display:none}
.nm-chu{position:absolute;right:12px;top:calc(var(--chua-t,48px) + 8px);z-index:2;padding:4px 9px;border-radius:999px;background:rgba(255,255,255,.9);border:1px solid var(--border,#d9dce6);font-size:11.5px;color:var(--muted,#5b6475)}
.nm-giai{display:flex;gap:10px;flex-wrap:wrap;padding:5px 10px;border-radius:999px;background:rgba(255,255,255,.92);border:1px solid var(--border,#d9dce6);font-size:11.5px;color:var(--ink,#1c2030)}
.nm-giai i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:5px;vertical-align:-1px}
.lk-stage.is-nha-may>.lk-zm,.lk-stage.is-nha-may>.lk-reset,.lk-stage.is-nha-may>.lk-eqcard{display:none!important}
.nm-ctl{display:grid;gap:8px;margin:10px 0}.nm-ctl label{display:block;font-size:12.5px;font-weight:600;margin:0 0 4px}
.nm-ctl .lk-seg{display:flex}.nm-ctl .lk-seg button{flex:1}
.nm-viec{list-style:none;margin:8px 0;padding:0;display:grid;gap:6px}.nm-viec li{display:flex;gap:8px;font-size:13px;line-height:1.35}
.nm-viec i{flex:none;width:18px;height:18px;border-radius:50%;border:1.5px solid var(--border,#c5cad6);font-style:normal;font-size:12px;line-height:16px;text-align:center}
.nm-viec li.is-done i{background:var(--positive,#1f9d61);border-color:var(--positive,#1f9d61);color:#fff}
.nm-bang{table-layout:fixed;width:100%!important;min-width:0!important;box-sizing:border-box}.nm-bang th,.nm-bang td{white-space:normal;overflow-wrap:anywhere;font-size:11.5px;padding:6px 4px;vertical-align:top;text-align:left}
.nm-note{font-size:12px;color:var(--muted,#5b6475);margin:8px 0 0}`;

/* ctx: của bài (shell, lab, D, toast, syncInsets, ghi(dòng), dongBang(), datLai(i)). C: khai báo của màn:
   iBuoc, khoa ('nm'), macDinh(), viec [[khoá, chữ]], doan { hoi, nhan, luaChon [[khoá, chữ]] }, thoiGianChay, tinh(NM), khoaLuot(NM),
   taoView(host, action) → Promise<view>, trangThai(NM, { running, progress, result, time, dongCuoi }), sauDat?(k, v, api), chanChay?(api) → lời báo, truocChay?(api),
   sauLuot(r, api) → { viec, dong, loi }, action(id, api), nutGoc?(api), chuGoc? { text(NM), hien(NM) },
   the { buoc, tienTrinh, mauCham, noi(api), loiDoan(api), ketLuan(api) }, bang(panelHost, cols, api) → ui, docSo(ui, api), cols, nextAction(api), loi { tai, hong, xong }. */
export function taoManSaBan({ shell, lab, D, toast, syncInsets, ghi, dongBang, datLai }, C) {
  if (!document.getElementById('nm-style')) document.head.append(h('style', { id: 'nm-style', text: CSS }));
  const khoaD = C.khoa || 'nm', moi = () => ({ ...C.macDinh(), doan: null, viec: {} });
  const NM = D[khoaD] = Object.assign(moi(), D[khoaD] || {});
  const els = shell.els, host = h('div', { class: 'nm-host' }), msg = h('div', { class: 'nm-msg', text: C.loi.tai });
  const doanBox = h('div', { class: 'nm-doan', hidden: true }), gocBox = h('div', { class: 'nm-goc' }), chuBox = h('span', { class: 'nm-chu', hidden: true });
  doanBox.dataset.ne = 'ô dự đoán'; gocBox.dataset.ne = 'nút góc'; chuBox.dataset.ne = 'dòng chú'; /* khai cho labui: lời nhắc né ba tấm này (FINAL sa bàn E12b) */
  host.append(msg); host.style.visibility = 'hidden';
  (els.stage.querySelector(':scope > .lk-tags') || els.stage.firstElementChild).after(host);
  let view = null, dangTai = null, dangO = false, chay = null, tg = 0, ui = null, dem = 0;
  const luotNay = () => dongBang().findLast?.((r) => r.key === C.khoaLuot(NM)) || null;
  const ketQua = () => (luotNay() ? C.tinh(NM) : null); /* số chỉ hiện khi mức đang đặt đã chạy xong */
  const xong = () => C.viec.every(([k]) => NM.viec[k]);
  const luu = () => { shell.save(); shell.refresh(); };
  function xongViec(k) { if (NM.viec[k]) return; NM.viec[k] = true; if (xong() && !D.done[C.iBuoc]) { D.done[C.iBuoc] = true; toast(C.loi.xong); } }
  function veGoc() {
    gocBox.replaceChildren(...(C.nutGoc ? C.nutGoc(api) : []).filter(Boolean));
    const hien = !!(C.chuGoc && C.chuGoc.hien(NM)); chuBox.hidden = !hien; if (hien) chuBox.textContent = typeof C.chuGoc.text === 'function' ? C.chuGoc.text(NM) : C.chuGoc.text;
  }
  /* nút góc đứng ngay dưới chip câu hỏi (chip cao hai dòng không nằm trong băng tấm nổi của labui), dòng chú đứng dưới cụm nút chế độ */
  function datGoc() {
    const s = els.stage.getBoundingClientRect(), duoi = (q) => { const e = els.stage.querySelector(q), r = e && e.offsetParent ? e.getBoundingClientRect() : null; return r ? Math.round(r.bottom - s.top + 8) : 56; };
    gocBox.style.top = duoi('.mx-chip') + 'px'; chuBox.style.top = Math.max(duoi('.lk-modes'), duoi('.lk-zm')) + 'px';
  }
  function veDoan() {
    doanBox.hidden = !!NM.doan;
    if (NM.doan) return;
    doanBox.replaceChildren(h('b', { text: C.doan.hoi }),
      h('div', { class: 'lk-seg', role: 'group', 'aria-label': C.doan.nhan }, C.doan.luaChon.map(([k, t]) => h('button', { type: 'button', onclick: () => { NM.doan = k; veDoan(); luu(); shell.rerenderPanel(); } }, t))));
  }
  function dat(k, v) { if (chay || NM[k] === v) return; NM[k] = v; C.sauDat?.(k, v, api); veGoc(); luu(); shell.rerenderPanel(); }
  function chayLuot() {
    if (chay || !view) return;
    if (!NM.doan) { toast('Chọn một dự đoán trên sân khấu trước khi chạy.'); return; }
    const chan = C.chanChay?.(api); if (chan) { toast(chan); return; }
    C.truocChay?.(api); /* ví dụ: lùi về khung thấy được bằng chứng của lượt này */
    chay = { t: 0 }; shell.refresh(); shell.rerenderPanel();
  }
  function ketThuc() {
    chay = null;
    const r = C.tinh(NM), kq = C.sauLuot(r, api); /* sauLuot đọc bảng TRƯỚC khi ghi dòng mới (để so với các lượt cũ) */
    for (const k of kq.viec) xongViec(k);
    ghi(kq.dong); toast(kq.loi); luu(); shell.rerenderPanel();
  }
  const seg = (ten, muc, k, chu, fn) => h('div', {}, h('label', { text: ten }), h('div', { class: 'lk-seg', role: 'group', 'aria-label': ten },
    muc.map((v) => h('button', { type: 'button', class: NM[k] === v ? 'is-on' : '', disabled: chay ? true : null, onclick: () => (fn ? fn(v) : dat(k, v)) }, chu(v)))));
  const api = { NM, D, h, vcard, toast, dongBang, luotNay, ketQua, xongViec, luu, veGoc, dat, chayLuot, seg, datLai, rerender: () => shell.rerenderPanel(), get chay() { return !!chay; }, get view() { return view; } };

  function tai() {
    return dangTai ??= C.taoView(host, (id) => C.action(id, api)).then((v) => {
      view = v;
      host.append(doanBox, gocBox, chuBox); msg.remove(); veDoan(); veGoc();
      view.stage.onFrame((dt) => {
        tg += dt; dem += dt;
        if (chay) { chay.t += dt; if (chay.t >= C.thoiGianChay) ketThuc(); }
        if (dem > 0.4) { dem = 0; datGoc(); const ins = syncInsets.insets(), cao = Math.max(1, host.clientHeight), chip = els.stage.querySelector('.mx-chip'), tChip = chip && chip.offsetParent ? (chip.getBoundingClientRect().bottom - els.stage.getBoundingClientRect().top + 6) / cao : 0; /* E12 (23/12): chip câu hỏi cao hai dòng ở khung hẹp không nằm trong băng tấm nổi của labui, nên vùng chừa trên lấy theo đáy chip thật */
          const bSo = window.innerWidth >= 1000 && cao >= 560 ? Math.min(0.25, 150 / cao) : 0; /* E12 (23/12): bố cục rộng thì ô So các lượt mở sẵn ở góc dưới phải (cao tới ~135 px) mà băng của labui không tính; chừa cố định, không theo lúc đóng mở, để máy quay đứng yên (G8) */
          view.stage.setInsets({ ...ins, t: Math.max(ins.t, Math.min(0.3, tChip)), b: Math.max(ins.b, bSo, doanBox.hidden ? 0 : (doanBox.offsetHeight + 24) / cao) }); if (ui) docSo(); }
        view(C.trangThai(NM, { running: !!chay, progress: chay ? chay.t / C.thoiGianChay : 0, result: chay ? C.tinh(NM) : ketQua(), time: tg, dongCuoi: dongBang().reduce((a, r) => (!a || (r.at || 0) >= (a.at || 0) ? r : a), null) })); /* dongCuoi: lượt chạy gần nhất (dấu vết còn lại trên thiết bị) */
      });
      view.stage.scene.visible = dangO;
      window.__nhaMayTien = (giay) => { for (let i = 0; i < Math.round(giay * 20); i++) view.stage.advance(0.05); return !!chay; }; /* kiểm thử: tiến thời gian khi trình duyệt bóp nhịp vẽ của tab nền */
      window.__kiemNhaMay = () => {
        const st = view.stage, w = host.clientWidth, hh = host.clientHeight, rs = st.monRect(), info = { triangles: 0, calls: 0 };
        st.scene.traverseVisible((o) => { if (!o.isMesh || !o.geometry) return; const g = o.geometry, n = (g.index ? g.index.count : g.attributes.position.count) / 3; info.triangles += Math.round(n * (o.isInstancedMesh ? o.count : 1)); info.calls += [].concat(o.material).length; }); /* đếm trên cảnh đang hiện (chưa trừ phần ngoài khung nhìn) */
        const x0 = Math.min(...rs.map((r) => r.l)), x1 = Math.max(...rs.map((r) => r.r)), y0 = Math.min(...rs.map((r) => r.t)), y1 = Math.max(...rs.map((r) => r.b));
        return { khung: [w, hh], mon: rs.length, beNgang: +((x1 - x0) / w).toFixed(3), beCao: +((y1 - y0) / hh).toFixed(3), tranMep: rs.filter((r) => r.l < 0 || r.t < 0 || r.r > w || r.b > hh).map((r) => r.id),
          tamGiac: info.triangles, luotVe: info.calls, nm: { ...NM }, dangChay: !!chay, luot: dongBang().length, xong: xong(),
          the: [...host.querySelectorAll('.lk-tag')].filter((e) => e.style.display !== 'none' && e.style.visibility !== 'hidden' && e.style.opacity !== '0').map((e) => e.textContent.trim()),
          ...kiemChe(rs, w, hh) };
      };
      /* E13 (màu khung đang vẽ) + E14 + E12 + G6 + G8 của màn nhà máy, một lần gọi: await __kiemNhaMayDu(). Đo ở khung toàn cảnh vào bài. */
      window.__kiemNhaMayDu = () => kiemNhaMayDayDu(host, view.stage, window.__kiemNhaMay());
      return view;
    }).catch((e) => { dangTai = null; console.error(e); msg.textContent = C.loi.hong; throw e; });
  }

  /* E12 cho màn nhà máy: phần hộp của từng món có thẻ bị tấm nổi che (chip câu hỏi, cụm nút, ô so, ô dự đoán, nút góc, dòng chú); kèm lời nhắc đang hiện có chạm tấm nào không */
  function kiemChe(rs, w, hh) { return kiemCheNhaMay(host, els.stage, gocBox, rs, w, hh); }

  function renderCard(cardHost, steps) {
    const T = C.the, done = !!D.done[C.iBuoc], loiDoan = NM.doan && T.loiDoan ? T.loiDoan(api) : null;
    cardHost.append(...[
      h('div', { class: 'lk-ph' }, h('b', { text: 'Bước này' }), h('span', { text: `Bước ${C.iBuoc + 1}/${steps.length} · ${T.tienTrinh}` })),
      h('div', { class: 'lk-step-head' }, h('span', { class: 'lk-num', text: String(C.iBuoc + 1) }), h('span', { class: 'lk-short', text: T.buoc.short })),
      h('h2', { class: 'lk-q', text: T.buoc.q }),
      h('p', { class: 'lk-where' }, h('i', { class: 'lk-dot', style: 'background:' + (T.mauCham || '#6254f4') }), T.noi(api)),
      h('div', { class: 'lk-task' }, h('b', {}, 'Làm thử', h('span', { class: 'lk-status' + (done ? ' is-done' : ''), text: done ? 'Đã làm' : 'Chưa làm' })),
        h('ul', { class: 'nm-viec' }, C.viec.map(([k, t]) => h('li', { class: NM.viec[k] ? 'is-done' : '' }, h('i', { text: NM.viec[k] ? '✓' : '' }), h('span', { text: t }))))),
      loiDoan && h('p', { class: 'nm-note', text: loiDoan }),
    ].filter(Boolean));
    const kl = done ? T.ketLuan(api) : null; if (kl) cardHost.append(...kl);
    cardHost.append(h('div', { class: 'lk-cardfoot' }, h('button', { class: 'lk-btn', type: 'button', onclick: () => datLai(C.iBuoc) }, 'Đặt lại bước này')));
  }
  function docSo() { C.docSo(ui, api); if (ui.run) { ui.run.disabled = !!chay || !view; ui.run.textContent = chay ? 'Đang chạy…' : ui.runChu || 'Chạy 1 ngày'; } }
  function renderPanel(panelHost, cols) { ui = C.bang(panelHost, cols, api); docSo(); }

  return {
    xong, renderCard, renderPanel, cols: C.cols,
    curKey: () => (luotNay() ? C.khoaLuot(NM) : ''),
    nextAction() {
      if (!view) return { label: C.loi.tai, disabled: true };
      if (chay) return { label: 'Đang chạy…', disabled: true };
      if (!NM.doan) return { label: 'Chọn dự đoán trên sân khấu', disabled: true };
      return C.nextAction(api);
    },
    hien(on) {
      dangO = on; ui = on ? ui : null;
      host.style.visibility = on ? '' : 'hidden'; els.stage.classList.toggle('is-nha-may', on);
      lab.stage.scene.visible = !on; if (view) view.stage.scene.visible = on;
      if (on) { tai().catch(() => {}); veDoan(); veGoc(); }
    },
    reset() { chay = null; for (const k of Object.keys(NM)) delete NM[k]; Object.assign(NM, moi()); D.done[C.iBuoc] = false; veDoan(); veGoc(); }, /* đặt lại bước: bỏ cả dấu đã làm, như các bước bàn */
  };
}
