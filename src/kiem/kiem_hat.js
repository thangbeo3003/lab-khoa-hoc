/* global window, document, getComputedStyle, innerWidth, innerHeight, requestAnimationFrame, cancelAnimationFrame */
// MÁY KIỂM DẠNG MÔ HÌNH HẠT: window.__kiemHat() (LOGIC_FINAL_MO_HINH_HAT mục 6). Chạy ở cả 2D và 3D, ở khung đang mở (Lead đổi cỡ 640, 850, 1024, 1440 rồi gọi lại).
// Bài gắn bằng ganKiemHat(() => ({ view, canh, goc, phoiTri, an, facts, bang })):
//   view: bộ vẽ đang chạy (kit/hat/mo_hinh_3d.js hoặc flat/hat_2d.js) · canh: cảnh đang vẽ (dựng từ du_lieu_hat.js)
//   goc: [[idA, idB, idC, độ]] góc cần đo lại · phoiTri: [{ id, can }] số lân cận cần có · an: [{ s, hien }] số kết quả và đã được hiện chưa (L5)
//   facts: URL của facts.md · bang: lỗi của kiemBang() · san: phần tử sân khấu · chu: các phần tử có số cần soát nguồn (H5)
//   tamNoi(): các tấm nổi thật trên sân khấu [{ ten, l, t, r, b }] (kit/hat/vung_chua.js tamNoiSan) — H7 trừ chúng khỏi vùng sân khấu (luật bộ máy 02/12)
// Sửa 11/12: H1 đo phối trí trên toạ độ mạng p0 (cả lúc ion còn rời, đang bóc lớp); thiếu ion cần đo là lỗi, không bỏ qua. H7 đo từng hạt (điểm ảnh) với từng tấm nổi.
// Sửa 11/12 (màu, chất liệu): H1 đếm đủ ion của khối (N.khoi = { ids, can }, ô 3×3×3 là 27); H10 màu 2D = 3D (view.mauHat() lấy mẫu điểm giữa
//   mỗi loại hạt, so với kit/hat/mau_hat.js: lệch sắc độ ≤ 15°, không loại nào gần trắng trừ H); H11 2D không tô tròn phẳng (daVe().veCau = số hạt).
// Sửa 11/12 (không gian sáng): H10 lấy mẫu đúng điểm ảnh giữa một hạt KHÔNG BỊ CHE (kit/hat/lay_mau.js: không trúng que, nhãn, điểm bóng), so sắc độ ≤ 15°
//   và độ bão hoà không thấp hơn màu gốc quá 30 % (bắt màu nhạt, màu xám); H và C so độ sáng. H12 (LOGIC_FINAL mục 4.0): đếm vật trên sân khấu không thuộc
//   mô hình hay khung chú thích khoa học (view.vatSan(): mesh nền, đế, tường…) = 0 ở mọi màn.
// Trả Promise của bảng [{ ma, viec, dat: true|false|null, chiTiet }]; dat null = chưa đo được ở cảnh này.
import { goc as doGoc, lanCan, khoangCach } from '../kit/hat/du_lieu.js';
import { lanTam } from '../kit/hat/vung_chua.js';
import { soMauHat, sacDo, lechSac } from '../kit/hat/mau_hat.js';
import { doH14, hopChong } from '../kit/hat/bon_vung.js';
import { doH16 } from '../kit/hat/bong_bong.js';

/* H10b thuần tính (TK3 12/12): lệch sắc độ CÙNG LOẠI HẠT giữa 2D và 3D (mau = mẫu mode này, khac = mẫu mode kia, { el: [r,g,b] }), ngưỡng 15°.
   Bắt Na⁺ 3D ngả lam dù mỗi mode vẫn trong 15° so với bảng màu (trước: 2D 263°, 3D 250°). Chỉ xét màu có sắc (bão hoà ≥ 0,3). Trả lỗi */
export function doH10b(mau = {}, khac = {}, lech = 15) {
  const loi = [];
  for (const el of Object.keys(mau)) { if (!khac[el]) continue; const a = sacDo(mau[el]), b = sacDo(khac[el]); if (a.s < 0.3 || b.s < 0.3) continue; const d = lechSac(a.h, b.h); if (d > lech) loi.push(`${el}: 2D–3D lệch sắc độ ${d.toFixed(0)}°`); }
  return loi;
}

