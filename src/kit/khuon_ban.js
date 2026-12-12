// KHUÔN BÀN THÍ NGHIỆM (04/12/2026, rút từ đợt 01): các món chuẩn mà bài dạng bàn nào cũng khai giống nhau.
// Bài mới (từ đợt 02) import từ đây, không gõ lại: `import { KE, SINK, WASH, WASTE, rinse, hole, giaOng } from '../../kit/khuon_ban.js';`
// Vì sao có tệp này: đợt 01 mỗi bài gõ lại các dòng dưới, và lệch đúng ở chỗ gõ lại (chậu bị bỏ `w: 3.2` cho đạt B6, lỗ ống cao 0,1 thay vì 0,025,
// giá ống khai `photo: true` theo bài cũ). Số đo ở đây là chuẩn chung (LOGIC_FINAL_BAN_THI_NGHIEM 4.9, 5.17, 6.1): đổi thì đổi ở đây cho mọi bài.
// Bộ soát `tools/soat_giao_an.mjs` (G2, G3, G4) so từng bài với đúng các giá trị này.

/* Kệ hoá chất ở mép sau bàn. CHỈ đặt vào bàn có ít nhất một chai/lọ `lop: 'sau'` đứng trên kệ; bàn không có chai thì không có kệ (soát G1) */
export const KE = { id: 'ke', kind: 'ke', at: [-1.6, -1.6], lop: 'sau' };

/* Cụm rửa cố định của bàn (tram 'rua'). Chậu 40 cm (`w: 3.2`): không bỏ, không đổi (chủ 03/12 "đừng có kiểu bóp nhỏ các lọ vật liệu-dụng cụ"); bai_tu_dat */
export const SINK = { id: 'sink', kind: 'sink', at: [3.35, 1.5], opts: { w: 3.2 }, tag: 'Vòi nước: rửa dụng cụ', lop: 'sau', tram: 'rua' };
export const WASH = { id: 'wash', kind: 'wash', at: [2.55, 0.25], tag: 'Nước cất: tráng dụng cụ', lop: 'truoc', tram: 'rua' };
export const WASTE = { id: 'waste', kind: 'beaker', at: [2.3, 0.25], opts: { h: 0.85, fill: 0, sort: 0, khoi: true }, tag: 'Cốc thải', role: 'dung dịch đã dùng đổ vào đây, không đổ xuống bồn rửa', lop: 'truoc', tram: 'rua' };

/* Làm lại: đổ vào cốc thải, rửa ở vòi, tráng nước cất. wasteMl = sức chứa cốc thải của bài (ghi nguồn ở facts.md) */
export const rinse = (wasteMl) => ({ sink: 'sink', wash: 'wash', waste: 'waste', wasteMl, label: 'Làm lại: đổ vào cốc thải, rửa ở vòi, tráng nước cất' });

/* Giá ống 5 lỗ, khối thật ở 3D (không `opts.photo`: giá dán ảnh là kiểu cũ của bài Halogen) */
export const BUOC_LO = 0.32, DAY_LO = 0.025, SAU_LO = 0.22;
export const giaOng = (tram = 'ong', x = 0, id = 'rack') => ({ id, kind: 'rack', at: [x, 0], lop: 'giua', tram });
/* Chỗ của ống ở lỗ thứ i (0..4, trái → phải) của giá đặt tại x = rackX. Ống khai cùng `tram` với giá thì bộ máy tự cắm vào lỗ ở cả 2D và 3D */
export const hole = (rackX, i) => [rackX + (i - 2) * BUOC_LO, DAY_LO, SAU_LO];

// ---------- KHUÔN TRẠM CỦA HỌ ĐỢT 06 (06/12, FINAL 7b.1, 7b.2): thợ import, không gõ lại. Trả MẢNG món, rải vào items: `...banChuanDo({ x: 0 })` ----------
/* G1 · trạm chuẩn độ 'cd': giá kẹp, buret, giấy trắng, bình tam giác CÙNG at[0] (một cột xếp) nên bộ máy đặt buret thẳng trên bình, đầu vòi lọt cổ bình, giá kẹp ôm buret;
   pipette (nằm) và cốc rót ở lớp trước, không trạm. Chữ chip theo 7b.1; số (cap, vach, flaskCap…) do đề ghi kèm nguồn */
