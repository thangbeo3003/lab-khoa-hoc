/* MÁY KIỂM MÀN NHÀ MÁY (sa bàn ở phần Vận dụng, LOGIC_FINAL_SA_BAN mục 8b). Tách khỏi kit/man_sa_ban.js ngày 24/12 để bài 12-02 (tệp riêng) dùng cùng một máy.
   kiemCheNhaMay: E12, phần hộp của từng món có thẻ bị tấm nổi che (chip câu hỏi, cụm nút, ô so, ô dự đoán, nút góc, dòng chú); kèm lời nhắc đang hiện có chạm tấm nào không.
   kiemNhaMayDayDu: E13 (màu khung đang vẽ) + E14 + E12 + G6 + G8, đo ở khung toàn cảnh vào bài; k là kết quả __kiemNhaMay() đã gồm kiemCheNhaMay. */
export function kiemCheNhaMay(host, sanKhau, gocBox, rs, w, hh) {
  const s = host.getBoundingClientRect(), hop = (e) => { const r = e.getBoundingClientRect(); return { l: r.left - s.left, t: r.top - s.top, r: r.right - s.left, b: r.bottom - s.top, w: r.width }; };
  const hien = (e) => e.offsetWidth && getComputedStyle(e).visibility !== 'hidden';
  const tam = [...sanKhau.querySelectorAll('.mx-chip, .lk-modes, .lk-zm, .mx-so, .mx-luot, [data-ne]')].filter(hien).flatMap((e) => (e === gocBox ? [...e.children].filter(hien) : [e]).map((x) => ({ ten: e.dataset.ne || e.className.split(' ')[0], ...hop(x) })));
  const che = [];
  for (const m of rs) { const dt = Math.max(1, (Math.min(w, m.r) - Math.max(0, m.l)) * (Math.min(hh, m.b) - Math.max(0, m.t))); for (const t of tam) { const g = Math.max(0, Math.min(m.r, t.r) - Math.max(m.l, t.l)) * Math.max(0, Math.min(m.b, t.b) - Math.max(m.t, t.t)); if (g > 0) che.push({ mon: m.id, tam: t.ten, pc: Math.round((g / dt) * 100) }); } }
  const to = sanKhau.querySelector(':scope > .lk-toast:not([hidden])'), tr = to && hien(to) ? hop(to) : null;
  const loiNhacCham = tr ? tam.filter((t) => Math.min(t.r, tr.r) - Math.max(t.l, tr.l) > 1 && Math.min(t.b, tr.b) - Math.max(t.t, tr.t) > 1).map((t) => t.ten) : [];
  return { che, loiNhac: tr ? [Math.round(tr.l), Math.round(tr.t), Math.round(tr.w)] : null, loiNhacCham };
}

export async function kiemNhaMayDayDu(host, stage, k) {
  const M = await import('./do_mau.js'), cv = host.querySelector('canvas');
  stage.advance(0.001); /* vẽ một khung rồi đọc ngay trong cùng nhịp (khung WebGL bị xoá sau khi trình duyệt ghép hình) */
  const o = document.createElement('canvas'); o.width = 240; o.height = Math.max(1, Math.round((240 * cv.height) / cv.width)); const c = o.getContext('2d', { willReadFrequently: true }); c.drawImage(cv, 0, 0, o.width, o.height);
  const m = M.demMau(c.getImageData(0, 0, o.width, o.height).data), cham = m ? M.chamMau(m).filter((x) => x.ma.startsWith('E13')) : [];
  const hep = window.innerWidth < 1000, loi = [
  ...cham.filter((x) => !x.dat).map((x) => `${x.ma} ${x.ten}: ${x.gia} (mốc ${x.moc})`),
  !(k.beNgang >= 0.5 || k.beCao >= 0.4) && `E14 thiết bị ${Math.round(k.beNgang * 100)} % × ${Math.round(k.beCao * 100)} %`,
  k.tranMep.length && 'E14 tràn mép: ' + k.tranMep.join(', '),
  ...k.che.filter((x) => x.pc > 12).map((x) => `E12 ${x.tam} che ${x.mon} ${x.pc} %`),
  k.loiNhacCham.length && 'E12b lời nhắc chạm ' + k.loiNhacCham.join(', '),
  k.tamGiac > 250000 && 'G6 tam giác ' + k.tamGiac, k.luotVe > 300 && 'G6 lượt vẽ ' + k.luotVe,
  hep && window.innerHeight >= 820 && k.khung[1] < 400 && 'G8 sân khấu cao ' + k.khung[1] + ' px',
  !m && 'E13 khung vẽ trống',
  ].filter(Boolean);
  return { ...k, mau: m && { baoHoaKhung: m.baoHoaKhung, damPc: m.damPc, baoHoaXanhLa: m.baoHoaXanhLa, troiPc: m.troiPc, denPc: m.denPc, sangKhung: m.sangKhung }, loi, dat: !loi.length };
}
