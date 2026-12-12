// HỌ NGUYÊN TỬ Ở BỘ MÁY 3D (BM_05, CHEM10-07 Thomson + Rutherford): khối 3D thật, không dán ảnh chụp, cùng nền + đèn bàn B, màu thân khớp ảnh 2D LAB-029 (KD1).
// 6 món: hv_supply, cathode_tube, magnet, alpha_src, gold_foil, fluor_screen.
// API bàn: B.tia(id, { bat, luuVet, yMm, ueKv, polE, namCham }), B.alpha(id, { bat, luuVet, dUm, eMeV, nThang, nLech, nBat, k }), B.laVang(id, { dUm, nhan, ngoai }).
// Động tác: move (nam châm ôm thân ống, xoay 180° đổi N/S, rút về), lift (nhấc/hạ khung lá vàng trong khe tâm màn, 0 µm nhấc bỏ), press (chọn mức nguồn), switch có dur (tự ngắt an toàn).
// Đơn vị bàn 3D: 1 = 10 cm, y đi lên. Luật chung 2D/3D: kit/ho_nguyen_tu_chung.js.
import * as THREE from 'three';
import { FONT, solidMat, glassShell, glassMat, steelMat, contactShadow } from './materials.js';
import {
  CO_NT, MAU_NT, clamp, lerp, fmtIntNt, fmtDecNt, chuanHoaPolE, chuanHoaNamCham,
  hoNtMoi, timCrt, timMan, chanHoNt, quyDaoTia, phanBoAlpha, chuanHoaTia, chuanHoaAlpha,
} from './ho_nguyen_tu_chung.js';

const V2 = (x, y) => new THREE.Vector2(x, y);
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const lathe = (pts, seg = 40) => new THREE.LatheGeometry(pts.map(([x, y]) => V2(x, y)), seg);
const cyl = (r1, r2, h, seg = 24) => new THREE.CylinderGeometry(r1, r2, h, seg);
const box = (a, b, c, m) => new THREE.Mesh(new THREE.BoxGeometry(a, b, c), m);
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
const bong = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
const lin = (k) => k;

/* mặt in canvas (số LCD, vạch chia, ký hiệu N/S, biểu tượng phóng xạ): chỉ là lớp in trên khối, không phải ảnh chụp */
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.userData = {
    c,
    draw: (...a) => {
      const x = c.getContext('2d');
      x.clearRect(0, 0, w, h);
      draw(x, w, h, ...a);
      t.needsUpdate = true;
    },
  };
  t.userData.draw();
  return t;
}

/* quầng sáng mềm tròn (đèn báo, đốm sáng huỳnh quang): luôn gắn noFit để không kéo hộp đo thân món */
let _glowTex = null;
function glowTex() {
  if (_glowTex) return _glowTex;
  _glowTex = canvasTex(64, 64, (c, w) => {
    const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(255,255,255,0.65)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, w);
  });
  return _glowTex;
}

/* ==========================================================================
   1. NGUỒN ĐIỆN CAO THẾ DC (hv_supply) · 20 × 15 × 14 cm · khớp hv_supply.webp
   ========================================================================== */
export function makeHvSupply({ maxUaKv = 10, maxUeKv = 1.0, donVi = 'kV' } = {}) {
  const g = new THREE.Group();
  const W = 2.0, H = 1.44, D = 1.38, y0 = 0.06, zF = D / 2;
  /* màu vỏ xám thép lạnh khớp ảnh hv_supply.webp dưới đèn bàn B (cân bằng giữa 1440 và 850) */
  const matVo = solidMat(0x3e434a, 0.64, { metalness: 0.16 });
  const matMat = solidMat(0x4c5158, 0.62, { metalness: 0.12 });
  const matDen = solidMat(0x1b1d20, 0.62);
  const matDo = solidMat(0xc42126, 0.42);
  const matThep = steelMat();

  const body = at(box(W, H, D, matVo), 0, y0 + H / 2, 0);
  const panel = at(box(W - 0.12, H - 0.12, 0.03, matMat), 0, y0 + H / 2, zF + 0.004);
  const feet = [-1, 1].map((s) => at(new THREE.Mesh(cyl(0.11, 0.12, y0, 20), matDen), s * (W / 2 - 0.22), y0 / 2, 0));
  [body, panel, ...feet].forEach(bong);
  g.add(contactShadow(1.25, 0.45), body, panel, ...feet);

  /* khe tản nhiệt trên nóc + 4 ốc vít 4 góc mặt trước */
  const matKhe = solidMat(0x28323c, 0.85);
  [-0.48, 0.48].forEach((gx) => {
    for (let r = 0; r < 4; r++) {
      for (let k = -1; k <= 1; k++) {
        g.add(at(box(0.17, 0.01, 0.07, matKhe), gx + k * 0.22, y0 + H + 0.004, -0.34 + r * 0.18));
      }
    }
  });
  [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sy]) => {
    const oc = at(new THREE.Mesh(cyl(0.038, 0.038, 0.016, 14), matThep), sx * (W / 2 - 0.14), y0 + H / 2 + sy * (H / 2 - 0.14), zF + 0.022);
    oc.rotation.x = Math.PI / 2;
    g.add(oc);
  });

  /* màn hình LCD bên trái trên (vùng B12 matSo) */
  const lcdBezel = at(box(0.84, 0.42, 0.04, matDen), -0.38, y0 + 0.99, zF + 0.022);
  const lcdTex = canvasTex(320, 152, (c, w, h, st = {}) => {
    const on = !!st.on;
    c.fillStyle = on ? '#0c1d15' : '#0b0e10';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = on ? 'rgba(66,245,120,0.35)' : 'rgba(100,115,125,0.22)';
    c.lineWidth = 3;
    c.strokeRect(4, 4, w - 8, h - 8);
    const ua = on ? (st.uaKv ?? st.uaDat ?? 5.0) : 0;
    c.fillStyle = on ? '#42f578' : '#6c7c74';
    c.font = `700 58px "IBM Plex Mono", monospace`;
    c.textAlign = 'right';
    c.textBaseline = 'middle';
    c.fillText(fmtDecNt(ua, 1), w - 82, h * 0.40);
    c.font = `600 32px ${FONT}`;
    c.textAlign = 'left';
    c.fillText(st.donVi || donVi, w - 74, h * 0.43);
    /* dòng phụ: đặt trước U_E và cực tính */
    const ue = st.ueKv || 0, pol = chuanHoaPolE(st.polE);
    const polStr = ue > 0 ? (pol >= 0 ? ' (+ trên)' : ' (− trên)') : '';
    c.fillStyle = ue > 0 ? (on ? '#fbbf24' : '#b79540') : '#5d6b66';
    c.font = `600 24px "IBM Plex Mono", monospace`;
    c.textAlign = 'left';
    c.fillText(`U_E ${fmtDecNt(ue, 2)} kV${polStr}`, 16, h * 0.80);
  });
  const scr = at(new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.34), new THREE.MeshBasicMaterial({ map: lcdTex })), -0.38, y0 + 0.99, zF + 0.044);
  g.add(lcdBezel, scr);

  /* đèn báo đỏ cao thế giữa trên */
  const ledRing = at(new THREE.Mesh(cyl(0.068, 0.072, 0.024, 20), matDen), 0.22, y0 + 1.03, zF + 0.02);
  ledRing.rotation.x = Math.PI / 2;
  const ledMat = new THREE.MeshStandardMaterial({ color: 0x5c1111, roughness: 0.22, emissive: 0xff2222, emissiveIntensity: 0 });
  const led = at(new THREE.Mesh(new THREE.SphereGeometry(0.052, 16, 12), ledMat), 0.22, y0 + 1.03, zF + 0.026);
  const ledGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xff3b30, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  ledGlow.position.set(0.22, y0 + 1.03, zF + 0.08);
  ledGlow.scale.setScalar(0.32);
  ledGlow.userData.noFit = true;
  ledGlow.renderOrder = 10;
  g.add(ledRing, led, ledGlow);

  /* núm xoay đen bên phải trên có vạch trắng */
  const knob = at(new THREE.Group(), 0.62, y0 + 1.01, zF + 0.08);
  const knCyl = new THREE.Mesh(cyl(0.17, 0.185, 0.14, 28), matDen);
  knCyl.rotation.x = Math.PI / 2;
  const knTick = at(box(0.024, 0.11, 0.014, solidMat(0xf0f2f4, 0.4)), 0, 0.075, 0.074);
  knob.add(bong(knCyl), knTick);
  g.add(knob);

  /* công tắc bập bênh màu đỏ bên trái dưới */
  const swFrame = at(box(0.18, 0.28, 0.04, matDen), -0.70, y0 + 0.42, zF + 0.022);
  const swKey = at(box(0.12, 0.20, 0.06, matDo), -0.70, y0 + 0.42, zF + 0.044);
  swKey.rotation.x = 0.22;
  g.add(swFrame, swKey);

  /* 4 cọc cắm cao thế (đỏ-đen, đỏ-đen) */
  [[-0.26, matDo], [-0.04, matDen], [0.38, matDo], [0.60, matDen]].forEach(([x, m]) => {
    const p = at(new THREE.Group(), x, y0 + 0.40, zF + 0.02);
    const a = new THREE.Mesh(cyl(0.064, 0.068, 0.09, 18), m); a.rotation.x = Math.PI / 2; a.position.z = 0.04;
    const b = new THREE.Mesh(cyl(0.026, 0.026, 0.10, 12), solidMat(0xb8944a, 0.35, { metalness: 0.7 })); b.rotation.x = Math.PI / 2; b.position.z = 0.05;
    p.add(a, b);
    g.add(p);
  });

  /* 2 cáp cao thế bọc cách điện (đỏ & đen) vòng phía sau sang ống phóng điện (noFit để không giãn hộp thân máy) */
  const capGroup = new THREE.Group();
  capGroup.userData.noFit = true;
  const capRed = new THREE.Mesh(new THREE.BufferGeometry(), solidMat(0xb82025, 0.55));
  const capBlk = new THREE.Mesh(new THREE.BufferGeometry(), matDen);
  [capRed, capBlk].forEach((m) => { m.userData.noFit = true; capGroup.add(m); });
  g.add(capGroup);

  const rebuildCables = (dstLocal) => {
    const pR0 = V3(W / 2, y0 + 0.56, -0.18);
    const pB0 = V3(W / 2, y0 + 0.44, -0.28);
    const dR = dstLocal ? dstLocal.clone().add(V3(0, 0.05, -0.06)) : V3(W / 2 + 0.24, 0.06, -0.26);
    const dB = dstLocal ? dstLocal.clone().add(V3(0, -0.05, -0.12)) : V3(W / 2 + 0.18, 0.06, -0.34);
    const mk = (a, b, zOff) => {
      const mx = (a.x + b.x) * 0.5, zBack = Math.min(a.z, b.z) - zOff;
      const cur = new THREE.CatmullRomCurve3([a, V3(a.x + 0.22, a.y - 0.16, a.z - 0.12), V3(mx, 0.08, zBack), V3(b.x - 0.18, b.y - 0.14, b.z - 0.1), b]);
      return new THREE.TubeGeometry(cur, 32, 0.022, 8, false);
    };
    capRed.geometry.dispose(); capRed.geometry = mk(pR0, dR, 0.36);
    capBlk.geometry.dispose(); capBlk.geometry = mk(pB0, dB, 0.44);
  };
  rebuildCables(null);

  const st = { on: false, uaKv: 0, uaDat: 5.0, ueKv: 0, polE: 0, donVi };
  const redraw = () => {
    lcdTex.userData.draw(st);
    ledMat.color.set(st.on ? 0xff2c24 : 0x5c1111);
    ledMat.emissiveIntensity = st.on ? 1.4 : 0;
    ledGlow.material.opacity = st.on ? 0.72 : 0;
    swKey.rotation.x = st.on ? -0.22 : 0.22;
    const frac = clamp((st.ueKv > 0 ? st.ueKv / (maxUeKv || 1) : (st.uaDat || 0) / (maxUaKv || 10)), 0, 1);
    knob.rotation.z = 0.9 - frac * 2.4;
  };

  g.userData = {
    maxUaKv, maxUeKv, donVi, top: y0 + H + 0.06,
    matSo: () => scr,
    get on() { return st.on; },
    set on(v) { st.on = !!v; redraw(); },
    setOn(b) { st.on = !!b; if (st.on && !(st.uaKv > 0)) st.uaKv = st.uaDat || 5.0; redraw(); },
    setDoc(v, u) {
      if (v && typeof v === 'object') {
        if (v.uaKv != null) { st.uaKv = +v.uaKv || 0; if (st.uaKv > 0) st.uaDat = st.uaKv; }
        if (v.uaDat != null) st.uaDat = +v.uaDat || 5.0;
        if (v.ueKv != null) st.ueKv = +v.ueKv || 0;
        if (v.polE != null) st.polE = chuanHoaPolE(v.polE);
        if (v.on != null) st.on = !!v.on;
      } else {
        const val = +v || 0;
        st.uaKv = val;
        if (val > 0) st.uaDat = val;
        if (u) st.donVi = u;
      }
      redraw();
    },
    setPreset({ uaDat, ueKv, polE } = {}) {
      if (uaDat != null) st.uaDat = +uaDat || 5.0;
      if (ueKv != null) st.ueKv = Math.max(0, +ueKv || 0);
      if (polE != null) st.polE = chuanHoaPolE(polE);
      redraw();
    },
    setCableTarget: rebuildCables,
  };
  redraw();
  return g;
}

