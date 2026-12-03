/* ĐIỂM ĐIỀU KHIỂN đọc được ở khung của màn (GUIDE_SA_BAN mục 3c, chủ 03/12: "van mở đóng sao kiểu k rõ ràng và chưa có nút điều khiển").
   Chép NGUYÊN cách vẽ của diemDieuKhien() trong h11_ammonia/sa_ban.js (bản Blender) thành mô-đun riêng, không phụ thuộc bài nào,
   để Mưa acid dùng và Ammonia dùng được về sau. ĐỀ XUẤT: chuyển tệp này vào src/kit/ khi chủ duyệt luật 3c (chưa đổi Ammonia).
   Dấu tròn giữ cỡ cố định trên màn hình (px điểm ảnh, không theo khoảng cách), vẽ trên cùng, đặt ngay trên chỗ điều khiển:
   van đóng đỏ, van mở xanh (icon vô lăng); nút chạy xanh ▶, đang chạy chuyển cam, nhấp nháy, vòng ngoài là tiến độ.
   Trả { sp, dat(trạng thái, tiến độ), update(dt) }; sp là Sprite (bài tự gắn chạm: stage.pickable(sp, id)). */
import * as T from 'three';

const MAU_DIEM = { dong: '#c6463a', mo: '#2e9d5b', nut: '#2e9d5b', chay: '#e0a12a' };

export function diemDieuKhien(g, p, kieu, { px = 26 } = {}) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'), tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
  const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, sizeAttenuation: false, depthTest: false, depthWrite: false, toneMapped: false, transparent: true }));
  sp.position.copy(p); sp.renderOrder = 30; sp.scale.set(0.01, 0.01, 1); sp.userData.noFit = true; g.add(sp); /* cỡ thật đặt lúc vẽ; không tính vào khung máy quay */
  const sz = new T.Vector2();
  sp.onBeforeRender = (r, s, cam) => { r.getSize(sz); const k = px / ((cam.projectionMatrix.elements[5] || 1) * sz.y * 0.5); sp.scale.set(k, k, 1); }; /* giữ đúng px điểm ảnh ở mọi cỡ khung, mọi mức phóng */
  let trangThai = null, tienDo = 0;
  function ve() {
    c.clearRect(0, 0, 128, 128); const mau = kieu === 'van' ? (trangThai ? MAU_DIEM.mo : MAU_DIEM.dong) : trangThai ? MAU_DIEM.chay : MAU_DIEM.nut;
    c.fillStyle = 'rgba(16,24,32,0.28)'; c.beginPath(); c.arc(64, 67, 58, 0, 6.2832); c.fill(); /* bóng nhẹ để tách khỏi nền sáng */
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(64, 64, 58, 0, 6.2832); c.fill(); c.fillStyle = mau; c.beginPath(); c.arc(64, 64, 49, 0, 6.2832); c.fill();
    c.strokeStyle = '#ffffff'; c.fillStyle = '#ffffff'; c.lineCap = 'round';
    if (kieu === 'van') { /* icon vô lăng: vành + 3 nan; van mở thì xoay 45° */
      c.lineWidth = 7; c.beginPath(); c.arc(64, 64, 25, 0, 6.2832); c.stroke();
      c.lineWidth = 6; [0, 1, 2].forEach((i) => { const a = (i / 3) * Math.PI + (trangThai ? Math.PI / 4 : 0); c.beginPath(); c.moveTo(64 - Math.cos(a) * 25, 64 - Math.sin(a) * 25); c.lineTo(64 + Math.cos(a) * 25, 64 + Math.sin(a) * 25); c.stroke(); });
      c.beginPath(); c.arc(64, 64, 7, 0, 6.2832); c.fill();
    } else { /* nút chạy: tam giác ▶; vòng tiến độ */
      c.beginPath(); c.moveTo(52, 40); c.lineTo(52, 88); c.lineTo(91, 64); c.closePath(); c.fill();
      if (tienDo > 0.005) { c.lineWidth = 8; c.strokeStyle = '#ffffff'; c.beginPath(); c.arc(64, 64, 54, -Math.PI / 2, -Math.PI / 2 + 6.2832 * tienDo); c.stroke(); }
    }
    tex.needsUpdate = true;
  }
  ve();
  let t = 0;
  return { sp, dat(v, tien = 0) { const tt = !!v, td = Math.round(tien * 40) / 40; if (tt === trangThai && td === tienDo) return; trangThai = tt; tienDo = td; ve(); },
    update(dt) { t += dt; sp.material.opacity = kieu === 'nut' && trangThai ? 0.78 + 0.22 * Math.sin(t * 8) : 1; } };
}
