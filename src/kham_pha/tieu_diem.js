/* Tiêu điểm của từng giai đoạn (DEFINE_LAB_KHAM_PHA_3D mục 5a). Thuần, không phụ thuộc Three.js, không biết vật là gì: chỉ đọc giai_doan[].tieu_diem trong vat.json.
   Một giai đoạn có một hoặc nhiều cảnh nối tiếp. Mỗi cảnh: manh[], huong[3], khoang_cach, lop_mo[], mat_cat?, khoanh_khac, chu_thich[]; cảnh sau khai thêm `tu`;
   cảnh đầu có thể khai `phat_tu` (bắt đầu sớm hơn giai đoạn, ví dụ bugi đánh lửa trước điểm chết trên).
   Vật chạy theo cảnh (giai_doan[] có `dat` thay cho `tu`, `den`): mỗi giai đoạn một cảnh, không phụ thuộc u; `bo_qua_luot` để cảnh không nằm trong lượt "Xem từng …".
   Cùng u và cùng chế độ thì luôn ra cùng một cách trộn cảnh, nên máy quay ở cùng một góc. */

const muot = (x) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };

export function taoTieuDiem(giaiDoan = [], chuKy = 0) {
  const canh = [];
  giaiDoan.forEach((g, ky) => {
    const ds = [].concat(g.tieu_diem ?? []);
    ds.forEach((c, i) => canh.push({ ...c, ky, thu: i, tu: i ? c.tu : c.phat_tu ?? g.tu, den: ds[i + 1]?.tu ?? g.den }));
  });
  /* cảnh cuối của giai đoạn trước nhường chỗ khi cảnh sau vào sớm */
  canh.forEach((c, i) => { const s = canh[i + 1]; if (s && c.den > s.tu) c.den = s.tu; });
  const cua = (ky) => canh.filter((c) => c.ky === ky);
  const co = canh.length > 0 && giaiDoan.every((g, i) => cua(i).length > 0);
  const chuan = (u) => (chuKy ? ((u % chuKy) + chuKy) % chuKy : u);

  /* khoảng u phát lặp khi đang xem riêng một giai đoạn */
  const khoangPhat = (ky) => { const ds = cua(ky); return ds.length ? [ds[0].tu, ds[ds.length - 1].den] : [giaiDoan[ky].tu, giaiDoan[ky].den]; };

  /* trộn hai cảnh quanh mốc nối: [{ canh, k }], tổng k = 1. ky = null: cả chu kì, nối vòng từ cảnh cuối về cảnh đầu.
     rong: nửa bề rộng đoạn lướt; bac = true (giảm chuyển động): đổi hẳn tại mốc, không lướt */
  function tai(u, { ky = null, rong = 14, bac = false } = {}) {
    const ds = ky === null ? canh : cua(ky); if (!ds.length) return [];
    if (ds[0].tu === undefined) return ky === null ? [] : [{ canh: ds[0], k: 1 }];
    const vong = ky === null && ds.length > 1, w = chuan(u);
    let i = ds.findIndex((c) => w >= c.tu && w < c.den);
    if (i < 0) i = w < ds[0].tu ? 0 : ds.length - 1;
    const c = ds[i];
    if (bac || ds.length < 2) return [{ canh: c, k: 1 }];
    const nua = (a, b) => Math.min(rong, (a.den - a.tu) / 2, (b.den - b.tu) / 2);
    const truoc = i ? ds[i - 1] : vong ? ds[ds.length - 1] : null, sau = i < ds.length - 1 ? ds[i + 1] : vong ? ds[0] : null;
    if (truoc) { const n = nua(truoc, c), x = w - c.tu; if (x < n) { const k = muot(0.5 + x / (2 * n)); return [{ canh: truoc, k: 1 - k }, { canh: c, k }]; } }
    if (sau) { const n = nua(c, sau), x = c.den - w; if (x < n) { const k = muot(0.5 - x / (2 * n)); return [{ canh: c, k: 1 - k }, { canh: sau, k }]; } }
    return [{ canh: c, k: 1 }];
  }
  const chinh = (tron) => tron.reduce((a, b) => (b.k > a.k ? b : a), { k: -1, canh: null }).canh;

  /* các bước của "Xem từng giai đoạn": toàn cảnh → từng cảnh → toàn cảnh */
  const buoc = [{ toan: true }, ...canh.filter((c) => !c.bo_qua_luot).map((c) => ({ canh: c })), { toan: true, cuoi: true }];
  return { canh, cua, co, khoangPhat, tai, chinh, buoc };
}

/* Trộn tư thế máy quay { huong[3], tam[3], kc }: hướng theo cung, khoảng cách theo tỉ lệ (lùi ra và tiến vào đều tay) */
export function tronTuThe(a, b, k) {
  if (k <= 0) return { huong: [...a.huong], tam: [...a.tam], kc: a.kc };
  if (k >= 1) return { huong: [...b.huong], tam: [...b.tam], kc: b.kc };
  const cos = Math.max(-1, Math.min(1, a.huong[0] * b.huong[0] + a.huong[1] * b.huong[1] + a.huong[2] * b.huong[2]));
  const g = Math.acos(cos), s = Math.sin(g);
  const p = s < 1e-4 ? 1 - k : Math.sin((1 - k) * g) / s, q = s < 1e-4 ? k : Math.sin(k * g) / s;
  const h = [0, 1, 2].map((i) => a.huong[i] * p + b.huong[i] * q), d = Math.hypot(...h) || 1;
  return { huong: h.map((v) => v / d), tam: [0, 1, 2].map((i) => a.tam[i] + (b.tam[i] - a.tam[i]) * k), kc: a.kc * (b.kc / a.kc) ** k };
}

export const nhip = muot;
