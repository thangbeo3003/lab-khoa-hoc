/* SA BÀN NHÀ MÁY CHO PHẦN VẬN DỤNG CỦA BÀI BÀN · phần hình 3D dùng chung (DEFINE_NANG_SA_BAN.md · LOGIC_FINAL_SA_BAN mục 2, 3 · 22/12/2026).
   Tách từ bài thử 12-02 (h12_dien_phan/nha_may_xut*.js) khi dựng bài thứ hai 12-46, để bài sau chỉ khai phần riêng:
   - taiSaBanGLB: nạp hai GLB dựng bằng Blender (thiết bị + bối cảnh, tools/xut_chi_tiet.py xuat_web) và tệp mốc; thiếu phần có tên thì ném lỗi.
   - vetDung: vết dùng (vệt chảy, bụi chân) vẽ bằng shader theo toạ độ thế giới, cùng công thức với nút vật liệu vet_dung() của bản Blender.
   - taoSanKhau: sân khấu kit/stage.js + trời ngoài trời, món có thẻ tên, chạm chọn, hộp trên màn (monRect), khung máy quay theo tên, chấm chạy trong ống, mặt số.
   Một đơn vị = 8 m (GLB đã quy đổi); tệp mốc tính bằng mét nên nhân U. */
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createStage } from './stage.js';
import { ANH_SANG } from './chat_lieu.js';
import { taiTroiNgoai, datTroiNgoai } from './troi_ngoai.js';

