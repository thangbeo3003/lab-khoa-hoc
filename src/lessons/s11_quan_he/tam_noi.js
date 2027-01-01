// TẤM NỔI riêng của bài 11-50: nhịp tim, nhịp thở; lượng khí và đường ở lá; mồ hôi và nước tiểu. Chỉ vẽ, số lấy từ mo_hinh.js.
import { h } from '../../shell/shell.js';
import { HAT, css } from './mo_hinh.js';
import { svgHat } from '../../kit/vat_mau/hinh_hat.js';
export const CSS_TAM = `
.qh-tam { position:absolute; left:12px; top:max(132px, var(--qh-duoi-chip, 0px)); width:222px; box-sizing:border-box; padding:10px 12px; border-radius:16px; background:rgba(255,255,255,.95); color:#2b2940; box-shadow:0 6px 20px rgba(30,30,60,.16); z-index:3; font:500 13px/18px "IBM Plex Sans",system-ui,sans-serif; } .qh-tam[hidden] { display:none; }
.qh-tam b { font-weight:600; } .qh-tam ol { list-style:none; margin:6px 0 0; padding:0; } .qh-tam li { display:grid; grid-template-columns:18px 1fr; gap:6px; padding:3px 0; color:#5a5672; } .qh-tam li.on { color:#2b2940; font-weight:600; } .qh-tam li i { font-style:normal; width:18px; height:18px; border-radius:9px; background:#ecebf5; text-align:center; font-size:12px; } .qh-tam li.on i { background:#5b4ee6; color:#fff; }
.qh-cot { margin-top:8px; } .qh-cot p { display:flex; justify-content:space-between; gap:8px; margin:0 0 3px; } .qh-cot i { display:block; height:12px; border-radius:6px; background:#ecebf5; overflow:hidden; } .qh-cot i::before { content:""; display:block; height:100%; width:var(--m); background:var(--c); border-radius:6px; transition:width .5s; }
.qh-chu { display:grid; grid-template-columns:1fr 1fr; gap:4px 10px; font-size:13px; line-height:18px; margin:0 0 10px; } .qh-chu span { display:flex; align-items:center; gap:6px; }
.lk-pb .lk-seg.vm-doc { display:flex; flex-direction:column; align-items:stretch; } .lk-pb .lk-seg.vm-doc > button { width:100%; text-align:left; padding:6px 10px; min-height:30px; }
.vm-bang td:first-child b { white-space:nowrap; }
.qh-do { display:block; width:100%; height:auto; margin:6px 0; } .qh-do text { font:500 11px "IBM Plex Sans",system-ui,sans-serif; fill:#4a4660; }
/* sân khấu thấp (khung hẹp): tấm gọn lại và lên sát dải đỉnh, câu hỏi dạt sang phải để không đè nhau */
.qh-thap .qh-tam { top:max(58px, var(--qh-duoi-chip, 0px)); width:196px; padding:7px 10px; font-size:12px; line-height:16px; } .qh-thap .qh-tam li { padding:1px 0; } .qh-thap .qh-cot { margin-top:5px; } .qh-thap .vm-hoi { left:auto; right:12px; top:56px; padding:5px 14px; transform:none; max-width:calc(100% - 24px); font-size:14px; } .qh-thap.qh-co-tam .vm-hoi { max-width:calc(100% - 232px); }
`;
const hat = (k) => svgHat(HAT[k].hinh, css(HAT[k].mau), 15) + HAT[k].ten;
export function taoTam() {
  const el = h('div', { class: 'qh-tam', hidden: true, 'data-ne': 'tấm số liệu' }); let cu = '';
  /* s: { ten, buoc: [[chữ, đang ở đây?]] } · { ten, cot: [[nhãn, chữ, phần 0–1, màu]], chu } */
  return { el, cap(s) {
    el.hidden = !s; el.parentElement?.classList.toggle('qh-co-tam', !!s); if (!s) { cu = ''; return; } const k = JSON.stringify(s); if (k === cu) return; cu = k;
    el.innerHTML = `<b>${s.ten}</b>` + (s.buoc ? `<ol>${s.buoc.map(([c, on], i) => `<li class="${on ? 'on' : ''}"><i>${i + 1}</i><span>${c}</span></li>`).join('')}</ol>` : '') + (s.cot || []).map(([n, c, t, m]) => `<div class="qh-cot"><p><span>${n}</span><b>${c}</b></p><i style="--m:${(t * 100).toFixed(1)}%;--c:${m}"></i></div>`).join('') + (s.chu ? `<div style="margin-top:6px">${s.chu}</div>` : '');
  } };
}
export const chuGiai = (ds) => h('div', { class: 'qh-chu' }, ds.map((k) => { const s = h('span', {}); s.innerHTML = hat(k); return s; }));
