/* Bộ máy Lab khám phá 3D, dùng chung cho mọi vật: chỉ đọc vat.json + GLB tách mảnh + mô-đun hoạt động của vật.
   Hình phụ thuộc đúng bốn thứ: u (hoạt động), tách (0–1), mặt cắt (0–1), chặng và lớp đang bật. Máy quay và độ mờ chuyển dần theo thời gian, không đụng số liệu. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { taoLapRap, capChong } from './lap_rap.js';
import { vatLieuSoi, taoNen, taoMoiTruong, vatLieuMatCat } from './chat_lieu_soi.js';

export const CHANG = ['tong_quan', 'soi_xuyen', 'boc_tach', 'chi_tiet'];
const V3 = THREE.Vector3;
const kep = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

export async function taoMay({ khung, goc, vat, taiHoatDong, taiHieuUng, khiDoi = () => {}, tienDo = () => {} }) {
  const dv = vat.don_vi_mm;
  const chuKy = vat.hoat_dong?.chu_ky ?? 0;

  /* ---- dựng cảnh ---- */
  const renderer = new THREE.WebGLRenderer({ antialias: true, stencil: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
  renderer.setPixelRatio(2); /* màn thường cũng vẽ gấp đôi rồi thu lại: mép mặt cắt (bỏ điểm theo mặt phẳng) không được khử răng cưa sẵn */
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.localClippingEnabled = true;
  khung.appendChild(renderer.domElement);
  const canh = new THREE.Scene();
  const nen = taoNen(); canh.add(nen);
  canh.environment = taoMoiTruong(renderer);
  const may = new THREE.PerspectiveCamera(28, 1, 0.05, 80);
  const chinh = new THREE.DirectionalLight(0xfff4e6, 2.1); chinh.position.set(-2.5, 6.5, 4.5);
  chinh.castShadow = true; chinh.shadow.mapSize.set(2048, 2048); chinh.shadow.bias = -0.0006; chinh.shadow.normalBias = 0.012; chinh.shadow.radius = 5;
  const ven = new THREE.DirectionalLight(0x9fc0ff, 1.5); ven.position.set(4, 2.5, -6);
  canh.add(chinh, chinh.target, ven);

  /* ---- nạp mẫu ---- */
  const gltf = await new Promise((ok, loi) => new GLTFLoader().load(goc + vat.glb, ok, (e) => tienDo(e.total ? e.loaded / e.total : 0), loi));
  const bo = await (await fetch(goc + vat.glb, { method: 'HEAD' })).headers.get('content-length');
  const thongTin = { byte: +bo || 0, tamGiac: 0, nut: (gltf.parser.json.nodes || []).filter((n) => n.mesh !== undefined).map((n) => n.name) };

  /* khung vật → khung web: X vật hướng về người xem, Y vật (trục chính) nghiêng `nghieng_do` so với phương ngang */
  const gocVat = new THREE.Group(); canh.add(gocVat);
  const ng = (vat.tu_the?.nghieng_do ?? 90) * Math.PI / 180;
  gocVat.matrixAutoUpdate = false;
  gocVat.matrix.makeBasis(new V3(0, 0, 1), new V3(Math.cos(ng), Math.sin(ng), 0), new V3(-Math.sin(ng), Math.cos(ng), 0));
  gocVat.updateMatrixWorld(true);

  const lapRap = taoLapRap(vat.manh, vat.so_bac);
  const lopSoi = new Set(vat.lop.filter((l) => l.soi).map((l) => l.id));
  const nhomCat = new Set(vat.mat_cat?.nhom ?? []);
  const soiChung = { vo: 0x86b0ff, bong: 0x7f92c4 };

  /* ---- mỗi mảnh: khớp (tâm quay, tên id) chứa các lưới; bản soi xuyên; bộ tô mặt cắt ---- */
  const manh = new Map();
  const matCat = vatLieuMatCat();
  const vatLieuDem = (mat, phep) => new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false, side: mat, stencilWrite: true, stencilFunc: THREE.AlwaysStencilFunc, stencilFail: phep, stencilZFail: phep, stencilZPass: phep });
  gltf.scene.updateMatrixWorld(true);
  let thuTu = 1;
  for (const m of vat.manh) {
    const nut = gltf.scene.getObjectByName(m.id);
    if (!nut) continue;
    const khop = new THREE.Group(); khop.name = m.id;
    khop.position.copy(nut.position); khop.quaternion.copy(nut.quaternion);
    const than = new THREE.Group(); khop.add(than); gocVat.add(khop);
    const M = { m, khop, than, nghi: nut.position.clone(), xoay: nut.quaternion.clone(), luoi: [], soi: [], cat: null, matSoi: vatLieuSoi(lopSoi.has(m.nhom) ? soiChung.vo : soiChung.bong), do: 1, doSoi: 0, dichDo: 1, dichSoi: 0, lech: new V3(), sang: 0 };
    const phang = nhomCat.has(m.nhom) ? new THREE.Plane() : null;
    const ds = []; nut.traverse((o) => { if (o.isMesh) ds.push(o); });
    for (const o of ds) {
      const mat = o.material.clone();
      mat.envMapIntensity = 1; if (mat.aoMap) mat.aoMapIntensity = 1;
      if (mat.map) mat.map.anisotropy = 8; if (mat.normalMap) mat.normalMap.anisotropy = 8;
      const l = new THREE.Mesh(o.geometry, mat);
      l.scale.copy(nut.scale); l.castShadow = l.receiveShadow = true; l.renderOrder = 100; l.userData = { id: m.id, chinh: true };
      than.add(l); M.luoi.push(l);
      thongTin.tamGiac += o.geometry.index.count / 3;
      const s = new THREE.Mesh(o.geometry, M.matSoi); s.scale.copy(nut.scale); s.renderOrder = 150; s.visible = false; than.add(s); M.soi.push(s);
    }
    if (phang) {
      M.cat = { phang, dem: [], nap: null };
      const lui = vatLieuDem(THREE.BackSide, THREE.IncrementWrapStencilOp), toi = vatLieuDem(THREE.FrontSide, THREE.DecrementWrapStencilOp);
      lui.clippingPlanes = toi.clippingPlanes = [phang];
      for (const l of M.luoi) for (const x of [lui, toi]) { const d = new THREE.Mesh(l.geometry, x); d.scale.copy(l.scale); d.renderOrder = thuTu; d.visible = false; than.add(d); M.cat.dem.push(d); }
      const hop = new THREE.Box3().setFromObject(than, true);
      const co = Math.ceil(hop.getSize(new V3()).length()) + 1;
      const g = new THREE.PlaneGeometry(co, co); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * co * 7, uv.getY(i) * co * 7);
      g.rotateY(Math.PI / 2);
      M.cat.nap = new THREE.Mesh(g, matCat); M.cat.nap.renderOrder = thuTu + 0.1; M.cat.nap.visible = false; M.cat.nap.onAfterRender = (r) => r.clearStencil();
      gocVat.add(M.cat.nap);
      thuTu++;
    }
    manh.set(m.id, M);
  }

  const taoHD = await taiHoatDong();
  const hd = taoHD ? taoHD(vat) : { trangThai: () => ({ u: 0, ky: 0, manh: {}, so: {} }) };
  const taoHU = await taiHieuUng?.();
  const hieuUng = taoHU ? taoHU({ goc: gocVat, vat, hd, manh, dv }) : null;

  /* ---- trạng thái ---- */
  const tt = { u: 40, chay: true, tiLe: vat.hoat_dong?.toc_do.find((t) => t.mac_dinh)?.ti_le ?? 0.02, chang: 'tong_quan', tach: 0, cat: 0, chon: null, re: null, lop: Object.fromEntries([...vat.lop.map((l) => [l.id, true]), [vat.lop_hieu_ung?.id ?? '_', true]]) };
  let song = hd.trangThai(tt.u);
  const mTam = new THREE.Matrix4(), qTam = new THREE.Quaternion(), trucX = new V3(1, 0, 0), vTam = new V3();

  /* đặt mọi mảnh theo (u, tach): chỉ phụ thuộc tham số */
  function datManh(u, tach) {
    const t = hd.trangThai(u);
    for (const [id, M] of manh) {
      const a = t.manh[id], e = lapRap.doLech(id, tach);
      M.lech.set(e[0] / dv, e[1] / dv, e[2] / dv);
      M.khop.position.copy(M.nghi).add(M.lech);
      if (a?.dich) M.khop.position.add(vTam.set(a.dich[0] / dv, a.dich[1] / dv, a.dich[2] / dv));
      M.khop.quaternion.copy(M.xoay);
      if (a?.quay) M.khop.quaternion.premultiply(qTam.setFromAxisAngle(trucX, a.quay));
      M.than.scale.set(1, a?.co ?? 1, 1);
    }
    return t;
  }

  /* hộp bao của từng mảnh trong khung vật (mm), tính từ đỉnh thật ở tư thế hiện tại */
  const diemMau = new Map();
  for (const [id, M] of manh) {
    const ds = [];
    M.than.updateMatrixWorld(true);
    for (const l of M.luoi) { const P = l.geometry.attributes.position, s = l.scale.x; for (let i = 0; i < P.count; i++) ds.push(P.getX(i) * s, P.getY(i) * s, P.getZ(i) * s); }
    diemMau.set(id, new Float32Array(ds));
  }
  const maTran = (M) => { mTam.compose(M.khop.position, M.khop.quaternion, M.than.scale); return mTam.elements; };
  function hopManh(id, buoc = 1) {
    const M = manh.get(id), P = diemMau.get(id), e = maTran(M), min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length; i += 3 * buoc) for (let k = 0; k < 3; k++) { const v = e[k] * P[i] + e[4 + k] * P[i + 1] + e[8 + k] * P[i + 2] + e[12 + k]; if (v < min[k]) min[k] = v; if (v > max[k]) max[k] = v; }
    return { min: min.map((v) => v * dv), max: max.map((v) => v * dv) };
  }
  /* hộp quét: mảnh ở mọi u, chưa tách. Dùng để đặt máy quay, nhãn, nét dẫn (không rung theo máy chạy) */
  const quet = new Map();
  for (let i = 0; i < (chuKy ? 16 : 1); i++) {
    datManh(i * chuKy / 16, 0);
    for (const id of manh.keys()) { const h = hopManh(id, 3), q = quet.get(id); if (!q) quet.set(id, h); else for (let k = 0; k < 3; k++) { q.min[k] = Math.min(q.min[k], h.min[k]); q.max[k] = Math.max(q.max[k], h.max[k]); } }
  }
  const tamQuet = (id) => { const q = quet.get(id); return new V3((q.min[0] + q.max[0]) / 2 / dv, (q.min[1] + q.max[1]) / 2 / dv, (q.min[2] + q.max[2]) / 2 / dv); };

  /* ---- nét dẫn về chỗ cũ ---- */
  const coCha = vat.manh.filter((m) => m.cha && manh.has(m.id));
  const netHinh = new THREE.BufferGeometry();
  const netViTri = new THREE.BufferAttribute(new Float32Array(coCha.length * 6), 3), netDai = new THREE.BufferAttribute(new Float32Array(coCha.length * 2), 1);
  netHinh.setAttribute('position', netViTri); netHinh.setAttribute('lineDistance', netDai);
  const net = new THREE.LineSegments(netHinh, new THREE.LineDashedMaterial({ color: 0xaeb9ff, dashSize: 0.045, gapSize: 0.03, transparent: true, opacity: 0.95, toneMapped: false, depthWrite: false }));
  net.frustumCulled = false; net.renderOrder = 160; gocVat.add(net);
  function datNet() {
    let co = false;
    coCha.forEach((m, i) => {
      const a = manh.get(m.id), b = manh.get(m.cha), hien = tt.lop[m.nhom] !== false && a.lech.distanceTo(b.lech) > 0.02;
      const c = tamQuet(m.id), p = c.clone().add(a.lech), q = c.clone().add(hien ? b.lech : a.lech);
      netViTri.setXYZ(i * 2, p.x, p.y, p.z); netViTri.setXYZ(i * 2 + 1, q.x, q.y, q.z);
      netDai.setX(i * 2, 0); netDai.setX(i * 2 + 1, p.distanceTo(q)); co ||= hien;
    });
    netViTri.needsUpdate = netDai.needsUpdate = true; net.visible = co;
  }

  /* ---- mặt cắt: mỗi mảnh có mặt phẳng riêng đi theo mảnh khi tách ---- */
  const pTam = new THREE.Plane();
  function datMatCat() {
    const c = vat.mat_cat; if (!c) return;
    const bat = tt.cat > 0.001, x = (c.tu + (c.den - c.tu) * tt.cat) / dv;
    for (const M of manh.values()) {
      if (!M.cat) continue;
      const hien = bat && tt.lop[M.m.nhom] !== false && !(tt.chang === 'chi_tiet' && tt.chon !== M.m.id);
      const doi = hien !== !!M.cat.bat; M.cat.bat = hien;
      M.cat.phang.copy(pTam.set(new V3(-1, 0, 0), x + M.lech.x)).applyMatrix4(gocVat.matrixWorld);
      M.cat.nap.position.set(x + M.lech.x, M.khop.position.y, M.khop.position.z); M.cat.nap.visible = hien;
      for (const d of M.cat.dem) d.visible = hien;
      if (doi) { const p = hien ? [M.cat.phang] : null; for (const l of M.luoi) { l.material.clippingPlanes = p; l.material.clipShadows = !!p; l.material.needsUpdate = true; } M.matSoi.clippingPlanes = p; M.matSoi.needsUpdate = true; }
    }
  }

  /* ---- mức hiện của từng mảnh theo chặng, lớp, mảnh đang chọn ---- */
  function datDich() {
    for (const [id, M] of manh) {
      const hien = tt.lop[M.m.nhom] !== false, vo = lopSoi.has(M.m.nhom);
      if (tt.chang === 'chi_tiet' && tt.chon) { const c = id === tt.chon; M.dichDo = c ? 1 : 0; M.dichSoi = c ? 0 : hien ? (vo ? 0.2 : 0.34) : 0; }
      else if (tt.chang === 'soi_xuyen' && vo) { M.dichDo = 0; M.dichSoi = hien ? 1 : 0; }
      else { M.dichDo = hien ? 1 : 0; M.dichSoi = 0; }
    }
  }
  let toi = 0;
  function muotHien(k) {
    let xong = true;
    const ganDen = (a, b) => { const v = a + (b - a) * k; if (Math.abs(v - b) < 0.004) return b; xong = false; return v; };
    for (const [id, M] of manh) {
      M.do = ganDen(M.do, M.dichDo); M.doSoi = ganDen(M.doSoi, M.dichSoi);
      const s = tt.re === id && tt.chon !== id ? 1 : 0; M.sang = ganDen(M.sang, s);
      const dac = M.do >= 1;
      for (const l of M.luoi) {
        const m = l.material; l.visible = M.do > 0.01;
        if (m.transparent === dac) { m.transparent = !dac; m.depthWrite = dac; m.needsUpdate = true; }
        m.opacity = M.do; l.castShadow = M.do > 0.5;
        m.emissive.setRGB(0.36 * M.sang, 0.31 * M.sang, 0.95 * M.sang); m.emissiveIntensity = 0.34;
      }
      for (const s2 of M.soi) s2.visible = M.doSoi > 0.004;
      M.matSoi.uniforms.uDo.value = M.doSoi * (1 + 0.9 * M.sang);
    }
    toi = ganDen(toi, tt.chang === 'soi_xuyen' ? 1 : tt.chang === 'chi_tiet' ? 0.55 : 0);
    nen.material.uniforms.uToi.value = toi;
    return xong;
  }

  /* ---- máy quay: hướng do người xem giữ, tâm và khoảng cách tự vừa khung ---- */
  const dk = new OrbitControls(may, renderer.domElement);
  dk.enablePan = false; dk.enableDamping = true; dk.dampingFactor = 0.09; dk.rotateSpeed = 0.85; dk.zoomSpeed = 0.8; dk.minPolarAngle = 0.12; dk.maxPolarAngle = Math.PI - 0.25;
  const HUONG = { tong_quan: [-0.52, 0.36, 1], soi_xuyen: [-0.24, 0.16, 1], boc_tach: [-0.86, 0.5, 1], chi_tiet: [-0.55, 0.34, 1] };
  const quay = { tam: new V3(), kc: 8, he: 1, dichTam: new V3(), dichKc: 8, huong: new V3(...HUONG.tong_quan).normalize(), dichHuong: null, lucCham: -1e9, dangKeo: false, gocLuon: 0 };
  may.position.copy(quay.huong).multiplyScalar(quay.kc);
  let W = 1, H = 1, le = { trai: 40, phai: 40, tren: 40, duoi: 40 };
  dk.addEventListener('start', () => { quay.dangKeo = true; quay.dichHuong = null; });
  dk.addEventListener('end', () => { quay.dangKeo = false; quay.lucCham = performance.now(); quay.he = kep(may.position.distanceTo(dk.target) / quay.dichKc, 0.3, 2.2); });
  renderer.domElement.addEventListener('wheel', () => { quay.lucCham = performance.now(); setTimeout(() => { quay.he = kep(may.position.distanceTo(dk.target) / quay.dichKc, 0.3, 2.2); }, 0); }, { passive: true });

  function diemVua() {
    const ds = [];
    for (const [id, M] of manh) {
      if (tt.chang === 'chi_tiet' && tt.chon ? id !== tt.chon : tt.lop[M.m.nhom] === false) continue;
      const q = quet.get(id);
      for (let i = 0; i < 8; i++) ds.push(new V3((i & 1 ? q.max : q.min)[0] / dv, (i & 2 ? q.max : q.min)[1] / dv, (i & 4 ? q.max : q.min)[2] / dv).add(M.lech).applyMatrix4(gocVat.matrixWorld));
    }
    return ds;
  }
  function vuaKhung(huong) {
    const ds = diemVua(); if (!ds.length) return;
    const z = huong.clone().normalize(), x = new V3(0, 1, 0).cross(z).normalize(), y = z.clone().cross(x);
    const chi = tt.chang === 'chi_tiet' && tt.chon;
    const tv = Math.tan(may.fov * Math.PI / 360), th = tv * W / H;
    /* phần khung dùng được sau khi chừa lề cho nhãn */
    const kx = (W - le.trai - le.phai) / W * (chi ? 0.72 : 1), ky = (H - le.tren - le.duoi) / H * (chi ? 0.72 : 1);
    const lx = (le.trai - le.phai) / W, ly = (le.duoi - le.tren) / H;
    const c = ds.reduce((a, p) => a.add(p), new V3()).multiplyScalar(1 / ds.length);
    let kc = 5;
    for (let n = 0; n < 14; n++) {
      let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
      for (const p of ds) { const d = p.clone().sub(c), s = Math.max(0.05, kc - d.dot(z)), u = d.dot(x) / (s * th), v = d.dot(y) / (s * tv); a0 = Math.min(a0, u); a1 = Math.max(a1, u); b0 = Math.min(b0, v); b1 = Math.max(b1, v); }
      c.addScaledVector(x, ((a0 + a1) / 2 - lx) * kc * th).addScaledVector(y, ((b0 + b1) / 2 - ly) * kc * tv);
      kc *= Math.max((a1 - a0) / 2 / kx, (b1 - b0) / 2 / ky);
    }
    quay.dichTam.copy(c); quay.dichKc = Math.max(kc, 0.9);
  }
  function capNhatMay(dt, bayGio) {
    const k = 1 - Math.exp(-dt * 5.5);
    const huong = may.position.clone().sub(dk.target).normalize();
    if (quay.dichHuong) { huong.lerp(quay.dichHuong, k).normalize(); if (huong.distanceTo(quay.dichHuong) < 0.004) quay.dichHuong = null; }
    const luon = tt.chang === 'tong_quan' && tt.chay && !quay.dangKeo && !quay.dichHuong && bayGio - quay.lucCham > 2500;
    if (luon) { quay.gocLuon += dt; huong.applyAxisAngle(new V3(0, 1, 0), Math.cos(quay.gocLuon * 0.3) * 0.055 * dt); }
    vuaKhung(quay.dichHuong ?? huong);
    dk.target.lerp(quay.dichTam, k);
    const kc = quay.dangKeo ? may.position.distanceTo(dk.target) : THREE.MathUtils.lerp(may.position.distanceTo(dk.target), quay.dichKc * quay.he, k);
    may.position.copy(dk.target).addScaledVector(huong, kc);
    dk.minDistance = quay.dichKc * 0.3; dk.maxDistance = quay.dichKc * 2.2;
    dk.update();
    may.near = Math.max(0.02, kc * 0.02); may.far = kc * 6; may.updateProjectionMatrix();
    const b = Math.max(2.4, quay.dichKc * 0.32), s = chinh.shadow.camera;
    chinh.target.position.copy(dk.target); chinh.position.copy(dk.target).add(vTam.set(-2.5, 6.5, 4.5).setLength(b * 2.2));
    if (Math.abs(s.right - b) > 0.05) { s.left = -b; s.right = b; s.top = b; s.bottom = -b; s.near = 0.1; s.far = b * 5; s.updateProjectionMatrix(); }
  }

  /* ---- chọn, rê ---- */
  const tiaDo = new THREE.Raycaster(), chuot = new THREE.Vector2();
  function manhTai(x, y) {
    const r = renderer.domElement.getBoundingClientRect();
    chuot.set((x - r.left) / r.width * 2 - 1, -(y - r.top) / r.height * 2 + 1); tiaDo.setFromCamera(chuot, may);
    const trong = [], ngoai = [];
    for (const M of manh.values()) { if (tt.lop[M.m.nhom] === false) continue; const mo = M.dichDo < 1; for (const l of M.luoi) { const v = l.visible; l.visible = true; (mo && lopSoi.has(M.m.nhom) ? ngoai : trong).push(l); l.userData.v = v; } }
    const loc = (ds) => tiaDo.intersectObjects(ds, false).find((h) => { const c = manh.get(h.object.userData.id).cat; return !c?.bat || c.phang.distanceToPoint(h.point) >= 0; });
    const h = loc(trong) ?? loc(ngoai);
    for (const l of [...trong, ...ngoai]) l.visible = l.userData.v;
    return h?.object.userData.id ?? null;
  }
  let nhan0 = null, reLuc = 0;
  renderer.domElement.addEventListener('pointerdown', (e) => { nhan0 = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!nhan0 || Math.hypot(e.clientX - nhan0[0], e.clientY - nhan0[1]) > 5) { nhan0 = null; return; }
    nhan0 = null; const id = manhTai(e.clientX, e.clientY); if (id) api.chon(id);
  });
  renderer.domElement.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || e.buttons || performance.now() - reLuc < 60) return; reLuc = performance.now();
    const id = manhTai(e.clientX, e.clientY); renderer.domElement.style.cursor = id ? 'pointer' : 'grab';
    if (id !== tt.re) { tt.re = id; } khiDoi('re', { id, x: e.clientX, y: e.clientY });
  });
  renderer.domElement.addEventListener('pointerleave', () => { tt.re = null; khiDoi('re', { id: null }); });

  /* ---- vòng vẽ ---- */
  let truoc = performance.now(), dangChuyen = null, khungVe = 0;
  function ve(dt, bayGio) {
    if (tt.chay && chuKy) tt.u = (tt.u + dt * vat.hoat_dong.u_moi_giay_that * tt.tiLe) % chuKy;
    if (dangChuyen) { dangChuyen.t = kep(dangChuyen.t + dt / dangChuyen.dai); const e = dangChuyen.t, m = e * e * (3 - 2 * e); tt.tach = dangChuyen.tu + (dangChuyen.den - dangChuyen.tu) * m; if (e >= 1) dangChuyen = null; khiDoi('tach', tt.tach); }
    song = datManh(tt.u, tt.tach);
    datNet(); datMatCat();
    muotHien(1 - Math.exp(-dt * 9));
    capNhatMay(dt, bayGio);
    if (hieuUng) {
      const lopKhi = tt.lop[vat.lop_hieu_ung.id] !== false && tt.chang !== 'chi_tiet';
      hieuUng.capNhat(song, { hien: lopKhi ? kep(1 - tt.tach * 14) : 0, coDiem: H * renderer.getPixelRatio() });
    }
    nen.material.uniforms.uTi.value = W / H;
    renderer.render(canh, may);
    khungVe++;
    khiDoi('khung', song);
  }
  function lap(bayGio) { const dt = Math.min(0.05, (bayGio - truoc) / 1000); truoc = bayGio; ve(dt, bayGio); requestAnimationFrame(lap); }

  function doiCo() {
    const r = khung.getBoundingClientRect(); W = Math.max(50, r.width); H = Math.max(50, r.height);
    renderer.setSize(W, H, false); may.aspect = W / H; may.updateProjectionMatrix();
  }
  new ResizeObserver(doiCo).observe(khung); doiCo();

  const chieu = (p) => { const v = p.clone().project(may); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, truoc: v.z < 1 }; };

  const api = {
    vat, hd, manh, trangThai: tt, thongTin, renderer, may, dieuKhien: dk,
    get song() { return song; },
    datU(u, dung = true) { tt.u = chuKy ? ((u % chuKy) + chuKy) % chuKy : 0; if (dung) api.phat(false); khiDoi('u', tt.u); },
    phat(b = !tt.chay) { tt.chay = b; khiDoi('chay', b); },
    datTocDo(k) { tt.tiLe = k; khiDoi('toc_do', k); },
    datTach(t, tuTu = false) { dangChuyen = null; if (tuTu) dangChuyen = { tu: tt.tach, den: kep(t), t: 0, dai: 0.4 + 1.2 * Math.abs(t - tt.tach) }; else { tt.tach = kep(t); khiDoi('tach', tt.tach); } },
    datCat(t) { tt.cat = kep(t); khiDoi('cat', tt.cat); },
    datLop(id, b) { tt.lop[id] = b; datDich(); khiDoi('lop', { id, b }); },
    datLe(l) { le = { ...le, ...l }; },
    datChang(c, { giuGoc = false } = {}) {
      if (c === 'chi_tiet' && !tt.chon) tt.chon = vat.manh_dau ?? vat.manh[0].id;
      if (c !== 'chi_tiet') tt.chon = null;
      const cu = tt.chang; tt.chang = c; quay.he = 1;
      if (c === 'tong_quan' || c === 'soi_xuyen') { api.datTach(0, true); if (c === 'tong_quan') api.datCat(0); }
      if (c === 'boc_tach' && cu !== 'chi_tiet' && tt.tach < 0.3) api.datTach(0.5, true);
      if (!giuGoc) quay.dichHuong = new V3(...HUONG[c]).normalize();
      datDich(); khiDoi('chang', c);
    },
    chon(id) {
      if (!manh.has(id)) return;
      const daO = tt.chang === 'chi_tiet'; tt.chon = id; tt.re = null; quay.he = 1;
      const m = manh.get(id).m; if (tt.lop[m.nhom] === false) api.datLop(m.nhom, true);
      if (!daO) api.datChang('chi_tiet', { giuGoc: true }); else { datDich(); khiDoi('chang', 'chi_tiet'); }
    },
    veLaiGoc() { quay.he = 1; quay.dichHuong = new V3(...HUONG[tt.chang]).normalize(); },
    /* điểm mốc (mm, khung vật) của một mảnh → toạ độ màn hình trong khung */
    chieuMoc(id, mm) { const M = manh.get(id); return chieu(new V3(mm[0] / dv, mm[1] / dv, mm[2] / dv).add(M.lech).applyMatrix4(gocVat.matrixWorld)); },
    /* đi thẳng tới trạng thái cuối, bỏ chuyển động dần (chụp ảnh, tự kiểm) */
    toiDich() { if (dangChuyen) { tt.tach = dangChuyen.den; dangChuyen = null; khiDoi('tach', tt.tach); } for (let i = 0; i < 60; i++) ve(0, performance.now()), muotHien(1), capNhatMay(0.4, 0); ve(0, performance.now()); },
    datManh, hopManh, capChong, lapRap, quet, soi: (id) => manh.get(id).doSoi,
    /* điểm của vật đang hiện, chiếu lên màn hình (để đo chữ đè vật) */
    diemManHinh(buoc = 40) { const out = []; for (const [id, M] of manh) { if (tt.lop[M.m.nhom] === false) continue; const P = diemMau.get(id), e = maTran(M).slice(); for (let i = 0; i < P.length; i += 3 * buoc) { const v = new V3(e[0] * P[i] + e[4] * P[i + 1] + e[8] * P[i + 2] + e[12], e[1] * P[i] + e[5] * P[i + 1] + e[9] * P[i + 2] + e[13], e[2] * P[i] + e[6] * P[i + 1] + e[10] * P[i + 2] + e[14]); out.push(chieu(v.applyMatrix4(gocVat.matrixWorld))); } } return out; },
    get soKhung() { return khungVe; },
  };
  /* dựng sẵn mọi biến thể chất liệu (đặc, mờ, bị cắt, soi xuyên) khi còn màn chờ, để lần đầu đổi chặng không khựng */
  function dungSan() {
    vuaKhung(quay.huong); dk.target.copy(quay.dichTam); may.position.copy(dk.target).addScaledVector(quay.huong, quay.dichKc); may.lookAt(dk.target); may.updateMatrixWorld();
    for (const cat of [1, 0]) {
      tt.cat = cat; datMatCat(); net.visible = true;
      for (const mo of [true, false]) {
        for (const M of manh.values()) {
          for (const l of M.luoi) { const m = l.material; m.transparent = mo; m.depthWrite = !mo; m.needsUpdate = true; l.visible = true; }
          for (const s of M.soi) s.visible = mo;
        }
        renderer.render(canh, may);
      }
    }
  }
  dungSan();
  datDich(); vuaKhung(quay.huong); dk.target.copy(quay.dichTam); may.position.copy(dk.target).addScaledVector(quay.huong, quay.dichKc);
  requestAnimationFrame(lap);
  return api;
}
