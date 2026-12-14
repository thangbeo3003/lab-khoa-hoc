// BỘ MÁY DẠNG MÔ HÌNH HẠT · kính soi và thước cỡ (LOGIC_FINAL_MO_HINH_HAT L6, mục 4.2, mục 7).
// Ô vật thật ở góc sân khấu: luôn cho biết đang soi vật gì, bấm vào thì về cảnh vật thật. Thước cỡ luôn hiện.
// Ảnh vật thật 2D (sửa 11/12, bỏ dòng chữ báo thiếu ảnh): có ảnh kho assets/flat/vat_muoi.webp, vat_nen.webp, vat_giot_nuoc.webp thì vẽ ảnh;
//   chưa có tệp thì vẽ vật bằng hình gọn có sáng tối (không chữ). 3D dựng khối bằng mã (dungVatThat3D, nhận THREE từ ngoài để tệp này chạy được bằng node).
import { so } from './du_lieu.js';

export const TEN_VAT = { muoi: 'hạt muối', nen: 'cây nến', nuoc: 'giọt nước mưa' };
/* Màu vật thật: muối trắng ngà, sáp nến kem, nước lam nhạt. kit/chat_lieu.js chưa có vai cho muối, sáp, nước (ghi "Cần sửa bộ máy") nên tạm khai ở đây */
export const MAU_VAT = { muoi: '#f3f2ec', muoiCanh: '#c9ccd0', sap: '#efe3c6', bac: '#3a3430', nuoc: '#9fd0ee' };

/* ẢNH KHO VẬT THẬT: tên tệp trong app/assets/flat/ (Codex vẽ, nền trong suốt). Có tệp thì dùng ảnh, chưa có thì dùng hình vẽ */
export const ANH_VAT = { muoi: 'vat_muoi.webp', nen: 'vat_nen.webp', nuoc: 'vat_giot_nuoc.webp' };
const ANH = {};
/* Trả ảnh đã tải xong của vật `kieu`, hoặc null (đang tải, không có tệp, hay chạy bằng node). khiCo(): gọi một lần khi ảnh tải xong */
export function anhVat(kieu, khiCo = null) {
  if (!ANH_VAT[kieu] || typeof Image === 'undefined') return null;
  let a = ANH[kieu];
  if (!a) {
    a = ANH[kieu] = { img: new Image(), co: false, hong: false, cho: new Set() };
    a.img.decoding = 'async';
    a.img.onload = () => { a.co = true; for (const f of a.cho) f(); a.cho.clear(); };
    a.img.onerror = () => { a.hong = true; a.cho.clear(); };
    a.img.src = new URL('../../../assets/flat/' + ANH_VAT[kieu], import.meta.url).href;
  }
  if (a.co) return a.img;
  if (!a.hong && khiCo) a.cho.add(khiCo);
  return null;
}