/* H1 thuần tính (node test được): ve = daVe() của bộ vẽ; goc, phoiTri như trên; khoi = { ids, can }: khối tinh thể phải vẽ đủ `can` ion. Trả { n, loi, p0 } */
export function doH1(ve, goc = [], phoiTri = [], khoi = null) {
  const p = new Map(ve.hat.map((h) => [h.id, h])), loi = []; let n = 0, p0 = false;
  if (khoi) { n++; const co = khoi.ids.filter((id) => p.has(id)).length; if (co !== khoi.can) loi.push(`khối có ${co} ion, cần ${khoi.can}`); }
  for (const [a, b, c, g] of goc) { if (!p.has(a) || !p.has(b) || !p.has(c)) continue; n++; const d = doGoc(p.get(a).p, p.get(b).p, p.get(c).p); if (Math.abs(d - g) > 1) loi.push(`${a}-${b}-${c}: ${d.toFixed(2)}° ≠ ${g}°`); }
  for (const { id, can, loc } of phoiTri) {
    const i = ve.hat.findIndex((h) => h.id === id); n++;
    if (i < 0) { loi.push(`${id}: không thấy ion cần đo trong hình đang vẽ`); continue; }
    const mang = ve.hat.map((h) => (h.p0 ? { ...h, p: h.p0 } : h)); if (ve.hat.some((h) => h.p0)) p0 = true;
    const k = lanCan(mang, i, { loc }).length; if (k !== can) loi.push(`${id}: ${k} lân cận, cần ${can}`);
  }
  return { n, loi, p0 };
}
/* H11 thuần tính: ve = daVe() của bộ vẽ 2D. Đạt khi mọi hạt vẽ bằng ảnh quả cầu và 0 hạt tô tròn phẳng. Bộ vẽ 3D (lưới cầu) không áp: trả null */
export function doH11(ve) {
  if (ve.veCau === undefined) return null;
  const loi = []; if (ve.veCau !== ve.hat.length) loi.push(`${ve.veCau}/${ve.hat.length} hạt vẽ bằng ảnh cầu`); if (ve.tronPhang) loi.push(`${ve.tronPhang} hạt tô tròn phẳng`);
  return loi;
}

/* H12 thuần tính (LOGIC_FINAL mục 4.0, phép thử "xoá mô hình đi thì sân khấu không còn đồ vật nào"): ds = view.vatSan() = [{ loai, ten }].
   Vai được có trên sân khấu: mô hình (hạt, que, vỏ, electron, quầng đánh dấu), chú thích khoa học (nhãn, mũi tên, nét đứt, Lewis), bóng đổ mềm, màu nền.
   Vật thật chỉ được có ở cảnh 'vat' (cảnh vật thật mở từ kính soi). Trả danh sách vật lạ (rỗng = đạt) */
export const VAI_SAN = ['hat', 'que', 'vong', 'e', 'danh_dau', 'nhan', 'mui', 'net', 'lewis', 'bong', 'nen', 'vat_thao_tac']; /* 12/12: vật thao tác (mục 4.8) là thứ khoa học gây hiện tượng; H15 soát nó chỉ hiện khi dùng */
export function doH12(ds = [], kieu = '', { khoanh = false } = {}) {
  const ok = new Set(kieu === 'vat' || khoanh ? [...VAI_SAN, 'vat_that'] : VAI_SAN), la = new Map(); /* khoảnh khắc (mục 4.9): vật thật cỡ người ở khung vật bên trái */
  for (const x of ds) if (!ok.has(x.loai)) { const k = `${x.ten || x.loai} (${x.loai})`; la.set(k, (la.get(k) || 0) + 1); }
  return [...la].map(([k, n]) => (n > 1 ? `${n} × ${k}` : k));
}

/* H15 thuần tính (LOGIC_FINAL mục 4.8a, 12/12): vật thao tác chỉ hiện khi đang dùng. ds = view.vatSan() [{ loai, ten }], canh.vatTT = [{ kieu, vai }].
   Đạt khi tập kiểu vật vai 'vat_thao_tac' đang vẽ = tập kiểu cảnh khai (cảnh không dùng vật nào thì 0 vật). Trả lỗi (rỗng = đạt) */
export function doH15(ds = [], vatTT = []) {
  const can = new Set(vatTT.filter((v) => (v.vai || 'vat_thao_tac') === 'vat_thao_tac').map((v) => v.kieu)), co = new Set(ds.filter((x) => x.loai === 'vat_thao_tac').map((x) => x.ten));
  const loi = [];
  for (const k of co) if (!can.has(k)) loi.push(`"${k}" hiện mà cảnh không dùng`);
  for (const k of can) if (!co.has(k)) loi.push(`"${k}" cảnh dùng mà không vẽ`);
  return loi;
}

/* H7 thuần tính: khung = view.khungQuay(goc) cho từng góc; tam = tấm nổi. Trả { tran: [góc], che: ['góc: tấm (n hạt)'], lech: [{ g, x, y }], lechQua: ['góc: …'] }
   Lệch tâm (sửa 12/12, LOGIC_FINAL mục 4.5): tâm khung bao cả khối chiếu trên màn (đĩa hạt `dia` cộng vỏ electron và nhãn gắn mô hình `bao`, đúng tập máy quay
   canh cầu bao) so với tâm sân khấu, tính % theo bề rộng / bề cao sân khấu; ngưỡng `nguong` % mỗi chiều */
export function doLech(k) {
  if (!k || !k.dia.length) return null;
  let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity;
  for (const [x, y, rr] of [...k.dia, ...(k.bao || [])]) { l = Math.min(l, x - rr); r = Math.max(r, x + rr); t = Math.min(t, y - rr); b = Math.max(b, y + rr); }
  return { x: (((l + r) / 2 - k.W / 2) / k.W) * 100, y: (((t + b) / 2 - k.H / 2) / k.H) * 100 };
}
/* Lệch tâm: góc mặc định 0° ≤ nguong (3 %); góc xoay 90°, 180°, 270° ≤ nguongXoay (5 %): phối cảnh làm phần gần máy to hơn, cảnh rộng (mạng + paraffin,
   đèn sưởi, pin) xoay ngang thì khung bao lệch vài phần trăm dù tâm quay vẫn ở giữa (ca mới 12/12, ghi LOGIC_FINAL mục 6) */
