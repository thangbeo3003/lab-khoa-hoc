// BÌNH MIỆNG RỘNG làm bình phản ứng (05/12, đợt 05: E24 cốc thuỷ tinh opts.vessel, E26 cốc xốp có nắp, E27 bát sứ). Khối thật, không dán ảnh.
// Khế ước với makeVessel (kit/labset.js), như ống nghiệm: userData = { liquid, setLevel, level, h, r, rAt, y0, fullLevel, hOfFill, fillToHeight }.
// LUẬT CHUNG bình miệng rộng (FINAL E24): fill là PHẦN THỂ TÍCH (fill = 1 ↔ thể tích tới mực đầy lmax·h), mực tính theo đúng hình lòng bình (hOfFill),
// nên cùng một lượng mL cho cùng độ cao tương đối ở 2D (labset2d.js tính từ prof của ảnh) và 3D. Giáo án đổi mL ra fill bằng vessel.fillOf(mL) = mL / cap.
import * as THREE from 'three';
import { PAL, solidMat, liquidMat, contactShadow } from './materials.js';
import { makeBeaker } from './labware2.js';

const V2 = (p) => new THREE.Vector2(p[0], p[1]);
const lathe = (pts, seg = 48) => new THREE.LatheGeometry(pts.map(V2), seg);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/* Lòng bình: rAt(y) bán kính lòng ở độ cao y (đơn vị bàn), y0 đáy lòng, lmax phần chiều cao h của mực đầy. liquid: dùng lại khối chất lỏng sẵn có của món nếu có */
export function longBinh(g, { rAt, y0, h, lmax = 0.8, liquid = null }) {
  const lq = liquid || new THREE.Mesh(new THREE.BufferGeometry(), liquidMat(PAL.water, 0.55));
  lq.renderOrder = 1; lq.visible = false; if (!liquid) g.add(lq);
  const yF = h * lmax, N = 64, ys = [y0], vs = [0];
  for (let i = 1; i <= N; i++) { const y = y0 + ((yF - y0) * i) / N, yp = ys[i - 1], r = rAt((y + yp) / 2); vs.push(vs[i - 1] + Math.PI * r * r * (y - yp)); ys.push(y); }
  const V = vs[N];
  const hOfFill = (k) => { const t = clamp(k, 0, 1) * V; let i = 1; while (i < N && vs[i] < t) i++; const a = vs[i - 1], b = vs[i]; return ys[i - 1] + (ys[i] - ys[i - 1]) * (b > a ? (t - a) / (b - a) : 0); };
  const fillToHeight = (l) => {
    lq.visible = l > y0 + 0.003; if (!lq.visible) return;
    const p = [[0, y0]]; for (let i = 0; i <= 14; i++) { const y = y0 + ((l - y0) * i) / 14; p.push([Math.max(0.002, rAt(y)), y]); } p.push([0, l]);
    lq.geometry.dispose(); lq.geometry = lathe(p, 40);
  };
  const U = g.userData;
  Object.assign(U, { liquid: lq, rAt, y0, h, r: rAt(yF), fullLevel: yF, level: yF, hOfFill, fillToHeight, setLevel: (l) => { U.level = l; } });
  return U;
}

/* E24: cốc thuỷ tinh làm bình phản ứng (beaker opts.vessel): cùng thân makeBeaker của cốc khối (opts.khoi), khối chất lỏng theo lòng cốc */
export function makeCocPhanUng({ h = 0.85 } = {}) {
  const r = h * 0.36, T = 0.018, b = makeBeaker({ r, h, max: 250 }), U = b.userData;
  const rIn = r - T - 0.004, rAt = (y) => (y < 0.055 ? rIn - 0.03 * (1 - clamp((y - 0.035) / 0.02, 0, 1)) : rIn);
  longBinh(b, { rAt, y0: 0.035, h, lmax: 0.8, liquid: U.liquid });
  U.top = h;
  return b;
}

/* E27: bát sứ (chén sứ bay hơi) trắng men, đáy cầu, chân vòng thấp, mỏ rót bên trái (-x) như ảnh dish của 2D. Ø 7,5 cm, cao 3,5 cm (60 mL) */
export function makeBatSu({ rr = 0.375, h = 0.35 } = {}) {
  const { g, xi, foot, T } = voSu({ rr, h });
  longBinh(g, { rAt: (y) => Math.max(0, xi(y) - 0.004), y0: foot + T, h, lmax: 0.86 });
  g.userData.top = h;
  return g;
}
/* E40 (06/12, kho đồ F12): đĩa sứ trắng đựng mẫu rắn (kind 'dish'), cùng ảnh 2D 'dish' và cùng vỏ sứ với bát sứ. Trước là mặt kính đồng hồ thuỷ tinh, khác 2D.
   Không phải bình phản ứng: chỉ có holder (mẩu Mg, Cu, bột vun) đặt ở đáy lòng đĩa */
