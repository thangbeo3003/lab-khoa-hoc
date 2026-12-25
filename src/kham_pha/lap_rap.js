/* Tách rời theo cây lắp ráp (thuần, không phụ thuộc Three.js): mảnh con rời mảnh cha theo `huong_tach`, xa `khoang_tach` mm,
   lần lượt theo `bac` (bậc 1 tháo trước). Con đi theo cha. t từ 0 (lắp kín) tới 1 (tách hết). */

export function taoLapRap(manh, soBac) {
  const theoId = new Map(manh.map((m) => [m.id, m]));
  const rong = Math.min(1, 1.9 / soBac); /* mỗi bậc chiếm một đoạn của thanh kéo, gối lên bậc sau */
  const buoc = soBac > 1 ? (1 - rong) / (soBac - 1) : 0;
  const muot = (x) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };
  const phan = (bac, t) => (bac ? muot((t - (bac - 1) * buoc) / rong) : 0);

  function doLech(id, t) {
    const v = [0, 0, 0];
    for (let m = theoId.get(id), n = 0; m && n < 20; m = theoId.get(m.cha), n++) {
      if (!m.huong_tach) continue;
      const d = Math.hypot(...m.huong_tach) || 1, k = m.khoang_tach * phan(m.bac, t) / d;
      for (let i = 0; i < 3; i++) v[i] += m.huong_tach[i] * k;
    }
    return v;
  }
  /* bậc đang tháo ở vị trí t, để ghi chữ cạnh thanh kéo */
  const bacO = (t) => (t <= 0 ? 0 : Math.min(soBac, 1 + Math.floor(Math.max(0, t - rong * 0.35) / Math.max(buoc, 1e-6))));
  return { doLech, bacO, theoId };
}

/* Các cặp hộp bao chồng nhau. hop: Map id → {min:[3], max:[3]}; ho: độ chồng cho phép */
export function capChong(hop, ho = 0) {
  const ds = [...hop], out = [];
  for (let i = 0; i < ds.length; i++) for (let j = i + 1; j < ds.length; j++) {
    const [a, A] = ds[i], [b, B] = ds[j];
    let sau = Infinity;
    for (let k = 0; k < 3; k++) sau = Math.min(sau, A.max[k] - B.min[k], B.max[k] - A.min[k]);
    if (sau > ho) out.push({ a, b, sau: Math.round(sau * 10) / 10 });
  }
  return out;
}
