// BỐ CỤC BÀN ỐNG NGHIỆM dùng chung cho bàn 2D (flat/labset2d.js) và bàn 3D (lessons/*/ban_3d.js). Luật: DEFINE_SAP_XEP_BAN.md mục 7 (chủ duyệt 27/11: "Duyệt 6A").
// Giáo án KHAI VAI TRÒ, không gõ toạ độ: bench.bo_cuc = { <chỉ số bước>: cách xếp, macdinh: cách xếp }, mỗi cách xếp gồm
//   S: [id lọ mẫu] (khay ngoài cùng bên trái) · R: [id lọ thuốc thử] (khay sát đế) · T: [[id ống, chữ ở bảng tên], …] (đế ống ở giữa, trái → phải).
// Món không có trong cách xếp (cốc thải, bình tia, chậu, kệ…) giữ chỗ cố định của cụm. Không phụ thuộc Three.js, không phụ thuộc canvas.

// Con số chuẩn theo ảnh mẫu chủ duyệt 27/11 (đơn vị bàn 3D, 1 ≈ 10 cm)
export const SO = { lo: .57, ong: .86, de_x: -.05, khay_y: .03, khay_sau: .78, khay_cach: .14, de_cach: .3 };
export const khayRong = (n) => (n - 1) * SO.lo + .72;
export const deRong = (n) => (n - 1) * SO.ong + .64;

// Cách xếp của bước đang làm: khoá là chỉ số bước (0 = bước 1); bước không khai dùng 'macdinh'
export function cachXep(boCuc, step) { return boCuc && boCuc[step] ? String(step) : 'macdinh'; }

// Một cách xếp → toạ độ 3D từng món + khay + đế. pos[id] = [x, y, z]
export function xepBan3d(cfg) {
  const pos = {}, nT = cfg.T.length, sw = deRong(nT) + .36;
  cfg.T.forEach(([id], i) => { pos[id] = [SO.de_x + (i - (nT - 1) / 2) * SO.ong, .1, 0]; });
  let x = SO.de_x - sw / 2 - SO.de_cach; const trays = [];
  for (const ids of [cfg.R, cfg.S]) {
    if (!ids.length) continue;
    const w = khayRong(ids.length), c = x - w / 2;
    ids.forEach((id, i) => { pos[id] = [c + (i - (ids.length - 1) / 2) * SO.lo, SO.khay_y, 0]; });
    trays.push({ x: c, n: ids.length }); x -= w + SO.khay_cach;
  }
  return { pos, trays, stand: { n: nT, labels: cfg.T.map((t) => t[1]) } };
}

// Thứ tự trái → phải cho bàn 2D (bàn 2D tự tính bề ngang từ ảnh thật): các nhóm khay, rồi đế
export function xepBan2d(cfg) {
  return { khay: [cfg.S, cfg.R].filter((ids) => ids.length), ong: cfg.T.map(([id]) => id), bang: cfg.T.map(([id, chu]) => ({ id, chu })) };
}

// ---------- BỐ CỤC THEO LỚP SÂU VÀ TẦNG CAO (03/12/2026, DEFINE_SAP_XEP_BAN mục 8; chủ duyệt "Làm cả ba") ----------
// Giáo án chỉ khai cho mỗi món: lop: 'sau' | 'giua' | 'truoc' và tram (tên trạm; 'mau' | 'thu' = nhóm chai trên kệ; 'rua' = cụm rửa; mảng tên trạm = đồ đo chung
// của các trạm đó). Tầng KHÔNG khai: suy từ loại món đứng cùng chỗ (chai trên kệ T3, món kẹp trên giá kẹp T2, món đứng trên đế/bếp/khay/giấy X T1, còn lại T0).
// Bộ máy 2D (flat/labset2d.js) và 3D (kit/labset.js) gọi CÙNG hàm xepLop với bề ngang thật của món theo đơn vị của mình, nên thứ tự, lớp, tầng, trạm như nhau.
// Bàn không khai lop thì không gọi gì ở đây: Halogen, Lab 2, sa bàn giữ cách cũ.
export const LOP = { sau: 0, giua: 1, truoc: 2 };
// Mặt kệ hoá chất cao KE_CAO cm so với mặt bàn, dùng chung 2D và 3D. Ảnh LAB-018 đo theo kệ thật 38 cm (meta ppc), nhưng bàn VẼ mặt kệ thấp hơn theo tỉ lệ của
// sơ đồ chủ duyệt 03/12 (mặt kệ cỡ 1,5–2 lần bình nón): kệ 38 cm làm cả bàn cao gấp đôi, bình phản ứng còn 40 px ở khung 850 (soát 03/12).
export const KE_CAO = 26;
export const coLop = (d) => !!(d && d.items && d.items.some((it) => it.lop));
const CHAI = new Set(['bottle', 'jar', 'dropper']), BINH = new Set(['flask', 'tube', 'bowl', 'foamcup', 'cell', 'sepfunnel', 'trough', 'ioncolumn']); /* cell, ioncolumn (đợt 06); sepfunnel, trough (đợt 07); BINH: bình có mực chất lỏng, tâm trạm tính theo nó */
/* bình phản ứng / món chứa có mực chất lỏng hoặc khí phản ứng lớp giữa (spec của giáo án): kind trong BINH, cốc thuỷ tinh opts.vessel ngoài cụm rửa (E24), bình cất có nhánh sideflask khai opts.vessel (BM_03 mục 8), hoặc bình thu khí gasjar đặt ở lớp giữa (BM_06 M12e: tránh đồ đo đứng chắn trước bình/muôi đốt) */
export const laBinh = (it) => !!it && (BINH.has(it.kind) || (it.kind === 'beaker' && !!(it.opts && it.opts.vessel) && it.tram !== 'rua') || (it.kind === 'sideflask' && !!(it.opts && it.opts.vessel)) || (it.kind === 'gasjar' && it.lop === 'giua'));
/* món chính tạo hiện tượng của trạm lớp giữa (BM_03 mục 2, BM_04 mục 2, BM_05): bình phản ứng (laBinh), đèn khí khuôn ngọn lửa, quả chanh (fruit G5), ống phóng điện Thomson (cathode_tube) hoặc màn huỳnh quang ZnS (fluor_screen) */
export const laMonChinh = (it) => laBinh(it) || (!!it && (it.kind === 'burner' || it.kind === 'fruit' || it.kind === 'cathode_tube' || it.kind === 'fluor_screen') && it.lop === 'giua');
const DE = new Set(['xpaper', 'rack', 'hotplate', 'tray', 'balance']); /* đế thấp T1 */
const GIA = new Set(['clamp', 'stand']); /* giá kẹp T2 */
export const laKe = (it) => it.kind === 'ke';
// KỆ DÀI TỰ NHIÊN (04/12, chủ: "k cần gom n về 1 góc nữa-hãy để thật tự nhiên"): mặc định (hình B) và bản minh hoạ; &ke=gon hoặc &phong-cach=cu xem lại kệ gọn.
// Kệ chạy dọc mép sau bàn sau toàn bộ dải trạm và dụng cụ (như kệ thuốc thử của bàn thí nghiệm thật, Lab-SML), chai đứng ở đầu trái kệ; trạm ở trước kệ che một phần kệ.
const QS = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
// HÌNH CHUẨN B (chủ 04/12 "Chọn B đồ thật", "ổn quá"; LOGIC_FINAL_BAN_THI_NGHIEM mục 4b): MẶC ĐỊNH khi link không có phong-cach; &phong-cach=cu xem hình cũ, &phong-cach=moi bản minh hoạ.
const PC = QS ? QS.get('phong-cach') : null;
export const PHONG_THUC = !!QS && (PC === 'thuc' || PC == null);
export const KE_DAI = !!QS && (PHONG_THUC || PC === 'moi') && QS.get('ke') !== 'gon';
const laRua = (it) => it.tram === 'rua';
const laTram = (t) => typeof t === 'string' && t !== 'mau' && t !== 'thu' && t !== 'rua';

