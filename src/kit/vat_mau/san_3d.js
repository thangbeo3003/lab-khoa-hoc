// BỘ MÁY VẬT MẪU · SÂN KHẤU 3D: vật tách mảnh có tên (GLB từ Blender), chất liệu mô nướng, bấm mảnh, lại gần, tách rời, vỏ ngoài mờ dần, hạt chảy theo đường khai.
// Bài chỉ đưa một bản KHAI (K), xem kiem_khai.js. Cùng giao kèo với san_2d.js. Bài mốc: lessons/s11_tuan_hoan (tim 11-23).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../../../vendor/meshoptimizer/meshopt_decoder.module.js';
import { createStage } from '../stage.js';
import { TOI, veNen } from './nen.js';
import { khoi3D, HINH } from './hinh_hat.js';
import { taoNhanChi, O } from './nhan_chi.js';
import { theoVung } from './vung_trong.js';

/* tệp của mỗi vật: <vật>.glb + <vật>_mau.webp (vân màu) + <vật>_noi.webp (vân nổi); vỏ ngoài (nếu khai K.vo): <tệp>.glb + hai vân */
export async function napHinh3D(K) {
  const L = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder) /* tệp vật mẫu nén bằng tools/vat_mau_nen.cjs; tệp chưa nén vẫn nạp được */, TL = new THREE.TextureLoader(), VAT = K.vat, NHA = K.nha;
  const van = (ten, mau) => TL.loadAsync(new URL(ten + '.webp', NHA).href).then((t) => { t.flipY = false; t.colorSpace = mau ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; return t; });
  const coVan = (v) => !K.coVan || !!K.coVan(v); /* vật chưa nướng vân: K.coVan(v) = false, dùng chất liệu bóng ướt vatLieuUot */
  const vo = K.vo ? [L.loadAsync(new URL(K.vo.tep + '.glb', NHA).href), van(K.vo.tep + '_mau', 1), van(K.vo.tep + '_noi')] : [null, null, null];
  const [r, vs, ngoai, nm, nn] = await Promise.all([Promise.all(VAT.map((v) => L.loadAsync(new URL(v + '.glb', NHA).href))), Promise.all(VAT.map((v) => (coVan(v) ? Promise.all([van(v + '_mau', 1), van(v + '_noi')]) : null))), ...vo]);
  const o = Object.fromEntries(VAT.map((v, i) => [v, r[i].scene])); o.them = { van: Object.fromEntries(VAT.map((v, i) => [v, vs[i] ? { map: vs[i][0], normalMap: vs[i][1] } : null])), ngoai: ngoai ? ngoai.scene : null, vanNgoai: ngoai ? { map: nm, normalMap: nn } : null }; return o;
}
/* Chất liệu mô: vân màu + vân nổi nướng từ Blender, bề mặt bóng ướt. Màu chức năng tô thêm lên nền mô trong shader, giữ nguyên chi tiết của vân.
   so = { nham, to, L }: độ nhám, mức tô màu chức năng (0 = không tô), độ sáng chuẩn của vân; phải trùng bảng dùng khi render ảnh 2D. */
