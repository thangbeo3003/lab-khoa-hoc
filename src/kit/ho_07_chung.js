// LUẬT CHUNG HỌ ĐỢT 07 (06/12/2026, FINAL_DANG_BAN 7b G3, G4, G5; 7b.1; 7b.2): dùng cho CẢ bộ máy 3D (kit/labset.js) và 2D (flat/labset2d.js, flat/ho_07_2d.js).
// Tệp này không giữ trạng thái riêng: trạng thái nằm trên bàn B (B.den07, B.day07, B.ap07, B.lap07, B.chay07), hai bộ máy cùng đọc cùng ghi.
//   G3.2/G3.5 gác lửa: việc dùng lửa (flame, view, clean) mà đèn tắt thì bộ máy chặn + lời nhắc; đèn đang cháy không mang đi (move, assemble, lift).
//   G3.4 dây chưa rửa: nhúng mẫu mới khi dây còn mẫu cũ (chưa clean) thì lửa lẫn màu mẫu cũ, chip "· dây chưa rửa"; KHÔNG chặn.
//   G4.2 lắp sai thứ tự: assemble khi việc lắp trong needs chưa xong thì chặn, lời nhắc nói món cần lắp trước.
//   G4.3 đun khi nước sinh hàn chưa mở thì chặn + chip; khoá nước lúc bộ còn nóng thì chặn.
//   G4.5 lắc phễu chiết chưa vent: chip "· chưa xả áp" + lời cảnh báo; KHÔNG chặn.
//   G5 mẩu kim loại nhẹ hơn nước (Li, Na, K) thả vào bình thì nổi trên mặt thoáng (vessel.vatNoi), không chìm.
// Khung nhìn qua kính (verb view): một lớp DOM trên sân khấu, chung hai bộ máy (khungNhin).

export const DEN = new Set(['burner', 'lamp']);
/* khối lượng riêng (g/cm³, nguồn khoa_hoc): nhỏ hơn nước 1,00 thì nổi */
export const NOI_NUOC = { Li: 0.53, Na: 0.97, K: 0.86 };
export const LUA_XANH = '#4da6ff';
export const val = (x, B) => (typeof x === 'function' ? x(B) : x);

/* trạng thái đầu của họ 07 trên bàn (gọi trong build và reset) */
export function ho07Moi(B) { B.den07 = {}; B.day07 = {}; B.ap07 = {}; B.lap07 = {}; B.chay07 = {}; B.chip07 = {}; } /* chip07: chữ chip trạng thái vừa đặt (bàn thử đọc, hai bộ máy như nhau) */

export const tenGoc = (B, id) => { const it = B.items[id]; if (!it) return id; const t = it.spec.tag || ''; return (t.split(' · ')[0] || '').trim() || id; };
/* chip của món theo trạng thái: "<tên gốc> · <trạng thái>" (chỉ món có chip) */
export function chip07(B, id, tt) { const it = B.items[id]; if (!it || !it.spec.tag || !B.tag) return; const t = tenGoc(B, id) + ' · ' + tt; (B.chip07 || (B.chip07 = {}))[id] = t; B.tag(id, t); }
export function denBat(B, id) { const d = B.den07 || {}; return id ? !!d[id] : Object.values(d).some(Boolean); }
/* nước sinh hàn: B.nuoc(id, bật) đặt; không đặt thì đọc opts.nuoc (giá trị hoặc hàm (B) → bật) của món */
export function nuocMo(B, id) { const it = B.items[id]; if (!it) return false; if (it.nuoc07 !== undefined) return !!it.nuoc07; const v = (it.spec.opts || {}).nuoc; return !!val(v, B); }
export const laKind = (B, id, k) => !!(B.items[id] && B.items[id].kind === k);
/* đèn của việc dùng lửa: tool là đèn khí / đèn cồn; không khai thì đèn khí hoặc đèn cồn đầu tiên của bàn */
export function denCua(B, s) {
  if (s.tool && B.items[s.tool] && DEN.has(B.items[s.tool].kind)) return s.tool;
  const b = Object.values(B.items).find((it) => it.kind === 'burner') || Object.values(B.items).find((it) => it.kind === 'lamp');
  return b ? b.id : null;
}
/* vòng dây của việc soi kính: s.loop, không thì vòng dây vừa nhúng mẫu, không thì vòng dây đầu tiên */
export function dayCua(B, s) {
  if (s.loop && B.items[s.loop]) return s.loop;
  const ls = Object.values(B.items).filter((it) => it.kind === 'loop');
  const co = ls.find((it) => (B.day07[it.id] || {}).mauLua); return (co || ls[0] || {}).id || null;
}
export const dayCuaMuoi = (B) => (Object.values(B.items).find((it) => it.kind === 'deflag' && B.chay07[it.id]) || {}).id || null;
/* màu lửa đang nhuộm của vòng dây (G3.4: dây bẩn thì kèm màu cũ) */
export function mauDay(B, id) { const d = B.day07[id] || {}; return { mau: d.mauLua || null, lan: d.lan || null }; }

