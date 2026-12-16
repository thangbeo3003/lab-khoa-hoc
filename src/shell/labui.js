// Phần giao diện dùng chung cho bài học kiểu "một phòng, nhiều bàn" (kit/labset.js):
// danh sách việc của một bàn với NÚT SINH ĐÔI (mỗi việc tay làm trên bàn có một nút cùng số), bảng kết quả, vùng an toàn của cảnh 3D.
import { h, fmt } from './shell.js';
import { icon } from '../free/icons.js';

// Danh sách việc của bàn bid. Việc kế tiếp sáng lên; việc chưa tới lượt bị khoá; việc có lựa chọn thì hiện các lựa chọn.
// Bài có chấm đáp án truyền verdict riêng. done chỉ cho biết tiến độ.
export const verdictMark = { ok: '✓', miss: '✕', wait: '•' };
export function choiceAttrs(s,o){
  const grade=o.on?s.verdict:null;
  const name={ok:'Đúng',miss:'Sai',wait:'Chưa kiểm tra'}[grade];
  return {class:o.on?'is-on':'', 'data-verdict':grade, 'aria-label':name?o.label+' · '+name:null};
}
export function procList(lab, bid) {
  const P = lab.proc(bid), box = h('ol', { class: 'lk-proc' });
  P.steps.forEach((s) => {
    const cls = 'lk-pstep' + (s.done ? ' is-done' : '') + (s.next ? ' is-next' : '') + (!s.can && !s.done ? ' is-lock' : '');
    box.append(h('li', { class: cls, 'data-verdict':s.verdict }, h('span', { class: 'lk-pn', text: verdictMark[s.verdict] || (s.done ? '✓' : String(s.n)) }),
      s.range ? amount(lab, bid, s) : s.options
        ? h('div', { class: 'lk-pb' }, h('span', { class: 'lk-pl', text: s.label }),
          h('div', { class: 'lk-seg', role: 'radiogroup', 'aria-label': s.label }, s.options.map((o) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(o.on), ...choiceAttrs(s,o), disabled: !s.can || o.off || null, onclick: () => lab.act(bid, s.id, o.k) }, o.label))))
        : h('div', { class: 'lk-pb' }, h('button', { class: 'lk-btn' + (s.next ? ' is-pri' : ''), type: 'button', disabled: !s.can || null, onclick: () => lab.act(bid, s.id) }, s.label))));
  });
  if (P.rinse) box.append(h('li', { class: 'lk-pstep is-rinse' + (P.rinse.next ? ' is-next' : '') + (P.rinse.can ? '' : ' is-lock') }, h('span', { class: 'lk-pn', text: '↺' }),
    h('div', { class: 'lk-pb' }, h('button', { class: 'lk-btn' + (P.rinse.next ? ' is-pri' : ''), type: 'button', disabled: !P.rinse.can || null, onclick: () => lab.rinse(bid) }, P.rinse.label))));
  const state = P.busy ? 'Đang thao tác trên bàn…' : P.run && !P.run.done ? 'Đang phản ứng: nhìn dụng cụ đo.' : P.run ? 'Xong một lần chạy. Rửa dụng cụ để thử điều kiện khác.' : '';
  return [box, state && h('p', { class: 'lk-pstate', text: state })];
}

// ---------- THẺ HÌNH (visual card): mỗi thẻ có một hình (icon nét Lucide trong ô bo góc, hoặc ảnh chụp cảnh 3D) + nhãn + giá trị. Không dùng ô chỉ có chữ. ----------
// Icon bổ sung theo cùng lưới 24 × 24, nét 2, đầu tròn (bộ icon chung chưa có đồng hồ bấm giây).
const EXTRA = { timer: '<path d="M10 2h4" /><path d="M12 14l3-3" /><circle cx="12" cy="14" r="8" />' };
export function uiIcon(name, size) { const s = icon(name, size); if (!s.innerHTML && EXTRA[name]) s.innerHTML = EXTRA[name]; return s; }
// Chọn icon theo nhãn của thẻ: [mẫu chữ, tên icon, lớp phụ]
const ICON_BY = [[/thí nghiệm/i, 'flask-conical', 'is-exp'], [/đối chứng/i, 'flask-conical', 'is-ref'], [/nhanh gấp/i, 'sparkles'], [/đồng hồ|đo bằng/i, 'timer'], [/tốc độ|độ nhanh/i, 'sliders-horizontal'],
  [/nửa|khí|O₂/i, 'wind'], [/số hạt/i, 'circle-dot'], [/năng lượng/i, 'flame'], [/viên/i, 'droplet'], [/mỗi bàn/i, 'flask-conical'], [/đã xem|tới gần/i, 'scan']];
