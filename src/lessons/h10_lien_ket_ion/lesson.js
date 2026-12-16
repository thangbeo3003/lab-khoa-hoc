/* global window, document, location */
import { canCap, canHoaTan, canGiaiThich, canMoBai, soiMang, soiCum, nhanTrongKhung } from './khung_thi_nghiem.js';
// CHEM10-02 · Liên kết ion, cộng hoá trị, tinh thể NaCl. Bài mốc dạng mô hình hạt (LOGIC_FINAL_MO_HINH_HAT mục 9), bản dựng thử 11/12/2026.
// Một cảnh (mo_hinh.js dungCanh từ du_lieu_hat.js) cho cả hai mode: &mode=2d vẽ bằng flat/hat_2d.js, &mode=3d bằng kit/hat/mo_hinh_3d.js.
// Sân khấu: MỘT nền, không gian sáng (chủ 11/12 chọn "A sáng"; LOGIC_FINAL mục 4.0, 5). Đã gỡ &kieu=ban (đặt trên đế bàn B) và &nen=toi; tham số cũ trên URL bị lờ đi.
//   Vật thật chỉ ở ô kính soi (và cảnh vật thật mở từ kính soi); sân khấu mô hình chỉ có mô hình và chú thích khoa học (máy kiểm H12).
// Màu, chất liệu, cầu–que (chốt 11/12, chủ duyệt "kiểu này đc đấy", mọi biến thể): tinh thể mặc định cầu–que ô 3×3×3, nút "Đặc khít" đổi sang cầu theo bán kính thật
//   (đổi êm 0,8 s, bấm lại về cầu–que); bóc lớp nhấc TỪNG lớp sang bên khối (1,0 s mỗi lớp), "Ghép lại" đặt các lớp về chỗ. Màu hạt: kit/hat/mau_hat.js.
import { capTheoGio, giayCap, GIAY_MANG, mangTheoGio } from './chuyen_dong.js';
import { quanSatBai } from './quan_sat_bai.js';
import { h } from '../../shell/shell.js';
import { ganPhongHat } from '../../kit/hat/phong.js';
import { zoomBox } from '../../shell/labui.js';
import { meta, steps, MIX, KHOANH, KET_LUAN } from './giao_an.js';
import * as K from './khoanh_khac.js';
import { dungBonVung, KET_CHUA } from '../../kit/hat/bon_vung.js';
import * as M from './mo_hinh.js';
import { CAP, CHI, NHIET_CUM, bangDayDu } from './du_lieu_hat.js';
import { kiemBang, so, LOAI } from '../../kit/hat/du_lieu.js';
import { chonChat } from '../../kit/hat/mau_hat.js';
import { thuocCo, TEN_VAT } from '../../kit/hat/kinh_soi.js';
import { ganKiemHat } from '../../kiem/kiem_hat.js';
import { tamNoiSan, vungChua } from '../../kit/hat/vung_chua.js';
export { meta, steps, MIX };

const Q = new URLSearchParams(location.search), FLAT = Q.get('mode') === '2d'; /* &nen=…, &kieu=… cũ: lờ đi */
// Giữ cùng chất liệu khi xoay và đứng yên. Chỉ chuyển sang dò tia khi thử bằng &do_tia=1.
const CHAT_URL = chonChat(Q.get('chat')), DO_TIA = Q.get('do_tia') === '1';
const { createHat2D } = FLAT ? await import('../../flat/hat_2d.js') : {};
const { createHat3D } = FLAT ? {} : await import('../../kit/hat/mo_hinh_3d.js');
const BID = 'hat', CAP_BUOC = { 1: 'NaCl', 2: 'CH', 3: 'OH' };
const CSS = `
.lk-stage:has(.thi-nghiem) .mx-chip em{display:inline-block}
.lk-stage:has(.thi-nghiem.gon) .mx-chip span{font-size:0;line-height:0}
.lk-stage:has(.thi-nghiem.gon) .mx-chip b{font-size:12px;line-height:15px;display:block}
.lk-stage:has(.thi-nghiem.gon) .mx-chip em{font-size:13px;line-height:16px}
.lk-stage:has(.thi-nghiem) .lk-zm-hint{display:none!important}
.hat-san{position:absolute;inset:0;z-index:0}
.hat-bang{width:100%;border-collapse:collapse;font-size:13px;margin:6px 0 10px}
.hat-bang th,.hat-bang td{padding:5px 6px;border-bottom:1px solid #e3e7ea;text-align:left}
.hat-bang td.hat-kq,.hat-bang td .hat-kq{font-family:"IBM Plex Mono",monospace;font-variant-numeric:tabular-nums;font-weight:600}
.hat-an{color:#8a95a1}
.hat-san-pham{display:grid;place-items:center;min-width:110px;font:inherit;line-height:17px;color:#4538c5;background:#f2f1ff;border:1px solid #cbc5fa;border-radius:8px;padding:2px 10px;cursor:pointer}
.hat-san-pham[hidden]{display:none}
.hat-san-pham strong{font-size:14px}
.hat-san-pham.da-hien{background:transparent;border-color:transparent;color:#182542}
.hat-san-pham:hover{background:#efedff;border-color:#cbc5fa}
.hat-so-lieu.hep .hat-san-pham{padding:1px 3px}
.hat-so-lieu.hep .hat-san-pham strong{font-size:13px}
.hat-chi{display:flex;gap:8px;flex-wrap:wrap;margin:4px 0 10px}.hat-chi span{padding:2px 8px;border:1px solid #c9d1d7;border-radius:999px;font-size:12.5px}
.hat-keo{display:flex;flex-direction:column;gap:4px;margin:8px 0}
.hat-note{font-size:12px;color:#5b6773;margin:4px 0}
.hat-dothi{width:100%;height:auto;display:block}
.hat-dac{position:absolute;z-index:6;right:14px;bottom:${KET_CHUA + 48}px;padding:6px 12px;border-radius:999px;background:#fff;border:1px solid #c9d1d7;box-shadow:0 2px 8px #1d16441a;font:600 12.5px/16px "IBM Plex Sans",system-ui;color:#14223a;cursor:pointer}
.hat-dac:hover{border-color:#6254f4}.hat-dac[aria-pressed="true"]{background:#efeefe;border-color:#6254f4;color:#3d33b8}
.hat-kk{border:1px solid #e3e7ea;border-radius:12px;padding:8px 10px;margin:8px 0;background:#fbfcfc}
.hat-kk h4{margin:0 0 4px;font:600 13px/17px "IBM Plex Sans",system-ui;color:#14223a}
.hat-kk p{margin:4px 0;font-size:12.5px;line-height:17px}
.hat-nuts{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}
.hat-nut{padding:4px 10px;border-radius:999px;border:1px solid #c9d1d7;background:#fff;font:600 12px/16px "IBM Plex Sans",system-ui;color:#14223a;cursor:pointer}
.hat-nut:hover:not(:disabled){border-color:#6254f4}.hat-nut[aria-pressed="true"]{background:#efeefe;border-color:#6254f4;color:#3d33b8}.hat-nut:disabled{opacity:.45;cursor:default}
.hat-nut.chinh{background:#6254f4;border-color:#6254f4;color:#fff}
.hat-chot{border-left:3px solid #6254f4;padding-left:8px;color:#14223a}
`;

