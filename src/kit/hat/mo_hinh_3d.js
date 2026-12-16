// BỘ MÁY DẠNG MÔ HÌNH HẠT · 3D (LOGIC_FINAL_MO_HINH_HAT mục 3a, 7). Vẽ MỘT cảnh hạt (do bài dựng từ du_lieu_hat.js) bằng InstancedMesh.
// Ba kiểu hiển thị: 'cau_que' (cầu–que), 'cau_dac' (cầu đặc theo bán kính thật), 'vo_e' (vỏ + chấm electron); thêm 'vat' (cảnh vật thật, mở từ kính soi).
// Động tác: keo (kéo hạt canh.keo dọc trục nối hai hạt, báo onKeo), dem (chạm hạt, báo onBam; hạt có số thì sáng và đánh số), boc 'lop' và 'cat' (bài đưa vào toạ độ, độ mờ).
// Mặc định: kéo trên nền là xoay (OrbitControls, không pan), cuộn là phóng 100–300 %.
// SÂN KHẤU = KHÔNG GIAN 3D KHOA HỌC, NỀN SÁNG (chủ 11/12: "A sáng", LOGIC_FINAL mục 4.0, 5): mô hình lơ lửng trên nền xám rất nhạt trung tính; trên sân khấu chỉ có
//   mô hình, que, viền ô mạng, nhãn, mũi tên, nét đứt hình học, bóng đổ mềm. Không bàn, không đế, không tường. Đã gỡ biến thể &kieu=ban và &nen=toi (tham số cũ bị lờ đi).
// Máy quay đặt mô hình ở TÂM SÂN KHẤU (sửa 12/12, LOGIC_FINAL mục 4.5: không dời tâm), thu nhỏ vừa vùng chừa ĐỐI XỨNG quanh tấm nổi thật (opts.vung từ
//   kit/hat/vung_chua.js) và lùi NGAY khi mô hình lớn ra (sửa lỗi "bấm Xếp xong tràn khung", 11/12).
// Màu, chất liệu (chốt 11/12): hạt nằm trong cảnh riêng `sHat`, vẽ sau cảnh nền (giữ chiều sâu), không tone mapping, với giàn đèn DEN của
//   kit/hat/mau_hat.js gắn vào máy quay; quả cầu nhựa bóng NHUA (nhám 0,25, lớp phủ 0,8), màu lấy thẳng ở mau_hat.js, không pha sáng, không pha màu nền.
//   Que xám trung tính, que ô mạng (kieu 'mang') mảnh. Bóng đổ mềm dưới khối.
// Máy kiểm: mauHat() lấy mẫu điểm ảnh giữa một hạt KHÔNG BỊ CHE (tia đầu tiên chạm đúng hạt đó, không trúng que, nhãn, điểm bóng) cho H10;
//   vatSan() liệt kê mọi vật đang hiện trên sân khấu kèm vai (userData.loai) cho H12.
// CHẤT LIỆU THEO &chat (12/12/2026, bản thử): opts.chat = 'nhua' (mặc định, như trên) | 'thuy_tinh' | 'gom' (kit/hat/mau_hat.js CHAT).
//   Hai biến thể mới: cầu MeshPhysicalMaterial (thuỷ tinh: transmission, ior 1,5, màu hấp thụ = màu ion; gốm: lớp phủ, sheen), que kim loại mảnh 0,35 ×,
//   ánh sáng = môi trường studio.hdr do Blender xuất (PMREM; chưa tải xong thì RoomEnvironment), bỏ giàn đèn DEN, không tone mapping (như Blender 'Standard').
//   Dò tia khi đứng yên (opts.doTia, kit/hat/do_tia.js): máy quay và cảnh đứng yên ≥ 0,5 s thì vẽ ảnh dò tia mịn dần; xoay, kéo, cảnh đổi thì về ngay A.
//   Chỉ cảnh khối (cầu–que, đặc khít) không có vỏ e, mũi tên, nét đứt, quầng đánh dấu, hạt mờ; máy không có WebGL2 float thì tự tắt.
import * as T from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/RoomEnvironment.js';
import { trucMay, cauBao, cauBaoChieu, khoangCach, NEN, bongKhoi, coBongKhoi } from './du_lieu.js';
import { mauHat, MAU_HAT, MAU_QUE, MAU_E, NHUA, DEN, CHAT, chonChat, mauChat, coSac } from './mau_hat.js';
import { dungVatThat3D } from './kinh_soi.js';
import { dungVat3D, capNhatVat3D, diemVat } from './vat_thao_tac.js';
import { chonDiem } from './lay_mau.js';
import { docHdr, shKhuechTan } from './hdr.js';
import { taoDoTia } from './do_tia.js';
import { NHAN } from '../../flat/nhan_so_do.js';
import { manBong, heBong } from './bong_bong.js';
import { taoCanhVat, banSao, apTrangThai, THOI_GIAN_NAP } from './vat_glb.js';
const CAP = { cau: 700, que: 900, vong: 40, e: 80, net: 256 };
/* KHOẢNH KHẮC (LOGIC_FINAL mục 4.9, TK3 12/12): máy quay đứng yên ở góc hạt, xa D0; mỗi hạt đặt TRÊN TIA máy đi qua đúng điểm ảnh 2D của nó (manBong),
   ở độ sâu theo độ sâu 2D, bán kính theo đúng cỡ điểm ảnh 2D → hạt 3D nằm trong bong bóng y như 2D (H16), vẫn có phối cảnh và dò tia được.
   Vật thật bên trái vẽ bằng GLB (kit/hat/vat_glb.js) vào khung vật của bố cục chung (kit/hat/bon_vung.js datKhoanh) */
const D0 = 160;
const GLB_COT = { muoi: ['muoi_hat', 2.7, -1.35], nen: ['nen', 0.52, -1.8], nuoc: ['giot_nuoc', 1.15, -1.5] }; /* cột ②: GLB, cỡ, hạ thấp để vật ở giữa ô */
const FOV = 30;
const STUDIO_HDR = new URL('../../../assets/hat/studio.hdr', import.meta.url).href;
const DUNG_YEN_MS = 500, MAU_TOI_DA = 1024;