/* ==========================================================================
   2. ỐNG PHÓNG ĐIỆN THOMSON (cathode_tube) · dài 34 cm, cao 10,8 cm · khớp cathode_tube.webp
   ========================================================================== */
export function makeCathodeTube({ L = 6.0, d = 3.0, D = 12.0, screenR = 4.5 } = {}) {
  const g = new THREE.Group();
  const opts = { L, d, D, screenR };
  const yAxis = 0.60, xScr = 1.28, yScr = 0.60, rBulb = 0.47, rScr = 0.39;

  /* đế cách điện đen + 2 trụ đỡ ống (khớp ảnh cathode_tube.webp) */
  const matDe = solidMat(0x282b30, 0.58, { metalness: 0.18 });
  const matThep = solidMat(0x9a9ea4, 0.34, { metalness: 0.62 });
  const basePlate = at(box(2.30, 0.085, 0.52, matDe), -0.18, 0.065, 0);
  const footL = at(new THREE.Mesh(cyl(0.07, 0.08, 0.03, 16), matDe), -1.20, 0.015, 0);
  const footR = at(new THREE.Mesh(cyl(0.07, 0.08, 0.03, 16), matDe), 0.84, 0.015, 0);
  const postL = at(box(0.15, 0.36, 0.22, matDe), -1.10, 0.28, 0);
  const postR = at(box(0.15, 0.36, 0.22, matDe), 0.78, 0.28, 0);
  [basePlate, footL, footR, postL, postR].forEach(bong);
  g.add(contactShadow(1.65, 0.38), basePlate, footL, footR, postL, postR);

  /* thân ống thuỷ tinh chân không nằm ngang (trục x: từ x = -1,58 tới bầu phải +1,72) */
  const tubeGrp = at(new THREE.Group(), 0, yAxis, 0);
  const profileOut = [
    [0.01, -1.58], [0.10, -1.56], [0.13, -1.46], [0.185, -1.34], [0.195, -1.18],
    [0.195, 0.78], [0.22, 0.90], [0.34, 1.04], [0.45, 1.18], [rBulb, 1.28],
    [0.45, 1.42], [0.35, 1.58], [0.19, 1.69], [0.005, 1.73],
  ];
  const profileIn = profileOut.map(([r, x]) => [Math.max(0.003, r - 0.014), x]);
  const glassBody = glassShell(lathe(profileOut, 44), lathe(profileIn, 44), 0xdbe8ec, 0.26);
  glassBody.rotation.z = -Math.PI / 2; /* +y của lathe → +x */
  tubeGrp.add(glassBody);

  /* chốt cực âm trái + ống cathode + đĩa anode có khe đứng dọc */
  const pinL = at(new THREE.Mesh(cyl(0.022, 0.022, 0.16, 12), matThep), -1.64, 0, 0); pinL.rotation.z = Math.PI / 2;
  const collarL = at(new THREE.Mesh(cyl(0.09, 0.11, 0.12, 20), matThep), -1.52, 0, 0); collarL.rotation.z = Math.PI / 2;
  const cathodeCyl = at(new THREE.Mesh(cyl(0.068, 0.068, 0.24, 20), matThep), -1.24, 0, 0); cathodeCyl.rotation.z = Math.PI / 2;
  const anodeDisc = at(new THREE.Mesh(cyl(0.145, 0.145, 0.024, 28), matThep), -0.96, 0, 0); anodeDisc.rotation.z = Math.PI / 2;
  const anodeSlit = at(box(0.032, 0.14, 0.022, solidMat(0x16181c, 0.9)), -0.96, 0, 0);
  tubeGrp.add(pinL, collarL, cathodeCyl, anodeDisc, anodeSlit);

  /* cặp bản tụ điện phẳng song song (trên/dưới) + 2 cổ thuỷ tinh nối cực trên/dưới */
  const xP0 = -0.24, xP1 = 0.28, xPMid = (xP0 + xP1) / 2, lenP = xP1 - xP0;
  const plateTop = at(box(lenP, 0.024, 0.16, matThep), xPMid, 0.088, 0);
  const plateBot = at(box(lenP, 0.024, 0.16, matThep), xPMid, -0.088, 0);
  const stemT = at(new THREE.Mesh(cyl(0.018, 0.018, 0.28, 12), matThep), xPMid, 0.22, 0);
  const stemB = at(new THREE.Mesh(cyl(0.018, 0.018, 0.28, 12), matThep), xPMid, -0.22, 0);
  const neckT = at(new THREE.Mesh(cyl(0.048, 0.055, 0.16, 18), glassMat(0xdbe8ec, 0.34)), xPMid, 0.24, 0); neckT.renderOrder = 4;
  const neckB = at(new THREE.Mesh(cyl(0.055, 0.048, 0.16, 18), glassMat(0xdbe8ec, 0.34)), xPMid, -0.24, 0); neckB.renderOrder = 4;
  const capT = at(new THREE.Mesh(cyl(0.058, 0.058, 0.04, 16), matThep), xPMid, 0.31, 0);
  const capB = at(new THREE.Mesh(cyl(0.058, 0.058, 0.04, 16), matThep), xPMid, -0.31, 0);
  tubeGrp.add(plateTop, plateBot, stemT, stemB, neckT, neckB, capT, capB);
  g.add(tubeGrp);

  /* dấu cực tính + / − trên 2 bản tụ (hiện khi U_E > 0) */
  const mkSign = () => {
    const tex = canvasTex(64, 64, (c, w, h, sym = '+', on = false) => {
      const pos = sym === '+';
      c.fillStyle = pos ? (on ? '#ef4444' : '#b84242') : (on ? '#38bdf8' : '#3d7fa1');
      c.beginPath(); c.arc(w / 2, h / 2, 26, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ffffff';
      c.font = `700 42px ${FONT}`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(sym, w / 2, h / 2 + 2);
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.14), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
    m.visible = false; m.renderOrder = 14; m.userData.noFit = true;
    return { m, tex };
  };
  const signTop = mkSign(), signBot = mkSign();
  signTop.m.position.set(xPMid, yAxis + 0.22, 0.16);
  signBot.m.position.set(xPMid, yAxis - 0.22, 0.16);
  g.add(signTop.m, signBot.m);

  /* màn huỳnh quang tròn chia vạch -45..+45 mm ở đầu phải (khớp màn xanh lưới trong cathode_tube.webp) */
  const scrTex = canvasTex(512, 512, (c, w, h) => {
    const cx = w / 2, cy = h / 2, R = w * 0.47;
    c.save();
    c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.clip();
    const gr = c.createRadialGradient(cx, cy, R * 0.08, cx, cy, R);
    gr.addColorStop(0, '#2a622e');
    gr.addColorStop(0.75, '#1f4c24');
    gr.addColorStop(1, '#153719');
    c.fillStyle = gr;
    c.fillRect(0, 0, w, h);
    /* lưới ô vuông mm */
    const rMm = (screenR || 4.5) * 10, scale = (R * 0.86) / rMm;
    c.strokeStyle = 'rgba(130, 210, 120, 0.28)';
    c.lineWidth = 1.6;
    for (let mm = -45; mm <= 45; mm += 5) {
      const p = mm * scale;
      c.beginPath(); c.moveTo(cx - R, cy - p); c.lineTo(cx + R, cy - p); c.stroke();
      c.beginPath(); c.moveTo(cx + p, cy - R); c.lineTo(cx + p, cy + R); c.stroke();
    }
    /* trục chính + vạch đậm mỗi 15 mm */
    c.strokeStyle = 'rgba(170, 240, 165, 0.72)';
    c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(cx - R, cy); c.lineTo(cx + R, cy); c.moveTo(cx, cy - R); c.lineTo(cx, cy + R); c.stroke();
    c.fillStyle = 'rgba(215, 250, 210, 0.92)';
    c.font = `700 22px "IBM Plex Mono", monospace`;
    c.textAlign = 'left'; c.textBaseline = 'middle';
    [-30, -15, 0, 15, 30].forEach((mm) => {
      const py = cy - mm * scale;
      c.strokeStyle = 'rgba(210, 250, 200, 0.9)';
      c.lineWidth = 3;
      c.beginPath(); c.moveTo(cx - 14, py); c.lineTo(cx + 14, py); c.stroke();
      if (mm !== 0) c.fillText((mm > 0 ? '+' : '−') + Math.abs(mm), cx + 18, py);
    });
    c.fillText('0', cx + 18, cy + 14);
    c.restore();
    c.strokeStyle = 'rgba(215, 232, 224, 0.65)';
    c.lineWidth = 5;
    c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.stroke();
  });
  const scrDisc = at(new THREE.Mesh(new THREE.CircleGeometry(rScr, 48), new THREE.MeshBasicMaterial({ map: scrTex, side: THREE.DoubleSide })), xScr, yScr, 0.14);
  scrDisc.renderOrder = 5;
  const scrBack = at(new THREE.Mesh(new THREE.CircleGeometry(rScr, 40), solidMat(0x1b3a1f, 0.75)), xScr, yScr, 0.132);
  scrBack.rotation.y = Math.PI;
  g.add(scrBack, scrDisc);

  /* nhóm chùm tia âm cực + vệt lưu ảnh (noFit để không kéo hộp đo thân ống) */
  const beamGrp = new THREE.Group();
  beamGrp.userData.noFit = true;
  const coreMat = new THREE.MeshBasicMaterial({ color: 0xe6fff0, transparent: true, opacity: 0.96, depthWrite: false });
  const haloMat = new THREE.MeshBasicMaterial({ color: 0x42f578, transparent: true, opacity: 0.56, depthWrite: false });
  const beamCore = new THREE.Mesh(new THREE.BufferGeometry(), coreMat);
  const beamHalo = new THREE.Mesh(new THREE.BufferGeometry(), haloMat);
  const traceMat = new THREE.LineDashedMaterial({ color: 0x86efac, dashSize: 0.06, gapSize: 0.045, transparent: true, opacity: 0.88, depthWrite: false });
  const traceLine = new THREE.Line(new THREE.BufferGeometry(), traceMat);
  const spotCore = new THREE.Mesh(new THREE.CircleGeometry(0.032, 20), new THREE.MeshBasicMaterial({ color: 0xf0fff6, transparent: true, opacity: 0.95, depthWrite: false }));
  const spotGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0x42f578, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending }));
  spotGlow.scale.setScalar(0.24);
  [beamCore, beamHalo, traceLine, spotCore, spotGlow].forEach((o) => {
    o.visible = false; o.renderOrder = 18; o.userData.noFit = true; beamGrp.add(o);
  });
  g.add(beamGrp);

  let curTia = chuanHoaTia({}), animT = 0;
  /* quy đổi điểm chuẩn hoá quyDaoTia → toạ độ cục bộ ống 3D (trục thẳng yAxis → yScr mượt không gấp khúc) */
  const toTube3d = (pt) => {
    const x = lerp(-1.22, xScr, pt.x);
    const y0 = lerp(yAxis, yScr, pt.x);
    const y = y0 + pt.y * (rScr * 0.86);
    const u = pt.x > 0.58 ? clamp((pt.x - 0.58) / 0.42, 0, 1) : 0;
    const z = 0.162 * u * u * (3 - 2 * u);
    return V3(x, y, z);
  };

  function setTia(raw) {
    curTia = chuanHoaTia(raw);
    const { bat, luuVet, yMm, ueKv, polE, k } = curTia;
    /* dấu + / − trên 2 bản tụ */
    const coE = ueKv > 0 && polE !== 0;
    signTop.m.visible = signBot.m.visible = coE;
    if (coE) {
      signTop.tex.userData.draw(polE > 0 ? '+' : '−', bat);
      signBot.tex.userData.draw(polE > 0 ? '−' : '+', bat);
    }
    const q = quyDaoTia(yMm, opts);
    const ptsAll = q.pts.map(toTube3d);
    const tip = ptsAll[ptsAll.length - 1];

    if (bat) {
      const prog = clamp(k > 0 ? Math.min(1, k * 8) : 1, 0.12, 1); /* đầu tia phóng nhanh tới màn trong ~0,12 nhịp đầu */
      const nKeep = Math.max(2, Math.round(ptsAll.length * prog));
      const sub = ptsAll.slice(0, nKeep);
      const cur = new THREE.CatmullRomCurve3(sub);
      beamCore.geometry.dispose(); beamCore.geometry = new THREE.TubeGeometry(cur, 36, 0.011, 8, false);
      beamHalo.geometry.dispose(); beamHalo.geometry = new THREE.TubeGeometry(cur, 36, 0.030, 10, false);
      beamCore.visible = beamHalo.visible = true;
      traceLine.visible = false;
      const reached = prog >= 0.95;
      spotCore.visible = spotGlow.visible = reached;
      spotCore.position.set(tip.x, tip.y, 0.168);
      spotGlow.position.set(tip.x, tip.y, 0.175);
      spotCore.material.color.set(0xf2fff6);
      spotGlow.material.color.set(MAU_NT.tia);
      spotGlow.material.opacity = 0.92;
      spotGlow.scale.setScalar(0.25);
    } else if (luuVet) {
      beamCore.visible = beamHalo.visible = false;
      traceLine.geometry.dispose();
      traceLine.geometry = new THREE.BufferGeometry().setFromPoints(ptsAll);
      traceLine.computeLineDistances();
      traceLine.visible = true;
      spotCore.visible = spotGlow.visible = true;
      spotCore.position.set(tip.x, tip.y, 0.168);
      spotGlow.position.set(tip.x, tip.y, 0.175);
      spotCore.material.color.set(MAU_NT.luuVet);
      spotGlow.material.color.set(MAU_NT.luuVet);
      spotGlow.material.opacity = 0.62;
      spotGlow.scale.setScalar(0.18);
    } else {
      beamCore.visible = beamHalo.visible = traceLine.visible = spotCore.visible = spotGlow.visible = false;
    }
    g.userData.tia = { ...curTia, yNorm: q.yNorm, tipY: tip.y };
  }

  g.userData = {
    opts, top: 1.08, midX: xPMid, axisY: yAxis, leftPin: V3(-1.68, yAxis, 0),
    tia: curTia,
    setTia,
    update(dt) {
      if (!curTia.bat) return;
      animT += dt;
      const p = 0.92 + 0.08 * Math.sin(animT * 28);
      haloMat.opacity = 0.52 * p;
      spotGlow.scale.setScalar(0.24 * (0.94 + 0.08 * Math.sin(animT * 34)));
    },
  };
  setTia({});
  return g;
}

