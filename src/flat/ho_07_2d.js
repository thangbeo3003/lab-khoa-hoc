// HỌ DỤNG CỤ ĐỢT 07 Ở BỘ MÁY 2D (06/12/2026, FINAL_DANG_BAN 7b G3, G4, G5; 7b.2). Cùng nghĩa với kit/ho_07_3d.js (3D) và cùng luật kit/ho_07_chung.js.
// flat/labset2d.js gọi: KIND2D_07 (bảng món), kOf07 (K của món theo khai báo), taoHo07(H) → { build, dat, reset, draw, veNoi, verbs, chan, canh, lacPheu, laiTaiCho, noiTren, thaNoi, tick }.
// H là các hàm của bộ máy 2D (canvas đang vẽ, hop, setFocus, xuongBan, drawVessel…), truyền vào để tệp này không giữ trạng thái riêng.
// Đơn vị: cm thật, y âm là đi lên (như labset2d); gốc món ở chân món, pos.rot quay quanh gốc (dương = theo chiều kim đồng hồ trên màn).
// Ảnh: kho assets/flat (bunsen, flame_loop, spectroscope, cobalt_glass, deflag_spoon, condenser, sep_funnel, distill_flask LAB-012; gas_receiver, trough, carbide_lumps).
// Điểm trên ảnh (điểm ảnh gốc) đo bằng PIL trên chính ảnh, ghi ở bảng DIEM.
import { NOI_NUOC, LUA_XANH, val, ho07Moi, tenGoc, chip07, denBat, nuocMo, denCua, dayCua, mauDay, nhungMau, ruaDay, dotDay, chanHo07, nhacApSuat, datApSuat, khungNhin, cumBoLap, klrCuaLo, laKimLoaiKiem, noiTrenChat } from '../kit/ho_07_chung.js';

export const KIND2D_07 = {
  burner: { img: 'bunsen', h: 16, r: true, name: 'Đèn khí' },
  loop: { img: 'flame_loop', w: 18, r: true, name: 'Dây đốt' },
  spectroscope: { img: 'spectroscope', w: 13, r: true, name: 'Kính quang phổ' },
  cobalt: { img: 'cobalt_glass', w: 5, r: true, name: 'Kính cobalt' },
  deflag: { img: 'deflag_spoon', h: 30, r: true, name: 'Muôi đốt' },
  gasjar: { img: 'gas_receiver', w: 8.2, r: true, name: 'Bình thu khí' },
  condenser: { img: 'condenser', w: 22, r: true, name: 'Sinh hàn' },
  sepfunnel: { img: 'sep_funnel', h: 24, r: true, vessel: true, rong: true, cap: 125, lmax: 0.82, name: 'Phễu chiết' },
  trough: { img: 'trough', w: 22, r: true, vessel: true, rong: true, cap: 500, lmax: 0.8, name: 'Chậu thuỷ tinh' },
};
/* điểm ảnh gốc: muôi (đĩa chắn hàng 990–1255, chén cột 374–684 hàng 4093–4234); sinh hàn (trục hàng 263, ống trong 7–2016, áo nước hàng 173–338 cột 290–1741);
   phễu chiết (đáy bầu hàng 1400, khoá hàng 1449–1676); bình cất (nhánh ra 1333, 603); bình thu khí (bỏ vòm trên tới hàng 150, thân rộng 316,9) */
const DIEM = {
  muoi: { d0: 990, d1: 1255, chenX: 529, chenY: 4093, rodY: 900 },
  sh: { truc: 263, x0: 7, x1: 2016, ao: [173, 338], aoX: [290, 1741], ong: [239, 288] },
  pheu: { khoa: 1449 },
  cat: { ra: [1333, 603] },
  thu: { y0: 150, than: 316.9 },
};
const LUA_H = 6, CAO_PHEU = 10.5, GOC_SH = 0.32, GOC_MIN = 0.12; /* lửa đèn khí cao 6 cm; phễu chiết đứng trên vòng giá: đầu cuống cao 10,5 cm (như 3D tip 1,05); sinh hàn chếch xuống 0,32 rad, thoải tới 0,12 rad nếu bình hứng cao (gocSH) */
const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lin = (k) => k;
const toHex = (c) => (typeof c === 'string' ? c : '#' + (c >>> 0).toString(16).padStart(6, '0'));
const R = (a, p) => ({ x: p.x * Math.cos(a) - p.y * Math.sin(a), y: p.x * Math.sin(a) + p.y * Math.cos(a) });
const cong = (p, q) => ({ x: p.x + q.x, y: p.y + q.y });
/* bình được đặt lên mặt bếp cùng cột (7b.1 G4 + BM_06 M06c): bình của bộ lắp (tram 'bo'/'bep'), bình cất hoặc cốc đun cách thuỷ cùng cột bếp */
export const trenBep = (it) => it.spec.tram === 'bo' || it.spec.tram === 'bep' || it.kind === 'sideflask' || it.kind === 'beaker';

/* K của món theo khai báo: bình cất có nhánh khai opts.vessel → bình phản ứng có mực (cap mL, mặc định 250) */
export function kOf07(spec, K) {
  const o = spec.opts || {};
  if (spec.kind === 'sideflask' && o.vessel) return { ...K, vessel: true, rong: true, cap: o.cap || 250, lmax: 0.4 };
  return K;
}