export const banChuanDo = ({ x = 0, cap = 25, vach = 0.1, flaskCap = 100, pipCap = 10, cupCap = 100, tagFlask = 'Bình tam giác · rỗng', tagCup = 'Cốc rót · rỗng' } = {}) => [
  { id: 'clamp', kind: 'clamp', at: [x, 0.05], lop: 'giua', tram: 'cd' },
  { id: 'buret', kind: 'buret', at: [x, 1.5, 0.05], opts: { cap, vach }, tag: `Buret ${cap} mL · rỗng`, lop: 'giua', tram: 'cd' },
  { id: 'paper', kind: 'xpaper', at: [x, 0.05], opts: { trang: true, s: 1.12 }, lop: 'giua', tram: 'cd' },
  { id: 'flask', kind: 'flask', at: [x, 0.012, 0.05], opts: { vessel: true, cap: flaskCap }, tag: tagFlask, lop: 'giua', tram: 'cd' },
  { id: 'pip', kind: 'pipette', at: [x - 1.8, 1.45], opts: { cap: pipCap }, tag: `Pipette ${String(pipCap.toFixed(1)).replace('.', ',')} mL`, lop: 'truoc' },
  { id: 'cup', kind: 'beaker', at: [x - 0.7, 1.45], opts: { vessel: true, cap: cupCap, h: 0.9, fill: 0, khoi: true }, tag: tagCup, lop: 'truoc' },
];
/* G2 · bình điện phân một bình: cả mạch MỘT trạm 'dien'. Nguồn đứng CÙNG HÀNG, sát bên phải bình (lop 'giua', cột sau bình: FINAL 7b.1 "đồ đọc số", máy B12),
   không đứng sau bình: màn số không món nào che. Hai điện cực cắm sẵn trong bình (in ở cấp món), dây đen cọc (−) → cathode, đỏ (+) → anode */
export const banDienPhan = ({ x = 0, cap = 250, chatK = 'C', chatA = 'C', mang = false, maxA = 3, tagCell = 'Bình điện phân · rỗng' } = {}) => [
  { id: 'cell', kind: 'cell', at: [x, 0.05], opts: { cap, mang }, tag: tagCell, lop: 'giua', tram: 'dien' },
  { id: 'power', kind: 'power', at: [x + 1.2, 0.05], opts: { maxA }, tag: 'Nguồn một chiều', lop: 'giua', tram: 'dien' },
  { id: 'eK', kind: 'electrode', in: 'cell', at: [-0.2, 0.04, 0], opts: { chat: chatK, cuc: 'cathode' }, tag: `${chatK} · cathode (−)` },
  { id: 'eA', kind: 'electrode', in: 'cell', at: [0.2, 0.04, 0], opts: { chat: chatA, cuc: 'anode' }, tag: `${chatA} · anode (+)` },
  { id: 'wK', kind: 'wire', opts: { tu: 'power', den: 'eK', mau: 'den' } },
  { id: 'wA', kind: 'wire', opts: { tu: 'power', den: 'eA', mau: 'do' } },
];
/* G2 · pin hai cốc: mỗi cốc một trạm (hai cốc đứng sát nhau); cầu muối là đồ lớp giữa nối hai trạm (lop 'giua', tram mảng), bộ máy úp nó giữa hai cốc;
   vôn kế dùng chung (tram mảng) đứng CÙNG HÀNG, ngay sau cốc cuối (lop 'giua', at sau cK: FINAL 7b.1 "đồ đọc số", máy B12), không đứng sau hai cốc và cầu muối */
