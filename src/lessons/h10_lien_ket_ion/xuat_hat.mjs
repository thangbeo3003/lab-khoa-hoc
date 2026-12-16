// XUẤT DỮ LIỆU HẠT CHEM10-02 ra JSON cho Blender (tools/dung_hat_nacl.py), 12/12/2026. Không gõ tay toạ độ: đọc chính cảnh của bài (mo_hinh.js) và bảng màu,
// chất liệu, đèn (kit/hat/mau_hat.js), trục máy quay (kit/hat/du_lieu.js). Dùng (trong app/):
//   node src/lessons/h10_lien_ket_ion/xuat_hat.mjs <ra.json> [may.json]
// may.json (tuỳ chọn): máy quay 3D đo từ app (window.__hat3d.mayQuay()) để ảnh đích Cycles cùng góc, cùng FOV, cùng khung sân khấu.
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { canhTinhThe, GOC_CHEO } from './mo_hinh.js';
import { CHAT, DEN, MAU_HAT, MAU_QUE, mauChat } from '../../kit/hat/mau_hat.js';
import { trucMay, bongKhoi, NEN } from '../../kit/hat/du_lieu.js';

const [, , ra = 'hat_nacl.json', mayTep] = process.argv;
const goi = (c) => ({
  kieu: c.kieu, cam: c.cam,
  hat: c.hat.filter((h) => (h.mo || 0) <= 0.4).map((h) => ({ id: h.id, el: h.el, p: h.p, r: h.r ?? 0.4 })),
  /* que ô mạng: bán kính như 3D (l.w), không vẽ que liên kết ion */
  que: c.lien.filter((l) => l.kieu !== 'ion' && l.kieu !== 'hydro').map((l) => ({ a: l.a, b: l.b, kieu: l.kieu, w: l.kieu === 'mang' ? l.w ?? 0.05 : c.kieu === 'cau_dac' ? 0.05 : 0.09 })),
  bong: bongKhoi(c.hat),
});
const out = {
  nguon: 'app/src/lessons/h10_lien_ket_ion/mo_hinh.js canhTinhThe (bước 7 Vận dụng, khối 3×3×3, chưa thả nước) · kit/hat/mau_hat.js',
  nen: NEN.bg, den: DEN, truc: trucMay(GOC_CHEO), goc: GOC_CHEO, que_mau: MAU_QUE,
  chat: Object.fromEntries(Object.entries(CHAT).map(([k, v]) => [k, { ...v, mau: Object.fromEntries(Object.keys(MAU_HAT).map((el) => [el, mauChat(el, k)])) }])),
  canh: { buoc7: goi(canhTinhThe({ xep: 1, dac: 0, tan: [] })) },
  may: mayTep && existsSync(mayTep) ? JSON.parse(readFileSync(mayTep, 'utf8')) : null,
};
writeFileSync(ra, JSON.stringify(out, null, 1));
console.log(`đã ghi ${ra}: ${out.canh.buoc7.hat.length} hạt, ${out.canh.buoc7.que.length} que${out.may ? ', có máy quay đo từ app' : ''}`);
