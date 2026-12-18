// E37 (06/12, chủ: "ô thế logic background 2d 3d giống nhau-rồi chất liệu thật- b k nắm rõ à- cái này nói rất rất nhiều lần r mà").
// NỀN BÀN HÌNH B Ở 3D = NỀN 2D (FINAL_DANG_BAN mục 4 "2D và 3D cùng món, cùng màu"; LOGIC_FINAL_BAN 4b.4, mã 2D: flat/labset2d.js nhánh PHONG_THUC_2D):
//   tường xanh xám #d7e6e3 → #bfd5d1, dải gạch men trắng #eef3f2 cao 30 cm sát sau mặt bàn (ô 10 cm, ron xanh xám), mép trên dải có nét tối;
//   mặt bàn đá xám xanh #6b7880 (mép sau) → #7c8990 (mép trước), cạnh trước #46525a dày 3 cm, thân tủ dưới #56636b, cánh tủ rộng 50 cm có khe tối và tay nắm thép ngắn #b9c2c7.
// Đang ở một bàn thì phòng ảnh cũ ẩn, chỉ còn bàn đó trước bức tường này (như 2D); xem cả phòng thì phòng như cũ (kit/labset.js syncScene).
// Tường và gạch tô đúng màu 2D (không bắt sáng, như nền vẽ của 2D). Mặt bàn, cạnh, thân tủ là khối thật bắt sáng, có vân (chuẩn chất liệu: bề mặt không phẳng lì).
import * as T from 'three';
import { canvasTexture } from './materials.js';
import { NEN_B2, MAU_B2 } from '../flat/nen_b2.js'; /* HT20c (18/12): nền bản 2, cùng bảng màu với 2D; &nenb=0 xem nền cũ */

const DV = 10; /* 1 đơn vị bàn = 10 cm (cốc 250 mL cao 1,0) */