export function doH7(khung, tam = [], tho = 2, nguong = 3, nguongXoay = 5, kinh = null) {
  const tran = [], che = [], lech = [], lechQua = [];
  for (const [g, k] of khung) {
    if (!k) { tran.push(g + '° chưa có khung'); continue; }
    const v = k.cuaSo;
    if (v ? (v.l < 0 || v.t < 0 || v.r > k.W || v.b > k.H || v.r <= v.l || v.b <= v.t) : !k.ok) tran.push(g + '°');
    if (kinh && !k.khoanh) {
      const cx = (kinh.l + kinh.r) / 2, cy = (kinh.t + kinh.b) / 2;
      const R = Math.min(kinh.r - kinh.l, kinh.b - kinh.t) / 2;
      const ngoai = k.dia.filter(([x, y, r]) => Math.hypot(x - cx, y - cy) + r > R + 0.5);
      if (ngoai.length) tran.push(g + '° ' + ngoai.length + ' hạt ngoài vòng kính');
    }
    /* Khi đang phóng, chỉ phần hạt nằm trong cửa sổ cắt thật mới có thể bị tấm che.
       H16 vẫn kiểm toàn bộ đĩa hạt so với kính của nó. */
    for (const t of tam) {
      const o = v ? { l: Math.max(t.l,v.l), t: Math.max(t.t,v.t), r: Math.min(t.r,v.r), b: Math.min(t.b,v.b) } : t;
      if (o.r <= o.l || o.b <= o.t) continue;
      const n = k.dia.filter(([x, y, r]) => lanTam(x, y, r, o) > tho).length;
      if (n) che.push(`${g}°: ${t.ten} che ${n} hạt`);
    }
    if (k.khoanh) continue; /* khoảnh khắc: hạt ở bong bóng của bố cục chung, không canh tâm sân khấu (H16 đo thay) */
    const d = doLech(k); if (!d) continue; lech.push({ g, ...d }); const ng = g === 0 ? nguong : nguongXoay;
    if (Math.abs(d.x) > ng || Math.abs(d.y) > ng) lechQua.push(`${g}°: lệch tâm x ${d.x.toFixed(1)} %, y ${d.y.toFixed(1)} %`);
  }
  return { tran, che, lech, lechQua };
}

/* H13 thuần tính (12/12, &chat): info = view.chatLieu(). Đúng loại: nhựa (không transmission, lớp phủ ≤ 0,8); thuỷ tinh (transmission ≥ 0,9, ior 1,4–1,6,
   nhám ≤ 0,1, que kim loại); gốm (không transmission, lớp phủ ≥ 0,9, nhám 0,3–0,4, que kim loại). 2D: đủ ảnh cầu Cycles cho mọi nguyên tố của cảnh. Trả lỗi (rỗng = đạt) */
export function doH13(info) {
  if (!info) return null; const loi = [], { chat } = info;
  if (info.mode === '2d') { if (chat !== 'nhua' && info.anh < info.can) loi.push(`2D: ${info.anh}/${info.can} nguyên tố có ảnh cầu Cycles`); if (chat !== 'nhua' && !info.que) loi.push('2D: thiếu ảnh que kim loại'); return loi; }
  const c = info.cau, kim = info.que.metalness >= 0.99;
  if (chat === 'nhua') { if (c.transmission > 0) loi.push('nhựa mà có transmission'); if (c.clearcoat > 0.8 + 1e-6) loi.push('lớp phủ nhựa > 0,8'); if (kim) loi.push('que nhựa thành kim loại'); }
  else if (chat === 'thuy_tinh') { if (c.transmission < 0.9) loi.push(`transmission ${c.transmission}`); if (c.ior < 1.4 || c.ior > 1.6) loi.push(`ior ${c.ior}`); if (c.roughness > 0.1) loi.push(`nhám ${c.roughness}`); }
  else if (chat === 'gom') { if (c.transmission > 0) loi.push('gốm mà có transmission'); if (c.clearcoat < 0.9) loi.push(`lớp phủ ${c.clearcoat}`); if (c.roughness < 0.3 || c.roughness > 0.4) loi.push(`nhám ${c.roughness}`); }
  if (chat !== 'nhua') { if (!kim) loi.push('que chưa là kim loại'); if (Math.abs(info.que.he - 0.35) > 0.05) loi.push(`que ${info.que.he} × (cần 0,35)`); if (!info.moiTruong) loi.push('thiếu ánh sáng môi trường'); }
  return loi;
}

// Hạt thực sự trên hình, gồm bán kính và bỏ phần nằm ngoài khung nhìn.
// Không dùng bán kính ô bố cục vì ô lớn vẫn có thể chứa mô hình quá nhỏ.
export function doH17(hat, H, v = {t:0,b:H}) {
  if (!(H > 0) || !hat?.length) return null;
  let tren = H, duoi = 0;
  for (const {x,y,r,mo=0} of hat) {
    if (mo>=.9 || !(r>0) || x+r<v.l || x-r>v.r || y+r<v.t || y-r>v.b) continue;
    tren = Math.min(tren,Math.max(v.t,y-r));
    duoi = Math.max(duoi,Math.min(v.b,y+r));
  }
  const cao = Math.max(0,duoi-tren);
  return {cao, tiLe:cao/H, dat:cao>=.6*H};
}

