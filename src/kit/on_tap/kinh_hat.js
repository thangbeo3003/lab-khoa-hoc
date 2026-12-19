// KÍNH SOI HẠT của khuôn K1 (19/12, DEFINE_ON_TAP.md mục 2d): dùng nguyên vòng kính của Lab 2 (free/lens3d.js + free/ionmodel.js),
// đổi màu hạt sang bảng màu bộ máy bài hạt (kit/hat/mau_hat.js, LOGIC_FINAL_MO_HINH_HAT 3a). Số hạt, diễn biến lấy từ sổ ống Lab 2.
// Lọ chưa nhận ra (an = true): hạt của mẫu xám, nhãn chỉ ghi điện tích ("ion ?⁻"); hạt của thuốc thử (đã biết) giữ tên và màu.
import { mountLens } from '../../free/lens3d.js';
import { buildModel, population, entering } from '../../free/ionmodel.js';
import { BY_ID } from '../../chem/data.js';
import { look } from '../../free/tubechem.js';
import { h } from '../../shell/shell.js';
import { MAU_HAT, MAU_LA, NHUA, mauHat, MAU_E } from '../hat/mau_hat.js';
import { HAT_STYLE } from '../../free/process3d.js';
HAT_STYLE.mau = (el) => (el === 'X' ? '#8d949c' : mauHat(el)); HAT_STYLE.nhua = NHUA; /* màu + nhựa bóng của bài hạt; X = hạt chưa biết (xám) */

const XAM = '#8d949c';
/* Electron chuyển (E4): chỉ xét chất một nguyên tố (ion đơn, X₂, kim loại). Điện tích mỗi nguyên tử tăng = cho e (bị oxi hoá), giảm = nhận e.
   Phản ứng trao đổi, acid–base không đổi điện tích nên không có chấm electron (đúng luật mục 2d: hai loại phản ứng nhìn khác nhau). */
const SUP = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 };
export const dienTich = (label) => { const m = String(label).match(/([⁰¹²³⁴⁵⁶⁷⁸⁹]*)([⁺⁻])$/); if (!m) return 0; const v = m[1] ? Number([...m[1]].map((c) => SUP[c]).join('')) : 1; return m[2] === '⁺' ? v : -v; };
const motNguyenTo = (plain) => { const els = new Set(String(plain).match(/[A-Z][a-z]?/g) || []); return els.size === 1 ? [...els][0] : null; };
export function electronChuyen(m) { const sp = (x) => m.species[x.label] || { plain: '' }, from = [], to = []; let n = 0;
  for (const x of m.lhs) { const el = motNguyenTo(sp(x).plain); if (!el) continue; const y = m.rhs.find((r) => motNguyenTo(sp(r).plain) === el); if (!y) continue;
    const na = (String(sp(x).plain).match(/\d+$/) || [1])[0] * 1, q0 = dienTich(x.label) / na, q1 = dienTich(y.label) / ((String(sp(y).plain).match(/\d+$/) || [1])[0] * 1);
    if (q1 > q0) { from.push(x.label); n += x.n * na * (q1 - q0); } else if (q1 < q0) to.push(x.label); }
  return from.length && to.length ? { from, to, n: Math.round(n) } : null; }
const atom = (plain) => (plain.match(/[A-Z][a-z]?/g) || []).find((x) => x !== 'H' && x !== 'O') || (plain.match(/[A-Z][a-z]?/g) || ['H'])[0];
const dau = (label) => (/[⁺]$/.test(label) ? '⁺' : /[⁻]$/.test(label) ? '⁻' : '');