export function vatLieuMo(van, so) {
  const k = so, U = { tint: { value: new THREE.Color(1, 1, 1) }, amt: { value: k.to }, mo: { value: 0 }, L: { value: k.L } };
  const m = new THREE.MeshPhysicalMaterial({ map: van.map, normalMap: van.normalMap, normalScale: new THREE.Vector2(0.85, 0.85), roughness: k.nham, clearcoat: k.uot ?? 0.6, clearcoatRoughness: 0.2, side: THREE.DoubleSide }); if (k.sang) m.color.setScalar(k.sang); /* tuỳ chọn: hạ sáng cả loại mô, dùng khi mô nhạt màu bị cháy trắng ở 3D; sau đó cân lại màu 2D */
  m.onBeforeCompile = (sh) => { sh.uniforms.uTint = U.tint; sh.uniforms.uXam = { value: TOI ? new THREE.Color(0.05, 0.04, 0.055) : new THREE.Color(0.50, 0.54, 0.62) }; /* phần lùi lại khi xem gần: nền tối thì chìm vào tối */ sh.uniforms.uAmt = U.amt; sh.uniforms.uMo = U.mo; sh.uniforms.uL = U.L;
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'uniform vec3 uTint; uniform vec3 uXam; uniform float uAmt; uniform float uMo; uniform float uL;\nvoid main() {').replace('#include <map_fragment>', `#include <map_fragment>
      { float l = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)); float d = clamp(l / uL, 0.35, 1.8);
        diffuseColor.rgb = mix(diffuseColor.rgb, uTint * d, uAmt); diffuseColor.rgb = mix(diffuseColor.rgb, uXam * (0.5 + 0.22 * min(d, 1.3)), uMo); }`); };
  m.userData.U = U; m.userData.to = k.to; m.userData.uot = k.uot ?? 0.6; /* tuỳ chọn uot: lớp bóng ướt; mặt khô như đất, lá thì hạ xuống (trùng T.UOT của bản khai Blender) */ return m;
}
/* Mô bóng ướt cho vật CHƯA nướng vân: màu của mảnh + loang hai tầng + gợn bề mặt tính ngay trong shader, để không phẳng như nhựa. Cùng bộ số tô màu (U) với vatLieuMo. */
export function vatLieuUot(mau, so) {
  const U = { tint: { value: new THREE.Color(1, 1, 1) }, amt: { value: 0 }, mo: { value: 0 }, L: { value: so.L } }, m = new THREE.MeshPhysicalMaterial({ color: mau, roughness: so.nham, clearcoat: 0.6, clearcoatRoughness: 0.2, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, { uTint: U.tint, uAmt: U.amt, uMo: U.mo, uXam: { value: TOI ? new THREE.Color(0.05, 0.04, 0.055) : new THREE.Color(0.50, 0.54, 0.62) } });
    sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying vec3 vTho;\nvoid main() {').replace('#include <begin_vertex>', '#include <begin_vertex>\n  vTho = position;');
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', `varying vec3 vTho; uniform vec3 uTint; uniform vec3 uXam; uniform float uAmt; uniform float uMo;
float bam(vec3 p) { p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float loang(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(bam(i), bam(i + vec3(1,0,0)), f.x), mix(bam(i + vec3(0,1,0)), bam(i + vec3(1,1,0)), f.x), f.y), mix(mix(bam(i + vec3(0,0,1)), bam(i + vec3(1,0,1)), f.x), mix(bam(i + vec3(0,1,1)), bam(i + vec3(1,1,1)), f.x), f.y), f.z); }
float gon(vec3 p) { return 0.55 * loang(p * 11.0) + 0.30 * loang(p * 34.0) + 0.15 * loang(p * 96.0); }
void main() {`).replace('#include <map_fragment>', `#include <map_fragment>
      { float d = 0.44 + 0.52 * smoothstep(0.18, 0.82, gon(vTho)); diffuseColor.rgb = mix(diffuseColor.rgb * d, uTint * d, uAmt); diffuseColor.rgb = mix(diffuseColor.rgb, uXam * (0.5 + 0.22 * d), uMo); }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float h = gon(vTho) * 0.010; vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition); vec3 r1 = cross(py, normal), r2 = cross(normal, px); float dt = dot(px, r1); vec3 gr = sign(dt) * (dFdx(h) * r1 + dFdy(h) * r2); normal = normalize(abs(dt) * normal - gr); }`); };
  m.customProgramCacheKey = () => 'uot'; m.userData.U = U; m.userData.to = 0; return m;
}
const KHONG_NHIP = { CHU_KI: 1, hinhThe: () => null }; /* bài không có nhịp (không khai K.dongHo): đồng hồ chỉ để hạt chảy */
export function taoSan3D(host, hinh, K) {
  const { vat: VAT, MANH, MAT_NA, KHUNG, RA, toaDo, TUYEN } = K, HAT_TOI_DA = K.hatToiDa || 260, DH = K.dongHo || KHONG_NHIP, NAP = K.nap || null, CAT = K.cat || null;
  const stage = createStage(host, { smooth: true, oversample: 1.25 }), { scene } = stage;
  { const c = document.createElement('canvas'); c.width = 512; c.height = 320; veNen(c.getContext('2d'), 512, 320);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; scene.background = t; }
  stage.renderer.toneMappingExposure = 0.95; stage.renderer.shadowMap.enabled = false;
  { const den = (mau, k, x, y, z) => { const d = new THREE.DirectionalLight(mau, k); d.position.set(x, y, z); scene.add(d); }; den(0xfff3e8, 1.5, -2.2, 3.2, 3.6); den(0xffe1d6, 0.9, 2.8, 1.4, -2.4); den(0xffeee6, 1.6, 0.8, -2.2, 3.2); if (TOI) { den(0xffd9cc, 1.5, -3, 1.6, -2.6); den(0xff9a8a, 0.9, 3.2, -0.6, -1.8); } } /* đèn chính + đèn viền: bề mặt ướt mới có điểm sáng */
  const tim = {};
  VAT.forEach((v) => {
    const goc = new THREE.Group(), manh = {}; goc.add(hinh[v]); hinh[v].updateMatrixWorld(true);
    hinh[v].traverse((o) => { if (!o.isMesh) return; const id = o.name in MANH[v] ? o.name : o.parent.name in MANH[v] ? o.parent.name : null; if (!id) { console.warn('Mảnh lạ', v, o.name); return; }
      o.userData.id = id; o.userData.c0 = o.material.color.clone(); const vn = hinh.them?.van[v];
      if (vn) { o.userData.taoVL = () => vatLieuMo(vn, K.MO_SO[K.loaiMo(v, id)]); o.material = o.userData.taoVL(); } else if (K.coVan) { o.userData.taoVL = () => vatLieuUot(o.userData.c0, K.MO_SO[K.loaiMo(v, id)]); o.material = o.userData.taoVL(); } else o.material = o.material.clone();
      (manh[id] ||= []).push(o); });
    const hat = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0125, 14, 10), new THREE.MeshStandardMaterial({ roughness: 0.28 }), HAT_TOI_DA);
    hat.setColorAt(0, new THREE.Color(1, 1, 1)); hat.frustumCulled = false; hat.count = 0; hat.renderOrder = 2; goc.add(hat);
    /* bài có nhiều loại hạt (K.hinhHat): mỗi hình một lưới riêng, cùng chỗ với lưới viên tròn */
    const hats = { tron: hat }; if (K.hinhHat) HINH.forEach((ten) => { if (ten === 'tron') return; const m = new THREE.InstancedMesh(khoi3D(THREE, ten, 0.0125), new THREE.MeshStandardMaterial({ roughness: 0.42, color: 0xa8a8a8 }), HAT_TOI_DA); m.setColorAt(0, new THREE.Color(1, 1, 1)); m.frustumCulled = false; m.count = 0; m.renderOrder = 2; goc.add(m); hats[ten] = m; });
    if (K.hinhHat) hat.material.color.setHex(0xa8a8a8); goc.visible = false; scene.add(goc);
    /* bộ dò điểm bấm tính cả vật đang ẩn: mảnh ẩn thì không nhận tia, để không chắn mảnh thấy được phía sau */
    const hienRa = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
    Object.entries(manh).forEach(([id, ds]) => ds.forEach((o) => { o.raycast = function (r, kq) { if (!hienRa(this)) return; const n = kq.length, P = this.userData.catVung; THREE.Mesh.prototype.raycast.call(this, r, kq); if (P) for (let i = kq.length - 1; i >= n; i--) if (P.some((f) => f.distanceToPoint(kq[i].point) < 0)) kq.splice(i, 1); }; stage.pickable(o, v + '|' + id); }));
    tim[v] = { goc, manh, hat, hats };
  });
  /* mảnh chung hai nửa (ben = 0) của vật có khai mặt cắt K.cat: nhân đôi, mỗi bản cắt một phía theo mặt phẳng qua vách; chỉ hiện khi đang tách */
  stage.renderer.localClippingEnabled = true;
  const chung = [], P0 = CAT ? new THREE.Vector3(...toaDo(CAT.vat, CAT.u, CAT.v)) : null, PN = CAT ? new THREE.Vector3(CAT.dv, CAT.du, 0).normalize() : null;
  if (CAT) Object.entries(tim[CAT.vat].manh).forEach(([id, ds]) => { if (MANH[CAT.vat][id].ben !== 0) return; ds.forEach((o) => { const b = [-1, 1].map((k) => { const c = o.clone(), f = new THREE.Plane(); c.material = o.userData.taoVL ? o.userData.taoVL() : o.material.clone(); c.userData = { c0: o.userData.c0 }; delete c.userData.pickId; c.material.clippingPlanes = [f]; c.visible = false; o.parent.add(c); return { c, f, k }; }); chung.push({ o, b }); }); });
  /* vỏ ngoài (vật nguyên vẹn, K.vo): hiện trước khi mở vật; co dãn nhẹ theo đồng hồ của bài */
  const VO = K.vo || null, ngoai = (VO && hinh.them?.ngoai) || null, NG = { dich: 0, a: 0, t: 0 };
  if (ngoai) { const vl = new THREE.MeshPhysicalMaterial({ ...hinh.them.vanNgoai, normalScale: new THREE.Vector2(1.1, 1.1), roughness: 0.36, clearcoat: 0.65, clearcoatRoughness: 0.16, emissive: 0xffffff, emissiveMap: hinh.them.vanNgoai.map, emissiveIntensity: 0.1 }); /* tự sáng nhẹ theo vân: mô thịt cho ánh sáng đi xuyên, chỗ khuất không đen kịt */
    const ong = (r, g2, b) => new THREE.MeshPhysicalMaterial({ color: new THREE.Color().setRGB(r, g2, b), roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.12, envMapIntensity: 0.6 }), VLM = Object.fromEntries(Object.entries(VO.ong || {}).map(([ten, c]) => [ten, ong(...c)])); /* ống nổi trên vỏ (mạch): lưới có tên riêng trong GLB, màu khai ở K.vo.ong */
    ngoai.userData.vls = [vl, ...Object.values(VLM)];
    ngoai.traverse((o) => { if (o.isMesh) { o.material = VLM[o.name] || vl; o.raycast = function (r, kq) { if (ngoai.visible && NG.dich) THREE.Mesh.prototype.raycast.call(this, r, kq); }; stage.pickable(o, VO.vat + '|ngoai'); } }); ngoai.userData.vl = vl; ngoai.visible = false; tim[VO.vat].goc.add(ngoai); }
  const xoaHat = (v) => Object.values(tim[v].hats).forEach((m) => { m.count = 0; });
  /* NẮP (K.nap = { vat, manh, goc }): một mảnh úp phía trước, mở như bìa sách quanh cạnh trái, mờ hẳn ở đoạn cuối. S.nap 0 = đóng, 1 = mở hết */
  const napDs = NAP ? tim[NAP.vat].manh[NAP.manh] : [], napHop = new THREE.Box3(), M0 = new THREE.Matrix4(), M1 = new THREE.Matrix4(); napDs.forEach((o) => { o.geometry.computeBoundingBox(); o.updateMatrix(); o.userData.m0 = o.matrix.clone(); napHop.union(new THREE.Box3().copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); o.matrixAutoUpdate = false; });
  function datNap() { const a = Math.min(1, (1 - S.nap) / 0.26); napDs.forEach((o) => { M1.makeTranslation(napHop.min.x, 0, napHop.min.z).multiply(M0.makeRotationY(-(NAP.goc * Math.PI / 180) * S.nap)).multiply(M0.clone().makeTranslation(-napHop.min.x, 0, -napHop.min.z)); o.matrix.copy(M1).multiply(o.userData.m0); o.matrixWorldNeedsUpdate = true; o.visible = a > 0.01; const m = o.material, tr = a < 0.999; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = a; }); }
  /* BAY VÀO: vật mới nằm sẵn trong vật cũ ở cỡ s, tại điểm A; phóng cả hai cho tới khi vật mới về đúng khung của nó, vật cũ tan dần. Không cắt cảnh. */
  function buocBay(dt) { const b = S.bay; b.t = Math.min(1, b.t + dt / b.ti); const e = b.t * b.t * (3 - 2 * b.t), z = Math.exp(e * Math.log(1 / b.s)), P = b.A.clone().lerp(b.C, e), G0 = tim[b.tu].goc, G1 = tim[b.den].goc, al = 1 - Math.max(0, Math.min(1, (e - 0.5) / 0.38));
    G0.scale.setScalar(z); G0.position.copy(P).addScaledVector(b.A, -z); G1.scale.setScalar(z * b.s); G1.position.copy(P).addScaledVector(b.C, -z * b.s); G0.visible = al > 0.01;
    Object.values(tim[b.tu].manh).flat().forEach((o) => { if (napDs.includes(o)) return; const m = o.material, tr = al < 0.999; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = al; });
    if (b.t >= 1) { G0.scale.setScalar(1); G0.position.set(0, 0, 0); G0.visible = false; G1.scale.setScalar(1); G1.position.set(0, 0, 0); S.bay = null; to(b.tu); b.xong?.(); } }
  const MO = new THREE.Color(0xd3dae6), mauPha = new THREE.Color();
  const S = { hien: [], tach: 0, tachDich: 0, chon: null, re: null, chay: false, k: null, may: null, tn: 0, toc: 0.2, dung: false, den: null, gan: false, mo: 0, keys: [], bay: null, nap: 1, napDich: 1, ...(K.bien ? K.bien() : {}) };
  const M4 = new THREE.Matrix4(), CO = new THREE.Color();
  /* KHUNG THEO VÙNG TRỐNG (K.khit): vật nằm giữa phần sân khấu không bị tấm nổi che, to hết cỡ. Khuôn tự lia: đổi khung nhìn và đổi vùng trống trong cùng một nhịp; người xem đang tự xoay thì không giành máy quay */
  const NH = K.khit ? { cur: null, tu: null, dich: null, u: 1, dur: 0.7, tay: false, cho: 0, lr: {}, k: '', may: null } : null;
  const VT = NH && theoVung(host, () => [NH.dich?.w || 1, NH.dich?.h || 1], { ...(K.khit === true ? {} : K.khit), ngoai: () => NH.lr }), datIns = stage.setInsets, veChuan = stage.resetView;
  if (NH) {
    stage.setInsets = (v = {}) => { NH.lr = { l: v.l || 0, r: v.r || 0 }; };
    stage.resetView = () => { NH.tay = false; if (NH.cur && NH.may && stage.camera.position.distanceTo(NH.may) < 0.02) { stage.focus(NH.cur, true); return; } NH.cho = 0.75; veChuan(); }; /* bấm một cái (máy quay chưa dời): trả về ngay, không chờ */
    stage.controls.addEventListener('start', () => { NH.tay = true; });
  }
  const datVung = () => { const c = VT.cur(); if (c) datIns({ l: c[0], t: c[1], r: c[2], b: c[3] }); };
  function nhin(p, ngay) {
    if (!NH) { stage.focus(p, ngay); return; }
    NH.dich = p;
    if (ngay || !NH.cur) { NH.cur = p; NH.u = 1; NH.tay = false; NH.cho = 0; VT.moi(0, true); datVung(); stage.focus(p, true); NH.may = stage.camera.position.clone(); return; }
    if (NH.tay) { NH.tay = false; NH.cho = (p.dur || 0.7) + 0.05; NH.cur = p; NH.u = 1; stage.focus(p, false); return; }
    NH.tu = NH.cur; NH.u = 0; NH.dur = p.dur || 0.7;
  }
  function buocNhin(dt) {
    if (!NH?.dich) return; if (NH.cho > 0) { NH.cho -= dt; return; }
    const c = VT.moi(dt), k = c ? c.map((x) => x.toFixed(3)).join() : '', doi = k !== NH.k; if (doi) { NH.k = k; datVung(); }
    if (NH.tay || (!doi && NH.u >= 1)) return;
    if (NH.u < 1) { NH.u = Math.min(1, NH.u + dt / NH.dur); const e = NH.u * NH.u * (3 - 2 * NH.u), a = NH.tu, b = NH.dich, l = (x) => a[x] + (b[x] - a[x]) * e; NH.cur = NH.u >= 1 ? b : { ...b, target: a.target.map((x, i) => x + (b.target[i] - x) * e), w: l('w'), h: l('h'), az: l('az'), el: l('el') }; }
    stage.focus(NH.cur, true); NH.may = stage.camera.position.clone();
  }
  /* NHÃN ĐƯỜNG CHỈ (K.chiDan): chỗ có vật = các mặt đang hiện, chiếu lên lưới ô vuông */
  const CHI = K.chiDan ? taoNhanChi(host, coVat) : null, V3 = new THREE.Vector3(), PM = new THREE.Matrix4(), MT = new THREE.Matrix4();
  function toLuoi(o, co, nx, ny) {
    if (!o.visible || (o.material.transparent && o.material.opacity < 0.08)) return;
    const W = host.clientWidth / 2 / O, H = host.clientHeight / 2 / O, P = o.geometry.attributes.position, I = o.geometry.index, n = P.count, X = o.userData.chieu ||= new Float32Array(n * 2); MT.multiplyMatrices(PM, o.matrixWorld);
    for (let i = 0; i < n; i++) { V3.fromBufferAttribute(P, i).applyMatrix4(MT); X[i * 2] = (V3.x + 1) * W; X[i * 2 + 1] = (1 - V3.y) * H; }
    const cham = (x, y) => { if (x >= 0 && y >= 0 && x < nx && y < ny) co[(y | 0) * nx + (x | 0)] = 1; }, N = I ? I.count : n;
    for (let t = 0; t < N; t += 3) {
      const a = (I ? I.getX(t) : t) * 2, b = (I ? I.getX(t + 1) : t + 1) * 2, c = (I ? I.getX(t + 2) : t + 2) * 2, ax = X[a], ay = X[a + 1], bx = X[b], by = X[b + 1], cx = X[c], cy = X[c + 1];
      const d = Math.min(24, Math.ceil(Math.max(Math.abs(ax - bx), Math.abs(ay - by), Math.abs(ax - cx), Math.abs(ay - cy), Math.abs(bx - cx), Math.abs(by - cy)))); if (d <= 1) { cham(ax, ay); continue; }
      for (let i = 0; i <= d; i++) for (let j = 0; i + j <= d; j++) { const u = i / d, w = j / d; cham(ax + (bx - ax) * u + (cx - ax) * w, ay + (by - ay) * u + (cy - ay) * w); }
    }
  }
  function coVat(co, nx, ny) {
    PM.multiplyMatrices(stage.camera.projectionMatrix, stage.camera.matrixWorldInverse); const to1 = (o) => toLuoi(o, co, nx, ny);
    if (ngoai?.visible) ngoai.traverse((o) => { if (o.isMesh) to1(o); });
    for (const v of S.hien) if (tim[v].goc.visible) Object.values(tim[v].manh).flat().forEach(to1);
  }
  /* điểm neo nằm trên mặt mảnh: bắn tia từ phía trước vào đúng chỗ (u, v) bài khai; trượt thì lấy đỉnh gần nhất. Kèm các điểm dự phòng rải trên mảnh, mặt hướng ra trước. Lưu theo toạ độ riêng của lưới nên mảnh mở, tách ra thì điểm vẫn đi theo */
  const NEO = new Map(), tia = new THREE.Raycaster();
  function neoCua(v, id, at) {
    const key = [v, id, ...at].join(); if (NEO.has(key)) return NEO.get(key);
    const goc = tim[v].goc, q = toaDo(v, at[0], at[1], 0), D = [], N3 = new THREE.Vector3(); let chinh = null, gan = Infinity; goc.updateMatrixWorld(true); const veGoc = goc.matrixWorld.clone().invert();
    tim[v].manh[id].forEach((o) => {
      const nap = napDs.includes(o), M = veGoc.clone().multiply(nap ? o.parent.matrixWorld.clone().multiply(o.userData.m0) : o.matrixWorld), lech = nap ? 0 : o.position.x, nguoc = M.clone().invert(), veRieng = o.matrixWorld.clone().invert();
      tia.set(new THREE.Vector3(q[0] + lech, q[1], 2).applyMatrix4(nguoc).applyMatrix4(o.matrixWorld), new THREE.Vector3(0, 0, -1).transformDirection(nguoc).transformDirection(o.matrixWorld)); const kq = []; THREE.Mesh.prototype.raycast.call(o, tia, kq); kq.sort((a, b) => a.distance - b.distance);
      if (kq[0]) { chinh = { o, p: kq[0].point.clone().applyMatrix4(veRieng) }; gan = -1; }
      const P = o.geometry.attributes.position, Nn = o.geometry.attributes.normal, buoc = Math.max(1, Math.floor(P.count / 260));
      for (let i = 0; i < P.count; i += gan < 0 ? buoc : 1) { const p = new THREE.Vector3().fromBufferAttribute(P, i); V3.copy(p).applyMatrix4(M); const d = Math.hypot(V3.x - lech - q[0], V3.y - q[1]); if (gan >= 0 && d < gan) { gan = d; chinh = { o, p }; } if (i % buoc === 0 && Nn && N3.fromBufferAttribute(Nn, i).transformDirection(M).z > 0.55) D.push({ o, p }); }
    });
    const kq = [chinh, ...D]; NEO.set(key, kq); return kq;
  }
  const raManHinh = (p) => { p.project(stage.camera); return p.z < 1 ? [((p.x + 1) / 2) * host.clientWidth, ((1 - p.y) / 2) * host.clientHeight] : null; };
  function nhanChi(ds, bam) { CHI.dat(ds.map((n) => { const m = n.manh && tim[n.vat].manh[n.manh] ? neoCua(n.vat, n.manh, n.at) : null, p = new THREE.Vector3(), roi = chieu(n.vat, n.at[0], n.at[1], n.y ?? -0.1); return { key: n.vat + '|' + n.id, text: n.text, mau: n.mau, sang: n.sang, phu: n.phu, so: m ? m.length - 1 : 0, neo: (k) => raManHinh(m ? p.copy(m[k].p).applyMatrix4(m[k].o.matrixWorld) : roi()), bam: () => { if (n.manh) bam(n.vat, n.manh); } }; })); }

  function khung(ngay) {
    const mot = S.hien.length === 1, v = S.hien[0]; if (!v) return;
    if (mot) { const cao = MAT_NA[v].cao, r = 1 + 0.4 * S.tachDich, q = K.khung3d ? K.khung3d(v, S) : {}; nhin({ ...(S.bay ? { dur: S.bay.ti } : null), target: [q.dx || 0, cao / 2 + (q.dy || 0), 0.08], w: (q.w || 1.06) * r, h: q.h || Math.max(0.62, cao * 1.12), az: 0, el: 6, fov: 26, swing: 75, elMin: -8, elMax: 50, maxDist: 12 }, ngay); }
    else { const n = S.hien.length, hep = host.clientWidth / Math.max(1, host.clientHeight) < 1.15, hang = Math.ceil(n / 2); dan(hep); nhin({ target: [0, hep ? 0.125 - (hang - 1) * 0.625 + 0.5 : 0.5, 0], w: hep ? 2.3 : n * 1.125, h: hep ? hang * 1.25 : 1.35, az: 0, el: 6, fov: 26, swing: 40, elMin: -8, elMax: 40, maxDist: 16 }, ngay); }
  }
  /* nhiều vật cạnh nhau: hàng ngang, khung hẹp thì hai cột */
  function dan(hep) { const n = S.hien.length; S.hien.forEach((v, i) => tim[v].goc.position.set(...(hep ? [(i % 2 - 0.5) * 1.15, 0.75 - ((i / 2) | 0) * 1.25 - MAT_NA[v].cao / 2, 0] : [(i - (n - 1) / 2) * 1.12, 0.5 - MAT_NA[v].cao / 2, 0]))); }
  /* K.chiVung (tắt sẵn): xem gần một con thì cắt bỏ phần hình của con khác bằng bốn mặt phẳng, chỉ trên mô, không cắt hạt */
  function catVung() { if (!K.chiVung) return; for (const v of S.hien) { const r = S.hien.length === 1 ? K.chiVung(v, S) : null; let P = null; if (r) { const a = chieu(v, r[0], r[1], 0)(), b = chieu(v, r[2], r[3], 0)(); P = [new THREE.Plane(new THREE.Vector3(1, 0, 0), -a.x), new THREE.Plane(new THREE.Vector3(-1, 0, 0), b.x), new THREE.Plane(new THREE.Vector3(0, -1, 0), a.y), new THREE.Plane(new THREE.Vector3(0, 1, 0), -b.y)]; } Object.values(tim[v].manh).flat().forEach((o) => { o.userData.catVung = P; (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { m.clippingPlanes = P; }); }); } }
  function chieu(v, u, vv, y) { return () => new THREE.Vector3(...toaDo(v, u, vv, y)).add(tim[v].goc.position); }
  const banCuaChung = (o) => chung.filter((x) => x.o === o).flatMap((x) => x.b.map((q) => q.c));
  /* tô từng mảnh: mảnh đang chọn giữ màu, phần còn lại lùi đi khi máy quay đang ở gần (S.mo 0–1). K.nhuom(v, id, S) trả [r, g, b] 0–255 nếu mảnh phải đổi màu chức năng */
  function to(v) {
    Object.entries(tim[v].manh).forEach(([id, ds]) => ds.flatMap((o) => [o, ...banCuaChung(o)]).forEach((o) => {
      if (K.an && !napDs.includes(o)) o.visible = !K.an(v, id, S); /* mảnh chỉ hiện ở vài màn */
      const m = o.material, mot = S.hien.length === 1, sang = mot && id === S.re && !S.gan, trong = S.chay && !!K.trongKhiChay?.(v, id);
      const U = m.userData.U, nh = K.nhuom ? K.nhuom(v, id, S) : null, nhuom = !!nh, c = U ? U.tint.value : m.color;
      c.copy(o.userData.c0); if (nhuom) { mauPha.setRGB(nh[0] / 255, nh[1] / 255, nh[2] / 255, THREE.SRGBColorSpace); c.lerp(mauPha, 0.85); }
      if (U) { U.amt.value = nhuom ? 0.88 : m.userData.to; U.mo.value = S.mo > 0 && id !== S.chon ? 0.85 * S.mo : 0; if (TOI) { const k = 1 - U.mo.value; m.clearcoat = (m.userData.uot ?? 0.6) * k; m.specularIntensity = 0.15 + 0.85 * k; m.envMapIntensity = 0.1 + 0.9 * k; } /* nền tối: phần lùi lại tắt cả ánh bóng, không còn loá trắng */ } else if (S.mo > 0 && id !== S.chon) c.lerp(MO, 0.78 * S.mo);
      m.emissive.setHex(sang || (id === S.chon && !S.gan) ? 0xffc36b : 0); m.emissiveIntensity = id === S.chon ? 0.42 : 0.2;
      if (napDs.includes(o)) return; if (m.transparent !== trong) { m.transparent = trong; m.opacity = trong ? 0.36 : 1; m.depthWrite = !trong; m.needsUpdate = true; }
    }));
  }
  /* hình thế theo đồng hồ: K.the(v, id, H) trả { tên hình đích: mức 0–1 }; H = null là lúc nghỉ */
  function the(v, H) {
    Object.entries(tim[v].manh).forEach(([id, ds]) => ds.flatMap((o) => [o, ...banCuaChung(o)]).forEach((o) => { const d = o.morphTargetDictionary, w = o.morphTargetInfluences; if (!d || !K.the) return;
      const W = K.the(v, id, H); for (const ten in W) if (ten in d) w[d[ten]] = W[ten]; }));
  }
  /* máy quay lại gần một mảnh: hộp của mảnh, tính cả chỗ đã tách */
  function lai(id) {
    const v = S.hien[0], hop = new THREE.Box3(), q = new THREE.Box3(); tim[v].manh[id].forEach((o) => { o.geometry.boundingBox || o.geometry.computeBoundingBox(); hop.union(q.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); });
    const c = hop.getCenter(new THREE.Vector3()), d = hop.getSize(new THREE.Vector3()), at = MANH[v][id].at, n = new THREE.Vector3(...toaDo(v, at[0] + (MANH[v][id].ben || 0) * RA * S.tachDich, at[1])); c.lerp(n, 0.5);
    nhin({ target: [c.x, c.y, 0.08], w: Math.max(0.34, d.x * 1.35), h: Math.max(0.36, d.y * 1.3), az: c.x > 0.02 ? 10 : -10, el: 8, fov: 26, swing: 75, elMin: -8, elMax: 50, maxDist: 12 }, false);
  }
  const xoaNhan = () => { CHI?.dat([]); S.keys.forEach((k) => stage.setTag(k, { visible: false })); S.keys = []; };
  const nhanDaCo = new Map();
  return {
    stage, loai: '3d', noiBo: { S, tim, to, the, THREE },
    dat(vats, k) { /* vats: các vật hiện; k: nhóm để bài đọc số của mô hình */
      Object.assign(S, K.bien ? K.bien() : {}); S.hien = vats; S.k = k; S.chon = S.re = null; S.tach = S.tachDich = 0; S.chay = false; S.may = null; S.tn = 0; S.toc = 0.2; S.dung = false; S.den = null; S.gan = false; S.mo = 0; S.bay = null; S.nap = S.napDich = 1; NG.dich = NG.a = 0; if (ngoai) { ngoai.visible = false; hinh[VO.vat].visible = true; }
      VAT.forEach((v) => { const T = tim[v]; T.goc.visible = vats.includes(v); T.goc.position.set(0, 0, 0); T.goc.scale.setScalar(1); xoaHat(v); to(v); the(v, null); }); if (NAP) datNap(); xoaNhan(); catVung(); khung(true);
    },
    nhan(ds) { /* ds: [{id, vat, text, at:[u,v], y?, mau, manh?}] */
      if (CHI) { nhanChi(ds, (v, id) => this.onPick?.(v, id)); return; }
      xoaNhan(); ds.forEach((n) => { const key = n.vat + '|' + n.id;
        const at = () => { const r = n.manh && MANH[n.vat][n.manh]?.ben || 0; return chieu(n.vat, n.at[0] + r * RA * S.tach, n.at[1], n.y ?? -0.24)(); };
        if (!nhanDaCo.has(key)) { const o = { at }; nhanDaCo.set(key, o); stage.addTag(key, n.text, () => o.at(), { color: n.mau, onClick: () => { if (n.manh && this.onPick) this.onPick(n.vat, n.manh); } }); } else nhanDaCo.get(key).at = at; host.querySelector(`.lk-tag[data-tag="${key}"] i`).style.background = n.mau;
        stage.setTag(key, { text: n.text, visible: true, active: !!n.sang }); S.keys.push(key); });
    },
    /* gan = true: máy quay lại gần mảnh, phần khác lùi đi; chon(null) trở lại cả vật */
    chon(id, gan = false) { const cu = S.gan; S.chon = id; S.gan = !!(id && gan); S.hien.forEach(to); if (S.gan) lai(id); else if (cu) khung(false); }, dangGan: () => S.gan,
    /* b = true: hiện vỏ ngoài che vật cắt mở; false: mờ dần để lộ bên trong */
    ngoai(b, ngay) { if (!ngoai) return; NG.dich = b ? 1 : 0; if (ngay) NG.a = NG.dich; NG.moi = true; /* đổi tức thì cũng phải cập nhật ẩn hiện một lần */ }, dangNgoai: () => !!NG.dich,
    tachRoi(x) { const cu = S.tachDich; S.tachDich = +x; if (!S.gan && Math.abs(cu - S.tachDich) > 0.001) khung(false); }, dangTach: () => S.tachDich,
    nhip: () => ({ tn: S.tn, dung: S.dung, toc: S.toc, pha: S.den != null }), datNhip(o) { S.den = null; Object.assign(S, o); },
    /* xem riêng một pha: tua tới đầu pha, chạy chậm qua pha rồi dừng ở điểm giữa */
    xemPha(tu, giua) { S.may?.tua(S.tn, tu); S.tn = tu; S.den = giua; S.dung = false; },
    chay(b) { if (!b) S.hien.forEach((v) => the(v, null)); if (b && !S.chay) S.may = K.taoHat(TUYEN[S.hien[0]], HAT_TOI_DA, K.soHat ? K.soHat(S.hien[0]) : 190, S.hien[0], S); S.chay = b; S.hien.forEach(to); if (!b) S.hien.forEach(xoaHat); },
    /* số của bài đổi (mức nước, ca, khâu tắt…): tô lại mảnh, máy hạt đọc lại */
    bien(o) { Object.assign(S, o); S.may?.doi?.(S); S.hien.forEach(to); catVung(); },
    /* đổi vùng nhìn của cùng một vật (K.khung3d đọc S.vung) */
    vung(ten) { if (S.vung === ten) return; S.vung = ten; catVung(); if (!S.gan) khung(false); },
    moNap(x, ngay) { S.napDich = +x; if (ngay) { S.nap = S.napDich; if (NAP) datNap(); } }, dangNap: () => S.napDich,
    bay(den, { at, cho = [0.5, 0.5, 0], s = 0.06, ti = 2.6 }, k, xong) { const tu = S.hien[0], V = (v, p) => new THREE.Vector3(...toaDo(v, ...p)); if (S.gan) this.chon(null); this.chay(false); xoaNhan(); S.chon = S.re = null; S.mo = 0; S.bay = { tu, den, t: 0, ti, s, A: V(tu, at), C: V(den, cho), xong }; S.hien = [den]; S.k = k; if (NAP) { S.nap = S.napDich = 1; datNap(); } to(tu); tim[den].goc.visible = true; to(den); buocBay(0); khung(false); }, dangBay: () => !!S.bay,
    onPick: null, onHover: null,
    cap(dt) {
      buocNhin(dt); if (S.bay) buocBay(dt); if (NAP && S.nap !== S.napDich) { S.nap += Math.sign(S.napDich - S.nap) * Math.min(Math.abs(S.napDich - S.nap), dt * 0.9); datNap(); }
      { const m = S.gan ? 1 : 0; if (S.mo !== m) { S.mo += (m - S.mo) * (1 - Math.exp(-dt * 6)); if (Math.abs(m - S.mo) < 0.01) S.mo = m; S.hien.forEach(to); } }
      if (ngoai && (NG.moi || NG.a !== NG.dich || NG.a > 0)) { NG.moi = false; NG.a += Math.sign(NG.dich - NG.a) * Math.min(Math.abs(NG.dich - NG.a), dt * 1.8); const mo = NG.a < 0.999;
        ngoai.visible = NG.a > 0.004; hinh[VO.vat].visible = mo; for (const vl of ngoai.userData.vls) { if (vl.transparent !== mo) { vl.transparent = mo; vl.depthWrite = !mo; vl.needsUpdate = true; } vl.opacity = NG.a; }
        NG.t = (NG.t + dt) % DH.CHU_KI; const H = DH.hinhThe(NG.t), k = 1 - (VO.co ? VO.co(H) : 0) + 0.05 * (1 - NG.a); ngoai.scale.setScalar(k); ngoai.position.set(0, (VO.tam ?? 0.42) * (1 - k), 0); }
      S.tach += (S.tachDich - S.tach) * (1 - Math.exp(-dt * 5)); if (Math.abs(S.tachDich - S.tach) < 0.002) S.tach = S.tachDich;
      if (S.hien.length !== 1) return; const v = S.hien[0], T = tim[v];
      Object.entries(T.manh).forEach(([id, ds]) => { const k = MANH[v][id].ben; if (k) ds.forEach((o) => { o.position.x = k * RA * KHUNG * S.tach; }); });
      if (CAT && v === CAT.vat) { const t = S.tach > 0.001; chung.forEach(({ o, b }) => { o.visible = !t; b.forEach(({ c, f, k }) => { const dx = k * RA * KHUNG * S.tach; c.visible = t; c.position.x = dx; f.setFromNormalAndCoplanarPoint(PN.clone().multiplyScalar(k), P0.clone().setX(P0.x + dx)); }); }); }
      if (!S.chay || !S.may) return;
      let dn = S.dung ? 0 : dt * (S.den != null ? 0.2 : S.toc); if (S.den != null && S.tn + dn >= S.den) { dn = Math.max(0, S.den - S.tn); S.dung = true; S.den = null; } S.tn = (S.tn + dn) % DH.CHU_KI; const H = DH.hinhThe(S.tn), hep = K.hep ? K.hep(H) : 1; the(v, H); if (dn) S.may.buoc(dn, S.tn); let n = 0;
      if (K.hinhHat) { const D = {}; S.may.moi((p, a, b, f, lech) => { const { hinh: ten, to: co = 1 } = K.hinhHat(a, S), m = T.hats[ten] || T.hat, j = (D[ten] ||= 0); if (j >= HAT_TOI_DA) return; const q = toaDo(v, p[0], p[1], p[2]); M4.makeScale(co, co, co).setPosition(q[0] + lech[0] * hep, q[1] + lech[1] * hep, q[2] + lech[2]); m.setMatrixAt(j, M4); CO.setRGB(...K.mauHat(a, S).map((x) => x / 255), THREE.SRGBColorSpace); m.setColorAt(j, CO); D[ten]++; }); for (const [ten, m] of Object.entries(T.hats)) { m.count = D[ten] || 0; if (m.count) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } } return; }
      S.may.moi((p, a, b, f, lech) => { if (n >= HAT_TOI_DA) return; const q = toaDo(v, p[0], p[1], p[2]); M4.makeTranslation(q[0] + lech[0] * hep, q[1] + lech[1] * hep, q[2] + lech[2] * 0.5); T.hat.setMatrixAt(n, M4);
        const A = K.mauHat(a, S), B = K.mauHat(b, S); CO.setRGB(...A.map((x, i) => (x + (B[i] - x) * f) / 255), THREE.SRGBColorSpace); T.hat.setColorAt(n, CO); n++; });
      T.hat.count = n; T.hat.instanceMatrix.needsUpdate = true; T.hat.instanceColor.needsUpdate = true;
    },
    khung, chi: CHI,
    noi() {
      if (CHI) stage.onAfterRender((dt) => CHI.khung(dt)); /* vẽ xong khung hình mới đặt nhãn: máy quay đã ở đúng chỗ, nhãn không trễ một nhịp */
      stage.setPickHandler((x) => { const [v, id] = x.split('|'); this.onPick?.(v, id); });
      stage.setHoverHandler((x) => { S.re = x ? x.split('|')[1] : null; S.hien.forEach(to); });
      new ResizeObserver(() => { if (S.hien.length > 1) khung(true); }).observe(host);
    },
    zoomBy(k) { const c = stage.camera, t = stage.controls.target; c.position.sub(t).multiplyScalar(1 / k).add(t); }, zoomReset: () => stage.resetView(), zoomPct: () => Math.round(100 / stage.zoom()), dragMode: () => 'xoay', xoa: xoaNhan,
    /* điểm [u, v, y] của vật nằm ở đâu trên màn hình (điểm ảnh của trang): cho phép thử bấm hình bằng chuột thật */
    diem: (v, u, w, y = -0.1) => { const p = chieu(v, u, w, y)().project(stage.camera), r = stage.renderer.domElement.getBoundingClientRect(); return [r.left + (p.x + 1) / 2 * r.width, r.top + (1 - p.y) / 2 * r.height]; },
  };
}
