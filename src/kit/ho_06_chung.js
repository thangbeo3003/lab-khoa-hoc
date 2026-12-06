// LUẬT CHUNG CỦA HỌ DỤNG CỤ ĐỢT 06 cho cả hai bộ máy (kit/labset.js 3D, flat/labset2d.js 2D). FINAL_DANG_BAN mục 7b.2.
// Hai bộ máy gọi cùng các hàm này nên luật nối dây, mạch hở, mức chảy của titrate như nhau ở 2D và 3D.

/* Chuẩn hoá việc của giáo án (gọi một lần khi dựng bàn):
   - titrate khai muc: [{ ten, ml }] (7b.1) → options [{ v: chỉ số, label: ten, ml }], var mặc định '<id>Muc' (mức vừa bấm), không bao giờ là việc 'start'
     (mỗi bấm là một nhịp ngắn, không mở lượt chạy theo thời gian: lượt chạy đặt B.run chặn mọi việc khác tới khi chạy xong). */
export function chuanHoaViec(d) {
  (d.steps || []).forEach((s) => {
    if (s.verb === 'titrate') {
      if (s.muc && !s.options) s.options = s.muc.map((m, i) => ({ v: i, label: m.ten, ml: m.ml }));
      if (!s.options) s.options = [{ v: 0, label: 'Mở khoá', ml: s.ml ?? 1 }];
      if (!s.var) s.var = s.id + 'Muc';
      if (s.role === 'start') { console.warn(`[7b.2] việc ${s.id}: titrate không là việc 'start' (mỗi bấm một nhịp); bộ máy coi là 'prepare'`); s.role = 'prepare'; }
    }
  });
  return d;
}

/* Đầu dây: id (hoặc hàm (B) → id) của điện cực, nguồn, vôn kế, LED. */
export const dauDay = (B, ref) => (typeof ref === 'function' ? ref(B) : ref);
/* Dây của bàn (kind 'wire') */
export const dayCua = (B) => B.d.items.filter((it) => it.kind === 'wire');
/* Dây đã nối (k đạt 1). B.noi[id] do bộ máy giữ: Làm lại về 0, trừ dây khai opts.san (nối sẵn) */
export const daNoi = (B, id) => (B.noi && B.noi[id]) >= 0.999;

/* MẠCH HỞ (G2.3): bật nguồn (việc switch lên món `item`) mà còn dây nào chạm món đó, hoặc dây của cùng bàn, chưa nối thì không bật, trả lời nhắc; đề cho phép bật mạch hở
   thì khai hoMach: true ở việc. Không có dây nào khai thì không chặn. */
export function chanMachHo(B, s, dangBat) {
  if (dangBat || s.hoMach) return null;
  const ds = dayCua(B); if (!ds.length) return null;
  const thieu = ds.filter((w) => !daNoi(B, w.id));
  if (!thieu.length) return null;
  return `Mạch còn hở: ${thieu.length === 1 ? 'một dây' : thieu.length + ' dây'} chưa nối. Nối đủ dây rồi mới bật nguồn.`;
}

/* Điện cực đang ở trong bình nào: id bình cắm (spec.in) khi chưa nhấc ra */
export const binhCuaDienCuc = (B, it) => (it.ngoai ? null : it.spec.in || it.cam || null);

/* Lượng chảy thật của một nhịp titrate: không quá phần còn trong buret */
export const luongChay = (mlMuon, conLai) => Math.max(0, Math.min(mlMuon, conLai));

/* CỐC CÓ CẦU MUỐI (7b.2): chân cầu muối và điện cực trong cùng một cốc không đứng trùng chỗ: điện cực lệch ra phía ngoài (xa cốc kia), chân cầu lệch vào phía trong,
   mỗi bên 0,38 bán kính lòng cốc. pos(item) → { x, z } (3D) hoặc { x } (2D); banKinh(item) → bán kính lòng cốc cùng đơn vị. Trả { idCốc: { x, z, off } } (x, z: hướng ra ngoài) */
export function lechCau(B, pos, banKinh) {
  const L = {};
  B.d.items.filter((it) => it.kind === 'saltbridge').forEach((sp) => {
    const o = sp.opts || {}, a = B.items[o.tu], b = B.items[o.den]; if (!a || !b) return;
    const pa = pos(a), pb = pos(b), dx = pa.x - pb.x, dz = (pa.z || 0) - (pb.z || 0), d = Math.hypot(dx, dz) || 1;
    L[a.id] = { x: dx / d, z: dz / d, off: 0.38 * banKinh(a) }; L[b.id] = { x: -dx / d, z: -dz / d, off: 0.38 * banKinh(b) };
  });
  return L;
}
