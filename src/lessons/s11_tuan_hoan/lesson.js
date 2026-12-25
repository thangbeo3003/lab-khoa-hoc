// Bài BIO11-23 · Các dạng hệ tuần hoàn (Sinh 11). BẢN CHẠY THỬ sân khấu "Vật mẫu" 23/12/2026: khung lộ trình của shell/mix.js, hình từ san_3d.js hoặc san_2d.js, số từ mo_hinh.js.
import { h } from '../../shell/shell.js';
import { bindSafeArea, zoomBox, tuckHandles } from '../../shell/labui.js';
import { meta, steps, MIX } from './giao_an.js';
import { NHOM, THU_TU, LO_TOI_DA, LO_BAI, NGHEO, dong, mauNuoi, mauO2, phanTram, css } from './mo_hinh.js';
import { MANH, DAU } from './duong_mau.js';
import { veSoDo } from './so_do.js';
import { PHA, GIUA, pha } from './chu_ki.js';
import { taoDaiNhip, taoThanhTach, CSS_NHIP } from './dai_nhip.js';
const D2 = /[?&]mode=2d(?![\w])/.test(location.search);
const { napHinh, taoSan } = await import(D2 ? './san_2d.js' : './san_3d.js');
const hinh = await napHinh();
export { meta, steps, MIX };
const CSS = `
.lk-canvas.th-2d { position:absolute; inset:0; width:100%; height:100%; touch-action:none; }
.th-chu { display:flex; flex-wrap:wrap; gap:4px 12px; font-size:13px; line-height:18px; margin:0 0 10px; }
.th-chu i { display:inline-block; width:10px; height:10px; border-radius:50%; margin-right:5px; }
.th-the { margin:10px 0; padding:10px 12px; border-radius:12px; background:var(--surface-2,#f4f4f8); font-size:14px; line-height:20px; }
.th-the b { display:block; font-size:15px; }
.th-the.ok { background:#e8f6ee; } .th-the.sai { background:#fdeeea; }
.th-bang { width:100%; border-collapse:collapse; font-size:13px; line-height:17px; margin:6px 0 10px; }
.th-bang th, .th-bang td { text-align:left; vertical-align:top; padding:6px 5px; border-bottom:1px solid var(--border,#dddce7); }
.th-bang tr.is-on td { background:#efecff; } .th-bang td.cho { color:var(--muted,#525b6e); }
.th-so { font:600 30px/36px "IBM Plex Mono", monospace; font-variant-numeric:tabular-nums; }
.th-nut { display:flex; flex-wrap:wrap; gap:8px; margin:8px 0; }
.th-truot { width:100%; } .th-nho { font-size:12px; line-height:17px; color:var(--muted,#525b6e); }
.th-sodo { display:block; }
.th-che > .lk-canvas, .th-che > canvas, .th-che > .lk-tags { visibility:hidden; }
.th-hoi { position:absolute; left:50%; top:62px; transform:translateX(-50%); max-width:calc(100% - 40px); box-sizing:border-box; padding:9px 16px; border-radius:14px; background:#2f2a6b; color:#fff; font:600 15px/20px "IBM Plex Sans",system-ui,sans-serif; z-index:4; } .th-hoi[hidden] { display:none; }
` + CSS_NHIP;
export function createLesson(shell) {
  const stageEl = shell.els.stage, san = taoSan(stageEl, hinh), stage = san.stage, D = shell.state.data;
  stageEl.closest('.lk').classList.add('is-v3'); if (!document.getElementById('th-css')) document.head.append(h('style', { id: 'th-css', text: CSS }));
  if (D.ban !== 2) { D.ban = 2; D.th = {}; D.rows = []; } /* bản 2 thêm bước Một nhịp tim nên số thứ tự bước đã đổi */
  D.th ||= {}; D.rows ||= []; const CUOI = steps.length - 1;
  const S = { i: 0, prog: null, bao: null, man: () => '', lo: 0, tach: 0, chon: null, gan: false, pha: '', cham: true }; /* S: trạng thái hình, không lưu */
  const T = (i = S.i) => (D.th[i] ||= { tl: {}, xong: {} }), V = (i, id) => steps[i].viec.find((v) => v.id === id);
  const xongViec = (i, v) => { const t = T(i); return v.chon ? (v.duDoan ? t.tl[v.id] != null : t.tl[v.id] != null && !!v.chon[t.tl[v.id]][1]) : v.dem ? (t[v.id] || []).length >= v.dem : !!t.xong[v.id]; };
  const isDone = (i) => steps[i].viec.every((v) => xongViec(i, v)), vat = () => (steps[S.i].nhom === 'bon' ? null : NHOM[steps[S.i].nhom].vat);

  const resetBtn = h('button', { class: 'lk-btn lk-reset', type: 'button', hidden: true, onclick: () => stage.resetView?.() }, '⟲ Về góc chuẩn'), toastEl = h('div', { class: 'lk-toast', hidden: true, role: 'status' }); stageEl.append(resetBtn, toastEl);
  let tt = 0; const toast = (s) => { toastEl.textContent = s; toastEl.hidden = !s; tt = 6; };
  stage.setMoveHandler?.((m) => { resetBtn.hidden = !m; });

  const laNhom = (i) => steps[i].viec.some((v) => v.id === 'ngan'); /* bước xem một nhóm động vật */
  // ---------- Tấm nổi: thanh tách, dải nhịp tim, câu "tìm trên quả tim", nút xem cả tim ----------
  const tach = taoThanhTach((x, xongKeo) => { if (S.gan) xemCa(); if (x > 0.02) san.ngoai?.(false); S.tach = x; san.tachRoi(x); if (xongKeo && x >= 0.5 && !T().xong.tach) lam('tach'); });
  const dai = taoDaiNhip({ onPha: (id) => xemPha(id), onChay: () => { if (S.prog != null) return; if (!T().xong.dap) { lam('dap'); return; } S.pha = ''; if (san.nhip().dung) tamDung(false); else tamDung(true); cap(); }, onToc: () => { S.cham = !S.cham; san.datNhip({ toc: S.cham ? 0.2 : 1 }); } });
  const hoiEl = h('div', { class: 'th-hoi', hidden: true, role: 'status' }), veCa = h('button', { class: 'th-ve', type: 'button', hidden: true, onclick: () => { xemCa(); cap(); } }, '← Xem cả quả tim'); stageEl.append(tach.el, dai.el, dai.van, hoiEl, veCa);
  const tamDung = (b) => san.datNhip({ dung: b });
  function xemCa() { S.gan = false; S.chon = null; san.chon(null); S.bao = null; }
  function xemPha(id) { /* dừng ở giữa pha để nhìn van và ngăn đang co */
    if (S.prog != null) return; if (!T().xong.dap) { toast('Cho tim đập trước đã.'); return; } const p = PHA.find((x) => x.id === id), t = T(); S.pha = id; san.chay(true); san.xemPha(p.tu, GIUA[id]);
    if (steps[S.i].nhip) { t.pha ||= []; if (!t.pha.includes(id)) t.pha.push(id); } S.bao = { ten: tenPha()[PHA.indexOf(p)], chu: viecPha(p) }; xong(); cap();
  }
  /* cá, ếch, côn trùng: cùng thứ tự pha, khác tên ngăn */
  const tenPha = () => ({ con_trung: ['Nửa sau co', 'Nửa trước co', 'Dãn'], ech: ['Hai nhĩ co', 'Tâm thất co', 'Dãn chung'] })[steps[S.i].nhom] || PHA.map((p) => p.ten);
  const viecPha = (p) => steps[S.i].nhom === 'con_trung' ? { nhi: 'Ống tim co dồn từ phía sau.', that: 'Sóng co tới phía đầu, đẩy máu ra khỏi đầu mạch.', dan: 'Ống tim dãn, máu từ khoang cơ thể trở vào qua các lỗ tim.' }[p.id]
    : steps[S.i].nhom === 'ca' ? { nhi: 'Tâm nhĩ co, đẩy máu xuống tâm thất.', that: 'Tâm thất co, đẩy máu tới mang.', dan: 'Tim dãn, máu từ cơ thể về tâm nhĩ rồi xuống tâm thất.' }[p.id]
    : steps[S.i].nhom === 'ech' ? { nhi: 'Hai tâm nhĩ co, đẩy hai dòng máu vào cùng một tâm thất.', that: 'Tâm thất co, đẩy máu pha ra thân động mạch.', dan: 'Tim dãn, máu về hai tâm nhĩ rồi xuống tâm thất.' }[p.id] : p.viec;
  const cauTim = () => { const v = V(S.i, 'tim'); return v && xongViec(S.i, V(S.i, 'cham')) && !xongViec(S.i, v) ? v.hoi[(T().tim || []).length] : null; };
  const laGiai = () => /^3\./.test(S.man() || ''); /* phần Giải thích: sơ đồ phủ kín sân khấu, tấm nổi ẩn hết */
  function tamNoi() { stageEl.classList.toggle('th-che', laGiai());
    const s = steps[S.i], v = (S.che = laGiai()) ? null : vat(), chay = !!v && (S.prog != null || !!T().xong.dap), c = cauTim(), truoc = [tach.el.hidden, dai.el.hidden].join();
    tach.el.hidden = !s.tach || S.che; dai.el.hidden = !(chay || s.nhip) || S.che; dai.van.hidden = !(chay && s.nhip); veCa.hidden = !S.gan; hoiEl.hidden = !c || S.gan; if (c) hoiEl.textContent = `${(T().tim || []).length + 1}/3 · ${c[0]}`;
    if (truoc !== [tach.el.hidden, dai.el.hidden].join()) requestAnimationFrame(() => sync());
  }

  // ---------- Danh sách việc cho khung MIX ----------
  function proc() {
    let mo = true; const L = steps[S.i].viec.map((v, k) => { const done = xongViec(S.i, v), can = mo || done, a = T().tl[v.id], x = { id: v.id, n: k + 1, label: v.label + (v.dem ? ` (${(T()[v.id] || []).length}/${v.dem})` : ''), done, can: can && !(S.prog != null), next: can && !done };
      if (v.chon) { x.options = v.chon.map((c, j) => ({ k: j, label: c[0], on: a === j })); if (a != null && !v.duDoan) x.verdict = done ? 'ok' : 'miss'; } if (!done) mo = false; return x; });
    return { steps: L, busy: S.prog != null };
  }
  function xong() { /* làm đủ việc của bước: ghi dòng so sánh nếu là một nhóm */
    const s = steps[S.i]; if (isDone(S.i) && laNhom(S.i) && !D.rows.some((r) => r.nhom === s.nhom)) { D.rows.push({ id: Math.max(0, ...D.rows.map((r) => r.id)) + 1, step: CUOI, ...dong(s.nhom) }); D.rows.sort((a, b) => THU_TU.indexOf(a.nhom) - THU_TU.indexOf(b.nhom)); }
  }
  function lam(id, k) {
    const v = V(S.i, id), t = T(); if (!v || S.prog != null) return; S.bao = null;
    if (v.chon) { if (k == null) return; t.tl[id] = k; const c = v.chon[k]; if (!v.duDoan) S.bao = { ok: c[1], chu: (c[1] ? c[2] || v.dap : c[2]) }; }
    else if (id === 'tach') { san.ngoai?.(false); if (S.tach < 0.5) { S.tach = 1; tach.dat(1); san.tachRoi(1); } t.xong[id] = true; S.bao = { chu: 'Bấm vào từng ngăn tim: máy quay lại gần, tên và việc của nó hiện ra.' }; }
    else if (id === 'cham' || id === 'tim') { if (S.gan) xemCa(); toast('Bấm ngay vào quả tim trên sân khấu.'); cap(); return; }
    else if (id === 'pha') { const c = PHA.find((p) => !(t.pha || []).includes(p.id)); if (c) xemPha(c.id); return; }
    else if (id === 'dap') { san.chay(true); san.datNhip({ tn: 0.62, dung: false }); S.pha = ''; S.prog = 0; }
    else if (id === 'lo') { datLo(LO_BAI); return; }
    xong(); cap();
  }
  function datLo(pt) { S.lo = pt; san.moLo(pt); if (pt > 0) T().xong.lo = true; S.bao = pt > 0 ? { chu: `Phần máu nghèo O₂ lẫn vào: ${pt} %. O₂ trong máu đi nuôi cơ thể: ${phanTram(mauNuoi('thu', pt))}.` } : null; cap(); }
  san.onPick = (v, id) => {
    if (steps[S.i].nhom === 'bon') { const k = THU_TU.find((x) => NHOM[x].vat === v); toast(S.i ? NHOM[k].ten : `${NHOM[k].ten}. Em sẽ xem kĩ quả tim này ở phần 3.`); return; }
    if (id === 'ngoai') { toast('Quả tim nhìn từ ngoài. Bấm “Mở quả tim” để xem bên trong.'); return; }
    const m = MANH[v][id]; if (!m) return; if (steps[S.i].viec.some((q) => q.id === 'ngan') && !xongViec(S.i, V(S.i, 'ngan'))) { toast('Đếm ngăn xong, tên các bộ phận sẽ hiện.'); return; }
    const c = cauTim();
    if (c && !S.gan) { /* đang hỏi "tìm trên quả tim": trả lời bằng cách bấm thẳng vào hình */
      const dung = id === c[1] || (c[1] === 'tam_that_trai' && id === 'van_hai_la'); S.bao = { ok: dung, ten: dung ? `Đúng: ${MANH[v][c[1]].ten}` : `Đó là ${m.ten.toLowerCase()}`, chu: dung ? MANH[v][c[1]].viec : m.viec + ' Thử lại nhé.' };
      if (dung) { (T().tim ||= []).push(c[1]); S.chon = c[1]; san.chon(c[1]); } xong(); cap(); return;
    }
    if (S.gan && S.chon === id) { xemCa(); cap(); return; }
    S.chon = id; S.gan = steps[S.i].nhom === 'thu' && !steps[S.i].lo && !(S.prog != null || T().xong.dap); san.chon(id, S.gan); S.bao = { ten: m.ten, chu: m.viec };
    if (steps[S.i].tach && m.ngan) { if (!T().xong.tach) T().xong.tach = true; const t = T(); t.cham ||= []; if (!t.cham.includes(id)) t.cham.push(id); }
    xong(); cap();
  };

  // ---------- Nhãn trên sân khấu ----------
  const mauCua = (id) => (/phai|chu_tren|chu_duoi|xoang/.test(id) ? css(mauO2(NGHEO)) : /trai/.test(id) ? css(mauO2(0.98)) : /vach/.test(id) ? '#d98a1f' : '#6d6a86');
  function nhan() {
    const s = steps[S.i], v = vat(), ds = [];
    if (!v) THU_TU.forEach((k) => ds.push({ id: 'ten', vat: NHOM[k].vat, text: NHOM[k].ten + (S.i === CUOI ? ` · ${k === 'con_trung' ? 'máu không chở O₂' : 'O₂ ' + phanTram(mauNuoi(k))}` : ''), at: [0.5, 0.5 - tyle(NHOM[k].vat) / 2 - 0.02], y: 0, mau: S.i === CUOI ? css(mauO2(mauNuoi(k))) : '#6d5ce8' }));
    else {
      const chay = S.prog != null || T().xong.dap;
      if (chay && !s.nhip) DAU[v].forEach(([id, chu, at]) => ds.push({ id: 'dau_' + id, vat: v, text: chu.replace('{o2}', 'O₂ ' + phanTram(mauNuoi(s.nhom, S.lo))), at, y: -0.05, mau: id === 'vao' ? (s.nhom === 'con_trung' ? css(mauO2(null)) : css(mauO2(NGHEO))) : id === 'phoi' ? css(mauO2(NHOM[s.nhom].giau)) : id === 'len' || s.nhom === 'ca' ? css(mauO2(NGHEO)) : s.nhom === 'con_trung' ? css(mauO2(null)) : css(mauO2(mauNuoi(s.nhom, S.lo))) }));
      const duocTen = s.ten || s.lo || xongViec(S.i, V(S.i, 'ngan'));
      if (duocTen) Object.entries(MANH[v]).forEach(([id, m]) => { if (S.chon === id || (m.ngan && !S.gan && (s.tach ? T().cham?.includes(id) && !cauTim() : !chay)) || (s.lo && id === 'vach_lien_that' && !S.lo)) ds.push({ id, vat: v, text: m.ten, at: m.at, manh: id, mau: mauCua(id), sang: S.chon === id }); });
    }
    san.nhan(ds);
  }
  const tyle = (v) => ({ tim_con_trung: 0.14, tim_ca: 0.5, tim_ech: 0.92, tim_nguoi: 0.9 })[v];

  // ---------- Bảng phải ----------
  const chuGiai = () => h('div', { class: 'th-chu' }, [['giàu O₂', mauO2(0.98)], ['nghèo O₂', mauO2(NGHEO)], ['máu pha', mauO2(0.83)], ['máu côn trùng', mauO2(null)]].map(([t, c]) => h('span', {}, h('i', { style: `background:${css(c)}` }), t)));
  const bang = () => h('table', { class: 'th-bang' }, h('thead', {}, h('tr', {}, ['Nhóm', 'Tim', 'Hệ', 'Vòng', 'O₂ máu đi nuôi cơ thể'].map((t) => h('th', { text: t })))), h('tbody', {}, THU_TU.map((k) => { const r = D.rows.find((x) => x.nhom === k); return h('tr', { class: steps[S.i].nhom === k ? 'is-on' : '' }, h('td', {}, h('b', { text: NHOM[k].ten })), r ? [r.ngan, r.he, r.vong, r.o2].map((t) => h('td', { text: t })) : h('td', { class: 'cho', colspan: 4, text: 'chưa xem' })); })));
  const the = () => S.bao && h('div', { class: 'th-the' + (S.bao.ok === true ? ' ok' : S.bao.ok === false ? ' sai' : ''), role: 'status' }, S.bao.ten && h('b', { text: S.bao.ten }), S.bao.chu);
  function renderCard(i, host) {
    const s = steps[i], done = isDone(i), t0 = D.th[0]?.tl?.doan; host.classList.add('hg-card');
    host.append(...[h('div', { class: 'lk-step-head' }, h('span', { class: 'lk-num', text: String(i + 1) }), h('span', { class: 'lk-short', text: s.short })), h('h2', { class: 'lk-q', text: s.q }),
      s.bang && t0 != null && h('div', { class: 'th-the' }, h('b', { text: 'Dự đoán đầu bài của em' }), `${steps[0].viec[0].chon[t0][0]}. `, steps[0].viec[0].chon[t0][1] ? 'Dự đoán này đúng.' : 'Đối chiếu với bảng dưới đây để xem lại.'),
      s.bang && bang(), the(), done && h('div', { class: 'lk-concl' }, h('b', { text: 'Kết luận' }), h('p', { text: s.ket })), h('div', { class: 'lk-cardfoot' }, h('button', { class: 'lk-btn', type: 'button', onclick: () => datLai(i) }, 'Đặt lại bước này'))].filter(Boolean));
    requestAnimationFrame(sync);
  }
  function renderPanel(i, host) {
    const s = steps[i], v = vat(), so = v && mauNuoi(s.nhom, S.lo); /* đầu mục: O₂ hiện tại */
    host.append(...[chuGiai(),
      v && s.nhip && bangPha(), v && !s.nhip && s.nhom !== 'con_trung' && (T(i).xong.dap || S.prog != null) && h('div', { class: 'th-the' }, 'O₂ trong máu đi nuôi cơ thể' + (s.nhom === 'ca' ? ' (sau khi qua mang)' : ''), h('div', { class: 'th-so', style: `color:${css(mauO2(so))}`, text: phanTram(so) })),
      v && h('div', { class: 'th-nut' }, D2 ? null : h('button', { class: 'lk-btn', type: 'button', onclick: () => stage.resetView() }, 'Về góc chính diện'), null),
      s.lo && oLo(), i >= 3 && [h('h3', { class: 'lk-sub', text: 'Bảng so sánh của em' }), bang()], h('p', { class: 'th-nho', text: 'Bốn quả tim không vẽ cùng tỉ lệ. Màu máu là quy ước của sơ đồ. Số O₂ là giả định, chờ đối chiếu sách.' }), h('p', { class: 'th-nho', text: 'Tim người: jalmer, Dreamwasabducted, neshallads (Sketchfab, CC BY 4.0), đã chỉnh sửa.' })].flat().filter(Boolean));
  }
  const bangPha = () => h('table', { class: 'th-bang' }, h('thead', {}, h('tr', {}, ['Pha', 'Thời gian', 'Van nhĩ thất', 'Van động mạch'].map((t) => h('th', { text: t })))), h('tbody', {}, PHA.map((p) => h('tr', { class: S.pha === p.id ? 'is-on' : '' }, h('td', {}, h('b', { text: p.ten })), ...((T().pha || []).includes(p.id) ? [`${(p.den - p.tu).toFixed(1).replace('.', ',')} s`, p.vanNT ? 'mở' : 'đóng', p.vanDM ? 'mở' : 'đóng'] : ['chưa xem', '', '']).map((t) => h('td', { text: t })))), h('tr', {}, h('td', { class: 'th-nho', colspan: 4, text: 'Một nhịp 0,8 s, ứng với 75 lần/phút lúc nghỉ. Mức co trên hình được phóng rõ hơn thật.' }))));
  function oLo() { const chu = h('b', { text: `Máu nghèo O₂ lẫn vào: ${S.lo} %` }), mo = !!T().xong.dap; return h('div', { class: 'th-the' }, chu, h('input', { class: 'th-truot', type: 'range', min: 0, max: LO_TOI_DA, step: 5, value: S.lo, disabled: !mo || null, 'aria-label': 'Phần máu nghèo O₂ lẫn vào qua lỗ thông', onchange: (e) => datLo(+e.target.value), oninput: (e) => { S.lo = +e.target.value; san.moLo(S.lo); chu.textContent = `Máu nghèo O₂ lẫn vào: ${S.lo} %`; nhan(); } }), h('span', { class: 'th-nho', text: mo ? 'Kéo về 0 % để vá lỗ. Đây là tình huống giả định: ngoài đời, lỗ thông mới có thường cho máu chảy từ trái sang phải.' : 'Cho tim đập trước.' })); }
  function cap() { shell.save(); nhan(); tamNoi(); shell.refresh(); shell.rerenderPanel(); }
  function datLai(i) { delete D.th[i]; if (laNhom(i)) D.rows = D.rows.filter((r) => r.nhom !== steps[i].nhom); shell.save(); vao(i); shell.refresh(); shell.rerenderPanel(); }
  function vao(i) {
    Object.assign(S, { i, prog: null, bao: null, lo: 0, tach: 0, chon: null, gan: false, pha: '', cham: true }); tach.dat(0); toastEl.hidden = true; const s = steps[i], v = vat(); san.dat(v ? [v] : THU_TU.map((k) => NHOM[k].vat), s.nhom); if (s.tach && !T().xong.tach) san.ngoai?.(true, true);
    if (v && T(i).xong.dap) san.chay(true); if (s.lo && T(i).xong.lo) { S.lo = LO_BAI; san.moLo(S.lo); } nhan(); tamNoi();
  }
  const sync = bindSafeArea(shell, stage, () => 0); tuckHandles(shell, () => requestAnimationFrame(sync)); san.noi();
  const lab = { proc, act: (_, id, k) => lam(id, k), benches: {}, stage: { onFrame: stage.onFrame }, zoomBy: (k) => san.zoomBy(k), zoomReset: () => san.zoomReset(), zoomPct: () => san.zoomPct(), dragMode: () => san.dragMode(), setWant: (b, i, v) => v };
  zoomBox(lab, stageEl);
  stage.onFrame((dt) => { san.cap(dt); if (S.che !== laGiai()) tamNoi(); if (!dai.el.hidden) { const k = san.nhip(); dai.cap({ tn: k.tn, chay: (S.prog != null || !!T().xong.dap) && !k.dung, cham: S.cham, da: T().pha || [], giay: steps[S.i].nhom === 'thu', ten: tenPha() }); } if (tt > 0 && (tt -= dt) <= 0) toastEl.hidden = true;
    if (S.prog != null) { S.prog += dt / V(S.i, 'dap').giay; if (S.prog >= 1) { S.prog = null; T().xong.dap = true; xong(); cap(); } } });
  return {
    lab, san, state: S, isDone, enter: vao, renderCard, renderPanel,
    mix: { sanRong: true, bid: 'tim', bindScene: (f) => { S.man = f; }, reset: datLai,
      stageHint: (i) => (S.prog != null ? (steps[i].nhip ? 'Nhìn ngăn nào co trước và van nào mở.' : 'Theo dõi màu của dòng máu.') : steps[i].goal),
      chart: (el) => veSoDo(el, () => ({ '3.0': 'ho-kin', '3.1': 'don-kep' })[S.man()] || ''),
      knob: { get: () => null, set() {}, range: () => null, rows: () => D.rows, cur: () => ({}), same: () => false, view: () => null },
      cols: { nhom: ['Nhóm', (r) => NHOM[r.nhom].ten], ngan: ['Tim', (r) => r.ngan], he: ['Hệ', (r) => r.he], vong: ['Vòng', (r) => r.vong], o2: ['O₂ máu đi nuôi cơ thể', (r) => r.o2] } },
  };
}