/* ==========================================================================
   3. NAM CHÂM CHỮ U (magnet) · 9 × 11,2 × 3 cm · khớp magnet.webp
   ========================================================================== */
export function makeMagnet({ bMt = 0.50, pol = 'N' } = {}) {
  const g = new THREE.Group();
  const rOut = 0.45, rIn = 0.23, yArch = 0.67, tipH = 0.13, depth = 0.28;
  /* nửa trái đỏ (N) và nửa phải xanh (S), bo vòm chuẩn khớp ảnh magnet.webp */
  const halfShape = (side) => {
    const s = new THREE.Shape();
    const n = 22;
    if (side < 0) {
      s.moveTo(-rOut, tipH);
      s.lineTo(-rOut, yArch);
      for (let i = 0; i <= n; i++) {
        const a = Math.PI - (Math.PI * 0.5 * i) / n;
        s.lineTo(Math.cos(a) * rOut, yArch + Math.sin(a) * rOut);
      }
      s.lineTo(0, yArch + rIn);
      for (let i = 0; i <= n; i++) {
        const a = Math.PI * 0.5 + (Math.PI * 0.5 * i) / n;
        s.lineTo(Math.cos(a) * rIn, yArch + Math.sin(a) * rIn);
      }
      s.lineTo(-rIn, tipH);
      s.closePath();
    } else {
      s.moveTo(0, yArch + rOut);
      for (let i = 0; i <= n; i++) {
        const a = Math.PI * 0.5 - (Math.PI * 0.5 * i) / n;
        s.lineTo(Math.cos(a) * rOut, yArch + Math.sin(a) * rOut);
      }
      s.lineTo(rOut, tipH);
      s.lineTo(rIn, tipH);
      s.lineTo(rIn, yArch);
      for (let i = 0; i <= n; i++) {
        const a = (Math.PI * 0.5 * i) / n;
        s.lineTo(Math.cos(a) * rIn, yArch + Math.sin(a) * rIn);
      }
      s.closePath();
    }
    return s;
  };
  const extOpt = { depth: depth - 0.024, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 };
  const geoN = new THREE.ExtrudeGeometry(halfShape(-1), extOpt); geoN.translate(-0.002, 0, -(depth - 0.024) / 2);
  const geoS = new THREE.ExtrudeGeometry(halfShape(1), extOpt); geoS.translate(0.002, 0, -(depth - 0.024) / 2);
  const matN = solidMat(0xa81212, 0.45, { metalness: 0.05 });
  const matS = solidMat(0x103da8, 0.45, { metalness: 0.05 });
  const matTip = solidMat(0x888e94, 0.37, { metalness: 0.55 });

  const meshN = bong(new THREE.Mesh(geoN, matN));
  const meshS = bong(new THREE.Mesh(geoS, matS));
  const tipL = bong(at(box(rOut - rIn, tipH, depth, matTip), -(rOut + rIn) / 2, tipH / 2, 0));
  const tipR = bong(at(box(rOut - rIn, tipH, depth, matTip), (rOut + rIn) / 2, tipH / 2, 0));
  g.add(contactShadow(0.55, 0.35), meshN, meshS, tipL, tipR);

  /* chữ N / S trắng trên cả hai mặt trước và sau của nhánh nam châm */
  const mkLet = (ch) => canvasTex(128, 128, (c, w, h) => {
    c.fillStyle = '#f8fafc';
    c.strokeStyle = 'rgba(0,0,0,0.35)';
    c.lineWidth = 4;
    c.font = `700 92px Georgia, serif`;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.strokeText(ch, w / 2, h / 2 + 4);
    c.fillText(ch, w / 2, h / 2 + 4);
  });
  const texN = mkLet('N'), texS = mkLet('S');
  const putLet = (tex, x, z, ry) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.18), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
    m.position.set(x, 0.25, z); m.rotation.y = ry; g.add(m);
  };
  const xMid = (rOut + rIn) / 2;
  putLet(texN, -xMid, depth / 2 + 0.004, 0);
  putLet(texN, -xMid, -depth / 2 - 0.004, Math.PI);
  putLet(texS, xMid, depth / 2 + 0.004, 0);
  putLet(texS, xMid, -depth / 2 - 0.004, Math.PI);
  /* chữ N / S trên mặt ngoài nhánh cực (vượt qua bevelSize 0,012) để khi xoay ±90° ôm ống CRT thấy rõ cực trước như 2D */
  const sideN = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.24), new THREE.MeshBasicMaterial({ map: texN, transparent: true }));
  sideN.position.set(-rOut - 0.016, 0.38, 0); sideN.rotation.y = -Math.PI / 2; g.add(sideN);
  const sideS = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.24), new THREE.MeshBasicMaterial({ map: texS, transparent: true }));
  sideS.position.set(rOut + 0.016, 0.38, 0); sideS.rotation.y = Math.PI / 2; g.add(sideS);

  /* nhãn nhỏ ký hiệu chiều B (chỉ hiện khi đang ôm ống: B ⊗ / B ⊙; đặt cao hẳn trên vòm để chip HTML không che) */
  const bTex = canvasTex(220, 64, (c, w, h, txt = 'B ⊗') => {
    c.fillStyle = 'rgba(15,23,42,0.92)';
    c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 12); c.fill();
    c.strokeStyle = '#fbbf24'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#fde68a'; c.font = `700 28px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(txt, w / 2, h / 2 + 1);
  });
  const bBadge = new THREE.Sprite(new THREE.SpriteMaterial({ map: bTex, transparent: true, depthWrite: false }));
  bBadge.position.set(0, yArch + rOut + 0.44, 0);
  bBadge.scale.set(0.68, 0.20, 1);
  bBadge.visible = false; bBadge.userData.noFit = true; bBadge.renderOrder = 20;
  g.add(bBadge);

  g.userData = {
    bMt, pol, top: yArch + rOut + 0.04, yArch,
    setMode(mode) {
      const m = chuanHoaNamCham(mode);
      bBadge.visible = m !== 'khong';
      if (m === 'co_N') bTex.userData.draw('B ⊗ (N trước)');
      else if (m === 'co_S') bTex.userData.draw('B ⊙ (S trước)');
      g.userData.tuThe = m;
    },
    tuThe: 'khong',
  };
  return g;
}

