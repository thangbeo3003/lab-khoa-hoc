// BỘ QA ĐI BÀI SA BÀN (30/11/2026, TK2-001): mở bài khung MIX trong khung ẩn đúng cỡ, tự đi HẾT lộ trình như học sinh, ghi từng màn.
// Dùng qua trang qa_sa_ban.html?bai=CHEM11-04&mode=2d|3d&w=1440&h=900. Dựa trên moTrang của tu_kiem.js (khung ẩn, gom requestAnimationFrame, cho thời gian trôi).
// Mỗi lượt: câu hỏi đang mở thì chọn đáp án đúng (lấy từ MIX của bài, khớp theo chữ); không thì bấm nút chính .mx-run-main; rồi cho thời gian trôi tới khi bàn rảnh.
// Nút chính không làm được (màn Xem: "Xem trên sân khấu") thì làm thao tác chung trên sân khấu: 3D xoay máy quay, 2D chạm một món.
// Bấm mãi không tiến (3 lần cùng trạng thái) thì: kế hoạch phụ của bài (lessons/<bài>/qa.js nếu có) → thao tác chung → thử từng việc còn làm được trong danh sách việc;
// màn đó ghi "kẹt nút chính". Màn Thực tế (mở trang khác) không đi ở đây: coi như xong bằng tiến độ giả (tt=gia, mặc định) để tới được Tổng kết bài; kiểm riêng bằng kiem.html.
// Tiến độ bài đang lưu trên máy được sao lại trước khi đi và TRẢ VỀ sau khi đi xong.
// Thời gian trong khung bài là GIỜ ẢO: setTimeout/setInterval của khung được gom lại và chỉ chạy khi bộ kiểm cho thời gian trôi, nên tab nền (hẹn giờ bị hãm) vẫn đi nhanh.
import { moTrang, luuTienDo, traTienDo } from './tu_kiem.js';
import { chonDapAn, timKiHieu, tongHop } from './qa_luat.js';

const KEY = 'lab_khoa_hoc:';
export const THU_MUC = { 'CHEM12-03':'h12_an_mon', 'CHEM11-16':'h11_mua_acid', 'CHEM10-08': 'h10_khoi_pho_ke', 'CHEM11-04': 'h11_ammonia', 'CHEM12-38': 'h12_nhiet_luyen', 'CHEM10-05': 'h10_nhom_halogen' };
const nhuong = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); });

// ---------- Phần thuần (thử được bằng Node: qa_sa_ban.test.mjs) ----------
// Danh sách màn của lộ trình, theo thứ tự đi
export function dsMan(MIX) {
  const out = [];
  MIX.parts.forEach((P, pi) => P.scenes.forEach((sc, mi) => out.push({ sid: pi + '.' + mi, pi, mi, sc, ten: `${pi + 1}.${mi + 1} ${P.name} · ${sc.n}`, boQua: !!sc.mode })));
  return out;
}
// Màn đang mở, đọc từ chip ngữ cảnh trên sân khấu: "Phần 2: Tiến hành thí nghiệm" và tên màn
export function viTri(MIX, chuPhan, chuMan) {
  const m = /Phần\s+(\d+)/.exec(chuPhan || ''); if (!m) return null;
  const pi = Number(m[1]) - 1, P = MIX.parts[pi]; if (!P) return null;
  const mi = P.scenes.findIndex((sc) => sc.n === String(chuMan || '').trim());
  return mi < 0 ? null : { pi, mi, sid: pi + '.' + mi, sc: P.scenes[mi] };
}
// Nút chính đang mời làm gì (chữ của nút, mix.js nextOf)
export function dichNut(MIX, nhan) {
  const t = String(nhan || '').trim();
  if (t === 'Tổng kết bài') return { kieu: 'tong_ket' };
  if (t === 'Trả lời câu hỏi kết luận') return { kieu: 'tra_loi' };
  if (t === 'Đã hiểu, đánh dấu xong') return { kieu: 'giai' };
  if (t === 'Xem chốt phần') return { kieu: 'chot' };
  if (/^Đang chạy/.test(t)) return { kieu: 'dang_chay' };
  let m = /^Sang phần (\d+):/.exec(t);
  if (m) { const pi = Number(m[1]) - 1, P = MIX.parts[pi]; return { kieu: 'sang_phan', pi, mi: 0, sc: P && P.scenes[0] }; }
  if (/^Tiếp: lượt /.test(t)) return { kieu: 'luot' };
  m = /^Tiếp: (.+)$/.exec(t);
  if (m) { for (let pi = 0; pi < MIX.parts.length; pi++) { const mi = MIX.parts[pi].scenes.findIndex((sc) => sc.n === m[1].trim()); if (mi >= 0) return { kieu: 'tiep_man', pi, mi, sc: MIX.parts[pi].scenes[mi] }; } return { kieu: 'tiep' }; }
  return { kieu: 'viec' };
}
// Giờ ảo cho một cửa sổ: thay setTimeout/setInterval của nó bằng hàng đợi; troi(ms) chạy các hẹn đã tới giờ theo đúng thứ tự
export function gioAo(win, errs = []) {
  const q = new Map(), that = { ct: win.clearTimeout.bind(win), ci: win.clearInterval.bind(win) }; let id = 1e7, now = 0;
  win.setTimeout = (fn, ms = 0, ...a) => { const k = ++id; q.set(k, { fn, due: now + Math.max(0, Number(ms) || 0), a }); return k; };
  win.setInterval = (fn, ms = 0, ...a) => { const k = ++id, every = Math.max(16, Number(ms) || 0); q.set(k, { fn, due: now + every, a, every }); return k; };
  win.clearTimeout = (k) => { if (q.has(k)) q.delete(k); else that.ct(k); };
  win.clearInterval = (k) => { if (q.has(k)) q.delete(k); else that.ci(k); };
  function troi(ms) {
    const end = now + ms;
    for (let guard = 0; guard < 2000; guard++) {
      let best = null; for (const [k, t] of q) if (t.due <= end && (!best || t.due < best[1].due)) best = [k, t];
      if (!best) break;
      const [k, t] = best; now = Math.max(now, t.due); if (t.every) t.due = now + t.every; else q.delete(k);
      if (typeof t.fn === 'function') { try { t.fn(...t.a); } catch (e) { errs.push('hẹn giờ: ' + String(e && e.message).slice(0, 140)); } }
    }
    now = end;
  }
  return { troi, con: () => q.size, bay: () => now };
}

