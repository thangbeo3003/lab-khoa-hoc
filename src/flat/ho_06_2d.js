// HỌ DỤNG CỤ ĐỢT 06 Ở BỘ MÁY 2D (06/12, FINAL_DANG_BAN 7b, 7b.1, 7b.2). Cùng nghĩa với phần 3D trong kit/labset.js (datHo06, ho06Init, reset06, VERBS rinse … lift)
// và cùng luật chung kit/ho_06_chung.js (titrate muc → options, mạch hở, mức chảy). flat/labset2d.js gọi: KIND2D_06 (bảng món), taoHo06(H) → { build, dat, reset, draw,
// drawWires, verbs, bounds }. H là các hàm của bộ máy 2D (canvas đang vẽ, hop, setFocus, pourSeq, xuongBan, drawVessel…), truyền vào để tệp này không giữ trạng thái riêng.
// Đơn vị: cm thật, y âm là đi lên (như labset2d). Ảnh: kho assets/flat (buret, volumetric_pipette, pipette_filler, power_supply, meter, strip_cu, strip_zn, graphite_rod,
// u_tube, led, alligator_clip LAB-012/013; ion_column, fruit LAB-027). Điểm trên ảnh (tỉ lệ bề ngang, bề cao) đo bằng tools/… ghi ở bảng DIEM.
import { dauDay, dayCua, daNoi, luongChay, lechCau } from '../kit/ho_06_chung.js';

export const KIND2D_06 = {
  buret: { img: 'buret', h: 45, r: true, vessel: true, ho06: 'buret', cap: 25, lmax: 1, name: 'Buret' },
  pipette: { img: 'volumetric_pipette', h: 30, r: true, name: 'Pipette' },
  power: { img: 'power_supply', w: 20, r: true, name: 'Nguồn một chiều' },
  meter: { img: 'meter', h: 12, r: true, name: 'Vôn kế' },
  electrode: { img: 'graphite_rod', h: 11.8, r: true, name: 'Điện cực' },
  wire: { box: [0, 0], day: true, name: 'Dây nối' },
  saltbridge: { img: 'u_tube', h: 8, r: true, name: 'Cầu muối' },
  led: { img: 'led', h: 3.2, r: true, name: 'LED' },
  cell: { img: 'beaker', h: 10, r: true, vessel: true, rong: true, cap: 250, lmax: 0.8, name: 'Bình điện phân' },
  ioncolumn: { img: 'ion_column', h: 30, r: true, vessel: true, ho06: 'cot', cap: 50, lmax: 1, name: 'Cột trao đổi ion' },
  fruit: { img: 'fruit', w: 8, r: true, name: 'Quả chanh' },
};
/* Điểm trên ảnh (tỉ lệ bề ngang, bề cao của ảnh gốc): cọc nối dây, ô số, đèn báo, mặt đồng hồ */
const DIEM = {
  power: { '+': [0.714, 0.79], '-': [0.836, 0.79], lcd: [0.655, 0.27, 0.885, 0.45], den: [0.77, 0.58] },
  meter: { '+': [0.805, 0.905], '-': [0.155, 0.905], mat: [0.07, 0.08, 0.93, 0.72] },
  led: { '+': [0.27, 0.99], '-': [0.72, 0.86], vom: [0.5, 0.13] },
  utube: { chan: 0.646, chanX: 143, day: 226 }, /* ống U: tâm chân trái ở cột 143 (chân phải 665), ống dày 226 điểm ảnh */
  filler: { voi: 0.45 }, /* vòi dưới của quả bóp hút (cắm vào đầu pipette) */
};
/* buret (theo khối 3D makeBuret: L 4,5 → 45 cm): vạch 0 ở 41,2 cm, vạch cap ở 11,2 cm tính từ đầu vòi. Cột: nhựa từ 7,5 tới 19,5 cm, dung dịch trên nhựa tới 28 cm */
const BU = { yZ: 41.2, yC: 11.2 }, COT = { yB: 7.5, yN: 19.5, yT: 28 };
const ANH_CUC = { C: 'graphite_rod', Cu: 'strip_cu', Zn: 'strip_zn' };
/* kim loại không có ảnh riêng: ảnh lá Zn nhuộm theo màu chất của khối 3D (MAU_CHAT ở kit/ho_dung_cu_06.js) */
const LOC_CUC = { Fe: 'brightness(0.84) contrast(1.18) saturate(0.32)', Pb: 'brightness(0.68) contrast(1.12) saturate(0.25)', Ag: 'brightness(1.12) saturate(0.15)', Mg: 'brightness(1.08) saturate(0.3)', Al: 'brightness(1.1) saturate(0.25)', Pt: 'brightness(1.15) saturate(0.1)', Ni: 'brightness(0.88) sepia(0.2)' };
const MAU_DAY = { do: '#c62828', den: '#1f2023', vang: '#d9a400', xanh: '#1f6fd1' };
const toHex = (c) => (typeof c === 'string' ? c : '#' + (c >>> 0).toString(16).padStart(6, '0'));
const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* K của món theo khai báo (gọi trong vòng dựng món của labset2d): điện cực đổi ảnh theo chat; bình tam giác khai opts.cap tính mực theo thể tích thật */
export function kOf06(spec, K) {
  const o = spec.opts || {};
  if (spec.kind === 'electrode') { const thanh = (o.dang || (o.chat === 'C' ? 'thanh' : 'lá')) === 'thanh'; return { ...K, img: ANH_CUC[o.chat] || (thanh ? 'graphite_rod' : 'strip_zn'), h: thanh ? 11.8 : 10, loc: LOC_CUC[o.chat] || null }; }
  if (spec.kind === 'flask' && o.cap) return { ...K, vol: true, cap: o.cap };
  if (K.ho06 && o.cap) return { ...K, cap: o.cap };
  return K;
}

