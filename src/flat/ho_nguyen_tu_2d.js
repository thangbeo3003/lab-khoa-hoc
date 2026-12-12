// HỌ NGUYÊN TỬ Ở BỘ MÁY 2D (BM_05, CHEM10-07 Thomson + Rutherford): ảnh đồ thật LAB-029 + lớp vẽ đè hiện tượng (tia âm cực, chùm α, chớp sáng ZnS, màn LCD, cửa trập, lá vàng).
// Cùng nghĩa với kit/ho_nguyen_tu_3d.js (3D) và cùng luật kit/ho_nguyen_tu_chung.js.
// flat/labset2d.js gọi: KIND2D_NT (bảng món), taoHoNguyenTu2d(H) → { build, dat, reset, draw, drawBack, drawFront, verbs, chan, matSo }.
// Đơn vị: cm thật, y âm là đi lên (như labset2d); gốc món ở chân món.
import {
  MAU_NT, X_P0, X_P1, clamp, lerp, fmtIntNt, fmtDecNt, chuanHoaPolE, chuanHoaNamCham,
  hoNtMoi, timCrt, timMan, chanHoNt, quyDaoTia, phanBoAlpha, chuanHoaTia, chuanHoaAlpha,
} from '../kit/ho_nguyen_tu_chung.js';

export const KIND2D_NT = {
  hv_supply: { img: 'hv_supply', h: 17, r: true, name: 'Nguồn điện cao thế' },
  cathode_tube: { img: 'cathode_tube', w: 28.5, r: true, name: 'Ống phóng điện' },
  magnet: { img: 'magnet', w: 8.4, r: true, name: 'Nam châm chữ U' },
  alpha_src: { img: 'alpha_src', w: 20, r: true, name: 'Nguồn phát hạt α' },
  gold_foil: { img: 'gold_foil', w: 5, r: true, name: 'Lá vàng' },
  fluor_screen: { img: 'fluor_screen', w: 24, r: true, name: 'Màn huỳnh quang ZnS' },
};

/* Điểm trên ảnh gốc LAB-029 (tỉ lệ [0..1] của w, h gốc), đo trực tiếp bằng PIL trên 6 ảnh assets/flat/*.webp */
const DIEM = {
  hv: {
    lcd: [0.115, 0.252, 0.456, 0.426],
    led: [0.569, 0.335],
    rocker: [0.114, 0.555, 0.157, 0.661],
    cableOut: [0.885, 0.58],
  },
  crt: {
    leftPin: [0.025, 0.455],
    cathode: [0.148, 0.449],
    plateX: [0.431, 0.583],
    plateTopY: 0.384,
    plateBotY: 0.512,
    screen: { cx: 0.865, cy: 0.469, rx: 0.112, ry: 0.395 },
  },
  src: {
    lcd: [0.062, 0.135, 0.395, 0.305],
    shutter: [0.790, 0.338, 0.995, 0.590],
    nozzle: [0.985, 0.465],
  },
  foil: {
    win: [0.142, 0.203, 0.857, 0.608],
    topBar: [0.18, 0.035, 0.82, 0.165],
  },
  screen: {
    hole: [0.500, 0.467],
    lcd: [0.376, 0.879, 0.618, 0.980],
    /* tâm và bán trục vành màn huỳnh quang nhìn nâng ~32° khớp mặt trong fluor_screen.webp (không tràn vỏ bạc) */
    cx: 0.500,
    rx: 0.408,
    yTopC: 0.274, yTopA: 0.254,
    yBotC: 0.552, yBotA: 0.222,
  },
};

const lin = (k) => k;

/* đổi toạ độ tỉ lệ ảnh gốc (fx, fy) sang toạ độ món (cm, gốc ở chân món: cx, bottom) */
const ptImg = (it, fx, fy) => {
  const m = it.m, s = it.s;
  return [(fx * m.w - m.cx) * s, (fy * m.h - m.bottom) * s];
};

