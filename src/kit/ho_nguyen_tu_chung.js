// LUẬT & TOÁN DÙNG CHUNG HỌ NGUYÊN TỬ (BM_05, CHEM10-07 Thomson + Rutherford): dùng cho CẢ bộ máy 3D (kit/ho_nguyen_tu_3d.js) và 2D (flat/ho_nguyen_tu_2d.js).
// Tệp này không phụ thuộc Three.js hay DOM canvas, không giữ trạng thái riêng: trạng thái nằm trên bàn B (B.tiaNt, B.alphaNt, B.namChamNt, B.laVangNt, B.hvNt, B.srcNt, B.chipNt).
// Nguồn thông số, mã màu, kích thước: thiet_ke_bai/CHEM10-07.md mục 4, 5, 6, 7, 9a, 9b và app/assets/flat/meta.json (LAB-029).

export const KINDS_NT = new Set(['hv_supply', 'cathode_tube', 'magnet', 'alpha_src', 'gold_foil', 'fluor_screen']);
export const MON_CHINH_NT = new Set(['cathode_tube', 'fluor_screen']);
export const DOC_SO_NT = new Set(['hv_supply', 'alpha_src', 'fluor_screen']);

/* kích thước chuẩn theo cm thật (nguồn: CHEM10-07 mục 9a, khớp ảnh LAB-029 trong meta.json) */
export const CO_NT = {
  hv_supply: { w: 20.0, h: 15.0, d: 14.0 },
  cathode_tube: { w: 34.0, h: 10.5, d: 9.0, L: 6.0, dTu: 3.0, D: 12.0, screenR: 4.5 },
  magnet: { w: 9.0, h: 11.2, d: 3.0, khe: 4.5 },
  alpha_src: { w: 20.0, h: 13.2, d: 12.0 },
  gold_foil: { w: 5.0, h: 8.85, d: 0.6 },
  fluor_screen: { w: 24.0, h: 17.1, r: 11.0, arcDeg: 340 },
};

/* mã màu hiển thị hiện tượng (nguồn: CHEM10-07 mục 7) */
export const MAU_NT = {
  tia: '#42f578',
  luuVet: '#86efac',
  alpha: '#fbbf24',
  laVang: '#eab308',
  znsNen: '#1e3a2f',
  znsChop: '#a3e635',
  cucN: '#dc2626',
  cucS: '#2563eb',
  cucDuong: '#ef4444',
  cucAm: '#38bdf8',
};

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const valNt = (x, B) => (typeof x === 'function' ? x(B) : x);

/* định dạng số kiểu Việt: dấu cách nghìn, dấu phẩy thập phân */
export function fmtIntNt(n) {
  const v = Math.round(Number(n) || 0), neg = v < 0;
  const s = String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return neg ? '−' + s : s;
}
export function fmtDecNt(x, d = 1, signed = false) {
  const n = Number(x) || 0, abs = Math.abs(n).toFixed(d).replace('.', ',');
  if (n < -1e-9) return '−' + abs;
  if (signed && n > 1e-9) return '+' + abs;
  return abs;
}

export function chuanHoaPolE(polE) {
  if (polE === 1 || polE === '+1' || polE === '+' || polE === 'len' || polE === 'e_05_len' || polE === 'e_10_len') return 1;
  if (polE === -1 || polE === '-1' || polE === '-' || polE === 'xuong' || polE === 'e_05_xuong') return -1;
  const n = Number(polE);
  return n > 0 ? 1 : n < 0 ? -1 : 0;
}

export function chuanHoaNamCham(v) {
  if (v === 'co_N' || v === 'N' || v === true) return 'co_N';
  if (v === 'co_S' || v === 'S') return 'co_S';
  return 'khong';
}

export const laMonNguyenTu = (kind) => KINDS_NT.has(kind);
export const laMonChinhNt = (spec) => !!(spec && MON_CHINH_NT.has(spec.kind) && spec.lop === 'giua');

/* trạng thái khởi tạo của họ nguyên tử trên bàn B (gọi trong build và reset) */
export function hoNtMoi(B) {
  B.tiaNt = {};
  B.alphaNt = {};
  B.namChamNt = {};
  B.laVangNt = {};
  B.hvNt = {};
  B.srcNt = {};
  B.chipNt = {};
}

export const tenGocNt = (B, id) => {
  const it = B.items[id];
  if (!it) return id;
  const t = it.spec.tag || '';
  return (t.split(' · ')[0] || '').trim() || id;
};

export function chipNt(B, id, tt) {
  const it = B.items[id];
  if (!it || !it.spec.tag || !B.tag) return;
  const t = tenGocNt(B, id) + ' · ' + tt;
  (B.chipNt || (B.chipNt = {}))[id] = t;
  B.tag(id, t);
}

