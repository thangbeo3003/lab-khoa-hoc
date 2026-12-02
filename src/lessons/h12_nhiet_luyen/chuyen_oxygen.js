import { h } from '../../shell/shell.js';
import { ATOM, atomsOf } from '../../free/ionmodel.js';
import { OXIT, KHU, nung, chuTrinhOxygen, TIEP_XUC, TACH_SAN_PHAM, mocLo } from './mo_hinh.js';

const W = 380, H = 218, GAS_X = 76, SOLID_X = 298;
const STAGES = ['Trước', 'Tiếp xúc', 'Sau'];
const clamp = (v) => Math.min(1, Math.max(0, v));
const mix = (a, b, t) => a + (b-a)*t;
const ease = (t) => { const u = clamp(t); return u*u*(3-2*u); };

function draw(ctx, cfg, p, result) {
  const { oxit, khu } = cfg;
  const sites = atomsOf(oxit), metal = OXIT[oxit].km;
  const count = sites.filter((atom) => atom === 'O').length;
  const metals = sites.length-count;
  const transferred = result.ran && p>=TIEP_XUC+(count-1)*.045+.19;
  const transferring = result.ran && p>TIEP_XUC && !transferred;
  const contact = ease(p/TIEP_XUC), away = ease((p-TACH_SAN_PHAM)/(1-TACH_SAN_PHAM));
  ctx.clearRect(0, 0, W, H);
  function text(s, x, y, color = '#40546b', size = 16) {
    ctx.fillStyle = color;
    ctx.font = `600 ${size}px system-ui`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(s, x, y);
  }
  function bond(a, b, alpha = 1) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = '#8398aa';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke();
    ctx.restore();
  }
  function atom(el, x, y, ring = 0) {
    const r = el === 'H' ? 11 : 14;
    if (ring > 0) {
      ctx.strokeStyle = '#973b4a';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x,y,r+4,0,Math.PI*2); ctx.stroke();
    }
    ctx.fillStyle = ATOM[el][0];
    ctx.strokeStyle = '#526173';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill(); ctx.stroke();
    text(el,x,y,['H','Ca','Fe'].includes(el) ? '#19283c' : '#fff',13);
  }
  const grid = ctx.createLinearGradient(215, 0, 370, 0);
  grid.addColorStop(0, '#f9ede6'); grid.addColorStop(1, '#f4e8df');
  ctx.fillStyle = grid;
  ctx.beginPath(); ctx.roundRect(217, 30, 153, 152, 13); ctx.fill();
  text('Khí', 89, 17);
  text(transferred ? metal + ' còn lại' : OXIT[oxit].ten + ' rắn', 294, 17);
  const metalY = metals === 2 ? [77,137] : [106];
  const oxygenY = count === 3 ? [56,106,156] : [106];
  const xGas = GAS_X + 127*contact*(1-away);
  const co = khu === 'CO';
  if (khu === 'none') text('Chỉ gió nóng', 102, 106, '#884721');
  for (const [i,y] of oxygenY.entries()) {
    const take = result.ran ? ease((p-TIEP_XUC-i*.045)/.19) : 0;
    const xO = mix(261, xGas + (co ? 22 : 0), take);
    const yO = y+(co ? 0 : 9*take);
    const atoms = co
      ? [['O',xGas-24,y],['C',xGas,y]]
      : [['H',xGas-15,y-8*take],['H',xGas+15,y-8*take]];
    if (take < .96) for (const yy of metalY) bond([261,y],[SOLID_X,yy],.55*(1-take));
    if (khu !== 'none') {
      if (co || take < .32) bond(atoms[0].slice(1),atoms[1].slice(1), co ? 1 : 1-take);
      if (take > .65) {
        for (const base of (co ? [atoms[1]] : atoms)) bond(base.slice(1),[xO,yO],take);
      }
      for (const [el,x,yy] of atoms) atom(el,x,yy);
    }
    atom('O',xO,yO,take > .04 && take < .95 ? 1 : 0);
  }
  for (const y of metalY) atom(metal,SOLID_X,y);
  if (khu !== 'none') {
    const gas = KHU[khu];
    const shown = transferred ? gas.khiRa : transferring ? gas.ten + ' → ' + gas.khiRa : gas.ten;
    const prefix = count > 1 && !transferring ? count + ' ' : '';
    text(prefix+shown, 90, 199, '#293c56');
  }
  text(transferred ? (metals > 1 ? metals + ' ' : '') + metal : 'Mạng oxide', 294, 199, '#695042');
}