export function createHat3D(host, { kinh = null, vung = null, chat = 'thuy_tinh', doTia = true } = {}) {
  const P = NEN;
  chat = chonChat(chat); const CH = CHAT[chat], cao = chat !== 'nhua';
  /* preserveDrawingBuffer: bài hạt chụp khung cuối của từng mẫu để xếp cạnh nhau (bai/san.js soSanh) */
  const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = T.SRGBColorSpace;
  const cv = renderer.domElement; cv.style.cssText = 'display:block;width:100%;height:100%;touch-action:none'; host.append(cv);
  /* cảnh nền: chỉ màu nền sáng và đèn cho vật thật (cảnh 'vat'); không mesh nền nào */
  const scene = new T.Scene(); scene.background = new T.Color(P.bg);
  scene.add(new T.HemisphereLight('#ffffff', '#b9c2ca', 1.6)); { const den = new T.DirectionalLight('#ffffff', 1.9); den.position.set(6, 10, 12); scene.add(den); }
  const camera = new T.PerspectiveCamera(FOV, 1, 0.1, 500);
  /* CẢNH HẠT: giàn đèn gắn vào máy quay (đèn đi theo máy, nên 2D vẽ ảnh cầu bằng đúng công thức này). Cường độ × π: đèn vật lý của three r160 */
  const sHat = new T.Scene(); sHat.add(camera);
  if (!cao) { sHat.add(new T.AmbientLight('#ffffff', DEN.nen * Math.PI)); for (const o of [DEN.chinh, DEN.vien]) { const L = new T.DirectionalLight(o.mau, o.cuong * Math.PI); L.position.set(...o.huong); camera.add(L); camera.add(L.target); } }
  /* chất liệu cao cấp: ánh sáng môi trường studio (PMREM). RoomEnvironment tạm tới khi studio.hdr tải xong; HDR lỗi thì giữ RoomEnvironment, không dò tia */
  let pt = null; const DT = { bat: false, t0: 0, t64: 0, mau: 0, loi: '' };
  if (cao) {
    const pm = new T.PMREMGenerator(renderer); sHat.environment = pm.fromScene(new RoomEnvironment(renderer), 0.04).texture;
    fetch(STUDIO_HDR).then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); }).then((b) => {
      const H = docHdr(new Uint8Array(b)), half = new Uint16Array(H.w * H.h * 4), dong = H.w * 4;
      for (let y = 0; y < H.h; y++) { const tu = (H.h - 1 - y) * dong, toi = y * dong; for (let k = 0; k < dong; k++) half[toi + k] = T.DataUtils.toHalfFloat(H.f[tu + k]); } /* hàng dưới cùng trước: v = 0 ở đáy như equirect three */
      const tx = new T.DataTexture(half, H.w, H.h, T.RGBAFormat, T.HalfFloatType); tx.mapping = T.EquirectangularReflectionMapping; tx.minFilter = tx.magFilter = T.LinearFilter; tx.colorSpace = T.LinearSRGBColorSpace; tx.needsUpdate = true;
      sHat.environment = pm.fromEquirectangular(tx).texture;
      if (doTia) {
        const t = trucMay({ yaw: 35, pitch: 25 }), h = DEN.chinh.huong; /* hộp sáng chính của studio đặt theo DEN.chinh ở góc mặc định (tools/dung_hat_nacl.py) */
        pt = taoDoTia(renderer, { nen: P.bg, env: tx, sh: shKhuechTan(H), chinh: [0, 1, 2].map((i) => h[0] * t.phai[i] + h[1] * t.len[i] + h[2] * t.truoc[i]), chat, que: CH.que.mau, ior: CH.cau.ior || 1.5, nham: chat === 'thuy_tinh' ? CH.cau.roughness : CH.cau.clearcoatRoughness ?? 0.05, nhamQue: CH.que.roughness });
        if (!pt) DT.loi = 'không có WebGL2 + EXT_color_buffer_float: tắt dò tia';
      }
    }).catch((e) => { DT.loi = 'không tải được studio.hdr: ' + e.message; });
  }
  const controls = new OrbitControls(camera, cv);
  Object.assign(controls, { enablePan: false, enableZoom: false, enableDamping: true, dampingFactor: 0.12, rotateSpeed: 0.8, zoomSpeed: 0.8 });

  /* ---- khối vẽ: nằm trong moTrong (gốc cảnh) ---- */
  const moTrong = new T.Group(); sHat.add(moTrong);
  /* vật thật (chỉ ở cảnh 'vat', mở từ kính soi) ở cảnh nền, đèn cũ */
  const vatTrong = new T.Group(); scene.add(vatTrong);
  const mk = (geo, mat, n, loai) => { const m = new T.InstancedMesh(geo, mat, n); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.count = 0; m.frustumCulled = false; m.userData.loai = loai; moTrong.add(m); return m; };
  /* nhựa bóng (luật 5); toneMapped false: màu ra đúng bảng mau_hat.js */
  const nhua = (them = {}) => new T.MeshPhysicalMaterial({ ...NHUA, toneMapped: false, ...them });
  /* cầu chất liệu cao cấp: thuỷ tinh lấy màu hấp thụ (attenuationColor) theo màu từng hạt (màu instance), không phải một màu chung */
  const vlCau = () => {
    if (!cao) return nhua();
    const m = new T.MeshPhysicalMaterial({ ...CH.cau, ...(CH.cau.sheenColor ? { sheenColor: new T.Color(CH.cau.sheenColor) } : {}), toneMapped: false });
    /* Sửa Na⁺ ngả lam (TK3 12/12): trước gán thêm màu hấp thụ (attenuationColor) = màu ion, mà three đã nhân màu khuếch tán vào ánh truyền qua → màu ion bị
       áp HAI lần (≈ màu^1,35): kênh đỏ của Na⁺ #7b3fd6 tụt nhanh hơn kênh lam, sắc độ 264° → 250°. Nay màu ion chỉ áp MỘT lần mỗi cầu (attenuationColor trắng),
       như Cycles (nhuộm căn bậc hai mỗi mặt) và ảnh cầu 2D */
    // Các hạt kính nhỏ trên nền sáng cần bóng ở mặt dưới và mép để H còn rõ.
    if (CH.cau.transmission) m.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
        float facing = clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
        float light = smoothstep(-0.75, 0.8, dot(normal, normalize(vec3(-0.35, 0.85, 0.25))));
        float white = smoothstep(0.65, 0.9, min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b)));
        float rim = 1.0 - smoothstep(0.05, 0.62, facing);
        outgoingLight *= mix(0.62, 1.04, light) * (1.0 - rim * mix(0.23, 0.67, white));
        #include <opaque_fragment>
      `);
    };
    return m;
  };
  const cau = mk(new T.SphereGeometry(1, cao ? 48 : 32, cao ? 32 : 22), vlCau(), CAP.cau, 'hat');
  const cauMo = mk(new T.SphereGeometry(1, 20, 14), nhua({ transparent: true, opacity: 0.13, depthWrite: false }), CAP.cau, 'hat');
  const que = mk(new T.CylinderGeometry(1, 1, 1, cao ? 20 : 14), CH.que.kim ? new T.MeshPhysicalMaterial({ color: CH.que.mau, metalness: CH.que.metalness, roughness: CH.que.roughness, toneMapped: false }) : new T.MeshStandardMaterial({ color: MAU_QUE, roughness: 0.4, metalness: 0, toneMapped: false }), CAP.que, 'que');
  const hydro = mk(new T.CylinderGeometry(1, 1, 1, 8), new T.MeshStandardMaterial({ color: '#4f93dc', roughness: 0.5, toneMapped: false }), CAP.que, 'que');
  const vong = mk(new T.TorusGeometry(1, 0.012, 6, 120), new T.MeshBasicMaterial({ color: '#ffffff' }), CAP.vong, 'vong');
  const elec = mk(new T.SphereGeometry(0.12, 14, 10), nhua(), CAP.e, 'e');
  const hao = mk(new T.SphereGeometry(1, 24, 16), new T.MeshBasicMaterial({ transparent: true, opacity: 0.32, depthWrite: false }), 16, 'danh_dau');
  /* mũi tên: lưỡng cực (cặp O–H), lực đẩy giữa ion cùng dấu (K3); tối đa 12 */
  const MUI_MAX = 12, vlMui = new T.MeshStandardMaterial({ color: '#d0452a', toneMapped: false }), muiDs = [];
  for (let i = 0; i < MUI_MAX; i++) { const g = new T.Group(), than = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 1, 10), vlMui), dau = new T.Mesh(new T.ConeGeometry(0.2, 0.45, 16), vlMui); than.userData.loai = dau.userData.loai = 'mui'; g.add(than, dau); g.visible = false; moTrong.add(g); muiDs.push({ g, than, dau }); }
  const thanMui = muiDs[0].than, dauMui = muiDs[0].dau;
  /* vật thao tác (kit/hat/vat_thao_tac.js): nhóm dựng một lần mỗi (kiểu, chỗ trong danh sách), ẩn khi cảnh không dùng */
  const vttG = new T.Group(); sHat.add(vttG); const vttCache = {};
  /* nét đứt hình học (góc H–O–H, khối tứ diện CH₄): đoạn thẳng nét đứt mảnh, toạ độ cảnh */
  const netGeo = new T.BufferGeometry(); netGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(CAP.net * 6), 3)); netGeo.setDrawRange(0, 0);
  const netL = new T.LineSegments(netGeo, new T.LineDashedMaterial({ color: '#3d6fe0', dashSize: 0.14, gapSize: 0.09, transparent: true, opacity: 0.95, depthTest: false })); netL.frustumCulled = false; netL.renderOrder = 5; netL.userData.loai = 'net'; moTrong.add(netL);
  const vatG = new T.Group(); vatTrong.add(vatG); const vatCache = {};
  /* bóng đổ mềm dưới khối */
  const bongK = (() => {
    const cb = document.createElement('canvas'); cb.width = cb.height = 128; const gb = cb.getContext('2d'), gr = gb.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(0,0,0,0.34)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.13)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); gb.fillStyle = gr; gb.fillRect(0, 0, 128, 128);
    const tx = new T.CanvasTexture(cb); tx.colorSpace = T.SRGBColorSpace;
    const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.raycast = () => {}; m.visible = false; m.userData.loai = 'bong'; moTrong.add(m);
    return m;
  })();
  /* ---- lớp chip HTML (một kiểu chip theo flat/nhan_so_do.js: nền trắng, viền mảnh, IBM Plex 600 13) ---- */
  const lop = document.createElement('div'); lop.className = 'hat-chips'; lop.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:4;overflow:hidden'; host.append(lop);
  const chips = new Map();
  const chipEl = (id) => { let e = chips.get(id); if (!e) { e = document.createElement('span'); e.className = 'hat-chip'; e.style.cssText = `position:absolute;left:0;top:0;padding:2px 8px;border-radius:999px;background:${NHAN.bg};border:1px solid ${NHAN.line};font:${NHAN.weight} ${NHAN.size}px/18px "IBM Plex Sans",system-ui;color:${NHAN.ink};white-space:nowrap;will-change:transform`; lop.append(e); chips.set(id, e); } return e; };

  /* ---- trạng thái ---- */
  let canh = null, khoa = '', fitR = 6, fitTam = new T.Vector3(), zoom = 1, ids = [], idsMo = [], daVe = { hat: [], lien: [], chip: [] };
  /* khoảnh khắc: bố cục chung (kinh.khoanh) khi cảnh có canh.khoanh; cảnh vật thật GLB */
  const canhVat = taoCanhVat(renderer);
  const KH = () => (canh && canh.khoanh && kinh && kinh.khoanh ? kinh.khoanh : null);
  const tKH = (c) => trucMay(c.cam || {});
  /* toạ độ cảnh của hạt (bong bóng b) → toạ độ thế giới và hệ số cỡ (đơn vị thế giới cho 1 đơn vị cảnh) */
  function theBong(p, b = 0, L = KH()) {
    const bo = L.bong[b] || L.bong[0], cl = L.cl[b] || L.cl[0], t = tKH(canh), [px, py, dz] = manBong(p, cl, bo, t);
    const W = host.clientWidth, H = host.clientHeight, F = H / (2 * Math.tan((camera.fov / 2) * Math.PI / 180)), Ld = D0 - (dz * D0) / F;
    const xw = ((px - W / 2) / F) * Ld, yw = ((H / 2 - py) / F) * Ld, c = D0 - Ld;
    return { p: [t.phai[0] * xw + t.len[0] * yw + t.truoc[0] * c, t.phai[1] * xw + t.len[1] * yw + t.truoc[1] * c, t.phai[2] * xw + t.len[2] * yw + t.truoc[2] * c], k: (heBong(cl, bo) * Ld) / F, px: [px, py], kpx: heBong(cl, bo) };
  }
  function datMayKhoanh() { const t = tKH(canh); camera.fov = FOV; camera.position.set(t.truoc[0] * D0, t.truoc[1] * D0, t.truoc[2] * D0); camera.up.set(0, 1, 0); controls.target.set(0, 0, 0); camera.lookAt(0, 0, 0); camera.updateProjectionMatrix(); }
  const hooks = { keo: null, bam: null, frame: [] };
  const v3 = new T.Vector3(), m4 = new T.Matrix4(), q = new T.Quaternion(), s3 = new T.Vector3(), col = new T.Color(), bg = new T.Color(P.bg), up = new T.Vector3(0, 1, 0);
  /* vùng chừa tấm nổi (điểm ảnh), khớp ngay với vòng kính */
  const I = { l: 0, t: 0, r: 0, b: 0 };
  function datVung() { const v = vung ? vung() : null; if (!v) return; for (const k of ['l', 't', 'r', 'b']) I[k] = v[k] || 0; }
  /* vùng chừa đối xứng (l = r, t = b): khung trống luôn có tâm = tâm sân khấu (LOGIC_FINAL mục 4.5, sửa 12/12) */
  const khungTrong = () => { const W = host.clientWidth, H = host.clientHeight, x = Math.max(I.l, I.r), y = Math.max(I.t, I.b), w = Math.max(60, W - 2 * x), h = Math.max(60, H - 2 * y); return { W, H, w, h, cx: W / 2, cy: H / 2 }; };
  const fitDist = (R = fitR) => { const k = khungTrong(), half = (camera.fov / 2) * Math.PI / 180, hh = Math.atan(Math.tan(half) * (Math.min(k.w, k.h) / Math.max(1, k.H))); return canh?.fit?.px ? k.H / (2 * Math.tan(half) * canh.fit.px) : (R * 1.06) / Math.sin(hh); };
  /* không dời tâm hình (trước 12/12 setViewOffset dời về tâm vùng trống nên khối dạt phải, lên trên) */
  const datLech = (cam) => { if (cam.view && cam.view.enabled) cam.clearViewOffset(); };
  const ra = (p) => v3.set(...p).applyMatrix4(moTrong.matrixWorld);

  function datMay(cam) {
    // Góc hẹp giữ kích thước hai quả cầu ổn định khi xoay trục liên kết.
    camera.fov = (canh.capId || canh.gocNho) ? 6 : FOV;
    camera.updateProjectionMatrix();
    const t = trucMay(cam), d = fitDist() / zoom;
    controls.target.copy(fitTam); camera.position.set(fitTam.x + t.truoc[0] * d, fitTam.y + t.truoc[1] * d, fitTam.z + t.truoc[2] * d); camera.up.set(0, 1, 0); camera.lookAt(fitTam); controls.update();
  }
  function size() { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return false; if (cv.width !== Math.round(w * renderer.getPixelRatio()) || cv.height !== Math.round(h * renderer.getPixelRatio())) { renderer.setSize(w, h, false); camera.aspect = w / h; } datLech(camera); camera.updateProjectionMatrix(); return true; }

  /* dữ liệu cho bộ dò tia (cùng hạt, cùng que, cùng màu với A) và cờ cảnh dò tia được */
  let ptDl = null, ptOk = false, phuPt = false;
  /* màu thẳng từ mau_hat.js: không pha sáng, không pha nền. Chất liệu cao cấp: mauChat (cùng sắc độ, chỉnh bão hoà, độ sáng theo CHAT) */
  /* HDR và khúc xạ qua các lớp kính làm Cl ngả vàng trong ảnh dò tia.
     Bù 8° cho chất nhuộm dưới đèn studio, không đổi bảng chuẩn hay ngưỡng H10. */
  const clKinh = '#' + new T.Color(mauChat('Cl', 'thuy_tinh')).offsetHSL(8 / 360, 0, 0).getHexString();
  const mauCua = (h) => (cao && MAU_HAT[h.el] && (!h.mau || h.mau === mauHat(h.el)) ? mauChat(h.el, chat) : h.mau || mauHat(h.el));
  function veCanh(c) {
    const mau = (h) => col.set(mauCua(h));
    const kieu = c.kieu, cauDac = kieu === 'cau_dac';
    let n = 0, nm = 0, nh = 0; ids = []; idsMo = [];
    const dv = { hat: [], lien: [], chip: [] }, pd = { cau: [], que: [], day: null };
    const KL = KH(), the = new Map(); /* khoảnh khắc: chỗ thế giới, hệ số cỡ của từng hạt */
    for (const h of c.hat) {
      const w = KL ? theBong(h.p, h.b || 0, KL) : null, P = w ? w.p : h.p, kk = w ? w.k : 1; the.set(h.id, { P, k: kk });
      const r = (h.r ?? 0.4) * kk, mo = h.mo || 0, dich = mo > 0.4;
      m4.compose(v3.set(...P), q.identity(), s3.setScalar(r));
      const mesh = dich ? cauMo : cau, k = dich ? nm++ : n++;
      if (k >= CAP.cau) continue;
      if (!dich) {
        const cl = chat === 'thuy_tinh' && h.el === 'Cl' && (!h.mau || h.mau === mauHat('Cl'));
        pd.cau.push([...P, r, cl ? clKinh : mauCua(h), 0]);
      }
      mesh.setMatrixAt(k, m4); mau(h); mesh.setColorAt(k, col);
      (dich ? idsMo : ids)[k] = h.id;
      if ((h.so || h.sang) && nh < 16) { m4.compose(v3.set(...P), q.identity(), s3.setScalar(r * 1.22)); hao.setMatrixAt(nh, m4); hao.setColorAt(nh, col.set(h.sang ? '#ffc83a' : '#2f7bff')); nh++; }
      dv.hat.push({ id: h.id, el: h.el, nhan: h.nhan, p: [...h.p], r: h.r ?? 0.4, ...(h.p0 ? { p0: [...h.p0] } : {}) });
    }
    cau.count = Math.min(n, CAP.cau); cauMo.count = Math.min(nm, CAP.cau); hao.count = nh;
    /* que liên kết (không vẽ que cho liên kết ion, L mục 5); liên kết hydrogen là nét đứt */
    const viTri = new Map(c.hat.map((h) => [h.id, h])); let nq = 0, nd = 0;
    for (const l of c.lien) {
      const A = viTri.get(l.a), B2 = viTri.get(l.b); if (!A || !B2 || l.kieu === 'ion') continue;
      dv.lien.push([l.a, l.b, l.kieu]);
      const tA = the.get(l.a), tB = the.get(l.b), kq = (tA.k + tB.k) / 2;
      const a = new T.Vector3(...tA.P), b = new T.Vector3(...tB.P), dir = b.clone().sub(a), L = dir.length(); dir.normalize(); q.setFromUnitVectors(up, dir);
      if (l.kieu === 'hydro') { for (let k = 0; k < 5; k += 2) { if (nd >= CAP.que) break; const t0 = (k + 0.5) / 5; m4.compose(a.clone().addScaledVector(dir, L * t0), q, s3.set(0.045 * kq, L / 5, 0.045 * kq)); hydro.setMatrixAt(nd++, m4); } continue; }
      const rq0 = l.kieu === 'mang' ? l.w ?? 0.05 : cauDac ? 0.05 : 0.09; /* que ô mạng mảnh, tắt dần khi sang đặc khít */
      if (nq >= CAP.que || rq0 < 0.004) continue;
      const rq = rq0 * CH.que.he * kq; /* chất liệu cao cấp: que kim loại mảnh 0,35 ×; khoảnh khắc: theo cỡ bong bóng */
      /* TK3 12/12: que thuỷ tinh bắt đầu ở mặt cầu (như 2D), không xuyên vào tâm cầu: nhìn qua cầu thuỷ tinh nhỏ (H của nước) không thấy que kim loại thành vệt tối */
      const rA = (A.r ?? 0.4) * tA.k, rB = (B2.r ?? 0.4) * tB.k, catQ = cao && rA + rB < L * 0.98, a2 = catQ ? a.clone().addScaledVector(dir, rA * 0.92) : a, b2 = catQ ? b.clone().addScaledVector(dir, -rB * 0.92) : b, L2 = a2.distanceTo(b2);
      pd.que.push([a2.x, a2.y, a2.z, rq, b2.x, b2.y, b2.z]);
      m4.compose(a2.clone().add(b2).multiplyScalar(0.5), q, s3.set(rq, L2, rq)); que.setMatrixAt(nq++, m4);
    }
    que.count = nq; hydro.count = nd;
    /* vỏ electron: vòng trong mặt phẳng xy; vòng mờ dần thì trộn về màu nền (vòng là nét chú thích, không phải hạt) */
    let nv = 0; for (const r of c.vong || []) { if (nv >= CAP.vong) break; m4.compose(v3.set(...r.tam), q.identity(), s3.setScalar(r.r)); vong.setMatrixAt(nv, m4); vong.setColorAt(nv, col.set(P.vong).lerp(bg, r.mo || 0)); nv++; }
    vong.count = nv;
    /* electron mờ dần (lớp ngoài bị bỏ) thì thu nhỏ dần, không pha màu nền */
    let ne = 0; for (const e of c.e || []) { if (ne >= CAP.e) break; const sc = 1 - (e.mo || 0); if (sc < 0.04) continue; m4.compose(v3.set(...e.p), q.identity(), s3.setScalar(sc)); elec.setMatrixAt(ne, m4); elec.setColorAt(ne, col.set(e.chuyen ? MAU_E.chuyen : MAU_E.thuong)); ne++; }
    elec.count = ne;
    for (const m of [cau, cauMo, que, hydro, vong, elec, hao]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.computeBoundingSphere(); }
    /* mũi tên lưỡng cực */
    const mt = (c.mui || [])[0];
    muiDs.forEach(({ g, than, dau }, i) => {
      const m = (c.mui || [])[i]; g.visible = !!m; if (!m) return;
      const wa = KL ? theBong(m.tu, m.b || 0, KL) : null, wb = KL ? theBong(m.den, m.b || 0, KL) : null, ks = wa ? wa.k : 1;
      const a = new T.Vector3(...(wa ? wa.p : m.tu)), b = new T.Vector3(...(wb ? wb.p : m.den)), dir = b.clone().sub(a), L = dir.length(); dir.normalize(); q.setFromUnitVectors(up, dir);
      const dauL = 0.45 * ks; g.scale.setScalar(1); than.scale.set(ks, Math.max(0.01, L - dauL), ks); dau.scale.setScalar(ks);
      than.quaternion.copy(q); dau.quaternion.copy(q); than.position.copy(a).addScaledVector(dir, (L - dauL) / 2); dau.position.copy(a).addScaledVector(dir, L - dauL / 2);
    });
    /* vật thao tác: chỉ những vật cảnh đang dùng (H15) */
    { const can = new Set();
      (c.vatTT || []).forEach((v, i) => { const k = v.kieu + i; can.add(k); if (!vttCache[k]) { const g = dungVat3D(T, v.kieu, chat); g.traverse((o) => { o.userData.loai = v.vai || 'vat_thao_tac'; o.name = v.kieu; }); vttCache[k] = g; vttG.add(g); } const w = KL && v.p ? theBong(v.p, v.b || 0, KL) : null; capNhatVat3D(T, vttCache[k], w ? { ...v, p: w.p, s: (v.s ?? 1) * w.k } : v); });
      for (const [k, g] of Object.entries(vttCache)) g.visible = can.has(k); }
    /* nét đứt hình học */
    const pa = netGeo.attributes.position.array; let ns = 0;
    for (const nt of c.net || []) for (let i = 1; i < nt.pts.length && ns < CAP.net; i++, ns++) { pa.set(nt.pts[i - 1], ns * 6); pa.set(nt.pts[i], ns * 6 + 3); }
    netGeo.attributes.position.needsUpdate = true; netGeo.setDrawRange(0, ns * 2); if (ns) netL.computeLineDistances(); netL.visible = ns > 0;
    /* vật thật: chỉ cảnh 'vat' (mở từ kính soi) */
    const can = new Set((c.vatThat || []).map((v, i) => v.kieu + i));
    for (const [k, g] of Object.entries(vatCache)) g.visible = can.has(k);
    (c.vatThat || []).forEach((v, i) => { const k = v.kieu + i; const gl = GLB_COT[v.kieu], gg = gl && (!vatCache[k] || vatCache[k].userData.tam) ? banSao(gl[0]) : null; /* GLB Blender khi đã tải (12/12) */
      if (gg && vatCache[k]) { vatG.remove(vatCache[k]); delete vatCache[k]; }
      if (!vatCache[k]) { if (gg) { apTrangThai(gg, {}); /* trạng thái nghỉ: nến chưa có vũng sáp */ const n = new T.Group(); gg.scale.setScalar(gl[1] * 1.3); gg.position.y = gl[2] * 1.3; n.add(gg); vatCache[k] = n; } else { vatCache[k] = dungVatThat3D(T, v.kieu); vatCache[k].userData.tam = true; } vatCache[k].traverse((o) => { o.userData.loai = 'vat_that'; }); vatG.add(vatCache[k]); } vatCache[k].position.set(...v.p); });
    /* bóng đổ mềm dưới khối */
    { const b = coBongKhoi(kieu, c.bong) && !KL ? bongKhoi(c.hat) : null; bongK.visible = !!b; /* khoảnh khắc: hạt lơ lửng trong bong bóng, không bóng đổ */ if (b) { bongK.position.set(...b.tam); bongK.scale.set(b.R, b.R, 1); pd.day = { y: b.tam[1], R: b.R, tam: b.tam }; } }
    dv.chip = (c.chip || []).map((x) => x.s);
    daVe = dv; ptDl = pd;
    /* dò tia chỉ cho cảnh khối thuần cầu + que (không vỏ e, electron, mũi tên, nét đứt, quầng đếm, hạt mờ, vật thật) */
    // Trong kính, ưu tiên vật liệu thời gian thực ổn định khi tua và dừng ở hạt nhỏ.
    ptOk = !(c.k4 || c.k5) && cao && doTia && (coBongKhoi(kieu) || (kieu === 'vat' && c.hat.length > 0)) && !nv && !ne && !ns && !nh && !nm && !nd && !(c.vatThat || []).length;
    /* dò tia lai (12/12): vật thao tác, vật thật K1 và mũi tên không dò tia; vẽ chồng bằng A sau ảnh dò tia, có chiều sâu của hạt nên che khuất đúng */
    phuPt = !!mt || (c.vatTT || []).length > 0;
  }

  function veChip(c) {
    const w = host.clientWidth, h = host.clientHeight, dung = new Set(), o = [];
    const dat = (id, s, wp, { kq = false } = {}) => {
      const e = chipEl(id); dung.add(id);
      if (e.textContent !== s) e.textContent = s;
      e.style.borderColor = kq ? '#2463d6' : NHAN.line;
      v3.copy(wp).project(camera);
      let px = (v3.x * 0.5 + 0.5) * w, py = (-v3.y * 0.5 + 0.5) * h; const ew = e.offsetWidth, eh = e.offsetHeight;
      const sau = v3.z > 1;
      px -= ew / 2; py -= eh / 2;
      /* chip không chạm chip khác, không ra ngoài sân khấu: dời xuống từng bậc */
      for (let k = 0; k < 8 && o.some((r) => px < r[0] + r[2] && px + ew > r[0] && py < r[1] + r[3] && py + eh > r[1]); k++) py += eh + 2;
      px = Math.max(4, Math.min(w - ew - 4, px)); py = Math.max(4, Math.min(h - eh - 4, py));
      e.hidden = sau;
      if (!e.hidden) o.push([px, py, ew, eh]);
      e.style.transform = `translate(${Math.round(px)}px,${Math.round(py)}px)`;
    };
    const KL = KH(), w3 = new T.Vector3();
    // Ưu tiên số gắn với ion đã đếm, rồi đặt nhãn Na⁺ tâm vào khoảng trống.
    const ds = c.chip || [];
    const thuTu = ds.some(x=>x.tren) ? [...ds].sort((a,b)=>Number(!!b.tren)-Number(!!a.tren)) : ds;
    for (const x of thuTu) dat(x.id, x.s, KL ? w3.set(...theBong(x.p, x.b || 0, KL).p) : ra(x.p), { kq: x.kq });
    for (const [id, e] of chips) if (!dung.has(id)) { e.remove(); chips.delete(id); }
  }

  /* ---- kéo hạt (keo), chạm hạt (dem) ---- */
  const ray = new T.Raycaster(), ndc = new T.Vector2();
  ray.params.Line.threshold = 0.04;
  const datTia = (e) => { const r = cv.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera); };
  function hit(e) {
    datTia(e);
    const a = ray.intersectObject(cau)[0], b = ray.intersectObject(cauMo)[0];
    if (a && (!b || a.distance <= b.distance)) return ids[a.instanceId]; if (b) return idsMo[b.instanceId]; return null;
  }
  /* H10: vật đầu tiên tia chạm ở điểm ảnh (x, y) của khung (cả que, electron, quầng, mũi tên, nét đứt) */
  const CHE = [cau, cauMo, que, hydro, vong, elec, hao, ...muiDs.flatMap((m) => [m.than, m.dau]), netL, vttG];
  function dauTien(x, y) {
    // H10 đọc bộ đệm trước biến đổi CSS. Dùng cùng hệ toạ độ với manOf và readPixels,
    // kể cả trong lúc canvas đang phóng lên khi chuyển từ vật thật sang mô hình.
    ndc.set(2*x/host.clientWidth-1,1-2*y/host.clientHeight);
    ray.setFromCamera(ndc,camera);
    const tat = ray.intersectObjects(CHE.filter((m) => m.visible && (m.count === undefined || m.count > 0)), true).filter((x) => { for (let o = x.object; o; o = o.parent) if (!o.visible) return false; return true; }), a = tat[0];
    if (!a) return null;
    /* sau: có vật nào khác nằm sau hạt đầu tiên trên cùng tia không (thuỷ tinh nhìn xuyên thấy hạt, que phía sau: H10 lấy mẫu trượt giả, sửa 12/12) */
    const id = a.object === cau ? ids[a.instanceId] : null, sau = tat.some((b) => !(b.object === a.object && (a.object !== cau || ids[b.instanceId] === id)));
    return { o: a.object, id, sau };
  }
  const manOf = (p) => { ra(p).project(camera); return [(v3.x * 0.5 + 0.5) * host.clientWidth, (-v3.y * 0.5 + 0.5) * host.clientHeight]; };
  let keo = null, xuong = null;
  cv.addEventListener('pointerdown', (e) => {
    xuong = { x: e.clientX, y: e.clientY };
    if (!canh || !canh.keo) return;
    const A = canh.hat.find((h) => h.id === canh.keo), B2 = canh.keoToi ? { p: canh.keoToi } : canh.hat.find((h) => h.id !== canh.keo); if (!A || !B2) return;
    /* bắt cả vùng vỏ ngoài của hạt kéo được, không chỉ hạt nhân nhỏ; keoR: cả khối (K5 kéo hạt muối xuống cốc, hướng kéo về keoToi) */
    const R = canh.keoR ?? Math.max(A.r || 0.4, ...(canh.vong || []).filter((r) => khoangCach(r.tam, A.p) < 1e-6).map((r) => r.r)), a = manOf(A.p), mep = manOf([A.p[0] + R, A.p[1], A.p[2]]);
    const cr = cv.getBoundingClientRect(); if (Math.hypot(e.clientX - cr.left - a[0], e.clientY - cr.top - a[1]) > Math.hypot(mep[0] - a[0], mep[1] - a[1])) return;
    const b = manOf(B2.p), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    keo = { x: e.clientX, y: e.clientY, ux: dx / L, uy: dy / L, L }; controls.enabled = false; cv.setPointerCapture(e.pointerId); e.stopImmediatePropagation();
  }, { capture: true });
  cv.addEventListener('pointermove', (e) => {
    if (keo) { const d = ((e.clientX - keo.x) * keo.ux + (e.clientY - keo.y) * keo.uy) / Math.max(80, keo.L * 0.9); keo.x = e.clientX; keo.y = e.clientY; hooks.keo && hooks.keo(d); }
  });
  const len = (e) => { if (keo) { keo = null; controls.enabled = true; return; } if (xuong && Math.hypot(e.clientX - xuong.x, e.clientY - xuong.y) < 6) { const id = hit(e); hooks.bam && hooks.bam(id); } xuong = null; };
  cv.addEventListener('pointerup', len); cv.addEventListener('pointercancel', () => { xuong = null; keo = null; controls.enabled = true; });
  cv.addEventListener('pointermove', (e) => { if (keo || !canh) return; const id = canh.keo ? hit(e) : null; cv.style.cursor = (id && id === canh.keo) || (canh.keoR && id) ? 'grab' : canh.chamDuoc ? 'pointer' : 'auto'; });

  /* c.fit = { c, r }: cảnh tự khai cầu bao cố định (K1 zoom liên tục: máy không lùi theo vật đang phóng) */
  function diemCanh(c) { if (c.fit) return [{ p: c.fit.c, r: c.fit.r }]; return [...c.hat.map((h) => ({ p: h.p, r: h.r || 0.4 })), ...(c.vong || []).map((r) => ({ p: r.tam, r: r.r })), ...(c.vatThat || []).map((v) => ({ p: v.p, r: 2.6 })), ...(c.chip || []).map((x) => ({ p: x.p, r: 0.6 })), ...(c.vatTT || []).flatMap(diemVat)]; } /* vật thao tác vào khung (12/12) */

  /* ---- vòng vẽ ---- */
  let truoc = performance.now();
  function frame(now) {
    const dt = Math.min(0.1, (now - truoc) / 1000); truoc = now;
    for (const f of hooks.frame) f(dt);
    datVung();
    if (size() && canh && KH()) { controls.enabled = false; datMayKhoanh(); veKhung(now); veChip(canh); } /* khoảnh khắc: máy đứng yên, bố cục chung */
    else if (size() && canh) {
      if (!keo) controls.enabled = true;
      /* Cuộn và chụm dùng cùng mức phóng với nút +/−. OrbitControls chỉ xoay. */
      controls.update();
      const d1 = camera.position.distanceTo(controls.target);
      const want = fitDist() / zoom; if (Math.abs(want - d1) > 1e-3) camera.position.sub(controls.target).setLength(want).add(controls.target);
      veKhung(now); veChip(canh);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  /* B: cảnh và máy đứng yên ≥ 0,5 s thì dò tia (1 mẫu mỗi khung, cộng dồn tới MAU_TOI_DA), đang kéo hạt hay có đổi gì thì vẽ A */
  let tDoi = 0;
  function veKhung(now) {
    const coPt = !!pt && ptOk && !keo;
    if (coPt) { camera.updateMatrixWorld(); const doi = pt.datCanh(ptDl) | pt.datMay(camera); if (doi) { tDoi = now; DT.t0 = DT.t64 = 0; } }
    if (coPt && now - tDoi >= DUNG_YEN_MS) {
      if (pt.mau < MAU_TOI_DA) { if (!pt.mau) DT.t0 = now; pt.buoc(1); if (pt.mau === 64 && !DT.t64) DT.t64 = now; }
      /* Giữ ảnh lúc xoay tới khi có đủ mẫu để chuyển êm sang ảnh dò tia. */
      const f = Math.min(1, Math.max(0,(pt.mau-12)/36)), ac = renderer.autoClear;
      if (f<1) { veHet(false); renderer.autoClear=false; }
      pt.hien(f*f*(3-2*f)); renderer.autoClear=ac;
      if (phuPt) veLopPhu(); veVatKh(); DT.bat = true; DT.mau = pt.mau; DT.lai = phuPt; return;
    }
    DT.bat = false; DT.mau = 0; veHet();
  }
  /* khoảnh khắc: vẽ trong ô vuông của từng bong bóng (ngoài đường tròn có mặt nạ DOM màu nền); không phải khoảnh khắc: vẽ cả khung */
  function catBong(f) {
    const L = KH(); if (!L) { f(); return; }
    const H = host.clientHeight; renderer.setScissorTest(true);
    if (L.mauCot) {
      const v = L.vung;
      renderer.setScissor(v.l,H-v.b,v.r-v.l,v.b-v.t);
      f();
    } else for (const o of L.bong) { renderer.setScissor(o.cx - o.R, H - (o.cy + o.R), 2 * o.R, 2 * o.R); f(); }
    renderer.setScissorTest(false);
  }
  /* cảnh vật thật GLB vào khung vật của bố cục (sau ảnh hạt) */
  function veVatKh() { const L = KH(); if (L && !canh.khoanh.vat.cot) canhVat.ve(canh.khoanh.vat, L.vat, host.clientWidth, host.clientHeight, sHat.environment); }
  /* lớp phủ trên ảnh dò tia: (1) chỉ ghi chiều sâu của cầu và que, (2) vẽ vật thao tác và mũi tên bằng chất liệu A, thử chiều sâu */
  function veLopPhu() {
    camera.updateMatrixWorld(); moTrong.updateMatrixWorld(true);
    const ac = renderer.autoClear, nen = sHat.background, an = [];
    renderer.autoClear = false; sHat.background = null; renderer.clearDepth();
    const giu = [cau, que].map((m) => [m, m.material.colorWrite]); giu.forEach(([m]) => { m.material.colorWrite = false; });
    const tat = (o) => { an.push([o, o.visible]); o.visible = false; };
    tat(vttG); muiDs.forEach((m) => tat(m.g)); tat(bongK); tat(netL);
    catBong(() => renderer.render(sHat, camera));
    giu.forEach(([m, w]) => { m.material.colorWrite = w; }); an.forEach(([o, v]) => { o.visible = v; }); an.length = 0;
    for (const m of [cau, cauMo, que, hydro, vong, elec, hao, bongK, netL]) tat(m);
    catBong(() => renderer.render(sHat, camera));
    an.forEach(([o, v]) => { o.visible = v; }); renderer.autoClear = ac; sHat.background = nen;
  }
  /* vẽ hai lượt: cảnh nền (màu nền, vật thật của cảnh 'vat') rồi cảnh hạt (giàn đèn gắn máy, không tone mapping), giữ chiều sâu của lượt đầu.
     Chất liệu cao cấp (trừ cảnh 'vat'): chỉ vẽ cảnh hạt với nền là màu nền, để lượt transmission của thuỷ tinh thấy đúng màu nền sau khối */
  function veHet(coVat=true) {
    camera.updateMatrixWorld(); moTrong.updateMatrixWorld(true);
    if (KH()) { /* khoảnh khắc: nền cả khung, hạt trong ô bong bóng, rồi vật thật */
      renderer.setClearColor(bg, 1); renderer.clear(); sHat.background = null; const ac = renderer.autoClear; renderer.autoClear = false;
      catBong(() => renderer.render(sHat, camera)); renderer.autoClear = ac; if(coVat) veVatKh(); return;
    }
    if (cao && canh && canh.kieu !== 'vat') { sHat.background = bg; renderer.render(sHat, camera); return; }
    sHat.background = null; renderer.render(scene, camera);
    renderer.autoClear = false; renderer.render(sHat, camera); renderer.autoClear = true;
  }

  /* cầu bao trong toạ độ cảnh, theo dõi để máy lùi NGAY khi mô hình lớn ra */
  function theoBao(c) {
    const b = cauBaoChieu(diemCanh(c), c.cam), R = Math.max(3, b.r);
    fitTam.lerp(v3.set(...b.c), 0.08); controls.target.copy(fitTam);
    const can = R + fitTam.distanceTo(v3.set(...b.c));
    fitR = can > fitR ? can : fitR + (can - fitR) * 0.08;
  }

  const api = {
    renderer, camera, canvas: cv,
    ve(c) {
      const k = (c.khoa || c.kieu) + (c.khoanh ? '' : JSON.stringify(c.cam));
      if (c.khoanh) { /* khoảnh khắc: máy đứng yên ở góc hạt (không xoay, không phóng), bố cục chung */
        if (k !== khoa) { khoa = k; zoom = 1; canh = c; size(); datMayKhoanh(); }
        canh = c; veCanh(c); return;
      }
      if (k !== khoa) { const b = cauBaoChieu(diemCanh(c), c.cam); khoa = k; fitR = Math.max(3, b.r); fitTam.set(...b.c); zoom = 1; canh = c; size(); datMay(c.cam); }
      else theoBao(c);
      canh = c; veCanh(c);
    },
    onKeo(f) { hooks.keo = f; }, onBam(f) { hooks.bam = f; }, onFrame(f) { hooks.frame.push(f); },
    daVe: () => daVe,
    hatTai: hit, chamTai: e => hooks.bam?.(hit(e)), chieuDiem: p => KH() ? theBong(p).px : manOf(p),
    /* điểm ảnh CSS cho 1 đơn vị cảnh ở tâm khung (cho thước cỡ); khoảnh khắc: cỡ của bong bóng 1 */
    pxMoiDonVi() { const L = KH(); if (L) return heBong(L.cl[0], L.bong[0]); const d = camera.position.distanceTo(controls.target), hh = (camera.fov / 2) * Math.PI / 180; return host.clientHeight / (2 * d * Math.tan(hh)); },
    /* H16: hạt đã vẽ chiếu ra điểm ảnh sân khấu [{ id, x, y, r, mo }] (khoảnh khắc: trùng phép chiếu 2D) */
    hatBong() { const L = KH(); if (!L || !canh) return null; return canh.hat.map((h) => { const w = theBong(h.p, h.b || 0, L); return { id: h.id, x: w.px[0], y: w.px[1], r: (h.r ?? 0.4) * w.kpx, mo: h.mo || 0 }; }); },
    /* thời gian tải từng GLB (ms) */
    napGlb: () => ({ ...THOI_GIAN_NAP }),
    /* H7: xoay mô hình thêm `goc` độ quanh trục đứng ở mức phóng 100 % (máy quay quanh tâm), chiếu mọi hạt ra điểm ảnh của sân khấu.
       Trả { W, H, dia: [[x, y, r]], ok (trọn sân khấu) }; kiem_hat.js trừ thêm các tấm nổi. Khoảnh khắc: máy không xoay, đo đúng chỗ hạt trong bong bóng */
    khungQuay(goc) {
      if (!canh) return null;
      if (KH()) { const W = host.clientWidth, H = host.clientHeight, dia = api.hatBong().map((h) => [h.x, h.y, h.r, h.id]); return { W, H, dia, bao: [], ok: dia.every(([x, y, r]) => x - r >= -1 && x + r <= W + 1 && y - r >= -1 && y + r <= H + 1), khoanh: true }; }
      const c2 = camera.clone(), W = host.clientWidth, H = host.clientHeight;
      const t = trucMay({ yaw: (canh.cam.yaw || 0) + goc, pitch: canh.cam.pitch || 0 }), d = fitDist();
      c2.position.set(fitTam.x + t.truoc[0] * d, fitTam.y + t.truoc[1] * d, fitTam.z + t.truoc[2] * d); c2.lookAt(fitTam);
      datLech(c2); c2.updateMatrixWorld(); c2.updateProjectionMatrix();
      const ppu = H / (2 * Math.tan((camera.fov / 2) * Math.PI / 180)), dia = [];
      let ok = true;
      for (const h of canh.hat) {
        const w = new T.Vector3(...h.p), dz = w.distanceTo(c2.position); w.project(c2);
        const x = (w.x * 0.5 + 0.5) * W, y = (-w.y * 0.5 + 0.5) * H, r = ((h.r || 0.4) * ppu) / Math.max(0.01, dz);
        dia.push([x, y, r, h.id]); if (x - r < -1 || x + r > W + 1 || y - r < -1 || y + r > H + 1) ok = false;
      }
      /* bao: vỏ electron và nhãn gắn mô hình (cùng tập diemCanh mà máy canh cầu bao), để H7 đo lệch tâm của cả khối nhìn thấy */
      const bao = [...(canh.vong || []).map((v) => ({ p: v.tam, r: v.r })), ...(canh.chip || []).map((x) => ({ p: x.p, r: 0.6 })), ...(canh.vatTT || []).flatMap(diemVat), ...(canh.fit ? [{ p: canh.fit.c, r: canh.fit.r }] : [])].map(({ p, r }) => { /* + vật thao tác, khung cố định (12/12) */
        const w = new T.Vector3(...p), dz = w.distanceTo(c2.position); w.project(c2); return [(w.x * 0.5 + 0.5) * W, (-w.y * 0.5 + 0.5) * H, (r * ppu) / Math.max(0.01, dz)];
      });
      return { W, H, dia, bao, ok };
    },
    /* H10 (sửa 11/12): vẽ lại một lượt rồi, với mỗi loại hạt, tìm một hạt có điểm ảnh KHÔNG BỊ CHE (kit/hat/lay_mau.js chonDiem: tránh điểm bóng,
       tránh chip nhãn, tia đầu tiên phải chạm đúng hạt đó chứ không chạm que, electron, quầng, mũi tên, nét đứt) rồi đọc ô 3 × 3 điểm ảnh ở đó.
       Bỏ hạt mờ, hạt có quầng. Trả { el: [r, g, b] }; diemMau giữ chỗ đã lấy để Lead soi */
    diemMau: {},
    mauHat() {
      if (!canh || !size()) return null;
      /* đang dò tia (B) thì đọc đúng ảnh B (sửa 12/12: trước luôn vẽ lại A nên số "3D B" thực ra là A); không thì A */
      if (pt && DT.bat && pt.mau) { pt.hien(); if (phuPt) veLopPhu(); veVatKh(); api.nguonMau = 'B'; } else { veHet(); api.nguonMau = 'A'; }
      const gl = renderer.getContext(), pr = renderer.getPixelRatio(), W = host.clientWidth, H = host.clientHeight, out = {}, buf = new Uint8Array(36);
      const hc = host.getBoundingClientRect(), nhan = [...chips.values()].filter((e) => !e.hidden).map((e) => { const b = e.getBoundingClientRect(); return { kieu: 'hop', l: b.left - hc.left, t: b.top - hc.top, r: b.right - hc.left, b: b.bottom - hc.top }; });
      const ppu = H / (2 * Math.tan((camera.fov / 2) * Math.PI / 180));
      api.diemMau = {};
      for (const h of canh.hat) {
        if (out[h.el] || (h.mo || 0) > 0.4 || h.so || h.sang) continue;
        const KL = KH(), w = KL ? theBong(h.p, h.b || 0, KL) : null;
        const [x, y] = w ? w.px : manOf(h.p), r = w ? (h.r ?? 0.4) * w.kpx : ((h.r ?? 0.4) * ppu) / Math.max(0.01, ra(h.p).distanceTo(camera.position));
        const p = chonDiem({ x, y, r }, nhan, { W, H, thay: (px, py) => { const ok = (x, y) => { const a = dauTien(x, y); return !!a && a.o === cau && a.id === h.id && !a.sau; }; if (!ok(px, py)) return false; if (!CH.cau.transmission) return true; return [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([u, v]) => ok(x + u * r * 0.85, y + v * r * 0.85)); } }); /* thuỷ tinh: khúc xạ lấy màu cả vùng quanh, nên vùng quanh cũng không được có vật phía sau */ /* 12/12: không lấy hạt có vật khác phía sau (thuỷ tinh, cả nhựa ở 850 bước 7) */
        if (!p) continue;
        gl.readPixels(Math.round(p[0] * pr) - 1, Math.round((H - p[1]) * pr) - 1, 3, 3, gl.RGBA, gl.UNSIGNED_BYTE, buf);
        const s = [0, 0, 0]; for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) s[j] += buf[i * 4 + j];
        out[h.el] = s.map((v) => Math.round(v / 9)); api.diemMau[h.el] = { id: h.id, x: Math.round(p[0]), y: Math.round(p[1]), p };
      }
      /* TK3 12/12: đang dò tia thì nguyên tố không sắc (H, C: H10 so độ sáng) đọc lại ở ảnh A: cầu thuỷ tinh nhỏ ở ảnh B khúc xạ màu nguyên tử bên cạnh
         (C xám, O đỏ) vào giữa cầu — đúng vật lý, không phải lệch màu. Màu có sắc (Na⁺, Cl⁻, O) vẫn đọc ở ảnh B */
      if (api.nguonMau === 'B') {
        const xam = Object.keys(out).filter((el) => !(MAU_HAT[el] && coSac(MAU_HAT[el]))); if (xam.length) { veHet();
          for (const el of xam) { const p = api.diemMau[el].p; gl.readPixels(Math.round(p[0] * pr) - 1, Math.round((H - p[1]) * pr) - 1, 3, 3, gl.RGBA, gl.UNSIGNED_BYTE, buf); const s = [0, 0, 0]; for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) s[j] += buf[i * 4 + j]; out[el] = s.map((v) => Math.round(v / 9)); api.diemMau[el].nguon = 'A'; } }
      }
      for (const v of Object.values(api.diemMau)) delete v.p;
      return out;
    },
    /* H12: mọi vật đang hiện trên sân khấu (cảnh nền và cảnh hạt, không tính ô kính soi), kèm vai userData.loai. Vật không khai vai thì là 'la' (lạ) */
    vatSan() {
      const ds = [];
      const hien = (o) => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; };
      for (const sc of [scene, sHat]) sc.traverse((o) => {
        if (!(o.isMesh || o.isLine || o.isPoints || o.isSprite) || !hien(o)) return;
        if (o.isInstancedMesh && o.count === 0) return;
        if (o.isLine && o.geometry.drawRange.count === 0) return;
        ds.push({ loai: o.userData.loai || 'la', ten: o.name || o.type });
      });
      if (KH() && !canh.khoanh.vat.cot) ds.push(...canhVat.vatSan()); /* khoảnh khắc: vật thật GLB bên trái (vai vat_that, bóng mềm) */
      return ds;
    },
    /* ô phóng (labui.zoomBox) */
    zoomPct: () => Math.round(zoom * 100), zoomBy(f) { zoom = Math.max(1, Math.min(3, zoom * f)); const d = fitDist() / zoom; camera.position.sub(controls.target).setLength(d).add(controls.target); },
    zoomReset() { zoom = 1; if (canh) datMay(canh.cam); }, dragMode: () => 'xoay',
    /* chất liệu đang dùng (máy kiểm H13): loại vật liệu của cầu và que */
    chatLieu() {
      const m = cau.material, mq = que.material;
      return { chat, mode: '3d', cau: { transmission: m.transmission || 0, clearcoat: m.clearcoat || 0, roughness: m.roughness, ior: m.ior, sheen: m.sheen || 0 }, que: { metalness: mq.metalness, he: CH.que.he }, moiTruong: !!sHat.environment };
    },
    /* dò tia (B): { bat (đang vẽ ảnh dò tia), mau (số mẫu), ms64 (thời gian từ mẫu đầu tới mẫu 64), coPt, loi } */
    doTia: () => ({ bat: DT.bat, mau: DT.mau, ms64: DT.t64 && DT.t0 ? Math.round(DT.t64 - DT.t0) : null, coPt: !!pt, canhDuoc: ptOk, lai: !!DT.lai && DT.bat, loi: DT.loi }),
    /* máy quay đang dùng (cho ảnh đích Blender cùng góc): vị trí, điểm nhìn, FOV dọc, cỡ sân khấu */
    mayQuay: () => ({ pos: camera.position.toArray(), nhin: controls.target.toArray(), fov: camera.fov, W: host.clientWidth, H: host.clientHeight }),
  };
  window.__hat3d = api; /* máy kiểm, bộ chụp so A/B/C */
  return api;
}
