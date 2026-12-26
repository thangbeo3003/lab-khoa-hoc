// BỘ MÁY VẬT MẪU · SÂN KHẤU 3D: vật tách mảnh có tên (GLB từ Blender), chất liệu mô nướng, bấm mảnh, lại gần, tách rời, vỏ ngoài mờ dần, hạt chảy theo đường khai.
// Bài chỉ đưa một bản KHAI (K), xem kiem_khai.js. Cùng giao kèo với san_2d.js. Bài mốc: lessons/s11_tuan_hoan (tim 11-23).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../../../vendor/meshoptimizer/meshopt_decoder.module.js';
import { createStage } from '../stage.js';
import { TOI, veNen } from './nen.js';

/* tệp của mỗi vật: <vật>.glb + <vật>_mau.webp (vân màu) + <vật>_noi.webp (vân nổi); vỏ ngoài (nếu khai K.vo): <tệp>.glb + hai vân */
export async function napHinh3D(K) {
  const L = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder) /* tệp vật mẫu nén bằng tools/vat_mau_nen.cjs; tệp chưa nén vẫn nạp được */, TL = new THREE.TextureLoader(), VAT = K.vat, NHA = K.nha;
  const van = (ten, mau) => TL.loadAsync(new URL(ten + '.webp', NHA).href).then((t) => { t.flipY = false; t.colorSpace = mau ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; return t; });
  const vo = K.vo ? [L.loadAsync(new URL(K.vo.tep + '.glb', NHA).href), van(K.vo.tep + '_mau', 1), van(K.vo.tep + '_noi')] : [null, null, null];
  const [r, vs, ngoai, nm, nn] = await Promise.all([Promise.all(VAT.map((v) => L.loadAsync(new URL(v + '.glb', NHA).href))), Promise.all(VAT.map((v) => Promise.all([van(v + '_mau', 1), van(v + '_noi')]))), ...vo]);
  const o = Object.fromEntries(VAT.map((v, i) => [v, r[i].scene])); o.them = { van: Object.fromEntries(VAT.map((v, i) => [v, { map: vs[i][0], normalMap: vs[i][1] }])), ngoai: ngoai ? ngoai.scene : null, vanNgoai: ngoai ? { map: nm, normalMap: nn } : null }; return o;
}
/* Chất liệu mô: vân màu + vân nổi nướng từ Blender, bề mặt bóng ướt. Màu chức năng tô thêm lên nền mô trong shader, giữ nguyên chi tiết của vân.
   so = { nham, to, L }: độ nhám, mức tô màu chức năng (0 = không tô), độ sáng chuẩn của vân; phải trùng bảng dùng khi render ảnh 2D. */
