// NỀN BÀN HÌNH B BẢN 2 (18/12, chủ: "xem cải thiện gì về màu sắc tương phản hay gì đó cho n trông thực tế đẹp và dễ nhìn hơn 1 chút k"; duyệt: "ok b sửa đi nhé").
// Mặc định cho mọi bàn theo lớp hình B; &nenb=0 xem nền cũ. Luật: FINAL_DANG_BAN HT20c.
// Ý: cùng món, cùng tông xanh xám như HT20, chỉ thêm ÁNH SÁNG và ĐỘ SÂU cho nền vẽ bằng mã (trước đây phẳng lì cạnh đồ vật ảnh thật):
//   tường đậm hơn một nấc + quầng đèn trần · gạch men hạ sáng để kính nổi, ron rõ, mép gạch bắt sáng · bóng chỗ tường giáp bàn ·
//   mặt bàn đá có hạt, sau tối trước sáng, dải bóng đèn · tủ dưới tối dần xuống, bóng mép bàn đổ lên cánh tủ · bốn góc khung tối nhẹ.
export const NEN_B2 = new URLSearchParams(location.search).get('nenb') !== '0'; /* MẶC ĐỊNH từ 18/12 (chủ: "ok b sửa đi nhé"); &nenb=0 xem nền cũ */
/* nét bao mờ quanh kính: chỉ bật trong lúc vẽ bàn theo lớp hình B (labset2d drawBenchLop), các trang khác dùng chung bench2d.js (bản 1, Halogen, Lab 2) không đổi */
export const VIEN_KINH = { on: false };

/* màu dùng chung cho 2D (hàm dưới) và tường 3D (kit/nen_ban_b.js) */
export const MAU_B2 = { tuong0: '#cddfdc', tuong1: '#adc6c2', gach0: '#e9efee', gach1: '#d5dddc', ron: 'rgba(92,118,116,0.5)', ronSang: 'rgba(255,255,255,0.55)', nep: 'rgba(60,84,82,0.45)', bongChan: '38,52,56' };

let HAT = null; /* hạt đá mài: ô 160 px lặp lại, chấm sáng tối cố định (không đổi theo khung hình) */
function hatDa(c) {
  if (HAT) return HAT;
  const cv = document.createElement('canvas'); cv.width = cv.height = 160; const x = cv.getContext('2d'); let s = 20261218;
  const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 1500; i++) { const v = rnd() < 0.5 ? 255 : 0; x.fillStyle = `rgba(${v},${v},${v},${0.03 + rnd() * 0.055})`; const r = 0.6 + rnd() * 1.3; x.fillRect(rnd() * 160, rnd() * 160, r, r * (0.6 + rnd() * 0.5)); }
  return (HAT = c.createPattern(cv, 'repeat'));
}