export function makeDiaSu({ rr = 0.45, h = 0.22 } = {}) {
  const { g, foot, T } = voSu({ rr, h, mau: 0xb9b7b1 }); /* E40: đĩa nông nhìn từ trên thấy cả lòng đĩa hứng đèn: tông thấp hơn bát (kho đồ: 0xd0cec8 lên [220], 2D [186]) */
  const holder = new THREE.Group(); holder.position.y = foot + T; g.add(holder);
  g.userData.holder = holder; g.userData.top = h;
  return g;
}
function voSu({ rr, h, mau = 0xd0cec8 }) {
  const g = new THREE.Group(), foot = 0.02, T = 0.028, H = h - foot, Ro = (rr * rr + H * H) / (2 * H), cy = foot + Ro, Ri = Ro - T;
  const xo = (y) => Math.sqrt(Math.max(0, Ro * Ro - (cy - y) ** 2)), xi = (y) => Math.sqrt(Math.max(0, Ri * Ri - (cy - y) ** 2));
  const p = [[0, foot]]; for (let i = 1; i <= 16; i++) { const y = foot + (H * i) / 16; p.push([xo(y), y]); }
  p.push([xo(h) + 0.01, h + 0.006], [xi(h) - 0.002, h + 0.004]);
  for (let i = 16; i >= 0; i--) { const y = foot + T + ((h - foot - T) * i) / 16; p.push([xi(y), y]); }
  p.push([0, foot + T]);
  const geo = lathe(p, 64), pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const y = pos.getY(i); if (y < h - 0.07) continue; const x = pos.getX(i), z = pos.getZ(i), a = Math.atan2(z, -x), f = Math.max(0, 1 - Math.abs(a) / 0.38) * ((y - (h - 0.07)) / 0.07); pos.setX(i, x - 0.05 * f * f); pos.setY(i, y - 0.008 * f); }
  geo.computeVertexNormals();
  const men = new THREE.MeshPhysicalMaterial({ color: mau, roughness: 0.3, clearcoat: 0.55, /* E40: bát, đĩa sứ 2D ~[188,188,186]; 0xf4f2ed lên 225–230 */ clearcoatRoughness: 0.25, side: THREE.DoubleSide });
  const bowl = new THREE.Mesh(geo, men); bowl.castShadow = true; bowl.receiveShadow = true;
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(rr * 0.42, rr * 0.45, foot, 40, 1, true), solidMat(0xe2ddd2, 0.85, { side: THREE.DoubleSide })); ring.position.y = foot / 2; /* chân vòng không men */
  g.add(contactShadow(rr * 1.3, 0.45), ring, bowl);
  return { g, xi, foot, T };
}

/* E26: cốc xốp cách nhiệt có nắp (nhiệt lượng kế đơn giản): thân xốp trắng đục côn, nắp xốp có lỗ cắm nhiệt kế ở giữa. Cao 10 cm, Ø miệng 7,2 cm (≈ 250 mL).
   Xốp đục: chất lỏng bên trong không nhìn thấy (như thật), nhiệt kế cắm qua nắp là thứ để đọc */
export function makeCocXop({ h = 1.0, r0 = 0.25, r1 = 0.36, nap = true } = {}) {
  const g = new THREE.Group(), T = 0.03, xop = solidMat(0xf6f5f1, 0.92), lerp = (a, b, k) => a + (b - a) * k;
  const rO = (y) => lerp(r0, r1, clamp(y / h, 0, 1)), rI = (y) => rO(y) - T;
  const body = new THREE.Mesh(lathe([[0, 0], [r0 - 0.015, 0], [r0, 0.015], [r1, h - 0.03], [r1 + 0.018, h - 0.012], [r1 + 0.018, h], [rI(h) , h], [rI(0.04), 0.04], [0, 0.04]], 56), xop);
  body.castShadow = true; body.receiveShadow = true;
  g.add(contactShadow(r0 * 1.6, 0.4), body);
  /* E40 (06/12, kho đồ F12): HAI cốc xốp lồng nhau như ảnh 2D calorimeter: vành cốc ngoài lộ một dải ngay dưới vành cốc trong */
  const yV = h - 0.11, vanh = new THREE.Mesh(new THREE.CylinderGeometry(rO(yV) + 0.03, rO(yV) + 0.026, 0.06, 56, 1, true), xop); vanh.position.y = yV; vanh.castShadow = true; g.add(vanh);
  if (nap) {
    const lid = new THREE.Group(), cap = new THREE.Mesh(new THREE.CylinderGeometry(r1 + 0.035, r1 + 0.035, 0.06, 56), xop) /* E40: nắp dày, chờm ra như ảnh 2D */, lip = new THREE.Mesh(new THREE.CylinderGeometry(rI(h) - 0.004, rI(h) - 0.01, 0.05, 48), xop);
    cap.position.y = h + 0.03; lip.position.y = h - 0.02; cap.castShadow = true;
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.035, 20), new THREE.MeshBasicMaterial({ color: 0x2b2d31 })); hole.rotation.x = -Math.PI / 2; hole.position.y = h + 0.061; /* lỗ cắm nhiệt kế */
    lid.add(cap, lip, hole); g.add(lid); g.userData.lid = lid;
  }
  longBinh(g, { rAt: (y) => rI(y) - 0.004, y0: 0.045, h, lmax: 0.8 });
  g.userData.top = h + (nap ? 0.06 : 0);
  return g;
}
