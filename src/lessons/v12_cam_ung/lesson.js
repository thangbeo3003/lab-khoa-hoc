/* Bài PHY12-04 · Cảm ứng điện từ và máy phát điện xoay chiều (Vật lí 12). BẢN CHẠY THỬ 24/12/2026: sa bàn Vật lí đầu tiên.
   Bài chỉ có một bước là màn sa bàn nhà máy thuỷ điện, dựng trên khuôn chung của Hoá (kit/man_sa_ban.js). Không có bàn thí nghiệm nên `lab` chỉ là vỏ rỗng cho khung MIX. */
import { h } from '../../shell/shell.js';
import { bindSafeArea, tuckHandles } from '../../shell/labui.js';
import { meta, steps, MIX } from './giao_an.js';
import { I_TD, taoManThuyDien } from './man_thuy_dien.js';
export { meta, steps, MIX };

export function createLesson(shell) {
  const stageEl = shell.els.stage, D = shell.state.data;
  stageEl.closest('.lk').classList.add('is-v3');
  D.done ||= {}; D.rows ||= {};
  const toastEl = h('div', { class: 'lk-toast', hidden: true, role: 'status' }); stageEl.append(toastEl);
  let hen = 0; const toast = (s) => { toastEl.textContent = s; toastEl.hidden = !s; clearTimeout(hen); hen = setTimeout(() => { toastEl.hidden = true; }, 7000); };
  const rows = () => D.rows[I_TD] || (D.rows[I_TD] = []);
  function ghi(row) { row.at = Date.now(); const list = rows(), i = list.findIndex((r) => r.key === row.key); if (i >= 0) list[i] = row; else list.push(row); }
  /* khung bài cần một sân khấu để báo vùng chừa; sân khấu thật của sa bàn nạp sau (kit/man_sa_ban.js đọc vùng chừa qua syncInsets.insets) */
  const sanGia = { insets: null, setInsets() {} }, syncInsets = bindSafeArea(shell, sanGia, () => 0); tuckHandles(shell, () => requestAnimationFrame(() => syncInsets()));
  const lab = { stage: { scene: { visible: true }, onFrame() {} }, benches: {}, proc: () => ({ steps: [], busy: false }), act() {}, setWant: (b, i, v) => v, zoomBy() {}, zoomReset() {}, zoomPct: () => 100, dragMode: () => 'rotate' };
  function datLai() { TD.reset(); rows().length = 0; shell.save(); shell.refresh(); shell.rerenderPanel(); toast('Đã đặt lại bước: tổ máy về trạng thái đầu.'); }
  const TD = taoManThuyDien({ shell, lab, D, toast, syncInsets, ghi, dongBang: rows, datLai });
  return {
    lab, state: { step: 0 }, isDone: (i) => Boolean(D.done[i]), canEnter: () => true,
    enter() { TD.hien(true); requestAnimationFrame(() => syncInsets()); },
    renderCard(i, host) { TD.renderCard(host, steps); requestAnimationFrame(() => syncInsets()); },
    renderPanel(i, host) { TD.renderPanel(host, TD.cols); },
    mix: { sanRong: true, bid: () => null, reset: datLai,
      knob: { rows: () => rows().map((r) => ({ ...r, step: I_TD, id: I_TD + '/' + r.key })), same: (r) => r.key === TD.curKey() },
      cols: TD.cols, nextAction: () => TD.nextAction() },
  };
}
