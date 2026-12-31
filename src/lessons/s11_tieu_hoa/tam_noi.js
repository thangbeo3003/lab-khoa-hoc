// TẤM NỔI riêng của bài 11-20: chất nào bị cắt thành chất nào; cột so thực đơn với nhu cầu. Chỉ vẽ, số lấy từ mo_hinh.js.
import { h } from '../../shell/shell.js';
import { HAT, NHOM, css, chuSo } from './mo_hinh.js';
import { svgHat } from '../../kit/vat_mau/hinh_hat.js';
export const CSS_TAM = `
.th2-tam { position:absolute; left:12px; top:max(132px, var(--th2-duoi-chip, 0px)); width:226px; box-sizing:border-box; padding:10px 12px; border-radius:16px; background:rgba(255,255,255,.95); color:#2b2940; box-shadow:0 6px 20px rgba(30,30,60,.16); z-index:3; font:500 13px/18px "IBM Plex Sans",system-ui,sans-serif; } .th2-tam[hidden] { display:none; }
.th2-tam b { font-weight:600; } .th2-cat { display:grid; grid-template-columns:minmax(0,1.05fr) 14px minmax(0,1fr); gap:2px 6px; align-items:center; margin-top:6px; } .th2-cat span { display:flex; align-items:center; gap:5px; } .th2-cat small { grid-column:1 / -1; font:500 12px/16px "IBM Plex Sans",system-ui,sans-serif; color:#5a5672; margin-bottom:4px; }
.th2-moc { margin-top:6px; } .th2-cot { margin-top:8px; } .th2-cot p { display:flex; justify-content:space-between; gap:8px; margin:0 0 3px; } .th2-cot p b { font-weight:600; white-space:nowrap; } .th2-cot i { position:relative; display:block; height:12px; border-radius:6px; background:#ecebf5; } .th2-cot i::before { content:""; position:absolute; left:0; top:0; bottom:0; width:var(--m); background:var(--c); border-radius:6px; transition:width .4s; } .th2-cot i::after { content:""; position:absolute; left:66.7%; top:-3px; bottom:-3px; width:2px; background:#2b2940; }
.th2-nhom { display:flex; flex-wrap:wrap; gap:4px; margin-top:8px; } .th2-nhom span { padding:2px 7px; border-radius:8px; background:#dff3e6; color:#17603b; font:600 12px/16px "IBM Plex Sans",system-ui,sans-serif; } .th2-nhom .thieu { background:#fde3dd; color:#a02c17; }
.th2-chu { display:grid; grid-template-columns:1fr 1fr; gap:4px 10px; font-size:13px; line-height:18px; margin:0 0 10px; } .th2-chu span { display:flex; align-items:center; gap:6px; }
.lk-pb .lk-seg.vm-doc { display:flex; flex-direction:column; align-items:stretch; } .lk-pb .lk-seg.vm-doc > button { width:100%; text-align:left; padding:6px 10px; min-height:30px; }
.vm-bang td:first-child b { white-space:nowrap; }
/* sân khấu thấp (khung hẹp): tấm gọn lại và lên sát dải đỉnh, câu hỏi dạt sang phải để không đè nhau */
.th2-thap .th2-tam { top:max(58px, var(--th2-duoi-chip, 0px)); width:206px; padding:7px 10px; font-size:12px; line-height:16px; } .th2-thap .th2-cat { grid-template-columns:minmax(0,1.05fr) 12px minmax(0,1fr); gap:1px 4px; } .th2-thap .th2-cat small { margin-bottom:2px; } .th2-thap .th2-cat svg { flex:none; width:13px; height:13px; } .th2-thap .th2-cot, .th2-thap .th2-nhom { margin-top:5px; } .th2-thap .vm-hoi { left:auto; right:12px; top:56px; padding:5px 14px; transform:none; max-width:calc(100% - 24px); font-size:14px; } .th2-thap.th2-co-tam .vm-hoi { max-width:calc(100% - 242px); }
`;
const hat = (k) => svgHat(HAT[k].hinh, css(HAT[k].mau), 15) + HAT[k].ten;
export function taoTam() {
  const el = h('div', { class: 'th2-tam', hidden: true, 'data-ne': 'tấm biến đổi chất' }); let cu = '';
  /* s: { ten, cat: [[từ, thành, nhờ gì]] } hoặc { ten, bua: kết quả soBua, nguoi } */
  return { el, cap(s) {
    el.hidden = !s; el.parentElement?.classList.toggle('th2-co-tam', !!s); if (!s) { cu = ''; return; } const k = JSON.stringify(s); if (k === cu) return; cu = k;
    const cot = (ten, chu, t, mau) => `<div class="th2-cot"><p><span>${ten}</span><b>${chu}</b></p><i style="--m:${Math.min(100, t * 66.7).toFixed(1)}%;--c:${mau}"></i></div>`, mauCua = (x) => (x === 'vừa đủ' || x === 'đủ' ? '#2f9e62' : x === 'thừa' ? '#d98a1f' : '#d0442c');
    el.innerHTML = `<b>${s.ten}</b>` + (s.cat ? `<div class="th2-cat">${s.cat.map(([a, b, n]) => `<span>${hat(a)}</span><span>→</span><span>${hat(b)}</span><small>${n}</small>`).join('')}</div>` : s.bua ? cot('Năng lượng', `${chuSo(s.bua.kcal)} kcal`, s.bua.tk, mauCua(s.bua.nl)) + cot('Protein', `${s.bua.protein} g`, s.bua.tp, mauCua(s.bua.pr)) + `<div class="th2-moc">Vạch đen: mức cần mỗi ngày</div><div class="th2-nhom">${NHOM.map((n) => `<span class="${s.bua.thieu.includes(n) ? 'thieu' : ''}">${s.bua.thieu.includes(n) ? '✗' : '✓'} ${n}</span>`).join('')}</div>` : `<div>${s.chu}</div>`);
  } };
}
export const chuGiai = (ds) => h('div', { class: 'th2-chu' }, ds.map((k) => { const s = h('span', {}); s.innerHTML = hat(k); return s; }));