export function LENS_K1(stage, { bench }) {
  const box = h('div', { class: 'ot-lens', 'aria-label': 'Kính soi hạt trong ống đang chọn' }, h('div', { class: 'ot-lens-tint' }), h('p', { class: 'ot-lens-cap' }));
  stage.append(box);
  const cap = box.querySelector('.ot-lens-cap');
  box.__kiemKinh = () => (L ? { ...L.timeline(), e: L.timeline().marks.filter((m) => /electron/.test(m.text)).length } : null); /* tự kiểm T12 trên trang: số lần electron chuyển đã vẽ */
  let L = null, an = true, known = new Set(), prod = {}, alias = {}, nAlias = 0;
  const ensure = () => { if (!L) { L = mountLens(box, { tintEl: box.querySelector('.ot-lens-tint') }); L.zoom(1.9); } return L; }; /* soi gần như bài hạt: ít hạt, hạt to (zoom 1,9) */
  let bigT = 0; const phongTo = (ms) => { box.classList.add('is-big'); clearTimeout(bigT); bigT = setTimeout(() => box.classList.remove('is-big'), ms); };
  const name = (q) => { if (!an || known.has(q.label)) return q.label; if (!alias[q.label]) alias[q.label] = q.kind === 'ppt' || q.kind === 'solid' ? `kết tủa ${++nAlias}` : `ion ?${dau(q.label)}${'₁₂₃₄₅₆₇₈₉'[nAlias++ % 9]}`; return alias[q.label]; };
  const paint = (q) => { const hidden = an && !known.has(q.label) && q.kind !== 'ppt' && q.kind !== 'solid'; return { ...q, label: name(q), ...(hidden ? { plain: 'X' } : {}), color: hidden ? XAM : MAU_HAT[atom(q.plain || q.label)] || MAU_LA }; };
  const popOf = (t) => Object.fromEntries(Object.values(population(t, prod)).map((q) => { const p = paint(q); return [p.label, p]; }));
  function learnKnown(t) { /* ion của thuốc thử: biết sẵn tên */ known = new Set(); for (const it of Object.values(t.items)) { if (!BY_ID[it.id] || !REAGENT.has(it.id)) continue; for (const q of entering(it.id, 1)) known.add(q.label); } }
  let REAGENT = new Set(), eNote = '';
  function caption(t) { if (eNote) { cap.textContent = eNote; eNote = ''; return; } cap.textContent = t.vol > 0.001 ? (an ? 'Hạt xám: chưa biết là ion gì. Gán đúng nhãn thì hiện tên và màu.' : 'Hạt trong ống đang chọn') : 'Ống đang chọn còn trống'; }
  return {
    setReagents(ids) { REAGENT = new Set(ids); },
    reset(t, o = {}) { an = o.an !== false; prod = {}; alias = {}; nAlias = 0; learnKnown(t); const lens = ensure(); lens.reset(popOf(t), { who: 0, hard: true, mark: '' }); const Lk = look(t); lens.setTint(Lk.hex, t.vol > 0.01 ? 0.2 : 0); caption(t); },
    feed(t, ev, xong, vao) {
      an = !xong; learnKnown(t); const lens = ensure();
      for (const e of ev) if (e.kind === 'reaction') for (const m of e.made || []) { const q = prod[m.f] || (prod[m.f] = { mol: 0, mark: m.mark || '' }); q.mol += m.mol; }
      const evs = ev.filter((e) => e.kind === 'reaction' && e.r.eq).map((e) => { try { const m = buildModel(e, t); const re = (arr) => arr.map((x) => ({ ...x, label: name({ ...x, kind: m.species[x.label]?.kind }) })); const tx = electronChuyen(m), nm = (l) => name({ label: l, kind: m.species[l]?.kind }); if (tx) { phongTo(7000); } if (tx) eNote = `Chấm cam: ${tx.n} electron đi từ ${tx.from.map(nm).join(', ')} sang ${tx.to.map(nm).join(', ')}.`; return { key: e.r.equation, eTx: tx && { from: tx.from.map(nm), to: tx.to.map(nm), n: tx.n, mau: MAU_E.chuyen }, lhs: re(m.lhs), rhs: re(m.rhs), species: Object.fromEntries(Object.values(m.species).map((s) => { const p = paint(s); return [p.label, p]; })), mmol: e.extent * 1000 * m.perEq, tint: {} }; } catch (err) { return null; } }).filter(Boolean);
      const added = vao && BY_ID[vao.id] ? entering(vao.id, BY_ID[vao.id].conc * vao.mL).map(paint) : [];
      lens.feed({ added, events: evs, target: popOf(t) }); const Lk = look(t); lens.setTint(Lk.hex, 0.2); caption(t);
    },
    show(t, a) { an = a; this.reset(t, { an: a }); phongTo(6000); },
  };
}
