/* SA BÀN THUỶ ĐIỆN HOÀ BÌNH 3D (PHY12-04 · bản 4, 24/12/2026 · SA_BAN_PHY12_04/DE_SA_BAN_PHY12_04.md mục 11 · LOGIC_FINAL_SA_BAN mục 2, 3).
   Sân khấu, thẻ tên, khung máy quay, chấm trong ống, mặt số lấy từ kit/sa_ban_nha_may.js. Hình đứng yên là hai GLB dựng bằng Blender (tools/thuy_dien_chi_tiet.py --web);
   trục và mâm rôto, stato, cột cao thế lấy từ gói asset của luồng video Vật lí (assets/models/v12_cam_ung/NGUON.md).
   Web chỉ vẽ phần sống: nắp tổ máy 1 và nửa trước khối bê tông mờ dần khi mở; khối quay (vành rôto, cực từ N, S theo số cặp cực), tốc độ theo n(t) của mo_hinh.js;
   đèn báo cuộn dây stato; đèn từng tổ máy; chấm nước trong ống áp lực của các tổ đang chạy (nhanh chậm theo độ mở cửa van); chấm điện ra trạm biến áp, đường dây, thành phố khi đã nối lưới;
   mặt hồ lên xuống theo mực hồ; cửa sổ thành phố sáng theo tổng công suất; mặt số tần số và công suất.
   createView(host, action, { nhaMay }) trả render(s), s = { cuaVan, mucHo, capCuc, hoaLuoi, soTo, moVo, khung, running, progress, result, time, dongCuoi }. Tệp mốc tính bằng mét (nhân U). */
import * as T from 'three';
import { U, taoSanKhau, taiSaBanGLB } from '../../kit/sa_ban_nha_may.js';
import { diemDieuKhien } from '../h11_mua_acid/diem_dieu_khien.js';
import { chayToMay, TAN_SO_LUOI_HZ, TOC_DO_TUA_BIN, MUC_HO_DAY, SO_TO_MAY, CONG_SUAT_TO_MW, THOI_GIAN_MO_PHONG_S } from './mo_hinh.js';

const ASSETS = new URL('../../../assets/models/v12_cam_ung/', import.meta.url);
const MON = ['dap', 'may', 'tba', 'luoi', 'dk', 'tp', 'pipes'];
const PHAN = ['May_MaiTruoc', 'May_VoTruoc', 'May_KhoiTruoc', 'May_Roto', 'DK_MatBang'];
export const taiThuyDien = () => taiSaBanGLB({ assets: ASSETS, tep: ['thuy_dien.glb', 'boi_canh_thuy_dien.glb', 'moc_thuy_dien.json'], mon: MON, phan: PHAN, ten: 'sa bàn thuỷ điện' });

/* màu chức năng của bài: cực N đỏ, cực S xanh (cùng quy ước với hình của video), nước xanh lam, điện vàng hổ phách (cùng màu ống của GLB: tools/thuy_dien_thiet_bi.py ONG_BAI) */
export const MAU = { cucN: '#d9432f', cucS: '#2f6fe0', nuoc: '#3b9ee8', dien: '#e0a12a', vanh: '#39414b', den: '#ffd24a', noi: '#4fd08a', tat: '#59606a', cuaSo: '#ffd98a', cuaToi: '#3a4048' };
const NAMES = { dap: 'Đập và hồ chứa', may: 'Gian máy · tổ máy 1', tba: 'Trạm biến áp', luoi: 'Đường dây 500 kV', dk: 'Điều khiển', tp: 'Thành phố' };
const MAU_TEN = { dap: '#3b6ea8', may: '#6254f4', tba: '#8a6d2f', luoi: '#b7791f', dk: '#64748b', tp: '#4b7a52' };
/* Khung vào bài: cùng hướng với máy quay VaoBai của tools/thuy_dien_chi_tiet.py. Khung cận: tổ máy 1 mở nắp. */
export const VIEW = { target: [0.75, 1.0, -1.7], w: 15.0, h: 5.2, az: -10, el: 24, fov: 22, swing: 42, elMin: 8, elMax: 58, maxDist: 110, dur: 0.9 };
const so = (v, n = 1) => v.toLocaleString('vi-VN', { minimumFractionDigits: n, maximumFractionDigits: n });
/* hình quay chậm hơn thật (vòng/giây trên màn): 125 vòng/phút thật là 2,08 vòng/giây, trên màn là 0,16; rôto vượt tốc không vẽ nhanh quá 0,5 */
const vongHinh = (n) => Math.min(0.5, (0.16 * n) / TOC_DO_TUA_BIN);

