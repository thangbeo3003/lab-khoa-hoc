// BỘ MÁY VẬT MẪU · MÁY KIỂM BẢN KHAI. kiemKhai(K) trả danh sách lỗi (rỗng = đạt). Thuần số, chạy được bằng node.
// BẢN KHAI K của một bài:
//   nha (URL thư mục hình), vat [tên vật], MANH { vật: { mảnh: { ten, viec, at:[u,v], ben? } } }, MAT_NA { vật: { cao, manh: { mức đỏ: mảnh } } },
//   KHUNG, RA, toaDo(vật, u, v, y), TUYEN { vật: [{ id, diem:[[u,v,y,ký hiệu]], van?, nang? }] }, loaiMo(vật, mảnh), MO_SO { loại: { nham, to, L } },
//   dongHo { CHU_KI, MOC[12], hinhThe(t) }, taoHat(tuyến, tối đa, tổng), mauHat(ký hiệu, S) → [r,g,b];
//   tuỳ bài: cat { vat, u, v, du, dv } (mặt cắt tách hai nửa), vo { vat, tep, ong, co(H), tam } (vỏ ngoài), khung3d(v), khung2d(v), bien(), hep(H), soHat(v),
//   the(v, mảnh, H) (hình đích), trongKhiChay(v, mảnh), nhuom(v, mảnh, S), ve2d { truoc, phu, tren }.
const so = (x) => typeof x === 'number' && Number.isFinite(x);
export function kiemKhai(K) {
  const L = [], loi = (s) => L.push(s);
  for (const k of ['nha', 'vat', 'MANH', 'MAT_NA', 'KHUNG', 'RA', 'toaDo', 'TUYEN', 'loaiMo', 'MO_SO', 'dongHo', 'taoHat', 'mauHat']) if (K[k] == null) loi(`thiếu K.${k}`);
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
  const D = K.dongHo; if (!so(D.CHU_KI) || D.CHU_KI <= 0 || typeof D.hinhThe !== 'function') loi('dongHo: cần CHU_KI > 0 và hinhThe(t)'); else if (!Array.isArray(D.MOC) || D.MOC.length !== 12 || D.MOC.some((t, i) => !so(t) || t < 0 || t >= D.CHU_KI || (i && t <= D.MOC[i - 1]))) loi('dongHo.MOC: cần 12 mốc tăng dần trong một chu kì (ảnh 2D xếp 4 × 3)');
  if (K.cat) { if (!K.vat.includes(K.cat.vat)) loi('cat.vat không có trong K.vat'); else if (!Object.values(K.MANH[K.cat.vat]).some((m) => m.ben === 0)) loi('cat: vật không có mảnh chung (ben = 0) để cắt đôi'); if (['u', 'v', 'du', 'dv'].some((k) => !so(K.cat[k]))) loi('cat: cần u, v, du, dv'); }
  if (K.vo) { if (!K.vat.includes(K.vo.vat)) loi('vo.vat không có trong K.vat'); if (!K.vo.tep) loi('vo: thiếu tên tệp'); }
  return L;
}