// Thẻ số đo: ô icon + nhãn ở hàng trên, giá trị đậm ở hàng dưới. set(nhãn, giá trị) chỉ vẽ lại phần đổi.
export function vcard() {
  const ic = h('span', { class: 'lk-vic' }), label = h('span', { class: 'lk-vl' }), value = h('b', { class: 'lk-vv' }), el = h('div', { class: 'lk-vcard' }, h('div', { class: 'lk-vh' }, ic, label), value);
  let last = null;
  return { el, set(l, v) {
    if (l !== last) { last = l; label.textContent = l; const m = ICON_BY.find(([re]) => re.test(l)) || [0, 'info']; ic.replaceChildren(uiIcon(m[1])); el.className = 'lk-vcard' + (m[2] ? ' ' + m[2] : ''); }
    if (value.textContent !== v) value.textContent = v;
  } };
}
// Thẻ một bàn (bước xem cả phòng): ảnh chụp bàn trong cảnh 3D + tên + điều kiện + dấu đã xem
// on = bàn đang được chọn (chỉ thẻ này sáng lên); done = bàn đã xem (chỉ còn dấu tích nhỏ, thẻ không sáng). Chủ 20/11: "tích vào cái nào cái ấy sáng thôi".
export function benchCard({ name, text, color, done, on, thumb, onPick }) {
  return h('li', { class: 'lk-bcard' + (done ? ' is-done' : '') + (on ? ' is-on' : '') }, h('button', { type: 'button', onclick: onPick, 'aria-label': 'Tới gần ' + name, 'aria-pressed': on ? 'true' : 'false' },
    thumb ? h('img', { class: 'lk-bthumb', src: thumb, alt: '' }) : h('span', { class: 'lk-bthumb' }),
    h('span', { class: 'lk-btext' }, h('b', {}, h('i', { style: `background:${color}` }), name), h('small', { text })),
    h('span', { class: 'lk-bck', text: done ? '✓' : '' })));
}

// Việc có LƯỢNG TỰ CHỌN: thanh kéo + ô nhập số (dấu phẩy hay dấu chấm đều được) + nút làm việc đó với đúng con số đang đặt + nút về mức của bài.
// Con số chỉ bị chặn bởi sức chứa của dụng cụ (range.min, range.max do giáo án khai theo dụng cụ trên bàn).
function amount(lab, bid, s) {
  const R = s.range, show = (v) => fmt(v, R.digits || 0), off = !s.can || null;
  const btn = h('button', { class: 'lk-btn' + (s.next ? ' is-pri' : ''), type: 'button', disabled: off, onclick: () => lab.act(bid, s.id) });
  const range = h('input', { type: 'range', class: 'lk-range', min: R.min, max: R.max, step: R.step, value: R.want, 'aria-label': s.label, disabled: off });
  const num = h('input', { type: 'text', inputmode: 'decimal', class: 'lk-amt-num', value: show(R.want), 'aria-label': s.label + ', nhập số', disabled: off });
  const back = h('button', { class: 'lk-amt-back', type: 'button', disabled: off, onclick: () => set(R.ref) }, `Về mức của bài: ${show(R.ref)} ${R.unit}`);
  function set(v, from) {
    const w = lab.setWant(bid, s.id, v);
    if (from !== 'range') range.value = w; if (from !== 'num') num.value = show(w);
    btn.textContent = `${R.act || 'Lấy'} ${show(w)} ${R.unit}${R.per || ''}`; back.hidden = w === R.ref;
  }
  range.addEventListener('input', () => set(Number(range.value), 'range'));
  num.addEventListener('change', () => { const v = Number(String(num.value).trim().replace(',', '.')); set(Number.isFinite(v) ? v : R.want); });
  num.addEventListener('keydown', (e) => { if (e.key === 'Enter') num.blur(); });
  set(R.want);
  return h('div', { class: 'lk-pb' }, h('span', { class: 'lk-pl', text: s.label + (R.value != null ? ` (đang có ${show(R.value)} ${R.unit})` : '') }),
    h('div', { class: 'lk-amt' }, range, num, h('em', { text: R.unit })),
    h('div', { class: 'lk-amt-ends' }, h('span', { text: `${show(R.min)} ${R.unit}` }), h('span', { text: R.limit || `tối đa ${show(R.max)} ${R.unit}` })),
    btn, back);
}

