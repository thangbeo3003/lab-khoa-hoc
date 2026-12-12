// TỰ KIỂM BỐ CỤC BÀN THEO LỚP (03/12/2026, DEFINE_SAP_XEP_BAN mục 8.4): console gõ __kiemBoCuc() trên bàn đang hiện (2D hoặc 3D, khung nào cũng được).
// Bộ máy 2D (flat/labset2d.js) và 3D (kit/labset.js) cùng có lab.boCucDo(): hộp trên màn (CSS px) của từng món đang hiện, chip tên, vùng vẽ bàn,
// day / dinh = độ cao chân / đỉnh món (2D: cm so với mép trước bàn; 3D: đơn vị bàn theo chiều đứng), cao = chiều cao cả bàn cùng đơn vị.
// Trả { B1: { dat, so }, …, B6: { dat, so }, dat }. Bàn không khai lop: { dat: null, ly_do }.
const CHAI = new Set(['bottle', 'jar', 'dropper']), BINH = new Set(['flask', 'tube', 'bowl', 'foamcup']) /* 05/12 E24: món đo có q.binh = bình phản ứng theo laBinh (cốc opts.vessel) */, GIA = new Set(['ke', 'rack', 'clamp', 'stand']), DO = new Set(['timer']);
import { KE_DAI } from '../kit/bo_cuc_ban.js';
const r1 = (v) => Math.round(v * 1000) / 1000;
const hop = (ds) => ({ l: Math.min(...ds.map((q) => q.l)), t: Math.min(...ds.map((q) => q.t)), r: Math.max(...ds.map((q) => q.r)), b: Math.max(...ds.map((q) => q.b)) });
const khe = (a, b) => Math.hypot(Math.max(0, a.l - b.r, b.l - a.r), Math.max(0, a.t - b.b, b.t - a.b)); /* khoảng hở giữa hai hộp (0 = chạm hoặc chồng) */

