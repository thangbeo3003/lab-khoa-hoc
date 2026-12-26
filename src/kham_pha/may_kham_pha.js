/* Bộ máy Lab khám phá 3D, dùng chung cho mọi vật: chỉ đọc vat.json + GLB tách mảnh + mô-đun hoạt động của vật.
   Hình phụ thuộc đúng năm thứ: u (hoạt động), tham số của vật (tt.tham, khai ở vat.tham_so), tách (0–1), mặt cắt (0–1), chặng và lớp đang bật.
   Hai kiểu hoạt động: theo chu kì (`chu_ky`, giai đoạn là khoảng của u) và theo cảnh (`loai: 'canh'`, giai đoạn là một bộ giá trị tham số `dat`, u chạy mãi). Máy quay và độ mờ chuyển dần theo thời gian, không đụng số liệu.
   Máy quay có hai chế độ: tự do (người xem giữ hướng, máy tự vừa khung) và tiêu điểm (tt.xem khác null: góc máy tính từ u theo giai_doan[].tieu_diem). */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../../vendor/meshoptimizer/meshopt_decoder.module.js';
import { taoLapRap, capChong } from './lap_rap.js';
import { vatLieuSoi, taoNen, taoMoiTruong, vatLieuMatCat, vatLieuTro } from './chat_lieu_soi.js';
import { taoTieuDiem, tronTuThe, nhip } from './tieu_diem.js';

export const CHANG = ['tong_quan', 'soi_xuyen', 'boc_tach', 'chi_tiet'];
const V3 = THREE.Vector3;
const kep = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

