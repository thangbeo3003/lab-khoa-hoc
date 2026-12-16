// KHUNG MIX (29/11/2026, DEFINE_UX_BAI_HOC.md): năm vùng quanh sân khấu, mặc định cho bài có khai MIX trong giáo án (&ux=cu để xem khung cũ).
//   1 thanh trên · 2 lộ trình trái (phần → màn → chốt phần → tổng kết) · 3 sân khấu · 4 thanh chạy (nút chính kiêm "đi tiếp") · 5 bảng phải 4 tab.
// Lớp này KHÔNG đổi bộ dựng 2D, 3D và không đổi logic bước của bài: nó xếp lại các khối sẵn có của vỏ (shell.els.stage, card, panel) và thêm các khối mới.
// Một màn của lộ trình dùng một hay nhiều bước của bài (MIX.parts[].scenes[].steps); màn dùng nhiều bước thì mỗi bước là một lượt của bài.
import { h } from './shell.js';
import { procList, choiceAttrs, verdictMark } from './labui.js';
import { banGhi, khop, luotXong, manXong, nhanDong, thuocMan } from './luot.js';
import { icon } from '../free/icons.js';
import { ganKiemMau } from '../kiem/do_mau.js';

const lockIcon = () => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '2'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'; return s; };
const ARROW = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 1v8.5M3 6.8L6 9.8l3-3" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// thucTe: trang nhiệm vụ Thực tế của bài (mode=thuc-te) mở trong cùng khung (define: Thực tế là một màn trong phần Vận dụng). Khi đó lesson là nhiệm vụ,
// steps là các phần của nhiệm vụ, meta và MIX là của bài; các màn khác của lộ trình đọc tiến độ đã lưu của bài, bấm vào thì quay về đúng màn đó ở mode 2D hoặc 3D vừa dùng.
export function applyMix(root, shell, lesson, { meta, steps, MIX, thucTe = false }) {
  if (!document.getElementById('mix-css')) document.head.append(h('link', { id: 'mix-css', rel: 'stylesheet', href: './src/shell/mix.css' }));
  root.classList.add('ux-mix');
  ganKiemMau(shell.els.stage, () => lesson && lesson.lab); /* tự kiểm màu và khung của sân khấu: window.__kiemMau() (DEFINE_SA_BAN mục 14, QA E13–E16) */
  const main = root.querySelector('.lk-main'), appMain = root.querySelector('.app-main') || root, els = shell.els, lab = lesson.lab, hook = lesson.mix || {};
  const bidOf = () => (typeof hook.bid === 'function' ? hook.bid() : hook.bid); // bài nhiều bàn (12-38: lò ống và lò cao) trả bàn của bước đang mở
  const D = shell.state.data; D.mix = D.mix || { chot: {}, tk: false }; D.mix.giai = D.mix.giai || {}; D.mix.pin = D.mix.pin || {}; // giai: màn giải thích đã đánh dấu xong; pin: các lượt ghim để so, theo màn
  D.mix.tl ||= {};
  const kb = hook.knob; // biến của thí nghiệm và các lượt đã chạy (bài khai trong móc mix)
  /* KHUNG HẸP THEO SÂN KHẤU (03/12, LOGIC_FINAL_BAN_THI_NGHIEM mục 7): bàn thí nghiệm theo lớp dài ~150–160 cm, cần sân khấu ngang. Dưới 1200 px ba cột chỉ chừa cho sân khấu ~450 px
     (1024 × 768: 2,8 px/cm, cụm dụng cụ 27 % chiều cao, B4/B6 trượt), nên bài có bàn theo lớp coi khung dưới 1200 px là khung hẹp: lộ trình về dải 56 px, mở ra thì nổi trên sân khấu.
     Bài khác giữ mốc 1000 px như cũ. */
  const HEP = hook.sanRong || Object.values(lab?.benches || {}).some((B) => B && B.lop) ? 1200 : 1000;
  const U = { tab: 'guide', left: innerWidth >= HEP, present: false, next: null, sig: '' };
  const parts = MIX.parts;
  // Hai trang (bài và nhiệm vụ Thực tế) lưu riêng; mỗi trang ghi màn nào đã xong vào D.mix.xong và đọc của trang kia (khoá lưu: shell.js, 'lab_khoa_hoc:' + id).
  const TT = thucTe, ttSid = (() => { for (let pi = 0; pi < parts.length; pi++) { const mi = parts[pi].scenes.findIndex((sc) => sc.mode === 'thuc-te'); if (mi >= 0) return pi + '.' + mi; } return null; })();
  const otherKey = 'lab_khoa_hoc:' + meta.id + (TT ? '' : '_thuc_te');
  const otherData = () => { try { return JSON.parse(localStorage.getItem(otherKey) || '{}').data || {}; } catch { return {}; } };
  const other = () => otherData().mix || {};
  const sidOf = (sc) => { const ix = idxOf(sc); return ix ? ix.pi + '.' + ix.mi : ''; };
  const ttDone = () => steps.every((_, i) => lesson.isDone(i)); // trang Thực tế: màn xong khi mọi phần của nhiệm vụ xong

  // ---------- Trạng thái của màn và phần (tính từ các bước của bài) ----------
  const real = (p) => p.scenes.filter((sc) => sc.steps || sc.giai || sc.mode);  // màn tính tiến độ: màn có bước thật, màn giải thích, màn nhiệm vụ Thực tế
  function sceneDone(sc) {
    if (sc.mode) {
      // Trang nhiệm vụ chỉ lưu tiến độ của chính màn này, cả trong hồ sơ dùng vị trí cũ.
      return TT ? ttDone() : Object.values(other().xong || {}).some(Boolean);
    }
    if (sc.luot) {
      const data = TT ? otherData() : D;
      return manXong(data.rows || [], sc, data.mix?.tl?.[sidOf(sc)]);
    }
    if (TT) return !!other().xong?.[sidOf(sc)];
    return sc.giai ? !!D.mix.giai[sc.id] : !!sc.steps && sc.steps.every(i => lesson.isDone(i));
  }
  const KHOA = ['san_pham', 'an_toan', 'ket_luan']; // define 3b.1: bước sau cần thứ này từ bước trước thì khoá tới khi bước trước xong; Trình chiếu bỏ khoá
  const locked = (P, mi) => !U.present && P.kind === 'quytrinh' && mi > 0 && KHOA.includes(P.scenes[mi].can) && P.scenes.slice(0, mi).some(sc => !sceneDone(sc));
  const idxOf = (sc) => { for (let pi = 0; pi < parts.length; pi++) { const mi = parts[pi].scenes.indexOf(sc); if (mi >= 0) return { pi, mi }; } return null; };
  const partDone = (p) => real(p).every(sceneDone);
  const single = (p) => p.scenes.length === 1;                                 // mẫu C: phần một màn, mở thẳng
  const where = () => { if (TT && ttSid) { const [pi, mi] = ttSid.split('.').map(Number); return { pi, mi }; } if (U.sc && parts[U.sc.pi] && parts[U.sc.pi].scenes[U.sc.mi]) return U.sc; const st = shell.state.step; for (let pi = 0; pi < parts.length; pi++) for (let mi = 0; mi < parts[pi].scenes.length; mi++) if ((parts[pi].scenes[mi].steps || []).includes(st)) return { pi, mi }; return { pi: 0, mi: 0 }; };
  shell.currentMixScene = () => { const { pi, mi } = where(); return pi + '.' + mi; };
  hook.bindScene?.(shell.currentMixScene);

  function luotOf(M) {
    if (!M.luot) return [];
    const done = luotXong(kb.rows(), M);
    return M.luot.map((l, k) => ({ ...l, k, label: l.ten, ok: done[k] }));
  }
  const isCur = lu => khop(kb.cur(), lu.dat);
  const ranHere = M => !!kb && !!M.steps && kb.rows().some(r => thuocMan(r, M) && kb.same(r) && r.step === shell.state.step);
  const luotRow = (M, row) => {
    const k = M.luot ? nhanDong(row, M) : null;
    return k == null ? null : { k, label: M.luot[k].ten };
  };

  function enterLuot(M, lu, tay) {
    if (lu.step !== shell.state.step) shell.go(lu.step);
    // Chọn thẻ chỉ chỉnh biến khảo sát. Các biến đối chứng đã được đặt khi vào bước.
    if (M.bien) kb.set(M.bien, lu.dat[M.bien]);
    if (tay) {
      for (const key of Object.keys(lu.dat)) {
        if (key in M.giu || key === M.bien || (key === 'rec' && !lu.dat.loop)) continue;
        if (kb.get(key) !== lu.dat[key]) kb.set(key, lu.dat[key]);
      }
    }
    plan();
  }
  function openScene(sc) {
    { const ix = idxOf(sc); if (ix && partLocked(parts[ix.pi])) { U.lockMsg = { pi: ix.pi, part: true, text: `Phần ${ix.pi + 1} mở khi làm xong các phần trước nó.` }; U.left = true; draw(); return; } } /* 05/12 (E7) */
    { const ix = idxOf(sc); /* kiểm khoá trước khi thu lộ trình: khung hẹp vẫn thấy lời báo */ if (ix && locked(parts[ix.pi], ix.mi)) { U.lockMsg = { pi: ix.pi, text: ((k) => `Làm xong B${k + 1} · ${parts[ix.pi].scenes[k].n} trước: ${k === ix.mi - 1 ? 'bước này dùng kết luận của bước đó' : 'các bước sau dùng kết luận của nó'}.`)(parts[ix.pi].scenes.findIndex((s, k) => k < ix.mi && !sceneDone(s))) }; draw(); return; } }
    if (innerWidth < HEP) U.left = false; // khung hẹp: lộ trình mở ra thì nổi trên sân khấu, chọn xong màn là thu lại
    if (TT && !sc.mode) { const u = new URL(location.href); u.searchParams.set('mode', other().mode || '3d'); u.searchParams.set('man', sidOf(sc)); u.searchParams.delete('buoc'); location.href = u.toString(); return; } // từ trang Thực tế về đúng màn của bài
    if (sc.mode) { if (TT) { draw(); return; } const u = new URL(location.href); D.mix.mode = u.searchParams.get('mode') === '2d' ? '2d' : '3d'; shell.save(); u.searchParams.set('mode', sc.mode); u.searchParams.delete('buoc'); u.searchParams.delete('man'); location.href = u.toString(); return; } // nhiệm vụ Thực tế: mở mode của nó, nhớ mode đang dùng để quay về
    hideSum();
    U.lockMsg = null;
    if (sc.giai) { U.tab = 'guide'; U.sc = idxOf(sc); const G = sc.giai; if (G.buoc != null && shell.state.step !== G.buoc) shell.go(G.buoc); if (G.buoc != null && hook.replay) hook.replay(G.buoc); /* 03/12 (lỗi G1): màn giải thích đọc lại kết quả thì bàn hiện lượt đã chạy (bình, xi-lanh, đồng hồ, đồ thị), không đặt lại bàn trống */ if (G.hinh === 'lens' && hook.lens) setTimeout(() => hook.lens(), 400); draw(); return; } // màn giải thích không gắn với bước nào của bài
    U.sc = null; const ls = luotOf(sc);
    if (ls.length) enterLuot(sc, ls.find((l) => !l.ok) || ls[0]); else { const i = sc.steps.find((k) => !lesson.isDone(k)), go = i == null ? sc.steps[0] : i; if (go !== shell.state.step) shell.go(go); }
    draw();
  }

  // ---------- Tự kiểm lộ trình theo define 3b.5: thí nghiệm không nằm trong phần Giải thích; màn giải thích không nằm trong phần thí nghiệm ----------
  const LOI = [];
  parts.forEach((P, pi) => P.scenes.forEach((sc) => {
    if (/^Giải thích/.test(P.name) && !sc.giai) LOI.push(`Phần ${pi + 1} "${P.name}": màn "${sc.n}" là thí nghiệm, phải chuyển sang Thiết lập, Tiến hành hoặc Vận dụng.`);
    if (/^(Thiết lập|Tiến hành)/.test(P.name) && sc.giai) LOI.push(`Phần ${pi + 1} "${P.name}": màn "${sc.n}" là màn giải thích, phải chuyển sang phần Giải thích.`);
    if (sc.giai && !sc.id) LOI.push(`Màn giải thích "${sc.n}" thiếu id.`);
    if (P.kind === 'quytrinh' && P.scenes.indexOf(sc) > 0 && !sc.can) LOI.push(`Phần ${pi + 1} "${P.name}": bước "${sc.n}" của chuỗi chưa khai can (bước này cần gì từ bước trước, define 3b.1).`);
    if (!sc.giai && !sc.steps && !sc.mode) LOI.push(`Màn "${sc.n}" không khai bước, không khai lời giải thích.`);
  }));
  if (LOI.length) console.error('[Lộ trình sai luật · DEFINE_UX_BAI_HOC.md mục 3b.5]\n' + LOI.join('\n'));

  // ---------- Vùng 1 · thanh trên ----------
  const tgl = h('button', { class: 'mx-btn mx-tgl', type: 'button', onclick: () => { U.left = !U.left; draw(); } });
  const presentBtn = h('button', { class: 'mx-btn', type: 'button', title: 'Chỉ còn sân khấu và thanh chạy, để chiếu cho cả lớp (phím P)', onclick: () => togglePresent() }, 'Trình chiếu', h('kbd', { text: 'P' }));
  const top = h('header', { class: 'mx-top' },
    meta.book && h('a', { class: 'mx-btn', href: `./bai_hoc.html?khoi=${(/CHEM(\d+)-/.exec(meta.book.code) || [])[1] || ''}` }, '← Chọn bài khác'),
    tgl, meta.book && h('span', { class: 'mx-code', text: meta.book.code }),
    h('h1', { class: 'mx-title', text: meta.title, title: meta.title }),
    h('span', { class: 'mx-space' }), els.actions, presentBtn);
  appMain.insertBefore(top, appMain.firstChild);

  // ---------- Vùng 2 · lộ trình ----------
  const outItems = h('div', { class: 'mx-out-items' }), rail = h('div', { class: 'mx-rail' });
  const outBody = h('div', { class: 'mx-out-body' }, outItems, hook.outlineExtra?.());
  const out = h('aside', { class: 'mx-out', 'aria-label': 'Lộ trình bài học' },
    h('div', { class: 'mx-out-head' }, h('span', { text: 'Lộ trình bài học' }), h('button', { class: 'mx-mini', type: 'button', 'aria-label': 'Thu gọn lộ trình', onclick: () => { U.left = false; draw(); } }, 'Thu ‹')),
    outBody, rail);

  // ---------- Vùng 4 · thanh chạy ----------
  const runBtn = h('button', { class: 'mx-run-main', type: 'button', onclick: () => { if (U.next && U.next.act && !U.next.disabled) U.next.act(); } });
  const resetBtn = h('button', { class: 'mx-icon', type: 'button', title: 'Đặt lại màn này', 'aria-label': 'Đặt lại màn này', onclick: () => { const c = where(), M = parts[c.pi].scenes[c.mi]; if (M.giai) { delete D.mix.giai[M.id]; shell.save(); draw(); } else if (hook.reset) hook.reset(shell.state.step); } }, icon('rotate-ccw'));
  const runHint = h('span', { class: 'mx-run-hint' }), pill = h('span', { class: 'mx-pill', role:'status', 'aria-atomic':'true' });
  /* 05/12 (FINAL CH1, E1): việc kế tiếp là việc CHỌN thì các nút lựa chọn hiện ngay trên thanh chạy, ở mọi chế độ kể cả Trình chiếu (bảng phải bị giấu) */
  const runOpts = h('div', { class: 'lk-seg mx-run-opts', role: 'radiogroup', hidden: true });
  const run = h('div', { class: 'mx-run', role: 'group', 'aria-label': 'Thanh chạy' }, runBtn, runOpts, resetBtn, runHint, h('span', { class: 'mx-space' }), pill);

  // ---------- Vùng 5 · bảng phải: dải tab + hai ngăn mới (Số liệu, Đồ thị); thẻ "Bước này" là tab Hướng dẫn, "Bảng điều khiển" là tab Tham số ----------
  const TABS = [['guide', 'Hướng dẫn'], ['param', 'Tham số'], (hook.cols || hook.observations) && ['data', 'Số liệu'], (hook.chart || hook.observations) && ['chart', 'Đồ thị']].filter(Boolean); // tab chỉ có khi bài có nội dung thật cho nó
  const tabs = h('div', { class: 'mx-tabs', role: 'tablist', 'aria-label': 'Bảng phải' }, TABS.map(([k, t]) => h('button', { type: 'button', role: 'tab', 'data-k': k, onclick: () => setTab(k) }, t)));
  const paneData = h('section', { class: 'mx-pane mx-pane-data' }), paneChart = h('section', { class: 'mx-pane mx-pane-chart' }), paneGiai = h('section', { class: 'mx-pane mx-pane-giai' });
  const bigBox = h('div', { class: 'mx-big', hidden: true }); // đồ thị lớn trên sân khấu cho màn giải thích "Đọc đồ thị"
  function setTab(k) { U.tab = k; if (k === 'chart' && hook.chart && !paneChart.firstChild) hook.chart(paneChart); draw(); }

  // ---------- Trên sân khấu: chip ngữ cảnh, dải lượt của bài, ô chốt phần và tổng kết ----------
  const chip = h('div', { class: 'mx-chip' }), luot = h('div', { class: 'mx-luot', role: 'group', 'aria-label': 'Các lượt của bài' }), soBox = h('div', { class: 'mx-so', hidden: true, role: 'region', 'aria-label': 'So các lượt' });
  const sumBox = h('div', { class: 'mx-sum', hidden: true, role: 'dialog', 'aria-label': 'Kết luận' });
  function showSum(title, text, q) { sumBox.replaceChildren(...[h('small', { text: title }), q && h('p', { class: 'mx-sum-q', text: q }), h('p', { text }), h('button', { class: 'mx-btn', type: 'button', onclick: () => { hideSum(); draw(); } }, 'Đóng')].filter(Boolean)); sumBox.hidden = false; }
  function hideSum() { sumBox.hidden = true; }

  main.append(out, run, tabs, paneData, paneChart, paneGiai);
  els.stage.append(chip, luot, soBox, bigBox, sumBox);

  // ---------- Đi tiếp một chạm: nút chính đổi theo trạng thái của màn (define mục 4) ----------
  function nextOf(pi, mi) {
    const P = parts[pi], M = P.scenes[mi], st = shell.state.step;
    if (TT && M.mode && !ttDone()) { // trang Thực tế: nút chính đi theo các phần của nhiệm vụ; việc của từng phần làm ở thẻ Hướng dẫn và bảng Tham số
      if (!lesson.isDone(st)) { const k = steps[st].bench ? 'param' : 'guide'; return { label: k === 'param' ? 'Mở bảng Tham số' : 'Mở thẻ Hướng dẫn', hint: `${steps[st].short}: ${steps[st].todo || ''}`, act: () => { setTab(k); (k === 'param' ? els.panel : els.card).scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } }; }
      const k = steps.findIndex((_, i) => i > st && !lesson.isDone(i)), to = k < 0 ? steps.findIndex((_, i) => !lesson.isDone(i)) : k;
      return { next: true, label: 'Tiếp: ' + steps[to].short, act: () => shell.go(to) };
    }
    if (M.giai && !D.mix.giai[M.id]) return { label: 'Đã hiểu, đánh dấu xong', act: () => { D.mix.giai[M.id] = true; shell.save(); draw(); } }; // màn giải thích: không có thí nghiệm, người học tự đánh dấu
    const ls = M.giai || M.mode ? [] : luotOf(M), ran = ranHere(M);
    if (M.hoi && ls.every(l => l.ok) && !sceneDone(M)) return {
      label: 'Trả lời câu hỏi kết luận',
      act: () => { U.present = false; shell.setBoKhoa?.(false); setTab('guide'); els.card.querySelector('.mx-hoi')?.scrollIntoView({ block: 'nearest' }); },
    };
    const chuaChay = !M.giai && !!M.luot && !!kb && !ran; // cài đặt đang đặt chưa có lượt nào trong màn: cho chạy, kể cả khi màn đã xong (lượt tự chọn)
    if (!M.giai && !M.mode && (!lesson.isDone(st) || ls.some((l) => !l.ok) || chuaChay)) {
      const action = hook.nextAction?.(st);
      if (action) return action;
      const pr = lab.proc(bidOf());
      if (pr.busy || (pr.run && !pr.run.done)) return { label: 'Đang chạy…', disabled: true };
      // giá trị đang đặt đã chạy rồi mà bài còn một lượt ở giá trị khác: dẫn sang lượt đó, không để chạy lại mãi một giá trị
      const con = ls.find((l) => !l.ok); if (con && con.dat && kb && ran && (!isCur(con) || con.step !== st)) return { next: true, label: 'Tiếp: lượt ' + con.label, act: () => enterLuot(M, con, true) };
      // việc kế tiếp; không có việc nào đang được gợi ý thì lấy việc còn làm được (thường là chạy thêm một lượt)
      const nx = pr.steps.find((s) => s.next && s.can) || pr.steps.filter((s) => s.can).pop(); // không có việc đến hạn thì là việc cuối danh sách (chạy). Không gợi ý bừa các công tắc tuỳ chọn như rút Fe
      if (nx && nx.options) { const bid = bidOf(); return { label: nx.label, opts: { bid, s: nx }, hint: '', act: () => { if (!U.present) setTab('guide'); } }; }
      if (nx && nx.range) { const bid = bidOf(); return { label: nx.label.replace(/: tự chọn.*$/, ''), rng: { bid, s: nx }, hint: '', act: () => lab.act(bid, nx.id) }; } /* việc tự chọn lượng: chỉnh mức ngay trên thanh chạy (−, +), nút chính làm ở mức đang đặt; làm được ở mọi chế độ kể cả Trình chiếu (CH7, 05/12) */
      if (nx) return { label: nx.label + (nx.id === 'run' && M.bien && kb ? ` ở ${kb.get(M.bien)} ${M.unit}` : nx.id === 'run' && M.luot && kb ? ' · lượt ' + ((ls.find(isCur) || {}).label || 'tự chọn') : ''), act: () => lab.act(bidOf(), nx.id) };
      return { label: pr.steps.length ? 'Làm tiếp trên sân khấu' : 'Xem trên sân khấu', hint: steps[st].goal || '', disabled: true };
    }
    const nl = ls.find((l) => !l.ok);
    if (nl) return { next: true, label: 'Tiếp: lượt ' + nl.label, act: () => enterLuot(M, nl, true) };
    const cand = P.kind === 'quytrinh' ? P.scenes.slice(mi + 1).find((sc) => (sc.steps || sc.giai || sc.mode) && !sceneDone(sc)) : P.scenes.find((sc) => (sc.steps || sc.giai || sc.mode) && !sceneDone(sc) && sc !== M);
    if (cand) return { next: true, label: 'Tiếp: ' + cand.n, act: () => openScene(cand) };
    if (real(P).length > 1 && !D.mix.chot[pi]) return { next: true, label: 'Xem chốt phần', act: () => { D.mix.chot[pi] = true; shell.save(); showSum(`Chốt phần ${pi + 1} · ${P.name}`, P.sum); draw(); } };
    if (pi + 1 < parts.length) return { next: true, label: `Sang phần ${pi + 2}: ${parts[pi + 1].name}`, act: () => openScene(parts[pi + 1].scenes[0]) };
    return { next: true, label: 'Tổng kết bài', act: () => { D.mix.tk = true; shell.save(); showSum('Tổng kết bài', MIX.tongKet, meta.mainQuestion); draw(); } };
  }

  // ---------- Vẽ lộ trình ----------
  /* 05/12 (E7): phần mà mọi bước của nó chưa vào được (canEnter của bài, theo D.done) thì ghi Khoá + ổ khoá, không ghi "Mở"; Trình chiếu bỏ khoá */
  function partLocked(P) { if (U.present || !lesson.canEnter) return false; const st = P.scenes.flatMap((sc) => sc.steps || (sc.giai && sc.giai.buoc != null ? [sc.giai.buoc] : [])); return st.length > 0 && st.every((i) => !lesson.canEnter(i)); }
  function partBox(P, pi, cur) {
    const active = pi === cur.pi, full = partDone(P), n = real(P).filter(sceneDone).length, one = single(P), khoa = !full && partLocked(P);
    const badge = khoa ? h('span', { class: 'mx-cnt is-lock', title: 'Làm xong phần trước' }, lockIcon(), 'Khoá') : one ? h('span', { class: 'mx-cnt', text: full ? 'Xong' : 'Mở' }) : h('span', { class: 'mx-cnt is-num', text: `${n}/${real(P).length}` });
    const head = h('button', { class: 'mx-part-btn', type: 'button', 'aria-expanded': one ? null : String(active), onclick: () => openScene(P.scenes[0]) },
      h('span', { class: 'mx-num' }, full ? icon('check') : String(pi + 1)),
      h('span', { class: 'mx-meta' }, h('span', { class: 'mx-name', text: P.name }), h('span', { class: 'mx-sub', text: one && full && P.scenes[0].kq ? P.scenes[0].kq : P.sub })), badge);
    const box = h('div', { class: 'mx-part' + (active ? ' is-on' : '') + (full ? ' is-full' : '') + (khoa ? ' is-lock' : '') }, head);
    if (!active || one) { if (U.lockMsg && U.lockMsg.pi === pi && U.lockMsg.part) box.append(h('p', { class: 'mx-lockmsg', role: 'status', text: U.lockMsg.text })); return box; }
    const chain = P.kind === 'quytrinh', list = h('div', { class: chain ? 'mx-chain' : 'mx-grid' });
    P.scenes.forEach((sc, mi) => {
      const ok = sceneDone(sc), on = mi === cur.mi;
      if (chain && mi) list.append(h('div', { class: 'mx-arrow' + (sceneDone(P.scenes[mi - 1]) ? ' is-done' : ''), html: ARROW }));
      const sub = ok ? sc.kq || 'đã xong' : TT && sc.mode ? `${steps.filter((_, i) => lesson.isDone(i)).length}/${steps.length} phần · ${steps[shell.state.step].short}` : sc.sub || (sc.luot ? sc.luot.map(l => l.ten).join(' · ') : '');
      const lk = locked(P, mi);
      list.append(h('button', { class: 'mx-scene' + (on ? ' is-on' : '') + (ok ? ' is-done' : '') + (lk ? ' is-lock' : ''), type: 'button', 'aria-current': on ? 'true' : null, 'aria-disabled': lk ? 'true' : null, title: lk ? 'Làm xong bước trước' : null, onclick: () => openScene(sc) },
        chain && h('span', { class: 'mx-tag' }, ok ? icon('check') : lk ? lockIcon() : 'B' + (mi + 1)),
        h('span', { class: 'mx-scene-t' }, h('b', { text: sc.n }), sub && h('small', { text: sub })),
        !chain && ok && h('span', { class: 'mx-chk' }, icon('check')), sc.mode && h('span', { class: 'mx-ext' }, icon('arrow-right'))));
    });
    box.append(h('div', { class: 'mx-scenes' }, list, U.lockMsg && U.lockMsg.pi === pi && h('p', { class: 'mx-lockmsg', role: 'status', text: U.lockMsg.text }), real(P).length > 1 && (full
      ? h('button', { class: 'mx-chot is-on', type: 'button', onclick: () => { D.mix.chot[pi] = true; shell.save(); showSum(`Chốt phần ${pi + 1} · ${P.name}`, P.sum); } }, h('b', { text: 'Chốt phần: ' }), P.sum)
      : h('div', { class: 'mx-chot' }, lockIcon(), h('span', {}, h('b', { text: 'Chốt phần: ' }), `mở khi xong ${real(P).length}/${real(P).length} màn`)))));
    return box;
  }
  function drawOutline(cur) {
    const all = parts.every(partDone);
    outItems.replaceChildren(...(LOI.length ? [h('div', { class: 'mx-loi', role: 'alert' }, h('b', { text: 'Lộ trình sai luật xếp màn' }), ...LOI.map((t) => h('span', { text: t })))] : []), ...parts.map((P, pi) => partBox(P, pi, cur)), all
      ? h('button', { class: 'mx-tk is-on', type: 'button', onclick: () => { D.mix.tk = true; shell.save(); showSum('Tổng kết bài', MIX.tongKet, meta.mainQuestion); } }, h('b', { text: 'Tổng kết bài' }), h('small', { text: 'Trả lời câu hỏi chính' }))
      : h('div', { class: 'mx-tk' }, lockIcon(), h('span', {}, h('b', { text: 'Tổng kết bài' }), h('small', { text: 'mở khi xong các phần' }))));
    rail.replaceChildren(h('button', { class: 'mx-rail-open', type: 'button', 'aria-label': 'Mở lộ trình bài học', onclick: () => { U.left = true; draw(); } }, icon('chevron-right')),
      ...parts.map((P, pi) => h('button', { class: 'mx-rail-btn' + (pi === cur.pi ? ' is-on' : '') + (partDone(P) ? ' is-full' : ''), type: 'button', title: `${pi + 1}. ${P.name}`, 'aria-label': `Phần ${pi + 1}: ${P.name}`, onclick: () => openScene(P.scenes[0]) }, partDone(P) ? icon('check') : String(pi + 1))));
  }

  // ---------- Thẻ "Bước này" thành tab Hướng dẫn: thêm câu hỏi chính ở trên và danh sách việc ngay dưới câu hỏi của màn ----------
  function dressCard(st) {
    const card = els.card; card.querySelectorAll('.mx-mainq, .mx-viec, .mx-tu, .mx-hoi').forEach((n) => n.remove());
    if (meta.mainQuestion && !hook.taskGoal?.(st)) card.prepend(h('div', { class: 'mx-mainq' }, h('b', { text: 'Câu hỏi chính: ' }), meta.mainQuestion));
    const pr = bidOf() ? lab.proc(bidOf()) : { steps: [] }; // trang Thực tế: danh sách việc nằm sẵn trong thẻ của nhiệm vụ
    if (pr.steps.length) {
      const n = pr.steps.filter((s) => s.done).length, blk = h('div', { class: 'mx-viec' }, h('div', { class: 'mx-sec' }, h('span', { text: hook.taskGoal?.(st) ? 'Các bước thực hiện' : 'Việc của màn này' }), h('span', { class: 'mx-mono', text: `${n}/${pr.steps.length}` })), ...procList(lab, bidOf()).filter(Boolean));
      const before = card.querySelector('.lk-concl') || card.querySelector('.hg-more') || card.querySelector('.lk-cardfoot');
      if (before) card.insertBefore(blk, before); else card.append(blk);
    }
    const cur = where(), M = parts[cur.pi].scenes[cur.mi];
    if (M.hoi) {
      const sid = sidOf(M), ready = luotXong(kb.rows(), M).every(Boolean);
      const answers = D.mix.tl[sid] || {};
      const box = h('section', { class: 'mx-hoi' }, h('h3', { text: 'Trả lời' }));
      if (!ready) box.append(h('p', { text: 'Chạy đủ ' + M.luot.length + ' lượt của bài để trả lời' }));
      for (const q of M.hoi) {
        const group = h('fieldset', { disabled: ready ? null : true }, h('legend', { text: q.q }));
        for (const [i, c] of q.chon.entries()) {
          const selected = answers[q.id] === c.k;
          group.append(h('label', {}, h('input', { type: 'radio', name: sid + '-' + q.id, checked: selected || null,
            onchange: () => { (D.mix.tl[sid] ||= {})[q.id] = c.k; shell.save(); shell.refresh(); draw(); } }),
            String.fromCharCode(65 + i) + '. ' + c.text));
          if (ready && selected && !c.dung) group.append(h('p', { class: 'mx-lydo', role: 'status', text: c.vi_sao }));
        }
        box.append(group);
      }
      const at = card.querySelector('.mx-viec');
      if (at) at.after(box); else card.append(box);
    }
    // Từ cần biết (define 6d): giải nghĩa thuật ngữ và đại lượng của bài. Nằm dưới danh sách việc và đóng sẵn, để danh sách việc luôn thấy trọn; dòng tóm tắt liệt kê các từ.
    if (MIX.tu && MIX.tu.length) {
      const tu = h('details', { class: 'mx-tu' }, h('summary', {}, h('b', { text: 'Từ cần biết' }), h('span', { text: MIX.tu.map((w) => w[0].replace(/ \(.*\)$/, '')).join(' · ') })), h('dl', {}, MIX.tu.map(([a2, b2]) => [h('dt', { text: a2 }), h('dd', { text: b2 })])));
      tu.open = !!U.tuOpen; tu.addEventListener('toggle', () => { U.tuOpen = tu.open; });
      const at = !TT && (card.querySelector('.hg-more') || card.querySelector('.lk-cardfoot')); if (at) card.insertBefore(tu, at); else card.append(tu); // trang Thực tế: chân thẻ của nhiệm vụ chứa cả các ý để chọn, nên đặt cuối thẻ
    }
    void st;
  }

  // ---------- Vẽ lại toàn bộ lớp MIX (gọi khi thẻ hoặc danh sách việc của bài đổi) ----------
  const mo = new MutationObserver(() => plan()); let moProc = null, pend = 0;
  const plan = () => { if (pend) return; pend = setTimeout(() => { pend = 0; draw(); }, 20); };
  function watch() {
    mo.observe(els.card, { childList: true }); mo.observe(els.panel, { childList: true });
    const pc = els.panel.querySelector('.hg-compact'); if (pc && pc !== moProc) { moProc = pc; } if (moProc && moProc.isConnected) mo.observe(moProc, { childList: true });
  }
  function draw() {
    mo.disconnect();
    { const xong = {}; parts.forEach((P, pi) => P.scenes.forEach((sc, mi) => { if (TT ? sc.mode : !sc.mode && (sc.steps || sc.giai)) xong[pi + '.' + mi] = sceneDone(sc); }));
      if (JSON.stringify(xong) !== JSON.stringify(D.mix.xong || {})) { D.mix.xong = xong; shell.save(); } } // trang kia đọc tiến độ này
    const hep = innerWidth < HEP; if (hep !== U.hep) { U.hep = hep; if (hep) U.left = false; } root.classList.toggle('mx-hep', hep && innerWidth >= 1000); /* mx-hep: khung 1000–1199 của bài bàn theo lớp, lộ trình mở thì nổi (mix.css) */ // vừa sang khung hẹp: lộ trình về dải 56 px
    const cur = where(), P = parts[cur.pi], M = P.scenes[cur.mi], st = shell.state.step, G = M.giai || null, done = G ? !!D.mix.giai[M.id] : lesson.isDone(st);
    root.classList.toggle('mx-tt', TT);
    root.dataset.mxtab = G && U.tab === 'guide' ? 'giai' : U.tab; /* màn giải thích: tab Hướng dẫn hiện lời giải thích thay cho thẻ bước */
   root.classList.toggle('mx-left-off', !U.left); root.classList.toggle('mx-present', U.present);
    tgl.replaceChildren(icon('menu'), `Phần ${cur.pi + 1}/${parts.length}`); tgl.setAttribute('aria-pressed', String(U.left)); presentBtn.setAttribute('aria-pressed', String(U.present));
    drawOutline(cur);
    // chip: câu hỏi của màn chỉ hiện ở đây khi nó không còn nhìn thấy ở tab Hướng dẫn (define mục 5)
    const askHere = U.present || U.tab !== 'guide';
    chip.replaceChildren(...[h('span', {}, h('b', { text: `Phần ${cur.pi + 1}: ${P.name}` }), ' · ', h('em', { text: M.n })), askHere && h('span', { class: 'mx-chip-q', text: G ? G.q : steps[st].q })].filter(Boolean));
    drawGiai(M, G, done);
    // dải lượt của bài: màn dùng nhiều bước
    if (G) luot.hidden = true; else drawLuot(M, st);
    drawSo(cur, M);
    tabs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.k === U.tab)));
    if (U.tab === 'data' && hook.cols) drawData(cur);
    hook.observations?.(U.tab, U.tab === 'data' ? paneData : U.tab === 'chart' ? paneChart : null);
    dressCard(st);
    drawRun(cur);
    watch();
  }
  // Dải lượt (define 6b): lượt của bài (bắt buộc, có dấu ✓ khi xong) · lượt tự chọn đã chạy (viền đứt) · ô nhập để thử giá trị bất kỳ của biến khảo sát.
  // Bấm một lượt: đặt biến về giá trị đó, sân khấu hiện lại kết quả của lượt đó. Nhập số rồi "Thử": đặt biến, sau đó bấm nút chính để chạy thành một lượt mới.
  function drawLuot(M, st) {
    const hasVar = !!(M.bien && kb), ls = luotOf(M);
    luot.hidden = !(hasVar || ls.length); if (luot.hidden) return;
    if (luot.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') return; // đang gõ số thì không vẽ lại
    const curV = hasVar ? kb.get(M.bien) : null, kids = []; U.kv = kb ? JSON.stringify(kb.cur()) : '';
    ls.forEach((lu) => { const on = lu.dat && kb ? isCur(lu) && lu.step === st : lu.step === st;
      kids.push(h('button', { type: 'button', class: (on ? 'is-on' : '') + (lu.ok ? ' is-done' : ''), 'aria-pressed': String(on), title: 'Lượt của bài', onclick: () => enterLuot(M, lu, true) }, lu.ok && icon('check'), lu.label)); });
    if (hasVar) {
      const seen = [...new Set(kb.rows().filter(r => thuocMan(r, M) && nhanDong(r, M) === null).map(r => r[M.bien]))].slice(-4);
      seen.forEach((v) => kids.push(h('button', { type: 'button', class: 'is-tu' + (curV === v ? ' is-on' : ''), 'aria-pressed': String(curV === v), title: 'Lượt tự chọn đã chạy', onclick: () => { kb.set(M.bien, v); plan(); } }, `${v} ${M.unit}`)));
      const [mn, mx, stp] = kb.range(M.bien), inp = h('input', { type: 'number', min: mn, max: mx, step: stp, value: curV, 'aria-label': `Giá trị muốn thử, từ ${mn} đến ${mx} ${M.unit}` });
      const go = () => { const v = Number(inp.value); if (!Number.isFinite(v)) return; kb.set(M.bien, v); inp.blur(); plan(); };
      inp.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') go(); });
      kids.push(h('span', { class: 'mx-thu', title: `Thử giá trị khác, từ ${mn} đến ${mx} ${M.unit}` }, inp, h('em', { text: M.unit }), h('button', { type: 'button', onclick: go }, 'Thử')));
    }
    luot.replaceChildren(...kids);
  }
  // ---------- Số liệu (define 6b luật 6, mục 7): mỗi thí nghiệm một bảng; lượt của bài và lượt tự chọn đánh dấu khác nhau; ghim được hai lượt để so ----------
  const C = hook.cols || {};
  function runsOf(sc) {
    return kb.rows().filter(row => thuocMan(row, sc)).map(r => ({ r, key: String(r.id) }));
  }
  function pinsOf(sc, sid) {
    const runs = runsOf(sc), mine = (D.mix.pin[sid] || []).map(k => runs.find(x => x.key === k)).filter(Boolean);
    if (mine.length) return { list: mine.slice(-2), own: true };
    const records = sc.luot
      ? sc.luot.flatMap((l, k) => banGhi(kb.rows(), sc, k) || [])
      : hook.compareRows?.(runs.map(({ r }) => r)) || [];
    return { list: records.slice(-2).map(r => runs.find(x => x.r === r)).filter(Boolean), own: false };
  }
  function togglePin(sc, sid, key) {
    const cur0 = pinsOf(sc, sid), now = cur0.own ? cur0.list.map((x) => x.key) : [];
    const next = now.includes(key) ? now.filter((k) => k !== key) : [...now, key].slice(-2); // ghim lượt thứ ba thì lượt ghim cũ nhất rời ra
    if (next.length) D.mix.pin[sid] = next; else delete D.mix.pin[sid];
    shell.save(); draw();
  }
  const tagOf = (sc, r) => { const lu = luotRow(sc, r); return lu ? h('i', { class: 'sb-bai', title: 'Lượt của bài: ' + lu.label, text: 'bài' }) : sc.luot ? h('i', { class: 'sb-tu', title: 'Lượt tự chọn, không tính vào màn', text: 'tự chọn' }) : null; };
  function drawData(cur) {
    const boxes = [];
    parts.forEach((P, pi) => P.scenes.forEach((sc, mi) => {
      if (!sc.steps || !sc.cot) return;
      const sid = pi + '.' + mi, runs = runsOf(sc), pins = pinsOf(sc, sid), pk = pins.list.map((x) => x.key), on = cur && cur.pi === pi && cur.mi === mi;
      boxes.push(h('section', { class: 'sb-box' + (on ? ' is-on' : '') }, h('h3', {}, sc.n, h('span', { text: runs.length ? `${runs.length} lượt` : 'chưa chạy' })),
        runs.length ? h('table', { class: 'sb-runs' }, h('thead', {}, h('tr', {}, sc.cot.map((c) => h('th', { text: C[c][0] })), h('th', { class: 'sb-pin-h', title: 'Ghim để so trên sân khấu', text: 'So' }))),
          h('tbody', {}, runs.map(({ r, key }) => { const pinned = pk.includes(key);
            return h('tr', { class: (hook.hit && hook.hit(r, sc) ? 'is-hit' : '') + (pinned ? ' is-pin' : '') }, sc.cot.map((c, k) => h('td', {}, C[c][1](r), k === 0 && tagOf(sc, r))),
              h('td', { class: 'sb-pin-c' }, h('button', { type: 'button', class: 'sb-pin' + (pinned ? ' is-on' : ''), 'aria-pressed': String(pinned), title: pinned ? (pins.own ? 'Bỏ ghim' : 'Đang so trên sân khấu (mặc định). Bấm để ghim lượt khác') : 'Ghim để so trên sân khấu', 'aria-label': (pinned ? 'Bỏ ghim lượt ' : 'Ghim lượt ') + C[sc.cot[0]][1](r), onclick: () => togglePin(sc, sid, key) }, icon('pin')))); })))
          : h('p', { class: 'sb-note', text: 'Màn này chưa có lượt nào.' })));
    }));
    paneData.replaceChildren(h('p', { class: 'sb-note', text: 'Mỗi thí nghiệm một bảng. Mỗi lần chạy có một dòng riêng. Ghim hai lượt để so cạnh nhau trên sân khấu.' }), ...boxes);
    const now = paneData.querySelector('.sb-box.is-on'), at = String(cur && cur.pi + '.' + cur.mi); if (now && paneData.dataset.at !== at) { paneData.dataset.at = at; now.scrollIntoView({ block: 'nearest' }); }
  }
  // Ô so trên sân khấu (define mục 5: cặp phải thấy được cả hai cùng lúc): hai lượt ghim đứng cạnh nhau, lượt đang hiện trên máy được tô; lượt của bài chưa chạy ghi "chưa chạy".
  function drawSo(cur, M) {
    if (M.giai || !M.steps || !M.cot || !kb || !hook.cols) { soBox.hidden = true; return; }
    const sid = cur.pi + '.' + cur.mi, pins = pinsOf(M, sid), ls = luotOf(M), list = pins.list.map((x) => ({ x, lu: luotRow(M, x.r) }));
    if (!pins.own) ls.forEach((l) => { if (list.length < 2 && !list.some((o) => o.lu && o.lu.k === l.k)) list.push({ x: null, lu: l }); });
    { const now = runsOf(M).findLast((x) => kb.same(x.r)); if (now && !list.some((o) => o.x && o.x.key === now.key)) list.push({ x: now, lu: luotRow(M, now.r) }); } // lượt đang hiện trên máy không nằm trong hai lượt ghim: thêm một dòng, để luôn thấy nó cạnh cặp đang so
    if (!list.some((o) => o.x)) { soBox.hidden = true; return; } // chưa có lượt nào chạy: chưa có gì để so
    const gon = innerWidth < 1000 && !U.soOpen, key = M.so || M.cot[M.cot.length - 1]; // khung hẹp: thu thành một dòng (kết quả chính của màn, cả hai lượt), bấm để mở bảng đủ
    const sig = sid + '|' + list.map((o) => (o.x ? o.x.key + (kb.same(o.x.r) ? '*' : '') + ':' + M.cot.map((c) => C[c][1](o.x.r)).join(',') : 'chua' + o.lu.k)).join('/') + '|' + pins.own + '|' + gon; /* 05/12 (E2): chữ ký gồm cả số trong ô, số đổi thì vẽ lại */ soBox.hidden = false; if (sig === U.soSig) return; U.soSig = sig;
    soBox.classList.toggle('is-gon', gon);
    if (gon) { soBox.replaceChildren(h('button', { type: 'button', class: 'mx-so-line', 'aria-expanded': 'false', title: 'Mở bảng so', onclick: () => { U.soOpen = true; U.soSig = ''; draw(); } }, h('b', { text: C[key][0] + ':' }),
      ...list.map(({ x, lu }) => h('span', { class: x && kb.same(x.r) ? 'is-on' : '' }, h('em', { text: x ? C[M.cot[0]][1](x.r) : lu.label }), ' ', x ? C[key][1](x.r) : 'chưa chạy')), icon('chevron-down'))); return; }
    soBox.replaceChildren(h('div', { class: 'mx-so-h' }, h('b', { text: 'So các lượt' }), innerWidth < 1000 && h('button', { type: 'button', class: 'mx-so-pin', title: 'Thu ô so thành một dòng', onclick: () => { U.soOpen = false; U.soSig = ''; draw(); } }, 'Thu'), h('button', { type: 'button', class: 'mx-so-pin', title: 'Chọn lượt để so ở tab Số liệu', onclick: () => setTab('data') }, icon('pin'), pins.own ? 'Đã ghim' : 'Đổi lượt')),
      h('table', {}, h('thead', {}, h('tr', {}, h('th', { text: 'Lượt' }), M.cot.slice(1).map((c) => h('th', { text: C[c][0] })))),
        h('tbody', {}, list.map(({ x, lu }) => h('tr', { class: x && kb.same(x.r) ? 'is-on' : x ? '' : 'is-chua' }, h('td', {}, x ? C[M.cot[0]][1](x.r) : lu.label, x && !lu && M.luot && h('i', { class: 'sb-tu', text: 'tự chọn' })),
          M.cot.slice(1).map((c) => h('td', { text: x ? C[c][1](x.r) : (c === M.cot[1] ? 'chưa chạy' : '') })))))));
  }
  // Màn giải thích: lời ở bảng phải; hình trên sân khấu (kính soi của bài, hoặc đồ thị lớn)
  function drawGiai(M, G, done) {
    const big = !!G && G.hinh === 'chart'; if (big && !bigBox.firstChild && hook.chart) hook.chart(bigBox); bigBox.hidden = !big;
    const key = G ? M.id + '|' + done : ''; if (key === U.gkey) return; U.gkey = key; if (!G) { paneGiai.replaceChildren(); return; }
    paneGiai.replaceChildren(...[meta.mainQuestion && h('div', { class: 'mx-mainq' }, h('b', { text: 'Câu hỏi chính: ' }), meta.mainQuestion),
      h('div', { class: 'mx-kicker', text: 'Giải thích · ' + M.n }), h('h2', { class: 'mx-gq', text: G.q }), ...G.doc.map((p) => h('p', { class: 'mx-gp', text: p })),
      h('p', { class: 'mx-gnote', text: (G.hinh === 'chart' ? 'Đồ thị đang hiện trên sân khấu. ' : G.hinh === 'lens' ? 'Kính soi đang hiện trên sân khấu. ' : '') + (G.luu || '') }),
      done && h('div', { class: 'mx-gdone', text: 'Đã đánh dấu xong màn này.' })].filter(Boolean));
  }
  const done0 = (M) => (M.giai ? !!D.mix.giai[M.id] : M.steps.every((i) => lesson.isDone(i)));
  function drawRun(cur) {
    const nx = nextOf(cur.pi, cur.mi), M = parts[cur.pi].scenes[cur.mi], done = M.mode && TT ? lesson.isDone(shell.state.step) : sceneDone(M);
    if (M.luot && kb && !nx.hint && (M.bien || luotOf(M).some(isCur) || ranHere(M))) { const cl = luotOf(M).find(isCur), v = M.bien ? kb.get(M.bien) : null, own = !cl; const muc = M.muc ? new Set(kb.rows().filter((r) => M.steps.includes(r.step)).map((r) => r[M.bien])).size : 0;
      nx.hint = (ranHere(M) ? 'Đã chạy ' : 'Chưa chạy ') + (M.bien ? `ở ${v} ${M.unit}` : cl ? `lượt ${cl.label}` : 'ở cài đặt này') + (own ? ' · lượt tự chọn, không tính vào màn' : '') + (M.muc && muc < M.muc && !done0(M) ? ` · màn này cần ${M.muc} mức khác nhau, đã có ${muc}` : ''); }
    if (!nx.hint && !nx.next && !M.giai && !done) nx.hint = steps[shell.state.step].goal || ''; // màn chưa xong: nhắc mục tiêu của màn ngay cạnh nút chính
    if (!M.giai && !done) nx.hint = hook.stageHint?.(shell.state.step) ?? nx.hint;
    const grade = !M.giai && hook.verdict?.();
    const oSig = nx.opts ? JSON.stringify([nx.opts.bid, nx.opts.s.id, nx.opts.s.can, nx.opts.s.verdict, nx.opts.s.options.map(o=>[o.k,o.label,o.on,o.off])]) : nx.rng ? 'r' + nx.rng.s.range.want : '';
    const sig = [nx.label, !!nx.disabled, !!nx.next, done, nx.hint, oSig, grade?.kind, grade?.text].join('|'); U.next = nx; if (sig === U.sig) return; U.sig = sig;
    const rgo = nx.rng && nx.rng.s.range, soR = (v) => String(+v.toFixed(rgo.digits || 0)).replace('.', ','), buoc = rgo && [1, 5, 10, 50].map((k) => k * rgo.step).find((d) => (rgo.max - rgo.min) / d <= 20) || (rgo && rgo.step);
    const datR = (v) => { lab.setWant(nx.rng.bid, nx.rng.s.id, v); U.sig = ''; shell.refresh?.(); };
    runOpts.hidden = !nx.opts && !rgo; if (rgo) { runOpts.setAttribute('aria-label', nx.label); runOpts.replaceChildren(
      h('button', { type: 'button', 'aria-label': 'Bớt', disabled: rgo.want <= rgo.min || null, onclick: () => datR(rgo.want - buoc) }, '−'),
      h('span', { class: 'mx-run-val', text: `${soR(rgo.want)} ${rgo.unit || ''}`.trim() }),
      h('button', { type: 'button', 'aria-label': 'Thêm', disabled: rgo.want >= rgo.max || null, onclick: () => datR(rgo.want + buoc) }, '+')); } else if (nx.opts) { const { bid, s } = nx.opts; runOpts.setAttribute('aria-label', s.label); runOpts.replaceChildren(...s.options.map((o) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(o.on), ...choiceAttrs(s,o), disabled: !s.can || o.off || null, onclick: () => lab.act(bid, s.id, o.k) }, o.label))); } else runOpts.replaceChildren();
    runBtn.textContent = nx.label; runBtn.disabled = !!nx.disabled; runBtn.classList.toggle('is-next', !!nx.next); if (nx.next) runBtn.append(icon('arrow-right'));
    runHint.textContent = nx.hint || '';
    if (grade) pill.dataset.verdict = grade.kind;
    else delete pill.dataset.verdict;
    pill.textContent = grade ? verdictMark[grade.kind] + ' ' + grade.text : done ? 'Đã làm' : 'Chưa làm';
    pill.classList.toggle('is-done', done);
  }
  // Trạng thái "đang chạy" đổi mà thẻ không vẽ lại: soát nhẹ nút chính mỗi 0,6 giây
  setInterval(() => { if (pend) return; if ((innerWidth < HEP) !== U.hep) { plan(); return; } const cur = where(), M = parts[cur.pi].scenes[cur.mi]; if (M.luot && kb && JSON.stringify(kb.cur()) !== U.kv) { plan(); return; } drawRun(cur); }, 600); // núm trên máy hay công tắc đổi thì dải lượt và ô so vẽ lại

  function togglePresent() { U.present = !U.present; shell.setBoKhoa?.(U.present); draw(); }
  // Phím: mũi tên phải là "đi tiếp" (thay cho sang bước kế của vỏ cũ), P là trình chiếu
  window.addEventListener('keydown', (e) => {
    if ((e.key.startsWith('Arrow') && e.target.closest?.('.hat13 .ve')) || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'ArrowRight') { e.stopPropagation(); if (U.next && U.next.next && U.next.act) U.next.act(); }
    else if (e.key === 'ArrowLeft') e.stopPropagation();
    else if (e.key.toLowerCase() === 'p') togglePresent();
  }, true);
  addEventListener('resize', () => plan());

  if (!TT) {
    const current = where();
    const hasStep = parts.some(p => p.scenes.some(sc => sc.steps?.includes(shell.state.step)));
    /* link ?buoc=N (04/12, đợt 01 CHEM12-05): mở đúng màn của bước được gọi, không lùi theo khoá chuỗi (an toàn, sản phẩm, kết luận); khoá vẫn áp khi mở không link và khi bấm lộ trình. Cùng luật với shell.attach */
    const coLink = Number(new URLSearchParams(location.search).get('buoc')) - 1 === shell.state.step;
    if (!hasStep || (!coLink && locked(parts[current.pi], current.mi))) {
      const first = parts.flatMap(p => p.scenes).find(sc => !sceneDone(sc));
      openScene(first || parts[0].scenes[0]);
    }
  }
  draw();
  { const q = new URL(location.href), man = q.searchParams.get('man'); if (man && !TT) { q.searchParams.delete('man'); history.replaceState(null, '', q.toString()); const [pi, mi] = man.split('.').map(Number); const sc = parts[pi] && parts[pi].scenes[mi]; if (sc) openScene(sc); } } // vừa quay về từ trang Thực tế: mở đúng màn đã bấm
  return { draw, state: U, nextOf: () => U.next, loi: LOI };
}
