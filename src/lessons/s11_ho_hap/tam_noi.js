// TẤM NỔI riêng của bài 11-21: năm giai đoạn hô hấp; O₂ máu lấy được khi chảy cùng chiều, ngược chiều. Chỉ vẽ, số lấy từ mo_hinh.js.
import { h } from '../../shell/shell.js';
import { HAT, css, doc } from './mo_hinh.js';
import { svgHat } from '../../kit/vat_mau/hinh_hat.js';
export const CSS_TAM = `
.hh-tam { position:absolute; left:12px; top:max(132px, var(--hh-duoi-chip, 0px)); width:222px; box-sizing:border-box; padding:10px 12px; border-radius:16px; background:rgba(255,255,255,.95); color:#2b2940; box-shadow:0 6px 20px rgba(30,30,60,.16); z-index:3; font:500 13px/18px "IBM Plex Sans",system-ui,sans-serif; } .hh-tam[hidden] { display:none; }
.hh-tam b { font-weight:600; } .hh-tam ol { list-style:none; margin:6px 0 0; padding:0; } .hh-tam li { display:grid; grid-template-columns:18px 1fr; gap:6px; padding:3px 0; color:#5a5672; } .hh-tam li.on { color:#2b2940; font-weight:600; } .hh-tam li i { font-style:normal; width:18px; height:18px; border-radius:9px; background:#ecebf5; text-align:center; font-size:12px; } .hh-tam li.on i { background:#5b4ee6; color:#fff; }
.hh-cot { margin-top:8px; } .hh-cot p { display:flex; justify-content:space-between; gap:8px; margin:0 0 3px; } .hh-cot i { display:block; height:12px; border-radius:6px; background:#ecebf5; overflow:hidden; } .hh-cot i::before { content:""; display:block; height:100%; width:var(--m); background:var(--c); border-radius:6px; transition:width .5s; }
.hh-chu { display:grid; grid-template-columns:1fr 1fr; gap:4px 10px; font-size:13px; line-height:18px; margin:0 0 10px; } .hh-chu span { display:flex; align-items:center; gap:6px; }
.lk-pb .lk-seg.vm-doc { display:flex; flex-direction:column; align-items:stretch; } .lk-pb .lk-seg.vm-doc > button { width:100%; text-align:left; padding:6px 10px; min-height:30px; }
.vm-bang td:first-child b { white-space:nowrap; }
.hh-do { display:block; width:100%; height:auto; margin:6px 0; } .hh-do text { font:500 11px "IBM Plex Sans",system-ui,sans-serif; fill:#4a4660; }
/* sân khấu thấp (khung hẹp): tấm gọn lại và lên sát dải đỉnh, câu hỏi dạt sang phải để không đè nhau */
.hh-thap .hh-tam { top:max(58px, var(--hh-duoi-chip, 0px)); width:196px; padding:7px 10px; font-size:12px; line-height:16px; } .hh-thap .hh-tam li { padding:1px 0; } .hh-thap .hh-cot { margin-top:5px; } .hh-thap .vm-hoi { left:auto; right:12px; top:56px; padding:5px 14px; transform:none; max-width:calc(100% - 24px); font-size:14px; } .hh-thap.hh-co-tam .vm-hoi { max-width:calc(100% - 232px); }
`;
const hat = (k) => svgHat(HAT[k].hinh, css(HAT[k].mau), 15) + HAT[k].ten;
export function taoTam() {
  const el = h('div', { class: 'hh-tam', hidden: true, 'data-ne': 'tấm số liệu' }); let cu = '';
  /* s: { ten, buoc: [[chữ, đang ở đây?]] } · { ten, cot: [[nhãn, chữ, phần 0–1, màu]], chu } */
  return { el, cap(s) {
    el.hidden = !s; el.parentElement?.classList.toggle('hh-co-tam', !!s); if (!s) { cu = ''; return; } const k = JSON.stringify(s); if (k === cu) return; cu = k;
    el.innerHTML = `<b>${s.ten}</b>` + (s.buoc ? `<ol>${s.buoc.map(([c, on], i) => `<li class="${on ? 'on' : ''}"><i>${i + 1}</i><span>${c}</span></li>`).join('')}</ol>` : '') + (s.cot || []).map(([n, c, t, m]) => `<div class="hh-cot"><p><span>${n}</span><b>${c}</b></p><i style="--m:${(t * 100).toFixed(1)}%;--c:${m}"></i></div>`).join('') + (s.chu ? `<div style="margin-top:6px">${s.chu}</div>` : '');
  } };
}
export const chuGiai = (ds) => h('div', { class: 'hh-chu' }, ds.map((k) => { const s = h('span', {}); s.innerHTML = hat(k); return s; }));
/* đồ thị O₂ trong nước và trong máu dọc phiến mang (ngăn Mở rộng) */
export function doThi(chieu) {
  const e = h('div', {}), X = (x) => 34 + x * 200, Y = (y) => 112 - y * 96, duong = (k) => Array.from({ length: 41 }, (_, i) => `${X(i / 40).toFixed(1)},${Y(doc(chieu, i / 40)[k]).toFixed(1)}`).join(' ');
  e.innerHTML = `<svg class="hh-do" viewBox="0 0 250 136" role="img" aria-label="O₂ trong nước và trong máu dọc phiến mang"><path d="M34 12V112H238" fill="none" stroke="#a9a6bb"/><polyline points="${duong('nuoc')}" fill="none" stroke="#2f7fe0" stroke-width="3"/><polyline points="${duong('mau')}" fill="none" stroke="#d63030" stroke-width="3"/><text x="4" y="16">O₂</text><text x="34" y="128">nước vào</text><text x="238" y="128" text-anchor="end">nước ra</text><text x="150" y="${(Y(doc(chieu, 0.55).nuoc) - 6).toFixed(0)}">nước</text><text x="150" y="${(Y(doc(chieu, 0.55).mau) + 15).toFixed(0)}">máu</text></svg>`;
  return e;
}
