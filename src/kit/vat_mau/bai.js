// BỘ MÁY VẬT MẪU · VỎ BÀI DÙNG CHUNG: danh sách việc, câu hỏi, bấm mảnh, bấm hình trả lời, thanh mở, chạy, chọn mức, bảng số. Bài chỉ khai dữ liệu + hàm canh().
// Dùng: taoBai(shell, { steps, san, D2, canh, … }) trả đúng vật bài mà shell/main.js cần. Bài mốc: lessons/s11_bai_tiet. (Bài tim 11-23 có vỏ riêng, chưa chuyển sang.)
//
// VIỆC (steps[i].viec[]): { id, vat, label, kieu, … }. Kiểu có sẵn (KIEU):
//   chon     một câu hỏi, chon: [[chữ, đúng?, lời]]; duDoan: true thì không chấm        nhieu  chọn đủ các ý đúng (dem)
//   vao      bấm mảnh (bam: [mảnh]) hoặc nút chính để bay sang vật khác: bay { den, at, cho, s, ti, nap }; khac: lời khi bấm mảnh khác
//   mo       thanh kéo mở nắp (K.nap), thanh: nhãn thanh, chu: lời khi mở xong            cham   bấm xem đủ các mảnh (manh, dem), máy quay lại gần
//   tim      trả lời bằng bấm vào hình, hoi: [[câu, mảnh | [mảnh…], lời gợi?]]; the: true = gắn thẻ (nhãn thẻ đậu lại trên hình)
//   chay     cho chạy trong giay giây, nhac: lời nhắc                                     muc    chọn mức rồi chạy, cac: [[mã, chữ, lời]], them: mức không tính vào dem, ghi: true = ghi một dòng số liệu
// Bài thêm kiểu mới bằng o.kieu = { ten: { xong, proc?, lam } }.
// canh(i, B) → { vat, chay, vung, nap, bien } mô tả HÌNH của màn theo trạng thái hiện tại; vỏ bài so với hình đang có rồi tự đổi (nạp lại trang cũng ra đúng hình).
// B (bút trạng thái đưa cho mọi hàm của bài): { i, S, T(i), xong(id), ht(id), ds(id), prog(id) → 0–1 | null, viecDang() }
import { h } from '../../shell/shell.js';
import { bindSafeArea, zoomBox, tuckHandles } from '../../shell/labui.js';

