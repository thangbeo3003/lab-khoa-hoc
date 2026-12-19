// LOGIC KHUÔN K1 · bài ôn tập "lọ không nhãn" (19/12, DEFINE_ON_TAP.md mục 2c; FINAL_DANG_BAN G6).
// Không có DOM: chạy được bằng node để kiểm (k1_logic.test.mjs).
// Mọi hiện tượng lấy từ sổ ống nghiệm và máy phản ứng của Lab 2 (free/tubechem.js, chem/engine.js): bài không tự gõ lại số hay màu.
import { newTube, add, beginPour, endPour, litmus, heat, DROP_ML, isSolid } from '../../free/tubechem.js';
import { buildModel, entering } from '../../free/ionmodel.js';
import { BY_ID } from '../../chem/data.js';
import { MAU_ION } from '../../lessons/h12_mau_ngon_lua/model.js'; // màu lửa lấy từ bài gốc 12-04 (sach Hoá 12 KNTT bài 24; khoa_hoc D2, D6), không gõ lại

export const QUY = 'quy'; // giấy quỳ: dụng cụ thử của Lab 2 (litmus), không phải lọ
export const LUA = 'lua'; // thử màu ngọn lửa bằng dây platin (bench.flameTest), không phải lọ
export const DUNG_CU = [QUY, LUA];
// 19/12 · Hàng dụng cụ Lab 2 trong bài ôn tập (chủ "Thêm đủ luôn"; "phải được thao tác cùng với nội dung bài"): đun, que đóm, nhiệt kế (và giấy quỳ) làm trên chính ống của bài.
// Một ống chỉ có một lọ mẫu: mỗi lần dùng dụng cụ là một phép thử, ghi vào bảng theo CHUỖI việc đã làm trên ống đó (vd. "NaOH → Đun nóng"), để ô bảng nói đúng điều đã làm.
export const DUN = 'dun', DOM = 'dom', NK = 'nk';
export const TEN_CONG = { [QUY]: 'Giấy quỳ', [LUA]: 'Màu lửa', [DUN]: 'Đun nóng', [DOM]: 'Que đóm', [NK]: 'Nhiệt kế' };
export const khoaMoi = (chuoi, cong) => (chuoi ? `${chuoi}>${cong}` : cong); // khoá cột bảng: chuỗi cũ + việc mới
export const tenKhoa = (khoa, tenMot) => khoa.split('>').map(tenMot).join(' → ');
// Que đóm: info = SPLINT[khí đang thoát] hoặc null; conKhi = ống từng có khí nhưng đã thoát hết.
export const dauHieuDom = (info, conKhi = false) => (info ? info.seen[0].toLowerCase() + info.seen.slice(1) : conKhi ? 'que đóm cháy bình thường (khí đã thoát hết)' : 'que đóm cháy bình thường');
// Nhiệt kế: mức ấm lên theo hiệu ứng "toả nhiệt" của phản ứng gần nhất trong ống (như free/lab.js doThermo). 0 không đổi, 1 nhẹ, 2 mạnh.
export function mucNhiet(events) { const hz = (events || []).filter((e) => e.kind === 'reaction').flatMap((e) => e.r.effects || []).find((f) => f.type === 'heat'); return !hz ? 0 : /mạnh/.test(hz.level) ? 2 : 1; }
export const dauHieuNk = (lv) => (lv === 2 ? 'nhiệt kế tăng mạnh' : lv === 1 ? 'nhiệt kế nhích lên' : 'nhiệt độ gần như không đổi');
// Màu lửa của mẫu theo cation. Mg²⁺ không cho màu lửa đặc trưng (khoa_hoc); cation khác chưa có dữ liệu thì trả null (T13 bắt).
export function lua(id) { const c = BY_ID[id]?.ions?.[0], m = MAU_ION[c]; if (m) return { ten: m.tenMau, hex: m.hexLua }; if (c === 'Mg') return { ten: null, hex: null }; return undefined; }
export const dauHieuLua = (r) => (r === undefined ? THIEU : r.ten ? `lửa ${r.ten}` : 'lửa không đổi màu');