/* Vẽ vật thật 2D, tâm (x, y), cỡ s (điểm ảnh). Có ảnh kho thì vẽ ảnh vừa khung s × s (giữ tỉ lệ); chưa có thì hình gọn có sáng tối */
export function veVatThat2D(ctx, kieu, x, y, s, { khiCo = null } = {}) {
  const img = anhVat(kieu, khiCo);
  ctx.save();
  if (img && img.naturalWidth) {
    const k = Math.min(s / img.naturalWidth, s / img.naturalHeight); ctx.drawImage(img, x - (img.naturalWidth * k) / 2, y - (img.naturalHeight * k) / 2, img.naturalWidth * k, img.naturalHeight * k);
    ctx.restore(); return 'anh';
  }
  const bong = (cx, cy, rx, ry, a = 0.22) => { const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rx); g.addColorStop(0, `rgba(20,30,40,${a})`); g.addColorStop(1, 'rgba(20,30,40,0)'); ctx.save(); ctx.translate(cx, cy); ctx.scale(1, ry / rx); ctx.translate(-cx, -cy); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, rx, 0, 2 * Math.PI); ctx.fill(); ctx.restore(); };
  const doc = (x0, y0, y1, c0, c1) => { const g = ctx.createLinearGradient(x0, y0, x0, y1); g.addColorStop(0, c0); g.addColorStop(1, c1); return g; };
  const ngang = (x0, x1, y0, ds) => { const g = ctx.createLinearGradient(x0, y0, x1, y0); ds.forEach(([t, c]) => g.addColorStop(t, c)); return g; };
  ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(0.8, s * 0.008); ctx.strokeStyle = 'rgba(70,80,92,0.45)';
  if (kieu === 'muoi') {
    /* ba hạt muối lập phương nhìn chéo từ trên: mặt trên sáng, mặt trước vừa, mặt bên tối; bóng mềm dưới chân */
    bong(x, y + s * 0.3, s * 0.48, s * 0.1);
    for (const [dx, dy, k] of [[0, -0.16, 0.38], [-0.28, 0.12, 0.42], [0.22, 0.18, 0.34]]) {
      const a = s * k, cx = x + dx * s, cy = y + dy * s, o = a * 0.35, L = cx - a / 2, R = cx + a / 2, Tt = cy - a / 2, B = cy + a / 2;
      ctx.fillStyle = doc(L, Tt, B, '#f6f5f0', '#dcdad2'); ctx.beginPath(); ctx.rect(L, Tt, a, a); ctx.fill(); ctx.stroke();
      ctx.fillStyle = doc(L, Tt - o, Tt, '#ffffff', '#f4f3ee'); ctx.beginPath(); ctx.moveTo(L, Tt); ctx.lineTo(L + o, Tt - o); ctx.lineTo(R + o, Tt - o); ctx.lineTo(R, Tt); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = doc(R, Tt, B, '#c9ccd0', '#aeb3b9'); ctx.beginPath(); ctx.moveTo(R, Tt); ctx.lineTo(R + o, Tt - o); ctx.lineTo(R + o, B - o); ctx.lineTo(R, B); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.moveTo(L + a * 0.12, Tt + a * 0.1); ctx.lineTo(L + a * 0.12, B - a * 0.18); ctx.stroke(); ctx.strokeStyle = 'rgba(70,80,92,0.45)';
    }
  } else if (kieu === 'nen') {
    /* cây nến: thân trụ sáp (sáng bên trái, tối bên phải), mặt trên elip hơi lõm, bấc đen; bóng mềm dưới chân */
    const w = s * 0.28, h = s * 0.72, top = y - h / 2 + s * 0.06, day = top + h, ry = w * 0.18;
    bong(x, day, w * 1.1, w * 0.22);
    ctx.fillStyle = ngang(x - w / 2, x + w / 2, top, [[0, '#d9caa4'], [0.28, '#fbf3dd'], [0.7, '#eadbb6'], [1, '#c8b68c']]);
    ctx.beginPath(); ctx.moveTo(x - w / 2, top); ctx.lineTo(x - w / 2, day); ctx.ellipse(x, day, w / 2, ry, 0, Math.PI, 0, true); ctx.lineTo(x + w / 2, top); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = doc(x, top - ry, top + ry, '#e7d8b3', '#f7eed6'); ctx.beginPath(); ctx.ellipse(x, top, w / 2, ry, 0, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
    ctx.fillStyle = MAU_VAT.bac; ctx.beginPath(); ctx.roundRect(x - s * 0.011, top - s * 0.085, s * 0.022, s * 0.09, s * 0.008); ctx.fill();
  } else if (kieu === 'nuoc') {
    /* giọt nước: thân lam trong, sáng dần về phía đèn (trên trái), điểm sáng nhỏ, bóng mềm dưới chân */
    bong(x, y + s * 0.36, s * 0.24, s * 0.05, 0.16);
    const g = ctx.createRadialGradient(x - s * 0.08, y + s * 0.02, s * 0.02, x, y + s * 0.08, s * 0.34); g.addColorStop(0, '#d9effc'); g.addColorStop(0.6, MAU_VAT.nuoc); g.addColorStop(1, '#5fa8d6');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y - s * 0.42);
    ctx.bezierCurveTo(x + s * 0.3, y - s * 0.02, x + s * 0.3, y + s * 0.34, x, y + s * 0.34); ctx.bezierCurveTo(x - s * 0.3, y + s * 0.34, x - s * 0.3, y - s * 0.02, x, y - s * 0.42); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.ellipse(x - s * 0.09, y + s * 0.02, s * 0.035, s * 0.07, -0.4, 0, 2 * Math.PI); ctx.fill();
  }
  ctx.restore();
  return 'hinh';
}

