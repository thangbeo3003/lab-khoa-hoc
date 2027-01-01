// NHỊP của bài 11-50: một chu kì là một hơi thở, tim đập bốn lần trong đó. PHẢI trùng CHU_KI, NHIP_TIM, MOC, the_manh ở tools/quan_he_chung.py (ảnh nhịp 2D render từ đó).
import { MUC } from './mo_hinh.js';
export const CHU_KI = 1.2, NHIP_TIM = 4, MOC = Array.from({ length: 12 }, (_, i) => +((CHU_KI * i) / 12).toFixed(4)), NUA = CHU_KI / 2;
const nhap = (x) => (1 - Math.cos(2 * Math.PI * x)) / 2;
export const hinhThe = (t) => { const f = (((t % CHU_KI) + CHU_KI) % CHU_KI) / CHU_KI; return { f, phong: nhap(f), dap: nhap(NHIP_TIM * f) }; };
export const the = (v, id, h) => (v !== 'co_the' ? {} : id === 'phoi' ? { hit: h ? h.phong : 0 } : id === 'tim' ? { dap: h ? h.dap : 0 } : {});
/* tốc độ chạy nhịp sao cho số hơi thở mỗi phút trên hình đúng bằng số ghi trong bảng */
export const tocCua = (muc) => (CHU_KI * MUC[muc || 'nghi'].tho.gt) / 60;