// Dấu hiệu ngắn của một lần nhỏ thuốc thử, KHÔNG lộ tên chất (L2): chỉ màu kết tủa, màu dung dịch, bọt khí.
export function dauHieu(events) {
  const out = [];
  for (const e of events || []) {
    if (e.kind !== 'reaction') continue;
    for (const f of e.r.effects || []) {
      if (f.type === 'ppt') out.push(`kết tủa ${f.color}`);
      else if (f.type === 'color') out.push(f.from === 'tím' || (f.from === 'cam' && /không màu/.test(f.to)) ? `mất màu ${f.from}` : `dung dịch ${f.to}`); // thuốc thử có màu bị mất màu (KMnO₄ tím, nước Br₂ cam): dấu hiệu đọc là mất màu
      else if (f.type === 'gas') out.push(f.smell ? `khí mùi ${f.smell}` : 'sủi bọt khí');
      else if (f.type === 'layer') out.push('tách hai lớp'); /* 19/12 (12-52): chất lỏng không tan nổi thành lớp trên */
      else if (f.type === 'mix') out.push('hai lớp tan vào nhau');
      else if (f.type === 'foam') out.push(f.muc === 'ít' ? 'ít bọt' : 'nhiều bọt');
      else if (f.type === 'coat') out.push(`kim loại ${f.color} bám ngoài mẩu kim loại`); /* 19/12 (10-31, 12-57): kim loại mạnh đẩy kim loại yếu khỏi muối */
    }
  }
  if (!out.length && (events || []).some((e) => e.kind === 'na')) return THIEU; // máy Lab 2 chưa có dữ liệu cặp này: bài không được dùng cặp đó (T13)
  return [...new Set(out)].join(', ') || 'không hiện tượng';
}
export const THIEU = 'chưa có dữ liệu';
// T13: mọi ô của bảng dấu hiệu phải có dữ liệu thật của máy Lab 2 (không để 'chưa có dữ liệu' bị đọc thành 'không hiện tượng').
export const oThieu = (dau) => Object.entries(dau).flatMap(([m, row]) => Object.entries(row).filter(([, d]) => d === THIEU).map(([r]) => `${m} + ${r}`));
export const dauHieuQuy = (r) => (!r ? '' : r.changed ? `quỳ hoá ${r.color}` : 'quỳ không đổi màu');

// Số giọt của một thuốc thử: luong.giot là một số (mọi thuốc thử) hoặc bảng { id: số, mac: số mặc định }.
export const giotOf = (luong, id) => (typeof luong.giot === 'object' ? luong.giot[id] ?? luong.giot.mac : luong.giot);
// Thuốc thử pha kèm (kem[id] = { id, giot }): vd. KMnO₄ trong H₂SO₄ loãng. Trên bàn nhỏ phần kèm trước rồi mới nhỏ thuốc thử; cả hai tính là một phép thử.
// 19/12: kem có thể là chuỗi bước [{ id, giot } | { dun: true }] (vd. 11-53: NaOH, đun, HNO₃ rồi mới AgNO₃).
export const kemList = (kem) => (!kem ? [] : Array.isArray(kem) ? kem : [kem]);
export function nhoMot(t, b, ev) { if (b.dun) { ev.push(...heat(t)); return; } beginPour(t, b.id); for (let k = 0; k < b.giot; k++) ev.push(...add(t, b.id, { mL: DROP_ML, drop: true }).events); ev.push(...endPour(t).events); }
export function nhoKem(t, kem, ev) { for (const b of kemList(kem)) nhoMot(t, b, ev); }