/* Dựng vật thật 3D bằng mã (khối đơn giản). T = namespace three. Cỡ theo đơn vị cảnh, cao khoảng 2–4 */
export function dungVatThat3D(T, kieu) {
  const g = new T.Group();
  const vl = (mau, nham = 0.5, them = {}) => new T.MeshStandardMaterial({ color: mau, roughness: nham, metalness: 0, ...them });
  if (kieu === 'muoi') {
    for (const [x, y, z, a, q] of [[-0.6, 0.45, 0.1, 0.9, 0.3], [0.55, 0.38, 0.35, 0.75, -0.4], [0.05, 1.25, -0.1, 0.8, 0.8]]) {
      const m = new T.Mesh(new T.BoxGeometry(a, a, a), vl(MAU_VAT.muoi, 0.35)); m.position.set(x, y - 0.8, z); m.rotation.set(0.1, q, 0.05); g.add(m);
    }
  } else if (kieu === 'nen') {
    const than = new T.Mesh(new T.CylinderGeometry(0.55, 0.6, 3.4, 32), vl(MAU_VAT.sap, 0.55)); than.position.y = 0; g.add(than);
    const bac = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 0.35, 8), vl(MAU_VAT.bac, 0.8)); bac.position.y = 1.85; g.add(bac);
  } else if (kieu === 'nuoc') {
    const giot = new T.Mesh(new T.SphereGeometry(0.9, 32, 24), vl(MAU_VAT.nuoc, 0.15, { transparent: true, opacity: 0.8 })); giot.scale.set(1, 1.15, 1); g.add(giot);
    const chop = new T.Mesh(new T.ConeGeometry(0.6, 1.0, 32), giot.material); chop.position.y = 1.15; g.add(chop);
  }
  g.userData.vat = kieu;
  return g;
}

const css = `
.hat-kinh{position:absolute;z-index:6;left:12px;bottom:12px;width:132px;border-radius:14px;background:var(--hat-o,#fff);border:1px solid #c9d1d7;box-shadow:0 4px 12px #1d16441a;overflow:hidden;cursor:pointer;font:600 12px/16px "IBM Plex Sans",system-ui;color:#14223a}
.hat-kinh canvas{display:block;width:132px;height:92px}
.hat-kinh b{display:block;padding:4px 8px 6px;border-top:1px solid #e3e7ea;font-weight:600;background:#fff}
.hat-kinh small{display:block;font-weight:500;color:#5b6773}
.hat-thuoc{position:absolute;z-index:6;right:14px;bottom:82px;padding:5px 10px 6px;border-radius:12px;background:rgba(255,255,255,.94);border:1px solid #c9d1d7;font:600 12px/16px "IBM Plex Sans",system-ui;color:#14223a;pointer-events:none;text-align:center}
.hat-thuoc i{display:block;height:4px;margin:0 auto 4px;border:2px solid #14223a;border-top:0}
`;
function napCss() { if (typeof document === 'undefined' || document.getElementById('hat-kinh-css')) return; const s = document.createElement('style'); s.id = 'hat-kinh-css'; s.textContent = css; document.head.append(s); }