export const CSS_BAI = `
.lk-canvas.th-2d { position:absolute; inset:0; width:100%; height:100%; touch-action:none; }
.vm-the { margin:10px 0; padding:10px 12px; border-radius:12px; background:var(--surface-2,#f4f4f8); font-size:14px; line-height:20px; } .vm-the b { display:block; font-size:15px; }
.lk-pb .lk-seg.vm-doc > button { flex:0 0 auto; height:auto; } /* đáp án xếp dọc: mỗi nút cao theo chữ của nó, câu hai dòng không bị cắt chân */
.vm-the.ok { background:#e8f6ee; } .vm-the.sai { background:#fdeeea; }
.vm-nho { font-size:12px; line-height:17px; color:var(--muted,#525b6e); margin:8px 0 0; }
.vm-bang { width:100%; border-collapse:collapse; font-size:13px; line-height:18px; margin:6px 0 10px; } .vm-bang th, .vm-bang td { text-align:left; vertical-align:top; padding:6px 5px; border-bottom:1px solid var(--border,#dddce7); } .vm-bang tr.is-on td { background:#efecff; }
.vm-dai { position:absolute; left:50%; bottom:12px; transform:translateX(-50%); width:min(460px,calc(100% - 28px)); box-sizing:border-box; display:flex; align-items:center; gap:12px; padding:8px 14px; border-radius:16px; background:#f5f4f7; color:#2b2940; box-shadow:0 6px 20px rgba(30,30,60,.16); z-index:4; font:600 13px "IBM Plex Sans",system-ui,sans-serif; }
.vm-dai output { width:46px; text-align:right; font:600 13px "IBM Plex Mono",monospace; } .vm-dai input { accent-color:var(--accent,#5b4ee6); flex:1; min-width:0; height:44px; }
.vm-hoi { position:absolute; left:50%; top:62px; transform:translateX(-50%); width:max-content; max-width:calc(100% - 40px); box-sizing:border-box; padding:9px 16px; border-radius:14px; background:#2f2a6b; color:#fff; font:600 15px/20px "IBM Plex Sans",system-ui,sans-serif; z-index:4; } .vm-hoi { text-align:center; box-shadow:0 0 0 2px #c6ff2e; } .vm-hoi small { display:block; font:600 13px/18px "IBM Plex Sans",system-ui,sans-serif; color:#d6ff6b; } .vm-hoi.nhay { animation:vm-nhay .45s ease 3; } @keyframes vm-nhay { 50% { box-shadow:0 0 0 7px rgba(198,255,46,.55); } } @media (prefers-reduced-motion:reduce) { .vm-hoi.nhay { animation:none; } }
.vm-cau { margin:10px 0; padding:10px 12px; border-radius:12px; border:2px solid var(--accent,#5b4ee6); font-size:15px; line-height:21px; font-weight:600; } .vm-cau small { display:block; font-size:13px; line-height:18px; color:var(--accent,#5b4ee6); }
.vm-ve { position:absolute; left:12px; top:62px; z-index:4; min-height:40px; padding:0 14px; border:0; border-radius:14px; background:#fff; color:#2b2940; font:600 14px "IBM Plex Sans",system-ui,sans-serif; box-shadow:0 4px 14px rgba(30,30,60,.16); cursor:pointer; }
.lk-stage.vm-san .lk-btn.lk-reset { left:auto; right:12px; top:auto; bottom:84px; } /* khung hẹp: góc dưới phải; khung rộng nút nằm trong cụm phóng to */
.vm-dai[hidden], .vm-hoi[hidden], .vm-ve[hidden] { display:none; }
.vm-mr { margin:12px 0; border:1px solid var(--border,#dddce7); border-radius:12px; padding:0 12px; } .vm-mr summary { min-height:44px; display:flex; align-items:center; gap:8px; cursor:pointer; font-weight:600; font-size:14px; } .vm-mr[open] { padding-bottom:12px; } .vm-mr em { font:600 12px "IBM Plex Sans",system-ui,sans-serif; padding:2px 8px; border-radius:8px; background:#fff3d6; color:#7a5200; }
`;
const mang = (x) => (Array.isArray(x) ? x : [x]);
/* Mỗi kiểu việc: xong(v, t) đã đủ chưa · proc(v, t, x, done) thêm lựa chọn cho danh sách việc · lam(v, k, M) khi bấm nút · bam(v, vat, mảnh, M) khi bấm hình (trả true nếu đã xử) */
export const KIEU = {
  chon: {
    xong: (v, t) => { const a = t.tl[v.id]; return a != null && (!!v.duDoan || !!v.chon[a][1]); },
    proc: (v, t, x, done) => { x.options = v.chon.map((c, k) => ({ k, label: c[0], on: t.tl[v.id] === k })); if (t.tl[v.id] != null && !v.duDoan) x.verdict = done ? 'ok' : 'miss'; },
    lam: (v, k, M) => { if (k == null) return; M.t.tl[v.id] = k; const c = v.chon[k]; if (!v.duDoan) M.bao({ ok: !!c[1], chu: c[2] }); else M.bao({ chu: 'Đã ghi dự đoán. Cuối bài em sẽ đối chiếu lại.' }); },
  },
  nhieu: {
    xong: (v, t) => (t.ds[v.id] || []).length >= v.dem,
    proc: (v, t, x) => { x.options = v.chon.map((c, k) => ({ k, label: c[0], on: (t.ds[v.id] || []).includes(k) })); },
    lam: (v, k, M) => { if (k == null) return; const c = v.chon[k], L = (M.t.ds[v.id] ||= []); if (!c[1]) { M.bao({ ok: false, chu: c[2] }); return; } if (!L.includes(k)) L.push(k); M.bao({ ok: true, chu: L.length >= v.dem ? 'Đủ rồi. ' + (v.dap || '') : `Đúng. Còn ${v.dem - L.length} ý nữa.` }); },
  },
  vao: {
    xong: (v, t) => !!t.xong[v.id],
    lam: (v, k, M) => { M.t.xong[v.id] = true; M.bay(v.bay); },
    bam: (v, vat, id, M) => { if (!v.bam) return false; if (v.bam.includes(id)) M.lam(v.id); else M.bao({ chu: v.khac?.[id] || `${M.ten(vat, id)}. ${v.label}.` }); return true; },
  },
  mo: {
    xong: (v, t) => !!t.xong[v.id],
    lam: (v, k, M) => { M.t.xong[v.id] = true; M.S.nap = 1; M.bao({ chu: v.chu }); },
    bam: (v, vat, id, M) => { M.nhac('Kéo thanh dưới hình, hoặc bấm nút chính để mở.'); return true; },
  },
  cham: {
    xong: (v, t) => (t.ds[v.id] || []).length >= v.dem,
    lam: (v, k, M) => { M.xemCa(); M.nhay(); },
    bam: (v, vat, id, M) => { const L = (M.t.ds[v.id] ||= []); if (v.manh.includes(id) && !L.includes(id)) L.push(id); M.xemGan(vat, id); return true; },
  },
  tim: {
    xong: (v, t) => (t.ds[v.id] || []).length >= v.dem,
    lam: (v, k, M) => { M.xemCa(); M.nhay(); },
    bam: (v, vat, id, M) => { const L = (M.t.ds[v.id] ||= []), q = v.hoi[L.length], d = mang(q[1]), dung = d.includes(id); if (dung) L.push(id); M.S.chon = dung && !v.the ? id : null; M.bao({ ok: dung, ten: dung ? `Đúng: ${M.ten(vat, id)}` : `Đó là ${M.ten(vat, id).toLowerCase()}`, chu: M.viec(vat, id) + (dung ? '' : ' Thử lại nhé.') }); return true; },
  },
  chay: {
    xong: (v, t) => !!t.xong[v.id],
    lam: (v, k, M) => { M.chay(v, null); if (v.nhac) M.bao({ chu: v.nhac }); },
  },
  muc: {
    xong: (v, t) => (t.ds[v.id] || []).filter((k) => v.cac.some((c) => c[0] === k)).length >= v.dem,
    proc: (v, t, x) => { x.options = [...v.cac, ...(v.them || [])].map(([k, chu]) => ({ k, label: chu, on: t.ht[v.id] === k })); },
    lam: (v, k, M) => { if (k == null) return; M.t.ht[v.id] = k; const c = [...v.cac, ...(v.them || [])].find((q) => q[0] === k), L = (M.t.ds[v.id] ||= []); if (c[2]) M.bao({ ten: c[1].replace(/^\d /, ''), chu: c[2] }); if (v.giay) M.chay(v, k); else if (!L.includes(k)) L.push(k); },
  },
};