export function createView(host, action, { nhaMay } = {}) {
  const moc = nhaMay.moc, [tx, tz] = moc.to, yS = moc.y_stato, R = moc.roto_r, K = R / 4, pCuon = moc.moc.Moc_May_Cuon; /* K: kích thước vành và cực ghi theo rôto bán kính 4 m */
  const KHUNG = { may: { target: [tx * U, (yS - 0.5) * U, (tz - 0.6) * U], w: 1.35, h: 1.15, az: 4, el: 24, fov: 30, swing: 40, elMin: 6, elMax: 62, maxDist: 9, dur: 0.9, cum: ['may'] } };
  const sk = taoSanKhau(host, action, { nhaMay, ten: 'SaBanThuyDien', names: NAMES, mauTen: MAU_TEN, view: VIEW, khung: KHUNG,
    neoThe: (id, hop, P) => (id === 'may' ? P([tx + 4.2, yS + 2.9, tz - 1]) : id === 'dap' ? P([-14, hop[4] - 4.4, hop[5] - 2]) : null) });
  const { stage, N, P, live, rieng } = sk;

  /* ---- phần tách riêng của GLB ---- */
  N('May_MaiTruoc').visible = false; /* trạng thái vào bài: ẩn nửa mái trước của gian máy */
  const vo = N('May_VoTruoc'), khoiTruoc = N('May_KhoiTruoc'), voMat = [...rieng(vo), ...rieng(khoiTruoc)]; for (const m of voMat) m.transparent = true; /* mở tổ máy: vỏ máy phát và nửa trước khối bê tông, buồng xoắn cùng mờ đi, lộ mặt cắt hai tầng */
  const roto = N('May_Roto'), q0 = roto.quaternion.clone(), QY = new T.Quaternion(), TRUC = new T.Vector3(0, 1, 0);

  /* ---- vành rôto và cực từ: vẽ theo số cặp cực đang lắp (2p cực, N và S xen kẽ) ---- */
  const quay = new T.Group(); quay.name = 'RotoSong'; quay.position.copy(P([tx, 0, tz])); live.add(quay);
  const R_VANH = R - 0.72 * K, Y0 = yS + 0.42 * K, CAO = 1.5 * K;
  const vanh = new T.Mesh(new T.CylinderGeometry(R_VANH * U, R_VANH * U, CAO * U, 48), new T.MeshStandardMaterial({ color: MAU.vanh, roughness: 0.55, metalness: 0.6 }));
  vanh.position.y = (Y0 + CAO / 2) * U; vanh.castShadow = true; vanh.raycast = () => {}; vanh.userData.noFit = true; quay.add(vanh);
  const CUC_MAX = 48, hop1 = new T.BoxGeometry(U, U, U);
  const taoIM = (mat) => { const im = new T.InstancedMesh(hop1, mat, CUC_MAX); im.raycast = () => {}; im.userData.noFit = true; im.frustumCulled = false; im.castShadow = true; quay.add(im); return im; };
  const cucIM = taoIM(new T.MeshStandardMaterial({ roughness: 0.5, metalness: 0.15 })), matIM = taoIM(new T.MeshBasicMaterial({ toneMapped: false })); /* thân cực; mặt trên của cực (đọc được màu khi nhìn từ trên xuống) */
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), S = new T.Vector3(), CN = new T.Color(MAU.cucN), CS = new T.Color(MAU.cucS);
  let pVe = -1;
  function veCuc(p) {
    if (p === pVe) return; pVe = p;
    const n = 2 * p, rong = Math.min(2.6 * K, ((2 * Math.PI * (R - 0.35 * K)) / n) * 0.7), sau = 0.72 * K, matSau = R - 0.05 * K - (R_VANH - 0.95 * K);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), mau = i % 2 ? CS : CN;
      Q.setFromAxisAngle(TRUC, -a);
      M4.compose(V.set(c * (R - sau / 2), Y0 + CAO / 2, s * (R - sau / 2)).multiplyScalar(U), Q, S.set(sau, CAO + 0.16 * K, rong)); cucIM.setMatrixAt(i, M4); cucIM.setColorAt(i, mau);
      M4.compose(V.set(c * (R - 0.05 * K - matSau / 2), Y0 + CAO + 0.1 * K, s * (R - 0.05 * K - matSau / 2)).multiplyScalar(U), Q, S.set(matSau, 0.05 * K, rong * 0.92)); matIM.setMatrixAt(i, M4); matIM.setColorAt(i, mau);
    }
    cucIM.count = matIM.count = n;
    for (const im of [cucIM, matIM]) { im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; }
  }

  /* ---- đèn báo ở một cuộn dây stato: sáng theo suất điện động e ~ sin(p·θ); mỗi cặp cực đi qua là một chu kì ---- */
  const den = new T.Mesh(new T.SphereGeometry(0.3 * K * U, 16, 12), new T.MeshBasicMaterial({ color: MAU.den, toneMapped: false }));
  den.position.copy(P([pCuon[0], pCuon[1] + 1.25 * K, pCuon[2] + 0.5 * K])); den.raycast = () => {}; den.userData.noFit = true; den.renderOrder = 5; live.add(den);
  const C_TAT = new T.Color('#4a4636'), C_DUONG = new T.Color(MAU.den), C_AM = new T.Color('#7fd0ff');

  /* ---- chấm nước (mỗi tổ máy một ống áp lực, một ống hút) và chấm điện: tuyến lấy từ tệp mốc ---- */
  const TU = moc.tuyen_ong, SO_TO = moc.to_x.length;
  const nuoc = moc.to_x.map((_, i) => [sk.chamOng(TU['nuoc' + (i + 1)], MAU.nuoc, { r: 0.34, buoc: 2.0 }), sk.chamOng(TU['xa' + (i + 1)], MAU.nuoc, { r: 0.2, buoc: 1.2 })]);
  const dien = [sk.chamOng(TU.dien, MAU.dien, { r: 0.2, buoc: 2.2 }), sk.chamOng(TU.cao, MAU.dien, { r: 0.3, buoc: 3.2 }), sk.chamOng(TU.pho, MAU.dien, { r: 0.22, buoc: 2.4 })];

  /* ---- đèn báo của từng tổ máy: tắt (xám), đang quay chưa nối lưới (vàng), đã nối lưới (lục) ---- */
  const zDen = moc.at.may[1] + moc.ho_z[0] + 0.35, C_XAM = new T.Color(MAU.tat), C_VANG = new T.Color(MAU.den), C_LUC = new T.Color(MAU.noi);
  const denTo = moc.to_x.map((x) => { const m = new T.Mesh(new T.SphereGeometry(0.26 * U, 12, 10), new T.MeshBasicMaterial({ color: MAU.tat, toneMapped: false }));
    m.position.copy(P([x + moc.o_x - 0.5, moc.san_may + 1.95, zDen])); m.raycast = () => {}; m.userData.noFit = true; live.add(m); return m; });

  /* ---- mặt hồ: lưới 'Song' của bối cảnh, lên xuống theo mực hồ (mực 117 m là chỗ dựng sẵn) ---- */
  const ho = sk.scene.getObjectByName('Song'), hoY0 = ho ? ho.position.y : 0; let hoTo = 0, hoNay = 0;

  /* ---- cửa sổ thành phố: sáng dần theo tổng công suất lên lưới (so với 8 tổ × 240 MW) ---- */
  const [px, pz] = moc.at.tp, CUA = [];
  for (const [x, z, w, cao, d] of moc.nha_tp) {
    const cot = Math.max(2, Math.round(w / 0.85)), hang = Math.max(2, Math.floor((cao - 0.6) / 1.05));
    for (let i = 0; i < cot; i++) for (let j = 0; j < hang; j++) CUA.push([px + x - w / 2 + ((i + 0.5) * w) / cot, 0.2 + 0.75 + j * ((cao - 0.9) / hang), pz + z + d / 2 + 0.03]);
  }
  const cuaIM = new T.InstancedMesh(new T.BoxGeometry(0.42 * U, 0.5 * U, 0.04 * U), new T.MeshBasicMaterial({ toneMapped: false }), CUA.length);
  cuaIM.raycast = () => {}; cuaIM.userData.noFit = true; cuaIM.frustumCulled = false; live.add(cuaIM);
  const THU_TU = CUA.map((_, i) => i).sort((a, b) => ((a * 7919 + 13) % 101) - ((b * 7919 + 13) % 101)); /* thứ tự bật đèn cố định, rải đều các nhà */
  const C_SANG = new T.Color(MAU.cuaSo), C_TOI = new T.Color(MAU.cuaToi), QI = new T.Quaternion(), S1 = new T.Vector3(1, 1, 1);
  CUA.forEach((p, i) => { M4.compose(P(p), QI, S1); cuaIM.setMatrixAt(i, M4); cuaIM.setColorAt(i, C_TOI); }); cuaIM.instanceMatrix.needsUpdate = true;
  let sangVe = -1;
  function veCuaSo(k) { const n = Math.round(Math.min(1, Math.max(0, k)) * CUA.length); if (n === sangVe) return; sangVe = n; THU_TU.forEach((i, t) => cuaIM.setColorAt(i, t < n ? C_SANG : C_TOI)); cuaIM.instanceColor.needsUpdate = true; }

  /* ---- mặt số ở trạm điều khiển: tần số, tốc độ rôto, trạng thái máy cắt và công suất ---- */
  const ms = sk.matSo(moc.moc.Moc_DK_MatBang, [3.3, 1.38]);
  function veMatSo(s) {
    const kq = s.result, f = kq ? kq.f : 0;
    ms.ve(s.running ? 'r' + Math.round((s.progress || 0) * 24) : kq ? ['k', f.toFixed(2), kq.noiLuoi, Math.round(kq.pTong), kq.vuotToc].join('|') : '-', (c, w, hh) => {
      c.fillStyle = '#0f1a1f'; c.fillRect(0, 0, w, hh);
      c.fillStyle = '#9fb3bd'; c.font = '600 30px "IBM Plex Sans",sans-serif'; c.fillText('Tần số dòng điện (Hz)', 24, 46);
      if (s.running) { c.fillStyle = '#e0a12a'; c.font = '600 44px "IBM Plex Sans",sans-serif'; c.fillText('đang đo…', 24, 126); c.fillStyle = '#26363e'; c.fillRect(24, 156, w - 48, 20); c.fillStyle = '#e0a12a'; c.fillRect(24, 156, (w - 48) * (s.progress || 0), 20); return; }
      c.fillStyle = !kq ? '#ffffff' : kq.dung50 ? '#4fd08a' : '#ff7a66'; c.font = '600 86px "IBM Plex Mono",monospace'; c.fillText(kq ? so(f, f < 10 ? 2 : 1) : '—', 24, 146);
      c.fillStyle = '#9fb3bd'; c.font = '600 26px "IBM Plex Sans",sans-serif'; c.fillText(`lưới điện ${TAN_SO_LUOI_HZ} Hz`, 24, 190);
      if (!kq) return;
      const x0 = 300;
      c.fillStyle = '#9fb3bd'; c.font = '600 24px "IBM Plex Sans",sans-serif'; c.fillText('Rôto', x0, 46); c.fillText('Máy cắt', x0, 112);
      c.fillStyle = kq.vuotToc ? '#ff7a66' : '#ffffff'; c.font = '600 32px "IBM Plex Mono",monospace'; c.fillText(`${so(kq.n, 0)} vòng/phút`, x0, 82);
      c.fillStyle = kq.noiLuoi ? '#4fd08a' : kq.choHoa ? '#e0a12a' : '#9fb3bd'; c.font = '600 30px "IBM Plex Sans",sans-serif';
      c.fillText(kq.noiLuoi ? 'đã đóng' : kq.choHoa ? 'rơle đang chờ' : 'còn mở', x0, 148);
      c.fillStyle = kq.noiLuoi ? '#ffffff' : '#59666d'; c.font = '600 32px "IBM Plex Mono",monospace'; c.fillText(kq.noiLuoi ? `${so(kq.pTong, 0)} MW` : '0 MW', x0, 190);
    });
  }

  /* ---- dấu điều khiển (GUIDE_SA_BAN 3c): vỏ tổ máy 1, nút chạy ---- */
  const diemVo = diemDieuKhien(live, P(moc.moc.Moc_May_Vo).add(new T.Vector3(0, 0.12, 0)), 'van'); stage.pickable(diemVo.sp, 'may');
  const diemChay = diemDieuKhien(live, P(moc.moc.Moc_DK_MatBang).add(new T.Vector3(0, 0.3, 0)), 'nut'); stage.pickable(diemChay.sp, 'dk');

  let voK = 0, voTo = 0, goc = 0, tocHinh = 0, tocTo = 0, pNay = 1;
  stage.onFrame((dt) => {
    voK += (voTo - voK) * Math.min(1, dt * 5);
    for (const m of voMat) m.opacity = 1 - voK; vo.visible = khoiTruoc.visible = voK < 0.97;
    tocHinh += (tocTo - tocHinh) * Math.min(1, dt * 2.2); /* lấy đà và dừng dần */
    goc = (goc + tocHinh * Math.PI * 2 * dt) % (Math.PI * 2);
    roto.quaternion.copy(q0).multiply(QY.setFromAxisAngle(TRUC, -goc)); quay.rotation.y = -goc;
    const e = tocHinh > 0.01 ? Math.sin(pNay * goc) : 0;
    den.material.color.copy(C_TAT).lerp(e >= 0 ? C_DUONG : C_AM, Math.abs(e)); den.visible = voK > 0.3;
    hoNay += (hoTo - hoNay) * Math.min(1, dt * 1.6); if (ho) ho.position.y = hoY0 + hoNay;
    diemVo.update(dt); diemChay.update(dt);
  });
  let khoaMoHinh = '', mh = null; /* n(t) của lượt đang đặt: tính lại khi tham số đổi */
  const render = (s) => {
    sk.chonKhung(s.khung);
    voTo = s.moVo ? 1 : 0; pNay = s.capCuc; veCuc(s.capCuc);
    const k = [s.cuaVan, s.mucHo, s.capCuc, s.hoaLuoi, s.soTo].join('|'); if (k !== khoaMoHinh) { khoaMoHinh = k; mh = chayToMay(s); }
    const kq = s.result, xongLuot = !!kq && !s.running, quayNay = !!s.running || !!kq; /* tổ máy quay khi đang chạy lượt và khi mức đang đặt đã chạy xong */
    const t = s.running ? (s.progress || 0) * THOI_GIAN_MO_PHONG_S : THOI_GIAN_MO_PHONG_S, nNay = quayNay ? mh.nTheoT(t) : 0;
    const noi = quayNay && mh.noiLuoi && t >= mh.tVao, pTong = noi ? mh.pTong : 0;
    tocTo = vongHinh(nNay);
    hoTo = (s.mucHo - MUC_HO_DAY) * moc.m_moi_met * U;
    nuoc.forEach((cap, i) => cap.forEach((o) => o.ve(s.time, 0.25 + (0.75 * s.cuaVan) / 100, quayNay && s.cuaVan > 0 && i < s.soTo)));
    dien.forEach((o) => o.ve(s.time, 0.8, noi));
    denTo.forEach((m, i) => m.material.color.copy(!quayNay || i >= s.soTo || nNay < 1 ? C_XAM : noi ? C_LUC : C_VANG));
    veCuaSo(pTong / (SO_TO_MAY * CONG_SUAT_TO_MW));
    veMatSo(s);
    diemVo.dat(s.moVo); diemChay.dat(s.running, s.progress || 0);
    const chu = {
      may: (s.soTo > 1 ? `Gian máy · ${Math.min(s.soTo, SO_TO)} tổ chạy` : NAMES.may) + ` · ${s.capCuc} cặp cực` + (xongLuot ? ` · ${so(kq.n, 0)} vòng/phút` : ''),
      tba: NAMES.tba + (xongLuot ? (kq.noiLuoi ? ` · ${so(kq.pTong, 0)} MW` : ' · chưa nối lưới') : ''),
      dap: `${NAMES.dap} · ${s.mucHo} m · cửa van ${s.cuaVan} %`,
      tp: NAMES.tp + (xongLuot && kq.noiLuoi ? ' · đang nhận điện' : ''),
      luoi: NAMES.luoi, dk: NAMES.dk,
    };
    for (const [id, el] of Object.entries(sk.tagEls)) {
      stage.setTag(id, { text: chu[id] || NAMES[id], visible: sk.hienThe(id), done: id === 'may' && xongLuot && kq.noiLuoi });
      el.disabled = !!s.running && id !== 'may';
    }
  };
  render.stage = stage;
  render.benches = sk.benches;
  render.root = sk.root;
  return render;
}
