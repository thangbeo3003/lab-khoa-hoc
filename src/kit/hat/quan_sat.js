// Đồng hồ chỉ chạy khi bài giao một thao tác. Không lưu thời gian phát lại vào đáp án.
export const kep = t => Math.max(0, Math.min(1, t));
export const em = t => kep(t) ** 2 * (3 - 2 * kep(t));
export function dongHo() {
  let doan = null, t = 0, chay = false, toc = 1;
  function dat(v) {
    if (!doan) return;
    t = kep(v);
    doan.dat(t);
    if (t === 1) chay = false;
  }
  return {
    mo(d, tu = 0) { doan = d; chay = true; dat(tu); },
    dong() { doan = null; chay = false; t = 0; toc = 1; },
    tua(v) { chay = false; dat(v); },
    doi() { if (!doan) return; if (t === 1) dat(0); chay = !chay; },
    cham() { toc = toc === 1 ? 0.35 : 1; },
    buoc(dt) { if (chay) dat(t + dt * toc / doan.giay); },
    get doan() { return doan; }, get t() { return t; },
    get chay() { return chay; }, get toc() { return toc; },
  };
}

const CSS = `
.hat-san .hat-ket4.qs-mo{padding:0 10px;border:1px solid #ccd3df;background:#fffffff5;box-shadow:0 3px 10px #2334500c}
.hat-san .hat-ket4.qs-mo>:not(.qs-hang){display:none}
.hat-san .hat-ket4:not(.qs-mo)>.qs-hang{display:none}
.hat-san .hat-ket4:has(.qs-doc) i{display:none}
.hat-san .hat-ket4:not(.qs-mo):has(.qs-doc) .hat-ket-chu{max-height:100%;overflow:auto;display:block}
.hat-san .qs-hang{display:flex;align-items:center;gap:8px;width:100%;color:#1d2542;container-type:inline-size}
.hat-san .qs-hang button,.hat-san .qs-doc{background:#f5f6fb;color:#222944;border:1px solid #dce1ee;border-radius:9px;font:600 12px/1 "IBM Plex Sans",system-ui;min-height:30px;padding:0 10px;cursor:pointer;white-space:nowrap;flex-shrink:0}
.hat-san .qs-hang button:hover,.hat-san .qs-doc:hover{border-color:#695ee8}
.hat-san .qs-hang button[aria-pressed=true]{color:#4336c7;background:#eeecff;border-color:#aaa3ff}
.hat-san .qs-hang .qs-play{background:#5044da;color:white;border-color:transparent;min-width:78px}
.hat-san .qs-nut{display:flex;gap:4px;align-items:center}
.hat-san .qs-hang{min-width:0}
.hat-san .qs-nut{min-width:0;overflow-x:auto;scrollbar-width:thin}
.hat-san .qs-nut button{flex-shrink:0}
.hat-san .qs-hang .qs-tua{grid-template-columns:minmax(0,1fr)}
.hat-san .qs-tua{flex:1;min-width:40px;display:grid;gap:1px}
.hat-san .qs-tua span{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hat-san .qs-tua input{display:block;cursor:ew-resize;accent-color:#5446db;width:100%;min-width:0;margin:0;height:18px;touch-action:none}
.hat-san .thap .qs-tua span{display:none}
.hat-san .thap .qs-tua input{height:30px}
.hat-san .qs-ten{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hat-san .qs-phu{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:5}
.ds.ux-mix.ux-mix.qs-rong .lk-main{grid-template-columns:0 minmax(0,1fr) 0!important;column-gap:0!important}
.ds.ux-mix.ux-mix.qs-rong :is(.mx-out,.mx-tabs,.lk-card,.lk-panel,.mx-pane){display:none!important}
.lk-stage:has(.hat-khoanh4:not([hidden])) .lk-zmbar .lk-zm-hint{display:none!important}
.hat-san .hat-dai4.thap small{display:none}
.hat-san .hat-dai4.thap span{padding:1px 4px;gap:3px}
.hat-san .hat-dai4.thap img{width:18px;height:18px}
.hat-san .hat-dai4.thap{gap:2px;padding:0 3px}
@media(max-width:700px){
  .hat-san .hat-dai4.thap span{border:none;padding:0 2px;gap:2px}
  .hat-san .hat-dai4.thap img{width:15px;height:15px}
  .lk-stage:has(.hat-khoanh4:not([hidden])) .mx-chip{max-width:221px!important;font-size:12px}
  .lk-stage:has(.hat-khoanh4:not([hidden])) .mx-chip-q{font-size:12px;line-height:16px;-webkit-line-clamp:3}
}
.hat-san .hat-thuoc[data-chu^="sơ đồ"] span{white-space:normal!important;display:block;overflow-wrap:anywhere}
.hat-san .hat-thuoc[data-chu^="sơ đồ"]{white-space:normal!important;max-width:124px;font-size:11px;line-height:13px;padding:3px 7px}
@media(max-width:999px){.ds.ux-mix.ux-mix:has(.hat-san){--mx-duoi:clamp(115px,17vh,170px)}}
@media(max-width:999px){.ds.ux-mix.ux-mix.qs-rong .lk-main{grid-template-rows:minmax(0,1fr) auto 0 0!important}}
@container (max-width:620px){.hat-san .qs-hang .qs-tua span{display:none}.hat-san .qs-tua input{height:30px}.hat-san .qs-hang button{padding:0 6px}.hat-san .qs-hang .qs-play{min-width:65px}.hat-san .qs-ten{font-size:11px}}
@container (max-width:470px){.hat-san .qs-hang .qs-ten{display:none}.hat-san .qs-hang button{padding:0 4px;font-size:11px}.hat-san .qs-nut{gap:2px}}
`;

