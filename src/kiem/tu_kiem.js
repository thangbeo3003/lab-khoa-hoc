// BỘ TỰ KIỂM CHẠY NGAY TRONG TRANG (28/11, FLOW_LAB.html bước 9): làm trọn một bài như học sinh mà KHÔNG cần mở Chrome.
// Mở bài trong một khung ẩn cùng nguồn (localhost), tự bấm các việc theo kế hoạch của bài, tự cho thời gian trôi (không chờ đồng hồ thật),
// rồi ghi từng bước: có "Đã làm" không, thẻ trái và bảng phải có phải cuộn không, lời báo, lỗi. Tiến độ bài đang lưu trên máy được sao lại và TRẢ VỀ sau khi kiểm.
// Dùng: mở kiem.html?bai=CHEM10-05&mode=2d|3d|thuc-te&w=1440&h=900 (hoặc gọi kiemBai từ một trang cùng nguồn).
// Kế hoạch của từng bài nằm ở lessons/<bài>/kiem.js: PLAN = { <số bước>: [việc, …] }, việc là chữ đầu nút ('=' ở đầu là khớp nguyên chữ) hoặc hàm (ctx) => ghi chú.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// Nhường luồng mà không dùng hẹn giờ: khung trình duyệt bị ẩn thì hẹn giờ bị hãm còn khoảng 1 lần/giây, kênh tin nhắn thì không
const nhuong = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); });
const KEY = 'lab_khoa_hoc:';

export function luuTienDo() { const bak = {}; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(KEY)) bak[k] = localStorage.getItem(k); } } catch (e) { /* không đọc được thì thôi */ } return bak; }
export function traTienDo(bak) { try { Object.keys(localStorage).filter((k) => k.startsWith(KEY)).forEach((k) => localStorage.removeItem(k)); Object.entries(bak).forEach(([k, v]) => localStorage.setItem(k, v)); } catch (e) { /* bỏ qua */ } }

