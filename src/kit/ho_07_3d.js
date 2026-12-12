// HỌ DỤNG CỤ ĐỢT 07 Ở BỘ MÁY 3D (06/12/2026, FINAL_DANG_BAN 7b G3, G4, G5; 7b.2). kit/labset.js gọi taoHo07({...H}) → { init, dat, reset, rong, verbs, chan, noiTren, thaNoi, laiTaiCho, lacPheu }.
// Cùng nghĩa với flat/ho_07_2d.js (2D) và cùng luật kit/ho_07_chung.js. H là các hàm của bộ máy 3D (setFocus, xuongBan, caoMon, hopThan, stage, host, updaters…), truyền vào
// để tệp này không giữ trạng thái riêng. Đơn vị bàn: 1 = 10 cm, y đi lên. Món: kit/ho_dung_cu_07.js.
import * as THREE from 'three';
import { makeBuretClamp } from './ho_dung_cu_06.js';
import { DEN, NOI_NUOC, LUA_XANH, val, ho07Moi, tenGoc, chip07, denBat, nuocMo, denCua, dayCua, mauDay, nhungMau, ruaDay, dotDay, chanHo07, nhacApSuat, datApSuat, khungNhin, cumBoLap, klrCuaLo, laKimLoaiKiem, noiTrenChat } from './ho_07_chung.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Z = V3(0, 0, 1), X = V3(1, 0, 0), Y = V3(0, 1, 0), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lin = (k) => k, GOC_SH = 0.32, GOC_MIN = 0.12; /* sinh hàn lắp chếch xuống 0,32 rad (≈ 18°); thoải tới 0,12 rad nếu bình hứng cao (gocSH) */

