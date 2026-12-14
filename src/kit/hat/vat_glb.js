// BỘ MÁY DẠNG MÔ HÌNH HẠT · VẬT THẬT GLB CHO 3D (LOGIC_FINAL_MO_HINH_HAT mục 4.9, TK3 12/12/2026). Vật dựng bằng Blender (tools/dung_hat_vat_glb.py), không tải ngoài.
// Cảnh vật thật của khoảnh khắc (spec = canh.khoanh.vat: { cam, tiLe, ds: [{ id, glb, p, quay, s, tt, dich, xoayZ, co, an }] }) vẽ vào khung vật `o` (điểm ảnh CSS)
//   bằng ô cắt (scissor) của cùng renderer, máy phối cảnh đúng cam (cùng phép chiếu với kit/hat/bong_bong.js chieuVat và máy Blender của ảnh 2D).
// Vật trong suốt (cốc, nước, kính lúp, bầu đèn) đổi transmission → độ trong (opacity) khi nạp: three không vẽ vật transmission sau vật transmission khác
//   (tinh thể muối trong cốc sẽ biến mất) — luật mục 5. Trạng thái đổi theo TÊN NÚT (cùng hệ số với Blender):
//   nen_than/nen_bac/nen_vung (chay m: thân cao × (1 − 0,62 m), vũng × m; bep e: thân (1 + 0,35 e, 1 − 0,45 e)), bep_cuon (nong), den_toc + den_quang (sang),
//   coc_nuoc (nuoc 0/1), muoi_a/muoi_b (vo v: dời ∓ 0,3 v, nghiêng ± 0,2 v rad).
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { trucMay } from './du_lieu.js';

const GOC = new URL('../../../assets/models/h10_lien_ket_ion/', import.meta.url);
const KHO = new Map(); /* glb → { scene | null, cho: Promise, loi } */
const bd = new GLTFLoader();
export const THOI_GIAN_NAP = {}; /* glb → ms (đo thời gian tải GLB) */
/* Vật liệu sau khi nạp: transmission → opacity; vật liệu phát sáng giữ màu để đổi cường độ theo trạng thái */
function chuanHoa(root) {
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.userData.goc = { p: o.position.clone(), s: o.scale.clone(), r: o.rotation.clone() };
    const m = o.material; if (!m || m.userData.daChuan) return; m.userData.daChuan = true; m.toneMapped = false;
    const ten = m.name || '';
    if (m.transmission > 0 || /thuy_tinh|nuoc/.test(ten)) {
      const nuoc = /nuoc/.test(ten), muoi = /muoi/.test(ten);
      m.transmission = 0; m.transparent = true; m.depthWrite = muoi; m.side = muoi ? T.FrontSide : T.DoubleSide;
      if (muoi) { m.roughness = 0.22; m.opacity = 0.8; m.color.set('#e3e8e9');
        m.envMapIntensity = 0.45; m.clearcoat = 0.4; m.clearcoatRoughness = 0.13;
        o.renderOrder = -1; } /* Vẽ tinh thể trước kính và nước để thấy hạt khi rơi vào cốc */
      else { m.opacity = nuoc ? 0.42 : 0.23; m.roughness = 0.07; m.envMapIntensity = 1.1;
        m.color.set(nuoc ? '#6699b9' : '#8399ae'); }
    }
    if (/cuon_nung/.test(ten)) { m.emissive.setRGB(1, 0.28, 0.05); m.userData.phat = 'nong'; }
    if (/day_toc/.test(ten)) { m.emissive.setRGB(1, 0.72, 0.32); m.userData.phat = 'sang'; }
    if (/quang_den/.test(ten)) { m.transparent = true; m.depthWrite = false; m.emissive.setRGB(1, 0.82, 0.45); m.userData.phat = 'quang'; }
  });
  return root;
}
/* Nạp một GLB (một lần); trả scene gốc nếu đã có, không thì null và bắt đầu tải */
export function napGlb(glb) {
  let k = KHO.get(glb);
  if (!k) {
    const t0 = performance.now(); k = { scene: null, loi: '' }; KHO.set(glb, k);
    k.cho = bd.loadAsync(new URL(glb + '.glb', GOC).href).then((g) => { k.scene = chuanHoa(g.scene); THOI_GIAN_NAP[glb] = Math.round(performance.now() - t0); }).catch((e) => { k.loi = String(e.message || e); });
  }
  return k.scene;
}
export const choNap = (ds) => Promise.all(ds.map((g) => { napGlb(g); return KHO.get(g).cho; }));
/* Bản sao một vật (vật liệu dùng chung) */
export function banSao(glb) { const s = napGlb(glb); if (!s) return null; const c = s.clone(true); c.traverse((o) => { if (o.isMesh) o.userData.goc = { p: o.position.clone(), s: o.scale.clone(), r: o.rotation.clone() }; }); return c; }