// Món có đứng trên kệ không (chai dự trữ ở lớp sau, bàn có kệ)
export const trenKe = (d, it) => it.lop === 'sau' && CHAI.has(it.kind) && d.items.some(laKe);

// Món dùng ở bước (luật 8.3.5 và B5, chip chỉ hiện cho món này): món có tên trong một việc chưa bị tắt, bình phản ứng, đồ đo của trạm.
// rua = true: thêm cụm rửa (lúc thí nghiệm đã xong hoặc đang rửa).
export function monDung(d, off = new Set(), rua = false) {
  const s = new Set(), add = (id) => { if (typeof id === 'string') s.add(id); };
  (d.steps || []).forEach((st) => {
    if (off.has(st.id)) return;
    [st.item, st.tool, st.vessel, st.thermo, st.into, st.from].forEach(add);
    [st.items, Array.isArray(st.into) ? st.into : null, st.dishes, st.rigs, st.ring].forEach((a) => (a || []).forEach(add));
    (st.wires || []).forEach((wid) => { add(wid); const wsp = d.items.find((q) => q.id === wid), wo = wsp && wsp.opts; if (wo) { add(wo.tu); add(wo.den); } }); /* BM_01: connect khai wires thì dây và hai đầu cố định được tính đang dùng */
    (st.options || []).forEach((o) => add(o.item));
    if (Array.isArray(st.pieces)) st.pieces.forEach(([a, b]) => { add(a); add(b); });
  });
  d.items.forEach((it) => { if ((laMonChinh(it) || ['timer', 'gasrig'].includes(it.kind)) && it.lop !== 'sau') s.add(it.id); });
  if (rua && d.rinse) [d.rinse.sink, d.rinse.wash, d.rinse.waste].forEach(add);
  return s;
}
// Món là phần cố định của trạm hoặc của bàn (không tính là "món thừa" ở B5): gồm cả cầu muối nối hai cốc và bếp điện đỡ bình cùng cột (cách thuỷ / bộ đun, BM_04 mục 5 + 11)
export const coDinh = (it0, d = null) => {
  const it = (it0 && it0.spec) || it0; if (!it) return false;
  if (['xpaper', 'rack', 'clamp', 'stand', 'ke', 'sink', 'thermo', 'gasrig', 'lamp', 'wash', 'saltbridge'].includes(it.kind)) return true;
  if (it.kind === 'hotplate' && d && Array.isArray(d.items)) return d.items.some((q) => q !== it && q.lop === it.lop && laBinh(q) && q.at && it.at && Math.abs(q.at[0] - it.at[0]) < 0.05);
  return false;
};