// Một phép thử đúng như trên bàn: lấy mL mẫu vào ống trống, nhỏ số giọt thuốc thử (hoặc chấm giấy quỳ).
// x: { kem: thuốc thử pha kèm, dun: { id: true } thuốc thử dùng kèm đun nóng (vd. NaOH đun nhẹ) }
// x.thuocTruoc (11-52): rót luong.mL thuốc thử vào ống trống trước, rồi thêm mẫu: mẫu khí sục luong.khiMl mL khí, mẫu lỏng nhỏ luong.giotMau giọt.
export function thu(mau, thuoc, luong, x = {}) {
  if (x.thuocTruoc) { const t = newTube(), ev = []; add(t, thuoc, { mL: luong.mL });
    if (BY_ID[mau].khi) ev.push(...add(t, mau, { khiMl: luong.khiMl }).events);
    else { beginPour(t, mau); for (let k = 0; k < luong.giotMau; k++) ev.push(...add(t, mau, { mL: DROP_ML, drop: true }).events); ev.push(...endPour(t).events); }
    if (x.dun?.[thuoc]) ev.push(...heat(t));
    return { t, ev, dau: dauHieu(ev) }; }
  const t = newTube();
  add(t, mau, { mL: luong.mL });
  if (thuoc === QUY) return { t, dau: dauHieuQuy(litmus(t)) };
  if (thuoc === LUA) return { t, dau: dauHieuLua(lua(mau)) };
  const ev = [];
  nhoKem(t, x.kem?.[thuoc], ev);
  if (isSolid(thuoc)) ev.push(...add(t, thuoc, { piece: true }).events); /* 19/12 (10-31, 12-57): thuốc thử là kim loại: thả một mẩu, như Lab 2 */
  else { beginPour(t, thuoc); for (let k = 0; k < giotOf(luong, thuoc); k++) ev.push(...add(t, thuoc, { mL: DROP_ML, drop: true }).events); ev.push(...endPour(t).events); }
  if (x.dun?.[thuoc]) ev.push(...heat(t));
  return { t, ev, dau: dauHieu(ev) };
}
export function bangDau(dsMau, dsThuoc, luong, x) {
  return Object.fromEntries(dsMau.map((m) => [m, Object.fromEntries(dsThuoc.map((r) => [r, thu(m, r, luong, x).dau]))]));
}