/* tìm đích ống phóng điện / màn huỳnh quang trên bàn khi giáo án không khai tường minh */
export function timCrt(B, s) {
  const cand = s && (s.to || (Array.isArray(s.into) ? s.into[0] : s.into));
  if (cand && B.items[cand] && B.items[cand].kind === 'cathode_tube') return cand;
  const it = Object.values(B.items).find((q) => q.kind === 'cathode_tube');
  return it ? it.id : null;
}

export function timMan(B, s, foil) {
  const cand = (foil && foil.spec && foil.spec.in) || (s && (s.to || (Array.isArray(s.into) ? s.into[0] : s.into)));
  if (cand && B.items[cand] && B.items[cand].kind === 'fluor_screen') return cand;
  const it = Object.values(B.items).find((q) => q.kind === 'fluor_screen');
  return it ? it.id : null;
}

export function timNguon(B, kind) {
  const it = Object.values(B.items).find((q) => q.kind === kind);
  return it ? it.id : null;
}

/* luật chặn an toàn cho họ nguyên tử (cả 2D và 3D dùng chung):
   - Không đưa / xoay / rút nam châm khi nguồn cao thế đang bật (an toàn điện áp cao).
   - Không nhấc / thay lá vàng khi cửa trập nguồn α đang mở (an toàn bức xạ). */
export function chanHoNt(B, s) {
  const it = s && s.item && B.items[s.item];
  if (!it) return null;
  if (s.verb === 'move' && it.kind === 'magnet') {
    const hvId = timNguon(B, 'hv_supply');
    if (hvId && B.hvNt && B.hvNt[hvId] && B.hvNt[hvId].on) {
      return 'Nguồn cao thế đang bật: ngắt nguồn trước khi đưa hoặc rút nam châm.';
    }
  }
  if (s.verb === 'lift' && it.kind === 'gold_foil') {
    const srcId = timNguon(B, 'alpha_src');
    if (srcId && B.srcNt && B.srcNt[srcId] && B.srcNt[srcId].on) {
      return 'Cửa trập nguồn α đang mở: đóng cửa trập trước khi thay lá vàng.';
    }
  }
  return null;
}

/* ---------- QUỸ ĐẠO CHÙM TIA ÂM CỰC (THOMSON) · DÙNG CHUNG 2D & 3D ----------
   Chuẩn hoá: xNorm ∈ [0, 1] từ cathode (0) qua khe anode (0,12) → vào bản tụ (xP0 = 0,39) → ra bản tụ (xP1 = 0,60) → tâm màn huỳnh quang (1,0).
   yNorm ∈ [-1, +1] ứng với [-screenR_mm, +screenR_mm] (mặc định ±45 mm, dương hướng lên trên).
   Trong vùng bản tụ [xP0..xP1]: đường cong parabol chuẩn y(u) = yExit · u².
   Trong vùng trôi [xP1..1]: đường thẳng tiếp tuyến từ yExit tới đúng yMm tại màn.
   Với L = 6 cm, D = 12 cm → yExit = yMm · (L/2) / (L/2 + D) = 0,2 · yMm (khớp CHEM10-07 mục 7: yMm = +15 mm → yExit = +3,0 mm). */
export const X_P0 = 0.39;
export const X_P1 = 0.60;

export function quyDaoTia(yMm = 0, opts = {}, nPlate = 14, nDrift = 10) {
  const L = Number(opts.L) || CO_NT.cathode_tube.L;
  const D = Number(opts.D) || CO_NT.cathode_tube.D;
  const rMm = (Number(opts.screenR) || CO_NT.cathode_tube.screenR) * 10; /* 4,5 cm = 45 mm */
  const yClamped = clamp(Number(yMm) || 0, -rMm, rMm);
  const yExit = yClamped * ((L * 0.5) / (L * 0.5 + D));
  const yNorm = yClamped / rMm;
  const yExitNorm = yExit / rMm;
  const pts = [
    { x: 0, y: 0 },
    { x: 0.12, y: 0 },
    { x: X_P0, y: 0 },
  ];
  for (let i = 1; i <= nPlate; i++) {
    const u = i / nPlate;
    pts.push({ x: lerp(X_P0, X_P1, u), y: yExitNorm * u * u });
  }
  for (let i = 1; i <= nDrift; i++) {
    const v = i / nDrift;
    pts.push({ x: lerp(X_P1, 1.0, v), y: lerp(yExitNorm, yNorm, v) });
  }
  return { pts, yMm: yClamped, yNorm, yExitMm: yExit, yExitNorm, rMm };
}

/* ---------- PHÂN BỐ CHỚP SÁNG HUỲNH QUANG HẠT α (RUTHERFORD) · DÙNG CHUNG 2D & 3D ----------
   Sinh tập điểm tán xạ tất định trên vòng màn 340° (θ ∈ [-170°, +170°], θ = 0° là đi thẳng đối diện khe vào bên trái).
   Góc dương (+θ) ứng nửa sau của vòng màn (thấy rõ trực diện mặt trong ở cả 2D và 3D góc nâng 25°),
   góc âm (−θ) ứng nửa trước (vẫn hiện rõ ở 3D khi xoay vòng màn). */