// d: bàn của giáo án. rong(spec) → bề ngang món (cm ở 2D, đơn vị bàn ở 3D). o: khe (giữa các món), kheChai (giữa hai chai trên kệ), leKe (lề hai đầu kệ).
// Trả { x: {id: tâm}, lop: {id}, tang: {id}, cot: {id: khoá cột}, ke: { id, x0, x1, nhom: [{ ten, ids, x0, x1 }] } | null }.
// Luật (8.3): giữa = các trạm cạnh nhau, cùng tầng (khe giữa hai trạm, khe gấp đôi giữa trạm và nhóm khác), canh giữa bàn ở x = 0;
// sau = kệ GỌN bên trái dải trạm (03/12 tối), chai xếp mẫu (nhịp trái) → thuốc thử (nhịp phải); trước = đồ đo dưới trạm nó đo (đồ đo chung ở giữa các trạm), dụng cụ không trạm
// xếp theo at[0] (âm thì sang trái, dương thì sang phải); cụm rửa (tram 'rua') dồn mép phải, bồn ở lớp sau, bình tia ngay trước bồn.
export function xepLop(d, rong, o = {}) {
  const K = { khe: 2, kheChai: 1, leKe: 2, longKe: 0, cot: 0, an: null, ...o }; /* cot: bề ngang trụ giữa kệ (0 = kệ không trụ giữa). longKe: chỗ trống thêm mỗi bên giữa trụ kệ và trạm ngoài cùng (2D: chỗ cho chip tên trạm) */
  /* K.an(spec) (04/12, chủ "DUYỆT LÀM LUÔN"): món đang cất theo bước (show(B) trả false, như bếp điện bàn 1) KHÔNG chiếm chỗ; bộ máy 2D, 3D xếp lại khi món hiện hay ẩn.
     Trước đây món ẩn vẫn giữ chỗ: bàn có khoảng trống, cảnh rộng ra, đồ vật thu nhỏ (B6 bàn 1 khung 1440) */
  const all = d.items.filter((it) => it.lop && !(K.an && K.an(it)) && it.kind !== 'hood'), tuSp = d.items.find((it) => it.kind === 'hood' && it.lop && !(K.an && K.an(it))), ke = all.find(laKe) || null, chai = all.filter((it) => ke && trenKe(d, it));
  const x = {}, lop = {}, tang = {}, cot = {};
  all.forEach((it) => { lop[it.id] = it.lop; });
  // khối: món cùng trạm (khác cụm rửa) gộp một khối; trong khối, món cùng at[0] đứng chồng một cột
  const khoi = (lp) => {
    const B = [];
    all.filter((it) => it.lop === lp && it !== ke && !chai.includes(it) && !laRua(it) && !(lp === 'giua' && it.kind === 'saltbridge' && it.opts && it.opts.tu && it.opts.den)).forEach((it) => {
      const key = laTram(it.tram) ? 't:' + it.tram : 'm:' + it.id;
      let b = B.find((q) => q.key === key); if (!b) B.push((b = { key, tram: laTram(it.tram) ? it.tram : null, cols: [], at: Infinity }));
      /* ỐNG TRONG GIÁ (04/12, đợt 01 CHEM10-25): ống cùng trạm, đứng trong tầm giá (lệch tâm giá dưới 0,75 = nửa giá 5 lỗ cách 0,32) cắm vào lỗ giá,
         nên chung cột với giá; trước đây ống lệch lỗ giữa bị tách thành cột riêng đứng ngoài giá, dải trạm phình ra (B6). 2D, 3D tự dời ống theo lỗ */
      const gia = it.kind === 'tube' && all.find((q) => q.kind === 'rack' && q.tram === it.tram && laTram(it.tram) && Math.abs(q.at[0] - it.at[0]) < 0.75), atCot = gia ? gia.at[0] : it.at[0];
      let c = b.cols.find((q) => Math.abs(q.at - atCot) < 0.05); if (!c) b.cols.push((c = { at: atCot, ids: [], w: 0 }));
      c.ids.push(it.id); c.w = Math.max(c.w, rong(it)); b.at = Math.min(b.at, it.at[0]);
    });
    B.forEach((b) => { b.cols.sort((p, q) => p.at - q.at); b.w = b.cols.reduce((a, c) => a + c.w, 0) + (b.cols.length - 1) * K.khe * 0.5; });
    return B.sort((p, q) => p.at - q.at);
  };
  const datKhoi = (b, x0) => { let cur = x0; b.cols.forEach((c) => { c.ids.forEach((id) => { x[id] = cur + c.w / 2; cot[id] = b.key + '@' + c.at; }); cur += c.w + K.khe * 0.5; }); b.x0 = x0; b.x1 = x0 + b.w; };
  const xep = (list, x0) => { let cur = x0, prev = null; list.forEach((b) => { if (prev) cur += prev.tram && b.tram ? K.khe : 2 * K.khe; datKhoi(b, cur); cur = b.x1; prev = b; }); };
  const span = (list) => (list.length ? [Math.min(...list.map((b) => b.x0)), Math.max(...list.map((b) => b.x1))] : null);
  // 1. lớp giữa: các trạm, canh giữa bàn (cầu muối nối hai cốc được bộ máy úp trực tiếp giữa hai cốc tu, den nên không tách khối riêng làm dãn xa hai cốc, BM_04 mục 5)
  const G = khoi('giua'); xep(G, 0); const sg = span(G); if (sg) { const dx = -(sg[0] + sg[1]) / 2; G.forEach((b) => { b.x0 += dx; b.x1 += dx; b.cols.forEach((c) => c.ids.forEach((id) => { x[id] += dx; })); }); sg[0] += dx; sg[1] += dx; /* 04/12: sg phải dời theo; trước đây sg giữ số trước khi canh giữa nên cụm rửa (bước 4) bị đẩy lệch phải thêm nửa bề ngang dải trạm (bàn 1 có bếp: 24 cm trống trước chậu) */ }
  all.filter((it) => it.lop === 'giua' && it.kind === 'saltbridge' && it.opts && it.opts.tu && it.opts.den).forEach((it) => { const xa = x[it.opts.tu], xb = x[it.opts.den]; x[it.id] = xa != null && xb != null ? (xa + xb) / 2 : 0; cot[it.id] = 'cau:' + it.id; tang[it.id] = 'T1'; });
  /* tâm trạm = tâm BÌNH PHẢN ỨNG của trạm (bình, ống), không phải tâm cả khối: khối có chỗ nghỉ của món chỉ dùng ở bước khác (bếp điện bàn 1) thì tâm khối lệch,
     đồ đo chung đứng ngay dưới một bình thay vì giữa hai bình (lỗi 1d, 03/12). Khối không có bình thì lấy tâm khối như cũ. LOGIC_FINAL_BAN_THI_NGHIEM mục 4.5 */
  const duOf = (it) => (it && o.du07 && o.du07(it)) || 0; /* BM_03: phần chừa bên phải bình gốc cho chuỗi lắp đợt 07 (bình gốc sẽ lùi trái du/2 khi datHo07) */
  const tamBinh = (b) => { const ids = b.cols.flatMap((c) => c.ids).filter((id) => laBinh(all.find((q) => q.id === id))); return ids.length ? ids.reduce((a, id) => a + x[id] - duOf(all.find((q) => q.id === id)) / 2, 0) / ids.length : (b.x0 + b.x1) / 2; };
  const tram = {}; G.forEach((b) => { if (b.tram) tram[b.tram] = tamBinh(b); });
  const st = G.filter((b) => b.tram), dai = st.length ? [Math.min(...st.map((b) => b.x0)), Math.max(...st.map((b) => b.x1))] : sg ? [...sg] : [0, 0];
  /* o.tran(it) → [trái, phải]: phần món vươn ra ngoài tâm cột của nó (xi-lanh đo khí nằm ngang cạnh bình): dải trạm tính cả phần này, kệ và cụm rửa không bị xi-lanh đè */
  if (o.tran) st.forEach((b) => b.cols.forEach((cc) => cc.ids.forEach((id) => { const it = all.find((q) => q.id === id), e = it && o.tran(it); if (e) { dai[0] = Math.min(dai[0], x[id] - e[0]); dai[1] = Math.max(dai[1], x[id] + e[1]); } })));
  /* E32 (05/12, đề 11-03, T9 + KT11): TỦ HÚT trong bàn theo lớp là phông trùm DẢI TRẠM (bình phản ứng + đồ đo của trạm làm trong tủ), không phải một món của lớp sau.
     Tủ rộng bằng dải trạm + 1 khe mỗi bên; kệ chai, dụng cụ không trạm, cụm rửa xếp ra ngoài hai bên tủ (dai = bề ngang tủ) */
  let tuOut = null;
  if (tuSp) { const c = (dai[0] + dai[1]) / 2, W = dai[1] - dai[0] + 2 * K.khe; x[tuSp.id] = c; lop[tuSp.id] = tuSp.lop; tang[tuSp.id] = 'T0'; cot[tuSp.id] = 'tu'; tuOut = { id: tuSp.id, x0: c - W / 2, x1: c + W / 2, w: W }; dai[0] = tuOut.x0; dai[1] = tuOut.x1; }
  // 2. lớp sau: kệ ngay sau dải trạm, chai theo nhóm; món khác của lớp sau đứng sau kệ
  let keOut = null; const S = khoi('sau');
  if (ke) {
    const nhomTen = (it) => (it.tram === 'mau' ? 0 : it.tram === 'thu' ? 2 : 1), ds = chai.slice().sort((a, b) => nhomTen(a) - nhomTen(b) || a.at[0] - b.at[0]);
    const pitch = ds.length ? Math.max(...ds.map(rong)) + K.kheChai : 0, nhom = [];
    let cur = K.leKe, prev = null;
    ds.forEach((it) => { const g = it.tram || ''; if (prev != null && g !== prev) cur += K.kheChai * 2; let n = nhom.find((q) => q.ten === g); if (!n) nhom.push((n = { ten: g, ids: [], x0: cur })); x[it.id] = cur + pitch / 2; n.ids.push(it.id); cur += pitch; n.x1 = cur; prev = g; tang[it.id] = 'T3'; cot[it.id] = 'ke'; });
    // KỆ GỌN BÊN TRÁI (chủ 03/12 tối duyệt "Đề xuất: kệ gọn bên trái, trạm ở chỗ trống"; thay bản kệ dài trùm lên dải trạm): kệ chỉ rộng vừa các nhóm chai,
    // đứng sát bên trái dải trạm (cách 2 khe), các trạm ở chỗ trống giữa bàn. Kệ không trùm trạm nên không phải cao hơn đỉnh trạm: mặt kệ cao chuẩn KE_CAO.
    // Kệ có TRỤ GIỮA (K.cot): nhịp trái = nhóm mẫu (và nhóm khác), nhịp phải = nhóm thuốc thử; nhịp trống vẫn chừa tối thiểu một chai rưỡi.
    const trai = nhom.filter((n) => n.ten !== 'thu'), phai = nhom.filter((n) => n.ten === 'thu'), rongNhom = (ns) => (ns.length ? ns[ns.length - 1].x1 - ns[0].x0 : 0), giuaNhom = (ns) => (ns[0].x0 + ns[ns.length - 1].x1) / 2;
    const can = (ns) => Math.max(rongNhom(ns), pitch * 1.5) + 2 * K.kheChai; /* bề ngang nhịp cần cho nhóm chai */
    let x0, w, tru = null; const dd = [], x1k = dai[0] - (KE_DAI && !tuOut ? 1 : tuOut ? 1.65 : 2) * K.khe; /* kệ dài không tủ hút: cách trạm đầu 1 khe; có tủ hút (kệ đứng ngoài vách trái tủ, BM_06 M12d): cách 1,65 khe để vách tủ 3D không che kệ; kệ gọn: 2 khe */
    /* KỆ DÀI MỘT NHÓM CHAI (04/12, đợt 01: 10-25, 12-21, 12-05 chỉ có nhóm thuốc thử): kệ dài không vẽ trụ giữa, nên không chừa trụ và nhịp trống 1,5 chai
       cho nhóm không có; trước đây đoạn chai dư ~36 cm, cảnh rộng ra, B6 2D 1440 chỉ 0,338–0,348. Kệ có đủ hai nhóm (bài mốc 10-04) giữ như cũ */
    if (K.cot && !(KE_DAI && (!trai.length || !phai.length))) {
      const nL = can(trai), nR = can(phai); w = 2 * K.leKe + nL + K.cot + nR; x0 = x1k - w; tru = x0 + K.leKe + nL + K.cot / 2;
      const cL = x0 + K.leKe + nL / 2, cR = tru + K.cot / 2 + nR / 2;
      nhom.forEach((n) => dd.push(n.ten === 'thu' ? cR - giuaNhom(phai) : cL - giuaNhom(trai)));
    } else {
      w = cur + K.leKe; x0 = x1k - w; nhom.forEach(() => dd.push(x0));
    }
    nhom.forEach((n, i) => { n.ids.forEach((id) => { x[id] += dd[i]; }); n.x0 += dd[i]; n.x1 += dd[i]; }); /* độ dời tính hết trước khi dời: giuaNhom đọc cả nhịp */
    const c = x0 + w / 2; x[ke.id] = c; cot[ke.id] = 'ke'; keOut = { id: ke.id, x0, x1: x0 + w, w, nhom, tru: tru == null ? null : tru - c }; /* tru: tâm trụ giữa so với tâm kệ */
    if (KE_DAI) keOut.dai = true;
    xep(S, dai[1] + 2 * K.khe); /* món khác của lớp sau: sau dải trạm, bên phải */
  } else { xep(S, 0); const ss = span(S); if (ss) { const dx = (dai[0] + dai[1]) / 2 - (ss[0] + ss[1]) / 2; S.forEach((b) => { b.x0 += dx; b.x1 += dx; b.cols.forEach((cc) => cc.ids.forEach((id) => { x[id] += dx; })); }); } }
  S.forEach((b) => { if (b.tram) tram[b.tram] = (b.x0 + b.x1) / 2; });
  // 3. lớp trước: đồ đo theo trạm, rồi dụng cụ không trạm
  const T = all.filter((it) => it.lop === 'truoc' && !laRua(it)), neo = new Map(), tu = [];
  T.forEach((it) => {
    const ts = Array.isArray(it.tram) ? it.tram.filter((t) => tram[t] != null) : laTram(it.tram) && tram[it.tram] != null ? [it.tram] : [];
    if (!ts.length) { tu.push(it); return; }
    const ax = ts.reduce((a, t) => a + tram[t], 0) / ts.length, key = ax.toFixed(3); if (!neo.has(key)) neo.set(key, { ax, its: [] }); neo.get(key).its.push(it);
  });
  const doan = []; /* đoạn đã chiếm ở lớp trước [x0, x1] */
  /* E38 (06/12, chủ xem 11-27 3D: "che mẹ n hết rồi kết quả ống ấy… logic mấy cái này rõ ràng rồi mà"): ĐỒ ĐO KHÔNG ĐỨNG TRƯỚC BÌNH PHẢN ỨNG.
     Trước đây đồ đo đứng ngay giữa phía trước trạm (tâm các bình), che đáy ống, chỗ đọc kết quả; luật "đứng trước một bình thì che bình" mới áp cho dụng cụ không trạm.
     Nay: bề ngang thật của từng bình phản ứng lớp giữa (ống trong giá tính đúng lỗ giá) là vùng cấm; nhóm đồ đo chọn chỗ GẦN TÂM TRẠM NHẤT ngoài vùng cấm
     (khe giữa hai bình, trước phần giá trống, hoặc sát cạnh dải bình), không chồng đồ lớp trước khác. Không còn chỗ nào thì như cũ. Một bộ xếp cho 2D và 3D. &e38=0 xem cũ */
  const kGia = (g) => rong(g) / 1.8; /* độ lệch lỗ giá khai theo đơn vị 3D (lỗ cách 0,32, giá 5 lỗ ≈ 1,8): quy ra đơn vị của bộ xếp này */
  const camX = all.filter((it) => it.lop === 'giua' && laMonChinh(it) && x[it.id] != null).map((it) => {
    const g = it.kind === 'tube' && all.find((q) => q.kind === 'rack' && q.tram === it.tram && laTram(it.tram) && Math.abs(q.at[0] - it.at[0]) < 0.75), c = g ? x[g.id] + (it.at[0] - g.at[0]) * kGia(g) : x[it.id], le = g ? K.khe * 0.55 : K.khe * 0.85;
    let a = c - rong(it) / 2 - le, b = c + rong(it) / 2 + le;
    if (g) { const gL = x[g.id] - rong(g) / 2 + K.khe * 0.28, gR = x[g.id] + rong(g) / 2 - K.khe * 0.28; a = Math.max(a, Math.min(c - rong(it) / 2 - K.khe * 0.1, gL)); b = Math.min(b, Math.max(c + rong(it) / 2 + K.khe * 0.1, gR)); }
    return [a, b]; /* BM_03 (mục 8, 11) + BM_07 (v2, v3): vùng cấm gồm mọi món chính tạo hiện tượng của trạm lớp giữa (bình phản ứng, ống trên giá, đèn khí burner…) và chuỗi lắp; ống lỗ trong giá chừa khe phối cảnh 0,55 khe (kẹp trong biên giá để lỗ ngoài cùng không đẩy đồ đo vượt B3) tránh đồ đo che ống lúc cận cảnh Trình chiếu 3D */
  });
  const camDoc = all.filter((it) => it.lop === 'giua' && ['power', 'meter', 'hv_supply'].includes(it.kind) && x[it.id] != null).map((it) => [x[it.id] - rong(it) / 2 - K.khe * 0.4, x[it.id] + rong(it) / 2 + K.khe * 0.4]); /* BM_07 (v3): vùng tránh mềm của đồ đọc số lớp giữa (nguồn DC, vôn kế, cao thế) để đồ đo của trạm ưu tiên sang phía đối diện sát bình phản ứng, vừa không chắn mặt nguồn/núm vặn vừa tránh góc cận cảnh hướng về đồ phụ bên phải chiếu đồ đo đè lên bình (B10/D12) */
  const E38 = !(typeof location !== 'undefined' && /[?&]e38=0/.test(location.search));
  [...neo.values()].sort((a, b) => a.ax - b.ax).forEach(({ ax, its }) => {
    its.sort((a, b) => a.at[0] - b.at[0]); const w = its.reduce((a, it) => a + rong(it), 0) + (its.length - 1) * K.khe;
    let cur = Math.max(ax - w / 2, doan.length ? doan[doan.length - 1][1] + K.khe : -Infinity);
    if (E38 && camX.length) {
      const trong = (a) => !camX.some((q) => a < q[1] && a + w > q[0]) && !doan.some((q) => a < q[1] + K.khe && a + w > q[0] - K.khe);
      const ung0 = [ax - w / 2, ...camX.flatMap((q) => [q[1], q[0] - w])].filter(trong), trongTu = (a) => !tuOut || (a >= tuOut.x0 + K.khe * 0.5 && a + w <= tuOut.x1 - K.khe * 0.5);
      const sangPhai = keOut ? true : (its[0].at[0] ?? 0) >= 0; /* BM_03 (mục 11): hai bên dải bình cách tâm ngang nhau thì ưu tiên phía đối diện kệ/cốc ngâm bên trái (hoặc theo phía giáo án khai) để góc nhìn 3D lệch trái không chiếu đồ đo đè lên ống đầu trái */
      const ungTu = ung0.filter((a) => !tuOut || a >= tuOut.x0), dMin = ungTu.length ? Math.min(...ungTu.map((a) => Math.abs(a + w / 2 - ax))) : Infinity;
      const ungDoc = camDoc.length ? ungTu.filter((a) => !camDoc.some((q) => a < q[1] && a + w > q[0]) && Math.abs(a + w / 2 - ax) <= dMin + K.khe * 0.5) : [];
      const ungGoc = ungDoc.length ? ungDoc : ungTu;
      const ungTrong = ungGoc.filter((a) => trongTu(a) && Math.abs(a + w / 2 - ax) <= dMin + K.khe * 0.5);
      const ung = (ungTrong.length ? ungTrong : ungGoc).sort((a, b) => {
        const da = Math.abs(a + w / 2 - ax), db = Math.abs(b + w / 2 - ax);
        if (Math.abs(da - db) <= K.khe * 0.25) return ((b + w / 2 >= ax) === sangPhai ? 1 : 0) - ((a + w / 2 >= ax) === sangPhai ? 1 : 0); /* hai bên gần tâm trạm ngang nhau thì ưu tiên phía đối diện kệ */
        return da - db;
      }); /* có tủ hút: ưu tiên chỗ sẵn trong tủ nếu gần tâm trạm ngang ngửa; khi món chính khác (vd. đèn khí) đẩy chỗ trái quá xa bình thì chọn chỗ sát phải và để tủ nới sang phải (dòng dưới) giữ B3 + tránh chồng phối cảnh B10 */
      if (ung.length) cur = ung[0];
    }
    its.forEach((it) => { x[it.id] = cur + rong(it) / 2; cot[it.id] = 'truoc:' + it.id; doan.push([cur, cur + rong(it)]); cur += rong(it) + K.khe; });
    if (E38 && tuOut && cur - K.khe + K.khe * 0.5 > tuOut.x1) { tuOut.x1 = cur + K.khe * 0.5; tuOut.w = tuOut.x1 - tuOut.x0; x[tuOut.id] = (tuOut.x0 + tuOut.x1) / 2; dai[1] = tuOut.x1; } /* đồ đo của trạm trong tủ đứng cạnh dải bình: tủ nới sang phải trùm cả nó */
  });
  const lo = () => (doan.length ? Math.min(...doan.map((q) => q[0])) : dai[0]), hi = () => (doan.length ? Math.max(...doan.map((q) => q[1])) : dai[1]);
  /* BM_06 (M10a): các món lớp trước chưa lắp thuộc chuỗi assemble (G4) mà bình gốc đã cộng phần chừa du07 bên phải:
     xếp chờ ngay vào dải lớp trước phía trước phần trống du07 bên phải bình gốc (bên trong tủ hút / bàn lắp), không đẩy tràn ra ngoài hai cánh dai làm bàn phình gấp đôi */
  const lapBy = {}; (d.steps || []).forEach((s) => { if (s.verb === 'assemble' && s.item && s.to) lapBy[s.item] = s.to; });
  const gocLap = (id) => { let cur = id, n = 0; while (lapBy[cur] && n++ < 10) cur = lapBy[cur]; return cur !== id ? cur : null; };
  const tuCon = [];
  const nhomLap = new Map();
  tu.forEach((it) => {
    const gId = gocLap(it.id), gSp = gId && all.find((q) => q.id === gId), duG = gSp ? duOf(gSp) : 0;
    if (gSp && duG > 0 && x[gId] != null) { if (!nhomLap.has(gId)) nhomLap.set(gId, { gSp, duG, its: [] }); nhomLap.get(gId).its.push(it); }
    else tuCon.push(it);
  });
  const camLapX = all.filter((it) => it.lop === 'giua' && laBinh(it) && x[it.id] != null).map((it) => {
    const duI = duOf(it), g = it.kind === 'tube' && all.find((q) => q.kind === 'rack' && q.tram === it.tram && laTram(it.tram) && Math.abs(q.at[0] - it.at[0]) < 0.75);
    const c = g ? x[g.id] + (it.at[0] - g.at[0]) * kGia(g) : x[it.id] - duI / 2, wI = Math.max(0, rong(it) - duI), le = g ? K.khe * 0.1 : K.khe * 0.65;
    return [c - wI / 2 - le, c + wI / 2 + le];
  });
  nhomLap.forEach(({ gSp, duG, its }) => {
    its.sort((a, b) => a.at[0] - b.at[0]);
    const gRightSauLui = x[gSp.id] + rong(gSp) / 2 - duG; /* mép phải thật của bình gốc sau khi datHo07 lùi bình gốc sang trái duG/2 */
    let cur = gRightSauLui + K.khe * 1.15;
    const maxR = tuOut ? tuOut.x1 + K.khe * 2.65 : Infinity;
    its.forEach((it) => {
      const w = rong(it);
      while (camLapX.some((q) => cur < q[1] && cur + w > q[0]) || doan.some((q) => cur < q[1] + K.khe * 0.65 && cur + w > q[0] - K.khe * 0.65)) cur += K.khe * 0.45;
      if (cur + w <= maxR) {
        x[it.id] = cur + w / 2; cot[it.id] = 'truoc:' + it.id; doan.push([cur, cur + w]);
        if (tuOut && cur + w + K.khe * 0.55 > tuOut.x1) { tuOut.x1 = cur + w + K.khe * 0.55; tuOut.w = tuOut.x1 - tuOut.x0; x[tuOut.id] = (tuOut.x0 + tuOut.x1) / 2; dai[1] = tuOut.x1; }
        cur += w + K.khe * 0.65;
      } else tuCon.push(it);
    });
  });
  /* dụng cụ không trạm đứng NGOÀI dải trạm (đứng trước một bình thì che bình) */
  const datTrai = (it) => { const x1 = Math.min(lo(), dai[0]) - K.khe; x[it.id] = x1 - rong(it) / 2; cot[it.id] = 'truoc:' + it.id; doan.push([x1 - rong(it), x1]); };
  const datPhai = (it) => { const x0 = Math.max(hi(), dai[1]) + K.khe; x[it.id] = x0 + rong(it) / 2; cot[it.id] = 'truoc:' + it.id; doan.push([x0, x0 + rong(it)]); };
  if (keOut) {
    /* có kệ gọn bên trái: chỗ trước chân kệ là chỗ trống sẵn (kệ ở mép sau bàn), dụng cụ không trạm đứng đó trước (gần trạm nhất là món at[0] lớn nhất),
       hết chỗ trước kệ mới sang phải dải trạm: cảnh không dài thêm, đồ vật không bị thu nhỏ (chủ 03/12 "đừng có kiểu bóp nhỏ").
       BM_06 (M11): xét sức chứa trước chân kệ bằng thước chuẩn bất biến theo kind (đơn vị K.khe) để 2D và 3D luôn chia trái/phải giống hệt nhau 100 % */
    const soNhomKe = (keOut.nhom && keOut.nhom.length) || 1;
    const capTrai = chai.length * 2.9 + (soNhomKe > 1 ? 2.6 : 0) + 3.2;
    const wKhe = (it) => (['pipette', 'deflag', 'condenser'].includes(it.kind) ? 10.2 : ['rod', 'loop'].includes(it.kind) ? 6.6 : it.kind === 'tongs' ? 4.8 : ['balance', 'hotplate', 'power'].includes(it.kind) ? 7.2 : 3.6);
    let dungTrai = 0; const phaiCon = [];
    tuCon.slice().sort((a, b) => b.at[0] - a.at[0]).forEach((it) => {
      const wk = wKhe(it);
      if (dungTrai + wk <= capTrai) { datTrai(it); dungTrai += wk + 1; } else phaiCon.push(it);
    });
    phaiCon.sort((a, b) => a.at[0] - b.at[0]).forEach(datPhai);
  } else {
    tuCon.filter((it) => it.at[0] < 0).sort((a, b) => b.at[0] - a.at[0]).forEach(datTrai);
    tuCon.filter((it) => it.at[0] >= 0).sort((a, b) => a.at[0] - b.at[0]).forEach(datPhai);
  }
  // 3b. kệ dài: đoạn chai như kệ gọn, kệ kéo dài sang phải ra sau dải trạm tới món phải nhất (trừ cụm rửa)
  if (keOut && keOut.dai && !tuOut) { /* có tủ hút: kệ dài không chạy vào trong tủ */
    const gj = all.filter((it) => it.kind === 'gasjar' && x[it.id] != null), gjX0 = gj.length ? Math.min(...gj.map((it) => x[it.id] - rong(it) / 2)) : Infinity; /* BM_01: bình thu khí đón muôi đốt cán dài hạ từ trên xuống nên kệ dừng trước bình thu khí */
    const ds2 = all.filter((it) => it !== ke && !chai.includes(it) && !laRua(it) && x[it.id] != null && x[it.id] + rong(it) / 2 <= gjX0 + 1e-4), L0 = Math.min(dai[0], ...ds2.map((it) => x[it.id] - rong(it) / 2)), R0 = ds2.length ? Math.max(...ds2.map((it) => x[it.id] + rong(it) / 2)) : keOut.x1;
    /* 04/12 bàn 3, 4: chai dời ra sau dải trạm thì bị xi-lanh đo khí, giá kẹp che. Nên đoạn chai giữ như kệ gọn (trái dải trạm, không gì che, bảng tên đọc được),
       kệ chỉ kéo dài sang PHẢI ra sau các trạm tới món phải nhất (trừ cụm rửa và bình thu khí), lề nửa trụ */
    /* mép phải kệ dừng NGAY mép phải món cuối: kệ thò thêm ra thì chậu rửa bị đẩy xa, cảnh rộng ra, đồ vật thu nhỏ (04/12: lề nửa trụ làm B6 khung 1440 tụt 0,383 → 0,349) */
    const x0 = Math.min(keOut.x0, L0 - K.leKe * 0.5), x1 = Math.max(keOut.x1, gjX0 < Infinity ? Math.min(R0, gjX0 - K.khe * 0.5) : Math.max(dai[1], R0)), w = x1 - x0;
    Object.assign(keOut, { x0, x1, w, tru: null }); x[ke.id] = x0 + w / 2;
  }
  // 4. cụm rửa: mép phải, mọi lớp cùng một tâm (bình tia ngay trước bồn)
  const rua = all.filter(laRua);
  if (rua.length) {
    const phai = Math.max(dai[1], sg ? sg[1] : -Infinity, ...S.map((b) => b.x1), keOut ? keOut.x1 : -Infinity, ...doan.map((q) => q[1]));
    const kheRua = tuOut && phai <= tuOut.x1 + 1e-4 ? 1.6 * K.khe : K.khe; /* BM_06 (M12d): cụm rửa đứng sát cột phải tủ hút thì nới thêm 0,6 khe để khung tủ không đè mép trái chậu rửa */
    const w = Math.max(...rua.map(rong)), c = phai + kheRua + w / 2, theoLop = {}; /* cụm rửa cách nhóm kế bên MỘT khe (trước hai khe: cảnh rộng thừa, khung hẹp đồ vật bị thu nhỏ; chủ 03/12 "đừng có kiểu bóp nhỏ") */
    rua.forEach((it) => { (theoLop[it.lop] = theoLop[it.lop] || []).push(it); });
    Object.values(theoLop).forEach((its) => { its.sort((a, b) => a.at[0] - b.at[0]); const ww = its.reduce((a, it) => a + rong(it), 0) + (its.length - 1) * K.khe; let cur = c - ww / 2; its.forEach((it) => { x[it.id] = cur + rong(it) / 2; cot[it.id] = 'rua:' + it.lop + ':' + it.id; cur += rong(it) + K.khe; }); });
  }
  // 5. tầng: theo món đứng cùng cột
  all.forEach((it) => {
    if (tang[it.id]) return;
    const ban = all.filter((q) => q !== it && cot[q.id] && cot[q.id] === cot[it.id]);
    tang[it.id] = !DE.has(it.kind) && !GIA.has(it.kind) && it.kind !== 'lamp' && ban.some((q) => GIA.has(q.kind)) && (it.at.length === 3 && it.at[1] > 0.5) ? 'T2'
      : !DE.has(it.kind) && !GIA.has(it.kind) && ban.some((q) => DE.has(q.kind)) ? 'T1' : 'T0';
  });
  return { x, lop, tang, cot, ke: keOut, tu: tuOut };
}

