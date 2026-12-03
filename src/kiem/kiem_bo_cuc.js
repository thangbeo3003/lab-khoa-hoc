// TỰ KIỂM BỐ CỤC BÀN THEO LỚP (03/12/2026, DEFINE_SAP_XEP_BAN mục 8.4): console gõ __kiemBoCuc() trên bàn đang hiện (2D hoặc 3D, khung nào cũng được).
// Bộ máy 2D (flat/labset2d.js) và 3D (kit/labset.js) cùng có lab.boCucDo(): hộp trên màn (CSS px) của từng món đang hiện, chip tên, vùng vẽ bàn,
// day / dinh = độ cao chân / đỉnh món (2D: cm so với mép trước bàn; 3D: đơn vị bàn theo chiều đứng), cao = chiều cao cả bàn cùng đơn vị.
// Trả { B1: { dat, so }, …, B6: { dat, so }, dat }. Bàn không khai lop: { dat: null, ly_do }.
const CHAI = new Set(['bottle', 'jar', 'dropper']), BINH = new Set(['flask', 'tube']), GIA = new Set(['ke', 'rack', 'clamp', 'stand']), DO = new Set(['timer']);
const r1 = (v) => Math.round(v * 1000) / 1000;
const hop = (ds) => ({ l: Math.min(...ds.map((q) => q.l)), t: Math.min(...ds.map((q) => q.t)), r: Math.max(...ds.map((q) => q.r)), b: Math.max(...ds.map((q) => q.b)) });
const khe = (a, b) => Math.hypot(Math.max(0, a.l - b.r, b.l - a.r), Math.max(0, a.t - b.b, b.t - a.b)); /* khoảng hở giữa hai hộp (0 = chạm hoặc chồng) */

