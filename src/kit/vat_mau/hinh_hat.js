// BỘ MÁY VẬT MẪU · hình dạng hạt: mỗi loại hạt một hình, để phân biệt được cả khi không thấy màu. Một bảng góc dùng chung cho 3D (khối), 2D (nét vẽ) và chú giải (SVG).
// Hình có: dia, khoi, tron, luc_giac, vuong, tam_giac, sao, thoi. Bài khai K.hinhHat(ký hiệu) → { hinh, to }; không khai thì mọi hạt là viên tròn như cũ.
const deu = (n, lech = 0) => Array.from({ length: n }, (_, i) => { const a = lech + (i / n) * Math.PI * 2; return [Math.cos(a), Math.sin(a)]; });
const GOC = { luc_giac: deu(6), vuong: deu(4, Math.PI / 4), tam_giac: deu(3, -Math.PI / 2), thoi: [[0, -1.15], [0.68, 0], [0, 1.15], [-0.68, 0]], sao: deu(10, -Math.PI / 2).map(([x, y], i) => (i % 2 ? [x * 0.46, y * 0.46] : [x * 1.12, y * 1.12])) };
export const HINH = ['dia', 'khoi', 'tron', ...Object.keys(GOC)];
/* khối 3D bán kính r, mặt chính hướng về người xem */
export function khoi3D(THREE, hinh, r) {
  if (hinh === 'dia') { const g = new THREE.SphereGeometry(r, 18, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), d = Math.min(1, Math.hypot(x, y) / r); p.setZ(i, p.getZ(i) * (0.22 + 0.42 * d * d)); } g.computeVertexNormals(); return g; } /* tế bào máu: đĩa lõm hai mặt */
  if (hinh === 'khoi') return new THREE.IcosahedronGeometry(r, 1);
  if (!GOC[hinh]) return new THREE.SphereGeometry(r, 14, 10);
  const s = new THREE.Shape(); GOC[hinh].forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x * r, -y * r)); const g = new THREE.ExtrudeGeometry(s, { depth: r * 0.55, bevelEnabled: true, bevelThickness: r * 0.18, bevelSize: r * 0.14, bevelSegments: 2 }); g.translate(0, 0, -r * 0.27); return g;
}
/* nét 2D: chỉ tạo đường viền, bên gọi tự tô */
export function net2D(g, hinh, x, y, r) {
  g.beginPath(); if (hinh === 'dia') { g.arc(x, y, r, 0, 7); return; }
  if (hinh === 'khoi') { for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI * 2, k = r * (i % 2 ? 0.86 : 1.06); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * k, y + Math.sin(a) * k); } g.closePath(); return; }
  if (!GOC[hinh]) { g.arc(x, y, r, 0, 7); return; }
  GOC[hinh].forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](x + a * r, y + b * r)); g.closePath();
}
/* hạt đĩa có thêm lõm giữa để không lẫn với viên tròn */
export function ve2D(g, hinh, x, y, r, mau, vien = 'rgba(255,255,255,.78)') {
  net2D(g, hinh, x, y, r); g.fillStyle = mau; g.fill(); g.lineWidth = Math.max(0.8, r * 0.16); g.strokeStyle = vien; g.stroke();
  if (hinh === 'dia') { g.beginPath(); g.arc(x, y, r * 0.42, 0, 7); g.fillStyle = 'rgba(70,0,8,.34)'; g.fill(); }
}
export function svgHat(hinh, mau, canh = 16) {
  const r = 6.2, d = hinh === 'khoi' ? Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2, k = r * (i % 2 ? 0.86 : 1.06); return [8 + Math.cos(a) * k, 8 + Math.sin(a) * k]; }) : GOC[hinh]?.map(([a, b]) => [8 + a * r, 8 + b * r]);
  const than = d ? `<polygon points="${d.map((p) => p.map((q) => q.toFixed(1)).join(',')).join(' ')}"/>` : `<circle cx="8" cy="8" r="${hinh === 'tron' ? 5.2 : r}"/>`;
  return `<svg viewBox="0 0 16 16" width="${canh}" height="${canh}" aria-hidden="true" style="flex:none"><g fill="${mau}" stroke="#3a3550" stroke-width="1" stroke-linejoin="round">${than}</g>${hinh === 'dia' ? '<circle cx="8" cy="8" r="2.6" fill="rgba(70,0,8,.4)"/>' : ''}</svg>`;
}
