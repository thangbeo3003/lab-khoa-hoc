// BỘ MÁY DẠNG MÔ HÌNH HẠT · BỐ CỤC BỐN VÙNG chung 2D/3D (LOGIC_FINAL_MO_HINH_HAT mục 4.7, chủ 12/12 "2d cũng define kiểu này mà - 3d cũng kiểu mô hình thế này k").
// Lối "từ thứ mắt thấy vào thứ mắt không thấy":
//   ① DẢI THẺ HẠT trên sân khấu: chỉ hạt có trong màn, mỗi thẻ = ảnh cầu cùng chất liệu + công thức (thay chú giải màu);
//   ② CỘT VẬT THẬT bên trái: ảnh kho assets/flat/vat_*.webp dùng chung cho 2D và 3D, kèm thước cm; màn cặp nguyên tử bỏ cột;
//      ô kính soi góc cũ (mục 4.2) gộp vào đây: bấm cột thì xem vật thật;
//   ③ VÒNG KÍNH: ô vuông lớn nhất giữa sân khấu né mọi tấm nổi (kit/hat/vung_chua.js, mô hình canh vào chính ô này); 2D: đĩa sáng + viền tròn + mũi tên từ ② ghi ×10⁷;
//      3D: viền kính tròn mờ quanh mép, mũi tên thay bằng máy quay bay (K1);
//   ④ DÒNG KẾT LUẬN dưới sân khấu: chỉ hiện chữ sau khi xong việc của màn (L5); trước đó giữ chỗ (khung đứt) để bố cục không nhảy.
// Bốn vùng ĐẶT TỪ CÙNG MỘT HÀM (boCuc) theo cỡ sân khấu, không theo mode: bấm đổi 2D ↔ 3D không nhảy (H14 so khung bao ±2 %).
// Thuần tính (boCuc, doH14, hopChong) chạy được bằng node; dungBonVung cần DOM.
import { boCucHaiCum, boCucMauCot, oVat } from './bong_bong.js';
import { phongKhoanh } from './phong.js';
import { toMau, mauChat, mauHat, chonChat } from './mau_hat.js';
import { anhVat, TEN_VAT } from './kinh_soi.js';
import { THAP_H, vungKhoanh, boCucKhoanh, chieuVat, non } from './bong_bong.js';

export const TREN = 56; /* đỉnh dải thẻ và cột: dưới chip tên màn, cụm nút 2D/3D, ô phóng */
export const DAI_H = 50, KET_H = 60, LE = 12; /* kết luận cao cố định (3 dòng) để bố cục không nhảy khi câu chốt hiện */
/* KHUNG THẤP (sân khấu < THAP_H = 420 px cao, vd 850 × 800; TK3 12/12): ① dải thẻ gộp lên hàng nút trên (giữa chip tên màn và cụm 2D/3D),
   ④ kết luận tối đa 2 dòng (cao 40), để vòng kính / bong bóng còn đủ lớn (H16: bong bóng ≥ 200 px) */
export const KET_H_THAP = 40, DAI_H_THAP = 38;
export const thap = (H) => H < THAP_H;
export const KET_CHUA = KET_H + LE + 10; /* phần đáy giữ cho dòng kết luận: thước, nút Đặc khít, hộp Lewis 2D đặt trên mức này */
/* Cỡ vật thật trong ô cột (cm, bai_tu_dat: ước cỡ ảnh kho, không hiện số): thước 1 cm (hay 1 mm khi vật nhỏ hơn 1 cm) tính theo đó */
export const CO_VAT_CM = { muoi: 2, nen: 10, nuoc: 0.6 };

/* Khung ①, ②, ④ (điểm ảnh, gốc trái trên sân khấu W × H). ② null khi màn không có vật thật. ③ do vungChua đo tấm nổi thật (gồm ①, ②, ④) */
export function boCuc(W, H, { cot = true, tren = TREN } = {}) {
  const cw = thap(H) ? 96 : Math.round(Math.max(96, Math.min(168, W * 0.17))), kh = thap(H) ? KET_H_THAP : KET_H; /* khung thấp: cột ② hẹp nhất (96) */
  const ket = { l: LE, t: H - LE - kh, r: W - LE, b: H - LE };
  const kw = Math.min(W - 2 * LE, 760); ket.l = Math.round((W - kw) / 2); ket.r = ket.l + kw;
  const dai = { t: tren, b: tren + DAI_H };
  const c = cot ? { l: LE, t: tren, r: LE + cw, b: ket.t - 10 } : null;
  return { dai, cot: c, ket, cw };
}
/* Hai khung có chồng nhau quá `tho` điểm ảnh không */
export const chong = (a, b, tho = 1) => !!a && !!b && a.l < b.r - tho && a.r > b.l + tho && a.t < b.b - tho && a.b > b.t + tho;
export function hopChong(v) { const ds = Object.entries(v).filter(([, x]) => x), loi = []; for (let i = 0; i < ds.length; i++) for (let j = i + 1; j < ds.length; j++) if (chong(ds[i][1], ds[j][1])) loi.push(`${ds[i][0]} chồng ${ds[j][0]}`); return loi; }
/* H14 thuần tính: hai bộ khung bốn vùng (2D và 3D, cùng màn, cùng cỡ), mỗi mép lệch ≤ tol × cạnh sân khấu. Trả lỗi (rỗng = đạt) */
export function doH14(a, b, W, H, tol = 0.02) {
  const loi = [];
  for (const k of ['dai', 'cot', 'vong', 'ket']) {
    const x = a[k], y = b[k];
    if (!x && !y) continue; if (!x || !y) { loi.push(`${k}: có ở một mode, thiếu ở mode kia`); continue; }
    const d = Math.max(Math.abs(x.l - y.l) / W, Math.abs(x.r - y.r) / W, Math.abs(x.t - y.t) / H, Math.abs(x.b - y.b) / H);
    if (d > tol) loi.push(`${k} lệch ${(d * 100).toFixed(1)} %`);
  }
  return loi;
}