export function chamBoCuc(D) {
  if (!D) return { dat: null, ly_do: 'bàn đang hiện không khai lop (hoặc đang xem cả phòng)' };
  const mon = D.mon, tren = mon.filter((q) => !q.gan), V = D.vung, H = V.b - V.t, out = {};
  // B1: ≥ 6 món đang hiện thì chân món ở ≥ 2 tầng (lệch > 8 % chiều cao bàn) và có kệ hoặc giá
  { const tol = 0.08 * D.cao, muc = []; tren.slice().sort((a, b) => a.day - b.day).forEach((q) => { if (!muc.length || q.day - muc[muc.length - 1] > tol) muc.push(q.day); });
    const coGia = mon.some((q) => GIA.has(q.kind)); out.B1 = tren.length < 6 ? { dat: true, so: { mon: tren.length, ghi_chu: 'dưới 6 món: không áp' } } : { dat: muc.length >= 2 && coGia, so: { mon: tren.length, tang: muc.length, coKeGia: coGia } }; }
  // B2: chai dự trữ không có chân cùng đường với bình phản ứng (trừ chai đang được cầm đi rót)
  { const binh = tren.filter((q) => BINH.has(q.kind)), chai = tren.filter((q) => CHAI.has(q.kind) && !q.dangCam);
    const lech = chai.flatMap((c) => binh.map((b) => Math.abs(c.day - b.day) / D.cao)), min = lech.length ? Math.min(...lech) : 1;
    out.B2 = { dat: !chai.length || min > 0.05, so: { chai: chai.length, lechNhoNhat: r1(min) } }; }
  // B3: tâm đồ đo cách trạm nó đo ≤ 1,5 bề rộng bình
  { const ds = mon.filter((q) => DO.has(q.kind)), kq = ds.map((d) => {
      const ts = [].concat(d.tram || []), st = mon.filter((q) => BINH.has(q.kind) && ts.includes(q.tram)); if (!st.length) return { id: d.id, dat: true, ghi_chu: 'không khai trạm' };
      const w = st.reduce((a, q) => a + (q.r - q.l), 0) / st.length, c = { l: (d.l + d.r) / 2, r: (d.l + d.r) / 2, t: (d.t + d.b) / 2, b: (d.t + d.b) / 2 }, k = khe(c, hop(st));
      return { id: d.id, dat: k <= 1.5 * w, cach: Math.round(k), rongBinh: Math.round(w) }; });
    out.B3 = { dat: kq.every((q) => q.dat), so: kq }; }
  // B4: không có ≥ 4 chip thẳng một hàng ngang; mỗi chip cách món của nó ≤ 1 chiều cao chip; hai chip cách nhau ≥ 3 px
  { const ch = D.chip, hang = ch.map((a) => ch.filter((b) => Math.abs((a.t + a.b) / 2 - (b.t + b.b) / 2) < (a.b - a.t) / 2).length), maxHang = hang.length ? Math.max(...hang) : 0;
    const xa = ch.map((q) => { const its = mon.filter((m) => q.ids.includes(m.id)); return its.length ? { s: q.s, cach: Math.round(khe(q, hop(its))), cao: Math.round(q.b - q.t) } : { s: q.s, cach: 0, cao: 0 }; }), sai = xa.filter((q) => q.cach > q.cao);
    /* hai chip không chạm nhau: khe ít nhất 3 px (chủ 03/12 "text đang sát nhau nhỉ") */
    const sat = []; ch.forEach((a, i) => ch.slice(i + 1).forEach((b) => { if (a.l < b.r + 3 && b.l < a.r + 3 && a.t < b.b + 3 && b.t < a.b + 3) sat.push([a.s, b.s]); }));
    out.B4 = { dat: maxHang < 4 && !sai.length && !sat.length, so: { chip: ch.length, motHangNhieuNhat: maxHang, xaMon: sai, satNhau: sat } }; }
  // B5: 0 món không dùng ở bước nằm trên mặt bàn (chai trên kệ, phần cố định của trạm, cụm rửa không tính)
  { const thua = mon.filter((q) => !q.gan && q.tang !== 'T3' && q.lop !== 'sau' && !q.dung && !q.coDinh).map((q) => q.id); out.B5 = { dat: !thua.length, so: { thua } }; }
  // B6: phần trống phía trên vùng vẽ ≤ 30 %; cụm đang dùng ≥ 35 % chiều cao
  { const top = Math.min(...mon.map((q) => q.t)), trong = Math.max(0, (top - V.t) / H), dung = mon.filter((q) => q.dung), cum = dung.length ? hop(dung) : { t: 0, b: 0 }, k = (cum.b - cum.t) / H;
    out.B6 = { dat: trong <= 0.3 && k >= 0.35, so: { trongTren: r1(trong), cumDung: r1(k) } }; }
  // B7 (03/12 tối, chủ duyệt "kệ gọn bên trái, trạm ở chỗ trống"): kệ không trùm lên bình, đèn, giá của trạm (bề ngang hộp kệ không chồng hộp các món đó)
  { const keH = mon.find((q) => q.kind === 'ke'), tram = tren.filter((q) => q.lop === 'giua' && q.kind !== 'ke'), the = keH && keH.bx0 != null, trum = keH ? tram.filter((q) => (the ? q.bx0 < keH.bx1 - 0.02 && q.bx1 > keH.bx0 + 0.02 : q.l < keH.r - 1 && q.r > keH.l + 1)).map((q) => q.id) : []; /* 3D: so bề ngang thật trên bàn (bx0, bx1), 2D: hộp trên màn */
    out.B7 = { dat: !trum.length, so: { coKe: !!keH, trum } }; }
  out.dat = ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7'].every((k) => out[k].dat);
  out.ban = D.ban; out.mode = D.mode; out.dangRot = !!D.rot;
  return out;
}

// Gắn vào trang: bài gọi ganKiemBoCuc(lab) sau khi dựng lab (cả 2D và 3D)
export function ganKiemBoCuc(lab) {
  window.__kiemBoCuc = () => chamBoCuc(lab.boCucDo ? lab.boCucDo() : null);
  window.__boCucDo = () => (lab.boCucDo ? lab.boCucDo() : null); /* số đo thô, để soát tay */
}
