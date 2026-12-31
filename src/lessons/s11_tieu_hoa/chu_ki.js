// NHỊP của bài 11-20: dạ dày co thành sóng dồn về môn vị; roi của tế bào cổ áo đập. PHẢI trùng CHU_KI, MOC, the_manh ở tools/tieu_hoa_chung.py (ảnh nhịp 2D render từ đó). Tốc độ là bai_tu_dat.
export const CHU_KI = 1.2, SO_SONG = 5, MOC = Array.from({ length: 12 }, (_, i) => +((CHU_KI * i) / 12).toFixed(4));
export const hinhThe = (t) => ({ f: (((t % CHU_KI) + CHU_KI) % CHU_KI) / CHU_KI });
export function the(v, id, h) {
  const f = h ? h.f : null;
  if (v === 'da_day') { const ra = {}; for (let i = 0; i < SO_SONG; i++) { const d = f == null ? 0 : ((((f - i / SO_SONG + 0.5) % 1) + 1) % 1) - 0.5; ra['song' + i] = f == null ? 0 : Math.max(0, 1 - Math.abs(d) * SO_SONG); } return ra; }
  if (v === 'than_lo' && id === 'roi') return { roi_a: f == null ? 0 : Math.cos(Math.PI * 4 * f), roi_b: f == null ? 0 : Math.sin(Math.PI * 4 * f) };
  return {};
}