const CSS = `
.hat-san > :is(canvas,.hat-chips,.hat-khoanh4){clip-path:var(--hat-cat,none)}
/* Dữ liệu đứng yên khi phóng. Thanh tua và số liệu dùng chung bề rộng. */
.hat-so-lieu{position:absolute;z-index:6;left:50%;transform:translateX(-50%);box-sizing:border-box;
  display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 16px;
  background:#fff;border:1px solid #ccd3df;border-radius:14px 14px 0 0;
  font:600 13px/16px "IBM Plex Sans",system-ui;color:#182542;font-variant-numeric:tabular-nums;white-space:nowrap}
.hat-san .hat-ket4,.hat-san .hat-ket4.qs-mo{border-radius:0 0 14px 14px;height:50px;border-top:0}
.hat-dai4,.hat-dai4 span{display:flex;align-items:center;gap:12px}
.hat-dai4 span{gap:5px}
.hat-dai4 small,.hat-so-lieu small{display:block;font:500 11px/14px "IBM Plex Sans",system-ui;color:#58667a}
.hat-dai4 canvas{width:24px;height:24px}
.hat-dai4 b{font-size:15px}
.hat-dai4:has(.hat-ten-khoi){display:grid;grid-template-columns:auto auto;gap:1px 10px}
.hat-dai4 .hat-ten-khoi{grid-column:1/-1}
.hat-dai4:has(.hat-ten-khoi) canvas{width:20px;height:20px}
.hat-so-lieu.hep .hat-dai4:has(.hat-ten-khoi){row-gap:0}
.hat-so-lieu.hai-hang .hat-dai4:has(.hat-ten-khoi){display:flex}
.hat-so-lieu .hat-thuoc,.hat-so-lieu .hat-dac{position:static;border-radius:8px;box-shadow:none;flex:none}
.hat-so-lieu .hat-thuoc{padding:0;border:none;background:none;font-size:11px;line-height:14px}
.hat-so-lieu .hat-dac{padding:6px 10px;font-size:12px}
.hat-so-lieu .hat-ti-le,.hat-so-lieu .hat-dem{padding-left:14px;border-left:1px solid #dfe4ec}
.hat-so-lieu .hat-dem strong{color:#4e43d3;font-size:15px}
.hat-so-lieu .hat-ti-le small{max-width:none}
.hat-so-lieu .hat-x4{position:static;transform:none;border:0;padding:0}
.hat-so-lieu.hep{padding:0 9px;gap:5px;font-size:12px}
.hat-so-lieu.hep .hat-dai4{gap:7px}
.hat-so-lieu.hep .hat-dai4 span{gap:3px}
.hat-so-lieu.hep .hat-dai4 canvas{width:18px;height:18px}
.hat-so-lieu.hep .hat-dai4 b{font-size:13px}
.hat-so-lieu.hep :is(.hat-ti-le,.hat-dem){padding-left:7px}
.hat-so-lieu.hep .hat-dac{padding:5px 7px}
.hat-so-lieu.hai-hang{display:grid;grid-template-columns:auto auto auto;justify-items:center;column-gap:5px;row-gap:0}
.hat-so-lieu.hai-hang .hat-dai4{grid-column:1/3;justify-self:start}
.hat-so-lieu.hai-hang .hat-ti-le{border:0;justify-self:end}
.hat-so-lieu.hai-hang .hat-dem{border:0;padding:0;justify-self:start}
.hat-so-lieu.hai-hang .hat-dem small{display:inline;margin-right:5px}
.hat-so-lieu.hai-hang .hat-thuoc{justify-self:end}
.hat-san.ngan .hat-ket4{height:44px;bottom:8px}
.hat-can-canh{display:flex;flex:1;min-height:0;flex-direction:column;align-items:center;justify-content:center;border-top:1px solid #e3e7ea;padding:6px 0 9px;gap:3px}
.hat-can-canh div{width:72%;max-width:92px;aspect-ratio:1;max-height:62%;position:relative;overflow:hidden}
.hat-can-canh img{position:absolute;height:165%;width:auto;left:50%;top:50%;transform:translate(-56%,-55%)}
.hat-can-canh span{color:#5b6773;font-size:11px;line-height:14px}
.hat-can-canh strong{font-size:12px;line-height:15px;font-weight:600;text-align:center}
.hat-khoanh4.mau-cot{z-index:7}
.hat-cot4{position:absolute;z-index:6;left:${LE}px;top:${TREN}px;box-sizing:border-box;display:flex;flex-direction:column;border-radius:14px;background:rgba(255,255,255,.94);border:1px solid #c9d1d7;box-shadow:0 4px 12px #1d16441a;overflow:hidden;cursor:pointer;font:600 12px/16px "IBM Plex Sans",system-ui;color:#14223a}
.hat-cot4>small{display:block;padding:6px 10px 0;font:600 11px/14px "IBM Plex Sans",system-ui;color:#5b6773;letter-spacing:.02em}
.hat-cot4 canvas{display:block;flex:1;min-height:40px;width:100%}
.hat-cot4 b{display:block;padding:4px 10px 8px;border-top:1px solid #e3e7ea;font-weight:600;background:#fff}
.hat-cot4 b small{display:block;font-weight:500;color:#5b6773}
/* Giữ sân khấu ổn định cả lúc ba phương án dự đoán xuống dòng. */
.ds.ux-mix.ux-mix:not(.mx-present) .lk-main:has(.hat-san:is(.thi-nghiem,.co-thiet-bi)){
  grid-template-rows:auto minmax(424px,1fr) auto max-content!important;
  overflow-y:auto!important;
}
@media(max-width:999px){
  .ds.ux-mix.ux-mix:not(.mx-present) .lk-main:has(.hat-san:is(.thi-nghiem,.co-thiet-bi)){
    grid-template-rows:minmax(466px,1fr) max-content 48px minmax(136px,var(--mx-duoi))!important;
  }
}
/* Hai kính 200 px và vật bên dưới cần đủ chiều cao ở bố cục bảng dưới. */
@media(max-width:999px){
  .ds.ux-mix.ux-mix:not(.mx-present) .lk-main:has(.hat-san.hai-kinh){
    grid-template-rows:minmax(560px,1fr) minmax(56px,auto) 48px minmax(164px,var(--mx-duoi)) !important;
    overflow-y:auto !important;
  }
}
.hat-vong4{position:absolute;z-index:2;pointer-events:none;border-radius:50%;box-sizing:border-box}
.hat-vong4.is-2d:not(.so-do){border:2px solid #c3ccd3;box-shadow:0 2px 12px #1d164414}
.hat-vong4.is-3d:not(.so-do){border:12px solid rgba(255,255,255,.26);box-shadow:inset 0 0 0 1px rgba(120,135,150,.32),0 0 0 1px rgba(120,135,150,.22),inset 0 10px 26px rgba(255,255,255,.28),0 6px 22px #1d164410}
.hat-mui4{position:absolute;z-index:5;pointer-events:none;overflow:visible}
.hat-ket4{position:absolute;z-index:6;bottom:${LE}px;left:50%;transform:translateX(-50%);height:${KET_H}px;overflow:hidden;box-sizing:border-box;display:flex;align-items:center;gap:8px;padding:4px 14px;border-radius:14px;font:500 12.5px/16px "IBM Plex Sans",system-ui;color:#5b6773;border:1px dashed #c9d1d7;background:rgba(255,255,255,.6)}
.hat-ket4.co{border:1px solid #6254f4;background:#fff;color:#14223a;box-shadow:0 2px 10px #1d16441a}
.hat-ket4 b{font-weight:700;color:#3d33b8;white-space:nowrap}
.hat-ket4 i{font-style:normal;font:500 11px/14px "IBM Plex Mono",monospace;color:#8a95a1;white-space:nowrap}
.hat-ket4.thap{height:${KET_H_THAP}px;padding:3px 12px;font-size:12px;line-height:15px}.hat-ket4.thap .hat-ket-chu{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.hat-dai4.thap{height:${DAI_H_THAP}px;padding:0 6px;gap:4px;font-size:12px}.hat-dai4.thap img,.hat-dai4.thap canvas{width:22px;height:22px}.hat-dai4.thap small{max-width:52px;font-size:10px;line-height:12px}
.hat-khoanh4{position:absolute;inset:0;z-index:3;pointer-events:none}
.hat-khoanh4 svg{position:absolute;left:0;top:0;overflow:visible}
.hat-bong4{position:absolute;border-radius:50%;box-sizing:border-box;border:2px solid #b9c3cb;box-shadow:0 3px 16px #1d164418,inset 0 0 0 1px rgba(255,255,255,.7)}
.hat-mat4{position:absolute}
.hat-x4{position:absolute;z-index:4;transform:translate(-50%,-50%);padding:1px 8px;border-radius:999px;background:#fff;border:1px solid #6254f4;font:600 12px/17px "IBM Plex Sans",system-ui;color:#3d33b8;white-space:nowrap}
.hat-vat4{position:absolute;pointer-events:auto;touch-action:none;border-radius:12px}
.hat-vat4.keo{cursor:grab}.hat-vat4.cham{cursor:pointer}
`;
function napCss() { if (typeof document === 'undefined' || document.getElementById('hat-bonvung-css')) return; const s = document.createElement('style'); s.id = 'hat-bonvung-css'; s.textContent = CSS; document.head.append(s); }

