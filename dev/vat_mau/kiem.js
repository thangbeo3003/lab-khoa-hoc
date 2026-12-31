// TRANG KIỂM CHUNG cho bài Vật mẫu, chạy ngay trong trình duyệt của app (không cần Playwright). Mở http://127.0.0.1:5183/dev/vat_mau/kiem.html (nguồn 127.0.0.1 để không đụng tiến độ của chủ ở localhost).
//   await KIEM.mo({ bai: 'BIO11-20', muc: 's11_tieu_hoa', mode: '3d', w: 1440, h: 900 })
//   KIEM.nhan()          mọi trạng thái của bài: nhãn đè vật, đè nhau, đè tấm nổi, neo sai mảnh, mất nhãn, cỡ vật
//   KIEM.di({ sai: true }) đi hết bài bằng nút thật và bấm hình thật, bấm cả đáp án sai
//   KIEM.mau()           màu trung bình từng mảnh lúc đứng yên (so 2D với 3D)
//   KIEM.den(man, n, ht) mở thẳng một trạng thái để nhìn
// Kết quả ở window.KQ (đọc dần được khi đang chạy). Đồng hồ của khung do trang này điều khiển nên khung ẩn vẫn chạy nhanh, đủ khung hình.
const O = document.getElementById('khung'), ngu = (ms) => new Promise((r) => setTimeout(r, ms)), kenh = new MessageChannel(), cho = []; kenh.port1.onmessage = () => cho.shift()?.(); const nhuong = () => new Promise((r) => { cho.push(r); kenh.port2.postMessage(0); });
let F, W, C, hang = [], hen = [], gio = 0, loi = []; window.KQ = {};
/* chạy s giây của bài, mỗi khung 1/30 giây */
async function chay(s) { for (let i = 0; i < Math.ceil(s * 30); i++) { gio += 1000 / 30; const q = hang; hang = []; for (const [, f] of q) f(gio); await 0; const den = hen.filter((x) => x[1] <= gio); if (den.length) { hen = hen.filter((x) => x[1] > gio); den.forEach((x) => x[2]()); } if (i % 3 === 2) await nhuong(); } }
/* sau khi sửa mã: nạp lại mọi tệp mã của app mà khung vừa dùng, bỏ bản lưu đệm */
const lamMoi = () => Promise.all(F.contentWindow.performance.getEntriesByType('resource').map((x) => x.name).filter((u) => u.startsWith(location.origin) && /\/(src|assets)\//.test(u)).map((u) => fetch(u, { cache: 'reload' }).catch(() => 0)));
async function mo(c) {
  C = { mode: '3d', w: 1440, h: 900, them: '', ...c }; if (c.moi !== false && F?.contentWindow) await lamMoi(); O.replaceChildren(); loi = []; hang = []; hen = []; F = document.createElement('iframe'); F.style.cssText = `width:${C.w}px;height:${C.h}px`; F.src = `/index.html?bai=${C.bai}&mode=${C.mode}&buoc=1${C.them}`; O.append(F);
  { const t = performance.now(); while (!(F.contentWindow.location.href !== 'about:blank' && F.contentWindow.document.documentElement)) { await nhuong(); if (performance.now() - t > 9000) throw new Error('khung không mở'); } } W = F.contentWindow;
  /* thay đồng hồ NGAY khi khung vừa mở, trước khi mã bài chạy: vẽ, hẹn giờ và giờ máy đều do trang này đẩy */
  gio = W.performance.now(); W.performance.now = () => gio; let id = 1; W.requestAnimationFrame = (f) => { hang.push([++id, f]); return id; }; W.cancelAnimationFrame = (k) => { hang = hang.filter((x) => x[0] !== k); }; { const st = W.setTimeout.bind(W), ct = W.clearTimeout.bind(W); W.setTimeout = (f, ms = 0, ...a) => { if (typeof f !== 'function') return st(f, ms); hen.push([++id + 1e9, gio + ms, () => f(...a)]); return id + 1e9; }; W.clearTimeout = (k) => { if (k > 1e9) hen = hen.filter((x) => x[0] !== k); else ct(k); }; }
  W.Element.prototype.setPointerCapture = () => {}; W.Element.prototype.releasePointerCapture = () => {}; const ce = W.console.error.bind(W.console); W.console.error = (...a) => { loi.push('console: ' + a.join(' ').slice(0, 220)); ce(...a); }; W.addEventListener('error', (e) => loi.push('trang: ' + (e.message || e.target?.src || e.target?.href || 'tài nguyên lỗi')), true); W.addEventListener('unhandledrejection', (e) => loi.push('promise: ' + e.reason));
  { const t = performance.now(); while (!W.__lab?.lesson?.san) { await chay(0.1); await nhuong(); if (performance.now() - t > 40000) throw new Error('bài không nạp xong: ' + loi.join(' | ')); } } await ngu(500); await chay(1);
  C.K = (await W.eval(`import('/src/lessons/${C.muc}/khai_san.js')`)).K; C.G = await W.eval(`import('/src/lessons/${C.muc}/giao_an.js')`); await chay(0.5); return { loi, ngan: W.innerWidth };
}
const L = () => W.__lab.lesson, coMang = (x) => (Array.isArray(x) ? x : [x]);
/* điền sẵn việc đã làm của các màn trước và n việc đầu của màn man, rồi mở màn đó */
function den(man, n = 0, ht = {}) {
  const B = L().but; for (let i = 0; i < C.G.steps.length; i++) { const t = B.T(i); t.tl = {}; t.xong = {}; t.ds = {}; t.ht = {}; if (i > man) continue; C.G.steps[i].viec.slice(0, i < man ? 99 : n).forEach((v) => { const k = v.kieu || 'chon'; if (k === 'chon') t.tl[v.id] = v.chon.findIndex((c) => c[1]); else if (k === 'nhieu') t.ds[v.id] = v.chon.map((c, j) => (c[1] ? j : -1)).filter((j) => j >= 0); else if (k === 'cham') t.ds[v.id] = v.manh.slice(); else if (k === 'tim') t.ds[v.id] = v.hoi.map((q) => coMang(q[1])[0]); else if (k === 'muc') { t.ds[v.id] = v.cac.map((c) => c[0]).slice(0, v.dem); t.ht[v.id] = v.cac[Math.min(v.dem, v.cac.length) - 1][0]; } else t.xong[v.id] = true; }); }
  Object.assign(B.T(man).ht, ht); W.__lab.shell.go(man, true); L().cap(); [...W.document.querySelectorAll('.mx-sum .mx-btn')].forEach((b) => b.offsetWidth && b.click());
}
/* mọi trạng thái: trước từng việc, từng lựa chọn của việc kiểu muc, và lúc xong màn */
const trangThai = () => C.G.steps.flatMap((s, i) => [...s.viec.flatMap((v, n) => [[i, n, {}, `${i}:${v.id}`], ...(v.kieu === 'muc' ? v.cac.map((c) => [i, n, { [v.id]: c[0] }, `${i}:${v.id}=${c[0]}`]) : [])]), [i, s.viec.length, {}, `${i}:xong`]]);
/* phần tử nằm dưới một điểm của hình, độc lập với bộ xếp nhãn: 2D đọc ảnh mặt nạ, 3D bắn tia */
async function soi() {
  const { K } = C, san = L().san, v = san.noiBo.S.hien[0]; let trung, hop = [1e9, 1e9, -1e9, -1e9];
  if (C.mode === '2d') { const D = await (soi.kho ||= {})[C.bai + v] || await (soi.kho[C.bai + v] = (async () => { const i = new Image(); i.src = new URL(v + '_mat_na.png', K.nha).href; await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 1000; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0); return g.getImageData(0, 0, 1000, 1000).data; })()), a = san.diem(v, 0, 0), b = san.diem(v, 1, 1), k = b[0] - a[0];
    trung = (x, y) => { const u = Math.floor((x - a[0]) / k * 1000), w = Math.floor((y - a[1]) / k * 1000), j = (w * 1000 + u) * 4; return u >= 0 && w >= 0 && u < 1000 && w < 1000 && D[j + 3] ? K.MAT_NA[v].manh[D[j]] || null : null; };
    for (let w = 0; w < 1000; w += 5) for (let u = 0; u < 1000; u += 5) if (D[(w * 1000 + u) * 4 + 3]) { const x = a[0] + u / 1000 * k, y = a[1] + w / 1000 * k; hop = [Math.min(hop[0], x), Math.min(hop[1], y), Math.max(hop[2], x), Math.max(hop[3], y)]; }
  } else { const { tim, THREE: T } = san.noiBo, cam = san.stage.camera, r = san.stage.renderer.domElement.getBoundingClientRect(), M = Object.entries(tim[v].manh).flatMap(([id, ds]) => ds.map((o) => [id, o])).filter(([, o]) => o.visible && !(o.material.transparent && o.material.opacity < 0.08)), ray = new T.Raycaster(), p = new T.Vector2(), q = new T.Vector3();
    trung = (x, y, het) => { p.set((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2); ray.setFromCamera(p, cam); const kq = []; M.forEach(([id, o]) => { const h = []; T.Mesh.prototype.raycast.call(o, ray, h); h.forEach((z) => kq.push([z.distance, id])); }); kq.sort((a, b) => a[0] - b[0]); return kq.length ? (het ? kq.map((z) => z[1]) : kq[0][1]) : null; };
    M.forEach(([, o]) => { const P = o.geometry.attributes.position; for (let i = 0; i < P.count; i += 23) { q.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld).project(cam); const x = r.left + (q.x + 1) / 2 * r.width, y = r.top + (1 - q.y) / 2 * r.height; hop = [Math.min(hop[0], x), Math.min(hop[1], y), Math.max(hop[2], x), Math.max(hop[3], y)]; } }); }
  return { v, trung, hop };
}
async function doNhan() {
  const san = L().san, D = W.document, host = D.querySelector('.vm-san'), s = host.getBoundingClientRect(), { v, trung, hop } = await soi(), { K } = C, giao = (b, c) => b.left < c.right && b.right > c.left && b.top < c.bottom && b.bottom > c.top;
  const TAM = [...host.querySelectorAll('[data-ne], .mx-chip, .lk-modes, .lk-zm, .vm-dai, .vm-hoi, .vm-ve, .lk-reset')].filter((e) => e.offsetWidth && W.getComputedStyle(e).visibility !== 'hidden' && !e.closest('[hidden]')).map((e) => [e.className, e.getBoundingClientRect()]);
  const so = san.chi.so(), er = [], hien = so.filter((n) => n.hien), kB = s.width / host.clientWidth, R = hien.map((n) => host.querySelector(`.vm-lop [data-tag="${n.id}"]`).getBoundingClientRect());
  hien.forEach((n, i) => { const b = R[i]; let t = 0; for (let y = 0; y < 3; y++) for (let x = 0; x < 7; x++) if (trung(b.left + 2 + (b.width - 4) * x / 6, b.top + 2 + (b.height - 4) * y / 2)) t++; if (t) er.push(`"${n.chu}" đè vật ${Math.round(100 * t / 21)} %`);
    R.forEach((c, j) => { if (j > i && giao(b, c)) er.push(`"${n.chu}" đè nhãn "${hien[j].chu}"`); }); TAM.forEach(([ten, c]) => { if (giao(b, c)) er.push(`"${n.chu}" đè tấm ${ten}`); }); if (b.left < s.left || b.right > s.right || b.top < s.top || b.bottom > s.bottom) er.push(`"${n.chu}" ra ngoài`);
    const id = n.id.split('|')[1], x = s.left + n.neo[0] * kB, y = s.top + n.neo[1] * kB; if (id in K.MANH[v] && !(K.phu?.[v] || []).includes(id)) { const t2 = [0, 2, -2].flatMap((d) => [0, 2, -2].map((f) => trung(x + d, y + f, true))).flatMap(coMang); if (!t2.includes(id)) er.push(`neo "${n.chu}" không trên mảnh (${t2[0]})`); } });
  so.filter((n) => !n.hien && !n.phu).forEach((n) => er.push(`mất nhãn cần: "${n.chu}"`)); san.chi.catNhau().forEach((c) => er.push('đường chỉ cắt nhau: ' + c));
  TAM.forEach(([a, p], i) => TAM.slice(i + 1).forEach(([b, q]) => { if (Math.min(p.right, q.right) - Math.max(p.left, q.left) > 3 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 3) er.push(`tấm ${a} đè tấm ${b}`); })); TAM.forEach(([a, p]) => { if (p.left < s.left - 1 || p.right > s.right + 1 || p.top < s.top - 1 || p.bottom > s.bottom + 1) er.push(`tấm ${a} ra ngoài sân`); });
  if (D.documentElement.scrollWidth > W.innerWidth + 1) er.push('trang tràn ngang'); const che = TAM.filter(([, c]) => c.left < hop[2] && c.right > hop[0] && c.top < hop[3] && c.bottom > hop[1]).filter(([, c]) => { for (let y = 0; y < 3; y++) for (let x = 0; x < 5; x++) if (trung(c.left + (c.width * x) / 4, c.top + (c.height * y) / 2)) return true; return false; }).map(([t]) => t);
  return { v, vat: [Math.round(hop[2] - hop[0]), Math.round(hop[3] - hop[1])], san: [Math.round(s.width), Math.round(s.height)], nhan: hien.length, an: so.filter((n) => !n.hien).map((n) => n.chu), loi: er, tamCheVat: che };
}
async function nhan({ tu = 0, den: toi = 1e9, chi } = {}) {
  const kq = (KQ[`nhan_${C.mode}_${C.w}`] = { xong: false, tong: 0, o: {}, hong: [] }), ds = trangThai().filter((x, i) => i >= tu && i < toi && (!chi || chi.includes(x[3]))); kq.tong = ds.length;
  for (const [i, n, ht, ten] of ds) { try { den(i, n, ht); await ngu(40); await chay(2.6); await nhuong(); const r = await doNhan(); kq.o[ten] = r; const e = [...r.loi, ...loi.splice(0)]; if (e.length) kq.hong.push(ten + ' → ' + e.join(' · ')); if (r.tamCheVat.length) kq.hong.push(ten + ' → tấm che vật: ' + r.tamCheVat.join(', ')); } catch (e) { kq.hong.push(ten + ' → LỖI CHẠY ' + e.message); } }
  kq.xong = true; return kq;
}
/* bấm chuột thật vào giữa vùng nhìn thấy của một mảnh */
async function bamManh(id) {
  /* dò từ điểm neo của mảnh ra ngoài theo vòng xoắn, dừng ở chỗ đầu tiên nhìn thấy và bấm được; bắn tia rất nặng nên không quét cả hình */
  const phu = W.document.querySelector(`[data-nao="${id}"]`); if (phu) { phu.dispatchEvent(new W.MouseEvent('click', { bubbles: true })); await chay(0.4); return true; } /* đáp án nằm trên hình phụ, không phải mảnh của vật */
  const { v, trung } = await soi(), san = L().san, cv = W.document.querySelector('.vm-san canvas'), a0 = C.K.MANH[v][id].at, [cx, cy] = san.diem(v, a0[0], a0[1]); let tot = null;
  for (let i = 0; i < 220 && !tot; i++) { const g = i * 2.4, r = 3.2 * Math.sqrt(i) * (i > 60 ? 1.8 : 1), x = cx + Math.cos(g) * r, y = cy + Math.sin(g) * r; if (W.document.elementFromPoint(x, y) === cv && trung(x, y) === id) tot = [x, y]; if (i % 40 === 39) await nhuong(); }
  if (!tot) throw new Error('không bấm được mảnh ' + id); const e = (t, B = 'PointerEvent') => cv.dispatchEvent(new W[B](t, { clientX: tot[0], clientY: tot[1], button: 0, buttons: t === 'pointerup' || t === 'click' ? 0 : 1, pointerId: 1, isPrimary: true, bubbles: true, cancelable: true })); e('pointermove'); e('pointerdown'); e('pointerup'); e('click', 'MouseEvent'); await chay(0.4); return true;
}
const nut = async (chu) => { const b = [...W.document.querySelectorAll('.mx-run-opts button')].find((x) => x.offsetWidth && x.textContent.includes(chu)); if (!b) throw new Error('không thấy lựa chọn ' + chu); if (b.disabled) throw new Error('lựa chọn bị khoá: ' + chu); b.click(); await chay(0.3); };
async function di({ sai = true, tu = 0, toi = C.G.steps.length - 1 } = {}) {
  const kq = (KQ[`di_${C.mode}_${C.w}_${tu}`] = { xong: false, viec: [], sai: 0, loi: [] }), B = () => L().but, main = () => W.document.querySelector('.mx-run-main'); den(tu, 0); await chay(1);
  const yen = async () => { for (let i = 0; i < 120; i++) { const S = B().S; if (!S.prog && !L().san.dangBay() && !(S.doi > 0)) return; await chay(0.4); } throw new Error('chờ quá lâu'); };
  try { for (let buoc = 0; buoc < 120; buoc++) {
    await yen(); await chay(0.3); const v = B().viecDang(), i = B().i, k = v?.kieu || 'chon', n = v ? B().ds(v.id).length : 0;
    if (!v) { if (i >= toi) { if (toi === C.G.steps.length - 1) { for (let q = 0; q < 3 && !W.document.querySelector('.mx-sum')?.offsetWidth; q++) { main().click(); await chay(0.4); } kq.tongKet = !!W.document.querySelector('.mx-sum')?.offsetWidth; } break; } for (let q = 0; q < 5 && B().i === i; q++) { main().click(); await chay(0.5); const d = [...W.document.querySelectorAll('.mx-sum .mx-btn')].find((x) => x.offsetWidth); if (d) { d.click(); await chay(0.4); } } if (B().i === i) throw new Error('không sang được màn sau'); kq.viec.push('→ màn ' + B().i); continue; }
    if (k === 'chon' || k === 'nhieu') { if (sai && !v.duDoan && !n) for (const c of v.chon) if (!c[1]) { await nut(c[0]); kq.sai++; if (B().viecDang() !== v) throw new Error('đáp án sai mà vẫn qua: ' + c[0]); } const j = v.chon.findIndex((c, q) => c[1] && !B().ds(v.id).includes(q)); await nut(v.chon[j][0]); }
    else if (k === 'muc') { const c = v.cac.find((x) => !B().ds(v.id).includes(x[0])); await nut(c[1]); await yen(); if (!B().ds(v.id, i).includes(c[0])) throw new Error('chọn mà không ghi: ' + c[1]); }
    else if (k === 'chay') { main().click(); await chay(0.3); }
    else if (k === 'vao') { if (sai) for (const x of Object.keys(v.khac || {})) { await bamManh(x); kq.sai++; if (L().san.dangBay()) throw new Error('bấm sai mà vẫn vào'); } if (v.bam) await bamManh(coMang(v.bam)[0]); else W.document.querySelector('.mx-run-main').click(); /* không khai bam: vào bằng nút chính */ await yen(); }
    else if (k === 'cham') { const id = v.manh.find((x) => !B().ds(v.id).includes(x)); await bamManh(id); await chay(0.6); if (!B().ds(v.id, i).includes(id)) throw new Error('bấm không ăn: ' + id); const ve = W.document.querySelector('.vm-ve'); if (ve && !ve.hidden) { ve.click(); await chay(1.4); } }
    else if (k === 'tim') { const d = coMang(v.hoi[n][1]); if (sai) { const x = Object.keys(C.K.MANH[v.vat]).find((q) => !d.includes(q) && (v.sai || []).concat(q).includes(q)); try { await bamManh(x); kq.sai++; } catch { /* mảnh khuất */ } } let ok = false; for (const x of d) { try { await bamManh(x); ok = true; break; } catch { /* thử mảnh khác */ } } if (!ok) throw new Error('không bấm được đáp án ' + d); if (B().ds(v.id, i).length !== n + 1) throw new Error('đáp án đúng mà không nhận: ' + d); await chay(0.6); }
    else if (k === 'mo') { main().click(); await chay(2); }
    kq.viec.push(`${i}:${v.id}`);
  } } catch (e) { kq.loi.push(`màn ${B().i}, việc ${B().viecDang()?.id}: ${e.message}`); }
  kq.loi.push(...loi.splice(0)); kq.xong = true; return kq;
}
/* màu trung bình từng mảnh: mỗi vật lấy ở trạng thái đầu tiên có vật đó, đứng yên */
async function mau() {
  const kq = (KQ['mau_' + C.mode] = { xong: false, vat: {} }); for (const [i, n, ht] of trangThai()) { den(i, n, ht); await chay(0.2); const v = L().san.noiBo.S.hien[0], S = L().but.S; if (kq.vat[v] || L().san.noiBo.S.chay || S.gan) continue; await chay(2.2); const { trung } = await soi(), cv = W.document.querySelector('.vm-san canvas'), r = cv.getBoundingClientRect(), c = document.createElement('canvas'); c.width = Math.round(r.width); c.height = Math.round(r.height); const g = c.getContext('2d', { willReadFrequently: true });
    gio += 33; const q = hang; hang = []; q.forEach(([, f]) => f(gio)); g.drawImage(cv, 0, 0, c.width, c.height); /* chép ngay trong lượt vẽ, lúc bộ đệm còn hình */ const D = g.getImageData(0, 0, c.width, c.height).data, T = {}; for (let y = 5; y < c.height; y += 7) { for (let x = 5; x < c.width; x += 7) { const id = trung(r.left + x, r.top + y); if (!id) continue; const j = (y * c.width + x) * 4, t = (T[id] ||= [0, 0, 0, 0]); t[0] += D[j]; t[1] += D[j + 1]; t[2] += D[j + 2]; t[3]++; } if (y % 70 === 5) await nhuong(); }
    kq.vat[v] = Object.fromEntries(Object.entries(T).filter(([, t]) => t[3] > 6).map(([id, t]) => [id, [...t.slice(0, 3).map((x) => +(x / t[3]).toFixed(1)), t[3]]])); }
  kq.xong = true; return kq;
}
window.KIEM = { mo, chay, den, nhan, di, mau, bamManh, trangThai: () => trangThai().map((x) => x[3]), get W() { return W; }, get loi() { return loi; }, doNhan }; document.getElementById('ra').textContent += ' Sẵn sàng.';