/* ④ dùng chỗ trống trước khi có kết luận. Khi có kết luận, có thể qua lại mà không đổi bố cục. */
export function taoQuanSat(san, kinh) {
  const root = san.closest('.lk'), ket = kinh.ket, gio = dongHo();
  const el = (tag, cls = '') => Object.assign(document.createElement(tag), { className: cls });
  const style = el('style'); style.textContent = CSS; san.append(style);
  const phu = el('canvas', 'qs-phu'); phu.setAttribute('aria-hidden', 'true'); san.append(phu);
  const ctx = phu.getContext('2d');
  const hang = el('div','qs-hang'), nhom = el('div','qs-nut'), ten = el('span','qs-ten');
  let xem = false, klCu, khoa = '', ds = [], lanCu = null;
  function nut(s, f, cls) {
    const b = el('button',cls); b.type = 'button'; b.textContent = s; b.onclick = f; return b;
  }
  function rong(bat) { root.classList.toggle('qs-rong', bat); }
  const mo = nut('Tập trung', () => rong(!root.classList.contains('qs-rong')));
  mo.title = 'Phóng rộng sân khấu. Nhấn Esc để thu lại';
  root.addEventListener('keydown', e => { if (e.key === 'Escape') rong(false); });
  const doc = nut('Xem lại', () => { xem = true; if (gio.t===1 && ['cap','cum','mang'].includes(gio.doan?.id)) gio.doi(); },'qs-doc');
  const ketLuan = nut('Kết luận', () => { xem = false; if (root.classList.contains('qs-rong')) rong(false); });
  const play = nut('', () => gio.doi(),'qs-play'), toc = nut('Chậm', () => gio.cham());
  toc.title = 'Chuyển giữa tốc độ thường và quay chậm';
  const tua = el('label','qs-tua'), nhan = el('span'), r = el('input');
  r.type = 'range'; r.min = 0; r.max = 1000; r.value = 0;
  r.oninput = () => gio.tua(Number(r.value)/1000);
  tua.append(nhan,r);
  function chu(o, s) { if (o.textContent !== s) o.textContent = s; }
  function bam(o, v) { if (o.getAttribute('aria-pressed') !== String(v)) o.setAttribute('aria-pressed', String(v)); }
  function ve({ goiY, nutThem = [] }) {
    const d = gio.doan, kl = kinh.kl?.s;
    if (kl !== klCu) { klCu = kl; xem = false; if(kl) rong(false); }
    if (lanCu !== d) { lanCu = d; if (d && gio.chay) xem = true; }
    const id = JSON.stringify([!!d, !!kl, ...nutThem.map(n=>n.ten)]);
    if (id !== khoa) {
      khoa = id;
      ds = nutThem.map(n=>nut(n.ten,n.bam));
      nhom.replaceChildren(...ds);
      hang.replaceChildren(...(d ? [play,tua,toc] : [ten]), nhom, mo, ...(kl ? [ketLuan] : []));
    }
    ds.forEach((b,i)=>{ const n = nutThem[i]; b.onclick = n.bam; if (n.bat != null) bam(b,n.bat); });
    if (d) {
      const s = d.ten(gio.t);
      chu(toc,gio.toc===1?'Chậm':'0,35×');
      chu(nhan,s); chu(play,gio.chay ? 'Tạm dừng' : gio.t === 1 ? 'Xem lại' : gio.t === 0 ? 'Phát' : 'Tiếp tục');
      r.value = String(Math.round(gio.t*1000)); r.setAttribute('aria-label','Tua · '+s); r.setAttribute('aria-valuetext',s);
      bam(toc,gio.toc !== 1);
    } else chu(ten,goiY);
    const lon = root.classList.contains('qs-rong');
    chu(mo,lon?'Thu lại':'Tập trung'); bam(mo,lon);
    const hien = !kl || xem;
    ket.classList.toggle('qs-mo',hien);
    if (hang.parentNode !== ket) ket.append(hang);
    if (kl && doc.parentNode !== ket) ket.append(doc);
    if (!kl && doc.parentNode) doc.remove();
  }
  function lopPhu(veLop) {
    if (!veLop) { if (!phu.hidden) phu.hidden = true; return; }
    phu.hidden = false;
    const W = san.clientWidth, H = san.clientHeight, k = Math.min(2,window.devicePixelRatio || 1);
    const w = Math.round(W*k), h = Math.round(H*k);
    if (phu.width !== w || phu.height !== h) { phu.width = w; phu.height = h; }
    ctx.setTransform(k,0,0,k,0,0); ctx.clearRect(0,0,W,H);
    ctx.save(); veLop(ctx,W,H); ctx.restore();
  }
  return { gio, ve, lopPhu, dong() { gio.dong(); xem = false; rong(false); lopPhu(null); } };
}
