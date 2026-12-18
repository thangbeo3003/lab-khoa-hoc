// BỘ MÁY 2D của bài học (25/11, chủ: "Duyệt, dựng đi"; 26/11 mở rộng cho cả bài "Nhóm halogen"): dựng các bàn của giáo án lên canvas 2D bằng kho ảnh
// assets/flat của trang Thực hành, cấp cho giáo án ĐÚNG bảng lệnh B như bộ máy 3D (kit/labset.js, đầu tệp), nên cùng một tệp giao_an.js chạy được ở cả hai mode.
//   B.tag · B.clock · B.read · B.gas · B.vessel[id].tint / solid / bubbles / look · B.switch · B.fizz · B.haze · B.flow · B.meter · B.screen · B.say · B.data
//   B.level, B.st, B.run, B.solo, B.opts (chỉ đọc)
// Đối tượng trả về có cùng tên hàm, cùng sự kiện, cùng ý nghĩa với createLab của 3D (act, rinse, reset, preset, setup, solo, setWant, enable, proc, update, on,
// hand, setActive, view, snapshot…), nên lesson.js dùng thay được. Thứ chỉ có nghĩa ở 3D (máy quay, xoay, thanh zoom) là hàm rỗng hoặc giá trị giả cùng tên
// (lab.stage là một "sân khấu giả": onFrame, setInsets, resetView, camera.position…).
// XEM CẢ PHÒNG (setActive(null)): các bàn hiện thành ô thu nhỏ cạnh nhau, bấm một ô thì vào bàn đó (sự kiện 'pick' như 3D).
//
// VỊ TRÍ: toạ độ ngang at[0] của món chỉ dùng làm THỨ TỰ trái → phải; bề ngang thật của từng ảnh quyết định khoảng cách, nên không món nào đè món nào.
// Các món cùng at[0]: món cùng chiều sâu (hoặc khai độ cao, at có 3 số) đứng chồng tại một chỗ (bình trên giấy, ống trên giá, phễu trên bình cầu);
// món khác chiều sâu đứng cạnh bên phải. at[1] (chiều sâu) chỉ để xếp lớp trước sau. Ống nghiệm đứng trên giá thì vào đúng lỗ giá (tính từ at[0]).
// Tủ hút (hood) là phông nền: phủ mọi món của bàn trừ đồng hồ khí độc; món nằm trên sàn tủ. Bộ đo khí (gasrig) gắn vào bình cùng chỗ.
// BỐ CỤC THEO VAI TRÒ (27/11, DEFINE_SAP_XEP_BAN.md mục 7): bàn khai bo_cuc (cùng bảng bàn 3D đọc, kit/bo_cuc_ban.js) thì bỏ thứ tự at[0] cho các món có tên trong bảng:
// khay lọ mẫu (ngoài cùng trái) → khay lọ thuốc thử → đế ống (giá xám rack_grey nếu kho có) có bảng tên dưới từng ống → các món còn lại theo at[0] (cốc thải, bình tia, chậu…).
// Muốn chỉnh riêng cho 2D thì khai ở bàn: mode2d = { x: { idMón: cm }, gap: cm } (không bắt buộc).
// Đơn vị cảnh: cm thật; mặt bàn ở y = 0, y âm là đi lên.
// LUẬT THAO TÁC 26/11 (LUAT_THAO_TAC.md, cùng nghĩa với khối luật đầu kit/labset.js): vessel.mL(x) theo thể tích thật (ống 15 mL ở mức đầy hình);
// lọ 'dropper' khai opts.pip có ống hút rời (lọ đứng yên, ống hút thẳng đứng tới trên miệng ống, từng giọt, bộ đếm, trả về đúng lọ), opts.clear = lọ trong;
// rinse.waste = cốc thải (Làm lại: đổ vào cốc thải → vòi nước chảy, hứng đổ 2 lần → bình tia tráng nước cất → về giá); bàn khai closeup = cận cảnh tự phóng
// tới cụm đang dùng (cả màn hẹp), xong thì lùi ra.
// BỐ CỤC THEO LỚP (03/12/2026, DEFINE_SAP_XEP_BAN mục 8): bàn có món khai lop thì bỏ cách xếp một đường nền ở trên, dùng xepLop (kit/bo_cuc_ban.js, chung với 3D):
// mặt bàn có bề sâu (dải mặt bàn ≥ 18 % chiều cao sân khấu); lớp sau đứng cao hơn DS cm và thu 0,9; kệ hoá chất (ảnh reagent_shelf, LAB-018) ở mép sau, chai đứng trên
// mặt kệ; lớp giữa cao hơn DG cm; lớp trước đứng ở mép trước, che chân lớp sau. Chip tên theo luật chip một kiểu (DEFINE_SA_BAN 13, nhan_so_do.js): sát món, không đè đồ,
// chỉ món dùng ở bước. Bàn không khai lop thì mọi thứ như cũ.
import { veBanGo } from './ban_go.js';
import { cachXep, xepBan2d, coLop, xepLop, monDung, coDinh, KE_CAO, KE_DAI, trenKe, laBinh, laMonChinh } from '../kit/bo_cuc_ban.js';
import { boNhan } from './nhan_so_do.js';
import { anhKeGo } from './ke_go_svg.js';
import { KIND2D_06, kOf06, taoHo06 } from './ho_06_2d.js'; /* 06/12 đợt 06 (FINAL 7b.2): buret, pipette, nguồn, vôn kế, điện cực, dây, cầu muối, LED, bình điện phân, cột ion, quả */
import { chuanHoaViec, chanMachHo } from '../kit/ho_06_chung.js';
import { KIND2D_07, kOf07, taoHo07 as taoHo07_2d } from './ho_07_2d.js'; /* 06/12 đợt 07 (FINAL 7b G3, G4, G5): đèn khí, dây đốt, kính quang phổ, kính cobalt, muôi đốt, bình thu khí, sinh hàn, phễu chiết, chậu, bình cất có mực */
import { KIND2D_NT, taoHoNguyenTu2d } from './ho_nguyen_tu_2d.js'; /* BM_05 (CHEM10-07): họ nguyên tử (Thomson + Rutherford) */
const KE_SVG = PHONG_MOI_2D && new URLSearchParams(location.search).get('ke') === 'svg'; /* &ke=svg: kệ vẽ SVG theo đúng cỡ (ke_go_svg.js); mặc định dùng ảnh kệ gỗ (chủ 04/12 "để đúng kiểu này xem") */
import { NEN_B2, VIEN_KINH, veNenB2 } from './nen_b2.js';
import { FLAT_META as META, FLAT_IMG as IM, drawFlatImg, flatInner, drawFlatLiquid, drawFlatPiece, flatRgba as rgba, FLAT_FONT as FONT, FLAT_SOLID, PPT_HEX, isGlassImg, PHONG_MOI_2D, NEN_THAM_2D, NEN_GIAY_2D, PHONG_THUC_2D, veVien } from './bench2d.js';

// ---------- BẢNG ÁNH XẠ kind của giáo án → ảnh trong assets/flat ----------
// img: khoá trong meta.json. h hoặc w: chiều cao hoặc bề ngang thật (cm). r: chạm được (như CABINET[kind].r của 3D). vessel: món chứa phản ứng.
// lcd: ô màn hình số trên ảnh (tỉ lệ x0, y0, x1, y1), số do mã vẽ. Món chưa có ảnh: box = [rộng, cao] cm, vẽ khung chữ nhật có tên.
export const KIND2D = {
  flask: { img: 'erlenmeyer', h: 14, r: true, vessel: true, lmax: 0.42 },
  tube: { img: 'tube', h: 16, r: true, vessel: true, lmax: 0.3, ml: 15 }, // ml: thể tích ở mức đầy hình (như CABINET.tube.ml của 3D), dùng cho vessel.mL(x)
  bottle: { img: 'bottle', h: 12.5, r: true, label: true },
  jar: { img: 'jar', h: 11, r: true, label: true },
  dropper: { img: 'dropbottle_amber', h: 9, r: true, label: true }, // lọ nhỏ giọt: lọ nâu như bản 3D
  dish: { img: 'dish', w: 9, r: true },
  spatula: { img: 'spoon', h: 15, r: true },
  lamp: { img: 'lamp', h: 10.6, r: true }, /* 04/12 (H7): cao tới đỉnh bấc như khối 3D (makeAlcoholLamp: bấc 1,06); bản 8,2 cm thấp hơn 3D nên đáy ống kẹp cách đèn ~6 cm, lửa không tới ống */
  hotplate: { img: 'hotplate', w: 20, r: true },
  timer: { img: 'stopwatch', h: 7.5, r: true, lcd: [0.17, 0.315, 0.83, 0.57] },
  wash: { img: 'washbottle', h: 15, r: true },
  cylinder: { img: 'cylinder', h: 17, r: true },
  balance: { img: 'balance', w: 22, r: true, lcd: [0.285, 0.49, 0.71, 0.75], pan: 0.17 },
  gasrig: { img: 'gas_syringe', w: 22 },
  thermo: { img: 'thermometer', h: 18 },
  rack: { img: 'rack', w: 24 },
  clamp: { img: 'stand', h: 30 }, /* 03/12 (lỗi 2c, H7): giá kẹp ống = giá sắt (ảnh stand) + kẹp gỗ (ảnh holder) giữ ống gần miệng, như khối 3D (trụ + kẹp gỗ); cao theo opts.y */
  tongs: { img: 'tongs', h: 14, r: true }, // kẹp gắp (panh) thép: việc 'drop' khai tool = id kẹp thì gắp từng mẩu (T5)
  sink: { img: 'sink', w: 22, r: true, name: 'Vòi nước' },
  // bài Nhóm halogen (26/11)
  hood: { img: 'hood', r: true, backdrop: true, name: 'Tủ hút' },
  stand: { img: 'stand', h: 40 },
  sideflask: { img: 'distill_flask', h: 24, r: true },
  dropfunnel: { img: 'dropping_funnel', h: 20, r: true },
  gaswash: { img: 'gas_wash_bottle', h: 18, r: true },
  beaker: { img: 'beaker', h: 10, r: true, cap: 250, lmax: 0.8 }, /* E24 (05/12): opts.vessel = cốc là bình phản ứng miệng rộng, sức chứa opts.cap mL (mặc định 250) */
  shelf: { box: [27, 6], shelf: true, name: 'Kệ xếp hạng', labels: ['mạnh nhất', 'giữa', 'yếu nhất'] }, // kệ 3 ô vẽ bằng mã, sáng lime khi xếp đúng (B.switch)
  gasmeter: { img: 'meter', h: 13 },
  redoxtv: { box: [64, 40], tv: true, name: 'Tivi' },
  xpaper: { box: [9, 0.25], name: 'Giấy chữ X' },
  lens: { box: [20, 14], name: 'Mô hình hạt' },
  tv: { box: [30, 18], name: 'Tivi mô hình hạt' },
  ke: { img: 'reagent_shelf', ke: true, name: 'Kệ hoá chất' },
  /* 05/12 đợt 05 (FINAL E24–E28): bát sứ (ảnh dish), cốc xốp có nắp (ảnh calorimeter) là bình phản ứng miệng rộng; đũa thuỷ tinh (ảnh rod) nằm ngang lúc nghỉ, động tác 'stir' */
  bowl: { img: 'dish', w: 7.5, r: true, vessel: true, rong: true, duc: true, cap: 60, lmax: 0.86, name: 'Bát sứ' }, /* duc: thành đục, mặt chất lỏng vẽ như nhìn chếch từ trên (E27) */
  foamcup: { img: 'calorimeter', h: 10, r: true, vessel: true, rong: true, duc: true, nap: true, cap: 250, lmax: 0.8, name: 'Cốc xốp' }, /* nap: có nắp, không thấy mặt chất lỏng (như thật) */
  rod: { img: 'rod', h: 20, r: true, name: 'Đũa thuỷ tinh' }, // 03/12: kệ rỗng LAB-018, mặt kệ cao 38 cm; bề ngang kéo giãn theo số chai (meta capL, capR)
};
Object.assign(KIND2D, KIND2D_06); /* họ đợt 06: bảng món ở flat/ho_06_2d.js */
Object.assign(KIND2D, KIND2D_07); /* họ đợt 07: bảng món ở flat/ho_07_2d.js */
Object.assign(KIND2D, KIND2D_NT); /* BM_05: 6 món họ nguyên tử (flat/ho_nguyen_tu_2d.js) */
const DS = 8, DG = 4; // cm: lớp sau, lớp giữa lùi vào trong mặt bàn (trên màn đứng cao hơn lớp trước)
// Vùng trên ảnh (tỉ lệ rộng, cao của ảnh) mà mã vẽ thêm lên: lòng tủ hút, sàn tủ, đèn quạt · mặt đồng hồ khí độc · ống nhánh, ống vào ra · vòi nước
const HOOD = { x0: 0.07, x1: 0.93, y0: 0.22, floor: 0.875, lamp: [0.97, 0.353], duct: [0.5, 0.03] };
const DIAL = { x0: 0.1, x1: 0.9, y0: 0.07, y1: 0.76, c: [0.5, 0.64], r: 0.3 };
const PORT = { sideflask: { out: [1333, 603] }, gaswash: { in: [19, 130], out: [923, 130] } }; // điểm ảnh gốc
const SPOUT = [0.36, 0.3]; // miệng vòi nước trên ảnh sink
// Ống hút của lọ (opts.pip), đo trên ảnh lọ nhỏ giọt (điểm ảnh gốc): bóp cao su ở hàng 0 tới cut; vành cổ lọ hàng [collar0, collar1), chỗ chân bóp ngồi trong vành
// cột [seat0, seat1); thân ống hút thuỷ tinh cột [stem0, stem1) từ cổ lọ tới đầu ống hút ở hàng tip. Ống hút rút ra thì lọ vẽ không có bóp, chỗ thân ống hút
// được phủ bằng một dải thuỷ tinh ngay cạnh (cột strip ở vành, cột fill ở thân lọ) kéo giãn; ống hút vẽ riêng: bóp lấy từ ảnh, thân thuỷ tinh bằng mã.
const PIPG = {
  dropbottle: { cut: 393, collar: [393, 458], seat: [150, 316], strip: [100, 124], stem: [186, 278], fill: [160, 184], tip: 1386 },
  dropbottle_amber: { cut: 386, collar: [386, 458], seat: [150, 320], strip: [100, 124], stem: [194, 276], fill: [168, 192], tip: 1384 },
};
const pipG = (k) => (META[k] && META[k].pipg) || PIPG[k]; /* ảnh minh hoạ (flat_moi, ?phong-cach=moi) mang số đo riêng trong meta.pipg (tools/flat_prep_022.py) */
// Thời điểm từng giọt rời đầu ống hút (giây), như dropTimes của 3D: 5 giọt đầu cách nhau 0,28 s (đủ đếm), sau nhanh dần; các giọt sau giọt 6 gói trong 1 s
function dropTimes(n) {
  const T = []; let t = 0;
  for (let i = 0; i < n; i++) { T.push(t); t += i < 4 ? 0.28 : Math.max(0.04, 0.28 * Math.pow(0.8, i - 3)); }
  if (n > 6 && T[n - 1] - T[5] > 1) { const t5 = T[5], sc = 1 / (T[n - 1] - t5); for (let i = 6; i < n; i++) T[i] = t5 + (T[i] - t5) * sc; }
  return T;
}
const fmtMl = (x) => (Math.abs(x - Math.round(x)) < 0.05 ? String(Math.round(x)) : x.toFixed(1).replace('.', ','));
const MISSING = Object.entries(KIND2D).filter(([, K]) => !K.img || !IM[K.img]).map(([k]) => k); // kind chưa có ảnh: vẽ khung chữ nhật

// Xi-lanh đo khí (gas_syringe.webp, 2070 × 435, đo 25/11): vòi ở cột 254, mặt trong đầu xi-lanh (0 mL) cột 326, đầu pit-tông khi đầy 100 mL ở cột 1544,
// đầu pit-tông [1544, 1603), vành [1603, 1628), tay kéo [1967, 2070); trục ở hàng 215.
const SYR = { tip: 254, zero: 326, full: 1544, head: [1544, 1603], flange: [1603, 1628], handle: [1967, 2070], axis: 215, fill: [1465, 1503], rodFill: [1640, 1665] };
// Cán trong ảnh ngắn hơn thân, nên ở 0 mL tay kéo sẽ nằm lọt trong thân. Như xi-lanh thật, cán vẽ dài ROD (điểm ảnh gốc, từ mặt đầu pit-tông tới tay kéo):
// ở 0 mL tay kéo vừa ra khỏi vành, ở 100 mL tay kéo chìa xa ra ngoài. ROD_MAX: mép xa nhất của tay kéo khi đầy.
const ROD = 1340, ROD_MAX = SYR.full + ROD + (SYR.handle[1] - SYR.handle[0]);
const WATER = '#dcecf5', STREAM = '#a9cbe6', RUBBER = '#2e2f33', STONE = '#8d8676', LCD = '#dfe8dc', INK = '#14181c', GLASSTUBE = 'rgba(210,222,232,0.95)';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k;
const ease = (k) => k * k * (3 - 2 * k), lin = (k) => k;
const hex = (c) => (typeof c === 'string' ? c : '#' + (c >>> 0).toString(16).padStart(6, '0'));
const mix = (a, b, k) => { const p = (h) => [1, 3, 5].map((i) => parseInt(hex(h).slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * clamp(k, 0, 1)).toString(16).padStart(2, '0')).join(''); };
const fmt = (x, d = 1) => Number(x).toFixed(d).replace('.', ',');
// Màu kết tủa theo tên màu kho trả về (bench2d PPT_HEX); tên chưa có trong bảng thì đoán theo từ chính
const pptHex = (name) => hex(PPT_HEX[name] ?? (/đen/.test(name) ? 0x2c2c33 : /nâu/.test(name) ? 0x7a3a22 : /vàng/.test(name) ? 0xf0cf3a : /xanh/.test(name) ? 0x2b86e0 : 0xeeeeee));

// Chuỗi động tác chạy theo thời gian (như makeSeq của 3D). flush(): làm xong ngay phần còn lại.
function makeSeq() {
  let q = null;
  const api = {
    play(steps, onDone) { q = { steps, i: 0, t: 0, onDone }; if (steps[0].start) steps[0].start(); },
    tick(dt) {
      while (q) {
        const st = q.steps[q.i]; q.t += dt;
        const k = Math.min(1, q.t / st.dur); if (st.fn) st.fn((st.ease || ease)(k));
        if (k < 1) break;
        dt = q.t - st.dur; q.i++; q.t = 0;
        if (q.i >= q.steps.length) { const d = q.onDone; q = null; if (d) d(); break; }
        if (q.steps[q.i].start) q.steps[q.i].start();
      }
    },
    flush() { let n = 0; while (q && n++ < 80) api.tick(1e3); },
    busy: () => !!q,
  };
  return api;
}

// host: phần tử chứa canvas. decl: lab của giáo án. opts.bench: chỉ dựng MỘT bàn (trang thử); không có thì dựng cả bài (mọi bàn + xem cả phòng).
// opts.loop = false: không tự chạy vòng vẽ (gọi update / draw tay).
export function createLab2d(host, decl, opts = {}) {
  const ONE = opts.bench ? (decl.benches || []).find((b) => b.id === opts.bench) : null;
  if (opts.bench && !ONE) throw new Error('labset2d: giáo án không có bàn ' + opts.bench);
  const decls = ONE ? [ONE] : decl.benches || [];
  const cv = document.createElement('canvas'); cv.className = 'lk2d-canvas'; cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:manipulation'; host.appendChild(cv);
  if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
  const ctx = cv.getContext('2d');
  const cb = {}, benches = {}, list = [];
  let active = ONE ? ONE.id : null, names = true, hands = true, handsMsg = '', T0 = 0;
  const say = (t) => { if (cb.say) cb.say(t); }, say0 = say;
  /* E30 (05/12, đợt 05 CHEM11-03): dải cảnh báo an toàn ĐỎ đè lên đầu cảnh, cùng kiểu 3D. Giáo án gọi B.canhBao(chữ); Làm lại tự ẩn */
  let cbEl = null;
  const canhBao = (t) => { if (!t) { if (cbEl) cbEl.hidden = true; return; } if (!cbEl) { cbEl = document.createElement('div'); cbEl.className = 'lk-canhbao'; cbEl.setAttribute('role', 'alert'); Object.assign(cbEl.style, { position: 'absolute', left: '50%', top: '10px', transform: 'translateX(-50%)', maxWidth: 'min(92%, 640px)', background: '#c62828', color: '#fff', font: '600 14px/1.4 "IBM Plex Sans", system-ui, sans-serif', padding: '8px 14px', borderRadius: '8px', boxShadow: '0 4px 14px rgba(0,0,0,.25)', zIndex: 5, pointerEvents: 'none', whiteSpace: 'pre-line', textAlign: 'center' }); if (getComputedStyle(host).position === 'static') host.style.position = 'relative'; host.appendChild(cbEl); } cbEl.textContent = t; cbEl.hidden = false; };
  const emit = (B) => { if (B.d.chem && B.d.chem.show) B.d.chem.show(B); if (cb.change) cb.change(B.id); };
  // Sân khấu giả: cùng tên với stage của 3D để lesson.js và shell/labui.js không phải rẽ nhánh
  const frameCbs = [];
  const stage = {
    mobile: matchMedia('(max-width:820px)').matches, insets: null, controls: null,
    camera: { position: { clone() { return this; }, distanceTo() { return 0; }, copy() { return this; } } },
    onFrame(f) { frameCbs.push(f); }, setMoveHandler() {}, setHoverHandler() {}, setPickHandler() {}, setInsets(v) { stage.insets = v; },
    resetView() { api.view(active || 'all'); }, focus() {}, renderOnce() { draw(); }, setTag() {}, addTag() { return document.createElement('span'); },
  };

  // ---------- Dựng món ----------
  function sizeOf(it) {
    const tool = it.B.d.mode2d?.tools?.[it.kind];
    if (tool && !(PHONG_MOI_2D && /^LAB-02\d/.test(META[it.K.img]?.src || ''))) { /* phong cách mới: món đã có ảnh minh hoạ thì dùng ảnh đó, không dùng ảnh Blender của bài */
      const { image, meta: m, scale: s } = tool;
      const w = m.w * s;
      return { img: it.K.img, m, s, w, h: (m.bottom - m.top) * s, L: w / 2, R: w / 2, toolImage: image };
    }
    const sprite = it.kind === 'flask' && it.B.d.mode2d?.flaskSprite;
    if (sprite) {
      const m = sprite.meta, h = sprite.height, s = h / (m.bottom - m.top), w = m.w * s;
      return { img: it.K.img, m, s, w, h, L: w / 2, R: w / 2, glassImage: sprite.image };
    }
    if (it.kind === 'ke' && META.reagent_shelf && IM.reagent_shelf) { const m = META.reagent_shelf, s = 1 / m.ppc, w = (m.right - m.left) * s; return { img: 'reagent_shelf', m, s, w, h: (m.bottom - m.top) * s, L: w / 2, R: w / 2 }; }
    const K = it.K, o = it.spec.opts || {}, key = K.img === 'bottle' && o.amber ? 'bottle_amber' : it.kind === 'dropper' && o.clear ? 'dropbottle' : K.img === 'rack' && it.B.d.bo_cuc && META.rack_grey && IM.rack_grey ? 'rack_grey' : K.img, m = key && META[key];
    if (m && IM[key]) {
      const ch = m.bottom - (m.top || 0), cw = 'left' in m ? m.right - m.left : m.w, hcm = it.kind === 'stand' && o.h ? o.h * 12 : it.kind === 'clamp' && o.y ? (o.y + 0.45) * 10 : it.kind === 'beaker' && o.h ? o.h * 13 : m.hcmMoi || K.h, wcm = it.kind === 'sink' && o.w ? o.w * 13 : K.w, s = hcm ? hcm / ch : (wcm || 10) / cw; // cốc (opts.h) và chậu (opts.w) theo cỡ khai của 3D
      return { img: key, m, s, w: m.w * s, h: ch * s, L: (m.cx - ('left' in m ? m.left : 0)) * s, R: (('right' in m ? m.right : m.w) - m.cx) * s };
    }
    const [w, h] = K.box || [8, 8]; return { img: null, m: null, s: 1, w, h, L: w / 2, R: w / 2 };
  }
  function build(d) {
    chuanHoaViec(d); /* 7b.2: titrate muc → options (cùng hàm với 3D) */
    const B = { id: d.id, d, items: {}, vessel: {}, st: {}, level: { ...(d.ref || {}) }, off: new Set((d.steps || []).filter((s) => s.off).map((s) => s.id)), run: null, seq: makeSeq(), loaded: false, rinsing: false,
      solo: null, want: {}, pulse: {}, fly: [], stream: null, sinkFlow: false, data: {}, opts: {}, pipes: [], flowK: 0, flowHex: '#b5d334', shown: {}, lift: 0, view: null, bounds: { x0: 0, x1: 100, top: 40 }, drops: [], counter: null, focus: null, focusHold: 0, zoomK: 0, fcur: null, streams: [], tap: null, waste: null };
    B.tag = (id, text) => { B.shown[id] = text; };
    B.clock = (t) => { const it = Object.values(B.items).find((x) => x.kind === 'timer'); if (it) it.time = t; };
    B.read = (id) => { const it = B.items[id]; return (it && it.mL) || 0; };
    B.gas = (id, mL) => { const it = B.items[id]; if (it) it.vol = mL; };
    B.switch = (id, on) => { const it = B.items[id]; if (it) it.on = !!on; };
    B.fizz = (id, k) => { const it = B.items[id]; if (it) it.fizz = clamp(k || 0, 0, 1); };
    B.temp = (id, t) => { const it = B.items[id]; if (it) it.temp = t; }; /* E25 (05/12, đợt 05): giáo án đặt số nhiệt kế (hoặc bếp) trong chem.frame / init, như 3D */
    B.canhBao = (t) => canhBao(t); /* E30: dải cảnh báo an toàn đỏ trên cảnh (t = null: ẩn), như 3D */
    B.haze = (id, k, h) => { const it = B.items[id]; if (it) it.haze = { k: clamp(k || 0, 0, 1), hex: h ? hex(h) : (it.haze && it.haze.hex) || '#b5d334' }; };
    B.flow = (k, h) => { B.flowK = clamp(k || 0, 0, 1); if (h) B.flowHex = hex(h); };
    B.meter = (id, k) => { const it = B.items[id]; if (it) it.k = clamp(k || 0, 0, 1); };
    B.screen = (id, sc) => { const it = B.items[id]; if (it) { it.scene = sc || null; it.sceneT = 0; } };
    B.say = (t) => say(t);
    // 26/11: ống dẫn khí nối từng đoạn, kết tủa, đưa món về chỗ, bỏ dấu đã làm (xem đầu kit/labset.js)
    B.pipe = (a, b, on) => { const p = B.pipes.find((x) => x.a.id === a && x.b.id === b); if (p) p.on = !!on; };
    B.home = (...ids) => ids.forEach((id) => { const it = B.items[id]; if (it) { it.pos.x = it.home.x; it.pos.y = it.home.y; it.pos.rot = 0; it.out = false; it.placed = false; } });
    B.undo = (...sids) => sids.forEach((sid) => { delete B.st[sid]; });
    B.lop = coLop(d);
    d.items.forEach((spec) => {
      if (!spec.at) spec.at = [0, 0]; /* dây nối (đợt 06) không khai at */
      const K0 = KIND2D[spec.kind] || { box: [8, 8], name: spec.kind }, K = kOf07(spec, kOf06(spec, (spec.kind === 'beaker' && spec.opts && spec.opts.vessel) || K0.rong ? { ...K0, vessel: true, rong: true, cap: (spec.opts && (spec.opts.cap || spec.opts.ml)) || K0.cap } : K0)), it = { /* E24: bình miệng rộng */ id: spec.id, kind: spec.kind, spec, K, B, touch: !!K.r && spec.pick !== false, visible: true, z: spec.at.length === 3 ? spec.at[2] : spec.at[1], elev: d.island === false ? 0 : spec.at.length === 3 ? spec.at[1] * 10 : 0, bub: [] };
      Object.assign(it, sizeOf(it));
      if (B.lop && spec.lop === 'sau') ['s', 'w', 'h', 'L', 'R'].forEach((k) => { it[k] *= 0.9; }); /* lớp sau thu 0,9 (luật 8.3.6) */
      /* kẹp gắp nằm ngang trên bàn lúc nghỉ (như 3D): chỗ chiếm theo chiều dài kẹp; dựng lên (it.up) lúc gắp, đầu gắp ở it.pos */
      if ((spec.kind === 'tongs' || spec.kind === 'rod') && it.img) { it.uh = it.h; it.uw = it.w; it.w = it.uh; it.L = it.R = it.uh / 2; it.h = Math.max(1, it.uw); }
      /* giá kẹp: trụ giá sắt đứng sau, lệch phải ống ~5 cm (ảnh stand: trụ ở cột 741); chỗ chiếm theo phía trụ, đế giá nằm khuất sau đèn cồn */
      if (spec.kind === 'clamp' && it.img === 'stand' && it.m) { it.L = 4; it.R = ((it.m.rodX ?? 741) - it.m.cx + 30) * it.s; } /* rodX: cột tâm trụ trên ảnh giá sắt (ảnh kho cũ 741; ảnh minh hoạ LAB-021 đo ở tools/flat_prep_021.py) */
      if (spec.kind === 'spatula' && B.lop) { it.cup = 6.5; it.L = it.R = 3.4; } /* thìa nghỉ trong cốc khô cao 6,5 cm (như 3D) */
      it.pos = { x: 0, y: -it.elev, rot: 0 }; it.home = { x: 0, y: -it.elev };
      if (spec.kind === 'dropper' && spec.opts && spec.opts.pip && pipG(it.img)) it.pip = { out: false, x: 0, y: 0, load: 0, hex: WATER }; // lọ có ống hút rời
      B.items[spec.id] = it;
      if (K.vessel) B.vessel[spec.id] = makeVessel(it);
    });
    Object.values(B.items).forEach((it) => {
      if (it.kind === 'gasrig') { const v = Object.values(B.vessel).find((x) => (it.spec.of && x.item.spec.of === it.spec.of) || Math.abs(x.item.spec.at[0] - it.spec.at[0]) < 0.05); if (v) { it.host = v.item; v.rig = it; it.dir = (it.spec.opts && it.spec.opts.dir) || 1; } }
      if (it.spec.in && B.items[it.spec.in]) it.host = B.items[it.spec.in];
    });
    ho.build(B); /* đợt 06: B.noi, B.doc, B.coat, B.ngoai, B.daNoi; mực buret, cột; giá kẹp buret */
    ho7.build(B); /* đợt 07: B.denBat, B.nuoc, B.ngung, B.ngonLua, B.khi, B.lap; vatNoi; chừa chỗ chuỗi lắp */
    hoNt.build(B); /* BM_05: B.tia, B.alpha, B.laVang, B.diemNt */
    (d.pipes || []).forEach(([a, b]) => { if (B.items[a] && B.items[b]) B.pipes.push({ a: B.items[a], b: B.items[b], on: !d.pipesOff }); });
    if (d.scene2d && d.scene2d.attach) d.scene2d.attach(B); // CẢNH TỰ VẼ (sa bàn · 27/11): xem drawBench
    if (d.scene2d && d.scene2d.grab) cv.style.touchAction = 'none'; // có núm kéo: ngón tay kéo trên cảnh không cuộn trang
    else cv.style.touchAction = 'pan-x pan-y'; /* bàn thường và sa bàn: hai ngón chụm là phóng cảnh (5.20), không phóng cả trang */
    benches[d.id] = B; list.push(B);
    layout(B); reset(B);
  }

  /* Bảng thể tích theo độ cao của lòng bình (E24): từ prof của ảnh (hàng [y, x0, x1] điểm ảnh), bán kính lòng = nửa bề ngang − thành; tới mực đầy lmax·h */
  function bangTheTich(it, fl) {
    const m = it.m; if (!m || !m.prof) return null;
    const s = it.s, hF = it.K.lmax * it.h, rows = m.prof.map(([y, x0, x1]) => [(m.bottom - y) * s, Math.max(0, (x1 - x0) / 2 - (m.wall || 0)) * s]).filter(([h]) => h > fl && h <= hF).sort((a, b) => a[0] - b[0]);
    const H = [fl], V = [0];
    rows.forEach(([h, r]) => { const dh = h - H[H.length - 1]; if (dh > 0) { V.push(V[V.length - 1] + Math.PI * r * r * dh); H.push(h); } });
    if (H[H.length - 1] < hF) { const r = rows.length ? rows[rows.length - 1][1] : 1; V.push(V[V.length - 1] + Math.PI * r * r * (hF - H[H.length - 1])); H.push(hF); }
    return V[V.length - 1] > 0 ? { H, V } : null;
  }
  function makeVessel(item) {
    const v = {
      item, fill: 0, klr: 1, alkali07: false, tintC: WATER, tintK: 0, alphaHint: 0.5, solids: [], solidK: 1, powder: false, dustK: 1, dustHex: null, top: null, mixK: 0, bubbles: 0, bub: [], rig: null,
      setFill(k) { v.fill = Number.isFinite(+k) ? Math.max(0, +k) : 0; },
      // mực theo thể tích thật x mL (luật H2: không phóng to thể tích): K.ml mL ở mức đầy hình (miệng ống), như mL(x) của 3D
      mL(x) { v.setFill(v.fillOf(x)); },
      fillOf: (x) => (item.K.rong ? x / item.K.cap : item.K.ml ? ((x / item.K.ml) * (item.h - v.floor())) / (item.K.lmax * item.h) : x / 15), /* E24: bình miệng rộng, fill = phần thể tích của sức chứa cap */
      cap: item.K.rong ? item.K.cap : item.K.ml || 15,
      tint(color, k, { opacity = 0.5 } = {}) { v.tintC = hex(color); v.tintK = clamp(k, 0, 1); v.alphaHint = opacity; v.lookA = null; },
      look(h, opacity = 0.5) { v.tintC = hex(h); v.tintK = 1; v.lookA = clamp(opacity, 0.35, 0.92); }, // màu theo kho hoá học (như look của 3D)
      solid(k) { v.solidK = k; },
      /* 05/12 (E15, đợt 03 CHEM10-17, CHEM12-35): lớp kim loại bám lên mẩu rắn trong ống (Cu đỏ phủ đinh Fe, Ag phủ dây Cu). k từ 0 (màu gốc) tới 1 (đúng màu lớp bám) */
      coat(k, h) { v.coatK = clamp(k || 0, 0, 1); if (h) v.coatHex = hex(h); },
      ppt(k, h) { v.pptK = clamp(k || 0, 0, 1); if (h) v.pptHex = hex(h); }, // lớp kết tủa lắng dưới đáy (k từ 0 tới 1)
      /* 05/12 (FINAL CD14, LF 5.23): ống HAI LỚP chất lỏng không trộn. layer(k, màu, opacity): lớp trên chiếm phần k của thể tích (0 = bỏ lớp), màu riêng; lớp dưới là màu tint/look.
         mix(k): 0 = hai lớp tách rõ, 1 = đang trộn đục (bộ máy tự đặt lúc lắc rồi cho tách lại). dust(k, màu): bột dưới đáy (k = 0 ẩn), màu theo chất (mặc định đen như cũ) */
      layer(k, h, opacity = 0.5) { if (item.kind === 'flask') { console.error('layer(): bình cầu chưa có hai lớp (LF 5.23); chỉ dùng cho ống nghiệm'); return; } v.top = k > 0.001 ? { k: clamp(k, 0, 0.95), col: hex(h), a: clamp(opacity, 0.2, 0.92) } : null; if (!v.top) v.mixK = 0; },
      mix(k) { v.mixK = clamp(k || 0, 0, 1); },
      dust(k, h) { v.dustK = clamp(k || 0, 0, 1); v.powder = v.dustK > 0.01; if (v.powder) v.coBotDay = true; if (h) v.dustHex = hex(h); },
      /* E30 + BM_04 (mục 9): bọt xà phòng / bọt khí nổi từ mặt thoáng chất lỏng lên; ca cột xốp phồng từ lớp bột đáy (E30 than hoá đường hoặc opts.tuDay) giữ dâng từ đáy */
      foam(k, h, opts) { v.foamK = clamp(k || 0, 0, 1); if (h) v.foamHex = hex(h); if (opts !== undefined) v.foamOpts = opts; },
      spatter(k) { v.splK = clamp(k || 0, 0, 1); },
      clear() { v.klr = 1; v.alkali07 = false; v.coBotDay = false; v.foamK = 0; v.foamOpts = null; v.splK = 0; v.tintC = WATER; v.tintK = 0; v.lookA = null; v.solids = []; v.solidK = 1; v.powder = false; v.dustK = 1; v.dustHex = null; v.top = null; v.mixK = 0; v.bubbles = 0; v.bub = []; v.pptK = 0; v.coatK = 0; v.gasK = 0; },
      /* E21 (05/12, đề 11-01): ống hàn kín (opts.kin) chứa khí: khí đầy lòng ống, màu hex, đậm theo k (0 không màu … 1 đậm nhất); không mặt thoáng */
      gas(h, k, { opacity } = {}) { v.gasHex = hex(h); v.gasK = clamp(k ?? 1, 0, 1); v.gasA = opacity != null ? clamp(opacity, 0.04, 0.92) : null; }, /* opacity: độ mờ đề tự tính; không có thì 0,06 + 0,6·k */
      floor: () => (item.m ? (item.m.floor || 0) * item.s : 0.5),
      level: () => v.hAt(v.fill), // độ cao mặt thoáng so với đáy ngoài (cm)
      /* độ cao (cm, từ đáy ngoài) ứng phần fill k. Bình miệng rộng (E24): k là phần THỂ TÍCH tới mực đầy lmax·h, đổi ra độ cao theo lòng bình đo trên prof của ảnh; bình khác: tuyến tính như cũ */
      hAt: (k) => { const kf = Number.isFinite(+k) ? +k : 0; if (!item.K.rong) return v.floor() + kf * item.K.lmax * item.h; const T = v.bang || (v.bang = bangTheTich(item, v.floor())); if (!T) return v.floor() + kf * item.K.lmax * item.h; const t = clamp(kf, 0, 1) * T.V[T.V.length - 1]; let i = 1; while (i < T.V.length - 1 && T.V[i] < t) i++; const a = T.V[i - 1], b = T.V[i]; return T.H[i - 1] + (T.H[i] - T.H[i - 1]) * (b > a ? (t - a) / (b - a) : 0); },
      mouth: () => ({ x: item.pos.x, y: item.pos.y - item.h }),
      surfaceY: () => item.pos.y - v.level(),
      halfIn: () => { const m = item.m; if (!m || !m.prof) return 1; const yC = m.bottom - (m.floor || 0) - (item.K.rong ? 0.25 * (m.bottom - (m.top || 0)) : 0), r = m.prof.filter((p) => p[0] <= yC).pop() || m.prof[m.prof.length - 1]; return Math.max(0.2, ((r[2] - r[1]) / 2 - (m.wall || 0)) * item.s); }, /* 05/12 (E24): ảnh không khai floor (bát sứ, cốc xốp) không còn lỗi; bình miệng rộng đo bề ngang ở 1/4 chiều cao (đáy cong) */
    };
    return v;
  }

  // ---------- Xếp theo vai trò (bàn khai bo_cuc) ----------
  const KHAY = { day: 0.45, cao: 1.7, le: 1.3, cach: 1.6 }; // cm: đáy lòng khay, cao thành khay, lề hai đầu khay, khe giữa hai khay
  function placeBoCuc(B, free, GAP) {
    const L = B.d.bo_cuc; B.khay = []; B.bang = [];
    if (!L || B.solo) return false;
    const X = xepBan2d(L[cachXep(L, B.opts.step)]), byId = (id) => free.find((it) => it.id === id), used = new Set();
    free.forEach((it) => { if (it.elev0 == null) it.elev0 = it.elev; it.elev = it.elev0; it.tray = false; });
    let cur = 0;
    X.khay.forEach((ids) => {
      const its = ids.map(byId).filter(Boolean); if (!its.length) return;
      const half = Math.max(...its.map((i) => Math.max(i.L, i.R))), pitch = 2 * half + 1.1, x0 = cur;
      its.forEach((it, k) => { it.home.x = x0 + KHAY.le + half + k * pitch; it.elev = KHAY.day; it.tray = true; used.add(it); });
      const x1 = x0 + 2 * KHAY.le + 2 * half + (its.length - 1) * pitch; B.khay.push({ x0, x1 }); cur = x1 + KHAY.cach;
    });
    const rack = free.find((it) => it.kind === 'rack');
    if (rack && rack.m && rack.m.holes) {
      cur += Math.max(0, GAP - KHAY.cach); rack.home.x = cur + rack.L; rack.elev = 0; used.add(rack);
      const tubes = [...X.ong.map(byId).filter(Boolean), ...free.filter((t) => t.kind === 'tube' && !X.ong.includes(t.id))], nH = rack.m.holes.length;
      // ống cách một lỗ khi đế còn chỗ: bảng tên dưới từng ống đủ rộng để đọc (2 ống: lỗ 1, 3 · 3 ống: lỗ 0, 2, 4); nhiều ống hơn thì lỗ liền nhau
      const step = tubes.length * 2 - 1 <= nH ? 2 : 1, s0 = Math.max(0, Math.floor((nH - ((tubes.length - 1) * step + 1)) / 2));
      tubes.forEach((t, k) => { t.rack = rack; t.hole = Math.min(nH - 1, s0 + k * step); used.add(t); });
      B.bang = X.bang.filter((p) => byId(p.id));
      cur = rack.home.x + rack.R + GAP;
    } else cur += GAP - KHAY.cach;
    // còn lại theo at[0]; cụm rửa (cốc thải, bình tia, chậu) luôn ở mép phải (luật mục 2.5)
    const wasteId = B.d.rinse && B.d.rinse.waste, wash = (it) => it.id === wasteId || it.kind === 'wash' || it.kind === 'sink';
    const rest = free.filter((it) => !used.has(it)).sort((a, b) => wash(a) - wash(b) || a.spec.at[0] - b.spec.at[0] || a.z - b.z);
    rest.forEach((it) => { it.home.x = cur + it.L; cur = it.home.x + it.R + GAP; });
    return true;
  }
  // Khay nông: ảnh tray_shallow kéo giãn phần giữa, giữ hai đầu bo (ảnh chưa có thì vẽ dải xám tạm, chờ LAB-014)
  function drawTrays(B) {
    (B.khay || []).forEach(({ x0, x1 }) => {
      const w = x1 - x0, h = KHAY.cao, im = IM.tray_shallow, m = META.tray_shallow;
      if (im && m) { const sw = m.w, sh = m.h, cap = sh * 0.9, k = h / sh, capW = Math.min(cap * k, w / 3);
        c.drawImage(im, 0, 0, cap, sh, x0, -h, capW, h); c.drawImage(im, cap, 0, sw - 2 * cap, sh, x0 + capW, -h, w - 2 * capW, h); c.drawImage(im, sw - cap, 0, cap, sh, x1 - capW, -h, capW, h); return; }
      c.save(); c.fillStyle = '#9da8b1'; c.strokeStyle = 'rgba(40,52,64,0.35)'; c.lineWidth = 0.08; c.beginPath(); c.roundRect(x0, -h, w, h, 0.5); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x0 + 0.4, -h + 0.12, w - 0.8, 0.16); c.restore();
    });
  }
  // Bảng tên dưới từng ống (mép trước đế), cỡ chữ theo màn hình để đọc được ở mọi khung
  function drawPlates(B, V, dpr) {
    if (!(B.bang || []).length) return;
    const rack = Object.values(B.items).find((it) => it.kind === 'rack' && it.visible); if (!rack) return;
    const fs = Math.round(11.5 * dpr), ph = Math.round(fs * 1.65), y = V.OY - Math.min(rack.h * 0.08, 1.2) * V.SC - ph / 2;
    c.save(); c.font = `600 ${fs}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    B.bang.forEach(({ id, chu }) => {
      const t = B.items[id]; if (!t || !t.visible) return;
      const x = V.OX + t.home.x * V.SC, w = c.measureText(chu).width + fs * 1.1;
      c.fillStyle = '#f4efe2'; c.strokeStyle = 'rgba(20,34,58,0.28)'; c.lineWidth = dpr; c.beginPath(); c.roundRect(x - w / 2, y - ph / 2, w, ph, ph * 0.3); c.fill(); c.stroke();
      c.fillStyle = '#2b2f36'; c.fillText(chu, x, y + dpr * 0.5);
    });
    c.restore();
  }

  // ---------- Xếp chỗ: at[0] là thứ tự trái → phải ----------
  // ---------- Xếp theo lớp sâu và tầng cao (bàn khai lop): xepLop cho toạ độ ngang, lớp → độ lùi, tầng → mặt đứng ----------
  const khoaAn = (B) => B.d.items.filter((sp) => sp.lop && sp.show && !sp.show(B)).map((sp) => sp.id).join('/'); /* các món đang cất theo bước: đổi thì bàn theo lớp phải xếp lại */
  function layoutLop(B) {
    const d = B.d, KM = META.reagent_shelf, its = Object.values(B.items);
    const rong = (sp) => { const it = B.items[sp.id]; return !it || it.host || it.kind === 'ke' ? 0 : it.L + it.R + (it.du07 || 0); }; /* du07: chỗ chuỗi lắp đợt 07 bên phải bình gốc */
    /* kệ dài vẽ theo cỡ khoang chai (ke.s ở dưới), không theo cỡ ảnh gốc: lề đầu kệ (tới mũi ke đỡ) tính đúng cỡ sẽ vẽ, không thì đầu kệ trống thừa ~5 cm, cảnh rộng ra (04/12 B6 khung 1440) */
    const caoChaiKe = (c) => (c.h || 0) + (c.K.label && (c.kind !== 'jar' || (c.spec.opts || {}).content != null) ? 1.4 : 0);
    const chaiH = its.filter((it) => trenKe(d, it.spec)).map(caoChaiKe), sDaiRaw = KM && IM.reagent_shelf && KM.seatY != null && Array.isArray(KM.railY) && KE_DAI && chaiH.length ? (Math.max(...chaiH) + 2.5) / (KM.seatY - KM.railY[1] - 4 * (KM.w / 1800)) : 0, sDai = Number.isFinite(sDaiRaw) && sDaiRaw > 0 ? sDaiRaw : 0;
    const cap = KM && KM.capL != null && KM.ppc ? (sDai ? (KM.capL - KM.left) * sDai : ((KM.capL - KM.left) / KM.ppc) * 0.9) : 3, cot = KM && KM.cpR && KM.ppc ? ((KM.cpR - KM.cpL) / KM.ppc) * 0.9 : 0;
    /* kệ gọn bên trái dải trạm (03/12 tối): khe giữa hai trạm 3 cm (không còn trụ kệ chen giữa hai trạm) */
    /* xi-lanh đo khí: vươn ra một phía bình (dir) cả thân + cán pít-tông lúc chưa có khí; khi khí đẩy pít-tông ra thì chỉ lướt phía trước kệ, chậu */
    const tran = (sp) => { const it = B.items[sp.id]; if (!it || it.kind !== 'gasrig' || !it.host) return null; const e = 2.6 + (SYR.zero + ROD + (SYR.handle[1] - SYR.handle[0]) - SYR.tip) * it.s; return it.dir < 0 ? [e, 0] : [0, e]; };
    const an = (sp) => !!sp.show && !sp.show(B); /* món đang cất theo bước không chiếm chỗ; reset() gọi lại layout khi món hiện hay ẩn */
    B.anKey = khoaAn(B);
    const L = xepLop(d, rong, { khe: 3, kheChai: 1.4, leKe: cap + 1.2, cot, tran, an, du07: (sp) => (B.items[sp.id] && B.items[sp.id].du07) || 0 }); B.boCuc = L;
    its.forEach((it) => {
      if (!it.spec.lop) return;
      it.home.x = L.x[it.id] ?? 0; it.tang = L.tang[it.id];
      it.elev = (it.spec.at.length === 3 ? it.spec.at[1] * 10 : 0) + (it.spec.lop === 'sau' ? DS : it.spec.lop === 'giua' ? DG : 0);
      /* giá kẹp đứng SAU đèn / bình nó giữ (như 3D: makeClamp đặt trụ + đế lùi 1,0 ra sau, mép trước đế không chạm đèn): chân giá cao hơn chân đèn 2 cm trên tranh
         và vẽ trước (z nhỏ), đèn vẽ đè lên đế (04/12, chủ "đèn cồn thì nằm trên cái đế giá kẹp") */
      if (it.kind === 'clamp') { it.elev += 2; it.z -= 1; }
    });
    const ke = L.ke && B.items[L.ke.id];
    if (ke && ke.m && ke.m.seatY != null && Array.isArray(ke.m.railY)) { // kệ GỌN bên trái dải trạm (03/12 tối, chủ duyệt "kệ gọn bên trái, trạm ở chỗ trống"): không trùm trạm nên mặt kệ cao chuẩn KE_CAO (thu 0,9 như lớp sau), không phải vượt đỉnh trạm
      const m = ke.m, chai = its.filter((it) => L.tang[it.id] === 'T3'), seat = KE_CAO * 0.9;
      ke.w = L.ke.w; ke.L = ke.R = ke.w / 2; ke.elev = DS; ke.seat = seat; ke.tru = L.ke.tru || 0; /* tâm trụ giữa so với tâm kệ (cm) */
      ke.gap = Math.max(0, ...chai.map(caoChaiKe)) + 2.5; /* cm từ mặt kệ tới mép dưới thanh trên (tính cả nút thuỷ tinh nhô trên cổ chai) */
      ke.h = seat + ke.gap + (m.railY[1] + 4 - m.top) * ke.s;
      if (L.ke.dai) { ke.s = ke.gap / (m.seatY - m.railY[1] - 4 * (m.w / 1800)); ke.seat = (m.bottom - m.seatY) * ke.s; ke.h = (m.bottom - m.top) * ke.s; ke.tru = 0; } ke.dai = !!L.ke.dai; /* cỡ kệ theo khoang chai (chai cao nhất + 2,5 cm tới mép dưới tấm trên), giữ đúng tỉ lệ ảnh */ /* kệ dài tự nhiên: cao, mặt kệ đúng tỉ lệ ảnh (không kéo giãn dọc), chỉ giãn ngang nhịp gỗ */
      chai.forEach((c) => { c.elev = DS + ke.seat; });
    }
    // ống nghiệm cắm trên giá cùng cột: vào lỗ giữa giá, đáy ống trên đế giá (như cách cũ)
    its.filter((t) => t.kind === 'tube' && t.spec.lop).forEach((t) => { const r = its.find((q) => q.kind === 'rack' && L.cot[q.id] && L.cot[q.id] === L.cot[t.id]); if (r && r.m && r.m.holes) { t.rack = r; t.hole = clamp(Math.round((t.spec.at[0] - r.spec.at[0]) / 0.32 + 2), 0, r.m.holes.length - 1); t.home.x = r.home.x + (r.m.holes[t.hole] - r.m.cx) * r.s; t.elev = r.elev + (r.m.bottom - r.m.baseTop) * r.s; } });
    B.lift = 0;
    /* E32 (05/12, đề 11-03): TỦ HÚT bàn theo lớp trùm dải trạm (xepLop trả L.tu = bề ngang tủ): lòng tủ (ảnh hood, HOOD.x0–x1) rộng đúng L.tu.w, sàn tủ ngang chân lớp giữa,
       lòng tủ cao vừa món cao nhất trong tủ + 6 cm; ảnh giãn ngang ≤ 1,9 lần, dọc ≤ 1,45 lần như tủ của bàn cũ. Đầu tủ (trên miệng, HOOD.y0) được ra ngoài khung (boundsOf) */
    const tu = L.tu && B.items[L.tu.id];
    if (tu && tu.m) {
      const m = tu.m, trong = its.filter((it) => it !== tu && it.spec.lop && it.spec.lop !== 'sau' && !it.host && it.home.x >= L.tu.x0 && it.home.x <= L.tu.x1), top = Math.max(DG + 12, ...trong.map((it) => it.elev + it.h));
      let sx = L.tu.w / ((HOOD.x1 - HOOD.x0) * m.w), sy = (top - DG + 6) / ((HOOD.floor - HOOD.y0) * (m.bottom - m.top));
      if (sx > sy * 1.9) sy = sx / 1.9; else if (sy > sx * 1.45) sx = sy / 1.45;
      Object.assign(tu, { s: sx, sy, w: m.w * sx, h: (m.bottom - m.top) * sy, L: (m.cx - m.left) * sx, R: (m.right - m.cx) * sx, lopTu: true });
      tu.home.x = L.x[tu.id]; tu.elev = DG - (1 - HOOD.floor) * tu.h;
    }
    /* E34 (05/12, chủ "Cho ra khỏi khung"): cụm rửa lùi sang phải B.ruaLui cm (drawBenchLop tính theo bề ngang khung còn dư), trạm và chip có chỗ, chậu không đứng sát cốc */
    if (B.ruaLui) its.forEach((it) => { if (it.spec.lop && it.spec.tram === 'rua') it.home.x += B.ruaLui; });
    its.forEach((it) => { it.home.y = -it.elev; });
    attach(B); ho.dat(B); ho7.dat(B, true); attach(B); hoNt.dat(B); /* đợt 06 + 07 + BM_05: sau khi gắn nhiệt kế, đặt lá vàng đồng tâm trong fluor_screen */
    its.forEach((it) => { if (!B.seq.busy()) { it.pos.x = it.home.x; it.pos.y = it.home.y; } });
    B.bounds = boundsOf(B);
  }
  /* E34 CỤM RỬA LÙI KHI KHUNG DƯ BỀ NGANG (05/12, chủ "Cho ra khỏi khung", LOGIC_FINAL 5.22): khung thấp (850 px) bàn bị giới hạn theo CHIỀU CAO (kệ), bề ngang còn dư;
     cụm rửa (tram 'rua', luôn ở mép phải) lùi sang phải vào phần dư, tối đa nửa bề ngang chậu, nên chậu không còn đứng sát trạm, chip cốc/ống có chỗ (11-03 bước 2, 11-01 bước 3).
     Khung bị giới hạn theo bề ngang (1440) thì không dư, không đổi. Làm tròn 0,5 cm, chỉ đổi lúc không có động tác (không giật) */
  function luiRua(B, R, FRONT, TOP) {
    const sink = Object.values(B.items).find((it) => it.kind === 'sink' && it.spec.tram === 'rua' && it.visible); if (!sink || B.seq.busy()) return;
    const bd = B.bounds, cur = B.ruaLui || 0, sw0 = bd.x1 - bd.x0 - cur, Sh = Math.max(10, R.h - FRONT - TOP) / (bd.top + EDGE);
    const muon = Math.round(2 * clamp(R.w / Sh - sw0 - 1, 0, 0.5 * (sink.L + sink.R))) / 2;
    if (Math.abs(muon - cur) < 0.5) return;
    B.ruaLui = muon; layoutLop(B);
  }
  // Món gắn kèm: xi-lanh nằm ngang phía trên bình, nhiệt kế đứng trong ống
  function attach(B) {
    Object.values(B.items).forEach((it) => {
      if (!it.host || it.kind === 'electrode') return; /* BM_06 (M08b): điện cực cắm trong bình do ho.dat đặt tách hai bên vách ngăn, không ghi đè chập tâm ở đây */
      if (it.kind === 'gasrig') { const h = it.host; it.axisY = -(h.elev + h.h + 8); it.tipX = h.home.x + it.dir * 2.6; it.reach = (ROD_MAX - SYR.tip) * it.s; it.home.x = it.tipX + it.dir * (it.reach / 2); it.home.y = it.axisY; }
      else if (it.kind === 'thermo' && it.host.kind === 'sideflask') { /* BM_04 (mục 21) + BM_06 (M05b): at[1] ≤ 0,5 nhúng đáy chất lỏng; at[1] > 0,5 đặt bầu ngang lỗ nhánh đo hơi chưng cất + nút kín miệng */
        const doHoi = it.spec.at && it.spec.at.length >= 3 && it.spec.at[1] > 0.5, yDay = doHoi ? 16.0 : 1.4;
        it.h = doHoi ? 19.5 : 25.5; if (it.m) { it.s = it.h / (it.m.bottom - (it.m.top || 0)); it.w = it.m.w * it.s; it.L = it.R = it.w / 2; }
        it.home.x = it.host.home.x; it.home.y = it.host.home.y - yDay; it.nutCo07 = it.host.h - yDay;
      }
      else if (it.kind === 'thermo' && it.host.kind === 'foamcup') { /* BM_06 (M05a): nhiệt kế cắm xuyên lỗ giữa nắp cốc xốp đục, dải đọc 0–70 °C nhô rõ trên mặt nắp */
        it.h = 20; if (it.m) { it.s = it.h / (it.m.bottom - (it.m.top || 0)); it.w = it.m.w * it.s; it.L = it.R = it.w / 2; }
        it.home.x = it.host.home.x; it.home.y = it.host.home.y - 1.2; it.yDoc = [it.host.h - 1.2 + 0.45, it.h - 0.9];
      }
      else { it.home.x = it.host.home.x + 0.3; it.home.y = it.host.home.y - 1; }
    });
  }
  function layout(B) {
    if (B.lop) return layoutLop(B);
    const d = B.d, M2 = d.mode2d || {}, GAP = M2.gap ?? 3, GAP_IN = 2;
    const back = Object.values(B.items).find((it) => it.K.backdrop && it.visible);
    const outside = (it) => back && it.kind === 'gasmeter'; // đồng hồ khí độc đo khí trong PHÒNG: đứng ngoài tủ hút
    const free = Object.values(B.items).filter((it) => it.visible && !it.host && !it.K.backdrop && !outside(it));
    const groups = [];
    free.slice().sort((a, b) => a.spec.at[0] - b.spec.at[0] || a.z - b.z).forEach((it) => { const g = groups.find((x) => Math.abs(x.x - it.spec.at[0]) < 0.05); if (g) g.list.push(it); else groups.push({ x: it.spec.at[0], list: [it] }); });
    // Ống nghiệm cắm trên giá: vào lỗ gần at[0] nhất (giá của bài mẫu có lỗ cách nhau 0,32 tính từ tâm giá)
    free.filter((it) => it.kind === 'tube').forEach((t) => { const rack = free.find((r) => r.kind === 'rack' && Math.abs(r.spec.at[0] - t.spec.at[0]) < 0.75 && t.spec.at.length === 3); if (rack) { t.rack = rack; t.hole = clamp(Math.round((t.spec.at[0] - rack.spec.at[0]) / 0.32 + 2), 0, 4); } });
    let cur = 0;
    if (!placeBoCuc(B, free, GAP)) groups.forEach((g) => {
      const list = g.list.filter((it) => !it.rack);
      if (!list.length) return;
      const base = list.slice().sort((a, b) => a.z - b.z || a.elev - b.elev)[0];
      const over = list.filter((it) => it === base || it.elev > 0 || Math.abs(it.z - base.z) < 0.3), side = list.filter((it) => !over.includes(it));
      const L = Math.max(...over.map((it) => it.L)), R = Math.max(...over.map((it) => it.R));
      const x = M2.x && M2.x[base.id] != null ? M2.x[base.id] : cur + L;
      over.forEach((it) => { it.home.x = x; });
      // phễu nhỏ giọt đứng trên bình cầu: cuống cắm sâu 5 cm vào cổ bình
      over.filter((it) => it.kind === 'dropfunnel').forEach((f) => { const fl = over.find((o) => o.kind === 'sideflask' || (o.K.vessel && o !== f)); if (fl) f.elev = fl.elev + fl.h - 5; });
      cur = x + R;
      side.forEach((it) => { cur += GAP_IN; it.home.x = M2.x && M2.x[it.id] != null ? M2.x[it.id] : cur + it.L; cur = it.home.x + it.R; });
      cur += GAP;
    });
    // ống trên giá: đúng lỗ, đáy ống đứng trên đế giá
    free.filter((t) => t.rack).forEach((t) => { const r = t.rack, m = r.m; t.home.x = r.home.x + ((m.holes[t.hole] - m.cx) * r.s); t.elev = r.elev + (m.bottom - m.baseTop) * r.s; });
    // Tủ hút: phủ mọi món còn lại, món đứng trên sàn tủ
    B.lift = 0;
    if (back) {
      let x0 = Infinity, x1 = -Infinity, top = 0;
      free.forEach((it) => { x0 = Math.min(x0, it.home.x - it.L); x1 = Math.max(x1, it.home.x + it.R); top = Math.max(top, it.elev + it.h); });
      const m = back.m; let sx = (x1 - x0 + 7) / ((HOOD.x1 - HOOD.x0) * m.w), sy = (top + 6) / ((HOOD.floor - HOOD.y0) * (m.bottom - m.top));
      if (sx > sy * 1.9) sy = sx / 1.9; else if (sy > sx * 1.45) sx = sy / 1.45; // ảnh tủ (khung hộp) được giãn ngang tối đa 1,9 lần, dọc 1,45 lần: lòng tủ vừa bộ dụng cụ
      Object.assign(back, { s: sx, sy, w: m.w * sx, h: (m.bottom - m.top) * sy, L: (m.cx - m.left) * sx, R: (m.right - m.cx) * sx });
      back.home.x = (x0 + x1) / 2; back.elev = 0; B.lift = (1 - HOOD.floor) * back.h;
      free.forEach((it) => { it.elev += B.lift; });
      cur = back.home.x + back.R + GAP;
      Object.values(B.items).filter((it) => it.spec.away && free.includes(it)).forEach((it) => { it.awayX = cur + it.L; cur = it.awayX + it.R + GAP; }); // chỗ đặt cốc khi nhấc ra khỏi tủ
      Object.values(B.items).filter((it) => outside(it) && it.visible).forEach((it) => { it.home.x = cur + it.L; cur = it.home.x + it.R + GAP; });
    }
    Object.values(B.items).forEach((it) => { it.home.y = -it.elev; });
    attach(B); ho.dat(B); ho7.dat(B, true); attach(B); hoNt.dat(B);
    Object.values(B.items).forEach((it) => { if (!B.seq.busy()) { it.pos.x = it.home.x; it.pos.y = it.home.y; } });
    B.bounds = boundsOf(B);
  }

  function boundsOf(B) {
    let x0 = Infinity, x1 = -Infinity, top = 0;
    Object.values(B.items).forEach((it) => {
      if (!it.visible || ho.boQuaKhung(it)) return;
      const [a, b] = it.kind === 'gasrig' ? [Math.min(it.tipX, it.tipX + it.dir * it.reach), Math.max(it.tipX, it.tipX + it.dir * it.reach)] : [it.home.x - it.L, it.home.x + Math.max(it.R, it.reR07 || 0)];
      const hTop = it.kind === 'gasrig' ? -it.axisY + 3 : it.lopTu ? it.elev + it.h * (1 - HOOD.y0) : it.elev + it.h;
      if (Number.isFinite(a) && Number.isFinite(b)) { x0 = Math.min(x0, a); x1 = Math.max(x1, b); }
      if (Number.isFinite(hTop)) top = Math.max(top, hTop); /* E32: tủ hút bàn theo lớp tính tới miệng tủ */
    });
    if (B.pipes.length) top += 3;
    if (!Number.isFinite(x0) || !Number.isFinite(x1) || x1 <= x0) return { x0: -20, x1: 20, top: Math.max(10, top + 4) };
    return { x0: x0 - 3, x1: x1 + 3, top: top + 4 };
  }

  // ---------- Trạng thái một bàn (như reset của 3D) ----------
  function reset(B) {
    const d = B.d;
    B.st = {}; B.level = { ...(d.ref || {}) }; B.run = null; B.loaded = false; B.rinsing = false; B.pulse = {}; B.fly = []; B.stream = null; B.sinkFlow = false; B.drops = []; B.flowK = 0; B.counter = null; B.streams = []; B.tap = null; B.focus = null; B.focusHold = 0; B.zoomK = 0; B.fcur = null; B.dipped = null;
    Object.keys(B.shown).forEach((k) => delete B.shown[k]); B.stirring = null; canhBao(null);
    Object.values(B.items).forEach((it) => {
      it.pos.x = it.home.x; it.pos.y = it.home.y; it.pos.rot = 0; it.done = false; it.pop = 0; it.out = false; it.placed = false;
      if (it.K.label) it.cap = true;
      if (it.kind === 'dish') { it.content = true; it.holder = 1; it.taken = 0; }
      if (it.kind === 'tongs' || it.kind === 'rod') { it.up = false; it.trong = null; }
      if (it.kind === 'cylinder') it.mL = 0;
      if (it.kind === 'balance') it.value = null;
      if (it.kind === 'spatula') it.powder = false;
      if (it.kind === 'lamp') it.lit = false;
      if (it.kind === 'gasrig') { it.vol = 0; it.open = 1; }
      if (it.kind === 'timer') it.time = 0;
      if (it.kind === 'thermo' || it.kind === 'hotplate') { it.temp = 25; it.tMax = 100; }
      it.on = false; it.fizz = 0; it.bub = []; it.k = 0; it.scene = null; it.haze = null; it.flip = false;
      if (it.pip) Object.assign(it.pip, { out: false, load: 0 });
    });
    Object.values(B.vessel).forEach((v) => { v.clear(); v.setFill(d.prefill ? 1 : 0); });
    B.pipes.forEach((p) => { p.on = !d.pipesOff; });
    ho.reset(B); /* đợt 06: dây về chưa nối (trừ opts.san), số đọc về 0, điện cực về chỗ */
    ho7.reset(B); /* đợt 07: đèn tắt, dây sạch, món lắp về chỗ nghỉ */
    hoNt.reset(B); /* BM_05: ngắt nguồn cao thế, đóng cửa trập α, trả nam châm & lá vàng, xoá vệt */
    B.done07 = false;
    B.data = {}; if (d.init) d.init(B);
    // món chỉ dùng ở bước khác thì cất đi (show(B) theo B.opts.step của bài); món khai of thì theo chế độ một bình
    let moved = false;
    B.frameKey = null;
    Object.values(B.items).forEach((it) => { const vis = (!it.spec.show || !!it.spec.show(B)) && (!it.spec.of || !B.solo || it.spec.of === B.solo); if (vis !== it.visible) { it.visible = vis; moved = true; } });
    if (moved || d.bo_cuc || (B.lop && khoaAn(B) !== B.anKey)) { layout(B); Object.values(B.items).forEach((it) => { it.pos.x = it.home.x; it.pos.y = it.home.y; }); }
  }

  // ---------- Việc (cùng luật với 3D) ----------
  const optsOf = (s) => s.options || [{ v: true, item: s.item }];
  const snap = (r, v) => +Math.min(r.max, Math.max(r.min, Math.round(v / r.step) * r.step)).toFixed(r.digits || 0);
  const wantOf = (B, s) => snap(s.range, B.want[s.var] ?? (B.d.ref || {})[s.var] ?? s.range.min);
  const pickOpt = (B, s, k) => (s.options ? s.options[k ?? 0] : s.range ? { v: k ?? wantOf(B, s) } : null);
  function can(B, s) {
    if (B.seq.busy() || (B.run && !s.free) || B.off.has(s.id)) return false; // free: việc làm được cả khi đang chạy (bật/tắt quạt, nhấc cốc)
    if ((s.needs || []).some((id) => !B.st[id]) || (s.until && B.st[s.until])) return false;
    for (const p of B.d.steps) { if (p === s) break; if (!p.optional && !B.off.has(p.id) && !B.st[p.id]) return false; }
    return !B.st[s.id] || !!s.repeat;
  }
  // Việc kế tiếp: việc bắt buộc đầu tiên chưa làm. Việc khai due(B) (28/11, luật chung) thì là việc kế tiếp khi due(B) đúng, kể cả việc không bắt buộc hay làm đi làm lại
  // (ví dụ bật quạt tủ hút TRƯỚC khi sinh khí, LUAT_THAO_TAC T9). Bài không khai due thì như cũ.
  const nextStep = (B) => (B.run ? null : B.d.steps.find((s) => !B.off.has(s.id) && (s.due ? !!s.due(B) : !s.optional && !B.st[s.id])) || null);
  /* BM_04 (mục 21): bàn không có việc role 'start' (vd bàn đốt dây CuO): lượt hoàn tất khi đã làm hết việc bắt buộc, không còn việc due và mọi đèn đã tắt */
  const xongKhongStart = (B) => !B.run && !(B.d.steps || []).some((s) => !B.off.has(s.id) && s.role === 'start') && (B.d.steps || []).some((s) => !B.off.has(s.id) && !s.optional && B.st[s.id]) && !nextStep(B) && !ho7.denBat(B);
  const daXongLuot = (B) => !!(B.run && B.run.done) || xongKhongStart(B);
  /* 05/12 (FINAL CH1): lựa chọn MỜ khi giá trị đã gán ở việc khác cùng group (gán nhãn: một nhãn một ống), hoặc giáo án khai o.off(B). Bộ máy chặn, bài không vá DOM */
  function optOff(B, s, o) { return !!((s.group && B.d.steps.some((t) => t !== s && t.group === s.group && B.st[t.id] && B.level[t.var] === o.v && !(B.st[s.id] && B.level[s.var] === o.v))) || (o.off && o.off(B))); }
  function act(B, s, opt, instant) {
    if (s.verb === 'assemble' && !B.seq.busy() && !B.run && !B.st[s.id]) { const m = ho7.chan(B, s, opt); if (m) { B.chan = m; if (!instant) say(m); return false; } } /* 7b đợt 07 G4.2: lắp sai thứ tự, lời nhắc nói món cần lắp trước */
    if (!can(B, s)) return false;
    if (opt && s.options && optOff(B, s, opt)) return false;
    const o = opt || optsOf(s)[0];
    if (s.guard) { const m = s.guard(B, o); if (m) { if (!instant) say(m); return false; } } // giáo án chặn việc kèm lời nhắc (o: lựa chọn đang làm, ví dụ lọ đặt lên kệ)
    if (s.verb === 'switch') { const it = B.items[s.item], m = chanMachHo(B, s, !!(it && it.on)); if (m) { B.chan = m; if (!instant) say(m); return false; } } /* G2.3: mạch hở không bật nguồn; xét SAU guard của giáo án, cùng thứ tự với 3D (TK2 06/12); B.chan = lời nhắc vừa chặn: lab.act không nói đè câu "Làm việc này trước" */
    { const m = ho7.chan(B, s, o); if (m) { B.chan = m; if (!instant) say(m); return false; } ho7.canh(B, s); } /* 7b đợt 07: gác lửa, G3.5, G4.3 (ho_07_chung.js); cảnh báo áp G4.5 */
    { const m = hoNt.chan(B, s); if (m) { B.chan = m; if (!instant) say(m); return false; } } /* BM_05: chặn di chuyển nam châm khi cao thế bật, chặn thay lá vàng khi cửa trập α mở */
    const seq = VERBS[s.verb](B, s, o);
    // thứ tự khi việc xong (như 3D): đánh dấu đã làm → ghi mức → apply → báo 'act' (k = số thứ tự lựa chọn hoặc con số tự chọn) → mở lần chạy
    const fin = () => { B.st[s.id] = true; if (s.var) B.level[s.var] = o.v; if (s.apply) s.apply(B, o); if (cb.act) cb.act(B.id, s.id, s.options ? s.options.indexOf(o) : s.range ? o.v : undefined); if (s.role === 'start') { B.run = { t: 0, done: false, row: null, marks: B.d.chem && B.d.chem.marks ? B.d.chem.marks(B).filter((m) => m.at != null) : [] }; if (!instant && B.lop) setFocus(B, cumPhanUng(B)); } else if (!B.done07 && xongKhongStart(B)) { B.done07 = true; if (cb.done) cb.done(B.id, B.d.chem && B.d.chem.row ? B.d.chem.row(B) : null); } emit(B); }; /* lần chạy bắt đầu (bàn theo lớp): cận cảnh cụm phản ứng tới khi chạy xong, như 3D */
    if (!seq.length) { fin(); return true; }
    B.seq.play(seq, fin); if (instant) { B.seq.flush(); B.focus = null; B.zoomK = 0; B.counter = null; } else emit(B);
    return true;
  }
  function cycle(B, s) { const i = s.options.findIndex((o) => o.v === B.level[s.var]); return !B.st[s.id] ? s.options[Math.max(i, 0)] : s.options[(i + 1) % s.options.length]; }
  // Chạm một món: làm việc đầu tiên đang làm được mà món này tham gia; không thì nói việc cần làm trước (cùng lời với 3D).
  function hand(B, itemId) {
    if (active !== B.id) { if (cb.pick) cb.pick(B.id); return; }
    const sp = B.items[itemId] && B.items[itemId].spec, info = sp && sp.role ? `${sp.tag || sp.id}: ${sp.role}` : '';
    const say = (t) => say0(info && t ? `${info}. ${t}` : t || info); // chạm món nào cũng hiện tên và vai trò của nó (DEFINE 3b), như 3D
    if (!hands) return say(handsMsg);
    if (B.seq.busy()) return say('Đang thao tác, chờ một chút.');
    if (B.d.rinse && (itemId === B.d.rinse.sink || itemId === B.d.rinse.wash || itemId === B.d.rinse.waste)) return void rinse(B); // chạm vòi, bình tia hoặc cốc thải: làm lại (như 3D, 03/12)
    if (B.d.touch) { const m = B.d.touch(B, itemId); if (m) return say(m); }
    if (B.run && !B.d.steps.some((s) => s.free && (s.item === itemId || (s.items || []).includes(itemId)) && can(B, s))) return say(B.run.done ? 'Thí nghiệm đã xong. Chạm vòi nước để rửa dụng cụ, rồi làm lại với điều kiện khác.' : 'Đang phản ứng: nhìn dụng cụ đo và số ở bảng bên phải.');
    const hits = [];
    B.d.steps.forEach((s) => {
      (s.options || []).forEach((o) => { if (o.item === itemId) hits.push([s, o]); });
      if (s.item === itemId || (s.items || []).includes(itemId)) hits.push([s, s.options ? cycle(B, s) : s.range ? { v: wantOf(B, s) } : null]);
    });
    const ok = hits.find(([s, o]) => can(B, s) && !(o && s.var && B.st[s.id] && B.level[s.var] === o.v));
    if (ok) { if (info) say0(info); return void act(B, ok[0], ok[1]); }
    const same = hits.find(([s]) => s.range && can(B, s));
    if (same) return say(`Đang có đúng ${String(same[1].v).replace('.', ',')} ${same[0].range.unit}. Muốn đổi thì kéo thanh hoặc nhập số khác ở bảng bên phải, rồi chạm lại.`);
    const it = B.items[itemId];
    if (!hits.length) return say(it.spec.say || 'Món này không cần chạm: nó tự làm việc khi thí nghiệm chạy.');
    const s = hits[0][0], n = nextStep(B);
    if (B.off.has(s.id)) return say(s.offSay || 'Món này chưa dùng ở bước này.');
    say(n && n !== s && !B.st[n.id] && B.d.steps.indexOf(n) < B.d.steps.indexOf(s) ? `Làm việc này trước: ${n.label}.` : `Việc "${s.label}" đã làm. Muốn đổi thì chạm vòi nước để rửa dụng cụ trước.`);
  }

  // ---------- ĐỘNG TÁC (bản 2D của VERBS trong kit/labset.js) ----------
  const inPlay = (B, key) => !B.solo || key === B.solo;
  const bot = (s) => { const h0 = s.powderHex || (/^#/.test(s.powder || '') ? s.powder : null); return h0 ? hex(h0) : null; }; /* màu bột của việc scoop: powderHex, hoặc powder ghi mã màu (05/12) */
  const vesselsOf = (B, keys) => keys.filter((k) => inPlay(B, k)).map((k) => B.vessel[k]);
  const rigsOf = (B, ids) => (ids || []).filter((id) => B.items[id] && inPlay(B, B.items[id].spec.of)).map((id) => B.items[id]);
  const hop = (it, p, q, up = 3) => (k) => { it.pos.x = lerp(p.x, q.x, k); it.pos.y = lerp(p.y, q.y, k) - Math.sin(Math.PI * k) * up; };
  const at = (it) => ({ x: it.pos.x, y: it.pos.y });
  // Rót: nhấc món nguồn tới cạnh miệng bình đích, nghiêng (chân luôn ở trên miệng bình) cho tới khi miệng món nguồn nằm trên miệng bình, rót, dựng lại, về chỗ.
  // Thân món nguồn ngả về phía KHÔNG có xi-lanh của bình đích; bình không có xi-lanh thì ngả về phía món nguồn đứng.
  function pourSeq(B, src, targets, [f0, f1], { thin = false, drain = false } = {}) {
    const seq = [], H = src.h, TH = 1.85, home = { ...src.home };
    let prev = home;
    targets.forEach((v, n) => {
      const mo = v.mouth(), side = v.rig ? -v.rig.dir : (home.x < mo.x ? -1 : 1), th = -side * TH, A = { x: mo.x - side * 0.25, y: mo.y - 1.4 };
      const P0 = { x: A.x + side * (v.item ? v.item.w * 0.5 + src.w * 0.5 + 0.5 : 4), y: mo.y - 2 }, P1 = { x: A.x - H * Math.sin(th), y: A.y + H * Math.cos(th) };
      const pose = (k) => ({ x: lerp(P0.x, P1.x, k), y: lerp(P0.y, P1.y, k) }), from = prev, hover = pose(0);
      let v0 = 0, share = 0, sv = B.vessel[src.id], sf0 = 0; v.klr = ho7.klrCuaLo(src);
      const sCol = () => (sv && sv.fill > 0.005 ? (sv.lookA != null ? sv.tintC : mix(WATER, sv.tintC, sv.tintK)) : STREAM);
      seq.push(
        { dur: 0.5, start() { src.cap = false; if (src.kind === 'sepfunnel') src.nut07 = false; }, fn: hop(src, from, hover, 2.5) },
        { dur: 0.35, fn: (k) => { const p = pose(k); src.pos.x = p.x; src.pos.y = p.y; src.pos.rot = th * k; } },
        { dur: thin ? 0.6 : 0.9, ease: lin, start() { B.stream = { x: A.x, y: A.y, to: v, w: thin ? 0.12 : 0.32, color: sCol() }; if (drain) { v0 = src.mL || 0; share = v0 / (targets.length - n); } else if (sv) sf0 = sv.fill; },
          fn: (k) => { if (!thin) v.setFill(f0 + (f1 - f0) * k); if (drain) src.mL = v0 - share * k; else if (sv && targets.length === 1) sv.setFill(sf0 * (1 - k)); } },
        { dur: 0.3, start() { B.stream = null; }, fn: (k) => { const p = pose(1 - k); src.pos.x = p.x; src.pos.y = p.y; src.pos.rot = th * (1 - k); } });
      prev = hover;
    });
    const last = prev;
    seq.push({ dur: 0.5, fn: hop(src, last, home, 2.5) }, { dur: 0.02, fn: () => { src.pos.rot = 0; src.cap = true; if (src.kind === 'sepfunnel') src.nut07 = true; } });
    return seq;
  }
  function cylTarget(cyl, from, to) {
    return { rig: null, item: cyl, mouth: () => ({ x: cyl.pos.x, y: cyl.pos.y - cyl.h }), setFill: (k) => { cyl.mL = from + (to - from) * k; }, surfaceY: () => cyl.pos.y - cylLevel(cyl) };
  }
  function pieces(B, S, form) {
    const size = typeof S.size === 'function' ? S.size(B) : S.size ?? 1, col = S.color != null ? hex(S.color) : S.chem && FLAT_SOLID[S.chem] ? FLAT_SOLID[S.chem][0] : STONE, kind = S.chem && FLAT_SOLID[S.chem] ? FLAT_SOLID[S.chem][1] : 'pebble';
    if (B.d.mode2d?.sample && form === 'vun') return Array.from({ length: 8 }, (_, i) => ({
      kind, col, r: .475 * size, dx: (i - 3.5) * .42 * size, seed: i + 1,
    }));
    if (!S.chem && (form || S.form) === 'vun') return Array.from({ length: 9 }, (_, i) => ({ kind: 'pebble', col, r: 0.34 * size * (0.8 + 0.35 * ((i * 37) % 7) / 7), dx: (i - 4) * 0.42 * size, seed: i + 2 }));
    return [{ kind, col, r: (S.chem ? 0.55 : 0.95) * size, dx: 0, seed: 1 }];
  }

  // ---------- LUẬT THAO TÁC 26/11: ống hút, bộ đếm, cận cảnh, làm lại đúng thứ tự (cùng nghĩa với pipSeq, rinseT8, setFocus của kit/labset.js) ----------
  // CẬN CẢNH (H1, H2, H8): bàn khai closeup thì lúc đang thao tác khung tự phóng tới cụm đang dùng: các món ids (theo chỗ đang đứng) và các điểm pts (toạ độ cảnh,
  // hoặc hàm trả điểm); xong thao tác và lần chạy ngắn sau nó thì lùi về khung cả bàn (update). Cả màn hẹp: khung luôn vừa cụm, không thu cả bàn.
  /* ống đang ngâm (verb dip) về giá: gọi lúc phản ứng xong */
  function dipVe(B, ngay) { const its = (B.dipped || []).map((id) => B.items[id]).filter(Boolean); B.dipped = null; if (!its.length) return; if (ngay || B.seq.busy()) { its.forEach((it) => { it.pos.x = it.home.x; it.pos.y = it.home.y; }); return; } B.seq.play(its.map((it) => ({ dur: 0.6, fn: hop(it, at(it), { ...it.home }, 9) })), () => emit(B)); }
  function setFocus(B, ids, pts = [], rect = null) { if (!B.d.closeup) return; const fIds = ids.filter((id) => B.items[id]); if (rect || !fIds.length || (B.focus && (B.focus.rect || !B.focus.ids.length))) B.fcur = null; B.focus = { ids: fIds, pts, rect }; B.focusHold = B.d.closeupHold || 0.8; }
  /* 03/12, cùng nghĩa với kit/labset.js: cụm phản ứng (cận cảnh lúc phản ứng chạy), lọ trên kệ mang xuống bàn (T1, T5), chuỗi dựng muộn */
  const cumPhanUng = (B) => Object.values(B.items).filter((it) => it.visible && (B.vessel[it.id] || ['gasrig', 'timer', 'xpaper', 'clamp'].includes(it.kind))).map((it) => it.id);
  function xuongBan(B, it) {
    const REST = { ...it.home }, OUT = { x: REST.x, y: REST.y - 1.2 }, DOWN = { x: REST.x, y: -(DS + DG) / 2 }; /* mặt bàn ngay trước chân kệ */
    return { down: [{ dur: 0.45, fn: hop(it, REST, OUT, 0) }, { dur: 0.5, fn: hop(it, OUT, DOWN, 1) }], up: [{ dur: 0.5, fn: hop(it, DOWN, OUT, 1) }, { dur: 0.45, fn: hop(it, OUT, REST, 0) }] };
  }
  const muon = (seq, f) => ({ dur: 0.01, start() { seq.splice(seq.indexOf(this) + 1, 0, ...f()); } });
  const pipSeat = (src) => { const G = pipG(src.img); return { x: src.pos.x, y: src.pos.y - (src.m.bottom - G.tip) * src.s }; }; /* theo chỗ lọ ĐANG đứng (03/12: lọ trên kệ được mang xuống bàn trước khi nhỏ); lọ nghỉ thì pos = home như cũ */
  const pipTop = (src) => (pipG(src.img).tip) * src.s; // từ đầu ống hút tới đỉnh bóp (cm)
  // Ống hút của lọ (opts.pip): lọ ĐỨNG YÊN; rút ống hút thẳng lên khỏi lọ, đi ngang ở độ cao ngay trên miệng các ống (không chạm ống nào trên giá), hạ tới ngay trên
  // miệng ống into[0] (thẳng đứng, đầu ống hút cách miệng 0,7 cm), rồi: việc nhỏ giọt: từng giọt rơi (dropTimes), bộ đếm "Tên lọ · 7/20 giọt", mực dâng theo từng
  // giọt (dropMl mL mỗi giọt, mặc định 0,05); việc khai ml: hút rồi bóp từng lần drawMl mL (mặc định 1), bộ đếm "1 mL", "2 mL"; xong trả ống hút về ĐÚNG lọ.
  // Mỗi khi lượng trong ống đổi gọi during(B, o, k) của việc (k từ 0 tới 1) để giáo án đổi màu dần theo kho hoá học.
  function pipSeq(B, s, o) {
    if (typeof s.ml === 'function') s = { ...s, ml: s.ml(B) }; /* E23 (05/12, đề 11-47): s.ml là hàm (B) → số mL tính theo bàn lúc làm */
    const itemId = (o && o.item) || s.item, src = B.items[itemId], P = src.pip, v = B.vessel[s.into[0]], col = s.drop ? hex(s.drop) : WATER, label = src.spec.tag || '', tube = v.item; v.klr = ho7.klrCuaLo(src);
    const seat = pipSeat(src), m = v.mouth(), over = { x: m.x, y: m.y - 0.7 }, neck = src.pos.y - src.h - 0.4, up = { x: seat.x, y: Math.min(over.y, neck) }, across = { x: over.x, y: up.y };
    const to = (a, b, hop = 0) => (k) => { P.x = lerp(a.x, b.x, k); P.y = lerp(a.y, b.y, k) - Math.sin(Math.PI * k) * hop; };
    const out = (on) => { P.out = on; if (on) { P.x = seat.x; P.y = seat.y; } };
    const lifted = { x: seat.x, y: neck }, top = pipTop(src);
    const wide = () => setFocus(B, [itemId, s.into[0]], [{ x: seat.x, y: neck - top }]); // nấc rộng: lọ đứng yên và ống hút được rút ra
    const tight = () => setFocus(B, [s.into[0]], [{ x: over.x, y: over.y - 2 }]); // nấc sát: ống nghiệm và đầu ống hút, giọt rơi và màu đổi thấy rõ
    const flash = (txt) => { B.counter = txt ? { id: tube.id, text: txt, side: src.home.x > tube.home.x ? -1 : 1 } : null; }; // bộ đếm ở phía không có lọ: ống hút về lọ không đi qua bộ đếm
    wide();
    if (s.ml) {
      const per = s.drawMl || 1, draws = Math.max(1, Math.round(s.ml / per)), seq = [];
      setFocus(B, [itemId, s.into[0]], [{ x: over.x, y: over.y - 2.5 }]); // lọ, ống và đoạn cuối ống hút trên miệng ống: dòng dung dịch thấy rõ
      let f0 = 0;
      for (let d = 0; d < draws; d++) seq.push(
        { dur: 0.2, start() { out(true); P.load = 0.6; P.hex = col; if (!d) flash(`${label} · 0 mL`); } }, // bóp rồi thả bóp khi đầu ống hút trong dung dịch: dung dịch vào ống hút
        { dur: 0.3, fn: to(seat, lifted) },
        { dur: 0.45, fn: (k) => (k < 0.5 ? to(lifted, up)(k * 2) : to(up, across)((k - 0.5) * 2)) },
        { dur: 0.15, fn: to(across, over) },
        { dur: 0.5, ease: lin, start() { f0 = v.fill; },
          fn: (k) => { v.setFill(f0 + v.fillOf(per) * k); P.load = 0.6 * (1 - k); B.streams = [{ x0: over.x, y0: over.y, x1: over.x, y1: () => v.surfaceY(), col, w: 0.12 }]; flash(`${label} · ${fmtMl((d + k) * per)} mL`); if (s.during) s.during(B, o, (d + k) / draws); } },
        { dur: 0.3, start() { B.streams = []; flash(`${label} · ${fmtMl((d + 1) * per)} mL`); }, fn: (k) => (k < 0.3 ? to(over, across)(k / 0.3) : to(across, lifted)((k - 0.3) / 0.7)) },
        { dur: 0.25, fn: to(lifted, seat) },
        { dur: 0.02, fn: () => { P.out = false; P.load = 0; } });
      seq.push({ dur: 0.4, fn: (k) => { if (k >= 1) flash(null); } });
      return seq;
    }
    const n = Math.max(1, Math.round(s.range ? o.v : s.count ? s.count(B) : s.n || 3)), T = dropTimes(n), FALL = 0.22, Td = T[n - 1] + FALL + 0.12, per = s.dropMl ?? 0.05;
    let f0 = 0, landed = -1;
    return [
      { dur: 0.45, start() { out(true); P.load = 1; P.hex = col; }, fn: to(seat, lifted) },
      { dur: 0.55, start() { tight(); }, fn: (k) => (k < 0.4 ? to(lifted, up)(k / 0.4) : k < 0.85 ? to(up, across)((k - 0.4) / 0.45) : to(across, over)((k - 0.85) / 0.15)) },
      { dur: Td, ease: lin, start() { f0 = v.fill; landed = -1; flash(`${label} · 0/${n} giọt`); },
        fn: (k) => {
          const t = k * Td, yb = v.surfaceY(); let L = 0; B.drops = [];
          for (let i = 0; i < n; i++) { const q = (t - T[i]) / FALL; if (q >= 1) { L++; continue; } if (q < 0) continue; B.drops.push({ x: over.x, y: lerp(over.y + 0.1, yb, q * q), col }); }
          if (L !== landed) { landed = L; v.setFill(f0 + v.fillOf(per) * L); P.load = 1 - 0.75 * (L / n); flash(`${label} · ${L}/${n} giọt`); if (s.during) s.during(B, o, L / n); }
        } },
      { dur: 0.5, start() { B.drops = []; wide(); }, fn: (k) => (k < 0.15 ? to(over, across)(k / 0.15) : k < 0.6 ? to(across, up)((k - 0.15) / 0.45) : to(up, lifted)((k - 0.6) / 0.4)) },
      { dur: 0.35, fn: to(lifted, seat) },
      { dur: 0.02, fn: () => { P.out = false; P.load = 0; } },
      { dur: 0.6, fn: (k) => { if (k >= 1) flash(null); } }, // bộ đếm đứng thêm một chút cho kịp đọc
    ];
  }
  // LÀM LẠI theo T8 (bàn khai rinse.waste = id cốc thải): (1) nhấc các ống có dung dịch khỏi giá, đổ vào CỐC THẢI (dòng đúng màu, mực cốc thải dâng, màu hoà theo
  // thể tích; cốc thải giữ qua các lần làm lại, sức chứa rinse.wasteMl mặc định 50 mL); (2) mang ra vòi, mở nước, hứng nước máy rồi đổ đi hai lần (thấy dòng nước chảy);
  // (3) tráng nước cất bằng bình tia, đổ đi; (4) đặt lại lên giá. Không đổ hoá chất xuống chậu rửa.
  /* 03/12 (lỗi 1a), cùng nghĩa với kit/labset.js: bàn theo lớp mang TỪNG BÌNH một qua đủ chuỗi T8, kể cả ống ở giá kẹp; mở nút ống dẫn (rinse.rigs) trước khi nhấc */
  function rinseT8(B, done) {
    const R = B.d.rinse;
    const mv = Object.values(B.vessel).filter((v) => inPlay(B, v.item.id) && v.item.visible && (B.lop || !v.item.spec.fixed) && v.fill > 0.004 && !(v.item.spec.opts || {}).kin); /* E21: ống hàn kín không đổ, không rửa */
    if (!mv.length) { done(); return true; }
    B.rinsing = true; B.pulse = {};
    const rigs = rigsOf(B, R.rigs).filter((r) => r.open < 0.5), seq = [];
    /* BM_04 (mục 21): nếu bình sắp rửa còn mẩu kim loại kiềm rắn dư (Na chưa tan hết), dùng kẹp khô gắp trả ra đĩa trước khi đổ dung dịch vào cốc thải */
    const naDu = mv.filter((v) => v.alkali07 && v.solids.length && v.solidK > 0.01), T = naDu.length && Object.values(B.items).find((it) => it.kind === 'tongs' && it.visible), D = T && Object.values(B.items).find((it) => it.kind === 'dish' && it.visible);
    if (T && D) {
      const rest = { ...T.home }, dTop = { x: D.home.x, y: D.home.y - 3.6 }, dPut = { x: D.home.x, y: D.home.y - 1.8 };
      seq.push({ dur: 0.01, start() { setFocus(B, [T.id, D.id, ...naDu.map((v) => v.item.id)]); T.up = true; } });
      naDu.forEach((v) => {
        const m = v.mouth(), over = { x: m.x, y: m.y - 3 }, inn = { x: m.x, y: v.item.pos.y - v.floor() - 0.5 };
        seq.push({ dur: 0.5, start() { this.a = at(T); }, fn(k) { hop(T, this.a, over, 2)(k); } },
          { dur: 0.35, fn: hop(T, over, inn, 0) },
          { dur: 0.15, start() { v.solids = []; v.alkali07 = false; } },
          { dur: 0.35, fn: hop(T, inn, over, 0) },
          { dur: 0.55, fn: hop(T, over, dTop, 2.5) },
          { dur: 0.25, fn: hop(T, dTop, dPut, 0) },
          { dur: 0.15, start() { D.content = true; if (D.taken > 0) D.taken--; } },
          { dur: 0.25, fn: hop(T, dPut, dTop, 0) });
      });
      seq.push({ dur: 0.5, start() { this.a = at(T); }, fn(k) { hop(T, this.a, rest, 2)(k); } }, { dur: 0.02, start() { T.up = false; T.pos.x = rest.x; T.pos.y = rest.y; } });
    }
    if (rigs.length) seq.push({ dur: 0.5, fn: (k) => rigs.forEach((r) => { r.open = k; }) });
    (B.lop ? mv.map((v) => [v]) : [mv]).forEach((g) => seq.push(...rinseT8Seq(B, g)));
    B.seq.play(seq, done); emit(B);
    return true;
  }
  function rinseT8Seq(B, mv) {
    const R = B.d.rinse, sink = B.items[R.sink], waste = B.items[R.waste], wash = R.wash && B.items[R.wash];
    const N = mv.length, H = mv[0].item.h, wst = B.waste || (B.waste = { mL: 0, hex: WATER }), cap = R.wasteMl || 50;
    const P = mv.map((v, i) => ({ v, it: v.item, f0: v.fill, hex: v.lookA != null ? v.tintC : mix(WATER, v.tintC, v.tintK), off: i - (N - 1) / 2, m: v.mouth(), a: 0 }));
    // Đặt ống theo MIỆNG ống: miệng ở điểm m, ống nghiêng góc a (chiều kim đồng hồ, gốc xoay ở đáy ống)
    const pose = (p, m, a) => { p.it.pos.rot = a; p.it.pos.x = m.x - p.it.h * Math.sin(a); p.it.pos.y = m.y + p.it.h * Math.cos(a); };
    const bot = (m, a) => ({ x: m.x - H * Math.sin(a), y: m.y + H * Math.cos(a) });
    const go = (to, a1, hop = 0) => { let from = null; return { start() { from = P.map((p) => [{ ...p.m }, p.a]); }, fn: (k) => P.forEach((p, i) => { const t = to(p), [m0, a0] = from[i], m = { x: lerp(m0.x, t.x, k), y: lerp(m0.y, t.y, k) - Math.sin(Math.PI * k) * hop }, a = lerp(a0, typeof a1 === 'function' ? a1(p) : a1, k); pose(p, m, a); if (k >= 1) { p.m = m; p.a = a; } }) }; };
    const sgn = P[0].it.home.x < waste.home.x ? 1 : -1, rim = waste.home.y - waste.h, wl = (x) => Math.min(0.8, (0.8 * x) / cap);
    const wSurf = () => waste.home.y - (waste.m.floor || 0) * waste.s - wl(wst.mL) * (waste.h - (waste.m.floor || 0) * waste.s) - 0.05;
    const wm = (p) => ({ x: waste.home.x - sgn * waste.w * 0.12 + p.off * 0.7, y: rim - 0.4 + p.off * 0.35 }), wT = (p) => ({ x: wm(p).x, y: rim - 3 + p.off * 0.35 });
    const lift = (p) => ({ x: p.it.home.x, y: p.it.home.y - p.it.h - 9.5 });
    const sm = sink.m, sp = { x: sink.home.x + (sm.w * SPOUT[0] - sm.cx) * sink.s, y: sink.home.y - (sm.bottom - sm.h * SPOUT[1]) * sink.s }, basin = sink.home.y - sink.h * 0.12;
    const AT = -1.0, AD = -2.1, AH = -0.9; // dưới vòi: miệng ngả sang trái (thân ống nằm trong lòng chậu); đổ đi: miệng chúc xuống; cầm tráng nước cất
    const tm = (p) => ({ x: sp.x + 0.35 + p.off * 1.2, y: sp.y + 0.8 + p.off * 0.5 }), td = (p) => ({ x: tm(p).x - 0.3, y: tm(p).y + 0.6 });
    const hm = (p) => ({ x: sink.home.x - sink.w * 0.05 + p.off * 2.2, y: sp.y + 1.4 + p.off * 0.5 }), pre = (p) => ({ x: tm(p).x + 6, y: tm(p).y - 9.5 }); // tới vòi từ phía phải (không xuyên cần vòi)
    const stage = (ids, pts) => ({ dur: 0.01, start() { setFocus(B, ids, pts); } });
    const also = (g, f) => ({ fn: g.fn, start() { f(); g.start(); } }); // thêm việc lúc bắt đầu một chặng go()
    const tubeIds = P.map((p) => p.it.id);
    const seq = [
      stage([R.waste, ...tubeIds], P.flatMap((p) => [lift(p), { x: wm(p).x, y: lift(p).y }])),
      { dur: 0.45, ...go(lift, 0) },                                                      // nhấc ống thẳng lên khỏi giá
      { dur: 0.55, ...go((p) => ({ x: wm(p).x - sgn, y: lift(p).y }), 0) },               // mang tới trên cốc thải (thẳng đứng, cao hơn các lọ)
      stage([R.waste], P.flatMap((p) => [wm(p), bot(wT(p), sgn * 2.0), bot(wm(p), sgn * 2.0)])), // cận cảnh cốc thải: thấy dòng đổ và mực cốc dâng
      { dur: 0.45, ...go(wT, sgn * 2.0) },                                                // vừa hạ vừa nghiêng: miệng ống tới trên miệng cốc
      { dur: 0.2, ...go(wm, sgn * 2.0) },                                                 // miệng ống vào trong miệng cốc, đổ
      { dur: 0.8, ease: lin, start() { // (1) dung dịch vào cốc thải: mực dâng, màu hoà theo lượng
        const vol = (p) => p.f0 / p.v.fillOf(1), add = P.reduce((a, p) => a + vol(p), 0), tot = wst.mL + add;
        let h0 = wst.hex; P.forEach((p) => { const w = vol(p) / Math.max(1e-6, wst.mL + vol(p)); h0 = mix(h0, p.hex, wst.mL > 0 ? w : 1); }); this.m0 = wst.mL; this.m1 = tot; wst.hex = h0; },
        fn(k) { wst.mL = this.m0 + (this.m1 - this.m0) * k; P.forEach((p) => p.v.setFill(p.f0 * (1 - k))); B.streams = P.map((p) => ({ x0: p.m.x, y0: p.m.y + 0.1, x1: p.m.x + sgn * 0.15, y1: wSurf, col: p.hex, w: 0.22 * (1 - 0.6 * k) })); } },
      { dur: 0.01, start() { B.streams = []; P.forEach((p) => p.v.clear()); } },        // ống đã cạn: hết màu, hết dòng
      { dur: 0.2, ...go(wT, sgn * 2.0) },
      { dur: 0.45, ...go((p) => ({ x: wm(p).x, y: lift(p).y }), 0) },                    // dựng ống, nhấc cao
      stage([R.sink], P.flatMap((p) => [tm(p), bot(tm(p), AT), bot(td(p), AD), { x: sp.x, y: sp.y - 2 }])),
      { dur: 0.7, ...go(pre, AT, 0.6) },                                                  // (2) mang ra vòi nước, tới từ phía phải
      { dur: 0.4, ...go(tm, AT) },                                                        // miệng ống tới ngay dưới miệng vòi, thân ống nằm trong lòng chậu
      { dur: 0.25, start() { B.tap = { to: () => P[0].m.y - 0.2 }; } },
    ];
    for (let r = 0; r < 2; r++) seq.push(
      { dur: 0.45, ease: lin, start() { P.forEach((p) => { p.v.clear(); p.v.look(STREAM, 0.4); }); B.tap = { to: () => P[0].m.y - 0.2 }; }, fn: (k) => P.forEach((p) => p.v.setFill(0.3 * k)) }, // hứng nước máy
      { dur: 0.35, ...also(go(td, AD), () => { B.tap = { to: () => basin }; }) },                // đổ nước đi (xuống chậu)
      { dur: 0.3, start() { B.streams = P.map((p) => ({ x0: () => p.m.x, y0: () => p.m.y + 0.1, x1: () => p.m.x - 0.2, y1: basin, col: STREAM, w: 0.2 })); }, fn: (k) => P.forEach((p) => p.v.setFill(0.3 * (1 - k))) },
      { dur: 0.3, ...also(go(tm, AT), () => { B.streams = []; B.tap = { to: () => P[0].m.y - 0.2 }; }) });
    seq.push({ dur: 0.2, start() { B.tap = null; } });
    if (wash) { // (3) tráng nước cất: bình tia (quay vòi sang phải) tới từng ống, tia nước cất vào lòng ống
      const W0 = wash.m, ws = wash.s, tipOff = { x: (W0.cx - W0.tip[0]) * ws, y: -(W0.bottom - W0.tip[1]) * ws }; // vòi bình tia khi lật ngang
      let from = null;
      seq.push(stage([R.sink, R.wash], P.flatMap((p) => [hm(p), bot(hm(p), AH), bot(hm(p), AD)]).concat(P.map((p) => ({ x: hm(p).x - 1.2 - tipOff.x, y: hm(p).y - 1.8 - tipOff.y })))),
        { dur: 0.5, ...go(hm, AH) });
      P.forEach((p) => {
        let a = null, at = null;
        seq.push(
          { dur: 0.45, start() { wash.flip = true; a = from || { ...wash.home }; at = { x: hm(p).x - 1.2 - tipOff.x, y: hm(p).y - 1.8 - tipOff.y }; from = at; }, fn: (k) => { hop(wash, a, at, 2)(k); } },
          { dur: 0.5, ease: lin, start() { p.v.clear(); p.v.look(STREAM, 0.4); const t = { x: at.x + tipOff.x, y: at.y + tipOff.y }; B.streams = [{ x0: t.x, y0: t.y, x1: p.m.x, y1: p.m.y + 0.2, col: '#6fa6d8', w: 0.16, arc: 0.6 }]; }, fn: (k) => p.v.setFill(0.12 * k) },
          { dur: 0.02, fn: () => { B.streams = []; } });
      });
      seq.push({ dur: 0.45, start() { this.a = { x: wash.pos.x, y: wash.pos.y }; }, fn(k) { hop(wash, this.a, wash.home, 2)(k); if (k >= 1) wash.flip = false; } },
        { dur: 0.35, ...go(td, AD) }, { dur: 0.25, start() { B.streams = P.map((p) => ({ x0: () => p.m.x, y0: () => p.m.y + 0.1, x1: () => p.m.x - 0.2, y1: basin, col: STREAM, w: 0.14 })); }, fn: (k) => P.forEach((p) => p.v.setFill(0.12 * (1 - k))) },
        { dur: 0.02, fn: () => { B.streams = []; } });
    }
    seq.push(stage(tubeIds, P.flatMap((p) => [lift(p), { x: p.it.home.x, y: p.it.home.y }])),
      { dur: 0.9, ...go(lift, 0, 1) },                                                   // (4) về trên giá
      { dur: 0.6, ...go((p) => ({ x: p.it.home.x, y: p.it.home.y - p.it.h }), 0) });
    return seq;
  }
  /* GẮP BẰNG KẸP (03/12, T5), cùng nghĩa với tongsSeq của kit/labset.js: kẹp dựng lên, gắp từng mẩu ở đĩa, đưa đầu kẹp vào trong miệng bình rồi mới thả */
  function tongsSeq(B, T, fl) {
    const rest = { ...T.home }, seq = [];
    fl.forEach((p, i) => {
      const grab = { x: p.src.home.x, y: p.src.home.y - 1.4 }, above = { x: grab.x, y: grab.y - 5 }, mo = p.v.mouth(), over = { x: mo.x, y: mo.y - 3 }, inn = { x: mo.x, y: mo.y + 1 }, bot = p.noi ? { x: mo.x, y: p.v.surfaceY() } : { x: mo.x, y: p.v.item.pos.y - p.v.floor() - 0.6 };
      const theo = () => { p.f.x = T.pos.x; p.f.y = T.pos.y; };
      seq.push(
        { dur: i ? 0.55 : 0.7, start() { T.up = true; this.a = { ...T.pos }; }, fn(k) { hop(T, this.a, above, 1.5)(k); } },
        { dur: 0.3, fn: hop(T, above, grab, 0) },
        { dur: 0.2, start() { p.src.taken = (p.src.taken || 0) + 1; theo(); B.fly.push(p); } }, // kẹp khép: một mẩu rời đĩa
        { dur: 0.75, fn: (k) => { hop(T, grab, over, 3)(k); theo(); } },
        { dur: 0.3, fn: (k) => { hop(T, over, inn, 0)(k); theo(); } },
        { dur: 0.35, ease: (k) => k * k, fn: (k) => { p.f.x = inn.x; p.f.y = lerp(inn.y, bot.y, k); } }, // kẹp mở trong miệng bình: mẩu trượt xuống đáy
        { dur: 0.02, fn: () => { if (p.noi) ho7.thaNoi(p.v, p.noi); else p.v.solids = p.ps; B.fly = B.fly.filter((q) => q !== p); } },
        { dur: 0.3, fn: hop(T, inn, over, 0) });
    });
    seq.push({ dur: 0.6, start() { this.a = { ...T.pos }; }, fn(k) { hop(T, this.a, rest, 2)(k); } }, { dur: 0.02, fn: () => { T.up = false; T.pos.x = rest.x; T.pos.y = rest.y; } });
    return seq;
  }
  const ho = taoHo06({ META, IM, drawFlatImg, drawFlatLiquid, flatInner, rgba, FONT, fmt, hop, setFocus, pourSeq, xuongBan, drawVessel, bangTheTich, mix, WATER, STREAM, LCD, INK, c: () => c, T0: () => T0 }); /* họ đợt 06 (flat/ho_06_2d.js) */
  const ho7 = taoHo07_2d({ META, IM, drawFlatImg, rgba, hop, setFocus, xuongBan, drawVessel, mix, WATER, host, c: () => c, T0: () => T0 }); /* họ đợt 07 (flat/ho_07_2d.js) */
  const hoNt = taoHoNguyenTu2d({ IM, drawFlatImg, rgba, FONT, setFocus, c: () => c, T0: () => T0 }); /* BM_05: họ nguyên tử (flat/ho_nguyen_tu_2d.js) */
  const VERBS = {
    ...ho.verbs, /* rinse, read, pipet, titrate, connect, switch, lift (FINAL 7b.2) */
    ...ho7.verbs, /* 7b đợt 07: light, sample, flame, clean, view, lower, assemble, vent, drain */
    none: () => [],
    switch(B, s, o) { return hoNt.verbs.switch(B, s, o) || ho.verbs.switch(B, s, o); },
    lift(B, s, o) { return hoNt.verbs.lift(B, s, o) || ho.verbs.lift(B, s, o); },
    // Bấm công tắc của món (quạt tủ hút, khoá phễu): món lún xuống một chút rồi trở lại; giáo án đổi trạng thái trong apply
    press(B, s, o) { const q = hoNt.verbs.press(B, s, o); if (q) return q; const it = B.items[s.item], y0 = it.home.y; return [{ dur: 0.18, fn: (k) => { it.pos.y = y0 + 0.3 * Math.sin(Math.PI * k); } }]; },
    // Nhấc món ra khỏi tủ hút (chỗ dành sẵn bên phải tủ) hoặc đặt lại chỗ cũ
    move(B, s, o) {
      const q = hoNt.verbs.move(B, s, o); if (q) return q;
      const it = B.items[s.item], away = { x: it.awayX ?? it.home.x + it.w + 3, y: 0 }, out = !it.out, from = at(it), to = out ? away : { ...it.home };
      return [{ dur: 0.6, fn: hop(it, from, to, 4) }, { dur: 0.02, fn: () => { it.out = out; } }];
    },
    // Nhỏ giọt. Lọ có ống hút (opts.pip): theo luật thao tác T1, T2 (pipSeq ở trên). Lọ nhỏ giọt cũ: lọ bay tới trên miệng ống, ba giọt rơi xuống, lọ về chỗ.
    drip(B, s, o) {
      const itemId = (o && o.item) || s.item, src0 = B.items[itemId];
      if (src0.pip) { /* 03/12, như 3D: nhiều ống thì nhỏ lần lượt từng ống; lọ trên kệ mang xuống bàn trước (T1) */
        if (s.into.length < 2 && src0.tang !== 'T3') return pipSeq(B, s, o);
        const xb = src0.tang === 'T3' ? xuongBan(B, src0) : null, seq = xb ? [...xb.down] : [];
        s.into.forEach((t) => seq.push(muon(seq, () => pipSeq(B, { ...s, item: itemId, into: [t] }, o))));
        if (xb) seq.push(...xb.up);
        seq.push({ dur: 0.02, start() { setFocus(B, s.into.filter((id) => inPlay(B, id))); } }); /* BM_06 (M13c): nhỏ nhiều ống xong mở khung cận cảnh ôm đủ nhóm ống nhận thuốc thử */
        return seq;
      }
      const src = B.items[itemId], v = B.vessel[s.into[0]], m = v.mouth(), home = { ...src.home }, over = { x: m.x, y: m.y - 2.5 };
      return [
        { dur: 0.55, fn: hop(src, home, over, 3) },
        { dur: 0.9, ease: lin, start() { B.drops = [{ x: m.x, y0: over.y - src.h, to: v, k: 0 }]; }, fn: (k) => { B.drops[0].k = (k * 3) % 1; } },
        { dur: 0.5, start() { B.drops = []; }, fn: hop(src, over, home, 3) },
      ];
    },
    /* 03/12: mọi động tác dưới đây đặt cận cảnh (setFocus, chỉ khi bàn khai closeup) cho cụm món của động tác, như 3D */
    pour: (B, s, o) => { const src = B.items[(o && o.item) || s.item], vs = vesselsOf(B, s.into); setFocus(B, [src.id, ...vs.map((v) => v.item.id)]); return pourSeq(B, src, vs, typeof s.fill === 'function' ? s.fill(B) : s.fill || [0, 1], { thin: s.thin, drain: s.drain }); },
    measure(B, s, o) {
      setFocus(B, [s.item, s.tool]);
      const cyl = B.items[s.tool], from = cyl.mL || 0, to = o.v * (B.solo ? 1 : s.n || 2);
      if (to <= from) return [{ dur: 0.3, ease: lin, fn: (k) => { cyl.mL = from + (to - from) * k; } }];
      return pourSeq(B, B.items[s.item], [cylTarget(cyl, from, to)], [0, 1]);
    },
    weigh(B, s, o) {
      if (B.items[s.item] && B.items[s.item].kind === 'electrode') return ho.canDienCuc(B, s); /* G2.2: cân điện cực */
      const sc = B.items[s.item], ref = (B.d.ref || {})[s.var] || o.v, seq = [];
      setFocus(B, [s.item, ...s.dishes]);
      s.dishes.filter((id) => inPlay(B, B.items[id].spec.of)).forEach((id) => {
        const dd = B.items[id], here = { ...dd.home }, pan = { x: sc.pos.x, y: sc.pos.y - sc.h * (1 - sc.K.pan) + 0.15 };
        seq.push({ dur: 0.45, fn: hop(dd, here, pan, 3) }, { dur: 0.35, start() { sc.value = o.v; dd.holder = Math.min(1.45, Math.cbrt(o.v / ref)); } }, { dur: 0.45, fn: hop(dd, pan, here, 3) });
      });
      return seq;
    },
    drop(B, s) {
      const lst = (typeof s.pieces === 'function' ? s.pieces(B) : s.pieces).filter(([, into]) => inPlay(B, into));
      const fl = lst.map(([from, into, form]) => { const v = B.vessel[into], noi = ho7.noiTren(s.solid, v); v.alkali07 = !noi && ho7.laKimLoaiKiem(s.solid); return { src: B.items[from], v, ps: pieces(B, s.solid || {}, form), f: { x: 0, y: 0 }, noi: noi ? s.solid : null }; }); /* 7b đợt 07 G5 + BM_04 (mục 21): kim loại nhẹ hơn chất lỏng (Na trên nước) thì nổi, nặng hơn chất lỏng (Na trong alcohol 0,80) thì chìm */
      const rigs = rigsOf(B, s.rigs), T = s.tool && B.items[s.tool] && B.items[s.tool].kind === 'tongs' ? B.items[s.tool] : null;
      setFocus(B, [...new Set(fl.flatMap((p) => [p.src.id, p.v.item.id])), ...(s.rigs || []), ...(T ? [T.id] : [])]);
      /* NHỊP H6 (03/12, như 3D): thả 1,2 + 0,6 s, đậy nút 1,2 s; có kẹp (T5) thì gắp từng mẩu */
      const seq = T ? tongsSeq(B, T, fl) : [
        { dur: 1.2, start() { fl.forEach((p) => { p.a = { x: p.src.pos.x, y: p.src.pos.y - 1.6 }; const m = p.v.mouth(); p.m = { x: m.x, y: m.y - 2.5 }; p.b = p.noi ? { x: m.x, y: p.v.surfaceY() } : { x: m.x, y: p.v.item.pos.y - p.v.floor() - 0.6 }; p.src.content = false; B.fly.push(p); }); },
          fn: (k) => fl.forEach((p) => { p.f.x = lerp(p.a.x, p.m.x, k); p.f.y = lerp(p.a.y, p.m.y, k) - Math.sin(Math.PI * k) * 5; }) },
        { dur: 0.6, ease: (k) => k * k, fn: (k) => fl.forEach((p) => { p.f.x = p.m.x; p.f.y = lerp(p.m.y, p.b.y, k); }) },
        { dur: 0.02, fn: () => { fl.forEach((p) => { if (p.noi) ho7.thaNoi(p.v, p.noi); else p.v.solids = p.ps; }); B.fly = []; } },
      ];
      if (rigs.length) seq.push({ dur: 1.2, fn: (k) => rigs.forEach((r) => { r.open = 1 - k; }) });
      if (fl.some((p) => p.noi)) seq.push({ dur: 0.02, start() { setFocus(B, [...new Set(fl.filter((p) => p.noi).map((p) => p.v.item.id))]); } }); /* BM_01: giữ cận cảnh chậu nước cho mẩu kim loại nổi (Na) */
      return seq;
    },
    slide(B, s, o) {
      const it = B.items[o.item], pv = B.st[s.id] ? B.items[optsOf(s).find((x) => x.v === B.level[s.var]).item] : null, prev = pv !== it ? pv : null;
      const shelf = Object.values(B.items).find((x) => x.K.shelf && x.visible);
      if (shelf) { // ô của kệ tính từ slot của việc (3D: toạ độ ô trên bàn), lọ đứng trên mặt kệ
        const n = shelf.K.labels.length, i = clamp(Math.round((s.slot[0] - shelf.spec.at[0]) / 0.7) + (n - 1) / 2, 0, n - 1), cw = shelf.w / n, to = { x: shelf.home.x - shelf.w / 2 + cw * (i + 0.5), y: shelf.home.y - shelf.h }, a = at(it), pa = prev && at(prev);
        return [{ dur: 0.6, fn: (k) => { hop(it, a, to, 5)(k); if (prev) hop(prev, pa, prev.home, 4)(k); } }, { dur: 0.02, fn: () => { it.placed = true; if (prev) prev.placed = false; } }];
      }
      const near = Object.values(B.vessel).sort((a, b) => Math.abs(a.item.spec.at[0] - s.slot[0]) - Math.abs(b.item.spec.at[0] - s.slot[0]))[0], slot = { x: near ? near.item.home.x + near.item.w * 0.8 : it.home.x, y: 0 }, a = at(it), pa = prev && at(prev);
      return [{ dur: 0.55, fn: (k) => { hop(it, a, slot, 2)(k); if (prev) hop(prev, pa, prev.home, 2)(k); } }];
    },
    scoop(B, s, o) {
      if (!!o.v === B.loaded) return [];
      setFocus(B, [s.item, s.tool]);
      if (B.items[s.item].tang === 'T3' && !s._xuong) { /* lọ bột trên kệ: mang xuống bàn, mở nút, xúc, đậy, trả lên kệ (lỗi 4a: thìa xuyên mặt kệ), như 3D */
        const xb = xuongBan(B, B.items[s.item]), seq = [...xb.down];
        seq.push(muon(seq, () => VERBS.scoop(B, { ...s, _xuong: true }, o)), ...xb.up);
        return seq;
      }
      const T = B.items[s.tool], jar = B.items[s.item], top = { x: jar.pos.x, y: jar.pos.y - jar.h - 3 }, dip = { x: top.x, y: top.y + 5 }, park = { ...T.home };
      return [
        { dur: 0.6, start() { jar.cap = false; }, fn: hop(T, park, top, 2) },
        { dur: 0.3, fn: hop(T, top, dip, 0) },
        { dur: 0.3, start() { T.powder = !!o.v; T.powderHex = bot(s); B.loaded = !!o.v; }, fn: hop(T, dip, top, 0) }, /* powderHex: màu bột (05/12), không khai thì đen như cũ */
        { dur: 0.6, fn: hop(T, top, park, 2) },
        { dur: 0.02, fn: () => { jar.cap = true; } },
      ];
    },
    tip(B, s) {
      const rigs = rigsOf(B, s.rigs), seq = [];
      setFocus(B, [s.tool, s.into, ...(s.rigs || [])]);
      const D = B.items[s.tool];
      if (D && D.kind === 'dish' && B.vessel[s.into]) { /* E28 (05/12, đợt 05 CHEM10-03; T5, CD5): tool là ĐĨA CÂN thì nhấc đĩa tới cạnh miệng bình, nghiêng đổ hết tinh thể, đặt lại; như 3D */
        const v = B.vessel[s.into], m = v.mouth(), over = { x: m.x - D.w * 0.45, y: m.y - 1.5 }, home = { ...D.home }, h0 = s.powderHex || (D.spec.opts || {}).color, col = h0 != null ? hex(h0) : null;
        seq.push({ dur: 0.7, fn: hop(D, home, over, 3) }, { dur: 0.35, fn: (k) => { D.pos.rot = 1.0 * k; } }, { dur: 0.4, start() { D.content = false; v.dust(1, col); } }, { dur: 0.3, fn: (k) => { D.pos.rot = 1.0 * (1 - k); } }, { dur: 0.6, fn: hop(D, over, home, 3) });
        if (rigs.length) seq.push({ dur: 0.5, fn: (k) => rigs.forEach((r) => { r.open = 1 - k; }) });
        return seq;
      }
      if (B.loaded) {
        const T = B.items[s.tool], v = B.vessel[s.into], m = v.mouth(), over = { x: m.x, y: m.y - 2 }, park = { ...T.home };
        seq.push({ dur: 0.7, fn: hop(T, park, over, 3) }, { dur: 0.3, fn: (k) => { T.pos.rot = 1.2 * k; } },
          { dur: 0.4, start() { T.powder = false; B.loaded = false; }, fn: () => {} },
          { dur: 0.3, start() { v.dust(1, T.powderHex || null); }, fn: (k) => { T.pos.rot = 1.2 * (1 - k); } },
          { dur: 0.6, fn: hop(T, over, park, 3) });
      }
      if (rigs.length) seq.push({ dur: 0.5, fn: (k) => rigs.forEach((r) => { r.open = 1 - k; }) });
      return seq.length ? seq : [{ dur: 0.05 }];
    },
    heat(B, s, o) {
      const lamp = B.items[s.item], th = s.thermo && B.items[s.thermo], ref = (B.d.ref || {})[s.var] ?? 25, from = B.st[s.id] ? B.level[s.var] : ref, to = o.v, hot = to > ref;
      setFocus(B, [s.item, th && th.spec.in, ...Object.values(B.items).filter((it) => it.kind === 'clamp' && it.visible).map((it) => it.id)].filter(Boolean));
      return [
        { dur: 0.3, start() { if (hot) lamp.lit = true; } },
        { dur: 0.8, ease: lin, fn: (k) => { const t = from + (to - from) * k; if (th) th.temp = t; if (s.show) s.show(B, t); } },
        { dur: 0.02, fn: () => { if (!hot) lamp.lit = false; } },
      ];
    },
    // NGÂM (04/12 tối, chủ: "ngâm nước nóng sao k có thể hiện ra"; LOGIC_FINAL 5.21): nhấc từng ống khỏi giá, đặt đứng vào cốc nước (s.item); ống ở trong cốc suốt lúc phản ứng chạy,
    // phản ứng xong (run.done) bộ máy tự nhấc ống về giá (dipVe). Giáo án: { verb: 'dip', item: 'bath', vessels: ['o1', …] hoặc (B) => [...] }; việc có role 'start'.
    dip(B, s) {
      if (B.items[s.item] && B.items[s.item].kind === 'electrode') return ho.camDienCuc(B, s); /* G2.2, G5: cắm điện cực vào bình / quả */
      const bath = B.items[s.item], its = (typeof s.vessels === 'function' ? s.vessels(B) : s.vessels || []).filter((k) => B.vessel[k]).map((k) => B.vessel[k].item), n = its.length; if (!bath || !n) return [];
      setFocus(B, [bath.id, ...its.map((it) => it.id)]);
      const buoc = Math.min(((bath.L + bath.R) * 0.72) / n, Math.max(...its.map((it) => it.L + it.R)) * 1.3), cao = bath.h + 2; /* ống nhấc cao hơn miệng cốc rồi mới hạ vào */
      B.dipped = its.map((it) => it.id);
      return its.map((it, i) => ({ dur: 0.7, fn: hop(it, at(it), { x: bath.pos.x + (i - (n - 1) / 2) * buoc, y: bath.pos.y - 0.3 }, cao) }));
    },
    // LẮC ỐNG (05/12, LUAT_THAO_TAC T12, LF 5.23): nhấc các ống lên khỏi giá, lắc qua lại bằng cổ tay (nghiêng ± và đưa ngang) trong dur giây (mặc định 1,5),
    // đặt lại giá; ống hai lớp (layer) trộn đục lúc lắc rồi tách lại trong 1 s. during(B, o, k) (khai) gọi suốt lúc lắc, k từ 0 tới 1 (giáo án đổi màu, tan bột dần).
    // Giáo án: { role: 'prepare', verb: 'shake', vessels: ['o1', …] hoặc (B) => [...], dur: 1.5, during(B, o, k) }.
    shake(B, s, o) {
      if (!s.vessels && s.item && B.items[s.item] && B.items[s.item].kind === 'sepfunnel') return ho7.lacPheu(B, s, o); /* 7b đợt 07 G4.5: lắc phễu chiết */
      const its = (typeof s.vessels === 'function' ? s.vessels(B) : s.vessels || []).filter((k) => B.vessel[k] && inPlay(B, k)).map((k) => B.vessel[k].item), n = its.length; if (!n) return [{ dur: 0.05 }];
      setFocus(B, its.map((it) => it.id));
      const vs = its.map((it) => B.vessel[it.id]), dur = s.dur || 1.5, from = its.map(at), up = its.map((it) => ({ x: it.home.x, y: it.home.y - it.h * 0.6 }));
      return [
        { dur: 0.5, fn: (k) => its.forEach((it, i) => hop(it, from[i], up[i], 0)(k)) },
        { dur, ease: lin, fn: (k) => { const w = Math.sin(k * Math.PI * 2 * Math.max(3, Math.round(dur * 2.5))), e = Math.min(1, k * 6, (1 - k) * 6); its.forEach((it, i) => { it.pos.rot = 0.3 * w * e; it.pos.x = up[i].x + 0.45 * w * e; it.pos.y = up[i].y; }); vs.forEach((v) => { if (v.top) v.mixK = Math.min(1, k * 4); }); if (s.during) s.during(B, o, k); } },
        { dur: 0.5, start() { its.forEach((it) => { it.pos.rot = 0; }); }, fn: (k) => its.forEach((it, i) => hop(it, up[i], { ...it.home }, 0)(k)) },
        { dur: 1.0, ease: lin, fn: (k) => vs.forEach((v) => { if (v.top) v.mixK = 1 - k; }) },
      ];
    },
    warm(B, s, o) {
      { const tc = ho7.laiTaiCho(B, s, o); if (tc) return tc; } /* 7b đợt 07: bình của bộ trên bếp thì đun tại chỗ, không nhấc */
      const v = B.vessel[s.vessel], plate = B.items[s.item], it = v.item, home = { ...it.home }, ref = (B.d.ref || {})[s.var] ?? 25, from = B.st[s.id] ? B.level[s.var] : ref, to = o.v;
      if (to <= from) return [{ dur: 0.05, fn: () => { if (s.show) s.show(B, to); } }];
      setFocus(B, [s.vessel, s.item]);
      const deck = plate.m?.deck;
      const on = deck ? { x: plate.pos.x + (deck[0] - plate.m.cx) * plate.s, y: plate.pos.y + (deck[1] - plate.m.bottom) * plate.s }
        : { x: plate.pos.x, y: plate.pos.y - plate.h * .42 };
      return [
        { dur: 0.8, fn: hop(it, home, on, 5) },
        { dur: 1.0, ease: lin, start() { plate.temp = to; }, fn: (k) => { if (s.show) s.show(B, from + (to - from) * k); } },
        { dur: 0.8, start() { plate.temp = 25; }, fn: hop(it, on, home, 5) },
      ];
    },
    /* KHUẤY BẰNG ĐŨA (E25, 05/12; LUAT_THAO_TAC T13), cùng luật 3D: đũa dựng lên, tới trên miệng từng bình, hạ vào lòng, khuấy qua lại dur giây (1,5–4, mặc định 2), nhấc ra.
       item = bếp điện + temp: đặt bình s.vessel lên bếp, bật bếp rồi khuấy. role 'start': đũa ở lại khuấy bình cuối suốt lượt chạy, xong thì stirVe đưa đũa, bình về chỗ, tắt bếp */
    stir(B, s) {
      const R = B.items[s.tool], keys = s.vessel ? [s.vessel] : typeof s.into === 'function' ? s.into(B) : s.into || [], vs = keys.filter((k) => B.vessel[k] && inPlay(B, k)).map((k) => B.vessel[k]);
      if (!R || !vs.length) return [{ dur: 0.05 }];
      const plate = s.item && B.items[s.item] && B.items[s.item].kind === 'hotplate' ? B.items[s.item] : null, keep = s.role === 'start', dur = clamp(s.dur ?? 2, 1.5, 4), seq = [];
      setFocus(B, [s.tool, ...vs.map((v) => v.item.id), ...(plate ? [plate.id] : [])]);
      const go = (q, up = 0) => function (k) { if (k === 0 || !this.a) this.a = at(R); hop(R, this.a, typeof q === 'function' ? q() : q, up)(k); };
      let on = null;
      if (plate) { const v = vs[0], it = v.item, deck = plate.m?.deck; on = deck ? { x: plate.pos.x + (deck[0] - plate.m.cx) * plate.s, y: plate.pos.y + (deck[1] - plate.m.bottom) * plate.s } : { x: plate.pos.x, y: plate.pos.y - plate.h * 0.42 }; seq.push({ dur: 0.8, fn: hop(it, { ...it.home }, on, 5) }, { dur: 0.3, start() { if (s.temp != null) plate.temp = s.temp; } }); }
      vs.forEach((v, i) => {
        const top = () => { const m = v.mouth(); return { x: m.x, y: m.y - 3 }; }, inn = () => ({ x: v.item.pos.x, y: v.item.pos.y - (v.item.K.rong ? v.hAt(0.04) : v.floor() + 0.3) }), A = () => Math.max(0.3, v.halfIn() * 0.42);
        seq.push({ dur: i ? 0.5 : 0.7, start() { this.a = null; R.up = true; }, fn: go(top, 2) }, { dur: 0.35, start() { this.a = null; R.trong = v.item; }, fn: go(inn) },
          { dur, ease: lin, fn: (k) => { const c0 = inn(), a = k * Math.PI * 2 * Math.max(3, Math.round(dur * 1.5)), e = Math.min(1, k * 8, (1 - k) * 8 + (keep && i === vs.length - 1 ? 1 : 0)); R.pos.x = c0.x + Math.sin(a) * A() * e; R.pos.y = c0.y; R.pos.rot = 0.07 * Math.sin(a) * e; } });
        if (!(keep && i === vs.length - 1)) seq.push({ dur: 0.35, start() { this.a = null; R.pos.rot = 0; }, fn: go(top) }, { dur: 0.01, fn: () => { R.trong = null; } });
      });
      if (keep) seq.push({ dur: 0.02, fn: () => { B.stirring = { R, v: vs[vs.length - 1], plate, on, t: 0 }; } });
      else {
        seq.push({ dur: 0.6, start() { this.a = null; }, fn: go({ ...R.home }, 2) }, { dur: 0.02, fn: () => { R.up = false; R.pos.x = R.home.x; R.pos.y = R.home.y; R.pos.rot = 0; } });
        if (plate) { const it = vs[0].item; seq.push({ dur: 0.3, start() { plate.temp = 25; } }, { dur: 0.8, fn: hop(it, on, { ...it.home }, 5) }); }
      }
      return seq;
    },
  };
  /* Đũa khuấy suốt lượt chạy (stir role 'start') và đưa về khi lượt chạy xong, như 3D */
  function stirTick(B, dt) { const S = B.stirring; if (!S || !B.run || B.run.done) return; S.t += dt; const v = S.v, a = S.t * Math.PI * 2 * 1.5, A = Math.max(0.3, v.halfIn() * 0.42); S.R.pos.x = v.item.pos.x + Math.sin(a) * A; S.R.pos.y = v.item.pos.y - (v.item.K.rong ? v.hAt(0.04) : v.floor() + 0.3); S.R.pos.rot = 0.07 * Math.sin(a); }
  function stirVe(B, ngay) {
    const S = B.stirring; B.stirring = null; if (!S) return;
    const R = S.R, it = S.v.item, done = () => { R.trong = null; R.up = false; R.pos.x = R.home.x; R.pos.y = R.home.y; R.pos.rot = 0; if (S.plate) { S.plate.temp = 25; it.pos.x = it.home.x; it.pos.y = it.home.y; } };
    if (ngay || B.seq.busy()) return done();
    const p0 = at(R), up = { x: p0.x, y: S.v.mouth().y - 3 }, ip = at(it), seq = [{ dur: 0.35, start() { R.pos.rot = 0; }, fn: hop(R, p0, up, 0) }, { dur: 0.01, fn: () => { R.trong = null; } }, { dur: 0.6, fn: hop(R, up, { ...R.home }, 2) }, { dur: 0.02, fn: () => { R.up = false; } }];
    if (S.plate) seq.push({ dur: 0.3, start() { S.plate.temp = 25; } }, { dur: 0.8, fn: hop(it, ip, { ...it.home }, 5) });
    B.seq.play(seq, () => { done(); emit(B); });
  }
  // Làm lại: mở nút, mang bình tới vòi nước, đổ bỏ, tráng nước cất, đặt lại; bàn về trạng thái đầu.
  function rinse(B, instant) {
    if (B.seq.busy()) return false;
    if (!B.run && !Object.keys(B.st).length) { if (!instant) say('Dụng cụ đang sạch, chưa cần rửa.'); return false; }
    const done = () => { reset(B); emit(B); };
    if (cb.rinse) cb.rinse(B.id);
    if (instant || !B.d.rinse) { done(); return true; }
    if (B.d.rinse.waste && B.items[B.d.rinse.waste]) return rinseT8(B, done); // làm lại đúng luật T8 (cốc thải → vòi → bình tia → giá)
    B.rinsing = true;
    const sink = B.items[B.d.rinse.sink], rigs = rigsOf(B, B.d.rinse.rigs).filter((r) => r.open < 0.5), all = Object.values(B.vessel).filter((v) => inPlay(B, v.item.id) && !(v.item.spec.opts || {}).kin).map((v) => ({ v, f0: v.fill }));
    const mv = all.filter((p) => !p.v.item.spec.fixed && !(p.v.item.spec.opts || {}).kin).map((p, n, arr) => ({ ...p, home: { ...p.v.item.home }, over: { x: sink.pos.x + sink.w * 0.08 + (n - (arr.length - 1) / 2) * 3.2, y: sink.pos.y - sink.h * 0.72 } }));
    const tilt = (a, b) => (k) => mv.forEach((p) => { p.v.item.pos.rot = 1.4 * (a + (b - a) * k); });
    const seq = [];
    if (rigs.length) seq.push({ dur: 0.4, fn: (k) => rigs.forEach((r) => { r.open = k; }) });
    seq.push(
      { dur: 0.8, fn: (k) => mv.forEach((p) => hop(p.v.item, p.home, p.over, 6)(k)) },
      { dur: 0.4, start() { B.sinkFlow = true; }, fn: tilt(0, 1) },
      { dur: 0.5, ease: lin, fn: (k) => all.forEach((p) => p.v.setFill(p.f0 * (1 - k))) },
      { dur: 0.35, start() { all.forEach((p) => p.v.clear()); B.sinkFlow = false; }, fn: tilt(1, 0) });
    const wash = B.d.rinse.wash && B.items[B.d.rinse.wash];
    if (wash && mv.length) {
      let from = { ...wash.home };
      mv.forEach((p) => {
        const to = { x: p.over.x + 3, y: p.over.y - p.v.item.h - 1 }, a = from;
        seq.push({ dur: 0.4, fn: hop(wash, a, to, 2) },
          { dur: 0.4, ease: lin, start() { const m = p.v.mouth(); B.stream = { x: m.x + 0.6, y: m.y - 0.8, to: p.v, w: 0.12, color: STREAM }; }, fn: (k) => p.v.setFill(0.14 * k) },
          { dur: 0.02, fn: () => { B.stream = null; } });
        from = to;
      });
      const last = from;
      seq.push({ dur: 0.4, fn: hop(wash, last, wash.home, 2) }, { dur: 0.35, fn: tilt(0, 1) }, { dur: 0.35, ease: lin, fn: (k) => mv.forEach((p) => p.v.setFill(0.14 * (1 - k))) }, { dur: 0.3, fn: tilt(1, 0) });
    }
    seq.push({ dur: 0.8, fn: (k) => mv.forEach((p) => hop(p.v.item, p.over, p.home, 6)(k)) });
    B.seq.play(seq, done); emit(B);
    return true;
  }

  // ---------- VẼ ----------
  let c = ctx; // canvas đang vẽ (canvas chính, hoặc canvas ảnh nhỏ của snapshot)
  const cylLevel = (cyl) => { const m = cyl.m, fl = (m.floor || 0) * cyl.s; return fl + clamp((cyl.mL || 0) / 100, 0, 1.08) * (cyl.h - fl) * 0.83; };
  const P = (it, px, py) => ({ x: it.pos.x + (px - it.m.cx) * it.s, y: it.pos.y - (it.m.bottom - py) * it.s }); // điểm ảnh gốc → toạ độ cảnh
  const Ph = (it, px, py) => ({ x: it.home.x + (px - it.m.cx) * it.s, y: it.home.y - (it.m.bottom - py) * it.s });
  function placeItem(it, f) { c.save(); c.translate(it.pos.x, it.pos.y); if (it.pos.rot) c.rotate(it.pos.rot); f(); c.restore(); }
  function placeholder(it) {
    const [w, h] = [it.w, it.h]; c.save(); c.fillStyle = 'rgba(255,255,255,0.55)'; c.strokeStyle = 'rgba(20,34,58,0.55)'; c.lineWidth = 0.12; c.setLineDash([0.5, 0.35]);
    c.beginPath(); c.roundRect(-w / 2, -h, w, h, Math.min(1, h / 3)); c.fill(); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#14223a'; c.font = `600 ${Math.max(1.1, Math.min(1.6, w / 8))}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; if (h > 2.5) c.fillText(it.K.name || it.kind, 0, -h * 0.55);
    c.restore();
  }
  function lcdText(it, text, unit) {
    const m = it.m, s = it.s;
    const [a,b,cc,e] = m.lcd || it.K.lcd.map((v,i) => v * (i % 2 ? m.h : m.w));
    const x0 = (a-m.cx)*s, x1 = (cc-m.cx)*s, y0 = (b-m.bottom)*s, y1 = (e-m.bottom)*s, h = y1-y0;
    if (!it.toolImage) { c.fillStyle = LCD; c.beginPath(); c.roundRect(x0, y0, x1 - x0, h, h * 0.12); c.fill(); }
    c.fillStyle = INK; c.textBaseline = 'middle'; c.textAlign = 'right'; let fs = h * (it.toolImage ? 0.96 : 0.62); c.font = `700 ${fs}px ${FONT}`; const room = (x1 - x0) * 0.72, wd = c.measureText(text).width; if (wd > room) { fs *= room / wd; c.font = `700 ${fs}px ${FONT}`; }
    c.fillText(text, x0 + (x1 - x0) * 0.8, y0 + h * 0.55); c.font = `600 ${h * (it.toolImage ? 0.52 : 0.32)}px ${FONT}`; c.textAlign = 'left'; c.fillText(unit, x0 + (x1 - x0) * 0.83, y0 + h * 0.62);
  }
  // Bọt khí trong lòng một món (bình, ống, bình cầu, bình rửa khí, cốc): hạt bọt cập nhật ở update(), vẽ cắt theo lòng dụng cụ
  function drawBubbles(it, list) {
    if (!list.length || !it.m || !it.m.prof) return;
    c.save(); c.clip(flatInner(it.m, it.s, -it.h));
    list.forEach((b) => {
      c.beginPath(); c.arc(b.x, b.y, b.r, 0, 6.3);
      c.fillStyle = 'rgba(255,255,255,0.3)'; c.fill(); c.lineWidth = .05;
      c.strokeStyle = it.glassImage ? 'rgba(55,88,94,.7)' : 'rgba(255,255,255,.92)'; c.stroke();
      if (it.glassImage) {
        c.beginPath(); c.arc(b.x, b.y, b.r, 3.55, 5.55);
        c.strokeStyle = 'rgba(255,255,255,.94)'; c.stroke();
      }
    });
    c.restore();
  }
  function drawVessel(v) {
    const it = v.item, m = it.m, s = it.s;
    if (!m) { placeholder(it); return; }
    const lev = v.level(), top = -lev, a = v.lookA != null ? v.lookA : 0.3 + (Math.min(0.85, v.alphaHint) - 0.3) * v.tintK, col = v.lookA != null ? v.tintC : mix(WATER, v.tintC, v.tintK);
    const rot = it.pos.rot || 0;
    /* hai lớp (layer): lớp dưới màu col, lớp trên màu riêng; mix kéo cả hai về màu trộn đục và xoá vạch ranh giới */
    const L2 = v.top && v.fill > 0.01 ? v.top : null, mk = L2 ? v.mixK || 0 : 0, colM = L2 ? mix(col, L2.col, L2.k) : col;
    const colB = L2 ? mix(col, colM, mk) : col, colT = L2 ? mix(L2.col, colM, mk) : col, aT = L2 ? L2.a + (a - L2.a) * mk : a, yB = L2 ? -v.hAt(v.fill * (1 - L2.k)) : top;
    if (it.B.d.mode2d?.drawTable && it.kind === 'flask' && it.w > 0 && Number.isFinite(it.w) && Number.isFinite(it.h)) {
      const shell = flatInner(m, s, -it.h), w = it.w * .48;
      c.save(); c.clip(shell);
      const sheen = c.createLinearGradient(-w, 0, w, 0);
      sheen.addColorStop(0, 'rgba(54,73,68,.20)');
      sheen.addColorStop(.18, 'rgba(132,151,145,.10)');
      sheen.addColorStop(.32, 'rgba(255,255,255,.36)');
      sheen.addColorStop(.55, 'rgba(255,255,255,.06)');
      sheen.addColorStop(1, 'rgba(66,85,79,.20)');
      c.fillStyle = sheen; c.fillRect(-w, -it.h, w * 2, it.h);
      c.strokeStyle = 'rgba(60,84,79,.29)'; c.lineWidth = .085; c.stroke(shell);
      c.restore();
    }
    if (v.fill > 0.01 && Math.abs(rot) > 0.03) { // ống đang nghiêng (đổ, rửa): mặt chất lỏng nằm ngang, dồn về đầu thấp hơn (miệng ống khi chúc xuống)
      const ys = Math.cos(rot) >= 0 ? top : -it.h + (lev - v.floor()); c.save(); c.clip(flatInner(m, s, -it.h)); c.translate(0, ys); c.rotate(-rot); c.fillStyle = rgba(L2 ? colM : col, Math.min(0.92, a + 0.1 + 0.12 * mk)); c.fillRect(-40, 0, 80, 40); c.restore();
    } else if (L2) {
      drawFlatLiquid(c, m, s, yB, colB, Math.min(0.92, a + 0.12 * mk));
      c.save(); c.beginPath(); c.rect(-it.w * 2, top, it.w * 4, yB - top); c.clip(); drawFlatLiquid(c, m, s, top, colT, Math.min(0.92, aT + 0.12 * mk)); c.restore();
      c.save(); c.clip(flatInner(m, s, top - 0.01));
      if (mk < 0.98) { c.fillStyle = rgba(colB, 0.9 * (1 - mk), 0.72); c.fillRect(-it.w, yB - 0.05, it.w * 2, 0.1); } /* vạch ranh giới hai lớp */
      if (mk > 0.04) { const hw = v.halfIn(), n = Math.round(14 * mk); for (let k = 0; k < n; k++) { c.fillStyle = rgba(k % 2 ? colT : colB, 0.85 * mk, k % 2 ? 1.15 : 0.85); c.beginPath(); c.arc(((k * 37) % 17 / 17 - 0.5) * hw * 1.6, top + (((k * 23) % 19) / 19) * (lev - v.floor()), 0.06 + (k % 3) * 0.03, 0, 6.3); c.fill(); } } /* giọt nhũ tương lúc đang trộn */
      c.fillStyle = rgba(colT, Math.min(0.92, aT + 0.25), 1.1); c.fillRect(-it.w, top - 0.06, it.w * 2, 0.14); c.restore();
    } else if (v.fill > 0.01) { drawFlatLiquid(c, m, s, top, col, a); c.save(); c.clip(flatInner(m, s, top - 0.01)); c.fillStyle = rgba(col, Math.min(0.92, a + 0.25), 1.1); c.fillRect(-it.w, top - 0.06, it.w * 2, 0.14); c.restore(); }
    c.save(); c.clip(flatInner(m, s, -it.h));
    if (it.B.d.mode2d?.drawTable && v.fill > .01 && Math.abs(rot) <= .03) {
      const row = m.prof.find(p => (p[0] - m.bottom) * s >= top);
      if (row) {
        const r = Math.max(.1, (row[2] - row[1] - 2 * (m.wall || 0)) * s / 2);
        c.beginPath(); c.ellipse(0, top, r, .17, 0, 0, Math.PI * 2);
        c.fillStyle = 'rgba(245,250,250,.86)'; c.fill();
        c.strokeStyle = 'rgba(49,70,79,.82)'; c.lineWidth = .13; c.stroke();
      }
    }
    if (v.pptK > 0.01) { const hw = v.halfIn(), y0 = -v.floor(), hh = 0.5 + 2.4 * v.pptK, col = v.pptHex || '#2f2a33'; c.fillStyle = rgba(col, 0.96); c.beginPath(); c.moveTo(-hw * 1.05, y0 + 0.2); c.lineTo(-hw * 1.05, y0 - hh * 0.7); c.quadraticCurveTo(0, y0 - hh * 1.15, hw * 1.05, y0 - hh * 0.7); c.lineTo(hw * 1.05, y0 + 0.2); c.closePath(); c.fill(); for (let k = 0; k < 9; k++) { c.fillStyle = rgba(col, 1, k % 2 ? 0.6 : 1.5); c.beginPath(); c.arc(((k * 37) % 13 / 13 - 0.5) * hw * 1.5, y0 - 0.15 - ((k * 17) % 5) / 5 * hh * 0.7, 0.07 + (k % 3) * 0.03, 0, 6.3); c.fill(); } } // lớp kết tủa lắng ở đáy (B.vessel[id].ppt)
    if (v.powder) { const q = Math.sqrt(v.dustK ?? 1), rx = Math.min(1.1, v.halfIn() * 0.92) * Math.max(0.35, q); c.fillStyle = v.dustHex || '#1c1c1e'; c.beginPath(); c.ellipse(0, -v.floor() - 0.15, rx, 0.28 * Math.max(0.5, q), 0, 0, 6.3); c.fill(); if (v.dustHex) { c.strokeStyle = rgba(v.dustHex, 0.9, 0.7); c.lineWidth = 0.04; c.stroke(); } } /* bột theo màu chất (dust), viền tối để bột trắng không chìm vào nền */
    if (v.solids.length && v.solidK > 0.004) { const k = Math.max(0.08, Math.cbrt(v.solidK)); v.solids.forEach((p) => { c.save(); c.translate(p.dx * Math.max(0.6, k), -v.floor() - p.r * k * 0.75); drawSample(v.item.B, v.coatK > 0.004 && v.coatHex ? { ...p, col: tronHex(p.col, v.coatHex, v.coatK), coatHex: v.coatHex, coatK: v.coatK } : p, p.r * k); c.restore(); }); } /* coat (E15): màu mẩu rắn pha dần sang màu lớp bám */
    c.restore();
    if (v.foamK > 0.005) { /* BM_04 (mục 9): bọt nổi từ mặt thoáng chất lỏng lên; ca cột xốp từ bột đáy (E30 than hoá đường hoặc opts.tuDay) giữ mọc từ đáy */
      const tuDay = !!(v.foamOpts && v.foamOpts.tuDay) || !!v.coBotDay || (!!v.powder && (v.dustK ?? 1) > 0.02);
      const hw = v.halfIn() * 0.9, base = tuDay ? v.floor() : (v.fill > 0.01 ? v.level() : v.floor()), y0 = -base;
      const hh = v.foamK * (tuDay ? it.h * 1.15 - v.floor() : Math.max(0.5, it.h * 0.96 - base)), col = v.foamHex || '#1c1d21';
      c.save(); c.fillStyle = rgba(col, tuDay ? 0.97 : 0.9); c.beginPath(); c.moveTo(-hw, y0);
      for (let i = 0; i <= 12; i++) { const x = -hw + (2 * hw * i) / 12, bump = (tuDay ? 1 : 0.45) * (0.25 * Math.sin(i * 1.9) + 0.18 * Math.cos(i * 3.1)); c.lineTo(x * (1 + (tuDay ? 0.04 : 0.015) * Math.sin(i * 2.3)), y0 - hh - bump); }
      c.lineTo(hw, y0); c.closePath(); c.fill(); for (let k = 0; k < 26; k++) { c.fillStyle = rgba(col, 1, k % 3 ? (tuDay ? 1.9 : 1.08) : (tuDay ? 0.55 : 0.86)); c.beginPath(); c.arc(((k * 37) % 19 / 19 - 0.5) * hw * 1.8, y0 - (((k * 23) % 29) / 29) * hh * 0.95, 0.07 + (k % 3) * 0.04, 0, 6.3); c.fill(); } c.restore(); }
    if ((it.spec.opts || {}).kin && v.gasHex) { c.save(); c.clip(flatInner(m, s, -it.h)); c.fillStyle = rgba(v.gasHex, v.gasA ?? 0.06 + 0.6 * v.gasK); c.fillRect(-it.w, -it.h, it.w * 2, it.h - v.floor() + 0.5); c.restore(); } /* E21: khí trong ống kín */
    drawBubbles(it, v.bub);
    if (it.glassImage) {
      c.save(); c.globalCompositeOperation = 'hard-light';
      c.drawImage(it.glassImage, -m.cx*s, -m.bottom*s, m.w*s, m.h*s); c.restore();
    } else drawFlatImg(c, it.img, s);
    if (it.K.duc && !it.K.nap && v.fill > 0.01 && Math.abs(rot) <= 0.03) { /* E27 (05/12, đợt 05 CHEM12-08): bình thành đục (bát sứ) nhìn ngang không thấy chất lỏng; vẽ MẶT chất lỏng như nhìn chếch từ trên
         (cùng cách giấy chữ X, 03/12): elip trong vành miệng, nhỏ và thấp dần theo độ sâu mặt thoáng; màu lớp trên cùng (hai lớp: thấy lớp nổi), trộn thì về màu đục */
      const wAt = (hh) => { const yy = m.bottom - hh / s, r = m.prof.filter((p) => p[0] >= yy).shift() || m.prof[m.prof.length - 1]; return Math.max(0.2, ((r[2] - r[1]) / 2 - (m.wall || 0)) * s); };
      const rxR = wAt(it.h * 0.97) * 0.9, ryR = rxR * 0.24, yR = -it.h + ryR * 0.9, rx = Math.min(rxR, wAt(lev) * 0.95), ry = rx * 0.24, cy = yR + (it.h - lev) * 0.3;
      const cT = L2 ? colT : col, aS = Math.min(0.95, (L2 ? aT : a) + 0.3);
      c.save(); c.beginPath(); c.ellipse(0, yR, rxR, ryR, 0, 0, 6.3); c.clip(); c.fillStyle = rgba(cT, aS); c.beginPath(); c.ellipse(0, cy, rx, ry, 0, 0, 6.3); c.fill();
      c.strokeStyle = rgba(cT, 0.9, 0.7); c.lineWidth = 0.05; c.stroke(); c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(-rx * 0.35, cy - ry * 0.3, rx * 0.25, ry * 0.25, 0, 0, 6.3); c.fill(); c.restore(); }
    if (v.splK > 0.01) { const yS = -v.level(), hw = v.halfIn(), sp = 0.6 + 2.2 * v.splK; for (let k = 0; k < 16; k++) { const a = ((k * 0.618) % 1), b = ((k * 0.754) % 1), ph = (T0 * (1.3 + b) + a) % 1, x = (a - 0.5) * hw * 1.4 + (a - 0.5) * ph * sp * 2.2, y = yS - (sp * 3.2 * ph - 4.4 * ph * ph * sp); if (y > yS + 0.05) continue; c.fillStyle = rgba(v.lookA != null ? v.tintC : '#dfeaf0', 0.9, 0.85); c.beginPath(); c.arc(x, y, 0.09 + (k % 3) * 0.04, 0, 6.3); c.fill(); } } /* E30: giọt bắn vòng cung khỏi mặt thoáng */
    if ((it.spec.opts || {}).kin) { const hw = v.halfIn() * 1.2, y = -it.h + 0.1; c.fillStyle = 'rgba(214,228,234,0.92)'; c.strokeStyle = 'rgba(70,92,104,0.75)'; c.lineWidth = 0.09; c.beginPath(); c.moveTo(-hw, y); c.quadraticCurveTo(-hw, y - hw * 1.1, 0, y - hw * 1.25); c.quadraticCurveTo(hw, y - hw * 1.1, hw, y); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.arc(0, y - hw * 1.3, 0.12, 0, 6.3); c.fill(); c.stroke(); } /* E21: đầu ống hàn kín (vòm thuỷ tinh + núm hàn) */
  }
  function drawBottleLike(it) {
    const m = it.m, s = it.s, o = it.spec.opts || {};
    if (m.prof && it.kind !== 'jar') drawFlatLiquid(c, m, s, -it.h * (o.fill ?? 0.55), o.content != null ? hex(o.content) : WATER, o.content != null ? 0.58 : 0.34);
    else if (m.prof && it.kind === 'jar' && o.content != null) drawFlatLiquid(c, m, s, -it.h * (o.fill ?? 0.46), hex(o.content), 0.92); /* BM_06 (M01): lọ hoá chất rắn miệng rộng có chất bên trong khớp 3D */
    if (it.kind === 'jar') drawHaze(it); // bình thu khí: khí màu đầy dần
    if (it.pip && it.pip.out) drawOpenBottle(it); else drawFlatImg(c, it.img, s);
    const title = o.title != null ? o.title : null;
    if (title && o.label !== false) { const lw = it.w * 0.62, lh = it.h * 0.3, ly = -it.h * 0.52; c.fillStyle = 'rgba(255,255,255,0.94)'; c.strokeStyle = 'rgba(20,34,58,0.25)'; c.lineWidth = 0.05; c.beginPath(); c.roundRect(-lw / 2, ly, lw, lh, 0.25); c.fill(); c.stroke();
      c.fillStyle = '#16324f'; c.textAlign = 'center'; c.textBaseline = 'middle'; let fs = lh * 0.42; c.font = `700 ${fs}px ${FONT}`; const wd = c.measureText(title).width; if (wd > lw * 0.86) { fs *= (lw * 0.86) / wd; c.font = `700 ${fs}px ${FONT}`; } c.fillText(title, 0, ly + lh * (o.sub ? 0.4 : 0.52));
      if (o.sub) { let fs2 = lh * 0.22; c.font = `500 ${fs2}px ${FONT}`; const wd2 = c.measureText(o.sub).width; if (wd2 > lw * 0.88) { fs2 *= (lw * 0.88) / wd2; c.font = `500 ${fs2}px ${FONT}`; } c.fillStyle = '#52657a'; c.fillText(o.sub, 0, ly + lh * 0.78); } }
    if (it.kind === 'jar' && it.spec.opts && it.spec.opts.label === false) { c.fillStyle = 'rgba(200,215,225,0.55)'; c.strokeStyle = 'rgba(80,95,110,0.6)'; c.lineWidth = 0.08; c.fillRect(-it.w * 0.42, -it.h - 0.25, it.w * 0.84, 0.3); c.strokeRect(-it.w * 0.42, -it.h - 0.25, it.w * 0.84, 0.3); } // tấm kính che miệng bình thu
    const neckW = m.neckW || (it.kind === 'jar' && o.content != null && m.neckR ? m.neckR * 1.61 : 0); /* lọ bột miệng rộng (03/12, lỗi 4a): có nút như chai, xúc thì mở */
    if (it.cap && (it.kind !== 'jar' || o.content != null) && META.stopper && IM.stopper && neckW) { const MS = META.stopper, ss = (neckW * s * 1.08) / MS.body; c.save(); c.translate(0, -it.h + (MS.bottom - MS.seat) * ss * 0.2); drawFlatImg(c, 'stopper', ss); c.restore(); }
  }
  // Một mảnh ảnh (hàng sy tới sy + sh, cột sx tới sx + sw của ảnh gốc) vẽ vào cột dx tới dx + dw cùng hàng: để vẽ lọ khi ống hút đã rút ra
  function imgPart(k, s, sx, sy, sw, sh, dx, dw) {
    const m = META[k], im = IM[k]; c.save(); if (isGlassImg(k)) c.globalCompositeOperation = 'hard-light';
    c.drawImage(im, sx, sy, sw, sh, (dx - m.cx) * s, (sy - m.bottom) * s, dw * s, sh * s); c.restore();
  }
  // Lọ đã rút ống hút: không có bóp cao su; vành cổ lọ và thân lọ vẽ lại, chỗ ống hút được phủ bằng dải thuỷ tinh cạnh đó (xem PIPG)
  function drawOpenBottle(it) {
    const k = it.img, G = pipG(k), m = it.m, s = it.s, W = m.w, [a0, a1] = G.collar, b0 = a1, b1 = Math.min(m.h, G.tip + 14);
    imgPart(k, s, 0, a0, G.seat[0], a1 - a0, 0, G.seat[0]); imgPart(k, s, G.seat[1], a0, W - G.seat[1], a1 - a0, G.seat[1], W - G.seat[1]);
    imgPart(k, s, G.strip[0], a0, G.strip[1] - G.strip[0], a1 - a0, G.seat[0], G.seat[1] - G.seat[0]);
    imgPart(k, s, 0, b0, G.stem[0], b1 - b0, 0, G.stem[0]); imgPart(k, s, G.stem[1], b0, W - G.stem[1], b1 - b0, G.stem[1], W - G.stem[1]);
    imgPart(k, s, G.fill[0], b0, G.fill[1] - G.fill[0], b1 - b0, G.stem[0], G.stem[1] - G.stem[0]);
    imgPart(k, s, 0, b1, W, m.h - b1, 0, W);
  }
  // Ống hút đang ở ngoài lọ: đầu ống hút ở (pip.x, pip.y) toạ độ cảnh, luôn thẳng đứng; thân thuỷ tinh vẽ bằng mã (có cột dung dịch khi đang chứa), bóp đỏ lấy từ ảnh lọ
  function drawPipette(it) {
    const P = it.pip, G = pipG(it.img), m = it.m, s = it.s; if (!P || !P.out || !G) return;
    const top = (G.cut - G.tip) * s + 0.08, hw = (G.stem[1] - G.stem[0]) * s * 0.4, tw = hw * 0.32, tl = 0.6;
    c.save(); c.translate(P.x, P.y);
    const body = new Path2D(); body.moveTo(-hw, top); body.lineTo(-hw, -tl); body.lineTo(-tw, 0); body.lineTo(tw, 0); body.lineTo(hw, -tl); body.lineTo(hw, top); body.closePath();
    c.fillStyle = 'rgba(236,243,248,0.5)'; c.fill(body);
    if (P.load > 0.01) { const lh = -top * 0.42 * P.load; c.save(); c.clip(body); c.fillStyle = rgba(P.hex, 0.88); c.fillRect(-hw, -lh, hw * 2, lh); c.restore(); }
    c.strokeStyle = 'rgba(64,84,100,0.85)'; c.lineWidth = 0.05; c.stroke(body);
    c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 0.04; c.beginPath(); c.moveTo(-hw * 0.4, top + 0.3); c.lineTo(-hw * 0.4, -tl - 0.1); c.stroke();
    c.save(); c.globalCompositeOperation = 'hard-light'; c.drawImage(IM[it.img], 0, 0, m.w, G.cut, -m.cx * s, -G.tip * s, m.w * s, G.cut * s); c.restore();
    c.restore();
  }
  function drawHaze(it) {
    const hz = it.haze; if (!hz || hz.k < 0.01 || !it.m || !it.m.prof || !(it.h > 0) || !Number.isFinite(it.h)) return;
    c.save(); c.clip(flatInner(it.m, it.s, -it.h * 0.98)); const g = c.createLinearGradient(0, -it.h, 0, 0); g.addColorStop(0, rgba(hz.hex, 0.28 * hz.k)); g.addColorStop(1, rgba(hz.hex, 0.62 * hz.k)); c.fillStyle = g; c.fillRect(-it.w, -it.h, it.w * 2, it.h); c.restore();
  }
  function drawCylinder(it) { if ((it.mL || 0) > 0.05) drawFlatLiquid(c, it.m, it.s, -cylLevel(it), WATER, 0.42); drawFlatImg(c, it.img, it.s); }
  const tronHex = (a, b, t) => { const x = parseInt(String(a).replace('#', ''), 16), y = parseInt(String(b).replace('#', ''), 16), m = (s) => Math.round(((x >> s) & 255) + (((y >> s) & 255) - ((x >> s) & 255)) * t); return '#' + ((1 << 24) | (m(16) << 16) | (m(8) << 8) | m(0)).toString(16).slice(1); };
  function drawSample(B, p, r) {
    const sprite = B.d.mode2d?.sample;
    if (p.kind !== 'pebble' || !sprite?.naturalWidth) return drawFlatPiece(c, p.kind, p.col, r, p.seed);
    c.rotate(((p.seed % 5) - 2) * .12);
    if (!p.coatK) return c.drawImage(sprite, -r, -r, 2 * r, 2 * r);
    /* coat (E15) trên mẩu vẽ bằng ảnh: tô màu lớp bám lên đúng hình mẩu ở tấm phụ rồi mới vẽ */
    const t = drawSample.tam || (drawSample.tam = document.createElement('canvas')), n = 96, g = t.getContext('2d'); t.width = t.height = n;
    g.drawImage(sprite, 0, 0, n, n); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.85 * p.coatK; g.fillStyle = p.coatHex; g.fillRect(0, 0, n, n); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    c.drawImage(t, -r, -r, 2 * r, 2 * r);
  }
  function drawDish(it) {
    drawFlatImg(c, it.img, it.s);
    const o = it.spec.opts || {}, con = (o.n || 1) - (it.taken || 0);
    if (!it.content || con <= 0) return;
    const k = it.holder || 1;
    if (o.chem) { const [col, kind] = FLAT_SOLID[o.chem] || ['#cfd4d9', 'strip'], step = con > 1 ? Math.min(1.45, 4.4 / (con - 1)) : 0; for (let i = 0; i < con; i++) { /* taken: số mẩu kẹp đã gắp đi */ c.save(); c.translate((i - (con - 1) / 2) * step, -2.3); c.rotate(1.45); drawFlatPiece(c, kind, col, 0.55, i + 1); c.restore(); } return; }
    if (it.B.d.mode2d?.sample && o.form) {
      for (const p of pieces(it.B, { size: k }, o.form)) {
        c.save(); c.translate(p.dx, -2.12 - p.r * .7); drawSample(it.B, p, p.r); c.restore();
      }
      return;
    }
    const col = o.color != null ? hex(o.color) : STONE, ks = Math.min(k, 1.15); /* E29 (05/12): màu chất rắn vun (tinh thể muối trắng…), mặc định đá vôi, như 3D */
    if (o.form === 'vun') for (let i = 0; i < 9; i++) { c.save(); c.translate((i - 4) * 0.48 * ks, -2.25 - (i % 2) * 0.32 * ks); drawFlatPiece(c, 'pebble', col, 0.34 * ks, i + 2); c.restore(); }
    else { c.save(); c.translate(0, -2.5 - 0.3 * ks); drawFlatPiece(c, 'pebble', col, 0.9 * ks, 1); c.restore(); }
  }
  // Tủ hút: ảnh khung tủ, đèn công tắc quạt (xanh khi chạy), cánh quạt trên ống thoát quay khi chạy, khí thoát ra thì phủ màu khí lên lòng tủ
  function drawHood(it) {
    const m = it.m, s = it.s, sy = it.sy || s;
    c.save(); c.scale(1, sy / s); drawFlatImg(c, it.img, s); c.restore(); // ảnh tủ co giãn riêng theo chiều dọc (layout)
    const L = { x: (m.w * HOOD.lamp[0] - m.cx) * s, y: (m.h * HOOD.lamp[1] - m.bottom) * sy };
    // phủ kín đèn vẽ sẵn trong ảnh (kể cả khi ảnh co giãn sx/sy khác nhau): tắt quạt thì đèn xám đặc, bật thì xanh và có quầng
    c.save(); c.beginPath(); c.ellipse(L.x, L.y, Math.max(1.3, 23 * s), Math.max(1.3, 21 * sy), 0, 0, 6.3); c.fillStyle = '#cbd5e1'; c.fill();
    c.beginPath(); c.arc(L.x, L.y, 1.18, 0, 6.3); c.fillStyle = it.on ? '#22c55e' : '#64748b'; c.fill(); c.lineWidth = 0.22; c.strokeStyle = 'rgba(30,41,59,0.75)'; c.stroke();
    if (it.on) { c.globalAlpha = 0.35 + 0.15 * Math.sin(T0 * 5); c.beginPath(); c.arc(L.x, L.y, 1.9, 0, 6.3); c.fillStyle = '#22c55e'; c.fill(); }
    c.restore();
    const D = { x: (m.w * HOOD.duct[0] - m.cx) * s, y: (m.h * HOOD.duct[1] - m.bottom) * sy }, r = 2.3, a0 = it.on ? T0 * 9 : 0;
    c.save(); c.translate(D.x, D.y); c.fillStyle = 'rgba(60,66,74,0.85)'; for (let k = 0; k < 3; k++) { c.save(); c.rotate(a0 + (k * Math.PI * 2) / 3); c.beginPath(); c.ellipse(r * 0.5, 0, r * 0.5, r * 0.18, 0, 0, 6.3); c.fill(); c.restore(); } c.beginPath(); c.arc(0, 0, 0.35, 0, 6.3); c.fill(); c.restore();
    if (it.on) { c.save(); c.strokeStyle = 'rgba(70,120,170,0.45)'; c.lineWidth = 0.22; c.lineCap = 'round'; for (let k = 0; k < 3; k++) { const x = (m.w * (0.35 + k * 0.15) - m.cx) * s, y0 = (m.h * 0.42 - m.bottom) * sy, ph = (T0 * 0.8 + k * 0.33) % 1, y = y0 - ph * 6; c.globalAlpha = 1 - ph; c.beginPath(); c.moveTo(x, y + 1.6); c.lineTo(x, y); c.lineTo(x - 0.6, y + 0.7); c.moveTo(x, y); c.lineTo(x + 0.6, y + 0.7); c.stroke(); } c.restore(); }
  }
  function drawHoodHaze(it) { const hz = it.haze; if (!hz || hz.k < 0.01) return; const m = it.m, s = it.s, sy = it.sy || s; c.save(); c.translate(it.pos.x, it.pos.y); c.fillStyle = rgba(hz.hex, 0.45 * hz.k); c.fillRect((m.w * HOOD.x0 - m.cx) * s, (m.h * HOOD.y0 - m.bottom) * sy, m.w * (HOOD.x1 - HOOD.x0) * s, m.h * (HOOD.floor - HOOD.y0) * sy); c.restore(); }
  // Đồng hồ khí độc: mặt trống của ảnh meter, mã vẽ cung ba vùng màu (An toàn · Cảnh báo · Nguy hiểm), kim theo B.meter, chữ của vùng đang đứng
  function drawMeter(it) {
    const m = it.m, s = it.s; drawFlatImg(c, it.img, s);
    const cx = (m.w * DIAL.c[0] - m.cx) * s, cy = (m.h * DIAL.c[1] - m.bottom) * s, R = m.w * DIAL.r * s, A0 = Math.PI * 1.15, A1 = Math.PI * 1.85, ang = (k) => A0 + (A1 - A0) * k;
    c.save(); c.lineWidth = R * 0.16; [[0, 0.4, '#16a34a'], [0.4, 0.75, '#d97706'], [0.75, 1, '#dc2626']].forEach(([a, b, col]) => { c.strokeStyle = col; c.beginPath(); c.arc(cx, cy, R, ang(a), ang(b)); c.stroke(); });
    const k = it.k || 0, a = ang(k); c.strokeStyle = '#111827'; c.lineWidth = R * 0.06; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * R * 0.92, cy + Math.sin(a) * R * 0.92); c.stroke(); c.fillStyle = '#111827'; c.beginPath(); c.arc(cx, cy, R * 0.09, 0, 6.3); c.fill();
    const zone = k < 0.4 ? 'An toàn' : k < 0.75 ? 'Cảnh báo' : 'Nguy hiểm'; c.fillStyle = k < 0.4 ? '#14532d' : k < 0.75 ? '#78350f' : '#7f1d1d'; c.font = `700 ${R * 0.3}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(zone, cx, cy + R * 0.38);
    c.restore();
  }
  function drawFunnel(it) {
    const m = it.m, s = it.s;
    drawFlatLiquid(c, m, s, -(m.bottom - m.h * 0.18) * s, '#eef2e6', 0.42); // HCl đặc trong bầu phễu (không ghi lượng)
    drawFlatImg(c, it.img, s);
    const ky = (m.h * 0.62 - m.bottom) * s, kx = 0; // khoá phễu: vạch chỉ hướng tay khoá (dọc = mở, ngang = khoá)
    c.save(); c.strokeStyle = it.on ? '#16a34a' : '#b91c1c'; c.lineWidth = 0.32; c.lineCap = 'round'; c.beginPath(); if (it.on) { c.moveTo(kx + 1.2, ky - 0.9); c.lineTo(kx + 1.2, ky + 0.9); } else { c.moveTo(kx + 0.4, ky); c.lineTo(kx + 2.2, ky); } c.stroke(); c.restore();
  }
  function drawSideFlask(it) {
    const m = it.m, s = it.s, bx = (m.cx - m.cx) * s;
    if (it.fizz > 0.02) drawFlatLiquid(c, m, s, -(m.floor * s + 2.2), '#5b2a6e', 0.55); // khi HCl nhỏ xuống: lớp chất lỏng tím sẫm sủi bọt (không ghi lượng)
    if (IM.kmno4_pile && META.kmno4_pile) { const k = META.kmno4_pile, ks = 5.2 / (k.right - k.left); c.save(); c.translate(bx, -(m.floor || 0) * s - 0.1); drawFlatImg(c, 'kmno4_pile', ks); c.restore(); }
    drawBubbles(it, it.bub);
    drawFlatImg(c, it.img, s);
  }
  function drawGasWash(it) { const m = it.m, s = it.s, o = it.spec.opts || {}, hasC = o.color != null || o.content != null; drawFlatLiquid(c, m, s, -it.h * (o.fill ?? 0.45), hasC ? hex(o.color ?? o.content) : WATER, hasC ? 0.62 : 0.36); drawBubbles(it, it.bub); drawFlatImg(c, it.img, s); }
  function drawBeaker(it) {
    const m = it.m, s = it.s, o = it.spec.opts || {}, B = B_cur;
    if (o.fill == null) drawFlatLiquid(c, m, s, -it.h * 0.5, WATER, 0.36);
    else { const R = B.d.rinse, w = R && R.waste === it.id ? B.waste : null, ml = w ? w.mL : 0, fl = (m.floor || 0) * s; // cốc thải: mực theo lượng đã đổ vào, màu hoà
      const k = w ? Math.min(0.8, (0.8 * ml) / ((R && R.wasteMl) || 50)) : o.fill; if (k > 0.004) drawFlatLiquid(c, m, s, -(fl + k * (it.h - fl)), w ? w.hex : WATER, 0.55); }
    const da = typeof o.da === 'function' ? o.da(B) : o.da; /* E22 (05/12, đề 11-01): cốc nước đá (opts.da: true hoặc hàm (B) → true/false): 4 viên đá nổi ở mặt nước */
    if (da) { const fl = (m.floor || 0) * s, y = o.fill == null ? -it.h * 0.5 : -(fl + o.fill * (it.h - fl)), e = it.w * 0.15; [[-0.27, 0.12, 0.2], [-0.07, -0.05, -0.15], [0.13, 0.1, 0.35], [0.3, -0.02, -0.3]].forEach(([dx, dy, r]) => { c.save(); c.translate(dx * it.w, y + dy * e); c.rotate(r); c.fillStyle = 'rgba(236,246,252,0.88)'; c.strokeStyle = 'rgba(120,160,185,0.8)'; c.lineWidth = 0.07; c.beginPath(); c.roundRect(-e / 2, -e / 2, e, e, e * 0.18); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,0.9)'; c.fillRect(-e * 0.3, -e * 0.32, e * 0.22, e * 0.1); c.restore(); }); }
    drawBubbles(it, it.bub); drawFlatImg(c, it.img, s);
  }
  function drawSink(it) {
    drawFlatImg(c, it.img, it.s);
    if (B_cur.sinkFlow && it.m) { const x = (it.m.w * SPOUT[0] - it.m.cx) * it.s, y = (it.m.h * SPOUT[1] - it.m.bottom) * it.s; c.save(); c.strokeStyle = 'rgba(120,175,225,0.85)'; c.lineWidth = 0.35; c.beginPath(); c.moveTo(x, y); c.lineTo(x, -it.h * 0.25); c.stroke(); c.restore(); }
    const tp = B_cur.tap; if (tp && it.m && B_cur.d.rinse && B_cur.d.rinse.sink === it.id) { // nước máy chảy từ miệng vòi tới miệng ống (hoặc xuống lòng chậu)
      const x = (it.m.w * SPOUT[0] - it.m.cx) * it.s, y = (it.m.h * SPOUT[1] - it.m.bottom) * it.s, yb = (typeof tp.to === 'function' ? tp.to() : tp.to) - it.pos.y;
      if (Number.isFinite(y) && Number.isFinite(yb)) {
      c.save(); const g = c.createLinearGradient(0, y, 0, yb); g.addColorStop(0, 'rgba(150,195,235,0.95)'); g.addColorStop(1, 'rgba(120,175,225,0.8)'); c.strokeStyle = g; c.lineCap = 'round';
      c.lineWidth = 0.3; c.beginPath(); c.moveTo(x, y + 0.1); c.lineTo(x + 0.03 * Math.sin(T0 * 31), yb); c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 0.07; c.beginPath(); c.moveTo(x - 0.06, y + 0.2); c.lineTo(x - 0.06, yb - 0.1); c.stroke(); c.restore(); } }
  }
  // Giá sắt: ảnh giá + kẹp vươn từ cán giá tới cổ bình cầu đứng bên phải
  function drawStand(it) {
    drawFlatImg(c, it.img, it.s);
  }
  function drawClampOf(st) {
    const fl = Object.values(st.B.items).find((x) => x.kind === 'sideflask'); if (!fl || !IM.clamp || !META.clamp) return;
    const m = st.m, rodX = st.pos.x + ((m.rodX ?? 741) - m.cx) * st.s, neck = { x: fl.pos.x, y: fl.pos.y - fl.h * 0.72 }, C = META.clamp, dist = neck.x - rodX; if (dist < 2) return;
    // ảnh kẹp: hàm kẹp ở mép trái (tâm hàm ~12% bề ngang), khớp gắn vào cán ở ~88%. Lật ngang để hàm kẹp nằm ở cổ bình bên phải, khớp ở cán giá bên trái
    const cs = dist / ((0.88 - 0.12) * C.w); c.save(); c.translate(rodX + (0.88 * C.w - C.cx) * cs, neck.y + (C.bottom - C.h / 2) * cs); c.scale(-1, 1); drawFlatImg(c, 'clamp', cs); c.restore();
  }
  // Ống dẫn khí giữa hai món (bàn khai pipes): ống thuỷ tinh vẽ bằng mã; khí màu chạy dọc ống theo B.flow
  function outPort(it) {
    if (it.kind === 'sideflask') return P(it, ...PORT.sideflask.out);
    if (it.kind === 'gaswash') return P(it, ...PORT.gaswash.out);
    return { x: it.pos.x + it.w * 0.12, y: it.pos.y - it.h - 0.2, up: true };
  }
  function inPort(it) {
    if (it.kind === 'gaswash') return { ...P(it, ...PORT.gaswash.in), side: true };
    const h = it.home; return { x: it.kind === 'tube' ? h.x : h.x - it.w * 0.12, y: h.y - it.h - 0.2, deep: h.y - it.h * (it.kind === 'jar' ? 0.3 : it.kind === 'tube' ? 0.11 : 0.16) }; // ống cắm vào giữa miệng ống nghiệm, xuống ngập trong 2 mL dung dịch
  }
  function pipePath(a, b) {
    const A = outPort(a), T = inPort(b), pts = [A];
    if (T.side) { const mx = (A.x + T.x) / 2; pts.push({ x: mx, y: A.y }, { x: mx, y: T.y }, T); }
    else {
      const yTop = Math.min(A.y, T.y) - 3;
      if (A.up) pts.push({ x: A.x, y: yTop }); else pts.push({ x: A.x + 1.2, y: A.y }, { x: A.x + 1.2, y: yTop });
      pts.push({ x: T.x, y: yTop }, T, { x: T.x, y: T.deep });
    }
    return pts;
  }
  function strokePath(pts, upto) {
    c.beginPath(); c.moveTo(pts[0].x, pts[0].y); let left = upto;
    for (let i = 1; i < pts.length && left > 0; i++) { const p = pts[i - 1], q = pts[i], d = Math.hypot(q.x - p.x, q.y - p.y), k = Math.min(1, left / Math.max(d, 1e-6)); c.lineTo(p.x + (q.x - p.x) * k, p.y + (q.y - p.y) * k); left -= d; }
    c.stroke();
  }
  function drawPipes(B) {
    const on = B.pipes.filter((p) => p.on && p.a.visible && p.b.visible); if (!on.length) return; // chỉ vẽ đoạn đã nối (B.pipe / pipesOff)
    const paths = on.map((p) => pipePath(p.a, p.b)), lens = paths.map((p) => p.reduce((s, q, i) => s + (i ? Math.hypot(q.x - p[i - 1].x, q.y - p[i - 1].y) : 0), 0)), total = lens.reduce((s, l) => s + l, 0);
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    paths.forEach((p) => { c.strokeStyle = 'rgba(90,104,118,0.55)'; c.lineWidth = 0.62; strokePath(p, 1e9); c.strokeStyle = GLASSTUBE; c.lineWidth = 0.44; strokePath(p, 1e9); });
    if (B.flowK > 0.001) { // khí chạy lần lượt qua từng đoạn ống theo thứ tự nối
      let left = B.flowK * total;
      paths.forEach((p, i) => { const use = Math.min(lens[i], left); left -= use; if (use <= 0) return;
        c.strokeStyle = rgba(B.flowHex, 0.9); c.lineWidth = 0.3; strokePath(p, use);
        c.setLineDash([0.5, 0.7]); c.lineDashOffset = -T0 * 6; c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 0.14; strokePath(p, use); c.setLineDash([]); });
    }
    paths.forEach((p) => { c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 0.08; strokePath(p, 1e9); });
    c.restore();
  }
  // Bộ đo khí của bài mẫu: xi-lanh nằm ngang (pit-tông theo lượng khí), trụ đỡ, nút cao su + ống dẫn từ miệng bình lên vòi xi-lanh. open = 1: nút nhấc khỏi miệng bình.
  const rigPostX = (it) => it.tipX + it.dir * (SYR.full - SYR.tip) * it.s * 0.78;
  function drawPost(it) {
    const px = rigPostX(it);
    if (it.B.d.mode2d?.drawPost?.(c, it, px)) return;
    c.save(); c.strokeStyle = '#8a9099'; c.lineWidth = 0.55; c.beginPath(); c.moveTo(px, -it.host.elev); c.lineTo(px, it.axisY + 1.4); c.stroke(); c.fillStyle = '#6b7178'; c.fillRect(px - 2.2, -it.host.elev - 0.45, 4.4, 0.45); c.restore(); }
  function drawRig(it) {
    const h = it.host, m = it.m, s = it.s, dir = it.dir, axis = it.axisY, tipX = it.tipX;
    const vol = clamp(it.vol || 0, 0, 100), xh = SYR.zero + (SYR.full - SYR.zero) * (vol / 100), dpx = SYR.full - xh;
    if (!it.B.d.mode2d?.drawBarrel?.(c, it, vol)) {
      const ox = tipX - dir * (SYR.tip - m.cx) * s, oy = axis + (m.bottom - SYR.axis) * s;
      const px = rigPostX(it); c.save(); c.lineWidth = 0.35; c.strokeStyle = '#5b6168'; c.beginPath(); c.ellipse(px, axis, 0.5, (SYR.axis - 38) * s * 0.75, 0, 0, 6.3); c.stroke(); c.restore();
      c.save(); c.translate(ox, oy); if (dir < 0) c.scale(-1, 1);
      drawFlatImg(c, it.img, s, { sx: 0, sw: SYR.full });
      for (let x = SYR.full; x < SYR.head[1]; x += SYR.fill[1] - SYR.fill[0]) { c.save(); c.translate((x - SYR.fill[0]) * s, 0); c.beginPath(); c.rect((SYR.fill[0] - m.cx) * s, -m.bottom * s, Math.min(SYR.fill[1] - SYR.fill[0], SYR.head[1] - x) * s, m.h * s); c.clip(); drawFlatImg(c, it.img, s, { sx: SYR.fill[0], sw: SYR.fill[1] - SYR.fill[0] }); c.restore(); }
      drawFlatImg(c, it.img, s, { sx: SYR.flange[0], sw: SYR.flange[1] - SYR.flange[0] });
      if (vol > 0.05) { c.fillStyle = 'rgba(214,232,246,0.35)'; c.fillRect((SYR.zero - m.cx) * s, (SYR.axis - 150 - m.bottom) * s, (xh - SYR.zero) * s, 300 * s); }
      const rw = SYR.rodFill[1] - SYR.rodFill[0], hs = xh + ROD;
      for (let x = xh + (SYR.head[1] - SYR.head[0]); x < hs; x += rw) { c.save(); c.translate((x - SYR.rodFill[0]) * s, 0); c.beginPath(); c.rect((SYR.rodFill[0] - m.cx) * s, -m.bottom * s, Math.min(rw, hs - x) * s, m.h * s); c.clip(); drawFlatImg(c, it.img, s, { sx: SYR.rodFill[0], sw: rw }); c.restore(); }
      c.save(); c.translate((hs - SYR.handle[0]) * s, 0); drawFlatImg(c, it.img, s, { sx: SYR.handle[0], sw: SYR.handle[1] - SYR.handle[0] }); c.restore();
      c.save(); c.translate(-dpx * s, 0); drawFlatImg(c, it.img, s, { sx: SYR.head[0], sw: SYR.head[1] - SYR.head[0] }); c.restore();
      c.restore();
    }
    it.B.d.mode2d?.drawPost?.(c, it, rigPostX(it), true);
    const k = clamp(it.open ?? 1, 0, 1), mo = k > 0.02 ? { x: h.home.x, y: h.home.y - h.h } : { x: h.pos.x, y: h.pos.y - h.h }, nw = h.m && h.m.prof ? (h.m.prof[0][2] - h.m.prof[0][1]) * h.s : 2.2;
    const sx = mo.x + dir * 1.9 * k, sy = mo.y - 3.2 * k, rot = dir * 0.55 * k, sh = 1.5;
    c.save(); c.strokeStyle = RUBBER; c.lineWidth = 0.42; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); const r = 1.6; c.moveTo(sx, sy - sh * 0.9); c.lineTo(sx, axis + r); c.quadraticCurveTo(sx, axis, sx + dir * r, axis); c.lineTo(tipX, axis); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.22)'; c.lineWidth = 0.1; c.stroke(); c.restore();
    if (Number.isFinite(sx) && Number.isFinite(sy) && nw > 0 && Number.isFinite(nw)) { c.save(); c.translate(sx, sy); c.rotate(rot); const rubber = c.createLinearGradient(-nw * .6, 0, nw * .6, 0);
    rubber.addColorStop(0, '#222629'); rubber.addColorStop(.27, '#535658'); rubber.addColorStop(.68, '#383c3e'); rubber.addColorStop(1, '#1d2022');
    c.fillStyle = rubber; c.beginPath(); c.moveTo(-nw * 0.62, -sh); c.lineTo(nw * 0.62, -sh); c.lineTo(nw * 0.47, 0.45); c.lineTo(-nw * 0.47, 0.45); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(-nw * 0.55, -sh, nw * 1.1, 0.22); c.restore(); }
  }
  // Tivi phản ứng (bước "Nhìn vào trong"): phân tử halogen gặp hai ion halide. react: electron đi từ ion sang phân tử, thành ion mới và phân tử mới; không thì bật ra, không đổi.
  function drawTV(it) {
    const w = it.w, h = it.h, sc = it.scene;
    c.save(); c.fillStyle = '#111827'; c.beginPath(); c.roundRect(-w / 2, -h, w, h, 2.2); c.fill();
    const sx = -w / 2 + 1.6, sy = -h + 1.6, sw = w - 3.2, shh = h - 3.2; c.fillStyle = '#17182d'; c.beginPath(); c.roundRect(sx, sy, sw, shh, 1.2); c.fill();
    c.beginPath(); c.roundRect(sx, sy, sw, shh, 1.2); c.clip();
    c.textAlign = 'center'; c.textBaseline = 'middle';
    if (!sc) { c.fillStyle = '#c1c0d6'; c.font = `500 2.2px ${FONT}`; c.fillText('Chọn một cặp chất ở bảng bên phải', 0, sy + shh / 2); c.restore(); return; }
    c.fillStyle = '#f1f5fb'; c.font = `600 2.4px ${FONT}`; { const t = sc.title || '', wd = c.measureText(t).width; if (wd > sw * 0.9) c.font = `600 ${2.4 * (sw * 0.9) / wd}px ${FONT}`; c.fillText(t, 0, sy + 3); }
    const atom = (x, y, r, col, lab) => { c.beginPath(); c.arc(x, y, r, 0, 6.3); const g = c.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, col); g.addColorStop(1, rgba(col, 1, 0.55)); c.fillStyle = g; c.fill(); if (lab) { c.fillStyle = '#0b1020'; c.font = `700 ${r * 0.62}px ${FONT}`; c.fillText(lab, x, y + r * 0.04); } };
    const sym = (t) => String(t || '').replace(/[₀-₉⁰-⁹⁺⁻]/g, ''), A = sym(sc.a), Bs = sym(sc.b), COL = { Cl: '#b5d334', Br: '#d9772b', I: '#7c3aed' }, ca = COL[A] || '#9ca3af', cbc = COL[Bs] || '#9ca3af';
    const p = (it.sceneT % 6) / 6, y = sy + shh * 0.52, ra = 2.6, rb = 3.1, mid = 0;
    const appr = clamp(p / 0.35, 0, 1), react = !!sc.react, after = react && p > 0.55, back = !react && p > 0.45;
    const ax = lerp(-sw * 0.32, mid - 4.2, appr), bx = lerp(sw * 0.32, mid + 4.6, appr);
    if (!after) {
      const sep = back ? lerp(0, 1, clamp((p - 0.45) / 0.3, 0, 1)) : 0, axx = back ? lerp(mid - 4.2, -sw * 0.3, sep) : ax, bxx = back ? lerp(mid + 4.6, sw * 0.3, sep) : bx;
      atom(axx, y - ra * 0.95, ra, ca, A); atom(axx, y + ra * 0.95, ra, ca, A); // phân tử halogen: hai nguyên tử dính nhau
      atom(bxx, y - rb * 1.4, rb, cbc, Bs + '⁻'); atom(bxx, y + rb * 1.4, rb, cbc, Bs + '⁻');
      if (react && p > 0.4) { const q = (p - 0.4) / 0.15; [-1, 1].forEach((sg) => { c.beginPath(); c.arc(lerp(bx, ax, q), y + sg * lerp(rb * 1.4, ra * 0.95, q), 0.6, 0, 6.3); c.fillStyle = '#facc15'; c.fill(); }); } // electron đi từ ion halide sang phân tử halogen
    } else {
      const q = clamp((p - 0.55) / 0.3, 0, 1), prods = (sc.products || []).map((t) => String(t).trim());
      const ionLab = (prods.find((t) => /⁻/.test(t)) || A + '⁻').replace(/^\d+/, ''), molLab = sym((prods.find((t) => !/⁻/.test(t)) || Bs + '₂').replace(/^\d+/, ''));
      atom(lerp(mid - 4.2, -sw * 0.3, q), y - 4.5, ra * 1.05, ca, sym(ionLab) + '⁻'); atom(lerp(mid - 4.2, -sw * 0.3, q), y + 4.5, ra * 1.05, ca, sym(ionLab) + '⁻');
      atom(lerp(mid + 4.6, sw * 0.28, q), y - rb * 0.9, rb * 0.92, cbc, molLab); atom(lerp(mid + 4.6, sw * 0.28, q), y + rb * 0.9, rb * 0.92, cbc, molLab);
    }
    const fit = (t, size, weight, y) => { let f = size; c.font = `${weight} ${f}px ${FONT}`; const wd = c.measureText(t).width; if (wd > sw * 0.9) { f *= (sw * 0.9) / wd; c.font = `${weight} ${f}px ${FONT}`; } c.fillText(t, 0, y); };
    if (sc.note) { c.fillStyle = '#c1c0d6'; fit(sc.note, 1.9, 500, sy + shh - 2.6); }
    c.restore();
  }
  // Kệ xếp hạng: hai chân, mặt kệ chia ô, chữ của từng ô trên mặt trước kệ; xếp đúng (B.switch) thì mặt kệ sáng lime
  function drawShelf(it) {
    const w = it.w, h = it.h, n = it.K.labels.length, cw = w / n, bh = 1.6;
    c.save(); c.fillStyle = '#8a9099'; c.fillRect(-w / 2 + 1, -h, 0.8, h); c.fillRect(w / 2 - 1.8, -h, 0.8, h);
    c.fillStyle = it.on ? '#c1ff24' : '#f1f5f9'; c.strokeStyle = it.on ? '#14624f' : '#94a3b8'; c.lineWidth = 0.15; c.beginPath(); c.roundRect(-w / 2, -h, w, bh, 0.3); c.fill(); c.stroke();
    c.fillStyle = '#0f172a'; c.textAlign = 'center'; c.textBaseline = 'middle';
    it.K.labels.forEach((t, i) => { let f = 1.05; c.font = `700 ${f}px ${FONT}`; const wd = c.measureText(t).width; if (wd > cw * 0.86) { f *= (cw * 0.86) / wd; c.font = `700 ${f}px ${FONT}`; } c.fillText(t, -w / 2 + cw * (i + 0.5), -h + bh / 2); if (i) { c.fillStyle = '#94a3b8'; c.fillRect(-w / 2 + cw * i - 0.06, -h + 0.15, 0.12, bh - 0.3); c.fillStyle = '#0f172a'; } });
    c.restore();
  }
  // Kệ hoá chất (ảnh LAB-018, phương án A chủ chọn 03/12: thép men trắng hai tầng, ba trụ, tấm ổ điện). Gốc ở chân kệ giữa bề ngang.
  // 5 dải dọc: tấm trên (giữ tỉ lệ) · khoảng hở (co giãn cho tấm trên nằm ngay trên đỉnh chai) · tấm dưới + tấm ổ điện (giữ tỉ lệ) · chân (co giãn cho mặt kệ cao it.seat) · bàn chân.
  // 5 cột ngang: trụ trái · nhịp trái (giãn) · trụ giữa · nhịp phải (giãn) · trụ phải. Trả dải [hàng ảnh đầu, cuối, y đích, cao đích] và vài mốc (cm, so với chân).
  function keHang(it) {
    const m = it.m, s = it.s, px = m.w / 1800 /* ảnh kệ 4K (3600) thì các khoảng đệm điểm ảnh nhân theo; ảnh 1800 cũ px = 1 */, r1 = m.railY[1] + 4 * px, r2 = m.shelfY - 4 * px, r3 = m.boardB ? m.boardB + 4 * px : Math.min(m.bottom - 40 * px, m.lipY + 80 * px), r4 = m.bottom - 30 * px;
    const hTop = (r1 - m.top) * s, hBoard = (r3 - r2) * s, hFoot = (m.bottom + 1 - r4) * s, seat = it.seat ?? (m.bottom - m.seatY) * s;
    const hLeg = Math.max(0.2, seat - hFoot - (r3 - m.seatY) * s), yBoard = -(hFoot + hLeg + hBoard), hMid = Math.max(0.1, it.h - hTop + yBoard);
    const bang = [[m.top, r1, -it.h, hTop], [r1, r2, -it.h + hTop, hMid], [r2, r3, yBoard, hBoard], [r3, r4, -(hFoot + hLeg), hLeg], [r4, m.bottom + 1, -hFoot, hFoot]];
    const yRow = (row) => yBoard + (row - r2) * s; /* hàng ảnh trong dải tấm kệ → y đích */
    return { bang, matKe: yRow(m.seatY), giaGo: yRow(m.lipY), ke: yRow(m.shelfY), thanh: [-it.h + (m.railY[0] - m.top) * s, -it.h + (m.railY[1] - m.top) * s] };
  }
  /* cột ngang của kệ: [cột ảnh đầu, cuối, x đích, rộng đích]; kệ có trụ giữa (cpL, cpR) thì trụ giữa đứng ở it.tru (khe giữa hai trạm), hai nhịp giãn theo đó */
  function keCot(it) {
    const m = it.m, s = it.s, wl = (m.capL - m.left) * s, wr = (m.right + 1 - m.capR) * s;
    if (!m.cpL) return [[m.left, m.capL, -it.w / 2, wl], [m.capL, m.capR, -it.w / 2 + wl, Math.max(0.1, it.w - wl - wr)], [m.capR, m.right + 1, it.w / 2 - wr, wr]];
    const wc = (m.cpR - m.cpL) * s, t = it.tru || 0, a = Math.max(0.1, t - wc / 2 - (-it.w / 2 + wl)), b = Math.max(0.1, it.w / 2 - wr - (t + wc / 2));
    return [[m.left, m.capL, -it.w / 2, wl], [m.capL, m.cpL, -it.w / 2 + wl, a], [m.cpL, m.cpR, t - wc / 2, wc], [m.cpR, m.capR, t + wc / 2, b], [m.capR, m.right + 1, it.w / 2 - wr, wr]];
  }
  function drawKe(it) {
    const im = IM[it.img], K = keHang(it), { bang } = K, cot = keCot(it), m = it.m;
    // BÓNG ĐỔ (chủ 03/12: "vật liệu 2d có đổ bóng để tạo cảm giác 3d"). 04/12 chủ "cắt asset kiểu đéo gì đây": bản trước tô khối chữ nhật màu tường sau ảnh để đổ bóng,
    // ảnh kệ có phối cảnh và chỗ trong suốt (góc tấm trên vát, tầng dưới thụt vào, chân sau ngắn hơn) nên khối lộ ra thành mảng sáng quanh kệ.
    // Nay: ghép các mảnh ảnh kệ lên một canvas phụ cùng phép biến đổi, rồi vẽ canvas phụ một lần có bóng: bóng theo đúng hình bóng của ảnh, không mảnh nào đổ bóng lên mảnh kế bên.
    const T = c.getTransform(); if (!keOff) keOff = document.createElement('canvas'); if (keOff.width !== cv.width || keOff.height !== cv.height) { keOff.width = cv.width; keOff.height = cv.height; }
    const o = keOff.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, keOff.width, keOff.height); o.setTransform(T); o.imageSmoothingEnabled = true; o.imageSmoothingQuality = 'high';
    const ve = (c0, c1, q0, q1, dx, y, dw, h) => o.drawImage(im, c0, q0, c1 - c0, q1 - q0, dx - 0.02, y - 0.02, dw + 0.04, h + 0.04);
    if (KE_SVG) { /* SVG dựng theo đúng cỡ kệ này: rộng it.w, cao it.h, mặt kệ K.matKe */
      const g = { w: it.w, h: it.h, matKe: K.matKe } /* kệ gỗ theo mẫu LAB-018: không trụ giữa */, k = Math.hypot(T.a, T.b), sv = anhKeGo(g, (it.w + 1) * k, (it.h + 1) * k, () => draw());
      if (sv) o.drawImage(sv, -it.w / 2 - 0.5, -it.h - 0.5, it.w + 1, it.h + 1);
    }
    /* TẤM Ổ ĐIỆN không kéo giãn (chủ 03/12 "cắt lỗi cả bàn kệ": nhịp hẹp ổ cắm bị ép, nhịp rộng bị kéo to): mỗi nhịp vẽ đầu trái (công tắc) + đầu phải nguyên cỡ,
       giữa lặp từng ổ cắm (meta oCam, đo ở tools/flat_prep_018.py), bước co giãn ít để vừa nhịp; mọi nhịp lấy cùng một mẫu ảnh nhịp trái nên ổ cắm hai nhịp bằng nhau */
    const oc = m.oCam, pT = m.lipY + 3, nhip = (c0) => oc && (c0 === m.capL || c0 === m.cpR);
    const tamOD = (dx, dw, y, h, q0, q1) => {
      const s = it.s, e1 = (oc[0] - m.capL) * s, e2 = ((m.cpL || m.capR) - oc[2]) * s, u = oc[1] * s, giua = dw - e1 - e2;
      if (giua < u * 0.6) { ve(m.capL, m.cpL || m.capR, q0, q1, dx, y, dw, h); return; }
      const n = Math.max(1, Math.round(giua / u)), uw = giua / n;
      ve(m.capL, oc[0], q0, q1, dx, y, e1, h); for (let i = 0; i < n; i++) ve(oc[0], oc[0] + oc[1], q0, q1, dx + e1 + i * uw, y, uw, h); ve(oc[2], m.cpL || m.capR, q0, q1, dx + dw - e2, y, e2, h);
    };
    if (!KE_SVG) cot.forEach(([c0, c1, dx, dw]) => bang.forEach(([q0, q1, y, h], bi) => {
      if (bi !== 2 || !nhip(c0)) return ve(c0, c1, q0, q1, dx, y, dw, h);
      const hA = (pT - q0) * it.s; ve(c0, c1, q0, pT, dx, y, dw, hA); /* mặt tấm kệ + gờ: đều màu, kéo giãn được */
      if (!PHONG_MOI_2D) tamOD(dx, dw, y + hA, h - hA, pT, q1); /* phong cách mới: kệ trơn, không tấm ổ điện (chủ 04/12 "k chỉ đơn thuần là 1 cái kệ thôi") */
    }));
    if (it.dai) { o.save(); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-atop'; o.fillStyle = PHONG_THUC_2D ? 'rgba(214,230,228,0.2)' : 'rgba(244,236,222,0.28)'; o.fillRect(0, 0, keOff.width, keOff.height); o.restore(); } /* kệ dài đứng sau trạm: nhạt nhẹ về màu tường như lớp xa (phối cảnh không khí), trạm phía trước đọc rõ */
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.shadowColor = PHONG_MOI_2D ? 'rgba(96,74,46,0.16)' : 'rgba(24,30,40,0.30)'; c.shadowBlur = Math.max(6, cv.width * 0.009); c.shadowOffsetY = Math.max(2, cv.width * 0.003); c.drawImage(keOff, 0, 0); c.restore();
  }
  let keOff = null; /* canvas phụ ghép ảnh kệ (drawKe) */
  let B_cur = null;
  function drawItem(it) {
    if (!it.visible) return;
    if (it.kind === 'gasrig') { if (it.host && it.m) drawRig(it); return; }
    placeItem(it, () => {
      if (ho.draw(it)) return; /* họ đợt 06 */
      if (ho7.draw(it)) return; /* họ đợt 07 */
      if (hoNt.draw(it)) return; /* BM_05: họ nguyên tử */
      if (B_cur.vessel[it.id]) { drawVessel(B_cur.vessel[it.id]); ho7.veNoi(B_cur.vessel[it.id]); return; } /* G5: mẩu kim loại nổi */
      if (it.toolImage) {
        const { m, s } = it;
        c.drawImage(it.toolImage, -m.cx*s, -m.bottom*s, m.w*s, m.h*s);
        if (m.lcd) lcdText(it, fmt(it.time || 0, 1), 's');
        if (m.pilot && it.temp > 25) {
          c.fillStyle = '#ff8d35'; c.beginPath();
          c.arc((m.pilot[0]-m.cx)*s,(m.pilot[1]-m.bottom)*s,.27,0,Math.PI*2); c.fill();
        }
        return;
      }
      if (it.screenCanvas) {
        c.fillStyle = '#17182d';
        c.fillRect(-it.w / 2, -it.h, it.w, it.h);
        c.drawImage(it.screenCanvas, -it.h / 2, -it.h, it.h, it.h);
        return;
      }
      if (it.K.tv) return drawTV(it);
      if (it.K.shelf) return drawShelf(it);
      if (it.K.ke && it.m && IM[it.img] && it.m.seatY != null) return drawKe(it);
      if (it.kind === 'xpaper') return drawXPaper(it);
      if (!it.img) return placeholder(it);
      if (it.K.label) return drawBottleLike(it);
      switch (it.kind) {
        case 'cylinder': return drawCylinder(it);
        case 'dish': return drawDish(it);
        case 'hood': return drawHood(it);
        case 'gasmeter': return drawMeter(it);
        case 'dropfunnel': return drawFunnel(it);
        case 'sideflask': return drawSideFlask(it);
        case 'gaswash': return drawGasWash(it);
        case 'beaker': return drawBeaker(it);
        case 'sink': return drawSink(it);
        case 'stand': return drawStand(it);
        case 'spatula': if (it.cup && !it.pos.rot && Math.abs(it.pos.x - it.home.x) < 0.01 && Math.abs(it.pos.y - it.home.y) < 0.01) return drawSpoonCup(it); drawFlatImg(c, it.img, it.s); if (it.powder) { c.fillStyle = it.powderHex || '#1c1c1e'; c.beginPath(); c.ellipse(0, -it.h * 0.94, 0.55, 0.3, 0, 0, 6.3); c.fill(); if (it.powderHex) { c.strokeStyle = rgba(it.powderHex, 0.9, 0.7); c.lineWidth = 0.04; c.stroke(); } } return;
        case 'tongs': case 'rod': return drawTongs(it); /* đũa (E25) nằm ngang lúc nghỉ như kẹp gắp, dựng thẳng (it.up) lúc khuấy */
        default: break;
      }
      drawFlatImg(c, it.img, it.s, { flip: !!it.flip });
      if (it.kind === 'timer') lcdText(it, fmt(it.time || 0, 1), 's');
      if (it.kind === 'thermo' && it.m) { /* E25 + BM_04 (mục 21) + BM_06 (M05a): cột đỏ theo it.temp; trên cốc xốp đục (yDoc) dải đọc 0–70 °C + vạch chia nhô rõ trên mặt nắp */
        const m = it.m, s = it.s, tp = it.temp ?? 25; if (tp > (it.tMax || 100) + 5) it.tMax = 250; else if (tp <= 35) it.tMax = 100;
        const w = Math.max(0.1, 0.12 * (m.body || m.w) * s);
        if (it.yDoc) {
          const [y0, y1] = it.yDoc, k = clamp(tp / 70, 0, 1), yTop = -(y0 + (y1 - y0) * k);
          c.fillStyle = 'rgba(255,255,255,0.86)'; c.fillRect(-w * 1.65, -y1 - 0.15, w * 3.3, y1 - y0 + 0.3);
          c.fillStyle = '#d62f2f'; c.fillRect(-w * 0.55, yTop, w * 1.1, Math.max(0.18, -y0 - yTop + 0.12));
          c.strokeStyle = 'rgba(30,41,59,0.72)'; c.lineWidth = 0.045;
          for (let d = 0; d <= 70; d += 10) { const yy = -(y0 + ((y1 - y0) * d) / 70), lon = d % 20 === 0; c.beginPath(); c.moveTo(w * 0.55, yy); c.lineTo(w * (lon ? 1.55 : 1.15), yy); c.stroke(); }
        } else {
          const yb = (m.bulbTop ?? m.bottom - 0.072 * (m.bottom - m.top)) - m.bottom, yt = (m.scaleTop ?? m.top + 0.05 * (m.bottom - m.top)) - m.bottom, k = clamp(tp / (it.tMax || 100), 0, 1);
          c.fillStyle = '#d62f2f'; c.fillRect(-w / 2, (yb + (yt - yb) * k) * s, w, (yb - (yb + (yt - yb) * k)) * s + 0.15);
        }
        if (it.nutCo07) { c.fillStyle = '#2b2f35'; c.beginPath(); c.moveTo(-1.05, -it.nutCo07 - 0.65); c.lineTo(1.05, -it.nutCo07 - 0.65); c.lineTo(0.85, -it.nutCo07 + 0.65); c.lineTo(-0.85, -it.nutCo07 + 0.65); c.closePath(); c.fill(); }
      }
      if (it.kind === 'balance') { const v = it.value ?? 0, dg = Math.max((it.spec.opts && it.spec.opts.digits) || 2, Math.abs(Math.round(v * 100) - v * 100) > 5e-4 ? 4 : 2); lcdText(it, fmt(v, dg), 'g'); }
      if (it.kind === 'lamp') {
        if (it.lit) { /* BM_06 (M06a): vẽ ngọn lửa 3 lớp source-over rõ trên cả nền gạch trắng lẫn tủ hút (bỏ composite screen bị trắng vô hình) */
          const fh = 2.55 * (1 + 0.055 * Math.sin(T0 * 23)), sw = 0.07 * Math.sin(T0 * 17), yB = -it.h + 0.12;
          c.save();
          const ngon = (w, h, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(-w, yB); c.quadraticCurveTo(-w * 1.12, yB - h * 0.46, sw, yB - h); c.quadraticCurveTo(w * 1.12, yB - h * 0.46, w, yB); c.closePath(); c.fill(); };
          ngon(0.62, fh, 'rgba(234,104,16,0.88)'); ngon(0.42, fh * 0.78, 'rgba(255,208,46,0.95)'); ngon(0.22, fh * 0.42, 'rgba(96,178,255,0.88)');
          c.restore();
        } else { /* đèn tắt: đậy nắp chụp thuỷ tinh trên đầu bấc như khối 3D capOn() */
          const yC = -it.h + 1.05; c.save(); c.fillStyle = 'rgba(218,230,238,0.82)'; c.strokeStyle = 'rgba(71,85,105,0.78)'; c.lineWidth = 0.08;
          c.beginPath(); c.moveTo(-0.82, yC); c.lineTo(-0.68, yC - 1.55); c.quadraticCurveTo(0, yC - 1.85, 0.68, yC - 1.55); c.lineTo(0.82, yC); c.closePath(); c.fill(); c.stroke();
          c.beginPath(); c.arc(0, yC - 1.82, 0.2, 0, 6.3); c.fill(); c.stroke(); c.restore();
        }
      }
      if (it.kind === 'hotplate' && (it.temp || 25) > 26) { /* BM_06 (M06b): mâm nhiệt đỏ cam + đèn báo nhiệt sáng rõ khi bếp đang đun */
        const ym = it.m && it.m.deck ? (it.m.deck[1] - it.m.bottom) * it.s : -it.h * 0.72;
        c.save(); c.fillStyle = 'rgba(239,68,28,0.62)'; c.beginPath(); c.roundRect(-it.w * 0.33, ym - 0.18, it.w * 0.66, 0.42, 0.16); c.fill();
        c.fillStyle = '#ff3b1f'; c.beginPath(); c.arc(it.w * 0.26, -it.h * 0.28, 0.28, 0, 6.3); c.fill(); c.restore();
      }
    });
  }
  /* GIẤY CHỮ X (03/12, lỗi 1b): nhìn chính diện, tờ giấy nằm dưới bình chỉ còn một vạch, hiện tượng "chữ X mất" không đọc được. Vẽ HÌNH CHIẾU tờ giấy như nhìn chếch xuống
     (hình thang trên dải mặt bàn, mép sau khuất dưới đáy bình, mép trước chìa ra phía người xem) với chữ X đen; chữ X mờ dần theo độ đục của dung dịch trong bình đứng
     trên giấy (cùng trạm), như nhìn xuyên dung dịch từ trên xuống. 3D thấy giấy thật dưới bình. */
  function drawXPaper(it) {
    const W = it.w, B = B_cur, v = Object.values(B.vessel).find((q) => q.item.spec.tram != null && q.item.spec.tram === it.spec.tram && q.item.visible), y0 = -0.6, y1 = 3.2;
    const duc = v && v.fill > 0.05 ? clamp(v.tintK, 0, 1) : 0, a = 1 - 0.93 * duc;
    c.save(); c.beginPath(); c.moveTo(-W * 0.44, y0); c.lineTo(W * 0.44, y0); c.lineTo(W * 0.5, y1); c.lineTo(-W * 0.5, y1); c.closePath();
    c.fillStyle = '#f6f4ee'; c.fill(); c.strokeStyle = 'rgba(40,46,54,0.35)'; c.lineWidth = 0.06; c.stroke();
    if ((it.spec.opts || {}).trang) { c.restore(); return; } /* đợt 06 G1: giấy trắng lót dưới bình chuẩn độ (opts.trang), không chữ X, như 3D makeXPaper({ trang }) */
    if (v && duc > 0) { c.fillStyle = rgba(v.tintC, 0.55 * duc); c.fill(); } /* lớp dung dịch đục phủ lên tờ giấy */
    c.strokeStyle = `rgba(18,20,24,${a.toFixed(3)})`; c.lineWidth = 0.55; c.lineCap = 'round'; c.beginPath();
    c.moveTo(-W * 0.3, y0 + 0.5); c.lineTo(W * 0.32, y1 - 0.45); c.moveTo(W * 0.3, y0 + 0.5); c.lineTo(-W * 0.32, y1 - 0.45); c.stroke(); c.restore();
  }
  /* Kẹp gắp: nằm ngang trên bàn lúc nghỉ (đầu gắp bên phải, như 3D), dựng thẳng lúc gắp (đầu gắp ở it.pos) */
  function drawTongs(it) {
    if (it.up) return drawFlatImg(c, it.img, it.s);
    c.save(); c.translate(it.uh / 2, -it.uw / 2 - 0.05); c.rotate(-Math.PI / 2); drawFlatImg(c, it.img, it.s); c.restore();
  }
  /* Thìa nghỉ cắm trong một cốc thuỷ tinh khô (chủ 21/11 "thìa k ai để ở bàn cả"; 3D đã có cốc này): lỗi 4b, 2D thiếu cốc */
  function drawSpoonCup(it) {
    const k = 'beaker', m = META[k]; if (!m || !IM[k]) return drawFlatImg(c, it.img, it.s);
    const cs = it.cup / (m.bottom - m.top); c.save(); c.translate(0.6, -0.15); c.rotate(-0.22); drawFlatImg(c, it.img, it.s); c.restore(); drawFlatImg(c, k, cs);
  }
  /* Kẹp gỗ của giá kẹp (lỗi 2c): ôm ống ở độ cao opts.y gần miệng ống, cán kéo sang trụ giá sắt; ống được mang đi rửa thì kẹp vẫn ở chỗ */
  function drawKepGo(B, it) {
    const m = META.holder, L = B.boCuc; if (m && IM.holder && it.kep06) { const sh = 10 / m.w; c.drawImage(IM.holder, it.kep06.x - m.jaw[0] * sh, it.kep06.y - m.jaw[1] * sh, m.w * sh, m.h * sh); return; } /* đợt 06: tay kẹp ôm thân buret / cột */
    const ong = L && Object.values(B.items).find((q) => B.vessel[q.id] && L.cot[q.id] === L.cot[it.id]); if (!m || !IM.holder || !ong) return;
    const sh = 10 / m.w, yc = it.home.y - ((it.spec.opts || {}).y || 2.6) * 10, x = ong.home.x;
    c.drawImage(IM.holder, x - m.jaw[0] * sh, yc - m.jaw[1] * sh, m.w * sh, m.h * sh);
  }
  function drawStream(B) { const st = B.stream; if (!st) return; const yb = st.to.surfaceY(); c.save(); c.strokeStyle = rgba(st.color, 0.85); c.lineWidth = st.w; c.lineCap = 'round'; c.beginPath(); c.moveTo(st.x, st.y); c.lineTo(st.x + 0.05 * Math.sin(T0 * 30), Math.max(st.y + 0.2, yb)); c.stroke(); c.restore(); }
  // Các dòng chảy rời (đổ vào cốc thải, đổ nước đi, tia bình tia): mỗi dòng từ (x0, y0) tới (x1, y1), số hoặc hàm; arc: dòng cong như tia nước
  function drawStreams(B) {
    const f = (v) => (typeof v === 'function' ? v() : v);
    B.streams.forEach((st) => { const x0 = f(st.x0), y0 = f(st.y0), x1 = f(st.x1), y1 = Math.max(y0 + 0.1, f(st.y1)); c.save(); c.strokeStyle = rgba(st.col, 0.85, 0.95); c.lineWidth = st.w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0);
      if (st.arc) c.quadraticCurveTo((x0 + x1) / 2, Math.min(y0, y1) - st.arc, x1, y1); else c.quadraticCurveTo(x0 + (x1 - x0) * 0.2, (y0 + y1) / 2, x1 + 0.03 * Math.sin(T0 * 29), y1); c.stroke(); c.restore(); });
  }
  function drawDrops(B) {
    B.drops.forEach((d) => { const y = d.to ? lerp(d.y0, d.to.surfaceY(), d.k) : d.y; c.save(); c.fillStyle = d.col ? rgba(d.col, 0.95, 0.92) : 'rgba(170,200,225,0.95)'; c.strokeStyle = 'rgba(40,60,80,0.45)'; c.lineWidth = 0.03;
      c.beginPath(); c.moveTo(d.x, y - 0.3); c.quadraticCurveTo(d.x + 0.16, y - 0.02, d.x, y + 0.13); c.quadraticCurveTo(d.x - 0.16, y - 0.02, d.x, y - 0.3); c.fill(); c.stroke(); c.restore(); }); // giọt hình hạt, đúng màu thuốc thử
    // phễu nhỏ giọt đang mở: giọt HCl đặc rơi từ cuống xuống bình cầu
    Object.values(B.items).forEach((it) => { if (it.kind !== 'dropfunnel' || !it.on || !it.m) return; const tip = { x: it.pos.x, y: it.pos.y }, fl = Object.values(B.items).find((x) => x.kind === 'sideflask'), yb = fl ? fl.pos.y - (fl.m.floor || 0) * fl.s - 2 : tip.y + 6;
      for (let k = 0; k < 2; k++) { const ph = (T0 * 1.6 + k * 0.5) % 1; c.save(); c.fillStyle = 'rgba(200,214,190,0.95)'; c.beginPath(); c.ellipse(tip.x, lerp(tip.y + 0.2, yb, ph), 0.16, 0.24, 0, 0, 6.3); c.fill(); c.restore(); } });
  }
  function ringsOn(B) {
    const on = new Set();
    if (hands && active === B.id && !B.seq.busy() && B.d.steps && B.d.steps.length) {
      if (daXongLuot(B)) { if (B.d.rinse) on.add(B.d.rinse.sink); }
      else if (!B.run) { const n = nextStep(B); if (n) (n.ring || n.items || [n.item, ...(n.options || []).map((o) => o.item)]).filter(Boolean).forEach((id) => on.add(id)); }
    }
    Object.keys(B.pulse).forEach((id) => on.add(id));
    return on;
  }
  function drawRings(B) {
    const on = ringsOn(B), col = B.d.color || '#6254f4';
    on.forEach((id) => { const it = B.items[id]; if (!it || !it.visible || !it.touch || it.K.backdrop) return; const pulse = B.pulse[id] ? 0.5 + 0.5 * Math.sin(T0 * 9) : 0.55 + 0.25 * Math.sin(T0 * 4);
      c.save(); c.strokeStyle = rgba(col, 0.35 + 0.5 * pulse); c.lineWidth = 0.32; c.beginPath(); c.ellipse(it.home.x, it.home.y + 0.35, (it.L + it.R) * 0.5 + 0.9, 0.8, 0, 0, 6.3); c.stroke(); c.restore(); });
    // tủ hút đến lượt (bật quạt): khung sáng quanh đèn công tắc
    const hood = Object.values(B.items).find((it) => it.K.backdrop && on.has(it.id));
    if (hood) { const m = hood.m, x = hood.pos.x + (m.w * HOOD.lamp[0] - m.cx) * hood.s, y = hood.pos.y + (m.h * HOOD.lamp[1] - m.bottom) * (hood.sy || hood.s); c.save(); c.strokeStyle = rgba(col, 0.6 + 0.3 * Math.sin(T0 * 4)); c.lineWidth = 0.35; c.beginPath(); c.arc(x, y + 1.5, 3, 0, 6.3); c.stroke(); c.restore(); }
  }
  // NHÃN theo điểm ảnh màn hình. Món đứng trên bàn có nhãn ở dải mặt trước bàn (dưới chân món); xi-lanh, ống nghiệm trên giá, tủ hút có nhãn phía trên món.
  // Nhãn trùng chỗ nhau thì xuống (hoặc lên) hàng. Đường mảnh nối nhãn với chân món.
  const highTag = (it) => it.kind === 'gasrig' || it.kind === 'tube' || it.K.backdrop;
  function drawTags(B, V, dpr, obs = []) {
    const boxes = []; if (!names) return boxes;
    // Số hàng nhãn có hạn theo chiều cao khung (màn hẹp, khung thấp): nhãn của món đến lượt và món vừa XONG được xếp trước, nhãn không còn hàng thì không vẽ
    const narrow = V.rw < 620 * dpr, fs = (narrow ? 11 : 12) * dpr, padX = (narrow ? 6 : 8) * dpr, th = (narrow ? 20 : 22) * dpr, gapR = 4 * dpr, col = B.d.color || '#6254f4', toS = (x, y) => [V.OX + x * V.SC, V.OY + y * V.SC];
    // số hàng dải trước bàn theo chỗ còn lại dưới mặt bàn (cận cảnh: mặt bàn ở thấp, ít hàng hoặc không hàng nào)
    const lowFit = Math.floor((V.rh * 0.3 - 10 * dpr) / (th + gapR)), lowMax = B.zoomK > 0.01 ? clamp(Math.min(lowFit, Math.floor((V.ry + V.rh - V.OY - 12 * dpr) / (th + gapR))), 0, 6) : clamp(lowFit, 1, 6), highMax = clamp(Math.floor((V.rh * 0.24) / (th + gapR)), 1, 5), rows = Array.from({ length: lowMax }, () => []), up = [], hot = ringsOn(B);
    c.font = `600 ${fs}px ${FONT}`;
    const lst = Object.values(B.items).filter((it) => it.visible && it.spec.tag && !it.K.tv && (B.d.mode2d?.showTag?.(it, hot) ?? true)).map((it) => {
      const text = B.shown[it.id] ?? it.spec.tag, w = c.measureText(text).width + padX * 2;
      const [ax, ay] = it.kind === 'gasrig' ? toS(it.tipX + it.dir * (SYR.full - SYR.tip) * it.s * 0.5, it.axisY - 2.4) : it.K.backdrop ? toS(it.home.x, it.home.y - (it.lopTu ? it.h * (1 - HOOD.y0) : it.h)) : highTag(it) ? toS(it.pos.x, it.pos.y - it.h - 0.6) : toS(it.placed || it.out ? it.pos.x : it.home.x, 0);
      return { it, text, w, ax, ay, high: highTag(it), pri: it.done || it.pop > 0 ? 0 : hot.has(it.id) ? 1 : 2 };
    }).sort((a, b) => a.pri - b.pri || a.ax - b.ax);
    const free = (row, l, r) => row.every(([a, b]) => r + 4 * dpr < a || l - 4 * dpr > b);
    const clear = (l, r, y) => obs.every((o) => r + 3 * dpr < o.l || l - 3 * dpr > o.r || y + th + 2 * dpr < o.t || y - 2 * dpr > o.b); // không đè ống hút, bộ đếm
    const inView = (t) => t.ax >= V.rx - 2 && t.ax <= V.rx + V.rw + 2 && t.ay >= V.ry - 2 && t.ay <= V.ry + V.rh + 2;
    const X0 = V.rx + 2, X1 = V.rx + V.rw - 2;
    lst.forEach((t) => {
      const l = clamp(t.ax - t.w / 2, X0, Math.max(X0, X1 - t.w)), r = l + t.w; let y;
      if (!inView(t) || (B.rinsing && (Math.abs(t.it.pos.x - t.it.home.x) > 0.05 || Math.abs(t.it.pos.y - t.it.home.y) > 0.05 || t.it.flip))) { t.skip = true; return; } // món ngoài khung (cận cảnh), món đang được mang đi rửa: không nhãn
      if (t.high) { const yk = (k) => t.ay - th - 4 * dpr - k * (th + gapR); let k = 0; while (k < highMax && yk(k) >= V.ry + 2 && !(free(up.filter((u) => u[2] === k), l, r) && clear(l, r, yk(k)))) k++; if (k < highMax && yk(k) < V.ry + 2) k = highMax; if (k >= highMax) { t.skip = true; return; } up.push([l, r, k]); y = yk(k); }
      else { // dải trước bàn: thử ngay dưới chân món, rồi lệch trái phải nửa nhãn, một nhãn; hết chỗ mới xuống hàng
        let k = 0, ll = null;
        for (; k < rows.length && ll == null; k++) for (const off of [0, -0.55, 0.55, -1.1, 1.1]) { const a = clamp(t.ax - t.w / 2 + off * t.w, X0, Math.max(X0, X1 - t.w)); if (free(rows[k], a, a + t.w) && clear(a, a + t.w, t.ay + 10 * dpr + k * (th + gapR))) { ll = a; break; } }
        if (ll == null) { t.skip = true; return; } k--; rows[k].push([ll, ll + t.w]); t.l = ll; t.y = t.ay + 10 * dpr + k * (th + gapR); return; }
      t.l = l; t.y = y;
    });
    lst.filter((t) => !t.skip).forEach((t) => {
      const done = t.it.done, pop = t.it.pop > 0 ? 1 + 0.08 * Math.sin(t.it.pop * 12) : 1;
      c.save(); c.strokeStyle = rgba(done ? '#14624f' : col, 0.55); c.lineWidth = 1 * dpr; c.beginPath(); if (t.high) { c.moveTo(t.l + t.w / 2, t.y + th); c.lineTo(t.ax, t.ay); } else { c.moveTo(t.l + t.w / 2, t.y); c.lineTo(t.ax, t.ay + 2 * dpr); } if (t.it.kind !== 'gasrig') c.stroke(); c.restore();
      c.save(); c.translate(t.l + t.w / 2, t.y + th / 2); c.scale(pop, pop);
      c.fillStyle = done ? '#c1ff24' : 'rgba(255,255,255,0.95)'; c.strokeStyle = done ? '#14624f' : rgba(col, 0.75); c.lineWidth = 1.2 * dpr; c.beginPath(); c.roundRect(-t.w / 2, -th / 2, t.w, th, th / 2); c.fill(); c.stroke();
      c.fillStyle = done ? '#102839' : '#14223a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t.text, 0, 0.5 * dpr); c.restore();
      boxes.push({ id: t.it.id, l: t.l, t: t.y, r: t.l + t.w, b: t.y + th, touch: t.it.touch });
    });
    B.tagRows = { low: rows.filter((r) => r.length).length, high: up.length ? Math.max(...up.map((u) => u[2])) + 1 : 0 };
    return boxes;
  }
  // Vẽ MỘT bàn vào khung R (điểm ảnh canvas): tường, mặt bàn, dụng cụ, ống dẫn, nhãn. tags = false: ảnh nhỏ (xem cả phòng, snapshot)
  // CẢNH TỰ VẼ (27/11, bài sa bàn không có ảnh dụng cụ sẵn): bàn khai scene2d = { attach(B), draw(c, B, R, info), hit(sx, sy, B) } thì cả phần hình của bàn do scene2d vẽ
  // (sơ đồ nhà máy, mặt cắt lò…) và tự bắt chạm (hit trả về id món). Việc, lời nhắc, lần chạy, nút sinh đôi vẫn do bộ máy này lo như mọi bàn. Bàn không khai thì như cũ.
  function drawBench(B, R, { tags = true, dpr = 1 } = {}) {
    B_cur = B;
    if (B.d.scene2d) { /* phóng to 5.20 cho cảnh tự vẽ (06/12, chủ: "bản 2d đang k zoom to nhỏ đc à"): cảnh nhận khung đã phóng (R'), canh hình theo R' như khung chuẩn nên đồ vật phóng theo, chip giữ cỡ chữ;
      info.vis = khung thật đang thấy, để cảnh đặt chip và đo tấm nổi trong phần nhìn thấy */
      UZ.R = R; const k = UZ.k, px = R.x + R.w / 2, py = R.y + R.h / 2, Rz = k > 1.001 ? (uzKep(), { x: px + (R.x - px) * k + UZ.x, y: py + (R.y - py) * k + UZ.y, w: R.w * k, h: R.h * k }) : R;
      c.save(); c.beginPath(); c.rect(R.x, R.y, R.w, R.h); c.clip(); B.d.scene2d.draw(c, B, Rz, { dpr, t: T0, names, tags, vis: R, zoom: k }); c.restore(); B.view = { SC: 1, OX: 0, OY: 0, rx: R.x, ry: R.y, rw: R.w, rh: R.h }; return []; }
    VIEN_KINH.on = false; if (B.lop) return drawBenchLop(B, R, { tags, dpr });
    const rows = B.tagRows || { low: 1, high: 0 }, rowH = R.w < 620 * dpr ? 24 : 26, FRONT = tags ? (14 + Math.max(1, rows.low) * rowH) * dpr : 6 * dpr, TOP = tags ? (rows.high ? rows.high * rowH + 10 : 6) * dpr : 4 * dpr;
    const bd = B.bounds, sw = bd.x1 - bd.x0, SC0 = Math.min(R.w / sw, Math.max(10, R.h - FRONT - TOP) / bd.top), OX0 = R.x + (R.w - sw * SC0) / 2 - bd.x0 * SC0;
    const island = B.d.island !== false, extraHeight = Math.max(0, R.h - bd.top * SC0 - FRONT - TOP);
    const OY0 = island ? R.y + TOP + bd.top * SC0 + extraHeight * (B.d.mode2d?.topAlign ?? .5) : R.y + (R.h + bd.top * SC0) / 2;
    const { SC, OX, OY } = tags ? uzView(R, closeView(B, R, SC0, OX0, OY0, TOP, FRONT, dpr)) : { SC: SC0, OX: OX0, OY: OY0 };
    if (![SC, OX, OY].every(Number.isFinite) || SC <= 0) return []; /* sân khấu chưa có cỡ (đang tải, khung ẩn) hoặc bàn chưa có món hiện: bỏ khung này, không làm vỡ vòng vẽ (03/12: createLinearGradient non-finite) */
    const V = { SC, OX, OY, rx: R.x, ry: R.y, rw: R.w, rh: R.h }; B.view = V;
    const table = B.d.mode2d?.drawTable;
    const area = table && tags ? { x: 0, y: 0, w: cv.width, h: cv.height } : R;
    c.save(); c.beginPath(); c.rect(area.x, area.y, area.w, area.h); c.clip();
    if (table) table(c, V, area);
    else {
      const g = c.createLinearGradient(0, R.y, 0, OY); g.addColorStop(0, '#eef1f5'); g.addColorStop(1, '#d6dce4'); c.fillStyle = g; c.fillRect(R.x, R.y, R.w, (island ? OY : R.y + R.h) - R.y);
      if (island && B.d.mode2d?.wood) {
        const top = 2.4 * SC;
        veBanGo(c, IM.wood_bench, R.x, OY - top * .55, R.w, top, Math.max(0, R.y + R.h - OY - top * .45), { dai: 85 * SC });
      } else if (island) { c.fillStyle = 'rgb(84,85,90)'; c.fillRect(R.x, OY, R.w, 1.2 * SC); c.fillStyle = 'rgb(62,63,68)'; c.fillRect(R.x, OY + 1.2 * SC, R.w, R.y + R.h - OY); }
    }
    c.setTransform(SC, 0, 0, SC, OX, OY);
    const back = Object.values(B.items).filter((it) => it.visible && it.K.backdrop);
    back.forEach(drawItem);
    if (table) {
      for (const it of Object.values(B.items)) {
        if (!it.visible || it.host || it.out || it.pos.y < -.3) continue;
        const rx = Math.max(1, (it.L + it.R) * .54);
        c.save(); c.translate(it.pos.x + .22, it.pos.y); c.scale(rx, .49);
        const shade = c.createRadialGradient(0, 0, 0, 0, 0, 1);
        shade.addColorStop(0, 'rgba(44,34,26,.34)'); shade.addColorStop(1, 'rgba(44,34,26,0)');
        c.fillStyle = shade; c.fillRect(-1,-1,2,2); c.restore();
      }
    }
    drawRings(B);
    const order = Object.values(B.items).filter((it) => it.visible && !it.K.backdrop).sort((a, b) => (a.kind === 'gasrig') - (b.kind === 'gasrig') || (a.kind === 'rack') - (b.kind === 'rack') || a.z - b.z || a.elev - b.elev);
    order.forEach((it) => { if (it.kind === 'gasrig' && it.host && it.m) drawPost(it); });
    order.forEach((it) => { if (it.kind === 'stand') drawClampOf(it); });
    order.forEach((it) => { if (it.kind !== 'gasrig' && it.kind !== 'rack') drawItem(it); });
    drawTrays(B); // thành trước của khay che chân lọ như thật
    order.forEach((it) => { if (it.kind === 'rack') drawItem(it); }); // giá ống vẽ sau ống: tấm trước của giá che chân ống như thật
    drawPipes(B);
    B.fly.forEach((p) => p.ps.forEach((q) => { c.save(); c.translate(p.f.x + q.dx * 0.6, p.f.y); drawSample(B, q, q.r); c.restore(); }));
    order.forEach((it) => { if (it.kind === 'gasrig') drawItem(it); });
    Object.values(B.items).forEach((it) => { if (it.visible && it.kind !== 'gasrig' && !it.K.backdrop && (Math.abs(it.pos.x - it.home.x) > 0.01 || Math.abs(it.pos.y - it.home.y) > 0.01) && !it.out) drawItem(it); }); // món đang được cầm vẽ trên cùng
    back.forEach((it) => drawHoodHaze(it));
    order.forEach((it) => { if (it.pip && it.pip.out) drawPipette(it); }); // ống hút đang ngoài lọ: vẽ trên cùng
    drawStream(B); drawStreams(B); drawDrops(B);
    c.setTransform(1, 0, 0, 1, 0, 0);
    drawPlates(B, V, dpr);
    const cnt = tags ? counterBox(B, V, dpr) : null, obs = tags ? pipBoxes(B, V, dpr) : [];
    if (cnt) obs.push(cnt);
    const boxes = tags ? drawTags(B, V, dpr, obs) : [];
    if (cnt) drawCounter(B, cnt, dpr);
    c.restore();
    return boxes;
  }
  // ---------- BÀN THEO LỚP (bàn khai lop): tường · mặt bàn có bề sâu (≥ 18 % chiều cao sân khấu) · cạnh trước; vẽ lớp sau → giữa → trước; chip sát món ----------
  const EDGE = 2.5; // cm: từ chân lớp trước tới mép trước bàn
  // MÓN CHÍNH ĐƯỢC ƯU TIÊN KHUNG (04/12 khuya, chủ: "cứ lúc nào xác định rõ đâu là main sẽ được ưu tiên hơn"; LOGIC_FINAL_BAN_THI_NGHIEM 5.22).
  // Khung cả bàn vừa hết mọi món mà cụm đang dùng (món của bước + giá đỡ bình cùng trạm, như B6) cao dưới 35 % sân khấu thì khung phóng tới khi cụm đạt UT_MUC.
  // Phần tràn chỉ được là đồ phụ ở mép phải: lề cảnh và tối đa 30 % thân chậu rửa (vòi, bình tia, cốc thải, mọi món khác giữ trọn). Không cắt theo chiều đứng. Lúc rửa
  // (cụm rửa thành món đang dùng) khung tự về vừa cả bàn. Ca gốc: CHEM11-42 bàn `nitro` (giá 2 ống cạnh chậu 40 cm), 2D 1440 cụm 0,328.
  const lapLop2d = (B, it) => { let x = it.id, n = 0; while (B.lap07 && B.lap07[x] && B.items[B.lap07[x]] && n++ < 8) x = B.lap07[x]; return (x !== it.id && B.items[x].spec.lop) || it.spec.lop || null; };
  const UT_MUC = 0.365, UT_MAX = 2.05, UT_PU_MUC = 0.24, UT_PU_MAX = 1.42;
  function uuTienMon(B, R, SC, bd, FRONT, TOP) {
    const ruaMo = daXongLuot(B) || B.rinsing, used = monDung(B.d, B.off, ruaMo), vis = Object.values(B.items).filter((it) => it.visible && !it.K.backdrop && !it.out && !it.host && !it.K.day);
    const ruaDung = ruaMo || vis.some((it) => it.spec.tram === 'rua' && used.has(it.id));
    const d0 = vis.filter((it) => used.has(it.id)), dung = d0.concat(vis.filter((g) => !used.has(g.id) && ['rack', 'clamp', 'stand'].includes(g.kind) && g.spec.tram && d0.some((q) => laMonChinh(q.spec) && q.spec.tram === g.spec.tram && q.home.x - q.L < g.home.x + g.R && q.home.x + q.R > g.home.x - g.L)));
    if (!dung.length) return 1;
    /* BM_04 (mục 2, 16): khi cụm rửa chưa dùng, trần chiều đứng tính theo đỉnh mọi món của bài (ngoài cụm rửa) để vòi nước 40 cm không khoá conDung = 1 trên bàn thấp (pin_chanh);
       bề ngang giữ trọn 100 % món ngoài cụm rửa, cụm rửa chưa dùng được lùi/tràn sang phải như E34 */
    let topBai = 0; Object.values(B.items).forEach((it) => { if (!it.visible || ho.boQuaKhung(it) || (!ruaDung && it.spec.tram === 'rua')) return; const hT = it.kind === 'gasrig' ? -it.axisY + 3 : it.lopTu ? it.elev + it.h * (1 - HOOD.y0) : it.elev + it.h; if (Number.isFinite(hT)) topBai = Math.max(topBai, hT); });
    if (B.pipes.length) topBai += 3;
    const topLim = ruaDung || !(topBai > 0) ? bd.top : topBai + 4, conDung = Math.max(10, R.h - FRONT - TOP) / (Math.max(10, topLim + EDGE) * SC);
    const day = (it) => (it.kind === 'gasrig' ? -it.axisY : it.elev), cao = Math.max(...dung.map((it) => day(it) + (it.kind === 'gasrig' ? 3 : it.h))) - Math.min(...dung.map(day));
    let f = 1;
    if (cao > 0 && (cao * SC) / R.h < 0.35) {
      const phaiBai = (it) => (it.kind === 'gasrig' ? Math.max(it.tipX, it.tipX + it.dir * it.reach) + 1.5 : !ruaDung && it.spec.tram === 'rua' ? -Infinity : it.home.x + Math.max(it.R, it.reR07 || 0) + 1.5);
      const phai70 = (it) => (!ruaDung && it.spec.tram === 'rua' && it.kind === 'sink' ? it.home.x - it.L + 0.7 * (it.L + it.R) : phaiBai(it));
      const fNeed = Math.min((UT_MUC * R.h) / (cao * SC), conDung, UT_MAX);
      const giu70 = Math.max(...vis.map(phai70)), f70 = R.w / (SC * Math.max(1, giu70 - bd.x0));
      const giuBai = Math.max(...vis.map(phaiBai)), fBai = R.w / (SC * Math.max(1, giuBai - bd.x0));
      const f0 = Math.min(fNeed, f70 * cao * SC / R.h >= 0.35 ? f70 : fBai);
      if (Number.isFinite(f0)) f = Math.max(f, clamp(f0, 1, UT_MAX));
    }
    /* BM_03 (mục 3): bàn có kệ chai (T3) làm cumDung ≥ 0,35 nhưng trạm chính trên mặt bàn (đèn khí / bình phản ứng) thấp < 0,23 chiều cao sân khấu trong khi cụm rửa chưa dùng chiếm nửa phải khung:
       cho khung phóng ưu tiên trạm chính (giữ trọn mọi món ngoài cụm rửa + phần đầu trái chậu rửa, không cắt chiều đứng) tới UT_PU_MUC; vào rửa tự lùi về 1 */
    if (!ruaDung && conDung > 1.05) {
      const pu0 = d0.filter((it) => it.tang !== 'T3' && laMonChinh(it.spec) && it.kind !== 'buret'), pu = pu0.concat(vis.filter((g) => !used.has(g.id) && ['rack', 'clamp', 'stand'].includes(g.kind) && g.spec.tram && pu0.some((q) => q.spec.tram === g.spec.tram && q.home.x - q.L < g.home.x + g.R && q.home.x + q.R > g.home.x - g.L)));
      const caoPu = pu.length ? Math.max(...pu.map((it) => day(it) + it.h)) - Math.min(...pu.map(day)) : 0;
      if (caoPu > 0 && (caoPu * SC) / R.h < 0.23) {
        const phaiPu = (it) => (it.kind === 'gasrig' ? Math.max(it.tipX, it.tipX + it.dir * it.reach) + 1 : it.spec.tram === 'rua' ? (it.kind === 'sink' ? it.home.x - it.L + 0.28 * (it.L + it.R) : -Infinity) : it.home.x + it.R + 1.5);
        const giuPu = Math.max(...vis.map(phaiPu)), fp = Math.min((UT_PU_MUC * R.h) / (caoPu * SC), conDung, R.w / (SC * Math.max(1, giuPu - bd.x0)), UT_PU_MAX);
        if (Number.isFinite(fp)) f = Math.max(f, clamp(fp, 1, UT_PU_MAX));
      }
    }
    return f;
  }
  function drawBenchLop(B, R, { tags, dpr }) {
    const TOP = (tags ? 10 : 4) * dpr, FRONT = (tags ? 34 : 6) * dpr; if (tags) luiRua(B, R, FRONT, TOP); const bd = B.bounds, sw = bd.x1 - bd.x0;
    const SCv = Math.min(R.w / sw, Math.max(10, R.h - FRONT - TOP) / (bd.top + EDGE)); let ut = 1;
    if (tags && Number.isFinite(SCv) && SCv > 0) { /* hệ số ưu tiên món chính đổi êm khi cụm đang dùng đổi (vào rửa, sang bước khác cùng bàn); bàn vừa được mở thì lấy ngay */
      const dich = uuTienMon(B, R, SCv, bd, FRONT, TOP), moi = !Number.isFinite(B.utF) || T0 - (B.utT ?? -9) > 0.5, dt = clamp(T0 - (B.utT ?? T0), 0, 0.1); B.utT = T0;
      B.utF = moi || Math.abs(B.utF - dich) < 0.002 ? dich : lerp(B.utF, dich, 1 - Math.exp(-dt * 4.5)); ut = B.utF; }
    const SC0 = SCv * ut, OX0 = R.x + Math.max(0, (R.w - sw * SC0) / 2) - bd.x0 * SC0; /* tràn bề ngang: canh mép trái cảnh, phần tràn rơi vào mép phải (cụm rửa) */
    if (!Number.isFinite(SC0) || SC0 <= 0) return [];
    let topVe = bd.top; if (ut > 1.001 && (bd.top + EDGE) * SC0 > R.h - FRONT - TOP) { /* BM_04 (mục 2): bàn thấp phóng qua chiều cao vòi nước chưa dùng thì canh đáy bàn theo chiều cao đồ của bài, không đẩy mặt bàn tụt khỏi đáy khung */
      let tb = 0; Object.values(B.items).forEach((it) => { if (!it.visible || ho.boQuaKhung(it) || it.spec.tram === 'rua') return; const hT = it.kind === 'gasrig' ? -it.axisY + 3 : it.lopTu ? it.elev + it.h * (1 - HOOD.y0) : it.elev + it.h; if (Number.isFinite(hT)) tb = Math.max(tb, hT); });
      if (tb > 0) topVe = tb + 4 + (B.pipes.length ? 3 : 0);
    }
    const extra = Math.max(0, R.h - FRONT - TOP - (topVe + EDGE) * SC0), OY0 = R.y + TOP + topVe * SC0 + (PHONG_MOI_2D ? extra * 0.45 : PHONG_THUC_2D ? extra * 0.35 : Math.min(extra * 0.3, 0.06 * R.h)); /* phong cách mới: cụm đồ + tấm bàn nằm giữa khung như mockup B */ /* chỗ dư dồn xuống thân bàn: phía trên ít trống (B6) */
    const { SC, OX, OY } = tags ? uzView(R, closeView(B, R, SC0, OX0, OY0, TOP, FRONT, dpr)) : { SC: SC0, OX: OX0, OY: OY0 };
    if (![SC, OX, OY].every(Number.isFinite) || SC <= 0) return []; /* như drawBench (03/12): sân khấu chưa có cỡ lúc mới nạp trang thì bỏ nhịp đầu, không vỡ vòng vẽ */
    const V = { SC, OX, OY, rx: R.x, ry: R.y, rw: R.w, rh: R.h }; B.view = V;
    /* kệ gọn bên trái (03/12 tối): chip trạm không còn kẹt dưới gờ kệ, không cần nới chỗ chip (bản nới làm kệ cao, đồ vật bị thu nhỏ) */
    c.save(); c.beginPath(); c.rect(R.x, R.y, R.w, R.h); c.clip();
    const yEdge = OY + EDGE * SC, yBack = Math.max(OY - (DS + 6.5) * SC, Math.min(OY - (DS + 3) * SC, yEdge - 0.19 * Math.max(R.h, cv.height))); /* dải mặt bàn ≥ 18 % chiều cao sân khấu (luật 8.3.6), không dâng cao quá nửa thân chậu rửa khi bàn rộng */
    if (PHONG_MOI_2D) { /* phong cách mới (làm thử 04/12, theo mockup B chủ gửi lại): nền giấy kem lưới 5 cm; bàn chỉ là TẤM dày 3 cm đặt trên giấy, mặt trên THẢM XANH có lưới (1 cm mờ, 5 cm rõ),
         cạnh trước xanh đậm, viền tối; dưới tấm là giấy, không còn thân tủ tối */
      const o1 = SC, o5 = 5 * SC, yDay = yEdge + 3 * SC, net = Math.max(1, 0.9 * dpr), luoi = (y0, y1, mau5, mau1) => {
        const k0 = Math.ceil((R.x - OX) / o1), k1 = Math.floor((R.x + R.w - OX) / o1);
        for (let k = k0; k <= k1; k++) { if (k % 5 && (!mau1 || o1 < 5 * dpr)) continue; const x = Math.round(OX + k * o1) + 0.5; c.strokeStyle = k % 5 ? mau1 : mau5; c.lineWidth = k % 5 ? Math.max(1, 0.5 * dpr) : net; c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); c.stroke(); }
        for (let k = 0; OY - k * o1 > y0 - o1 || OY + k * o1 < y1 + o1; k++) [OY - k * o1, OY + k * o1].forEach((y, si) => { if ((si && !k) || y < y0 || y > y1 || (k % 5 && (!mau1 || o1 < 5 * dpr))) return; const yy = Math.round(y) + 0.5; c.strokeStyle = k % 5 ? mau1 : mau5; c.lineWidth = k % 5 ? Math.max(1, 0.5 * dpr) : net; c.beginPath(); c.moveTo(R.x, yy); c.lineTo(R.x + R.w, yy); c.stroke(); });
      };
      c.fillStyle = '#f4ead8'; c.fillRect(R.x, R.y, R.w, R.h); luoi(R.y, R.y + R.h, 'rgba(190,170,135,0.38)', null);
      if (NEN_THAM_2D) { const gb = c.createLinearGradient(0, yDay, 0, yDay + 2.2 * SC); gb.addColorStop(0, 'rgba(60,50,35,0.22)'); gb.addColorStop(1, 'rgba(60,50,35,0)'); c.fillStyle = gb; c.fillRect(R.x, yDay, R.w, 2.2 * SC); } /* bóng tấm bàn trên giấy */
      if (NEN_GIAY_2D) { c.fillStyle = 'rgba(150,118,76,0.09)'; c.fillRect(R.x, yBack, R.w, yEdge - yBack); c.fillStyle = 'rgba(120,94,60,0.28)'; c.fillRect(R.x, Math.round(yBack), R.w, net); c.fillRect(R.x, Math.round(yEdge), R.w, net); } /* mặt đặt đồ: dải giấy đậm hơn rất nhẹ, để đồ không lơ lửng */
      if (!NEN_THAM_2D && !NEN_GIAY_2D) { /* TẤM BÀN XÁM DÀY trên giấy (mockup B): mặt bàn xám nhạt chữ nhật, cạnh trước dày 3 cm xám vừa, viền tối, bóng ấm dưới tấm */
        const bx0 = OX + (bd.x0 - 4) * SC, bx1 = OX + (bd.x1 + 4) * SC, th = 0, yD = yEdge + 3 * SC; /* mockup B: nhìn thẳng, mặt bàn chữ nhật */
        const gb = c.createLinearGradient(0, yD, 0, yD + 2.5 * SC); gb.addColorStop(0, 'rgba(96,74,46,0.22)'); gb.addColorStop(1, 'rgba(96,74,46,0)'); c.fillStyle = gb; c.fillRect(bx0 + th, yD, bx1 - bx0 - 2 * th, 2.5 * SC);
        const mat = (pts, fill) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = fill; c.fill(); c.strokeStyle = '#2a2e35'; c.lineWidth = Math.max(1.5, 1.1 * dpr); c.lineJoin = 'round'; c.stroke(); };
        const gt = c.createLinearGradient(0, yBack, 0, yEdge); gt.addColorStop(0, '#acabad'); gt.addColorStop(1, '#a4a3a5'); /* màu đo trên mockup B: mặt (168,166,168), cạnh (122,121,125) */
        mat([[bx0 + th, yBack], [bx1 - th, yBack], [bx1, yEdge], [bx0, yEdge]], gt);
        mat([[bx0, yEdge], [bx1, yEdge], [bx1, yD], [bx0, yD]], '#7a797d');
      }
      if (NEN_THAM_2D) {
      c.fillStyle = '#5c9c7c'; c.fillRect(R.x, yBack, R.w, yEdge - yBack); luoi(yBack, yEdge, 'rgba(255,255,255,0.34)', 'rgba(255,255,255,0.12)');
      c.fillStyle = '#3e6f57'; c.fillRect(R.x, yEdge, R.w, yDay - yEdge);
      c.fillStyle = '#2a2e35'; [yBack, yEdge, yDay].forEach((y) => c.fillRect(R.x, Math.round(y - net / 2), R.w, net));
      }
    } else if (PHONG_THUC_2D && NEN_B2) { veNenB2(c, { R, yBack, yEdge, SC, OX, dpr }); VIEN_KINH.on = true; /* HT20c (18/12): nền bản 2 có ánh sáng và độ sâu (flat/nen_b2.js); &nenb=0 xem nền cũ */
    } else if (PHONG_THUC_2D) { /* phương án đồ vật thật (làm thử 04/12): tường xanh xám dịu (như phòng lab OLabs, Lab-SML sáng), dải gạch men trắng sau bàn cao 30 cm,
         mặt bàn đá xám xanh có bề sâu, cạnh trước đậm, thân tủ dưới; ảnh kính khử nền xám 128 nên nền tông vừa cho kính đọc rõ */
      let g = c.createLinearGradient(0, R.y, 0, yBack); g.addColorStop(0, '#d7e6e3'); g.addColorStop(1, '#bfd5d1'); c.fillStyle = g; c.fillRect(R.x, R.y, R.w, Math.max(0, yBack - R.y));
      const yG = yBack - 30 * SC, o = 10 * SC; c.fillStyle = '#eef3f2'; c.fillRect(R.x, yG, R.w, yBack - yG);
      c.strokeStyle = 'rgba(120,150,148,0.32)'; c.lineWidth = Math.max(1, 0.8 * dpr); c.beginPath();
      for (let y = yBack - o; y > yG + 1; y -= o) { c.moveTo(R.x, Math.round(y) + 0.5); c.lineTo(R.x + R.w, Math.round(y) + 0.5); }
      for (let k = Math.ceil((R.x - OX) / o) - 1, i = 0; OX + k * o < R.x + R.w; k++, i++) { const x = Math.round(OX + k * o * 1 + (0)) + 0.5; c.moveTo(x, yG); c.lineTo(x, yBack); }
      c.stroke(); c.fillStyle = 'rgba(70,96,94,0.35)'; c.fillRect(R.x, Math.round(yG), R.w, Math.max(1, 1.2 * dpr));
      g = c.createLinearGradient(0, yBack, 0, yEdge); g.addColorStop(0, '#6b7880'); g.addColorStop(1, '#7c8990'); c.fillStyle = g; c.fillRect(R.x, yBack, R.w, yEdge - yBack);
      c.fillStyle = 'rgba(0,0,0,0.22)'; c.fillRect(R.x, yBack, R.w, 1.5 * dpr); c.fillStyle = 'rgba(255,255,255,0.22)'; c.fillRect(R.x, yEdge - 1.5 * dpr, R.w, 1.5 * dpr);
      c.fillStyle = '#46525a'; c.fillRect(R.x, yEdge, R.w, 3 * SC); c.fillStyle = '#56636b'; c.fillRect(R.x, yEdge + 3 * SC, R.w, Math.max(0, R.y + R.h - yEdge - 3 * SC));
      c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(R.x, yEdge + 3 * SC, R.w, Math.max(1, 1.5 * dpr));
      { const yT = yEdge + 3 * SC + 2 * SC, cw = 50 * SC, k0 = Math.floor((R.x - OX) / cw) - 1; /* cánh tủ dưới bàn rộng 50 cm: khe tối + tay nắm thép ngắn */
        for (let k = k0; OX + k * cw < R.x + R.w + cw; k++) { const x = OX + k * cw; c.fillStyle = 'rgba(0,0,0,0.28)'; c.fillRect(Math.round(x), yT, Math.max(1, 1.2 * dpr), R.y + R.h - yT); c.fillStyle = 'rgba(255,255,255,0.07)'; c.fillRect(Math.round(x) + Math.max(1, 1.2 * dpr), yT, Math.max(1, dpr), R.y + R.h - yT);
          const hx = x + (k % 2 ? 4 : cw - 6) * SC; c.fillStyle = '#b9c2c7'; c.fillRect(hx, yT + 3 * SC, 1.2 * SC, 9 * SC); c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(hx + 1.2 * SC, yT + 3.3 * SC, 0.4 * SC, 9 * SC); }
      }
    } else {
    let g = c.createLinearGradient(0, R.y, 0, yBack); g.addColorStop(0, '#eef1f5'); g.addColorStop(1, '#d6dce4'); c.fillStyle = g; c.fillRect(R.x, R.y, R.w, Math.max(0, yBack - R.y));
    g = c.createLinearGradient(0, yBack, 0, yEdge); g.addColorStop(0, '#3a3f47'); g.addColorStop(1, '#50565f'); c.fillStyle = g; c.fillRect(R.x, yBack, R.w, yEdge - yBack);
    c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(R.x, yBack, R.w, 1.5 * dpr); c.fillStyle = 'rgba(255,255,255,0.16)'; c.fillRect(R.x, yEdge - 1.5 * dpr, R.w, 1.5 * dpr);
    c.fillStyle = '#2b2f36'; c.fillRect(R.x, yEdge, R.w, Math.max(0, R.y + R.h - yEdge));
    }
    B.banLop = { yBack, yEdge };
    c.setTransform(SC, 0, 0, SC, OX, OY);
    Object.values(B.items).forEach((it) => { if (it.visible && it.K.backdrop) drawItem(it); }); /* E32: tủ hút (phông) vẽ trước mọi lớp */
    drawRings(B);
    const lopOf = (it) => lapLop2d(B, it) || (it.host && it.host.spec.lop) || 'giua', vis = Object.values(B.items).filter((it) => it.visible && !it.K.backdrop);
    const moving = (it) => it.kind !== 'gasrig' && !it.out && (Math.abs(it.pos.x - it.home.x) > 0.01 || Math.abs(it.pos.y - it.home.y) > 0.01);
    ['sau', 'giua', 'truoc'].forEach((lp) => {
      const row = vis.filter((it) => lopOf(it) === lp).sort((a, b) => (b.kind === 'ke') - (a.kind === 'ke') || a.z - b.z || a.elev - b.elev);
      if (lp === 'giua') { hoNt.drawBack(B); ho.drawWires(B, 'giua', 'day'); row.forEach((it) => { if (it.kind === 'gasrig' && it.host && it.m) drawPost(it); }); }
      row.forEach((it) => { if (!moving(it) && it.tang !== 'T3') bongDat(it); }); /* bóng tiếp đất trước, đồ vật vẽ đè lên; chai trên kệ: bóng vẽ sau kệ, ngay trước chai */
      const trongDo = (it) => vis.forEach((q) => { if (q.trong === it) drawItem(q); }); /* E25: đũa đang ở trong bình vẽ ngay TRƯỚC bình (thành bình che phần đũa trong lòng) */
      row.forEach((it) => { if (it.kind !== 'gasrig' && it.kind !== 'rack' && !moving(it) && !it.trong) { if (it.tang === 'T3') bongDat(it); trongDo(it); drawItem(it); } });
      row.forEach((it) => { if (it.kind === 'rack') drawItem(it); }); // giá ống vẽ sau ống: tấm trước của giá che chân ống
      row.forEach((it) => { if (it.kind === 'clamp' && it.visible) drawKepGo(B, it); }); /* kẹp gỗ ôm ống: vẽ sau ống */
      if (lp === 'giua') { drawPipes(B); row.forEach((it) => { if (it.kind === 'gasrig') drawItem(it); }); ho.drawWires(B, 'giua', 'kep'); hoNt.drawFront(B); }
    });
    ho.drawWires(B, 'truoc'); /* BM_01: dây giữa các món lớp giữa đã vẽ ngay trên lớp giữa (sau đồng hồ lớp trước); dây nối món lớp trước vẽ trên lớp trước */
    B.fly.forEach((p) => p.ps.forEach((q) => { c.save(); c.translate(p.f.x + q.dx * 0.6, p.f.y); drawSample(B, q, q.r); c.restore(); }));
    vis.forEach((it) => { if (moving(it) && !(it.trong && it.trong.visible)) { if (!it.trong) vis.forEach((q) => { if (q.trong === it) drawItem(q); }); drawItem(it); } }); // món đang cầm (chai đi từ kệ xuống, bình đi rửa) vẽ trên cùng; đũa trong bình vẽ ngay trước bình
    vis.forEach((it) => { if (it.pip && it.pip.out) drawPipette(it); });
    drawStream(B); drawStreams(B); drawDrops(B); VIEN_KINH.on = false;
    c.setTransform(1, 0, 0, 1, 0, 0);
    const cnt = tags ? counterBox(B, V, dpr) : null, boxes = tags ? drawChipsLop(B, V, dpr, cnt) : [];
    if (cnt) drawCounter(B, cnt, dpr);
    c.restore();
    return boxes;
  }
  // BÓNG TIẾP ĐẤT (chủ 03/12: đổ bóng cho cảm giác 3D, chân thực): elip mờ dưới chân món đứng trên mặt bàn hoặc mặt kệ, rộng theo đáy món;
  // kệ: một elip dưới mỗi chân trụ. Món gắn kèm (nhiệt kế, xi-lanh) và món đang bay không có bóng riêng.
  function bongDat(it) {
    if (!it.visible || it.host || it.kind === 'gasrig' || it.out || it.K.backdrop || it.kind === 'wire' || (it.kind === 'saltbridge' && it.sx && !it.ngoai) || it.treo07) return; /* treo07: món đợt 07 đứng trên bếp, trên vòng giá, đã lắp vào bộ */
    if (it.spec.at && it.spec.at.length === 3 && it.spec.at[1] * 10 > 1 && !it.rack && !it.tray) return; /* món TREO (ống kẹp trên giá sắt, đáy cao hơn mặt đỡ > 1 cm): không có bóng tiếp đất (04/12, chủ "ống nghiệm thì làm đéo gì có bóng khi treo lên") */
    const B0 = PHONG_MOI_2D ? '96,74,46' : '10,14,20', K0 = PHONG_MOI_2D ? 0.3 : 1; /* phong cách mới (chuẩn #plant, chủ 04/12 "đổ bóng n vừa vừa thôi"): bóng nâu ấm, nhạt cỡ 1/3 */
    const elip = (x, y, rx, ry, a0) => { if (![x, y, rx, ry].every(Number.isFinite) || rx <= 0 || ry <= 0) return; const a = a0 * K0; c.save(); c.translate(x, y); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(${B0},${a})`); g.addColorStop(0.6, `rgba(${B0},${a * 0.45})`); g.addColorStop(1, `rgba(${B0},0)`); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, Math.PI * 2); c.fill(); c.restore(); };
    if (it.kind === 'ke' && it.m) { keCot(it).forEach(([, , dx, dw]) => { if (dw < it.w * 0.2) elip(it.pos.x + dx + dw / 2, it.pos.y - 0.1, dw * 1.1, 0.55, 0.35); }); return; }
    if (it.kind === 'saltbridge' && it.ngoai) { const hs = (it.span || 3) * 0.5; [-hs, hs].forEach((dx) => elip(it.pos.x + dx, it.pos.y - 0.08, 1.05, 0.32, 0.52)); return; } /* BM_06 (M08c): cầu muối đặt nghỉ trên bàn có bóng dưới hai chân ống chữ U */
    /* hai lớp bóng (chủ 03/12 "art direction bình thường đồ vật phải có chút đổ bóng"; BM_04 mục 18 + BM_06 M10c: món thanh/lá/ống nằm sát mặt bàn có bóng mỏng đúng khối món) */
    const bw = it.L + it.R, tren = it.tang === 'T3';
    const det = it.kind === 'loop' || it.kind === 'rod' || it.kind === 'tongs' || it.kind === 'pipette' || it.kind === 'deflag' || it.kind === 'condenser' || (it.kind === 'electrode' && !it.up06 && (!it.cam || it.ngoai));
    if (det) {
      const rx1 = Math.max(1.1, bw * 0.52), ry1 = clamp(it.h * 0.3, 0.22, 0.52);
      elip(it.pos.x + Math.min(0.55, bw * 0.04), it.pos.y - 0.16, rx1, ry1, tren ? 0.3 : 0.42);
      if (!PHONG_MOI_2D) elip(it.pos.x + 0.08, it.pos.y - 0.05, Math.max(0.8, bw * 0.46), clamp(it.h * 0.17, 0.13, 0.3), 0.58);
      return;
    }
    if (it.kind === 'cobalt') {
      elip(it.pos.x + 0.45, it.pos.y - 0.25, 1.8, 0.42, 0.45);
      if (!PHONG_MOI_2D) elip(it.pos.x + 0.08, it.pos.y - 0.08, 1.4, 0.28, 0.72);
      return;
    }
    const rx1 = Math.max(1.4, bw * 1.1); elip(it.pos.x + bw * 0.3, it.pos.y - (tren ? 0.4 : 0.8), rx1, Math.max(0.8, rx1 * 0.28), tren ? 0.55 : 0.75);
    if (PHONG_MOI_2D) return; /* chuẩn #plant: một bóng đổ, không quầng tối sát chân */
    const rx2 = Math.max(0.8, bw * 0.6); elip(it.pos.x + bw * 0.05, it.pos.y - 0.1, rx2, Math.max(0.45, rx2 * 0.18), 1);
  }
  // Hộp trên màn (điểm ảnh canvas) của một món theo chỗ đang đứng (home = true: chỗ nghỉ); xi-lanh đo khí là dải quanh trục
  function hopXoay(it, p, a) {
    const cau = it.kind === 'saltbridge' && it.span ? it.span / 2 + 0.8 : null, dcDung = it.kind === 'electrode' && ((it.cam && !it.ngoai) || it.up06);
    const l0 = cau ?? (dcDung ? (it.uw2 || it.L) : it.L), r0 = cau ?? (dcDung ? (it.uw2 || it.R) : it.R), h0 = dcDung ? (it.uh06 || it.h) : it.h;
    if (Math.abs(a) > 0.01) {
      const cs = Math.cos(a), sn = Math.sin(a), q = [[-l0, -h0], [r0, -h0], [-l0, 0], [r0, 0]].map(([x, y]) => [p.x + x * cs - y * sn, p.y + x * sn + y * cs]);
      return [Math.min(...q.map((z) => z[0])), Math.min(...q.map((z) => z[1])), Math.max(...q.map((z) => z[0])), Math.max(...q.map((z) => z[1]))];
    }
    return [p.x - (cau ?? l0), p.y - h0, p.x + (cau ?? r0), p.y];
  }
  function rectOf(B, it, home = false) {
    const V = B.view;
    if (it.kind === 'gasrig') { const a = Math.min(it.tipX, it.tipX + it.dir * it.reach), b = Math.max(it.tipX, it.tipX + it.dir * it.reach); return [V.OX + a * V.SC, V.OY + (it.axisY - 2.2) * V.SC, V.OX + b * V.SC, V.OY + (it.axisY + 2.2) * V.SC]; }
    const p = home ? it.home : it.pos, a = home ? 0 : it.pos.rot || 0, [x0, y0, x1, y1] = hopXoay(it, p, a);
    return [V.OX + x0 * V.SC, V.OY + y0 * V.SC, V.OX + x1 * V.SC, V.OY + y1 * V.SC];
  }
  // CHIP TÊN của bàn theo lớp (luật 8.3.6 + DEFINE_SA_BAN 13): một kiểu chip (nhan_so_do.js), đặt sát món (lớp trước: dưới món; lớp khác: trên món), không đè đồ vật,
  // chỉ món dùng ở bước (monDung; cụm rửa chỉ khi đã xong hoặc đang rửa); chai trên kệ: MỘT chip cho mỗi nhóm (mẫu, thuốc thử) ngay trên nhóm chai.
  const NS = { dpr: 1, k: 1 }; let NB = [0, 0, 1, 1]; /* chip bàn theo lớp: chữ 11 px (chủ 03/12 "giảm size text đi ở ghi chú các chất vật dụng"; trước 13 px) */
  /* chip hai dòng: ngắt ở dấu " · " cuối (tên trên, số đo dưới); không có thì trước ngoặc "(", không có nữa thì ở dấu cách gần giữa */
  const xuongDong = (t) => { if (t.includes(' · ')) return t.replace(/ · (?!.* · )/, '\n'); if (t.includes(' (')) return t.replace(' (', '\n('); const i = [...t.matchAll(/ /g)].map((m) => m.index).sort((a, b) => Math.abs(a - t.length / 2) - Math.abs(b - t.length / 2))[0]; return i == null ? t : t.slice(0, i) + '\n' + t.slice(i + 1); };
  let NB_PHONG = false;
  const NH = boNhan({ S: NS, ctx: () => c, FONT, META, bien: () => NB, coMin: 11, khe: 3, maxHang: 3, nhuong: !/[?&]e33=0/.test(location.search), anNgoai: () => NB_PHONG }); /* E33 xin chỗ (&e33=0 xem cách cũ); maxHang: 3 giữ ≤ 3 chip thẳng một hàng ngang như avoidTags 3D */
  function drawChipsLop(B, V, dpr, cnt) {
    const out = []; B.chipLog = []; if (!names) return out;
    NS.dpr = dpr; NB = [V.rx, V.ry, V.rx + V.rw, V.ry + V.rh]; NB_PHONG = UZ.k > 1.01 || B.zoomK > 0.25;
    NH.batDau();
    const vis = Object.values(B.items).filter((it) => it.visible && !it.K.backdrop && !it.out);
    vis.forEach((it) => { // đồ vật chip phải tránh
      const m = it.m, [l, t, r, b] = rectOf(B, it);
      if (it.kind === 'ke' && it.dai) return; /* kệ dài tự nhiên là phông sau (trạm đứng trước kệ): chip tên trạm được nằm đè lên kệ, sát món của nó */
      if (it.kind === 'ke' && m) { const s = it.s, x0 = it.pos.x - it.w / 2, by = it.pos.y, pw = (m.capL - m.left) * s, K = keHang(it), S = (x, y, w, h, n, o) => NH.vung(n, V.OX + x * V.SC, V.OY + y * V.SC, w * V.SC, h * V.SC, o);
        S(x0, by + K.thanh[0], it.w, K.thanh[1] - K.thanh[0] + 0.4, 'ke_thanh'); S(x0, by + K.ke, it.w, K.giaGo - K.ke, 'ke_mat', { khung: true }); /* gờ trước là chỗ dán bảng tên nhóm chai (chip đứng yên) */
        /* trụ kệ: chỉ phần từ đỉnh tới gờ tầng dưới (chỗ chai) là vùng cấm chip; dưới đó là chân kệ khuất sau trạm, chip tên trạm được nằm đè (như nhãn dán trước chân kệ) */
        const hTru = it.h + K.giaGo, KT = { khung: true }; S(x0, by - it.h, pw, hTru, 'ke_tru', KT); S(x0 + it.w - pw, by - it.h, pw, hTru, 'ke_tru', KT); if (m.cpL) S(it.pos.x + (it.tru || 0) - (m.cpR - m.cpL) * s / 2, by - it.h, (m.cpR - m.cpL) * s, hTru, 'ke_tru', KT); return; } /* khung: bảng tên nhóm chai (chip đứng yên) xếp hàng dọc gờ được lấn qua trụ (luật đã chốt ở xepHang); chip dời được vẫn tránh trụ */
      if (it.kind === 'xpaper') { NH.vung(it.id, V.OX + (it.pos.x - it.w / 2) * V.SC, V.OY + (it.pos.y - 0.6) * V.SC, it.w * V.SC, 3.8 * V.SC); return; } /* tờ giấy chữ X (hình chiếu, drawXPaper): chip không che chữ X */
      if (it.kind === 'tongs' && !it.up) { NH.vung(it.id, V.OX + (it.pos.x - it.uh / 2) * V.SC, V.OY + (it.pos.y - it.uw - 0.1) * V.SC, it.uh * V.SC, (it.uw + 0.2) * V.SC); return; }
      if (it.kind === 'saltbridge') { const hn = Math.max(4 * dpr, (b - t) * 0.2), wc = Math.max(4 * dpr, (r - l) * 0.14); NH.vung(it.id + '_t', l + wc, t, Math.max(2, r - l - 2 * wc), hn); NH.vung(it.id + '_l', l, t + hn, wc, Math.max(2, b - t - hn)); NH.vung(it.id + '_r', r - wc, t + hn, wc, Math.max(2, b - t - hn)); return; } /* BM_04 (mục 5): cầu muối chữ U rỗng dưới vòm và hai bên vai để không chặn chip điện cực hai cốc */
      if (m && m.prof && IM[it.img] && !it.toolImage && !it.glassImage && !it.pos.rot && !['gasrig', 'electrode', 'loop', 'cobalt', 'gasjar', 'deflag', 'condenser'].includes(it.kind)) { const k = V.SC * it.s, top = m.top || 0; NH.anh(it.img, V.OX + (it.pos.x - m.cx * it.s) * V.SC, V.OY + (it.pos.y - (m.bottom - top) * it.s) * V.SC, k, 0, top, m.w * k, (m.bottom - top) * k); }
      else NH.vung(it.id, l, t, r - l, b - t);
    });
    /* BM_06 (M15b): đoạn ống dẫn khí nằm ngang dài nối giữa hai bình xa nhau (B.pipes) là vật cản để chip không đè lên đường ống thuỷ tinh; chừa 2,1 cm hai đầu miệng bình cho chip của bình đứng sát */
    B.pipes.filter((p) => p.on && p.a.visible && p.b.visible).forEach((p, pi) => {
      const pts = pipePath(p.a, p.b);
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], dx = Math.abs(b.x - a.x), dy = Math.abs(b.y - a.y);
        if (dx <= dy || dx <= 4.6) continue;
        const xL = Math.min(a.x, b.x) + 2.1, xR = Math.max(a.x, b.x) - 2.1, ym = (a.y + b.y) / 2;
        NH.vung(`pipe_${pi}_${i}`, V.OX + xL * V.SC, V.OY + (ym - 0.35) * V.SC, (xR - xL) * V.SC, 0.7 * V.SC);
      }
    });
    if (cnt) NH.vung('dem', cnt.l, cnt.t, cnt.r - cnt.l, cnt.b - cnt.t);
    B.fly.forEach((p, i) => NH.vung('bay' + i, V.OX + (p.f.x - 1.2) * V.SC, V.OY + (p.f.y - 1.2) * V.SC, 2.4 * V.SC, 2.4 * V.SC)); /* mẩu chất rắn đang bay (03/12, 1c) */
    if (B.stream) NH.vung('dong', V.OX + (B.stream.x - 0.4) * V.SC, V.OY + B.stream.y * V.SC, 0.8 * V.SC, Math.max(0.5, B.stream.to.surfaceY() - B.stream.y) * V.SC); /* dòng đang rót */
    pipBoxes(B, V, dpr).forEach((q) => NH.vung('ong_hut', q.l, q.t, q.r - q.l, q.b - q.t));
    /* BM_03 (mục 5): tấm nổi giao diện trên sân khấu (.mx-so, .mx-luot, .lk-khungnhin, .mx-chip, .lk-modes, .lk-zmbar, .lk-eqcard) là vùng cấm chip 2D (cùng tập với avoidTags 3D) */
    const tamRc = [];
    { const cr = cv.getBoundingClientRect(), kc = cv.width / Math.max(1, cr.width), pad = 4 * dpr;
      host.querySelectorAll('.mx-so, .mx-luot, .lk-khungnhin, .mx-chip, .lk-modes, .lk-zm, .lk-zmbar, .lk-eqcard').forEach((el, idx) => {
        if (el.hidden) return; const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.05) return;
        const er = el.getBoundingClientRect(); if (!(er.width > 0 && er.height > 0)) return;
        const rx = (er.left - cr.left) * kc - pad, ry = (er.top - cr.top) * kc - pad, rw = er.width * kc + 2 * pad, rh = er.height * kc + 2 * pad;
        NH.vung('tam_' + idx, rx, ry, rw, rh); tamRc.push([rx, ry, rx + rw, ry + rh]);
      }); }
    const used = monDung(B.d, B.off, daXongLuot(B) || B.rinsing), hot = ringsOn(B), want = [];
    // Chip lệch RA NGOÀI theo phía của món so với giữa dải trạm: món bên trái canh mép phải chip vào mép phải món, món bên phải canh mép trái
    // (hai trạm đứng sát nhau mà chip dài hơn khe giữa hai bình: chip vẫn sát đúng món của nó, không chồng nhau); món ở giữa (đồ đo chung) canh giữa.
    const binh = vis.filter((it) => (it.K.vessel || laMonChinh(it.spec)) && it.spec.lop === 'giua').map((it) => rectOf(B, it)), giua = binh.length ? (Math.min(...binh.map((q) => q[0])) + Math.max(...binh.map((q) => q[2]))) / 2 : V.OX;
    const canh = (l, r, w, phia, le = 0) => (phia < 0 ? r - w / 2 - le : phia > 0 ? l + w / 2 + le : (l + r) / 2), leHost = (w) => (w.it && w.it.host && w.it.host.visible !== false && !w.it.rack ? 4 * dpr : 0), phiaOf = (l, r) => { const c = (l + r) / 2; return Math.abs(c - giua) < 4 * dpr ? 0 : c < giua ? -1 : 1; };
    /* CHỈ CHIP MÓN ĐANG Ở TRONG KHUNG (04/12, LOGIC_FINAL 5.11): lúc cận cảnh món ra ngoài khung (≥ 1/2 hộp món khuất) thì không chip; trước đây chip bị dồn vào mép khung, xa món */
    const trongKhung = (l, t, r, b) => { const w = Math.max(0, Math.min(r, NB[2]) - Math.max(l, NB[0])), h = Math.max(0, Math.min(b, NB[3]) - Math.max(t, NB[1])); return w * h >= 0.5 * Math.max(1, (r - l) * (b - t)); };
    /* lớp trước: các món nằm một hàng dọc mép bàn, chip dưới món canh GIỮA món (không lệch ra ngoài như trạm); chip rộng hơn món + khe tới món kế bên thì xuống dòng trước (LOGIC_FINAL 5.12) */
    const hangTruoc = vis.filter((it) => lapLop2d(B, it) === 'truoc' && it.spec.tag).map((it) => ({ id: it.id, rc: rectOf(B, it) }));
    const choTruoc = (it, rc) => { let g = Infinity; hangTruoc.forEach((q) => { if (q.id === it.id) return; if (q.rc[0] >= rc[2]) g = Math.min(g, q.rc[0] - rc[2]); else if (q.rc[2] <= rc[0]) g = Math.min(g, rc[0] - q.rc[2]); }); return rc[2] - rc[0] + (g === Infinity ? 0.25 * V.rw : g) - 3 * dpr; };
    vis.forEach((it) => {
      if (!it.spec.tag || it.tang === 'T3' || !used.has(it.id)) return;
      if (B.d.mode2d?.showTag && !B.d.mode2d.showTag(it, hot)) return;
      if (B.rinsing && it.kind !== 'sink' && (Math.abs(it.pos.x - it.home.x) > 0.05 || Math.abs(it.pos.y - it.home.y) > 0.05 || it.flip)) return; // món đang được mang đi rửa: không chip
      const rc = rectOf(B, it), coCucTag = !!(it.K.vessel && vis.some((q) => q.host === it && q.spec.tag && used.has(q.id))), lThuc = lapLop2d(B, it); /* BM_01: bình có điện cực mang chip cắm trên miệng thì chip bình đặt dưới đáy bình; BM_03: món đã assemble theo lớp gốc lắp */
      const fr = lThuc === 'truoc' || coCucTag, kem = vis.filter((q) => q.host === it && !q.spec.tag); /* món gắn kèm không chip riêng (xi-lanh, nhiệt kế cắm trong ống): chip trên cả cụm */
      kem.forEach((q) => { rc[1] = Math.min(rc[1], rectOf(B, q)[1]); });
      if (!trongKhung(rc[0], rc[1], rc[2], rc[3])) return;
      let text = B.shown[it.id] ?? it.spec.tag; if (lThuc === 'truoc' && !text.includes('\n') && NH.chipDo(text).w > choTruoc(it, rc)) text = xuongDong(text);
      want.push({ ids: [it.id, ...kem.map((q) => q.id)], it, text, l: rc[0], r: rc[2], phia: fr || it.kind === 'saltbridge' ? 0 : phiaOf(rc[0], rc[2]), y: fr ? rc[3] : rc[1], huong: fr ? 1 : -1, hop: rc.slice(0, 4) });
    });
    /* BM_06 (M12a): tủ hút (hood) trên bàn theo lớp hiện chip trạng thái quạt tại cột công tắc bên phải khớp 3D */
    Object.values(B.items).forEach((it) => {
      if (!it.visible || !it.K.backdrop || !it.m || !it.spec.tag || !used.has(it.id)) return;
      const m = it.m, sy = it.sy || it.s, lx = V.OX + (it.pos.x + (m.w * HOOD.lamp[0] - m.cx) * it.s) * V.SC, ly = V.OY + (it.pos.y + (m.h * HOOD.lamp[1] - m.bottom) * sy) * V.SC, rL = 1.8 * V.SC;
      if (!trongKhung(lx - rL, ly - rL, lx + rL, ly + rL)) return;
      NH.vung(it.id + '_lamp', lx - rL, ly - rL, rL * 2, rL * 2);
      const text = xuongDong(B.shown[it.id] ?? it.spec.tag);
      want.push({ ids: [it.id], it, text, l: lx - rL, r: lx + rL, phia: -1, y: ly - rL, huong: -1, hop: [lx - rL, ly - rL, lx + rL, ly + rL], moc: () => [lx, ly] });
    });
    // CHAI TRÊN KỆ: MỖI CHAI MỘT CHIP (04/12 tối, chủ: "sao lại chung nhãn các lọ cùng 1 hàng thế kia - có thể kéo kiểu xuống dưới r nối vào nếu quá chật chội"; LOGIC_FINAL 5.19).
    // Chỗ chuẩn: gờ trước kệ, ngay dưới chai của nó (chip đứng yên, như nhãn dán ở mép giá). Kệ có ≥ 4 chai mang chip (B4: không 4 chip một hàng) hoặc hai chip kề nhau ở gờ hở dưới 8 px thì SO LE
    // như ống trong giá (5.17): chai 1, 3, 5 (trái → phải) chip ở gờ kệ, chai 2, 4 chip trên nắp chai. Chip ở gờ vẫn chạm nhau (tên dài, chai sát) thì dãn ra dọc gờ và kẻ dây nối về chai của nó.
    // Ngoại lệ duy nhất: nhóm chai CÙNG MỘT CHẤT (cùng opts.title, chỉ khác nồng độ in trên nhãn chai) mà bàn khai `nhanKe` thì cả nhóm chung một bảng tên (bài mốc bàn 1: bốn chai Na₂S₂O₃).
    const keIt = B.boCuc && B.boCuc.ke && B.items[B.boCuc.ke.id], nhom = (keIt && keIt.visible && B.boCuc.ke.nhom) || [];
    const bang = [], gap = 8 * dpr; /* chip từng chai (hoặc bảng chung của nhóm cùng chất): gom đủ cả kệ rồi mới đặt */
    nhom.forEach((n) => {
      const its = n.ids.map((id) => B.items[id]).filter((it) => it && it.visible && used.has(it.id)); if (!its.length) return;
      const K = keHang(keIt), ya = V.OY + (keIt.pos.y + K.matKe) * V.SC, yb = V.OY + (keIt.pos.y + K.giaGo) * V.SC, tit = (it) => (it.spec.opts || {}).title;
      const chung = B.d.nhanKe && B.d.nhanKe[n.ten] && its.length > 1 && tit(its[0]) && its.every((it) => tit(it) === tit(its[0])) ? B.d.nhanKe[n.ten] : null;
      (chung ? [its] : its.map((it) => [it])).forEach((g) => {
        const rs = g.map((it) => rectOf(B, it, true)), l = Math.min(...rs.map((q) => q[0])), r = Math.max(...rs.map((q) => q[2])), top = Math.min(...rs.map((q) => q[1]));
        const text = chung || (B.shown[g[0].id] ?? g[0].spec.tag); if (!text) return;
        bang.push({ ids: g.map((it) => it.id), it: g[0], text, w: NH.chipDo(text).w, l, r, top, y: (ya + yb) / 2, yGo: Math.min(ya, yb), trong: trongKhung(l, Math.min(ya, yb) - 1, r, Math.max(ya, yb) + 1) }); /* trong: gờ kệ dưới chai còn trong khung (cận cảnh, đang phóng); chai ngoài khung không chip nhưng vẫn giữ lượt so le, chip không nhảy chỗ khi khung đổi */
      });
    });
    bang.sort((a, b) => a.l + a.r - b.l - b.r);
    if (bang.length) {
      const A = V.OX + (keIt.pos.x - keIt.w / 2) * V.SC + 2 * dpr, Z = V.OX + (keIt.pos.x + keIt.w / 2) * V.SC - 2 * dpr; /* chip ở gờ được trải tới mép ngoài hai trụ đầu kệ */
      const tam = (q) => clamp((q.l + q.r) / 2, A + q.w / 2, Math.max(A + q.w / 2, Z - q.w / 2)), cham = (ds) => ds.some((q, i) => i && tam(q) - tam(ds[i - 1]) < (q.w + ds[i - 1].w) / 2 + gap);
      const soLe = bang.length >= 4 || cham(bang), go = bang.filter((q, i) => !soLe || i % 2 === 0), nap = bang.filter((q, i) => soLe && i % 2 === 1);
      /* hàng ở gờ: mỗi chip gần tâm chai của nó nhất có thể, giữ thứ tự, cách nhau 8 px, không ra ngoài kệ; hàng dài hơn cả gờ thì chip nào không vừa dời được như chip thường */
      const xs = go.map(tam), vua = go.reduce((t, q) => t + q.w, 0) + gap * (go.length - 1) <= Z - A;
      if (vua) { go.forEach((q, i) => { if (i) xs[i] = Math.max(xs[i], xs[i - 1] + go[i - 1].w / 2 + gap + q.w / 2); }); for (let i = go.length - 1; i >= 0; i--) xs[i] = Math.min(xs[i], Z - go[i].w / 2, i < go.length - 1 ? xs[i + 1] - go[i + 1].w / 2 - gap - go[i].w / 2 : Infinity); }
      const hopTruocKe = vis.filter((it) => it.kind !== 'ke' && !it.K.day && lapLop2d(B, it) !== 'sau').map((it) => rectOf(B, it));
      go.forEach((q, i) => {
        if (!q.trong) return;
        const dGo = NH.chipDo(q.text), biChe = vua && hopTruocKe.some((rc) => xs[i] - dGo.w / 2 < rc[2] + 2 * dpr && xs[i] + dGo.w / 2 > rc[0] - 2 * dpr && q.y - dGo.h / 2 < rc[3] + 2 * dpr && q.y + dGo.h / 2 > rc[1] - 2 * dpr); /* BM_04 (mục 8): chip gờ kệ bị món lớp giữa/trước che (vd đầu vòi ioncolumn) thì được dời như chip thường */
        if (!vua || biChe) { want.push({ ids: q.ids, it: q.it, ke: true, text: q.text, l: q.l, r: q.r, phia: 0, y: q.top, huong: -1, hop: [q.l, q.top, q.r, q.yGo], moc: () => [(q.l + q.r) / 2, q.top] }); return; }
        const c = (q.l + q.r) / 2, lech = c < xs[i] - q.w / 2 + 4 * dpr || c > xs[i] + q.w / 2 - 4 * dpr; /* chip bị dãn khỏi chân chai: dây nối từ chip lên chân chai */
        want.push({ ids: q.ids, it: q.it, ke: true, text: q.text, yen: true, x: xs[i], y: q.y, moc: lech ? [c, q.yGo] : null });
      });
      nap.forEach((q) => q.trong && want.push({ ids: q.ids, it: q.it, ke: true, text: q.text, l: q.l, r: q.r, phia: 0, y: q.top, huong: -1, hop: [q.l, q.top, q.r, q.yGo], moc: () => [(q.l + q.r) / 2, q.top] })); /* chip trên nắp chai: dời được, bộ nhãn tự kẻ dây nối đúng tâm chai khi phải dời xa */
    }
    /* ỐNG TRONG GIÁ (04/12, đợt 01 CHEM10-25, LOGIC_FINAL 5.17): giá có ≥ 3 ống mang chip (hoặc 2 ống mà hai chip trên miệng ống chạm nhau) thì ống sát nhau, chip không xếp được một hàng trên miệng ống mà vẫn sát ống.
       Chip so le: ống thứ 1, 3, 5 (trái → phải) chip trên miệng ống, ống 2, 4 chip dưới đế giá; nửa trái lệch ra trái, nửa phải lệch ra phải, ống giữa canh giữa. Mỗi hàng ≤ 3 chip, chip cách ống vài px (B4). */
    /* BM_01 (mục 3): nhiều điện cực cùng cắm trong một bình / quả (host chung): tách hướng ra hai bên (trái −1, phải +1, giữa 0) và gộp xuống dòng nếu chạm nhau để chip sát đúng đầu điện cực của nó */
    const theoHost = new Map(); want.forEach((w) => { const h = w.it && w.it.host; if (h && h.visible !== false && !w.it.rack) { if (!theoHost.has(h)) theoHost.set(h, []); theoHost.get(h).push(w); } });
    theoHost.forEach((ds) => {
      if (ds.length < 2) return; ds.sort((a, b) => a.l - b.l);
      const g = (ds.length - 1) / 2; ds.forEach((w, k) => { w.phia = k < g ? -1 : k > g ? 1 : 0; });
      const cham = ds.some((w, i) => i && (ds[i].l + ds[i].r - ds[i - 1].l - ds[i - 1].r) / 2 < (NH.chipDo(ds[i].text).w + NH.chipDo(ds[i - 1].text).w) * 0.35 + gap);
      if (cham) ds.forEach((w) => { if (!w.text.includes('\n') && w.text.includes(' · ')) w.text = xuongDong(w.text); });
    });
    const theoGia = new Map(); want.forEach((w) => { const r = w.it && w.it.rack; if (r && r.visible !== false && !w.it.flip && Math.abs(w.it.pos.y - w.it.home.y) < 0.05) { if (!theoGia.has(r)) theoGia.set(r, []); theoGia.get(r).push(w); } });
    const rongChip = (w) => { let t = w.text; if (!w.yen && !t.includes('\n') && NH.chipDo(t).w > 0.25 * V.rw) t = xuongDong(t); return NH.chipDo(t).w; }; /* bề ngang chip sau bước CHIP GỌN */
    theoGia.forEach((ds, r) => {
      if (ds.length < 2) return; ds.sort((a, b) => a.l - b.l);
      const rRc = rectOf(B, r), day = rRc[3], g = (ds.length - 1) / 2, hCh = NH.chipDo('X').h, yMieng = Math.min(...ds.map((w) => w.y));
      const vuaMieng = ds.length === 2 && (rongChip(ds[0]) + rongChip(ds[1])) / 2 + gap <= (ds[1].l + ds[1].r - ds[0].l - ds[0].r) / 2; /* 2 ống: chỉ so le khi hai chip đặt trên hai miệng ống chạm nhau (04/12 đợt 01 CHEM11-42: chip ống phải bị đẩy lên xa ống 35 px) */
      const nBang = want.filter((q) => q.ke && q.yen && Math.abs(q.y - (yMieng - hCh / 2)) < hCh).length, dao = ds.length % 2 === 1 && nBang + Math.ceil(ds.length / 2) >= 4 ? 1 : 0; /* 04/12 CHEM12-12: số ống lẻ, miệng ống ngang gờ kệ có bảng tên: đảo so le để hàng trên nhận nửa ÍT hơn */
      /* 05/12 (đợt 02 CHEM10-12, B4): ĐẾM CẢ HAI HÀNG trước khi chọn cách xếp. Chip món khác (mọi loại, không chỉ bảng tên) có tâm ngang hàng chip trên miệng ống / dưới đế giá
         cộng với số chip ống vào hàng đó phải ≤ 3. Cách xếp thử theo thứ tự: cách cũ (giữ nguyên các bài đã đạt), cả hàng trên miệng (2 ống vừa), so le, so le đảo, cả hàng dưới đế (≤ 3 ống);
         không cách nào đạt thì lấy cách có hàng đông nhất ít nhất. Trước đây 2 ống so le luôn đưa một chip lên miệng ống, rơi đúng hàng 3 chip lọ ở gờ kệ = 4 một hàng. */
      const tamY = (q) => (q.yen ? q.y : q.huong < 0 ? q.y - hCh / 2 - 3 * dpr : q.y + hCh / 2 + 3 * dpr), yT = yMieng - hCh / 2 - 3 * dpr, yD = day + hCh / 2 + 3 * dpr;
      const khac = want.filter((q) => !ds.includes(q)), nT = khac.filter((q) => Math.abs(tamY(q) - yT) < hCh).length, nD = khac.filter((q) => Math.abs(tamY(q) - yD) < hCh).length;
      const soLe = (d) => ds.map((w, k) => (k + d) % 2 === 0), tatLen = ds.map(() => true), tatXuong = ds.map(() => false);
      const cach = [vuaMieng ? tatLen : soLe(dao)].concat(vuaMieng ? [tatLen] : [], [soLe(0), soLe(1)], ds.length <= 3 ? [tatXuong] : []);
      const dongNhat = (c) => { const len = c.filter(Boolean).length; return Math.max(len ? nT + len : 0, len < c.length ? nD + c.length - len : 0); };
      /* 05/12 (đợt 02 CHEM10-12 bước 4 ở 850/640): hàng trên miệng ống bị kẹp (gờ kệ, vòi nước phía sau), hàng dưới đế thoáng. Chip hai dòng các ống cùng ở hàng trên vẫn chạm nhau
         thì hàng đó phải dãn ra ngoài giá, đụng vòi rồi bị dời vọt lên. Nên trong các cách đạt ≤ 3 một hàng, ưu tiên cách mà chip hàng trên không chạm nhau (số ống lẻ: ống giữa trên miệng) */
      const rong2 = (w) => NH.chipDo(w.text.includes(' · ') && !w.text.includes('\n') ? xuongDong(w.text) : w.text).w;
      const chamTren = (c) => { const tr = ds.filter((w, k) => c[k]); return tr.some((w, i) => i && (tr[i].l + tr[i].r - tr[i - 1].l - tr[i - 1].r) / 2 < (rong2(tr[i]) + rong2(tr[i - 1])) / 2 + gap); };
      const hopTruoc = vis.filter((it) => it !== r && lapLop2d(B, it) === 'truoc').map((it) => rectOf(B, it)).filter((rc) => rc[1] < day + hCh * 2 + 6 * dpr && rc[3] > day);
      const coChoDuoi = (w) => { const cx = (w.l + w.r) / 2, rw = rong2(w) + 6 * dpr; let xL = -Infinity, xR = Infinity; hopTruoc.forEach((rc) => { if (rc[2] <= cx) xL = Math.max(xL, rc[2]); else if (rc[0] >= cx) xR = Math.min(xR, rc[0]); else { xL = Infinity; xR = -Infinity; } }); return xR - xL >= rw && cx - rw / 2 >= xL - 12 * dpr && cx + rw / 2 <= xR + 12 * dpr; };
      const vaTruoc = (c) => ds.some((w, k) => !c[k] && !coChoDuoi(w));
      const datHang = cach.filter((c) => dongNhat(c) < 4), chon = datHang.find((c) => !chamTren(c) && !vaTruoc(c)) || datHang.find((c) => !chamTren(c)) || datHang[0] || cach.reduce((m, c) => (dongNhat(c) < dongNhat(m) ? c : m));
      if (chon.every(Boolean) && vuaMieng) return; /* cả hai chip vừa trên miệng ống: giữ như cũ */
      ds.forEach((w, k) => { const topY = w.hop[1], cxT = (w.l + w.r) / 2; w.phia = k < g ? -1 : k > g ? 1 : 0; w.khongLat = chon[k] || coChoDuoi(w); w.moc = (rc) => [cxT, rc.y + rc.h <= (topY + day) / 2 ? topY : day]; if (!chon[k]) { w.y = day; w.huong = 1; w.hop = [Math.min(w.l, rRc[0]), topY, Math.max(w.r, rRc[2]), day]; } });
    });
    /* 05/12 (E4, LOGIC_FINAL 5.17): chip ống trong giá CANH GIỮA ĐÚNG ỐNG CỦA NÓ. Trước đây nửa trái canh mép phải chip vào mép phải ống, nửa phải canh mép trái:
       chip rộng gấp đôi khe ống nên chip "Ống C" phủ cả ống D (10-25, ở 850 đảo thứ tự). Giờ mỗi hàng (trên miệng / dưới đế) đặt chip ở giữa ống; hai chip cùng hàng chạm nhau
       thì dãn ra vừa đủ khe, giữ thứ tự trái → phải, cả hàng lùi về quanh giữa các ống của hàng (độ lệch nhỏ nhất). */
    theoGia.forEach((ds) => {
      if (ds.length < 2 || !ds.some((w) => w.phia)) return;
      [-1, 1].forEach((hg) => {
        const hang = ds.filter((w) => w.huong === hg).sort((a, b) => a.l + a.r - b.l - b.r); if (!hang.length) return;
        /* dãn theo CỤM chạm nhau (review 05/12): mỗi cụm đặt quanh trung bình chỗ muốn của các chip trong cụm; cụm chạm cụm bên trái thì gộp, lặp tới khi hết chạm */
        /* 05/12 (đợt 02 CHEM10-12 bước 4 ở 850): chip một dòng của các ống cùng hàng chạm nhau thì xuống dòng ở " · " TRƯỚC khi dãn (tên trên, trạng thái dưới), chip hẹp lại
           đứng gọn trên miệng ống; trước đây dãn theo bề rộng một dòng nên chip ống ngoài cùng bị đẩy sang vòi nước rồi bộ nhãn dời vọt lên trên vòi (cách ống 35 px > 30) */
        { const m0 = hang.map((w) => (w.l + w.r) / 2), r0 = hang.map(rongChip); if (hang.some((w, i) => i && m0[i] - m0[i - 1] < (r0[i] + r0[i - 1]) / 2 + gap)) hang.forEach((w) => { if (!w.text.includes('\n') && w.text.includes(' · ')) w.text = xuongDong(w.text); }); }
        const muon = hang.map((w) => (w.l + w.r) / 2), rong = hang.map(rongChip), cum = [];
        hang.forEach((w, i) => {
          cum.push({ ds: [i] });
          for (;;) {
            const c = cum[cum.length - 1], off = [0]; for (let k = 1; k < c.ds.length; k++) off.push(off[k - 1] + (rong[c.ds[k - 1]] + rong[c.ds[k]]) / 2 + gap);
            c.off = off; c.x0 = c.ds.reduce((a, j, k) => a + muon[j] - off[k], 0) / c.ds.length;
            const tr = cum[cum.length - 2]; if (!tr) break;
            const j1 = tr.ds[tr.ds.length - 1], j2 = c.ds[0], phaiTr = tr.x0 + tr.off[tr.off.length - 1] + rong[j1] / 2, traiC = c.x0 - rong[j2] / 2;
            if (phaiTr + gap <= traiC) break; tr.ds = tr.ds.concat(c.ds); cum.pop();
          }
        });
        cum.forEach((c) => c.ds.forEach((j, k) => { hang[j].cx = c.x0 + c.off[k]; hang[j].phia = 0; }));
        hang.forEach((w, j) => {
          w.xMin = j > 0 ? Math.min(w.cx - 2 * dpr, (muon[j - 1] + muon[j]) / 2 - rong[j] * 0.25) : -Infinity;
          w.xMax = j < hang.length - 1 ? Math.max(w.cx + 2 * dpr, (muon[j] + muon[j + 1]) / 2 + rong[j] * 0.25) : Infinity;
        });
      });
    });
    // CHIP GỌN (chủ 03/12 "sắp xếp chữ cho gọn"): chip dài hơn 1/4 bề ngang sân khấu thì xuống dòng ở dấu " · " cuối (tên trên, số đo dưới)
    want.forEach((w) => { if (!w.yen && !w.text.includes('\n') && NH.chipDo(w.text).w > 0.25 * V.rw) w.text = xuongDong(w.text); });
    /* BM_01 (mục 3, B4 ≤ 3 chip một hàng) + BM_03 + BM_04 (mục 6): bất kì hàng nào có ≥ 4 chip dự kiến thẳng hàng ngang thì lật bớt chip dời được sang cạnh đối diện của hộp món
       nếu chỗ mới trống vật cản (hoặc dịch sang trái/phải hộp đồ đọc số đang chắn mà vẫn cách món ≤ 1 bậc chip), gắn khongLat để bộ nhãn không lật ngược về hàng 4 chip */
    { const ddOf = (q) => NH.chipDo(q.text), tamY = (q) => (q.yen ? q.y : q.huong < 0 ? q.y - ddOf(q).h / 2 - 3 * dpr : q.y + ddOf(q).h / 2 + 3 * dpr), caoCm = (w) => (w.hop[3] - w.hop[1]) / Math.max(1, V.SC);
      const cungH = (y1, h1, y2, h2) => Math.abs(y1 - y2) < Math.min(h1, h2) / 2;
      const vatCan = vis.filter((it) => !(it.kind === 'ke' && it.dai) && !it.K.day).map((it) => ({ it, rc: rectOf(B, it) }));
      const trongCho = (w, cx, cy, dd) => {
        const l = cx - dd.w / 2, r = cx + dd.w / 2, t = cy - dd.h / 2, b = cy + dd.h / 2;
        if (l < NB[0] + 2 || r > NB[2] - 2 || t < NB[1] + 2 || b > NB[3] - 2) return false;
        if (Math.hypot(Math.max(0, w.hop[0] - r, l - w.hop[2]), Math.max(0, w.hop[1] - b, t - w.hop[3])) > dd.h * 0.92) return false;
        if (tamRc.some((rc) => l < rc[2] && r > rc[0] && t < rc[3] && b > rc[1])) return false;
        return !vatCan.some((v) => v.it !== w.it && l < v.rc[2] - 1 && r > v.rc[0] + 1 && t < v.rc[3] - 1 && b > v.rc[1] + 1);
      };
      for (let pass = 0; pass < 4; pass++) {
        const dong = want.find((a) => { const ya = tamY(a), ha = ddOf(a).h; return want.filter((b) => cungH(ya, ha, tamY(b), ddOf(b).h)).length >= 4; });
        if (!dong) break;
        const yH = tamY(dong), hH = ddOf(dong).h, cung = want.filter((b) => cungH(yH, hH, tamY(b), ddOf(b).h));
        const ung = cung.filter((w) => !w.yen && w.hop && !w.ke && !(w.it && w.it.rack) && (w.huong < 0 || caoCm(w) <= 12)).sort((a, b) => (!!(a.it && a.it.host) - !!(b.it && b.it.host)) || caoCm(a) - caoCm(b) || a.l - b.l);
        let doi = false;
        for (let mode = 0; mode < 2 && !doi; mode++) for (let i = 0; i < ung.length && !doi; i++) {
          const w = ung[i], dd = ddOf(w), hMoi = -w.huong, yMoi = hMoi < 0 ? w.hop[1] : w.hop[3], yTMoi = hMoi < 0 ? yMoi - dd.h / 2 - 3 * dpr : yMoi + dd.h / 2 + 3 * dpr;
          if (yTMoi < NB[1] + dd.h / 2 || yTMoi > NB[3] - dd.h / 2) continue;
          if (want.filter((q) => q !== w && cungH(yTMoi, dd.h, tamY(q), ddOf(q).h)).length >= 3) continue;
          const cx0 = w.cx ?? canh(w.l, w.r, dd.w, w.phia, leHost(w));
          if (mode === 0) {
            if (trongCho(w, cx0, yTMoi, dd)) { w.y = yMoi; w.huong = hMoi; w.khongLat = true; doi = true; }
          } else {
            const cxs = []; for (let s = -10; s <= 10; s++) if (s) cxs.push(cx0 + (s * dd.w) / 6);
            vatCan.forEach((v) => { if (v.rc[1] < yTMoi + dd.h / 2 && v.rc[3] > yTMoi - dd.h / 2) cxs.push(v.rc[0] - dd.w / 2 - 3 * dpr, v.rc[2] + dd.w / 2 + 3 * dpr); });
            cxs.sort((a, b) => Math.abs(a - cx0) - Math.abs(b - cx0));
            const hit = cxs.find((cx) => trongCho(w, cx, yTMoi, dd));
            if (hit != null) { w.cx = hit; w.y = yMoi; w.huong = hMoi; w.khongLat = true; doi = true; }
          }
        }
        if (!doi) break;
      }
    }
    /* E20 (05/12, đề 11-01 bước 3 ở 850) + BM_01 (mục 3): chip ỐNG DƯỚI ĐẾ GIÁ và chip MÓN GẮN TRONG BÌNH (điện cực cắm trong cell / quả) chỉ có một chỗ sát đầu món,
       còn đồ rộng trên mặt bàn (đồng hồ, nguồn DC) còn chỗ trống quanh nó: ghi trước để không bị đẩy vọt lên xa món (B4) */
    const truocTien = (w) => (w.it && ((w.it.rack && w.huong > 0 && theoGia.has(w.it.rack)) || (w.it.host && w.it.host.visible !== false)) ? 0 : 1); want.sort((a, b) => truocTien(a) - truocTien(b));
    want.forEach((w) => {
      const d = NH.chipDo(w.text), line = w.it && w.it.done ? '#14624f' : w.it && hot.has(w.it.id) ? B.d.color || '#6254f4' : undefined;
      const yChip = (dd) => (w.huong < 0 ? w.y - dd.h / 2 - 3 * dpr : w.y + dd.h / 2 + 3 * dpr);
      /* chip một dòng hết chỗ gần món (hai trạm sát nhau, vòi nước kế bên): bộ nhãn thử bản hai dòng trước khi dời xa (LOGIC_FINAL 4b.6) */
      const t2 = !w.yen && !w.text.includes('\n') ? xuongDong(w.text) : w.text, d2 = t2 !== w.text ? NH.chipDo(t2) : null; if (d2) w.text2 = t2;
      if (w.yen) NH.chip(w.text, w.x, w.y, { dich: false, line, moc: w.moc || null }); else NH.chip(w.text, w.cx ?? canh(w.l, w.r, d.w, w.phia, leHost(w)), yChip(d), { huong: w.huong, line, hop: w.hop, moc: w.moc || null, khongLat: !!w.khongLat, xMin: w.xMin ?? -Infinity, xMax: w.xMax ?? Infinity, gon: d2 ? { s: t2, x: w.cx ?? canh(w.l, w.r, d2.w, w.phia, leHost(w)), y: yChip(d2) } : null });
    });
    NH.ghi('ban_' + B.id);
    const placed = (((window.__kiemChuCanh || {})['ban_' + B.id] || {}).nhan || []).slice(); /* chip đứng yên được xếp trước: ghép lại theo chữ */
    want.forEach((w) => { let i = placed.findIndex((q) => q.s === w.text); if (i < 0 && w.text2) { i = placed.findIndex((q) => q.s === w.text2); if (i >= 0) w.text = w.text2; } if (i < 0) return; const r = placed.splice(i, 1)[0]; B.chipLog.push({ s: w.text, ids: w.ke && keIt ? [...w.ids, keIt.id] : w.ids, r }); /* bảng tên nhóm chai dán ở gờ kệ: B4 đo tới kệ (chai có thể đang được cầm đi) */ out.push({ id: w.ids[0], l: r.x, t: r.y, r: r.x + r.w, b: r.y + r.h, touch: w.it.touch }); });
    B.tagRows = { low: 1, high: 0 };
    return out;
  }
  // CẬN CẢNH: khung cả bàn (SC0, OX0, OY0) chuyển dần (B.zoomK, update) sang khung vừa cụm đang dùng (B.focus): vừa cả bề ngang lẫn bề cao vùng vẽ;
  // còn dư bề cao thì hạ khung cho mặt bàn nằm ở đáy vùng vẽ (không để mặt bàn trống chiếm chỗ). Khung cụm đi theo món đang chạy (mềm, không giật).
  function focusBox(B) {
    const F = B.focus;
    if (F.rect) { const r = typeof F.rect === 'function' ? F.rect() : F.rect; if (r) return r; }
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; const add = (x, y) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); };
    F.ids.forEach((id) => { const it = B.items[id]; if (!it || !it.visible) return; const [a0, b0, a1, b1] = hopXoay(it, it.pos, it.pos.rot || 0); add(a0, b0); add(a1, b1); }); /* BM_01 (mục 14): tính hộp đã xoay để cán dây đốt / muôi nghiêng không thò ra mép trên khung */
    F.pts.forEach((p) => { const q = typeof p === 'function' ? p() : p; if (q) add(q.x, q.y); });
    if (!Number.isFinite(x0)) return null;
    const pad = 0.8; return { x0: x0 - pad, x1: x1 + pad, y0: y0 - pad, y1: Math.min(y1 + pad, Math.max(y1, 0.4)) };
  }
  function closeView(B, R, SC0, OX0, OY0, TOP, FRONT, dpr) {
    const dt = clamp(T0 - (B.fT ?? T0), 0, 0.1); B.fT = T0;
    const tb = B.focus ? focusBox(B) : null;
    if (tb) { if (!B.fcur || B.zoomK < 0.002) B.fcur = tb; else { const k = 1 - Math.exp(-dt * 4.5); ['x0', 'x1', 'y0', 'y1'].forEach((q) => { B.fcur[q] = lerp(B.fcur[q], tb[q], k); }); } }
    if (!B.fcur || B.zoomK < 0.002) return { SC: SC0, OX: OX0, OY: OY0 };
    // cận cảnh không chừa dải nhãn trên (nhãn của món trong khung vẽ ngay trong khoảng trống phía trên món), dải trước bàn chừa một hàng nhãn + tấm nổi đáy (.mx-so, .lk-toast)
    let low = Math.min(FRONT, (R.w < 620 * dpr ? 34 : 38) * dpr);
    { const cr = cv.getBoundingClientRect(), kc = cv.width / Math.max(1, cr.width);
      host.querySelectorAll('.mx-so:not([hidden]), .lk-toast:not([hidden])').forEach((el) => {
        const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.05) return;
        const er = el.getBoundingClientRect(); if (!(er.width > 0 && er.height > 0) || er.top - cr.top < cr.height * 0.45) return;
        const need = R.y + R.h - ((er.top - cr.top) * kc - 6 * dpr);
        if (need > low && R.h - 6 * dpr - need >= R.h * 0.48) low = need;
      }); }
    const fb = B.fcur, pad = 10 * dpr, A = { x: R.x + pad, y: R.y + 6 * dpr, w: R.w - 2 * pad, h: Math.max(10, R.h - 6 * dpr - low) };
    const scf = Math.max(SC0, Math.min(A.w / (fb.x1 - fb.x0), A.h / (fb.y1 - fb.y0))), oxf = A.x + A.w / 2 - ((fb.x0 + fb.x1) / 2) * scf;
    const oyc = A.y + A.h / 2 - ((fb.y0 + fb.y1) / 2) * scf, oyf = Math.max(oyc, Math.min(A.y + A.h, A.y - fb.y0 * scf));
    const k = ease(B.zoomK), SC = Math.exp(lerp(Math.log(SC0), Math.log(scf), k)), xf = (fb.x0 + fb.x1) / 2, yf = (fb.y0 + fb.y1) / 2;
    return { SC, OX: lerp(OX0 + xf * SC0, oxf + xf * scf, k) - xf * SC, OY: lerp(OY0 + yf * SC0, oyf + yf * scf, k) - yf * SC };
  }
  // PHÓNG TO 2D (04/12 tối, chủ: "bản 2d cũng phóng to thu nhỏ đc chứ"; LOGIC_FINAL 5.20): người xem phóng 100–300 % quanh con trỏ (cuộn chuột, chụm hai ngón, nút − +) và kéo để dời khung.
  // 100 % = khung chuẩn của bàn (kể cả lúc cận cảnh tự phóng). Đồ vật và chữ in trên nhãn lọ phóng theo; chip giữ cỡ chữ. Khung không dời quá mép khung chuẩn. Cảnh tự vẽ (scene2d, sa bàn) dùng chung từ 06/12: cảnh nhận khung đã phóng (drawBench).
  const UZ = { k: 1, x: 0, y: 0, R: null }, UZ_MAX = 3;
  const uzKep = () => { const R = UZ.R, mx = ((UZ.k - 1) * R.w) / 2, my = ((UZ.k - 1) * R.h) / 2; UZ.x = clamp(UZ.x, -mx, mx); UZ.y = clamp(UZ.y, -my, my); };
  const uzVe0 = () => { UZ.k = 1; UZ.x = 0; UZ.y = 0; };
  function uzView(R, v) { UZ.R = R; if (UZ.k <= 1.001) return v; uzKep(); const px = R.x + R.w / 2, py = R.y + R.h / 2; return { SC: v.SC * UZ.k, OX: px + (v.OX - px) * UZ.k + UZ.x, OY: py + (v.OY - py) * UZ.k + UZ.y }; }
  function uzZoom(f, sx, sy) { /* điểm màn a = p + (b − p)·k + u (b: chỗ của điểm đó ở khung chuẩn): giữ điểm dưới con trỏ đứng yên khi đổi k */
    const R = UZ.R; if (!R) return; const k0 = UZ.k, k1 = clamp(k0 * f, 1, UZ_MAX); if (Math.abs(k1 - k0) < 1e-4) return;
    const px = R.x + R.w / 2, py = R.y + R.h / 2, ax = sx ?? px, ay = sy ?? py, bx = px + (ax - px - UZ.x) / k0, by = py + (ay - py - UZ.y) / k0;
    UZ.k = k1; UZ.x = ax - px - (bx - px) * k1; UZ.y = ay - py - (by - py) * k1; if (k1 <= 1.001) uzVe0(); else uzKep(); cv.style.touchAction = UZ.k > 1.001 ? 'none' : 'pan-x pan-y'; /* đang phóng: một ngón kéo là dời khung */
  }
  // Ống hút đang ngoài lọ: khung trên màn (nhãn tránh ra)
  function pipBoxes(B, V, dpr) {
    return Object.values(B.items).filter((it) => it.pip && it.pip.out).map((it) => { const P = it.pip, hw = 0.75; return { l: V.OX + (P.x - hw) * V.SC, r: V.OX + (P.x + hw) * V.SC, t: V.OY + (P.y - pipTop(it)) * V.SC, b: V.OY + P.y * V.SC }; });
  }
  // BỘ ĐẾM cạnh ống đang nhận chất ("Nước chlorine · 7/20 giọt", "Sodium bromide · 1 mL"): bên phải ống, ngay trên miệng các ống (không đè ống, không đè ống hút)
  function counterBox(B, V, dpr) {
    const C = B.counter, it = C && B.items[C.id]; if (!it) return null;
    const fs = (V.rw < 620 * dpr ? 12 : 13) * dpr, th = (V.rw < 620 * dpr ? 24 : 26) * dpr; c.font = `700 ${fs}px ${FONT}`; const w = c.measureText(C.text).width + 18 * dpr;
    const xs = V.OX + it.pos.x * V.SC, half = Math.max(it.R * 0.75, 0.75) * V.SC, yc = V.OY + (it.pos.y - it.h - 1.6) * V.SC;
    const R0 = xs + half + 10 * dpr, L0 = xs - half - 10 * dpr - w; let l = C.side < 0 ? L0 : R0; if (l + w > V.rx + V.rw - 4 * dpr) l = L0; else if (l < V.rx + 4 * dpr) l = R0; l = clamp(l, V.rx + 4 * dpr, V.rx + V.rw - w - 4 * dpr);
    const t = clamp(yc - th / 2, V.ry + 4 * dpr, V.ry + V.rh - th - 4 * dpr);
    return { l, r: l + w, t, b: t + th, fs, th, ax: xs + (l > xs ? half * 0.4 : -half * 0.4), ay: V.OY + (it.pos.y - it.h) * V.SC };
  }
  function drawCounter(B, k, dpr) {
    const col = B.d.color || '#6254f4';
    c.save(); c.strokeStyle = rgba(col, 0.7); c.lineWidth = 1.2 * dpr; c.beginPath(); c.moveTo(k.l > k.ax ? k.l : k.r, k.t + k.th / 2); c.lineTo(k.ax, k.ay - 2 * dpr); c.stroke();
    c.fillStyle = col; c.beginPath(); c.roundRect(k.l, k.t, k.r - k.l, k.th, k.th / 2); c.fill();
    c.fillStyle = '#ffffff'; c.font = `700 ${k.fs}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(B.counter.text, (k.l + k.r) / 2, k.t + k.th / 2 + 0.5 * dpr); c.restore();
  }
  // Ô thu nhỏ của các bàn (xem cả phòng): lưới tự chia theo bề ngang, tên bàn dưới mỗi ô
  let tiles = [], tagBoxes = [];
  function safeRect(dpr) {
    const W = cv.width, H = cv.height, ins = stage.insets || { l: 0, r: 0, t: 0, b: 0 };
    let top = H * (ins.t || 0), bot = H * (ins.b || 0);
    const hr = host.getBoundingClientRect(), k = W / Math.max(1, hr.width);
    host.querySelectorAll(':scope > .lk-eqcard:not([hidden]), :scope > .lk-modes').forEach((el) => { // thẻ phương trình, cụm nút 2D · 3D · Thực tế nằm trong sân khấu: chừa dải trống, bàn không vẽ dưới chúng
      const r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
      if (r.top - hr.top < hr.height * 0.45) { top = Math.max(top, (r.bottom - hr.top + 6) * k); if (el.classList.contains('lk-eqcard')) bot = H * 0.03; } // thẻ phương trình đang ở trên: dải đáy labui chừa cho thẻ không cần nữa
      else bot = Math.max(bot, (hr.bottom - r.top + 6) * k);
    });
    const x = Math.round(W * (ins.l || 0)), y = Math.round(top), w = Math.max(10, W - x - Math.round(W * (ins.r || 0))), h = Math.max(10, H - y - Math.round(bot));
    return { x, y, w, h, dpr };
  }
  function drawOverview(R, dpr) {
    const n = list.length, asp = R.w / R.h, cols = Math.min(n, asp > 2.6 ? n : asp > 0.9 ? 2 : 1), rowsN = Math.ceil(n / cols), pad = 10 * dpr, cap = 30 * dpr;
    const tw = (R.w - pad * (cols + 1)) / cols, th = (R.h - pad * (rowsN + 1)) / rowsN; tiles = [];
    c.fillStyle = '#e9edf2'; c.fillRect(R.x, R.y, R.w, R.h);
    list.forEach((B, i) => {
      const x = R.x + pad + (i % cols) * (tw + pad), y = R.y + pad + Math.floor(i / cols) * (th + pad), r = { x, y, w: tw, h: th - cap };
      c.save(); c.beginPath(); c.roundRect(x, y, tw, th, 12 * dpr); c.fillStyle = '#ffffff'; c.fill(); c.strokeStyle = rgba(B.d.color || '#6254f4', 0.55); c.lineWidth = 2 * dpr; c.stroke(); c.clip();
      drawBench(B, r, { tags: false, dpr }); c.restore();
      c.save(); let fsz = 13 * dpr; c.font = `600 ${fsz}px ${FONT}`; const room = tw - 30 * dpr, wd = c.measureText(B.d.name).width; if (wd > room) { fsz = Math.max(9 * dpr, fsz * room / wd); c.font = `600 ${fsz}px ${FONT}`; } // tên bàn co lại cho vừa ô (màn hẹp)
      const nw = Math.min(room, c.measureText(B.d.name).width); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = B.d.color || '#6254f4'; c.beginPath(); c.arc(x + tw / 2 - nw / 2 - 9 * dpr, y + th - cap / 2, 4 * dpr, 0, 6.3); c.fill(); c.fillStyle = '#14223a'; c.fillText(B.d.name, x + tw / 2, y + th - cap / 2, room); c.restore();
      tiles.push({ id: B.id, l: x, t: y, r: x + tw, b: y + th });
    });
  }
  function draw() {
    const r = host.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2), W = Math.max(2, Math.round(r.width * dpr)), H = Math.max(2, Math.round(r.height * dpr));
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    c = ctx; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
    const R = safeRect(dpr);
    ctx.fillStyle = '#e9edf2'; ctx.fillRect(0, 0, W, H);
    if (active && benches[active]) { tiles = []; tagBoxes = drawBench(benches[active], R, { tags: true, dpr }); }
    else { tagBoxes = []; drawOverview(R, dpr); }
  }

  // ---------- Cập nhật theo thời gian (như update của 3D) ----------
  function bubblesIn(it, list, k, dt, fromY, topY, hw) {
    it._acc = (it._acc || 0) + dt * k * 55;
    while (it._acc >= 1) { it._acc -= 1; list.push({ x: (Math.random() * 2 - 1) * hw, y: fromY, r: 0.08 + Math.random() * 0.16, vy: 3 + Math.random() * 3 }); }
    list.forEach((b) => { b.y -= b.vy * dt; b.x += Math.sin(T0 * 6 + b.vy) * 0.01; });
    const keep = list.filter((b) => b.y > topY); list.length = 0; list.push(...keep.slice(-160));
  }
  function update(dt) {
    T0 += dt;
    list.forEach((B) => {
      const was = B.seq.busy(); B.seq.tick(dt); if (was && !B.seq.busy()) B.rinsing = false;
      ho7.tick(B, dt); /* đợt 07: muôi cháy trong bình, về chỗ khi hết lượt */
      if (B.run && !B.run.done && !B.rinsing && !B.seq.busy() && B.d.chem && B.d.chem.frame) {
        const sp = B.d.chem.speed; B.run.t += dt * (typeof sp === 'function' ? B.d.chem.speed(B) : sp || 1);
        const r = B.d.chem.frame(B, B.run.t);
        (B.run && B.run.marks || []).forEach((m) => { if (m.fired || B.run.t < m.at) return; m.fired = true; const it = B.items[m.tag]; if (it) { it.done = true; it.pop = 0.6; } if (m.ring) B.pulse[m.ring] = 2.4; if (cb.mark) cb.mark(B.id, m); });
        if (r && r.done && r.end) { B.run = null; stirVe(B); emit(B); } // lần chạy kết thúc hẳn (bàn tự khoá phễu khi khí thoát ra): làm tiếp được, không cần rửa
        else if (r && r.done) { B.run.done = true; B.run.row = B.d.chem.row ? B.d.chem.row(B) : null; dipVe(B); stirVe(B); emit(B); if (cb.done) cb.done(B.id, B.run.row); }
        stirTick(B, dt);
      }
      Object.keys(B.pulse).forEach((id) => { B.pulse[id] -= dt; if (B.pulse[id] <= 0) delete B.pulse[id]; });
      if (B.focus) { if (B.seq.busy() || (B.run && !B.run.done)) B.focusHold = B.d.closeupHold || 0.8; else if ((B.focusHold -= dt) <= 0) B.focus = null; } // xong thao tác (và lần chạy ngắn sau nó) thì lùi ra
      B.zoomK = clamp(B.zoomK + (B.focus && active === B.id ? dt : -dt) / 0.7, 0, 1);
      Object.values(B.items).forEach((it) => {
        if (it.pop > 0) it.pop = Math.max(0, it.pop - dt);
        if (it.scene) it.sceneT = (it.sceneT || 0) + dt;
        if (it.m && it.m.prof && (it.fizz > 0 || it.bub.length) && !B.vessel[it.id]) { // sủi bọt của món không phải bình phản ứng (bình cầu, bình rửa khí, cốc)
          const lv = it.kind === 'sideflask' ? (it.m.floor || 0) * it.s + 2.2 : it.kind === 'gaswash' ? it.h * 0.45 : it.h * 0.5, hw = it.kind === 'sideflask' ? 2.2 : it.w * 0.18;
          bubblesIn(it, it.bub, it.fizz || 0, dt, -(it.m.floor || 0) * it.s - 0.4, -lv + 0.2, hw);
        }
      });
      Object.values(B.vessel).forEach((v) => { const k = v.fill > 0.05 ? v.bubbles : 0; if (k > 0 || v.bub.length) bubblesIn(v.item, v.bub, k, dt, -v.floor() - 0.4, -v.level() + 0.2, v.halfIn() * 0.62); });
    });
  }

  // Chạy xong ngay một lần chạy đang mở (preset): bước thời gian 0,25 s, mốc XONG đánh dấu, kết thúc như update()
  function finishRun(B) {
    for (let n = 0; B.run && !B.run.done && n < 2000; n++) { /* E19 (05/12): bước tua gấp đôi sau mỗi 400 vòng → tới ~3100 s mô hình (trước dừng ở 100 s, lượt 180 s chưa xong) */
      B.run.t += 0.25 * 2 ** Math.floor(n / 400); const r = B.d.chem.frame(B, B.run.t);
      (B.run && B.run.marks || []).forEach((m) => { if (!m.fired && B.run.t >= m.at) { m.fired = true; const it = B.items[m.tag]; if (it) it.done = true; } });
      if (r && r.done) { if (r.end) B.run = null; else { B.run.done = true; B.run.row = B.d.chem.row ? B.d.chem.row(B) : null; } }
    }
    dipVe(B, true); stirVe(B, true);
  }
  // ---------- Chạm ----------
  const toCanvas = (e) => { const r = cv.getBoundingClientRect(), k = cv.width / Math.max(1, r.width); return { sx: (e.clientX - r.left) * k, sy: (e.clientY - r.top) * k }; };
  function itemAt(p) {
    const B = active && benches[active]; if (!B || !B.view) return null;
    if (B.d.scene2d) { const id = B.d.scene2d.hit(p.sx, p.sy, B); return (id && B.items[id]) || null; }
    const tg = tagBoxes.find((b) => p.sx >= b.l && p.sx <= b.r && p.sy >= b.t && p.sy <= b.b); if (tg) return B.items[tg.id];
    const V = B.view, x = (p.sx - V.OX) / V.SC, y = (p.sy - V.OY) / V.SC;
    const hit = Object.values(B.items).filter((it) => it.visible && it.touch && it.kind !== 'gasrig' && !it.K.backdrop).filter((it) => { const pad = 0.6, hw = it.kind === 'saltbridge' && it.span ? it.span / 2 + 0.8 : null; return x >= it.pos.x - (hw ?? it.L) - pad && x <= it.pos.x + (hw ?? it.R) + pad && y >= it.pos.y - it.h - pad && y <= it.pos.y + 1.2; });
    if (hit.length) return hit.sort((a, b) => (a.L + a.R) * a.h - (b.L + b.R) * b.h)[0]; // nhiều món chồng nhau (phễu trên bình cầu): lấy món nhỏ nhất
    const hood = Object.values(B.items).find((it) => it.K.backdrop && it.visible && it.touch); // tủ hút: chạm vào khung tủ (ngoài các món) để bật/tắt quạt
    if (hood && x >= hood.pos.x - hood.L && x <= hood.pos.x + hood.R && y >= hood.pos.y - hood.h && y <= hood.pos.y) return hood;
    return null;
  }
  // KÉO TRÊN CẢNH TỰ VẼ (27/11, chủ: chỉnh ngay trên máy, không chỉ ở bảng): cảnh khai grab(sx, sy, B, set) trả { move(sx, sy), end(moved) } nếu điểm chạm là một núm;
  // set(key, value) báo ra ngoài qua sự kiện 'knob' (bài tự kiểm bước nào được chỉnh). Kéo quá 5 px mới tính là kéo; có kéo thì không tính là chạm.
  let grab = null, grabMoved = false, noClick = false;
  cv.addEventListener('pointerdown', (e) => {
    const B = active && benches[active]; if (!B || !B.d.scene2d || !B.d.scene2d.grab || e.button > 0) return;
    const p = toCanvas(e), g = B.d.scene2d.grab(p.sx, p.sy, B, (key, v) => { if (cb.knob) cb.knob(B.id, key, v); }); if (!g) return;
    grab = Object.assign(g, { x0: e.clientX, y0: e.clientY }); grabMoved = false; try { cv.setPointerCapture(e.pointerId); } catch (err) { /* trình duyệt cũ */ }
    e.preventDefault();
  });
  /* 2D phóng to (5.20): bàn thường (không scene2d). Cuộn = phóng quanh con trỏ; đang phóng thì kéo ở đâu cũng dời khung (nhích dưới 5 px vẫn là chạm vào món); hai ngón = chụm để phóng */
  const uzBan = () => { const B = active && benches[active]; return B || null; }, ngon = new Map(); let chum = null; /* cả bàn thường và cảnh tự vẽ (sa bàn, 06/12); núm kéo của cảnh vẫn được ưu tiên (bắt trước ở pointerdown trên) */
  cv.addEventListener('wheel', (e) => { if (!uzBan()) return; e.preventDefault(); const p = toCanvas(e); uzZoom(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), p.sx, p.sy); }, { passive: false });
  cv.addEventListener('pointerdown', (e) => {
    if (!uzBan() || e.button > 0) return; const p = toCanvas(e); ngon.set(e.pointerId, p);
    if (ngon.size === 2) { const [a, b] = [...ngon.values()]; chum = { d: Math.hypot(a.sx - b.sx, a.sy - b.sy) || 1 }; grab = null; noClick = true; return; }
    if (UZ.k <= 1.001 || grab) return; let lx = p.sx, ly = p.sy;
    grab = { x0: e.clientX, y0: e.clientY, move(sx, sy) { UZ.x += sx - lx; UZ.y += sy - ly; lx = sx; ly = sy; uzKep(); } }; grabMoved = false; try { cv.setPointerCapture(e.pointerId); } catch (err) { /* trình duyệt cũ */ }
  });
  cv.addEventListener('pointermove', (e) => { if (!ngon.has(e.pointerId)) return; ngon.set(e.pointerId, toCanvas(e)); if (!chum || ngon.size < 2) return; const [a, b] = [...ngon.values()], d = Math.hypot(a.sx - b.sx, a.sy - b.sy) || 1; uzZoom(d / chum.d, (a.sx + b.sx) / 2, (a.sy + b.sy) / 2); chum.d = d; });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => cv.addEventListener(n, (e) => { ngon.delete(e.pointerId); if (ngon.size < 2) chum = null; }));
  cv.addEventListener('pointermove', (e) => { if (!grab) return; if (!grabMoved && Math.hypot(e.clientX - grab.x0, e.clientY - grab.y0) < 5) return; grabMoved = true; const p = toCanvas(e); grab.move(p.sx, p.sy); });
  ['pointerup', 'pointercancel'].forEach((n) => cv.addEventListener(n, () => { if (!grab) return; if (grab.end) grab.end(grabMoved); noClick = grabMoved; grab = null; }));
  cv.addEventListener('click', (e) => {
    if (noClick) { noClick = false; return; }
    const p = toCanvas(e);
    if (!active) { const t = tiles.find((q) => p.sx >= q.l && p.sx <= q.r && p.sy >= q.t && p.sy <= q.b); if (t && cb.pick) cb.pick(t.id); return; }
    const it = itemAt(p); if (it && it.touch) hand(benches[active], it.id);
  });
  cv.addEventListener('pointermove', (e) => { const p = toCanvas(e); const ok = active ? (itemAt(p) || {}).touch : tiles.some((q) => p.sx >= q.l && p.sx <= q.r && p.sy >= q.t && p.sy <= q.b); cv.style.cursor = ok ? 'pointer' : 'default'; });

  decls.forEach(build);
  let raf = 0, last = 0, ticked = false;
  if (opts.loop !== false) {
    const loop = (t) => { const dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t; ticked = false; frameCbs.forEach((f) => f(dt)); if (!ticked) update(dt); draw(); raf = requestAnimationFrame(loop); }; // bài học tự gọi lab.update trong onFrame; trang thử thì bộ máy tự gọi
    raf = requestAnimationFrame(loop);
  }
  new ResizeObserver(() => { if (opts.loop === false) draw(); }).observe(host);
  list.forEach(emit);

  const noop = () => {};
  const api = {
    mode: '2d', stage, benches, CABINET: KIND2D, missing: MISSING.filter((k) => decls.some((d) => d.items.some((it) => it.kind === k))), canvas: cv,
    frame(bid, ids) {
      const B = benches[bid];
      if (!B?.d.mode2d?.frameItems) return;
      const key = ids?.join('/') || '';
      if (key === B.frameKey) return;
      B.frameKey = key;
      for (const it of Object.values(B.items)) {
        /* bàn theo lớp: kệ, chai trên kệ, bồn là chỗ cố định ở lớp sau, không cất theo bước (luật 8.3.5 chỉ cất món trên mặt bàn).
           03/12 (lỗi 3a, H7): bàn theo lớp KHÔNG cất món giữa chừng một bước (cân, ống đong lúc đo) — 3D không cất, đồ vật không biến mất tàng hình; cất theo bước do show() lo */
        it.visible = (!ids || B.lop || ids.includes(it.id)) && (!it.spec.of || !B.solo || it.spec.of === B.solo) && (!it.spec.show || !!it.spec.show(B));
      }
      B.bounds = boundsOf(B);

    },
    view: noop, zoomBy(f) { uzZoom(f); }, zoomReset() { uzVe0(); stage.resetView(); }, zoomPct: () => Math.round(UZ.k * 20) * 5, dragMode: () => (UZ.k > 1.001 ? 'doi2d' : 'phong2d'), /* 2D: phóng to + dời khung (5.20); view chỉ có nghĩa ở 3D */
    setActive(id) { if (active && active !== id && benches[active]) { const A = benches[active]; A.seq.flush(); A.focus = null; A.zoomK = 0; uzVe0(); /* sang bàn khác: về khung chuẩn */ } active = id && benches[id] ? id : ONE ? ONE.id : null; },
    active: () => active,
    setNames(on) { names = on; },
    setHands(on, msg = '') { hands = on; handsMsg = msg; },
    on(name, f) { cb[name] = f; },
    hand: (bid, itemId) => (benches[bid] ? hand(benches[bid], itemId) : undefined),
    act(bid, sid, k) {
      const B = benches[bid], s = B && B.d.steps.find((x) => x.id === sid); if (!s) return false;
      if (active !== bid || !hands) return false;
      { const o = s.options && pickOpt(B, s, k); if (o && can(B, s) && optOff(B, s, o)) { say(`"${o.label}" đã gán ở việc khác. Mỗi nhãn chỉ gán một lần.`); return false; } }
      const g = s.guard && can(B, s) && s.guard(B, pickOpt(B, s, s.range ? undefined : k) || optsOf(s)[0]); if (g) { say(g); return false; }
      B.chan = null; if (act(B, s, pickOpt(B, s, s.range ? undefined : k))) return true;
      if (B.chan) return false; /* G2.3: bộ máy đã nói lý do chặn (mạch hở) */
      if (!B.seq.busy()) { const n = nextStep(B); say(B.run ? 'Thí nghiệm đã chạy. Rửa dụng cụ rồi mới làm lại được.' : n && n !== s ? `Làm việc này trước: ${n.label}.` : `Việc "${s.label}" đã làm.`); }
      return false;
    },
    rinse: (bid, instant) => (benches[bid] ? rinse(benches[bid], instant) : false),
    reset(bid) { const B = benches[bid]; if (!B) return; B.seq.flush(); reset(B); emit(B); },
    // Đặt sẵn bàn (dựng lại khi nạp trang): làm ngay các việc, chạy xong luôn từng lần chạy; 'rinse' = bàn về đầu (như 3D)
    preset(bid, todo) { const B = benches[bid]; if (!B) return; B.seq.flush(); reset(B); todo.forEach(([sid, k]) => { if (sid === 'rinse') { reset(B); return; } const s = B.d.steps.find((x) => x.id === sid); if (!s) return; act(B, s, pickOpt(B, s, k), true); finishRun(B); }); emit(B); },
    /* Dựng lại một lượt đã chạy (03/12, lỗi G1), cùng nghĩa với replay của kit/labset.js */
    replay(bid, level) {
      const B = benches[bid]; if (!B || !level) return false; const ref = B.d.ref || {};
      const todo = B.d.steps.filter((s) => !B.off.has(s.id) && !(s.optional && (!s.var || level[s.var] == null || level[s.var] === ref[s.var])))
        .map((s) => [s.id, s.options ? Math.max(0, s.options.findIndex((o) => o.v === level[s.var])) : s.range ? level[s.var] : undefined]);
      api.preset(bid, todo); return true;
    },
    setup(bid, o) { const B = benches[bid]; if (!B) return; B.seq.flush(); B.opts = { ...(o || {}) }; reset(B); emit(B); },
    solo(bid, key) { const B = benches[bid]; if (!B) return; B.seq.flush(); B.solo = key || null; Object.values(B.items).forEach((it) => { if (it.spec.of) it.visible = !B.solo || it.spec.of === B.solo; }); layout(B); reset(B); emit(B); },
    setWant(bid, sid, v) { const B = benches[bid], s = B && B.d.steps.find((x) => x.id === sid); if (!s || !s.range || !Number.isFinite(v)) return s && s.range ? wantOf(B, s) : null; B.want[s.var] = snap(s.range, v); return B.want[s.var]; },
    enable(bid, sid, yes) { const B = benches[bid]; if (!B) return; if (yes) B.off.delete(sid); else B.off.add(sid); },
    // Ảnh nhỏ của một bàn (thẻ hình ở bước Xem cả phòng), vẽ trên một canvas riêng
    snapshot(id, ins = {}, tw = 312, th = 198) {
      const B = benches[id]; if (!B) return '';
      const off = document.createElement('canvas'); off.width = tw; off.height = th; const save = c; c = off.getContext('2d');
      c.fillStyle = '#e9edf2'; c.fillRect(0, 0, tw, th); drawBench(B, { x: 0, y: 0, w: tw, h: th }, { tags: false, dpr: 1 }); c = save;
      return off.toDataURL('image/jpeg', 0.86);
    },
    proc(bid) {
      const B = benches[bid]; if (!B) return null; const n = nextStep(B), busy = B.seq.busy();
      return {
        busy, run: B.run, level: B.level,
        steps: B.d.steps.filter((s) => !B.off.has(s.id)).map((s, i) => ({ id: s.id, n: i + 1, label: s.label, role: s.role, done: !!B.st[s.id], next: n === s && !busy, can: can(B, s),
          options: s.options ? s.options.map((o, k) => ({ k, label: o.label, on: !!B.st[s.id] && B.level[s.var] === o.v, off: optOff(B, s, o) })) : null,
          range: s.range ? { ...s.range, want: wantOf(B, s), ref: (B.d.ref || {})[s.var], value: B.st[s.id] ? B.level[s.var] : null } : null })),
        rinse: B.d.rinse ? { label: B.d.rinse.label || 'Rửa dụng cụ, làm lại', can: !busy && (!!B.run || Object.keys(B.st).length > 0), next: daXongLuot(B) && !busy } : null,
      };
    },
    update(dt) { ticked = true; update(dt); }, draw,
    // Toạ độ màn hình (CSS px) của giữa thân một món ở bàn đang xem: để kiểm thử bấm chuột thật vào món
    screenOf(id, bid = active) { const B = benches[bid], it = B && B.items[id]; if (!it || !B.view) return null; const r = cv.getBoundingClientRect(), k = r.width / cv.width, V = B.view; return { x: r.left + (V.OX + it.pos.x * V.SC) * k, y: r.top + (V.OY + (it.pos.y - it.h / 2) * V.SC) * k }; },
    tileOf(id) { const t = tiles.find((q) => q.id === id); if (!t) return null; const r = cv.getBoundingClientRect(), k = r.width / cv.width; return { x: r.left + ((t.l + t.r) / 2) * k, y: r.top + ((t.t + t.b) / 2) * k }; },
    // Đọc nhanh trạng thái để kiểm thử
    peek(bid = active) {
      const B = benches[bid]; if (!B) return null;
      return { tags: { ...B.shown }, items: Object.fromEntries(Object.values(B.items).map((it) => [it.id, { x: +it.home.x.toFixed(2), w: +it.w.toFixed(2), h: +it.h.toFixed(2), vol: it.vol, mL: it.mL, value: it.value, time: it.time, open: it.open, done: it.done, visible: it.visible, on: it.on, fizz: it.fizz, k: it.k, out: it.out, haze: it.haze && it.haze.k, scene: !!it.scene }])),
        vessels: Object.fromEntries(Object.entries(B.vessel).map(([k, v]) => [k, { ppt: +(v.pptK || 0).toFixed(2), fill: +v.fill.toFixed(3), solidK: +v.solidK.toFixed(3), bubbles: +v.bubbles.toFixed(3), nBub: v.bub.length, solids: v.solids.length, tint: v.tintC, tintK: v.tintK, top: v.top ? +v.top.k.toFixed(2) : 0, topCol: v.top ? v.top.col : null, mix: +(v.mixK || 0).toFixed(2), dust: v.powder ? +(v.dustK ?? 1).toFixed(2) : 0 }])),
        flow: B.flowK, tagBoxes: tagBoxes.map((b) => ({ ...b })), bounds: B.bounds };
    },
    destroy() { cancelAnimationFrame(raf); cv.remove(); },
    // Số đo cho __kiemBoCuc (src/kiem/kiem_bo_cuc.js): hộp trên màn (CSS px, gốc góc trên trái sân khấu) của từng món đang hiện + chip + vùng vẽ bàn.
    // day = độ cao chân món so với mép trước bàn (cm), cao = chiều cao cả bàn (cm). Bàn không khai lop: null.
    boCucDo() {
      const B = active && benches[active]; if (!B || !B.lop || !B.view) return null;
      const V = B.view, hr = host.getBoundingClientRect(), cr = cv.getBoundingClientRect(), k = cr.width / Math.max(1, cv.width), dx = cr.left - hr.left, dy = cr.top - hr.top;
      const css = (l, t, r, b) => ({ l: dx + l * k, t: dy + t * k, r: dx + r * k, b: dy + b * k });
      const used = monDung(B.d, B.off, daXongLuot(B) || B.rinsing);
      const vis = Object.values(B.items).filter((it) => it.visible && !it.K.backdrop && !it.out && !it.K.day);
      const mon = vis.map((it) => { const [l, t, r, b] = rectOf(B, it); return { id: it.id, kind: it.kind, binh: laBinh(it.spec), lop: lapLop2d(B, it), tang: it.tang || 'T0', tram: it.spec.tram ?? null, gan: !!it.host, gia: it.rack && it.rack.visible !== false && !it.flip && Math.abs(it.pos.y - it.home.y) < 0.05 ? it.rack.id : null, /* ống đang cắm giá: chip có thể nằm dưới đế giá (5.17); món đã assemble theo lớp gốc lắp */ dung: used.has(it.id), coDinh: coDinh(it.spec, B.d), day: it.kind === 'gasrig' ? -it.axisY : it.elev, dinh: it.kind === 'gasrig' ? -it.axisY : it.elev + it.h, dangCam: Math.abs(it.pos.x - it.home.x) > 0.05 || Math.abs(it.pos.y - it.home.y) > 0.05, ...css(l, t, r, b) }; });
      /* B12 (FINAL 7b.1 G2 "đồ đọc số"): lớp vẽ của món (vẽ sau → giữa → trước; món gắn theo lớp món chủ, như drawBenchLop) và hộp MẶT SỐ (LCD nguồn, mặt kim vôn kế) */
      vis.forEach((it, i) => { mon[i].lopVe = lapLop2d(B, it) || (it.host && it.host.spec.lop) || 'giua'; const f = ho.matSo(it) || hoNt.matSo(it); if (!f) return; const P = it.pos, [a0, b0, a1, b1] = [V.OX + (P.x + f[0]) * V.SC, V.OY + (P.y + f[1]) * V.SC, V.OX + (P.x + f[2]) * V.SC, V.OY + (P.y + f[3]) * V.SC]; mon[i].mat = css(a0, b0, a1, b1); });
      const tren = mon.filter((q) => !q.gan), cao = Math.max(...tren.map((q) => q.dinh)) - Math.min(...tren.map((q) => q.day));
      const keIt = B.boCuc && B.boCuc.ke && B.items[B.boCuc.ke.id]; /* tỉ lệ: px CSS cho 1 cm đồ vật, kệ cao/rộng (cm), chỗ chip đang chừa */
      const tiLe = { pxCm: +(V.SC * k).toFixed(2), chipCm: null, ke: keIt ? { w: +keIt.w.toFixed(1), h: +keIt.h.toFixed(1), seat: +keIt.seat.toFixed(1), gap: +keIt.gap.toFixed(1) } : null, rongCanh: +(B.bounds.x1 - B.bounds.x0).toFixed(1), caoCanh: +B.bounds.top.toFixed(1) };
      return { mode: '2d', ban: B.id, vung: css(V.rx, V.ry, V.rx + V.rw, V.ry + V.rh), rot: !!B.stream || B.seq.busy(), cao, tiLe, mon, canh: B.focus ? B.focus.ids.slice() : null, toi: B.zoomK > 0.98, /* canh: cụm đang cận cảnh (H1, H2); toi: khung đã phóng tới nơi */ chip: (B.chipLog || []).map((q) => ({ s: q.s, ids: q.ids, ...css(q.r.x, q.r.y, q.r.x + q.r.w, q.r.y + q.r.h) })) };
    },
  };
  /* Tự kiểm E12 (GUIDE_SA_BAN mục 3b luật 3): hộp trên màn của từng món đang thấy, điểm ảnh CSS, gốc ở góc trên trái sân khấu — cùng tên với 3D.
     Bàn vẽ bằng ảnh đồ vật: mỗi món một hộp. Sa bàn tự vẽ (scene2d): cả cảnh là một hộp, vì mã cảnh tự lo chỗ đặt bên trong. */
  stage.monRect = () => {
    const B = active && benches[active], V = B && B.view, ra = []; if (!V) return ra;
    const hr = host.getBoundingClientRect(), cr = cv.getBoundingClientRect(), k = cr.width / Math.max(1, cv.width), dx = cr.left - hr.left, dy = cr.top - hr.top;
    const dua = (id, x0, y0, x1, y1) => ra.push({ id, ban: B.id, l: dx + x0 * k, t: dy + y0 * k, r: dx + x1 * k, b: dy + y1 * k });
    if (B.d.scene2d) { dua('canh', V.rx, V.ry, V.rx + V.rw, V.ry + V.rh); return ra; }
    Object.values(B.items).forEach((it) => { if (!it.visible || it.out || it.K.backdrop || (!it.spec.tag && !it.touch)) return; /* phông và nền không phải phần mang nghĩa */ dua(it.id, V.OX + (it.pos.x - it.L) * V.SC, V.OY + (it.pos.y - it.h) * V.SC, V.OX + (it.pos.x + it.R) * V.SC, V.OY + it.pos.y * V.SC); });
    return ra;
  };
  return api;
}