// Hoán vị theo hạt giống (LCG cố định): lọ k chứa dsMau[perm[k]].
export function xao(n, seed) {
  let s = (Math.imul(seed ^ 0x9e3779b9, 2654435761) ^ (seed << 13)) >>> 0 || 1;
  const rnd = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; /* xorshift32 */
  for (let k = 0; k < 4; k++) rnd();
  const a = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export const seedMoi = (cu) => { let s; do s = 1 + Math.floor(Math.random() * 1e6); while (s === cu); return s; };

// Số phép thử ít nhất BẢO ĐẢM nhận ra hết các lọ (G6.4): cây quyết định thích ứng, xét mọi cách xếp chất vào lọ.
// Một phép thử = (lọ, thuốc thử); kết quả là dấu hiệu ở bảng dau. Duyệt minimax có nhớ, đủ nhanh cho tới 6 lọ × 4 thuốc thử.
// ban (tuỳ chọn): màu ban đầu nhìn thấy của từng mẫu, biết sẵn không tốn phép thử → xét riêng từng nhóm hoán vị cùng dãy màu, lấy nhóm tệ nhất.
export function itNhat(dsMau, dsThuoc, dau, ban = null) {
  const n = dsMau.length, perms = [];
  const gen = (a, used) => { if (a.length === n) { perms.push(a.slice()); return; } for (let i = 0; i < n; i++) if (!used[i]) { used[i] = true; a.push(i); gen(a, used); a.pop(); used[i] = false; } };
  gen([], []);
  const tests = []; for (let v = 0; v < n; v++) for (const r of dsThuoc) tests.push([v, r]);
  const memo = new Map();
  // đủ phân biệt khi mọi hoán vị còn lại cho cùng một bộ chất ở mọi lọ — tức là còn đúng một hoán vị (chất khác nhau từng lọ)
  function f(P) {
    if (P.length <= 1) return 0;
    const key = P.join(','); const m = memo.get(key); if (m != null) return m;
    let best = Infinity;
    for (const [v, r] of tests) {
      const groups = new Map();
      for (const p of P) { const d = dau[dsMau[perms[p][v]]][r]; (groups.get(d) || groups.set(d, []).get(d)).push(p); }
      if (groups.size < 2) continue; // phép thử không chia được thì vô ích
      let worst = 0;
      for (const g of groups.values()) { worst = Math.max(worst, f(g)); if (1 + worst >= best) break; }
      best = Math.min(best, 1 + worst);
      if (best === 1) break;
    }
    memo.set(key, best); return best;
  }
  if (!ban) return f(perms.map((_, i) => i));
  const nhom = new Map(); perms.forEach((p, i) => { const k = p.map((x) => ban[dsMau[x]]).join('|'); (nhom.get(k) || nhom.set(k, []).get(k)).push(i); });
  return Math.max(...[...nhom.values()].map(f));
}

// Chấm gán nhãn: nhan[k] = chất em gán cho lọ k; that[k] = chất thật.
export function cham(nhan, that) {
  const dung = that.map((c, k) => nhan[k] === c);
  return { dung, soDung: dung.filter(Boolean).length, du: nhan.every(Boolean), xong: dung.every(Boolean) };
}
// Lời nhận xét cách làm (G6.4): so số phép thử đã dùng với số ít nhất bảo đảm.
export function nhanXet(so, min) {
  if (so < min) return `Em dùng ${so} phép thử, ít hơn ${min} phép thử cần để chắc chắn: có lọ em gán nhờ đoán. Thử đủ để có bằng chứng cho từng lọ.`;
  if (so === min) return `Em dùng ${so} phép thử, đúng bằng số ít nhất bảo đảm (${min}).`;
  return `Em dùng ${so} phép thử; cách ngắn nhất bảo đảm chỉ cần ${min}.`;
}

// ---------- 19/12 · electron chuyển (dời từ kinh_hat.js để chấm bằng node) ----------
/* Chỉ xét chất một nguyên tố (ion đơn, X₂, kim loại). Điện tích mỗi nguyên tử tăng = cho e (bị oxi hoá, chất khử), giảm = nhận e (chất oxi hoá).
   Phản ứng trao đổi, acid–base không đổi điện tích nên không có electron (DEFINE_ON_TAP 2d E4). */
const SUP = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 };
export const dienTich = (label) => { const m = String(label).match(/([⁰¹²³⁴⁵⁶⁷⁸⁹]*)([⁺⁻])$/); if (!m) return 0; const v = m[1] ? Number([...m[1]].map((c) => SUP[c]).join('')) : 1; return m[2] === '⁺' ? v : -v; };
const motNguyenTo = (plain) => { const els = new Set(String(plain).match(/[A-Z][a-z]?/g) || []); return els.size === 1 ? [...els][0] : null; };
export function electronChuyen(m) { const sp = (x) => m.species[x.label] || { plain: '' }, from = [], to = []; let n = 0;
  for (const x of m.lhs) { const el = motNguyenTo(sp(x).plain); if (!el) continue; const y = m.rhs.find((r) => motNguyenTo(sp(r).plain) === el); if (!y) continue;
    const na = (String(sp(x).plain).match(/\d+$/) || [1])[0] * 1, q0 = dienTich(x.label) / na, q1 = dienTich(y.label) / ((String(sp(y).plain).match(/\d+$/) || [1])[0] * 1);
    if (q1 > q0) { from.push(x.label); n += x.n * na * (q1 - q0); } else if (q1 < q0) to.push(x.label); }
  return from.length && to.length ? { from, to, n: Math.round(n) } : null; }