/* R: khung vẽ; yBack: mép sau mặt bàn; yEdge: mép trước; SC: điểm ảnh trên 1 cm; OX: gốc ngang của bàn; dpr: tỉ lệ điểm ảnh */
export function veNenB2(c, { R, yBack, yEdge, SC, OX, dpr }) {
  const x0 = R.x, w = R.w, yBot = R.y + R.h, px = Math.max(1, dpr), M = MAU_B2;
  const dai = (y0, y1, c0, c1) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, c0); g.addColorStop(1, c1); c.fillStyle = g; c.fillRect(x0, y0, w, Math.max(0, y1 - y0)); };
  /* TƯỜNG + quầng đèn trần */
  dai(R.y, yBack, M.tuong0, M.tuong1);
  { const cx = x0 + w * 0.5, cy = R.y - w * 0.12, g = c.createRadialGradient(cx, cy, 0, cx, cy, w * 0.8); g.addColorStop(0, 'rgba(255,255,255,0.34)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x0, R.y, w, Math.max(0, yBack - R.y)); }
  /* GẠCH MEN 30 cm: hạ sáng một nấc, dưới tối hơn trên; ron rõ; mép dưới + mép phải mỗi ron có nét sáng (men bắt đèn) */
  const yG = yBack - 30 * SC, o = 10 * SC;
  dai(yG, yBack, M.gach0, M.gach1);
  const ke = (dx, dy, mau) => { c.strokeStyle = mau; c.lineWidth = Math.max(1, 0.8 * dpr); c.beginPath();
    for (let y = yBack - o; y > yG + 1; y -= o) { c.moveTo(x0, Math.round(y) + 0.5 + dy); c.lineTo(x0 + w, Math.round(y) + 0.5 + dy); }
    for (let k = Math.ceil((x0 - OX) / o) - 1; OX + k * o < x0 + w; k++) { const x = Math.round(OX + k * o) + 0.5 + dx; c.moveTo(x, yG); c.lineTo(x, yBack); }
    c.stroke(); };
  ke(px, px, M.ronSang); ke(0, 0, M.ron);
  c.fillStyle = M.nep; c.fillRect(x0, Math.round(yG), w, Math.max(1, 1.4 * dpr)); c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(x0, Math.round(yG) + Math.max(1, 1.4 * dpr), w, px);
  dai(yBack - 9 * SC, yBack, `rgba(${M.bongChan},0)`, `rgba(${M.bongChan},0.18)`); /* bóng chỗ tường giáp mặt bàn */
  /* MẶT BÀN ĐÁ: sau tối, trước sáng; hạt đá; bóng chân tường; dải bóng đèn mờ */
  const sau = yEdge - yBack;
  dai(yBack, yEdge, '#66737b', '#87949b');
  c.save(); c.fillStyle = hatDa(c); c.fillRect(x0, yBack, w, sau); c.restore();
  dai(yBack, yBack + sau * 0.3, 'rgba(18,24,30,0.2)', 'rgba(18,24,30,0)');
  { const g = c.createLinearGradient(0, yBack + sau * 0.45, 0, yEdge); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.6, 'rgba(255,255,255,0.09)'); g.addColorStop(1, 'rgba(255,255,255,0.02)'); c.fillStyle = g; c.fillRect(x0, yBack + sau * 0.45, w, sau * 0.55); }
  c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(x0, yBack, w, 1.5 * dpr); c.fillStyle = 'rgba(255,255,255,0.34)'; c.fillRect(x0, yEdge - 1.5 * dpr, w, 1.5 * dpr);
  /* CẠNH TRƯỚC 3 cm + THÂN TỦ tối dần xuống + bóng mép bàn đổ lên cánh */
  const yT0 = yEdge + 3 * SC;
  dai(yEdge, yT0, '#46525a', '#3a454c');
  dai(yT0, yBot, '#5f6c74', '#4d585f');
  dai(yT0, yT0 + 7 * SC, 'rgba(0,0,0,0.26)', 'rgba(0,0,0,0)');
  { const yT = yT0 + 2 * SC, cw = 50 * SC, k0 = Math.floor((x0 - OX) / cw) - 1, net = Math.max(1, 1.2 * dpr); /* cánh 50 cm: khe tối, mép cánh bắt sáng, tay nắm thép có bóng */
    for (let k = k0; OX + k * cw < x0 + w + cw; k++) { const x = OX + k * cw;
      c.fillStyle = 'rgba(0,0,0,0.34)'; c.fillRect(Math.round(x), yT, net, yBot - yT); c.fillStyle = 'rgba(255,255,255,0.10)'; c.fillRect(Math.round(x) + net, yT, px, yBot - yT);
      const hx = x + (k % 2 ? 4 : cw - 6) * SC, g = c.createLinearGradient(hx, 0, hx + 1.2 * SC, 0); g.addColorStop(0, '#dfe5e8'); g.addColorStop(0.45, '#b4bec4'); g.addColorStop(1, '#8a959b');
      c.fillStyle = 'rgba(0,0,0,0.32)'; c.fillRect(hx + 0.5 * SC, yT + 3.5 * SC, 1.3 * SC, 9 * SC); c.fillStyle = g; c.fillRect(hx, yT + 3 * SC, 1.2 * SC, 9 * SC); }
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x0, yT0, w, Math.max(1, 1.5 * dpr)); }
  /* BỐN GÓC tối nhẹ: mắt dồn về giữa bàn */
  { const cx = x0 + w * 0.5, cy = R.y + R.h * 0.46, g = c.createRadialGradient(cx, cy, Math.min(w, R.h) * 0.42, cx, cy, Math.hypot(w, R.h) * 0.62); g.addColorStop(0, 'rgba(16,24,30,0)'); g.addColorStop(1, 'rgba(16,24,30,0.1)'); c.fillStyle = g; c.fillRect(x0, R.y, w, R.h); }
}