// Bảng kết quả: mỗi lần chạy một dòng. cols = N tiêu đề cột;
// mỗi dòng dạng mới { cols: [ô0, …, ôN-1] } (đúng cols.length ô) hoặc dạng cũ { cond, exp, ref, ratio } (giữ nguyên 4 ô).
export function resultTable(rows, cols) {
  if (!rows.length) return h('p', { class: 'lk-msg', text: 'Chưa có lần chạy nào. Mỗi lần chạy xong sẽ thành một dòng ở đây.' });
  const cells = (r) => (Array.isArray(r.cols)
    ? cols.map((_, i) => h('td', { text: r.cols[i] == null ? '' : String(r.cols[i]) }))
    : [h('td', { text: r.cond }), h('td', { text: r.exp }), h('td', { text: r.ref }), h('td', { text: r.ratio })]);
  return h('table', { class: 'lk-table' }, h('thead', {}, h('tr', {}, cols.map((c) => h('th', { text: c })))),
    h('tbody', {}, rows.map((r) => h('tr', {}, cells(r)))));
}

// Vùng an toàn: phần cảnh 3D không bị thẻ "Bước này" và "Bảng điều khiển" che. bottom() = số điểm ảnh bị thẻ ở đáy che.
// Trả về hàm sync() để gọi lại khi thẻ đổi cỡ.
export function bindSafeArea(shell, stage, bottom = () => 0) {
  const wide = matchMedia('(min-width:900px)'), el = shell.els.stage;
  // BA CỘT (bản 3, từ 1200 px; chủ duyệt mockup 21/11): cảnh chỉ nằm ở cột giữa nên không còn bảng nào nằm trên cảnh (shell_ds.css). Thẻ phương trình rời khỏi cảnh,
  // thành một dải ngay dưới cảnh (lớp is-strip); dưới 1200 px thẻ trở lại nằm trong cảnh như trước. Bản 2 không có lớp is-v3 nên không đổi gì.
  const cols = matchMedia('(min-width:1200px)'), main = el.parentElement, v3 = !!el.closest('.ds.is-v3');
  function placeEq() {
    const eq = v3 && main.querySelector('.lk-eqcard'); if (!eq) return false;
    const out = cols.matches; if (out !== (eq.parentElement === main)) { (out ? main : el).append(eq); eq.classList.toggle('is-strip', out); }
    return out;
  }
  function sync() {
    const eqOut = placeEq(); // thẻ phương trình đang nằm ngoài cảnh thì cảnh không phải chừa đáy cho thẻ
    const s = el.getBoundingClientRect(); if (!s.width || !s.height) return;
    let l = 0, r = 0;
    if (wide.matches) [shell.els.card, shell.els.panel].forEach((box) => {
      const b = box.getBoundingClientRect();
      if (!b.width || b.bottom <= s.top || b.top >= s.bottom || b.right <= s.left || b.left >= s.right) return;
      if (b.left - s.left < s.right - b.right) l = Math.max(l, (b.right - s.left) / s.width); else r = Math.max(r, (s.right - b.left) / s.width);
    });
    el.style.setProperty('--safe-l', (l * 100).toFixed(2) + '%'); el.style.setProperty('--safe-r', (r * 100).toFixed(2) + '%');
    // Đang phóng to (lớp is-zoomed do zoomBox đặt) thì thẻ ở đáy thu gọn: giữ nguyên phần đáy đã dành, để khung hình không giật khi thẻ đổi cỡ
    const zoomed = !eqOut && el.classList.contains('is-zoomed') && last.b, px = zoomed || eqOut ? 0 : bottom();
    // Lề bên cạnh bảng nổi: SIDE điểm ảnh (tay nắm thu gọn thò ra 13 px + khoảng thở), để món ở mép bàn (lọ hoá chất phải chạm đầu tiên) không nằm sát hay chui dưới bảng.
    // Đỉnh và đáy: băng tấm nổi ĐO THẬT (bangNoi) cộng 8 px thở, rồi lấy phần lớn hơn so với các mức cũ. Không dùng con số cố định theo bề rộng màn nữa:
    // khung MIX xếp hai tấm chồng nhau ở đỉnh (chip câu hỏi + dải lượt) nên mức cũ 48/58 px thiếu, nhãn dụng cụ chui dưới dải lượt (GUIDE_SA_BAN mục 3b).
    const bang = bangNoi(s), hh = el.clientHeight;
    const bPx = Math.max(zoomed ? last.b * hh : px ? px + 22 : 0.03 * hh, bang.b + 8);
    const e = Math.min(0.26, nac(bPx) / hh); // làm tròn lên theo nấc 8 px: thẻ ở đáy đổi cao vài điểm ảnh thì khung hình không nhúc nhích
    const side = SIDE / s.width, TOP = Math.max(TOP0, nac(bang.t + 8));
    last = { l: l ? l + side : 0, r: r ? r + side : 0, t: Math.max(0.07, TOP / hh), b: e };
    stage.insets = last; // kit/labset.js đọc để xếp nhãn dụng cụ trong đúng phần cảnh không bị che
    /* 03/12 (lỗi 1g, V1 bài 10-04): vùng chừa theo điểm ảnh cho CSS: lớp phủ (.lk-overlay, ví dụ đua viên sủi) nằm giữa băng đỉnh và băng đáy;
       lời nhắc (.lk-toast) của khung MIX đứng ngay trên MỌI tấm nổi ở đáy dải giữa, kể cả ô So các lượt cao hơn DAY (mix.css đọc --chua-t, --chua-b, --toast-b) */
    el.style.setProperty('--chua-t', Math.round(last.t * hh) + 'px'); el.style.setProperty('--chua-b', Math.round(last.b * hh) + 'px'); el.style.setProperty('--toast-b', Math.round(dayToan(s) + 8) + 'px');
    stage.setInsets(last);
  }
  const SIDE = 28, TOP0 = 48, DAY = 72, nac = (v) => Math.ceil(v / 8) * 8; // DAY: tấm nổi là một dải chữ mỏng; cao hơn thế là bảng mở ra, không tính vào băng
  // BĂNG TẤM NỔI (02/12): các tấm dán vào mép trên hoặc mép dưới sân khấu — chip câu hỏi, dải lượt, cụm nút chế độ và phóng, thẻ phương trình, bảng so.
  // Bỏ qua lớp phủ kín sân khấu (canvas, nhãn dụng cụ, lớp vẽ thêm), tấm nằm giữa cảnh (bảng tổng kết) và lời nhắc chạy qua: lời nhắc hiện lên không được làm khung hình nhảy.
  // Vùng chừa là một con số cho cả bề ngang, nên chỉ tính tấm phủ qua DẢI GIỮA sân khấu (giữa ± 10% bề rộng) — chỗ bộ máy canh món chính.
  // Tấm nằm hẳn ở góc (dải lượt bên trái, cụm nút bên phải) không đẩy khung hình ra; đổi lại, bài không được đặt món cao ở đúng góc có tấm (GUIDE_SA_BAN mục 3b, phép thử E12).
  const QUA = (e) => e.classList.contains('lk-toast') || e.classList.contains('lk-hud');
  const CHE = 12; /* tấm che quá 12 % hộp của một món là lỗi E12 */
  const TEN = { 'mx-chip': 'chip câu hỏi', 'mx-luot': 'dải lượt', 'lk-modes': 'cụm nút chế độ', 'lk-zm': 'thanh phóng', 'lk-eqcard': 'thẻ phương trình', 'mx-so': 'ô so các lượt' };
  const TEN_TAM = (c) => { for (const k of Object.keys(TEN)) if (c.classList.contains(k)) return TEN[k]; return ''; }; /* '' = không phải tấm nổi của E12 (bảng tổng kết bài, lớp phủ…) */
  /* Tấm nổi là con của sân khấu; cụm nút chế độ và phóng nằm trong một lớp bọc tĩnh nên phải vào sâu thêm một tầng. */
  function tamNoi(node, sau, ra) {
    for (const c of node.children) {
      if (QUA(c)) continue;
      const cs = getComputedStyle(c); if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      if (cs.position === 'absolute' || cs.position === 'fixed') ra.push(c); else if (sau > 0) tamNoi(c, sau - 1, ra);
    }
    return ra;
  }
  function bangNoi(s) {
    const tren = [], duoi = [];
    for (const c of tamNoi(el, 1, [])) {
      const r = c.getBoundingClientRect(); if (!r.width || !r.height || r.height > DAY) continue; /* cao hơn DAY: bảng người dùng tự mở (bảng so các lượt), khung hình không chạy theo — mở ra đóng vào máy quay sẽ nhảy */
      const gx = s.left + s.width / 2, bg = s.width * 0.1;
      if (!c.matches('.lk-modes, .lk-zm') && (r.right < gx - bg || r.left > gx + bg)) continue; /* tấm chữ nằm hẳn ở góc: khung hình không phải tránh (xem dưới). Cụm nút của sân khấu thì luôn tính: bài nào cũng có, lúc nào cũng hiện */
      const dt = r.top - s.top, db = s.bottom - r.bottom;
      (dt <= db ? tren : duoi).push(dt <= db ? { xa: dt, het: r.bottom - s.top } : { xa: db, het: s.bottom - r.top });
    }
    /* Băng lớn dần: tấm nào bắt đầu trong vòng 24 px kể từ mép băng đang có thì thuộc cùng băng (các tấm xếp chồng, như bảng so nằm trên thẻ phương trình). */
    const day = (ds) => { let v = 0; for (let i = 0; i < ds.length; i++) { const t = ds.filter((c) => c.xa <= v + 24).reduce((m, c) => Math.max(m, c.het), v); if (t === v) break; v = t; } return v; };
    return { t: Math.max(0, day(tren)), b: Math.max(0, day(duoi)) };
  }
  /* Đáy của mọi tấm nổi dán mép dưới phủ qua dải giữa (± 30 % bề rộng), không giới hạn chiều cao (ô So các lượt đang mở), trừ lớp phủ cả sân khấu: chỗ đặt lời nhắc */
  function dayToan(s) {
    let v = 0; const gx = s.left + s.width / 2, bg = s.width * 0.3;
    for (const c of tamNoi(el, 1, [])) {
      const r = c.getBoundingClientRect(); if (!r.width || !r.height || r.height > s.height * 0.6 || c.classList.contains('lk-overlay')) continue;
      if (r.right < gx - bg || r.left > gx + bg || r.top - s.top < s.height * 0.4) continue;
      v = Math.max(v, s.bottom - r.top);
    }
    return v;
  }
  /* 05/12 (E3, FINAL HT): LỜI NHẮC KHÔNG ĐÈ CHIP VÀ MÓN. Khung MIX đặt lời nhắc ở đáy (trên băng tấm đáy); cận cảnh 3D thì đáy ống, chip ống nằm đúng chỗ đó.
     Thử hai chỗ: đáy (mặc định) và đỉnh (ngay dưới băng tấm đỉnh), đo phần đè lên chip (.lk-tag) và hộp món (stage.monRect) của từng chỗ, chọn chỗ đè ít hơn;
     chỗ đang đứng được ưu tiên một khoảng để lời nhắc không nhảy qua lại. Đo lại mỗi 250 ms khi lời nhắc đang hiện (máy quay còn lia). */
  const LN = { cho: 'day|giua' };
  function datLoiNhac() {
    const to = el.querySelector(':scope > .lk-toast:not([hidden])'); if (!to || !el.closest('.ux-mix')) { LN.cho = 'day|giua'; return; }
    if (to.dataset.top0 == null) { to.dataset.top0 = to.style.top || ''; to.dataset.left0 = to.style.left || ''; } /* trang khác (thực tế, nhiệm vụ) có top riêng trong thẻ: chỗ mặc định trả lại đúng giá trị đó */
    const s = el.getBoundingClientRect(), th = to.offsetHeight, tw = to.offsetWidth; if (!s.height || !th || !tw) return;
    const hh = el.clientHeight, ww = el.clientWidth, tb = parseFloat(el.style.getPropertyValue('--toast-b')) || 14, yDay = hh - tb - th, hop = [];
    const them = (q, k) => { if (q.width && q.height) hop.push([q.left - s.left, q.top - s.top, q.right - s.left, q.bottom - s.top, k]); };
    /* tấm nổi (chip câu hỏi, dải lượt, cụm nút, ô So, thẻ phương trình) kể cả tấm ở góc: lời nhắc tuyệt đối không đè (lỗi 1g, review 05/12) */
    for (const c of tamNoi(el, 1, [])) if (TEN_TAM(c)) them(c.getBoundingClientRect(), 1000);
    el.querySelectorAll('.lk-tag').forEach((e) => { if (e.style.display !== 'none' && e.offsetWidth) them(e.getBoundingClientRect(), 3); }); /* chip 3D (DOM) */
    const cv = el.querySelector(':scope > .lk2d-canvas'), M = window.__lab && window.__lab.lesson && window.__lab.lesson.mix, bid = M && (typeof M.bid === 'function' ? M.bid() : M.bid); /* bid là hàm (bài nhiều bàn) hoặc chuỗi (Ammonia), như mix.js (06/12: qa_sa_ban bắt M.bid is not a function) */
    if (cv && cv.offsetWidth && bid) { /* chip 2D vẽ trên canvas: lấy chỗ bộ nhãn đã ghi (điểm ảnh canvas) */
      const k = cv.width / cv.offsetWidth, c0 = cv.getBoundingClientRect(), g = ((window.__kiemChuCanh || {})['ban_' + bid] || {}).nhan || [];
      g.forEach((q) => hop.push([c0.left - s.left + q.x / k, c0.top - s.top + q.y / k, c0.left - s.left + (q.x + q.w) / k, c0.top - s.top + (q.y + q.h) / k, 3]));
    }
    (stage.monRect ? stage.monRect() : []).forEach((m) => hop.push([m.l, m.t, m.r, m.b, 1]));
    /* 6 chỗ thử: hàng đáy (mặc định) và hàng đỉnh (dưới mọi tấm đỉnh chồng bề ngang) × giữa, sát trái, sát phải của phần cảnh không bị bảng che */
    const xL = (last.l || 0) * ww + 12, xR = ww - (last.r || 0) * ww - 12 - tw, xG = (xL + xR) / 2, cho = [];
    [['giua', xG], ['trai', xL], ['phai', xR]].forEach(([n, x]) => {
      if (x < xL - 1 || x > xR + 1) return;
      let yDinh = Math.round(last.t * hh) + 6; hop.forEach((o) => { if (o[4] === 1000 && o[1] < hh * 0.4 && o[0] < x + tw + 4 && o[2] > x - 4) yDinh = Math.max(yDinh, o[3] + 6); });
      cho.push({ k: 'day|' + n, x, y: yDay }); if (yDinh + th < yDay) cho.push({ k: 'dinh|' + n, x, y: yDinh });
    });
    const de = (x, y) => hop.reduce((a, o) => a + o[4] * Math.max(0, Math.min(x + tw + 4, o[2]) - Math.max(x - 4, o[0])) * Math.max(0, Math.min(y + th + 4, o[3]) - Math.max(y - 4, o[1])), 0);
    const nguong = 0.15 * tw * th; /* chống nhảy: chỗ khác phải ít đè hơn hẳn (15 % diện tích lời nhắc) mới đổi; hoà thì ưu tiên chỗ mặc định (đáy giữa) */
    let tot = null; cho.forEach((c, i) => { c.d = de(c.x, c.y) + (c.k === LN.cho ? 0 : nguong) + i * 0.01; if (!tot || c.d < tot.d) tot = c; });
    if (!tot) return; LN.cho = tot.k;
    if (tot.k === 'day|giua') { to.style.top = to.dataset.top0; to.style.bottom = ''; to.style.left = to.dataset.left0; to.style.right = ''; return; }
    if (tot.k.startsWith('dinh')) { to.style.top = tot.y + 'px'; to.style.bottom = 'auto'; } else { to.style.top = to.dataset.top0; to.style.bottom = ''; }
    to.style.left = Math.round(tot.x) + 'px'; to.style.right = 'auto';
  }
  setInterval(datLoiNhac, 250);
  new MutationObserver(() => requestAnimationFrame(datLoiNhac)).observe(el, { subtree: true, attributes: true, attributeFilter: ['hidden'], childList: true });
  let last = { l: 0, r: 0, t: 0, b: 0 }; sync.insets = () => ({ ...last }); // vùng an toàn hiện tại, để cắt ảnh chụp cảnh cho đúng phần không bị thẻ che
  /* sync có thể dời thẻ phương trình sang một vùng bố cục khác. Đợi hết lượt đo
     của ResizeObserver trước khi sửa DOM, kể cả khi nhiều bảng đổi cỡ cùng lúc. */
  let syncPending = false;
  function scheduleSync() {
    if (syncPending) return;
    syncPending = true;
    requestAnimationFrame(() => { syncPending = false; sync(); });
  }
  const ro = new ResizeObserver(scheduleSync); [el, shell.els.card, shell.els.panel].forEach((x) => ro.observe(x));
  const theo = () => { for (const c of el.children) if (!QUA(c)) ro.observe(c); }; // tấm nổi do khung bài thêm vào sau: theo dõi luôn, đổi cỡ thì tính lại băng
  theo(); new MutationObserver(theo).observe(el, { childList: true });
  wide.addEventListener('change', sync); cols.addEventListener('change', sync);
  // Tự kiểm: vùng chừa phải phủ hết băng tấm nổi (không tấm nào đè lên phần cảnh dành cho món và nhãn).
  window.__kiemKhung = () => {
    const s = el.getBoundingClientRect(), g = bangNoi(s), ct = Math.round(last.t * s.height), cb = Math.round(last.b * s.height);
    /* 03/12: lớp phủ đang mở (V1) phải nằm trong vùng chừa; lời nhắc đang hiện (1g) không chạm tấm nổi nào (chip câu hỏi, dải lượt, cụm nút, thẻ phương trình, ô so) */
    const ov = el.querySelector(':scope > .lk-overlay:not([hidden])'), o = ov && ov.getBoundingClientRect(), phu = o && o.width ? { t: Math.round(o.top - s.top), b: Math.round(s.bottom - o.bottom), dat: o.top - s.top >= g.t - 1 && s.bottom - o.bottom >= g.b - 1 } : null;
    const to = el.querySelector(':scope > .lk-toast:not([hidden])'), tr = to && to.getBoundingClientRect(), cham = [];
    if (tr && tr.width) for (const c of tamNoi(el, 1, [])) { const ten = TEN_TAM(c), r = c.getBoundingClientRect(); if (ten && r.width && Math.min(r.right, tr.right) - Math.max(r.left, tr.left) > 1 && Math.min(r.bottom, tr.bottom) - Math.max(r.top, tr.top) > 1) cham.push(ten); }
    return { sanKhau: [Math.round(s.width), Math.round(s.height)], bang: { t: Math.round(g.t), b: Math.round(g.b) }, chua: { t: ct, b: cb }, phu, loiNhac: tr && tr.width ? { cham, dat: !cham.length } : null, dat: ct >= g.t && cb >= g.b && (!phu || phu.dat) && !cham.length };
  };
  // Tự kiểm E12: bộ máy chỉ chừa chỗ cho tấm phủ dải giữa, nên bài không được đặt món cao ở đúng góc có tấm. Đo phần hộp của từng món bị tấm nổi phủ.
  // Sa bàn 2D tự vẽ cả cảnh trong một hộp nên không tách được từng món: những tấm chồng lên cảnh ghi riêng ở "canh", không tính là lỗi, soát bằng ảnh.
  window.__kiemChe = () => {
    const s = el.getBoundingClientRect(), tam = [];
    for (const c of tamNoi(el, 1, [])) {
      const ten = TEN_TAM(c), r = c.getBoundingClientRect(); if (!ten || !r.width || !r.height) continue; /* chỉ đúng năm tấm nổi mà E12 kể: bảng tổng kết bài hay lớp phủ cả sân khấu là màn riêng, không phải tấm nổi */
      if (+getComputedStyle(c).opacity < 0.9) continue; /* tấm của màn trước đang mờ dần đi: chưa phải chỗ che thật */
      tam.push({ ten, l: r.left - s.left, t: r.top - s.top, r: r.right - s.left, b: r.bottom - s.top });
    }
    /* Chỉ tính món nằm trọn trong sân khấu: món đã bị khung hình của màn cắt mất một phần là chủ ý của bài (máy quay đang soi chỗ khác), không phải tấm che */
    const mon = (stage.monRect ? stage.monRect() : []).filter((m) => m.l >= -1 && m.t >= -1 && m.r <= s.width + 1 && m.b <= s.height + 1);
    const loi = [], canh = [], chiTiet = [];
    for (const m of mon) {
      const dt = Math.max(1, (Math.min(m.r, s.width) - Math.max(m.l, 0)) * (Math.min(m.b, s.height) - Math.max(m.t, 0)));
      for (const c of tam) {
        const g = Math.max(0, Math.min(m.r, c.r) - Math.max(m.l, c.l)) * Math.max(0, Math.min(m.b, c.b) - Math.max(m.t, c.t)); if (!g) continue;
        const pc = Math.round((g / dt) * 100), s2 = `"${m.id}" bị ${c.ten} che ${pc} %`;
        if (m.id === 'canh') { if (pc >= 1 && !canh.includes(s2)) canh.push(s2); } else if (pc >= CHE && !loi.includes(s2)) {
          loi.push(s2);
          chiTiet.push(s2 + ' · món ' + [m.l, m.t, m.r, m.b].map(Math.round).join(',') + ' · tấm ' + [c.l, c.t, c.r, c.b].map(Math.round).join(',') + ' · sân khấu ' + Math.round(s.width) + '×' + Math.round(s.height)); /* số đo để soát lại bằng ảnh */
        }
      }
    }
    const p = stage.camera && stage.camera.position; /* chỗ đứng của máy quay: bên đọc so hai lần để biết cảnh đã đứng yên chưa (đang lia thì số đo không tính) */
    return { mon: mon.length, tam: tam.map((c) => c.ten), loi, canh, chiTiet, dat: !loi.length, cam: p ? [p.x, p.y, p.z].map((v) => Math.round(v * 100) / 100).join(',') : '' };
  };
  return sync;
}

