// NHỊP của bài 11-05: một chu kì là một lần cảm ứng: chạm, xung chạy, co lại, giữ, trở về. PHẢI trùng CHU_KI, MOC, hinh_the, the_manh ở tools/cam_ung_chung.py (ảnh nhịp 2D render từ đó).
export const CHU_KI = 1.2, CO_TU = 0.5; /* CO_TU: phần chu kì mà cơ bắt đầu co */
export const MOC = [0, 0.05, 0.5, 0.545, 0.575, 0.605, 0.64, 0.68, 0.84, 0.89, 0.93, 0.97].map((f) => +(CHU_KI * f).toFixed(4));
const em = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
export const phan = (t) => (((t % CHU_KI) + CHU_KI) % CHU_KI) / CHU_KI;
export const hinhThe = (t) => { const f = phan(t); return { f, co: em((f - CO_TU) / 0.18) * (1 - em((f - 0.84) / 0.13)), cham: em(f / 0.05) * (1 - em((f - 0.4) / 0.1)) }; };
const CO = { ba_dang: ['tt_than', 'tt_luoi', 'cc_chan', 'cc_chuoi', 'ng_da', 'ng_day'], cung: ['tay_da', 'tay_co', 'day_cg'] };
export const the = (v, id, h) => (CO[v]?.includes(id) ? { co: h ? h.co : 0 } : id === 'que' ? { cham: h ? h.cham : 0 } : {});
