// BỘ MÁY VẬT MẪU · MÁY KIỂM BẢN KHAI. kiemKhai(K) trả danh sách lỗi (rỗng = đạt). Thuần số, chạy được bằng node.
// BẢN KHAI K của một bài:
//   nha (URL thư mục hình), vat [tên vật], MANH { vật: { mảnh: { ten, viec, at:[u,v], ben? } } }, MAT_NA { vật: { cao, manh: { mức đỏ: mảnh } } },
//   KHUNG, RA, toaDo(vật, u, v, y), TUYEN { vật: [{ id, diem:[[u,v,y,ký hiệu]], van?, nang? }] }, loaiMo(vật, mảnh), MO_SO { loại: { nham, to, L } },
//   taoHat(tuyến, tối đa, tổng, vật, S), mauHat(ký hiệu, S) → [r,g,b];
//   tuỳ bài: cat { vat, u, v, du, dv } (mặt cắt tách hai nửa), vo { vat, tep, ong, co(H), tam } (vỏ ngoài), khung3d(v), khung2d(v), bien(), hep(H), soHat(v),
//   the(v, mảnh, H) (hình đích), trongKhiChay(v, mảnh), nhuom(v, mảnh, S), nhuom2d (2D cũng tô theo nhuom), ve2d { truoc, phu, tren },
//   dongHo { CHU_KI, MOC[12], hinhThe(t) }: CHỈ bài có nhịp (tim). Bài không nhịp thì bỏ trống: không cần 12 mốc, không cần <vật>_nhip.webp;
//   chiVung(v, S) → [u0, v0, u1, v1] | null (mặc định tắt): khi xem gần một phần của vật gồm nhiều con thì chỉ vẽ và chỉ bấm được trong hộp đó, cả 2D và 3D; hạt không bị cắt;
//   nhipSac (0–1, mặc định tắt): 2D chuyển giữa hai khung nhịp nhanh gọn thay vì mờ chồng; dùng khi mảnh di chuyển xa (tay rụt) để không thấy hai bóng;
//   coVan(v) (vật nào đã nướng vân; false = chất liệu bóng ướt; không khai = mọi vật đều có vân), hinhHat(ký hiệu, S) → { hinh, to } (hình dạng hạt, cỡ có thể đổi theo cảnh đang xem, xem hinh_hat.js), ngSau (độ sâu coi là khuất ở 2D),
//   nap { vat, manh, goc } (mảnh úp mở như bìa sách; 2D cần <vật>_nap.webp 4 × 3), an(v, mảnh, S) (mảnh đang ẩn), phu { vật: [mảnh] } (2D: ảnh phủ <vật>_<mảnh>.webp);
//   chiDan: true (nhãn đứng ngoài vật, có đường chỉ tới điểm neo, nhan_chi.js; không khai = nhãn đặt trên điểm neo như cũ),
//   khit: true | { ben, le, dinh } (khung hình theo phần sân khấu còn trống, vung_trong.js; khung3d, khung2d khi đó phải là hộp ôm sát vật; không khai = canh khung như cũ).
import { HINH } from './hinh_hat.js';
const so = (x) => typeof x === 'number' && Number.isFinite(x);
export function kiemKhai(K) {
  const L = [], loi = (s) => L.push(s);
  for (const k of ['nha', 'vat', 'MANH', 'MAT_NA', 'KHUNG', 'RA', 'toaDo', 'TUYEN', 'loaiMo', 'MO_SO', 'taoHat', 'mauHat']) if (K[k] == null) loi(`thiếu K.${k}`);
  if (L.length) return L;
  if (!Array.isArray(K.vat) || !K.vat.length) loi('K.vat rỗng');
  for (const [loai, s] of Object.entries(K.MO_SO)) { if (!so(s.nham) || !so(s.to) || !so(s.L) || s.L <= 0) loi(`MO_SO.${loai}: cần nham, to, L là số, L > 0`); else if (s.to > 0 && s.to < 0.8) loi(`MO_SO.${loai}: mức tô ${s.to} dưới 0,8, màu chức năng không thắng được nền mô (luật V3)`); }
  for (const v of K.vat) {
    const M = K.MANH[v], N = K.MAT_NA[v]; if (!M) { loi(`${v}: thiếu MANH`); continue; } if (!N || !so(N.cao) || !N.manh) { loi(`${v}: thiếu MAT_NA (cao, manh)`); continue; }
    for (const [id, m] of Object.entries(M)) { if (!m.ten) loi(`${v}.${id}: thiếu tên tiếng Việt`); if (!Array.isArray(m.at) || m.at.length < 2 || m.at.some((x) => !so(x) || x < 0 || x > 1)) loi(`${v}.${id}: điểm neo at phải là [u, v] trong 0–1`); if (![undefined, -1, 0, 1].includes(m.ben)) loi(`${v}.${id}: ben chỉ nhận -1, 0, 1`);
      const loai = K.loaiMo(v, id); if (!(loai in K.MO_SO)) loi(`${v}.${id}: loại mô "${loai}" không có trong MO_SO`); }
    for (const [muc, id] of Object.entries(N.manh)) { if (!(id in M)) loi(`${v}: mặt nạ mức ${muc} trỏ tới mảnh "${id}" không có trong MANH`); if (!(+muc > 0 && +muc < 256)) loi(`${v}: mức mặt nạ ${muc} ngoài 1–255`); }
    const T = K.TUYEN[v]; if (!Array.isArray(T)) { loi(`${v}: thiếu TUYEN (không có dòng chảy thì khai [])`); continue; }
    T.forEach((x, i) => { const ten = `${v}.tuyến ${x.id ?? i}`; if (!x.id) loi(`${ten}: thiếu id`); if (!Array.isArray(x.diem) || x.diem.length < 2) { loi(`${ten}: cần ít nhất 2 điểm`); return; }
      x.diem.forEach((p, j) => { if (p.length < 4 || !so(p[0]) || !so(p[1]) || !so(p[2])) loi(`${ten}: điểm ${j} phải là [u, v, y, ký hiệu]`); else if (p[0] < -0.2 || p[0] > 1.2 || p[1] < -0.2 || p[1] > 1.2) loi(`${ten}: điểm ${j} ra ngoài ảnh`); });
      if (x.van) { if (x.van.length !== 5 || x.van.some((a, j) => !so(a) || a < 0 || a > x.diem.length - 1 || (j && a < x.van[j - 1]))) loi(`${ten}: van phải là 5 chỉ số điểm tăng dần trong 0–${x.diem.length - 1}`); } });
  }
  const D = K.dongHo; if (D == null) { if (K.the) loi('khai the() (hình đích theo nhịp) thì phải khai dongHo'); if (K.vo?.co) loi('vo.co (co dãn theo nhịp) cần dongHo'); }
  else if (!so(D.CHU_KI) || D.CHU_KI <= 0 || typeof D.hinhThe !== 'function') loi('dongHo: cần CHU_KI > 0 và hinhThe(t)'); else if (!Array.isArray(D.MOC) || D.MOC.length !== 12 || D.MOC.some((t, i) => !so(t) || t < 0 || t >= D.CHU_KI || (i && t <= D.MOC[i - 1]))) loi('dongHo.MOC: cần 12 mốc tăng dần trong một chu kì (ảnh 2D xếp 4 × 3)');
  if (K.cat) { if (!K.vat.includes(K.cat.vat)) loi('cat.vat không có trong K.vat'); else if (!Object.values(K.MANH[K.cat.vat]).some((m) => m.ben === 0)) loi('cat: vật không có mảnh chung (ben = 0) để cắt đôi'); if (['u', 'v', 'du', 'dv'].some((k) => !so(K.cat[k]))) loi('cat: cần u, v, du, dv'); }
  if (K.nap) { if (!K.MANH[K.nap.vat]?.[K.nap.manh]) loi('nap: vật hoặc mảnh không có trong MANH'); if (!so(K.nap.goc) || K.nap.goc <= 0 || K.nap.goc >= 180) loi('nap.goc: cần góc trong 0–180'); if (Object.values(K.MAT_NA[K.nap.vat]?.manh || {}).includes(K.nap.manh)) loi('nap: mảnh nắp không được nằm trong mặt nạ (nó che các mảnh khác)'); }
  if (K.hinhHat) for (const v of K.vat) for (const x of K.TUYEN[v] || []) for (const p of x.diem || []) { const h = K.hinhHat(p[3]); if (!h || !HINH.includes(h.hinh)) { loi(`${v}.tuyến ${x.id}: ký hiệu "${p[3]}" chưa có hình dạng hạt`); break; } }
  if (K.chiDan != null && typeof K.chiDan !== 'boolean') loi('chiDan: chỉ nhận true hoặc false');
  if (K.khit) { if (K.khit !== true && Object.entries(K.khit).some(([k, x]) => !['ben', 'le', 'dinh'].includes(k) || !so(x) || x < 0)) loi('khit: true hoặc { ben, le, dinh } là số không âm'); if (!K.khung3d || !K.khung2d) loi('khit cần khung3d và khung2d (hộp ôm sát vật)'); else for (const v of K.vat) { const a = K.khung3d(v, K.bien?.() || {}), b = K.khung2d(v, K.bien?.() || {}); if (!so(a.w) || !so(a.h) || !so(b.w) || !so(b.h)) loi(`${v}: khit cần w, h ở khung3d và khung2d`); } }
  if (K.vo) { if (!K.vat.includes(K.vo.vat)) loi('vo.vat không có trong K.vat'); if (!K.vo.tep) loi('vo: thiếu tên tệp'); }
  return L;
}