/* ==========================================================================
   4. NGUỒN PHÁT HẠT α TRONG HỘP CHÌ (alpha_src) · 20 × 13,2 × 12 cm · khớp alpha_src.webp
   ========================================================================== */
export function makeAlphaSrc({ eMeV = 5.0, shutter = false } = {}) {
  const g = new THREE.Group();
  const W = 1.48, H = 1.30, D = 1.15, xBox = -0.25, zF = D / 2;
  /* hộp chì đúc xám tối mờ (khớp đúng alpha_src.webp median [79, 80, 82] trên bàn thật hình B) */
  const leadTex = canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#585c62'; c.fillRect(0, 0, w, h);
    let sd = 13; const rn = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    for (let i = 0; i < 650; i++) {
      c.fillStyle = rn() < 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)';
      c.fillRect(rn() * w, rn() * h, 1 + rn() * 6, 1 + rn() * 3);
    }
  });
  const matChi = solidMat(0xffffff, 0.78, { metalness: 0.16, map: leadTex });
  const matOng = solidMat(0x767a80, 0.38, { metalness: 0.54 });
  const matCua = solidMat(0x46494e, 0.62, { metalness: 0.30 });

  const leadBox = bong(at(box(W, H, D, matChi), xBox, H / 2, 0));
  g.add(contactShadow(1.05, 0.44), leadBox);

  /* biểu tượng cảnh báo phóng xạ tam giác vàng-đen ở chính giữa mặt trước */
  const radTex = canvasTex(256, 256, (c, w, h) => {
    const cx = w / 2, cy = h * 0.56;
    c.beginPath(); c.moveTo(cx, 26); c.lineTo(w - 22, h - 26); c.lineTo(22, h - 26); c.closePath();
    c.fillStyle = '#f2c300'; c.fill();
    c.strokeStyle = '#141518'; c.lineWidth = 14; c.lineJoin = 'round'; c.stroke();
    c.fillStyle = '#141518';
    c.beginPath(); c.arc(cx, cy + 12, 13, 0, Math.PI * 2); c.fill();
    for (let i = 0; i < 3; i++) {
      const a0 = -Math.PI / 6 + (i * Math.PI * 2) / 3;
      c.beginPath();
      c.arc(cx, cy + 12, 54, a0, a0 + Math.PI / 3);
      c.arc(cx, cy + 12, 22, a0 + Math.PI / 3, a0, true);
      c.closePath(); c.fill();
    }
  });
  const radSign = at(new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshBasicMaterial({ map: radTex, transparent: true })), xBox + 0.02, H * 0.50, zF + 0.008);
  g.add(radSign);

  /* ô số LCD nhỏ hiện năng lượng E_α (MeV) ở góc trên trái mặt hộp chì (B12 matSo) */
  const lcdBezel = at(box(0.62, 0.23, 0.03, solidMat(0x1b1d20, 0.55)), xBox - 0.36, H - 0.22, zF + 0.015);
  const lcdTex = canvasTex(256, 96, (c, w, h, e = 5.0, on = false) => {
    c.fillStyle = on ? '#1a1608' : '#0f1215'; c.fillRect(0, 0, w, h);
    c.strokeStyle = on ? '#fbbf24' : 'rgba(148,163,184,0.35)'; c.lineWidth = 4; c.strokeRect(3, 3, w - 6, h - 6);
    c.fillStyle = on ? '#fde047' : '#cbd5e1';
    c.font = `700 44px "IBM Plex Mono", monospace`;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(`${fmtDecNt(e, 1)} MeV`, w / 2, h / 2 + 2);
  });
  const scr = at(new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.18), new THREE.MeshBasicMaterial({ map: lcdTex })), xBox - 0.36, H - 0.22, zF + 0.032);
  g.add(lcdBezel, scr);

  /* ống chuẩn trực bên phải + cửa trập chì trượt lên/xuống (yCol = 0,62 đồng trục chính giữa lá vàng trong fluor_screen) */
  const yCol = 0.62, xFlange = xBox + W / 2;
  const flange = bong(at(box(0.05, 0.52, 0.44, matOng), xFlange + 0.025, yCol, 0));
  const tube = bong(at(new THREE.Mesh(cyl(0.155, 0.155, 0.34, 28), matOng), xFlange + 0.22, yCol, 0));
  tube.rotation.z = Math.PI / 2;
  const bore = at(new THREE.Mesh(new THREE.CircleGeometry(0.065, 20), solidMat(0x101215, 0.95)), xFlange + 0.395, yCol, 0);
  bore.rotation.y = Math.PI / 2;
  const shutterGrp = at(new THREE.Group(), xFlange + 0.44, yCol, 0);
  const shBlock = bong(box(0.18, 0.36, 0.30, matCua));
  const shKnob = bong(at(new THREE.Mesh(cyl(0.05, 0.05, 0.08, 16), matCua), 0.12, 0, 0));
  shKnob.rotation.z = Math.PI / 2;
  shutterGrp.add(shBlock, shKnob);

  /* chùm tia α ngắn phun từ miệng khe chuẩn trực khi cửa trập mở (noFit) */
  const alphaJet = new THREE.Mesh(cyl(0.016, 0.022, 0.65, 12), new THREE.MeshBasicMaterial({ color: MAU_NT.alpha, transparent: true, opacity: 0.92, depthWrite: false }));
  alphaJet.rotation.z = Math.PI / 2;
  alphaJet.position.set(xFlange + 0.72, yCol, 0);
  alphaJet.visible = false; alphaJet.userData.noFit = true; alphaJet.renderOrder = 18;
  g.add(flange, tube, bore, shutterGrp, alphaJet);

  let curE = Number(eMeV) || 5.0, shK = shutter ? 1 : 0, on = !!shutter, showJet = true;
  const apply = () => {
    shutterGrp.position.y = yCol + clamp(shK, 0, 1) * 0.28;
    alphaJet.visible = showJet && shK > 0.35;
    lcdTex.userData.draw(curE, on || shK > 0.35);
  };

  g.userData = {
    eMeV: curE, top: H + 0.04, nozzle: V3(xFlange + 0.42, yCol, 0),
    matSo: () => scr,
    get on() { return on; },
    set on(v) { on = !!v; shK = on ? 1 : 0; apply(); },
    get shutter() { return shK; },
    setShowJet(b) { showJet = !!b; apply(); },
    setOn(b) { on = !!b; shK = on ? 1 : 0; apply(); },
    setShutter(k) { shK = clamp(+k || 0, 0, 1); on = shK > 0.35; apply(); },
    setDoc(v) { curE = Number(v) || curE; g.userData.eMeV = curE; apply(); },
  };
  apply();
  return g;
}

