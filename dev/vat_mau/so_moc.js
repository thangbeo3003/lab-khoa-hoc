// SO MỐC BÀI VẬT MẪU: chụp 12 trạng thái của sân khấu (thu về 200 × 125) trước khi sửa bộ máy, sau khi sửa so lại từng điểm ảnh.
// Trong trang bài (?bai=BIO11-23&mode=2d|3d): await import('/dev/vat_mau/so_moc.js'); await __mocVatMau('luu') trước khi sửa, __mocVatMau('so') sau khi sửa (cùng cỡ cửa sổ).
// Trang bị dừng vòng vẽ sau khi chạy; tải lại trang để dùng tiếp.
window.__mocVatMau = async (che) => {
  window.requestAnimationFrame = () => 0; await new Promise((r) => setTimeout(r, 400));
  const san = __lab.lesson.san, st = san.stage, cv = san.loai === '2d' ? document.querySelector('canvas.th-2d') : st.renderer.domElement;
  const buoc = (n) => { for (let i = 0; i < n; i++) st.advance(0.05); };
  const chup = () => { st.advance(0); const c = document.createElement('canvas'); c.width = 200; c.height = 125; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(cv, 0, 0, 200, 125); const d = g.getImageData(0, 0, 200, 125).data, o = new Uint8Array(200 * 125 * 3); for (let i = 0, j = 0; i < d.length; i += 4) { o[j++] = d[i]; o[j++] = d[i + 1]; o[j++] = d[i + 2]; } return o; };
  const N = ['tim_nguoi'], B4 = ['tim_con_trung', 'tim_ca', 'tim_ech', 'tim_nguoi'];
  const TT = { dat4: () => { san.dat(B4, 'thu'); buoc(60); }, nguoi: () => { san.dat(N, 'thu'); buoc(60); }, tach: () => { san.dat(N, 'thu'); san.tachRoi(1); buoc(80); }, gan: () => { san.dat(N, 'thu'); buoc(10); san.chon('tam_that_trai', true); buoc(80); },
    lo: () => { san.dat(N, 'thu'); san.moLo(35); buoc(40); }, chay: () => { san.dat(N, 'thu'); san.chay(true); buoc(70); }, lo_chay: () => { san.dat(N, 'thu'); san.chay(true); san.moLo(35); buoc(100); },
    ech_chay: () => { san.dat(['tim_ech'], 'ech'); san.chay(true); buoc(90); }, ct_chay: () => { san.dat(['tim_con_trung'], 'con_trung'); san.chay(true); buoc(90); }, ca: () => { san.dat(['tim_ca'], 'ca'); san.chon('tam_that', false); buoc(40); },
    tach_gan: () => { san.dat(N, 'thu'); san.tachRoi(0.7); buoc(60); san.chon('van_hai_la', true); buoc(80); } };
  if (san.ngoai) TT.ngoai = () => { san.dat(N, 'thu'); san.ngoai(true, true); buoc(20); };
  const kq = {}, b64 = (u) => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); }, un = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const key = 'moc_tim_' + san.loai, cu = che === 'so' ? JSON.parse(localStorage.getItem(key) || '{}') : {}, luu = {};
  for (const [k, f] of Object.entries(TT)) { try { f(); const a = chup(); if (che === 'so') { const b = cu[k] && un(cu[k]); if (!b) { kq[k] = 'thiếu mốc'; continue; } let s = 0, m = 0, n = 0; for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - b[i]); s += d; if (d > m) m = d; if (d > 24) n++; } kq[k] = { tb: +(s / a.length).toFixed(3), max: m, lech: n }; } else { luu[k] = b64(a); let s = 0; for (let i = 0; i < a.length; i++) s += a[i]; kq[k] = Math.round(s / a.length); } } catch (e) { kq[k] = 'LỖI ' + e.message; } }
  if (che !== 'so') localStorage.setItem(key, JSON.stringify(luu));
  return { loai: san.loai, w: innerWidth, h: innerHeight, kq };
};