export function chamBoCuc(D) {
  if (!D) return { dat: null, ly_do: 'bàn đang hiện không khai lop (hoặc đang xem cả phòng)' };
  const mon = D.mon, tren = mon.filter((q) => !q.gan), V = D.vung, H = V.b - V.t, out = {};
  // B1: ≥ 6 món đang hiện thì chân món ở ≥ 2 tầng (lệch > 8 % chiều cao bàn; bàn không có chai bị HT4 cấm đặt kệ nên phân tầng theo các lớp sâu trước/giữa/sau) và có kệ hoặc giá
  { const tol = 0.08 * D.cao, muc = []; tren.slice().sort((a, b) => a.day - b.day).forEach((q) => { if (!muc.length || q.day - muc[muc.length - 1] > tol) muc.push(q.day); });
    const coGia = mon.some((q) => GIA.has(q.kind)), coChai = mon.some((q) => CHAI.has(q.kind)), soLop = new Set(tren.map((q) => q.lop).filter(Boolean)).size;
    const tang = coChai ? muc.length : Math.max(muc.length, soLop), dem = tren.filter((q) => q.tram !== 'rua').length; /* 04/12 đợt 01 + BM_04 (mục 23): cụm rửa không tính vào ngưỡng 6 món; bàn không có chai (HT4 cấm đặt kệ) đo tầng theo lớp sâu đồng nhất 2D và 3D */
    out.B1 = dem < 6 ? { dat: true, so: { mon: tren.length, monBai: dem, ghi_chu: 'dưới 6 món của bài (không kể cụm rửa): không áp' } } : { dat: tang >= 2 && coGia, so: { mon: tren.length, tang, coKeGia: coGia } }; }
  // B2: chai dự trữ không có chân cùng đường với bình phản ứng (trừ chai đang được cầm đi rót)
  { const binh = tren.filter((q) => (BINH.has(q.kind) || q.binh)), chai = tren.filter((q) => CHAI.has(q.kind) && !q.dangCam);
    const lech = chai.flatMap((c) => binh.map((b) => Math.abs(c.day - b.day) / D.cao)), min = lech.length ? Math.min(...lech) : 1;
    out.B2 = { dat: !chai.length || min > 0.05, so: { chai: chai.length, lechNhoNhat: r1(min) } }; }
  // B3: tâm đồ đo cách trạm nó đo ≤ 1,5 bề rộng bình
  { const ds = mon.filter((q) => DO.has(q.kind)), kq = ds.map((d) => {
      const ts = [].concat(d.tram || []), st = mon.filter((q) => (BINH.has(q.kind) || q.binh) && ts.includes(q.tram)); if (!st.length) return { id: d.id, dat: true, ghi_chu: 'không khai trạm' };
      /* E35 (05/12, 11-03 bàn cu): TRẠM = bình + giá giữ bình cùng trạm (giá ống, giá kẹp), như cụm dùng của B6; trước đây chỉ thân ống nâng trên giá kẹp, đồng hồ đứng trước giá bị tính xa. Bề rộng bình (ngưỡng) vẫn chỉ theo bình */
      const giu = mon.filter((q) => ['rack', 'clamp', 'stand'].includes(q.kind) && ts.includes(q.tram));
      const w = st.reduce((a, q) => a + (q.r - q.l), 0) / st.length, c = { l: (d.l + d.r) / 2, r: (d.l + d.r) / 2, t: (d.t + d.b) / 2, b: (d.t + d.b) / 2 }, k = khe(c, hop(st.concat(giu)));
      return { id: d.id, dat: k <= 1.5 * w, cach: Math.round(k), rongBinh: Math.round(w) }; });
    out.B3 = { dat: kq.every((q) => q.dat), so: kq }; }
  // B4: không có ≥ 4 chip thẳng một hàng ngang; mỗi chip cách món của nó ≤ 1 chiều cao chip; hai chip cách nhau ≥ 3 px
  { const ch = D.chip, hang = ch.map((a) => ch.filter((b) => Math.abs((a.t + a.b) / 2 - (b.t + b.b) / 2) < Math.min(a.b - a.t, b.b - b.t) / 2).length) /* 04/12: thẳng hàng = tâm lệch dưới nửa chiều cao chip THẤP hơn; trước đây chip hai dòng (cao gấp đôi) bị tính thẳng hàng với cả hàng trên lẫn hàng dưới nó */, maxHang = hang.length ? Math.max(...hang) : 0;
    const xa = ch.map((q) => { const its0 = mon.filter((m) => q.ids.includes(m.id)), its = its0.concat(mon.filter((g) => its0.some((m) => m.gia === g.id))); /* 04/12: ống cắm giá thì giá thuộc món của chip (chip so le dưới đế giá, LOGIC_FINAL 5.17) */ return its.length ? { s: q.s, cach: Math.round(khe(q, hop(its))), cao: Math.round(q.b - q.t) } : { s: q.s, cach: 0, cao: 0 }; }), sai = xa.filter((q) => q.cach > q.cao);
    /* hai chip không chạm nhau: khe ít nhất 3 px (chủ 03/12 "text đang sát nhau nhỉ") */
    const sat = []; ch.forEach((a, i) => ch.slice(i + 1).forEach((b) => { if (a.l < b.r + 3 && b.l < a.r + 3 && a.t < b.b + 3 && b.t < a.b + 3) sat.push([a.s, b.s]); }));
    out.B4 = { dat: maxHang < 4 && !sai.length && !sat.length, so: { chip: ch.length, motHangNhieuNhat: maxHang, xaMon: sai, satNhau: sat } }; }
  // B5: 0 món không dùng ở bước nằm trên mặt bàn (chai trên kệ, phần cố định của trạm, cụm rửa không tính)
  { const thua = mon.filter((q) => !q.gan && q.tang !== 'T3' && q.lop !== 'sau' && !q.dung && !q.coDinh && q.tram !== 'rua').map((q) => q.id); out.B5 = { dat: !thua.length, so: { thua } }; } /* cụm rửa (tram 'rua': bình tia, cốc thải T8) là phần cố định của bàn */
  // B6: phần trống phía trên vùng vẽ ≤ 30 %; cụm đang dùng ≥ 35 % chiều cao
  { const BINH_NONG = new Set(['bowl', 'trough', 'dish']); /* BM_04 (mục 3): bình nông đọc hiện tượng trên mặt thoáng ngang, đo theo bề ngang thay cho chiều cao thành; giữ ngưỡng 0,23 */
    const chinh = (q) => BINH.has(q.kind) || q.binh || ((q.kind === 'burner' || q.kind === 'fruit' || q.kind === 'cathode_tube' || q.kind === 'fluor_screen') && q.lop === 'giua'); /* BM_03 + BM_04 (mục 2) + BM_05: món chính theo vai khuôn trạm */
    const top = Math.min(...mon.map((q) => q.t)), trong = Math.max(0, (top - V.t) / H), dung0 = mon.filter((q) => q.dung), dung = dung0.concat(mon.filter((g) => !g.dung && ['rack', 'clamp', 'stand'].includes(g.kind) && g.tram && dung0.some((q) => chinh(q) && q.tram === g.tram && q.l < g.r && q.r > g.l))) /* 04/12 đợt 01: giá đỡ bình đang dùng (cùng trạm, chồng bề ngang) thuộc cụm làm việc; trước đây cụm bỏ đế giá ống, B6 tính hụt ~11 px */, cum = dung.length ? hop(dung) : { t: 0, b: 0 }, k = (cum.b - cum.t) / H;
    /* 05/12 (E11, F6): cụm đang dùng gồm cả lọ nhỏ giọt trên kệ nên cao 0,52–0,61 mà ống phản ứng ở 3D khung 850 chỉ cao ≈ 0,21 vùng vẽ (≈ 65 px) vẫn "đạt".
       Thêm: 3D, khung thấp (vùng vẽ < 480 px), món chính đang dùng kèm giá đỡ cùng trạm phải ≥ 0,23 vùng vẽ (bình đứng đo chiều cao, bình nông đo bề ngang) */
    const pu0 = mon.filter((q) => q.dung && chinh(q) && q.kind !== 'buret'), pu = pu0.concat(mon.filter((g) => !g.dung && ['rack', 'clamp', 'stand'].includes(g.kind) && g.tram && pu0.some((q) => q.tram === g.tram && q.l < g.r && q.r > g.l))), cp = pu.length ? hop(pu) : null, nong = pu0.length > 0 && pu0.every((q) => BINH_NONG.has(q.kind)), kpu = cp ? (nong ? Math.max(cp.b - cp.t, cp.r - cp.l) : cp.b - cp.t) / H : null, thap = D.mode === '3d' && H < 480 && kpu != null;
    out.B6 = { dat: trong <= 0.3 && k >= 0.35 && (!thap || kpu >= 0.23), so: { trongTren: r1(trong), cumDung: r1(k), binhPhanUng: kpu == null ? null : r1(kpu), ...(thap ? { nguongBinh: 0.23, ...(nong ? { thuocBinh: 'ngang' } : {}) } : {}) } }; }
  // B7 (03/12 tối, chủ duyệt "kệ gọn bên trái, trạm ở chỗ trống"): kệ không trùm lên bình, đèn, giá của trạm (bề ngang hộp kệ không chồng hộp các món đó)
  { const keH = mon.find((q) => q.kind === 'ke'), tram = tren.filter((q) => q.lop === 'giua' && q.kind !== 'ke'), the = keH && keH.bx0 != null, trum = keH ? tram.filter((q) => (the ? q.bx0 < keH.bx1 - 0.02 && q.bx1 > keH.bx0 + 0.02 : q.l < keH.r - 1 && q.r > keH.l + 1)).map((q) => q.id) : []; /* 3D: so bề ngang thật trên bàn (bx0, bx1), 2D: hộp trên màn */
    out.B7 = KE_DAI ? { dat: true, so: { coKe: !!keH, ghi_chu: 'kệ dài tự nhiên (làm thử 04/12): trạm đứng trước kệ, không áp B7' } } : { dat: !trum.length, so: { coKe: !!keH, trum } }; }
  // B8 (03/12, LUAT_THAO_TAC H1, H2 đo LÚC CẬN CẢNH): đang cận cảnh (bàn khai closeup, đang thao tác hoặc đang phản ứng) thì cụm cận cảnh cao ≥ 35 % vùng vẽ (H1)
  // và bình phản ứng trong cụm cao ≥ 40 px quy về bề ngang 1440 (H2: vùng đổi màu, bọt nằm trong thân bình). Khung cả bàn (không cận cảnh): không áp, giữ B6.
  if (D.canh && D.canh.length) {
    const cum = mon.filter((q) => D.canh.includes(q.id)), binh = cum.filter((q) => (BINH.has(q.kind) || q.binh)), hc = cum.length ? hop(cum) : { t: 0, b: 0 }, k = (hc.b - hc.t) / H;
    const quy = 1440 / Math.max(1, globalThis.innerWidth || 1440), hb = binh.length ? Math.max(...binh.map((q) => q.b - q.t)) : 0;
    out.B8 = { dat: !!D.toi && k >= 0.35 && (!binh.length || hb * Math.max(1, quy) >= 40), so: { canCanh: D.canh, daToi: !!D.toi, cumCao: r1(k), binhPx: Math.round(hb), binhPx1440: Math.round(hb * Math.max(1, quy)) } };
  } else out.B8 = { dat: true, so: { ghi_chu: 'không cận cảnh: không áp (xem B6)' } };
  // B9 (06/12, E36 + E37, chủ: "logic background 2d 3d giống nhau-rồi chất liệu thật… nói rất rất nhiều lần r"): hình B ở 3D đứng trước nền giống 2D, phòng ảnh cũ ẩn; tủ hút là tủ chuẩn chất liệu
  { const n = D.nen; out.B9 = D.mode !== '3d' || !n || !n.hinhB ? { dat: true, so: { ghi_chu: '2D hoặc không phải hình B: không áp' } } : { dat: n.coNenB && n.phongAn && n.tuHut !== false && n.denB !== false, so: n }; } /* E39 (06/12, chủ "cái backround 3d đang sáng quá ấy"): thêm đèn bàn B (denB); độ sáng so 2D đo ở B11 trong tools/chup_kiem_ban.py */
  // B10 (06/12, E38, chủ: "che mẹ n hết rồi kết quả ống ấy"): món lớp trước (đồ đo, dụng cụ) không che bình phản ứng lớp giữa: phần hộp bình bị hộp món lớp trước đè ≤ 8 % (món đang cầm, món gắn trong bình, bình chưa lắp còn đứng chờ ở chính hàng lớp trước không tính)
  { const binh = tren.filter((q) => (BINH.has(q.kind) || q.binh) && q.lop !== 'truoc'), truoc = tren.filter((q) => q.lop === 'truoc' && !q.dangCam && !(BINH.has(q.kind) || q.binh)), che = [];
    binh.forEach((v) => { const A = Math.max(1, (v.r - v.l) * (v.b - v.t)); truoc.forEach((q) => { const ow = Math.min(v.r, q.r) - Math.max(v.l, q.l), oh = Math.min(v.b, q.b) - Math.max(v.t, q.t); if (ow > 0 && oh > 0 && (ow * oh) / A > 0.08) che.push({ binh: v.id, mon: q.id, phan: r1((ow * oh) / A) }); }); });
    out.B10 = { dat: !che.length, so: { che } }; }
  // B12 (FINAL 7b.1 G2 "đồ đọc số"): MẶT SỐ của đồ đọc số (q.mat: màn LCD nguồn, mặt kim vôn kế; bộ máy 2D/3D trả trong boCucDo) không bị món khác che quá 10 % diện tích.
  // Món che = món đứng TRƯỚC mặt số: 2D theo lớp vẽ (sau → giữa → trước, món gắn theo món chủ); 3D theo khoảng cách tới máy quay (gần hơn mặt số). Dây, món đang cầm không tính
  { const LV = { sau: 0, giua: 1, truoc: 2 }, che = [], ds = mon.filter((q) => q.mat && !q.dangCam);
    const truocMat = (q, d) => (D.mode === '3d' && q.cam != null && d.camMat != null ? q.cam < d.camMat : (LV[q.lopVe] ?? 1) > (LV[d.lopVe] ?? 1));
    ds.forEach((d) => { const M = d.mat, A = Math.max(1, (M.r - M.l) * (M.b - M.t));
      mon.forEach((q) => { if (q === d || q.kind === 'wire' || q.dangCam || !truocMat(q, d)) return; const ow = Math.min(M.r, q.r) - Math.max(M.l, q.l), oh = Math.min(M.b, q.b) - Math.max(M.t, q.t); if (ow > 0 && oh > 0 && (ow * oh) / A > 0.1) che.push({ mat: d.id, mon: q.id, phan: r1((ow * oh) / A) }); }); });
    /* chip đè mặt số: chỉ báo (không tính vào dat), để soát mắt; chip nằm trên mọi lớp */
    const chipChe = []; ds.forEach((d) => { const M = d.mat, A = Math.max(1, (M.r - M.l) * (M.b - M.t)); (D.chip || []).forEach((c) => { const ow = Math.min(M.r, c.r) - Math.max(M.l, c.l), oh = Math.min(M.b, c.b) - Math.max(M.t, c.t); if (ow > 0 && oh > 0 && (ow * oh) / A > 0.1) chipChe.push({ mat: d.id, chip: c.s, phan: r1((ow * oh) / A) }); }); });
    out.B12 = { dat: !che.length, so: ds.length ? { matSo: ds.map((q) => q.id), che, chipChe } : { ghi_chu: 'không có đồ đọc số: không áp' } }; }
  out.dat = ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B9', 'B10', 'B12'].every((k) => out[k].dat); /* B11 (sáng 3D/2D) đo bằng ảnh ở tools/chup_kiem_ban.py */
  out.ban = D.ban; out.mode = D.mode; out.dangRot = !!D.rot;
  return out;
}

// Gắn vào trang: bài gọi ganKiemBoCuc(lab) sau khi dựng lab (cả 2D và 3D)
export function ganKiemBoCuc(lab) {
  import('./kiem_ten_dai.js'); /* __kiemTenDai(): chữ giao diện ghi tên dài thay cho công thức (03/12) */
  window.__kiemBoCuc = () => chamBoCuc(lab.boCucDo ? lab.boCucDo() : null);
  window.__boCucDo = () => (lab.boCucDo ? lab.boCucDo() : null); /* số đo thô, để soát tay */
}