export function taoHo07(H) {
  const { META, IM, drawFlatImg, rgba, hop, setFocus, xuongBan, drawVessel, mix, WATER, host } = H;
  const c = () => H.c(), T0 = () => H.T0();
  const its = (B) => Object.values(B.items);
  let kn = null; const khung = () => kn || (kn = khungNhin(host));
  const colOf = (v) => (v.lookA != null ? v.tintC : mix(WATER, v.tintC, v.tintK));

  /* ---------- điểm của món (toạ độ món, chưa quay) ---------- */
  const dauL = (it) => (it.kind === 'loop' ? { x: it.tipX07 || 0, y: -it.h * 0.5 } : it.kind === 'deflag' ? { x: -(it.uh || it.h) / 2 - (it.cy07 || 0), y: -it.h * 0.5 + (it.cx07 || 0) } : { x: 0, y: 0 });
  const truc = (it) => ({ x: 0, y: -(it.AX07 || 0) }); /* tâm trục sinh hàn */
  const portL = (it) => (it.kind === 'sideflask' && it.m ? { x: (DIEM.cat.ra[0] - it.m.cx) * it.s, y: -(it.m.bottom - DIEM.cat.ra[1]) * it.s } : null);
  const voiNhon = (it) => !!(it.spec.opts || {}).voiNhon;
  const dauOngL = (it) => { const p = portL(it); return p && voiNhon(it) ? { x: p.x + 2.2, y: p.y + 0.45 } : p; }; /* đầu nhánh vuốt nhọn (11-32): dài thêm 2,2 cm */
  const dauOng = (it) => { const p = dauOngL(it); return p ? cong(it.pos, R(it.pos.rot || 0, p)) : null; };
  /* tư thế theo ĐẦU món: đầu (hoặc điểm loc) ở P, quay a */
  const datDau = (it, P, a, loc = dauL(it)) => { const r = R(a, loc); it.pos.rot = a; it.pos.x = P.x - r.x; it.pos.y = P.y - r.y; };
  const dangO = (it, loc = dauL(it)) => { const r = R(it.pos.rot || 0, loc); return { P: { x: it.pos.x + r.x, y: it.pos.y + r.y }, a: it.pos.rot || 0 }; };
  const nghi = (it) => { const l = dauL(it); return { P: { x: it.home.x + l.x, y: it.home.y + l.y }, a: 0 }; };
  const di = (it, to, dur = 0.6, arc = 0) => ({ dur, start() { this.a = dangO(it); this.b = typeof to === 'function' ? to() : to; },
    fn(k) { const P = { x: lerp(this.a.P.x, this.b.P.x, k), y: lerp(this.a.P.y, this.b.P.y, k) - Math.sin(Math.PI * k) * arc }; datDau(it, P, lerp(this.a.a, this.b.a, k)); } });
  const veNghi = (it, dur = 0.6) => [di(it, () => nghi(it), dur, 3), { dur: 0.02, start() { it.pos.x = it.home.x; it.pos.y = it.home.y; it.pos.rot = 0; } }];
  /* điểm giữa ngọn lửa: đèn khí 42 % chiều cao lửa trên miệng ống; đèn cồn ngay trên bấc */
  const diemLua = (T) => (T.kind === 'burner' ? { x: T.pos.x, y: T.pos.y - T.h - LUA_H * 0.42 } : { x: T.pos.x, y: T.pos.y - T.h - 1.0 });
  const mauDen = (it) => { const l = (it.spec.opts || {}).lua; return typeof l === 'string' && l[0] === '#' ? l : l === 'vang' ? '#ffc04d' : LUA_XANH; };
  /* lửa đèn nhuộm màu hex (lẫn màu lan: dây chưa rửa, G3.4); hex null: về màu gốc */
  const datLuaDen = (B, T, hex, lan) => { T.lua07 = hex || lan ? { hex: hex || null, lan: lan || null } : null; };

  /* ---------- dựng ---------- */
  function build(B) {
    ho07Moi(B);
    B.denBat = (id) => denBat(B, id);
    B.dayChuaRua = (id) => !!(B.day07[id] || {}).ban;
    B.nuoc = (id, on) => { const it = B.items[id]; if (it) it.nuoc07 = !!on; };
    B.nuocMo = (id) => nuocMo(B, id);
    B.ngung = (id, k, h) => { const it = B.items[id]; if (it) it.ngung07 = k > 0.01 ? { k: clamp(k, 0, 1), hex: h != null ? toHex(h) : (it.ngung07 && it.ngung07.hex) || '#dfeaf0' } : null; };
    B.ngonLua = (id, k, h, phu) => { const it = B.items[id]; if (!it) return; if (it.kind === 'burner') { B.den07[id] = k > 0.01; it.lua07 = h ? { hex: toHex(h), lan: phu ? toHex(phu) : null } : null; } else it.lua07 = k > 0.01 ? { k: clamp(k, 0, 1), hex: h != null ? toHex(h) : '#ffcf33', muoi: phu ? toHex(phu) : null } : null; };
    B.khi = (id, k, h) => { const it = B.items[id]; if (it) it.khi07 = k > 0.01 ? { k: clamp(k, 0, 1), hex: h != null ? toHex(h) : '#dfe6ea' } : null; };
    B.chat = (id, k, h) => { const it = B.items[id]; if (!it) return; it.chatSet07 = true; const kk = clamp(+k || 0, 0, 1); it.chat07 = kk > 0.01 ? { k: kk, hex: h != null ? toHex(h) : (it.chat07 && it.chat07.hex) || '#ebd234' } : null; }; /* BM_06 (M07b): lượng & màu chất rắn trên muôi đốt */
    B.lap = (id) => B.lap07[id] || null;
    /* điểm đo cho bàn thử (cm, y đi lên; cùng nghĩa ở 3D, z = 0) */
    B.diem07 = (id, loai) => { const it = B.items[id]; if (!it) return null; const rot = it.pos.rot || 0; let p = null;
      if (loai === 'dau') p = dangO(it).P; else if (loai === 'lua') p = diemLua(it); else if (loai === 'port') p = dauOng(it);
      else if (loai === 'mieng') p = B.vessel[id] ? B.vessel[id].mouth() : { x: it.pos.x, y: it.pos.y - it.h };
      else if ((loai === 'shCao' || loai === 'shThap') && it.L07) p = cong(cong(it.pos, R(rot, truc(it))), R(rot, { x: loai === 'shCao' ? -it.L07 / 2 : it.L07 / 2, y: 0 }));
      return p ? { x: p.x, y: -p.y, z: 0 } : null; };
    B.datHo07 = (moi) => dat(B, moi);
    its(B).forEach((it) => {
      const v = B.vessel[it.id], m = it.m, f = B.lop && it.spec.lop === 'sau' ? 0.9 : 1;
      if (it.kind === 'gasjar') { const cap = (it.spec.opts || {}).cap || 500; it.cap07 = cap; it.h = (Math.max(6, cap / 47.8) + 0.4) * f; it.w = 9.06 * f; it.L = it.R = 4.6 * f; }
      if (it.kind === 'loop') {
        if ((it.spec.opts || {}).chat === 'Cu') { it.w = 18; it.h = 1.3; it.L = it.R = 9; it.tipX07 = -7.8; }
        else if (m) it.tipX07 = (m.left + 25 - m.cx) * it.s;
      }
      if (it.kind === 'cobalt') { it.w = 5.0; it.h = 6.2; it.L = it.R = 2.5; }
      if (it.kind === 'deflag' && m) { it.uh = it.h; it.uw = it.w; it.cx07 = (DIEM.muoi.chenX - m.cx) * it.s; it.cy07 = -0.6 * (it.uh / 30); it.w = it.uh; it.L = it.R = it.uh / 2; it.h = Math.max(4.4, it.uw * 0.82); it.aUp07 = -Math.PI / 2; } /* BM_01: nằm ngang trên bàn lúc nghỉ như 3D (chén trái, đĩa + móc phải), cầm đi thì dựng đứng aUp07 */
      if (it.kind === 'condenser' && m) { it.L07 = (DIEM.sh.x1 - DIEM.sh.x0) * it.s; it.AX07 = (m.bottom - DIEM.sh.truc) * it.s; }
      if (it.kind === 'sepfunnel' && v) { const sc = it.h / 24; v.floor = () => 8.7 * sc; v.halfIn = () => 2.6 * sc; it.L = Math.max(it.L, 6.8 * sc); } /* lòng phễu tính từ đáy bầu; trụ giá bên trái */
      if (it.kind === 'clamp' && (it.spec.opts || {}).giu) { it.L = it.R = 0; } /* giá kẹp sinh hàn không chiếm chỗ của dải */
      if (v) ganVatNoi(v);
    });
    duCho(B);
  }
  /* G5: mẩu kim loại nổi chạy trên mặt thoáng: vatNoi(k, màu), k 1 → 0 nhỏ dần */
  function ganVatNoi(v) {
    v.vatNoi = (k, h) => { const k1 = clamp(+k || 0, 0, 1); v.noi07 = k1 > 0.01 ? { k: k1, hex: h != null ? toHex(h) : (v.noi07 && v.noi07.hex) || '#d8dde3' } : null; };
    v.vatNoiK = () => (v.noi07 ? v.noi07.k : 0);
  }

  /* ---------- bộ lắp (G4.2): chỗ lắp từng món, chừa chỗ cho chuỗi bên phải bình gốc ---------- */
  const lapSteps = (B) => (B.d.steps || []).filter((s) => s.verb === 'assemble' && B.items[s.item] && B.items[s.to]);
  const gocCua = (B, id) => { let x = id, n = 0; const by = {}; lapSteps(B).forEach((s) => { by[s.item] = s.to; }); while (by[x] && n++ < 10) x = by[x]; return x; };
  /* góc sinh hàn id (G4.2, như 3D): chếch xuống GOC_SH; bình hứng cao quá thì thoải bớt cho đầu ra cao hơn miệng bình hứng 1 cm (không dưới GOC_MIN). yCao: y (xuống dương) của đầu cao */
  const gocSH = (B, id, yCao) => { const s = lapSteps(B).find((q) => q.to === id), H = s && B.items[s.item]; if (!H) return GOC_SH; const yM = (H.home0 || H.home).y - H.h - 1; return clamp(Math.asin(clamp((yM - yCao) / B.items[id].L07, -1, 1)), GOC_MIN, GOC_SH); };
  /* tư thế lắp {x, y, rot} (chân món) của món id vào to; tp: tư thế của to (null: chỗ nghỉ) */
  function viTriLap(B, id, to, tp) {
    const I = B.items[id], T = B.items[to], b = tp || { x: T.home.x, y: T.home.y, rot: T.rot07 || 0 }, y0 = (I.home0 || I.home).y;
    if (I.kind === 'dropfunnel' || I.kind === 'sepfunnel') return { x: b.x, y: b.y - T.h + 4.5, rot: 0 };
    const po = portL(T);
    if (I.kind === 'condenser' && po) { const p = cong(b, po), L = I.L07, g = gocSH(B, id, p.y), A = { x: p.x + (Math.cos(g) * L) / 2, y: p.y + (Math.sin(g) * L) / 2 }, q = R(g, truc(I)); return { x: A.x - q.x, y: A.y - q.y, rot: g }; }
    if (T.kind === 'condenser') { const rot = b.rot || 0, A = cong(b, R(rot, truc(T))), lo = cong(A, R(rot, { x: T.L07 / 2, y: 0 })); return { x: lo.x + 0.5, y: y0, rot: 0 }; }
    const re = po ? b.x + po.x : b.x + T.R; return { x: re + I.L + 3, y: y0, rot: 0 };
  }
  function tuTheLap(B, chi) { const P = {}; lapSteps(B).forEach((s) => { if (chi && !chi(s)) return; P[s.item] = viTriLap(B, s.item, s.to, P[s.to] || null); }); return P; }
  const mepPhai = (I, p) => { if (I.kind !== 'condenser') return p.x + I.R; const A = cong(p, R(p.rot, truc(I))); return A.x + (Math.cos(p.rot) * I.L07) / 2 + 0.6; };
  /* chừa chỗ (dựng bàn): bề ngang chuỗi bên phải bình gốc; cột của bình gốc rộng đủ cả bếp, giá dưới nó. du07: thêm vào bề ngang khi xếp lớp; dx07: dời cột sau khi xếp;
     reR07: mép phải chuỗi so với chân bình gốc (khung cảnh tính tới đó) */
  function duCho(B) {
    const ls = lapSteps(B); if (!ls.length) return;
    [...new Set(ls.map((s) => gocCua(B, s.item)))].forEach((g) => {
      const G = B.items[g], P = { [g]: { x: 0, y: 0, rot: 0 } }; let re = G.R;
      ls.forEach((s) => { const tp = P[s.to]; if (!tp) return; const I = B.items[s.item], p = viTriLap(B, s.item, s.to, tp); P[s.item] = p; re = Math.max(re, mepPhai(I, p)); });
      const cot = its(B).filter((q) => q === G || (q.spec.tram != null && q.spec.tram === G.spec.tram && q.spec.lop === G.spec.lop && Math.abs(q.spec.at[0] - G.spec.at[0]) < 0.05));
      const Lc = Math.max(...cot.map((q) => q.L)), wNeed = Lc + Math.max(re, ...cot.map((q) => q.R));
      G.du07 = Math.max(0, wNeed - (G.L + G.R)); G.dx07 = Lc - wNeed / 2; G.reR07 = re;
    });
  }
  const anLap = (B, a, b) => { const ls = lapSteps(B), cho = (id) => ls.some((s) => s.item === id) && !B.lap07[id]; return cho(a) || cho(b); }; /* ống dẫn khí tới món chưa lắp thì ẩn */
  /* đặt chỗ (sau xếp bàn: moi = true; sau reset, sau lắp: false) */
  function dat(B, moi) {
    const L = B.boCuc, ls = lapSteps(B), lapIds = new Set(ls.map((s) => s.item)), ranh = !B.seq.busy();
    if (moi) {
      its(B).forEach((g) => { if (!g.dx07) return; const k = L && L.cot[g.id]; its(B).forEach((it) => { if (it === g || (k && it.spec.lop && !it.host && L.cot[it.id] === k)) it.home.x += g.dx07; }); });
      its(B).forEach((it) => { it.treo07 = false; if (!(B.vessel[it.id] || it.kind === 'beaker') || !trenBep(it) || !L) return; const pl = its(B).find((q) => q.kind === 'hotplate' && q !== it && L.cot[q.id] && L.cot[q.id] === L.cot[it.id]); if (pl) { const dy = pl.m && pl.m.deck ? (pl.m.bottom - pl.m.deck[1]) * pl.s : pl.h * 0.75; it.elev = pl.elev + dy; it.home.y = -it.elev; it.treo07 = true; } });
      its(B).forEach((it) => { if (it.kind === 'sideflask' && !it.treo07 && it.spec.tram === 'bo' && it.elev <= 4.5) { it.elev += 1.4; it.home.y = -it.elev; it.treo07 = true; } }); /* BM_06 (M10d): bình cầu nhánh kẹp trên giá sắt không bếp đứng cao hơn đế đen của clamp */
      its(B).forEach((it) => { if (it.kind === 'sepfunnel') { it.elev += CAO_PHEU * (it.h / 24); it.home.y = -it.elev; it.treo07 = true; } if (it.kind === 'dropfunnel' && lapIds.has(it.id)) { it.elev += 2.2; it.home.y = -it.elev; it.treo07 = true; } if (lapIds.has(it.id)) it.home0 = { x: it.home.x, y: it.home.y }; });
    }
    if (ls.length) {
      const P = tuTheLap(B, (s) => !!B.lap07[s.item]);
      lapIds.forEach((id) => {
        const it = B.items[id], p = B.lap07[id] && P[id]; if (!it) return;
        if (p) { it.home.x = p.x; it.home.y = p.y; it.rot07 = p.rot; } else if (it.home0) { it.home.x = it.home0.x; it.home.y = it.home0.y; it.rot07 = 0; }
        it.elev = -it.home.y; it.treo07 = !!p || it.kind === 'sepfunnel' || (it.kind === 'dropfunnel' && lapIds.has(it.id));
        if (ranh) { it.pos.x = it.home.x; it.pos.y = it.home.y; it.pos.rot = it.rot07 || 0; }
      });
      B.pipes.forEach((p) => { if (anLap(B, p.a.id, p.b.id)) p.on = false; });
    }
    /* giá kẹp của bộ (tram 'bo'): opts.giu = id sinh hàn → tay kẹp ôm giữa sinh hàn (tư thế lắp); không thì ôm cổ bình cất cùng cột */
    its(B).filter((cl) => cl.kind === 'clamp' && cl.spec.tram === 'bo' && cl.m).forEach((cl) => {
      const giu = (cl.spec.opts || {}).giu, sh = giu && B.items[giu]; let x, y;
      if (sh) { const pa = tuTheLap(B)[giu], p = pa || { x: sh.home.x, y: sh.home.y, rot: sh.rot07 || 0 }, A = cong(p, R(p.rot, truc(sh))); x = A.x; y = A.y; if (!pa) { cl.elev = sh.elev; cl.home.y = -cl.elev; } } /* bàn không có việc lắp: giá đứng sau sinh hàn đang nằm, chân giá ngang chân sinh hàn */
      else { const g = its(B).find((q) => q.kind === 'sideflask' && L && L.cot[q.id] && L.cot[q.id] === L.cot[cl.id]) || its(B).find((q) => q.kind === 'sideflask' && q.spec.tram === 'bo'); if (!g) return; x = g.home.x; y = g.home.y - g.h * 0.82; }
      const m = cl.m, hcm = Math.max(12, -y - cl.elev + 5); cl.s = hcm / (m.bottom - (m.top || 0)); cl.h = hcm; cl.w = m.w * cl.s;
      cl.home.x = x; cl.kep06 = { x, y }; if (ranh) { cl.pos.x = cl.home.x; cl.pos.y = cl.home.y; }
    });
  }

  /* ---------- trạng thái đầu ---------- */
  function reset(B) {
    ho07Moi(B); khung().hide(); B.muoiTrong = null;
    its(B).forEach((it) => {
      if (it.kind === 'burner') { it.lua07 = null; chip07(B, it.id, 'tắt'); }
      if (it.kind === 'loop') { it.mau07 = null; if ((it.spec.opts || {}).chat === 'Cu') { if (it.spec.tag) B.tag(it.id, it.spec.tag); } else chip07(B, it.id, 'sạch'); }
      if (it.kind === 'deflag') { it.chatSet07 = false; it.mauBot07 = null; it.chat07 = null; it.lua07 = null; it.dia07 = null; it.trong = null; }
      if (it.kind === 'gasjar') { it.lid07 = 0; it.khi07 = null; it.vol = null; }
      if (it.kind === 'condenser') { it.nuoc07 = undefined; it.ngung07 = null; }
      if (it.kind === 'sepfunnel') { it.mo07 = 0; it.nut07 = true; it.xa07 = null; if (it.spec.tag) B.tag(it.id, it.spec.tag); }
      if (it.kind === 'sideflask') it.lua07 = null;
      if (it.kind === 'lamp') it.lua07 = null;
    });
    Object.values(B.vessel).forEach((v) => { if (v.vatNoi) v.vatNoi(0); });
    dat(B, false);
  }
  const nong = (B) => its(B).some((it) => (it.kind === 'hotplate' || it.kind === 'thermo') && (it.temp || 25) > 40);
  const chan = (B, s, o) => chanHo07(B, s, o, nong);

  /* ---------- mỗi khung: muôi đang cháy trong bình (lower): lửa theo color(B) / tam(B); hết lượt chạy (hoặc 2 s) thì muôi về chỗ, nắp đậy lại ---------- */
  function tick(B, dt) {
    const M = B.muoiTrong; if (!M) return;
    const S = M.S;
    if (!M.ve) {
      const k = M.s.tam != null ? clamp(+val(M.s.tam, B) || 0, 0, 1) : 1, h = val(M.s.color, B);
      S.lua07 = { k, hex: h != null ? toHex(h) : (S.lua07 && S.lua07.hex) || '#6f8cff' }; M.t += dt;
      if (!S.chatSet07) {
        const tagTxt = (B.shown && B.shown[S.id]) || S.spec.tag || '';
        if (k > 0.01 && S.chat07) S.chat07.k = Math.max(0.18, 1 - M.t * 0.22);
        else if (k <= 0.01) S.chat07 = /\bdư\b/i.test(tagTxt) ? { k: 0.45, hex: S.mauBot07 || '#ebd234' } : null;
      }
    }
    if (!M.ve && !B.seq.busy() && (B.run ? B.run.done : M.t > 2)) {
      M.ve = true; const J = M.J, aU = S.aUp07 || 0;
      if (!S.chatSet07) {
        const tagTxt = (B.shown && B.shown[S.id]) || S.spec.tag || '';
        const con = M.s.con != null ? clamp(+val(M.s.con, B) || 0, 0, 1) : /\bdư\b/i.test(tagTxt) ? 0.45 : 0;
        S.chat07 = con > 0.01 ? { k: con, hex: S.mauBot07 || '#ebd234' } : null;
      }
      setFocus(B, [J.id, S.id]);
      const seq = [di(S, () => ({ P: { x: J.pos.x, y: J.pos.y - J.h - 4 }, a: aU }), 0.6),
        { dur: 0.02, start() { S.trong = null; S.lua07 = null; S.dia07 = null; B.chay07[S.id] = false; } }, ...veNghi(S, 0.7), { dur: 0.4, fn: (k) => { J.lid07 = 1 - k; } }];
      B.seq.play(seq, () => { B.muoiTrong = null; setFocus(B, [J.id, S.id]); });
    }
  }

  /* ---------- VẼ (trong placeItem: gốc ở chân món) ---------- */
  function veLua(C, x, y, h, hex, lan, w0) { /* ngọn lửa từ (x, y) lên cao h: vỏ màu hex, lưỡi màu lan (lẫn), lõi xanh nhạt */
    if (!(h >= 0.05) || ![x, y, h].every(Number.isFinite)) return; const t = T0(), f = 1 + 0.05 * Math.sin(t * 23 + x * 3) + 0.03 * Math.sin(t * 37), hh = h * f, w = w0 ?? Math.max(0.25, h * 0.2);
    const giot = (ww, hh2, col, a, dx = 0) => { C.beginPath(); C.moveTo(x - ww + dx, y); C.bezierCurveTo(x - ww * 1.1 + dx, y - hh2 * 0.45, x - ww * 0.25 + dx + 0.06 * Math.sin(t * 17), y - hh2 * 0.8, x + dx + 0.08 * Math.sin(t * 13), y - hh2); C.bezierCurveTo(x + ww * 0.25 + dx, y - hh2 * 0.8, x + ww * 1.1 + dx, y - hh2 * 0.45, x + ww + dx, y);
      C.closePath(); const g = C.createLinearGradient(0, y, 0, y - hh2); g.addColorStop(0, rgba(col, a)); g.addColorStop(0.65, rgba(col, a * 0.75)); g.addColorStop(1, rgba(col, 0)); C.fillStyle = g; C.fill(); };
    C.save(); giot(w, hh, hex, 0.62); if (lan) giot(w * 0.5, hh * 0.78, lan, 0.7, w * 0.28); giot(w * 0.5, hh * 0.32, '#cfe6ff', 0.85); C.restore();
  }
  function draw(it) {
    const B = it.B, C = c();
    switch (it.kind) {
      case 'burner': drawFlatImg(C, it.img, it.s); if (denBat(B, it.id)) { const L7 = it.lua07 || {}; veLua(C, 0, -it.h + 0.05, LUA_H, L7.hex || mauDen(it), L7.lan, 0.55); } return true;
      case 'loop': if ((it.spec.opts || {}).chat === 'Cu') return veDayCu(it, C); drawFlatImg(C, it.img, it.s); if (it.mau07) { C.save(); C.fillStyle = rgba(it.mau07, 0.95); C.strokeStyle = 'rgba(60,60,60,0.5)'; C.lineWidth = 0.03; C.beginPath(); C.arc(it.tipX07, -it.h * 0.5, 0.24, 0, 6.3); C.fill(); C.stroke(); C.restore(); } return true;
      case 'cobalt': return veCobalt(it, C);
      case 'deflag': return veMuoi(it, C);
      case 'gasjar': return veBinhThu(it, C);
      case 'condenser': return veSinhHan(B, it, C);
      case 'sepfunnel': return vePheu(B, it, C);
      case 'dropfunnel': if (!B.lap07[it.id] && it.treo07) veGiaPheuNho(it, C); return false;
      case 'sideflask': return B.vessel[it.id] ? veBinhCat(B, it, C) : false;
      default: return false;
    }
  }
  function veDayCu(it, C) { /* BM_04 (mục 21): dây đồng xoắn có cán thuỷ tinh cách nhiệt, đầu lò xo 5 vòng đổi 3 màu (#c8643b đỏ đồng / #25272b CuO đen / #e06d44 Cu đỏ sáng) */
    const y = -it.h * 0.5, col = it.mau07 || '#c8643b', toi = /^#([0-3][0-9a-f])/i.test(col);
    C.save();
    const g = C.createLinearGradient(0, y - 0.24, 0, y + 0.24); g.addColorStop(0, '#eef5f8'); g.addColorStop(0.5, '#c7d8e0'); g.addColorStop(1, '#8fa3ae');
    C.fillStyle = g; C.strokeStyle = 'rgba(60,78,88,0.65)'; C.lineWidth = 0.05; C.beginPath(); C.roundRect(1.2, y - 0.23, 7.6, 0.46, 0.22); C.fill(); C.stroke();
    C.fillStyle = 'rgba(255,255,255,0.72)'; C.fillRect(1.5, y - 0.14, 7.0, 0.08);
    C.strokeStyle = '#9b4827'; C.lineWidth = 0.2; C.lineCap = 'round'; C.beginPath(); C.moveTo(1.25, y); C.lineTo(-5.65, y); C.stroke();
    C.strokeStyle = '#d8754b'; C.lineWidth = 0.09; C.beginPath(); C.moveTo(1.2, y - 0.03); C.lineTo(-5.6, y - 0.03); C.stroke();
    for (let i = 0; i < 5; i++) {
      const cx = -5.9 - i * 0.65;
      C.strokeStyle = toi ? '#141619' : rgba(col, 1, 0.72); C.lineWidth = 0.24; C.beginPath(); C.ellipse(cx, y, 0.24, 0.38, 0.22, 0, Math.PI * 2); C.stroke();
      C.strokeStyle = col; C.lineWidth = 0.15; C.beginPath(); C.ellipse(cx, y, 0.24, 0.38, 0.22, 0, Math.PI * 2); C.stroke();
      if (!toi) { C.strokeStyle = 'rgba(255,225,205,0.65)'; C.lineWidth = 0.05; C.beginPath(); C.ellipse(cx - 0.04, y - 0.04, 0.22, 0.34, 0.22, 3.4, 5.4); C.stroke(); }
    }
    C.restore();
    return true;
  }
  function veCobalt(it, C) { /* BM_04 (mục 17): tấm kính lọc mỏng xanh cobalt trong mờ (LAB-028) trong khung viền thép mảnh + cán cầm và chân đế nhỏ, khớp khối 3D makeCobalt */
    const wK = 4.8, hK = 4.4, cy = -3.9, x0 = -wK / 2, y0 = cy - hK / 2;
    C.save();
    C.fillStyle = '#23272e'; C.beginPath(); C.ellipse(0, -0.14, 1.4, 0.26, 0, 0, Math.PI * 2); C.fill();
    C.fillStyle = '#2f353e'; C.fillRect(-0.18, y0 + hK, 0.36, -0.14 - (y0 + hK));
    C.fillStyle = 'rgba(255,255,255,0.22)'; C.fillRect(-0.08, y0 + hK, 0.08, -0.14 - (y0 + hK));
    C.save(); C.beginPath(); C.roundRect(x0 + 0.14, y0 + 0.14, wK - 0.28, hK - 0.28, 0.14); C.clip();
    if (IM[it.img] && it.m) { C.globalAlpha = 0.76; C.drawImage(IM[it.img], x0, y0, wK, hK); C.globalAlpha = 1; }
    else { C.fillStyle = 'rgba(18,36,178,0.74)'; C.fillRect(x0, y0, wK, hK); }
    const gl = C.createLinearGradient(x0, y0, x0 + wK, y0 + hK);
    gl.addColorStop(0, 'rgba(200,224,255,0.28)'); gl.addColorStop(0.32, 'rgba(255,255,255,0.06)'); gl.addColorStop(0.52, 'rgba(205,228,255,0.24)'); gl.addColorStop(0.68, 'rgba(20,40,160,0)'); gl.addColorStop(1, 'rgba(180,210,255,0.16)');
    C.fillStyle = gl; C.fillRect(x0, y0, wK, hK); C.restore();
    C.strokeStyle = '#2d323a'; C.lineWidth = 0.2; C.beginPath(); C.roundRect(x0 + 0.1, y0 + 0.1, wK - 0.2, hK - 0.2, 0.18); C.stroke();
    C.strokeStyle = 'rgba(215,225,240,0.42)'; C.lineWidth = 0.05; C.beginPath(); C.roundRect(x0 + 0.19, y0 + 0.19, wK - 0.38, hK - 0.38, 0.12); C.stroke();
    C.restore();
    return true;
  }
  function veGiaPheuNho(it, C) { /* BM_04 (mục 19): giá vòng sắt đỡ phễu nhỏ giọt ở trạng thái chưa lắp (đứng yên ở chỗ nghỉ, cuống cách mặt bàn 2,2 cm) */
    C.save(); C.rotate(-(it.pos.rot || 0)); C.translate(it.home.x - it.pos.x, it.home.y - it.pos.y);
    const day = 2.2, rx = -3.4, yv = -it.h * 0.56;
    C.fillStyle = '#2b2f35'; C.beginPath(); C.roundRect(-5.0, day - 0.45, 4.4, 0.45, 0.12); C.fill();
    C.fillStyle = '#9aa2aa'; C.fillRect(rx - 0.18, yv - 2.2, 0.36, day - (yv - 2.2) - 0.4);
    C.fillStyle = 'rgba(255,255,255,0.35)'; C.fillRect(rx - 0.11, yv - 2.2, 0.09, day - (yv - 2.2) - 0.4);
    C.fillStyle = '#5b6168'; C.fillRect(rx - 0.35, yv - 0.32, 0.7, 0.64);
    C.fillStyle = '#8c949c'; C.fillRect(rx, yv - 0.09, -rx - 1.5, 0.18);
    C.strokeStyle = '#7d858d'; C.lineWidth = 0.17; C.beginPath(); C.ellipse(0, yv, 1.6, 0.32, 0, 0, Math.PI * 2); C.stroke();
    C.restore();
  }
  function veMuoi(it, C) {
    const m = it.m, s = it.s, im = IM[it.img], D = DIEM.muoi, uh = it.uh || it.h; if (!m || !im) return false;
    C.save(); C.translate(-uh / 2, -it.h * 0.5); C.rotate(Math.PI / 2);
    if (it.dia07 == null) drawFlatImg(C, it.img, s);
    else { /* đĩa chắn trượt trên cán tới miệng bình (lower): vẽ cán liền, đĩa ở chỗ mới */
      const part = (sy, sh, dy = 0, dh = sh) => C.drawImage(im, 0, sy, m.w, sh, -m.cx * s, (sy - m.bottom) * s + dy, m.w * s, dh * s);
      part(0, D.d0); C.drawImage(im, 0, D.rodY, m.w, D.d0 - D.rodY, -m.cx * s, (D.d0 - m.bottom) * s, m.w * s, (D.d1 - D.d0) * s); part(D.d1, m.h - D.d1);
      const dyDia = (it.dia07 - dangO(it).P.y) + (D.chenY - (D.d0 + D.d1) / 2) * s; part(D.d0, D.d1 - D.d0, dyDia);
    }
    const cx = (D.chenX - m.cx) * s, cy = -(m.bottom - D.chenY) * s;
    if (it.chat07 && it.chat07.k > 0.01) { const q = Math.max(0.3, Math.cbrt(it.chat07.k)); C.save(); C.fillStyle = it.chat07.hex; C.beginPath(); C.ellipse(cx, cy + 0.2, 0.95 * q, 0.38 * q, 0, Math.PI, 0); C.fill(); C.restore(); }
    if (it.lua07 && it.lua07.k > 0.01) veLua(C, cx, cy, 2.8 * it.lua07.k, it.lua07.hex, null, 0.7);
    C.restore();
    return true;
  }
  function veBinhThu(it, C) {
    const m = META[it.img], im = IM[it.img], D = DIEM.thu, f = it.w / 9.06; if (!m || !im) return false;
    const sx = (8.2 * f) / D.than, sy = it.h / (m.bottom - D.y0), hw = 3.9 * f;
    if (it.khi07 || it.vol) { const k = it.khi07 ? it.khi07.k : 0.35, fr = it.vol != null && it.cap07 ? clamp(it.vol / it.cap07, 0, 1) : 1, hh = (it.h - 0.5) * fr; if (k > 0.01 && fr > 0.01) { C.save(); C.fillStyle = rgba(it.khi07 ? it.khi07.hex : '#dfe6ea', 0.08 + 0.5 * k); C.fillRect(-hw + 0.2, -it.h + 0.3, 2 * hw - 0.4, hh); C.restore(); } }
    C.save(); C.globalCompositeOperation = 'hard-light'; C.drawImage(im, 0, D.y0, m.w, m.h - D.y0, -m.cx * sx, -it.h, m.w * sx, (m.h - D.y0) * sy); C.restore();
    const lx = (it.lid07 || 0) * 7 * f; C.save(); C.fillStyle = 'rgba(214,232,238,0.7)'; C.strokeStyle = 'rgba(90,120,130,0.75)'; C.lineWidth = 0.06; C.beginPath(); C.rect(-hw - 0.6 + lx, -it.h - 0.38, 2 * hw + 1.2, 0.38); C.fill(); C.stroke(); C.restore(); /* nắp kính phẳng */
    return true;
  }
  function veSinhHan(B, it, C) {
    const m = it.m, s = it.s, D = DIEM.sh; if (!m) return false;
    const xa = (D.aoX[1] - m.cx) * s, ya0 = (D.ao[0] - m.bottom) * s, ya1 = (D.ao[1] - m.bottom) * s, yo0 = (D.ong[0] - m.bottom) * s, yo1 = (D.ong[1] - m.bottom) * s, L = it.L07, t = T0();
    if (!B.lap07[it.id] && lapSteps(B).some((q) => q.item === it.id)) { /* BM_04 (mục 19): đôi gối đỡ chữ V đỡ sinh hàn khi chưa lắp */
      C.save(); C.rotate(-(it.pos.rot || 0)); C.translate(it.home.x - it.pos.x, it.home.y - it.pos.y); C.fillStyle = '#343941';
      [-xa * 0.72, xa * 0.72].forEach((xg) => { C.beginPath(); C.moveTo(xg - 0.55, 0); C.lineTo(xg + 0.55, 0); C.lineTo(xg + 0.42, ya1 + 0.25); C.lineTo(xg, ya1 + 0.55); C.lineTo(xg - 0.42, ya1 + 0.25); C.closePath(); C.fill(); });
      C.restore();
    }
    if (nuocMo(B, it.id)) { /* áo nước xanh nhạt; vạch sáng chạy từ vòi vào (dưới, đầu thấp bên phải) tới vòi ra (trên, đầu cao bên trái) */
      C.save(); C.fillStyle = 'rgba(120,190,245,0.42)'; C.fillRect(-xa, ya0, 2 * xa, yo0 - ya0); C.fillRect(-xa, yo1, 2 * xa, ya1 - yo1);
      C.fillStyle = 'rgba(235,248,255,0.55)'; for (let i = 0; i < 7; i++) { const x = xa - ((t * 3.2 + i * (2 * xa / 7)) % (2 * xa)); C.fillRect(x, ya0 + 0.15, 0.9, 0.12); C.fillRect(x + 0.5, ya1 - 0.27, 0.9, 0.12); } C.restore();
    }
    drawFlatImg(C, it.img, s, { flip: true });
    const N = it.ngung07; if (N && N.k > 0.01) { /* dịch ngưng chảy trong ống trong về đầu thấp, nhỏ giọt ở miệng ra */
      const yc = (yo0 + yo1) / 2; C.save(); C.fillStyle = rgba(N.hex, 0.85); for (let i = 0; i < 5; i++) { const x = -L / 2 + ((t * 2.4 + i * (L / 5)) % L); C.beginPath(); C.ellipse(x, yo1 - 0.08, 0.16, 0.07, 0, 0, 6.3); C.fill(); }
      C.translate(L / 2, yc); C.rotate(-(it.pos.rot || 0)); const ph = (t * 1.6) % 1; C.beginPath(); C.arc(0, 0.25 + ph * 3.2, 0.12, 0, 6.3); C.fill(); C.restore();
    }
    return true;
  }
  function vePheu(B, it, C) {
    const v = B.vessel[it.id], m = it.m, s = it.s, im = IM[it.img], sc = it.h / 24; if (!m || !im) return false;
    if (!B.lap07[it.id] && it.treo07) { /* giá + vòng đỡ (vẽ bằng mã, đứng ở chỗ nghỉ của phễu: lúc nhấc phễu đi, giá ở lại) */
      C.save(); C.rotate(-(it.pos.rot || 0)); C.translate(it.home.x - it.pos.x, it.home.y - it.pos.y);
      const day = CAO_PHEU * sc, rx = -5.6 * sc, yv = -8.9 * sc;
      C.fillStyle = '#3d4249'; C.beginPath(); C.roundRect(-8.6 * sc, day - 0.7, 7.4 * sc, 0.7, 0.15); C.fill();
      C.fillStyle = '#9aa2aa'; C.fillRect(rx - 0.28, -15 * sc, 0.56, day + 15 * sc - 0.6); C.fillStyle = 'rgba(255,255,255,0.35)'; C.fillRect(rx - 0.18, -15 * sc, 0.12, day + 15 * sc - 0.6);
      C.fillStyle = '#5b6168'; C.fillRect(rx - 0.55, yv - 0.5, 1.1, 1.0); C.fillStyle = '#8c949c'; C.fillRect(rx, yv - 0.12, -rx - 2.3 * sc, 0.24);
      C.strokeStyle = '#7d858d'; C.lineWidth = 0.22; C.beginPath(); C.ellipse(0, yv, 2.4 * sc, 0.45 * sc, 0, 0, 6.3); C.stroke(); C.restore();
    }
    const yK = (DIEM.pheu.khoa - m.bottom) * s;
    C.save(); C.beginPath(); C.rect(-it.w * 2, -it.h * 1.5, it.w * 4, it.h * 1.5 + yK); C.clip(); drawVessel(v); veNoi(v); C.restore();
    C.save(); C.globalCompositeOperation = 'hard-light'; C.drawImage(im, 0, DIEM.pheu.khoa, m.w, m.h - DIEM.pheu.khoa, -m.cx * s, yK, m.w * s, (m.h - DIEM.pheu.khoa) * s); C.restore();
    if (it.nut07 !== false) { const yN = -(m.bottom - (m.top || 0)) * s; C.save(); C.fillStyle = '#eef0f2'; C.strokeStyle = 'rgba(80,90,100,0.6)'; C.lineWidth = 0.05; C.beginPath(); C.roundRect(-1.0 * sc, yN - 0.9 * sc, 2.0 * sc, 1.6 * sc, 0.2); C.fill(); C.stroke(); C.restore(); } /* nút PTFE ở cổ */
    if (it.mo07 > 0.02) { C.save(); C.fillStyle = 'rgba(40,120,60,0.85)'; C.beginPath(); C.arc(2.6 * sc, yK + 1.2 * sc, 0.22, 0, 6.3); C.fill(); C.restore(); } /* khoá đang mở: chấm xanh cạnh khoá */
    if (it.xa07 != null) { const k = clamp((T0() - it.xa07) / 0.9, 0, 1); if (k < 1) { C.save(); for (let i = 0; i < 4; i++) { C.fillStyle = `rgba(225,228,232,${(0.6 * (1 - k)).toFixed(3)})`; C.beginPath(); C.arc((i - 1.5) * 0.4 * k, 0.4 + 1.6 * k + i * 0.25, 0.25 + 0.6 * k, 0, 6.3); C.fill(); } C.restore(); } } /* khí thoát ở đầu cuống khi xả áp */
    return true;
  }
  function veBinhCat(B, it, C) {
    const v = B.vessel[it.id], o = it.spec.opts || {};
    if (o.solid && v.solidK > 0.01 && META.carbide_lumps && IM.carbide_lumps) { const k = Math.max(0.12, Math.cbrt(v.solidK)), M2 = META.carbide_lumps, ks = (4.4 * k) / (M2.right - M2.left); C.save(); C.translate(0, -v.floor()); drawFlatImg(C, 'carbide_lumps', ks); C.restore(); }
    drawVessel(v); veNoi(v);
    const p = portL(it);
    if (p && voiNhon(it)) { const q = dauOngL(it); C.save(); C.strokeStyle = 'rgba(120,140,150,0.75)'; C.lineWidth = 0.5; C.lineCap = 'round'; C.beginPath(); C.moveTo(p.x - 0.3, p.y - 0.05); C.lineTo(q.x, q.y); C.stroke(); C.strokeStyle = 'rgba(230,240,245,0.7)'; C.lineWidth = 0.22; C.beginPath(); C.moveTo(p.x - 0.3, p.y - 0.05); C.lineTo(q.x, q.y); C.stroke(); C.restore(); }
    const F = it.lua07; if (F && F.k > 0.01) { const q = dauOngL(it) || { x: 0, y: -it.h };
      if (F.muoi) { const t = T0(); C.save(); for (let i = 0; i < 6; i++) { const ph = (t * 0.6 + i / 6) % 1; C.fillStyle = rgba(F.muoi, 0.55 * (1 - ph)); C.beginPath(); C.arc(q.x + 0.15 + Math.sin(t * 2 + i) * 0.4 * ph, q.y - 2.6 * F.k - ph * 4, 0.3 + ph * 0.8, 0, 6.3); C.fill(); } C.restore(); } /* muội đen bay lên trên lửa */
      veLua(C, q.x + 0.15, q.y + 0.1, 3.0 * F.k, F.hex, null, 0.5); }
    return true;
  }
  /* G5: mẩu kim loại nổi trên mặt thoáng, chạy qua lại, sủi bọt quanh */
  function veNoi(v) {
    const N = v.noi07; if (!N || v.fill < 0.005) return; const C = c(), t = T0(), hw = v.halfIn() * 0.6, q = Math.max(0.3, Math.cbrt(N.k || 0)), x = Math.sin(t * 1.7) * hw, y = -v.level(); if (![x, y, q].every(Number.isFinite)) return;
    C.save(); for (let i = 0; i < 7; i++) { const ph = (t * 1.3 + i / 7) % 1, a = i * 0.9; C.fillStyle = `rgba(255,255,255,${(0.75 * (1 - ph)).toFixed(3)})`; C.beginPath(); C.arc(x + Math.cos(a) * (0.5 + ph * 0.5) * q, y - 0.1 - ph * 0.7, 0.07 + 0.05 * (i % 2), 0, 6.3); C.fill(); }
    const g = C.createLinearGradient(x - 0.5 * q, y - 0.4 * q, x + 0.5 * q, y); g.addColorStop(0, rgba(N.hex, 1, 1.2)); g.addColorStop(1, rgba(N.hex, 1, 0.7)); C.fillStyle = g; C.strokeStyle = 'rgba(60,66,72,0.7)'; C.lineWidth = 0.04;
    C.beginPath(); C.ellipse(x, y - 0.1 * q, 0.5 * q, 0.24 * q, 0, 0, 6.3); C.fill(); C.stroke(); C.restore();
  }

  /* ---------- ĐỘNG TÁC (FINAL 7b.2), cùng nghĩa 3D ---------- */
  function vaoLua(B, I, T, dur, khiGiu, a = -0.55) {
    const F = () => diemLua(T), tren = () => { const f = F(); return { P: { x: f.x - 1.5, y: f.y - 5.5 }, a }; };
    return [di(I, tren, 0.6, 3), di(I, () => ({ P: F(), a }), 0.35), { dur, ease: lin, fn: (k) => { if (khiGiu) khiGiu(k); } }];
  }
  const verbs = {
    /* CHÂM / TẮT ĐÈN (G3.2): đèn khí: núm lún, lửa hiện / tắt, chip "· lửa xanh" / "· tắt". Đèn cồn: châm; s.to = id bình có nhánh: mang đèn tới đầu nhánh, châm khí ở đầu ống
       (lửa màu s.color, muội s.muoi), mang đèn về. Tắt có s.to: lửa đầu ống tắt */
    light(B, s) {
      const it = B.items[s.item], on = s.on != null ? !!s.on : !denBat(B, it.id), y0 = it.home.y, T = s.to && B.items[s.to];
      setFocus(B, [it.id, ...(T ? [T.id] : [])]);
      const seq = [{ dur: 0.3, fn: (k) => { it.pos.y = y0 + 0.15 * Math.sin(Math.PI * k); } },
        { dur: 0.02, start() { B.den07[it.id] = on; if (it.kind === 'burner') chip07(B, it.id, on ? 'lửa xanh' : 'tắt'); else if (it.kind === 'lamp') { it.lit = on; if (!T) chip07(B, it.id, on ? 'đang cháy' : 'tắt'); } } }];
      if (T && on && portL(T)) {
        const p0 = { ...it.home };
        seq.push({ dur: 0.9, start() { const t = dauOng(T); this.q = { x: t.x + 0.4, y: t.y + it.h + 1.4 }; }, fn(k) { hop(it, p0, this.q, 3)(k); } },
          { dur: 0.7, start() { B.ngonLua(T.id, 1, s.color || '#ffcf33', s.muoi || null); } },
          { dur: 0.9, start() { this.a = { x: it.pos.x, y: it.pos.y }; }, fn(k) { hop(it, this.a, p0, 3)(k); } });
      }
      if (T && !on) seq.push({ dur: 0.3, start() { B.ngonLua(T.id, 0); } });
      seq.push({ dur: 0.3 });
      return seq;
    },
    /* NHÚNG MẪU (G3.2): lọ trên kệ xuống bàn, mở nút, nhúng đầu vòng dây (muôi: xúc chất, màu s.powderHex), đậy, lọ về kệ. from: id hoặc hàm (B, o) → id */
    sample(B, s, o) {
      const I = B.items[s.item], fid = (typeof s.from === 'function' ? s.from(B, o) : s.from) || (o && o.item), src = B.items[fid]; if (!I || !src) return [{ dur: 0.05 }];
      setFocus(B, [I.id, src.id]);
      const vSrc = B.vessel[src.id], xb = src.tang === 'T3' ? xuongBan(B, src) : null, seq = xb ? [...xb.down] : [], muoi = I.kind === 'deflag', a = I.kind === 'loop' ? (vSrc ? -1.48 : -1.0) : muoi ? (I.aUp07 || 0) : 0;
      const mo = () => ({ x: src.pos.x, y: src.pos.y - src.h }), tren = () => ({ P: { x: mo().x, y: mo().y - 4 }, a }), vao = () => ({ P: { x: mo().x, y: vSrc ? Math.min(src.pos.y - 1.6, vSrc.surfaceY() + 0.4) : mo().y + (muoi ? 1.0 : 1.8) }, a });
      seq.push({ dur: 0.25, start() { if (src.K.label) src.cap = false; } }, di(I, tren, 0.7, 3), di(I, vao, 0.35),
        { dur: 0.5, start() { if (muoi) { const pHex = toHex(val(s.powderHex, B) || '#ebd234'); I.mauBot07 = pHex; I.chatSet07 = false; I.chat07 = { k: 1, hex: pHex }; } else { nhungMau(B, I.id); const cM = val(s.color ?? s.tip ?? (o && o.color), B); I.mau07 = toHex(cM != null ? cM : '#f1f1ee'); } } },
        di(I, tren, 0.35), ...veNghi(I, 0.6), { dur: 0.2, start() { if (src.K.label) src.cap = true; } });
      if (xb) seq.push(...xb.up);
      return seq;
    },
    /* ĐỐT (G3.2): đầu vòng dây / chén muôi vào lửa đèn dur giây; lửa đèn nhuộm s.color (dây bẩn: lẫn màu cũ, G3.4) rồi về màu gốc; s.tip đổi màu đầu dây (dây Cu phủ CuO đen). Muôi: chất chảy (s.melt), bắt cháy (lửa màu s.color),
       giữ cháy cạnh bình thu khí chờ việc lower. role 'prepare', không mở lượt chạy */
    flame(B, s) {
      const I = B.items[s.item], T = B.items[denCua(B, s)], dur = s.dur ?? 2, h0 = val(s.color, B), hex = h0 != null ? toHex(h0) : null, t0 = s.tip != null ? val(s.tip, B) : null, tipHex = t0 != null ? toHex(t0) : null; if (!I || !T) return [{ dur: 0.05 }];
      setFocus(B, [I.id, T.id]);
      if (I.kind === 'deflag') {
        const aF = Math.max(I.aUp07 || -1.57, -0.34), aW = Math.max(I.aUp07 || -1.57, -0.42), J = its(B).find((q) => q.kind === 'gasjar' && q.visible); /* BM_06 (M07a): cầm muôi chếch nghiêng khi hơ trên đèn khí để cán không đâm xuyên trần/trán cửa tủ hút */
        const seq = vaoLua(B, I, T, dur, (k) => { I.chat07 = { k: 1, hex: toHex(k < 0.5 ? s.powderHex || I.mauBot07 || '#ebd234' : s.melt || '#b87b1e') }; if (k > 0.55) I.lua07 = { k: Math.min(1, (k - 0.55) * 3), hex: hex || '#6f8cff' }; }, aF);
        seq.push({ dur: 0.02, start() { I.lua07 = { k: 1, hex: hex || '#6f8cff' }; B.chay07[I.id] = true; } });
        if (J) seq.push(di(I, () => ({ P: { x: J.pos.x - J.w * 0.5 - 3.5, y: J.pos.y - J.h - 2.0 }, a: aW }), 0.8, 2.5));
        return seq;
      }
      const lan = () => mauDay(B, I.id).lan;
      const seq = vaoLua(B, I, T, dur, (k) => {
        if (hex != null || lan()) datLuaDen(B, T, k < 0.92 ? hex : null, k < 0.92 ? lan() : null);
        if (tipHex != null && k > 0.35) I.mau07 = tipHex;
      });
      seq.push({ dur: 0.02, start() { if (tipHex != null) I.mau07 = tipHex; if (hex != null) dotDay(B, I.id, hex); datLuaDen(B, T, null); } }, ...veNghi(I, 0.6));
      return seq;
    },
    /* RỬA DÂY (G3.2): nhúng đầu vòng dây vào cốc HCl s.from, đốt trong lửa dur giây tới khi lửa không còn màu; dây sạch (chip "· sạch") */
    clean(B, s) {
      const I = B.items[s.item], T = B.items[denCua(B, s)], Cc = B.items[s.from], dur = s.dur ?? 2; if (!I || !T) return [{ dur: 0.05 }];
      setFocus(B, [I.id, T.id, ...(Cc ? [Cc.id] : [])]);
      const seq = [], cu = () => mauDay(B, I.id), moC = () => ({ x: Cc.pos.x, y: Cc.pos.y - Cc.h });
      if (Cc) seq.push(di(I, () => ({ P: { x: moC().x, y: moC().y - 4 }, a: -1.0 }), 0.6, 3), di(I, () => ({ P: { x: moC().x, y: moC().y + 2.5 }, a: -1.0 }), 0.35), { dur: 0.45 }, di(I, () => ({ P: { x: moC().x, y: moC().y - 4 }, a: -1.0 }), 0.35));
      seq.push(...vaoLua(B, I, T, dur, (k) => { const m = cu(); datLuaDen(B, T, k < 0.5 && (m.mau || m.lan) ? m.mau || m.lan : null, null); }), { dur: 0.02, start() { ruaDay(B, I.id); I.mau07 = null; datLuaDen(B, T, null); } }, ...veNghi(I, 0.6));
      return seq;
    },
    /* SOI KÍNH (G3.2, 7b.1): đưa lại đầu vòng dây vào lửa dur giây; kính quang phổ chĩa vào ngọn lửa (đầu khe sát lửa), kính cobalt chắn trước ngọn lửa; khung nhìn hiện suốt lúc đó:
       spectroscope: vạch s.vach (nm) trên dải phổ; cobalt: lửa sau kính màu s.color. vach / color được là hàm (B) */
    view(B, s) {
      const G = B.items[s.item], T = B.items[denCua(B, s)], lid = dayCua(B, s), Lp = lid && B.items[lid], dur = s.dur ?? 2; if (!G || !T) return [{ dur: 0.05 }];
      const pho = G.kind === 'spectroscope'; setFocus(B, [G.id, T.id, ...(Lp ? [Lp.id] : [])]);
      const m = () => (Lp ? mauDay(B, Lp.id) : { mau: null, lan: null });
      const seq = Lp ? vaoLua(B, Lp, T, 0.01, () => datLuaDen(B, T, m().mau, m().lan)) : [];
      seq.push({ dur: 0.7, start() { this.a = { x: G.pos.x, y: G.pos.y }; const F = diemLua(T); this.b = pho ? { x: F.x + 2.5 + G.w / 2, y: F.y + G.h / 2 } : { x: F.x, y: F.y + G.h * 0.55 }; }, fn(k) { hop(G, this.a, this.b, 3)(k); } },
        { dur, ease: lin, start() { datLuaDen(B, T, m().mau, m().lan); const c0 = val(s.color, B); khung().show({ loai: pho ? 'pho' : 'cobalt', vach: pho ? val(s.vach, B) || [] : null, color: pho ? null : c0 != null ? toHex(c0) : null, ten: tenGoc(B, G.id) }); } },
        { dur: 0.02, start() { khung().hide(); datLuaDen(B, T, null); } },
        { dur: 0.6, start() { this.a = { x: G.pos.x, y: G.pos.y }; }, fn(k) { hop(G, this.a, G.home, 3)(k); } },
        { dur: 0.02, start() { G.pos.x = G.home.x; G.pos.y = G.home.y; } });
      if (Lp) seq.push(...veNghi(Lp, 0.6));
      return seq;
    },
    /* HẠ MUÔI (G3.2): nắp kính bình s.into[0] trượt ra, muôi đang cháy hạ vào bình, đĩa chắn trượt xuống đậy miệng bình; lửa trong bình theo s.color, độ lớn s.tam (hàm (B) 0…1).
       Hết lượt chạy (hoặc 2 s nếu không mở lượt) thì muôi nhấc về chỗ, nắp đậy lại (tick) */
    lower(B, s) {
      const S = B.items[s.item], J = B.items[(s.into || [])[0] || s.to]; if (!S || !J) return [{ dur: 0.05 }];
      setFocus(B, [S.id, J.id]); const aU = S.aUp07 || 0;
      const tren = () => ({ P: { x: J.pos.x, y: J.pos.y - J.h - 3.5 }, a: aU }), day = () => ({ P: { x: J.pos.x, y: J.pos.y - J.h * 0.4 }, a: aU }), D = DIEM.muoi, goc = () => dangO(S).P.y - (D.chenY - (D.d0 + D.d1) / 2) * S.s;
      return [{ dur: 0.4, fn: (k) => { J.lid07 = k; } }, di(S, tren, 0.6, 2), { dur: 0.01, start() { S.trong = J; } },
        { dur: 0.7, start() { this.a = dangO(S); this.b = day(); this.d0 = goc(); }, fn(k) { datDau(S, { x: lerp(this.a.P.x, this.b.P.x, k), y: lerp(this.a.P.y, this.b.P.y, k) }, aU); S.dia07 = lerp(this.d0, J.pos.y - J.h - 0.1, k); } },
        { dur: 0.02, start() { S.dia07 = J.pos.y - J.h - 0.1; B.muoiTrong = { S, J, s, t: 0, ve: false }; } }];
    },
    /* LẮP (G4.2): món s.item tới đúng chỗ trong bộ (vào s.to): phễu trên cổ bình, sinh hàn vào nhánh bình chếch xuống, bình hứng dưới đầu ra sinh hàn, món khác bên phải.
       Lắp sai thứ tự đã bị chặn ở act (chanHo07). Ống dẫn khí giữa hai món hiện khi lắp xong */
    assemble(B, s) {
      const I = B.items[s.item], T = B.items[s.to]; if (!I || !T) return [{ dur: 0.05 }];
      setFocus(B, cumBoLap(B, s)); /* BM_01 (mục 13): lấy khung cả cụm bộ lắp để thấy trọn bình cất + bếp + sinh hàn + bình hứng */
      const tp = B.lap07[T.id] ? { x: T.home.x, y: T.home.y, rot: T.rot07 || 0 } : null;
      return [{ dur: 1.0, start() { this.p = viTriLap(B, I.id, T.id, tp); this.a = { x: I.pos.x, y: I.pos.y }; this.r = I.pos.rot || 0; },
        fn(k) { I.pos.x = lerp(this.a.x, this.p.x, k); I.pos.y = lerp(this.a.y, this.p.y, k) - Math.sin(Math.PI * k) * 5; I.pos.rot = this.r + (this.p.rot - this.r) * k; } },
        { dur: 0.2, start() { B.lap07[I.id] = T.id; dat(B, false); I.pos.x = I.home.x; I.pos.y = I.home.y; I.pos.rot = I.rot07 || 0; B.pipes.forEach((q) => { if ((q.a.id === I.id || q.b.id === I.id || q.a.id === T.id || q.b.id === T.id) && !anLap(B, q.a.id, q.b.id)) q.on = true; }); } }];
    },
    /* XẢ ÁP (G4.2, G4.5): nhấc phễu, dốc ngược, mở khoá cho khí thoát (bụi khí ở đầu cuống), khoá, đặt lại. Hết cảnh báo áp */
    vent(B, s) {
      const F = B.items[s.item], loc = { x: 0, y: -F.h * 0.6 }, h = { ...F.home }, P0 = cong(h, loc), up = { x: P0.x, y: P0.y - 5 };
      setFocus(B, [], [{ x: up.x - F.h * 0.55, y: up.y - F.h * 0.65 }, { x: up.x + F.h * 0.55, y: up.y + F.h * 0.65 }, { x: h.x, y: h.y }]); /* khung theo phễu đang dốc ngược (khung cận cảnh tính hộp món không xoay) */
      return [{ dur: 0.5, fn: (k) => datDau(F, { x: P0.x, y: lerp(P0.y, up.y, k) }, 0, loc) }, { dur: 0.6, fn: (k) => datDau(F, up, Math.PI * 0.8 * k, loc) },
        { dur: 0.6, start() { F.mo07 = 1; F.xa07 = T0(); } }, { dur: 0.2, start() { F.mo07 = 0; datApSuat(B, F.id, false); } },
        { dur: 0.6, fn: (k) => datDau(F, up, Math.PI * 0.8 * (1 - k), loc) }, { dur: 0.5, fn: (k) => datDau(F, { x: P0.x, y: lerp(up.y, P0.y, k) }, 0, loc) },
        { dur: 0.02, start() { F.pos.x = h.x; F.pos.y = h.y; F.pos.rot = 0; F.xa07 = null; } }];
    },
    /* XẢ LỚP DƯỚI (G4.2, G4.5): tháo nút trên, mở khoá, lớp dưới chảy vào bình s.into[0] (đưa tới dưới cuống), DỪNG ở ranh giới hai lớp, khoá; trong phễu còn lớp trên */
    drain(B, s) {
      const F = B.items[s.item], v = B.vessel[F.id], tv = B.vessel[(s.into || [])[0]]; if (!v) return [{ dur: 0.05 }];
      nhacApSuat(B, F.id); setFocus(B, [F.id, ...(tv ? [tv.item.id] : [])]);
      const L = v.top, kT = L ? L.k : 0, f0 = v.fill, f1 = f0 * kT, dv = (f0 - f1) * v.cap, col = colOf(v), opB = v.lookA ?? 0.6, seq = [], TI = tv && tv.item, tip = () => ({ x: F.pos.x, y: F.pos.y });
      let tvHome = null, tvIn = null, g0 = 0;
      if (tv) seq.push({ dur: 0.6, start() { tvHome = { x: TI.pos.x, y: TI.pos.y }; const t = tip(); tvIn = Math.abs(t.x - tvHome.x) > 1.5 ? { x: t.x, y: tvHome.y } : { ...tvHome }; }, fn: (k) => hop(TI, tvHome, tvIn, 3)(k) });
      seq.push({ dur: 0.3, start() { F.nut07 = false; } }, { dur: 0.3, fn: (k) => { F.mo07 = k; } },
        { dur: Math.min(3, 0.8 + dv * 0.02), ease: lin, start() { g0 = tv ? tv.fill : 0; if (tv && tv.fill < 0.01) tv.look(col, opB); const t = tip(); B.stream = { x: t.x, y: t.y, to: tv || { surfaceY: () => t.y + 8 }, w: 0.14, color: col }; },
          fn: (k) => { const f = f0 + (f1 - f0) * k; if (L && f > 1e-4) L.k = Math.min(0.995, f1 / f); v.setFill(f); if (tv) tv.setFill(Math.min(1, g0 + tv.fillOf(dv) * k)); } },
        { dur: 0.25, start() { B.stream = null; F.mo07 = 0; if (L) { v.layer(0); v.look(L.col, L.a); v.setFill(f1); } } });
      if (tv) seq.push({ dur: 0.6, fn: (k) => hop(TI, tvIn, tvHome, 3)(k) });
      return seq;
    },
  };
  /* LẮC PHỄU CHIẾT (G4.5): verb shake, item = phễu chiết: nhấc, lắc đảo dur giây (hai lớp trộn đục rồi tách lại), đặt lại; sau lắc phễu có áp (chip "· chưa xả áp") tới khi vent */
  function lacPheu(B, s, o) {
    const F = B.items[s.item], v = B.vessel[F.id], loc = { x: 0, y: -F.h * 0.6 }, h = { ...F.home }, P0 = cong(h, loc), up = { x: P0.x, y: P0.y - 4 }, dur = s.dur || 1.5;
    nhacApSuat(B, F.id); setFocus(B, [F.id]);
    return [{ dur: 0.5, fn: (k) => datDau(F, { x: P0.x, y: lerp(P0.y, up.y, k) }, 0, loc) },
      { dur, ease: lin, fn: (k) => { const w = Math.sin(k * Math.PI * 2 * Math.max(3, Math.round(dur * 2))), e = Math.min(1, k * 6, (1 - k) * 6); datDau(F, up, 0.5 * w * e, loc); if (v && v.top) v.mixK = Math.min(1, k * 4); if (s.during) s.during(B, o, k); } },
      { dur: 0.5, start() { datApSuat(B, F.id, true); }, fn: (k) => datDau(F, { x: P0.x, y: lerp(up.y, P0.y, k) }, 0, loc) },
      { dur: 0.02, start() { F.pos.x = h.x; F.pos.y = h.y; F.pos.rot = 0; } },
      { dur: 1.0, ease: lin, fn: (k) => { if (v && v.top) v.mixK = 1 - k; } }];
  }
  /* ĐUN TẠI CHỖ (7b.1 G4): bình của bộ đứng trên bếp cùng cột thì không nhấc: bếp bật tới nhiệt độ, giữ bật; trả null nếu không phải ca này */
  function laiTaiCho(B, s, o) {
    const v = B.vessel[s.vessel], P = B.items[s.item]; if (!v || !P || P.kind !== 'hotplate' || !trenBep(v.item)) return null;
    const L = B.boCuc, cung = L && L.cot[P.id] && L.cot[P.id] === L.cot[v.item.id], tren = Math.abs(v.item.home.x - P.home.x) < 3.5 && v.item.elev > P.elev + 1;
    if (!cung && !tren) return null;
    const ref = (B.d.ref || {})[s.var] ?? 25, from = B.st[s.id] ? B.level[s.var] : ref, to = typeof o.v === 'number' ? o.v : s.temp ?? 250, y0 = P.home.y;
    setFocus(B, [v.item.id, P.id]);
    return [{ dur: 0.3, fn: (k) => { P.pos.y = y0 + 0.1 * Math.sin(Math.PI * k); } }, { dur: 1.0, ease: lin, start() { P.temp = to; }, fn: (k) => { if (s.show) s.show(B, from + (to - from) * k); } }];
  }
  const noiTren = (S, v) => noiTrenChat(S, v);
  function thaNoi(v, S) { if (v.vatNoi) v.vatNoi(1, S && S.color != null ? toHex(S.color) : '#d8dde3'); }
  /* cảnh báo không chặn trước động tác: rót từ phễu chiết còn áp (G4.5) */
  const canh = (B, s) => { if (s.verb === 'pour' && s.item && B.items[s.item] && B.items[s.item].kind === 'sepfunnel') nhacApSuat(B, s.item); };
  return { build, dat, reset, draw, veNoi, verbs, chan, canh, lacPheu, laiTaiCho, noiTren, thaNoi, klrCuaLo, laKimLoaiKiem, denBat, tick };
}