export function ganKiemHat(lay) {
  window.__kiemHat = async (arg = {}) => {
    arg ??= {};
    const { fps = true } = arg;
    const out = [], loiKhongDo = [];
    let N = {}, ve, lyDo;
    try { N = lay() || {}; } catch (e) { lyDo = String(e); }
    // Khi xem mặt cắt, kiểm đúng vật đang hiện, không đo ô mạng phía sau.
    if(N.kiemVat){
      try{
        for(const [ma,viec,dat,chiTiet=''] of N.kiemVat())out.push({ma,viec,dat,chiTiet});
      }catch(e){loiKhongDo.push({ma:'H7',lyDo:String(e)})}
      out.loi=loiKhongDo;window.__loiHatCuoi=loiKhongDo;return out;
    }
    const { view, canh } = N;
    if (!lyDo && (!canh || !view)) lyDo = 'Chưa dựng cảnh hoặc chưa có bộ vẽ';
    if (!lyDo) {
      try { ve = view.daVe(); } catch (e) { lyDo = String(e); }
    }
    const dong = (ma, viec, dat, chiTiet = '') => out.push({ ma, viec, dat, chiTiet });
    const chuaDo = (ma, chiTiet) => {
      loiKhongDo.push({ ma, lyDo: chiTiet });
      dong(ma, 'Chưa đo được', null, chiTiet);
    };
    /* Giữ từng phép đo độc lập. Đọc khung đang vẽ trước khi đợi mạng và nhịp hình. */
    const doTungMuc = async (ma, ham) => {
      try {
        if (!lyDo && ['H12', 'H15'].includes(ma) && !view.vatSan) return chuaDo(ma, 'Bộ vẽ không có vatSan()');
        if (!lyDo && ma === 'H13' && !view.chatLieu) return chuaDo(ma, 'Bộ vẽ không có chatLieu()');
        if (lyDo && ma !== 'H9' && ma !== 'L1') return chuaDo(ma, lyDo);
        await ham();
      } catch (e) { chuaDo(ma, String(e)); }
    };
    const phep = {
      /* H1 hình học: góc đo từ toạ độ đang vẽ lệch ≤ 1°; số lân cận đúng */
      H1: () => {
        const { n, loi, p0 } = doH1(ve, N.goc || [], N.phoiTri || [], N.khoi || null);
        dong('H1', 'Góc và số phối trí đo từ toạ độ đang vẽ', n ? !loi.length : null, n ? (loi.join('; ') || `${n} phép đo đạt`) + (p0 ? ' (phối trí đo trên toạ độ mạng p0)' : '') : 'cảnh không có góc cần đo');
      },
      /* H2 2D = 3D: bộ vẽ vẽ đúng tập hạt, liên kết, nhãn của cảnh (cả hai bộ vẽ đọc cùng cảnh, cùng trục máy) */
      H2: () => {
        const k1 = (a) => a.map((h) => `${h.id}|${h.el}|${h.nhan}|${h.p.map((v) => v.toFixed(3))}`).sort().join(';');
        const lienCanh = canh.lien.filter((l) => l.kieu !== 'ion').map((l) => [l.a, l.b, l.kieu].join('|')).sort().join(';');
        const loi = [];
        if (k1(ve.hat) !== k1(canh.hat)) loi.push('tập hạt khác cảnh');
        if (ve.lien.map((l) => l.join('|')).sort().join(';') !== lienCanh) loi.push('liên kết khác cảnh');
        if (ve.chip.slice().sort().join(';') !== (canh.chip || []).map((c) => c.s).sort().join(';')) loi.push('nhãn khác cảnh');
        dong('H2', '2D = 3D: hạt, liên kết, nhãn vẽ từ cùng cảnh', !loi.length, loi.join('; ') || `${ve.hat.length} hạt, ${ve.lien.length} liên kết, ${ve.chip.length} nhãn`);
      },
      /* H3 hai cầu lồng nhau (trừ cầu đặc) */
      H3: () => {
        if (canh.kieu === 'cau_dac' || canh.kieu === 'vat') dong('H3', 'Hai cầu không lồng nhau', null, 'kiểu cầu đặc hoặc vật thật: không áp');
        else {
          const loi = []; for (let i = 0; i < ve.hat.length; i++) for (let j = i + 1; j < ve.hat.length; j++) { const a = ve.hat[i], b = ve.hat[j]; if (khoangCach(a.p, b.p) < 0.9 * (a.r + b.r)) loi.push(`${a.id}–${b.id}`); }
          dong('H3', 'Hai cầu không lồng nhau (≥ 0,9 × tổng bán kính)', !loi.length, loi.slice(0, 6).join(', ') || `${ve.hat.length} hạt`);
        }
      },
      /* H4 số kết quả ẩn trước khi chốt */
      H4: () => {
        const chu = tatCaChu(N)+' '+(N.vanBanKiem||''), loi = (N.an || []).filter((x) => !x.hien && chu.includes(x.s)).map((x) => x.s);
        dong('H4', 'Số kết quả ẩn tới khi học sinh chốt (L5)', !loi.length, loi.length ? 'hiện sớm: ' + loi.join(', ') : `${(N.an || []).filter((x) => !x.hien).length} số đang ẩn đúng`);
      },
      /* H5 mọi số trên màn có trong facts.md */
      H5: async () => {
        const soMan = soTrenMan(N);
        const res = await fetch(N.facts, { signal: AbortSignal.timeout(4000) });
        if (!res.ok) throw Error('facts.md HTTP ' + res.status);
        const facts = await res.text();
        if (!facts) throw Error('facts.md trống');
        const so = [...new Set((soMan.match(/\d+(?:,\d+)?/g) || []))];
        const thieu = facts ? so.filter((s) => !new RegExp(`(?<!\\d)(?<!\\d,)${s.replace(',', '\\,')}(?!\\d)(?!,\\d)`).test(facts)) : so;
        dong('H5', 'Số trên màn có nguồn trong facts.md', facts ? !thieu.length : null, facts ? (thieu.length ? 'thiếu nguồn: ' + thieu.join(', ') : `${so.length} số`) : 'không đọc được facts.md');
      },
      /* H6 chữ */
      H6: () => {
        let loi = [];
        if (window.__kiemChu && view.canvas.getContext && !view.renderer) loi = Object.values(window.__kiemChu()).flat();
        else {
          const r = [...(N.san || document).querySelectorAll('.hat-chip')].filter((e) => !e.hidden).map((e) => [e, e.getBoundingClientRect()]), s = (N.san || document.body).getBoundingClientRect();
          r.forEach(([e, a], i) => { if (a.left < s.left || a.right > s.right || a.top < s.top || a.bottom > s.bottom) loi.push(`"${e.textContent}" ra ngoài cảnh`); r.slice(i + 1).forEach(([f, b]) => { if (a.left < b.right - 1.5 && a.right > b.left + 1.5 && a.top < b.bottom - 1.5 && a.bottom > b.top + 1.5) loi.push(`"${e.textContent}" chạm "${f.textContent}"`); }); });
        }
        if (canh.kieu === 'vo_e') { const dung = (canh.chip || []).every((c) => !/[a-z]{6,}/.test(c.s.replace(/sơ đồ|rút gọn|paraffin|mạch/g, ''))); if (!dung) loi.push('nhãn ghi tên dài thay cho công thức'); }
        dong('H6', 'Chữ: chip không đè, không ra ngoài, ghi công thức', !loi.length, loi.slice(0, 6).join('; ') || 'đạt');
      },
      /* H7 khung */
      H7: () => {
        const tam = N.tamNoi ? N.tamNoi() : [], cua = N.bonVung?.khoanh?.cuaSo;
        const cat = cua && getComputedStyle(view.canvas).clipPath !== 'none';
        const khung = [0, 90, 180, 270].map(g => {
          const k = view.khungQuay(g);
          return [g, cat && k?.khoanh ? { ...k, cuaSo: cua } : k];
        });
        if(canh.can){
          const loi=khung.filter(([,k])=>!k?.dich?.length||k.dich.length!==canh.can.ids.length||
            k.dich.some(([x,y,r])=>x-r<0||y-r<0||x+r>k.W||y+r>k.H));
          return dong('H7','Cận cảnh · giữ trọn nhóm đang theo dõi ở bốn góc',!loi.length,
            canh.can.ten+(loi.length?' · tràn ở '+loi.map(([g])=>g+'°').join(', '):' · đủ nhóm, kiểm toàn cảnh riêng'));
        }
        const { tran, che, lech, lechQua } = doH7(khung, tam, 2, 3, 5, N.trucTiep || canh.kieu === 'vo_e' || canh.khoanh ? null : N.bonVung?.hop().vong);
        /* ô vật thật = cột ② (bốn vùng, 12/12); màn cặp nguyên tử (vo_e) bỏ cột theo luật 4.7 */
        const thuoc = N.thuoc && N.thuoc.el.offsetWidth > 0, kinh = !N.kinh || canh.kieu === 'vat' || canh.kieu === 'vo_e' || (N.kinh.el.offsetWidth > 0 && !N.kinh.el.hidden);
        const soLech = lech.length ? 'lệch tâm ' + lech.map((d) => `${d.g}° (${d.x.toFixed(1)}, ${d.y.toFixed(1)}) %`).join(', ') : 'chưa đo lệch tâm';
        dong('H7', 'Mô hình trọn sân khấu ở 0°, 90°, 180°, 270°, không nằm dưới tấm nổi, ở chính giữa sân khấu (lệch ≤ 3 % ở 0°, ≤ 5 % khi xoay); có thước cỡ và ô vật thật', !tran.length && !che.length && !lechQua.length && thuoc && kinh,
          [tran.length ? 'tràn ở ' + tran.join(', ') : 'trọn bốn góc', che.length ? che.slice(0, 4).join(', ') : `không tấm nào che (${tam.length} tấm: ${[...new Set(tam.map((t) => t.ten))].join(', ')})`, lechQua.length ? 'LỆCH QUÁ NGƯỠNG: ' + lechQua.join(', ') : soLech, thuoc ? 'thước cỡ hiện' : 'thiếu thước cỡ', kinh ? 'ô vật thật hiện' : 'thiếu ô vật thật', `khung ${innerWidth} × ${innerHeight}`].join('; '));
      },
      /* H8 nhịp */
      H8: async () => {
        if (fps) { const f = await doNhip(1000); dong('H8', 'Nhịp ≥ 30 hình/giây', f >= 30, `${f.toFixed(0)} hình/giây ở cảnh ${canh.kieu}, ${ve.hat.length} hạt`); }
      },
      /* H10 màu 2D = 3D: điểm giữa mỗi loại hạt so với bảng mau_hat.js (Lead chạy ở cả mode=2d và mode=3d) */
      H10: () => {
        if (canh.hat.length && !view.mauHat) return chuaDo('H10', 'Bộ vẽ không có mauHat()');
        const m = view.mauHat ? view.mauHat() : null, ds = m ? Object.keys(m) : [], loi = m ? soMauHat(m) : [];
        const thieu = [...new Set(canh.hat.filter((h) => (h.mo || 0) <= 0.4).map((h) => h.el))].filter((el) => !ds.includes(el));
        if (thieu.length) loiKhongDo.push({ ma: 'H10', lyDo: 'Hạt nhỏ hoặc bị che, thiếu mẫu ' + thieu.join(', ') });
        for(const el of canh.canThay||[])if(thieu.includes(el))loi.push('Không thấy hạt '+el);
        const cho = view.diemMau || {}, ghi = (el) => `${el} rgb(${m[el].join(',')})` + (cho[el] ? ` ở ${cho[el].id} (${cho[el].x}, ${cho[el].y})` : '');
        /* so mode kia (Lead đưa { mauKhac } đo ở mode kia, cùng màn): lệch sắc độ cùng loại hạt 2D–3D ≤ 15° (TK3 12/12) */
        if (m && arg.mauKhac) loi.push(...doH10b(m, arg.mauKhac));
        window.__mauHatCuoi = m; window.__nguonMauCuoi = view.nguonMau || (view.renderer ? 'A' : '2D');
        dong('H10', 'Màu hạt đúng bảng mau_hat.js ở điểm ảnh không bị che (sắc độ ≤ 15°, độ bão hoà ≥ 70 % màu gốc, không gần trắng trừ H); 2D–3D lệch sắc độ ≤ 15°', ds.length||canh.canThay?.length ? !loi.length : null,
          ds.length ? (loi.join('; ') || ds.map(ghi).join(', ')) + (thieu.length ? ` · chưa lấy được mẫu (mọi hạt loại này bị che): ${thieu.join(', ')}` : '') + (arg.mauKhac ? ' (đã so mode kia)' : '') + (view.nguonMau ? ` [${view.nguonMau}]` : '') : 'cảnh không có hạt lấy mẫu được');
      },
      /* H12 sân khấu khoa học: không vật nào ngoài mô hình và chú thích khoa học */
      H12: () => {
        const v = view.vatSan ? view.vatSan() : null, loi = v ? doH12(v, canh.kieu, { khoanh: !!canh.khoanh }) : [];
        dong('H12', 'Sân khấu chỉ có mô hình và chú thích khoa học (không nền, đế, tường, khay, vật trang trí)', v ? !loi.length : null,
          v ? (loi.length ? 'vật lạ: ' + loi.slice(0, 6).join(', ') : `${v.length} vật, đều thuộc mô hình hoặc chú thích`) : 'bộ vẽ không có vatSan()');
      },
      /* H15 vật thao tác chỉ hiện khi dùng (mục 4.8) */
      H15: () => {
        const v = view.vatSan ? view.vatSan() : null, loi = v ? doH15(v, canh.vatTT || []) : [], n = (canh.vatTT || []).filter((x) => (x.vai || 'vat_thao_tac') === 'vat_thao_tac').length;
        dong('H15', 'Vật thao tác chỉ hiện khi đang dùng, có vai vat_thao_tac', v ? !loi.length : null, v ? (loi.join('; ') || (n ? `${[...new Set((canh.vatTT || []).filter((x) => (x.vai || 'vat_thao_tac') === 'vat_thao_tac').map((x) => x.kieu))].join(', ')} đang dùng, đều có vai` : 'cảnh không dùng vật, 0 vật thao tác trên sân khấu')) : 'bộ vẽ không có vatSan()');
      },
      /* H14 bốn vùng (mục 4.7): đủ vùng, không chồng nhau, vòng kính ở tâm sân khấu; so khung với mode kia (Lead đưa { vungKhac } đo ở mode kia, cùng màn, cùng cỡ) ±2 % */
      H14: () => {
        if (!N.bonVung) return chuaDo('H14', 'Thiếu bộ đo bốn vùng');
        {
          const b = N.bonVung.hop(), loi = [], W = b.W, H = b.H;
          for (const k of ['dai', 'vong', 'ket']) if (!b[k]) loi.push(`thiếu vùng ${k}`);
          const dai = N.bonVung.thanh || N.bonVung.dai;
          if (dai && dai.scrollWidth > dai.clientWidth + 1) loi.push('dải thẻ hạt bị cắt');
          if (N.cotCan && !b.cot) loi.push('thiếu cột vật thật'); if (!N.cotCan && b.cot) loi.push('màn không có vật thật mà vẫn có cột');
          loi.push(...hopChong({ dai: b.dai, cot: b.cot, vong: b.vong, ket: b.ket }));
          if (b.vong && !b.khoanh && !b.trucTiep) { const dx = ((b.vong.l + b.vong.r) / 2 - W / 2) / W, dy = ((b.vong.t + b.vong.b) / 2 - H / 2) / H; if (Math.abs(dx) > 0.02 || Math.abs(dy) > 0.02) loi.push(`vòng kính lệch tâm (${(dx * 100).toFixed(1)}, ${(dy * 100).toFixed(1)}) %`); }
          /* khoảnh khắc: ③ = khung vật + bong bóng, nằm giữa cột ② và lề phải (không canh tâm sân khấu); khung thấp: ① lên hàng nút */
          const khac = arg.vungKhac; if (khac) loi.push(...doH14(b, khac, W, H).map((x) => 'so mode kia: ' + x));
          window.__bonVungCuoi = b;
          dong('H14', 'Bốn vùng (thẻ hạt, cột vật thật, vòng kính, kết luận) đủ, không chồng, trùng khung giữa 2D và 3D ±2 %', !loi.length, loi.join('; ') || `đạt${khac ? ' (đã so mode kia)' : ' (chưa có số mode kia để so)'}; vòng ${Math.round(b.vong.r - b.vong.l)} px`);
        }
      },
      /* H16 khoảnh khắc (mục 4.9, TK3 12/12): 0 hạt ngoài bong bóng; bong bóng không chồng vật thật, không chồng nhau; khung thấp bong bóng ≥ 200 px; vật thật đã vẽ */
      H16: () => {
        if (canh.khoanh) {
          const b = N.bonVung ? N.bonVung.hop() : null, hat = view.hatBong ? view.hatBong() : null, H = b ? b.H : innerHeight;
          const r = b && b.khoanh && hat ? doH16(b.khoanh, hat, H) : { loi: ['chưa có bố cục hoặc bộ vẽ không có hatBong()'], ngoai: 0, D: 0 };
          const vatVe = canh.khoanh.vat.cot
            ? Number(!!b?.cot && !!N.bonVung.anhDaVe?.includes(canh.vat))
            : view.vatSan ? view.vatSan().filter((x) => x.loai === 'vat_that').length : 0; if (!vatVe) r.loi.push('chưa vẽ vật thật (GLB / ảnh 2D chưa tải?)');
          window.__h16Cuoi = { ...r, khoanh: b && b.khoanh, vatVe };
          dong('H16', 'Khoảnh khắc: hạt chỉ trong bong bóng, bong bóng không chồng vật thật, khung thấp bong bóng ≥ 200 px, có vật thật', !r.loi.length,
            r.loi.join('; ') || `${hat.length} hạt trong ${b.khoanh.bong.length} bong bóng ⌀ ${Math.round(r.D)} px (${b.khoanh.xep}), ${vatVe} mảnh vật thật`);
        } else dong('H16', 'Khoảnh khắc: hạt chỉ trong bong bóng', null, 'màn không phải khoảnh khắc');
      },
      H17: () => {
        const ten = 'Mô hình chiếm ít nhất 60% chiều cao sân khấu';
        if(N.tinhHuong){
          const el=N.tinhHuong,svg=el.querySelector('svg');
          if(!svg||!svg.clientHeight||!svg.clientWidth)return chuaDo('H17','Chưa thấy hình tình huống');
          const {width,height}=svg.viewBox.baseVal;
          const cao=Math.min(svg.clientHeight,svg.clientWidth*height/width);
          const chu=[...svg.querySelectorAll('text')].filter(node=>{
            const p=node.getBBox();
            return p.x< -1||p.x+p.width>width+1||p.y< -1||p.y+p.height>height+1;
          });
          return dong('H17','Cảnh thực tế vừa khung, chữ nằm trong hình',cao>=Math.min(el.clientHeight*.6,180)&&!chu.length,
            'Cảnh thực tế '+Math.round(cao)+' px'+(chu.length?' · tràn chữ '+chu.map(n=>n.textContent).join(', '):''));
        }
        if (canh.can) return dong('H17',ten,null,'Đang xem cận cảnh. Đo độ phủ toàn cảnh ở đầu và cuối.');
        if (canh.kieu === 'vat' || !canh.hat.length) return dong('H17',ten,null,'Đang xem vật thật');
        const k = view.khungQuay(0);
        const hat = canh.khoanh ? view.hatBong() : k.dia.map(([x,y,r])=>({x,y,r}));
        if (canh.vong?.length) {
          k.bao.slice(0,canh.vong.length).forEach(([x,y,r],i)=>hat.push({x,y,r,mo:canh.vong[i].mo}));
        }
        // Với sơ đồ orbital, đếm cả các điểm mật độ thực vẽ ở lớp phủ.
        if(canh.orbital)for(const v of canh.vung)if(v.chieu)hat.push(v.chieu);
        if(N.trucTiep)for(const e of canh.e||[]){
          const [x,y]=view.chieuDiem(e.p);
          hat.push({x,y,r:view.pxMoiDonVi()*.12,mo:e.mo});
        }
        const Hsan=N.trucTiep ? N.san.clientHeight : k.H;
        const m = doH17(hat,Hsan,N.bonVung?.khoanh?.cuaSo || {l:0,t:0,r:k.W,b:k.H});
        if (!m) return chuaDo('H17','Chưa có hình chiếu');
        dong('H17',ten,m.dat,Math.round(m.cao)+' / '+Hsan+' px ('+(100*m.tiLe).toFixed(1)+'%)');
      },
      /* H11 2D không tô tròn phẳng */
      H11: () => {
        const mau = view.kiemNet ? view.kiemNet() : ve;
        const loi = doH11(mau);
        dong('H11', '2D: mọi hạt vẽ bằng ảnh quả cầu, 0 hạt tô tròn phẳng', loi === null ? null : !loi.length, loi === null ? '3D vẽ lưới cầu: không áp' : loi.join('; ') || `${mau.veCau}/${mau.hat.length} hạt vẽ bằng ảnh cầu`);
      },
      /* H13 chất liệu theo &chat */
      H13: () => {
        const info = view.chatLieu ? view.chatLieu() : null, loi = doH13(info), dt = view.doTia ? view.doTia() : null;
        dong('H13', 'Chất liệu đúng loại theo &chat (nhựa, thuỷ tinh, gốm)', loi === null ? null : !loi.length, loi === null ? 'bộ vẽ không có chatLieu()' : (loi.join('; ') || `${info.chat} (${info.mode})`) + (dt && dt.coPt ? ` · dò tia: ${dt.bat ? 'đang vẽ, ' + dt.mau + ' mẫu' : 'chờ đứng yên'}${dt.ms64 ? ', 64 mẫu sau ' + dt.ms64 + ' ms' : ''}` : dt && dt.loi ? ' · ' + dt.loi : ''));
      },
      /* H9 kiểu màn */
      H9: () => {
        if (N.traLoiChinh != null) {
          const ok = !!N.traLoiChinh && [...document.querySelectorAll('.mx-gp')].some(el =>
            el.getClientRects().length && el.textContent.trim() === N.traLoiChinh);
          dong('H9a', 'Hiện câu trả lời cho câu hỏi chính', ok, ok ? 'đạt' : 'thiếu câu trả lời trong phần Giải thích');
        }
        dong('H9', 'Khung tự kiểm mix.js không báo đỏ (L4)', !document.querySelector('.mx-loi'), document.querySelector('.mx-loi') ? document.querySelector('.mx-loi').textContent : 'đạt');
      },
      /* bảng dữ liệu (L1, L7) */
      L1: () => {
        if (N.bang) dong('L1', 'Bảng dữ liệu hạt hợp lệ, nguồn đúng nhãn', !N.bang.length, N.bang.join('; ') || 'đạt');
      },
    };
    await Promise.all(Object.entries(phep).filter(([ma]) => (ma !== 'H8' || fps) && (ma !== 'L1' || N.bang))
      .map(([ma, ham]) => doTungMuc(ma, ham)));
    const thuTu = ma => ma === 'L1' ? 18 : Number(ma.slice(1));
    out.sort((a, b) => thuTu(a.ma) - thuTu(b.ma));
    out.loi = loiKhongDo;
    window.__loiHatCuoi = loiKhongDo;
    console.table(out.map((x) => ({ ma: x.ma, dat: x.dat === null ? 'chưa kiểm' : x.dat ? 'Đạt' : 'Cần sửa', viec: x.viec, chiTiet: x.chiTiet })));
    return out;
  };
}