export const banPin = ({ x = 0, chatA = 'Zn', chatK = 'Cu', tagA = 'Cốc ZnSO₄', tagK = 'Cốc CuSO₄', cauMuoi = 'KNO₃' } = {}) => [
  { id: 'cA', kind: 'beaker', at: [x - 0.9, 0.05], opts: { vessel: true, cap: 250, h: 0.9, fill: 0, khoi: true }, tag: tagA, lop: 'giua', tram: 'pA' },
  { id: 'bridge', kind: 'saltbridge', at: [x, 0.05], opts: { chat: cauMuoi, tu: 'cA', den: 'cK' }, tag: `Cầu muối ${cauMuoi}`, lop: 'giua', tram: ['pA', 'pK'] },
  { id: 'cK', kind: 'beaker', at: [x + 0.9, 0.05], opts: { vessel: true, cap: 250, h: 0.9, fill: 0, khoi: true }, tag: tagK, lop: 'giua', tram: 'pK' },
  { id: 'eA', kind: 'electrode', in: 'cA', at: [0, 0.04, 0], opts: { chat: chatA, cuc: 'anode' }, tag: `${chatA} · anode (−)` },
  { id: 'eK', kind: 'electrode', in: 'cK', at: [0, 0.04, 0], opts: { chat: chatK, cuc: 'cathode' }, tag: `${chatK} · cathode (+)` },
  { id: 'vk', kind: 'meter', at: [x + 1.8, 0.05], opts: { donVi: 'V' }, tag: 'Vôn kế', lop: 'giua', tram: ['pA', 'pK'] },
  { id: 'wA', kind: 'wire', opts: { tu: 'vk', den: 'eA', mau: 'den' } },
  { id: 'wK', kind: 'wire', opts: { tu: 'vk', den: 'eK', mau: 'do' } },
];
/* G5 · cột trao đổi ion trên cốc hứng: cùng trạm 'cot', cùng at[0] (bộ máy đặt cột thẳng trên cốc, giá kẹp ôm cột) */
export const banCotIon = ({ x = 0, cap = 50, cupCap = 100 } = {}) => [
  { id: 'clampCot', kind: 'clamp', at: [x, 0.05], lop: 'giua', tram: 'cot' },
  { id: 'cot', kind: 'ioncolumn', at: [x, 1.3, 0.05], opts: { cap }, tag: 'Cột trao đổi ion', lop: 'giua', tram: 'cot' },
  { id: 'hung', kind: 'beaker', at: [x, 0.05], opts: { vessel: true, cap: cupCap, h: 0.85, fill: 0, khoi: true }, tag: 'Cốc hứng · rỗng', lop: 'giua', tram: 'cot' },
];

// ---------- KHUÔN TRẠM CỦA HỌ ĐỢT 07 (06/12, FINAL 7b G3, G4, G5; 7b.2): thợ import, không gõ lại. Trả MẢNG món, rải vào items ----------
/* G3 · ngọn lửa 'lua': đèn khí giữa trạm, cốc HCl rửa dây cạnh đèn; dây Pt, kính quang phổ, kính cobalt nằm ở lớp trước. Lọ mẫu (muối) do bài khai trên kệ (lop 'sau').
   muoi: thêm muôi đốt + bình thu khí có nắp (đốt chất rồi hạ vào bình). Chữ chip theo 7b.1; số (cap…) do đề ghi kèm nguồn */
export const banNgonLua = ({ x = 0, cocCap = 100, muoi = false, khiCap = 500 } = {}) => [
  { id: 'den', kind: 'burner', at: [x, 0.05], tag: 'Đèn khí · tắt', lop: 'giua', tram: 'lua' },
  { id: 'cocHCl', kind: 'beaker', at: [x + 1.1, 0.05], opts: { vessel: true, cap: cocCap, h: 0.7, fill: 0, khoi: true }, tag: 'Cốc HCl · rửa dây', lop: 'giua', tram: 'lua' },
  ...(muoi ? [{ id: 'binhKhi', kind: 'gasjar', at: [x + 2.2, 0.05], opts: { cap: khiCap }, tag: 'Bình thu khí', lop: 'giua', tram: 'lua' }] : []),
  { id: 'day', kind: 'loop', at: [x - 1.7, 1.45], tag: 'Dây Pt · sạch', lop: 'truoc' },
  { id: 'kqp', kind: 'spectroscope', at: [x - 0.2, 1.45], tag: 'Kính quang phổ', lop: 'truoc' },
  { id: 'kco', kind: 'cobalt', at: [x + 0.9, 1.45], tag: 'Kính cobalt', lop: 'truoc' },
  ...(muoi ? [{ id: 'muoi', kind: 'deflag', at: [x + 1.6, 1.45], tag: 'Muôi đốt', lop: 'truoc' }] : []),
];
/* G4 · bộ lắp 'bo': bếp, giá kẹp, bình cất CÙNG at[0] (một cột: bộ máy đặt bình lên mặt bếp, giá kẹp ôm cổ bình); sinh hàn và bình hứng nằm ở lớp trước chờ việc assemble
   (sinh hàn vào nhánh bình, bình hứng dưới đầu ra); giá kẹp thứ hai opts.giu = 'sinhHan' ôm giữa sinh hàn, không chiếm chỗ. Bộ máy tự chừa chỗ chuỗi lắp bên phải bình.
   voiNhon: nhánh vuốt nhọn (đốt khí ở đầu ống, 11-32); solid: mẩu rắn trong bình ('carbide_lumps'); bep: false khi không đun. chiet: thêm trạm 'chiet' (phễu chiết trên vòng giá + cốc hứng) */