/* G3.4: nhúng mẫu (sample) vào vòng dây id (dây Cu xoắn oxi hoá – khử không áp cơ chế lẫn màu lửa ion của dây Pt) */
export function nhungMau(B, id) {
  const it = B.items[id]; if (it && (it.spec.opts || {}).chat === 'Cu') return;
  const d = B.day07[id] || (B.day07[id] = {});
  if (d.coMau) { d.lan = d.mauLua || d.lan || null; d.ban = true; chip07(B, id, 'dây chưa rửa'); }
  d.coMau = true; d.mauLua = null;
}
/* BM_04 (mục 21): khối lượng riêng chất lỏng suy từ lọ nguồn (dung dịch nước mặc định 1,00 g/mL; alcohol và dung môi hữu cơ nhẹ ~0,80 g/mL) để Na (0,97) nổi trên nước nhưng chìm trong alcohol */
export function klrCuaLo(src) {
  if (!src) return 1;
  const o = (src.spec && src.spec.opts) || {};
  if (typeof o.klr === 'number' && o.klr > 0) return o.klr;
  if (typeof o.rho === 'number' && o.rho > 0) return o.rho;
  const txt = [o.title, o.sub, o.name, src.spec && src.spec.tag].filter(Boolean).join(' ');
  if (/alcohol|ethanol|methanol|propanol|butanol|\b[\w-]*-\d-ol\b|c[234]h[579]oh|\(ch[₃3]\)[₃3]coh|hexan|heptan|ether|xăng|dầu/i.test(txt) && !/phenol|glycerol|glycol/i.test(txt)) return 0.8;
  return 1;
}
export const laKimLoaiKiem = (S) => !!(S && S.chem && NOI_NUOC[S.chem] != null);
export const noiTrenChat = (S, v) => !!(S && S.chem && NOI_NUOC[S.chem] != null && NOI_NUOC[S.chem] < ((v && v.klr) || 1));
export function ruaDay(B, id) { B.day07[id] = { coMau: false, ban: false, lan: null, mauLua: null }; chip07(B, id, 'sạch'); }
export function dotDay(B, id, hex) { const d = B.day07[id] || (B.day07[id] = {}); d.mauLua = hex; }

