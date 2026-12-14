/* Dùng chung thang phóng của zoomBox. Kính ở các khoảnh khắc có khung
   riêng để vật thật, hình nón, ion và vùng chạm cùng phóng theo một tỉ lệ. */
export const mucPhong = z => Math.max(1, Math.min(3, z));
export function phongKhoanh(L, { z, dx, dy }) {
  if (z === 1) return L;
  const v = L.vung, a = L.vat;
  const tam = (lo, hi, p) => Math.max(lo, Math.min(hi, p));
  const fx = tam(v.l, v.r, (v.l + v.r) / 2 + dx);
  const fy = tam(v.t, v.b, (v.t + v.b) / 2 + dy);
  const x = p => fx + (p - fx) * z, y = p => fy + (p - fy) * z;
  return { ...L,
    // H16 kiểm toàn bộ mạng sau khi biến đổi, còn cửa sổ cắt vẫn cố định.
    khungPhong: L.mauCot ? {l:x(v.l),t:y(v.t),r:x(v.r),b:y(v.b)} : null,
    vat: L.doiChieu || L.mauCot ? a : { l: x(a.l), t: y(a.t), r: x(a.r), b: y(a.b), w: a.w * z, h: a.h * z },
    bong: L.bong.map(b => ({ cx: x(b.cx), cy: y(b.cy), R: b.R * z })),
  };
}

export function ganPhongHat(san, view, kinh) {
  const cv = view.canvas, ngon = new Map();
  const k = kinh.phong = { z: 1, dx: 0, dy: 0 };
  let khoang = 0, chum = false, keo = null, khoa;
  const datLai = () => { k.z = 1; k.dx = k.dy = 0; keo = null; };
  const zoomBy = (f, point) => {
    if (!kinh.khoanh) return view.zoomBy(f);
    if (k.z === 1 && f > 1) {
      /* Nút + ưu tiên phần hạt. Cuộn và chụm giữ điểm đang xem. */
      const rect = san.getBoundingClientRect(), { vung: v, bong } = kinh.khoanhGoc;
      const cx = (v.l+v.r)/2, cy = (v.t+v.b)/2;
      k.dx = point ? point.clientX - rect.left - cx : 1.5 * (bong[0].cx - cx);
      k.dy = point ? point.clientY - rect.top - cy : 1.5 * (bong[0].cy - cy);
    }
    k.z = mucPhong(k.z * f);
    if (k.z === 1) datLai();
  };
  const trenCanh = e => e.target === cv || e.target.classList.contains('hat-vat4');
  san.addEventListener('wheel', e => {
    if (!trenCanh(e) || !e.deltaY) return;
    e.preventDefault();
    const d = e.deltaMode ? e.deltaY * 32 : e.deltaY;
    zoomBy(Math.exp(-Math.sign(d) * Math.min(0.22, Math.abs(d) * (e.ctrlKey ? 0.01 : 0.0015))), e);
  }, { passive: false, capture: true });

  const doChum = () => {
    const [a,b] = ngon.values();
    return Math.max(1, Math.hypot(a.clientX-b.clientX, a.clientY-b.clientY));
  };
  san.addEventListener('pointerdown', e => {
    if (!trenCanh(e)) return;
    if (e.pointerType === 'touch') {
      ngon.set(e.pointerId, e);
      if (ngon.size >= 2 || chum) {
        if (!chum) {
          /* Hủy thao tác một ngón trước khi chuyển sang chụm, kể cả khi
             ngón đầu đã nắm một lớp tinh thể hoặc nguyên tử. */
          const dau = ngon.values().next().value;
          dau.target.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerId: dau.pointerId }));
          chum = true; keo = null;
          san.setPointerCapture(dau.pointerId);
        }
        san.setPointerCapture(e.pointerId);
        if (ngon.size === 2) khoang = doChum();
        e.stopImmediatePropagation();
        return;
      }
    }
    if (kinh.khoanh && k.z > 1 && e.target === cv && !(kinh.khoanh.xoay && view.hatTai(e))) {
      keo = e; cv.setPointerCapture(e.pointerId);
    }
  }, true);
  san.addEventListener('pointermove', e => {
    if (ngon.has(e.pointerId)) ngon.set(e.pointerId, e);
    if (chum) {
      e.stopImmediatePropagation();
      if (ngon.size === 2) {
        const d = doChum();
        const [a,b] = ngon.values();
        zoomBy(d / khoang, { clientX: (a.clientX+b.clientX)/2, clientY: (a.clientY+b.clientY)/2 });
        khoang = d;
      }
    } else if (keo?.pointerId === e.pointerId && k.z > 1) {
      const v = kinh.khoanh.vung, b = {cx:(v.l+v.r)/2, cy:(v.t+v.b)/2};
      k.dx = Math.max(v.l-b.cx, Math.min(v.r-b.cx, k.dx-(e.clientX-keo.clientX)/(k.z-1)));
      k.dy = Math.max(v.t-b.cy, Math.min(v.b-b.cy, k.dy-(e.clientY-keo.clientY)/(k.z-1)));
      keo = e;
    }
  }, true);
  const tha = e => {
    if (keo?.pointerId === e.pointerId) keo = null;
    if (e.pointerType !== 'touch') return;
    ngon.delete(e.pointerId);
    if (!chum) return;
    e.stopImmediatePropagation();
    if (ngon.size === 2) khoang = doChum();
    if (!ngon.size) chum = false;
  };
  san.addEventListener('pointerup', tha, true);
  san.addEventListener('pointercancel', tha, true);

  return {
    zoomBy,
    zoomPct: () => kinh.khoanh ? Math.round(k.z*100) : view.zoomPct(),
    zoomReset: () => kinh.khoanh ? datLai() : view.zoomReset(),
    dragMode: () => kinh.khoanh ? (k.z > 1 ? 'doi2d' : kinh.khoanh.xoay ? view.dragMode() : 'phong2d') : view.dragMode(),
    capNhat(c, v) {
      const id = c.khoa + '/' + (c.khoanh?.vat.canh || '');
      if (khoa !== id) { datLai(); khoa = id; }
      const o = kinh.khoanh?.cuaSo;
      let cat = '';
      if (o && k.z > 1) cat = 'inset('+o.t+'px '+(san.clientWidth-o.r)+'px '+(san.clientHeight-o.b)+'px '+o.l+'px)';
      else if (!o && !v.soDo && view.zoomPct() > 100) cat = 'circle('+(v.s/2)+'px at 50% 50%)';
      if (san.style.getPropertyValue('--hat-cat') === cat) return;
      if (cat) san.style.setProperty('--hat-cat', cat);
      else san.style.removeProperty('--hat-cat');
    },
  };
}