// Mở một trang của bài trong khung ẩn; trả bộ điều khiển
export async function moTrang(url, w, h) {
  const f = document.createElement('iframe'); f.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;opacity:0;pointer-events:none;border:0`; f.src = url; document.body.appendChild(f);
  await new Promise((r) => { f.onload = r; });
  const win = f.contentWindow, errs = [];
  // Tab kiểm thường chạy ở nền: trình duyệt ngừng gọi khung hình (requestAnimationFrame), nên các việc "đợi khung sau" (thu ô hạt, đo chỗ) không chạy.
  // Gom các lời gọi khung hình vào hàng đợi; mỗi lần cho thời gian trôi (pump) thì gọi chúng, như trang đang hiện trên màn hình.
  const rafQ = []; win.requestAnimationFrame = (cb) => { rafQ.push(cb); return rafQ.length; }; win.cancelAnimationFrame = () => {};
  const flushRaf = () => { const cbs = rafQ.splice(0); const t = win.performance.now(); cbs.forEach((cb) => { try { cb(t); } catch (e) { errs.push('khung hình: ' + String(e.message).slice(0, 120)); } }); };
  win.addEventListener('error', (e) => errs.push('lỗi: ' + String(e.message).slice(0, 160)));
  win.addEventListener('unhandledrejection', (e) => errs.push('lỗi chờ: ' + String(e.reason && e.reason.message || e.reason).slice(0, 160)));
  const ce = win.console.error.bind(win.console); win.console.error = (...a) => { errs.push('console: ' + a.map(String).join(' ').slice(0, 160)); ce(...a); };
  for (let i = 0; i < 100 && !(win.__lab && win.__lab.lesson); i++) await sleep(150);
  const ready = !!(win.__lab && win.__lab.lesson), doc = win.document;
  const lab = () => win.__lab.lesson.lab;
  // cho thời gian trôi n khung (3D: stage.advance, 2D: lab.update); nhường luồng mỗi 40 khung để trang không treo
  async function pump(n = 30, dt = 1 / 30) { const L = lab(); for (let i = 0; i < n; i++) { if (L.stage && typeof L.stage.advance === 'function') L.stage.advance(dt); else L.update(dt); if (i % 6 === 5) flushRaf(); if (i % 40 === 39) await nhuong(); } flushRaf(); await nhuong(); }
  const busy = () => { const L = lab(); if (L && L.benches) for (const B of Object.values(L.benches)) if ((B.seq && B.seq.busy && B.seq.busy()) || (B.run && !B.run.done) || B.rinsing) return true; const p = doc.querySelector('.lk-panel'); return !!p && /Đang thao tác|Đang phản ứng/.test(p.innerText); };
  // chờ bàn làm xong (tối đa ~200 giây mô phỏng), rồi cho trôi thêm để cận cảnh lùi ra
  async function idle(extra = 100) { await pump(20); let n = 0; while (busy() && n < 6000) { await pump(30); n += 30; } await pump(extra); return n < 6000; }
  const find = (t, exact) => { const ok = (b) => b.offsetParent && !b.disabled && (exact ? b.textContent.trim() === t : b.textContent.trim().startsWith(t)); return [...doc.querySelectorAll('.lk-pstep.is-next button')].find(ok) || [...doc.querySelectorAll('.lk-panel button, .lk-card button')].find(ok); };
  async function click(t) { const exact = t.startsWith('='); t = t.replace(/^=/, ''); for (let i = 0; i < 30; i++) { const b = find(t, exact); if (b) { b.click(); return (await idle()) ? null : 'QUÁ LÂU CHƯA XONG: ' + t; } await pump(12); } return 'KHÔNG BẤM ĐƯỢC: ' + t; }
  const state = () => { const q = (s) => doc.querySelector(s), c = q('.lk-card'), p = q('.lk-panel'), t = q('.lk-toast'), st = q('.lk-card .lk-status');
    return { done: !!q('.lk-card .lk-status.is-done') || !!(st && /Đã làm/.test(st.textContent)), status: st ? st.textContent.trim() : '', card: c ? c.scrollHeight - c.clientHeight : null, panel: p ? p.scrollHeight - p.clientHeight : null,
      toast: t && !t.hidden ? t.innerText.replace(/\s+/g, ' ') : '', ngang: doc.documentElement.scrollWidth - win.innerWidth }; };
  return { ready, win, doc, lab, errs, pump, idle, click, state, close: () => f.remove() };
}

// Làm trọn các bước của một bài ở một mode và một khung. plan: { bước: [việc] }; url(bước) → địa chỉ
export async function kiemBai({ url, plan, w = 1440, h = 900, steps = null, onStep = null }) {
  const bak = luuTienDo(), out = { w, h, steps: {} }, list = steps || Object.keys(plan).map(Number);
  try {
    for (const step of list) {
      const P = await moTrang(url(step), w, h), rec = { notes: [], toasts: [] };
      if (!P.ready) { rec.notes.push('TRANG KHÔNG MỞ ĐƯỢC'); rec.errors = P.errs.slice(); out.steps[step] = rec; P.close(); if (onStep) onStep(step, rec); continue; }
      await P.pump(60);
      const rs = [...P.doc.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Đặt lại bước này'); if (rs && !rs.disabled) { rs.click(); await P.pump(45); }
      for (const act of plan[step] || []) {
        let bad = null;
        try { bad = typeof act === 'function' ? await act(P) : await P.click(act); } catch (e) { bad = 'LỖI KHI LÀM: ' + String(e.message).slice(0, 120); }
        if (bad) rec.notes.push(bad);
        const t = P.state().toast; if (t && rec.toasts[rec.toasts.length - 1] !== t) rec.toasts.push(t);
      }
      await P.pump(45);
      Object.assign(rec, P.state(), { errors: P.errs.slice() }); out.steps[step] = rec; P.close(); if (onStep) onStep(step, rec);
    }
  } finally { traTienDo(bak); }
  const S = Object.values(out.steps); out.tong = { buoc: S.length, daLam: S.filter((s) => s.done).length, loi: S.reduce((n, s) => n + (s.errors || []).length, 0), khongBam: S.reduce((n, s) => n + s.notes.filter((x) => /KHÔNG BẤM|QUÁ LÂU|LỖI|KHÔNG MỞ/.test(x)).length, 0), cuon: S.filter((s) => (s.card || 0) > 1 || (s.panel || 0) > 1).length, tranNgang: S.filter((s) => (s.ngang || 0) > 1).length };
  return out;
}