export function createLesson(shell) {
  const root = shell.els.stage.closest('.lk'); root.classList.add('is-v3');
  if (!document.getElementById('hat-bai-css')) document.head.append(h('style', { id: 'hat-bai-css', text: CSS }));
  const d = shell.state.data;
  d.soi ??= {}; d.cap ??= {}; for (const c of CAP) d.cap[c.id] ??= { doan: null, kc: 0, lk: false, hien: false };
  d.tt ??= { xep: false, boc: 'khong', lop: 0, daBoc: false, dem: [], tl: null }; d.tt.lop ??= d.tt.boc === 'lop' ? 1 : 0; d.dac ??= false; /* trạng thái lưu từ bản cũ (bóc giãn cả khối) thì coi như đã nhấc một lớp */ d.cum ??= { T: 100, thay: false, tl: null }; d.vd ??= { tha: 0, tl: {} };
  /* năm khoảnh khắc (giao_an.js KHOANH): đoán → làm → xem kết quả */
  d.k1 ??= { doan: null, kiem: false }; d.k2 ??= { doan: null, T: K.NHIET_K2[0], qua: [], kiem: false };
  d.gk ??= { xem: null, k2T: K.NHIET_K2[0], k3: { doan: null, muoi: false, nen: false, kiem: false }, k4: { doan: null, ran: false, dd: false, cur: 'ran', kiem: false } };
  d.vd.doan5 ??= null; d.vd.do ??= false; d.vd.kiem5 ??= false;

  /* trạng thái chạy (không lưu): mọi đổi thay chạy dần tới đích (L3) */
  const A = { soCap: null, xep: d.tt.xep ? 1 : 0, boc: Array.from({ length: M.SO_LOP_BOC }, (_, k) => (d.tt.boc === 'lop' && k < d.tt.lop ? 1 : 0)), dac: d.dac ? 1 : 0, cat: d.tt.boc === 'cat' ? 1 : 0, cum: null, t: 0, xemVat: false,
    tan: M.THU_TU_TAN.slice(0, d.vd.tha * 2).map((id) => ({ id, t: 1 })),
    k1Z: d.soi.muoi ? 1 : 0, k1Dich: d.soi.muoi ? 1 : 0, k2Tc: d.k2.T, gT: d.gk.k2T, k3m: d.gk.k3.muoi ? 1 : 0, k3n: d.gk.k3.nen ? 1 : 0, k5do: d.vd.do ? 1 : 0 };
  function datCum() {
    const s = M.trangThaiCum(d.cum.T);
    A.cum = { T:d.cum.T, t:0, tachCH4:Number(s.ch4==='tach'), tachH2O:Number(s.h2o==='tach') };
  }
  datCum();
  const san = h('div', { class: 'hat-san' }); shell.els.stage.prepend(san);
  let khungMang = null;
  let step = 0, feedback = '', sceneId = null, canh = null;
  /* BỐN VÙNG chung 2D/3D (kit/hat/bon_vung.js, LOGIC_FINAL mục 4.7): ① dải thẻ hạt, ② cột vật thật (thay ô kính soi), ③ vòng kính, ④ dòng kết luận */
  const trenBonVung = () => { const st = shell.els.stage, r0 = st.getBoundingClientRect(); let b = 0; for (const e of st.querySelectorAll('.mx-chip, .lk-modes, .lk-zmbar, .lk-zm')) { const r = e.getBoundingClientRect(); if (r.height && r.top - r0.top < 80) b = Math.max(b, r.bottom - r0.top); } return Math.max(56, b + 8); };
  const thuoc = thuocCo(san);
  /* khoảnh khắc (LOGIC_FINAL mục 4.9): chạm, kéo trên vật thật bên trái — K5 kéo tinh thể xuống cốc, K3 chạm muối hay nến để gõ búa */
  const onVat = (e) => {
    if (step === 6 && !d.vd.do) {
      if (!d.vd.doan5) { if (e.kieu === 'xuong') say('Chọn dự đoán trước khi đổ muối vào cốc.'); return; }
      if (e.kieu === 'keo') { A.k5do = Math.max(0, Math.min(1, A.k5do + e.dy / Math.max(80, e.h * 0.55))); if (A.k5do >= 0.98) act('do'); }
      if (e.kieu === 'cham' || (e.kieu === 'tha' && A.k5do >= 0.5)) act('do');
      return;
    }
    if (step === 4 && giaiMo() && d.gk.xem === 'k3' && e.kieu === 'cham') actGiai(e.gan === 1 ? 'go_nen' : 'go_muoi');
  };
  const kinh = dungBonVung(san, { ve3d: !FLAT, chat: CHAT_URL, tren: trenBonVung, thuoc: thuoc.el, onVat, onBamCot: () => { if (step === 0 && !d.dangSoi) return; qs.dong(); if (step === 0) { d.dangSoi = null; shell.save(); } else { A.xemVat = !A.xemVat; if (!A.xemVat && !giaiMo()) vaoThiNghiem(); } } });
  /* vùng chừa: đo các tấm nổi thật trên sân khấu mỗi 250 ms (kit/hat/vung_chua.js); máy quay và khung 2D canh mô hình vào phần còn trống */
  let VC = { l: 0, t: 0, r: 0, b: 0 };
  const doVung = () => { const st = shell.els.stage, r = st.getBoundingClientRect(); if (r.width) VC = vungChua(r.width, r.height, tamNoiSan(st)); };
  setInterval(doVung, 250);
  const vongKinh = () => { const st = shell.els.stage; const W = st.clientWidth, H = st.clientHeight; return { cx: W / 2, cy: H / 2, s: Math.max(0, Math.min(W - 2 * VC.l, H - 2 * VC.t)), soDo: canh?.kieu === 'vo_e' || !!canh?.khongVien }; };
  const view = FLAT ? createHat2D(san, { ten: 'hat_' + meta.book.code, vung: () => VC, chat: CHAT_URL, vongKinh, kinh })
    : createHat3D(san, { kinh, vung: () => VC, chat: CHAT_URL, doTia: DO_TIA });
  const phong = ganPhongHat(san, view, kinh);
  const qs = quanSatBai({ san, kinh, view, d, A, act });
  // Đổi chế độ tải lại trang. Lưu vị trí ngay trước điều hướng, tách khỏi điểm.
  shell.els.modes?.addEventListener('click',e=>{
    if (!e.target.closest('button:not(.is-on):not(.is-soon)') || step<1 || step>5 || giaiMo()) return;
    d.viTriHat={step,...qs.luu()};
    shell.save();
  },true);
  function vaoThiNghiem() {
    const viTri=d.viTriHat;
    delete d.viTriHat;
    const id=capId();
    if (id && d.cap[id].doan) qs.moCap(id);
    if (step===5) {
      datCum();
      if (d.cum.tua!=null) qs.moCum(d.cum.dau,d.cum.tua,false);
    }
    if (step===4 && !giaiMo() && d.tt.xep) {
      A.xep=1;
      if (d.tt.boc!=='khong') { qs.batDau('boc',d.tt.boc); qs.gio.tua(1); }
      else { qs.batDau('xep'); qs.gio.tua(1); }
    }
    if (viTri?.step===step) qs.khoiPhuc(viTri);
    if (viTri) shell.save();
  }
  /* nút Đặc khít: hiện ở mọi cảnh có mạng NaCl; bấm đổi cầu–que ↔ đặc khít (bán kính thật) */
  const nutDac = h('button', { class: 'hat-dac', type: 'button', 'aria-pressed': String(!!d.dac), title: 'Đổi cầu–que ↔ cầu theo bán kính ion thật' }, 'Đặc khít');
  kinh.thanh.insertBefore(nutDac,thuoc.el); nutDac.hidden = true;
  nutDac.addEventListener('click', () => { d.dac = !d.dac; nutDac.setAttribute('aria-pressed', String(d.dac)); say(d.dac ? 'Đặc khít: cầu vẽ theo bán kính ion Na⁺ 102 pm, Cl⁻ 181 pm, các ion xếp sát nhau.' : 'Cầu–que: cầu thu nhỏ, que nối hai ion kề để dễ đếm.'); });

  const say = (t) => { feedback = t; shell.save(); shell.refresh(); shell.rerenderPanel(); };
  const capId = () => CAP_BUOC[step];
  const giaiMo = () => !!sceneId && sceneId() === '2.0';
  const dapPhoiTri = M.CAU_PHOI_TRI.chon.find((c) => c.dung).k;

  /* ---------- cảnh của bước đang mở ---------- */
  function dungCanh() {
    let c;
    if (step === 0) c = d.dangSoi === 'k2' ? K.canhK2({ T: d.k2.T, Tc: A.k2Tc, t: A.t }) : d.dangSoi === 'muoi' ? K.canhK1(A.k1Z, { dac: A.dac }) : M.canhMoBai(d.dangSoi || null, { dac: A.dac });
    else if (capId()) {
      const id=capId(), x=d.cap[id];
      c=capTheoGio(A.soCap||id,(x.tua??0)*giayCap(id),x.hien);
      c.capId=id;
      if (A.soCap) c.chip.push({id:'so-cap',s:'So với '+M.capTheoId(A.soCap).ten,p:[0,-3.35,0]});
    }
    else if (step===4 && !giaiMo() && qs.gio.doan?.id==='mang') {
      const m=mangTheoGio(qs.gio.t*GIAY_MANG);
      c=M.canhTinhThe({...m,dac:A.dac,dem:d.tt.dem.slice(0,m.so)}, {theoLop:true});
    }
    else if (step === 4) c = giaiMo() ? canhGiai() : M.canhTinhThe({ xep: A.xep, dac: A.dac, boc: A.boc, cat: A.cat, dem: d.tt.dem, chipTam: A.xep >= 1 }, { theoLop: true });
    else if (step === 5) {
      const T=A.cum.T;
      // Chỉ ghi mốc thí nghiệm trên mô hình. Nhiệt độ tức thời ở thanh tua.
      const dich=d.cum.dau ? d.cum.T : NHIET_CUM.muc.find(v=>v>=T);
      c=M.canhCum({...A.cum,Tmuc:T===dich?dich:'→ '+dich});
      c.cum=true;
    }
    else c = qs.canhTan() || K.canhK5({ do: A.k5do, tan: A.tan, t: A.t }); /* kéo tinh thể xuống cốc trên vật thật bên trái (onVat), 12/12 */
    if (step === 4 && !giaiMo()) c.chamDuoc = true;
    if (step === 4 && giaiMo() && d.gk.xem === 'k3') c.chamDuoc = true;
    c.khoa = 'b' + step + (step === 0 ? d.dangSoi || '' : '') + (giaiMo() ? 'g' + (d.gk.xem || '') : '');
    const ds = cotDs(c);
    if (A.xemVat && step > 0 && ds.length) { const n = ds.length; c = { kieu: 'vat', khoa: 'vat' + step + ds.join(''), cam: { yaw: 0, pitch: 12 }, thuoc: 'vat', hat: [], lien: [], vong: [], e: [], mui: [], vatThat: ds.map((k, i) => ({ kieu: k, p: [(i - (n - 1) / 2) * 6.4, 0, 0] })), chip: ds.map((k, i) => ({ id: 'v' + i, s: TEN_VAT[k], p: [(i - (n - 1) / 2) * 6.4, -2.8, 0] })), vat: ds[0] }; }
    return c;
  }
  /* màn Giải thích: cảnh mặc định (mạng + paraffin) hoặc khoảnh khắc đang xem (K2 đèn sưởi, K3 búa, K4 pin + bóng đèn) */
  function canhGiai() {
    const x = d.gk.xem;
    if (x === 'k2') return K.canhK2({ T: d.gk.k2T, Tc: A.gT, t: A.t });
    if (x === 'k3') return K.canhK3({ muoi: A.k3m, nen: A.k3n, dang: A.k3dang || 'muoi' });
    if (x === 'k4') return K.canhK4({ kieu: d.gk.k4.cur, t: A.dien ?? A.t });
    return M.canhTinhThe({ xep: 1, dac: A.dac, chipTam: false }, { giai: true });
  }
  /* ② cột vật thật của cảnh (LOGIC_FINAL mục 4.7): cặp nguyên tử (vo_e) không có cột */
  function cotDs(c) {
    if (!c || c.kieu === 'vo_e') return [];
    if (step === 0) return d.dangSoi === 'muoi' ? ['muoi'] : d.dangSoi === 'nen' ? ['nen'] : ['muoi', 'nen'];
    if (step === 4 && giaiMo()) return d.gk.xem === 'k4' ? (d.gk.k4.cur === 'dd' ? ['muoi', 'nuoc'] : ['muoi']) : ['muoi', 'nen'];
    if (step === 4) return ['muoi'];
    if (step === 5) return ['nuoc'];
    if (step === 6) return ['muoi', 'nuoc'];
    return [];
  }
  /* ④ kết luận: khoảnh khắc đang xem đã có kết quả thì câu chốt của nó; màn xong thì câu kết luận của màn; chưa thì giữ chỗ */
  function ketLuan() {
    const kk = (id) => ({ s: KHOANH[id].chot, nguon: KHOANH[id].nguon });
    if (step === 0) { if (d.dangSoi === 'k2' && d.k2.kiem) return kk('K2'); if (d.dangSoi === 'muoi' && d.k1.kiem) return kk('K1'); return done(0) ? KET_LUAN[0] : null; }
    if (step === 4 && giaiMo()) { const x = d.gk.xem; if (x === 'k3' && d.gk.k3.kiem) return kk('K3'); if (x === 'k4' && d.gk.k4.kiem) return kk('K4'); if (x === 'k2') return d.k2.kiem ? kk('K2') : null; const m = shell.state.data.mix; return m && m.giai && m.giai['luc-giu'] ? KET_LUAN.giai : null; }
    if (step === 6) { if (done(6)) return KET_LUAN[6]; return d.vd.kiem5 ? kk('K5') : null; }
    return done(step) ? KET_LUAN[step] : null;
  }

  /* ---------- chạy dần ---------- */
  const toi = (v, dich, toc, dt) => (v < dich ? Math.min(dich, v + toc * dt) : Math.max(dich, v - toc * dt));
  let dangGiai = false, khungCu = '';
  view.onFrame((dt) => {
    /* MIX có thể đổi từ Tinh thể sang Giải thích mà vẫn giữ cùng số bước. */
    if (dangGiai !== giaiMo()) { dangGiai = giaiMo(); qs.dong(); if (!dangGiai) vaoThiNghiem(); shell.rerenderPanel(); }
    if (window.__hatDung) dt = 0; /* dừng hình (máy chụp ảnh dò tia một khoảnh khắc): mọi chuyển động đứng yên */
    if (!qs.gio.doan || qs.gio.chay || qs.gio.t === 1) A.t += dt * qs.gio.toc;
    A.xep = toi(A.xep, d.tt.xep ? 1 : 0, 1 / 1.4, dt);
    /* bóc lớp: mỗi lớp nhấc trong 1,0 s; chỉ lớp vừa được bấm mới chạy (các lớp đã nhấc đứng yên bên khối) */
    A.boc.forEach((v, k) => { A.boc[k] = toi(v, d.tt.boc === 'lop' && k < d.tt.lop ? 1 : 0, 1 / 1.0, dt); });
    A.cat = toi(A.cat, d.tt.boc === 'cat' ? 1 : 0, 1 / 0.9, dt); A.dac = toi(A.dac, d.dac ? 1 : 0, 1 / 0.8, dt);
    for (const x of A.tan) x.t = Math.min(1, x.t + dt / 1.4);
    /* Phần chuyển trạng thái khi rời cảnh. Đoạn đang tua dùng đồng hồ riêng ở qs.buoc. */
    if (qs.gio.doan?.id!=='soi') A.k1Z = toi(A.k1Z, A.k1Dich, 1 / 4.2, dt);
    A.k2Tc = toi(A.k2Tc, d.k2.T, 420, dt); A.gT = toi(A.gT, d.gk.k2T, 420, dt);
    A.k3m = toi(A.k3m, d.gk.k3.muoi ? 1 : 0, 1 / 2.4, dt); A.k3n = toi(A.k3n, d.gk.k3.nen ? 1 : 0, 1 / 2.4, dt);
    if (d.vd.do) A.k5do = toi(A.k5do, 1, 1 / 1.2, dt);
    const phat = qs.gio.chay;
    qs.buoc(dt);
    const id = capId();
    if (id) {
      const x=d.cap[id];
      if (x.doan && !x.lk && x.tua*giayCap(id)>=2.8) {
        x.lk=true;
        say(id==='NaCl'?'Electron của Na đã chuyển hẳn sang Cl. Bấm “Kiểm tra dự đoán” để xem hiệu độ âm điện Δχ.':'Hai nguyên tử đã góp chung một cặp electron. Bấm “Kiểm tra dự đoán” để xem hiệu độ âm điện Δχ.');
      }
      const r=shell.els.panel.querySelector('.hat-keo input');
      if (r && document.activeElement!==r) r.value=String(Math.round(x.kc*100));
    }
    if (step===5 && !A.xemVat) {
      const {T,tachCH4:a,tachH2O:b}=A.cum;
      if (!qs.gio.doan) A.cum.t+=dt;
      if (phat && M.thayKhacBiet(T) && a===1 && b===0 && !d.cum.thay && (T===200 || T===300)) {
        d.cum.thay=true;
        say('Ở '+T+' K, cụm CH₄ đã tách, cụm H₂O vẫn giữ nhau.');
      }
      const el=shell.els.panel.querySelector('.hat-nhiet-cum');
      if (el) {
        const trangThai=u=>u===1?'đã tách':u===0?'còn giữ':'đang chuyển';
        const chu=Math.round(T)+' K · CH₄ '+trangThai(a)+' · H₂O '+trangThai(b);
        if (el.textContent!==chu) el.textContent=chu;
      }
    }
    if (phat && !qs.gio.chay && step>=1 && step<=5) shell.save();
    if(step===0 && d.dangSoi==='muoi') {
      const r=shell.els.panel.querySelector('.hat-keo input');
      if(r && document.activeElement!==r) r.value=String(Math.round(A.k1Z*100));
    }
    /* hiệu ứng vừa chạy xong (phóng K1, nước kéo ion, đổ muối, gõ búa) thì vẽ lại thanh chạy để mở bước xem kết quả */
    { const k = [A.xep>=1,A.k1Z >= 1, A.tan.every((x) => x.t >= 1), A.k5do >= 1, A.k3m >= 1, A.k3n >= 1].join(); if (k !== A.khoaXong) { const dau = A.khoaXong === undefined; A.khoaXong = k; if (!dau) { shell.refresh(); shell.rerenderPanel(); } } }
    canh = qs.chuanBi(dungCanh(),step===4 && !giaiMo());
    san.classList.toggle('thi-nghiem', !!canh.capId || !!canh.cum || (step === 4 && !giaiMo()));
    san.classList.toggle('gon', san.clientWidth < 600);
    if (canh.cum) soiCum(canh);
    if (canh.k5) canHoaTan(canh);
    const soMang = step===4 && giaiMo() && !canh.khoanh && canh.kieu!=='vat';
    if (soMang || canh.k2 || canh.k3 || canh.k4) canGiaiThich(canh);
    if (canh.k1!=null) canMoBai(canh);
    const mang = step === 4 && !giaiMo() && canh.kieu !== 'vat';
    khungMang = mang ? soiMang(canh, khungMang, dt) : null;
    const ds = cotDs(canh), dangXemVat = canh.kieu === 'vat' && step > 0 && !canh.khoanh, nenChay = step === 0 && d.dangSoi === 'k2' ? K.trangThaiK2(A.k2Tc).nenChay : step === 4 && giaiMo() && d.gk.xem === 'k2' ? K.trangThaiK2(A.gT).nenChay : 0;
    // K1 đã ghi dự đoán trước khi phóng. Giữ thẻ ion cả khi chuyển từ mm sang µm.
    kinh.datDai(mang || canh.k1 != null ? M.MANG.hat : canh.hat.filter(x=>(x.mo || 0)<=.4),
      mang ? M.soLieuTinhThe(canh.hat) : null);
    kinh.datCot(ds, { dangXemVat, chay: nenChay, canCanh:canh.khoanh?.vat.canCanh, thietBi:!!canh.khoanh?.thietBi });
    const delta = canh.capId && canh.chip.find(x=>x.kq);
    if (delta) canh.chip=canh.chip.filter(x=>x!==delta);
    kinh.datKhoanh(canh.khoanh || null, san.clientWidth, san.clientHeight, delta?.s); /* ③ khoảnh khắc: bố cục vật thật + bong bóng đặt TRƯỚC khi vẽ (2D và 3D đọc cùng kinh.khoanh) */
    if (mang) canh.chip = nhanTrongKhung(canh, kinh.khoanh);
    kinh.datKet(ketLuan());
    const khung = [canh.khoa, san.clientWidth, san.clientHeight, ds.join(), dangXemVat].join('|');
    if (khung !== khungCu) { khungCu = khung; doVung(); }
    const v = vongKinh();
    if (canh.kieu === 'vo_e' && canh.fit) canCap(canh, san.clientWidth, san.clientHeight, trenBonVung(), kinh.day);
    kinh.datVong(v);
    view.ve(canh); phong.capNhat(canh, v); qs.ve(canh);
    nutDac.hidden = !!canh.capId || !mang && !soMang && (canh.kieu === 'vat' || !canh.hat.some((x) => x.id === M.MANG.hat[M.TAM].id) || !!(canh.k2 || canh.k3 || canh.k4 || canh.k5 || canh.khoanh));
    if (canh.thuocK1) thuoc.dat(view.pxMoiDonVi(), 'k1', canh.thuocK1); else thuoc.dat(view.pxMoiDonVi() * (canh.sMang || 1), canh.thuoc);
  });

  /* ---------- kéo, chạm trên mô hình ---------- */
  // Sau khi thả đủ gần, chạy nốt lượt kể cả khi người học chưa kéo hết
  // hành trình. Thanh tua riêng vẫn dừng được ở bất kỳ khung hình nào.
  let dangKeoCap=false;
  function thaCap() {
    const id=capId();
    if(!id || qs.gio.doan?.id!=='cap' || qs.gio.chay) return;
    if(d.cap[id].doan && d.cap[id].kc>=.72 && qs.gio.t<1) qs.gio.doi();
  }
  view.canvas.addEventListener('pointercancel',()=>{dangKeoCap=false;});
  view.canvas.addEventListener('pointerup',()=>{
    if(dangKeoCap) thaCap();
    dangKeoCap=false;
  });
  view.onKeo((dk) => {
    /* K5: kéo hạt muối xuống cốc (động tác thật); kéo đủ thì đổ */
    if (step === 6 && !d.vd.do && !A.xemVat) { if (!d.vd.doan5) { say('Chọn dự đoán trước khi đổ muối vào cốc.'); return; } A.k5do = Math.max(0, Math.min(1, A.k5do + dk * 1.4)); if (A.k5do >= 0.98) act('do'); return; }
    const id = capId(); if (!id || A.xemVat) return;
    const x = d.cap[id]; if (!x.doan) { if (feedback !== 'Chọn dự đoán loại liên kết trước khi kéo.') say('Chọn dự đoán loại liên kết trước khi kéo.'); return; }
    if(dk) dangKeoCap=true;
    qs.keoCap(id,x.kc+dk);
  });
  view.onBam((hid) => {
    if (hid && qs.bam(hid)) return;
    /* K3: chạm muối thì gõ búa vào muối, chạm nến thì gõ vào nến */
    if (step === 4 && giaiMo() && d.gk.xem === 'k3' && hid) { actGiai(hid.startsWith('p') ? 'go_nen' : 'go_muoi'); return; }
    if (step === 6 && !d.vd.do && hid) { act('do'); return; }
    if (step !== 4 || giaiMo() || !hid || A.xep < 1 || qs.gio.doan?.id==='mang') return;
    if (d.tt.boc === 'khong') { say('Na⁺ tâm đang bị các ion ngoài che. Bóc lớp hoặc cắt khối trước.'); return; }
    if (M.LAN_CAN_TAM.includes(hid)) { if (!d.tt.dem.includes(hid)) { d.tt.dem.push(hid); say(`Đã đếm ${d.tt.dem.length} ion sát Na⁺ tâm.`); } }
    else if (hid === M.MANG.hat[M.TAM].id) say('Đây là Na⁺ tâm. Chạm các ion nằm sát nó.');
    else say('Ion này không nằm sát Na⁺ tâm.');
  });

  // Chấm dự đoán độc lập với việc đã thực hiện thao tác.
  function nhanXet(id,chon,kiem){
    if(!chon)return null;
    if(!kiem)return 'wait';
    return KHOANH[id].chon.find(o=>o.k===chon)?.dung?'ok':'miss';
  }
  function diem(s){
    if(!s.options?.some(o=>o.on))return null;
    if(s.id==='doan'||s.id==='sua'){
      const cid=capId(),x=d.cap[cid];
      return !x.hien?'wait':x.doan===M.phanLoai(cid).loai?'ok':'miss';
    }
    if(s.id==='doan_k1')return nhanXet('K1',d.k1.doan,d.k1.kiem);
    if(s.id==='doan_k2')return nhanXet('K2',d.k2.doan,d.k2.kiem);
    if(s.id==='doan_k5')return nhanXet('K5',d.vd.doan5,d.vd.kiem5);
    if(s.id==='tl'||M.CAU_VD.some(q=>q.id===s.id))return s.done?'ok':'miss';
    return null;
  }
  /* ---------- việc của màn (thanh chạy và tab Hướng dẫn đọc cùng danh sách) ---------- */
  function proc() {
    const it = (id, label, can, next, done, options) => ({ id, label, can, next, done, options });
    let L = [];
    const opK = (id, chon) => KHOANH[id].chon.map((o) => ({ k: o.k, label: o.text, on: chon === o.k }));
    if (step === 0) {
      const k1 = d.k1, k2 = d.k2, k1Xong = d.soi.muoi && A.k1Z >= 1, k2Du = k2.qua.includes(K.NHIET_K2[2]) && k2.qua.includes(K.NHIET_K2[3]);
      L = [it('doan_k1', 'K1 · ' + KHOANH.K1.q, !k1.kiem, !k1.doan, !!k1.doan, opK('K1', k1.doan)),
        it('soi', KHOANH.K1.lam, !!k1.doan, !!k1.doan && !d.soi.muoi, !!d.soi.muoi, null),
        it('kiem_k1', 'Xem cấu tạo hạt muối', k1Xong && !k1.kiem, k1Xong && !k1.kiem, k1.kiem, null),
        it('soi_nen', 'Phóng to sáp nến', k1.kiem, k1.kiem && !d.soi.nen, !!d.soi.nen, null),
        it('doan_k2', 'K2 · ' + KHOANH.K2.q, !!d.soi.nen && !k2.kiem, !!d.soi.nen && !k2.doan, !!k2.doan, opK('K2', k2.doan)),
        it('nhiet', 'Kéo nhiệt độ đèn sưởi (đun muối và nến cùng lúc)', !!k2.doan, !!k2.doan && !k2Du, k2Du, K.NHIET_K2.map((T) => ({ k: String(T), label: T + ' °C', on: k2.T === T && d.dangSoi === 'k2' }))),
        it('kiem_k2', 'Xem nhiệt độ nóng chảy', k2Du && !k2.kiem, k2Du && !k2.kiem, k2.kiem, null)];
    }
    else if (capId()) {
      const id = capId(), x = d.cap[id], c = M.capTheoId(id), pl = M.phanLoai(id), op = (k, t) => ({ k, label: t, on: x.doan === k });
      const opts = M.CAU_LOAI.map(([k, t]) => op(k, t));
      L = [it('doan', 'Đoán loại liên kết ' + c.ten, !x.hien, !x.doan, !!x.doan, opts),
        it('keo', `Kéo ${c.a} lại gần ${c.b}`, !!x.doan && !x.lk, !!x.doan && !x.lk, x.lk, null),
        it('kiem', 'Kiểm tra dự đoán', x.lk && !x.hien, x.lk && !x.hien, x.hien, null)];
      if (x.hien && x.doan !== pl.loai) L.push(it('sua', 'Phân loại lại theo Δχ', true, true, false, opts));
    } else if (step === 4) {
      const t = d.tt, du = t.dem.length >= M.LAN_CAN_TAM.length;
      const nhacTiep = t.boc === 'lop' && t.lop < M.SO_LOP_BOC;
      L = [it('xep', `Xếp Na⁺, Cl⁻ thành khối ${M.MANG.canh} ion mỗi cạnh`, !t.xep, !t.xep, t.xep, null),
        it('boc', 'Bóc tách khối', t.xep && A.xep>=1, t.xep && !t.daBoc, t.daBoc, [{ k: 'lop', label: nhacTiep ? 'Nhấc lớp kế' : 'Bóc lớp', on: t.boc === 'lop' }, { k: 'cat', label: 'Cắt đôi', on: t.boc === 'cat' }, { k: 'khong', label: 'Ghép lại', on: t.boc === 'khong' }]),
        it('dem', 'Đếm ion sát Na⁺ tâm (chạm từng ion)', t.xep && t.boc !== 'khong' && !du, t.daBoc && !du, du, null),
        it('tl', M.CAU_PHOI_TRI.q, du, du && t.tl !== dapPhoiTri, t.tl === dapPhoiTri, du ? M.CAU_PHOI_TRI.chon.map((o) => ({ k: o.k, label: o.text, on: t.tl === o.k })) : null)];
    } else if (step === 5) {
      const u = d.cum;
      L = [it('T', 'Đặt nhiệt độ hai cụm', true, !u.thay, u.thay, NHIET_CUM.muc.map((T) => ({ k: String(T), label: T + ' K', on: u.dau!==null && u.T === T }))),
        it('tl', M.CAU_CUM.q, u.thay, u.thay && u.tl !== 'h', u.tl === 'h', M.CAU_CUM.chon.map((o) => ({ k: o.k, label: o.text, on: u.tl === o.k })))];
    } else {
      const v = d.vd, du = v.tha >= 3, sanSang = v.do && A.k5do>=1 && A.tan.every(x=>x.t>=1), xong5 = du && sanSang;
      L = [it('doan_k5', 'K5 · ' + KHOANH.K5.q, !v.do && !v.kiem5, !v.doan5, !!v.doan5, opK('K5', v.doan5)),
        it('do', KHOANH.K5.lam + ' (kéo trên sân khấu hoặc bấm)', !!v.doan5 && !v.do, !!v.doan5 && !v.do, !!v.do, null),
        it('tha', `Chờ H₂O kéo ion ra (lượt ${Math.min(3, v.tha + 1)}/3)`, sanSang && !du, sanSang && !du, du, null),
        it('kiem_k5', 'Xem ion nào tách ra trước', xong5 && !v.kiem5, xong5 && !v.kiem5, v.kiem5, null),
        ...M.CAU_VD.map((q) => { const dung = q.chon.find((o) => o.dung).k; return it(q.id, q.q, v.kiem5, v.kiem5 && v.tl[q.id] !== dung, v.tl[q.id] === dung, q.chon.map((o) => ({ k: o.k, label: o.text, on: v.tl[q.id] === o.k }))); })];
    }
    return { steps: L.map((s, i) => ({ ...s, n: i + 1, verdict:diem(s) })), busy: false };
  }
  function act(id, key) {
    A.xemVat = false;
    if (step === 0) {
      const xet = (o, k) => (KHOANH[k].chon.find((c) => c.k === o.doan) || {}).dung;
      if (id === 'doan_k1') { d.k1.doan = key; say('Đã ghi dự đoán. Bấm “Phóng to hạt muối” để quan sát.'); }
      if (id === 'soi' && d.k1.doan) { d.soi.muoi = true; d.dangSoi = 'muoi'; A.k1Z = 0; A.k1Dich = 1; qs.batDau(id); say('Kéo thanh Độ phóng trong Tham số để xem lại từ hạt muối đến mạng ion.'); }
      if (id === 'kiem_k1' && d.soi.muoi) { d.k1.kiem = true; d.dangSoi = 'muoi'; A.k1Dich = 1; say((xet(d.k1, 'K1') ? 'Em dự đoán đúng. ' : 'Dự đoán sai. ') + KHOANH.K1.chot); }
      if (id === 'soi_nen') { d.soi.nen = true; d.dangSoi = 'nen'; qs.batDau(id); say('Trong sáp nến, các mạch paraffin nằm cạnh nhau và không nối với nhau.'); }
      if (id === 'doan_k2') { d.k2.doan = key; d.dangSoi = 'k2'; qs.batDau(id); say('Kéo thanh nhiệt độ để đun nóng hai mẫu. Muối ở bên trái, nến ở bên phải.'); }
      if (id === 'nhiet' && d.k2.doan) { const T = Number(key); d.k2.T = T; d.dangSoi = 'k2'; qs.batDau(id); if (!d.k2.qua.includes(T)) d.k2.qua.push(T); const st = K.trangThaiK2(T); say(`Đèn sưởi ${T} °C: ` + (st.muoiChay ? 'NaCl bắt đầu nóng chảy, các ion không còn giữ vị trí cố định trong mạng.' : st.nenChay >= 1 ? 'các mạch paraffin trượt qua nhau, nến chảy. Mạng ion vẫn giữ khối và rung mạnh hơn.' : st.nenChay > 0 ? 'các mạch paraffin bắt đầu trượt qua nhau. Ion dao động quanh nút mạng.' : 'cả hai còn rắn, hạt chỉ rung tại chỗ.')); }
      if (id === 'kiem_k2' && d.k2.qua.length) { d.k2.kiem = true; d.dangSoi = 'k2'; say((xet(d.k2, 'K2') ? 'Em dự đoán đúng. ' : 'Dự đoán sai. ') + KHOANH.K2.chot); }
      return;
    }
    const cid = capId();
    if (cid) {
      const x = d.cap[cid], pl = M.phanLoai(cid);
      if ((id === 'doan' && !x.hien) || id === 'sua') { x.doan = key; if (!qs.gio.doan) qs.moCap(cid); if (id === 'sua') say(key === pl.loai ? 'Đúng. Phân loại khớp với Δχ và ngưỡng 0,4 / 1,7.' : 'Sai. So sánh Δχ với hai mốc 0,4 và 1,7 theo quy ước của bài.'); else say('Đã ghi dự đoán. Giờ kéo ' + M.capTheoId(cid).a + ' lại gần.'); }
      else if (id === 'keo' && x.doan && !x.lk) { if (!qs.gio.chay) {
        if (x.tua*giayCap(cid)>=2.8) x.tua=1.2/giayCap(cid);
        qs.moCap(cid,true);
        say('Theo dõi electron ở lớp ngoài cùng.');
      } }
      else if (id === 'kiem' && x.lk && !x.hien) {
        // Giữ dự đoán đã chốt ngay cả khi học sinh phân loại lại.
        x.duDoanDau=x.doan;
        x.hien = true; say(x.doan === pl.loai ? `Em dự đoán đúng. Δχ = ${pl.chuoi}, tương ứng với ${LOAI[pl.loai].toLowerCase()}.` : `Dự đoán sai. Em hãy so Δχ = ${pl.chuoi} với hai mốc 0,4 và 1,7 rồi chọn lại.`); }
      return;
    }
    if (step === 4) {
      const t = d.tt;
      if (id === 'xep') { t.xep = true; qs.batDau(id); say('Các ion xếp xen kẽ: Na⁺ cạnh Cl⁻ theo cả ba hướng.'); }
      else if (id === 'boc' && t.xep && A.xep>=1) {
        if (key === 'lop') {
          if (t.boc === 'lop' && t.lop >= M.SO_LOP_BOC) { say('Chỉ còn lớp đáy. Bấm "Ghép lại" để đặt các lớp về chỗ.'); return; }
          t.lop = t.boc === 'lop' ? t.lop + 1 : 1; t.boc = 'lop'; t.daBoc = true; qs.batDau(id,key);
          say(t.lop === 1 ? 'Đã nhấc lớp trên cùng. Na⁺ tâm ở giữa lớp giữa, Cl⁻ phía trên nó nằm ở lớp vừa nhấc.' : 'Đã nhấc thêm lớp giữa. Lớp đáy lộ ra: Cl⁻ ngay dưới Na⁺ tâm nằm giữa lớp đáy.');
        } else { t.boc = key; t.lop = 0; qs.batDau(id,key); if (key !== 'khong') t.daBoc = true; say(key === 'cat' ? 'Đã cắt khối qua Na⁺ tâm: nửa trước mờ đi.' : 'Đã ghép khối lại: các lớp về chỗ.'); }
      }
      else if (id === 'dem' && t.boc !== 'khong') { if (qs.gio.doan?.id==='mang') qs.dong(); const k = M.LAN_CAN_TAM.find((x) => !t.dem.includes(x)); if (k) { t.dem.push(k); say(`Đã đếm ${t.dem.length} ion sát Na⁺ tâm.`); } }
      else if (id === 'tl' && t.dem.length >= M.LAN_CAN_TAM.length) { t.tl = key; say(key === dapPhoiTri ? `Đúng rồi! Ion Na⁺ ở tâm có ${M.demLanCan()} ion Cl⁻ gần nhất.` : 'Chưa đúng. Đếm lại các ion đã đánh số trên mạng.'); }
      return;
    }
    if (step === 5) {
      if (id === 'T') {
        d.cum.T=Number(key);
        qs.moCum({...A.cum});
        say('Quan sát hai cụm khi nhiệt độ thay đổi.');
      } else if (id==='day_nhiet') {
        d.cum.T=NHIET_CUM.max;
        qs.moCum();
        say('So sánh hai cụm ở từng mức nhiệt độ.');
      }
      else if (id === 'tl') { d.cum.tl = key; say(M.CAU_CUM.chon.find((o) => o.k === key).vi_sao); }
      return;
    }
    if (id === 'doan_k5') { d.vd.doan5 = key; say('Đã ghi dự đoán. Kéo hạt muối xuống cốc nước (hoặc bấm nút).'); return; }
    if (id === 'do' && d.vd.doan5 && !d.vd.do) { d.vd.do = true; qs.batDau(id); say('Hạt muối rơi vào cốc. Các phân tử H₂O quay đầu về phía ion. Bấm "Chờ H₂O kéo ion ra".'); return; }
    if (id === 'kiem_k5' && d.vd.tha >= 3 && A.tan.every(x=>x.t===1)) { d.vd.kiem5 = true; const dung = (KHOANH.K5.chon.find((c) => c.k === d.vd.doan5) || {}).dung; say((dung ? 'Em dự đoán đúng. ' : 'Dự đoán sai. ') + `Ion tách ra đầu tiên có ${K.lanCanIon(M.THU_TU_TAN[0])} ion trái dấu sát bên, ít nhất trong khối. ` + KHOANH.K5.chot); return; }
    if (id === 'tha' && d.vd.do && A.k5do>=1 && A.tan.every(x=>x.t>=1) && d.vd.tha < 3) { d.vd.tha++; A.tan.push(...M.THU_TU_TAN.slice((d.vd.tha - 1) * 2, d.vd.tha * 2).map((x) => ({ id: x, t: 0 }))); qs.batDau(id); say('Phân tử H₂O bám vào Cl⁻ ở góc khối và Na⁺ kề nó, kéo cả hai rời mạng.'); }
    else { const q = M.CAU_VD.find((x) => x.id === id); if (q && d.vd.kiem5) { d.vd.tl[id] = key; say(q.chon.find((o) => o.k === key).vi_sao); } }
  }

  const done = (i) => {
    if (i === 0) return !!(d.soi.muoi && d.soi.nen && d.k1.kiem && d.k2.kiem);
    if (CAP_BUOC[i]) { const x = d.cap[CAP_BUOC[i]]; return x.hien && x.doan === M.phanLoai(CAP_BUOC[i]).loai; }
    if (i === 4) return d.tt.tl === dapPhoiTri;
    if (i === 5) return d.cum.tl === 'h';
    return d.vd.kiem5 && M.CAU_VD.every((q) => d.vd.tl[q.id] === q.chon.find((o) => o.dung).k);
  };
  /* ---------- màn Giải thích: ba khoảnh khắc vật thao tác (K2 đèn sưởi, K3 búa, K4 pin + bóng đèn) ở bảng Tham số ---------- */
  function actGiai(id, key) {
    const g = d.gk, xet = (o, k) => (KHOANH[k].chon.find((c) => c.k === o.doan) || {}).dung;
    if (id === 'xem') { g.xem = key || null; qs.batDau(id); say(key === 'k2' ? 'Đèn sưởi dưới muối và nến. Chọn mức nhiệt độ.' : key === 'k3' ? 'Búa lơ lửng. Đoán trước, rồi gõ (bấm nút hoặc chạm vào muối, vào nến trên sân khấu).' : key === 'k4' ? 'Pin nối bóng đèn qua hai cực. Đoán trước, rồi nối dây.' : 'Mạng ion cạnh mạch paraffin.'); return; }
    if (id === 'k2T') { g.xem = 'k2'; g.k2T = Number(key); qs.batDau(id); const st = K.trangThaiK2(g.k2T); say(`Đèn sưởi ${key} °C: ` + (st.muoiChay ? 'NaCl chảy.' : st.nenChay >= 1 ? 'nến chảy, NaCl vẫn giữ khối.' : 'NaCl giữ khối, mạng chỉ rung.')); return; }
    if (id === 'doan_k3') { g.k3.doan = key; g.xem = 'k3'; say('Đã ghi dự đoán. Gõ búa vào muối, rồi vào nến.'); return; }
    if ((id === 'go_muoi' || id === 'go_nen') && !g.k3.doan) { say('Chọn dự đoán trước khi gõ.'); return; }
    if (id === 'go_muoi' || id === 'go_nen') { g.xem = 'k3'; qs.batDau(id); if (id === 'go_muoi') { g.k3.muoi = true; A.k3m = 0; A.k3dang = 'muoi'; say('Búa gõ muối: lớp ion trên cùng trượt nửa ô, Na⁺ đối Na⁺, Cl⁻ đối Cl⁻…'); } else { g.k3.nen = true; A.k3n = 0; A.k3dang = 'nen'; say('Búa gõ nến: các mạch ép sát, xoè ra.'); } return; }
    if (id === 'kiem_k3' && g.k3.muoi && g.k3.nen) { g.k3.kiem = true; const n = K.canhK3({ muoi: 1 }).k3.cap; say((xet(g.k3, 'K3') ? 'Em dự đoán đúng. ' : 'Dự đoán sai. ') + `Sau khi trượt, có ${n} cặp ion cùng dấu đối diện. ` + KHOANH.K3.chot); return; }
    if (id === 'doan_k4') { g.k4.doan = key; g.xem = 'k4'; say('Đã ghi dự đoán. Nối dây vào muối rắn trước.'); return; }
    if ((id === 'noi_ran' || id === 'noi_dd') && !g.k4.doan) { say('Chọn dự đoán trước khi nối dây.'); return; }
    if (id === 'noi_ran' || id === 'noi_dd') { g.xem = 'k4'; qs.batDau(id); if (id === 'noi_ran') { g.k4.ran = true; g.k4.cur = 'ran'; say('Hai cực chạm muối rắn: ion bị giữ trong mạng, đèn tắt.'); } else { g.k4.dd = true; g.k4.cur = 'dd'; say('Hai cực nhúng nước muối: Na⁺ chạy về cực âm, Cl⁻ về cực dương, đèn sáng.'); } return; }
    if (id === 'kiem_k4' && g.k4.ran && g.k4.dd) { g.k4.kiem = true; say((xet(g.k4, 'K4') ? 'Em dự đoán đúng. ' : 'Dự đoán sai. ') + KHOANH.K4.chot); return; }
    if (id === 'lai') { qs.dong(); A.dien=0; d.gk = { xem: g.xem, k2T: K.NHIET_K2[0], k3: { doan: null, muoi: false, nen: false, kiem: false }, k4: { doan: null, ran: false, dd: false, cur: 'ran', kiem: false } }; A.k3m = A.k3n = 0; A.gT = K.NHIET_K2[0]; say('Đã đặt lại ba khoảnh khắc.'); }
  }
  function bangGiai(host) {
    const g = d.gk, nut = (text, on, f, { tat = false, chinh = false } = {}) => { const b = h('button', { class: 'hat-nut' + (chinh ? ' chinh' : ''), type: 'button', 'aria-pressed': String(!!on) }, text); b.disabled = tat; b.addEventListener('click', f); return b; };
    const chon = (id, k, dang) => h('div', { class: 'hat-nuts' }, KHOANH[k].chon.map((o) => nut(o.text, dang === o.k, () => actGiai(id, o.k),{tat:g[k.toLowerCase()].kiem})));
    host.append(h('h3', { class: 'lk-sub' }, 'Chọn thí nghiệm'), h('div', { class: 'hat-nuts' }, nut('Mạng + paraffin', !g.xem, () => actGiai('xem', null)), nut('Đèn sưởi', g.xem === 'k2', () => actGiai('xem', 'k2')), nut('Búa', g.xem === 'k3', () => actGiai('xem', 'k3')), nut('Pin + bóng đèn', g.xem === 'k4', () => actGiai('xem', 'k4'))));
    if (g.xem === 'k2') host.append(h('div', { class: 'hat-kk' }, h('h4', {}, 'K2 · Đèn sưởi'), h('p', {}, KHOANH.K2.q), h('div', { class: 'hat-nuts' }, K.NHIET_K2.map((T) => nut(T + ' °C', g.k2T === T, () => actGiai('k2T', String(T))))), d.k2.kiem ? h('p', { class: 'hat-chot' }, KHOANH.K2.chot) : h('p', { class: 'hat-note' }, 'Câu chốt hiện sau khi làm K2 ở màn Đặt vấn đề.')));
    if (g.xem === 'k3') host.append(h('div', { class: 'hat-kk' }, h('h4', {}, 'K3 · Búa'), h('p', {}, '1. Đoán: ' + KHOANH.K3.q), chon('doan_k3', 'K3', g.k3.doan), h('p', {}, '2. ' + KHOANH.K3.lam),
      h('div', { class: 'hat-nuts' }, nut('Gõ muối', g.k3.muoi, () => actGiai('go_muoi'), { tat: !g.k3.doan }), nut('Gõ nến', g.k3.nen, () => actGiai('go_nen'), { tat: !g.k3.doan })), h('p', {}, '3. So với dự đoán của em'),
      h('div', { class: 'hat-nuts' }, nut('Xem kết quả', g.k3.kiem, () => actGiai('kiem_k3'), { tat: !(g.k3.muoi && g.k3.nen), chinh: g.k3.muoi && g.k3.nen && !g.k3.kiem })), g.k3.kiem ? h('p', { class: 'hat-chot',role:'status' }, (nhanXet('K3',g.k3.doan,true)==='ok'?'Dự đoán đúng. ':'Dự đoán sai. ')+KHOANH.K3.chot) : null));
    if (g.xem === 'k4') host.append(h('div', { class: 'hat-kk' }, h('h4', {}, 'K4 · Pin + bóng đèn'), h('p', {}, '1. Đoán: ' + KHOANH.K4.q), chon('doan_k4', 'K4', g.k4.doan), h('p', {}, '2. ' + KHOANH.K4.lam),
      h('div', { class: 'hat-nuts' }, nut('Nối vào muối rắn', g.k4.cur === 'ran' && g.k4.ran, () => actGiai('noi_ran'), { tat: !g.k4.doan }), nut('Nối vào nước muối', g.k4.cur === 'dd' && g.k4.dd, () => actGiai('noi_dd'), { tat: !g.k4.doan })), h('p', {}, '3. So với dự đoán của em'),
      h('div', { class: 'hat-nuts' }, nut('Xem kết quả', g.k4.kiem, () => actGiai('kiem_k4'), { tat: !(g.k4.ran && g.k4.dd), chinh: g.k4.ran && g.k4.dd && !g.k4.kiem })), g.k4.kiem ? h('p', { class: 'hat-chot',role:'status' }, (nhanXet('K4',g.k4.doan,true)==='ok'?'Dự đoán đúng. ':'Dự đoán sai. ')+KHOANH.K4.chot) : null));
    host.append(h('div', { class: 'hat-nuts' }, nut('Làm lại thí nghiệm', false, () => actGiai('lai'))));
  }


  /* ---------- đồ thị thế năng (bảng phải, chạy cùng mô hình) ---------- */
  const dothi = new Set();
  function veDoThi(cv) {
    const c = cv.getContext('2d'), W = cv.width, H = cv.height, id = capId();
    c.clearRect(0, 0, W, H); c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H);
    c.font = '600 22px "IBM Plex Sans", system-ui'; c.fillStyle = '#14223a';
    if (!id) { c.fillText('Đồ thị thế năng có ở ba màn kéo cặp.', 24, 48); return; }
    const L = 60, R = W - 24, T = 50, B = H - 70, x0 = 0.7, x1 = 2.6, X = (x) => L + ((x - x0) / (x1 - x0)) * (R - L), Y = (u) => T + ((0.6 - u) / 1.7) * (B - T);
    c.fillText('Thế năng theo khoảng cách hai hạt nhân · ' + M.capTheoId(id).ten, 24, 32);
    c.strokeStyle = '#8b939c'; c.lineWidth = 2; c.beginPath(); c.moveTo(L, T); c.lineTo(L, B); c.lineTo(R, B); c.stroke();
    c.setLineDash([6, 6]); c.beginPath(); c.moveTo(L, Y(0)); c.lineTo(R, Y(0)); c.stroke(); c.setLineDash([]);
    c.strokeStyle = '#2463d6'; c.lineWidth = 3; c.beginPath(); for (let k = 0; k <= 120; k++) { const x = x0 + (k / 120) * (x1 - x0), y = Y(Math.min(0.6, M.theNang(id, x))); if (k) c.lineTo(X(x), y); else c.moveTo(X(x), y); } c.stroke();
    const p = M.diemDoThi(id, d.cap[id].kc); c.fillStyle = '#f08c00'; c.beginPath(); c.arc(X(Math.min(x1, p.x)), Y(Math.min(0.6, p.u)), 9, 0, 2 * Math.PI); c.fill();
    c.fillStyle = '#5b6773'; c.font = '500 20px "IBM Plex Sans", system-ui';
    c.fillText('khoảng cách →', R - 150, B + 30); c.fillText('độ dài liên kết', X(1) - 60, B + 30);
    c.save(); c.translate(26, B - 10); c.rotate(-Math.PI / 2); c.fillText('thế năng', 0, 0); c.restore();
    c.fillStyle = '#9a6b00'; c.fillText('Sơ đồ minh hoạ, chờ số của sách', L + 8, H - 10);
  }
  view.onFrame(() => { for (const cv of dothi) { if (!cv.isConnected) dothi.delete(cv); else veDoThi(cv); } });

  function bangPhanLoai() {
    return h('table', { class: 'hat-bang' }, h('thead', {}, h('tr', {}, h('th', { text: 'Cặp' }), h('th', { text: 'Dự đoán ban đầu' }), h('th', { text: 'Δχ' }), h('th', { text: 'Loại liên kết' }))),
      h('tbody', {}, CAP.map((c) => { const x = d.cap[c.id], pl = M.phanLoai(c.id); return h('tr', {}, h('td', { text: c.ten }), h('td', { text: x.doan ? LOAI[x.duDoanDau ?? x.doan] : '–' }),
        h('td', { class: x.hien ? 'hat-kq' : 'hat-an', text: x.hien ? pl.chuoi : 'ẩn' }), h('td', { class: x.hien ? 'hat-kq' : 'hat-an', text: x.hien && x.doan===pl.loai ? LOAI[pl.loai] : 'ẩn' })); })));
  }

  const lab = { proc: () => proc(), act: (_b, id, key) => act(id, key), stage: { onFrame: (f) => view.onFrame(f) },
    zoomPct: phong.zoomPct, zoomBy: phong.zoomBy, zoomReset: phong.zoomReset, dragMode: phong.dragMode };
  zoomBox(lab, shell.els.stage);

  ganKiemHat(() => {
    const goc = canh?.ketQua?.goc || (canh?.theo ? canh.theo.goc : step === 5 ? [...M.CUM_NUOC.goc, ...M.CUM_CH4.goc] : step === 0 && d.dangSoi === 'nen' ? [['p0C0', 'p0C1', 'p0C2', 109.47], ['p1C2', 'p1C3', 'p1C4', 109.47]] : []);
    /* sửa lỗi 11/12: cảnh nào có mạng NaCl (mở bài soi muối, Tinh thể kể cả lúc ion còn rời hay đang bóc, Giải thích, Vận dụng) thì luôn đo 6 lân cận của Na⁺ tâm, trên toạ độ mạng p0 */
    const idCo = new Set(canh ? canh.hat.map((x) => x.id) : []), coMang = M.MANG.hat.every((x) => idCo.has(x.id)) && canh.hat.some((x) => x.p0); /* 12/12: nước muối K4 dùng lại id ion nhưng mạng đã tan: không đo phối trí */
    const phoiTri = coMang ? [{ id: M.MANG.hat[M.TAM].id, can: 6, loc: (x) => x.el === 'Na' || x.el === 'Cl' }] : [];
    const an = [...CAP.map((c) => ({ s: M.phanLoai(c.id).chuoi, hien: d.cap[c.id].hien })), { s: 'Số ion Cl⁻ gần Na⁺ ở tâm nhất', hien: !!d.tt.tl }];
    if (canh?.khoanh?.uuTienHat) an.push({s:'/'+M.LAN_CAN_TAM.length, hien:d.tt.dem.length>=M.LAN_CAN_TAM.length});
    doVung();
    const khoi = coMang ? { ids: M.MANG.hat.map((x) => x.id), can: M.MANG.hat.length } : null; /* H1: ô 3×3×3 vẽ đủ 27 ion */
    return { view, canh, goc, phoiTri, khoi, an, facts: new URL('./facts.md', import.meta.url).href, bang: kiemBang(bangDayDu()), san, thuoc, kinh, tamNoi: () => tamNoiSan(shell.els.stage), vung: VC,
      bonVung: kinh, cotCan: cotDs(canh).length > 0 && !(A.xemVat && step > 0),
      chu: [...shell.els.panel.querySelectorAll('.hat-so, .hat-kq'), ...shell.els.card.querySelectorAll('.hat-so, .hat-kq'), ...san.querySelectorAll('.hat-ket-chu,.hat-the b,.hat-ti-le,.hat-dem,.hat-so-lieu .hat-x4,.hat-san-pham:not([hidden])')] };
  });

  return {
    lab, isDone: done,
    enter(i) { qs.dong(); step = i; feedback = ''; A.xemVat = false; vaoThiNghiem(); if(i===6 && d.vd.do){ A.k5do=1; for (const x of A.tan) x.t=1; } if (i === 0 && d.soi.muoi) A.k1Z = A.k1Dich = 1; },
    renderCard(i, host) {
      host.append(h('h2', { class: 'lk-q' }, steps[i].q));
      const ctx = i === 0 ? 'Khi cùng được đun nóng từ 40 °C, vì sao nến chảy trước hạt muối Bạc Liêu? Hãy phóng to từng mẫu để so sánh cách các hạt sắp xếp.'
        : CAP_BUOC[i] ? 'Dự đoán rồi kéo hạt bên trái. Nét cam đánh dấu cặp đang xét. Đây là các bước đọc mô hình, không mô tả diễn biến phản ứng.' + (CAP_BUOC[i]==='CH'?' Nét đứt giữa các H chỉ giúp nhìn ra tứ diện.':'')
          : i === 4 ? 'Na⁺ tâm nằm sâu trong khối. Bóc lớp hoặc cắt khối để thấy nó, rồi chạm từng ion nằm sát Na⁺ tâm để đếm.'
            : i === 5 ? 'Chọn một mức nhiệt hoặc bấm 100 → 400 K để xem cả lượt. Nét đứt lam là liên kết hydrogen giữa các phân tử H₂O. Mô hình so sánh độ dễ tách của hai cụm, không thể hiện đầy đủ các pha của chất.'
              : 'Đoán trước, rồi kéo hạt muối xuống cốc nước. Xem các phân tử H₂O quay đầu nào về phía Na⁺, đầu nào về phía Cl⁻, và ion nào bị kéo ra trước.';
      host.append(h('p', { class: 'lk-ctx' }, ctx));
      if (CAP_BUOC[i] && done(i)) { const c = M.capTheoId(CAP_BUOC[i]), pl = M.phanLoai(c.id);
        host.append(h('p', { class: 'lk-task' }, h('span', { class: 'hat-kq', text: `Δχ = |${so(CHI[c.b])} − ${so(CHI[c.a])}| = ${pl.chuoi} → ${LOAI[pl.loai]}` })));
        const chot={
          CH:'C góp 4 electron, mỗi H góp 1. Bốn cặp chung giúp C đủ 8 electron lớp ngoài và mỗi H đủ 2. CH₄ có dạng tứ diện đều, đối xứng nên không phân cực.',
          OH:'O có 6 electron hoá trị, dùng chung 2 cặp với 2 H và giữ 2 cặp riêng. O đủ 8 electron, mỗi H đủ 2. H₂O gấp khúc nên hai moment liên kết không triệt tiêu, phân tử phân cực.',
          NaCl:'Na nhường 1 electron cho Cl. Na⁺ và Cl⁻ hút nhau. Trong tinh thể, mỗi ion tương tác với nhiều ion khác. NaCl biểu thị tỉ lệ 1 ∶ 1 trong mạng.'
        };
        host.append(h('p',{class:'lk-ctx'},chot[c.id]));
      }
      if (feedback) host.append(h('p', { class: 'lk-task', role: 'status' }, feedback));
    },
    renderPanel(i, host) {
      if (i === 4 && giaiMo()) { bangGiai(host); return; }
      host.append(h('h3', { class: 'lk-sub' }, 'Mô hình hạt'));
      if (CAP_BUOC[i]) {
        const c = M.capTheoId(CAP_BUOC[i]), x = d.cap[c.id];
        host.append(h('div', { class: 'hat-chi' }, h('span', { class: 'hat-so', text: `χ(${c.a}) = ${so(CHI[c.a])}` }), h('span', { class: 'hat-so', text: `χ(${c.b}) = ${so(CHI[c.b])}` })),
          h('p', { class: 'hat-note' }, 'Theo quy ước của bài trên thang Pauling, Δχ < 0,4 coi là không phân cực, 0,4 ≤ Δχ < 1,7 là phân cực, Δχ ≥ 1,7 dự đoán liên kết ion.'));
        const r = h('input', { type: 'range', min: 0, max: 100, value: Math.round(x.kc * 100), disabled: !x.doan, 'aria-label': `Khoảng cách ${c.a}–${c.b}: kéo sang phải để lại gần` });
        r.addEventListener('input', () => { if (!x.doan) return; qs.keoCap(c.id,Number(r.value)/100); });
        r.addEventListener('change', () => { thaCap(); shell.save(); });
        host.append(h('label', { class: 'hat-keo' }, h('span', {}, 'Khoảng cách: xa ← → gần'), r), !x.doan && h('p', { class: 'hat-note' }, 'Chọn dự đoán ở thanh chạy hoặc tab Hướng dẫn để mở thanh kéo.'));
        host.append(h('h3', { class: 'lk-sub' }, 'Bảng phân loại ba cặp'), bangPhanLoai());
      } else if (i === 4) {
        host.append(h('p', {}, h('span', { class: 'hat-so', text: `Đã đếm: ${d.tt.dem.length} ion` })));
        if (d.tt.tl) host.append(h('p', {}, h('span', { class: 'hat-kq', text: `Số ion Cl⁻ gần Na⁺ ở tâm nhất là ${M.demLanCan()}.` })));
        host.append(h('p', { class: 'hat-note' }, d.dac ? 'Đặc khít: cầu vẽ theo bán kính ion Na⁺ 102 pm, Cl⁻ 181 pm.' : 'Cầu–que: cầu thu nhỏ, que nối hai ion kề cách nhau 283 pm. Bấm "Đặc khít" để xem cầu theo bán kính ion thật.'));
      } else if (i === 5) {
        host.append(h('p', { class:'hat-nhiet-cum' },Math.round(A.cum.T)+' K'),
          h('p', { class: 'hat-note' }, 'Thang 100–400 K. Mốc tách của hai cụm trong mô hình chờ đối chiếu SGK Bài 13.'));
      } else if (i === 6) host.append(h('p', {}, h('span', { class: 'hat-so', text: `Lượt nước kéo: ${d.vd.tha} · ion rời mạng: ${A.tan.length}` })), h('p', { class: 'hat-note' }, d.vd.do ? 'Muối đã ở trong cốc nước.' : 'Kéo hạt muối trên sân khấu xuống cốc để đổ.'));
      else {
        host.append(h('p', {}, 'Phóng to hạt muối, sau đó đun muối và nến cùng lúc bằng đèn sưởi. Bấm cột vật thật để quay về cảnh vật thật.'));
        if (d.soi.muoi) { const r = h('input', { type: 'range', min: 0, max: 100, value: Math.round(A.k1Z * 100), 'aria-label': 'Độ phóng từ hạt muối đến mạng ion' }); r.addEventListener('input', () => { d.dangSoi = 'muoi'; A.k1Dich = Number(r.value) / 100; A.k1Z = A.k1Dich; if(qs.gio.doan?.id!=='soi') qs.batDau('soi'); qs.gio.tua(A.k1Dich); }); host.append(h('label', { class: 'hat-keo' }, h('span', {}, 'Độ phóng từ hạt muối đến mạng ion'), r)); }
        if (d.k2.doan) host.append(h('p', {}, 'Đèn sưởi:'), h('div', { class: 'hat-nuts' }, K.NHIET_K2.map((T) => { const b = h('button', { class: 'hat-nut', type: 'button', 'aria-pressed': String(d.dangSoi === 'k2' && d.k2.T === T) }, T + ' °C'); b.addEventListener('click', () => act('nhiet', String(T))); return b; })));
      }
      if (i >= 4) host.append(h('h3', { class: 'lk-sub' }, 'Bảng phân loại ba cặp'), bangPhanLoai());
    },
    mix: {
      verdict(){
        const rows=proc().steps.filter(s=>s.verdict);
        const row=rows.find(s=>s.next)||rows.at(-1);
        if(!row)return null;
        const kind=row.verdict;
        const ten=row.id.startsWith('doan_k')?row.id.slice(-2).toUpperCase():row.id==='doan'||row.id==='sua'?'Dự đoán':'Trả lời';
        return {kind,text:kind==='wait'?'Chưa kiểm tra':ten+(kind==='ok'?' đúng':' sai')};
      },
      nextAction(i) {
        const g=qs.gio;
        if (i===4 && g.doan?.id==='xep' && A.xep<1)
          return g.chay ? {label:'Đang xếp mạng…',disabled:true} : {label:'Tiếp tục xếp',act:()=>g.doi()};
        if (g.doan && g.t<1 && ((i===6 && !d.vd.kiem5) || (i===0 && g.doan.id==='soi' && !d.k1.kiem))) {
          return g.chay ? {label:g.doan.ten(g.t),disabled:true} : {label:'Tiếp tục quan sát',act:()=>g.doi()};
        }
      },
      sanRong: true, bid: BID, bindScene: (fn) => { sceneId = fn; },
      chart(host) { const cv = h('canvas', { class: 'hat-dothi', width: 640, height: 400, 'aria-label': 'Đồ thị thế năng theo khoảng cách hai hạt nhân, sơ đồ minh hoạ' }); host.append(cv); dothi.add(cv); veDoThi(cv); },
      reset(i) {
        qs.dong(); A.xemVat = false;
        if (i === 0) { d.soi = {}; d.dangSoi = null; d.k1 = { doan: null, kiem: false }; d.k2 = { doan: null, T: K.NHIET_K2[0], qua: [], kiem: false }; A.k1Z = A.k1Dich = 0; A.k2Tc = K.NHIET_K2[0]; }
        else if (CAP_BUOC[i]) { d.cap[CAP_BUOC[i]] = { doan: null, kc: 0, lk: false, hien: false };  }
        else if (i === 4 && giaiMo()) actGiai('lai');
        else if (i === 4) { A.boc.fill(0); A.xep=A.cat=0; d.tt = { xep: false, boc: 'khong', lop: 0, daBoc: false, dem: [], tl: null }; }
        else if (i === 5) { d.cum = { T: 100, thay: false, tl: null }; datCum(); }
        else { d.vd = { tha: 0, tl: {}, doan5: null, do: false, kiem5: false }; A.tan = []; A.k5do = 0; }
        say('Đã đặt lại màn.');
      },
    },
  };
}