/* electron chuyển trong một chuỗi sự kiện của ống t: phản ứng đầu tiên có electron. Trả thêm chất (id) nào là chất khử. */
export function eCuaOng(ev, t, ids) {
  for (const e of ev || []) { if (e.kind !== 'reaction' || !e.r.eq) continue; let m; try { m = buildModel(e, t); } catch { continue; } const tx = electronChuyen(m); if (!tx) continue;
    const nhan = (id) => new Set(entering(id, 1).map((q) => q.label)); const khu = ids.find((id) => tx.from.some((l) => nhan(id).has(l))) || null; return { ...tx, khu }; }
  return null;
}

// ---------- 19/12 · CHẾ ĐỘ ĐOÁN RỒI KIỂM (kieu 'ro', DEFINE_ON_TAP OT3, L7; bài 10-31, 12-52, 12-57) ----------
// Mỗi ca là một mẫu có tên + một thuốc thử. Em đoán trước, làm thật trên bàn; máy so lời đoán với kết quả của chính sổ ống Lab 2.
// Câu hỏi (ca.hoi hoặc cfg.hoi): dau đoán hiện tượng · pu có phản ứng không · oxh có phải oxi hoá – khử · khu chất nào nhường electron · tach cách tách kim loại (không chạy bàn).
// Đáp án của dau, pu, oxh, khu tính từ máy; tach lấy từ bảng của bài (có nguồn). Bài không gõ đáp án.
export const HOI = { dau: 'Em đoán sẽ thấy gì?', pu: 'Có phản ứng không?', oxh: 'Có phải phản ứng oxi hoá – khử không?', khu: 'Chất nào nhường electron (chất khử)?', tach: 'Tách kim loại này bằng cách nào?' };
export const CO = 'co', KHONG = 'khong';
export const khoaCa = (ca) => (ca.kim ? `tach|${ca.kim}` : `${ca.mau}|${ca.thuoc}`);
export const hoiCa = (ca, cfg) => ca.hoi || (ca.kim ? ['tach'] : cfg.hoi);
/* đáp án từ một lần thử thật: ev, t là sự kiện và ống sau khi làm ca */
export function dapAn(ca, ev, t) {
  const pu = (ev || []).some((e) => e.kind === 'reaction' && !e.r.chiHieuUng), tx = eCuaOng(ev, t, [ca.mau, ca.thuoc]);
  return { dau: dauHieu(ev), pu: pu ? CO : KHONG, oxh: tx ? CO : KHONG, khu: tx?.khu || KHONG, e: tx?.n || 0 };
}
export function thuCa(ca, luong, x) { const r = thu(ca.mau, ca.thuoc, luong, x); return { ...dapAn(ca, r.ev, r.t), t: r.t, ev: r.ev }; }
/* các lựa chọn của một câu. dau: mọi dấu hiệu khác nhau mà thuốc thử của ca cho với các mẫu của bài (máy tính, cùng lượng), ít nhất hai lựa chọn */
export function luaChon(q, ca, cfg, luong) {
  if (q === 'pu' || q === 'oxh') return [CO, KHONG];
  if (q === 'khu') return [ca.mau, ca.thuoc, KHONG];
  if (q === 'tach') return Object.keys(cfg.tachCach);
  if (q === 'dau') { const s = new Set(cfg.mau.map((m) => thu(m, ca.thuoc, luong, cfg).dau)); s.add(thu(ca.mau, ca.thuoc, luong, cfg).dau); if (s.size < 2) s.add('không hiện tượng'); return [...s].sort(); }
  return [];
}
/* chấm một ca: doan { q: giá trị }, that { q: giá trị } (tach: that.tach là danh sách cách đúng) */
export function chamCa(hoi, doan, that) { const dung = hoi.map((q) => (q === 'tach' ? (that.tach || []).includes(doan[q]) : doan[q] === that[q])); return { dung, khop: dung.filter(Boolean).length, tong: hoi.length }; }
/* Sát hạch đạt khi khớp từ 80% số câu (bai_tu_dat, DEFINE_ON_TAP 2f) */
export const NGUONG_RO = 0.8;
export const datRo = (khop, tong) => tong > 0 && khop >= Math.ceil(NGUONG_RO * tong);