/* ==========================================================================
   5. LÁ VÀNG CỰC MỎNG TRÊN KHUNG GIỮ (gold_foil) · 5,0 × 8,85 × 0,6 cm · khớp gold_foil.webp
   ========================================================================== */
export function makeGoldFoil({ dUm = 0.4, nhan = null } = {}) {
  const g = new THREE.Group();
  const W = 0.50, H = 0.66, D = 0.055, pegH = 0.15, win = 0.35, yBot = pegH, yMid = yBot + H / 2;
  const matKhung = solidMat(0x7c8085, 0.37, { metalness: 0.45 }); /* khớp gold_foil.webp steel frame dưới đèn bàn B */
  const peg = bong(at(new THREE.Mesh(cyl(0.042, 0.042, pegH, 20), matKhung), 0, pegH / 2, 0));
  const barH = (H - win) / 2, barW = (W - win) / 2;
  const fTop = bong(at(box(W, barH, D, matKhung), 0, yBot + H - barH / 2, 0));
  const fBot = bong(at(box(W, barH, D, matKhung), 0, yBot + barH / 2, 0));
  const fL = bong(at(box(barW, win, D, matKhung), -(win + barW) / 2, yMid, 0));
  const fR = bong(at(box(barW, win, D, matKhung), (win + barW) / 2, yMid, 0));
  g.add(peg, fTop, fBot, fL, fR);

  /* 4 ốc vít ở 4 góc khung */
  const matOc = solidMat(0x64686d, 0.35, { metalness: 0.65 });
  [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sy]) => {
    const oc = at(new THREE.Mesh(cyl(0.024, 0.024, D + 0.012, 12), matOc), sx * (W / 2 - 0.055), yMid + sy * (H / 2 - 0.055), 0);
    oc.rotation.x = Math.PI / 2;
    g.add(oc);
  });

  /* lá vàng ánh kim có vân nhăn tự nhiên (khớp gold_foil.webp gold median [202, 155, 37]) */
  const foilTex = canvasTex(256, 256, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, '#efc63b');
    gr.addColorStop(0.5, '#d4a11c');
    gr.addColorStop(1, '#e6b829');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    let sd = 31; const rn = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    for (let i = 0; i < 42; i++) {
      c.strokeStyle = i % 2 ? 'rgba(255,244,180,0.28)' : 'rgba(130,86,8,0.20)';
      c.lineWidth = 1.5 + rn() * 2.5;
      c.beginPath();
      const x0 = rn() * w, y0 = rn() * h;
      c.moveTo(x0, y0); c.lineTo(x0 + (rn() - 0.5) * 140, y0 + (rn() - 0.5) * 140);
      c.stroke();
    }
  });
  const foilMat = new THREE.MeshStandardMaterial({
    color: 0xf2c32e, map: foilTex, roughness: 0.36, metalness: 0.34,
    transparent: true, opacity: 0.86, side: THREE.DoubleSide,
  });
  const foilMesh = at(new THREE.Mesh(new THREE.PlaneGeometry(win, win), foilMat), 0, yMid, 0);
  foilMesh.renderOrder = 5;
  g.add(foilMesh);

  /* tấm nhãn chữ X / Y / Z ở viền trên khung (CHỈ hiện ở bước 4 Sát hạch, không lộ độ dày!) */
  const tagTex = canvasTex(128, 64, (c, w, h, txt = '') => {
    if (!txt) return;
    c.fillStyle = '#f8fafc';
    c.beginPath(); c.roundRect(14, 6, w - 28, h - 12, 10); c.fill();
    c.strokeStyle = '#334155'; c.lineWidth = 4; c.stroke();
    c.fillStyle = '#0f172a'; c.font = `700 40px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(txt, w / 2, h / 2 + 2);
  });
  const tagMat = new THREE.MeshBasicMaterial({ map: tagTex, transparent: true });
  const tagF = at(new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.12), tagMat), 0, yBot + H - barH / 2, D / 2 + 0.004);
  const tagB = at(new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.12), tagMat), 0, yBot + H - barH / 2, -D / 2 - 0.004);
  tagB.rotation.y = Math.PI;
  tagF.visible = tagB.visible = false;
  g.add(tagF, tagB);

  const st = { dUm: Number(dUm) || 0.4, nhan: nhan || null, ngoai: false };
  const setState = (o = {}) => {
    if (o.dUm !== undefined) st.dUm = Math.max(0, Number(o.dUm) || 0);
    if (o.nhan !== undefined) st.nhan = o.nhan ? String(o.nhan) : null;
    if (o.ngoai !== undefined) st.ngoai = !!o.ngoai;
    if (st.nhan) {
      /* lá ẩn bước 4: cùng diện mạo trung tính, không phân biệt màu đậm nhạt theo độ dày */
      foilMesh.visible = true;
      foilMat.color.set(0xf5c838);
      foilMat.opacity = 0.86;
      tagTex.userData.draw(st.nhan);
      tagF.visible = tagB.visible = true;
    } else {
      tagF.visible = tagB.visible = false;
      foilMesh.visible = st.dUm > 0 || !st.ngoai;
      if (st.dUm >= 0.7) {
        foilMat.color.set(0xd99b14); /* 0,8 µm: đậm và dày hơn thấy rõ */
        foilMat.opacity = 0.97;
      } else {
        foilMat.color.set(0xffe066); /* 0,4 µm: mỏng bán trong ánh kim */
        foilMat.opacity = 0.72;
      }
    }
    g.userData.dUm = st.dUm;
    g.userData.nhan = st.nhan;
    g.userData.ngoai = st.ngoai;
  };

  g.userData = {
    top: yBot + H + 0.04, centerY: yMid, pegH, noFit: true, /* là con in: 'screen', không kéo hộp thân fluor_screen (như electrode, KD1) */
    dUm: st.dUm, nhan: st.nhan, ngoai: false, setState,
  };
  setState(st);
  return g;
}

/* ==========================================================================
   6. MÀN HUỲNH QUANG TRÒN PHỦ ZnS (fluor_screen) · Ø 24 cm, vòng 340° · khớp fluor_screen.webp
   ========================================================================== */
export function makeFluorScreen({ arcDeg = 340, rCm = 11.0 } = {}) {
  const g = new THREE.Group();
  const R = (Number(rCm) || 11.0) / 10; /* 1,10 (đường kính 22 cm) */
  const rBase = R + 0.14, hBase = 0.21, hWall = 0.62, yFloor = hBase, yMid = yFloor + hWall * 0.5, yBeam = 0.62;
  const arcRad = THREE.MathUtils.degToRad(clamp(Number(arcDeg) || 340, 270, 355));
  const gapRad = Math.PI * 2 - arcRad;
  /* trong Three.js CylinderGeometry: phi = 0 ở +z, phi = π/2 ở +x (0° đi thẳng), phi = π ở -z (+90° sau), phi = 3π/2 ở -x (khe vào nguồn α).
     Chừa khe hở đối xứng quanh -x (phi = 3π/2): bắt đầu từ 3π/2 + gapRad/2 chạy vòng qua +z, +x, -z tới 3π/2 - gapRad/2 */
  const phiStart = Math.PI * 1.5 + gapRad / 2;

  /* đế tròn đen mờ + lỗ cắm viền thép ở chính tâm (khớp đúng fluor_screen.webp median [60..64] trên bàn thật hình B) */
  const matDe = solidMat(0x2a2d33, 0.72, { metalness: 0.12 });
  const matBac = solidMat(0x8e9296, 0.36, { metalness: 0.48 }); /* khớp vỏ thép bạc trên bàn thật */
  const base = bong(at(new THREE.Mesh(cyl(rBase - 0.02, rBase, hBase, 56), matDe), 0, hBase / 2, 0));
  const socketRing = at(new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.015, 10, 24), matBac), 0, yFloor + 0.01, 0);
  socketRing.rotation.x = Math.PI / 2;
  const socketHole = at(new THREE.Mesh(new THREE.CircleGeometry(0.055, 20), solidMat(0x0d0f12, 0.95)), 0, yFloor + 0.004, 0);
  socketHole.rotation.x = -Math.PI / 2;
  g.add(contactShadow(1.38, 0.44), base, socketRing, socketHole);

  /* vỏ ngoài thép bạc 340° + mặt trong phủ ZnS xanh rêu chia vạch góc */
  const outerWall = bong(at(new THREE.Mesh(new THREE.CylinderGeometry(R, R, hWall, 64, 1, true, phiStart, arcRad), matBac), 0, yMid, 0));
  const znsTex = canvasTex(1024, 256, (c, w, h) => {
    c.fillStyle = '#143020'; c.fillRect(0, 0, w, h);
    /* vẽ vạch chia góc theo u ∈ [0, 1] tương ứng phi ∈ [phiStart, phiStart + arcRad].
       Với BackSide trên CylinderGeometry: mặt trong nhìn từ tâm ra bị lật ngang UV, nên ta đặt scale(-1, 1) cho chữ và dùng x = u * w để chữ đọc XUÔI! */
    const uOfDeg = (deg) => (deg + 180 - (gapRad * 180) / Math.PI / 2) / ((arcRad * 180) / Math.PI);
    c.strokeStyle = 'rgba(210, 232, 220, 0.55)';
    c.fillStyle = 'rgba(218, 240, 226, 0.88)';
    c.textAlign = 'center'; c.textBaseline = 'top';
    for (let deg = -170; deg <= 170; deg += 10) {
      const u = uOfDeg(deg);
      if (u < 0.005 || u > 0.995) continue;
      const x = u * w;
      const major = deg === 0 || Math.abs(deg) === 90 || Math.abs(deg) === 10 || Math.abs(deg) === 170;
      const len = deg === 0 ? 78 : Math.abs(deg) === 90 ? 64 : major ? 48 : 26;
      c.lineWidth = deg === 0 || Math.abs(deg) === 90 ? 3.5 : 2;
      c.beginPath(); c.moveTo(x, 22); c.lineTo(x, 22 + len); c.stroke();
      if (deg === 0 || Math.abs(deg) === 90 || Math.abs(deg) === 10 || Math.abs(deg) === 170) {
        c.save();
        c.translate(x, 28 + len);
        c.scale(-1, 1); /* bù ngược chiều ngang BackSide để chữ số vạch góc đọc xuôi hoàn toàn */
        c.font = `600 24px "IBM Plex Mono", monospace`;
        c.fillText(`${deg > 0 ? '+' : deg < 0 ? '−' : ''}${Math.abs(deg)}°`, 0, 0);
        c.restore();
      }
    }
  });
  const innerMat = new THREE.MeshStandardMaterial({ map: znsTex, roughness: 0.72, metalness: 0.04, side: THREE.BackSide });
  const innerWall = at(new THREE.Mesh(new THREE.CylinderGeometry(R - 0.018, R - 0.018, hWall, 64, 1, true, phiStart, arcRad), innerMat), 0, yMid, 0);
  /* mép vành trên + 2 mép khe mở bên trái (khớp chính xác góc phi của CylinderGeometry) */
  const topRim = at(new THREE.Mesh(new THREE.TorusGeometry(R - 0.009, 0.012, 8, 64, arcRad), matBac), 0, yFloor + hWall, 0);
  topRim.rotation.x = -Math.PI / 2;
  topRim.rotation.z = phiStart - Math.PI / 2;
  g.add(outerWall, innerWall, topRim);
  [phiStart, phiStart + arcRad].forEach((phi) => {
    const cap = at(box(0.022, hWall, 0.036, matBac), Math.sin(phi) * (R - 0.01), yMid, Math.cos(phi) * (R - 0.01));
    cap.rotation.y = phi;
    g.add(cap);
  });

  /* hộp bộ đếm 3 kênh phía trước đế (khớp fluor_screen.webp LCD dưới đáy, trả matSo cho B12) */
  const lcdHolder = at(new THREE.Group(), 0, 0.105, rBase - 0.01);
  lcdHolder.rotation.x = -0.22; /* ngả nhẹ lên phía máy quay để đọc cực rõ */
  const lcdBox = bong(box(0.96, 0.24, 0.08, solidMat(0x22252a, 0.55)));
  const cntTex = canvasTex(512, 128, (c, w, h, st = { curThang: 0, curLech: 0, curBat: 0 }) => {
    c.fillStyle = '#09110d'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(134,239,172,0.28)'; c.lineWidth = 3; c.strokeRect(3, 3, w - 6, h - 6);
    const cols = [
      ['< 10°', fmtIntNt(st.curThang), '#86efac'],
      ['10–90°', fmtIntNt(st.curLech), '#fde047'],
      ['> 90°', fmtIntNt(st.curBat), '#fb923c'],
    ];
    const cw = w / 3;
    cols.forEach(([lb, val, col], i) => {
      const cx = cw * (i + 0.5);
      if (i > 0) { c.strokeStyle = 'rgba(148,163,184,0.28)'; c.lineWidth = 2; c.beginPath(); c.moveTo(cw * i, 12); c.lineTo(cw * i, h - 12); c.stroke(); }
      c.fillStyle = '#94a3b8'; c.font = `600 24px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'top';
      c.fillText(lb, cx, 12);
      c.fillStyle = col; c.font = `700 36px "IBM Plex Mono", monospace`; c.textBaseline = 'bottom';
      c.fillText(val, cx, h - 14);
    });
  });
  const lcdMesh = at(new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.19), new THREE.MeshBasicMaterial({ map: cntTex })), 0, 0, 0.043);
  lcdHolder.add(lcdBox, lcdMesh);
  g.add(lcdHolder);

  /* hệ thống tia α và pool chấm chớp sáng huỳnh quang #a3e635 dạng Sprite hào quang tròn mềm (tất cả noFit) */
  const fxGrp = new THREE.Group(); fxGrp.userData.noFit = true;
  const inBeam = new THREE.Mesh(cyl(0.015, 0.015, R + 0.55, 10), new THREE.MeshBasicMaterial({ color: MAU_NT.alpha, transparent: true, opacity: 0.92, depthWrite: false }));
  inBeam.rotation.z = Math.PI / 2;
  inBeam.position.set(-(R + 0.55) / 2, yBeam, 0);
  inBeam.visible = false; inBeam.renderOrder = 16; inBeam.userData.noFit = true;
  fxGrp.add(inBeam);

  const rayLines = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: MAU_NT.alpha, transparent: true, opacity: 0.65, depthWrite: false }));
  rayLines.visible = false; rayLines.renderOrder = 16; rayLines.userData.noFit = true;
  fxGrp.add(rayLines);

  const flashTex = canvasTex(64, 64, (c, w) => {
    const gr = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    gr.addColorStop(0, 'rgba(247,254,231,1)');
    gr.addColorStop(0.32, 'rgba(190,242,100,0.92)');
    gr.addColorStop(0.68, 'rgba(163,230,53,0.42)');
    gr.addColorStop(1, 'rgba(163,230,53,0)');
    c.fillStyle = gr; c.fillRect(0, 0, w, w);
  });
  const MAX_DOTS = 112;
  const dotPool = [];
  for (let i = 0; i < MAX_DOTS; i++) {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: flashTex, color: 0xffffff, transparent: true, opacity: 0.92, depthWrite: false }));
    m.visible = false; m.renderOrder = 17; m.userData.noFit = true;
    fxGrp.add(m);
    dotPool.push(m);
  }
  g.add(fxGrp);

  /* đổi góc tán xạ deg (0° = +x, +90° = -z sau, -90° = +z trước, ±170° = gần -x) sang điểm trên mặt trong trụ (lùi sâu 0,055 để luôn nằm gọn trong lòng màn) */
  const ptOnWall = (deg, hNorm) => {
    const rad = THREE.MathUtils.degToRad(deg);
    const rr = R - 0.055;
    return V3(Math.cos(rad) * rr, yMid + hNorm * (hWall * 0.64), -Math.sin(rad) * rr);
  };

  let curAlpha = chuanHoaAlpha({}), curDist = phanBoAlpha(curAlpha), animT = 0;

  function setAlpha(raw) {
    curAlpha = chuanHoaAlpha(raw);
    const { bat, luuVet, k } = curAlpha;
    const hien = bat || luuVet;
    curDist = phanBoAlpha(curAlpha);
    cntTex.userData.draw(hien ? curDist : { curThang: 0, curLech: 0, curBat: 0 });
    inBeam.visible = bat;

    const rayPos = [];
    let idx = 0;
    if (hien) {
      curDist.dots.forEach((d) => {
        if (idx >= MAX_DOTS) return;
        const m = dotPool[idx++];
        if (d.appearK > k + 0.001) { m.visible = false; return; }
        const p = ptOnWall(d.deg, d.hNorm);
        m.visible = true;
        m.position.copy(p);
        const fresh = bat && (k - d.appearK) < 0.14;
        const sc = 0.092 * d.r * (fresh ? 1.45 : d.vung === 'bat' ? 1.2 : 0.95);
        m.scale.setScalar(sc);
        m.material.color.set(fresh ? '#f7fee7' : d.vung === 'bat' ? '#d9f99d' : '#bef264');
        m.material.opacity = fresh ? 0.98 : bat ? 0.88 : 0.72;
        if (bat && (d.vung === 'thang' || d.vung === 'bat' || idx % 2 === 0)) {
          rayPos.push(0, yBeam, 0, p.x, p.y, p.z);
        }
      });
    }
    for (; idx < MAX_DOTS; idx++) dotPool[idx].visible = false;
    rayLines.visible = bat && rayPos.length > 0;
    if (rayLines.visible) {
      rayLines.geometry.dispose();
      rayLines.geometry = new THREE.BufferGeometry();
      rayLines.geometry.setAttribute('position', new THREE.Float32BufferAttribute(rayPos, 3));
    }
    g.userData.alpha = { ...curAlpha, curThang: curDist.curThang, curLech: curDist.curLech, curBat: curDist.curBat };
  }

  g.userData = {
    arcDeg, r: R, rBase, floorY: yFloor, centerY: yBeam, top: yFloor + hWall + 0.04,
    matSo: () => lcdMesh,
    setBeamLen(len) {
      const L = Math.max(R + 0.2, Number(len) || (R + 0.55));
      inBeam.scale.set(1, L / (R + 0.55), 1);
      inBeam.position.set(-L / 2, yBeam, 0);
    },
    alpha: curAlpha,
    setAlpha,
    update(dt) {
      if (!curAlpha.bat) return;
      animT += dt;
      inBeam.material.opacity = 0.82 + 0.15 * Math.sin(animT * 30);
    },
  };
  setAlpha({});
  return g;
}