export function taoHo07(H) {
  const { setFocus, xuongBan, caoMon, hopThan, stage, host, updaters, doiChatLieu } = H;
  const its = (B) => Object.values(B.items);
  let kn = null; const khung = () => kn || (kn = khungNhin(host));
  const BX = new THREE.Box3();
  const rongMon = (it) => { if (it.rong07 == null) { hopThan(it.obj, BX); it.rong07 = BX.isEmpty() ? 0.6 : BX.max.x - BX.min.x; } return it.rong07; };

  /* ---------- tư thế theo ĐẦU món (vòng dây: đầu vòng; muôi: chén): đầu ở P, quay a quanh trục z ---------- */
  const dauOf = (it) => (it.obj.userData.tip ? it.obj.userData.tip : it.kind === 'deflag' ? V3(0, it.obj.userData.cupY, 0) : V3());
  const datDau = (it, P, a) => { it.obj.rotation.set(0, 0, a); it.obj.position.copy(P).sub(dauOf(it).clone().applyAxisAngle(Z, a)); };
  const nghi = (it) => ({ P: it.home.clone().add(dauOf(it)), a: 0 });
  const dangO = (it) => ({ P: it.obj.position.clone().add(dauOf(it).clone().applyAxisAngle(Z, it.obj.rotation.z)), a: it.obj.rotation.z });
  /* bước đi: từ tư thế lúc bắt đầu bước (hoặc from) tới to; arc: vồng lên */
  const di = (it, to, dur = 0.6, arc = 0, from = null) => ({ dur, start() { this.a = from ? (typeof from === 'function' ? from() : from) : dangO(it); this.b = typeof to === 'function' ? to() : to; },
    fn(k) { const P = this.a.P.clone().lerp(this.b.P, k); P.y += Math.sin(Math.PI * k) * arc; datDau(it, P, this.a.a + (this.b.a - this.a.a) * k); } });
  const veNghi = (it, dur = 0.6) => [di(it, () => nghi(it), dur, 0.35), { dur: 0.02, start() { it.obj.rotation.set(0, it.spec.ry || 0, 0); it.obj.position.copy(it.home); } }];
  /* điểm giữa ngọn lửa của đèn (đèn khí: 55 % chiều cao lửa; đèn cồn: trên bấc) */
  const diemLua = (T) => { const U = T.obj.userData; return T.obj.position.clone().add(V3(0, T.kind === 'burner' ? U.luaY + U.luaH * 0.5 : (U.flameY || 1.2) + 0.08, 0)); };
  const mieng = (it) => it.obj.position.clone().add(V3(0, caoMon(it), 0));
  const datLuaDen = (B, T, hex, lan) => { T.lua07 = hex || lan ? { hex: hex || null, lan: lan || null } : null; const U = T.obj.userData; if (T.kind === 'burner') U.setLua(denBat(B, T.id), hex || LUA_XANH, lan || null); else if (U.flame && U.flame.material && U.flame.material.color) { if (!U.flame.userData.c0) U.flame.userData.c0 = U.flame.material.color.clone(); if (hex) U.flame.material.color.set(hex); else U.flame.material.color.copy(U.flame.userData.c0); } };

  /* ---------- dựng ---------- */
  function init(B) {
    ho07Moi(B);
    B.denBat = (id) => denBat(B, id);
    B.dayChuaRua = (id) => !!(B.day07[id] || {}).ban;
    B.nuoc = (id, on) => { const it = B.items[id]; if (it) it.nuoc07 = !!on; };
    B.nuocMo = (id) => nuocMo(B, id);
    B.ngung = (id, k, hex) => { const it = B.items[id]; if (it && it.obj.userData.setNgung) it.obj.userData.setNgung(k, hex); };
    B.ngonLua = (id, k, hex, phu) => { const it = B.items[id]; if (!it) return; const U = it.obj.userData; if (it.kind === 'burner') { B.den07[id] = k > 0.01; it.lua07 = hex ? { hex, lan: phu || null } : null; U.setLua(k > 0.01, hex, phu); } else { it.lua07 = k > 0.01 ? { k, hex: hex ?? '#ffcf33', muoi: phu || null } : null; if (U.setLua) U.setLua(k, hex ?? '#ffcf33', phu); } };
    B.lap = (id) => B.lap07[id] || null;
    /* điểm đo cho bàn thử (cm, y đi lên; cùng nghĩa ở 2D): dau = đầu vòng dây / chén muôi, lua = giữa ngọn lửa đèn, port = đầu nhánh bình cất, shCao / shThap = hai đầu sinh hàn, mieng = miệng món */
    B.diem07 = (id, loai) => { const it = B.items[id]; if (!it) return null; const U = it.obj.userData, q = it.obj.quaternion, o = it.obj.position; let p = null;
      if (loai === 'dau') p = dangO(it).P; else if (loai === 'lua') p = diemLua(it); else if (loai === 'mieng') p = mieng(it);
      else if (loai === 'port' && U.port) p = o.clone().add(U.port.clone().applyQuaternion(q));
      else if ((loai === 'shCao' || loai === 'shThap') && U.L) p = o.clone().add(V3(loai === 'shCao' ? -U.L / 2 : U.L / 2, 0, 0).applyQuaternion(q));
      return p ? { x: p.x * 10, y: p.y * 10, z: p.z * 10 } : null; };
    B.khi = (id, k, hex) => { const it = B.items[id]; if (it && it.obj.userData.setKhi) it.obj.userData.setKhi(k, hex); }; /* khí trong bình thu khí: đậm k, màu hex */
    B.chat = (id, k, hex) => { const it = B.items[id]; if (!it) return; it.chatSet07 = true; if (it.obj.userData.setChat) it.obj.userData.setChat(clamp(+k || 0, 0, 1), hex); }; /* BM_06 (M07b): lượng & màu chất rắn trên muôi đốt */
    B.datHo07 = (moi) => dat(B, moi);
    B.anLap07 = (key) => { const ls = lapSteps(B), [a, b] = key.split('>'), cho = (id) => ls.some((s) => s.item === id) && !B.lap07[id]; return cho(a) || cho(b); }; /* ống dẫn khí tới món chưa lắp thì ẩn */
    const lapSet = new Set(lapSteps(B).map((s) => s.item));
    its(B).forEach((it) => {
      const U = it.obj.userData;
      if ((it.kind === 'hotplate' || it.kind === 'thermo') && U.setTemp && !U.setTemp07) { const f = U.setTemp; U.setTemp = (t) => { U.temp07 = t; f(t); }; U.setTemp07 = true; } /* G4.3: bộ máy biết bộ còn nóng */
      if (it.kind === 'condenser') updaters.push(() => { U.setNuoc(nuocMo(B, it.id)); });
      if ((it.kind === 'sepfunnel' || ((it.kind === 'dropfunnel' || it.kind === 'condenser') && lapSet.has(it.id))) && U.gia) updaters.push(() => giuGia(B, it)); /* BM_04 (mục 19): mọi món bộ lắp G4 không tự đứng được đều có giá đỡ ở chỗ nghỉ khi chưa lắp */
      if (it.kind === 'sepfunnel') updaters.push(() => { if (it.ngang07) catNgang(it); });
      if (it.kind === 'sideflask' && B.vessel[it.id] && (it.spec.opts || {}).solid) taoCuc(B, it);
    });
    Object.values(B.vessel).forEach((v) => { ganVatNoi(v); if (v.item.kind === 'sepfunnel') ganLop(v); });
    updaters.push((dt) => tick(B, dt));
  }
  /* giá vòng của phễu chiết đứng yên ở chỗ nghỉ khi phễu được nhấc ra (lắc, xả áp); phễu đã lắp lên cổ bình thì giá ẩn (như 2D) */
  const M1 = new THREE.Matrix4(), M2 = new THREE.Matrix4(), QH = new THREE.Quaternion(), EH = new THREE.Euler();
  function giuGia(B, it) { const G = it.obj.userData.gia, base = (it.home0 || it.home).clone(); if (it.kind === 'dropfunnel' || it.kind === 'condenser') base.y = 0; G.visible = !B.lap07[it.id]; it.obj.updateMatrix(); QH.setFromEuler(EH.set(0, it.spec.ry || 0, 0)); M2.compose(base, QH, it.obj.scale); M1.copy(it.obj.matrix).invert().multiply(M2); M1.decompose(G.position, G.quaternion, G.scale); }
  /* tư thế phễu chiết cầm tay: tâm bầu ở P, nghiêng a quanh trục z (giá ở lại) */
  const tamPheu = (F) => V3(0, F.obj.userData.giua07 || 2.3, 0);
  const datPheu = (F, P, a) => { F.obj.rotation.set(0, 0, a); F.obj.position.copy(P).sub(tamPheu(F).applyAxisAngle(Z, a)); };
  const raKhoiGia = (F) => { const P0 = F.home.clone().add(tamPheu(F)); return [P0, P0.clone().add(V3(0.6, 0.35, 0.9))]; }; /* nhấc khỏi vòng, đưa ra trước giá (9 cm ra trước, 6 cm sang phải, xa trụ giá) */
  /* MẶT THOÁNG NẰM NGANG khi phễu nghiêng, dốc ngược (lắc, xả áp): chất lỏng dựng đầy bầu (fill 1) rồi cắt bằng mặt phẳng ngang (clipping, toạ độ phòng) ở độ cao giữ đúng thể tích:
     điểm mẫu rải đều trong lòng bầu, mặt cắt ở phân vị f (phần thể tích lúc đầu). Hết động tác: bỏ cắt, trả fill. 3D không có sẵn mặt thoáng ngang khi bình xoay (2D vẽ theo phương ngang) */
  const TMP = V3();
  const longPheu = (B, F) => { const v = B.vessel[F.id]; return v ? F.obj.children.filter((c) => c.isMesh && (c === v.liquid || c.renderOrder === 3.5)) : []; }; /* lớp dưới + lớp trên (labset makeVessel topM) */
  function mauBau(F) { const U = F.obj.userData, a = U.y0, b = U.hOfFill ? U.hOfFill(1) : U.h, r0 = Math.max(...Array.from({ length: 21 }, (_, i) => U.rAt(a + ((b - a) * i) / 20))), pts = [];
    for (let i = 1; pts.length < 600 && i < 20000; i++) { const x = (((i * 0.7548776662) % 1) * 2 - 1) * r0, z = (((i * 0.5698402910) % 1) * 2 - 1) * r0, y = a + ((i * 0.6180339887) % 1) * (b - a); if (Math.hypot(x, z) < U.rAt(y)) pts.push(V3(x, y, z)); } return pts; }
  function batNgang(B, F) { const v = B.vessel[F.id]; if (!v || v.fill < 0.005 || F.ngang07) return; const pl = new THREE.Plane(V3(0, -1, 0), 0); F.ngang07 = { f: v.fill, mk: v.mixK, pts: F.mau07 || (F.mau07 = mauBau(F)), pl }; stage.renderer.localClippingEnabled = true; v.setFill(1); longPheu(B, F).forEach((m) => { m.material.clippingPlanes = [pl]; m.material.needsUpdate = true; }); catNgang(F); }
  function thoiNgang(B, F, traMix, giuFill) { const s = F.ngang07, v = B.vessel[F.id]; if (!s || !v) return; F.ngang07 = null; longPheu(B, F).forEach((m) => { m.material.clippingPlanes = null; m.material.needsUpdate = true; }); if (!giuFill) v.setFill(s.f); if (traMix) v.mix(s.mk); } /* giuFill: Làm lại giữa chừng (fill do reset đặt) */
  function catNgang(F) { const s = F.ngang07; F.obj.updateMatrixWorld(true); const ys = s.pts.map((p) => TMP.copy(p).applyMatrix4(F.obj.matrixWorld).y).sort((a, b) => a - b); s.pl.constant = ys[Math.min(ys.length - 1, Math.floor(s.f * ys.length))]; }
  /* mẩu rắn trong bình cất (opts.solid: 'carbide_lumps' đất đèn): vài cục xám đá trong lòng bình, v.solid(k) nhỏ dần */
  function taoCuc(B, it) {
    const v = B.vessel[it.id], m = new THREE.MeshStandardMaterial({ color: 0x6f7378, roughness: 0.9 });
    for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new THREE.DodecahedronGeometry(0.06 + (i % 3) * 0.015, 0), m); c.position.set(((i * 0.37) % 1 - 0.5) * 0.36, 0.05, ((i * 0.61) % 1 - 0.5) * 0.24); c.rotation.set(i, i * 1.7, i * 0.4); c.castShadow = true; v.solids.add(c); }
    v.cuc07 = [...v.solids.children];
  }
  /* G5: mẩu kim loại nổi chạy trên mặt thoáng: vatNoi(k, màu), k 1 → 0 nhỏ dần; sủi bọt quanh mẩu */
  function ganVatNoi(v) {
    let N = null, a = 0;
    const tao = () => { const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: 0xd8dde3, roughness: 0.35, metalness: 0.6 }), m = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), mat); m.scale.y = 0.55; m.castShadow = true; g.add(m);
      const bm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false }), bs = []; for (let i = 0; i < 8; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), bm); b.userData.f = i / 8; b.renderOrder = 6; g.add(b); bs.push(b); }
      g.visible = false; g.renderOrder = 5; v.o.add(g); N = { g, m, mat, bs, k: 0 };
      updaters.push((dt) => { if (!N.g.visible) return; a += dt * 1.7; const U = v.o.userData, yS = v.surfaceY() - v.o.position.y, rr = (U.rAt ? U.rAt(yS - 0.01) : v.R) * 0.55, q = Math.max(0.25, Math.cbrt(N.k));
        N.g.position.set(Math.cos(a) * rr, yS + 0.004, Math.sin(a * 1.3) * rr * 0.8); N.m.scale.set(q, q * 0.55, q); N.bs.forEach((b) => { const p = (a * 0.8 + b.userData.f) % 1, t = b.userData.f * 6.283; b.position.set(Math.cos(t) * 0.06 * q, p * 0.06, Math.sin(t) * 0.06 * q); b.visible = N.k > 0.02; }); }); };
    v.vatNoi = (k, hex) => { if (!N) tao(); N.k = clamp(+k || 0, 0, 1); N.g.visible = N.k > 0.01; if (hex != null) N.mat.color.set(hex); };
    v.vatNoiK = () => (N ? N.k : 0);
  }
  /* phễu chiết: ghi lại lớp trên (k, màu) để xả lớp dưới tới đúng ranh giới; giảm phản xạ trần nhà trên bầu nón ngửa để màu dung dịch khớp 2D */
  function ganLop(v) { const f = v.layer, lk = v.look, diu = () => longPheu(v.item.B || { vessel: { [v.item.id]: v } }, v.item).forEach((m) => { m.material.envMapIntensity = 0.35; }); diu(); v.look = (hex, op = 0.5) => { lk(hex, op); diu(); }; v.layer = (k, hex, op = 0.5) => { const op2 = Math.min(0.88, Math.max(op, 0.72)); v.top07 = k > 0.001 ? { k: Math.min(0.95, k), hex, op: op2 } : null; f(k, hex, op2); diu(); }; }

  /* ---------- bộ lắp: chỗ lắp của từng món (G4.2), chừa chỗ cho chuỗi ở bên phải bình gốc ---------- */
  const lapSteps = (B) => (B.d.steps || []).filter((s) => s.verb === 'assemble' && B.items[s.item] && B.items[s.to]);
  const gocCua = (B, id) => { let x = id, n = 0; const by = {}; lapSteps(B).forEach((s) => { by[s.item] = s.to; }); while (by[x] && n++ < 10) x = by[x]; return x; };
  /* góc sinh hàn id (G4.2): chếch xuống GOC_SH; bình hứng lắp dưới đầu ra mà cao quá thì thoải bớt cho đầu ra cao hơn miệng bình hứng 1 cm (không dưới GOC_MIN). yCao: độ cao đầu cao */
  const gocSH = (B, id, yCao) => { const L = B.items[id].obj.userData.L, s = lapSteps(B).find((q) => q.to === id), H = s && B.items[s.item]; if (!H) return GOC_SH; const yM = (H.home0 || H.home).y + caoMon(H) + 0.1; return clamp(Math.asin(clamp((yCao - yM) / L, -1, 1)), GOC_MIN, GOC_SH); };
  /* tư thế lắp của món id vào to (to ở tư thế tp): { P, rz } */
  function viTriLap(B, id, to, tp) {
    const I = B.items[id], T = B.items[to], TU = T.obj.userData, base = tp ? tp.P : T.home;
    if (I.kind === 'dropfunnel' || I.kind === 'sepfunnel') return { P: V3(base.x, base.y + caoMon(T) - 0.32, base.z), rz: 0 };
    if (I.kind === 'condenser' && TU.port) { const p = base.clone().add(TU.port), L = I.obj.userData.L, g = gocSH(B, id, p.y); return { P: p.add(V3(Math.cos(g) * L / 2, -Math.sin(g) * L / 2, 0)), rz: -g }; }
    if (T.kind === 'condenser') { const L = TU.L, rz = tp ? tp.rz : -GOC_SH, ra = base.clone().add(V3(Math.cos(rz) * L / 2, Math.sin(rz) * L / 2, 0)); return { P: V3(ra.x + 0.05, 0, base.z), rz: 0 }; }
    const re = TU.port ? base.x + TU.port.x : base.x + rongMon(T) / 2;
    return { P: V3(re + rongMon(I) / 2 + 0.3, 0, base.z), rz: 0 };
  }
  /* mọi tư thế lắp (giả sử lắp đủ) theo thứ tự việc */
  function tuTheLap(B, chi) {
    const P = {}; lapSteps(B).forEach((s) => { if (chi && !chi(s)) return; const tp = P[s.to] || null; P[s.item] = viTriLap(B, s.item, s.to, tp); }); return P;
  }
  /* chừa chỗ: bề ngang chuỗi bên phải bình gốc (gọi trong xepLop3d sau khi đo bề ngang) */
  function rong(B, rongOf) {
    B.du07 = {}; its(B).filter((it) => it.kind === 'clamp' && (it.spec.opts || {}).giu).forEach((it) => { rongOf[it.id] = 0; }); /* giá kẹp sinh hàn không chiếm chỗ của dải (cả khi bàn chưa có việc lắp) */
    const ls = lapSteps(B); if (!ls.length) return;
    const goc = [...new Set(ls.map((s) => gocCua(B, s.item)))];
    goc.forEach((g) => {
      const G = B.items[g], save = G.home.clone(); G.home.set(0, G.home.y, G.home.z); const P = tuTheLap(B);
      let re = 0; Object.entries(P).forEach(([id, p]) => { if (gocCua(B, id) !== g) return; const I = B.items[id], w = I.kind === 'condenser' ? Math.cos(p.rz) * I.obj.userData.L : rongMon(I); re = Math.max(re, p.P.x + w / 2); });
      G.home.copy(save); const du = Math.max(0, re - (rongOf[g] || 0.6) / 2); B.du07[g] = du; rongOf[g] = (rongOf[g] || 0.6) + du;
    });
  }
  /* đặt chỗ (sau xếp bàn: moi = true; sau reset: false): bình gốc + cột của nó lùi trái nửa phần chừa; bình trên bếp cùng cột đứng trên mặt bếp; giá kẹp ôm cổ bình / sinh hàn; món đã lắp ở chỗ lắp */
  function dat(B, moi) {
    const L = B.boCuc, ls = lapSteps(B), lapIds = new Set(ls.map((s) => s.item));
    if (moi && L) {
      const doi = (it) => { it.obj.position.copy(it.home); if (B.rings[it.id]) B.rings[it.id].position.set(it.home.x, it.home.y + 0.014, it.home.z); };
      Object.entries(B.du07 || {}).forEach(([g, du]) => { const k = L.cot[g]; its(B).forEach((it) => { if (it.spec.lop && !it.spec.in && ((k && L.cot[it.id] === k) || it.id === g)) { it.home.x -= du / 2; doi(it); } }); });
      its(B).forEach((it) => { if (!it.spec.lop || it.spec.in || !(B.vessel[it.id] || it.kind === 'beaker') || !(it.spec.tram === 'bo' || it.spec.tram === 'bep' || it.kind === 'sideflask' || it.kind === 'beaker')) return; const pl = its(B).find((q) => q.kind === 'hotplate' && q !== it && L.cot[q.id] && L.cot[q.id] === L.cot[it.id]); if (pl) { const PU = pl.obj.userData; it.home.y = (PU.top || 0.5) * pl.obj.scale.y; doi(it); } });
      its(B).forEach((it) => { if (it.kind === 'condenser') { it.home.y = 0.17; doi(it); } if (it.kind === 'dropfunnel' && lapIds.has(it.id)) { it.home.y = 0.2; doi(it); } if (lapIds.has(it.id)) it.home0 = it.home.clone(); });
    }
    if (!ls.length && !its(B).some((it) => it.kind === 'clamp' && it.spec.tram === 'bo')) return;
    const P = tuTheLap(B, (s) => !!B.lap07[s.item]), PA = tuTheLap(B);
    lapIds.forEach((id) => {
      const it = B.items[id], p = B.lap07[id] && P[id]; if (!it) return;
      if (p) it.home.copy(p.P); else if (it.home0) it.home.copy(it.home0);
      if (!B.seq.busy()) { it.obj.position.copy(it.home); it.obj.rotation.set(0, p ? 0 : it.spec.ry || 0, p ? p.rz : 0); }
      if (B.rings[id]) B.rings[id].position.set(it.home.x, it.home.y + 0.014, it.home.z);
    });
    /* giá kẹp của bộ: opts.giu = id sinh hàn → kẹp giữa sinh hàn (tư thế lắp); không thì kẹp cổ bình gốc cùng cột */
    its(B).filter((it) => it.kind === 'clamp' && it.spec.tram === 'bo').forEach((cl) => {
      const giu = (cl.spec.opts || {}).giu, c = giu && B.items[giu]; let y, x, z, r;
      if (c) { const p = PA[giu] || { P: c.home }; x = p.P.x; y = p.P.y; z = p.P.z; r = 0.17; }
      else { const g = its(B).find((q) => q.kind === 'sideflask' && L && L.cot[q.id] && L.cot[q.id] === L.cot[cl.id]) || its(B).find((q) => q.kind === 'sideflask' && q.spec.tram === 'bo'); if (!g) return; x = g.home.x; z = g.home.z; y = g.home.y + 1.25; r = 0.13; }
      const key = [x, y, z, r].map((q) => q.toFixed(3)).join();
      if (cl.kep07 !== key) { cl.obj.clear(); cl.obj.add(makeBuretClamp({ y: +y.toFixed(3), rKep: r, x: c ? 0.05 : 0.42, z: -0.5 })); if (B.M) doiChatLieu(cl.obj, B.M); cl.kep07 = key; }
      cl.home.set(x, 0, z); cl.obj.position.copy(cl.home); cl.obj.rotation.set(0, 0, 0);
    });
    B.pipes.forEach((p) => { if (p.rebuild) p.rebuild(); if (!B.d.pipesOff) p.show(!(B.anLap07 && B.anLap07(p.key))); else if (B.anLap07 && B.anLap07(p.key)) p.show(false); });
  }

  /* ---------- trạng thái đầu ---------- */
  function reset(B) {
    const lapCu = Object.keys(B.lap07 || {});
    ho07Moi(B); khung().hide(); B.muoiTrong = null;
    its(B).forEach((it) => {
      const U = it.obj.userData;
      if (it.kind === 'burner') { U.setLua(false); chip07(B, it.id, 'tắt'); }
      if (it.kind === 'loop') { U.setMau(null); if ((it.spec.opts || {}).chat === 'Cu') { if (it.spec.tag) B.tag(it.id, it.spec.tag); } else chip07(B, it.id, 'sạch'); it.obj.rotation.set(0, it.spec.ry || 0, 0); it.obj.position.copy(it.home); }
      if (it.kind === 'deflag') { it.chatSet07 = false; it.mauBot07 = null; U.setChat(0); U.setLua(0); it.obj.rotation.set(0, 0, 0); it.obj.position.copy(it.home); if (U.setDia) U.setDia(null); }
      if (it.kind === 'gasjar') { U.setLid(0); U.setKhi(0); U.vol = U.dungTich; }
      if (it.kind === 'condenser') { it.nuoc07 = undefined; U.setNgung(0); }
      if (it.kind === 'sepfunnel') { thoiNgang(B, it, false, true); U.setOpen(0); U.setNut(true); U.setStream(0); it.obj.rotation.set(0, 0, 0); if (B.vessel[it.id]) B.vessel[it.id].top07 = null; if (it.spec.tag) B.tag(it.id, it.spec.tag); }
      if (it.kind === 'sideflask' && U.setLua) U.setLua(0);
      if (it.kind === 'spectroscope' || it.kind === 'cobalt') { it.obj.quaternion.identity(); it.obj.rotation.set(0, it.spec.ry || 0, 0); it.obj.position.copy(it.home); }
      if (it.kind === 'lamp') datLuaDen(B, it, null);
    });
    Object.values(B.vessel).forEach((v) => { if (v.vatNoi) v.vatNoi(0); if (v.cuc07) { v.solids.clear(); v.cuc07.forEach((c) => v.solids.add(c)); } });
    dat(B, false);
    lapCu.forEach((id) => { const it = B.items[id]; if (it) { it.obj.position.copy(it.home); it.obj.rotation.set(0, it.spec.ry || 0, 0); } });
  }
  const nong = (B) => its(B).some((it) => (it.kind === 'hotplate' || it.kind === 'thermo') && (it.obj.userData.temp07 || 25) > 40);
  const chan = (B, s, o) => chanHo07(B, s, o, nong);

  /* ---------- mỗi khung: muôi đang cháy trong bình (lower): lửa theo color(B) / tam(B); hết lượt chạy thì muôi về chỗ, nắp đậy lại ---------- */
  function tick(B, dt) {
    const M = B.muoiTrong; if (!M) return;
    const S = M.S, U = S.obj.userData;
    if (!M.ve) {
      const k = M.s.tam != null ? clamp(+val(M.s.tam, B) || 0, 0, 1) : 1;
      U.setLua(k, val(M.s.color, B)); M.t += dt;
      if (k > 0.01) M.tChay = M.t;
      if (!S.chatSet07) {
        const tagTxt = (B.tagEls && B.tagEls[S.id] && B.tagEls[S.id].textContent) || '';
        if (k > 0.01) U.setChat(Math.max(0.18, 1 - M.t * 0.22));
        else if (/\bdư\b/i.test(tagTxt)) U.setChat(0.45, S.mauBot07 || '#ebd234');
        else U.setChat(0);
      }
    }
    if (!M.ve && !B.seq.busy() && (B.run ? B.run.done : M.t > 2)) {
      M.ve = true; const J = M.J, aU = U.aUp || 0;
      if (!S.chatSet07) {
        const tagTxt = (B.tagEls && B.tagEls[S.id] && B.tagEls[S.id].textContent) || '';
        const con = M.s.con != null ? clamp(+val(M.s.con, B) || 0, 0, 1) : /\bdư\b/i.test(tagTxt) ? 0.45 : 0;
        U.setChat(con, con > 0 ? S.mauBot07 || '#ebd234' : undefined);
      }
      setFocus(B, [J.id, S.id]);
      const seq = [di(S, () => ({ P: mieng(J).add(V3(0, 0.5, 0)), a: aU }), 0.6), { dur: 0.02, start() { U.setLua(0); if (U.setDia) U.setDia(null); B.chay07[S.id] = false; } }, ...veNghi(S, 0.7), { dur: 0.4, fn: (k) => J.obj.userData.setLid(1 - k) }];
      B.seq.play(seq, () => { B.muoiTrong = null; setFocus(B, [J.id, S.id]); });
    }
  }

  /* ---------- ĐỘNG TÁC (FINAL 7b.2) ---------- */
  function vaoLua(B, I, T, dur, khiGiu, a = 0.55) { /* đưa đầu món vào giữa ngọn lửa, giữ dur giây (khiGiu(k) mỗi nhịp), về chỗ */
    const F = () => diemLua(T), tren = () => ({ P: F().add(V3(-0.15, 0.55, 0)), a });
    return [di(I, tren, 0.6, 0.3), di(I, () => ({ P: F(), a }), 0.35), { dur, ease: lin, fn: (k) => { if (khiGiu) khiGiu(k); } }];
  }
  const verbs = {
    /* CHÂM / TẮT ĐÈN (G3.2): đèn khí: núm lún, lửa xanh hiện / tắt, chip "· lửa xanh" / "· tắt". Đèn cồn: mở nắp, châm; s.to = id bình có nhánh vuốt nhọn: mang đèn tới đầu nhánh,
       châm khí ở đầu ống (lửa màu s.color, muội s.muoi), mang đèn về. Tắt: đậy nắp (đèn cồn) và lửa đầu ống (s.to) tắt */
    light(B, s) {
      const it = B.items[s.item], U = it.obj.userData, on = s.on != null ? !!s.on : !denBat(B, it.id), y0 = it.home.y, T = s.to && B.items[s.to];
      setFocus(B, [it.id, ...(T ? [T.id] : [])]);
      const seq = [{ dur: 0.3, fn: (k) => { it.obj.position.y = y0 - 0.015 * Math.sin(Math.PI * k); } },
        { dur: 0.02, start() { B.den07[it.id] = on; if (it.kind === 'burner') { U.setLua(on); chip07(B, it.id, on ? 'lửa xanh' : 'tắt'); } else if (it.kind === 'lamp') { if (on) { U.capOff(0.62); U.setLit(true); } else U.capOn(); if (!T) chip07(B, it.id, on ? 'đang cháy' : 'tắt'); } } }];
      if (T && on && T.obj.userData.port) {
        const p0 = it.home.clone(), q = () => T.obj.position.clone().add(T.obj.userData.port).sub(V3(0.12, (U.flameY || 1.2) + 0.12, 0));
        seq.push({ dur: 0.9, start() { this.q = q(); }, fn(k) { it.obj.position.lerpVectors(p0, this.q, k); it.obj.position.y += Math.sin(Math.PI * k) * 0.4; } },
          { dur: 0.7, start() { B.ngonLua(T.id, 1, s.color || '#ffcf33', s.muoi || null); } },
          { dur: 0.9, start() { this.q = it.obj.position.clone(); }, fn(k) { it.obj.position.lerpVectors(this.q, p0, k); it.obj.position.y += Math.sin(Math.PI * k) * 0.4; } });
      }
      if (T && !on) seq.push({ dur: 0.3, start() { B.ngonLua(T.id, 0); } });
      seq.push({ dur: 0.3 });
      return seq;
    },
    /* NHÚNG MẪU (G3.2): lọ trên kệ xuống bàn, mở nút, nhúng đầu vòng dây (hoặc chén muôi: xúc chất, màu s.powderHex), đậy, lọ về kệ. from: id hoặc hàm (B, o) → id */
    sample(B, s, o) {
      const I = B.items[s.item], fid = (typeof s.from === 'function' ? s.from(B, o) : s.from) || (o && o.item), src = B.items[fid]; if (!I || !src) return [{ dur: 0.05 }];
      setFocus(B, [I.id, src.id]);
      const vSrc = B.vessel[src.id], xb = src.tang === 'T3' ? xuongBan(B, src) : null, seq = xb ? [...xb.down] : [], SU = src.obj.userData, muoi = I.kind === 'deflag', a = I.kind === 'loop' ? (vSrc ? 1.48 : 1.0) : muoi ? (I.obj.userData.aUp || 0) : 0;
      const tren = () => ({ P: mieng(src).add(V3(0, 0.45, 0)), a }), vao = () => ({ P: vSrc ? V3(src.obj.position.x, Math.max(src.obj.position.y + 0.16, vSrc.surfaceY() - 0.04), src.obj.position.z) : mieng(src).sub(V3(0, muoi ? 0.1 : 0.18, 0)), a });
      seq.push({ dur: 0.25, start() { if (SU.cap) SU.cap.visible = false; } }, di(I, tren, 0.7, 0.35), di(I, vao, 0.35),
        { dur: 0.5, start() { if (muoi) { const pHex = val(s.powderHex, B) || '#ebd234'; I.mauBot07 = pHex; I.chatSet07 = false; I.obj.userData.setChat(1, pHex); } else { nhungMau(B, I.id); const cM = val(s.color ?? s.tip ?? (o && o.color), B); I.obj.userData.setMau(cM != null ? cM : '#f1f1ee'); } } },
        di(I, tren, 0.35), ...veNghi(I, 0.6), { dur: 0.2, start() { if (SU.cap) SU.cap.visible = true; } });
      if (xb) seq.push(...xb.up);
      return seq;
    },
    /* ĐỐT (G3.2): đầu vòng dây / chén muôi vào lửa đèn s.tool dur giây; lửa đèn nhuộm s.color (dây bẩn: lẫn màu cũ, G3.4) rồi về xanh; s.tip đổi màu đầu dây (dây Cu phủ CuO đen). Muôi: chất chảy (s.melt), bắt cháy (lửa riêng màu
       s.color) và được giữ cháy cạnh bình thu khí (nếu bàn có) chờ việc lower. role 'prepare', không mở lượt chạy */
    flame(B, s) {
      const I = B.items[s.item], T = B.items[denCua(B, s)], dur = s.dur ?? 2, hex = val(s.color, B), tipHex = s.tip != null ? val(s.tip, B) : null; if (!I || !T) return [{ dur: 0.05 }];
      setFocus(B, [I.id, T.id]);
      if (I.kind === 'deflag') {
        const U = I.obj.userData, aF = Math.min(U.aUp || 1.5, 0.34), aW = Math.min(U.aUp || 1.5, 0.42), J = its(B).find((q) => q.kind === 'gasjar' && q.obj.visible); /* BM_06 (M07a): cầm muôi chếch nghiêng khi hơ trên đèn khí để cán 30 cm không đâm xuyên trần/trán cửa tủ hút */
        const seq = vaoLua(B, I, T, dur, (k) => { U.setChat(1, k < 0.5 ? s.powderHex || I.mauBot07 || '#ebd234' : s.melt || '#b87b1e'); if (k > 0.55) U.setLua(Math.min(1, (k - 0.55) * 3), hex); }, aF);
        seq.push({ dur: 0.02, start() { U.setLua(1, hex); B.chay07[I.id] = true; } });
        if (J) seq.push(di(I, () => ({ P: mieng(J).add(V3(-0.75, 0.25, 0)), a: aW }), 0.8, 0.25));
        return seq;
      }
      const lan = () => mauDay(B, I.id).lan;
      const seq = vaoLua(B, I, T, dur, (k) => {
        if (hex != null || lan()) datLuaDen(B, T, k < 0.92 ? hex : null, k < 0.92 ? lan() : null);
        if (tipHex != null && k > 0.35) I.obj.userData.setMau(tipHex);
      });
      seq.push({ dur: 0.02, start() { if (tipHex != null) I.obj.userData.setMau(tipHex); if (hex != null) dotDay(B, I.id, hex); datLuaDen(B, T, null); } }, ...veNghi(I, 0.6));
      return seq;
    },
    /* RỬA DÂY (G3.2): nhúng đầu vòng dây vào cốc HCl s.from, đốt trong lửa dur giây tới khi lửa không còn màu; dây sạch (chip "· sạch") */
    clean(B, s) {
      const I = B.items[s.item], T = B.items[denCua(B, s)], C = B.items[s.from], dur = s.dur ?? 2; if (!I || !T) return [{ dur: 0.05 }];
      setFocus(B, [I.id, T.id, ...(C ? [C.id] : [])]);
      const seq = [], cu = () => mauDay(B, I.id);
      if (C) seq.push(di(I, () => ({ P: mieng(C).add(V3(0, 0.4, 0)), a: 1.0 }), 0.6, 0.3), di(I, () => ({ P: mieng(C).sub(V3(0, 0.25, 0)), a: 1.0 }), 0.35), { dur: 0.45 }, di(I, () => ({ P: mieng(C).add(V3(0, 0.4, 0)), a: 1.0 }), 0.35));
      seq.push(...vaoLua(B, I, T, dur, (k) => { const m = cu(); datLuaDen(B, T, k < 0.5 && (m.mau || m.lan) ? m.mau || m.lan : null, null); }), { dur: 0.02, start() { ruaDay(B, I.id); I.obj.userData.setMau(null); datLuaDen(B, T, null); } }, ...veNghi(I, 0.6));
      return seq;
    },
    /* SOI KÍNH (G3.2, 7b.1): đưa lại đầu vòng dây (hoặc muôi đang cháy) vào lửa dur giây, kính s.item tới trước ngọn lửa phía người xem, khung nhìn hiện suốt lúc đó:
       spectroscope: vạch s.vach (nm) trên dải phổ; cobalt: lửa sau kính màu s.color. vach / color được là hàm (B) */
    view(B, s) {
      const G = B.items[s.item], T = B.items[denCua(B, s)], lid = dayCua(B, s), Lp = lid && B.items[lid], dur = s.dur ?? 2; if (!G || !T) return [{ dur: 0.05 }];
      const pho = G.kind === 'spectroscope', F = () => diemLua(T); setFocus(B, [G.id, T.id, ...(Lp ? [Lp.id] : [])]);
      let q0 = null, p0 = null; const truoc = () => { const C = B.g.worldToLocal(stage.camera.position.clone()), d = C.sub(F()).setY(0).normalize().applyAxisAngle(Y, pho ? 0.6 : 0); return { d, P: F().addScaledVector(d, 0.85) }; }; /* kính quang phổ lệch 0,6 rad khỏi hướng nhìn (vẫn chĩa vào lửa) để ngọn lửa không bị che; kính cobalt chắn thẳng trước lửa */
      const kinh = { dur: 0.7, start() { q0 = G.obj.quaternion.clone(); p0 = G.obj.position.clone(); const t = truoc(); this.q1 = new THREE.Quaternion().setFromUnitVectors(pho ? X : Z, t.d); this.p1 = t.P.clone().sub((pho ? V3(0, 0.1, 0) : V3(0, 0.39, 0)).applyQuaternion(this.q1)); },
        fn(k) { G.obj.position.lerpVectors(p0, this.p1, k); G.obj.position.y += Math.sin(Math.PI * k) * 0.3; G.obj.quaternion.slerpQuaternions(q0, this.q1, k); } };
      const m = () => (Lp ? mauDay(B, Lp.id) : { mau: null, lan: null });
      const seq = Lp ? vaoLua(B, Lp, T, 0.01, () => datLuaDen(B, T, m().mau, m().lan)) : [];
      seq.push(kinh, { dur, ease: lin, start() { datLuaDen(B, T, m().mau, m().lan); khung().show({ loai: pho ? 'pho' : 'cobalt', vach: pho ? val(s.vach, B) || [] : null, color: pho ? null : val(s.color, B), ten: tenGoc(B, G.id) }); } },
        { dur: 0.02, start() { khung().hide(); datLuaDen(B, T, null); } },
        { dur: 0.6, start() { this.a = G.obj.position.clone(); this.qa = G.obj.quaternion.clone(); }, fn(k) { G.obj.position.lerpVectors(this.a, G.home, k); G.obj.position.y += Math.sin(Math.PI * k) * 0.3; G.obj.quaternion.slerpQuaternions(this.qa, q0, k); } },
        { dur: 0.02, start() { G.obj.quaternion.copy(q0); G.obj.position.copy(G.home); } });
      if (Lp) seq.push(...veNghi(Lp, 0.6));
      return seq;
    },
    /* HẠ MUÔI (G3.2): nắp kính bình s.into[0] trượt ra, muôi đang cháy hạ vào giữa bình, đĩa chắn đậy miệng bình; lửa trong bình theo s.color (hex hoặc hàm (B)) và độ lớn s.tam (hàm (B) 0…1).
       Hết lượt chạy (hoặc 2 s nếu không mở lượt) thì muôi nhấc về chỗ, nắp đậy lại */
    lower(B, s) {
      const S = B.items[s.item], J = B.items[(s.into || [])[0] || s.to]; if (!S || !J) return [{ dur: 0.05 }];
      setFocus(B, [S.id, J.id]); const U = S.obj.userData, aU = U.aUp || 0, JU = J.obj.userData;
      const day = () => J.obj.position.y + JU.mouthY * 0.4, tren = () => ({ P: V3(J.obj.position.x, J.obj.position.y + JU.top + 0.35, J.obj.position.z), a: aU });
      return [{ dur: 0.4, fn: (k) => JU.setLid(k) }, di(S, tren, 0.6, 0.2), { dur: 0.7, start() { this.a = dangO(S); }, fn(k) { const P = this.a.P.clone(); P.y += (day() - P.y) * k; datDau(S, P, aU); if (U.setDia) { const yM = J.obj.position.y + JU.mouthY + 0.01 - P.y + U.cupY; U.setDia(yM < U.discY ? yM : null); } } },
        { dur: 0.02, start() { if (U.setDia) U.setDia(J.obj.position.y + JU.mouthY + 0.01 - day() + U.cupY); B.muoiTrong = { S, J, s, t: 0, ve: false }; } }];
    },
    /* LẮP (G4.2): món s.item từ lớp trước tới đúng chỗ trong bộ (vào s.to): phễu trên cổ bình, sinh hàn vào nhánh bình chếch xuống, bình hứng dưới đầu ra sinh hàn, món khác bên phải.
       Lắp sai thứ tự đã bị chặn ở act (chanHo07). Ống dẫn khí (pipes) giữa hai món hiện khi lắp xong */
    assemble(B, s) {
      const I = B.items[s.item], T = B.items[s.to]; if (!I || !T) return [{ dur: 0.05 }];
      setFocus(B, cumBoLap(B, s)); /* BM_01 (mục 13): lấy khung cả cụm bộ lắp để thấy trọn bình cất + bếp + sinh hàn + bình hứng */
      const tp = B.lap07[T.id] ? { P: T.home.clone(), rz: T.obj.rotation.z } : null;
      return [{ dur: 1.0, start() { this.p = viTriLap(B, I.id, T.id, tp); this.a = I.obj.position.clone(); this.r = I.obj.rotation.z; },
        fn(k) { I.obj.position.lerpVectors(this.a, this.p.P, k); I.obj.position.y += Math.sin(Math.PI * k) * 0.5; I.obj.rotation.set(0, 0, this.r + (this.p.rz - this.r) * k); } },
        { dur: 0.2, start() { B.lap07[I.id] = T.id; dat(B, false); B.pipes.forEach((q) => { if (q.rebuild) q.rebuild(); const [a0, b0] = q.key.split('>'); if ((a0 === I.id || b0 === I.id || a0 === T.id || b0 === T.id) && !(B.anLap07 && B.anLap07(q.key))) q.show(true); }); } }];
    },
    /* XẢ ÁP (G4.2, G4.5): nhấc phễu, dốc ngược, mở khoá cho khí thoát (bụi khí ở đầu cuống), khoá, đặt lại. Hết cảnh báo áp */
    vent(B, s) {
      const F = B.items[s.item], U = F.obj.userData, [P0, P1] = raKhoiGia(F); setFocus(B, [F.id]);
      return [{ dur: 0.5, start() { batNgang(B, F); }, fn: (k) => datPheu(F, P0.clone().lerp(P1, k), 0) }, { dur: 0.6, fn: (k) => datPheu(F, P1, Math.PI * 0.8 * k) }, /* BM_01 (mục 12): giữ nguyên trạng thái tách hai lớp như 2D (không ép mixK = 1 kẹt sang drain) */
        { dur: 0.6, start() { U.setOpen(1); U.setXa(true); } }, { dur: 0.2, start() { U.setOpen(0); U.setXa(false); datApSuat(B, F.id, false); } },
        { dur: 0.6, fn: (k) => datPheu(F, P1, Math.PI * 0.8 * (1 - k)) }, { dur: 0.5, fn: (k) => datPheu(F, P1.clone().lerp(P0, k), 0) },
        { dur: 0.02, start() { F.obj.rotation.set(0, F.spec.ry || 0, 0); F.obj.position.copy(F.home); thoiNgang(B, F, true); } }];
    },
    /* XẢ LỚP DƯỚI (G4.2, G4.5): tháo nút trên, mở khoá, lớp dưới chảy vào bình s.into[0] (đặt dưới cuống), DỪNG ở ranh giới hai lớp, khoá; trong phễu còn lớp trên */
    drain(B, s) {
      const F = B.items[s.item], v = B.vessel[F.id], U = F.obj.userData, tv = B.vessel[(s.into || [])[0]]; if (!v) return [{ dur: 0.05 }];
      nhacApSuat(B, F.id); setFocus(B, [F.id, ...(tv ? [tv.item.id] : [])]);
      const L = v.top07, kT = L ? L.k : 0, f0 = v.fill, f1 = f0 * kT, dv = (f0 - f1) * v.cap, hex = '#' + v.liquid.material.color.getHexString(), opB = v.liquid.material.opacity || 0.6, seq = [];
      const tip = () => F.obj.position.clone().add(U.tip); let tvHome = null, tvIn = null, g0 = 0;
      if (tv) seq.push({ dur: 0.6, start() { tvHome = tv.o.position.clone(); const t = tip(); tvIn = Math.hypot(t.x - tvHome.x, t.z - tvHome.z) > 0.15 ? V3(t.x, tvHome.y, t.z) : tvHome.clone(); }, fn: (k) => { tv.o.position.lerpVectors(tvHome, tvIn, k); tv.o.position.y += Math.sin(Math.PI * k) * 0.3; } });
      seq.push({ dur: 0.3, start() { U.setNut(false); } }, { dur: 0.3, fn: (k) => U.setOpen(k) },
        { dur: Math.min(3, 0.8 + dv * 0.02), ease: lin, start() { g0 = tv ? tv.fill : 0; if (tv && tv.fill < 0.01) tv.look(hex, opB); }, fn: (k) => { const f = f0 + (f1 - f0) * k; if (L && f > 1e-4) { v.topK = Math.min(0.995, f1 / f); v.paint(); } v.setFill(f); if (tv) tv.setFill(Math.min(1, g0 + tv.fillOf(dv) * k)); const t = tip(), yb = tv ? tv.surfaceY() : 0; U.setStream(Math.max(0.05, t.y - yb), hex); } },
        { dur: 0.25, start() { U.setStream(0); U.setOpen(0); if (L) { v.layer(0); v.look(L.hex, L.op ?? 0.5); v.setFill(f1); } } });
      if (tv) seq.push({ dur: 0.6, fn: (k) => { tv.o.position.lerpVectors(tvIn, tvHome, k); tv.o.position.y += Math.sin(Math.PI * k) * 0.3; } });
      return seq;
    },
  };
  /* LẮC PHỄU CHIẾT (G4.5): verb shake, item = phễu chiết: nhấc, lắc đảo dur giây (hai lớp trộn đục rồi tách lại), đặt lại; sau lắc phễu có áp (chip "· chưa xả áp") tới khi vent */
  function lacPheu(B, s, o) {
    const F = B.items[s.item], v = B.vessel[F.id], [P0, P1] = raKhoiGia(F), dur = s.dur || 1.5; nhacApSuat(B, F.id); setFocus(B, [F.id]);
    return [{ dur: 0.5, start() { batNgang(B, F); }, fn: (k) => datPheu(F, P0.clone().lerp(P1, k), 0) },
      { dur, ease: lin, fn: (k) => { const w = Math.sin(k * Math.PI * 2 * Math.max(3, Math.round(dur * 2))), e = Math.min(1, k * 6, (1 - k) * 6); datPheu(F, P1, 0.5 * w * e); if (v && v.topK) v.mix(Math.min(1, k * 4)); if (s.during) s.during(B, o, k); } },
      { dur: 0.5, start() { datApSuat(B, F.id, true); }, fn: (k) => datPheu(F, P1.clone().lerp(P0, k), 0) },
      { dur: 0.02, start() { F.obj.rotation.set(0, F.spec.ry || 0, 0); F.obj.position.copy(F.home); thoiNgang(B, F, false); } },
      { dur: 1.0, ease: lin, fn: (k) => { if (v && v.topK) v.mix(1 - k); } }];
  }
  /* ĐUN TẠI CHỖ (7b.1 G4): bình đứng trên bếp trong bộ (cùng cột với bếp) thì không nhấc: bếp bật tới nhiệt độ, giữ bật (role 'start'); trả null nếu không phải ca này */
  function laiTaiCho(B, s, o) {
    const v = B.vessel[s.vessel], P = B.items[s.item]; if (!v || !P || P.kind !== 'hotplate' || !(v.item.spec.tram === 'bo' || v.item.kind === 'sideflask')) return null; /* chỉ bình của bộ (như dat: bình đặt lên mặt bếp) */
    const L = B.boCuc, cung = L && L.cot[P.id] && L.cot[P.id] === L.cot[v.item.id], tren = Math.hypot(v.item.home.x - P.home.x, v.item.home.z - P.home.z) < 0.35;
    if (!cung && !tren) return null;
    const ref = (B.d.ref || {})[s.var] ?? 25, from = B.st[s.id] ? B.level[s.var] : ref, to = typeof o.v === 'number' ? o.v : s.temp ?? 250;
    setFocus(B, [v.item.id, P.id]);
    return [{ dur: 0.3, fn: (k) => { P.obj.position.y = P.home.y - 0.01 * Math.sin(Math.PI * k); } }, { dur: 1.0, ease: lin, start() { P.obj.userData.setTemp(to); }, fn: (k) => { if (s.show) s.show(B, from + (to - from) * k); } }];
  }
  const noiTren = (S, v) => noiTrenChat(S, v);
  function thaNoi(v, obj, S) { if (obj.parent) obj.parent.remove(obj); if (v.vatNoi) v.vatNoi(1, S.color != null ? S.color : 0xd8dde3); }
  /* cảnh báo không chặn trước động tác: rót từ phễu chiết còn áp (G4.5) */
  const canh = (B, s) => { if (s.verb === 'pour' && s.item && B.items[s.item] && B.items[s.item].kind === 'sepfunnel') nhacApSuat(B, s.item); };
  return { init, dat, reset, rong, verbs, chan, canh, lacPheu, laiTaiCho, noiTren, thaNoi, klrCuaLo, laKimLoaiKiem, DEN };
}