export function taoHoNguyenTu2d(H) {
  const { IM, drawFlatImg, rgba, FONT, setFocus } = H;
  const c = () => H.c(), T0 = () => H.T0();
  const its = (B) => Object.values(B.items);

  /* điểm trên mặt trong vành màn huỳnh quang ứng với góc tán xạ deg (-170..+170) và độ cao tương đối hNorm (-0.5..+0.5).
     Mặt trong nhìn thấy trực diện ở nửa sau (0°..+170°); nửa trước (−170°..0°) bị vỏ thép bạc che mặt ngoài nên ánh xạ đối xứng vào mặt trong hoặc đánh dấu back = false để không vẽ đè lên vỏ thép bạc mặt trước */
  function ptManZnS(it, deg, hNorm = 0) {
    const D = DIEM.screen, rad = (deg * Math.PI) / 180;
    const back = Math.sin(rad) >= -0.08 || Math.abs(deg) <= 12;
    const effRad = back ? rad : -rad; /* chấm nửa trước vẫn có vị trí đối xứng nếu cần, nhưng back = false để che đúng sau vỏ bạc */
    const fx = D.cx + Math.cos(effRad) * D.rx;
    const fyTop = D.yTopC - Math.sin(effRad) * D.yTopA;
    const fyBot = D.yBotC - Math.sin(effRad) * D.yBotA;
    const fy = lerp(fyTop, fyBot, clamp(0.5 - hNorm, 0.14, 0.86));
    const [lx, ly] = ptImg(it, fx, fy);
    return { x: lx, y: ly, back };
  }

  /* vị trí ôm giữa thân cathode_tube của nam châm chữ U (cm, gốc cảnh) */
  function tuTheNamCham(B, mag, crt, mode) {
    const m = chuanHoaNamCham(mode);
    if (m === 'khong' || !crt || !crt.m) return { x: mag.home.x, y: mag.home.y, om: 0 };
    const [px, py] = ptImg(crt, 0.507, 0.449);
    /* đặt tâm khe nam châm ngay trục đoạn giữa 2 bản tụ (vòm ở trên, 2 nhánh ôm ngang thân ống) */
    return { x: crt.home.x + px, y: crt.home.y + py + mag.h * 0.48, om: 1 };
  }

  /* vị trí lá vàng cắm trong lỗ tâm fluor_screen hoặc đặt ngoài khe chờ bên phải màn (0 µm) */
  function viTriFoil(foil, scr, ngoai) {
    if (!scr || !scr.m) return { x: foil.home.x, y: foil.home.y };
    if (!ngoai) {
      const [hx, hy] = ptImg(scr, DIEM.screen.hole[0], DIEM.screen.hole[1]);
      return { x: scr.home.x + hx, y: scr.home.y + hy + 0.9 }; /* chốt cắm gọn vào lỗ tâm, khung nằm cân trong lòng màn như 3D */
    }
    return { x: scr.home.x + scr.R + foil.L + 1.4, y: scr.home.y };
  }

  /* ---------- DỰNG & API BÀN ---------- */
  function build(B) {
    hoNtMoi(B);
    /* đồng bộ B.switch và B.doc trên hv_supply và alpha_src */
    const sw0 = B.switch;
    B.switch = (id, on) => {
      sw0(id, on);
      const it = B.items[id];
      if (!it) return;
      if (it.kind === 'hv_supply') {
        const s = B.hvNt[id] || (B.hvNt[id] = { on: false, uaKv: 0, uaDat: 5.0, ueKv: 0, polE: 0 });
        s.on = !!on;
        s.uaKv = s.on ? s.uaDat : 0;
        it.on = s.on;
      } else if (it.kind === 'alpha_src') {
        const s = B.srcNt[id] || (B.srcNt[id] = { on: false, eMeV: 5.0 });
        s.on = !!on;
        it.on = s.on;
        it.shutterNt = s.on ? 1 : 0;
      }
    };
    const doc0 = B.doc;
    B.doc = (id, v, un) => {
      if (doc0) doc0(id, v, un);
      const it = B.items[id];
      if (!it) return;
      if (it.kind === 'hv_supply') {
        const s = B.hvNt[id] || (B.hvNt[id] = { on: false, uaKv: 0, uaDat: 5.0, ueKv: 0, polE: 0 });
        if (v && typeof v === 'object') Object.assign(s, v);
        else { s.uaKv = +v || 0; if (s.uaKv > 0) s.uaDat = s.uaKv; }
      } else if (it.kind === 'alpha_src') {
        const s = B.srcNt[id] || (B.srcNt[id] = { on: false, eMeV: 5.0 });
        s.eMeV = Number(v) || s.eMeV;
        it.eMeVNt = s.eMeV;
      }
    };

    /* API mới: B.tia(id, { bat, luuVet, yMm, ueKv, polE, namCham }) */
    B.tia = (id, raw = {}) => {
      const it = B.items[id]; if (!it) return;
      const st = chuanHoaTia(raw);
      B.tiaNt[id] = st;
      it.tiaNt = st;
      const hv = its(B).find((q) => q.kind === 'hv_supply');
      if (hv) {
        const hs = B.hvNt[hv.id] || (B.hvNt[hv.id] = { on: false, uaKv: 0, uaDat: 5.0, ueKv: 0, polE: 0 });
        hs.ueKv = st.ueKv; hs.polE = st.polE;
        if (raw.bat !== undefined && hs.on !== st.bat) B.switch(hv.id, st.bat);
      }
    };

    /* API mới: B.alpha(id, { bat, luuVet, dUm, eMeV, nThang, nLech, nBat, k }) */
    B.alpha = (id, raw = {}) => {
      const it = B.items[id]; if (!it) return;
      const st = chuanHoaAlpha(raw);
      B.alphaNt[id] = st;
      it.alphaNt = st;
      const src = its(B).find((q) => q.kind === 'alpha_src');
      if (src) {
        const ss = B.srcNt[src.id] || (B.srcNt[src.id] = { on: false, eMeV: st.eMeV });
        ss.eMeV = st.eMeV;
        src.eMeVNt = st.eMeV;
        if (raw.bat !== undefined && ss.on !== st.bat) B.switch(src.id, st.bat);
      }
    };

    /* API đặt nhanh trạng thái lá vàng */
    B.laVang = (id, o = {}) => {
      const it = B.items[id]; if (!it) return;
      const scrId = timMan(B, null, it), scr = scrId && B.items[scrId];
      const ngoai = o.ngoai != null ? !!o.ngoai : (!o.nhan && (o.dUm === 0));
      const cur = B.laVangNt[id] || { dUm: 0.4, nhan: null, ngoai: false };
      const nxt = {
        dUm: o.dUm !== undefined ? Math.max(0, Number(o.dUm) || 0) : cur.dUm,
        nhan: o.nhan !== undefined ? (o.nhan ? String(o.nhan) : null) : (o.dUm !== undefined ? null : cur.nhan),
        ngoai,
      };
      B.laVangNt[id] = nxt;
      it.ngoai = nxt.ngoai;
      if (scr) {
        const p = viTriFoil(it, scr, nxt.ngoai);
        it.home.x = p.x; it.home.y = p.y; it.elev = -p.y;
        it.pos.x = p.x; it.pos.y = p.y;
      }
    };

    /* bộ đo thống nhất (cm, y đi lên, z = 0; cùng tên & cùng nghĩa với 3D) */
    B.diemNt = (id, loai) => {
      const it = B.items[id]; if (!it) return null;
      if (loai === 'tia') return B.tiaNt[id] || null;
      if (loai === 'alpha') return B.alphaNt[id] || null;
      if (loai === 'namCham') return B.namChamNt[id] || { tuThe: 'khong', vao: null };
      if (loai === 'laVang') return B.laVangNt[id] || { dUm: 0.4, nhan: null, ngoai: false };
      if (loai === 'hv') return B.hvNt[id] || { on: !!it.on, uaKv: 0, ueKv: 0, polE: 0 };
      if (loai === 'src') return B.srcNt[id] || { on: !!it.on, eMeV: it.eMeVNt || 5.0 };
      return { x: +it.pos.x.toFixed(2), y: +(-it.pos.y).toFixed(2), z: 0, ry: +(it.ryNt || 0).toFixed(3) };
    };
  }

  /* ---------- ĐẶT CHỖ SAU XẾP BÀN ---------- */
  function dat(B) {
    its(B).filter((q) => q.kind === 'gold_foil').forEach((foil) => {
      const scrId = timMan(B, null, foil), scr = scrId && B.items[scrId];
      if (!scr) return;
      foil.host = scr;
      foil.trong = null; /* vẽ ngay SAU fluor_screen (nhờ z lớn hơn và elev cao hơn) để khung vàng nổi trước thành sau ZnS */
      foil.z = scr.z + 0.05;
      const st = B.laVangNt[foil.id] || { dUm: (foil.spec.opts || {}).dUm ?? 0.4, nhan: null, ngoai: false };
      const p = viTriFoil(foil, scr, st.ngoai);
      foil.home.x = p.x; foil.home.y = p.y; foil.elev = -p.y;
      if (!B.seq.busy()) { foil.pos.x = p.x; foil.pos.y = p.y; }
    });
  }

  /* ---------- LÀM LẠI (bàn thiết bị khô: ngắt nguồn, đóng cửa trập, trả nam châm & lá vàng, xoá vệt) ---------- */
  function reset(B) {
    hoNtMoi(B);
    its(B).forEach((it) => {
      const o = it.spec.opts || {};
      if (it.kind === 'hv_supply') {
        B.hvNt[it.id] = { on: false, uaKv: 0, uaDat: 5.0, ueKv: 0, polE: 0 };
        it.on = false;
      }
      if (it.kind === 'cathode_tube') {
        B.tiaNt[it.id] = chuanHoaTia({});
        it.tiaNt = B.tiaNt[it.id];
      }
      if (it.kind === 'magnet') {
        B.namChamNt[it.id] = { tuThe: 'khong', vao: null };
        it.omNt = 0; it.ryNt = 0; it.tuTheNt = 'khong';
        it.pos.x = it.home.x; it.pos.y = it.home.y; it.pos.rot = 0;
      }
      if (it.kind === 'alpha_src') {
        const e0 = o.eMeV ?? 5.0;
        B.srcNt[it.id] = { on: false, eMeV: e0 };
        it.on = false; it.shutterNt = 0; it.eMeVNt = e0;
      }
      if (it.kind === 'gold_foil') {
        const d0 = o.dUm ?? 0.4;
        B.laVangNt[it.id] = { dUm: d0, nhan: null, ngoai: d0 <= 0 };
        it.ngoai = d0 <= 0;
      }
      if (it.kind === 'fluor_screen') {
        B.alphaNt[it.id] = chuanHoaAlpha({});
        it.alphaNt = B.alphaNt[it.id];
      }
    });
    dat(B);
  }

  /* ---------- VẼ 2D (trong placeItem: gốc ở chân món) ---------- */
  function draw(it) {
    const B = it.B, C = c();
    switch (it.kind) {
      case 'hv_supply': return veHvSupply(B, it, C);
      case 'cathode_tube': return veCathodeTube(B, it, C);
      case 'magnet': return veMagnet(B, it, C);
      case 'alpha_src': return veAlphaSrc(B, it, C);
      case 'gold_foil': return veGoldFoil(B, it, C);
      case 'fluor_screen': return veFluorScreen(B, it, C);
      default: return false;
    }
  }

  /* 1. Nguồn điện cao thế DC (hv_supply): ảnh thật + màn LCD + đèn đỏ cao thế + công tắc sáng khi phát */
  function veHvSupply(B, it, C) {
    drawFlatImg(C, it.img, it.s);
    if (!it.m) return true;
    const st = B.hvNt[it.id] || { on: !!it.on, uaKv: 0, uaDat: 5.0, ueKv: 0, polE: 0 };
    const on = !!st.on;
    const [x0, y0] = ptImg(it, DIEM.hv.lcd[0], DIEM.hv.lcd[1]);
    const [x1, y1] = ptImg(it, DIEM.hv.lcd[2], DIEM.hv.lcd[3]);
    const w = x1 - x0, h = y1 - y0;
    C.save();
    C.fillStyle = on ? '#0c1d15' : '#0b0e10';
    C.fillRect(x0, y0, w, h);
    C.strokeStyle = on ? 'rgba(66,245,120,0.45)' : 'rgba(110,125,135,0.28)';
    C.lineWidth = 0.08;
    C.strokeRect(x0 + 0.06, y0 + 0.06, w - 0.12, h - 0.12);
    const ua = on ? (st.uaKv || st.uaDat || 5.0) : 0;
    C.fillStyle = on ? MAU_NT.tia : '#6c7c74';
    C.textBaseline = 'middle';
    C.textAlign = 'right';
    C.font = `700 ${h * 0.44}px "IBM Plex Mono", ${FONT}`;
    C.fillText(fmtDecNt(ua, 1), x0 + w * 0.72, y0 + h * 0.38);
    C.textAlign = 'left';
    C.font = `600 ${h * 0.26}px ${FONT}`;
    C.fillText('kV', x0 + w * 0.75, y0 + h * 0.41);
    /* dòng phụ: điện trường đặt trước U_E và cực tính */
    const ue = st.ueKv || 0, pol = chuanHoaPolE(st.polE);
    const polStr = ue > 0 ? (pol >= 0 ? ' (+ trên)' : ' (− trên)') : '';
    C.fillStyle = ue > 0 ? (on ? '#fbbf24' : '#b79540') : '#5d6b66';
    C.font = `600 ${h * 0.21}px "IBM Plex Mono", ${FONT}`;
    C.fillText(`U_E ${fmtDecNt(ue, 2)} kV${polStr}`, x0 + w * 0.06, y0 + h * 0.79);
    C.restore();

    /* đèn báo đỏ cao thế */
    const [lx, ly] = ptImg(it, DIEM.hv.led[0], DIEM.hv.led[1]);
    if (Number.isFinite(lx) && Number.isFinite(ly)) {
      C.save();
      C.fillStyle = on ? '#ef4444' : '#4a1515';
      C.beginPath(); C.arc(lx, ly, 0.36, 0, Math.PI * 2); C.fill();
      if (on) {
        const r = 1.45 * (0.94 + 0.06 * Math.sin(T0() * 14));
        const gr = C.createRadialGradient(lx, ly, 0.1, lx, ly, r);
        gr.addColorStop(0, 'rgba(255,95,95,0.72)');
        gr.addColorStop(0.45, 'rgba(239,68,68,0.28)');
        gr.addColorStop(1, 'rgba(239,68,68,0)');
        C.fillStyle = gr;
        C.beginPath(); C.arc(lx, ly, r, 0, Math.PI * 2); C.fill();
      }
      C.restore();
    }
    /* công tắc gạt đỏ bật sáng nhẹ khi đang phát */
    if (on) {
      const [rx0, ry0] = ptImg(it, DIEM.hv.rocker[0], DIEM.hv.rocker[1]);
      const [rx1, ry1] = ptImg(it, DIEM.hv.rocker[2], DIEM.hv.rocker[3]);
      C.save();
      C.fillStyle = 'rgba(255,90,70,0.45)';
      C.fillRect(rx0, ry0, rx1 - rx0, (ry1 - ry0) * 0.52);
      C.restore();
    }
    return true;
  }

  /* 2. Ống phóng điện Thomson (cathode_tube): ảnh thật + vạch mm trên màn + dấu +/− bản tụ + tia âm cực parabol + lưu ảnh */
  function veCathodeTube(B, it, C) {
    drawFlatImg(C, it.img, it.s);
    if (!it.m) return true;
    const st = B.tiaNt[it.id] || chuanHoaTia({});
    const D = DIEM.crt;
    const [xCat, yCat] = ptImg(it, D.cathode[0], D.cathode[1]);
    const [xP0, yTopP] = ptImg(it, D.plateX[0], D.plateTopY);
    const [xP1, yBotP] = ptImg(it, D.plateX[1], D.plateBotY);
    const [xScr, yScr] = ptImg(it, D.screen.cx, D.screen.cy);
    const rxScr = D.screen.rx * it.m.w * it.s;
    const ryScr = D.screen.ry * it.m.h * it.s;
    const yAxis = (yTopP + yBotP) * 0.5;
    /* trong canvas 2D y đi xuống là dương → mm > 0 (lệch lên) thì dy âm */
    const mmToY = -(ryScr * 0.80) / 45;

    /* vạch chia mm trên màn huỳnh quang tròn bên phải */
    C.save();
    C.beginPath(); C.ellipse(xScr, yScr, rxScr * 0.96, ryScr * 0.96, 0, 0, Math.PI * 2); C.clip();
    C.strokeStyle = 'rgba(134,239,172,0.34)';
    C.lineWidth = 0.05;
    C.beginPath(); C.moveTo(xScr - rxScr, yScr); C.lineTo(xScr + rxScr, yScr); C.stroke();
    C.beginPath(); C.moveTo(xScr, yScr - ryScr); C.lineTo(xScr, yScr + ryScr); C.stroke();
    C.font = `600 0.42px "IBM Plex Mono", ${FONT}`;
    C.fillStyle = 'rgba(187,247,208,0.78)';
    C.textBaseline = 'middle';
    C.textAlign = 'left';
    for (let mm = -45; mm <= 45; mm += 15) {
      const yv = yScr + mm * mmToY;
      const major = mm % 15 === 0;
      const tick = mm === 0 ? 0.55 : major ? 0.36 : 0.2;
      C.strokeStyle = mm === 0 ? 'rgba(134,239,172,0.65)' : 'rgba(134,239,172,0.45)';
      C.lineWidth = mm === 0 ? 0.06 : 0.045;
      C.beginPath(); C.moveTo(xScr - tick, yv); C.lineTo(xScr + tick, yv); C.stroke();
      if (mm === 0 || Math.abs(mm) === 15 || Math.abs(mm) === 30) {
        C.fillText(`${mm > 0 ? '+' : mm < 0 ? '−' : ''}${Math.abs(mm)}`, xScr + 0.46, yv);
      }
    }
    C.restore();

    /* dấu + / − trên hai bản tụ khi bật điện trường U_E > 0 */
    if (st.ueKv > 0 && st.polE !== 0) {
      const xMidP = (xP0 + xP1) * 0.5;
      const topPos = st.polE > 0;
      C.save();
      C.textAlign = 'center'; C.textBaseline = 'middle';
      C.font = `700 1.05px ${FONT}`;
      const drawPol = (x, y, pos) => {
        C.fillStyle = 'rgba(15,23,42,0.75)';
        C.beginPath(); C.arc(x, y, 0.56, 0, Math.PI * 2); C.fill();
        C.strokeStyle = pos ? '#ff5a5f' : '#60a5fa';
        C.lineWidth = 0.09; C.stroke();
        C.fillStyle = pos ? '#ff7b7f' : '#93c5fd';
        C.fillText(pos ? '+' : '−', x, y + 0.03);
      };
      drawPol(xMidP, yTopP - 0.72, topPos);
      drawPol(xMidP, yBotP + 0.78, !topPos);
      /* mũi tên điện trường mảnh giữa 2 bản tụ lúc tia đang phát */
      if (st.bat) {
        C.strokeStyle = 'rgba(251,191,36,0.32)';
        C.lineWidth = 0.06;
        C.setLineDash([0.18, 0.16]);
        for (let i = -1; i <= 1; i++) {
          const xe = xMidP + i * 1.1;
          C.beginPath(); C.moveTo(xe, yTopP + 0.18); C.lineTo(xe, yBotP - 0.18); C.stroke();
        }
        C.setLineDash([]);
      }
      C.restore();
    }

    /* quỹ đạo tia âm cực dùng chung quyDaoTia (cùng parabol + toạ độ yMm với 3D) */
    if (st.bat || st.luuVet) {
      const { pts } = quyDaoTia(st.yMm);
      const mapX = (xn) => (xn <= X_P0 ? lerp(xCat, xP0, xn / X_P0) : xn <= X_P1 ? lerp(xP0, xP1, (xn - X_P0) / (X_P1 - X_P0)) : lerp(xP1, xScr, (xn - X_P1) / (1 - X_P1)));
      const ptsAdj = pts.map((p) => [mapX(p.x), lerp(yAxis, yScr, p.x) + p.y * 45 * mmToY]);
      const last = ptsAdj[ptsAdj.length - 1];
      const tracePath = (frac = 1) => {
        const maxI = Math.max(1, Math.round((ptsAdj.length - 1) * clamp(frac, 0.05, 1)));
        C.beginPath();
        C.moveTo(ptsAdj[0][0], ptsAdj[0][1]);
        for (let i = 1; i <= maxI; i++) C.lineTo(ptsAdj[i][0], ptsAdj[i][1]);
      };

      C.save();
      if (st.bat) {
        const prog = clamp(st.k / 0.12, 0.2, 1);
        const pulse = 0.92 + 0.08 * Math.sin(T0() * 26);
        C.lineCap = 'round'; C.lineJoin = 'round';
        /* hào quang ngoài lục sáng */
        C.strokeStyle = rgba(MAU_NT.tia, 0.32 * pulse); C.lineWidth = 0.62;
        tracePath(prog); C.stroke();
        /* tia chính #42f578 */
        C.strokeStyle = rgba(MAU_NT.tia, 0.96); C.lineWidth = 0.24;
        tracePath(prog); C.stroke();
        /* lõi sáng trắng lục */
        C.strokeStyle = '#e8ffef'; C.lineWidth = 0.09;
        tracePath(prog); C.stroke();
        /* chấm phát sáng rực tại yMm trên màn huỳnh quang */
        if (prog >= 0.95 && Number.isFinite(last[0]) && Number.isFinite(last[1])) {
          const rG = 1.25 * pulse;
          const gr = C.createRadialGradient(last[0], last[1], 0.08, last[0], last[1], rG);
          gr.addColorStop(0, '#ffffff');
          gr.addColorStop(0.28, MAU_NT.tia);
          gr.addColorStop(1, 'rgba(66,245,120,0)');
          C.fillStyle = gr;
          C.beginPath(); C.arc(last[0], last[1], rG, 0, Math.PI * 2); C.fill();
        }
      } else if (st.luuVet) {
        /* vệt lưu ảnh sau khi nguồn ngắt: nét đứt mảnh #86efac + chấm lưu sáng tại yMm */
        C.strokeStyle = rgba(MAU_NT.luuVet, 0.78);
        C.lineWidth = 0.13;
        C.setLineDash([0.36, 0.28]);
        tracePath(1); C.stroke();
        C.setLineDash([]);
        C.fillStyle = MAU_NT.luuVet;
        C.beginPath(); C.arc(last[0], last[1], 0.34, 0, Math.PI * 2); C.fill();
        C.strokeStyle = 'rgba(255,255,255,0.85)';
        C.lineWidth = 0.08; C.stroke();
      }
      C.restore();
    }
    return true;
  }

  /* 3. Nam châm chữ U (magnet): ảnh thật lúc nghỉ; khi ôm ngang thân ống xoay phối cảnh lộ cực N đỏ / S xanh phía trước + thẻ chiều B */
  function veMagnet(B, it, C) {
    const om = clamp(it.omNt || 0, 0, 1);
    const mode = chuanHoaNamCham(it.tuTheNt || (B.namChamNt[it.id] && B.namChamNt[it.id].tuThe));
    if (om < 0.15) {
      drawFlatImg(C, it.img, it.s);
      return true;
    }
    /* tư thế ôm ngang giữa thân ống phóng điện: nhánh cực phía trước (N đỏ hoặc S xanh) rõ màu, thân mở nhẹ để không che kín chùm tia lục */
    const nTruoc = mode !== 'co_S';
    const colFront = nTruoc ? MAU_NT.cucN : MAU_NT.cucS;
    const colBack = nTruoc ? MAU_NT.cucS : MAU_NT.cucN;
    const w = it.w * 0.42, h = it.h * 0.96, yTop = -h;
    C.save();
    /* nhánh phía sau ống (vẽ lệch nhẹ sang phải trên tạo chiều sâu 3D) */
    C.fillStyle = colBack;
    C.globalAlpha = 0.72 * om;
    C.beginPath(); C.roundRect(-w * 0.18, yTop + 0.5, w * 0.82, h * 0.82, 0.45); C.fill();
    /* vòm nối trên đỉnh ống */
    C.globalAlpha = 0.95;
    const gr = C.createLinearGradient(-w * 0.65, yTop, w * 0.65, yTop);
    gr.addColorStop(0, colFront);
    gr.addColorStop(0.55, colFront);
    gr.addColorStop(0.56, colBack);
    gr.addColorStop(1, colBack);
    C.fillStyle = gr;
    C.beginPath(); C.roundRect(-w * 0.68, yTop, w * 1.36, h * 0.25, 0.85); C.fill();
    C.strokeStyle = 'rgba(15,23,42,0.45)'; C.lineWidth = 0.08; C.stroke();
    /* nhánh cực phía trước (mở khoảng bán trong giữa ống để tia âm cực vẫn thấy xuyên qua) */
    C.fillStyle = colFront;
    C.globalAlpha = 0.86;
    C.beginPath(); C.roundRect(-w * 0.68, yTop + h * 0.16, w * 0.86, h * 0.68, 0.35); C.fill();
    C.strokeStyle = 'rgba(15,23,42,0.45)'; C.lineWidth = 0.08; C.stroke();
    /* mũi thép sáng dưới đáy */
    C.globalAlpha = 1;
    C.fillStyle = '#a8aeb4';
    C.fillRect(-w * 0.66, -h * 0.16, w * 0.82, h * 0.14);
    /* chữ N / S sắc nét */
    C.fillStyle = '#ffffff';
    C.font = `700 1.45px Georgia, serif`;
    C.textAlign = 'center'; C.textBaseline = 'middle';
    C.fillText(nTruoc ? 'N' : 'S', -w * 0.25, -h * 0.36);
    /* nhãn chiều từ trường B ⊗ / B ⊙ trên đỉnh vòm */
    if (om > 0.7 && mode !== 'khong') {
      const txt = nTruoc ? 'B ⊗ (N trước)' : 'B ⊙ (S trước)';
      C.font = `700 0.78px ${FONT}`;
      const tw = C.measureText(txt).width + 1.1, th = 1.45, by = yTop - 1.75;
      C.fillStyle = 'rgba(15,23,42,0.90)';
      C.beginPath(); C.roundRect(-tw / 2, by, tw, th, 0.35); C.fill();
      C.strokeStyle = '#fbbf24'; C.lineWidth = 0.09; C.stroke();
      C.fillStyle = '#fde68a';
      C.fillText(txt, 0, by + th * 0.52);
    }
    C.restore();
    return true;
  }

  /* 4. Nguồn phát hạt α trong hộp chì (alpha_src): ảnh thật + ô LCD MeV + cửa trập chì trượt lên khi mở */
  function veAlphaSrc(B, it, C) {
    drawFlatImg(C, it.img, it.s);
    if (!it.m) return true;
    const ss = B.srcNt[it.id] || { on: !!it.on, eMeV: it.eMeVNt || 5.0 };
    const shK = clamp(it.shutterNt != null ? it.shutterNt : (ss.on ? 1 : 0), 0, 1);
    const on = shK > 0.35 || !!ss.on;

    /* ô LCD năng lượng E_α (MeV) góc trên trái mặt hộp chì (vùng B12 matSo) */
    const [x0, y0] = ptImg(it, DIEM.src.lcd[0], DIEM.src.lcd[1]);
    const [x1, y1] = ptImg(it, DIEM.src.lcd[2], DIEM.src.lcd[3]);
    const w = x1 - x0, h = y1 - y0;
    C.save();
    C.fillStyle = on ? '#1b1608' : '#101316';
    C.beginPath(); C.roundRect(x0, y0, w, h, 0.2); C.fill();
    C.strokeStyle = on ? MAU_NT.alpha : 'rgba(148,163,184,0.45)';
    C.lineWidth = 0.1; C.stroke();
    C.fillStyle = on ? '#fde047' : '#d6dde5';
    C.font = `700 ${h * 0.52}px "IBM Plex Mono", ${FONT}`;
    C.textAlign = 'center'; C.textBaseline = 'middle';
    C.fillText(`${fmtDecNt(ss.eMeV || 5.0, 1)} MeV`, (x0 + x1) / 2, (y0 + y1) / 2 + 0.05);
    C.restore();

    /* cửa trập trượt lên để lộ miệng ống chuẩn trực + tia α vàng khi mở */
    if (shK > 0.02) {
      const [sx0, sy0] = ptImg(it, DIEM.src.shutter[0], DIEM.src.shutter[1]);
      const [sx1, sy1] = ptImg(it, DIEM.src.shutter[2], DIEM.src.shutter[3]);
      const [nx, ny] = ptImg(it, DIEM.src.nozzle[0], DIEM.src.nozzle[1]);
      const lift = shK * 2.5;
      C.save();
      /* miệng khe chuẩn trực lộ ra phía sau cửa trập */
      C.fillStyle = '#181a1f';
      C.beginPath(); C.ellipse(nx - 0.55, ny, 0.55, 0.82, 0, 0, Math.PI * 2); C.fill();
      C.strokeStyle = '#9ca3af'; C.lineWidth = 0.12; C.stroke();
      /* tấm cửa trập chì trượt lên trên */
      C.fillStyle = '#4c5056';
      C.strokeStyle = '#25272b'; C.lineWidth = 0.09;
      C.beginPath(); C.roundRect(sx0 + 0.3, sy0 - lift, (sx1 - sx0) * 0.78, (sy1 - sy0) * 0.85, 0.2); C.fill(); C.stroke();
      /* tia sáng vàng ngay miệng khe khi cửa trập mở (chỉ vẽ khi không có fluor_screen cùng bàn; có fluor_screen thì drawFront vẽ 1 tia duy nhất liền mạch) */
      const hasScr = its(B).some((q) => q.kind === 'fluor_screen' && q.visible);
      if (shK > 0.35 && !hasScr) {
        const g = C.createLinearGradient(nx - 0.6, ny, nx + 2.2, ny);
        g.addColorStop(0, '#fef08a');
        g.addColorStop(0.5, MAU_NT.alpha);
        g.addColorStop(1, 'rgba(251,191,36,0)');
        C.strokeStyle = g;
        C.lineWidth = 0.45; C.lineCap = 'round';
        C.beginPath(); C.moveTo(nx - 0.5, ny); C.lineTo(nx + 2.2, ny); C.stroke();
      }
      C.restore();
    }
    return true;
  }

  /* 5. Lá vàng cực mỏng trên khung giữ (gold_foil): ảnh thật + phân biệt 0 / 0,4 / 0,8 µm hoặc đồng nhất nhãn X/Y/Z */
  function veGoldFoil(B, it, C) {
    drawFlatImg(C, it.img, it.s);
    if (!it.m) return true;
    const st = B.laVangNt[it.id] || { dUm: 0.4, nhan: null, ngoai: false };
    const [wx0, wy0] = ptImg(it, DIEM.foil.win[0], DIEM.foil.win[1]);
    const [wx1, wy1] = ptImg(it, DIEM.foil.win[2], DIEM.foil.win[3]);
    const ww = wx1 - wx0, wh = wy1 - wy0;

    C.save();
    if (st.nhan) {
      /* lá ẩn bước 4: bề mặt vàng đồng nhất trung tính + nhãn chữ X / Y / Z trên đỉnh khung */
      C.fillStyle = 'rgba(234,179,8,0.55)';
      C.fillRect(wx0, wy0, ww, wh);
      const [bx0, by0] = ptImg(it, DIEM.foil.topBar[0], DIEM.foil.topBar[1]);
      const [bx1, by1] = ptImg(it, DIEM.foil.topBar[2], DIEM.foil.topBar[3]);
      C.fillStyle = '#f8fafc';
      C.strokeStyle = '#334155'; C.lineWidth = 0.09;
      C.beginPath(); C.roundRect(bx0, by0, bx1 - bx0, by1 - by0, 0.18); C.fill(); C.stroke();
      C.fillStyle = '#0f172a';
      C.font = `700 ${(by1 - by0) * 0.78}px ${FONT}`;
      C.textAlign = 'center'; C.textBaseline = 'middle';
      C.fillText(st.nhan, (bx0 + bx1) / 2, (by0 + by1) / 2 + 0.04);
    } else if (st.ngoai || st.dUm <= 0) {
      /* 0 µm (nhấc bỏ ngoài khe chờ): khung chờ trống nhẹ */
      C.fillStyle = 'rgba(180,192,200,0.45)';
      C.fillRect(wx0, wy0, ww, wh);
    } else if (st.dUm >= 0.7) {
      /* 0,8 µm: đậm và dày hơn thấy rõ */
      C.fillStyle = 'rgba(176,112,8,0.46)';
      C.fillRect(wx0, wy0, ww, wh);
      C.strokeStyle = 'rgba(120,72,6,0.55)'; C.lineWidth = 0.08;
      C.strokeRect(wx0, wy0, ww, wh);
    } else {
      /* 0,4 µm: ánh vàng mỏng bán trong sáng nhẹ */
      C.fillStyle = 'rgba(255,244,175,0.16)';
      C.fillRect(wx0, wy0, ww, wh);
    }
    C.restore();
    return true;
  }

  /* 6. Màn huỳnh quang tròn phủ ZnS (fluor_screen): ảnh thật + vạch góc + chấm chớp sáng ZnS + bộ đếm 3 kênh LCD */
  function veFluorScreen(B, it, C) {
    drawFlatImg(C, it.img, it.s);
    if (!it.m) return true;
    const st = B.alphaNt[it.id] || chuanHoaAlpha({});
    const hien = st.bat || st.luuVet;
    const dist = phanBoAlpha(st);

    /* vạch chia góc mặt trong phía sau (0°, +90°, +170°) */
    C.save();
    C.strokeStyle = 'rgba(210,235,220,0.42)';
    C.fillStyle = 'rgba(220,242,228,0.72)';
    C.font = `600 0.56px "IBM Plex Mono", ${FONT}`;
    C.textAlign = 'center'; C.textBaseline = 'top';
    for (let deg = 0; deg <= 170; deg += 15) {
      const pTop = ptManZnS(it, deg, 0.36);
      const pLow = ptManZnS(it, deg, deg % 90 === 0 ? 0.16 : 0.25);
      C.lineWidth = deg % 90 === 0 ? 0.07 : 0.04;
      C.beginPath(); C.moveTo(pTop.x, pTop.y); C.lineTo(pLow.x, pLow.y); C.stroke();
      if (deg === 0 || deg === 90 || deg === 165) {
        const lbl = deg === 165 ? '170°' : `${deg}°`;
        C.fillText(lbl, pLow.x, pLow.y + 0.15);
      }
    }
    C.restore();

    /* chấm chớp sáng huỳnh quang #a3e635 trên mặt trong xanh ZnS (chỉ vẽ phần mặt trong nhìn thấy, không đâm xuyên vỏ thép bạc phía trước như 3D) */
    if (hien) {
      C.save();
      dist.dots.forEach((d) => {
        if (d.appearK > st.k + 0.001) return;
        const p = ptManZnS(it, d.deg, d.hNorm);
        if (!p.back) return;
        const fresh = st.bat && (st.k - d.appearK) < 0.14;
        const rad = 0.20 * d.r * (fresh ? 1.55 : d.vung === 'bat' ? 1.25 : 0.95);
        const alpha = fresh ? 0.98 : st.bat ? 0.85 : 0.72;
        if (!Number.isFinite(p.x) || !Number.isFinite(p.y) || !(rad > 0.02)) return;
        const col = fresh ? '#ecfccb' : d.vung === 'bat' ? '#bef264' : MAU_NT.znsChop;
        const gr = C.createRadialGradient(p.x, p.y, 0.02, p.x, p.y, rad * 2.1);
        gr.addColorStop(0, rgba(col, alpha));
        gr.addColorStop(0.45, rgba(MAU_NT.znsChop, alpha * 0.55));
        gr.addColorStop(1, 'rgba(163,230,53,0)');
        C.fillStyle = gr;
        C.beginPath(); C.arc(p.x, p.y, rad * 2.1, 0, Math.PI * 2); C.fill();
        C.fillStyle = rgba(col, alpha);
        C.beginPath(); C.arc(p.x, p.y, rad * 0.72, 0, Math.PI * 2); C.fill();
      });
      C.restore();
    }

    /* hộp bộ đếm 3 kênh phía trước đế (vùng B12 matSo) */
    const [x0, y0] = ptImg(it, DIEM.screen.lcd[0], DIEM.screen.lcd[1]);
    const [x1, y1] = ptImg(it, DIEM.screen.lcd[2], DIEM.screen.lcd[3]);
    const w = x1 - x0, h = y1 - y0, cw = w / 3;
    const cols = [
      ['<10°', hien ? fmtIntNt(dist.curThang) : '0', '#86efac'],
      ['10–90°', hien ? fmtIntNt(dist.curLech) : '0', '#fde047'],
      ['>90°', hien ? fmtIntNt(dist.curBat) : '0', '#fb923c'],
    ];
    C.save();
    C.fillStyle = '#09110d';
    C.fillRect(x0, y0, w, h);
    C.strokeStyle = 'rgba(134,239,172,0.35)';
    C.lineWidth = 0.06;
    C.strokeRect(x0 + 0.03, y0 + 0.03, w - 0.06, h - 0.06);
    C.textAlign = 'center';
    cols.forEach(([lb, val, col], i) => {
      const cx = x0 + cw * (i + 0.5);
      if (i > 0) {
        C.strokeStyle = 'rgba(148,163,184,0.28)'; C.lineWidth = 0.04;
        C.beginPath(); C.moveTo(x0 + cw * i, y0 + h * 0.12); C.lineTo(x0 + cw * i, y1 - h * 0.12); C.stroke();
      }
      C.fillStyle = '#94a3b8';
      C.font = `600 ${h * 0.25}px ${FONT}`;
      C.textBaseline = 'top';
      C.fillText(lb, cx, y0 + h * 0.08);
      C.fillStyle = col;
      C.font = `700 ${h * 0.36}px "IBM Plex Mono", ${FONT}`;
      C.textBaseline = 'bottom';
      C.fillText(val, cx, y1 - h * 0.08);
    });
    C.restore();
    return true;
  }

  /* ---------- VẼ PHỤ GIỮA CÁC MÓN: cáp cao thế phía sau (drawBack) & chùm tia α nổi trên mặt màn (drawFront) ---------- */
  function drawBack(B) {
    const hv = its(B).find((q) => q.kind === 'hv_supply' && q.visible && q.m);
    const crt = its(B).find((q) => q.kind === 'cathode_tube' && q.visible && q.m);
    if (!hv || !crt) return;
    const C = c();
    const [ax, ay] = ptImg(hv, DIEM.hv.cableOut[0], DIEM.hv.cableOut[1]);
    const [bx, by] = ptImg(crt, DIEM.crt.leftPin[0], DIEM.crt.leftPin[1]);
    const x0 = hv.pos.x + ax, y0 = hv.pos.y + ay;
    const x1 = crt.pos.x + bx, y1 = crt.pos.y + by;
    const midX = (x0 + x1) * 0.5, sagY = Math.max(hv.pos.y, crt.pos.y) - 1.2;
    C.save();
    [[-0.35, '#1e2024'], [0.35, '#b82424']].forEach(([dy, col]) => {
      C.strokeStyle = col; C.lineWidth = 0.28; C.lineCap = 'round';
      C.beginPath();
      C.moveTo(x0, y0 + dy);
      C.bezierCurveTo(x0 + 2.5, sagY + dy, midX - 1, sagY + dy, x1, y1 + dy);
      C.stroke();
      C.strokeStyle = 'rgba(255,255,255,0.22)'; C.lineWidth = 0.08; C.stroke();
    });
    C.restore();
  }

  function drawFront(B) {
    const scr = its(B).find((q) => q.kind === 'fluor_screen' && q.visible && q.m);
    if (!scr) return;
    const st = B.alphaNt[scr.id];
    if (!st || !st.bat) return;
    const src = its(B).find((q) => q.kind === 'alpha_src' && q.visible && q.m);
    const C = c();
    const [hx, hy] = ptImg(scr, DIEM.screen.hole[0], DIEM.screen.hole[1]);
    /* tâm cửa sổ lá vàng (cao hơn mặt lỗ tâm ~3,1 cm), vẽ MỘT chùm tia α duy nhất nối liền từ đúng miệng ống chuẩn trực nguồn α qua khe mở tới tâm lá vàng */
    const cx = scr.pos.x + hx, cy = scr.pos.y + hy - 3.1;
    const startPt = src
      ? (() => { const [nx, ny] = ptImg(src, DIEM.src.nozzle[0], DIEM.src.nozzle[1]); return { x: src.pos.x + nx - 0.45, y: src.pos.y + ny }; })()
      : { x: scr.pos.x - scr.L - 3.2, y: cy };
    const dist = phanBoAlpha(st);
    const pulse = 0.88 + 0.12 * Math.sin(T0() * 28);

    C.save();
    C.lineCap = 'round';
    /* chùm tia α chính nằm ngang đi qua khe mở bên trái thẳng vào tâm lá vàng */
    C.strokeStyle = rgba(MAU_NT.alpha, 0.35 * pulse); C.lineWidth = 0.62;
    C.beginPath(); C.moveTo(startPt.x, startPt.y); C.lineTo(cx, cy); C.stroke();
    C.strokeStyle = rgba(MAU_NT.alpha, 0.96); C.lineWidth = 0.22;
    C.beginPath(); C.moveTo(startPt.x, startPt.y); C.lineTo(cx, cy); C.stroke();
    C.strokeStyle = '#fef9c3'; C.lineWidth = 0.08;
    C.beginPath(); C.moveTo(startPt.x, startPt.y); C.lineTo(cx, cy); C.stroke();

    /* các tia tán xạ toả từ tâm lá vàng ra mặt trong xanh ZnS (chỉ vẽ phần mặt trong nhìn thấy, không xuyên vỏ thép bạc trước) */
    dist.dots.forEach((d, idx) => {
      if (d.appearK > st.k + 0.001) return;
      if (d.vung !== 'thang' && d.vung !== 'bat' && idx % 2 !== 0) return;
      const p = ptManZnS(scr, d.deg, d.hNorm);
      if (!p.back) return;
      const tx = scr.pos.x + p.x, ty = scr.pos.y + p.y;
      C.strokeStyle = d.vung === 'bat'
        ? rgba('#fde047', 0.82 * pulse)
        : d.vung === 'thang'
          ? rgba(MAU_NT.alpha, 0.52 * pulse)
          : rgba(MAU_NT.alpha, 0.38 * pulse);
      C.lineWidth = d.vung === 'bat' ? 0.14 : 0.095;
      C.beginPath(); C.moveTo(cx, cy); C.lineTo(tx, ty); C.stroke();
    });
    C.restore();
  }

  /* ---------- ĐỘNG TÁC HỌ NGUYÊN TỬ (khớp 100% thời lượng & trạng thái với ho_nguyen_tu_3d.js) ---------- */
  const verbs = {
    /* MOVE nam châm chữ U: nhấc từ lớp trước → ôm giữa thân crt; xoay 180° đổi N ↔ S; rút về chỗ nghỉ (1,5 s) */
    move(B, s, o) {
      const mag = B.items[s.item];
      if (!mag || mag.kind !== 'magnet') return null;
      const crtId = timCrt(B, s), crt = crtId && B.items[crtId];
      const cur = (B.namChamNt[mag.id] && B.namChamNt[mag.id].tuThe) || 'khong';
      const target = o && o.v !== undefined ? chuanHoaNamCham(o.v) : (cur === 'khong' ? 'co_N' : 'khong');
      setFocus(B, [mag.id, ...(crt ? [crt.id] : [])]);
      const dst = tuTheNamCham(B, mag, crt, target);
      const ryDst = target === 'co_N' ? Math.PI / 2 : target === 'co_S' ? -Math.PI / 2 : 0;
      if (target === cur) return [{ dur: 0.12, start() { mag.tuTheNt = target; mag.omNt = dst.om; mag.ryNt = ryDst; } }];

      const x0 = mag.pos.x, y0 = mag.pos.y, om0 = mag.omNt || 0, ry0 = mag.ryNt || 0;
      /* đổi cực N ↔ S khi đang ôm ống: nhấc cao thoát thân ống, xoay 180°, hạ lại ôm ống */
      if (cur !== 'khong' && target !== 'khong') {
        const yUp = y0 - 7.2;
        return [
          { dur: 0.42, fn: (k) => { mag.pos.y = lerp(y0, yUp, k); } },
          { dur: 0.65, fn: (k) => { mag.ryNt = lerp(ry0, ryDst, k); if (k >= 0.5) mag.tuTheNt = target; } },
          { dur: 0.43, start() { mag.tuTheNt = target; }, fn: (k) => { mag.pos.y = lerp(yUp, dst.y, k); } },
          { dur: 0.02, start() { mag.pos.x = dst.x; mag.pos.y = dst.y; mag.omNt = 1; mag.ryNt = ryDst; mag.tuTheNt = target; B.namChamNt[mag.id] = { tuThe: target, vao: crtId }; } },
        ];
      }
      /* đưa từ lớp trước vào ôm ống hoặc rút về chỗ nghỉ */
      const yUp = Math.min(y0, dst.y) - 6.5;
      return [
        { dur: 0.45, fn: (k) => { mag.pos.y = lerp(y0, yUp, k); } },
        { dur: 0.65, fn: (k) => { mag.pos.x = lerp(x0, dst.x, k); mag.pos.y = yUp - Math.sin(Math.PI * k) * 1.5; mag.omNt = lerp(om0, dst.om, k); mag.ryNt = lerp(ry0, ryDst, k); if (k >= 0.5) mag.tuTheNt = target; } },
        { dur: 0.40, start() { mag.tuTheNt = target; }, fn: (k) => { mag.pos.x = dst.x; mag.pos.y = lerp(yUp, dst.y, k); } },
        { dur: 0.02, start() { mag.pos.x = dst.x; mag.pos.y = dst.y; mag.omNt = dst.om; mag.ryNt = ryDst; mag.tuTheNt = target; B.namChamNt[mag.id] = { tuThe: target, vao: target === 'khong' ? null : crtId }; } },
      ];
    },

    /* LIFT khung lá vàng: nhấc khỏi khe tâm màn, đổi lá (0 / 0,4 / 0,8 µm hoặc Lá X/Y/Z), hạ vào khe tâm (1,5 s) */
    lift(B, s, o) {
      const foil = B.items[s.item];
      if (!foil || foil.kind !== 'gold_foil') return null;
      const scrId = timMan(B, s, foil), scr = scrId && B.items[scrId];
      if (!scr) return null;
      setFocus(B, [foil.id, scr.id]);

      const cur = B.laVangNt[foil.id] || { dUm: 0.4, nhan: null, ngoai: false };
      let next;
      if (o && typeof o.v === 'string') {
        next = { dUm: cur.dUm, nhan: o.v, ngoai: false };
      } else if (o && typeof o.v === 'number') {
        next = { dUm: o.v, nhan: null, ngoai: o.v <= 0 };
      } else {
        next = { dUm: cur.ngoai ? (cur.dUm || 0.4) : 0, nhan: null, ngoai: !cur.ngoai };
      }
      const x0 = foil.pos.x, y0 = foil.pos.y;
      const dst = viTriFoil(foil, scr, next.ngoai);
      const yLift = scr.home.y - scr.h - 3.5;

      return [
        { dur: 0.52, fn: (k) => { foil.pos.x = x0; foil.pos.y = lerp(y0, yLift, k); } },
        {
          dur: 0.38,
          start() {
            B.laVangNt[foil.id] = next;
            foil.ngoai = next.ngoai;
          },
          fn: (k) => { foil.pos.x = lerp(x0, dst.x, k); foil.pos.y = yLift; },
        },
        { dur: 0.58, fn: (k) => { foil.pos.x = dst.x; foil.pos.y = lerp(yLift, dst.y, k); } },
        { dur: 0.02, start() { foil.home.x = dst.x; foil.home.y = dst.y; foil.elev = -dst.y; foil.pos.x = dst.x; foil.pos.y = dst.y; } },
      ];
    },

    /* PRESS chọn mức trên nguồn cao thế hv_supply hoặc nguồn α alpha_src */
    press(B, s, o) {
      const it = B.items[s.item];
      if (!it || (it.kind !== 'hv_supply' && it.kind !== 'alpha_src')) return null;
      const y0 = it.home.y;
      setFocus(B, [it.id]);
      return [
        { dur: 0.22, fn: (k) => { it.pos.y = y0 + 0.25 * Math.sin(Math.PI * k); } },
        {
          dur: 0.02,
          start() {
            it.pos.y = y0;
            if (it.kind === 'alpha_src' && o && typeof o.v === 'number') B.doc(it.id, o.v, 'MeV');
            if (it.kind === 'hv_supply' && o && typeof o.v === 'number' && s.var === 'ua') {
              const hs = B.hvNt[it.id] || (B.hvNt[it.id] = { on: false, uaKv: 0, uaDat: 5.0, ueKv: 0, polE: 0 });
              hs.uaDat = o.v;
            }
          },
        },
      ];
    },

    /* SWITCH có dur (3,0 s cho hv_supply, 4,0 s cho alpha_src): bật phát tia / mở cửa trập rồi tự ngắt an toàn + lưu ảnh */
    switch(B, s, o) {
      const it = B.items[s.item];
      if (!it || (it.kind !== 'hv_supply' && it.kind !== 'alpha_src')) return null;
      const y0 = it.home.y;
      const intoIds = Array.isArray(s.into) ? s.into : s.into ? [s.into] : [];
      const dur = Number(s.dur) || 0;

      if (!(dur > 0)) {
        const on = s.on != null ? !!s.on : !it.on;
        setFocus(B, [it.id, ...intoIds]);
        if (it.kind === 'alpha_src') {
          const from = it.shutterNt || 0, to = on ? 1 : 0;
          return [
            { dur: 0.32, fn: (k) => { it.shutterNt = lerp(from, to, k); } },
            { dur: 0.02, start() { B.switch(it.id, on); } },
          ];
        }
        return [
          { dur: 0.25, fn: (k) => { it.pos.y = y0 + 0.2 * Math.sin(Math.PI * k); } },
          { dur: 0.02, start() { it.pos.y = y0; B.switch(it.id, on); } },
        ];
      }

      const crtId = it.kind === 'hv_supply' ? timCrt(B, s) : null;
      const scrId = it.kind === 'alpha_src' ? timMan(B, s) : null;
      const magId = it.kind === 'hv_supply' ? (its(B).find((q) => q.kind === 'magnet' && B.namChamNt[q.id] && B.namChamNt[q.id].tuThe !== 'khong') || {}).id : null;
      if (crtId) {
        /* cận cảnh vào vùng hiện tượng ống phóng điện (catốt → 2 bản tụ → màn vạch mm) để phóng to vạch mm & đạt B8 trên mọi cỡ khung */
        const crt = B.items[crtId];
        const rectCrt = () => {
          const w = crt.L + crt.R, xL = crt.pos.x - crt.L + w * 0.14, xR = crt.pos.x + crt.R + 0.4;
          const yTop = crt.pos.y - crt.h - (magId ? 4.2 : 1.6), yBot = crt.pos.y + 0.6;
          return { x0: xL, x1: xR, y0: yTop, y1: yBot };
        };
        setFocus(B, [crtId, ...(magId ? [magId] : [])], [], rectCrt);
      } else {
        const scr = scrId && B.items[scrId];
        const foil = its(B).find((q) => q.kind === 'gold_foil' && q.visible && !q.ngoai);
        const fIds = [...new Set([it.id, ...intoIds, ...(scrId ? [scrId] : []), ...(foil ? [foil.id] : [])])];
        const fPts = foil && scr ? [{ x: scr.pos.x, y: foil.pos.y - foil.h - 2.8 }] : [];
        setFocus(B, fIds, fPts);
      }

      const openSeq = it.kind === 'alpha_src'
        ? [{ dur: 0.28, start() { const ss = B.srcNt[it.id] || (B.srcNt[it.id] = { on: true, eMeV: it.eMeVNt || 5.0 }); ss.on = true; it.on = true; }, fn: (k) => { it.shutterNt = k; } }]
        : [{ dur: 0.22, fn: (k) => { it.pos.y = y0 + 0.2 * Math.sin(Math.PI * k); } }, { dur: 0.02, start() { it.pos.y = y0; B.switch(it.id, true); } }];

      const closeSeq = it.kind === 'alpha_src'
        ? [{ dur: 0.28, fn: (k) => { it.shutterNt = 1 - k; } }, { dur: 0.02, start() { B.switch(it.id, false); if (scrId && B.alphaNt[scrId] && B.alphaNt[scrId].bat) B.alpha(scrId, { ...B.alphaNt[scrId], bat: false, luuVet: true, k: 1 }); } }]
        : [{ dur: 0.22, fn: (k) => { it.pos.y = y0 + 0.2 * Math.sin(Math.PI * k); } }, { dur: 0.02, start() { it.pos.y = y0; B.switch(it.id, false); if (crtId && B.tiaNt[crtId] && B.tiaNt[crtId].bat) B.tia(crtId, { ...B.tiaNt[crtId], bat: false, luuVet: true, k: 1 }); } }];

      let tiaCfg = null, alphaCfg = null;
      const readCfg = (v) => (typeof v === 'function' ? v(B, o) : v && typeof v === 'object' ? v : null);

      return [
        ...openSeq,
        {
          dur, ease: lin,
          start() {
            if (s.onStart) s.onStart(B, o);
            tiaCfg = readCfg(s.tia);
            alphaCfg = readCfg(s.alpha);
            if (crtId && tiaCfg) B.tia(crtId, { ...tiaCfg, bat: true, luuVet: true, k: 0 });
            if (scrId && alphaCfg) B.alpha(scrId, { ...alphaCfg, bat: true, luuVet: true, k: 0 });
          },
          fn(k) {
            if (s.during) s.during(B, o, k);
            else if (crtId && (tiaCfg || (B.tiaNt[crtId] && B.tiaNt[crtId].bat))) B.tia(crtId, { ...(tiaCfg || B.tiaNt[crtId]), bat: true, luuVet: true, k });
            else if (scrId && (alphaCfg || (B.alphaNt[scrId] && B.alphaNt[scrId].bat))) B.alpha(scrId, { ...(alphaCfg || B.alphaNt[scrId]), bat: true, luuVet: true, k });
          },
        },
        ...closeSeq,
      ];
    },
  };

  /* MẶT SỐ của 3 đồ đọc số họ nguyên tử cho B12 (trả [x0, y0, x1, y1] cm so với chân món) */
  function matSo(it) {
    if (!it || !it.m) return null;
    const D = it.kind === 'hv_supply' ? DIEM.hv.lcd
      : it.kind === 'alpha_src' ? DIEM.src.lcd
      : it.kind === 'fluor_screen' ? DIEM.screen.lcd : null;
    if (!D) return null;
    const [x0, y0] = ptImg(it, D[0], D[1]);
    const [x1, y1] = ptImg(it, D[2], D[3]);
    return [x0, y0, x1, y1];
  }

  const chan = (B, s) => chanHoNt(B, s);

  return { build, dat, reset, draw, drawBack, drawFront, verbs, chan, matSo };
}