/* Ô kính soi. veTrong(canvas, kieu): người gọi vẽ vật vào canvas (2D) hoặc để trống cho 3D vẽ bằng ô kéo (scissor). onBam: bấm ô thì về cảnh vật thật */
export function oKinhSoi(host, { onBam, ve3d = false } = {}) {
  napCss();
  const el = document.createElement('div'); el.className = 'hat-kinh'; el.setAttribute('role', 'button'); el.tabIndex = 0;
  const cv = document.createElement('canvas'); cv.width = 264; cv.height = 184;
  const nhan = document.createElement('b');
  el.append(cv, nhan); host.append(el);
  el.addEventListener('click', () => onBam && onBam());
  el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onBam && onBam(); } });
  let cu = '';
  return {
    el, canvas: cv,
    dat(kieu, { dangXemVat = false } = {}) {
      const key = kieu + '|' + dangXemVat; el.hidden = !kieu; if (!kieu || key === cu) return; cu = key;
      nhan.replaceChildren(document.createTextNode('Đang soi: ' + TEN_VAT[kieu]), Object.assign(document.createElement('small'), { textContent: dangXemVat ? 'đang xem vật thật' : 'bấm để xem vật thật' }));
      el.setAttribute('aria-label', 'Kính soi: ' + TEN_VAT[kieu] + '. Bấm để xem vật thật');
      if (!ve3d) { const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); c.fillStyle = '#eef1f3'; c.fillRect(0, 0, cv.width, cv.height); veVatThat2D(c, kieu, cv.width / 2, cv.height / 2, 150, { khiCo: () => { cu = ''; this.dat(kieu, { dangXemVat }); } }); }
    },
  };
}

/* Thước cỡ. pxMoiDonVi: điểm ảnh CSS cho 1 đơn vị cảnh (100 pm). loai: 'that' (theo tỉ lệ bán kính ion) | 'so_do' (không theo tỉ lệ) | 'vat' (cỡ mắt thấy) */
const MOC_PM = [100, 200, 500, 1000, 2000];
export function chonThuoc(pxMoiDonVi, { min = 46, max = 150 } = {}) {
  const px = (pm) => (pm / 100) * pxMoiDonVi;
  const pm = MOC_PM.find((v) => px(v) >= min && px(v) <= max) || MOC_PM.find((v) => px(v) >= min) || MOC_PM[MOC_PM.length - 1];
  return { pm, px: px(pm), chu: so(pm / 1000, pm < 1000 ? 1 : 0) + ' nm' };
}
export function thuocCo(host) {
  napCss();
  const el = document.createElement('div'); el.className = 'hat-thuoc'; const vach = document.createElement('i'); const chu = document.createElement('span');
  el.append(vach, chu); host.append(el);
  let cu = '';
  return {
    el,
    /* loai 'k1' (kính lúp zoom liên tục, 12/12): k1 = { chu: '1 mm' | '1 µm', donVi: số đơn vị cảnh của độ dài đó }, thước dài theo đúng mức phóng */
    dat(pxMoiDonVi, loai, k1 = null) {
      let w = 0, t;
      if (loai === 'k1' && k1) { w = Math.max(8, Math.min(150, k1.donVi * pxMoiDonVi)); t = k1.chu; }
      else if (loai === 'that' || loai === 'k1') { const c = chonThuoc(pxMoiDonVi, host.querySelector('.hat-dem:not([hidden])') ? {min:58,max:120} : {}); w = c.px; t = c.chu; } else if (loai === 'vat') t = 'cỡ mắt thấy'; else t = 'sơ đồ minh hoạ, không theo tỉ lệ';
      const key = Math.round(w) + t; if (key === cu) return; cu = key;
      vach.style.width = w + 'px'; vach.hidden = !w; chu.textContent = t; el.dataset.chu = t;
    },
  };
}