/* ==========================================================================
   BẢNG TỦ ĐỒ 3D (để labset.js gắn vào CABINET)
   ========================================================================== */
export const CABINET_NT = {
  hv_supply: { make: (o) => makeHvSupply(o), r: 1.05, top: 1.58 },
  cathode_tube: { make: (o) => makeCathodeTube(o), r: 1.65, top: 1.12, tick: true },
  magnet: { make: (o) => makeMagnet(o), r: 0.55, top: 1.18 },
  alpha_src: { make: (o) => makeAlphaSrc(o), r: 1.0, top: 1.38 },
  gold_foil: { make: (o) => makeGoldFoil(o), r: 0.34, top: 0.94 },
  fluor_screen: { make: (o) => makeFluorScreen(o), r: 1.25, top: 1.04, tick: true },
};

/* ==========================================================================
   ĐIỀU KHIỂN & ĐỘNG TÁC HỌ NGUYÊN TỬ Ở 3D (taoHoNguyenTu3d)
   ========================================================================== */
export function taoHoNguyenTu3d(H) {
  const { setFocus } = H;
  const its = (B) => Object.values(B.items);

  /* vị trí ôm giữa thân ống phóng điện của nam châm chữ U (tâm vòm bọc quanh thân ống) */
  const tuTheNamCham = (B, mag, crt, mode) => {
    const m = chuanHoaNamCham(mode);
    if (m === 'khong' || !crt) return { P: mag.home.clone(), ry: mag.spec.ry || 0 };
    const CU = crt.obj.userData;
    /* xoay ±π/2 quanh Y để 2 nhánh chữ U ôm 2 bên trước (+z) / sau (-z) của ống nằm dọc trục x.
       Trong makeMagnet: nhánh N (đỏ) ở -x, nhánh S (xanh) ở +x.
       Quay ry = +π/2 → (-x) thành (+z, phía trước!): cực N phía trước!
       Quay ry = -π/2 → (+x) thành (+z, phía trước!): cực S phía trước! */
    const ry = m === 'co_N' ? Math.PI / 2 : -Math.PI / 2;
    const P = V3(crt.home.x + (CU.midX || 0.02), crt.home.y + (CU.axisY || 0.60) - 0.56, crt.home.z);
    return { P, ry };
  };

  /* vị trí lá vàng trong khe tâm màn hoặc ở khe chờ ngoài rìa sau-phải đế màn (0 µm) */
  const viTriFoil = (foil, scr, ngoai) => {
    const SU = scr.obj.userData, yF = SU.floorY || 0.18;
    if (!ngoai) return { P: V3(0, yF - 0.05, 0), ry: -0.35 }; /* cắm chốt vào lỗ tâm, tâm lá vàng đồng trục y = 0,64 với chùm α */
    return { P: V3(SU.rBase + 0.42, 0, -0.35), ry: 0 }; /* nhấc bỏ hoàn toàn ra ngoài khe tâm & đường tia α */
  };

  function init(B) {
    hoNtMoi(B);
    /* đồng bộ B.switch trên hv_supply và alpha_src để B.hvNt / B.srcNt luôn khớp */
    const sw0 = B.switch;
    B.switch = (id, on) => {
      sw0(id, on);
      const it = B.items[id];
      if (!it) return;
      if (it.kind === 'hv_supply') {
        const s = B.hvNt[id] || (B.hvNt[id] = { on: false, uaKv: 0, uaDat: 5.0, ueKv: 0, polE: 0 });
        s.on = !!on;
        s.uaKv = s.on ? s.uaDat : 0;
      } else if (it.kind === 'alpha_src') {
        const s = B.srcNt[id] || (B.srcNt[id] = { on: false, eMeV: 5.0 });
        s.on = !!on;
      }
    };
    const doc0 = B.doc;
    B.doc = (id, v, un) => {
      doc0(id, v, un);
      const it = B.items[id];
      if (!it) return;
      if (it.kind === 'hv_supply') {
        const s = B.hvNt[id] || (B.hvNt[id] = { on: false, uaKv: 0, uaDat: 5.0, ueKv: 0, polE: 0 });
        if (v && typeof v === 'object') Object.assign(s, v);
        else { s.uaKv = +v || 0; if (s.uaKv > 0) s.uaDat = s.uaKv; }
      } else if (it.kind === 'alpha_src') {
        const s = B.srcNt[id] || (B.srcNt[id] = { on: false, eMeV: 5.0 });
        s.eMeV = Number(v) || s.eMeV;
      }
    };

    /* API mới: B.tia(id, { bat, luuVet, yMm, ueKv, polE, namCham }) */
    B.tia = (id, raw = {}) => {
      const it = B.items[id]; if (!it) return;
      const st = chuanHoaTia(raw);
      B.tiaNt[id] = st;
      if (it.obj.userData.setTia) it.obj.userData.setTia(st);
      /* đồng bộ ô phụ U_E, cực tính và trạng thái phát của hv_supply cùng bàn */
      const hv = its(B).find((q) => q.kind === 'hv_supply');
      if (hv && hv.obj.userData) {
        if (hv.obj.userData.setPreset) hv.obj.userData.setPreset({ ueKv: st.ueKv, polE: st.polE });
        const hs = B.hvNt[hv.id] || (B.hvNt[hv.id] = { on: false, uaKv: 0, uaDat: 5.0, ueKv: 0, polE: 0 });
        hs.ueKv = st.ueKv; hs.polE = st.polE;
        if (raw.bat !== undefined && hv.obj.userData.on !== st.bat) B.switch(hv.id, st.bat);
      }
    };

    /* API mới: B.alpha(id, { bat, luuVet, dUm, eMeV, nThang, nLech, nBat, k }) */
    B.alpha = (id, raw = {}) => {
      const it = B.items[id]; if (!it) return;
      const st = chuanHoaAlpha(raw);
      B.alphaNt[id] = st;
      if (it.obj.userData.setAlpha) it.obj.userData.setAlpha(st);
      const src = its(B).find((q) => q.kind === 'alpha_src');
      if (src && src.obj.userData) {
        if (src.obj.userData.setDoc) src.obj.userData.setDoc(st.eMeV, 'MeV');
        const ss = B.srcNt[src.id] || (B.srcNt[src.id] = { on: false, eMeV: st.eMeV });
        ss.eMeV = st.eMeV;
        if (raw.bat !== undefined && src.obj.userData.on !== st.bat) B.switch(src.id, st.bat);
      }
    };

    /* API đặt nhanh trạng thái lá vàng (dùng trong init của bước 3 / bước 4) */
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
      if (it.obj.userData.setState) it.obj.userData.setState(nxt);
      if (scr && it.obj.parent === scr.obj) {
        const pose = viTriFoil(it, scr, nxt.ngoai);
        it.obj.position.copy(pose.P);
        it.obj.rotation.set(0, pose.ry, 0);
        it.ngoai = nxt.ngoai;
      }
    };

    /* bộ đo thống nhất (cm, y đi lên, cùng nghĩa ở 2D) cho bàn thử Q-BM2 */
    B.diemNt = (id, loai) => {
      const it = B.items[id]; if (!it) return null;
      const U = it.obj.userData;
      if (loai === 'tia') return B.tiaNt[id] || null;
      if (loai === 'alpha') return B.alphaNt[id] || null;
      if (loai === 'namCham') return B.namChamNt[id] || { tuThe: 'khong', vao: null };
      if (loai === 'laVang') return B.laVangNt[id] || { dUm: 0.4, nhan: null, ngoai: false };
      if (loai === 'hv') return B.hvNt[id] || { on: !!U.on, uaKv: 0, ueKv: 0, polE: 0 };
      if (loai === 'src') return B.srcNt[id] || { on: !!U.on, eMeV: U.eMeV || 5.0 };
      const wp = it.obj.getWorldPosition(V3()); B.g.worldToLocal(wp);
      return { x: +(wp.x * 10).toFixed(2), y: +(wp.y * 10).toFixed(2), z: +(wp.z * 10).toFixed(2), ry: +it.obj.rotation.y.toFixed(3) };
    };
  }

  /* đặt chỗ sau mỗi lần xếp bàn (cáp hv_supply → cathode_tube; lá vàng đồng tâm trong fluor_screen) */
  function dat(B) {
    const hv = its(B).find((q) => q.kind === 'hv_supply');
    const crt = its(B).find((q) => q.kind === 'cathode_tube');
    if (hv && crt && hv.obj.userData.setCableTarget) {
      const dst = crt.home.clone().add(crt.obj.userData.leftPin || V3(-1.68, 0.6, 0)).sub(hv.home);
      hv.obj.userData.setCableTarget(dst);
    }
    const src = its(B).find((q) => q.kind === 'alpha_src');
    const scr0 = its(B).find((q) => q.kind === 'fluor_screen');
    if (src && scr0) {
      if (src.obj.userData.setShowJet) src.obj.userData.setShowJet(false); /* tránh 2 tia trùng: fluor_screen vẽ 1 chùm tia α duy nhất nối thẳng từ miệng ống chuẩn trực vào tâm */
      if (scr0.obj.userData.setBeamLen) {
        const nozX = src.home.x + (src.obj.userData.nozzle ? src.obj.userData.nozzle.x : 0.9);
        scr0.obj.userData.setBeamLen(Math.max(1.2, scr0.home.x - nozX));
      }
    }
    its(B).filter((q) => q.kind === 'gold_foil').forEach((foil) => {
      const scrId = timMan(B, null, foil), scr = scrId && B.items[scrId];
      if (!scr) return;
      if (foil.obj.parent !== scr.obj) scr.obj.add(foil.obj);
      const st = B.laVangNt[foil.id] || { dUm: (foil.spec.opts || {}).dUm ?? 0.4, nhan: null, ngoai: false };
      const pose = viTriFoil(foil, scr, st.ngoai);
      foil.home.copy(pose.P);
      if (!B.seq.busy()) {
        foil.obj.position.copy(pose.P);
        foil.obj.rotation.set(0, pose.ry, 0);
      }
      if (B.rings && B.rings[foil.id]) B.rings[foil.id].position.set(scr.home.x, 0.02, scr.home.z);
    });
  }

  function reset(B) {
    hoNtMoi(B);
    its(B).forEach((it) => {
      const U = it.obj.userData, o = it.spec.opts || {};
      if (it.kind === 'hv_supply') {
        B.hvNt[it.id] = { on: false, uaKv: 0, uaDat: 5.0, ueKv: 0, polE: 0 };
        U.setOn(false); U.setDoc({ uaKv: 0, uaDat: 5.0, ueKv: 0, polE: 0, on: false });
      }
      if (it.kind === 'cathode_tube') {
        B.tiaNt[it.id] = chuanHoaTia({});
        U.setTia({});
      }
      if (it.kind === 'magnet') {
        B.namChamNt[it.id] = { tuThe: 'khong', vao: null };
        U.setMode('khong');
        it.obj.position.copy(it.home);
        it.obj.rotation.set(0, it.spec.ry || 0, 0);
      }
      if (it.kind === 'alpha_src') {
        const e0 = o.eMeV ?? 5.0;
        B.srcNt[it.id] = { on: false, eMeV: e0 };
        U.setDoc(e0); U.setShutter(0);
      }
      if (it.kind === 'gold_foil') {
        const d0 = o.dUm ?? 0.4;
        B.laVangNt[it.id] = { dUm: d0, nhan: null, ngoai: d0 <= 0 };
        it.ngoai = d0 <= 0;
        U.setState(B.laVangNt[it.id]);
      }
      if (it.kind === 'fluor_screen') {
        B.alphaNt[it.id] = chuanHoaAlpha({});
        U.setAlpha({});
      }
    });
    dat(B);
  }

  /* ---------- ĐỘNG TÁC HỌ NGUYÊN TỬ (trả null nếu không phải món của họ để labset dùng động tác cũ) ---------- */
  const verbs = {
    /* MOVE nam châm chữ U: nhấc từ lớp trước → ôm giữa thân crt; đổi N ↔ S xoay 180°; rút về chỗ nghỉ (1,5 s) */
    move(B, s, o) {
      const mag = B.items[s.item];
      if (!mag || mag.kind !== 'magnet') return null;
      const crtId = timCrt(B, s), crt = crtId && B.items[crtId];
      const cur = (B.namChamNt[mag.id] && B.namChamNt[mag.id].tuThe) || 'khong';
      const target = o && o.v !== undefined ? chuanHoaNamCham(o.v) : (cur === 'khong' ? 'co_N' : 'khong');
      setFocus(B, [mag.id, ...(crt ? [crt.id] : [])]);
      const dst = tuTheNamCham(B, mag, crt, target);
      if (target === cur) return [{ dur: 0.12, start() { mag.obj.userData.setMode(target); } }];

      const p0 = mag.obj.position.clone(), ry0 = mag.obj.rotation.y;
      /* đổi cực N ↔ S khi đang ôm ống: nhấc cao thoát thân ống, xoay 180°, hạ lại ôm ống */
      if (cur !== 'khong' && target !== 'khong') {
        const up = p0.clone().add(V3(0, 0.72, 0));
        return [
          { dur: 0.42, fn: (k) => mag.obj.position.lerpVectors(p0, up, k) },
          { dur: 0.65, fn: (k) => { mag.obj.rotation.y = lerp(ry0, dst.ry, k); } },
          { dur: 0.43, start() { mag.obj.userData.setMode(target); }, fn: (k) => mag.obj.position.lerpVectors(up, dst.P, k) },
          { dur: 0.02, start() { mag.obj.position.copy(dst.P); mag.obj.rotation.y = dst.ry; B.namChamNt[mag.id] = { tuThe: target, vao: crtId }; } },
        ];
      }
      /* đưa từ lớp trước vào ôm ống hoặc rút về chỗ nghỉ */
      const midUp = Math.max(p0.y, dst.P.y) + 0.65;
      return [
        { dur: 0.45, fn: (k) => { mag.obj.position.set(lerp(p0.x, p0.x, k), lerp(p0.y, midUp, k), lerp(p0.z, p0.z, k)); } },
        { dur: 0.65, fn: (k) => { mag.obj.position.set(lerp(p0.x, dst.P.x, k), midUp + Math.sin(Math.PI * k) * 0.15, lerp(p0.z, dst.P.z, k)); mag.obj.rotation.y = lerp(ry0, dst.ry, k); } },
        { dur: 0.40, start() { mag.obj.userData.setMode(target); }, fn: (k) => { mag.obj.position.set(dst.P.x, lerp(midUp, dst.P.y, k), dst.P.z); } },
        { dur: 0.02, start() { mag.obj.position.copy(dst.P); mag.obj.rotation.y = dst.ry; B.namChamNt[mag.id] = { tuThe: target, vao: target === 'khong' ? null : crtId }; } },
      ];
    },

    /* LIFT khung lá vàng: nhấc khỏi khe tâm màn, đổi lá (0 / 0,4 / 0,8 µm hoặc Lá X/Y/Z), hạ xuống khe tâm (1,5 s) */
    lift(B, s, o) {
      const foil = B.items[s.item];
      if (!foil || foil.kind !== 'gold_foil') return null;
      const scrId = timMan(B, s, foil), scr = scrId && B.items[scrId];
      if (!scr) return null;
      if (foil.obj.parent !== scr.obj) scr.obj.add(foil.obj);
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
      const p0 = foil.obj.position.clone(), ry0 = foil.obj.rotation.y;
      const dst = viTriFoil(foil, scr, next.ngoai);
      const liftY = (scr.obj.userData.top || 1.0) + 0.35;
      const hi0 = V3(p0.x, liftY, p0.z), hi1 = V3(dst.P.x, liftY, dst.P.z);

      return [
        { dur: 0.52, fn: (k) => foil.obj.position.lerpVectors(p0, hi0, k) },
        {
          dur: 0.38,
          start() {
            B.laVangNt[foil.id] = next;
            foil.ngoai = next.ngoai;
            foil.obj.userData.setState(next);
          },
          fn: (k) => { foil.obj.position.lerpVectors(hi0, hi1, k); foil.obj.rotation.y = lerp(ry0, dst.ry, k); },
        },
        { dur: 0.58, fn: (k) => foil.obj.position.lerpVectors(hi1, dst.P, k) },
        { dur: 0.02, start() { foil.obj.position.copy(dst.P); foil.obj.rotation.y = dst.ry; } },
      ];
    },

    /* PRESS chọn mức trên nguồn cao thế hv_supply hoặc nguồn α alpha_src */
    press(B, s, o) {
      const it = B.items[s.item];
      if (!it || (it.kind !== 'hv_supply' && it.kind !== 'alpha_src')) return null;
      const y0 = it.home.y;
      setFocus(B, [it.id]);
      return [
        { dur: 0.22, fn: (k) => { it.obj.position.y = y0 - 0.025 * Math.sin(Math.PI * k); } },
        {
          dur: 0.02,
          start() {
            it.obj.position.y = y0;
            if (it.kind === 'alpha_src' && o && typeof o.v === 'number') B.doc(it.id, o.v, 'MeV');
            if (it.kind === 'hv_supply' && o && typeof o.v === 'number' && s.var === 'ua') {
              it.obj.userData.setPreset({ uaDat: o.v });
              const hs = B.hvNt[it.id] || (B.hvNt[it.id] = { on: false, uaKv: 0, uaDat: 5.0, ueKv: 0, polE: 0 });
              hs.uaDat = o.v;
            }
          },
        },
      ];
    },

    /* SWITCH có dur (3,0 s cho hv_supply, 4,0 s cho alpha_src): bật phát tia / mở cửa trập chạy hoạt cảnh trong dur giây rồi TỰ NGẮT AN TOÀN */
    switch(B, s, o) {
      const it = B.items[s.item];
      if (!it || (it.kind !== 'hv_supply' && it.kind !== 'alpha_src')) return null;
      const U = it.obj.userData, y0 = it.home.y;
      const intoIds = Array.isArray(s.into) ? s.into : s.into ? [s.into] : [];
      const dur = Number(s.dur) || 0;

      /* không khai dur → bật/tắt trực tiếp giữ trạng thái */
      if (!(dur > 0)) {
        const on = s.on != null ? !!s.on : !U.on;
        setFocus(B, [it.id, ...intoIds]);
        if (it.kind === 'alpha_src') {
          const from = U.shutter || 0, to = on ? 1 : 0;
          return [
            { dur: 0.32, fn: (k) => U.setShutter(lerp(from, to, k)) },
            { dur: 0.02, start() { B.switch(it.id, on); } },
          ];
        }
        return [
          { dur: 0.25, fn: (k) => { it.obj.position.y = y0 - 0.02 * Math.sin(Math.PI * k); } },
          { dur: 0.02, start() { it.obj.position.y = y0; B.switch(it.id, on); } },
        ];
      }

      /* có dur: bật → phát suốt dur giây → tự ngắt an toàn + chuyển tia/alpha sang trạng thái lưu ảnh */
      const crtId = it.kind === 'hv_supply' ? timCrt(B, s) : null;
      const scrId = it.kind === 'alpha_src' ? timMan(B, s) : null;
      const magId = it.kind === 'hv_supply' ? (its(B).find((q) => q.kind === 'magnet' && B.namChamNt[q.id] && B.namChamNt[q.id].tuThe !== 'khong') || {}).id : null;
      /* khi phát tia âm cực, cận cảnh vào chính ống phóng điện (và nam châm nếu đang ôm) để đọc rõ vạch chia mm & đạt B8 ở mọi cỡ */
      setFocus(B, crtId ? [crtId, ...(magId ? [magId] : [])] : [it.id, ...intoIds, ...(scrId ? [scrId] : [])]);

      const openSeq = it.kind === 'alpha_src'
        ? [{ dur: 0.28, start() { B.switch(it.id, true); }, fn: (k) => U.setShutter(k) }]
        : [{ dur: 0.22, fn: (k) => { it.obj.position.y = y0 - 0.02 * Math.sin(Math.PI * k); } }, { dur: 0.02, start() { it.obj.position.y = y0; B.switch(it.id, true); } }];

      const closeSeq = it.kind === 'alpha_src'
        ? [{ dur: 0.28, fn: (k) => U.setShutter(1 - k) }, { dur: 0.02, start() { B.switch(it.id, false); if (scrId && B.alphaNt[scrId] && B.alphaNt[scrId].bat) B.alpha(scrId, { ...B.alphaNt[scrId], bat: false, luuVet: true, k: 1 }); } }]
        : [{ dur: 0.22, fn: (k) => { it.obj.position.y = y0 - 0.02 * Math.sin(Math.PI * k); } }, { dur: 0.02, start() { it.obj.position.y = y0; B.switch(it.id, false); if (crtId && B.tiaNt[crtId] && B.tiaNt[crtId].bat) B.tia(crtId, { ...B.tiaNt[crtId], bat: false, luuVet: true, k: 1 }); } }];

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

  const chan = (B, s) => chanHoNt(B, s);

  return { init, dat, reset, verbs, chan };
}
