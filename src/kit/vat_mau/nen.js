// BỘ MÁY VẬT MẪU · nền sân khấu, dùng chung cho 2D và 3D: nền tối ấm, sáng nhẹ ở giữa để vật mẫu nổi. ?nen=sang xem nền sáng.
export const TOI = !/[?&]nen=sang(?![\w])/.test(location.search);
export function veNen(g, W, H) { let n;
  if (TOI) { const r = Math.hypot(W, H) * 0.62; n = g.createRadialGradient(W / 2, H * 0.46, 0, W / 2, H * 0.46, r); n.addColorStop(0, '#34151b'); n.addColorStop(0.45, '#1c0d12'); n.addColorStop(1, '#0b080b'); }
  else { n = g.createLinearGradient(0, 0, 0, H); n.addColorStop(0, '#eef3fa'); n.addColorStop(0.62, '#d9e2ef'); n.addColorStop(1, '#c2cede'); }
  g.fillStyle = n; g.fillRect(0, 0, W, H); }