const DEG = Math.PI / 180;
/* Đổi trạng thái theo tên nút (cùng hệ số với tools/dung_hat_vat_glb.py ap_trang_thai) */
export function apTrangThai(g, tt = {}) {
  const m = tt.chay || 0, e = tt.bep || 0, v = tt.vo || 0, f = (1 - 0.62 * m) * (1 - 0.45 * e);
  g.traverse((o) => {
    const goc = o.userData.goc; if (!goc) return; const n = o.name || '';
    if (n.startsWith('nen_than')) o.scale.set(goc.s.x * (1 + 0.35 * e), goc.s.y * f, goc.s.z * (1 + 0.35 * e));
    if (n.startsWith('nen_bac')) o.position.y = goc.p.y + 7 * f - 7;
    if (n.startsWith('nen_vung')) { const s = Math.max(0.001, m); o.scale.set(goc.s.x * s, goc.s.y, goc.s.z * s); o.visible = m > 0.02; }
    if (n.startsWith('coc_nuoc')) o.visible = tt.nuoc === undefined ? true : !!tt.nuoc;
    if (n.startsWith('muoi_a')) { o.position.x = goc.p.x - 0.3 * v; o.rotation.z = goc.r.z + 0.2 * v; }
    if (n.startsWith('muoi_b')) { o.position.x = goc.p.x + 0.3 * v; o.rotation.z = goc.r.z - 0.2 * v; }
    const mt = o.material; if (!mt || !mt.userData.phat) return;
    if (mt.userData.phat === 'nong') mt.emissiveIntensity = 0.15 + 3.2 * (tt.nong || 0);
    if (mt.userData.phat === 'sang') mt.emissiveIntensity = 7 * (tt.sang || 0);
    if (mt.userData.phat === 'quang') { mt.opacity = 0.22 * (tt.sang || 0); mt.emissiveIntensity = 2.5 * (tt.sang || 0); o.visible = (tt.sang || 0) > 0.02; }
  });
}
/* Đặt một vật theo mục spec: chỗ p + dich, Euler XYZ (quay + xoayZ), cỡ s × co */
export function datVat(g, v) {
  const d = v.dich || [0, 0, 0], q = v.quay || [0, 0, 0];
  g.position.set(v.p[0] + d[0], v.p[1] + d[1], v.p[2] + d[2]); g.rotation.set(q[0] * DEG, q[1] * DEG, (q[2] + (v.xoayZ || 0)) * DEG, 'XYZ'); g.scale.setScalar((v.s ?? 1) * (v.co ?? 1));
  apTrangThai(g, v.tt || {}); g.visible = !v.an;
}
/* bóng mềm dưới vật (2D có bóng Cycles trên mặt hứng bóng) */
let TX_BONG = null;
function bongMem() {
  if (!TX_BONG) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(0,0,0,0.42)'); g.addColorStop(0.5, 'rgba(0,0,0,0.16)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    TX_BONG = new T.CanvasTexture(c); TX_BONG.colorSpace = T.SRGBColorSpace;
  }
  const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: TX_BONG, transparent: true, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = -1; return m;
}
const BAY = new Set(['kinh_lup', 'bua']); /* vật lơ lửng: bóng nhạt trên mặt đất */

/* Cảnh vật thật cho 3D. ve(spec, o, W, H, env): vẽ vào khung o (CSS px, gốc trái trên của canvas W × H). Trả true nếu mọi GLB đã nạp */
export function taoCanhVat(renderer) {
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 600);
  sc.add(new T.HemisphereLight('#ffffff', '#c9d0d6', 1.1)); const den = new T.DirectionalLight('#ffffff', 1.6); den.position.set(-6, 14, 9); sc.add(den);
  const cache = new Map();
  const api = {
    scene: sc, camera: cam,
    ve(spec, o, W, H, env) {
      if (!spec || !o || !(o.w > 4)) return false;
      const t = trucMay(spec.cam), c = spec.cam, tam = c.tam || [0, 0, 0];
      cam.fov = c.fov || 30; cam.aspect = o.w / o.h; cam.position.set(tam[0] + t.truoc[0] * c.dist, tam[1] + t.truoc[1] * c.dist, tam[2] + t.truoc[2] * c.dist); cam.up.set(0, 1, 0); cam.lookAt(tam[0], tam[1], tam[2]); cam.updateProjectionMatrix();
      let du = true; const dung = new Set();
      for (const v of spec.ds) {
        const k = spec.canh + ':' + v.id + ':' + v.glb; let e = cache.get(k);
        if (!e) { const g = banSao(v.glb); if (!g) { du = false; continue; } const b = bongMem(); b.userData.loai = 'bong'; const nhom = new T.Group(); nhom.add(g); sc.add(nhom, b); g.traverse((x) => { x.userData.loai = 'vat_that'; }); e = { g, b }; cache.set(k, e);
          const hop = new T.Box3().setFromObject(g), r = Math.max(hop.max.x - hop.min.x, hop.max.z - hop.min.z); e.rb = r * 0.75 + 0.4; }
        dung.add(k); datVat(e.g, v);
        const bay = BAY.has(v.glb) || (v.dich && v.dich[1] > 0.5), s = (v.s ?? 1) * (v.co ?? 1);
        e.b.visible = !v.an && v.glb !== 'day_k4' && !(spec.canh==='k5' && v.id==='muoi'); e.b.position.set(e.g.position.x, bay ? 0.02 : v.p[1] + 0.02, e.g.position.z); e.b.scale.setScalar(e.rb * s * (bay ? 1.1 : 1)); e.b.material.opacity = bay ? 0.35 : 1;
      }
      for (const [k, e] of cache) { const h = dung.has(k); if (!h) { e.g.visible = false; e.b.visible = false; } }
      sc.environment = env || null;
      const giuVp = new T.Vector4(); renderer.getViewport(giuVp); const ac = renderer.autoClear;
      renderer.setScissorTest(true); renderer.setScissor(o.l, H - o.b, o.w, o.h); renderer.setViewport(o.l, H - o.b, o.w, o.h);
      renderer.autoClear = false; renderer.clearDepth(); renderer.render(sc, cam);
      renderer.autoClear = ac; renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H);
      return du;
    },
    /* H12: vật đang hiện của cảnh vật thật */
    vatSan() { const ds = []; sc.traverse((o) => { if (!o.isMesh) return; for (let x = o; x; x = x.parent) if (!x.visible) return; ds.push({ loai: o.userData.loai || 'la', ten: o.name || 'vat' }); }); return ds; },
    an() { for (const e of cache.values()) { e.g.visible = false; e.b.visible = false; } },
  };
  return api;
}
