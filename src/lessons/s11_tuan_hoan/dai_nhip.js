// HAI TẤM NỔI Ở ĐÁY SÂN KHẤU (cao dưới 72 px để khung tự chừa chỗ): dải nhịp tim ba pha và thanh tách tim. Không giữ trạng thái bài.
import { h } from '../../shell/shell.js';
import { CHU_KI, PHA, pha } from './chu_ki.js';
export const CSS_NHIP = `
.th-dai { position:absolute; left:50%; bottom:12px; transform:translateX(-50%); width:min(560px,calc(100% - 28px)); box-sizing:border-box; display:flex; align-items:center; gap:10px; padding:7px 10px; border-radius:16px; background:rgba(255,255,255,.95); box-shadow:0 6px 20px rgba(30,30,60,.16); z-index:4; }
.th-dai[hidden] { display:none; }
.th-tron { flex:none; width:40px; height:40px; border:0; border-radius:50%; background:var(--accent,#5b4ee6); color:#fff; font-size:15px; cursor:pointer; }
.th-vach { position:relative; flex:1; display:flex; gap:3px; height:44px; min-width:0; }
.th-vach button { min-width:0; border:0; border-radius:9px; padding:3px 6px; background:#ecebf5; color:#2b2940; font:600 13px/17px "IBM Plex Sans",system-ui,sans-serif; cursor:pointer; text-align:left; overflow:hidden; white-space:nowrap; text-overflow:ellipsis; }
.th-vach button small { display:block; font:500 11.5px/15px "IBM Plex Mono",monospace; color:#5a5872; }
.th-vach button.on { background:#dcd7ff; box-shadow:inset 0 0 0 2px var(--accent,#5b4ee6); } .th-vach button.da small::after { content:" ✓"; color:#16704a; }
.th-kim { position:absolute; top:-3px; bottom:-3px; width:3px; margin-left:-1px; border-radius:2px; background:#e0322b; pointer-events:none; }
.th-toc { flex:none; min-height:40px; border:1px solid #d5d3e4; border-radius:12px; padding:0 10px; background:#fff; font:600 13px "IBM Plex Sans",system-ui,sans-serif; cursor:pointer; }
.th-dai label { flex:none; font:600 13px "IBM Plex Sans",system-ui,sans-serif; } .th-dai output { flex:none; width:46px; text-align:right; font:600 13px "IBM Plex Mono",monospace; } .th-dai input[type=range] { accent-color:var(--accent,#5b4ee6); flex:1; min-width:0; height:32px; }
.th-van { position:absolute; left:12px; top:62px; display:flex; flex-direction:column; gap:5px; z-index:3; pointer-events:none; } .th-van[hidden] { display:none; }
.th-van span { width:max-content; padding:4px 10px; border-radius:10px; background:rgba(255,255,255,.94); font:600 13px/18px "IBM Plex Sans",system-ui,sans-serif; box-shadow:0 2px 8px rgba(30,30,60,.12); } .th-van b { color:#16704a; } .th-van b.dong { color:#b3261e; }
.th-ve { position:absolute; left:12px; top:62px; z-index:4; min-height:40px; padding:0 14px; border:0; border-radius:14px; background:#fff; font:600 14px "IBM Plex Sans",system-ui,sans-serif; box-shadow:0 4px 14px rgba(30,30,60,.16); cursor:pointer; } .th-ve[hidden] { display:none; }
`;
// Bề rộng ba ô theo đúng tỉ lệ thời gian thì "nhĩ co" quá hẹp để ghi chữ, nên ô có bề rộng tối thiểu; kim chạy theo từng ô.
const RONG = [26, 32, 42];
export function taoDaiNhip({ onPha, onChay, onToc }) {
  const o = PHA.map((p, i) => h('button', { type: 'button', style: `flex:${RONG[i]} 1 0`, onclick: () => onPha(p.id) })), kim = h('i', { class: 'th-kim' }), nut = h('button', { class: 'th-tron', type: 'button', onclick: () => onChay() }), toc = h('button', { class: 'th-toc', type: 'button', onclick: () => onToc() });
  const vach = h('div', { class: 'th-vach', role: 'group', 'aria-label': 'Ba pha của một nhịp tim' }, ...o, kim), el = h('div', { class: 'th-dai', hidden: true }, nut, vach, toc), van = h('div', { class: 'th-van', hidden: true }); let cu = '', vanCu = '';
  return {
    el, van,
    /* s: { tn, dung (id pha đang dừng hoặc ''), chay, cham (tốc độ chậm?), da: [pha đã xem], giay (ghi số giây?), ten: tên ba ô } */
    cap(s) {
      const p = pha(s.tn), i = PHA.indexOf(p), khoa = [p.id, s.chay, s.cham, s.da.join(), s.giay, s.ten].join('|');
      if (khoa !== cu) { cu = khoa; o.forEach((b, j) => { const q = PHA[j]; b.replaceChildren(s.ten?.[j] || q.ten, h('small', { text: s.giay ? `${(q.den - q.tu).toFixed(1).replace('.', ',')} s` : `pha ${j + 1}` })); b.classList.toggle('on', j === i); b.classList.toggle('da', s.da.includes(q.id)); b.setAttribute('aria-pressed', String(j === i)); });
        nut.textContent = s.chay ? '❚❚' : '▶'; nut.setAttribute('aria-label', s.chay ? 'Dừng tim' : 'Cho tim đập'); toc.textContent = s.cham ? 'Chậm 5 lần' : 'Tốc độ thật'; toc.setAttribute('aria-label', 'Đổi tốc độ, đang là ' + toc.textContent); }
      const b = o[i]; kim.style.left = b.offsetLeft + b.offsetWidth * Math.min(1, (s.tn - p.tu) / (p.den - p.tu)) + 'px';
      const v = p.id + s.giay; if (v !== vanCu) { vanCu = v; van.replaceChildren(...[['Van nhĩ thất', p.vanNT], ['Van động mạch', p.vanDM]].map(([t, mo]) => h('span', {}, t + ': ', h('b', { class: mo ? '' : 'dong', text: mo ? 'mở' : 'đóng' })))); }
    },
  };
}
export function taoThanhTach(onKeo) {
  const ra = h('output', { text: '0 %' }), r = h('input', { type: 'range', min: 0, max: 100, step: 1, value: 0, 'aria-label': 'Tách hai nửa tim', oninput: () => { ra.textContent = r.value + ' %'; onKeo(+r.value / 100, false); }, onchange: () => onKeo(+r.value / 100, true) });
  return { el: h('div', { class: 'th-dai', hidden: true }, h('label', { text: 'Tách tim' }), r, ra), dat(x) { r.value = Math.round(x * 100); ra.textContent = r.value + ' %'; } };
}
export { CHU_KI };