function tatCaChu(N) {
  const chip = window.__kiemChuCanh ? Object.values(window.__kiemChuCanh).flatMap((v) => v.nhan.map((n) => n.s)) : [];
  return [(N.san && N.san.textContent) || '', ...(N.chu || []).map((e) => e.textContent), ...chip, ...(N.canh.chip || []).map((c) => c.s)].join(' \n ');
}
/* chữ có số cần soát nguồn: nhãn trên cảnh (trừ số đếm 1–8 đánh trên ion), thước cỡ, ô số của bài */
function soTrenMan(N) {
  const chip = (N.canh.chip || []).filter((c) => !c.tren).map((c) => c.s);
  const dong=N.canh.soDong;
  const chu=(N.chu||[]).map(el=>el===N.nhanDong&&dong&&el.textContent===dong.chu?dong.canKiem:el.textContent);
  return [...chip, ...chu, N.thuoc ? N.thuoc.el.dataset.chu || '' : ''].join(' \n ');
}
function doNhip(ms) {
  return new Promise((ok, fail) => {
    let n = 0, t0, id;
    const timer = setTimeout(() => {
      cancelAnimationFrame(id);
      fail(Error('Không nhận đủ khung hình trong thời gian đo'));
    }, ms + 3000);
    function frame(t) {
      if (t0 === undefined) t0 = t;
      else n++;
      if (t - t0 < ms) id = requestAnimationFrame(frame);
      else { clearTimeout(timer); ok(n * 1000 / (t - t0)); }
    }
    id = requestAnimationFrame(frame);
  });
}