function rngNt(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function phanBoAlpha({ dUm = 0.4, eMeV = 5.0, nThang = 0, nLech = 0, nBat = 0, k = 1 } = {}) {
  const kk = clamp(Number(k) || 0, 0, 1);
  const nT = Math.max(0, Math.round(Number(nThang) || 0));
  const nL = Math.max(0, Math.round(Number(nLech) || 0));
  const nB = Math.max(0, Math.round(Number(nBat) || 0));
  const curThang = Math.round(nT * kk);
  const curLech = Math.round(nL * kk);
  const curBat = Math.round(nB * kk);

  const seed = Math.round(dUm * 1000) * 977 + Math.round(eMeV * 100) * 131 + nT * 7 + nL * 19 + nB * 53 + 17;
  const rnd = rngNt(seed);
  const dots = [];

  /* 1. Vùng đi thẳng |θ| < 10°: cụm sáng dày đặc quanh 0° */
  const cThang = nT > 0 ? 28 : 0;
  for (let i = 0; i < cThang; i++) {
    const u = (rnd() + rnd() - 1); /* tập trung quanh 0° */
    const deg = u * (dUm > 0 ? 8.2 : 3.2);
    const hNorm = (rnd() + rnd() - 1) * (dUm > 0 ? 0.28 : 0.14);
    dots.push({ deg, vung: 'thang', hNorm, appearK: 0.02 + (i / Math.max(1, cThang)) * 0.85, r: 0.95 + rnd() * 0.45 });
  }

  /* 2. Vùng lệch 10°–90°: mật độ tỉ lệ thuận số hạt lệch (rõ gấp đôi 0,4 → 0,8 µm và 1:3:6 ở bước 4) */
  const cLech = nL <= 0 ? 0 : clamp(Math.round(nL / 75), 6, 48);
  for (let i = 0; i < cLech; i++) {
    /* phân bố Rutherford tập trung nhiều hơn ở góc nhỏ gần 10°–45°, thưa dần tới 90° */
    const t = Math.pow(rnd(), 1.6);
    const mag = 11 + t * 78;
    const sign = rnd() < 0.68 ? 1 : -1; /* 68 % ở nửa sau nhìn rõ trực diện, 32 % ở nửa trước cho 3D xoay quanh */
    const hNorm = (rnd() * 2 - 1) * 0.34;
    dots.push({ deg: sign * mag, vung: 'lech', hNorm, appearK: 0.05 + ((i + 0.3) / cLech) * 0.88, r: 0.8 + rnd() * 0.35 });
  }

  /* 3. Vùng bật ngược > 90°: đếm trực tiếp tới 32 chấm (4, 10, 13, 20, 26 chấm khớp đúng tỉ lệ mô hình!) */
  const cBat = nB <= 0 ? 0 : Math.min(32, nB);
  for (let i = 0; i < cBat; i++) {
    const mag = 95 + rnd() * 71; /* 95°..166°, không rơi vào khe hở 170°–180° */
    const sign = rnd() < 0.72 ? 1 : -1;
    const hNorm = (rnd() * 2 - 1) * 0.32;
    dots.push({ deg: sign * mag, vung: 'bat', hNorm, appearK: 0.08 + ((i + 0.5) / cBat) * 0.86, r: 1.05 + rnd() * 0.35 });
  }

  return {
    k: kk,
    dUm: Number(dUm) || 0,
    eMeV: Number(eMeV) || 5.0,
    nThang: nT,
    nLech: nL,
    nBat: nB,
    curThang,
    curLech,
    curBat,
    dots,
  };
}

/* chuẩn hoá đầu vào B.tia(id, st) */
export function chuanHoaTia(st = {}) {
  const ueKv = Math.max(0, Number(st.ueKv) || 0);
  const polE = ueKv > 0 ? (chuanHoaPolE(st.polE) || 1) : chuanHoaPolE(st.polE);
  return {
    bat: !!st.bat,
    luuVet: !!st.luuVet,
    yMm: Number(st.yMm) || 0,
    ueKv,
    polE,
    namCham: chuanHoaNamCham(st.namCham),
    k: st.k != null ? clamp(Number(st.k) || 0, 0, 1) : 1,
  };
}

/* chuẩn hoá đầu vào B.alpha(id, st) */
export function chuanHoaAlpha(st = {}) {
  return {
    bat: !!st.bat,
    luuVet: !!st.luuVet,
    dUm: st.dUm != null ? Math.max(0, Number(st.dUm) || 0) : 0.4,
    eMeV: st.eMeV != null ? Number(st.eMeV) || 5.0 : 5.0,
    nThang: Math.max(0, Math.round(Number(st.nThang) || 0)),
    nLech: Math.max(0, Math.round(Number(st.nLech) || 0)),
    nBat: Math.max(0, Math.round(Number(st.nBat) || 0)),
    k: st.k != null ? clamp(Number(st.k) || 0, 0, 1) : 1,
  };
}