/* ảnh cầu nhỏ cho thẻ hạt: chất liệu cao cấp dùng ảnh Cycles (assets/hat), nhựa vẽ bằng công thức đèn của 3D (toMau) */
const ANH_THE = new Map();
function anhThe(el, chat) {
  const n = document.createElement('canvas');
  n.width = n.height = 56;
  const g = n.getContext('2d');
  /* cloneNode không sao chép điểm ảnh canvas. Luôn vẽ trước khi gắn thẻ. */
  if (!ANH_THE.has(el)) {
    const im = g.createImageData(56, 56), R = 27;
    for (let y = 0; y < 56; y++) for (let x = 0; x < 56; x++) {
      const nx = (x + 0.5 - 28) / R, ny = -(y + 0.5 - 28) / R, r2 = nx * nx + ny * ny;
      if (r2 > 1) continue;
      im.data.set([...toMau(mauHat(el), [nx, ny, Math.sqrt(1 - r2)]), 255], (y * 56 + x) * 4);
    }
    ANH_THE.set(el, im);
  }
  g.putImageData(ANH_THE.get(el), 0, 0);
  if (chat !== 'nhua') {
    const im = new Image();
    im.onload = () => { g.clearRect(0, 0, 56, 56); g.drawImage(im, 0, 0, 56, 56); };
    im.src = new URL(`../../../assets/hat/${chat}_${el}.webp`, import.meta.url).href;
  }
  return n;
}

