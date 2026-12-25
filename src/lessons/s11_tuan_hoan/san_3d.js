// SÂN KHẤU 3D "vật mẫu" (bản chạy thử): quả tim tách mảnh có tên, máu chạy bằng hạt, bấm mảnh, tách rời, mở lỗ vách. Cùng giao kèo với san_2d.js.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createStage } from '../../kit/stage.js';
import { TUYEN, TUYEN_LO, LO, MANH, KHUNG, RA, CAT, KHOANG, toaDo } from './duong_mau.js';
import { MAT_NA } from './mat_na.js';
import { boHoa, mauO2 } from './mo_hinh.js';
import { taoHat } from './hat_mau.js';
import { TOI, veNen } from './nen.js';
import { CHU_KI, hinhThe } from './chu_ki.js';
const NHA = new URL('../../../assets/models/s11_tuan_hoan/', import.meta.url);
const VAT = ['tim_con_trung', 'tim_ca', 'tim_ech', 'tim_nguoi'];
export async function napHinh() {
  const L = new GLTFLoader(), TL = new THREE.TextureLoader();
  const van = (ten, mau) => TL.loadAsync(new URL(ten + '.webp', NHA).href).then((t) => { t.flipY = false; t.colorSpace = mau ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; return t; });
  /* vân mô thật của từng quả tim: <vật>_mau.webp (màu) + <vật>_noi.webp (nổi) */
  const [r, vs, ngoai, nm, nn] = await Promise.all([Promise.all(VAT.map((v) => L.loadAsync(new URL(v + '.glb', NHA).href))), Promise.all(VAT.map((v) => Promise.all([van(v + '_mau', 1), van(v + '_noi')]))), L.loadAsync(new URL('tim_nguoi_ngoai.glb', NHA).href), van('tim_nguoi_ngoai_mau', 1), van('tim_nguoi_ngoai_noi')]);
  const o = Object.fromEntries(VAT.map((v, i) => [v, r[i].scene])); o.them = { van: Object.fromEntries(VAT.map((v, i) => [v, { map: vs[i][0], normalMap: vs[i][1] }])), ngoai: ngoai.scene, vanNgoai: { map: nm, normalMap: nn } }; return o;
}
const HAT_TOI_DA = 260;
/* Chất liệu mô: vân màu + vân nổi nướng từ Blender (tools/tim_chat_lieu.py), bề mặt bóng ướt. Màu chức năng (đỏ, xanh theo O₂) tô thêm lên nền mô trong shader, giữ nguyên chi tiết của vân. */
/* LOAI_MO, MO_SO phải trùng loai_mo, MO_SO trong tools/tim_chung.py (ảnh 2D render từ đó) */
const LOAI_MO = (v, id) => (/^van|^lo_/.test(id) ? 'van' : id === 'mat_cat' || /^vach/.test(id) ? 'cat' : v === 'tim_con_trung' ? 'con_trung' : id === 'thanh_co' ? 'co' : /mach|^xoang|^hanh_|^than_/.test(id) ? 'mach' : 'ngan');
const MO_SO = { co: { nham: 0.44, to: 0, L: 0.10 }, cat: { nham: 0.5, to: 0, L: 0.22 }, ngan: { nham: 0.3, to: 0.8, L: 0.11 }, mach: { nham: 0.36, to: 0.82, L: 0.36 }, van: { nham: 0.3, to: 0, L: 0.7 }, con_trung: { nham: 0.4, to: 0, L: 0.5 } };
function vatLieuMo(van, v, id) {
  const k = MO_SO[LOAI_MO(v, id)], U = { tint: { value: new THREE.Color(1, 1, 1) }, amt: { value: k.to }, mo: { value: 0 }, L: { value: k.L } };
  const m = new THREE.MeshPhysicalMaterial({ map: van.map, normalMap: van.normalMap, normalScale: new THREE.Vector2(0.85, 0.85), roughness: k.nham, clearcoat: 0.6, clearcoatRoughness: 0.2, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => { sh.uniforms.uTint = U.tint; sh.uniforms.uXam = { value: TOI ? new THREE.Color(0.05, 0.04, 0.055) : new THREE.Color(0.50, 0.54, 0.62) }; /* phần lùi lại khi xem gần: nền tối thì chìm vào tối */ sh.uniforms.uAmt = U.amt; sh.uniforms.uMo = U.mo; sh.uniforms.uL = U.L;
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'uniform vec3 uTint; uniform vec3 uXam; uniform float uAmt; uniform float uMo; uniform float uL;\nvoid main() {').replace('#include <map_fragment>', `#include <map_fragment>
      { float l = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)); float d = clamp(l / uL, 0.35, 1.8);
        diffuseColor.rgb = mix(diffuseColor.rgb, uTint * d, uAmt); diffuseColor.rgb = mix(diffuseColor.rgb, uXam * (0.5 + 0.22 * min(d, 1.3)), uMo); }`); };
  m.userData.U = U; m.userData.to = k.to; return m;
}
export function taoSan(host, hinh) {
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
      if (vn) { o.userData.taoVL = () => vatLieuMo(vn, v, id); o.material = o.userData.taoVL(); } else o.material = o.material.clone();
      (manh[id] ||= []).push(o); });
    const hat = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0125, 14, 10), new THREE.MeshStandardMaterial({ roughness: 0.28 }), HAT_TOI_DA);
    hat.setColorAt(0, new THREE.Color(1, 1, 1)); hat.frustumCulled = false; hat.count = 0; hat.renderOrder = 2; goc.add(hat);
    goc.visible = false; scene.add(goc);
    /* bộ dò điểm bấm tính cả vật đang ẩn: mảnh ẩn thì không nhận tia, để không chắn mảnh thấy được phía sau */
    const hienRa = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
    Object.entries(manh).forEach(([id, ds]) => ds.forEach((o) => { o.raycast = function (r, kq) { if (hienRa(this)) THREE.Mesh.prototype.raycast.call(this, r, kq); }; stage.pickable(o, v + '|' + id); }));
    tim[v] = { goc, manh, hat };
  });
  /* mảnh chung hai nửa tim: nhân đôi, mỗi bản cắt một phía theo mặt phẳng qua vách; chỉ hiện khi đang tách */
  stage.renderer.localClippingEnabled = true;
  const chung = [], P0 = new THREE.Vector3(...toaDo('tim_nguoi', CAT.u, CAT.v)), PN = new THREE.Vector3(CAT.dv, CAT.du, 0).normalize();
  Object.entries(tim.tim_nguoi.manh).forEach(([id, ds]) => { if (MANH.tim_nguoi[id].ben !== 0) return; ds.forEach((o) => { const b = [-1, 1].map((k) => { const c = o.clone(), f = new THREE.Plane(); c.material = o.userData.taoVL ? o.userData.taoVL() : o.material.clone(); c.userData = { c0: o.userData.c0 }; delete c.userData.pickId; c.material.clippingPlanes = [f]; c.visible = false; o.parent.add(c); return { c, f, k }; }); chung.push({ o, b }); }); });
  /* quả tim nguyên (mặt ngoài): hiện trước khi mở tim; đập nhẹ theo nhịp thật */
  const ngoai = hinh.them?.ngoai || null, NG = { dich: 0, a: 0, t: 0 };
  if (ngoai) { const vl = new THREE.MeshPhysicalMaterial({ ...hinh.them.vanNgoai, normalScale: new THREE.Vector2(1.1, 1.1), roughness: 0.36, clearcoat: 0.65, clearcoatRoughness: 0.16, emissive: 0xffffff, emissiveMap: hinh.them.vanNgoai.map, emissiveIntensity: 0.1 }); /* tự sáng nhẹ theo vân: mô thịt cho ánh sáng đi xuyên, chỗ khuất không đen kịt */
    const ong = (r, g2, b) => new THREE.MeshPhysicalMaterial({ color: new THREE.Color().setRGB(r, g2, b), roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.12, envMapIntensity: 0.6 }), VLM = { mach_dong: ong(0.17, 0.012, 0.03), mach_tinh: ong(0.055, 0.022, 0.10) }; /* mạch vành nổi: động mạch đỏ sẫm, tĩnh mạch tím sẫm (tools/tim_ngoai.py) */
    ngoai.userData.vls = [vl, VLM.mach_dong, VLM.mach_tinh];
    ngoai.traverse((o) => { if (o.isMesh) { o.material = VLM[o.name] || vl; o.raycast = function (r, kq) { if (ngoai.visible && NG.dich) THREE.Mesh.prototype.raycast.call(this, r, kq); }; stage.pickable(o, 'tim_nguoi|ngoai'); } }); ngoai.userData.vl = vl; ngoai.visible = false; tim.tim_nguoi.goc.add(ngoai); }
  const lo = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), new THREE.MeshStandardMaterial({ color: 0x3a1230, roughness: 0.7 }));
  { const p = toaDo('tim_nguoi', LO.u, LO.v, LO.y); lo.position.set(...p); lo.visible = false; tim.tim_nguoi.goc.add(lo); }
  const khoang = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshStandardMaterial({ color: 0xc9d79a, transparent: true, opacity: 0.2, roughness: 0.6, side: THREE.BackSide, depthWrite: false }));
  khoang.position.set(...toaDo('tim_con_trung', KHOANG.u, KHOANG.v)); khoang.scale.set(KHOANG.ru * KHUNG, KHOANG.rv * KHUNG, 0.22); tim.tim_con_trung.goc.add(khoang);
  /* máu ở nửa trái đổi màu theo lỗ thông: thất trái và động mạch chủ ngả theo cùng thang màu với hạt */
  const NHUOM = ['dong_mach_chu', 'tam_that_trai'], MO = new THREE.Color(0xd3dae6), mauPha = new THREE.Color();
  const S = { hien: [], tach: 0, tachDich: 0, chon: null, re: null, chay: false, k: null, lo: 0, may: null, tn: 0, toc: 0.2, dung: false, den: null, gan: false, mo: 0, keys: [] };
  const M4 = new THREE.Matrix4(), CO = new THREE.Color();

  function khung(ngay) {
    const mot = S.hien.length === 1, v = S.hien[0]; if (!v) return;
    if (mot) { const cao = MAT_NA[v].cao, r = 1 + 0.4 * S.tachDich; const ct = v === 'tim_con_trung'; stage.focus({ target: [ct ? -0.03 : 0, cao / 2 - (ct ? 0.09 : 0), 0.08], w: (v === 'tim_nguoi' ? 0.86 : ct ? 1.2 : 1.06) * r, h: Math.max(0.62, cao * 1.12), az: 0, el: 6, fov: 26, swing: 75, elMin: -8, elMax: 50, maxDist: 12 }, ngay); }
    else { const hep = host.clientWidth / Math.max(1, host.clientHeight) < 1.15; dan(hep); stage.focus({ target: [0, hep ? 0 : 0.5, 0], w: hep ? 2.3 : 4.5, h: hep ? 2.5 : 1.35, az: 0, el: 6, fov: 26, swing: 40, elMin: -8, elMax: 40, maxDist: 16 }, ngay); }
  }
  /* bốn tim cạnh nhau: hàng ngang, khung hẹp thì 2 × 2 */
  function dan(hep) { S.hien.forEach((v, i) => tim[v].goc.position.set(...(hep ? [(i % 2 - 0.5) * 1.15, (i < 2 ? 0.75 : -0.5) - MAT_NA[v].cao / 2, 0] : [(i - 1.5) * 1.12, 0.5 - MAT_NA[v].cao / 2, 0]))); }
  function chieu(v, u, vv, y) { return () => new THREE.Vector3(...toaDo(v, u, vv, y)).add(tim[v].goc.position); }
  const banCuaChung = (o) => chung.filter((x) => x.o === o).flatMap((x) => x.b.map((q) => q.c));
  /* tô từng mảnh: mảnh đang chọn giữ màu, phần còn lại ngả xám khi máy quay đang ở gần (S.mo 0–1) */
  function to(v) {
    Object.entries(tim[v].manh).forEach(([id, ds]) => ds.flatMap((o) => [o, ...banCuaChung(o)]).forEach((o) => {
      const m = o.material, mot = S.hien.length === 1, sang = mot && id === S.re && !S.gan, nhom = /mach/.test(id) && !/^van/.test(id), trong = S.chay && nhom && v !== 'tim_con_trung';
      const U = m.userData.U, nhuom = S.lo > 0 && v === 'tim_nguoi' && NHUOM.includes(id), c = U ? U.tint.value : m.color;
      c.copy(o.userData.c0); if (nhuom) c.lerp(mauPha, 0.85);
      if (U) { U.amt.value = nhuom ? 0.88 : m.userData.to; U.mo.value = S.mo > 0 && id !== S.chon ? 0.85 * S.mo : 0; if (TOI) { const k = 1 - U.mo.value; m.clearcoat = 0.6 * k; m.specularIntensity = 0.15 + 0.85 * k; m.envMapIntensity = 0.1 + 0.9 * k; } /* nền tối: phần lùi lại tắt cả ánh bóng, không còn loá trắng */ } else if (S.mo > 0 && id !== S.chon) c.lerp(MO, 0.78 * S.mo);
      m.emissive.setHex(sang || (id === S.chon && !S.gan) ? 0xffc36b : 0); m.emissiveIntensity = id === S.chon ? 0.42 : 0.2;
      if (m.transparent !== trong) { m.transparent = trong; m.opacity = trong ? 0.36 : 1; m.depthWrite = !trong; m.needsUpdate = true; }
    }));
  }
  /* hình thế của nhịp tim: nhi, that kéo cả quả tim; van người: nhĩ thất đóng / động mạch mở; van tim dựng: hình đích là lúc mở */
  function theTim(v, h) {
    Object.entries(tim[v].manh).forEach(([id, ds]) => ds.flatMap((o) => [o, ...banCuaChung(o)]).forEach((o) => { const d = o.morphTargetDictionary, w = o.morphTargetInfluences; if (!d) return;
      w[d.nhi] = h.nhi; w[d.that] = h.that; w[d.van] = h.nghi ? 0 : id === 'van_dong_mach' ? h.mo : /^van_(ba|hai)_la$/.test(id) ? h.dong : id === 'van_nhi_that' ? 1 - h.dong : 0; }));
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
    stage, loai: '3d',
    dat(vats, k) { /* vats: các tim hiện; k: nhóm để đọc số máu */
      S.hien = vats; S.k = k; S.chon = S.re = null; S.tach = S.tachDich = 0; S.chay = false; S.lo = 0; S.may = null; S.tn = 0; S.toc = 0.2; S.dung = false; S.den = null; S.gan = false; S.mo = 0; NG.dich = NG.a = 0; if (ngoai) { ngoai.visible = false; hinh.tim_nguoi.visible = true; }
      VAT.forEach((v) => { const T = tim[v]; T.goc.visible = vats.includes(v); T.goc.position.set(0, 0, 0); T.hat.count = 0; to(v); theTim(v, { nhi: 0, that: 0, nghi: true }); }); lo.visible = false; khoang.visible = vats.length === 1; xoaNhan(); khung(true);
    },
    nhan(ds) { /* ds: [{id, vat, text, at:[u,v], y?, mau, manh?}] */
      xoaNhan(); ds.forEach((n) => { const key = n.vat + '|' + n.id;
        const at = () => { const T = tim[n.vat], r = n.manh && MANH[n.vat][n.manh]?.ben || 0; return chieu(n.vat, n.at[0] + r * RA * S.tach, n.at[1], n.y ?? -0.24)(); };
        if (!nhanDaCo.has(key)) { const o = { at }; nhanDaCo.set(key, o); stage.addTag(key, n.text, () => o.at(), { color: n.mau, onClick: () => { if (n.manh && this.onPick) this.onPick(n.vat, n.manh); } }); } else nhanDaCo.get(key).at = at; host.querySelector(`.lk-tag[data-tag="${key}"] i`).style.background = n.mau;
        stage.setTag(key, { text: n.text, visible: true, active: !!n.sang }); S.keys.push(key); });
    },
    /* gan = true: máy quay lại gần mảnh, phần khác mờ đi; chon(null) trở lại cả quả tim */
    chon(id, gan = false) { const cu = S.gan; S.chon = id; S.gan = !!(id && gan); S.hien.forEach(to); if (S.gan) lai(id); else if (cu) khung(false); }, dangGan: () => S.gan,
    /* b = true: hiện quả tim nguyên che tim cắt mở; false: mờ dần để lộ bên trong */
    ngoai(b, ngay) { if (!ngoai) return; NG.dich = b ? 1 : 0; if (ngay) NG.a = NG.dich; }, dangNgoai: () => !!NG.dich,
    tachRoi(x) { const cu = S.tachDich; S.tachDich = +x; if (!S.gan && Math.abs(cu - S.tachDich) > 0.001) khung(false); }, dangTach: () => S.tachDich,
    nhip: () => ({ tn: S.tn, dung: S.dung, toc: S.toc, pha: S.den != null }), datNhip(o) { S.den = null; Object.assign(S, o); },
    /* xem riêng một pha: tua tới đầu pha, chạy chậm qua pha rồi dừng ở điểm giữa */
    xemPha(tu, giua) { S.may?.tua(S.tn, tu); S.tn = tu; S.den = giua; S.dung = false; },
    chay(b) { if (!b) S.hien.forEach((v) => theTim(v, { nhi: 0, that: 0, nghi: true })); if (b && !S.chay) S.may = taoHat(TUYEN[S.hien[0]], HAT_TOI_DA, S.hien[0] === 'tim_con_trung' ? 90 : 190); S.chay = b; S.hien.forEach(to); if (!b) S.hien.forEach((v) => { tim[v].hat.count = 0; }); },
    moLo(pt) { S.lo = pt; lo.visible = pt > 0; const r = 0.008 + 0.02 * Math.sqrt(pt / 50); lo.scale.set(r * 1.7, r, 0.006); { const [a, b, c] = mauO2(boHoa('P', 'thu', pt)); mauPha.setRGB(a / 255, b / 255, c / 255, THREE.SRGBColorSpace); } S.hien.forEach(to); S.may?.themLo(TUYEN_LO, pt); },
    onPick: null, onHover: null,
    cap(dt) {
      { const m = S.gan ? 1 : 0; if (S.mo !== m) { S.mo += (m - S.mo) * (1 - Math.exp(-dt * 6)); if (Math.abs(m - S.mo) < 0.01) S.mo = m; S.hien.forEach(to); } }
      if (ngoai && (NG.a !== NG.dich || NG.a > 0)) { NG.a += Math.sign(NG.dich - NG.a) * Math.min(Math.abs(NG.dich - NG.a), dt * 1.8); const mo = NG.a < 0.999;
        ngoai.visible = NG.a > 0.004; hinh.tim_nguoi.visible = mo; for (const vl of ngoai.userData.vls) { if (vl.transparent !== mo) { vl.transparent = mo; vl.depthWrite = !mo; vl.needsUpdate = true; } vl.opacity = NG.a; }
        NG.t = (NG.t + dt) % CHU_KI; const H = hinhThe(NG.t), k = 1 - 0.028 * H.that - 0.008 * H.nhi + 0.05 * (1 - NG.a); ngoai.scale.setScalar(k); ngoai.position.set(0, 0.42 * (1 - k), 0); }
      S.tach += (S.tachDich - S.tach) * (1 - Math.exp(-dt * 5)); if (Math.abs(S.tachDich - S.tach) < 0.002) S.tach = S.tachDich;
      if (S.hien.length !== 1) return; const v = S.hien[0], T = tim[v];
      Object.entries(T.manh).forEach(([id, ds]) => { const k = MANH[v][id].ben; if (k) ds.forEach((o) => { o.position.x = k * RA * KHUNG * S.tach; }); });
      if (v === 'tim_nguoi') { const t = S.tach > 0.001; chung.forEach(({ o, b }) => { o.visible = !t; b.forEach(({ c, f, k }) => { const dx = k * RA * KHUNG * S.tach; c.visible = t; c.position.x = dx; f.setFromNormalAndCoplanarPoint(PN.clone().multiplyScalar(k), P0.clone().setX(P0.x + dx)); }); }); }
      if (!S.chay || !S.may) return;
      let dn = S.dung ? 0 : dt * (S.den != null ? 0.2 : S.toc); if (S.den != null && S.tn + dn >= S.den) { dn = Math.max(0, S.den - S.tn); S.dung = true; S.den = null; } S.tn = (S.tn + dn) % CHU_KI; const H = hinhThe(S.tn), hep = 1 - 0.3 * Math.max(H.that, H.nhi); theTim(v, H); if (dn) S.may.buoc(dn, S.tn); let n = 0;
      S.may.moi((p, a, b, f, lech) => { if (n >= HAT_TOI_DA) return; const q = toaDo(v, p[0], p[1], p[2]); M4.makeTranslation(q[0] + lech[0] * hep, q[1] + lech[1] * hep, q[2] + lech[2] * 0.5); T.hat.setMatrixAt(n, M4);
        const A = mauO2(boHoa(a, S.k, S.lo)), B = mauO2(boHoa(b, S.k, S.lo)); CO.setRGB(...A.map((x, i) => (x + (B[i] - x) * f) / 255), THREE.SRGBColorSpace); T.hat.setColorAt(n, CO); n++; });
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