export const banLapBo = ({ x = 0, flaskCap = 250, voiNhon = false, solid = null, bep = true, sinhHan = true, chiet = true, pheuCap = 125 } = {}) => [
  ...(bep ? [{ id: 'bep', kind: 'hotplate', at: [x, 0.05], tag: 'Bếp điện', lop: 'giua', tram: 'bo' }] : []),
  { id: 'giaBinh', kind: 'clamp', at: [x, 0.05], lop: 'giua', tram: 'bo' },
  { id: 'binhCat', kind: 'sideflask', at: [x, 0.05], opts: { vessel: true, cap: flaskCap, ...(voiNhon ? { voiNhon } : {}), ...(solid ? { solid } : {}) }, tag: 'Bình cất · rỗng', lop: 'giua', tram: 'bo' },
  ...(sinhHan ? [
    { id: 'giaSH', kind: 'clamp', at: [x + 1.3, 0.05], opts: { giu: 'sinhHan' }, lop: 'giua', tram: 'bo' },
    { id: 'sinhHan', kind: 'condenser', at: [x - 0.6, 1.45], opts: { nuoc: false }, tag: 'Sinh hàn · chưa mở nước', lop: 'truoc' },
    { id: 'binhHung', kind: 'flask', at: [x + 1.6, 1.45], opts: { vessel: true, cap: 100 }, tag: 'Bình hứng · rỗng', lop: 'truoc' },
  ] : []),
  ...(chiet ? [
    { id: 'pheu', kind: 'sepfunnel', at: [x + 3.2, 0.05], opts: { cap: pheuCap }, tag: 'Phễu chiết · rỗng', lop: 'giua', tram: 'chiet' },
    { id: 'cocHung', kind: 'beaker', at: [x + 3.9, 0.05], opts: { vessel: true, cap: 100, h: 0.85, fill: 0, khoi: true }, tag: 'Cốc hứng · rỗng', lop: 'giua', tram: 'chiet' },
  ] : []),
];

// ---------- KHUÔN TRẠM HỌ NGUYÊN TỬ (BM_05, CHEM10-07): bàn thiết bị khô không kệ KE, không chai, giữ cụm rửa chuẩn ----------
export const banThomson = ({ x = 0, maxUaKv = 10, maxUeKv = 1.0, bMt = 0.50 } = {}) => [
  { id: 'hv', kind: 'hv_supply', at: [x - 1.4, 0.05], opts: { maxUaKv, maxUeKv, donVi: 'kV' }, tag: 'Nguồn cao thế · tắt', lop: 'giua', tram: 'th' },
  { id: 'crt', kind: 'cathode_tube', at: [x + 1.0, 0.05], opts: { rMm: 45 }, tag: 'Ống phóng điện', lop: 'giua', tram: 'th' },
  { id: 'mag', kind: 'magnet', at: [x - 2.4, 1.35], opts: { bMt, pol: 'N' }, tag: 'Nam châm chữ U', lop: 'truoc' },
];
export const banRutherford = ({ x = 0, eMeV = 5.0, dUm = 0.4, arcDeg = 340 } = {}) => [
  { id: 'src', kind: 'alpha_src', at: [x - 1.5, 0.05], opts: { eMeV, shutter: false }, tag: 'Nguồn α · đóng', lop: 'giua', tram: 'rf' },
  { id: 'screen', kind: 'fluor_screen', at: [x + 0.9, 0.05], opts: { arcDeg, rCm: 11.0 }, tag: 'Màn ZnS 340°', lop: 'giua', tram: 'rf' },
  { id: 'foil', kind: 'gold_foil', in: 'screen', at: [0, 0.12, 0], opts: { dUm }, tag: `Lá Au · ${String(dUm).replace('.', ',')} µm` },
];
