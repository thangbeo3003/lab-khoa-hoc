// TỰ KIỂM "CHỮ GHI TÊN DÀI" (03/12/2026, luật chung: chữ giao diện ghi công thức hoá học như NaBr, Cl₂, không ghi tên dài; LOGIC_FINAL_BAN_THI_NGHIEM mục 2.6).
// Console gõ __kiemTenDai() trên trang bài bất kỳ: soát mọi chữ ĐANG HIỆN (chip, thẻ Hướng dẫn, bảng, thẻ phương trình, nhãn 3D) và chip vẽ trên canvas 2D
// (window.__kiemChuCanh của flat/nhan_so_do.js). Một dòng chữ có tên dài mà KHÔNG có công thức đi kèm là lỗi; có cả hai (chỗ giải nghĩa "magnesium (Mg)") thì được.
// Trả { dat, loi: [{ noi, ten, nen, chu }] }. Không tốn gì khi không gọi. Thêm chất: bổ sung bảng TEN_DAI (tên viết thường → công thức).
export const TEN_DAI = [
  ['sodium thiosulfate', 'Na₂S₂O₃'], ['sulfuric acid', 'H₂SO₄'], ['hydrochloric acid', 'HCl'], ['hydrogen peroxide', 'H₂O₂'], ['manganese dioxide', 'MnO₂'],
  ['magnesium', 'Mg'], ['calcium carbonate', 'CaCO₃'], ['sodium chloride', 'NaCl'], ['sodium bromide', 'NaBr'], ['potassium iodide', 'KI'], ['sodium hydroxide', 'NaOH'],
  ['silver nitrate', 'AgNO₃'], ['carbon dioxide', 'CO₂'], ['sulfur dioxide', 'SO₂'], ['potassium permanganate', 'KMnO₄'], /* không đưa tên bài (ammonia) vào: tên bài ở tiêu đề là chỗ giải nghĩa */
  ['natri thiosunfat', 'Na₂S₂O₃'], ['axit sunfuric', 'H₂SO₄'], ['axit clohiđric', 'HCl'], ['axit clohidric', 'HCl'],
];

export function kiemTenDai(doc = document) {
  const loi = [], seen = new Set();
  const xet = (txt, noi) => {
    const t = String(txt || '').toLowerCase(); if (!t) return;
    TEN_DAI.forEach(([ten, ct]) => {
      if (!t.includes(ten) || txt.includes(ct)) return;
      const k = noi + '|' + ten + '|' + t.slice(0, 60); if (seen.has(k)) return; seen.add(k);
      loi.push({ noi, ten, nen: ct, chu: String(txt).replace(/\s+/g, ' ').trim().slice(0, 140) });
    });
  };
  const w = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const el = n.parentElement; if (!el || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(el.tagName) || !el.getClientRects().length) continue;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || +cs.opacity === 0) continue;
    xet(n.nodeValue, (el.className && String(el.className).split(' ')[0]) || el.tagName.toLowerCase());
  }
  Object.entries(globalThis.__kiemChuCanh || {}).forEach(([canh, v]) => (v.nhan || []).forEach((q) => xet(q.s, 'chip 2D ' + canh)));
  return { dat: !loi.length, loi };
}
globalThis.__kiemTenDai = () => kiemTenDai(document);