// NÚT THU GỌN hai bảng nổi (chủ 20/11: "bên cạnh cần có kiểu nút cuộn vào ở 2 bảng này"). Mỗi bảng một tay nắm ở mép trong; bấm thì bảng thu vào mép,
// cảnh 3D lấy lại chỗ (vùng an toàn tự tính lại vì bảng ẩn không còn bề rộng), bấm lần nữa thì bảng hiện lại. Chỉ có ở màn từ 900 px.
export function tuckHandles(shell, onChange = () => {}) {
  const main = shell.els.stage.parentElement;
  const mk = (side, box, name) => {
    const b = h('button', { class: 'lk-tuck is-' + side, type: 'button', onclick: () => set(!box.classList.contains('is-tucked')) });
    function set(on) {
      box.classList.toggle('is-tucked', on); b.classList.toggle('is-on', on); main.classList.toggle('is-tuck-' + side, on); // lớp trên khung chính: bố cục ba cột thu cột đó thành dải hẹp b.textContent = (side === 'l') === on ? '›' : '‹';
      const t = (on ? 'Mở bảng ' : 'Thu gọn bảng ') + name; b.title = t; b.setAttribute('aria-label', t); b.setAttribute('aria-expanded', String(!on)); onChange();
    }
    set(false); main.append(b); return set;
  };
  return { left: mk('l', shell.els.card, 'Bước này'), right: mk('r', shell.els.panel, 'Bảng điều khiển') };
}

