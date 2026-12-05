// KỆ GỖ VẼ BẰNG SVG (làm thử 04/12/2026, chỉ khi ?phong-cach=moi; &ke=anh thì dùng lại ảnh). Chủ (ảnh kệ trên bàn): "đang bị mờ- chưa chuẩn chủ-
// gen lại dúng chất lượng- upscale 4k- dùng thử định dạng svg xem sao". Ảnh kệ bị bộ máy cắt 5 dải × 5 cột rồi kéo giãn cho vừa kệ gọn nên mờ, méo;
// bản SVG dựng lại theo ĐÚNG cỡ kệ cần vẽ (bề ngang, cao, mặt kệ do bộ máy tính) nên nét luôn sắc ở mọi cỡ màn, không kéo ảnh.
// Kiểu vẽ theo mockup B, cấu trúc theo kệ gỗ LAB-018 (xem chú thích keGoSvg).
// Đơn vị: cm, gốc ở chân kệ giữa bề ngang (như drawKe của labset2d.js): x ∈ [-w/2, w/2], y ∈ [-h, 0].
const VIEN = '#2a2e35', GO_MAT = '#e8b46f', GO_MAT_SAU = '#dca462', GO_CANH = '#cf9351', GO_NEP = '#f2c88c', THO = '#c98e52',
  HONG = '#c4c9cf', HONG_TRONG = '#aab1b9', HONG_SANG = '#e3e6e9', CHAN = '#33373d', BU = '#f1f3f5';

// Cấu trúc theo kệ gỗ mẫu LAB-018 (gen/flat18/reagent_shelf_b.png, chủ 04/12 "xem lại kệ gỗ mà codex gen trong workspace nhé"):
// hai tấm gỗ nhìn hơi từ trên (thấy MẶT TRÊN để đặt chai + cạnh trước có nẹp sáng), hai TẤM HÔNG thép xám rộng ở hai đầu (thấy mặt hông chéo vào trong),
// KE TAM GIÁC đỡ dưới mỗi tấm ở hai đầu, chân cao su nhỏ, KHÔNG trụ giữa.
// o: { w, h, matKe (y đáy chai đứng trên tấm dưới, âm), net (nét viền, cm) }
export function keGoSvg({ w, h, matKe, net = 0.3 }) {
  const n = (v) => +v.toFixed(3), pw = Math.min(3.4, w * 0.095), lech = Math.min(1.4, pw * 0.42) /* bề sâu mặt hông nhìn chéo */, mt = 3.6 /* mặt trên tấm */, ct = 2.0 /* cạnh trước */, chanH = 1.1;
  const x0 = -w / 2, x1 = w / 2, s = [], S = (t) => s.push(t);
  const poly = (pts, fill, sw = net) => S(`<path d="M${pts.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}Z" fill="${fill}" stroke="${sw ? VIEN : 'none'}" stroke-width="${n(sw)}" stroke-linejoin="round"/>`);
  const line = (xa, ya, xb, yb, col, sw) => S(`<path d="M${n(xa)} ${n(ya)}L${n(xb)} ${n(yb)}" stroke="${col}" stroke-width="${n(sw)}" stroke-linecap="round"/>`);
  const bu = (x, y, r = 0.36) => S(`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${BU}" stroke="${VIEN}" stroke-width="${n(net * 0.75)}"/>`);
  const xa = x0 + pw - 0.2, xb = x1 - pw + 0.2;                                     /* tấm gỗ nằm giữa hai tấm hông */
  const tam = (yMep) => {                                                          /* yMep: mép trên cạnh trước (= chỗ mặt trên gặp cạnh trước) */
    const yS = yMep - mt;
    poly([[xa + lech, yS], [xb - lech, yS], [xb, yMep], [xa, yMep]], GO_MAT);     /* mặt trên: hình thang, mép sau thụt vào như nhìn hơi từ trên */
    poly([[xa + lech, yS], [xb - lech, yS], [xb - lech * 0.8, yS + mt * 0.28], [xa + lech * 0.8, yS + mt * 0.28]], GO_MAT_SAU, 0);
    [[0.42, 0.1, 0.38], [0.42, 0.55, 0.85], [0.68, 0.25, 0.62], [0.68, 0.74, 0.95]].forEach(([fy, a, b]) => line(xa + (xb - xa) * a, yS + mt * fy, xa + (xb - xa) * b, yS + mt * fy, THO, net * 0.5));
    poly([[xa + lech, yS], [xb - lech, yS], [xb, yMep], [xa, yMep]], 'none');
    poly([[xa, yMep], [xb, yMep], [xb, yMep + ct], [xa, yMep + ct]], GO_CANH);     /* cạnh trước */
    S(`<rect x="${n(xa + 0.15)}" y="${n(yMep + 0.18)}" width="${n(xb - xa - 0.3)}" height="0.5" fill="${GO_NEP}"/>`);
    line(xa, yMep + ct * 0.62, xb, yMep + ct * 0.62, THO, net * 0.55);
    [[xa, 1], [xb, -1]].forEach(([x, d]) => {                                      /* ke tam giác dưới tấm, sát tấm hông */
      const y = yMep + ct, k = Math.min(2.6, (xb - xa) * 0.09);
      poly([[x, y], [x + d * k, y], [x + d * 0.5, y + k * 0.95], [x, y + k * 0.95]], HONG); bu(x + d * 0.55, y + k * 0.4, 0.26);
    });
  };
  const yTop = -h + 0.6 + mt, yLow = matKe + 1.1;                                  /* đáy chai đứng giữa mặt trên tấm dưới */
  tam(yTop); tam(yLow);
  [[x0, 1], [x1, -1]].forEach(([x, d]) => {                                        /* tấm hông: mặt trước hẹp (ngoài) + mặt hông chéo vào trong */
    const xo = x, xi = x + d * pw, xm = x + d * (pw - lech), yT = -h, yB = -chanH;
    poly([[xm, yT + 0.25], [xi, yT + 0.25 + lech * 0.9], [xi, yB], [xm, yB]], HONG_TRONG);
    poly([[xo, yT], [xm, yT + 0.25], [xm, yB], [xo, yB]], HONG);
    line(xo + d * 0.35, yT + 0.6, xo + d * 0.35, yB - 0.4, HONG_SANG, net * 0.9);
    [yTop - mt * 0.4, yLow - mt * 0.4, yB - 1.6].forEach((y) => bu((xo + xm) / 2, y));
    const xc = (xo + xm) / 2; poly([[xc - 0.75, yB], [xc + 0.75, yB], [xc + 0.6, 0], [xc - 0.6, 0]], CHAN);
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${n(x0 - 0.5)} ${n(-h - 0.5)} ${n(w + 1)} ${n(h + 1)}">${s.join('')}</svg>`;
}

// Ảnh SVG đã dựng sẵn theo cỡ (cache theo khoá). Lần đầu chưa tải xong trả null và gọi xong() khi tải xong để vẽ lại.
const cache = new Map();
export function anhKeGo(o, pxW, pxH, xong) {
  const key = [o.w, o.h, o.matKe, pxW, pxH].map((v) => (v == null ? '-' : (+v).toFixed(2))).join('|');
  let e = cache.get(key);
  if (!e) {
    const svg = keGoSvg(o).replace('<svg ', `<svg width="${Math.round(pxW)}" height="${Math.round(pxH)}" `), im = new Image();
    e = { im, ok: false }; im.onload = () => { e.ok = true; xong && xong(); }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    if (cache.size > 24) cache.delete(cache.keys().next().value); cache.set(key, e);
  }
  return e.ok ? e.im : null;
}
