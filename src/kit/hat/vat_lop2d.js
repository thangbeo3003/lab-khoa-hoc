// BỘ MÁY DẠNG MÔ HÌNH HẠT · VẬT THẬT CHO 2D (LOGIC_FINAL_MO_HINH_HAT mục 4.9, TK3 12/12/2026): ảnh Cycles nền trong của CHÍNH cảnh vật thật 3D,
//   render bằng tools/dung_hat_vat_glb.py cùng máy quay (cam) và cùng tỉ lệ khung (tiLe), mỗi vật một lớp, mỗi mốc trạng thái một ảnh (assets/hat/vat2d/<canh>_<id>_<mốc>.webp).
// Vẽ: lớp theo thứ tự spec.lop2d (xa trước); trạng thái đang chạy nằm giữa hai mốc thì trộn hai ảnh; vật chuyển động (búa hạ, muối rơi, muối tan)
//   thì dời / xoay / co ảnh của nó quanh điểm gốc vật chiếu bằng chieuVat (cùng phép chiếu với 3D), nên 2D và 3D trùng chỗ.
import { chieuVat } from './bong_bong.js';

const ANH = new Map();
function anh(ten, khiCo) {
  let a = ANH.get(ten);
  if (!a) { a = { im: new Image(), co: false, cho: new Set() }; a.im.decoding = 'async'; a.im.onload = () => { a.co = true; a.cho.forEach((f) => f()); a.cho.clear(); }; a.im.src = new URL(`../../../assets/hat/vat2d/${ten}.webp`, import.meta.url).href; ANH.set(ten, a); }
  if (!a.co && khiCo) a.cho.add(khiCo);
  return a.co ? a.im : null;
}
/* Tải sẵn mọi ảnh của một cảnh */
export function taiTruoc(spec) { for (const id of spec.lop2d || []) { const a = (spec.anh2d || {})[id] || {}; (a.moc || [0]).forEach((_, i) => anh(`${spec.canh}_${id}_${i}`)); } }

/* Vẽ cảnh vật thật vào khung o ({ l, t, w, h } điểm ảnh CSS). Trả { du: mọi ảnh đã có, lop: [{ id, ten }] } */
export function veVat2D(ctx, spec, o, khiCo = null) {
  let du = true; const lop = [];
  for (const id of spec.lop2d || []) {
    const v = spec.ds.find((x) => x.id === id); if (!v) continue;
    const a = (spec.anh2d || {})[id] || {}, moc = a.moc || [0], val = a.tt ? (v.tt || {})[a.tt] ?? 0 : 0;
    let i0 = 0; while (i0 < moc.length - 1 && val > moc[i0 + 1]) i0++;
    const i1 = Math.min(moc.length - 1, i0 + 1), f = i1 === i0 ? 0 : Math.max(0, Math.min(1, (val - moc[i0]) / (moc[i1] - moc[i0])));
    const anVat = v.an ? 1 : 0; if (anVat) continue;
    const d = v.dich || [0, 0, 0], P0 = chieuVat(v.p, spec.cam, o), P1 = chieuVat([v.p[0] + d[0], v.p[1] + d[1], v.p[2] + d[2]], spec.cam, o);
    const k = (v.co ?? 1) * (P0[2] / P1[2]), xoay = -((v.xoayZ || 0) * Math.PI) / 180;
    const ve = (i, alpha) => {
      const ten = `${spec.canh}_${id}_${i}`, im = anh(ten, khiCo); if (!im) { du = false; return; }
      ctx.save(); ctx.globalAlpha = alpha; ctx.translate(P1[0], P1[1]); ctx.rotate(xoay); ctx.scale(k, k); ctx.translate(-P0[0], -P0[1]);
      ctx.drawImage(im, o.l, o.t, o.w, o.h); ctx.restore(); lop.push({ id, ten });
    };
    /* mốc gần hơn vẽ đặc; chỉ trộn trong khoảng 35–65 % giữa hai mốc (tránh hai hình mờ chồng nhau lâu) */
    const g = Math.max(0, Math.min(1, (f - 0.35) / 0.3)), m = g * g * (3 - 2 * g);
    if (m < 0.999) ve(i0, 1 - m); if (m > 0.001) ve(i1, m);
  }
  return { du, lop };
}
