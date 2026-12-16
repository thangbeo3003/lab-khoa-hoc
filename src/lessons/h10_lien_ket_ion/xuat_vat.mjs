// XUẤT CẢNH VẬT THẬT của năm khoảnh khắc CHEM10-02 ra JSON cho Blender (tools/dung_hat_vat_glb.py), 12/12/2026. Không gõ toạ độ hai nơi: đọc vat_khoanh.js.
// Dùng (trong app/): node src/lessons/h10_lien_ket_ion/xuat_vat.mjs <ra.json>
// Mỗi cảnh: máy quay, tỉ lệ khung, các vật ở chỗ nghỉ; mỗi lớp ảnh 2D (vật × mốc trạng thái) là một lần render Cycles riêng, nền trong suốt.
import { writeFileSync } from 'node:fs';
import { CANH_VAT, ANH_2D, LOP_2D, CAO, DAU_DAY_K4, vatK1, vatK2, vatK3, vatK4, vatK5 } from './vat_khoanh.js';
import { trucMay } from '../../kit/hat/du_lieu.js';

const [, , ra = 'vat_khoanh.json'] = process.argv;
const NGHI = { k1: vatK1(), k2: vatK2(40), k3: vatK3({}), k4: vatK4({ dd: 0 }), k5: vatK5({ do: 0 }) };
const canh = {};
for (const [k, c] of Object.entries(NGHI)) {
  const lop = [];
  for (const id of LOP_2D[k]) {
    const v = c.ds.find((x) => x.id === id), a = ANH_2D[k][id] || {};
    const moc = a.tt ? a.moc : [null];
    moc.forEach((m, i) => lop.push({ ten: `${k}_${id}_${i}`, id, glb: v.glb2d || v.glb, p: v.p, quay: v.quay, s: v.s, tt: a.tt ? { ...(v.tt || {}), [a.tt]: m } : v.tt || {} }));
  }
  canh[k] = { ...CANH_VAT[k], truc: trucMay(CANH_VAT[k].cam), ds: c.ds.map(({ id, glb, glb2d, p, quay, s, tt }) => ({ id, glb: glb2d || glb, p, quay, s, tt: tt || {} })), lop, soi: c.soi };
}
writeFileSync(ra, JSON.stringify({ nguon: 'app/src/lessons/h10_lien_ket_ion/vat_khoanh.js', cao: CAO, dauDayK4: DAU_DAY_K4, canh }, null, 1));
console.log(`đã ghi ${ra}: ${Object.values(canh).reduce((n, c) => n + c.lop.length, 0)} lớp ảnh 2D ở ${Object.keys(canh).length} cảnh`);