export function taoOxygenBox() {
  const ratio = 2;
  const canvas = h('canvas', { width: W*ratio, height: H*ratio, 'aria-hidden': 'true' });
  const ctx = canvas.getContext('2d');
  ctx.scale(ratio,ratio);
  const selected = h('small');
  const note = h('p', { class: 'nl-oxy-note', role: 'status' });
  const eq = h('strong', { class: 'nl-oxy-eq' });
  const replay = h('button', { class: 'nl-oxy-play', type: 'button', text: 'Phát mô phỏng' });
  const phases = STAGES.map((text,i) => h('button', { type: 'button', text, onclick: () => seek([0,.41,1][i]) }));
  const close = h('button', { class: 'nl-oxy-zoom', type: 'button', text: 'Đóng', onclick: () => dialog.close() });
  const dialog = h('dialog', { class: 'nl-oxy-dialog', 'aria-label': 'Soi chuyển oxygen' },
    h('header', {}, h('strong', { text: 'Soi chuyển oxygen' }), close));
  const body = h('div', { class: 'nl-oxy-content' }, canvas, eq,
    h('div', { class: 'nl-oxy-steps', role: 'group', 'aria-label': 'Các nhịp chuyển oxygen' }, phases),
    note, replay, h('small', { class: 'nl-oxy-help', text: 'Sơ đồ số nguyên tử theo phương trình tổng. Các vị trí trong mạng rắn được giản lược.' }));
  const zoom = h('button', { class: 'nl-oxy-zoom', type: 'button', text: 'Xem lớn', onclick: () => {
    if (!dialog.isConnected) document.body.append(dialog);
    dialog.append(body);
    dialog.showModal();
    paint();
  } });
  const panel = h('details', { class: 'nl-oxygen' },
    h('summary', {}, h('b', { text: 'Soi chuyển oxygen' }), selected),
    h('div', { class: 'nl-oxy-tools' }, zoom), body);
  panel.open = innerWidth >= 1200;
  dialog.addEventListener('close', () => { panel.append(body); zoom.focus(); });
  let cfg, result, key = '', painted = '', phase = '', progress = 0, lastRun = false;
  let manual = false, raf = 0;
  function stop() { cancelAnimationFrame(raf); raf = 0; }
  function paint() {
    if (!cfg) return;
    const step = mocLo(progress), id = key + '/' + step;
    if (id !== phase) {
      const copy = chuTrinhOxygen(cfg,result);
      note.textContent = [copy.first,copy.transfer,copy.final][step];
      phases.forEach((button,i) => button.setAttribute('aria-pressed', String(i===step)));
      phase = id;
    }
    const frame = key + '/' + Math.round(progress*160);
    if ((panel.open || dialog.open) && painted !== frame) {
      draw(ctx,cfg,progress,result);
      painted = frame;
    }
  }
  function seek(p) {
    stop(); manual = true; progress = p; paint();
  }
  replay.onclick = () => {
    if (!cfg || lastRun) return;
    seek(0);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { seek(1); return; }
    const now = performance.now();
    const advance = (t) => {
      progress = clamp((t-now)/4900); paint();
      raf = progress === 1 || !(panel.open || dialog.open) || !panel.isConnected ? 0 : requestAnimationFrame(advance);
    };
    raf = requestAnimationFrame(advance);
  };
  panel.addEventListener('toggle', () => {
    if (!panel.open) { stop(); return; }
    paint();
    if (innerWidth < 1200) panel.scrollIntoView({ block: 'end', inline: 'nearest' });
  });
  function sync(next, running, p, observed) {
    const id = next.oxit + '/' + next.khu;
    if (id !== key) {
      stop(); manual = false; key = id; cfg = next; result = nung(cfg);
      selected.textContent = OXIT[cfg.oxit].ten + ' · ' + (cfg.khu === 'none' ? 'chỉ gió nóng' : KHU[cfg.khu].ten);
      eq.textContent = result.pt || (cfg.khu === 'none' ? 'Oxide không bị khử' : 'Không có phản ứng khử');
    }
    if (running) { stop(); manual = false; progress = p; }
    else if (!manual) progress = observed ? 1 : 0;
    lastRun = running;
    replay.disabled = running;
    phases.forEach((button) => { button.disabled = running; });
    paint();
  }
  return { panel, sync };
}