export async function taoMay({ khung, goc, vat, taiHoatDong, taiHieuUng, khiDoi = () => {}, tienDo = () => {} }) {
  const dv = vat.don_vi_mm;
  const chuKy = vat.hoat_dong?.chu_ky ?? 0, theoCanh = vat.hoat_dong?.loai === 'canh';
  const thamDs = vat.tham_so ?? [], thamMac = Object.fromEntries(thamDs.map((t) => [t.id, t.mac_dinh]));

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
  const gltf = await new Promise((ok, loi) => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(goc + vat.glb, ok, (e) => tienDo(e.total ? e.loaded / e.total : 0), loi));
  const bo = await (await fetch(goc + vat.glb, { method: 'HEAD' })).headers.get('content-length');
  const thongTin = { byte: +bo || 0, tamGiac: 0, nut: (gltf.parser.json.nodes || []).filter((n) => n.mesh !== undefined).map((n) => n.name) };

  /* khung vật → khung web. `tu_the.truc`: hướng của X, Y, Z vật trên web; không khai thì X vật hướng về người xem, Y vật (trục chính) nghiêng `nghieng_do` so với phương ngang */
  const gocVat = new THREE.Group(); canh.add(gocVat);
  const ng = (vat.tu_the?.nghieng_do ?? 90) * Math.PI / 180;
  gocVat.matrixAutoUpdate = false;
  if (vat.tu_the?.truc) gocVat.matrix.makeBasis(...vat.tu_the.truc.map((t) => new V3(...t)));
  else gocVat.matrix.makeBasis(new V3(0, 0, 1), new V3(Math.cos(ng), Math.sin(ng), 0), new V3(-Math.sin(ng), Math.cos(ng), 0));
  gocVat.updateMatrixWorld(true);

  const lapRap = taoLapRap(vat.manh, vat.so_bac);
  const lopSoi = new Set(vat.lop.filter((l) => l.soi).map((l) => l.id));
  const nhomCat = new Set(vat.mat_cat?.nhom ?? []);
  const soiChung = { vo: 0x86b0ff, bong: 0x7f92c4 };

  /* ---- mỗi mảnh: khớp (tâm quay, tên id) chứa các lưới; bản soi xuyên; lớp sáng khi trỏ; bộ tô mặt cắt ---- */
  const manh = new Map();
  const matCat = vatLieuMatCat(), matTro = vatLieuTro();
  const kCat = 'xyz'.indexOf(vat.mat_cat?.truc ?? 'x'), phapCat = new V3().setComponent(kCat, -1); /* trục của mặt cắt trong khung vật */
  const mauLuc = new THREE.Color(vat.mau_luc ?? '#ff7a1c');
  const mauAm = new THREE.Color(1.0, 0.16, 0.03), mauSoiAm = new THREE.Color(0xff6a33), mauTam = new THREE.Color();
  const vatLieuDem = (mat, phep) => new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false, side: mat, stencilWrite: true, stencilFunc: THREE.AlwaysStencilFunc, stencilFail: phep, stencilZFail: phep, stencilZPass: phep });
  gltf.scene.updateMatrixWorld(true);
  let thuTu = 1;
  for (const m of vat.manh) {
    const nut = gltf.scene.getObjectByName(m.id);
    if (!nut) continue;
    const khop = new THREE.Group(); khop.name = m.id;
    khop.position.copy(nut.position); khop.quaternion.copy(nut.quaternion);
    const than = new THREE.Group(); khop.add(than); gocVat.add(khop);
    const M = { m, khop, than, nghi: nut.position.clone(), xoay: nut.quaternion.clone(), luoi: [], soi: [], tro: [], cat: null, matSoi: vatLieuSoi(lopSoi.has(m.nhom) ? soiChung.vo : soiChung.bong), do: 1, doSoi: 0, dichDo: 1, dichSoi: 0, lech: new V3(), sang: 0, sangKy: 0, dichSangKy: 0, diu: 0, dichDiu: 0, am: 0, luc: 0 };
    M.mauSoi = M.matSoi.uniforms.uMau.value.clone();
    const phang = nhomCat.has(m.nhom) ? new THREE.Plane() : null;
    const ds = []; nut.traverse((o) => { if (o.isMesh) ds.push(o); });
    for (const o of ds) {
      const mat = o.material.clone();
      mat.envMapIntensity = 1; if (mat.aoMap) mat.aoMapIntensity = 1;
      if (mat.map) mat.map.anisotropy = 8; if (mat.normalMap) mat.normalMap.anisotropy = 8;
      const l = new THREE.Mesh(o.geometry, mat);
      l.scale.copy(nut.scale); l.castShadow = l.receiveShadow = true; l.renderOrder = 100; l.userData = { id: m.id, chinh: true, mau: mat.color.clone() };
      than.add(l); M.luoi.push(l);
      thongTin.tamGiac += o.geometry.index.count / 3;
      const s = new THREE.Mesh(o.geometry, M.matSoi); s.scale.copy(nut.scale); s.renderOrder = 150; s.visible = false; than.add(s); M.soi.push(s);
      const k = new THREE.Mesh(o.geometry, matTro); k.scale.copy(nut.scale); k.renderOrder = 240; k.visible = false; than.add(k); M.tro.push(k);
    }
    if (phang) {
      M.cat = { phang, dem: [], nap: null };
      const lui = vatLieuDem(THREE.BackSide, THREE.IncrementWrapStencilOp), toi = vatLieuDem(THREE.FrontSide, THREE.DecrementWrapStencilOp);
      lui.clippingPlanes = toi.clippingPlanes = [phang];
      for (const l of M.luoi) for (const x of [lui, toi]) { const d = new THREE.Mesh(l.geometry, x); d.scale.copy(l.scale); d.renderOrder = thuTu; d.visible = false; than.add(d); M.cat.dem.push(d); }
      const hop = new THREE.Box3().setFromObject(than, true);
      const co = Math.ceil(hop.getSize(new V3()).length()) + 1;
      const g = new THREE.PlaneGeometry(co, co); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * co * 7, uv.getY(i) * co * 7);
      if (kCat === 0) g.rotateY(Math.PI / 2); else if (kCat === 1) g.rotateX(-Math.PI / 2);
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

  /* ---- trạng thái ----
     xem: null (tự do) | { loai: 'ky', ky } một giai đoạn | { loai: 'theo_ky' } máy quay theo giai đoạn | { loai: 'luot', buoc } "Xem từng giai đoạn" */
  const tt = { u: 40, chay: true, tiLe: vat.hoat_dong?.toc_do.find((t) => t.mac_dinh)?.ti_le ?? 0.02, chang: 'tong_quan', tach: 0, cat: 0, chon: null, re: null, tro: null, xem: null, theoKy: false, tuChay: true, tham: { ...thamMac }, lop: Object.fromEntries([...vat.lop.map((l) => [l.id, true]), [vat.lop_hieu_ung?.id ?? '_', true]]) };
  /* tham số: `chuyen` là lần đổi đang dở của tham số kiểu chọn, `pha` là góc do vật cộng dồn (hd.tienPha) để đổi tham số giữa chừng hình không nhảy.
     thamVe: đang vẽ, có cả hai. thamTinh: chỉ giá trị đã đặt, dùng để tự kiểm và tính sẵn góc máy */
  let chuyen = {}, keoTham = {}, pha = null, phienTham = 0;
  const thamTinh = (dat) => (thamDs.length ? { ...thamMac, ...tt.tham, ...dat } : undefined);
  const thamVe = () => (thamDs.length ? { ...tt.tham, chuyen, pha: pha ?? undefined } : undefined);
  let song = hd.trangThai(tt.u, thamVe());
  const mTam = new THREE.Matrix4(), qTam = new THREE.Quaternion(), trucX = new V3(1, 0, 0), vTam = new V3();
  const giamCD = matchMedia('(prefers-reduced-motion: reduce)');

  /* đặt mọi mảnh theo (u, tham số của vật, tach): chỉ phụ thuộc đầu vào. Mỗi mảnh nhận: dich [mm], quay quanh trục X, hoặc q (quaternion, cho mảnh quay quanh trục khác), co, am, luc */
  function datManh(u, tach, tham = thamTinh()) {
    const t = hd.trangThai(u, tham);
    for (const [id, M] of manh) {
      const a = t.manh[id], e = lapRap.doLech(id, tach);
      M.lech.set(e[0] / dv, e[1] / dv, e[2] / dv);
      M.khop.position.copy(M.nghi).add(M.lech);
      if (a?.dich) M.khop.position.add(vTam.set(a.dich[0] / dv, a.dich[1] / dv, a.dich[2] / dv));
      M.khop.quaternion.copy(M.xoay);
      if (a?.quay) M.khop.quaternion.premultiply(qTam.setFromAxisAngle(trucX, a.quay));
      if (a?.q) M.khop.quaternion.premultiply(qTam.fromArray(a.q));
      M.than.scale.set(1, a?.co ?? 1, 1);
      M.am = a?.am ?? 0; M.luc = a?.luc ?? 0;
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
  /* mỗi `buoc` đỉnh lấy một, ở tư thế hiện tại, trong khung web */
  function diemThe(id, buoc) {
    const P = diemMau.get(id), e = maTran(manh.get(id)).slice(), ds = [];
    for (let i = 0; i < P.length; i += 3 * buoc) ds.push(new V3(e[0] * P[i] + e[4] * P[i + 1] + e[8] * P[i + 2] + e[12], e[1] * P[i] + e[5] * P[i + 1] + e[9] * P[i + 2] + e[13], e[2] * P[i] + e[6] * P[i + 1] + e[10] * P[i + 2] + e[14]).applyMatrix4(gocVat.matrixWorld));
    return ds;
  }
  /* hộp quét: mảnh ở mọi u, chưa tách. Dùng để đặt máy quay, nhãn, nét dẫn (không rung theo máy chạy) */
  const quet = new Map();
  const tuTheMau = theoCanh ? vat.hoat_dong.giai_doan.flatMap((g) => [0, 67, 155].map((u) => [u, thamTinh(g.dat)])) : Array.from({ length: chuKy ? 16 : 1 }, (_, i) => [i * chuKy / 16]);
  for (const [u, tham] of tuTheMau) {
    datManh(u, 0, tham);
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
      const xM = x + M.lech.getComponent(kCat);
      M.cat.phang.copy(pTam.set(phapCat, xM)).applyMatrix4(gocVat.matrixWorld);
      M.cat.nap.position.copy(M.khop.position).setComponent(kCat, xM); M.cat.nap.visible = hien;
      for (const d of M.cat.dem) d.visible = hien;
      if (doi) { const p = hien ? [M.cat.phang] : null; for (const l of M.luoi) { l.material.clippingPlanes = p; l.material.clipShadows = !!p; l.material.needsUpdate = true; } M.matSoi.clippingPlanes = p; M.matSoi.needsUpdate = true; }
    }
  }

  /* ---- mức hiện của từng mảnh theo chặng, lớp, mảnh đang chọn, tiêu điểm ---- */
  function datDich() {
    const c = canhHien();
    for (const [id, M] of manh) {
      const hien = tt.lop[M.m.nhom] !== false, vo = lopSoi.has(M.m.nhom), lam = !!c?.manh.includes(id);
      M.dichSangKy = lam ? 1 : 0; M.dichDiu = c && !lam && !c.giu_sang?.includes(id) ? 1 : 0;
      if (tt.chang === 'chi_tiet' && tt.chon) { const r = id === tt.chon; M.dichDo = r ? 1 : 0; M.dichSoi = r ? 0 : hien ? (vo ? 0.2 : 0.34) : 0; }
      else if (c ? c.lop_mo?.includes(M.m.nhom) || c.manh_mo?.includes(id) : tt.chang === 'soi_xuyen' && vo) { M.dichDo = 0; M.dichSoi = hien ? (c && !lam ? 0.62 : 1) : 0; }
      else { M.dichDo = hien ? 1 : 0; M.dichSoi = 0; }
    }
  }
  let toi = 0;
  const mauKy = new THREE.Color(0, 0, 0); let lucHien = 0; /* 0–1: có tô mảnh truyền lực không (tắt theo lớp hiệu ứng, và ở Chi tiết) */
  function muotHien(k) {
    let xong = true, coTro = false;
    const ganDen = (a, b) => { const v = a + (b - a) * k; if (Math.abs(v - b) < 0.004) return b; xong = false; return v; };
    const c = canhHien(), mo = vat.lop_hieu_ung && tt.lop[vat.lop_hieu_ung.id] !== false && tt.chang !== 'chi_tiet' && tt.tach < 0.07 && Math.max(0, ...Object.values(doMo())) > 0.3; /* cùng luật với hiệu ứng: vỏ còn kín hoặc đang tách thì giữ màu thật */
    lucHien = ganDen(lucHien, mo ? c?.luc_to ?? 1 : 0); if (c) mauKy.set(vat.hoat_dong.giai_doan[c.ky].mau);
    for (const [id, M] of manh) {
      M.do = ganDen(M.do, M.dichDo); M.doSoi = ganDen(M.doSoi, M.dichSoi);
      M.sang = ganDen(M.sang, (tt.re === id || tt.tro === id) && tt.chon !== id ? 1 : 0);
      M.sangKy = ganDen(M.sangKy, M.dichSangKy); M.diu = ganDen(M.diu, M.dichDiu);
      const dac = M.do >= 1, am = tt.chang === 'chi_tiet' && tt.chon !== id ? 0 : M.am;
      const luc = lucHien * M.luc, diu = M.diu * (1 - luc); /* mảnh đang truyền lực: ngả màu lực, không bị làm dịu */
      for (const l of M.luoi) {
        const m = l.material; l.visible = M.do > 0.01;
        if (m.transparent === dac) { m.transparent = !dac; m.depthWrite = dac; m.needsUpdate = true; }
        m.opacity = M.do; l.castShadow = M.do > 0.5;
        m.color.copy(l.userData.mau).multiplyScalar(1 - 0.5 * diu); if (luc > 0) m.color.lerp(mauLuc, 0.72 * luc); if (c?.manh_noi?.includes(id)) m.color.lerp(mauKy, 0.75 * M.sangKy);
        m.emissive.setRGB(0.122 * M.sang, 0.105 * M.sang, 0.323 * M.sang).add(mauTam.copy(mauKy).multiplyScalar(0.045 * M.sangKy)).add(mauTam.copy(mauAm).multiplyScalar(0.13 * am)); if (luc > 0) m.emissive.add(mauTam.copy(mauLuc).multiplyScalar(0.26 * luc));
      }
      for (const s of M.soi) s.visible = M.doSoi > 0.004;
      M.matSoi.uniforms.uDo.value = M.doSoi * (1 + 0.9 * M.sang + 0.35 * M.sangKy + 1.5 * am + 0.4 * luc);
      M.matSoi.uniforms.uMau.value.copy(M.mauSoi).lerp(mauSoiAm, Math.min(1, am * 1.15)); if (luc > 0) M.matSoi.uniforms.uMau.value.lerp(mauLuc, 0.7 * luc);
      const tro = tt.tro === id && tt.chon !== id; for (const t of M.tro) t.visible = tro; coTro ||= tro;
    }
    matTro.uniforms.uDo.value = coTro ? ganDen(matTro.uniforms.uDo.value, 1) : 0;
    toi = ganDen(toi, c ? 0.9 : tt.chang === 'soi_xuyen' ? 1 : tt.chang === 'chi_tiet' ? 0.55 : 0);
    nen.material.uniforms.uToi.value = toi;
    return xong;
  }
  /* lớp vỏ nào đang mở cho nhìn vào trong: 0 = đặc, che kín; 1 = đã mờ, đã tắt hoặc đã cắt quá nửa. Hiệu ứng bên trong chỉ hiện theo mức này */
  function doMo() {
    const o = {};
    for (const M of manh.values()) if (lopSoi.has(M.m.nhom)) o[M.m.nhom] = Math.min(o[M.m.nhom] ?? 1, 1 - M.do);
    for (const id in o) { o[id] = kep(o[id] * 1.6 - 0.6); if (nhomCat.has(id)) o[id] = Math.max(o[id], nhip((tt.cat - 0.4) / 0.3)); }
    return o;
  }

  /* ---- máy quay tự do: hướng do người xem giữ, tâm và khoảng cách tự vừa khung ---- */
  const dk = new OrbitControls(may, renderer.domElement);
  dk.enablePan = false; dk.enableDamping = true; dk.dampingFactor = 0.09; dk.rotateSpeed = 0.85; dk.zoomSpeed = 0.8; dk.minPolarAngle = 0.12; dk.maxPolarAngle = Math.PI - 0.25;
  const HUONG = { tong_quan: [-0.52, 0.36, 1], soi_xuyen: [-0.24, 0.16, 1], boc_tach: [-0.86, 0.5, 1], chi_tiet: [-0.55, 0.34, 1], ...vat.goc_nhin };
  /* tay = true: người xem đã giành máy quay khi đang ở tiêu điểm, máy đứng yên theo tay tới khi bấm "Về tiêu điểm" */
  const quay = { tam: new V3(), kc: 8, he: 1, dichTam: new V3(), dichKc: 8, huong: new V3(...HUONG.tong_quan).normalize(), dichHuong: null, lucCham: -1e9, dangKeo: false, gocLuon: 0, tay: false };
  const veHuongChang = () => { quay.he = 1; quay.dichHuong = new V3(...HUONG[tt.chang]).normalize(); };
  may.position.copy(quay.huong).multiplyScalar(quay.kc);
  let W = 1, H = 1, le = { trai: 40, phai: 40, tren: 40, duoi: 40 };
  const doHe = () => { if (!quay.tay && !tt.xem) quay.he = kep(may.position.distanceTo(dk.target) / quay.dichKc, 0.3, 2.2); };
  dk.addEventListener('start', () => { quay.dangKeo = true; });
  dk.addEventListener('end', () => { quay.dangKeo = false; quay.lucCham = performance.now(); doHe(); });
  renderer.domElement.addEventListener('wheel', () => { quay.lucCham = performance.now(); huyTuDong(); setTimeout(doHe, 0); }, { passive: true });

  /* tâm và khoảng cách để đám điểm vừa khít phần khung dùng được, nhìn theo `huong` */
  function tinhVua(ds, huong, he = 1) {
    const z = huong.clone().normalize(), x = new V3(0, 1, 0).cross(z).normalize(), y = z.clone().cross(x);
    const tv = Math.tan(may.fov * Math.PI / 360), th = tv * W / H;
    /* phần khung dùng được sau khi chừa lề cho nhãn */
    const kx = (W - le.trai - le.phai) / W * he, ky = (H - le.tren - le.duoi) / H * he;
    const lx = (le.trai - le.phai) / W, ly = (le.duoi - le.tren) / H;
    const n = ds.length, P = new Float64Array(n * 3), c = [0, 0, 0];
    ds.forEach((p, i) => { P[i * 3] = p.dot(x); P[i * 3 + 1] = p.dot(y); P[i * 3 + 2] = p.dot(z); for (let k = 0; k < 3; k++) c[k] += P[i * 3 + k] / n; });
    let kc = 5;
    for (let v = 0; v < 14; v++) {
      let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
      for (let i = 0; i < n; i++) {
        const s = Math.max(0.05, kc - (P[i * 3 + 2] - c[2])), p = (P[i * 3] - c[0]) / (s * th), q = (P[i * 3 + 1] - c[1]) / (s * tv);
        if (p < a0) a0 = p; if (p > a1) a1 = p; if (q < b0) b0 = q; if (q > b1) b1 = q;
      }
      c[0] += ((a0 + a1) / 2 - lx) * kc * th; c[1] += ((b0 + b1) / 2 - ly) * kc * tv;
      kc *= Math.max((a1 - a0) / 2 / kx, (b1 - b0) / 2 / ky);
    }
    return { tam: new V3().addScaledVector(x, c[0]).addScaledVector(y, c[1]).addScaledVector(z, c[2]), kc };
  }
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
    const v = tinhVua(ds, huong, tt.chang === 'chi_tiet' && tt.chon ? manh.get(tt.chon).m.vua ?? 0.72 : 1); /* `vua`: mảnh nhỏ chạy vòng rộng thì khai để xem gần hơn */
    quay.dichTam.copy(v.tam); quay.dichKc = Math.max(v.kc, 90 / dv); /* không vào gần hơn 90 mm */
  }

  /* ---- máy quay ở tiêu điểm: mỗi cảnh cho một tư thế cố định theo cỡ khung, nên cùng u và cùng chế độ thì cùng góc ---- */
  const td = taoTieuDiem(vat.hoat_dong?.giai_doan, chuKy);
  const GIAY_BAY = 0.8, tuTheNho = new Map(), diemNho = new Map();
  let bay = null, uBay = null, nghi = 0, catDich = null, catNguoi = null, tocNguoi = null, canhCu = null;
  /* điểm mẫu của các mảnh làm việc, ở mọi tư thế trong khoảng u của cảnh */
  function diemCanh(c) {
    if (!diemNho.has(c)) {
      const ds = [], n = 6, g = vat.hoat_dong.giai_doan[c.ky];
      for (let i = 0; i <= n; i++) { if (theoCanh) datManh(i * 51, 0, thamTinh(g.dat)); else datManh(c.tu + (c.den - 0.01 - c.tu) * i / n, 0); for (const id of c.manh_khung ?? c.manh) ds.push(...diemThe(id, Math.max(1, Math.floor(diemMau.get(id).length / 3 / 130)))); }
      for (const q of c.diem_khung ?? []) ds.push(new V3(...q).divideScalar(dv).applyMatrix4(gocVat.matrixWorld)); /* điểm mm phải lọt khung dù không thuộc mảnh nào của cảnh */
      datManh(tt.u, tt.tach, thamVe()); diemNho.set(c, ds);
    }
    return diemNho.get(c);
  }
  function tuThe(c) {
    const khoa = [td.canh.indexOf(c), W, H, le.trai, le.phai, le.tren, le.duoi].join();
    if (!tuTheNho.has(khoa)) {
      const h = new V3(...c.huong).normalize(), v = tinhVua(diemCanh(c), h);
      if (tuTheNho.size > 200) tuTheNho.clear();
      tuTheNho.set(khoa, { huong: h.toArray(), tam: v.tam.toArray(), kc: v.kc * (c.khoang_cach ?? 1) });
    }
    return tuTheNho.get(khoa);
  }
  /* các cảnh đang góp vào góc máy; null là máy quay tự do. Phát nhanh quá `theo_ky_toi_da` thì không lướt theo giai đoạn (chóng mặt) */
  function cacCanh() {
    const x = tt.xem; if (!x || !td.canh.length) return null;
    if (x.loai === 'luot') { const c = td.buoc[x.buoc].canh; return c ? [{ canh: c, k: 1 }] : null; }
    if (x.loai === 'ky') return td.tai(tt.u, { ky: x.ky, bac: giamCD.matches });
    return tt.tiLe <= (vat.hoat_dong.theo_ky_toi_da ?? 1) + 1e-9 ? td.tai(tt.u, { rong: 34, bac: giamCD.matches }) : null;
  }
  function canhHien() { const ds = cacCanh(); return ds ? td.chinh(ds) : null; }
  const tuTheDich = (ds) => (ds.length < 2 ? tuThe(ds[0].canh) : tronTuThe(tuThe(ds[0].canh), tuThe(ds[1].canh), ds[1].k));
  const tuTheNay = () => { const h = may.position.clone().sub(dk.target), kc = h.length(); return { huong: h.divideScalar(kc).toArray(), tam: dk.target.toArray(), kc }; };
  const datTuThe = (t) => { dk.target.fromArray(t.tam); may.position.fromArray(t.huong).multiplyScalar(t.kc).add(dk.target); may.lookAt(dk.target); };
  function batBay() {
    quay.tay = false; quay.dichHuong = null;
    dk.enableDamping = false; dk.update(); dk.enableDamping = true; /* bỏ đà xoay còn lại của tay */
    bay = giamCD.matches ? null : { tu: tuTheNay(), t: 0 };
  }
  /* người xem kéo hoặc cuộn: máy thôi tự bay ngay, đứng đúng chỗ đang ở; lượt "Xem từng giai đoạn" cũng dừng */
  function huyTuDong() {
    if (!tt.xem || quay.tay) return;
    const c = canhHien();
    if (!c) { thoatXem(); return; } /* đang ở toàn cảnh: máy vốn theo tay */
    if (tt.xem.loai === 'luot') { tt.xem = { loai: 'ky', ky: c.ky }; luot = null; thamNguoi = null; }
    quay.tay = true; bay = null; khiDoi('xem', tt.xem); /* chỉ máy quay dừng; u vẫn chạy nốt tới giai đoạn đã chọn, không thì hình kẹt ở giai đoạn khác */
  }

  function capNhatMay(dt, bayGio) {
    const ds = cacCanh();
    let kcDen = quay.dichKc;
    if (quay.tay) { dk.update(); kcDen = may.position.distanceTo(dk.target); }
    else if (ds) {
      const dich = tuTheDich(ds);
      if (bay) { bay.t = kep(bay.t + dt / GIAY_BAY); datTuThe(tronTuThe(bay.tu, dich, nhip(bay.t))); if (bay.t >= 1) bay = null; }
      else if (tt.xem.loai === 'theo_ky' && !giamCD.matches) datTuThe(tronTuThe(tuTheNay(), dich, 1 - Math.exp(-dt * 9)));
      else datTuThe(dich);
      kcDen = dich.kc; dk.minDistance = dich.kc * 0.3; dk.maxDistance = Math.max(16, dich.kc * 4);
    } else {
      const k = giamCD.matches ? 1 : 1 - Math.exp(-dt * 5.5);
      const huong = may.position.clone().sub(dk.target).normalize();
      if (quay.dichHuong) { huong.lerp(quay.dichHuong, k).normalize(); if (huong.distanceTo(quay.dichHuong) < 0.004) quay.dichHuong = null; }
      const luon = tt.chang === 'tong_quan' && tt.chay && !giamCD.matches && !quay.dangKeo && !quay.dichHuong && bayGio - quay.lucCham > 2500;
      if (luon) { quay.gocLuon += dt; huong.applyAxisAngle(new V3(0, 1, 0), Math.cos(quay.gocLuon * 0.3) * 0.055 * dt); }
      vuaKhung(quay.dichHuong ?? huong);
      dk.target.lerp(quay.dichTam, k);
      const kc = quay.dangKeo ? may.position.distanceTo(dk.target) : THREE.MathUtils.lerp(may.position.distanceTo(dk.target), quay.dichKc * quay.he, k);
      may.position.copy(dk.target).addScaledVector(huong, kc);
      dk.minDistance = quay.dichKc * 0.3; dk.maxDistance = quay.dichKc * 2.2;
      dk.update(); kcDen = quay.dichKc;
    }
    const kc = may.position.distanceTo(dk.target);
    may.near = Math.max(0.02, kc * 0.02); may.far = kc * 3 + 14; may.updateProjectionMatrix();
    const b = Math.max(2.4, kcDen * 0.32), s = chinh.shadow.camera;
    chinh.target.position.copy(dk.target); chinh.position.copy(dk.target).add(vTam.set(-2.5, 6.5, 4.5).setLength(b * 2.2));
    if (Math.abs(s.right - b) > 0.05) { s.left = -b; s.right = b; s.top = b; s.bottom = -b; s.near = 0.1; s.far = b * 5; s.updateProjectionMatrix(); }
  }

  /* ---- u chạy theo thời gian: tự do · lặp trong một giai đoạn · theo từng bước của lượt xem ---- */
  const NGHI_CUOI = 0.9;
  let thamNguoi = null; /* tham số trước lượt xem, trả lại khi lượt xem chạy hết hoặc bị thoát */
  let luot = null; /* { cho, den, conLai, toc } của bước đang xem */
  /* tới u mới: chạy mượt nếu ở ngay phía trước, còn xa thì nhảy thẳng */
  function denU(u) {
    const d = (u - tt.u + chuKy) % chuKy;
    if (d > 0.01 && d <= chuKy * 0.31 && !giamCD.matches) uBay = { tu: tt.u, d, t: 0 }; else { uBay = null; tt.u = u; }
  }
  const uMoiGiay = () => { const h = vat.hoat_dong; return h.u_theo ? tt.tham[h.u_theo.tham] * h.u_theo.he_so : h.u_moi_giay_that; };
  /* vật chạy theo cảnh: u chạy mãi; lượt xem dừng ở mỗi cảnh đủ giây rồi sang cảnh sau, hình vẫn chạy */
  function tienCanh(dt) {
    tienTham(dt);
    const du = tt.chay ? dt * uMoiGiay() * tt.tiLe : 0, x = tt.xem;
    if (hd.tienPha) { pha ??= hd.phaTai(tt.u, tt.tham); tt.u += du; pha = hd.tienPha(pha, tt.u, du, thamVe()); } else tt.u += du;
    if (x?.loai !== 'luot' || bay || !tt.chay) return;
    const b = td.buoc[x.buoc];
    if (!b.canh) { luot.conLai -= dt; if (luot.conLai <= 0) { if (b.cuoi) api.veToanCanh(); else sangBuoc(x.buoc + 1); } return; }
    if (!luot.den) { luot.den = true; khiDoi('khoanh_khac', b.canh); }
    if (tt.tuChay) { luot.cho -= dt; if (luot.cho <= 0) sangBuoc(x.buoc + 1); }
  }
  /* tham số đang đổi dở: kiểu chọn đi qua quãng chuyển 0 → 1, kiểu kéo trượt tới giá trị của cảnh */
  function tienTham(dt) {
    for (const t of thamDs) {
      const c = chuyen[t.id], k = keoTham[t.id];
      if (c) { c.p = kep(c.p + dt / (t.chuyen_giay ?? 1)); if (c.p >= 1) delete chuyen[t.id]; phienTham++; }
      if (k) { k.t = kep(k.t + dt / GIAY_BAY); tt.tham[t.id] = k.t >= 1 ? k.den : k.tu + (k.den - k.tu) * nhip(k.t); if (k.t >= 1) delete keoTham[t.id]; phienTham++; khiDoi('tham', { id: t.id, v: tt.tham[t.id] }); }
    }
  }
  const xongTham = () => { for (const id in keoTham) { tt.tham[id] = keoTham[id].den; khiDoi('tham', { id, v: tt.tham[id] }); } chuyen = {}; keoTham = {}; pha = null; phienTham++; };
  const apDat = (dat) => { for (const [id, v] of Object.entries(dat ?? {})) api.datTham(id, v, { tuTu: true }); };
  /* cảnh có tốc độ riêng (chỗ quay chậm thì cho chạy nhanh hơn); cảnh khác trả về tốc độ của người xem */
  const datTocCanh = (c) => { const k = c?.toc_do ?? tocNguoi; if (k !== null && k !== tt.tiLe) { tt.tiLe = k; khiDoi('toc_do', k); } };
  function tienU(dt) {
    if (theoCanh) { tienCanh(dt); return; }
    if (!chuKy) return;
    if (uBay) { uBay.t = kep(uBay.t + dt / GIAY_BAY); tt.u = (uBay.tu + uBay.d * nhip(uBay.t)) % chuKy; if (uBay.t >= 1) uBay = null; return; }
    if (!tt.chay) return;
    const x = tt.xem, buoc = dt * vat.hoat_dong.u_moi_giay_that * tt.tiLe;
    if (x?.loai === 'ky') {
      if (bay) return; /* đợi máy quay tới nơi rồi mới diễn */
      const [a, b] = td.khoangPhat(x.ky);
      if (nghi > 0) { nghi -= dt; if (nghi <= 0) tt.u = a; return; }
      tt.u += buoc; if (tt.u >= b) { tt.u = b - 0.01; nghi = NGHI_CUOI; }
    } else if (x?.loai === 'luot') {
      const b = td.buoc[x.buoc];
      if (b.canh) {
        if (bay) return;
        if (b.canh.khoanh_khac - tt.u > buoc) { tt.u += buoc; return; }
        tt.u = b.canh.khoanh_khac;
        if (!luot.den) { luot.den = true; khiDoi('khoanh_khac', b.canh); }
        if (tt.tuChay) { luot.cho -= dt; if (luot.cho <= 0) sangBuoc(x.buoc + 1); }
      } else {
        const q = Math.min(luot.conLai, dt * luot.toc); luot.conLai -= q; tt.u = (tt.u + q) % chuKy;
        if (luot.conLai <= 1e-6) { if (b.cuoi) api.veToanCanh(); else sangBuoc(x.buoc + 1); }
      }
    } else tt.u = (tt.u + buoc) % chuKy;
  }
  function sangBuoc(i) {
    const b = td.buoc[i];
    tt.xem = { loai: 'luot', buoc: i };
    /* toàn cảnh đầu: chạy hết vòng đang dở, ít nhất nửa vòng, trong 5 giây; toàn cảnh cuối: nửa vòng */
    const conLai = theoCanh ? (b.cuoi ? 2.6 : 2) : b.cuoi ? chuKy / 2 : b.toan ? chuKy - tt.u + (tt.u > chuKy / 2 ? chuKy : 0) : 0;
    luot = { cho: vat.hoat_dong.dung_xem_giay ?? 4.5, den: false, conLai, toc: conLai / (b.cuoi ? 2.6 : 5) };
    if (b.canh) { if (theoCanh) { datTocCanh(b.canh); apDat(vat.hoat_dong.giai_doan[b.canh.ky].dat); } else denU(b.canh.tu); batBay(); } else { bay = null; quay.tay = false; veHuongChang(); }
    khiDoi('xem', tt.xem);
  }
  /* vào hoặc đổi chế độ tiêu điểm: nhớ mặt cắt và tốc độ của người xem để trả lại lúc ra */
  function vaoXem(x) {
    if (tt.chang === 'boc_tach' || tt.chang === 'chi_tiet') api.datChang('soi_xuyen', { giuGoc: true });
    if (!tt.xem) { catNguoi = tt.cat; tocNguoi = tt.tiLe; if (vat.hoat_dong.toc_do_tieu_diem) { tt.tiLe = vat.hoat_dong.toc_do_tieu_diem; khiDoi('toc_do', tt.tiLe); } }
    if (tt.theoKy !== (x.loai === 'theo_ky')) { tt.theoKy = !tt.theoKy; khiDoi('theo_ky', tt.theoKy); }
    if (tt.tach > 0) api.datTach(0, true);
    tt.re = null; nghi = 0; uBay = null; luot = null; tt.xem = x;
  }
  function thoatXem() {
    if (!tt.xem) return;
    tt.xem = null; quay.tay = false; quay.he = 1; bay = null; uBay = null; nghi = 0; luot = null;
    if (catNguoi !== null) { catDich = catNguoi; catNguoi = null; }
    if (thamNguoi) { const t = thamNguoi; thamNguoi = null; apDat(t); }
    if (tocNguoi !== null) { tt.tiLe = tocNguoi; tocNguoi = null; khiDoi('toc_do', tt.tiLe); }
    if (tt.theoKy) { tt.theoKy = false; khiDoi('theo_ky', false); }
    datDich(); khiDoi('xem', null);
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
  renderer.domElement.addEventListener('pointermove', (e) => { if (nhan0 && Math.hypot(e.clientX - nhan0[0], e.clientY - nhan0[1]) > 3) { quay.dichHuong = null; huyTuDong(); } });
  renderer.domElement.addEventListener('pointercancel', () => { nhan0 = null; });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!nhan0 || Math.hypot(e.clientX - nhan0[0], e.clientY - nhan0[1]) > 5) { nhan0 = null; return; }
    nhan0 = null; if (tt.xem?.loai === 'luot') { khiDoi('bam_ngoai'); return; }
    const id = manhTai(e.clientX, e.clientY); if (id) api.chon(id);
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
    tienU(dt);
    const c = canhHien();
    if (c !== canhCu) { canhCu = c; datDich(); if (tt.xem && catNguoi !== null) catDich = c?.mat_cat ?? catNguoi; khiDoi('canh', c); }
    if (catDich !== null) { tt.cat += (catDich - tt.cat) * (giamCD.matches ? 1 : 1 - Math.exp(-dt * 6)); if (Math.abs(tt.cat - catDich) < 0.004) { tt.cat = catDich; catDich = null; } khiDoi('cat', tt.cat); }
    if (dangChuyen) { dangChuyen.t = kep(giamCD.matches ? 1 : dangChuyen.t + dt / dangChuyen.dai); const e = dangChuyen.t; tt.tach = dangChuyen.tu + (dangChuyen.den - dangChuyen.tu) * nhip(e); if (e >= 1) dangChuyen = null; khiDoi('tach', tt.tach); }
    song = datManh(tt.u, tt.tach, thamVe());
    datNet(); datMatCat();
    muotHien(giamCD.matches ? 1 : 1 - Math.exp(-dt * 9));
    capNhatMay(dt, bayGio);
    if (hieuUng) {
      const lopKhi = tt.lop[vat.lop_hieu_ung.id] !== false && tt.chang !== 'chi_tiet';
      /* cảnh đang quay và máy đã tới nơi chưa (0–1): hiệu ứng chỉ dành cho một cảnh thì chờ máy quay tới mới hiện */
      hieuUng.capNhat(song, { hien: lopKhi ? kep(1 - tt.tach * 14) : 0, mo: doMo(), coDiem: H * renderer.getPixelRatio(), canh: cacCanh(), toiNoi: bay ? nhip((bay.t - 0.7) / 0.3) : 1 });
    }
    nen.material.uniforms.uTi.value = W / H;
    renderer.render(canh, may);
    khungVe++;
    khiDoi('khung', song);
  }
  function lap(bayGio) { const dt = kep((bayGio - truoc) / 1000, 0, 0.05); truoc = bayGio; ve(dt, bayGio); requestAnimationFrame(lap); }

  function doiCo() {
    const r = khung.getBoundingClientRect(); W = Math.max(50, r.width); H = Math.max(50, r.height);
    renderer.setSize(W, H, false); may.aspect = W / H; may.updateProjectionMatrix();
  }
  new ResizeObserver(doiCo).observe(khung); doiCo();

  const chieu = (p) => { const v = p.clone().project(may); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, truoc: v.z < 1 }; };

  const api = {
    vat, hd, manh, trangThai: tt, thongTin, renderer, may, dieuKhien: dk, hieuUng,
    get song() { return song; },

    /* ---- tiêu điểm ---- */
    tieuDiem: td, canhHien, tuThe, doMo, huyTuDong, doiCo,
    /* ---- tham số của vật: kiểu chọn đổi qua một quãng chuyển, kiểu kéo đổi ngay (tuTu: trượt tới; ngay: tới thẳng, dùng cho đường dẫn) ---- */
    get phienTham() { return phienTham; }, get dangChuyen() { return Object.keys(chuyen).length > 0; }, thamTinh, tuTheMau, theoCanh,
    datTham(id, v, { tuTu = false, ngay = false } = {}) {
      const t = thamDs.find((x) => x.id === id); if (!t) return;
      phienTham++;
      if (t.kieu === 'chon') {
        v = String(v); if (!t.muc.includes(v) || v === tt.tham[id]) return;
        const c = chuyen[id];
        /* đổi tiếp khi lần trước chưa xong: đi tiếp từ đúng chỗ đang đứng, không nhảy */
        const moi = !c ? { tu: tt.tham[id], p: 0 } : c.p > 0.65 ? { tu: tt.tham[id], p: 1 - c.p } : { tu: c.tu, p: Math.min(c.p, 0.35) };
        tt.tham[id] = v; if (ngay || giamCD.matches || moi.tu === v) delete chuyen[id]; else chuyen[id] = moi;
      } else {
        v = kep(Math.round(v / t.buoc) * t.buoc, t.tu, t.den);
        if (tuTu && !giamCD.matches) { if (v !== tt.tham[id]) keoTham[id] = { tu: tt.tham[id], den: v, t: 0 }; else delete keoTham[id]; return; }
        delete keoTham[id]; tt.tham[id] = v;
      }
      if (ngay) pha = null; khiDoi('tham', { id, v });
    },
    get dangBay() { return !!bay; }, get tay() { return quay.tay; },
    /* giai đoạn đang xem: ở tiêu điểm là giai đoạn đã chọn, còn lại là giai đoạn tại u */
    get kyHien() { const x = tt.xem; return x?.loai === 'ky' ? x.ky : x?.loai === 'luot' ? canhHien()?.ky ?? song.ky : song.ky; },
    /* bay tới tiêu điểm của một giai đoạn rồi phát chậm, lặp trong giai đoạn đó */
    vaoKy(ky) { vaoXem({ loai: 'ky', ky }); batBay(); if (theoCanh) { thamNguoi = null; datTocCanh(td.cua(ky)[0]); apDat(vat.hoat_dong.giai_doan[ky].dat); } else denU(td.khoangPhat(ky)[0]); api.phat(true); datDich(); khiDoi('xem', tt.xem); },
    /* máy quay lướt theo giai đoạn trong lúc phát chậm */
    datTheoKy(b) {
      if (!b) { if (tt.theoKy) api.veToanCanh(); return; }
      vaoXem({ loai: 'theo_ky' }); batBay(); api.phat(true); datDich(); khiDoi('xem', tt.xem);
    },
    /* "Xem từng giai đoạn": toàn cảnh → từng cảnh → toàn cảnh */
    xemTung() { vaoXem({ loai: 'luot', buoc: 0 }); if (thamDs.length) thamNguoi = { ...tt.tham }; api.phat(true); sangBuoc(0); datDich(); },
    tiep() { const x = tt.xem; if (x?.loai !== 'luot') return; api.phat(true); if (x.buoc + 1 < td.buoc.length) sangBuoc(x.buoc + 1); else api.veToanCanh(); },
    datTuChay(b) { tt.tuChay = b; khiDoi('tu_chay', b); },
    /* thôi lượt xem nhưng ở lại tiêu điểm đang đứng */
    dungLuot() { if (tt.xem?.loai !== 'luot') return; const c = canhHien(); if (!c) { thoatXem(); return; } luot = null; thamNguoi = null; tt.xem = { loai: 'ky', ky: c.ky }; khiDoi('xem', tt.xem); },
    veTieuDiem() { if (!tt.xem) return; if (tt.xem.loai === 'ky' && !uBay && chuKy) { const [a, b] = td.khoangPhat(tt.xem.ky); if (tt.u < a || tt.u >= b) denU(a); } batBay(); khiDoi('xem', tt.xem); },
    veToanCanh() { thoatXem(); veHuongChang(); },
    /* sáng một mảnh qua lớp vỏ (rê trong danh sách bộ phận) */
    tro(id) { tt.tro = id && manh.has(id) ? id : null; },

    /* ---- hoạt động ---- */
    datU(u, dung = true) {
      tt.u = chuKy ? ((u % chuKy) + chuKy) % chuKy : theoCanh ? u : 0; uBay = null; nghi = 0; pha = null;
      /* đang xem riêng một giai đoạn mà kéo sang giai đoạn khác: tiêu điểm đi theo */
      if (tt.xem?.loai === 'ky' && chuKy) { const [a, b] = td.khoangPhat(tt.xem.ky); if (tt.u < a || tt.u >= b) { tt.xem = { loai: 'ky', ky: hd.trangThai(tt.u).ky }; if (!quay.tay) batBay(); khiDoi('xem', tt.xem); } }
      if (dung) api.phat(false); khiDoi('u', tt.u);
    },
    phat(b = !tt.chay) { tt.chay = b; khiDoi('chay', b); },
    datTocDo(k) { tt.tiLe = k; if (tt.xem) tocNguoi = theoCanh ? k : null; khiDoi('toc_do', k); if (tt.theoKy && !cacCanh()) veHuongChang(); },
    datTach(t, tuTu = false) { dangChuyen = null; if (tuTu) dangChuyen = { tu: tt.tach, den: kep(t), t: 0, dai: 0.4 + 1.2 * Math.abs(t - tt.tach) }; else { tt.tach = kep(t); khiDoi('tach', tt.tach); } },
    datCat(t) { tt.cat = kep(t); catDich = null; catNguoi = null; khiDoi('cat', tt.cat); },
    datLop(id, b) { tt.lop[id] = b; datDich(); khiDoi('lop', { id, b }); },
    datLe(l) { le = { ...le, ...l }; },
    datChang(c, { giuGoc = false } = {}) {
      thoatXem();
      if (c === 'chi_tiet' && !tt.chon) tt.chon = vat.manh_dau ?? vat.manh[0].id;
      if (c !== 'chi_tiet') tt.chon = null;
      const cu = tt.chang; tt.chang = c; quay.he = 1;
      if (c === 'tong_quan' || c === 'soi_xuyen') { api.datTach(0, true); if (c === 'tong_quan') catDich = 0; }
      if (c === 'boc_tach' && cu !== 'chi_tiet' && tt.tach < 0.3) api.datTach(0.5, true);
      if (!giuGoc) veHuongChang();
      datDich(); khiDoi('chang', c);
    },
    chon(id) {
      if (!manh.has(id)) return;
      thoatXem();
      const daO = tt.chang === 'chi_tiet'; tt.chon = id; tt.re = tt.tro = null; quay.he = 1;
      const m = manh.get(id).m; if (tt.lop[m.nhom] === false) api.datLop(m.nhom, true);
      if (!daO) api.datChang('chi_tiet', { giuGoc: true }); else { datDich(); khiDoi('chang', 'chi_tiet'); }
      if (m.huong_xem) quay.dichHuong = new V3(...m.huong_xem).normalize(); /* mảnh có góc xem riêng để thấy đủ hình */
    },

    /* ---- đo trên màn hình ---- */
    /* điểm mốc (mm, khung vật) của một mảnh → toạ độ màn hình trong khung */
    chieuMoc(id, mm) { const M = manh.get(id); return chieu(new V3(mm[0] / dv, mm[1] / dv, mm[2] / dv).add(M.lech).applyMatrix4(gocVat.matrixWorld)); },
    /* như trên nhưng điểm mốc đi theo mảnh đang chạy (mm ghi ở tư thế u = 0) */
    chieuTheo(id, mm) {
      const M = manh.get(id), p = new V3(mm[0] / dv, mm[1] / dv, mm[2] / dv).sub(M.nghi).applyQuaternion(M.xoay.clone().invert());
      return chieu(p.applyQuaternion(M.khop.quaternion).add(M.khop.position).applyMatrix4(gocVat.matrixWorld));
    },
    /* khung bao trên màn hình của một nhóm mảnh, ở đúng tư thế đang vẽ */
    khungManh(ids) {
      const o = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 };
      for (const id of ids) for (const d of diemThe(id, 3)) { const p = chieu(d); o.x0 = Math.min(o.x0, p.x); o.x1 = Math.max(o.x1, p.x); o.y0 = Math.min(o.y0, p.y); o.y1 = Math.max(o.y1, p.y); }
      return o;
    },
    /* điểm của vật đang hiện, chiếu lên màn hình (để đo chữ đè vật) */
    diemManHinh(buoc = 40) { const out = []; for (const [id, M] of manh) if (tt.lop[M.m.nhom] !== false) for (const d of diemThe(id, buoc)) out.push(chieu(d)); return out; },

    /* ---- tự kiểm, chụp ảnh ---- */
    /* đi thẳng tới trạng thái cuối, bỏ chuyển động dần */
    toiDich() {
      if (uBay) { tt.u = (uBay.tu + uBay.d) % chuKy; uBay = null; }
      if (bay) bay.t = 1;
      xongTham(); ve(0, performance.now());
      if (catDich !== null) { tt.cat = catDich; catDich = null; khiDoi('cat', tt.cat); }
      if (dangChuyen) { tt.tach = dangChuyen.den; dangChuyen = null; khiDoi('tach', tt.tach); }
      datManh(tt.u, tt.tach, thamVe()); muotHien(1);
      for (let i = 0; i < 60; i++) capNhatMay(0.4, 0);
      ve(0, performance.now());
    },
    /* một khung hình với bước thời gian cho trước */
    buoc(dt) { ve(dt, performance.now()); },
    /* chụp và trả nguyên trạng thái đang xem, kể cả chỗ đứng của máy quay */
    chup() {
      const sao = (o) => (o ? { ...o } : o);
      const saoSau = (o) => Object.fromEntries(Object.entries(o).map(([k, c]) => [k, { ...c }]));
      return { tt: { ...tt, lop: { ...tt.lop }, tham: { ...tt.tham }, xem: sao(tt.xem) }, may: may.position.toArray(), tam: dk.target.toArray(), quay: { he: quay.he, tay: quay.tay, dichHuong: quay.dichHuong?.clone() ?? null, gocLuon: quay.gocLuon }, bien: { bay: sao(bay), uBay: sao(uBay), nghi, catDich, catNguoi, tocNguoi, luot: sao(luot), dangChuyen: sao(dangChuyen), chuyen: saoSau(chuyen), keoTham: saoSau(keoTham), pha: sao(pha), thamNguoi: sao(thamNguoi) } };
    },
    tra(x) {
      Object.assign(tt, x.tt, { lop: { ...x.tt.lop }, tham: { ...x.tt.tham } }); phienTham++;
      for (const [id, v] of Object.entries(tt.tham)) khiDoi('tham', { id, v });
      khiDoi('chang', tt.chang); for (const [id, b] of Object.entries(tt.lop)) khiDoi('lop', { id, b });
      khiDoi('toc_do', tt.tiLe); khiDoi('cat', tt.cat); khiDoi('tach', tt.tach); khiDoi('chay', tt.chay); khiDoi('theo_ky', tt.theoKy); khiDoi('tu_chay', tt.tuChay); khiDoi('xem', tt.xem);
      datDich(); muotHien(1); may.position.fromArray(x.may); dk.target.fromArray(x.tam); may.lookAt(dk.target);
      Object.assign(quay, x.quay); ({ bay, uBay, nghi, catDich, catNguoi, tocNguoi, luot, dangChuyen, chuyen, keoTham, pha, thamNguoi } = x.bien);
      ve(0, performance.now());
    },
    datManh, hopManh, capChong, lapRap, quet, soi: (id) => manh.get(id).doSoi,
    get soKhung() { return khungVe; },
  };

  /* dựng sẵn mọi biến thể chất liệu (đặc, mờ, bị cắt, soi xuyên, lớp sáng, hiệu ứng) khi còn màn chờ, để lần đầu đổi chặng không khựng */
  function dungSan() {
    vuaKhung(quay.huong); dk.target.copy(quay.dichTam); may.position.copy(dk.target).addScaledVector(quay.huong, quay.dichKc); may.lookAt(dk.target); may.updateMatrixWorld();
    const M0 = manh.values().next().value, mo = Object.fromEntries([...lopSoi].map((l) => [l, 1]));
    for (const t of M0.tro) t.visible = true;
    for (const cat of [1, 0]) {
      tt.cat = cat; datMatCat(); net.visible = true;
      for (const mo1 of [true, false]) {
        for (const M of manh.values()) {
          for (const l of M.luoi) { const m = l.material; m.transparent = mo1; m.depthWrite = !mo1; m.needsUpdate = true; l.visible = true; }
          for (const s of M.soi) s.visible = mo1;
        }
        renderer.render(canh, may);
      }
    }
    if (hieuUng) vat.hoat_dong.giai_doan.forEach((g, i) => { hieuUng.capNhat(theoCanh ? datManh(0, 0, thamTinh(g.dat)) : datManh((g.tu + g.den) / 2 - (g.den - g.tu) / 3, 0), { hien: 1, mo, coDiem: H * 2, canh: td.cua(i).slice(-1).map((c) => ({ canh: c, k: 1 })) }); renderer.render(canh, may); });
    for (const t of M0.tro) t.visible = false;
  }
  dungSan();
  datDich(); vuaKhung(quay.huong); dk.target.copy(quay.dichTam); may.position.copy(dk.target).addScaledVector(quay.huong, quay.dichKc);
  requestAnimationFrame(lap);
  return api;
}
