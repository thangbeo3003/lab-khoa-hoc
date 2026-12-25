// SƠ ĐỒ BỐN HỆ TUẦN HOÀN cho phần Giải thích và tab Đồ thị: máu chạy theo vòng, màu lấy từ mo_hinh.js. Khung hẹp thì 2 × 2.
import { NHOM, THU_TU, boHoa, mauO2, css } from './mo_hinh.js';
const HO_KIN = { con_trung: 'Hở', ca: 'Kín', ech: 'Kín', thu: 'Kín' }, DON_KEP = { con_trung: 'Máu ra khỏi mạch', ca: 'Đơn: 1 vòng', ech: 'Kép: 2 vòng, máu pha', thu: 'Kép: 2 vòng, không pha' };
// Toạ độ trong ô 200 × 300. Đoạn: [x1,y1, x2,y2, …, ký hiệu máu]
const DUONG = {
  con_trung: [[100, 150, 100, 70, 'D'], [100, 70, 40, 95, 32, 190, 60, 235, 'D'], [100, 70, 160, 95, 168, 190, 140, 235, 'D'], [60, 235, 85, 215, 100, 175, 'D'], [140, 235, 115, 215, 100, 175, 'D']],
  ca: [[100, 135, 60, 110, 60, 72, 100, 62, 'N'], [100, 62, 168, 80, 172, 200, 140, 244, 100, 248, 'G'], [100, 248, 60, 240, 60, 190, 100, 170, 'N']],
  ech: [[88, 135, 40, 125, 34, 75, 90, 58, 'P'], [110, 58, 166, 75, 160, 125, 118, 135, 'G'], [112, 170, 166, 185, 166, 236, 110, 250, 'P'], [90, 250, 34, 236, 34, 185, 82, 150, 'N']],
};
DUONG.thu = [[84, 160, 40, 130, 34, 75, 90, 58, 'N'], [110, 58, 166, 75, 164, 125, 118, 138, 'G'], [116, 165, 168, 185, 166, 236, 110, 250, 'G'], [90, 250, 34, 236, 34, 185, 82, 142, 'N']];
const TREN = { con_trung: null, ca: 'Mang', ech: 'Phổi, da', thu: 'Phổi' };
export function veSoDo(host, dang) { /* dang(): màn đang xem, 'ho-kin' | 'don-kep' | '' */
  const c = document.createElement('canvas'); c.className = 'th-sodo'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Sơ đồ đường đi của máu ở côn trùng, cá, ếch và chim thú'); host.replaceChildren(c); const g = c.getContext('2d'); let t0 = 0;
  const duongCong = (d) => { const P = new Path2D(), p = d.slice(0, -1); P.moveTo(p[0], p[1]); const q = []; for (let i = 0; i < p.length; i += 2) q.push([p[i], p[i + 1]]); if (q.length === 2) P.lineTo(...q[1]); else for (let i = 1; i < q.length - 1; i++) { const z = i === q.length - 2 ? q[i + 1] : [(q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2]; P.quadraticCurveTo(...q[i], ...z); } return P; };
  const ve = (t) => {
    if (!c.isConnected && t0) return; t0 = t; requestAnimationFrame(ve); const le = getComputedStyle(host), w = host.clientWidth ? Math.min(host.clientWidth - Math.max(parseFloat(le.paddingLeft) + parseFloat(le.paddingRight), host.classList.contains('mx-big') ? 40 : 0), 980) : 0; if (!w || !c.offsetParent) return;
    const cot = w > 560 ? 4 : 2, k = w / (cot * 200), H = (4 / cot) * 352 * k, r = Math.min(3, (devicePixelRatio || 1) * (window.__uiZoom || 1)); if (c.width !== Math.round(w * r) || c.height !== Math.round(H * r)) { c.width = Math.round(w * r); c.height = Math.round(H * r); c.style.width = w + 'px'; c.style.height = H + 'px'; }
    g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, H); const che = dang();
    THU_TU.forEach((n, i) => { g.save(); g.translate((i % cot) * 200 * k, ((i / cot) | 0) * 352 * k); g.scale(k, k);
      const chu = (s, x, y, co = 13, dam = 500, mau = '#15172c') => { g.font = `${dam} ${co}px "IBM Plex Sans", system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = mau; g.fillText(s, x, y); }, o = (x, y, W, h, mau, vien) => { g.beginPath(); g.roundRect(x - W / 2, y - h / 2, W, h, 10); g.fillStyle = mau; g.fill(); g.lineWidth = 1.3; g.strokeStyle = vien; g.stroke(); };
      chu(NHOM[n].ten, 100, 16, 16, 700); if (n === 'con_trung') { g.setLineDash([5, 5]); o(100, 172, 184, 222, '#f3f6e4', '#a9b86a'); g.setLineDash([]); chu('Khoang cơ thể', 100, 268, 13); }
      DUONG[n].forEach((d) => { const P = duongCong(d), mau = css(mauO2(boHoa(d.at(-1), n))); g.lineCap = 'round'; if (n === 'con_trung' && d !== DUONG[n][0]) { g.lineWidth = 2; g.strokeStyle = '#c4d08d'; g.setLineDash([2, 7]); g.stroke(P); } else { g.lineWidth = 11; g.strokeStyle = '#fff'; g.stroke(P); g.lineWidth = 8; g.globalAlpha = 0.28; g.strokeStyle = mau; g.stroke(P); g.globalAlpha = 1; } g.lineWidth = 6; g.strokeStyle = mau; g.setLineDash([0.1, 17]); g.lineDashOffset = -t / 38; g.stroke(P); g.setLineDash([]); });
      if (TREN[n]) o(100, 56, 86, 30, '#e8f3fb', '#8db4d4'), chu(TREN[n], 100, 57), o(100, 250, 86, 30, '#fbeeea', '#d8a595'), chu('Cơ thể', 100, 251);
      if (n === 'con_trung') o(100, 128, 40, 74, '#d3dba6', '#8d9c4c'), chu('Tim', 100, 128, 12); else { const ng = (x, y, W, h, s) => { o(x, y, W, h, css(mauO2(s)), '#fff'); }; const P = boHoa('P', n), N = boHoa('N', n), G = boHoa('G', n);
        if (n === 'ca') ng(100, 168, 44, 24, N), ng(100, 141, 44, 28, N); else if (n === 'ech') ng(83, 140, 32, 24, N), ng(117, 140, 32, 24, G), ng(100, 167, 66, 28, P); else ng(83, 138, 32, 24, N), ng(117, 138, 32, 24, G), ng(83, 165, 32, 28, N), ng(117, 165, 32, 28, G); }
      const vien = (s, y, on) => { g.font = '600 13px "IBM Plex Sans", system-ui, sans-serif'; const W = g.measureText(s).width + 18; if (on) o(100, y, W, 24, '#efecff', '#8f82f0'); chu(s, 100, y + 1, 13, on ? 700 : 500, on ? '#3930a3' : '#525b6e'); };
      vien(HO_KIN[n], 298, che !== 'don-kep'); vien(DON_KEP[n], 326, che !== 'ho-kin'); g.restore(); });
  };
  requestAnimationFrame(ve);
}
