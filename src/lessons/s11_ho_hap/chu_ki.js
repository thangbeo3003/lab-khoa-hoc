// NHỊP THỞ của bài 11-21: nửa đầu chu kì hít vào (phồng dần), nửa sau thở ra. PHẢI trùng CHU_KI, MOC, the_manh ở tools/ho_hap_chung.py (ảnh nhịp 2D render từ đó). Tốc độ là bai_tu_dat.
export const CHU_KI = 1.2, MOC = Array.from({ length: 12 }, (_, i) => +((CHU_KI * i) / 12).toFixed(4));
export const NUA = CHU_KI / 2;
export const hinhThe = (t) => { const f = (((t % CHU_KI) + CHU_KI) % CHU_KI) / CHU_KI; return { f, phong: (1 - Math.cos(2 * Math.PI * f)) / 2 }; };
export const the = (v, id, h) => (v === 'he_ho_hap' || (v === 'chim' && id.startsWith('tui')) ? { hit: h ? h.phong : 0 } : {});