export function vatLieuMo(van, so) {
  const k = so, U = { tint: { value: new THREE.Color(1, 1, 1) }, amt: { value: k.to }, mo: { value: 0 }, L: { value: k.L } };
  const m = new THREE.MeshPhysicalMaterial({ map: van.map, normalMap: van.normalMap, normalScale: new THREE.Vector2(0.85, 0.85), roughness: k.nham, clearcoat: 0.6, clearcoatRoughness: 0.2, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => { sh.uniforms.uTint = U.tint; sh.uniforms.uXam = { value: TOI ? new THREE.Color(0.05, 0.04, 0.055) : new THREE.Color(0.50, 0.54, 0.62) }; /* phần lùi lại khi xem gần: nền tối thì chìm vào tối */ sh.uniforms.uAmt = U.amt; sh.uniforms.uMo = U.mo; sh.uniforms.uL = U.L;
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'uniform vec3 uTint; uniform vec3 uXam; uniform float uAmt; uniform float uMo; uniform float uL;\nvoid main() {').replace('#include <map_fragment>', `#include <map_fragment>
      { float l = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)); float d = clamp(l / uL, 0.35, 1.8);
        diffuseColor.rgb = mix(diffuseColor.rgb, uTint * d, uAmt); diffuseColor.rgb = mix(diffuseColor.rgb, uXam * (0.5 + 0.22 * min(d, 1.3)), uMo); }`); };
  m.userData.U = U; m.userData.to = k.to; return m;
}
export function taoSan3D(host, hinh, K) {
  const { vat: VAT, MANH, MAT_NA, KHUNG, RA, toaDo, TUYEN } = K, HAT_TOI_DA = K.hatToiDa || 260, DH = K.dongHo, CAT = K.cat || null;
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
      if (vn) { o.userData.taoVL = () => vatLieuMo(vn, K.MO_SO[K.loaiMo(v, id)]); o.material = o.userData.taoVL(); } else o.material = o.material.clone();
      (manh[id] ||= []).push(o); });
    const hat = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0125, 14, 10), new THREE.MeshStandardMaterial({ roughness: 0.28 }), HAT_TOI_DA);
    hat.setColorAt(0, new THREE.Color(1, 1, 1)); hat.frustumCulled = false; hat.count = 0; hat.renderOrder = 2; goc.add(hat);
    goc.visible = false; scene.add(goc);
    /* bộ dò điểm bấm tính cả vật đang ẩn: mảnh ẩn thì không nhận tia, để không chắn mảnh thấy được phía sau */
    const hienRa = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
    Object.entries(manh).forEach(([id, ds]) => ds.forEach((o) => { o.raycast = function (r, kq) { if (hienRa(this)) THREE.Mesh.prototype.raycast.call(this, r, kq); }; stage.pickable(o, v + '|' + id); }));
    tim[v] = { goc, manh, hat };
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
  const MO = new THREE.Color(0xd3dae6), mauPha = new THREE.Color();
  const S = { hien: [], tach: 0, tachDich: 0, chon: null, re: null, chay: false, k: null, may: null, tn: 0, toc: 0.2, dung: false, den: null, gan: false, mo: 0, keys: [], ...(K.bien ? K.bien() : {}) };
  const M4 = new THREE.Matrix4(), CO = new THREE.Color();

  function khung(ngay) {
    const mot = S.hien.length === 1, v = S.hien[0]; if (!v) return;
    if (mot) { const cao = MAT_NA[v].cao, r = 1 + 0.4 * S.tachDich, q = K.khung3d ? K.khung3d(v) : {}; stage.focus({ target: [q.dx || 0, cao / 2 + (q.dy || 0), 0.08], w: (q.w || 1.06) * r, h: Math.max(0.62, cao * 1.12), az: 0, el: 6, fov: 26, swing: 75, elMin: -8, elMax: 50, maxDist: 12 }, ngay); }
    else { const n = S.hien.length, hep = host.clientWidth / Math.max(1, host.clientHeight) < 1.15, hang = Math.ceil(n / 2); dan(hep); stage.focus({ target: [0, hep ? 0.125 - (hang - 1) * 0.625 + 0.5 : 0.5, 0], w: hep ? 2.3 : n * 1.125, h: hep ? hang * 1.25 : 1.35, az: 0, el: 6, fov: 26, swing: 40, elMin: -8, elMax: 40, maxDist: 16 }, ngay); }
  }
  /* nhiều vật cạnh nhau: hàng ngang, khung hẹp thì hai cột */
  function dan(hep) { const n = S.hien.length; S.hien.forEach((v, i) => tim[v].goc.position.set(...(hep ? [(i % 2 - 0.5) * 1.15, 0.75 - ((i / 2) | 0) * 1.25 - MAT_NA[v].cao / 2, 0] : [(i - (n - 1) / 2) * 1.12, 0.5 - MAT_NA[v].cao / 2, 0]))); }
  function chieu(v, u, vv, y) { return () => new THREE.Vector3(...toaDo(v, u, vv, y)).add(tim[v].goc.position); }
  const banCuaChung = (o) => chung.filter((x) => x.o === o).flatMap((x) => x.b.map((q) => q.c));
  /* tô từng mảnh: mảnh đang chọn giữ màu, phần còn lại lùi đi khi máy quay đang ở gần (S.mo 0–1). K.nhuom(v, id, S) trả [r, g, b] 0–255 nếu mảnh phải đổi màu chức năng */
  function to(v) {
    Object.entries(tim[v].manh).forEach(([id, ds]) => ds.flatMap((o) => [o, ...banCuaChung(o)]).forEach((o) => {
      const m = o.material, mot = S.hien.length === 1, sang = mot && id === S.re && !S.gan, trong = S.chay && !!K.trongKhiChay?.(v, id);
      const U = m.userData.U, nh = K.nhuom ? K.nhuom(v, id, S) : null, nhuom = !!nh, c = U ? U.tint.value : m.color;
      c.copy(o.userData.c0); if (nhuom) { mauPha.setRGB(nh[0] / 255, nh[1] / 255, nh[2] / 255, THREE.SRGBColorSpace); c.lerp(mauPha, 0.85); }
      if (U) { U.amt.value = nhuom ? 0.88 : m.userData.to; U.mo.value = S.mo > 0 && id !== S.chon ? 0.85 * S.mo : 0; if (TOI) { const k = 1 - U.mo.value; m.clearcoat = 0.6 * k; m.specularIntensity = 0.15 + 0.85 * k; m.envMapIntensity = 0.1 + 0.9 * k; } /* nền tối: phần lùi lại tắt cả ánh bóng, không còn loá trắng */ } else if (S.mo > 0 && id !== S.chon) c.lerp(MO, 0.78 * S.mo);
      m.emissive.setHex(sang || (id === S.chon && !S.gan) ? 0xffc36b : 0); m.emissiveIntensity = id === S.chon ? 0.42 : 0.2;
      if (m.transparent !== trong) { m.transparent = trong; m.opacity = trong ? 0.36 : 1; m.depthWrite = !trong; m.needsUpdate = true; }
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
    stage.focus({ target: [c.x, c.y, 0.08], w: Math.max(0.34, d.x * 1.35), h: Math.max(0.36, d.y * 1.3), az: c.x > 0.02 ? 10 : -10, el: 8, fov: 26, swing: 75, elMin: -8, elMax: 50, maxDist: 12 }, false);
  }
  const xoaNhan = () => { S.keys.forEach((k) => stage.setTag(k, { visible: false })); S.keys = []; };
  const nhanDaCo = new Map();
  return {
    stage, loai: '3d', noiBo: { S, tim, to, the, THREE },
    dat(vats, k) { /* vats: các vật hiện; k: nhóm để bài đọc số của mô hình */
      Object.assign(S, K.bien ? K.bien() : {}); S.hien = vats; S.k = k; S.chon = S.re = null; S.tach = S.tachDich = 0; S.chay = false; S.may = null; S.tn = 0; S.toc = 0.2; S.dung = false; S.den = null; S.gan = false; S.mo = 0; NG.dich = NG.a = 0; if (ngoai) { ngoai.visible = false; hinh[VO.vat].visible = true; }
      VAT.forEach((v) => { const T = tim[v]; T.goc.visible = vats.includes(v); T.goc.position.set(0, 0, 0); T.hat.count = 0; to(v); the(v, null); }); xoaNhan(); khung(true);
    },
    nhan(ds) { /* ds: [{id, vat, text, at:[u,v], y?, mau, manh?}] */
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
    chay(b) { if (!b) S.hien.forEach((v) => the(v, null)); if (b && !S.chay) S.may = K.taoHat(TUYEN[S.hien[0]], HAT_TOI_DA, K.soHat ? K.soHat(S.hien[0]) : 190); S.chay = b; S.hien.forEach(to); if (!b) S.hien.forEach((v) => { tim[v].hat.count = 0; }); },
    onPick: null, onHover: null,
    cap(dt) {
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
      S.may.moi((p, a, b, f, lech) => { if (n >= HAT_TOI_DA) return; const q = toaDo(v, p[0], p[1], p[2]); M4.makeTranslation(q[0] + lech[0] * hep, q[1] + lech[1] * hep, q[2] + lech[2] * 0.5); T.hat.setMatrixAt(n, M4);
        const A = K.mauHat(a, S), B = K.mauHat(b, S); CO.setRGB(...A.map((x, i) => (x + (B[i] - x) * f) / 255), THREE.SRGBColorSpace); T.hat.setColorAt(n, CO); n++; });
      T.hat.count = n; T.hat.instanceMatrix.needsUpdate = true; T.hat.instanceColor.needsUpdate = true;
    },
    khung,
    noi() {
      stage.setPickHandler((x) => { const [v, id] = x.split('|'); this.onPick?.(v, id); });
      stage.setHoverHandler((x) => { S.re = x ? x.split('|')[1] : null; S.hien.forEach(to); });
      new ResizeObserver(() => { if (S.hien.length > 1) khung(true); }).observe(host);
    },
    zoomBy(k) { const c = stage.camera, t = stage.controls.target; c.position.sub(t).multiplyScalar(1 / k).add(t); }, zoomReset: () => stage.resetView(), zoomPct: () => Math.round(100 / stage.zoom()), dragMode: () => 'xoay',
  };
}