// ---------- Đi một bài ở một mode và một cỡ khung ----------
// opts: { bai, mode, w, h, dir, max = 80, tt = 'gia', onMan(rec), onBuoc(text) } → { bai, mode, w, h, mans: [...], tong, dat, dung, tongKet }
export async function diBai({ bai, mode = '2d', w = 1440, h = 900, dir = THU_MUC[bai], max = 80, tt = 'gia', voLo, canhLo, canh, hinh, onBuoc = null } = {}) {
  if (!dir) throw new Error('Chưa biết thư mục của bài ' + bai + ' (thêm vào THU_MUC hoặc truyền &dir=)');
  const bak = luuTienDo(), out = { bai, mode, w, h, mans: [], dung: '', tongKet: false, bam: 0 };
  let P = null;
  try {
    // đi từ đầu: bỏ tiến độ của bài (đã sao lại ở bak)
    [KEY + dir, KEY + dir + '_thuc_te'].forEach((k) => { try { localStorage.removeItem(k); } catch { /* bỏ qua */ } });
    const query = new URLSearchParams({ bai, mode });
    if (bai === 'CHEM12-38' && mode === '3d') {
      if (voLo) query.set('vo-lo', voLo); /* 02/12: bản Blender và cảnh ngoài trời là mặc định, nên cần truyền được cả 'cu' để đi bản dựng bằng mã */
      if (canhLo) query.set('canh-lo', canhLo);
    }
    if (canh) query.set('canh', canh); /* 03/12: cảnh ngoài trời chung của bài dựng bằng mã (&canh=ngoai-troi), áp cho mọi bài; 2D bỏ qua tham số này */
    if (mode === '3d' && hinh) query.set('hinh', hinh);
    out.url = './index.html?' + query;
    P = await moTrang(out.url, w, h);
    if (!P.ready) { out.dung = 'TRANG KHÔNG MỞ ĐƯỢC'; out.mans.push({ sid: '-', ten: 'Mở trang', toi: false, xong: false, loi: P.errs.slice(), chuDe: [], kiHieu: [], che: [], cheSo: [], cheCanh: [], ghiChu: [] }); return ket(out); }
    const win = P.win, doc = P.doc, T = gioAo(win, P.errs), L = () => P.lab(), lesson = win.__lab.lesson, hook = lesson.mix || {};
    const bidOf = () => (typeof hook.bid === 'function' ? hook.bid() : hook.bid);
    // MIX của bài: nạp ngay trong khung bài (cùng importmap, cùng bản module đang chạy)
    const GA = await new win.Function('u', 'return import(u)')(new URL(`./src/lessons/${dir}/giao_an.js`, win.location.href).href);
    const MIX = GA.MIX; if (!MIX) { out.dung = 'Bài không khai MIX (chưa dùng khung 5 vùng)'; return ket(out); }
    const KH = await import(new URL(`../lessons/${dir}/qa.js`, import.meta.url).href).then((m) => m.QA || {}, () => ({})); /* kế hoạch phụ của bài, có thì dùng */
    const DS = dsMan(MIX), rec = {};
    DS.forEach((m) => { rec[m.sid] = { sid: m.sid, ten: m.ten, boQua: m.boQua, toi: false, xong: false, bam: 0, loi: [], chuDe: [], chuAn: [], kiHieu: [], che: [], cheSo: [], cheCanh: [], toast: [], ghiChu: [], ngang: 0, ket: false }; });
    const TK = { sid: 'tk', ten: 'Tổng kết bài', toi: false, xong: false, bam: 0, loi: [], chuDe: [], chuAn: [], kiHieu: [], che: [], cheSo: [], cheCanh: [], toast: [], ghiChu: [], ngang: 0 };
    // Thực tế coi như xong (trang kia đọc D.mix.xong của trang này và ngược lại, mix.js otherKey)
    const ttSid = DS.find((m) => m.boQua);
    if (ttSid) { if (tt === 'gia') { try { localStorage.setItem(KEY + dir + '_thuc_te', JSON.stringify({ step: 0, revealed: [], data: { mix: { xong: { [ttSid.sid]: true } } } })); } catch { /* bỏ qua */ } rec[ttSid.sid].ghiChu.push('Màn Thực tế mở trang khác: không đi ở đây, coi như xong (tiến độ giả, tt=gia). Kiểm riêng: kiem.html?bai=' + bai + '&mode=thuc-te'); } else rec[ttSid.sid].ghiChu.push('Màn Thực tế mở trang khác: không đi ở đây (tt=bo), nên không tới được Tổng kết bài.'); }

    // --- cho thời gian trôi: khung hình (moTrang.pump) cùng giờ ảo, 6 khung = 200 ms ---
    async function troi(n) { for (let k = 0; k < n; k += 6) { await P.pump(6); T.troi(200); } }
    const nut = () => doc.querySelector('.mx-run-main');
    function ban() {
      const B0 = L(); if (B0 && B0.benches) for (const B of Object.values(B0.benches)) if ((B.seq && B.seq.busy && B.seq.busy()) || (B.run && !B.run.done) || B.rinsing) return true;
      const b = nut(); if (b && /^Đang chạy/.test(b.textContent.trim())) return true;
      const p = doc.querySelector('.lk-panel'); return !!p && /Đang thao tác|Đang phản ứng/.test(p.innerText);
    }
    async function settle() {
      await troi(24); let k = 0; while (ban() && k < 6000) { await troi(30); k += 30; }
      win.dispatchEvent(new win.Event('resize')); /* nút chính soát "đang chạy" bằng setInterval thật (đã đăng kí trước khi đổi giờ ảo): gọi vẽ lại */
      await troi(36); return k < 6000;
    }
    const hoiQA = () => ({ win, doc, lab: L(), mode, bid: bidOf(), troi, settle, D: win.__lab.shell.state.data });

    // --- đọc trạng thái ---
    function viTriNay() { const b = doc.querySelector('.mx-chip b'), e = doc.querySelector('.mx-chip em'); return viTri(MIX, b && b.textContent, e && e.textContent); }
    const xongNay = () => { const p = doc.querySelector('.mx-run .mx-pill'); return !!p && p.classList.contains('is-done'); };
    let errSeen = 0;
    function thuThap(R) {
      if (P.errs.length > errSeen) { R.loi.push(...P.errs.slice(errSeen)); errSeen = P.errs.length; }
      const t = doc.querySelector('.lk-toast'); if (t && !t.hidden) { const s = t.innerText.replace(/\s+/g, ' ').trim(); if (s && R.toast[R.toast.length - 1] !== s) R.toast.push(s); }
      R.ngang = Math.max(R.ngang, doc.documentElement.scrollWidth - win.innerWidth);
      const chu = [doc.body.innerText];
      if (mode === '2d') {
        try { const K = win.__kiemChu ? win.__kiemChu() : {}; for (const [canh, ds] of Object.entries(K)) ds.forEach((e) => { const s = canh + ': ' + e; if (!R.chuDe.includes(s)) R.chuDe.push(s); }); } catch (e) { R.loi.push('__kiemChu: ' + e.message); }
        try { const A = win.__chuAn ? win.__chuAn() : {}; for (const [canh, ds] of Object.entries(A)) ds.forEach((e) => { const s = canh + ': ' + e; if (!R.chuAn.includes(s)) R.chuAn.push(s); }); } catch { /* bỏ qua */ }
        try { Object.values(win.__kiemChuCanh || {}).forEach((g) => (g.nhan || []).forEach((n) => chu.push(n.s))); } catch { /* bỏ qua */ }
      }
      for (const k of timKiHieu(chu.join('\n'))) if (!R.kiHieu.includes(k.tok)) R.kiHieu.push(k.tok);
    }
    // E12 (GUIDE_SA_BAN mục 3b luật 3): tấm nổi ở góc không đẩy khung hình ra, nên bài không được đặt món cao ngay dưới tấm.
    // Đọc hai lần cách nhau một nhịp: máy quay còn đang lia tới khung của màn thì bỏ, chỉ ghi chỗ che còn nguyên khi cảnh đã đứng yên.
    const doChe = () => { try { return win.__kiemChe ? win.__kiemChe() : null; } catch (e) { return { loi: [], canh: [], cam: '', err: e.message }; } };
    async function soatChe(R) {
      const a = doChe(); if (!a) { R.cheKhongDo = true; return; } /* bài tự dựng sân khấu riêng: không có __kiemChe, E12 CHƯA ĐO chứ không phải đạt */ if (a.err) { R.loi.push('__kiemChe: ' + a.err); return; }
      R.cheDaDo = true;
      await troi(60); const b = doChe(); if (!b || b.err || a.cam !== b.cam || String(a.tam) !== String(b.tam)) return; /* máy quay còn lia, hay tấm vừa hiện vừa tắt: chưa đo được */
      b.loi.forEach((e, i) => { if (a.loi.includes(e) && !R.che.includes(e)) { R.che.push(e); R.cheSo.push(b.chiTiet[i] || e); } });
      b.canh.forEach((e) => { if (a.canh.includes(e) && !R.cheCanh.includes(e)) R.cheCanh.push(e); });
    }
    // trạng thái để biết một lần bấm có làm bài tiến lên không
    const dauVet = (v) => { let d = ''; try { d = JSON.stringify(win.__lab.shell.state.data).length + '|' + JSON.stringify((L().proc(bidOf()) || { steps: [] }).steps.map((s) => s.done)); } catch { /* bỏ qua */ } const b = nut(); return [v && v.sid, b && b.textContent.trim(), b && b.disabled, xongNay(), d].join('#'); };

    // --- các việc ---
    function traLoi(v, R) {
      if (!v.sc.hoi) return null;
      const box = doc.querySelector('.mx-hoi'); if (!box) return null;
      for (const fs of box.querySelectorAll('fieldset')) {
        if (fs.disabled) continue;
        const labels = [...fs.querySelectorAll('label')], r = chonDapAn(v.sc.hoi, fs.querySelector('legend') && fs.querySelector('legend').textContent, labels.map((l) => l.textContent));
        if (r.i < 0) { const s = 'Câu hỏi: ' + r.ly_do; if (!R.ghiChu.includes(s)) R.ghiChu.push(s); continue; }
        const inp = labels[r.i].querySelector('input'); if (inp && !inp.checked) { inp.click(); return `trả lời câu ${r.id}`; }
      }
      return null;
    }
    function thaoTacChung() {
      const B0 = L();
      if (mode === '3d') { const st = B0.stage, c = st && st.controls, cam = st && st.camera; if (!c || !cam || !c.dispatchEvent) return null;
        c.dispatchEvent({ type: 'start' }); const t = c.target, dx = cam.position.x - t.x, dz = cam.position.z - t.z, a = 0.3;
        cam.position.x = t.x + dx * Math.cos(a) - dz * Math.sin(a); cam.position.z = t.z + dx * Math.sin(a) + dz * Math.cos(a); c.dispatchEvent({ type: 'end' });
        return 'xoay máy quay 17° (thao tác chung)'; }
      const bid = (B0.active && B0.active()) || bidOf(), B = B0.benches && B0.benches[bid]; if (!B || !B0.hand) return null;
      const it = Object.values(B.items).find((x) => x.spec && x.spec.tag && x.spec.role && x.spec.pick !== false); if (!it) return null;
      B0.hand(bid, it.id); return `chạm món "${it.spec.tag}" trên sơ đồ (thao tác chung)`;
    }
    async function keHoachPhu(v, R) {
      const ds = [].concat(KH[v.sid] || []); R.daPhu = R.daPhu || {};
      for (const [i, p] of ds.entries()) {
        const k = v.sid + ':' + i; if ((R.daPhu[k] || 0) >= (p.lan || 2)) continue;
        const ctx = hoiQA(); if (p.khi && !p.khi(ctx)) continue;
        R.daPhu[k] = (R.daPhu[k] || 0) + 1;
        try { const note = await p.viec(ctx); return 'kế hoạch phụ: ' + (note || p.ghi || 'việc ' + i); } catch (e) { R.loi.push('kế hoạch phụ: ' + e.message); }
      }
      return null;
    }
    async function thuDanhSachViec(R) {
      const B0 = L(), bid = bidOf(), pr = B0.proc && B0.proc(bid); if (!pr) return null;
      const thu = pr.steps.filter((s) => s.can && s.role !== 'start' && !s.done).concat(pr.steps.filter((s) => s.can && s.role !== 'start' && s.done));
      for (const s of thu) { const truoc = xongNay(); B0.act(bid, s.id); await settle(); if (!truoc && xongNay()) return `xong nhờ việc "${s.label}" trong danh sách việc`; }
      return null;
    }
    async function moManKe(v) {
      const i = DS.findIndex((m) => m.sid === v.sid), ke = DS.slice(i + 1).find((m) => !m.boQua && !rec[m.sid].xong); if (!ke) return false;
      if (ke.pi !== v.pi) { const pb = doc.querySelectorAll('.mx-part-btn')[ke.pi]; if (!pb) return false; pb.click(); await settle(); }
      if (ke.mi > 0) { const sb = doc.querySelectorAll('.mx-part.is-on .mx-scene')[ke.mi]; if (sb) { sb.click(); await settle(); } }
      const w2 = viTriNay(); return !!w2 && w2.sid === ke.sid;
    }

    // --- vòng đi bài ---
    await settle();
    // E13–E16 (DEFINE_SA_BAN mục 14.4, 15.1): đo MỘT lần ở khung vào bài của bản 3D, trước khi học sinh chạm gì. Bản 2D màu đi theo ảnh kho: chưa đo.
    if (mode === '3d' && win.__kiemMau) {
      const st = L() && L().stage; /* bài nạp cảnh không đồng bộ (trời, cỏ) thì chờ tải xong rồi mới đo, tối đa 10 giây; trước 03/12 đo sớm ra số của nền trống */
      if (st && st.dangTaiCanh) { let xongTai = false; st.dangTaiCanh.then(() => { xongTai = true; }, () => { xongTai = true; }); for (let k = 0; k < 50 && !xongTai; k++) { await new Promise((z) => setTimeout(z, 200)); await troi(3); } await troi(12); }
      let r = null, xong = false; win.__kiemMau().then((v) => { r = v; xong = true; }).catch((e) => { r = { loi: String(e && e.message || e) }; xong = true; });
      for (let k = 0; k < 40 && !xong; k++) await troi(6);
      out.mau = !xong ? { loi: 'đo màu không xong' } : r;
    }
    let lap = 0, vetCu = '', bam = 0, vong = 0;
    const ghi = (R, s) => { R.ghiChu.push(s); if (onBuoc) onBuoc(`${R.ten}: ${s}`); };
    for (;;) {
      if (++vong > max * 3) { out.dung = `quá ${max * 3} vòng mà chưa xong (nút chính đứng ở "Đang chạy…"?)`; break; }
      if (win.document !== doc) { out.dung = 'trang đã chuyển sang địa chỉ khác: ' + win.location.href; break; }
      const v = viTriNay(); if (!v) { out.dung = 'không đọc được màn đang mở (chip ngữ cảnh)'; break; }
      const R = rec[v.sid]; R.toi = true; thuThap(R); await soatChe(R); if (xongNay()) R.xong = true;
      if (bam >= max) { out.dung = `quá ${max} lần bấm`; break; }
      const b = nut(); if (!b) { out.dung = 'không thấy nút chính .mx-run-main'; break; }
      const nhan = b.textContent.trim(), y = dichNut(MIX, nhan);
      let lam = null;
      // 1. câu hỏi đang mở
      lam = traLoi(v, R);
      // 2. kế hoạch phụ của bài (khai khi nào thì làm)
      if (!lam && !xongNay()) lam = await keHoachPhu(v, R);
      // 3. Tổng kết bài
      if (!lam && y.kieu === 'tong_ket') {
        b.click(); bam++; TK.bam++; await settle(); TK.toi = true;
        const sum = doc.querySelector('.mx-sum'); TK.xong = !!sum && !sum.hidden && /Tổng kết bài/.test(sum.textContent); out.tongKet = TK.xong; thuThap(TK); await soatChe(TK);
        out.dung = TK.xong ? 'tới Tổng kết bài' : 'bấm Tổng kết bài nhưng không thấy ô tổng kết'; break;
      }
      // 4. nút chính dẫn sang màn Thực tế (mở trang khác): nhảy qua
      if (!lam && (y.kieu === 'sang_phan' || y.kieu === 'tiep_man') && y.sc && y.sc.mode) {
        const tk = doc.querySelector('.mx-tk.is-on'), ke = DS.find((m) => m.pi > y.pi && !m.boQua && !rec[m.sid].xong);
        if (ke) { const pb = doc.querySelectorAll('.mx-part-btn')[ke.pi]; if (pb) { pb.click(); lam = 'bỏ qua màn Thực tế, sang ' + ke.ten; } }
        else if (tk) { tk.click(); bam++; TK.bam++; await settle(); TK.toi = true; const sum = doc.querySelector('.mx-sum'); TK.xong = !!sum && !sum.hidden && /Tổng kết bài/.test(sum.textContent); out.tongKet = TK.xong; thuThap(TK); await soatChe(TK); ghi(TK, 'mở từ lộ trình (bỏ qua màn Thực tế)'); out.dung = TK.xong ? 'tới Tổng kết bài' : 'không mở được ô tổng kết'; break; }
        else { out.dung = 'Tổng kết bài còn khoá: màn Thực tế chưa xong (tt=bo, hoặc tiến độ giả không được nhận)'; break; }
      }
      // 5. nút chính
      if (!lam && !b.disabled) { b.click(); lam = 'bấm "' + nhan + '"'; }
      else if (!lam && y.kieu === 'dang_chay') { await settle(); continue; }
      else if (!lam) { const g = thaoTacChung(); if (g) { lam = g; ghi(R, `nút chính "${nhan}" không bấm được: ${g}`); } }
      if (!lam) { ghi(R, `nút chính "${nhan}" không bấm được, không có thao tác nào khác`); R.ket = true; if (!(await moManKe(v))) { out.dung = 'kẹt ở ' + R.ten; break; } continue; }
      bam++; R.bam++; await settle(); thuThap(R); await soatChe(R); if (xongNay()) R.xong = true;
      // không tiến sau 3 lần cùng trạng thái: nâng nấc
      const vet = dauVet(v); if (vet === vetCu) lap++; else { lap = 0; vetCu = vet; }
      if (lap >= 2 && !xongNay()) {
        R.ket = true; ghi(R, `bấm 3 lần "${nhan}" mà màn không tiến`);
        let g = await keHoachPhu(v, R); if (!g) { g = thaoTacChung(); if (g) await settle(); }
        if (!xongNay()) { const d = await thuDanhSachViec(R); if (d) g = d; }
        if (g) ghi(R, g); lap = 0; vetCu = '';
        if (!xongNay() && !(await moManKe(v))) { out.dung = 'kẹt ở ' + R.ten; break; }
      }
      await nhuong();
    }
    // màn nào xong: đọc bảng D.mix.xong của bài (mix.js ghi cho mọi màn có bước hoặc giải thích)
    try { const X = win.__lab.shell.state.data.mix.xong || {}; for (const [sid, ok] of Object.entries(X)) if (rec[sid] && ok) rec[sid].xong = true; } catch { /* bỏ qua */ }
    if (P.errs.length > errSeen) (rec[(viTriNay() || {}).sid] || TK).loi.push(...P.errs.slice(errSeen));
    out.mans = [...DS.map((m) => rec[m.sid]), TK]; out.bam = bam;
    if (ttSid && tt === 'gia') rec[ttSid.sid].xong = true;
    return ket(out);
  } finally { if (P) P.close(); traTienDo(bak); }
}
function ket(out) { const { tong, dat } = tongHop(out.mans, { tongKet: out.tongKet, mau: out.mau }); return Object.assign(out, { tong, dat }); }
