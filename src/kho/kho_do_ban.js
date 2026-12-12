// KHO ĐỒ DẠNG BÀN (F12, 06/12; chủ: "vậy làm kho đồ đi"). Mỗi nhóm món một bàn thật, dựng bằng ĐÚNG bộ máy 2D (flat/labset2d.js) và 3D (kit/labset.js),
// cùng khung kệ + cụm rửa như bài thật (kit/khuon_ban.js). Dùng để soát một lần mọi món: ảnh 2D cạnh khối 3D, cùng nền, cùng cỡ khung; máy so màu và độ sáng
// từng món (tools/kho_do.py). Món mới phải có mặt ở đây và đạt trước khi đề được dùng (FINAL F12). Không phải bài học, không có việc, không chấm.
import { KE, SINK, WASH, WASTE, rinse, giaOng, hole, banChuanDo, banDienPhan, banPin, banCotIon, banNgonLua, banLapBo } from '../kit/khuon_ban.js';
import { BAN_NGUYEN_TU } from './kho_nguyen_tu.js'; /* BM_05 (CHEM10-07): Thomson + Rutherford */

const MAU_XANH = '#8fc3e6';

/* mỗi bàn: id, name, items (cùng cú pháp giáo án); món nào trong nhóm cần soát ghi ở mon */
export const BAN_KHO = [
  {
    id: 'ong', name: 'Ống nghiệm, giá, lọ trên kệ', mon: ['tube', 'rack', 'dropper', 'bottle', 'jar', 'ke'],
    items: [
      KE,
      giaOng('ong'),
      { id: 't1', kind: 'tube', at: hole(0, 1), tag: 'Ống · rỗng', lop: 'giua', tram: 'ong' },
      { id: 't2', kind: 'tube', at: hole(0, 3), tag: 'Ống · CuSO₄', lop: 'giua', tram: 'ong' },
      { id: 'd1', kind: 'dropper', at: [-2.9, -0.85], opts: { title: 'NaOH', sub: '1 M', name: 'Sodium hydroxide', pip: true }, tag: 'NaOH 1 M', lop: 'sau', tram: 'mau' },
      { id: 'd2', kind: 'dropper', at: [-2.2, -0.85], opts: { title: 'PP', name: 'Phenolphthalein', pip: true, clear: true }, tag: 'PP', lop: 'sau', tram: 'mau' },
      { id: 'b1', kind: 'bottle', at: [-1.5, -0.85], opts: { title: 'HCl', sub: '0,1 M', name: 'Hydrochloric acid' }, tag: 'HCl 0,1 M', lop: 'sau', tram: 'mau' },
      { id: 'j1', kind: 'jar', at: [-0.8, -0.85], opts: { title: 'Na₂CO₃', sub: 'rắn', name: 'Sodium carbonate', content: 0xf2f2ee }, tag: 'Na₂CO₃ rắn', lop: 'sau', tram: 'mau' },
      SINK, WASH, WASTE,
    ],
    init(B) { if (B.vessel.t2) { B.vessel.t2.setFill(0.3); if (B.vessel.t2.tint) B.vessel.t2.tint(MAU_XANH, 1); } },
  },
  {
    id: 'coc', name: 'Cốc, cốc xốp, bát sứ', mon: ['beaker', 'foamcup', 'bowl'],
    items: [
      { id: 'cA', kind: 'beaker', at: [-1.2, 0.05], opts: { h: 1.0, fill: 0, khoi: true, vessel: true, cap: 250 }, tag: 'Cốc 250 mL', lop: 'giua', tram: 'a' },
      { id: 'cB', kind: 'beaker', at: [0, 0.05], opts: { h: 1.25, fill: 0, khoi: true, vessel: true, cap: 500 }, tag: 'Cốc 500 mL', lop: 'giua', tram: 'b' },
      { id: 'xop', kind: 'foamcup', at: [1.2, 0.05], tag: 'Cốc xốp', lop: 'giua', tram: 'c' },
      { id: 'bat', kind: 'bowl', at: [2.2, 0.05], tag: 'Bát sứ', lop: 'giua', tram: 'd' },
      SINK, WASH, WASTE,
    ],
    init(B) { if (B.vessel.cA) B.vessel.cA.setFill(B.vessel.cA.fillOf ? B.vessel.cA.fillOf(100) : 0.4); },
  },
  {
    id: 'nho', name: 'Đồ nhỏ phía trước: đồng hồ, nhiệt kế, đũa, thìa, đĩa, kẹp', mon: ['timer', 'thermo', 'rod', 'spatula', 'dish', 'tongs'],
    items: [
      KE,
      giaOng('ong'),
      { id: 't1', kind: 'tube', at: hole(0, 1), tag: 'Ống · H₂O', lop: 'giua', tram: 'ong' },
      { id: 'th1', kind: 'thermo', in: 't1', at: [0.02, 0.12, 0] },
      { id: 'd1', kind: 'dropper', at: [-2.9, -0.85], opts: { title: 'HCl', sub: '1 M', name: 'Hydrochloric acid', pip: true }, tag: 'HCl 1 M', lop: 'sau', tram: 'mau' },
      { id: 'dia', kind: 'dish', at: [-0.5, 1.3], opts: { chem: 'Mg', n: 2 }, tag: 'Mg · 2 đoạn', lop: 'truoc' },
      { id: 'kep', kind: 'tongs', at: [-0.9, 1.5], tag: 'Kẹp gắp', lop: 'truoc' },
      { id: 'thia', kind: 'spatula', at: [1.25, 1.55], ry: Math.PI - 0.12, tag: 'Thìa xúc', lop: 'truoc' },
      { id: 'dua', kind: 'rod', at: [-1.4, 1.15], tag: 'Đũa thuỷ tinh', lop: 'truoc' },
      { id: 'timer', kind: 'timer', at: [0.6, 1.1], tag: 'Đồng hồ', lop: 'truoc', tram: 'ong' },
      SINK, WASH, WASTE,
    ],
    init(B) { if (B.vessel.t1) B.vessel.t1.setFill(0.4); if (B.temp) B.temp('th1', 25); },
  },
  {
    id: 'dun', name: 'Đun: giá kẹp, đèn cồn, bếp điện, bình tam giác', mon: ['clamp', 'lamp', 'hotplate', 'flask', 'xpaper'],
    items: [
      KE,
      { id: 'pRef', kind: 'xpaper', at: [-1.6, 0.05], opts: { s: 1.12 }, lop: 'giua', tram: 'ref' },
      { id: 'ref', kind: 'flask', at: [-1.6, 0.012, 0.05], tag: 'Bình tam giác', lop: 'giua', tram: 'ref' },
      { id: 'clamp', kind: 'clamp', at: [0.2, 0.2], opts: { y: 2.6 }, lop: 'giua', tram: 'exp' },
      { id: 'exp', kind: 'tube', at: [0.2, 1.42, 0.2], tag: 'Ống trên giá kẹp', pick: false, fixed: true, lop: 'giua', tram: 'exp' },
      { id: 'lamp', kind: 'lamp', at: [0.2, 0.2], tag: 'Đèn cồn', lop: 'giua', tram: 'exp' },
      { id: 'plate', kind: 'hotplate', at: [1.8, 0.05], tag: 'Bếp điện', lop: 'giua', tram: 'bep' },
      { id: 'd1', kind: 'dropper', at: [-2.9, -0.85], opts: { title: 'Na₂S₂O₃', sub: '0,1 M', name: 'Sodium thiosulfate' }, tag: 'Na₂S₂O₃ 0,1 M', lop: 'sau', tram: 'mau' },
      SINK, WASH, WASTE,
    ],
    init(B) { if (B.vessel.ref) B.vessel.ref.setFill(0.5); if (B.vessel.exp) B.vessel.exp.setFill(0.3); },
  },
  {
    id: 'tu', name: 'Tủ hút trùm trạm', mon: ['hood'],
    items: [
      KE,
      { id: 'hood', kind: 'hood', at: [0, -0.55], opts: { w: 8.0, d: 3.3, h: 4.7 }, tag: 'Tủ hút · quạt tắt', lop: 'sau' },
      giaOng('ong'),
      { id: 't1', kind: 'tube', at: hole(0, 1), tag: 'Ống · đối chứng', lop: 'giua', tram: 'ong' },
      { id: 't2', kind: 'tube', at: hole(0, 3), tag: 'Ống · thí nghiệm', lop: 'giua', tram: 'ong' },
      { id: 'd1', kind: 'dropper', at: [-2.9, -0.85], opts: { title: 'H₂SO₄', sub: '98 %', name: 'Sulfuric acid', pip: true }, tag: 'H₂SO₄ 98 %', lop: 'sau', tram: 'mau' },
      { id: 'timer', kind: 'timer', at: [0.6, 1.1], tag: 'Đồng hồ', lop: 'truoc', tram: 'ong' },
      SINK, WASH, WASTE,
    ],
  },
  /* 7b (06/12, đợt 06): họ chuẩn độ, mạch điện hoá, món lẻ. Đạt KD1 ở 1440 và 850 trước khi bài của họ sang pha 2 */
  {
    id: 'chuando', name: 'Chuẩn độ: buret, giá kẹp, bình tam giác, pipette', mon: ['buret', 'clamp', 'flask', 'xpaper', 'pipette'],
    items: [
      KE,
      ...banChuanDo({ x: 0 }),
      { id: 'hcl', kind: 'bottle', at: [-2.9, -0.85], opts: { title: 'HCl', sub: '0,100 M', name: 'Hydrochloric acid' }, tag: 'HCl 0,100 M', lop: 'sau', tram: 'thu' },
      { id: 'naoh', kind: 'bottle', at: [-2.2, -0.85], opts: { title: 'NaOH', sub: 'mẫu', name: 'Sodium hydroxide' }, tag: 'NaOH · mẫu', lop: 'sau', tram: 'mau' },
      SINK, WASH, WASTE,
    ],
    init(B) { const v = B.vessel; if (v.buret) v.buret.setFill(v.buret.fillOf(20)); if (v.flask) { v.flask.setFill(v.flask.fillOf(10)); v.flask.tint('#e0489a', 0.7); } if (v.cup) v.cup.setFill(v.cup.fillOf(30)); B.tag('buret', 'Buret 25 mL · V đầu 5,00 mL'); },
  },
  {
    id: 'machdien', name: 'Mạch điện hoá: nguồn, bình điện phân, pin hai cốc, vôn kế, dây', mon: ['power', 'cell', 'electrode', 'wire', 'meter', 'saltbridge'],
    items: [
      ...banDienPhan({ x: -1.6, chatK: 'C', chatA: 'C', mang: true, tagCell: 'Bình điện phân · CuSO₄' }),
      ...banPin({ x: 1.6 }).map((it) => ({ ...it, id: 'p' + it.id, ...(it.in ? { in: 'p' + it.in } : {}), ...(it.opts && it.opts.tu ? { opts: { ...it.opts, tu: 'p' + it.opts.tu, den: 'p' + it.opts.den } } : {}) })),
      SINK, WASH, WASTE,
    ],
    init(B) { const v = B.vessel; ['cell', 'pcA', 'pcK'].forEach((id) => { if (v[id]) v[id].setFill(v[id].fillOf(170)); }); if (v.cell) v.cell.tint('#3d8fd6', 0.6); if (v.pcK) v.pcK.tint('#3d8fd6', 0.6); Object.keys(B.noi || {}).forEach((id) => { B.noi[id] = 1; }); B.switch('power', true); B.doc('power', 0.5, 'A'); B.doc('pvk', 1.1, 'V'); B.coat('eK', 0.5, '#b34a2a'); },
  },
  {
    id: 'g5', name: 'Cột trao đổi ion, quả chanh, LED', mon: ['ioncolumn', 'fruit', 'led'],
    items: [
      ...banCotIon({ x: -1.2 }),
      { id: 'chanh', kind: 'fruit', at: [1.0, 0.05], tag: 'Chanh', lop: 'giua', tram: 'chanh' },
      { id: 'zn', kind: 'electrode', in: 'chanh', at: [0, 0.1, 0], opts: { chat: 'Zn' }, tag: 'Zn' },
      { id: 'cu', kind: 'electrode', in: 'chanh', at: [0, 0.1, 0], opts: { chat: 'Cu' }, tag: 'Cu' },
      { id: 'led', kind: 'led', at: [2.2, 0.05], tag: 'LED', lop: 'giua', tram: 'chanh' },
      { id: 'w1', kind: 'wire', opts: { tu: 'led', den: 'cu', mau: 'do' } },
      { id: 'w2', kind: 'wire', opts: { tu: 'led', den: 'zn', mau: 'den' } },
      SINK, WASH, WASTE,
    ],
    init(B) { const v = B.vessel; if (v.cot) v.cot.setFill(v.cot.fillOf(30)); if (v.hung) v.hung.setFill(v.hung.fillOf(20)); Object.keys(B.noi || {}).forEach((id) => { B.noi[id] = 1; }); B.switch('led', true); },
  },
  /* đợt 07 (FINAL 7b G3, G4, G5) */
  {
    id: 'ngonlua', name: 'Ngọn lửa: đèn khí, dây Pt, kính quang phổ, kính cobalt, muôi đốt, bình thu khí', mon: ['burner', 'loop', 'spectroscope', 'cobalt', 'deflag', 'gasjar'],
    items: [
      KE,
      ...banNgonLua({ x: 0, muoi: true }),
      { id: 'nacl', kind: 'bottle', at: [-2.9, -0.85], opts: { title: 'NaCl', sub: 'mẫu', name: 'Sodium chloride' }, tag: 'NaCl', lop: 'sau', tram: 'mau' },
      { id: 'kcl', kind: 'bottle', at: [-2.2, -0.85], opts: { title: 'KCl', sub: 'mẫu', name: 'Potassium chloride' }, tag: 'KCl', lop: 'sau', tram: 'mau' },
      { id: 'luuhuynh', kind: 'jar', at: [-1.5, -0.85], opts: { title: 'S', sub: 'bột', name: 'Sulfur' }, tag: 'S · bột', lop: 'sau', tram: 'mau' },
      SINK, WASH, WASTE,
    ],
    init(B) { const v = B.vessel; if (v.cocHCl) { v.cocHCl.setFill(v.cocHCl.fillOf(50)); } B.ngonLua('den', 1); B.den07.den = true; B.tag('den', 'Đèn khí · lửa xanh'); },
  },
  {
    id: 'lapbo', name: 'Bộ lắp: bếp, bình cất, giá kẹp, sinh hàn, bình hứng, phễu chiết', mon: ['hotplate', 'sideflask', 'clamp', 'condenser', 'flask', 'sepfunnel'],
    items: [
      ...banLapBo({ x: -0.8, chiet: true }),
      SINK, WASH, WASTE,
    ],
    init(B) { const v = B.vessel; if (v.binhCat) { v.binhCat.setFill(v.binhCat.fillOf(120)); v.binhCat.tint('#c98a3a', 0.5); } if (v.binhHung) v.binhHung.setFill(0); if (v.pheu) { v.pheu.setFill(v.pheu.fillOf(80)); v.pheu.look('#f2c14e', 0.6); v.pheu.layer(0.45, '#e8eef2', 0.4); } if (v.cocHung) v.cocHung.setFill(0); B.nuoc('sinhHan', true); },
  },
  {
    id: 'g5b', name: 'Kim loại nổi: chậu nước, Na, Mg', mon: ['trough', 'dish'],
    items: [
      { id: 'chau', kind: 'trough', at: [0, 0.05], opts: { cap: 500 }, tag: 'Chậu nước', lop: 'giua', tram: 'g5' },
      { id: 'diaNa', kind: 'dish', at: [-1.6, 1.3], opts: { chem: 'Na', n: 1 }, tag: 'Na', lop: 'truoc' },
      { id: 'diaMg', kind: 'dish', at: [1.6, 1.3], opts: { chem: 'Mg', n: 2 }, tag: 'Mg', lop: 'truoc' },
      SINK, WASH, WASTE,
    ],
    init(B) { const v = B.vessel; if (v.chau) { v.chau.setFill(v.chau.fillOf(380)); v.chau.vatNoi(1, '#d8dde3'); } },
  },
  /* BM_04 (mục 21, Nhóm K): bàn thử alcohol (dây Cu xoắn 3 màu, đốt trên đèn cồn, nhúng đổi màu theo bậc, Na chìm trong alcohol + Làm lại gắp Na dư, nhiệt kế nhúng chất lỏng 170 °C, lắp bình rửa nối ống dẫn tới ống Br₂) */
  {
    id: 'alcohol', name: 'Alcohol (11-40): dây Cu xoắn, đèn cồn, Na chìm, tách nước 170 °C', mon: ['loop', 'lamp', 'sideflask', 'thermo', 'gaswash', 'hotplate', 'dish', 'tongs'],
    pipesOff: true,
    pipes: [['flask', 'washer'], ['washer', 'tBr']],
    rinse: rinse(200),
    items: [
      KE,
      { id: 'cuWire', kind: 'loop', at: [0, 0], opts: { chat: 'Cu' }, tag: 'Dây Cu xoắn · đỏ đồng', lop: 'giua', tram: 'cuo' },
      { id: 'lamp', kind: 'lamp', at: [1, 0], tag: 'Đèn cồn · tắt', lop: 'giua', tram: 'cuo' },
      giaOng('ong', 2),
      { id: 'tAlc3', kind: 'tube', at: hole(2, 0), tag: 'Bậc III · 2,0 mL', lop: 'giua', tram: 'ong' },
      { id: 'tAlc1', kind: 'tube', at: hole(2, 2), tag: 'Bậc I · 2,0 mL', lop: 'giua', tram: 'ong' },
      { id: 'tBr', kind: 'tube', at: hole(2, 4), tag: 'Nước Br₂ · 2,0 mL', lop: 'giua', tram: 'ong' },
      { id: 'plate', kind: 'hotplate', at: [3, 0], tag: 'Bếp điện · tắt', lop: 'giua', tram: 'bo' },
      { id: 'clamp', kind: 'clamp', at: [3, 0], opts: { y: 2.6 }, lop: 'giua', tram: 'bo' },
      { id: 'flask', kind: 'sideflask', at: [3, 0], opts: { vessel: true, cap: 100, kin: true }, tag: 'Bình cầu · C₄H₉OH + H₂SO₄', lop: 'giua', tram: 'bo' },
      { id: 'thTach', kind: 'thermo', in: 'flask', at: [0, 0.12, 0] },
      { id: 'washer', kind: 'gaswash', at: [0, 0], opts: { cap: 100, fill: 0.5 }, tag: 'Bình rửa NaOH · chưa lắp', lop: 'truoc' },
      { id: 'dNa', kind: 'dish', at: [1, 0], opts: { chem: 'Na', n: 1 }, tag: 'Na · 1 mẩu', lop: 'truoc' },
      { id: 'tongs', kind: 'tongs', at: [2, 0], tag: 'Kẹp gắp', lop: 'truoc' },
      { id: 'bAlc1', kind: 'dropper', at: [0, 0], opts: { title: 'C₄H₉OH (I)', sub: 'butan-1-ol', name: 'Butan-1-ol', pip: true, clear: true }, tag: 'butan-1-ol · bậc I', lop: 'sau', tram: 'mau' },
      { id: 'bAlc3', kind: 'dropper', at: [1, 0], opts: { title: 'C₄H₉OH (III)', sub: '(CH₃)₃COH', name: '2-Methylpropan-2-ol', pip: true, clear: true }, tag: '(CH₃)₃COH · bậc III', lop: 'sau', tram: 'mau' },
      SINK, WASH, WASTE,
    ],
    init(B) {
      const v = B.vessel;
      if (v.tAlc3) { v.tAlc3.mL(2); v.tAlc3.look('#dcecf5', 0.42); v.tAlc3.klr = 0.8; }
      if (v.tAlc1) { v.tAlc1.mL(0); }
      if (v.tBr) { v.tBr.mL(2); v.tBr.look('#ec8a2b', 0.72); }
      if (v.flask) { v.flask.mL(5); v.flask.look('#dcecf5', 0.44); }
      B.temp('plate', 30); B.temp('thTach', 30); B.flow(0);
    },
    steps: [
      { id: 'layAlc1', role: 'prepare', verb: 'drip', item: 'bAlc1', into: ['tAlc1'], ml: 2, drawMl: 2, drop: '#dcecf5', items: ['bAlc1', 'bAlc3', 'tAlc3', 'tAlc1', 'tBr', 'cuWire', 'lamp', 'plate', 'clamp', 'flask', 'thTach', 'washer', 'dNa', 'tongs'], label: 'Nhỏ 2,0 mL butan-1-ol vào ống bậc I', apply(B) { B.vessel.tAlc1.mL(2); B.vessel.tAlc1.look('#dcecf5', 0.42); } },
      { id: 'thaNa', role: 'prepare', verb: 'drop', tool: 'tongs', pieces: [['dNa', 'tAlc1']], solid: { chem: 'Na' }, label: 'Gắp mẩu Na thả vào ống butan-1-ol (chìm xuống đáy)', apply(B) { B.vessel.tAlc1.bubbles = 0.75; } },
      { id: 'chamDen', role: 'prepare', verb: 'light', item: 'lamp', on: true, label: 'Mở nắp châm đèn cồn' },
      { id: 'dotCu1', role: 'prepare', verb: 'flame', item: 'cuWire', tool: 'lamp', tip: '#25272b', dur: 1.2, label: 'Đốt dây Cu trên đèn cồn phủ CuO đen', apply(B) { B.tag('cuWire', 'Dây Cu · phủ CuO đen'); } },
      { id: 'nhungBac3', role: 'prepare', verb: 'sample', item: 'cuWire', from: 'tAlc3', color: '#25272b', label: 'Nhúng dây CuO vào bậc III (giữ đen)', apply(B) { B.tag('cuWire', 'Dây Cu · vẫn đen'); } },
      { id: 'dotCu2', role: 'prepare', verb: 'flame', item: 'cuWire', tool: 'lamp', tip: '#25272b', dur: 1.2, label: 'Đốt lại dây Cu phủ CuO đen' },
      { id: 'nhungBac1', role: 'prepare', verb: 'sample', item: 'cuWire', from: 'tAlc1', color: '#e06d44', label: 'Nhúng dây CuO vào bậc I (hoá Cu đỏ sáng)', apply(B) { B.tag('cuWire', 'Dây Cu · hoá đỏ sáng'); } },
      { id: 'lapRua', role: 'prepare', verb: 'assemble', item: 'washer', to: 'flask', label: 'Lắp bình rửa NaOH nối ống dẫn sang ống Br₂', apply(B) { B.tag('washer', 'Bình rửa · NaOH 1,0 M'); } },
      { id: 'dun170', role: 'prepare', verb: 'warm', item: 'plate', vessel: 'flask', temp: 170, label: 'Đun hỗn hợp tới 170 °C sục alkene làm mất màu Br₂', apply(B) { B.temp('thTach', 170); B.fizz('washer', 0.5); B.flow(0.8, '#dfe6ea'); B.vessel.tBr.look('#dcecf5', 0.4); } },
      { id: 'tatDen', role: 'prepare', verb: 'light', item: 'lamp', on: false, label: 'Đậy nắp tắt đèn cồn kết thúc lượt', apply(B) { B.temp('plate', 30); B.fizz('washer', 0); B.flow(0); } },
    ],
    chem: { row: () => ({ key: 'alc_ok', cond: 'butan-1-ol', exp: 'Bậc I', ref: 'CuO đen hoá đỏ', ratio: '170 °C' }) },
  },
  ...BAN_NGUYEN_TU,
  /* BM_07 (mục 2, 3): bàn đối chiếu cân điện tử bo góc, đèn cồn thuỷ tinh trong và chậu sứ vành cuộn */
  {
    id: 'can', name: 'Cân điện tử, đèn cồn thuỷ tinh trong, chậu sứ vành cuộn (BM_07)', mon: ['balance', 'lamp', 'sink'],
    items: [
      { id: 'scale', kind: 'balance', at: [-0.8, 0.05], tag: 'Cân điện tử', lop: 'giua', tram: 'can' },
      { id: 'lamp', kind: 'lamp', at: [0.8, 0.05], tag: 'Đèn cồn', lop: 'giua', tram: 'den' },
      SINK, WASH, WASTE,
    ],
    init(B) { if (B.doc) B.doc('scale', 12.34, 'g'); },
  },
];

export const DECL_KHO = {
  id: 'kho_do_ban', grade: 'Kho đồ', layout: 'full', title: 'Kho đồ dạng bàn',
  mode3d: { overview: { target: [0, 2.5, -3.5], w: 29.0, h: 19.0, el: 23, az: 0, fov: 40, maxDist: 80, cy: 0.5 } },
  benches: BAN_KHO.map((b, i) => ({
    id: b.id, name: b.name, short: b.name, at: [-30 + i * 15, -5.9], prefill: b.pipesOff ? false : true, closeup: !!b.steps,
    ...(b.pipes ? { pipes: b.pipes } : {}), ...(b.pipesOff != null ? { pipesOff: b.pipesOff } : {}), ...(b.rinse ? { rinse: b.rinse } : {}), ...(b.chem ? { chem: b.chem } : {}),
    view: { target: [0, 1.05, 0.25], w: 8.0, h: 2.8, el: 25, az: -4 },
    items: b.items, init: b.init,
    steps: b.steps || [{ id: 'xem', role: 'prepare', label: 'Soát kho', items: b.items.map((it) => it.id) }], /* chỉ để máy quay 3D vừa MỌI món (kit/bo_cuc_ban.js monDung đếm món có trong việc); kho không chạy việc */
  })),
};
