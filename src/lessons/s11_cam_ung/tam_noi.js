// TẤM NỔI riêng của bài 11-05: các chặng của xung, tốc độ hai sợi, đồ thị điện thế màng. Chỉ vẽ, số lấy từ mo_hinh.js.
import { h } from '../../shell/shell.js';
import { HAT, css, dienThe, DIEN } from './mo_hinh.js';
import { svgHat } from '../../kit/vat_mau/hinh_hat.js';
export const CSS_TAM = `
.cu-tam { position:absolute; left:12px; top:max(132px, var(--cu-duoi-chip, 0px)); width:222px; box-sizing:border-box; padding:10px 12px; border-radius:16px; background:rgba(255,255,255,.95); color:#2b2940; box-shadow:0 6px 20px rgba(30,30,60,.16); z-index:3; font:500 13px/18px "IBM Plex Sans",system-ui,sans-serif; } .cu-tam[hidden] { display:none; }
.cu-tam b { font-weight:600; } .cu-tam ol { list-style:none; margin:6px 0 0; padding:0; } .cu-tam li { display:grid; grid-template-columns:18px 1fr; gap:6px; padding:3px 0; color:#5a5672; } .cu-tam li.on { color:#2b2940; font-weight:600; } .cu-tam li i { font-style:normal; width:18px; height:18px; border-radius:9px; background:#ecebf5; text-align:center; font-size:12px; } .cu-tam li.on i { background:#5b4ee6; color:#fff; }
.cu-cot { margin-top:8px; } .cu-cot p { display:flex; justify-content:space-between; gap:8px; margin:0 0 3px; } .cu-cot i { display:block; height:12px; border-radius:6px; background:#ecebf5; overflow:hidden; } .cu-cot i::before { content:""; display:block; height:100%; width:var(--m); background:var(--c); border-radius:6px; transition:width .5s; }
.cu-chu { display:grid; grid-template-columns:1fr 1fr; gap:4px 10px; font-size:13px; line-height:18px; margin:0 0 10px; } .cu-chu span { display:flex; align-items:center; gap:6px; }
.lk-pb .lk-seg.vm-doc { display:flex; flex-direction:column; align-items:stretch; } .lk-pb .lk-seg.vm-doc > button { width:100%; text-align:left; padding:6px 10px; min-height:30px; }
.vm-bang td:first-child b { white-space:nowrap; }
.cu-tam svg.cu-do { display:block; width:202px; height:113px; max-width:none; margin:6px 0; } .cu-thap .cu-tam svg.cu-do { width:176px; height:98px; } .cu-do text { font:500 11px "IBM Plex Sans",system-ui,sans-serif; fill:#4a4660; }
/* sân khấu thấp (khung hẹp): tấm gọn lại và lên sát dải đỉnh, câu hỏi dạt sang phải để không đè nhau */
.cu-thap .cu-tam { top:max(58px, var(--cu-duoi-chip, 0px)); width:196px; padding:7px 10px; font-size:12px; line-height:16px; } .cu-thap .cu-tam li { padding:1px 0; } .cu-thap .cu-cot { margin-top:5px; } .cu-thap .vm-hoi { left:auto; right:12px; top:62px; padding:5px 14px; transform:none; max-width:calc(100% - 24px); font-size:14px; } .cu-thap.cu-co-tam .vm-hoi { max-width:calc(100% - 232px); }
`;
const hat = (k) => svgHat(HAT[k].hinh, css(HAT[k].mau), 15) + HAT[k].ten;
/* đồ thị điện thế màng: −70 mV lúc nghỉ, lên khoảng +30 mV rồi về; đoạn đang xem tô đậm */
function doThi(k) {
  const X = (x) => 34 + x * 160, Y = (v) => 14 + ((40 - v) / 130) * 84, duong = (a, b) => { let d = ''; for (let i = 0; i <= 40; i++) { const x = a + ((b - a) * i) / 40; d += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(dienThe(x)).toFixed(1); } return d; }, { tu, den } = DIEN[k];
  return `<svg class="cu-do" viewBox="0 0 200 112" role="img" aria-label="Đồ thị điện thế màng"><path d="M34 8V100H196" fill="none" stroke="#b9b6cc"/><path d="M34 ${Y(-70)}H196M34 ${Y(30)}H196" stroke="#dddbe8" stroke-dasharray="3 3"/><text x="30" y="${Y(-70) + 4}" text-anchor="end">−70</text><text x="30" y="${Y(30) + 4}" text-anchor="end">+30</text><text x="196" y="111" text-anchor="end">thời gian</text><path d="${duong(0, 1)}" fill="none" stroke="#c9c5e0" stroke-width="2.5"/><path d="${duong(tu, den)}" fill="none" stroke="#5b4ee6" stroke-width="4" stroke-linecap="round"/></svg><div>Điện thế màng, tính bằng mV</div>`;
}
export function taoTam() {
  const el = h('div', { class: 'cu-tam', hidden: true, 'data-ne': 'tấm số liệu' }); let cu = '';
  /* s: { ten, buoc: [[chữ, đang ở đây?]] } · { ten, cot: [[nhãn, chữ, phần 0–1, màu]], chu } */
  return { el, cap(s) {
    el.hidden = !s; el.parentElement?.classList.toggle('cu-co-tam', !!s); if (!s) { cu = ''; return; } const k = JSON.stringify(s); if (k === cu) return; cu = k;
    el.innerHTML = `<b>${s.ten}</b>` + (s.dien ? doThi(s.dien) : '') + (s.buoc ? `<ol>${s.buoc.map(([c, on], i) => `<li class="${on ? 'on' : ''}"><i>${on ? '✓' : '×'}</i><span>${c}</span></li>`).join('')}</ol>` : '') + (s.cot || []).map(([n, c, t, m]) => `<div class="cu-cot"><p><span>${n}</span><b>${c}</b></p><i style="--m:${(t * 100).toFixed(1)}%;--c:${m}"></i></div>`).join('') + (s.chu ? `<div style="margin-top:6px">${s.chu}</div>` : '');
  } };
}
export const chuGiai = (ds) => h('div', { class: 'cu-chu' }, ds.map((k) => { const s = h('span', {}); s.innerHTML = hat(k); return s; }));