/* BM_03 (mục 10): .mx-chip góc trên trái không đè cụm HUD (.lk-zmbar / .lk-zm-hint / .lk-modes) ở khung 1440 ba cột (sân khấu rộng ~808 px) và dải .mx-luot tự dời xuống khi chip xuống 2 dòng */
if (typeof document !== 'undefined' && !document.getElementById('lk-bm03-ui')) {
  const st = document.createElement('style'); st.id = 'lk-bm03-ui';
  st.textContent = '@media (min-width:900px) and (max-width:1620px){.ds.ux-mix.ux-mix:not(.mx-present):not(.mx-left-off) .lk-stage .lk-zmbar .lk-zm-hint{display:none}}'
    + '.ds.ux-mix.ux-mix .lk-stage .mx-chip{max-width:min(65%,calc(100% - var(--safe-r,0%) - max(332px,var(--zmbar-w,0px) + 48px)),540px)}'
    + '.ds.ux-mix.ux-mix:not(.mx-present):not([data-mxtab="param"]):not([data-mxtab="data"]):not([data-mxtab="chart"]) .lk-stage .mx-luot{top:max(52px,var(--mx-chip-b,52px))}'
    + '.ds.ux-mix.ux-mix .mx-run-main{flex:0 0 auto;max-width:calc(100% - 118px)}.ds.ux-mix.ux-mix .mx-run-hint{flex:0 99 auto}'
    + '.ds.ux-mix.ux-mix .mx-so.is-gon{border-radius:18px}.ds.ux-mix.ux-mix .mx-so-line{padding:5px 14px}'
    + '@media (min-width:1000px){.ds.ux-mix.ux-mix:not(.mx-present) .lk-stage:not(:has(> .lk-eqcard.is-bottom:not([hidden]))) .mx-so:not(.is-gon){max-width:min(58%,496px)}.ds.ux-mix.ux-mix.mx-present .lk-stage .mx-so:not(.is-gon){max-width:min(56%,640px)}}';
  document.head.appendChild(st);
  const syncChip = () => document.querySelectorAll('.ux-mix .lk-stage').forEach((s) => { const c = s.querySelector(':scope > .mx-chip'); if (c && c.offsetHeight) s.style.setProperty('--mx-chip-b', (c.offsetTop + c.offsetHeight + 8) + 'px'); });
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(syncChip), mo = new MutationObserver(() => { document.querySelectorAll('.ux-mix .lk-stage > .mx-chip').forEach((c) => ro.observe(c)); syncChip(); });
    if (document.body) mo.observe(document.body, { childList: true, subtree: true }); else addEventListener('DOMContentLoaded', () => mo.observe(document.body, { childList: true, subtree: true }), { once: true });
  }
}
