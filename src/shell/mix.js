// KHUNG MIX (29/11/2026, DEFINE_UX_BAI_HOC.md): năm vùng quanh sân khấu, mặc định cho bài có khai MIX trong giáo án (&ux=cu để xem khung cũ).
//   1 thanh trên · 2 lộ trình trái (phần → màn → chốt phần → tổng kết) · 3 sân khấu · 4 thanh chạy (nút chính kiêm "đi tiếp") · 5 bảng phải 4 tab.
// Lớp này KHÔNG đổi bộ dựng 2D, 3D và không đổi logic bước của bài: nó xếp lại các khối sẵn có của vỏ (shell.els.stage, card, panel) và thêm các khối mới.
// Một màn của lộ trình dùng một hay nhiều bước của bài (MIX.parts[].scenes[].steps); màn dùng nhiều bước thì mỗi bước là một lượt của bài.
import { h } from './shell.js';
import { procList } from './labui.js';
import { icon } from '../free/icons.js';

const lockIcon = () => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '2'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'; return s; };
const ARROW = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 1v8.5M3 6.8L6 9.8l3-3" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export function applyMix(root, shell, lesson, { meta, steps, MIX }) {
  if (!document.getElementById('mix-css')) document.head.append(h('link', { id: 'mix-css', rel: 'stylesheet', href: './src/shell/mix.css' }));
  root.classList.add('ux-mix');
  const main = root.querySelector('.lk-main'), appMain = root.querySelector('.app-main') || root, els = shell.els, lab = lesson.lab, hook = lesson.mix || {}, bid = hook.bid;
  const D = shell.state.data; D.mix = D.mix || { chot: {}, tk: false }; D.mix.giai = D.mix.giai || {}; // giai: màn giải thích đã đánh dấu xong
  const U = { tab: 'guide', left: innerWidth >= 1000, present: false, next: null, sig: '' };
  const parts = MIX.parts;

  // ---------- Trạng thái của màn và phần (tính từ các bước của bài) ----------
  const real = (p) => p.scenes.filter((sc) => sc.steps || sc.giai);            // màn tính tiến độ: màn có bước thật và màn giải thích (màn dẫn sang nhiệm vụ Thực tế không tính)
  const sceneDone = (sc) => (sc.giai ? !!D.mix.giai[sc.id] : !!sc.steps && sc.steps.every((i) => lesson.isDone(i)));
  const KHOA = ['san_pham', 'an_toan', 'ket_luan']; // define 3b.1: bước sau cần thứ này từ bước trước thì khoá tới khi bước trước xong; Trình chiếu bỏ khoá
  const locked = (P, mi) => !U.present && P.kind === 'quytrinh' && mi > 0 && KHOA.includes(P.scenes[mi].can) && !sceneDone(P.scenes[mi - 1]);
  const idxOf = (sc) => { for (let pi = 0; pi < parts.length; pi++) { const mi = parts[pi].scenes.indexOf(sc); if (mi >= 0) return { pi, mi }; } return null; };
  const partDone = (p) => real(p).every(sceneDone);
  const single = (p) => p.scenes.length === 1;                                 // mẫu C: phần một màn, mở thẳng
  const where = () => { if (U.sc && parts[U.sc.pi] && parts[U.sc.pi].scenes[U.sc.mi]) return U.sc; const st = shell.state.step; for (let pi = 0; pi < parts.length; pi++) for (let mi = 0; mi < parts[pi].scenes.length; mi++) if ((parts[pi].scenes[mi].steps || []).includes(st)) return { pi, mi }; return { pi: 0, mi: 0 }; };
  // CÁC LƯỢT CỦA BÀI trong một màn (define 6b.3). Hai cách khai: mỗi lượt một bước của bài (màn Nhiệt độ: steps [1, 2], vals [200, 450]),
  // hoặc nhiều giá trị trong cùng một bước (màn Áp suất: steps [3], vals [100, 200]). Lượt xong khi bước của nó xong, hoặc khi đã có một lần chạy ở đúng giá trị đó.
  function luotOf(M) {
    if (!M.steps || (!M.vals && M.steps.length < 2)) return [];
    const n = M.vals ? M.vals.length : M.steps.length, rows = hook.knob ? hook.knob.rows().filter((r) => M.steps.includes(r.step)) : [];
    return Array.from({ length: n }, (_, k) => { const own = M.steps.length > 1 && M.steps[k] != null, step = own ? M.steps[k] : M.steps[M.steps.length - 1], val = M.vals ? M.vals[k] : null;
      return { k, step, val, ok: own ? lesson.isDone(step) : val != null && M.bien ? rows.some((r) => r[M.bien] === val) : lesson.isDone(step), label: M.luot ? M.luot[k] : val != null ? `${val} ${M.unit}` : `Lượt ${k + 1}` }; });
  }
  // Vào một lượt của bài: sang đúng bước của lượt đó VÀ đặt biến khảo sát về giá trị của lượt (define 6c luật 1).
  function enterLuot(M, lu) { if (lu.step !== shell.state.step) shell.go(lu.step); if (M.bien && lu.val != null && hook.knob) hook.knob.set(M.bien, lu.val); plan(); }
  function openScene(sc) {
    { const ix = idxOf(sc); /* kiểm khoá trước khi thu lộ trình: khung hẹp vẫn thấy lời báo */ if (ix && locked(parts[ix.pi], ix.mi)) { U.lockMsg = { pi: ix.pi, text: ((k) => `Làm xong B${k + 1} · ${parts[ix.pi].scenes[k].n} trước: ${k === ix.mi - 1 ? 'bước này dùng kết luận của bước đó' : 'các bước sau dùng kết luận của nó'}.`)(parts[ix.pi].scenes.findIndex((s, k) => k < ix.mi && !sceneDone(s))) }; draw(); return; } }
    if (innerWidth < 1000) U.left = false; // khung hẹp: lộ trình mở ra thì nổi trên sân khấu, chọn xong màn là thu lại
    if (sc.mode) { const u = new URL(location.href); u.searchParams.set('mode', sc.mode); u.searchParams.delete('buoc'); location.href = u.toString(); return; } // nhiệm vụ Thực tế: mở mode của nó
    hideSum();
    U.lockMsg = null;
    if (sc.giai) { U.sc = idxOf(sc); const G = sc.giai; if (G.buoc != null && shell.state.step !== G.buoc) shell.go(G.buoc); if (G.hinh === 'lens' && hook.lens) setTimeout(() => hook.lens(), 400); draw(); return; } // màn giải thích không gắn với bước nào của bài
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
  const outBody = h('div', { class: 'mx-out-body' }), rail = h('div', { class: 'mx-rail' });
  const out = h('aside', { class: 'mx-out', 'aria-label': 'Lộ trình bài học' },
    h('div', { class: 'mx-out-head' }, h('span', { text: 'Lộ trình bài học' }), h('button', { class: 'mx-mini', type: 'button', 'aria-label': 'Thu gọn lộ trình', onclick: () => { U.left = false; draw(); } }, 'Thu ‹')),
    outBody, rail);

  // ---------- Vùng 4 · thanh chạy ----------
  const runBtn = h('button', { class: 'mx-run-main', type: 'button', onclick: () => { if (U.next && U.next.act && !U.next.disabled) U.next.act(); } });
  const resetBtn = h('button', { class: 'mx-icon', type: 'button', title: 'Đặt lại màn này', 'aria-label': 'Đặt lại màn này', onclick: () => { const c = where(), M = parts[c.pi].scenes[c.mi]; if (M.giai) { delete D.mix.giai[M.id]; shell.save(); draw(); } else if (hook.reset) hook.reset(shell.state.step); } }, icon('rotate-ccw'));
  const runHint = h('span', { class: 'mx-run-hint' }), pill = h('span', { class: 'mx-pill' });
  const run = h('div', { class: 'mx-run', role: 'group', 'aria-label': 'Thanh chạy' }, runBtn, resetBtn, runHint, h('span', { class: 'mx-space' }), pill);

  // ---------- Vùng 5 · bảng phải: dải tab + hai ngăn mới (Số liệu, Đồ thị); thẻ "Bước này" là tab Hướng dẫn, "Bảng điều khiển" là tab Tham số ----------
  const TABS = [['guide', 'Hướng dẫn'], ['param', 'Tham số'], hook.data && ['data', 'Số liệu'], hook.chart && ['chart', 'Đồ thị']].filter(Boolean); // tab chỉ có khi bài có nội dung thật cho nó
  const tabs = h('div', { class: 'mx-tabs', role: 'tablist', 'aria-label': 'Bảng phải' }, TABS.map(([k, t]) => h('button', { type: 'button', role: 'tab', 'data-k': k, onclick: () => setTab(k) }, t)));
  const paneData = h('section', { class: 'mx-pane mx-pane-data' }), paneChart = h('section', { class: 'mx-pane mx-pane-chart' }), paneGiai = h('section', { class: 'mx-pane mx-pane-giai' });
  const bigBox = h('div', { class: 'mx-big', hidden: true }); // đồ thị lớn trên sân khấu cho màn giải thích "Đọc đồ thị"
  function setTab(k) { U.tab = k; if (k === 'chart' && hook.chart && !paneChart.firstChild) hook.chart(paneChart); draw(); }

  // ---------- Trên sân khấu: chip ngữ cảnh, dải lượt của bài, ô chốt phần và tổng kết ----------
  const chip = h('div', { class: 'mx-chip' }), luot = h('div', { class: 'mx-luot', role: 'group', 'aria-label': 'Các lượt của bài' });
  const sumBox = h('div', { class: 'mx-sum', hidden: true, role: 'dialog', 'aria-label': 'Kết luận' });
  function showSum(title, text, q) { sumBox.replaceChildren(...[h('small', { text: title }), q && h('p', { class: 'mx-sum-q', text: q }), h('p', { text }), h('button', { class: 'mx-btn', type: 'button', onclick: () => { hideSum(); draw(); } }, 'Đóng')].filter(Boolean)); sumBox.hidden = false; }
  function hideSum() { sumBox.hidden = true; }

  main.append(out, run, tabs, paneData, paneChart, paneGiai);
  els.stage.append(chip, luot, bigBox, sumBox);

  // ---------- Đi tiếp một chạm: nút chính đổi theo trạng thái của màn (define mục 4) ----------
  function nextOf(pi, mi) {
    const P = parts[pi], M = P.scenes[mi], st = shell.state.step;
    if (M.giai && !D.mix.giai[M.id]) return { label: 'Đã hiểu, đánh dấu xong', act: () => { D.mix.giai[M.id] = true; shell.save(); draw(); } }; // màn giải thích: không có thí nghiệm, người học tự đánh dấu
    const chuaChay = !M.giai && !!M.bien && !!kb && !kb.view(); // biến đang đặt ở một giá trị chưa có lượt nào: cho chạy, kể cả khi màn đã xong (lượt tự chọn)
    if (!M.giai && (!lesson.isDone(st) || chuaChay)) {
      const pr = lab.proc(bid);
      if (pr.busy || (pr.run && !pr.run.done)) return { label: 'Đang chạy…', disabled: true };
      // giá trị đang đặt đã chạy rồi mà bài còn một lượt ở giá trị khác: dẫn sang lượt đó, không để chạy lại mãi một giá trị
      const con = luotOf(M).find((l) => !l.ok); if (con && con.val != null && kb && kb.view() && con.val !== kb.get(M.bien)) return { next: true, label: 'Tiếp: lượt ' + con.label, act: () => enterLuot(M, con) };
      // việc kế tiếp; không có việc nào đang được gợi ý thì lấy việc còn làm được (thường là chạy thêm một lượt)
      const nx = pr.steps.find((s) => s.next && s.can) || pr.steps.filter((s) => s.can).pop(); // không có việc đến hạn thì là việc cuối danh sách (chạy). Không gợi ý bừa các công tắc tuỳ chọn như rút Fe
      if (nx && (nx.options || nx.range)) return { label: nx.label, hint: 'Chọn mức ở danh sách việc bên phải', act: () => setTab('guide') };
      if (nx) return { label: nx.label + (nx.id === 'run' && M.bien && kb ? ` ở ${kb.get(M.bien)} ${M.unit}` : ''), act: () => lab.act(bid, nx.id) };
      return { label: pr.steps.length ? 'Làm tiếp trên sân khấu' : 'Xem trên sân khấu', hint: steps[st].goal || '', disabled: true };
    }
    const nl = M.giai ? null : luotOf(M).find((l) => !l.ok);
    if (nl) return { next: true, label: 'Tiếp: lượt ' + nl.label, act: () => enterLuot(M, nl) };
    const cand = P.kind === 'quytrinh' ? P.scenes.slice(mi + 1).find((sc) => (sc.steps || sc.giai) && !sceneDone(sc)) : P.scenes.find((sc) => (sc.steps || sc.giai) && !sceneDone(sc));
    if (cand) return { next: true, label: 'Tiếp: ' + cand.n, act: () => openScene(cand) };
    if (real(P).length > 1 && !D.mix.chot[pi]) return { next: true, label: 'Xem chốt phần', act: () => { D.mix.chot[pi] = true; shell.save(); showSum(`Chốt phần ${pi + 1} · ${P.name}`, P.sum); draw(); } };
    if (pi + 1 < parts.length) return { next: true, label: `Sang phần ${pi + 2}: ${parts[pi + 1].name}`, act: () => openScene(parts[pi + 1].scenes[0]) };
    return { next: true, label: 'Tổng kết bài', act: () => { D.mix.tk = true; shell.save(); showSum('Tổng kết bài', MIX.tongKet, meta.mainQuestion); draw(); } };
  }

  // ---------- Vẽ lộ trình ----------
  function partBox(P, pi, cur) {
    const active = pi === cur.pi, full = partDone(P), n = real(P).filter(sceneDone).length, one = single(P);
    const badge = one ? h('span', { class: 'mx-cnt', text: full ? 'Xong' : 'Mở' }) : h('span', { class: 'mx-cnt is-num', text: `${n}/${real(P).length}` });
    const head = h('button', { class: 'mx-part-btn', type: 'button', 'aria-expanded': one ? null : String(active), onclick: () => openScene(P.scenes[0]) },
      h('span', { class: 'mx-num' }, full ? icon('check') : String(pi + 1)),
      h('span', { class: 'mx-meta' }, h('span', { class: 'mx-name', text: P.name }), h('span', { class: 'mx-sub', text: one && full && P.scenes[0].kq ? P.scenes[0].kq : P.sub })), badge);
    const box = h('div', { class: 'mx-part' + (active ? ' is-on' : '') + (full ? ' is-full' : '') }, head);
    if (!active || one) return box;
    const chain = P.kind === 'quytrinh', list = h('div', { class: chain ? 'mx-chain' : 'mx-grid' });
    P.scenes.forEach((sc, mi) => {
      const ok = sceneDone(sc), on = mi === cur.mi;
      if (chain && mi) list.append(h('div', { class: 'mx-arrow' + (sceneDone(P.scenes[mi - 1]) ? ' is-done' : ''), html: ARROW }));
      const sub = ok ? sc.kq : sc.sub || (sc.luot ? sc.luot.join(' · ') : '');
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
    outBody.replaceChildren(...(LOI.length ? [h('div', { class: 'mx-loi', role: 'alert' }, h('b', { text: 'Lộ trình sai luật xếp màn' }), ...LOI.map((t) => h('span', { text: t })))] : []), ...parts.map((P, pi) => partBox(P, pi, cur)), all
      ? h('button', { class: 'mx-tk is-on', type: 'button', onclick: () => { D.mix.tk = true; shell.save(); showSum('Tổng kết bài', MIX.tongKet, meta.mainQuestion); } }, h('b', { text: 'Tổng kết bài' }), h('small', { text: 'Trả lời câu hỏi chính' }))
      : h('div', { class: 'mx-tk' }, lockIcon(), h('span', {}, h('b', { text: 'Tổng kết bài' }), h('small', { text: 'mở khi xong các phần' }))));
    rail.replaceChildren(h('button', { class: 'mx-rail-open', type: 'button', 'aria-label': 'Mở lộ trình bài học', onclick: () => { U.left = true; draw(); } }, icon('chevron-right')),
      ...parts.map((P, pi) => h('button', { class: 'mx-rail-btn' + (pi === cur.pi ? ' is-on' : '') + (partDone(P) ? ' is-full' : ''), type: 'button', title: `${pi + 1}. ${P.name}`, 'aria-label': `Phần ${pi + 1}: ${P.name}`, onclick: () => openScene(P.scenes[0]) }, partDone(P) ? icon('check') : String(pi + 1))));
  }

  // ---------- Thẻ "Bước này" thành tab Hướng dẫn: thêm câu hỏi chính ở trên và danh sách việc ngay dưới câu hỏi của màn ----------
  function dressCard(st) {
    const card = els.card; card.querySelectorAll('.mx-mainq, .mx-viec, .mx-tu').forEach((n) => n.remove());
    if (meta.mainQuestion) card.prepend(h('div', { class: 'mx-mainq' }, h('b', { text: 'Câu hỏi chính: ' }), meta.mainQuestion));
    const pr = lab.proc(bid);
    if (pr.steps.length) {
      const n = pr.steps.filter((s) => s.done).length, blk = h('div', { class: 'mx-viec' }, h('div', { class: 'mx-sec' }, h('span', { text: 'Việc của màn này' }), h('span', { class: 'mx-mono', text: `${n}/${pr.steps.length}` })), ...procList(lab, bid).filter(Boolean));
      const before = card.querySelector('.lk-concl') || card.querySelector('.hg-more') || card.querySelector('.lk-cardfoot');
      if (before) card.insertBefore(blk, before); else card.append(blk);
    }
    // Từ cần biết (define 6d): giải nghĩa thuật ngữ và đại lượng của bài. Nằm dưới danh sách việc và đóng sẵn, để danh sách việc luôn thấy trọn; dòng tóm tắt liệt kê các từ.
    if (MIX.tu && MIX.tu.length) {
      const tu = h('details', { class: 'mx-tu' }, h('summary', {}, h('b', { text: 'Từ cần biết' }), h('span', { text: MIX.tu.map((w) => w[0].replace(/ \(.*\)$/, '')).join(' · ') })), h('dl', {}, MIX.tu.map(([a2, b2]) => [h('dt', { text: a2 }), h('dd', { text: b2 })])));
      tu.open = !!U.tuOpen; tu.addEventListener('toggle', () => { U.tuOpen = tu.open; });
      const at = card.querySelector('.hg-more') || card.querySelector('.lk-cardfoot'); if (at) card.insertBefore(tu, at); else card.append(tu);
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
    const hep = innerWidth < 1000; if (hep !== U.hep) { U.hep = hep; if (hep) U.left = false; } // vừa sang khung hẹp: lộ trình về dải 56 px
    const cur = where(), P = parts[cur.pi], M = P.scenes[cur.mi], st = shell.state.step, G = M.giai || null, done = G ? !!D.mix.giai[M.id] : lesson.isDone(st);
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
    tabs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.k === U.tab)));
    if (U.tab === 'data' && hook.data) hook.data(paneData, cur);
    dressCard(st);
    drawRun(cur);
    watch();
  }
  // Dải lượt (define 6b): lượt của bài (bắt buộc, có dấu ✓ khi xong) · lượt tự chọn đã chạy (viền đứt) · ô nhập để thử giá trị bất kỳ của biến khảo sát.
  // Bấm một lượt: đặt biến về giá trị đó, sân khấu hiện lại kết quả của lượt đó. Nhập số rồi "Thử": đặt biến, sau đó bấm nút chính để chạy thành một lượt mới.
  const kb = hook.knob;
  function drawLuot(M, st) {
    const hasVar = !!(M.bien && kb), ls = luotOf(M);
    luot.hidden = !(hasVar || ls.length); if (luot.hidden) return;
    if (luot.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') return; // đang gõ số thì không vẽ lại
    const curV = hasVar ? kb.get(M.bien) : null, kids = []; U.kv = curV;
    ls.forEach((lu) => { const on = lu.val != null && hasVar ? curV === lu.val && lu.step === st : lu.step === st;
      kids.push(h('button', { type: 'button', class: (on ? 'is-on' : '') + (lu.ok ? ' is-done' : ''), 'aria-pressed': String(on), title: 'Lượt của bài', onclick: () => enterLuot(M, lu) }, lu.ok && icon('check'), lu.label)); });
    if (hasVar) {
      const req = M.vals || [], seen = [...new Set(kb.rows().filter((r) => M.steps.includes(r.step)).map((r) => r[M.bien]))].filter((v) => !req.includes(v)).slice(-4);
      seen.forEach((v) => kids.push(h('button', { type: 'button', class: 'is-tu' + (curV === v ? ' is-on' : ''), 'aria-pressed': String(curV === v), title: 'Lượt tự chọn đã chạy', onclick: () => { kb.set(M.bien, v); plan(); } }, `${v} ${M.unit}`)));
      const [mn, mx, stp] = kb.range(M.bien), inp = h('input', { type: 'number', min: mn, max: mx, step: stp, value: curV, 'aria-label': `Giá trị muốn thử, từ ${mn} đến ${mx} ${M.unit}` });
      const go = () => { const v = Number(inp.value); if (!Number.isFinite(v)) return; kb.set(M.bien, v); inp.blur(); plan(); };
      inp.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') go(); });
      kids.push(h('span', { class: 'mx-thu', title: `Thử giá trị khác, từ ${mn} đến ${mx} ${M.unit}` }, inp, h('em', { text: M.unit }), h('button', { type: 'button', onclick: go }, 'Thử')));
    }
    luot.replaceChildren(...kids);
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
    const nx = nextOf(cur.pi, cur.mi), M = parts[cur.pi].scenes[cur.mi], done = M.giai ? !!D.mix.giai[M.id] : lesson.isDone(shell.state.step);
    if (M.bien && kb && !nx.hint) { const v = kb.get(M.bien), own = !(M.vals || []).includes(v) && !!M.vals; const muc = M.muc ? new Set(kb.rows().filter((r) => M.steps.includes(r.step)).map((r) => r[M.bien])).size : 0;
      nx.hint = (kb.view() ? `Đã chạy ở ${v} ${M.unit}` : `Chưa chạy ở ${v} ${M.unit}`) + (own ? ' · lượt tự chọn, không tính vào màn' : '') + (M.muc && muc < M.muc && !done0(M) ? ` · màn này cần ${M.muc} mức khác nhau, đã có ${muc}` : ''); }
    if (!nx.hint && !nx.next && !M.giai && !done) nx.hint = steps[shell.state.step].goal || ''; // màn chưa xong: nhắc mục tiêu của màn ngay cạnh nút chính
    const sig = [nx.label, !!nx.disabled, !!nx.next, done, nx.hint].join('|'); U.next = nx; if (sig === U.sig) return; U.sig = sig;
    runBtn.textContent = nx.label; runBtn.disabled = !!nx.disabled; runBtn.classList.toggle('is-next', !!nx.next); if (nx.next) runBtn.append(icon('arrow-right'));
    runHint.textContent = nx.hint || ''; pill.textContent = done ? 'Đã làm' : 'Chưa làm'; pill.classList.toggle('is-done', done);
  }
  // Trạng thái "đang chạy" đổi mà thẻ không vẽ lại: soát nhẹ nút chính mỗi 0,6 giây
  setInterval(() => { if (pend) return; if ((innerWidth < 1000) !== U.hep) { plan(); return; } const cur = where(), M = parts[cur.pi].scenes[cur.mi]; if (M.bien && kb && kb.get(M.bien) !== U.kv) { plan(); return; } drawRun(cur); }, 600); // núm trên máy đổi giá trị thì dải lượt vẽ lại

  function togglePresent() { U.present = !U.present; draw(); }
  // Phím: mũi tên phải là "đi tiếp" (thay cho sang bước kế của vỏ cũ), P là trình chiếu
  window.addEventListener('keydown', (e) => {
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'ArrowRight') { e.stopPropagation(); if (U.next && U.next.next && U.next.act) U.next.act(); }
    else if (e.key === 'ArrowLeft') e.stopPropagation();
    else if (e.key.toLowerCase() === 'p') togglePresent();
  }, true);
  addEventListener('resize', () => plan());

  draw();
  return { draw, state: U, nextOf: () => U.next, loi: LOI };
}