export function taoBai(shell, o) {
  const { steps, san, canh } = o, MANH = o.manh, KV = { ...KIEU, ...(o.kieu || {}) }, stageEl = shell.els.stage, stage = san.stage, D = shell.state.data;
  stageEl.classList.add('vm-san'); stageEl.closest('.lk').classList.add('is-v3'); if (!document.getElementById('vm-css')) document.head.append(h('style', { id: 'vm-css', text: CSS_BAI + (o.css || '') }));
  if (D.vmBan !== (o.ban || 1)) { D.vmBan = o.ban || 1; D.vm = {}; D.rows = []; } D.vm ||= {}; D.rows ||= [];
  const S = { i: 0, prog: null, bao: null, chon: null, gan: false, nap: null, vat: null, khoa: '', doi: 0, man: () => '' }; /* trạng thái hình, không lưu */
  const T = (i = S.i) => { const t = (D.vm[i] ||= {}); t.tl ||= {}; t.xong ||= {}; t.ds ||= {}; t.ht ||= {}; return t; }, V = (id, i = S.i) => steps[i].viec.find((v) => v.id === id), kv = (v) => KV[v.kieu || 'chon'];
  const xongViec = (i, v) => kv(v).xong(v, T(i)), isDone = (i) => steps[i].viec.every((v) => xongViec(i, v)), viecDang = (i = S.i) => steps[i].viec.find((v) => !xongViec(i, v)) || null;
  const B = { S, T, get i() { return S.i; }, xong: (id, i = S.i) => xongViec(i, V(id, i)), ht: (id, i = S.i) => T(i).ht[id], ds: (id, i = S.i) => T(i).ds[id] || [], prog: (id) => (S.prog && S.prog.id === id ? S.prog.t : null), viecDang, san };

  // ---------- Tấm nổi ----------
  const veChuan = h('button', { class: 'lk-btn lk-reset', type: 'button', hidden: true, onclick: () => stage.resetView?.() }, '⟲ Về góc chuẩn'), toastEl = h('div', { class: 'lk-toast', hidden: true, role: 'status' });
  const hoiEl = h('div', { class: 'vm-hoi', hidden: true, role: 'status', 'data-ne': 'câu hỏi trên hình' }), veCa = h('button', { class: 'vm-ve', type: 'button', hidden: true, 'data-ne': 'nút xem cả hình', onclick: () => { xemCa(); S.bao = null; cap(); } }, '← Xem cả hình');
  const ra = h('output', { text: '0 %' }), keo = h('input', { type: 'range', min: 0, max: 100, step: 1, value: 0, 'aria-label': 'Mở vật', oninput: () => { S.nap = +keo.value / 100; ra.textContent = keo.value + ' %'; san.moNap(S.nap); }, onchange: () => { const v = viecDang(); if (S.nap >= 0.6 && v?.kieu === 'mo') M.lam(v.id); else { dung(); } } }), nhanKeo = h('label', {}), dai = h('div', { class: 'vm-dai', hidden: true }, nhanKeo, keo, ra);
  stageEl.append(veChuan, toastEl, hoiEl, veCa, dai); (o.tam || []).forEach((el) => stageEl.append(el));
  let tt = 0; const nhac = (s) => { toastEl.textContent = s; toastEl.hidden = !s; tt = 5; }; /* khung 3D coi mọi lần nhấn chuột là "đã xoay"; ở đây chỉ nhận khi máy quay dời thật, còn bấm một cái vào hình thì trả về khung chuẩn */
  let nhan0 = null, daXoay = false; const cam = () => stage.camera?.position.clone(), datXoay = (b) => { daXoay = b; veChuan.hidden = !b; };
  stage.setMoveHandler?.((m) => { if (!m) datXoay(false); else if (!nhan0) datXoay(true); });
  stageEl.addEventListener('pointerdown', () => { nhan0 = stage.camera ? { p: cam(), xoay: daXoay } : null; }, true); window.addEventListener('pointerup', () => { const x = nhan0; nhan0 = null; if (!x || x.xoay) return; if (cam().distanceTo(x.p) > 0.004) datXoay(true); else stage.resetView(); }, true);
  /* câu đang chờ trả lời BẰNG BẤM HÌNH: [dòng nhỏ nói phải làm gì, câu hỏi]. Hiện cả trên hình lẫn trong thẻ Hướng dẫn */
  const cauHoi = () => { const v = viecDang(); if (!v || S.doi || S.prog || san.dangBay()) return null; const n = B.ds(v.id).length; return v.kieu === 'tim' ? [`Câu ${n + 1}/${v.dem} · Bấm vào hình để trả lời`, v.hoi[n][0]] : v.kieu === 'cham' ? [`Đã xem ${n}/${v.dem} · Bấm vào hình`, v.moi || 'Bấm vào từng phần để xem gần'] : v.kieu === 'vao' && v.bam && S.vat === v.vat ? ['Làm ngay trên hình', v.label] : null; };
  const nhay = () => { hoiEl.classList.remove('nhay'); void hoiEl.offsetWidth; hoiEl.classList.add('nhay'); };
  function tamNoi() {
    const q = cauHoi(), mo = steps[S.i].viec.find((x) => x.kieu === 'mo'), truoc = dai.hidden; veCa.hidden = !S.gan; hoiEl.hidden = !q || S.gan; if (q) hoiEl.replaceChildren(h('small', { text: q[0] }), q[1]);
    dai.hidden = !mo || S.vat !== mo.vat || S.gan || !!san.dangBay() || (!!mo.cho && !B.xong(mo.id) && viecDang() !== mo); /* cho: chưa tới việc mở thì chưa hiện thanh kéo */ if (mo) nhanKeo.textContent = mo.thanh; if (!dai.hidden) { const x = Math.round((S.nap ?? 0) * 100); if (document.activeElement !== keo || S.nap === 1) { keo.value = x; ra.textContent = x + ' %'; } }
    o.moi?.(B); if (truoc !== dai.hidden) requestAnimationFrame(sync);
  }
  /* o.docDai: lựa chọn dài ở bảng phải xếp mỗi lựa chọn một dòng, không ép thành cột hẹp. Đánh dấu ngay khi bảng vẽ lại, trước khi hiện ra */
  if (o.docDai) { const goc = stageEl.closest('.lk'), danh = () => goc.querySelectorAll('.lk-pb .lk-seg').forEach((e) => { const b = [...e.children], dai = Math.max(0, ...b.map((x) => x.textContent.length)); e.classList.toggle('vm-doc', b.length * dai > 45); }); new MutationObserver(danh).observe(goc, { childList: true, subtree: true }); }
  // ---------- Hình: đưa sân khấu về đúng mô tả của canh() ----------
  function dung(ngay) {
    if (san.dangBay()) return; const c = canh(S.i, B); if (ngay || c.vat !== S.vat) { S.vat = c.vat; S.khoa = ''; S.gan = false; S.chon = null; S.nap = null; san.dat([c.vat], S.i); }
    const nap = c.nap ?? 1; if (S.nap == null) { S.nap = nap; san.moNap(nap, true); } else if (nap === 1 && S.nap < 1 && !(document.activeElement === keo && keo.matches(':active'))) { S.nap = 1; } if (san.dangNap() !== S.nap) san.moNap(S.nap);
    const k = JSON.stringify([c.bien, c.vung, c.chay]); if (k === S.khoa) return; S.khoa = k; if (c.bien) san.bien(c.bien); san.vung(c.vung || null); san.chay(!!c.chay); nhan();
  }
  function nhan() { if (san.dangBay()) return; const v = S.vat, ds = (o.nhan?.(B) || []).map((x) => (typeof x === 'string' ? { id: x } : x)).filter((x) => MANH[v][x.id] || x.at); if (S.chon && MANH[v][S.chon] && !ds.some((x) => x.id === S.chon)) ds.push({ id: S.chon }); san.nhan(ds.map((x) => { const m = MANH[v][x.id]; return { id: x.ma || x.id, vat: v, text: x.text || m.ten, at: x.at || m.at, y: x.y ?? -0.1, mau: x.mau || m.mau, manh: m ? x.id : null, sang: S.chon === x.id || !!x.sang, phu: !!x.phu && S.chon !== x.id /* nhãn phụ: khung chật thì được bớt (chỉ dùng khi K.chiDan) */ }; })); }
  const xemCa = () => { S.gan = false; S.chon = null; san.chon(null); };
  const M = { S, get t() { return T(); }, nhac, nhay: () => { tamNoi(); nhay(); }, xemCa, ten: (v, id) => MANH[v][id]?.ten || o.tenPhu?.[id]?.[0] || id, viec: (v, id) => MANH[v][id]?.viec || o.tenPhu?.[id]?.[1] || '', bao: (b) => { S.bao = b; }, lam: (id, k) => lam(id, k),
    chay: (v, k) => { S.prog = { id: v.id, k, t: 0, giay: v.giay || 6 }; }, xemGan: (v, id) => { if (S.gan && S.chon === id) { xemCa(); S.bao = null; return; } S.chon = id; S.gan = true; san.chon(id, true); S.bao = { ten: MANH[v][id].ten, chu: MANH[v][id].viec }; },
    bay: (b) => { xemCa(); S.bao = null; S.vat = b.den; S.khoa = ''; S.nap = null; san.bay(b.den, b, S.i, () => { dung(); cap(); }); if (b.nap != null) { S.nap = b.nap; san.moNap(b.nap, true); } } };
  // ---------- Danh sách việc cho khung MIX ----------
  function proc() {
    let mo = true; const ban = !!S.prog || san.dangBay(), t = T(), L = steps[S.i].viec.map((v, k) => { const done = xongViec(S.i, v), x = { id: v.id, n: k + 1, label: v.label + (v.dem > 1 ? ` (${Math.min(v.dem, (t.ds[v.id] || []).length)}/${v.dem})` : ''), done, can: (mo || done) && !ban && !(done && v.kieu === 'vao'), next: mo && !done }; kv(v).proc?.(v, t, x, done); if (!done) mo = false; return x; }); return { steps: L, busy: ban };
  }
  function lam(id, k) { const v = V(id); if (!v || S.prog || san.dangBay()) return; const doiCau = v.kieu !== 'cham'; if (S.gan && doiCau) xemCa(); S.bao = null; kv(v).lam(v, k, M); xongBuoc(v); cap(); }
  function xongBuoc(v) { /* việc kế ở vật khác: cho học sinh đọc lời đáp rồi mới đổi hình */ if (v.kieu === 'vao') return; if (xongViec(S.i, v)) { o.khiXong?.(v, B); const kia = viecDang(); if (kia && kia.vat !== S.vat && kia.kieu !== 'vao') S.doi = 2.2; } }
  san.onPick = (vat, id) => {
    if (S.prog || san.dangBay() || S.doi) return; const v = viecDang();
    if (v && v.vat === vat && kv(v).bam && !(v.kieu === 'tim' && S.gan)) { if (kv(v).bam(v, vat, id, M)) { xongBuoc(v); cap(); return; } }
    if (!MANH[vat][id]) return; const cham = steps[S.i].viec.some((x) => x.kieu === 'cham' && x.vat === vat); if (cham) M.xemGan(vat, id); else { S.chon = S.chon === id ? null : id; san.chon(S.chon); S.bao = S.chon ? { ten: M.ten(vat, id), chu: M.viec(vat, id) } : null; } cap();
  };
  /* bấm vào sơ đồ phụ của bài (thứ không nằm trong mô hình 3D) */
  const bamPhu = (id) => { const v = viecDang(); if (S.prog || S.doi) return; if (v && kv(v).bam) { kv(v).bam(v, S.vat, id, M); xongBuoc(v); } else S.bao = { ten: M.ten(S.vat, id), chu: M.viec(S.vat, id) }; cap(); };

  // ---------- Thẻ trái, bảng phải ----------
  const the = () => S.bao && (S.bao.chu || S.bao.ten) && h('div', { class: 'vm-the' + (S.bao.ok === true ? ' ok' : S.bao.ok === false ? ' sai' : ''), role: 'status' }, S.bao.ten && h('b', { text: S.bao.ten }), S.bao.chu);
  const cauThe = () => { const q = cauHoi(); return q && h('div', { class: 'vm-cau' }, h('small', { text: q[0] }), q[1]); };
  function renderCard(i, host) {
    const s = steps[i]; host.classList.add('hg-card');
    host.append(...[h('div', { class: 'lk-step-head' }, h('span', { class: 'lk-num', text: String(i + 1) }), h('span', { class: 'lk-short', text: s.short })), h('h2', { class: 'lk-q', text: s.q }), the(), cauThe(), ...(s.doc || []).map((d) => h('p', { class: 'vm-the', text: d })), ...mang(o.theBai?.(i, B) || []), isDone(i) && h('div', { class: 'lk-concl' }, h('b', { text: 'Kết luận' }), h('p', { text: s.ket })), ...mang(o.moRong?.(i, B) || []), h('div', { class: 'lk-cardfoot' }, h('button', { class: 'lk-btn', type: 'button', onclick: () => datLai(i) }, 'Đặt lại bước này'))].filter(Boolean)); requestAnimationFrame(sync);
  }
  const renderPanel = (i, host) => host.append(...mang(o.bang?.(i, B) || []).filter(Boolean));
  function cap() { shell.save(); dung(); nhan(); tamNoi(); shell.refresh(); shell.rerenderPanel(); }
  function datLai(i) { delete D.vm[i]; D.rows = D.rows.filter((r) => r.step !== i); o.khiDatLai?.(i, B); shell.save(); vao(i); shell.refresh(); shell.rerenderPanel(); }
  function vao(i) { Object.assign(S, { i, prog: null, bao: null, chon: null, gan: false, nap: null, doi: 0, vat: null }); toastEl.hidden = true; dung(true); nhan(); tamNoi(); }
  const sync = bindSafeArea(shell, stage, () => 0); tuckHandles(shell, () => requestAnimationFrame(sync)); san.noi();
  const lab = { proc, act: (_, id, k) => lam(id, k), benches: {}, stage: { onFrame: stage.onFrame }, zoomBy: (k) => san.zoomBy(k), zoomReset: () => san.zoomReset(), zoomPct: () => san.zoomPct(), dragMode: () => san.dragMode(), setWant: (b, i, v) => v }; zoomBox(lab, stageEl);
  stage.onFrame((dt) => {
    san.cap(dt); if (tt > 0 && (tt -= dt) <= 0) toastEl.hidden = true; if (S.doi > 0 && (S.doi -= dt) <= 0) { S.doi = 0; cap(); }
    if (S.prog) { const p = S.prog; p.t += dt / p.giay; if (p.t >= 1) { const v = V(p.id), t = T(); S.prog = null; if (v.kieu === 'muc') { const L = (t.ds[v.id] ||= []); if (!L.includes(p.k)) L.push(p.k); if (v.ghi && o.dong) { const r = o.dong(v, p.k, B); D.rows = D.rows.filter((x) => !(x.step === S.i && x.khoa === p.k)); D.rows.push({ id: Math.max(0, ...D.rows.map((x) => x.id)) + 1, step: S.i, khoa: p.k, ...r }); } } else t.xong[v.id] = true; xongBuoc(v); cap(); } else dung(); }
    o.moiKhung?.(dt, B); if ((dem -= dt) <= 0) { dem = 0.4; neNhac(); }
  });
  /* tên phần dài (hoặc nở hai dòng ở tab khác) đè lên dòng nhắc "Kéo để xoay": ẩn dòng nhắc lúc đó. Khung mix.js chưa tự né */
  let dem = 0; function neNhac() { const a = stageEl.querySelector('.lk-zm-hint'), c = stageEl.querySelector('.mx-chip'); if (!a || !c) return; const p = a.getBoundingClientRect(), q = c.getBoundingClientRect(); a.style.visibility = p.width && q.width && p.left < q.right + 4 && p.top < q.bottom && p.bottom > q.top ? 'hidden' : ''; }
  return { lab, san, state: S, but: B, bamPhu, cap, isDone, enter: vao, renderCard, renderPanel,
    mix: { sanRong: true, bid: 'vat', bindScene: (f) => { S.man = f; }, reset: datLai, stageHint: (i) => (S.prog ? V(S.prog.id).nhac || 'Theo dõi trên hình.' : steps[i].goal), knob: { get: () => null, set() {}, range: () => null, rows: () => D.rows, cur: () => ({}), same: () => false, view: () => null }, cols: o.cols } };
}