export function taoHo06(H) {
  const { META, IM, drawFlatImg, drawFlatLiquid, flatInner, rgba, FONT, fmt, hop, setFocus, pourSeq, xuongBan, drawVessel, bangTheTich, mix, WATER, STREAM, LCD, INK } = H;
  const c = () => H.c();
  const its = (B) => Object.values(B.items);

  /* ---------- dựng: API của bàn + cỡ món + mực bình ---------- */
  function build(B) {
    B.noi = {}; B.docs = {};
    B.doc = (id, v, un) => { const it = B.items[id]; if (!it) return; B.docs[id] = [v, un]; if (it.kind === 'led') it.on = +v || 0; else if (it.kind === 'balance') it.value = v; }; /* G2.5: số trên nguồn, vôn kế, cân; độ sáng LED */
    B.coat = (id, k, h) => { const it = B.items[id]; if (it) { it.coatK = clamp(k || 0, 0, 1); if (h != null) it.coatHex = toHex(h); } }; /* lớp kim loại bám lên điện cực */
    B.ngoai = (id) => !!(B.items[id] && B.items[id].ngoai);
    B.daNoi = (id) => daNoi(B, id);
    its(B).forEach((it) => {
      const v = B.vessel[it.id], K = it.K;
      if (v && K.ho06) { /* buret, cột: fill = phần thể tích của sức chứa; mặt thoáng theo vạch (buret) hoặc trên lớp nhựa (cột) */
        const y0 = K.ho06 === 'buret' ? BU.yC : COT.yN, y1 = K.ho06 === 'buret' ? BU.yZ : COT.yT, sc = it.h / 45;
        v.cap = K.cap; v.fillOf = (x) => x / K.cap; v.hAt = (k) => (K.ho06 === 'buret' ? (y0 + clamp(k, 0, 1) * (y1 - y0)) * sc : (y0 + clamp(k, 0, 1) * (y1 - y0)) * (it.h / 30));
      }
      if (v && K.vol) { v.cap = K.cap; v.fillOf = (x) => x / K.cap; v.hAt = (k) => { const T = v.bang || (v.bang = bangTheTich(it, v.floor())); if (!T) return v.floor() + k * K.lmax * it.h; const t = clamp(k, 0, 1) * T.V[T.V.length - 1]; let i = 1; while (i < T.V.length - 1 && T.V[i] < t) i++; const a = T.V[i - 1], b = T.V[i]; return T.H[i - 1] + (T.H[i] - T.H[i - 1]) * (b > a ? (t - a) / (b - a) : 0); }; }
      if (it.kind === 'pipette' && it.img) { it.uh = it.h; it.uw = it.w; it.uf = META.pipette_filler ? 5.3 : 0; it.w = it.uh + it.uf; it.L = it.R = it.w / 2; it.h = Math.max(2.7, it.uw); } /* nằm ngang lúc nghỉ: tính cả quả bóp cao su vào bề ngang để không chọc sang món kế bên (BM_01) */
      if (it.kind === 'saltbridge') { it.L = it.R = 1.5; } /* chỗ chiếm nhỏ: bộ máy úp cầu muối giữa hai cốc (như 3D rongOf 0,3) */
      if (it.kind === 'wire') { it.L = it.R = 0; it.w = it.h = 0; }
      if (it.kind === 'electrode') { it.uh06 = it.h; it.uw2 = Math.max(0.45, it.w / 2); if (!it.spec.in) { it.L = it.R = it.uh06 / 2; it.h = Math.max(1.35, it.uw2 * 2 + 0.22); } } /* BM_04 (mục 18): điện cực chưa cắm nằm ngang đối xứng quanh tâm home.x để bóng đổ và vòng chọn không lệch sang phải */
      if (it.kind === 'cell' && v) { v.sides = (cL, cR, a = 0.55) => { v.sides06 = cL && cR ? { cL, cR, a } : null; }; const cl0 = v.clear.bind(v); v.clear = () => { v.sides06 = null; cl0(); }; } /* BM_01: hai ngăn màu riêng khi có màng ngăn */
    });
    /* giá kẹp cùng trạm với buret / cột: giá cao đủ để tay kẹp ôm thân buret (3D: makeBuretClamp ở đáy buret + 2,3 / cột + 1,75) */
    its(B).filter((it) => it.kind === 'clamp' && it.m).forEach((cl) => {
      const bu = its(B).find((q) => q.K.ho06 && q.spec.tram != null && q.spec.tram === cl.spec.tram); if (!bu) return;
      const hcm = bu.K.ho06 === 'buret' ? 46 : 40, m = cl.m; cl.s = hcm / (m.bottom - (m.top || 0)); cl.w = m.w * cl.s; cl.h = hcm; cl.L = 4; cl.R = ((m.rodX ?? 741) - m.cx + 30) * cl.s; cl.giuHo06 = bu.id;
    });
  }

  /* ---------- bình chủ của buret / cột: bình phản ứng hoặc cốc cùng trạm, ưu tiên cùng cột xếp (như monChu 3D) ---------- */
  function monChu(B, it) {
    const L = B.boCuc, ung = its(B).filter((q) => q !== it && !q.K.ho06 && (B.vessel[q.id] || q.kind === 'beaker') && q.spec.tram != null && q.spec.tram === it.spec.tram && q.spec.tram !== 'rua');
    return ung.find((q) => L && L.cot && L.cot[q.id] && L.cot[q.id] === L.cot[it.id]) || ung[0] || null;
  }
  /* ---------- đặt chỗ sau mỗi lần xếp bàn (như datHo06 3D) ---------- */
  function dat(B) {
    its(B).filter((it) => it.K.ho06).forEach((it) => {
      const h = monChu(B, it); if (!h) return;
      it.chu = h.id; it.home.x = h.home.x; it.elev = h.elev + h.h + (it.K.ho06 === 'buret' ? -2.2 : 1.0); it.home.y = -it.elev; /* đầu vòi buret lọt cổ bình 2 cm; vòi cột trên miệng cốc 1 cm */
      const cl = its(B).find((q) => q.kind === 'clamp' && q.giuHo06 === it.id);
      if (cl) { cl.home.x = h.home.x; cl.kep06 = { x: h.home.x, y: -(it.elev + (it.K.ho06 === 'buret' ? 23 : 17.5) * (it.h / (it.K.ho06 === 'buret' ? 45 : 30))) }; }
    });
    const hosts = {};
    its(B).filter((it) => it.kind === 'electrode').forEach((e) => { if (e.cam === undefined) e.cam = e.spec.in || null; if (e.cam && B.items[e.cam] && !e.ngoai) (hosts[e.cam] = hosts[e.cam] || []).push(e); else { e.trong = null; e.host = null;
      /* chưa cắm: nằm ngang đối xứng quanh tâm slot (BM_04 mục 18); lấy slotX từ B.boCuc.x để sau camDienCuc → rinse không bị ghi đè slotX bằng x của bình */
      if (!e.ngoai) { const slot = B.boCuc && B.boCuc.x[e.id] != null ? B.boCuc.x[e.id] : (e.home.x !== e.homeSet ? e.home.x : e.slotX), uh = e.uh06 || e.h; e.slotX = slot; e.L = e.R = uh / 2; e.h = Math.max(1.35, (e.uw2 || 0.5) * 2 + 0.22); e.home.x = slot; e.homeSet = e.home.x; if (B.lop) { e.elev = e.spec.lop === 'sau' ? 8 : e.spec.lop === 'giua' ? 4 : 0; e.home.y = -e.elev; } } } });
    const rLong = (q) => (B.vessel[q.id] ? B.vessel[q.id].halfIn() : 2), lech = lechCau(B, (q) => ({ x: q.home.x }), rLong); /* cốc có cầu muối: điện cực lệch ra ngoài */
    Object.entries(hosts).forEach(([hid, es]) => {
      const h = B.items[hid], v = B.vessel[hid], n = es.length, qua = h.kind === 'fruit';
      const sp = qua ? h.w * 0.34 : Math.min((v ? v.halfIn() : 2) * 1.1, 3.6);
      es.forEach((e, i) => {
        e.host = h; e.trong = h; e.h = e.uh06 || e.h; e.L = e.R = e.uw2 || Math.max(0.45, e.w / 2); /* vẽ ngay TRƯỚC bình; hộp bao theo bề rộng thật của thanh/lá đứng thẳng */
        e.home.x = h.home.x + (n === 1 ? 0 : -sp / 2 + (sp * i) / (n - 1)) + (lech[hid] ? lech[hid].x * lech[hid].off : 0);
        e.elev = qua ? h.elev + h.h * 0.3 : h.elev + (v ? v.floor() : 0.5) + 1.2; e.home.y = -e.elev; e.pos.rot = 0;
      });
    });
    its(B).filter((it) => it.kind === 'saltbridge' && it.m).forEach((it) => {
      const o = it.spec.opts || {}, a = B.items[o.tu], b = B.items[o.den]; if (!a || !b) return;
      const la = lech[a.id], lb = lech[b.id], xa = a.home.x - (la ? la.x * la.off : 0), xb = b.home.x - (lb ? lb.x * lb.off : 0); /* chân cầu lệch vào trong */
      const top = Math.max(a.elev + a.h, b.elev + b.h) + 1.4, day = Math.min(a.elev + a.h * 0.42, b.elev + b.h * 0.42), d = Math.abs(xb - xa);
      it.span = d; it.sx = 1; it.cao = top - day; it.sy = it.cao / (it.m.bottom - (it.m.top || 0)); it.L = it.R = 1.5; it.h = it.cao; /* BM_04 (mục 5): giữ L, R cố định cho xepLop (hộp vẽ/chạm dùng span trong hopXoay), lần layout thứ hai không đẩy dãn hai cốc */
      it.home.x = (xa + xb) / 2; it.elev = day; it.home.y = -day;
    });
    its(B).filter((it) => it.kind === 'wire').forEach((w) => { const a = cuc(B, w, 'tu', true); if (a) { w.home.x = a.x + 2.2; w.home.y = a.y0; w.elev = -a.y0; } }); /* dây chưa nối: đầu kẹp nằm trên bàn dưới cọc */
  }
  /* thêm hoặc bớt một điện cực trong bình / quả thì dat() chia lại chỗ cho cả nhóm: các điện cực KHÁC đang đứng trong bình dời tức thì tới chỗ mới (như 3D datHo06),
     điện cực đang đi (tru) tự bay tới chỗ của nó; không thì hai điện cực chồng lên nhau */
  function donCuc(B, h, tru) {
    its(B).filter((q) => q.kind === 'electrode' && q !== tru && !q.ngoai && q.trong === h && h).forEach((q) => { q.pos.x = q.home.x; q.pos.y = q.home.y; });
  }
  /* toạ độ cọc nối của đầu `phia` ('tu' | 'den') của dây w: cọc +/− của nguồn, vôn kế, LED (dây 'den' vào cọc −, còn lại cọc +), hoặc đỉnh điện cực */
  function cuc(B, w, phia, nha) {
    const o = w.spec.opts || {}, id = dauDay(B, o[phia]), q = id && B.items[id]; if (!q || !q.visible || !q.m) return null;
    const p = nha ? q.home : q.pos, dau = o.mau === 'den' ? '-' : '+', D = DIEM[q.kind === 'meter' ? 'meter' : q.kind];
    if (D && D[dau]) { const [fx, fy] = D[dau], m = q.m; return { x: p.x + (fx * m.w - m.cx) * q.s, y: p.y + (fy * m.h - m.bottom) * q.s, y0: p.y, coc: true }; }
    if (q.kind === 'electrode') { const uh = q.uh06 || q.h; if (!q.up06 && (!q.cam || q.ngoai)) return { x: p.x - uh / 2 + 0.7, y: p.y - (q.uw2 || 0.5) - 0.14, y0: p.y }; if (q.pos.rot && !nha) { const r = q.pos.rot, l = uh - 0.7; return { x: p.x + Math.sin(r) * l, y: p.y - Math.cos(r) * l, y0: p.y }; } return { x: p.x, y: p.y - uh + 0.7, y0: p.y }; }
    return { x: p.x, y: p.y - q.h, y0: p.y };
  }

  /* ---------- Làm lại (như reset06 3D) ---------- */
  function reset(B) {
    dayCua(B).forEach((sp) => { B.noi[sp.id] = (sp.opts || {}).san ? 1 : 0; });
    B.docs = {}; B.chay = 0;
    its(B).forEach((it) => {
      if (it.K.ho06) { it.mo = 0; it.the = null; it.nhua = 0; }
      if (it.kind === 'pipette') { it.up = false; it.fill = 0; it.liq = null; }
      if (it.kind === 'electrode') { it.ngoai = false; it.up06 = false; it.cam = it.spec.in || null; it.coatK = 0; it.fizz = 0; it.pos.rot = 0; if (!it.cam && it.slotX != null) { it.home.x = it.slotX; it.homeSet = undefined; } }
      if (it.kind === 'saltbridge') it.ngoai = false;
      if (it.kind === 'cell') it.mangY = 0;
    });
    dat(B);
    its(B).forEach((it) => { if (it.kind === 'electrode' || it.kind === 'saltbridge' || it.K.ho06 || it.kind === 'wire') { it.pos.x = it.home.x; it.pos.y = it.home.y; } });
  }

  /* ---------- vẽ (trong placeItem: gốc ở chân món) ---------- */
  function draw(it) {
    const B = it.B, C = c();
    switch (it.kind) {
      case 'buret': return veBuret(B, it, C);
      case 'ioncolumn': return veCot(B, it, C);
      case 'cell': return veCell(B, it, C);
      case 'pipette': return vePipette(it, C);
      case 'power': drawFlatImg(C, it.img, it.s); veNguon(B, it, C); return true;
      case 'meter': drawFlatImg(C, it.img, it.s); veDongHo(B, it, C); return true;
      case 'electrode': return veDienCuc(B, it, C);
      case 'saltbridge': return veCauMuoi(it, C);
      case 'led': drawFlatImg(C, it.img, it.s); veLed(it, C); return true;
      case 'wire': return true; /* dây vẽ riêng (drawWires) sau mọi món */
      default: return false;
    }
  }
  const colOf = (v) => (v.lookA != null ? v.tintC : mix(WATER, v.tintC, v.tintK));
  function veBuret(B, it, C) {
    const v = B.vessel[it.id], s = it.s, sc = it.h / 45, rI = 0.68 * sc, SC = (B.view && B.view.SC) || 10;
    if (it.the) { /* tấm đọc vạch sau ống: nửa trên trắng, nửa dưới đen, mép đen ngay dưới mặt khum (G1.6) */
      const y = -v.level(), w = 1.9; C.save(); C.fillStyle = '#fbfbf8'; C.fillRect(-w, y - 3.2, 2 * w, 3.2 + 0.45); C.fillStyle = '#111317'; C.fillRect(-w, y + 0.45, 2 * w, 2.6); C.strokeStyle = 'rgba(30,36,44,0.5)'; C.lineWidth = 0.05; C.strokeRect(-w, y - 3.2, 2 * w, 6.25); C.restore();
    }
    drawVessel(v);
    /* vạch chia: dài ở mỗi mL (có số), vừa ở 0,5 mL, ngắn ở mỗi vach mL (chỉ vẽ khi cận cảnh đủ to) */
    const cap = v.cap, vach = (it.spec.opts || {}).vach || 0.1, yZ = -BU.yZ * sc, yC = -BU.yC * sc, py = (r) => lerp(yZ, yC, r / cap), nho = SC * vach * (BU.yZ - BU.yC) * sc / cap > 3;
    C.save(); C.strokeStyle = 'rgba(22,28,36,0.82)'; C.fillStyle = 'rgba(22,28,36,0.9)'; C.textBaseline = 'middle'; C.textAlign = 'left';
    const buoc = nho ? vach : 0.5, n = Math.round(cap / buoc), soMoi = SC > 22 ? 1 : 5;
    for (let i = 0; i <= n; i++) { const r = i * buoc, y = py(r), le = Math.abs(r - Math.round(r)) < 1e-6, nua = !le && Math.abs(r * 2 - Math.round(r * 2)) < 1e-6, w = le ? 0.62 : nua ? 0.42 : 0.24; C.lineWidth = le ? 0.06 : 0.04; C.beginPath(); C.moveTo(-rI, y); C.lineTo(-rI + w, y); C.stroke();
      if (le && Math.round(r) % soMoi === 0) { C.font = `600 ${0.5 * sc}px ${FONT}`; C.fillText(String(Math.round(r)), -rI + 0.72, y); } }
    C.restore();
    if (v.fill > 0.004) { const y = -v.level(), col = colOf(v); C.save(); C.strokeStyle = rgba(col, 0.95, 0.45); C.lineWidth = 0.07; C.beginPath(); C.moveTo(-rI, y - 0.14); C.quadraticCurveTo(0, y + 0.16, rI, y - 0.14); C.stroke(); C.restore(); } /* mặt khum */
    if (it.mo > 0.02) { C.save(); C.fillStyle = 'rgba(40,120,60,0.85)'; C.beginPath(); C.arc(0.9 * sc, -5.2 * sc, 0.22, 0, 6.3); C.fill(); C.restore(); } /* khoá đang mở: chấm xanh cạnh khoá */
    return true;
  }
  function veCot(B, it, C) {
    const v = B.vessel[it.id], k = it.h / 30, m = it.m, s = it.s;
    drawVessel(v);
    /* lớp nhựa trao đổi ion (hạt vàng nhạt, nâu dần theo nhua 0 → 1) và bông thuỷ tinh dưới nhựa: vẽ trong lòng cột, trên lớp dung dịch */
    C.save(); C.clip(flatInner(m, s, -it.h)); const y0 = -COT.yB * k, y1 = -COT.yN * k, col = mix('#e9c46a', '#8a5a2b', it.nhua || 0);
    C.fillStyle = 'rgba(244,244,240,0.92)'; C.fillRect(-3, y0, 6, 0.9 * k); C.fillStyle = rgba(col, 0.9); C.fillRect(-3, y1, 6, y0 - y1);
    for (let i = 0; i < 90; i++) { const x = (((i * 37) % 23) / 23 - 0.5) * 1.6, y = y1 + (((i * 53) % 61) / 61) * (y0 - y1); C.fillStyle = rgba(col, 1, i % 3 ? 1.25 : 0.7); C.beginPath(); C.arc(x, y, 0.13, 0, 6.3); C.fill(); }
    C.restore();
    return true;
  }
  function veCell(B, it, C) {
    const v = B.vessel[it.id], o = it.spec.opts || {}, on = typeof o.mang === 'function' ? !!o.mang(B) : !!o.mang;
    if (v && v.sides06 && on && v.fill > 0.01 && it.m) {
      const S = v.sides06, top = -v.level(), m = it.m, s = it.s;
      C.save(); C.beginPath(); C.rect(-it.w * 2, -it.h * 1.5, it.w * 2, it.h * 2); C.clip(); drawFlatLiquid(C, m, s, top, S.cL, S.a); C.restore();
      C.save(); C.beginPath(); C.rect(0, -it.h * 1.5, it.w * 2, it.h * 2); C.clip(); drawFlatLiquid(C, m, s, top, S.cR, S.a); C.restore();
      C.save(); C.globalCompositeOperation = 'hard-light'; drawFlatImg(C, it.img, s); C.restore();
    } else drawVessel(v);
    veMang(B, it, C); return true;
  }
  function veMang(B, it, C) { /* vách ngăn xốp giữa bình điện phân (opts.mang (B) → bật); nhấc lên thì trượt lên (it.mangY) */
    const o = it.spec.opts || {}, on = typeof o.mang === 'function' ? !!o.mang(B) : !!o.mang; if (!on && !it.mangLift) return;
    const v = B.vessel[it.id], y0 = -v.floor() - 0.1 - (it.mangY || 0), hh = it.h * 0.86, w = 0.5;
    C.save(); C.fillStyle = 'rgba(214,200,170,0.82)'; C.strokeStyle = 'rgba(120,100,70,0.7)'; C.lineWidth = 0.05; C.fillRect(-w / 2, y0 - hh, w, hh); C.strokeRect(-w / 2, y0 - hh, w, hh);
    C.fillStyle = 'rgba(120,100,70,0.35)'; for (let i = 0; i < 26; i++) { C.beginPath(); C.arc(((i * 7) % 5 / 5 - 0.4) * w, y0 - ((i * 11) % 26 / 26) * hh, 0.05, 0, 6.3); C.fill(); } C.restore();
  }
  function vePipette(it, C) {
    const m = it.m, s = it.s, F = META.pipette_filler, fs = F ? 6.5 / (F.bottom - (F.top || 0)) : 0;
    const than = () => {
      if (it.fill > 0.004) drawFlatLiquid(C, m, s, -Math.min(1.08, it.fill) * 0.836 * it.uh, it.liq || WATER, 0.6);
      drawFlatImg(C, it.img, s);
      C.save(); C.strokeStyle = 'rgba(22,28,36,0.85)'; C.lineWidth = 0.05; C.beginPath(); C.moveTo(-0.35, -0.836 * it.uh); C.lineTo(0.35, -0.836 * it.uh); C.stroke(); C.restore(); /* vạch mức */
      if (F && IM.pipette_filler) { C.save(); C.translate((F.cx - DIEM.filler.voi * F.w) * fs, -it.uh + 1.2); drawFlatImg(C, 'pipette_filler', fs); C.restore(); }
    };
    if (it.up) { than(); return true; }
    C.save(); C.translate(it.w / 2, -it.uw / 2 - 0.15); C.rotate(-Math.PI / 2); than(); C.restore(); return true; /* nằm ngang đối xứng trong [-L, +R]: đầu hút bên phải, quả bóp bên trái */
  }
  function veNguon(B, it, C) {
    const D = DIEM.power, m = it.m, s = it.s, P = (fx, fy) => [(fx * m.w - m.cx) * s, (fy * m.h - m.bottom) * s], [x0, y0] = P(D.lcd[0], D.lcd[1]), [x1, y1] = P(D.lcd[2], D.lcd[3]);
    if (it.on) { const [v, un] = B.docs[it.id] || [0, 'A'], h = y1 - y0; C.save(); C.fillStyle = LCD; C.fillRect(x0, y0, x1 - x0, h); C.fillStyle = INK; C.textBaseline = 'middle'; C.textAlign = 'right'; C.font = `700 ${h * 0.62}px ${FONT}`; C.fillText(fmt(+v || 0, 2), x0 + (x1 - x0) * 0.8, y0 + h * 0.55); C.font = `600 ${h * 0.34}px ${FONT}`; C.textAlign = 'left'; C.fillText(un || 'A', x0 + (x1 - x0) * 0.83, y0 + h * 0.6); C.restore(); }
    const [lx, ly] = P(D.den[0], D.den[1]); if (!Number.isFinite(lx) || !Number.isFinite(ly)) return; C.save(); C.fillStyle = it.on ? '#3ee36b' : 'rgba(60,20,20,0.85)'; C.beginPath(); C.arc(lx, ly, 0.28, 0, 6.3); C.fill(); if (it.on) { const g = C.createRadialGradient(lx, ly, 0.1, lx, ly, 1.1); g.addColorStop(0, 'rgba(90,255,130,0.55)'); g.addColorStop(1, 'rgba(90,255,130,0)'); C.fillStyle = g; C.beginPath(); C.arc(lx, ly, 1.1, 0, 6.3); C.fill(); } C.restore();
  }
  function veDongHo(B, it, C) {
    const o = it.spec.opts || {}, un = o.donVi || 'V', MAX = o.max ?? (un === 'A' ? 1 : 3), m = it.m, s = it.s, D = DIEM.meter.mat;
    const fx = (f) => (f * m.w - m.cx) * s, fy = (f) => (f * m.h - m.bottom) * s, cx = fx(0.5), w = fx(D[2]) - fx(D[0]), cy = fy(D[1]) + (fy(D[3]) - fy(D[1])) * 0.86, R = w * 0.42, A0 = Math.PI * 1.2, A1 = Math.PI * 1.8, ang = (k) => A0 + (A1 - A0) * clamp(k, 0, 1);
    const v = (B.docs[it.id] || [0])[0] || 0, so = MAX <= 3 ? 1 : MAX <= 10 ? 2 : 5, nho = 5;
    C.save(); C.strokeStyle = '#1b1d22'; C.fillStyle = '#1b1d22'; C.lineWidth = R * 0.018; C.beginPath(); C.arc(cx, cy, R, A0, A1); C.stroke();
    const nBuoc = Math.round(MAX / so) * nho; C.textAlign = 'center'; C.textBaseline = 'middle'; C.font = `600 ${R * 0.15}px ${FONT}`;
    for (let i = 0; i <= nBuoc; i++) { const a = ang(i / nBuoc), lon = i % nho === 0, l = lon ? 0.13 : 0.07; C.lineWidth = R * (lon ? 0.022 : 0.012); C.beginPath(); C.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); C.lineTo(cx + Math.cos(a) * R * (1 - l), cy + Math.sin(a) * R * (1 - l)); C.stroke(); if (lon) C.fillText(fmt((i / nho) * so, 0), cx + Math.cos(a) * R * 0.76, cy + Math.sin(a) * R * 0.76); }
    C.font = `700 ${R * 0.24}px ${FONT}`; C.fillText(un, cx, cy - R * 0.38);
    const a = ang(v / MAX); C.strokeStyle = '#c62828'; C.lineWidth = R * 0.03; C.lineCap = 'round'; C.beginPath(); C.moveTo(cx, cy); C.lineTo(cx + Math.cos(a) * R * 0.95, cy + Math.sin(a) * R * 0.95); C.stroke();
    C.fillStyle = '#1b1d22'; C.beginPath(); C.arc(cx, cy, R * 0.06, 0, 6.3); C.fill(); C.restore();
  }
  function veDienCuc(B, it, C) {
    const s = it.s, w = (it.uw2 || it.w / 2) * 2, uh = it.uh06 || it.h, K = it.K, o = it.spec.opts || {}, dung = !!((it.cam && !it.ngoai) || it.up06);
    const than = () => {
      if (K.loc) { C.save(); C.filter = K.loc; drawFlatImg(C, it.img, s); C.restore(); } else drawFlatImg(C, it.img, s);
    };
    if (!dung) { /* BM_04 (mục 18): nằm ngang đối xứng trong [-uh/2, +uh/2] có cạnh dày kim loại mỏng và vệt sáng bề mặt thật từ ảnh kho đồ */
      const hw = uh / 2, hr = it.uw2 || 0.52, yc = -hr - 0.16, canhCol = o.chat === 'Cu' ? '#7d3a1e' : o.chat === 'C' ? '#1c1f24' : '#4a525c';
      C.save();
      C.fillStyle = canhCol; C.beginPath(); C.roundRect(-hw + 0.16, -0.22, uh - 0.32, 0.18, 0.08); C.fill();
      C.translate(hw, yc); C.rotate(-Math.PI / 2); than();
      if (it.coatK > 0.004) { C.fillStyle = rgba(it.coatHex || '#b34a2a', 0.88 * it.coatK); C.fillRect(-w * 0.46, -uh * 0.62, w * 0.92, uh * 0.62); }
      C.restore();
      if (o.chat !== 'C') { C.save(); C.fillStyle = 'rgba(255,255,255,0.28)'; C.fillRect(-hw + 0.45, yc - hr * 0.42, uh - 0.9, 0.09); C.restore(); }
      return true;
    }
    than();
    const v = it.host && B.vessel[it.host.id];
    if (v && !it.pos.rot) {
      const yS = v.surfaceY() - it.pos.y; /* mặt dung dịch theo gốc điện cực */
      if (it.coatK > 0.004 && yS < 0) { /* BM_06 (M06d): lớp kim loại mạ bám nổi rõ qua dung dịch màu (ánh đồng sáng + sống phản quang như 3D) */
        const yT = Math.max(yS, -uh), hC = -yT, cHex = it.coatHex || '#c85a32';
        C.save();
        C.fillStyle = rgba(cHex, Math.min(0.98, 0.94 * it.coatK), 1.28);
        C.fillRect(-w * 0.53, yT, w * 1.06, hC);
        C.fillStyle = rgba(cHex, Math.min(0.95, 0.75 * it.coatK), 1.65);
        C.fillRect(-w * 0.18, yT, w * 0.34, hC);
        C.strokeStyle = rgba(cHex, Math.min(0.95, 0.85 * it.coatK), 0.75);
        C.lineWidth = 0.04; C.strokeRect(-w * 0.53, yT, w * 1.06, hC);
        C.restore();
      } /* lớp bám phần ngập */
      if (it.fizz > 0.01 && yS < -0.3) { const T = H.T0(), n = Math.round(4 + 10 * it.fizz); C.save(); C.strokeStyle = 'rgba(255,255,255,0.92)'; C.fillStyle = 'rgba(255,255,255,0.35)'; C.lineWidth = 0.04;
        for (let i = 0; i < n; i++) { const ph = (T * (0.55 + (i % 4) * 0.12) + i * 0.137) % 1, x = (i % 2 ? 1 : -1) * (w * 0.5 + 0.12 + ((i * 7) % 5) * 0.06), y = lerp(-0.4, yS + 0.2, ph); C.beginPath(); C.arc(x, y, 0.09 + (i % 3) * 0.04, 0, 6.3); C.fill(); C.stroke(); } C.restore(); }
    }
    if (it.coatK > 0.004 && (!v || it.pos.rot)) { C.save(); C.fillStyle = rgba(it.coatHex || '#b34a2a', 0.88 * it.coatK); C.fillRect(-w * 0.46, -uh * 0.62, w * 0.92, uh * 0.62); C.restore(); }
    return true;
  }
  /* CẦU MUỐI: ảnh ống U (u_tube) úp ngược, ống dày 1 cm và góc cong 1,1 cm như khối 3D (makeSaltBridge r 0,05, góc 0,11): nửa trái, nửa phải của ảnh vẽ đúng tỉ lệ ngang,
     dải giữa (đáy chữ U) kéo dài cho hai chân cách nhau đúng it.span; chiều dọc theo it.cao (chân ngập dung dịch). Gel thạch muối vẽ trước (thuỷ tinh hard-light phủ lên), nút bông hai đầu */
  function veCauMuoi(it, C) {
    if (!it.sx) { drawFlatImg(C, it.img, it.s); return true; }
    const m = it.m, ih = m.bottom - (m.top || 0), U = DIEM.utube, s0 = 1.0 / U.day, sy = it.cao / ih, half = m.w / 2, legOff = (m.cx - U.chanX) * s0, dx = Math.max(0, it.span / 2 - legOff), t = 1.0, R = 1.1, yc = -it.cao + t / 2, xl = -it.span / 2, xr = it.span / 2;
    C.save(); C.strokeStyle = 'rgba(241,239,230,0.8)'; C.lineWidth = t * 0.66; C.lineCap = 'butt'; C.beginPath(); C.moveTo(xl, -0.1); C.lineTo(xl, yc + R); C.arcTo(xl, yc, xl + R, yc, R); C.lineTo(xr - R, yc); C.arcTo(xr, yc, xr, yc + R, R); C.lineTo(xr, -0.1); C.stroke(); C.restore();
    C.save(); C.translate(0, -it.cao); C.scale(1, -sy / s0); /* lật dọc: đáy chữ U thành đỉnh cầu */
    C.save(); C.translate(-dx, 0); drawFlatImg(C, it.img, s0, { sx: 0, sw: Math.floor(half) }); C.restore();
    C.save(); C.translate(dx, 0); drawFlatImg(C, it.img, s0, { sx: Math.floor(half), sw: m.w - Math.floor(half) }); C.restore();
    if (dx > 0.01 && IM[it.img]) { C.save(); C.globalCompositeOperation = 'hard-light'; C.drawImage(IM[it.img], Math.floor(half) - 4, 0, 8, m.h, -dx - 0.02, -m.bottom * s0, 2 * dx + 0.04, m.h * s0); C.restore(); }
    C.restore();
    C.save(); C.fillStyle = '#fbfaf6'; C.strokeStyle = 'rgba(120,120,110,0.6)'; C.lineWidth = 0.04; [xl, xr].forEach((x) => { C.beginPath(); C.roundRect(x - t * 0.36, -0.55, t * 0.72, 0.55, 0.12); C.fill(); C.stroke(); }); C.restore(); /* nút bông */
    return true;
  }
  function veLed(it, C) {
    const k = +it.on || 0; if (k < 0.02 || !it.m) return; const m = it.m, s = it.s, x = (DIEM.led.vom[0] * m.w - m.cx) * s, y = (DIEM.led.vom[1] * m.h - m.bottom) * s, r = 2.4 * Math.sqrt(k); if (![x, y, r].every(Number.isFinite) || !(r > 0.06)) return;
    C.save(); C.globalCompositeOperation = 'lighter'; const g = C.createRadialGradient(x, y, 0.05, x, y, r); g.addColorStop(0, `rgba(255,120,110,${(0.9 * k).toFixed(3)})`); g.addColorStop(0.35, `rgba(255,40,30,${(0.45 * k).toFixed(3)})`); g.addColorStop(1, 'rgba(255,0,0,0)'); C.fillStyle = g; C.beginPath(); C.arc(x, y, r, 0, 6.3); C.fill(); C.restore();
  }
  /* DÂY NỐI: từ cọc đầu tu tới đầu den, phần đã nối k = B.noi[id]; k <= 0,005 (chưa nối) không vẽ dây hay kẹp lên dụng cụ (BM_07 mục 4, khớp 3D ho_dung_cu_06.js:221); nối dần thì đầu kẹp bay từ cọc tu tới đầu den. Kẹp cá sấu ở đầu điện cực.
     BM_06 (M08d, G2): ở lớp 'giua', phan = 'day' vẽ đường dây vòng phía SAU các cốc phản ứng (trước khi vẽ cốc), phan = 'kep' vẽ chốt cọc & kẹp cá sấu lên đầu điện cực (sau khi vẽ cốc) */
  function drawWires(B, lp, phan = 'all') {
    const C = c();
    dayCua(B).forEach((sp) => {
      const w = B.items[sp.id]; if (!w || !w.visible) return; const o = sp.opts || {}, k = clamp(B.noi[sp.id] || 0, 0, 1);
      if (k <= 0.005) return; /* BM_07 mục 4: dây chưa nối không vẽ kẹp/dây lên LED, vôn kế, nguồn (khớp 3D) */
      if (lp) {
        const qA = B.items[dauDay(B, o.tu)], qB = B.items[dauDay(B, o.den)], lopQ = (q) => (q ? (q.trong ? q.trong.spec.lop : q.spec.lop) || 'giua' : 'giua');
        const laTruoc = lopQ(qA) === 'truoc' || (k > 0.01 && lopQ(qB) === 'truoc');
        if ((lp === 'truoc') !== laTruoc) return; /* BM_01: dây giữa các món lớp giữa vẽ ngay trên lớp giữa, phía sau đồng hồ/cân ở lớp trước */
      }
      const a = cuc(B, w, 'tu'), b = cuc(B, w, 'den'); if (!a || !b) return;
      const end = { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) - Math.sin(Math.PI * k) * 4 };
      const col = MAU_DAY[o.mau] || MAU_DAY.do, toCoc = b.coc && k > 0.999, clipH = 3.2;
      const tip = toCoc ? end : { x: end.x, y: end.y - clipH * 0.82 };
      if (phan !== 'kep') {
        C.save(); C.strokeStyle = col; C.lineWidth = 0.32; C.lineCap = 'round'; C.beginPath(); C.moveTo(a.x, a.y);
        /* FINAL 7b.1 G2 "đồ đọc số": dây rời cọc của món có MẶT SỐ (nguồn, vôn kế; cọc ở chân máy, dưới mặt số) tới đầu nằm ngoài bề ngang máy thì chạy sát chân máy
           ra mép máy rồi vòng phía sau hai cốc lên đầu điện cực, không vắt chéo qua mặt số hay cắt trước bụng cốc */
        const dv = B.items[dauDay(B, o.tu)], mt = dv && matSo(dv), side = Math.sign(tip.x - a.x) || -1, ex = dv ? dv.pos.x + (side < 0 ? -dv.L : dv.R) + side * 0.8 : 0;
        if (mt && b && (tip.x - ex) * side > 0) {
          const wy = Math.min(dv.pos.y - 0.25, Math.max(a.y + 0.5, dv.pos.y - 0.9)), yArc = Math.min(wy, tip.y) - (k > 0.5 ? 2.4 : 1.0);
          C.quadraticCurveTo(a.x, wy, a.x + (ex - a.x) * 0.5, wy); C.lineTo(ex, wy);
          C.bezierCurveTo(ex + side * Math.min(3.2, Math.abs(tip.x - ex) * 0.35), yArc, tip.x - side * 1.2, tip.y - (k > 0.5 ? 3.6 : 1.5), tip.x, tip.y);
        } else C.bezierCurveTo(a.x, a.y + 1.8, tip.x, tip.y - (k > 0.5 ? 4 : 1.5), tip.x, tip.y);
        C.stroke();
        C.strokeStyle = 'rgba(255,255,255,0.22)'; C.lineWidth = 0.09; C.stroke();
        C.restore();
      }
      if (phan !== 'day') {
        C.save();
        C.fillStyle = col; C.beginPath(); C.arc(a.x, a.y, 0.36, 0, 6.3); C.fill(); /* chốt cắm ở cọc */
        if (toCoc) { C.beginPath(); C.arc(end.x, end.y, 0.36, 0, 6.3); C.fill(); }
        else if (META.alligator_clip && IM.alligator_clip) { const M = META.alligator_clip, cs = clipH / (M.bottom - (M.top || 0)); C.translate(end.x, end.y); if (!b || k < 0.001) C.rotate(-1.35); if (o.mau === 'den') C.filter = 'grayscale(1) brightness(0.32)'; else if (o.mau && o.mau !== 'do') C.filter = 'hue-rotate(45deg) saturate(1.2)'; drawFlatImg(C, 'alligator_clip', cs); }
        C.restore();
      }
    });
  }

  /* ---------- động tác (cùng tên, cùng nghĩa với VERBS 3D) ---------- */
  const at = (it) => ({ x: it.pos.x, y: it.pos.y });
  const verbs = {
    rinse(B, s) {
      const src = B.items[s.item], bu = B.vessel[s.into[0]], W = B.items[s.waste || (B.d.rinse && B.d.rinse.waste)], chu = B.items[bu.item.chu], buI = bu.item;
      const f0 = bu.fill, f1 = Math.min(1, f0 + bu.fillOf(s.ml ?? 5)), seq = pourSeq(B, src, [bu], [f0, f1]);
      setFocus(B, [src.id, buI.id, ...(chu ? [chu.id] : []), ...(W ? [W.id] : [])]);
      seq.push({ dur: 1.0, fn: (k) => { buI.pos.rot = 0.09 * Math.sin(k * Math.PI * 4); } }, { dur: 0.02, fn: () => { buI.pos.rot = 0; } });
      const xa = (k) => { bu.setFill(f1 + (f0 - f1) * k); };
      if (W) {
        const wh = { ...W.home }, wt = { x: buI.home.x, y: W.home.y }, ch = chu ? { ...chu.home } : null, chOut = ch ? { x: ch.x + chu.R + W.R + 1.5, y: ch.y } : null, Wv = B.vessel[W.id];
        seq.push({ dur: 0.6, fn: (k) => { if (chu) hop(chu, ch, chOut, 1.5)(k); hop(W, wh, wt, 3)(k); } },
          { dur: 0.9, start() { buI.mo = 1; B.stream = { x: buI.pos.x, y: buI.pos.y, to: Wv || { surfaceY: () => W.pos.y - W.h * 0.25 }, w: 0.16, color: colOf(bu) }; }, fn: xa },
          { dur: 0.2, start() { B.stream = null; buI.mo = 0; if (Wv) Wv.setFill(Math.max(Wv.fill, Wv.fillOf ? Wv.fillOf(s.ml ?? 5) : 0.05)); } },
          { dur: 0.6, fn: (k) => { hop(W, wt, wh, 3)(k); if (chu) hop(chu, chOut, ch, 1.5)(k); } });
      } else seq.push({ dur: 0.9, start() { buI.mo = 1; }, fn: xa }, { dur: 0.2, start() { buI.mo = 0; } });
      return seq;
    },
    read(B, s) {
      const bu = B.vessel[s.item], it = bu.item;
      return [{ dur: 1.6, start() { const y = bu.surfaceY(); setFocus(B, [], [{ x: it.pos.x - 3, y: y - 3 }, { x: it.pos.x + 3, y: y + 3 }]); it.the = s.mep || 'day'; } }, { dur: 0.02, start() { it.the = null; } }];
    },
    pipet(B, s) {
      const P = B.items[s.tool], src = B.items[s.item], v = B.vessel[s.into[0]], ml = s.ml ?? ((P.spec.opts || {}).cap || 10), f0 = v.fill, f1 = Math.min(1, f0 + v.fillOf(ml)), home = { ...P.home };
      setFocus(B, [P.id, src.id, v.item.id]);
      const xb = src.tang === 'T3' ? xuongBan(B, src) : null, seq = xb ? [...xb.down] : [];
      let A, A2; const m = v.mouth(), Cm = { x: m.x, y: m.y - 1.2 }, C2 = { x: m.x, y: m.y + 3.5 };
      seq.push({ dur: 0.01, start() { A = { x: src.pos.x, y: src.pos.y - src.h - 1.5 }; A2 = { x: src.pos.x, y: src.pos.y - 1.2 }; src.cap = false; P.liq = s.color != null ? toHex(s.color) : WATER; } },
        { dur: 0.5, start() { P.up = true; P.pos.rot = 0; }, fn: (k) => hop(P, home, A, 3)(k) },
        { dur: 0.45, fn: (k) => hop(P, A, A2, 0)(k) },
        { dur: 1.0, fn: (k) => { P.fill = 1.05 * k; } }, { dur: 0.3, fn: (k) => { P.fill = 1.05 - 0.05 * k; } },
        { dur: 0.45, fn: (k) => hop(P, A2, A, 0)(k) },
        { dur: 0.6, start() { src.cap = true; }, fn: (k) => hop(P, A, Cm, 3)(k) },
        { dur: 0.35, fn: (k) => hop(P, Cm, C2, 0)(k) },
        { dur: 1.1, fn: (k) => { P.fill = 1 - k; v.setFill(f0 + (f1 - f0) * k); } },
        { dur: 0.4, fn: (k) => hop(P, C2, Cm, 0)(k) },
        { dur: 0.6, fn: (k) => hop(P, Cm, home, 3)(k) }, { dur: 0.02, start() { P.up = false; P.pos.x = home.x; P.pos.y = home.y; } });
      if (xb) seq.push(...xb.up);
      return seq;
    },
    titrate(B, s, o) {
      const bu = B.vessel[s.item], buI = bu.item, v = B.vessel[s.into[0]], con = bu.fill * bu.cap, ml = luongChay(o.ml ?? 0.05, con), f0 = bu.fill, f1 = f0 - bu.fillOf(ml), g0 = v.fill, g1 = Math.min(1, g0 + v.fillOf(ml)), it = v.item, ho = { ...it.home };
      setFocus(B, [buI.id, it.id]); B.chay = ml;
      const giot = ml <= 0.2, n = giot ? Math.min(4, Math.max(1, Math.round(ml / 0.05))) : 0, col = () => colOf(bu);
      const seq = [{ dur: 0.25, fn: (k) => { buI.mo = k; } }];
      if (giot) for (let i = 0; i < n; i++) { let d = null; seq.push({ dur: 0.45, ease: (k) => k * k, start() { d = { x: buI.pos.x, y0: buI.pos.y, to: v, k: 0, col: col() }; B.drops.push(d); }, fn: (k) => { d.k = k; bu.setFill(f0 + (f1 - f0) * ((i + k) / n)); if (k >= 1) { B.drops = B.drops.filter((q) => q !== d); v.setFill(g0 + (g1 - g0) * ((i + 1) / n)); } } }); }
      else seq.push({ dur: Math.min(2.2, 0.6 + ml * 0.35), start() { B.stream = { x: buI.pos.x, y: buI.pos.y, to: v, w: 0.12, color: col() }; }, fn: (k) => { bu.setFill(f0 + (f1 - f0) * k); v.setFill(g0 + (g1 - g0) * k); } }, { dur: 0.02, start() { B.stream = null; } });
      seq.push({ dur: 0.2, fn: (k) => { buI.mo = 1 - k; } },
        { dur: 1.0, fn: (k) => { const e = Math.min(1, k * 5, (1 - k) * 5), a = k * Math.PI * 6; it.pos.x = ho.x + 0.45 * e * Math.cos(a); it.pos.y = ho.y; } }, { dur: 0.02, start() { it.pos.x = ho.x; it.pos.y = ho.y; } }); /* lắc tròn bình cho tan đều */
      return seq;
    },
    connect(B, s) {
      const ws = (s.wires || [s.item]).filter((id) => B.items[id]), ids = new Set(ws); ws.forEach((id) => { const o = B.items[id].spec.opts || {}; [dauDay(B, o.tu), dauDay(B, o.den)].forEach((x) => { if (x && B.items[x]) ids.add(x); }); });
      setFocus(B, [...ids]);
      return ws.map((id) => { const on = !(s.thao && daNoi(B, id)); return { dur: 0.7, fn: (k) => { B.noi[id] = on ? k : 1 - k; } }; });
    },
    switch(B, s) {
      const it = B.items[s.item], y0 = it.home.y, on = s.on != null ? !!s.on : !it.on;
      setFocus(B, [s.item]);
      return [{ dur: 0.25, fn: (k) => { it.pos.y = y0 + 0.15 * Math.sin(Math.PI * k); } }, { dur: 0.02, start() { it.pos.y = y0; it.on = on; } }];
    },
    lift(B, s) {
      const it = B.items[s.item]; setFocus(B, [s.item, ...(it.cam ? [it.cam] : [])]);
      if (it.kind === 'cell') { const o = it.spec.opts || {}, dang = typeof o.mang === 'function' ? !!o.mang(B) : !!o.mang, len = it.h * 1.05;
        return [{ dur: 0.9, start() { it.mangLift = true; }, fn: (k) => { it.mangY = dang ? len * k : len * (1 - k); } }, { dur: 0.02, start() { it.mangY = 0; it.mangLift = false; } }]; }
      const ra = !it.ngoai, from = at(it), uh = it.uh06 || it.h, lenY = it.kind === 'saltbridge' ? it.cao + 1.5 : uh * 0.85, hi = { x: from.x, y: from.y - lenY };
      if (ra) {
        const oSb = it.kind === 'saltbridge' ? (it.spec.opts || {}) : null, cDen = oSb && B.items[oSb.den], cTu = oSb && B.items[oSb.tu];
        const phaiCoc = cDen && cTu ? (cDen.home.x >= cTu.home.x ? cDen : cTu) : cDen || cTu;
        const away = it.kind === 'electrode'
          ? { x: from.x + (it.host ? it.host.R + uh * 0.5 + 1 : 4), y: -(it.host ? it.host.elev : 0) }
          : { x: phaiCoc ? phaiCoc.home.x + phaiCoc.R + (it.span || 3) * 0.5 + 1.6 : from.x + (it.span || 3) * 0.5 + it.L + 2, y: phaiCoc ? -phaiCoc.elev : 0 }; /* BM_06 (M08c): cầu muối nhấc ra hạ chạm mặt bàn ngoài cốc phải, không lơ lửng trên không */
        return [{ dur: 0.5, start() { if (it.kind === 'electrode') it.up06 = true; }, fn: (k) => hop(it, from, hi, 0)(k) }, { dur: 0.6, fn: (k) => hop(it, hi, { x: away.x + (it.kind === 'electrode' ? uh / 2 : 0), y: hi.y }, 0)(k) }, { dur: 0.5, start() { if (it.kind === 'electrode') { it.trong = null; it.host = null; } }, fn: (k) => { hop(it, { x: away.x + (it.kind === 'electrode' ? uh / 2 : 0), y: hi.y }, { x: away.x + (it.kind === 'electrode' ? uh / 2 : 0), y: away.y }, 0)(k); if (it.kind === 'electrode') it.pos.rot = -Math.PI / 2 * k; } }, { dur: 0.02, start() { it.ngoai = true; if (it.kind === 'electrode') { it.up06 = false; it.pos.rot = 0; it.L = it.R = uh / 2; it.h = Math.max(1.35, (it.uw2 || 0.5) * 2 + 0.22); it.home.x = away.x; it.home.y = away.y; it.pos.x = away.x; it.pos.y = away.y; } } }];
      }
      return [{ dur: 0.5, start() { if (it.kind === 'electrode') { it.up06 = true; it.pos.x = from.x + uh / 2; } }, fn: (k) => { hop(it, { x: from.x + (it.kind === 'electrode' ? uh / 2 : 0), y: from.y }, { x: from.x + (it.kind === 'electrode' ? uh / 2 : 0), y: from.y - lenY }, 0)(k); if (it.kind === 'electrode') it.pos.rot = -Math.PI / 2 * (1 - k); } }, { dur: 0.02, start() { it.ngoai = false; it.up06 = false; it.pos.rot = 0; dat(B); donCuc(B, it.host, it); } }, { dur: 0.6, start() { this.a = at(it); }, fn(k) { hop(it, this.a, { x: it.home.x, y: it.home.y - lenY }, 0)(k); } }, { dur: 0.5, start() { this.a = at(it); }, fn(k) { hop(it, this.a, it.home, 0)(k); } }];
    },
  };
  /* CẮM ĐIỆN CỰC (verb dip, item = điện cực): nhấc điện cực nằm, dựng đứng, hạ vào chỗ của nó trong bình / quả */
  function camDienCuc(B, s) {
    const e = B.items[s.item], h = B.items[(s.into || [])[0] || s.vessel]; if (!e || !h) return [{ dur: 0.05 }];
    setFocus(B, [e.id, h.id]); let P0, A, hi; const uh = e.uh06 || e.h;
    return [{ dur: 0.01, start() { P0 = { x: e.pos.x + uh / 2, y: e.pos.y }; A = { x: e.pos.x, y: e.pos.y - 3 }; e.cam = h.id; e.ngoai = false; e.up06 = true; e.pos.rot = -Math.PI / 2; dat(B); donCuc(B, h, e); e.pos.x = P0.x; e.pos.y = P0.y; e.trong = null; hi = { x: e.home.x, y: -(h.elev + h.h) - 2 }; } },
      { dur: 0.45, fn: (k) => { hop(e, P0, A, 0)(k); e.pos.rot = -Math.PI / 2 * (1 - k); } }, { dur: 0.02, start() { e.pos.rot = 0; e.up06 = false; } },
      { dur: 0.6, fn: (k) => hop(e, A, hi, 0)(k) }, { dur: 0.55, fn: (k) => hop(e, hi, e.home, 0)(k) }, { dur: 0.02, start() { e.trong = h; } }];
  }
  /* CÂN ĐIỆN CỰC (weigh, item = điện cực, tool = cân): tháo kẹp, nhấc khỏi bình (hoặc từ mặt bàn), đặt nằm trên đĩa cân, màn cân hiện s.g, rồi đặt lại, kẹp lại */
  function canDienCuc(B, s) {
    const e = B.items[s.item], sc = B.items[s.tool], gam = typeof s.g === 'function' ? s.g(B) : s.g, ws = dayCua(B).filter((w) => { const o = w.opts || {}; return dauDay(B, o.tu) === e.id || dauDay(B, o.den) === e.id; }), giu = {};
    const nam0 = !e.cam || !!e.ngoai, uh = e.uh06 || e.h;
    setFocus(B, [e.id, sc.id, ...(e.host ? [e.host.id] : [])]); let P0, hi, pan, panHi, h0;
    return [{ dur: 0.3, start() { ws.forEach((w) => { giu[w.id] = B.noi[w.id] || 0; }); }, fn: (k) => ws.forEach((w) => { B.noi[w.id] = giu[w.id] * (1 - k); }) },
      { dur: 0.01, start() { h0 = e.host; e.trong = null; P0 = at(e); hi = { x: P0.x, y: P0.y - (nam0 ? 4 : uh + 1) }; pan = nam0 ? { x: sc.pos.x, y: sc.pos.y - sc.h * (1 - (sc.K.pan || 0.17)) + 0.12 } : { x: sc.pos.x + uh / 2, y: sc.pos.y - sc.h * (1 - (sc.K.pan || 0.17)) + 0.1 - (e.uw2 || 0.5) }; panHi = { x: pan.x, y: pan.y - 6 }; } },
      { dur: 0.5, fn: (k) => hop(e, P0, hi, 0)(k) }, { dur: 0.7, fn: (k) => hop(e, hi, panHi, 2)(k) },
      { dur: 0.45, fn: (k) => { hop(e, panHi, pan, 0)(k); if (!nam0) e.pos.rot = -Math.PI / 2 * k; } },
      { dur: 1.0, start() { if (gam != null) sc.value = gam; } },
      { dur: 0.45, fn: (k) => { hop(e, pan, panHi, 0)(k); if (!nam0) e.pos.rot = -Math.PI / 2 * (1 - k); } },
      { dur: 0.7, fn: (k) => hop(e, panHi, hi, 2)(k) }, { dur: 0.5, fn: (k) => hop(e, hi, P0, 0)(k) },
      { dur: 0.35, start() { e.pos.rot = 0; e.trong = h0; }, fn: (k) => ws.forEach((w) => { B.noi[w.id] = giu[w.id] * k; }) }];
  }
  /* món không tính vào khung cảnh (dây: đầu kẹp lúc chưa nối nằm sát cọc) */
  const boQuaKhung = (it) => it.kind === 'wire';
  /* MẶT SỐ của đồ đọc số (FINAL 7b.1 G2 "đồ đọc số", máy B12 ở kiem/kiem_bo_cuc.js): ô LCD của nguồn, mặt kim của vôn kế, theo DIEM của ảnh;
     trả [x0, y0, x1, y1] cm so với chân món (pos), null nếu món không có mặt số */
  function matSo(it) {
    const D = it.m && (it.kind === 'power' ? DIEM.power.lcd : it.kind === 'meter' ? DIEM.meter.mat : null); if (!D) return null;
    const m = it.m, s = it.s, fx = (f) => (f * m.w - m.cx) * s, fy = (f) => (f * m.h - m.bottom) * s;
    return [fx(D[0]), fy(D[1]), fx(D[2]), fy(D[3])];
  }
  return { build, dat, reset, draw, drawWires, verbs, camDienCuc, canDienCuc, boQuaKhung, matSo };
}