// THANH MỨC ZOOM (chủ 21/11: "thêm cái hiển thị zoom ... các mức độ như bên lap 2"): − · số phần trăm · +. 100% = khung chuẩn của bàn đang xem;
// bấm vào con số thì về khung chuẩn. Cuộn chuột phóng vào đúng chỗ con trỏ; Shift + kéo (hoặc kéo chuột phải, hai ngón) để dời khung.
export function zoomBox(lab, host) {
  const pct = h('button', { class: 'lk-zm-pct', type: 'button', title: 'Về khung chuẩn (100%)', 'aria-label': 'Mức phóng, bấm để về khung chuẩn', onclick: () => lab.zoomReset() }, '100%');
  const box = h('div', { class: 'lk-zm', role: 'group', 'aria-label': 'Phóng to, thu nhỏ' },
    h('button', { type: 'button', 'aria-label': 'Thu nhỏ', title: 'Thu nhỏ', onclick: () => lab.zoomBy(1 / 1.35) }, '−'), pct,
    h('button', { type: 'button', 'aria-label': 'Phóng to', title: 'Phóng to', onclick: () => lab.zoomBy(1.35) }, '+'));
  const hint = h('span', { class: 'lk-zm-hint' }); // kéo chuột lúc này làm gì: đổi theo mức zoom
  // MỘT CỤM ở góc trên phải của phần cảnh không bị bảng che (21/11): dòng nhắc · nút "Về góc chuẩn" · thanh zoom, nằm gọn trong dải đỉnh mà nhãn dụng cụ không lên tới.
  // Nút "Về góc chuẩn" do bài học tạo sẵn trong cảnh (lớp lk-reset): chỉ dời nó vào cụm, bài học vẫn tự bật tắt như cũ. Dưới 900 px cụm không có khung riêng (display: contents), ba món nằm như trước.
  const bar = h('div', { class: 'lk-zmbar' }, hint, box), reset = host.querySelector('.lk-reset');
  if (reset) { reset.title = 'Về khung chuẩn của bàn đang xem'; bar.insertBefore(reset, box); }
  const modes = host.querySelector('.lk-modes'); if (modes) bar.insertBefore(modes, box); // ba nút mode (shell.js dựng, tự đứng góc phải khi không có ô phóng to) dời vào sát bên trái ô phóng to
  host.append(bar);
  const sizeBar = () => { host.style.setProperty('--zmbar-w', bar.offsetWidth + 'px'); host.style.setProperty('--zm-w', box.offsetWidth + 'px'); }; // dòng báo ở đỉnh cảnh chừa đúng bề ngang của cụm
  new ResizeObserver(sizeBar).observe(bar); sizeBar();
  let shown = '', mode = '';
  lab.stage.onFrame(() => {
    const zoom = lab.zoomPct(), t = zoom + '%'; if (t !== shown) { shown = t; pct.textContent = t; }
    const m = lab.dragMode(); if (m !== mode) {
      mode = m; hint.textContent = m === 'doi2d' ? 'Kéo để dời khung · bấm số % để về khung chuẩn' : m === 'phong2d' ? 'Cuộn để phóng to' : m === 'pan' ? 'Kéo để dời khung · Shift + kéo để xoay' : 'Kéo để xoay · cuộn để phóng to'; /* 2D (04/12): phóng to + dời khung, không xoay */
      box.title = hint.textContent;
    }
    if (zoom >= 130) host.classList.add('is-zoomed');
    else if (zoom <= 110) host.classList.remove('is-zoomed');
  });
  host.addEventListener('selectstart', (e) => e.preventDefault()); // kéo xoay cảnh không bôi đen chữ ở hai bảng bên cạnh
  return box;
}