/* Dựng bốn vùng trên sân khấu `san`. onBamCot: bấm cột (xem vật thật). Trả api (tương thích ô kính soi cũ: el, canvas, dat) */
/* tren(): đỉnh dải thẻ và cột (điểm ảnh): dưới tấm tên màn thật của shell (màn Giải thích có tên hai dòng), cùng số ở 2D và 3D */
export function dungBonVung(san, { ve3d = false, onBamCot = null, chat = 'thuy_tinh', tren = () => TREN, thuoc = null, onVat = null } = {}) {
  napCss(); chat = chonChat(chat);
  const mk = (tag, cls) => { const e = document.createElement(tag); e.className = cls; return e; };
  const dai = mk('div', 'hat-dai4'), cot = mk('div', 'hat-cot4'), vong = mk('div', 'hat-vong4 ' + (ve3d ? 'is-3d' : 'is-2d')), ket = mk('div', 'hat-ket4');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'hat-mui4');
  const cotTieu = mk('small', ''), cv = document.createElement('canvas'), nhan = document.createElement('b');
  cotTieu.textContent = 'VẬT THẬT'; cot.append(cotTieu, cv, nhan); cot.setAttribute('role', 'button'); cot.tabIndex = 0;
  cot.addEventListener('click', () => onBamCot && onBamCot()); cot.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onBamCot && onBamCot(); } });
  /* KHOẢNH KHẮC (mục 4.9): lớp viền bong bóng, mặt nạ tròn (3D), hình nón, nhãn ×10⁷, vùng chạm vật thật */
  const kh = mk('div', 'hat-khoanh4'), khSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), vatO = mk('div', 'hat-vat4');
  const nhiet = mk('span','hat-x4');
  nhiet.hidden = true;
  kh.append(khSvg, vatO); kh.hidden = true;
  const thanh = mk('div','hat-so-lieu'), tiLe = mk('div','hat-ti-le'), dem = mk('div','hat-dem');
  thanh.setAttribute('aria-label','Số liệu mô hình');
  dem.setAttribute('aria-live','polite');
  dem.append(Object.assign(mk('small',''),{textContent:'Đã đếm'}),mk('strong',''));
  const gan = mk('div','hat-can-canh'), anhGan = mk('img',''), oAnh = mk('div','');
  anhGan.alt = ''; oAnh.append(anhGan);
  gan.append(oAnh,Object.assign(mk('span',''),{textContent:'Nhìn gần:'}),mk('strong',''));
  gan.hidden = tiLe.hidden = dem.hidden = true;
  cot.insertBefore(gan,nhan);
  thanh.append(dai,tiLe,dem,nhiet);
  if (thuoc) thanh.append(thuoc);
  san.append(vong, svg, kh, thanh, cot, ket);
  let khoaDai = null, khoaCot = null, khoaKet = null, ds = [], chay = 0, khung = null, khoaKh = '', netCu = '';
  const bongEl = [];
  const api = {
    el: cot, canvas: cv, dai, vong, ket, svg, thanh, dem, anhGan,
    get ds() { return ds; }, get chay() { return chay; },
    /* tương thích kinh_soi.dat(kieu, { dangXemVat }) */
    dat(kieu, o = {}) { api.datCot(kieu ? [kieu] : null, o); },
    /* ② cột: danh sách vật (theo thứ tự trên xuống), chay 0..1 (nến chảy, K2) */
    datCot(list, { dangXemVat = false, canCanh = null, thietBi = false, chay: c = 0, W = san.clientWidth, H = san.clientHeight } = {}) {
      ds = list && list.length ? list : []; chay = c;
      const T0 = Math.round(tren()), b = boCuc(W, H, { cot: !!ds.length, tren: T0 });
      cot.hidden = !ds.length;
      api.canCanh = canCanh;
      api.thietBi = thietBi;
      san.classList.toggle('co-thiet-bi',thietBi);
      gan.hidden = !canCanh;
      if (canCanh && anhGan.getAttribute('src') !== new URL(canCanh.anh,import.meta.url).href) {
        anhGan.src = new URL(canCanh.anh,import.meta.url).href;
        gan.lastChild.textContent = canCanh.ten;
      }
      const haiHang = !tiLe.hidden && W < 530;
      const ngan = H < 510;
      san.classList.toggle('ngan',ngan);
      const cao = haiHang ? 68 : ngan ? 42 : 48, day = H-(ngan ? 52 : LE+50)-cao;
      thanh.classList.toggle('hep',W<700);
      thanh.classList.toggle('hai-hang',haiHang);
      Object.assign(thanh.style,{width:b.ket.r-b.ket.l+'px',height:cao+'px',top:day+'px'});
      api.day = day;
      const caoCot = thietBi ? Math.round((day-T0)*.44) : day-T0-10;
      if (thietBi) b.cw = Math.round(Math.max(108,Math.min(W*.21,180)));
      if (b.cot) Object.assign(cot.style,{top:T0+'px',width:b.cw+'px',height:caoCot+'px'});
      nhan.hidden = thietBi;
      const key = [ds.join(','),dangXemVat,canCanh?.anh,thietBi,Math.round(c*20),caoCot,b.cw].join('|');
      if (key === khoaCot) return; khoaCot = key;
      nhan.replaceChildren(document.createTextNode(ds.map((k) => TEN_VAT[k] || k).join(' · ')), Object.assign(document.createElement('small'), { textContent: dangXemVat ? 'đang xem vật thật' : 'bấm để xem vật thật' }));
      cot.setAttribute('aria-label', 'Vật thật: ' + ds.map((k) => TEN_VAT[k] || k).join(', ') + '. Bấm để xem vật thật');
      requestAnimationFrame(veCot2D);
    },
    /* ① dải thẻ: hạt của màn [{ el, nhan }] (trùng công thức thì gộp) */
    datDai(hat, so = null) {
      tiLe.hidden = dem.hidden = !so;
      if (so) {
        if (tiLe.dataset.tiLe !== so.tiLe) {
          tiLe.dataset.tiLe = so.tiLe;
          tiLe.replaceChildren(Object.assign(mk('small',''),{textContent:so.nguCanh}),document.createTextNode(so.tiLe));
          tiLe.title = so.giaiThich;
        }
        if (dem.lastChild.textContent !== so.dem) dem.lastChild.textContent = so.dem;
      }
      const ds2 = []; const thay = new Set(); for (const x of hat || []) { const k = x.nhan || x.el; if (thay.has(k)) continue; thay.add(k); ds2.push({ el: x.el, nhan: k }); }
      const key = ds2.map(x => x.el+x.nhan+(so?.demHat[x.el] ?? '')).join(',');
      if (key === khoaDai) return;
      khoaDai = key;
      const nodes = [];
      if (so) nodes.push(Object.assign(mk('small','hat-ten-khoi'),{textContent:'Khối '+so.canh+' × '+so.canh+' × '+so.canh}));
      if (!ds2.length) nodes.push(Object.assign(mk('small',''),{textContent:'Phóng to để xem hạt'}));
      for (const x of ds2) {
        const s = mk('span','hat-the'); s.dataset.el=x.el;
        s.append(anhThe(x.el,chat),document.createTextNode(x.nhan));
        if (so) {
          s.append(Object.assign(mk('b',''),{textContent:so.demHat[x.el]}));
          s.title = so.moTa;
        }
        nodes.push(s);
      }
      dai.replaceChildren(...nodes);
    },
    /* ④ dòng kết luận: { s, nguon } hoặc null (giữ chỗ) */
    datKet(kl, W = san.clientWidth) {
      api.kl = kl; const key = kl ? kl.s + kl.nguon : ''; ket.style.width = boCuc(W, san.clientHeight).ket.r - boCuc(W, san.clientHeight).ket.l + 'px'; ket.classList.toggle('thap', thap(san.clientHeight));
      if (key === khoaKet) return; khoaKet = key;
      ket.classList.toggle('co', !!kl);
      if (kl) ket.replaceChildren(Object.assign(document.createElement('b'), { textContent: 'Kết luận' }), Object.assign(document.createElement('span'), { className: 'hat-ket-chu', textContent: kl.s }), Object.assign(document.createElement('i'), { textContent: kl.nguon }));
      else ket.replaceChildren(Object.assign(document.createElement('span'), { textContent: 'Kết luận của màn hiện ở đây khi em làm xong việc.' }));
    },
    /* ③ vòng kính: { cx, cy, s } (ô vuông chừa của vungChua); mũi tên ×10⁷ từ cột tới vòng (chỉ 2D) */
    datVong(v) {
      if (!v || !(v.s > 0) || api.khoanh) { vong.hidden = true; svg.style.display = 'none'; return; }
      vong.hidden = false; khung = v;
      // Giữ vùng đo bố cục cho sơ đồ lớp electron, chỉ vẽ kính khi có vật để soi.
      vong.classList.toggle('so-do', v.soDo === true);
      Object.assign(vong.style, { left: v.cx - v.s / 2 + 'px', top: v.cy - v.s / 2 + 'px', width: v.s + 'px', height: v.s + 'px' });
      const c = !cot.hidden && cot.offsetWidth ? { r: cot.offsetLeft + cot.offsetWidth, y: cot.offsetTop + cot.offsetHeight * 0.28 } : null;
      /* mũi tên đi qua góc trống của ô vuông (ngoài vòng tròn), cắm vào vành vòng kính ở góc 225° (trên trái) */
      if (v.soDo || ve3d || !c) { svg.style.display = 'none'; return; }
      svg.style.display = ''; const R = v.s / 2, x1 = v.cx - R * 0.72, y1 = v.cy - R * 0.72;
      Object.assign(svg.style, { left: '0px', top: '0px', width: san.clientWidth + 'px', height: san.clientHeight + 'px' });
      const x0 = c.r + 4, mx = (x0 + x1) / 2, my = Math.min(c.y, y1) - 6;
      svg.innerHTML = `<defs><marker id="hatMui4" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#6254f4"/></marker></defs>`
        + `<path d="M${x0},${c.y} C${x0 + 30},${c.y} ${x1 - 24},${y1 - 20} ${x1},${y1}" fill="none" stroke="#6254f4" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#hatMui4)"/>`
        + `<text x="${Math.max(x0 + 22, mx)}" y="${my - 4}" text-anchor="middle" font-family="IBM Plex Sans, system-ui" font-weight="600" font-size="12.5" fill="#3d33b8" paint-order="stroke" stroke="#ffffff" stroke-width="4">×10⁷</text>`;
    },
    /* khung bao bốn vùng (điểm ảnh, gốc trái trên sân khấu) cho H14 */
    hop() {
      const s = san.getBoundingClientRect(), r = (e) => { if (!e || e.hidden || !e.offsetWidth) return null; const b = e.getBoundingClientRect(); return { l: b.left - s.left, t: b.top - s.top, r: b.right - s.left, b: b.bottom - s.top }; };
      const k = api.khoanh;
      // Mẫu ảnh của màn đối chiếu thuộc cột trái, không tính lần hai vào vùng kính.
      const hop = k ? k.bong.map(o => ({l:o.cx-o.R,r:o.cx+o.R,t:o.cy-o.R,b:o.cy+o.R})) : [];
      if (k?.mauCot) hop.splice(0,hop.length,k.vung);
      else if (k && !k.doiChieu) hop.push(k.vat);
      const vb = k ? {
        l:Math.min(...hop.map(o=>o.l)), t:Math.min(...hop.map(o=>o.t)),
        r:Math.max(...hop.map(o=>o.r)), b:Math.max(...hop.map(o=>o.b)),
      } : null;
      const cuaSo = k?.cuaSo && getComputedStyle(kh).clipPath !== 'none' ? k.cuaSo : null;
      if (cuaSo) {
        for (const key of ['l','t']) vb[key] = Math.max(vb[key], k.cuaSo[key]);
        for (const key of ['r','b']) vb[key] = Math.min(vb[key], k.cuaSo[key]);
      }
      return { W: s.width, H: s.height, dai: r(thanh), cot: r(cot), vong: vb || r(vong), ket: r(ket), mui: svg.style.display !== 'none', khoanh: k ? { vat: k.doiChieu || k.mauCot ? r(cot) : k.vat, mauCot:k.mauCot, vung:k.khungPhong || k.vung, bong: k.bong, xep: k.xep, neo: k.neo, cuaSo: k.doiChieu || k.mauCot ? cuaSo : null } : null, thap: !!api.thap };
    },
    /* ③ KHOẢNH KHẮC (mục 4.9): khc = canh.khoanh ({ vat: { cam, tiLe, soi }, bong: [{ c, r, nhan }] }) hoặc null. Bố cục từ CÙNG hàm boCucKhoanh cho 2D và 3D
       (api.khoanh = { vat, bong: [{ cx, cy, R }], cl: cụm, neo: điểm soi chiếu }); vẽ viền bong bóng, mặt nạ tròn (3D), hình nón, nhãn ×10⁷; dời thước cạnh bong bóng */
    datKhoanh(khc, W = san.clientWidth, H = san.clientHeight, ketQua) {
      san.classList.toggle('hai-kinh', khc?.bong.length === 2 && !khc.doiChieu);
      const trangThai=ketQua || khc?.trangThai || (typeof khc?.doiChieu==='string' && khc.doiChieu);
      nhiet.hidden = !trangThai;
      if (nhiet.textContent!==(trangThai || '')) nhiet.textContent=trangThai || '';
      const mauCot = !!(khc?.vat.canCanh || khc?.doiChieu || khc?.thietBi);
      kh.classList.toggle('mau-cot',mauCot);
      if (!khc || !W || !H) { if (api.khoanh || !kh.hidden) { api.khoanh = null; kh.hidden = true; khoaKh = ''; if (thuoc) Object.assign(thuoc.style, { left: '', top: '', right: '', bottom: '', whiteSpace: '', fontSize: '' }); } return null; }
      const T0 = Math.round(tren()), b = boCuc(W,H,{cot:!!ds.length,tren:T0});
      if (b.cot) { b.cot.b = api.day-10; b.cot.r = LE+cot.offsetWidth; }
      const key = [W,H,T0,api.day,mauCot,!!khc.doiChieu,khc.vat.tiLe,khc.bong.length,!cot.hidden].join('|');
      if (key !== khoaKh || mauCot) {
        khoaKh = key;
        const v = vungKhoanh({W,H,tren:T0,cot:b.cot,ket:{t:api.day},tho:6});
        if (mauCot) { v.t=T0-5; v.b=api.day-1; v.r=W-6; v.l=b.cot.r+6; }
        api.khoanhGoc = khc.doiChieu ? boCucHaiCum(v,b.cot,H,khc.bong)
          : mauCot ? boCucMauCot(v,b.cot,H,khc.bong[0])
          : boCucKhoanh(v,{tiLe:khc.vat.tiLe,n:khc.bong.length});
        if (khc.thietBi) api.khoanhGoc.vat = oVat({...b.cot,t:T0+cot.offsetHeight+4},khc.vat.tiLe);
        while (bongEl.length < khc.bong.length) { const e = { vien: mk('div', 'hat-bong4'), mat: mk('div', 'hat-mat4'), x: mk('span', 'hat-x4') }; kh.append(e.mat, e.vien, e.x); bongEl.push(e); }
        if (kh.lastChild !== vatO) kh.append(khSvg, vatO); /* hình nón trên mặt nạ */
      }
      if (!api.khoanhGoc) return null;
      const L = api.phong ? phongKhoanh(api.khoanhGoc, api.phong) : api.khoanhGoc;
      const neo = khc.vat.canCanh ? [[cot.offsetLeft+oAnh.offsetLeft+oAnh.offsetWidth-5,
        cot.offsetTop+oAnh.offsetTop+oAnh.offsetHeight/2]]
        : (khc.vat.soi || []).map(p => chieuVat(p, khc.vat.cam, L.vat).slice(0,2));
      api.khoanh = { ...L, khongVien: khc.khongVien, xoay: khc.xoay, cl: khc.bong, neo, cam: khc.vat.cam };
      if (api.phong?.z > 1) api.khoanh.cuaSo = L.vung;
      kh.hidden = false; vong.hidden = true; svg.style.display = 'none';
      bongEl.forEach((e, i) => {
        const o = L.bong[i]; e.vien.hidden = e.mat.hidden = e.x.hidden = !o; if (!o) return;
        if (khc.khongVien) {
          e.vien.hidden = e.mat.hidden = true;
          // Chỉ K1 có đơn vị theo từng chặng. Mạng tinh thể có thước riêng.
          const donVi = khc.bong[i].nhan;
          e.x.hidden = !donVi || api.phong?.z > 1;
          if (e.x.hidden) return;
          if (e.x.textContent!==donVi) e.x.textContent = donVi;
          const doc = L.xep === 'doc';
          const x = mauCot ? L.vung.l + Math.max(21,e.x.offsetWidth/2+2) : doc ? o.cx : (L.vat.r + o.cx - o.R) / 2;
          const y = doc && !mauCot ? (L.vat.t + o.cy + o.R) / 2 : o.cy;
          Object.assign(e.x.style, { left:x+'px', top:y+'px' });
          return;
        }
        Object.assign(e.vien.style, { left: o.cx - o.R + 'px', top: o.cy - o.R + 'px', width: 2 * o.R + 'px', height: 2 * o.R + 'px' });
        /* 3D: che phần ngoài đường tròn của ô vuông bong bóng bằng màu nền (cắt tròn); 2D tự cắt trong canvas */
        e.mat.hidden = !ve3d; Object.assign(e.mat.style, { left: o.cx - o.R - 2 + 'px', top: o.cy - o.R - 2 + 'px', width: 2 * o.R + 4 + 'px', height: 2 * o.R + 4 + 'px', background: 'radial-gradient(circle closest-side, transparent calc(100% - 3px), #e7ebee calc(100% - 2px))' });
        const x = o.cx - o.R * 0.72, y = o.cy - o.R * 0.72;
        const v = L.vung;
        e.x.hidden = api.phong?.z > 1 && (x < v.l + 24 || x > v.r - 24 || y < v.t + 12 || y > v.b - 50);
        e.x.textContent = khc.bong[i].nhan || '×10⁷';
        Object.assign(e.x.style, { left: x + 'px', top: y + 'px' });
      });
      /* hình nón mờ: từ điểm soi trên vật tới hai tiếp điểm của bong bóng */
      khSvg.setAttribute('width', W); khSvg.setAttribute('height', H);
      let net;
      if (khc.doiChieu) {
        const v=L.vung, y=L.ngan;
        net = api.phong?.z>1 ? '' : `<path d="M${v.l+8},${y} H${v.r-10}" stroke="#c4cdd6" stroke-width="1"/>`;
      } else if (khc.khongVien) {
        // Nối điểm soi với mô hình bằng một nét đứt, bỏ nón và mặt nạ tròn.
        const o = L.bong[0], [x,y] = neo[0], doc = L.xep === 'doc';
        const cl = khc.bong[0];
        const mepTrai = o.cx - (cl.nua ? cl.nua[0]*o.R*cl.tiLeHat/cl.r : o.R*.76);
        const dx = mauCot ? Math.max(x+12,mepTrai-10) : doc ? o.cx : o.cx-o.R;
        const dy = mauCot ? y + (o.cy-y)*Math.min(1,(dx-x)/Math.max(1,o.cx-x)) : doc ? o.cy+o.R : o.cy;
        const goc = Math.atan2(dy-y,dx-x) * 180 / Math.PI;
        const mui = khc.bong[0].nhan ? '' :
          `<path transform="translate(${dx} ${dy}) rotate(${goc})" d="M-5 -3.5 L0 0 L-5 3.5" stroke="#736acf"/>`;
        net = api.phong?.z > 1 ? '' :
          `<g fill="none" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M${x},${y} L${dx},${dy}" stroke="#918bd0" stroke-dasharray="3 5"/>${mui}
            <circle cx="${x}" cy="${y}" r="4" fill="#6254f4" stroke="#fff"/>
          </g>`;
      } else net = L.bong.map((o, i) => { const n = non(neo[i] || neo[0], o); if (!n) return ''; const [a, p, q] = n;
        return `<path d="M${a[0]},${a[1]} L${p[0]},${p[1]} A${o.R},${o.R} 0 0 0 ${q[0]},${q[1]} Z" fill="rgba(98,84,244,0.09)"/><path d="M${a[0]},${a[1]} L${p[0]},${p[1]} M${a[0]},${a[1]} L${q[0]},${q[1]}" stroke="rgba(98,84,244,0.5)" stroke-width="1.4" stroke-dasharray="5 4" fill="none"/>`
          + `<circle cx="${a[0]}" cy="${a[1]}" r="4.5" fill="#6254f4" stroke="#fff" stroke-width="2"/>`; }).join('');
      if (net !== netCu) { khSvg.innerHTML = net; netCu = net; }
      if (!khc.vat.cot) Object.assign(vatO.style, { left: L.vat.l + 'px', top: L.vat.t + 'px', width: L.vat.w + 'px', height: L.vat.h + 'px' });
      vatO.hidden = !!khc.vat.cot;
      vatO.className = 'hat-vat4' + (khc.vat.keo && !(khc.vat.keo.do >= 1) ? ' keo' : onVat ? ' cham' : '');
      return api.khoanh;
    },
  };
  /* chạm, kéo trên vật thật (K5 kéo tinh thể vào cốc, K3 chạm muối hay nến): báo vị trí và điểm soi gần nhất */
  { let xuong = null;
    const ev = (e, kieu) => { if (!onVat || !api.khoanh) return; const r = san.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, n = api.khoanh.neo || [];
      let gan = -1; n.forEach((p, i) => { if (gan < 0 || Math.hypot(p[0] - x, p[1] - y) < Math.hypot(n[gan][0] - x, n[gan][1] - y)) gan = i; });
      onVat({ kieu, x, y, dx: xuong ? x - xuong.x : 0, dy: xuong ? y - xuong.y : 0, gan, h: api.khoanh.vat.h }); if (xuong) { xuong.x = x; xuong.y = y; } };
    vatO.addEventListener('pointerdown', (e) => { const r = san.getBoundingClientRect(); xuong = { x: e.clientX - r.left, y: e.clientY - r.top, x0: e.clientX, y0: e.clientY }; vatO.setPointerCapture(e.pointerId); ev(e, 'xuong'); });
    vatO.addEventListener('pointermove', (e) => { if (xuong) ev(e, 'keo'); });
    vatO.addEventListener('pointerup', (e) => { if (!xuong) return; const cham = Math.hypot(e.clientX - xuong.x0, e.clientY - xuong.y0) < 6; ev(e, cham ? 'cham' : 'tha'); xuong = null; });
    vatO.addEventListener('pointercancel', () => { xuong = null; }); }
  /* Ảnh mẫu và thước dùng chung cho cả hai chế độ. */
  function veCot2D() {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    const dpr = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    api.anhDaVe = [];
    const n = Math.max(1, ds.length), ngang = api.thietBi && n>1, oh = ngang ? h : h / n, ow = ngang ? w/n : w;
    ds.forEach((k, i) => {
      const b = Math.max(1, Math.min(ow * 0.86, oh - 30)), cx = ngang ? (i+.5)*ow : w/2, cy = (ngang?0:i) * oh + (oh - 22) / 2 + 2, img = anhVat(k, veCot2D);
      if (img) {
        api.anhDaVe.push(k);
        const kk = Math.min(b / img.naturalWidth, b / img.naturalHeight), iw = img.naturalWidth * kk, ih = img.naturalHeight * kk;
        if (k === 'nen' && chay > 0) {
          const ep = 1 - 0.55 * chay, day = cy + ih / 2;
          g.fillStyle = `rgba(239,227,198,${0.9 * chay})`; g.beginPath(); g.ellipse(cx, day - 3, iw * (0.16 + 0.2 * chay), 4 + 3 * chay, 0, 0, 2 * Math.PI); g.fill();
          g.drawImage(img, cx - iw / 2, day - ih * ep, iw, ih * ep);
        } else g.drawImage(img, cx - iw / 2, cy - ih / 2, iw, ih);
      }
      const cm = CO_VAT_CM[k] || 2, mm = cm < 1, px = Math.min(w * 0.8, (b / cm) * (mm ? 0.1 : 1)), y = (ngang?0:i) * oh + oh - 14;
      g.strokeStyle = '#14223a'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - px / 2, y - 5); g.lineTo(cx - px / 2, y); g.lineTo(cx + px / 2, y); g.lineTo(cx + px / 2, y - 5); g.stroke();
      g.fillStyle = '#14223a'; g.font = '600 11px "IBM Plex Sans", system-ui'; g.textAlign = 'center'; g.fillText(mm ? '1 mm' : '1 cm', cx, y + 11);
    });
  }
  api.veCot2D = veCot2D;
  /* cỡ sân khấu đổi: đặt lại khung */
  new ResizeObserver(() => { khoaCot = null; khoaKet = null; khoaKh = ''; api.datCot(ds, { chay, canCanh:api.canCanh, thietBi:api.thietBi }); api.datKet(api.kl || null); if (khung) api.datVong(khung); }).observe(san);
  return api;
}
/* Thước dưới ảnh mẫu. */
export function thuocCot(k, b) { const cm = CO_VAT_CM[k] || 2, mm = cm < 1; return { px: (b / cm) * (mm ? 0.1 : 1), chu: mm ? '1 mm' : '1 cm' }; }
export { mauChat };