export const U = 1 / 8;
/* [vệt chảy, bụi chân] theo vai (ammonia_kit.VAI); cùng số với hoan_thien_vat_lieu() trong tools/xut_chi_tiet.py */
export const VET_VAI = { son: [1, 1], son2: [1, 1], luc: [0.9, 0.8], sonToi: [0.6, 0.9], xanh: [0.45, 0.8], toi: [0.25, 0.7], betong: [0.25, 0.9], tuong: [1.1, 1.1], ton: [0.55, 0.6], tonMai: [0.3, 0] };
const NEN_CANH = ['Terrain', 'San', 'Song', 'RuongLua'];
const BONG = /^(CayTanRong|Tre|Dua|Chuoi|Rao|CotDen|ThungNhua|DuongXi|NhaDan)/; /* bối cảnh có bóng đổ; đất, sân, đường, sông, ruộng, cỏ chỉ nhận bóng */
const NHIEU = `
float vdH(vec3 p){ p = fract(p * 0.3183099 + vec3(0.71, 0.113, 0.419)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vdN(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(vdH(i), vdH(i + vec3(1,0,0)), f.x), mix(vdH(i + vec3(0,1,0)), vdH(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(vdH(i + vec3(0,0,1)), vdH(i + vec3(1,0,1)), f.x), mix(vdH(i + vec3(0,1,1)), vdH(i + vec3(1,1,1)), f.x), f.y), f.z); }
float vdF(vec3 x){ return vdN(x) * 0.55 + vdN(x * 2.03 + 7.1) * 0.3 + vdN(x * 4.1 + 3.7) * 0.15; }`;
export function vetDung(m, [chay, chan]) {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uVet = { value: new T.Vector3(chay, chan, 1.8) };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vVetW;\nvarying float vVetDung;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvVetW = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvVetDung = 1.0 - abs(normalize(mat3(modelMatrix) * objectNormal).y);'); /* vVetDung: 1 = mặt đứng, 0 = mặt nằm */
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vVetW;\nvarying float vVetDung;\nuniform vec3 uVet;' + NHIEU)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 pm = vVetW * 8.0; /* mét */
        float chanK = clamp((1.0 - smoothstep(0.0, uVet.z, pm.y)) * vdF(pm * 0.9) * 1.6 * uVet.y * vVetDung, 0.0, 1.0);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.17, 0.145, 0.115), chanK);
        float chayK = clamp(smoothstep(0.50, 0.70, vdF(vec3(pm.x * 1.7, pm.y * 0.045, pm.z * 1.7))) * 0.6 * uVet.x * vVetDung, 0.0, 1.0);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.25, 0.15, 0.085), chayK);
        diffuseColor.rgb *= mix(0.9, 1.05, vdN(pm * 0.22)); }`);
  };
  m.customProgramCacheKey = () => 'vetDung' + chay + '_' + chan;
}

const dangTai = new Map();
/* assets: URL thư mục; tep: [thiết bị .glb, bối cảnh .glb, mốc .json]; mon: tên món (nút Mon_<món>); phan: phần tách riêng web điều khiển. */
export function taiSaBanGLB({ assets, tep, mon, phan, nenCanh = NEN_CANH, bong = BONG, vet = VET_VAI, ten = 'sa bàn' }) {
  const khoa = new URL(tep[0], assets).href;
  if (dangTai.has(khoa)) return dangTai.get(khoa);
  const ld = new GLTFLoader();
  const p = Promise.all([ld.loadAsync(khoa), ld.loadAsync(new URL(tep[1], assets).href),
    fetch(new URL(tep[2], assets).href).then((r) => { if (!r.ok) throw new Error('không tải được ' + tep[2]); return r.json(); })]).then(([than, canh, moc]) => {
    const thieu = [...mon.map((m) => 'Mon_' + m), ...phan].filter((t) => !than.scene.getObjectByName(t)).concat(nenCanh.filter((t) => !canh.scene.getObjectByName(t)));
    if (thieu.length) throw new Error(`GLB ${ten} thiếu phần có tên: ` + thieu.join(', '));
    const da = new Set();
    than.scene.traverse((x) => {
      if (!x.isMesh) return;
      x.castShadow = x.receiveShadow = true;
      for (const m of [].concat(x.material)) {
        if (!m?.isMeshStandardMaterial || da.has(m)) continue;
        da.add(m); m.envMapIntensity = ANH_SANG.moiTruong; /* cùng mức phản chiếu với thư viện chất liệu chung */
        const v = vet[m.userData.mauVai || m.userData.vai || m.userData.chucNang];
        if (v) vetDung(m, v);
      }
    });
    const goc = canh.scene.getObjectByName('Goc_BoiCanh') || canh.scene; /* gốc tỉ lệ 1/8 của bối cảnh */
    for (const part of goc.children) part.traverse((x) => {
      if (!x.isMesh) return;
      x.receiveShadow = true; x.castShadow = bong.test(part.name); x.raycast = () => {};
      for (const m of [].concat(x.material)) { /* lá cây có alpha: cắt theo ngưỡng thay cho trộn mờ (không lỗi thứ tự vẽ); lưới rào giữ trộn mờ */
        if (m?.map && m.transparent && !/Lưới rào/.test(m.name)) { m.transparent = false; m.alphaTest = 0.4; m.side = T.DoubleSide; m.depthWrite = true; }
      }
    });
    canh.scene.name = 'BoiCanhSaBan';
    return { than: than.scene, canh: canh.scene, moc };
  }).catch((error) => { dangTai.delete(khoa); throw error; });
  dangTai.set(khoa, p);
  return p;
}

/* Sân khấu sa bàn nhà máy. names: { món: chữ thẻ }; mauTen: { món: màu thẻ }; view: khung vào bài; khung: { tên: khung cận (cum: món còn hiện thẻ) }.
   neoThe(id, hộp mét, P): chỗ neo thẻ riêng của bài (không trả gì thì neo trên nóc món). */
export function taoSanKhau(host, action, { nhaMay, ten, names, mauTen = {}, view, khung: KHUNG = {}, neoThe }) {
  const stage = createStage(host, { leader: true, oversample: 1.75, smooth: true, maxRatio: 1.75 }), { scene, camera } = stage;
  stage.renderer.toneMappingExposure = ANH_SANG.phoiSang;
  scene.background = new T.Color(ANH_SANG.troi[2]);
  stage.setEnvironment('./assets/env/pano_lab.jpg');
  camera.far = 400; camera.updateProjectionMatrix();
  stage.dangTaiCanh = taiTroiNgoai().then((troi) => datTroiNgoai(stage, [0, 0], troi)).catch((e) => console.warn('Trời ngoài trời tải lỗi, giữ nền trơn.', e));

  const root = new T.Group(); root.name = ten; scene.add(root);
  const than = nhaMay.than.clone(true), canh = nhaMay.canh.clone(true), moc = nhaMay.moc;
  root.add(canh, than); root.updateMatrixWorld(true);
  const N = (n) => than.getObjectByName(n);
  const P = ([x, y, z]) => new T.Vector3(x * U, y * U, z * U);
  const live = new T.Group(); live.name = 'PhanSong'; scene.add(live);
  const rieng = (o) => { const ra = []; o.traverse((x) => { if (x.isMesh) { x.material = x.material.clone(); ra.push(x.material); } }); return ra; };

  /* món có thẻ tên: chạm, thẻ, hộp chạm trùng hộp bao */
  const items = {}, tagEls = {};
  for (const id of Object.keys(names)) {
    const obj = N('Mon_' + id), hop = moc.mon[id].hop, [x0, y0, z0, x1, y1, z1] = hop;
    stage.pickable(obj, id);
    const hit = new T.Mesh(new T.BoxGeometry((x1 - x0) * U, (y1 - y0) * U, (z1 - z0) * U), new T.MeshBasicMaterial({ visible: false }));
    hit.position.copy(P([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2])); hit.userData.noFit = true; live.add(hit); stage.pickable(hit, id);
    items[id] = { id, spec: { tag: names[id] }, obj, touch: true };
    const neo = neoThe?.(id, hop, P) || P([(x0 + x1) / 2, y1 + 0.6, (z0 + z1) / 2]);
    tagEls[id] = stage.addTag(id, names[id], neo, { color: mauTen[id], onClick: () => action(id) });
  }
  stage.setPickHandler((id) => action(String(id)));

  /* hộp trên màn của từng món (cùng quy ước kit/labset.js monRect; E12, E14) và khung máy quay theo tên */
  const BX = new T.Box3(), PV = new T.Vector3();
  let khung = view, khungKey = null, cyNay = null;
  stage.monRect = () => {
    const w = host.clientWidth, h = host.clientHeight, ra = []; if (!w || !h) return ra;
    camera.updateMatrixWorld();
    for (const it of Object.values(items)) {
      if (khung.cum && !khung.cum.includes(it.id)) continue;
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      it.obj.updateWorldMatrix(true, true);
      it.obj.traverseVisible((o) => {
        if (!o.isMesh || o.userData.noFit) return;
        BX.setFromObject(o); if (BX.isEmpty()) return;
        for (let k = 0; k < 8; k++) {
          PV.set(k & 1 ? BX.max.x : BX.min.x, k & 2 ? BX.max.y : BX.min.y, k & 4 ? BX.max.z : BX.min.z).project(camera); if (PV.z > 1) return;
          const x = (PV.x * 0.5 + 0.5) * w, y = (-PV.y * 0.5 + 0.5) * h; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        }
      });
      if (x1 > x0 && y1 > y0) ra.push({ id: it.id, ban: 'nhamay', l: x0, t: y0, r: x1, b: y1 });
    }
    return ra;
  };
  const datKhung = (ngay) => stage.focus({ ...khung, cy: khung.cy ?? cyNay ?? 0.5 }, ngay);
  const canhKhung = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; const cy = w / h < 1.3 ? 0.58 : 0.5; if (cy !== cyNay) { cyNay = cy; datKhung(true); } };
  canhKhung(); new ResizeObserver(canhKhung).observe(host);
  function chonKhung(key = 'vao') { if (key === khungKey) return; const dau = khungKey === null; khungKey = key; khung = KHUNG[key] || view; datKhung(dau); }
  const hienThe = (id) => !khung.cum || khung.cum.includes(id);

  /* chấm chất chạy dọc một tuyến ống (điểm tính bằng mét); ve(time, hien 0..1, nhanh) */
  const M4 = new T.Matrix4(), Q0 = new T.Quaternion(), S1 = new T.Vector3(1, 1, 1), S0 = new T.Vector3(0, 0, 0), V = new T.Vector3();
  function chamOng(diem, mau, { r = 0.2, buoc = 2.6 } = {}) {
    const pts = diem.map(P), seg = pts.slice(1).map((p, i) => p.distanceTo(pts[i])), dai = seg.reduce((a, b) => a + b, 0), n = Math.max(3, Math.round(dai / (buoc * U)));
    const im = new T.InstancedMesh(new T.SphereGeometry(r * U, 10, 8), new T.MeshBasicMaterial({ color: new T.Color(mau).lerp(new T.Color('#ffffff'), 0.45), toneMapped: false }), n);
    im.frustumCulled = false; im.raycast = () => {}; im.userData.noFit = true; im.visible = false; live.add(im);
    return { im, ve(time, k = 1, bat = true) {
      im.visible = !!bat && k > 0; if (!im.visible) return;
      const hien = Math.max(2, Math.round(n * (0.35 + 0.65 * k)));
      for (let i = 0; i < n; i++) {
        let l = ((time * 0.16 * (0.6 + 0.4 * k) + i / hien) % 1) * dai, j = 0; while (j < seg.length - 1 && l > seg[j]) { l -= seg[j]; j++; }
        V.lerpVectors(pts[j], pts[j + 1], Math.min(1, l / seg[j])); M4.compose(V, Q0, i < hien ? S1 : S0); im.setMatrixAt(i, M4);
      }
      im.instanceMatrix.needsUpdate = true;
    } };
  }
  /* mặt số: tấm đặt sát mặt đồng hồ của GLB, bài vẽ chữ lên canvas; ve(khoá, hàm vẽ(c, w, h)) chỉ vẽ lại khi khoá đổi */
  function matSo(tam, [rong, cao], { px = [512, 214] } = {}) {
    const cv = document.createElement('canvas'); [cv.width, cv.height] = px;
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
    const m = new T.Mesh(new T.PlaneGeometry(rong * U, cao * U), new T.MeshBasicMaterial({ map: tex, toneMapped: false }));
    m.position.copy(P(tam)).add(new T.Vector3(0, 0, 0.004)); m.raycast = () => {}; m.userData.noFit = true; live.add(m);
    let khoa = null;
    return { mesh: m, ve(k, fn) { if (k === khoa) return; khoa = k; fn(cv.getContext('2d'), cv.width, cv.height); tex.needsUpdate = true; } };
  }
  return { stage, scene, camera, root, than, moc, N, P, live, rieng, items, tagEls, benches: { nhamay: { id: 'nhamay', items } }, chonKhung, hienThe, khungNay: () => khung, chamOng, matSo };
}