/* Tường sau bàn: dải gạch 30 cm từ mặt bàn lên, trên là tường xanh xám. w: bề ngang tường, y0: đáy tường (dưới chân tủ), h: chiều cao tường */
export function makeNenB({ w = 80, y0 = -9.5, h = 42 } = {}) {
  const g = new T.Group(), gach = 30 / DV, PX = 24; /* 24 điểm ảnh mỗi đơn vị */
  const tex = canvasTexture(Math.round(w * PX / 4), Math.round(h * PX), (c, cw, ch) => {
    const yBan = ch * (1 - (0 - y0) / h), yG = yBan - gach * PX, o = PX; /* yBan: mặt bàn (y = 0) trên ảnh; ô gạch 10 cm */
    if (NEN_B2) { /* HT20c: như flat/nen_b2.js veNenB2: tường đậm hơn một nấc, gạch hạ sáng dưới tối hơn trên, ron rõ + mép gạch bắt sáng, bóng chỗ tường giáp bàn */
      const M = MAU_B2, dai = (ya, yb, c0, c1) => { const g = c.createLinearGradient(0, ya, 0, yb); g.addColorStop(0, c0); g.addColorStop(1, c1); c.fillStyle = g; c.fillRect(0, ya, cw, yb - ya); };
      c.fillStyle = M.tuong0; c.fillRect(0, 0, cw, yG); dai(yG - 8 * PX, yG, M.tuong0, M.tuong1); /* tường tối dần trong 80 cm sát dải gạch (khoảng tường thấy trong khung) */
      dai(yG, yBan, M.gach0, M.gach1);
      const ke = (d, mau) => { c.strokeStyle = mau; c.lineWidth = 1.2; c.beginPath();
        for (let y = yBan - o; y > yG + 1; y -= o) { c.moveTo(0, Math.round(y) + 0.5 + d); c.lineTo(cw, Math.round(y) + 0.5 + d); }
        for (let x = 0; x < cw; x += o) { c.moveTo(Math.round(x) + 0.5 + d, yG); c.lineTo(Math.round(x) + 0.5 + d, yBan); }
        c.stroke(); };
      ke(1, M.ronSang); ke(0, M.ron);
      c.fillStyle = M.nep; c.fillRect(0, Math.round(yG), cw, 2); c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(0, Math.round(yG) + 2, cw, 1);
      dai(yBan - 0.9 * PX, yBan, `rgba(${M.bongChan},0)`, `rgba(${M.bongChan},0.18)`);
      c.fillStyle = '#56636b'; c.fillRect(0, yBan, cw, ch - yBan); return;
    }
    let gr = c.createLinearGradient(0, 0, 0, yG); gr.addColorStop(0, '#d7e6e3'); gr.addColorStop(1, '#bfd5d1'); c.fillStyle = gr; c.fillRect(0, 0, cw, yG);
    c.fillStyle = '#eef3f2'; c.fillRect(0, yG, cw, yBan - yG);
    c.strokeStyle = 'rgba(120,150,148,0.32)'; c.lineWidth = 1.2; c.beginPath();
    for (let y = yBan - o; y > yG + 1; y -= o) { c.moveTo(0, Math.round(y) + 0.5); c.lineTo(cw, Math.round(y) + 0.5); }
    for (let x = 0; x < cw; x += o) { c.moveTo(Math.round(x) + 0.5, yG); c.lineTo(Math.round(x) + 0.5, yBan); }
    c.stroke(); c.fillStyle = 'rgba(70,96,94,0.35)'; c.fillRect(0, Math.round(yG), cw, 2);
    c.fillStyle = '#56636b'; c.fillRect(0, yBan, cw, ch - yBan); /* phần dưới mặt bàn (sau tủ, không thấy) */
  });
  tex.wrapS = T.RepeatWrapping; tex.repeat.set(4, 1);
  const tuong = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, toneMapped: false }));
  tuong.position.set(0, y0 + h / 2, 0); tuong.raycast = () => {}; g.add(tuong);
  if (NEN_B2) { /* HT20c: quầng đèn trần trên tường (tấm sáng mờ) và bóng tường đổ xuống mép sau mặt bàn (tấm tối mờ nằm trên mặt đá); không bắt chọn, không ghi độ sâu */
    const quang = canvasTexture(256, 128, (c) => { c.clearRect(0, 0, 256, 128); c.save(); c.translate(128, 36); c.scale(1, 0.6); const gr = c.createRadialGradient(0, 0, 0, 0, 0, 126); gr.addColorStop(0, 'rgba(255,255,255,0.34)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(-128, -200, 256, 400); c.restore(); });
    const tq = new T.Mesh(new T.PlaneGeometry(44, 18), new T.MeshBasicMaterial({ map: quang, transparent: true, depthWrite: false, toneMapped: false })); tq.position.set(0, 5, 0.012); /* tâm quầng cao ~90 cm trên mặt bàn: mép trên khung cận cảnh, nhạt dần xuống dải gạch như 2D */ tq.renderOrder = -2; tq.raycast = () => {}; g.add(tq);
    const bong = canvasTexture(8, 64, (c) => { c.clearRect(0, 0, 8, 64); const gr = c.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(18,24,30,0.26)'); gr.addColorStop(1, 'rgba(18,24,30,0)'); c.fillStyle = gr; c.fillRect(0, 0, 8, 64); });
    const tb = new T.Mesh(new T.PlaneGeometry(w, 1.9), new T.MeshBasicMaterial({ map: bong, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); tb.rotation.x = -Math.PI / 2; tb.position.set(0, 0.004, 0.02 + 0.95); tb.renderOrder = -1; tb.raycast = () => {}; g.add(tb);
  }
  g.userData.nenB = true;
  return g;
}

/* vân đá mịn cho mặt bàn, vân sơn mịn cho thân tủ: hạt nhỏ sáng tối quanh màu gốc (không đổi tông) */
function vanHat(n, a) {
  const t = canvasTexture(256, 256, (c) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < n; i++) { const v = 200 + Math.floor(Math.random() * 55); c.fillStyle = `rgba(${v},${v},${v},${a})`; c.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 2.2, 1 + Math.random() * 2.2); } });
  t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(4, 4); t.colorSpace = T.SRGBColorSpace; return t;
}

/* Tô lại bàn đảo (kit/room.js makeIsland, đã đổi vai) theo nền 2D hình B. Gọi SAU doiChatLieu. w, d: cỡ mặt bàn */
let VL = null;
function vl() {
  if (VL) return VL;
  const da = vanHat(5000, 0.5), son = vanHat(2600, 0.35), mat = (color, rough, map, metal = 0.05, env = 0.75) => new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal, map, envMapIntensity: env });
  return (VL = { da, son, mat, top: mat(MAU.mat, 0.86, da, 0, 0.35) /* đá mài mờ: nhám cao, phản chiếu thấp, cận cảnh không loá sáng hơn 2D (chủ 06/12 "nền sáng quá") */, than: mat(MAU.than, 0.62, son), chan: mat(MAU.chan, 0.7, null), canh: mat(MAU.canh, 0.6, son), khe: new T.MeshBasicMaterial({ color: 0x2f373d }), tay: mat(0xb9c2c7, 0.4, null, 0.6), canhTruoc: mat(MAU.canhTruoc, 0.6, da) });
}
/* dãy cánh tủ 50 cm từ x0 tới x1 ở mặt z (s: 1 trước, -1 sau), khe tối mép trái mỗi cánh, tay nắm đứng so le */
function dayCanh(g, x0, x1, z, s, V) {
  const cw = 50 / DV, n = Math.max(1, Math.round((x1 - x0) / cw)), dw = (x1 - x0) / n, H = 7.4;
  for (let i = 0; i < n; i++) {
    const x = x0 + dw * (i + 0.5);
    const p = new T.Mesh(new T.BoxGeometry(dw - 0.06, H, 0.04), V.canh); p.position.set(x, -4.2, z); g.add(p);
    const k = new T.Mesh(new T.BoxGeometry(0.05, H, 0.045), V.khe); k.position.set(x - dw / 2, -4.2, z); g.add(k);
    const t = new T.Mesh(new T.BoxGeometry(0.12, 0.9, 0.08), V.tay); t.position.set(x + (i % 2 ? -1 : 1) * (dw / 2 - 0.5), -1.2, z + s * 0.05); g.add(t); /* tay nắm thép đứng 9 cm */
  }
}
/* Bàn nối hai bên bàn đảo (mặt đá, cạnh, thân tủ, cánh): bàn chạy hết khung như 2D, không hở tường dưới mặt bàn. Không bắt chọn, không tính khung (noFit) */
export function makeBanNoi({ w, d = 6, L = 45 } = {}) {
  const V = vl(), g = new T.Group();
  [-1, 1].forEach((s) => {
    const xa = s * (w / 2), xb = s * (w / 2 + L), cx = (xa + xb) / 2;
    const top = new T.Mesh(new T.BoxGeometry(L, 0.3, d), V.top); top.position.set(cx, -0.152, 0); top.receiveShadow = true; g.add(top);
    const vien = new T.Mesh(new T.BoxGeometry(L, 0.3, 0.04), V.canhTruoc); vien.position.set(cx, -0.152, d / 2 + 0.005); g.add(vien);
    const xa2 = s * (w / 2 - 0.3), body = new T.Mesh(new T.BoxGeometry(L + 0.3, 7.8, d - 0.6), V.than); body.position.set((xa2 + xb) / 2, -4.2, 0); g.add(body);
    dayCanh(g, Math.min(xa2, xb), Math.max(xa2, xb), (d - 0.6) / 2 + 0.02, 1, V);
  });
  g.traverse((o) => { o.userData.noFit = true; o.raycast = () => {}; });
  return g;
}

export function apBanB(island, { w, d = 6 } = {}) {
  const V = vl(), mat = V.mat, da = V.da, son = V.son;
  const [top, body] = island.children; /* makeIsland: [mặt bàn, thân tủ, chân, cánh…, tay nắm…] */
  top.material = V.top; body.material = V.than;
  if (island.children[2]) island.children[2].material = V.chan;
  /* bỏ cánh + tay nắm cũ (chia 3,85 đv, tay nắm ngang thép sáng), dựng cánh 50 cm như 2D ở mặt trước và mặt sau */
  island.children.slice(3).forEach((o) => { o.visible = false; });
  const g = new T.Group(); island.add(g); g.userData.banB = true;
  const vien = new T.Mesh(new T.BoxGeometry(w + 0.02, 0.3, 0.04), V.canhTruoc); vien.position.set(0, -0.15, d / 2 + 0.005); g.add(vien); /* cạnh trước mặt bàn #46525a dày 3 cm */
  const W = w - 0.6; [1, -1].forEach((s) => dayCanh(g, -W / 2, W / 2, s * ((d - 0.6) / 2 + 0.02), s, V));
  return island;
}

/* Màu gốc của khối bắt sáng: dò để ảnh 3D ra cùng màu nền 2D dưới đèn bàn (phơi sáng 1,3). Đổi ở đây là cả lab đổi */
export const MAU = { mat: 0x6c7983 /* E39: dưới đèn bàn B (trời 0,7) mặt bàn đo ra như 2D 110–122 */, canhTruoc: 0x3a454c, than: 0x48545b, canh: 0x4b575f, chan: 0x2f373d };