/* các sinh hàn liên quan tới bình đun v: sinh hàn đã lắp vào bình (B.lap07), hoặc cùng trạm */
export function sinhHanCua(B, vid) {
  const v = B.items[vid]; if (!v) return [];
  return Object.values(B.items).filter((it) => it.kind === 'condenser' && (B.lap07[it.id] === vid || (it.spec.tram != null && it.spec.tram === v.spec.tram)));
}
/* BM_01 (mục 13): toàn bộ cụm bộ lắp của việc assemble (bình gốc + bếp/giá cùng trạm + các món đã lắp + món đang lắp) để khung 1440/850 thấy trọn cả bộ */
export function cumBoLap(B, s) {
  const ls = (B.d.steps || []).filter((q) => q.verb === 'assemble' && B.items[q.item] && B.items[q.to]), by = {};
  ls.forEach((q) => { by[q.item] = q.to; });
  const goc = (id) => { let x = id, n = 0; while (by[x] && n++ < 10) x = by[x]; return x; };
  const root = goc(s.item), R = B.items[root], tr = R && R.spec.tram, ids = new Set([s.item, s.to, root]);
  Object.values(B.items).forEach((it) => {
    const vis = it.obj ? it.obj.visible : it.visible; if (!vis) return;
    if ((tr != null && it.spec.tram === tr) || (B.lap07 && B.lap07[it.id] && goc(it.id) === root)) ids.add(it.id);
  });
  return [...ids].filter((id) => B.items[id]);
}
/* việc lắp đứng trước chưa xong (needs): trả lời nhắc nói món cần lắp trước */
export function chanLap(B, s) {
  const t = (s.needs || []).map((id) => B.d.steps.find((x) => x.id === id)).find((x) => x && !B.st[x.id]);
  if (!t) return null;
  return t.verb === 'assemble' && t.item ? `Lắp ${tenGoc(B, t.item)} trước (việc "${t.label}"), rồi mới lắp ${tenGoc(B, s.item)}.` : `Làm việc này trước: ${t.label}.`;
}
/* luật chặn của bộ máy (sau guard của giáo án). nong(B): bộ đang nóng (bếp hoặc nhiệt kế trong bình > 40 °C), bộ máy truyền vào */
export function chanHo07(B, s, o, nong) {
  const it = s.item && B.items[s.item];
  if (s.verb === 'flame' || s.verb === 'view' || s.verb === 'clean') { const d = denCua(B, s); if (d && !denBat(B, d)) return `${tenGoc(B, d)} đang tắt: châm đèn trước (G3.5).`; }
  if (s.verb === 'lower' && it && !B.chay07[it.id]) return `${tenGoc(B, it.id)} chưa cháy: đốt chất trên muôi trong lửa đèn trước.`;
  if ((s.verb === 'move' || s.verb === 'assemble' || s.verb === 'lift') && it && DEN.has(it.kind) && denBat(B, it.id)) return `${tenGoc(B, it.id)} đang cháy: tắt đèn trước khi mang đi (G3.5).`;
  if (s.verb === 'assemble') { const m = chanLap(B, s); if (m) return m; }
  if (s.verb === 'warm' && s.vessel) {
    const tat = sinhHanCua(B, s.vessel).filter((c) => !nuocMo(B, c.id));
    if (tat.length) { tat.forEach((c) => chip07(B, c.id, 'chưa mở nước')); return 'Mở nước sinh hàn trước khi đun: chưa có nước làm lạnh thì hơi không ngưng, thoát ra ngoài (G4.3).'; }
  }
  if (s.verb === 'press' && it && it.kind === 'condenser' && nuocMo(B, it.id) && nong && nong(B)) return 'Bộ còn nóng: thôi đun, để nguội rồi mới khoá nước sinh hàn (G4.3).';
  return null;
}
/* G4.5: phễu chiết đang có áp (lắc chưa xả) thì nhắc, không chặn */
export function nhacApSuat(B, id) { if (B.ap07 && B.ap07[id]) B.say('Chưa xả áp sau khi lắc: dốc ngược phễu, mở khoá cho khí thoát rồi mới làm tiếp (G4.5).'); }
export function datApSuat(B, id, co) { B.ap07[id] = !!co; const it = B.items[id]; if (it && it.spec.tag) { const t = co ? tenGoc(B, id) + ' · chưa xả áp' : it.spec.tag; (B.chip07 || (B.chip07 = {}))[id] = t; B.tag(id, t); } }

/* ---------- màu ---------- */
export function nmRgb(nm) { /* bước sóng (nm) → màu hiển thị gần đúng (380–780 nm, BM_03 mục 4: phủ cả vạch đỏ sẫm K 766,5 nm) */
  let r = 0, g = 0, b = 0;
  if (nm < 440) { r = -(nm - 440) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; } else if (nm < 510) { g = 1; b = -(nm - 510) / 20; }
  else if (nm < 580) { r = (nm - 510) / 70; g = 1; } else if (nm < 645) { r = 1; g = -(nm - 645) / 65; } else { r = 1; }
  const f = nm < 420 ? 0.3 + 0.7 * (nm - 380) / 40 : nm > 700 ? 0.35 + 0.65 * (780 - nm) / 80 : 1, k = (x) => Math.round(255 * Math.pow(Math.max(0, x) * Math.max(0.3, f), 0.8));
  return `rgb(${k(r)},${k(g)},${k(b)})`;
}
const fmtNm = (x) => String(x).replace('.', ',');

/* ---------- KHUNG NHÌN QUA KÍNH (verb view): lớp DOM trên sân khấu, chung 2D và 3D ----------
   show({ loai: 'pho' | 'cobalt', vach: [nm…], color: hex, lua: hex, ten }) · hide(). Phổ: dải 380–780 nm tối, vạch sáng đúng màu ở từng bước sóng, số nm dưới vạch.
   Cobalt: vòng tròn nhìn qua kính xanh, lửa thấy theo màu color (giáo án khai màu sau kính) */
export function khungNhin(host) {
  let el = null, cv = null, cap = null;
  const tao = () => {
    el = document.createElement('div'); el.className = 'lk-khungnhin'; el.setAttribute('role', 'img');
    Object.assign(el.style, { position: 'absolute', right: '12px', top: '12px', zIndex: 40, background: 'rgba(12,14,22,0.92)', color: '#fff', borderRadius: '10px', padding: '8px 10px 6px', font: '500 12px/1.3 "IBM Plex Sans", system-ui, sans-serif', boxShadow: '0 6px 20px rgba(0,0,0,0.35)', pointerEvents: 'none' });
    cap = document.createElement('div'); cap.style.marginBottom = '4px'; cv = document.createElement('canvas'); cv.style.display = 'block';
    el.append(cap, cv); host.appendChild(el);
  };
  return {
    show(o) {
      if (!el) tao(); el.hidden = false; const dpr = Math.min(2, window.devicePixelRatio || 1), pho = o.loai === 'pho', W = pho ? 300 : 150, H = pho ? 86 : 150;
      cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; const c = cv.getContext('2d'); c.scale(dpr, dpr);
      if (pho) {
        const vs = (o.vach || []).filter((x) => Number.isFinite(x) && x >= 380 && x <= 780); cap.textContent = (o.ten || 'Kính quang phổ') + (vs.length ? ' · ' + vs.map((x) => fmtNm(x) + ' nm').join(', ') : ' · không có vạch');
        const x0 = 10, x1 = W - 10, y0 = 8, y1 = 58, X = (nm) => x0 + ((nm - 380) / 400) * (x1 - x0);
        const g = c.createLinearGradient(x0, 0, x1, 0); for (let nm = 380; nm <= 780; nm += 20) g.addColorStop((nm - 380) / 400, nmRgb(nm));
        c.fillStyle = '#05060a'; c.fillRect(x0, y0, x1 - x0, y1 - y0); c.globalAlpha = 0.16; c.fillStyle = g; c.fillRect(x0, y0, x1 - x0, y1 - y0); c.globalAlpha = 1;
        c.font = '600 10px "IBM Plex Mono", monospace'; c.textAlign = 'center';
        const daVe = [];
        vs.slice().sort((a, b) => a - b).forEach((nm) => {
          const x = Math.min(x1 - 2, Math.max(x0 + 2, X(nm))), col = nmRgb(nm), lb = fmtNm(nm), tw = c.measureText(lb).width;
          c.shadowColor = col; c.shadowBlur = 8; c.fillStyle = col; c.fillRect(x - 1.5, y0, 3, y1 - y0); c.shadowBlur = 0;
          let tx = Math.min(W - 4 - tw / 2, Math.max(4 + tw / 2, x));
          if (daVe.length && tx - tw / 2 < daVe[daVe.length - 1] + 4) tx = Math.min(W - 2 - tw / 2, daVe[daVe.length - 1] + 4 + tw / 2);
          c.fillStyle = '#e8ecf4'; c.fillText(lb, tx, y1 + 12); daVe.push(tx + tw / 2);
        });
        c.fillStyle = '#9aa3b5'; c.font = '10px "IBM Plex Mono", monospace'; c.textAlign = 'left'; c.fillText('380', x0, H - 2); c.textAlign = 'center'; c.fillText('580', (x0 + x1) / 2, H - 2); c.textAlign = 'right'; c.fillText('780 nm', x1, H - 2);
      } else {
        cap.textContent = (o.ten || 'Kính cobalt') + ' · lửa sau kính';
        const r = 62, cx = W / 2, cy = H / 2; c.fillStyle = '#0b1a4a'; c.beginPath(); c.arc(cx, cy, r + 6, 0, 6.3); c.fill();
        const col = o.color || '#1d3b72', gr = c.createRadialGradient(cx, cy + 18, 4, cx, cy, r); gr.addColorStop(0, col); gr.addColorStop(0.55, col); gr.addColorStop(1, '#0d1d55');
        c.fillStyle = gr; c.beginPath(); c.arc(cx, cy, r, 0, 6.3); c.fill();
        c.globalAlpha = 0.85; c.fillStyle = col; c.beginPath(); c.moveTo(cx - 18, cy + 40); c.quadraticCurveTo(cx - 20, cy - 10, cx, cy - 45); c.quadraticCurveTo(cx + 20, cy - 10, cx + 18, cy + 40); c.closePath(); c.fill(); c.globalAlpha = 1;
        c.strokeStyle = 'rgba(160,190,255,0.5)'; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, r, 0, 6.3); c.stroke();
      }
      el.dataset.loai = o.loai; el.dataset.vach = (o.vach || []).join(','); el.dataset.color = o.color || '';
    },
    hide() { if (el) el.hidden = true; },
    dangHien: () => !!(el && !el.hidden),
    el: () => el,
  };
}
